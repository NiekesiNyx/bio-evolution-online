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
    ORD_LATERAL_LINE_CHANCE,
    loadLedger,
    saveLedger,
    defaultLedger,
    encodeGeneCode,
    decodeGeneCode,
    getTraitDisplayName,
    getTraitIcon,
    copyRunState,
    clampHp,
    safeSound,
    warmArt,
    art,
    ordArt,
    silArt,
    sceneArt,
    TRAIT_ICONS,
    CHAPTERS,
    NOTOCHORD_ICON,
    SPINE_ICON,
    ARMOR_ICON,
    JAW_ICON,
    LATERAL_LINE_ICON,
    FIN_ICON,
    buildFishArt,
    buildSceneHtml
  } = Shared;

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
    r9SymbiosisCheckpoint: null,
    silurianCheckpoints: {},
    ledger: loadLedger(),

    // 运行时追踪玩家关键行为
    runState: {
      r1DidCompete: false,
      r2DidCompete: false,
      earlyDidCompete: false,
      playerCompeteCount: 0,
      lastCompeteRound: -1,
      r1DidHealOrRepro: false,
      r2NoRepro: false,
      r2AteAlgae: false,
      playerReproPendingRound: -1,
      playerReproCooldownUntil: -1,
      carnReproPending: {},
      notochordAwakened: false,
      notochordLimitShown: false,
      notochordUpgraded: false,
      highHpStreak: 0,
      parasiteLockedPlayer: false,
      playerActionsLeft: 3,
      playerActedTypes: new Set(),
      r6AmbushArmed: false,
      r9SymbiosisResolved: false,
      nonCarnSymbiosisAttempts: 0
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

    isOrdovician() {
      return Boolean(this.level && this.level.id === "ordovician_2");
    },

    isSilurian() {
      return Boolean(this.level && this.level.id === "silurian_3");
    },

    _registerPortraits() {
      if (typeof SPECIES_ART_URL !== "undefined") {
        if (global.CAMBRIAN_PORTRAITS) Object.assign(SPECIES_ART_URL, global.CAMBRIAN_PORTRAITS);
        if (global.ORDOVICIAN_PORTRAITS) Object.assign(SPECIES_ART_URL, global.ORDOVICIAN_PORTRAITS);
        if (global.SILURIAN_PORTRAITS) Object.assign(SPECIES_ART_URL, global.SILURIAN_PORTRAITS);
      }
    },

    async _warmPortraits() {
      const game = this.game;
      const urls = Object.values(global.CAMBRIAN_PORTRAITS);
      for (let i = 0; i < urls.length && this.active && this.game === game; i += 3) {
        await Promise.all(urls.slice(i, i + 3).map(warmArt));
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

      return {
        campaignBoardKey: `${lvl.id}:${this.rev}`,
        roundNum: 1,
        phase: "action",
        activePid: 0,
        viewerPid: lvl.playerPid,
        currentEra: lvl.era,
        currentEraBuffs: lvl.id === "cambrian_1" ? ["三叶虫"] : [],
        currentPlague: null,
        currentEvent: lvl.id === "silurian_3" ? "志留纪有颌类辐射" : (lvl.id === "ordovician_2" ? "奥陶纪生物大辐射" : "寒武纪生命大爆发"),
        currentEventDesc: lvl.id === "silurian_3"
          ? "红皇后军备竞赛开启；生态位灭绝后会有更强新物种替补，K策略食肉每4回合繁殖一次"
          : (lvl.id === "ordovician_2"
            ? "浅海礁盘空前繁荣；房角石与五桨翼鲎主宰海洋，原始苔藓悄悄登陆"
            : "海洋生命爆发式演化；菌藻血量无穷大，不可灭绝"),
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
      const campaignTrack = this.level?.bgmTrack || (this.isSilurian() ? "silurian" : (this.isOrdovician() ? "ordovician" : "cambrian"));
      const snap = {
        code: "CAMPAIGN",
        campaignTrack,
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

        // 1b. 奥陶纪原始苔藓特殊血条（0 血假死不灭绝 → 第 8 回合暴涨 10000 血！）
        if (this.isOrdovician() && p.pid === 8) {
          if (this.runState.mossLanded) {
            if (card._parts.hpNumber) {
              card._parts.hpNumber.textContent = "10000 (陆地)";
              card._parts.hpNumber.className = "sc-moss-land-num";
            }
            if (card._parts.hpSlot) {
              card._parts.hpSlot.innerHTML = `<div class="sc-moss-land-track" title="原始苔藓已占领潮湿大陆，引发晚奥陶世大冰期！"></div>`;
            }
          } else if (this.runState.mossDormant) {
            if (card._parts.hpNumber) {
              card._parts.hpNumber.textContent = "0 (海域无踪)";
              card._parts.hpNumber.className = "sc-moss-dormant-num";
            }
            if (card._parts.hpSlot) {
              card._parts.hpSlot.innerHTML = `<div class="sc-moss-dormant-track" title="奇怪……它血量归零却没有灭绝"></div>`;
            }
          }
        }

        // 2. 替换非玩家离场文案（房角石灭绝明确显示“已灭绝”，其余显示“已撤离”）
        if (!p.alive && !p.isSelf) {
          const isExtinctBoss = this.isOrdovician() && p.pid === 1;
          if (card._parts.hpNumber) card._parts.hpNumber.textContent = isExtinctBoss ? "已灭绝" : "已撤离";
          if (card._parts.fossilSlot) {
            card._parts.fossilSlot.innerHTML = `<span class="fossil-stamp" aria-hidden="true">R${p.deathRound || this.game.roundNum} ${isExtinctBoss ? "灭绝" : "撤离"}</span>`;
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
          if (this.isSilurian()) {
            const names = (p.traits || []).map(t => t.name);
            const key = "sil:" + names.join("|");
            if (row.dataset.trait !== key) {
              row.dataset.trait = key;
              row.innerHTML = `
                <span class="sc-card-trait-label">进化特征</span>
                ${names.map(n => `<button type="button" class="sc-card-trait-pill" data-sc-trait="${escapeHtml(n)}">${TRAIT_ICONS[n] || ""}<span>${escapeHtml(n)}</span></button>`).join("")}
              `;
              row.querySelectorAll("[data-sc-trait]").forEach(btn => {
                btn.onclick = (e) => {
                  e.stopPropagation();
                  this._onTraitIconClicked(btn.dataset.scTrait);
                };
              });
            }
          } else if (this.isOrdovician()) {
            const key = this.runState.ordJawUnlocked ? "ord_jaw" : "ord_base";
            if (row.dataset.trait !== key) {
              row.dataset.trait = key;
              row.innerHTML = `
                <span class="sc-card-trait-label">进化特征</span>
                <span class="sc-card-trait-pill" title="继承自寒武纪，本关常驻">${SPINE_ICON}<span>原始脊椎</span></span>
                <button type="button" class="sc-card-trait-pill" data-sc-trait="armor">
                  ${ARMOR_ICON}<span>骨质甲胄</span>
                </button>
                <button type="button" class="sc-card-trait-pill" data-sc-trait="lateral_line" title="点击查看侧线说明">
                  ${LATERAL_LINE_ICON}<span>侧线</span>
                </button>
                ${this.runState.ordJawUnlocked ? `<span class="sc-card-trait-pill">${JAW_ICON}<span>初生颌</span></span>` : ""}
              `;
              row.querySelector("[data-sc-trait='armor']").onclick = (e) => {
                e.stopPropagation();
                this._onTraitIconClicked("armor");
              };
              row.querySelector("[data-sc-trait='lateral_line']").onclick = (e) => {
                e.stopPropagation();
                this._onTraitIconClicked("lateral_line");
              };
            }
            row.querySelector("[data-sc-trait='armor']")?.classList.toggle("sc-trait-urgent", this.awaitingNotochordClick);
          } else {
            const upgraded = this.runState.notochordUpgraded;
            const traitName = upgraded ? "原始脊椎" : "脊索";
            if (row.dataset.trait !== traitName) {
              row.dataset.trait = traitName;
              row.innerHTML = `
                <span class="sc-card-trait-label">进化特征</span>
                <button type="button" class="sc-card-trait-pill" data-sc-trait="notochord">
                  ${upgraded ? SPINE_ICON : NOTOCHORD_ICON}
                  <span>${traitName}</span>
                </button>
              `;
              row.querySelector("[data-sc-trait]").onclick = (e) => {
                e.stopPropagation();
                this._onTraitIconClicked();
              };
            }
            row.querySelector("[data-sc-trait]")?.classList.toggle("sc-trait-urgent", this.awaitingNotochordClick);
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
        el.setAttribute("aria-label", "寒武纪剧情");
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
      const goalEl = document.getElementById("sc-bar-goal");
      if (goalEl) {
        if (this.isSilurian()) {
          const kills = this.runState.silAmbushW2Species ? this.runState.silAmbushW2Species.size : 0;
          const rivalDone = this.runState.silRivalExhausted ? "✓" : "未完成";
          goalEl.textContent = `目标：淘汰食肉对手[${rivalDone}] + 潜行击穿超级食草[${kills}/2种]（R${this.game.roundNum}/${this.level.maxRounds}）`;
        } else {
          goalEl.textContent = this.isOrdovician()
            ? `目标：${this.level.goalShort}（第 ${this.game.roundNum}/${this.level.maxRounds} 回合）`
            : `目标：存活满 ${this.level.maxRounds} 回合（当前第 ${this.game.roundNum}/${this.level.maxRounds} 回合）`;
        }
      }

      const traitBtn = document.getElementById("sc-bar-trait-btn");
      const traitIcon = document.getElementById("sc-bar-trait-icon");
      const traitTxt = document.getElementById("sc-bar-trait-text");
      if (traitBtn && traitTxt) {
        if (this.isSilurian()) {
          const me = this.game.players[this.level.playerPid];
          const count = (me?.traits || []).length;
          const silIconKey = this.runState.silAmbushUnlocked ? "sil_ambush" : "sil_jaw";
          if (traitIcon && traitIcon.dataset.upgraded !== silIconKey) {
            traitIcon.dataset.upgraded = silIconKey;
            traitIcon.innerHTML = this.runState.silAmbushUnlocked ? FIN_ICON : JAW_ICON;
          }
          traitTxt.textContent = this.runState.silAmbushUnlocked
            ? `潜行已觉醒 · 进化特征(${count})`
            : `进化特征(${count}) · 点击查看`;
        } else if (this.isOrdovician()) {
          const iconKey = this.runState.ordJawUnlocked ? "ord_jaw" : "ord_armor";
          if (traitIcon && traitIcon.dataset.upgraded !== iconKey) {
            traitIcon.dataset.upgraded = iconKey;
            traitIcon.innerHTML = this.runState.ordJawUnlocked ? JAW_ICON : ARMOR_ICON;
          }
          if (this.awaitingNotochordClick) {
            traitTxt.textContent = "点击点亮：骨质甲胄硬抗！";
          } else if (this.runState.ordJawUnlocked) {
            traitTxt.textContent = "进化特征：初生颌已解锁";
          } else {
            traitTxt.textContent = "进化特征：骨质甲胄 · 侧线 · 原始脊椎";
          }
        } else {
          const upgraded = this.runState.notochordUpgraded;
          const iconKey = upgraded ? "cam_spine" : "cam_noto";
          if (traitIcon && traitIcon.dataset.upgraded !== iconKey) {
            traitIcon.dataset.upgraded = iconKey;
            traitIcon.innerHTML = upgraded ? SPINE_ICON : NOTOCHORD_ICON;
          }
          if (this.awaitingNotochordClick) {
            traitTxt.textContent = "点击启动：脊索闪避！";
          } else if (upgraded) {
            traitTxt.textContent = "进化特征：原始脊椎";
          } else {
            traitTxt.textContent = "进化特征：脊索";
          }
        }
        traitBtn.classList.toggle("sc-trait-urgent", this.awaitingNotochordClick);
        traitBtn.classList.remove("sc-trait-cooldown");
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

    _playNotochordDashFx() {
      return new Promise(resolve => {
        const fx = document.createElement("div");
        fx.className = "sc-dodge-fx-layer";
        fx.setAttribute("aria-hidden", "true");
        fx.innerHTML = `
          <img class="sc-event-art sc-event-silt" src="${art.turbidity}" alt="">
          <div class="sc-fx-flash sc-fx-flash-gold"></div>
          <div class="sc-fx-speedlines"></div>
          <div class="sc-fx-ring sc-fx-ring-1"></div>
          <div class="sc-fx-ring sc-fx-ring-2"></div>
          <div class="sc-dodge-fish-dash">${buildFishArt()}</div>
          <div class="sc-fx-caption">脊索爆发 · 撕裂浊流！</div>
        `;
        (document.getElementById("landscape-shell") || document.body).appendChild(fx);
        this._shakeBoard();
        safeSound("migrate");
        const id = setTimeout(() => {
          fx.remove();
          resolve();
        }, 1450);
        this.timers.push(id);
      });
    },

    _playArmorBlockFx() {
      return new Promise(resolve => {
        const imgUrl = (ordArt && ordArt.armorFx) || "/expansions/story-campaign/fx-ord-armor-plate.webp?v=1";
        const fx = document.createElement("div");
        fx.className = "sc-oil-fx-layer sc-oil-fx-armor";
        fx.setAttribute("aria-hidden", "true");
        fx.innerHTML = `
          <div class="sc-oil-fx-backdrop"></div>
          <div class="sc-oil-fx-frame">
            <img class="sc-oil-fx-img sc-oil-fx-zoom-impact" src="${imgUrl}" alt="" decoding="async">
            <div class="sc-oil-fx-glint sc-oil-fx-glint-bronze"></div>
            <div class="sc-oil-fx-vignette"></div>
          </div>
          <div class="sc-oil-fx-plaque">
            <div class="sc-oil-fx-kicker">EVOLUTIONARY TRAIT · DERMAL HEAD SHIELD</div>
            <div class="sc-oil-fx-title">骨质甲胄 · 硬抗啃咬</div>
            <div class="sc-oil-fx-sub">厚重骨质头盾稳稳抵住巨型房角石的角质喙冲击</div>
          </div>
        `;
        (document.getElementById("landscape-shell") || document.body).appendChild(fx);
        this._shakeBoard();
        safeSound("event");
        const id = setTimeout(() => {
          fx.remove();
          resolve();
        }, 2150);
        this.timers.push(id);
      });
    },

    _playIceAgeFx() {
      return new Promise(resolve => {
        const fx = document.createElement("div");
        fx.className = "sc-iceage-fx-layer";
        fx.setAttribute("aria-hidden", "true");
        fx.innerHTML = `
          <img class="sc-event-art sc-event-glacier" src="${ordArt.iceage}" alt="">
          <div class="sc-iceage-moss-pulse"></div>
          <div class="sc-iceage-frost-sweep"></div>
          <div class="sc-iceage-counter">原始苔藓 · 0 ➔ 10000</div>
          <div class="sc-fx-caption sc-fx-caption-ice">晚奥陶世大冰期降临</div>
        `;
        (document.getElementById("landscape-shell") || document.body).appendChild(fx);
        this._shakeBoard();
        safeSound("event");
        const id = setTimeout(() => {
          fx.remove();
          resolve();
        }, 2400);
        this.timers.push(id);
      });
    },

    _playLateralLineFx(carnName = "掠食者") {
      return new Promise(resolve => {
        const imgUrl = (ordArt && ordArt.lateralLineFx) || "/expansions/story-campaign/fx-ord-lateralline-plate.webp?v=1";
        const fx = document.createElement("div");
        fx.className = "sc-oil-fx-layer sc-oil-fx-lateralline";
        fx.setAttribute("aria-hidden", "true");
        fx.innerHTML = `
          <div class="sc-oil-fx-backdrop"></div>
          <div class="sc-oil-fx-frame">
            <img class="sc-oil-fx-img sc-oil-fx-zoom-glide" src="${imgUrl}" alt="" decoding="async">
            <div class="sc-oil-fx-glint sc-oil-fx-glint-aqua"></div>
            <div class="sc-oil-fx-vignette"></div>
          </div>
          <div class="sc-oil-fx-plaque">
            <div class="sc-oil-fx-kicker">EVOLUTIONARY TRAIT · LATERAL LINE SYSTEM</div>
            <div class="sc-oil-fx-title">侧线觉醒 · 洞察暗流震动</div>
            <div class="sc-oil-fx-sub">抢先感知 ${escapeHtml(carnName)} 掀起的细微水流压差 · 瞬间无伤脱身</div>
          </div>
        `;
        (document.getElementById("landscape-shell") || document.body).appendChild(fx);
        safeSound("heal");
        const id = setTimeout(() => {
          fx.remove();
          resolve();
        }, 2250);
        this.timers.push(id);
      });
    },


    restartLevel(skipIntro = true) {
      this._hideCardCallout();
      const chapter = CHAPTERS.find(c => c.level === this.level);
      if (chapter && typeof chapter.start === "function") {
        chapter.start(this, skipIntro);
        return;
      }
      if (this.isSilurian()) {
        this.startSilurian(skipIntro);
      } else if (this.isOrdovician()) {
        this.startOrdovician(skipIntro);
      } else {
        this.startCambrian(skipIntro);
      }
    },

    _resetRunState() {
      this.runState = {
        r1DidCompete: false,
        r2DidCompete: false,
        earlyDidCompete: false,
        playerCompeteCount: 0,
        lastCompeteRound: -1,
        r1DidHealOrRepro: false,
        r2NoRepro: false,
        r2AteAlgae: false,
        playerReproPendingRound: -1,
        playerReproCooldownUntil: -1,
        carnReproPending: {},
        notochordAwakened: false,
        notochordLimitShown: false,
        notochordUpgraded: false,
        highHpStreak: 0,
        parasiteLockedPlayer: false,
        playerActionsLeft: 3,
        playerActedTypes: new Set(),
        r6AmbushArmed: false,
        r9SymbiosisResolved: false,
        nonCarnSymbiosisAttempts: 0,
        // 奥陶纪专属运行时状态
        ordDefending: false,
        ordR2Defended: false,
        ordMissedR2Defense: false,
        ordCamerocerasRecoverThrough: -1,
        ordEarlyCompeted: false,
        mossDormant: false,
        mossLanded: false,
        iceAgeActive: false,
        lateralLineTriggeredOnce: false,
        ordJawUnlocked: false,
        ordCamerocerasExtinctShown: false
      };
    },

    exit() {
      this._clearTimers();
      this.active = false;
      document.body.classList.remove("sc-campaign-active", "sc-campaign-ordovician", "sc-iceage-active");
      this.awaitingNotochordClick = false;
      this.pendingResolver = null;
      this.silurianCheckpoints = {};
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
               ${this.isOrdovician() ? ARMOR_ICON : NOTOCHORD_ICON}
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
        warmArt(sceneArt[next.scene] || art.habitat);
        if (next.traitUnlock) warmArt(art.fish);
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
      const expectedTrack = this.level?.bgmTrack || (this.isSilurian() ? "silurian" : (this.isOrdovician() ? "ordovician" : "cambrian"));
      global.Sound?.setBgmTrack(expectedTrack, { fromGesture: true });
      if (this.isSilurian()) {
        this._addLog("=== 志留纪乐园 · 4.36 亿年前 · 扬子古海 ===", "round");
        this._addLog("你投胎为早期有颌鱼奇迹秀山鱼，首次以食肉动物身份加入红皇后军备竞赛！", "info");
        this._addLog("K 策略限制：食肉动物每 4 回合繁殖一次，食草动物每 2 回合繁殖一次。生物生命 ≤ 1.5 时会被场外新物种通过种间竞争取代。", "info");
        this._emitBanner("era", "志留纪乐园 · 扬子古海", "红皇后军备竞赛 · 生态位演替已激活", this.level.goalShort);
        this._pushState(true);
        this._runSilurianRound(1);
        return;
      }
      if (this.isOrdovician()) {
        this._addLog("=== 奥陶纪 · 4.6 亿年前 · 冈瓦纳浅海 ===", "round");
        this._addLog("你作为披甲无颌鱼【萨卡班甲鱼】登场，携带进化特征【原始脊椎】与【骨质甲胄】。", "info");
        this._addLog("浮游微藻与绿藻血量为无穷大（∞）；遭到食肉动物捕食时可触发被动【防御】。", "info");
        this._emitBanner("era", "奥陶纪 · 冈瓦纳浅海", "进化特征【骨质甲胄】+【原始脊椎】已载入", `目标：${this.level.goalShort}`);
        this._pushState(true);
        warmArt(ordArt.raid);
        warmArt(ordArt.iceage);
        this._runOrdovicianRound(1);
        return;
      }
      this._addLog("=== 寒武纪 · 5.18 亿年前 · 澄江浅海 ===", "round");
      this._addLog("你作为早期脊索动物【昆明鱼】诞生，初始携带进化特征【脊索】。", "info");
      this._addLog("绿藻、红藻与蓝细菌血量为无穷大（∞），永远无法被灭绝。", "info");
      this._emitBanner("era", "寒武纪 · 澄江浅海", "进化特征【脊索】已载入", "目标：存活满 10 个回合");
      this._pushState(true);
      warmArt(art.predators);
      warmArt(art.fossil);
      this._runRound(1);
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
        if (p.role !== "食肉动物" && p.role !== "食草动物") continue;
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

      // 第 5 回合起：玩家连续 2 回合高血量（≥ 4.5）触发寄生虫宿主转换
      if (!this.isOrdovician() && this.game.roundNum >= 5 && !this.runState.parasiteLockedPlayer && this.runState.highHpStreak >= 2 && me.alive) {
        this.runState.parasiteLockedPlayer = true;
        if (para.finalHostId != null && para.finalHostId !== me.pid && !para.intermediateHostIds.includes(para.finalHostId)) {
          para.intermediateHostIds.push(para.finalHostId);
        }
        para.finalHostId = me.pid;
        this.game.activePid = 0;
        this.game.waitingForName = para.name;
        this._addLog(this.level.copy.parasiteLockOn, "dmg");
        this._emitAction(0, me.pid, "special", "parasite", "宿主转换：锁定昆明鱼！", null, null, "host_switch");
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



    _onTraitIconClicked(traitKey = null) {
      if (this.isSilurian()) {
        const me = this.game?.players?.[this.level.playerPid];
        const traits = me?.traits || [];
        const picked = traitKey ? traits.find(t => t.name === traitKey) : null;
        const body = picked
          ? `【${picked.name}】\n\n${picked.desc}`
          : traits.map(t => `• 【${t.name}】：${t.desc}`).join("\n\n");
        this._showNarrativeModal({
          kicker: "志留纪 · 当前进化特征",
          title: picked ? `进化特征：${picked.name}` : `当前已携带 ${traits.length} 项进化特征`,
          body: body || "暂无进化特征。",
          btnText: "知道了"
        });
        return;
      }
      if (this.awaitingNotochordClick && this._notochordClickResolve && traitKey !== "lateral_line") {
        safeSound("click");
        const fn = this._notochordClickResolve;
        this._notochordClickResolve = null;
        fn();
        return;
      }
      safeSound("click");
      let trait = "";
      if (this.isOrdovician()) {
        if (traitKey === "lateral_line") {
          trait = "【进化特征 · 侧线】分布于萨卡班甲鱼头盾与体侧的感觉沟与神经孔（寒武纪昆明鱼尚不具备）。能在掠食者扑来时提前感知水流震动，有一定概率在防御前直接无伤逃脱！";
        } else if (this.runState.ordJawUnlocked) {
          trait = "【进化特征 · 初生颌】由鳃弓演化而来，将继承至下一地质年代（志留纪）。";
        } else {
          trait = "【进化特征 · 骨质甲胄 & 侧线】厚重骨质头盾助你在捕食中发动被动【防御】硬扛冲击；【侧线】可提前感知水流压差、有概率在交锋前无伤逃脱；同时常驻继承自寒武纪的【原始脊椎】。";
        }
      } else {
        trait = this.runState.notochordUpgraded
          ? "【进化特征 · 原始脊椎】已由脊索进化升级，将继承至下一地质年代（奥陶纪/志留纪）。"
          : "【进化特征 · 脊索】昆明鱼体内柔韧的弹性中轴，浊流中可爆发高速摆尾，并在后续回合缓冲潜行伏击冲击（通关后将进化为【原始脊椎】）。";
      }
      if (typeof showToast === "function") showToast(trait);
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
      if (this.isOrdovician() && !skipRelease && (p.role === "食草动物" || p.role === "食肉动物")) {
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

      const canRetryR4 = (retryMode === true || retryMode === "r4") && Boolean(this.r4CheckpointGame);
      const canRetryR9 = retryMode === "r9_symbiosis" && Boolean(this.r9SymbiosisCheckpoint);
      const silFailureKey = (retryMode && typeof retryMode === "object" && retryMode.silFailureKey) ? retryMode.silFailureKey : null;
      const silRetryHtml = (this.isSilurian() && retryMode !== "reincarnation" && typeof this._getSilurianRetryButtonsHtml === "function")
        ? this._getSilurianRetryButtonsHtml(silFailureKey)
        : "";
      const hasRetry = canRetryR4 || canRetryR9 || Boolean(silRetryHtml);

      const retryBtn = canRetryR4
        ? `<button type="button" id="sc-fail-retry-r4" class="sc-lobby-btn-primary px-4 py-2 rounded-xl text-xs sm:text-sm font-bold">${this.isOrdovician() ? "回到危机前重试（第 4 回合）" : "回到浊流前重试（第 4 回合）"}</button>`
        : (canRetryR9
          ? `<button type="button" id="sc-fail-retry-r9" class="sc-lobby-btn-primary px-4 py-2 rounded-xl text-xs sm:text-sm font-bold">回到第 9 回合重新选择</button>`
          : silRetryHtml);

      this._showCinemaHtml(`
        <div class="sc-cinema-stage">
          ${buildSceneHtml(this.isSilurian() ? "sil_fossil" : (this.isOrdovician() ? "ord_fossil" : "fossil"))}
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
              ${this.isSilurian()
                ? `📜 演化日志已记录：第 ${this.ledger.silurian_attempts} 次志留纪试错${this.ledger.silurian_reincarnation_deaths.length ? ` · 已收录投胎错误选项 [${this.ledger.silurian_reincarnation_deaths.join("/")}]` : ""}`
                : (this.isOrdovician()
                  ? `📜 演化日志已记录：第 ${this.ledger.ordovician_attempts} 次奥陶纪试错${this.ledger.ordovician_raid_deaths.length ? ` · 已解锁礁盘危机错误选项 [${this.ledger.ordovician_raid_deaths.join("/")}]` : ""}`
                  : `📜 演化日志已记录：第 ${this.ledger.cambrian_attempts} 次寒武纪试错${this.ledger.cambrian_turbidity_deaths.length ? ` · 已解锁浊流奇葩死法 [${this.ledger.cambrian_turbidity_deaths.join("/")}]` : ""}`)}
            </div>
          </div>
          <div class="sc-cinema-footer flex items-center justify-end gap-2 flex-wrap">
            <button type="button" id="sc-fail-exit" class="px-3.5 py-2 rounded-xl bg-white/8 hover:bg-white/15 text-slate-200 text-xs font-semibold transition">返回大厅</button>
            <button type="button" id="sc-fail-restart" class="${hasRetry ? "px-3.5 py-2 rounded-xl bg-white/12 hover:bg-white/20 text-amber-100 text-xs font-bold" : "sc-lobby-btn-primary px-5 py-2 rounded-xl text-xs sm:text-sm font-bold"}">${retryMode === "reincarnation" ? "重新投胎" : "快速重开（跳过开场）"}</button>
            ${retryBtn}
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
        if (retryMode === "reincarnation" && this.isSilurian()) {
          this._runSilurianReincarnation();
          return;
        }
        this.restartLevel(true);
      };
      const r4El = document.getElementById("sc-fail-retry-r4");
      if (r4El) {
        r4El.onclick = () => {
          safeSound("click");
          this._hideCinema();
          if (this.isOrdovician()) {
            this.ledger.ordovician_attempts += 1;
            saveLedger(this.ledger);
            this.game = JSON.parse(JSON.stringify(this.r4CheckpointGame));
            this.runState = copyRunState(this.r4CheckpointRunState);
            this._pushState(true);
            this._runOrdovicianRound(4, true);
          } else {
            this.ledger.cambrian_attempts += 1;
            saveLedger(this.ledger);
            this.game = JSON.parse(JSON.stringify(this.r4CheckpointGame));
            this._pushState(true);
            this._runRound(4, true);
          }
        };
      }
      document.querySelectorAll("[data-sil-cp]").forEach(btn => {
        btn.onclick = () => {
          safeSound("click");
          this._hideCinema();
          if (typeof this._resumeSilurianCheckpoint === "function") {
            this._resumeSilurianCheckpoint(btn.dataset.silCp);
          }
        };
      });
      const r9El = document.getElementById("sc-fail-retry-r9");
      if (r9El) {
        r9El.onclick = () => {
          safeSound("click");
          this._hideCinema();
          this.ledger.cambrian_attempts += 1;
          saveLedger(this.ledger);
          const cp = this.r9SymbiosisCheckpoint;
          this.game = JSON.parse(JSON.stringify(cp.game));
          this.runState = copyRunState(cp.runState);
          this._pushState(true);
          this._runRound(9, "r9_symbiosis");
        };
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

      const portraitUrl = (global.SILURIAN_PORTRAITS && global.SILURIAN_PORTRAITS[nextSpec.species]) || "";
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
      const opening = document.getElementById("btn-start-cambrian-story");
      const warmOpening = () => warmArt(art.birth);
      opening?.addEventListener("pointerenter", warmOpening, { once: true });
      opening?.addEventListener("focus", warmOpening, { once: true });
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

      const headerTut = document.getElementById("btn-header-tutorial");
      if (headerTut && !document.getElementById("btn-header-campaign")) {
        const btn = document.createElement("button");
        btn.id = "btn-header-campaign";
        btn.type = "button";
        btn.className = "text-xs px-3 py-1.5 rounded-lg border border-[#c9a66b]/45 bg-[#c9a66b]/15 hover:bg-[#c9a66b]/25 text-[#f5e3be] font-semibold transition";
        btn.textContent = "单机剧情模式";
        btn.addEventListener("click", () => {
          const title = document.getElementById("sc-lobby-title");
          title?.scrollIntoView({ block: "start" });
          title?.focus({ preventScroll: true });
        });
        headerTut.insertAdjacentElement("beforebegin", btn);
        btn.classList.toggle("hidden", document.getElementById("view-lobby")?.classList.contains("hidden"));
      }
    }
  };


  global.StoryCampaign = StoryCampaign;
})(window);
