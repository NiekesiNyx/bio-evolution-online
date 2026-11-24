// ============================================================================
// 《竞生岛》单机剧情战役独立引擎（扩展包核心）
// 路径：public/expansions/story-campaign/campaign-engine.js
// 设计原则：零修改原始游戏逻辑 JS，运行时优雅挂载，支持随时作为 DLC 启停
// ============================================================================

(function (global) {
  "use strict";

  const LEDGER_KEY = "jingshengdao_campaign_ledger_v1";

  function loadLedger() {
    try {
      const raw = localStorage.getItem(LEDGER_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return {
      cambrian_attempts: 0,
      cambrian_cleared: false,
      cambrian_fell_for_competition_trap: false,
      cambrian_turbidity_deaths: [],
      unlocked_traits: []
    };
  }

  function saveLedger(ledger) {
    try {
      localStorage.setItem(LEDGER_KEY, JSON.stringify(ledger));
    } catch (e) {}
  }

  function clampHp(v, isInf) {
    if (isInf) return 999;
    return Math.max(0, Math.min(6, Math.round(v * 100) / 100));
  }

  function safeSound(name) {
    try {
      if (global.Sound && typeof global.Sound.play === "function") {
        global.Sound.play(name);
      }
    } catch (e) {}
  }

  function buildFishSvg(withVertebrae = false) {
    const vertebrae = withVertebrae
      ? Array.from({ length: 8 }, (_, i) => {
          const x = 66 + i * 15;
          const y = 66 + Math.sin(i * 0.4) * 2.5;
          const delay = (0.25 + i * 0.1).toFixed(2);
          return `<rect class="sc-vertebra-seg" style="animation-delay:${delay}s" x="${x}" y="${y - 6}" width="9" height="12" rx="3" fill="#fef08a" stroke="#f59e0b" stroke-width="1.6"/>`;
        }).join("")
      : "";
    return `
      <svg viewBox="0 0 240 130" xmlns="http://www.w3.org/2000/svg" class="w-full h-full">
        <defs>
          <linearGradient id="scFishBody" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#e0f2fe"/>
            <stop offset="55%" stop-color="#38bdf8"/>
            <stop offset="100%" stop-color="#0284c7"/>
          </linearGradient>
        </defs>
        <path d="M28 68 C56 32, 134 30, 184 58 C198 66, 208 66, 224 48 C216 66, 216 74, 226 90 C208 76, 196 76, 182 84 C132 108, 56 102, 28 68 Z"
              fill="url(#scFishBody)" stroke="#bae6fd" stroke-width="2.2" opacity="0.95"/>
        <path d="M54 66 Q126 58 196 69" fill="none" stroke="#fde047" stroke-width="4.5" stroke-linecap="round" class="sc-notochord-glow"/>
        ${vertebrae}
        <circle cx="52" cy="60" r="5" fill="#082f49" stroke="#fef08a" stroke-width="1.8"/>
        <circle cx="50.5" cy="58.5" r="1.8" fill="#ffffff"/>
        <path d="M68 54 L76 68 L68 80 M88 52 L96 67 L88 80 M108 52 L116 67 L108 80 M128 54 L136 67 L128 79 M148 56 L155 67 L148 77"
              fill="none" stroke="#e0f2fe" stroke-width="1.5" opacity="0.5"/>
      </svg>`;
  }

  function buildPredatorShadowSvg() {
    return `
      <svg viewBox="0 0 220 120" xmlns="http://www.w3.org/2000/svg" class="w-full h-full">
        <path d="M22 72 C10 88, 12 104, 28 106 C38 96, 46 84, 54 74" fill="none" stroke="#fb7185" stroke-width="7" stroke-linecap="round"/>
        <path d="M40 58 C78 24, 146 24, 186 58 L212 42 L198 64 L214 84 L182 72 C146 98, 78 96, 40 68 Z" fill="#881337" stroke="#fda4af" stroke-width="2"/>
        <circle cx="54" cy="44" r="7" fill="#fef08a"/>
        <circle cx="70" cy="41" r="6" fill="#fef08a"/>
      </svg>`;
  }

  function buildOceanBubblesHtml() {
    const specs = [
      { l: 10, s: 6, d: 4.5, dl: 0 }, { l: 24, s: 9, d: 5.8, dl: -2 },
      { l: 42, s: 5, d: 4.1, dl: -1.1 }, { l: 61, s: 8, d: 6.2, dl: -3.2 },
      { l: 78, s: 6, d: 4.9, dl: -0.7 }, { l: 89, s: 10, d: 6.8, dl: -4.0 }
    ];
    return specs.map(b =>
      `<span class="sc-bubble" style="left:${b.l}%;width:${b.s}px;height:${b.s}px;animation-duration:${b.d}s;animation-delay:${b.dl}s"></span>`
    ).join("");
  }

  const StoryCampaign = {
    active: false,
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
    r4CheckpointGame: null,
    ledger: loadLedger(),

    // 运行时追踪玩家关键行为
    runState: {
      r1DidCompete: false,
      r1DidHealOrRepro: false,
      r2NoRepro: false,
      r2AteAlgae: false,
      playerReproPendingRound: -1,
      playerReproCooldownUntil: -1,
      carnReproPending: {},
      notochordAwakened: false,
      notochordCooldown: 0,
      notochordUpgraded: false,
      playerActionsLeft: 3,
      playerActedTypes: new Set(),
      r6AmbushArmed: false,
      r6AmbushTarget: null
    },

    isActive() {
      return this.active;
    },

    _clearTimers() {
      while (this.timers.length) clearTimeout(this.timers.pop());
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
      this.game.logs.push({ id: this.logSeq++, text, tone, ts: Date.now() });
      if (this.game.logs.length > 100) this.game.logs.shift();
    },

    _emitAction(actorPid, targetPid, kind, symbol, label, animType = null, sfx = null) {
      if (!this.game) return;
      this.game.actionAnims.push({
        id: this.actionSeq++,
        actorPid,
        targetPid,
        kind,
        symbol,
        label,
        animType,
        sfx,
        ts: Date.now()
      });
      if (this.game.actionAnims.length > 24) this.game.actionAnims.shift();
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

    _registerPortraits() {
      if (typeof SPECIES_ART_URL !== "undefined" && global.CAMBRIAN_PORTRAITS) {
        Object.assign(SPECIES_ART_URL, global.CAMBRIAN_PORTRAITS);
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
        myInteractions: []
      }));

      return {
        roundNum: 1,
        phase: "action",
        activePid: 0,
        viewerPid: lvl.playerPid,
        currentEra: lvl.era,
        currentEraBuffs: ["三叶虫"],
        currentPlague: null,
        currentEvent: "寒武纪生命大爆发",
        currentEventDesc: "海洋生命爆发式演化；菌藻血量无穷大，不可灭绝",
        envBanner: null,
        prosperityMinStreak: 0,
        prosperityDisabled: true,
        herbCollapseRound: null,
        carnCollapseRound: null,
        winType: null,
        winnerIds: [],
        waitingForName: null,
        players,
        logs: [],
        actionAnims: [],
        myPrompt: null
      };
    },

    _pushState(resetBoardTrackers = false) {
      if (!this.active || !this.game) return;
      if (resetBoardTrackers) {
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
        myName: "昆明鱼",
        members: [{ id: 1, index: 0, name: "昆明鱼", isHost: true, isSelf: true, online: true }],
        chats: [],
        game: JSON.parse(JSON.stringify(this.game))
      };

      if (typeof roomCode !== "undefined") roomCode = "CAMPAIGN";
      if (typeof myToken !== "undefined") myToken = "CAMPAIGN_TOKEN";
      if (typeof onStateSnapshot === "function") onStateSnapshot(snap);

      const roomBadge = document.getElementById("header-room-badge");
      if (roomBadge) roomBadge.textContent = "剧情战役: 寒武纪";
      const connBadge = document.getElementById("header-conn-badge");
      if (connBadge) {
        connBadge.classList.remove("hidden");
        connBadge.textContent = "● 单机剧情";
        connBadge.className = "text-[11px] font-medium px-2 py-0.5 rounded-full bg-sky-950/90 text-sky-200 border border-sky-400/45";
      }

      this._updateCampaignBar();
      this._decorateBoard();
    },

    _decorateBoard() {
      if (!this.active || !this.game || typeof specimenCards === "undefined") return;
      const lvl = this.level;
      for (const p of this.game.players) {
        const card = specimenCards.get(p.pid);
        if (!card || !card._parts) continue;

        // 1. 菌藻 ∞ 血条定制 + 悬停科普提示
        if (p.isInfiniteHp) {
          if (card._parts.hpNumber) {
            card._parts.hpNumber.textContent = "∞";
            card._parts.hpNumber.classList.add("sc-inf-hp-num");
            card._parts.hpNumber.title = lvl.copy.infAlgaeTip;
          }
          if (card._parts.hpSlot) {
            card._parts.hpSlot.innerHTML = `<div class="sc-inf-track" title="${escapeHtml(lvl.copy.infAlgaeTip)}"></div>`;
          }
          if (!card.dataset.scInfBound) {
            card.dataset.scInfBound = "1";
            card.addEventListener("mouseenter", () => {
              if (!this.active) return;
              if (card._parts?.hpNumber) card._parts.hpNumber.title = lvl.copy.infAlgaeTip;
            });
          }
        }

        // 2. 替换非玩家离场文案：禁用“灭绝”，统一为“撤离”
        if (!p.alive && !p.isSelf) {
          if (card._parts.hpNumber) card._parts.hpNumber.textContent = "已撤离";
          if (card._parts.fossilSlot) {
            card._parts.fossilSlot.innerHTML = `<span class="fossil-stamp" aria-hidden="true">R${p.deathRound || this.game.roundNum} 撤离</span>`;
          }
        }

        // 3. 在玩家卡片内与天赋/属性并列渲染「进化特征」
        if (p.isSelf && card._parts.attrs) {
          let row = card.querySelector(".sc-card-trait-row");
          if (!row) {
            row = document.createElement("div");
            row.className = "sc-card-trait-row";
            card._parts.attrs.insertAdjacentElement("afterend", row);
          }
          const traitName = this.runState.notochordUpgraded ? "原始脊椎" : "脊索";
          const urgentCls = this.awaitingNotochordClick ? " sc-trait-urgent" : "";
          const cdText = this.runState.notochordAwakened && !this.runState.notochordUpgraded
            ? (this.runState.notochordCooldown > 0 ? ` (冷却${this.runState.notochordCooldown})` : " · 就绪")
            : "";
          row.innerHTML = `
            <span class="sc-card-trait-label">进化特征</span>
            <button type="button" class="sc-card-trait-pill${urgentCls}" data-sc-trait="notochord">
              <span>${this.runState.notochordUpgraded ? "🦴" : "⚡"}</span>
              <span>${traitName}${cdText}</span>
            </button>
          `;
          const pill = row.querySelector("[data-sc-trait]");
          if (pill) {
            pill.onclick = (e) => {
              e.stopPropagation();
              this._onTraitIconClicked();
            };
          }
        }
      }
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
              <span class="sc-goal-text" id="sc-bar-goal">目标：存活满 8 回合（第 1/8 回合）</span>
            </div>
            <div class="sc-bar-right">
              <button type="button" id="sc-bar-trait-btn" class="sc-trait-chip" title="查看进化特征">
                <span id="sc-bar-trait-icon">⚡</span>
                <span id="sc-bar-trait-text">进化特征：脊索</span>
              </button>
              <button type="button" id="sc-bar-restart-btn" class="px-2 py-0.5 rounded-md bg-white/10 hover:bg-white/20 text-sky-100 border border-sky-400/35 text-[10px] font-semibold transition">快速重开</button>
              <button type="button" id="sc-bar-exit-btn" class="px-2 py-0.5 rounded-md bg-rose-900/75 hover:bg-rose-800 text-rose-100 border border-rose-500/40 text-[10px] font-semibold transition">退出战役</button>
            </div>
          `;
          tutBar.insertAdjacentElement("afterend", bar);
          bar.querySelector("#sc-bar-trait-btn").addEventListener("click", () => this._onTraitIconClicked());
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

      // 2. 全屏电影演出层
      if (!document.getElementById("sc-cinema-overlay")) {
        const el = document.createElement("div");
        el.id = "sc-cinema-overlay";
        el.className = "sc-cinema-overlay hidden";
        document.body.appendChild(el);
      }

      // 3. 海底浊流背景特效层
      if (!document.getElementById("sc-turbidity-backdrop")) {
        const mud = document.createElement("div");
        mud.id = "sc-turbidity-backdrop";
        mud.className = "sc-turbidity-backdrop hidden";
        mud.innerHTML = `<div class="sc-mud-wave"></div><div class="sc-mud-wave"></div>`;
        document.body.appendChild(mud);
      }

      // 4. 脊索点击高亮引导条
      if (!document.getElementById("sc-notochord-cta")) {
        const cta = document.createElement("div");
        cta.id = "sc-notochord-cta";
        cta.className = "sc-notochord-cta-banner hidden";
        document.body.appendChild(cta);
      }
    },

    _updateCampaignBar() {
      const bar = document.getElementById("sc-campaign-bar");
      if (!bar) return;
      bar.classList.toggle("hidden", !this.active);
      if (!this.active || !this.game) return;
      document.getElementById("tutorial-bar")?.classList.add("hidden");
      document.getElementById("tutorial-step-hint")?.classList.add("hidden");

      const goalEl = document.getElementById("sc-bar-goal");
      if (goalEl) {
        goalEl.textContent = `目标：存活满 ${this.level.maxRounds} 回合（当前第 ${this.game.roundNum}/${this.level.maxRounds} 回合）`;
      }

      const traitBtn = document.getElementById("sc-bar-trait-btn");
      const traitIcon = document.getElementById("sc-bar-trait-icon");
      const traitTxt = document.getElementById("sc-bar-trait-text");
      if (traitBtn && traitTxt) {
        const upgraded = this.runState.notochordUpgraded;
        if (traitIcon) traitIcon.textContent = upgraded ? "🦴" : "⚡";
        if (this.awaitingNotochordClick) {
          traitTxt.textContent = "点击启动：脊索闪避！";
        } else if (upgraded) {
          traitTxt.textContent = "进化特征：原始脊椎";
        } else if (this.runState.notochordAwakened) {
          traitTxt.textContent = this.runState.notochordCooldown > 0
            ? `脊索急遁（冷却 ${this.runState.notochordCooldown} 回合）`
            : "进化特征：脊索急遁（就绪）";
        } else {
          traitTxt.textContent = "进化特征：脊索";
        }
        traitBtn.classList.toggle("sc-trait-urgent", this.awaitingNotochordClick);
        traitBtn.classList.toggle("sc-trait-cooldown", this.runState.notochordAwakened && this.runState.notochordCooldown > 0 && !this.awaitingNotochordClick);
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
      overlay.classList.remove("hidden");
      requestAnimationFrame(() => overlay.classList.add("sc-visible"));
    },

    _hideCinema() {
      const overlay = document.getElementById("sc-cinema-overlay");
      if (!overlay) return;
      overlay.classList.remove("sc-visible");
      overlay.classList.add("hidden");
      overlay.innerHTML = "";
    },

    _playNotochordDashFx() {
      return new Promise(resolve => {
        const fx = document.createElement("div");
        fx.className = "sc-dodge-fx-layer";
        fx.innerHTML = `<div class="sc-dodge-fish-dash">${buildFishSvg(false)}</div>`;
        document.body.appendChild(fx);
        safeSound("migrate");
        const id = setTimeout(() => {
          fx.remove();
          resolve();
        }, 1250);
        this.timers.push(id);
      });
    },

    // ========================================================================
    // 入口：启动寒武纪第一关
    // ========================================================================
    startCambrian(skipIntro = false) {
      if (global.Tutorial && global.Tutorial.isActive()) {
        global.Tutorial.exit(false);
      }
      this._clearTimers();
      this._ensureDomScaffold();
      this._registerPortraits();

      this.level = global.CAMBRIAN_LEVEL_1;
      this.active = true;
      this.awaitingNotochordClick = false;
      this.pendingResolver = null;
      this.r4CheckpointGame = null;
      this.ledger.cambrian_attempts = (this.ledger.cambrian_attempts || 0) + 1;
      saveLedger(this.ledger);

      this._resetRunState();
      this.game = this._buildFreshGame();
      document.getElementById("sc-turbidity-backdrop")?.classList.add("hidden");
      document.getElementById("sc-notochord-cta")?.classList.add("hidden");

      if (skipIntro) {
        this._beginMatch();
      } else {
        this._playIntroSlide(0);
      }
    },

    restartLevel(skipIntro = true) {
      this.startCambrian(skipIntro);
    },

    _resetRunState() {
      this.runState = {
        r1DidCompete: false,
        r1DidHealOrRepro: false,
        r2NoRepro: false,
        r2AteAlgae: false,
        playerReproPendingRound: -1,
        playerReproCooldownUntil: -1,
        carnReproPending: {},
        notochordAwakened: false,
        notochordCooldown: 0,
        notochordUpgraded: false,
        playerActionsLeft: 3,
        playerActedTypes: new Set(),
        r6AmbushArmed: false,
        r6AmbushTarget: null
      };
    },

    exit() {
      this._clearTimers();
      this.active = false;
      this.awaitingNotochordClick = false;
      this.pendingResolver = null;
      this._hideCinema();
      this._setHint("");
      document.getElementById("sc-campaign-bar")?.classList.add("hidden");
      document.getElementById("sc-turbidity-backdrop")?.classList.add("hidden");
      document.getElementById("sc-notochord-cta")?.classList.add("hidden");
      document.getElementById("modal-overlay")?.classList.add("hidden");

      if (typeof roomCode !== "undefined") roomCode = null;
      if (typeof myToken !== "undefined") myToken = null;
      if (typeof state !== "undefined") state = null;
      if (typeof showView === "function") showView("lobby");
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
        this._hideCinema();
        this._beginMatch();
        return;
      }
      const s = slides[idx];
      safeSound(idx === 2 ? "heal" : "click");

      const visualExtra = s.scene === "predators"
        ? `<div class="sc-predator-shadow">${buildPredatorShadowSvg()}</div>`
        : "";
      const unlockHtml = s.traitUnlock
        ? `<div class="mt-3 flex justify-center">
             <div class="sc-trait-unlock-card">
               <span class="text-lg">⚡</span>
               <div class="text-left">
                 <div class="text-xs font-extrabold text-amber-200">获得进化特征 · ${escapeHtml(s.traitUnlock.name)}</div>
                 <div class="text-[11px] text-amber-100/80">${escapeHtml(s.traitUnlock.subtitle)}</div>
               </div>
             </div>
           </div>`
        : "";

      this._showCinemaHtml(`
        <div class="sc-cinema-stage">
          <div class="flex items-center justify-between gap-2 mb-2.5">
            <span class="text-[11px] font-bold tracking-[0.14em] uppercase text-sky-300">${escapeHtml(s.kicker)}</span>
            <button type="button" id="sc-intro-skip" class="text-[11px] px-2.5 py-1 rounded-lg bg-white/8 hover:bg-white/15 text-slate-300 transition">跳过开场</button>
          </div>
          <div class="sc-cinema-canvas-wrap">
            <div class="sc-ocean-ray"></div><div class="sc-ocean-ray"></div><div class="sc-ocean-ray"></div>
            ${buildOceanBubblesHtml()}
            ${visualExtra}
            <div class="sc-fish-swim">${buildFishSvg(false)}</div>
          </div>
          <h2 class="text-lg sm:text-xl font-bold text-[#fbf4e4] font-serif-title">${escapeHtml(s.title)}</h2>
          <p class="mt-2 text-xs sm:text-sm text-[#dbe8e5] leading-relaxed whitespace-pre-line">${escapeHtml(s.body)}</p>
          ${unlockHtml}
          <div class="mt-4 flex items-center justify-between gap-2">
            <span class="text-[11px] text-slate-400">序幕 ${idx + 1} / ${slides.length}</span>
            <button type="button" id="sc-intro-next" class="sc-lobby-btn-primary px-5 py-2 rounded-xl text-sm font-bold">${escapeHtml(s.btnText)}</button>
          </div>
        </div>
      `);

      document.getElementById("sc-intro-skip").onclick = () => {
        safeSound("click");
        this._hideCinema();
        this._beginMatch();
      };
      document.getElementById("sc-intro-next").onclick = () => {
        safeSound("click");
        this._playIntroSlide(idx + 1);
      };
    },

    _beginMatch() {
      this._addLog("=== 寒武纪 · 5.18 亿年前 · 澄江浅海 ===", "round");
      this._addLog("你作为早期脊索动物【昆明鱼】诞生，初始携带进化特征【脊索】。", "info");
      this._addLog("绿藻、红藻与蓝细菌血量为无穷大（∞），永远无法被灭绝。", "info");
      this._emitBanner("era", "寒武纪 · 澄江浅海", "进化特征【脊索】已载入", "目标：存活满 8 个回合");
      this._pushState(true);
      this._runRound(1);
    },

    // ========================================================================
    // 回合主状态机（第 1–8 回合）
    // ========================================================================
    async _runRound(roundNum) {
      if (!this.active) return;
      this.game.roundNum = roundNum;
      this.game.myPrompt = null;
      this._addLog(`=== 第 ${roundNum} 回合开始 ===`, "round");

      // 结算玩家延迟繁殖回血（下回合最开始生效）
      const me = this.game.players[this.level.playerPid];
      if (this.runState.playerReproPendingRound === roundNum && me.alive) {
        me.hp = clampHp(me.hp + 2);
        this.runState.playerReproPendingRound = -1;
        this._addLog(`你(昆明鱼) 繁殖生效，血量 +2 → ${fmtHp(me.hp)}`, "heal");
        this._emitAction(me.pid, me.pid, "heal", "egg", "繁殖生效 +2", null, "reproduce");
      }

      // 结算食肉动物繁殖回血
      for (const pid of [1, 2]) {
        const carn = this.game.players[pid];
        if (this.runState.carnReproPending[pid] === roundNum && carn.alive) {
          carn.hp = clampHp(carn.hp + 2);
          delete this.runState.carnReproPending[pid];
          this._addLog(`${carn.name} 繁殖生效，血量 +2 → ${fmtHp(carn.hp)}`, "heal");
        }
      }

      // 脊索急遁冷却递减
      if (this.runState.notochordAwakened && this.runState.notochordCooldown > 0) {
        this.runState.notochordCooldown = Math.max(0, this.runState.notochordCooldown - 1);
      }

      // 三叶虫寒武纪每回合 +1
      const trilo = this.game.players[4];
      if (trilo.alive) {
        trilo.hp = clampHp(trilo.hp + 1);
      }

      this._pushState(false);

      // 第 4 回合：突发海底浊流事件！
      if (roundNum === 4) {
        // 保存第 4 回合浊流前快照供重试点使用
        this.r4CheckpointGame = JSON.parse(JSON.stringify(this.game));
        const survivedR4 = await this._runRound4Turbidity();
        if (!survivedR4 || !this.active) return;
      }

      // 顺位 1：寄生虫（pid: 0）
      await this._runParasiteTurn();
      if (!this.active) return;

      // 顺位 2：食肉动物（奇虾 pid:1、全齿虫 pid:2）
      const aliveAfterCarns = await this._runCarnivoresTurn(roundNum);
      if (!aliveAfterCarns || !this.active) return;

      // 顺位 3：食草邻居（太阳女神螺 pid:3、三叶虫 pid:4）
      const aliveAfterHerbs = await this._runHerbNeighborsTurn(roundNum);
      if (!aliveAfterHerbs || !this.active) return;

      // 顺位 3（末位）：玩家昆明鱼（pid: 5）
      await this._runPlayerTurn(roundNum);
      if (!this.active || !this.game.players[this.level.playerPid].alive) return;

      // 回合末特殊演出与结算
      if (roundNum === 3) {
        await this._showNarrativeModal(this.level.copy.r3CrisisWarning);
        if (!this.active) return;
      }

      if (roundNum >= this.level.maxRounds) {
        await this._triggerVictory();
        return;
      }

      await this._sleep(500);
      this._runRound(roundNum + 1);
    },

    // ---------- 寄生虫行动（固定寄生非玩家宿主） ----------
    async _runParasiteTurn() {
      const para = this.game.players[0];
      if (!para.alive) return;
      let host = this.game.players[para.finalHostId];
      if (!host || !host.alive) {
        host = this.game.players[3].alive ? this.game.players[3] : null;
        para.finalHostId = host ? host.pid : null;
      }
      if (!host) {
        this._markNpcWithdraw(para, "宿主均已撤离");
        return;
      }
      this.game.activePid = 0;
      this.game.waitingForName = para.name;
      this._pushState(false);
      await this._sleep(520);

      para.hp = clampHp(para.hp + 0.5);
      host.hp = clampHp(host.hp - 0.5);
      this._addLog(`${para.name} 吸取宿主 ${host.name} 营养（自身 +0.5，${host.name} -0.5）`, "info");
      this._emitAction(0, host.pid, "attack", "parasite", "寄生汲取 -0.5", null, "parasite_feed");
      this._checkNpcWithdraw(host);
      this._pushState(false);
      await this._sleep(480);
    },

    // ---------- 食肉动物行动（奇虾 & 全齿虫） ----------
    async _runCarnivoresTurn(roundNum) {
      const anoma = this.game.players[1]; // 奇虾
      const omni = this.game.players[2];  // 全齿虫
      const me = this.game.players[this.level.playerPid];
      const helc = this.game.players[3];
      const trilo = this.game.players[4];

      // === 第 1 回合剧本 ===
      if (roundNum === 1) {
        this.game.activePid = 1;
        this.game.waitingForName = "奇虾";
        this._pushState(false);
        await this._sleep(550);
        // 奇虾暗中对玩家发动潜行伏击（不剧透）
        anoma.stealthAmbushTargetId = me.pid;
        anoma.stealthAmbushRound = 1;
        this._addLog("奇虾 悄悄潜入暗流，暂未发起正面捕食。", "info");
        this._pushState(false);
        await this._sleep(480);

        // 全齿虫捕食三叶虫
        this.game.activePid = 2;
        this.game.waitingForName = "全齿虫";
        this._pushState(false);
        await this._sleep(520);
        trilo.hp = clampHp(trilo.hp - 1);
        omni.hp = clampHp(omni.hp + 1);
        this._addLog(`全齿虫 捕食 三叶虫（三叶虫 -1 → ${fmtHp(trilo.hp)}，全齿虫 +1 → ${fmtHp(omni.hp)}）`, "dmg");
        this._emitAction(2, 4, "attack", "claw", "捕食 -1", null, "prey");
        this._pushState(false);
        await this._sleep(520);
        return true;
      }

      // === 第 2 回合剧本：奇虾伏击命中玩家 -4 ===
      if (roundNum === 2) {
        this.game.activePid = 1;
        this.game.waitingForName = "奇虾";
        this._pushState(false);
        await this._sleep(550);

        anoma.stealthAmbushTargetId = null;
        me.hp = clampHp(me.hp - 4);
        anoma.hp = clampHp(anoma.hp + 2);
        this.runState.r2NoRepro = true;
        this._addLog(`⚠ 奇虾【潜行伏击】暴起命中 你(昆明鱼)！无硬壳保护，血量 -4 → ${fmtHp(me.hp)}！`, "dmg");
        this._emitAction(1, me.pid, "attack", "ambush", "潜行伏击 -4！", "ambush", "stealth_ambush");
        this._shakeBoard();
        this._pushState(false);
        await this._sleep(800);

        // 检查是否因第 1 回合陷阱/未蓄血导致出局
        if (me.hp <= 0) {
          me.alive = false;
          me.deathRound = 2;
          this._pushState(false);
          const reason = this.runState.r1DidCompete
            ? this.level.copy.deathReasons.r2Trap
            : this.level.copy.deathReasons.r2Default;
          if (this.runState.r1DidCompete) {
            this.ledger.cambrian_fell_for_competition_trap = true;
            saveLedger(this.ledger);
          }
          this._showFailureScreen(reason, false);
          return false;
        }

        await this._showNarrativeModal(this.level.copy.r2AmbushHit);
        if (!this.active) return false;

        // 触发本体的似然竞争机会
        await this._offerApparentCompetition();
        if (!this.active) return false;

        // 全齿虫捕食太阳女神螺（被贝壳挡住）
        this.game.activePid = 2;
        this.game.waitingForName = "全齿虫";
        this._pushState(false);
        await this._sleep(550);
        if (helc.hasShell) {
          helc.hasShell = false;
          this._addLog(`🛡 ${this.level.copy.r2ShellNote}`, "info");
          this._emitAction(2, 3, "shield", "shell", "贝壳格挡！", null, "shell");
        } else {
          helc.hp = clampHp(helc.hp - 1);
          omni.hp = clampHp(omni.hp + 1);
          this._emitAction(2, 3, "attack", "claw", "捕食 -1", null, "prey");
        }
        this._pushState(false);
        await this._sleep(600);
        return true;
      }

      // === 第 3 回合剧本：食肉动物不捕食玩家 ===
      if (roundNum === 3) {
        this.game.activePid = 1;
        this.game.waitingForName = "奇虾";
        this._pushState(false);
        await this._sleep(500);
        if (trilo.alive) {
          trilo.hp = clampHp(trilo.hp - 1);
          anoma.hp = clampHp(anoma.hp + 1);
          this._addLog(`奇虾 转向捕食 三叶虫（三叶虫 -1 → ${fmtHp(trilo.hp)}）`, "dmg");
          this._emitAction(1, 4, "attack", "claw", "捕食 -1", null, "prey");
          this._checkNpcWithdraw(trilo);
        }
        this._pushState(false);
        await this._sleep(500);

        this.game.activePid = 2;
        this.game.waitingForName = "全齿虫";
        this._pushState(false);
        await this._sleep(500);
        if (helc.alive) {
          helc.hp = clampHp(helc.hp - 1);
          omni.hp = clampHp(omni.hp + 1);
          this._addLog(`全齿虫 捕食 太阳女神螺（太阳女神螺 -1 → ${fmtHp(helc.hp)}）`, "dmg");
          this._emitAction(2, 3, "attack", "claw", "捕食 -1", null, "prey");
          this._checkNpcWithdraw(helc);
        }
        this._pushState(false);
        await this._sleep(500);
        return true;
      }

      // === 第 4 回合剧本：浊流重创后两个食肉动物都选择繁殖 ===
      if (roundNum === 4) {
        for (const carn of [anoma, omni]) {
          if (!carn.alive) continue;
          this.game.activePid = carn.pid;
          this.game.waitingForName = carn.name;
          this._pushState(false);
          await this._sleep(500);
          this.runState.carnReproPending[carn.pid] = 5;
          this._addLog(`${carn.name} 遭浊流重创，选择【繁殖】休整（本回合不再捕食，下回合 +2）`, "heal");
          this._emitAction(carn.pid, carn.pid, "heal", "egg", "繁殖休整", null, "reproduce");
          this._pushState(false);
          await this._sleep(520);
        }
        return true;
      }

      // === 第 5–8 回合：自由生态博弈 ===
      for (const carn of [anoma, omni]) {
        if (!carn.alive || !me.alive) continue;
        this.game.activePid = carn.pid;
        this.game.waitingForName = carn.name;
        this._pushState(false);
        await this._sleep(550);

        // 奇虾第 6 回合蓄力潜行伏击，第 7 回合触发
        if (carn.pid === 1 && roundNum === 6 && me.alive) {
          this.runState.r6AmbushArmed = true;
          this.runState.r6AmbushTarget = me.pid;
          this._addLog("⚠ 奇虾收拢前肢隐入暗流（潜行伏击蓄力中，请留意第 7 回合！）", "dmg");
          this._pushState(false);
          await this._sleep(550);
          continue;
        }

        if (carn.pid === 1 && roundNum === 7 && this.runState.r6AmbushArmed && me.alive) {
          this.runState.r6AmbushArmed = false;
          const ok = await this._resolvePredationOnPlayer(carn, 3, true);
          if (!ok) return false;
          continue;
        }

        // 血量偏低则繁殖
        if (carn.hp <= 2) {
          this.runState.carnReproPending[carn.pid] = roundNum + 1;
          this._addLog(`${carn.name} 血量偏低，选择【繁殖】休整。`, "heal");
          this._emitAction(carn.pid, carn.pid, "heal", "egg", "繁殖", null, "reproduce");
          this._pushState(false);
          await this._sleep(500);
          continue;
        }

        // 选择目标：兼顾压迫感与合理生存空间
        const otherHerbs = [helc, trilo].filter(h => h.alive);
        let target = me;
        const playerDanger = me.hp <= 1.5 && this.runState.notochordCooldown > 0;
        const pHitPlayer = playerDanger ? 0.25 : 0.42;
        if (otherHerbs.length > 0 && Math.random() > pHitPlayer) {
          target = otherHerbs[Math.floor(Math.random() * otherHerbs.length)];
        }

        if (target.isSelf) {
          const ok = await this._resolvePredationOnPlayer(carn, 1, false);
          if (!ok) return false;
        } else {
          if (target.pid === 3 && target.hasShell) {
            target.hasShell = false;
            this._addLog(`${carn.name} 捕食 太阳女神螺，被贝壳格挡！`, "info");
            this._emitAction(carn.pid, target.pid, "shield", "shell", "贝壳格挡", null, "shell");
          } else {
            target.hp = clampHp(target.hp - 1);
            carn.hp = clampHp(carn.hp + 1);
            this._addLog(`${carn.name} 捕食 ${target.name}（${target.name} -1 → ${fmtHp(target.hp)}）`, "dmg");
            this._emitAction(carn.pid, target.pid, "attack", "claw", "捕食 -1", null, "prey");
            this._checkNpcWithdraw(target);
          }
          this._pushState(false);
          await this._sleep(520);
        }
      }
      return true;
    },

    // ---------- 食肉动物捕食玩家结算（支持第 5–8 回合「脊索急遁」） ----------
    async _resolvePredationOnPlayer(carn, dmg, isAmbush) {
      const me = this.game.players[this.level.playerPid];
      if (this.runState.notochordAwakened && this.runState.notochordCooldown === 0) {
        const val = await this._waitPrompt({
          pid: me.pid,
          kind: "modal",
          title: isAmbush ? `⚠ ${carn.name}【潜行伏击】袭来！` : `⚔ ${carn.name} 向你发起捕食！`,
          desc: `${carn.name} 即将对你造成 ${dmg} 点伤害（当前血量 ${fmtHp(me.hp)}）。你的进化特征【脊索急遁】已就绪，是否立刻发动高速摆尾闪避？（发动后进入 2 回合冷却）`,
          options: [
            { value: "dodge", label: "⚡ 发动【脊索急遁】闪避（免伤）", primary: true },
            { value: "take", label: `保留冷却，承受 -${dmg} 伤害`, danger: true }
          ]
        });
        if (!this.active) return false;
        if (val === "dodge") {
          this.runState.notochordCooldown = 2;
          await this._playNotochordDashFx();
          this._addLog(`⚡ 你发动【脊索急遁】高速摆尾，成功甩开了 ${carn.name} 的${isAmbush ? "潜行伏击" : "捕食"}！`, "heal");
          this._emitAction(me.pid, carn.pid, "shield", "shield", "脊索急遁闪避！", null, "migrate");
          this._pushState(false);
          await this._sleep(550);
          return true;
        }
      }

      me.hp = clampHp(me.hp - dmg);
      carn.hp = clampHp(carn.hp + (isAmbush ? 2 : 1));
      this._addLog(`${carn.name} ${isAmbush ? "【潜行伏击】命中" : "捕食"} 你(昆明鱼)，血量 -${dmg} → ${fmtHp(me.hp)}`, "dmg");
      this._emitAction(carn.pid, me.pid, "attack", isAmbush ? "ambush" : "claw", `${isAmbush ? "伏击" : "捕食"} -${dmg}`, isAmbush ? "ambush" : null, isAmbush ? "stealth_ambush" : "prey");
      if (isAmbush) this._shakeBoard();
      this._pushState(false);
      await this._sleep(650);

      if (me.hp <= 0) {
        me.alive = false;
        me.deathRound = this.game.roundNum;
        this._pushState(false);
        this._showFailureScreen(this.level.copy.deathReasons.freePlay, false);
        return false;
      }

      // 存活则允许触发似然竞争
      await this._offerApparentCompetition();
      return this.active;
    },

    // ---------- 食草邻居行动（太阳女神螺 & 三叶虫） ----------
    async _runHerbNeighborsTurn(roundNum) {
      const helc = this.game.players[3];
      const trilo = this.game.players[4];
      const me = this.game.players[this.level.playerPid];

      // 太阳女神螺
      if (helc.alive) {
        this.game.activePid = 3;
        this.game.waitingForName = "太阳女神螺";
        this._pushState(false);
        await this._sleep(480);

        if (roundNum === 3) {
          // 第 3 回合剧本：确定性种间竞争压低玩家血线（-1.5）
          me.hp = clampHp(me.hp - 1.5);
          helc.hp = clampHp(helc.hp - 0.5);
          this._addLog(`🎲 太阳女神螺 为争夺微藻区向 你(昆明鱼) 发动【种间竞争】！对方凭硬壳占优（你 -1.5 → ${fmtHp(me.hp)}，太阳女神螺 -0.5）`, "dmg");
          this._emitAction(3, me.pid, "attack", "dice", "种间竞争 -1.5", null, "compete");
          this._pushState(false);
          await this._sleep(700);

          if (me.hp <= 0) {
            me.alive = false;
            me.deathRound = 3;
            this._pushState(false);
            this._showFailureScreen(this.level.copy.deathReasons.r3Competition, false);
            return false;
          }
        } else {
          // 常规吃菌藻 + 未受伤造贝壳
          helc.hp = clampHp(helc.hp + 1);
          if (roundNum === 1 || roundNum >= 4) helc.hasShell = true;
          this._addLog(`太阳女神螺 刮食 绿藻（血量 +1 → ${fmtHp(helc.hp)}${helc.hasShell ? "，并制造了贝壳" : ""}）`, "heal");
          this._emitAction(3, 6, "heal", "leaf", "摄食菌藻 +1", null, "prey");
          this._pushState(false);
          await this._sleep(460);
        }
      }

      // 三叶虫
      if (trilo.alive) {
        this.game.activePid = 4;
        this.game.waitingForName = "三叶虫";
        this._pushState(false);
        await this._sleep(460);
        trilo.hp = clampHp(trilo.hp + 1);
        this._addLog(`三叶虫 摄食 蓝细菌（血量 +1 → ${fmtHp(trilo.hp)}）`, "heal");
        this._emitAction(4, 8, "heal", "leaf", "摄食菌藻 +1", null, "prey");
        this._pushState(false);
        await this._sleep(440);
      }

      return true;
    },

    // ========================================================================
    // 第 4 回合核心：海底浊流 + 四选一生死题 + 点亮「脊索」高速闪避
    // ========================================================================
    async _runRound4Turbidity() {
      const anoma = this.game.players[1];
      const omni = this.game.players[2];
      const me = this.game.players[this.level.playerPid];

      // 触发泥流特效与震屏
      document.getElementById("sc-turbidity-backdrop")?.classList.remove("hidden");
      this._shakeBoard();
      safeSound("event");

      this.game.currentEvent = "海底浊流";
      this.game.currentEventDesc = "泥沙流冲击游泳生物（-2）；硬壳/外骨骼生物幸免；无甲脊索动物面临致命冲击！";
      this._emitBanner("event", "突发灾变 · 海底浊流", "泥沙滚滚倾泻而下", "奇虾/全齿虫 -2 · 贝壳/外骨骼幸免");

      if (anoma.alive) anoma.hp = clampHp(anoma.hp - 2);
      if (omni.alive) omni.hp = clampHp(omni.hp - 2);
      this._addLog("🌊 突发【海底浊流】！太阳女神螺（硬壳）与三叶虫（外骨骼）硬扛幸免；奇虾与全齿虫被泥流重创（-2 血）！", "dmg");
      this._pushState(false);
      await this._sleep(1050);

      // 弹出四选一生死抉择
      const choiceKey = await this._showTurbidityFourChoice();
      if (!this.active) return false;

      const choiceObj = this.level.copy.r4Choices.find(c => c.key === choiceKey);
      if (!choiceObj || choiceObj.outcome === "death") {
        // 选了 A / B / D → 直接死亡并记录演化日志
        me.hp = 0;
        me.alive = false;
        me.deathRound = 4;
        this._shakeBoard();
        safeSound("extinct");
        this._pushState(false);

        if (!this.ledger.cambrian_turbidity_deaths.includes(choiceKey)) {
          this.ledger.cambrian_turbidity_deaths.push(choiceKey);
          saveLedger(this.ledger);
        }

        this._showFailureScreen({
          kicker: `演化支系中断 · 海底浊流（选项 ${choiceKey}）`,
          title: choiceObj.deathTitle,
          body: choiceObj.deathBody
        }, true);
        return false;
      }

      // 选了 C（奋力游泳强硬对抗暗流）→ 点亮「脊索」等待玩家亲自点击！
      this.awaitingNotochordClick = true;
      this._updateCampaignBar();
      this._decorateBoard();
      safeSound("heal");

      await this._waitForNotochordClick();
      if (!this.active) return false;

      this.awaitingNotochordClick = false;
      this.runState.notochordAwakened = true;
      this.runState.notochordCooldown = 0;
      document.getElementById("sc-notochord-cta")?.classList.add("hidden");

      // 播放脊索高速摆尾闪避动画
      await this._playNotochordDashFx();
      document.getElementById("sc-turbidity-backdrop")?.classList.add("hidden");
      this._addLog("⚡ 你点亮【脊索】驱动肌节高速摆尾，成功冲出海底浊流，毫发无伤！", "heal");
      this._emitAction(me.pid, me.pid, "heal", "shield", "脊索高速闪避！", null, "migrate");
      this._pushState(false);

      await this._showNarrativeModal(this.level.copy.r4AfterDodge);
      return this.active;
    },

    _showTurbidityFourChoice() {
      return new Promise(resolve => {
        const intro = this.level.copy.r4TurbidityIntro;
        const choices = this.level.copy.r4Choices;
        const btnsHtml = choices.map(c => `
          <button type="button" class="sc-choice-btn" data-sc-choice="${c.key}">
            <span class="sc-choice-key">${c.key}</span>
            <div>
              <div class="text-[#fff8e7] font-bold">${escapeHtml(c.label)}</div>
              <div class="text-[11px] text-slate-300/80 mt-0.5">${escapeHtml(c.sub)}</div>
            </div>
          </button>
        `).join("");

        this._showCinemaHtml(`
          <div class="sc-cinema-stage" style="border-color: rgba(245, 158, 11, 0.55);">
            <div class="text-[11px] font-bold tracking-[0.14em] uppercase text-amber-300">${escapeHtml(intro.kicker)}</div>
            <h2 class="text-lg sm:text-xl font-bold text-[#fff3d6] font-serif-title mt-1">${escapeHtml(intro.title)}</h2>
            <p class="mt-2 text-xs sm:text-sm text-[#e6dec9] leading-relaxed whitespace-pre-line">${escapeHtml(intro.body)}</p>
            <div class="mt-4 flex flex-col gap-2.5">${btnsHtml}</div>
          </div>
        `);

        document.querySelectorAll("[data-sc-choice]").forEach(btn => {
          btn.addEventListener("click", () => {
            safeSound("click");
            const k = btn.dataset.scChoice;
            this._hideCinema();
            resolve(k);
          });
        });
      });
    },

    _waitForNotochordClick() {
      return new Promise(resolve => {
        this._notochordClickResolve = resolve;
        const info = this.level.copy.r4AwakenPrompt;
        const cta = document.getElementById("sc-notochord-cta");
        if (cta) {
          cta.innerHTML = `
            <div class="text-[11px] font-bold tracking-[0.14em] uppercase text-amber-300">${escapeHtml(info.kicker)}</div>
            <div class="text-base font-bold text-[#fffbeb] font-serif-title mt-1">${escapeHtml(info.title)}</div>
            <p class="text-xs text-[#e6dec9] mt-1.5 leading-relaxed whitespace-pre-line">${escapeHtml(info.body)}</p>
            <div class="mt-3 flex justify-center">
              <button type="button" id="sc-cta-notochord-btn" class="sc-trait-chip sc-trait-urgent px-5 py-2 text-xs sm:text-sm">
                <span>⚡</span><span>${escapeHtml(info.btnLabel)}</span>
              </button>
            </div>
          `;
          cta.classList.remove("hidden");
          document.getElementById("sc-cta-notochord-btn").onclick = () => this._onTraitIconClicked();
        }
      });
    },

    _onTraitIconClicked() {
      if (this.awaitingNotochordClick && this._notochordClickResolve) {
        safeSound("click");
        const fn = this._notochordClickResolve;
        this._notochordClickResolve = null;
        fn();
        return;
      }
      safeSound("click");
      const trait = this.runState.notochordUpgraded
        ? "【进化特征 · 原始脊椎】已由脊索进化升级，将继承至下一地质年代（奥陶纪/志留纪）。"
        : (this.runState.notochordAwakened
          ? `【进化特征 · 脊索急遁】被食肉动物捕食时可触发高速摆尾免伤（当前${this.runState.notochordCooldown > 0 ? `冷却剩 ${this.runState.notochordCooldown} 回合` : "已就绪"}）。`
          : "【进化特征 · 脊索】昆明鱼体内柔韧的弹性中轴，蕴藏着高速摆尾的潜能。");
      if (typeof showToast === "function") showToast(trait);
    },

    // ========================================================================
    // 玩家回合（完整复刻本体 opening → action 流程）
    // ========================================================================
    async _runPlayerTurn(roundNum) {
      const me = this.game.players[this.level.playerPid];
      if (!me.alive) return;

      this.game.activePid = me.pid;
      this.game.waitingForName = null;
      this.runState.playerActionsLeft = 3;
      this.runState.playerActedTypes = new Set();

      if (roundNum === 1) {
        this._setHint(this.level.copy.r1Hint);
      } else if (roundNum === 5) {
        this._setHint(this.level.copy.r5FreePlayBanner);
      } else {
        this._setHint(`第 ${roundNum}/${this.level.maxRounds} 回合：自由行动（菌藻血量 ∞，可随时摄食回血）`);
      }

      // 阶段 A：开局选项（繁殖 / 跳过进入主动操作）
      const canRepro = roundNum >= this.runState.playerReproCooldownUntil && !(roundNum === 2 && this.runState.r2NoRepro);
      if (canRepro) {
        const openVal = await this._waitPrompt({
          pid: me.pid,
          kind: "opening",
          title: `第 ${roundNum} 回合 · 昆明鱼（开局抉择）`,
          options: [
            { value: "reproduce", label: "繁殖 (+2血/下回合)", color: "emerald", tip: "放弃本回合其他主动操作，下回合最开始时血量 +2（冷却 2 回合）。" },
            { value: "skip", label: "进入主动操作", color: "default", tip: "不繁殖，进入本回合主动操作（捕食菌藻、种间竞争、互利共生等）。" }
          ]
        });
        if (!this.active) return;

        if (openVal === "reproduce") {
          this.runState.playerReproPendingRound = roundNum + 1;
          this.runState.playerReproCooldownUntil = roundNum + 2;
          if (roundNum === 1) this.runState.r1DidHealOrRepro = true;
          this._addLog(`你(昆明鱼) 选择了【繁殖】，下回合开始时血量 +2。`, "heal");
          this._emitAction(me.pid, me.pid, "heal", "egg", "繁殖 (下回合+2)", null, "reproduce");
          this.game.myPrompt = null;
          this._pushState(false);
          await this._sleep(500);
          return;
        }
      }

      // 阶段 B：最多 3 次主动操作（仅保留 捕食 / 种间竞争 / 互利共生 / 结束回合）
      while (this.active && me.alive && this.runState.playerActionsLeft > 0) {
        const algaeIds = [6, 7, 8];
        const herbNeighbors = [3, 4].filter(id => this.game.players[id].alive);
        const symTargets = roundNum >= 5
          ? [3, 4].filter(id => this.game.players[id].alive && me.facultativePartnerId == null && me.obligatePartnerId == null)
          : [3, 4];

        const options = [
          {
            type: "animal_prey",
            label: "捕食菌藻",
            tip: "摄食绿藻、红藻或蓝细菌，自身血量 +1；菌藻血量无穷大，永不减少。",
            color: "emerald",
            needsTarget: true,
            validTargets: algaeIds,
            enabled: !this.runState.playerActedTypes.has("animal_prey")
          },
          {
            type: "compete",
            label: "种间竞争",
            tip: "与太阳女神螺或三叶虫掷骰比大小：平局各 -1；大者 -0.5，小者 -1.5。",
            color: "danger",
            needsTarget: true,
            validTargets: herbNeighbors,
            enabled: herbNeighbors.length > 0 && !this.runState.playerActedTypes.has("compete")
          },
          {
            type: "symbiosis_facultative",
            label: "互利共生",
            tip: "尝试与同海域动物建立兼性互利共生（每回合各 +0.5 血；菌藻不可签专性共生）。",
            color: "purple",
            needsTarget: true,
            validTargets: symTargets,
            enabled: symTargets.length > 0 && me.facultativePartnerId == null && !this.runState.playerActedTypes.has("symbiosis")
          },
          {
            type: "end_turn",
            label: "结束本回合",
            tip: "结束当前回合，进入下一轮生态演化。",
            color: "dark",
            needsTarget: false,
            enabled: true
          }
        ];

        const res = await this._waitPrompt({
          pid: me.pid,
          kind: "action",
          title: `第 ${roundNum} 回合 · 你的回合（昆明鱼）`,
          actionsLeft: this.runState.playerActionsLeft,
          options
        });
        if (!this.active) return;

        const actType = res && typeof res === "object" ? (res.actionType || res.type) : res;
        const targetId = res && typeof res === "object" && res.targetId != null ? Number(res.targetId) : null;

        if (actType === "end_turn") {
          break;
        }

        if (actType === "animal_prey") {
          const target = this.game.players[targetId] || this.game.players[6];
          me.hp = clampHp(me.hp + 1);
          this.runState.playerActedTypes.add("animal_prey");
          this.runState.playerActionsLeft -= 1;
          if (roundNum === 1) this.runState.r1DidHealOrRepro = true;
          if (roundNum === 2) this.runState.r2AteAlgae = true;
          this._addLog(`你(昆明鱼) 捕食 ${target.name}（血量 +1 → ${fmtHp(me.hp)}；${target.name} 血量仍为 ∞）`, "heal");
          this._emitAction(me.pid, target.pid, "heal", "leaf", "摄食菌藻 +1", null, "prey");
          this._pushState(false);
          await this._sleep(420);
        } else if (actType === "compete") {
          const target = this.game.players[targetId];
          if (target && target.alive) {
            this.runState.playerActedTypes.add("compete");
            this.runState.playerActionsLeft -= 1;
            if (roundNum === 1) this.runState.r1DidCompete = true;
            // 第 1 回合若落入陷阱，偏劣势（硬壳/外骨骼优势），正常回合公平掷骰
            const myRoll = roundNum === 1 ? (Math.floor(Math.random() * 3) + 1) : (Math.floor(Math.random() * 6) + 1);
            const oppRoll = roundNum === 1 ? (Math.floor(Math.random() * 3) + 4) : (Math.floor(Math.random() * 6) + 1);
            if (myRoll === oppRoll) {
              me.hp = clampHp(me.hp - 1);
              target.hp = clampHp(target.hp - 1);
              this._addLog(`🎲 种间竞争平局（${myRoll} vs ${oppRoll}）：你与 ${target.name} 各 -1 血`, "dmg");
            } else if (myRoll > oppRoll) {
              me.hp = clampHp(me.hp - 0.5);
              target.hp = clampHp(target.hp - 1.5);
              this._addLog(`🎲 种间竞争占优（${myRoll} vs ${oppRoll}）：你 -0.5 → ${fmtHp(me.hp)}，${target.name} -1.5 → ${fmtHp(target.hp)}`, "dmg");
            } else {
              me.hp = clampHp(me.hp - 1.5);
              target.hp = clampHp(target.hp - 0.5);
              this._addLog(`🎲 种间竞争落败（${myRoll} vs ${oppRoll}）：你 -1.5 → ${fmtHp(me.hp)}，${target.name} -0.5 → ${fmtHp(target.hp)}`, "dmg");
            }
            this._emitAction(me.pid, target.pid, "attack", "dice", `种间竞争 ${myRoll}:${oppRoll}`, null, "compete");
            this._checkNpcWithdraw(target);
            this._pushState(false);
            await this._sleep(500);
            if (me.hp <= 0) {
              me.alive = false;
              me.deathRound = roundNum;
              this._pushState(false);
              this._showFailureScreen(this.level.copy.deathReasons.freePlay, false);
              return;
            }
          }
        } else if (actType === "symbiosis_facultative") {
          this.runState.playerActedTypes.add("symbiosis");
          if (roundNum < 5) {
            if (typeof showToast === "function") showToast(this.level.copy.earlySymbiosisRefuse);
            this._addLog(this.level.copy.earlySymbiosisRefuse, "info");
          } else {
            const target = this.game.players[targetId];
            if (target && target.alive) {
              me.facultativePartnerId = target.pid;
              target.facultativePartnerId = me.pid;
              this.runState.playerActionsLeft -= 1;
              this._addLog(`🤝 你与 ${target.name} 建立了【兼性互利共生】，此后每回合末各 +0.5 血！`, "heal");
              this._emitAction(me.pid, target.pid, "heal", "bond", "互利共生！", null, "symbiosis");
            }
          }
          this._pushState(false);
          await this._sleep(420);
        }
      }

      // 兼性互利共生回合末回血
      if (me.alive && me.facultativePartnerId != null) {
        const partner = this.game.players[me.facultativePartnerId];
        if (partner && partner.alive) {
          me.hp = clampHp(me.hp + 0.5);
          partner.hp = clampHp(partner.hp + 0.5);
          this._addLog(`🤝 兼性互利共生生效：你与 ${partner.name} 各 +0.5 血`, "heal");
        }
      }

      this.game.myPrompt = null;
      this._pushState(false);
    },

    // ---------- 似然竞争 ----------
    async _offerApparentCompetition() {
      const me = this.game.players[this.level.playerPid];
      const targets = [3, 4].filter(id => this.game.players[id].alive);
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
        t.hp = clampHp(t.hp - 1);
        this._addLog(`你发动【似然竞争】，${t.name} 血量 -1 → ${fmtHp(t.hp)}`, "dmg");
        this._emitAction(me.pid, t.pid, "attack", "wave", "似然竞争 -1", null, "apparent");
        this._checkNpcWithdraw(t);
        this._pushState(false);
        await this._sleep(450);
      }
    },

    _checkNpcWithdraw(p) {
      if (p && !p.isSelf && !p.isInfiniteHp && p.alive && p.hp <= 0) {
        this._markNpcWithdraw(p, "种群势能耗尽");
      }
    },

    _markNpcWithdraw(p, reason) {
      p.hp = 0;
      p.alive = false;
      p.deathRound = this.game.roundNum;
      this._addLog(`🌊 ${p.name} ${reason}，被迫撤离了本片浅海。`, "info");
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

    _showNarrativeModal({ kicker, title, body, btnText = "继续" }) {
      return new Promise(resolve => {
        this._showCinemaHtml(`
          <div class="sc-cinema-stage" style="max-width: 540px;">
            <div class="text-[11px] font-bold tracking-[0.14em] uppercase text-amber-300">${escapeHtml(kicker || "寒武纪剧情")}</div>
            <h2 class="text-lg font-bold text-[#fff5dd] font-serif-title mt-1">${escapeHtml(title)}</h2>
            <p class="mt-2.5 text-xs sm:text-sm text-[#e6dec9] leading-relaxed whitespace-pre-line">${escapeHtml(body)}</p>
            <div class="mt-5 flex justify-end">
              <button type="button" id="sc-narr-ok" class="sc-lobby-btn-primary px-5 py-2 rounded-xl text-sm font-bold">${escapeHtml(btnText)}</button>
            </div>
          </div>
        `);
        document.getElementById("sc-narr-ok").onclick = () => {
          safeSound("click");
          this._hideCinema();
          resolve();
        };
      });
    },

    // ========================================================================
    // 失败教育弹窗（支持快速跳过动画重开 & 第 4 回合浊流前重试）
    // ========================================================================
    _showFailureScreen(reason, allowR4Retry) {
      document.getElementById("sc-turbidity-backdrop")?.classList.add("hidden");
      document.getElementById("sc-notochord-cta")?.classList.add("hidden");
      safeSound("lose");

      const r4Btn = allowR4Retry && this.r4CheckpointGame
        ? `<button type="button" id="sc-fail-retry-r4" class="sc-lobby-btn-primary px-4 py-2 rounded-xl text-xs sm:text-sm font-bold">回到浊流前重试（第 4 回合）</button>`
        : "";

      this._showCinemaHtml(`
        <div class="sc-cinema-stage" style="max-width: 560px; border-color: rgba(244, 63, 94, 0.5);">
          <div class="text-[11px] font-bold tracking-[0.14em] uppercase text-rose-400">${escapeHtml(reason.kicker)}</div>
          <h2 class="text-lg sm:text-xl font-bold text-rose-100 font-serif-title mt-1">${escapeHtml(reason.title)}</h2>
          <p class="mt-2.5 text-xs sm:text-sm text-[#ecdde0] leading-relaxed whitespace-pre-line">${escapeHtml(reason.body)}</p>
          <div class="mt-3 p-2.5 rounded-lg bg-black/30 border border-white/10 text-[11px] text-slate-300">
            📜 演化日志已记录：第 ${this.ledger.cambrian_attempts} 次寒武纪试错
            ${this.ledger.cambrian_turbidity_deaths.length ? ` · 已解锁浊流奇葩死法 [${this.ledger.cambrian_turbidity_deaths.join("/")}]` : ""}
          </div>
          <div class="mt-5 flex items-center justify-end gap-2 flex-wrap">
            <button type="button" id="sc-fail-exit" class="px-3.5 py-2 rounded-xl bg-white/8 hover:bg-white/15 text-slate-200 text-xs font-semibold transition">返回大厅</button>
            <button type="button" id="sc-fail-restart" class="${allowR4Retry ? "px-3.5 py-2 rounded-xl bg-white/12 hover:bg-white/20 text-amber-100 text-xs font-bold" : "sc-lobby-btn-primary px-5 py-2 rounded-xl text-xs sm:text-sm font-bold"}">快速重开（跳过开场）</button>
            ${r4Btn}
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
        this.restartLevel(true);
      };
      const r4El = document.getElementById("sc-fail-retry-r4");
      if (r4El) {
        r4El.onclick = () => {
          safeSound("click");
          this._hideCinema();
          this.ledger.cambrian_attempts += 1;
          saveLedger(this.ledger);
          this.game = JSON.parse(JSON.stringify(this.r4CheckpointGame));
          this._pushState(true);
          this._runRound(4);
        };
      }
    },

    // ========================================================================
    // 通关结算动画：脊索 → 原始脊椎 + 演化日志 + 古生物科普
    // ========================================================================
    async _triggerVictory() {
      this.runState.notochordUpgraded = true;
      this.ledger.cambrian_cleared = true;
      if (!this.ledger.unlocked_traits.includes("原始脊椎")) {
        this.ledger.unlocked_traits.push("原始脊椎");
      }
      saveLedger(this.ledger);

      const me = this.game.players[this.level.playerPid];
      me.traits = [{ id: "primitive_spine", name: "原始脊椎", desc: "由脊索进化升级而来，将继承至下一地质年代。" }];
      this._addLog("🏆 寒武纪通关！进化特征【脊索】正式升级为【原始脊椎】！", "heal");
      this._pushState(false);
      safeSound("win");

      const v = this.level.copy.victory;
      const deathNote = this.ledger.cambrian_turbidity_deaths.includes("D")
        ? "你甚至在海底浊流里一度试图把泥沙当成自助餐，"
        : (this.ledger.cambrian_fell_for_competition_trap ? "尽管开局曾中过种间竞争的陷阱，" : "");

      this._showCinemaHtml(`
        <div class="sc-cinema-stage" style="border-color: rgba(251, 191, 36, 0.6);">
          <div class="text-[11px] font-bold tracking-[0.14em] uppercase text-amber-300">${escapeHtml(v.kicker)}</div>
          <h2 class="text-lg sm:text-xl font-bold text-[#fffbeb] font-serif-title mt-1">${escapeHtml(v.title)}</h2>
          <div class="sc-cinema-canvas-wrap mt-3" style="height: 165px;">
            <div class="sc-ocean-ray"></div><div class="sc-ocean-ray"></div>
            ${buildOceanBubblesHtml()}
            <div class="sc-fish-swim" style="width: 210px;">${buildFishSvg(true)}</div>
          </div>
          <div class="flex justify-center mb-3">
            <div class="sc-trait-unlock-card">
              <span class="text-base">⚡ ${escapeHtml(v.upgradeFrom)}</span>
              <span class="text-amber-300 font-black">➔</span>
              <span class="text-base font-black text-amber-200">🦴 ${escapeHtml(v.upgradeTo)}</span>
            </div>
          </div>
          <p class="text-xs sm:text-sm text-[#e6f1ee] leading-relaxed">${escapeHtml(v.upgradeNote)}</p>
          <div class="mt-3 p-3 rounded-xl bg-emerald-950/50 border border-emerald-400/35">
            <div class="text-xs font-bold text-emerald-300">${escapeHtml(v.scienceTitle)}</div>
            <p class="text-xs text-[#d6ebe2] mt-1 leading-relaxed">${escapeHtml(v.scienceBody)}</p>
          </div>
          <div class="mt-3 p-2.5 rounded-lg bg-black/30 border border-amber-400/25 text-[11px] text-amber-100/90">
            📜 <strong>你的寒武纪演化日志（已存档至结局科普彩蛋）：</strong>历经 ${this.ledger.cambrian_attempts} 次自然选择试错，${deathNote}这条 3 厘米的小鱼终于带着【原始脊椎】游向了奥陶纪的晨光。
          </div>
          <div class="mt-4 flex items-center justify-end gap-2 flex-wrap">
            <button type="button" id="sc-win-replay" class="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sky-100 text-xs font-semibold transition">重温寒武纪</button>
            <button type="button" id="sc-win-exit" class="sc-lobby-btn-primary px-5 py-2 rounded-xl text-sm font-bold">保存特征并返回大厅</button>
          </div>
        </div>
      `);

      document.getElementById("sc-win-replay").onclick = () => {
        safeSound("click");
        this._hideCinema();
        this.startCambrian(false);
      };
      document.getElementById("sc-win-exit").onclick = () => {
        safeSound("click");
        this.exit();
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
          if (v === Infinity || Number(v) >= 999) return "∞";
          return origFmtHp(v);
        };
        wrappedFmt.__scWrapped = true;
        global.fmtHp = wrappedFmt;
      }

      // 2.5 包装 window.renderIslandBoard，确保选择目标重绘棋盘时保留 ∞ 血条与进化特征栏
      if (typeof global.renderIslandBoard === "function" && !global.renderIslandBoard.__scWrapped) {
        const origRenderBoard = global.renderIslandBoard;
        const wrappedBoard = function (g) {
          const ret = origRenderBoard.call(this, g);
          if (StoryCampaign.isActive()) StoryCampaign._decorateBoard();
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

      // 4. 在大厅注入「单机剧情战役 · 寒武纪」入口横幅
      const tutBanner = document.querySelector(".lobby-tutorial-banner");
      if (tutBanner && !document.getElementById("sc-lobby-entry")) {
        const banner = document.createElement("div");
        banner.id = "sc-lobby-entry";
        banner.className = "sc-lobby-banner flex items-center justify-between gap-3 flex-wrap";
        const clearedBadge = this.ledger.cambrian_cleared
          ? `<span class="ml-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-400/20 text-amber-200 border border-amber-400/40">已获特征：原始脊椎</span>`
          : `<span class="ml-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-400/20 text-sky-200 border border-sky-400/40">免费试玩 · 第一章</span>`;
        banner.innerHTML = `
          <div class="relative z-10">
            <div class="text-[10px] font-bold tracking-[0.2em] uppercase text-sky-300/95">
              STORY CAMPAIGN · 单机演化剧情扩展包 ${clearedBadge}
            </div>
            <h3 class="text-sm sm:text-base font-bold text-[#fbf4e4] font-serif-title mt-0.5">寒武纪 → 第四纪：从昆明鱼到哺乳类的演化史诗</h3>
            <p class="text-xs text-[#b9d6dc] mt-0.5">第一关【寒武纪浅海】已开放：体验 3cm 昆明鱼、菌藻 ∞ 血、海底浊流抉择与「脊索 → 原始脊椎」蜕变</p>
          </div>
          <div class="relative z-10 flex items-center gap-2 shrink-0">
            <button id="btn-start-cambrian-story" type="button" class="sc-lobby-btn-primary px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm">
              开启寒武纪剧情
            </button>
          </div>
        `;
        tutBanner.insertAdjacentElement("beforebegin", banner);
        banner.querySelector("#btn-start-cambrian-story").addEventListener("click", () => {
          safeSound("click");
          StoryCampaign.startCambrian(false);
        });
      }

      // 5. 在顶栏导航注入快捷按钮
      const headerTut = document.getElementById("btn-header-tutorial");
      if (headerTut && !document.getElementById("btn-header-campaign")) {
        const btn = document.createElement("button");
        btn.id = "btn-header-campaign";
        btn.type = "button";
        btn.className = "text-xs px-3 py-1.5 rounded-lg border border-sky-400/50 bg-sky-950/75 hover:bg-sky-900/85 text-sky-200 font-semibold transition";
        btn.textContent = "剧情战役";
        btn.addEventListener("click", () => {
          safeSound("click");
          StoryCampaign.startCambrian(false);
        });
        headerTut.insertAdjacentElement("beforebegin", btn);
      }
    }
  };

  global.StoryCampaign = StoryCampaign;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => StoryCampaign.install());
  } else {
    StoryCampaign.install();
  }
})(window);
