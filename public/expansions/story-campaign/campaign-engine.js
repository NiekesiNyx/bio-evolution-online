// ============================================================================
// 《竞生岛》单机剧情战役独立引擎（扩展包核心）
// 路径：public/expansions/story-campaign/campaign-engine.js
// 设计原则：零修改原始游戏逻辑 JS，运行时优雅挂载，支持随时作为 DLC 启停
// ============================================================================

(function (global) {
  "use strict";

  const LEDGER_KEY = "jingshengdao_campaign_ledger_v1";
  const AI_HERBIVORE_MS = 1050;
  const AI_CARNIVORE_MS = 1150;
  const AI_PARASITE_RESULT_MS = 1100;
  const ORD_LATERAL_LINE_CHANCE = 0.25;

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
          silurian_attempts: Math.max(0, Math.floor(Number(saved.silurian_attempts) || 0)),
          silurian_reincarnation_deaths: Array.isArray(saved.silurian_reincarnation_deaths) ? saved.silurian_reincarnation_deaths : [],
          silurian_unused_ambush_mock: Boolean(saved.silurian_unused_ambush_mock),
          silurian_death_keys: Array.isArray(saved.silurian_death_keys) ? saved.silurian_death_keys : [],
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
      silurian_attempts: 0,
      silurian_cleared: false,
      silurian_reincarnation_deaths: [],
      silurian_unused_ambush_mock: false,
      silurian_death_keys: [],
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
      sa: Number(ledger.silurian_attempts) || 0,
      sc: Boolean(ledger.silurian_cleared) ? 1 : 0,
      sd: Array.isArray(ledger.silurian_reincarnation_deaths) ? ledger.silurian_reincarnation_deaths.filter(x => ["A", "B", "D"].includes(x)) : [],
      su: Boolean(ledger.silurian_unused_ambush_mock) ? 1 : 0,
      sdk: Array.isArray(ledger.silurian_death_keys) ? ledger.silurian_death_keys.slice(0, 12) : [],
      u: Array.isArray(ledger.unlocked_traits) ? ledger.unlocked_traits.slice(0, 25) : []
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
      silurian_attempts: Math.max(0, Number(obj.sa) || 0),
      silurian_cleared: Boolean(obj.sc),
      silurian_reincarnation_deaths: Array.isArray(obj.sd) ? [...new Set(obj.sd.filter(x => ["A", "B", "D"].includes(x)))] : [],
      silurian_unused_ambush_mock: Boolean(obj.su),
      silurian_death_keys: Array.isArray(obj.sdk) ? [...new Set(obj.sdk.map(String).slice(0, 12))] : [],
      unlocked_traits: Array.isArray(obj.u) ? [...new Set(obj.u.map(String).slice(0, 25))] : []
    };
  }

  function copyRunState(state) {
    return {
      ...state,
      carnReproPending: { ...state.carnReproPending },
      playerActedTypes: new Set(state.playerActedTypes)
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
  const silurian = global.SILURIAN_LEVEL_3;
  const { art } = cambrian;
  const ordArt = ordovician ? ordovician.art : {};
  const silArt = silurian ? silurian.art : {};
  const sceneArt = {
    birth: art.birth,
    predators: art.predators,
    ambush: art.predators,
    turbidity: art.turbidity,
    fossil: art.fossil,
    ord_prologue: ordArt.prologue || art.birth,
    ord_birth: ordArt.birth || art.birth,
    ord_radiation: ordArt.radiation || art.habitat,
    ord_raid: ordArt.raid || art.predators,
    ord_iceage: ordArt.iceage || art.turbidity,
    ord_fossil: ordArt.fossil || art.fossil,
    sil_xiushan: silArt.xiushan || art.birth,
    sil_paradise: silArt.paradise || art.habitat,
    sil_hunt: silArt.hunt || art.predators,
    sil_fossil: silArt.fossil || art.fossil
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
    "颌齿（齿旋）": TEETH_ICON,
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
  const CHAPTERS = [
    {
      id: "cambrian", level: cambrian,
      start: campaign => campaign.startCambrian(),
      readArchive: ledger => {
        const allChoices = cambrian.copy.r4Choices
          .filter(choice => choice.outcome === "death")
          .map(choice => ({
            ...choice,
            unlocked: ledger.cambrian_turbidity_deaths.includes(choice.key)
          }));
        const collected = allChoices.filter(c => c.unlocked);
        return {
          attempts: ledger.cambrian_attempts,
          cleared: ledger.cambrian_cleared,
          allChoices,
          collected,
          totalChoices: allChoices.length,
          choiceTitle: "海底浊流 · 错误选项图鉴",
          choiceCountLabel: "已解锁错误选项",
          notesTitle: "寒武纪隐藏彩蛋",
          notes: [
            {
              title: "初生小鱼不怕虾",
              unlocked: Boolean(ledger.cambrian_fell_for_competition_trap),
              text: "顶着不到 3 厘米的身板开局硬刚邻居，结果被奇虾一巴掌送上化石展柜。"
            },
            {
              title: "上门送餐服务",
              unlocked: Boolean(ledger.cambrian_predator_symbiosis_death),
              text: "试图与奇虾或全齿虫谈兼性互利共生，成功把自己送进了对方胃里。"
            }
          ],
          traitHint: "通关后收藏原始脊椎。",
          traits: ledger.unlocked_traits.filter(trait => trait === "原始脊椎")
        };
      }
    },
    ...(ordovician ? [{
      id: "ordovician", level: ordovician,
      start: campaign => campaign.startOrdovician(),
      readArchive: ledger => {
        const allChoices = ordovician.copy.r4Choices
          .filter(choice => choice.outcome === "death")
          .map(choice => ({
            ...choice,
            unlocked: ledger.ordovician_raid_deaths.includes(choice.key)
          }));
        const collected = allChoices.filter(c => c.unlocked);
        return {
          attempts: ledger.ordovician_attempts,
          cleared: ledger.ordovician_cleared,
          allChoices,
          collected,
          totalChoices: allChoices.length,
          choiceTitle: "礁盘危机 · 错误选项图鉴",
          choiceCountLabel: "已解锁错误选项",
          notesTitle: "奥陶纪隐藏彩蛋",
          notes: [
            {
              title: "铠甲白长了",
              unlocked: Boolean(ledger.ordovician_no_armor_mock),
              text: "第 2 回合房角石扑到脑门上了都没点防御，白白浪费了辛苦进化出的骨质甲胄。"
            },
            {
              title: "帮霸主渡过难关",
              unlocked: Boolean(ledger.ordovician_cameroceras_survived_fail),
              text: `撑满 ${ordovician.maxRounds} 回合却没切断房角石的食物链，眼睁睁看着旧霸主活过了大冰期。`
            }
          ],
          traitHint: "通关后收藏骨质甲胄、侧线与初生颌。",
          traits: ledger.unlocked_traits.filter(trait => trait === "骨质甲胄" || trait === "侧线" || trait === "初生颌")
        };
      }
    }] : []),
    ...(silurian ? [{
      id: "silurian", level: silurian,
      start: campaign => campaign.startSilurian(),
      readArchive: ledger => {
        const allChoices = silurian.reincarnation.choices
          .filter(choice => choice.outcome === "death")
          .map(choice => ({
            ...choice,
            unlocked: ledger.silurian_reincarnation_deaths.includes(choice.key)
          }));
        const collected = allChoices.filter(c => c.unlocked);
        return {
          attempts: ledger.silurian_attempts,
          cleared: ledger.silurian_cleared,
          allChoices,
          collected,
          totalChoices: allChoices.length,
          choiceTitle: "志留纪投胎 · 错误选项图鉴",
          choiceCountLabel: "已解锁错误选项",
          notesTitle: "志留纪死法与结局图鉴",
          notes: [
            {
              title: "远视主义进化路线",
              unlocked: (ledger.silurian_death_keys || []).includes("wrongLung"),
              text: "提前几千万年点出【原始肺】占用鱼鳔位置，困死在志留纪水底。"
            },
            {
              title: "高速巡航却难熬饥荒",
              unlocked: (ledger.silurian_death_keys || []).includes("wrongCartilage"),
              text: "选择【全身软骨化】失去静水悬停，无法潜行伏击最终耗尽生机。"
            },
            {
              title: "脑子够用，就是手慢半拍",
              unlocked: (ledger.silurian_death_keys || []).includes("wrongElectro"),
              text: "点了【电感受器】与【强化脑叶】却错失【髓鞘】，算得再准也因神经传导慢半拍无缘潜行伏击。"
            },
            {
              title: "路径依赖的代价",
              unlocked: (ledger.silurian_death_keys || []).includes("keptArmor"),
              text: "舍不得脱下旧甲或错失前置特征，被红皇后甩出了赛道。"
            },
            {
              title: "寻衅滋事犯",
              unlocked: (ledger.silurian_death_keys || []).includes("enragedBossDeath"),
              text: "前 10 回合未加固骨甲却三次主动挑衅海洋霸主，被彻底激怒的对手连续反击拍成化石。"
            },
            {
              title: "神技在手，到死不用",
              unlocked: Boolean(ledger.silurian_unused_ambush_mock) || (ledger.silurian_death_keys || []).includes("unusedAmbushMock"),
              text: "好不容易觉醒了潜行伏击，却硬是到死一次都没点过。"
            },
            {
              title: "K策略掠食者的饥荒",
              unlocked: (ledger.silurian_death_keys || []).includes("starvation"),
              text: "连续未成功捕食，在漫长的 4 回合繁殖冷却中于饥饿里消亡。"
            },
            {
              title: "平庸地活着",
              unlocked: (ledger.silurian_death_keys || []).includes("timeout"),
              text: "熬满 22 回合却未能同时淘汰食肉竞争对手并击穿 2 种超级食草动物。"
            }
          ],
          traitHint: "通关后收藏硬骨鱼核心蓝图（颌齿、髓鞘、灵活偶鳍、鱼鳔等）。",
          traits: ledger.unlocked_traits.filter(trait => ["颌齿（齿旋）", "髓鞘", "灵活偶鳍", "鱼鳔", "三对半规管", "颈关节雏形"].includes(trait))
        };
      }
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

  function buildCamerocerasSubHtml() {
    const subUrl = (ordArt && ordArt.camerocerasSub) || "/expansions/story-campaign/scene-ord-cameroceras-sub.webp?v=6";
    return `
      <div class="sc-sub-plate-stage">
        <div class="sc-sub-plate-float">
          <img class="sc-sub-plate-img" src="${subUrl}" alt="房角石气室潜艇解剖剖面图" decoding="async">
          <span class="sc-sub-chamber-glint" aria-hidden="true"></span>
        </div>
        <div class="sc-sub-plate-legend">
          <span>金色气室 · 充气上浮</span>
          <span>深蓝水室 · 注水下潜</span>
          <span>中央体管 · 精准调压</span>
        </div>
      </div>`;
  }

  function buildSceneHtml(scene) {
    if (scene === "cameroceras_sub") {
      return `<div class="sc-cinema-canvas-wrap sc-scene-notochord_unlock" aria-hidden="true">${buildCamerocerasSubHtml()}</div>`;
    }
    const fish = scene === "notochord_unlock" || scene === "victory"
      ? `<div class="sc-fish-swim">${buildFishArt(scene === "victory")}</div>`
      : "";
    const specimen = ["ord_birth", "ord_fossil", "fossil"].includes(scene) ? " sc-scene-specimen" : "";
    return `
      <div class="sc-cinema-canvas-wrap sc-scene-${scene}${specimen}" aria-hidden="true">
        <img class="sc-scene-art" src="${sceneArt[scene] || art.habitat}" alt="" decoding="async">
        ${fish}
      </div>`;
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
    awaitingNotochordClick: false,
    r4CheckpointGame: null,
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
      const snap = {
        code: "CAMPAIGN",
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
        connBadge.classList.remove("hidden");
        connBadge.textContent = "● 单机剧情";
        connBadge.className = "text-[11px] font-medium px-2 py-0.5 rounded-full bg-sky-950/90 text-sky-200 border border-sky-400/45";
      }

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

    // ========================================================================
    // 入口：启动寒武纪第一关
    // ========================================================================
    startCambrian(skipIntro = false) {
      if (global.Tutorial && global.Tutorial.isActive()) {
        global.Tutorial.exit(false);
      }
      if (typeof disconnectStream === "function") disconnectStream();
      this._clearTimers();
      this._ensureDomScaffold();
      this._registerPortraits();

      this.level = global.CAMBRIAN_LEVEL_1;
      this.active = true;
      document.body.classList.add("sc-campaign-active");
      document.body.classList.remove("sc-campaign-ordovician", "sc-iceage-active");
      if (typeof updatePortraitHint === "function") updatePortraitHint();
      global.Sound?.setBgmTrack("cambrian", { fromGesture: true });
      this.awaitingNotochordClick = false;
      this.pendingResolver = null;
      this.r4CheckpointGame = null;
      this.r9SymbiosisCheckpoint = null;
      this.ledger.cambrian_attempts = (this.ledger.cambrian_attempts || 0) + 1;
      saveLedger(this.ledger);

      this._resetRunState();
      this.game = this._buildFreshGame();
      document.getElementById("sc-turbidity-backdrop")?.classList.add("hidden");
      document.getElementById("sc-notochord-cta")?.classList.add("hidden");

      if (skipIntro) {
        this._beginMatch();
      } else {
        this._playIntroSlide(0);
      }
    },

    startOrdovician(skipIntro = false) {
      if (!global.ORDOVICIAN_LEVEL_2) return;
      if (global.Tutorial && global.Tutorial.isActive()) {
        global.Tutorial.exit(false);
      }
      if (typeof disconnectStream === "function") disconnectStream();
      this._clearTimers();
      this._ensureDomScaffold();
      this._registerPortraits();

      this.level = global.ORDOVICIAN_LEVEL_2;
      this.active = true;
      document.body.classList.add("sc-campaign-active", "sc-campaign-ordovician");
      document.body.classList.remove("sc-iceage-active");
      if (typeof updatePortraitHint === "function") updatePortraitHint();
      global.Sound?.setBgmTrack("ordovician", { fromGesture: true });
      if (ordArt.armorFx) warmArt(ordArt.armorFx);
      if (ordArt.lateralLineFx) warmArt(ordArt.lateralLineFx);
      this.awaitingNotochordClick = false;
      this.pendingResolver = null;
      this.r4CheckpointGame = null;
      this.r9SymbiosisCheckpoint = null;
      this.ledger.ordovician_attempts = (this.ledger.ordovician_attempts || 0) + 1;
      saveLedger(this.ledger);

      this._resetRunState();
      this.game = this._buildFreshGame();
      document.getElementById("sc-turbidity-backdrop")?.classList.add("hidden");
      document.getElementById("sc-notochord-cta")?.classList.add("hidden");

      if (skipIntro) {
        this._beginMatch();
      } else {
        this._playIntroSlide(0);
      }
    },

    restartLevel(skipIntro = true) {
      this._hideCardCallout();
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
        this.r4CheckpointGame = JSON.parse(JSON.stringify(this.game));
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
        // 第 2 回合的伏击按剧本结算，第 1 回合只显示奇虾的行动顺位。
        await this._sleep(2200);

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
        await this._sleep(resumeAtOmniSymbiosis ? 450 : AI_CARNIVORE_MS);

        // 第 9 回合特别桥段：若玩家此前未主动找掠食者共生，全齿虫会主动发来“兼性互利共生”鸿门宴邀请
        if (roundNum === 9 && carn.pid === 2 && !this.runState.r9SymbiosisResolved && me.alive) {
          this.r9SymbiosisCheckpoint = {
            game: JSON.parse(JSON.stringify(this.game)),
            runState: {
              ...this.runState,
              carnReproPending: { ...this.runState.carnReproPending },
              playerActedTypes: [...this.runState.playerActedTypes]
            }
          };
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
          await this._sleep(AI_CARNIVORE_MS);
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
        await this._sleep(AI_HERBIVORE_MS);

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
          await this._sleep(AI_HERBIVORE_MS);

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
        await this._sleep(AI_HERBIVORE_MS);
        trilo.hp = clampHp(trilo.hp + 1);
        this._markFed(trilo);
        this._addLog(`三叶虫 摄食 蓝细菌（血量 +1 → ${fmtHp(trilo.hp)}）`, "heal");
        this._emitPredation(4, 8, "摄食菌藻 +1", "heal");
        this._pushState(false);
        await this._sleep(AI_HERBIVORE_MS);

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
      const choiceKey = await this._showTurbidityFourChoice();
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
      this.awaitingNotochordClick = true;
      this._updateCampaignBar();
      this._decorateBoard();
      safeSound("heal");

      await this._waitForNotochordClick();
      if (!this.active) return false;

      this.awaitingNotochordClick = false;
      this.runState.notochordAwakened = true;
      document.getElementById("sc-notochord-cta")?.classList.add("hidden");

      // 播放脊索高速摆尾闪避动画
      await this._playNotochordDashFx();
      document.getElementById("sc-turbidity-backdrop")?.classList.add("hidden");
      this._addLog("你点亮【脊索】驱动肌节高速摆尾，成功冲出海底浊流，毫发无伤！此后面对潜行伏击时受到的伤害将降至 -2 血。", "heal");
      this._emitAction(me.pid, me.pid, "heal", "shield", "脊索高速闪避！", "migrate");
      this._pushState(false);

      await this._showNarrativeModal(this.level.copy.r4AfterDodge);
      return this.active;
    },

    _showTurbidityFourChoice() {
      return new Promise(resolve => {
        const intro = this.level.copy.r4TurbidityIntro;
        const choices = this.level.copy.r4Choices;
        const encounters = intro.encounters.map(({ species, result, body }) => `
          <li class="sc-turbidity-encounter">
            <div><strong>${escapeHtml(species)}</strong><span>${escapeHtml(result)}</span></div>
            <p>${escapeHtml(body)}</p>
          </li>
        `).join("");
        const btnsHtml = choices.map(c => `
          <button type="button" class="sc-choice-btn" data-sc-choice="${c.key}">
            <span class="sc-choice-key">${c.key}</span>
            <div>
              <div class="text-[#fff8e7] font-bold">${escapeHtml(c.label)}</div>
              <div class="text-[11px] text-slate-300/80 mt-0.5">${escapeHtml(c.sub)}</div>
            </div>
          </button>
        `).join("");

        this._showCinemaHtml(`
          <div class="sc-cinema-stage sc-cinema-choices">
            ${buildSceneHtml("turbidity")}
            <div class="sc-cinema-body">
              <div class="text-[11px] font-bold tracking-[0.14em] uppercase text-amber-300">${escapeHtml(intro.kicker)}</div>
              <h2 class="text-lg sm:text-xl font-bold text-[#fff3d6] font-serif-title mt-1">${escapeHtml(intro.title)}</h2>
              <p class="mt-1.5 text-xs sm:text-sm text-[#e6dec9] leading-relaxed whitespace-pre-line">${escapeHtml(intro.body)}</p>
              <ul class="sc-turbidity-encounters" aria-label="浊流中的物种遭遇">${encounters}</ul>
              <p class="mt-2.5 text-xs sm:text-sm text-[#fff3d6] leading-relaxed whitespace-pre-line">${escapeHtml(intro.choiceLead)}</p>
              <div class="mt-2.5 flex flex-col gap-2">${btnsHtml}</div>
            </div>
          </div>
        `);

        document.querySelectorAll("[data-sc-choice]").forEach(btn => {
          btn.addEventListener("click", () => {
            safeSound("click");
            const k = btn.dataset.scChoice;
            this._hideCinema();
            resolve(k);
          });
        });
      });
    },

    _waitForNotochordClick() {
      return new Promise(resolve => {
        this._notochordClickResolve = resolve;
        const info = this.level.copy.r4AwakenPrompt;
        const cta = document.getElementById("sc-notochord-cta");
        if (cta) {
          cta.innerHTML = `
            <div class="sc-notochord-plate" aria-hidden="true">
              <div class="sc-notochord-plate-fish">${buildFishArt(false)}</div>
              <span class="sc-notochord-plate-caption">Myllokunmingia · Notochord Axis</span>
            </div>
            <div class="text-[11px] font-bold tracking-[0.16em] uppercase text-[#d8b878]">${escapeHtml(info.kicker)}</div>
            <div class="text-base font-bold text-[#f7ebd0] font-serif-title mt-1">${escapeHtml(info.title)}</div>
            <p class="text-xs text-[#d6dfd9] mt-1.5 leading-relaxed whitespace-pre-line">${escapeHtml(info.body)}</p>
            <div class="mt-3 flex justify-center">
              <button type="button" id="sc-cta-notochord-btn" class="sc-trait-chip sc-trait-urgent sc-cta-specimen-btn px-5 py-2 text-xs sm:text-sm">
                ${NOTOCHORD_ICON}<span>${escapeHtml(info.btnLabel)}</span>
              </button>
            </div>
          `;
          cta.classList.remove("hidden");
          document.getElementById("sc-cta-notochord-btn").onclick = () => this._onTraitIconClicked();
        }
      });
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
      const hasRetry = canRetryR4 || canRetryR9;

      const retryBtn = canRetryR4
        ? `<button type="button" id="sc-fail-retry-r4" class="sc-lobby-btn-primary px-4 py-2 rounded-xl text-xs sm:text-sm font-bold">${this.isOrdovician() ? "回到危机前重试（第 4 回合）" : "回到浊流前重试（第 4 回合）"}</button>`
        : (canRetryR9
          ? `<button type="button" id="sc-fail-retry-r9" class="sc-lobby-btn-primary px-4 py-2 rounded-xl text-xs sm:text-sm font-bold">回到第 9 回合重新选择</button>`
          : "");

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

    // ========================================================================
    // 奥陶纪第二关：完整主状态机（骨质甲胄防御、0→10000 苔藓冰期、淘汰房角石）
    // ========================================================================
    async _runOrdovicianRound(roundNum, retryMode = false) {
      if (!this.active || !this.isOrdovician()) return;
      const me = this.game.players[this.level.playerPid];
      const cam = this.game.players[1];  // 房角石
      const eur = this.game.players[2];  // 五桨翼鲎
      const ort = this.game.players[3];  // 正形贝
      const cri = this.game.players[4];  // 海百合
      const moss = this.game.players[8]; // 原始苔藓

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
        this._healFacultativePair();
        this._pushState(false);
      }

      // 第 4 回合：礁盘突袭四选一 + 点亮【骨质甲胄】
      if (roundNum === 4) {
        if (!retryMode) {
          this.r4CheckpointGame = JSON.parse(JSON.stringify(this.game));
          this.r4CheckpointRunState = copyRunState(this.runState);
        }
        const survivedR4 = await this._runOrdovicianRound4Raid();
        if (!survivedR4 || !this.active) return;
      }

      // 第 8 回合：0 血原始苔藓暴涨 10000 血 + 晚奥陶世大冰期 + 藻类减产至 +0.5 + 房角石重创 -3
      if (roundNum === 8 && !this.runState.iceAgeActive) {
        const okIce = await this._runOrdovicianRound8IceAge();
        if (!okIce || !this.active) return;
      }

      // 顺位 1：寄生虫（钻孔海稚虫 pid:0）
      await this._runParasiteTurn();
      if (!this.active) return;

      // 顺位 2：食肉动物（房角石 pid:1、五桨翼鲎 pid:2）
      if (me.alive) {
        const resolved = await this._runOrdovicianCarnivoresTurn(roundNum);
        if (!resolved || !this.active) return;
      }
      if (!me.alive) {
        this._showFailureScreen(this.level.copy.deathReasons.freePlay, false);
        return;
      }
      if (this.runState.iceAgeActive && !cam.alive) {
        await this._handleCamerocerasExtinction();
        return;
      }

      // 顺位 3：食草邻居（正形贝 pid:3、海百合 pid:4）
      const aliveAfterHerbs = await this._runOrdovicianHerbNeighborsTurn(roundNum);
      if (!aliveAfterHerbs || !this.active) return;

      // 顺位 3（末位）：玩家萨卡班甲鱼（pid:5）
      await this._runOrdovicianPlayerTurn(roundNum);
      if (!this.active || !me.alive) return;

      // 回合末饥饿结算（所有食肉/食草连续 2 回合未成功捕食 -1 血）
      const aliveAfterStarve = await this._resolveStarvation(roundNum);
      if (!aliveAfterStarve || !this.active) return;

      // 检查房角石是否因饥饿灭绝！
      if (this.runState.iceAgeActive && !cam.alive) {
        await this._handleCamerocerasExtinction();
        return;
      }

      // 钻孔海稚虫仅寄生有壳无脊椎动物（正形贝/海百合），不会因高血量转换寄生萨卡班甲鱼

      // 第 3 回合末食物链提示
      if (roundNum === 3) {
        this._setHint(this.level.copy.r3FoodWebTip);
      }

      // 第 7 回合末：提前预警冰期降温与藻类减产（+0.5 血）
      if (roundNum === 7) {
        warmArt(ordArt.iceage);
        await this._sleep(1300);
        if (!this.active) return;
        await this._showNarrativeModal(this.level.copy.r7CoolingWarning);
        if (!this.active) return;
      }

      // 最后一回合结束仍未淘汰房角石 → 专属失败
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

    // ---------- 房角石血量归零灭绝演出 + 史实告知 + 胜利 ----------
    async _handleCamerocerasExtinction() {
      if (this.runState.ordCamerocerasExtinctShown) return;
      this.runState.ordCamerocerasExtinctShown = true;
      const cam = this.game.players[1];
      cam.hp = 0;
      cam.alive = false;
      cam.deathRound = this.game.roundNum;
      this._addLog("🏆 巨型房角石在冰海饥荒中彻底灭绝！", "heal");
      this._pushState(false);
      await this._sleep(1200);
      if (!this.active) return;
      await this._showNarrativeModal(this.level.copy.camerocerasExtinct);
      if (!this.active) return;
      await this._triggerOrdovicianVictory();
    },

    // ---------- 奥陶纪被动【防御】响应与结算（与原版规则一致：被食肉动物捕食时弹出；底层静默应用骨质甲胄概率） ----------
    async _resolveOrdovicianAttackOnPlayer(carn, baseDmg = 1, isR2MandatoryCheck = false) {
      const me = this.game.players[this.level.playerPid];
      this._breakFacultative(carn, me);

      // 【进化特征 · 侧线】：在捕食者发起捕食后、弹出防御前，按隐藏概率提前感知水流震动直接无伤逃脱（不向玩家披露概率；R2 强制防御检验跳过）
      if (!isR2MandatoryCheck && !this.runState.ordMissedR2Defense && Math.random() < ORD_LATERAL_LINE_CHANCE) {
        if (!this.runState.lateralLineTriggeredOnce) {
          this.runState.lateralLineTriggeredOnce = true;
          await this._playLateralLineFx(carn.name);
          if (!this.active) return false;
        }
        this._addLog(`🌊 【侧线】提前感知到 ${carn.name} 掀起的暗流震动！你在交锋前抢先逃脱，未受伤害，${carn.name} 捕食落空！`, "heal");
        this._emitAction(me.pid, me.pid, "buff", "shield", "🌊 侧线预警 · 无伤脱身！", null, null, "defend");
        this._pushState(false);
        await this._sleep(1250);
        return true;
      }

      // 与原版一致：遭到食肉动物捕食时弹出被动防御响应弹窗（不向玩家透露底层概率调整）
      let reaction = "none";
      if (!this.runState.ordMissedR2Defense) {
        reaction = await this._waitPrompt({
          pid: me.pid,
          kind: "modal",
          icon: "⚔️",
          title: `萨卡班甲鱼 遭到 ${carn.name}(${carn.species}) 捕食！`,
          desc: `当前血量：${fmtHp(me.hp)}（基础伤害 ${fmtHp(baseDmg)}）\n请选择你的被动响应：`,
          options: [
            { label: "🛡️ 防御 (25%免伤/50%-1/25%-2)", value: "defend", primary: true },
            ...(!isR2MandatoryCheck ? [{ label: "💥 绝地反击 (自身-2,对方血量不变)", value: "counter", danger: true }] : []),
            { label: "不操作 (承受基础伤害)", value: "none" }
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

      if (isR2MandatoryCheck && reaction === "defend") {
        this.runState.ordR2Defended = true;
      }

      // 规则 5.18 绝地反击：自身 -2 血，捕食者血量不变（捕食失败计入饥饿）
      if (reaction === "counter") {
        me.hp = clampHp(me.hp - 2);
        if (carn.pid === 1 && this.runState.iceAgeActive && !this.game.players[3].alive && !this.game.players[4].alive) {
          this.runState.ordCamerocerasRecoverThrough = this.game.roundNum + 2;
        }
        this._addLog(`💥 你(萨卡班甲鱼) 发动【绝地反击】对抗 ${carn.name}！你 -2 → ${fmtHp(me.hp)}，${carn.name} 未能回血！`, "dmg");
        this._emitAction(me.pid, carn.pid, "attack", "sword", "💥 绝地反击！", "desperate_counter");
        this._pushState(false);
        await this._sleep(1250);
        if (me.hp <= 0) {
          me.alive = false;
          me.deathRound = this.game.roundNum;
          this._loseFacultativePartner(me);
          this._pushState(false);
          this._showFailureScreen(this.level.copy.deathReasons.freePlay, false);
          return false;
        }
        return true;
      }

      let dmg = baseDmg;
      let blockedZero = false;
      const didDefend = reaction === "defend";

      if (didDefend) {
        // 静默使用骨质甲胄优化概率：25% 免伤 / 65% -1 血 / 10% -2 血
        const roll = Math.random();
        if (roll < 0.25) {
          dmg = 0;
          blockedZero = true;
        } else if (roll < 0.90) {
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
      const carnHeal = 1;
      carn.hp = clampHp(carn.hp + carnHeal);
      this._markFed(carn);
      const defLog = didDefend ? (dmg === 1 ? "（防御生效，承受 1 点伤害）" : "（防御失误，承受 2 点伤害）") : "";
      this._addLog(`${carn.name} 捕食 你(萨卡班甲鱼)，血量 -${fmtHp(dmg)} → ${fmtHp(me.hp)}${defLog}`, "dmg");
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
        await this._sleep(AI_CARNIVORE_MS);
        ort.hp = clampHp(ort.hp - 1);
        cam.hp = clampHp(cam.hp + 1);
        this._markFed(cam);
        this._addLog(`房角石 调整气室俯冲捕食 正形贝（正形贝 -1 → ${fmtHp(ort.hp)}），同时阴影已向你逼近。`, "dmg");
        this._emitPredation(1, 3, "捕食 -1");
        this._pushState(false);
        await this._sleep(AI_CARNIVORE_MS);

        this.game.activePid = 2;
        this.game.waitingForName = eur.name;
        this._pushState(false);
        await this._sleep(AI_CARNIVORE_MS);
        cri.hp = clampHp(cri.hp - 1);
        eur.hp = clampHp(eur.hp + 1);
        this._markFed(eur);
        this._addLog(`五桨翼鲎 巡猎捕食 海百合（海百合 -1 → ${fmtHp(cri.hp)}）`, "dmg");
        this._emitPredation(2, 4, "捕食 -1");
        this._pushState(false);
        await this._sleep(AI_CARNIVORE_MS);
        return true;
      }

      // R2：房角石迎面扑向玩家，弹出原版被动【防御】检验！若玩家放弃防御则重创 -3.5 血（不给重选）并被迅速淘汰嘲讽
      if (roundNum === 2) {
        this.game.activePid = 1;
        this.game.waitingForName = cam.name;
        this._pushState(false);
        await this._sleep(1450);
        const okCam = await this._resolveOrdovicianAttackOnPlayer(cam, 1, true);
        if (!okCam || !this.active) return false;

        this.game.activePid = 2;
        this.game.waitingForName = eur.name;
        this._pushState(false);
        await this._sleep(AI_CARNIVORE_MS);
        if ((this.runState.ordMissedR2Defense || this.runState.ordEarlyCompeted) && me.alive) {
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
          await this._sleep(AI_CARNIVORE_MS);
        }
        return true;
      }

      // 第 3 回合起：动态生态博弈
      for (const carn of [cam, eur]) {
        if (!carn.alive || !me.alive) continue;
        this.game.activePid = carn.pid;
        this.game.waitingForName = carn.name;
        this._pushState(false);
        await this._sleep(AI_CARNIVORE_MS);

        // 若玩家第 2 回合放弃防御，掠食者持续集火收割并触发嘲讽失败
        if (this.runState.ordMissedR2Defense) {
          const ok = await this._resolveOrdovicianAttackOnPlayer(carn, 2, false);
          if (!ok) return false;
          continue;
        }

        if (carn.pid === 1 && this.runState.ordCamerocerasRecoverThrough >= roundNum) {
          this._addLog("❄ 房角石被绝地反击逼退，在冰海中休整，错过本轮捕食。", "info");
          this._pushState(false);
          await this._sleep(AI_CARNIVORE_MS);
          continue;
        }

        const otherHerbs = [ort, cri].filter(h => h.alive);
        // 危机后，捕食者会追击因种间竞争暴露的邻居。
        const exposedHerbs = !this.runState.iceAgeActive && !this.runState.ordEarlyCompeted
          ? otherHerbs.filter(h => h.competedWith.includes(me.pid))
          : [];
        // 食物充足时可以休整；有暴露的猎物或断粮时则继续围猎。
        if (carn.pid === 2 && otherHerbs.length > 0 && !exposedHerbs.length && (carn.hp <= 2.5 || (roundNum >= 5 && roundNum <= 7 && Math.random() < 0.30)) && (carn.roundsSinceFed || 0) < 1) {
          this.runState.carnReproPending[carn.pid] = roundNum + 1;
          this._addLog(`${carn.name} 暂停巡猎，选择【繁殖】休整。`, "heal");
          this._emitAction(carn.pid, carn.pid, "heal", "cross", "繁殖", "reproduce");
          this._pushState(false);
          await this._sleep(AI_CARNIVORE_MS);
          continue;
        }

        const healthyHerbs = otherHerbs.filter(h => h.hp > 2.0);
        let target = me;

        if (exposedHerbs.length) {
          target = exposedHerbs.reduce((weakest, herb) => herb.hp < weakest.hp ? herb : weakest);
        } else if (carn.pid === 1) {
          if (this.runState.iceAgeActive && healthyHerbs.length > 0) {
            // 冰期优先捕食体力足够的邻居，避免仅靠冰期自然清空食物链。
            target = healthyHerbs.reduce((strongest, herb) => herb.hp > strongest.hp ? herb : strongest);
          } else if (!this.runState.iceAgeActive && !this.runState.ordEarlyCompeted && healthyHerbs.length > 0 && Math.random() < 0.75) {
            target = healthyHerbs[Math.floor(Math.random() * healthyHerbs.length)];
          }
        } else if (!this.runState.ordEarlyCompeted) {
          const pHitMe = me.hp >= 4.0 ? 0.36 : (me.hp >= 2.5 ? 0.22 : 0.10);
          if (healthyHerbs.length > 0 && Math.random() > pHitMe) {
            target = healthyHerbs[Math.floor(Math.random() * healthyHerbs.length)];
          } else if (otherHerbs.length > 0 && me.hp <= 2.0 && Math.random() < 0.80) {
            target = otherHerbs[Math.floor(Math.random() * otherHerbs.length)];
          }
        }

        if (target.isSelf) {
          const ok = await this._resolveOrdovicianAttackOnPlayer(carn, 1, false);
          if (!ok) return false;
        } else {
          // 所有食草动物（正形贝/海百合）同样可以发动【绝地反击】（自身 -2 血，捕食者未进食不回血）
          if (target.hp >= 3.5 && Math.random() < 0.20) {
            target.hp = clampHp(target.hp - 2);
            this._addLog(`💥 ${target.name} 发动【绝地反击】对抗 ${carn.name}！（${target.name} -2 → ${fmtHp(target.hp)}，${carn.name} 捕食失败未回血）`, "dmg");
            this._emitAction(target.pid, carn.pid, "attack", "sword", "💥 绝地反击！", "desperate_counter");
            this._checkNpcWithdraw(target);
          } else {
            const preyGain = 1;
            target.hp = clampHp(target.hp - 1);
            carn.hp = clampHp(carn.hp + preyGain);
            this._markFed(carn);
            this._addLog(`${carn.name} 捕食 ${target.name}（${target.name} -1 → ${fmtHp(target.hp)}，${carn.name} +${fmtHp(preyGain)} → ${fmtHp(carn.hp)}）`, "dmg");
            this._emitPredation(carn.pid, target.pid, "捕食 -1");
            this._checkNpcWithdraw(target);
          }
          this._pushState(false);
          await this._sleep(AI_CARNIVORE_MS);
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
        await this._sleep(AI_HERBIVORE_MS);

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
        await this._sleep(AI_HERBIVORE_MS);
      }
      return true;
    },

    // ---------- 奥陶纪第 4 回合：礁盘危机四选一（B 呆着不动让它咬一口 → 点亮【骨质甲胄】） ----------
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
      await this._sleep(1750);

      const choiceKey = await this._showOrdovicianFourChoice();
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

      // 选了 B（呆着不动让它咬一口）→ 点亮【骨质甲胄】等待玩家点击！
      this.awaitingNotochordClick = true;
      this._updateCampaignBar();
      this._decorateBoard();
      safeSound("heal");
      await this._waitForOrdovicianArmorClick();
      if (!this.active) return false;

      this.awaitingNotochordClick = false;
      document.getElementById("sc-notochord-cta")?.classList.add("hidden");
      await this._playArmorBlockFx();
      if (!this.active) return false;

      // 结算：玩家被房角石咬一口承受 -1 血；房角石硌牙松口，转头和五桨翼鲎重创正形贝与海百合（各 -2 血）
      me.hp = clampHp(me.hp - 1);
      for (const neighbor of [ort, cri]) {
        if (!neighbor.alive) continue;
        neighbor.hp = clampHp(neighbor.hp - 2.0);
        this._checkNpcWithdraw(neighbor);
      }
      this._addLog(`🛡 你点亮【骨质甲胄】硬扛房角石的啃咬（你 −1 → ${fmtHp(me.hp)}）！房角石硌得慌松口转向，正形贝与海百合双双受创（各 −2 血）！`, "heal");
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

    _showOrdovicianFourChoice() {
      return new Promise(resolve => {
        const intro = this.level.copy.r4RaidIntro;
        const choices = this.level.copy.r4Choices;
        const encounters = intro.encounters.map(({ species, result, body }) => `
          <li class="sc-turbidity-encounter">
            <div><strong>${escapeHtml(species)}</strong><span>${escapeHtml(result)}</span></div>
            <p>${escapeHtml(body)}</p>
          </li>
        `).join("");
        const btnsHtml = choices.map(c => `
          <button type="button" class="sc-choice-btn" data-sc-choice="${c.key}">
            <span class="sc-choice-key">${c.key}</span>
            <div>
              <div class="text-[#fff8e7] font-bold">${escapeHtml(c.label)}</div>
              <div class="text-[11px] text-slate-300/80 mt-0.5">${escapeHtml(c.sub)}</div>
            </div>
          </button>
        `).join("");

        this._showCinemaHtml(`
          <div class="sc-cinema-stage sc-cinema-choices">
            ${buildSceneHtml("ord_raid")}
            <div class="sc-cinema-body">
              <div class="text-[11px] font-bold tracking-[0.14em] uppercase text-amber-300">${escapeHtml(intro.kicker)}</div>
              <h2 class="text-lg sm:text-xl font-bold text-[#fff3d6] font-serif-title mt-1">${escapeHtml(intro.title)}</h2>
              <p class="mt-1.5 text-xs sm:text-sm text-[#e6dec9] leading-relaxed whitespace-pre-line">${escapeHtml(intro.body)}</p>
              <ul class="sc-turbidity-encounters" aria-label="危机现场">${encounters}</ul>
              <p class="mt-2.5 text-xs sm:text-sm text-[#fff3d6] leading-relaxed whitespace-pre-line">${escapeHtml(intro.choiceLead)}</p>
              <div class="mt-2.5 flex flex-col gap-2">${btnsHtml}</div>
            </div>
          </div>
        `);

        document.querySelectorAll("[data-sc-choice]").forEach(btn => {
          btn.addEventListener("click", () => {
            safeSound("click");
            const k = btn.dataset.scChoice;
            this._hideCinema();
            resolve(k);
          });
        });
      });
    },

    _waitForOrdovicianArmorClick() {
      return new Promise(resolve => {
        this._notochordClickResolve = resolve;
        const info = this.level.copy.r4AwakenPrompt;
        const cta = document.getElementById("sc-notochord-cta");
        if (cta) {
          cta.innerHTML = `
            <div class="sc-notochord-plate" aria-hidden="true">
              <div class="text-xs font-serif-title text-[#ecd29a] py-1">Sacabambaspis · Dermal Head Shield</div>
              <span class="sc-notochord-plate-caption">骨质头盾 · 抗压就绪</span>
            </div>
            <div class="text-[11px] font-bold tracking-[0.16em] uppercase text-[#d8b878]">${escapeHtml(info.kicker)}</div>
            <div class="text-base font-bold text-[#f7ebd0] font-serif-title mt-1">${escapeHtml(info.title)}</div>
            <p class="text-xs text-[#d6dfd9] mt-1.5 leading-relaxed whitespace-pre-line">${escapeHtml(info.body)}</p>
            <div class="mt-3 flex justify-center">
              <button type="button" id="sc-cta-notochord-btn" class="sc-trait-chip sc-trait-urgent sc-cta-specimen-btn px-5 py-2 text-xs sm:text-sm">
                ${ARMOR_ICON}<span>${escapeHtml(info.btnLabel)}</span>
              </button>
            </div>
          `;
          cta.classList.remove("hidden");
          document.getElementById("sc-cta-notochord-btn").onclick = () => this._onTraitIconClicked();
        }
      });
    },

    // ---------- 奥陶纪第 8 回合：0 血原始苔藓暴涨 10000 血 + 晚奥陶世大冰期 ----------
    async _runOrdovicianRound8IceAge() {
      const cam = this.game.players[1];
      const eur = this.game.players[2];
      const ort = this.game.players[3];
      const cri = this.game.players[4];
      const me = this.game.players[this.level.playerPid];
      const moss = this.game.players[8];

      this.runState.iceAgeActive = true;
      this.runState.mossLanded = true;
      moss.hp = 10000;
      moss.alive = true;
      document.body.classList.add("sc-iceage-active");
      await this._playIceAgeFx();
      if (!this.active) return false;

      this.game.currentEvent = "晚奥陶世大冰期";
      this.game.currentEventDesc = "原始苔藓暴涨至 10000；全员食草 −2 血；房角石 −4 血（享竞争释放 +1）；藻类减产至 +0.5 血";
      this._emitBanner("event", "大反转 · 晚奥陶世大冰期", "原始苔藓血量 0 ➔ 10000（占领陆地）", "全员食草 −2 · 房角石 −4（竞争释放 +1）· 藻类 +0.5");

      // 严格遵循规则 5.6：群体地质灾害先统一扣血、统计死亡，再统一结算竞争释放
      const ortWasAlive = ort && ort.alive;
      const criWasAlive = cri && cri.alive;
      const eurWasAlive = eur && eur.alive;

      if (me.alive) me.hp = clampHp(me.hp - 2.0);
      if (ortWasAlive) ort.hp = clampHp(ort.hp - 2.0);
      if (criWasAlive) cri.hp = clampHp(cri.hp - 2.0);
      if (cam.alive) cam.hp = clampHp(cam.hp - 4.0);
      if (eurWasAlive) {
        eur.hp = 0;
        eur.alive = false;
        eur.deathRound = 8;
        this._addLog("❄ 五桨翼鲎 受冰期海退影响退入深水避寒，退出本场海域。", "info");
      }

      this._addLog("🌱 惊天反转！原始苔藓早已悄悄登陆并占领大陆，血量暴涨至 10000！", "heal");
      this._addLog(`❄ 晚奥陶世大冰期降临！寒潮冲击全体食草动物（你 −2 → ${fmtHp(me.hp)}），房角石遭到一次性重创（−4 → ${fmtHp(cam.hp)}），藻类减产至 +0.5 血！`, "dmg");

      if (me.hp <= 0) {
        me.alive = false;
        me.deathRound = 8;
        this._loseFacultativePartner(me);
        this._pushState(false);
        await this._sleep(1100);
        if (!this.active) return false;
        this._showFailureScreen(this.level.copy.deathReasons.freePlay, false);
        return false;
      }

      // 统一结算群体灾变后的【竞争释放】
      for (const herb of [ort, cri]) {
        const wasAlive = herb === ort ? ortWasAlive : criWasAlive;
        if (wasAlive && herb.hp <= 0) {
          this._markNpcWithdraw(herb, "在晚奥陶世大冰期严寒冲击中退出浅海", false);
        }
      }
      if (eurWasAlive && cam.alive && cam.hp > 0) {
        cam.hp = clampHp(cam.hp + 1.0);
        this._addLog(`⚡ 五桨翼鲎撤离触发【竞争释放】，房角石独享浅海猎场（+1 → ${fmtHp(cam.hp)}）！`, "dmg");
        this._emitAction(cam.pid, cam.pid, "heal", "cross", "竞争释放 +1", "release");
      }

      if (me.hp <= 0) {
        me.alive = false;
        me.deathRound = 8;
        this._pushState(false);
        await this._sleep(1100);
        if (!this.active) return false;
        this._showFailureScreen(this.level.copy.deathReasons.freePlay, false);
        return false;
      }

      this._pushState(false);
      await this._sleep(1500);
      if (!this.active) return false;

      await this._showNarrativeModal(this.level.copy.r8IceAgeTwist);
      if (!this.active) return false;

      if (cam.hp <= 0) {
        await this._handleCamerocerasExtinction();
        return false;
      }
      return true;
    },

    // ---------- 奥陶纪玩家回合（开放【防御】受骨质甲胄强化 + 藻类冰期减产 + 原始苔藓不可选） ----------
    async _runOrdovicianPlayerTurn(roundNum) {
      const me = this.game.players[this.level.playerPid];
      if (!me.alive) return;

      this.game.activePid = me.pid;
      this.game.waitingForName = null;
      this.runState.playerActionsLeft = 3;
      this.runState.playerActedTypes = new Set();
      this.runState.ordDefending = false;

      if (roundNum === 1) {
        this._setHint(this.level.copy.r1Hint);
      } else if (roundNum === 2) {
        this._setHint(this.level.copy.r2Hint);
      } else if (this.runState.iceAgeActive) {
        this._setHint(`第 ${roundNum}/${this.level.maxRounds} 回合（大冰期）：善用【侧线】、【防御】与【绝地反击】耗死房角石！`);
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
            tip: "与正形贝或海百合掷骰比大小（平局各 -1；大者 -0.5，小者 -1.5）。淘汰竞争对手可切断房角石的食物来源！",
            color: "danger",
            needsTarget: true,
            validTargets: herbNeighbors,
            enabled: herbNeighbors.length > 0 && !this.runState.playerActedTypes.has("compete")
          },
          {
            type: "symbiosis_facultative",
            label: "兼性互利共生",
            tip: "向其他物种提议兼性互利共生（需对方同意）。",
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
          title: `第 ${roundNum} 回合 · 你的回合（萨卡班甲鱼）`,
          actionsLeft: this.runState.playerActionsLeft,
          options
        });
        if (!this.active) return;

        const actType = res && typeof res === "object" ? (res.actionType || res.type) : res;
        const targetId = res && typeof res === "object" && res.targetId != null ? Number(res.targetId) : null;

        if (actType === "end_turn") break;

        if (actType === "defend") {
          this.runState.ordDefending = true;
          if (roundNum === 2) this.runState.ordR2Defended = true;
          this.runState.playerActedTypes.add("defend");
          this.runState.playerActionsLeft -= 1;
          this._addLog("🛡 你(萨卡班甲鱼) 开启了【防御】，收拢身躯以骨质甲胄戒备！", "heal");
          this._emitAction(me.pid, me.pid, "buff", "shield", "骨甲防御就绪", null, null, "shell_block");
          this._pushState(false);
          await this._sleep(500);
        } else if (actType === "animal_prey") {
          const target = this.game.players[targetId] || this.game.players[6];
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
            // 严格执行《游戏规则（最高解释）》5.4 种间竞争与 5.8 互攻解除共生
            this._breakFacultative(me, target);
            if (!me.competedWith.includes(target.pid)) me.competedWith.push(target.pid);
            if (!target.competedWith.includes(me.pid)) target.competedWith.push(me.pid);
            if (roundNum <= 3) {
              this.runState.ordEarlyCompeted = true;
            }
            const myRoll = Math.floor(Math.random() * 6) + 1;
            const oppRoll = Math.floor(Math.random() * 6) + 1;
            if (myRoll === oppRoll) {
              me.hp = clampHp(me.hp - 1);
              target.hp = clampHp(target.hp - 1);
              this._addLog(`🎲 种间竞争平局（${myRoll} vs ${oppRoll}）：你与 ${target.name} 各 -1 血（你 → ${fmtHp(me.hp)}，${target.name} → ${fmtHp(target.hp)}）`, "dmg");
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
          if (!symTargets.includes(targetId)) continue;
          this.runState.playerActionsLeft -= 1;
          const target = this.game.players[targetId];
          if (target.role === "食草动物") {
            // 奥陶纪食草动物正常判定兼性互利共生（55% 概率同意）
            if (Math.random() < 0.55) {
              me.facultativePartnerId = target.pid;
              target.facultativePartnerId = me.pid;
              this._addLog(`🤝 【${target.name}】同意了你的【兼性互利共生】邀请！每回合开始双方各 +0.5 血。提示：若后期需要淘汰它以切断房角石粮道，向它发起【种间竞争】即可先解除共生（免受其退场时的 −2 血连坐）。`, "heal");
              this._emitAction(me.pid, target.pid, "symbiosis", "bond", "兼性互利共生达成！", null, null, "symbiosis_facultative");
              if (typeof showToast === "function") showToast(`已与 ${target.name} 达成兼性互利共生！`);
            } else {
              const refusal = `【${target.name}】权衡了浅海资源后，拒绝了你的兼性互利共生邀请。`;
              if (typeof showToast === "function") showToast(refusal);
              this._addLog(refusal, "info");
            }
          } else if (target.role === "食肉动物") {
            // 食肉动物直接拒绝，不触发寒武纪专属即死陷阱
            const refusal = `【${target.name}】冷冷扫了你一眼，拒绝了你的兼性互利共生邀请。`;
            if (typeof showToast === "function") showToast(refusal);
            this._addLog(refusal, "info");
          } else {
            // 植物拒绝
            const refusal = `【${target.name}】无法响应复杂的结盟信号，拒绝了你的兼性互利共生邀请。`;
            if (typeof showToast === "function") showToast(refusal);
            this._addLog(refusal, "info");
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
      for (const tr of ["骨质甲胄", "侧线", "初生颌"]) {
        if (!this.ledger.unlocked_traits.includes(tr)) {
          this.ledger.unlocked_traits.push(tr);
        }
      }
      saveLedger(this.ledger);
      this._refreshLobbyChapters();
      this._addLog("🏆 奥陶纪通关！解锁下一时代（志留纪）特征【初生颌】！", "heal");
      this._pushState(false);
      safeSound("win");

      const v = this.level.copy.victory;
      const deathNote = this.ledger.ordovician_raid_deaths.includes("D")
        ? "哪怕你曾试图用清澈的眼神感化掠食者，"
        : (this.ledger.ordovician_no_armor_mock
          ? "尽管你曾一度忘了举起自己辛苦进化出的铠甲，"
          : (this.ledger.ordovician_cameroceras_survived_fail ? "尽管你曾一度放任房角石吃饱过冬，" : ""));

      const renderPage = (showJaw) => {
        this._showCinemaHtml(`
          <div class="sc-cinema-stage sc-cinema-settlement">
            ${buildSceneHtml(showJaw ? "ord_birth" : "ord_iceage")}
            <div class="sc-cinema-body">
              <div class="text-[11px] font-bold tracking-[0.14em] uppercase text-amber-300">${escapeHtml(v.kicker)}</div>
              <h2 class="text-lg sm:text-xl font-bold text-[#fffbeb] font-serif-title mt-1">${escapeHtml(v.title)}</h2>
              ${showJaw ? `
              <div class="flex justify-center my-2.5">
                <div class="sc-trait-unlock-card">
                  <span class="sc-trait-upgrade-from">${ARMOR_ICON}${escapeHtml(v.upgradeFrom)}</span>
                  <span class="text-amber-300 font-black">➔</span>
                  <span class="sc-trait-upgrade-from text-base font-black text-amber-200">${JAW_ICON}${escapeHtml(v.upgradeTo)}</span>
                </div>
              </div>
              <p class="text-xs sm:text-sm text-[#e6f1ee] leading-relaxed">${escapeHtml(v.upgradeNote)}</p>
              <div class="mt-2.5 p-2.5 rounded-xl bg-emerald-950/50 border border-emerald-400/35">
                <div class="text-xs font-bold text-emerald-300">${escapeHtml(v.scienceTitle)}</div>
                <p class="text-xs text-[#d6ebe2] mt-1 leading-relaxed">${escapeHtml(v.scienceBody)}</p>
              </div>
              <div class="mt-2.5 p-2 rounded-lg bg-black/30 border border-amber-400/25 text-[11px] text-amber-100/90">
                📜 <strong>你的奥陶纪演化日志：</strong>历经 ${this.ledger.ordovician_attempts} 次自然选择试错，${deathNote}这条呆萌却倔强的萨卡班甲鱼终于熬走了房角石，带着【原始脊椎】、【骨质甲胄】与崭新的【初生颌】游向了志留纪的碧海。
              </div>
              <p class="mt-2.5 text-xs sm:text-sm text-[#f7e7c4] leading-relaxed">${escapeHtml(v.epilogue)}</p>
              ` : `
                <p class="mt-2.5 text-xs sm:text-sm text-[#e6f1ee] leading-relaxed">${escapeHtml(v.survivalLesson)}</p>
                <p class="mt-2.5 text-xs sm:text-sm text-[#f7e7c4] leading-relaxed">${escapeHtml(v.transition)}</p>
              `}
            </div>
            <div class="sc-cinema-footer flex items-center gap-2 flex-wrap">
              <span class="text-xs text-slate-400 mr-auto">第 ${showJaw ? 2 : 1} / 2 页</span>
              ${showJaw ? `
                <button type="button" id="sc-win-prev" class="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sky-100 text-xs font-semibold transition">上一页</button>
                <button type="button" id="sc-win-replay" class="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sky-100 text-xs font-semibold transition">重温奥陶纪</button>
                <button type="button" id="sc-win-exit" class="sc-lobby-btn-primary px-5 py-2 rounded-xl text-sm font-bold">保存特征并返回大厅</button>
              ` : `
                <button type="button" id="sc-win-next" class="sc-lobby-btn-primary px-5 py-2 rounded-xl text-sm font-bold">下一页</button>
              `}
            </div>
          </div>
        `);

        if (!showJaw) {
          document.getElementById("sc-win-next").onclick = () => {
            safeSound("heal");
            renderPage(true);
          };
          warmArt(ordArt.birth);
          return;
        }

        document.getElementById("sc-win-prev").onclick = () => {
          safeSound("click");
          renderPage(false);
        };
        document.getElementById("sc-win-replay").onclick = () => {
          safeSound("click");
          this._hideCinema();
          this.startOrdovician(false);
        };
        document.getElementById("sc-win-exit").onclick = () => {
          safeSound("click");
          this.exit();
        };
      };
      renderPage(false);
    },


    // ========================================================================
    // 志留纪第三关：非遮挡角色箭头引导框 + 场外种间竞争替补动画 + 完整状态机
    // ========================================================================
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

    startSilurian(skipIntro = false) {
      if (!global.SILURIAN_LEVEL_3) return;
      if (global.Tutorial && global.Tutorial.isActive()) {
        global.Tutorial.exit(false);
      }
      if (typeof disconnectStream === "function") disconnectStream();
      this._clearTimers();
      this._hideCardCallout();
      this._ensureDomScaffold();
      this._registerPortraits();

      this.level = global.SILURIAN_LEVEL_3;
      this.active = true;
      document.body.classList.add("sc-campaign-active", "sc-campaign-ordovician");
      document.body.classList.remove("sc-iceage-active");
      if (typeof updatePortraitHint === "function") updatePortraitHint();
      global.Sound?.setBgmTrack("silurian", { fromGesture: true });
      this.awaitingNotochordClick = false;
      this.pendingResolver = null;
      this.r4CheckpointGame = null;
      this.r9SymbiosisCheckpoint = null;
      this.ledger.silurian_attempts = (this.ledger.silurian_attempts || 0) + 1;
      saveLedger(this.ledger);

      this._resetRunState();
      this.runState.silWave1Pool = JSON.parse(JSON.stringify(this.level.replacementPools.herbivoreWave1));
      this.runState.silWave2Pool = JSON.parse(JSON.stringify(this.level.replacementPools.herbivoreWave2));
      this.runState.silCarnPool = JSON.parse(JSON.stringify(this.level.replacementPools.carnivoreWave1));
      this.runState.silRivalExhausted = false;
      this.runState.silAmbushW2Species = new Set();
      this.runState.silPreyFailShown = false;
      this.runState.silCompeteFailShown = false;
      this.runState.silEarlyCompeteCount = 0;
      this.runState.silBossEnraged = false;
      this.runState.silHasTeeth = false;
      this.runState.silHasSpine = false;
      this.runState.silHasThickArmor = false;
      this.runState.silHasMyelin = false;
      this.runState.silR10Done = false;
      this.runState.silAmbushUnlocked = false;
      this.runState.silEverUsedAmbush = false;
      this.runState.silWrongBuildReason = null;
      this.runState.silFirstAmbushShown = false;
      this.runState.silRivalWeakShown = false;
      this.runState.silLastAmbushRound = -99;
      this.runState.silAmbushArmed = null; // { targetId, activeRound }
      this.runState.silLastReproByPid = {};
      this.runState.silPendingReproByPid = {};
      this.runState.silParasiteCd = 0;

      this.game = this._buildFreshGame();
      this.game.players.forEach((p, i) => {
        p.wave = this.level.roster[i].wave || 0;
        p.callout = this.level.roster[i].callout || null;
      });
      document.getElementById("sc-turbidity-backdrop")?.classList.add("hidden");
      document.getElementById("sc-notochord-cta")?.classList.add("hidden");

      if (skipIntro) {
        this._beginMatch();
      } else {
        this._playSilurianPreIntro(0);
      }
    },

    _playSilurianPreIntro(idx) {
      const slides = this.level.preIntroSlides;
      if (idx >= slides.length) {
        this._runSilurianReincarnation();
        return;
      }
      const s = slides[idx];
      safeSound("click");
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
          </div>
          <div class="sc-cinema-footer flex items-center justify-between gap-2">
            <span class="text-[11px] text-slate-400">志留纪序幕 ${idx + 1} / ${slides.length}</span>
            <button type="button" id="sc-intro-next" class="sc-lobby-btn-primary px-5 py-2 rounded-xl text-sm font-bold">${escapeHtml(s.btnText)}</button>
          </div>
        </div>
      `);
      document.getElementById("sc-intro-skip").onclick = () => {
        safeSound("click");
        this._beginMatch();
      };
      document.getElementById("sc-intro-next").onclick = async () => {
        safeSound("click");
        if (idx === 0) {
          this._hideCinema();
          await this._playSilurianExtinctShock();
          if (!this.active) return;
        }
        this._playSilurianPreIntro(idx + 1);
      };
    },

    _runSilurianReincarnation() {
      const rc = this.level.reincarnation;
      safeSound("event");
      this._showCinemaHtml(`
        <div class="sc-cinema-stage">
          ${buildSceneHtml("sil_paradise")}
          <div class="sc-cinema-body">
            <div class="text-[11px] font-bold tracking-[0.14em] uppercase text-amber-300">${escapeHtml(rc.kicker)}</div>
            <h2 class="text-lg sm:text-xl font-bold text-[#fff5dd] font-serif-title mt-1">${escapeHtml(rc.title)}</h2>
            <p class="mt-2 text-xs sm:text-sm text-[#e6f0ed] leading-relaxed">${escapeHtml(rc.body)}</p>
            <div class="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
              ${rc.choices.map(c => `
                <button type="button" class="sc-milestone-option" data-reinc-key="${escapeHtml(c.key)}">
                  <div class="text-xs sm:text-sm font-bold text-amber-200">${escapeHtml(c.key)}. ${escapeHtml(c.label)}</div>
                  <div class="text-[11px] text-slate-300 mt-0.5">${escapeHtml(c.sub)}</div>
                </button>
              `).join("")}
            </div>
          </div>
        </div>
      `);
      document.querySelectorAll("[data-reinc-key]").forEach(btn => {
        btn.onclick = () => {
          const picked = rc.choices.find(c => c.key === btn.dataset.reincKey);
          if (!picked) return;
          if (picked.outcome === "correct") {
            safeSound("heal");
            this._playSilurianPostIntro(0);
          } else {
            if (!this.ledger.silurian_reincarnation_deaths.includes(picked.key)) {
              this.ledger.silurian_reincarnation_deaths.push(picked.key);
              saveLedger(this.ledger);
            }
            this._showFailureScreen({
              kicker: `投胎分支彩蛋 · 选项 ${picked.key}`,
              title: picked.deathTitle,
              body: picked.deathBody,
              scienceTitle: picked.scienceTitle,
              scienceBody: picked.scienceBody
            }, "reincarnation");
          }
        };
      });
    },

    _playSilurianPostIntro(idx) {
      const slides = this.level.postIntroSlides;
      if (idx >= slides.length) {
        this._beginMatch();
        return;
      }
      const s = slides[idx];
      safeSound("click");
      this._showCinemaHtml(`
        <div class="sc-cinema-stage">
          <div class="sc-cinema-header flex items-center justify-between gap-2">
            <span class="text-[11px] font-bold tracking-[0.14em] uppercase text-amber-300">${escapeHtml(s.kicker)}</span>
            <button type="button" id="sc-intro-skip" class="text-[11px] px-2.5 py-1 rounded-lg bg-white/8 hover:bg-white/15 text-slate-300 transition">直接开始</button>
          </div>
          ${buildSceneHtml(s.scene)}
          <div class="sc-cinema-body">
            <h2 class="text-lg sm:text-xl font-bold text-[#fbf4e4] font-serif-title">${escapeHtml(s.title)}</h2>
            <p class="mt-2.5 text-xs sm:text-sm text-[#e6f0ed] leading-relaxed whitespace-pre-line">${escapeHtml(s.body)}</p>
          </div>
          <div class="sc-cinema-footer flex items-center justify-between gap-2">
            <span class="text-[11px] text-slate-400">战前简报 ${idx + 1} / ${slides.length}</span>
            <button type="button" id="sc-intro-next" class="sc-lobby-btn-primary px-5 py-2 rounded-xl text-sm font-bold">${escapeHtml(s.btnText)}</button>
          </div>
        </div>
      `);
      document.getElementById("sc-intro-skip").onclick = () => {
        safeSound("click");
        this._beginMatch();
      };
      document.getElementById("sc-intro-next").onclick = () => {
        safeSound("click");
        this._playSilurianPostIntro(idx + 1);
      };
    },

    _silKillPlayer(target) {
      if (!target || !target.alive) return;
      target.alive = false;
      target.hp = 0;
      target.deathRound = this.game.roundNum;
      if (target.facultativePartnerId != null) {
        const partner = this.game.players[target.facultativePartnerId];
        target.facultativePartnerId = null;
        if (partner && partner.alive) {
          partner.facultativePartnerId = null;
          partner.hp = clampHp(partner.hp - 2);
          this._addLog(`💔 ${target.name} 出局，兼性互利共生伙伴 ${partner.name} 受到 -2 血冲击（→ ${fmtHp(partner.hp)}）！`, "danger");
          if (partner.hp <= 0) this._silKillPlayer(partner);
        }
      }
      for (const other of this.game.players) {
        if (other.alive && other.role === target.role && other.pid !== target.pid) {
          const hadCompete = (other.competedWith || []).includes(target.pid);
          const gain = hadCompete ? 2 : 1;
          other.hp = clampHp(other.hp + gain);
          this._addLog(`✨ 竞争释放：${target.name} 出局，同阵营 ${other.name} 血量 +${gain}（→ ${fmtHp(other.hp)}）！`, "heal");
        }
      }
    },

    _silPickReplacementSpec(p, roundNum) {
      if (p.role === "食草动物") {
        if (roundNum >= 10 && this.runState.silWave2Pool.length) return this.runState.silWave2Pool.shift();
        if (roundNum < 10 && this.runState.silWave1Pool.length) return this.runState.silWave1Pool.shift();
        if (this.runState.silWave2Pool.length) return this.runState.silWave2Pool.shift();
      } else if (p.role === "食肉动物" && !p.isSelf) {
        if (this.runState.silCarnPool.length) return this.runState.silCarnPool.shift();
      }
      return null;
    },

    async _silProcessReplacements(roundNum) {
      for (const p of this.game.players) {
        if (p.isSelf || p.role === "植物" || p.role === "寄生虫") continue;
        // 当非玩家动物灭绝，或生命降至危急线（≤ 1.5 血）且有更进化替补时，由场外新物种通过种间竞争击杀取代！
        const isCritical = p.alive && p.hp <= 1.5;
        const canReplace = (!p.alive || isCritical) && (
          (p.role === "食草动物" && ((roundNum < 10 && p.wave === 0 && this.runState.silWave1Pool.length) || (roundNum >= 10 && p.wave < 2 && this.runState.silWave2Pool.length) || (!p.alive && (this.runState.silWave1Pool.length || this.runState.silWave2Pool.length)))) ||
          (p.role === "食肉动物" && p.wave === 0 && this.runState.silCarnPool.length)
        );
        if (!canReplace) continue;

        const nextSpec = this._silPickReplacementSpec(p, roundNum);
        if (!nextSpec) continue;

        if (p.alive) {
          // 场外新物种滑出卡牌，播放种间竞争击杀动画！
          this._addLog(`⚔ 生态演替：${p.name} 生命降至 ${fmtHp(p.hp)} 血，场外更进化的 ${nextSpec.name} 发起种间竞争将其击败取代！`, "round");
          this._pushState(false);
          await this._playOffboardReplacementAnimation(p, nextSpec);
          if (!this.active) return;
          this._silKillPlayer(p);
          this._pushState(false);
          await this._sleep(500);
        } else {
          this._addLog(`🌊 生态位替补：新物种 ${nextSpec.name} 接管了 ${p.name} 留下的空位！`, "round");
          await this._sleep(500);
        }

        // 正式替换入场
        p.name = nextSpec.name;
        p.species = nextSpec.species;
        p.emoji = nextSpec.emoji;
        p.talent = nextSpec.talent;
        p.taxonomicGroup = nextSpec.taxonomicGroup;
        p.hp = nextSpec.hp;
        p.alive = true;
        p.deathRound = null;
        p.wave = nextSpec.wave;
        p.attributes = [...nextSpec.attributes];
        p.callout = nextSpec.callout;
        p.fedThisRound = false;
        p.roundsSinceFed = 0;
        p.competedWith = [];
        p.facultativePartnerId = null;
        this.runState.silLastReproByPid[p.pid] = -99;
        this.runState.silPendingReproByPid[p.pid] = -1;

        this._pushState(false);
        await this._sleep(400);
        await this._showCardCalloutQueue([{
          pid: p.pid,
          name: p.name,
          emoji: p.emoji,
          badge: p.callout?.badge || "新替补登场",
          traits: p.callout?.traits || [],
          desc: p.callout?.desc || p.talent
        }]);
        if (!this.active) return;
      }

      if (!this.game.players[1].alive && this.runState.silCarnPool.length === 0) {
        this.runState.silRivalExhausted = true;
      }
    },

    async _runSilurianRound(roundNum) {
      if (!this.active) return;
      this.game.roundNum = roundNum;
      for (const p of this.game.players) p.fedThisRound = false;

      if (roundNum > 1) {
        this._addLog(`=== 第 ${roundNum} / ${this.level.maxRounds} 回合 ===`, "round");
      }

      // 1. 回合初：生态位替补 + 繁殖结算
      await this._silProcessReplacements(roundNum);
      if (!this.active) return;

      for (const p of this.game.players) {
        if (p.alive && this.runState.silPendingReproByPid[p.pid] === roundNum) {
          p.hp = clampHp(p.hp + 2);
          this.runState.silPendingReproByPid[p.pid] = -1;
          this._addLog(`🐣 ${p.name} 繁殖完成，血量 +2（→ ${fmtHp(p.hp)}）`, "heal");
        }
      }
      this._pushState(false);

      // R1 开局：非遮挡箭头文本框逐个介绍初始角色
      if (roundNum === 1) {
        await this._sleep(450);
        const introQueue = [0, 1, 2, 3, 4, 5, 6].map(pid => {
          const p = this.game.players[pid];
          return {
            pid: p.pid,
            name: p.name,
            emoji: p.emoji,
            badge: p.callout?.badge || p.role,
            traits: p.callout?.traits || [],
            desc: p.callout?.desc || p.talent
          };
        });
        await this._showCardCalloutQueue(introQueue);
        if (!this.active) return;
      }

      // 2. 第 1 顺位：角管虫（寄生虫）
      await this._runSilurianParasiteTurn(roundNum);
      if (!this.active || this._checkSilurianEnd()) return;

      // 3. 第 2 顺位：AI 食肉竞争者 → 玩家食肉
      await this._runSilurianRivalTurn(roundNum);
      if (!this.active || this._checkSilurianEnd()) return;

      await this._runSilurianPlayerTurn(roundNum);
      if (!this.active || this._checkSilurianEnd()) return;

      // 4. 第 3 顺位：食草动物（吃植物、2回合繁殖、建立兼性互利共生、种间竞争演替）
      await this._runSilurianHerbivoresTurn(roundNum);
      if (!this.active || this._checkSilurianEnd()) return;

      // 5. 回合末：严格遵守原版饥饿扣血规则（仅连续 2 回合未成功捕食才扣 1 血）
      for (const p of this.game.players.slice(1, 6)) {
        if (!p.alive) continue;
        if (!p.fedThisRound) {
          p.roundsSinceFed += 1;
          if (p.roundsSinceFed >= 2) {
            p.hp = clampHp(p.hp - 1);
            this._addLog(`⚠ ${p.name} 连续 ${p.roundsSinceFed} 回合未成功捕食，因饥饿 -1 血（→ ${fmtHp(p.hp)}）`, "danger");
            if (p.hp <= 0) this._silKillPlayer(p);
          }
        } else {
          p.roundsSinceFed = 0;
        }
      }
      this._pushState(false);
      await this._sleep(700);
      if (!this.active || this._checkSilurianEnd()) return;

      // 检查回合末是否有非玩家动物降至危急线（≤ 1.5 血）触发场外竞争取代
      await this._silProcessReplacements(roundNum);
      if (!this.active || this._checkSilurianEnd()) return;

      // 长吻麒麟鱼跌至残血时弹窗提醒收割
      const rival = this.game.players[1];
      if (roundNum >= 12 && rival.alive && rival.wave === 1 && rival.hp <= 3 && this.runState.silAmbushUnlocked && !this.runState.silRivalWeakShown) {
        this.runState.silRivalWeakShown = true;
        await this._showNarrativeModal(this.level.copy.rivalWeakModal);
        if (!this.active) return;
      }

      // 6. 特征演化里程碑（R4 末、R7 末、R10 末）
      if (roundNum === 4) {
        await this._runSilurianMilestoneR4();
        if (!this.active) return;
      } else if (roundNum === 7) {
        await this._runSilurianMilestoneR7();
        if (!this.active) return;
      } else if (roundNum === 10) {
        await this._runSilurianMilestoneR10();
        if (!this.active) return;
      }

      if (roundNum >= this.level.maxRounds) {
        this._triggerSilurianFailure(this.runState.silWrongBuildReason || "timeout");
        return;
      }

      this._runSilurianRound(roundNum + 1);
    },

    async _runSilurianParasiteTurn(roundNum) {
      const p = this.game.players[0];
      if (!p.alive) return;
      this.game.activePid = 0;
      if (this.runState.silParasiteCd > 0) this.runState.silParasiteCd -= 1;

      let host = p.finalHostId != null ? this.game.players[p.finalHostId] : null;
      if (!host || !host.alive || (this.runState.silParasiteCd === 0 && roundNum % 3 === 1)) {
        const cands = this.game.players.slice(1, 6).filter(a => a.alive && a.selfCleanImmuneRound !== roundNum);
        if (cands.length) {
          cands.sort((a, b) => b.hp - a.hp);
          p.finalHostId = cands[0].pid;
          host = cands[0];
          this.runState.silParasiteCd = 3;
          this._addLog(`🪱 角管虫执行宿主转换，盯上了高血量的 ${host.name}！`, "info");
        }
      }
      if (host && host.alive && host.selfCleanImmuneRound !== roundNum) {
        host.hp = clampHp(host.hp - 0.5);
        p.hp = clampHp(p.hp + 0.5);
        p.fedThisRound = true;
        this._emitPredation(0, host.pid, "寄生吸血 (-0.5)");
        this._addLog(`🪱 角管虫吸取 ${host.name} 生机 -0.5 血（→ ${fmtHp(host.hp)}）`, "danger");
        if (host.hp <= 0) this._silKillPlayer(host);
      } else {
        p.hp = clampHp(p.hp - 1);
        this._addLog(`🪱 角管虫本回合未能吸血，饥饿 -1 血（→ ${fmtHp(p.hp)}）`, "info");
        if (p.hp <= 0) this._silKillPlayer(p);
      }
      this._pushState(false);
      await this._sleep(AI_PARASITE_RESULT_MS);
    },

    async _runSilurianRivalTurn(roundNum) {
      const rival = this.game.players[1];
      const me = this.game.players[this.level.playerPid];
      if (!rival.alive) return;
      this.game.activePid = rival.pid;

      // R9 若初代翼肢鲎仍在场，场外长吻麒麟鱼通过种间竞争将其取代
      if (roundNum === 9 && rival.wave === 0 && this.runState.silCarnPool.length) {
        rival.hp = Math.min(rival.hp, 1.5);
        await this._silProcessReplacements(roundNum);
        return;
      }

      // 要求 7 & 8：若玩家前 3 回合未主动发起种间竞争，则在 R3 由翼肢鲎主动发起并确保玩家失败，弹窗解释
      if (roundNum === 3 && !this.runState.silCompeteFailShown && me.alive) {
        this.runState.silCompeteFailShown = true;
        rival.competedWith.push(me.pid);
        me.competedWith.push(rival.pid);
        rival.hp = clampHp(rival.hp - 0.5);
        me.hp = clampHp(me.hp - 1.5);
        this._emitCompetition(rival.pid, me.pid, "种间竞争 (6 vs 2)", 6, 2);
        this._addLog(`🎲 ${rival.name} 主动向你发起种间竞争（6 vs 2），你落败 -1.5 血（→ ${fmtHp(me.hp)}）！`, "danger");
        if (me.hp <= 0) this._silKillPlayer(me);
        this._pushState(false);
        await this._sleep(AI_CARNIVORE_MS);
        if (me.alive) {
          await this._showNarrativeModal(this.level.copy.firstCompeteFailModal);
        }
        return;
      }

      // 要求 17：严格遵守 K 策略（4回合繁殖）与常规捕食逻辑，绝不无故跳过捕食或额外扣血
      const lastRep = this.runState.silLastReproByPid[rival.pid] ?? -99;
      if (rival.hp <= 2.5 && (roundNum - lastRep >= 4) && rival.roundsSinceFed === 0) {
        this.runState.silLastReproByPid[rival.pid] = roundNum;
        this.runState.silPendingReproByPid[rival.pid] = roundNum + 1;
        this._addLog(`🐣 ${rival.name} 执行繁殖（K策略冷却 4 回合），下回合初 +2 血。`, "info");
        this._emitAction(rival.pid, rival.pid, "heal", "cross", "繁殖 (+2)", "reproduce");
        this._pushState(false);
        await this._sleep(AI_CARNIVORE_MS);
        return;
      }

      // 正常捕食一只存活食草动物
      const herbs = this.game.players.slice(3, 6).filter(h => h.alive);
      if (herbs.length) {
        herbs.sort((a, b) => (a.wave - b.wave) || (a.hp - b.hp));
        const tgt = herbs[0];
        if (tgt.wave === 0) {
          const def = Math.random() < 0.2;
          if (def && Math.random() < 0.25) {
            this._emitAction(rival.pid, tgt.pid, "buff", "shield", "防御免伤");
            this._addLog(`🛡️ ${tgt.name} 防御成功，弹开了 ${rival.name} 的捕食！`, "info");
          } else {
            tgt.hp = clampHp(tgt.hp - 1);
            rival.hp = clampHp(rival.hp + 1);
            rival.fedThisRound = true;
            this._emitPredation(rival.pid, tgt.pid, "捕食 (-1)");
            this._addLog(`${rival.emoji}${rival.name} 捕食了 ${tgt.name}（自身 +1 → ${fmtHp(rival.hp)}，猎物 → ${fmtHp(tgt.hp)}）`, "attack");
          }
        } else if (tgt.wave === 1) {
          const r = Math.random();
          if (r < 0.45) {
            this._emitAction(rival.pid, tgt.pid, "buff", "shield", "厚壳防御免伤");
            this._addLog(`🛡️ ${tgt.name} 凭硬壳防御成功免伤，${rival.name} 捕食失败！`, "info");
          } else {
            tgt.hp = clampHp(tgt.hp - 1);
            rival.hp = clampHp(rival.hp + 1);
            rival.fedThisRound = true;
            this._emitPredation(rival.pid, tgt.pid, "捕食 (-1)");
            this._addLog(`${rival.emoji}${rival.name} 咬穿了 ${tgt.name}（自身 +1 → ${fmtHp(rival.hp)}，猎物 → ${fmtHp(tgt.hp)}）`, "attack");
          }
        } else {
          // 要求 19 & 20：最后登场的超级食草动物高度倾向于防御且 80% 免伤
          if (Math.random() < 0.8) {
            this._emitAction(rival.pid, tgt.pid, "buff", "shield", "重盾防御免伤!");
            this._addLog(`🛡️ 超级食草动物 ${tgt.name} 发动防御并完全免伤，${rival.name} 正面扑空（捕食失败）！`, "info");
          } else {
            tgt.hp = clampHp(tgt.hp - 1);
            rival.hp = clampHp(rival.hp + 1);
            rival.fedThisRound = true;
            this._emitPredation(rival.pid, tgt.pid, "勉强擦伤");
            this._addLog(`${rival.name} 勉强擦伤了 ${tgt.name}（自身 +1 → ${fmtHp(rival.hp)}）`, "attack");
          }
        }
        if (tgt.hp <= 0) this._silKillPlayer(tgt);
      }

      // 若海洋霸主被前中期 3 次挑衅彻底激怒，或在 R11+ 面对未解锁潜行的玩家，顺手发起种间竞争反击
      const enragedAttack = this.runState.silBossEnraged && rival.alive && me.alive;
      const lateWrongAttack = roundNum >= 11 && rival.alive && rival.wave === 1 && me.alive && !this.runState.silAmbushUnlocked && rival.hp >= 3;
      if (enragedAttack || lateWrongAttack) {
        await this._sleep(600);
        let r1, r2;
        if (enragedAttack && !this.runState.silR10Done && !this.runState.silHasThickArmor) {
          // 激怒状态下，霸主在 R10 蜕变前占据绝对压制优势
          r1 = 4 + Math.floor(Math.random() * 3);
          r2 = 1 + Math.floor(Math.random() * 3);
        } else {
          r1 = 1 + Math.floor(Math.random() * 6);
          r2 = 1 + Math.floor(Math.random() * 6);
        }
        rival.competedWith.push(me.pid);
        me.competedWith.push(rival.pid);
        if (r1 === r2) {
          rival.hp = clampHp(rival.hp - 1); me.hp = clampHp(me.hp - 1);
        } else if (r1 > r2) {
          rival.hp = clampHp(rival.hp - 0.5); me.hp = clampHp(me.hp - 1.5);
        } else {
          rival.hp = clampHp(rival.hp - 1.5); me.hp = clampHp(me.hp - 0.5);
        }
        this._emitCompetition(rival.pid, me.pid, `${enragedAttack ? "震怒反击" : "种间竞争"} (${r1} vs ${r2})`, r1, r2);
        this._addLog(`🎲 ${enragedAttack ? "被激怒的 " : ""}${rival.name} 向你发起种间竞争（${r1} vs ${r2}），你 → ${fmtHp(me.hp)}，对手 → ${fmtHp(rival.hp)}`, "danger");
        if (me.hp <= 0) {
          if (enragedAttack && !this.runState.silWrongBuildReason) {
            this.runState.silWrongBuildReason = "enragedBossDeath";
          }
          this._silKillPlayer(me);
        }
        if (rival.hp <= 0) this._silKillPlayer(rival);
      }

      this._pushState(false);
      await this._sleep(AI_CARNIVORE_MS);
    },

    async _runSilurianPlayerTurn(roundNum) {
      const me = this.game.players[this.level.playerPid];
      if (!me.alive) return;
      this.game.activePid = me.pid;
      this.runState.playerActionsLeft = 3;
      this.runState.playerActedTypes = new Set();

      // 清理过期的潜行伏击蓄力
      if (this.runState.silAmbushArmed && this.runState.silAmbushArmed.activeRound < roundNum) {
        this.runState.silAmbushArmed = null;
      }
      const armedTarget = (this.runState.silAmbushArmed && this.runState.silAmbushArmed.activeRound === roundNum)
        ? this.game.players[this.runState.silAmbushArmed.targetId]
        : null;

      this._setHint(armedTarget && armedTarget.alive
        ? `潜行伏击已就绪！点击“捕食”并选中 ${armedTarget.name}，即可打出无视防御的致命一击！`
        : (roundNum === 1
          ? this.level.copy.r1Hint
          : `第 ${roundNum}/${this.level.maxRounds} 回合 · K策略繁殖冷却 4 回合${this.runState.silAmbushUnlocked ? " · 可使用潜行伏击" : ""}`));

      // K策略繁殖：每 4 回合冷却一次
      const lastRep = this.runState.silLastReproByPid[me.pid] ?? -99;
      const canRepro = (roundNum - lastRep >= 4);
      if (canRepro) {
        const openVal = await this._waitPrompt({
          pid: me.pid,
          kind: "opening",
          title: `第 ${roundNum} 回合 · ${me.name}（K策略开局抉择）`,
          options: [
            { value: "reproduce", label: "繁殖 (+2血/下回合 · 冷却4回合)", color: "emerald", tip: "K策略掠食者每 4 回合才能繁殖一次；放弃本回合主动操作，下回合初血量 +2。" },
            { value: "skip", label: "进入主动操作", color: "default", tip: "进入本回合主动操作（捕食 / 潜行伏击 / 种间竞争 / 自我清洁）。" }
          ]
        });
        if (!this.active) return;
        if (openVal === "reproduce") {
          this.runState.silAmbushArmed = null;
          this.runState.silLastReproByPid[me.pid] = roundNum;
          this.runState.silPendingReproByPid[me.pid] = roundNum + 1;
          this._addLog(`🐣 你选择了繁殖（K策略冷却 4 回合），下回合初血量 +2。`, "heal");
          this._emitAction(me.pid, me.pid, "heal", "cross", "繁殖 (下回合+2)", "reproduce");
          this.game.myPrompt = null;
          this._pushState(false);
          await this._sleep(800);
          return;
        }
      }

      while (this.active && me.alive && this.runState.playerActionsLeft > 0) {
        const herbs = this.game.players.slice(3, 6).filter(h => h.alive).map(h => h.pid);
        const rival = this.game.players[1];
        const hasArmedNow = Boolean(this.runState.silAmbushArmed && this.runState.silAmbushArmed.activeRound === roundNum && this.game.players[this.runState.silAmbushArmed.targetId]?.alive);
        const armedName = hasArmedNow ? this.game.players[this.runState.silAmbushArmed.targetId].name : "";
        const canAmbush = this.runState.silAmbushUnlocked
          && (roundNum - this.runState.silLastAmbushRound >= 2)
          && !this.runState.playerActedTypes.has("animal_prey")
          && !this.runState.playerActedTypes.has("stealth_ambush")
          && herbs.length > 0;

        const options = [
          {
            type: "animal_prey",
            label: hasArmedNow ? `捕食 (伏击${armedName}就绪)` : "捕食",
            tip: hasArmedNow
              ? `选择已锁定的 ${armedName} 触发潜行伏击爆发（-3 伤、自身 +2 血、无视防御与绝地反击）！`
              : "指定一只食草动物发起捕食。",
            color: "emerald",
            needsTarget: true,
            validTargets: herbs,
            enabled: herbs.length > 0 && !this.runState.playerActedTypes.has("animal_prey") && !this.runState.playerActedTypes.has("stealth_ambush")
          },
          ...(this.runState.silAmbushUnlocked ? [{
            type: "stealth_ambush",
            label: "🥷 潜行伏击",
            tip: "放弃本回合捕食并锁定一只食草动物，下一回合亲自点击“捕食”选中该目标即可无视防御与绝地反击造成 3 伤、自身 +2 血（冷却 1 回合）。",
            color: "purple",
            needsTarget: true,
            validTargets: herbs,
            enabled: canAmbush
          }] : []),
          {
            type: "compete",
            label: "种间竞争",
            tip: "与另一位食肉动物掷骰比大小（平局各 -1；大者 -0.5，小者 -1.5）。淘汰对手触发竞争释放！",
            color: "danger",
            needsTarget: true,
            validTargets: rival.alive ? [rival.pid] : [],
            enabled: rival.alive && !this.runState.playerActedTypes.has("compete")
          },
          {
            type: "self_clean",
            label: "自我清洁",
            tip: "发动后下一回合角管虫无法吸取你的生机。",
            color: "default",
            needsTarget: false,
            enabled: !this.runState.playerActedTypes.has("self_clean")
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
          title: `第 ${roundNum} 回合 · 你的回合（${me.name}）`,
          actionsLeft: this.runState.playerActionsLeft,
          options
        });
        if (!this.active) return;

        const actType = res && typeof res === "object" ? (res.actionType || res.type) : res;
        const targetId = res && typeof res === "object" && res.targetId != null ? Number(res.targetId) : null;
        if (actType === "end_turn") break;

        if (actType === "stealth_ambush") {
          const tgt = this.game.players[targetId];
          if (tgt && tgt.alive) {
            this.runState.silEverUsedAmbush = true;
            this.runState.silAmbushArmed = { targetId: tgt.pid, activeRound: roundNum + 1 };
            this.runState.silLastAmbushRound = roundNum;
            this.runState.playerActedTypes.add("stealth_ambush");
            this.runState.playerActionsLeft -= 1;
            this._addLog(`🥷 你凭【鱼鳔】静默悬停在暗流中，锁定了 ${tgt.name}！下回合请亲自点击“捕食”触发潜行伏击。`, "info");
            this._emitAction(me.pid, tgt.pid, "buff", "shield", "潜行锁定");
            this._pushState(false);
            await this._sleep(550);
          }
        } else if (actType === "animal_prey") {
          const tgt = this.game.players[targetId];
          if (tgt && tgt.alive) {
            this.runState.playerActedTypes.add("animal_prey");
            this.runState.playerActionsLeft -= 1;

            // 要求 15：玩家手动点击捕食，若命中上一回合潜行锁定的目标，结算潜行伏击！
            const isAmbushHit = Boolean(this.runState.silAmbushArmed && this.runState.silAmbushArmed.activeRound === roundNum && this.runState.silAmbushArmed.targetId === tgt.pid);
            this.runState.silAmbushArmed = null;

            if (isAmbushHit) {
              tgt.hp = clampHp(tgt.hp - 3);
              me.hp = clampHp(me.hp + 2);
              me.fedThisRound = true;
              if (tgt.wave === 2) {
                this.runState.silAmbushW2Species.add(tgt.species);
              }
              this._emitPredation(me.pid, tgt.pid, "潜行伏击 (-3/+2)");
              this._addLog(`🥷 潜行伏击命中！你无视防御重创 ${tgt.name}（猎物 -3 → ${fmtHp(tgt.hp)}，你 +2 → ${fmtHp(me.hp)}）！`, "heal");
              if (tgt.hp <= 0) this._silKillPlayer(tgt);
              this._pushState(false);
              await this._sleep(750);
              if (!this.runState.silFirstAmbushShown && tgt.wave === 2) {
                this.runState.silFirstAmbushShown = true;
                await this._showNarrativeModal(this.level.copy.firstAmbushModal);
              }
            } else if (roundNum <= 3 && !this.runState.silPreyFailShown && (roundNum >= 2 || tgt.pid === 3)) {
              // R1-R3 确保玩家在 R4 选特征前体会一次捕食失败
              this.runState.silPreyFailShown = true;
              this._emitAction(me.pid, tgt.pid, "buff", "shield", "防御弹开 (捕食失败)");
              this._addLog(`🛡️ ${this.level.copy.r2PreyFailNote}`, "danger");
            } else if (tgt.wave === 0) {
              if (Math.random() < 0.2 && Math.random() < 0.25) {
                this._emitAction(me.pid, tgt.pid, "buff", "shield", "防御免伤");
                this._addLog(`🛡️ ${tgt.name} 发动防御躲过了你的扑咬（捕食失败）。`, "info");
              } else {
                tgt.hp = clampHp(tgt.hp - 1);
                me.hp = clampHp(me.hp + 1);
                me.fedThisRound = true;
                this._emitPredation(me.pid, tgt.pid, "捕食 (+1)");
                this._addLog(`🐟 你捕食了 ${tgt.name}（你 +1 → ${fmtHp(me.hp)}，猎物 → ${fmtHp(tgt.hp)}）`, "heal");
              }
            } else if (tgt.wave === 1) {
              // 第一代替补（始石燕/王冠虫/修水鱼）：高防御，有【颌齿（齿旋）】显著提高咬穿率
              const blockProb = this.runState.silHasTeeth ? 0.25 : 0.65;
              if (Math.random() < blockProb) {
                this._emitAction(me.pid, tgt.pid, "buff", "shield", "硬壳防御免伤");
                this._addLog(`🛡️ ${tgt.name} 凭借厚壳防御成功免伤，你的普通捕食扑空了！`, "danger");
              } else {
                tgt.hp = clampHp(tgt.hp - 1);
                me.hp = clampHp(me.hp + 1);
                me.fedThisRound = true;
                this._emitPredation(me.pid, tgt.pid, "破甲捕食 (+1)");
                this._addLog(`🦷 你成功咬穿 ${tgt.name}（你 +1 → ${fmtHp(me.hp)}，猎物 → ${fmtHp(tgt.hp)}）`, "heal");
              }
            } else {
              // 要求 19 & 20：最后登场的超级食草动物（中华盔甲鱼/志留纪翼蛤/冠海百合）
              // 强烈倾向防御且 80% 完全免伤（不送绝地反击！）
              if (Math.random() < 0.8) {
                this._emitAction(me.pid, tgt.pid, "buff", "shield", "重盾防御免伤!");
                this._addLog(`🛡️ 超级食草动物 ${tgt.name} 发动防御完全免伤！正面普通捕食极难奏效！`, "danger");
              } else {
                tgt.hp = clampHp(tgt.hp - 1);
                me.hp = clampHp(me.hp + 1);
                me.fedThisRound = true;
                this._emitPredation(me.pid, tgt.pid, "勉强擦伤 (+1)");
                this._addLog(`🐟 你勉强擦伤了 ${tgt.name}（你 +1 → ${fmtHp(me.hp)}，猎物 → ${fmtHp(tgt.hp)}），但并未触发潜行破防。`, "info");
              }
            }
            if (tgt.hp <= 0) this._silKillPlayer(tgt);
            this._pushState(false);
            await this._sleep(650);
          }
        } else if (actType === "compete") {
          const tgt = this.game.players[targetId];
          if (tgt && tgt.alive) {
            this.runState.playerActedTypes.add("compete");
            this.runState.playerActionsLeft -= 1;
            me.competedWith.push(tgt.pid);
            tgt.competedWith.push(me.pid);

            let r1, r2;
            const forceEarlyFail = roundNum <= 3 && !this.runState.silCompeteFailShown;
            if (forceEarlyFail) {
              r1 = 2;
              r2 = 6;
            } else if (!this.runState.silR10Done) {
              if (this.runState.silHasThickArmor) {
                r1 = 1 + Math.floor(Math.random() * 6);
                r2 = 1 + Math.floor(Math.random() * 6);
              } else {
                // 未点骨甲再加固时，前中期种间竞争大概率失败（隐藏概率）
                r1 = 1 + Math.floor(Math.random() * 3);
                r2 = 4 + Math.floor(Math.random() * 3);
              }
            } else if (this.runState.silAmbushUnlocked) {
              // 完成最终正确选择后，提高种间竞争胜率
              r1 = 3 + Math.floor(Math.random() * 4);
              r2 = 1 + Math.floor(Math.random() * 4);
            } else {
              r1 = 1 + Math.floor(Math.random() * 6);
              r2 = 1 + Math.floor(Math.random() * 6);
            }

            if (r1 === r2) {
              me.hp = clampHp(me.hp - 1); tgt.hp = clampHp(tgt.hp - 1);
            } else if (r1 > r2) {
              me.hp = clampHp(me.hp - 0.5); tgt.hp = clampHp(tgt.hp - 1.5);
            } else {
              me.hp = clampHp(me.hp - 1.5); tgt.hp = clampHp(tgt.hp - 0.5);
            }
            this._emitCompetition(me.pid, tgt.pid, `种间竞争 (${r1} vs ${r2})`, r1, r2);
            this._addLog(`🎲 你对 ${tgt.name} 发起种间竞争（${r1} vs ${r2}），你 → ${fmtHp(me.hp)}，对手 → ${fmtHp(tgt.hp)}`, r1 >= r2 ? "heal" : "danger");
            if (tgt.hp <= 0) this._silKillPlayer(tgt);
            if (me.hp <= 0) this._silKillPlayer(me);
            this._pushState(false);
            await this._sleep(750);

            if (roundNum <= 10) {
              this.runState.silEarlyCompeteCount = (this.runState.silEarlyCompeteCount || 0) + 1;
            }
            if (!me.alive && this.runState.silBossEnraged && !this.runState.silWrongBuildReason) {
              this.runState.silWrongBuildReason = "enragedBossDeath";
            }
            // 首次种间竞争失败弹窗
            if (forceEarlyFail && me.alive) {
              this.runState.silCompeteFailShown = true;
              await this._showNarrativeModal(this.level.copy.firstCompeteFailModal);
            }
            // 前 10 回合内第 3 次主动发动种间竞争且未选【骨甲再加固】：激怒海洋霸主！
            if (roundNum <= 10 && !this.runState.silHasThickArmor && !this.runState.silBossEnraged && this.runState.silEarlyCompeteCount >= 3 && me.alive) {
              this.runState.silBossEnraged = true;
              this._addLog("💢 你连续三次主动挑衅，彻底激怒了海洋霸主！对手接下来每回合都会积极反击！", "danger");
              await this._showNarrativeModal(this.level.copy.bossEnragedModal);
            }
          }
        } else if (actType === "self_clean") {
          me.selfCleanImmuneRound = roundNum + 1;
          this.runState.playerActedTypes.add("self_clean");
          this.runState.playerActionsLeft -= 1;
          this._addLog(`🫧 你执行了自我清洁，下回合角管虫无法吸取你的生机。`, "info");
          this._emitAction(me.pid, me.pid, "buff", "shield", "自我清洁");
          this._pushState(false);
          await this._sleep(450);
        }

        if (this._checkSilurianEnd()) return;
      }
      this.game.myPrompt = null;
      this._pushState(false);
    },

    async _runSilurianHerbivoresTurn(roundNum) {
      for (const h of this.game.players.slice(3, 6)) {
        if (!h.alive) continue;
        this.game.activePid = h.pid;
        const lastRep = this.runState.silLastReproByPid[h.pid] ?? -99;
        // 食草动物保持原版 2 回合繁殖一次
        if (h.hp <= 2.5 && (roundNum - lastRep >= 2)) {
          this.runState.silLastReproByPid[h.pid] = roundNum;
          this.runState.silPendingReproByPid[h.pid] = roundNum + 1;
          this._addLog(`🐣 ${h.name} 选择了繁殖（下回合 +2 血）`, "info");
          continue;
        }
        // 摄食植物 +1
        h.hp = clampHp(h.hp + 1);
        h.fedThisRound = true;

        // 要求 18：食草动物之间主动建立兼性互利共生（每回合 +0.5 血），带连线动画与日志！
        if (h.facultativePartnerId == null && (h.wave >= 1 || roundNum >= 8)) {
          const peer = this.game.players.slice(3, 6).find(x => x.alive && x.pid !== h.pid && x.facultativePartnerId == null && (x.wave >= 1 || roundNum >= 8));
          if (peer) {
            h.facultativePartnerId = peer.pid;
            peer.facultativePartnerId = h.pid;
            this._emitAction(h.pid, peer.pid, "heal", "cross", "建立兼性互利共生 (+0.5/回合)");
            this._addLog(`🤝 ${h.name} 与 ${peer.name} 正式建立兼性互利共生关系（每回合双方各 +0.5 血）！`, "heal");
            this._pushState(false);
            await this._sleep(650);
          }
        }
        if (h.facultativePartnerId != null) {
          h.hp = clampHp(h.hp + 0.5);
        }

        // 用种间竞争自然推动老旧食草降至危急线并触发场外替补
        if (roundNum >= 6 && h.wave === 1) {
          const old = this.game.players.slice(3, 6).find(x => x.alive && x.wave === 0);
          if (old) {
            h.competedWith.push(old.pid); old.competedWith.push(h.pid);
            h.hp = clampHp(h.hp - 0.5); old.hp = clampHp(old.hp - 1.5);
            this._emitCompetition(h.pid, old.pid, "种间竞争 (5 vs 2)", 5, 2);
            this._addLog(`🎲 ${h.name} 向初代食草 ${old.name} 发起种间竞争挤压生态位（${old.name} → ${fmtHp(old.hp)}）`, "info");
            if (old.hp <= 0) this._silKillPlayer(old);
            this._pushState(false);
            await this._sleep(600);
          }
        }
        if (roundNum >= 10 && h.wave === 2) {
          const old = this.game.players.slice(3, 6).find(x => x.alive && x.wave < 2);
          if (old) {
            h.competedWith.push(old.pid); old.competedWith.push(h.pid);
            h.hp = clampHp(h.hp - 0.5); old.hp = clampHp(old.hp - 1.5);
            this._emitCompetition(h.pid, old.pid, "种间竞争 (6 vs 2)", 6, 2);
            this._addLog(`🎲 ${h.name} 向旧代食草 ${old.name} 发起种间竞争（${old.name} → ${fmtHp(old.hp)}）`, "info");
            if (old.hp <= 0) this._silKillPlayer(old);
            this._pushState(false);
            await this._sleep(600);
          }
        }
      }

      // 若 R6 末 3 只初代食草全活，将最弱一只压入 1.5 血危急线，让场外始石燕通过种间竞争动画登场
      if (roundNum === 6 && this.game.players.slice(3, 6).every(h => h.alive && h.wave === 0) && this.runState.silWave1Pool.length) {
        const weakest = this.game.players.slice(3, 6).sort((a, b) => a.hp - b.hp)[0];
        weakest.hp = Math.min(weakest.hp, 1.5);
      }
      // 若 R10 末场上还没有最后登场的超级食草动物，将最弱旧食草压入 1.5 血触发场外中华盔甲鱼竞争取代
      if (roundNum === 10 && this.game.players.slice(3, 6).every(h => h.alive && h.wave < 2) && this.runState.silWave2Pool.length) {
        const weakest = this.game.players.slice(3, 6).sort((a, b) => a.hp - b.hp)[0];
        weakest.hp = Math.min(weakest.hp, 1.5);
      }

      this._pushState(false);
      await this._sleep(550);
    },

    _showSilurianOptionModal(cfg) {
      return new Promise(resolve => {
        safeSound("event");
        this._showCinemaHtml(`
          <div class="sc-cinema-stage">
            <div class="sc-cinema-body">
              <div class="text-[11px] font-bold tracking-[0.14em] uppercase text-amber-300">${escapeHtml(cfg.kicker)}</div>
              <h2 class="text-lg sm:text-xl font-bold text-[#fff5dd] font-serif-title mt-1">${escapeHtml(cfg.title)}</h2>
              <p class="mt-2 text-xs sm:text-sm text-[#e6f0ed] leading-relaxed whitespace-pre-line">${escapeHtml(cfg.body)}</p>
              <div class="mt-3 flex flex-col gap-2">
                ${cfg.options.map(o => `
                  <button type="button" class="sc-milestone-option" data-sil-opt="${escapeHtml(o.id)}">
                    <div class="flex items-center justify-between gap-2">
                      <span class="text-xs sm:text-sm font-bold text-amber-200">${escapeHtml(o.title)}</span>
                      <span class="text-[10px] px-2 py-0.5 rounded-full bg-sky-900/70 text-sky-200 border border-sky-400/35">${escapeHtml(o.badge)}</span>
                    </div>
                    <p class="text-[11px] sm:text-xs text-slate-300 mt-1 leading-relaxed">${escapeHtml(o.desc)}</p>
                  </button>
                `).join("")}
              </div>
            </div>
            ${cfg.backBtnText ? `
            <div class="sc-cinema-footer flex items-center justify-between gap-2">
              <button type="button" id="sc-sil-opt-back" class="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 text-xs sm:text-sm font-semibold transition">${escapeHtml(cfg.backBtnText)}</button>
              <span class="text-[11px] text-slate-400">可随时返回修改上一页舍弃的特征</span>
            </div>` : ""}
          </div>
        `);
        const backBtn = document.getElementById("sc-sil-opt-back");
        if (backBtn) {
          backBtn.onclick = () => {
            safeSound("click");
            this._hideCinema();
            resolve("__BACK__");
          };
        }
        document.querySelectorAll("[data-sil-opt]").forEach(btn => {
          btn.onclick = () => {
            safeSound("heal");
            this._hideCinema();
            resolve(btn.dataset.silOpt);
          };
        });
      });
    },

    async _runSilurianMilestoneR4() {
      const me = this.game.players[this.level.playerPid];
      const pick = await this._showSilurianOptionModal(this.level.milestones.r4Choice);
      if (pick === "teeth_spine") {
        this.runState.silHasTeeth = true;
        this.runState.silHasSpine = true;
        me.traits.push(
          { id: "teeth", name: "颌齿（齿旋）", desc: "志留纪最早的有颌类牙齿，显著强化对硬壳猎物的撕咬穿透力。" },
          { id: "fin_spine", name: "粗大前鳍棘", desc: "胸鳍前缘的粗大棘刺，辅助中期破甲但增加负重。" }
        );
        this._addLog("🦷 演化获得【颌齿（齿旋）】与【粗大前鳍棘】！", "heal");
      } else {
        this.runState.silHasThickArmor = true;
        me.traits.push(
          { id: "thick_armor", name: "骨甲再加固", desc: "进一步增厚头胸骨板，使你在面对重装对手的种间竞争中不落下风。" },
          { id: "heavy_jaw_plate", name: "厚重颌板", desc: "强化下颌边缘骨板硬度，提升正面抗衡能力。" }
        );
        this._addLog("🛡️ 演化获得【骨甲再加固】与【厚重颌板】！", "info");
      }
      this._pushState(false);
    },

    async _runSilurianMilestoneR7() {
      const me = this.game.players[this.level.playerPid];
      const pick = await this._showSilurianOptionModal(this.level.milestones.r7Choice);
      if (pick === "myelin_nostrils") {
        this.runState.silHasMyelin = true;
        me.traits.push(
          { id: "myelin", name: "髓鞘", desc: "包裹神经轴突实现跳跃式传导，让反应速度提升数十倍。" },
          { id: "nostrils", name: "成对鼻孔", desc: "立体嗅觉精准追踪水下猎物方位。" }
        );
        this._addLog("⚡ 演化获得【髓鞘】与【成对鼻孔】！", "heal");
      } else {
        me.traits.push(
          { id: "electro", name: "电感受器", desc: "吻端捕捉微弱生物电流的感官结构。" },
          { id: "brain_lobe", name: "强化脑叶", desc: "扩大的神经中枢，提升环境信息处理能力。" }
        );
        this._addLog("⚡ 演化获得【电感受器】与【强化脑叶】！", "info");
      }
      this._pushState(false);
    },

    async _runSilurianMilestoneR10() {
      const me = this.game.players[this.level.playerPid];
      const cfg = this.level.milestones.r10DiscardAndChoose;

      let discardedIds = [];
      let finalPick = null;
      const selected = new Set();

      while (true) {
        // 第一步：强制舍弃 2 项已有特征（支持从下一步退回重新修改）
        discardedIds = await new Promise(resolve => {
          const render = () => {
            this._showCinemaHtml(`
              <div class="sc-cinema-stage">
                <div class="sc-cinema-body">
                  <div class="text-[11px] font-bold tracking-[0.14em] uppercase text-rose-300">${escapeHtml(cfg.kicker)}</div>
                  <h2 class="text-lg sm:text-xl font-bold text-[#fff5dd] font-serif-title mt-1">${escapeHtml(cfg.title)}</h2>
                  <p class="mt-2 text-xs sm:text-sm text-[#e6f0ed] leading-relaxed">${escapeHtml(cfg.discardLead)}</p>
                  <div class="sc-discard-grid">
                    ${me.traits.map(t => `
                      <button type="button" class="sc-discard-card ${selected.has(t.id) ? "sc-discard-selected" : ""}" data-disc-id="${escapeHtml(t.id)}">
                        <div class="text-xs font-bold text-amber-200">${selected.has(t.id) ? "✖ 拟舍弃 · " : ""}${escapeHtml(t.name)}</div>
                        <div class="text-[10.5px] text-slate-300 mt-1 line-clamp-2">${escapeHtml(t.desc)}</div>
                      </button>
                    `).join("")}
                  </div>
                </div>
                <div class="sc-cinema-footer flex items-center justify-between gap-2">
                  <span class="text-xs text-slate-300">已选择舍弃：${selected.size} / 2 项</span>
                  <button type="button" id="sc-discard-confirm" class="sc-lobby-btn-primary px-5 py-2 rounded-xl text-sm font-bold ${selected.size === 2 ? "" : "opacity-40 cursor-not-allowed"}" ${selected.size === 2 ? "" : "disabled"}>下一步：进入终极演化</button>
                </div>
              </div>
            `);
            document.querySelectorAll("[data-disc-id]").forEach(btn => {
              btn.onclick = () => {
                const id = btn.dataset.discId;
                if (selected.has(id)) selected.delete(id);
                else if (selected.size < 2) selected.add(id);
                safeSound("click");
                render();
              };
            });
            const confirmBtn = document.getElementById("sc-discard-confirm");
            if (confirmBtn) {
              confirmBtn.onclick = () => {
                if (selected.size !== 2) return;
                safeSound("click");
                this._hideCinema();
                resolve([...selected]);
              };
            }
          };
          render();
        });

        // 第二步：终极三选一（支持点“← 返回重选舍弃”回到第一步）
        finalPick = await this._showSilurianOptionModal({
          kicker: cfg.kicker,
          title: "志留纪终极演化抉择（三选一）",
          body: cfg.chooseLead,
          options: cfg.options,
          backBtnText: "← 返回重选舍弃"
        });
        if (finalPick !== "__BACK__") break;
      }

      const droppedNames = me.traits.filter(t => discardedIds.includes(t.id)).map(t => t.name);
      me.traits = me.traits.filter(t => !discardedIds.includes(t.id));
      this._addLog(`🧬 你主动舍弃了特征：${droppedNames.map(n => `【${n}】`).join("、")}`, "info");

      this.runState.silR10Done = true;

      const stillHasArmor = me.traits.some(t => ["bony_armor", "fin_spine", "thick_armor", "heavy_jaw_plate"].includes(t.id));
      const keptCore = me.traits.some(t => t.id === "teeth") && me.traits.some(t => t.id === "myelin") && me.traits.some(t => t.id === "primitive_jaw");

      if (finalPick === "fins_bladder_neck") {
        me.traits.push(
          { id: "paired_fins", name: "灵活偶鳍", desc: "高度分化的胸腹鳍，实现急停与爆发机动。" },
          { id: "swim_bladder", name: "鱼鳔", desc: "精准调节水下静水浮力，实现静默悬停。" },
          { id: "semicircular", name: "三对半规管", desc: "三维立体平衡系统。" },
          { id: "neck_joint", name: "颈关节雏形", desc: "头部可独立抬落，提升捕猎转向效率。" }
        );
        if (!stillHasArmor && keptCore) {
          this.runState.silAmbushUnlocked = true;
          this._addLog("🥷 完美蜕变！你觉醒了全新技能：潜行伏击！", "heal");
          this._pushState(false);
          await this._showNarrativeModal(this.level.copy.ambushUnlockModal);
        } else if (!stillHasArmor && !this.runState.silHasMyelin) {
          this.runState.silWrongBuildReason = "wrongElectro";
          this._pushState(false);
          await this._showNarrativeModal(this.level.copy.finalPhaseGoalModal);
        } else {
          this.runState.silWrongBuildReason = "keptArmor";
          this._pushState(false);
          await this._showNarrativeModal(this.level.copy.finalPhaseGoalModal);
        }
      } else if (finalPick === "primitive_lung") {
        me.traits.push(
          { id: "primitive_lung", name: "原始肺", desc: "前肠特化出的空气呼吸囊。" },
          { id: "lobe_fin", name: "肌质肉鳍雏形", desc: "强健的肉质偶鳍基底。" },
          { id: "choana", name: "内鼻孔雏形", desc: "沟通口腔与鼻腔的早期通道。" },
          { id: "shoulder", name: "强化肩带", desc: "加强前肢支撑的肩带骨骼。" }
        );
        this.runState.silWrongBuildReason = "wrongLung";
        this._pushState(false);
        await this._showNarrativeModal(this.level.copy.finalPhaseGoalModal);
      } else {
        me.traits.push(
          { id: "cartilage", name: "全身软骨化", desc: "柔韧轻盈的软骨内骨骼。" },
          { id: "tail_fin", name: "宽大尾鳍", desc: "提供持续巡航推力的尾鳍。" },
          { id: "placoid", name: "楯鳞", desc: "降低水流阻力的细密盾状鳞片。" },
          { id: "multi_teeth", name: "多排替换齿", desc: "不断向前推移更替的锐利齿列。" }
        );
        this.runState.silWrongBuildReason = "wrongCartilage";
        this._pushState(false);
        await this._showNarrativeModal(this.level.copy.finalPhaseGoalModal);
      }
      this._pushState(false);
    },

    _checkSilurianEnd() {
      const me = this.game.players[this.level.playerPid];
      if (!this.game.players[1].alive && this.runState.silCarnPool.length === 0) {
        this.runState.silRivalExhausted = true;
      }
      if (!me.alive) {
        this._triggerSilurianFailure(this.runState.silWrongBuildReason || (me.roundsSinceFed >= 2 ? "starvation" : "freePlay"));
        return true;
      }
      // 要求 20：必须淘汰全部食肉对手，且用潜行伏击击穿至少 2 种不同的最后登场的超级食草动物
      if (this.runState.silRivalExhausted && this.runState.silAmbushW2Species.size >= 2) {
        this._triggerSilurianVictory();
        return true;
      }
      return false;
    },

    _triggerSilurianFailure(key) {
      const reasons = this.level.copy.deathReasons;
      if (!Array.isArray(this.ledger.silurian_death_keys)) this.ledger.silurian_death_keys = [];
      if (this.runState.silAmbushUnlocked && !this.runState.silEverUsedAmbush) {
        this.ledger.silurian_unused_ambush_mock = true;
        if (!this.ledger.silurian_death_keys.includes("unusedAmbushMock")) {
          this.ledger.silurian_death_keys.push("unusedAmbushMock");
        }
        saveLedger(this.ledger);
        this._showFailureScreen(reasons.unusedAmbushMock, false);
        return;
      }
      const recordKey = reasons[key] ? key : "freePlay";
      if (!this.ledger.silurian_death_keys.includes(recordKey)) {
        this.ledger.silurian_death_keys.push(recordKey);
        saveLedger(this.ledger);
      }
      const base = reasons[recordKey];
      const reasonObj = { ...base };
      if (!this.runState.silAmbushUnlocked) {
        reasonObj.body = `${reasonObj.body}\n\n提示：你在本局中还没有解锁潜行伏击。`;
      }
      this._showFailureScreen(reasonObj, false);
    },

    async _triggerSilurianVictory() {
      this.ledger.silurian_cleared = true;
      for (const tr of ["颌齿（齿旋）", "髓鞘", "灵活偶鳍", "鱼鳔", "三对半规管", "颈关节雏形"]) {
        if (!this.ledger.unlocked_traits.includes(tr)) {
          this.ledger.unlocked_traits.push(tr);
        }
      }
      saveLedger(this.ledger);
      this._refreshLobbyChapters();
      this._addLog("🏆 志留纪乐园通关！你跑赢了红皇后，确立了早期硬骨鱼黄金蓝图！", "heal");
      this._pushState(false);
      safeSound("win");

      const v = this.level.copy.victory;
      this._showCinemaHtml(`
        <div class="sc-cinema-stage sc-cinema-settlement">
          ${buildSceneHtml("sil_paradise")}
          <div class="sc-cinema-body">
            <div class="text-[11px] font-bold tracking-[0.14em] uppercase text-amber-300">${escapeHtml(v.kicker)}</div>
            <h2 class="text-lg sm:text-xl font-bold text-[#fffbeb] font-serif-title mt-1">${escapeHtml(v.title)}</h2>
            <p class="mt-2 text-xs sm:text-sm text-[#e6f1ee] leading-relaxed">${escapeHtml(v.body)}</p>
            <p class="mt-2 text-xs sm:text-sm text-[#f7e7c4] leading-relaxed">${escapeHtml(v.upgradeNote)}</p>
            <div class="mt-2.5 p-2.5 rounded-xl bg-emerald-950/50 border border-emerald-400/35">
              <div class="text-xs font-bold text-emerald-300">${escapeHtml(v.scienceTitle)}</div>
              <p class="text-xs text-[#d6ebe2] mt-1 leading-relaxed">${escapeHtml(v.scienceBody)}</p>
            </div>
            <p class="mt-2.5 text-xs text-amber-200/90 leading-relaxed">${escapeHtml(v.epilogue)}</p>
          </div>
          <div class="sc-cinema-footer flex items-center justify-end gap-2 flex-wrap">
            <button type="button" id="sc-sil-win-replay" class="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sky-100 text-xs font-semibold transition">重温志留纪乐园</button>
            <button type="button" id="sc-sil-win-exit" class="sc-lobby-btn-primary px-5 py-2 rounded-xl text-sm font-bold">保存特征并返回大厅</button>
          </div>
        </div>
      `);
      document.getElementById("sc-sil-win-replay").onclick = () => {
        safeSound("click");
        this._hideCinema();
        this.startSilurian(false);
      };
      document.getElementById("sc-sil-win-exit").onclick = () => {
        safeSound("click");
        this.exit();
      };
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

      const v = this.level.copy.victory;
      const deathNote = this.ledger.cambrian_predator_symbiosis_death
        ? "哪怕你曾天真地主动游到顶级捕食者嘴边谈互利共生，"
        : (this.ledger.cambrian_turbidity_deaths.includes("D")
          ? "你甚至在海底浊流里一度试图把泥沙当成自助餐，"
          : (this.ledger.cambrian_fell_for_competition_trap ? "尽管开局曾中过种间竞争的陷阱，" : ""));

      this._showCinemaHtml(`
        <div class="sc-cinema-stage">
          ${buildSceneHtml("victory")}
          <div class="sc-cinema-body">
            <div class="text-[11px] font-bold tracking-[0.14em] uppercase text-amber-300">${escapeHtml(v.kicker)}</div>
            <h2 class="text-lg sm:text-xl font-bold text-[#fffbeb] font-serif-title mt-1">${escapeHtml(v.title)}</h2>

            <div class="flex justify-center my-2.5">
              <div class="sc-trait-unlock-card">
                <span class="sc-trait-upgrade-from">${NOTOCHORD_ICON}${escapeHtml(v.upgradeFrom)}</span>
                <span class="text-amber-300 font-black">➔</span>
                <span class="sc-trait-upgrade-from text-base font-black text-amber-200">${SPINE_ICON}${escapeHtml(v.upgradeTo)}</span>
              </div>
            </div>
            <p class="text-xs sm:text-sm text-[#e6f1ee] leading-relaxed">${escapeHtml(v.upgradeNote)}</p>
            ${v.survivalLesson ? `<p class="mt-2 text-xs sm:text-sm text-[#f7e7c4] leading-relaxed">${escapeHtml(v.survivalLesson)}</p>` : ""}
            <div class="mt-2.5 p-2.5 rounded-xl bg-emerald-950/50 border border-emerald-400/35">
              <div class="text-xs font-bold text-emerald-300">${escapeHtml(v.scienceTitle)}</div>
              <p class="text-xs text-[#d6ebe2] mt-1 leading-relaxed">${escapeHtml(v.scienceBody)}</p>
            </div>
            <div class="mt-2.5 p-2 rounded-lg bg-black/30 border border-amber-400/25 text-[11px] text-amber-100/90">
              📜 <strong>你的寒武纪演化日志（已存档至结局科普彩蛋）：</strong>历经 ${this.ledger.cambrian_attempts} 次自然选择试错，${deathNote}这条 3 厘米的小鱼终于带着【原始脊椎】游向了奥陶纪的晨光。
            </div>
          </div>
          <div class="sc-cinema-footer flex items-center justify-end gap-2 flex-wrap">
            <button type="button" id="sc-win-replay" class="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sky-100 text-xs font-semibold transition">重温寒武纪</button>
            <button type="button" id="sc-win-exit" class="sc-lobby-btn-primary px-5 py-2 rounded-xl text-sm font-bold">保存特征并返回大厅</button>
          </div>
        </div>
      `);

      document.getElementById("sc-win-replay").onclick = () => {
        safeSound("click");
        this._hideCinema();
        this.startCambrian(false);
      };
      document.getElementById("sc-win-exit").onclick = () => {
        safeSound("click");
        this.exit();
      };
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
        : `<li class="sc-collection-specimen sc-specimen-locked">
            <span class="sc-collection-choice-key" aria-label="未解锁">🔒</span>
            <div><h4>${escapeHtml(choice.key)}. ${escapeHtml(choice.label)}</h4></div>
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
            ${archiveNotes.length ? `<h4>${escapeHtml(notesTitle || "隐藏彩蛋")}<span class="sc-ledger-count-badge">${unlockedNotesCount} / ${archiveNotes.length}</span></h4>` : ""}
            ${archiveNotes.map(item => item.unlocked
              ? `<p class="sc-collection-trap"><strong>${escapeHtml(item.title)}</strong><span>${escapeHtml(item.text)}</span></p>`
              : `<p class="sc-collection-trap sc-trap-locked"><strong>🔒 ${escapeHtml(item.title)}</strong></p>`
            ).join("")}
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
