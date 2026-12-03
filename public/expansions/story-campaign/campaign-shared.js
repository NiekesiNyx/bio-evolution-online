// ============================================================================
// 《竞生岛》单机剧情战役 · 公共工具、图标、场景与章节注册表
// 路径：public/expansions/story-campaign/engine/campaign-shared.js
// ============================================================================

(function (global) {
  "use strict";

  const LEDGER_KEY = "jingshengdao_campaign_ledger_v1";
  const AI_HERBIVORE_MS = 1050;
  const AI_CARNIVORE_MS = 1150;
  const AI_PARASITE_RESULT_MS = 1100;
  const ORD_LATERAL_LINE_CHANCE = 0.25;

  const LEGACY_TRAIT_NAME_TO_ID = {
    "脊索": "notochord",
    "原始脊椎": "primitive_spine",
    "骨质甲胄": "bony_armor",
    "侧线": "lateral_line",
    "初生颌": "primitive_jaw",
    "次生颌": "secondary_jaw",
    "颌齿": "teeth",
    "颌齿（齿旋）": "teeth",
    "粗大前鳍棘": "fin_spine",
    "骨甲再加固": "thick_armor",
    "厚重颌板": "heavy_jaw_plate",
    "髓鞘": "myelin",
    "成对鼻孔": "nostrils",
    "paired_nostrils": "nostrils",
    "电感受器": "electro",
    "强化脑叶": "brain_lobe",
    "灵活偶鳍": "paired_fins",
    "鱼鳔": "swim_bladder",
    "三对半规管": "semicircular",
    "颈关节雏形": "neck_joint",
    "原始肺": "primitive_lung",
    "肌质肉鳍雏形": "lobe_fin",
    "内鼻孔雏形": "choana",
    "强化肩带": "shoulder",
    "全身软骨化": "cartilage",
    "宽大尾鳍": "tail_fin",
    "楯鳞": "placoid",
    "多排替换齿": "multi_teeth",
    "增厚胶质外膜": "mucous_coat",
    "原始肌节与尾鳍强化": "myomere_fin",
    "底栖钻沙习性": "benthic_burrow",
    "棘刺软骨棘突": "cartilage_spines",
    "大眼眶弱光视觉": "low_light_eyes"
  };

  const TRAIT_ID_FALLBACK_ZH = Object.fromEntries(
    Object.entries(LEGACY_TRAIT_NAME_TO_ID)
      .filter(([zh]) => zh !== "颌齿（齿旋）")
      .map(([zh, id]) => [id, zh])
  );

  function normalizeTraitId(raw) {
    const s = String(raw || "").trim();
    if (!s) return "";
    return LEGACY_TRAIT_NAME_TO_ID[s] || s;
  }

  function normalizeTraitList(arr) {
    if (!Array.isArray(arr)) return [];
    return [...new Set(arr.map(normalizeTraitId).filter(Boolean))].slice(0, 60);
  }

  function getTraitDisplayName(traitIdOrName, opts = null) {
    const id = normalizeTraitId(traitIdOrName);
    if (!id) return "";
    if (global.I18n && typeof global.I18n.trait === "function") {
      const translated = global.I18n.trait(id, opts);
      if (translated && translated !== id) return translated;
    }
    return TRAIT_ID_FALLBACK_ZH[id] || String(traitIdOrName);
  }

  function getTraitIcon(traitIdOrName) {
    const id = normalizeTraitId(traitIdOrName);
    const zh = TRAIT_ID_FALLBACK_ZH[id];
    return TRAIT_ICONS[id] || (zh && TRAIT_ICONS[zh]) || TRAIT_ICONS[traitIdOrName] || "";
  }

  function normalizeChaptersMap(rawMap) {
    const out = {};
    if (!rawMap || typeof rawMap !== "object") return out;
    for (const [cid, entry] of Object.entries(rawMap)) {
      if (!cid || !entry || typeof entry !== "object") continue;
      out[cid] = {
        attempts: Math.max(0, Math.floor(Number(entry.attempts) || 0)),
        cleared: Boolean(entry.cleared),
        branch: entry.branch ? String(entry.branch) : null,
        choices: Array.isArray(entry.choices) ? [...new Set(entry.choices.map(String))] : [],
        notes: Array.isArray(entry.notes) ? [...new Set(entry.notes.map(String))] : [],
        miracles: Array.isArray(entry.miracles) ? [...new Set(entry.miracles.map(String))] : [],
        flags: entry.flags && typeof entry.flags === "object" ? { ...entry.flags } : {}
      };
    }
    return out;
  }

  // 供泥盆纪及后续所有新增/DLC章节直接读写通用进度，无需再改动公共存档代码
  function getChapterLedger(ledger, chapterId) {
    if (!ledger.chapters || typeof ledger.chapters !== "object") ledger.chapters = {};
    if (!ledger.chapters[chapterId]) {
      ledger.chapters[chapterId] = { attempts: 0, cleared: false, branch: null, choices: [], notes: [], miracles: [], flags: {} };
    }
    if (!Array.isArray(ledger.chapters[chapterId].miracles)) ledger.chapters[chapterId].miracles = [];
    return ledger.chapters[chapterId];
  }

  function loadLedger() {
    try {
      const cloudRaw = global.Platform && typeof global.Platform.readCloudSave === "function"
        ? global.Platform.readCloudSave(LEDGER_KEY)
        : null;
      const raw = cloudRaw || (global.localStorage && localStorage.getItem(LEDGER_KEY));
      const saved = raw && JSON.parse(raw);
      if (saved) {
        return {
          ...defaultLedger(),
          ...saved,
          cambrian_attempts: Math.max(0, Math.floor(Number(saved.cambrian_attempts) || 0)),
          cambrian_turbidity_deaths: Array.isArray(saved.cambrian_turbidity_deaths) ? saved.cambrian_turbidity_deaths : [],
          ordovician_attempts: Math.max(0, Math.floor(Number(saved.ordovician_attempts) || 0)),
          ordovician_raid_deaths: Array.isArray(saved.ordovician_raid_deaths) ? saved.ordovician_raid_deaths : [],
          silurian_attempts: Math.max(0, Math.floor(Number(saved.silurian_attempts) || 0)),
          silurian_reincarnation_deaths: Array.isArray(saved.silurian_reincarnation_deaths) ? saved.silurian_reincarnation_deaths : [],
          silurian_unused_ambush_mock: Boolean(saved.silurian_unused_ambush_mock),
          silurian_death_keys: Array.isArray(saved.silurian_death_keys) ? saved.silurian_death_keys : [],
          chapters: normalizeChaptersMap(saved.chapters),
          unlocked_traits: normalizeTraitList(saved.unlocked_traits)
        };
      }
    } catch (e) {}
    return defaultLedger();
  }

  function saveLedger(ledger) {
    try {
      const serialized = JSON.stringify(ledger);
      if (global.localStorage) localStorage.setItem(LEDGER_KEY, serialized);
      if (global.Platform && typeof global.Platform.syncCloudSave === "function") {
        global.Platform.syncCloudSave(LEDGER_KEY, serialized);
      }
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
      silurian_attempts: 0,
      silurian_cleared: false,
      silurian_reincarnation_deaths: [],
      silurian_unused_ambush_mock: false,
      silurian_death_keys: [],
      chapters: {},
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
    const chaptersMap = normalizeChaptersMap(ledger.chapters);
    const clean = {
      v: 2,
      a: Number(ledger.cambrian_attempts) || 0,
      c: Boolean(ledger.cambrian_cleared) ? 1 : 0,
      t: Boolean(ledger.cambrian_fell_for_competition_trap) ? 1 : 0,
      s: Boolean(ledger.cambrian_predator_symbiosis_death) ? 1 : 0,
      d: Array.isArray(ledger.cambrian_turbidity_deaths) ? ledger.cambrian_turbidity_deaths.filter(x => ["A", "B", "C", "D"].includes(x)) : [],
      oa: Number(ledger.ordovician_attempts) || 0,
      oc: Boolean(ledger.ordovician_cleared) ? 1 : 0,
      om: Boolean(ledger.ordovician_no_armor_mock) ? 1 : 0,
      of: Boolean(ledger.ordovician_cameroceras_survived_fail) ? 1 : 0,
      od: Array.isArray(ledger.ordovician_raid_deaths) ? ledger.ordovician_raid_deaths.filter(x => ["A", "C", "D"].includes(x)) : [],
      sa: Number(ledger.silurian_attempts) || 0,
      sc: Boolean(ledger.silurian_cleared) ? 1 : 0,
      sd: Array.isArray(ledger.silurian_reincarnation_deaths) ? ledger.silurian_reincarnation_deaths.filter(x => ["A", "B", "C", "D"].includes(x)) : [],
      su: Boolean(ledger.silurian_unused_ambush_mock) ? 1 : 0,
      sdk: Array.isArray(ledger.silurian_death_keys) ? ledger.silurian_death_keys.slice(0, 12) : [],
      ch: chaptersMap,
      u: normalizeTraitList(ledger.unlocked_traits)
    };
    const payload = toBase64Utf8(JSON.stringify(clean));
    const check = fnv1aHash(payload);
    return `EVO2-${check}-${payload}`;
  }

  function decodeGeneCode(codeStr) {
    const trimmed = String(codeStr || "").trim().replace(/\s+/g, "");
    const parts = /^EVO([12])-([A-Za-z0-9]{6})-([A-Za-z0-9_-]+)$/.exec(trimmed);
    if (!parts) {
      throw new Error("基因码格式无效，请确认以 EVO1- 或 EVO2- 开头并完整粘贴");
    }
    const [, verStr, check, payload] = parts;
    if (fnv1aHash(payload) !== check.toUpperCase()) {
      throw new Error("基因码校验失败（可能遗漏字符或被修改），请重新复制完整代码");
    }
    const obj = JSON.parse(fromBase64Utf8(payload));
    if (!obj || (obj.v !== 1 && obj.v !== 2) || String(obj.v) !== verStr) {
      throw new Error("不支持的基因码版本");
    }
    return {
      cambrian_attempts: Math.max(0, Number(obj.a) || 0),
      cambrian_cleared: Boolean(obj.c),
      cambrian_fell_for_competition_trap: Boolean(obj.t),
      cambrian_predator_symbiosis_death: Boolean(obj.s),
      cambrian_turbidity_deaths: Array.isArray(obj.d) ? [...new Set(obj.d.filter(x => ["A", "B", "C", "D"].includes(x)))] : [],
      ordovician_attempts: Math.max(0, Number(obj.oa) || 0),
      ordovician_cleared: Boolean(obj.oc),
      ordovician_no_armor_mock: Boolean(obj.om),
      ordovician_cameroceras_survived_fail: Boolean(obj.of),
      ordovician_raid_deaths: Array.isArray(obj.od) ? [...new Set(obj.od.filter(x => ["A", "C", "D"].includes(x)))] : [],
      silurian_attempts: Math.max(0, Number(obj.sa) || 0),
      silurian_cleared: Boolean(obj.sc),
      silurian_reincarnation_deaths: Array.isArray(obj.sd) ? [...new Set(obj.sd.filter(x => ["A", "B", "C", "D"].includes(x)))] : [],
      silurian_unused_ambush_mock: Boolean(obj.su),
      silurian_death_keys: Array.isArray(obj.sdk) ? [...new Set(obj.sdk.map(String).slice(0, 12))] : [],
      chapters: normalizeChaptersMap(obj.ch),
      unlocked_traits: normalizeTraitList(obj.u)
    };
  }

  function cloneStateValue(val) {
    if (val === null || typeof val !== "object") return val;
    const tag = Object.prototype.toString.call(val);
    if (val instanceof Set || tag === "[object Set]") return new Set(Array.from(val, cloneStateValue));
    if (val instanceof Map || tag === "[object Map]") return new Map(Array.from(val.entries(), ([k, v]) => [k, cloneStateValue(v)]));
    if (Array.isArray(val)) return val.map(cloneStateValue);
    const out = {};
    for (const [k, v] of Object.entries(val)) {
      out[k] = cloneStateValue(v);
    }
    return out;
  }

  function copyRunState(state, chapterDef = null) {
    const copy = cloneStateValue(state || {});
    if (!(copy.playerActedTypes instanceof Set)) {
      copy.playerActedTypes = new Set(Array.isArray(copy.playerActedTypes) ? copy.playerActedTypes : []);
    }
    if (chapterDef && typeof chapterDef.cloneRunState === "function") {
      return chapterDef.cloneRunState(state, copy) || copy;
    }
    return copy;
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


  // 各章节立绘、场景图与自定义演出渲染器均由章节自身通过 registerChapter() 动态注入
  const sceneArt = {};
  const PORTRAIT_REGISTRY = {};
  const SPECIMEN_SCENES = new Set();
  const CUSTOM_SCENE_RENDERERS = {};
  let defaultSceneFallbackUrl = "";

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
  const LATERAL_LINE_ICON = `
    <svg class="sc-lateralline-icon" viewBox="0 0 36 22" aria-hidden="true">
      <path d="M4 11c5-4.5 12-5.5 22-3.5M4 11c5 4.5 12 5.5 22 3.5"
        fill="none" stroke="#6ee7f2" stroke-width="1.05" stroke-linecap="round" opacity="0.55"/>
      <path d="M5 11h21" fill="none" stroke="#ecd29a" stroke-width="1.35" stroke-dasharray="2.4 2.2" stroke-linecap="round"/>
      <circle cx="8" cy="11" r="1.4" fill="#7df9ff"/>
      <circle cx="14" cy="11" r="1.4" fill="#7df9ff"/>
      <circle cx="20" cy="11" r="1.4" fill="#7df9ff"/>
      <path d="M27.5 6.8a5.5 5.5 0 0 1 0 8.4M30.5 4.5a8.5 8.5 0 0 1 0 13"
        fill="none" stroke="#7df9ff" stroke-width="1.2" stroke-linecap="round"/>
    </svg>`;
  const TEETH_ICON = `
    <svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true">
      <path d="M6 15c3-8 10-11 19-10 4 .5 6 3 5 6-2 4-7 5-12 3" fill="none" stroke="#ecd29a" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M10 11l2-4 2.5 3.5M16 9l2.2-4.2 2.4 3.8M22 9.5l2-3.5 2 3.5" fill="#fff3d1" stroke="#5b4626" stroke-width="0.7" stroke-linejoin="round"/>
    </svg>`;
  const SPINE_FIN_ICON = `
    <svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true">
      <path d="M5 17L26 4l-5 11-16 2Z" fill="#d7b373" stroke="#5b4626" stroke-width="1" stroke-linejoin="round"/>
      <path d="M9 15l13-8" stroke="#fff4d2" stroke-width="1.1" stroke-linecap="round"/>
    </svg>`;
  const THICK_ARMOR_ICON = `
    <svg class="sc-armor-icon" viewBox="0 0 36 22" aria-hidden="true">
      <path d="M4 12C4 6 10 3.5 18 3.5S32 6 32 12c0 4.8-5.5 7-14 7S4 16.8 4 12Z" fill="#3a2f22" stroke="#f5d796" stroke-width="1.6"/>
      <path d="M11 4.5v13M18 3.8v14.4M25 4.5v13M6 11.5h24" stroke="#e4c486" stroke-width="1.1"/>
    </svg>`;
  const MYELIN_ICON = `
    <svg class="sc-lateralline-icon" viewBox="0 0 36 22" aria-hidden="true">
      <path d="M3 11h30" stroke="#ecd29a" stroke-width="1.2"/>
      <rect x="6" y="7.5" width="6.5" height="7" rx="3" fill="#2a5a68" stroke="#7df9ff" stroke-width="1.1"/>
      <rect x="15" y="7.5" width="6.5" height="7" rx="3" fill="#2a5a68" stroke="#7df9ff" stroke-width="1.1"/>
      <rect x="24" y="7.5" width="6.5" height="7" rx="3" fill="#2a5a68" stroke="#7df9ff" stroke-width="1.1"/>
      <path d="M13 6l2-2 1 3M22 6l2-2 1 3" fill="none" stroke="#ffe58f" stroke-width="1" stroke-linecap="round"/>
    </svg>`;
  const NOSTRIL_ICON = `
    <svg class="sc-lateralline-icon" viewBox="0 0 36 22" aria-hidden="true">
      <ellipse cx="13" cy="11" rx="3.2" ry="4.5" fill="#142d2b" stroke="#ecd29a" stroke-width="1.3"/>
      <ellipse cx="23" cy="11" rx="3.2" ry="4.5" fill="#142d2b" stroke="#ecd29a" stroke-width="1.3"/>
      <path d="M7 7c2 1 2 7 0 8M29 7c-2 1-2 7 0 8" fill="none" stroke="#7df9ff" stroke-width="1" stroke-linecap="round"/>
    </svg>`;
  const ELECTRO_ICON = `
    <svg class="sc-lateralline-icon" viewBox="0 0 36 22" aria-hidden="true">
      <circle cx="18" cy="11" r="2.6" fill="#7df9ff"/>
      <circle cx="18" cy="11" r="6.2" fill="none" stroke="#7df9ff" stroke-width="1.1" stroke-dasharray="2.5 2"/>
      <circle cx="18" cy="11" r="9.6" fill="none" stroke="#ecd29a" stroke-width="0.9" opacity="0.75"/>
    </svg>`;
  const BRAIN_ICON = `
    <svg class="sc-lateralline-icon" viewBox="0 0 36 22" aria-hidden="true">
      <path d="M11 15c-3 0-5-2-5-4.5S8 6 11 6c1-2 4-2.5 6.5-1.5C20 3.5 24 4 25 6c3 0 5 2 5 4.5S28 15 25 15c-1.5 2-4.5 2.5-7 1.5-2.5 1-5.5.5-7-1.5Z" fill="#2c3e45" stroke="#ecd29a" stroke-width="1.2"/>
      <path d="M18 5.5v10.5M12 9c2 0 3 1 3 2.5M24 9c-2 0-3 1-3 2.5" fill="none" stroke="#7df9ff" stroke-width="0.9" stroke-linecap="round"/>
    </svg>`;
  const FIN_ICON = `
    <svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true">
      <path d="M4 13c7-6 15-8 27-6-4 5-10 9-19 10-3 .3-6-.8-8-4Z" fill="#2a5a68" stroke="#7df9ff" stroke-width="1.15" stroke-linejoin="round"/>
      <path d="M11 12l12-3M12 14l10-1" stroke="#ecd29a" stroke-width="0.9" stroke-linecap="round"/>
    </svg>`;
  const BLADDER_ICON = `
    <svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true">
      <ellipse cx="18" cy="11" rx="11" ry="6.2" fill="#1b4854" stroke="#7df9ff" stroke-width="1.3"/>
      <ellipse cx="15" cy="9.2" rx="4.5" ry="2" fill="#7df9ff" opacity="0.35"/>
      <path d="M18 5v-2.5M15.5 4l2.5-2 2.5 2" fill="none" stroke="#ecd29a" stroke-width="1.1" stroke-linecap="round"/>
    </svg>`;
  const CANAL_ICON = `
    <svg class="sc-lateralline-icon" viewBox="0 0 36 22" aria-hidden="true">
      <ellipse cx="18" cy="11" rx="9" ry="3.5" fill="none" stroke="#7df9ff" stroke-width="1.2"/>
      <ellipse cx="18" cy="11" rx="3.5" ry="8" fill="none" stroke="#ecd29a" stroke-width="1.2"/>
      <circle cx="18" cy="11" r="6" fill="none" stroke="#f5d796" stroke-width="0.9" stroke-dasharray="2 2"/>
    </svg>`;
  const NECK_ICON = `
    <svg class="sc-spine-icon" viewBox="0 0 36 22" aria-hidden="true">
      <path d="M5 13c2-5 6-7 11-7v10c-5 0-9-1-11-3Z" fill="#2f4139" stroke="#ecd29a" stroke-width="1.2"/>
      <path d="M20 6c5 0 9 2 11 5-2 3-6 5-11 5V6Z" fill="#2f4139" stroke="#ecd29a" stroke-width="1.2"/>
      <path d="M18 4v14" stroke="#7df9ff" stroke-width="1.4" stroke-dasharray="2.5 2"/>
    </svg>`;
  const LUNG_ICON = `
    <svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true">
      <path d="M18 4v6M18 10c-4-2-9 0-9 5s4 4 7 2M18 10c4-2 9 0 9 5s-4 4-7 2" fill="#4a2c38" stroke="#fda4af" stroke-width="1.25" stroke-linecap="round"/>
    </svg>`;
  const CARTILAGE_ICON = `
    <svg class="sc-spine-icon" viewBox="0 0 36 22" aria-hidden="true">
      <path d="M4 14c5-7 11-7 15 0s9 7 13-2" fill="none" stroke="#cbd5e1" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M4 14c5-7 11-7 15 0s9 7 13-2" fill="none" stroke="#7df9ff" stroke-width="0.9" stroke-dasharray="3 3"/>
    </svg>`;
  const MUCOUS_COAT_ICON = `
    <svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true">
      <ellipse cx="18" cy="11.5" rx="13" ry="6.8" fill="#133d42" stroke="#67e8f9" stroke-width="1.25" opacity="0.9"/>
      <ellipse cx="18" cy="11.5" rx="9" ry="4.2" fill="#1f585e" stroke="#a5f3fc" stroke-width="0.9" stroke-dasharray="2.5 2"/>
      <circle cx="13" cy="9.5" r="1.4" fill="#cffafe" opacity="0.85"/>
    </svg>`;
  const MYOMERE_FIN_ICON = `
    <svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true">
      <path d="M4 11c5-5 12-6.5 20-4.5l7-3.5-2.5 8 2.5 8-7-3.5C16 17.5 9 16 4 11Z" fill="#1a3b3c" stroke="#ecd29a" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M10 8l2.5 3-2.5 3M14.5 7.5l2.5 3.5-2.5 3.5M19 7.8l2.5 3.2-2.5 3.2" fill="none" stroke="#7df9ff" stroke-width="1.05" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;
  const BURROW_ICON = `
    <svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true">
      <path d="M3 15.5c6-2 10-2 15 0s9 2 15 0v4H3v-4Z" fill="#5c4628" stroke="#d7b373" stroke-width="1"/>
      <path d="M9 14c3-5.5 9-7.5 16-5-3 3.5-7 5.5-12 6.5" fill="#233b35" stroke="#ecd29a" stroke-width="1.2" stroke-linejoin="round"/>
      <circle cx="22.5" cy="9.8" r="1" fill="#fde68a"/>
    </svg>`;
  const CARTILAGE_SPINES_ICON = `
    <svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true">
      <path d="M5 14c5-4.5 14-5.5 25-2.5-4 4-12 6-25 2.5Z" fill="#243a3e" stroke="#cbd5e1" stroke-width="1.15" stroke-linejoin="round"/>
      <path d="M10 10.5l2-6 2.2 5.2M16 9.5l2.4-6.2 2.2 5.8M22 10.2l2.6-5.4 1.8 5.6" fill="#fde68a" stroke="#b45309" stroke-width="0.9" stroke-linejoin="round"/>
    </svg>`;
  const LOW_LIGHT_EYES_ICON = `
    <svg class="sc-lateralline-icon" viewBox="0 0 36 22" aria-hidden="true">
      <ellipse cx="12.5" cy="11" rx="5.2" ry="5.2" fill="#102937" stroke="#ecd29a" stroke-width="1.3"/>
      <ellipse cx="23.5" cy="11" rx="5.2" ry="5.2" fill="#102937" stroke="#ecd29a" stroke-width="1.3"/>
      <circle cx="12.5" cy="11" r="2.6" fill="#7df9ff"/>
      <circle cx="23.5" cy="11" r="2.6" fill="#7df9ff"/>
      <circle cx="11.6" cy="9.8" r="0.9" fill="#ffffff"/>
      <circle cx="22.6" cy="9.8" r="0.9" fill="#ffffff"/>
    </svg>`;

  // 演化观察笔记勋章/徽章图标生成器（每条笔记拥有独特徽章图形，支持已解锁金色/未解锁暗灰态，绝不与文字重叠）
  const NOTE_BADGE_MAP = {
    // 寒武纪
    "异想天开的盟约": { color: "#f59e0b", icon: "M7 12l3 3 7-7" },
    "绝地反击的代价": { color: "#ef4444", icon: "M12 4l2.5 5 5.5.8-4 3.8.9 5.4L12 16.5 7.1 19l.9-5.4-4-3.8 5.5-.8z" },
    "过早内卷的悲剧": { color: "#f97316", icon: "M6 6l12 12M18 6L6 18" },
    // 奥陶纪
    "激进的战争狂魔": { color: "#ef4444", icon: "M5 17L17 5M14 5h3v3M5 7l4 4M15 17l-4-4" },
    "铠甲白长了": { color: "#eab308", icon: "M12 3l7 3v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z" },
    "帮霸主渡过难关": { color: "#38bdf8", icon: "M12 4v16M4 12h16M7 7l10 10M17 7L7 17" },
    // 志留纪
    "远视主义进化路线": { color: "#a855f7", icon: "M4 12s3-5 8-5 8 5 8 5-3 5-8 5-8-5-8-5z" },
    "高速巡航却难熬饥荒": { color: "#38bdf8", icon: "M4 15l5-5 4 3 7-7" },
    "脑子够用，就是手慢半拍": { color: "#f59e0b", icon: "M13 3L6 13h5l-1 8 8-11h-5z" },
    "路径依赖的代价": { color: "#d97706", icon: "M12 5a7 7 0 1 0 7 7M19 5v4h-4" },
    "寻衅滋事犯": { color: "#dc2626", icon: "M12 4l8 14H4L12 4z" },
    "神技在手，到死不用": { color: "#10b981", icon: "M12 6v6l4 2" },
    "K策略掠食者的饥荒": { color: "#f43f5e", icon: "M8 4h8l-2 6 2 6H8l2-6-2-6z" },
    "平庸地活着": { color: "#94a3b8", icon: "M5 12h14M12 5v14" },
    "重甲坦克的黄昏": { color: "#b45309", icon: "M5 14h14l-2-5H7l-2 5zm2 0v3h10v-3" },
    "自废武功：扔掉吃饭家伙": { color: "#fb7185", icon: "M6 8h12l-2 9H8L6 8zm3-3h6" },
    "抽掉自己的主心骨": { color: "#e11d48", icon: "M12 4v16M8 7h8M8 12h8M8 17h8" },
    "刚装上的光纤说剪就剪": { color: "#06b6d4", icon: "M5 12h5m4 0h5M10 8l4 8" },
    "背着沉重鱼刺去潜行": { color: "#84cc16", icon: "M4 16L18 6l-3 10-11 0z" },
    // 泥盆纪
    "沸腾的铁锅": { color: "#ef4444", icon: "M12 3c2 3 5 5 5 9a5 5 0 1 1-10 0c0-4 3-6 5-9z" },
    "深海幽闭": { color: "#3b82f6", icon: "M4 12c3-4 13-4 16 0-3 4-13 4-16 0z" },
    "浅滩鲨口": { color: "#f97316", icon: "M4 15c4-7 10-9 16-4-4 5-10 7-16 4z" },
    "淡水渗透崩溃": { color: "#0ea5e9", icon: "M12 4c3 4 5 7 5 10a5 5 0 1 1-10 0c0-3 2-6 5-10z" },
    "缺氧的河口": { color: "#6366f1", icon: "M7 14a5 5 0 1 1 10 0M9 10v6M15 10v6" },
    "水中困兽": { color: "#f59e0b", icon: "M5 18l14-12M7 6h10v12H7z" },
    "以卵击石": { color: "#ef4444", icon: "M5 16l4-8 3 4 3-4 4 8H5z" },
    "铡刀颌板下的亡魂": { color: "#dc2626", icon: "M6 8l6 4 6-4M6 16l6-4 6 4" },
    "慢了一步的河口休整": { color: "#38bdf8", icon: "M12 6v6l4 2M12 4a8 8 0 1 0 8 8" },
    "吃绝户的代价": { color: "#f97316", icon: "M4 12h16M8 7l8 10M16 7l-8 10" },
    "挑食的肉鳍鱼": { color: "#f43f5e", icon: "M8 5h8l-2 7 2 7H8l2-7-2-7z" },
    "和海纳鱼抢饭碗": { color: "#a855f7", icon: "M4 12c4-5 12-5 16 0-4 5-12 5-16 0zm8-2v4" },
    "站在岸边却忘了捕猎": { color: "#84cc16", icon: "M4 17h16M7 14l5-8 5 8" },
    // 石炭纪
    "泡汤的晚餐": { color: "#38bdf8", icon: "M5 13h14a6 6 0 0 1-14 0z" },
    "骆驼式的生存智慧": { color: "#d97706", icon: "M4 16c1-5 4-7 6-4s4-5 6-2 4 6 4 6H4z" },
    "心脏罢工": { color: "#ef4444", icon: "M12 19s-7-4.2-7-9a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 4.8-7 9-7 9z" }
  };

  function getNoteBadgeIcon(titleOrKey, unlocked = true) {
    const key = String(titleOrKey || "").trim();
    let cfg = NOTE_BADGE_MAP[key];
    if (!cfg) {
      // Deterministic unique fallback emblem based on hash of title
      const icons = [
        "M12 4l2.2 4.5 5 .7-3.6 3.5.8 5-4.4-2.3-4.4 2.3.8-5L4.8 9.2l5-.7z",
        "M12 4l7 3.5v4.5c0 4-3 6.8-7 8-4-1.2-7-4-7-8V7.5L12 4z",
        "M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm0 3v4l3 2",
        "M6 12l4 4 8-8",
        "M12 4c3 4 5 7 5 10a5 5 0 1 1-10 0c0-3 2-6 5-10z",
        "M13 3L6 13h5l-1 8 8-11h-5z"
      ];
      const colors = ["#e6c27a", "#f59e0b", "#38bdf8", "#34d399", "#fb7185", "#a78bfa"];
      let h = 0;
      for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
      cfg = { color: colors[h % colors.length], icon: icons[h % icons.length] };
    }
    const stroke = unlocked ? cfg.color : "#64748b";
    const bg = unlocked ? "rgba(26, 36, 33, 0.92)" : "rgba(15, 23, 21, 0.65)";
    const ring = unlocked ? cfg.color : "rgba(148, 163, 184, 0.35)";
    const cls = unlocked ? "sc-note-medal" : "sc-note-medal sc-note-medal-locked";
    return `<span class="${cls}" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none"><circle cx="12" cy="12" r="10.2" fill="${bg}" stroke="${ring}" stroke-width="1.5"/><circle cx="12" cy="12" r="7.8" stroke="${ring}" stroke-width="0.6" stroke-dasharray="2 1.6" opacity="0.65"/><path d="${cfg.icon}" stroke="${stroke}" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/></svg></span>`;
  }

  const TRAIT_ICONS = {
    "脊索": NOTOCHORD_ICON,
    "原始脊椎": SPINE_ICON,
    "骨质甲胄": ARMOR_ICON,
    "侧线": LATERAL_LINE_ICON,
    "初生颌": JAW_ICON,
    "次生颌": JAW_ICON,
    "颌齿": TEETH_ICON,
    "粗大前鳍棘": SPINE_FIN_ICON,
    "骨甲再加固": THICK_ARMOR_ICON,
    "厚重颌板": JAW_ICON,
    "髓鞘": MYELIN_ICON,
    "成对鼻孔": NOSTRIL_ICON,
    "电感受器": ELECTRO_ICON,
    "强化脑叶": BRAIN_ICON,
    "灵活偶鳍": FIN_ICON,
    "鱼鳔": BLADDER_ICON,
    "三对半规管": CANAL_ICON,
    "颈关节雏形": NECK_ICON,
    "原始肺": LUNG_ICON,
    "肌质肉鳍雏形": FIN_ICON,
    "内鼻孔雏形": NOSTRIL_ICON,
    "强化肩带": THICK_ARMOR_ICON,
    "全身软骨化": CARTILAGE_ICON,
    "宽大尾鳍": FIN_ICON,
    "楯鳞": SPINE_FIN_ICON,
    "多排替换齿": TEETH_ICON,
    "增厚胶质外膜": MUCOUS_COAT_ICON,
    "原始肌节与尾鳍强化": MYOMERE_FIN_ICON,
    "底栖钻沙习性": BURROW_ICON,
    "棘刺软骨棘突": CARTILAGE_SPINES_ICON,
    "大眼眶弱光视觉": LOW_LIGHT_EYES_ICON
  };


  // 可扩展章节注册表：后续新增泥盆纪、石炭纪、合弓/蜥形纲分叉直至第四纪时，
  // 只需在对应关卡引擎调用 registerChapter()，完全无需修改 campaign-shared.js 或 campaign-core.js
  const CHAPTERS = [];
  const CHAPTER_MAP = new Map();

  function registerPortraits(map) {
    if (!map || typeof map !== "object") return;
    Object.assign(PORTRAIT_REGISTRY, map);
    if (typeof SPECIES_ART_URL !== "undefined") {
      Object.assign(SPECIES_ART_URL, map);
    }
  }

  function getPortraitUrl(species) {
    if (!species) return "";
    if (PORTRAIT_REGISTRY[species]) return PORTRAIT_REGISTRY[species];
    if (typeof SPECIES_ART_URL !== "undefined" && SPECIES_ART_URL[species]) {
      return SPECIES_ART_URL[species];
    }
    return "";
  }

  function registerSceneArt(map) {
    if (!map || typeof map !== "object") return;
    Object.assign(sceneArt, map);
    if (!defaultSceneFallbackUrl) {
      const firstUrl = Object.values(map).find(Boolean);
      if (firstUrl) defaultSceneFallbackUrl = firstUrl;
    }
  }

  function registerSpecimenScenes(keys) {
    if (!Array.isArray(keys)) return;
    keys.forEach(k => { if (k) SPECIMEN_SCENES.add(String(k)); });
  }

  function registerSceneRenderer(sceneKey, renderFn) {
    if (!sceneKey || typeof renderFn !== "function") return;
    CUSTOM_SCENE_RENDERERS[String(sceneKey)] = renderFn;
  }

  function registerTraitIcons(map) {
    if (!map || typeof map !== "object") return;
    Object.assign(TRAIT_ICONS, map);
  }

  function registerChapter(chapterDef) {
    if (!chapterDef || !chapterDef.id || !chapterDef.level) return;
    const idx = CHAPTERS.findIndex(c => c.id === chapterDef.id);
    if (idx >= 0) CHAPTERS[idx] = chapterDef;
    else CHAPTERS.push(chapterDef);
    CHAPTER_MAP.set(chapterDef.id, chapterDef);

    if (chapterDef.portraits) registerPortraits(chapterDef.portraits);
    if (chapterDef.sceneArt) registerSceneArt(chapterDef.sceneArt);
    if (chapterDef.specimenScenes) registerSpecimenScenes(chapterDef.specimenScenes);
    if (chapterDef.traitIcons) registerTraitIcons(chapterDef.traitIcons);
    if (chapterDef.customSceneRenderers && typeof chapterDef.customSceneRenderers === "object") {
      for (const [k, fn] of Object.entries(chapterDef.customSceneRenderers)) {
        registerSceneRenderer(k, fn);
      }
    }
  }

  function getChapter(chapterId) {
    return CHAPTER_MAP.get(chapterId) || null;
  }

  function getChapterByLevel(level) {
    if (!level) return null;
    if (level.id && CHAPTER_MAP.has(level.id)) return CHAPTER_MAP.get(level.id);
    return CHAPTERS.find(c => c.level === level) || null;
  }

  const WARMED_ART_CACHE = new Map();

  function warmArt(url, priority = "auto") {
    if (!url || global.navigator?.connection?.saveData) return Promise.resolve();
    if (WARMED_ART_CACHE.has(url)) return WARMED_ART_CACHE.get(url);
    const p = (typeof decodeImageUrl === "function")
      ? Promise.resolve(decodeImageUrl(url, priority))
      : new Promise(resolve => {
          if (typeof Image === "undefined") return resolve();
          const img = new Image();
          img.decoding = "async";
          try { img.fetchPriority = priority; } catch (e) {}
          const done = () => resolve();
          img.onload = done;
          img.onerror = done;
          img.src = url;
          if (typeof img.decode === "function") img.decode().then(done, done);
        });
    WARMED_ART_CACHE.set(url, p);
    return p;
  }

  function escHtmlSafe(str) {
    if (typeof global.escapeHtml === "function") return global.escapeHtml(str);
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function buildScienceBoxHtml(title, body, openByDefault = false) {
    if (!title && !body) return "";
    const rawTitle = String(title || "古生物科普").trim();
    const displayTitle = rawTitle.startsWith("🔬") ? rawTitle : `🔬 ${rawTitle}`;
    return `
      <details class="sc-science-details mt-2.5 rounded-xl bg-emerald-950/50 border border-emerald-400/35"${openByDefault ? " open" : ""}>
        <summary class="sc-science-summary">
          <span class="sc-science-summary-title">${escHtmlSafe(displayTitle)}</span>
          <span class="sc-science-toggle-hint" aria-hidden="true">展开科普</span>
        </summary>
        <p class="sc-science-body text-xs text-[#d6ebe2] leading-relaxed whitespace-pre-line">${escHtmlSafe(body || "")}</p>
      </details>`;
  }

  const NON_SOLIDIFIED_CHAPTERS = new Set(["cambrian", "ordovician", "silurian"]);
  function usesSolidifiedTraits(chapterId) {
    if (!chapterId) return false;
    return !NON_SOLIDIFIED_CHAPTERS.has(String(chapterId));
  }

  function buildChoiceOptionHtml(opt, dataAttrName = "data-sc-opt") {
    const key = escHtmlSafe(opt.key || "");
    const label = escHtmlSafe(opt.label || "");
    const bio = escHtmlSafe(opt.bio || opt.sub || "");
    const gain = opt.gain ? `<div class="sc-mech-row sc-mech-gain"><span class="sc-mech-tag">收益</span><span>${escHtmlSafe(opt.gain)}</span></div>` : "";
    const cost = opt.cost ? `<div class="sc-mech-row sc-mech-cost"><span class="sc-mech-tag">代价</span><span>${escHtmlSafe(opt.cost)}</span></div>` : "";
    const mechFallback = (!gain && !cost && opt.mech)
      ? `<div class="sc-mech-row"><span class="sc-mech-tag">机制</span><span>${escHtmlSafe(opt.mech)}</span></div>`
      : "";
    const hasMech = Boolean(gain || cost || mechFallback);
    return `
      <button type="button" class="sc-milestone-option sc-choice-split-option text-left" ${dataAttrName}="${key}">
        <div class="sc-choice-bio-col">
          <div class="sc-choice-title-gold">${key}. ${label}</div>
          <div class="sc-choice-bio-text">${bio}</div>
        </div>
        ${hasMech ? `<div class="sc-choice-mech-box">${gain}${cost}${mechFallback}</div>` : ""}
      </button>`;
  }

  function buildSceneHtml(scene, extra = null) {
    const custom = CUSTOM_SCENE_RENDERERS[scene];
    if (typeof custom === "function") {
      return custom(scene, extra);
    }
    const specimen = SPECIMEN_SCENES.has(scene) ? " sc-scene-specimen" : "";
    const imgUrl = sceneArt[scene] || defaultSceneFallbackUrl || "";
    return `
      <div class="sc-cinema-canvas-wrap sc-scene-${scene}${specimen}" aria-hidden="true">
        <img class="sc-scene-art" src="${imgUrl}" alt="" loading="eager" fetchpriority="high" decoding="async">
      </div>`;
  }

  global.StoryCampaignShared = {
    LEDGER_KEY,
    AI_HERBIVORE_MS,
    AI_CARNIVORE_MS,
    AI_PARASITE_RESULT_MS,
    ORD_LATERAL_LINE_CHANCE,
    loadLedger,
    saveLedger,
    defaultLedger,
    encodeGeneCode,
    decodeGeneCode,
    normalizeTraitId,
    normalizeTraitList,
    getTraitDisplayName,
    getTraitIcon,
    getChapterLedger,
    copyRunState,
    clampHp,
    safeSound,
    warmArt,
    sceneArt,
    PORTRAIT_REGISTRY,
    TRAIT_ICONS,
    getNoteBadgeIcon,
    CHAPTERS,
    registerChapter,
    getChapter,
    getChapterByLevel,
    registerPortraits,
    getPortraitUrl,
    registerSceneArt,
    registerSpecimenScenes,
    registerSceneRenderer,
    registerTraitIcons,
    NOTOCHORD_ICON,
    SPINE_ICON,
    ARMOR_ICON,
    JAW_ICON,
    LATERAL_LINE_ICON,
    FIN_ICON,
    MUCOUS_COAT_ICON,
    MYOMERE_FIN_ICON,
    BURROW_ICON,
    CARTILAGE_SPINES_ICON,
    LOW_LIGHT_EYES_ICON,
    buildScienceBoxHtml,
    buildChoiceOptionHtml,
    usesSolidifiedTraits,
    buildSceneHtml
  };
})(window);
