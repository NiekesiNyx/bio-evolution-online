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
    "颌齿": "teeth",
    "颌齿（齿旋）": "teeth",
    "粗大前鳍棘": "fin_spine",
    "骨甲再加固": "thick_armor",
    "厚重颌板": "heavy_jaw_plate",
    "髓鞘": "myelin",
    "成对鼻孔": "nostrils",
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
    "多排替换齿": "multi_teeth"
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
        flags: entry.flags && typeof entry.flags === "object" ? { ...entry.flags } : {}
      };
    }
    return out;
  }

  // 供泥盆纪及后续所有新增/DLC章节直接读写通用进度，无需再改动公共存档代码
  function getChapterLedger(ledger, chapterId) {
    if (!ledger.chapters || typeof ledger.chapters !== "object") ledger.chapters = {};
    if (!ledger.chapters[chapterId]) {
      ledger.chapters[chapterId] = { attempts: 0, cleared: false, branch: null, choices: [], notes: [], flags: {} };
    }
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
      d: Array.isArray(ledger.cambrian_turbidity_deaths) ? ledger.cambrian_turbidity_deaths.filter(x => ["A", "B", "D"].includes(x)) : [],
      oa: Number(ledger.ordovician_attempts) || 0,
      oc: Boolean(ledger.ordovician_cleared) ? 1 : 0,
      om: Boolean(ledger.ordovician_no_armor_mock) ? 1 : 0,
      of: Boolean(ledger.ordovician_cameroceras_survived_fail) ? 1 : 0,
      od: Array.isArray(ledger.ordovician_raid_deaths) ? ledger.ordovician_raid_deaths.filter(x => ["A", "C", "D"].includes(x)) : [],
      sa: Number(ledger.silurian_attempts) || 0,
      sc: Boolean(ledger.silurian_cleared) ? 1 : 0,
      sd: Array.isArray(ledger.silurian_reincarnation_deaths) ? ledger.silurian_reincarnation_deaths.filter(x => ["A", "B", "D"].includes(x)) : [],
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
      cambrian_turbidity_deaths: Array.isArray(obj.d) ? [...new Set(obj.d.filter(x => ["A", "B", "D"].includes(x)))] : [],
      ordovician_attempts: Math.max(0, Number(obj.oa) || 0),
      ordovician_cleared: Boolean(obj.oc),
      ordovician_no_armor_mock: Boolean(obj.om),
      ordovician_cameroceras_survived_fail: Boolean(obj.of),
      ordovician_raid_deaths: Array.isArray(obj.od) ? [...new Set(obj.od.filter(x => ["A", "C", "D"].includes(x)))] : [],
      silurian_attempts: Math.max(0, Number(obj.sa) || 0),
      silurian_cleared: Boolean(obj.sc),
      silurian_reincarnation_deaths: Array.isArray(obj.sd) ? [...new Set(obj.sd.filter(x => ["A", "B", "D"].includes(x)))] : [],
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
  const TRAIT_ICONS = {
    "脊索": NOTOCHORD_ICON,
    "原始脊椎": SPINE_ICON,
    "骨质甲胄": ARMOR_ICON,
    "侧线": LATERAL_LINE_ICON,
    "初生颌": JAW_ICON,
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
    "多排替换齿": TEETH_ICON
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

  function warmArt(url) {
    if (!url || global.navigator?.connection?.saveData || typeof decodeImageUrl !== "function") return;
    return decodeImageUrl(url, "low");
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
        <img class="sc-scene-art" src="${imgUrl}" alt="" decoding="async">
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
    buildSceneHtml
  };
})(window);
