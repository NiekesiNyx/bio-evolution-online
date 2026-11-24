// ============================================================================
// 《竞生岛》新手导引系统（4 大板块 · 全假随机确定性教学引擎）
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
    { id: 0, tier: "basic", short: "基础一 · 阵营", full: "基础一：操作方式、阵营组成与四种胜利" },
    { id: 1, tier: "basic", short: "基础二 · 技能", full: "基础二：核心技能 1v1 实战教学" },
    { id: 2, tier: "basic", short: "基础三 · 天赋", full: "基础三：代表性物种天赋与开局属性（含r/K策略）" },
    { id: 3, tier: "basic", short: "基础四 · 环境", full: "基础四：地质年代、地质事件与瘟疫" },
    { id: 4, tier: "advanced", short: "进阶一 · 习得反制", full: "进阶一：习得型技能与反制链（毒素/食肉者/心理战）" },
    { id: 5, tier: "advanced", short: "进阶二 · 伏击寄生", full: "进阶二：潜行伏击、育幼寄生与宿主博弈" },
    { id: 6, tier: "advanced", short: "进阶三 · 局面研判", full: "进阶三：生态崩溃、似然竞争与共生锁胜研判" },
    { id: 7, tier: "advanced", short: "进阶四 · 生态科普", full: "进阶四：r/K策略、生物复苏与石炭纪雨林崩溃" }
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
      if (titleEl) titleEl.textContent = stepTitle ? `${meta.full} · ${stepTitle}` : meta.full;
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

    _showModal({ kicker, title, body, bio, bullets, attrTable, btnText = "继续", secondaryText = null, onConfirm, onSecondary }) {
      const overlay = document.getElementById("tutorial-modal-overlay");
      if (!overlay) return;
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
      this.game = null;
      document.getElementById("tutorial-bar")?.classList.add("hidden");
      document.getElementById("tutorial-step-hint")?.classList.add("hidden");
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
      this.exit(false);
      // 保持《规则速查》打开并停留在界面上
      document.getElementById("rules-overlay")?.classList.remove("hidden");
      showToast("🎉 新手导引已完成！随时可关闭《规则速查》创建房间开始实战");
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
      this.moduleIdx = idx;
      this._showStepHint("");
      if (idx === 0) this._startModule1();
      else if (idx === 1) this._startModule2();
      else if (idx === 2) this._startModule3();
      else if (idx === 3) this._startModule4();
      else if (idx === 4) this._startAdvModule1();
      else if (idx === 5) this._startAdvModule2();
      else if (idx === 6) this._startAdvModule3();
      else if (idx === 7) this._startAdvModule4();
    },

    // ========================================================================
    // 板块一：阵营教学（9人局标准组成、行动顺位、回合流程 + 4种胜利残局）
    // ========================================================================
    _startModule1() {
      this._updateBar("9人局构成与流程");
      // 先渲染一个标准 9 人残局画面作为背景（残局 1：植物）
      this._setupM1PlantEndgame(false);
      this._showModal({
        kicker: "基础教程 · 第 1 课 · 操控与 9 人局生态",
        title: "欢迎登上《竞生岛》！先掌握操作手势与 9 人局节奏",
        body: "开始前请先记住本游戏最核心的交互方式（支持直接效果预览与随时取消）：",
        bullets: [
          "【手机端操作】长按技能按钮或目标卡牌 = 预览直接效果（随机判定以「?」显示）；短按 = 确定执行；再次短按已选按钮（或两次短按空白处）= 取消操作。",
          "【电脑端操作】鼠标悬停技能按钮或目标卡牌 = 预览直接效果模拟（仅展示直接血量变化，不含灭绝动画）；再次点击已选按钮或按 Esc = 取消操作。",
          "【9 人局阵营】北岸 寄生虫×1、东崖 食肉动物×2、西谷 食草动物×3、南林 植物×3（初始 4 血，上限 6 血）。",
          "【行动顺位】① 寄生虫 → ② 食肉动物 → ③ 食草动物 → ④ 植物（每人每回合最多 3 次主动操作）。"
        ],
        btnText: "知道了，体验残局 1/4：植物阵营",
        onConfirm: () => this._runM1PlantStep()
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
      this._addLog("=== 板块一 · 残局 1/4：植物阵营（生态繁荣）===", "round");
      this._addLog("当前3株植物均存活且已连续 2 回合结束时血量 ≥ 3（生态繁荣 2/3）。", "info");
      if (withPrompt) {
        this.game.myPrompt = {
          id: this.promptSeq++, pid: 6, kind: "action",
          title: "你的回合：蕨类植物（植物）", actionsLeft: 3,
          options: [
            { type: "end_turn", label: "结束本回合", tip: "结束主动操作，回合末自动触发被动【光合作用】血量 +1。", color: "dark", needsTarget: false, enabled: true }
          ]
        };
      }
      this._pushState(true);
    },

    _runM1PlantStep() {
      this._updateBar("残局 1/4 · 植物胜利");
      this._setupM1PlantEndgame(true);
      this._showStepHint("【植物残局】你的蕨类植物当前 2.5 血，另两株植物均为 4 血。点击高亮的「结束本回合」，在回合末触发【光合作用】回血达标！");
      this.expected = {
        kind: "action", actionType: "end_turn",
        wrongTip: "请点击高亮的「结束本回合」按钮",
        onMatch: () => {
          const me = this.game.players[6];
          me.hp = 3.5;
          this.game.prosperityMinStreak = 3;
          this._addLog("你(蕨类植物) 触发【光合作用】，血量 +1 → 3.5", "heal");
          this._addLog("🎉 3株植物连续 3 回合血量 ≥ 3，触发【生态繁荣】，植物阵营集体获胜！", "round");
          this._emitAction(6, 6, "heal", "leaf", "光合作用 +1 → 生态繁荣！", null, "photosynthesis");
          this._pushState(false);
          Sound.play("win");
          this._later(() => {
            this._showModal({
              kicker: "胜利结算 1/4 · 植物专属胜利（生态繁荣）",
              title: "恭喜达成「生态繁荣」，植物阵营集体获胜！",
              body: "回合末【光合作用】让你的血量从 2.5 升至 3.5（≥3），全部 3 株植物连续 3 回合保持 ≥3 血，触发植物专属胜利！",
              bullets: [
                "植物专属胜利条件：场上所有 3 株植物连续 3 回合结束时血量均 ≥ 3，即集体获胜。",
                "注意：只要有任意 1 株植物灭绝，或任意植物发动「寄生特化」转变为寄生虫，【生态繁荣】将永久失效。"
              ],
              bio: "植物是生态系统的初级生产者，通过叶绿体进行光合作用将光能转化为化学能。当植被群落持续茂盛时，整个岛屿便迎来了生态繁荣。",
              btnText: "进入残局 2/4：食草动物",
              onConfirm: () => this._runM1HerbStep()
            });
          }, 900);
        }
      };
      this.syncHighlights();
    },

    _runM1HerbStep() {
      this._updateBar("残局 2/4 · 食草胜利");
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
      this._addLog("=== 板块一 · 残局 2/4：食草动物（通用胜利）===", "round");
      this._addLog("场上其他 7 个物种均已灭绝，仅剩你（环节动物·食草）与最后 1 株 1 血的裸子植物！", "info");
      this.game.myPrompt = {
        id: this.promptSeq++, pid: 3, kind: "action",
        title: "你的回合：环节动物（食草动物）", actionsLeft: 3,
        options: [
          { type: "animal_prey", label: "捕食", tip: "食草动物捕食植物：成功使目标 -1 血、自身 +1 血。", color: "danger", needsTarget: true, validTargets: [7], enabled: true },
          { type: "end_turn", label: "结束本回合", tip: "结束行动", color: "dark", needsTarget: false, enabled: true }
        ]
      };
      this._pushState(true);
      this._showStepHint("【食草残局】点击高亮的「捕食」按钮，再点击南林高亮的「裸子植物（1血）」卡牌完成最后一击！");
      this.expected = {
        kind: "action", actionType: "animal_prey", targetId: 7,
        wrongTip: "请先点击「捕食」，再点击高亮的裸子植物卡牌",
        onMatch: () => {
          const me = this.game.players[3];
          const prey = this.game.players[7];
          prey.hp = 0; prey.alive = false; prey.deathRound = 9;
          me.hp = 5;
          this._addLog("你(环节动物) 捕食 AI-植物2(裸子植物)，对方血量 -1 → 0 灭绝！自身 +1 → 5", "damage");
          this._addLog("🎉 场上仅剩你独自存活，达成【通用胜利】！", "round");
          this._emitAction(3, 7, "attack", "sword", "捕食最后一株植物 → 通用胜利！", null, "predation");
          this._pushState(false);
          Sound.play("win");
          this._later(() => {
            this._showModal({
              kicker: "胜利结算 2/4 · 通用胜利（最后存活者）",
              title: "恭喜达成「通用胜利」，成为岛屿最后的幸存者！",
              body: "食草动物没有专属捷径，需要凭借稳健生存与精准博弈笑到最后。",
              bullets: [
                "通用胜利条件：消灭其他所有物种，存活至最后的玩家获得最终胜利。",
                "生态崩溃提醒：若植物全部灭绝而场上仍有其他动物，食草动物会在 3 回合后因食物链断裂而全体出局！本局因你已成为唯一存活者，优先判定通用胜利。"
              ],
              bio: "食草动物是连接植物与掠食者的初级消费者。在真实生态系统中，一旦植被彻底崩溃，依赖植物为生的食草动物也会迅速陷入饥荒与灭绝。",
              btnText: "进入残局 3/4：食肉动物",
              onConfirm: () => this._runM1CarnStep()
            });
          }, 900);
        }
      };
      this.syncHighlights();
    },

    _runM1CarnStep() {
      this._updateBar("残局 3/4 · 食肉胜利");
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
      this._addLog("=== 板块一 · 残局 3/4：食肉动物（食肉专属胜利）===", "round");
      this._addLog("场上仅剩你（鸟类·食肉）、最后 1 名食草动物（节肢动物 1 血）与 2 株存活植物。", "info");
      this.game.myPrompt = {
        id: this.promptSeq++, pid: 1, kind: "action",
        title: "你的回合：鸟类（食肉动物）", actionsLeft: 3,
        options: [
          { type: "animal_prey", label: "捕食", tip: "食肉动物捕食食草动物：成功使目标 -1 血、自身 +1 血。", color: "danger", needsTarget: true, validTargets: [3], enabled: true },
          { type: "end_turn", label: "结束本回合", tip: "结束行动", color: "dark", needsTarget: false, enabled: true }
        ]
      };
      this._pushState(true);
      this._showStepHint("【食肉残局】点击「捕食」，再点击西谷高亮的「节肢动物（1血）」，体验食肉动物的专属胜利！");
      this.expected = {
        kind: "action", actionType: "animal_prey", targetId: 3,
        wrongTip: "请先点击「捕食」，再点击高亮的节肢动物卡牌",
        onMatch: () => {
          const me = this.game.players[1];
          const prey = this.game.players[3];
          prey.hp = 0; prey.alive = false; prey.deathRound = 8;
          me.hp = 5;
          this._addLog("你(鸟类) 捕食 AI-食草1(节肢动物)，对方血量 -1 → 0 灭绝！自身 +1 → 5", "damage");
          this._addLog("🎉 场上仅剩 1 名食肉动物 + 存活植物，触发【食肉动物专属胜利】，你与存活植物共同获胜！", "round");
          this._emitAction(1, 3, "attack", "sword", "捕食最后食草 → 食肉与植物共赢！", null, "predation");
          this._pushState(false);
          Sound.play("win");
          this._later(() => {
            this._showModal({
              kicker: "胜利结算 3/4 · 食肉动物专属胜利",
              title: "恭喜达成「食肉动物专属胜利」，与存活植物共同称霸岛屿！",
              body: "食肉动物无法直接攻击植物，因此在淘汰所有竞争对手与食草动物后，只需留下自己（或自己+植物）即可立刻获胜。",
              bullets: [
                "食肉动物专属胜利条件：场上仅剩 1 名食肉动物，或 1 名食肉动物 + 任意植物时，该食肉动物与所有存活植物同时获胜。",
                "生态崩溃提醒：若食草动物全部灭绝，但场上仍有 ≥2 名食肉动物或寄生虫未决出胜负，则食肉动物将在 3 回合后因食物枯竭而全体出局！"
              ],
              bio: "食肉动物位于食物链顶端，捕食行为间接抑制了食草动物对植被的啃食（生态学上的“营养级联效应”），因此游戏中食肉霸主与存活植物共享胜利。",
              btnText: "进入残局 4/4：寄生虫",
              onConfirm: () => this._runM1ParaStep()
            });
          }, 900);
        }
      };
      this.syncHighlights();
    },

    _runM1ParaStep() {
      this._updateBar("残局 4/4 · 寄生虫胜利");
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
      this._addLog("=== 板块一 · 残局 4/4：寄生虫（寄生虫专属胜利）===", "round");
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
      this._showStepHint("【寄生虫残局】点击「捕食宿主」，再点击西谷高亮的中间宿主「软体动物（1血）」，让场上只剩你与终宿主！");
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
          this._addLog("🎉 场上仅剩唯一寄生虫及其终宿主、中间宿主全灭，达成【寄生虫专属胜利】！", "round");
          this._emitAction(0, 3, "attack", "parasite", "吞噬中间宿主 → 寄生虫专属胜利！", null, "parasite_feed");
          this._pushState(false);
          Sound.play("win");
          this._later(() => {
            this._showModal({
              kicker: "胜利结算 4/4 · 寄生虫专属胜利（板块一完成！）",
              title: "恭喜达成「寄生虫专属胜利」，四阵营结算全部掌握！",
              body: "场上只剩唯一寄生虫与它的终宿主，且中间宿主全部死亡时，寄生虫独自获胜！",
              bullets: [
                "寄生虫专属胜利：场上仅剩 1 名寄生虫 + 其终宿主且无存活中间宿主时直接获胜（双寄生虫时不触发；若全部宿主灭绝则寄生虫立刻出局）。",
                "补充（最高优先级）：若任意两名角色缔结「专性互利共生」，则同生共死，场上仅剩该对或其中一方达胜时双方共同胜利。",
                "下一步将进入【板块二：技能教学】，让你在无地质干扰的面对面对战中逐一上手核心技能！"
              ],
              bio: "许多寄生虫（如吸虫、绦虫）在生活史中会先寄居在软体动物等“中间宿主”体内发育，再转移至脊椎动物“终宿主”体内成熟繁殖。",
              btnText: "进入板块二：技能实战教学",
              onConfirm: () => this.runModule(1)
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
        kicker: "板块二 · 技能实战教学",
        title: "1v1 面对面演练：亲手掌握四大阵营核心技能",
        body: "接下来的 4 场教学对局关闭了所有地质年代、瘟疫和地质事件，只有你与固定模式 AI 的操作会影响局面。请跟随高亮引导依次点击，点完所有教学技能后正好获得胜利！",
        bullets: [
          "第 1 局（植物）：学习【种间竞争】、【根系扩张】、【光合作用】与【竞争释放】。",
          "第 2 局（寄生虫）：学习开局【繁殖】、【宿主转换】与【捕食宿主】。",
          "第 3 局（食草动物）：学习【绝地反击】、【育幼寄生】、【防御】、【心理战】、【自我清洁】与【迁徙】。",
          "第 4 局（食肉动物）：学习【潜行伏击】与【捕食】，并揭开一个神秘伏笔！"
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
      this._addLog("=== 板块二 · 第 1/4 局：植物技能教学（无地质环境）===", "round");
      this._addLog("教学设定：你已满足连续 2 回合 ≥ 3 血，【根系扩张】已解锁！", "info");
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
      this._updateBar("第 1/4 局 · 植物技能");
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
              kicker: "技能解析 · 种间竞争",
              title: "掷骰胜出！你仅损失 0.5 血，对手重创 -1.5 血",
              body: "【种间竞争】只能对同阵营角色发动（植物打植物、食草打食草、食肉打食肉）。双方掷骰：平局各 -1；点数大者 -0.5，点数小者 -1.5。",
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
          this._addLog("🌱 你(蕨类植物) 发动【根系扩张】，自身 +1 → 4.5，陪练AI(裸子植物) -1 → 0.5！", "heal");
          this._emitAction(0, 1, "heal", "sprout", "根系扩张：自身+1 / 对方-1", null, "root_expansion");
          this._pushState(false);
          this._later(() => {
            this._showModal({
              kicker: "技能解析 · 根系扩张",
              title: "此消彼长！你回复 +1 血，对手仅剩 0.5 血",
              body: "【根系扩张】是植物特有主动技：连续 2 回合血量 ≥ 3 即可解锁，指定另一植物 -1 血、自己 +1 血（冷却 1 回合）。",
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
          { type: "end_turn", label: "结束本回合", tip: "结束主动操作，回合末自动发动【光合作用】血量 +1。", color: "dark", needsTarget: false, enabled: true }
        ]
      };
      this._pushState(false);
      this._showStepHint("步骤 3/3：点击「结束本回合」，触发被动【光合作用】并观察对手反扑！");
      this.expected = {
        kind: "action", actionType: "end_turn",
        wrongTip: "请点击高亮的「结束本回合」",
        onMatch: () => {
          const me = this.game.players[0];
          const ai = this.game.players[1];
          me.hp = 5.5;
          this._addLog("☀️ 回合末触发【光合作用】，你(蕨类植物) 血量 +1 → 5.5", "heal");
          this._emitAction(0, 0, "heal", "leaf", "光合作用 +1", null, "photosynthesis");
          this._pushState(false);

          this._later(() => {
            // AI 反扑发动种间竞争，结果自灭并触发竞争释放
            this.game.activePid = 1;
            me.hp = 5.0;
            ai.hp = 0; ai.alive = false; ai.deathRound = 1;
            this._addLog("🎲 陪练AI(裸子植物) 孤注一掷发动【种间竞争】：你 5 点 vs 对方 2 点！你 -0.5 → 5.0，对方 -1.5 → 0 灭绝！", "death");
            this._emitAction(1, 0, "compete", "dice", "AI 种间竞争失利：5 vs 2 → 灭绝！", { actor: 2, target: 5 }, "compete");
            this._pushState(false);
            this._later(() => {
              me.hp = 6.0;
              this._addLog("🌿 触发【竞争释放】：因你曾与灭绝的同阵营物种竞争，血量额外 +2 → 6（满血上限）！", "heal");
              this._emitAction(0, 0, "heal", "sprout", "竞争释放 +2 → 胜利！", null, "competitive_release");
              this._pushState(false);
              Sound.play("win");
              this._later(() => {
                this._showModal({
                  kicker: "第 1/4 局胜利 · 植物技能与竞争释放",
                  title: "对手灭绝，触发「竞争释放」并赢得胜利！",
                  body: "你不仅体验了【种间竞争】【根系扩张】【光合作用】，还在对手灭绝瞬间触发了重要的被动机制——【竞争释放】！",
                  bullets: [
                    "竞争释放（被动）：同阵营有角色灭绝时，其他存活同阵营自动 +1 血；若曾与其进行过种间竞争，则改为 +2 血！",
                    "植物还拥有【释放毒素】【食肉者】【寄生特化】【迁徙】与【互利共生】等丰富策略，实战中悬停按钮即可随时查看。"
                  ],
                  bio: "由于生物之间彼此争夺生存资源，当一方灭绝后，竞争对手的生存资源会随之扩张，这就是生态学中的“竞争释放”。",
                  btnText: "开始第 2 局：寄生虫技能实战",
                  onConfirm: () => this._m2ParaStep1()
                });
              }, 900);
            }, 1300);
          }, 1100);
        }
      };
      this.syncHighlights();
    },

    // --- 板块二 第 2 局：寄生虫（繁殖 + 宿主转换 + 捕食宿主）---
    _m2ParaStep1() {
      this._updateBar("第 2/4 局 · 寄生虫技能");
      const players = [
        makePlayer({ pid: 0, name: "你", isSelf: true, species: "寄生虫", role: "寄生虫", hp: 3, attributes: ["耐热", "喜干"], finalHostId: 1, intermediateHostIds: [] }),
        makePlayer({ pid: 1, name: "陪练宿主A", species: "环节动物", role: "食草动物", hp: 1 }),
        makePlayer({ pid: 2, name: "陪练宿主B", species: "节肢动物", role: "食草动物", hp: 4 })
      ];
      this.game = makeBaseGame({
        roundNum: 1, activePid: 0, viewerPid: 0,
        plantProsperityDisabled: true, players
      });
      this._addLog("=== 板块二 · 第 2/4 局：寄生虫技能教学（无地质环境）===", "round");
      this._addLog("寄生虫需要依托宿主生存，当前陪练宿主A(环节动物) 是你的初始终宿主。", "info");
      this.game.myPrompt = {
        id: this.promptSeq++, pid: 0, kind: "opening",
        title: "开局选项：是否执行【繁殖】？",
        options: [
          { value: "reproduce", label: "繁殖", color: "emerald", tip: "放弃本回合其他操作，下回合开始时血量 +2（冷却 2 回合）。" },
          { value: "skip", label: "跳过，进入常规行动", color: "default", tip: "进入常规主动操作阶段。" }
        ]
      };
      this._pushState(true);
      this._showStepHint("步骤 1/3：每回合开始会先弹出【繁殖/迁徙】开局选项。先点击高亮的「繁殖」体验蓄力回血！");
      this.expected = {
        kind: "opening", value: "reproduce",
        wrongTip: "请点击高亮的「繁殖」按钮",
        onMatch: () => {
          this._addLog("🥚 你(寄生虫) 选择【繁殖】，放弃本回合其余操作，下回合将回复 +2 血！", "heal");
          this._emitAction(0, 0, "heal", "egg", "选择繁殖（下回合+2血）", null, "reproduce");
          this._pushState(false);
          this._later(() => {
            this._showModal({
              kicker: "技能解析 · 开局选项【繁殖】",
              title: "繁殖生效！但要留意寄生虫的饥饿机制",
              body: "除植物外所有角色都可在回合最开始选择【繁殖】（下回合 +2 血，直接结束本回合，冷却 2 回合）。",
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
          this._addLog("🦠 你(寄生虫) 发动【宿主转换】：节肢动物成为新终宿主，原终宿主环节动物转为中间宿主！", "skill");
          this._emitAction(0, 2, "special", "parasite", "宿主转换 → 节肢动物成为终宿主", null, "host_switch");
          this._pushState(false);
          this._later(() => {
            this._showModal({
              kicker: "技能解析 · 宿主转换",
              title: "转换成功！现在你同时拥有终宿主与中间宿主",
              body: "【宿主转换】每 3 回合可使用一次，能帮你把健康的新目标绑定为终宿主，并将原终宿主降级为中间宿主（捕食中间宿主伤害更高，达 -1 血）。",
              bio: "终宿主是寄生虫得以长久寄生与获胜的依傍，绝不能轻易让终宿主灭绝；而利用【宿主转换】淘汰残血中间宿主，正是寄生虫的致胜之道！",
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
          this._addLog("🎉 场上仅剩你与终宿主且中间宿主全灭，触发【寄生虫专属胜利】！", "round");
          this._emitAction(0, 1, "attack", "parasite", "捕食中间宿主 → 寄生虫胜利！", null, "parasite_feed");
          this._pushState(false);
          Sound.play("win");
          this._later(() => {
            this._showModal({
              kicker: "第 2/4 局胜利 · 寄生虫技能掌握",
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
      this._updateBar("第 3/4 局 · 食草动物技能");
      const players = [
        makePlayer({ pid: 0, name: "陪练AI", species: "鸟类", role: "食肉动物", hp: 3 }),
        makePlayer({ pid: 1, name: "你", isSelf: true, species: "节肢动物", role: "食草动物", hp: 4, attributes: ["喜湿", "r策略"] })
      ];
      this.game = makeBaseGame({
        roundNum: 1, activePid: 0, viewerPid: 1,
        plantProsperityDisabled: true, players
      });
      this._addLog("=== 板块二 · 第 3/4 局：食草动物技能教学（无地质环境）===", "round");
      this._addLog("食肉动物顺位靠前！陪练AI(鸟类) 对你发动了【捕食】！", "warn");
      this.game.myPrompt = {
        id: this.promptSeq++, pid: 1, kind: "modal",
        title: "遭到食肉动物捕食！请选择应对方式",
        desc: "陪练AI(鸟类·食肉) 正在捕食你！食草动物可选择【防御】或放弃防御发动【绝地反击】。",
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
          this._addLog("⚡ 你发动【绝地反击】：自身 -2 → 2 血，陪练AI(鸟类) 未能回血，并解锁针对它的【心理战】（下回合可用）！", "skill");
          this._emitAction(1, 0, "attack", "sword", "绝地反击！解锁心理战", null, "desperate_counter");
          this._pushState(false);
          this._later(() => {
            this._showModal({
              kicker: "技能解析 · 绝地反击",
              title: "以伤换权！阻止对方回血并解锁【心理战】",
              body: "食草动物被捕食时，【防御】与【绝地反击】二选一。发动【绝地反击】虽然自己承受 -2 血，但能让捕食者无法回血，并从下回合起解锁针对该食肉动物的【心理战】。",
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
          this._addLog("🥚 你对陪练AI(鸟类) 发动【育幼寄生】：若第 2 回合你未受伤，将在第 3 回合开始时自身 +2、对方 -1！", "skill");
          this._emitAction(1, 0, "special", "parasite", "埋下育幼寄生（2回合后生效）", null, "brood_parasitism");
          this._pushState(false);
          this._later(() => {
            this._showModal({
              kicker: "技能解析 · 育幼寄生",
              title: "已埋下【育幼寄生】！只要下回合不受伤就能大赚",
              body: "【育幼寄生】可在任意动物之间发动：只要你在下一回合未受到任何伤害（成功防御免伤也算未受伤），2 回合后就会自动生效：自身 +2 血、目标 -1 血。",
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
      this._addLog("陪练AI(鸟类) 再次对你发动【捕食】！", "warn");
      this.game.myPrompt = {
        id: this.promptSeq++, pid: 1, kind: "modal",
        title: "遭到捕食！这次请选择【防御】",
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
              kicker: "技能解析 · 防御",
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
          this._addLog("🧠 你对陪练AI(鸟类) 发动【心理战】，第 3 回合它无法再捕食你！", "skill");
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
            this._addLog("🐣 【育幼寄生】生效！你血量 +2 → 4，陪练AI(鸟类) -1 → 2！", "heal");
            this._addLog("🧠 陪练AI(鸟类) 受【心理战】影响本回合无法捕食，连续 2 回合未觅食触发饥饿 -1 → 1 血！", "damage");
            this._emitAction(1, 0, "heal", "parasite", "育幼寄生生效(+2/-1) + 对方饥饿-1", null, "brood_parasitism");
            this._pushState(false);
            this._later(() => {
              this._showModal({
                kicker: "技能联动 · 心理战 + 育幼寄生 + 饥饿机制",
                title: "连招大成！对手被心理战封锁，饥饿掉至 1 血！",
                body: "你的【育幼寄生】回复 +2 并打掉对手 1 血，紧接着【心理战】让对手连续 2 回合无法捕食，触发饥饿再扣 1 血（剩 1 血）！另外，所有动物还拥有【自我清洁】（下回合防寄生虫捕食）。",
                btnText: "最后一步：体验开局【迁徙】并获胜",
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
        title: "开局选项：体验【迁徙】",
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
          this._addLog("🌊 你发动【迁徙】，获得 3 回合防寄生护盾！", "heal");
          this._emitAction(1, 1, "buff", "shield", "迁徙护盾（3回合防新寄生）", null, "migrate");
          this._pushState(false);
          this._later(() => {
            // 第 4 回合：AI 鸟类再次捕食失败，直接饥饿至 0 灭绝
            this.game.roundNum = 4;
            this.game.activePid = 0;
            ai.hp = 0; ai.alive = false; ai.deathRound = 4;
            this._addLog("=== 第 4 回合开始 ===", "round");
            this._addLog("陪练AI(鸟类) 饥肠辘辘扑空，连续未成功捕食再次触发饥饿 -1 → 0 灭绝！", "death");
            this._addLog("🎉 你依靠防御与策略拖垮掠食者，获得【通用胜利】！", "round");
            this._emitAction(0, 0, "attack", "cross", "掠食者饥饿灭绝 → 食草动物胜利！", null, "death");
            this._pushState(false);
            Sound.play("win");
            this._later(() => {
              this._showModal({
                kicker: "第 3/4 局胜利 · 食草动物技能掌握",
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
      this._updateBar("第 4/4 局 · 食肉动物技能");
      const players = [
        makePlayer({ pid: 0, name: "你", isSelf: true, species: "哺乳类", role: "食肉动物", hp: 4, attributes: ["耐寒", "K策略"] }),
        makePlayer({ pid: 1, name: "陪练AI", species: "两栖类", role: "食草动物", hp: 5 })
      ];
      this.game = makeBaseGame({
        roundNum: 1, activePid: 0, viewerPid: 0,
        plantProsperityDisabled: true, players
      });
      this._addLog("=== 板块二 · 第 4/4 局：食肉动物技能教学（无地质环境）===", "round");
      this._addLog("本局你扮演【哺乳类·食肉】，面对 5 血的【两栖类·食草】。", "info");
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
          this._addLog("🥷 你暗中对陪练AI(两栖类) 发动了【潜行伏击】（仅自己可见），下回合捕食将造成致命一击！", "skill");
          this._emitAction(0, 1, "special", "ambush", "潜行伏击已暗中锁定目标", null, "stealth_ambush");
          this._pushState(false);
          this._later(() => {
            this._showModal({
              kicker: "技能解析 · 潜行伏击",
              title: "暗中锁定成功！下回合将打出破防重击",
              body: "【潜行伏击】放弃本回合捕食，换取下回合对目标的强力偷袭：固定造成 -3 血、自身 +2 血，并且完全无视对方的防御、绝地反击、鸟类飞行、环节闪避与软体动物贝壳（仅会被心理战打断）。",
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
          this._addLog("🥷 【潜行伏击】爆发！你对陪练AI(两栖类) 造成 3 点破防伤害（5 → 2），自身回复 +2 → 6！", "damage");
          this._emitAction(0, 1, "attack", "ambush", "潜行伏击爆发！-3血 / 自身+2", null, "stealth_ambush");
          this._pushState(false);
          this._later(() => {
            this._showModal({
              kicker: "效果解析 · 伏击爆发",
              title: "重创对手！现在对手只剩 2 血，进入下回合收尾",
              body: "潜行伏击直接打掉对手 3 点血量且让你回到满血 6 点。下回合伏击处于冷却中，我们用一次普通【捕食】试试看会发生什么！",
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
          this._addLog("🐺 你(哺乳类) 普通捕食陪练AI(两栖类·脊椎动物)，触发哺乳类天赋伤害 +1，共造成 -2 血 → 0 灭绝！", "damage");
          this._addLog("🎉 你击败了对手，完成全部技能教学！", "round");
          this._emitAction(0, 1, "attack", "sword", "哺乳类捕食脊椎动物：-2 血！", null, "predation");
          this._pushState(false);
          Sound.play("win");
          this._later(() => {
            this._showModal({
              kicker: "悬念伏笔 · 板块二完成！",
              title: "等等！刚才普通捕食为什么直接扣了对手 2 点血？",
              body: "此前几次普通捕食操作都是令对方 -1 血，但刚才你扮演的【哺乳类】并没有使用潜行伏击，却通过普通捕食直接让【两栖类（脊椎动物）】掉了 2 血并瞬间灭绝！\n\n为什么哺乳类捕食脊椎动物会导致伤害 +1？这就涉及到各个物种特有的【天赋】与开局随机分配的【属性】了！",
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
      this._updateBar("典型天赋实操 1/4 · 两栖与哺乳");
      const players = [
        makePlayer({ pid: 0, name: "你", isSelf: true, species: "两栖类", role: "食肉动物", hp: 4, attributes: ["食肉", "喜湿"] }),
        makePlayer({ pid: 1, name: "陪练AI", species: "节肢动物", role: "食草动物", hp: 2 })
      ];
      this.game = makeBaseGame({
        roundNum: 1, activePid: 0, viewerPid: 0,
        plantProsperityDisabled: true, players
      });
      this._addLog("=== 板块三 · 物种天赋与属性：演练 1/4（两栖类 & 哺乳类）===", "round");
      this._pushState(true);
      this._showModal({
        kicker: "板块三 · 物种天赋与属性",
        title: "每个物种都有源自真实生物学的独特天赋！",
        body: "《竞生岛》共有 12 种生物，你无需死记硬背——随时将鼠标悬停在任意物种卡牌或技能按钮上（手机端点击卡牌/长按技能），就能立刻查看完整天赋与规则！\n\n先揭晓刚才的伏笔：【哺乳类】捕食脊椎动物伤害 +1，而【两栖类】捕食无脊椎动物伤害 +1。现在你扮演两栖类，亲自试试捕食 2 血的无脊椎动物（节肢动物）！",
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
              this._addLog("🐸 你(两栖类) 触发天赋【捕食无脊椎伤害+1】，对节肢动物造成 -2 血直接淘汰！", "damage");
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
      this._updateBar("典型天赋实操 2/4 · 爬行类羊膜卵");
      const players = [
        makePlayer({ pid: 0, name: "陪练AI", species: "哺乳类", role: "食肉动物", hp: 4 }),
        makePlayer({ pid: 1, name: "你", isSelf: true, species: "爬行类", role: "食草动物", hp: 2, attributes: ["食草", "耐热"], amnioticEggUsed: false })
      ];
      this.game = makeBaseGame({
        roundNum: 2, activePid: 0, viewerPid: 1,
        plantProsperityDisabled: true, players
      });
      this._addLog("=== 天赋演练 2/4：爬行类【羊膜卵】===", "round");
      this._addLog("陪练AI(哺乳类) 对你发动捕食，你的爬行类血量降至 2 血（进入濒死状态 ≤ 2）！", "warn");
      this.game.myPrompt = {
        id: this.promptSeq++, pid: 1, kind: "modal",
        title: "濒死触发！是否孵化【羊膜卵】？",
        desc: "你的爬行类血量已降至 2（≤2 濒死线）。爬行类专属被动：整局游戏限 1 次，可随时孵化羊膜卵，立刻回复 +3 血！",
        options: [
          { value: "hatch", label: "孵化羊膜卵（立刻 +3 血）", primary: true },
          { value: "skip", label: "暂不孵化", primary: false }
        ]
      };
      this._pushState(true);
      this._showStepHint("爬行类进入濒死状态（≤2血）！点击弹窗中「孵化羊膜卵」，体验绝地回血！");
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
              kicker: "天赋解析 · 爬行类【羊膜卵】",
              title: "瞬间回血 +3！爬行类的保命王牌",
              body: "只要爬行类血量降到 ≤ 2（无论是否在自己回合内），都会弹出【孵化羊膜卵】选项，一次性回复 +3 血（整局限 1 次）。",
              bio: "爬行类是地球上最早的羊膜动物，羊膜卵自带羊水与坚韧保护壳，彻底摆脱了繁殖对水环境的限制，因此在演化史上实现了真正的陆地征服。",
              btnText: "下一个天赋：软体动物【贝壳】",
              onConfirm: () => this._m3MolluskDemo()
            });
          }, 850);
        }
      };
      this.syncHighlights();
    },

    _m3MolluskDemo() {
      this._updateBar("典型天赋实操 3/4 · 软体动物贝壳");
      const players = [
        makePlayer({ pid: 0, name: "陪练AI", species: "鸟类", role: "食肉动物", hp: 4 }),
        makePlayer({ pid: 1, name: "你", isSelf: true, species: "软体动物", role: "食草动物", hp: 4, attributes: ["喜湿", "r策略"], hasShell: true })
      ];
      this.game = makeBaseGame({
        roundNum: 2, activePid: 0, viewerPid: 1,
        plantProsperityDisabled: true, players
      });
      this._addLog("=== 天赋演练 3/4：软体动物【贝壳】===", "round");
      this._addLog("上一回合你未受到任何伤害，软体动物自动制造了【贝壳】护盾（卡牌上可见“贝壳”徽章）。", "info");
      this._pushState(true);
      this._showModal({
        kicker: "天赋演练 3/4 · 软体动物【贝壳】",
        title: "先看看你卡牌上的「贝壳」状态徽章！",
        body: "软体动物只要本回合未受到任何伤害，回合末就会自动造出一枚【贝壳】，在下回合免费抵御任意一次伤害（包括捕食、地质灾害或瘟疫！仅潜行伏击可绕过，且贝壳会保留）。\n\n点击下方按钮，看陪练 AI 攻击你的贝壳会发生什么！",
        bio: "软体动物（如贝类、鹦鹉螺）的外套膜能分泌碳酸钙形成坚硬贝壳，是寒武纪以来最经典的防御演化策略之一。",
        btnText: "让陪练 AI 发动捕食测试贝壳",
        onConfirm: () => {
          const me = this.game.players[1];
          me.hasShell = false;
          this._addLog("🐚 陪练AI(鸟类) 发动捕食，你的软体动物触发【贝壳】完全抵御了本次伤害！（0 伤害）", "heal");
          this._emitAction(1, 1, "buff", "shield", "贝壳抵御伤害！（0 伤）", null, "shell_block");
          this._pushState(false);
          this._later(() => {
            this._showModal({
              kicker: "效果验证 · 贝壳挡伤成功",
              title: "毫发无伤！贝壳帮你挡下了完整一次攻击",
              body: "只要下一回合你再次保持不受伤，软体动物又会重新造出新贝壳。接下来看看植物界最极端的两位代表：【被子植物】与【苔藓】！",
              btnText: "进入天赋演练 4/4：被子植物 vs 苔藓",
              onConfirm: () => this._m3AngioMossDemo()
            });
          }, 900);
        }
      });
    },

    _m3AngioMossDemo() {
      this._updateBar("典型天赋实操 4/4 · 被子植物与苔藓");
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
      this._showStepHint("点击「种间竞争」→ 选中「苔藓（3血）」，检验被子植物【种间竞争伤害翻倍】的威力！");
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
              kicker: "天赋解析 · 被子植物 & 苔藓",
              title: "一击 -3 血！被子植物的竞争统治力",
              body: "被子植物【种间竞争伤害翻倍】且【被捕食 25% 免伤】，但代价是【瘟疫伤害翻倍】；而【苔藓】在有其他植物竞争时每回合自动 -0.5 血，却能免疫除西伯利亚火山外几乎所有地质灾害！",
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
        kicker: "基础三 · 开局随机属性（共 4 组互斥对）",
        title: "所有角色开局均随机获得 2 项独立隐藏属性",
        body: "每局开始时，包括食肉/食草动物在内的全部 9 名角色，都会从以下 4 组互斥属性对中随机抽选 2 组各得 1 项（「食草/食肉」是阵营身份，不再占用属性位）。这些属性开局仅自己可见，会在对应地质事件中决定你的命运：",
        attrTable: [
          { pair: "1. 耐热 vs 耐寒", desc: "关联【休伦冰河期】与【古新世始新世极热事件】的免疫或加重伤害。" },
          { pair: "2. 喜湿 vs 喜干", desc: "关联【卡尼期洪积事件】与【石炭纪雨林崩溃事件】的免疫或加重伤害。" },
          { pair: "3. 适应高氧 vs 适应低氧", desc: "关联【大氧化事件】与【泥盆纪海洋富营养化事件】的伤害判定。" },
          { pair: "4. r策略 vs K策略", desc: "关联【早三叠世生物复苏事件】（r策略 +1.5，无此组 +0.5）与【大奥陶纪生物辐射事件】（K策略 +1.5，无此组 +0.5）。" }
        ],
        bio: "生态学核心概念【r/K选择理论】：r策略生物（如蒲公英、蝗虫、鼠类）繁殖极快、世代短，擅长在大灭绝后的空旷环境中迅速扩张；K策略生物（如大象、鲸、大型乔木）繁殖慢但竞争力强、寿命长，擅长在稳定饱和的生态系统中占据优势生态位。",
        btnText: "进入基础四：地质年代、事件与瘟疫",
        onConfirm: () => this.runModule(3)
      });
    },

    // ========================================================================
    // 板块四：地质年代、地质事件与瘟疫 → 引导点击《规则速查》结束教程
    // ========================================================================
    _startModule4() {
      this._updateBar("环境演化 1/4 · 地质年代");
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
      this._addLog("本局你扮演【苔藓】（隐藏属性：耐寒、喜干），同场展示 AI 哺乳类（耐寒）与 AI 蕨类植物（耐热）。", "info");
      this._pushState(true);
      this._showModal({
        kicker: "板块四 · 地质年代、事件与瘟疫",
        title: "见证大自然的伟力：属性与天赋如何决定生死",
        body: "本局你扮演【苔藓】，携带属性「耐寒 + 喜干」。为了方便观察，我们暂时公开了同场 AI 的属性。下面你将依次亲身经历：地质年代、冰河期、西伯利亚火山大爆发与随机瘟疫！",
        btnText: "第 1 幕：刷新地质年代「白垩纪」",
        onConfirm: () => this._m4EraStep()
      });
    },

    _m4EraStep() {
      this.game.currentEra = "白垩纪";
      this.game.currentEraBuffs = ["哺乳类"];
      this.game.players[0].hp = 5;
      this._addLog("⏳ 地质年代刷新：【白垩纪】！受惠物种【哺乳类】血量 +1 → 5！", "env");
      this._emitBanner("era", "白垩纪降临", "该地质年代的繁盛物种获得演化红利", "受惠(+1)：哺乳类", { eraName: "白垩纪" });
      this._pushState(false);
      this._later(() => {
        this._showModal({
          kicker: "环境解析 1/4 · 地质年代",
          title: "【白垩纪】降临，哺乳类获得 +1 血增益！",
          body: "每回合开始都会刷新九大地质年代之一（如奥陶纪、泥盆纪、侏罗纪、白垩纪等），对应在历史上繁盛的物种会自动获得 +1 血增益（注意：地质年代与地质事件可以同时叠加生效）。",
          btnText: "第 2 幕：触发「休伦冰河期」（属性判定）",
          onConfirm: () => this._m4IceAgeStep()
        });
      }, 1700);
    },

    _m4IceAgeStep() {
      this._updateBar("环境演化 2/4 · 属性与冰河期");
      this.game.roundNum = 2;
      this.game.currentEvent = "休伦冰河期";
      this.game.currentEventDesc = TUT_EVENT_DESC["休伦冰河期"];
      // 你（苔藓·耐寒）免疫；哺乳类（耐寒）免疫；蕨类（耐热）重创 -1.5 → 2.5
      this.game.players[2].hp = 2.5;
      this._addLog("❄️ 地质事件触发：【休伦冰河期】！你(耐寒)与哺乳类(耐寒)免疫；蕨类植物(耐热) 受到 -1.5 血重创 → 2.5！", "damage");
      this._emitBanner("event", "休伦冰河期", "全球急剧降温冰封，耐寒者免疫，无耐寒 -1，耐热者反受 -1.5 重创", "耐寒免疫 · 耐热 -1.5", { eventName: "休伦冰河期" });
      this._pushState(false);
      this._later(() => {
        this._showModal({
          kicker: "环境解析 2/4 · 开局属性 × 地质事件",
          title: "耐寒让你毫发无伤，耐热的蕨类却惨遭 -1.5 血！",
          body: "这就是开局随机属性的核心作用：面对【休伦冰河期】，拥有「耐寒」属性直接免疫，无耐寒者 -1 血，而拥有相反属性「耐热」者会受到更严重的 -1.5 血惩罚！同理，喜湿/喜干对应卡尼期洪积，高氧/低氧对应大氧化与富营养化事件。",
          bio: "约 24 亿年前的休伦冰河期是地球历史上最漫长的冰期之一，低温筛选淘汰了大量不耐寒的原始生物。",
          btnText: "第 3 幕：触发「西伯利亚火山大爆发」",
          onConfirm: () => this._m4VolcanoStep()
        });
      }, 1700);
    },

    _m4VolcanoStep() {
      this._updateBar("环境演化 3/4 · 苔藓与西伯利亚火山");
      this.game.roundNum = 3;
      this.game.currentEvent = "西伯利亚火山大爆发";
      this.game.currentEventDesc = TUT_EVENT_DESC["西伯利亚火山大爆发"];
      // 哺乳类(食肉) -1 → 4；苔藓 4 → ceil(4*0.25)=1；蕨类不受火山影响
      this.game.players[0].hp = 4;
      this.game.players[1].hp = 1;
      this._addLog("🌋 地质事件触发：【西伯利亚火山大爆发】！食肉动物(哺乳类) -1 → 4；你的【苔藓】血量骤降至 25% 向上取整（4 → 1）！", "damage");
      this._emitBanner("event", "西伯利亚火山大爆发", "海量二氧化硫与火山灰遮蔽天日！食肉动物 -1，苔藓血量骤降至 25%（向上取整）", "食肉 -1 · 苔藓 4→1", { eventName: "西伯利亚火山大爆发" });
      this._pushState(false);
      this._later(() => {
        this._showModal({
          kicker: "环境解析 3/4 · 物种天赋 × 地质灾变",
          title: "惊险！免疫几乎所有灾害的苔藓，唯独在火山中瞬间残血！",
          body: "你的苔藓血量直接从 4 血暴跌至 1 血（4 × 25% 向上取整 = 1），同时所有食肉动物也会 -1 血。",
          bio: "苔藓虽然生命力顽强、可以抵御几乎所有自然灾害，但却因缺乏角质层保护而对二氧化硫极度敏感，因此在“西伯利亚火山大爆发”的酸雨与硫化物毒雾中会遭到毁灭性冲击。",
          btnText: "第 4 幕：触发每 3 回合的「随机瘟疫」",
          onConfirm: () => this._m4PlagueStep()
        });
      }, 1800);
    },

    _m4PlagueStep() {
      this._updateBar("环境演化 4/4 · 随机瘟疫");
      // 先模拟苔藓回血至 2，再吃植物瘟疫 -1 剩 1，展示蕨类免疫植物瘟疫
      this.game.players[1].hp = 2;
      this._pushState(false);
      this._later(() => {
        this.game.currentPlague = "植物";
        this.game.players[1].hp = 1;
        this._addLog("☣️ 第 3 回合随机瘟疫爆发：【植物瘟疫】！你(苔藓) 血量 -1 → 1；AI-蕨类因天赋【免疫植物瘟疫】毫发无伤！", "damage");
        this._emitBanner("plague", "植物瘟疫爆发", "每 3 回合随机席卷一个生物大类（植物/无脊椎/脊椎/寄生虫）", "受感染群体 -1（蕨类免疫）", {
          plagueDamages: [{ pid: 1, delta: 1 }]
        });
        this._pushState(false);
        this._later(() => {
          this._showModal({
            kicker: "基础教程完成！",
            title: "恭喜完成基础教程！你已经可以开局对战了",
            body: "你已经掌握了四大胜利条件、基础技能、物种天赋、4 组随机属性与地质灾变。接下来强烈建议继续体验【进阶教程】（4 关）：学习习得型反制技能、潜行伏击、局面研判以及 r/K 策略深度生态科普！",
            bullets: [
              "进阶一：习得技能与反制链（释放毒素、食肉者、绝地反击 → 心理战、免疫防御）。",
              "进阶二：高阶主动技能（潜行伏击、育幼寄生、自我清洁、宿主转换与寄生特化）。",
              "进阶三：9 人局残局研判（生态崩溃倒计时、似然竞争、专性共生锁胜）。",
              "进阶四：深度生物学科普（早三叠世生物复苏、大奥陶纪生物辐射、石炭纪雨林崩溃）。"
            ],
            btnText: "继续挑战：进阶教程（4 关）",
            onConfirm: () => this.runModule(4)
          });
        }, 1700);
      }, 250);
    }
,

    // ========================================================================
    // 进阶一（idx=4）：习得型技能与反制链（释放毒素 / 食肉者 / 绝地反击→心理战 / 免疫防御）
    // ========================================================================
    _startAdvModule1() {
      this._updateBar("进阶一 1/2 · 植物释放毒素与食肉者");
      const players = [
        makePlayer({ pid: 0, name: "陪练AI-食草", species: "爬行类", role: "食草动物", hp: 3, attributes: ["耐热", "r策略"] }),
        makePlayer({ pid: 1, name: "你", isSelf: true, species: "蕨类植物", role: "植物", hp: 4, attributes: ["喜湿", "K策略"] })
      ];
      this.game = makeBaseGame({
        roundNum: 3, activePid: 1, viewerPid: 1,
        plantProsperityDisabled: true, players
      });
      this._addLog("=== 进阶一：习得型技能与反制链 ===", "round");
      this._addLog("你在前两回合已累计受到陪练AI(爬行类) 3 点捕食伤害，解锁了【食肉者】并习得了针对爬行类的【毒素】！", "skill");
      this.game.players[1].learnedToxins = ["爬行类"];
      this._pushState(true);
      this._showModal({
        kicker: "进阶一 · 习得型技能与反制链",
        title: "被动挨打也能反杀：毒素、食肉者与心理战",
        body: "游戏中有多种「必须先满足条件才能习得」的强力反制技能，它们是弱势阵营翻盘的关键：",
        bullets: [
          "【释放毒素（植物）】：被食草捕食时主动选受 2 伤习得，后续被该物种捕食可反伤并禁其下次再捕自己（触发 2 次后失效可重学）。",
          "【食肉者（植物）】：被某动物累计造成 ≥3 伤后解锁，可主动反过来捕食该动物（+1/-1，当回合暂停光合，冷却 1 回合）。",
          "【天然驱虫剂（植物）/ 免疫防御（动物）】：被寄生虫捕食后分别有概率习得反伤或 50% 彻底驱逐寄生虫。"
        ],
        bio: "捕蝇草、猪笼草等食虫植物在贫瘠生境中演化出捕食动物的能力；夹竹桃、茄科植物则合成次生代谢毒素抵御植食动物啃食。",
        btnText: "实操：用【食肉者】反杀食草动物",
        onConfirm: () => {
          this.game.myPrompt = {
            id: this.promptSeq++, pid: 1, kind: "action",
            title: "你的回合：蕨类植物（已解锁食肉者）", actionsLeft: 3,
            options: [
              { type: "carnivore_plant", label: "🪴 食肉者捕食", tip: "反过来捕食曾累计对自己造成≥3伤的动物（目标-1，自身+1，当回合无光合，冷却1回合）。", color: "danger", needsTarget: true, validTargets: [0], enabled: true }
            ]
          };
          this._pushState(false);
          this._showStepHint("点击「食肉者捕食」，再悬停/长按「陪练AI-食草」预览直接血量变化，随后点击确认反击！");
          this.expected = {
            kind: "action", actionType: "carnivore_plant", targetId: 0,
            wrongTip: "请点击「食肉者捕食」并选中陪练AI-食草",
            onMatch: () => {
              this.game.players[0].hp = 2;
              this.game.players[1].hp = 5;
              this._addLog("🪴 你发动【食肉者捕食】反咬陪练AI-食草！目标 -1 → 2，自身 +1 → 5！", "skill");
              this._emitAction(1, 0, "attack", "sprout", "食肉者反杀：-1 / +1", null, "carnivore_plant");
              this._pushState(false);
              this._later(() => this._adv1PsychWarDemo(), 1000);
            }
          };
          this.syncHighlights();
        }
      });
    },

    _adv1PsychWarDemo() {
      this._updateBar("进阶一 2/2 · 绝地反击解锁心理战");
      const players = [
        makePlayer({ pid: 0, name: "陪练AI-食肉", species: "哺乳类", role: "食肉动物", hp: 4, attributes: ["耐寒", "K策略"] }),
        makePlayer({ pid: 1, name: "你", isSelf: true, species: "两栖类", role: "食草动物", hp: 3, attributes: ["喜湿", "r策略"], psychWarUnlockByPredator: { 0: true } })
      ];
      this.game = makeBaseGame({
        roundNum: 3, activePid: 1, viewerPid: 1,
        plantProsperityDisabled: true, players
      });
      this._addLog("上一回合你对哺乳类发动了【绝地反击】（自损2血但阻断对方回血），成功解锁针对它的【心理战】！", "skill");
      this.game.myPrompt = {
        id: this.promptSeq++, pid: 1, kind: "action",
        title: "你的回合：两栖类（已解锁心理战）", actionsLeft: 3,
        options: [
          { type: "psych_war", label: "🧠 心理战", tip: "指定曾反击过且血量>2的食肉动物，使其下回合无法捕食自己（同时可破除其潜行伏击），冷却1回合。", color: "purple", needsTarget: true, validTargets: [0], enabled: true }
        ]
      };
      this._pushState(true);
      this._showStepHint("点击「心理战」并选中「陪练AI-食肉」，使其下回合无法捕食你（还能废掉对方暗藏的潜行伏击）！");
      this.expected = {
        kind: "action", actionType: "psych_war", targetId: 0,
        wrongTip: "请点击「心理战」并选中陪练AI-食肉",
        onMatch: () => {
          this._addLog("🧠 你对陪练AI-食肉发动【心理战】！它下回合将被禁止捕食你（若正在潜行伏击也会立即失效）！", "skill");
          this._emitAction(1, 0, "special", "wave", "心理战震慑：下回合禁捕", null, "psych_war");
          this._pushState(false);
          this._later(() => {
            this._showModal({
              kicker: "进阶一完成",
              title: "习得型反制链已掌握！",
              body: "注意【心理战】的限制：当食肉动物血量 ≤ 2 时，它已被逼到绝境，无法再被心理战震慑！接下来我们学习食肉动物的王牌杀招【潜行伏击】以及寄生/育幼博弈。",
              btnText: "进入进阶二：潜行伏击与宿主博弈",
              onConfirm: () => this.runModule(5)
            });
          }, 950);
        }
      };
      this.syncHighlights();
    },

    // ========================================================================
    // 进阶二（idx=5）：潜行伏击、育幼寄生与宿主博弈
    // ========================================================================
    _startAdvModule2() {
      this._updateBar("进阶二 1/2 · 食肉动物潜行伏击");
      const players = [
        makePlayer({ pid: 0, name: "你", isSelf: true, species: "爬行类", role: "食肉动物", hp: 4, attributes: ["耐热", "K策略"] }),
        makePlayer({ pid: 1, name: "陪练AI-鸟类", species: "鸟类", role: "食草动物", hp: 3, attributes: ["耐寒", "r策略"] })
      ];
      this.game = makeBaseGame({
        roundNum: 2, activePid: 0, viewerPid: 0,
        plantProsperityDisabled: true, players
      });
      this._addLog("=== 进阶二：潜行伏击、育幼寄生与宿主博弈 ===", "round");
      this._pushState(true);
      this._showModal({
        kicker: "进阶二 · 潜行伏击（暗中蓄力一击必杀）",
        title: "克制鸟类飞行与软体贝壳的终极杀招",
        body: "面对 50% 飞行免伤的鸟类或带贝壳的软体动物，常规捕食很不稳定。食肉动物可选择本回合放弃捕食，暗中发动【潜行伏击】（仅自己可见）：下回合对其捕食时，固定造成 3 点伤害、自身 +2 血，且无视防御、绝地反击、鸟类飞行与软体贝壳（贝壳保留）！",
        bio: "鳄鱼、猫科等伏击型捕食者通过隐蔽潜行大幅缩短攻击距离，让猎物来不及启动逃逸或防御反应。",
        btnText: "实操：先蓄力潜行伏击，下回合一击斩杀",
        onConfirm: () => {
          this.game.myPrompt = {
            id: this.promptSeq++, pid: 0, kind: "action",
            title: "你的回合（第2回合）：准备潜行伏击", actionsLeft: 3,
            options: [
              { type: "stealth_ambush", label: "🕶 潜行伏击", tip: "暗中锁定一名食草动物，下回合捕食固定 -3 血、自身 +2 血，无视防御/飞行/贝壳。", color: "purple", needsTarget: true, validTargets: [1], enabled: true }
            ]
          };
          this._pushState(false);
          this._showStepHint("点击「潜行伏击」并选中「陪练AI-鸟类」（该标记仅自己可见）！");
          this.expected = {
            kind: "action", actionType: "stealth_ambush", targetId: 1,
            wrongTip: "请点击「潜行伏击」并选中陪练AI-鸟类",
            onMatch: () => {
              this.game.roundNum = 3;
              this.game.players[0].stealthAmbushTargetId = 1;
              this.game.players[0].stealthAmbushRound = 3;
              this._addLog("🕶 你暗中对陪练AI-鸟类设下了【潜行伏击】！进入第 3 回合，现在兑现致命一击！", "skill");
              this.game.myPrompt = {
                id: this.promptSeq++, pid: 0, kind: "action",
                title: "你的回合（第3回合）：兑现潜行伏击", actionsLeft: 3,
                options: [
                  { type: "animal_prey", label: "⚔ 捕食（潜行伏击就绪）", tip: "兑现潜行伏击：固定造成 3 点伤害、自身 +2 血，无视鸟类飞行免伤！", color: "danger", needsTarget: true, validTargets: [1], enabled: true }
                ]
              };
              this._pushState(false);
              this._showStepHint("点击「捕食」，悬停/长按鸟类卡牌可看到直接预览「3 → 0 (-3)」与自身「+2」，点击确认斩杀！");
              this.expected = {
                kind: "action", actionType: "animal_prey", targetId: 1,
                wrongTip: "请点击「捕食」并选中陪练AI-鸟类兑现伏击",
                onMatch: () => {
                  this.game.players[0].stealthAmbushTargetId = null;
                  this.game.players[0].hp = 6;
                  this.game.players[1].hp = 0;
                  this.game.players[1].alive = false;
                  this.game.players[1].deathRound = 3;
                  this._addLog("💥 潜行伏击兑现！无视鸟类飞行，造成 3 点致命伤害（3→0 灭绝），你回血 +2 → 6！", "death");
                  this._emitAction(0, 1, "attack", "ambush", "潜行伏击：-3 / +2！", null, "stealth_ambush");
                  this._pushState(false);
                  this._later(() => this._adv2OtherSkillsSummary(), 1050);
                }
              };
              this.syncHighlights();
            }
          };
          this.syncHighlights();
        }
      });
    },

    _adv2OtherSkillsSummary() {
      this._updateBar("进阶二 2/2 · 育幼寄生、自我清洁与宿主机制");
      this._showModal({
        kicker: "进阶二 · 其他高阶主动机制速览",
        title: "灵活运用这些技能，打乱对手节奏",
        body: "除了潜行伏击，实战中还有 4 项容易被忽略却极具战术价值的主动操作：",
        bullets: [
          "【育幼寄生（动物）】：对另一动物发动，若你在下回合全程未受伤，2 回合后自身 +2 血、目标 -1 血（类似杜鹃巢寄生）。",
          "【自我清洁（动物）】：消耗 1 次操作，下回合完全免疫寄生虫捕食，常用来卡死缺血的寄生虫。",
          "【宿主转换 / 宿主继任（寄生虫）】：每 3 回合可更换终宿主（原终宿主转为中间宿主，被吸 -1 血）；终宿主死后下回合可将中间宿主扶正为终宿主。",
          "【根系扩张 & 寄生特化（植物）】：连续 2 回合 ≥3 血解锁根系扩张（吸另一植物 -1/+1）；第 3 回合起若生态繁荣无望，可发动寄生特化（如菟丝子）直接转为寄生虫！"
        ],
        btnText: "进入进阶三：9人局生态局面研判",
        onConfirm: () => this.runModule(6)
      });
    },

    // ========================================================================
    // 进阶三（idx=6）：局面研判（生态崩溃控血、似然竞争、共生锁胜）
    // ========================================================================
    _startAdvModule3() {
      this._updateBar("进阶三 · 9人残局局面研判");
      const players = [
        makePlayer({ pid: 0, name: "AI-寄生虫", species: "寄生虫", role: "寄生虫", hp: 3, finalHostId: 1 }),
        makePlayer({ pid: 1, name: "你", isSelf: true, species: "哺乳类", role: "食肉动物", hp: 4, attributes: ["耐寒", "K策略"] }),
        makePlayer({ pid: 2, name: "AI-食肉2", species: "爬行类", role: "食肉动物", hp: 3 }),
        makePlayer({ pid: 3, name: "AI-独苗食草", species: "软体动物", role: "食草动物", hp: 1.5 }),
        makePlayer({ pid: 4, name: "AI-食草2", species: "鸟类", role: "食草动物", hp: 0, alive: false, deathRound: 4 }),
        makePlayer({ pid: 5, name: "AI-食草3", species: "两栖类", role: "食草动物", hp: 0, alive: false, deathRound: 5 }),
        makePlayer({ pid: 6, name: "AI-植物1", species: "蕨类植物", role: "植物", hp: 4 }),
        makePlayer({ pid: 7, name: "AI-植物2", species: "裸子植物", role: "植物", hp: 3 }),
        makePlayer({ pid: 8, name: "AI-植物3", species: "被子植物", role: "植物", hp: 0, alive: false, deathRound: 4 })
      ];
      this.game = makeBaseGame({
        roundNum: 6, activePid: 1, viewerPid: 1,
        currentEra: "白垩纪", currentEvent: "寒武纪生命大爆发",
        plantProsperityDisabled: true, players
      });
      this._addLog("=== 进阶三：局面研判（切忌盲目杀光猎物！）===", "round");
      this._pushState(true);
      this._showModal({
        kicker: "进阶三 · 局面研判实战考题",
        title: "场上只剩 1 只残血食草动物，但还有另一只食肉动物和寄生虫！",
        body: "仔细观察局势：你是【哺乳类（食肉）】，当前 4 血很健康，场上还有【AI-食肉2】与【AI-寄生虫】。而【AI-独苗食草】仅剩 1.5 血。此时如果直接把它吃死，并不能达成「唯一食肉专属胜利」，反而会触发【3 回合后食肉动物全体生态崩溃】！\n\n此刻最合理的局面研判是？",
        bullets: [
          "正确思路：先用【种间竞争】削弱同阵营对手【AI-食肉2】（或与健康植物结成共生），留住独苗食草避免触发生态崩溃！",
          "【似然竞争 & 竞争释放】：被成功捕食后可拉同阵营高血量同行 -1 血；同分类物种灭绝时，存活同行 +1 血、曾与它种间竞争过的人 +2 血。",
          "【专性共生锁胜】：若场上仅剩唯一一对专性共生或一方达胜即共赢；但若有 ≥2 对专性同时达标，会互相阻塞直到只剩一对！"
        ],
        btnText: "实操：向 AI-食肉2 发起种间竞争",
        onConfirm: () => {
          this.game.myPrompt = {
            id: this.promptSeq++, pid: 1, kind: "action",
            title: "局面研判：优先解决同行竞争者", actionsLeft: 3,
            options: [
              { type: "compete", label: "🎲 种间竞争", tip: "与同阵营食肉动物掷骰对决，削弱同行竞争者而不是盲目杀光唯一猎物。", color: "default", needsTarget: true, validTargets: [2], enabled: true }
            ]
          };
          this._pushState(false);
          this._showStepHint("点击「种间竞争」，悬停/长按 AI-食肉2 可见随机结果预览「?」，随后点击确认对决！");
          this.expected = {
            kind: "action", actionType: "compete", targetId: 2,
            wrongTip: "请点击「种间竞争」并选中 AI-食肉2（爬行类）",
            onMatch: () => {
              this.game.players[1].hp = 3.5;
              this.game.players[2].hp = 1.5;
              this._addLog("🎲 种间竞争：你掷出 5 点 vs AI-食肉2 掷出 2 点！你仅 -0.5 → 3.5，对手 -1.5 → 1.5，同时保住了食物链！", "skill");
              this._emitAction(1, 2, "compete", "dice", "种间竞争胜出：5 vs 2", { actor: 5, target: 2 }, "compete");
              this._pushState(false);
              this._later(() => {
                this._showModal({
                  kicker: "进阶三完成",
                  title: "精准控场！这就是顶级生态博弈思维",
                  body: "永远在动手前想两步：杀掉猎物能否直接赢？不能赢时，会不会把自己拖入 3 回合生态崩溃？杀掉同行是否能顺带触发【竞争释放】回血？",
                  btnText: "进入进阶四：r/K 策略与新地质事件科普",
                  onConfirm: () => this.runModule(7)
                });
              }, 1100);
            }
          };
          this.syncHighlights();
        }
      });
    },

    // ========================================================================
    // 进阶四（idx=7）：r/K 策略与三大新增地质事件深度科普
    // ========================================================================
    _startAdvModule4() {
      this._updateBar("进阶四 1/3 · 早三叠世生物复苏（r策略）");
      const players = [
        makePlayer({ pid: 0, name: "你", isSelf: true, species: "爬行类", role: "食肉动物", hp: 3, attributes: ["r策略", "喜干"] }),
        makePlayer({ pid: 1, name: "AI-哺乳类", species: "哺乳类", role: "食草动物", hp: 3, attributes: ["K策略", "喜湿"], attrsHidden: false }),
        makePlayer({ pid: 2, name: "AI-蕨类", species: "蕨类植物", role: "植物", hp: 3, attributes: ["耐寒", "喜湿"], attrsHidden: false })
      ];
      this.game = makeBaseGame({
        roundNum: 1, activePid: null, viewerPid: 0,
        plantProsperityDisabled: true, players
      });
      this._addLog("=== 进阶四：r/K策略与古生态演化科普 ===", "round");
      this._pushState(true);
      this._showModal({
        kicker: "进阶四 · 深度生物学科普（1/3）",
        title: "r 策略 vs K 策略：两种截然不同的演化人生",
        body: "本局你携带【r策略 + 喜干】，AI-哺乳类携带【K策略 + 喜湿】，AI-蕨类不携带 r/K 策略属性（携带耐寒 + 喜湿）。下面依次演示三个极具科普价值的地质事件！",
        bio: "生态学家麦克阿瑟与威尔逊提出了著名的 r/K 选择理论：r 代表种群内禀增长率（重数量、快繁殖），K 代表环境容纳量（重质量、强竞争）。",
        btnText: "第 1 幕：早三叠世生物复苏事件",
        onConfirm: () => {
          this.game.currentEvent = "早三叠世生物复苏事件";
          this.game.currentEventDesc = TUT_EVENT_DESC["早三叠世生物复苏事件"];
          this.game.players[0].hp = 4.5; // r策略 +1.5
          // K策略不变 (3)
          this.game.players[2].hp = 3.5; // 无 +0.5
          this._addLog("🌱 触发【早三叠世生物复苏事件】：你(r策略) +1.5 → 4.5；AI-哺乳类(K策略) 不变；AI-蕨类(无r/K) +0.5 → 3.5！", "heal");
          this._emitBanner("event", "早三叠世生物复苏事件", "二叠纪末大灭绝后生态位极度空缺，r策略生物爆发式扩张", "r策略 +1.5 · K策略不变 · 无 +0.5", { eventName: "早三叠世生物复苏事件" });
          this._pushState(false);
          this._later(() => {
            this._showModal({
              kicker: "科普解析 1/3 · 早三叠世生物复苏",
              title: "灾变废墟上的「机会主义者」狂欢",
              body: "拥有「r策略」获得 +1.5 血，没有 r/K 属性者 +0.5 血，「K策略」不变。",
              bio: "约 2.52 亿年前二叠纪末大灭绝消灭了 90% 以上的物种。在早三叠世动荡荒芜的地球上，水龙兽等高繁殖、广食性的 r 策略“灾难类群”率先填满生态空白，开启了中生代复苏。",
              btnText: "第 2 幕：大奥陶纪生物辐射事件",
              onConfirm: () => this._adv4OrdovicianStep()
            });
          }, 1600);
        }
      });
    },

    _adv4OrdovicianStep() {
      this._updateBar("进阶四 2/3 · 大奥陶纪生物辐射（K策略）");
      this.game.roundNum = 2;
      this.game.currentEvent = "大奥陶纪生物辐射事件";
      this.game.currentEventDesc = TUT_EVENT_DESC["大奥陶纪生物辐射事件"];
      // 你(r策略) 不变 4.5；AI-哺乳类(K策略) +1.5 -> 4.5；AI-蕨类(无) +0.5 -> 4
      this.game.players[1].hp = 4.5;
      this.game.players[2].hp = 4;
      this._addLog("🪸 触发【大奥陶纪生物辐射事件】：AI-哺乳类(K策略) +1.5 → 4.5；你(r策略) 不变；AI-蕨类(无r/K) +0.5 → 4！", "heal");
      this._emitBanner("event", "大奥陶纪生物辐射事件", "海洋环境长期稳定，精细分化生态位的 K 策略物种迎来繁荣", "K策略 +1.5 · r策略不变 · 无 +0.5", { eventName: "大奥陶纪生物辐射事件" });
      this._pushState(false);
      this._later(() => {
        this._showModal({
          kicker: "科普解析 2/3 · 大奥陶纪生物辐射",
          title: "稳定世界的「精耕细作者」时代",
          body: "与早三叠世正好相反：在【大奥陶纪生物辐射事件】中，「K策略」获得 +1.5 血，没有 r/K 属性者 +0.5 血，「r策略」不变。",
          bio: "约 4.7 亿年前的大奥陶纪生物辐射（GOBE）使海洋生物科级多样性暴增三倍。生态位高度细分、竞争激烈，更注重竞争力与亲代投入的 K 策略物种脱颖而出。",
          btnText: "第 3 幕：石炭纪雨林崩溃事件",
          onConfirm: () => this._adv4CarboniferousStep()
        });
      }, 1600);
    },

    _adv4CarboniferousStep() {
      this._updateBar("进阶四 3/3 · 石炭纪雨林崩溃（喜干 vs 喜湿）");
      this.game.roundNum = 3;
      this.game.currentEvent = "石炭纪雨林崩溃事件";
      this.game.currentEventDesc = TUT_EVENT_DESC["石炭纪雨林崩溃事件"];
      // 你(喜干) 0 伤；AI-哺乳类(喜湿) -1.5 -> 3；AI-蕨类(喜湿) -1.5 -> 2.5
      this.game.players[1].hp = 3;
      this.game.players[2].hp = 2.5;
      this._addLog("🏜️ 触发【石炭纪雨林崩溃事件】：你(喜干) 免伤！AI-哺乳类与AI-蕨类(喜湿) 均受 -1.5 血重创！", "damage");
      this._emitBanner("event", "石炭纪雨林崩溃事件", "全球变冷变干、热带沼泽雨林碎片化：喜干免伤，无属性 -1，喜湿 -1.5", "喜干免疫 · 无 -1 · 喜湿 -1.5", { eventName: "石炭纪雨林崩溃事件" });
      this._pushState(false);
      this._later(() => {
        this._showModal({
          kicker: "全部教程完成！",
          title: "从荒原复苏到雨林崩溃，你已完全读懂《竞生岛》",
          body: "【石炭纪雨林崩溃事件】与【卡尼期洪积事件】正好互为镜像：喜湿怕雨林崩溃（-1.5），喜干怕洪积暴雨（-1.5）。至此，基础与进阶共 8 关教程已全部完成！",
          bio: "约 3.05 亿年前的石炭纪雨林崩溃导致依赖水体繁殖的两栖类大幅衰退，而拥有防水羊膜卵、耐旱的早期爬行类（羊膜动物）趁势辐射演化，改写了陆地脊椎动物的格局。",
          bullets: [
            "点击下方按钮，前往打开全新排版的《规则速查》手册，随时查阅 17 项地质事件与 24 项操作详解！"
          ],
          btnText: "前往打开新版《规则速查》",
          onConfirm: () => {
            this.waitingForRulesClick = true;
            this.expected = { rulesOnly: true };
            this._showStepHint("最后一步：请点击页面右上角金色高亮的「规则速查」按钮，完成全部导引！");
            this.syncHighlights();
          }
        });
      }, 1600);
    }

  };

  window.Tutorial = Tutorial;
})();
