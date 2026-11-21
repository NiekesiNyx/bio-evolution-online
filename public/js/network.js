// ============================================================================
// 4. 联机客户端状态与高稳定双通道同步（SSE 具名心跳 + 增量兜底轮询 + 断网/切后台恢复）
// ============================================================================

let roomCode = null, myToken = null, state = null, eventSource = null;
let pendingTargetPick = null;
let lastRenderedLogId = 0, lastRenderedChatId = 0, lastActionAnimId = 0, lastEnvBannerId = 0, lastAlertPromptId = 0;
let prevHpByPid = {}, playedWinSound = false;
let countdownTimer = null, cinematicTimer = null;
let currentView = "lobby";
let controlsStamp = null;
let activeSideTab = "log", unreadChatCount = 0;

let pollTimer = null;
let lastSseAt = 0;
let lastStateRev = 0;
let pollInFlight = false;
let sseReconnectTimer = null;

async function apiPost(url, body, timeoutMs = 12000) {
  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: controller ? controller.signal : undefined
    });
    let data = null;
    try { data = await res.json(); } catch (e) {}
    if (!res.ok || !data || !data.ok) {
      throw new Error((data && data.error) || `请求失败 (${res.status})`);
    }
    return data;
  } catch (err) {
    if (err && err.name === "AbortError") throw new Error("网络请求超时，请检查网络后重试");
    throw err;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function markConnected(modeText = "● 已连接") {
  const badge = document.getElementById("header-conn-badge");
  badge.classList.remove("hidden");
  badge.textContent = modeText;
  badge.className = "text-[11px] font-medium px-2 py-0.5 rounded-full bg-emerald-950/80 text-emerald-300 border border-emerald-500/35";
}

function markReconnecting(modeText = "● 重连中...") {
  const badge = document.getElementById("header-conn-badge");
  badge.classList.remove("hidden");
  badge.textContent = modeText;
  badge.className = "text-[11px] font-medium px-2 py-0.5 rounded-full bg-amber-950/80 text-amber-300 border border-amber-500/40";
}

async function pollStateOnce(force = false) {
  if (!roomCode || !myToken || pollInFlight) return;
  pollInFlight = true;
  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), 8000) : null;
  try {
    const revParam = (!force && lastStateRev > 0) ? `&rev=${lastStateRev}` : "";
    const res = await fetch(
      `/api/rooms/${encodeURIComponent(roomCode)}/state?token=${encodeURIComponent(myToken)}${revParam}`,
      { cache: "no-store", signal: controller ? controller.signal : undefined }
    );
    if (!res.ok) return;
    const data = await res.json();
    if (data && data.ok) {
      markConnected("● 已连接");
      if (!data.unchanged && data.snapshot) {
        onStateSnapshot(data.snapshot);
      }
    }
  } catch (e) {
    if (!e || e.name !== "AbortError") console.error("pollStateOnce error:", e);
  } finally {
    if (timer) clearTimeout(timer);
    pollInFlight = false;
  }
}

function openSseConnection(code, token) {
  if (typeof EventSource === "undefined") return;
  if (eventSource) {
    try { eventSource.close(); } catch (e) {}
    eventSource = null;
  }
  eventSource = new EventSource(`/api/rooms/${encodeURIComponent(code)}/stream?token=${encodeURIComponent(token)}`);
  eventSource.addEventListener("ping", () => {
    lastSseAt = Date.now();
    markConnected("● 已连接");
  });
  eventSource.addEventListener("state", (ev) => {
    lastSseAt = Date.now();
    markConnected("● 已连接");
    try { onStateSnapshot(JSON.parse(ev.data)); } catch (e) { console.error("Parse state error:", e); }
  });
  eventSource.onerror = () => {
    // SSE 波动时由兜底轮询无缝接管；仅当连接完全关闭时主动延迟重建
    if (Date.now() - lastSseAt > 18000 || !state) {
      markReconnecting("● 重连中...");
      pollStateOnce();
    }
    if (eventSource && eventSource.readyState === EventSource.CLOSED && roomCode === code && myToken === token) {
      clearTimeout(sseReconnectTimer);
      sseReconnectTimer = setTimeout(() => {
        if (roomCode === code && myToken === token) openSseConnection(code, token);
      }, 3000);
    }
  };
}

function connectStream(code, token) {
  disconnectStream();
  roomCode = code;
  myToken = token;
  lastSseAt = 0;
  lastStateRev = state && state.code === code && typeof state.rev === "number" ? state.rev : 0;

  const badge = document.getElementById("header-conn-badge");
  badge.classList.remove("hidden");
  badge.textContent = "● 连接中...";

  // 立即拉取一次最新状态（若已有快照则按 rev 校验），避免等待 SSE 首包
  pollStateOnce(true);

  // 双通道兜底：服务器每 15 秒发送具名 ping 心跳；仅在 SSE 静默超 18 秒或断开时触发增量轮询
  pollTimer = setInterval(() => {
    if (!roomCode || !myToken) return;
    const sseClosed = !eventSource || eventSource.readyState !== EventSource.OPEN;
    if (sseClosed || Date.now() - lastSseAt > 18000) {
      pollStateOnce(false);
    }
  }, 2500);

  openSseConnection(code, token);
}

