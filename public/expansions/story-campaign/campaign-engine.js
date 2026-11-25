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
      const saved = raw && JSON.parse(raw);
      if (saved) {
        return {
          ...defaultLedger(),
          ...saved,
          cambrian_attempts: Math.max(0, Math.floor(Number(saved.cambrian_attempts) || 0)),
          cambrian_turbidity_deaths: Array.isArray(saved.cambrian_turbidity_deaths) ? saved.cambrian_turbidity_deaths : [],
          ordovician_attempts: Math.max(0, Math.floor(Number(saved.ordovician_attempts) || 0)),
          ordovician_raid_deaths: Array.isArray(saved.ordovician_raid_deaths) ? saved.ordovician_raid_deaths : [],
          unlocked_traits: Array.isArray(saved.unlocked_traits) ? saved.unlocked_traits : []
        };
      }
    } catch (e) {}
    return defaultLedger();
  }

  function saveLedger(ledger) {
    try {
      localStorage.setItem(LEDGER_KEY, JSON.stringify(ledger));
    } catch (e) {}
  }

  function defaultLedger() {
    return {
      cambrian_attempts: 0,
      cambrian_cleared: false,
      cambrian_fell_for_competition_trap: false,
      cambrian_predator_symbiosis_death: false,
      cambrian_turbidity_deaths: [],
      ordovician_attempts: 0,
      ordovician_cleared: false,
      ordovician_no_armor_mock: false,
      ordovician_cameroceras_survived_fail: false,
      ordovician_raid_deaths: [],
      unlocked_traits: []
    };
  }

  function fnv1aHash(str) {
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return (h >>> 0).toString(36).toUpperCase().padStart(6, "0").slice(0, 6);
  }

  function toBase64Utf8(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = "";
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
  }

  function fromBase64Utf8(b64url) {
    let b64 = b64url.replace(/-/g, "+").replace(/_/g, "/");
    while (b64.length % 4) b64 += "=";
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  function encodeGeneCode(ledger) {
    const clean = {
      v: 1,
      a: Number(ledger.cambrian_attempts) || 0,
      c: Boolean(ledger.cambrian_cleared) ? 1 : 0,
      t: Boolean(ledger.cambrian_fell_for_competition_trap) ? 1 : 0,
      s: Boolean(ledger.cambrian_predator_symbiosis_death) ? 1 : 0,
      d: Array.isArray(ledger.cambrian_turbidity_deaths) ? ledger.cambrian_turbidity_deaths.filter(x => ["A", "B", "D"].includes(x)) : [],
      oa: Number(ledger.ordovician_attempts) || 0,
      oc: Boolean(ledger.ordovician_cleared) ? 1 : 0,
      om: Boolean(ledger.ordovician_no_armor_mock) ? 1 : 0,
      of: Boolean(ledger.ordovician_cameroceras_survived_fail) ? 1 : 0,
      od: Array.isArray(ledger.ordovician_raid_deaths) ? ledger.ordovician_raid_deaths.filter(x => ["A", "C", "D"].includes(x)) : [],
      u: Array.isArray(ledger.unlocked_traits) ? ledger.unlocked_traits.slice(0, 20) : []
    };
    const payload = toBase64Utf8(JSON.stringify(clean));
    const check = fnv1aHash(payload);
    return `EVO1-${check}-${payload}`;
  }

  function decodeGeneCode(codeStr) {
    const trimmed = String(codeStr || "").trim().replace(/\s+/g, "");
    const parts = /^EVO1-([A-Za-z0-9]{6})-([A-Za-z0-9_-]+)$/.exec(trimmed);
    if (!parts) {
      throw new Error("基因码格式无效，请确认以 EVO1- 开头并完整粘贴");
    }
    const [, check, payload] = parts;
    if (fnv1aHash(payload) !== check.toUpperCase()) {
      throw new Error("基因码校验失败（可能遗漏字符或被修改），请重新复制完整代码");
    }
    const obj = JSON.parse(fromBase64Utf8(payload));
    if (!obj || obj.v !== 1) throw new Error("不支持的基因码版本");
    return {
      cambrian_attempts: Math.max(0, Number(obj.a) || 0),
      cambrian_cleared: Boolean(obj.c),
      cambrian_fell_for_competition_trap: Boolean(obj.t),
      cambrian_predator_symbiosis_death: Boolean(obj.s),
      cambrian_turbidity_deaths: Array.isArray(obj.d) ? [...new Set(obj.d.filter(x => ["A", "B", "D"].includes(x)))] : [],
      ordovician_attempts: Math.max(0, Number(obj.oa) || 0),
      ordovician_cleared: Boolean(obj.oc),
      ordovician_no_armor_mock: Boolean(obj.om),
      ordovician_cameroceras_survived_fail: Boolean(obj.of),
      ordovician_raid_deaths: Array.isArray(obj.od) ? [...new Set(obj.od.filter(x => ["A", "C", "D"].includes(x)))] : [],
      unlocked_traits: Array.isArray(obj.u) ? [...new Set(obj.u.map(String).slice(0, 20))] : []
    };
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

  const cambrian = global.CAMBRIAN_LEVEL_1;
  const ordovician = global.ORDOVICIAN_LEVEL_2;
  const { art } = cambrian;
  const ordArt = ordovician ? ordovician.art : {};
  const ORD_ICE_SHOCK = 2;
  const ORD_ICE_STARVATION = 2.5;
  const ORD_ARMOR_ODDS = { block: 0.25, partial: 0.65 };
  const sceneArt = {
    birth: art.birth,
    predators: art.predators,
    ambush: art.predators,
    turbidity: art.turbidity,
    fossil: art.fossil,
    habitat: art.habitat,
    notochord_unlock: art.birth,
    recovery: art.habitat,
    crisis: art.turbidity,
    victory: art.birth,
    cameroceras_sub: ordArt.cutaway,
    ord_birth: ordArt.birth || art.birth,
    ord_radiation: ordArt.radiation || art.habitat,
    ord_raid: ordArt.raid || art.predators,
    ord_iceage: ordArt.iceage || art.turbidity,
    ord_fossil: ordArt.fossil || art.fossil
  };
  const NOTOCHORD_ICON = `
    <svg class="sc-notochord-icon" viewBox="0 0 36 22" aria-hidden="true">
      <path d="M2 12.2c5.2-.6 10.6-6.2 19.2-6.4 5.5-.1 9.6 1.9 12.4 5-2.6 3.5-7 5.8-12.8 5.9-7.8.1-13.2-2.6-18.8-4.5Z"
        fill="#142d2b" stroke="#c9a66b" stroke-width="1.15" stroke-linejoin="round"/>
      <path d="M11 9.4l2.2 2.2-2 2.4m4-5.4 2.4 2.8-2.2 3m4.1-6.1 2.4 3-2.1 3.2m4-6.1 2.1 2.9-1.9 2.9"
        fill="none" stroke="#7d9d8b" stroke-width="0.9" stroke-linecap="round" stroke-linejoin="round" opacity="0.85"/>
      <path d="M5.5 12c6.8-.4 14.5-1.1 23.2-1.3"
        fill="none" stroke="#ecd29a" stroke-width="1.85" stroke-linecap="round"/>
      <path d="M7.5 12c6.2-.3 13-.9 20.5-1.1"
        fill="none" stroke="#fff4d2" stroke-width="0.7" stroke-linecap="round" opacity="0.9"/>
      <circle cx="30.2" cy="10.4" r="1.05" fill="#ecd29a"/>
    </svg>`;
  const SPINE_ICON = `
    <svg class="sc-spine-icon" viewBox="0 0 36 22" aria-hidden="true">
      <path d="M3 15.5c8.5-1.2 12.5-8.2 29-9.5" fill="none" stroke="#6f8776" stroke-width="2.2" stroke-linecap="round" opacity="0.75"/>
      <path d="M5 13.8l3.4-1.2 1.8 3.2-3.4 1.3-1.8-3.3Zm5.5-2.2 3.4-1.8 2 3.1-3.4 1.8-2-3.1Zm5.7-2.6 3.5-1.5 1.8 3.1-3.5 1.5-1.8-3.1Zm5.9-2 3.6-1 1.4 3.2-3.6 1-1.4-3.2Zm6-1.3 3.4-.5.9 3.1-3.4.6-.9-3.2Z"
        fill="#ecd29a" stroke="#5b4626" stroke-width="0.85" stroke-linejoin="round"/>
    </svg>`;
  const ARMOR_ICON = `
    <svg class="sc-armor-icon" viewBox="0 0 36 22" aria-hidden="true">
      <path d="M5 12.5C5 6.8 10.8 4 19 4c7.2 0 12.2 3 12.2 7.5 0 4.2-4.8 6.8-12 6.8-8.4 0-14.2-1.8-14.2-5.8Z"
        fill="#243127" stroke="#e4c486" stroke-width="1.25" stroke-linejoin="round"/>
      <path d="M12 5.2v12.2M19 4.3v13.8M25.5 5.8v10.6M7.5 11.2h21.5"
        fill="none" stroke="#c9a66b" stroke-width="0.9" opacity="0.8"/>
      <circle cx="9.6" cy="10.2" r="1.2" fill="#f7e2b2"/>
      <circle cx="9.6" cy="13.2" r="1.2" fill="#f7e2b2"/>
    </svg>`;
  const JAW_ICON = `
    <svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true">
      <path d="M4 9.5C9.5 5 18 4.2 30 6.5l-2.8 4-3.4-1.8-3 2.3-3.2-1.8-3.2 2.2-3.2-1.5-7.2-.4Z"
        fill="#ecd29a" stroke="#5b4626" stroke-width="1" stroke-linejoin="round"/>
      <path d="M5 13.8c6.2 4.2 15.2 4.4 25.2 1.2l-3.4-2.8-3.2 2-3.2-2-3.2 2-3.2-1.8-9 1.4Z"
        fill="#d7b373" stroke="#5b4626" stroke-width="1" stroke-linejoin="round"/>
    </svg>`;
  const TRAIT_ICONS = {
    "脊索": NOTOCHORD_ICON,
    "原始脊椎": SPINE_ICON,
    "骨质甲胄": ARMOR_ICON,
    "初生颌": JAW_ICON
  };
  const CHAPTERS = [
    {
      id: "cambrian", level: cambrian,
      start: campaign => campaign.startCambrian(),
      readArchive: ledger => ({
        attempts: ledger.cambrian_attempts,
        cleared: ledger.cambrian_cleared,
        collected: cambrian.copy.r4Choices
          .filter(choice => choice.outcome === "death" && ledger.cambrian_turbidity_deaths.includes(choice.key)),
        totalChoices: cambrian.copy.r4Choices.filter(choice => choice.outcome === "death").length,
        choiceTitle: "海底浊流 · 选过的错误选项",
        choiceCountLabel: "已收录浊流错误选项",
        emptyChoices: "尚未选过会导致演化支系中断的浊流选项。",
        notes: [
          {
            title: "初生小鱼不怕虾",
            text: ledger.cambrian_fell_for_competition_trap
              ? "已记录 · 顶着不到 3 厘米的身板开局硬刚邻居，结果被奇虾一巴掌送上化石展柜。"
              : "尚未触发"
          },
          {
            title: "上门送餐服务",
            text: ledger.cambrian_predator_symbiosis_death
              ? "已记录 · 试图与奇虾或全齿虫谈兼性互利共生，成功把自己送进了对方胃里。"
              : "尚未触发"
          }
        ],
        traitHint: "通关后收藏原始脊椎。",
        traits: ledger.unlocked_traits.filter(trait => trait === "原始脊椎")
      })
    },
    ...(ordovician ? [{
      id: "ordovician", level: ordovician,
      start: campaign => campaign.startOrdovician(),
      readArchive: ledger => ({
        attempts: ledger.ordovician_attempts,
        cleared: ledger.ordovician_cleared,
        collected: ordovician.copy.r4Choices
          .filter(choice => choice.outcome === "death" && ledger.ordovician_raid_deaths.includes(choice.key)),
        totalChoices: ordovician.copy.r4Choices.filter(choice => choice.outcome === "death").length,
        choiceTitle: "礁盘危机 · 选过的错误选项",
        choiceCountLabel: "已收录危机错误选项",
        emptyChoices: "尚未选过会导致演化支系中断的礁盘危机选项。",
        notes: [
          {
            title: "铠甲白长了",
            text: ledger.ordovician_no_armor_mock
              ? "已记录 · 第 2 回合房角石扑到脑门上了都没点防御，白白浪费了辛苦进化出的骨质甲胄。"
              : "尚未触发"
          },
          {
            title: "帮霸主渡过难关",
            text: ledger.ordovician_cameroceras_survived_fail
              ? "已记录 · 撑满 12 回合却没切断房角石的食物链，眼睁睁看着旧霸主活过了大冰期。"
              : "尚未触发"
          }
        ],
        traitHint: "通关后收藏骨质甲胄与初生颌。",
        traits: ledger.unlocked_traits.filter(trait => trait === "骨质甲胄" || trait === "初生颌")
      })
    }] : [])
  ];

  function warmArt(url) {
    if (global.navigator?.connection?.saveData || typeof decodeImageUrl !== "function") return;
    return decodeImageUrl(url, "low");
  }

  function buildFishArt(withVertebrae = false) {
    const spine = withVertebrae
      ? '<span class="sc-vertebrae"></span>'
      : '<span class="sc-notochord-glow"></span>';
    return `<img src="${art.fish}" alt="" width="680" height="129" decoding="async">${spine}`;
  }

  function storyParagraphPages(text, limit = 92) {
    const pages = [];
    for (const paragraph of (text || "").trim().split(/\n\s*\n/).filter(Boolean)) {
      const sentences = paragraph.match(/[^。！？；]+[。！？；]*|[。！？；]+/gu) || [];
      let page = "";
      for (const sentence of sentences) {
        if (page && (page + sentence).length > limit) {
          pages.push(page.trim());
          page = "";
        }
        page += sentence;
      }
      if (page.trim()) pages.push(page.trim());
    }
    return pages;
  }

  function buildSceneHtml(scene, detail) {
    if (!scene) return "";
    const diagram = scene === "cameroceras_sub";
    const fish = scene === "notochord_unlock" || scene === "victory"
      ? `<div class="sc-fish-swim">${buildFishArt(scene === "victory")}</div>`
      : "";
    const marker = { body: "01", chambers: "02", siphuncle: "03" }[detail];
    const image = `<img class="sc-scene-art" src="${sceneArt[scene] || art.habitat}"
      alt="${diagram ? "房角石直壳纵剖示意，左端为住室，右侧为分隔气室，体管贯穿各室。" : ""}"
      decoding="async" fetchpriority="high">`;
    return `
      <div class="sc-cinema-canvas-wrap sc-scene-${scene}" ${diagram ? "" : 'aria-hidden="true"'}>
        ${diagram ? `<div class="sc-cutaway-illustration">${image}
          <span class="sc-cutaway-marker" data-detail="${detail}" aria-hidden="true">${marker}</span>
        </div>` : image}
        ${fish}
      </div>`;
  }

  function storyPages({ kicker, title, body, scene, pages, extra = "" }) {
    if (pages) return pages.map(page => ({ kicker, title, scene, ...page }));
    const paragraphs = storyParagraphPages(body);
    return (paragraphs.length ? paragraphs : [""]).map((text, index) => ({
      kicker, title, body: text, scene, extra: index === 0 ? extra : ""
    }));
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
    awaitingTraitActivation: false,
    r4Checkpoint: null,
    r9SymbiosisCheckpoint: null,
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
      r6AmbushTarget: null,
      r9SymbiosisResolved: false,
      nonCarnSymbiosisAttempts: 0
    },

    isActive() {
      return this.active;
    },

    _clearTimers() {
      while (this.timers.length) clearTimeout(this.timers.pop());
      document.querySelector(".sc-campaign-fx")?.remove();
      this._traitActivationResolve = null;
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

    _registerPortraits() {
      if (typeof SPECIES_ART_URL !== "undefined") {
        const portraits = this.isOrdovician() ? global.ORDOVICIAN_PORTRAITS : global.CAMBRIAN_PORTRAITS;
        Object.assign(SPECIES_ART_URL, portraits);
      }
    },

    async _warmPortraits() {
      const game = this.game;
      const portraits = this.isOrdovician() ? global.ORDOVICIAN_PORTRAITS : global.CAMBRIAN_PORTRAITS;
      const urls = Object.values(portraits);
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
        myInteractions: []
      }));

      return {
        roundNum: 1,
        phase: "action",
        activePid: 0,
        viewerPid: lvl.playerPid,
        currentEra: lvl.era,
        currentEraBuffs: lvl.id === "ordovician_2" ? [] : ["三叶虫"],
        currentPlague: null,
        currentEvent: lvl.id === "ordovician_2" ? "奥陶纪生物大辐射" : "寒武纪生命大爆发",
        currentEventDesc: lvl.id === "ordovician_2"
          ? "浅海礁盘空前繁荣；房角石与五桨翼鲎主宰海洋，原始苔藓悄悄登陆"
          : "海洋生命爆发式演化；菌藻血量无穷大，不可灭绝",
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
      const playerName = this.game.players[this.level.playerPid].name;
      const snap = {
        code: "CAMPAIGN",
        rev: this.rev,
        status: "playing",
        aiSpeed: 1100,
        isHost: true,
        myTokenValid: true,
        myMemberId: 1,
        myName: playerName,
        members: [{ id: 1, index: 0, name: playerName, isHost: true, isSelf: true, online: true }],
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

        // 1. 菌藻 ∞ 血条定制 + 悬停科普提示（奥陶纪冰期减产标注 +0.5）
        if (p.isInfiniteHp) {
          const algaeReduced = this.isOrdovician() && this.runState.iceAgeActive;
          if (card._parts.hpNumber) {
            card._parts.hpNumber.textContent = algaeReduced ? "∞ (减产+0.5)" : "∞";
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
          if (this.isOrdovician()) {
            const key = this.runState.ordJawUnlocked ? "ord_jaw" : "ord_base";
            if (row.dataset.trait !== key) {
              row.dataset.trait = key;
              row.innerHTML = `
                <span class="sc-card-trait-label">进化特征</span>
                <span class="sc-card-trait-pill" title="继承自寒武纪，本关常驻">${SPINE_ICON}<span>原始脊椎</span></span>
                <button type="button" class="sc-card-trait-pill" data-sc-trait="armor">
                  ${ARMOR_ICON}<span>骨质甲胄</span>
                </button>
                ${this.runState.ordJawUnlocked ? `<span class="sc-card-trait-pill">${JAW_ICON}<span>初生颌</span></span>` : ""}
              `;
              row.querySelector("[data-sc-trait='armor']").onclick = (e) => {
                e.stopPropagation();
                this._onTraitIconClicked();
              };
            }
            row.querySelector("[data-sc-trait='armor']")?.classList.toggle("sc-trait-urgent", this.awaitingTraitActivation);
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
            row.querySelector("[data-sc-trait]")?.classList.toggle("sc-trait-urgent", this.awaitingTraitActivation);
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
      if (!document.getElementById("sc-trait-cta")) {
        const cta = document.createElement("div");
        cta.id = "sc-trait-cta";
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
        goalEl.textContent = this.isOrdovician()
          ? `目标：${this.level.goalShort}（第 ${this.game.roundNum}/${this.level.maxRounds} 回合）`
          : `目标：存活满 ${this.level.maxRounds} 回合（当前第 ${this.game.roundNum}/${this.level.maxRounds} 回合）`;
      }

      const traitBtn = document.getElementById("sc-bar-trait-btn");
      const traitIcon = document.getElementById("sc-bar-trait-icon");
      const traitTxt = document.getElementById("sc-bar-trait-text");
      if (traitBtn && traitTxt) {
        if (this.isOrdovician()) {
          const iconKey = this.runState.ordJawUnlocked ? "ord_jaw" : "ord_armor";
          if (traitIcon && traitIcon.dataset.upgraded !== iconKey) {
            traitIcon.dataset.upgraded = iconKey;
            traitIcon.innerHTML = this.runState.ordJawUnlocked ? JAW_ICON : ARMOR_ICON;
          }
          if (this.awaitingTraitActivation) {
            traitTxt.textContent = "点击点亮：骨质甲胄硬抗！";
          } else if (this.runState.ordJawUnlocked) {
            traitTxt.textContent = "进化特征：初生颌已解锁";
          } else {
            traitTxt.textContent = "进化特征：骨质甲胄 + 原始脊椎";
          }
        } else {
          const upgraded = this.runState.notochordUpgraded;
          const iconKey = upgraded ? "cam_spine" : "cam_noto";
          if (traitIcon && traitIcon.dataset.upgraded !== iconKey) {
            traitIcon.dataset.upgraded = iconKey;
            traitIcon.innerHTML = upgraded ? SPINE_ICON : NOTOCHORD_ICON;
          }
          if (this.awaitingTraitActivation) {
            traitTxt.textContent = "点击启动：脊索闪避！";
          } else if (upgraded) {
            traitTxt.textContent = "进化特征：原始脊椎";
          } else {
            traitTxt.textContent = "进化特征：脊索";
          }
        }
        traitBtn.classList.toggle("sc-trait-urgent", this.awaitingTraitActivation);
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
      const previousImage = overlay.querySelector(".sc-scene-art.sc-art-ready");
      overlay.setAttribute("aria-label", `${this.level.era}剧情`);
      overlay.innerHTML = html;
      overlay.classList.remove("hidden");
      const stage = overlay.querySelector(".sc-cinema-stage");
      stage?.setAttribute("tabindex", "-1");
      if (typeof currentView === "undefined" || currentView !== "ledger") stage?.focus({ preventScroll: true });
      const image = stage?.querySelector(".sc-scene-art");
      if (image) {
        const reveal = () => {
          if (image.naturalWidth) image.classList.add("sc-art-ready");
        };
        if (previousImage?.src === image.src && previousImage.naturalWidth) {
          image.classList.add("sc-art-ready");
        } else if (typeof image.decode === "function") {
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

    async _playCampaignFx(kind) {
      const scenes = { notochord: art.turbidity, armor: ordArt.raid, ice: ordArt.iceage };
      const durations = { notochord: 1460, armor: 1520, ice: 1050 };
      const safeMotion = global.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      const fx = document.createElement("div");
      fx.className = `sc-campaign-fx sc-fx-${kind}`;
      fx.setAttribute("aria-hidden", "true");
      const particles = Array.from({ length: 18 }, (_, i) =>
        `<i style="--x:${(i * 37) % 100}%;--y:${(i * 53) % 100}%;--delay:${(i % 7) * 48}ms;--size:${2 + i % 4}px"></i>`
      ).join("");
      const subject = kind === "notochord"
        ? `<div class="sc-fx-fish">${buildFishArt()}</div>`
        : kind === "armor"
          ? `<div class="sc-fx-armor-specimen">
               <img src="${global.ORDOVICIAN_PORTRAITS["萨卡班甲鱼"]}" alt="" decoding="async">
               <span class="sc-fx-armor-shield"></span>
             </div>`
          : "";
      fx.innerHTML = `<img class="sc-fx-scene" src="${scenes[kind]}" alt="" decoding="async">
        <div class="sc-fx-current"></div>
        <div class="sc-fx-particles">${particles}</div>
        ${subject}
        <div class="sc-fx-wave"></div>`;
      (document.getElementById("landscape-shell") || document.body).appendChild(fx);
      safeSound(kind === "notochord" ? "migrate" : kind === "armor" ? "shell_block" : "event");
      await this._sleep(safeMotion ? 240 : durations[kind]);
      fx.remove();
    },

    startCambrian(skipIntro = false) {
      this._startLevel(cambrian, "cambrian", skipIntro);
    },

    startOrdovician(skipIntro = false) {
      if (ordovician) this._startLevel(ordovician, "ordovician", skipIntro);
    },

    _startLevel(level, trackKey, skipIntro) {
      if (global.Tutorial?.isActive()) global.Tutorial.exit(false);
      if (typeof disconnectStream === "function") disconnectStream();

      this._clearTimers();
      this._ensureDomScaffold();
      this.level = level;
      this._registerPortraits();
      this.active = true;
      document.body.classList.add("sc-campaign-active");
      document.body.classList.toggle("sc-campaign-ordovician", this.isOrdovician());
      document.body.classList.remove("sc-iceage-active");
      if (typeof updatePortraitHint === "function") updatePortraitHint();
      global.Sound?.setBgmTrack(trackKey, { fromGesture: true });

      this.awaitingTraitActivation = false;
      this.pendingResolver = null;
      this.r4Checkpoint = null;
      this.r9SymbiosisCheckpoint = null;
      const attempts = this.isOrdovician() ? "ordovician_attempts" : "cambrian_attempts";
      this.ledger[attempts] += 1;
      saveLedger(this.ledger);

      this._resetRunState();
      this.game = this._buildFreshGame();
      document.getElementById("sc-turbidity-backdrop")?.classList.add("hidden");
      document.getElementById("sc-trait-cta")?.classList.add("hidden");

      if (skipIntro) this._beginMatch();
      else this._showIntroStory();
    },

    restartLevel(skipIntro = true) {
      if (this.isOrdovician()) {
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
        r6AmbushTarget: null,
        r9SymbiosisResolved: false,
        nonCarnSymbiosisAttempts: 0,
        // 奥陶纪专属运行时状态
        ordMissedR2Defense: false,
        mossDormant: false,
        mossLanded: false,
        iceAgeActive: false,
        ordJawUnlocked: false,
        ordCamerocerasExtinctShown: false
      };
    },

    exit() {
      this._clearTimers();
      this.active = false;
      document.body.classList.remove("sc-campaign-active", "sc-campaign-ordovician", "sc-iceage-active");
      this.awaitingTraitActivation = false;
      this.pendingResolver = null;
      this._hideCinema();
      this._setHint("");
      document.querySelectorAll(".sc-card-trait-row").forEach(row => row.remove());
      document.getElementById("sc-campaign-bar")?.classList.add("hidden");
      document.getElementById("sc-turbidity-backdrop")?.classList.add("hidden");
      document.getElementById("sc-trait-cta")?.classList.add("hidden");
      document.getElementById("modal-overlay")?.classList.add("hidden");

      if (typeof roomCode !== "undefined") roomCode = null;
      if (typeof myToken !== "undefined") myToken = null;
      if (typeof state !== "undefined") state = null;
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
    // 剧情阅读与翻页
    // ========================================================================
    _showStoryPages({ pages, nextLabel = "继续", onDone, skipLabel, onSkip, choices, actions = [] }) {
      const game = this.game;
      const render = index => {
        if (!this.active || this.game !== game) return;
        const page = pages[index];
        const last = index === pages.length - 1;
        const button = (id, label, primary = false) =>
          `<button type="button" id="${id}" class="${primary ? "sc-lobby-btn-primary" : "sc-story-secondary"}">${escapeHtml(label)}</button>`;
        const options = last && choices ? `
          <div class="sc-story-choices">${choices.map(choice => `
            <button type="button" class="sc-choice-btn" data-sc-choice="${choice.key}">
              <span class="sc-choice-key">${choice.key}</span>
              <span><strong>${escapeHtml(choice.label)}</strong><small>${escapeHtml(choice.sub)}</small></span>
            </button>`).join("")}</div>` : "";
        const footer = last && (choices || actions.length)
          ? actions.map(action => button(action.id, action.label, action.primary)).join("")
          : button("sc-story-next", last ? nextLabel : "下一页", true);

        this._showCinemaHtml(`
          <div class="sc-cinema-stage sc-story-stage${options ? " sc-story-choice-stage" : ""}" aria-labelledby="sc-story-title">
            ${buildSceneHtml(page.scene, page.detail)}
            <div class="sc-story-panel">
              <div class="sc-story-kicker">${escapeHtml(page.kicker || `${this.level.era}剧情`)}</div>
              <div class="sc-cinema-body">
                <h2 id="sc-story-title">${escapeHtml(page.title)}</h2>
                ${page.body ? `<p>${escapeHtml(page.body)}</p>` : ""}
                ${page.extra || ""}
                ${options}
              </div>
              <div class="sc-story-footer">
                ${pages.length > 1 ? `<span class="sc-story-progress" aria-label="第 ${index + 1} 页，共 ${pages.length} 页">${index + 1} / ${pages.length}</span>` : ""}
                <div class="sc-story-buttons">
                  ${skipLabel ? button("sc-story-skip", skipLabel) : ""}
                  ${index > 0 ? button("sc-story-prev", "上一页") : ""}
                  ${footer}
                </div>
              </div>
            </div>
          </div>`);

        const overlay = document.getElementById("sc-cinema-overlay");
        const bind = (el, callback) => {
          if (el) el.onclick = () => {
            if (!this.active || this.game !== game) return;
            safeSound("click");
            callback();
          };
        };
        bind(document.getElementById("sc-story-prev"), () => render(index - 1));
        bind(document.getElementById("sc-story-next"), last ? onDone : () => render(index + 1));
        bind(document.getElementById("sc-story-skip"), onSkip);
        if (last) {
          for (const action of actions) bind(document.getElementById(action.id), action.run);
          for (const el of overlay.querySelectorAll("[data-sc-choice]")) {
            bind(el, () => onDone(el.dataset.scChoice));
          }
        }
        const upcomingScene = pages.slice(index + 1).find(next => next.scene !== page.scene)?.scene;
        if (upcomingScene) warmArt(sceneArt[upcomingScene]);
      };
      render(0);
    },

    _showIntroStory() {
      const slides = this.level.introSlides;
      const pages = slides.flatMap(slide => {
        const extra = slide.traitUnlock ? `
          <div class="sc-story-extra sc-trait-unlock-card">
            ${this.isOrdovician() ? ARMOR_ICON : NOTOCHORD_ICON}
            <div><strong>${escapeHtml(slide.traitUnlock.name)}</strong>
            <small>${escapeHtml(slide.traitUnlock.subtitle)}</small></div>
          </div>` : "";
        return storyPages({ ...slide, extra });
      });
      if (!this.isOrdovician()) warmArt(art.fish);
      this._showStoryPages({
        pages,
        nextLabel: slides.at(-1).btnText,
        onDone: () => this._beginMatch(),
        skipLabel: "跳过开场",
        onSkip: () => this._beginMatch()
      });
    },

    _beginMatch() {
      this._hideCinema();
      this._warmPortraits();
      if (this.isOrdovician()) {
        this._addLog("=== 奥陶纪 · 4.6 亿年前 · 冈瓦纳浅海 ===", "round");
        this._addLog("你作为披甲无颌鱼【萨卡班甲鱼】登场，携带【原始脊椎】与【骨质甲胄】。", "info");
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

    // ========================================================================
    // 回合主状态机
    // ========================================================================
    async _runRound(roundNum, retryMode = false) {
      if (!this.active) return;
      const isR9Retry = retryMode === "r9_symbiosis";
      const me = this.game.players[this.level.playerPid];
      if (!retryMode) {
        this.game.roundNum = roundNum;
        this.game.myPrompt = null;
        for (const p of this.game.players) {
          p.fedThisRound = false;
        }
        this._addLog(`=== 第 ${roundNum} 回合开始 ===`, "round");

        // 结算玩家延迟繁殖回血（下回合最开始生效）
        if (this.runState.playerReproPendingRound === roundNum && me.alive) {
          me.hp = clampHp(me.hp + 2);
          this.runState.playerReproPendingRound = -1;
          this._addLog(`你(昆明鱼) 繁殖生效，血量 +2 → ${fmtHp(me.hp)}`, "heal");
          this._emitAction(me.pid, me.pid, "heal", "cross", "繁殖生效 +2", "reproduce");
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



        // 三叶虫寒武纪每回合 +1
        const trilo = this.game.players[4];
        if (trilo.alive) {
          trilo.hp = clampHp(trilo.hp + 1);
        }

        this._healFacultativePair();
        this._pushState(false);
      }

      // 第 4 回合：突发海底浊流事件！
      if (roundNum === 4) {
        // 保存第 4 回合浊流前快照供重试点使用
        this.r4Checkpoint = this._saveCheckpoint();
        const survivedR4 = await this._runRound4Turbidity();
        if (!survivedR4 || !this.active) return;
      }

      // 顺位 1：寄生虫（pid: 0）（若为第 9 回合共生重选则跳过已结算部分）
      if (!isR9Retry) {
        await this._runParasiteTurn();
        if (!this.active || !me.alive) return;
      }

      // 顺位 2：食肉动物（奇虾 pid:1、全齿虫 pid:2）
      const aliveAfterCarns = await this._runCarnivoresTurn(roundNum, isR9Retry);
      if (!aliveAfterCarns || !this.active) return;
      if (!me.alive) {
        this._showFailureScreen(this.level.copy.deathReasons.freePlay, false);
        return;
      }

      // 顺位 3：食草邻居（太阳女神螺 pid:3、三叶虫 pid:4）
      const aliveAfterHerbs = await this._runHerbNeighborsTurn(roundNum);
      if (!aliveAfterHerbs || !this.active) return;

      // 顺位 3（末位）：玩家昆明鱼（pid: 5）
      await this._runPlayerTurn(roundNum);
      if (!this.active || !this.game.players[this.level.playerPid].alive) return;

      // 回合末饥饿结算：食草动物与食肉动物连续 2 回合未成功捕食，自身 -1 血
      const aliveAfterStarve = await this._resolveStarvation(roundNum);
      if (!aliveAfterStarve || !this.active) return;

      // 追踪玩家高血量连击（第 4 回合起，连续 2 回合结束血量 ≥ 4.0 将吸引寄生虫转换宿主）
      if (roundNum >= 4 && me.alive) {
        if (me.hp >= 3.5) this.runState.highHpStreak += 1;
        else this.runState.highHpStreak = 0;
      }

      // 回合末特殊演出与结算（留足视觉消化时间再弹框）
      if (roundNum === 3) {
        warmArt(art.turbidity);
        warmArt(art.fish);
        await this._sleep(1600);
        if (!this.active) return;
        await this._showNarrativeModal(this.level.copy.r3CrisisWarning);
        if (!this.active) return;
      }

      if (roundNum >= this.level.maxRounds) {
        await this._sleep(1400);
        if (!this.active) return;
        await this._triggerVictory();
        return;
      }

      await this._sleep(1250);
      this._runRound(roundNum + 1);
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
        const iceStarvation = this.isOrdovician() && p.pid === 1 && this.runState.iceAgeActive;
        if (iceStarvation || p.roundsSinceFed >= 2) {
          const damage = iceStarvation ? ORD_ICE_STARVATION : 1;
          p.hp = clampHp(p.hp - damage);
          this._addLog(`🍽 ${p.name} 连续 ${p.roundsSinceFed} 回合未成功捕食，${iceStarvation ? "冰海饥饿" : "饥饿"} −${damage} → ${fmtHp(p.hp)}`, "dmg");
          this._emitAction(p.pid, p.pid, "attack", "dmg", `饥饿 −${damage}`);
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
      await this._sleep(1050);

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
      await this._sleep(1100);
    },

    // ---------- 食肉动物行动（奇虾 & 全齿虫） ----------
    async _runCarnivoresTurn(roundNum, resumeAtOmniSymbiosis = false) {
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
        await this._sleep(1150);
        // 奇虾暗中对玩家发动潜行伏击（不剧透）
        anoma.stealthAmbushTargetId = me.pid;
        anoma.stealthAmbushRound = 1;
        this._addLog("奇虾 悄悄潜入暗流，暂未发起正面捕食。", "info");
        this._pushState(false);
        await this._sleep(1050);

        // 全齿虫捕食三叶虫
        this.game.activePid = 2;
        this.game.waitingForName = "全齿虫";
        this._pushState(false);
        await this._sleep(1150);
        trilo.hp = clampHp(trilo.hp - 1);
        omni.hp = clampHp(omni.hp + 1);
        this._markFed(omni);
        this._addLog(`全齿虫 捕食 三叶虫（三叶虫 -1 → ${fmtHp(trilo.hp)}，全齿虫 +1 → ${fmtHp(omni.hp)}）`, "dmg");
        this._emitPredation(2, 4, "捕食 -1");
        this._pushState(false);
        await this._sleep(1150);
        return true;
      }

      // === 第 2 回合剧本：奇虾伏击命中玩家 -4 ===
      if (roundNum === 2) {
        this.game.activePid = 1;
        this.game.waitingForName = "奇虾";
        this._pushState(false);
        await this._sleep(1150);

        anoma.stealthAmbushTargetId = null;
        this._breakFacultative(anoma, me);
        const r2AmbushDmg = 4;
        me.hp = clampHp(me.hp - r2AmbushDmg);
        anoma.hp = clampHp(anoma.hp + 2);
        this._markFed(anoma);
        this.runState.r2NoRepro = true;
        this._addLog(`⚠ 奇虾【潜行伏击】暴起命中 你(昆明鱼)！无硬壳保护，血量 -${fmtHp(r2AmbushDmg)} → ${fmtHp(me.hp)}！`, "dmg");
        this._emitAction(1, me.pid, "attack", "sword", `潜行伏击 -${fmtHp(r2AmbushDmg)}！`, "stealth_ambush");
        this._pushState(false);
        await this._sleep(1750);

        // 检查是否因第 1 回合陷阱/未蓄血导致出局
        if (me.hp <= 0) {
          me.alive = false;
          me.deathRound = 2;
          this._loseFacultativePartner(me);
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
        await this._sleep(1150);
        if (helc.hasShell) {
          helc.hasShell = false;
          this._addLog(`🛡 ${this.level.copy.r2ShellNote}`, "info");
          this._emitAction(3, 3, "buff", "shield", "贝壳格挡！", null, null, "shell_block");
        } else {
          helc.hp = clampHp(helc.hp - 1);
          omni.hp = clampHp(omni.hp + 1);
          this._markFed(omni);
          this._emitPredation(2, 3, "捕食 -1");
        }
        this._pushState(false);
        await this._sleep(1300);
        return true;
      }

      // === 第 3 回合剧本：若玩家第 2 回合贸然发起种间竞争，奇虾有极高概率趁虚秒杀；否则转向捕食三叶虫 ===
      if (roundNum === 3) {
        this.game.activePid = 1;
        this.game.waitingForName = "奇虾";
        this._pushState(false);
        await this._sleep(1100);
        if (this.runState.r2DidCompete && me.alive && Math.random() < 0.85) {
          this._breakFacultative(anoma, me);
          const lethalDmg = Math.max(3, me.hp);
          me.hp = clampHp(me.hp - lethalDmg);
          anoma.hp = clampHp(anoma.hp + 2);
          this._markFed(anoma);
          this._addLog(`⚠ 奇虾察觉到你在第 2 回合贸然挑起种间竞争、体力见底，暴起猛扑命中 你(昆明鱼)（-${fmtHp(lethalDmg)} → ${fmtHp(me.hp)}）！`, "dmg");
          this._emitAction(1, me.pid, "attack", "sword", `致命追击 -${fmtHp(lethalDmg)}！`, "stealth_ambush");
          this._pushState(false);
          await this._sleep(1650);
          if (me.hp <= 0) {
            me.alive = false;
            me.deathRound = 3;
            this._loseFacultativePartner(me);
            this._pushState(false);
            this.ledger.cambrian_fell_for_competition_trap = true;
            saveLedger(this.ledger);
            this._showFailureScreen(this.level.copy.deathReasons.r3Trap || this.level.copy.deathReasons.r2Trap, false);
            return false;
          }
        } else if (trilo.alive) {
          trilo.hp = clampHp(trilo.hp - 1);
          anoma.hp = clampHp(anoma.hp + 1);
          this._markFed(anoma);
          this._addLog(`奇虾 转向捕食 三叶虫（三叶虫 -1 → ${fmtHp(trilo.hp)}）`, "dmg");
          this._emitPredation(1, 4, "捕食 -1");
          this._checkNpcWithdraw(trilo);
        }
        this._pushState(false);
        await this._sleep(1100);

        this.game.activePid = 2;
        this.game.waitingForName = "全齿虫";
        this._pushState(false);
        await this._sleep(1100);
        if (helc.alive) {
          helc.hp = clampHp(helc.hp - 1);
          omni.hp = clampHp(omni.hp + 1);
          this._markFed(omni);
          this._addLog(`全齿虫 捕食 太阳女神螺（太阳女神螺 -1 → ${fmtHp(helc.hp)}）`, "dmg");
          this._emitPredation(2, 3, "捕食 -1");
          this._checkNpcWithdraw(helc);
        }
        this._pushState(false);
        await this._sleep(1100);
        return true;
      }

      // === 第 4 回合剧本：浊流重创后两个食肉动物都选择繁殖 ===
      if (roundNum === 4) {
        for (const carn of [anoma, omni]) {
          if (!carn.alive) continue;
          this.game.activePid = carn.pid;
          this.game.waitingForName = carn.name;
          this._pushState(false);
          await this._sleep(1100);
          this.runState.carnReproPending[carn.pid] = 5;
          this._addLog(`${carn.name} 遭浊流重创，选择【繁殖】休整（本回合不再捕食，下回合 +2）`, "heal");
          this._emitAction(carn.pid, carn.pid, "heal", "cross", "繁殖休整", "reproduce");
          this._pushState(false);
          await this._sleep(1150);
        }
        return true;
      }

      // === 第 5–10 回合：策略反馈型生态博弈（稳健繁殖捕食可高概率通关；主动种间竞争招致围猎） ===
      const playerProvoked = this.runState.playerCompeteCount > 0;
      const recentlyCompeted = this.runState.lastCompeteRound >= roundNum - 2;

      for (const carn of [anoma, omni]) {
        if (resumeAtOmniSymbiosis && carn.pid !== 2) continue;
        if (!carn.alive || !me.alive) continue;
        this.game.activePid = carn.pid;
        this.game.waitingForName = carn.name;
        this._pushState(false);
        await this._sleep(resumeAtOmniSymbiosis ? 450 : 1150);

        // 第 9 回合特别桥段：若玩家此前未主动找掠食者共生，全齿虫会主动发来“兼性互利共生”鸿门宴邀请
        if (roundNum === 9 && carn.pid === 2 && !this.runState.r9SymbiosisResolved && me.alive) {
          this.r9SymbiosisCheckpoint = this._saveCheckpoint();
          const choice = await this._waitPrompt({
            pid: me.pid,
            kind: "modal",
            title: "全齿虫发来【兼性互利共生】邀请",
            desc: "巨型掠食者全齿虫突然放缓游速，向你发出友善的信号：它提议与你达成【兼性互利共生】（每回合双方各 +0.5 血），让你帮它清理身旁的残渣，换取互不侵犯。你要接受吗？",
            options: [
              { value: "accept", label: "同意共生（游过去结盟）", primary: true },
              { value: "refuse", label: "果断拒绝，保持距离" }
            ]
          });
          if (!this.active) return false;

          if (choice === "accept") {
            this._addLog("🤝 你接受了全齿虫的【兼性互利共生】邀请，游向这头巨型掠食者……", "heal");
            this._emitAction(me.pid, omni.pid, "symbiosis", "bond", "接受共生邀请！", null, null, "symbiosis_facultative");
            this._pushState(false);
            await this._sleep(950);
            if (!this.active) return false;

            me.hp = 0;
            me.alive = false;
            me.deathRound = 9;
            omni.hp = clampHp(omni.hp + 2);
            this._loseFacultativePartner(me);
            this._addLog("⚠ 鸿门宴！全齿虫根本没打算共生——等你游到嘴边，它顺口就把 你(昆明鱼) 吞了下去（你 → 0）！", "dmg");
            this._emitAction(omni.pid, me.pid, "attack", "sword", "鸿门宴！", "stealth_ambush");
            this._shakeBoard();
            safeSound("extinct");
            this._pushState(false);
            await this._sleep(1000);
            if (!this.active) return false;

            this.ledger.cambrian_predator_symbiosis_death = true;
            saveLedger(this.ledger);
            this._showFailureScreen(this.level.copy.deathReasons.predatorSymbiosis, "r9_symbiosis");
            return false;
          } else {
            this.runState.r9SymbiosisResolved = true;
            this._addLog("你警惕地甩尾后退，果断拒绝了全齿虫的【兼性互利共生】邀请——全齿虫失望地合上了满口利齿。", "info");
            this._pushState(false);
            await this._sleep(950);
            continue;
          }
        }

        // 奇虾第 6 回合 & 第 8 回合（第 8 回合在玩家血量 ≥ 3.0 或主动竞争时再次蓄力，保持后半段高压与低血量通关张力）
        const r8AmbushThreshold = playerProvoked ? 1.5 : 3.0;
        if (carn.pid === 1 && (roundNum === 6 || (roundNum === 8 && me.hp >= r8AmbushThreshold)) && me.alive) {
          this.runState.r6AmbushArmed = true;
          this.runState.r6AmbushTarget = me.pid;
          this._addLog(`⚠ 奇虾收拢前肢隐入暗流（潜行伏击蓄力中，第 ${roundNum + 1} 回合将发起突袭！）`, "dmg");
          this._pushState(false);
          await this._sleep(1250);
          continue;
        }

        if (carn.pid === 1 && (roundNum === 7 || roundNum === 9) && this.runState.r6AmbushArmed && me.alive) {
          this.runState.r6AmbushArmed = false;
          // 脊索常驻生理缓冲：潜行伏击固定造成 -2 血（无任何隐形锁血或保底）
          const ok = await this._resolvePredationOnPlayer(carn, 2, true);
          if (!ok) return false;
          continue;
        }

        // 血量偏低则繁殖（若连续未捕食即将挨饿且血量 > 1，则优先捕食防饿死）
        if (carn.hp <= 2 && (carn.roundsSinceFed || 0) < 1) {
          this.runState.carnReproPending[carn.pid] = roundNum + 1;
          this._addLog(`${carn.name} 血量偏低，选择【繁殖】休整。`, "heal");
          this._emitAction(carn.pid, carn.pid, "heal", "cross", "繁殖", "reproduce");
          this._pushState(false);
          await this._sleep(1100);
          continue;
        }

        // 目标分配：
        // - 主动种间竞争：高概率围殴致死
        // - 稳健捕食/繁殖：血量偏高（≥ 3）时掠食者明显加大压迫，把玩家压到低血量区间；濒危（≤ 1.5）时压力分流给邻居，确保稳健打法极大概率惊险低血过关
        const otherHerbs = [helc, trilo].filter(h => h.alive);
        let target = me;
        let pHitPlayer;
        if (playerProvoked) {
          pHitPlayer = recentlyCompeted ? 0.94 : 0.86;
        } else if (carn.pid === 1) {
          pHitPlayer = me.hp >= 4.0 ? 0.90 : (me.hp >= 3.0 ? 0.72 : (me.hp >= 2.0 ? 0.38 : 0.10));
        } else {
          pHitPlayer = me.hp >= 4.0 ? 0.88 : (me.hp >= 3.0 ? 0.68 : (me.hp >= 2.0 ? 0.34 : 0.08));
        }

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
            this._emitAction(target.pid, target.pid, "buff", "shield", "贝壳格挡", null, null, "shell_block");
          } else {
            target.hp = clampHp(target.hp - 1);
            carn.hp = clampHp(carn.hp + 1);
            this._markFed(carn);
            this._addLog(`${carn.name} 捕食 ${target.name}（${target.name} -1 → ${fmtHp(target.hp)}）`, "dmg");
            this._emitPredation(carn.pid, target.pid, "捕食 -1");
            this._checkNpcWithdraw(target);
          }
          this._pushState(false);
          await this._sleep(1150);
        }
      }
      return true;
    },

    // ---------- 食肉动物捕食玩家结算（无临时技能弹窗，节奏清晰留白） ----------
    async _resolvePredationOnPlayer(carn, dmg, isAmbush) {
      const me = this.game.players[this.level.playerPid];
      this._breakFacultative(carn, me);
      me.hp = clampHp(me.hp - dmg);
      carn.hp = clampHp(carn.hp + (isAmbush ? 2 : 1));
      this._markFed(carn);
      const note = isAmbush ? "（脊索摆尾缓冲了部分冲击）" : "";
      this._addLog(`${carn.name} ${isAmbush ? "【潜行伏击】命中" : "捕食"} 你(昆明鱼)，血量 -${fmtHp(dmg)} → ${fmtHp(me.hp)}${note}`, "dmg");
      if (isAmbush) {
        this._emitAction(carn.pid, me.pid, "attack", "sword", `潜行伏击 -${fmtHp(dmg)}`, "stealth_ambush");
      } else {
        this._emitPredation(carn.pid, me.pid, `捕食 -${fmtHp(dmg)}`);
      }
      this._pushState(false);
      await this._sleep(1500);

      if (me.hp <= 0) {
        me.alive = false;
        me.deathRound = this.game.roundNum;
        this._loseFacultativePartner(me);
        this._pushState(false);
        await this._sleep(1100);
        this._showFailureScreen(this.level.copy.deathReasons.freePlay, false);
        return false;
      }

      // 第 5–10 回合首次在潜行伏击下生还时，弹出脊索成长与上限剧情弹窗（承接通关进化为原始脊椎）
      if (isAmbush && this.game.roundNum >= 5 && !this.runState.notochordLimitShown && this.level.copy.r5AmbushGrowth) {
        this.runState.notochordLimitShown = true;
        await this._showNarrativeModal(this.level.copy.r5AmbushGrowth);
        if (!this.active) return false;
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
        await this._sleep(1050);

        if (roundNum === 3) {
          // 第 3 回合剧本：确定性种间竞争压低玩家血线（-1.5）
          me.hp = clampHp(me.hp - 1.5);
          helc.hp = clampHp(helc.hp - 0.5);
          this._addLog(`🎲 太阳女神螺 为争夺微藻区向 你(昆明鱼) 发动【种间竞争】！对方凭硬壳占优（你 -1.5 → ${fmtHp(me.hp)}，太阳女神螺 -0.5）`, "dmg");
          this._emitCompetition(3, me.pid, "种间竞争 -1.5", 5, 2);
          this._pushState(false);
          await this._sleep(1450);

          if (me.hp <= 0) {
            me.alive = false;
            me.deathRound = 3;
            this._loseFacultativePartner(me);
            this._pushState(false);
            this._showFailureScreen(this.level.copy.deathReasons.r3Competition, false);
            return false;
          }
        } else {
          // 常规吃菌藻 + 未受伤造贝壳
          helc.hp = clampHp(helc.hp + 1);
          this._markFed(helc);
          if (roundNum === 1 || roundNum >= 4) helc.hasShell = true;
          this._addLog(`太阳女神螺 刮食 绿藻（血量 +1 → ${fmtHp(helc.hp)}${helc.hasShell ? "，并制造了贝壳" : ""}）`, "heal");
          this._emitPredation(3, 6, "摄食菌藻 +1", "heal");
          this._pushState(false);
          await this._sleep(1050);

          // 第 5–10 回合：若玩家主动挑起过种间竞争，太阳女神螺强势反扑；若玩家血量偏高，也会触发资源摩擦压低血线
          const playerProvoked = this.runState.playerCompeteCount > 0;
          const recentlyCompeted = this.runState.lastCompeteRound >= roundNum - 2;
          const helcShouldCompete = roundNum >= 5 && me.alive && (
            playerProvoked
              ? (helc.hp >= 2 && Math.random() < (recentlyCompeted ? 0.88 : 0.75))
              : (me.hp >= 3.0 && helc.hp >= 3.0 && Math.random() < (me.hp >= 4.0 ? 0.65 : 0.42))
          );
          if (helcShouldCompete) {
            const dmg = playerProvoked ? (helc.hp >= 3 ? 1.5 : 1.0) : 1.0;
            const selfDmg = dmg === 1.5 ? 0.5 : 1.0;
            me.hp = clampHp(me.hp - dmg);
            helc.hp = clampHp(helc.hp - selfDmg);
            this._addLog(`🎲 太阳女神螺 向 你(昆明鱼) 发起【种间竞争】！你 -${fmtHp(dmg)} → ${fmtHp(me.hp)}，太阳女神螺 -${fmtHp(selfDmg)}`, "dmg");
            const roll = dmg === 1.5 ? [5, 2] : [3, 3];
            this._emitCompetition(3, me.pid, `种间竞争 -${fmtHp(dmg)}`, ...roll);
            this._checkNpcWithdraw(helc);
            this._pushState(false);
            await this._sleep(1250);
            if (me.hp <= 0) {
              me.alive = false;
              me.deathRound = roundNum;
              this._loseFacultativePartner(me);
              this._pushState(false);
              this._showFailureScreen(this.level.copy.deathReasons.freePlay, false);
              return false;
            }
          }
        }
      }

      // 三叶虫
      if (trilo.alive) {
        this.game.activePid = 4;
        this.game.waitingForName = "三叶虫";
        this._pushState(false);
        await this._sleep(1050);
        trilo.hp = clampHp(trilo.hp + 1);
        this._markFed(trilo);
        this._addLog(`三叶虫 摄食 蓝细菌（血量 +1 → ${fmtHp(trilo.hp)}）`, "heal");
        this._emitPredation(4, 8, "摄食菌藻 +1", "heal");
        this._pushState(false);
        await this._sleep(1050);

        // 第 5–10 回合：若玩家主动挑起过种间竞争，三叶虫积极夹击；否则在玩家血量偏高时制造挤压
        const playerProvoked = this.runState.playerCompeteCount > 0;
        const recentlyCompeted = this.runState.lastCompeteRound >= roundNum - 2;
        const triloShouldCompete = roundNum >= 5 && me.alive && (
          playerProvoked
            ? (trilo.hp >= 2.0 && Math.random() < (recentlyCompeted ? 0.80 : 0.68))
            : (me.hp >= 3.0 && trilo.hp >= 3.0 && Math.random() < (me.hp >= 4.0 ? 0.58 : 0.35))
        );
        if (triloShouldCompete) {
          const dmg = 1.0;
          me.hp = clampHp(me.hp - dmg);
          trilo.hp = clampHp(trilo.hp - 1.0);
          this._addLog(`🎲 三叶虫 向 你(昆明鱼) 发起【种间竞争】！双方僵持各 -1 血（你 → ${fmtHp(me.hp)}）`, "dmg");
          this._emitCompetition(4, me.pid, "种间竞争 -1", 3, 3);
          this._checkNpcWithdraw(trilo);
          this._pushState(false);
          await this._sleep(1250);
          if (me.hp <= 0) {
            me.alive = false;
            me.deathRound = roundNum;
            this._loseFacultativePartner(me);
            this._pushState(false);
            this._showFailureScreen(this.level.copy.deathReasons.freePlay, false);
            return false;
          }
        }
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
      this.game.currentEventDesc = "奇虾和全齿虫各失去 3 点生命；贝壳护住太阳女神螺，三叶虫靠底栖习性与外骨骼避险。";
      this._emitBanner("event", "突发灾变 · 海底浊流", "泥沙滚滚倾泻而下", "奇虾、全齿虫各 −3 血 · 太阳女神螺、三叶虫幸免");

      for (const predator of [anoma, omni]) {
        if (!predator.alive) continue;
        predator.hp = clampHp(predator.hp - 3);
        this._checkNpcWithdraw(predator);
      }
      this._addLog("🌊 海底浊流卷翻加拿大奇虾，并将全齿虫冲撞到岩脊上，各 −3 血。太阳女神螺缩入贝壳，三叶虫伏在海床凹处、靠外骨骼挡住砂砾，均未受伤。", "dmg");
      if (!me.alive) {
        this._pushState(false);
        this._showFailureScreen(this.level.copy.deathReasons.freePlay, false);
        return false;
      }
      this._pushState(false);
      await this._sleep(1850);

      // 弹出四选一生死抉择
      const choiceKey = await this._showCrisisChoice(this.level.copy.r4TurbidityIntro, "turbidity");
      if (!this.active) return false;

      const choiceObj = this.level.copy.r4Choices.find(c => c.key === choiceKey);
      if (!choiceObj || choiceObj.outcome === "death") {
        // 选了 A / B / D → 直接死亡并记录演化日志
        me.hp = 0;
        me.alive = false;
        me.deathRound = 4;
        this._loseFacultativePartner(me);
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
      this.awaitingTraitActivation = true;
      this._updateCampaignBar();
      this._decorateBoard();
      safeSound("heal");

      await this._waitForTraitActivation();
      if (!this.active) return false;

      this.awaitingTraitActivation = false;
      this.runState.notochordAwakened = true;
      document.getElementById("sc-trait-cta")?.classList.add("hidden");

      // 播放脊索高速摆尾闪避动画
      await this._playCampaignFx("notochord");
      document.getElementById("sc-turbidity-backdrop")?.classList.add("hidden");
      this._addLog("你点亮【脊索】驱动肌节高速摆尾，成功冲出海底浊流，毫发无伤！此后面对潜行伏击时受到的伤害将降至 -2 血。", "heal");
      this._emitAction(me.pid, me.pid, "heal", "shield", "脊索高速闪避！", "migrate");
      this._pushState(false);

      await this._showNarrativeModal(this.level.copy.r4AfterDodge);
      return this.active;
    },

    _showCrisisChoice(intro, scene) {
      const pages = storyPages({ ...intro, scene });
      for (const encounter of intro.encounters) {
        pages.push({ kicker: intro.kicker, title: `${encounter.species} · ${encounter.result}`, body: encounter.body, scene });
      }
      pages.push({ kicker: intro.kicker, title: "你决定怎么做？", body: intro.choiceLead, scene });
      return new Promise(resolve => this._showStoryPages({
        pages,
        choices: this.level.copy.r4Choices,
        onDone: choice => {
          this._hideCinema();
          resolve(choice);
        }
      }));
    },

    _waitForTraitActivation() {
      return new Promise(resolve => {
        this._traitActivationResolve = resolve;
        const info = this.level.copy.r4AwakenPrompt;
        const cta = document.getElementById("sc-trait-cta");
        const armor = this.isOrdovician();
        const specimen = armor
          ? `<img class="sc-cta-armor" src="${global.ORDOVICIAN_PORTRAITS["萨卡班甲鱼"]}" alt="" decoding="async">`
          : `<div class="sc-notochord-plate-fish">${buildFishArt()}</div>`;
        cta.innerHTML = `
          <div class="sc-notochord-plate" aria-hidden="true">${specimen}</div>
          <div class="sc-story-kicker">${escapeHtml(info.kicker)}</div>
          <h2>${escapeHtml(info.title)}</h2>
          <p>${escapeHtml(info.body)}</p>
          <button type="button" id="sc-cta-trait-btn" class="sc-trait-chip sc-trait-urgent sc-cta-specimen-btn">
            ${armor ? ARMOR_ICON : NOTOCHORD_ICON}<span>${escapeHtml(info.btnLabel)}</span>
          </button>`;
        cta.classList.remove("hidden");
        const button = document.getElementById("sc-cta-trait-btn");
        button.onclick = () => this._onTraitIconClicked();
        button.focus({ preventScroll: true });
      });
    },

    _onTraitIconClicked() {
      if (this.awaitingTraitActivation && this._traitActivationResolve) {
        safeSound("click");
        const fn = this._traitActivationResolve;
        this._traitActivationResolve = null;
        fn();
        return;
      }
      safeSound("click");
      const trait = this.isOrdovician()
        ? (this.runState.ordJawUnlocked
          ? "【进化特征 · 初生颌】由鳃弓演化而来，将继承至下一地质年代（志留纪）。"
          : "【进化特征 · 骨质甲胄】萨卡班甲鱼厚重的骨质头盾，让你在遭到捕食时能够发动被动【防御】硬扛冲击；同时常驻继承自寒武纪的【原始脊椎】。")
        : (this.runState.notochordUpgraded
          ? "【进化特征 · 原始脊椎】已由脊索进化升级，将继承至下一地质年代（奥陶纪/志留纪）。"
          : "【进化特征 · 脊索】昆明鱼体内柔韧的弹性中轴，浊流中可爆发高速摆尾，并在后续回合缓冲潜行伏击冲击（通关后将进化为【原始脊椎】）。");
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
            { value: "skip", label: "进入主动操作", color: "default", tip: "不繁殖，进入本回合主动操作（捕食菌藻、种间竞争、兼性互利共生等）。" }
          ]
        });
        if (!this.active) return;

        if (openVal === "reproduce") {
          this.runState.playerReproPendingRound = roundNum + 1;
          this.runState.playerReproCooldownUntil = roundNum + 2;
          if (roundNum === 1) this.runState.r1DidHealOrRepro = true;
          this._addLog(`你(昆明鱼) 选择了【繁殖】，下回合开始时血量 +2。`, "heal");
          this._emitAction(me.pid, me.pid, "heal", "cross", "繁殖 (下回合+2)", "reproduce");
          this.game.myPrompt = null;
          this._pushState(false);
          await this._sleep(1100);
          return;
        }
      }

      // 阶段 B：最多 3 次主动操作（仅保留 捕食 / 种间竞争 / 兼性互利共生 / 结束回合）
      while (this.active && me.alive && this.runState.playerActionsLeft > 0) {
        const algaeIds = [6, 7, 8];
        const herbNeighbors = [3, 4].filter(id => this.game.players[id].alive);
        const symTargets = me.facultativePartnerId == null && me.obligatePartnerId == null
          ? this.game.players.filter(target => target.alive && target !== me && target.role !== "寄生虫"
            && target.facultativePartnerId == null && target.obligatePartnerId == null).map(target => target.pid)
          : [];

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
            label: "兼性互利共生",
            tip: "需对方同意。每回合开始双方各 +0.5 血；一方退场时另一方 -2 血；互攻即解除。共生期间不能光合作用或寄生特化。",
            color: "purple",
            needsTarget: true,
            validTargets: symTargets,
            enabled: symTargets.length > 0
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
          this._markFed(me);
          this.runState.playerActedTypes.add("animal_prey");
          this.runState.playerActionsLeft -= 1;
          if (roundNum === 1) this.runState.r1DidHealOrRepro = true;
          if (roundNum === 2) this.runState.r2AteAlgae = true;
          this._addLog(`你(昆明鱼) 捕食 ${target.name}（血量 +1 → ${fmtHp(me.hp)}；${target.name} 血量仍为 ∞）`, "heal");
          this._emitPredation(me.pid, target.pid, "摄食菌藻 +1", "heal");
          this._pushState(false);
          await this._sleep(420);
        } else if (actType === "compete") {
          const target = this.game.players[targetId];
          if (target && target.alive) {
            this.runState.playerActedTypes.add("compete");
            this.runState.playerActionsLeft -= 1;
            this.runState.playerCompeteCount += 1;
            this.runState.lastCompeteRound = roundNum;
            if (roundNum === 1) {
              this.runState.r1DidCompete = true;
              this.runState.earlyDidCompete = true;
            } else if (roundNum === 2) {
              this.runState.r2DidCompete = true;
              this.runState.earlyDidCompete = true;
            }
            // 第 1 回合若主动竞争，因无硬壳保护明显处于劣势（约 81% 概率不占优，易遭第 2 回合奇虾秒杀），正常回合公平掷骰
            const myRoll = roundNum === 1 ? (Math.floor(Math.random() * 4) + 1) : (Math.floor(Math.random() * 6) + 1);
            const oppRoll = roundNum === 1 ? (Math.floor(Math.random() * 4) + 3) : (Math.floor(Math.random() * 6) + 1);
            this._breakFacultative(me, target);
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
            this._emitCompetition(me.pid, target.pid, `种间竞争 ${myRoll}:${oppRoll}`, myRoll, oppRoll);
            this._checkNpcWithdraw(target);
            this._pushState(false);
            await this._sleep(1100);
            if (me.hp <= 0) {
              me.alive = false;
              me.deathRound = roundNum;
              this._loseFacultativePartner(me);
              this._pushState(false);
              this._showFailureScreen(this.level.copy.deathReasons.freePlay, false);
              return;
            }
          }
        } else if (actType === "symbiosis_facultative") {
          if (!symTargets.includes(targetId)) continue;
          this.runState.playerActionsLeft -= 1;
          const target = this.game.players[targetId];
          // 剧情设定：奇虾、全齿虫一定会“同意”兼性互利共生，随即把主动游近的昆明鱼一口吞掉；食草动物与菌藻则拒绝。
          if (target.role === "食肉动物") {
            const acceptLabel = `${target.name} 热情同意了你的【兼性互利共生】邀请……`;
            this._addLog(`🤝 ${acceptLabel}`, "heal");
            this._emitAction(me.pid, target.pid, "symbiosis", "bond", "共生邀请已同意！", null, null, "symbiosis_facultative");
            this._pushState(false);
            await this._sleep(950);
            if (!this.active) return;

            me.hp = 0;
            me.alive = false;
            me.deathRound = roundNum;
            target.hp = clampHp(target.hp + 2);
            this._loseFacultativePartner(me);
            this._addLog(`⚠ 鸿门宴！${target.name} 根本没打算共生——等你游到嘴边，它顺口就把 你(昆明鱼) 吞了下去（你 → 0）！`, "dmg");
            this._emitAction(target.pid, me.pid, "attack", "sword", "鸿门宴！", "stealth_ambush");
            this._shakeBoard();
            safeSound("extinct");
            this._pushState(false);
            await this._sleep(1000);
            if (!this.active) return;

            this.ledger.cambrian_predator_symbiosis_death = true;
            saveLedger(this.ledger);
            this._showFailureScreen(this.level.copy.deathReasons.predatorSymbiosis, false);
            return;
          } else {
            this.runState.nonCarnSymbiosisAttempts = (this.runState.nonCarnSymbiosisAttempts || 0) + 1;
            const refusal = target.role === "食草动物" ? this.level.copy.earlySymbiosisRefuse
              : `【${target.name}】拒绝了你的兼性互利共生邀请。`;
            if (typeof showToast === "function") showToast(refusal);
            this._addLog(refusal, "info");
            if (this.runState.nonCarnSymbiosisAttempts === 3 && this.level.copy.earlySymbiosisModal) {
              this._pushState(false);
              await this._showNarrativeModal(this.level.copy.earlySymbiosisModal);
              if (!this.active) return;
            }
          }
          this._pushState(false);
          await this._sleep(900);
        }
      }

      this.game.myPrompt = null;
      this._pushState(false);
    },

    // ---------- 似然竞争 ----------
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
      if (this.isOrdovician()) return;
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

    _markNpcWithdraw(p, reason) {
      p.hp = 0;
      p.alive = false;
      p.deathRound = this.game.roundNum;
      this._loseFacultativePartner(p);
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

    _showNarrativeModal(story) {
      return new Promise(resolve => this._showStoryPages({
        pages: storyPages({ scene: this.isOrdovician() ? "ord_radiation" : "habitat", ...story }),
        nextLabel: story.btnText,
        onDone: () => {
          this._hideCinema();
          resolve();
        }
      }));
    },

    // ========================================================================
    // 失败教育弹窗（支持快速跳过动画重开 & 第 4 回合浊流前重试）
    // ========================================================================
    _showFailureScreen(reason, retryMode) {
      document.getElementById("sc-turbidity-backdrop")?.classList.add("hidden");
      document.getElementById("sc-trait-cta")?.classList.add("hidden");
      safeSound("lose");

      const canRetryR4 = (retryMode === true || retryMode === "r4") && Boolean(this.r4Checkpoint);
      const canRetryR9 = retryMode === "r9_symbiosis" && Boolean(this.r9SymbiosisCheckpoint);
      const hasRetry = canRetryR4 || canRetryR9;

      const scene = this.isOrdovician() ? "ord_fossil" : "fossil";
      const pages = storyPages({ ...reason, scene });
      if (reason.scienceTitle && reason.scienceBody) {
        pages.push(...storyPages({ title: reason.scienceTitle, body: reason.scienceBody, kicker: "古生物科普", scene }));
      }
      const attempt = this.isOrdovician() ? this.ledger.ordovician_attempts : this.ledger.cambrian_attempts;
      pages[0].extra = `<div class="sc-story-extra">演化日志已记录 · 第 ${attempt} 次尝试</div>`;
      const actions = [
        { id: "sc-fail-exit", label: "返回大厅", run: () => this.exit() },
        { id: "sc-fail-restart", label: "快速重开", primary: !hasRetry, run: () => this.restartLevel(true) }
      ];
      if (canRetryR4 || canRetryR9) {
        actions.push({
          id: canRetryR4 ? "sc-fail-retry-r4" : "sc-fail-retry-r9",
          label: canRetryR4 ? "回到第 4 回合" : "回到第 9 回合",
          primary: true,
          run: () => this._retryCheckpoint(canRetryR4 ? 4 : 9)
        });
      }
      this._showStoryPages({ pages, actions });
    },

    _retryCheckpoint(round) {
      this._hideCinema();
      const checkpoint = round === 4 ? this.r4Checkpoint : this.r9SymbiosisCheckpoint;
      this.game = JSON.parse(JSON.stringify(checkpoint.game));
      this.runState = {
        ...checkpoint.runState,
        carnReproPending: { ...checkpoint.runState.carnReproPending },
        playerActedTypes: new Set(checkpoint.runState.playerActedTypes)
      };
      const attempts = this.isOrdovician() ? "ordovician_attempts" : "cambrian_attempts";
      this.ledger[attempts] += 1;
      saveLedger(this.ledger);
      this._pushState(true);
      if (this.isOrdovician()) this._runOrdovicianRound(4, true);
      else this._runRound(round, round === 4 ? true : "r9_symbiosis");
    },

    _saveCheckpoint() {
      return {
        game: JSON.parse(JSON.stringify(this.game)),
        runState: {
          ...this.runState,
          carnReproPending: { ...this.runState.carnReproPending },
          playerActedTypes: [...this.runState.playerActedTypes]
        }
      };
    },

    // ========================================================================
    // 奥陶纪第二关：12 回合完整主状态机（骨质甲胄防御、0→10000 苔藓冰期、淘汰房角石）
    // ========================================================================
    async _runOrdovicianRound(roundNum, retryMode = false) {
      if (!this.active || !this.isOrdovician()) return;
      const me = this.game.players[this.level.playerPid];
      const cam = this.game.players[1];  // 房角石

      if (!retryMode) {
        this.game.roundNum = roundNum;
        this.game.myPrompt = null;
        for (const p of this.game.players) p.fedThisRound = false;
        this._addLog(`=== 第 ${roundNum} 回合开始 ===`, "round");

        // 结算玩家延迟繁殖回血
        if (this.runState.playerReproPendingRound === roundNum && me.alive) {
          me.hp = clampHp(me.hp + 2);
          this.runState.playerReproPendingRound = -1;
          this._addLog(`你(萨卡班甲鱼) 繁殖生效，血量 +2 → ${fmtHp(me.hp)}`, "heal");
          this._emitAction(me.pid, me.pid, "heal", "cross", "繁殖生效 +2", "reproduce");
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
        this._pushState(false);
      }

      // 第 4 回合：礁盘突袭四选一 + 点亮【骨质甲胄】
      if (roundNum === 4) {
        this.r4Checkpoint = this._saveCheckpoint();
        const survivedR4 = await this._runOrdovicianRound4Raid();
        if (!survivedR4 || !this.active) return;
      }

      // 第 8 回合：晚奥陶世大冰期与藻类减产
      if (roundNum === 8 && !this.runState.iceAgeActive) {
        const okIce = await this._runOrdovicianRound8IceAge();
        if (!okIce || !this.active) return;
      }

      // 顺位 1：寄生虫（钻孔海稚虫 pid:0）
      await this._runParasiteTurn();
      if (!this.active || !me.alive) return;

      // 顺位 2：食肉动物（房角石 pid:1、五桨翼鲎 pid:2）
      const aliveAfterCarns = await this._runOrdovicianCarnivoresTurn(roundNum);
      if (!aliveAfterCarns || !this.active) return;
      if (!cam.alive) {
        await this._handleCamerocerasExtinction();
        return;
      }

      // 顺位 3：食草邻居（正形贝 pid:3、海百合 pid:4）
      const aliveAfterHerbs = await this._runOrdovicianHerbNeighborsTurn(roundNum);
      if (!aliveAfterHerbs || !this.active) return;

      // 顺位 3（末位）：玩家萨卡班甲鱼（pid:5）
      await this._runOrdovicianPlayerTurn(roundNum);
      if (!this.active || !me.alive) return;

      // 回合末结算饥饿，冰期房角石的消耗单独计算。
      const aliveAfterStarve = await this._resolveStarvation(roundNum);
      if (!aliveAfterStarve || !this.active) return;

      // 检查房角石是否因饥饿灭绝！
      if (!cam.alive) {
        await this._handleCamerocerasExtinction();
        return;
      }

      // 钻孔海稚虫仅寄生有壳无脊椎动物（正形贝/海百合），不会因高血量转换寄生萨卡班甲鱼

      // 第 7 回合末：提前预警冰期降温与藻类减产（+0.5 血）
      if (roundNum === 7) {
        warmArt(ordArt.iceage);
        await this._sleep(1300);
        if (!this.active) return;
        await this._showNarrativeModal(this.level.copy.r7CoolingWarning);
        if (!this.active) return;
      }

      // 第 12 回合结束仍未淘汰房角石 → 专属失败
      if (roundNum >= this.level.maxRounds) {
        await this._sleep(1100);
        if (!this.active) return;
        if (!cam.alive) {
          await this._handleCamerocerasExtinction();
        } else {
          this.ledger.ordovician_cameroceras_survived_fail = true;
          saveLedger(this.ledger);
          this._showFailureScreen(this.level.copy.deathReasons.camerocerasSurvived, false);
        }
        return;
      }

      await this._sleep(1100);
      this._runOrdovicianRound(roundNum + 1);
    },

    // ---------- 房角石灭绝与胜利 ----------
    async _handleCamerocerasExtinction(cause = "starvation") {
      if (this.runState.ordCamerocerasExtinctShown) return;
      this.runState.ordCamerocerasExtinctShown = true;
      const cam = this.game.players[1];
      cam.hp = 0;
      cam.alive = false;
      cam.deathRound = this.game.roundNum;
      const starved = cause === "starvation";
      const event = starved
        ? this.level.copy.camerocerasExtinct
        : this.level.copy.camerocerasColdDeath;
      this._addLog(`🏆 ${event.title}`, "heal");
      this._pushState(false);
      await this._sleep(1200);
      if (!this.active) return;
      await this._showNarrativeModal(this.runState.iceAgeActive ? event : { ...event, scene: "ord_raid" });
      if (!this.active) return;
      await this._triggerOrdovicianVictory();
    },

    // ---------- 奥陶纪被动防御响应与骨甲结算 ----------
    async _resolveOrdovicianAttackOnPlayer(carn, baseDmg = 1, isR2MandatoryCheck = false) {
      const me = this.game.players[this.level.playerPid];
      this._breakFacultative(carn, me);

      // R2 放弃防御后，五桨翼鲎在同一轮乘势追击。
      let reaction = "none";
      if (!this.runState.ordMissedR2Defense || this.game.roundNum > 2) {
        reaction = await this._waitPrompt({
          pid: me.pid,
          kind: "modal",
          icon: "⚔️",
          title: `萨卡班甲鱼 遭到 ${carn.name}(${carn.species}) 捕食！`,
          desc: `当前血量：${fmtHp(me.hp)}\n${isR2MandatoryCheck ? "这次俯冲来势凶猛，不防御将承受 3.5 点伤害。" : `基础伤害 ${fmtHp(baseDmg)}。${this.runState.iceAgeActive && carn.pid === 1 ? "收拢骨甲可阻止房角石进食。" : ""}`}`,
          options: [
            { label: "🛡️ 防御（25% 免伤 / 65% −1 / 10% −2）", value: "defend", primary: true },
            { label: isR2MandatoryCheck ? "不操作（−3.5 血）" : "不操作（承受基础伤害）", value: "none" }
          ]
        });
        if (!this.active) return false;
      }

      // 第 2 回合若玩家放弃防御 → 重创 -3.5 血（不给重选）并标记后续嘲讽致死
      if (isR2MandatoryCheck && reaction !== "defend") {
        this.runState.ordMissedR2Defense = true;
        me.hp = clampHp(me.hp - 3.5);
        carn.hp = clampHp(carn.hp + 2);
        this._markFed(carn);
        this._addLog(`⚠ 你放弃了被动【防御】！${carn.name} 迎面重创 你(萨卡班甲鱼)（−3.5 → ${fmtHp(me.hp)}）！`, "dmg");
        this._emitAction(carn.pid, me.pid, "attack", "sword", "未防御重创 -3.5！", "stealth_ambush");
        this._shakeBoard();
        this._pushState(false);
        await this._sleep(1300);
        if (me.hp <= 0) {
          me.alive = false;
          me.deathRound = this.game.roundNum;
          this._loseFacultativePartner(me);
          this.ledger.ordovician_no_armor_mock = true;
          saveLedger(this.ledger);
          this._showFailureScreen(this.level.copy.deathReasons.noArmorMock, false);
          return false;
        }
        await this._showNarrativeModal(this.level.copy.r2NoDefenseHit);
        return this.active;
      }

      let dmg = baseDmg;
      let blockedZero = false;
      const didDefend = reaction === "defend";

      if (didDefend) {
        // 静默使用骨质甲胄优化概率：25% 免伤 / 65% -1 血 / 10% -2 血
        const roll = Math.random();
        if (roll < ORD_ARMOR_ODDS.block) {
          dmg = 0;
          blockedZero = true;
        } else if (roll < ORD_ARMOR_ODDS.block + ORD_ARMOR_ODDS.partial) {
          dmg = 1;
        } else {
          dmg = 2;
        }
      }

      if (blockedZero) {
        this._addLog(`🛡️ 萨卡班甲鱼 【防御】大成功！免受伤害且 ${carn.name} 捕食失败。`, "heal");
        this._emitAction(me.pid, me.pid, "buff", "shield", "🛡️ 防御大成功！", null, null, "defend");
        this._pushState(false);
        await this._sleep(1250);
        return true;
      }

      me.hp = clampHp(me.hp - dmg);
      const deniedMeal = carn.pid === 1 && didDefend && this.runState.iceAgeActive;
      if (!deniedMeal) {
        carn.hp = clampHp(carn.hp + 1);
        this._markFed(carn);
      }
      const mealNote = deniedMeal ? "；骨甲挡住撕咬，房角石未能进食" : "";
      this._addLog(`${carn.name} 袭击你，血量 −${fmtHp(dmg)} → ${fmtHp(me.hp)}${mealNote}`, "dmg");
      this._emitPredation(carn.pid, me.pid, `捕食 -${fmtHp(dmg)}`);
      this._pushState(false);
      await this._sleep(1300);

      if (me.hp <= 0) {
        me.alive = false;
        me.deathRound = this.game.roundNum;
        this._loseFacultativePartner(me);
        this._pushState(false);
        await this._sleep(950);
        const failReason = this.runState.ordMissedR2Defense
          ? this.level.copy.deathReasons.noArmorMock
          : this.level.copy.deathReasons.freePlay;
        if (this.runState.ordMissedR2Defense) {
          this.ledger.ordovician_no_armor_mock = true;
          saveLedger(this.ledger);
        }
        this._showFailureScreen(failReason, false);
        return false;
      }

      await this._offerApparentCompetition();
      return this.active;
    },

    // ---------- 奥陶纪食肉动物行动（房角石 & 五桨翼鲎） ----------
    async _runOrdovicianCarnivoresTurn(roundNum) {
      const cam = this.game.players[1];
      const eur = this.game.players[2];
      const ort = this.game.players[3];
      const cri = this.game.players[4];
      const me = this.game.players[this.level.playerPid];

      // R1：房角石悬停盘旋锁定（未直接袭击玩家），五桨翼鲎捕食海百合
      if (roundNum === 1) {
        this.game.activePid = 1;
        this.game.waitingForName = cam.name;
        this._pushState(false);
        await this._sleep(1050);
        ort.hp = clampHp(ort.hp - 1);
        cam.hp = clampHp(cam.hp + 1);
        this._markFed(cam);
        this._addLog(`房角石 调整气室俯冲捕食 正形贝（正形贝 -1 → ${fmtHp(ort.hp)}），同时阴影已向你逼近。`, "dmg");
        this._emitPredation(1, 3, "捕食 -1");
        this._pushState(false);
        await this._sleep(1050);

        this.game.activePid = 2;
        this.game.waitingForName = eur.name;
        this._pushState(false);
        await this._sleep(1050);
        cri.hp = clampHp(cri.hp - 1);
        eur.hp = clampHp(eur.hp + 1);
        this._markFed(eur);
        this._addLog(`五桨翼鲎 巡猎捕食 海百合（海百合 -1 → ${fmtHp(cri.hp)}）`, "dmg");
        this._emitPredation(2, 4, "捕食 -1");
        this._pushState(false);
        await this._sleep(1050);
        return true;
      }

      // R2：房角石迎面扑向玩家，弹出原版被动【防御】检验！若玩家放弃防御则重创 -3.5 血（不给重选）并被迅速淘汰嘲讽
      if (roundNum === 2) {
        this.game.activePid = 1;
        this.game.waitingForName = cam.name;
        this._pushState(false);
        await this._sleep(1000);
        const okCam = await this._resolveOrdovicianAttackOnPlayer(cam, 1, true);
        if (!okCam || !this.active) return false;

        this.game.activePid = 2;
        this.game.waitingForName = eur.name;
        this._pushState(false);
        await this._sleep(1000);
        if (this.runState.ordMissedR2Defense && me.alive) {
          const okEur = await this._resolveOrdovicianAttackOnPlayer(eur, 2, false);
          if (!okEur) return false;
        } else if (cri.alive) {
          cri.hp = clampHp(cri.hp - 1);
          eur.hp = clampHp(eur.hp + 1);
          this._markFed(eur);
          this._addLog(`五桨翼鲎 捕食 海百合（海百合 -1 → ${fmtHp(cri.hp)}）`, "dmg");
          this._emitPredation(2, 4, "捕食 -1");
          this._checkNpcWithdraw(cri);
          this._pushState(false);
          await this._sleep(1000);
        }
        return true;
      }

      // R3–R12：动态生态博弈
      for (const carn of [cam, eur]) {
        if (!carn.alive || !me.alive) continue;
        this.game.activePid = carn.pid;
        this.game.waitingForName = carn.name;
        this._pushState(false);
        await this._sleep(1000);

        // 开局重伤且种群尚未恢复时，掠食者会再追击一轮。
        if (roundNum === 3 && this.runState.ordMissedR2Defense && me.hp <= 3) {
          const ok = await this._resolveOrdovicianAttackOnPlayer(carn, 2, false);
          if (!ok) return false;
          continue;
        }

        // 五桨翼鲎：R5-R7 血量偏低时可繁殖休整（且不抢着把已残血的邻居提前杀掉）
        if (carn.pid === 2 && (carn.hp <= 2.5 || (roundNum >= 5 && roundNum <= 7 && Math.random() < 0.25)) && (carn.roundsSinceFed || 0) < 1) {
          this.runState.carnReproPending[carn.pid] = roundNum + 1;
          this._addLog(`${carn.name} 暂停巡猎，选择【繁殖】休整。`, "heal");
          this._emitAction(carn.pid, carn.pid, "heal", "cross", "繁殖", "reproduce");
          this._pushState(false);
          await this._sleep(950);
          continue;
        }

        const otherHerbs = [ort, cri].filter(h => h.alive);
        // R3-R7 防止两个食草邻居在 R5/6 自行暴毙：未到冰期时，掠食者优先选血量 > 2.0 的食草邻居
        const healthyHerbs = otherHerbs.filter(h => h.hp > 2.0);
        let target = me;

        if (carn.pid === 1) {
          if (this.runState.iceAgeActive) {
            // 冰期优先吃没有防御响应的猎物。
            if (otherHerbs.length > 0) {
              target = otherHerbs[Math.floor(Math.random() * otherHerbs.length)];
            }
          } else {
            if (healthyHerbs.length > 0 && Math.random() < 0.55) {
              target = healthyHerbs[Math.floor(Math.random() * healthyHerbs.length)];
            }
          }
        } else {
          // 五桨翼鲎：R3-R7 适度分流压力，避免前期联合集火导致玩家无胜算
          const pHitMe = me.hp >= 4.0 ? 0.42 : (me.hp >= 2.5 ? 0.28 : 0.14);
          if (healthyHerbs.length > 0 && Math.random() > pHitMe) {
            target = healthyHerbs[Math.floor(Math.random() * healthyHerbs.length)];
          } else if (otherHerbs.length > 0 && me.hp <= 2.0 && Math.random() < 0.55) {
            target = otherHerbs[Math.floor(Math.random() * otherHerbs.length)];
          }
        }

        if (target.isSelf) {
          const ok = await this._resolveOrdovicianAttackOnPlayer(carn, 1, false);
          if (!ok) return false;
        } else {
          const preyGain = (carn.pid === 1 && this.runState.iceAgeActive) ? 2.0 : 1;
          target.hp = clampHp(target.hp - 1);
          carn.hp = clampHp(carn.hp + preyGain);
          this._markFed(carn);
          this._addLog(`${carn.name} 捕食 ${target.name}（${target.name} -1 → ${fmtHp(target.hp)}，${carn.name} +${fmtHp(preyGain)} → ${fmtHp(carn.hp)}）`, "dmg");
          this._emitPredation(carn.pid, target.pid, "捕食 -1");
          this._checkNpcWithdraw(target);
          this._pushState(false);
          await this._sleep(1000);
        }
      }
      return true;
    },

    // ---------- 奥陶纪食草邻居行动（正形贝 & 海百合；R1-R2 啃光原始苔藓；R8起吃藻仅 +0.5） ----------
    async _runOrdovicianHerbNeighborsTurn(roundNum) {
      const ort = this.game.players[3];
      const cri = this.game.players[4];
      const moss = this.game.players[8];
      const algaeHeal = this.runState.iceAgeActive ? 0.5 : 1.0;

      for (const herb of [ort, cri]) {
        if (!herb.alive) continue;
        this.game.activePid = herb.pid;
        this.game.waitingForName = herb.name;
        this._pushState(false);
        await this._sleep(950);

        // R1–R2 优先啃食原始苔藓直至其变为 0 血假死态
        if (roundNum <= 2 && !this.runState.mossDormant && moss.hp > 0) {
          moss.hp = clampHp(moss.hp - 1);
          herb.hp = clampHp(herb.hp + 1);
          this._markFed(herb);
          this._addLog(`${herb.name} 啃食 原始苔藓（${herb.name} +1 → ${fmtHp(herb.hp)}，原始苔藓 → ${fmtHp(moss.hp)}）`, "heal");
          this._emitPredation(herb.pid, 8, "摄食 +1", "heal");
          if (moss.hp <= 0) {
            this.runState.mossDormant = true;
            this._addLog(this.level.copy.mossZeroNote, "info");
          }
        } else {
          const algaePid = herb.pid === 3 ? 6 : 7;
          const algaeName = this.game.players[algaePid].name;
          herb.hp = clampHp(herb.hp + algaeHeal);
          this._markFed(herb);
          this._addLog(`${herb.name} 滤食 ${algaeName}（血量 +${fmtHp(algaeHeal)} → ${fmtHp(herb.hp)}）`, "heal");
          this._emitPredation(herb.pid, algaePid, `摄食 +${fmtHp(algaeHeal)}`, "heal");
        }
        this._pushState(false);
        await this._sleep(950);
      }
      return true;
    },

    // ---------- 奥陶纪第 4 回合：礁盘危机与骨质甲胄 ----------
    async _runOrdovicianRound4Raid() {
      const ort = this.game.players[3];
      const cri = this.game.players[4];
      const me = this.game.players[this.level.playerPid];

      this._shakeBoard();
      safeSound("event");
      this.game.currentEvent = "浅海礁盘危机";
      this.game.currentEventDesc = "房角石与五桨翼鲎合围礁盘；如何应对近在咫尺的撕咬？";
      this._emitBanner("event", "突发危机 · 礁盘合围", "房角石自上方张口压下", "五桨翼鲎封死了侧翼退路");
      this._pushState(false);
      await this._sleep(1350);

      const choiceKey = await this._showCrisisChoice(this.level.copy.r4RaidIntro, "ord_raid");
      if (!this.active) return false;

      const choiceObj = this.level.copy.r4Choices.find(c => c.key === choiceKey);
      if (!choiceObj || choiceObj.outcome === "death") {
        me.hp = 0;
        me.alive = false;
        me.deathRound = 4;
        this._loseFacultativePartner(me);
        this._shakeBoard();
        safeSound("extinct");
        this._pushState(false);
        if (!this.ledger.ordovician_raid_deaths.includes(choiceKey)) {
          this.ledger.ordovician_raid_deaths.push(choiceKey);
          saveLedger(this.ledger);
        }
        this._showFailureScreen({
          kicker: `演化支系中断 · 礁盘危机（选项 ${choiceKey}）`,
          title: choiceObj.deathTitle,
          body: choiceObj.deathBody,
          scienceTitle: choiceObj.scienceTitle,
          scienceBody: choiceObj.scienceBody
        }, true);
        return false;
      }

      // 选了 B：让玩家亲自点亮骨质甲胄。
      this.awaitingTraitActivation = true;
      this._updateCampaignBar();
      this._decorateBoard();
      safeSound("heal");
      await this._waitForTraitActivation();
      if (!this.active) return false;

      this.awaitingTraitActivation = false;
      document.getElementById("sc-trait-cta")?.classList.add("hidden");
      await this._playCampaignFx("armor");

      // 结算：玩家被房角石咬一口承受 -1 血；房角石硌牙松口，转头和五桨翼鲎重创正形贝与海百合（各 -1.5 血）
      me.hp = clampHp(me.hp - 1);
      for (const neighbor of [ort, cri]) {
        if (!neighbor.alive) continue;
        neighbor.hp = clampHp(neighbor.hp - 1.5);
        this._checkNpcWithdraw(neighbor);
      }
      this._addLog(`🛡 你点亮【骨质甲胄】硬扛房角石的啃咬（你 −1 → ${fmtHp(me.hp)}）！房角石硌得慌松口转向，正形贝与海百合双双受创（各 −1.5 血）！`, "heal");
      if (me.hp <= 0) {
        me.alive = false;
        me.deathRound = 4;
        this._loseFacultativePartner(me);
        this._pushState(false);
        this._showFailureScreen(this.level.copy.deathReasons.freePlay, true);
        return false;
      }
      this._emitAction(me.pid, me.pid, "buff", "shield", "骨甲硬抗成功！", null, null, "shell_block");
      this._pushState(false);

      await this._showNarrativeModal(this.level.copy.r4AfterBlock);
      return this.active;
    },

    // ---------- 奥陶纪第 8 回合：0 血原始苔藓暴涨 10000 血 + 晚奥陶世大冰期 ----------
    async _runOrdovicianRound8IceAge() {
      const cam = this.game.players[1];
      const moss = this.game.players[8];

      this.runState.iceAgeActive = true;
      this.runState.mossLanded = true;
      moss.hp = 10000;
      moss.alive = true;
      document.body.classList.add("sc-iceage-active");
      this._shakeBoard();
      safeSound("event");

      this.game.currentEvent = "晚奥陶世大冰期";
      this.game.currentEventDesc = `原始苔藓在陆地扩张至 10000 血；房角石 −${ORD_ICE_SHOCK} 血；食藻仅 +0.5 血。`;
      this._emitBanner("event", "晚奥陶世大冰期", "海平面下降，浅海礁盘收缩", `房角石 −${ORD_ICE_SHOCK} 血 · 藻类减产至 +0.5 血`);

      if (cam.alive) {
        cam.hp = clampHp(cam.hp - ORD_ICE_SHOCK);
      }
      const eur = this.game.players[2];
      if (eur && eur.alive) {
        this._markNpcWithdraw(eur, "受冰期海退影响退入深水避寒");
      }
      this._addLog("🌱 惊天反转！原始苔藓早已悄悄登陆并占领大陆，血量暴涨至 10000！", "heal");
      this._addLog(`❄ 晚奥陶世大冰期降临！海平面骤降，房角石受寒损耗（−${ORD_ICE_SHOCK} → ${fmtHp(cam.hp)}），浮游微藻与绿藻减产至捕食仅 +0.5 血！`, "dmg");
      this._pushState(false);
      await this._sleep(1500);
      if (!this.active) return false;

      await this._playCampaignFx("ice");
      await this._showNarrativeModal(this.level.copy.r8IceAgeTwist);
      if (!this.active) return false;

      if (cam.hp <= 0) {
        await this._handleCamerocerasExtinction("cold");
        return false;
      }
      return true;
    },

    // ---------- 奥陶纪玩家回合 ----------
    async _runOrdovicianPlayerTurn(roundNum) {
      const me = this.game.players[this.level.playerPid];
      if (!me.alive) return;

      this.game.activePid = me.pid;
      this.game.waitingForName = null;
      this.runState.playerActionsLeft = 3;
      this.runState.playerActedTypes = new Set();

      if (roundNum === 1) {
        this._setHint(this.level.copy.r1Hint);
      } else if (roundNum === 2) {
        this._setHint(this.level.copy.r2Hint);
      } else if (roundNum === 3) {
        this._setHint(this.level.copy.r3FoodWebTip);
      } else if (this.runState.iceAgeActive) {
        this._setHint(`第 ${roundNum}/${this.level.maxRounds} 回合（大冰期）：藻类仅 +0.5 血。切断房角石的猎物，再用防御让它挨饿。`);
      } else {
        this._setHint(`第 ${roundNum}/${this.level.maxRounds} 回合：目标「${this.level.goalShort}」`);
      }

      const canRepro = roundNum >= this.runState.playerReproCooldownUntil;
      if (canRepro) {
        const openVal = await this._waitPrompt({
          pid: me.pid,
          kind: "opening",
          title: `第 ${roundNum} 回合 · 萨卡班甲鱼（开局抉择）`,
          options: [
            { value: "reproduce", label: "繁殖 (+2血/下回合)", color: "emerald", tip: "放弃本回合其他主动操作，下回合最开始时血量 +2（冷却 2 回合）。" },
            { value: "skip", label: "进入主动操作", color: "default", tip: "进入本回合主动操作（捕食藻类、种间竞争、兼性互利共生）。" }
          ]
        });
        if (!this.active) return;

        if (openVal === "reproduce") {
          this.runState.playerReproPendingRound = roundNum + 1;
          this.runState.playerReproCooldownUntil = roundNum + 2;
          this._addLog(`你(萨卡班甲鱼) 选择了【繁殖】，下回合开始时血量 +2。`, "heal");
          this._emitAction(me.pid, me.pid, "heal", "cross", "繁殖 (下回合+2)", "reproduce");
          this.game.myPrompt = null;
          this._pushState(false);
          await this._sleep(1000);
          return;
        }
      }

      const algaeHeal = this.runState.iceAgeActive ? 0.5 : 1.0;
      const earlyCompetition = roundNum < 4;

      while (this.active && me.alive && this.runState.playerActionsLeft > 0) {
        const plantIds = [6, 7];
        if (!this.runState.mossDormant && !this.runState.mossLanded && this.game.players[8].hp > 0) {
          plantIds.push(8);
        }
        const herbNeighbors = [3, 4].filter(id => this.game.players[id].alive);
        const symTargets = me.facultativePartnerId == null && me.obligatePartnerId == null
          ? this.game.players.filter(t => t.alive && t !== me && t.role !== "寄生虫"
            && !(t.pid === 8 && (this.runState.mossDormant || this.runState.mossLanded))).map(t => t.pid)
          : [];

        const options = [
          {
            type: "animal_prey",
            label: this.runState.iceAgeActive ? "捕食藻类 (+0.5)" : "捕食植物 (+1)",
            tip: this.runState.iceAgeActive
              ? "受大冰期影响藻类减产，捕食浮游微藻或绿藻仅回复 +0.5 血（可重置饥饿计数）。"
              : "摄食浮游微藻、绿藻（或尚未退离海域的原始苔藓），自身血量 +1。",
            color: "emerald",
            needsTarget: true,
            validTargets: plantIds,
            enabled: !this.runState.playerActedTypes.has("animal_prey")
          },
          {
            type: "compete",
            label: "种间竞争",
            tip: earlyCompetition
              ? "礁盘尚未松动：你掷 1–5，对方掷 2–6。落败会损失 2.5 血。"
              : "你掷 2–6，对方掷 1–5。胜：你 −0.5、对方 −2.5。平：你 −0.5、对方 −2。败：你 −1.5、对方 −0.5。",
            color: "danger",
            needsTarget: true,
            validTargets: herbNeighbors,
            enabled: herbNeighbors.length > 0 && !this.runState.playerActedTypes.has("compete")
          },
          {
            type: "symbiosis_facultative",
            label: "兼性互利共生",
            tip: "可与食草邻居建立松散共生。共生没有回血或退场连带伤害。",
            color: "purple",
            needsTarget: true,
            validTargets: symTargets,
            enabled: symTargets.length > 0 && !this.runState.playerActedTypes.has("symbiosis_facultative")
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
          title: `第 ${roundNum} 回合 · 你的回合（萨卡班甲鱼）`,
          actionsLeft: this.runState.playerActionsLeft,
          options
        });
        if (!this.active) return;

        const actType = res && typeof res === "object" ? (res.actionType || res.type) : res;
        const targetId = res && typeof res === "object" && res.targetId != null ? Number(res.targetId) : null;

        if (actType === "end_turn") break;
        const action = options.find(option => option.type === actType && option.enabled);
        if (!action || !action.validTargets.includes(targetId)) continue;

        if (actType === "animal_prey") {
          const target = this.game.players[targetId];
          const gain = target.pid === 8 ? 1 : algaeHeal;
          me.hp = clampHp(me.hp + gain);
          this._markFed(me);
          this.runState.playerActedTypes.add("animal_prey");
          this.runState.playerActionsLeft -= 1;
          if (target.pid === 8) {
            target.hp = clampHp(target.hp - 1);
            this._addLog(`你(萨卡班甲鱼) 啃食 原始苔藓（血量 +1 → ${fmtHp(me.hp)}，原始苔藓 → ${fmtHp(target.hp)}）`, "heal");
            if (target.hp <= 0) {
              this.runState.mossDormant = true;
              this._addLog(this.level.copy.mossZeroNote, "info");
            }
          } else {
            this._addLog(`你(萨卡班甲鱼) 滤食 ${target.name}（血量 +${fmtHp(gain)} → ${fmtHp(me.hp)}）`, "heal");
          }
          this._emitPredation(me.pid, target.pid, `摄食 +${fmtHp(gain)}`, "heal");
          this._pushState(false);
          await this._sleep(450);
        } else if (actType === "compete") {
          const target = this.game.players[targetId];
          if (target && target.alive) {
            this.runState.playerActedTypes.add("compete");
            this.runState.playerActionsLeft -= 1;
            this._breakFacultative(me, target);
            const myRoll = Math.floor(Math.random() * 5) + (earlyCompetition ? 1 : 2);
            const oppRoll = Math.floor(Math.random() * 5) + (earlyCompetition ? 2 : 1);
            const won = myRoll > oppRoll;
            const tied = myRoll === oppRoll;
            const selfLoss = earlyCompetition ? (won ? 0.5 : tied ? 1 : 2.5) : (won || tied ? 0.5 : 1.5);
            const targetLoss = won ? (earlyCompetition ? 1.5 : 2.5) : tied ? (earlyCompetition ? 1 : 2) : 0.5;
            me.hp = clampHp(me.hp - selfLoss);
            target.hp = clampHp(target.hp - targetLoss);
            this._addLog(`🎲 种间竞争${won ? "获胜" : tied ? "僵持" : "落败"}（${myRoll} vs ${oppRoll}）：你 −${selfLoss} → ${fmtHp(me.hp)}，${target.name} −${targetLoss} → ${fmtHp(target.hp)}`, "dmg");
            this._emitCompetition(me.pid, target.pid, `种间竞争 ${myRoll}:${oppRoll}`, myRoll, oppRoll);
            this._checkNpcWithdraw(target);
            this._pushState(false);
            await this._sleep(1050);
            if (me.hp <= 0) {
              me.alive = false;
              me.deathRound = roundNum;
              this._loseFacultativePartner(me);
              this._pushState(false);
              this._showFailureScreen(this.level.copy.deathReasons.freePlay, false);
              return;
            }
          }
        } else if (actType === "symbiosis_facultative") {
          this.runState.playerActedTypes.add("symbiosis_facultative");
          this.runState.playerActionsLeft -= 1;
          const target = this.game.players[targetId];
          if (target.role === "食草动物") {
            me.facultativePartnerId = target.pid;
            target.facultativePartnerId = me.pid;
            this._addLog(`🤝 【${target.name}】同意了松散共生。双方各自进食，血量与行动照常结算。`, "info");
            this._emitAction(me.pid, target.pid, "symbiosis", "bond", "松散共生达成", null, null, "symbiosis_facultative");
          } else {
            this._addLog(`【${target.name}】没有回应你的共生邀请。`, "info");
            if (typeof showToast === "function") showToast(`${target.name} 没有回应共生邀请。`);
          }
          this._pushState(false);
          await this._sleep(800);
        }
      }

      this.game.myPrompt = null;
      this._pushState(false);
    },

    // ---------- 奥陶纪通关结算动画：解锁志留纪特征【初生颌】 ----------
    async _triggerOrdovicianVictory() {
      this.runState.ordJawUnlocked = true;
      this.ledger.ordovician_cleared = true;
      for (const tr of ["骨质甲胄", "初生颌"]) {
        if (!this.ledger.unlocked_traits.includes(tr)) {
          this.ledger.unlocked_traits.push(tr);
        }
      }
      saveLedger(this.ledger);
      this._refreshLobbyChapters();
      this._addLog("🏆 奥陶纪通关！解锁下一时代（志留纪）特征【初生颌】！", "heal");
      this._pushState(false);
      safeSound("win");

      const deathNote = this.ledger.ordovician_raid_deaths.includes("D")
        ? "哪怕你曾试图用清澈的眼神感化掠食者，"
        : (this.ledger.ordovician_no_armor_mock
          ? "尽管你曾一度忘了举起自己辛苦进化出的铠甲，"
          : (this.ledger.ordovician_cameroceras_survived_fail ? "尽管你曾一度放任房角石吃饱过冬，" : ""));

      this._showVictoryStory({
        scene: "ord_birth",
        from: ARMOR_ICON,
        to: JAW_ICON,
        log: `历经 ${this.ledger.ordovician_attempts} 次自然选择试错，${deathNote}萨卡班甲鱼终于渡过了冰潮，带着【初生颌】游向志留纪。`
      });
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
      this._refreshLobbyChapters();

      const me = this.game.players[this.level.playerPid];
      me.traits = [{ id: "primitive_spine", name: "原始脊椎", desc: "由脊索进化升级而来，将继承至下一地质年代。" }];
      this._addLog("🏆 寒武纪通关！进化特征【脊索】正式升级为【原始脊椎】！", "heal");
      this._pushState(false);
      safeSound("win");

      const deathNote = this.ledger.cambrian_predator_symbiosis_death
        ? "哪怕你曾天真地主动游到顶级捕食者嘴边谈互利共生，"
        : (this.ledger.cambrian_turbidity_deaths.includes("D")
          ? "你甚至在海底浊流里一度试图把泥沙当成自助餐，"
          : (this.ledger.cambrian_fell_for_competition_trap ? "尽管开局曾中过种间竞争的陷阱，" : ""));

      this._showVictoryStory({
        scene: "victory",
        from: NOTOCHORD_ICON,
        to: SPINE_ICON,
        log: `历经 ${this.ledger.cambrian_attempts} 次自然选择试错，${deathNote}那条 3 厘米的小鱼终于带着【原始脊椎】游向奥陶纪的晨光。`
      });
    },

    _showVictoryStory({ scene, from, to, log }) {
      const v = this.level.copy.victory;
      const upgrade = `<div class="sc-story-extra sc-trait-unlock-card sc-story-upgrade">
        <span>${from}${escapeHtml(v.upgradeFrom)}</span><span aria-hidden="true">→</span>
        <span>${to}${escapeHtml(v.upgradeTo)}</span>
      </div>`;
      const pages = [
        ...storyPages({ ...v, scene }),
        ...storyPages({ kicker: v.kicker, title: `获得进化特征 · ${v.upgradeTo}`, body: v.upgradeNote, scene, extra: upgrade }),
        ...storyPages({ kicker: "古生物科普", title: v.scienceTitle, body: v.scienceBody, scene }),
        ...storyPages({ kicker: v.kicker, title: "演化日志", body: `${v.survivalLesson}\n\n${log}`, scene })
      ];
      this._showStoryPages({
        pages,
        actions: [
          { id: "sc-win-replay", label: `重温${this.level.era}`, run: () => this.restartLevel(false) },
          { id: "sc-win-exit", label: "返回大厅", primary: true, run: () => this.exit() }
        ]
      });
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
        const status = chapter.readArchive(this.ledger).cleared ? "已通关" : "试玩";
        item.innerHTML = `
          <button type="button" class="sc-lobby-chapter" id="btn-start-${chapter.id}-story">
            <span class="sc-lobby-chapter-copy"><strong>${escapeHtml(chapter.level.chapterName)}</strong><small>${escapeHtml(chapter.level.chapterSubtitle)}</small></span>
            <span class="sc-lobby-chapter-status">${status} <span aria-hidden="true">→</span></span>
          </button>`;
        item.firstElementChild.addEventListener("click", () => {
          safeSound("click");
          chapter.start(this);
        });
        return item;
      }));
      const opening = document.getElementById("btn-start-cambrian-story");
      const warmOpening = () => warmArt(art.birth);
      opening?.addEventListener("pointerenter", warmOpening, { once: true });
      opening?.addEventListener("focus", warmOpening, { once: true });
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
      const { attempts, cleared, collected, totalChoices, choiceTitle, choiceCountLabel, emptyChoices, notes, noteTitle, note, traits, traitHint } = chapter.readArchive(this.ledger);
      const archiveNotes = Array.isArray(notes) ? notes : (noteTitle ? [{ title: noteTitle, text: note }] : []);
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

      const discoveries = collected.length
        ? collected.map(choice => `
          <li class="sc-collection-specimen">
            <span class="sc-collection-choice-key">${escapeHtml(choice.key)}</span>
            <div><h4>${escapeHtml(choice.label)}</h4><p>${escapeHtml(choice.deathTitle)}</p></div>
          </li>`).join("")
        : `<li class="sc-collection-empty">${escapeHtml(emptyChoices)}</li>`;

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
            <h4>${escapeHtml(choiceTitle)}</h4>
            <ol class="sc-collection-specimens">${discoveries}</ol>
            ${archiveNotes.map(item => `<p class="sc-collection-trap"><strong>${escapeHtml(item.title)}</strong><span>${escapeHtml(item.text)}</span></p>`).join("")}
            <div class="sc-collection-traits">
              <h4>继承的进化特征</h4>
              ${traits.length
                ? traits.map(trait => `<span class="sc-card-trait-pill">${TRAIT_ICONS[trait] || ""}${escapeHtml(trait)}</span>`).join(" ")
                : `<p>${escapeHtml(traitHint)}</p>`}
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
        btn.textContent = "单机游玩";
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

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => StoryCampaign.install());
  } else {
    StoryCampaign.install();
  }
})(window);
