"use strict";

const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { OnlineBioEvolutionGame } = require("./server/engine");

const PORT = parseInt(process.env.PORT || "3000", 10);
const PUBLIC_DIR = path.join(__dirname, "public");

const rooms = new Map();
const ALLOWED_AI_SPEEDS = [1200, 1400, 1800, 2400];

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

function broadcastRoom(room) {
  room.lastActiveAt = Date.now();
  for (const [token, resSet] of room.clients.entries()) {
    const payload = JSON.stringify(getRoomSnapshot(room, token));
    const chunk = `event: state\ndata: ${payload}\n\n`;
    for (const res of [...resSet]) {
      try { res.write(chunk); } catch (e) { resSet.delete(res); }
    }
  }
}

function isTokenOnline(room, token) {
  const set = room.clients.get(token);
  if (set && set.size > 0) return true;
  if (room.lastSeen && room.lastSeen.has(token)) {
    return (Date.now() - room.lastSeen.get(token)) < 8000;
  }
  return false;
}

function touchMember(room, token) {
  if (!room.lastSeen) room.lastSeen = new Map();
  room.lastSeen.set(token, Date.now());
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

setInterval(() => {
  const now = Date.now();
  for (const [code, room] of rooms.entries()) {
    if (now - room.lastActiveAt > 2 * 60 * 60 * 1000) {
      if (room.game) room.game.destroy();
      rooms.delete(code);
    }
  }
}, 10 * 60 * 1000).unref();

setInterval(() => {
  for (const room of rooms.values()) {
    for (const resSet of room.clients.values()) {
      for (const res of [...resSet]) {
        try { res.write(": ping\n\n"); } catch (e) { resSet.delete(res); }
      }
    }
  }
}, 20000).unref();

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", chunk => {
      raw += chunk;
      if (raw.length > 64 * 1024) {
        reject(new Error("Payload too large"));
        req.destroy();
      }
    });
    req.on("end", () => {
      if (!raw) return resolve({});
      try { resolve(JSON.parse(raw)); }
      catch (e) { reject(new Error("Invalid JSON")); }
    });
    req.on("error", reject);
  });
}

