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
    getNoteBadgeIcon,
    CHAPTERS,
    getChapter,
    getChapterByLevel,
    getPortraitUrl,
    NOTOCHORD_ICON,
    JAW_ICON,
    buildScienceBoxHtml,
    usesSolidifiedTraits,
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
      if (chapter.bgmTrack && typeof global.Sound?.preloadBgm === "function") {
        global.Sound.preloadBgm(chapter.bgmTrack);
      }
      this._warmChapterArt(chapter, false);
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

    async _warmChapterArt(chapter, introOnly = false) {
      if (!chapter) return;
      const artObj = (chapter.level && chapter.level.art) || {};
      const sceneArtObj = chapter.sceneArt || {};
      const isImg = u => typeof u === "string" && /\.(webp|png|jpg)(\?|$)/i.test(u);
      const priorityScenes = [...new Set([
        artObj.prologue, artObj.birth, artObj.ocean, artObj.xiushan, artObj.paradise, artObj.predators,
        ...Object.values(sceneArtObj).slice(0, 3)
      ].filter(isImg))];
      await Promise.all(priorityScenes.map(u => warmArt(u, "high")));
      if (introOnly) return;

      const map = chapter.portraits || PORTRAIT_REGISTRY;
      const portraitUrls = [...new Set(Object.values(map).filter(isImg))];
      for (let i = 0; i < portraitUrls.length; i += 6) {
        await Promise.all(portraitUrls.slice(i, i + 6).map(u => warmArt(u, "high")));
      }

      const allScenes = [...new Set([
        ...Object.values(artObj),
        ...Object.values(sceneArtObj)
      ].filter(isImg))];
      for (let i = 0; i < allScenes.length; i += 4) {
        await Promise.all(allScenes.slice(i, i + 4).map(u => warmArt(u, "auto")));
      }
    },

    async _warmPortraits() {
      const chapter = this.getActiveChapter();
      await this._warmChapterArt(chapter, false);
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
        migrateHealAmt: initCfg.migrateHealAmt ?? null,
        migrateTitle: initCfg.migrateTitle || null,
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

    _splitSolidifiedTraits(p) {
      const chapter = this.getActiveChapter();
      const all = (p?.traits || []).map(t => (typeof t === "string" ? { id: t, name: t, desc: "" } : t)).filter(t => t && t.name);
      if (!chapter || !usesSolidifiedTraits(chapter.id)) {
        return { useSplit: false, currentTraits: all, solidifiedTraits: [] };
      }
      const baseRoster = this.level?.roster?.[this.level?.playerPid];
      const inheritedSet = new Set();
      (baseRoster?.traits || []).forEach(t => {
        if (typeof t === "string") inheritedSet.add(t);
        else if (t) {
          if (t.id) inheritedSet.add(String(t.id));
          if (t.name) inheritedSet.add(String(t.name));
        }
      });
      const solidifiedTraits = [];
      const currentTraits = [];
      for (const t of all) {
        if ((t.id && inheritedSet.has(String(t.id))) || inheritedSet.has(String(t.name))) {
          solidifiedTraits.push(t);
        } else {
          currentTraits.push(t);
        }
      }
      return { useSplit: true, currentTraits, solidifiedTraits };
    },

    _showSolidifiedTraitsModal(solidifiedTraits = []) {
      const list = Array.isArray(solidifiedTraits) ? solidifiedTraits : [];
      const itemsHtml = list.length
        ? list.map(t => {
            const name = getTraitDisplayName(t.name || t.id);
            const icon = getTraitIcon(t.id) || getTraitIcon(t.name) || TRAIT_ICONS[t.name] || "";
            const desc = t.desc || "由前序地质年代演化并固化的基础特征。";
            return `
              <div class="rounded-xl border border-amber-400/45 bg-amber-950/35 px-3 py-2">
                <div class="flex items-center gap-2 text-xs sm:text-sm font-semibold text-amber-200">
                  ${icon ? `<span class="inline-flex items-center shrink-0">${icon}</span>` : `<span aria-hidden="true">🧬</span>`}
                  <span>${escapeHtml(name)}</span>
                </div>
                <div class="mt-1 text-[11px] sm:text-xs text-[#e6dfd0] leading-snug">${escapeHtml(desc)}</div>
              </div>`;
          }).join("")
        : `<p class="text-xs sm:text-sm text-slate-300">暂无已固化的前序进化特征。</p>`;

      this._showCinemaHtml(`
        <div class="sc-cinema-stage">
          <div class="sc-cinema-body">
            <div class="text-[11px] tracking-[0.14em] uppercase text-amber-300">${escapeHtml(this.level?.era || "单机剧情")} · 已固化的进化特征</div>
            <h2 class="text-lg sm:text-xl text-[#fff5dd] font-serif-title mt-1">已固化的进化特征（共 ${list.length} 项）</h2>
            <div class="mt-3 max-h-[58vh] overflow-y-auto pr-1 space-y-2">
              ${itemsHtml}
            </div>
          </div>
          <div class="sc-cinema-footer flex items-center justify-end">
            <button type="button" id="sc-solidified-close" class="sc-lobby-btn-primary px-5 py-2 rounded-xl text-sm">知道了</button>
          </div>
        </div>
      `);
      const closeBtn = document.getElementById("sc-solidified-close");
      if (closeBtn) {
        closeBtn.onclick = () => {
          safeSound("click");
          this._hideCinema();
        };
      }
    },

    _renderStandardTraitRow(p, card) {
      let row = card.querySelector(".sc-card-trait-row");
      if (!row) {
        row = document.createElement("div");
        row.className = "sc-card-trait-row";
        card._parts.attrs.insertAdjacentElement("afterend", row);
      }
      const { useSplit, currentTraits, solidifiedTraits } = this._splitSolidifiedTraits(p);
      const visible = useSplit ? currentTraits : (p.traits || []).map(t => (typeof t === "string" ? { name: t } : t)).filter(t => t && t.name);
      const names = visible.map(t => t.name);
      const key = `${this.level?.id || "std"}:${names.join("|")}:sol=${solidifiedTraits.length}`;
      if (row.dataset.trait !== key) {
        row.dataset.trait = key;
        const solidifiedBtn = useSplit && solidifiedTraits.length
          ? `<button type="button" class="sc-card-trait-pill sc-solidified-traits-btn" data-sc-solidified="1" title="查看来自前序地质年代的已固化进化特征"><span>🧬 已固化(${solidifiedTraits.length})</span></button>`
          : "";
        const emptyHint = useSplit && !names.length
          ? `<span class="sc-solidified-empty">本关尚未获得新特征</span>`
          : "";
        row.innerHTML = `
          <span class="sc-card-trait-label">进化特征</span>
          ${names.map(n => `<button type="button" class="sc-card-trait-pill" data-sc-trait="${escapeHtml(n)}">${getTraitIcon(n) || TRAIT_ICONS[n] || ""}<span>${escapeHtml(getTraitDisplayName(n))}</span></button>`).join("")}
          ${emptyHint}
          ${solidifiedBtn}
        `;
        row.querySelectorAll("[data-sc-trait]").forEach(btn => {
          btn.onclick = (e) => {
            e.stopPropagation();
            this._onTraitIconClicked(btn.dataset.scTrait);
          };
        });
        const solEl = row.querySelector("[data-sc-solidified]");
        if (solEl) {
          solEl.onclick = (e) => {
            e.stopPropagation();
            safeSound("click");
            this._showSolidifiedTraitsModal(solidifiedTraits);
          };
        }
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
        const eraTime = this.level.eraEn.includes("·") ? (this.level.eraEn.split("·")[1]?.trim() || "") : ((this.level.eraEn.match(/\d[\d–\-.\s]*Ma/i) || [""])[0].trim());
        eraEl.textContent = eraTime ? `${this.level.era} · ${eraTime}` : this.level.era;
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
      this._upgradeScienceBoxes(overlay);
      requestAnimationFrame(() => overlay.classList.add("sc-visible"));
    },

    _upgradeScienceBoxes(container) {
      if (!container || typeof document === "undefined") return;
      container.querySelectorAll('div[class*="border-emerald-400/35"]').forEach(box => {
        if (box.closest("details.sc-science-details")) return;
        const children = Array.from(box.children);
        if (children.length < 2) return;
        const headerEl = children[0];
        if (!headerEl || !String(headerEl.textContent || "").includes("🔬")) return;
        const details = document.createElement("details");
        details.className = "sc-science-details mt-2.5 rounded-xl bg-emerald-950/50 border border-emerald-400/35";
        const summary = document.createElement("summary");
        summary.className = "sc-science-summary";
        const titleSpan = document.createElement("span");
        titleSpan.className = "sc-science-summary-title";
        titleSpan.textContent = headerEl.textContent.trim();
        const hintSpan = document.createElement("span");
        hintSpan.className = "sc-science-toggle-hint";
        hintSpan.setAttribute("aria-hidden", "true");
        hintSpan.textContent = "展开科普";
        summary.appendChild(titleSpan);
        summary.appendChild(hintSpan);
        details.appendChild(summary);
        for (let i = 1; i < children.length; i++) {
          const bodyNode = children[i].cloneNode(true);
          bodyNode.classList.add("sc-science-body");
          details.appendChild(bodyNode);
        }
        box.replaceWith(details);
      });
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
      this._refreshLobbyChapters();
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
              const starveReason = (this.level?.id === "ordovician" && typeof this._resolveOrdFailureReason === "function") ? this._resolveOrdFailureReason(this.level.copy.deathReasons.starvation || this.level.copy.deathReasons.freePlay) : (this.level.copy.deathReasons.starvation || this.level.copy.deathReasons.freePlay);
              this._showFailureScreen(starveReason, false);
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
      }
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

    _showNarrativeModal({ kicker, title, pageTitles = null, body, scene, btnText = "继续", scienceTitle = null, scienceBody = null }) {
      return new Promise(resolve => {
        const rawPages = String(body || "").split(/\n\n+/).map(s => s.trim()).filter(Boolean);
        const pages = rawPages.length ? rawPages : [""];
        let pageIdx = 0;

        const renderPage = () => {
          const isLast = pageIdx >= pages.length - 1;
          const curTitle = (Array.isArray(pageTitles) && pageTitles[pageIdx]) ? pageTitles[pageIdx] : title;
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
                <h2 class="text-lg sm:text-xl font-bold text-[#fff5dd] font-serif-title mt-1">${escapeHtml(curTitle)}</h2>
                <p class="mt-2.5 text-sm sm:text-base text-[#ece4d2] leading-relaxed whitespace-pre-line">${escapeHtml(pages[pageIdx])}</p>
                ${(isLast && (scienceTitle || scienceBody)) ? buildScienceBoxHtml(scienceTitle, scienceBody, false) : ""}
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
      const onlyCustomRetry = Boolean(failView.onlyCustomRetry && customRetryHtml);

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
            ${reason.scienceTitle && reason.scienceBody ? buildScienceBoxHtml(reason.scienceTitle, reason.scienceBody, false) : ""}
            <div class="mt-2.5 p-2 rounded-lg bg-black/30 border border-white/10 text-[11px] text-slate-300 sc-fail-log-row">
              ${getNoteBadgeIcon(failView.noteBadgeTitle || reason.title || logSummary, true)}
              <span>${logSummary}</span>
            </div>
          </div>
          <div class="sc-cinema-footer flex items-center justify-end gap-2 flex-wrap">
            ${onlyCustomRetry ? "" : `<button type="button" id="sc-fail-exit" class="px-3.5 py-2 rounded-xl bg-white/8 hover:bg-white/15 text-slate-200 text-xs font-semibold transition">返回大厅</button>`}
            ${onlyCustomRetry ? "" : `<button type="button" id="sc-fail-restart" class="${hasRetry ? "px-3.5 py-2 rounded-xl bg-white/12 hover:bg-white/20 text-amber-100 text-xs font-bold" : "sc-lobby-btn-primary px-5 py-2 rounded-xl text-xs sm:text-sm font-bold"}">${escapeHtml(restartLabel)}</button>`}
            ${retryButtonsHtml}
            ${customRetryHtml}
          </div>
        </div>
      `);

      const failExitBtn = document.getElementById("sc-fail-exit");
      if (failExitBtn) {
        failExitBtn.onclick = () => {
          safeSound("click");
          this.exit();
        };
      }
      const failRestartBtn = document.getElementById("sc-fail-restart");
      if (failRestartBtn) {
        failRestartBtn.onclick = () => {
        safeSound("click");
        this._hideCinema();
        if (typeof failView.onRestart === "function") {
          failView.onRestart();
          return;
        }
          this.restartLevel(true);
        };
      }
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

    // ========================================================================
    // 演化奇迹胜利页面（非正史路线通关：诞生平行新物种，收录日志但不解锁下一关）
    // ========================================================================
    _showMiracleVictoryScreen(miracle, opts = {}) {
      document.getElementById("sc-turbidity-backdrop")?.classList.add("hidden");
      document.getElementById("sc-notochord-cta")?.classList.add("hidden");
      safeSound("win");

      const chapter = this.getActiveChapter();
      const chapterId = opts.chapterId || chapter?.id || "cambrian";
      const chLedger = getChapterLedger(this.ledger, chapterId);
      if (miracle && miracle.id && !chLedger.miracles.includes(miracle.id)) {
        chLedger.miracles.push(miracle.id);
        saveLedger(this.ledger);
      }
      this._refreshLobbyChapters();

      const sceneKey = opts.scene || miracle.scene || "victory";
      const scienceHtml = buildScienceBoxHtml(
        miracle.scienceTitle || "演化奇迹复盘：为何历史上此路不通，而你却通关了？",
        miracle.scienceBody || "",
        false
      );

      this._showCinemaHtml(`
        <div class="sc-cinema-stage sc-miracle-stage">
          ${buildSceneHtml(sceneKey)}
          <div class="sc-cinema-body">
            <div class="sc-miracle-badge">✨ 演化奇迹 · ${escapeHtml(miracle.kicker || "平行演化支系")}</div>
            <h2 class="text-lg sm:text-xl font-bold text-[#f5e8ff] font-serif-title mt-1.5">${escapeHtml(miracle.title || "逆流而上的演化奇迹")}</h2>
            <div class="sc-miracle-hero-plaque mt-3">
              <div class="sc-miracle-trophy-wrap"><svg class="sc-miracle-trophy-svg" viewBox="0 0 64 64" fill="none" aria-hidden="true">
                <defs>
                  <linearGradient id="scTrophyGold" x1="12" y1="8" x2="52" y2="56" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stop-color="#fff3b0"/>
                    <stop offset="45%" stop-color="#f5c451"/>
                    <stop offset="100%" stop-color="#b45309"/>
                  </linearGradient>
                </defs>
                <circle cx="32" cy="30" r="27" fill="rgba(147,51,234,0.22)" stroke="rgba(245,196,81,0.45)" stroke-width="1.4" stroke-dasharray="3 2.5"/>
                <path d="M18 14h28v11c0 9-6 15.5-14 16.5C24 40.5 18 34 18 25V14Z" fill="url(#scTrophyGold)" stroke="#fef3c7" stroke-width="1.4" stroke-linejoin="round"/>
                <path d="M18 17h-6c0 8.5 3.5 13 8.5 13.5M46 17h6c0 8.5-3.5 13-8.5 13.5" stroke="#f6d586" stroke-width="2.4" stroke-linecap="round"/>
                <path d="M28 41.5h8v7.5h-8v-7.5Z" fill="#d99a2b"/>
                <rect x="20" y="49" width="24" height="5.5" rx="2.5" fill="url(#scTrophyGold)" stroke="#fef3c7" stroke-width="1.1"/>
                <path d="M32 19.5l2.2 4.5 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7 2.2-4.5Z" fill="#fffbeb" opacity="0.92"/>
              </svg></div>
              <div class="sc-miracle-plaque-info">
                <div class="sc-miracle-plaque-kicker">平行演化新物种表彰</div>
                <div class="sc-miracle-species-name">${escapeHtml(miracle.speciesName || "未知平行种")}</div>
                ${miracle.latinName ? `<div class="sc-miracle-species-latin">${escapeHtml(miracle.latinName)}</div>` : ""}
                ${miracle.traitSummary ? `<div class="sc-miracle-species-traits">${escapeHtml(miracle.traitSummary)}</div>` : ""}
              </div>
            </div>
            <p class="mt-2.5 text-xs sm:text-sm text-[#efe7f8] leading-relaxed whitespace-pre-line">${escapeHtml(miracle.body || "")}</p>
            ${scienceHtml}
            <div class="sc-miracle-lock-note mt-2.5">
              ${escapeHtml(opts.lockNote || "🔒 此胜利属于平行「演化奇迹」，已永久收录至演化日志，但不会解锁下一纪元关卡。唯有在关键演化节点走通真实演化路线，方可解锁下一关。")}
            </div>
          </div>
          <div class="sc-cinema-footer flex items-center justify-end gap-2 flex-wrap">
            <button type="button" id="sc-miracle-ledger" class="px-3.5 py-2 rounded-xl bg-amber-950/75 hover:bg-amber-900 text-amber-200 border border-amber-400/35 text-xs font-semibold transition">📜 查看演化日志</button>
            ${opts.extraBtnLabel ? `<button type="button" id="sc-miracle-extra" class="px-4 py-2 rounded-xl bg-emerald-700/85 hover:bg-emerald-600 text-emerald-50 border border-emerald-300/45 text-xs sm:text-sm font-bold transition">${escapeHtml(opts.extraBtnLabel)}</button>` : ""}
            <button type="button" id="sc-miracle-replay" class="px-3.5 py-2 rounded-xl bg-white/12 hover:bg-white/20 text-fuchsia-100 text-xs font-bold transition">${escapeHtml(opts.replayLabel || "重温本关（挑战正史）")}</button>
            <button type="button" id="sc-miracle-exit" class="sc-lobby-btn-primary px-5 py-2 rounded-xl text-xs sm:text-sm font-bold">返回大厅</button>
          </div>
        </div>
      `);

      document.getElementById("sc-miracle-ledger").onclick = () => {
        safeSound("click");
        this.exit();
        this.openLedger(chapterId);
      };
      const extraBtn = document.getElementById("sc-miracle-extra");
      if (extraBtn && typeof opts.onExtraBtn === "function") {
        extraBtn.onclick = () => {
          safeSound("click");
          this._hideCinema();
          opts.onExtraBtn();
        };
      }
      document.getElementById("sc-miracle-replay").onclick = () => {
        safeSound("click");
        this._hideCinema();
        if (typeof opts.onReplay === "function") opts.onReplay();
        else this.restartLevel(true);
      };
      document.getElementById("sc-miracle-exit").onclick = () => {
        safeSound("click");
        this.exit();
      };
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
      if (!list.length || typeof document === "undefined" || typeof document.createElement !== "function") return Promise.resolve();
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

      const prereqLockedInfo = (chapter) => {
        if (chapter.id === "ordovician" && !this.ledger.cambrian_cleared) {
          return { reqName: "第一关 寒武纪浅海", desc: "请先在寒武纪走通真实演化主线（获得【脊索】与【原始肌节与尾鳍强化】并存活通关），即可解锁奥陶纪礁盘。触发平行演化奇迹不会解锁下一关。" };
        }
        if (chapter.id === "silurian" && !this.ledger.ordovician_cleared) {
          return { reqName: "第二关 奥陶纪礁盘", desc: "请先在奥陶纪走通真实演化主线（获得【骨质甲胄】与【侧线】、硬扛礁盘危机并淘汰房角石），即可解锁志留纪。触发平行演化奇迹不会解锁下一关。" };
        }
        return null;
      };

      list.replaceChildren(...CHAPTERS.map(chapter => {
        const item = document.createElement("li");
        const hasAccess = !chapter.dlcId || (global.Platform ? global.Platform.hasDlc(chapter.dlcId) : true);
        const eraLock = hasAccess ? prereqLockedInfo(chapter) : null;
        const archiveInfo = chapter.readArchive(this.ledger);
        const status = !hasAccess
          ? (global.I18n ? global.I18n.t("dlc.locked_status") : "🔒 DLC")
          : (eraLock ? "🔒 待解锁" : (archiveInfo.cleared ? "已通关" : "试玩"));
        item.innerHTML = `
          <button type="button" class="sc-lobby-chapter${hasAccess ? "" : " sc-lobby-chapter--dlc-locked"}${eraLock ? " sc-lobby-chapter--era-locked" : ""}" id="btn-start-${chapter.id}-story">
            <span class="sc-lobby-chapter-copy"><strong>${escapeHtml(chapter.level.chapterName)}</strong><small>${escapeHtml(chapter.level.chapterSubtitle)}</small></span>
            <span class="sc-lobby-chapter-status">${status}${hasAccess && !eraLock ? ' <span aria-hidden="true">→</span>' : ""}</span>
          </button>`;
        item.firstElementChild.addEventListener("click", () => {
          safeSound("click");
          if (!hasAccess) {
            this._showDlcLockedModal(chapter);
            return;
          }
          if (eraLock) {
            this._ensureDomScaffold();
            this._showCinemaHtml(`
              <div class="sc-cinema-stage">
                <div class="sc-cinema-body">
                  <div class="text-[11px] font-bold tracking-[0.14em] uppercase text-amber-300">纪元尚未解锁</div>
                  <h2 class="text-lg sm:text-xl font-bold text-[#fff5dd] font-serif-title mt-1">需先通关${escapeHtml(eraLock.reqName)}</h2>
                  <p class="mt-2.5 text-xs sm:text-sm text-[#e6f0ed] leading-relaxed">${escapeHtml(eraLock.desc)}</p>
                </div>
                <div class="sc-cinema-footer flex items-center justify-end">
                  <button type="button" id="sc-era-lock-ok" class="sc-lobby-btn-primary px-5 py-2 rounded-xl text-sm font-bold">知道了</button>
                </div>
              </div>
            `);
            const ok = document.getElementById("sc-era-lock-ok");
            if (ok) ok.onclick = () => { safeSound("click"); this._hideCinema(); };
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
          this._warmChapterArt(chapter, true);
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


    _getCheatGuideChapters() {
      return [
        {
          id: "cambrian",
          era: "寒武纪 · 518 Ma",
          title: "第一关：寒武纪浅海",
          choices: [
            { q: "第 2 回合末 · 身体支撑分化（三选一）", a: "正史选【B. 演化脊索】；错选【A. 增厚胶质外膜】可继续对局并有机会触发演化奇迹；【C. 原地装死释放香甜体液】为即死彩蛋。" },
            { q: "第 5 回合末 · 浊流后生态位分化（三选一）", a: "正史选【C. 原始肌节与尾鳍强化】；错选【B. 底栖钻沙习性】可继续对局并有机会触发演化奇迹；【A. 狂饮浑浊泥沙】为即死彩蛋。" },
            { q: "第 9 回合 · 全齿虫互利共生邀请", a: "果断拒绝，切勿与顶级掠食者结盟。" }
          ],
          strategy: "核心原则：第 1 回合优先繁殖或摄食菌藻拉高血线，切忌前期主动挑起种间竞争。\n第 4 回合海底浊流前已有明确预警，拥有【脊索】时点亮徽章冲出泥流；后半程稳健交替繁殖与摄食菌藻，熬过 10 回合即可通关。仅正史全对可解锁奥陶纪。",
          simRate: "1,000 局模拟引擎数据：正史路线（脊索 + 原始肌节与尾鳍强化）稳健打法胜率约 99.2%；若开局盲目挑起种间竞争，胜率骤降至约 0.7%。",
          miracleSimRate: "1,000 局模拟数据：单错一（胶膜浮游脊索虫）触发概率约 25.9%；单错二（潜沙隐脊鱼）约 33.2%；双错路线（泥膜穴居原索体）约 18.9%。"
        },
        {
          id: "ordovician",
          era: "奥陶纪 · 460 Ma",
          title: "第二关：奥陶纪礁盘",
          choices: [
            { q: "第 2 回合末 · 体表防护分化（三选一）", a: "正史选【C. 骨质甲胄】；错选【A. 棘刺软骨棘突】可继续对局；【B. 荧光纹路威慑】为即死彩蛋。" },
            { q: "第 4 回合 · 浅海礁盘危机（三选一）", a: "正史选【B. 沉底硬扛】；错选【A. 礁缝迂回】可继续对局；【C. 清澈呆萌大眼瞪住它】为即死彩蛋。" },
            { q: "第 5 回合末 · 感官系统分化（三选一）", a: "正史选【C. 侧线】；错选【B. 大眼眶弱光视觉】可继续对局；【A. 闭眼盲游冲锋】为即死彩蛋。" }
          ],
          strategy: "前 3 回合：稳健捕食与繁殖，可与食草邻居结盟，第 2 回合遭房角石扑击必须点防御，切忌前 3 回合提前种间竞争。\n第 4 回合起：邻居在危机中受创后，积极发动种间竞争与似然竞争清空正形贝与海百合。\n第 8 回合大冰期后：活用被动防御与绝地反击切断房角石回血，在 13 回合内将其饿死即可通关。仅正史全对可解锁志留纪。",
          simRate: "1,000 局模拟引擎数据：正史路线（C骨质甲胄 + B硬扛礁盘 + C侧线）配合第 4 回合起积极竞争与绝地反击，胜率约 91.1%。",
          miracleSimRate: "1,000 局模拟数据：单错棘背无甲鱼约 26.2%；单错缝隙隐匿甲鱼约 40.7%；单错大眼冰海鱼约 32.3%；多重错选（畸变逆潮鱼）视组合不同触发概率约 14.7%–42.4%（全错线约 14.7%）。"
        },
        {
          id: "silurian",
          era: "志留纪 · 436 Ma",
          title: "第三关：志留纪乐园",
          choices: [
            { q: "开场投胎抉择（三选一）", a: "正史选【C. 奇迹秀山鱼】；【A. 加拿大奇虾】与【B. 蠕纹沈氏棘鱼】为即死分支彩蛋。" },
            { q: "第 4 回合末 · 攻防路线分化（三选一）", a: "正史选【C. 演化【颌齿】与【粗大前鳍棘】】；错选【A. 骨甲再加固与厚重颌板】可继续对局；【B. 巨型吸盘嘴搭便车】为即死彩蛋。" },
            { q: "第 7 回合末 · 神经与感官跃迁（三选一）", a: "正史选【C. 演化【髓鞘】与【成对鼻孔】】；错选【B. 电感受器与强化脑叶】可继续对局；【A. 无脑加速专线】为即死彩蛋。" },
            { q: "第 10 回合末 · 断舍离与终极三选一", a: "主动舍弃【骨质甲胄】与【粗大前鳍棘】，正史选【B. 【灵活偶鳍】+【三对半规管】+【鱼鳔】+【颈关节雏形】】觉醒【潜行伏击】；错选【A. 全身软骨化+多排替换齿】或留甲可继续对局；【C. 原始肺抢滩登陆】为即死彩蛋。" }
          ],
          strategy: "前 10 回合：优先捕食食草猎物并按 4 回合冷却稳步繁殖，未加固骨甲前切忌连续主动挑衅海洋霸主（第 2 次警告、第 3 次激怒）。第 8 回合末会收到长吻麒麟鱼与超级食草动物逼近的预警。\n第 11 回合起：正史路线觉醒【潜行伏击】后，积极向长吻麒麟鱼发起种间竞争将其淘汰，并用【潜行伏击】击穿至少 2 种超级食草动物（仅正史全对解锁泥盆纪）；非正史路线可凭各自特征正面击穿超级食草动物，逆势通关触发 6 种平行演化奇迹之一。",
          simRate: "1,000 局模拟引擎数据：正史路线（C颌齿 + C髓鞘 + 卸甲 + B鱼鳔偶鳍）配合 R11 起积极竞争与潜行伏击，胜率约 85.9%（觉醒潜行后若全程不用潜行伏击胜率 0.0%）。",
          miracleSimRate: "1,000 局模拟数据（6 种奇迹）：铁甲撼海鱼（单错R4）约 28.5%；留甲棘盾鱼（R10留甲）约 33.5%；电感暗流鱼（单错R7）约 36.5%；巡航棘鲨鱼（单错R10）约 34.3%；电感巡航鲨（R7+R10组合）约 28.5%；逆潮奇颌鱼（其余多错组合）约 19.5%–31.4%（全错线约 20.0%）。"
        },
        {
          id: "devonian",
          era: "泥盆纪 · 382–359 Ma",
          title: "第四关：泥盆纪大逃杀",
          choices: [
            { q: "第 1 次抉择 · 生境迁徙（三选一）", a: "正史选【C. 淡水入海河口】；错选【A. 近海珊瑚浅滩】可继续对局并有机会触发演化奇迹；【B. 海底火山热泉】为即死彩蛋。" },
            { q: "第 2 次抉择 · 水体与渗透压适应（三选一）", a: "正史选【B. 强化肾小球滤过与鳃部离子泵】获得【高效肾脏】；错选【A. 血液保尿素与直肠腺排盐】获得【尿素渗透调节】可继续对局；【C. 狂吞河底咸泥与贝壳碎渣补盐】为即死彩蛋。" },
            { q: "第 3 次抉择 · 呼吸与氧气利用革新（三选一）", a: "正史选【B. 特化前肠气囊为原始肺与内鼻孔】获得【原始肺】；错选【C. 血红蛋白高亲和力变异与鳃丝密血管网】获得【高亲和血红蛋白】与【密网鳃丝】并保留鱼鳔潜行伏击可继续对局；【A. 紧闭鳃盖硬憋过黑潮】为即死彩蛋。" },
            { q: "第 4 次抉择 · 寻找新的食物出路（三选一）", a: "正史选【C. 强化偶鳍内骨骼与肩带骨盆】获得【承重四肢】；错选【A. 强化尾鳍推进与流线型躯干】获得【强力尾鳍】可继续对局；【B. 降低代谢并钻泥结茧休眠】为即死彩蛋（睡美鱼）。" }
          ],
          strategy: "阶段一（泥盆纪海洋）：切忌主动对邓氏鱼发起种间竞争，首回合防御大概率受 1 点伤，稳健保持捕食续航。\n阶段二（休整与渗透压警报）：进入新水域经历渗透压冲击后，抓紧捕食或繁殖把血量拉至 ≥ 4.5 触发第 2 次抉择。\n阶段三（凯尔瓦塞预警与黑潮）：收到藻华腐叶预警后迎接缺氧黑潮；正史凭【原始肺】免疫缺氧并淘汰河口棘鱼，错选【高亲和血红蛋白】+【密网鳃丝】则靠保留的鱼鳔潜行伏击抢先击溃对手。\n阶段四（海纳鱼与汉根贝格海退）：收到寒风退潮预警后迎来海退泥岸决战，限 28 回合内淘汰搁浅的海纳鱼并捕食肺马陆与泥盆纪原始蝎子即可结算（仅正史全对解锁石炭纪，非正史通关触发 6 种演化奇迹之一）。",
          simRate: "1,000 局模拟引擎数据（28 回合上限）：正史路线（C河口 + B高效肾脏 + B原始肺 + C强化偶鳍）稳健防御 + 优先捕食胜率 99.8%（平均 22.4 回合通关）；善用潜行伏击胜率 92.9%（阶段一对邓氏鱼主动竞争胜率跌至 80.5%）。",
          miracleSimRate: "1,000 局模拟数据（6 种奇迹）：礁潮游龙鱼（单错C1）约 33.3%；尿素逆流鱼（单错C2）约 30.3%；暗血汲氧鱼（单错C3）约 32.4%；跃泥疾尾鱼（单错C4）约 33.7%；潮汐潜行鱼（C1+C3 / C2+C3等双错）约 19.6%–36.9%；泥盆纪逆潮奇鱼（其余多错及全错线）约 22.4%–36.1%（四题全错约 30.8%）。"
        },
        {
          id: "carboniferous",
          era: "石炭纪 · 359–299 Ma",
          title: "第五关：石炭纪煤林",
          choices: [
            { q: "第 1 次抉择 · 消化系统改造（三选一）", a: "正史选【C. 演化口腔黏液腺与肌肉舌】获得【唾液腺与肌肉舌】；错选【A. 演化厚重碾碎齿板】可继续对局并有机会触发演化奇迹；【B. 抓到虫子叼回水塘泡软】为即死彩蛋（石炭纪浣熊）。" },
            { q: "第 2 次抉择 · 皮肤系统改造（三选一）", a: "正史选【A. 表皮角质化形成致密鳞片】获得【角质鳞片】；错选【B. 分泌高黏度多糖锁水膜】可继续对局；【C. 把大量的水提前囤积在体内】为即死彩蛋（骆驼式的生存智慧）。" },
            { q: "第 3 次抉择 · 循环系统改造（三选一）", a: "正史选【C. 演化心室隔膜与双循环分流】获得【双循环心脏】；错选【B. 动脉串联多座辅助肌泵】可继续对局；【A. 平时心脏停跳以省电节能】为即死彩蛋（省电关机）。" },
            { q: "第 4 次抉择 · 生殖系统改造（三选一）", a: "正史选【C. 演化多层胚胎膜与透气保护壳】获得【羊膜卵】；错选【A. 改为地下深穴潮泥产卵与穴居】可继续对局；【B. 跳过蛋壳，直接在体内孕育幼崽】为即死彩蛋（在肠子里孕育胎儿）。" },
            { q: "终局分支 · 羊膜动物分道扬镳", a: "仅四题正史全对通关可解锁永久分叉存档点与二叠纪：【合弓纲（单下颞颥孔）】与【蜥形纲（双颞颥孔）】均为正史主线，可随时切换体验。" }
          ],
          strategy: "前期（煤林期）：尽早与【鳞木】或【芦木】建立【兼性互利共生】（绝不可选专性共生，否则 R11 雨林崩溃会连带出局），并积极捕食节肢动物保护盟友植物血线；第 9 回合收到气候异象预警后提前拉高血线。\n中期（雨林崩溃与生理革新）：R12 收到高氧退潮预警后做好迎战准备，R14–R15 经历追猎眩晕后迎来循环抉择；四次三选一均采用公平骰子与双面权衡，正史全对走通羊膜动物主线，错选亦可继续搏杀。\n后期（旱原决战）：R19 泥塘干裂预警后迎来 R20 生殖抉择，完成 2 次成功旱地繁殖并淘汰大型离片椎类即可结算（血量 ≤ 2 时活用【羊膜卵】孵化 +3 血；非正史通关触发 6 种平行演化奇迹之一，不解锁二叠纪）。",
          simRate: "1,000 局模拟引擎数据（28 回合上限，全公平 1–6 骰）：正史路线（C唾液肌肉舌 + A角质鳞片 + C双循环心脏 + C羊膜卵）兼性结盟鳞木胜率 99.3%（平均 25.2 回合），兼性结盟芦木胜率 99.4%（不结盟、选专性共生或终局不竞争霸主胜率均为 0.0%，结盟后不护林胜率跌至 9.3%）。",
          miracleSimRate: "1,000 局模拟数据（6 种奇迹）：磨颌石炭螈（单错C1）约 25.3%；润膜泥壳螈（单错C2）约 39.6%；多泵疾行螈（单错C3）约 29.3%；深穴育卵螈（单错C4）约 29.7%；泥泽顽固螈（双错组合）约 15.6%–38.3%；石炭逆潮奇螈（三错及四题全错）约 25.6%–39.7%（四题全错约 25.6%）。"
        },
        {
          id: "permian_synapsid",
          era: "二叠纪 · 299–252 Ma",
          title: "第六关：二叠纪荒原 · 合弓纲线",
          choices: [
            { q: "R10 / R15 / R20 三次演化权衡（舍弃 3 项特征）", a: "正史路线依次舍弃【血管背帆】、【长刃犬齿】与【厚颅骨盾】，保留【分化齿列】+【骨质次生腭】+【触须与穴居】演化为【原犬鳄龙】；若保留 1–3 项盛世特征则会分别演化为异齿龙、狼蜥兽、安蒂欧兽、雷塞兽、冠鳄兽或赛氏龙，均可继续对局并有机会触发演化奇迹。" }
          ],
          strategy: "前期（R1–R10）：稳健捕食并按冷却繁殖，尽早拿满 3 档 6 项特征；切忌在前期盲目与 1 号位死磕。\n中期（R11–R20）：顶住狼蜥兽压迫与三次过载损耗，在三次权衡中舍弃高耗特化特征。\n大灭绝期（R21–R28）：活用潜行伏击与【羊膜卵】濒死孵化（≤2 血触发 +3 血），保护场上最后 1 名食草动物不断链，并在 R21–R28 内完成 2 次繁殖（仅原犬鳄龙正史通关解锁三叠纪，其余 6 种真实物种熬过 R28 触发对应演化奇迹）。",
          simRate: "模拟引擎数据：正史原犬鳄龙（舍弃 S1/S2/S3 + 潜行伏击 + 活用孵化）胜率约 90.3%。",
          miracleSimRate: "模拟数据（6 种真实物种奇迹）：异齿龙（留S1）约 25.3%；狼蜥兽（留S2）约 33.3%；安蒂欧兽（留S3）约 34.5%；雷塞兽（留S2+S3）约 22.8%；冠鳄兽（留S1+S3）约 25.8%；赛氏龙（留S1+S2或三强全留）约 26.3%。"
        },
        {
          id: "permian_sauropsid",
          era: "二叠纪 · 299–252 Ma",
          title: "第六关：二叠纪荒原 · 蜥形纲线",
          choices: [
            { q: "R10 / R15 / R20 三次演化权衡（舍弃 3 项特征）", a: "正史路线依次舍弃【皮内骨甲】、【划水桨肢】与【体侧翼膜】，保留【尿酸排泄】+【轻颅直立步态】+【单向气囊呼吸】演化为【古鳄】；若保留 1–3 项盛世特征则会分别演化为盾甲龙、中龙、空尾蜥、霍瓦蜥、魏格替蜥或埃尔金龙，均可继续对局并有机会触发演化奇迹。" }
          ],
          strategy: "前期（R1–R10）：稳健捕食并善用【划水桨肢】浅海觅食，快速集齐 6 项特征。\n中期（R11–R20）：在三次演化权衡中逐步舍弃高耗特化特征，稳住血线迎接晚二叠世。\n大灭绝期（R21–R28）：活用潜行伏击与【羊膜卵】孵化，护住最后 1 名食草动物并在 R21–R28 完成 2 次繁殖（仅古鳄正史通关解锁三叠纪，其余 6 种真实物种熬过 R28 触发对应演化奇迹）。",
          simRate: "模拟引擎数据：正史古鳄（舍弃 S1/S2/S3 + 潜行伏击 + 活用孵化）胜率约 89.0%。",
          miracleSimRate: "模拟数据（6 种真实物种奇迹）：盾甲龙（留S1）约 25.0%；中龙（留S2）约 38.0%；空尾蜥（留S3）约 32.8%；霍瓦蜥（留S1+S2）约 33.8%；魏格替蜥（留S1+S3）约 21.5%；埃尔金龙（留S2+S3或三强全留）约 33.3%。"
        }
      ];
    },

    openCheatWarning() {
      const existing = document.getElementById("sc-cheat-warn-backdrop");
      if (existing) existing.remove();
      const wrap = document.createElement("div");
      wrap.id = "sc-cheat-warn-backdrop";
      wrap.className = "sc-mini-notice-backdrop";
      wrap.innerHTML = `
        <div class="sc-mini-notice-card" role="dialog" aria-modal="true" aria-labelledby="sc-cheat-warn-title">
          <div class="text-[11px] tracking-[0.12em] uppercase text-slate-400">科学声明 · 演化作弊</div>
          <h3 id="sc-cheat-warn-title" class="text-base text-[#fbf4e4] font-serif-title mt-1">查看标准答案前请三思</h3>
          <p class="mt-2.5 text-xs sm:text-sm text-[#dfe9e6] leading-relaxed">这里收录了所有关卡的选择题正确选项、每一关的标准正确打法以及引擎模拟胜率数据。提前窥探“标准答案”严重违背真实演化的科学规律——自然选择从不预知未来，也没有任何物种能手握攻略手册前行。</p>
          <div class="mt-4 flex items-center justify-end gap-2">
            <button type="button" id="sc-cheat-warn-cancel" class="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 text-xs sm:text-sm transition">放弃查看</button>
            <button type="button" id="sc-cheat-warn-ok" disabled class="sc-lobby-btn-primary px-4 py-1.5 rounded-xl text-xs sm:text-sm opacity-45 cursor-not-allowed">我已知晓，继续查看（3s）</button>
          </div>
        </div>
      `;
      document.body.appendChild(wrap);
      let left = 3;
      const okBtn = document.getElementById("sc-cheat-warn-ok");
      const timer = setInterval(() => {
        left -= 1;
        if (left > 0) {
          if (okBtn) okBtn.textContent = `我已知晓，继续查看（${left}s）`;
        } else {
          clearInterval(timer);
          if (okBtn) {
            okBtn.disabled = false;
            okBtn.classList.remove("opacity-45", "cursor-not-allowed");
            okBtn.textContent = "我已知晓，继续查看";
          }
        }
      }, 1000);
      const cleanup = () => {
        clearInterval(timer);
        wrap.remove();
      };
      document.getElementById("sc-cheat-warn-cancel").onclick = () => {
        safeSound("click");
        cleanup();
      };
      wrap.onclick = (e) => {
        if (e.target === wrap) {
          safeSound("click");
          cleanup();
        }
      };
      okBtn.onclick = () => {
        if (okBtn.disabled) return;
        safeSound("click");
        cleanup();
        this.openCheatGuide();
      };
    },

    openCheatGuide() {
      const existing = document.getElementById("sc-cheat-overlay");
      if (existing) existing.remove();
      const chapters = this._getCheatGuideChapters();
      const overlay = document.createElement("div");
      overlay.id = "sc-cheat-overlay";
      overlay.className = "sc-cheat-overlay";
      overlay.innerHTML = `
        <div class="sc-cheat-shell" role="dialog" aria-modal="true" aria-labelledby="sc-cheat-heading">
          <header class="sc-cheat-header">
            <div>
              <div class="sc-cheat-kicker">EVOLUTION CHEAT SHEET</div>
              <h2 id="sc-cheat-heading">演化作弊手册</h2>
            </div>
            <button type="button" id="sc-cheat-close" class="sc-cheat-close" aria-label="关闭演化作弊手册">✕</button>
          </header>
          <div class="sc-cheat-grid">
            <nav class="sc-cheat-nav" aria-label="按地质年代排列的作弊章节目录">
              <div class="sc-cheat-nav-title">章节目录</div>
              ${chapters.map(ch => `
                <button type="button" class="sc-cheat-tab" data-cheat-ch="${escapeHtml(ch.id)}" aria-selected="false">
                  <span class="sc-cheat-tab-era">${escapeHtml(ch.era)}</span>
                  <span class="sc-cheat-tab-title">${escapeHtml(ch.title)}</span>
                </button>
              `).join("")}
            </nav>
            <div class="sc-cheat-detail">
              <div id="sc-cheat-content">
                <div class="sc-cheat-empty-state">
                  <div class="text-2xl mb-2" aria-hidden="true">🗝️</div>
                  <div class="text-sm font-semibold text-slate-300">当前未展开任何章节</div>
                  <p class="text-xs text-slate-400 mt-1.5">为避免误剧透，请单独点击左侧章节目录查看对应地质年代的正确选项与标准打法。</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
      document.body.appendChild(overlay);
      const renderChapter = (id) => {
        const ch = chapters.find(c => c.id === id);
        if (!ch) return;
        overlay.querySelectorAll("[data-cheat-ch]").forEach(b => {
          const active = b.dataset.cheatCh === id;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-selected", active ? "true" : "false");
        });
        const box = document.getElementById("sc-cheat-content");
        if (!box) return;
        box.innerHTML = `
          <article>
            <header class="sc-collection-chapter">
              <div class="sc-collection-era">${escapeHtml(ch.era)}</div>
              <h3 tabindex="-1">${escapeHtml(ch.title)}</h3>
            </header>
            <div class="sc-cheat-section">
              <h4>选择题正确选项</h4>
              <ol class="sc-cheat-q-list">
                ${ch.choices.map(c => `<li><strong>${escapeHtml(c.q)}：</strong>${escapeHtml(c.a)}</li>`).join("")}
              </ol>
            </div>
            <div class="sc-cheat-section">
              <h4>标准正确打法</h4>
              <p class="sc-cheat-strategy">${escapeHtml(ch.strategy)}</p>
              <div class="sc-cheat-sim-box"><strong>📊 模拟引擎胜率数据：</strong>${escapeHtml(ch.simRate)}</div>
              ${ch.miracleSimRate ? `<div class="sc-cheat-miracle-box"><strong>✨ 演化奇迹触发概率模拟：</strong>${escapeHtml(ch.miracleSimRate)}</div>` : ""}
            </div>
          </article>
        `;
      };
      overlay.querySelectorAll("[data-cheat-ch]").forEach(btn => {
        btn.onclick = () => {
          safeSound("click");
          renderChapter(btn.dataset.cheatCh);
        };
      });
      document.getElementById("sc-cheat-close").onclick = () => {
        safeSound("click");
        overlay.remove();
      };
      overlay.onclick = (e) => {
        if (e.target === overlay) {
          safeSound("click");
          overlay.remove();
        }
      };
    },

    openLedger(initialChapterId = null) {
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
      this._renderLedger(initialChapterId || this.activeChapter?.id || CHAPTERS[0].id);
      showView("ledger");
      global.scrollTo(0, 0);
      document.getElementById("sc-collection-title").focus({ preventScroll: true });
    },

    _renderLedger(chapterId = CHAPTERS[0].id, status = "", toolsOpen = false) {
      const chapter = CHAPTERS.find(item => item.id === chapterId) || CHAPTERS[0];
      const { attempts, cleared, allChoices, collected, totalChoices, choiceTitle, choiceCountLabel, notesTitle, notes, noteTitle, note, miracles, traits, traitHint } = chapter.readArchive(this.ledger);
      const archiveNotes = Array.isArray(notes) ? notes : (noteTitle ? [{ title: noteTitle, text: note, unlocked: true }] : []);
      const unlockedNotesCount = archiveNotes.filter(n => n.unlocked).length;
      const archiveMiracles = Array.isArray(miracles) ? miracles : [];
      const unlockedMiraclesCount = archiveMiracles.filter(m => m.unlocked).length;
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
              ? `<div class="sc-collection-trap"><div class="sc-trap-head">${getNoteBadgeIcon(item.title, true)}<strong>${escapeHtml(item.title)}</strong></div><span>${escapeHtml(item.text)}</span></div>`
              : `<div class="sc-collection-trap sc-trap-locked"><div class="sc-trap-head">${getNoteBadgeIcon(item.title, false)}<strong>🔒 ${escapeHtml(item.title)}</strong></div></div>`
            ).join("")}
            ${archiveMiracles.length ? `
            <div class="sc-collection-miracles">
              <h4 class="sc-ledger-miracles-heading">✨ 演化奇迹<span class="sc-ledger-count-badge">${unlockedMiraclesCount} / ${archiveMiracles.length}</span></h4>
              <div class="sc-miracle-list">
                ${archiveMiracles.map(m => m.unlocked
                  ? `<div class="sc-miracle-entry">
                       <div class="sc-miracle-entry-head">
                         <span class="sc-miracle-entry-emoji" aria-hidden="true"><svg class="sc-miracle-mini-trophy" viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true"><path d="M7 4h10v5a5 5 0 0 1-10 0V4Z" fill="#f5c451" stroke="#fef3c7" stroke-width="1.2"/><path d="M7 6H4c0 3.2 1.4 5 3.5 5.2M17 6h3c0 3.2-1.4 5-3.5 5.2" stroke="#f6d586" stroke-width="1.4" stroke-linecap="round"/><path d="M10.5 14h3v3.5h-3V14Z" fill="#d99a2b"/><rect x="7.5" y="17.5" width="9" height="2.5" rx="1.2" fill="#f5c451"/></svg></span>
                         <div>
                           <strong>${escapeHtml(m.speciesName)} · ${escapeHtml(m.title)}</strong>
                           ${m.latinName ? `<span class="sc-miracle-entry-latin">${escapeHtml(m.latinName)}</span>` : ""}
                         </div>
                       </div>
                       <p class="sc-miracle-entry-desc">${escapeHtml(m.summary || m.body || "")}</p>
                     </div>`
                  : `<div class="sc-miracle-entry sc-miracle-entry-locked">
                       <div class="sc-miracle-entry-head">
                         <span class="sc-miracle-entry-emoji" aria-hidden="true">🔒</span>
                         <strong>未发现的演化奇迹</strong>
                       </div>
                       <p class="sc-miracle-entry-desc">以非真实演化路线逆势通关本关后解锁对应平行新物种档案。</p>
                     </div>`
                ).join("")}
              </div>
            </div>` : ""}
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
      document.getElementById("btn-open-evo-cheat")?.addEventListener("click", () => {
        safeSound("click");
        this.openCheatWarning();
      });

      // 从泥盆纪开始，将来自上一关及以前的进化特征折叠进“已固化的进化特征”按钮，特征栏仅展示本关新增特征
      if (typeof this._renderIconOnlyTraitRow === "function" && !this._renderIconOnlyTraitRow.__scSolidifiedWrapped) {
        const origIconRow = this._renderIconOnlyTraitRow;
        const wrappedIconRow = function (p, card) {
          const split = this._splitSolidifiedTraits(p);
          if (!split.useSplit || !split.solidifiedTraits.length) {
            return origIconRow.call(this, p, card);
          }
          const proxyPlayer = { ...p, traits: split.currentTraits };
          const row = origIconRow.call(this, proxyPlayer, card);
          if (row) {
            if (!split.currentTraits.length && !row.querySelector(".sc-solidified-empty")) {
              const empty = document.createElement("span");
              empty.className = "sc-solidified-empty";
              empty.textContent = "本关尚未获得新特征";
              row.appendChild(empty);
            }
            let solBtn = row.querySelector("[data-sc-solidified]");
            if (!solBtn) {
              solBtn = document.createElement("button");
              solBtn.type = "button";
              solBtn.className = "sc-card-trait-pill sc-solidified-traits-btn";
              solBtn.dataset.scSolidified = "1";
              solBtn.title = "查看来自前序地质年代的已固化进化特征";
              row.appendChild(solBtn);
            }
            solBtn.innerHTML = `<span>🧬 已固化(${split.solidifiedTraits.length})</span>`;
            solBtn.onclick = (e) => {
              e.stopPropagation();
              safeSound("click");
              this._showSolidifiedTraitsModal(split.solidifiedTraits);
            };
          }
          return row;
        };
        wrappedIconRow.__scSolidifiedWrapped = true;
        this._renderIconOnlyTraitRow = wrappedIconRow;
      }

    }
  };


  global.StoryCampaign = StoryCampaign;
})(window);
