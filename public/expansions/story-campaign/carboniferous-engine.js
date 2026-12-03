// ============================================================================
// 《竞生岛》单机剧情战役 第五关：石炭纪 状态机模块
// 路径：public/expansions/story-campaign/carboniferous-engine.js
// ============================================================================

(function (global) {
  "use strict";

  const Shared = global.StoryCampaignShared;
  const StoryCampaign = global.StoryCampaign;
  const carb = global.CARBONIFEROUS_LEVEL_5;
  if (!Shared || !StoryCampaign || !carb) return;

  const {
    AI_CARNIVORE_MS,
    AI_PARASITE_RESULT_MS,
    saveLedger,
    getChapterLedger,
    copyRunState,
    clampHp,
    safeSound,
    LUNG_ICON,
    warmArt,
    buildSceneHtml
  } = Shared;

  const CHAPTER_ID = "carboniferous";
  const carbArt = carb.art || {};

  // 本章新增进化特征 SVG 图标
  const TONGUE_ICON = `
    <svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true">
      <path d="M5 13c5-5 12-6 18-3 4 2 7 1 9-1-2 5-7 7-13 5-5-2-9-1-14 2z" fill="#d97777" stroke="#fde68a" stroke-width="1.2" stroke-linejoin="round"/>
      <circle cx="11" cy="7" r="1.4" fill="#7dd3fc"/>
      <circle cx="16" cy="5.5" r="1.2" fill="#7dd3fc"/>
    </svg>`;

  const SCALES_ICON = `
    <svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true">
      <path d="M6 15c2-4 5-4 7 0m-1-6c2-4 5-4 7 0m-1 6c2-4 5-4 7 0m-1-6c2-4 5-4 7 0" fill="none" stroke="#d4a359" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M4 17h28" stroke="#92400e" stroke-width="1.2" stroke-linecap="round"/>
    </svg>`;

  const HEART_ICON = `
    <svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true">
      <path d="M18 19s-8-4.5-8-10a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 26 9c0 5.5-8 10-8 10z" fill="#7f1d1d" stroke="#fca5a5" stroke-width="1.3"/>
      <path d="M18 6v12" stroke="#fde68a" stroke-width="1.2" stroke-dasharray="2 1.5"/>
    </svg>`;

  const EGG_ICON = `
    <svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true">
      <ellipse cx="18" cy="11.5" rx="7" ry="8.5" fill="#fef3c7" stroke="#d97706" stroke-width="1.4"/>
      <ellipse cx="18" cy="12" rx="3.8" ry="4.8" fill="#7dd3fc" fill-opacity="0.45" stroke="#0284c7" stroke-width="1"/>
    </svg>`;

  // 单下颞颥孔（合弓纲）：眼眶后方仅有一个下颞颥孔
  const SYNAPSID_SKULL_ICON = `
    <svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true">
      <path d="M5 15c1-4 4-8 10-9.5 4.5-1 10-1 14 1.5 2 1.3 2.8 4 2.5 7-.3 2.2-2.2 3-5.5 3H9.5c-2.8 0-4.8-.6-4.5-2z" fill="#e7d7b8" stroke="#92400e" stroke-width="1.2" stroke-linejoin="round"/>
      <circle cx="14.2" cy="10.2" r="2.6" fill="#1c1917" stroke="#78350f" stroke-width="0.7"/>
      <ellipse cx="24.2" cy="12.6" rx="3.4" ry="2.2" fill="#1c1917" stroke="#f59e0b" stroke-width="1.05"/>
    </svg>`;

  // 双颞颥孔（蜥形纲）：眼眶后方具上下两个独立颞颥孔（中间由骨质颞弓分隔）
  const DIAPSID_SKULL_ICON = `
    <svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true">
      <path d="M5 15c1-4 4-8 10-9.5 4.5-1 10-1 14 1.5 2 1.3 2.8 4 2.5 7-.3 2.2-2.2 3-5.5 3H9.5c-2.8 0-4.8-.6-4.5-2z" fill="#e7d7b8" stroke="#92400e" stroke-width="1.2" stroke-linejoin="round"/>
      <circle cx="14.2" cy="10.4" r="2.5" fill="#1c1917" stroke="#78350f" stroke-width="0.7"/>
      <ellipse cx="23.8" cy="7.8" rx="2.9" ry="1.35" fill="#1c1917" stroke="#78350f" stroke-width="0.7"/>
      <ellipse cx="24.4" cy="13.3" rx="3.1" ry="1.65" fill="#1c1917" stroke="#78350f" stroke-width="0.7"/>
    </svg>`;

  // 石炭纪角色介绍专属进化特征（仅在开场/登场介绍弹窗展示，不展示属性）
  const CARB_CALLOUT_TRAITS = {
    "石炭纪寄生螨": ["刺吸口器", "四对钩足"],
    "普莫诺蝎": ["高氧巨化", "书肺毒尾"],
    "西洛锡安螈": ["承重四肢", "原始肺呼吸"],
    "节胸蜈蚣": ["超长节甲", "高氧巨化"],
    "古蟑螂": ["革质前翅", "宽盾前胸"],
    "古网翅目昆虫": ["六翅结构", "长喙刺吸"],
    "鳞木": ["菱形叶座", "高大石松干"],
    "芦木": ["空心节茎", "轮生枝叶"],
    "早期种子蕨": ["原始裸露种子", "耐旱羽叶"],
    "大型离片椎类": ["扁平宽颅", "伏击咬合"],
    "原始直翅目": ["跳跃后足", "咀嚼口器"],
    "原始甲虫": ["硬质鞘翅", "耐旱表皮"],
    "科达树": ["带状革质叶", "木质树干"],
    "早期针叶树": ["蜡质针叶", "抗旱球果"]
  };

  const CP_ORDER = ["cp_choice1", "cp_choice2", "cp_choice3", "cp_choice4"];
  const CP_LABELS = {
    cp_choice1: "回到第 1 次抉择（消化系统）",
    cp_choice2: "回到第 2 次抉择（皮肤系统）",
    cp_choice3: "回到第 3 次抉择（循环系统）",
    cp_choice4: "回到第 4 次抉择（生殖系统）"
  };

  function isPlant(p) {
    return global.GameIds ? global.GameIds.isPlant(p) : p?.role === "植物";
  }
  function isHerbivore(p) {
    return global.GameIds ? global.GameIds.isHerbivore(p) : p?.role === "食草动物";
  }
  function isCarnivore(p) {
    return global.GameIds ? global.GameIds.isCarnivore(p) : p?.role === "食肉动物";
  }
  function isParasite(p) {
    return global.GameIds ? global.GameIds.isParasite(p) : p?.role === "寄生虫";
  }
  function isTaxon(p, taxonId) {
    if (global.GameIds && typeof global.GameIds.isTaxon === "function") {
      return global.GameIds.isTaxon(p, taxonId);
    }
    const g = p?.taxonomicGroup || "";
    if (taxonId === "invertebrate") return g === "节肢动物" || g === "软体动物" || g === "环节动物" || g === "无脊椎动物";
    return false;
  }
  function hasAttr(p, attrId) {
    if (global.GameIds && typeof global.GameIds.hasAttr === "function") {
      return global.GameIds.hasAttr(p, attrId);
    }
    const attrs = p?.attributes || [];
    if (attrId === "humid") return attrs.includes("喜湿");
    if (attrId === "dry") return attrs.includes("喜干");
    if (attrId === "high_oxygen") return attrs.includes("适应高氧");
    return false;
  }
  function isInvertebratePrey(p) {
    const g = p?.taxonomicGroup || "";
    return isTaxon(p, global.GameIds ? global.GameIds.TAXON.INVERTEBRATE : "invertebrate") || g === "节肢动物";
  }

  function ensureCarbBgm() {
    if (global.Sound && typeof global.Sound.setBgmTrack === "function" && global.Sound.currentTrackKey !== "carboniferous") {
      global.Sound.setBgmTrack("carboniferous", { fromGesture: true });
    }
  }

  function warmCarbAssets() {
    if (typeof warmArt !== "function") return;
    Object.values(carbArt).forEach(url => {
      if (typeof url === "string" && url) warmArt(url);
    });
    if (global.CARBONIFEROUS_PORTRAITS) {
      Object.values(global.CARBONIFEROUS_PORTRAITS).forEach(url => {
        if (typeof url === "string" && url) warmArt(url);
      });
    }
  }

  function applyHpDelta(p, delta) {
    if (!p || !p.alive) return;
    if (p.isInfiniteHp) return;
    if (isPlant(p)) {
      const cap = p.maxPlantHp || 10;
      p.hp = Math.max(0, Math.min(cap, Math.round((p.hp + delta) * 10) / 10));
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
    if (isPlant(spec)) slotPlayer.maxPlantHp = spec.hp;
    slotPlayer.isInfiniteHp = Boolean(spec.isInfiniteHp);
    slotPlayer.alive = true;
    slotPlayer.deathRound = null;
    slotPlayer.exitLabel = null;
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

  function recordCarbNote(engine, noteKey) {
    const ch = getChapterLedger(engine.ledger, CHAPTER_ID);
    if (!ch.notes.includes(noteKey)) {
      ch.notes.push(noteKey);
      saveLedger(engine.ledger);
    }
  }

  function recordCarbChoice(engine, choiceKey) {
    const ch = getChapterLedger(engine.ledger, CHAPTER_ID);
    if (!ch.choices.includes(choiceKey)) {
      ch.choices.push(choiceKey);
      saveLedger(engine.ledger);
    }
  }

  function setCarbBodyTone(toneClass) {
    if (typeof document === "undefined" || !document.body) return;
    ["sc-carb-coal", "sc-carb-crc", "sc-carb-arid", "sc-carb-amniote"].forEach(cls => {
      document.body.classList.remove(cls);
    });
    if (toneClass) document.body.classList.add(toneClass);
  }

  function clearCarbFxOverlays() {
    if (typeof document === "undefined" || !document.querySelectorAll) return;
    document.querySelectorAll(".sc-carb-fx-overlay, .sc-oil-fx-layer.sc-carb-oil-fx, .sc-carb-bottom-toast").forEach(el => el.remove());
  }

  function injectCarbStyleOnce() {
    if (typeof document === "undefined" || !document.head || document.getElementById("sc-carb-style")) return;
    const style = document.createElement("style");
    style.id = "sc-carb-style";
    style.textContent = `
      .sc-carb-bottom-toast {
        position: fixed;
        left: 50%;
        bottom: 84px;
        transform: translateX(-50%);
        z-index: 95;
        max-width: min(92vw, 560px);
        padding: 9px 16px;
        border-radius: 999px;
        background: rgba(15, 23, 22, 0.92);
        border: 1px solid rgba(251, 191, 36, 0.45);
        color: #fef3c7;
        font-size: 12.5px;
        line-height: 1.45;
        text-align: center;
        box-shadow: 0 10px 28px rgba(0, 0, 0, 0.45);
        animation: scCarbToastIn 260ms ease-out;
        pointer-events: none;
      }
      @keyframes scCarbToastIn {
        from { opacity: 0; transform: translate(-50%, 10px); }
        to { opacity: 1; transform: translate(-50%, 0); }
      }
      .sc-carb-oil-crc .sc-oil-fx-glint {
        background: linear-gradient(120deg, transparent 20%, rgba(217, 119, 6, 0.32) 50%, transparent 80%);
      }
      .sc-carb-oil-egg .sc-oil-fx-glint {
        background: linear-gradient(120deg, transparent 20%, rgba(253, 230, 138, 0.36) 50%, transparent 80%);
      }
      .sc-carb-oil-branch .sc-oil-fx-glint {
        background: linear-gradient(120deg, transparent 20%, rgba(167, 243, 208, 0.3) 50%, transparent 80%);
      }
    `;
    document.head.appendChild(style);
  }

  function showCarbBottomToast(text) {
    if (typeof document === "undefined" || !document.body || !document.createElement) return;
    injectCarbStyleOnce();
    document.querySelectorAll(".sc-carb-bottom-toast").forEach(el => el.remove());
    const toast = document.createElement("div");
    toast.className = "sc-carb-bottom-toast";
    toast.textContent = text;
    document.body.appendChild(toast);
    setTimeout(() => {
      if (toast.parentNode) toast.remove();
    }, 3200);
  }

  // 植物结盟/拒绝专属全屏图文页（复用原生 sc-cinema-stage 铺满整屏，绝不挤在左侧）
  function showCarbPlantFullscreenModal(engine, cfg) {
    return new Promise(resolve => {
      if (typeof document === "undefined" || !document.getElementById) {
        resolve();
        return;
      }
      safeSound("event");
      engine._showCinemaHtml(`
        <div class="sc-cinema-stage">
          ${buildSceneHtml(cfg.scene || "carb_coalforest")}
          <div class="sc-cinema-body">
            <div class="text-[11px] tracking-[0.14em] uppercase text-amber-300">${escapeHtml(cfg.kicker)}</div>
            <h2 class="text-lg sm:text-xl text-[#fff5dd] font-serif-title mt-1">${escapeHtml(cfg.title)}</h2>
            <p class="mt-2.5 text-xs sm:text-sm text-[#e6f0ed] leading-relaxed whitespace-pre-line">${escapeHtml(cfg.body)}</p>
          </div>
          <div class="sc-cinema-footer flex items-center justify-end">
            <button type="button" id="sc-carb-plant-ok" class="sc-lobby-btn-primary px-5 py-2 rounded-xl text-sm">${escapeHtml(cfg.btnText || "继续")}</button>
          </div>
        </div>
      `);
      const btn = document.getElementById("sc-carb-plant-ok");
      if (btn) {
        btn.onclick = () => {
          safeSound("click");
          engine._hideCinema();
          resolve();
        };
      } else {
        resolve();
      }
    });
  }

  // 选择题弹窗：统一采用 1x4 纵向布局，金色标题一行展示，字体大小与泥盆纪完全一致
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
              ${cfg.options.map(opt => `
                <button type="button" class="sc-milestone-option text-left" data-carb-choice="${escapeHtml(opt.key)}">
                  <div class="text-xs sm:text-sm text-amber-200 whitespace-nowrap overflow-hidden text-ellipsis">${escapeHtml(opt.label)}</div>
                  <div class="text-[11px] text-slate-300 mt-0.5 leading-snug">${escapeHtml(opt.sub)}</div>
                </button>
              `).join("")}
            </div>
          </div>
        </div>
      `);
      document.querySelectorAll("[data-carb-choice]").forEach(btn => {
        btn.onclick = () => {
          safeSound("click");
          engine._hideCinema();
          resolve(btn.dataset.carbChoice);
        };
      });
    });
  }

  function saveCarbCheckpoint(engine, key, roundNum, label) {
    if (!engine.checkpoints) engine.checkpoints = {};
    engine.checkpoints[key] = {
      key,
      roundNum,
      label,
      game: JSON.parse(JSON.stringify(engine.game)),
      runState: copyRunState(engine.runState),
      bodyTone: (typeof document !== "undefined" && document.body)
        ? (["sc-carb-coal", "sc-carb-crc", "sc-carb-arid", "sc-carb-amniote"].find(c => document.body.classList.contains(c)) || "")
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

  function resumeCarbCheckpoint(engine, key) {
    const cp = engine.checkpoints && engine.checkpoints[key];
    if (!cp) return;
    engine._clearTimers();
    ensureCarbBgm();
    clearCarbFxOverlays();
    pruneLaterCheckpoints(engine, key);
    engine.game = JSON.parse(JSON.stringify(cp.game));
    engine.runState = copyRunState(cp.runState);
    setCarbBodyTone(cp.bodyTone || "");
    engine._addLog(`⏪ 已回溯至检查点：${cp.label}，可重新做出抉择！`, "round");
    engine._pushState(true);
    if (key === "cp_choice1") {
      engine._carbRunChoice1(cp.roundNum);
    } else if (key === "cp_choice2") {
      engine._carbRunChoice2(cp.roundNum);
    } else if (key === "cp_choice3") {
      engine._carbRunChoice3(cp.roundNum);
    } else if (key === "cp_choice4") {
      engine._carbRunChoice4(cp.roundNum);
    }
  }

  Object.assign(StoryCampaign, {
    // 全屏油画特效 1：地质事件：石炭纪雨林崩溃事件
    async _playCarbCrcFx() {
      if (typeof document === "undefined" || !document.body || !document.createElement) return;
      injectCarbStyleOnce();
      safeSound("event");
      this._shakeBoard();
      clearCarbFxOverlays();
      const fx = document.createElement("div");
      fx.className = "sc-oil-fx-layer sc-carb-oil-fx sc-carb-oil-crc";
      fx.setAttribute("aria-hidden", "true");
      fx.innerHTML = `
        <div class="sc-oil-fx-backdrop"></div>
        <div class="sc-oil-fx-frame">
          <img class="sc-oil-fx-img sc-oil-fx-zoom-impact" src="${carbArt.crcFx}" alt="" decoding="async">
          <div class="sc-oil-fx-glint"></div>
          <div class="sc-oil-fx-vignette"></div>
        </div>
        <div class="sc-oil-fx-plaque">
          <div class="sc-oil-fx-kicker">晚石炭世 3.05 亿年前</div>
          <div class="sc-oil-fx-title">地质事件：石炭纪雨林崩溃事件</div>
          <div class="sc-oil-fx-sub">冰期降温与干旱席卷赤道，连绵煤林碎裂为孤立绿洲</div>
        </div>
      `;
      (document.getElementById("landscape-shell") || document.body).appendChild(fx);
      await this._sleep(2500);
      fx.remove();
    },

    // 全屏油画特效 2：羊膜卵诞生
    async _playCarbAmnioteFx() {
      if (typeof document === "undefined" || !document.body || !document.createElement) return;
      injectCarbStyleOnce();
      safeSound("heal");
      clearCarbFxOverlays();
      const fx = document.createElement("div");
      fx.className = "sc-oil-fx-layer sc-carb-oil-fx sc-carb-oil-egg";
      fx.setAttribute("aria-hidden", "true");
      fx.innerHTML = `
        <div class="sc-oil-fx-backdrop"></div>
        <div class="sc-oil-fx-frame">
          <img class="sc-oil-fx-img sc-oil-fx-zoom-glide" src="${carbArt.amnioteEggFx}" alt="" decoding="async">
          <div class="sc-oil-fx-glint"></div>
          <div class="sc-oil-fx-vignette"></div>
        </div>
        <div class="sc-oil-fx-plaque">
          <div class="sc-oil-fx-kicker">生殖革命 摆脱最后的水边枷锁</div>
          <div class="sc-oil-fx-title">【羊膜卵】诞生，基部羊膜动物崛起</div>
          <div class="sc-oil-fx-sub">解除陆地繁殖锁定，激活专属被动技孵化</div>
        </div>
      `;
      (document.getElementById("landscape-shell") || document.body).appendChild(fx);
      await this._sleep(2600);
      fx.remove();
    },

    // 全屏油画特效 3：基部类群双线分叉
    async _playCarbBranchFx() {
      if (typeof document === "undefined" || !document.body || !document.createElement) return;
      injectCarbStyleOnce();
      safeSound("win");
      clearCarbFxOverlays();
      const fx = document.createElement("div");
      fx.className = "sc-oil-fx-layer sc-carb-oil-fx sc-carb-oil-branch";
      fx.setAttribute("aria-hidden", "true");
      fx.innerHTML = `
        <div class="sc-oil-fx-backdrop"></div>
        <div class="sc-oil-fx-frame">
          <img class="sc-oil-fx-img sc-oil-fx-zoom-glide" src="${carbArt.branching}" alt="" decoding="async">
          <div class="sc-oil-fx-glint"></div>
          <div class="sc-oil-fx-vignette"></div>
        </div>
        <div class="sc-oil-fx-plaque">
          <div class="sc-oil-fx-kicker">石炭纪终局 异域成种与演化分叉</div>
          <div class="sc-oil-fx-title">基部羊膜类一分为二</div>
          <div class="sc-oil-fx-sub">合弓纲与蜥形纲，两条平行的伟大征途就此展开</div>
        </div>
      `;
      (document.getElementById("landscape-shell") || document.body).appendChild(fx);
      await this._sleep(2600);
      fx.remove();
    },

    // 全屏油画特效 4：恐龙与始祖鸟宏大远景动画（终局分叉前播放）
    async _playCarbDinoBirdFx() {
      if (typeof document === "undefined" || !document.body || !document.createElement) return;
      injectCarbStyleOnce();
      safeSound("win");
      clearCarbFxOverlays();
      const fx = document.createElement("div");
      fx.className = "sc-oil-fx-layer sc-carb-oil-fx sc-carb-oil-branch";
      fx.setAttribute("aria-hidden", "true");
      fx.innerHTML = `
        <div class="sc-oil-fx-backdrop"></div>
        <div class="sc-oil-fx-frame">
          <img class="sc-oil-fx-img sc-oil-fx-zoom-glide" src="${carbArt.dinoBirdFx || carbArt.branching}" alt="" decoding="async">
          <div class="sc-oil-fx-glint"></div>
          <div class="sc-oil-fx-vignette"></div>
        </div>
        <div class="sc-oil-fx-plaque">
          <div class="sc-oil-fx-kicker">亿年演化回响 陆地与天空的召唤</div>
          <div class="sc-oil-fx-title">从基部羊膜类出发，迈向截然不同的未来</div>
          <div class="sc-oil-fx-sub">无论是兽孔目与哺乳类，还是恐龙与始祖鸟，都在前方静候你的抉择</div>
        </div>
      `;
      (document.getElementById("landscape-shell") || document.body).appendChild(fx);
      await this._sleep(2900);
      fx.remove();
    },

    // 单页剧情 + 🔬 科普弹窗（复用原生 sc-cinema-stage 全屏布局）
    _showCarbScienceModal(cfg) {
      return new Promise(resolve => {
        if (typeof document === "undefined" || !document.getElementById) {
          resolve();
          return;
        }
        safeSound("click");
        this._showCinemaHtml(`
          <div class="sc-cinema-stage">
            ${buildSceneHtml(cfg.scene || "carb_coalforest")}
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
              <button type="button" id="sc-carb-sci-ok" class="sc-lobby-btn-primary px-5 py-2 rounded-xl text-sm">${escapeHtml(cfg.btnText || "继续")}</button>
            </div>
          </div>
        `);
        const btn = document.getElementById("sc-carb-sci-ok");
        if (btn) {
          btn.onclick = () => {
            safeSound("click");
            this._hideCinema();
            resolve();
          };
        } else {
          resolve();
        }
      });
    },

    _carbRemoveTarget(target, exitLabel = "已淘汰") {
      if (!target || !target.alive) return;
      target.alive = false;
      target.hp = 0;
      target.deathRound = this.game.roundNum;
      target.exitLabel = exitLabel;

      const me = this.game.players[carb.playerPid];
      if (me && me.alive && target.pid !== me.pid) {
        if (me.obligatePartnerId === target.pid) {
          me.obligatePartnerId = null;
          target.obligatePartnerId = null;
          me.alive = false;
          me.hp = 0;
          me.deathRound = this.game.roundNum;
          this._addLog(`💥 专性互利共生伙伴 ${target.name} ${exitLabel}，按规则你随之连带崩溃！`, "danger");
        } else if (me.facultativePartnerId === target.pid) {
          me.facultativePartnerId = null;
          target.facultativePartnerId = null;
          applyHpDelta(me, -2);
          this._addLog(`💔 兼性互利共生伙伴 ${target.name} ${exitLabel}，你承受连带重创 -2 血（→ ${fmtHp(me.hp)}）！`, "danger");
          if (me.hp <= 0) {
            me.alive = false;
            me.deathRound = this.game.roundNum;
          }
        }
      }

      const aliveHerbs = this.game.players.filter(p => p.alive && isHerbivore(p));
      if (aliveHerbs.length === 0 && !this.game.carnivoreCollapseRound) {
        this.game.carnivoreCollapseRound = this.game.roundNum + 3;
        this._addLog(`⚠️ 场上食草动物已全部清空！若 3 回合内未能恢复，第 ${this.game.carnivoreCollapseRound} 回合初食肉动物将触发连带淘汰。`, "danger");
      }
    },

    // 核心修复：传入 deathReasons[reasonKey] 对象而非字符串，确保所有失败与彩蛋页均有完整标题与文案！
    _carbFail(reasonKey, noteKey = null, choiceRecordKey = null, choiceLevel = null) {
      if (noteKey) recordCarbNote(this, noteKey);
      if (choiceRecordKey) recordCarbChoice(this, choiceRecordKey);
      const effectiveLevel = typeof choiceLevel === "number" ? choiceLevel : (this.runState.carbMaxChoiceLevel || 0);
      const reasonObj = (typeof reasonKey === "string"
        ? carb.copy.deathReasons[reasonKey]
        : reasonKey) || carb.copy.deathReasons.freePlay;
      const rkStr = typeof reasonKey === "string" ? reasonKey : "";
      this._showFailureScreen(reasonObj, { carbChoiceLevel: effectiveLevel, carbFailureKey: rkStr });
    },

    _carbCheckPlayerDead(fallbackReasonKey = "freePlay") {
      const me = this.game.players[carb.playerPid];
      if (!me || me.alive) return false;
      const rs = this.runState;
      const reason = rs.carbDoomedReason || rs.carbPendingDeathReason || fallbackReasonKey;
      const note = rs.carbDoomedReason || rs.carbPendingDeathNote || reason;
      const choiceKey = rs.carbDoomedChoiceKey || rs.carbPendingDeathChoice || null;
      this._carbFail(reason, note, choiceKey);
      return true;
    },

    // 本体爬行类被动技：孵化（获得【羊膜卵】后，只要血量 ≤ 2 且存活，随时可发动 +3 血，全场一次）
    async _carbMaybeOfferHatch() {
      const me = this.game.players[carb.playerPid];
      const rs = this.runState;
      if (!this.active || !me || !me.alive) return false;
      if (!rs.carbHasAmniote || rs.carbHatchUsed) return false;
      if (me.hp > 2) return false;

      const ans = await this._waitPrompt({
        pid: me.pid,
        kind: "modal",
        title: "触发被动技：孵化羊膜卵",
        desc: `你的血量已降至 ${fmtHp(me.hp)}（濒死状态）！是否立刻孵化留存的羊膜卵，瞬间回复 +3 血？（全场限发动一次）`,
        options: [
          { value: "hatch", label: "立刻孵化羊膜卵（+3 血）", primary: true },
          { value: "skip", label: "暂不发动" }
        ]
      });
      this.game.myPrompt = null;
      if (!this.active) return false;

      if (ans === "hatch") {
        rs.carbHatchUsed = true;
        applyHpDelta(me, 3);
        safeSound("heal");
        this._addLog(`🥚 你在濒死关头发动孵化，羊膜卵瞬间回复 +3 血（→ ${fmtHp(me.hp)}）！`, "heal");
        this._emitAction(me.pid, me.pid, "heal", "cross", "孵化 +3", "hatch");
        this._pushState(false);
        await this._sleep(500);
        return true;
      }
      return false;
    },

    // 第 1 次选择题（R6 末 消化系统）
    async _carbRunChoice1(roundNum) {
      const rs = this.runState;
      const me = this.game.players[carb.playerPid];
      rs.carbMaxChoiceLevel = Math.max(rs.carbMaxChoiceLevel || 0, 1);
      saveCarbCheckpoint(this, "cp_choice1", roundNum, CP_LABELS.cp_choice1);

      const pick = await showChoiceModal(this, carb.choices.digestion, "carb_coalforest");
      if (!this.active) return;

      if (pick === "saliva_tongue") {
        rs.carbHasSaliva = true;
        rs.carbAmphibianTalentActive = true;
        me.traits.push({
          id: "saliva_tongue",
          name: "唾液腺与肌肉舌",
          desc: "分泌口水润湿干食物，再用灵活的舌头送进喉咙；同时开启两栖类天赋（捕食无脊椎动物伤害 +1）。"
        });
        this._addLog("👅 消化系统革新完成：获得【唾液腺与肌肉舌】，两栖类天赋（捕食无脊椎伤害 +1）正式启动！", "heal");
        this._pushState(false);
        await this._showCarbScienceModal(carb.copy.salivaSuccess);
        if (!this.active) return;
        await this._runCarboniferousRound(roundNum + 1, false);
        return;
      }

      if (pick === "soak_in_pond") {
        if (!rs.carbFirstWrongCp) rs.carbFirstWrongCp = "cp_choice1";
        me.alive = false;
        me.hp = 0;
        this._pushState(false);
        this._carbFail("wrongDigestSoakEgg", "wrongDigestSoakEgg", "digest_soak", 1);
        return;
      }

      // A / C 进入 2–3 回合渐进恶化，活不到下次选择
      if (!rs.carbFirstWrongCp) rs.carbFirstWrongCp = "cp_choice1";
      rs.carbDoomedEffect = pick;
      rs.carbDoomedReason = pick === "grinding_teeth" ? "wrongDigestGrind" : "wrongDigestEsophagus";
      rs.carbDoomedChoiceKey = pick === "grinding_teeth" ? "digest_grind" : "digest_esophagus";
      recordCarbChoice(this, rs.carbDoomedChoiceKey);
      await this._showCarbScienceModal(carb.copy.wrongChoiceMidModals[pick]);
      if (!this.active) return;
      await this._runCarboniferousRound(roundNum + 1, false);
    },

    // 第 2 次选择题（R12 皮肤系统：A 为正确，B/C/D 均让玩家苟延残喘至少 2 回合亲历失水灭亡）
    async _carbRunChoice2(roundNum) {
      const rs = this.runState;
      const me = this.game.players[carb.playerPid];
      rs.carbMaxChoiceLevel = Math.max(rs.carbMaxChoiceLevel || 0, 2);
      saveCarbCheckpoint(this, "cp_choice2", roundNum, CP_LABELS.cp_choice2);

      const pick = await showChoiceModal(this, carb.choices.integument, "carb_arid_island");
      if (!this.active) return;

      if (pick === "keratin_scales") {
        rs.carbHasKeratin = true;
        rs.carbDesiccationStreak = 0;
        me.attributes = (me.attributes || []).filter(a => a !== "喜湿");
        me.traits.push({
          id: "keratin_scales",
          name: "角质鳞片",
          desc: "皮肤长出致密的防水鳞片，锁住体内水分，不再怕陆地干燥（同时失去喜湿属性）。"
        });
        setCarbBodyTone("sc-carb-arid");
        this._addLog("🛡️ 皮肤系统革新完成：获得【角质鳞片】，不再惧怕陆地干燥，同时失去了喜湿属性！", "heal");
        this._pushState(false);
        await this._showCarbScienceModal(carb.copy.keratinSuccess);
        if (!this.active) return;
        await this._runCarboniferousRound(roundNum, true);
        return;
      }

      // B / C / D（含骆驼式储水彩蛋）全部不秒杀，保证至少苟延残喘 2 回合亲历失水一步步灭亡！
      if (!rs.carbFirstWrongCp) rs.carbFirstWrongCp = "cp_choice2";
      rs.carbDoomedEffect = pick;
      rs.carbDoomedTicks = 0;
      if (pick === "mucus_coat") {
        rs.carbDoomedReason = "wrongIntegMucus";
        rs.carbDoomedChoiceKey = "integ_mucus";
      } else if (pick === "sweat_glands") {
        rs.carbDoomedReason = "wrongIntegSweat";
        rs.carbDoomedChoiceKey = "integ_sweat";
      } else {
        rs.carbDoomedReason = "wrongIntegCamelEgg";
        rs.carbDoomedChoiceKey = "integ_camel";
        // 囤水后先给一点假象安全感（拉回至至少 3.5 血），确保稳定撑过 2 回合再在 R14–R15 干死
        if (me.hp < 3.5) me.hp = 3.5;
      }
      recordCarbChoice(this, rs.carbDoomedChoiceKey);
      await this._showCarbScienceModal(carb.copy.wrongChoiceMidModals[pick]);
      if (!this.active) return;
      await this._runCarboniferousRound(roundNum, true);
    },

    // 第 3 次选择题（R16 循环系统）
    async _carbRunChoice3(roundNum) {
      const rs = this.runState;
      const me = this.game.players[carb.playerPid];
      rs.carbMaxChoiceLevel = Math.max(rs.carbMaxChoiceLevel || 0, 3);
      saveCarbCheckpoint(this, "cp_choice3", roundNum, CP_LABELS.cp_choice3);

      const pick = await showChoiceModal(this, carb.choices.circulation, "carb_arid_island");
      if (!this.active) return;

      if (pick === "double_circulation") {
        rs.carbHasDoubleCirc = true;
        me.traits.push({
          id: "double_circulation",
          name: "双循环心脏",
          desc: "把肺和全身的血液循环分开，供血更有力，在陆地上更有耐力。"
        });
        this._addLog("❤️ 循环系统革新完成：获得【双循环心脏】，陆地高压供血难题迎刃而解！", "heal");
        this._pushState(false);
        await this._showCarbScienceModal(carb.copy.circulationSuccess);
        if (!this.active) return;
        await this._runCarboniferousRound(roundNum, true);
        return;
      }

      // 循环系统选错直接结束比赛，不继续游玩，且结算文案不含提示
      if (!rs.carbFirstWrongCp) rs.carbFirstWrongCp = "cp_choice3";
      me.alive = false;
      me.hp = 0;
      this._pushState(false);
      if (pick === "pause_heart") {
        this._carbFail("wrongCircPauseEgg", "wrongCircPauseEgg", "circ_pause", 3);
      } else if (pick === "capillary_expansion") {
        this._carbFail("wrongCircCapillary", "wrongCircCapillary", "circ_capillary", 3);
      } else {
        this._carbFail("wrongCircDistributed", "wrongCircDistributed", "circ_distributed", 3);
      }
      return;
    },

    // 第 4 次选择题（R20 生殖系统，无彩蛋，4 项均为严肃演化方案，D 为正确）
    async _carbRunChoice4(roundNum) {
      const rs = this.runState;
      const me = this.game.players[carb.playerPid];
      rs.carbMaxChoiceLevel = Math.max(rs.carbMaxChoiceLevel || 0, 4);
      saveCarbCheckpoint(this, "cp_choice4", roundNum, CP_LABELS.cp_choice4);

      const pick = await showChoiceModal(this, carb.choices.reproduction, "carb_arid_island");
      if (!this.active) return;

      if (pick === "amniotic_egg") {
        rs.carbHasAmniote = true;
        rs.carbWaterBreedLocked = false;
        me.name = "基部羊膜动物";
        me.species = "基部羊膜动物";
        me.taxonomicGroup = "早期羊膜动物";
        me.attributes = ["适应高氧", "喜干"];
        me.traits.push({
          id: "amniotic_egg",
          name: "羊膜卵",
          desc: "自带“小水袋”和透气保护壳的陆生蛋，产卵不再依赖水源；濒死（血量 ≤ 2）时可孵化回 +3 血（全场一次）。"
        });
        setCarbBodyTone("sc-carb-amniote");
        await this._playCarbAmnioteFx();
        if (!this.active) return;
        this.game.currentEvent = "最终目标：旱地繁殖 + 击败大型离片椎类";
        this.game.currentEventDesc = "完成 2 次旱地繁殖，证明羊膜卵能真正摆脱生殖对水环境的依赖；并击败大型离片椎类";
        this._addLog("🥚 生殖革命完成！你晋升为基部羊膜动物，获得【羊膜卵】，属性转为喜干，解除陆地繁殖锁定并激活孵化！", "heal");
        this._addLog("🎯 最终胜利目标：完成 2 次旱地繁殖，证明羊膜卵能真正摆脱生殖对水环境的依赖；并击败大型离片椎类！", "heal");
        this._pushState(true);
        await this._showCarbScienceModal(carb.copy.amnioteSuccess);
        if (!this.active) return;
        await this._runCarboniferousRound(roundNum, true);
        return;
      }

      // A（亲代抚育）/ B（过早胎生）/ C（地下穴居）全部进入渐进衰竭或终局必败
      rs.carbDoomedEffect = pick;
      rs.carbDoomedTicks = 0;
      if (pick === "parental_care") {
        rs.carbDoomedReason = "wrongReproParental";
        rs.carbDoomedChoiceKey = "repro_parental";
        rs.carbWaterBreedLocked = false;
      } else if (pick === "burrow_eggs") {
        rs.carbDoomedReason = "wrongReproBurrow";
        rs.carbDoomedChoiceKey = "repro_burrow";
        rs.carbWaterBreedLocked = false;
      } else {
        rs.carbDoomedReason = "wrongReproVivipary";
        rs.carbDoomedChoiceKey = "repro_vivipary";
      }
      recordCarbChoice(this, rs.carbDoomedChoiceKey);
      await this._showCarbScienceModal(carb.copy.wrongChoiceMidModals[pick]);
      if (!this.active) return;
      await this._runCarboniferousRound(roundNum, true);
    },

    // 检查第三幕终局胜利（完成 2 次旱地独立繁殖 + 击败大型离片椎类）
    _carbCheckFinalVictory() {
      const rs = this.runState;
      const me = this.game.players[carb.playerPid];
      const boss = this.game.players[1];
      if (!me || !me.alive || !rs.carbHasAmniote || rs.carbDoomedEffect) return false;
      return (rs.carbLandBreedCount || 0) >= 2 && boss && !boss.alive;
    },

    // 终局：基部类群科普 + 合弓纲 / 蜥形纲分叉抉择 + 永久分叉存档点
    async _carbTriggerVictoryAndBranch(fromSavepoint = false) {
      const ch = getChapterLedger(this.ledger, CHAPTER_ID);
      ch.cleared = true;
      ch.flags.branchSaveUnlocked = true;
      for (const tr of ["saliva_tongue", "keratin_scales", "double_circulation", "amniotic_egg"]) {
        if (!this.ledger.unlocked_traits.includes(tr)) {
          this.ledger.unlocked_traits.push(tr);
        }
      }
      saveLedger(this.ledger);
      this._refreshLobbyChapters();

      if (!fromSavepoint) {
        await this._playCarbBranchFx();
        if (!this.active) return;
      }

      if (typeof document === "undefined" || !document.querySelectorAll) {
        return;
      }

      const b = carb.copy.branching;
      const chosenBranches = (ch.choices || []).filter(x => x === "branch:synapsid" || x === "branch:sauropsid");

      // 第 1 页：基部类群科普与通关祝贺（从分叉存档点直达时可跳过直接看第 2 页）
      if (!fromSavepoint) {
        await new Promise(resolve => {
          safeSound("win");
          this._showCinemaHtml(`
            <div class="sc-cinema-stage sc-cinema-settlement">
              ${buildSceneHtml("carb_branching")}
              <div class="sc-cinema-body">
                <div class="text-[11px] tracking-[0.14em] uppercase text-amber-300">${escapeHtml(b.kicker)}</div>
                <h2 class="text-lg sm:text-xl text-[#fffbeb] font-serif-title mt-1">${escapeHtml(b.title)}</h2>
                <p class="mt-2.5 text-xs sm:text-sm text-[#e6f1ee] leading-relaxed whitespace-pre-line">${escapeHtml(b.body)}</p>
                <div class="mt-3 p-2.5 rounded-xl bg-emerald-950/50 border border-emerald-400/35">
                  <div class="text-xs text-emerald-300">🔬 ${escapeHtml(b.scienceTitle)}</div>
                  <p class="text-xs text-[#d6ebe2] mt-1 leading-relaxed whitespace-pre-line">${escapeHtml(b.scienceBody)}</p>
                </div>
              </div>
              <div class="sc-cinema-footer flex items-center justify-between gap-2 flex-wrap">
                <span class="text-[11px] text-slate-400">第 1 / 2 页</span>
                <button type="button" id="sc-carb-branch-next" class="sc-lobby-btn-primary px-5 py-2 rounded-xl text-sm">下一页：迈向演化分叉 →</button>
              </div>
            </div>
          `);
          const nBtn = document.getElementById("sc-carb-branch-next");
          if (nBtn) {
            nBtn.onclick = () => {
              safeSound("click");
              this._hideCinema();
              resolve();
            };
          } else {
            resolve();
          }
        });
        if (!this.active) return;
        // 播放专属恐龙与始祖鸟全屏油画动画
        await this._playCarbDinoBirdFx();
        if (!this.active) return;
      }

      // 第 2 页：独立标题 + 重要说明 + 合弓纲 / 蜥形纲双线选择
      const branchPick = await new Promise(resolve => {
        safeSound("event");
        this._showCinemaHtml(`
          <div class="sc-cinema-stage sc-cinema-settlement">
            ${buildSceneHtml("carb_dino_bird")}
            <div class="sc-cinema-body">
              <div class="text-[11px] tracking-[0.14em] uppercase text-amber-300">${escapeHtml(b.branchPageKicker || "石炭纪终局 永久分叉存档点")}</div>
              <h2 class="text-lg sm:text-xl text-[#fffbeb] font-serif-title mt-1">${escapeHtml(b.branchPageTitle || "演化十字路口：两条平行的伟大征途")}</h2>
              <p class="mt-2.5 text-xs sm:text-sm text-amber-100 leading-relaxed whitespace-pre-line">${escapeHtml(b.fairnessNote)}</p>
              <div class="mt-3 grid grid-cols-1 gap-2.5">
                ${b.options.map(opt => {
                  const visited = chosenBranches.includes(`branch:${opt.key}`);
                  return `
                    <button type="button" class="sc-milestone-option text-left" data-carb-branch="${escapeHtml(opt.key)}">
                      <div class="text-amber-200">${escapeHtml(opt.label)}${visited ? "（已体验）" : ""}</div>
                      <div class="text-slate-300 mt-1 leading-snug">${escapeHtml(opt.sub)}</div>
                    </button>
                  `;
                }).join("")}
              </div>
            </div>
          </div>
        `);
        document.querySelectorAll("[data-carb-branch]").forEach(btn => {
          btn.onclick = () => {
            safeSound("click");
            resolve(btn.dataset.carbBranch);
          };
        });
      });

      if (!this.active) return;
      ch.branch = branchPick;
      if (!ch.choices.includes(`branch:${branchPick}`)) {
        ch.choices.push(`branch:${branchPick}`);
      }
      const branchTraitId = branchPick === "synapsid" ? "synapsid_fenestra" : "diapsid_fenestra";
      if (!this.ledger.unlocked_traits.includes(branchTraitId)) {
        this.ledger.unlocked_traits.push(branchTraitId);
      }
      saveLedger(this.ledger);
      this._refreshLobbyChapters();

      const vc = carb.copy.victoryConfirmed[branchPick];
      this._showCinemaHtml(`
        <div class="sc-cinema-stage sc-cinema-settlement">
          ${buildSceneHtml("carb_branching")}
          <div class="sc-cinema-body">
            <div class="text-[11px] tracking-[0.14em] uppercase text-amber-300">${escapeHtml(vc.kicker)}</div>
            <h2 class="text-lg sm:text-xl text-[#fffbeb] font-serif-title mt-1">${escapeHtml(vc.title)}</h2>
            <p class="mt-2.5 text-xs sm:text-sm text-[#e6f1ee] leading-relaxed whitespace-pre-line">${escapeHtml(vc.body)}</p>
            <div class="mt-3 p-2.5 rounded-xl bg-amber-950/45 border border-amber-400/35 text-xs text-amber-100">
              永久分叉存档点已保存：下次点击石炭纪章节时，可直接选择回到此处切换另一条演化路线，两条线的记录与成就互不覆盖。
            </div>
          </div>
          <div class="sc-cinema-footer flex items-center justify-between gap-2 flex-wrap">
            <button type="button" id="sc-carb-switch-branch" class="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sky-100 text-xs transition">立即切换另一条线</button>
            <div class="flex items-center gap-2">
              <button type="button" id="sc-carb-win-replay" class="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sky-100 text-xs transition">从头重玩石炭纪</button>
              <button type="button" id="sc-carb-win-exit" class="sc-lobby-btn-primary px-5 py-2 rounded-xl text-sm">保存分支并返回大厅</button>
            </div>
          </div>
        </div>
      `);
      const swBtn = document.getElementById("sc-carb-switch-branch");
      if (swBtn) swBtn.onclick = () => { safeSound("click"); this._carbTriggerVictoryAndBranch(true); };
      const repBtn = document.getElementById("sc-carb-win-replay");
      if (repBtn) repBtn.onclick = () => { safeSound("click"); this._hideCinema(); this.startChapter(CHAPTER_ID, false); };
      const exitBtn = document.getElementById("sc-carb-win-exit");
      if (exitBtn) exitBtn.onclick = () => { safeSound("click"); this.exit(); };
    },

    // 核心回合循环
    async _runCarboniferousRound(roundNum, resumeAfterChoice = false) {
      if (!this.active || this.level !== carb) return;
      ensureCarbBgm();
      const rs = this.runState;
      const me = this.game.players[carb.playerPid];
      this.game.roundNum = roundNum;
      this.game.myPrompt = null;

      if (!resumeAfterChoice) {
        this.game.players.forEach(p => { p.fedThisRound = false; });
        this._addLog(`━━━━━━━━ 第 ${roundNum} 回合开始 ━━━━━━━━`, "round");

        // R1 开局：仿照志留纪，用非遮挡箭头小弹窗逐个介绍初始在场角色
        if (roundNum === 1 && !rs.carbIntroCalloutsDone) {
          rs.carbIntroCalloutsDone = true;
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
              traits: CARB_CALLOUT_TRAITS[p.species] || [],
              desc: p.talent
            };
          });
          await this._showCardCalloutQueue(introQueue);
          if (!this.active) return;
        }

        // 1. 回合初结算：待生效的繁殖与迁徙
        for (const p of this.game.players) {
          if (!p.alive) continue;
          if (rs.carbPendingRepro[p.pid] === roundNum) {
            delete rs.carbPendingRepro[p.pid];
            if (p.isSelf && (rs.carbDoomedEffect === "burrow_eggs" || rs.carbDoomedEffect === "parental_care")) {
              this._addLog("🏜️ 极旱荒原迅速抽干了无壳胶质卵的水分，本次旱地繁殖失败（未回血）！", "danger");
              this._emitAction(p.pid, p.pid, "attack", "dmg", "繁殖失败 (+0)", "reproduce");
            } else {
              applyHpDelta(p, 2);
              this._addLog(`🐣 ${p.name} 繁殖生效，血量 +2（→ ${fmtHp(p.hp)}）`, "heal");
              if (p.isSelf && rs.carbHasAmniote) {
                rs.carbLandBreedCount = (rs.carbLandBreedCount || 0) + 1;
                this._addLog(`🌿 旱地独立繁殖进度：${rs.carbLandBreedCount} / 2`, "heal");
              }
            }
          }
          if (rs.carbPendingMigrateHeal[p.pid] === roundNum) {
            delete rs.carbPendingMigrateHeal[p.pid];
            applyHpDelta(p, 3);
            this._addLog(`🏃 ${p.name} 凭迁徙摆脱寄生，血量 +3（→ ${fmtHp(p.hp)}）`, "heal");
          }
        }

        if (this._carbCheckFinalVictory()) {
          await this._carbTriggerVictoryAndBranch(false);
          return;
        }

        if (this.game.carnivoreCollapseRound && roundNum >= this.game.carnivoreCollapseRound) {
          this._addLog("💥 食草动物清空已满 3 回合，食肉动物触发连带淘汰！", "danger");
          me.alive = false;
          me.hp = 0;
          this._pushState(false);
          this._carbFail("collapseDeath", "collapseDeath");
          return;
        }

        // 2. 环境与地质事件结算（取消蕨类植物地质年代 +1 增益与受惠显示）
        const crcActiveRounds = [10, 11, 14, 17, 19, 21, 22, 24, 25, 27, 28];
        const isCrcRound = crcActiveRounds.includes(roundNum);
        this.game.currentEraBuffs = [];

        if (roundNum <= 9) {
          this.game.currentEvent = "石炭纪高氧煤林";
          this.game.currentEventDesc = "大气含氧量 35%；无林冠遮蔽的两栖类每回合持续失水";
          if (roundNum === 9 && !rs.carbCrcWarned) {
            rs.carbCrcWarned = true;
            this._emitBanner("warn", "气候异象预警", "南半球冰川扩张，煤林树冠大片枯黄", "请提前拉满血量，准备迎接剧变");
            this._addLog("⚠️ 气候异象预警：干冷季风吹入煤林，鳞木与芦木树冠大片发黄，请提前拉满血线！", "danger");
          }
        } else if (roundNum === 10) {
          this.game.currentEvent = "地质事件：石炭纪雨林崩溃事件";
          this.game.currentEventDesc = "气候骤冷变干，喜湿生物 -1.5 血，不喜干生物 -1 血；煤林植物剧烈枯萎";
          setCarbBodyTone("sc-carb-crc");
          await this._playCarbCrcFx();
          if (!this.active) return;
          this._emitBanner("event", "地质事件：石炭纪雨林崩溃事件", "煤林大面积枯黄", "喜湿生物 -1.5 血，鳞木与芦木濒临崩溃");
          for (const pid of [6, 7]) {
            const pl = this.game.players[pid];
            if (pl && pl.alive) {
              pl.hp = Math.min(pl.hp, 2);
              this._addLog(`🍂 ${pl.name} 在雨林崩溃中剧烈枯萎，仅剩 ${fmtHp(pl.hp)} 血，下回合即将崩溃！`, "danger");
            }
          }
        } else if (roundNum === 11) {
          this.game.currentEvent = "地质事件：石炭纪雨林崩溃事件";
          this.game.currentEventDesc = "煤林沼泽彻底崩塌，鳞木与芦木相继崩溃，水塘干涸";
          rs.carbWaterBreedLocked = true;
          const hadObligate = me.obligatePartnerId === 6 || me.obligatePartnerId === 7;
          const hadFacultative = me.facultativePartnerId === 6 || me.facultativePartnerId === 7;
          for (const pid of [6, 7]) {
            const pl = this.game.players[pid];
            if (pl && pl.alive) {
              this._carbRemoveTarget(pl, "已崩溃");
              this._addLog(`🪵 ${pl.name} 在石炭纪雨林崩溃中彻底倒伏（已崩溃）！`, "danger");
            }
          }
          // 先刷新界面并停顿 1.6 秒，让玩家清楚看到场上鳞木与芦木崩溃！
          this._pushState(false);
          await this._sleep(1600);
          if (!this.active) return;

          if (!me.alive) {
            rs.carbPendingDeathReason = hadObligate ? "obligateCollapse" : "crcBurstDeath";
            rs.carbPendingDeathNote = hadObligate ? "obligateCollapse" : "crcBurstDeath";
            this._carbCheckPlayerDead();
            return;
          }
          if (hadFacultative) {
            await this._showCarbScienceModal(carb.copy.crcCollapseModal);
            if (!this.active) return;
          }
        } else {
          this.game.currentEvent = isCrcRound ? "地质事件：石炭纪雨林崩溃事件" : "干旱荒原季风";
          this.game.currentEventDesc = isCrcRound
            ? "干旱冲击：喜湿生物 -1.5 血，不喜干生物 -1 血，喜干生物免疫"
            : "连绵煤林已碎裂为孤立生态岛屿，大气含氧量回落至 21%";
        }

        // R13：普莫诺蝎撤离 + 大型离片椎类入场（用横幅+日志呈现，不弹打断弹窗）
        if (roundNum === 13 && !rs.carbBossArrived) {
          rs.carbBossArrived = true;
          const slot1 = this.game.players[1];
          if (slot1 && slot1.alive && slot1.species === "普莫诺蝎") {
            this._addLog("💨 大气含氧量回落至 21%，普莫诺蝎被迫撤离！", "info");
            slot1.alive = false;
            slot1.exitLabel = "已撤离";
          }
          cloneSpecIntoSlot(this.game.players[1], carb.stageRosters.temnospondylBoss);
          this._emitBanner("warn", "生态洗牌", "大型离片椎类闯入荒原", "高氧巨虫陆续撤离，大型离片椎类占据最后泥塘");
          this._addLog("🐊 大型离片椎类入场！它死守最后残存泥塘，会主动抢食并发起种间竞争。", "danger");
          this._pushState(true);
          await this._sleep(500);
          const boss = this.game.players[1];
          await this._showCardCalloutQueue([{
            pid: boss.pid, name: boss.name, emoji: boss.emoji,
            badge: "新霸主登场 食肉动物", traits: CARB_CALLOUT_TRAITS[boss.species] || [], desc: boss.talent
          }]);
          if (!this.active) return;
        }

        // R14：节胸蜈蚣与古网翅目撤离，耐旱昆虫替补入场 + 长距离追猎眩晕（-0.5 血，下一回合无法捕食）
        if (roundNum === 14 && !rs.carbAridHerbsEntered) {
          rs.carbAridHerbsEntered = true;
          this._addLog("💨 节胸蜈蚣与古网翅目撤离，原始直翅目与原始甲虫进入旱原！", "info");
          cloneSpecIntoSlot(this.game.players[3], carb.stageRosters.aridHerbivore3);
          cloneSpecIntoSlot(this.game.players[5], carb.stageRosters.aridHerbivore5);
          this.game.carnivoreCollapseRound = null;
          if (me.alive && !rs.carbDoomedEffect) {
            if (me.hp > 1.5) applyHpDelta(me, -0.5);
            rs.carbDizzyNoHuntRound = 15;
            this._emitBanner("warn", "生理警报：供血吃紧", "长距离追猎后突然一阵眩晕（-0.5 血）", "下回合（第 15 回合）将因眩晕无法捕食");
            this._addLog("💓 生理警报：在干旱荒原长距离追猎后，你突然一阵眩晕、四肢发软（-0.5 血），下一回合（第 15 回合）将无法执行捕食！", "danger");
          }
          this._pushState(true);
          await this._sleep(500);
          await this._showCardCalloutQueue([3, 5].map(pid => {
            const p = this.game.players[pid];
            return {
              pid: p.pid, name: p.name, emoji: p.emoji,
              badge: "旱原新角色 食草动物", traits: CARB_CALLOUT_TRAITS[p.species] || [], desc: p.talent
            };
          }));
          if (!this.active) return;
        }

        // R15：科达树与早期针叶树替补入场
        if (roundNum === 15 && !rs.carbAridPlantsEntered) {
          rs.carbAridPlantsEntered = true;
          cloneSpecIntoSlot(this.game.players[6], carb.stageRosters.cordaitesPlant);
          cloneSpecIntoSlot(this.game.players[7], carb.stageRosters.walchiaPlant);
          this._addLog("🌲 生态演替完成：耐旱的科达树与早期针叶树取代倒伏煤林！", "info");
          if (rs.carbDizzyNoHuntRound === 15) {
            this._addLog("💫 眩晕余波未消：本回合（第 15 回合）你无法执行捕食操作！", "warn");
          }
          this._pushState(true);
          await this._sleep(450);
          await this._showCardCalloutQueue([6, 7].map(pid => {
            const p = this.game.players[pid];
            return {
              pid: p.pid, name: p.name, emoji: p.emoji,
              badge: "旱原新角色 植物", traits: CARB_CALLOUT_TRAITS[p.species] || [], desc: p.talent
            };
          }));
          if (!this.active) return;
        }

        // 结算「石炭纪雨林崩溃事件」伤害（严格遵守本体规则）
        if (isCrcRound && roundNum !== 11) {
          for (const p of this.game.players) {
            if (!p.alive || isPlant(p)) continue;
            if (p.taxonomicGroup === "节肢动物") continue;
            if (hasAttr(p, "dry")) continue;
            const dmg = hasAttr(p, "humid") ? -1.5 : -1.0;
            applyHpDelta(p, dmg);
            this._addLog(`🏜️ 地质事件：石炭纪雨林崩溃事件，${p.name} ${dmg} 血（→ ${fmtHp(p.hp)}）`, p.isSelf ? "danger" : "warn");
            if (p.hp <= 0) {
              if (p.isSelf) {
                p.alive = false;
                p.deathRound = roundNum;
                rs.carbPendingDeathReason = (roundNum >= 10 && roundNum <= 12 && !rs.carbDoomedReason) ? "crcBurstDeath" : (rs.carbDoomedReason || "freePlay");
                rs.carbPendingDeathNote = rs.carbPendingDeathReason;
                rs.carbPendingDeathChoice = rs.carbDoomedChoiceKey || null;
              } else {
                this._carbRemoveTarget(p, "已淘汰");
              }
            }
          }
          this._pushState(false);
          if (this._carbCheckPlayerDead()) return;
          await this._carbMaybeOfferHatch();
          if (!this.active) return;
          if (this._carbCheckFinalVictory()) {
            await this._carbTriggerVictoryAndBranch(false);
            return;
          }
        }

        // 渐进恶化结算（第 2 题选错至少苟延残喘 2 回合，让玩家亲眼看清失水步步灭亡）
        if (rs.carbDoomedEffect) {
          rs.carbDoomedTicks = (rs.carbDoomedTicks || 0) + 1;
          let doomDmg = -2.0;
          let doomMsg = "错误演化带来的生理崩溃持续恶化";
          if (rs.carbDoomedEffect === "grinding_teeth") {
            doomDmg = -2.0;
            doomMsg = "干燥虫壳细粉堵住咽喉，呛咳与窒息令你血量 -2";
          } else if (rs.carbDoomedEffect === "thick_esophagus") {
            doomDmg = -2.0;
            doomMsg = "干涩食道反复划伤引发剧烈内出血，血量 -2";
          } else if (rs.carbDoomedEffect === "mucus_coat") {
            doomDmg = rs.carbDoomedTicks === 1 ? -1.5 : (rs.carbDoomedTicks === 2 ? -2.0 : -2.5);
            doomMsg = `泥沙黏壳闷闭体表，持续失水与窒息令你血量 ${doomDmg}`;
          } else if (rs.carbDoomedEffect === "sweat_glands") {
            doomDmg = rs.carbDoomedTicks === 1 ? -1.5 : (rs.carbDoomedTicks === 2 ? -2.0 : -2.5);
            doomMsg = `旱原排汗加速脱水枯竭，血量 ${doomDmg}`;
          } else if (rs.carbDoomedEffect === "camel_water") {
            doomDmg = rs.carbDoomedTicks === 1 ? -1.0 : (rs.carbDoomedTicks === 2 ? -2.0 : -2.5);
            doomMsg = `裸露皮肤疯狂蒸腾，体内囤积的水分迅速漏干，血量 ${doomDmg}`;
          } else if (rs.carbDoomedEffect === "parental_care" || rs.carbDoomedEffect === "burrow_eggs") {
            doomDmg = rs.carbDoomedTicks === 1 ? -1.5 : (rs.carbDoomedTicks === 2 ? -2.0 : (rs.carbDoomedTicks === 3 ? -3.0 : -4.0));
            doomMsg = `未能打破生殖与干旱枷锁，无壳卵接连干涸、极旱持续消耗你的生机 ${doomDmg}`;
          } else if (rs.carbDoomedEffect === "premature_viviparity") {
            doomDmg = -2.0;
            doomMsg = "滞留体内的胶质卵缺氧腐败，败血症令你血量 -2";
          }
          // 保证第 2 题选错在第 1 回合苟延残喘时不暴毙，至少活满 2 回合看清失水过程
          if (["mucus_coat", "sweat_glands", "camel_water"].includes(rs.carbDoomedEffect) && rs.carbDoomedTicks === 1 && me.hp + doomDmg <= 0) {
            me.hp = 1.0;
            this._addLog(`☠️ ${doomMsg}（你强撑着剩下一口气 → 1.0 血）`, "danger");
          } else {
            applyHpDelta(me, doomDmg);
            this._addLog(`☠️ ${doomMsg}（→ ${fmtHp(me.hp)}）`, "danger");
            if (me.hp <= 0) {
              me.alive = false;
              me.deathRound = roundNum;
              rs.carbPendingDeathReason = rs.carbDoomedReason;
              rs.carbPendingDeathNote = rs.carbDoomedReason;
              rs.carbPendingDeathChoice = rs.carbDoomedChoiceKey;
              this._pushState(false);
              this._carbCheckPlayerDead();
              return;
            }
          }
        }

        // 触发第 2、3、4 次选择题（间隔拉大：R12 / R16 / R20，给玩家充足连续操作空间）
        if (roundNum === 12 && !rs.carbChoice2Asked) {
          rs.carbChoice2Asked = true;
          // 停顿 1.4 秒，让玩家看清当前局势后再弹出第 2 次选择题
          this._pushState(false);
          await this._sleep(1400);
          if (!this.active) return;
          await this._carbRunChoice2(roundNum);
          return;
        }
        if (roundNum === 16 && !rs.carbChoice3Asked) {
          rs.carbChoice3Asked = true;
          await this._carbRunChoice3(roundNum);
          return;
        }
        if (roundNum === 20 && !rs.carbChoice4Asked) {
          rs.carbChoice4Asked = true;
          await this._carbRunChoice4(roundNum);
          return;
        }

        // R21 保证触发羊膜卵孵化：大型离片椎类见泥塘彻底干涸，发动背水一战的猛扑将玩家压入濒死线（≤ 2），确保玩家必定体验【孵化】逆转！
        if (roundNum === 21 && rs.carbHasAmniote && !rs.carbHatchUsed && !rs.carbBossDesperateTriggered) {
          const boss = this.game.players[1];
          if (boss && boss.alive && me.alive) {
            rs.carbBossDesperateTriggered = true;
            if (me.hp > 2) {
              const drop = Math.round((me.hp - 1.5) * 10) / 10;
              applyHpDelta(me, -drop);
              applyHpDelta(boss, -2.0);
              this._shakeBoard();
              this._emitPredation(boss.pid, me.pid, `困兽猛扑 -${fmtHp(drop)}`, "attack");
              this._addLog(`🐊 泥塘彻底干涸，大型离片椎类发动困兽猛扑重创你（你 → ${fmtHp(me.hp)} 血），自身亦力竭 -2 血（→ ${fmtHp(boss.hp)}）！`, "danger");
              if (boss.hp <= 0) this._carbRemoveTarget(boss, "已淘汰");
              this._pushState(false);
              await this._sleep(700);
              await this._carbMaybeOfferHatch();
              if (!this.active) return;
            }
          }
        }
      }

      // 3. 第 1 顺位：寄生虫行动（无中间宿主，仅单一终宿主，每 3 回合转换）
      const para = this.game.players[0];
      if (para && para.alive) {
        this.game.activePid = 0;
        if (roundNum > 1 && roundNum % 3 === 0) {
          const candidates = this.game.players.filter(p => p.alive && !isParasite(p) && !isPlant(p) && p.pid !== para.finalHostId);
          if (candidates.length) {
            candidates.sort((a, b) => b.hp - a.hp);
            para.finalHostId = candidates[0].pid;
            this._addLog(`🕷️ ${para.name} 转换了终宿主，锁定了 ${candidates[0].name}。`, "warn");
          }
        }
        const host = this.game.players[para.finalHostId];
        if (host && host.alive) {
          if (host.selfCleanImmuneRound === roundNum || (host.migrateImmuneUntilRound && roundNum <= host.migrateImmuneUntilRound)) {
            applyHpDelta(para, -1);
            this._addLog(`🧼 ${host.name} 凭自我清洁防住了 ${para.name} 的吸血，寄生螨未捕食 -1 血（→ ${fmtHp(para.hp)}）。`, "heal");
          } else {
            applyHpDelta(host, -0.5);
            applyHpDelta(para, 0.5);
            this._markFed(para);
            this._emitPredation(para.pid, host.pid, "寄生 -0.5", "attack");
            this._addLog(`🕷️ ${para.name} 吸取终宿主 ${host.name} 0.5 血（${host.name} → ${fmtHp(host.hp)}）`, host.isSelf ? "warn" : "info");
            if (host.hp <= 0) {
              if (host.isSelf) {
                host.alive = false;
                host.deathRound = roundNum;
              } else {
                this._carbRemoveTarget(host, "已淘汰");
              }
            }
          }
        }
        this._pushState(false);
        if (this._carbCheckPlayerDead()) return;
        await this._carbMaybeOfferHatch();
        if (!this.active) return;
        await this._sleep(AI_PARASITE_RESULT_MS ? Math.min(AI_PARASITE_RESULT_MS, 450) : 400);
      }

      // 4. 第 2 顺位（前）：敌方食肉动物行动（完全使用标准 1-6 公平骰子，无任何特殊骰子）
      const rival = this.game.players[1];
      if (rival && rival.alive) {
        this.game.activePid = 1;
        const isBoss = rival.species === "大型离片椎类";
        // R20 前霸主尚有残存泥塘可每 4 回合繁殖；R21 起泥塘彻底干涸，霸主无法再繁殖
        const canBossBreed = isBoss && roundNum <= 20 && (roundNum - (rs.carbBossLastReproRound || -99)) >= 4 && rival.hp <= 3.0;

        if (canBossBreed) {
          rs.carbBossLastReproRound = roundNum;
          rs.carbPendingRepro[rival.pid] = roundNum + 1;
          this._addLog(`🐊 ${rival.name} 退回残存泥塘执行繁殖，下回合初将回复 +2 血！`, "warn");
          this._emitAction(rival.pid, rival.pid, "heal", "cross", "繁殖 (下回合+2)", "reproduce");
        } else {
          const herbs = this.game.players.filter(p => p.alive && isHerbivore(p));
          if (herbs.length) {
            const prey = herbs[roundNum % herbs.length];
            applyHpDelta(prey, -1);
            applyHpDelta(rival, 1);
            this._markFed(rival);
            this._emitPredation(rival.pid, prey.pid, "捕食", "attack");
            this._addLog(`${rival.emoji} ${rival.name} 捕食了 ${prey.name}（${prey.name} -1 → ${fmtHp(prey.hp)}，${rival.name} +1 → ${fmtHp(rival.hp)}）`, "info");
            if (prey.hp <= 0) this._carbRemoveTarget(prey, "已淘汰");
          }
          // 霸主仅在血量 ≥ 4.0 时发起种间竞争（避免霸主残血自杀出局）
          if (isBoss && rival.alive && me.alive && rival.hp >= 4.0 && roundNum % 3 === 0) {
            const rOp = 1 + Math.floor(Math.random() * 6);
            const rMe = 1 + Math.floor(Math.random() * 6);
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
            if (rival.hp <= 0) this._carbRemoveTarget(rival, "已淘汰");
            if (me.hp <= 0) {
              me.alive = false;
              me.deathRound = roundNum;
            }
          }
        }
        this._pushState(false);
        if (this._carbCheckPlayerDead()) return;
        await this._carbMaybeOfferHatch();
        if (!this.active) return;
        if (this._carbCheckFinalVictory()) {
          await this._carbTriggerVictoryAndBranch(false);
          return;
        }
        await this._sleep(AI_CARNIVORE_MS ? Math.min(AI_CARNIVORE_MS, 500) : 450);
      }

      // 5. 第 2 顺位（后）：玩家行动回合
      this.game.activePid = me.pid;
      if (roundNum === 1 && !rs.carbR1HintLogged) {
        rs.carbR1HintLogged = true;
        this._addLog(`💡 ${carb.copy.r1Hint}`, "info");
      }

      const canReproCooldown = (roundNum - (rs.carbLastReproRound || -99)) >= 2;
      const canReproNow = canReproCooldown && !rs.carbWaterBreedLocked;
      let skipActions = false;

      if (canReproCooldown) {
        const openVal = await this._waitPrompt({
          pid: me.pid,
          kind: "opening",
          title: (rs.carbHasAmniote && !this.game.players[1]?.alive && (rs.carbLandBreedCount || 0) < 2) ? `第 ${roundNum} 回合 大型离片椎类已淘汰！请执行「繁殖」完成旱地繁殖（${rs.carbLandBreedCount || 0}/2）即可通关！` : (rs.carbHasAmniote ? `第 ${roundNum} 回合 目标：旱地繁殖(${rs.carbLandBreedCount || 0}/2) + 击败大型离片椎类` : `第 ${roundNum} 回合 ${me.name}（开局抉择）`),
          options: [
            {
              value: "reproduce",
              label: rs.carbWaterBreedLocked ? "繁殖（已锁定：无水产卵）" : "繁殖 (+2血/下回合 冷却2回合)",
              color: rs.carbWaterBreedLocked ? "dark" : "emerald",
              disabled: rs.carbWaterBreedLocked,
              tip: rs.carbWaterBreedLocked
                ? "水塘已彻底干涸，无壳胶质卵无法在干旱陆地存活，当前无法繁殖。"
                : "放弃本回合主动操作，下回合开始时血量 +2（每 2 回合可执行一次）。"
            },
            {
              value: "skip",
              label: "进入主动操作",
              color: "default",
              tip: "跳过繁殖，进入本回合主动操作。"
            }
          ]
        });
        this.game.myPrompt = null;
        if (!this.active) return;

        if (openVal === "reproduce" && canReproNow) {
          skipActions = true;
          rs.carbLastReproRound = roundNum;
          rs.carbPendingRepro[me.pid] = roundNum + 1;
          this._addLog("🐣 你选择了繁殖（冷却 2 回合），下回合开始时血量 +2。", "heal");
          this._emitAction(me.pid, me.pid, "heal", "cross", "繁殖 (下回合+2)", "reproduce");
          this._pushState(false);
          await this._sleep(400);
        }
      }

      if (!skipActions) {
        let actionsLeft = 3;
        let usedPred = false;
        let usedComp = false;
        let usedClean = false;
        let usedAmbush = false;
        let usedSymbiosis = false;

        while (actionsLeft > 0 && this.active && me.alive) {
          const aliveHerbs = this.game.players.filter(p => p.alive && isHerbivore(p));
          const herbPids = aliveHerbs.map(h => h.pid);
          const aliveRival = this.game.players[1] && this.game.players[1].alive ? this.game.players[1] : null;
          const ambushReady = Boolean(rs.carbAmbushArmed && rs.carbAmbushArmed.activeRound === roundNum);
          const armedName = ambushReady && this.game.players[rs.carbAmbushArmed.targetId]
            ? this.game.players[rs.carbAmbushArmed.targetId].name
            : "";
          const canAmbush = !usedPred && !usedAmbush && !ambushReady && herbPids.length > 0 && (roundNum - (rs.carbLastAmbushRound || -99)) >= 2;
          const hasPartner = me.facultativePartnerId !== null || me.obligatePartnerId !== null;
          const symTargets = (!hasPartner && roundNum <= 10)
            ? this.game.players.filter(p => p.alive && !p.isSelf && !isParasite(p)).map(p => p.pid)
            : [];

          const dizzyBlocked = rs.carbDizzyNoHuntRound === roundNum;
          const options = [
            {
              type: "animal_prey",
              label: dizzyBlocked ? "捕食（眩晕无法捕食）" : (ambushReady ? `捕食 (伏击${armedName}就绪)` : "捕食"),
              tip: dizzyBlocked
                ? "长距离追猎后的眩晕余波未消，本回合无法执行捕食。"
                : (rs.carbAmphibianTalentActive
                  ? "捕食无脊椎动物额外造成 +1 伤害（目标 -2 血），自身回血仍为 +1。"
                  : "指定一只存活食草动物发动捕食（目标 -1 血，自身 +1 血）。"),
              color: dizzyBlocked ? "dark" : "emerald",
              needsTarget: true,
              validTargets: dizzyBlocked ? [] : herbPids,
              enabled: !dizzyBlocked && !usedPred && herbPids.length > 0
            },
            {
              type: "stealth_ambush",
              label: "🥷 潜行伏击",
              tip: "放弃本回合捕食，锁定一名食草动物；下回合对其捕食造成 3 点伤害、自身 +2 血且不可防御（冷却 1 回合）。",
              color: "purple",
              needsTarget: true,
              validTargets: herbPids,
              enabled: canAmbush
            },
            {
              type: "compete",
              label: "种间竞争",
              tip: "向另一位食肉动物发起标准 6 面骰对决（平局各 -1；胜者 -0.5，败者 -1.5）。",
              color: "danger",
              needsTarget: true,
              validTargets: (!usedComp && aliveRival) ? [aliveRival.pid] : [],
              enabled: Boolean(!usedComp && aliveRival)
            },
            ...(!hasPartner && roundNum <= 10 ? [
              {
                type: "facultative_symbiosis",
                label: "🤝 兼性互利共生",
                tip: "向一名陆地伙伴发起兼性互利共生（每回合各 +0.5 血；若一方崩溃，另一方 -2 血）。",
                color: "amber",
                needsTarget: true,
                validTargets: symTargets,
                enabled: !usedSymbiosis && symTargets.length > 0
              },
              {
                type: "obligate_symbiosis",
                label: "🔗 专性互利共生",
                tip: "向一名陆地伙伴发起专性互利共生（每回合各 +0.5 血；同生共死，一方崩溃另一方立刻连带崩溃）。",
                color: "amber",
                needsTarget: true,
                validTargets: symTargets,
                enabled: !usedSymbiosis && symTargets.length > 0
              }
            ] : []),
            {
              type: "self_clean",
              label: "自我清洁",
              tip: "发动后下一回合免疫寄生虫的捕食。",
              color: "default",
              needsTarget: false,
              enabled: Boolean(!usedClean && para && para.alive)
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
            title: (rs.carbHasAmniote && !this.game.players[1]?.alive && (rs.carbLandBreedCount || 0) < 2) ? `第 ${roundNum} 回合 大型离片椎类已淘汰！下个可繁殖回合点击「繁殖」（${rs.carbLandBreedCount || 0}/2）即可通关` : (rs.carbHasAmniote ? `第 ${roundNum} 回合 目标：旱地繁殖(${rs.carbLandBreedCount || 0}/2) + 击败大型离片椎类` : `第 ${roundNum} 回合 你的回合（${me.name}）`),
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

          if (actType === "facultative_symbiosis" || actType === "obligate_symbiosis") {
            const target = this.game.players[targetId];
            if (!target || !target.alive) continue;
            usedSymbiosis = true;
            actionsLeft -= 1;

            if (!isPlant(target)) {
              let msg = carb.copy.animalRejectToast.herbivore;
              if (target.species === "普莫诺蝎") msg = carb.copy.animalRejectToast.pulmonoscorpius;
              else if (target.species === "大型离片椎类") msg = carb.copy.animalRejectToast.temnospondyl;
              showCarbBottomToast(msg);
              this._addLog(`🚫 ${msg}`, "warn");
              this._pushState(false);
              continue;
            }

            if (target.pid === 8) {
              await showCarbPlantFullscreenModal(this, carb.plantSymbiosisModals.seedfernReject);
              if (!this.active) return;
              this._addLog("🌴 早期种子蕨拒绝了你的结盟邀请。", "warn");
              this._pushState(false);
              continue;
            }

            const isObligate = actType === "obligate_symbiosis";
            if (isObligate) {
              me.obligatePartnerId = target.pid;
              target.obligatePartnerId = me.pid;
              rs.carbSymbiosisType = "obligate";
            } else {
              me.facultativePartnerId = target.pid;
              target.facultativePartnerId = me.pid;
              rs.carbSymbiosisType = "facultative";
            }
            rs.carbSymbiosisPartnerId = target.pid;
            rs.carbDesiccationStreak = 0;

            const modalCfg = target.pid === 6 ? carb.plantSymbiosisModals.lepidodendronAccept : carb.plantSymbiosisModals.calamitesAccept;
            await showCarbPlantFullscreenModal(this, modalCfg);
            if (!this.active) return;

            this._addLog(`🤝 你与 ${target.name} 建立了${isObligate ? "专性" : "兼性"}互利共生！陆地干燥伤害显著降低，${target.name} 回合末将触发【光合产物分流】（光合 +1 后分流 -1）。`, "heal");
            this._pushState(false);
            continue;
          }

          if (actType === "stealth_ambush") {
            if (!canAmbush) continue;
            const target = this.game.players[targetId];
            if (!target || !target.alive || !isHerbivore(target)) continue;
            usedAmbush = true;
            usedPred = true;
            actionsLeft -= 1;
            rs.carbLastAmbushRound = roundNum;
            rs.carbAmbushArmed = { targetId: target.pid, activeRound: roundNum + 1 };
            this._addLog(`🥷 你隐入暗影锁定了 ${target.name}，下回合对其捕食将触发不可防御的潜行伏击（伤害 3，回血 +2）！`, "info");
            this._pushState(false);
            continue;
          }

          if (actType === "animal_prey") {
            const target = this.game.players[targetId];
            if (!target || !target.alive || !isHerbivore(target)) continue;
            usedPred = true;
            actionsLeft -= 1;

            if (rs.carbDoomedEffect === "grinding_teeth" || rs.carbDoomedEffect === "thick_esophagus") {
              applyHpDelta(me, -0.5);
              this._addLog(`😖 捕食 ${target.name} 失败！干涩卡喉与内壁划伤令你反扣 -0.5 血（→ ${fmtHp(me.hp)}）。`, "danger");
              if (me.hp <= 0) {
                me.alive = false;
                me.deathRound = roundNum;
                rs.carbPendingDeathReason = rs.carbDoomedReason;
                rs.carbPendingDeathNote = rs.carbDoomedReason;
                rs.carbPendingDeathChoice = rs.carbDoomedChoiceKey;
                this._pushState(false);
                this._carbCheckPlayerDead();
                return;
              }
              this._pushState(false);
              continue;
            }

            const isAmbushHit = Boolean(ambushReady && rs.carbAmbushArmed.targetId === target.pid);
            if (isAmbushHit) {
              rs.carbAmbushArmed = null;
              applyHpDelta(target, -3);
              applyHpDelta(me, 2);
              this._markFed(me);
              target.scaredRound = roundNum;
              this._emitPredation(me.pid, target.pid, "潜行伏击 -3", "attack");
              this._addLog(`🥷 潜行伏击命中 ${target.name}！造成 3 点伤害（→ ${fmtHp(target.hp)}），你回复 +2 血（→ ${fmtHp(me.hp)}）！`, "heal");
              if (target.hp <= 0) this._carbRemoveTarget(target, "已淘汰");
            } else {
              // 前 6 回合（获得【唾液腺与肌肉舌】前）：有概率触发“捕食成功但不加血”，且保证 R1-R6 至少触发 1 次
              const forceDrySwallow = roundNum >= 4 && roundNum <= 6 && !rs.carbHasSaliva && !rs.carbDrySwallowSeen;
              const triggerDrySwallow = !rs.carbHasSaliva && roundNum <= 6 && (forceDrySwallow || (roundNum >= 2 && Math.random() < 0.35));

              if (triggerDrySwallow) {
                applyHpDelta(target, -1);
                this._markFed(me);
                target.scaredRound = roundNum;
                this._emitPredation(me.pid, target.pid, "捕食成功，但你吞不下去", "attack");
                this._addLog(`😮‍💨 捕食成功，但你吞不下去！（${target.name} -1 → ${fmtHp(target.hp)}，你未获回血）`, "warn");
                if (target.hp <= 0) this._carbRemoveTarget(target, "已淘汰");
                this._pushState(false);
                await this._sleep(1100);
                if (!this.active) return;

                if (!rs.carbDrySwallowSeen) {
                  rs.carbDrySwallowSeen = true;
                  await this._showCarbScienceModal(carb.copy.firstDrySwallowModal);
                  if (!this.active) return;
                } else {
                  this._emitBanner("warn", "捕食受挫", "捕食成功，但你吞不下去", "干燥虫壳卡在咽喉，未能回血");
                  await this._sleep(1300);
                  if (!this.active) return;
                }
                continue;
              }

              const useAmphTalent = Boolean(rs.carbAmphibianTalentActive && isInvertebratePrey(target));
              const preyDefends = target.species === "节胸蜈蚣" && Math.random() < 0.5;
              if (preyDefends) {
                const roll = Math.random();
                if (roll < 0.25) {
                  if (useAmphTalent) {
                    applyHpDelta(target, -1);
                    this._addLog(`🛡️ ${target.name} 防御挡下致命一击（仍受两栖天赋 -1 → ${fmtHp(target.hp)}），你本次捕食未获回血。`, "warn");
                    if (target.hp <= 0) this._carbRemoveTarget(target, "已淘汰");
                  } else {
                    this._addLog(`🛡️ ${target.name} 凭厚重背甲成功防御，你的捕食落空！`, "warn");
                  }
                } else {
                  const baseDmg = roll < 0.75 ? 1 : 2;
                  const totalDmg = baseDmg + (useAmphTalent ? 1 : 0);
                  applyHpDelta(target, -totalDmg);
                  applyHpDelta(me, 1);
                  this._markFed(me);
                  target.scaredRound = roundNum;
                  this._emitPredation(me.pid, target.pid, `捕食 -${totalDmg}`, "attack");
                  this._addLog(`🎯 你突破 ${target.name} 防御造成 -${totalDmg} 血（→ ${fmtHp(target.hp)}），自身 +1 血（→ ${fmtHp(me.hp)}）。`, "heal");
                  if (target.hp <= 0) this._carbRemoveTarget(target, "已淘汰");
                }
              } else {
                const totalDmg = 1 + (useAmphTalent ? 1 : 0);
                applyHpDelta(target, -totalDmg);
                applyHpDelta(me, 1);
                this._markFed(me);
                target.scaredRound = roundNum;
                this._emitPredation(me.pid, target.pid, `捕食 -${totalDmg}`, "attack");
                this._addLog(`🎯 你捕食了 ${target.name}（${target.name} -${totalDmg} → ${fmtHp(target.hp)}，你 +1 → ${fmtHp(me.hp)}）。`, "heal");
                if (target.hp <= 0) this._carbRemoveTarget(target, "已淘汰");
              }
            }
            this._pushState(false);
            continue;
          }

          if (actType === "compete") {
            const target = this.game.players[targetId];
            if (!target || !target.alive || !isCarnivore(target)) continue;
            usedComp = true;
            actionsLeft -= 1;
            // 第三幕完成孵化后，基部羊膜动物状态全面占优，对濒危大型离片椎类启用有利假骰子（玩家 3-6，霸主 1-4）
            const useAct3AdvantageDice = Boolean(rs.carbHasAmniote && rs.carbHatchUsed && target.species === "大型离片椎类");
            const rMe = useAct3AdvantageDice ? (3 + Math.floor(Math.random() * 4)) : (1 + Math.floor(Math.random() * 6));
            const rOp = useAct3AdvantageDice ? (1 + Math.floor(Math.random() * 4)) : (1 + Math.floor(Math.random() * 6));
            this._emitCompetition(me.pid, target.pid, `种间竞争 ${rMe}:${rOp}`, rMe, rOp);
            if (rMe === rOp) {
              applyHpDelta(me, -1);
              applyHpDelta(target, -1);
              this._addLog(`🎲 种间竞争打平（${rMe} vs ${rOp}）：双方各 -1 血（你 → ${fmtHp(me.hp)}，${target.name} → ${fmtHp(target.hp)}）`, "warn");
            } else if (rMe > rOp) {
              applyHpDelta(me, -0.5);
              applyHpDelta(target, -1.5);
              this._addLog(`🎲 种间竞争获胜（${rMe} vs ${rOp}）：你 -0.5 → ${fmtHp(me.hp)}，${target.name} -1.5 → ${fmtHp(target.hp)}！`, "heal");
            } else {
              applyHpDelta(me, -1.5);
              applyHpDelta(target, -0.5);
              this._addLog(`🎲 种间竞争落败（${rMe} vs ${rOp}）：你 -1.5 → ${fmtHp(me.hp)}，${target.name} -0.5 → ${fmtHp(target.hp)}`, "danger");
              this._shakeBoard();
            }
            if (target.hp <= 0) {
              if (target.species === "大型离片椎类" && roundNum < 21) {
                target.hp = 1.5;
                this._addLog("🐊 大型离片椎类嘶吼着退回泥塘边缘，死死撑住最后一口气（1.5 血）！", "warn");
              } else {
                this._carbRemoveTarget(target, "已淘汰");
              }
            }
            if (me.hp <= 0) {
              me.alive = false;
              me.deathRound = roundNum;
            }
            this._pushState(false);
            if (this._carbCheckPlayerDead()) return;
            await this._carbMaybeOfferHatch();
            if (!this.active) return;
            if (this._carbCheckFinalVictory()) {
              await this._carbTriggerVictoryAndBranch(false);
              return;
            }
            continue;
          }
        }
      }

      // 6. 第 3 顺位：食草动物行动（取消植物年代 +1 后，未被驱赶的食草节肢动物轮流啃食盟友植物，不护林必在 R7-R8 啃死盟友）
      const alliedPlant = rs.carbSymbiosisPartnerId != null ? this.game.players[rs.carbSymbiosisPartnerId] : null;
      let alliedGrazedThisRound = 0;
      for (const pid of [3, 4, 5]) {
        const h = this.game.players[pid];
        if (!h || !h.alive) continue;
        if (h.hp <= 1.5 && (roundNum - (rs.carbHerbLastRepro[pid] || -99)) >= 2) {
          rs.carbHerbLastRepro[pid] = roundNum;
          rs.carbPendingRepro[pid] = roundNum + 1;
          this._addLog(`${h.emoji} ${h.name} 血量吃紧，选择繁殖休整（下回合 +2 血）。`, "info");
          continue;
        }
        const alivePlants = this.game.players.filter(p => p.alive && isPlant(p));
        if (!alivePlants.length) continue;

        let plantTarget = alivePlants[roundNum % alivePlants.length];
        if (roundNum <= 9 && alliedPlant && alliedPlant.alive) {
          const others = alivePlants.filter(p => p.pid !== alliedPlant.pid);
          if (h.scaredRound === roundNum) {
            // 玩家本回合刚捕食驱赶了它，它被迫转向其他植物
            plantTarget = others.length ? others[roundNum % others.length] : alliedPlant;
          } else {
            // 若玩家本回合完全没驱赶任何食草动物，所有存活食草都会围啃盟友；若玩家积极驱赶过，其余食草仅部分啃食盟友
            const playerProtected = this.game.players.some(x => isHerbivore(x) && x.scaredRound === roundNum);
            if (!playerProtected || alliedGrazedThisRound === 0) {
              plantTarget = alliedPlant;
              alliedGrazedThisRound += 1;
            } else {
              plantTarget = others.length ? others[(roundNum + pid) % others.length] : alliedPlant;
            }
          }
        }
        applyHpDelta(plantTarget, -1);
        applyHpDelta(h, 1);
        this._markFed(h);
        this._addLog(`${h.emoji} ${h.name} 啃食了 ${plantTarget.name}（${plantTarget.name} -1 → ${fmtHp(plantTarget.hp)}）`, plantTarget === alliedPlant ? "warn" : "info");
        if (plantTarget.hp <= 0) {
          const wasAllied = plantTarget === alliedPlant;
          this._carbRemoveTarget(plantTarget, "已崩溃");
          if (wasAllied) {
            recordCarbNote(this, "allyEatenEarly");
            rs.carbAllyEatenBeforeCrc = true;
          }
          if (wasAllied && !me.alive) {
            rs.carbPendingDeathReason = rs.carbSymbiosisType === "obligate" ? "obligateCollapse" : "allyEatenEarly";
            rs.carbPendingDeathNote = rs.carbPendingDeathReason;
            this._pushState(false);
            this._carbCheckPlayerDead();
            return;
          }
        }
      }

      // 7. 第 4 顺位：植物行动（未加入共生的植物执行光合作用 +1；加入共生的植物先光合作用 +1，再触发【光合产物分流】-1 维持共生开销）
      for (const pid of [6, 7, 8]) {
        const pl = this.game.players[pid];
        if (!pl || !pl.alive) continue;
        const inSymbiosis = pl.facultativePartnerId !== null || pl.obligatePartnerId !== null;
        if (!inSymbiosis) {
          applyHpDelta(pl, 1);
        } else {
          const preHp = pl.hp;
          applyHpDelta(pl, 1);
          this._emitAction(pl.pid, pl.pid, "heal", "leaf", "光合作用 +1", "photosynthesis");
          pl.hp = preHp;
          this._addLog(`🌿 ${pl.name} 回合末【光合作用】+1 血，随后因互利共生触发【光合产物分流】-1 血（维持阴湿林冠与共生开销，血量 → ${fmtHp(pl.hp)}）`, "info");
          this._emitAction(pl.pid, pl.pid, "buff", "bond", "光合产物分流 -1", "symbiosis_facultative");
        }
      }

      // 8. 回合末结算：互利共生（+0.5）与陆地干燥失水 + 饥饿判定
      const partnerId = me.facultativePartnerId !== null ? me.facultativePartnerId : me.obligatePartnerId;
      const partner = partnerId !== null ? this.game.players[partnerId] : null;
      const hasAlivePlantAlly = Boolean(partner && partner.alive && isPlant(partner));

      if (hasAlivePlantAlly) {
        applyHpDelta(me, 0.5);
        applyHpDelta(partner, 0.5);
        this._addLog(`🤝 互利共生生效：你与 ${partner.name} 各 +0.5 血（${partner.name} → ${fmtHp(partner.hp)}）`, "heal");
      }

      // 陆地干燥失水结算（获得【角质鳞片】前生效；第 2 题选错后由渐进恶化接管失水，不重复叠加秒杀）
      const inSkinDoom = ["mucus_coat", "sweat_glands", "camel_water"].includes(rs.carbDoomedEffect);
      if (!rs.carbHasKeratin && !inSkinDoom && me.alive && roundNum !== 11) {
        if (hasAlivePlantAlly) {
          applyHpDelta(me, -0.5);
          this._addLog(`☀️ 林冠遮荫下仍有轻微干燥失水 -0.5 血（与互利共生 +0.5 抵消，当前 ${fmtHp(me.hp)} 血）`, "info");
        } else {
          rs.carbDesiccationStreak = (rs.carbDesiccationStreak || 0) + 1;
          const dryTable = [-1.5, -2.0, -2.5, -3.0];
          const dryDmg = dryTable[Math.min(rs.carbDesiccationStreak - 1, dryTable.length - 1)];
          applyHpDelta(me, dryDmg);
          this._addLog(`🔥 裸露皮肤在干燥空气中剧烈失水 ${dryDmg} 血（→ ${fmtHp(me.hp)}）！`, "danger");
          if (me.hp <= 0) {
            me.alive = false;
            me.deathRound = roundNum;
            rs.carbPendingDeathReason = rs.carbSymbiosisPartnerId != null && roundNum <= 9 ? "allyEatenEarly" : "noAllianceDry";
            rs.carbPendingDeathNote = rs.carbPendingDeathReason;
            this._pushState(false);
            this._carbCheckPlayerDead();
            return;
          }
        }
      }

      // 饥饿结算（本体规则：食肉动物连续 2 回合未成功捕食，自身 -1 血）
      if (me.alive) {
        if (!me.fedThisRound) {
          me.roundsSinceFed = (me.roundsSinceFed || 0) + 1;
          if (me.roundsSinceFed >= 2) {
            applyHpDelta(me, -1);
            this._addLog(`🍽️ 你已连续 ${me.roundsSinceFed} 回合未能成功捕食，饥饿 -1 血（→ ${fmtHp(me.hp)}）`, "danger");
            if (me.hp <= 0) {
              me.alive = false;
              me.deathRound = roundNum;
              rs.carbPendingDeathReason = rs.carbDoomedReason || "starvation";
              rs.carbPendingDeathNote = rs.carbDoomedReason || "starvation";
              rs.carbPendingDeathChoice = rs.carbDoomedChoiceKey || null;
              this._pushState(false);
              this._carbCheckPlayerDead();
              return;
            }
          }
        } else {
          me.roundsSinceFed = 0;
        }
      }

      this._pushState(false);
      await this._carbMaybeOfferHatch();
      if (!this.active) return;

      if (this._carbCheckFinalVictory()) {
        await this._carbTriggerVictoryAndBranch(false);
        return;
      }

      // 第 6 回合结束后触发第 1 次抉择（消化系统改造）
      if (roundNum === 6 && !rs.carbChoice1Asked) {
        rs.carbChoice1Asked = true;
        await this._sleep(500);
        if (!this.active) return;
        await this._carbRunChoice1(roundNum);
        return;
      }

      if (roundNum >= carb.maxRounds) {
        me.alive = false;
        this._pushState(false);
        this._carbFail(rs.carbDoomedReason || "timeout", rs.carbDoomedReason || "timeout", rs.carbDoomedChoiceKey || null);
        return;
      }

      await this._sleep(320);
      if (!this.active) return;
      await this._runCarboniferousRound(roundNum + 1, false);
    }
  });

  // 向核心引擎注册石炭纪章节插件
  Shared.registerChapter({
    id: CHAPTER_ID,
    dlcId: null,
    storeUrl: "",
    branch: null,
    bgmTrack: "carboniferous",
    bodyClasses: ["sc-campaign-carboniferous"],
    transientBodyClasses: ["sc-carb-coal", "sc-carb-crc", "sc-carb-arid", "sc-carb-amniote"],
    parasiteHighHpLock: false,
    competitiveRelease: false,
    isExtinctBoss: () => false,
    level: carb,
    portraits: global.CARBONIFEROUS_PORTRAITS,
    sceneArt: {
      carb_coalforest: carbArt.coalforest,
      carb_lepidodendron_ally: carbArt.lepidodendronAlly,
      carb_calamites_ally: carbArt.calamitesAlly,
      carb_seedfern_reject: carbArt.seedfernReject,
      carb_arid_island: carbArt.aridIsland,
      carb_branching: carbArt.branching,
      carb_dino_bird: carbArt.dinoBirdFx || carbArt.branching,
      carb_fossil: carbArt.fossil
    },
    specimenScenes: ["carb_fossil"],
    traitIcons: {
      "唾液腺与肌肉舌": TONGUE_ICON,
      saliva_tongue: TONGUE_ICON,
      "角质鳞片": SCALES_ICON,
      keratin_scales: SCALES_ICON,
      "双循环心脏": HEART_ICON,
      double_circulation: HEART_ICON,
      "羊膜卵": EGG_ICON,
      amniotic_egg: EGG_ICON,
      "单下颞颥孔": SYNAPSID_SKULL_ICON,
      synapsid_fenestra: SYNAPSID_SKULL_ICON,
      "双颞颥孔": DIAPSID_SKULL_ICON,
      diapsid_fenestra: DIAPSID_SKULL_ICON
    },
    initialGameConfig: {
      currentEraBuffs: [],
      currentEvent: "石炭纪高氧煤林",
      currentEventDesc: carb.goalShort
    },

    createRunState: () => ({
      carbMaxChoiceLevel: 0,
      carbR1HintLogged: false,
      carbDizzyNoHuntRound: -1,
      carbDesiccationStreak: 0,
      carbDrySwallowSeen: false,
      carbSymbiosisPartnerId: null,
      carbSymbiosisType: null,
      carbAmphibianTalentActive: false,
      carbHasSaliva: false,
      carbHasKeratin: false,
      carbHasDoubleCirc: false,
      carbHasAmniote: false,
      carbWaterBreedLocked: false,
      carbLandBreedCount: 0,
      carbHatchUsed: false,
      carbBossDesperateTriggered: false,
      carbChoice1Asked: false,
      carbChoice2Asked: false,
      carbChoice3Asked: false,
      carbChoice4Asked: false,
      carbCrcWarned: false,
      carbBossArrived: false,
      carbAridHerbsEntered: false,
      carbAridPlantsEntered: false,
      carbDoomedEffect: null,
      carbDoomedTicks: 0,
      carbDoomedReason: null,
      carbDoomedChoiceKey: null,
      carbPendingDeathReason: null,
      carbPendingDeathNote: null,
      carbPendingDeathChoice: null,
      carbLastReproRound: -99,
      carbLastAmbushRound: -99,
      carbBossLastReproRound: -99,
      carbAmbushArmed: null,
      carbPendingRepro: {},
      carbPendingMigrateHeal: {},
      carbHerbLastRepro: {}
    }),

    start: (engine, skipIntro = false) => {
      warmCarbAssets();
      ensureCarbBgm();
      const ch = getChapterLedger(engine.ledger, CHAPTER_ID);
      if (!skipIntro && ch.flags && ch.flags.branchSaveUnlocked && typeof document !== "undefined" && document.getElementById) {
        engine._prepareChapterStart(CHAPTER_ID, { recordGenericAttempt: false });
        ensureCarbBgm();
        const curLabel = ch.branch === "synapsid" ? "合弓纲" : (ch.branch === "sauropsid" ? "蜥形纲" : "尚未选定");
        engine._showCinemaHtml(`
          <div class="sc-cinema-stage">
            ${buildSceneHtml("carb_branching")}
            <div class="sc-cinema-body">
              <div class="text-[11px] tracking-[0.14em] uppercase text-amber-300">石炭纪 永久分叉存档点</div>
              <h2 class="text-lg sm:text-xl text-[#fff5dd] font-serif-title mt-1">已检测到基部类群分叉存档点</h2>
              <p class="mt-2 text-xs sm:text-sm text-[#e6f0ed] leading-relaxed">你已通关石炭纪（当前激活路线：${escapeHtml(curLabel)}）。你可以直接跳回基部羊膜类分叉点切换合弓纲或蜥形纲路线，两条线的记录与成就都会分别保存；也可以从第 1 回合重新挑战石炭纪。</p>
            </div>
            <div class="sc-cinema-footer flex items-center justify-end gap-2 flex-wrap">
              <button type="button" id="sc-carb-entry-replay" class="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sky-100 text-xs transition">从第 1 回合重新游玩</button>
              <button type="button" id="sc-carb-entry-branch" class="sc-lobby-btn-primary px-5 py-2 rounded-xl text-sm">直达基部类群分叉点</button>
            </div>
          </div>
        `);
        const rBtn = document.getElementById("sc-carb-entry-replay");
        if (rBtn) {
          rBtn.onclick = () => {
            safeSound("click");
            engine._hideCinema();
            engine._prepareChapterStart(CHAPTER_ID, { recordGenericAttempt: true });
            ensureCarbBgm();
            engine._playIntroSlide(0);
          };
        }
        const bBtn = document.getElementById("sc-carb-entry-branch");
        if (bBtn) {
          bBtn.onclick = () => {
            safeSound("click");
            engine._carbTriggerVictoryAndBranch(true);
          };
        }
        return;
      }

      engine._prepareChapterStart(CHAPTER_ID, { recordGenericAttempt: true });
      ensureCarbBgm();
      if (skipIntro) {
        engine._beginMatch();
      } else {
        engine._playIntroSlide(0);
      }
    },

    onBeginMatch: (engine) => {
      warmCarbAssets();
      ensureCarbBgm();
      setCarbBodyTone("sc-carb-coal");
      engine._addLog(`=== ${carb.era} ${carb.chapterSubtitle} ===`, "round");
      engine._emitBanner("era", carb.chapterName, carb.chapterSubtitle, carb.goalShort);
      engine._pushState(true);
      engine._runCarboniferousRound(1, false);
    },

    getGoalText: (engine) => {
      const rs = engine.runState || {};
      const r = engine.game?.roundNum || 1;
      if (rs.carbHasAmniote) {
        const bossDown = !engine.game.players[1]?.alive ? "已完成" : "未完成";
        return `最终目标：旱地繁殖[${rs.carbLandBreedCount || 0}/2] + 击败大型离片椎类[${bossDown}]（R${r}/${carb.maxRounds}）`;
      }
      if (rs.carbWaterBreedLocked) {
        return `干旱求生：熬过繁殖锁死期并迎战大型离片椎类（R${r}/${carb.maxRounds}）`;
      }
      if (rs.carbSymbiosisPartnerId != null) {
        const ally = engine.game.players[rs.carbSymbiosisPartnerId];
        const allyHp = ally && ally.alive ? fmtHp(ally.hp) : "0";
        return `煤林护林：保护盟友${ally ? ally.name : ""}(${allyHp}血)并稳步演化（R${r}/${carb.maxRounds}）`;
      }
      return `紧急目标：寻找陆地植物盟友抵御干燥失水（R${r}/${carb.maxRounds}）`;
    },

    getBarTraitState: (engine) => {
      const me = engine.game.players[carb.playerPid];
      const count = (me?.traits || []).length;
      const rs = engine.runState || {};
      let iconHtml = LUNG_ICON;
      let iconKey = "carb_lung";
      if (rs.carbHasAmniote) {
        iconHtml = EGG_ICON;
        iconKey = "carb_egg";
      } else if (rs.carbHasDoubleCirc) {
        iconHtml = HEART_ICON;
        iconKey = "carb_heart";
      } else if (rs.carbHasKeratin) {
        iconHtml = SCALES_ICON;
        iconKey = "carb_scales";
      } else if (rs.carbHasSaliva) {
        iconHtml = TONGUE_ICON;
        iconKey = "carb_tongue";
      }
      return {
        iconKey,
        iconHtml,
        text: `进化特征(${count}) 点击查看`,
        urgent: false
      };
    },

    decorateCard: (engine, p, card) => {
      if (!p.alive && !p.isSelf && card._parts) {
        const label = p.exitLabel || "已淘汰";
        if (card._parts.hpNumber) card._parts.hpNumber.textContent = label;
        if (card._parts.fossilSlot) {
          card._parts.fossilSlot.innerHTML = `<span class="fossil-stamp" aria-hidden="true">${escapeHtml(label)}</span>`;
        }
      }
      if (isPlant(p) && !p.isInfiniteHp && p.alive && card._parts) {
        const cap = p.maxPlantHp || 10;
        if (card._parts.hpNumber) card._parts.hpNumber.textContent = `${fmtHp(p.hp)}`;
        if (card._parts.hpBar) card._parts.hpBar.style.width = `${Math.min(100, Math.max(0, (p.hp / cap) * 100))}%`;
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
      const maxLevel = (retryMode && typeof retryMode === "object" && typeof retryMode.carbChoiceLevel === "number")
        ? retryMode.carbChoiceLevel
        : (engine.runState.carbMaxChoiceLevel || 0);

      // #6 & #7: 若为选择题错误导致的失败，推荐最早做错的那一次选择；若为常规战斗/饥饿/超时出局，不标“推荐”，所有返回按钮一致
      const eligible = CP_ORDER
        .filter((key, idx) => (idx + 1) <= maxLevel && engine.checkpoints && engine.checkpoints[key]);
      const fk = retryMode && typeof retryMode === "object" ? (retryMode.carbFailureKey || "") : "";
      const isChoiceFail = Boolean(fk.startsWith("wrong") || (engine.runState.carbFirstWrongCp && fk && !["freePlay", "starvation", "timeout", "battleDeath", "crcDesiccation"].includes(fk)));
      const recommended = isChoiceFail
        ? ((engine.runState.carbFirstWrongCp && eligible.includes(engine.runState.carbFirstWrongCp)) ? engine.runState.carbFirstWrongCp : (eligible[eligible.length - 1] || null))
        : null;

      const customRetryHtml = eligible.map(key => {
        const label = CP_LABELS[key] || key;
        if (key === recommended) {
          return `<button type="button" data-carb-cp="${escapeHtml(key)}" class="sc-lobby-btn-primary px-4 py-2 rounded-xl text-xs sm:text-sm">${escapeHtml(label)}（推荐）</button>`;
        }
        return `<button type="button" data-carb-cp="${escapeHtml(key)}" class="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sky-100 text-xs transition">${escapeHtml(label)}</button>`;
      }).join("");

      return {
        scene: "carb_fossil",
        logSummary: `📜 演化日志已记录：第 ${ch.attempts} 次石炭纪试错，已解锁记录 ${ch.notes.length} 项`,
        restartLabel: "快速重开（跳过开场）",
        customRetryHtml,
        bindCustomEvents: (eng) => {
          document.querySelectorAll("[data-carb-cp]").forEach(btn => {
            btn.onclick = () => {
              safeSound("click");
              eng._hideCinema();
              resumeCarbCheckpoint(eng, btn.dataset.carbCp);
            };
          });
        }
      };
    },

    onExit: (engine) => {
      engine.checkpoints = {};
      clearCarbFxOverlays();
      setCarbBodyTone("");
      if (typeof engine._hideTraitHoverTip === "function") engine._hideTraitHoverTip();
    },

    // 演化日志：严禁剧透标题，第二题 D 彩蛋标题定稿为“骆驼式的生存智慧”
    readArchive: (ledger) => {
      const ch = getChapterLedger(ledger, CHAPTER_ID);
      const wrongChoiceDefs = [
        { id: "digest_grind", key: "1A", label: "演化厚重碾碎齿板", deathTitle: carb.copy.deathReasons.wrongDigestGrind.title },
        { id: "digest_esophagus", key: "1C", label: "加粗食道肌肉强力挤压", deathTitle: carb.copy.deathReasons.wrongDigestEsophagus.title },
        { id: "digest_soak", key: "1D", label: "抓到虫子叼回水塘泡软", deathTitle: carb.copy.deathReasons.wrongDigestSoakEgg.title },
        { id: "integ_mucus", key: "2B", label: "分泌高黏度多糖锁水膜", deathTitle: carb.copy.deathReasons.wrongIntegMucus.title },
        { id: "integ_sweat", key: "2C", label: "演化皮下汗腺与散热网", deathTitle: carb.copy.deathReasons.wrongIntegSweat.title },
        { id: "integ_camel", key: "2D", label: "把大量的水提前囤积在体内", deathTitle: carb.copy.deathReasons.wrongIntegCamelEgg.title },
        { id: "circ_capillary", key: "3A", label: "扩增全身毛细血管网密度", deathTitle: carb.copy.deathReasons.wrongCircCapillary.title },
        { id: "circ_distributed", key: "3C", label: "动脉串联多座辅助肌泵", deathTitle: carb.copy.deathReasons.wrongCircDistributed.title },
        { id: "circ_pause", key: "3D", label: "平时心脏停跳以极致省电", deathTitle: carb.copy.deathReasons.wrongCircPauseEgg.title },
        { id: "repro_parental", key: "4A", label: "加强亲代抚育与持续护卵", deathTitle: carb.copy.deathReasons.wrongReproParental.title },
        { id: "repro_vivipary", key: "4B", label: "转为体内滞留发育与胎生", deathTitle: carb.copy.deathReasons.wrongReproVivipary.title },
        { id: "repro_burrow", key: "4C", label: "改为地下深穴产卵与穴居", deathTitle: carb.copy.deathReasons.wrongReproBurrow.title }
      ];
      const allChoices = wrongChoiceDefs.map(item => ({
        ...item,
        unlocked: (ch.choices || []).includes(item.id)
      }));
      const collected = allChoices.filter(c => c.unlocked);
      const clearTraits = [
        "脊椎", "次生颌", "颌齿", "髓鞘", "成对鼻孔", "颈关节雏形",
        "三对半规管", "高效肾脏", "原始肺", "承重四肢", "登陆",
        "唾液腺与肌肉舌", "角质鳞片", "双循环心脏", "羊膜卵"
      ];
      if ((ch.choices || []).includes("branch:synapsid")) clearTraits.push("单下颞颥孔");
      if ((ch.choices || []).includes("branch:sauropsid")) clearTraits.push("双颞颥孔");

      return {
        attempts: ch.attempts,
        cleared: ch.cleared,
        allChoices,
        collected,
        totalChoices: allChoices.length,
        choiceTitle: "石炭纪煤林 错误选项图鉴",
        choiceCountLabel: "已解锁错误选项",
        notesTitle: "石炭纪演化观察笔记",
        notes: [
          { title: "风干标本", unlocked: ch.notes.includes("noAllianceDry"), text: "在开阔陆地独自承受持续蒸腾，最终干涸。" },
          { title: "煤层葬礼", unlocked: ch.notes.includes("obligateCollapse"), text: "与湿生植物深度绑定，在雨林崩溃中一同退场。" },
          { title: "牢不可破的联盟", unlocked: ch.notes.includes("allyEatenEarly"), text: "未能及时清除林下虫害，导致庇护所提前崩溃。" },
          { title: "雨林重击", unlocked: ch.notes.includes("crcBurstDeath"), text: "未能在气候异变预警前拉高血线，被雨林崩溃与盟友倒下连环带走。" },
          { title: "石炭纪干噎冠军", unlocked: ch.notes.includes("wrongDigestGrind"), text: "把虫壳磨成干粉却缺水润湿，活活噎死在煤林里。" },
          { title: "硬核吞咽", unlocked: ch.notes.includes("wrongDigestEsophagus"), text: "省去口腔处理靠食道硬挤带刺虫壳，惨遭物理破防。" },
          { title: "石炭纪浣熊", unlocked: ch.notes.includes("wrongDigestSoakEgg"), text: "试图把陆地昆虫叼回水塘泡软再吃，结果半路被截胡。" },
          { title: "原味叫花蜥", unlocked: ch.notes.includes("wrongIntegMucus"), text: "在干热沙风里涂满厚重黏液，把自己糊成了密不透风的泥壳。" },
          { title: "荒原加湿器", unlocked: ch.notes.includes("wrongIntegSweat"), text: "在滴水难求的旱原主动排汗降温，反而加速脱干。" },
          { title: "骆驼式的生存智慧", unlocked: ch.notes.includes("wrongIntegCamelEgg"), text: "在体表漏水未堵住前提前囤水，结果在荒原一步步干涸。" },
          { title: "管网失压", unlocked: ch.notes.includes("wrongCircCapillary"), text: "在心泵不足时盲目铺满毛细血管网，引发致命低血压休克。" },
          { title: "同步崩溃", unlocked: ch.notes.includes("wrongCircDistributed"), text: "全身串联多座分散肌泵彼此内耗，血流紊乱倒在荒原。" },
          { title: "省电关机", unlocked: ch.notes.includes("wrongCircPauseEgg"), text: "试图在平时停跳心脏省电，却低估了大脑对缺氧的敏感度。" },
          { title: "守不住的胶质卵", unlocked: ch.notes.includes("wrongReproParental") || ch.notes.includes("wrongReproBurrow"), text: "仅靠亲代护卵或深挖土穴，依然没能挡住极旱荒原抽干无壳胶质卵。" },
          { title: "在肠子里孕育胎儿", unlocked: ch.notes.includes("wrongReproVivipary"), text: "连子宫和胎盘的基础都还没有，强行胎生只能把胎儿塞进肠子里，最终引发致命感染。" }
        ],
        traitHint: "通关石炭纪可解锁永久分叉存档点，分别体验合弓纲与蜥形纲两条平行演化线。",
        traits: ch.cleared ? clearTraits : []
      };
    }
  });
})(window);
