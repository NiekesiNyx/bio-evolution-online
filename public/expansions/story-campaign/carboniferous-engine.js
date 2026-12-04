// ============================================================================
// 《竞生岛》单机剧情战役 第五关：石炭纪 状态机模块（2.0 演化博弈版）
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
    buildSceneHtml,
    buildScienceBoxHtml,
    buildChoiceOptionHtml
  } = Shared;

  const CHAPTER_ID = "carboniferous";
  const carbArt = carb.art || {};

  // 本章新增进化特征多色 SVG 图标（viewBox="0 0 36 22"）
  const TONGUE_ICON = `
    <svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true">
      <path d="M5 13c5-5 12-6 18-3 4 2 7 1 9-1-2 5-7 7-13 5-5-2-9-1-14 2z" fill="#d97777" stroke="#fde68a" stroke-width="1.2" stroke-linejoin="round"/>
      <circle cx="11" cy="7" r="1.4" fill="#7dd3fc"/>
      <circle cx="16" cy="5.5" r="1.2" fill="#7dd3fc"/>
    </svg>`;

  const GRIND_ICON = `
    <svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true">
      <rect x="6" y="6" width="24" height="4.5" rx="1.5" fill="#e7d7b8" stroke="#92400e" stroke-width="1.1"/>
      <rect x="6" y="12.5" width="24" height="4.5" rx="1.5" fill="#d6c29f" stroke="#92400e" stroke-width="1.1"/>
      <path d="M12 6v4.5M18 6v4.5M24 6v4.5M12 12.5V17M18 12.5V17M24 12.5V17" stroke="#78350f" stroke-width="1"/>
    </svg>`;

  const SCALES_ICON = `
    <svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true">
      <path d="M6 15c2-4 5-4 7 0m-1-6c2-4 5-4 7 0m-1 6c2-4 5-4 7 0m-1-6c2-4 5-4 7 0" fill="none" stroke="#d4a359" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M4 17h28" stroke="#92400e" stroke-width="1.2" stroke-linecap="round"/>
    </svg>`;

  const MUCUS_ICON = `
    <svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true">
      <path d="M18 3c5 6 9 9.5 9 12.8a9 9 0 0 1-18 0C9 12.5 13 9 18 3z" fill="#0d9488" fill-opacity="0.72" stroke="#99f6e4" stroke-width="1.3"/>
      <path d="M14 14.5c.8 1.8 2.4 2.8 4.2 2.8" fill="none" stroke="#fef3c7" stroke-width="1.2" stroke-linecap="round"/>
    </svg>`;

  const HEART_ICON = `
    <svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true">
      <path d="M18 19s-8-4.5-8-10a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 26 9c0 5.5-8 10-8 10z" fill="#7f1d1d" stroke="#fca5a5" stroke-width="1.3"/>
      <path d="M18 6v12" stroke="#fde68a" stroke-width="1.2" stroke-dasharray="2 1.5"/>
    </svg>`;

  const PUMPS_ICON = `
    <svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true">
      <path d="M4 11h28" stroke="#fca5a5" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="10" cy="11" r="3.4" fill="#991b1b" stroke="#fde68a" stroke-width="1.1"/>
      <circle cx="18" cy="11" r="3.4" fill="#991b1b" stroke="#fde68a" stroke-width="1.1"/>
      <circle cx="26" cy="11" r="3.4" fill="#991b1b" stroke="#fde68a" stroke-width="1.1"/>
    </svg>`;

  const EGG_ICON = `
    <svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true">
      <ellipse cx="18" cy="11.5" rx="7" ry="8.5" fill="#fef3c7" stroke="#d97706" stroke-width="1.4"/>
      <ellipse cx="18" cy="12" rx="3.8" ry="4.8" fill="#7dd3fc" fill-opacity="0.45" stroke="#0284c7" stroke-width="1"/>
    </svg>`;

  const BURROW_ICON = `
    <svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true">
      <path d="M4 17c3-8 8-12 14-12s11 4 14 12" fill="#57534e" stroke="#d6d3d1" stroke-width="1.2"/>
      <ellipse cx="18" cy="14.5" rx="6" ry="3.8" fill="#0c0a09" stroke="#78716c" stroke-width="1"/>
      <circle cx="16.2" cy="15" r="1.4" fill="#7dd3fc"/>
      <circle cx="19.6" cy="15" r="1.4" fill="#7dd3fc"/>
    </svg>`;

  const SYNAPSID_SKULL_ICON = `
    <svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true">
      <path d="M5 15c1-4 4-8 10-9.5 4.5-1 10-1 14 1.5 2 1.3 2.8 4 2.5 7-.3 2.2-2.2 3-5.5 3H9.5c-2.8 0-4.8-.6-4.5-2z" fill="#e7d7b8" stroke="#92400e" stroke-width="1.2" stroke-linejoin="round"/>
      <circle cx="14.2" cy="10.2" r="2.6" fill="#1c1917" stroke="#78350f" stroke-width="0.7"/>
      <ellipse cx="24.2" cy="12.6" rx="3.4" ry="2.2" fill="#1c1917" stroke="#f59e0b" stroke-width="1.05"/>
    </svg>`;

  const DIAPSID_SKULL_ICON = `
    <svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true">
      <path d="M5 15c1-4 4-8 10-9.5 4.5-1 10-1 14 1.5 2 1.3 2.8 4 2.5 7-.3 2.2-2.2 3-5.5 3H9.5c-2.8 0-4.8-.6-4.5-2z" fill="#e7d7b8" stroke="#92400e" stroke-width="1.2" stroke-linejoin="round"/>
      <circle cx="14.2" cy="10.4" r="2.5" fill="#1c1917" stroke="#78350f" stroke-width="0.7"/>
      <ellipse cx="23.8" cy="7.8" rx="2.9" ry="1.35" fill="#1c1917" stroke="#78350f" stroke-width="0.7"/>
      <ellipse cx="24.4" cy="13.3" rx="3.1" ry="1.65" fill="#1c1917" stroke="#78350f" stroke-width="0.7"/>
    </svg>`;

  // 石炭纪角色介绍专属进化特征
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
    if (global.Sound && typeof global.Sound.preloadBgm === "function") {
      global.Sound.preloadBgm("carboniferous");
    }
    if (global.Sound && typeof global.Sound.setBgmTrack === "function" && global.Sound.currentTrackKey !== "carboniferous") {
      global.Sound.setBgmTrack("carboniferous", { fromGesture: true });
    }
  }

  function warmCarbAssets(highOnly = false) {
    if (typeof warmArt !== "function") return;
    warmArt(carbArt.coalforest, "high");
    warmArt(carbArt.branching, "high");
    warmArt(carbArt.lepidodendronAlly, "high");
    warmArt(carbArt.calamitesAlly, "high");
    if (highOnly) return;
    Object.values(carbArt).forEach(url => {
      if (typeof url === "string" && url) warmArt(url, "auto");
    });
    if (global.CARBONIFEROUS_PORTRAITS) {
      Object.values(global.CARBONIFEROUS_PORTRAITS).forEach(url => {
        if (typeof url === "string" && url) warmArt(url, "auto");
      });
    }
  }

  function applyHpDelta(p, delta) {
    if (!p || !p.alive) return;
    if (p.isInfiniteHp) return;
    if (isPlant(p)) {
      const cap = p.maxPlantHp || p.maxHp || 10;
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
    slotPlayer.roleId = spec.roleId || slotPlayer.roleId;
    slotPlayer.taxonomicGroup = spec.taxonomicGroup || slotPlayer.taxonomicGroup;
    slotPlayer.hp = spec.hp;
    slotPlayer.maxHp = spec.maxHp || slotPlayer.maxHp || 6;
    if (isPlant(spec)) slotPlayer.maxPlantHp = spec.maxHp || spec.hp || 10;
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
      .sc-carb-dizzy-fx {
        animation: scCarbDizzySway 1.05s ease-in-out;
      }
      @keyframes scCarbDizzySway {
        0% { transform: translate(0, 0) rotate(0deg); filter: blur(0px); }
        20% { transform: translate(-5px, 2px) rotate(-0.8deg); filter: blur(2px) saturate(0.75); }
        45% { transform: translate(6px, -2px) rotate(0.9deg); filter: blur(2.6px) saturate(0.65); }
        72% { transform: translate(-4px, 2px) rotate(-0.6deg); filter: blur(1.4px) saturate(0.8); }
        100% { transform: translate(0, 0) rotate(0deg); filter: blur(0px); }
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

  // 双栏金色三选一弹窗（与寒武纪–泥盆纪 2.0 统一使用 Shared.buildChoiceOptionHtml）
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
              ${cfg.options.map(opt => buildChoiceOptionHtml(opt, "data-carb-choice")).join("")}
            </div>
          </div>
        </div>
      `);
      document.querySelectorAll("[data-carb-choice]").forEach(btn => {
        btn.onclick = () => {
          safeSound("click");
          engine._hideCinema();
          const key = btn.dataset.carbChoice;
          const picked = cfg.options.find(o => o.key === key || o.choiceKey === key || o.id === key) || cfg.options[0];
          resolve(picked);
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
    _carbGetWrongCount() {
      const rs = this.runState || {};
      let n = 0;
      if (rs.carbDigestChoice === "grinding_teeth") n += 1;
      if (rs.carbIntegChoice === "mucus_coat") n += 1;
      if (rs.carbCircChoice === "distributed_hearts") n += 1;
      if (rs.carbReproChoice === "burrow_eggs") n += 1;
      return n;
    },

    _carbResolveMiracle() {
      const rs = this.runState || {};
      const list = carb.miracles || [];
      const byId = (id) => list.find(m => m.id === id) || list[0];
      const w1 = rs.carbDigestChoice === "grinding_teeth";
      const w2 = rs.carbIntegChoice === "mucus_coat";
      const w3 = rs.carbCircChoice === "distributed_hearts";
      const w4 = rs.carbReproChoice === "burrow_eggs";
      const wc = (w1 ? 1 : 0) + (w2 ? 1 : 0) + (w3 ? 1 : 0) + (w4 ? 1 : 0);

      if (wc === 1) {
        if (w1) return byId("miracle_molardont");
        if (w2) return byId("miracle_mucoderms");
        if (w3) return byId("miracle_polypulsus");
        return byId("miracle_fossorbatrachus");
      }
      if (wc === 2) return byId("miracle_amphibiosuchus");
      return byId("miracle_carboniparadoxus");
    },

    _carbResolveDeathReason(fallbackKey = "freePlay") {
      const rs = this.runState || {};
      const cause = rs.carbLastDamageCause || "";
      if (rs.carbPendingDeathReason) return rs.carbPendingDeathReason;
      if (cause === "no_ally_dry") return "noAllianceDry";
      if (cause === "obligate_collapse") return "obligateCollapse";
      if (cause === "ally_eaten") return "allyEatenEarly";
      if (cause === "crc_burst") return "crcBurstDeath";
      if (cause === "grinding_choke") return "wrongDigestGrind";
      if (cause === "mucus_crust") return "wrongIntegMucus";
      if (cause === "distributed_desync") return "wrongCircDistributed";
      if (cause === "parasite") return "parasiteDrainedCarb";
      if (cause === "boss_compete") return "bossDuelKO";
      if (cause === "starvation") return "starvation";
      if (cause === "collapse") return "collapseDeath";
      if (cause === "arid_crc") {
        return rs.carbIntegChoice === "mucus_coat" ? "wrongIntegMucus" : "aridCrcExhaustion";
      }
      if (cause === "timeout") {
        return rs.carbReproChoice === "burrow_eggs" ? "wrongReproBurrow" : "timeout";
      }
      return fallbackKey;
    },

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

    // 全屏油画特效 4：恐龙与始祖鸟宏大远景动画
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

    // 单页剧情 + 可折叠科普弹窗（统一使用 buildScienceBoxHtml）
    _showCarbScienceModal(cfg) {
      return new Promise(resolve => {
        if (typeof document === "undefined" || !document.getElementById) {
          resolve();
          return;
        }
        safeSound("click");
        const scienceHtml = cfg.scienceBody
          ? buildScienceBoxHtml(cfg.scienceTitle || "生物学背景", cfg.scienceBody, false)
          : "";
        this._showCinemaHtml(`
          <div class="sc-cinema-stage">
            ${buildSceneHtml(cfg.scene || "carb_coalforest")}
            <div class="sc-cinema-body">
              <div class="text-[11px] tracking-[0.14em] uppercase text-amber-300">${escapeHtml(cfg.kicker || "")}</div>
              <h2 class="text-lg sm:text-xl text-[#fff5dd] font-serif-title mt-1">${escapeHtml(cfg.title || "")}</h2>
              <p class="mt-2 text-xs sm:text-sm text-[#e6f0ed] leading-relaxed whitespace-pre-line">${escapeHtml(cfg.body || "")}</p>
              ${scienceHtml}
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

    async _carbTriggerAridDizzy(roundNum) {
      const rs = this.runState;
      const me = this.game.players[carb.playerPid];
      if (!this.active || !me || !me.alive || rs.carbDizzyTriggered) return;
      rs.carbDizzyTriggered = true;
      if (me.hp > 1.5) applyHpDelta(me, -0.5);
      rs.carbDizzyNoHuntRound = roundNum + 1;
      this._addLog(`💓 长距离追猎后你突然一阵天旋地转、四肢发软（-0.5 血），第 ${roundNum + 1} 回合将无法执行捕食。`, "danger");
      this._shakeBoard();
      this._emitAction(me.pid, me.pid, "attack", "dmg", "眩晕 -0.5");
      const shell = typeof document !== "undefined" ? (document.getElementById("landscape-shell") || document.body) : null;
      if (shell && shell.classList) shell.classList.add("sc-carb-dizzy-fx");
      this._pushState(false);
      await this._sleep(1150);
      if (shell && shell.classList) shell.classList.remove("sc-carb-dizzy-fx");
      if (!this.active) return;
      await this._showCarbScienceModal(carb.copy.dizzyEventModal);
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
          this.runState.carbLastDamageCause = "obligate_collapse";
          this._addLog(`💥 专性互利共生伙伴 ${target.name} ${exitLabel}，按规则你随之连带崩溃！`, "danger");
        } else if (me.facultativePartnerId === target.pid) {
          me.facultativePartnerId = null;
          target.facultativePartnerId = null;
          this.runState.carbLastDamageCause = this.game.roundNum >= 10 ? "crc_burst" : "ally_eaten";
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

    _carbFail(reasonKey, noteKey = null, choiceRecordKey = null, choiceLevel = null, exactCp = null) {
      if (noteKey) recordCarbNote(this, noteKey);
      if (choiceRecordKey) recordCarbChoice(this, choiceRecordKey);
      const effectiveLevel = typeof choiceLevel === "number" ? choiceLevel : (this.runState.carbMaxChoiceLevel || 0);
      const reasonObj = (typeof reasonKey === "string"
        ? carb.copy.deathReasons[reasonKey]
        : reasonKey) || carb.copy.deathReasons.freePlay;
      const rkStr = typeof reasonKey === "string" ? reasonKey : "";
      this._showFailureScreen(reasonObj, {
        carbChoiceLevel: effectiveLevel,
        carbFailureKey: rkStr,
        carbExactCp: exactCp
      });
    },

    _carbCheckPlayerDead(fallbackReasonKey = "freePlay") {
      const me = this.game.players[carb.playerPid];
      if (!me || me.alive) return false;
      const reason = this._carbResolveDeathReason(fallbackReasonKey);
      const note = this.runState.carbPendingDeathNote || reason;
      const choiceKey = this.runState.carbPendingDeathChoice || null;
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

    // 第 1 次选择题（R6 末 消化系统：A 磨盘齿板[错] / B 水塘泡软[彩蛋] / C 唾液腺与肌肉舌[正]）
    async _carbRunChoice1(roundNum) {
      const rs = this.runState;
      const me = this.game.players[carb.playerPid];
      rs.carbMaxChoiceLevel = Math.max(rs.carbMaxChoiceLevel || 0, 1);
      saveCarbCheckpoint(this, "cp_choice1", roundNum, CP_LABELS.cp_choice1);

      const picked = await showChoiceModal(this, carb.choices.digestion, "carb_coalforest");
      if (!this.active) return;

      if (picked.role === "egg") {
        me.alive = false;
        me.hp = 0;
        this._pushState(false);
        this._carbFail("wrongDigestSoakEgg", "wrongDigestSoakEgg", picked.id, 1, "cp_choice1");
        return;
      }

      rs.carbDigestChoice = picked.choiceKey;
      if (picked.choiceKey === "saliva_tongue") {
        rs.carbHasSaliva = true;
        rs.carbAmphibianTalentActive = true;
        me.traits.push({
          id: "saliva_tongue",
          name: "唾液腺与肌肉舌",
          desc: "告别捕食卡喉，开启两栖类天赋（捕食无脊椎动物伤害 +1）；代价：持续分泌口腔黏液增加体液开销，连续 2 回合未进食时饥饿扣血增至 -1.5。"
        });
        this._addLog("👅 消化系统改造完成：获得【唾液腺与肌肉舌】，两栖类捕食无脊椎额外伤害天赋正式启动！", "heal");
        this._pushState(false);
        await this._showCarbScienceModal(carb.copy.salivaSuccess);
      } else {
        if (!rs.carbFirstWrongCp) rs.carbFirstWrongCp = "cp_choice1";
        me.traits.push({
          id: "grinding_teeth",
          name: "厚重碾碎齿板",
          desc: "无视节胸蜈蚣背甲防御，且种间竞争平局/落败时减少 0.5 点损血；代价：无两栖捕食加伤，常规捕食时有概率因干粉卡喉未能回血并反扣 0.5 血。"
        });
        this._addLog("🦷 消化系统改造完成：获得【厚重碾碎齿板】，可咬穿节胸蜈蚣背甲并稳固正面咬合！", "info");
        this._pushState(false);
        await this._showCarbScienceModal(carb.copy.grindingAdopted);
      }

      if (!this.active) return;
      await this._runCarboniferousRound(roundNum + 1, false);
    },

    // 第 2 次选择题（R12 皮肤系统：A 角质鳞片[正] / B 多糖锁水膜[错] / C 体内囤水[彩蛋]）
    async _carbRunChoice2(roundNum) {
      const rs = this.runState;
      const me = this.game.players[carb.playerPid];
      rs.carbMaxChoiceLevel = Math.max(rs.carbMaxChoiceLevel || 0, 2);
      saveCarbCheckpoint(this, "cp_choice2", roundNum, CP_LABELS.cp_choice2);

      const picked = await showChoiceModal(this, carb.choices.integument, "carb_arid_island");
      if (!this.active) return;

      if (picked.role === "egg") {
        me.alive = false;
        me.hp = 0;
        this._pushState(false);
        this._carbFail("wrongIntegCamelEgg", "wrongIntegCamelEgg", picked.id, 2, "cp_choice2");
        return;
      }

      rs.carbIntegChoice = picked.choiceKey;
      rs.carbDesiccationStreak = 0;
      if (picked.choiceKey === "keratin_scales") {
        rs.carbHasKeratin = true;
        me.attributes = (me.attributes || []).filter(a => a !== "喜湿");
        me.traits.push({
          id: "keratin_scales",
          name: "角质鳞片",
          desc: "阻断陆地裸皮干燥失水并失去喜湿属性（雨林崩溃伤害降至 -1）；代价：在升级循环系统前，硬质鳞甲令种间竞争落败额外多扣 0.5 血。"
        });
        setCarbBodyTone("sc-carb-arid");
        this._addLog("🛡️ 皮肤系统改造完成：获得【角质鳞片】，告别裸皮失水并失去喜湿属性！", "heal");
        this._pushState(false);
        await this._showCarbScienceModal(carb.copy.keratinSuccess);
      } else {
        if (!rs.carbFirstWrongCp) rs.carbFirstWrongCp = "cp_choice2";
        me.traits.push({
          id: "mucus_coat",
          name: "多糖锁水膜",
          desc: "止住裸皮急剧蒸腾并保留表皮换气（血量 ≤ 2.5 时常规捕食回血 +1.5）；代价：保留喜湿属性（雨林崩溃仍 -1.5），且旱原沙风回合有概率结尘失水 -0.5 血。"
        });
        setCarbBodyTone("sc-carb-arid");
        this._addLog("💧 皮肤系统改造完成：获得【多糖锁水膜】，保留表皮辅助换气并止住急剧蒸腾！", "info");
        this._pushState(false);
        await this._showCarbScienceModal(carb.copy.mucusAdopted);
      }

      if (!this.active) return;
      await this._runCarboniferousRound(roundNum, true);
    },

    // 第 3 次选择题（R16 循环系统：A 心脏停跳[彩蛋] / B 分布式辅助肌泵[错] / C 双循环心脏[正]）
    async _carbRunChoice3(roundNum) {
      const rs = this.runState;
      const me = this.game.players[carb.playerPid];
      rs.carbMaxChoiceLevel = Math.max(rs.carbMaxChoiceLevel || 0, 3);
      saveCarbCheckpoint(this, "cp_choice3", roundNum, CP_LABELS.cp_choice3);

      const picked = await showChoiceModal(this, carb.choices.circulation, "carb_arid_island");
      if (!this.active) return;

      if (picked.role === "egg") {
        me.alive = false;
        me.hp = 0;
        this._pushState(false);
        this._carbFail("wrongCircPauseEgg", "wrongCircPauseEgg", picked.id, 3, "cp_choice3");
        return;
      }

      rs.carbCircChoice = picked.choiceKey;
      if (picked.choiceKey === "double_circulation") {
        rs.carbHasDoubleCirc = true;
        rs.carbDizzyNoHuntRound = -1;
        me.traits.push({
          id: "double_circulation",
          name: "双循环心脏",
          desc: "分流肺循环与高压体循环，克服陆地重力供血难题并消除鳞甲缠斗迟滞；代价：高压循环需稳定供能，连续断粮时饥饿扣血为 -1.5。"
        });
        this._addLog("❤️ 循环系统改造完成：获得【双循环心脏】，陆地高压供血难题迎刃而解！", "heal");
        this._pushState(false);
        await this._showCarbScienceModal(carb.copy.circulationSuccess);
      } else {
        if (!rs.carbFirstWrongCp) rs.carbFirstWrongCp = "cp_choice3";
        me.traits.push({
          id: "distributed_hearts",
          name: "分布式辅助肌泵",
          desc: "四肢动脉接力供血：潜行伏击回血增至 +2.5，种间竞争胜出额外造成 -0.5 伤害；代价：缺乏中枢统一节律，每回合初有概率因血流紊乱损耗 -0.5 血。"
        });
        this._addLog("💓 循环系统改造完成：获得【分布式辅助肌泵】，四肢瞬时爆发与伏击续航增强！", "info");
        this._pushState(false);
        await this._showCarbScienceModal(carb.copy.distributedAdopted);
      }

      if (!this.active) return;
      await this._runCarboniferousRound(roundNum, true);
    },

    // 第 4 次选择题（R20 生殖系统：A 深穴潮泥产卵[错] / B 体内孕育[彩蛋] / C 羊膜卵[正]）
    async _carbRunChoice4(roundNum) {
      const rs = this.runState;
      const me = this.game.players[carb.playerPid];
      rs.carbMaxChoiceLevel = Math.max(rs.carbMaxChoiceLevel || 0, 4);
      saveCarbCheckpoint(this, "cp_choice4", roundNum, CP_LABELS.cp_choice4);

      const picked = await showChoiceModal(this, carb.choices.reproduction, "carb_arid_island");
      if (!this.active) return;

      if (picked.role === "egg") {
        me.alive = false;
        me.hp = 0;
        this._pushState(false);
        this._carbFail("wrongReproVivipary", "wrongReproVivipary", picked.id, 4, "cp_choice4");
        return;
      }

      rs.carbReproChoice = picked.choiceKey;
      rs.carbWaterBreedLocked = false;

      if (picked.choiceKey === "amniotic_egg") {
        rs.carbHasAmniote = true;
        if (this._carbGetWrongCount() === 0) {
          me.name = "基部羊膜动物";
          me.species = "基部羊膜动物";
          me.taxonomicGroup = "早期羊膜动物";
        }
        me.attributes = ["适应高氧", "喜干"];
        me.traits.push({
          id: "amniotic_egg",
          name: "羊膜卵",
          desc: "自带液囊与透气保护壳的陆生蛋：属性转为喜干免疫干旱事件，解除繁殖锁定，濒死（≤ 2 血）可孵化 +3 血（全场一次）；初期尚未完全适应产卵开销，每次启动旱地繁殖先消耗 0.5 血（下回合 +2）。"
        });
        setCarbBodyTone("sc-carb-amniote");
        await this._playCarbAmnioteFx();
        if (!this.active) return;
        this.game.currentEvent = "最终目标：旱地繁殖 + 击败大型离片椎类";
        this.game.currentEventDesc = "完成 2 次旱地繁殖，并击败死守泥塘的大型离片椎类";
        this._addLog("🥚 生殖革命完成！获得【羊膜卵】，属性转为喜干，解除陆地繁殖锁定并激活孵化！", "heal");
        this._addLog("🎯 最终胜利目标：完成 2 次旱地繁殖，并淘汰大型离片椎类！", "heal");
        this._pushState(true);
        await this._showCarbScienceModal(carb.copy.amnioteSuccess);
      } else {
        if (!rs.carbFirstWrongCp) rs.carbFirstWrongCp = "cp_choice4";
        me.traits.push({
          id: "burrow_eggs",
          name: "深穴潮泥产卵",
          desc: "解除繁殖锁定，且地下穴居使雨林崩溃干旱伤害减少 0.5；代价：无喜干免疫与濒死孵化，干裂土层令每次旱地繁殖有一定概率失败（未回血且不计次）。"
        });
        setCarbBodyTone("sc-carb-arid");
        this.game.currentEvent = "最终目标：旱地繁殖 + 击败大型离片椎类";
        this.game.currentEventDesc = "完成 2 次成功的旱地繁殖，并击败死守泥塘的大型离片椎类";
        this._addLog("🕳️ 生殖策略改造完成：获得【深穴潮泥产卵】，繁殖锁定解除且穴居可缓冲部分干旱冲击！", "info");
        this._addLog("🎯 最终胜利目标：完成 2 次成功的旱地繁殖，并淘汰大型离片椎类！", "info");
        this._pushState(true);
        await this._showCarbScienceModal(carb.copy.burrowAdopted);
      }

      if (!this.active) return;
      if (this._carbCheckFinalVictory()) {
        await this._carbFinishSettlement();
        return;
      }
      await this._runCarboniferousRound(roundNum, true);
    },

    // 检查终局胜利（完成第 4 次抉择 + 完成 2 次成功旱地繁殖 + 淘汰大型离片椎类）
    _carbCheckFinalVictory() {
      const rs = this.runState;
      const me = this.game.players[carb.playerPid];
      const boss = this.game.players[1];
      if (!me || !me.alive || !rs.carbReproChoice) return false;
      return (rs.carbLandBreedCount || 0) >= 2 && boss && !boss.alive;
    },

    // 统一终局结算：正史全对进入双线分叉并解锁二叠纪；任意非正史进入独立演化奇迹页（不解锁下一关）
    async _carbFinishSettlement() {
      const wrongCount = this._carbGetWrongCount();
      if (wrongCount === 0) {
        await this._carbTriggerVictoryAndBranch(false);
        return;
      }
      const miracle = this._carbResolveMiracle();
      this._showMiracleVictoryScreen(miracle, {
        chapterId: CHAPTER_ID,
        scene: "carb_arid_island",
        replayLabel: "重温石炭纪（挑战正史）",
        onReplay: () => this.startChapter(CHAPTER_ID, true)
      });
    },

    // 正史终局：基部类群科普 + 合弓纲 / 蜥形纲分叉抉择 + 永久分叉存档点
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
                ${buildScienceBoxHtml(b.scienceTitle, b.scienceBody, false)}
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
        await this._playCarbDinoBirdFx();
        if (!this.active) return;
      }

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
                      <div class="sc-choice-title-gold">${escapeHtml(opt.label)}${visited ? "（已体验）" : ""}</div>
                      <div class="text-slate-300 text-xs mt-1 leading-snug">${escapeHtml(opt.sub)}</div>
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
            <div class="flex items-center gap-2">
              <button type="button" id="sc-carb-win-ledger" class="px-3.5 py-2 rounded-xl bg-amber-950/75 hover:bg-amber-900 text-amber-200 border border-amber-400/35 text-xs font-semibold transition">📜 查看演化日志</button>
              <button type="button" id="sc-carb-switch-branch" class="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sky-100 text-xs transition">立即切换另一条线</button>
            </div>
            <div class="flex items-center gap-2">
              <button type="button" id="sc-carb-win-replay" class="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sky-100 text-xs transition">从头重玩石炭纪</button>
              <button type="button" id="sc-carb-win-exit" class="sc-lobby-btn-primary px-5 py-2 rounded-xl text-sm">保存分支并返回大厅</button>
            </div>
          </div>
        </div>
      `);
      const ledBtn = document.getElementById("sc-carb-win-ledger");
      if (ledBtn) ledBtn.onclick = () => { safeSound("click"); this.exit(); this.openLedger(CHAPTER_ID); };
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

        // R1 开局：用非遮挡箭头小弹窗逐个介绍初始在场角色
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

        const wrongCount = this._carbGetWrongCount();

        // 1. 回合初结算：待生效的繁殖与迁徙
        for (const p of this.game.players) {
          if (!p.alive) continue;
          if (rs.carbPendingRepro[p.pid] === roundNum) {
            delete rs.carbPendingRepro[p.pid];
            if (p.isSelf && rs.carbReproChoice === "burrow_eggs") {
              // 深穴潮泥产卵：单错时约 50% 成功，多错组合略微缓和避免胜率跌破 15%
              const burrowSuccessProb = wrongCount >= 3 ? 0.60 : (wrongCount === 2 ? 0.42 : 0.28);
              if (Math.random() < burrowSuccessProb) {
                applyHpDelta(p, 2);
                rs.carbLandBreedCount = (rs.carbLandBreedCount || 0) + 1;
                this._addLog(`🕳️ 深穴潮泥护住了胶质卵！本次旱地繁殖成功，血量 +2（→ ${fmtHp(p.hp)}），进度 ${rs.carbLandBreedCount} / 2`, "heal");
              } else {
                this._addLog("🏜️ 干裂土层抽干了穴中胶质卵的水分，本次旱地繁殖落空（未回血）！", "danger");
                this._emitAction(p.pid, p.pid, "attack", "dmg", "繁殖落空 (+0)", "reproduce");
                if (!rs.carbBurrowFailSeen) {
                  rs.carbBurrowFailSeen = true;
                  this._pushState(false);
                  await this._sleep(550);
                  if (!this.active) return;
                  await this._showCarbScienceModal(carb.copy.firstBurrowBreedFailModal);
                  if (!this.active) return;
                }
              }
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
          await this._carbFinishSettlement();
          return;
        }

        if (this.game.carnivoreCollapseRound && roundNum >= this.game.carnivoreCollapseRound) {
          this._addLog("💥 食草动物清空已满 3 回合，食肉动物触发连带淘汰！", "danger");
          me.alive = false;
          me.hp = 0;
          rs.carbLastDamageCause = "collapse";
          this._pushState(false);
          this._carbFail("collapseDeath", "collapseDeath");
          return;
        }

        // 2. 环境与地质事件结算（每次重大地质/生态事件前均至少提前 1 回合预警）
        const crcActiveRounds = [10, 11, 14, 17, 19, 21, 22, 24, 25, 27, 28];
        const isCrcRound = crcActiveRounds.includes(roundNum);
        this.game.currentEraBuffs = [];

        if (roundNum <= 9) {
          this.game.currentEvent = "石炭纪高氧煤林";
          this.game.currentEventDesc = "大气含氧量 35%；无林冠遮蔽的两栖类每回合持续失水";
          if (roundNum === 9 && !rs.carbCrcWarned) {
            rs.carbCrcWarned = true;
            this._emitBanner("warn", "环境异象", "干冷季风掠过煤林，树冠大片发黄", "林间湿气骤降，隐隐透出异样气息");
            this._addLog("⚠️ 环境异象：干冷季风吹入煤林，鳞木与芦木树冠大片发黄，林间湿气正在迅速散去。", "danger");
            this._pushState(false);
            await this._sleep(500);
            if (!this.active) return;
            await this._showCarbScienceModal(carb.copy.crcWarningModal);
            if (!this.active) return;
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
          this.game.currentEventDesc = "煤林沼泽崩塌，鳞木与芦木相继崩溃，水塘干涸";
          rs.carbWaterBreedLocked = true;
          const hadObligate = me.obligatePartnerId === 6 || me.obligatePartnerId === 7;
          const hadFacultative = me.facultativePartnerId === 6 || me.facultativePartnerId === 7;
          for (const pid of [6, 7]) {
            const pl = this.game.players[pid];
            if (pl && pl.alive) {
              this._carbRemoveTarget(pl, "已崩溃");
              this._addLog(`🪵 ${pl.name} 在石炭纪雨林崩溃中倒伏（已崩溃）！`, "danger");
            }
          }
          this._pushState(false);
          await this._sleep(1400);
          if (!this.active) return;

          if (!me.alive) {
            rs.carbPendingDeathReason = hadObligate ? "obligateCollapse" : "crcBurstDeath";
            rs.carbPendingDeathNote = rs.carbPendingDeathReason;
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

        // R13：普莫诺蝎撤离 + 大型离片椎类入场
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

        // R14：节胸蜈蚣与古网翅目撤离，耐旱昆虫替补入场 + 长距离追猎眩晕预警（前置威胁驱动 R16 循环抉择）
        if (roundNum === 14 && !rs.carbAridHerbsEntered) {
          rs.carbAridHerbsEntered = true;
          this._addLog("💨 节胸蜈蚣与古网翅目撤离，原始直翅目与原始甲虫进入旱原！", "info");
          cloneSpecIntoSlot(this.game.players[3], carb.stageRosters.aridHerbivore3);
          cloneSpecIntoSlot(this.game.players[5], carb.stageRosters.aridHerbivore5);
          this.game.carnivoreCollapseRound = null;
          this._pushState(true);
          await this._sleep(450);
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

        // R19：最后泥塘干裂预警（提前 1 回合预警 R20 生殖抉择）
        if (roundNum === 19 && !rs.carbDryPondWarned) {
          rs.carbDryPondWarned = true;
          this._emitBanner("warn", "环境警报", "最后泥塘裂开龟纹", "无壳胶质卵在干裂荒原上已无容身处");
          this._addLog("⚠️ 环境警报：荒原上最后一洼泥塘开始干裂，无壳胶质卵已彻底失去栖身之所。", "danger");
          this._pushState(false);
          await this._sleep(450);
          if (!this.active) return;
          await this._showCarbScienceModal(carb.copy.dryPondWarningModal);
          if (!this.active) return;
        }

        // 结算「石炭纪雨林崩溃事件」伤害（严格 0.5 步长；深穴潮泥产卵可抵挡 0.5 点干旱伤害）
        if (isCrcRound && roundNum !== 11) {
          for (const p of this.game.players) {
            if (!p.alive || isPlant(p)) continue;
            if (p.taxonomicGroup === "节肢动物") continue;
            if (hasAttr(p, "dry")) continue;
            let dmg = hasAttr(p, "humid") ? -1.5 : -1.0;
            if (p.isSelf && rs.carbReproChoice === "burrow_eggs") {
              dmg += 0.5;
            }
            if (p.isSelf) {
              rs.carbLastDamageCause = roundNum === 10 ? "crc_burst" : "arid_crc";
            }
            applyHpDelta(p, dmg);
            this._addLog(`🏜️ 地质事件：石炭纪雨林崩溃事件，${p.name} ${dmg} 血（→ ${fmtHp(p.hp)}）`, p.isSelf ? "danger" : "warn");
            if (p.hp <= 0) {
              if (p.isSelf) {
                p.alive = false;
                p.deathRound = roundNum;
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
            await this._carbFinishSettlement();
            return;
          }
        }

        // 错选生理代价结算（非必死，与增益构成真实权衡）
        // 1) 【多糖锁水膜】旱原沙风结尘失水（R13 起旱原回合有概率触发）
        if (me.alive && rs.carbIntegChoice === "mucus_coat" && roundNum >= 13) {
          const crustProb = wrongCount >= 3 ? 0.42 : (wrongCount === 2 ? 0.50 : 0.80);
          if (Math.random() < crustProb) {
            const crustDmg = wrongCount === 1
              ? -1.0
              : (roundNum % 3 === 0 ? -1.0 : -0.5);
            rs.carbLastDamageCause = "mucus_crust";
            applyHpDelta(me, crustDmg);
            this._addLog(`🏜️ 干热沙风把【多糖锁水膜】糊成硬尘壳，体表闷热失水 ${crustDmg} 血（→ ${fmtHp(me.hp)}）`, "warn");
            if (me.hp <= 0) {
              me.alive = false;
              me.deathRound = roundNum;
              this._pushState(false);
              this._carbCheckPlayerDead("wrongIntegMucus");
              return;
            }
          }
        }

        // 2) 【分布式辅助肌泵】节律紊乱内耗（R17 起每回合初有概率触发）
        if (me.alive && rs.carbCircChoice === "distributed_hearts" && roundNum >= 17) {
          const desyncProb = wrongCount >= 3 ? 0.26 : (wrongCount === 2 ? 0.38 : 0.64);
          if (Math.random() < desyncProb) {
            const desyncDmg = (wrongCount === 1) ? -1.0 : -0.5;
            rs.carbLastDamageCause = "distributed_desync";
            applyHpDelta(me, desyncDmg);
            this._addLog(`💓 【分布式辅助肌泵】缺乏中枢节律引发血流内耗 ${desyncDmg} 血（→ ${fmtHp(me.hp)}）`, "warn");
            if (me.hp <= 0) {
              me.alive = false;
              me.deathRound = roundNum;
              this._pushState(false);
              this._carbCheckPlayerDead("wrongCircDistributed");
              return;
            }
          }
        }

        // 触发第 2、3、4 次选择题（R12 / R16 / R20）
        if (roundNum === 12 && !rs.carbChoice2Asked) {
          rs.carbChoice2Asked = true;
          this._pushState(false);
          await this._sleep(900);
          if (!this.active) return;
          await this._carbRunChoice2(roundNum);
          return;
        }
        if (roundNum === 16 && !rs.carbChoice3Asked) {
          rs.carbChoice3Asked = true;
          this._pushState(false);
          await this._sleep(500);
          if (!this.active) return;
          await this._carbRunChoice3(roundNum);
          return;
        }
        if (roundNum === 20 && !rs.carbChoice4Asked) {
          rs.carbChoice4Asked = true;
          this._pushState(false);
          await this._sleep(500);
          if (!this.active) return;
          await this._carbRunChoice4(roundNum);
          return;
        }
      }

      const wrongCountNow = this._carbGetWrongCount();

      // 3. 第 1 顺位：寄生虫行动
      const para = this.game.players[0];
      if (para && para.alive) {
        this.game.activePid = 0;
        this._pushState(false);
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
            if (host.isSelf) rs.carbLastDamageCause = "parasite";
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
        if (this._carbCheckPlayerDead("parasiteDrainedCarb")) return;
        await this._carbMaybeOfferHatch();
        if (!this.active) return;
        await this._sleep(AI_PARASITE_RESULT_MS ? Math.min(AI_PARASITE_RESULT_MS, 450) : 400);
      }

      // 4. 第 2 顺位（前）：敌方食肉动物行动（完全使用标准 1-6 公平骰子）
      const rival = this.game.players[1];
      if (rival && rival.alive) {
        this.game.activePid = 1;
        this._pushState(false);
        const isBoss = rival.species === "大型离片椎类";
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
            const rivalHeal = (isBoss && roundNum >= 22) ? 0.5 : 1;
            applyHpDelta(prey, -1);
            applyHpDelta(rival, rivalHeal);
            this._markFed(rival);
            this._emitPredation(rival.pid, prey.pid, "捕食", "attack");
            this._addLog(`${rival.emoji} ${rival.name} 捕食了 ${prey.name}（${prey.name} -1 → ${fmtHp(prey.hp)}，${rival.name} +${rivalHeal} → ${fmtHp(rival.hp)}）`, "info");
            if (prey.hp <= 0) this._carbRemoveTarget(prey, "已淘汰");
          }
          if (isBoss && rival.alive && me.alive && rival.hp >= 4.0 && roundNum % 3 === 0) {
            const rOp = 1 + Math.floor(Math.random() * 6);
            const rMe = 1 + Math.floor(Math.random() * 6);
            this._emitCompetition(rival.pid, me.pid, `种间竞争 ${rOp}:${rMe}`, rOp, rMe);
            const hasGrind = rs.carbDigestChoice === "grinding_teeth";
            const scaleStiff = rs.carbHasKeratin && !rs.carbHasDoubleCirc;
            const hasPumps = rs.carbCircChoice === "distributed_hearts";
            rs.carbLastDamageCause = "boss_compete";

            if (rOp === rMe) {
              const myLoss = hasGrind ? 0.5 : 1.0;
              applyHpDelta(rival, -1);
              applyHpDelta(me, -myLoss);
              this._addLog(`🎲 ${rival.name} 主动向你发起种间竞争并打平（${rOp} vs ${rMe}）：你 -${myLoss} → ${fmtHp(me.hp)}，${rival.name} -1 → ${fmtHp(rival.hp)}`, "warn");
            } else if (rOp > rMe) {
              let myLoss = 1.5;
              if (hasGrind) myLoss -= 0.5;
              if (scaleStiff) myLoss += 0.5;
              applyHpDelta(rival, -0.5);
              applyHpDelta(me, -myLoss);
              this._addLog(`🎲 ${rival.name} 主动向你发起种间竞争并胜出（${rOp} vs ${rMe}）：你 -${myLoss} → ${fmtHp(me.hp)}，${rival.name} -0.5 → ${fmtHp(rival.hp)}`, "danger");
              this._shakeBoard();
            } else {
              const opLoss = hasPumps ? 2.0 : 1.5;
              applyHpDelta(rival, -opLoss);
              applyHpDelta(me, -0.5);
              this._addLog(`🎲 ${rival.name} 主动向你发起种间竞争却落败（${rOp} vs ${rMe}）：你 -0.5 → ${fmtHp(me.hp)}，${rival.name} -${opLoss} → ${fmtHp(rival.hp)}`, "heal");
            }
            if (rival.hp <= 0) this._carbRemoveTarget(rival, "已淘汰");
            if (me.hp <= 0) {
              me.alive = false;
              me.deathRound = roundNum;
            }
          }
        }
        this._pushState(false);
        if (this._carbCheckPlayerDead("bossDuelKO")) return;
        await this._carbMaybeOfferHatch();
        if (!this.active) return;
        if (this._carbCheckFinalVictory()) {
          await this._carbFinishSettlement();
          return;
        }
        await this._sleep(AI_CARNIVORE_MS ? Math.min(AI_CARNIVORE_MS, 500) : 450);
      }

      // 5. 第 2 顺位（后）：玩家行动回合
      this.game.activePid = me.pid;
      if (rs.carbDizzyNoHuntRound === roundNum) {
        this._addLog(`💫 眩晕余波未消：本回合（第 ${roundNum} 回合）你无法执行捕食操作！`, "warn");
      }
      this._pushState(false);
      if (roundNum === 1 && !rs.carbR1HintLogged) {
        rs.carbR1HintLogged = true;
        this._addLog(`💡 ${carb.copy.r1Hint}`, "info");
      }

      const canReproCooldown = (roundNum - (rs.carbLastReproRound || -99)) >= 2;
      const canReproNow = canReproCooldown && !rs.carbWaterBreedLocked;
      let skipActions = false;

      if (canReproCooldown) {
        const reproGoalActive = Boolean(rs.carbReproChoice);
        const openVal = await this._waitPrompt({
          pid: me.pid,
          kind: "opening",
          title: (reproGoalActive && !this.game.players[1]?.alive && (rs.carbLandBreedCount || 0) < 2)
            ? `第 ${roundNum} 回合 大型离片椎类已淘汰！请执行「繁殖」完成旱地繁殖（${rs.carbLandBreedCount || 0}/2）即可结算！`
            : (reproGoalActive
              ? `第 ${roundNum} 回合 目标：旱地繁殖(${rs.carbLandBreedCount || 0}/2) + 击败大型离片椎类`
              : `第 ${roundNum} 回合 ${me.name}（开局抉择）`),
          options: [
            {
              value: "reproduce",
              label: rs.carbWaterBreedLocked
                ? "繁殖（已锁定：无水产卵）"
                : (rs.carbHasAmniote ? "繁殖 (先-0.5血/下回合+2 冷却2回合)" : "繁殖 (+2血/下回合 冷却2回合)"),
              color: rs.carbWaterBreedLocked ? "dark" : "emerald",
              disabled: rs.carbWaterBreedLocked,
              tip: rs.carbWaterBreedLocked
                ? "水塘已干涸，无壳胶质卵无法在干旱陆地存活，当前无法繁殖。"
                : (rs.carbHasAmniote
                  ? "初演羊膜卵尚不成熟，产出高营养带壳卵先消耗 0.5 血，下回合开始时血量 +2 并推进旱地繁殖进度。"
                  : "放弃本回合主动操作，下回合开始时尝试繁殖回复 +2 血（每 2 回合可执行一次）。")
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
          if (rs.carbHasAmniote && me.hp > 0.5) {
            applyHpDelta(me, -0.5);
            this._addLog(`🥚 你投入营养产下羊膜卵（先消耗 0.5 血 → ${fmtHp(me.hp)}），下回合开始时血量 +2。`, "heal");
          } else {
            this._addLog("🐣 你选择了繁殖（冷却 2 回合），下回合开始时结算繁殖。", "heal");
          }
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
          const ambushHealText = rs.carbCircChoice === "distributed_hearts" ? "+2.5" : "+2";
          const options = [
            {
              type: "animal_prey",
              label: dizzyBlocked ? "捕食（眩晕无法捕食）" : (ambushReady ? `捕食 (伏击${armedName}就绪)` : "捕食"),
              tip: dizzyBlocked
                ? "长距离追猎后的眩晕余波未消，本回合无法执行捕食。"
                : (rs.carbAmphibianTalentActive
                  ? "捕食无脊椎动物额外造成 +1 伤害（目标 -2 血），自身回血仍为 +1。"
                  : (rs.carbDigestChoice === "grinding_teeth"
                    ? "无视节胸蜈蚣背甲防御，但干粉吞咽有概率卡喉未能回血并反扣 0.5 血。"
                    : "指定一只存活食草动物发动捕食（目标 -1 血，自身 +1 血）。")),
              color: dizzyBlocked ? "dark" : "emerald",
              needsTarget: true,
              validTargets: dizzyBlocked ? [] : herbPids,
              enabled: !dizzyBlocked && !usedPred && herbPids.length > 0
            },
            {
              type: "stealth_ambush",
              label: "🥷 潜行伏击",
              tip: `放弃本回合捕食，锁定一名食草动物；下回合对其捕食造成 3 点伤害、自身 ${ambushHealText} 血且不可防御（冷却 1 回合）。`,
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

          const reproGoalActive = Boolean(rs.carbReproChoice);
          const res = await this._waitPrompt({
            pid: me.pid,
            kind: "action",
            title: (reproGoalActive && !this.game.players[1]?.alive && (rs.carbLandBreedCount || 0) < 2)
              ? `第 ${roundNum} 回合 大型离片椎类已淘汰！下个可繁殖回合点击「繁殖」（${rs.carbLandBreedCount || 0}/2）即可结算`
              : (reproGoalActive
                ? `第 ${roundNum} 回合 目标：旱地繁殖(${rs.carbLandBreedCount || 0}/2) + 击败大型离片椎类`
                : `第 ${roundNum} 回合 你的回合（${me.name}）`),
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
            this._addLog(`🥷 你隐入暗影锁定了 ${target.name}，下回合对其捕食将触发不可防御的潜行伏击（伤害 3，回血 ${ambushHealText}）！`, "info");
            this._pushState(false);
            continue;
          }

          if (actType === "animal_prey") {
            const target = this.game.players[targetId];
            if (!target || !target.alive || !isHerbivore(target)) continue;
            usedPred = true;
            actionsLeft -= 1;

            const isAmbushHit = Boolean(ambushReady && rs.carbAmbushArmed.targetId === target.pid);
            if (isAmbushHit) {
              rs.carbAmbushArmed = null;
              const forceAmbushDry = roundNum >= 4 && roundNum <= 6 && !rs.carbHasSaliva && !rs.carbDrySwallowSeen;
              const ambHeal = forceAmbushDry ? 1.0 : (rs.carbCircChoice === "distributed_hearts" ? 2.5 : 2.0);
              applyHpDelta(target, -3);
              applyHpDelta(me, ambHeal);
              this._markFed(me);
              target.scaredRound = roundNum;
              this._emitPredation(me.pid, target.pid, forceAmbushDry ? "伏击命中，但咽喉卡壳" : "潜行伏击 -3", "attack");
              if (forceAmbushDry) {
                this._addLog(`🥷 潜行伏击重创 ${target.name}（-3 → ${fmtHp(target.hp)}），可干硬虫壳卡在咽喉，仅勉强咽下回血 +1（→ ${fmtHp(me.hp)}）！`, "warn");
                if (target.hp <= 0) this._carbRemoveTarget(target, "已淘汰");
                this._pushState(false);
                await this._sleep(1000);
                if (!this.active) return;
                rs.carbDrySwallowSeen = true;
                await this._showCarbScienceModal(carb.copy.firstDrySwallowModal);
                if (!this.active) return;
              } else {
                this._addLog(`🥷 潜行伏击命中 ${target.name}！造成 3 点伤害（→ ${fmtHp(target.hp)}），你回复 +${ambHeal} 血（→ ${fmtHp(me.hp)}）！`, "heal");
                if (target.hp <= 0) this._carbRemoveTarget(target, "已淘汰");
              }
            } else if (rs.carbDigestChoice === "grinding_teeth") {
              // 【厚重碾碎齿板】：无视节胸蜈蚣防御，但吞咽干粉有概率呛咳扣血
              const chokeProb = wrongCountNow >= 3 ? 0.18 : (wrongCountNow === 2 ? 0.25 : 0.36);
              if (Math.random() < chokeProb) {
                const chokeDmg = wrongCountNow === 1 ? -1.0 : -0.5;
                rs.carbLastDamageCause = "grinding_choke";
                applyHpDelta(target, -1);
                applyHpDelta(me, chokeDmg);
                this._markFed(me);
                target.scaredRound = roundNum;
                this._emitPredation(me.pid, target.pid, "干粉卡喉 -0.5", "attack");
                this._addLog(`😖 【厚重碾碎齿板】咬伤 ${target.name}（-1 → ${fmtHp(target.hp)}），但干粉呛入咽喉未能回血并反扣 -0.5 血（→ ${fmtHp(me.hp)}）！`, "danger");
                if (target.hp <= 0) this._carbRemoveTarget(target, "已淘汰");
                if (me.hp <= 0) {
                  me.alive = false;
                  me.deathRound = roundNum;
                  this._pushState(false);
                  this._carbCheckPlayerDead("wrongDigestGrind");
                  return;
                }
              } else {
                const healAmt = (rs.carbIntegChoice === "mucus_coat" && me.hp <= 2.5) ? 1.5 : 1.0;
                applyHpDelta(target, -1);
                applyHpDelta(me, healAmt);
                this._markFed(me);
                target.scaredRound = roundNum;
                this._emitPredation(me.pid, target.pid, `齿板破甲 +${healAmt}`, "attack");
                this._addLog(`🦷 你凭【厚重碾碎齿板】咬穿 ${target.name}（-1 → ${fmtHp(target.hp)}），自身 +${healAmt} 血（→ ${fmtHp(me.hp)}）。`, "heal");
                if (target.hp <= 0) this._carbRemoveTarget(target, "已淘汰");
              }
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
                await this._sleep(1000);
                if (!this.active) return;

                if (!rs.carbDrySwallowSeen) {
                  rs.carbDrySwallowSeen = true;
                  await this._showCarbScienceModal(carb.copy.firstDrySwallowModal);
                  if (!this.active) return;
                } else {
                  this._emitBanner("warn", "捕食受挫", "捕食成功，但你吞不下去", "干燥虫壳卡在咽喉，未能回血");
                  await this._sleep(1100);
                  if (!this.active) return;
                }
                continue;
              }

              const useAmphTalent = Boolean(rs.carbAmphibianTalentActive && isInvertebratePrey(target));
              const healAmt = (rs.carbIntegChoice === "mucus_coat" && me.hp <= 2.5) ? 1.5 : 1.0;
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
                  applyHpDelta(me, healAmt);
                  this._markFed(me);
                  target.scaredRound = roundNum;
                  this._emitPredation(me.pid, target.pid, `捕食 -${totalDmg}`, "attack");
                  this._addLog(`🎯 你突破 ${target.name} 防御造成 -${totalDmg} 血（→ ${fmtHp(target.hp)}），自身 +${healAmt} 血（→ ${fmtHp(me.hp)}）。`, "heal");
                  if (target.hp <= 0) this._carbRemoveTarget(target, "已淘汰");
                }
              } else {
                const totalDmg = 1 + (useAmphTalent ? 1 : 0);
                applyHpDelta(target, -totalDmg);
                applyHpDelta(me, healAmt);
                this._markFed(me);
                target.scaredRound = roundNum;
                this._emitPredation(me.pid, target.pid, `捕食 -${totalDmg}`, "attack");
                this._addLog(`🎯 你捕食了 ${target.name}（${target.name} -${totalDmg} → ${fmtHp(target.hp)}，你 +${healAmt} → ${fmtHp(me.hp)}）。`, "heal");
                if (target.hp <= 0) this._carbRemoveTarget(target, "已淘汰");
              }
            }
            this._pushState(false);
            await this._carbMaybeOfferHatch();
            if (!this.active) return;
            if (roundNum >= 13 && roundNum <= 15 && !rs.carbDizzyTriggered && me.alive) {
              await this._sleep(450);
              if (!this.active) return;
              await this._carbTriggerAridDizzy(roundNum);
              if (!this.active) return;
            }
            continue;
          }

          if (actType === "compete") {
            const target = this.game.players[targetId];
            if (!target || !target.alive || !isCarnivore(target)) continue;
            usedComp = true;
            actionsLeft -= 1;
            // 完全公平的标准 1–6 六面骰，严禁暗改骰子！
            const rMe = 1 + Math.floor(Math.random() * 6);
            const rOp = 1 + Math.floor(Math.random() * 6);
            this._emitCompetition(me.pid, target.pid, `种间竞争 ${rMe}:${rOp}`, rMe, rOp);

            const hasGrind = rs.carbDigestChoice === "grinding_teeth";
            const scaleStiff = rs.carbHasKeratin && !rs.carbHasDoubleCirc;
            const hasPumps = rs.carbCircChoice === "distributed_hearts";
            rs.carbLastDamageCause = "boss_compete";

            if (rMe === rOp) {
              const myLoss = hasGrind ? 0.5 : 1.0;
              applyHpDelta(me, -myLoss);
              applyHpDelta(target, -1);
              this._addLog(`🎲 种间竞争打平（${rMe} vs ${rOp}）：你 -${myLoss} → ${fmtHp(me.hp)}，${target.name} -1 → ${fmtHp(target.hp)}`, "warn");
            } else if (rMe > rOp) {
              const opLoss = hasPumps ? 2.0 : 1.5;
              applyHpDelta(me, -0.5);
              applyHpDelta(target, -opLoss);
              this._addLog(`🎲 种间竞争获胜（${rMe} vs ${rOp}）：你 -0.5 → ${fmtHp(me.hp)}，${target.name} -${opLoss} → ${fmtHp(target.hp)}！`, "heal");
            } else {
              let myLoss = 1.5;
              if (hasGrind) myLoss -= 0.5;
              if (scaleStiff) myLoss += 0.5;
              applyHpDelta(me, -myLoss);
              applyHpDelta(target, -0.5);
              this._addLog(`🎲 种间竞争落败（${rMe} vs ${rOp}）：你 -${myLoss} → ${fmtHp(me.hp)}，${target.name} -0.5 → ${fmtHp(target.hp)}`, "danger");
              this._shakeBoard();
            }
            if (target.hp <= 0) {
              this._carbRemoveTarget(target, "已淘汰");
            }
            if (me.hp <= 0) {
              me.alive = false;
              me.deathRound = roundNum;
            }
            this._pushState(false);
            if (this._carbCheckPlayerDead("bossDuelKO")) return;
            await this._carbMaybeOfferHatch();
            if (!this.active) return;
            if (this._carbCheckFinalVictory()) {
              await this._carbFinishSettlement();
              return;
            }
            continue;
          }
        }
      }

      // 6. 第 3 顺位：食草动物行动（积极护林时节肢动物不敢啃食盟友；单回合繁殖/伏击仅 1 只偷啃；连续 2 回合及以上不护林才群起围啃）
      const alliedPlant = rs.carbSymbiosisPartnerId != null ? this.game.players[rs.carbSymbiosisPartnerId] : null;
      const playerProtectedThisRound = this.game.players.some(x => isHerbivore(x) && x.scaredRound === roundNum);
      if (roundNum <= 9 && alliedPlant && alliedPlant.alive) {
        if (playerProtectedThisRound) {
          rs.carbUnprotectedStreak = 0;
        } else {
          rs.carbUnprotectedStreak = (rs.carbUnprotectedStreak || 0) + 1;
        }
      }
      let alliedGrazedThisRound = 0;
      for (const pid of [3, 4, 5]) {
        const h = this.game.players[pid];
        if (!h || !h.alive) continue;
        this.game.activePid = pid;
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
          if (playerProtectedThisRound) {
            if (h.scaredRound !== roundNum && alliedGrazedThisRound === 0 && Math.random() < 0.45) {
              plantTarget = alliedPlant;
              alliedGrazedThisRound += 1;
            } else {
              plantTarget = others.length ? others[(roundNum + pid) % others.length] : alliedPlant;
            }
          } else if ((rs.carbUnprotectedStreak || 0) >= 2) {
            plantTarget = alliedPlant;
            alliedGrazedThisRound += 1;
          } else {
            if (alliedGrazedThisRound === 0) {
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

      // 7. 第 4 顺位：植物行动
      for (const pid of [6, 7, 8]) {
        const pl = this.game.players[pid];
        if (!pl || !pl.alive) continue;
        this.game.activePid = pid;
        const inSymbiosis = pl.facultativePartnerId !== null || pl.obligatePartnerId !== null;
        if (!inSymbiosis) {
          applyHpDelta(pl, 1);
        } else {
          const preHp = pl.hp;
          applyHpDelta(pl, 1);
          this._emitAction(pl.pid, pl.pid, "heal", "leaf", "光合作用 +1", "photosynthesis");
          pl.hp = preHp;
          this._addLog(`🌿 ${pl.name} 回合末【光合作用】+1 血，随后因互利共生触发【光合产物分流】-1 血（血量 → ${fmtHp(pl.hp)}）`, "info");
          this._emitAction(pl.pid, pl.pid, "buff", "bond", "光合产物分流 -1", "symbiosis_facultative");
        }
      }

      // 8. 回合末结算：互利共生（+0.5）、裸皮陆地干燥失水与饥饿判定
      const partnerId = me.facultativePartnerId !== null ? me.facultativePartnerId : me.obligatePartnerId;
      const partner = partnerId !== null ? this.game.players[partnerId] : null;
      const hasAlivePlantAlly = Boolean(partner && partner.alive && isPlant(partner));

      if (hasAlivePlantAlly) {
        applyHpDelta(me, 0.5);
        applyHpDelta(partner, 0.5);
        this._addLog(`🤝 互利共生生效：你与 ${partner.name} 各 +0.5 血（${partner.name} → ${fmtHp(partner.hp)}）`, "heal");
      }

      // 陆地干燥失水结算（获得【角质鳞片】或【多糖锁水膜】前生效）
      const hasSkinCover = rs.carbHasKeratin || rs.carbIntegChoice === "mucus_coat";
      if (!hasSkinCover && me.alive && roundNum !== 11) {
        if (hasAlivePlantAlly) {
          applyHpDelta(me, -0.5);
          this._addLog(`☀️ 林冠遮荫下仍有轻微干燥失水 -0.5 血（与互利共生 +0.5 抵消，当前 ${fmtHp(me.hp)} 血）`, "info");
        } else {
          rs.carbDesiccationStreak = (rs.carbDesiccationStreak || 0) + 1;
          const dryTable = [-1.5, -2.0, -2.5, -3.0];
          const dryDmg = dryTable[Math.min(rs.carbDesiccationStreak - 1, dryTable.length - 1)];
          rs.carbLastDamageCause = (rs.carbSymbiosisPartnerId != null && roundNum <= 9) ? "ally_eaten" : "no_ally_dry";
          applyHpDelta(me, dryDmg);
          this._addLog(`🔥 裸露皮肤在干燥空气中剧烈失水 ${dryDmg} 血（→ ${fmtHp(me.hp)}）！`, "danger");
          if (me.hp <= 0) {
            me.alive = false;
            me.deathRound = roundNum;
            this._pushState(false);
            this._carbCheckPlayerDead();
            return;
          }
        }
      }

      // 饥饿结算（连续 2 回合未成功捕食扣血；正史高代谢特征【唾液腺与肌肉舌】或【双循环心脏】扣 -1.5，其余 -1）
      if (me.alive) {
        if (!me.fedThisRound) {
          me.roundsSinceFed = (me.roundsSinceFed || 0) + 1;
          if (me.roundsSinceFed >= 2) {
            const highMetabolism = Boolean(rs.carbHasSaliva || rs.carbHasDoubleCirc);
            const starveDmg = highMetabolism ? -1.5 : -1.0;
            rs.carbLastDamageCause = "starvation";
            applyHpDelta(me, starveDmg);
            this._addLog(`🍽️ 你已连续 ${me.roundsSinceFed} 回合未能成功捕食，饥饿 ${starveDmg} 血（→ ${fmtHp(me.hp)}）`, "danger");
            if (me.hp <= 0) {
              me.alive = false;
              me.deathRound = roundNum;
              this._pushState(false);
              this._carbCheckPlayerDead("starvation");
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
        await this._carbFinishSettlement();
        return;
      }

      // 第 6 回合结束后触发第 1 次抉择（若前 6 回合一直潜行/繁殖未遇卡喉，先保底触发一次摄食受挫体验）
      if (roundNum === 6 && !rs.carbChoice1Asked) {
        rs.carbChoice1Asked = true;
        if (!rs.carbHasSaliva && !rs.carbDrySwallowSeen) {
          rs.carbDrySwallowSeen = true;
          await this._sleep(450);
          if (!this.active) return;
          await this._showCarbScienceModal(carb.copy.firstDrySwallowModal);
          if (!this.active) return;
        }
        await this._sleep(450);
        if (!this.active) return;
        await this._carbRunChoice1(roundNum);
        return;
      }

      // 第 15 回合末兜底：若玩家在 R13–R15 全程未完成任何一次捕食，则在 R15 末保底触发眩晕以衔接 R16 循环抉择
      if (roundNum === 15 && !rs.carbDizzyTriggered && me.alive) {
        await this._sleep(450);
        if (!this.active) return;
        await this._carbTriggerAridDizzy(roundNum);
        if (!this.active) return;
      }

      // 第 12 回合结束后给出 R13 生态洗牌预警
      if (roundNum === 12 && !rs.carbAridShiftWarned) {
        rs.carbAridShiftWarned = true;
        this._emitBanner("warn", "环境异象", "空气中富氧气息渐散", "林间巨虫步伐迟缓，远处泥塘传来陌生水声");
        this._addLog("⚠️ 环境异象：煤林倒伏后空气渐趋稀薄干热，巨型节肢动物脚步迟缓，荒原气氛悄然变化。", "warn");
        this._pushState(false);
        await this._sleep(450);
        if (!this.active) return;
        await this._showCarbScienceModal(carb.copy.aridShiftWarningModal);
        if (!this.active) return;
      }

      if (roundNum >= carb.maxRounds) {
        me.alive = false;
        rs.carbLastDamageCause = "timeout";
        this._pushState(false);
        const toReason = rs.carbReproChoice === "burrow_eggs" ? "wrongReproBurrow" : "timeout";
        this._carbFail(toReason, toReason);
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
      "厚重碾碎齿板": GRIND_ICON,
      grinding_teeth: GRIND_ICON,
      "角质鳞片": SCALES_ICON,
      keratin_scales: SCALES_ICON,
      "多糖锁水膜": MUCUS_ICON,
      mucus_coat: MUCUS_ICON,
      "双循环心脏": HEART_ICON,
      double_circulation: HEART_ICON,
      "分布式辅助肌泵": PUMPS_ICON,
      distributed_hearts: PUMPS_ICON,
      "羊膜卵": EGG_ICON,
      amniotic_egg: EGG_ICON,
      "深穴潮泥产卵": BURROW_ICON,
      burrow_eggs: BURROW_ICON,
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
      carbFirstWrongCp: null,
      carbR1HintLogged: false,
      carbDizzyNoHuntRound: -1,
      carbDizzyTriggered: false,
      carbDesiccationStreak: 0,
      carbDrySwallowSeen: false,
      carbBurrowFailSeen: false,
      carbSymbiosisPartnerId: null,
      carbSymbiosisType: null,
      carbUnprotectedStreak: 0,
      carbAmphibianTalentActive: false,
      carbDigestChoice: null,
      carbIntegChoice: null,
      carbCircChoice: null,
      carbReproChoice: null,
      carbHasSaliva: false,
      carbHasKeratin: false,
      carbHasDoubleCirc: false,
      carbHasAmniote: false,
      carbWaterBreedLocked: false,
      carbLandBreedCount: 0,
      carbHatchUsed: false,
      carbChoice1Asked: false,
      carbChoice2Asked: false,
      carbChoice3Asked: false,
      carbChoice4Asked: false,
      carbCrcWarned: false,
      carbAridShiftWarned: false,
      carbDryPondWarned: false,
      carbBossArrived: false,
      carbAridHerbsEntered: false,
      carbAridPlantsEntered: false,
      carbLastDamageCause: null,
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
      warmCarbAssets(true);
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
      warmCarbAssets(false);
      ensureCarbBgm();
      setCarbBodyTone("sc-carb-coal");
      engine._addLog(`=== ${carb.era} ${carb.chapterSubtitle} ===`, "round");
      engine._addLog("你以早期陆生爬行形类西洛锡安螈身份踏入煤林，前序纪元的 11 项特征已收入「已固化」清单。", "info");
      engine._emitBanner("era", carb.chapterName, carb.chapterSubtitle, carb.goalShort);
      engine._pushState(true);
      engine._runCarboniferousRound(1, false);
    },

    getGoalText: (engine) => {
      const rs = engine.runState || {};
      const r = engine.game?.roundNum || 1;
      if (rs.carbReproChoice) {
        const bossDown = !engine.game.players[1]?.alive ? "已完成" : "未完成";
        return `最终目标：旱地繁殖[${rs.carbLandBreedCount || 0}/2] + 击败大型离片椎类[${bossDown}]（R${r}/${carb.maxRounds}）`;
      }
      if (rs.carbWaterBreedLocked) {
        return `干旱求生：熬过干旱与繁殖受阻的困境（R${r}/${carb.maxRounds}）`;
      }
      if (rs.carbSymbiosisPartnerId != null) {
        const ally = engine.game.players[rs.carbSymbiosisPartnerId];
        const allyHp = ally && ally.alive ? fmtHp(ally.hp) : "0";
        return `煤林护林：保护盟友${ally ? ally.name : ""}(${allyHp}血)并稳步演化（R${r}/${carb.maxRounds}）`;
      }
      return `紧急目标：寻找陆地盟友抵御干燥失水（R${r}/${carb.maxRounds}）`;
    },

    getBarTraitState: (engine) => {
      const me = engine.game.players[carb.playerPid];
      const split = typeof engine._splitSolidifiedTraits === "function"
        ? engine._splitSolidifiedTraits(me)
        : { currentTraits: me?.traits || [], solidifiedTraits: [] };
      const curCount = split.currentTraits.length;
      const solCount = split.solidifiedTraits.length;
      const rs = engine.runState || {};
      let iconHtml = LUNG_ICON;
      let iconKey = "carb_lung";
      if (rs.carbHasAmniote) {
        iconHtml = EGG_ICON;
        iconKey = "carb_egg";
      } else if (rs.carbReproChoice === "burrow_eggs") {
        iconHtml = BURROW_ICON;
        iconKey = "carb_burrow";
      } else if (rs.carbHasDoubleCirc) {
        iconHtml = HEART_ICON;
        iconKey = "carb_heart";
      } else if (rs.carbCircChoice === "distributed_hearts") {
        iconHtml = PUMPS_ICON;
        iconKey = "carb_pumps";
      } else if (rs.carbHasKeratin) {
        iconHtml = SCALES_ICON;
        iconKey = "carb_scales";
      } else if (rs.carbIntegChoice === "mucus_coat") {
        iconHtml = MUCUS_ICON;
        iconKey = "carb_mucus";
      } else if (rs.carbHasSaliva) {
        iconHtml = TONGUE_ICON;
        iconKey = "carb_tongue";
      } else if (rs.carbDigestChoice === "grinding_teeth") {
        iconHtml = GRIND_ICON;
        iconKey = "carb_grind";
      }
      return {
        iconKey,
        iconHtml,
        text: `本关特征(${curCount}) · 已固化(${solCount})`,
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
        const cap = p.maxPlantHp || p.maxHp || 10;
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

    onTraitClick: () => {},

    getFailureView: (engine, reason, retryMode) => {
      const ch = getChapterLedger(engine.ledger, CHAPTER_ID);
      const maxLevel = (retryMode && typeof retryMode === "object" && typeof retryMode.carbChoiceLevel === "number")
        ? retryMode.carbChoiceLevel
        : (engine.runState.carbMaxChoiceLevel || 0);
      const exactCp = retryMode && typeof retryMode === "object" ? retryMode.carbExactCp : null;

      // 严格按回合先后顺序排列；即死彩蛋仅推荐当前节点，否则推荐最早错选节点（carbFirstWrongCp）
      const eligible = CP_ORDER
        .filter((key, idx) => (idx + 1) <= maxLevel && engine.checkpoints && engine.checkpoints[key]);
      let recommended = null;
      if (exactCp && eligible.includes(exactCp)) {
        recommended = exactCp;
      } else if (engine.runState.carbFirstWrongCp && eligible.includes(engine.runState.carbFirstWrongCp)) {
        recommended = engine.runState.carbFirstWrongCp;
      }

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

    readArchive: (ledger) => {
      const ch = getChapterLedger(ledger, CHAPTER_ID);
      const eggDefs = [
        { id: "digest_soak", key: "1B", label: "抓到虫子叼回水塘泡软", deathTitle: carb.copy.deathReasons.wrongDigestSoakEgg.title },
        { id: "integ_camel", key: "2C", label: "把大量的水提前囤积在体内", deathTitle: carb.copy.deathReasons.wrongIntegCamelEgg.title },
        { id: "circ_pause", key: "3A", label: "平时心脏停跳以省电节能", deathTitle: carb.copy.deathReasons.wrongCircPauseEgg.title },
        { id: "repro_vivipary", key: "4B", label: "跳过蛋壳，直接在体内孕育幼崽", deathTitle: carb.copy.deathReasons.wrongReproVivipary.title }
      ];
      const allChoices = eggDefs.map(item => ({
        ...item,
        unlocked: (ch.choices || []).includes(item.id)
      }));
      const collected = allChoices.filter(c => c.unlocked);
      const miracles = (carb.miracles || []).map(m => ({
        ...m,
        unlocked: (ch.miracles || []).includes(m.id)
      }));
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
        miracles,
        notesTitle: "石炭纪演化观察笔记",
        notes: [
          { title: "石炭纪浣熊", unlocked: ch.notes.includes("wrongDigestSoakEgg"), text: "消化抉择中选择把陆地昆虫叼回水塘泡软再吃，结果半路被截胡。" },
          { title: "骆驼式的生存智慧", unlocked: ch.notes.includes("wrongIntegCamelEgg"), text: "皮肤抉择中试图在体表漏水前提前囤水，结果在荒原迅速干涸。" },
          { title: "省电关机", unlocked: ch.notes.includes("wrongCircPauseEgg"), text: "循环抉择中试图在平时停跳心脏省电，低估了大脑对缺氧的敏感度。" },
          { title: "在肠子里孕育胎儿", unlocked: ch.notes.includes("wrongReproVivipary"), text: "生殖抉择中在缺乏子宫与胎盘基础时强行胎生，引发致命感染。" },
          { title: "风干标本", unlocked: ch.notes.includes("noAllianceDry"), text: "前期煤林阶段拒绝与植物结盟，独自承受持续蒸腾最终干涸。" },
          { title: "煤层葬礼", unlocked: ch.notes.includes("obligateCollapse"), text: "与湿生煤林植物缔结专性互利共生，在雨林崩溃中连带退场。" },
          { title: "牢不可破的联盟", unlocked: ch.notes.includes("allyEatenEarly"), text: "结盟后未能及时清除林下虫害，导致盟友植物在雨林崩溃前提前倒下。" },
          { title: "雨林重击", unlocked: ch.notes.includes("crcBurstDeath"), text: "未能在气候异变预警后提前拉高血线，被雨林崩溃与盟友倒下连环带走。" },
          { title: "石炭纪干噎冠军", unlocked: ch.notes.includes("wrongDigestGrind"), text: "选择【厚重碾碎齿板】后，在反复干粉呛咳扣血中耗尽生机。" },
          { title: "原味叫花蜥", unlocked: ch.notes.includes("wrongIntegMucus"), text: "选择【多糖锁水膜】后，在干热沙风结尘失水与干旱冲击中倒下。" },
          { title: "同步崩溃", unlocked: ch.notes.includes("wrongCircDistributed"), text: "选择【分布式辅助肌泵】后，在缺乏中枢节律的血流内耗中倒下。" },
          { title: "守不住的胶质卵", unlocked: ch.notes.includes("wrongReproBurrow"), text: "选择【深穴潮泥产卵】后，因干土抽干无壳胶质卵未能及时完成两次繁殖。" },
          { title: "寄生螨的移动血包", unlocked: ch.notes.includes("parasiteDrainedCarb"), text: "被石炭纪寄生螨锁定吸血后忘了做自我清洁，被拿走最后一口气。" },
          { title: "倒在泥塘霸主的宽颌下", unlocked: ch.notes.includes("bossDuelKO"), text: "在与普莫诺蝎或大型离片椎类的正面种间竞争中耗尽血线出局。" },
          { title: "熬不过旱原季风", unlocked: ch.notes.includes("aridCrcExhaustion"), text: "撑过了煤林崩塌，却在后续连绵不断的雨林崩溃干旱冲击中耗干生机。" },
          { title: "荒原饿殍", unlocked: ch.notes.includes("starvation"), text: "连续两回合未能成功捕食触发饥饿扣血，最终在荒原断粮出局。" },
          { title: "吃绝户的代价", unlocked: ch.notes.includes("collapseDeath"), text: "场上食草动物被清空满三回合未能恢复，触发食物链崩溃连带淘汰。" },
          { title: "慢了一步的旱原决战", unlocked: ch.notes.includes("timeout"), text: "熬到第 28 回合上限仍未同时完成两次旱地繁殖与淘汰大型离片椎类。" }
        ],
        traitHint: "正史全对通关石炭纪可解锁永久分叉存档点，分别体验合弓纲与蜥形纲两条平行演化线。",
        traits: ch.cleared ? clearTraits : []
      };
    }
  });
})(window);
