"use strict";

const http = require("http");
const path = require("path");
const { OnlineBioEvolutionGame } = require("./server/engine");
const { createStaticHandler } = require("./server/static");
const {
  rooms,
  ALLOWED_AI_SPEEDS,
  genRoomCode,
  genToken,
  sanitizeName,
  touchMember,
  isTokenOnline,
  getRoomSnapshot,
  broadcastRoom,
  attachSseClient
} = require("./server/rooms");

const PORT = parseInt(process.env.PORT || "3000", 10);
const PUBLIC_DIR = path.join(__dirname, "public");
const handleStatic = createStaticHandler(PUBLIC_DIR, __dirname);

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
  const data = Buffer.from(JSON.stringify(obj), "utf-8");
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": data.length,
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
        rev: 1,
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

    const roomRoute = pathname.match(/^\/api\/rooms\/([A-Z0-9]{4,8})\/(join|chat|start|respond|takeover|state|stream)$/i);
    if (roomRoute) {
      const code = roomRoute[1].toUpperCase();
      const action = roomRoute[2].toLowerCase();
      const room = rooms.get(code);

      if (req.method === "POST" && action === "join") {
        if (!room) return sendJson(res, 404, { ok: false, error: "房间不存在或已过期" });
        const body = await readJsonBody(req);
        if (body.token) {
          const existing = room.members.find(m => m.token === body.token);
          if (existing) {
            touchMember(room, existing.token);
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
        touchMember(room, token);
        broadcastRoom(room);
        return sendJson(res, 200, { ok: true, code, token, reconnected: false, snapshot: getRoomSnapshot(room, token) });
      }

      if (req.method === "POST" && action === "chat") {
        if (!room) return sendJson(res, 404, { ok: false, error: "房间不存在" });
        const body = await readJsonBody(req);
        const sender = room.members.find(m => m.token === body.token);
        if (!sender) return sendJson(res, 403, { ok: false, error: "仅房间内真人玩家可发言" });
        touchMember(room, sender.token);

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

      if (req.method === "POST" && action === "start") {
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
        await Promise.resolve();
        return sendJson(res, 200, { ok: true, snapshot: getRoomSnapshot(room, body.token) });
      }

      if (req.method === "POST" && action === "respond") {
        if (!room || !room.game) return sendJson(res, 404, { ok: false, error: "对局不存在" });
        const body = await readJsonBody(req);
        if (body.token) touchMember(room, body.token);
        const result = room.game.submitResponse(body.token, body);
        if (result.ok) {
          // 让当前玩家响应后的同步推进微任务完成，在 POST 响应中直接带回最新快照，消除移动端 SSE 缓冲延迟
          await Promise.resolve();
          await Promise.resolve();
          return sendJson(res, 200, { ...result, snapshot: getRoomSnapshot(room, body.token) });
        }
        return sendJson(res, 400, result);
      }

      if (req.method === "POST" && action === "takeover") {
        if (!room || !room.game) return sendJson(res, 404, { ok: false, error: "对局不存在" });
        const body = await readJsonBody(req);
        if (body.token !== room.hostToken) return sendJson(res, 403, { ok: false, error: "仅房主可操作托管" });
        const ok = room.game.setPlayerTakeover(Number(body.pid), Boolean(body.aiTakeover));
        return sendJson(res, ok ? 200 : 400, { ok });
      }

      // 状态拉取接口（SSE 被云代理/手机网络缓冲时的自动兜底同步，支持 rev 增量跳过）
      if (req.method === "GET" && action === "state") {
        const token = url.searchParams.get("token") || "";
        if (!room || !room.members.some(m => m.token === token)) {
          return sendJson(res, 404, { ok: false, error: "房间或身份无效" });
        }
        touchMember(room, token);
        if (room.game) {
          const p = room.game.players.find(x => x.token === token);
          if (p && p.aiTakeover) room.game.setPlayerTakeover(p.pid, false);
        }
        const clientRev = parseInt(url.searchParams.get("rev") || "0", 10);
        if (clientRev > 0 && clientRev === (room.rev || 1)) {
          return sendJson(res, 200, { ok: true, unchanged: true, rev: room.rev || 1 });
        }
        return sendJson(res, 200, { ok: true, snapshot: getRoomSnapshot(room, token) });
      }

      if (req.method === "GET" && action === "stream") {
        const token = url.searchParams.get("token") || "";
        if (!room || !room.members.some(m => m.token === token)) {
          return sendJson(res, 404, { ok: false, error: "房间或身份无效" });
        }
        attachSseClient(room, token, req, res);
        return;
      }
    }

    if (handleStatic(req, res, pathname)) return;

    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not Found");
  } catch (err) {
    console.error("Request error:", err);
    if (!res.headersSent) {
      sendJson(res, 500, { ok: false, error: err.message || "服务器内部错误" });
    }
  }
});

// 适配 Render / Cloudflare / Nginx 反向代理，防止 Keep-Alive 连接复用时偶发 502
server.keepAliveTimeout = 65000;
server.headersTimeout = 66000;

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`《生物进化》联机服务器已启动: http://localhost:${PORT}`);
  });
}

module.exports = { server, rooms };
