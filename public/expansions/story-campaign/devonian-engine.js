// ============================================================================
// 《竞生岛》单机剧情战役 第四关：泥盆纪大逃杀 状态机模块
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
    LUNG_ICON,
    warmArt,
    buildSceneHtml
  } = Shared;

  const CHAPTER_ID = "devonian";
  const devArt = devonian.art || {};

  // 本关新增进化特征 SVG 图标
  const KIDNEY_ICON = `
    <svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true">
      <path d="M13 4c-5 0-8 4-7 9 1 4 5 6 8 4 2-1 2-4 1-6-1-2 1-4 0-6-1-1-1-1-2-1z" fill="#3a2926" stroke="#f2b880" stroke-width="1.3"/>
      <path d="M23 4c5 0 8 4 7 9-1 4-5 6-8 4-2-1-2-4-1-6 1-2-1-4 0-6 1-1 1-1 2-1z" fill="#3a2926" stroke="#f2b880" stroke-width="1.3"/>
      <path d="M18 11v8" stroke="#7dd3fc" stroke-width="1.3" stroke-linecap="round"/>
    </svg>`;

  const LIMBS_ICON = `
    <svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true">
      <path d="M5 10c6-2 13-2 20 0" fill="none" stroke="#e5c787" stroke-width="2.1" stroke-linecap="round"/>
      <path d="M12 10l-3 7m0 0l-3 2m3-2l1 3m-1-3l3 2" fill="none" stroke="#f5d996" stroke-width="1.4" stroke-linecap="round"/>
      <path d="M23 10l3 7m0 0l-2 2m2-2l1 3m-1-3l3 1" fill="none" stroke="#f5d996" stroke-width="1.4" stroke-linecap="round"/>
    </svg>`;

  const LANDING_ICON = `
    <svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true">
      <path d="M2 16c6-2 10 1 16-2 6-3 10-3 16-2v8H2z" fill="#2c3a27" stroke="#c8d88a" stroke-width="1.1"/>
      <path d="M16 12l3-6 4 2m-4-2l-4 3" fill="none" stroke="#fde68a" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="24" cy="7" r="2.2" fill="#fde68a"/>
    </svg>`;

  // 泥盆纪角色介绍专属进化特征（仅在开场/登场介绍弹窗展示，不展示属性）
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
    cp_choice2: "回到第 2 次抉择（淡水适应）",
    cp_choice3: "回到第 3 次抉择（氧气利用）",
    cp_choice4: "回到第 4 次抉择（寻找食物来源）"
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
    slotPlayer.taxonomicGroup = spec.taxonomicGroup || slotPlayer.taxonomicGroup;
    slotPlayer.hp = spec.hp;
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
            <div class="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
              ${cfg.options.map(opt => `
                <button type="button" class="sc-milestone-option" data-dev-choice="${escapeHtml(opt.key)}">
                  <div class="text-xs sm:text-sm text-amber-200">${escapeHtml(opt.label)}</div>
                  <div class="text-[11px] text-slate-300 mt-0.5 leading-snug">${escapeHtml(opt.sub)}</div>
                </button>
              `).join("")}
            </div>
          </div>
        </div>
      `);
      document.querySelectorAll("[data-dev-choice]").forEach(btn => {
        btn.onclick = () => {
          safeSound("click");
          engine._hideCinema();
          resolve(btn.dataset.devChoice);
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
      bodyTone: ["sc-dev-deep", "sc-dev-anoxia", "sc-dev-estuary", "sc-dev-landing"].find(c => document.body.classList.contains(c)) || ""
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
    // 严格清除比目标检查点更靠后的所有检查点，杜绝跨级跳选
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
    // 全屏动画 1：近海浅滩场外邓氏鱼破浪补刀（-1 伤）
    async _playDevOffboardDunkStrike() {
      if (typeof document === "undefined" || !document.body || !document.createElement) return;
      safeSound("event");
      clearDevFxOverlays();
      const el = document.createElement("div");
      el.className = "sc-dev-fx-overlay sc-dev-dunk-raid";
      el.innerHTML = `
        <div class="sc-dev-dunk-card">
          <img src="${devArt.dunkleosteus}" alt="邓氏鱼破浪杀出" />
          <div class="sc-dev-dunk-caption">
            <div class="text-[11px] tracking-[0.14em] uppercase text-amber-300">场外突袭 邓氏鱼杀回浅滩</div>
            <div class="text-sm sm:text-base mt-1 text-[#fff4d4] font-serif-title">巨型骨质颌板从浅滩外缘猛然扑下（-1 血）！</div>
          </div>
        </div>
      `;
      document.body.appendChild(el);
      await this._sleep(2300);
      el.remove();
    },

    // 全屏油画动画 1B：邓氏鱼首次霸主压境
    async _playDevDunkRevealFx() {
      if (typeof document === "undefined" || !document.body || !document.createElement) return;
      safeSound("event");
      this._shakeBoard();
      clearDevFxOverlays();
      const imgUrl = devArt.dunkleosteus || "/expansions/story-campaign/scene-dev-dunkleosteus.webp?v=1";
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
          <div class="sc-oil-fx-sub">体长六米的泥盆纪重甲巨兽从暗流中猛然压下</div>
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
          <div class="sc-oil-fx-sub">南半球冰川锁住海量海水 淡水河口剧烈退水干涸</div>
        </div>
      `;
      (document.getElementById("landscape-shell") || document.body).appendChild(fx);
      await this._sleep(3000);
      fx.remove();
    },

    // 全屏油画动画 4：终局震撼登陆演出（脊椎动物傲视群雄 + 特征大清洗 + 铸就【登陆】）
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
      await this._sleep(3500);
      fx.remove();
    },

    // 单页剧情 + 🔬 科普卡片弹窗（用于围心腔科普、汉根贝格事件等）
    _showDevScienceModal(cfg) {
      return new Promise(resolve => {
        safeSound("click");
        this._showCinemaHtml(`
          <div class="sc-cinema-stage">
            ${buildSceneHtml(cfg.scene || "dev_estuary")}
            <div class="sc-cinema-body">
              <div class="text-[11px] tracking-[0.14em] uppercase text-amber-300">${escapeHtml(cfg.kicker || "")}</div>
              <h2 class="text-lg sm:text-xl text-[#fff5dd] font-serif-title mt-1">${escapeHtml(cfg.title || "")}</h2>
              <p class="mt-2 text-xs sm:text-sm text-[#e6f0ed] leading-relaxed whitespace-pre-line">${escapeHtml(cfg.body || "")}</p>
              ${cfg.scienceBody ? `
                <div class="mt-3 p-2.5 rounded-xl bg-emerald-950/50 border border-emerald-400/35">
                  <div class="text-xs text-emerald-300">🔬 ${escapeHtml(cfg.scienceTitle || "生物学背景")}</div>
                  <p class="text-xs text-[#d6ebe2] mt-1 leading-relaxed whitespace-pre-line">${escapeHtml(cfg.scienceBody)}</p>
                </div>
              ` : ""}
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

    // 海纳鱼尝试捕食陆生动物失败清晰动画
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
          <div class="text-xs text-rose-200 mt-1.5">它沉重的身躯无法爬上泥岸——海纳鱼已经彻底失去了所有食物来源！</div>
        </div>
      `;
      document.body.appendChild(el);
      await this._sleep(1900);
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

    _devFail(reasonKey, noteKey = null, choiceRecordKey = null, choiceLevel = null) {
      if (noteKey) recordDevNote(this, noteKey);
      if (choiceRecordKey) recordDevChoice(this, choiceRecordKey);
      this.game.myPrompt = null;
      const reason = devonian.copy.deathReasons[reasonKey] || devonian.copy.deathReasons.freePlay;
      const lvl = choiceLevel != null ? choiceLevel : (this.runState.devMaxChoiceLevel || 0);
      this._showFailureScreen(reason, { devFailureKey: reasonKey, devChoiceLevel: lvl });
    },

    _devCheckPlayerDead(fallbackReasonKey = "freePlay") {
      const me = this.game.players[devonian.playerPid];
      if (!me || me.alive) return false;
      this._devFail(fallbackReasonKey, fallbackReasonKey);
      return true;
    },

    async _devDunkleosteusHuntPlayer(undefendable = false, isAmbushStrike = false) {
      const dunk = this.game.players[1];
      const me = this.game.players[devonian.playerPid];
      if (!dunk || !dunk.alive || !me || !me.alive) return;

      if (isAmbushStrike) {
        this._emitPredation(dunk.pid, me.pid, "潜行伏击 -3", "attack");
        applyHpDelta(me, -3);
        applyHpDelta(dunk, 2);
        this._markFed(dunk);
        this._addLog(`🥷 邓氏鱼从暗流中暴起发动潜行伏击！无视防御重创了你（你 -3 → ${fmtHp(me.hp)}，邓氏鱼 +2 → ${fmtHp(dunk.hp)}）！`, "danger");
        this._shakeBoard();
        if (me.hp <= 0) this._devKillPlayer(me);
        this._pushState(false);
        await this._sleep(900);
        return;
      }

      this._emitPredation(dunk.pid, me.pid, undefendable ? "不可防御捕食" : "捕食", "attack");
      this._addLog(`🦈 邓氏鱼直接对你发动了${undefendable ? "不可防御的" : ""}捕食！`, "danger");
      this._pushState(false);

      if (undefendable) {
        const dmg = 1;
        applyHpDelta(me, -dmg);
        applyHpDelta(dunk, 1);
        this._markFed(dunk);
        this._addLog(`💥 邓氏鱼的骨质颌板重重咬中了你（你 -${dmg} → ${fmtHp(me.hp)}，邓氏鱼 +1 → ${fmtHp(dunk.hp)}）！`, "danger");
        this._shakeBoard();
        if (me.hp <= 0) this._devKillPlayer(me);
        this._pushState(false);
        await this._sleep(750);
      } else {
        const isR1Dunk = this.game.roundNum === 1;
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
          const r = Math.random();
          if (!isR1Dunk && r < 0.25) {
            this._emitAction(me.pid, dunk.pid, "defense", "shield", "防御大成功！", "defense");
            this._addLog(`🛡️ 你触发防御大成功！免受伤害且邓氏鱼本回合捕食失败！`, "heal");
          } else {
            const dmg = isR1Dunk ? (r < 0.5 ? 1 : 2) : (r < 0.75 ? 1 : 2);
            applyHpDelta(me, -dmg);
            applyHpDelta(dunk, 1);
            this._markFed(dunk);
            this._addLog(`🛡️ 你发动防御但仍受骨质颌板冲击（你 -${dmg} → ${fmtHp(me.hp)}，邓氏鱼 +1 → ${fmtHp(dunk.hp)}）。`, "danger");
            this._shakeBoard();
            if (me.hp <= 0) this._devKillPlayer(me);
          }
        } else if (reaction === "counter") {
          applyHpDelta(me, -2);
          this._emitAction(me.pid, dunk.pid, "attack", "sword", "💥 绝地反击！", "desperate_counter");
          this._addLog(`💥 你发动绝地反击！自身 -2 → ${fmtHp(me.hp)}，阻断了邓氏鱼回血！`, "danger");
          this._shakeBoard();
          if (me.hp <= 0) this._devKillPlayer(me);
        } else {
          applyHpDelta(me, -1);
          applyHpDelta(dunk, 1);
          this._markFed(dunk);
          this._addLog(`💥 你未作规避，承受了邓氏鱼的捕食（你 -1 → ${fmtHp(me.hp)}，邓氏鱼 +1 → ${fmtHp(dunk.hp)}）。`, "danger");
          this._shakeBoard();
          if (me.hp <= 0) this._devKillPlayer(me);
        }
        this._pushState(false);
        await this._sleep(650);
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
      this.runState.devMaxChoiceLevel = 1;
      saveDevCheckpoint(this, "cp_choice1", roundNum, "第 1 次抉择：生境迁徙前");
      const picked = await showChoiceModal(this, devonian.choices.migration, "dev_dunkleosteus");
      if (!this.active) return;

      if (picked === "vent") {
        if (!this.runState.devFirstWrongCp) this.runState.devFirstWrongCp = "cp_choice1";
        this._devFail("ventEgg", "ventEgg", "migration_vent", 1);
        return;
      }

      if (picked === "deep") {
        if (!this.runState.devFirstWrongCp) this.runState.devFirstWrongCp = "cp_choice1";
        this.runState.devBranch = "deep";
        this.runState.devWrongBranchRounds = 0;
        setDevBodyTone("sc-dev-deep");
        this.game.currentEvent = "泥盆纪深海";
        this.game.currentEventDesc = "你潜入了光线昏暗的深海，暂时摆脱了浅海霸主";
        this.game.players[1].alive = false;
        this.game.players[1].hp = 0;
        this.game.players[1].deathRound = roundNum;
        this._addLog("🌊 你带领种群潜入蔚蓝深海，暂时甩开了邓氏鱼。", "round");
        this._pushState(false);
        await this._showNarrativeModal(devonian.copy.deepEntered);
        if (!this.active) return;
        this._runDevonianRound(roundNum + 1);
        return;
      }

      if (picked === "shallows") {
        if (!this.runState.devFirstWrongCp) this.runState.devFirstWrongCp = "cp_choice1";
        this.runState.devBranch = "shallows";
        this.runState.devWrongBranchRounds = 0;
        cloneSpecIntoSlot(this.game.players[1], devonian.stageRosters.shallowsCarnivore);
        this.game.currentEvent = "近海浅滩礁盘";
        this.game.currentEventDesc = "裂口鲨接管了浅滩食肉生态位，礁盘暗流涌动";
        this._addLog("🌊 你退守至近海浅滩，食肉竞争对手换成了敏捷的裂口鲨。", "round");
        this._pushState(false);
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

      // 正解：淡水河口
      this.runState.devBranch = "estuary";
      this.runState.devStage = 2;
      this.runState.devEstuaryRounds = 0;
      this.runState.devDunkAmbushReadyRound = -1;
      setDevBodyTone("sc-dev-estuary");
      for (const [pidStr, spec] of Object.entries(devonian.stageRosters.estuaryStage2)) {
        cloneSpecIntoSlot(this.game.players[Number(pidStr)], spec);
      }
      this.game.currentEvent = "淡水河口休整期";
      this.game.currentEventDesc = "摆脱海洋巨兽后，尽快在河口恢复血量并站稳脚跟";
      this._addLog("🌿 你溯游进入淡水河口，彻底甩开了海生邓氏鱼！", "heal");
      this._emitBanner("era", "阶段二 淡水河口", "摆脱海生霸主 休整回血", "目标：将血量恢复至 5 点及以上");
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
      this.runState.devMaxChoiceLevel = 2;
      saveDevCheckpoint(this, "cp_choice2", roundNum, "第 2 次抉择：淡水适应革新前");
      const picked = await showChoiceModal(this, devonian.choices.osmoregulation, "dev_estuary");
      if (!this.active) return;

      if (picked !== "kidney") {
        if (!this.runState.devFirstWrongCp) this.runState.devFirstWrongCp = "cp_choice2";
        const map = {
          locomotion: "wrongOsmoregLocomotion",
          circulation: "wrongOsmoregCirculation",
          respiration: "wrongOsmoregRespiration"
        };
        const rk = map[picked] || "wrongOsmoregLocomotion";
        this._devFail(rk, rk, `osmoreg_${picked}`, 2);
        return;
      }

      const me = this.game.players[devonian.playerPid];
      me.traits.push({
        id: "efficient_kidney",
        name: "高效肾脏",
        desc: "升级版淡水过滤器，能迅速排掉多余的水分，同时留住体内盐分。"
      });
      this.runState.devHasKidney = true;
      this.runState.devStage = 3;
      this.runState.devPostKidneyRounds = 0;
      this._addLog("🧬 你完成了泌尿系统革新，获得进化特征【高效肾脏】！", "heal");
      this._pushState(false);
      await this._showDevScienceModal(devonian.copy.kidneySuccess);
      if (!this.active) return;
      this._runDevonianRound(roundNum + 1);
    },

    async _devRunChoice3(roundNum) {
      this.runState.devMaxChoiceLevel = 3;
      saveDevCheckpoint(this, "cp_choice3", roundNum, "第 3 次抉择：氧气利用革新前");
      const picked = await showChoiceModal(this, devonian.choices.oxygen, "dev_anoxia");
      if (!this.active) return;

      if (picked !== "lung") {
        if (!this.runState.devFirstWrongCp) this.runState.devFirstWrongCp = "cp_choice3";
        const map = {
          hemoglobin: "wrongO2Hemoglobin",
          rbc: "wrongO2Rbc",
          heart_gill: "wrongO2HeartGill"
        };
        const rk = map[picked] || "wrongO2Hemoglobin";
        this._devFail(rk, rk, `o2_${picked}`, 3);
        return;
      }

      const me = this.game.players[devonian.playerPid];
      me.traits.push({
        id: "primitive_lung",
        name: "原始肺",
        desc: "由鱼鳔变来的简易肺，可以浮出水面直接呼吸空气，不怕水里缺氧。"
      });
      this.runState.devHasLung = true;
      this.runState.devAmbushArmed = null;
      // 选对第 3 次选择后，屏幕亮度恢复正常！
      setDevBodyTone("sc-dev-estuary");
      this.game.currentEvent = "河口缺氧波及";
      this.game.currentEventDesc = "你凭【原始肺】免疫缺氧，水下其他鱼类每回合受到缺氧消耗；淘汰河口棘鱼！";
      this._addLog("🫁 你演化出【原始肺】，视野重归清明！水下其他生物每回合将受到缺氧波及。", "heal");
      this._pushState(false);
      await this._playDevFirstBreathFx();
      if (!this.active) return;
      await this._showDevScienceModal(devonian.copy.lungSuccess);
      if (!this.active) return;
      this._runDevonianRound(roundNum + 1);
    },

    async _devRunChoice4(roundNum) {
      this.runState.devMaxChoiceLevel = 4;
      saveDevCheckpoint(this, "cp_choice4", roundNum, "第 4 次抉择：寻找食物来源前");
      const picked = await showChoiceModal(this, devonian.choices.foodSource, "dev_estuary");
      if (!this.active) return;

      this.runState.devFoodChoice = picked;
      this.runState.devPostChoice4Rounds = 0;

      if (picked === "limbs") {
        const me = this.game.players[devonian.playerPid];
        me.traits.push({
          id: "weight_bearing_limbs",
          name: "承重四肢",
          desc: "由鱼鳍变成的带脚趾四肢，能在浅水烂泥和湿润岸边撑起身体爬行。"
        });
        this.runState.devHasLimbs = true;
        this._addLog("🦴 你将偶鳍改造为【承重四肢】，开始向水际泥岸试探！", "heal");
        this._pushState(false);
        await this._showNarrativeModal(devonian.copy.limbsReady);
      } else if (picked === "tail_speed") {
        if (!this.runState.devFirstWrongCp) this.runState.devFirstWrongCp = "cp_choice4";
        this._addLog("💨 你强化了尾鳍与流线型躯干，试图加速在河道里与海纳鱼抢食。", "info");
      } else if (picked === "benthic_crusher") {
        if (!this.runState.devFirstWrongCp) this.runState.devFirstWrongCp = "cp_choice4";
        this._addLog("🪨 你强化了厚重齿板与底栖构型，贴着河底啃食有机碎屑维生。", "info");
      } else if (picked === "estivation") {
        if (!this.runState.devFirstWrongCp) this.runState.devFirstWrongCp = "cp_choice4";
        this._addLog("💤 你大幅压低代谢，钻入河底湿泥分泌黏液结茧休眠。", "info");
      }

      if (!this.active) return;
      this._pushState(false);
      this._runDevonianRound(roundNum + 1);
    },

    async _devTriggerHangenberg(roundNum) {
      this.runState.devHangenbergFired = true;
      const choice = this.runState.devFoodChoice;
      // 慢速蓝色地质进度条 + 全屏汉根贝格海退演出
      await this._playDevHangenbergSlowFx();
      if (!this.active) return;

      this._emitBanner("event", "汉根贝格事件 海平面骤降", "突发冰川降临", "河口剧烈退水，水生食物链彻底瓦解");
      this._addLog("❄️ 突发汉根贝格事件！全球海平面骤降，淡水河口瞬间剧烈退水干涸！", "danger");
      this._shakeBoard();
      this._pushState(false);

      // 无论选对选错，先弹出“汉根贝格事件”独立科普弹窗，明确交代这是此前未预料到的灾变
      await this._showDevScienceModal(devonian.copy.hangenbergUnexpectedModal);
      if (!this.active) return;

      if (choice !== "limbs") {
        const map = {
          tail_speed: "wrongFoodTail",
          benthic_crusher: "wrongFoodBenthic",
          estivation: "wrongFoodEstivation"
        };
        const rk = map[choice] || "wrongFoodTail";
        this._devFail(rk, rk, `food_${choice}`, 4);
        return;
      }

      // 选对【承重四肢】：爬上泥岸，海纳鱼保留健康血量并在后续回合尝试捕食陆生动物失败！
      setDevBodyTone("sc-dev-landing");
      this.runState.devOnShore = true;
      this.runState.devHyneriaFailShown = false;
      this.game.carnivoreCollapseRound = null;
      this.game.currentEvent = "汉根贝格退水 泥岸决战";
      this.game.currentEventDesc = "淘汰困在泥潭中的海纳鱼，并向肺马陆与原始蝎子证明你的统治力！";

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
        hyneria.roundsSinceFed = 1; // 让它多活几回合，清晰展现捕食陆生动物失败与饥饿落幕
        hyneria.talent = "被困在干涸浅泥潭中的傲慢巨兽；水里已无猎物，又爬不上陆地，只能在饥饿与你的种间竞争中走向终结";
      }

      this._addLog("🐾 你撑起【承重四肢】爬上湿润泥岸！肺马陆与泥盆纪原始蝎子出现在你的视野中！", "heal");
      this._pushState(true);
      await this._showNarrativeModal(devonian.copy.shoreArrivalModal);
    },

    _devCheckShoreVictory() {
      if (!this.runState.devOnShore) return false;
      const hyneria = this.game.players[1];
      const hyneriaOut = !hyneria || !hyneria.alive;
      const huntedSet = this.runState.devShoreSpeciesHunted || new Set();
      return hyneriaOut && huntedSet.size >= 2;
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
      this._addLog("🏆 泥盆纪大逃杀通关！已获得里程碑进化特征【登陆】，并一次性清空所有水生专属特征！", "heal");
      this._pushState(false);

      // 播放震撼终局登陆全屏动画
      await this._playDevLandingEpicFx();
      if (!this.active) return;

      // 跳出通关文案时播放获胜音效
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
                <div class="mt-2.5 p-2.5 rounded-xl bg-emerald-950/50 border border-emerald-400/35">
                  <div class="text-xs text-emerald-300">🔬 ${escapeHtml(v.scienceTitle)}</div>
                  <p class="text-xs text-[#d6ebe2] mt-1 leading-relaxed">${escapeHtml(v.scienceBody)}</p>
                </div>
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
                <div class="flex items-center gap-2">
                  <button type="button" id="sc-dev-win-replay" class="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sky-100 text-xs transition">重温泥盆纪大逃杀</button>
                  <button type="button" id="sc-dev-win-exit" class="sc-lobby-btn-primary px-5 py-2 rounded-xl text-sm">保存特征并返回大厅</button>
                </div>
              </div>
            </div>
          `);
          const prevBtn = document.getElementById("sc-dev-win-prev");
          if (prevBtn) prevBtn.onclick = () => { safeSound("click"); renderWinPage(0); };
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

      // R1 开局：仿照志留纪，用非遮挡箭头小弹窗逐个介绍初始在场角色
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

      // 检查生态崩溃连带灭绝倒计时（未到汉根贝格前若食草全灭满 3 回合则连带灭绝）
      if (this.game.carnivoreCollapseRound && roundNum >= this.game.carnivoreCollapseRound && !this.runState.devOnShore && !this.runState.devFoodChoice) {
        this._addLog("💥 食草动物灭绝已满 3 回合，食肉动物触发连带灭绝！", "danger");
        this._devKillPlayer(me);
        this._pushState(false);
        this._devFail("collapseDeath", "collapseDeath");
        return;
      }

      // 阶段三：第 2 次选对后，先正常亮度玩 2 个回合，第 3 回合初再播放缺氧黑潮演出 + “亲戚带来海洋消息”弹窗 + 第 3 次选择！
      if (this.runState.devStage === 3 && !this.runState.devHasLung && !this.runState.devDeepHorrorShown) {
        this.runState.devPostKidneyRounds = (this.runState.devPostKidneyRounds || 0) + 1;
        if (this.runState.devPostKidneyRounds >= 3) {
          this.runState.devDeepHorrorShown = true;
          setDevBodyTone("sc-dev-anoxia");
          this.game.currentEvent = "泥盆纪海洋富营养化事件";
          this.game.currentEventDesc = "凯尔瓦塞缺氧浪潮席卷海洋，淡水河口也即将沦陷";
          await this._playDevAnoxiaWaveFx();
          if (!this.active) return;
          this._emitBanner("event", "凯尔瓦塞事件 海洋富营养化", "来自海洋的噩耗", "淡水河口溶解氧急速下跌");
          this._pushState(false);
          await this._showNarrativeModal(devonian.copy.deepSeaHorrorModal);
          if (!this.active) return;
          await this._devRunChoice3(roundNum);
          return;
        }
      }

      // 阶段四初：河口棘鱼被淘汰后，海纳鱼登场 + 新来残血食草 + 藻类减产
      if (this.runState.devStage === 4 && !this.runState.devStage4Entered) {
        this.runState.devStage4Entered = true;
        this.runState.devAlgaeYield = 0.5;
        setDevBodyTone("sc-dev-estuary");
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
        this.game.currentEvent = "泥盆纪河口动荡";
        this.game.currentEventDesc = "海纳鱼清扫残血新来食草动物，藻类减产（进食仅 +0.5 血）";
        this._emitBanner("era", "阶段四 食物链告急", "海纳鱼降临 残血新难民涌入", "目标：寻找食物来源");
        this._pushState(true);
        await this._showNarrativeModal(devonian.copy.stage4Arrival);
        if (!this.active) return;
      }

      // 错误分支（深海）：减缓掉血速度，给玩家 3–4 回合窒息体验，且保证活不到第 2 次选择
      if (this.runState.devBranch === "deep") {
        this.runState.devWrongBranchRounds += 1;
        if (this.runState.devWrongBranchRounds === 2) {
          setDevBodyTone("sc-dev-anoxia");
          this.game.currentEvent = "泥盆纪海洋富营养化事件";
          this.game.currentEventDesc = "深海沦为缺氧黑页岩死亡区，每回合持续缺氧扣血";
          await this._playDevAnoxiaWaveFx();
          if (!this.active) return;
          this._emitBanner("event", "泥盆纪海洋富营养化事件", "深海缺氧黑页岩爆发", "溶解氧归零，持续窒息扣血");
          await this._showNarrativeModal(devonian.copy.deepAnoxiaHit);
          if (!this.active) return;
        }
        if (this.runState.devWrongBranchRounds >= 2) {
          const lossTable = { 2: 1, 3: 1.5, 4: 2, 5: 3 };
          const loss = lossTable[this.runState.devWrongBranchRounds] || 3.5;
          applyHpDelta(me, -loss);
          this._addLog(`☠️ 深海缺氧黑页岩持续吞噬着你的生机（你 -${loss} → ${fmtHp(me.hp)}）！`, "danger");
          this._shakeBoard();
          if (me.hp <= 0) {
            this._devKillPlayer(me);
            this._pushState(false);
            this._devFail("deepAnoxia", "deepAnoxia", "migration_deep", 1);
            return;
          }
          this._pushState(false);
        }
      } else if (this.runState.devBranch === "shallows") {
        // 错误分支（近海浅滩）：先因缺氧缓慢扣血，血量压至 ≤ 1 后由场外邓氏鱼小动画 -1 伤精准补刀！
        this.runState.devWrongBranchRounds += 1;
        if (this.runState.devWrongBranchRounds === 2) {
          this.runState.devAlgaeYield = 0.5;
          setDevBodyTone("sc-dev-anoxia");
          this.game.currentEvent = "浅滩礁盘崩盘";
          this.game.currentEventDesc = "海平面波动、藻类断崖枯竭，浅滩水体持续缺氧";
          this._emitBanner("event", "浅海礁盘崩盘", "海平面波动 藻类断崖", "浅滩缺氧蔓延，生机持续流失");
          await this._showNarrativeModal(devonian.copy.shallowsCollapse);
          if (!this.active) return;
        }
        if (this.runState.devWrongBranchRounds >= 2) {
          const oxyLoss = this.runState.devWrongBranchRounds >= 4 ? 1.5 : 1;
          applyHpDelta(me, -oxyLoss);
          this._addLog(`🌫️ 浅滩缺氧与礁盘枯竭令你流失生命（你 -${oxyLoss} → ${fmtHp(me.hp)}）。`, "danger");
          if (me.hp <= 0) me.hp = 1; // 留 1 血交给场外邓氏鱼动画补刀！
          this._pushState(false);

          if (me.hp <= 1 || this.runState.devWrongBranchRounds >= 5) {
            if (me.hp > 1) me.hp = 1;
            this._pushState(false);
            await this._playDevOffboardDunkStrike();
            if (!this.active) return;
            applyHpDelta(me, -1);
            this._addLog("🦈 场外的邓氏鱼破浪杀出，对你发动捕食（-1 血 → 0）！", "danger");
            this._shakeBoard();
            this._devKillPlayer(me);
            this._pushState(false);
            this._devFail("shallowsCollapse", "shallowsCollapse", "migration_shallows", 1);
            return;
          }
        }
      }

      // 阶段三有【原始肺】后：屏幕已恢复正常亮度，水下其他动物每回合受 -0.5 缺氧波及
      if (this.runState.devStage === 3 && this.runState.devHasLung) {
        this._addLog("🌫️ 河口水体持续缺氧：你凭【原始肺】呼吸空气毫发无伤，不适应低氧的河口棘鱼等水下生物承受 -1 血缺氧消耗。", "info");
        for (const p of this.game.players) {
          if (p.alive && isAnimal(p) && !p.isSelf) {
            applyHpDelta(p, -1);
            if (p.hp <= 0) this._devKillPlayer(p);
          }
        }
        // 若河口棘鱼刚好死于回合初缺氧，立刻晋级阶段四！
        if (!this.game.players[1].alive) {
          this.runState.devStage = 4;
          this._addLog("🏆 河口棘鱼在缺氧消耗中彻底淘汰！", "heal");
          this._pushState(false);
          await this._sleep(500);
          if (!this.active) return;
          this._runDevonianRound(roundNum + 1);
          return;
        }
      }

      // 阶段四第 4 次选择后：完整打满 2 个回合（第 3 个回合初触发汉根贝格事件！）
      if (this.runState.devFoodChoice && !this.runState.devHangenbergFired) {
        this.runState.devPostChoice4Rounds += 1;
        if (this.runState.devPostChoice4Rounds >= 3) {
          await this._devTriggerHangenberg(roundNum);
          if (!this.active) return;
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
        if (!this.active || this._devCheckPlayerDead()) return;
      }

      // 3. 第 2 顺位：AI 食肉动物行动（邓氏鱼 / 裂口鲨 / 河口棘鱼 / 海纳鱼）
      const rival = this.game.players[1];
      if (rival && rival.alive) {
        this.game.activePid = rival.pid;
        if (this.runState.devOnShore) {
          // 登陆后：先等待片刻让玩家看清局面，再展现海纳鱼捕食陆生动物失败的完整动画！
          const shorePrey = this.game.players[3].alive ? this.game.players[3] : (this.game.players[4].alive ? this.game.players[4] : null);
          if (shorePrey) {
            if (!this.runState.devHyneriaFailShown) {
              await this._sleep(1300);
              if (!this.active) return;
            }
            this._emitPredation(rival.pid, shorePrey.pid, "捕食失败！", "attack");
            this._addLog(`🐊 海纳鱼试图冲上泥岸捕食 ${shorePrey.name}，却因沉重身躯搁浅在浅泥里，捕食失败！它已经彻底没有食物来源了！`, "danger");
            this._pushState(false);
            if (!this.runState.devHyneriaFailShown) {
              this.runState.devHyneriaFailShown = true;
              await this._playDevHyneriaFailFx(shorePrey.name);
              if (!this.active) return;
              await this._showNarrativeModal(devonian.copy.hyneriaFailHuntModal);
              if (!this.active) return;
            } else {
              await this._sleep(900);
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
            await this._sleep(550);
          } else {
            await this._devDunkleosteusHuntPlayer(false, false);
            if (!this.active || this._devCheckPlayerDead("dunkleosteusDeath")) return;
          }
        } else if (this.runState.devStage === 4) {
          // 阶段四：海纳鱼不与玩家互动，专杀食草动物（若仅剩 1 只且未做选择4，则留给玩家选择后继续消耗）
          const herbs = this.game.players.filter(p => p.alive && isHerbivore(p)).sort((a, b) => a.hp - b.hp);
          if (herbs.length) {
            const prey = herbs[0];
            const dmg = 1;
            applyHpDelta(prey, -dmg);
            applyHpDelta(rival, 1);
            this._markFed(rival);
            this._emitPredation(rival.pid, prey.pid, "捕食", "attack");
            this._addLog(`🐊 海纳鱼猛扑吞噬了残血的 ${prey.name}（${prey.name} -${dmg} → ${fmtHp(prey.hp)}，海纳鱼 +1 → ${fmtHp(rival.hp)}）！`, "danger");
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
          // 阶段二/三河口棘鱼具备正常食肉竞争意识：血量充裕时会主动与玩家发起标准种间竞争，避免玩家完全无脑挂机
          if (rival.alive && me.alive && rival.species === "河口棘鱼"
            && (this.runState.devStage === 2 || this.runState.devStage === 3)
            && rival.hp >= 4.0 && roundNum % 3 === 0) {
            const rOp = 1 + Math.floor(Math.random() * 6);
            const rMe = 1 + Math.floor(Math.random() * 6);
            if (!rival.competedWith.includes(me.pid)) rival.competedWith.push(me.pid);
            if (!me.competedWith.includes(rival.pid)) me.competedWith.push(rival.pid);
            this._emitCompetition(rival.pid, me.pid, `种间竞争 ${rOp}:${rMe}`, rOp, rMe);
            if (rOp === rMe) {
              applyHpDelta(rival, -1);
              applyHpDelta(me, -1);
              this._addLog(`🎲 ${rival.name} 主动向你发起种间竞争并打平（${rOp} vs ${rMe}）：双方各 -1 血（你 → ${fmtHp(me.hp)}）`, "warn");
            } else if (rOp > rMe) {
              applyHpDelta(rival, -0.5);
              applyHpDelta(me, -1.5);
              this._addLog(`🎲 ${rival.name} 主动向你发起种间竞争并胜出（${rOp} vs ${rMe}）：你 -1.5 → ${fmtHp(me.hp)}，${rival.name} -0.5 → ${fmtHp(rival.hp)}`, "danger");
              this._shakeBoard();
            } else {
              applyHpDelta(rival, -1.5);
              applyHpDelta(me, -0.5);
              this._addLog(`🎲 ${rival.name} 主动向你发起种间竞争却落败（${rOp} vs ${rMe}）：你 -0.5 → ${fmtHp(me.hp)}，${rival.name} -1.5 → ${fmtHp(rival.hp)}`, "heal");
            }
            if (rival.hp <= 0) this._devKillPlayer(rival);
            if (me.hp <= 0) this._devKillPlayer(me);
            this._pushState(false);
            if (!this.active || this._devCheckPlayerDead()) return;
          }
        }
        this._pushState(false);
        await this._sleep(AI_CARNIVORE_MS || 650);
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
              tip: "跳过开局选项，进入本回合主动操作（捕食 / 潜行伏击 / 种间竞争 / 自我清洁）。"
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
          await this._sleep(550);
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
          const hasSwimBladder = !this.runState.devHasLung && !this.runState.devOnShore;
          const ambushReady = Boolean(this.runState.devAmbushArmed && this.runState.devAmbushArmed.activeRound === roundNum);
          const armedName = ambushReady && this.game.players[this.runState.devAmbushArmed.targetId]
            ? this.game.players[this.runState.devAmbushArmed.targetId].name
            : "";
          const canAmbush = hasSwimBladder && !usedPred && !usedAmbush && !ambushReady && herbPids.length > 0 && (roundNum - (this.runState.devLastAmbushRound || -99)) >= 2;
          // 阶段四未上岸前海纳鱼不与玩家互动；上岸后可对困在泥潭的海纳鱼发动种间竞争淘汰它！
          const canCompeteRival = Boolean(!usedComp && aliveRival && (this.runState.devOnShore || this.runState.devStage !== 4));

          const options = [
            {
              type: "animal_prey",
              label: ambushReady ? `捕食 (伏击${armedName}就绪)` : "捕食",
              tip: this.runState.devOnShore
                ? "在湿润泥岸捕食陆生节肢动物（成功则目标 -1 血、自身 +1 血）。"
                : "指定一只存活食草动物发动捕食（成功则目标 -1 血、自身 +1 血）。",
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
                ? "向搁浅在泥潭中的海纳鱼发起种间竞争，彻底淘汰这位傲慢的旧霸主！"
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
              await this._sleep(450);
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
                applyHpDelta(target, -1);
                applyHpDelta(me, 1);
                this._markFed(me);
                if (!this.runState.devShoreSpeciesHunted) this.runState.devShoreSpeciesHunted = new Set();
                this.runState.devShoreSpeciesHunted.add(target.species);
                this._emitPredation(me.pid, target.pid, "陆缘捕食 -1/+1", "attack");
                this._addLog(`🐾 你在湿润泥岸成功捕食了 ${target.name}（目标 -1 → ${fmtHp(target.hp)}，你 +1 → ${fmtHp(me.hp)}）！已向 ${this.runState.devShoreSpeciesHunted.size}/2 种陆生节肢动物证明统治力。`, "heal");
              } else {
                applyHpDelta(target, -1);
                applyHpDelta(me, 1);
                this._markFed(me);
                this._emitPredation(me.pid, target.pid, "捕食 +1", "attack");
                this._addLog(`🐟 你捕食了 ${target.name}（目标 -1 → ${fmtHp(target.hp)}，你 +1 → ${fmtHp(me.hp)}）`, "heal");
              }
              if (target.hp <= 0) this._devKillPlayer(target);
              this._pushState(false);
              await this._sleep(450);

              if (this._devCheckShoreVictory()) {
                await this._sleep(400);
                if (!this.active) return;
                await this._finishDevonianVictory();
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
                if (target.species === "海纳鱼") recordDevNote(this, "hyneriaCompete");
                const rMe = 1 + Math.floor(Math.random() * 6);
                const rOp = 1 + Math.floor(Math.random() * 6);
                if (!me.competedWith.includes(target.pid)) me.competedWith.push(target.pid);
                if (!target.competedWith.includes(me.pid)) target.competedWith.push(me.pid);
                this._emitCompetition(me.pid, target.pid, `种间竞争 ${rMe}:${rOp}`, rMe, rOp);
                if (rMe === rOp) {
                  applyHpDelta(me, -1);
                  applyHpDelta(target, -1);
                  this._addLog(`🎲 种间竞争平局（${rMe} vs ${rOp}）：你与 ${target.name} 各 -1 血（你 → ${fmtHp(me.hp)}）`, "info");
                } else if (rMe > rOp) {
                  applyHpDelta(me, -0.5);
                  applyHpDelta(target, -1.5);
                  this._addLog(`🎲 种间竞争胜出（${rMe} vs ${rOp}）：你 -0.5 → ${fmtHp(me.hp)}，${target.name} -1.5 → ${fmtHp(target.hp)}`, "heal");
                } else {
                  applyHpDelta(me, -1.5);
                  applyHpDelta(target, -0.5);
                  this._addLog(`🎲 种间竞争落败（${rMe} vs ${rOp}）：你 -1.5 → ${fmtHp(me.hp)}，${target.name} -0.5 → ${fmtHp(target.hp)}`, "danger");
                }
                if (target.hp <= 0) this._devKillPlayer(target);
                if (me.hp <= 0) this._devKillPlayer(me);
                this._pushState(false);
                if (!this.active || this._devCheckPlayerDead()) return;

                // 阶段三淘汰河口棘鱼后立刻晋级阶段四！
                if (this.runState.devStage === 3 && this.runState.devHasLung && !this.game.players[1].alive) {
                  this.runState.devStage = 4;
                  this._addLog("🏆 你成功淘汰了河口棘鱼！但河口深处正传来更加沉重的水波……", "heal");
                  this._pushState(false);
                  break;
                }
                if (this._devCheckShoreVictory()) {
                  await this._sleep(400);
                  if (!this.active) return;
                  await this._finishDevonianVictory();
                  return;
                }
              }
            }
            continue;
          }
        }
      }

      if (!this.active || !me.alive) return;

      // 5. 第 3 顺位：食草动物行动（摄食植物，支持陆地植物血量 = 100 扣减）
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

      // 6. 回合末饥饿结算（连续 2 回合未成功捕食 -1 血，海纳鱼搁浅后也自然因饥饿掉血）
      for (const p of this.game.players) {
        if (!p.alive || !isAnimal(p)) continue;
        if (!p.fedThisRound) {
          p.roundsSinceFed = (p.roundsSinceFed || 0) + 1;
          if (p.roundsSinceFed >= 2) {
            applyHpDelta(p, -1);
            this._addLog(`🍽 ${p.name} 连续 ${p.roundsSinceFed} 回合未成功进食，因饥饿 -1 血（→ ${fmtHp(p.hp)}）`, "danger");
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
      await this._sleep(500);
      if (!this.active) return;

      if (!me.alive) {
        this._devFail(this.runState.devStage === 1 ? "dunkleosteusDeath" : "starvation", "starvation");
        return;
      }

      // 若海纳鱼因回合末饥饿出局且玩家已向两种陆生动物证明统治力，直接通关！
      if (this._devCheckShoreVictory()) {
        await this._finishDevonianVictory();
        return;
      }

      // 7. 各阶段关键抉择触发判定
      // 阶段一 → 延长至最多第 6 回合
      if (this.runState.devStage === 1 && this.runState.devBranch === "ocean") {
        if ((roundNum >= 3 && me.hp <= 2.5) || roundNum >= 6) {
          await this._devRunChoice1(roundNum);
          return;
        }
      }

      // 阶段二 → 回血达标（≥ 5 血且至少休整 2 回合）触发第 2 次选择；满 5 回合仍未达标则判定阶段目标失败
      if (this.runState.devStage === 2 && !this.runState.devHasKidney) {
        this.runState.devEstuaryRounds += 1;
        if (this.runState.devEstuaryRounds >= 2 && me.hp >= 5) {
          await this._devRunChoice2(roundNum);
          return;
        }
        if (this.runState.devEstuaryRounds >= 5 && me.hp < 5) {
          this._devFail("stageGoalFailed", "stageGoalFailed", null, 1);
          return;
        }
      }

      // 阶段三有【原始肺】后：若河口棘鱼已在回合末出局，晋级阶段四
      if (this.runState.devStage === 3 && this.runState.devHasLung && !this.game.players[1].alive) {
        this.runState.devStage = 4;
      }

      // 阶段四 → 严格等到场上只剩下最后 1 只水生食草动物（≤ 1）才弹出第 4 次选择！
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
      "承重四肢": LIMBS_ICON,
      "weight_bearing_limbs": LIMBS_ICON,
      "登陆": LANDING_ICON,
      "landing": LANDING_ICON
    },
    initialGameConfig: {
      currentEraBuffs: [],
      currentEvent: "泥盆纪大逃杀",
      currentEventDesc: "剧烈动荡的时代；在泥盆纪海域中站稳脚跟"
    },

    createRunState: () => ({
      devStage: 1,
      devBranch: "ocean",
      devMaxChoiceLevel: 0,
      devDunkRevealed: false,
      devDunkAmbushReadyRound: -1,
      devDunkLastAmbushRound: -99,
      devWrongBranchRounds: 0,
      devEstuaryRounds: 0,
      devHasKidney: false,
      devPostKidneyRounds: 0,
      devDeepHorrorShown: false,
      devHasLung: false,
      devStage4Entered: false,
      devFoodChoice: null,
      devPostChoice4Rounds: 0,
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
      warmArt(devArt.ocean);
      warmArt(devArt.dunkleosteus);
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
      warmArt(devArt.dunkleosteus);
      warmArt(devArt.estuary);
      warmArt(devArt.anoxia);
      warmArt(devArt.landing);
      warmArt(devArt.fossil);
      warmArt(devArt.kellwasserFx);
      warmArt(devArt.firstBreathFx);
      warmArt(devArt.hangenbergFx);
      warmArt(devArt.landingFx);
      engine._addLog("=== 泥盆纪大逃杀 3.82 亿年前 剧烈动荡的时代 ===", "round");
      engine._addLog("你以早期肉鳍鱼真掌鳍鱼身份启程，本关沿用 K 策略每 4 回合可繁殖一次的限制。", "info");
      engine._emitBanner("era", "泥盆纪大逃杀", "剧烈动荡的时代", "阶段一目标：在泥盆纪海洋中站稳脚跟");
      engine._pushState(true);
      engine._runDevonianRound(1);
    },

    getGoalText: (engine) => {
      const rs = engine.runState || {};
      const r = `${engine.game.roundNum}/${devonian.maxRounds}`;
      if (rs.devOnShore) {
        const hynDone = !engine.game.players[1]?.alive ? "✓" : "未完成";
        const speciesCount = rs.devShoreSpeciesHunted ? rs.devShoreSpeciesHunted.size : 0;
        return `最终目标：淘汰海纳鱼[${hynDone}] + 捕食陆生无脊椎[${speciesCount}/2种]（R${r}）`;
      }
      if (rs.devStage === 4) {
        return `阶段四目标：寻找食物来源（R${r}）`;
      }
      if (rs.devStage === 3) {
        return rs.devHasLung
          ? `阶段三目标：趁缺氧优势淘汰河口棘鱼（R${r}）`
          : `阶段三目标：在淡水河口稳住生态位（R${r}）`;
      }
      if (rs.devStage === 2) {
        return `阶段二目标：在淡水河口休整回血至 ≥ 5（R${r}）`;
      }
      if (rs.devBranch === "deep") {
        return `目标：在蔚蓝深海中求生（R${r}）`;
      }
      if (rs.devBranch === "shallows") {
        return `目标：在近海浅滩中稳住脚跟（R${r}）`;
      }
      return `阶段一目标：在泥盆纪海洋中站稳脚跟（R${r}）`;
    },

    getBarTraitState: (engine) => {
      const me = engine.game.players[devonian.playerPid];
      const count = (me?.traits || []).length;
      const rs = engine.runState || {};
      return {
        iconKey: rs.devHasLimbs ? "dev_limbs" : (rs.devHasLung ? "dev_lung" : "dev_fin"),
        iconHtml: rs.devHasLimbs ? LIMBS_ICON : (rs.devHasLung ? LUNG_ICON : FIN_ICON),
        text: `进化特征(${count}) 点击查看`,
        urgent: false
      };
    },

    decorateCard: (engine, p, card) => {
      if (!p.alive && !p.isSelf && card._parts) {
        if (engine.runState.devBranch === "deep" && p.pid === 1) {
          if (card._parts.hpNumber) card._parts.hpNumber.textContent = "不在此海域";
          if (card._parts.fossilSlot) {
            card._parts.fossilSlot.innerHTML = `<span class="fossil-stamp" aria-hidden="true">不在此海域</span>`;
          }
        } else {
          if (card._parts.hpNumber) card._parts.hpNumber.textContent = "已淘汰";
          if (card._parts.fossilSlot) {
            card._parts.fossilSlot.innerHTML = `<span class="fossil-stamp" aria-hidden="true">R${p.deathRound || engine.game.roundNum} 淘汰</span>`;
          }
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

    onTraitClick: () => {
      // 仅保留悬停/移动端轻触提示，不再弹出双页介绍窗
    },

    getFailureView: (engine, reason, retryMode) => {
      const ch = getChapterLedger(engine.ledger, CHAPTER_ID);
      const maxLevel = (retryMode && typeof retryMode === "object" && typeof retryMode.devChoiceLevel === "number")
        ? retryMode.devChoiceLevel
        : (engine.runState.devMaxChoiceLevel || 0);

      // #6 & #7: 若为选择题错误导致的失败，推荐最早做错的那一次选择；若为常规战斗/饥饿/超时出局，不标“推荐”，所有返回按钮一致
      const eligible = CP_ORDER
        .filter((key, idx) => (idx + 1) <= maxLevel && engine.checkpoints && engine.checkpoints[key]);
      const fk = retryMode && typeof retryMode === "object" ? retryMode.devFailureKey : null;
      const isChoiceFail = Boolean(fk && !["freePlay", "starvation", "timeout", "battleDeath", "dunkAmbush", "estuaryDeath"].includes(fk) && (fk.startsWith("wrong") || fk === "ventEgg" || fk.includes("Deep") || fk.includes("Shallows") || fk.includes("Tail") || fk.includes("Benthic") || fk.includes("Estivation") || engine.runState.devFirstWrongCp));
      const recommended = isChoiceFail
        ? ((engine.runState.devFirstWrongCp && eligible.includes(engine.runState.devFirstWrongCp)) ? engine.runState.devFirstWrongCp : (eligible[eligible.length - 1] || null))
        : null;

      const customRetryHtml = eligible.map(key => {
        const label = CP_LABELS[key] || key;
        if (key === recommended) {
          return `<button type="button" data-dev-cp="${escapeHtml(key)}" class="sc-lobby-btn-primary px-4 py-2 rounded-xl text-xs sm:text-sm">${escapeHtml(label)}（推荐）</button>`;
        }
        return `<button type="button" data-dev-cp="${escapeHtml(key)}" class="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sky-100 text-xs transition">${escapeHtml(label)}</button>`;
      }).join("");

      return {
        scene: "dev_fossil",
        logSummary: `📜 演化日志已记录：第 ${ch.attempts} 次泥盆纪试错 已解锁死法彩蛋 ${ch.notes.length} 项`,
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
      const wrongChoiceDefs = [
        { id: "migration_deep", key: "1A", label: "蔚蓝深海", deathTitle: devonian.copy.deathReasons.deepAnoxia.title },
        { id: "migration_shallows", key: "1B", label: "近海浅滩", deathTitle: devonian.copy.deathReasons.shallowsCollapse.title },
        { id: "migration_vent", key: "1D", label: "海底热泉", deathTitle: devonian.copy.deathReasons.ventEgg.title },
        { id: "osmoreg_respiration", key: "2A", label: "呼吸系统革新", deathTitle: devonian.copy.deathReasons.wrongOsmoregRespiration.title },
        { id: "osmoreg_locomotion", key: "2B", label: "运动系统革新", deathTitle: devonian.copy.deathReasons.wrongOsmoregLocomotion.title },
        { id: "osmoreg_circulation", key: "2C", label: "循环系统革新", deathTitle: devonian.copy.deathReasons.wrongOsmoregCirculation.title },
        { id: "o2_rbc", key: "3A", label: "红细胞数量大幅扩增", deathTitle: devonian.copy.deathReasons.wrongO2Rbc.title },
        { id: "o2_hemoglobin", key: "3B", label: "血红蛋白高亲和力变异", deathTitle: devonian.copy.deathReasons.wrongO2Hemoglobin.title },
        { id: "o2_heart_gill", key: "3D", label: "强化心脏与鳃部高频泵水", deathTitle: devonian.copy.deathReasons.wrongO2HeartGill.title },
        { id: "food_estivation", key: "4A", label: "降低代谢并钻泥结茧休眠", deathTitle: devonian.copy.deathReasons.wrongFoodEstivation.title },
        { id: "food_tail_speed", key: "4B", label: "强化尾鳍与流线型躯干", deathTitle: devonian.copy.deathReasons.wrongFoodTail.title },
        { id: "food_benthic_crusher", key: "4C", label: "强化厚重齿板与底栖滤食", deathTitle: devonian.copy.deathReasons.wrongFoodBenthic.title }
      ];
      const allChoices = wrongChoiceDefs.map(item => ({
        ...item,
        unlocked: (ch.choices || []).includes(item.id)
      }));
      const collected = allChoices.filter(c => c.unlocked);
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
        choiceTitle: "泥盆纪大逃杀 错误选项图鉴",
        choiceCountLabel: "已解锁错误选项",
        notesTitle: "泥盆纪演化观察笔记",
        notes: [
          { title: "古生代原味水煮鱼", unlocked: ch.notes.includes("ventEgg"), text: "逃向海底热泉，亲身验证了常温鱼类不适合泡火山温泉。" },
          { title: "黑页岩里的无声墓碑", unlocked: ch.notes.includes("deepAnoxia"), text: "潜入蔚蓝深海，最终在海洋富营养化缺氧事件中耗尽生机。" },
          { title: "回马枪", unlocked: ch.notes.includes("shallowsCollapse"), text: "退守近海浅滩，在礁盘崩盘后被偶尔巡逻路过的邓氏鱼终结。" },
          { title: "水肿患者", unlocked: ["wrongOsmoregLocomotion", "wrongOsmoregCirculation", "wrongOsmoregRespiration"].some(k => ch.notes.includes(k)), text: "初入淡水未优先解决体液渗透压危机，在低渗水肿中迅速出局。" },
          { title: "无氧黑水的窒息陷阱", unlocked: ["wrongO2Hemoglobin", "wrongO2Rbc", "wrongO2HeartGill"].some(k => ch.notes.includes(k)), text: "在溶解氧归零的水体中试图仅靠血液或鳃泵水硬扛，最终窒息。" },
          { title: "在水里溺死的鱼", unlocked: ["wrongFoodTail", "wrongFoodBenthic"].some(k => ch.notes.includes(k)), text: "未能突破水域边界，在汉根贝格退水灾变中搁浅干涸。" },
          { title: "睡美鱼", unlocked: ch.notes.includes("wrongFoodEstivation"), text: "钻泥结茧成功熬过干涸，却因睡得太香彻底告别陆地主线。" },
          { title: "以卵击石：叫板邓氏鱼", unlocked: ch.notes.includes("dunkCompete"), text: "在泥盆纪海洋主动向十米长的盾皮鱼霸主邓氏鱼发起种间竞争，结果直接被对方当成了开胃点心。" },
          { title: "铡刀颌板下的亡魂", unlocked: ch.notes.includes("dunkleosteusDeath"), text: "第一阶段未能稳住血线或防住邓氏鱼的猎杀与潜行伏击，提前化作泥盆纪海底的鱼化石。" },
          { title: "慢了一步的河口休整", unlocked: ch.notes.includes("stageGoalFailed"), text: "逃进淡水河口后迟迟未能将血量恢复至 5 点以上，错失了继续演化的关键窗口期。" },
          { title: "吃绝户的代价", unlocked: ch.notes.includes("collapseDeath"), text: "场上食草动物被彻底清空且 3 回合内未能恢复，触发食物链断裂与生态崩溃，连带出局。" },
          { title: "挑食的肉鳍鱼", unlocked: ch.notes.includes("starvation"), text: "在危机四伏的泥盆纪水域里连续两回合未能成功捕食，硬生生把自己饿成了化石。" },
          { title: "和海纳鱼抢饭碗", unlocked: ch.notes.includes("hyneriaCompete"), text: "在河口退水前夕偏要和巨型肉鳍鱼霸主海纳鱼硬碰硬发起种间竞争，亲身领教了体型压制。" },
          { title: "站在岸边却忘了捕猎", unlocked: ch.notes.includes("timeout"), text: "好不容易进化出【承重四肢】爬上泥岸，却对着近在咫尺的陆生节肢动物发呆，最终拖到回合上限错失登陆。" }
        ],
        traitHint: "通关后获得【登陆】，保留全部陆生通用特征并一次性清空所有水生专属特征。",
        traits: ch.cleared ? allDevonianClearTraits : []
      };
    }
  });
})(window);