function disconnectStream() {
  if (eventSource) { try { eventSource.close(); } catch (e) {} eventSource = null; }
  if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
  if (sseReconnectTimer) { clearTimeout(sseReconnectTimer); sseReconnectTimer = null; }
  if (countdownTimer) { clearInterval(countdownTimer); countdownTimer = null; }
  pollInFlight = false;
}

// 手机切后台返回或网络恢复时，立即检查 SSE 并同步最新状态
function resumeConnectionIfNeeded() {
  if (!roomCode || !myToken) return;
  if (document.visibilityState === "hidden") return;
  pollStateOnce(false);
  if (!eventSource || eventSource.readyState === EventSource.CLOSED || Date.now() - lastSseAt > 20000) {
    openSseConnection(roomCode, myToken);
  }
}

document.addEventListener("visibilitychange", resumeConnectionIfNeeded);
window.addEventListener("online", resumeConnectionIfNeeded);

function updatePortraitHint() {
  const bar = document.getElementById("portrait-hint-bar");
  if (!bar) return;
  const forced = document.body.classList.contains("force-landscape");
  const width = forced ? window.innerHeight : window.innerWidth;
  const height = forced ? window.innerWidth : window.innerHeight;
  const isShortLandscape = width > height && height <= 540;
  document.body.classList.toggle("short-landscape", isShortLandscape);
  const isPortraitPhone = !forced && width < 768 && height > width;
  bar.classList.toggle("hidden", !isPortraitPhone);
  if (currentView === "game") {
    RelationshipWeb.schedule();
    IslandAtmosphere.schedule();
  }
}

function onStateSnapshot(snap) {
  if (snap && typeof snap.rev === "number") lastStateRev = snap.rev;
  state = snap;

  if (!snap.game || !snap.game.myPrompt || (pendingTargetPick && pendingTargetPick.promptId !== snap.game.myPrompt.id)) {
    pendingTargetPick = null;
    document.getElementById("target-prompt").classList.add("hidden");
  }

  document.getElementById("header-room-badge").classList.remove("hidden");
  document.getElementById("header-room-badge").textContent = `房间: ${snap.code}`;
  document.getElementById("btn-leave-room").classList.remove("hidden");

  renderChats(snap.chats || [], snap.members || [], snap.myMemberId);

  if (snap.status === "ended" || snap.game?.winType) {
    document.getElementById("header-round-badge").classList.remove("hidden");
    document.getElementById("header-round-badge").textContent = `已结束 (第 ${snap.game.roundNum} 回合)`;
    document.getElementById("modal-overlay").classList.add("hidden");
    showView("gameover");
    renderGameOver();
    Sound.syncBgmForGameState(snap, "gameover");
    playedWinSound = true;
  } else if (snap.status === "waiting") {
    playedWinSound = false;
    lastRenderedLogId = 0; lastActionAnimId = 0; lastEnvBannerId = 0; prevHpByPid = {};
    document.getElementById("panel-log").innerHTML = "";
    document.getElementById("header-round-badge").classList.add("hidden");
    showView("waiting");
    renderWaitingRoom();
    Sound.syncBgmForGameState(snap, "waiting");
  } else if (snap.status === "playing") {
    playedWinSound = false;
    document.getElementById("header-round-badge").classList.remove("hidden");
    document.getElementById("header-round-badge").textContent = `第 ${Math.max(1, snap.game.roundNum)} 回合`;
    showView("game");
    document.getElementById("btn-toggle-drawer").classList.remove("hidden");
    updatePortraitHint();
    renderGame();
    Sound.syncBgmForGameState(snap, "game");
  }
}

function setDrawer(open, returnFocus = true) {
  const aside = document.getElementById("side-drawer-aside");
  const trigger = document.getElementById("btn-toggle-drawer");
  const wasOpen = trigger.getAttribute("aria-expanded") === "true";
  aside.classList.toggle("drawer-closed", !open);
  aside.classList.toggle("drawer-open", open);
  document.getElementById("drawer-scrim").classList.toggle("is-open", open);
  trigger.setAttribute("aria-expanded", String(open));
  if (open) document.getElementById(activeSideTab === "log" ? "tab-btn-log" : "tab-btn-chat").focus({ preventScroll: true });
  else if (wasOpen && returnFocus) trigger.focus({ preventScroll: true });
}

function showView(name) {
  if (name !== currentView) {
    Popover.hide();
    setDrawer(false, false);
    if (currentView === "game") {
      IslandAtmosphere.reset();
      RelationshipWeb.reset();
      TableFX.reset();
      clearInterval(countdownTimer);
      countdownTimer = null;
      controlsStamp = null;
      clearTimeout(cinematicTimer);
      document.getElementById("cinematic-overlay").classList.add("hidden");
      document.getElementById("action-spotlight").textContent = "悬停技能看说明 · 悬停物种看互动履历";
      document.getElementById("action-spotlight").className = "rounded-xl border border-[#c9a66b]/30 bg-black/35 px-2.5 py-2 text-center text-xs font-semibold text-[#f5ebd6]";
      document.getElementById("btn-toggle-drawer").classList.add("hidden");
    }
    currentView = name;
  }
  document.body.classList.toggle("is-game-view", name === "game");
  ["lobby", "waiting", "game", "gameover"].forEach(v => {
    document.getElementById(`view-${v}`).classList.toggle("hidden", v !== name);
  });
  updatePortraitHint();
}

