// ============================================================================
// 4. 联机客户端状态与高稳定双通道同步（SSE 具名心跳 + 增量兜底轮询 + 断网/切后台恢复）
// ============================================================================

let roomCode = null, myToken = null, state = null, eventSource = null;
let pendingTargetPick = null;
let lastRenderedLogId = 0, lastRenderedChatId = 0, lastActionAnimId = 0, lastEnvBannerId = 0, lastAlertPromptId = 0;
let lastSpeedupAnnouncedAt = 0, introTipShownForGame = false;
let prevHpByPid = {}, playedWinSound = false;
let countdownTimer = null, cinematicTimer = null, introTipTimer = null, introTipInterval = null, speedupTimer = null;
let actionPanelCollapsed = false, actionPanelUserToggled = false, actionPanelPreferCollapsed = false, actionPanelManualCollapsedPromptId = null;
let currentView = "lobby";
let controlsStamp = null;
let activeSideTab = "log", unreadChatCount = 0;

let pollTimer = null;
let lastSseAt = 0;
let lastStateRev = 0;
let pollInFlight = false;
let sseReconnectTimer = null;

async function apiPost(url, body, timeoutMs = 12000) {
  if (window.Tutorial && window.Tutorial.isActive() && /\/respond$/.test(url)) {
    return window.Tutorial.handleRespond(body);
  }
  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  try {
    const targetUrl = (window.Platform && typeof window.Platform.resolveApiUrl === "function") ? window.Platform.resolveApiUrl(url) : url;
    const res = await fetch(targetUrl, {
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

function isOfflineCampaignMode() {
  return Boolean(window.StoryCampaign?.isActive?.() || roomCode === "CAMPAIGN" || myToken === "CAMPAIGN_TOKEN");
}

function markReconnecting(modeText = "● 重连中...") {
  if (isOfflineCampaignMode()) {
    document.getElementById("header-conn-badge")?.classList.add("hidden");
    return;
  }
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
      (window.Platform?.resolveApiUrl ? window.Platform.resolveApiUrl(`/api/rooms/${encodeURIComponent(roomCode)}/state?token=${encodeURIComponent(myToken)}${revParam}`) : `/api/rooms/${encodeURIComponent(roomCode)}/state?token=${encodeURIComponent(myToken)}${revParam}`),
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
  if (isOfflineCampaignMode() || code === "CAMPAIGN" || token === "CAMPAIGN_TOKEN") return;
  if (typeof EventSource === "undefined") return;
  if (eventSource) {
    try { eventSource.close(); } catch (e) {}
    eventSource = null;
  }
  const ssePath = `/api/rooms/${encodeURIComponent(code)}/stream?token=${encodeURIComponent(token)}`;
  eventSource = new EventSource(window.Platform?.resolveApiUrl ? window.Platform.resolveApiUrl(ssePath) : ssePath);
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

  // 若本地还没有该房间快照，立即拉取一次最新状态；已有快照则按 rev 增量校验，避免重复首帧渲染
  pollStateOnce(lastStateRev === 0);

  // 双通道兜底：服务器每 15 秒发送具名 ping 心跳；仅在 SSE 静默超 18 秒或断开时触发增量轮询
  pollTimer = setInterval(() => {
    if (!roomCode || !myToken || document.visibilityState === "hidden") return;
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
  if (isOfflineCampaignMode()) return;
  if (!roomCode || !myToken) return;
  if (document.visibilityState === "hidden") return;
  pollStateOnce(false);
  if (!eventSource || eventSource.readyState === EventSource.CLOSED || Date.now() - lastSseAt > 20000) {
    openSseConnection(roomCode, myToken);
  }
}

document.addEventListener("visibilitychange", resumeConnectionIfNeeded);
window.addEventListener("online", resumeConnectionIfNeeded);

function setActionPanelCollapsed(collapsed, byUser = false) {
  actionPanelCollapsed = Boolean(collapsed);
  if (byUser) {
    actionPanelUserToggled = true;
    actionPanelPreferCollapsed = actionPanelCollapsed;
    actionPanelManualCollapsedPromptId = actionPanelCollapsed ? (state?.game?.myPrompt?.id ?? null) : null;
  }
  // 移动端展开操作栏时自动收起日志/聊天抽屉，避免双抽屉互相遮挡
  if (!actionPanelCollapsed && !isDesktopDrawerViewport()) {
    const aside = document.getElementById("side-drawer-aside");
    if (aside && aside.classList.contains("drawer-open")) {
      setDrawer(false, false);
    }
  }
  document.body.classList.toggle("action-panel-collapsed", actionPanelCollapsed);
  const btn = document.getElementById("btn-toggle-action-panel");
  if (btn) {
    btn.setAttribute("aria-expanded", String(!actionPanelCollapsed));
    btn.textContent = actionPanelCollapsed ? "展开操作栏" : "收起操作栏";
  }
  if (currentView === "game") {
    requestAnimationFrame(() => {
      RelationshipWeb.schedule();
      IslandAtmosphere.schedule();
    });
  }
  if (typeof Tutorial !== "undefined" && Tutorial && typeof Tutorial.onLayoutToggle === "function") {
    Tutorial.onLayoutToggle();
  }
}

function updatePortraitHint() {
  const forced = document.body.classList.contains("force-landscape");
  const width = forced ? window.innerHeight : window.innerWidth;
  const height = forced ? window.innerWidth : window.innerHeight;
  const isShortLandscape = width > height && height <= 540;
  document.body.classList.toggle("short-landscape", isShortLandscape);
  // 手机端窄横屏默认折叠左侧操作栏（未手动展开且非自己操作时），给生态岛留出全屏空间
  if (currentView === "game" && isShortLandscape && !actionPanelUserToggled && !state?.game?.myPrompt) {
    setActionPanelCollapsed(true, false);
  }
  if (currentView === "game") {
    RelationshipWeb.schedule();
    IslandAtmosphere.schedule();
  }
}

function onStateSnapshot(snap) {
  if (!snap) return;
  // 剧情状态由本地战役保管，离开收藏阁时再绘制当前棋盘。
  if (currentView === "ledger" && snap.code === "CAMPAIGN") return;
  // 按 rev 去重，避免 POST 直返快照与 SSE / 兜底轮询重复触发整盘渲染
  if (
    state &&
    state.code === snap.code &&
    typeof snap.rev === "number" &&
    snap.rev <= lastStateRev
  ) {
    return;
  }
  if (typeof snap.rev === "number") lastStateRev = snap.rev;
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
    lastRenderedLogId = 0; lastActionAnimId = 0; lastEnvBannerId = 0; lastSpeedupAnnouncedAt = 0; introTipShownForGame = false;
    actionPanelUserToggled = false;
    actionPanelPreferCollapsed = false;
    actionPanelManualCollapsedPromptId = null;
    prevHpByPid = {};
    document.getElementById("panel-log").innerHTML = "";
    document.getElementById("header-round-badge").classList.add("hidden");
    document.getElementById("header-turn-badge").classList.add("hidden");
    document.getElementById("btn-toggle-action-panel").classList.add("hidden");
    showView("waiting");
    renderWaitingRoom();
    Sound.syncBgmForGameState(snap, "waiting");
    // 等待区提前静默预热对局 BGM 与立绘，避免开局首回合抢带宽
    if (typeof preloadSpeciesAssets === "function") preloadSpeciesAssets();
    if (typeof Sound.preloadBgm === "function") Sound.preloadBgm("natural");
  } else if (snap.status === "playing") {
    playedWinSound = false;
    document.getElementById("header-round-badge").classList.remove("hidden");
    document.getElementById("header-round-badge").textContent = `第 ${Math.max(1, snap.game.roundNum)} 回合`;
    document.getElementById("header-turn-badge").classList.remove("hidden");
    document.getElementById("btn-toggle-action-panel").classList.remove("hidden");
    showView("game");
    document.getElementById("btn-toggle-drawer").classList.remove("hidden");
    syncDrawerToggleLabel();
    if (!introTipShownForGame) {
      introTipShownForGame = true;
      if (snap.code !== "CAMPAIGN" && typeof showGameIntroTip === "function" && !window.Tutorial?.isActive()) {
        showGameIntroTip();
      }
    }
    updatePortraitHint();
    renderGame();
    Sound.syncBgmForGameState(snap, "game");
  }
}

let desktopDrawerCollapsed = false;

function isDesktopDrawerViewport() {
  return window.innerWidth >= 1280 && !document.body.classList.contains("force-landscape") && !document.body.classList.contains("short-landscape");
}

function syncDrawerToggleLabel() {
  const labelEl = document.getElementById("btn-toggle-drawer-label");
  const trigger = document.getElementById("btn-toggle-drawer");
  if (!trigger) return;
  const noun = window.StoryCampaign?.isActive?.() ? "生态日志" : "日志/聊天";
  if (isDesktopDrawerViewport()) {
    const expanded = !desktopDrawerCollapsed;
    trigger.setAttribute("aria-expanded", String(expanded));
    if (labelEl) labelEl.textContent = expanded ? `收起${noun}` : `展开${noun}`;
  } else {
    const expanded = document.getElementById("side-drawer-aside")?.classList.contains("drawer-open");
    trigger.setAttribute("aria-expanded", String(Boolean(expanded)));
    if (labelEl) labelEl.textContent = noun;
  }
}

function setDesktopDrawerCollapsed(collapsed) {
  desktopDrawerCollapsed = Boolean(collapsed);
  document.body.classList.toggle("desktop-drawer-collapsed", desktopDrawerCollapsed);
  syncDrawerToggleLabel();
  if (currentView === "game") {
    requestAnimationFrame(() => {
      RelationshipWeb.schedule();
      IslandAtmosphere.schedule();
    });
  }
  if (typeof Tutorial !== "undefined" && Tutorial && typeof Tutorial.onLayoutToggle === "function") {
    Tutorial.onLayoutToggle();
  }
}

function setDrawer(open, returnFocus = true) {
  const aside = document.getElementById("side-drawer-aside");
  const trigger = document.getElementById("btn-toggle-drawer");
  if (isDesktopDrawerViewport()) {
    setDesktopDrawerCollapsed(!open);
    return;
  }
  const wasOpen = trigger.getAttribute("aria-expanded") === "true";
  // 移动端展开日志/聊天抽屉时自动收起浮动操作栏，保持生态岛视野清爽
  if (open && !actionPanelCollapsed) {
    setActionPanelCollapsed(true, false);
  }
  aside.classList.toggle("drawer-closed", !open);
  aside.classList.toggle("drawer-open", open);
  document.getElementById("drawer-scrim").classList.toggle("is-open", open);
  trigger.setAttribute("aria-expanded", String(open));
  syncDrawerToggleLabel();
  if (open) document.getElementById(activeSideTab === "log" ? "tab-btn-log" : "tab-btn-chat").focus({ preventScroll: true });
  else if (wasOpen && returnFocus) trigger.focus({ preventScroll: true });
  if (typeof Tutorial !== "undefined" && Tutorial && typeof Tutorial.onLayoutToggle === "function") {
    Tutorial.onLayoutToggle();
  }
}

function showView(name) {
  if (name !== currentView) {
    Popover.hide();
    if (!isDesktopDrawerViewport()) setDrawer(false, false);
    if (currentView === "game") {
      IslandAtmosphere.reset();
      RelationshipWeb.reset();
      TableFX.reset();
      clearInterval(countdownTimer);
      countdownTimer = null;
      controlsStamp = null;
      clearTimeout(cinematicTimer);
      document.getElementById("cinematic-overlay").classList.add("hidden");
      document.getElementById("action-spotlight").textContent = "等待首步行动...";
      document.getElementById("action-spotlight").className = "rounded-xl border border-[#c9a66b]/30 bg-black/35 px-2.5 py-2 text-center text-xs font-semibold text-[#f5ebd6]";
      document.getElementById("btn-toggle-drawer").classList.add("hidden");
      document.getElementById("header-turn-badge").classList.add("hidden");
      document.getElementById("btn-toggle-action-panel").classList.add("hidden");
      if (typeof hideGameIntroTip === "function") hideGameIntroTip();
      else document.getElementById("game-intro-tip").classList.add("hidden");
      if (typeof speedupTimer !== "undefined" && speedupTimer) { clearTimeout(speedupTimer); speedupTimer = null; }
      document.getElementById("speedup-overlay").classList.add("hidden");
      actionPanelPreferCollapsed = false;
      actionPanelManualCollapsedPromptId = null;
      setActionPanelCollapsed(false, false);
      setDesktopDrawerCollapsed(false);
    }
    currentView = name;
  }
  document.body.classList.toggle("is-game-view", name === "game");
  document.body.classList.toggle("is-ledger-view", name === "ledger");
  if (name !== "game" && document.body.classList.contains("force-landscape")) {
    document.body.classList.remove("force-landscape");
    const lbtn = document.getElementById("btn-landscape");
    if (lbtn && !document.fullscreenElement) lbtn.textContent = "全屏模式";
  }
  ["lobby", "waiting", "game", "gameover", "ledger"].forEach(v => {
    document.getElementById(`view-${v}`).classList.toggle("hidden", v !== name);
  });
  updatePortraitHint();
}
