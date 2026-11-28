// ============================================================================
// 《竞生岛》单机剧情战役 · 核心引擎框架（棋盘、弹窗、特效、手账、零侵入挂载）
// 路径：public/expansions/story-campaign/engine/campaign-core.js
// ============================================================================

(function (global) {
  "use strict";

  const Shared = global.StoryCampaignShared;
  const {
    AI_HERBIVORE_MS,
    AI_CARNIVORE_MS,
    AI_PARASITE_RESULT_MS,
    loadLedger,
    saveLedger,
    defaultLedger,
    encodeGeneCode,
    decodeGeneCode,
    getTraitDisplayName,
    getTraitIcon,
    getChapterLedger,
    clampHp,
    safeSound,
    warmArt,
    sceneArt,
    PORTRAIT_REGISTRY,
    TRAIT_ICONS,
    CHAPTERS,
    getChapter,
    getChapterByLevel,
    getPortraitUrl,
    NOTOCHORD_ICON,
    JAW_ICON,
    buildSceneHtml
  } = Shared;

  const StoryCampaign = {
    active: false,
    activeChapter: null,
    level: null,
    game: null,
    rev: 5000,
    promptSeq: 1,
    logSeq: 1,
    actionSeq: 1,
    bannerSeq: 1,
    timers: [],
    pendingResolver: null,
    awaitingNotochordClick: false,
    checkpoints: {},
    ledger: loadLedger(),

    // 通用运行时状态（各章节专属字段通过 chapter.createRunState() 动态合并）
    runState: {
      playerActionsLeft: 3,
      playerActedTypes: new Set(),
      carnReproPending: {},
      playerReproPendingRound: -1,
      playerReproCooldownUntil: -1,
      highHpStreak: 0,
      parasiteLockedPlayer: false
    },

    isActive() {
      return this.active;
    },

    _clearTimers() {
      while (this.timers.length) clearTimeout(this.timers.pop());
      document.querySelectorAll(".sc-dodge-fx-layer, .sc-oil-fx-layer, .sc-iceage-fx-layer").forEach(effect => effect.remove());
    },

    _sleep(ms) {
      return new Promise(resolve => {
        const id = setTimeout(() => {
          if (!this.active) return;
          resolve();
        }, ms);
        this.timers.push(id);
      });
    },

    _addLog(text, tone = "normal") {
      if (!this.game) return;
      this.game.logs.push({ id: this.logSeq++, round: this.game.roundNum || 1, text, tone, ts: Date.now() });
      if (this.game.logs.length > 100) this.game.logs.shift();
    },

    _emitAction(actorPid, targetPid, kind, symbol, label, animType = null, meta = null, sfx = null) {
      if (!this.game) return;
      this.game.lastAction = {
        id: this.actionSeq++,
        actorPid,
        targetPid,
        kind,
        symbol,
        label,
        animType: animType || symbol,
        sfx: sfx || animType || null,
        meta,
        ts: Date.now()
      };
    },

    _emitPredation(actorPid, targetPid, label, kind = "attack") {
      this._emitAction(actorPid, targetPid, kind, "sword", label, null, { arcTone: "violet" }, "predation");
    },

    _emitCompetition(actorPid, targetPid, label, r1, r2) {
      this._emitAction(actorPid, targetPid, "compete", "dice", label, "competition", { r1, r2 });
    },

    _emitBanner(kind, title, subtitle, affectedText) {
      if (!this.game) return;
      this.game.envBanner = {
        id: this.bannerSeq++,
        round: this.game.roundNum,
        kind,
        title,
        subtitle,
        affectedText,
        ts: Date.now()
      };
    },

    getActiveChapter() {
      if (this.activeChapter && (!this.level || this.activeChapter.level === this.level)) {
        return this.activeChapter;
      }
      return getChapterByLevel(this.level);
    },

    getActiveBgmTrack() {
      const chapter = this.getActiveChapter();
      return (chapter && chapter.bgmTrack) || "cambrian";
    },

    // 兼容旧版外部调用的只读别名（核心引擎内部已完全解耦，不再直接判断具体章节）
    isOrdovician() {
      return Boolean(this.level && this.level.id === "ordovician_2");
    },

    isSilurian() {
      return Boolean(this.level && this.level.id === "silurian_3");
    },

    isDevonian() {
      return Boolean(this.level && this.level.id === "devonian_4");
    },

    startChapter(chapterId, skipIntro = false) {
      const chapter = getChapter(chapterId);
      if (!chapter || typeof chapter.start !== "function") return false;
      try { localStorage.setItem("jingshengdao_has_played_v1", "1"); } catch (e) {}
      this.activeChapter = chapter;
      chapter.start(this, skipIntro);
      return true;
    },

    // 供所有章节引擎复用的统一启动前置流程（清理计时器、注册立绘、切换 BGM、重置状态与棋盘）
    _prepareChapterStart(chapterIdOrDef, options = {}) {
      const chapter = typeof chapterIdOrDef === "string" ? getChapter(chapterIdOrDef) : chapterIdOrDef;
      if (!chapter || !chapter.level) return null;
      if (global.Tutorial && global.Tutorial.isActive()) {
        global.Tutorial.exit(false);
      }
      if (typeof disconnectStream === "function") disconnectStream();
      this._clearTimers();
      this._hideCardCallout();
      this._ensureDomScaffold();
      this._registerPortraits();

      // 清理上一个章节可能残留的 body class
      this._clearChapterBodyClasses();

      this.activeChapter = chapter;
      this.level = chapter.level;
      this.active = true;
      document.body.classList.add("sc-campaign-active");
      if (Array.isArray(chapter.bodyClasses)) {
        chapter.bodyClasses.forEach(cls => { if (cls) document.body.classList.add(cls); });
      }
      if (typeof updatePortraitHint === "function") updatePortraitHint();
      global.Sound?.setBgmTrack(this.getActiveBgmTrack(), { fromGesture: true });

      this.awaitingNotochordClick = false;
      this.pendingResolver = null;
      this.checkpoints = {};
      if (options.recordGenericAttempt) {
        const chLedger = getChapterLedger(this.ledger, chapter.id);
        chLedger.attempts = (chLedger.attempts || 0) + 1;
        saveLedger(this.ledger);
      }

      this._resetRunState();
      this.game = this._buildFreshGame();
      document.getElementById("sc-turbidity-backdrop")?.classList.add("hidden");
      document.getElementById("sc-notochord-cta")?.classList.add("hidden");
      return chapter;
    },

    _clearChapterBodyClasses() {
      CHAPTERS.forEach(ch => {
        if (Array.isArray(ch.bodyClasses)) {
          ch.bodyClasses.forEach(cls => { if (cls) document.body.classList.remove(cls); });
        }
        if (Array.isArray(ch.transientBodyClasses)) {
          ch.transientBodyClasses.forEach(cls => { if (cls) document.body.classList.remove(cls); });
        }
      });
    },

    _registerPortraits() {
      if (typeof SPECIES_ART_URL !== "undefined") {
        Object.assign(SPECIES_ART_URL, PORTRAIT_REGISTRY);
      }
    },

    async _warmPortraits() {
      const game = this.game;
      const chapter = this.getActiveChapter();
      const map = (chapter && chapter.portraits) || PORTRAIT_REGISTRY;
      const portraitUrls = [...new Set(Object.values(map).filter(Boolean))];
      for (let i = 0; i < portraitUrls.length && this.active && this.game === game; i += 3) {
        await Promise.all(portraitUrls.slice(i, i + 3).map(warmArt));
      }
      // 接着低并发静默预热本章节的剧情插图（2 张一组），避免切幕时移动端临时等待下载
      const sceneMap = (chapter && chapter.level && chapter.level.art) || {};
      const sceneUrls = [...new Set(Object.values(sceneMap).filter(u => typeof u === "string" && /\.(webp|png|jpg)(\?|$)/i.test(u)))];
      for (let i = 0; i < sceneUrls.length && this.active && this.game === game; i += 2) {
        await Promise.all(sceneUrls.slice(i, i + 2).map(warmArt));
      }
    },

    _buildFreshGame() {
      const lvl = this.level;
      const players = lvl.roster.map(cfg => ({
        pid: cfg.pid,
        name: cfg.name,
        isHuman: Boolean(cfg.isSelf),
        aiTakeover: false,
        online: true,
        isSelf: Boolean(cfg.isSelf),
        species: cfg.species,
        emoji: cfg.emoji,
        talent: cfg.talent,
        role: cfg.role,
        taxonomicGroup: cfg.taxonomicGroup,
        hp: cfg.hp,
        isInfiniteHp: Boolean(cfg.isInfiniteHp),
        alive: true,
        deathRound: null,
        attributes: [...cfg.attributes],
        traits: cfg.traits ? JSON.parse(JSON.stringify(cfg.traits)) : [],
        hasPhotosynthesis: false,
        attrsHidden: !cfg.isSelf,
        hasShell: false,
        amnioticEggUsed: false,
        facultativePartnerId: null,
        obligatePartnerId: null,
        rootExpansionUnlocked: false,
        learnedToxins: [],
        learnedRepellentCount: 0,
        learnedImmuneCount: 0,
        selfCleanImmuneRound: -1,
        migrateImmuneUntilRound: -1,
        psychWarUnlockByPredator: {},
        stealthAmbushTargetId: null,
        stealthAmbushRound: null,
        finalHostId: cfg.finalHostId ?? null,
        intermediateHostIds: [],
        fedThisRound: false,
        roundsSinceFed: 0,
        competedWith: [],
        myInteractions: []
      }));

      const chapter = this.getActiveChapter();
      const initCfg = (chapter && chapter.initialGameConfig) || lvl.initialGameConfig || {};
      return {
        campaignBoardKey: `${lvl.id}:${this.rev}`,
        roundNum: 1,
        phase: "action",
        activePid: 0,
        viewerPid: lvl.playerPid,
        currentEra: lvl.era,
        currentEraBuffs: Array.isArray(initCfg.currentEraBuffs) ? [...initCfg.currentEraBuffs] : [],
        currentPlague: null,
        currentEvent: initCfg.currentEvent || `${lvl.era}演化事件`,
        currentEventDesc: initCfg.currentEventDesc || lvl.goalShort || "在演化博弈中存活并达成章节目标",
        envBanner: null,
        prosperityMinStreak: 0,
        plantProsperityDisabled: true,
        herbivoreCollapseRound: null,
        carnivoreCollapseRound: null,
        winType: null,
        winnerIds: [],
        waitingForName: null,
        players,
        logs: [],
        lastAction: null,
        myPrompt: null
      };
    },

    _pushState(resetBoardTrackers = false) {
      if (!this.active || !this.game) return;
      if (resetBoardTrackers) {
        this.game.lastAction = null;
        if (typeof TableFX !== "undefined") TableFX.reset();
        if (typeof lastStateRev !== "undefined") lastStateRev = 0;
        if (typeof lastRenderedLogId !== "undefined") lastRenderedLogId = 0;
        if (typeof lastActionAnimId !== "undefined") lastActionAnimId = 0;
        if (typeof lastEnvBannerId !== "undefined") lastEnvBannerId = 0;
        if (typeof prevHpByPid !== "undefined") prevHpByPid = {};
        if (typeof controlsStamp !== "undefined") controlsStamp = null;
        if (typeof pendingTargetPick !== "undefined") pendingTargetPick = null;
        const logEl = document.getElementById("panel-log");
        if (logEl) logEl.innerHTML = "";
        document.getElementById("target-prompt")?.classList.add("hidden");
        document.getElementById("modal-overlay")?.classList.add("hidden");
      }

      this.rev += 1;
      const snap = {
        code: "CAMPAIGN",
        rev: this.rev,
        status: "playing",
        aiSpeed: 1100,
        isHost: true,
        myTokenValid: true,
        myMemberId: 1,
        myName: (this.game.players[this.level?.playerPid]?.name) || "演化者",
        members: [{ id: 1, index: 0, name: (this.game.players[this.level?.playerPid]?.name) || "演化者", isHost: true, isSelf: true, online: true }],
        chats: [],
        game: JSON.parse(JSON.stringify(this.game))
      };

      if (typeof roomCode !== "undefined") roomCode = "CAMPAIGN";
      if (typeof myToken !== "undefined") myToken = "CAMPAIGN_TOKEN";
      if (typeof onStateSnapshot === "function") onStateSnapshot(snap);

      const roomBadge = document.getElementById("header-room-badge");
      if (roomBadge) roomBadge.textContent = `剧情战役: ${this.level?.era || "寒武纪"}`;
      const connBadge = document.getElementById("header-conn-badge");
      if (connBadge) {
        connBadge.classList.add("hidden");
      }
      if (typeof activeSideTab !== "undefined") activeSideTab = "log";
      document.getElementById("panel-log")?.classList.remove("hidden");
      document.getElementById("panel-chat")?.classList.add("hidden");
      if (typeof syncDrawerToggleLabel === "function") syncDrawerToggleLabel();

      this._updateCampaignBar();
      this._decorateBoard();
    },

    _decorateBoard(game = typeof state === "undefined" ? null : state?.game) {
      if (!this.active || !this.game || typeof specimenCards === "undefined" ||
        game?.campaignBoardKey !== this.game.campaignBoardKey) return;
      const lvl = this.level;
      for (const p of this.game.players) {
        const card = specimenCards.get(p.pid);
        if (!card || !card._parts) continue;

        // 1. 菌藻 ∞ 血条定制 + 悬停科普提示（奥陶纪冰期减产标注 +0.5）
        if (p.isInfiniteHp) {
          if (card._parts.hpNumber) {
            card._parts.hpNumber.textContent = "∞";
            card._parts.hpNumber.classList.add("sc-inf-hp-num");
            card._parts.hpNumber.title = lvl.copy.infAlgaeTip;
          }
          if (card._parts.hpSlot) {
            card._parts.hpSlot.innerHTML = `<div class="sc-inf-track" title="${escapeHtml(lvl.copy.infAlgaeTip)}"></div>`;
          }
        }

        const chapter = this.getActiveChapter();

        // 2. 替换非玩家离场文案（由章节自定义哪些目标显示“已灭绝”，其余显示“已撤离”）
        if (!p.alive && !p.isSelf) {
          const isExtinctBoss = Boolean(chapter && typeof chapter.isExtinctBoss === "function" && chapter.isExtinctBoss(p, this));
          if (card._parts.hpNumber) card._parts.hpNumber.textContent = isExtinctBoss ? "已灭绝" : "已撤离";
          if (card._parts.fossilSlot) {
            card._parts.fossilSlot.innerHTML = `<span class="fossil-stamp" aria-hidden="true">R${p.deathRound || this.game.roundNum} ${isExtinctBoss ? "灭绝" : "撤离"}</span>`;
          }
        }

        // 3. 允许章节定制卡牌装饰；未定制的玩家卡默认自动渲染 p.traits 进化特征栏
        const handledCustomCard = Boolean(
          chapter && typeof chapter.decorateCard === "function" && chapter.decorateCard(this, p, card)
        );
        if (!handledCustomCard && p.isSelf && card._parts.attrs) {
          this._renderStandardTraitRow(p, card);
        }
      }
    },

    _renderStandardTraitRow(p, card) {
      let row = card.querySelector(".sc-card-trait-row");
      if (!row) {
        row = document.createElement("div");
        row.className = "sc-card-trait-row";
        card._parts.attrs.insertAdjacentElement("afterend", row);
      }
      const names = (p.traits || []).map(t => (typeof t === "string" ? t : t.name)).filter(Boolean);
      const key = `${this.level?.id || "std"}:${names.join("|")}`;
      if (row.dataset.trait !== key) {
        row.dataset.trait = key;
        row.innerHTML = `
          <span class="sc-card-trait-label">进化特征</span>
          ${names.map(n => `<button type="button" class="sc-card-trait-pill" data-sc-trait="${escapeHtml(n)}">${getTraitIcon(n) || TRAIT_ICONS[n] || ""}<span>${escapeHtml(getTraitDisplayName(n))}</span></button>`).join("")}
        `;
        row.querySelectorAll("[data-sc-trait]").forEach(btn => {
          btn.onclick = (e) => {
            e.stopPropagation();
            this._onTraitIconClicked(btn.dataset.scTrait);
          };
        });
      }
      return row;
    },

    _ensureDomScaffold() {
      // 1. 顶部战役条（挂载在 #tutorial-bar 旁）
      if (!document.getElementById("sc-campaign-bar")) {
        const tutBar = document.getElementById("tutorial-bar");
        if (tutBar && tutBar.parentElement) {
          const bar = document.createElement("div");
          bar.id = "sc-campaign-bar";
          bar.className = "hidden";
          bar.innerHTML = `
            <div class="sc-bar-left">
              <span class="sc-era-pill" id="sc-bar-era">寒武纪 · 518 Ma</span>
              <span class="sc-goal-text" id="sc-bar-goal"></span>
            </div>
            <div class="sc-bar-right">
              <button type="button" id="sc-bar-trait-btn" class="sc-trait-chip" title="查看进化特征">
                <span id="sc-bar-trait-icon" data-upgraded="false">${NOTOCHORD_ICON}</span>
                <span id="sc-bar-trait-text">进化特征：脊索</span>
              </button>
              <button type="button" id="sc-bar-ledger-btn" class="px-2 py-0.5 rounded-md bg-amber-950/80 hover:bg-amber-900 text-amber-200 border border-amber-400/40 text-[10px] font-semibold transition">📜 演化日志</button>
              <button type="button" id="sc-bar-restart-btn" class="px-2 py-0.5 rounded-md bg-white/10 hover:bg-white/20 text-sky-100 border border-sky-400/35 text-[10px] font-semibold transition">快速重开</button>
              <button type="button" id="sc-bar-exit-btn" class="px-2 py-0.5 rounded-md bg-rose-900/75 hover:bg-rose-800 text-rose-100 border border-rose-500/40 text-[10px] font-semibold transition">退出战役</button>
            </div>
          `;
          tutBar.insertAdjacentElement("afterend", bar);
          bar.querySelector("#sc-bar-trait-btn").addEventListener("click", () => this._onTraitIconClicked());
          bar.querySelector("#sc-bar-ledger-btn").addEventListener("click", () => {
            safeSound("click");
            this.openLedger();
          });
          bar.querySelector("#sc-bar-restart-btn").addEventListener("click", () => {
            safeSound("click");
            this.restartLevel(true);
          });
          bar.querySelector("#sc-bar-exit-btn").addEventListener("click", () => {
            safeSound("click");
            this.exit();
          });
        }
      }

      const overlayHost = document.getElementById("landscape-shell") || document.body;

      // 2. 全屏电影演出层（挂载至 #landscape-shell，强制横屏时同步旋转）
      if (!document.getElementById("sc-cinema-overlay")) {
        const el = document.createElement("div");
        el.id = "sc-cinema-overlay";
        el.className = "sc-cinema-overlay hidden";
        el.setAttribute("role", "dialog");
        el.setAttribute("aria-modal", "true");
        el.setAttribute("aria-label", "单机剧情战役");
        overlayHost.appendChild(el);
      }

      // 3. 海底浊流背景特效层
      if (!document.getElementById("sc-turbidity-backdrop")) {
        const mud = document.createElement("div");
        mud.id = "sc-turbidity-backdrop";
        mud.className = "sc-turbidity-backdrop hidden";
        mud.setAttribute("aria-hidden", "true");
        overlayHost.appendChild(mud);
      }

      // 4. 脊索点击高亮引导条
      if (!document.getElementById("sc-notochord-cta")) {
        const cta = document.createElement("div");
        cta.id = "sc-notochord-cta";
        cta.className = "sc-notochord-cta-banner hidden";
        overlayHost.appendChild(cta);
      }
    },

    _updateCampaignBar() {
      const bar = document.getElementById("sc-campaign-bar");
      if (!bar) return;
      bar.classList.toggle("hidden", !this.active);
      if (!this.active || !this.game) return;
      document.getElementById("tutorial-bar")?.classList.add("hidden");
      document.getElementById("tutorial-step-hint")?.classList.add("hidden");

      const eraEl = document.getElementById("sc-bar-era");
      if (eraEl && this.level) {
        eraEl.textContent = `${this.level.era} · ${this.level.eraEn.split("·")[1]?.trim() || ""}`;
      }
      const chapter = this.getActiveChapter();
      const goalEl = document.getElementById("sc-bar-goal");
      if (goalEl) {
        if (chapter && typeof chapter.getGoalText === "function") {
          goalEl.textContent = chapter.getGoalText(this);
        } else {
          goalEl.textContent = this.level.goalShort
            ? `目标：${this.level.goalShort}（第 ${this.game.roundNum}/${this.level.maxRounds} 回合）`
            : `目标：存活满 ${this.level.maxRounds} 回合（当前第 ${this.game.roundNum}/${this.level.maxRounds} 回合）`;
        }
      }

      const traitBtn = document.getElementById("sc-bar-trait-btn");
      const traitIcon = document.getElementById("sc-bar-trait-icon");
      const traitTxt = document.getElementById("sc-bar-trait-text");
      if (traitBtn && traitTxt) {
        let stateInfo = null;
        if (chapter && typeof chapter.getBarTraitState === "function") {
          stateInfo = chapter.getBarTraitState(this);
        } else {
          const me = this.game.players[this.level.playerPid];
          const count = (me?.traits || []).length;
          stateInfo = {
            iconKey: `${this.level?.id || "std"}_${count}`,
            iconHtml: JAW_ICON,
            text: `进化特征(${count}) · 点击查看`,
            urgent: Boolean(this.awaitingNotochordClick)
          };
        }
        if (stateInfo) {
          if (traitIcon && stateInfo.iconKey && traitIcon.dataset.upgraded !== stateInfo.iconKey) {
            traitIcon.dataset.upgraded = stateInfo.iconKey;
            traitIcon.innerHTML = stateInfo.iconHtml || NOTOCHORD_ICON;
          }
          traitTxt.textContent = stateInfo.text || "";
          traitBtn.classList.toggle("sc-trait-urgent", Boolean(stateInfo.urgent));
          traitBtn.classList.remove("sc-trait-cooldown");
        }
      }
    },

    _setHint(text) {
      const box = document.getElementById("tutorial-step-hint");
      const txt = document.getElementById("tutorial-step-hint-text");
      if (!box || !txt) return;
      if (!text) {
        box.classList.add("hidden");
        return;
      }
      txt.textContent = text;
      box.classList.remove("hidden");
    },

    _showCinemaHtml(html) {
      const overlay = document.getElementById("sc-cinema-overlay");
      if (!overlay) return;
      overlay.innerHTML = html;
      overlay.setAttribute("aria-label", `${this.level.era}剧情`);
      overlay.classList.remove("hidden");
      const stage = overlay.querySelector(".sc-cinema-stage");
      stage?.setAttribute("tabindex", "-1");
      stage?.querySelector(".sc-cinema-body")?.setAttribute("tabindex", "0");
      if (typeof currentView === "undefined" || currentView !== "ledger") stage?.focus({ preventScroll: true });
      const image = stage?.querySelector(".sc-scene-art");
      if (image) {
        const reveal = () => {
          if (image.naturalWidth) image.classList.add("sc-art-ready");
        };
        if (typeof image.decode === "function") {
          image.decode().then(reveal, reveal);
        } else if (image.complete) {
          reveal();
        } else {
          image.addEventListener("load", reveal, { once: true });
        }
      }
      requestAnimationFrame(() => overlay.classList.add("sc-visible"));
    },

    _hideCinema() {
      const overlay = document.getElementById("sc-cinema-overlay");
      if (!overlay) return;
      overlay.classList.remove("sc-visible");
      overlay.classList.add("hidden");
      overlay.innerHTML = "";
    },

    restartLevel(skipIntro = true) {
      this._hideCardCallout();
      const chapter = this.getActiveChapter();
      if (chapter && typeof chapter.start === "function") {
        chapter.start(this, skipIntro);
      }
    },

    _resetRunState() {
      const base = {
        playerActionsLeft: 3,
        playerActedTypes: new Set(),
        carnReproPending: {},
        playerReproPendingRound: -1,
        playerReproCooldownUntil: -1,
        highHpStreak: 0,
        parasiteLockedPlayer: false
      };
      const chapter = this.getActiveChapter();
      const extra = chapter && typeof chapter.createRunState === "function"
        ? (chapter.createRunState(this) || {})
        : {};
      this.runState = { ...base, ...extra };
    },

    exit() {
      const chapter = this.getActiveChapter();
      this._clearTimers();
      this.active = false;
      if (chapter && typeof chapter.onExit === "function") {
        chapter.onExit(this);
      }
      document.body.classList.remove("sc-campaign-active");
      this._clearChapterBodyClasses();
      this.awaitingNotochordClick = false;
      this.pendingResolver = null;
      this.checkpoints = {};
      this.activeChapter = null;
      this._hideCinema();
      this._hideCardCallout();
      this._setHint("");
      document.querySelectorAll(".sc-card-trait-row").forEach(row => row.remove());
      document.getElementById("sc-campaign-bar")?.classList.add("hidden");
      document.getElementById("sc-turbidity-backdrop")?.classList.add("hidden");
      document.getElementById("sc-notochord-cta")?.classList.add("hidden");
      document.getElementById("modal-overlay")?.classList.add("hidden");

      if (typeof roomCode !== "undefined") roomCode = null;
      if (typeof myToken !== "undefined") myToken = null;
      if (typeof state !== "undefined") state = null;
      if (typeof prevHpByPid !== "undefined") prevHpByPid = {};
      if (typeof showView === "function") showView("lobby");
      document.getElementById("btn-leave-room")?.classList.add("hidden");
      document.getElementById("header-room-badge")?.classList.add("hidden");
      document.getElementById("header-round-badge")?.classList.add("hidden");
      document.getElementById("header-turn-badge")?.classList.add("hidden");
      document.getElementById("header-conn-badge")?.classList.add("hidden");
      document.getElementById("btn-toggle-drawer")?.classList.add("hidden");
      document.getElementById("btn-toggle-action-panel")?.classList.add("hidden");
      if (global.Sound && typeof global.Sound.syncBgmForGameState === "function") {
        global.Sound.syncBgmForGameState(null, "lobby");
      }
    },

    // ========================================================================
    // 开场三屏动画故事
    // ========================================================================
    _playIntroSlide(idx) {
      const slides = this.level.introSlides;
      if (idx >= slides.length) {
        this._beginMatch();
        return;
      }
      const s = slides[idx];
      safeSound(s.traitUnlock ? "heal" : "click");

      const unlockHtml = s.traitUnlock
        ? `<div class="mt-3 flex justify-center">
             <div class="sc-trait-unlock-card">
               ${(this.getActiveChapter()?.getIntroTraitIcon?.(this, s)) || getTraitIcon(s.traitUnlock.iconKey || s.traitUnlock.name) || NOTOCHORD_ICON}
               <div class="text-left">
                 <div class="text-xs font-extrabold text-amber-200">获得进化特征 · ${escapeHtml(s.traitUnlock.name)}</div>
                 <div class="text-[11px] text-amber-100/80">${escapeHtml(s.traitUnlock.subtitle)}</div>
               </div>
             </div>
           </div>`
        : "";

      this._showCinemaHtml(`
        <div class="sc-cinema-stage">
          <div class="sc-cinema-header flex items-center justify-between gap-2">
            <span class="text-[11px] font-bold tracking-[0.14em] uppercase text-sky-300">${escapeHtml(s.kicker)}</span>
            <button type="button" id="sc-intro-skip" class="text-[11px] px-2.5 py-1 rounded-lg bg-white/8 hover:bg-white/15 text-slate-300 transition">跳过开场</button>
          </div>
          ${buildSceneHtml(s.scene)}
          <div class="sc-cinema-body">
            <h2 class="text-lg sm:text-xl font-bold text-[#fbf4e4] font-serif-title">${escapeHtml(s.title)}</h2>
            <p class="mt-2.5 text-sm sm:text-base text-[#e6f0ed] leading-relaxed whitespace-pre-line">${escapeHtml(s.body)}</p>
            ${unlockHtml}
          </div>
          <div class="sc-cinema-footer flex items-center justify-between gap-2">
            <span class="text-[11px] text-slate-400">序幕 ${idx + 1} / ${slides.length}</span>
            <button type="button" id="sc-intro-next" class="sc-lobby-btn-primary px-5 py-2 rounded-xl text-sm font-bold">${escapeHtml(s.btnText)}</button>
          </div>
        </div>
      `);

      const next = slides[idx + 1];
      if (next) {
        if (sceneArt[next.scene]) warmArt(sceneArt[next.scene]);
        const chapter = this.getActiveChapter();
        if (next.traitUnlock && chapter?.level?.art?.fish) warmArt(chapter.level.art.fish);
      } else {
        this._warmPortraits();
      }

      document.getElementById("sc-intro-skip").onclick = () => {
        safeSound("click");
        this._beginMatch();
      };
      document.getElementById("sc-intro-next").onclick = () => {
        safeSound("click");
        this._playIntroSlide(idx + 1);
      };
    },

    _beginMatch() {
      this._hideCinema();
      this._warmPortraits();
      const chapter = this.getActiveChapter();
      if (chapter && typeof chapter.onBeginMatch === "function") {
        chapter.onBeginMatch(this);
        return;
      }
      this._pushState(true);
    },


    _markFed(p) {
      if (!p) return;
      p.fedThisRound = true;
      p.roundsSinceFed = 0;
    },

    // ---------- 回合末饥饿结算（食草/食肉连续 2 回合未成功捕食 -1 血） ----------
    async _resolveStarvation(roundNum) {
      const me = this.game.players[this.level.playerPid];
      for (const p of this.game.players) {
        if (!p.alive) continue;
        if (global.GameIds ? !global.GameIds.isAnimal(p) : (p.role !== "食肉动物" && p.role !== "食草动物")) continue;
        if (p.fedThisRound) {
          p.roundsSinceFed = 0;
          continue;
        }
        p.roundsSinceFed = (p.roundsSinceFed || 0) + 1;
        if (p.roundsSinceFed >= 2) {
          p.hp = clampHp(p.hp - 1);
          this._addLog(`🍽 ${p.name} 连续 ${p.roundsSinceFed} 回合未成功捕食，因饥饿血量 -1 → ${fmtHp(p.hp)}`, "dmg");
          this._emitAction(p.pid, p.pid, "attack", "dmg", "饥饿 -1");
          if (p.isSelf) {
            this._pushState(false);
            await this._sleep(1050);
            if (!this.active) return false;
            if (p.hp <= 0) {
              p.alive = false;
              p.deathRound = roundNum;
              this._loseFacultativePartner(p);
              this._pushState(false);
              this._showFailureScreen(this.level.copy.deathReasons.starvation || this.level.copy.deathReasons.freePlay, false);
              return false;
            }
          } else {
            this._checkNpcWithdraw(p);
            this._pushState(false);
            await this._sleep(650);
            if (!this.active) return false;
          }
        }
      }
      return me.alive;
    },

    // ---------- 寄生虫行动（玩家连续高血量时将触发宿主转换寄生玩家！） ----------
    async _runParasiteTurn() {
      const para = this.game.players[0];
      const me = this.game.players[this.level.playerPid];
      if (!para.alive) return;

      // 若章节开启了寄生虫高血量锁定机制，第 5 回合起玩家连续 2 回合高血量（≥ 4.5）触发宿主转换
      const chapter = this.getActiveChapter();
      if (chapter?.parasiteHighHpLock && this.game.roundNum >= 5 && !this.runState.parasiteLockedPlayer && this.runState.highHpStreak >= 2 && me.alive) {
        this.runState.parasiteLockedPlayer = true;
        if (para.finalHostId != null && para.finalHostId !== me.pid && !para.intermediateHostIds.includes(para.finalHostId)) {
          para.intermediateHostIds.push(para.finalHostId);
        }
        para.finalHostId = me.pid;
        this.game.activePid = 0;
        this.game.waitingForName = para.name;
        this._addLog(this.level.copy.parasiteLockOn, "dmg");
        this._emitAction(0, me.pid, "special", "parasite", `宿主转换：锁定${me.name}！`, null, null, "host_switch");
        this._pushState(false);
        if (typeof showToast === "function") showToast("原始寄生蠕虫已转换宿主寄生到你身上！");
        await this._sleep(1400);
      }

      let host = this.game.players[para.finalHostId];
      if (!host || !host.alive) {
        host = this.game.players[3].alive ? this.game.players[3] : (this.game.players[4].alive ? this.game.players[4] : null);
        para.finalHostId = host ? host.pid : null;
      }
      if (!host) {
        this._markNpcWithdraw(para, "宿主均已撤离");
        return;
      }
      this.game.activePid = 0;
      this.game.waitingForName = para.name;
      this._pushState(false);
      await this._sleep(AI_HERBIVORE_MS);

      para.hp = clampHp(para.hp + 0.5);
      host.hp = clampHp(host.hp - 0.5);
      this._addLog(`${para.name} 吸取宿主 ${host.name} 营养（自身 +0.5，${host.name} -0.5 → ${fmtHp(host.hp)}）`, host.isSelf ? "dmg" : "info");
      this._emitAction(0, host.pid, "attack", "parasite", "寄生汲取 -0.5", null, null, "parasite_feed");
      if (host.isSelf && host.hp <= 0) {
        host.alive = false;
        host.deathRound = this.game.roundNum;
        this._loseFacultativePartner(host);
        this._pushState(false);
        await this._sleep(1050);
        if (!this.active) return;
        this._showFailureScreen(this.level.copy.deathReasons.freePlay, false);
        return;
      }
      this._checkNpcWithdraw(host);
      this._pushState(false);
      await this._sleep(AI_PARASITE_RESULT_MS);
    },



    _showStandardTraitsModal(traitKey = null) {
      const me = this.game?.players?.[this.level.playerPid];
      const traits = me?.traits || [];
      const picked = traitKey ? traits.find(t => (typeof t === "string" ? t : t.name) === traitKey) : null;
      const body = picked
        ? `【${picked.name || picked}】\n\n${picked.desc || ""}`
        : traits.map(t => `• 【${t.name || t}】：${t.desc || ""}`).join("\n\n");
      this._showNarrativeModal({
        kicker: `${this.level?.era || "单机剧情"} · 当前进化特征`,
        title: picked ? `进化特征：${picked.name || picked}` : `当前已携带 ${traits.length} 项进化特征`,
        body: body || "暂无进化特征。",
        btnText: "知道了"
      });
    },

    _onTraitIconClicked(traitKey = null) {
      const chapter = this.getActiveChapter();
      if (chapter && typeof chapter.onTraitClick === "function") {
        chapter.onTraitClick(this, traitKey);
        return;
      }
      safeSound("click");
      this._showStandardTraitsModal(traitKey);
    },

    // ========================================================================
    // 玩家回合（完整复刻本体 opening → action 流程）


    async _offerApparentCompetition() {
      const me = this.game.players[this.level.playerPid];
      const targets = [3, 4].filter(id => {
        const peer = this.game.players[id];
        return peer && peer.alive && peer.hp >= me.hp;
      });
      if (!me.alive || !targets.length) return;
      const val = await this._waitPrompt({
        pid: me.pid,
        kind: "modal",
        title: "触发【似然竞争】机会",
        desc: "你刚遭到食肉动物捕食！可指定一名血量 ≥ 你的食草邻居发动似然竞争（令其血量 -1），将生态压力分摊出去：",
        options: [
          ...targets.map(id => ({
            value: String(id),
            label: `指向 ${this.game.players[id].name}（当前 ${fmtHp(this.game.players[id].hp)} 血）`,
            primary: true
          })),
          { value: "skip", label: "放弃发动" }
        ]
      });
      if (!this.active || val === "skip") return;
      const t = this.game.players[Number(val)];
      if (t && t.alive && t.hp >= me.hp) {
        this._breakFacultative(me, t);
        t.hp = clampHp(t.hp - 1);
        this._addLog(`你发动【似然竞争】，${t.name} 血量 -1 → ${fmtHp(t.hp)}`, "dmg");
        this._emitAction(me.pid, t.pid, "attack", "sword", "似然竞争 -1", null, null, "apparent_competition");
        this._checkNpcWithdraw(t);
        this._pushState(false);
        await this._sleep(450);
      }
    },

    _healFacultativePair() {
      const me = this.game.players[this.level.playerPid];
      const partner = this.game.players[me.facultativePartnerId];
      if (!me.alive || !partner?.alive) return;
      me.hp = clampHp(me.hp + 0.5);
      partner.hp = clampHp(partner.hp + 0.5);
      this._addLog(`🤝 兼性互利共生生效：${me.name}与${partner.name}各 +0.5 血`, "heal");
    },

    _breakFacultative(a, b) {
      if (a.facultativePartnerId !== b.pid) return;
      a.facultativePartnerId = null;
      b.facultativePartnerId = null;
      this._addLog(`💔 ${a.name}攻击${b.name}，兼性互利共生解除。`, "warn");
    },

    _loseFacultativePartner(p) {
      const partner = this.game.players[p.facultativePartnerId];
      p.facultativePartnerId = null;
      if (!partner?.alive) return;
      partner.facultativePartnerId = null;
      partner.hp = clampHp(partner.hp - 2);
      this._addLog(`${p.name}退场，兼性互利共生伙伴${partner.name} −2 血。`, "dmg");
      if (partner.hp > 0) return;
      if (partner.isSelf) {
        partner.alive = false;
        partner.deathRound = this.game.roundNum;
      } else {
        this._markNpcWithdraw(partner, "失去兼性互利共生伙伴");
      }
    },

    _checkNpcWithdraw(p) {
      if (p && !p.isSelf && !p.isInfiniteHp && p.alive && p.hp <= 0) {
        this._markNpcWithdraw(p, "种群势能耗尽");
      }
    },

    _markNpcWithdraw(p, reason, skipRelease = false) {
      p.hp = 0;
      p.alive = false;
      p.deathRound = this.game.roundNum;
      this._loseFacultativePartner(p);
      this._addLog(`🌊 ${p.name} ${reason}，被迫撤离了本片浅海。`, "info");
      // 规则 5.6 竞争释放：同阵营角色出局后，同阵营存活角色 +1 血；曾与之种间竞争者 +2 血
      const chapter = this.getActiveChapter();
      if (chapter?.competitiveRelease && !skipRelease && (global.GameIds ? global.GameIds.isAnimal(p) : (p.role === "食草动物" || p.role === "食肉动物"))) {
        for (const ally of this.game.players) {
          if (!ally.alive || ally.pid === p.pid || ally.role !== p.role) continue;
          const hadComp = Array.isArray(ally.competedWith) && ally.competedWith.includes(p.pid);
          const gain = hadComp ? 2 : 1;
          ally.hp = clampHp(ally.hp + gain);
          this._addLog(`🌿 【竞争释放】因同阵营 ${p.name} 退场，${ally.name} 血量 +${gain} → ${fmtHp(ally.hp)}`, "heal");
        }
      }
    },

    _shakeBoard() {
      const el = document.getElementById("view-game");
      if (!el) return;
      el.classList.remove("sc-board-shake");
      void el.offsetWidth;
      el.classList.add("sc-board-shake");
    },

    // ========================================================================
    // 弹窗交互与 apiPost 接管
    // ========================================================================
    _waitPrompt(promptObj) {
      return new Promise(resolve => {
        this.pendingResolver = resolve;
        this.game.myPrompt = { id: this.promptSeq++, ...promptObj };
        this._pushState(false);
      });
    },

    handleRespond(body) {
      const res = body && body.value !== undefined ? body.value : body;
      this.game.myPrompt = null;
      const fn = this.pendingResolver;
      this.pendingResolver = null;
      if (fn) fn(res);
      return Promise.resolve({ ok: true });
    },

    _showNarrativeModal({ kicker, title, body, scene, btnText = "继续" }) {
      return new Promise(resolve => {
        const rawPages = String(body || "").split(/\n\n+/).map(s => s.trim()).filter(Boolean);
        const pages = rawPages.length ? rawPages : [""];
        let pageIdx = 0;

        const renderPage = () => {
          const isLast = pageIdx >= pages.length - 1;
          const prevBtn = pageIdx > 0
            ? `<button type="button" id="sc-narr-prev" class="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 text-xs sm:text-sm font-semibold transition">上一页</button>`
            : "";
          const pageBadge = pages.length > 1
            ? `<span class="text-xs text-slate-400">第 ${pageIdx + 1} / ${pages.length} 页</span>`
            : `<span></span>`;
          this._showCinemaHtml(`
            <div class="sc-cinema-stage">
              ${scene ? buildSceneHtml(scene) : ""}
              <div class="sc-cinema-body">
                <div class="text-[11px] font-bold tracking-[0.14em] uppercase text-amber-300">${escapeHtml(kicker || "剧情演出")}</div>
                <h2 class="text-lg sm:text-xl font-bold text-[#fff5dd] font-serif-title mt-1">${escapeHtml(title)}</h2>
                <p class="mt-2.5 text-sm sm:text-base text-[#ece4d2] leading-relaxed whitespace-pre-line">${escapeHtml(pages[pageIdx])}</p>
              </div>
              <div class="sc-cinema-footer flex items-center justify-between gap-2">
                ${pageBadge}
                <div class="flex items-center gap-2">
                  ${prevBtn}
                  <button type="button" id="sc-narr-ok" class="sc-lobby-btn-primary px-5 py-2 rounded-xl text-sm font-bold">${escapeHtml(isLast ? btnText : "下一页")}</button>
                </div>
              </div>
            </div>
          `);
          const prevEl = document.getElementById("sc-narr-prev");
          if (prevEl) {
            prevEl.onclick = () => {
              safeSound("click");
              pageIdx -= 1;
              renderPage();
            };
          }
          document.getElementById("sc-narr-ok").onclick = () => {
            safeSound("click");
            if (!isLast) {
              pageIdx += 1;
              renderPage();
              return;
            }
            this._hideCinema();
            resolve();
          };
        };
        renderPage();
      });
    },

    // ========================================================================
    // 失败教育弹窗（支持快速跳过动画重开 & 第 4 回合浊流前重试）
    // ========================================================================
    _showFailureScreen(reason, retryMode) {
      document.getElementById("sc-turbidity-backdrop")?.classList.add("hidden");
      document.getElementById("sc-notochord-cta")?.classList.add("hidden");
      safeSound("lose");

      const chapter = this.getActiveChapter();
      const chLedger = chapter ? getChapterLedger(this.ledger, chapter.id) : null;
      const failView = (chapter && typeof chapter.getFailureView === "function")
        ? (chapter.getFailureView(this, reason, retryMode) || {})
        : {};

      const sceneKey = failView.scene || "fossil";
      const logSummary = failView.logSummary
        || `📜 演化日志已记录：第 ${chLedger ? chLedger.attempts : 1} 次${this.level?.era || "本关"}试错`;
      const restartLabel = failView.restartLabel || "快速重开（跳过开场）";
      const retryButtons = Array.isArray(failView.retryButtons) ? failView.retryButtons : [];
      const customRetryHtml = failView.customRetryHtml || "";
      const hasRetry = retryButtons.length > 0 || Boolean(customRetryHtml);

      const retryButtonsHtml = retryButtons.map((btn, idx) => `
        <button type="button" data-sc-retry-idx="${idx}" class="${btn.primary !== false ? "sc-lobby-btn-primary px-4 py-2 rounded-xl text-xs sm:text-sm font-bold" : "px-3.5 py-2 rounded-xl bg-white/12 hover:bg-white/20 text-amber-100 text-xs font-bold"}">${escapeHtml(btn.label)}</button>
      `).join("");

      this._showCinemaHtml(`
        <div class="sc-cinema-stage">
          ${buildSceneHtml(sceneKey)}
          <div class="sc-cinema-body">
            <div class="text-[11px] font-bold tracking-[0.14em] uppercase text-rose-400">${escapeHtml(reason.kicker)}</div>
            <h2 class="text-lg sm:text-xl font-bold text-rose-100 font-serif-title mt-1">${escapeHtml(reason.title)}</h2>
            <p class="mt-2.5 text-sm sm:text-base text-[#f0e2e5] leading-relaxed whitespace-pre-line">${escapeHtml(reason.body)}</p>
            ${reason.scienceTitle && reason.scienceBody ? `
            <div class="mt-2.5 p-2.5 rounded-xl bg-emerald-950/50 border border-emerald-400/35">
              <div class="text-xs font-bold text-emerald-300">${escapeHtml(reason.scienceTitle)}</div>
              <p class="text-xs text-[#d6ebe2] mt-1 leading-relaxed whitespace-pre-line">${escapeHtml(reason.scienceBody)}</p>
            </div>` : ""}
            <div class="mt-2.5 p-2 rounded-lg bg-black/30 border border-white/10 text-[11px] text-slate-300">
              ${logSummary}
            </div>
          </div>
          <div class="sc-cinema-footer flex items-center justify-end gap-2 flex-wrap">
            <button type="button" id="sc-fail-exit" class="px-3.5 py-2 rounded-xl bg-white/8 hover:bg-white/15 text-slate-200 text-xs font-semibold transition">返回大厅</button>
            <button type="button" id="sc-fail-restart" class="${hasRetry ? "px-3.5 py-2 rounded-xl bg-white/12 hover:bg-white/20 text-amber-100 text-xs font-bold" : "sc-lobby-btn-primary px-5 py-2 rounded-xl text-xs sm:text-sm font-bold"}">${escapeHtml(restartLabel)}</button>
            ${retryButtonsHtml}
            ${customRetryHtml}
          </div>
        </div>
      `);

      document.getElementById("sc-fail-exit").onclick = () => {
        safeSound("click");
        this.exit();
      };
      document.getElementById("sc-fail-restart").onclick = () => {
        safeSound("click");
        this._hideCinema();
        if (typeof failView.onRestart === "function") {
          failView.onRestart();
          return;
        }
        this.restartLevel(true);
      };
      document.querySelectorAll("[data-sc-retry-idx]").forEach(el => {
        el.onclick = () => {
          const item = retryButtons[Number(el.dataset.scRetryIdx)];
          if (!item || typeof item.onClick !== "function") return;
          safeSound("click");
          this._hideCinema();
          item.onClick();
        };
      });
      if (typeof failView.bindCustomEvents === "function") {
        failView.bindCustomEvents(this);
      }
    },


    _hideCardCallout() {
      document.querySelectorAll(".sc-callout-highlight").forEach(el => el.classList.remove("sc-callout-highlight"));
      const layer = document.getElementById("sc-callout-layer");
      if (layer) layer.remove();
      const off = document.getElementById("sc-offboard-layer");
      if (off) off.remove();
      if (this._calloutResizeHandler) {
        global.removeEventListener("resize", this._calloutResizeHandler);
        this._calloutResizeHandler = null;
      }
    },

    _showCardCalloutQueue(items) {
      const list = (items || []).filter(Boolean);
      if (!list.length) return Promise.resolve();
      return new Promise(resolve => {
        let idx = 0;
        const finish = () => {
          this._hideCardCallout();
          resolve();
        };
        const renderStep = () => {
          if (!this.active || idx >= list.length) {
            finish();
            return;
          }
          this._hideCardCallout();
          const item = list[idx];
          const card = typeof specimenCards !== "undefined" ? specimenCards.get(item.pid) : null;
          if (card) {
            card.classList.add("sc-callout-highlight");
            try { card.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" }); } catch (e) {}
          }

          const host = document.getElementById("landscape-shell") || document.body;
          const layer = document.createElement("div");
          layer.id = "sc-callout-layer";
          layer.className = "sc-callout-layer";

          const isLast = idx >= list.length - 1;
          const traitsHtml = (item.traits || []).map(t => `<span class="sc-callout-trait-tag">${escapeHtml(t)}</span>`).join("");

          layer.innerHTML = `
            <svg class="sc-callout-svg" id="sc-callout-svg" aria-hidden="true">
              <defs>
                <marker id="sc-callout-arrowhead" markerWidth="10" markerHeight="10" refX="7" refY="3.5" orient="auto">
                  <polygon points="0 0, 8 3.5, 0 7" fill="#ecd29a"></polygon>
                </marker>
              </defs>
              <path id="sc-callout-path" fill="none" stroke="#ecd29a" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#sc-callout-arrowhead)"></path>
              <circle id="sc-callout-dot" r="4.5" fill="#7df9ff" stroke="#0d1e26" stroke-width="1.5"></circle>
            </svg>
            <div class="sc-callout-box" id="sc-callout-box" role="dialog" aria-label="生态特征介绍">
              <div class="sc-callout-badge">${escapeHtml(item.badge || "生态位图鉴")}</div>
              <div class="sc-callout-title">
                <span>${escapeHtml(item.emoji || "")}</span>
                <span>${escapeHtml(item.name || "")}</span>
              </div>
              ${traitsHtml ? `<div class="sc-callout-traits">${traitsHtml}</div>` : ""}
              <div class="sc-callout-desc">${escapeHtml(item.desc || "")}</div>
              <div class="sc-callout-footer">
                <span class="text-[11px] text-slate-400">${list.length > 1 ? `生态介绍 ${idx + 1} / ${list.length}` : "新物种登场"}</span>
                <div class="flex items-center gap-1.5">
                  ${list.length > 1 ? `<button type="button" id="sc-callout-skip" class="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-slate-300 text-[11px] font-semibold">跳过介绍</button>` : ""}
                  <button type="button" id="sc-callout-next" class="sc-lobby-btn-primary px-3.5 py-1.5 rounded-lg text-xs font-bold">${isLast ? "明白了" : "下一个 →"}</button>
                </div>
              </div>
            </div>
          `;
          host.appendChild(layer);

          const positionArrow = () => {
            const box = document.getElementById("sc-callout-box");
            const pathEl = document.getElementById("sc-callout-path");
            const dotEl = document.getElementById("sc-callout-dot");
            if (!box || !pathEl || !dotEl) return;

            const vw = global.innerWidth || 1024;
            const vh = global.innerHeight || 768;
            const bw = box.offsetWidth || 320;
            const bh = box.offsetHeight || 170;

            if (!card) {
              box.style.left = `${Math.max(12, Math.round((vw - bw) / 2))}px`;
              box.style.top = `${Math.max(60, Math.round((vh - bh) / 2))}px`;
              pathEl.setAttribute("d", "");
              dotEl.setAttribute("cx", "-20");
              dotEl.setAttribute("cy", "-20");
              return;
            }

            const cr = card.getBoundingClientRect();
            const cx = cr.left + cr.width / 2;
            const cy = cr.top + cr.height / 2;

            let left = cx < vw / 2 ? Math.min(vw - bw - 14, cr.right + 44) : Math.max(14, cr.left - bw - 44);
            let top = Math.max(64, Math.min(vh - bh - 16, cy - bh / 2));

            const overlapsX = !(left + bw < cr.left - 8 || left > cr.right + 8);
            if (overlapsX) {
              left = Math.max(12, Math.min(vw - bw - 12, cx - bw / 2));
              if (cr.bottom + bh + 36 < vh) {
                top = cr.bottom + 28;
              } else {
                top = Math.max(58, cr.top - bh - 28);
              }
            }

            box.style.left = `${Math.round(left)}px`;
            box.style.top = `${Math.round(top)}px`;

            const br = box.getBoundingClientRect();
            let sx = cx, sy = cy, ex = br.left, ey = br.top + br.height / 2;
            if (br.left >= cr.right - 4) {
              sx = cr.right + 4; sy = cy;
              ex = br.left - 6; ey = br.top + Math.min(br.height - 24, Math.max(24, cy - br.top));
            } else if (br.right <= cr.left + 4) {
              sx = cr.left - 4; sy = cy;
              ex = br.right + 6; ey = br.top + Math.min(br.height - 24, Math.max(24, cy - br.top));
            } else if (br.top >= cr.bottom - 4) {
              sx = cx; sy = cr.bottom + 4;
              ex = br.left + br.width / 2; ey = br.top - 6;
            } else {
              sx = cx; sy = cr.top - 4;
              ex = br.left + br.width / 2; ey = br.bottom + 6;
            }
            const mx = (sx + ex) / 2;
            const my = (sy + ey) / 2 - 14;
            dotEl.setAttribute("cx", String(Math.round(sx)));
            dotEl.setAttribute("cy", String(Math.round(sy)));
            pathEl.setAttribute("d", `M ${Math.round(sx)} ${Math.round(sy)} Q ${Math.round(mx)} ${Math.round(my)} ${Math.round(ex)} ${Math.round(ey)}`);
          };

          requestAnimationFrame(positionArrow);
          this._calloutResizeHandler = positionArrow;
          global.addEventListener("resize", positionArrow);

          const skipBtn = document.getElementById("sc-callout-skip");
          if (skipBtn) {
            skipBtn.onclick = () => {
              safeSound("click");
              finish();
            };
          }
          document.getElementById("sc-callout-next").onclick = () => {
            safeSound("click");
            idx += 1;
            renderStep();
          };
        };
        renderStep();
      });
    },

    async _playOffboardReplacementAnimation(targetPlayer, nextSpec) {
      if (!this.active) return;
      const host = document.getElementById("landscape-shell") || document.body;
      const card = typeof specimenCards !== "undefined" ? specimenCards.get(targetPlayer.pid) : null;
      if (card) card.classList.add("sc-callout-highlight");

      const portraitUrl = getPortraitUrl(nextSpec.species);
      const layer = document.createElement("div");
      layer.id = "sc-offboard-layer";
      layer.className = "sc-callout-layer";
      layer.innerHTML = `
        <svg class="sc-callout-svg" aria-hidden="true">
          <defs>
            <marker id="sc-off-arrow" markerWidth="10" markerHeight="10" refX="7" refY="3.5" orient="auto">
              <polygon points="0 0, 8 3.5, 0 7" fill="#fb7185"></polygon>
            </marker>
          </defs>
          <path id="sc-off-path" fill="none" stroke="#fb7185" stroke-width="3" stroke-dasharray="7 4" marker-end="url(#sc-off-arrow)"></path>
        </svg>
        <div class="sc-offboard-challenger" id="sc-off-box">
          <div class="text-[10px] font-bold tracking-wider uppercase text-rose-300">场外新物种 · 种间竞争取代</div>
          <div class="mt-1.5 flex items-center gap-2.5">
            ${portraitUrl ? `<img class="sc-offboard-portrait" src="${portraitUrl}" alt="">` : ""}
            <div>
              <div class="text-sm font-extrabold text-rose-100">${escapeHtml(nextSpec.emoji)} ${escapeHtml(nextSpec.name)}</div>
              <div class="text-[11px] text-amber-200 mt-0.5">🎲 6 vs 2 · 压倒胜出！</div>
            </div>
          </div>
          <div class="text-[11px] text-rose-100/90 mt-1.5 leading-snug">
            ${escapeHtml(targetPlayer.name)} 生命危急（${fmtHp(targetPlayer.hp)}血），被场外更进化的 ${escapeHtml(nextSpec.name)} 通过种间竞争直接击杀取代！
          </div>
        </div>
      `;
      host.appendChild(layer);
      safeSound("competition");

      requestAnimationFrame(() => {
        const box = document.getElementById("sc-off-box");
        const pathEl = document.getElementById("sc-off-path");
        if (!box || !pathEl) return;
        const vw = global.innerWidth || 1024;
        const vh = global.innerHeight || 768;
        const cr = card ? card.getBoundingClientRect() : { left: vw / 2 - 60, right: vw / 2 + 60, top: vh / 2 - 40, bottom: vh / 2 + 40, width: 120, height: 80 };
        const cx = cr.left + cr.width / 2;
        const cy = cr.top + cr.height / 2;
        const left = cx < vw / 2 ? Math.min(vw - 236, cr.right + 50) : Math.max(16, cr.left - 270);
        const top = Math.max(66, Math.min(vh - 150, cy - 60));
        box.style.left = `${Math.round(left)}px`;
        box.style.top = `${Math.round(top)}px`;
        const br = box.getBoundingClientRect();
        const sx = br.left > cr.right ? br.left : br.right;
        const sy = br.top + br.height / 2;
        const ex = br.left > cr.right ? cr.right + 6 : cr.left - 6;
        const ey = cy;
        pathEl.setAttribute("d", `M ${Math.round(sx)} ${Math.round(sy)} Q ${Math.round((sx + ex) / 2)} ${Math.round((sy + ey) / 2 - 18)} ${Math.round(ex)} ${Math.round(ey)}`);
      });

      await this._sleep(1500);
      if (card) card.classList.remove("sc-callout-highlight");
      layer.remove();
    },

    async _playSilurianExtinctShock() {
      const host = document.getElementById("landscape-shell") || document.body;
      safeSound("lose");
      const shock = document.createElement("div");
      shock.className = "sc-extinct-shock-layer";
      shock.innerHTML = `
        <div class="sc-extinct-stamp">萨卡班甲鱼 · 已灭绝</div>
        <div class="mt-3 text-xs sm:text-sm text-rose-200/90 tracking-widest">晚奥陶世大灭绝第二幕 · 缺氧底层水上涌</div>
      `;
      host.appendChild(shock);
      await this._sleep(1550);
      shock.remove();
    },


    // ========================================================================
    // 演化日志查看弹窗 + 跨设备「演化基因码」导出与导入
    // ========================================================================
    exportGeneCode() {
      return encodeGeneCode(this.ledger);
    },

    importGeneCode(codeStr) {
      const next = decodeGeneCode(codeStr);
      this.ledger = next;
      saveLedger(this.ledger);
      this._refreshLobbyChapters();
      return next;
    },

    _refreshLobbyChapters() {
      const list = document.getElementById("sc-lobby-chapters");
      if (!list) return;

      list.replaceChildren(...CHAPTERS.map(chapter => {
        const item = document.createElement("li");
        const hasAccess = !chapter.dlcId || (global.Platform ? global.Platform.hasDlc(chapter.dlcId) : true);
        const status = !hasAccess
          ? (global.I18n ? global.I18n.t("dlc.locked_status") : "🔒 DLC")
          : (chapter.readArchive(this.ledger).cleared ? "已通关" : "试玩");
        item.innerHTML = `
          <button type="button" class="sc-lobby-chapter${hasAccess ? "" : " sc-lobby-chapter--dlc-locked"}" id="btn-start-${chapter.id}-story">
            <span class="sc-lobby-chapter-copy"><strong>${escapeHtml(chapter.level.chapterName)}</strong><small>${escapeHtml(chapter.level.chapterSubtitle)}</small></span>
            <span class="sc-lobby-chapter-status">${status}${hasAccess ? ' <span aria-hidden="true">→</span>' : ""}</span>
          </button>`;
        item.firstElementChild.addEventListener("click", () => {
          safeSound("click");
          if (!hasAccess) {
            this._showDlcLockedModal(chapter);
            return;
          }
          chapter.start(this);
        });
        return item;
      }));
      const hasOverflowChapters = CHAPTERS.length > 3;
      list.classList.toggle("sc-lobby-chapters--scrollable", hasOverflowChapters);
      let hintEl = list.parentElement?.querySelector(".sc-lobby-chapters-hint");
      if (hasOverflowChapters) {
        if (!hintEl && list.parentElement) {
          hintEl = document.createElement("p");
          hintEl.className = "sc-lobby-chapters-hint";
          hintEl.textContent = "↕ 滑动查看更多地质年代剧集";
          list.insertAdjacentElement("afterend", hintEl);
        }
      } else if (hintEl) {
        hintEl.remove();
      }
      CHAPTERS.forEach(chapter => {
        const hasAccess = !chapter.dlcId || (global.Platform ? global.Platform.hasDlc(chapter.dlcId) : true);
        if (!hasAccess) return;
        const btn = document.getElementById(`btn-start-${chapter.id}-story`);
        if (!btn) return;
        const warmChapter = () => {
          const birthUrl = chapter.level?.art?.birth;
          if (birthUrl) warmArt(birthUrl);
          if (chapter.bgmTrack && typeof global.Sound?.preloadBgm === "function") {
            global.Sound.preloadBgm(chapter.bgmTrack);
          }
        };
        btn.addEventListener("pointerenter", warmChapter, { once: true });
        btn.addEventListener("focus", warmChapter, { once: true });
      });
    },

    _showDlcLockedModal(chapter) {
      this._ensureDomScaffold();
      const name = chapter?.dlcName || chapter?.level?.chapterName || "扩展章节";
      const t = (k, v) => (global.I18n ? global.I18n.t(k, v) : k);
      const kicker = t("dlc.modal_kicker");
      const title = t("dlc.modal_title", { name });
      const body = chapter?.dlcDesc || t("dlc.modal_body");
      this._showCinemaHtml(`
        <div class="sc-cinema-stage">
          <div class="sc-cinema-body">
            <div class="text-[11px] font-bold tracking-[0.14em] uppercase text-amber-300">${escapeHtml(kicker)}</div>
            <h2 class="text-lg sm:text-xl font-bold text-[#fff5dd] font-serif-title mt-1">${escapeHtml(title)}</h2>
            <p class="mt-2.5 text-xs sm:text-sm text-[#e6f0ed] leading-relaxed whitespace-pre-line">${escapeHtml(body)}</p>
          </div>
          <div class="sc-cinema-footer flex items-center justify-end gap-2 flex-wrap">
            <button type="button" id="sc-dlc-close" class="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 text-xs font-semibold transition">${escapeHtml(t("dlc.btn_close"))}</button>
            <button type="button" id="sc-dlc-store" class="sc-lobby-btn-primary px-5 py-2 rounded-xl text-xs sm:text-sm font-bold">${escapeHtml(t("dlc.btn_store"))}</button>
          </div>
        </div>
      `);
      document.getElementById("sc-dlc-close").onclick = () => {
        safeSound("click");
        this._hideCinema();
      };
      document.getElementById("sc-dlc-store").onclick = () => {
        safeSound("click");
        global.Platform?.openDlcStore?.(chapter.dlcId, chapter.storeUrl || "");
      };
    },

    openLedger() {
      const back = document.getElementById("sc-collection-back");
      const returnView = this.active ? "game" : "lobby";
      const opener = document.activeElement;
      const scrollTop = global.scrollY;
      back.textContent = this.active ? "← 返回战役" : "← 返回大厅";
      back.onclick = () => {
        safeSound("click");
        showView(returnView);
        if (this.active) this._pushState(false);
        global.scrollTo(0, scrollTop);
        const stage = document.querySelector("#sc-cinema-overlay.sc-visible .sc-cinema-stage");
        (stage || opener)?.focus({ preventScroll: true });
      };
      this._renderLedger();
      showView("ledger");
      global.scrollTo(0, 0);
      document.getElementById("sc-collection-title").focus({ preventScroll: true });
    },

    _renderLedger(chapterId = CHAPTERS[0].id, status = "", toolsOpen = false) {
      const chapter = CHAPTERS.find(item => item.id === chapterId) || CHAPTERS[0];
      const { attempts, cleared, allChoices, collected, totalChoices, choiceTitle, choiceCountLabel, notesTitle, notes, noteTitle, note, traits, traitHint } = chapter.readArchive(this.ledger);
      const archiveNotes = Array.isArray(notes) ? notes : (noteTitle ? [{ title: noteTitle, text: note, unlocked: true }] : []);
      const unlockedNotesCount = archiveNotes.filter(n => n.unlocked).length;
      const title = `${chapter.level.chapterName} · ${chapter.level.chapterSubtitle}`;
      const nav = document.getElementById("sc-collection-nav");
      nav.innerHTML = `
        <h3>剧集档案</h3>
        <ol>
          ${CHAPTERS.map(item => `<li><button type="button" data-sc-archive="${item.id}"${item === chapter ? ' aria-current="true"' : ""}>
            <strong>${escapeHtml(item.level.chapterName)}</strong><span>${escapeHtml(item.level.chapterSubtitle)}</span>
          </button></li>`).join("")}
        </ol>`;
      nav.querySelectorAll("[data-sc-archive]").forEach(button => {
        button.onclick = () => {
          this._renderLedger(button.dataset.scArchive);
          document.getElementById("sc-collection-chapter-title").focus({ preventScroll: true });
        };
      });

      const choiceList = Array.isArray(allChoices) ? allChoices : collected;
      const discoveries = choiceList.map(choice => choice.unlocked
        ? `<li class="sc-collection-specimen">
            <span class="sc-collection-choice-key">${escapeHtml(choice.key)}</span>
            <div><h4>${escapeHtml(choice.label)}</h4><p>${escapeHtml(choice.deathTitle)}</p></div>
          </li>`
        : `<li class="sc-collection-specimen sc-specimen-locked" aria-label="未解锁">
            <span class="sc-collection-choice-key" aria-hidden="true">🔒</span>
          </li>`
      ).join("");

      document.getElementById("sc-collection-record").innerHTML = `
        <article aria-labelledby="sc-collection-chapter-title">
          <header class="sc-collection-chapter" style="--sc-archive-cover: url('${chapter.level.art.birth}')">
            <div class="sc-collection-era">${escapeHtml(chapter.level.era)}</div>
            <h3 id="sc-collection-chapter-title" tabindex="-1">${escapeHtml(title)}</h3>
          </header>
          <dl class="sc-collection-stats">
            <div><dt>累计试错</dt><dd>${attempts}<small> 次</small></dd></div>
            <div><dt>通关状态</dt><dd>${cleared ? "已通关" : "尚未通关"}</dd></div>
            <div><dt>${escapeHtml(choiceCountLabel)}</dt><dd>${collected.length}<small> / ${totalChoices}</small></dd></div>
          </dl>
          <div class="sc-collection-body">
            <h4>${escapeHtml(choiceTitle)}<span class="sc-ledger-count-badge">${collected.length} / ${totalChoices}</span></h4>
            <ol class="sc-collection-specimens">${discoveries}</ol>
            ${archiveNotes.length ? `<h4 class="sc-ledger-notes-heading">${escapeHtml(notesTitle || "隐藏彩蛋")}<span class="sc-ledger-count-badge">${unlockedNotesCount} / ${archiveNotes.length}</span></h4>` : ""}
            ${archiveNotes.map(item => item.unlocked
              ? `<p class="sc-collection-trap"><strong>${escapeHtml(item.title)}</strong><span>${escapeHtml(item.text)}</span></p>`
              : `<p class="sc-collection-trap sc-trap-locked"><strong>🔒 ${escapeHtml(item.title)}</strong></p>`
            ).join("")}
            <div class="sc-collection-traits">
              <h4>继承的进化特征</h4>
              ${cleared && traits.length
                ? traits.map(trait => `<span class="sc-card-trait-pill">${getTraitIcon(trait)}${escapeHtml(getTraitDisplayName(trait))}</span>`).join(" ")
                : (attempts > 0 ? `<span class="sc-card-trait-pill sc-trait-locked" aria-label="未解锁">🔒</span>` : "")}
            </div>
          </div>
        </article>`;

      document.getElementById("sc-collection-tools").innerHTML = `
        <details class="sc-gene-box"${toolsOpen ? " open" : ""}>
          <summary>演化基因码与存档管理</summary>
          <p>复制基因码，或粘贴此前的基因码以恢复演化进度。</p>
          <label for="sc-gene-export-input">当前基因码</label>
          <div class="sc-gene-row">
            <input id="sc-gene-export-input" type="text" readonly class="sc-gene-input" value="${escapeHtml(this.exportGeneCode())}">
            <button type="button" id="sc-gene-copy-btn" class="sc-lobby-btn-primary px-3 py-1.5 rounded-lg text-xs font-bold">复制基因码</button>
          </div>
          <label for="sc-gene-import-input">导入基因码</label>
          <div class="sc-gene-row">
            <input id="sc-gene-import-input" type="text" class="sc-gene-input" placeholder="EVO1-…" autocomplete="off" spellcheck="false">
            <button type="button" id="sc-gene-import-btn" class="px-3 py-1.5 rounded-lg bg-amber-700 hover:bg-amber-600 text-amber-50 text-xs font-bold">导入恢复</button>
          </div>
          <p id="sc-gene-status" role="status">${escapeHtml(status)}</p>
          <button type="button" id="sc-ledger-reset-btn" class="px-3 py-1.5 rounded-lg bg-rose-950/75 hover:bg-rose-900 text-rose-200 border border-rose-500/35 text-xs font-semibold">重置本地档案</button>
        </details>`;

      const statusEl = document.getElementById("sc-gene-status");
      document.getElementById("sc-gene-copy-btn").onclick = async () => {
        safeSound("click");
        const inp = document.getElementById("sc-gene-export-input");
        let ok = false;
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(inp.value);
            ok = true;
          }
        } catch (e) {}
        if (!ok) {
          inp.select();
          try { ok = document.execCommand("copy"); } catch (e) {}
        }
        statusEl.className = "text-[11px] mt-1.5 min-h-[16px] text-emerald-300";
        statusEl.textContent = ok ? "✅ 演化基因码已复制到剪贴板！" : "请长按上方输入框手动全选复制。";
      };

      document.getElementById("sc-gene-import-btn").onclick = () => {
        safeSound("click");
        const raw = document.getElementById("sc-gene-import-input").value;
        try {
          this.importGeneCode(raw);
          if (typeof showToast === "function") showToast("🧬 演化基因码导入成功！");
          this._renderLedger(chapter.id, "导入成功，演化日志已更新。", true);
          document.getElementById("sc-gene-import-btn").focus();
        } catch (err) {
          statusEl.className = "text-[11px] mt-1.5 min-h-[16px] text-rose-300";
          statusEl.textContent = `❌ ${err.message}`;
        }
      };

      let resetArmed = false;
      const resetBtn = document.getElementById("sc-ledger-reset-btn");
      resetBtn.onclick = () => {
        safeSound("click");
        if (!resetArmed) {
          resetArmed = true;
          resetBtn.textContent = "再次点击确认清空";
          return;
        }
        this.ledger = defaultLedger();
        saveLedger(this.ledger);
        this._refreshLobbyChapters();
        this._renderLedger(chapter.id, "已清空本地演化档案。", true);
        document.getElementById("sc-ledger-reset-btn").focus();
      };
    },

    // ========================================================================
    // 零侵入挂载：包装全局 apiPost / fmtHp，并在大厅与顶栏注入战役入口
    // ========================================================================
    install() {
      // 1. 包装 window.apiPost
      if (typeof global.apiPost === "function" && !global.apiPost.__scWrapped) {
        const origApiPost = global.apiPost;
        const wrapped = async function (url, body, timeoutMs) {
          if (StoryCampaign.isActive() && /\/respond$/.test(url)) {
            return StoryCampaign.handleRespond(body);
          }
          return origApiPost.call(this, url, body, timeoutMs);
        };
        wrapped.__scWrapped = true;
        global.apiPost = wrapped;
      }

      // 2. 包装 window.fmtHp 支持 ∞ 显示
      if (typeof global.fmtHp === "function" && !global.fmtHp.__scWrapped) {
        const origFmtHp = global.fmtHp;
        const wrappedFmt = function (v) {
          if (StoryCampaign.isActive() && (v === Infinity || Number(v) >= 999)) return "∞";
          return origFmtHp(v);
        };
        wrappedFmt.__scWrapped = true;
        global.fmtHp = wrappedFmt;
      }

      // 2.5 包装 window.renderIslandBoard，确保选择目标重绘棋盘时保留 ∞ 血条与进化特征栏
      if (typeof global.renderIslandBoard === "function" && !global.renderIslandBoard.__scWrapped) {
        const origRenderBoard = global.renderIslandBoard;
        const wrappedBoard = function (game, ...args) {
          const ret = origRenderBoard.call(this, game, ...args);
          StoryCampaign._decorateBoard(game);
          return ret;
        };
        wrappedBoard.__scWrapped = true;
        global.renderIslandBoard = wrappedBoard;
      }

      // 3. 拦截退出房间按钮，确保战役模式下可安全退回大厅
      const leaveBtn = document.getElementById("btn-leave-room");
      if (leaveBtn && !leaveBtn.dataset.scHooked) {
        leaveBtn.dataset.scHooked = "1";
        leaveBtn.addEventListener("click", (e) => {
          if (StoryCampaign.isActive()) {
            e.stopImmediatePropagation();
            safeSound("click");
            StoryCampaign.exit();
          }
        }, true);
      }

      this._refreshLobbyChapters();
      document.getElementById("btn-open-evolution-ledger")?.addEventListener("click", () => {
        safeSound("click");
        this.openLedger();
      });

    }
  };


  global.StoryCampaign = StoryCampaign;
})(window);
