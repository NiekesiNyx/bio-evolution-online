"use strict";

const crypto = require("crypto");

const rooms = new Map();
const ALLOWED_AI_SPEEDS = [1200, 1400, 1800, 2400];
const ROOM_IDLE_TTL_MS = 2 * 60 * 60 * 1000;
const SSE_HEARTBEAT_MS = 15000;
const ONLINE_GRACE_MS = 12000;
const MAX_ROOMS = 200;
const MAX_SSE_PER_TOKEN = 2;
const CHAT_COOLDOWN_MS = 800;

function genRoomCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  do {
    code = "";
    for (let i = 0; i < 6; i++) code += chars[crypto.randomInt(chars.length)];
  } while (rooms.has(code));
  return code;
}

function genToken() {
  return crypto.randomBytes(16).toString("hex");
}

function sanitizeName(name, fallback) {
  const s = String(name || "").trim().slice(0, 12);
  return s || fallback;
}

function touchMember(room, token) {
  if (!room.lastSeen) room.lastSeen = new Map();
  room.lastSeen.set(token, Date.now());
}

function isTokenOnline(room, token) {
  const set = room.clients.get(token);
  if (set && set.size > 0) {
    for (const res of set) {
      if (!res.destroyed && !res.writableEnded) return true;
    }
  }
  if (room.lastSeen && room.lastSeen.has(token)) {
    return (Date.now() - room.lastSeen.get(token)) < ONLINE_GRACE_MS;
  }
  return false;
}

function getRoomSnapshot(room, viewerToken) {
  const member = room.members.find(m => m.token === viewerToken) || null;

  const visibleChats = room.chats
    .filter(c => c.channel === "public" || (viewerToken && (c.fromToken === viewerToken || c.toToken === viewerToken)))
    .map(c => ({
      id: c.id,
      channel: c.channel,
      fromId: c.fromId,
      fromName: c.fromName,
      toId: c.toId,
      toName: c.toName,
      text: c.text,
      ts: c.ts,
      isSelf: Boolean(viewerToken && c.fromToken === viewerToken)
    }));

  return {
    code: room.code,
    rev: room.rev || 1,
    status: room.status,
    aiSpeed: room.aiSpeed,
    isHost: Boolean(member && member.token === room.hostToken),
    myTokenValid: Boolean(member),
    myMemberId: member ? member.id : null,
    myName: member ? member.name : null,
    members: room.members.map((m, idx) => ({
      id: m.id,
      index: idx,
      name: m.name,
      isHost: m.token === room.hostToken,
      isSelf: m.token === viewerToken,
      online: isTokenOnline(room, m.token)
    })),
    chats: visibleChats,
    game: room.game ? room.game.getViewForToken(viewerToken) : null
  };
}

function safeSseWrite(resSet, res, chunk) {
  if (res.destroyed || res.writableEnded) {
    resSet.delete(res);
    return false;
  }
  try {
    res.write(chunk);
    return true;
  } catch (e) {
    resSet.delete(res);
    return false;
  }
}

function resumeHumanControl(room, token) {
  if (!room || !room.game || !token) return false;
  const p = room.game.players.find(x => x.token === token);
  if (p && p.aiTakeover) {
    return room.game.setPlayerTakeover(p.pid, false);
  }
  return false;
}

function flushBroadcastRoom(room) {
  room._broadcastScheduled = false;
  if (!rooms.has(room.code)) return;

  for (const [token, resSet] of room.clients.entries()) {
    if (resSet.size === 0) {
      room.clients.delete(token);
      continue;
    }
    const payload = JSON.stringify(getRoomSnapshot(room, token));
    const chunk = `id: ${room.rev}\nevent: state\ndata: ${payload}\n\n`;
    for (const res of resSet) {
      safeSseWrite(resSet, res, chunk);
    }
    if (resSet.size === 0) room.clients.delete(token);
  }
}

function broadcastRoom(room) {
  room.lastActiveAt = Date.now();
  room.rev = (room.rev || 0) + 1;
  if (room._broadcastScheduled) return;
  room._broadcastScheduled = true;
  queueMicrotask(() => flushBroadcastRoom(room));
}

function attachSseClient(room, token, req, res) {
  touchMember(room, token);
  if (req.socket) {
    req.socket.setNoDelay(true);
    req.socket.setKeepAlive(true, SSE_HEARTBEAT_MS);
  }

  res.writeHead(200, {
    "Content-Type": "text/event-stream; charset=utf-8",
    "Cache-Control": "no-cache, no-transform",
    "Connection": "keep-alive",
    "X-Accel-Buffering": "no"
  });
  if (typeof res.flushHeaders === "function") res.flushHeaders();

  // 发送断线重连间隔提示 + 2KB 注释填充，强制穿透 Cloudflare/Render/运营商代理缓冲
  res.write(`retry: 3000\n:${" ".repeat(2048)}\n\n`);

  if (!room.clients.has(token)) room.clients.set(token, new Set());
  const clientSet = room.clients.get(token);
  while (clientSet.size >= MAX_SSE_PER_TOKEN) {
    const oldest = clientSet.values().next().value;
    clientSet.delete(oldest);
    try { oldest.end(); } catch (e) {}
  }
  clientSet.add(res);

  resumeHumanControl(room, token);
  broadcastRoom(room);

  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    const set = room.clients.get(token);
    let becameOffline = false;
    if (set) {
      set.delete(res);
      if (set.size === 0) {
        room.clients.delete(token);
        becameOffline = true;
      }
    }
    if (becameOffline && rooms.has(room.code)) broadcastRoom(room);
  };

  req.on("close", cleanup);
  res.on("close", cleanup);
  res.on("error", cleanup);
}

// 定期清理长时间无活动的过期房间
setInterval(() => {
  const now = Date.now();
  for (const [code, room] of rooms.entries()) {
    if (now - room.lastActiveAt > ROOM_IDLE_TTL_MS) {
      if (room.game) room.game.destroy();
      for (const resSet of room.clients.values()) {
        for (const res of [...resSet]) {
          try { res.end(); } catch (e) {}
        }
      }
      room.clients.clear();
      rooms.delete(code);
    }
  }
}, 10 * 60 * 1000).unref();

// 每 15 秒推送具名 SSE 心跳（前端可准确识别长连接存活，避免空闲时误触发高频轮询）
setInterval(() => {
  const pingChunk = "event: ping\ndata: 1\n\n";
  for (const room of rooms.values()) {
    for (const [token, resSet] of room.clients.entries()) {
      for (const res of resSet) {
        safeSseWrite(resSet, res, pingChunk);
      }
      if (resSet.size === 0) room.clients.delete(token);
    }
  }
}, SSE_HEARTBEAT_MS).unref();

module.exports = {
  rooms,
  ALLOWED_AI_SPEEDS,
  MAX_ROOMS,
  CHAT_COOLDOWN_MS,
  genRoomCode,
  genToken,
  sanitizeName,
  touchMember,
  isTokenOnline,
  resumeHumanControl,
  getRoomSnapshot,
  broadcastRoom,
  attachSseClient
};
