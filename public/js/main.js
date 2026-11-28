// ============================================================================
// 7. 事件绑定与初始化
// ============================================================================

window.addEventListener("DOMContentLoaded", () => {
  for (const { key, icon } of Object.values(FACTION_PRESENTATION)) {
    document.querySelectorAll(`[data-totem="${key}"]`).forEach(el => { el.innerHTML = getFxSvgGlyph(icon, el.closest(".shore-title") ? 13 : 22); });
  }
  const sprouts = document.getElementById("eco-sprouts");
  sprouts.innerHTML = getFxSvgGlyph("sprout", 15).repeat(3);
  document.getElementById("human-secret-bar").insertAdjacentHTML("afterbegin", getFxSvgGlyph("archive", 16));
  const table = document.getElementById("eco-table");
  const resizeStage = () => {
    if (currentView !== "game") return;
    RelationshipWeb.schedule();
    IslandAtmosphere.schedule();
  };
  if ("ResizeObserver" in window) new ResizeObserver(resizeStage).observe(table);
  reducedMotion.addEventListener?.("change", resizeStage);
  Popover.initialize();

  // 角色技能/状态徽章专属悬停详细说明（替代浏览器默认白底黑字 title）
  const StatusTip = {
    activeTag: null,
    _w: 0,
    _h: 0,
    el() { return document.getElementById("status-tip-popover"); },
    show(tag, evt) {
      const tip = this.el();
      if (!tip || !tag) return;
      this.activeTag = tag;
      document.getElementById("status-tip-title").textContent = tag.dataset.tipTitle || tag.textContent || "";
      document.getElementById("status-tip-body").textContent = tag.dataset.tipDesc || "";
      tip.classList.remove("hidden");
      this._w = tip.offsetWidth;
      this._h = tip.offsetHeight;
      this.position(tag, evt);
    },
    position(tag, evt) {
      const tip = this.el();
      if (!tip || tip.classList.contains("hidden")) return;
      const bounds = Popover.bounds();
      const forced = document.body.classList.contains("force-landscape");
      let cx, cy;
      if (evt && typeof evt.clientX === "number") {
        cx = forced ? evt.clientY : evt.clientX;
        cy = forced ? (window.innerWidth - evt.clientX) : evt.clientY;
      } else {
        const box = Popover.ownerBox(tag);
        cx = box.left + (box.right - box.left) / 2;
        cy = box.top;
      }
      const pad = 12;
      const w = this._w || tip.offsetWidth;
      const h = this._h || tip.offsetHeight;
      const left = Math.max(10, Math.min(cx - w / 2, bounds.width - w - 10));
      const top = (cy - h - pad >= 10) ? (cy - h - pad) : Math.min(bounds.height - h - 10, cy + pad + 14);
      tip.style.left = `${left}px`;
      tip.style.top = `${Math.max(10, top)}px`;
    },
    hide() {
      this.activeTag = null;
      this._w = 0; this._h = 0;
      this.el()?.classList.add("hidden");
    }
  };
  document.addEventListener("pointerdown", evt => {
    if (StatusTip.activeTag && !StatusTip.activeTag.contains(evt.target) && !StatusTip.el()?.contains(evt.target)) {
      StatusTip.hide();
    }
  });
  table.addEventListener("pointerover", evt => {
    const tag = evt.target.closest?.(".status-tag[data-tip-desc]");
    if (tag) StatusTip.show(tag, evt);
  });
  table.addEventListener("pointermove", evt => {
    if (StatusTip.activeTag) {
      const tag = evt.target.closest?.(".status-tag[data-tip-desc]");
      if (tag === StatusTip.activeTag) StatusTip.position(tag, evt);
      else StatusTip.hide();
    }
  });
  table.addEventListener("pointerout", evt => {
    if (StatusTip.activeTag && evt.target.closest?.(".status-tag") === StatusTip.activeTag) {
      const rel = evt.relatedTarget?.closest?.(".status-tag");
      if (rel !== StatusTip.activeTag) StatusTip.hide();
    }
  });
  table.addEventListener("pointerleave", () => StatusTip.hide());

  const nickInput = document.getElementById("input-nickname");
  const codeInput = document.getElementById("input-room-code");

  const urlParams = new URLSearchParams(window.location.search);
  const invitedCode = (urlParams.get("room") || "").trim().toUpperCase();
  if (invitedCode) codeInput.value = invitedCode;

  const saved = loadSession();
  if (saved && saved.code && saved.token) {
    if (saved.name && !nickInput.value) nickInput.value = saved.name;
    document.getElementById("reconnect-banner").classList.remove("hidden");
    document.getElementById("reconnect-desc").textContent = `房间 ${saved.code} · 昵称：${saved.name || "玩家"}`;

    document.getElementById("btn-do-reconnect").addEventListener("click", async () => {
      try {
        const data = await apiPost(`/api/rooms/${saved.code}/join`, { token: saved.token, name: saved.name });
        document.getElementById("reconnect-banner").classList.add("hidden");
        lastRenderedChatId = 0;
        onStateSnapshot(data.snapshot);
        connectStream(data.code, data.token);
        showToast("已恢复对局连接！");
      } catch (e) {
        showToast(e.message || "该房间已关闭");
        clearSession();
        document.getElementById("reconnect-banner").classList.add("hidden");
      }
    });
    document.getElementById("btn-clear-reconnect").addEventListener("click", () => {
      clearSession();
      document.getElementById("reconnect-banner").classList.add("hidden");
    });
  }

  document.getElementById("btn-create-room").addEventListener("click", async () => {
    Sound.init(); Sound.play("click");
    const name = nickInput.value.trim() || "房主";
    const aiSpeed = parseInt(document.getElementById("opt-ai-speed").value, 10);
    try {
      const data = await apiPost("/api/rooms", { name, aiSpeed });
      saveSession(data.code, data.token, name);
      lastRenderedChatId = 0;
      onStateSnapshot(data.snapshot);
      connectStream(data.code, data.token);
    } catch (e) { showToast(e.message); }
  });

  document.getElementById("btn-join-room").addEventListener("click", async () => {
    Sound.init(); Sound.play("click");
    const code = codeInput.value.trim().toUpperCase();
    if (!code) { showToast("请输入房间号"); return; }
    const name = nickInput.value.trim() || "玩家";
    const savedSess = loadSession();
    const reuseToken = (savedSess && savedSess.code === code) ? savedSess.token : undefined;
    try {
      const data = await apiPost(`/api/rooms/${code}/join`, { name, token: reuseToken });
      saveSession(data.code, data.token, name);
      lastRenderedChatId = 0;
      onStateSnapshot(data.snapshot);
      connectStream(data.code, data.token);
    } catch (e) { showToast(e.message); }
  });

  document.getElementById("btn-copy-link").addEventListener("click", () => {
    Sound.play("click");
    copyText(`${window.location.origin}${window.location.pathname}?room=${state.code}`);
  });

  const startOrRestart = async () => {
    Sound.play("click");
    try {
      const data = await apiPost(`/api/rooms/${roomCode}/start`, { token: myToken });
      if (data && data.snapshot) onStateSnapshot(data.snapshot);
      else pollStateOnce();
    } catch (e) { showToast(e.message); }
  };
  document.getElementById("btn-start-online-game").addEventListener("click", startOrRestart);
  document.getElementById("btn-play-again").addEventListener("click", startOrRestart);

  const leaveRoom = () => {
    if (window.Tutorial && window.Tutorial.isActive()) { window.Tutorial.exit(false); return; }
    disconnectStream(); Popover.hide();
    roomCode = null; myToken = null; state = null; lastStateRev = 0;
    pendingTargetPick = null; lastRenderedLogId = 0; lastRenderedChatId = 0; lastActionAnimId = 0; lastEnvBannerId = 0; prevHpByPid = {};
    lastSpeedupAnnouncedAt = 0; introTipShownForGame = false; actionPanelUserToggled = false; actionPanelPreferCollapsed = false; actionPanelManualCollapsedPromptId = null;
    document.getElementById("header-room-badge").classList.add("hidden");
    document.getElementById("header-round-badge").classList.add("hidden");
    document.getElementById("header-turn-badge").classList.add("hidden");
    document.getElementById("header-conn-badge").classList.add("hidden");
    document.getElementById("btn-leave-room").classList.add("hidden");
    document.getElementById("btn-toggle-drawer").classList.add("hidden");
    document.getElementById("btn-toggle-action-panel").classList.add("hidden");
    document.getElementById("modal-overlay").classList.add("hidden");
    hideGameIntroTip();
    document.getElementById("speedup-overlay").classList.add("hidden");
    showView("lobby");
    Sound.syncBgmForGameState(null, "lobby");
  };
  document.getElementById("btn-leave-room").addEventListener("click", leaveRoom);
  document.getElementById("btn-back-lobby").addEventListener("click", leaveRoom);

  document.getElementById("btn-cancel-target").addEventListener("click", () => {
    Sound.play("click");
    cancelPendingTargetPick(false);
  });

  // 移动端：两次短按空白区取消当前选中的操作
  let lastNeutralTapTs = 0;
  document.getElementById("eco-table")?.addEventListener("touchend", evt => {
    if (!pendingTargetPick) { lastNeutralTapTs = 0; return; }
    const targetCard = evt.target.closest?.(".species-card");
    if (targetCard && pendingTargetPick.validIds.has(Number(targetCard.dataset.pid))) {
      lastNeutralTapTs = 0;
      return;
    }
    const now = Date.now();
    if (now - lastNeutralTapTs <= 380) {
      lastNeutralTapTs = 0;
      Sound.play("click");
      cancelPendingTargetPick(false);
    } else {
      lastNeutralTapTs = now;
    }
  }, { passive: true });

  const switchTab = (tab) => {
    activeSideTab = tab;
    const isLog = tab === "log";
    document.getElementById("panel-log").classList.toggle("hidden", !isLog);
    document.getElementById("panel-chat").classList.toggle("hidden", isLog);
    document.getElementById("tab-btn-log").className = isLog
      ? "py-3 text-center border-b-2 border-[#e6c27a] text-[#f5e3be] bg-white/5 transition"
      : "py-3 text-center border-b-2 border-transparent text-[#9fb0aa] hover:text-[#f5ebd6] transition";
    document.getElementById("tab-btn-chat").className = !isLog
      ? "py-3 text-center border-b-2 border-[#e6c27a] text-[#f5e3be] bg-white/5 transition relative"
      : "py-3 text-center border-b-2 border-transparent text-[#9fb0aa] hover:text-[#f5ebd6] transition relative";
    if (!isLog) {
      unreadChatCount = 0;
      document.getElementById("chat-unread-badge").classList.add("hidden");
      const dDot = document.getElementById("drawer-unread-dot");
      if (dDot) dDot.classList.add("hidden");
      const gl = document.getElementById("game-chat-list");
      gl.scrollTop = gl.scrollHeight;
    }
  };
  document.getElementById("tab-btn-log").addEventListener("click", () => switchTab("log"));
  document.getElementById("tab-btn-chat").addEventListener("click", () => switchTab("chat"));

  document.getElementById("wait-chat-send").addEventListener("click", () => sendChatFrom("wait-chat-input", "wait-chat-target"));
  document.getElementById("wait-chat-input").addEventListener("keydown", (e) => { if (e.key === "Enter") sendChatFrom("wait-chat-input", "wait-chat-target"); });
  document.getElementById("game-chat-send").addEventListener("click", () => sendChatFrom("game-chat-input", "game-chat-target"));
  document.getElementById("game-chat-input").addEventListener("keydown", (e) => { if (e.key === "Enter") sendChatFrom("game-chat-input", "game-chat-target"); });

  // 横屏模式切换（优先尝试原生全屏横屏锁定，若 iOS/微信拦截则自动切换为 CSS 强制横屏）
  let resizeRaf = 0;
  window.addEventListener("resize", () => {
    StatusTip.hide();
    if (resizeRaf) return;
    resizeRaf = requestAnimationFrame(() => {
      resizeRaf = 0;
      updatePortraitHint();

      if (window.innerWidth >= 1280 && !document.body.classList.contains("force-landscape")) setDrawer(false, false);
    });
  });
  window.addEventListener("orientationchange", updatePortraitHint);

  async function toggleLandscapeMode() {
    Sound.play("click");
    setDrawer(false, false);
    const btn = document.getElementById("btn-landscape");
    const isForced = document.body.classList.contains("force-landscape");

    if (isForced || document.fullscreenElement) {
      document.body.classList.remove("force-landscape");
      if (document.fullscreenElement && document.exitFullscreen) {
        try { await document.exitFullscreen(); } catch (e) {}
      }
      if (screen.orientation && screen.orientation.unlock) {
        try { screen.orientation.unlock(); } catch (e) {}
      }
      btn.textContent = "全屏模式";
      updatePortraitHint();
      return;
    }

    // 尝试原生全屏 + 锁定横屏
    let enteredNativeFs = false;
    let lockedNative = false;
    try {
      if (document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
        enteredNativeFs = Boolean(document.fullscreenElement);
      }
      if (screen.orientation && screen.orientation.lock) {
        await screen.orientation.lock("landscape");
        lockedNative = true;
      }
    } catch (e) {}

    // 若浏览器不支持原生横屏锁定且仍为竖屏：
    // 仅在游戏对局界面启用 CSS 强制横屏；大厅/等待区保持原生滚动方向，避免触控上下滑动失效！
    let enteredCssLandscape = false;
    if (!lockedNative && window.innerHeight > window.innerWidth) {
      if (currentView === "game") {
        document.body.classList.add("force-landscape");
        enteredCssLandscape = true;
        showToast("已开启横屏视图，横握手机体验更佳");
      } else if (enteredNativeFs) {
        showToast("已进入全屏；请开启手机自动旋转并横握手机以获得横屏视野");
      } else {
        showToast("当前浏览器不支持网页全屏，请开启自动旋转并横握手机（进入对局后可强制横屏）");
      }
    } else if (enteredNativeFs) {
      showToast("已切换全屏模式");
    } else {
      showToast("当前浏览器不支持原生全屏，请横握手机获得最佳视野");
    }
    btn.textContent = (enteredNativeFs || enteredCssLandscape) ? "退出全屏" : "全屏模式";
    updatePortraitHint();
  }

  function syncFullscreenButton() {
    const btn = document.getElementById("btn-landscape");
    if (!btn) return;
    const isNativeFs = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
    const isForced = document.body.classList.contains("force-landscape");
    btn.textContent = (isNativeFs || isForced) ? "退出全屏" : "全屏模式";
    updatePortraitHint();
  }

  document.getElementById("btn-landscape").addEventListener("click", toggleLandscapeMode);
  document.addEventListener("fullscreenchange", syncFullscreenButton);
  document.addEventListener("webkitfullscreenchange", syncFullscreenButton);

  // 中英双语实时切换按钮（页面加载即绑定，与全屏/窗口缩放完全独立）
  const langToggleBtn = document.getElementById("btn-lang-toggle");
  if (langToggleBtn && window.I18n && !langToggleBtn.dataset.i18nBound) {
    langToggleBtn.dataset.i18nBound = "1";
    window.I18n.applyDom();
    langToggleBtn.addEventListener("click", () => {
      Sound.play("click");
      const next = window.I18n.toggleLang();
      if (state) {
        if (currentView === "waiting" && typeof renderWaiting === "function") renderWaiting();
        if (currentView === "game" && typeof renderGame === "function") renderGame();
      }
      if (window.StoryCampaign && typeof window.StoryCampaign._refreshLobbyChapters === "function") {
        window.StoryCampaign._refreshLobbyChapters();
      }
      showToast(next === "en-US" ? "Switched to English (Beta)" : "已切换为简体中文");
    });
  }


  // 左侧操作栏折叠/展开按钮
  document.getElementById("btn-toggle-action-panel")?.addEventListener("click", () => {
    Sound.play("click");
    setActionPanelCollapsed(!actionPanelCollapsed, true);
  });
  document.getElementById("btn-collapse-action-panel")?.addEventListener("click", () => {
    Sound.play("click");
    setActionPanelCollapsed(true, true);
  });

  // 开局 5 秒操作指引弹窗关闭按钮
  document.getElementById("btn-close-intro-tip")?.addEventListener("click", hideGameIntroTip);
  document.getElementById("btn-confirm-intro-tip")?.addEventListener("click", hideGameIntroTip);
  document.getElementById("game-intro-tip")?.addEventListener("click", (e) => {
    if (e.target.id === "game-intro-tip") hideGameIntroTip();
  });

  // 手机端进入游戏大厅时的横屏+全屏提示弹窗（可关闭）
  const mobileLobbyTip = document.getElementById("mobile-lobby-tip-overlay");
  const closeMobileLobbyTip = () => mobileLobbyTip?.classList.add("hidden");
  document.getElementById("btn-close-mobile-lobby-tip")?.addEventListener("click", closeMobileLobbyTip);
  document.getElementById("btn-dismiss-mobile-lobby-tip")?.addEventListener("click", closeMobileLobbyTip);
  document.getElementById("btn-mobile-lobby-fullscreen")?.addEventListener("click", async () => {
    closeMobileLobbyTip();
    await toggleLandscapeMode();
  });
  mobileLobbyTip?.addEventListener("click", (e) => {
    if (e.target === mobileLobbyTip) closeMobileLobbyTip();
  });

  const isMobileClient = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || "") ||
    (window.matchMedia("(pointer: coarse)").matches && Math.min(window.innerWidth, window.innerHeight) <= 768);
  if (isMobileClient && currentView === "lobby" && !document.fullscreenElement && !document.body.classList.contains("force-landscape")) {
    mobileLobbyTip?.classList.remove("hidden");
  }

  const drawerToggle = document.getElementById("btn-toggle-drawer");
  drawerToggle.addEventListener("click", () => {
    Sound.play("click");
    if (typeof isDesktopDrawerViewport === "function" && isDesktopDrawerViewport()) {
      setDesktopDrawerCollapsed(!desktopDrawerCollapsed);
    } else {
      setDrawer(drawerToggle.getAttribute("aria-expanded") !== "true");
    }
  });
  window.addEventListener("resize", () => {
    if (typeof syncDrawerToggleLabel === "function") syncDrawerToggleLabel();
  });
  document.getElementById("drawer-scrim").addEventListener("click", () => setDrawer(false));
  document.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;
    if (pendingTargetPick) { cancelPendingTargetPick(false); return; }
    if (!document.getElementById("hover-popover").classList.contains("hidden")) Popover.hide();
    else if (drawerToggle.getAttribute("aria-expanded") === "true") setDrawer(false);
  });

  const syncAudioButtons = () => {
    const btnSfx = document.getElementById("btn-sound");
    const btnBgm = document.getElementById("btn-bgm");
    if (btnSfx) btnSfx.textContent = Sound.enabled ? "音效: 开" : "音效: 关";
    if (btnBgm) btnBgm.textContent = Sound.bgmEnabled ? "音乐: 开" : "音乐: 关";
    const sBgmBtn = document.getElementById("studio-toggle-bgm");
    const sSfxBtn = document.getElementById("studio-toggle-sfx");
    if (sBgmBtn) sBgmBtn.textContent = Sound.bgmEnabled ? (Sound._bgmRunning ? "播放中" : (Sound._bgmLoading ? "缓冲中..." : (Sound._activeTrackKey === "echoes" ? "已播完" : "待唤醒"))) : "已关闭";
    const bgmCards = document.querySelectorAll("[data-bgm-track]");
    bgmCards.forEach(el => {
      const isCur = el.dataset.bgmTrack === Sound.currentTrackKey && Sound.bgmEnabled;
      el.classList.toggle("ring", isCur);
      el.classList.toggle("border-[#e6c27a]", isCur);
    });
    if (sSfxBtn) sSfxBtn.textContent = Sound.enabled ? "已开启" : "已静音";
    const bgmSlider = document.getElementById("studio-bgm-vol");
    const sfxSlider = document.getElementById("studio-sfx-vol");
    if (bgmSlider) {
      const bv = Math.round(Sound.bgmVolume * 100);
      bgmSlider.value = String(bv);
      document.getElementById("studio-bgm-vol-val").textContent = `${bv}%`;
    }
    if (sfxSlider) {
      const sv = Math.round(Sound.sfxVolume * 100);
      sfxSlider.value = String(sv);
      document.getElementById("studio-sfx-vol-val").textContent = `${sv}%`;
    }
  };
  Sound.onChange(syncAudioButtons);
  syncAudioButtons();

  // 首屏优先加载背景图与 12 物种立绘包，随后再轻量预热首曲 BGM，避免移动端首屏图片与音频争抢并发带宽
  const startBackgroundPreload = () => {
    const artPromise = typeof preloadSpeciesAssets === "function" ? preloadSpeciesAssets() : Promise.resolve();
    const warmBgm = () => {
      if (typeof Sound.preloadBgm === "function") Sound.preloadBgm("river");
    };
    const isMobile = typeof Sound._isMobileLike === "function" && Sound._isMobileLike();
    if (isMobile && artPromise && typeof artPromise.finally === "function") {
      let done = false;
      const once = () => { if (!done) { done = true; warmBgm(); } };
      artPromise.finally(once);
      setTimeout(once, 1200);
    } else {
      setTimeout(warmBgm, 120);
    }
  };
  if (typeof window.requestIdleCallback === "function") {
    window.requestIdleCallback(startBackgroundPreload, { timeout: 250 });
  } else {
    setTimeout(startBackgroundPreload, 60);
  }
  const unlockEvents = ["touchend", "click", "keydown"];
  let unlockListenersActive = true;
  const attachUnlockListeners = () => {
    if (unlockListenersActive) return;
    unlockListenersActive = true;
    unlockEvents.forEach(ev => document.addEventListener(ev, autoStartAudio, { capture: true, passive: true }));
  };
  const detachUnlockListeners = () => {
    if (!unlockListenersActive) return;
    unlockListenersActive = false;
    unlockEvents.forEach(ev => document.removeEventListener(ev, autoStartAudio, true));
  };
  const isAudioReadyToDetach = () => {
    if (!Sound.bgmEnabled) return true;
    if (!Sound._bgmRunning) return false;
    if (Sound._isIosLike && Sound._isIosLike()) {
      return Boolean(Sound.ctx && Sound.ctx.state === "running");
    }
    return true;
  };
  const autoStartAudio = () => {
    Sound.unlockAndAutoStartBgm();
    syncAudioButtons();
    if (isAudioReadyToDetach()) {
      detachUnlockListeners();
    }
  };
  unlockEvents.forEach(ev => document.addEventListener(ev, autoStartAudio, { capture: true, passive: true }));
  document.addEventListener("WeixinJSBridgeReady", () => {
    Sound.unlockAndAutoStartBgm();
    syncAudioButtons();
  }, false);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      if (typeof Sound.resumeIfInterrupted === "function") {
        Sound.resumeIfInterrupted();
      }
      if (Sound.ctx && Sound.ctx.state !== "running") {
        try {
          Sound.ctx.resume().then(() => {
            if (Sound.ctx && Sound.ctx.state !== "running") attachUnlockListeners();
          }).catch(() => {
            attachUnlockListeners();
          });
        } catch (e) {
          attachUnlockListeners();
        }
      }
    }
  });
  window.addEventListener("pageshow", () => {
    if (typeof Sound.resumeIfInterrupted === "function") {
      Sound.resumeIfInterrupted();
    }
  });
  Sound.onChange(() => {
    if (isAudioReadyToDetach()) {
      detachUnlockListeners();
    }
  });

  document.getElementById("btn-sound").addEventListener("click", () => {
    Sound.setSfxEnabled(!Sound.enabled);
    if (Sound.enabled) Sound.play("click");
  });

  document.getElementById("btn-bgm").addEventListener("click", () => {
    Sound.setBgmEnabled(!Sound.bgmEnabled);
    if (Sound.enabled) Sound.play("click");
  });

  // 音频控制台与 24 技能 / 14 地质事件试听室
  const audioStudioOverlay = document.getElementById("audio-studio-overlay");
  const skillsGrid = document.getElementById("studio-skills-grid");
  const eventsGrid = document.getElementById("studio-events-grid");
  const catStyle = {
    brutal: "border-rose-400/40 bg-rose-950/50 hover:bg-rose-900/60 text-rose-100",
    heal: "border-emerald-400/40 bg-emerald-950/50 hover:bg-emerald-900/60 text-emerald-100",
    defense: "border-sky-400/40 bg-sky-950/50 hover:bg-sky-900/60 text-sky-100",
    parasite: "border-purple-400/40 bg-purple-950/50 hover:bg-purple-900/60 text-purple-100",
    cataclysm: "border-orange-400/45 bg-orange-950/55 hover:bg-orange-900/65 text-orange-100",
    disaster: "border-amber-400/40 bg-amber-950/45 hover:bg-amber-900/55 text-amber-100",
    blessing: "border-emerald-400/45 bg-emerald-950/55 hover:bg-emerald-900/65 text-emerald-100"
  };

  const bgmGrid = document.getElementById("studio-bgm-grid");
  if (bgmGrid && Sound.BGM_ORDER && Sound.BGM_TRACKS) {
    Sound.BGM_ORDER.forEach(key => {
      const tr = Sound.BGM_TRACKS[key];
      const btn = document.createElement("button");
      btn.type = "button";
      btn.dataset.bgmTrack = key;
      btn.className = "text-left p-2.5 rounded-xl border border-[#c9a66b]/35 bg-[#c9a66b]/15 hover:bg-[#c9a66b]/25 text-[#f5e3be] transition";
      btn.innerHTML = `<div class="font-bold">${escapeHtml(tr.title)}</div><div class="text-[10px] text-[#c9d6cf] mt-0.5">${escapeHtml(tr.scene)}</div>`;
      btn.addEventListener("click", () => {
        if (!Sound.bgmEnabled) Sound.setBgmEnabled(true);
        Sound.setBgmTrack(key, { forceRestart: true, fadeSec: 1.4, fromGesture: true, loop: true });
      });
      bgmGrid.appendChild(btn);
    });
    syncAudioButtons();
  }

  if (skillsGrid && Sound.SKILL_CATALOG) {
    Sound.SKILL_CATALOG.forEach(item => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `text-left p-2.5 rounded-xl border transition ${catStyle[item.category] || catStyle.defense}`;
      btn.innerHTML = `<div class="font-bold">${item.num}. ${escapeHtml(item.name)}</div>`;
      btn.addEventListener("click", () => Sound.playSkill(item.key));
      skillsGrid.appendChild(btn);
    });
  }
  if (eventsGrid && Sound.EVENT_CATALOG) {
    Sound.EVENT_CATALOG.forEach(item => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `text-left p-2.5 rounded-xl border transition ${catStyle[item.category] || catStyle.disaster}`;
      btn.innerHTML = `<div class="font-bold">${escapeHtml(item.key)}</div>`;
      btn.addEventListener("click", () => Sound.playGeologicalEvent(item.key));
      eventsGrid.appendChild(btn);
    });
  }

  document.querySelectorAll("[data-audition-misc]").forEach(btn => {
    btn.addEventListener("click", () => {
      const k = btn.dataset.auditionMisc;
      if (k === "era") Sound.playEraBanner("寒武纪");
      else if (k === "plague") Sound.playPlagueBanner();
      else if (k === "parasite_feed" || k === "shell_block") Sound.playSkill(k);
      else Sound.play(k);
    });
  });

  document.getElementById("btn-audio-studio").addEventListener("click", () => {
    Sound.unlockAndAutoStartBgm();
    Sound.play("click");
    syncAudioButtons();
    audioStudioOverlay.classList.remove("hidden");
  });
  const closeAudioStudio = () => {
    audioStudioOverlay.classList.add("hidden");
    if (window.StoryCampaign?.isActive()) Sound.setBgmTrack(window.StoryCampaign.getActiveBgmTrack?.() || "cambrian", { fromGesture: true });
  };
  document.getElementById("btn-close-audio-studio").addEventListener("click", closeAudioStudio);
  audioStudioOverlay.addEventListener("click", (e) => { if (e.target === audioStudioOverlay) closeAudioStudio(); });
  document.getElementById("studio-toggle-bgm").addEventListener("click", () => Sound.setBgmEnabled(!Sound.bgmEnabled));
  document.getElementById("studio-toggle-sfx").addEventListener("click", () => { Sound.setSfxEnabled(!Sound.enabled); if (Sound.enabled) Sound.play("click"); });
  document.getElementById("studio-bgm-vol").addEventListener("input", (e) => Sound.setBgmVolume(Number(e.target.value) / 100));
  document.getElementById("studio-sfx-vol").addEventListener("input", (e) => Sound.setSfxVolume(Number(e.target.value) / 100));

  const rulesOverlay = document.getElementById("rules-overlay");
  const openRulesModal = () => {
    rulesOverlay.classList.remove("hidden");
    document.documentElement.classList.add("rules-modal-open");
    document.body.classList.add("rules-modal-open");
    const rb = rulesOverlay.querySelector(".rules-body");
    if (rb) rb.scrollTop = 0;
  };
  const closeRulesModal = () => {
    rulesOverlay.classList.add("hidden");
    document.documentElement.classList.remove("rules-modal-open");
    document.body.classList.remove("rules-modal-open");
    if (window.Tutorial && typeof window.Tutorial.onRulesClosed === "function") {
      window.Tutorial.onRulesClosed();
    }
  };
  document.getElementById("btn-rules").addEventListener("click", () => {
    Sound.play("click");
    openRulesModal();
    if (window.Tutorial && window.Tutorial.isActive()) window.Tutorial.onRulesOpened();
  });
  document.getElementById("btn-start-tutorial")?.addEventListener("click", () => window.Tutorial?.start(0));
  document.getElementById("btn-header-tutorial")?.addEventListener("click", () => window.Tutorial?.start(0));
  document.getElementById("btn-tutorial-exit")?.addEventListener("click", () => window.Tutorial?.exit(false));
  document.querySelectorAll("[data-tut-start]").forEach(btn => {
    btn.addEventListener("click", () => window.Tutorial?.start(Number(btn.dataset.tutStart) || 0));
  });
  document.querySelectorAll("[data-tut-jump]").forEach(btn => {
    btn.addEventListener("click", () => {
      Sound.play("click");
      window.Tutorial?.runModule(Number(btn.dataset.tutJump) || 0);
    });
  });
  document.getElementById("btn-close-rules").addEventListener("click", closeRulesModal);
  rulesOverlay.addEventListener("click", (e) => { if (e.target === rulesOverlay) closeRulesModal(); });

  document.querySelectorAll(".rule-tab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      Sound.play("click");
      const tab = btn.dataset.rtab;
      document.querySelectorAll(".rule-tab-btn").forEach(b => {
        const active = b.dataset.rtab === tab;
        b.className = active
          ? "rule-tab-btn px-4 py-2.5 border-b-2 border-[#e6c27a] text-[#f5e3be] shrink-0"
          : "rule-tab-btn px-4 py-2.5 border-b-2 border-transparent text-[#9fb0aa] hover:text-white shrink-0";
      });
      document.querySelectorAll(".rule-tab-panel").forEach(p => {
        p.classList.toggle("hidden", p.id !== `rtab-${tab}`);
      });
      const rb = rulesOverlay.querySelector(".rules-body");
      if (rb) rb.scrollTop = 0;
    });
  });

  // 首次访问检测：无任何游玩/教程/单机/联机记录且非房间邀请链接时，自动启动新手教程
  function hasExistingPlayRecord() {
    try {
      if (new URLSearchParams(window.location.search).get("room")) return true;
      if (localStorage.getItem("jingshengdao_has_played_v1") === "1") return true;
      if (localStorage.getItem("bio_evo_session_v1")) return true;
      const rawLedger = localStorage.getItem("jingshengdao_campaign_ledger_v1");
      if (rawLedger) {
        const lg = JSON.parse(rawLedger);
        if (lg && (
          lg.cambrian_attempts > 0 || lg.cambrian_cleared ||
          lg.ordovician_attempts > 0 || lg.ordovician_cleared ||
          lg.silurian_attempts > 0 || lg.silurian_cleared ||
          (Array.isArray(lg.unlocked_traits) && lg.unlocked_traits.length > 0) ||
          (lg.chapters && Object.values(lg.chapters).some(c => c && (c.attempts > 0 || c.cleared)))
        )) {
          return true;
        }
      }
    } catch (e) {}
    return false;
  }

  document.getElementById("btn-create-room")?.addEventListener("click", () => {
    try { localStorage.setItem("jingshengdao_has_played_v1", "1"); } catch (e) {}
  });
  document.getElementById("btn-join-room")?.addEventListener("click", () => {
    try { localStorage.setItem("jingshengdao_has_played_v1", "1"); } catch (e) {}
  });

  if (!hasExistingPlayRecord()) {
    setTimeout(() => {
      if (currentView === "lobby" && !window.StoryCampaign?.isActive() && !window.Tutorial?.isActive() && typeof window.Tutorial?.start === "function") {
        window.Tutorial.start(0);
      }
    }, 380);
  }
});
