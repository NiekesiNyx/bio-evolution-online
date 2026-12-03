// ============================================================================
// 《竞生岛》单机剧情战役 第四关：泥盆纪大逃杀 状态机模块（2.0 演化博弈版）
// 路径：public/expansions/story-campaign/devonian-engine.js
// ============================================================================

(function (global) {
  "use strict";

  const Shared = global.StoryCampaignShared;
  const StoryCampaign = global.StoryCampaign;
  const devonian = global.DEVONIAN_LEVEL_4;
  if (!Shared || !StoryCampaign || !devonian) return;

  const {
    AI_CARNIVORE_MS,
    AI_PARASITE_RESULT_MS,
    saveLedger,
    getChapterLedger,
    copyRunState,
    clampHp,
    safeSound,
    SPINE_ICON,
    FIN_ICON,
    warmArt,
    buildSceneHtml,
    buildScienceBoxHtml,
    buildChoiceOptionHtml
  } = Shared;

  const CHAPTER_ID = "devonian";
  const devArt = devonian.art || {};

  // 本关新增进化特征多色 SVG 图标（viewBox="0 0 36 22"）
  const KIDNEY_ICON = `
    <svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true">
      <path d="M13 4c-5 0-8 4-7 9 1 4 5 6 8 4 2-1 2-4 1-6-1-2 1-4 0-6-1-1-1-1-2-1z" fill="#3a2926" stroke="#f2b880" stroke-width="1.3"/>
      <path d="M23 4c5 0 8 4 7 9-1 4-5 6-8 4-2-1-2-4-1-6 1-2-1-4 0-6 1-1 1-1 2-1z" fill="#3a2926" stroke="#f2b880" stroke-width="1.3"/>
      <path d="M18 11v8" stroke="#7dd3fc" stroke-width="1.3" stroke-linecap="round"/>
    </svg>`;

  const CIRCULATION_ICON = `
    <svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true">
      <path d="M18 19s-8-4.8-9.5-9.8C7.6 6.2 9.8 3.5 13 3.5c2.1 0 3.8 1.2 5 3 1.2-1.8 2.9-3 5-3 3.2 0 5.4 2.7 4.5 5.7C26 14.2 18 19 18 19z" fill="#7f1d1d" stroke="#fca5a5" stroke-width="1.3"/>
      <path d="M8 11h5l2-3 3 6 2-3h8" fill="none" stroke="#fde68a" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;

  const DEV_LUNG_ICON = `
    <svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true">
      <path d="M18 3v6M18 9l-5 2M18 9l5 2" stroke="#bae6fd" stroke-width="1.4" stroke-linecap="round"/>
      <path d="M13 8c-4.5 0-7 3.5-7 7.5 0 2.5 2 4 4.5 4 2.8 0 4.5-2 4.5-5V10c0-1.2-.8-2-2-2z" fill="#0c4a6e" stroke="#7dd3fc" stroke-width="1.2"/>
      <path d="M23 8c4.5 0 7 3.5 7 7.5 0 2.5-2 4-4.5 4-2.8 0-4.5-2-4.5-5V10c0-1.2.8-2 2-2z" fill="#0c4a6e" stroke="#7dd3fc" stroke-width="1.2"/>
    </svg>`;

  const HB_ICON = `
    <svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true">
      <circle cx="12" cy="11" r="5.5" fill="#991b1b" stroke="#fda4af" stroke-width="1.2"/>
      <circle cx="24" cy="11" r="5.5" fill="#991b1b" stroke="#fda4af" stroke-width="1.2"/>
      <circle cx="12" cy="11" r="2.2" fill="#450a0a"/>
      <circle cx="24" cy="11" r="2.2" fill="#450a0a"/>
      <path d="M17.5 11h1" stroke="#fde68a" stroke-width="1.6" stroke-linecap="round"/>
    </svg>`;

  const DENSE_GILLS_ICON = `
    <svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true">
      <path d="M8 5c3 4 3 8 0 12M14 4c3 5 3 9 0 14M20 4c3 5 3 9 0 14M26 5c3 4 3 8 0 12" fill="none" stroke="#fb7185" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M6 11h24" stroke="#7dd3fc" stroke-width="1" stroke-dasharray="2 2"/>
    </svg>`;

  const LIMBS_ICON = `
    <svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true">
      <path d="M5 10c6-2 13-2 20 0" fill="none" stroke="#e5c787" stroke-width="2.1" stroke-linecap="round"/>
      <path d="M12 10l-3 7m0 0l-3 2m3-2l1 3m-1-3l3 2" fill="none" stroke="#f5d996" stroke-width="1.4" stroke-linecap="round"/>
      <path d="M23 10l3 7m0 0l-2 2m2-2l1 3m-1-3l3 1" fill="none" stroke="#f5d996" stroke-width="1.4" stroke-linecap="round"/>
    </svg>`;

  const POWER_TAIL_ICON = `
    <svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true">
      <path d="M4 11c6-2 12-2 17 0l9-7c-1.5 5-1.5 9 0 14l-9-7c-5 2-11 2-17 0z" fill="#0f766e" stroke="#99f6e4" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M7 11h13" stroke="#fde68a" stroke-width="1.2" stroke-linecap="round"/>
    </svg>`;

  const LANDING_ICON = `
    <svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true">
      <path d="M2 16c6-2 10 1 16-2 6-3 10-3 16-2v8H2z" fill="#2c3a27" stroke="#c8d88a" stroke-width="1.1"/>
      <path d="M16 12l3-6 4 2m-4-2l-4 3" fill="none" stroke="#fde68a" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="24" cy="7" r="2.2" fill="#fde68a"/>
    </svg>`;

  // 泥盆纪角色介绍专属进化特征
  const DEV_CALLOUT_TRAITS = {
    "泥盆纪寄生吸虫": ["体表吸盘", "钩刺附着"],
    "邓氏鱼": ["厚重盾甲", "铡刀颌板"],
    "真掌鳍鱼": ["硬骨鱼蓝图", "肉质偶鳍"],
    "棱菊石": ["螺旋气室壳", "喷水推进"],
    "沟鳞鱼": ["箱形骨甲", "底栖滤食"],
    "镜眼三叶虫": ["晶体复眼", "蜷球防御"],
    "海洋浮游微藻": ["光合固碳", "表层漂浮"],
    "海洋绿藻": ["叶状体", "光合固碳"],
    "早期海岸蕨类": ["早期维管束", "孢子繁殖"],
    "裂口鲨": ["软骨骨架", "高速巡航"],
    "淡水寄生甲壳类": ["特化螯足", "体表吸血"],
    "河口棘鱼": ["鳍前硬棘", "咸淡广盐"],
    "古无齿蚌": ["双壳钙甲", "淤泥滤食"],
    "淡水叶肢介": ["双瓣甲壳", "耐旱休眠卵"],
    "淡水丝状绿藻": ["丝状藻体", "光合固碳"],
    "工蕨": ["无叶直立茎", "侧生孢子囊"],
    "古羊齿": ["次生木质部", "深扎根系"],
    "海纳鱼": ["巨型肉鳍", "宽阔咬颌"],
    "肺马陆": ["气管气孔", "多节步足"],
    "泥盆纪原始蝎子": ["几丁质外骨", "书肺雏形"]
  };

  const CP_ORDER = ["cp_choice1", "cp_choice2", "cp_choice3", "cp_choice4"];
  const CP_LABELS = {
    cp_choice1: "回到第 1 次抉择（生境迁徙）",
    cp_choice2: "回到第 2 次抉择（水体与渗透压适应）",
    cp_choice3: "回到第 3 次抉择（氧气利用革新）",
    cp_choice4: "回到第 4 次抉择（寻找食物出路）"
  };

  function isPlant(p) {
    return global.GameIds ? global.GameIds.isPlant(p) : p?.role === "植物";
  }
  function isHerbivore(p) {
    return global.GameIds ? global.GameIds.isHerbivore(p) : p?.role === "食草动物";
  }
  function isAnimal(p) {
    return global.GameIds ? global.GameIds.isAnimal(p) : (p?.role === "食肉动物" || p?.role === "食草动物");
  }

  function applyHpDelta(p, delta) {
    if (!p || !p.alive) return;
    if (p.isInfiniteHp) return;
    if (isPlant(p) && p.hp > 6) {
      p.hp = Math.max(0, Math.round((p.hp + delta) * 10) / 10);
      return;
    }
    p.hp = clampHp(p.hp + delta);
  }

  function cloneSpecIntoSlot(slotPlayer, spec) {
    slotPlayer.name = spec.name;
    slotPlayer.species = spec.species;
    slotPlayer.emoji = spec.emoji || slotPlayer.emoji;
    slotPlayer.role = spec.role || slotPlayer.role;
    slotPlayer.roleId = spec.roleId || slotPlayer.roleId;
    slotPlayer.taxonomicGroup = spec.taxonomicGroup || slotPlayer.taxonomicGroup;
    slotPlayer.hp = spec.hp;
    slotPlayer.maxHp = spec.maxHp || slotPlayer.maxHp || 6;
    slotPlayer.isInfiniteHp = Boolean(spec.isInfiniteHp);
    slotPlayer.alive = true;
    slotPlayer.deathRound = null;
    slotPlayer.talent = spec.talent || "";
    slotPlayer.attributes = spec.attributes ? [...spec.attributes] : [...(slotPlayer.attributes || [])];
    slotPlayer.fedThisRound = false;
    slotPlayer.roundsSinceFed = 0;
    slotPlayer.facultativePartnerId = null;
    slotPlayer.obligatePartnerId = null;
    slotPlayer.selfCleanImmuneRound = -1;
    slotPlayer.migrateImmuneUntilRound = -1;
    if (spec.finalHostId !== undefined) slotPlayer.finalHostId = spec.finalHostId;
  }

  function recordDevNote(engine, noteKey) {
    const ch = getChapterLedger(engine.ledger, CHAPTER_ID);
    if (!ch.notes.includes(noteKey)) {
      ch.notes.push(noteKey);
      saveLedger(engine.ledger);
    }
  }

  function recordDevChoice(engine, choiceKey) {
    const ch = getChapterLedger(engine.ledger, CHAPTER_ID);
    if (!ch.choices.includes(choiceKey)) {
      ch.choices.push(choiceKey);
      saveLedger(engine.ledger);
    }
  }

  function setDevBodyTone(toneClass) {
    if (typeof document === "undefined" || !document.body) return;
    ["sc-dev-deep", "sc-dev-anoxia", "sc-dev-estuary", "sc-dev-landing"].forEach(cls => {
      document.body.classList.remove(cls);
    });
    if (toneClass) document.body.classList.add(toneClass);
  }

  function clearDevFxOverlays() {
    if (typeof document === "undefined" || !document.querySelectorAll) return;
    document.querySelectorAll(".sc-dev-fx-overlay, .sc-oil-fx-layer.sc-dev-oil-fx").forEach(el => el.remove());
  }

  function showChoiceModal(engine, cfg, sceneKey) {
    return new Promise(resolve => {
      safeSound("event");
      engine._showCinemaHtml(`
        <div class="sc-cinema-stage">
          ${buildSceneHtml(sceneKey)}
          <div class="sc-cinema-body">
            <div class="text-[11px] tracking-[0.14em] uppercase text-amber-300">${escapeHtml(cfg.kicker)}</div>
            <h2 class="text-lg sm:text-xl text-[#fff5dd] font-serif-title mt-1">${escapeHtml(cfg.title)}</h2>
            <p class="mt-2 text-xs sm:text-sm text-[#e6f0ed] leading-relaxed whitespace-pre-line">${escapeHtml(cfg.body)}</p>
            <div class="mt-3 grid grid-cols-1 gap-2">
              ${cfg.options.map(opt => buildChoiceOptionHtml(opt, "data-dev-choice")).join("")}
            </div>
          </div>
        </div>
      `);
      document.querySelectorAll("[data-dev-choice]").forEach(btn => {
        btn.onclick = () => {
          safeSound("click");
          engine._hideCinema();
          const key = btn.dataset.devChoice;
          const picked = cfg.options.find(o => o.key === key || o.choiceKey === key || o.id === key) || cfg.options[0];
          resolve(picked);
        };
      });
    });
  }

  function saveDevCheckpoint(engine, key, roundNum, label) {
    if (!engine.checkpoints) engine.checkpoints = {};
    engine.checkpoints[key] = {
      key,
      roundNum,
      label,
      game: JSON.parse(JSON.stringify(engine.game)),
      runState: copyRunState(engine.runState),
      bodyTone: (typeof document !== "undefined" && document.body)
        ? (["sc-dev-deep", "sc-dev-anoxia", "sc-dev-estuary", "sc-dev-landing"].find(c => document.body.classList.contains(c)) || "")
        : ""
    };
  }

  function pruneLaterCheckpoints(engine, key) {
    if (!engine.checkpoints) return;
    const idx = CP_ORDER.indexOf(key);
    if (idx < 0) return;
    for (let i = idx + 1; i < CP_ORDER.length; i++) {
      delete engine.checkpoints[CP_ORDER[i]];
    }
  }

  function resumeDevCheckpoint(engine, key) {
    const cp = engine.checkpoints && engine.checkpoints[key];
    if (!cp) return;
    engine._clearTimers();
    if (global.Sound && global.Sound.currentTrackKey !== "devonian") {
      global.Sound.setBgmTrack("devonian", { fromGesture: true });
    }
    clearDevFxOverlays();
    pruneLaterCheckpoints(engine, key);
    engine.game = JSON.parse(JSON.stringify(cp.game));
    engine.runState = copyRunState(cp.runState);
    setDevBodyTone(cp.bodyTone || "");
    engine._addLog(`⏪ 已回溯至检查点：${cp.label}，可重新做出抉择！`, "round");
    engine._pushState(true);
    if (key === "cp_choice1") {
      engine._devRunChoice1(cp.roundNum);
    } else if (key === "cp_choice2") {
      engine._devRunChoice2(cp.roundNum);
    } else if (key === "cp_choice3") {
      engine._devRunChoice3(cp.roundNum);
    } else if (key === "cp_choice4") {
      engine._devRunChoice4(cp.roundNum);
    } else {
      engine._runDevonianRound(cp.roundNum);
    }
  }

  Object.assign(StoryCampaign, {
    // 统计本局错选数量，用于平衡多错叠加衰减与演化奇迹结算
    _devCountWrongs() {
      const rs = this.runState || {};
      let n = 0;
      if (rs.devBranch === "shallows") n += 1;
      if (rs.devOsmoregChoice === "circulation") n += 1;
      if (rs.devO2Choice === "hemoglobin") n += 1;
      if (rs.devFoodChoice === "tail_speed") n += 1;
      return n;
    },

    // 根据核心偏离特征将全部 15 种非正史通关归类到 6 种演化奇迹
    _resolveDevonianMiracle() {
      const rs = this.runState || {};
      const w1 = rs.devBranch === "shallows";
      const w2 = rs.devOsmoregChoice === "circulation";
      const w3 = rs.devO2Choice === "hemoglobin";
      const w4 = rs.devFoodChoice === "tail_speed";
      const count = (w1 ? 1 : 0) + (w2 ? 1 : 0) + (w3 ? 1 : 0) + (w4 ? 1 : 0);
      if (count === 0) return null;

      const byId = (id) => (devonian.miracles || []).find(m => m.id === id) || (devonian.miracles || [])[0];
      if (count === 1) {
        if (w1) return byId("miracle_recifosteus");
        if (w2) return byId("miracle_osmopleura");
        if (w3) return byId("miracle_haemosteus");
        return byId("miracle_saltocauda");
      }
      if (count === 2 && (w1 || (w2 && w3))) {
        return byId("miracle_thalassodromus");
      }
      return byId("miracle_devonioparadoxus");
    },

    // 全屏动画 1：近海浅滩外缘邓氏鱼游弋突袭
    async _playDevOffboardDunkStrike(dmg = 1) {
      if (typeof document === "undefined" || !document.body || !document.createElement) return;
      safeSound("event");
      clearDevFxOverlays();
      const el = document.createElement("div");
      el.className = "sc-dev-fx-overlay sc-dev-dunk-raid";
      el.innerHTML = `
        <div class="sc-dev-dunk-card">
          <img src="${devArt.dunkleosteus}" alt="邓氏鱼巡弋浅滩外缘" />
          <div class="sc-dev-dunk-caption">
            <div class="text-[11px] tracking-[0.14em] uppercase text-amber-300">浅滩外缘袭扰 邓氏鱼巡弋而过</div>
            <div class="text-sm sm:text-base mt-1 text-[#fff4d4] font-serif-title">巨型骨质颌板从礁盘外缘骤然掠过（-${dmg} 血）！</div>
          </div>
        </div>
      `;
      document.body.appendChild(el);
      await this._sleep(1900);
      el.remove();
    },

    // 全屏油画动画 1B：邓氏鱼首次霸主压境
    async _playDevDunkRevealFx() {
      if (typeof document === "undefined" || !document.body || !document.createElement) return;
      safeSound("event");
      this._shakeBoard();
      clearDevFxOverlays();
      const imgUrl = devArt.dunkleosteus || "/expansions/story-campaign/scene-dev-dunkleosteus.webp?v=2";
      const fx = document.createElement("div");
      fx.className = "sc-oil-fx-layer sc-dev-oil-fx sc-dev-oil-dunk";
      fx.setAttribute("aria-hidden", "true");
      fx.innerHTML = `
        <div class="sc-oil-fx-backdrop"></div>
        <div class="sc-oil-fx-frame">
          <img class="sc-oil-fx-img sc-oil-fx-zoom-impact" src="${imgUrl}" alt="" decoding="async">
          <div class="sc-oil-fx-glint sc-oil-fx-glint-crimson"></div>
          <div class="sc-oil-fx-vignette"></div>
        </div>
        <div class="sc-oil-fx-plaque">
          <div class="sc-oil-fx-kicker">APEX PREDATOR INTRAGUILD PREDATION</div>
          <div class="sc-oil-fx-title">邓氏鱼压境 海洋霸主现身</div>
          <div class="sc-oil-fx-sub">体长数米的泥盆纪重甲巨兽从暗流中猛然压下</div>
        </div>
      `;
      (document.getElementById("landscape-shell") || document.body).appendChild(fx);
      await this._sleep(2200);
      fx.remove();
    },

    // 全屏油画动画 2：凯尔瓦塞海洋富营养化缺氧黑潮
    async _playDevAnoxiaWaveFx() {
      if (typeof document === "undefined" || !document.body || !document.createElement) return;
      safeSound("event");
      this._shakeBoard();
      clearDevFxOverlays();
      const imgUrl = devArt.kellwasserFx || devArt.anoxia;
      const fx = document.createElement("div");
      fx.className = "sc-oil-fx-layer sc-dev-oil-fx sc-dev-oil-anoxia";
      fx.setAttribute("aria-hidden", "true");
      fx.innerHTML = `
        <div class="sc-oil-fx-backdrop"></div>
        <div class="sc-oil-fx-frame">
          <img class="sc-oil-fx-img sc-oil-fx-zoom-glide" src="${imgUrl}" alt="" decoding="async">
          <div class="sc-oil-fx-glint sc-oil-fx-glint-anoxia"></div>
          <div class="sc-oil-fx-vignette"></div>
        </div>
        <div class="sc-oil-fx-plaque">
          <div class="sc-oil-fx-kicker">DEVONIAN MASS EXTINCTION ACT I</div>
          <div class="sc-oil-fx-title">凯尔瓦塞缺氧黑潮</div>
          <div class="sc-oil-fx-sub">藻华腐烂抽干溶解氧 海洋与河口同步滑向窒息边缘</div>
        </div>
      `;
      (document.getElementById("landscape-shell") || document.body).appendChild(fx);
      await this._sleep(2500);
      fx.remove();
    },

    // 全屏油画动画 2B：破水而出 第一口大气空气（原始肺觉醒）
    async _playDevFirstBreathFx() {
      if (typeof document === "undefined" || !document.body || !document.createElement) return;
      safeSound("heal");
      clearDevFxOverlays();
      const imgUrl = devArt.firstBreathFx || devArt.estuary;
      const fx = document.createElement("div");
      fx.className = "sc-oil-fx-layer sc-dev-oil-fx sc-dev-oil-breath";
      fx.setAttribute("aria-hidden", "true");
      fx.innerHTML = `
        <div class="sc-oil-fx-backdrop"></div>
        <div class="sc-oil-fx-frame">
          <img class="sc-oil-fx-img sc-oil-fx-zoom-glide" src="${imgUrl}" alt="" decoding="async">
          <div class="sc-oil-fx-glint sc-oil-fx-glint-aqua"></div>
          <div class="sc-oil-fx-vignette"></div>
        </div>
        <div class="sc-oil-fx-plaque">
          <div class="sc-oil-fx-kicker">EVOLUTIONARY BREAKTHROUGH PRIMITIVE LUNGS</div>
          <div class="sc-oil-fx-title">破水而出 第一口大气空气</div>
          <div class="sc-oil-fx-sub">鱼鳔血管化特化为原始肺 从此不再受水体缺氧束缚</div>
        </div>
      `;
      (document.getElementById("landscape-shell") || document.body).appendChild(fx);
      await this._sleep(2350);
      fx.remove();
    },

    // 全屏油画动画 3：汉根贝格事件（全球冰川海退油画过场）
    async _playDevHangenbergSlowFx() {
      if (typeof document === "undefined" || !document.body || !document.createElement) return;
      safeSound("event");
      this._shakeBoard();
      clearDevFxOverlays();
      const imgUrl = devArt.hangenbergFx || devArt.anoxia;
      const fx = document.createElement("div");
      fx.className = "sc-oil-fx-layer sc-dev-oil-fx sc-dev-oil-hangenberg";
      fx.setAttribute("aria-hidden", "true");
      fx.innerHTML = `
        <div class="sc-oil-fx-backdrop"></div>
        <div class="sc-oil-fx-frame">
          <img class="sc-oil-fx-img sc-oil-fx-zoom-impact" src="${imgUrl}" alt="" decoding="async">
          <div class="sc-oil-fx-glint sc-oil-fx-glint-ice"></div>
          <div class="sc-oil-fx-vignette"></div>
        </div>
        <div class="sc-oil-fx-plaque">
          <div class="sc-oil-fx-kicker">END-DEVONIAN CATACLYSM 359 Ma</div>
          <div class="sc-oil-fx-title">汉根贝格事件 全球海平面骤降</div>
          <div class="sc-oil-fx-sub">南半球冰川锁住海量海水 浅水河道与礁盘剧烈退水</div>
        </div>
      `;
      (document.getElementById("landscape-shell") || document.body).appendChild(fx);
      await this._sleep(2800);
      fx.remove();
    },

    // 全屏油画动画 4：正史终局登陆演出
    async _playDevLandingEpicFx() {
      if (typeof document === "undefined" || !document.body || !document.createElement) return;
      safeSound("win");
      clearDevFxOverlays();
      const imgUrl = devArt.landingFx || devArt.landing;
      const fx = document.createElement("div");
      fx.className = "sc-oil-fx-layer sc-dev-oil-fx sc-dev-oil-landing";
      fx.setAttribute("aria-hidden", "true");
      fx.innerHTML = `
        <div class="sc-oil-fx-backdrop"></div>
        <div class="sc-oil-fx-frame">
          <img class="sc-oil-fx-img sc-oil-fx-zoom-glide" src="${imgUrl}" alt="" decoding="async">
          <div class="sc-oil-fx-glint sc-oil-fx-glint-dawn"></div>
          <div class="sc-oil-fx-vignette"></div>
        </div>
        <div class="sc-oil-fx-plaque sc-dev-oil-landing-plaque">
          <div class="sc-oil-fx-kicker">HISTORIC CROSSING 359 Ma</div>
          <div class="sc-oil-fx-title">告别四亿年海洋，脊椎动物迈出第一步</div>
          <div class="sc-dev-oil-landing-badges">
            <span class="sc-dev-purge-pill">【侧线】 退场</span>
            <span class="sc-dev-purge-pill">【灵活偶鳍】 退场</span>
            <span class="sc-dev-purge-pill">【鱼鳔】 退场</span>
            <span class="sc-dev-landing-badge">${LANDING_ICON}<span>【原始脊椎】→【脊椎】 解锁【登陆】</span></span>
          </div>
        </div>
      `;
      (document.getElementById("landscape-shell") || document.body).appendChild(fx);
      await this._sleep(3300);
      fx.remove();
    },

    // 单页剧情 + 可折叠科普卡片弹窗
    _showDevScienceModal(cfg) {
      return new Promise(resolve => {
        safeSound("click");
        const scienceHtml = cfg.scienceBody
          ? buildScienceBoxHtml(cfg.scienceTitle || "生物学背景", cfg.scienceBody, false)
          : "";
        this._showCinemaHtml(`
          <div class="sc-cinema-stage">
            ${buildSceneHtml(cfg.scene || "dev_estuary")}
            <div class="sc-cinema-body">
              <div class="text-[11px] tracking-[0.14em] uppercase text-amber-300">${escapeHtml(cfg.kicker || "")}</div>
              <h2 class="text-lg sm:text-xl text-[#fff5dd] font-serif-title mt-1">${escapeHtml(cfg.title || "")}</h2>
              <p class="mt-2 text-xs sm:text-sm text-[#e6f0ed] leading-relaxed whitespace-pre-line">${escapeHtml(cfg.body || "")}</p>
              ${scienceHtml}
            </div>
            <div class="sc-cinema-footer flex items-center justify-end">
              <button type="button" id="sc-dev-sci-ok" class="sc-lobby-btn-primary px-5 py-2 rounded-xl text-sm">${escapeHtml(cfg.btnText || "继续")}</button>
            </div>
          </div>
        `);
        const okBtn = document.getElementById("sc-dev-sci-ok");
        if (okBtn) {
          okBtn.onclick = () => {
            safeSound("click");
            this._hideCinema();
            resolve();
          };
        } else {
          resolve();
        }
      });
    },

    // 海纳鱼尝试捕食陆生动物失败动画
    async _playDevHyneriaFailFx(preyName) {
      if (typeof document === "undefined" || !document.body || !document.createElement) return;
      safeSound("event");
      clearDevFxOverlays();
      const el = document.createElement("div");
      el.className = "sc-dev-fx-overlay sc-dev-dunk-raid";
      el.innerHTML = `
        <div class="sc-dev-fx-banner">
          <div class="text-[11px] tracking-[0.16em] uppercase text-amber-300">捕食失败 浅泥搁浅</div>
          <div class="text-lg sm:text-xl mt-1 text-[#fff4d4] font-serif-title">海纳鱼扑向 ${escapeHtml(preyName)}，却被浅泥死死拦住！</div>
          <div class="text-xs text-rose-200 mt-1.5">它沉重的身躯无法爬上泥岸——海纳鱼已经失去了所有食物来源！</div>
        </div>
      `;
      document.body.appendChild(el);
      await this._sleep(1800);
      el.remove();
    },

    _devKillPlayer(target) {
      if (!target || !target.alive) return;
      target.alive = false;
      target.hp = 0;
      target.deathRound = this.game.roundNum;
      for (const other of this.game.players) {
        if (other.alive && other.role === target.role && other.pid !== target.pid) {
          const hadCompete = (other.competedWith || []).includes(target.pid);
          const gain = hadCompete ? 2 : 1;
          applyHpDelta(other, gain);
          this._addLog(`✨ 触发竞争释放：${target.name} 出局，同阵营 ${other.name} 血量 +${gain}（→ ${fmtHp(other.hp)}）`, "heal");
        }
      }
    },

    _resolveDevFailureKey(fallbackReasonKey = "freePlay") {
      const rs = this.runState || {};
      const cause = rs.devLastDamageCause || "";
      if (cause === "dunkleosteus") return "dunkleosteusDeath";
      if (cause === "shallows_raid") return "shallowsCollapse";
      if (cause === "osmotic") return "wrongOsmoregCirculation";
      if (cause === "hypoxia") return "wrongO2Hemoglobin";
      if (cause === "mud_strand") return "wrongFoodTail";
      if (cause === "parasite") return "parasiteDrainedDev";
      if (cause === "hyneria_compete") return "hyneriaShowdownKO";
      if (cause === "rival_compete") return "rivalDuelKO";
      if (cause === "starvation") return "starvation";
      if (cause === "collapse") return "collapseDeath";
      if (fallbackReasonKey && fallbackReasonKey !== "freePlay") return fallbackReasonKey;
      // 根据当前最核心偏离特征兜底，避免笼统落入 freePlay
      if (rs.devOnShore && rs.devFoodChoice === "tail_speed") return "wrongFoodTail";
      if (rs.devO2Choice === "hemoglobin") return "wrongO2Hemoglobin";
      if (rs.devOsmoregChoice === "circulation") return "wrongOsmoregCirculation";
      if (rs.devBranch === "shallows") return "shallowsCollapse";
      return "freePlay";
    },

    _devFail(reasonKey, noteKey = null, choiceRecordKey = null, choiceLevel = null, exactCpOverride = null) {
      if (noteKey) recordDevNote(this, noteKey);
      if (choiceRecordKey) recordDevChoice(this, choiceRecordKey);
      this.game.myPrompt = null;
      const reason = devonian.copy.deathReasons[reasonKey] || devonian.copy.deathReasons.freePlay;
      const lvl = choiceLevel != null ? choiceLevel : (this.runState.devMaxChoiceLevel || 0);
      this._showFailureScreen(reason, {
        devFailureKey: reasonKey,
        devChoiceLevel: lvl,
        devExactCp: exactCpOverride
      });
    },

    _devCheckPlayerDead(fallbackReasonKey = "freePlay") {
      const me = this.game.players[devonian.playerPid];
      if (!me || me.alive) return false;
      const rk = this._resolveDevFailureKey(fallbackReasonKey);
      this._devFail(rk, rk);
      return true;
    },

    async _devDunkleosteusHuntPlayer(undefendable = false, isAmbushStrike = false) {
      const dunk = this.game.players[1];
      const me = this.game.players[devonian.playerPid];
      if (!dunk || !dunk.alive || !me || !me.alive) return;

      if (isAmbushStrike) {
        this._emitPredation(dunk.pid, me.pid, "潜行伏击 -3", "attack");
        this.runState.devLastDamageCause = "dunkleosteus";
        applyHpDelta(me, -3);
        applyHpDelta(dunk, 2);
        this._markFed(dunk);
        this._addLog(`🥷 邓氏鱼从暗流中暴起发动潜行伏击！无视防御重创了你（你 -3 → ${fmtHp(me.hp)}，邓氏鱼 +2 → ${fmtHp(dunk.hp)}）！`, "danger");
        this._shakeBoard();
        if (me.hp <= 0) this._devKillPlayer(me);
        this._pushState(false);
        await this._sleep(800);
        return;
      }

      this._emitPredation(dunk.pid, me.pid, undefendable ? "不可防御捕食" : "捕食", "attack");
      this._addLog(`🦈 邓氏鱼直接对你发动了${undefendable ? "不可防御的" : ""}捕食！`, "danger");
      this._pushState(false);

      if (undefendable) {
        const dmg = 1;
        this.runState.devLastDamageCause = "dunkleosteus";
        applyHpDelta(me, -dmg);
        applyHpDelta(dunk, 1);
        this._markFed(dunk);
        this._addLog(`💥 邓氏鱼的骨质颌板重重咬中了你（你 -${dmg} → ${fmtHp(me.hp)}，邓氏鱼 +1 → ${fmtHp(dunk.hp)}）！`, "danger");
        this._shakeBoard();
        if (me.hp <= 0) this._devKillPlayer(me);
        this._pushState(false);
        await this._sleep(700);
      } else {
        const reaction = await this._waitPrompt({
          pid: me.pid,
          kind: "modal",
          icon: "⚔️",
          title: `真掌鳍鱼 遭到 邓氏鱼 捕食！`,
          desc: `当前血量：${fmtHp(me.hp)}（基础伤害 1）\n请选择你的被动响应：`,
          options: [
            { label: "🛡️ 防御 (25%免伤/50%-1/25%-2)", value: "defend", primary: true },
            { label: "💥 绝地反击 (自身-2,对方血量不变)", value: "counter", danger: true },
            { label: "不操作 (承受基础伤害)", value: "none" }
          ]
        });
        this.game.myPrompt = null;
        if (!this.active) return;

        if (reaction === "defend") {
          const isR1Dunk = this.game.roundNum === 1;
          const r = Math.random();
          if (!isR1Dunk && r < 0.25) {
            this._emitAction(me.pid, dunk.pid, "defense", "shield", "防御大成功！", "defense");
            this._addLog(`🛡️ 你触发防御大成功！免受伤害且邓氏鱼本回合捕食失败！`, "heal");
          } else {
            const dmg = isR1Dunk ? (r < 0.80 ? 1 : 2) : (r < 0.75 ? 1 : 2);
            this.runState.devLastDamageCause = "dunkleosteus";
            applyHpDelta(me, -dmg);
            applyHpDelta(dunk, 1);
            this._markFed(dunk);
            this._addLog(`🛡️ 你发动防御但仍受骨质颌板冲击（你 -${dmg} → ${fmtHp(me.hp)}，邓氏鱼 +1 → ${fmtHp(dunk.hp)}）。`, "danger");
            this._shakeBoard();
            if (me.hp <= 0) this._devKillPlayer(me);
          }
        } else if (reaction === "counter") {
          this.runState.devLastDamageCause = "dunkleosteus";
          applyHpDelta(me, -2);
          this._emitAction(me.pid, dunk.pid, "attack", "sword", "💥 绝地反击！", "desperate_counter");
          this._addLog(`💥 你发动绝地反击！自身 -2 → ${fmtHp(me.hp)}，阻断了邓氏鱼回血！`, "danger");
          this._shakeBoard();
          if (me.hp <= 0) this._devKillPlayer(me);
        } else {
          this.runState.devLastDamageCause = "dunkleosteus";
          applyHpDelta(me, -1);
          applyHpDelta(dunk, 1);
          this._markFed(dunk);
          this._addLog(`💥 你未作规避，承受了邓氏鱼的捕食（你 -1 → ${fmtHp(me.hp)}，邓氏鱼 +1 → ${fmtHp(dunk.hp)}）。`, "danger");
          this._shakeBoard();
          if (me.hp <= 0) this._devKillPlayer(me);
        }
        this._pushState(false);
        await this._sleep(600);
      }

      if (!this.runState.devDunkRevealed && me.alive) {
        this.runState.devDunkRevealed = true;
        dunk.talent = devonian.roster[1].revealedTalent;
        this._pushState(false);
        await this._playDevDunkRevealFx();
        if (!this.active) return;
        await this._showNarrativeModal(devonian.copy.dunkleosteusReveal);
      }
    },

    async _devRunChoice1(roundNum) {
      this.runState.devMaxChoiceLevel = Math.max(this.runState.devMaxChoiceLevel || 0, 1);
      saveDevCheckpoint(this, "cp_choice1", roundNum, "第 1 次抉择：生境迁徙前");
      const picked = await showChoiceModal(this, devonian.choices.migration, "dev_dunkleosteus");
      if (!this.active) return;

      if (picked.role === "egg") {
        this._devFail("ventEgg", "ventEgg", picked.id, 1, "cp_choice1");
        return;
      }

      if (picked.choiceKey === "shallows") {
        if (!this.runState.devFirstWrongCp) this.runState.devFirstWrongCp = "cp_choice1";
        recordDevChoice(this, picked.id);
        this.runState.devBranch = "shallows";
        this.runState.devStage = 2;
        this.runState.devEstuaryRounds = 0;
        this.runState.devShallowsBonusReady = true;
        this.runState.devDunkAmbushReadyRound = -1;
        cloneSpecIntoSlot(this.game.players[1], devonian.stageRosters.shallowsCarnivore);
        this.game.currentEvent = "近海珊瑚浅滩";
        this.game.currentEventDesc = "你退守至盐度熟悉的近海浅滩，裂口鲨接管了浅滩食肉生态位";
        this._addLog("🌊 你退守至近海珊瑚浅滩，食肉竞争对手换成了敏捷的裂口鲨（盐度熟悉，首次浅滩捕食额外 +0.5 血）。", "round");
        this._emitBanner("era", "阶段二 近海浅滩", "盐度熟悉 裂口鲨盘踞", "目标：稳住状态恢复血量");
        this._pushState(true);
        await this._showNarrativeModal(devonian.copy.shallowsEntered);
        if (!this.active) return;
        const shark = this.game.players[1];
        await this._showCardCalloutQueue([{
          pid: shark.pid, name: shark.name, emoji: shark.emoji,
          badge: "新角色登场 食肉动物", traits: DEV_CALLOUT_TRAITS[shark.species] || [], desc: shark.talent
        }]);
        if (!this.active) return;
        this._runDevonianRound(roundNum + 1);
        return;
      }

      // 正史：淡水入海河口
      this.runState.devBranch = "estuary";
      this.runState.devStage = 2;
      this.runState.devEstuaryRounds = 0;
      this.runState.devDunkAmbushReadyRound = -1;
      setDevBodyTone("sc-dev-estuary");
      for (const [pidStr, spec] of Object.entries(devonian.stageRosters.estuaryStage2)) {
        cloneSpecIntoSlot(this.game.players[Number(pidStr)], spec);
      }
      this.game.currentEvent = "淡水河口休整期";
      this.game.currentEventDesc = "摆脱海生巨兽后，尽快在河口稳住血线并适应新水体";
      this._addLog("🌿 你溯游进入淡水入海河口，甩开了开阔海域的邓氏鱼！", "heal");
      this._emitBanner("era", "阶段二 淡水河口", "摆脱海生霸主 休整回血", "目标：将血量恢复至 4.5 点及以上");
      this._pushState(true);
      await this._showNarrativeModal(devonian.copy.estuaryEntered);
      if (!this.active) return;
      const estuaryNewQueue = [0, 1, 3, 5, 6, 7, 8].map(pid => {
        const p = this.game.players[pid];
        return {
          pid: p.pid, name: p.name, emoji: p.emoji,
          badge: `河口新角色 ${p.role}`, traits: DEV_CALLOUT_TRAITS[p.species] || [], desc: p.talent
        };
      });
      await this._showCardCalloutQueue(estuaryNewQueue);
      if (!this.active) return;
      this._runDevonianRound(roundNum + 1);
    },

    async _devRunChoice2(roundNum) {
      this.runState.devMaxChoiceLevel = Math.max(this.runState.devMaxChoiceLevel || 0, 2);
      saveDevCheckpoint(this, "cp_choice2", roundNum, "第 2 次抉择：水体与渗透压适应前");
      const sceneKey = this.runState.devBranch === "shallows" ? "dev_ocean" : "dev_estuary";
      const picked = await showChoiceModal(this, devonian.choices.osmoregulation, sceneKey);
      if (!this.active) return;

      if (picked.role === "egg") {
        this._devFail("eggSaltMud", "eggSaltMud", picked.id, 2, "cp_choice2");
        return;
      }

      const me = this.game.players[devonian.playerPid];
      this.runState.devOsmoregChoice = picked.choiceKey;
      this.runState.devStage = 3;
      this.runState.devPostKidneyRounds = 0;

      if (picked.choiceKey === "kidney") {
        me.traits.push({
          id: "efficient_kidney",
          name: "高效肾脏",
          desc: "发达的肾小球与鳃部离子泵，彻底化解低渗水肿；但持续运转耗能略高（连续 2 回合断粮饥饿扣血增至 -1.5）。"
        });
        this.runState.devHasKidney = true;
        this._addLog("🧬 你完成了泌尿系统革新，获得进化特征【高效肾脏】！", "heal");
        this._pushState(false);
        await this._showDevScienceModal(devonian.copy.kidneySuccess);
      } else {
        if (!this.runState.devFirstWrongCp) this.runState.devFirstWrongCp = "cp_choice2";
        recordDevChoice(this, picked.id);
        me.traits.push({
          id: "thick_circulation",
          name: "尿素渗透调节",
          desc: "保留高浓度血尿素并特化直肠腺，种间竞争平局/落败时少受 0.5 伤；但在低盐水体中反而加剧水分内渗与慢性水肿损耗。"
        });
        this._addLog("🧬 你完成了血液保尿素与直肠腺改造，获得进化特征【尿素渗透调节】！", "info");
        this._pushState(false);
        await this._showDevScienceModal(devonian.copy.circulationAdopted);
      }

      if (!this.active) return;
      this._runDevonianRound(roundNum + 1);
    },

    async _devRunChoice3(roundNum) {
      this.runState.devMaxChoiceLevel = Math.max(this.runState.devMaxChoiceLevel || 0, 3);
      saveDevCheckpoint(this, "cp_choice3", roundNum, "第 3 次抉择：氧气利用革新前");
      const picked = await showChoiceModal(this, devonian.choices.oxygen, "dev_anoxia");
      if (!this.active) return;

      if (picked.role === "egg") {
        this._devFail("eggHoldBreath", "eggHoldBreath", picked.id, 3, "cp_choice3");
        return;
      }

      const me = this.game.players[devonian.playerPid];
      this.runState.devO2Choice = picked.choiceKey;

      if (picked.choiceKey === "lung") {
        me.traits.push({
          id: "primitive_lung",
          name: "原始肺",
          desc: "由鱼鳔高度血管化特化而来的简易肺，可探头呼吸空气免受缺氧威胁；但不再能使用鱼鳔潜行伏击。"
        });
        this.runState.devHasLung = true;
        this.runState.devAmbushArmed = null;
        setDevBodyTone(this.runState.devBranch === "shallows" ? "" : "sc-dev-estuary");
        this.game.currentEvent = "凯尔瓦塞缺氧波及";
        this.game.currentEventDesc = "你凭【原始肺】免疫水体缺氧，水下其他鱼类持续受损；淘汰当前食肉对手！";
        this._addLog("🫁 你演化出【原始肺】，视野重归清明！水下其他动物每回合将受到缺氧波及。", "heal");
        this._pushState(false);
        await this._playDevFirstBreathFx();
        if (!this.active) return;
        const rivalName = (this.game.players[1] && this.game.players[1].name) || "河口棘鱼";
        const lungCfg = { ...devonian.copy.lungSuccess, body: devonian.copy.lungSuccess.body.replace(/\{rival\}/g, rivalName) };
        await this._showDevScienceModal(lungCfg);
      } else {
        if (!this.runState.devFirstWrongCp) this.runState.devFirstWrongCp = "cp_choice3";
        recordDevChoice(this, picked.id);
        me.traits.push({
          id: "high_affinity_hb",
          name: "高亲和血红蛋白",
          desc: "保留【鱼鳔】与潜行伏击能力，可从稀薄水体抓取残氧；但波尔效应受阻导致卸氧迟缓，缺氧水域中每回合易受窒息损耗。"
        });
        me.traits.push({
          id: "dense_gills",
          name: "密网鳃丝",
          desc: "扩增鳃丝折叠面积与微血管密度，残血（≤3.5）时常规捕食额外回复 0.5 血。"
        });
        const rivalName = (this.game.players[1] && this.game.players[1].name) || "河口棘鱼";
        this.game.currentEvent = "凯尔瓦塞缺氧黑潮";
        this.game.currentEventDesc = `黑潮抽干水中溶解氧，趁保留的潜行伏击尽快淘汰${rivalName}！`;
        this._addLog("🩸 你完成了【高亲和血红蛋白】与【密网鳃丝】改造，保留了【鱼鳔】潜行伏击能力，但黑潮缺氧仍会持续消耗体力。", "warn");
        this._pushState(false);
        const hbCfg = { ...devonian.copy.hemoglobinAdopted, body: devonian.copy.hemoglobinAdopted.body.replace(/\{rival\}/g, rivalName) };
        await this._showDevScienceModal(hbCfg);
      }

      if (!this.active) return;
      this._runDevonianRound(roundNum + 1);
    },

    async _devRunChoice4(roundNum) {
      this.runState.devMaxChoiceLevel = Math.max(this.runState.devMaxChoiceLevel || 0, 4);
      saveDevCheckpoint(this, "cp_choice4", roundNum, "第 4 次抉择：寻找食物出路前");
      const picked = await showChoiceModal(this, devonian.choices.foodSource, "dev_estuary");
      if (!this.active) return;

      if (picked.role === "egg") {
        this._devFail("wrongFoodEstivation", "wrongFoodEstivation", picked.id, 4, "cp_choice4");
        return;
      }

      this.runState.devFoodChoice = picked.choiceKey;
      this.runState.devPostChoice4Rounds = 0;
      const me = this.game.players[devonian.playerPid];

      if (picked.choiceKey === "limbs") {
        me.traits.push({
          id: "weight_bearing_limbs",
          name: "承重四肢",
          desc: "带内骨骼与指趾的四肢，能在浅泥与泥岸稳稳撑起体重捕猎；水中游动略沉重，水下竞争落败多受 0.5 伤。"
        });
        this.runState.devHasLimbs = true;
        this._addLog("🦴 你将偶鳍改造为【承重四肢】，具备了向湿润岸线拓展的能力！", "heal");
        this._pushState(false);
        await this._showNarrativeModal(devonian.copy.limbsReady);
      } else {
        if (!this.runState.devFirstWrongCp) this.runState.devFirstWrongCp = "cp_choice4";
        recordDevChoice(this, picked.id);
        me.traits.push({
          id: "power_tail",
          name: "强力尾鳍",
          desc: "加厚尾柄肌肉，水下捕食额外回复 0.5 血、与海纳鱼竞争平局少受 0.5 伤；但缺乏承重肢体，退水泥滩上扑击易扑空且易失水。"
        });
        this._addLog("💨 你演化出【强力尾鳍】，浅水冲刺与捕食回复效率提升！", "info");
        this._pushState(false);
        await this._showNarrativeModal(devonian.copy.tailSpeedReady);
      }

      if (!this.active) return;
      this._pushState(false);
      this._runDevonianRound(roundNum + 1);
    },

    async _devTriggerHangenberg(roundNum) {
      this.runState.devHangenbergFired = true;
      await this._playDevHangenbergSlowFx();
      if (!this.active) return;

      this._emitBanner("event", "汉根贝格事件 海平面骤降", "冰川扩张 海退降临", "浅水河道与礁盘退成孤立泥潭");
      this._addLog("❄️ 汉根贝格事件降临！全球海平面骤降，浅水水域退缩成孤立泥潭！", "danger");
      this._shakeBoard();
      this._pushState(false);

      await this._showDevScienceModal(devonian.copy.hangenbergModal);
      if (!this.active) return;

      setDevBodyTone("sc-dev-landing");
      this.runState.devOnShore = true;
      this.runState.devHyneriaFailShown = false;
      this.game.carnivoreCollapseRound = null;
      this.game.currentEvent = "汉根贝格退水 泥岸决战";
      this.game.currentEventDesc = "淘汰困在泥潭中的海纳鱼，并向肺马陆与原始蝎子各完成 1 次成功捕食！";

      [3, 4, 5].forEach(pid => {
        this.game.players[pid].alive = false;
        this.game.players[pid].hp = 0;
        this.game.players[pid].deathRound = roundNum;
      });
      cloneSpecIntoSlot(this.game.players[3], devonian.stageRosters.shoreArthropods[3]);
      cloneSpecIntoSlot(this.game.players[4], devonian.stageRosters.shoreArthropods[4]);
      this._pushState(true);
      await this._sleep(350);
      await this._showCardCalloutQueue([3, 4].map(pid => {
        const p = this.game.players[pid];
        return {
          pid: p.pid, name: p.name, emoji: p.emoji,
          badge: "泥岸新角色 陆生猎物", traits: DEV_CALLOUT_TRAITS[p.species] || [], desc: p.talent
        };
      }));
      if (!this.active) return;

      const hyneria = this.game.players[1];
      if (hyneria && hyneria.alive) {
        hyneria.hp = Math.min(hyneria.hp, 4);
        hyneria.roundsSinceFed = 1;
        hyneria.talent = "被困在干涸浅泥潭中的巨兽；水里已无猎物，又爬不上陆地，只能在饥饿与你的竞争中走向终结";
      }

      if (this.runState.devHasLimbs) {
        this._addLog("🐾 你撑起【承重四肢】爬上湿润泥岸！肺马陆与泥盆纪原始蝎子出现在视野中！", "heal");
        this._pushState(true);
        await this._showNarrativeModal(devonian.copy.shoreArrivalLimbsModal);
      } else {
        this._addLog("🌊 你借【强力尾鳍】在退水后的浅泥沟中跃动，瞄准了靠近水际线的陆生节肢动物！", "warn");
        this._pushState(true);
        await this._showNarrativeModal(devonian.copy.shoreArrivalTailModal);
      }
    },

    _devCheckShoreVictory() {
      if (!this.runState.devOnShore) return false;
      const hyneria = this.game.players[1];
      const hyneriaOut = !hyneria || !hyneria.alive;
      const huntedSet = this.runState.devShoreSpeciesHunted || new Set();
      return hyneriaOut && huntedSet.size >= 2;
    },

    async _finishDevonianSettlement() {
      const miracle = this._resolveDevonianMiracle();
      if (miracle) {
        this._addLog(`✨ 触发泥盆纪演化奇迹：平行新物种「${miracle.speciesName}」逆势通关！（不解锁石炭纪）`, "heal");
        this._pushState(false);
        await this._sleep(500);
        if (!this.active) return;
        this._showMiracleVictoryScreen(miracle, {
          chapterId: CHAPTER_ID,
          scene: "dev_landing",
          replayLabel: "重温泥盆纪（挑战正史）",
          onReplay: () => this.startChapter(CHAPTER_ID, true)
        });
        return;
      }
      await this._finishDevonianVictory();
    },

    async _finishDevonianVictory() {
      const me = this.game.players[devonian.playerPid];
      const aquaticOnlyNames = new Set(["侧线", "灵活偶鳍", "鱼鳔"]);
      const aquaticOnlyIds = new Set(["lateral_line", "paired_fins", "swim_bladder"]);
      me.traits = (me.traits || [])
        .filter(t => {
          const name = typeof t === "string" ? t : t.name;
          const id = typeof t === "object" ? t.id : "";
          return !aquaticOnlyNames.has(name) && !aquaticOnlyIds.has(id);
        })
        .map(t => {
          const name = typeof t === "string" ? t : t.name;
          const id = typeof t === "object" ? t.id : "";
          if (name === "原始脊椎" || id === "primitive_spine") {
            return {
              id: "spine",
              name: "脊椎",
              desc: "结实的骨质脊柱，离开水也能稳稳撑起体重。"
            };
          }
          return t;
        });
      me.traits.push({
        id: "landing",
        name: "登陆",
        desc: "告别四亿年的水下生活，正式踏上陆地新世界。"
      });

      const ch = getChapterLedger(this.ledger, CHAPTER_ID);
      ch.cleared = true;
      this.ledger.unlocked_traits = (this.ledger.unlocked_traits || []).filter(tr => !aquaticOnlyIds.has(tr) && tr !== "primitive_spine");
      for (const tr of ["spine", "efficient_kidney", "primitive_lung", "weight_bearing_limbs", "landing"]) {
        if (!this.ledger.unlocked_traits.includes(tr)) {
          this.ledger.unlocked_traits.push(tr);
        }
      }
      saveLedger(this.ledger);
      this._refreshLobbyChapters();
      this._addLog("🏆 泥盆纪大逃杀正史通关！已获得里程碑进化特征【登陆】，并一次性清空所有水生专属特征！", "heal");
      this._pushState(false);

      await this._playDevLandingEpicFx();
      if (!this.active) return;

      safeSound("win");

      const v = devonian.copy.victory;
      const renderWinPage = (pageIdx) => {
        if (pageIdx === 0) {
          this._showCinemaHtml(`
            <div class="sc-cinema-stage sc-cinema-settlement">
              ${buildSceneHtml("dev_landing")}
              <div class="sc-cinema-body">
                <div class="text-[11px] tracking-[0.14em] uppercase text-amber-300">${escapeHtml(v.kicker)}</div>
                <h2 class="text-lg sm:text-xl text-[#fffbeb] font-serif-title mt-1">${escapeHtml(v.title)}</h2>
                <p class="mt-2 text-xs sm:text-sm text-[#e6f1ee] leading-relaxed whitespace-pre-line">${escapeHtml(v.body)}</p>
                ${buildScienceBoxHtml(v.scienceTitle, v.scienceBody, false)}
              </div>
              <div class="sc-cinema-footer flex items-center justify-between gap-2 flex-wrap">
                <span class="text-[11px] text-slate-400">第 1 / 2 页</span>
                <button type="button" id="sc-dev-win-next" class="sc-lobby-btn-primary px-5 py-2 rounded-xl text-sm">下一页：特征大清洗 →</button>
              </div>
            </div>
          `);
          const nextBtn = document.getElementById("sc-dev-win-next");
          if (nextBtn) {
            nextBtn.onclick = () => {
              safeSound("click");
              renderWinPage(1);
            };
          }
        } else {
          this._showCinemaHtml(`
            <div class="sc-cinema-stage sc-cinema-settlement">
              ${buildSceneHtml("dev_landing")}
              <div class="sc-cinema-body">
                <div class="text-[11px] tracking-[0.14em] uppercase text-amber-300">${escapeHtml(v.kicker)} 特征结算</div>
                <h2 class="text-lg sm:text-xl text-[#fffbeb] font-serif-title mt-1">${escapeHtml(v.cleanupTitle)}</h2>
                <div class="mt-3 p-3 rounded-xl bg-amber-950/45 border border-amber-400/35 space-y-1.5">
                  <div class="text-xs sm:text-sm text-rose-200">${escapeHtml(v.cleanupRemoved)}</div>
                  ${v.cleanupUpgraded ? `<div class="text-xs sm:text-sm text-sky-200">${escapeHtml(v.cleanupUpgraded)}</div>` : ""}
                  <div class="text-xs sm:text-sm text-emerald-200">${escapeHtml(v.cleanupAdded)}</div>
                  <div class="text-xs text-[#f3e6c8] leading-relaxed pt-1">${escapeHtml(v.cleanupNote)}</div>
                </div>
                <p class="mt-3 text-xs sm:text-sm text-amber-200/95 leading-relaxed">${escapeHtml(v.epilogue)}</p>
              </div>
              <div class="sc-cinema-footer flex items-center justify-between gap-2 flex-wrap">
                <button type="button" id="sc-dev-win-prev" class="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sky-100 text-xs transition">← 上一页</button>
                <div class="flex items-center gap-2 flex-wrap">
                  <button type="button" id="sc-dev-win-ledger" class="px-3.5 py-2 rounded-xl bg-amber-950/75 hover:bg-amber-900 text-amber-200 border border-amber-400/35 text-xs font-semibold transition">📜 查看演化日志</button>
                  <button type="button" id="sc-dev-win-replay" class="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sky-100 text-xs transition">重温泥盆纪</button>
                  <button type="button" id="sc-dev-win-exit" class="sc-lobby-btn-primary px-5 py-2 rounded-xl text-sm">保存特征并返回大厅</button>
                </div>
              </div>
            </div>
          `);
          const prevBtn = document.getElementById("sc-dev-win-prev");
          if (prevBtn) prevBtn.onclick = () => { safeSound("click"); renderWinPage(0); };
          const ledgerBtn = document.getElementById("sc-dev-win-ledger");
          if (ledgerBtn) ledgerBtn.onclick = () => { safeSound("click"); this.exit(); this.openLedger(CHAPTER_ID); };
          const repBtn = document.getElementById("sc-dev-win-replay");
          if (repBtn) repBtn.onclick = () => { safeSound("click"); this._hideCinema(); this.startChapter(CHAPTER_ID, false); };
          const exitBtn = document.getElementById("sc-dev-win-exit");
          if (exitBtn) exitBtn.onclick = () => { safeSound("click"); this.exit(); };
        }
      };
      renderWinPage(0);
    },

    async _runDevonianRound(roundNum) {
      if (!this.active || this.level !== devonian) return;
      this.game.roundNum = roundNum;
      this.game.myPrompt = null;
      this.game.players.forEach(p => { p.fedThisRound = false; });

      this._addLog(`━━━━━━━━ 第 ${roundNum} 回合开始 ━━━━━━━━`, "round");
      const me = this.game.players[devonian.playerPid];

      // R1 开局：非遮挡箭头小弹窗逐个介绍初始在场角色
      if (roundNum === 1 && !this.runState.devIntroCalloutsDone) {
        this.runState.devIntroCalloutsDone = true;
        this._pushState(true);
        await this._sleep(450);
        const orderBadge = (p) => p.isSelf ? "第 2 顺位 你（玩家）" : (p.role === "寄生虫" ? "第 1 顺位 寄生虫" : (p.role === "食肉动物" ? "第 2 顺位 食肉动物" : (p.role === "食草动物" ? "第 3 顺位 食草动物" : "第 4 顺位 植物")));
        const introQueue = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(pid => {
          const p = this.game.players[pid];
          return {
            pid: p.pid,
            name: p.name,
            emoji: p.emoji,
            badge: orderBadge(p),
            traits: DEV_CALLOUT_TRAITS[p.species] || [],
            desc: p.talent
          };
        });
        await this._showCardCalloutQueue(introQueue);
        if (!this.active) return;
      }

      // 1. 回合初结算：待生效的繁殖与迁徙回血
      for (const p of this.game.players) {
        if (!p.alive) continue;
        if (this.runState.devPendingRepro[p.pid] === roundNum) {
          delete this.runState.devPendingRepro[p.pid];
          applyHpDelta(p, 2);
          this._addLog(`🐣 ${p.name} 繁殖生效，血量 +2（→ ${fmtHp(p.hp)}）`, "heal");
        }
        if (this.runState.devPendingMigrateHeal[p.pid] === roundNum) {
          delete this.runState.devPendingMigrateHeal[p.pid];
          applyHpDelta(p, 3);
          this._addLog(`🏃 ${p.name} 凭迁徙摆脱寄生，血量 +3（→ ${fmtHp(p.hp)}）`, "heal");
        }
      }

      // 检查生态崩溃连带灭绝倒计时
      if (this.game.carnivoreCollapseRound && roundNum >= this.game.carnivoreCollapseRound && !this.runState.devOnShore && !this.runState.devFoodChoice) {
        this._addLog("💥 食草动物灭绝已满 3 回合，食肉动物触发连带灭绝！", "danger");
        this.runState.devLastDamageCause = "collapse";
        this._devKillPlayer(me);
        this._pushState(false);
        this._devFail("collapseDeath", "collapseDeath");
        return;
      }

      // 阶段二第 2 回合初：前置渗透压危机体验（先受压迫，再做第 2 次选择）
      if (this.runState.devStage === 2 && !this.runState.devOsmoticWarned && (this.runState.devEstuaryRounds || 0) >= 1) {
        this.runState.devOsmoticWarned = true;
        this.runState.devLastDamageCause = "osmotic";
        if (me.hp > 1.5) applyHpDelta(me, -0.5);
        const warnCfg = this.runState.devBranch === "shallows"
          ? devonian.copy.osmoticWarningShallows
          : devonian.copy.osmoticWarningEstuary;
        this._addLog(`⚠️ 水体盐度冲击令你体液渗透压吃紧（你 -0.5 → ${fmtHp(me.hp)}）。`, "warn");
        this._pushState(false);
        await this._showNarrativeModal(warnCfg);
        if (!this.active) return;
      }

      // 阶段三：第 2 次抉择后第 2 回合先给出凯尔瓦塞预警，第 3 回合初黑潮降临并触发第 3 次抉择！
      if (this.runState.devStage === 3 && !this.runState.devO2Choice) {
        this.runState.devPostKidneyRounds = (this.runState.devPostKidneyRounds || 0) + 1;
        if (this.runState.devPostKidneyRounds === 2 && !this.runState.devKellwasserWarned) {
          this.runState.devKellwasserWarned = true;
          this.game.currentEvent = "水域富营养化前兆";
          this.game.currentEventDesc = "藻华浮沫与腐叶蔓延，水体溶解氧开始下滑";
          this._emitBanner("event", "地质事件预警", "水面泛起暗绿浮沫", "溶解氧正在下滑，缺氧危机逼近");
          this._addLog("⚠️ 水面浮起暗绿色藻华与腐叶，水体溶解氧明显下滑！", "warn");
          this._pushState(false);
          await this._showNarrativeModal(devonian.copy.kellwasserWarningModal);
          if (!this.active) return;
        } else if (this.runState.devPostKidneyRounds >= 3 && !this.runState.devDeepHorrorShown) {
          this.runState.devDeepHorrorShown = true;
          setDevBodyTone("sc-dev-anoxia");
          this.game.currentEvent = "泥盆纪海洋富营养化事件";
          this.game.currentEventDesc = "凯尔瓦塞缺氧浪潮席卷海洋与河口";
          await this._playDevAnoxiaWaveFx();
          if (!this.active) return;
          this._emitBanner("event", "凯尔瓦塞事件 海洋富营养化", "来自海洋的噩耗", "水体溶解氧跌向谷底");
          this._pushState(false);
          await this._showNarrativeModal(devonian.copy.deepSeaHorrorModal);
          if (!this.active) return;
          await this._devRunChoice3(roundNum);
          return;
        }
      }

      // 阶段四初：淘汰阶段三对手后，海纳鱼登场 + 新来残血食草 + 藻类减产
      if (this.runState.devStage === 4 && !this.runState.devStage4Entered) {
        this.runState.devStage4Entered = true;
        this.runState.devAlgaeYield = 0.5;
        setDevBodyTone(this.runState.devBranch === "shallows" ? "" : "sc-dev-estuary");
        for (const [pidStr, spec] of Object.entries(devonian.stageRosters.estuaryStage4)) {
          cloneSpecIntoSlot(this.game.players[Number(pidStr)], spec);
        }
        this._pushState(true);
        await this._sleep(350);
        const hyneria = this.game.players[1];
        await this._showCardCalloutQueue([{
          pid: hyneria.pid, name: hyneria.name, emoji: hyneria.emoji,
          badge: "新霸主登场 食肉动物", traits: DEV_CALLOUT_TRAITS[hyneria.species] || [], desc: hyneria.talent
        }]);
        if (!this.active) return;
        this.game.currentEvent = "泥盆纪浅水动荡";
        this.game.currentEventDesc = "海纳鱼清扫残血新来食草动物，藻类减产（进食仅 +0.5 血）";
        this._emitBanner("era", "阶段四 食物链告急", "海纳鱼降临 残血难民涌入", "目标：寻找新的食物出路");
        this._pushState(true);
        await this._showNarrativeModal(devonian.copy.stage4Arrival);
        if (!this.active) return;
      }

      // 非正史分支的显性生理/环境持续损耗（每回合被动环境损耗设合理上限，确保单错 25–40%、多错 >15%）
      const wrongCount = this._devCountWrongs();
      let passiveEnvLossThisRound = 0;
      const envCap = wrongCount >= 2 ? 1.5 : 2.5;

      // 1) 近海浅滩（错选 1）：外海邓氏鱼持续巡弋礁盘外缘 + 礁盘白化波及
      if (this.runState.devBranch === "shallows" && this.runState.devStage >= 2 && !this.runState.devOnShore) {
        const patrolChance = wrongCount >= 2 ? 0.17 : 0.55;
        const baseDmg = wrongCount >= 2 ? 1.0 : 2.0;
        if (this.runState.devEstuaryRounds >= 2 && passiveEnvLossThisRound < envCap && Math.random() < patrolChance) {
          const dmg = Math.min(baseDmg, envCap - passiveEnvLossThisRound);
          passiveEnvLossThisRound += dmg;
          this.runState.devLastDamageCause = "shallows_raid";
          await this._playDevOffboardDunkStrike(dmg);
          if (!this.active) return;
          applyHpDelta(me, -dmg);
          this._addLog(`🦈 外海邓氏鱼巡弋掠过浅滩礁盘外缘，对你造成重创（你 -${dmg} → ${fmtHp(me.hp)}）！`, "danger");
          this._shakeBoard();
          if (me.hp <= 0) this._devKillPlayer(me);
          this._pushState(false);
          if (!this.active || this._devCheckPlayerDead("shallowsCollapse")) return;
        }
      }

      // 2) 厚壁循环（错选 2）：缺乏高效肾脏排水，低渗水体持续慢性水肿损耗
      if (this.runState.devOsmoregChoice === "circulation" && this.runState.devStage >= 3) {
        const osmoChance = this.runState.devOnShore
          ? (wrongCount >= 2 ? 0.25 : 0.65)
          : (wrongCount >= 2 ? 0.54 : 0.78);
        const baseDmg = wrongCount >= 2 ? 1.0 : (this.runState.devOnShore ? 1.5 : (Math.random() < 0.45 ? 2.0 : 1.5));
        if (passiveEnvLossThisRound < envCap && Math.random() < osmoChance) {
          const dmg = Math.min(baseDmg, envCap - passiveEnvLossThisRound);
          passiveEnvLossThisRound += dmg;
          this.runState.devLastDamageCause = "osmotic";
          applyHpDelta(me, -dmg);
          this._addLog(`💧 缺乏【高效肾脏】排水保盐，低渗水肿与代谢废液持续消耗着你的体力（你 -${dmg} → ${fmtHp(me.hp)}）。`, "warn");
          if (me.hp <= 0) this._devKillPlayer(me);
          this._pushState(false);
          if (!this.active || this._devCheckPlayerDead("wrongOsmoregCirculation")) return;
        }
      }

      // 3) 凯尔瓦塞缺氧持续结算（阶段三完成第 3 次抉择后）
      if (this.runState.devStage === 3 && this.runState.devO2Choice) {
        if (this.runState.devHasLung) {
          this._addLog("🌫️ 水体持续缺氧：你凭【原始肺】呼吸空气毫发无伤，水下其他动物承受 -1 血缺氧消耗。", "info");
          for (const p of this.game.players) {
            if (p.alive && isAnimal(p) && !p.isSelf) {
              applyHpDelta(p, -1);
              if (p.hp <= 0) this._devKillPlayer(p);
            }
          }
        } else if (this.runState.devO2Choice === "hemoglobin") {
          for (const p of this.game.players) {
            if (p.alive && isAnimal(p) && !p.isSelf) {
              applyHpDelta(p, -0.5);
              if (p.hp <= 0) this._devKillPlayer(p);
            }
          }
          const hypChance = wrongCount >= 3 ? 0.32 : (wrongCount === 2 ? 0.40 : 0.68);
          if (passiveEnvLossThisRound < envCap && Math.random() < hypChance) {
            const dmg = Math.min(1, envCap - passiveEnvLossThisRound);
            passiveEnvLossThisRound += dmg;
            this.runState.devLastDamageCause = "hypoxia";
            applyHpDelta(me, -dmg);
            this._addLog(`🌫️ 黑潮缺氧叠加波尔效应卸氧迟缓，令你体力流失（你 -${dmg} → ${fmtHp(me.hp)}）。`, "danger");
            if (me.hp <= 0) this._devKillPlayer(me);
            this._pushState(false);
            if (!this.active || this._devCheckPlayerDead("wrongO2Hemoglobin")) return;
          }
        }
        // 若阶段三食肉对手刚好死于缺氧，立刻晋级阶段四！
        if (!this.game.players[1].alive) {
          this.runState.devStage = 4;
          this._addLog(`🏆 ${this.game.players[1].name} 在缺氧消耗中彻底淘汰！`, "heal");
          this._pushState(false);
          await this._sleep(500);
          if (!this.active) return;
          this._runDevonianRound(roundNum + 1);
          return;
        }
      }

      // 4) 阶段四第 4 次抉择后：第 2 回合初给出汉根贝格前置预警，第 3 回合初触发汉根贝格事件！
      if (this.runState.devFoodChoice && !this.runState.devHangenbergFired) {
        this.runState.devPostChoice4Rounds = (this.runState.devPostChoice4Rounds || 0) + 1;
        if (this.runState.devPostChoice4Rounds === 2 && !this.runState.devHangenbergWarned) {
          this.runState.devHangenbergWarned = true;
          this.game.currentEvent = "全球降温与海退前兆";
          this.game.currentEventDesc = "寒风南来、水位明显退缩，泥滩开始裸露";
          this._emitBanner("event", "地质事件预警", "寒风袭来 水位骤退", "南半球冰川扩张，海退即将降临");
          this._addLog("⚠️ 刺骨寒风自南半球袭来，岸线迅速退缩，大片泥滩裸露水面！", "warn");
          this._pushState(false);
          await this._showNarrativeModal(devonian.copy.hangenbergWarningModal);
          if (!this.active) return;
        } else if (this.runState.devPostChoice4Rounds >= 3) {
          await this._devTriggerHangenberg(roundNum);
          if (!this.active) return;
        }
      }

      // 5) 泥岸阶段（汉根贝格退水后）：无承重四肢（选了强力尾鳍）每回合承受泥滩失水消耗
      if (this.runState.devOnShore && !this.runState.devHasLimbs) {
        const strandChance = wrongCount >= 3 ? 0.25 : (wrongCount === 2 ? 0.40 : 0.75);
        if (Math.random() < strandChance) {
          const dmg = wrongCount >= 2 ? 0.5 : 1.0;
          this.runState.devLastDamageCause = "mud_strand";
          applyHpDelta(me, -dmg);
          this._addLog(`☀️ 缺乏【承重四肢】支撑，离水泥滩干涸失水消耗了你的体力（你 -${dmg} → ${fmtHp(me.hp)}）。`, "warn");
          if (me.hp <= 0) this._devKillPlayer(me);
          this._pushState(false);
          if (!this.active || this._devCheckPlayerDead("wrongFoodTail")) return;
        }
      }

      // 6) 泥岸阶段若无原始肺（高亲和血红蛋白），离水呼吸依然吃力
      if (this.runState.devOnShore && !this.runState.devHasLung) {
        const airChance = wrongCount >= 3 ? 0.15 : (wrongCount === 2 ? 0.25 : 0.52);
        if (Math.random() < airChance) {
          this.runState.devLastDamageCause = "hypoxia";
          applyHpDelta(me, -0.5);
          this._addLog(`🌫️ 缺乏【原始肺】直接呼吸空气，浅泥洼里的低氧环境持续拖累着你（你 -0.5 → ${fmtHp(me.hp)}）。`, "warn");
          if (me.hp <= 0) this._devKillPlayer(me);
          this._pushState(false);
          if (!this.active || this._devCheckPlayerDead("wrongO2Hemoglobin")) return;
        }
      }

      this._pushState(false);
      await this._sleep(450);
      if (!this.active) return;

      // 2. 第 1 顺位：寄生虫行动
      const para = this.game.players[0];
      if (para && para.alive && !this.runState.devOnShore) {
        this.game.activePid = para.pid;
        let host = para.finalHostId != null ? this.game.players[para.finalHostId] : null;
        if (!host || !host.alive) {
          const candidates = this.game.players.filter(p => p.alive && isAnimal(p) && (p.migrateImmuneUntilRound || -1) < roundNum);
          host = candidates.length ? candidates[0] : null;
          para.finalHostId = host ? host.pid : null;
        }
        if (host && host.alive) {
          if (host.selfCleanImmuneRound === roundNum || (host.migrateImmuneUntilRound || -1) >= roundNum) {
            this._addLog(`🧼 ${host.name} 处于防寄生保护状态，${para.name} 本回合未能吸血！`, "info");
          } else {
            if (host.isSelf) this.runState.devLastDamageCause = "parasite";
            applyHpDelta(host, -0.5);
            applyHpDelta(para, 0.5);
            this._markFed(para);
            this._emitPredation(para.pid, host.pid, "寄生 -0.5", "parasite");
            this._addLog(`🪱 ${para.name} 吸取宿主 ${host.name} 0.5 血（${host.name} → ${fmtHp(host.hp)}）`, "info");
            if (host.hp <= 0) this._devKillPlayer(host);
          }
        }
        this._pushState(false);
        await this._sleep(AI_PARASITE_RESULT_MS || 550);
        if (!this.active || this._devCheckPlayerDead("parasiteDrainedDev")) return;
      }

      // 3. 第 2 顺位：AI 食肉动物行动（邓氏鱼 / 裂口鲨 / 河口棘鱼 / 海纳鱼）
      const rival = this.game.players[1];
      if (rival && rival.alive) {
        this.game.activePid = rival.pid;
        if (this.runState.devOnShore) {
          const shorePrey = this.game.players[3].alive ? this.game.players[3] : (this.game.players[4].alive ? this.game.players[4] : null);
          if (shorePrey) {
            if (!this.runState.devHyneriaFailShown) {
              await this._sleep(900);
              if (!this.active) return;
            }
            this._emitPredation(rival.pid, shorePrey.pid, "捕食失败！", "attack");
            this._addLog(`🐊 海纳鱼试图冲上泥岸捕食 ${shorePrey.name}，却因沉重身躯搁浅在浅泥里，捕食失败！`, "danger");
            this._pushState(false);
            if (!this.runState.devHyneriaFailShown) {
              this.runState.devHyneriaFailShown = true;
              await this._playDevHyneriaFailFx(shorePrey.name);
              if (!this.active) return;
              await this._showNarrativeModal(devonian.copy.hyneriaFailHuntModal);
              if (!this.active) return;
            } else {
              await this._sleep(750);
            }
          }
        } else if (this.runState.devStage === 1 && this.runState.devBranch === "ocean") {
          if (this.runState.devDunkAmbushReadyRound === roundNum) {
            this.runState.devDunkAmbushReadyRound = -1;
            this.runState.devDunkLastAmbushRound = roundNum;
            await this._devDunkleosteusHuntPlayer(true, true);
            if (!this.active || this._devCheckPlayerDead("dunkleosteusDeath")) return;
          } else if (roundNum >= 2 && me.hp >= 4 && (roundNum - (this.runState.devDunkLastAmbushRound || -99)) >= 2) {
            this.runState.devDunkAmbushReadyRound = roundNum + 1;
            this._addLog("🌑 暗流骤然静止……巨大的邓氏鱼隐入阴影之中，放弃了本回合常规进食。", "danger");
            this._pushState(false);
            await this._sleep(500);
          } else {
            await this._devDunkleosteusHuntPlayer(false, false);
            if (!this.active || this._devCheckPlayerDead("dunkleosteusDeath")) return;
          }
        } else if (this.runState.devStage === 4) {
          const herbs = this.game.players.filter(p => p.alive && isHerbivore(p)).sort((a, b) => a.hp - b.hp);
          if (herbs.length) {
            const prey = herbs[0];
            applyHpDelta(prey, -1);
            applyHpDelta(rival, 1);
            this._markFed(rival);
            this._emitPredation(rival.pid, prey.pid, "捕食", "attack");
            this._addLog(`🐊 海纳鱼猛扑吞噬了残血的 ${prey.name}（${prey.name} -1 → ${fmtHp(prey.hp)}，海纳鱼 +1 → ${fmtHp(rival.hp)}）！`, "danger");
            if (prey.hp <= 0) this._devKillPlayer(prey);
          }
        } else {
          const herbs = this.game.players.filter(p => p.alive && isHerbivore(p));
          if (herbs.length) {
            const prey = herbs[roundNum % herbs.length];
            applyHpDelta(prey, -1);
            applyHpDelta(rival, 1);
            this._markFed(rival);
            this._emitPredation(rival.pid, prey.pid, "捕食", "attack");
            this._addLog(`🦈 ${rival.name} 捕食了 ${prey.name}（${prey.name} -1 → ${fmtHp(prey.hp)}，${rival.name} +1 → ${fmtHp(rival.hp)}）`, "info");
            if (prey.hp <= 0) this._devKillPlayer(prey);
          }
          // 阶段二/三河口棘鱼或裂口鲨具备正常食肉竞争意识
          const isShallowsShark = rival.species === "裂口鲨";
          const compInterval = isShallowsShark ? 2 : 3;
          if (rival.alive && me.alive && (rival.species === "河口棘鱼" || isShallowsShark)
            && (this.runState.devStage === 2 || this.runState.devStage === 3)
            && rival.hp >= 4.0 && roundNum % compInterval === 0) {
            const rOp = 1 + Math.floor(Math.random() * 6);
            const rMe = 1 + Math.floor(Math.random() * 6);
            if (!rival.competedWith.includes(me.pid)) rival.competedWith.push(me.pid);
            if (!me.competedWith.includes(rival.pid)) me.competedWith.push(rival.pid);
            this._emitCompetition(rival.pid, me.pid, `种间竞争 ${rOp}:${rMe}`, rOp, rMe);
            const hasCirc = this.runState.devOsmoregChoice === "circulation";
            if (rOp === rMe) {
              const myLoss = hasCirc ? 0.5 : 1;
              this.runState.devLastDamageCause = "rival_compete";
              applyHpDelta(rival, -1);
              applyHpDelta(me, -myLoss);
              this._addLog(`🎲 ${rival.name} 主动向你发起种间竞争并打平（${rOp} vs ${rMe}）：你 -${myLoss} → ${fmtHp(me.hp)}，${rival.name} -1 → ${fmtHp(rival.hp)}`, "warn");
            } else if (rOp > rMe) {
              const myLoss = hasCirc ? 1.0 : 1.5;
              this.runState.devLastDamageCause = "rival_compete";
              applyHpDelta(rival, -0.5);
              applyHpDelta(me, -myLoss);
              this._addLog(`🎲 ${rival.name} 主动向你发起种间竞争并胜出（${rOp} vs ${rMe}）：你 -${myLoss} → ${fmtHp(me.hp)}，${rival.name} -0.5 → ${fmtHp(rival.hp)}`, "danger");
              this._shakeBoard();
            } else {
              this.runState.devLastDamageCause = "rival_compete";
              applyHpDelta(rival, -1.5);
              applyHpDelta(me, -0.5);
              this._addLog(`🎲 ${rival.name} 主动向你发起种间竞争却落败（${rOp} vs ${rMe}）：你 -0.5 → ${fmtHp(me.hp)}，${rival.name} -1.5 → ${fmtHp(rival.hp)}`, "heal");
            }
            if (rival.hp <= 0) this._devKillPlayer(rival);
            if (me.hp <= 0) this._devKillPlayer(me);
            this._pushState(false);
            if (!this.active || this._devCheckPlayerDead("rivalDuelKO")) return;
          }
        }
        this._pushState(false);
        await this._sleep(AI_CARNIVORE_MS || 600);
        if (!this.active) return;
      }

      // 4. 第 2 顺位：玩家行动回合
      this.game.activePid = me.pid;
      const canRepro = (roundNum - (this.runState.devLastReproRound || -99)) >= 4;
      let skipActions = false;

      if (canRepro) {
        const openVal = await this._waitPrompt({
          pid: me.pid,
          kind: "opening",
          title: `第 ${roundNum} 回合 ${me.name}（K策略开局抉择）`,
          options: [
            {
              value: "reproduce",
              label: "繁殖 (+2血/下回合 冷却4回合)",
              color: "emerald",
              tip: "K策略掠食者每 4 回合才能繁殖一次；放弃本回合主动操作，下回合初血量 +2。"
            },
            {
              value: "skip",
              label: "进入主动操作",
              color: "default",
              tip: "跳过开局选项，进入本回合主动操作。"
            }
          ]
        });
        this.game.myPrompt = null;
        if (!this.active) return;

        if (openVal === "reproduce") {
          skipActions = true;
          this.runState.devLastReproRound = roundNum;
          this.runState.devPendingRepro[me.pid] = roundNum + 1;
          this._addLog("🐣 你选择了繁殖（K策略冷却 4 回合），下回合开始时血量 +2。", "heal");
          this._emitAction(me.pid, me.pid, "heal", "cross", "繁殖 (下回合+2)", "reproduce");
          this._pushState(false);
          await this._sleep(500);
        }
      }

      if (!skipActions) {
        let actionsLeft = 3;
        let usedPred = false;
        let usedComp = false;
        let usedClean = false;
        let usedAmbush = false;

        while (actionsLeft > 0 && this.active && me.alive) {
          const aliveHerbs = this.game.players.filter(p => p.alive && isHerbivore(p));
          const herbPids = aliveHerbs.map(h => h.pid);
          const aliveRival = this.game.players[1] && this.game.players[1].alive ? this.game.players[1] : null;
          // 演化【原始肺】后失去鱼鳔潜行伏击；选【高亲和血红蛋白】则完整保留鱼鳔潜行伏击！
          const hasSwimBladder = !this.runState.devHasLung && !this.runState.devOnShore;
          const ambushReady = Boolean(this.runState.devAmbushArmed && this.runState.devAmbushArmed.activeRound === roundNum);
          const armedName = ambushReady && this.game.players[this.runState.devAmbushArmed.targetId]
            ? this.game.players[this.runState.devAmbushArmed.targetId].name
            : "";
          const canAmbush = hasSwimBladder && !usedPred && !usedAmbush && !ambushReady && herbPids.length > 0 && (roundNum - (this.runState.devLastAmbushRound || -99)) >= 2;
          const canCompeteRival = Boolean(!usedComp && aliveRival && (this.runState.devOnShore || this.runState.devStage !== 4));

          const options = [
            {
              type: "animal_prey",
              label: ambushReady ? `捕食 (伏击${armedName}就绪)` : "捕食",
              tip: this.runState.devOnShore
                ? (this.runState.devHasLimbs
                  ? "凭【承重四肢】在泥岸稳健捕食陆生节肢动物（目标 -1 血、自身 +1 血）。"
                  : "凭【强力尾鳍】跃出泥洼扑咬岸边节肢动物（有扑空风险，命中目标 -1 血、自身 +1 血）。")
                : "指定一只存活食草动物发动捕食。",
              color: "emerald",
              needsTarget: true,
              validTargets: herbPids,
              enabled: !usedPred && herbPids.length > 0
            },
            ...(hasSwimBladder ? [{
              type: "stealth_ambush",
              label: "🥷 潜行伏击",
              tip: "凭【鱼鳔】静默悬停锁定一名食草动物（放弃本回合捕食），下回合对其捕食造成 3 点伤害、自身 +2 血。",
              color: "purple",
              needsTarget: true,
              validTargets: herbPids,
              enabled: canAmbush
            }] : []),
            {
              type: "compete",
              label: "种间竞争",
              tip: this.runState.devOnShore
                ? "向搁浅在泥潭中的海纳鱼发起种间竞争，加速淘汰这位旧霸主！"
                : "向另一位食肉动物发起种间竞争掷骰对决。",
              color: "danger",
              needsTarget: true,
              validTargets: canCompeteRival ? [aliveRival.pid] : [],
              enabled: canCompeteRival
            },
            {
              type: "self_clean",
              label: "自我清洁",
              tip: "发动后下一回合免疫寄生虫的捕食。",
              color: "default",
              needsTarget: false,
              enabled: Boolean(!usedClean && para && para.alive && !this.runState.devOnShore)
            },
            {
              type: "end_turn",
              label: "结束本回合",
              tip: "结束当前回合操作。",
              color: "dark",
              needsTarget: false,
              enabled: true
            }
          ];

          const res = await this._waitPrompt({
            pid: me.pid,
            kind: "action",
            title: `第 ${roundNum} 回合 你的回合（${me.name}）`,
            actionsLeft,
            options
          });
          this.game.myPrompt = null;
          if (!this.active) return;

          const actType = res && typeof res === "object" ? (res.actionType || res.type) : res;
          const targetId = res && typeof res === "object" && res.targetId != null ? Number(res.targetId) : null;
          if (actType === "end_turn" || !actType) break;

          if (actType === "self_clean") {
            usedClean = true;
            actionsLeft -= 1;
            me.selfCleanImmuneRound = roundNum + 1;
            this._addLog(`🧼 你执行了自我清洁，第 ${roundNum + 1} 回合免疫寄生虫捕食。`, "heal");
            this._pushState(false);
            continue;
          }

          if (actType === "stealth_ambush") {
            if (!canAmbush) continue;
            const target = this.game.players[targetId];
            if (target && target.alive) {
              usedAmbush = true;
              usedPred = true;
              actionsLeft -= 1;
              this.runState.devLastAmbushRound = roundNum;
              this.runState.devAmbushArmed = { targetId: target.pid, activeRound: roundNum + 1 };
              this._addLog(`🥷 你凭【鱼鳔】静默悬停锁定了 ${target.name}，下回合对其发动捕食将触发潜行伏击！`, "info");
              this._emitAction(me.pid, target.pid, "buff", "shield", "潜行锁定");
              this._pushState(false);
              await this._sleep(400);
            }
            continue;
          }

          if (actType === "animal_prey") {
            const target = this.game.players[targetId];
            if (target && target.alive) {
              usedPred = true;
              actionsLeft -= 1;
              const isAmbushHit = ambushReady && this.runState.devAmbushArmed.targetId === target.pid;
              if (isAmbushHit) {
                this.runState.devAmbushArmed = null;
                applyHpDelta(target, -3);
                applyHpDelta(me, 2);
                this._markFed(me);
                this._emitPredation(me.pid, target.pid, "潜行伏击 -3/+2", "attack");
                this._addLog(`🥷 潜行伏击命中 ${target.name}（目标 -3 → ${fmtHp(target.hp)}，你 +2 → ${fmtHp(me.hp)}）！`, "heal");
              } else if (this.runState.devOnShore) {
                // 泥岸捕食：有【承重四肢】100% 命中；选【强力尾鳍】有扑空与泥滩失水风险
                const shoreHitProb = this.runState.devHasLimbs ? 1.0 : (wrongCount >= 3 ? 0.75 : (wrongCount === 2 ? 0.62 : 0.44));
                if (Math.random() < shoreHitProb) {
                  applyHpDelta(target, -1);
                  applyHpDelta(me, 1);
                  this._markFed(me);
                  if (!this.runState.devShoreSpeciesHunted) this.runState.devShoreSpeciesHunted = new Set();
                  this.runState.devShoreSpeciesHunted.add(target.species);
                  this._emitPredation(me.pid, target.pid, "陆缘捕食 -1/+1", "attack");
                  this._addLog(`🐾 你成功捕食了 ${target.name}（目标 -1 → ${fmtHp(target.hp)}，你 +1 → ${fmtHp(me.hp)}）！已捕食 ${this.runState.devShoreSpeciesHunted.size}/2 种陆生节肢动物。`, "heal");
                } else {
                  this.runState.devLastDamageCause = "mud_strand";
                  applyHpDelta(me, -1);
                  this._emitAction(me.pid, target.pid, "attack", "sword", "泥滩扑空 -1");
                  this._addLog(`💦 你甩动【强力尾鳍】扑向 ${target.name} 却在烂泥中打滑扑空，离水挣扎消耗 -1 血（→ ${fmtHp(me.hp)}）！`, "warn");
                  if (me.hp <= 0) this._devKillPlayer(me);
                  this._pushState(false);
                  if (!this.active || this._devCheckPlayerDead("wrongFoodTail")) return;
                }
              } else {
                let heal = 1;
                if (this.runState.devShallowsBonusReady) {
                  this.runState.devShallowsBonusReady = false;
                  heal = 1.5;
                } else if (this.runState.devFoodChoice === "tail_speed") {
                  heal = 1.5;
                } else if (this.runState.devO2Choice === "hemoglobin" && me.hp <= 3.5) {
                  heal = 1.5;
                }
                applyHpDelta(target, -1);
                applyHpDelta(me, heal);
                this._markFed(me);
                this._emitPredation(me.pid, target.pid, `捕食 +${heal}`, "attack");
                this._addLog(`🐟 你捕食了 ${target.name}（目标 -1 → ${fmtHp(target.hp)}，你 +${heal} → ${fmtHp(me.hp)}）`, "heal");
              }
              if (target.hp <= 0) this._devKillPlayer(target);
              this._pushState(false);
              await this._sleep(400);

              if (this._devCheckShoreVictory()) {
                await this._sleep(400);
                if (!this.active) return;
                await this._finishDevonianSettlement();
                return;
              }
            }
            continue;
          }

          if (actType === "compete") {
            const target = this.game.players[targetId];
            if (target && target.alive) {
              usedComp = true;
              actionsLeft -= 1;
              if (this.runState.devStage === 1 && this.runState.devBranch === "ocean" && target.pid === 1) {
                recordDevNote(this, "dunkCompete");
                this._addLog(devonian.copy.dunkleosteusCompeteTrap, "danger");
                this.runState.devDunkAmbushReadyRound = roundNum + 1;
                await this._devDunkleosteusHuntPlayer(true, false);
                if (!this.active || this._devCheckPlayerDead("dunkleosteusDeath")) return;
              } else {
                const isHyneria = target.species === "海纳鱼";
                if (isHyneria) recordDevNote(this, "hyneriaCompete");
                const rMe = 1 + Math.floor(Math.random() * 6);
                const rOp = 1 + Math.floor(Math.random() * 6);
                if (!me.competedWith.includes(target.pid)) me.competedWith.push(target.pid);
                if (!target.competedWith.includes(me.pid)) target.competedWith.push(me.pid);
                this._emitCompetition(me.pid, target.pid, `种间竞争 ${rMe}:${rOp}`, rMe, rOp);

                const hasCirc = this.runState.devOsmoregChoice === "circulation";
                const hasTail = this.runState.devFoodChoice === "tail_speed";
                const limbsWaterDrag = this.runState.devHasLimbs && !this.runState.devOnShore;
                this.runState.devLastDamageCause = isHyneria ? "hyneria_compete" : "rival_compete";

                if (rMe === rOp) {
                  const myLoss = (hasCirc || (hasTail && isHyneria)) ? 0.5 : 1;
                  applyHpDelta(me, -myLoss);
                  applyHpDelta(target, -1);
                  this._addLog(`🎲 种间竞争平局（${rMe} vs ${rOp}）：你 -${myLoss} → ${fmtHp(me.hp)}，${target.name} -1 → ${fmtHp(target.hp)}`, "info");
                } else if (rMe > rOp) {
                  applyHpDelta(me, -0.5);
                  applyHpDelta(target, -1.5);
                  this._addLog(`🎲 种间竞争胜出（${rMe} vs ${rOp}）：你 -0.5 → ${fmtHp(me.hp)}，${target.name} -1.5 → ${fmtHp(target.hp)}`, "heal");
                } else {
                  let myLoss = 1.5;
                  if (hasCirc) myLoss -= 0.5;
                  if (limbsWaterDrag) myLoss += 0.5;
                  applyHpDelta(me, -myLoss);
                  applyHpDelta(target, -0.5);
                  this._addLog(`🎲 种间竞争落败（${rMe} vs ${rOp}）：你 -${myLoss} → ${fmtHp(me.hp)}，${target.name} -0.5 → ${fmtHp(target.hp)}`, "danger");
                }
                if (target.hp <= 0) this._devKillPlayer(target);
                if (me.hp <= 0) this._devKillPlayer(me);
                this._pushState(false);
                if (!this.active || this._devCheckPlayerDead(isHyneria ? "hyneriaShowdownKO" : "rivalDuelKO")) return;

                // 阶段三淘汰食肉对手后立刻晋级阶段四！
                if (this.runState.devStage === 3 && this.runState.devO2Choice && !this.game.players[1].alive) {
                  this.runState.devStage = 4;
                  this._addLog(`🏆 你成功淘汰了 ${target.name}！但深处正传来更加沉重的水波……`, "heal");
                  this._pushState(false);
                  break;
                }
                if (this._devCheckShoreVictory()) {
                  await this._sleep(400);
                  if (!this.active) return;
                  await this._finishDevonianSettlement();
                  return;
                }
              }
            }
            continue;
          }
        }
      }

      if (!this.active || !me.alive) return;

      // 5. 第 3 顺位：食草动物行动
      const alivePlants = this.game.players.filter(p => p.alive && isPlant(p));
      for (const h of this.game.players.filter(p => p.alive && isHerbivore(p))) {
        if (!alivePlants.length) break;
        const plant = this.runState.devOnShore
          ? (alivePlants.find(pl => !pl.isInfiniteHp) || alivePlants[0])
          : (alivePlants.find(pl => pl.isInfiniteHp) || alivePlants[0]);
        const healAmt = this.runState.devOnShore ? 1 : (this.runState.devAlgaeYield || 1);
        applyHpDelta(h, healAmt);
        if (!plant.isInfiniteHp) {
          applyHpDelta(plant, -1);
        }
        this._markFed(h);
        this._addLog(`🌿 ${h.name} 摄食 ${plant.name}（${h.name} +${healAmt} → ${fmtHp(h.hp)}${plant.isInfiniteHp ? "" : `，${plant.name} → ${fmtHp(plant.hp)}`}）`, "info");
      }

      // 6. 回合末饥饿结算（高效肾脏代谢耗能略高，饥饿时额外 -0.5）
      for (const p of this.game.players) {
        if (!p.alive || !isAnimal(p)) continue;
        if (!p.fedThisRound) {
          p.roundsSinceFed = (p.roundsSinceFed || 0) + 1;
          if (p.roundsSinceFed >= 2) {
            const starveDmg = (p.isSelf && this.runState.devHasKidney) ? 1.5 : 1;
            if (p.isSelf) this.runState.devLastDamageCause = "starvation";
            applyHpDelta(p, -starveDmg);
            this._addLog(`🍽 ${p.name} 连续 ${p.roundsSinceFed} 回合未成功进食，因饥饿 -${starveDmg} 血（→ ${fmtHp(p.hp)}）`, "danger");
            if (p.hp <= 0) this._devKillPlayer(p);
          }
        } else {
          p.roundsSinceFed = 0;
        }
      }

      const remainingHerbs = this.game.players.filter(p => p.alive && isHerbivore(p));
      if (remainingHerbs.length === 0 && !this.game.carnivoreCollapseRound && !this.runState.devOnShore) {
        this.game.carnivoreCollapseRound = roundNum + 3;
        this._addLog(`⚠️ 场上食草动物已全部灭绝！若不及时开辟新食物来源，食肉动物将在第 ${this.game.carnivoreCollapseRound} 回合初触发连带灭绝！`, "danger");
      }

      this._pushState(false);
      await this._sleep(450);
      if (!this.active) return;

      if (!me.alive) {
        this._devFail("starvation", "starvation");
        return;
      }

      // 若海纳鱼因回合末饥饿出局且玩家已捕食两种陆生动物，直接结算！
      if (this._devCheckShoreVictory()) {
        await this._finishDevonianSettlement();
        return;
      }

      // 7. 各阶段关键抉择触发判定
      // 阶段一 → 经历邓氏鱼压迫后触发第 1 次抉择
      if (this.runState.devStage === 1 && this.runState.devBranch === "ocean") {
        if ((roundNum >= 3 && me.hp <= 3.0) || roundNum >= 5) {
          await this._devRunChoice1(roundNum);
          return;
        }
      }

      // 阶段二 → 经历渗透压警报且回血达标（≥ 4.5 血且至少 2 回合）触发第 2 次抉择
      if (this.runState.devStage === 2 && !this.runState.devOsmoregChoice) {
        this.runState.devEstuaryRounds = (this.runState.devEstuaryRounds || 0) + 1;
        if (this.runState.devOsmoticWarned && ((this.runState.devEstuaryRounds >= 2 && me.hp >= 4.5) || (this.runState.devEstuaryRounds >= 4 && me.hp >= 2.5))) {
          await this._devRunChoice2(roundNum);
          return;
        }
        if (this.runState.devEstuaryRounds >= 5 && me.hp < 2.5) {
          this._devFail("stageGoalFailed", "stageGoalFailed", null, 1);
          return;
        }
      }

      // 阶段三完成第 3 次抉择后：若对手已在回合末出局，晋级阶段四
      if (this.runState.devStage === 3 && this.runState.devO2Choice && !this.game.players[1].alive) {
        this.runState.devStage = 4;
      }

      // 阶段四 → 等到场上仅剩 ≤ 1 只水生食草动物触发第 4 次抉择
      if (this.runState.devStage === 4 && this.runState.devStage4Entered && !this.runState.devFoodChoice) {
        if (remainingHerbs.length <= 1) {
          await this._devRunChoice4(roundNum);
          return;
        }
      }

      if (roundNum >= devonian.maxRounds) {
        this._devFail("timeout", "timeout");
        return;
      }

      this._runDevonianRound(roundNum + 1);
    }
  });

  Shared.registerChapter({
    id: CHAPTER_ID,
    dlcId: null,
    storeUrl: "",
    branch: null,
    bgmTrack: "devonian",
    bodyClasses: ["sc-campaign-devonian"],
    transientBodyClasses: ["sc-dev-deep", "sc-dev-anoxia", "sc-dev-estuary", "sc-dev-landing"],
    parasiteHighHpLock: false,
    competitiveRelease: true,
    isExtinctBoss: () => false,
    level: devonian,
    portraits: global.DEVONIAN_PORTRAITS || {},
    sceneArt: {
      dev_ocean: devArt.ocean,
      dev_dunkleosteus: devArt.dunkleosteus,
      dev_estuary: devArt.estuary,
      dev_anoxia: devArt.anoxia,
      dev_landing: devArt.landing,
      dev_fossil: devArt.fossil
    },
    specimenScenes: ["dev_fossil"],
    traitIcons: {
      "脊椎": SPINE_ICON,
      "spine": SPINE_ICON,
      "高效肾脏": KIDNEY_ICON,
      "efficient_kidney": KIDNEY_ICON,
      "尿素渗透调节": CIRCULATION_ICON,
      "厚壁循环": CIRCULATION_ICON,
      "thick_circulation": CIRCULATION_ICON,
      "原始肺": DEV_LUNG_ICON,
      "primitive_lung": DEV_LUNG_ICON,
      "高亲和血红蛋白": HB_ICON,
      "high_affinity_hb": HB_ICON,
      "密网鳃丝": DENSE_GILLS_ICON,
      "dense_gills": DENSE_GILLS_ICON,
      "承重四肢": LIMBS_ICON,
      "weight_bearing_limbs": LIMBS_ICON,
      "强力尾鳍": POWER_TAIL_ICON,
      "power_tail": POWER_TAIL_ICON,
      "登陆": LANDING_ICON,
      "landing": LANDING_ICON
    },
    initialGameConfig: {
      currentEraBuffs: [],
      currentEvent: "泥盆纪大逃杀",
      currentEventDesc: "鱼类时代的十字路口；在泥盆纪海域中站稳脚跟"
    },

    createRunState: () => ({
      devStage: 1,
      devBranch: "ocean",
      devMaxChoiceLevel: 0,
      devFirstWrongCp: null,
      devLastDamageCause: "",
      devDunkRevealed: false,
      devDunkAmbushReadyRound: -1,
      devDunkLastAmbushRound: -99,
      devEstuaryRounds: 0,
      devShallowsBonusReady: false,
      devOsmoticWarned: false,
      devOsmoregChoice: null,
      devHasKidney: false,
      devPostKidneyRounds: 0,
      devKellwasserWarned: false,
      devDeepHorrorShown: false,
      devO2Choice: null,
      devHasLung: false,
      devStage4Entered: false,
      devFoodChoice: null,
      devPostChoice4Rounds: 0,
      devHangenbergWarned: false,
      devHasLimbs: false,
      devHangenbergFired: false,
      devOnShore: false,
      devHyneriaFailShown: false,
      devShoreSpeciesHunted: new Set(),
      devAlgaeYield: 1,
      devLastReproRound: -99,
      devLastMigrateRound: -99,
      devLastAmbushRound: -99,
      devAmbushArmed: null,
      devPendingRepro: {},
      devPendingMigrateHeal: {}
    }),

    start: (engine, skipIntro = false) => {
      engine._prepareChapterStart(CHAPTER_ID, { recordGenericAttempt: true });
      engine.checkpoints = {};
      clearDevFxOverlays();
      setDevBodyTone("");
      if (global.Sound && typeof global.Sound.preloadBgm === "function") {
        global.Sound.preloadBgm("devonian");
      }
      warmArt(devArt.ocean, "high");
      warmArt(devArt.dunkleosteus, "high");
      if (skipIntro) {
        engine._beginMatch();
      } else {
        engine._playIntroSlide(0);
      }
    },

    onBeginMatch: (engine) => {
      if (global.Sound && global.Sound.currentTrackKey !== "devonian") {
        global.Sound.setBgmTrack("devonian", { fromGesture: true });
      }
      warmArt(devArt.dunkleosteus, "high");
      warmArt(devArt.estuary, "auto");
      warmArt(devArt.anoxia, "auto");
      warmArt(devArt.landing, "auto");
      warmArt(devArt.fossil, "auto");
      warmArt(devArt.kellwasserFx, "auto");
      warmArt(devArt.firstBreathFx, "auto");
      warmArt(devArt.hangenbergFx, "auto");
      warmArt(devArt.landingFx, "auto");
      engine._addLog("=== 泥盆纪大逃杀 3.82 亿年前 鱼类时代的十字路口 ===", "round");
      engine._addLog("你以早期肉鳍鱼真掌鳍鱼身份启程，前序纪元的 10 项特征已收入「已固化」清单。", "info");
      engine._emitBanner("era", "泥盆纪大逃杀", "鱼类时代的十字路口", "阶段一目标：在泥盆纪海洋中站稳脚跟");
      engine._pushState(true);
      engine._runDevonianRound(1);
    },

    getGoalText: (engine) => {
      const rs = engine.runState || {};
      const r = `${engine.game.roundNum}/${devonian.maxRounds}`;
      if (rs.devOnShore) {
        const hynDone = !engine.game.players[1]?.alive ? "✓" : "未完成";
        const speciesCount = rs.devShoreSpeciesHunted ? rs.devShoreSpeciesHunted.size : 0;
        return `最终目标：淘汰海纳鱼[${hynDone}] + 捕食岸边节肢动物[${speciesCount}/2种]（R${r}）`;
      }
      if (rs.devStage === 4) {
        return `阶段四目标：应对食物链告急，寻找新出路（R${r}）`;
      }
      if (rs.devStage === 3) {
        const rivalName = engine.game.players[1]?.name || "当前食肉对手";
        return rs.devO2Choice
          ? `阶段三目标：在缺氧水域中淘汰${rivalName}（R${r}）`
          : `阶段三目标：在新水域稳住生态位（R${r}）`;
      }
      if (rs.devStage === 2) {
        const place = rs.devBranch === "shallows" ? "近海浅滩" : "淡水河口";
        return `阶段二目标：在${place}休整回血至 ≥ 4.5（R${r}）`;
      }
      return `阶段一目标：在泥盆纪海洋中站稳脚跟（R${r}）`;
    },

    getBarTraitState: (engine) => {
      const me = engine.game.players[devonian.playerPid];
      const split = typeof engine._splitSolidifiedTraits === "function"
        ? engine._splitSolidifiedTraits(me)
        : { currentTraits: me?.traits || [], solidifiedTraits: [] };
      const curCount = split.currentTraits.length;
      const solCount = split.solidifiedTraits.length;
      const rs = engine.runState || {};
      return {
        iconKey: rs.devHasLimbs ? "dev_limbs" : (rs.devFoodChoice === "tail_speed" ? "dev_tail" : (rs.devHasLung ? "dev_lung" : "dev_fin")),
        iconHtml: rs.devHasLimbs ? LIMBS_ICON : (rs.devFoodChoice === "tail_speed" ? POWER_TAIL_ICON : (rs.devHasLung ? DEV_LUNG_ICON : FIN_ICON)),
        text: `本关特征(${curCount}) · 已固化(${solCount})`,
        urgent: false
      };
    },

    decorateCard: (engine, p, card) => {
      if (!p.alive && !p.isSelf && card._parts) {
        if (card._parts.hpNumber) card._parts.hpNumber.textContent = "已淘汰";
        if (card._parts.fossilSlot) {
          card._parts.fossilSlot.innerHTML = `<span class="fossil-stamp" aria-hidden="true">R${p.deathRound || engine.game.roundNum} 淘汰</span>`;
        }
      }
      if (isPlant(p) && !p.isInfiniteHp && p.hp > 6 && card._parts) {
        if (card._parts.hpNumber) card._parts.hpNumber.textContent = `${fmtHp(p.hp)}`;
        if (card._parts.hpBar) card._parts.hpBar.style.width = `${Math.min(100, Math.max(0, p.hp))}%`;
      }
      if (p.isSelf && card._parts && card._parts.attrs) {
        if (typeof engine._renderIconOnlyTraitRow === "function") {
          engine._renderIconOnlyTraitRow(p, card);
          return true;
        }
      }
      return false;
    },

    onTraitClick: () => {},

    getFailureView: (engine, reason, retryMode) => {
      const ch = getChapterLedger(engine.ledger, CHAPTER_ID);
      const maxLevel = (retryMode && typeof retryMode === "object" && typeof retryMode.devChoiceLevel === "number")
        ? retryMode.devChoiceLevel
        : (engine.runState.devMaxChoiceLevel || 0);
      const exactCp = retryMode && typeof retryMode === "object" ? retryMode.devExactCp : null;

      // 严格按回合从早到晚排列检查点；即死彩蛋仅推荐当前题，否则推荐最早错选点（firstWrongCp）
      const eligible = CP_ORDER
        .filter((key, idx) => (idx + 1) <= maxLevel && engine.checkpoints && engine.checkpoints[key]);
      let recommended = null;
      if (exactCp && eligible.includes(exactCp)) {
        recommended = exactCp;
      } else if (engine.runState.devFirstWrongCp && eligible.includes(engine.runState.devFirstWrongCp)) {
        recommended = engine.runState.devFirstWrongCp;
      }

      const customRetryHtml = eligible.map(key => {
        const label = CP_LABELS[key] || key;
        if (key === recommended) {
          return `<button type="button" data-dev-cp="${escapeHtml(key)}" class="sc-lobby-btn-primary px-4 py-2 rounded-xl text-xs sm:text-sm">${escapeHtml(label)}（推荐）</button>`;
        }
        return `<button type="button" data-dev-cp="${escapeHtml(key)}" class="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sky-100 text-xs transition">${escapeHtml(label)}</button>`;
      }).join("");

      return {
        scene: "dev_fossil",
        logSummary: `📜 演化日志已记录：第 ${ch.attempts} 次泥盆纪试错 已解锁观察笔记 ${ch.notes.length} 项`,
        restartLabel: "快速重开（跳过开场）",
        customRetryHtml,
        bindCustomEvents: (eng) => {
          document.querySelectorAll("[data-dev-cp]").forEach(btn => {
            btn.onclick = () => {
              safeSound("click");
              eng._hideCinema();
              resumeDevCheckpoint(eng, btn.dataset.devCp);
            };
          });
        }
      };
    },

    onExit: (engine) => {
      engine.checkpoints = {};
      clearDevFxOverlays();
      setDevBodyTone("");
      if (typeof engine._hideTraitHoverTip === "function") engine._hideTraitHoverTip();
    },

    readArchive: (ledger) => {
      const ch = getChapterLedger(ledger, CHAPTER_ID);
      const eggDefs = [
        { id: "migration_vent", key: "1B", label: "海底火山热泉", deathTitle: devonian.copy.deathReasons.ventEgg.title },
        { id: "osmoreg_salt_mud", key: "2C", label: "狂吞河底咸泥与贝壳碎渣补盐", deathTitle: devonian.copy.deathReasons.eggSaltMud.title },
        { id: "o2_hold_breath", key: "3A", label: "紧闭鳃盖硬憋过黑潮", deathTitle: devonian.copy.deathReasons.eggHoldBreath.title },
        { id: "food_estivation", key: "4B", label: "降低代谢并钻泥结茧休眠", deathTitle: devonian.copy.deathReasons.wrongFoodEstivation.title }
      ];
      const allChoices = eggDefs.map(item => ({
        ...item,
        unlocked: (ch.choices || []).includes(item.id)
      }));
      const collected = allChoices.filter(c => c.unlocked);
      const miracles = (devonian.miracles || []).map(m => ({
        ...m,
        unlocked: (ch.miracles || []).includes(m.id)
      }));
      const allDevonianClearTraits = [
        "脊椎", "初生颌", "颌齿", "髓鞘", "成对鼻孔", "颈关节雏形",
        "三对半规管", "高效肾脏", "原始肺", "承重四肢", "登陆"
      ];
      return {
        attempts: ch.attempts,
        cleared: ch.cleared,
        allChoices,
        collected,
        totalChoices: allChoices.length,
        choiceTitle: "泥盆纪 错误选项图鉴",
        choiceCountLabel: "已解锁错误选项",
        miracles,
        notesTitle: "泥盆纪演化观察笔记",
        notes: [
          { title: "古生代原味水煮鱼", unlocked: ch.notes.includes("ventEgg"), text: "生境迁徙逃向海底热泉，亲身验证常温鱼类不适合泡火山温泉。" },
          { title: "泥盆纪食土养生家", unlocked: ch.notes.includes("eggSaltMud"), text: "水体适应抉择中狂吞河底咸泥补盐，结果在肠梗阻与水肿中定格成化石。" },
          { title: "泥盆纪憋气冠军", unlocked: ch.notes.includes("eggHoldBreath"), text: "缺氧黑潮中试图靠紧闭鳃盖无氧硬憋，结果被乳酸酸成了泥盆纪闭气纪录。" },
          { title: "睡美鱼", unlocked: ch.notes.includes("wrongFoodEstivation"), text: "钻泥结茧成功熬过干涸，却因睡得太香彻底错过了离开水域的窗口。" },
          { title: "回马枪", unlocked: ch.notes.includes("shallowsCollapse"), text: "退守近海浅滩，在礁盘崩盘与外海邓氏鱼巡弋袭扰中血量归零。" },
          { title: "水肿患者", unlocked: ch.notes.includes("wrongOsmoregCirculation"), text: "未演化高效肾脏而套用血液保尿素方案硬扛低渗水体，最终在慢性水肿中倒下。" },
          { title: "无氧黑水的窒息陷阱", unlocked: ch.notes.includes("wrongO2Hemoglobin"), text: "未演化原始肺而选高亲和血红蛋白，最终在缺氧黑潮与波尔效应受阻中耗尽体力。" },
          { title: "在水里溺死的鱼", unlocked: ch.notes.includes("wrongFoodTail"), text: "未演化承重四肢而靠强力尾鳍在退水泥滩搏命，最终因扑空与离水失水搁浅。" },
          { title: "以卵击石", unlocked: ch.notes.includes("dunkCompete"), text: "在泥盆纪海洋主动向盾皮鱼霸主邓氏鱼发起种间竞争，直接被对方当成了开胃点心。" },
          { title: "铡刀颌板下的亡魂", unlocked: ch.notes.includes("dunkleosteusDeath"), text: "第一阶段未能稳住血线或防住邓氏鱼的捕食与潜行伏击，提前化作海底化石。" },
          { title: "寄生吸虫的移动餐车", unlocked: ch.notes.includes("parasiteDrainedDev"), text: "被寄生虫锁定吸血后未能及时做自我清洁，在激战间隙被这位小小房客拿了最后一击。" },
          { title: "折戟浅水霸主之争", unlocked: ch.notes.includes("rivalDuelKO"), text: "在近海浅滩或淡水河口与裂口鲨、河口棘鱼的正面种间竞争中耗尽体力出局。" },
          { title: "和海纳鱼抢饭碗", unlocked: ch.notes.includes("hyneriaShowdownKO") || ch.notes.includes("hyneriaCompete"), text: "向巨型肉鳍鱼霸主海纳鱼发起种间竞争，在泥潭角力中遗憾落败。" },
          { title: "慢了一步的河口休整", unlocked: ch.notes.includes("stageGoalFailed"), text: "进入新水域后迟迟未能把血量稳住，在环境剧变到来前错失了休整窗口。" },
          { title: "吃绝户的代价", unlocked: ch.notes.includes("collapseDeath"), text: "场上食草动物被彻底清空且 3 回合内未能恢复，触发食物链崩溃连带出局。" },
          { title: "挑食的肉鳍鱼", unlocked: ch.notes.includes("starvation"), text: "在危机四伏的泥盆纪水域里连续两回合未能成功捕食，硬生生把自己饿成了化石。" },
          { title: "站在岸边却忘了捕猎", unlocked: ch.notes.includes("timeout"), text: "熬到第 28 回合上限仍未完成淘汰海纳鱼与捕食两种陆生节肢动物的目标。" }
        ],
        traitHint: "正史全对通关后获得【登陆】，保留全部陆生通用特征并清空水生专属特征，解锁石炭纪。",
        traits: ch.cleared ? allDevonianClearTraits : []
      };
    }
  });
})(window);
