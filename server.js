"use strict";

const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { OnlineBioEvolutionGame } = require("./server/engine");

const PORT = parseInt(process.env.PORT || "3000", 10);
const PUBLIC_DIR = path.join(__dirname, "public");

// 内存房间表：code -> Room
const rooms = new Map();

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
      try {
        res.write(chunk);
      } catch (e) {
        resSet.delete(res);
      }
    }
  }
}

function isTokenOnline(room, token) {
  const set = room.clients.get(token);
  return Boolean(set && set.size > 0);
}

function getRoomSnapshot(room, viewerToken) {
  const member = room.members.find(m => m.token === viewerToken) || null;
  return {
    code: room.code,
    status: room.status, // "waiting" | "playing" | "ended"
    aiSpeed: room.aiSpeed,
    isHost: Boolean(member && member.token === room.hostToken),
    myTokenValid: Boolean(member),
    myName: member ? member.name : null,
    members: room.members.map((m, idx) => ({
      index: idx,
      name: m.name,
      isHost: m.token === room.hostToken,
      isSelf: m.token === viewerToken,
      online: isTokenOnline(room, m.token)
    })),
    game: room.game ? room.game.getViewForToken(viewerToken) : null
  };
}

// 定时清理超过 2 小时无活动的旧房间，保持内存极低占用
setInterval(() => {
  const now = Date.now();
  for (const [code, room] of rooms.entries()) {
    if (now - room.lastActiveAt > 2 * 60 * 60 * 1000) {
      if (room.game) room.game.destroy();
      rooms.delete(code);
    }
  }
}, 10 * 60 * 1000).unref();

// 心跳保活（每 20 秒发 SSE 注释防止云平台断开长连接）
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
    // 1. 健康检查
    if (req.method === "GET" && pathname === "/api/health") {
      return sendJson(res, 200, { ok: true, rooms: rooms.size, uptime: Math.round(process.uptime()) });
    }

    // 2. 创建房间
    if (req.method === "POST" && pathname === "/api/rooms") {
      const body = await readJsonBody(req);
      const code = genRoomCode();
      const token = genToken();
      const name = sanitizeName(body.name, "房主");
      const aiSpeed = [220, 550, 950].includes(Number(body.aiSpeed)) ? Number(body.aiSpeed) : 550;

      const room = {
        code,
        status: "waiting",
        hostToken: token,
        aiSpeed,
        members: [{ token, name }],
        clients: new Map(),
        game: null,
        lastActiveAt: Date.now()
      };
      rooms.set(code, room);
      return sendJson(res, 200, { ok: true, code, token, snapshot: getRoomSnapshot(room, token) });
    }

    // 3. 加入房间 / 断线重连
    const joinMatch = pathname.match(/^\/api\/rooms\/([A-Z0-9]{4,8})\/join$/i);
    if (req.method === "POST" && joinMatch) {
      const code = joinMatch[1].toUpperCase();
      const room = rooms.get(code);
      if (!room) return sendJson(res, 404, { ok: false, error: "房间不存在或已过期" });

      const body = await readJsonBody(req);
      // 如果带了旧 token 且属于该房间 -> 断线重连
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
      room.members.push({ token, name });
      broadcastRoom(room);
      return sendJson(res, 200, { ok: true, code, token, reconnected: false, snapshot: getRoomSnapshot(room, token) });
    }

    // 4. 开始游戏（仅房主）或再来一局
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
      if (body.aiSpeed && [220, 550, 950].includes(Number(body.aiSpeed))) {
        room.aiSpeed = Number(body.aiSpeed);
      }

      if (room.game) room.game.destroy();
      room.status = "playing";
      room.game = new OnlineBioEvolutionGame({
        humans: room.members.map(m => ({ token: m.token, name: m.name })),
        aiSpeed: room.aiSpeed,
        isTokenOnline: (t) => isTokenOnline(room, t),
        onUpdate: () => {
          if (room.game && room.game.winType) room.status = "ended";
          broadcastRoom(room);
        }
      });

      // 异步启动游戏主循环
      room.game.start().catch(err => {
        console.error("Game loop error:", err);
      });

      return sendJson(res, 200, { ok: true });
    }

    // 5. 提交玩家操作或弹窗响应
    const actMatch = pathname.match(/^\/api\/rooms\/([A-Z0-9]{4,8})\/respond$/i);
    if (req.method === "POST" && actMatch) {
      const code = actMatch[1].toUpperCase();
      const room = rooms.get(code);
      if (!room || !room.game) return sendJson(res, 404, { ok: false, error: "对局不存在" });
      const body = await readJsonBody(req);
      const result = room.game.submitResponse(body.token, body);
      return sendJson(res, result.ok ? 200 : 400, result);
    }

    // 6. 房主切换某离线玩家的 AI 托管状态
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

    // 7. SSE 实时状态流
    const streamMatch = pathname.match(/^\/api\/rooms\/([A-Z0-9]{4,8})\/stream$/i);
    if (req.method === "GET" && streamMatch) {
      const code = streamMatch[1].toUpperCase();
      const token = url.searchParams.get("token") || "";
      const room = rooms.get(code);
      if (!room || !room.members.some(m => m.token === token)) {
        return sendJson(res, 404, { ok: false, error: "房间或身份无效" });
      }

      res.writeHead(200, {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        "Connection": "keep-alive",
        "X-Accel-Buffering": "no"
      });
      res.write("\n");

      if (!room.clients.has(token)) room.clients.set(token, new Set());
      room.clients.get(token).add(res);

      // 断线重连若之前处于 AI 托管，自动恢复真人控制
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

    // 8. 静态前端页面服务
    if (req.method === "GET" && (pathname === "/" || pathname === "/index.html")) {
      const htmlPath = path.join(PUBLIC_DIR, "index.html");
      const content = fs.readFileSync(htmlPath, "utf-8");
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      return res.end(content);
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