function sendJson(res, status, obj) {
  const data = JSON.stringify(obj);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });
  res.end(data);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  const pathname = url.pathname;

  try {
    if (req.method === "GET" && pathname === "/api/health") {
      return sendJson(res, 200, { ok: true, rooms: rooms.size, uptime: Math.round(process.uptime()) });
    }

    if (req.method === "POST" && pathname === "/api/rooms") {
      const body = await readJsonBody(req);
      const code = genRoomCode();
      const token = genToken();
      const name = sanitizeName(body.name, "房主");
      const reqSpeed = Number(body.aiSpeed);
      const aiSpeed = ALLOWED_AI_SPEEDS.includes(reqSpeed) ? reqSpeed : 1400;

      const room = {
        code,
        status: "waiting",
        hostToken: token,
        aiSpeed,
        nextMemberId: 2,
        members: [{ id: 1, token, name }],
        chats: [],
        nextChatId: 1,
        clients: new Map(),
        game: null,
        lastActiveAt: Date.now()
      };
      rooms.set(code, room);
      return sendJson(res, 200, { ok: true, code, token, snapshot: getRoomSnapshot(room, token) });
    }

    const joinMatch = pathname.match(/^\/api\/rooms\/([A-Z0-9]{4,8})\/join$/i);
    if (req.method === "POST" && joinMatch) {
      const code = joinMatch[1].toUpperCase();
      const room = rooms.get(code);
      if (!room) return sendJson(res, 404, { ok: false, error: "房间不存在或已过期" });

      const body = await readJsonBody(req);
      if (body.token) {
        const existing = room.members.find(m => m.token === body.token);
        if (existing) {
          if (room.game) {
            const p = room.game.players.find(x => x.token === existing.token);
            if (p && p.aiTakeover) room.game.setPlayerTakeover(p.pid, false);
          }
          broadcastRoom(room);
          return sendJson(res, 200, { ok: true, code, token: existing.token, reconnected: true, snapshot: getRoomSnapshot(room, existing.token) });
        }
      }

      if (room.status !== "waiting") {
        return sendJson(res, 400, { ok: false, error: "该房间游戏已开始，无法新加入（断线玩家请使用原浏览器重连）" });
      }
      if (room.members.length >= 9) {
        return sendJson(res, 400, { ok: false, error: "房间已满（最多 9 位玩家）" });
      }

      const token = genToken();
      const name = sanitizeName(body.name, `玩家${room.members.length + 1}`);
      room.members.push({ id: room.nextMemberId++, token, name });
      broadcastRoom(room);
      return sendJson(res, 200, { ok: true, code, token, reconnected: false, snapshot: getRoomSnapshot(room, token) });
    }

    const chatMatch = pathname.match(/^\/api\/rooms\/([A-Z0-9]{4,8})\/chat$/i);
    if (req.method === "POST" && chatMatch) {
      const code = chatMatch[1].toUpperCase();
      const room = rooms.get(code);
      if (!room) return sendJson(res, 404, { ok: false, error: "房间不存在" });

      const body = await readJsonBody(req);
      const sender = room.members.find(m => m.token === body.token);
      if (!sender) return sendJson(res, 403, { ok: false, error: "仅房间内真人玩家可发言" });

      const text = String(body.text || "").trim().slice(0, 200);
      if (!text) return sendJson(res, 400, { ok: false, error: "消息内容不能为空" });

      const channel = body.channel === "private" ? "private" : "public";
      let target = null;
      if (channel === "private") {
        const toId = Number(body.toMemberId);
        target = room.members.find(m => m.id === toId);
        if (!target) return sendJson(res, 400, { ok: false, error: "私聊目标不是房间内的真人玩家" });
        if (target.id === sender.id) return sendJson(res, 400, { ok: false, error: "不能给自己发送私聊" });
      }

      room.chats.push({
        id: room.nextChatId++,
        channel,
        fromId: sender.id,
        fromToken: sender.token,
        fromName: sender.name,
        toId: target ? target.id : null,
        toToken: target ? target.token : null,
        toName: target ? target.name : null,
        text,
        ts: Date.now()
      });
      if (room.chats.length > 200) room.chats.shift();

      broadcastRoom(room);
      return sendJson(res, 200, { ok: true });
    }

    const startMatch = pathname.match(/^\/api\/rooms\/([A-Z0-9]{4,8})\/start$/i);
    if (req.method === "POST" && startMatch) {
      const code = startMatch[1].toUpperCase();
      const room = rooms.get(code);
      if (!room) return sendJson(res, 404, { ok: false, error: "房间不存在" });

      const body = await readJsonBody(req);
      if (body.token !== room.hostToken) {
        return sendJson(res, 403, { ok: false, error: "只有房主可以开始游戏" });
      }
      if (room.status === "playing" && room.game && !room.game.winType) {
        return sendJson(res, 400, { ok: false, error: "游戏正在进行中" });
      }
      if (body.aiSpeed && ALLOWED_AI_SPEEDS.includes(Number(body.aiSpeed))) {
        room.aiSpeed = Number(body.aiSpeed);
      }

      if (room.game) room.game.destroy();
      room.status = "playing";
      room.game = new OnlineBioEvolutionGame({
        humans: room.members.map(m => ({ token: m.token, name: m.name })),
        aiSpeed: room.aiSpeed,
        testFastMode: Boolean(body._testFastMode),
        isTokenOnline: (t) => isTokenOnline(room, t),
        onUpdate: () => {
          if (room.game && room.game.winType) room.status = "ended";
          broadcastRoom(room);
        }
      });

      room.game.start().catch(err => console.error("Game loop error:", err));
      return sendJson(res, 200, { ok: true });
    }

    const actMatch = pathname.match(/^\/api\/rooms\/([A-Z0-9]{4,8})\/respond$/i);
    if (req.method === "POST" && actMatch) {
      const code = actMatch[1].toUpperCase();
      const room = rooms.get(code);
      if (!room || !room.game) return sendJson(res, 404, { ok: false, error: "对局不存在" });
      const body = await readJsonBody(req);
      const result = room.game.submitResponse(body.token, body);
      return sendJson(res, result.ok ? 200 : 400, result);
    }

    const takeoverMatch = pathname.match(/^\/api\/rooms\/([A-Z0-9]{4,8})\/takeover$/i);
    if (req.method === "POST" && takeoverMatch) {
      const code = takeoverMatch[1].toUpperCase();
      const room = rooms.get(code);
      if (!room || !room.game) return sendJson(res, 404, { ok: false, error: "对局不存在" });
      const body = await readJsonBody(req);
      if (body.token !== room.hostToken) return sendJson(res, 403, { ok: false, error: "仅房主可操作托管" });
      const ok = room.game.setPlayerTakeover(Number(body.pid), Boolean(body.aiTakeover));
      return sendJson(res, ok ? 200 : 400, { ok });
    }

    // 状态拉取接口（SSE 被云代理/手机网络缓冲时的自动兜底同步）
    const stateMatch = pathname.match(/^\/api\/rooms\/([A-Z0-9]{4,8})\/state$/i);
    if (req.method === "GET" && stateMatch) {
      const code = stateMatch[1].toUpperCase();
      const token = url.searchParams.get("token") || "";
      const room = rooms.get(code);
      if (!room || !room.members.some(m => m.token === token)) {
        return sendJson(res, 404, { ok: false, error: "房间或身份无效" });
      }
      touchMember(room, token);
      if (room.game) {
        const p = room.game.players.find(x => x.token === token);
        if (p && p.aiTakeover) room.game.setPlayerTakeover(p.pid, false);
      }
      return sendJson(res, 200, { ok: true, snapshot: getRoomSnapshot(room, token) });
    }

    const streamMatch = pathname.match(/^\/api\/rooms\/([A-Z0-9]{4,8})\/stream$/i);
    if (req.method === "GET" && streamMatch) {
      const code = streamMatch[1].toUpperCase();
      const token = url.searchParams.get("token") || "";
      const room = rooms.get(code);
      if (!room || !room.members.some(m => m.token === token)) {
        return sendJson(res, 404, { ok: false, error: "房间或身份无效" });
      }

      touchMember(room, token);
      res.writeHead(200, {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        "Connection": "keep-alive",
        "X-Accel-Buffering": "no"
      });
      if (typeof res.flushHeaders === "function") res.flushHeaders();
      // 发送 2KB 注释填充，强制穿透 Cloudflare/Render/运营商代理缓冲
      res.write(":" + " ".repeat(2048) + "\n\n");

      if (!room.clients.has(token)) room.clients.set(token, new Set());
      room.clients.get(token).add(res);

      if (room.game) {
        const p = room.game.players.find(x => x.token === token);
        if (p && p.aiTakeover) room.game.setPlayerTakeover(p.pid, false);
      }

      broadcastRoom(room);

      req.on("close", () => {
        const set = room.clients.get(token);
        if (set) {
          set.delete(res);
          if (set.size === 0) room.clients.delete(token);
        }
        broadcastRoom(room);
      });
      return;
    }

    if (req.method === "GET" && (pathname === "/" || pathname === "/index.html")) {
      const htmlPath = path.join(PUBLIC_DIR, "index.html");
      const content = fs.readFileSync(htmlPath, "utf-8");
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      return res.end(content);
    }

    if (req.method === "GET" && pathname === "/audio-engine.js") {
      const jsPath = path.join(PUBLIC_DIR, "audio-engine.js");
      if (fs.existsSync(jsPath)) {
        res.writeHead(200, { "Content-Type": "application/javascript; charset=utf-8", "Cache-Control": "no-cache" });
        return res.end(fs.readFileSync(jsPath, "utf-8"));
      }
    }

    // 静态原创背景音乐分发 (/assets/audio/*.mp3，支持 HTTP Range 断点流式播放与循环)
    if (req.method === "GET" && pathname.startsWith("/assets/audio/")) {
      let relName = "";
      try { relName = decodeURIComponent(pathname.slice("/assets/audio/".length)); } catch (e) { relName = ""; }
      if (relName && !relName.includes("/") && !relName.includes("\\") && !relName.includes("..") && relName.toLowerCase().endsWith(".mp3")) {
        const fp = path.join(PUBLIC_DIR, "assets", "audio", relName);
        if (fs.existsSync(fp)) {
          const stat = fs.statSync(fp);
          const total = stat.size;
          const range = req.headers.range;
          if (range) {
            const m = /^bytes=(\d*)-(\d*)$/.exec(range);
            if (m) {
              const start = m[1] ? parseInt(m[1], 10) : 0;
              const end = m[2] ? Math.min(total - 1, parseInt(m[2], 10)) : total - 1;
              if (start <= end && start < total) {
                res.writeHead(206, {
                  "Content-Range": `bytes ${start}-${end}/${total}`,
                  "Accept-Ranges": "bytes",
                  "Content-Length": end - start + 1,
                  "Content-Type": "audio/mpeg",
                  "Cache-Control": "public, max-age=86400"
                });
                return fs.createReadStream(fp, { start, end }).pipe(res);
              }
            }
          }
          res.writeHead(200, {
            "Content-Type": "audio/mpeg",
            "Content-Length": total,
            "Accept-Ranges": "bytes",
            "Cache-Control": "public, max-age=86400"
          });
          return fs.createReadStream(fp).pipe(res);
        }
      }
    }

    // 静态美术资源分发 (/assets/*.jpg|png|webp)
    if (req.method === "GET" && /^\/assets\/[a-zA-Z0-9_.-]+$/.test(pathname)) {
      const fp = path.join(PUBLIC_DIR, pathname.slice(1));
      if (fs.existsSync(fp)) {
        const ext = path.extname(fp).toLowerCase();
        const mime = ext === ".png" ? "image/png" : (ext === ".webp" ? "image/webp" : "image/jpeg");
        res.writeHead(200, { "Content-Type": mime, "Cache-Control": "public, max-age=86400" });
        return res.end(fs.readFileSync(fp));
      }
    }

    // 支持根目录验证 TXT 文件（如微信申诉验证文件）
    if (req.method === "GET" && /^\/[a-zA-Z0-9_-]+\.txt$/.test(pathname)) {
      const fname = pathname.slice(1);
      const candidates = [path.join(PUBLIC_DIR, fname), path.join(__dirname, fname)];
      for (const fp of candidates) {
        if (fs.existsSync(fp)) {
          res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
          return res.end(fs.readFileSync(fp, "utf-8"));
        }
      }
    }

    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not Found");
  } catch (err) {
    console.error("Request error:", err);
    sendJson(res, 500, { ok: false, error: err.message || "服务器内部错误" });
  }
});

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`《生物进化》联机服务器已启动: http://localhost:${PORT}`);
  });
}

module.exports = { server, rooms };
