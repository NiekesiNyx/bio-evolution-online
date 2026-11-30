// ============================================================================
// 《竞生岛》新手导引系统（4 大板块 全假随机确定性教学引擎）
// 1. 阵营教学（9人局残局，体验全部4种胜利结算）
// 2. 技能教学（面对面实战，无地质环境，4阵营各1局 + 哺乳类增伤伏笔）
// 3. 物种天赋与开局随机属性（代表性天赋实操 + 悬停提示 + 5组互斥属性全览）
// 4. 地质年代、地质事件与瘟疫（苔藓体验年代/冰河期/西伯利亚火山/瘟疫 → 停留在《规则速查》）
// ============================================================================

(function () {
  "use strict";

  const TUT_SPECIES_TALENT = {
    "苔藓": "免疫除西伯利亚火山外地质伤害；有其他植物时每回合-0.5；火山血量降至25%向上取整",
    "蕨类植物": "志留/泥盆/石炭纪+1；免疫植物瘟疫",
    "裸子植物": "二叠/三叠纪+1；免疫休伦冰河期与卡尼期洪积",
    "被子植物": "种间竞争伤害翻倍；被捕食25%免伤；瘟疫伤害翻倍",
    "软体动物": "奥陶纪+1；本回合未受伤则造贝壳抵御下回合一次伤害（无法抵御潜行伏击，贝壳保留）",
    "环节动物": "志留纪+1；被无脊椎动物捕食50%免伤（被潜行伏击时不触发）",
    "节肢动物": "寒武纪+1；免疫所有地质事件伤害",
    "两栖类": "泥盆纪+1；捕食无脊椎动物伤害+1",
    "爬行类": "二叠纪+1；濒死(≤2)可孵化羊膜卵+3血(限1次)",
    "鸟类": "侏罗纪+1；被捕食50%飞行免伤（被潜行伏击时不触发）",
    "哺乳类": "白垩纪+1；捕食脊椎动物伤害+1",
    "寄生虫": "每3回合可宿主转换；终宿主+0.5/-0.5，中间宿主+0.5/-1；全部宿主死则淘汰"
  };

  const TUT_SPECIES_EMOJI = {
    "苔藓": "🪴", "蕨类植物": "🌿", "裸子植物": "🌲", "被子植物": "🌸",
    "软体动物": "🐚", "环节动物": "🪱", "节肢动物": "🦀",
    "两栖类": "🐸", "爬行类": "🦎", "鸟类": "🦅", "哺乳类": "🐺",
    "寄生虫": "🦠"
  };

  const TUT_ERA_BUFFS = {
    "奥陶纪": ["软体动物"],
    "志留纪": ["蕨类植物", "环节动物"],
    "泥盆纪": ["蕨类植物", "两栖类"],
    "石炭纪": ["蕨类植物"],
    "二叠纪": ["裸子植物", "爬行类"],
    "三叠纪": ["裸子植物"],
    "侏罗纪": ["鸟类"],
    "白垩纪": ["哺乳类"],
    "寒武纪": ["节肢动物"]
  };

  const TUT_EVENT_DESC = {
    "休伦冰河期": "无耐寒 -1；耐热 -1.5；耐寒免疫（裸子植物免疫）",
    "西伯利亚火山大爆发": "所有食肉动物 -1；苔藓血量降至原有的25%(向上取整)",
    "寒武纪生命大爆发": "所有存活生物血量 +2",
    "白垩纪末大灭绝": "除哺乳类外所有生物血量 -1",
    "早三叠世生物复苏事件": "r策略 +1.5；K策略不变；无此组属性 +0.5",
    "大奥陶纪生物辐射事件": "K策略 +1.5；r策略不变；无此组属性 +0.5",
    "石炭纪雨林崩溃事件": "喜干免疫；无喜干/喜湿 -1；喜湿 -1.5"
  };

  const MODULE_META = [
    { id: 0, tier: "basic", short: "基础一 阵营", full: "基础一：操作方式、阵营组成与四种胜利" },
    { id: 1, tier: "basic", short: "基础二 技能", full: "基础二：核心技能 1v1 实战教学" },
    { id: 2, tier: "basic", short: "基础三 天赋", full: "基础三：代表性物种天赋与开局属性（含r/K策略）" },
    { id: 3, tier: "basic", short: "基础四 环境", full: "基础四：地质年代、地质事件与瘟疫" },
    { id: 4, tier: "advanced", short: "进阶一 防线与清洁", full: "进阶一：植物习得防线与自我清洁（毒素/食肉者/清洁）" },
    { id: 5, tier: "advanced", short: "进阶二 寄生与反制", full: "进阶二：寄生与反制实战（免疫防御/驱虫剂/寄生特化/宿主继任）" },
    { id: 6, tier: "advanced", short: "进阶三 共生与似然", full: "进阶三：兼性/专性互利共生与似然竞争" },
    { id: 7, tier: "advanced", short: "进阶四 残局研判", full: "进阶四：9人生态残局多回合协同实战剧本" }
  ];

  function makePlayer(cfg) {
    const sp = cfg.species;
    const role = cfg.role;
    const tg = cfg.taxonomicGroup || (
      role === "植物" ? "植物"
        : role === "寄生虫" ? "寄生虫"
          : (["软体动物", "环节动物", "节肢动物"].includes(sp) ? "无脊椎动物" : "脊椎动物")
    );
    return {
      pid: cfg.pid,
      name: cfg.name || (cfg.isSelf ? "你" : `教学AI-${cfg.pid + 1}`),
      isHuman: Boolean(cfg.isSelf),
      aiTakeover: false,
      online: true,
      isSelf: Boolean(cfg.isSelf),
      species: sp,
      emoji: TUT_SPECIES_EMOJI[sp] || "🧬",
      talent: TUT_SPECIES_TALENT[sp] || "",
      role,
      taxonomicGroup: tg,
      hp: cfg.hp !== undefined ? cfg.hp : 4,
      alive: cfg.alive !== undefined ? cfg.alive : true,
      deathRound: cfg.deathRound || null,
      attributes: cfg.attributes ? [...cfg.attributes] : (role === "食肉动物" ? ["耐寒", "K策略"] : role === "食草动物" ? ["喜湿", "r策略"] : ["耐寒", "喜湿"]),
      hasPhotosynthesis: role === "植物" && cfg.facultativePartnerId == null && cfg.obligatePartnerId == null,
      attrsHidden: cfg.attrsHidden !== undefined ? cfg.attrsHidden : !cfg.isSelf,
      hasShell: Boolean(cfg.hasShell),
      amnioticEggUsed: Boolean(cfg.amnioticEggUsed),
      facultativePartnerId: cfg.facultativePartnerId ?? null,
      obligatePartnerId: cfg.obligatePartnerId ?? null,
      rootExpansionUnlocked: Boolean(cfg.rootExpansionUnlocked),
      learnedToxins: cfg.learnedToxins ? [...cfg.learnedToxins] : [],
      learnedRepellentCount: cfg.learnedRepellentCount || 0,
      learnedImmuneCount: cfg.learnedImmuneCount || 0,
      selfCleanImmuneRound: cfg.selfCleanImmuneRound || -1,
      migrateImmuneUntilRound: cfg.migrateImmuneUntilRound || -1,
      psychWarUnlockByPredator: cfg.psychWarUnlockByPredator ? { ...cfg.psychWarUnlockByPredator } : {},
      stealthAmbushTargetId: cfg.stealthAmbushTargetId ?? null,
      stealthAmbushRound: cfg.stealthAmbushRound ?? null,
      finalHostId: cfg.finalHostId ?? null,
      intermediateHostIds: cfg.intermediateHostIds ? [...cfg.intermediateHostIds] : [],
      myInteractions: cfg.myInteractions ? [...cfg.myInteractions] : []
    };
  }

  function makeBaseGame(opts) {
    return {
      roundNum: opts.roundNum || 1,
      phase: "action",
      activePid: opts.activePid ?? 0,
      viewerPid: opts.viewerPid ?? 0,
      currentEra: opts.currentEra || "",
      currentEraBuffs: opts.currentEra ? (TUT_ERA_BUFFS[opts.currentEra] || []) : [],
      currentPlague: opts.currentPlague || null,
      currentEvent: opts.currentEvent || "",
      currentEventDesc: opts.currentEvent ? (TUT_EVENT_DESC[opts.currentEvent] || "") : "",
      carnivoreCollapseRound: opts.carnivoreCollapseRound ?? null,
      herbivoreCollapseRound: opts.herbivoreCollapseRound ?? null,
      plantProsperityDisabled: Boolean(opts.plantProsperityDisabled),
      prosperityMinStreak: opts.prosperityMinStreak || 0,
      winType: null,
      winnerIds: [],
      players: opts.players || [],
      logs: opts.logs || [],
      lastAction: null,
      envBanner: null,
      myPrompt: null,
      waitingForName: null,
      allHumansEliminated: false,
      speedupAnnouncedAt: null,
      aiSpeed: 1400
    };
  }

  const Tutorial = {
    active: false,
    moduleIdx: 0,
    rev: 1000,
    promptSeq: 1,
    logSeq: 1,
    actionSeq: 1,
    bannerSeq: 1,
    game: null,
    expected: null,      // { kind, value/actionType, targetId, hintText, rulesOnly, onMatch }
    modalCallback: null,
    waitingForRulesClick: false,
    pendingCampaignGuideAfterRules: false,
    timers: [],

    isActive() {
      return this.active;
    },

    _clearTimers() {
      while (this.timers.length) clearTimeout(this.timers.pop());
    },

    _later(fn, ms) {
      const id = setTimeout(() => {
        if (!this.active) return;
        fn();
      }, ms);
      this.timers.push(id);
      return id;
    },

    _addLog(text, tone = "normal") {
      if (!this.game) return;
      this.game.logs.push({ id: this.logSeq++, round: this.game.roundNum, text, tone });
    },

    _emitAction(actorPid, targetPid, kind, symbol, label, dice = null, soundSkill = null) {
      if (!this.game) return;
      this.game.lastAction = {
        id: this.actionSeq++,
        actorPid,
        targetPid,
        kind,
        symbol,
        label,
        dice,
        soundSkill,
        ts: Date.now()
      };
    },

    _emitBanner(kind, title, subtitle, affectedText, extra = {}) {
      if (!this.game) return;
      this.game.envBanner = {
        id: this.bannerSeq++,
        round: this.game.roundNum,
        kind,
        title,
        subtitle,
        affectedText,
        ts: Date.now(),
        ...extra
      };
    },

    _pushState(resetBoardTrackers = false) {
      if (!this.active || !this.game) return;
      if (resetBoardTrackers) {
        lastRenderedLogId = 0;
        lastActionAnimId = 0;
        lastEnvBannerId = 0;
        prevHpByPid = {};
        controlsStamp = null;
        pendingTargetPick = null;
        document.getElementById("panel-log").innerHTML = "";
        document.getElementById("target-prompt")?.classList.add("hidden");
        document.getElementById("modal-overlay")?.classList.add("hidden");
      }
      this.rev += 1;
      const snap = {
        code: "TUTORIAL",
        rev: this.rev,
        status: "playing",
        aiSpeed: 1400,
        isHost: true,
        myTokenValid: true,
        myMemberId: 1,
        myName: "新手探险者",
        members: [{ id: 1, index: 0, name: "新手探险者", isHost: true, isSelf: true, online: true }],
        chats: [],
        game: JSON.parse(JSON.stringify(this.game))
      };
      roomCode = "TUTORIAL";
      myToken = "TUTORIAL_TOKEN";
      onStateSnapshot(snap);
      document.getElementById("header-room-badge").textContent = "房间: 新手教学";
      const connBadge = document.getElementById("header-conn-badge");
      if (connBadge) {
        connBadge.classList.remove("hidden");
        connBadge.textContent = "● 教学模式";
        connBadge.className = "text-[11px] font-medium px-2 py-0.5 rounded-full bg-amber-950/90 text-[#f5d99a] border border-[#c9a66b]/45";
      }
      this.syncHighlights();
    },

    _updateBar(stepTitle) {
      const bar = document.getElementById("tutorial-bar");
      if (!bar) return;
      bar.classList.toggle("hidden", !this.active);
      if (!this.active) return;
      const meta = MODULE_META[this.moduleIdx] || MODULE_META[0];
      const titleEl = document.getElementById("tutorial-bar-title");
      if (titleEl) titleEl.textContent = stepTitle ? `${meta.full} ${stepTitle}` : meta.full;
      bar.querySelectorAll("[data-tut-jump]").forEach(btn => {
        const idx = Number(btn.dataset.tutJump);
        const isCur = idx === this.moduleIdx;
        btn.className = isCur
          ? "tut-jump-btn px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#c9a66b] text-[#0f1614] transition"
          : "tut-jump-btn px-2 py-0.5 rounded-md text-[10px] font-medium bg-white/8 hover:bg-white/15 text-[#dcd2be] border border-[#c9a66b]/25 transition";
      });
    },

    _showStepHint(text) {
      const box = document.getElementById("tutorial-step-hint");
      const txt = document.getElementById("tutorial-step-hint-text");
      if (!box || !txt) return;
      if (!text) {
        box.classList.add("hidden");
        return;
      }
      txt.textContent = text;
      box.classList.remove("hidden");
      if (typeof setActionPanelCollapsed === "function" && typeof actionPanelCollapsed !== "undefined" && actionPanelCollapsed) {
        setActionPanelCollapsed(false, false);
      }
    },

    _showModal({ kicker, title, body, bio, bullets, attrTable, btnText = "继续", secondaryText = null, docked = false, onConfirm, onSecondary }) {
      const overlay = document.getElementById("tutorial-modal-overlay");
      if (!overlay) return;
      overlay.classList.toggle("tut-docked", Boolean(docked));
      overlay.classList.remove("tut-peek");
      document.getElementById("tutorial-modal-kicker").textContent = kicker || MODULE_META[this.moduleIdx].full;
      document.getElementById("tutorial-modal-title").textContent = title || "";
      document.getElementById("tutorial-modal-body").textContent = body || "";

      const bulletsEl = document.getElementById("tutorial-modal-bullets");
      if (bullets && bullets.length) {
        bulletsEl.innerHTML = bullets.map(b => `<li>${escapeHtml(b)}</li>`).join("");
        bulletsEl.classList.remove("hidden");
      } else {
        bulletsEl.innerHTML = "";
        bulletsEl.classList.add("hidden");
      }

      const attrEl = document.getElementById("tutorial-modal-attrs");
      if (attrTable && attrTable.length) {
        attrEl.innerHTML = attrTable.map(row => `
          <div class="p-2 rounded-lg bg-black/30 border border-[#c9a66b]/25">
            <div class="font-bold text-[#f4d48c] text-xs">${escapeHtml(row.pair)}</div>
            <div class="text-[11px] text-[#cfd9d4] mt-0.5 leading-snug">${escapeHtml(row.desc)}</div>
          </div>
        `).join("");
        attrEl.classList.remove("hidden");
      } else {
        attrEl.innerHTML = "";
        attrEl.classList.add("hidden");
      }

      const bioBox = document.getElementById("tutorial-modal-bio");
      const bioText = document.getElementById("tutorial-modal-bio-text");
      if (bio) {
        bioText.textContent = bio;
        bioBox.classList.remove("hidden");
      } else {
        bioBox.classList.add("hidden");
      }

      const actionsEl = document.getElementById("tutorial-modal-actions");
      actionsEl.innerHTML = "";
      if (docked) {
        const peekBtn = document.createElement("button");
        peekBtn.type = "button";
        peekBtn.className = "px-3 py-1.5 rounded-xl border border-[#c9a66b]/40 bg-white/8 hover:bg-white/15 text-[#f0cf8b] text-xs font-medium transition mr-auto";
        peekBtn.textContent = "收起看全场";
        peekBtn.addEventListener("click", () => {
          const peeking = overlay.classList.toggle("tut-peek");
          peekBtn.textContent = peeking ? "展开讲解" : "收起看全场";
        });
        actionsEl.appendChild(peekBtn);
      }
      if (secondaryText) {
        const sb = document.createElement("button");
        sb.type = "button";
        sb.className = "px-4 py-2 rounded-xl border border-white/20 bg-white/5 hover:bg-white/15 text-[#e8dec9] text-xs sm:text-sm font-medium transition";
        sb.textContent = secondaryText;
        sb.addEventListener("click", () => {
          Sound.play("click");
          overlay.classList.add("hidden");
          if (onSecondary) onSecondary();
        });
        actionsEl.appendChild(sb);
      }

      const pb = document.createElement("button");
      pb.type = "button";
      pb.id = "tutorial-modal-confirm-btn";
      pb.className = "px-5 py-2 rounded-xl bg-gradient-to-r from-[#d8b473] to-[#a98142] hover:from-[#e6c485] hover:to-[#bc9250] text-[#141008] text-xs sm:text-sm font-bold shadow-md transition";
      pb.textContent = btnText;
      pb.addEventListener("click", () => {
        Sound.play("click");
        overlay.classList.add("hidden");
        if (onConfirm) onConfirm();
      });
      actionsEl.appendChild(pb);

      overlay.classList.remove("hidden");
    },

    _clearSpotlights() {
      if (typeof this._setZoneSpotlight === "function") this._setZoneSpotlight(null);
      document.querySelectorAll(".tutorial-spotlight").forEach(el => el.classList.remove("tutorial-spotlight"));
    },

    syncHighlights() {
      this._clearSpotlights();
      if (!this.active || !this.expected) return;

      if (this.expected.rulesOnly) {
        const rb = document.getElementById("btn-rules");
        if (rb) rb.classList.add("tutorial-spotlight");
        return;
      }

      // 若正在等待点选卡牌目标，高亮对应的物种卡牌
      if (pendingTargetPick && this.expected.targetId !== undefined && this.expected.targetId !== null) {
        const card = document.querySelector(`.species-card[data-pid="${this.expected.targetId}"]`);
        if (card) card.classList.add("tutorial-spotlight");
        return;
      }

      if (this.expected.kind === "modal") {
        const btn = document.querySelector(`#modal-actions button[data-tut-value="${this.expected.value}"]`);
        if (btn) btn.classList.add("tutorial-spotlight");
      } else if (this.expected.kind === "opening") {
        const btn = document.querySelector(`#action-buttons button[data-tut-value="${this.expected.value}"]`);
        if (btn) btn.classList.add("tutorial-spotlight");
      } else if (this.expected.kind === "action") {
        const btn = document.querySelector(`#action-buttons button[data-tut-action="${this.expected.actionType}"]`);
        if (btn) btn.classList.add("tutorial-spotlight");
      }
    },

    start(startModule = 0) {
      try { localStorage.setItem("jingshengdao_has_played_v1", "1"); } catch (e) {}
      if (window.StoryCampaign?.isActive()) window.StoryCampaign.exit();
      Sound.init();
      Sound.play("click");
      disconnectStream();
      this._clearTimers();
      this.active = true;
      document.body?.classList?.add("is-tutorial-mode");
      this.waitingForRulesClick = false;
      this.expected = null;
      this.moduleIdx = startModule;
      hideGameIntroTip();
      document.getElementById("rules-overlay")?.classList.add("hidden");
      this._updateBar("");
      this.runModule(startModule);
    },

    exit(silent = false) {
      if (!this.active) return;
      this._clearTimers();
      this._clearSpotlights();
      this.active = false;
      document.body?.classList?.remove("is-tutorial-mode");
      this.expected = null;
      this.waitingForRulesClick = false;
      this.foldPracticeActive = false;
      this.game = null;
      document.getElementById("tutorial-bar")?.classList.add("hidden");
      document.getElementById("tutorial-step-hint")?.classList.add("hidden");
      document.getElementById("tutorial-fold-banner")?.classList.add("hidden");
      document.getElementById("tutorial-modal-overlay")?.classList.add("hidden");
      document.getElementById("modal-overlay")?.classList.add("hidden");
      if (!silent) {
        roomCode = null;
        myToken = null;
        state = null;
        lastStateRev = 0;
        pendingTargetPick = null;
        document.getElementById("header-room-badge")?.classList.add("hidden");
        document.getElementById("header-round-badge")?.classList.add("hidden");
        document.getElementById("header-turn-badge")?.classList.add("hidden");
        document.getElementById("header-conn-badge")?.classList.add("hidden");
        document.getElementById("btn-leave-room")?.classList.add("hidden");
        document.getElementById("btn-toggle-drawer")?.classList.add("hidden");
        document.getElementById("btn-toggle-action-panel")?.classList.add("hidden");
        showView("lobby");
        Sound.syncBgmForGameState(null, "lobby");
      }
    },

    onRulesOpened() {
      if (!this.active || !this.waitingForRulesClick) return;
      this.waitingForRulesClick = false;
      this.pendingCampaignGuideAfterRules = true;
      this.exit(false);
      // 保持《规则速查》打开并锁定底层滚动
      document.getElementById("rules-overlay")?.classList.remove("hidden");
      document.documentElement.classList.add("rules-modal-open");
      document.body.classList.add("rules-modal-open");
      showToast("🎉 新手导引已完成！关闭《规则速查》后将为您推荐下一步演化旅程");
    },

    onRulesClosed() {
      if (!this.pendingCampaignGuideAfterRules) return;
      this.pendingCampaignGuideAfterRules = false;
      this._showModal({
        kicker: "推荐路线 演化闯关模式",
        title: "下一步：优先开启《生命编年史》演化闯关模式！",
        body: "恭喜你已经掌握了《竞生岛：生命编年史》的核心玩法！在正式进入随机性极强的联机对战之前，强烈建议你先游玩演化闯关模式 生命编年史：",
        bullets: [
          "固定地质史诗，亲历 5 亿年演化：在这里，地质事件按照真实地球历史固定演进，你将从寒武纪早期脊椎动物起步，并在后续分叉中自行选择演化为鸟类（天空主宰）或哺乳类（人类始祖），亲历波澜壮阔的演化史诗。",
          "循序渐进的难度曲线：寒武纪与奥陶纪剧本较为简单、机制精简，适合轻松巩固手感；从志留纪开始，将正式进入红皇后军备竞赛与构型抉择的真正进化博弈！",
          "寓教于乐的硬核科普：每一关都融入了大量有趣的古生物与演化生物学知识——在攻克演化难关的同时，助力你一步步成长为进化生物学专家。"
        ],
        bio: "提示：单机剧情进度支持“演化日志”与跨设备“演化基因码”存档，随时可以反复试错、收集彩蛋并解锁可继承的进化特征。",
        btnText: "立即开启寒武纪第一关",
        secondaryText: "先返回大厅看看",
        onConfirm: () => {
          if (window.StoryCampaign && typeof window.StoryCampaign.startCambrian === "function") {
            window.StoryCampaign.startCambrian(false);
          } else {
            document.getElementById("sc-lobby-title")?.scrollIntoView({ behavior: "smooth", block: "start" });
          }
        },
        onSecondary: () => {
          document.getElementById("sc-lobby-title")?.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    },

    handleRespond(body) {
      if (!this.active || !this.expected) {
        return Promise.resolve({ ok: true });
      }
      const exp = this.expected;
      let matched = false;
      if (exp.kind === "modal" || exp.kind === "opening") {
        matched = (body.value === exp.value);
      } else if (exp.kind === "action") {
        const typeOk = body.actionType === exp.actionType;
        const targetOk = (exp.targetId === undefined || exp.targetId === null)
          ? true
          : (Number(body.targetId) === Number(exp.targetId));
        matched = typeOk && targetOk;
      }

      if (!matched) {
        showToast(exp.wrongTip || "请点击高亮提示的按钮或物种卡牌以完成本步教学");
        this.syncHighlights();
        return Promise.reject(new Error(exp.wrongTip || "请按教学引导操作"));
      }

      this.expected = null;
      this._clearSpotlights();
      this._showStepHint("");
      this.game.myPrompt = null;
      if (exp.onMatch) exp.onMatch(body);
      return Promise.resolve({ ok: true });
    },

    runModule(idx) {
      this._clearTimers();
      this._clearSpotlights();
      this.expected = null;
      this.waitingForRulesClick = false;
      this.foldPracticeActive = false;
      document.getElementById("tutorial-fold-banner")?.classList.add("hidden");
      this.moduleIdx = idx;
      this._showStepHint("");
      if (idx === 0) this._startModule1();
      else if (idx === 1) this._startModule2();
      else if (idx === 2) this._startModule3();
      else if (idx === 3) this._startModule4();
      else if (idx === 4) this._startAdvModule1();
      else if (idx === 5) this._startAdvModule2Parasite();
      else if (idx === 6) this._startAdvModule2();
      else if (idx === 7) this._startAdvModule3();
    },

    // ========================================================================
    // 板块一：阵营教学（9人局标准组成、行动顺位、回合流程 + 4种胜利残局）
    // ========================================================================
    _startModule1() {
      this._updateBar("欢迎来到《竞生岛：生命编年史》");
      // 先渲染一个标准 9 人残局画面作为背景（残局 1：植物）
      this._setupM1PlantEndgame(false);
      this._showModal({
        kicker: "启程导览 两大核心板块",
        title: "欢迎来到《竞生岛：生命编年史》！",
        body: "本游戏分为联机的《竞生岛》与单机的《生命编年史》两大板块，二者的基本规则与操作逻辑完全相通，但侧重点截然不同：",
        bullets: [
          "联机模式 竞生岛1–9 人实时生态博弈，侧重玩家之间的合作、背刺与心理拉锯，以及随机地质事件与瘟疫带来的局势剧变。友情提醒：联机房里补位的 AI 智商可不低，懂得合纵连横与精准补刀，千万别掉以轻心！",
          "单机剧情 生命编年史从寒武纪一路演化至第四纪的沉浸式篇章，侧重真实的古生物演化历史与丰富的生物学科普，在重历大灭绝与演化分支的同时逐步解锁可继承的特征。",
          "推荐上手路线建议先完成新手教程，再去体验单机《生命编年史》的前几关实战磨合操作与技能节奏，熟练之后再去联机房与真人及高智商 AI 一较高下，体验会顺畅得多。"
        ],
        btnText: "总而言之，开始新手教程 →",
        onConfirm: () => this._showM1FoldTipModal()
      });
    },

    _showM1FoldTipModal() {
      this._updateBar("界面视野与 9 人局流程");
      this._showModal({
        kicker: "基础教程 开篇小贴士 界面折叠与视野放大",
        title: "先认识顶栏的两个折叠按钮，随时放大生态岛视野",
        body: "顶部导航栏有两个折叠开关，可以随时腾出更大的视野：",
        bullets: [
          "收起 / 展开操作栏：折叠底部按钮，看清整座岛屿。",
          "收起 / 展开日志/聊天（演化闯关模式为「收起生态日志」）：折叠右侧栏，卡牌自动放大。"
        ],
        btnText: "亲自试试折叠界面 →",
        onConfirm: () => this._runM1FoldPractice()
      });
    },

    _setFoldBanner(text) {
      const box = document.getElementById("tutorial-fold-banner");
      const txt = document.getElementById("tutorial-fold-banner-text");
      if (!box || !txt) return;
      if (!text) {
        box.classList.add("hidden");
        return;
      }
      txt.textContent = text;
      box.classList.remove("hidden");
    },

    _isDrawerCollapsedNow() {
      if (typeof isDesktopDrawerViewport === "function" && isDesktopDrawerViewport()) {
        return typeof desktopDrawerCollapsed !== "undefined" ? Boolean(desktopDrawerCollapsed) : false;
      }
      const aside = document.getElementById("side-drawer-aside");
      return !aside || !aside.classList.contains("drawer-open");
    },

    _isActionCollapsedNow() {
      return typeof actionPanelCollapsed !== "undefined" ? Boolean(actionPanelCollapsed) : false;
    },

    _runM1FoldPractice() {
      this._updateBar("实操演练 折叠日志与操作栏");
      this.foldPracticeActive = false;
      this.expected = null;
      this._showStepHint("");
      // 确保操作栏当前处于展开状态，让玩家亲自体验折叠；桌面端也确保日志先展开
      if (typeof isDesktopDrawerViewport === "function" && isDesktopDrawerViewport()) {
        if (typeof setDesktopDrawerCollapsed === "function") setDesktopDrawerCollapsed(false);
      }
      if (typeof setActionPanelCollapsed === "function") setActionPanelCollapsed(false, false);
      this.foldPracticeActive = true;
      this._syncFoldPracticeStep();
    },

    _syncFoldPracticeStep() {
      if (!this.active || !this.foldPracticeActive) return;
      this._clearSpotlights();
      const drawerCollapsed = this._isDrawerCollapsedNow();
      const actionCollapsed = this._isActionCollapsedNow();

      if (!drawerCollapsed) {
        const drawerBtn = document.getElementById("btn-toggle-drawer");
        if (drawerBtn) drawerBtn.classList.add("tutorial-spotlight");
        this._setFoldBanner("实操 1/2：请点击顶栏高亮的「收起日志/聊天」按钮，折叠右侧日志栏放大视野！");
        return;
      }
      if (!actionCollapsed) {
        const collapseBtn = document.getElementById("btn-collapse-action-panel");
        const toggleBtn = document.getElementById("btn-toggle-action-panel");
        if (collapseBtn) collapseBtn.classList.add("tutorial-spotlight");
        if (toggleBtn) toggleBtn.classList.add("tutorial-spotlight");
        const stepPrefix = (typeof isDesktopDrawerViewport === "function" && isDesktopDrawerViewport())
          ? "实操 2/2："
          : "实操：日志已收起，";
        this._setFoldBanner(`${stepPrefix}请点击高亮的「收起」按钮（或顶栏「收起操作栏」），折叠操作栏体验全屏生态岛视野！`);
        return;
      }

      // 两者均已折叠！保持双折叠状态，无缝进入下一幕
      this.foldPracticeActive = false;
      this._clearSpotlights();
      this._setFoldBanner("");
      showToast("✨ 日志与操作栏均已折叠，生态岛视野已最大化！");
      this._later(() => {
        if (!this.active) return;
        this._showM1WelcomeModal();
      }, 450);
    },

    onLayoutToggle() {
      if (!this.active || !this.foldPracticeActive) return;
      this._syncFoldPracticeStep();
    },

    _setZoneSpotlight(focusSelector = null) {
      const zones = [".island-north-band", ".island-right-col", ".island-left-col", ".island-south-band"];
      zones.forEach(sel => {
        const el = document.querySelector(sel);
        if (!el) return;
        el.classList.remove("tut-zone-focus", "tut-zone-dim");
        if (focusSelector) {
          if (sel === focusSelector) el.classList.add("tut-zone-focus");
          else el.classList.add("tut-zone-dim");
        }
      });
    },

    _showM1WelcomeModal() {
      // 先渲染 9 人岛屿，再分 4 幕逐一高亮东南西北四个阵营区域，让新手一眼看懂棋盘！
      this._setupM1PlantEndgame(false);
      this._runM1ZoneTour(0);
    },

    _runM1ZoneTour(actIdx = 0) {
      const acts = [
        {
          sel: ".island-north-band",
          bar: "认识棋盘 1/4：北岸（寄生虫）",
          kicker: "认识岛屿 第 1 / 4 幕 · 北岸暗礁",
          title: "上方北岸：寄生虫区（1 人 · 第 1 顺位）",
          body: "看上方金色高亮的区域！这里是寄生虫的地盘，每回合最先行动。它必须寄生在其他生物身上吸血维生。",
          btnText: "看清了，去东岸（食肉）→"
        },
        {
          sel: ".island-right-col",
          bar: "认识棋盘 2/4：东岸（食肉动物）",
          kicker: "认识岛屿 第 2 / 4 幕 · 东岸岩崖",
          title: "右侧东岸：食肉动物区（2 人 · 第 2 顺位）",
          body: "看右侧高亮的区域！这里是 2 名食肉动物的地盘，第 2 顺位行动，专门捕食西岸的食草动物。",
          btnText: "看清了，去西岸（食草）→"
        },
        {
          sel: ".island-left-col",
          bar: "认识棋盘 3/4：西岸（食草动物）",
          kicker: "认识岛屿 第 3 / 4 幕 · 西岸河谷",
          title: "左侧西岸：食草动物区（3 人 · 第 3 顺位）",
          body: "看左侧高亮的区域！这里是 3 名食草动物的地盘，第 3 顺位行动，专门啃食南岸的植物。",
          btnText: "看清了，去南岸（植物）→"
        },
        {
          sel: ".island-south-band",
          bar: "认识棋盘 4/4：南岸（植物）",
          kicker: "认识岛屿 第 4 / 4 幕 · 南岸密林",
          title: "下方南岸：植物区（3 人 · 第 4 顺位）",
          body: "看下方高亮的区域！这里是 3 株植物的地盘，最后行动。植物不用捕食，每回合结束靠光合作用自动回血。",
          btnText: "四个区域都记住了！开始上手 →"
        }
      ];
      if (actIdx >= acts.length) {
        this._setZoneSpotlight(null);
        this._showModal({
          kicker: "基础操作只需记住一句话",
          title: "悬停（或长按）看效果，点击就执行",
          body: "每个人开局都是 4 血（上限 6 血），每回合最多做 3 次主动操作。\n\n电脑鼠标悬停、手机长按技能或卡牌，都能提前预览直接血量变化；点错再点一次就能取消。现在立刻上手体验第一关！",
          btnText: "上手体验 1/4：植物阵营",
          onConfirm: () => this._runM1PlantStep()
        });
        return;
      }
      const act = acts[actIdx];
      this._updateBar(act.bar);
      this._setZoneSpotlight(act.sel);
      this._showModal({
        kicker: act.kicker,
        title: act.title,
        body: act.body,
        docked: true,
        btnText: act.btnText,
        onConfirm: () => this._runM1ZoneTour(actIdx + 1)
      });
    },

    _setupM1PlantEndgame(withPrompt = true) {
      const players = [
        makePlayer({ pid: 0, name: "AI-寄生虫", species: "寄生虫", role: "寄生虫", hp: 3, finalHostId: 1 }),
        makePlayer({ pid: 1, name: "AI-食肉1", species: "哺乳类", role: "食肉动物", hp: 3 }),
        makePlayer({ pid: 2, name: "AI-食肉2", species: "鸟类", role: "食肉动物", hp: 2 }),
        makePlayer({ pid: 3, name: "AI-食草1", species: "节肢动物", role: "食草动物", hp: 3 }),
        makePlayer({ pid: 4, name: "AI-食草2", species: "环节动物", role: "食草动物", hp: 2 }),
        makePlayer({ pid: 5, name: "AI-食草3", species: "软体动物", role: "食草动物", hp: 3 }),
        makePlayer({ pid: 6, name: "你", isSelf: true, species: "蕨类植物", role: "植物", hp: 2.5, attributes: ["耐寒", "喜湿"] }),
        makePlayer({ pid: 7, name: "AI-植物2", species: "裸子植物", role: "植物", hp: 4 }),
        makePlayer({ pid: 8, name: "AI-植物3", species: "被子植物", role: "植物", hp: 4 })
      ];
      this.game = makeBaseGame({
        roundNum: 5, activePid: 6, viewerPid: 6,
        currentEra: "石炭纪", currentEvent: "志留纪生物多样性事件",
        prosperityMinStreak: 2, players
      });
      this._addLog("=== 板块一 残局 1/4：植物阵营（生态繁荣）===", "round");
      this._addLog("当前3株植物均存活且已连续 2 回合结束时血量 ≥ 3（生态繁荣 2/3）。", "info");
      if (withPrompt) {
        this.game.myPrompt = {
          id: this.promptSeq++, pid: 6, kind: "action",
          title: "你的回合：蕨类植物（植物）", actionsLeft: 3,
          options: [
            { type: "end_turn", label: "结束本回合", tip: "结束主动操作，回合末自动触发被动光合作用血量 +1。", color: "dark", needsTarget: false, enabled: true }
          ]
        };
      }
      this._pushState(true);
    },

    _runM1PlantStep() {
      this._updateBar("残局 1/4 植物胜利");
      this._setupM1PlantEndgame(true);
      this._showStepHint("植物残局你的蕨类植物当前 2.5 血，另两株植物均为 4 血。点击高亮的「结束本回合」，在回合末触发光合作用回血达标！");
      this.expected = {
        kind: "action", actionType: "end_turn",
        wrongTip: "请点击高亮的「结束本回合」按钮",
        onMatch: () => {
          const me = this.game.players[6];
          this.game.myPrompt = null;
          me.hp = 3.5;
          this._addLog("你(蕨类植物) 触发光合作用，血量 +1 → 3.5", "heal");
          this._emitAction(6, 6, "heal", "leaf", "光合作用 +1", null, "photosynthesis");
          this._pushState(false);
          this._later(() => {
            // 第一步：单独讲解「光合作用」
            this._showModal({
              kicker: "知识点 1 · 光合作用",
              title: "看到血量 +1 了吗？这就是植物的光合作用",
              body: "刚才你的血量从 2.5 涨到了 3.5！\n\n每当你结束植物回合时，只要本回合没用过特殊技能打断，植物就会自动触发【光合作用】，固定回复 +1 血。",
              docked: true,
              btnText: "下一步：看看触发了什么",
              onConfirm: () => {
                // 第二步：单独讲解「生态繁荣」（明确只检查整个回合结束时的血量）
                this.game.prosperityMinStreak = 3;
                this._addLog("🎉 3株植物连续 3 回合结束时血量均 ≥ 3，达成「生态繁荣」！", "round");
                this._pushState(false);
                Sound.play("win");
                this._showModal({
                  kicker: "知识点 2 · 生态繁荣机制",
                  title: "连续 3 回合高血量：触发「生态繁荣」！",
                  body: "前 2 回合结束时，3 株植物的血量都已经保持在 3 血以上（进度 2/3）。本回合你靠光合作用涨到 3.5 血，刚好凑齐连续 3 回合！\n\n⚠ 重点提醒：生态繁荣【只检查整个回合结束时的血量】——回合中间被啃到 3 血以下没关系，只要整个回合结束时回到 ≥ 3 血就算达标！",
                  docked: true,
                  btnText: "查看胜利结算",
                  onConfirm: () => {
                    // 第三步：简洁胜利结算
                    this._showModal({
                      kicker: "胜利结算 1/4 · 植物阵营获胜",
                      title: "恭喜！植物阵营集体获胜！",
                      body: "只要全部 3 株植物连续 3 回合结束时血量 ≥ 3，植物阵营立刻集体获胜（若有植物灭绝或转变为寄生虫，则该胜利条件失效）。",
                      btnText: "上手体验 2/4：食草动物",
                      onConfirm: () => this._runM1HerbStep()
                    });
                  }
                });
              }
            });
          }, 950);
        }
      };
      this.syncHighlights();
    },

    _runM1HerbStep() {
      this._updateBar("残局 2/4 食草胜利");
      const players = [
        makePlayer({ pid: 0, name: "AI-寄生虫", species: "寄生虫", role: "寄生虫", hp: 0, alive: false, deathRound: 6 }),
        makePlayer({ pid: 1, name: "AI-食肉1", species: "哺乳类", role: "食肉动物", hp: 0, alive: false, deathRound: 7 }),
        makePlayer({ pid: 2, name: "AI-食肉2", species: "鸟类", role: "食肉动物", hp: 0, alive: false, deathRound: 8 }),
        makePlayer({ pid: 3, name: "你", isSelf: true, species: "环节动物", role: "食草动物", hp: 4, attributes: ["喜湿", "r策略"] }),
        makePlayer({ pid: 4, name: "AI-食草2", species: "节肢动物", role: "食草动物", hp: 0, alive: false, deathRound: 5 }),
        makePlayer({ pid: 5, name: "AI-食草3", species: "软体动物", role: "食草动物", hp: 0, alive: false, deathRound: 6 }),
        makePlayer({ pid: 6, name: "AI-植物1", species: "蕨类植物", role: "植物", hp: 0, alive: false, deathRound: 7 }),
        makePlayer({ pid: 7, name: "AI-植物2", species: "裸子植物", role: "植物", hp: 1 }),
        makePlayer({ pid: 8, name: "AI-植物3", species: "苔藓", role: "植物", hp: 0, alive: false, deathRound: 4 })
      ];
      this.game = makeBaseGame({
        roundNum: 9, activePid: 3, viewerPid: 3,
        plantProsperityDisabled: true, players
      });
      this._addLog("=== 板块一 残局 2/4：食草动物（通用胜利）===", "round");
      this._addLog("场上其他 7 个物种均已灭绝，仅剩你（环节动物 食草）与最后 1 株 1 血的裸子植物！", "info");
      this.game.myPrompt = {
        id: this.promptSeq++, pid: 3, kind: "action",
        title: "你的回合：环节动物（食草动物）", actionsLeft: 3,
        options: [
          { type: "animal_prey", label: "捕食", tip: "食草动物捕食植物：成功使目标 -1 血、自身 +1 血。", color: "danger", needsTarget: true, validTargets: [7], enabled: true },
          { type: "end_turn", label: "结束本回合", tip: "结束行动", color: "dark", needsTarget: false, enabled: true }
        ]
      };
      this._pushState(true);
      this._showStepHint("食草残局点击高亮的「捕食」按钮，再点击南林高亮的「裸子植物（1血）」卡牌完成最后一击！");
      this.expected = {
        kind: "action", actionType: "animal_prey", targetId: 7,
        wrongTip: "请先点击「捕食」，再点击高亮的裸子植物卡牌",
        onMatch: () => {
          const me = this.game.players[3];
          const prey = this.game.players[7];
          prey.hp = 0; prey.alive = false; prey.deathRound = 9;
          me.hp = 5;
          this._addLog("你(环节动物) 捕食 AI-植物2(裸子植物)，对方血量 -1 → 0 灭绝！自身 +1 → 5", "damage");
          this._addLog("🎉 场上仅剩你独自存活，达成通用胜利！", "round");
          this._emitAction(3, 7, "attack", "sword", "捕食最后一株植物 → 通用胜利！", null, "predation");
          this._pushState(false);
          Sound.play("win");
          this._later(() => {
            this._showModal({
              kicker: "知识点 · 捕食与回血",
              title: "捕食成功：猎物 -1 血，自己 +1 血",
              body: "刚才你捕食了 1 血的裸子植物：它 -1 血直接灭绝，你的血量 +1 涨到了 5 血！\n\n食草动物吃植物、食肉动物吃食草动物，基础效果都是【对方 -1、自己 +1】。",
              docked: true,
              btnText: "下一步：查看胜利条件",
              onConfirm: () => {
                this._showModal({
                  kicker: "胜利结算 2/4 · 通用胜利",
                  title: "恭喜成为最后存活者，达成「通用胜利」！",
                  body: "场上只剩你一个活着的物种，立刻获得通用胜利！\n\n小提醒：如果植物全灭时场上还有别的动物，食草动物会在 3 回合后因食物链断裂而集体出局。",
                  btnText: "上手体验 3/4：食肉动物",
                  onConfirm: () => this._runM1CarnStep()
                });
              }
            });
          }, 900);
        }
      };
      this.syncHighlights();
    },

    _runM1CarnStep() {
      this._updateBar("残局 3/4 食肉胜利");
      const players = [
        makePlayer({ pid: 0, name: "AI-寄生虫", species: "寄生虫", role: "寄生虫", hp: 0, alive: false, deathRound: 5 }),
        makePlayer({ pid: 1, name: "你", isSelf: true, species: "鸟类", role: "食肉动物", hp: 4, attributes: ["耐热", "K策略"] }),
        makePlayer({ pid: 2, name: "AI-食肉2", species: "哺乳类", role: "食肉动物", hp: 0, alive: false, deathRound: 7 }),
        makePlayer({ pid: 3, name: "AI-食草1", species: "节肢动物", role: "食草动物", hp: 1 }),
        makePlayer({ pid: 4, name: "AI-食草2", species: "环节动物", role: "食草动物", hp: 0, alive: false, deathRound: 6 }),
        makePlayer({ pid: 5, name: "AI-食草3", species: "软体动物", role: "食草动物", hp: 0, alive: false, deathRound: 6 }),
        makePlayer({ pid: 6, name: "AI-植物1", species: "蕨类植物", role: "植物", hp: 4 }),
        makePlayer({ pid: 7, name: "AI-植物2", species: "裸子植物", role: "植物", hp: 3 }),
        makePlayer({ pid: 8, name: "AI-植物3", species: "被子植物", role: "植物", hp: 0, alive: false, deathRound: 4 })
      ];
      this.game = makeBaseGame({
        roundNum: 8, activePid: 1, viewerPid: 1,
        plantProsperityDisabled: true, players
      });
      this._addLog("=== 板块一 残局 3/4：食肉动物（食肉专属胜利）===", "round");
      this._addLog("场上仅剩你（鸟类 食肉）、最后 1 名食草动物（节肢动物 1 血）与 2 株存活植物。", "info");
      this.game.myPrompt = {
        id: this.promptSeq++, pid: 1, kind: "action",
        title: "你的回合：鸟类（食肉动物）", actionsLeft: 3,
        options: [
          { type: "animal_prey", label: "捕食", tip: "食肉动物捕食食草动物：成功使目标 -1 血、自身 +1 血。", color: "danger", needsTarget: true, validTargets: [3], enabled: true },
          { type: "end_turn", label: "结束本回合", tip: "结束行动", color: "dark", needsTarget: false, enabled: true }
        ]
      };
      this._pushState(true);
      this._showStepHint("食肉残局点击「捕食」，再点击西谷高亮的「节肢动物（1血）」，体验食肉动物的专属胜利！");
      this.expected = {
        kind: "action", actionType: "animal_prey", targetId: 3,
        wrongTip: "请先点击「捕食」，再点击高亮的节肢动物卡牌",
        onMatch: () => {
          const me = this.game.players[1];
          const prey = this.game.players[3];
          prey.hp = 0; prey.alive = false; prey.deathRound = 8;
          me.hp = 5;
          this._addLog("你(鸟类) 捕食 AI-食草1(节肢动物)，对方血量 -1 → 0 灭绝！自身 +1 → 5", "damage");
          this._addLog("🎉 场上仅剩 1 名食肉动物 + 存活植物，触发食肉动物专属胜利，你与存活植物共同获胜！", "round");
          this._emitAction(1, 3, "attack", "sword", "捕食最后食草 → 食肉与植物共赢！", null, "predation");
          this._pushState(false);
          Sound.play("win");
          this._later(() => {
            this._showModal({
              kicker: "知识点 · 食肉动物专属胜利",
              title: "场上只剩你和植物了——立刻共赢！",
              body: "食肉动物不能吃植物，所以只要淘汰掉所有食草动物和其他食肉对手，剩下【唯一的你 + 存活的植物】，你和植物就一起获胜！",
              docked: true,
              btnText: "下一步：生态崩溃提醒",
              onConfirm: () => {
                this._showModal({
                  kicker: "胜利结算 3/4 · 食肉动物获胜",
                  title: "小提醒：千万别在还有对手时吃光食草动物",
                  body: "如果食草动物全灭时，场上还有 2 名以上食肉动物或寄生虫没分出胜负，所有食肉动物会在 3 回合后因为没东西吃而集体出局！",
                  btnText: "上手体验 4/4：寄生虫",
                  onConfirm: () => this._runM1ParaStep()
                });
              }
            });
          }, 900);
        }
      };
      this.syncHighlights();
    },

    _runM1ParaStep() {
      this._updateBar("残局 4/4 寄生虫胜利");
      const players = [
        makePlayer({ pid: 0, name: "你", isSelf: true, species: "寄生虫", role: "寄生虫", hp: 4, attributes: ["耐热", "适应低氧"], finalHostId: 1, intermediateHostIds: [3] }),
        makePlayer({ pid: 1, name: "AI-终宿主", species: "爬行类", role: "食肉动物", hp: 4 }),
        makePlayer({ pid: 2, name: "AI-食肉2", species: "鸟类", role: "食肉动物", hp: 0, alive: false, deathRound: 5 }),
        makePlayer({ pid: 3, name: "AI-中间宿主", species: "软体动物", role: "食草动物", hp: 1 }),
        makePlayer({ pid: 4, name: "AI-食草2", species: "节肢动物", role: "食草动物", hp: 0, alive: false, deathRound: 4 }),
        makePlayer({ pid: 5, name: "AI-食草3", species: "环节动物", role: "食草动物", hp: 0, alive: false, deathRound: 6 }),
        makePlayer({ pid: 6, name: "AI-植物1", species: "蕨类植物", role: "植物", hp: 0, alive: false, deathRound: 6 }),
        makePlayer({ pid: 7, name: "AI-植物2", species: "裸子植物", role: "植物", hp: 0, alive: false, deathRound: 5 }),
        makePlayer({ pid: 8, name: "AI-植物3", species: "苔藓", role: "植物", hp: 0, alive: false, deathRound: 3 })
      ];
      this.game = makeBaseGame({
        roundNum: 7, activePid: 0, viewerPid: 0,
        plantProsperityDisabled: true, players
      });
      this._addLog("=== 板块一 残局 4/4：寄生虫（寄生虫专属胜利）===", "round");
      this._addLog("场上仅剩你（寄生虫）、终宿主（爬行类）与 1 血的中间宿主（软体动物）。", "info");
      this.game.myPrompt = {
        id: this.promptSeq++, pid: 0, kind: "action",
        title: "你的回合：寄生虫（寄生虫）", actionsLeft: 3,
        options: [
          { type: "parasite_feed", label: "捕食宿主", tip: "捕食终宿主：自身+0.5、对方-0.5；捕食中间宿主：自身+0.5、对方-1。", color: "purple", needsTarget: true, validTargets: [1, 3], enabled: true },
          { type: "end_turn", label: "结束本回合", tip: "结束行动", color: "dark", needsTarget: false, enabled: true }
        ]
      };
      this._pushState(true);
      this._showStepHint("寄生虫残局点击「捕食宿主」，再点击西谷高亮的中间宿主「软体动物（1血）」，让场上只剩你与终宿主！");
      this.expected = {
        kind: "action", actionType: "parasite_feed", targetId: 3,
        wrongTip: "请先点击「捕食宿主」，再点击高亮的中间宿主（软体动物）",
        onMatch: () => {
          const me = this.game.players[0];
          const mid = this.game.players[3];
          mid.hp = 0; mid.alive = false; mid.deathRound = 7;
          me.hp = 4.5;
          me.intermediateHostIds = [];
          this._addLog("你(寄生虫) 捕食中间宿主 AI-中间宿主(软体动物)，对方 -1 → 0 灭绝！自身 +0.5 → 4.5", "damage");
          this._addLog("🎉 场上仅剩唯一寄生虫及其终宿主、中间宿主全灭，达成寄生虫专属胜利！", "round");
          this._emitAction(0, 3, "attack", "parasite", "吞噬中间宿主 → 寄生虫专属胜利！", null, "parasite_feed");
          this._pushState(false);
          Sound.play("win");
          this._later(() => {
            this._showModal({
              kicker: "知识点 · 寄生虫的两种宿主",
              title: "吸终宿主 -0.5，吸中间宿主 -1",
              body: "刚才你吸食了中间宿主（软体动物）：它 -1 血直接出局，你回复 +0.5 血！\n\n记住区别：寄生虫吸【终宿主】是对方 -0.5、自己 +0.5；吸【中间宿主】是对方 -1、自己 +0.5。",
              docked: true,
              btnText: "下一步：查看寄生虫胜利条件",
              onConfirm: () => {
                this._showModal({
                  kicker: "胜利结算 4/4 · 寄生虫专属胜利",
                  title: "四阵营胜利条件全部学会啦！",
                  body: "场上只剩【1 名寄生虫 + 它的终宿主】，且没有其他中间宿主活着时，寄生虫直接获胜！\n\n接下来我们进入板块二，亲手试一遍每个阵营的常用技能。",
                  btnText: "进入板块二：技能实战教学",
                  onConfirm: () => this.runModule(1)
                });
              }
            });
          }, 900);
        }
      };
      this.syncHighlights();
    },

    // ========================================================================
    // 板块二：技能教学（面对面，无地质年代/事件，4阵营各1局 + 哺乳类增伤伏笔）
    // ========================================================================
    _startModule2() {
      this._updateBar("技能教学导览");
      this._setupM2PlantMatch(false);
      this._showModal({
        kicker: "板块二 技能实战教学",
        title: "1v1 面对面演练：亲手掌握四大阵营核心技能",
        body: "接下来的 4 场教学对局关闭了所有地质年代、瘟疫和地质事件，只有你与固定模式 AI 的操作会影响局面。请跟随高亮引导依次点击，点完所有教学技能后正好获得胜利！",
        bullets: [
          "第 1 局（植物）：学习种间竞争、根系扩张、光合作用与竞争释放。",
          "第 2 局（寄生虫）：学习开局繁殖、宿主转换与捕食宿主。",
          "第 3 局（食草动物）：学习绝地反击、育幼寄生、防御、心理战、自我清洁与迁徙。",
          "第 4 局（食肉动物）：学习潜行伏击与捕食，并揭开一个神秘伏笔！"
        ],
        btnText: "开始第 1 局：植物技能实战",
        onConfirm: () => this._m2PlantStep1()
      });
    },

    _setupM2PlantMatch(withPrompt) {
      const players = [
        makePlayer({ pid: 0, name: "你", isSelf: true, species: "蕨类植物", role: "植物", hp: 4, attributes: ["耐寒", "喜湿"], rootExpansionUnlocked: true }),
        makePlayer({ pid: 1, name: "陪练AI", species: "裸子植物", role: "植物", hp: 3 })
      ];
      this.game = makeBaseGame({
        roundNum: 1, activePid: 0, viewerPid: 0,
        plantProsperityDisabled: true, players
      });
      this._addLog("=== 板块二 第 1/4 局：植物技能教学（无地质环境）===", "round");
      this._addLog("教学设定：你已满足连续 2 回合 ≥ 3 血，根系扩张已解锁！", "info");
      if (withPrompt) {
        this.game.myPrompt = {
          id: this.promptSeq++, pid: 0, kind: "action",
          title: "你的回合：蕨类植物（植物）", actionsLeft: 3,
          options: [
            { type: "compete", label: "种间竞争", tip: "同阵营单方面发动，双方掷骰比大小：平局各-1；非平局大者-0.5，小者-1.5。", color: "default", needsTarget: true, validTargets: [1], enabled: true },
            { type: "root_expansion", label: "根系扩张", tip: "植物特有：连续2回合≥3血解锁，目标植物-1血、自身+1血，冷却1回合。", color: "emerald", needsTarget: true, validTargets: [1], enabled: true },
            { type: "end_turn", label: "结束本回合", tip: "结束行动并触发光合作用 +1 血。", color: "dark", needsTarget: false, enabled: true }
          ]
        };
      }
      this._pushState(true);
    },

    _m2PlantStep1() {
      this._updateBar("第 1/4 局 植物技能");
      this._setupM2PlantMatch(true);
      this._showStepHint("步骤 1/3：点击「种间竞争」，再点击陪练 AI「裸子植物」，体验同阵营掷骰对决！");
      this.expected = {
        kind: "action", actionType: "compete", targetId: 1,
        wrongTip: "请先点击「种间竞争」，再点击裸子植物卡牌",
        onMatch: () => {
          const me = this.game.players[0];
          const ai = this.game.players[1];
          me.hp = 3.5;
          ai.hp = 1.5;
          this._addLog("🎲 种间竞争掷骰：你掷出 6 点 vs 陪练AI 掷出 2 点！你 -0.5 → 3.5，对方 -1.5 → 1.5", "skill");
          this._emitAction(0, 1, "compete", "dice", "种间竞争：6 vs 2（大者-0.5 / 小者-1.5）", { actor: 6, target: 2 }, "compete");
          this._pushState(false);
          this._later(() => {
            this._showModal({
              kicker: "技能解析 种间竞争",
              title: "掷骰胜出！你仅损失 0.5 血，对手重创 -1.5 血",
              body: "种间竞争只能对同阵营角色发动（植物打植物、食草打食草、食肉打食肉）。双方掷骰：平局各 -1；点数大者 -0.5，点数小者 -1.5。",
              bio: "同生态位的物种需要争夺阳光、领地与食物，竞争往往是两败俱伤的“消耗战”，但优势方能以较小代价压垮对手。",
              btnText: "学习下一个技能：根系扩张",
              onConfirm: () => this._m2PlantStep2()
            });
          }, 1200);
        }
      };
      this.syncHighlights();
    },

    _m2PlantStep2() {
      this.game.myPrompt = {
        id: this.promptSeq++, pid: 0, kind: "action",
        title: "你的回合：蕨类植物（植物）", actionsLeft: 2,
        options: [
          { type: "compete", label: "种间竞争", tip: "本回合已发动过种间竞争", color: "default", needsTarget: true, validTargets: [], enabled: false },
          { type: "root_expansion", label: "根系扩张", tip: "植物特有：目标植物 -1 血、自身 +1 血，冷却 1 回合。", color: "emerald", needsTarget: true, validTargets: [1], enabled: true },
          { type: "end_turn", label: "结束本回合", tip: "结束行动并触发光合作用 +1 血。", color: "dark", needsTarget: false, enabled: true }
        ]
      };
      this._pushState(false);
      this._showStepHint("步骤 2/3：点击「根系扩张」，再点击陪练 AI「裸子植物」，抢夺土壤养分！");
      this.expected = {
        kind: "action", actionType: "root_expansion", targetId: 1,
        wrongTip: "请先点击「根系扩张」，再点击裸子植物卡牌",
        onMatch: () => {
          const me = this.game.players[0];
          const ai = this.game.players[1];
          me.hp = 4.5;
          ai.hp = 0.5;
          this._addLog("🌱 你(蕨类植物) 发动根系扩张，自身 +1 → 4.5，陪练AI(裸子植物) -1 → 0.5！", "heal");
          this._emitAction(0, 1, "heal", "sprout", "根系扩张：自身+1 / 对方-1", null, "root_expansion");
          this._pushState(false);
          this._later(() => {
            this._showModal({
              kicker: "技能解析 根系扩张",
              title: "此消彼长！你回复 +1 血，对手仅剩 0.5 血",
              body: "根系扩张是植物特有主动技：连续 2 回合血量 ≥ 3 即可解锁，指定另一植物 -1 血、自己 +1 血（冷却 1 回合）。",
              bio: "植物通过向地下延伸庞大的根系网络，直接截流水分与矿物质，从而在竞争中压制邻近植物。",
              btnText: "结束本回合触发光合作用",
              onConfirm: () => this._m2PlantStep3()
            });
          }, 900);
        }
      };
      this.syncHighlights();
    },

    _m2PlantStep3() {
      this.game.myPrompt = {
        id: this.promptSeq++, pid: 0, kind: "action",
        title: "你的回合：蕨类植物（植物）", actionsLeft: 1,
        options: [
          { type: "end_turn", label: "结束本回合", tip: "结束主动操作，回合末自动发动光合作用血量 +1。", color: "dark", needsTarget: false, enabled: true }
        ]
      };
      this._pushState(false);
      this._showStepHint("步骤 3/3：点击「结束本回合」，触发被动光合作用并观察对手反扑！");
      this.expected = {
        kind: "action", actionType: "end_turn",
        wrongTip: "请点击高亮的「结束本回合」",
        onMatch: () => {
          const me = this.game.players[0];
          const ai = this.game.players[1];
          me.hp = 5.5;
          this._addLog("☀️ 回合末触发光合作用，你(蕨类植物) 血量 +1 → 5.5", "heal");
          this._emitAction(0, 0, "heal", "leaf", "光合作用 +1", null, "photosynthesis");
          this._pushState(false);

          this._later(() => {
            // AI 反扑发动种间竞争，结果自灭并触发竞争释放
            this.game.activePid = 1;
            me.hp = 5.0;
            ai.hp = 0; ai.alive = false; ai.deathRound = 1;
            this._addLog("🎲 陪练AI(裸子植物) 孤注一掷发动种间竞争：你 5 点 vs 对方 2 点！你 -0.5 → 5.0，对方 -1.5 → 0 灭绝！", "death");
            this._emitAction(1, 0, "compete", "dice", "AI 种间竞争失利：5 vs 2 → 灭绝！", { actor: 2, target: 5 }, "compete");
            this._pushState(false);
            this._later(() => {
              me.hp = 6.0;
              this._addLog("🌿 触发竞争释放：因你曾与灭绝的同阵营物种竞争，血量额外 +2 → 6（满血上限）！", "heal");
              this._emitAction(0, 0, "heal", "sprout", "竞争释放 +2 → 胜利！", null, "competitive_release");
              this._pushState(false);
              Sound.play("win");
              this._later(() => {
                this._showModal({
                  kicker: "第 1/4 局胜利 植物技能与竞争释放",
                  title: "对手灭绝，触发「竞争释放」并赢得胜利！",
                  body: "你不仅体验了种间竞争、根系扩张与光合作用，还在对手灭绝瞬间触发了重要的被动机制——竞争释放！",
                  bullets: [
                    "竞争释放（被动）：同阵营有角色灭绝时，其他存活同阵营自动 +1 血；若曾与其进行过种间竞争，则改为 +2 血！",
                    "植物还拥有其它特殊技能，将在完成基础教学后进一步阐述。实战中，你可以随时悬停按钮查看技能描述。"
                  ],
                  bio: "由于生物之间彼此争夺生存资源，当一方灭绝后，竞争对手的生存资源会随之扩张，这就是生态学中的“竞争释放”。",
                  btnText: "亲自试试查看技能描述 →",
                  onConfirm: () => this._m2PlantSkillHoverPractice()
                });
              }, 900);
            }, 1300);
          }, 1100);
        }
      };
      this.syncHighlights();
    },

    _m2PlantSkillHoverPractice() {
      this._updateBar("实操练习：随时查看技能描述");
      this.game.myPrompt = {
        id: this.promptSeq++, pid: 0, kind: "action",
        title: "实操练习：将鼠标悬停（手机端长按/轻触）下方高亮技能按钮查看描述",
        actionsLeft: 3,
        options: [
          { type: "root_expand", label: "🌿 根系扩张", tip: "连续 2 回合结束血量 ≥ 3 解锁：指定另一株植物 -1 血、自身 +1 血（冷却 1 回合）。", color: "emerald", needsTarget: false, enabled: true },
          { type: "parasite_spec", label: "🕸 寄生特化", tip: "第 3 回合起可主动转变为寄生虫：当回合只能指定存活植物为宿主，下次宿主转换才可选动物（全场限 1 次，生态繁荣永久失效）。", color: "purple", needsTarget: false, enabled: true },
          { type: "symbiosis_facultative", label: "🤝 互利共生", tip: "邀请另一物种结盟：每回合开始双方各 +0.5 血，互攻即解除。", color: "blue", needsTarget: false, enabled: true }
        ]
      };
      this._pushState(false);
      this._showStepHint("动手试试：把鼠标悬停在下方金色高亮的「🌿 根系扩张」按钮上（手机端长按或轻触该按钮），查看它的技能描述！");
      this.expected = { kind: "hover_inspect" };
      this._later(() => {
        const btn = document.querySelector("#action-options button");
        if (!btn) {
          this._m2ParaStep1();
          return;
        }
        btn.classList.add("tutorial-spotlight");
        let done = false;
        const finishInspect = () => {
          if (done || !this.active) return;
          done = true;
          btn.classList.remove("tutorial-spotlight");
          Sound.play("click");
          this._later(() => {
            this._showModal({
              kicker: "小贴士 · 记不住完全不用怕",
              title: "太棒了！随时悬停就能查技能",
              body: "游戏里的技能很多，一时记不住完全不用怕！\n\n实战中只要把鼠标悬停在任意技能按钮上（手机端长按），就会立刻弹出详细的技能说明与直接血量预览，随时现查现用。",
              btnText: "放心了，开始第 2 局：寄生虫技能实战",
              onConfirm: () => this._m2ParaStep1()
            });
          }, 650);
        };
        btn.addEventListener("mouseenter", finishInspect, { once: true });
        btn.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); finishInspect(); }, { once: true });
        btn.addEventListener("touchstart", finishInspect, { once: true, passive: true });
      }, 120);
    },

    // --- 板块二 第 2 局：寄生虫（繁殖 + 宿主转换 + 捕食宿主）---
    _m2ParaStep1() {
      this._updateBar("第 2/4 局 寄生虫技能");
      const players = [
        makePlayer({ pid: 0, name: "你", isSelf: true, species: "寄生虫", role: "寄生虫", hp: 3, attributes: ["耐热", "喜干"], finalHostId: 1, intermediateHostIds: [] }),
        makePlayer({ pid: 1, name: "陪练宿主A", species: "环节动物", role: "食草动物", hp: 1 }),
        makePlayer({ pid: 2, name: "陪练宿主B", species: "节肢动物", role: "食草动物", hp: 4 })
      ];
      this.game = makeBaseGame({
        roundNum: 1, activePid: 0, viewerPid: 0,
        plantProsperityDisabled: true, players
      });
      this._addLog("=== 板块二 第 2/4 局：寄生虫技能教学（无地质环境）===", "round");
      this._addLog("寄生虫需要依托宿主生存，当前陪练宿主A(环节动物) 是你的初始终宿主。", "info");
      this.game.myPrompt = {
        id: this.promptSeq++, pid: 0, kind: "opening",
        title: "开局选项：是否执行繁殖？",
        options: [
          { value: "reproduce", label: "繁殖", color: "emerald", tip: "放弃本回合其他操作，下回合开始时血量 +2（冷却 2 回合）。" },
          { value: "skip", label: "跳过，进入常规行动", color: "default", tip: "进入常规主动操作阶段。" }
        ]
      };
      this._pushState(true);
      this._showStepHint("步骤 1/3：每回合开始会先弹出繁殖/迁徙开局选项。先点击高亮的「繁殖」体验蓄力回血！");
      this.expected = {
        kind: "opening", value: "reproduce",
        wrongTip: "请点击高亮的「繁殖」按钮",
        onMatch: () => {
          this._addLog("🥚 你(寄生虫) 选择繁殖，放弃本回合其余操作，下回合将回复 +2 血！", "heal");
          this._emitAction(0, 0, "heal", "egg", "选择繁殖（下回合+2血）", null, "reproduce");
          this._pushState(false);
          this._later(() => {
            this._showModal({
              kicker: "技能解析 开局选项繁殖",
              title: "繁殖生效！但要留意寄生虫的饥饿机制",
              body: "除植物外所有角色都可在回合最开始选择繁殖（下回合 +2 血，直接结束本回合，冷却 2 回合）。",
              bio: "寄生虫每 1 回合未捕食自身会 -1 血（动物则是连续 2 回合未捕食 -1 血）。本回合因选择繁殖未捕食，下回合先结算繁殖 +2、再抵消饥饿，净赚血量！",
              btnText: "进入第 2 回合：学习宿主转换",
              onConfirm: () => this._m2ParaStep2()
            });
          }, 800);
        }
      };
      this.syncHighlights();
    },

    _m2ParaStep2() {
      this.game.roundNum = 2;
      this.game.players[0].hp = 4; // 3 + 2(繁殖) - 1(1回合未捕食) = 4
      this._addLog("=== 第 2 回合开始 ===", "round");
      this._addLog("🥚 繁殖生效 +2 血，抵消上回合未捕食 -1 血，当前血量 4。", "heal");
      this.game.myPrompt = {
        id: this.promptSeq++, pid: 0, kind: "action",
        title: "你的回合：寄生虫（寄生虫）", actionsLeft: 3,
        options: [
          { type: "host_switch", label: "宿主转换", tip: "每3回合可更换1次终宿主，原终宿主自动变为中间宿主。", color: "purple", needsTarget: true, validTargets: [2], enabled: true },
          { type: "parasite_feed", label: "捕食宿主", tip: "捕食终宿主+0.5/-0.5；捕食中间宿主+0.5/-1。", color: "danger", needsTarget: true, validTargets: [1], enabled: true },
          { type: "end_turn", label: "结束本回合", tip: "结束行动", color: "dark", needsTarget: false, enabled: true }
        ]
      };
      this._pushState(false);
      this._showStepHint("步骤 2/3：点击「宿主转换」，再选择健康的新目标「陪练宿主B（节肢动物）」作为新终宿主！");
      this.expected = {
        kind: "action", actionType: "host_switch", targetId: 2,
        wrongTip: "请先点击「宿主转换」，再点击节肢动物卡牌",
        onMatch: () => {
          const me = this.game.players[0];
          me.finalHostId = 2;
          me.intermediateHostIds = [1];
          this._addLog("🦠 你(寄生虫) 发动宿主转换：节肢动物成为新终宿主，原终宿主环节动物转为中间宿主！", "skill");
          this._emitAction(0, 2, "special", "parasite", "宿主转换 → 节肢动物成为终宿主", null, "host_switch");
          this._pushState(false);
          this._later(() => {
            this._showModal({
              kicker: "技能解析 宿主转换",
              title: "转换成功！现在你同时拥有终宿主与中间宿主",
              body: "宿主转换每 3 回合可使用一次，能帮你把健康的新目标绑定为终宿主，并将原终宿主降级为中间宿主（捕食中间宿主伤害更高，达 -1 血）。",
              bio: "终宿主是寄生虫得以长久寄生与获胜的依傍，绝不能轻易让终宿主灭绝；而利用宿主转换淘汰残血中间宿主，正是寄生虫的致胜之道！",
              btnText: "最后一步：捕食中间宿主获胜",
              onConfirm: () => this._m2ParaStep3()
            });
          }, 800);
        }
      };
      this.syncHighlights();
    },

    _m2ParaStep3() {
      this.game.myPrompt = {
        id: this.promptSeq++, pid: 0, kind: "action",
        title: "你的回合：寄生虫（寄生虫）", actionsLeft: 2,
        options: [
          { type: "parasite_feed", label: "捕食宿主", tip: "捕食终宿主+0.5/-0.5；捕食中间宿主+0.5/-1。", color: "purple", needsTarget: true, validTargets: [1, 2], enabled: true },
          { type: "end_turn", label: "结束本回合", tip: "结束行动", color: "dark", needsTarget: false, enabled: true }
        ]
      };
      this._pushState(false);
      this._showStepHint("步骤 3/3：点击「捕食宿主」，选择 1 血的中间宿主「环节动物」，精准收割获胜！");
      this.expected = {
        kind: "action", actionType: "parasite_feed", targetId: 1,
        wrongTip: "请先点击「捕食宿主」，再点击 1 血的环节动物（中间宿主）",
        onMatch: () => {
          const me = this.game.players[0];
          const mid = this.game.players[1];
          me.hp = 4.5;
          mid.hp = 0; mid.alive = false; mid.deathRound = 2;
          me.intermediateHostIds = [];
          this._addLog("🦠 你(寄生虫) 捕食中间宿主(环节动物)：自身 +0.5 → 4.5，对方 -1 → 0 灭绝！", "damage");
          this._addLog("🎉 场上仅剩你与终宿主且中间宿主全灭，触发寄生虫专属胜利！", "round");
          this._emitAction(0, 1, "attack", "parasite", "捕食中间宿主 → 寄生虫胜利！", null, "parasite_feed");
          this._pushState(false);
          Sound.play("win");
          this._later(() => {
            this._showModal({
              kicker: "第 2/4 局胜利 寄生虫技能掌握",
              title: "完美控场！寄生虫的核心循环已全部学会",
              body: "通过「繁殖续航 → 宿主转换保护终宿主 → 捕食中间宿主清场」，你打出了教科书般的寄生虫致胜节奏。",
              btnText: "开始第 3 局：食草动物技能实战",
              onConfirm: () => this._m2HerbStep1()
            });
          }, 900);
        }
      };
      this.syncHighlights();
    },

    // --- 板块二 第 3 局：食草动物（绝地反击 + 育幼寄生 + 防御 + 心理战 + 自我清洁 + 迁徙）---
    _m2HerbStep1() {
      this._updateBar("第 3/4 局 食草动物技能");
      const players = [
        makePlayer({ pid: 0, name: "陪练AI", species: "鸟类", role: "食肉动物", hp: 3 }),
        makePlayer({ pid: 1, name: "你", isSelf: true, species: "节肢动物", role: "食草动物", hp: 4, attributes: ["喜湿", "r策略"] })
      ];
      this.game = makeBaseGame({
        roundNum: 1, activePid: 0, viewerPid: 1,
        plantProsperityDisabled: true, players
      });
      this._addLog("=== 板块二 第 3/4 局：食草动物技能教学（无地质环境）===", "round");
      this._addLog("食肉动物顺位靠前！陪练AI(鸟类) 对你发动了捕食！", "warn");
      this.game.myPrompt = {
        id: this.promptSeq++, pid: 1, kind: "modal",
        title: "遭到食肉动物捕食！请选择应对方式",
        desc: "陪练AI(鸟类 食肉) 正在捕食你！食草动物可选择防御或放弃防御发动绝地反击。",
        options: [
          { value: "defend", label: "防御（25%免伤/50%-1/25%-2）", primary: false },
          { value: "desperate", label: "绝地反击（自身-2，对方不回血，下回合解锁心理战）", primary: true }
        ]
      };
      this._pushState(true);
      this._showStepHint("步骤 1/5：面对食肉动物捕食，先在弹窗中点击高亮的「绝地反击」，解锁强力反制技！");
      this.expected = {
        kind: "modal", value: "desperate",
        wrongTip: "本步请先点击「绝地反击」体验其效果",
        onMatch: () => {
          const me = this.game.players[1];
          me.hp = 2;
          me.psychWarUnlockByPredator = { 0: 2 };
          this._addLog("⚡ 你发动绝地反击：自身 -2 → 2 血，陪练AI(鸟类) 未能回血，并解锁针对它的心理战（下回合可用）！", "skill");
          this._emitAction(1, 0, "attack", "sword", "绝地反击！解锁心理战", null, "desperate_counter");
          this._pushState(false);
          this._later(() => {
            this._showModal({
              kicker: "技能解析 绝地反击",
              title: "以伤换权！阻止对方回血并解锁心理战",
              body: "食草动物被捕食时，防御与绝地反击二选一。发动绝地反击虽然自己承受 -2 血，但能让捕食者无法回血，并从下回合起解锁针对该食肉动物的心理战。",
              bio: "自然界中许多食草动物（如羚羊、豪猪）在绝境下会拼死反抗，虽可能负伤，却能给掠食者留下强烈威慑阴影。",
              btnText: "轮到你行动：学习育幼寄生",
              onConfirm: () => this._m2HerbStep2()
            });
          }, 800);
        }
      };
      this.syncHighlights();
    },

    _m2HerbStep2() {
      this.game.activePid = 1;
      this.game.myPrompt = {
        id: this.promptSeq++, pid: 1, kind: "action",
        title: "你的回合：节肢动物（食草动物）", actionsLeft: 3,
        options: [
          { type: "brood_parasitism", label: "育幼寄生", tip: "动物间发动：若你下回合未受任何伤害，2回合后自身 +2 血、目标 -1 血。", color: "purple", needsTarget: true, validTargets: [0], enabled: true },
          { type: "end_turn", label: "结束本回合", tip: "结束行动", color: "dark", needsTarget: false, enabled: true }
        ]
      };
      this._pushState(false);
      this._showStepHint("步骤 2/5：点击「育幼寄生」，再点击东崖的陪练 AI「鸟类」，埋下延迟反击！");
      this.expected = {
        kind: "action", actionType: "brood_parasitism", targetId: 0,
        wrongTip: "请先点击「育幼寄生」，再点击鸟类卡牌",
        onMatch: () => {
          this._addLog("🥚 你对陪练AI(鸟类) 发动育幼寄生：若第 2 回合你未受伤，将在第 3 回合开始时自身 +2、对方 -1！", "skill");
          this._emitAction(1, 0, "special", "parasite", "埋下育幼寄生（2回合后生效）", null, "brood_parasitism");
          this._pushState(false);
          this._later(() => {
            this._showModal({
              kicker: "技能解析 育幼寄生",
              title: "已埋下育幼寄生！只要下回合不受伤就能大赚",
              body: "育幼寄生可在任意动物之间发动：只要你在下一回合未受到任何伤害（成功防御免伤也算未受伤），2 回合后就会自动生效：自身 +2 血、目标 -1 血。",
              bio: "生物学上称作“巢寄生”或“育幼寄生”，典型代表是杜鹃将蛋产在宿主鸟巢中，由对方代为孵化和哺育，从而节省自身繁殖成本。",
              btnText: "进入第 2 回合：体验防御",
              onConfirm: () => this._m2HerbStep3()
            });
          }, 800);
        }
      };
      this.syncHighlights();
    },

    _m2HerbStep3() {
      this.game.roundNum = 2;
      this.game.activePid = 0;
      this._addLog("=== 第 2 回合开始 ===", "round");
      this._addLog("陪练AI(鸟类) 再次对你发动捕食！", "warn");
      this.game.myPrompt = {
        id: this.promptSeq++, pid: 1, kind: "modal",
        title: "遭到捕食！这次请选择防御",
        desc: "防御概率：25% 免伤且对方捕食失败 / 50% 扣 1 血 / 25% 扣 2 血。（教学假判定将触发 25% 完美防御）",
        options: [
          { value: "defend", label: "防御（25%免伤并令对方捕食失败）", primary: true },
          { value: "desperate", label: "绝地反击", primary: false }
        ]
      };
      this._pushState(false);
      this._showStepHint("步骤 3/5：在弹窗中点击高亮的「防御」，保护你的育幼寄生不被打断！");
      this.expected = {
        kind: "modal", value: "defend",
        wrongTip: "请点击高亮的「防御」按钮",
        onMatch: () => {
          this._addLog("🛡️ 完美防御！你未受任何伤害，陪练AI(鸟类) 捕食失败！（已连续 1 回合未成功捕食）", "heal");
          this._emitAction(1, 0, "buff", "shield", "防御成功！无伤挡下捕食", null, "defense");
          this._pushState(false);
          this._later(() => {
            this._showModal({
              kicker: "技能解析 防御",
              title: "防御成功！你毫发无伤，对方还记了一次捕食失败",
              body: "成功触发 25% 完美防御时，不仅自己 0 伤害（保住了育幼寄生），对方还会被判定为「捕食失败」——动物只要连续 2 回合不捕食或捕食失败，就会因饥饿 -1 血！",
              btnText: "轮到你行动：发动心理战",
              onConfirm: () => this._m2HerbStep4()
            });
          }, 800);
        }
      };
      this.syncHighlights();
    },

    _m2HerbStep4() {
      this.game.activePid = 1;
      this.game.myPrompt = {
        id: this.promptSeq++, pid: 1, kind: "action",
        title: "你的回合：节肢动物（食草动物）", actionsLeft: 3,
        options: [
          { type: "psych_war", label: "心理战", tip: "指定曾被你绝地反击过且血量 > 2 的食肉动物，使其下回合无法捕食你（冷却1回合）。", color: "default", needsTarget: true, validTargets: [0], enabled: true },
          { type: "self_clean", label: "自我清洁", tip: "所有动物可用：下回合免疫寄生虫捕食。", color: "emerald", needsTarget: false, enabled: true },
          { type: "end_turn", label: "结束本回合", tip: "结束行动", color: "dark", needsTarget: false, enabled: true }
        ]
      };
      this._pushState(false);
      this._showStepHint("步骤 4/5：点击「心理战」并选中陪练 AI「鸟类」，封锁它下回合的捕食！");
      this.expected = {
        kind: "action", actionType: "psych_war", targetId: 0,
        wrongTip: "请先点击「心理战」，再点击鸟类卡牌",
        onMatch: () => {
          this._addLog("🧠 你对陪练AI(鸟类) 发动心理战，第 3 回合它无法再捕食你！", "skill");
          this._emitAction(1, 0, "special", "wave", "心理战！封锁下回合捕食", null, "psych_war");
          this._pushState(false);
          this._later(() => {
            // 顺带推进第 3 回合：育幼寄生爆发 + 对方被心理战封锁导致连续 2 回合未捕食饥饿 -1
            this.game.roundNum = 3;
            this.game.activePid = 1;
            const ai = this.game.players[0];
            const me = this.game.players[1];
            me.hp = 4;
            ai.hp = 1; // 3 - 1(育幼寄生) - 1(连续2回合未捕食饥饿) = 1
            this._addLog("=== 第 3 回合开始 ===", "round");
            this._addLog("🐣 育幼寄生生效！你血量 +2 → 4，陪练AI(鸟类) -1 → 2！", "heal");
            this._addLog("🧠 陪练AI(鸟类) 受心理战影响本回合无法捕食，连续 2 回合未觅食触发饥饿 -1 → 1 血！", "damage");
            this._emitAction(1, 0, "heal", "parasite", "育幼寄生生效(+2/-1) + 对方饥饿-1", null, "brood_parasitism");
            this._pushState(false);
            this._later(() => {
              this._showModal({
                kicker: "技能联动 心理战 + 育幼寄生 + 饥饿机制",
                title: "连招大成！对手被心理战封锁，饥饿掉至 1 血！",
                body: "你的育幼寄生回复 +2 并打掉对手 1 血，紧接着心理战让对手连续 2 回合无法捕食，触发饥饿再扣 1 血（剩 1 血）！另外，所有动物还拥有自我清洁（下回合防寄生虫捕食）。",
                btnText: "最后一步：体验开局迁徙并获胜",
                onConfirm: () => this._m2HerbStep5()
              });
            }, 900);
          }, 900);
        }
      };
      this.syncHighlights();
    },

    _m2HerbStep5() {
      this.game.myPrompt = {
        id: this.promptSeq++, pid: 1, kind: "opening",
        title: "开局选项：体验迁徙",
        options: [
          { value: "migrate", label: "迁徙", color: "sky", tip: "放弃本回合常规操作：未来3回合不能被指定为寄生虫新目标；若已被寄生则下回合免寄生捕食且+3血。" },
          { value: "skip", label: "跳过", color: "default", tip: "进入常规行动" }
        ]
      };
      this._pushState(false);
      this._showStepHint("步骤 5/5：点击开局选项「迁徙」，安全度过回合，看饥饿的对手如何收场！");
      this.expected = {
        kind: "opening", value: "migrate",
        wrongTip: "请点击高亮的「迁徙」按钮",
        onMatch: () => {
          const me = this.game.players[1];
          const ai = this.game.players[0];
          me.migrateImmuneUntilRound = 6;
          this._addLog("🌊 你发动迁徙，获得 3 回合防寄生护盾！", "heal");
          this._emitAction(1, 1, "buff", "shield", "迁徙护盾（3回合防新寄生）", null, "migrate");
          this._pushState(false);
          this._later(() => {
            // 第 4 回合：AI 鸟类再次捕食失败，直接饥饿至 0 灭绝
            this.game.roundNum = 4;
            this.game.activePid = 0;
            ai.hp = 0; ai.alive = false; ai.deathRound = 4;
            this._addLog("=== 第 4 回合开始 ===", "round");
            this._addLog("陪练AI(鸟类) 饥肠辘辘扑空，连续未成功捕食再次触发饥饿 -1 → 0 灭绝！", "death");
            this._addLog("🎉 你依靠防御与策略拖垮掠食者，获得通用胜利！", "round");
            this._emitAction(0, 0, "attack", "cross", "掠食者饥饿灭绝 → 食草动物胜利！", null, "death");
            this._pushState(false);
            Sound.play("win");
            this._later(() => {
              this._showModal({
                kicker: "第 3/4 局胜利 食草动物技能掌握",
                title: "以柔克刚！食草动物生存套路全部上手",
                body: "食草动物虽然不能直接反杀食肉动物，但通过【绝地反击 → 心理战 → 防御 → 育幼寄生 → 迁徙/自我清洁】的组合，完全能逼迫掠食者陷入饥饿危机。",
                btnText: "开始第 4 局：食肉动物（哺乳类）",
                onConfirm: () => this._m2CarnStep1()
              });
            }, 900);
          }, 1000);
        }
      };
      this.syncHighlights();
    },

    // --- 板块二 第 4 局：食肉动物（哺乳类）—— 潜行伏击 + 捕食 + 埋下伏笔！---
    _m2CarnStep1() {
      this._updateBar("第 4/4 局 食肉动物技能");
      const players = [
        makePlayer({ pid: 0, name: "你", isSelf: true, species: "哺乳类", role: "食肉动物", hp: 4, attributes: ["耐寒", "K策略"] }),
        makePlayer({ pid: 1, name: "陪练AI", species: "两栖类", role: "食草动物", hp: 5 })
      ];
      this.game = makeBaseGame({
        roundNum: 1, activePid: 0, viewerPid: 0,
        plantProsperityDisabled: true, players
      });
      this._addLog("=== 板块二 第 4/4 局：食肉动物技能教学（无地质环境）===", "round");
      this._addLog("本局你扮演哺乳类 食肉，面对 5 血的两栖类 食草。", "info");
      this.game.myPrompt = {
        id: this.promptSeq++, pid: 0, kind: "action",
        title: "你的回合：哺乳类（食肉动物）", actionsLeft: 3,
        options: [
          { type: "stealth_ambush", label: "潜行伏击", tip: "食肉动物特有：放弃本回合捕食，暗中锁定一名食草动物；下回合对其捕食固定造成 -3 血、自身 +2 血，无视防御/绝地反击/飞行/贝壳（冷却1回合）。", color: "purple", needsTarget: true, validTargets: [1], enabled: true },
          { type: "animal_prey", label: "捕食", tip: "捕食食草动物。", color: "danger", needsTarget: true, validTargets: [1], enabled: true },
          { type: "end_turn", label: "结束本回合", tip: "结束行动", color: "dark", needsTarget: false, enabled: true }
        ]
      };
      this._pushState(true);
      this._showStepHint("步骤 1/3：先点击食肉专属技能「潜行伏击」，暗中锁定西谷的「两栖类」！其他玩家看不到你的伏击标记。");
      this.expected = {
        kind: "action", actionType: "stealth_ambush", targetId: 1,
        wrongTip: "请先点击「潜行伏击」，再点击两栖类卡牌",
        onMatch: () => {
          const me = this.game.players[0];
          me.stealthAmbushTargetId = 1;
          me.stealthAmbushRound = 2;
          this._addLog("🥷 你暗中对陪练AI(两栖类) 发动了潜行伏击（仅自己可见），下回合捕食将造成致命一击！", "skill");
          this._emitAction(0, 1, "special", "ambush", "潜行伏击已暗中锁定目标", null, "stealth_ambush");
          this._pushState(false);
          this._later(() => {
            this._showModal({
              kicker: "技能解析 潜行伏击",
              title: "暗中锁定成功！下回合将打出破防重击",
              body: "潜行伏击放弃本回合捕食，换取下回合对目标的强力偷袭：固定造成 -3 血、自身 +2 血，并且完全无视对方的防御、绝地反击、鸟类飞行、环节闪避与软体动物贝壳（仅会被心理战打断）。",
              btnText: "进入第 2 回合：发动伏击捕食",
              onConfirm: () => this._m2CarnStep2()
            });
          }, 800);
        }
      };
      this.syncHighlights();
    },

    _m2CarnStep2() {
      this.game.roundNum = 2;
      this.game.activePid = 0;
      this._addLog("=== 第 2 回合开始 ===", "round");
      this.game.myPrompt = {
        id: this.promptSeq++, pid: 0, kind: "action",
        title: "你的回合：哺乳类（潜行伏击已就绪！）", actionsLeft: 3,
        options: [
          { type: "animal_prey", label: "捕食", tip: "触发潜行伏击：固定对目标造成 -3 血、自身 +2 血！", color: "danger", needsTarget: true, validTargets: [1], enabled: true },
          { type: "end_turn", label: "结束本回合", tip: "结束行动", color: "dark", needsTarget: false, enabled: true }
        ]
      };
      this._pushState(false);
      this._showStepHint("步骤 2/3：潜行伏击已就绪！点击「捕食」→ 点击「两栖类」，打出 -3 血爆发！");
      this.expected = {
        kind: "action", actionType: "animal_prey", targetId: 1,
        wrongTip: "请先点击「捕食」，再点击两栖类卡牌",
        onMatch: () => {
          const me = this.game.players[0];
          const prey = this.game.players[1];
          me.stealthAmbushTargetId = null;
          me.stealthAmbushRound = null;
          me.hp = 6;
          prey.hp = 2;
          this._addLog("🥷 潜行伏击爆发！你对陪练AI(两栖类) 造成 3 点破防伤害（5 → 2），自身回复 +2 → 6！", "damage");
          this._emitAction(0, 1, "attack", "ambush", "潜行伏击爆发！-3血 / 自身+2", null, "stealth_ambush");
          this._pushState(false);
          this._later(() => {
            this._showModal({
              kicker: "效果解析 伏击爆发",
              title: "重创对手！现在对手只剩 2 血，进入下回合收尾",
              body: "潜行伏击直接打掉对手 3 点血量且让你回到满血 6 点。下回合伏击处于冷却中，我们用一次普通捕食试试看会发生什么！",
              btnText: "进入第 3 回合：普通捕食",
              onConfirm: () => this._m2CarnStep3()
            });
          }, 900);
        }
      };
      this.syncHighlights();
    },

    _m2CarnStep3() {
      this.game.roundNum = 3;
      this.game.activePid = 0;
      this._addLog("=== 第 3 回合开始 ===", "round");
      this.game.myPrompt = {
        id: this.promptSeq++, pid: 0, kind: "action",
        title: "你的回合：哺乳类（食肉动物）", actionsLeft: 3,
        options: [
          { type: "animal_prey", label: "捕食", tip: "普通捕食食草动物。", color: "danger", needsTarget: true, validTargets: [1], enabled: true },
          { type: "end_turn", label: "结束本回合", tip: "结束行动", color: "dark", needsTarget: false, enabled: true }
        ]
      };
      this._pushState(false);
      this._showStepHint("步骤 3/3：点击普通「捕食」→ 点击 2 血的「两栖类」，仔细观察本次伤害数值！");
      this.expected = {
        kind: "action", actionType: "animal_prey", targetId: 1,
        wrongTip: "请先点击「捕食」，再点击两栖类卡牌",
        onMatch: () => {
          const prey = this.game.players[1];
          prey.hp = 0; prey.alive = false; prey.deathRound = 3;
          this._addLog("🐺 你(哺乳类) 普通捕食陪练AI(两栖类 脊椎动物)，触发哺乳类天赋伤害 +1，共造成 -2 血 → 0 灭绝！", "damage");
          this._addLog("🎉 你击败了对手，完成全部技能教学！", "round");
          this._emitAction(0, 1, "attack", "sword", "哺乳类捕食脊椎动物：-2 血！", null, "predation");
          this._pushState(false);
          Sound.play("win");
          this._later(() => {
            this._showModal({
              kicker: "悬念伏笔 板块二完成！",
              title: "等等！刚才普通捕食为什么直接扣了对手 2 点血？",
              body: "此前几次普通捕食操作都是令对方 -1 血，但刚才你扮演的哺乳类并没有使用潜行伏击，却通过普通捕食直接让两栖类（脊椎动物）掉了 2 血并瞬间灭绝！\n\n为什么哺乳类捕食脊椎动物会导致伤害 +1？这就涉及到各个物种特有的天赋与开局随机分配的属性了！",
              btnText: "揭晓答案：进入板块三（天赋与属性）",
              onConfirm: () => this.runModule(2)
            });
          }, 950);
        }
      };
      this.syncHighlights();
    },

    // ========================================================================
    // 板块三：物种天赋与开局随机属性（典型天赋实操 + 悬停提示 + 全部属性介绍）
    // ========================================================================
    _startModule3() {
      this._updateBar("典型天赋实操 1/4 两栖与哺乳");
      const players = [
        makePlayer({ pid: 0, name: "你", isSelf: true, species: "两栖类", role: "食肉动物", hp: 4, attributes: ["食肉", "喜湿"] }),
        makePlayer({ pid: 1, name: "陪练AI", species: "节肢动物", role: "食草动物", hp: 2 })
      ];
      this.game = makeBaseGame({
        roundNum: 1, activePid: 0, viewerPid: 0,
        plantProsperityDisabled: true, players
      });
      this._addLog("=== 板块三 物种天赋与属性：演练 1/4（两栖类 & 哺乳类）===", "round");
      this._pushState(true);
      this._showModal({
        kicker: "板块三 物种天赋与属性",
        title: "每个物种都有源自真实生物学的独特天赋！",
        body: "《竞生岛》共有 12 种生物，你无需死记硬背——随时将鼠标悬停在任意物种卡牌或技能按钮上（手机端点击卡牌/长按技能），就能立刻查看完整天赋与规则！\n\n先揭晓刚才的伏笔：哺乳类捕食脊椎动物伤害 +1，而两栖类捕食无脊椎动物伤害 +1。现在你扮演两栖类，亲自试试捕食 2 血的无脊椎动物（节肢动物）！",
        bio: "两栖类是最早登陆的脊椎动物，以昆虫、节肢等无脊椎动物为主要猎物；哺乳类拥有高效恒温代谢与发达神经系统，在捕食脊椎动物时极具统治力。",
        btnText: "实操验证：两栖类捕食无脊椎",
        onConfirm: () => {
          this.game.myPrompt = {
            id: this.promptSeq++, pid: 0, kind: "action",
            title: "天赋演练：两栖类（可先悬停卡牌查看天赋）", actionsLeft: 3,
            options: [
              { type: "animal_prey", label: "捕食", tip: "两栖类天赋：捕食无脊椎动物（软体/环节/节肢）基础伤害 +1（即 -2 血）！", color: "danger", needsTarget: true, validTargets: [1], enabled: true }
            ]
          };
          this._pushState(false);
          this._showStepHint("小提示：鼠标悬停任意卡牌可查看天赋！请点击「捕食」→ 选中 2 血的「节肢动物（无脊椎）」。");
          this.expected = {
            kind: "action", actionType: "animal_prey", targetId: 1,
            wrongTip: "请点击「捕食」并选择节肢动物卡牌",
            onMatch: () => {
              const prey = this.game.players[1];
              prey.hp = 0; prey.alive = false; prey.deathRound = 1;
              this.game.players[0].hp = 5;
              this._addLog("🐸 你(两栖类) 触发天赋捕食无脊椎伤害+1，对节肢动物造成 -2 血直接淘汰！", "damage");
              this._emitAction(0, 1, "attack", "sword", "两栖天赋生效：-2 血！", null, "predation");
              this._pushState(false);
              this._later(() => this._m3ReptileDemo(), 950);
            }
          };
          this.syncHighlights();
        }
      });
    },

    _m3ReptileDemo() {
      this._updateBar("典型天赋实操 2/4 爬行类羊膜卵");
      const players = [
        makePlayer({ pid: 0, name: "陪练AI", species: "哺乳类", role: "食肉动物", hp: 4 }),
        makePlayer({ pid: 1, name: "你", isSelf: true, species: "爬行类", role: "食草动物", hp: 4, attributes: ["食草", "耐热"], amnioticEggUsed: false })
      ];
      this.game = makeBaseGame({
        roundNum: 2, activePid: 0, viewerPid: 1,
        plantProsperityDisabled: true, players
      });
      this._addLog("=== 天赋演练 2/4：爬行类【羊膜卵】===", "round");
      this._pushState(true);
      // 先给出清晰过渡弹窗，让玩家看清当前满血状态，再演示受击进入濒死并触发羊膜卵孵化
      this._showModal({
        kicker: "天赋演练 2/4 · 爬行类【羊膜卵】",
        title: "准备好了吗？接下来演示爬行类的绝境保命技",
        body: "你现在是 4 血的【爬行类】。\n\n马上陪练 AI（哺乳类，捕食脊椎动物伤害额外 +1，共造成 2 点伤害）会对你发动捕食，把你的血量打到 2 血（≤ 2 濒死线），从而触发【孵化羊膜卵】！",
        docked: true,
        btnText: "明白了，看它攻过来 →",
        onConfirm: () => {
          this._showStepHint("注意看棋盘：陪练 AI（哺乳类）正在扑向你的爬行类……");
          this._later(() => {
            const me = this.game.players[1];
            me.hp = 2;
            this._addLog("陪练AI(哺乳类) 对你发动捕食（脊椎增伤 -2 血），你的爬行类血量降至 2 血（进入濒死状态 ≤ 2）！", "warn");
            this._emitAction(0, 1, "attack", "sword", "哺乳类重击 -2（濒死！）", null, "predation");
            this._pushState(false);
            this._later(() => {
              this.game.myPrompt = {
                id: this.promptSeq++, pid: 1, kind: "modal",
                title: "濒死触发！是否孵化【羊膜卵】？",
                desc: "你的爬行类血量已降至 2（≤2 濒死线）。爬行类专属被动：整局游戏限 1 次，可随时孵化羊膜卵，立刻回复 +3 血！",
                options: [
                  { value: "hatch", label: "孵化羊膜卵（立刻 +3 血）", primary: true },
                  { value: "skip", label: "暂不孵化", primary: false }
                ]
              };
              this._pushState(false);
              this._showStepHint("爬行类进入濒死状态（≤2血）！点击弹窗中「孵化羊膜卵」，体验绝地回血！");
              this.syncHighlights();
            }, 1050);
          }, 800);
        }
      });
      this.expected = {
        kind: "modal", value: "hatch",
        wrongTip: "请点击高亮的「孵化羊膜卵」按钮",
        onMatch: () => {
          const me = this.game.players[1];
          me.hp = 5;
          me.amnioticEggUsed = true;
          this._addLog("🥚 你(爬行类) 孵化【羊膜卵】，血量 +3 → 5！绝处逢生！", "heal");
          this._emitAction(1, 1, "heal", "egg", "孵化羊膜卵 +3 血！", null, "hatch");
          this._pushState(false);
          this._later(() => {
            this._showModal({
              kicker: "天赋解析 爬行类【羊膜卵】",
              title: "瞬间回血 +3！爬行类的保命王牌",
              body: "只要爬行类血量降到 ≤ 2（无论是否在自己回合内），都会弹出孵化羊膜卵选项，一次性回复 +3 血（整局限 1 次）。",
              bio: "爬行类是地球上最早的羊膜动物，羊膜卵自带羊水与坚韧保护壳，彻底摆脱了繁殖对水环境的限制，因此在演化史上实现了真正的陆地征服。",
              btnText: "下一个天赋：软体动物贝壳",
              onConfirm: () => this._m3MolluskDemo()
            });
          }, 850);
        }
      };
      this.syncHighlights();
    },

    _m3MolluskDemo() {
      this._updateBar("典型天赋实操 3/4 软体动物贝壳");
      const players = [
        makePlayer({ pid: 0, name: "陪练AI", species: "鸟类", role: "食肉动物", hp: 4 }),
        makePlayer({ pid: 1, name: "你", isSelf: true, species: "软体动物", role: "食草动物", hp: 4, attributes: ["喜湿", "r策略"], hasShell: true })
      ];
      this.game = makeBaseGame({
        roundNum: 2, activePid: 0, viewerPid: 1,
        plantProsperityDisabled: true, players
      });
      this._addLog("=== 天赋演练 3/4：软体动物贝壳===", "round");
      this._addLog("上一回合你未受到任何伤害，软体动物自动制造了贝壳护盾（卡牌上可见“贝壳”徽章）。", "info");
      this._pushState(true);
      this._showModal({
        kicker: "天赋演练 3/4 软体动物贝壳",
        title: "先看看你卡牌上的「贝壳」状态徽章！",
        body: "软体动物只要本回合未受到任何伤害，回合末就会自动造出一枚贝壳，在下回合免费抵御任意一次伤害（包括捕食、地质灾害或瘟疫！仅潜行伏击可绕过，且贝壳会保留）。\n\n点击下方按钮，看陪练 AI 攻击你的贝壳会发生什么！",
        bio: "软体动物（如贝类、鹦鹉螺）的外套膜能分泌碳酸钙形成坚硬贝壳，是寒武纪以来最经典的防御演化策略之一。",
        btnText: "让陪练 AI 发动捕食测试贝壳",
        onConfirm: () => {
          this._showStepHint("注意看棋盘：陪练 AI（鸟类）正蓄力向你的软体动物发动捕食……");
          this._later(() => {
            const me = this.game.players[1];
            me.hasShell = false;
            this._addLog("🐚 陪练AI(鸟类) 发动捕食，你的软体动物触发贝壳完全抵御了本次伤害！（0 伤害）", "heal");
            this._emitAction(1, 1, "buff", "shield", "贝壳抵御伤害！（0 伤）", null, "shell_block");
            this._pushState(false);
            this._later(() => {
              this._showModal({
                kicker: "效果验证 贝壳挡伤成功",
                title: "毫发无伤！贝壳帮你挡下了完整一次攻击",
                body: "只要下一回合你再次保持不受伤，软体动物又会重新造出新贝壳。接下来看看植物界最极端的两位代表：被子植物与苔藓！",
                btnText: "进入天赋演练 4/4：被子植物 vs 苔藓",
                onConfirm: () => this._m3AngioMossDemo()
              });
            }, 1150);
          }, 1100);
        }
      });
    },

    _m3AngioMossDemo() {
      this._updateBar("典型天赋实操 4/4 被子植物与苔藓");
      const players = [
        makePlayer({ pid: 0, name: "你", isSelf: true, species: "被子植物", role: "植物", hp: 4, attributes: ["耐热", "喜湿"] }),
        makePlayer({ pid: 1, name: "陪练AI", species: "苔藓", role: "植物", hp: 3 })
      ];
      this.game = makeBaseGame({
        roundNum: 1, activePid: 0, viewerPid: 0,
        plantProsperityDisabled: true, players
      });
      this._addLog("=== 天赋演练 4/4：被子植物（竞争翻倍）vs 苔藓 ===", "round");
      this.game.myPrompt = {
        id: this.promptSeq++, pid: 0, kind: "action",
        title: "天赋演练：被子植物（植物）", actionsLeft: 3,
        options: [
          { type: "compete", label: "种间竞争", tip: "被子植物天赋：种间竞争伤害翻倍（大者-1 / 小者-3，平局各-2）！", color: "danger", needsTarget: true, validTargets: [1], enabled: true }
        ]
      };
      this._pushState(true);
      this._showStepHint("点击「种间竞争」→ 选中「苔藓（3血）」，检验被子植物种间竞争伤害翻倍的威力！");
      this.expected = {
        kind: "action", actionType: "compete", targetId: 1,
        wrongTip: "请先点击「种间竞争」，再点击苔藓卡牌",
        onMatch: () => {
          const me = this.game.players[0];
          const moss = this.game.players[1];
          me.hp = 3;
          moss.hp = 0; moss.alive = false; moss.deathRound = 1;
          this._addLog("🎲 被子植物种间竞争（伤害翻倍）：你 6 点 vs 苔藓 2 点！你 -1 → 3，苔藓 -3 → 0 瞬间出局！", "damage");
          this._emitAction(0, 1, "compete", "dice", "被子植物竞争翻倍：-3 血秒杀！", { actor: 6, target: 2 }, "compete");
          this._pushState(false);
          this._later(() => {
            this._showModal({
              kicker: "天赋解析 被子植物 & 苔藓",
              title: "一击 -3 血！被子植物的竞争统治力",
              body: "被子植物种间竞争伤害翻倍且被捕食 25% 免伤，但代价是瘟疫伤害翻倍；而苔藓在有其他植物竞争时每回合自动 -0.5 血，却能免疫除西伯利亚火山外几乎所有地质灾害！",
              bio: "被子植物（开花植物）拥有高效的导管与双受精机制，迅速占据了现代陆地生态主导权；苔藓结构原始但生命力极强。其他物种（如鸟类50%飞行免伤、节肢免疫所有地质伤害等）均可在实战中悬停卡牌随时查看。",
              btnText: "查看全部开局随机属性",
              onConfirm: () => this._m3ShowAllAttributes()
            });
          }, 1200);
        }
      };
      this.syncHighlights();
    },

    _m3ShowAllAttributes() {
      this._updateBar("开局随机属性总览（含 r/K 策略）");
      this._showModal({
        kicker: "基础三 开局随机属性（共 4 组互斥对）",
        title: "所有角色开局均随机获得 2 项独立隐藏属性",
        body: "每局开始时，包括食肉/食草动物在内的全部 9 名角色，都会从以下 4 组互斥属性对中随机抽选 2 组各得 1 项（「食草/食肉」是阵营身份，不再占用属性位）。这些属性开局仅自己可见，会在对应地质事件中决定你的命运：",
        attrTable: [
          { pair: "1. 耐热 vs 耐寒", desc: "关联休伦冰河期与古新世始新世极热事件的免疫或加重伤害。" },
          { pair: "2. 喜湿 vs 喜干", desc: "关联卡尼期洪积事件与石炭纪雨林崩溃事件的免疫或加重伤害。" },
          { pair: "3. 适应高氧 vs 适应低氧", desc: "关联大氧化事件与泥盆纪海洋富营养化事件的伤害判定。" },
          { pair: "4. r策略 vs K策略", desc: "关联早三叠世生物复苏事件（r策略 +1.5，无此组 +0.5）与大奥陶纪生物辐射事件（K策略 +1.5，无此组 +0.5）。" }
        ],
        bio: "生态学核心概念r/K选择理论：r策略生物（如蒲公英、蝗虫、鼠类）繁殖极快、世代短，擅长在大灭绝后的空旷环境中迅速扩张；K策略生物（如大象、鲸、大型乔木）繁殖慢但竞争力强、寿命长，擅长在稳定饱和的生态系统中占据优势生态位。",
        btnText: "进入基础四：地质年代、事件与瘟疫",
        onConfirm: () => this.runModule(3)
      });
    },

    // ========================================================================
    // 板块四：地质年代、地质事件与瘟疫 → 引导点击《规则速查》结束教程
    // ========================================================================
    _startModule4() {
      this._updateBar("环境演化 1/4 地质年代");
      const players = [
        makePlayer({ pid: 0, name: "AI-哺乳类", species: "哺乳类", role: "食肉动物", hp: 4, attributes: ["耐寒", "K策略"], attrsHidden: false }),
        makePlayer({ pid: 1, name: "你", isSelf: true, species: "苔藓", role: "植物", hp: 4, attributes: ["耐寒", "喜干"] }),
        makePlayer({ pid: 2, name: "AI-蕨类", species: "蕨类植物", role: "植物", hp: 4, attributes: ["耐热", "喜湿"], attrsHidden: false })
      ];
      this.game = makeBaseGame({
        roundNum: 1, activePid: null, viewerPid: 1,
        plantProsperityDisabled: true, players
      });
      this._addLog("=== 板块四：地质年代、地质事件与瘟疫（全假随机演示）===", "round");
      this._addLog("本局你扮演苔藓（隐藏属性：耐寒、喜干），同场展示 AI 哺乳类（耐寒）与 AI 蕨类植物（耐热）。", "info");
      this._pushState(true);
      this._showModal({
        kicker: "板块四 地质年代、事件与瘟疫",
        title: "见证大自然的伟力：属性与天赋如何决定生死",
        body: "本局你扮演苔藓，携带属性「耐寒 + 喜干」。为了方便观察，我们暂时公开了同场 AI 的属性。下面你将依次亲身经历：地质年代、冰河期、西伯利亚火山大爆发与随机瘟疫！",
        btnText: "第 1 幕：刷新地质年代「白垩纪」",
        onConfirm: () => this._m4EraStep()
      });
    },

    _m4EraStep() {
      this.game.currentEra = "白垩纪";
      this.game.currentEraBuffs = ["哺乳类"];
      this.game.players[0].hp = 5;
      this._addLog("⏳ 地质年代刷新：白垩纪！受惠物种哺乳类血量 +1 → 5！", "env");
      this._emitBanner("era", "白垩纪降临", "该地质年代的繁盛物种获得演化红利", "受惠(+1)：哺乳类", { eraName: "白垩纪" });
      this._pushState(false);
      this._later(() => {
        this._showModal({
          kicker: "环境解析 1/4 地质年代",
          title: "白垩纪降临，哺乳类获得 +1 血增益！",
          body: "每回合开始都会刷新九大地质年代之一（如奥陶纪、泥盆纪、侏罗纪、白垩纪等），对应在历史上繁盛的物种会自动获得 +1 血增益（注意：地质年代与地质事件可以同时叠加生效）。",
          btnText: "第 2 幕：触发「休伦冰河期」（属性判定）",
          onConfirm: () => this._m4IceAgeStep()
        });
      }, 1700);
    },

    _m4IceAgeStep() {
      this._updateBar("环境演化 2/4 属性与冰河期");
      this.game.roundNum = 2;
      this.game.currentEvent = "休伦冰河期";
      this.game.currentEventDesc = TUT_EVENT_DESC["休伦冰河期"];
      // 你（苔藓 耐寒）免疫；哺乳类（耐寒）免疫；蕨类（耐热）重创 -1.5 → 2.5
      this.game.players[2].hp = 2.5;
      this._addLog("❄️ 地质事件触发：休伦冰河期！你(耐寒)与哺乳类(耐寒)免疫；蕨类植物(耐热) 受到 -1.5 血重创 → 2.5！", "damage");
      this._emitBanner("event", "休伦冰河期", "全球急剧降温冰封，耐寒者免疫，无耐寒 -1，耐热者反受 -1.5 重创", "耐寒免疫 耐热 -1.5", { eventName: "休伦冰河期" });
      this._pushState(false);
      this._later(() => {
        this._showModal({
          kicker: "环境解析 2/4 开局属性 × 地质事件",
          title: "耐寒让你毫发无伤，耐热的蕨类却惨遭 -1.5 血！",
          body: "这就是开局随机属性的核心作用：面对休伦冰河期，拥有「耐寒」属性直接免疫，无耐寒者 -1 血，而拥有相反属性「耐热」者会受到更严重的 -1.5 血惩罚！同理，喜湿/喜干对应卡尼期洪积，高氧/低氧对应大氧化与富营养化事件。",
          bio: "约 24 亿年前的休伦冰河期是地球历史上最漫长的冰期之一，低温筛选淘汰了大量不耐寒的原始生物。",
          btnText: "第 3 幕：触发「西伯利亚火山大爆发」",
          onConfirm: () => this._m4VolcanoStep()
        });
      }, 1700);
    },

    _m4VolcanoStep() {
      this._updateBar("环境演化 3/4 苔藓与西伯利亚火山");
      this.game.roundNum = 3;
      this.game.currentEvent = "西伯利亚火山大爆发";
      this.game.currentEventDesc = TUT_EVENT_DESC["西伯利亚火山大爆发"];
      // 哺乳类(食肉) -1 → 4；苔藓 4 → ceil(4*0.25)=1；蕨类不受火山影响
      this.game.players[0].hp = 4;
      this.game.players[1].hp = 1;
      this._addLog("🌋 地质事件触发：西伯利亚火山大爆发！食肉动物(哺乳类) -1 → 4；你的苔藓血量骤降至 25% 向上取整（4 → 1）！", "damage");
      this._emitBanner("event", "西伯利亚火山大爆发", "海量二氧化硫与火山灰遮蔽天日！食肉动物 -1，苔藓血量骤降至 25%（向上取整）", "食肉 -1 苔藓 4→1", { eventName: "西伯利亚火山大爆发" });
      this._pushState(false);
      this._later(() => {
        this._showModal({
          kicker: "环境解析 3/4 物种天赋 × 地质灾变",
          title: "惊险！免疫几乎所有灾害的苔藓，唯独在火山中瞬间残血！",
          body: "你的苔藓血量直接从 4 血暴跌至 1 血（4 × 25% 向上取整 = 1），同时所有食肉动物也会 -1 血。",
          bio: "苔藓虽然生命力顽强、可以抵御几乎所有自然灾害，但却因缺乏角质层保护而对二氧化硫极度敏感，因此在“西伯利亚火山大爆发”的酸雨与硫化物毒雾中会遭到毁灭性冲击。",
          btnText: "第 4 幕：触发每 3 回合的「随机瘟疫」",
          onConfirm: () => this._m4PlagueStep()
        });
      }, 1800);
    },

    _m4PlagueStep() {
      this._updateBar("环境演化 4/4 随机瘟疫");
      // 先模拟苔藓回血至 2，再吃植物瘟疫 -1 剩 1，展示蕨类免疫植物瘟疫
      this.game.players[1].hp = 2;
      this._pushState(false);
      this._later(() => {
        this.game.currentPlague = "植物";
        this.game.players[1].hp = 1;
        this._addLog("☣️ 第 3 回合随机瘟疫爆发：植物瘟疫！你(苔藓) 血量 -1 → 1；AI-蕨类因天赋免疫植物瘟疫毫发无伤！", "damage");
        this._emitBanner("plague", "植物瘟疫爆发", "每 3 回合随机席卷一个生物大类（植物/无脊椎/脊椎/寄生虫）", "受感染群体 -1（蕨类免疫）", {
          plagueDamages: [{ pid: 1, delta: 1 }]
        });
        this._pushState(false);
        this._later(() => {
          this._showModal({
            kicker: "基础教程完成！",
            title: "恭喜完成基础教程！你已经可以开局对战了",
            body: "你已经掌握了四大胜利条件、基础技能、物种天赋、4 组随机属性（含 r/K 策略）与地质灾变。接下来推荐体验进阶教程（4 关，与基础篇零重叠）：掌握习得防线、寄生反制、互利共生与连续多回合 9 人残局实战！",
            bullets: [
              "进阶一：植物习得防线与自我清洁（释放毒素、食肉者与自我清洁）。",
              "进阶二：寄生与反制实战（亲手体验免疫防御、天然驱虫剂、寄生特化与宿主继任）。",
              "进阶三：互利共生与似然竞争（兼性/专性共生结盟、生态代价与似然竞争反击）。",
              "进阶四：9 人残局多回合剧本（全场无遮挡视野，连续 3 回合与 AI 协同配合逆转取胜）。"
            ],
            btnText: "继续挑战：进阶教程（4 关）",
            onConfirm: () => this.runModule(4)
          });
        }, 1700);
      }, 250);
    }
,

    // ========================================================================
    // 进阶一（idx=4）：习得防线与阵营蜕变（零重叠：释放毒素 / 食肉者 / 自我清洁 / 免疫 / 驱虫 / 寄生特化）
    // ========================================================================
    _startAdvModule1() {
      this._updateBar("进阶一 1/2 释放毒素与食肉者");
      const players = [
        makePlayer({ pid: 0, name: "陪练AI-食草", species: "爬行类", role: "食草动物", hp: 3, attributes: ["耐热", "r策略"] }),
        makePlayer({ pid: 1, name: "你", isSelf: true, species: "蕨类植物", role: "植物", hp: 4, attributes: ["喜湿", "K策略"] })
      ];
      this.game = makeBaseGame({
        roundNum: 2, activePid: 0, viewerPid: 1,
        plantProsperityDisabled: true, players
      });
      this._addLog("=== 进阶一：习得防线与阵营蜕变（基础篇未涵盖技能）===", "round");
      this._pushState(true);
      this._showModal({
        kicker: "进阶一 1/2 植物习得防线（释放毒素 & 食肉者）",
        title: "植物并非只能挨打：以毒攻毒，甚至反客为主！",
        body: "基础篇已学过核心主动技，进阶篇专攻高阶习得技能与阵营蜕变。现在陪练AI(爬行类)正要捕食你，且此前已对你造成过 1 点伤害——此时你可以主动承受 2 伤来发动释放毒素，同时顺势满足「累计受同动物 ≥3 伤」解锁食肉者！",
        bio: "自然界中，许多植物会合成次生代谢毒素抵御啃食；而捕蝇草、猪笼草等食虫植物更演化出捕食动物的能力。",
        btnText: "接受捕食，触发释放毒素抉择",
        onConfirm: () => {
          this.game.myPrompt = {
            id: this.promptSeq++, pid: 1, kind: "modal",
            title: "遭到陪练AI(爬行类) 捕食！",
            desc: "当前血量：4。是否发动释放毒素？（本次承受 2 点伤害，习得针对「爬行类」的毒素，后续再被其捕食可反伤并禁捕 1 次；同时累计伤害达 3 点将解锁食肉者！）",
            options: [
              { label: "🧪 发动释放毒素（受 2 伤并习得）", value: "toxin", primary: true },
              { label: "常规承受 -1 血（教学请选释放毒素）", value: "none" }
            ]
          };
          this._pushState(false);
          this._showStepHint("在弹窗中选择「发动释放毒素」，同时习得毒素并解锁食肉者！");
          this.expected = {
            kind: "modal", value: "toxin",
            wrongTip: "本步请点击「发动释放毒素」体验习得反制",
            onMatch: () => {
              this.game.players[1].hp = 2;
              this.game.players[1].learnedToxins = ["爬行类"];
              this.game.players[0].hp = 4;
              this.game.roundNum = 3;
              this.game.activePid = 1;
              this._addLog("🧪 你发动释放毒素（4→2），习得针对爬行类的毒素，并累计受其伤害 ≥3 解锁食肉者！", "skill");
              this._emitAction(1, 0, "special", "toxin", "习得毒素并解锁食肉者", null, "toxin");
              this.game.myPrompt = {
                id: this.promptSeq++, pid: 1, kind: "action",
                title: "第 3 回合：蕨类植物（已解锁食肉者）", actionsLeft: 3,
                options: [
                  { type: "carnivore_plant", label: "🪴 食肉者捕食", tip: "反过来捕食曾累计对自己造成≥3伤的动物（目标-1、自身+1，当回合无光合，冷却1回合）。", color: "danger", needsTarget: true, validTargets: [0], enabled: true }
                ]
              };
              this._pushState(false);
              this._showStepHint("进入第 3 回合！点击「食肉者捕食」→ 选中「陪练AI-食草」，亲手体验植物反杀动物！");
              this.expected = {
                kind: "action", actionType: "carnivore_plant", targetId: 0,
                wrongTip: "请点击「食肉者捕食」并选中陪练AI-食草",
                onMatch: () => {
                  this.game.players[0].hp = 3;
                  this.game.players[1].hp = 3;
                  this._addLog("🪴 你发动食肉者捕食反咬爬行类！目标 -1 → 3，自身 +1 → 3（当回合暂停光合）！", "skill");
                  this._emitAction(1, 0, "attack", "sprout", "食肉者反杀：-1 / +1", null, "carnivore_plant");
                  this._pushState(false);
                  this._later(() => this._adv1AntiParasiteDemo(), 1000);
                }
              };
              this.syncHighlights();
            }
          };
          this.syncHighlights();
        }
      });
    },

    _adv1AntiParasiteDemo() {
      this._updateBar("进阶一 2/2 自我清洁");
      const players = [
        makePlayer({ pid: 0, name: "AI-寄生虫", species: "寄生虫", role: "寄生虫", hp: 2, finalHostId: 1 }),
        makePlayer({ pid: 1, name: "你", isSelf: true, species: "哺乳类", role: "食草动物", hp: 3, attributes: ["耐寒", "K策略"], learnedImmuneCount: 1 })
      ];
      this.game = makeBaseGame({
        roundNum: 4, activePid: 1, viewerPid: 1,
        plantProsperityDisabled: true, players
      });
      this._addLog("面对寄生虫骚扰，你可以通过自我清洁卡死对方回血节奏，并依靠免疫防御将其彻底驱逐！", "info");
      this.game.myPrompt = {
        id: this.promptSeq++, pid: 1, kind: "action",
        title: "你的回合：哺乳类（对抗寄生虫）", actionsLeft: 3,
        options: [
          { type: "self_clean", label: "🧼 自我清洁", tip: "动物主动技能：下回合完全免疫寄生虫捕食，常用来让缺血的寄生虫饥饿扣血。", color: "emerald", needsTarget: false, validTargets: [], enabled: true }
        ]
      };
      this._pushState(true);
      this._showStepHint("点击「自我清洁」，观察自己获得清洁护盾，让寄生虫下回合无从下口！");
      this.expected = {
        kind: "action", actionType: "self_clean",
        wrongTip: "请点击「自我清洁」按钮",
        onMatch: () => {
          this.game.players[1].selfCleanImmuneRound = 5;
          this._addLog("🧼 你发动自我清洁！第 5 回合将完全免疫寄生虫捕食！", "heal");
          this._emitAction(1, 1, "buff", "clean", "自我清洁：下回合免寄生", null, "self_clean");
          this._pushState(false);
          this._later(() => {
            this._showModal({
              kicker: "进阶一完成 · 技能解析：自我清洁",
              title: "清洁护盾生效！下回合完全免疫寄生虫",
              body: "刚才你消耗了 1 次主动操作发动【自我清洁】，使自己在下一回合完全免疫寄生虫的捕食。\n\n实战妙用：寄生虫只要连续 1 回合没吸到血就会因饥饿 -1 血！当寄生虫只剩下你这个宿主、或者血线危急时，点一次【自我清洁】就能直接把它饿残甚至饿死。",
              bio: "自然界中的灵长类互相理毛、鸟类沙浴与鱼类前往“清洁站”让清洁鱼啄除体表寄生虫，都是典型的自我清洁行为。",
              btnText: "进入进阶二：寄生与反制实战 →",
              onConfirm: () => this.runModule(5)
            });
          }, 950);
        }
      };
      this.syncHighlights();
    },

    // ========================================================================
    // 进阶二（idx=5）：寄生与反制实战（免疫防御 / 天然驱虫剂 / 寄生特化 / 宿主继任）
    // ========================================================================
    _startAdvModule2Parasite() {
      this._adv2pImmuneDemo();
    },

    _adv2pImmuneDemo() {
      this._updateBar("进阶二 1/4：免疫防御实战");
      const players = [
        makePlayer({ pid: 0, name: "陪练AI-寄生虫", species: "寄生虫", role: "寄生虫", hp: 3, finalHostId: 1 }),
        makePlayer({ pid: 1, name: "你", isSelf: true, species: "哺乳类", role: "食肉动物", hp: 3.5, attributes: ["耐寒", "K策略"] })
      ];
      this.game = makeBaseGame({
        roundNum: 4, activePid: 0, viewerPid: 1,
        plantProsperityDisabled: true, players
      });
      this._addLog("=== 进阶二（1/4）：动物被动【免疫防御】===", "round");
      this._addLog("你已被这只寄生虫累计吸走 2 点血量，自动习得了【免疫防御】！", "info");
      this._pushState(true);
      this._showModal({
        kicker: "进阶二 1/4 · 免疫防御（动物被动）",
        title: "被吸满 2 血后，你的免疫系统觉醒了！",
        body: "当动物被同一只寄生虫累计造成 ≥ 2 点伤害后，会自动习得【免疫防御】——此后每次被它吸食结算后，都有 50% 概率把它彻底清除出体内！\n\n现在点击下方按钮，亲自看看寄生虫再次来吸血时会发生什么。",
        docked: true,
        btnText: "让寄生虫来吸血，触发免疫防御 →",
        onConfirm: () => {
          this._showStepHint("注意看棋盘：陪练AI-寄生虫正在吸食你的血量……");
          this._later(() => {
            const para = this.game.players[0];
            const me = this.game.players[1];
            me.hp = 3.0;
            para.hp = 3.5;
            para.finalHostId = null;
            this._addLog("🪱 寄生虫吸食了你（你 -0.5 → 3.0），但你的【免疫防御】触发成功，将寄生虫彻底清除出体内！", "heal");
            this._emitAction(1, 0, "buff", "shield", "🛡 免疫防御触发：清除寄生虫！", null, "self_clean");
            this._pushState(false);
            this._later(() => {
              this._showModal({
                kicker: "效果验证 · 免疫防御成功",
                title: "寄生虫被你清出体外了！",
                body: "触发【免疫防御】清除成功后，寄生虫不再寄生在你身上。不过要注意：如果它还活着，之后依然可以通过【宿主转换】再次指定你为宿主。",
                bio: "动物的适应性免疫系统在反复接触寄生虫抗原后会产生记忆细胞与抗体，大幅提高清除病原体的成功率。",
                btnText: "下一步（2/4）：实战体验天然驱虫剂 →",
                onConfirm: () => this._adv2pRepellentDemo()
              });
            }, 1050);
          }, 850);
        }
      });
    },

    _adv2pRepellentDemo() {
      this._updateBar("进阶二 2/4：天然驱虫剂实战");
      const players = [
        makePlayer({ pid: 0, name: "陪练AI-寄生虫", species: "寄生虫", role: "寄生虫", hp: 2.5, finalHostId: 1 }),
        makePlayer({ pid: 1, name: "你", isSelf: true, species: "蕨类植物", role: "植物", hp: 4, attributes: ["喜湿", "r策略"] })
      ];
      this.game = makeBaseGame({
        roundNum: 4, activePid: 0, viewerPid: 1,
        plantProsperityDisabled: true, players
      });
      this._addLog("=== 进阶二（2/4）：植物被动【天然驱虫剂】===", "round");
      this._addLog("你（蕨类植物）此前被寄生虫吸食后，已以 25% 概率自动习得【天然驱虫剂】！", "info");
      this._pushState(true);
      this._showModal({
        kicker: "进阶二 2/4 · 天然驱虫剂（植物被动）",
        title: "植物的反击：吸我一口，反倒自己掉血！",
        body: "植物被寄生虫捕食后，每次有 25% 概率自动习得【天然驱虫剂】！\n\n习得后，这只寄生虫再来吸你时，你只掉 -0.5 血，而它不仅加不到血，反而倒扣 -0.5 血！点击下方按钮实测看看。",
        docked: true,
        btnText: "让寄生虫来吸血，触发驱虫反噬 →",
        onConfirm: () => {
          this._showStepHint("注意看棋盘：陪练AI-寄生虫正准备吸食你的蕨类植物……");
          this._later(() => {
            const para = this.game.players[0];
            const me = this.game.players[1];
            me.hp = 3.5;
            para.hp = 2.0;
            this._addLog("🌿 寄生虫吸食你（你 -0.5 → 3.5），触发【天然驱虫剂】！寄生虫不回血反而 -0.5 → 2.0！", "skill");
            this._emitAction(1, 0, "attack", "toxin", "天然驱虫剂：寄生虫反伤 -0.5！", null, "toxin");
            this._pushState(false);
            this._later(() => {
              this._showModal({
                kicker: "效果验证 · 天然驱虫剂生效",
                title: "寄生虫偷鸡不成蚀把米！",
                body: "看到它反过来掉血了吗？【天然驱虫剂】会让寄生虫在你身上越吸越虚弱，迫使它赶紧换宿主。",
                bio: "许多植物会分泌生物碱、单宁或挥发性萜类物质来毒杀或驱赶附着在体表的寄生者。",
                btnText: "下一步（3/4）：亲手发动寄生特化 →",
                onConfirm: () => this._adv2pSpecDemo()
              });
            }, 1050);
          }, 850);
        }
      });
    },

    _adv2pSpecDemo() {
      this._updateBar("进阶二 3/4：寄生特化实战");
      const players = [
        makePlayer({ pid: 0, name: "AI-目标植物", species: "裸子植物", role: "植物", hp: 4 }),
        makePlayer({ pid: 1, name: "你", isSelf: true, species: "苔藓", role: "植物", hp: 3, attributes: ["耐寒", "r策略"] }),
        makePlayer({ pid: 2, name: "AI-阵亡植物", species: "蕨类植物", role: "植物", hp: 0, alive: false, deathRound: 2 }),
        makePlayer({ pid: 3, name: "AI-哺乳类", species: "哺乳类", role: "食肉动物", hp: 4 })
      ];
      this.game = makeBaseGame({
        roundNum: 3, activePid: 1, viewerPid: 1,
        plantProsperityDisabled: true, players
      });
      this._addLog("=== 进阶二（3/4）：植物主动【寄生特化】===", "round");
      this._addLog("第 3 回合，同伴植物已阵亡，生态繁荣无望——你可以主动蜕变为寄生虫，并在本回合指定另一株存活植物为初始宿主！", "info");
      this.game.myPrompt = {
        id: this.promptSeq++, pid: 1, kind: "action",
        title: "你的回合：苔藓（可发动寄生特化）", actionsLeft: 3,
        options: [
          { type: "parasite_spec", label: "🕸 寄生特化", tip: "第 3 回合起，在执行其他主动操作前转变为寄生虫：本回合只能指定另一株存活植物为宿主，下一次宿主转换时才可选择动物（全场限 1 次，生态繁荣永久失效）。", color: "purple", needsTarget: true, validTargets: [0], enabled: true },
          { type: "end_turn", label: "结束本回合", tip: "结束行动", color: "dark", needsTarget: false, enabled: true }
        ]
      };
      this._pushState(true);
      this._showStepHint("动手试试：点击高亮的「🕸 寄生特化」按钮，注意此时只能选中另一株植物「AI-目标植物（裸子植物）」作为初始宿主！");
      this.expected = {
        kind: "action", actionType: "parasite_spec", targetId: 0,
        wrongTip: "本回合寄生特化只能指定存活植物为宿主，请点击「🕸 寄生特化」并选中「AI-目标植物（裸子植物）」",
        onMatch: () => {
          const me = this.game.players[1];
          me.role = "寄生虫";
          me.species = "寄生虫";
          me.taxonomicGroup = "寄生虫";
          me.finalHostId = 0;
          this.game.plantProsperityDisabled = true;
          this._addLog("🕸 你发动了【寄生特化】！成功转变为寄生虫，并锁定 AI-目标植物（裸子植物）为你的初始终宿主！", "skill");
          this._emitAction(1, 0, "attack", "parasite", "寄生特化：寄生植物宿主！", null, "parasite_feed");
          this._pushState(false);
          this._later(() => {
            this._showModal({
              kicker: "效果验证 · 寄生特化完成",
              title: "阵营蜕变！你从植物转职成了寄生虫",
              body: "从第 3 回合起，植物可在执行其他主动操作前发动【寄生特化】转变为寄生虫（全场限 1 次，生态繁荣永久失效）。\n\n⚠ 关键规则：发动当回合【只能指定另一株存活的植物】作为初始宿主；等到下一次执行【宿主转换】时，才可以选择动物作为新宿主！",
              bio: "自然界中的菟丝子、列当等植物彻底放弃了叶绿素与光合作用，演化为专门吸取其他植物养分的寄生植物。",
              btnText: "下一步（4/4）：亲手执行宿主继任 →",
              onConfirm: () => this._adv2pSuccessionDemo()
            });
          }, 950);
        }
      };
      this.syncHighlights();
    },

    _adv2pSuccessionDemo() {
      this._updateBar("进阶二 4/4：宿主继任实战");
      const players = [
        makePlayer({ pid: 0, name: "你", isSelf: true, species: "寄生虫", role: "寄生虫", hp: 3.5, attributes: ["耐热", "r策略"], finalHostId: 1, intermediateHostIds: [2] }),
        makePlayer({ pid: 1, name: "AI-原终宿主", species: "爬行类", role: "食肉动物", hp: 0, alive: false, deathRound: 5 }),
        makePlayer({ pid: 2, name: "AI-中间宿主", species: "软体动物", role: "食草动物", hp: 3 })
      ];
      this.game = makeBaseGame({
        roundNum: 6, activePid: 0, viewerPid: 0,
        plantProsperityDisabled: true, players
      });
      this._addLog("=== 进阶二（4/4）：寄生虫主动【宿主继任】===", "round");
      this._addLog("你的终宿主（爬行类）刚刚灭绝！但你还有一名存活的中间宿主（软体动物）。", "warn");
      this.game.myPrompt = {
        id: this.promptSeq++, pid: 0, kind: "modal",
        title: "终宿主灭绝！请执行【宿主继任】",
        desc: "你的原终宿主已死亡，但场上仍有存活的中间宿主。请立刻选择一名中间宿主扶正为新的终宿主以继续存活：",
        options: [
          { value: "2", label: "🧬 扶正 AI-中间宿主（软体动物）为新终宿主", primary: true }
        ]
      };
      this._pushState(true);
      this._showStepHint("动手试试：在弹窗中点击「扶正 AI-中间宿主（软体动物）为新终宿主」，完成宿主继任保命！");
      this.expected = {
        kind: "modal", value: "2",
        wrongTip: "请点击弹窗中的按钮扶正中间宿主",
        onMatch: () => {
          const me = this.game.players[0];
          me.finalHostId = 2;
          me.intermediateHostIds = [];
          this._addLog("🧬 你执行了【宿主继任】！AI-中间宿主（软体动物）已被扶正为新的终宿主，你成功保住性命！", "heal");
          this._emitAction(0, 2, "buff", "parasite", "宿主继任：新终宿主确立！", null, "parasite_feed");
          this._pushState(false);
          this._later(() => {
            this._showModal({
              kicker: "进阶二全部完成！",
              title: "四项寄生与反制机制全部亲手掌握！",
              body: "只要寄生虫还有存活的中间宿主，原终宿主灭绝后下回合就能靠【宿主继任】扶正新终宿主继续存活（若所有宿主都灭绝，寄生虫才会立刻出局）。\n\n接下来进入进阶三：互利共生与似然竞争！",
              bio: "复杂生活史寄生虫在原生终宿主缺失时，往往会借助替代宿主或中间宿主维持种群延续。",
              btnText: "进入进阶三：互利共生与似然竞争 →",
              onConfirm: () => this.runModule(7)
            });
          }, 950);
        }
      };
      this.syncHighlights();
    },

    // ========================================================================
    // 进阶三（idx=6）：互利共生（兼性/专性）与似然竞争（零重叠）
    // ========================================================================
    _startAdvModule2() {
      this._updateBar("进阶三 1/3 互利共生结盟");
      const players = [
        makePlayer({ pid: 0, name: "你", isSelf: true, species: "爬行类", role: "食肉动物", hp: 3.5, attributes: ["耐热", "K策略"] }),
        makePlayer({ pid: 1, name: "AI-裸子植物", species: "裸子植物", role: "植物", hp: 3.5, attributes: ["耐寒", "r策略"] })
      ];
      this.game = makeBaseGame({
        roundNum: 3, activePid: 0, viewerPid: 0,
        plantProsperityDisabled: true, players
      });
      this._addLog("=== 进阶三：互利共生与似然竞争 ===", "round");
      this._pushState(true);
      this._showModal({
        kicker: "进阶三 1/3 兼性 vs 专性互利共生",
        title: "孤军奋战不如生态结盟：两种共生的收益与风险",
        body: "向任意其他存活物种发起互利共生，对方同意即可建立强力羁绊（食肉+植物是天然强盟友，因为食肉专属胜利本来就带存活植物共赢）：",
        bullets: [
          "兼性互利共生：每回合开始双方各 +0.5 血；一方死亡另一方 -2 血；双方互攻即刻破裂。",
          "专性互利共生：每回合开始各 +0.5 血，不可互攻也不可主动解除；双方同生共死，且共享胜利判定（场上仅剩双方或任意一方达胜即共赢；若 ≥2 对同时达标须待仅剩唯一一对）。",
          "植物共生说明（兼性与专性均适用）：无论是兼性互利共生还是专性互利共生，植物在共生期间回合末都会触发【光合产物分流】（光合 +1 后分流 -1）并暂停寄生特化，解除共生后恢复。"
        ],
        bio: "地衣（真菌与藻类）是典型的专性互利共生；鳄鱼与牙签鸟、清洁鱼与大型鱼类则属于可分离的兼性互利共生。",
        btnText: "实操：向 AI-裸子植物 发起专性互利共生",
        onConfirm: () => {
          this.game.myPrompt = {
            id: this.promptSeq++, pid: 0, kind: "action",
            title: "你的回合：爬行类（发起互利共生）", actionsLeft: 3,
            options: [
              { type: "symbiosis_obligate", label: "🤝 专性互利共生", tip: "双方同意后每回合各+0.5血，同生共死并共享胜利（不可互攻或解除）。", color: "emerald", needsTarget: true, validTargets: [1], enabled: true }
            ]
          };
          this._pushState(false);
          this._showStepHint("点击「专性互利共生」→ 选中「AI-裸子植物」，观察双方建立金色共生连线！");
          this.expected = {
            kind: "action", actionType: "symbiosis_obligate", targetId: 1,
            wrongTip: "请点击「专性互利共生」并选中 AI-裸子植物",
            onMatch: () => {
              this.game.players[0].obligatePartnerId = 1;
              this.game.players[1].obligatePartnerId = 0;
              this.game.players[1].hasPhotosynthesis = false;
              this.game.players[0].hp = 4;
              this.game.players[1].hp = 4;
              this._addLog("🤝 AI-裸子植物同意了你的专性互利共生邀约！下回合起双方每回合各 +0.5 血并共享胜利！", "heal");
              this._emitAction(0, 1, "symbiosis", "bond", "达成专性互利共生！", null, "symbiosis_obligate");
              this._pushState(false);
              this._later(() => this._adv3PhotosynthateDemo(), 1050);
            }
          };
          this.syncHighlights();
        }
      });
    },

    _adv3PhotosynthateDemo() {
      this._updateBar("进阶三 2/3：光合产物分流实战");
      const players = [
        makePlayer({ pid: 0, name: "AI-盟友爬行类", species: "爬行类", role: "食肉动物", hp: 4, facultativePartnerId: 1 }),
        makePlayer({ pid: 1, name: "你", isSelf: true, species: "蕨类植物", role: "植物", hp: 3.5, attributes: ["喜湿", "r策略"], facultativePartnerId: 0 })
      ];
      this.game = makeBaseGame({
        roundNum: 4, activePid: 1, viewerPid: 1,
        plantProsperityDisabled: true, players
      });
      this._addLog("=== 进阶三（2/3）：植物共生【光合产物分流】===", "round");
      this._addLog("你（蕨类植物）当前处于互利共生状态，血量 3.5。点击「结束本回合」观察回合末的结算！", "info");
      this.game.myPrompt = {
        id: this.promptSeq++, pid: 1, kind: "action",
        title: "你的回合：蕨类植物（处于互利共生）", actionsLeft: 3,
        options: [
          { type: "end_turn", label: "结束本回合", tip: "结束主动操作：回合末先光合作用 +1，随后因互利共生触发【光合产物分流】-1 血。", color: "dark", needsTarget: false, enabled: true }
        ]
      };
      this._pushState(true);
      this._showStepHint("动手试试：点击高亮的「结束本回合」，仔细看共生状态下植物的血量会先 +1、再 -1！");
      this.expected = {
        kind: "action", actionType: "end_turn",
        wrongTip: "请点击高亮的「结束本回合」按钮",
        onMatch: () => {
          const me = this.game.players[1];
          this.game.myPrompt = null;
          // 第一步：清晰呈现光合作用 +1
          me.hp = 4.5;
          this._addLog("☀️ 你(蕨类植物) 触发【光合作用】+1 血 → 4.5", "heal");
          this._emitAction(1, 1, "heal", "leaf", "光合作用 +1", null, "photosynthesis");
          this._pushState(false);
          this._later(() => {
            // 第二步：清晰呈现光合产物分流 -1
            me.hp = 3.5;
            this._addLog("🤝 因处于互利共生，触发【光合产物分流】-1 血 → 3.5（维持共生开销）", "info");
            this._emitAction(1, 1, "buff", "bond", "光合产物分流 -1", null, "symbiosis_facultative");
            this._pushState(false);
            this._later(() => {
              this._showModal({
                kicker: "知识点 · 植物共生的「光合产物分流」",
                title: "先光合 +1，再分流 -1：共生不是免费的！",
                body: "刚才你亲眼看到了完整过程：你的蕨类植物先通过【光合作用 +1】涨到 4.5 血，紧接着因为处于互利共生，又触发【光合产物分流 -1】回落到 3.5 血！\n\n植物结盟后并不会停止光合作用，而是把这部分光合盈余投入到维持共生关系与庇护盟友的开销中（每回合仍会在回合初获得 +0.5 的共生回血）。一旦解除共生，分流立刻停止！",
                bio: "真实生态学中的“共生能量权衡”：豆科植物会把高达 20%–30% 的光合产物供给根瘤菌，蚁栖树则会分泌蜜露与食物体供养护卫蚂蚁——互利共生在自然界中从来都需要付出能量成本。",
                btnText: "明白了！进入进阶三 3/3：似然竞争 →",
                onConfirm: () => this._adv2ApparentCompDemo()
              });
            }, 1000);
          }, 1050);
        }
      };
      this.syncHighlights();
    },

    _adv2ApparentCompDemo() {
      this._updateBar("进阶三 3/3 似然竞争");
      const players = [
        makePlayer({ pid: 0, name: "AI-食肉", species: "鸟类", role: "食肉动物", hp: 4, attributes: ["耐热", "K策略"] }),
        makePlayer({ pid: 1, name: "你", isSelf: true, species: "软体动物", role: "食草动物", hp: 2.5, attributes: ["喜湿", "r策略"] }),
        makePlayer({ pid: 2, name: "AI-同行食草", species: "环节动物", role: "食草动物", hp: 4, attributes: ["耐寒", "r策略"] })
      ];
      this.game = makeBaseGame({
        roundNum: 4, activePid: 0, viewerPid: 1,
        plantProsperityDisabled: true, players
      });
      this._addLog("AI-食肉(鸟类) 刚刚成功捕食了你（你的血量降至 2.5），触发了食草/植物专属的似然竞争！", "damage");
      this._pushState(true);
      this._showModal({
        kicker: "进阶三 3/3 似然竞争（祸水东引）",
        title: "被捕食后，还能顺手拉高血量同行下水！",
        body: "当植物或食草动物被成功捕食且仍存活时，会立刻触发似然竞争：你可以免费指定一名当前血量 ≥ 自己的同阵营角色，使其血量 -1！这是压制高血量同行滚雪球的神技。",
        bio: "生态学中“似然竞争”指两种猎物共享同一捕食者：捕食者因捕食一方而种群壮大，间接导致另一方也承受更强的捕食压力。",
        btnText: "触发似然竞争打击高血量同行",
        onConfirm: () => {
          this.game.myPrompt = {
            id: this.promptSeq++, pid: 1, kind: "modal",
            title: "触发似然竞争！",
            desc: "你刚被成功捕食（当前 2.5 血），可指定一名血量 ≥ 你的同阵营食草动物使其 -1 血：",
            options: [
              { label: "⚡ 指定 AI-同行食草（4血）使其 -1 血", value: "2", primary: true },
              { label: "放弃发动（教学请选打击同行）", value: "skip" }
            ]
          };
          this._pushState(false);
          this._showStepHint("在弹窗中选择打击「AI-同行食草（4血）」，体验似然竞争！");
          this.expected = {
            kind: "modal", value: "2",
            wrongTip: "请选择打击 AI-同行食草",
            onMatch: () => {
              this.game.players[2].hp = 3;
              this._addLog("⚡ 你发动似然竞争！AI-同行食草(环节动物) 血量 -1 → 3！", "skill");
              this._emitAction(1, 2, "compete", "wave", "似然竞争：同行 -1 血", null, "apparent_comp");
              this._pushState(false);
              this._later(() => {
                this._showModal({
                  kicker: "生态学原理 · 为什么叫「似然竞争」？",
                  title: "看似在互相竞争，其实是共享同一个捕食者！",
                  body: "你和那只环节动物刚才并没有直接争抢食物，为什么你挨咬后它也掉血了？\n\n在生态学中，当两种猎物共享同一个捕食者时，捕食者吃掉其中一方后营养更充足、数量壮大，就会反过来对另一种猎物施加更猛烈的捕食压力——从结果上看，两种猎物彼此间表现出和“直接竞争”一样的负向影响，因此被称为【似然竞争（Apparent Competition）】。",
                  bio: "该概念由生态学家 Robert Holt 于 1977 年提出：两种原本互不干扰的猎物，因为共同天敌的种群放大效应，在生态数据上会呈现出“此消彼长”的竞争假象。",
                  btnText: "明白了！进入进阶三总结",
                  onConfirm: () => {
                    this._showModal({
                      kicker: "进阶三完成",
                      title: "准备好迎接最终考验了吗？",
                      body: "接下来进入进阶终章——9 人残局多回合协同剧本！讲解窗将停靠在角落不遮挡岛屿，你可以一边随时观察全场 9 名角色的血量与羁绊，一边连续操作 3 个完整回合，与 AI 协同配合逆转夺冠！",
                      btnText: "进入进阶四：残局研判剧本",
                      onConfirm: () => this.runModule(6)
                    });
                  }
                });
              }, 950);
            }
          };
          this.syncHighlights();
        }
      });
    },

    // ========================================================================
    // 进阶四（idx=7）：9人残局多回合协同剧本（全程无遮挡 docked 视野 + 连续 3 回合 + AI 协同取胜）
    // ========================================================================
    _startAdvModule3() {
      this._updateBar("进阶四 第6回合：结盟与削弱同行");
      const players = [
        makePlayer({ pid: 0, name: "AI-寄生虫", species: "寄生虫", role: "寄生虫", hp: 2.5, finalHostId: 2, attributes: ["耐热", "r策略"] }),
        makePlayer({ pid: 1, name: "你", isSelf: true, species: "哺乳类", role: "食肉动物", hp: 4, attributes: ["耐寒", "K策略"] }),
        makePlayer({ pid: 2, name: "AI-食肉对手", species: "爬行类", role: "食肉动物", hp: 3.5, amnioticEggUsed: true, attributes: ["耐热", "r策略"] }),
        makePlayer({ pid: 3, name: "AI-独苗食草", species: "两栖类", role: "食草动物", hp: 2, attributes: ["喜湿", "r策略"] }),
        makePlayer({ pid: 4, name: "AI-食草2", species: "鸟类", role: "食草动物", hp: 0, alive: false, deathRound: 4 }),
        makePlayer({ pid: 5, name: "AI-食草3", species: "软体动物", role: "食草动物", hp: 0, alive: false, deathRound: 5 }),
        makePlayer({ pid: 6, name: "AI-蕨类盟友", species: "蕨类植物", role: "植物", hp: 4, attributes: ["耐寒", "喜湿"] }),
        makePlayer({ pid: 7, name: "AI-裸子", species: "裸子植物", role: "植物", hp: 4, attributes: ["耐寒", "喜干"] }),
        makePlayer({ pid: 8, name: "AI-植物3", species: "被子植物", role: "植物", hp: 0, alive: false, deathRound: 4 })
      ];
      this.game = makeBaseGame({
        roundNum: 6, activePid: 1, viewerPid: 1,
        currentEra: "白垩纪", currentEvent: "志留纪生物多样性事件",
        plantProsperityDisabled: true, players
      });
      this._addLog("=== 进阶四：9人残局 3 回合协同剧本（R6 → R8）===", "round");
      this._addLog("观察全场：北岸寄生虫唯一宿主是东崖AI-食肉对手(爬行类)；西谷仅剩 1 只AI-独苗食草(两栖类，2血)。", "info");
      this._pushState(true);

      this._showModal({
        docked: true,
        kicker: "进阶四 第 6 回合局势研判（全场无遮挡）",
        title: "先看全场 9 人：切忌直接秒杀独苗食草！",
        body: "你是哺乳类(食肉，4血)，捕食脊椎动物伤害+1，现在一口就能吃死西谷AI-独苗食草(两栖类，2血)。但场上还有AI-食肉对手与AI-寄生虫——若此刻杀光食草，无法直接获胜，反而会触发 3 回合食肉生态崩溃！\n\n破局思路：① 先与南林健康植物AI-蕨类盟友结成兼性共生（保血量、稳住植物共赢线）；② 用种间竞争压低AI-食肉对手血量，伺机一石二鸟带走寄生虫！",
        btnText: "开始第 6 回合行动",
        onConfirm: () => this._adv3Round6Step1()
      });
    },

    _adv3Round6Step1() {
      this.game.myPrompt = {
        id: this.promptSeq++, pid: 1, kind: "action",
        title: "第 6 回合（你的行动 1/3）：先拉拢植物盟友", actionsLeft: 3,
        options: [
          { type: "symbiosis_facultative", label: "🤝 兼性互利共生", tip: "与健康植物结盟：下回合起每回合各 +0.5 血，稳固食肉+植物共赢联盟。", color: "emerald", needsTarget: true, validTargets: [6, 7], enabled: true },
          { type: "compete", label: "🎲 种间竞争", tip: "与同阵营食肉对手掷骰对决。", color: "default", needsTarget: true, validTargets: [2], enabled: true },
          { type: "animal_prey", label: "⚔ 捕食（慎用！）", tip: "直接击杀独苗食草将导致 3 回合食肉崩溃，本步请先结盟！", color: "danger", needsTarget: true, validTargets: [3], enabled: true }
        ]
      };
      this._pushState(false);
      this._showStepHint("第 6 回合第 1 步：点击「兼性互利共生」→ 选中南林「AI-蕨类盟友(4血)」，建立每回合 +0.5 血的联盟！");
      this.expected = {
        kind: "action", actionType: "symbiosis_facultative", targetId: 6,
        wrongTip: "第 1 步请先与南林的「AI-蕨类盟友」结成兼性互利共生",
        onMatch: () => {
          this.game.players[1].facultativePartnerId = 6;
          this.game.players[6].facultativePartnerId = 1;
          this.game.players[6].hasPhotosynthesis = false;
          this._addLog("🤝 AI-蕨类盟友看准了食肉+植物共赢前景，欣然同意与你结成兼性互利共生！", "heal");
          this._emitAction(1, 6, "symbiosis", "bond", "与 AI-蕨类盟友结成兼性共生", null, "symbiosis_facultative");
          this._pushState(false);
          this._later(() => this._adv3Round6Step2(), 850);
        }
      };
      this.syncHighlights();
    },

    _adv3Round6Step2() {
      this.game.myPrompt = {
        id: this.promptSeq++, pid: 1, kind: "action",
        title: "第 6 回合（你的行动 2/3）：削弱食肉对手", actionsLeft: 2,
        options: [
          { type: "compete", label: "🎲 种间竞争", tip: "向 AI-食肉对手(爬行类，3.5血)发起种间竞争，压低其血量，同时留住独苗食草！", color: "danger", needsTarget: true, validTargets: [2], enabled: true },
          { type: "end_turn", label: "✔ 结束本回合", tip: "结束第 6 回合。", color: "dark", needsTarget: false, validTargets: [], enabled: true }
        ]
      };
      this._pushState(false);
      this._showStepHint("第 6 回合第 2 步：点击「种间竞争」→ 选中东崖「AI-食肉对手(爬行类，3.5血)」（记住：它也是寄生虫的唯一宿主！）");
      this.expected = {
        kind: "action", actionType: "compete", targetId: 2,
        wrongTip: "请点击「种间竞争」并选中 AI-食肉对手（爬行类）",
        onMatch: () => {
          this.game.players[1].hp = 3.5;
          this.game.players[2].hp = 2;
          this._addLog("🎲 种间竞争：你 6 点 vs AI-食肉对手 2 点！你 -0.5 → 3.5，对手重创 -1.5 → 2！", "skill");
          this._emitAction(1, 2, "compete", "dice", "种间竞争胜出：6 vs 2", { actor: 6, target: 2 }, "compete");
          this._pushState(false);
          this._later(() => this._adv3Round6EndTurn(), 1000);
        }
      };
      this.syncHighlights();
    },

    _adv3Round6EndTurn() {
      this.game.myPrompt = {
        id: this.promptSeq++, pid: 1, kind: "action",
        title: "第 6 回合（你的行动 3/3）：保留猎物并结束回合", actionsLeft: 1,
        options: [
          { type: "end_turn", label: "✔ 结束本回合", tip: "保留独苗食草，观察 AI 协同回合与第 7 回合环境变化！", color: "dark", needsTarget: false, validTargets: [], enabled: true }
        ]
      };
      this._pushState(false);
      this._showStepHint("第 6 回合第 3 步：点击「结束本回合」，观看 AI 阵营依次行动并进入第 7 回合！");
      this.expected = {
        kind: "action", actionType: "end_turn",
        wrongTip: "请点击「结束本回合」进入 AI 协同回合",
        onMatch: () => {
          this._addLog("✔ 你选择停手保护独苗食草，结束第 6 回合。", "info");
          this.game.activePid = 3;
          this._pushState(false);
          // AI 协同演出：西谷独苗食草捕食裸子植物回血保命，裸子植物回合末光合恢复
          this._later(() => {
            this.game.players[3].hp = 3;
            this.game.players[7].hp = 3;
            this._addLog("🐸 AI-独苗食草(两栖类) 捕食了 AI-裸子植物（裸子 4→3，独苗食草 2→3，稳住食物链）。", "normal");
            this._emitAction(3, 7, "attack", "sword", "AI-独苗食草捕食裸子植物", null, "prey");
            this._pushState(false);
            this._later(() => {
              this.game.activePid = 7;
              this.game.players[7].hp = 4;
              this._addLog("🌲 AI-裸子植物回合末触发光合作用回血 +1 → 4。", "heal");
              this._emitAction(7, 7, "heal", "sprout", "裸子植物光合作用 +1", null, "photosynthesis");
              this._pushState(false);
              this._later(() => this._adv3StartRound7(), 1000);
            }, 950);
          }, 800);
        }
      };
      this.syncHighlights();
    },

    _adv3StartRound7() {
      this._updateBar("进阶四 第7回合：一石二鸟连锁清场");
      this.game.roundNum = 7;
      this.game.activePid = null;
      this.game.currentEra = "三叠纪";
      this.game.currentEraBuffs = ["裸子植物"];
      this.game.currentEvent = "西伯利亚火山大爆发";
      this.game.currentEventDesc = TUT_EVENT_DESC["西伯利亚火山大爆发"];
      // 裸子+1 -> 5；共生回血：你3.5->4，蕨类4->4.5；火山食肉-1：你4->3，AI-食肉对手2->1！
      this.game.players[7].hp = 5;
      this.game.players[1].hp = 3;
      this.game.players[6].hp = 4.5;
      this.game.players[2].hp = 1;
      this._addLog("=== 第 7 回合开始：三叠纪 + 西伯利亚火山大爆发 ===", "round");
      this._addLog("🤝 兼性共生生效：你与 AI-蕨类盟友各 +0.5 血！", "heal");
      this._addLog("🌋 触发西伯利亚火山大爆发：所有食肉动物 -1 血（你 4→3，AI-食肉对手 2→1 进入斩杀线）！", "damage");
      this._emitBanner("event", "西伯利亚火山大爆发", "所有食肉动物 -1 血！兼性共生为你抵消了大半损耗", "你 4→3 对手食肉 2→1", { eventName: "西伯利亚火山大爆发" });
      this._pushState(false);

      // AI-寄生虫第 1 顺位行动：吸了终宿主 AI-食肉对手一口，把对手压到 0.5 血！
      this._later(() => {
        this.game.activePid = 0;
        this.game.players[0].hp = 3;
        this.game.players[2].hp = 0.5;
        this._addLog("🦠 第 1 顺位 AI-寄生虫 捕食终宿主 AI-食肉对手（对手 1→0.5 血，寄生虫 2.5→3 血）！", "damage");
        this._emitAction(0, 2, "attack", "parasite", "寄生虫吸食终宿主 (-0.5)", null, "parasite_feed");
        this._pushState(false);
        this._later(() => {
          this.game.activePid = 1;
          this._showModal({
            docked: true,
            kicker: "进阶四 第 7 回合战机出现（全场无遮挡）",
            title: "绝佳一石二鸟战机！对手仅剩 0.5 血",
            body: "看岛屿东崖和北岸：火山爆发 + 寄生虫吸血，把AI-食肉对手压到了 0.5 血！\n\n此刻只要对它发动种间竞争：无论掷骰输赢，对手至少扣 0.5 血必定灭绝！而且将同时引爆双重连锁：① 同为脊椎动物且曾种间竞争的你触发竞争释放 +2 血；② 北岸AI-寄生虫失去唯一宿主，立刻连带淘汰！",
            btnText: "立即出手：斩杀 AI-食肉对手",
            onConfirm: () => this._adv3Round7Action()
          });
        }, 1050);
      }, 1750);
    },

    _adv3Round7Action() {
      this.game.myPrompt = {
        id: this.promptSeq++, pid: 1, kind: "action",
        title: "第 7 回合（你的行动）：一石二鸟清场", actionsLeft: 3,
        options: [
          { type: "compete", label: "🎲 种间竞争", tip: "对手仅剩 0.5 血，种间竞争必定击杀并连锁淘汰北岸寄生虫！", color: "danger", needsTarget: true, validTargets: [2], enabled: true }
        ]
      };
      this._pushState(false);
      this._showStepHint("第 7 回合：点击「种间竞争」→ 选中 0.5 血的「AI-食肉对手」，引爆竞争释放与寄生虫连带淘汰！");
      this.expected = {
        kind: "action", actionType: "compete", targetId: 2,
        wrongTip: "请点击「种间竞争」并选中 AI-食肉对手",
        onMatch: () => {
          // 对手 0.5->0 灭绝，你 3-0.5=2.5，竞争释放+2 -> 4.5；寄生虫全宿主灭绝连带出局！
          this.game.players[2].hp = 0; this.game.players[2].alive = false; this.game.players[2].deathRound = 7;
          this.game.players[1].hp = 4.5;
          this.game.players[0].hp = 0; this.game.players[0].alive = false; this.game.players[0].deathRound = 7;
          this._addLog("🎲 种间竞争击杀 AI-食肉对手（0.5→0 灭绝）！", "death");
          this._addLog("✨ 触发竞争释放：曾与对手种间竞争的你回复 +2 血 → 4.5！", "heal");
          this._addLog("💀 连锁淘汰：北岸 AI-寄生虫 的全部宿主均已灭绝，立刻出局！", "death");
          this._emitAction(1, 2, "compete", "dice", "击杀对手 + 竞争释放 + 寄生虫出局！", { actor: 5, target: 3 }, "compete");
          this._pushState(false);
          this._later(() => this._adv3Round7EndAndRound8(), 1250);
        }
      };
      this.syncHighlights();
    },

    _adv3Round7EndAndRound8() {
      this._updateBar("进阶四 第8回合：终局收割共赢");
      // 直接推进至第 8 回合：二叠纪末大灭绝全员 -1，使独苗食草 3→2 进入哺乳类一击斩杀线！
      this.game.roundNum = 8;
      this.game.activePid = null;
      this.game.currentEra = "白垩纪";
      this.game.currentEraBuffs = ["哺乳类"];
      this.game.currentEvent = "二叠纪末大灭绝";
      this.game.currentEventDesc = "所有生物血量 -1";
      // 共生+0.5、白垩纪哺乳+1、二叠纪末全员-1：你 4.5+0.5+1-1=5；独苗食草 3-1=2；蕨类 4.5+0.5-1=4；裸子 5-1=4
      this.game.players[1].hp = 5;
      this.game.players[3].hp = 2;
      this.game.players[6].hp = 4;
      this.game.players[7].hp = 4;
      this._addLog("=== 第 8 回合：白垩纪 + 二叠纪末大灭绝 ===", "round");
      this._addLog("🌋 全员 -1 血：西谷 AI-独苗食草(两栖类) 降至 2 血！你的哺乳类（捕食脊椎动物伤害+1 → 2伤）已进入一击必杀线！", "env");
      this._emitBanner("event", "二叠纪末大灭绝", "所有存活生物血量 -1，独苗食草进入一击斩杀线", "独苗食草 3→2", { eventName: "二叠纪末大灭绝" });
      this._pushState(false);

      this._later(() => {
        this.game.activePid = 1;
        this._showModal({
          docked: true,
          kicker: "进阶四 第 8 回合终局时刻（全场无遮挡）",
          title: "大局已定！一击斩杀独苗食草，与植物盟友共同夺冠",
          body: "现在看看整个生态岛：东崖只剩你 1 名食肉动物，北岸寄生虫已出局，南林 2 株植物非常健康，西谷AI-独苗食草(两栖类)仅剩 2 血。\n\n你的哺乳类天赋对脊椎动物造成 2 点伤害！点击「捕食」并悬停/长按独苗食草，可以看到直接血量模拟「2 → 0 (-2)」，点击确认即刻达成食肉动物专属胜利！",
          btnText: "执行最后一击：捕食斩杀",
          onConfirm: () => {
            this.game.myPrompt = {
              id: this.promptSeq++, pid: 1, kind: "action",
              title: "第 8 回合终局：哺乳类（食肉动物）", actionsLeft: 3,
              options: [
                { type: "animal_prey", label: "⚔ 捕食", tip: "哺乳类捕食脊椎动物(两栖类)基础伤害 2 点，直接清空食草达成食肉动物专属胜利！", color: "danger", needsTarget: true, validTargets: [3], enabled: true }
              ]
            };
            this._pushState(false);
            this._showStepHint("终局一击：点击「捕食」→ 悬停/长按「AI-独苗食草(2血)」查看 2→0 预览 → 点击确认夺冠！");
            this.expected = {
              kind: "action", actionType: "animal_prey", targetId: 3,
              wrongTip: "请点击「捕食」并选中 AI-独苗食草（两栖类）",
              onMatch: () => {
                this.game.players[3].hp = 0; this.game.players[3].alive = false; this.game.players[3].deathRound = 8;
                this.game.players[1].hp = 6;
                this.game.winType = "食肉动物专属胜利";
                this.game.winnerIds = [1, 6, 7];
                this._addLog("🏆 哺乳类一击 -2 斩杀最后一只食草动物！你与南林盟友 AI-蕨类、AI-裸子共同达成食肉动物专属胜利！", "heal");
                this._emitAction(1, 3, "attack", "claw", "终局斩杀：食肉动物专属胜利！", null, "prey");
                this._pushState(false);
                this._later(() => {
                  this._showModal({
                    kicker: "进阶教程全部通关！",
                    title: "漂亮！三回合协同逆转，达成「食肉动物专属胜利」",
                    body: "回顾这 3 个回合的教科书级操作：第 6 回合忍住不杀猎物、拉拢植物结盟并削弱同行 → 第 7 回合借势火山与寄生虫一石二鸟触发竞争释放与连带淘汰 → 第 8 回合精准一击收割与植物共赢！",
                    bullets: [
                      "你已完成《竞生岛：生命编年史》基础 4 关 + 进阶 4 关全部教学。",
                      "现在点击下方按钮，可前往浏览《规则速查》，随时准备开启 9 人联机实战！"
                    ],
                    btnText: "前往打开《规则速查》",
                    onConfirm: () => {
                      this.waitingForRulesClick = true;
                      this.expected = { rulesOnly: true };
                      this._showStepHint("最后一步：请点击页面右上角金色高亮的「规则速查」按钮，完成全部导引！");
                      this.syncHighlights();
                    }
                  });
                }, 1150);
              }
            };
            this.syncHighlights();
          }
        });
      }, 1700);
    }
  };

  window.Tutorial = Tutorial;
})();
