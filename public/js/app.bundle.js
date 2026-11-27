window.__SPECIES_PACK_VER__ = "a0164a0d";
// ============================================================================
// 《竞生岛》平台适配层（Web / Electron / Steamworks DLC · Cloud · Achievements · API Base）
// 路径：public/js/platform.js
// ============================================================================

(function (global) {
  "use strict";

  const DEV_DLC_KEY = "jingshengdao_dev_dlc_unlocks_v1";

  function readDevDlcMap() {
    try {
      const raw = global.localStorage && global.localStorage.getItem(DEV_DLC_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch (e) {
      return {};
    }
  }

  function writeDevDlcMap(map) {
    try {
      if (global.localStorage) {
        global.localStorage.setItem(DEV_DLC_KEY, JSON.stringify(map || {}));
      }
    } catch (e) {}
  }

  function getBridge() {
    return global.steamBridge || global.electronSteam || null;
  }

  const Platform = {
    get isSteam() {
      return Boolean(getBridge());
    },

    // 桌面端（Electron / Steam）可通过 window.API_BASE_URL 指定公网联机服务器，单机剧情则完全离线运行
    getApiBaseUrl() {
      const base = String(global.API_BASE_URL || "").trim();
      return base ? base.replace(/\/+$/, "") : "";
    },

    resolveApiUrl(urlPath) {
      const s = String(urlPath || "");
      if (/^https?:\/\//i.test(s)) return s;
      const base = this.getApiBaseUrl();
      if (!base) return s;
      return `${base}${s.startsWith("/") ? "" : "/"}${s}`;
    },

    // 免费章节（dlcId 为空）恒返回 true；付费 DLC 优先查询 Steamworks，Web 开发态可由本地测试开关控制
    hasDlc(dlcId) {
      if (!dlcId) return true;
      const bridge = getBridge();
      if (bridge && typeof bridge.isDlcInstalled === "function") {
        try {
          return Boolean(bridge.isDlcInstalled(dlcId));
        } catch (e) {
          return false;
        }
      }
      const devMap = readDevDlcMap();
      return Boolean(devMap[String(dlcId)]);
    },

    setDevDlcUnlocked(dlcId, unlocked = true) {
      if (!dlcId) return;
      const devMap = readDevDlcMap();
      devMap[String(dlcId)] = Boolean(unlocked);
      writeDevDlcMap(devMap);
    },

    openDlcStore(dlcId, fallbackUrl = "") {
      const bridge = getBridge();
      if (bridge && typeof bridge.openStoreOverlay === "function") {
        try {
          bridge.openStoreOverlay(dlcId);
          return true;
        } catch (e) {}
      }
      if (fallbackUrl && typeof global.open === "function") {
        global.open(fallbackUrl, "_blank", "noopener,noreferrer");
        return true;
      }
      if (typeof global.showToast === "function") {
        global.showToast("该扩展章节将在 Steam DLC 商店上线后开放解锁");
      }
      return false;
    },

    unlockAchievement(achievementId) {
      if (!achievementId) return false;
      const bridge = getBridge();
      if (bridge && typeof bridge.unlockAchievement === "function") {
        try {
          bridge.unlockAchievement(String(achievementId));
          return true;
        } catch (e) {}
      }
      return false;
    },

    // Steam Cloud 云存档钩子（Web 端静默跳过，由 localStorage 负责持久化）
    syncCloudSave(saveKey, jsonStr) {
      const bridge = getBridge();
      if (bridge && typeof bridge.writeCloudFile === "function") {
        try {
          bridge.writeCloudFile(`${saveKey}.json`, String(jsonStr || ""));
          return true;
        } catch (e) {}
      }
      return false;
    },

    readCloudSave(saveKey) {
      const bridge = getBridge();
      if (bridge && typeof bridge.readCloudFile === "function") {
        try {
          return bridge.readCloudFile(`${saveKey}.json`) || null;
        } catch (e) {}
      }
      return null;
    }
  };

  global.Platform = Platform;
})(window);

;
// ============================================================================
// 《竞生岛》统一英文规范 ID 与语义判断层（前后端共享 UMD 模块）
// 路径：public/js/game-ids.js
// 设计原则：
//   所有程序判断逻辑（阵营、分类群、物种、属性、年代、事件、技能、瘟疫）
//   一律使用英文规范 ID，彻底杜绝用中文显示文案做 === 比较；
//   同时内置 normalize* 双向兼容旧存档与旧数据中的中文键名。
// ============================================================================

(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.GameIds = api;
  }
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  const ROLE = Object.freeze({
    PARASITE: "parasite",
    CARNIVORE: "carnivore",
    HERBIVORE: "herbivore",
    PLANT: "plant"
  });

  const TAXON = Object.freeze({
    PARASITE: "parasite",
    PLANT: "plant",
    INVERTEBRATE: "invertebrate",
    VERTEBRATE: "vertebrate"
  });

  const SPECIES = Object.freeze({
    MOSS: "moss",
    FERN: "fern",
    GYMNOSPERM: "gymnosperm",
    ANGIOSPERM: "angiosperm",
    MOLLUSK: "mollusk",
    ANNELID: "annelid",
    ARTHROPOD: "arthropod",
    AMPHIBIAN: "amphibian",
    REPTILE: "reptile",
    BIRD: "bird",
    MAMMAL: "mammal",
    PARASITE: "parasite"
  });

  const ATTR = Object.freeze({
    HEAT_TOLERANT: "heat_tolerant",
    COLD_TOLERANT: "cold_tolerant",
    HYGROPHILIC: "hygrophilic",
    XEROPHILIC: "xerophilic",
    HIGH_OXYGEN: "high_oxygen",
    LOW_OXYGEN: "low_oxygen",
    R_STRATEGY: "r_strategy",
    K_STRATEGY: "k_strategy"
  });

  const ERA = Object.freeze({
    CAMBRIAN: "cambrian",
    ORDOVICIAN: "ordovician",
    SILURIAN: "silurian",
    DEVONIAN: "devonian",
    CARBONIFEROUS: "carboniferous",
    PERMIAN: "permian",
    TRIASSIC: "triassic",
    JURASSIC: "jurassic",
    CRETACEOUS: "cretaceous"
  });

  const EVENT = Object.freeze({
    PURPLE_EARTH: "purple_earth",
    HURONIAN_GLACIATION: "huronian_glaciation",
    PETM: "petm",
    CAMBRIAN_EXPLOSION: "cambrian_explosion",
    CARNIAN_PLUVIAL: "carnian_pluvial",
    CARBONIFEROUS_COLLAPSE: "carboniferous_collapse",
    GREAT_OXIDATION: "great_oxidation",
    DEVONIAN_EUTROPHICATION: "devonian_eutrophication",
    SIBERIAN_TRAPS: "siberian_traps",
    ASTEROID_IMPACT: "asteroid_impact",
    KP_EXTINCTION: "kp_extinction",
    PANGAEA_BREAKUP: "pangaea_breakup",
    PERMIAN_EXTINCTION: "permian_extinction",
    EDIACARAN: "ediacaran",
    SILURIAN_BIODIVERSITY: "silurian_biodiversity",
    EARLY_TRIASSIC_RECOVERY: "early_triassic_recovery",
    GOBE: "gobe"
  });

  const ZH_TO_ROLE = Object.freeze({
    "寄生虫": ROLE.PARASITE,
    "食肉动物": ROLE.CARNIVORE,
    "食草动物": ROLE.HERBIVORE,
    "植物": ROLE.PLANT
  });

  const ZH_TO_TAXON = Object.freeze({
    "寄生虫": TAXON.PARASITE,
    "植物": TAXON.PLANT,
    "无脊椎动物": TAXON.INVERTEBRATE,
    "脊椎动物": TAXON.VERTEBRATE
  });

  const ZH_TO_SPECIES = Object.freeze({
    "苔藓": SPECIES.MOSS,
    "蕨类植物": SPECIES.FERN,
    "裸子植物": SPECIES.GYMNOSPERM,
    "被子植物": SPECIES.ANGIOSPERM,
    "软体动物": SPECIES.MOLLUSK,
    "环节动物": SPECIES.ANNELID,
    "节肢动物": SPECIES.ARTHROPOD,
    "两栖类": SPECIES.AMPHIBIAN,
    "爬行类": SPECIES.REPTILE,
    "鸟类": SPECIES.BIRD,
    "哺乳类": SPECIES.MAMMAL,
    "寄生虫": SPECIES.PARASITE
  });

  const ZH_TO_ATTR = Object.freeze({
    "耐热": ATTR.HEAT_TOLERANT,
    "耐寒": ATTR.COLD_TOLERANT,
    "喜湿": ATTR.HYGROPHILIC,
    "喜干": ATTR.XEROPHILIC,
    "适应高氧": ATTR.HIGH_OXYGEN,
    "适应低氧": ATTR.LOW_OXYGEN,
    "r策略": ATTR.R_STRATEGY,
    "K策略": ATTR.K_STRATEGY
  });

  const ZH_TO_ERA = Object.freeze({
    "寒武纪": ERA.CAMBRIAN,
    "奥陶纪": ERA.ORDOVICIAN,
    "志留纪": ERA.SILURIAN,
    "泥盆纪": ERA.DEVONIAN,
    "石炭纪": ERA.CARBONIFEROUS,
    "二叠纪": ERA.PERMIAN,
    "三叠纪": ERA.TRIASSIC,
    "侏罗纪": ERA.JURASSIC,
    "白垩纪": ERA.CRETACEOUS
  });

  const ZH_TO_EVENT = Object.freeze({
    "紫色地球事件": EVENT.PURPLE_EARTH,
    "休伦冰河期": EVENT.HURONIAN_GLACIATION,
    "古新世始新世极热事件": EVENT.PETM,
    "寒武纪生命大爆发": EVENT.CAMBRIAN_EXPLOSION,
    "卡尼期洪积事件": EVENT.CARNIAN_PLUVIAL,
    "石炭纪雨林崩溃事件": EVENT.CARBONIFEROUS_COLLAPSE,
    "大氧化事件": EVENT.GREAT_OXIDATION,
    "泥盆纪海洋富营养化事件": EVENT.DEVONIAN_EUTROPHICATION,
    "西伯利亚火山大爆发": EVENT.SIBERIAN_TRAPS,
    "小行星坠落": EVENT.ASTEROID_IMPACT,
    "白垩纪末大灭绝": EVENT.KP_EXTINCTION,
    "盘古大陆分裂": EVENT.PANGAEA_BREAKUP,
    "二叠纪末大灭绝": EVENT.PERMIAN_EXTINCTION,
    "埃迪卡拉纪": EVENT.EDIACARAN,
    "志留纪生物多样性事件": EVENT.SILURIAN_BIODIVERSITY,
    "早三叠世生物复苏事件": EVENT.EARLY_TRIASSIC_RECOVERY,
    "大奥陶纪生物辐射事件": EVENT.GOBE
  });

  function normalizeFrom(map, validSet, raw) {
    if (raw === null || raw === undefined) return "";
    const s = String(raw).trim();
    if (!s) return "";
    if (map[s]) return map[s];
    const lower = s.toLowerCase();
    if (validSet.has(lower)) return lower;
    return s;
  }

  const VALID_ROLES = new Set(Object.values(ROLE));
  const VALID_TAXA = new Set(Object.values(TAXON));
  const VALID_SPECIES = new Set(Object.values(SPECIES));
  const VALID_ATTRS = new Set(Object.values(ATTR));
  const VALID_ERAS = new Set(Object.values(ERA));
  const VALID_EVENTS = new Set(Object.values(EVENT));

  const normalizeRoleId = (v) => normalizeFrom(ZH_TO_ROLE, VALID_ROLES, v);
  const normalizeTaxonId = (v) => normalizeFrom(ZH_TO_TAXON, VALID_TAXA, v);
  const normalizeSpeciesId = (v) => normalizeFrom(ZH_TO_SPECIES, VALID_SPECIES, v);
  const normalizeAttrId = (v) => normalizeFrom(ZH_TO_ATTR, VALID_ATTRS, v);
  const normalizeEraId = (v) => normalizeFrom(ZH_TO_ERA, VALID_ERAS, v);
  const normalizeEventId = (v) => normalizeFrom(ZH_TO_EVENT, VALID_EVENTS, v);

  function getRoleId(entity) {
    if (!entity) return "";
    if (typeof entity === "string") return normalizeRoleId(entity);
    return normalizeRoleId(entity.roleId || entity.role);
  }

  function getTaxonId(entity) {
    if (!entity) return "";
    if (typeof entity === "string") return normalizeTaxonId(entity);
    return normalizeTaxonId(entity.taxonomicGroupId || entity.taxonomicGroup);
  }

  function getSpeciesId(entity) {
    if (!entity) return "";
    if (typeof entity === "string") return normalizeSpeciesId(entity);
    return normalizeSpeciesId(entity.speciesId || entity.species);
  }

  const isRole = (entity, roleId) => getRoleId(entity) === roleId;
  const isPlant = (entity) => isRole(entity, ROLE.PLANT);
  const isHerbivore = (entity) => isRole(entity, ROLE.HERBIVORE);
  const isCarnivore = (entity) => isRole(entity, ROLE.CARNIVORE);
  const isParasite = (entity) => isRole(entity, ROLE.PARASITE);
  const isAnimal = (entity) => isHerbivore(entity) || isCarnivore(entity);
  const isTaxon = (entity, taxonId) => getTaxonId(entity) === taxonId;
  const isSpecies = (entity, speciesId) => getSpeciesId(entity) === speciesId;

  function hasAttr(entity, attrId) {
    if (!entity) return false;
    const list = entity.attributeIds || entity.attributes;
    if (!Array.isArray(list)) return false;
    const target = normalizeAttrId(attrId);
    return list.some(a => normalizeAttrId(a) === target);
  }

  return {
    ROLE,
    TAXON,
    SPECIES,
    ATTR,
    ERA,
    EVENT,
    ZH_TO_ROLE,
    ZH_TO_TAXON,
    ZH_TO_SPECIES,
    ZH_TO_ATTR,
    ZH_TO_ERA,
    ZH_TO_EVENT,
    normalizeRoleId,
    normalizeTaxonId,
    normalizeSpeciesId,
    normalizeAttrId,
    normalizeEraId,
    normalizeEventId,
    getRoleId,
    getTaxonId,
    getSpeciesId,
    isRole,
    isPlant,
    isHerbivore,
    isCarnivore,
    isParasite,
    isAnimal,
    isTaxon,
    isSpecies,
    hasAttr
  };
});

;
// ============================================================================
// 《竞生岛》完整中英双语国际化引擎（支持 short/full 双粒度、实体翻译与语言态 CSS）
// 路径：public/js/i18n.js
// ============================================================================

(function (global) {
  "use strict";

  const LANG_STORAGE_KEY = "jingshengdao_lang_v1";
  const SUPPORTED_LANGS = ["zh-CN", "en-US"];

  const DICTS = {
    "zh-CN": {
      // ---------- 通用与顶栏 ----------
      "app.title": "竞生岛",
      "app.full_title": "竞生岛：生命编年史",
      "app.subtitle": "单机演化剧情 · 1–9 人联机桌游",
      "nav.toggle_action_collapse": "收起操作栏",
      "nav.toggle_action_expand": "展开操作栏",
      "nav.fullscreen_enter": "全屏模式",
      "nav.fullscreen_exit": "退出全屏",
      "nav.drawer_log_chat": "日志/聊天",
      "nav.drawer_eco_log": "生态日志",
      "nav.bgm_on": "音乐: 开",
      "nav.bgm_off": "音乐: 关",
      "nav.sfx_on": "音效: 开",
      "nav.sfx_off": "音效: 关",
      "nav.audio_studio": "调音试听",
      "nav.campaign": "单机剧情模式",
      "nav.tutorial": "新手导引",
      "nav.rules": "规则速查",
      "nav.leave_room": "退出房间",
      "nav.lang_switch": "EN",

      // ---------- 大厅与等待区 ----------
      "lobby.story_kicker": "单机剧情模式",
      "lobby.story_title": "生命编年史",
      "lobby.story_desc": "从寒武纪到第四纪 · 从原始脊索动物到人类始祖",
      "lobby.ledger_btn": "演化日志",
      "lobby.online_title": "经典 9 人局（单人 / 联机）",
      "lobby.nickname_placeholder": "输入昵称（例如：达尔文）",
      "lobby.create_room": "创建房间（1人也可对战 8 AI）",
      "lobby.room_code_placeholder": "输入房间号（如 A7K3P9）",
      "lobby.join_room": "加入房间",
      "lobby.tutorial_basic": "开始基础教程",
      "lobby.tutorial_adv": "直达进阶教程",
      "wait.copy_link": "复制邀请链接",
      "wait.start_game": "开始演化对局",
      "wait.joined_summary": "已加入 {count} / 9 位真人",
      "wait.ai_summary": "剩余 {count} 个席位将由 AI 自动补位",
      "wait.seat_label": "席位 #{num}",
      "wait.ai_fill": "AI 补位",

      // ---------- 对局界面 ----------
      "game.round_badge": "第 {round} 回合",
      "game.waiting_sync": "等待服务器同步...",
      "game.waiting": "等待中",
      "game.collapse": "收起",
      "game.turn_vote": "残局投票",
      "game.turn_yours": "轮到你行动",
      "game.turn_other": "{name} 行动中",
      "game.turn_env": "环境演化中",
      "game.wait_response": "等待你响应",
      "game.modal_prompt_hint": "请在弹出的窗口中做出选择...",
      "game.target_prompt_default": "请点击岛屿上高亮的物种卡牌选择目标",
      "game.cancel_target": "取消选择",
      "game.era_waiting": "等待开局",
      "game.era_buffs": "受惠(+1)：{list}",
      "game.event_waiting": "等待刷新地质事件",
      "game.plague_active": "{group}瘟疫",
      "game.plague_none": "无瘟疫(R{round})",
      "game.eco_intact": "食物链完整",
      "game.prosperity_off": "生态繁荣：失效",
      "game.prosperity_progress": "生态繁荣：{cur}/3",
      "game.my_identity": "我的身份：#{num} {species}({role}) · 隐藏属性：{attrs}",
      "game.my_talent": "天赋：{talent}",
      "game.status_extinct": "已灭绝",
      "game.status_withdrawn": "已撤离",
      "game.shore_north": "北岸 · 寄生虫",
      "game.shore_west": "西岸 · 食肉动物",
      "game.shore_east": "东岸 · 食草动物",
      "game.shore_south": "南岸 · 植物",

      // ---------- DLC ----------
      "dlc.badge": "DLC 扩展",
      "dlc.locked_status": "🔒 DLC",
      "dlc.modal_kicker": "扩展剧情章节 · STEAM DLC",
      "dlc.modal_title": "解锁扩展章节：{name}",
      "dlc.modal_body": "寒武纪、奥陶纪与志留纪为免费本体章节；泥盆纪及后续全新地质年代剧情将作为付费 DLC 推出。购买并安装对应 DLC 后即可立即游玩。",
      "dlc.btn_store": "前往 Steam 商店查看",
      "dlc.btn_close": "暂不解锁",

      // ---------- 阵营与分类群 ----------
      "role.parasite": "寄生虫",
      "role.carnivore": "食肉动物",
      "role.herbivore": "食草动物",
      "role.plant": "植物",
      "taxon.parasite": "寄生虫",
      "taxon.plant": "植物",
      "taxon.invertebrate": "无脊椎动物",
      "taxon.vertebrate": "脊椎动物",

      // ---------- 12 种本体物种与天赋 ----------
      "species.moss": "苔藓",
      "species.fern": "蕨类植物",
      "species.gymnosperm": "裸子植物",
      "species.angiosperm": "被子植物",
      "species.mollusk": "软体动物",
      "species.annelid": "环节动物",
      "species.arthropod": "节肢动物",
      "species.amphibian": "两栖类",
      "species.reptile": "爬行类",
      "species.bird": "鸟类",
      "species.mammal": "哺乳类",
      "species.parasite": "寄生虫",
      "species.talent.moss": "免疫除西伯利亚火山外地质伤害；有其他植物时每回合-0.5；火山血量降至25%向上取整",
      "species.talent.fern": "志留/泥盆/石炭纪+1；免疫植物瘟疫",
      "species.talent.gymnosperm": "二叠/三叠纪+1；免疫休伦冰河期与卡尼期洪积",
      "species.talent.angiosperm": "种间竞争伤害翻倍；被捕食25%免伤；瘟疫伤害翻倍",
      "species.talent.mollusk": "奥陶纪+1；本回合未受伤则造贝壳抵御下回合一次伤害（无法抵御潜行伏击，贝壳保留）",
      "species.talent.annelid": "志留纪+1；被无脊椎动物捕食50%免伤（被潜行伏击时不触发）",
      "species.talent.arthropod": "寒武纪+1；免疫所有地质事件伤害",
      "species.talent.amphibian": "泥盆纪+1；捕食无脊椎动物伤害+1",
      "species.talent.reptile": "二叠纪+1；濒死(≤2)可孵化羊膜卵+3血(限1次)",
      "species.talent.bird": "侏罗纪+1；被捕食50%飞行免伤（被潜行伏击时不触发）",
      "species.talent.mammal": "白垩纪+1；捕食脊椎动物伤害+1",
      "species.talent.parasite": "每3回合可宿主转换；终宿主+0.5/-0.5，中间宿主+0.5/-1；全部宿主死则淘汰",

      // ---------- 8 项隐藏属性 ----------
      "attr.heat_tolerant": "耐热",
      "attr.cold_tolerant": "耐寒",
      "attr.hygrophilic": "喜湿",
      "attr.xerophilic": "喜干",
      "attr.high_oxygen": "适应高氧",
      "attr.low_oxygen": "适应低氧",
      "attr.r_strategy": "r策略",
      "attr.k_strategy": "K策略",

      // ---------- 9 个地质年代 ----------
      "era.cambrian": "寒武纪",
      "era.ordovician": "奥陶纪",
      "era.silurian": "志留纪",
      "era.devonian": "泥盆纪",
      "era.carboniferous": "石炭纪",
      "era.permian": "二叠纪",
      "era.triassic": "三叠纪",
      "era.jurassic": "侏罗纪",
      "era.cretaceous": "白垩纪",

      // ---------- 17 项地质事件 ----------
      "event.purple_earth": "紫色地球事件",
      "event.huronian_glaciation": "休伦冰河期",
      "event.petm": "古新世始新世极热事件",
      "event.cambrian_explosion": "寒武纪生命大爆发",
      "event.carnian_pluvial": "卡尼期洪积事件",
      "event.carboniferous_collapse": "石炭纪雨林崩溃事件",
      "event.great_oxidation": "大氧化事件",
      "event.devonian_eutrophication": "泥盆纪海洋富营养化事件",
      "event.siberian_traps": "西伯利亚火山大爆发",
      "event.asteroid_impact": "小行星坠落",
      "event.kp_extinction": "白垩纪末大灭绝",
      "event.pangaea_breakup": "盘古大陆分裂",
      "event.permian_extinction": "二叠纪末大灭绝",
      "event.ediacaran": "埃迪卡拉纪",
      "event.silurian_biodiversity": "志留纪生物多样性事件",
      "event.early_triassic_recovery": "早三叠世生物复苏事件",
      "event.gobe": "大奥陶纪生物辐射事件",

      // ---------- 进化特征（full + short） ----------
      "trait.notochord": "脊索",
      "trait.primitive_spine": "原始脊椎",
      "trait.bony_armor": "骨质甲胄",
      "trait.lateral_line": "侧线",
      "trait.primitive_jaw": "初生颌",
      "trait.teeth": "颌齿",
      "trait.fin_spine": "粗大前鳍棘",
      "trait.thick_armor": "骨甲再加固",
      "trait.heavy_jaw_plate": "厚重颌板",
      "trait.myelin": "髓鞘",
      "trait.nostrils": "成对鼻孔",
      "trait.electro": "电感受器",
      "trait.brain_lobe": "强化脑叶",
      "trait.paired_fins": "灵活偶鳍",
      "trait.swim_bladder": "鱼鳔",
      "trait.semicircular": "三对半规管",
      "trait.neck_joint": "颈关节雏形",
      "trait.primitive_lung": "原始肺",
      "trait.lobe_fin": "肌质肉鳍雏形",
      "trait.choana": "内鼻孔雏形",
      "trait.shoulder": "强化肩带",
      "trait.cartilage": "全身软骨化",
      "trait.tail_fin": "宽大尾鳍",
      "trait.placoid": "楯鳞",
      "trait.multi_teeth": "多排替换齿"
    },

    "en-US": {
      // ---------- Common & Header ----------
      "app.title": "Isle of Selection",
      "app.full_title": "Isle of Selection: Chronicle of Life",
      "app.subtitle": "History of Life · 1–9 Player Strategy",
      "nav.toggle_action_collapse": "Hide Actions",
      "nav.toggle_action_expand": "Actions",
      "nav.fullscreen_enter": "Fullscreen",
      "nav.fullscreen_exit": "Exit FS",
      "nav.drawer_log_chat": "Log / Chat",
      "nav.drawer_eco_log": "Eco Log",
      "nav.bgm_on": "BGM: On",
      "nav.bgm_off": "BGM: Off",
      "nav.sfx_on": "SFX: On",
      "nav.sfx_off": "SFX: Off",
      "nav.audio_studio": "Audio",
      "nav.campaign": "Story Mode",
      "nav.tutorial": "Tutorial",
      "nav.rules": "Field Guide",
      "nav.leave_room": "Leave",
      "nav.lang_switch": "中文",

      // ---------- Lobby & Waiting ----------
      "lobby.story_kicker": "SINGLE-PLAYER CAMPAIGN",
      "lobby.story_title": "Chronicle of Life",
      "lobby.story_desc": "Cambrian to Quaternary · From Early Chordates to Human Ancestors",
      "lobby.ledger_btn": "Evo Ledger",
      "lobby.online_title": "Classic 9-Player (Solo / Online)",
      "lobby.nickname_placeholder": "Enter nickname (e.g. Darwin)",
      "lobby.create_room": "Create Room (Solo vs 8 AI Ready)",
      "lobby.room_code_placeholder": "Room code (e.g. A7K3P9)",
      "lobby.join_room": "Join Room",
      "lobby.tutorial_basic": "Basic Tutorial",
      "lobby.tutorial_adv": "Advanced Tactics",
      "wait.copy_link": "Copy Invite Link",
      "wait.start_game": "Start Evolution Match",
      "wait.joined_summary": "{count} / 9 Human Players Joined",
      "wait.ai_summary": "{count} open seat(s) will be filled by AI",
      "wait.seat_label": "Seat #{num}",
      "wait.ai_fill": "AI Seat",

      // ---------- Game Board ----------
      "game.round_badge": "Round {round}",
      "game.waiting_sync": "Syncing with server...",
      "game.waiting": "Waiting",
      "game.collapse": "Hide",
      "game.turn_vote": "Endgame Vote",
      "game.turn_yours": "Your Turn",
      "game.turn_other": "{name}'s Turn",
      "game.turn_env": "Era Shift",
      "game.wait_response": "Action Needed",
      "game.modal_prompt_hint": "Choose an option in the dialog...",
      "game.target_prompt_default": "Tap a highlighted species card on the island",
      "game.cancel_target": "Cancel",
      "game.era_waiting": "Awaiting Start",
      "game.era_buffs": "Buff (+1): {list}",
      "game.event_waiting": "Awaiting Geological Event",
      "game.plague_active": "{group} Plague",
      "game.plague_none": "No Plague (R{round})",
      "game.eco_intact": "Food Web Intact",
      "game.prosperity_off": "Prosperity: Off",
      "game.prosperity_progress": "Prosperity: {cur}/3",
      "game.my_identity": "You: #{num} {species} ({role}) · Traits: {attrs}",
      "game.my_talent": "Talent: {talent}",
      "game.status_extinct": "Extinct",
      "game.status_withdrawn": "Withdrawn",
      "game.shore_north": "North · Parasite",
      "game.shore_west": "West · Carnivores",
      "game.shore_east": "East · Herbivores",
      "game.shore_south": "South · Plants",

      // ---------- DLC ----------
      "dlc.badge": "DLC Expansion",
      "dlc.locked_status": "🔒 DLC",
      "dlc.modal_kicker": "EXPANSION CHAPTER · STEAM DLC",
      "dlc.modal_title": "Unlock Expansion Chapter: {name}",
      "dlc.modal_body": "Cambrian, Ordovician, and Silurian chapters are included free in the base game. Devonian and later geological eras are available as DLC expansions on Steam.",
      "dlc.btn_store": "View on Steam Store",
      "dlc.btn_close": "Maybe Later",

      // ---------- Roles & Taxa ----------
      "role.parasite": "Parasite",
      "role.carnivore": "Carnivore",
      "role.herbivore": "Herbivore",
      "role.plant": "Plant",
      "taxon.parasite": "Parasite",
      "taxon.plant": "Plant",
      "taxon.invertebrate": "Invertebrate",
      "taxon.vertebrate": "Vertebrate",

      // ---------- 12 Base Species & Talents ----------
      "species.moss": "Moss",
      "species.fern": "Fern",
      "species.gymnosperm": "Gymnosperm",
      "species.angiosperm": "Angiosperm",
      "species.mollusk": "Mollusk",
      "species.annelid": "Annelid",
      "species.arthropod": "Arthropod",
      "species.amphibian": "Amphibian",
      "species.reptile": "Reptile",
      "species.bird": "Bird",
      "species.mammal": "Mammal",
      "species.parasite": "Parasite",
      "species.talent.moss": "Immune to geological damage except Siberian Traps; -0.5 HP/round if other plants live; Traps drops HP to ceil(25%).",
      "species.talent.fern": "+1 HP in Silurian/Devonian/Carboniferous; immune to Plant Plague.",
      "species.talent.gymnosperm": "+1 HP in Permian/Triassic; immune to Huronian Glaciation & Carnian Pluvial.",
      "species.talent.angiosperm": "2x competition damage; 25% dodge vs predation; 2x plague damage.",
      "species.talent.mollusk": "+1 HP in Ordovician; if unharmed this round, grows a shell blocking next hit (not Ambush).",
      "species.talent.annelid": "+1 HP in Silurian; 50% dodge vs Invertebrate predation (not Ambush).",
      "species.talent.arthropod": "+1 HP in Cambrian; immune to all geological event damage.",
      "species.talent.amphibian": "+1 HP in Devonian; +1 predation damage vs Invertebrates.",
      "species.talent.reptile": "+1 HP in Permian; at ≤2 HP, hatches Amniotic Egg for +3 HP (once).",
      "species.talent.bird": "+1 HP in Jurassic; 50% flight dodge vs predation (not Ambush).",
      "species.talent.mammal": "+1 HP in Cretaceous; +1 predation damage vs Vertebrates.",
      "species.talent.parasite": "Switches host every 3 rounds; +0.5/-0.5 final host, +0.5/-1 intermediate; dies if all hosts perish.",

      // ---------- 8 Attributes (short & readable) ----------
      "attr.heat_tolerant": "Heat-Tol.",
      "attr.cold_tolerant": "Cold-Tol.",
      "attr.hygrophilic": "Wet-Adapt",
      "attr.xerophilic": "Arid-Adapt",
      "attr.high_oxygen": "High-O₂",
      "attr.low_oxygen": "Low-O₂",
      "attr.r_strategy": "r-Strategy",
      "attr.k_strategy": "K-Strategy",

      // ---------- 9 Geological Eras ----------
      "era.cambrian": "Cambrian",
      "era.ordovician": "Ordovician",
      "era.silurian": "Silurian",
      "era.devonian": "Devonian",
      "era.carboniferous": "Carboniferous",
      "era.permian": "Permian",
      "era.triassic": "Triassic",
      "era.jurassic": "Jurassic",
      "era.cretaceous": "Cretaceous",

      // ---------- 17 Geological Events ----------
      "event.purple_earth": "Purple Earth",
      "event.huronian_glaciation": "Huronian Ice Age",
      "event.petm": "PETM Thermal Max",
      "event.cambrian_explosion": "Cambrian Explosion",
      "event.carnian_pluvial": "Carnian Pluvial",
      "event.carboniferous_collapse": "Rainforest Collapse",
      "event.great_oxidation": "Great Oxidation",
      "event.devonian_eutrophication": "Devonian Anoxia",
      "event.siberian_traps": "Siberian Traps",
      "event.asteroid_impact": "Asteroid Impact",
      "event.kp_extinction": "K-Pg Extinction",
      "event.pangaea_breakup": "Pangaea Breakup",
      "event.permian_extinction": "Great Dying",
      "event.ediacaran": "Ediacaran Bloom",
      "event.silurian_biodiversity": "Silurian Flora Boom",
      "event.early_triassic_recovery": "Triassic Recovery",
      "event.gobe": "Ordovician Radiation",

      // ---------- Evolutionary Traits (full + compact .short for pills/buttons!) ----------
      "trait.notochord": "Notochord",
      "trait.notochord.short": "Notochord",
      "trait.primitive_spine": "Primitive Spine",
      "trait.primitive_spine.short": "Proto-Spine",
      "trait.bony_armor": "Bony Armor",
      "trait.bony_armor.short": "Bony Armor",
      "trait.lateral_line": "Lateral Line",
      "trait.lateral_line.short": "Lateral Line",
      "trait.primitive_jaw": "Primitive Jaw",
      "trait.primitive_jaw.short": "Proto-Jaw",
      "trait.teeth": "Jaw Teeth",
      "trait.teeth.short": "Jaw Teeth",
      "trait.fin_spine": "Fin Spines",
      "trait.fin_spine.short": "Fin Spines",
      "trait.thick_armor": "Reinforced Armor",
      "trait.thick_armor.short": "Heavy Armor",
      "trait.heavy_jaw_plate": "Heavy Jaw Plate",
      "trait.heavy_jaw_plate.short": "Jaw Plate",
      "trait.myelin": "Myelin Sheath",
      "trait.myelin.short": "Myelin",
      "trait.nostrils": "Paired Nostrils",
      "trait.nostrils.short": "Nostrils",
      "trait.electro": "Electroreceptors",
      "trait.electro.short": "Electro-Sense",
      "trait.brain_lobe": "Enlarged Brain Lobes",
      "trait.brain_lobe.short": "Brain Lobes",
      "trait.paired_fins": "Flexible Paired Fins",
      "trait.paired_fins.short": "Paired Fins",
      "trait.swim_bladder": "Swim Bladder",
      "trait.swim_bladder.short": "Swim Bladder",
      "trait.semicircular": "Three Semicircular Canals",
      "trait.semicircular.short": "Inner Ear",
      "trait.neck_joint": "Proto-Neck Joint",
      "trait.neck_joint.short": "Proto-Neck",
      "trait.primitive_lung": "Primitive Lung",
      "trait.primitive_lung.short": "Proto-Lung",
      "trait.lobe_fin": "Proto-Lobe Fins",
      "trait.lobe_fin.short": "Lobe Fins",
      "trait.choana": "Proto-Choanae",
      "trait.choana.short": "Choanae",
      "trait.shoulder": "Reinforced Shoulder Girdle",
      "trait.shoulder.short": "Shoulder",
      "trait.cartilage": "Cartilaginous Skeleton",
      "trait.cartilage.short": "Cartilage",
      "trait.tail_fin": "Broad Caudal Fin",
      "trait.tail_fin.short": "Tail Fin",
      "trait.placoid": "Placoid Scales",
      "trait.placoid.short": "Placoid",
      "trait.multi_teeth": "Multi-Row Replacement Teeth",
      "trait.multi_teeth.short": "Multi-Teeth"
    }
  };

  function detectInitialLang() {
    try {
      const saved = global.localStorage && global.localStorage.getItem(LANG_STORAGE_KEY);
      if (saved && SUPPORTED_LANGS.includes(saved)) return saved;
    } catch (e) {}
    return "zh-CN";
  }

  let currentLang = detectInitialLang();
  const listeners = new Set();

  function syncHtmlLang() {
    if (typeof document !== "undefined" && document.documentElement) {
      document.documentElement.lang = currentLang;
      document.documentElement.dataset.lang = currentLang;
    }
  }

  const I18n = {
    SUPPORTED_LANGS,

    getLang() {
      return currentLang;
    },

    isEnglish() {
      return currentLang === "en-US";
    },

    setLang(lang) {
      const next = SUPPORTED_LANGS.includes(lang) ? lang : "zh-CN";
      const changed = next !== currentLang;
      currentLang = next;
      try {
        if (global.localStorage) global.localStorage.setItem(LANG_STORAGE_KEY, currentLang);
      } catch (e) {}
      syncHtmlLang();
      this.applyDom();
      if (changed) {
        listeners.forEach(fn => {
          try { fn(currentLang); } catch (e) {}
        });
      }
      return currentLang;
    },

    toggleLang() {
      return this.setLang(currentLang === "zh-CN" ? "en-US" : "zh-CN");
    },

    registerDict(lang, entries) {
      if (!lang || !entries || typeof entries !== "object") return;
      if (!DICTS[lang]) DICTS[lang] = {};
      Object.assign(DICTS[lang], entries);
    },

    hasKey(key, lang = currentLang) {
      const dict = DICTS[lang];
      return Boolean(dict && Object.prototype.hasOwnProperty.call(dict, key));
    },

    t(key, vars = null) {
      const dict = DICTS[currentLang] || DICTS["zh-CN"];
      let str = (dict && Object.prototype.hasOwnProperty.call(dict, key))
        ? dict[key]
        : (DICTS["zh-CN"][key] !== undefined ? DICTS["zh-CN"][key] : String(key));
      if (vars && typeof vars === "object") {
        str = str.replace(/\{([a-zA-Z0-9_]+)\}/g, (_, k) => (vars[k] !== undefined ? String(vars[k]) : `{${k}}`));
      }
      return str;
    },

    // 双粒度查询：按钮/胶囊/移动端优先取 `${key}.short`，防止英文过长爆框
    tShort(key, vars = null) {
      const shortKey = `${key}.short`;
      if (this.hasKey(shortKey, currentLang)) return this.t(shortKey, vars);
      return this.t(key, vars);
    },

    // 实体语义翻译辅助（自动兼容英文规范 ID 与旧版中文键名）
    role(val) {
      const id = global.GameIds ? global.GameIds.normalizeRoleId(val) : String(val || "");
      const key = `role.${id}`;
      return this.hasKey(key, currentLang) ? this.t(key) : String(val || "");
    },

    taxon(val) {
      const id = global.GameIds ? global.GameIds.normalizeTaxonId(val) : String(val || "");
      const key = `taxon.${id}`;
      return this.hasKey(key, currentLang) ? this.t(key) : String(val || "");
    },

    species(val) {
      const id = global.GameIds ? global.GameIds.normalizeSpeciesId(val) : String(val || "");
      const key = `species.${id}`;
      return this.hasKey(key, currentLang) ? this.t(key) : String(val || "");
    },

    talent(speciesVal, fallback = "") {
      const id = global.GameIds ? global.GameIds.normalizeSpeciesId(speciesVal) : String(speciesVal || "");
      const key = `species.talent.${id}`;
      return this.hasKey(key, currentLang) ? this.t(key) : String(fallback || "");
    },

    attr(val) {
      const id = global.GameIds ? global.GameIds.normalizeAttrId(val) : String(val || "");
      const key = `attr.${id}`;
      return this.hasKey(key, currentLang) ? this.t(key) : String(val || "");
    },

    era(val) {
      const id = global.GameIds ? global.GameIds.normalizeEraId(val) : String(val || "");
      const key = `era.${id}`;
      return this.hasKey(key, currentLang) ? this.t(key) : String(val || "");
    },

    event(val) {
      const id = global.GameIds ? global.GameIds.normalizeEventId(val) : String(val || "");
      const key = `event.${id}`;
      return this.hasKey(key, currentLang) ? this.t(key) : String(val || "");
    },

    plague(val) {
      const id = global.GameIds ? global.GameIds.normalizeTaxonId(val) : String(val || "");
      const key = `taxon.${id}`;
      return this.hasKey(key, currentLang) ? this.t(key) : String(val || "");
    },

    trait(idOrName, opts = null) {
      const raw = String(idOrName || "");
      const key = `trait.${raw}`;
      if (opts && opts.short) {
        return this.hasKey(`${key}.short`, currentLang)
          ? this.t(`${key}.short`)
          : (this.hasKey(key, currentLang) ? this.t(key) : raw);
      }
      return this.hasKey(key, currentLang) ? this.t(key) : raw;
    },

    applyDom(root = typeof document !== "undefined" ? document : null) {
      syncHtmlLang();
      if (typeof document !== "undefined" && this.hasKey("app.full_title")) {
        document.title = this.t("app.full_title");
      }
      if (!root || typeof root.querySelectorAll !== "function") return;
      root.querySelectorAll("[data-i18n]").forEach(el => {
        const key = el.getAttribute("data-i18n");
        if (key) el.textContent = this.t(key);
      });
      root.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
        const key = el.getAttribute("data-i18n-placeholder");
        if (key) el.setAttribute("placeholder", this.t(key));
      });
      root.querySelectorAll("[data-i18n-title]").forEach(el => {
        const key = el.getAttribute("data-i18n-title");
        if (key) el.setAttribute("title", this.t(key));
      });
      root.querySelectorAll("[data-i18n-aria]").forEach(el => {
        const key = el.getAttribute("data-i18n-aria");
        if (key) el.setAttribute("aria-label", this.t(key));
      });
    },

    onChange(fn) {
      if (typeof fn === "function") listeners.add(fn);
      return () => listeners.delete(fn);
    }
  };

  syncHtmlLang();
  global.I18n = I18n;
})(window);

;
"use strict";

// ============================================================================
// 《生物进化》升级版 Web Audio 声音引擎 (v2.1)
// - 24 项核心技能 + 衍生天赋专属精细合成音效（捕食竞争残酷感 / 回血光明感）
// - 14 项地质事件 + 地质年代 + 瘟疫高冲击力宏大电影级音效
// - 四首原创管弦乐 MP3 场景动态配乐 + 平滑交叉淡化（Crossfade）+ 自动闪避（Ducking）
//   1. The River of Life : 主界面 / 等待区（循环）
//   2. Natural Selection : 对局进行中（循环）
//   3. Predatory Pulse   : 场上存活 ≤4 人或发生食物链崩溃（循环）
//   4. Echoes of Life    : 结算界面专属（仅播放一次）
// ============================================================================

(function (global) {
  const NOTE_FREQ = {};
  const NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
  for (let oct = 0; oct <= 8; oct++) {
    for (let i = 0; i < 12; i++) {
      const midi = (oct + 1) * 12 + i;
      NOTE_FREQ[`${NOTE_NAMES[i]}${oct}`] = 440 * Math.pow(2, (midi - 69) / 12);
    }
  }
  const FLAT_MAP = { Db: "C#", Eb: "D#", Gb: "F#", Ab: "G#", Bb: "A#" };
  function hz(note) {
    if (typeof note === "number") return note;
    const m = /^([A-G][b#]?)(\d)$/.exec(String(note));
    if (!m) return 440;
    const name = FLAT_MAP[m[1]] || m[1];
    return NOTE_FREQ[`${name}${m[2]}`] || 440;
  }

  // 原创场景背景音乐目录（优先使用 faststart AAC .m4a 秒开流式音频，旧内核自动回退 .mp3）
  const BGM_TRACKS = {
    river: {
      key: "river",
      title: "The River of Life",
      scene: "主界面 / 等待区",
      fastUrl: "/assets/audio/" + encodeURIComponent("The River of Life.m4a"),
      url: "/assets/audio/" + encodeURIComponent("The River of Life.mp3"),
      loop: true
    },
    natural: {
      key: "natural",
      title: "Natural Selection",
      scene: "游戏开始后常规阶段",
      fastUrl: "/assets/audio/" + encodeURIComponent("Natural Selection.m4a"),
      url: "/assets/audio/" + encodeURIComponent("Natural Selection.mp3"),
      loop: true
    },
    predatory: {
      key: "predatory",
      title: "Predatory Pulse",
      scene: "存活 ≤4 人或食物链崩溃",
      fastUrl: "/assets/audio/" + encodeURIComponent("Predatory Pulse.m4a"),
      url: "/assets/audio/" + encodeURIComponent("Predatory Pulse.mp3"),
      loop: true
    },
    cambrian: {
      key: "cambrian",
      title: "Dawn of the Animal Kingdom",
      scene: "寒武纪剧情战役",
      fastUrl: "/assets/audio/" + encodeURIComponent("Dawn of the Animal Kingdom.m4a") + "?v=1",
      url: "/assets/audio/" + encodeURIComponent("Dawn of the Animal Kingdom.mp3") + "?v=1",
      loop: true
    },
    ordovician: {
      key: "ordovician",
      title: "Reefs of Memory",
      scene: "奥陶纪剧情战役",
      fastUrl: "/assets/audio/" + encodeURIComponent("Reefs of Memory.m4a") + "?v=1",
      url: "/assets/audio/" + encodeURIComponent("Reefs of Memory.mp3") + "?v=1",
      loop: true
    },
    silurian: {
      key: "silurian",
      title: "The Journey Begins",
      scene: "志留纪剧情战役",
      fastUrl: "/assets/audio/" + encodeURIComponent("The Journey Begins.m4a") + "?v=1",
      url: "/assets/audio/" + encodeURIComponent("The Journey Begins.mp3") + "?v=1",
      loop: true
    },
    echoes: {
      key: "echoes",
      title: "Echoes of Life",
      scene: "结算界面专属",
      fastUrl: "/assets/audio/" + encodeURIComponent("Echoes of Life.m4a"),
      url: "/assets/audio/" + encodeURIComponent("Echoes of Life.mp3"),
      loop: false
    }
  };
  let _canPlayM4aCached = null;
  function pickTrackUrl(meta) {
    if (!meta) return "";
    if (_canPlayM4aCached === null) {
      try {
        const probe = global.Audio ? new global.Audio() : null;
        _canPlayM4aCached = Boolean(probe && typeof probe.canPlayType === "function" && probe.canPlayType('audio/mp4; codecs="mp4a.40.2"'));
      } catch (e) {
        _canPlayM4aCached = false;
      }
    }
    return (_canPlayM4aCached && meta.fastUrl) ? meta.fastUrl : meta.url;
  }
  const BGM_ORDER = ["river", "natural", "predatory", "echoes", "cambrian", "ordovician", "silurian"];
  const DEFAULT_CROSSFADE_SEC = 1.6;

  // 24 项技能完整目录（供程序路由与前端试听室使用）
  const SKILL_CATALOG = [
    { key: "photosynthesis", num: 1, name: "光合作用", category: "heal", desc: "温暖阳光竖琴琶音 + 晶体泛音（光明感）" },
    { key: "predation", num: 2, name: "捕食", category: "brutal", desc: "猛兽咆哮低吼 + 骨骼撕咬爆裂重击（残酷感）" },
    { key: "defend", num: 3, name: "防御", category: "defense", desc: "重甲角质格挡铿锵 + 沉稳震地反震" },
    { key: "competition", num: 4, name: "种间竞争", category: "brutal", desc: "骨骰急促翻滚 + 犄角金属残酷撞击 + 紧张铜管" },
    { key: "brood_parasitism", num: 5, name: "育幼寄生", category: "parasite", desc: "虫翼高频颤振 + 尖刺穿刺 + 阴森潜伏低震" },
    { key: "competitive_release", num: 6, name: "竞争释放", category: "heal", desc: "生态位解放号角五度舒展 + 晨光和弦绽放（光明感）" },
    { key: "hatch_egg", num: 7, name: "孵化羊膜卵", category: "heal", desc: "三声清脆破壳裂响 + 金色新生大七和弦钟琴（光明感）" },
    { key: "symbiosis_facultative", num: 8, name: "兼性互利共生", category: "heal", desc: "双声部马林巴与长笛三五度交织呼应（和谐光明）" },
    { key: "symbiosis_obligate", num: 9, name: "专性互利共生", category: "heal", desc: "圣殿金钟共鸣 + 双重谐波锁定八度宏大誓约（庄严光明）" },
    { key: "apparent_competition", num: 10, name: "似然竞争", category: "brutal", desc: "祸水东引鞭裂弹射 + 冷冽捕猎短促尖刺（残酷感）" },
    { key: "bird_fly", num: 11, name: "飞行闪避", category: "defense", desc: "三连羽翼破风拍击 + 凌空清越哨音攀升" },
    { key: "reproduce", num: 12, name: "繁殖", category: "heal", desc: "温暖双搏生命心跳 + 五声音阶竖琴星辉绽放（光明感）" },
    { key: "migrate", num: 13, name: "迁徙", category: "defense", desc: "跨海疾风呼啸 + 远行蹄步韵律 + 辽阔圆号呼唤" },
    { key: "root_expansion", num: 14, name: "根系扩张", category: "brutal", desc: "地底低频轰鸣 + 木质根须爆裂穿刺 + 树液汲取吸吮" },
    { key: "release_toxin", num: 15, name: "释放毒素", category: "brutal", desc: "高压毒雾喷射嘶鸣 + 腐蚀酸液沸泡 + 增四度毒刺" },
    { key: "parasitic_spec", num: 16, name: "寄生特化", category: "parasite", desc: "植物和弦扭曲畸变 + 暗黑虫群嗡鸣 + 深渊转化低扫" },
    { key: "carnivore_plant", num: 17, name: "食肉者", category: "brutal", desc: "黏液陷阱触发 + 锯齿捕虫夹猛然咬合 + 酸液消化嘶响（残酷感）" },
    { key: "desperate_counter", num: 18, name: "绝地反击", category: "brutal", desc: "烈性冲击波爆鸣 + 不屈战号咆哮 + 惨烈双重骨裂反杀（残酷感）" },
    { key: "psych_war", num: 19, name: "心理战", category: "defense", desc: "双耳失谐精神震荡 + 诡异水晶钵脉冲 + 压迫低频威慑" },
    { key: "natural_repellent", num: 20, name: "天然驱虫剂", category: "defense", desc: "辛辣草本雾气喷涌 + 清冽驱散高音铃 + 灼烧退散嘶响" },
    { key: "self_clean", num: 21, name: "自我清洁", category: "heal", desc: "清泉水花飞溅 + 晶莹气泡涟漪 + 纯净五度风铃（光明感）" },
    { key: "immune_clear", num: 22, name: "免疫防御", category: "heal", desc: "圣光高通净化脉冲 + 金色三和弦璀璨肃清（光明感）" },
    { key: "host_switch", num: 23, name: "宿主转换", category: "parasite", desc: "阴湿触须剥离滑行 + 诡异相位转移 + 骤然吸附锁定" },
    { key: "stealth_ambush", num: 24, name: "潜行伏击", category: "brutal", desc: "暗影潜伏低频心跳 + 利爪寒光锐鸣 + 致命突袭切风" }
  ];

  // 14 项地质事件完整目录
  const EVENT_CATALOG = [
    { key: "紫色地球事件", category: "disaster", desc: "异星日蚀低频嗡鸣 + 紫雾共振圣咏 + 暗影压境" },
    { key: "休伦冰河期", category: "disaster", desc: "极地暴风雪呼啸 + 巨型冰川炸裂轰鸣 + 碎冰晶铃" },
    { key: "古新世始新世极热事件", category: "disaster", desc: "烈日耀斑热浪轰鸣 + 焦土扭曲扫频 + 干裂火星爆响" },
    { key: "寒武纪生命大爆发", category: "blessing", desc: "宏大管弦黎明号角 + 璀璨生命竖琴星瀑 + 暖心定音鼓（史诗光明）" },
    { key: "卡尼期洪积事件", category: "disaster", desc: "撕裂雷霆炸响 + 百万年暴雨倾盆 + 滔天洪峰奔涌" },
    { key: "大氧化事件", category: "disaster", desc: "行星大气狂飙 + 臭氧电离高频闪烁 + 氧化灼烧嘶鸣" },
    { key: "泥盆纪海洋富营养化事件", category: "disaster", desc: "深海高压沉闷呻吟 + 藻华窒息浓密气泡 + 悲怆鲸鸣沉寂" },
    { key: "西伯利亚火山大爆发", category: "cataclysm", desc: "超低频地壳核爆级震颤 + 熔岩喷发过载咆哮 + 火山碎石坠落" },
    { key: "小行星坠落", category: "cataclysm", desc: "超音速陨石撕裂大气尖啸 → 灭世级撞击冲击波核爆" },
    { key: "白垩纪末大灭绝", category: "cataclysm", desc: "末日巨兽铜管哀鸣（BRAAAM）+ 灭世震荡 + 焦土寒风余烬" },
    { key: "盘古大陆分裂", category: "cataclysm", desc: "超级大陆板块撕裂碾压 + 地壳锁链崩断 + 大洋裂谷奔涌" },
    { key: "二叠纪末大灭绝", category: "cataclysm", desc: "史上最大灭绝双重地壳震爆 + 末日丧钟铜管 + 死寂虚空狂风" },
    { key: "埃迪卡拉纪", category: "blessing", desc: "太古海洋清澈回响 + 透明水下竖琴泛音 + 原始生命光晕（光明）" },
    { key: "志留纪生物多样性事件", category: "blessing", desc: "远古森林苏醒木琴与长笛琶音 + 林海清风 + 翡翠利底亚和弦（光明）" },
    { key: "石炭纪雨林崩溃事件", category: "disaster", desc: "枯林断木低沉震响 + 干热疾风呼啸 + 沼泽干涸龟裂" },
    { key: "早三叠世生物复苏事件", category: "blessing", desc: "劫后荒原微风转暖 + 灵动快速拨弦脉冲 + 新生号角（光明）" },
    { key: "大奥陶纪生物辐射事件", category: "blessing", desc: "深海宏大弦乐铺底 + 珊瑚礁清透钟琴泛音 + 生态繁盛共鸣（光明）" }
  ];

  const STORAGE_KEY = "bio_evo_audio_prefs_v2";

  function loadPrefs() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        return {
          sfxEnabled: p.sfxEnabled !== false,
          bgmEnabled: p.bgmEnabled !== false,
          sfxVolume: typeof p.sfxVolume === "number" ? Math.max(0, Math.min(1, p.sfxVolume)) : 0.85,
          bgmVolume: typeof p.bgmVolume === "number" ? Math.max(0, Math.min(1, p.bgmVolume)) : 0.65
        };
      }
    } catch (e) {}
    return { sfxEnabled: true, bgmEnabled: true, sfxVolume: 0.85, bgmVolume: 0.65 };
  }

  function savePrefs(prefs) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs)); } catch (e) {}
  }

  function makeDistortionCurve(amount = 40) {
    const n = 2048;
    const curve = new Float32Array(n);
    const k = amount;
    for (let i = 0; i < n; i++) {
      const x = (i * 2) / n - 1;
      curve[i] = ((3 + k) * x * 20 * (Math.PI / 180)) / (Math.PI + k * Math.abs(x));
    }
    return curve;
  }

  function createNoiseBuffers(ctx) {
    const sr = ctx.sampleRate;
    const len = Math.floor(sr * 1.2);

    const white = ctx.createBuffer(2, len, sr);
    const pink = ctx.createBuffer(2, len, sr);
    const brown = ctx.createBuffer(2, len, sr);

    for (let ch = 0; ch < 2; ch++) {
      const wData = white.getChannelData(ch);
      const pData = pink.getChannelData(ch);
      const bData = brown.getChannelData(ch);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      let lastOut = 0;

      for (let i = 0; i < len; i++) {
        const wn = Math.random() * 2 - 1;
        wData[i] = wn;

        b0 = 0.99886 * b0 + wn * 0.0555179;
        b1 = 0.99332 * b1 + wn * 0.0750759;
        b2 = 0.96900 * b2 + wn * 0.1538520;
        b3 = 0.86650 * b3 + wn * 0.3104856;
        b4 = 0.55000 * b4 + wn * 0.5329522;
        b5 = -0.7616 * b5 - wn * 0.0168980;
        pData[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + wn * 0.5362) * 0.11;
        b6 = wn * 0.115926;

        lastOut = (lastOut + 0.02 * wn) / 1.02;
        bData[i] = Math.max(-1, Math.min(1, lastOut * 3.6));
      }
    }
    return { white, pink, brown };
  }

  function createHallReverbBuffer(ctx, duration = 1.6, decay = 2.8) {
    const sr = ctx.sampleRate;
    const len = Math.floor(sr * duration);
    const buf = ctx.createBuffer(2, len, sr);
    for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const t = i / len;
        const env = Math.pow(1 - t, decay);
        const n = (Math.random() * 2 - 1) * env;
        lp = lp * 0.55 + n * 0.45;
        data[i] = lp * (i < sr * 0.018 ? i / (sr * 0.018) : 1);
      }
    }
    return buf;
  }

  // ==========================================================================
  // 核心音频引擎对象
  // ==========================================================================
  const prefs = loadPrefs();

  const SoundEngine = {
    BGM_TRACKS,
    BGM_ORDER,
    SKILL_CATALOG,
    EVENT_CATALOG,

    ctx: null,
    ready: false,
    masterComp: null,
    sfxBus: null,
    bgmBus: null,
    bgmDuckGain: null,
    convolver: null,
    sfxReverbSend: null,
    noise: null,
    curves: null,

    // 平台检测：iOS / iPadOS 原生 <audio>.volume 只读，使用 Web Audio AudioBufferSourceNode；
    // 鸿蒙 / Android / 桌面端使用原生 <audio> 流式播放（不接 createMediaElementSource），秒开且兼容所有内核
    _isIosLike() {
      try {
        const nav = global.navigator || {};
        const ua = String(nav.userAgent || "");
        return /iPad|iPhone|iPod/i.test(ua) || (nav.platform === "MacIntel" && Number(nav.maxTouchPoints) > 1);
      } catch (e) {
        return false;
      }
    },

    _rawArrayBuffers: {},
    _rawFetchPromises: {},
    _buffers: {},
    _decodePromises: {},
    _voices: [],
    _currentVoice: null,
    _streamDecks: {},
    _preloadedStreamAudio: {},
    _duckMultiplier: 1.0,
    _iosUnlocked: false,
    _iosFallbackAudio: null,
    _iosFallbackTrackKey: null,
    _sfxNodesReady: false,
    _reverbReady: false,
    _reverbWarming: false,
    _noiseReady: false,
    _stagedWarmupTimer: null,
    _desiredTrackKey: "river",
    _activeTrackKey: null,
    _bgmRunning: false,
    _bgmLoading: false,
    _bgmPendingStart: false,
    _transitionSeq: 0,
    _duckReleaseTimer: null,
    _onStateChange: [],

    get enabled() { return prefs.sfxEnabled; },
    set enabled(v) { this.setSfxEnabled(Boolean(v)); },

    get bgmEnabled() { return prefs.bgmEnabled; },
    set bgmEnabled(v) { this.setBgmEnabled(Boolean(v)); },

    get sfxVolume() { return prefs.sfxVolume; },
    get bgmVolume() { return prefs.bgmVolume; },
    get currentTrackKey() { return this._activeTrackKey || this._desiredTrackKey; },

    onChange(cb) {
      if (typeof cb === "function") this._onStateChange.push(cb);
    },

    _notify() {
      this._onStateChange.forEach(fn => { try { fn(this); } catch (e) {} });
    },

    _unlockIosAudioContext() {
      if (this._iosUnlocked || !this.ctx) return;
      try {
        const silentBuf = this.ctx.createBuffer(1, 1, 22050);
        const src = this.ctx.createBufferSource();
        src.buffer = silentBuf;
        src.connect(this.ctx.destination);
        src.start(0);
        this._iosUnlocked = true;
      } catch (e) {}
    },

    _decodeAudioCompat(arrayBuffer) {
      const ctx = this.ctx;
      const copy = arrayBuffer.slice(0);
      return new Promise((resolve, reject) => {
        let settled = false;
        const ok = (buf) => { if (!settled) { settled = true; resolve(buf); } };
        const fail = (err) => { if (!settled) { settled = true; reject(err); } };
        try {
          const ret = ctx.decodeAudioData(copy, ok, fail);
          if (ret && typeof ret.then === "function") {
            ret.then(ok, fail);
          }
        } catch (err) {
          fail(err);
        }
      });
    },

    init() {
      if (!this.ctx && (global.AudioContext || global.webkitAudioContext)) {
        try {
          const AudioCtx = global.AudioContext || global.webkitAudioContext;
          this.ctx = new AudioCtx();

          this.masterComp = this.ctx.createDynamicsCompressor();
          this.masterComp.threshold.setValueAtTime(-12, this.ctx.currentTime);
          this.masterComp.knee.setValueAtTime(18, this.ctx.currentTime);
          this.masterComp.ratio.setValueAtTime(3.5, this.ctx.currentTime);
          this.masterComp.attack.setValueAtTime(0.004, this.ctx.currentTime);
          this.masterComp.release.setValueAtTime(0.18, this.ctx.currentTime);
          this.masterComp.connect(this.ctx.destination);

          this.sfxBus = this.ctx.createGain();
          this.sfxBus.gain.value = prefs.sfxEnabled ? prefs.sfxVolume : 0;
          this.sfxBus.connect(this.masterComp);

          // BGM 独立总线（iOS/iPadOS Web Audio 模式使用）
          this.bgmBus = this.ctx.createGain();
          this.bgmBus.gain.value = prefs.bgmEnabled ? prefs.bgmVolume : 0;
          this.bgmDuckGain = this.ctx.createGain();
          this.bgmDuckGain.gain.value = 1.0;

          this.bgmBus.connect(this.bgmDuckGain);
          this.bgmDuckGain.connect(this.masterComp);

          // 混响与噪声缓冲区延迟到空闲时分片异步生成，彻底避免移动端首回合点击卡顿
          this.ready = true;
          this._scheduleSfxWarmup();
        } catch (e) {
          this.ctx = null;
        }
      }
      if (this.ctx && this.ctx.state !== "running") {
        this._unlockIosAudioContext();
        try {
          this.ctx.resume().then(() => {
            if (this._isIosLike() && prefs.bgmEnabled && (this._bgmPendingStart || (!this._bgmRunning && !this._activeTrackKey))) {
              this.setBgmTrack(this._desiredTrackKey, { fadeSec: 0.35 });
            }
          }).catch(() => {});
        } catch (e) {}
      }
      return Boolean(this.ctx);
    },

    _scheduleSfxWarmup() {
      if (this._reverbWarming || !this.ctx) return;
      this._reverbWarming = true;
      const runStep = (fn, delay) => {
        if (typeof global.requestIdleCallback === "function") {
          global.requestIdleCallback(() => fn(), { timeout: delay });
        } else {
          setTimeout(fn, delay);
        }
      };
      runStep(() => {
        this._ensureCurves();
        runStep(() => {
          this._ensureNoise();
          runStep(() => {
            this._ensureReverb();
          }, 90);
        }, 70);
      }, 180);
    },

    _ensureCurves() {
      if (this.curves || !this.ctx) return;
      try {
        this.curves = {
          soft: makeDistortionCurve(18),
          brutal: makeDistortionCurve(85),
          harsh: makeDistortionCurve(150)
        };
      } catch (e) {}
    },

    _ensureNoise() {
      if (this._noiseReady || !this.ctx) return;
      this._noiseReady = true;
      try {
        this.noise = createNoiseBuffers(this.ctx);
      } catch (e) {
        this._noiseReady = false;
      }
    },

    _ensureReverb() {
      if (this._reverbReady || !this.ctx || !this.sfxBus || !this.masterComp) return;
      this._reverbReady = true;
      try {
        this.convolver = this.ctx.createConvolver();
        this.convolver.buffer = createHallReverbBuffer(this.ctx, 1.6, 2.7);
        const reverbReturn = this.ctx.createGain();
        reverbReturn.gain.value = 0.42;
        this.convolver.connect(reverbReturn);
        reverbReturn.connect(this.masterComp);

        this.sfxReverbSend = this.ctx.createGain();
        this.sfxReverbSend.gain.value = 0.28;
        this.sfxBus.connect(this.sfxReverbSend);
        this.sfxReverbSend.connect(this.convolver);
        this._sfxNodesReady = true;
      } catch (e) {
        this._reverbReady = false;
      }
    },

    _ensureSfxNodes(needNoise = false) {
      if (!this.ctx || !this.sfxBus || !this.masterComp) return;
      this._ensureCurves();
      if (needNoise) this._ensureNoise();
      if (!this._reverbWarming) this._scheduleSfxWarmup();
    },

    // ------------------------------------------------------------------------
    // 流式 HTMLAudioElement 引擎（鸿蒙 / Android / 桌面端：秒开、硬件解码、无 CORS/MediaElementSource 坑）
    // ------------------------------------------------------------------------
    _createStreamAudio(meta) {
      const audio = new global.Audio();
      audio.preload = "auto";
      audio.loop = Boolean(meta.loop);
      try {
        audio.playsInline = true;
        if (typeof audio.setAttribute === "function") {
          audio.setAttribute("playsinline", "");
          audio.setAttribute("webkit-playsinline", "");
        }
      } catch (e) {}
      const preferredUrl = pickTrackUrl(meta);
      audio.src = preferredUrl;
      if (preferredUrl !== meta.url) {
        audio.addEventListener("error", () => {
          if (audio.dataset && audio.dataset.fallbackTried) return;
          if (audio.dataset) audio.dataset.fallbackTried = "1";
          audio.src = meta.url;
          try { audio.load(); } catch (e) {}
        }, { once: true });
      }
      return audio;
    },

    _ensureStreamDeck(trackKey) {
      if (this._streamDecks[trackKey]) return this._streamDecks[trackKey];
      const meta = BGM_TRACKS[trackKey];
      if (!meta || !global.Audio) return null;

      const audio = this._preloadedStreamAudio[trackKey] || this._createStreamAudio(meta);
      delete this._preloadedStreamAudio[trackKey];
      audio.loop = Boolean(meta.loop);
      audio.preload = "auto";

      const deck = {
        key: trackKey,
        meta,
        audio,
        fadeInterval: null,
        fadeRaf: 0,
        fadeLevel: 0,
        lastVolume: -1,
        stallTimer: null,
        stallRetries: 0
      };

      const clearStallWatch = () => {
        if (deck.stallTimer) {
          clearTimeout(deck.stallTimer);
          deck.stallTimer = null;
        }
      };

      const armStallRecovery = () => {
        clearStallWatch();
        if (this._activeTrackKey !== trackKey || audio.paused || !prefs.bgmEnabled) return;
        if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
        if (deck.stallRetries >= 3) return;
        deck.stallTimer = setTimeout(() => {
          deck.stallTimer = null;
          if (this._activeTrackKey !== trackKey || audio.paused || !prefs.bgmEnabled) return;
          if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
          if (audio.readyState >= 3) return;
          deck.stallRetries += 1;
          try {
            if (audio.readyState < 2 && Number.isFinite(audio.currentTime) && audio.currentTime > 0) {
              audio.currentTime = audio.currentTime;
            }
            const p = audio.play();
            if (p && typeof p.catch === "function") p.catch(() => {});
          } catch (e) {}
        }, 2200);
      };

      audio.addEventListener("waiting", () => {
        if (this._activeTrackKey === trackKey && !audio.paused) {
          this._bgmLoading = true;
          this._notify();
          armStallRecovery();
        }
      });
      audio.addEventListener("stalled", () => {
        if (this._activeTrackKey === trackKey && !audio.paused) {
          armStallRecovery();
        }
      });
      audio.addEventListener("playing", () => {
        clearStallWatch();
        deck.stallRetries = 0;
        if (this._activeTrackKey === trackKey) {
          this._bgmLoading = false;
          this._bgmRunning = true;
          this._bgmPendingStart = false;
          this._notify();
        }
      });
      audio.addEventListener("pause", clearStallWatch);
      audio.addEventListener("error", () => {
        clearStallWatch();
        if (this._activeTrackKey === trackKey) {
          this._bgmLoading = false;
          this._bgmRunning = false;
          this._bgmPendingStart = true;
          this._notify();
        }
      });
      audio.addEventListener("ended", () => {
        clearStallWatch();
        if (!meta.loop && this._activeTrackKey === trackKey) {
          this._bgmLoading = false;
          this._bgmRunning = false;
          this._notify();
        }
      });

      this._streamDecks[trackKey] = deck;
      return deck;
    },

    _applyStreamDeckVolume(deck, force = false) {
      if (!deck || !deck.audio) return;
      const target = prefs.bgmEnabled
        ? Math.max(0, Math.min(1, prefs.bgmVolume * this._duckMultiplier * deck.fadeLevel))
        : 0;
      if (!force && typeof deck.lastVolume === "number" && Math.abs(deck.lastVolume - target) < 0.004 && target !== 0 && target !== 1) {
        return;
      }
      deck.lastVolume = target;
      try { deck.audio.volume = target; } catch (e) {}
    },

    _cancelStreamRamp(deck) {
      if (!deck) return;
      if (deck.fadeInterval) {
        clearInterval(deck.fadeInterval);
        deck.fadeInterval = null;
      }
      if (deck.fadeRaf && typeof cancelAnimationFrame === "function") {
        cancelAnimationFrame(deck.fadeRaf);
        deck.fadeRaf = 0;
      }
    },

    _rampStreamDeck(deck, toLevel, durationSec, onDone) {
      if (!deck) return;
      this._cancelStreamRamp(deck);
      const fromLevel = deck.fadeLevel;
      const durationMs = Math.max(0, durationSec * 1000);
      if (durationMs <= 35 || Math.abs(toLevel - fromLevel) < 0.002) {
        deck.fadeLevel = toLevel;
        this._applyStreamDeckVolume(deck, true);
        if (typeof onDone === "function") onDone();
        return;
      }
      const nowFn = () => (typeof performance !== "undefined" ? performance.now() : Date.now());
      const startTime = nowFn();
      let lastStepAt = startTime;

      const finish = () => {
        this._cancelStreamRamp(deck);
        deck.fadeLevel = toLevel;
        this._applyStreamDeckVolume(deck, true);
        if (typeof onDone === "function") onDone();
      };

      const useRaf = typeof requestAnimationFrame === "function" && (typeof document === "undefined" || document.visibilityState !== "hidden");
      if (useRaf) {
        const tick = () => {
          const now = nowFn();
          const ratio = Math.min(1, (now - startTime) / durationMs);
          if (ratio >= 1) {
            finish();
            return;
          }
          if (now - lastStepAt >= 40) {
            lastStepAt = now;
            deck.fadeLevel = fromLevel + (toLevel - fromLevel) * ratio;
            this._applyStreamDeckVolume(deck);
          }
          deck.fadeRaf = requestAnimationFrame(tick);
        };
        deck.fadeRaf = requestAnimationFrame(tick);
      } else {
        deck.fadeInterval = setInterval(() => {
          const ratio = Math.min(1, (nowFn() - startTime) / durationMs);
          if (ratio >= 1) {
            finish();
            return;
          }
          deck.fadeLevel = fromLevel + (toLevel - fromLevel) * ratio;
          this._applyStreamDeckVolume(deck);
        }, 45);
      }
    },

    _setBgmTrackStreaming(trackKey, opts = {}) {
      const meta = BGM_TRACKS[trackKey];
      if (!meta || !global.Audio) return;
      const forceRestart = Boolean(opts.forceRestart);
      const shouldLoop = typeof opts.loop === "boolean" ? opts.loop : Boolean(meta.loop);
      const fadeSec = typeof opts.fadeSec === "number" ? Math.max(0.05, opts.fadeSec) : DEFAULT_CROSSFADE_SEC;

      // 已经在当前曲目上且正在播放
      if (this._activeTrackKey === trackKey && !forceRestart) {
        const existing = this._streamDecks[trackKey];
        if (!shouldLoop) return;
        if (existing && !existing.audio.paused) return;
      }

      const seq = ++this._transitionSeq;
      const prevActive = this._activeTrackKey;
      this._activeTrackKey = trackKey;
      this._bgmPendingStart = false;
      this._bgmLoading = true;
      this._bgmRunning = false;

      // 1. 平滑淡出并暂停其它音轨
      for (const k of Object.keys(this._streamDecks)) {
        if (k === trackKey) continue;
        const other = this._streamDecks[k];
        if (!other) continue;
        if (!other.audio.paused) {
          this._rampStreamDeck(other, 0, fadeSec, () => {
            if (this._activeTrackKey !== k) {
              try {
                other.audio.pause();
                other.audio.currentTime = 0;
              } catch (e) {}
            }
          });
        } else {
          other.fadeLevel = 0;
          try { other.audio.currentTime = 0; } catch (e) {}
        }
      }

      // 2. 启动目标音轨（同步调用 play() 以严格满足鸿蒙/Android/微信手势授权）
      const target = this._ensureStreamDeck(trackKey);
      if (!target) return;

      target.audio.loop = shouldLoop;
      if (forceRestart || target.audio.ended || prevActive !== trackKey) {
        try { target.audio.currentTime = 0; } catch (e) {}
      }

      const inFade = prevActive ? fadeSec : Math.min(fadeSec, 0.35);
      target.fadeLevel = prevActive ? 0.02 : 0.25;
      this._applyStreamDeckVolume(target);

      try {
        const playPromise = target.audio.play();
        if (playPromise && typeof playPromise.then === "function") {
          playPromise.then(() => {
            if (this._transitionSeq === seq && prefs.bgmEnabled) {
              this._bgmLoading = false;
              this._bgmRunning = true;
              this._bgmPendingStart = false;
              this._rampStreamDeck(target, 1.0, inFade);
              this._scheduleNextTrackPreload(trackKey);
              this._notify();
            }
          }).catch(() => {
            if (this._transitionSeq === seq) {
              this._bgmLoading = false;
              this._bgmRunning = false;
              this._bgmPendingStart = true;
              this._activeTrackKey = null;
              target.fadeLevel = 0;
              this._notify();
            }
          });
        } else {
          this._bgmLoading = false;
          this._bgmRunning = true;
          this._bgmPendingStart = false;
          this._rampStreamDeck(target, 1.0, inFade);
        }
      } catch (e) {
        this._bgmLoading = false;
        this._bgmRunning = false;
        this._bgmPendingStart = true;
        this._activeTrackKey = null;
      }

      this._notify();
    },

    // ------------------------------------------------------------------------
    // Web Audio AudioBufferSourceNode 引擎（专用于 iOS / iPadOS）
    // ------------------------------------------------------------------------
    _fetchRawBgm(trackKey) {
      if (this._rawArrayBuffers[trackKey]) {
        return Promise.resolve(this._rawArrayBuffers[trackKey]);
      }
      if (this._rawFetchPromises[trackKey]) {
        return this._rawFetchPromises[trackKey];
      }
      const meta = BGM_TRACKS[trackKey];
      if (!meta || typeof global.fetch !== "function") {
        return Promise.reject(new Error("fetch unavailable"));
      }
      const primaryUrl = pickTrackUrl(meta);
      const p = global.fetch(primaryUrl, { cache: "force-cache" })
        .then(res => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.arrayBuffer();
        })
        .catch(err => {
          if (primaryUrl === meta.url) throw err;
          return global.fetch(meta.url, { cache: "force-cache" }).then(res => {
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            return res.arrayBuffer();
          });
        })
        .then(ab => {
          this._rawArrayBuffers[trackKey] = ab;
          delete this._rawFetchPromises[trackKey];
          return ab;
        })
        .catch(err => {
          delete this._rawFetchPromises[trackKey];
          throw err;
        });
      this._rawFetchPromises[trackKey] = p;
      return p;
    },

    _touchBufferLru(trackKey) {
      if (!this._bufferLru) this._bufferLru = [];
      this._bufferLru = this._bufferLru.filter(k => k !== trackKey);
      this._bufferLru.push(trackKey);
      const MAX_CACHED_BUFFERS = 3;
      while (this._bufferLru.length > MAX_CACHED_BUFFERS) {
        const evictIdx = this._bufferLru.findIndex(k => k !== this._activeTrackKey && k !== trackKey);
        if (evictIdx === -1) break;
        const evictKey = this._bufferLru.splice(evictIdx, 1)[0];
        delete this._buffers[evictKey];
      }
    },

    _getBgmBuffer(trackKey) {
      if (this._buffers[trackKey]) {
        this._touchBufferLru(trackKey);
        return Promise.resolve(this._buffers[trackKey]);
      }
      if (this._decodePromises[trackKey]) {
        return this._decodePromises[trackKey];
      }
      if (!this.ctx) {
        return Promise.reject(new Error("AudioContext not ready"));
      }
      const p = this._fetchRawBgm(trackKey)
        .then(ab => this._decodeAudioCompat(ab))
        .then(buf => {
          this._buffers[trackKey] = buf;
          this._touchBufferLru(trackKey);
          delete this._rawArrayBuffers[trackKey];
          delete this._decodePromises[trackKey];
          return buf;
        })
        .catch(err => {
          delete this._decodePromises[trackKey];
          throw err;
        });
      this._decodePromises[trackKey] = p;
      return p;
    },

    preloadBgm(trackKey = "river") {
      if (!prefs.bgmEnabled) return;
      const meta = BGM_TRACKS[trackKey];
      if (!meta) return;
      if (this._isIosLike()) {
        if (!this._buffers[trackKey]) {
          this._fetchRawBgm(trackKey)
            .then(() => {
              if (this.ctx && !this._buffers[trackKey]) {
                this._getBgmBuffer(trackKey).catch(() => {});
              }
            })
            .catch(() => {});
        }
        // 同时准备流式 <audio> 元数据，确保首次点击未解码完成时也能 200ms 内秒开
        if (trackKey === "river" && global.Audio && !this._preloadedStreamAudio[trackKey]) {
          try {
            const audio = this._createStreamAudio(meta);
            audio.preload = "auto";
            this._preloadedStreamAudio[trackKey] = audio;
          } catch (e) {}
        }
      } else if (global.Audio && !this._streamDecks[trackKey] && !this._preloadedStreamAudio[trackKey]) {
        try {
          const audio = this._createStreamAudio(meta);
          audio.load();
          this._preloadedStreamAudio[trackKey] = audio;
        } catch (e) {}
      }
    },

    _scheduleNextTrackPreload(activeKey) {
      if (!prefs.bgmEnabled) return;
      clearTimeout(this._stagedWarmupTimer);
      if (activeKey === "river") {
        this._stagedWarmupTimer = setTimeout(() => {
          this.preloadBgm("natural");
          setTimeout(() => this.preloadBgm("cambrian"), 2400);
        }, 1800);
      } else if (activeKey === "natural") {
        // 等首回合首玩家完成操作后再静默预热中后期曲目，绝不与首回合抢带宽
        this._stagedWarmupTimer = setTimeout(() => {
          this.preloadBgm("predatory");
          setTimeout(() => this.preloadBgm("echoes"), 2500);
        }, 6000);
      }
    },

    _stopIosFallbackAudio() {
      if (!this._iosFallbackAudio) return;
      try {
        this._iosFallbackAudio.pause();
        this._iosFallbackAudio.currentTime = 0;
      } catch (e) {}
      this._iosFallbackAudio = null;
      this._iosFallbackTrackKey = null;
    },

    _stopVoiceImmediate(voice) {
      if (!voice) return;
      if (voice.fadeTimer) {
        clearTimeout(voice.fadeTimer);
        voice.fadeTimer = null;
      }
      if (voice.stopped) return;
      voice.stopped = true;
      try { voice.source.onended = null; } catch (e) {}
      try { voice.source.stop(0); } catch (e) {}
      try { voice.source.disconnect(); } catch (e) {}
      try { voice.gain.disconnect(); } catch (e) {}
    },

    _fadeOutVoices(fadeSec, now) {
      const remaining = [];
      for (const v of this._voices) {
        if (!v || v.stopped) continue;
        if (v.fadeTimer) {
          clearTimeout(v.fadeTimer);
          v.fadeTimer = null;
        }
        try {
          const cur = Math.max(0.0001, v.gain.gain.value);
          v.gain.gain.cancelScheduledValues(now);
          v.gain.gain.setValueAtTime(cur, now);
          v.gain.gain.linearRampToValueAtTime(0.0001, now + fadeSec);
        } catch (e) {}
        v.fadeTimer = setTimeout(() => {
          this._stopVoiceImmediate(v);
          this._voices = this._voices.filter(x => x !== v);
        }, Math.round((fadeSec + 0.08) * 1000));
        remaining.push(v);
      }
      this._voices = remaining;
    },

    _setBgmTrackIosWebAudio(trackKey, opts = {}) {
      const meta = BGM_TRACKS[trackKey];
      if (!meta) return;
      const forceRestart = Boolean(opts.forceRestart);
      const shouldLoop = typeof opts.loop === "boolean" ? opts.loop : Boolean(meta.loop);
      const fadeSec = typeof opts.fadeSec === "number" ? Math.max(0.05, opts.fadeSec) : DEFAULT_CROSSFADE_SEC;

      if (!this.init()) return;

      if (this._activeTrackKey === trackKey && !forceRestart) {
        if (!shouldLoop) return;
        if (this._bgmRunning && this._currentVoice && !this._currentVoice.stopped) return;
      }

      const seq = ++this._transitionSeq;
      const prevActive = this._activeTrackKey;

      const startDecodedTrack = () => {
        if (this._transitionSeq !== seq || !prefs.bgmEnabled) return;
        if (!this.ctx || this.ctx.state !== "running") {
          this._bgmPendingStart = true;
          this._bgmRunning = false;
          this._notify();
          return;
        }

        if (this.bgmBus) {
          this.bgmBus.gain.cancelScheduledValues(this.ctx.currentTime);
          this.bgmBus.gain.setValueAtTime(prefs.bgmVolume, this.ctx.currentTime);
        }

        this._bgmLoading = !this._buffers[trackKey];
        this._notify();

        // iOS 秒开混合引擎：若尚未解码完成且处于用户手势内，立即用原生 <audio> 流式起播（~200ms出声），
        // 后台完成 decodeAudioData 后在相同播放进度无缝接管至 Web Audio（保留音量调节与交叉淡化）
        let fallbackStarted = false;
        if (!this._buffers[trackKey] && opts.fromGesture && global.Audio) {
          this._stopIosFallbackAudio();
          try {
            const streamAudio = this._preloadedStreamAudio[trackKey] || this._createStreamAudio(meta);
            delete this._preloadedStreamAudio[trackKey];
            streamAudio.loop = shouldLoop;
            try { streamAudio.currentTime = 0; } catch (e) {}
            const playP = streamAudio.play();
            this._iosFallbackAudio = streamAudio;
            this._iosFallbackTrackKey = trackKey;
            this._activeTrackKey = trackKey;
            fallbackStarted = true;
            if (playP && typeof playP.then === "function") {
              playP.then(() => {
                if (this._transitionSeq === seq && this._iosFallbackAudio === streamAudio) {
                  this._bgmLoading = false;
                  this._bgmRunning = true;
                  this._bgmPendingStart = false;
                  this._notify();
                }
              }).catch(() => {});
            }
          } catch (e) {}
        }

        this._getBgmBuffer(trackKey).then(buffer => {
          if (this._transitionSeq !== seq || !prefs.bgmEnabled) {
            if (this._iosFallbackTrackKey === trackKey) this._stopIosFallbackAudio();
            return;
          }
          if (!this.ctx || this.ctx.state !== "running") {
            this._bgmPendingStart = true;
            this._bgmRunning = false;
            this._notify();
            return;
          }

          let startOffset = 0;
          if (this._iosFallbackAudio && this._iosFallbackTrackKey === trackKey) {
            try {
              const curT = Number(this._iosFallbackAudio.currentTime) || 0;
              if (curT > 0.05 && buffer.duration > 0) {
                startOffset = shouldLoop ? (curT % buffer.duration) : Math.min(curT, Math.max(0, buffer.duration - 0.1));
              }
            } catch (e) {}
            this._stopIosFallbackAudio();
          }

          const now = this.ctx.currentTime;
          this._fadeOutVoices(fadeSec, now);

          const source = this.ctx.createBufferSource();
          source.buffer = buffer;
          source.loop = shouldLoop;

          const gain = this.ctx.createGain();
          const inFade = fallbackStarted ? 0.24 : (prevActive ? fadeSec : Math.min(fadeSec, 0.35));
          gain.gain.setValueAtTime(fallbackStarted ? 0.2 : 0.0001, now);
          gain.gain.linearRampToValueAtTime(1.0, now + inFade);

          source.connect(gain);
          gain.connect(this.bgmBus);

          const voice = { key: trackKey, meta, source, gain, fadeTimer: null, stopped: false };
          source.onended = () => {
            if (!voice.stopped) {
              voice.stopped = true;
              this._voices = this._voices.filter(v => v !== voice);
              if (!meta.loop && this._activeTrackKey === trackKey && this._currentVoice === voice) {
                this._bgmRunning = false;
                this._notify();
              }
            }
          };

          source.start(0, startOffset);
          this._voices.push(voice);
          this._currentVoice = voice;
          this._activeTrackKey = trackKey;
          this._bgmPendingStart = false;
          this._bgmLoading = false;
          this._bgmRunning = true;
          this._scheduleNextTrackPreload(trackKey);
          this._notify();
        }).catch(() => {
          if (this._transitionSeq === seq && prefs.bgmEnabled) {
            this._bgmLoading = false;
            this._bgmRunning = false;
            this._bgmPendingStart = true;
            this._notify();
          }
        });
      };

      if (this.ctx.state !== "running") {
        this._bgmPendingStart = true;
        this._notify();
        if (opts.fromGesture) {
          this._unlockIosAudioContext();
          try {
            this.ctx.resume().then(() => {
              if (this.ctx && this.ctx.state === "running") {
                startDecodedTrack();
              }
            }).catch(() => {});
          } catch (e) {}
        }
        return;
      }

      startDecodedTrack();
    },

    unlockAndAutoStartBgm() {
      this.init();
      this._unlockIosAudioContext();
      if (!prefs.bgmEnabled) return;
      if (!this._activeTrackKey || this._bgmPendingStart || !this._bgmRunning) {
        this.setBgmTrack(this._desiredTrackKey, { fadeSec: 0.35, fromGesture: true });
      }
    },

    /**
     * 核心切歌方法：严格单曲激活 + 平滑交叉淡化（Crossfade）
     */
    setBgmTrack(trackKey, opts = {}) {
      const meta = BGM_TRACKS[trackKey];
      if (!meta) return;

      this._desiredTrackKey = trackKey;

      if (!prefs.bgmEnabled) {
        this._pauseAllDecksImmediate();
        this._activeTrackKey = null;
        this._bgmRunning = false;
        this._bgmPendingStart = false;
        this._notify();
        return;
      }

      if (this._isIosLike()) {
        this._setBgmTrackIosWebAudio(trackKey, opts);
      } else {
        this._setBgmTrackStreaming(trackKey, opts);
      }
    },

    /**
     * 权威场景音乐判定器（严格优先级）：
     * 剧情战役 → Cambian Depths（循环，包含剧情结局）
     * 1) 结算条件 / 结算界面 → Echoes of Life（单次）
     * 2) 主界面 / 等待区 → The River of Life（循环）
     * 3) 对局进行中：存活 ≤ 4 或食物链崩溃 → Predatory Pulse（循环），否则 → Natural Selection（循环）
     */
    resolveTrackForState(snap, viewName = "lobby") {
      if (snap?.code === "CAMPAIGN") {
        if (global.StoryCampaign && typeof global.StoryCampaign.getActiveBgmTrack === "function") {
          return global.StoryCampaign.getActiveBgmTrack();
        }
        if (global.StoryCampaign && typeof global.StoryCampaign.isSilurian === "function" && global.StoryCampaign.isSilurian()) {
          return "silurian";
        }
        if (global.StoryCampaign && typeof global.StoryCampaign.isOrdovician === "function" && global.StoryCampaign.isOrdovician()) {
          return "ordovician";
        }
        return "cambrian";
      }
      if (viewName === "gameover" || snap?.status === "ended" || snap?.game?.winType) {
        return "echoes";
      }
      if (!snap || viewName === "lobby" || viewName === "waiting" || snap.status === "waiting") {
        return "river";
      }
      if (snap.status === "playing" && snap.game) {
        const players = Array.isArray(snap.game.players) ? snap.game.players : [];
        const aliveCount = players.filter(p => p.alive).length;
        const hasCollapse = (snap.game.carnivoreCollapseRound !== null && snap.game.carnivoreCollapseRound !== undefined)
          || (snap.game.herbivoreCollapseRound !== null && snap.game.herbivoreCollapseRound !== undefined);
        if ((players.length > 0 && aliveCount <= 4) || hasCollapse) {
          return "predatory";
        }
        return "natural";
      }
      return "river";
    },

    syncBgmForGameState(snap, viewName = "lobby") {
      const nextTrack = this.resolveTrackForState(snap, viewName);
      // 接收新回合快照时，保留正在加载的同一首曲目。
      if (this._desiredTrackKey === nextTrack && (this._bgmLoading || this._decodePromises[nextTrack])) {
        return nextTrack;
      }
      const enteringGameOver = (nextTrack === "echoes" && this._activeTrackKey !== "echoes");
      this.setBgmTrack(nextTrack, { forceRestart: enteringGameOver });
      return nextTrack;
    },

    _pauseAllDecksImmediate() {
      this._stopIosFallbackAudio();
      for (const v of this._voices) {
        this._stopVoiceImmediate(v);
      }
      this._voices = [];
      this._currentVoice = null;

      for (const k of Object.keys(this._streamDecks)) {
        const d = this._streamDecks[k];
        if (!d) continue;
        this._cancelStreamRamp(d);
        if (d.stallTimer) { clearTimeout(d.stallTimer); d.stallTimer = null; }
        d.fadeLevel = 0;
        d.lastVolume = -1;
        try { d.audio.pause(); } catch (e) {}
      }
    },

    startBgm() {
      if (!prefs.bgmEnabled) return;
      this.setBgmTrack(this._desiredTrackKey || "river", { fadeSec: 1.0, fromGesture: true });
    },

    stopBgm() {
      this._stopIosFallbackAudio();
      this._bgmPendingStart = false;
      this._bgmLoading = false;
      this._bgmRunning = false;
      this._activeTrackKey = null;
      this._currentVoice = null;
      this._transitionSeq++;
      const fadeOutSec = 0.45;
      if (this.ctx && this.ctx.state === "running") {
        this._fadeOutVoices(fadeOutSec, this.ctx.currentTime);
      } else {
        for (const v of this._voices) this._stopVoiceImmediate(v);
        this._voices = [];
      }
      for (const k of Object.keys(this._streamDecks)) {
        const d = this._streamDecks[k];
        if (!d) continue;
        if (!d.audio.paused) {
          this._rampStreamDeck(d, 0, fadeOutSec, () => {
            if (!prefs.bgmEnabled || this._activeTrackKey !== k) {
              try { d.audio.pause(); } catch (e) {}
            }
          });
        }
      }
      this._notify();
    },

    setSfxEnabled(flag) {
      prefs.sfxEnabled = Boolean(flag);
      savePrefs(prefs);
      if (this.sfxBus && this.ctx) {
        const now = this.ctx.currentTime;
        this.sfxBus.gain.cancelScheduledValues(now);
        this.sfxBus.gain.setTargetAtTime(prefs.sfxEnabled ? prefs.sfxVolume : 0, now, 0.02);
      }
      this._notify();
    },

    setSfxVolume(vol) {
      prefs.sfxVolume = Math.max(0, Math.min(1, Number(vol) || 0));
      savePrefs(prefs);
      if (this.sfxBus && this.ctx && prefs.sfxEnabled) {
        this.sfxBus.gain.setTargetAtTime(prefs.sfxVolume, this.ctx.currentTime, 0.03);
      }
      this._notify();
    },

    setBgmEnabled(flag) {
      prefs.bgmEnabled = Boolean(flag);
      savePrefs(prefs);
      if (prefs.bgmEnabled) {
        this.init();
        if (this.bgmBus && this.ctx) {
          this.bgmBus.gain.cancelScheduledValues(this.ctx.currentTime);
          this.bgmBus.gain.setTargetAtTime(prefs.bgmVolume, this.ctx.currentTime, 0.04);
        }
        this.setBgmTrack(this._desiredTrackKey || "river", { fadeSec: 0.9, fromGesture: true });
      } else {
        this.stopBgm();
      }
      this._notify();
    },

    setBgmVolume(vol) {
      prefs.bgmVolume = Math.max(0, Math.min(1, Number(vol) || 0));
      savePrefs(prefs);
      if (this.bgmBus && this.ctx && prefs.bgmEnabled) {
        this.bgmBus.gain.setTargetAtTime(prefs.bgmVolume, this.ctx.currentTime, 0.05);
      }
      for (const k of Object.keys(this._streamDecks)) {
        this._applyStreamDeckVolume(this._streamDecks[k]);
      }
      this._notify();
    },

    _rampStreamDuck(targetMult, durationMs = 140) {
      if (this._duckRaf && typeof cancelAnimationFrame === "function") {
        cancelAnimationFrame(this._duckRaf);
        this._duckRaf = 0;
      }
      const fromMult = this._duckMultiplier;
      const applyAll = (force = false) => {
        for (const k of Object.keys(this._streamDecks)) {
          const d = this._streamDecks[k];
          if (d && !d.audio.paused) this._applyStreamDeckVolume(d, force);
        }
      };
      if (Math.abs(targetMult - fromMult) < 0.005 || durationMs <= 30 || typeof requestAnimationFrame !== "function") {
        this._duckMultiplier = targetMult;
        applyAll(true);
        return;
      }
      const nowFn = () => (typeof performance !== "undefined" ? performance.now() : Date.now());
      const startTime = nowFn();
      let lastStep = startTime;
      const step = () => {
        const now = nowFn();
        const ratio = Math.min(1, (now - startTime) / durationMs);
        if (ratio >= 1) {
          this._duckRaf = 0;
          this._duckMultiplier = targetMult;
          applyAll(true);
          return;
        }
        if (now - lastStep >= 40) {
          lastStep = now;
          this._duckMultiplier = fromMult + (targetMult - fromMult) * ratio;
          applyAll(false);
        }
        this._duckRaf = requestAnimationFrame(step);
      };
      this._duckRaf = requestAnimationFrame(step);
    },

    // 从后台切回前台时自动恢复被移动端系统暂停/卡住的音频上下文与流式 BGM
    resumeIfInterrupted() {
      if (this.ctx && this.ctx.state !== "running") {
        try { this.ctx.resume().catch(() => {}); } catch (e) {}
      }
      if (!prefs.bgmEnabled || !this._activeTrackKey) return;
      if (!this._isIosLike()) {
        const deck = this._streamDecks[this._activeTrackKey];
        if (deck && deck.audio && deck.audio.paused && !deck.audio.ended) {
          try {
            const p = deck.audio.play();
            if (p && typeof p.catch === "function") {
              p.catch(() => {
                this._bgmPendingStart = true;
                this._notify();
              });
            }
          } catch (e) {}
        }
      }
    },

    // 大型事件/技能发生时平滑压低背景音乐，突出冲击力
    duckBgm(amount = 0.45, holdSec = 1.1) {
      if (!this._bgmRunning) return;
      const duckTarget = Math.max(0.22, 1 - amount);

      if (this.bgmDuckGain && this.ctx) {
        const now = this.ctx.currentTime;
        this.bgmDuckGain.gain.cancelScheduledValues(now);
        this.bgmDuckGain.gain.setTargetAtTime(duckTarget, now, 0.04);
      }

      this._rampStreamDuck(duckTarget, 110);

      clearTimeout(this._duckReleaseTimer);
      this._duckReleaseTimer = setTimeout(() => {
        if (this.bgmDuckGain && this.ctx) {
          this.bgmDuckGain.gain.setTargetAtTime(1.0, this.ctx.currentTime, 0.35);
        }
        this._rampStreamDuck(1.0, 420);
      }, Math.max(200, holdSec * 1000));
    },

    // ========================================================================
    // 底层合成原语（供 24 技能与 14 地质事件音效共享）
    // ========================================================================
    _tone({
      type = "sine", freq = 440, freqEnd = null, start = 0, dur = 0.25,
      gain = 0.18, attack = 0.008, decay = null, detune = 0,
      filterType = null, filterFreq = 2400, filterFreqEnd = null, filterQ = 1.0,
      pan = 0, distort = null, dest = null
    }) {
      this._ensureSfxNodes();
      const ctx = this.ctx;
      const t0 = start || ctx.currentTime;
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(20, freq), t0);
      if (freqEnd !== null && freqEnd > 0) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t0 + Math.max(0.015, dur));
      }
      if (detune) osc.detune.setValueAtTime(detune, t0);

      let node = osc;
      if (distort && this.curves && this.curves[distort]) {
        const shaper = ctx.createWaveShaper();
        shaper.curve = this.curves[distort];
        shaper.oversample = "2x";
        node.connect(shaper);
        node = shaper;
      }

      if (filterType) {
        const flt = ctx.createBiquadFilter();
        flt.type = filterType;
        flt.frequency.setValueAtTime(Math.max(30, filterFreq), t0);
        if (filterFreqEnd !== null) {
          flt.frequency.exponentialRampToValueAtTime(Math.max(30, filterFreqEnd), t0 + Math.max(0.02, dur));
        }
        flt.Q.setValueAtTime(filterQ, t0);
        node.connect(flt);
        node = flt;
      }

      const env = ctx.createGain();
      const atk = Math.min(attack, dur * 0.45);
      env.gain.setValueAtTime(0.0001, t0);
      env.gain.linearRampToValueAtTime(Math.max(0.0002, gain), t0 + Math.max(0.003, atk));
      const relTime = decay !== null ? t0 + atk + decay : t0 + dur;
      env.gain.exponentialRampToValueAtTime(0.0001, Math.max(t0 + atk + 0.01, relTime));
      node.connect(env);

      let out = env;
      if (pan !== 0 && ctx.createStereoPanner) {
        const panner = ctx.createStereoPanner();
        panner.pan.setValueAtTime(Math.max(-1, Math.min(1, pan)), t0);
        env.connect(panner);
        out = panner;
      }
      out.connect(dest || this.sfxBus);

      osc.onended = () => {
        try { osc.disconnect(); } catch (e) {}
        try { out.disconnect(); } catch (e) {}
      };
      osc.start(t0);
      osc.stop(Math.max(t0 + dur, relTime) + 0.03);
    },

    _noise({
      color = "white", start = 0, dur = 0.25, gain = 0.2,
      attack = 0.005, filterType = "bandpass", filterFreq = 1200,
      filterFreqEnd = null, filterQ = 1.2, pan = 0, distort = null, dest = null
    }) {
      this._ensureSfxNodes(true);
      if (!this.noise) return;
      const ctx = this.ctx;
      const t0 = start || ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = this.noise[color] || this.noise.white;
      src.loop = true;

      let node = src;
      if (distort && this.curves[distort]) {
        const shaper = ctx.createWaveShaper();
        shaper.curve = this.curves[distort];
        node.connect(shaper);
        node = shaper;
      }

      if (filterType) {
        const flt = ctx.createBiquadFilter();
        flt.type = filterType;
        flt.frequency.setValueAtTime(Math.max(30, filterFreq), t0);
        if (filterFreqEnd !== null) {
          flt.frequency.exponentialRampToValueAtTime(Math.max(30, filterFreqEnd), t0 + Math.max(0.02, dur));
        }
        flt.Q.setValueAtTime(filterQ, t0);
        node.connect(flt);
        node = flt;
      }

      const env = ctx.createGain();
      const atk = Math.min(attack, dur * 0.45);
      env.gain.setValueAtTime(0.0001, t0);
      env.gain.linearRampToValueAtTime(Math.max(0.0002, gain), t0 + Math.max(0.003, atk));
      env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      node.connect(env);

      let out = env;
      if (pan !== 0 && ctx.createStereoPanner) {
        const panner = ctx.createStereoPanner();
        panner.pan.setValueAtTime(Math.max(-1, Math.min(1, pan)), t0);
        env.connect(panner);
        out = panner;
      }
      out.connect(dest || this.sfxBus);

      src.onended = () => {
        try { src.disconnect(); } catch (e) {}
        try { out.disconnect(); } catch (e) {}
      };
      const offset = Math.random() * 1.2;
      src.start(t0, offset);
      src.stop(t0 + dur + 0.04);
    },

    _fmBell({
      freq = 523.25, modRatio = 2.0, modIndex = 120, start = 0, dur = 0.8,
      gain = 0.14, attack = 0.005, pan = 0, dest = null
    }) {
      const ctx = this.ctx;
      const t0 = start || ctx.currentTime;
      const carrier = ctx.createOscillator();
      const mod = ctx.createOscillator();
      const modGain = ctx.createGain();
      const env = ctx.createGain();

      carrier.type = "sine";
      carrier.frequency.setValueAtTime(freq, t0);
      mod.type = "sine";
      mod.frequency.setValueAtTime(freq * modRatio, t0);

      modGain.gain.setValueAtTime(modIndex, t0);
      modGain.gain.exponentialRampToValueAtTime(1, t0 + dur * 0.75);

      env.gain.setValueAtTime(0.0001, t0);
      env.gain.linearRampToValueAtTime(gain, t0 + attack);
      env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

      mod.connect(modGain);
      modGain.connect(carrier.frequency);
      carrier.connect(env);

      if (pan !== 0 && ctx.createStereoPanner) {
        const p = ctx.createStereoPanner();
        p.pan.setValueAtTime(pan, t0);
        env.connect(p);
        p.connect(dest || this.sfxBus);
      } else {
        env.connect(dest || this.sfxBus);
      }

      carrier.start(t0);
      mod.start(t0);
      carrier.stop(t0 + dur + 0.04);
      mod.stop(t0 + dur + 0.04);
    },

    _subImpact(t0, peakFreq = 115, endFreq = 32, dur = 0.55, gain = 0.42) {
      this._tone({
        type: "sine", freq: peakFreq, freqEnd: endFreq, start: t0, dur,
        gain, attack: 0.004
      });
      this._tone({
        type: "triangle", freq: peakFreq * 1.4, freqEnd: endFreq * 1.1, start: t0, dur: dur * 0.65,
        gain: gain * 0.45, attack: 0.003, distort: "soft"
      });
    },

    // ========================================================================
    // 1. 通用 UI / 状态音效（向后兼容 Sound.play(...)）
    // ========================================================================
    play(type) {
      if (!prefs.sfxEnabled) return;
      if (!this.init()) return;
      const now = this.ctx.currentTime;

      if (this._skillSynth[type]) {
        this.playSkill(type);
        return;
      }

      if (type === "click") {
        this._tone({ type: "triangle", freq: 680, freqEnd: 460, start: now, dur: 0.055, gain: 0.09, attack: 0.002 });
        this._noise({ color: "white", start: now, dur: 0.025, gain: 0.045, filterType: "bandpass", filterFreq: 2600, filterQ: 2.5 });
      } else if (type === "chat") {
        this._fmBell({ freq: hz("E5"), modRatio: 2, modIndex: 35, start: now, dur: 0.16, gain: 0.08 });
        this._fmBell({ freq: hz("A5"), modRatio: 2, modIndex: 25, start: now + 0.06, dur: 0.22, gain: 0.07 });
      } else if (type === "alert") {
        this._fmBell({ freq: hz("D5"), modRatio: 1.5, modIndex: 45, start: now, dur: 0.28, gain: 0.12 });
        this._fmBell({ freq: hz("A5"), modRatio: 1.5, modIndex: 35, start: now + 0.1, dur: 0.36, gain: 0.11 });
      } else if (type === "hit") {
        this.playSkill("predation");
      } else if (type === "heal") {
        this.playSkill("photosynthesis");
      } else if (type === "death") {
        this.duckBgm(0.35, 1.0);
        this._tone({ type: "sawtooth", freq: hz("D2"), freqEnd: hz("C#2"), start: now, dur: 1.35, gain: 0.22, attack: 0.04, filterType: "lowpass", filterFreq: 380, filterFreqEnd: 140 });
        this._fmBell({ freq: hz("A2"), modRatio: 1.414, modIndex: 130, start: now, dur: 1.5, gain: 0.16, attack: 0.01 });
        this._noise({ color: "brown", start: now + 0.08, dur: 1.2, gain: 0.16, attack: 0.15, filterType: "lowpass", filterFreq: 420, filterFreqEnd: 110 });
      } else if (type === "win") {
        this.duckBgm(0.45, 2.0);
        const chords = [
          { t: 0.0, notes: ["D4", "A4", "D5", "F#5"], dur: 0.45 },
          { t: 0.38, notes: ["G4", "B4", "D5", "G5"], dur: 0.45 },
          { t: 0.76, notes: ["A4", "C#5", "E5", "A5"], dur: 0.55 },
          { t: 1.18, notes: ["D4", "A4", "D5", "F#5", "A5", "D6"], dur: 1.55 }
        ];
        this._subImpact(now, 90, 42, 0.5, 0.32);
        this._subImpact(now + 1.18, 110, 38, 0.8, 0.38);
        chords.forEach((c, idx) => {
          c.notes.forEach((n, i) => {
            this._tone({
              type: i < 2 ? "sawtooth" : "triangle",
              freq: hz(n), start: now + c.t, dur: c.dur,
              gain: idx === 3 ? 0.11 : 0.09, attack: 0.03,
              filterType: "lowpass", filterFreq: 2400, filterFreqEnd: 1100,
              pan: (i % 2 === 0 ? -0.35 : 0.35)
            });
          });
        });
        ["D5", "F#5", "A5", "D6", "F#6"].forEach((n, i) => {
          this._fmBell({ freq: hz(n), modRatio: 2, modIndex: 50, start: now + 1.2 + i * 0.075, dur: 1.2, gain: 0.09, pan: -0.4 + i * 0.2 });
        });
      }
    },

    // ========================================================================
    // 2. 24 项核心技能 + 衍生机制专属音效合成库
    // ========================================================================
    playSkill(skillKey) {
      if (!prefs.sfxEnabled) return;
      if (!this.init()) return;
      const fn = this._skillSynth[skillKey];
      if (fn) {
        try { fn.call(this, this.ctx.currentTime); } catch (e) {}
      } else {
        this.play("click");
      }
    },

    playActionEvent(act, game) {
      if (!act) return;
      if (act.sfx && this._skillSynth[act.sfx]) {
        this.playSkill(act.sfx);
        return;
      }
      const t = act.animType || "";
      if (this._skillSynth[t]) {
        this.playSkill(t);
        return;
      }
      const lbl = String(act.label || "");
      if (lbl.includes("潜行伏击")) return this.playSkill("stealth_ambush");
      if (lbl.includes("贝壳")) return this.playSkill("shell_block");
      if (lbl.includes("天然驱虫剂")) return this.playSkill("natural_repellent");
      if (lbl.includes("毒素")) return this.playSkill("release_toxin");
      if (lbl.includes("似然竞争")) return this.playSkill("apparent_competition");
      if (lbl.includes("宿主继任")) return this.playSkill("host_succession");
      if (lbl.includes("宿主转换")) return this.playSkill("host_switch");
      if (lbl.includes("锁定终宿主")) return this.playSkill("host_lock");
      if (lbl.includes("育幼寄生")) return this.playSkill("brood_parasitism");
      if (lbl.includes("寄生特化")) return this.playSkill("parasitic_spec");
      if (lbl.includes("捕食宿主")) return this.playSkill("parasite_feed");
      if (lbl.includes("专性")) return this.playSkill("symbiosis_obligate");
      if (lbl.includes("兼性") || act.symbol === "bond") return this.playSkill("symbiosis_facultative");
      if (lbl.includes("25%免伤")) return this.playSkill("angiosperm_evade");
      if (lbl.includes("闪避成功")) return this.playSkill("annelid_evade");
      if (lbl.includes("防御")) return this.playSkill("defend");
      if (lbl.includes("捕食")) {
        const actor = game?.players?.find(p => p.pid === act.actorPid);
        return this.playSkill(global.GameIds?.isPlant(actor) ? "carnivore_plant" : "predation");
      }
      if (act.kind === "attack" || act.kind === "compete") return this.playSkill("predation");
      if (act.kind === "heal") return this.playSkill("photosynthesis");
      this.play("alert");
    },

    _skillSynth: {
      photosynthesis(now) {
        const notes = ["D5", "F#5", "A5", "C#6", "E6", "A6"];
        notes.forEach((n, i) => {
          const t = now + i * 0.055;
          this._tone({ type: "triangle", freq: hz(n), start: t, dur: 0.65, gain: 0.11, attack: 0.006, pan: -0.45 + i * 0.18 });
          this._fmBell({ freq: hz(n), modRatio: 3, modIndex: 35, start: t, dur: 0.55, gain: 0.06, pan: 0.45 - i * 0.18 });
        });
        ["D4", "A4", "F#5"].forEach(n => {
          this._tone({ type: "sine", freq: hz(n), start: now, dur: 0.95, gain: 0.065, attack: 0.14 });
        });
      },

      predation(now) {
        this.duckBgm(0.32, 0.7);
        this._tone({
          type: "sawtooth", freq: 155, freqEnd: 58, start: now, dur: 0.26,
          gain: 0.24, attack: 0.012, distort: "brutal",
          filterType: "bandpass", filterFreq: 680, filterFreqEnd: 210, filterQ: 2.2
        });
        this._subImpact(now + 0.04, 130, 34, 0.34, 0.42);
        this._noise({
          color: "white", start: now + 0.045, dur: 0.16, gain: 0.3,
          attack: 0.002, filterType: "bandpass", filterFreq: 1950, filterFreqEnd: 520, filterQ: 1.4, distort: "brutal"
        });
        this._noise({
          color: "white", start: now + 0.14, dur: 0.09, gain: 0.24,
          attack: 0.002, filterType: "highpass", filterFreq: 1600, filterQ: 1.8
        });
        this._tone({ type: "square", freq: 310, freqEnd: 92, start: now + 0.13, dur: 0.11, gain: 0.14, attack: 0.003, filterType: "lowpass", filterFreq: 950 });
      },

      parasite_feed(now) {
        this._tone({ type: "sawtooth", freq: 240, freqEnd: 98, start: now, dur: 0.38, gain: 0.15, attack: 0.02, filterType: "bandpass", filterFreq: 900, filterFreqEnd: 260, filterQ: 4.5 });
        this._noise({ color: "pink", start: now + 0.04, dur: 0.32, gain: 0.2, attack: 0.02, filterType: "bandpass", filterFreq: 1400, filterFreqEnd: 480, filterQ: 3.8 });
        for (let i = 0; i < 3; i++) {
          this._tone({ type: "sine", freq: 110 + i * 28, freqEnd: 75, start: now + i * 0.11, dur: 0.12, gain: 0.16, attack: 0.01 });
        }
      },

      defend(now) {
        this._subImpact(now, 140, 58, 0.22, 0.28);
        this._fmBell({ freq: 420, modRatio: 2.76, modIndex: 220, start: now, dur: 0.42, gain: 0.19, attack: 0.003 });
        this._fmBell({ freq: 635, modRatio: 1.82, modIndex: 140, start: now + 0.02, dur: 0.38, gain: 0.12, attack: 0.004 });
        this._noise({ color: "white", start: now, dur: 0.07, gain: 0.18, attack: 0.002, filterType: "bandpass", filterFreq: 2800, filterQ: 2.0 });
      },

      competition(now) {
        this.duckBgm(0.3, 0.85);
        const clicks = [0, 0.055, 0.105, 0.15, 0.195];
        clicks.forEach((dt, i) => {
          const f = 980 + (i % 3) * 260 + Math.random() * 140;
          this._tone({ type: "triangle", freq: f, freqEnd: f * 0.65, start: now + dt, dur: 0.04, gain: 0.13, attack: 0.002, pan: (i % 2 ? 0.35 : -0.35) });
          this._noise({ color: "white", start: now + dt, dur: 0.028, gain: 0.09, filterType: "bandpass", filterFreq: 2400 + i * 250, filterQ: 3 });
        });
        const hit = now + 0.27;
        this._subImpact(hit, 125, 36, 0.42, 0.4);
        this._noise({ color: "white", start: hit, dur: 0.2, gain: 0.28, attack: 0.002, filterType: "bandpass", filterFreq: 1450, filterFreqEnd: 380, filterQ: 1.5, distort: "brutal" });
        this._tone({ type: "sawtooth", freq: hz("D3"), start: hit, dur: 0.42, gain: 0.14, attack: 0.015, filterType: "lowpass", filterFreq: 1600, filterFreqEnd: 420, pan: -0.3 });
        this._tone({ type: "sawtooth", freq: hz("Eb3"), start: hit + 0.01, dur: 0.42, gain: 0.14, attack: 0.015, filterType: "lowpass", filterFreq: 1600, filterFreqEnd: 420, pan: 0.3 });
      },

      brood_parasitism(now) {
        for (let i = 0; i < 6; i++) {
          this._tone({ type: "sawtooth", freq: 720 + (i % 2) * 110, start: now + i * 0.032, dur: 0.04, gain: 0.075, attack: 0.003, filterType: "bandpass", filterFreq: 1900, filterQ: 3.5 });
        }
        const sting = now + 0.19;
        this._tone({ type: "sawtooth", freq: 1850, freqEnd: 290, start: sting, dur: 0.14, gain: 0.2, attack: 0.002, distort: "soft" });
        this._noise({ color: "white", start: sting, dur: 0.06, gain: 0.18, filterType: "highpass", filterFreq: 3200 });
        this._tone({ type: "triangle", freq: 92, freqEnd: 64, start: sting + 0.04, dur: 0.48, gain: 0.18, attack: 0.03, filterType: "lowpass", filterFreq: 320 });
      },

      competitive_release(now) {
        ["G3", "D4", "G4", "B4"].forEach((n, i) => {
          this._tone({
            type: i < 2 ? "sawtooth" : "triangle", freq: hz(n), start: now, dur: 0.85,
            gain: 0.09, attack: 0.08, filterType: "lowpass", filterFreq: 1800, filterFreqEnd: 2600,
            pan: -0.3 + i * 0.2
          });
        });
        ["D5", "G5", "B5", "D6"].forEach((n, i) => {
          this._fmBell({ freq: hz(n), modRatio: 2, modIndex: 40, start: now + 0.12 + i * 0.07, dur: 0.65, gain: 0.095, pan: -0.35 + i * 0.23 });
        });
      },

      hatch_egg(now) {
        this.duckBgm(0.25, 0.9);
        [0, 0.11, 0.21].forEach((dt, i) => {
          this._noise({ color: "white", start: now + dt, dur: 0.032, gain: 0.22 + i * 0.04, attack: 0.001, filterType: "bandpass", filterFreq: 2600 + i * 500, filterQ: 2.8 });
          this._tone({ type: "triangle", freq: 900 + i * 240, freqEnd: 320, start: now + dt, dur: 0.035, gain: 0.12, attack: 0.001 });
        });
        const bloom = now + 0.30;
        const chord = ["C5", "E5", "G5", "B5", "D6", "G6"];
        chord.forEach((n, i) => {
          this._fmBell({ freq: hz(n), modRatio: 2, modIndex: 45, start: bloom + i * 0.055, dur: 0.95, gain: 0.1, pan: -0.4 + i * 0.16 });
        });
        ["C4", "G4", "E5"].forEach(n => {
          this._tone({ type: "sine", freq: hz(n), start: bloom, dur: 1.05, gain: 0.08, attack: 0.08 });
        });
      },

      symbiosis_facultative(now) {
        const leftNotes = ["F4", "A4", "C5", "F5"];
        const rightNotes = ["C5", "E5", "G5", "A5"];
        leftNotes.forEach((n, i) => {
          this._tone({ type: "triangle", freq: hz(n), start: now + i * 0.09, dur: 0.42, gain: 0.12, attack: 0.01, pan: -0.5 });
        });
        rightNotes.forEach((n, i) => {
          this._fmBell({ freq: hz(n), modRatio: 2, modIndex: 28, start: now + 0.045 + i * 0.09, dur: 0.48, gain: 0.09, pan: 0.5 });
        });
      },

      symbiosis_obligate(now) {
        this.duckBgm(0.32, 1.1);
        this._fmBell({ freq: hz("D4"), modRatio: 2.0, modIndex: 110, start: now, dur: 1.45, gain: 0.18, pan: -0.25 });
        this._fmBell({ freq: hz("A4"), modRatio: 2.0, modIndex: 95, start: now + 0.06, dur: 1.4, gain: 0.16, pan: 0.25 });
        this._fmBell({ freq: hz("D5"), modRatio: 3.0, modIndex: 65, start: now + 0.14, dur: 1.35, gain: 0.12 });
        ["D3", "A3", "F#4", "D5"].forEach((n, i) => {
          this._tone({
            type: "triangle", freq: hz(n), start: now + 0.1, dur: 1.35, gain: 0.09,
            attack: 0.18, filterType: "lowpass", filterFreq: 1900, pan: -0.35 + i * 0.23
          });
        });
      },

      apparent_competition(now) {
        this._tone({ type: "sawtooth", freq: 380, freqEnd: 1450, start: now, dur: 0.11, gain: 0.15, attack: 0.004, filterType: "bandpass", filterFreq: 1400, filterQ: 2.4 });
        this._noise({ color: "white", start: now + 0.09, dur: 0.09, gain: 0.25, attack: 0.002, filterType: "highpass", filterFreq: 2200, distort: "soft" });
        const hit = now + 0.16;
        this._subImpact(hit, 118, 40, 0.28, 0.34);
        this._tone({ type: "sawtooth", freq: hz("F#3"), freqEnd: hz("F3"), start: hit, dur: 0.26, gain: 0.18, attack: 0.005, distort: "brutal", filterType: "lowpass", filterFreq: 1300 });
        this._tone({ type: "sawtooth", freq: hz("G3"), freqEnd: hz("F#3"), start: hit + 0.01, dur: 0.25, gain: 0.14, attack: 0.005, filterType: "lowpass", filterFreq: 1500 });
      },

      bird_fly(now) {
        [0, 0.11, 0.22].forEach((dt, i) => {
          this._noise({
            color: "pink", start: now + dt, dur: 0.13, gain: 0.22 - i * 0.03,
            attack: 0.025, filterType: "bandpass", filterFreq: 620 + i * 240, filterFreqEnd: 1650 + i * 300, filterQ: 1.8,
            pan: -0.4 + i * 0.4
          });
        });
        this._tone({ type: "sine", freq: 920, freqEnd: 1880, start: now + 0.08, dur: 0.36, gain: 0.09, attack: 0.05 });
        this._tone({ type: "triangle", freq: 1380, freqEnd: 2480, start: now + 0.16, dur: 0.32, gain: 0.06, attack: 0.04 });
      },

      reproduce(now) {
        this._subImpact(now, 88, 42, 0.18, 0.32);
        this._subImpact(now + 0.17, 98, 44, 0.22, 0.28);
        const notes = ["G4", "A4", "B4", "D5", "E5", "G5", "B5"];
        notes.forEach((n, i) => {
          const t = now + 0.24 + i * 0.058;
          this._tone({ type: "triangle", freq: hz(n), start: t, dur: 0.58, gain: 0.1, attack: 0.008, pan: -0.45 + i * 0.15 });
          if (i >= 3) this._fmBell({ freq: hz(n), modRatio: 2, modIndex: 30, start: t, dur: 0.5, gain: 0.065 });
        });
      },

      migrate(now) {
        this._noise({
          color: "pink", start: now, dur: 0.85, gain: 0.22, attack: 0.12,
          filterType: "bandpass", filterFreq: 380, filterFreqEnd: 1450, filterQ: 1.6
        });
        this._tone({ type: "sawtooth", freq: hz("D4"), start: now + 0.08, dur: 0.34, gain: 0.12, attack: 0.05, filterType: "lowpass", filterFreq: 1100, filterFreqEnd: 1700, pan: -0.25 });
        this._tone({ type: "sawtooth", freq: hz("A4"), start: now + 0.32, dur: 0.58, gain: 0.13, attack: 0.06, filterType: "lowpass", filterFreq: 1300, filterFreqEnd: 1950, pan: 0.25 });
        this._tone({ type: "triangle", freq: hz("D5"), start: now + 0.45, dur: 0.5, gain: 0.08, attack: 0.08 });
      },

      root_expansion(now) {
        this._noise({ color: "brown", start: now, dur: 0.45, gain: 0.3, attack: 0.03, filterType: "lowpass", filterFreq: 260, filterFreqEnd: 95 });
        [0.08, 0.16, 0.23].forEach((dt, i) => {
          this._noise({ color: "white", start: now + dt, dur: 0.055, gain: 0.2, attack: 0.002, filterType: "bandpass", filterFreq: 780 + i * 320, filterQ: 3.2, distort: "soft" });
          this._tone({ type: "sawtooth", freq: 180 + i * 55, freqEnd: 82, start: now + dt, dur: 0.09, gain: 0.14, attack: 0.003, filterType: "lowpass", filterFreq: 680 });
        });
        this._tone({ type: "triangle", freq: 240, freqEnd: 587, start: now + 0.28, dur: 0.38, gain: 0.12, attack: 0.04, filterType: "bandpass", filterFreq: 900, filterQ: 1.5 });
      },

      release_toxin(now) {
        this._noise({
          color: "white", start: now, dur: 0.52, gain: 0.24, attack: 0.015,
          filterType: "bandpass", filterFreq: 3400, filterFreqEnd: 920, filterQ: 2.8
        });
        for (let i = 0; i < 6; i++) {
          const t = now + 0.05 + i * 0.065;
          const base = 280 + (i % 3) * 140;
          this._tone({ type: "sine", freq: base, freqEnd: base * 1.85, start: t, dur: 0.06, gain: 0.11, attack: 0.005, pan: -0.4 + i * 0.16 });
        }
        this._tone({ type: "sawtooth", freq: hz("F#4"), freqEnd: hz("C4"), start: now + 0.04, dur: 0.36, gain: 0.13, attack: 0.01, filterType: "bandpass", filterFreq: 1200, filterQ: 2.5 });
      },

      parasitic_spec(now) {
        this.duckBgm(0.4, 1.2);
        ["D4", "F#4", "A4"].forEach((n, i) => {
          this._tone({
            type: "sawtooth", freq: hz(n), freqEnd: hz(n) * 0.58, start: now, dur: 0.95,
            gain: 0.12, attack: 0.03, distort: "soft",
            filterType: "lowpass", filterFreq: 2200, filterFreqEnd: 280, pan: -0.35 + i * 0.35
          });
        });
        this._subImpact(now + 0.25, 95, 32, 0.75, 0.36);
        this._noise({ color: "pink", start: now + 0.15, dur: 0.8, gain: 0.2, attack: 0.08, filterType: "bandpass", filterFreq: 1800, filterFreqEnd: 420, filterQ: 4.5 });
      },

      carnivore_plant(now) {
        this.duckBgm(0.32, 0.75);
        this._noise({ color: "pink", start: now, dur: 0.11, gain: 0.18, attack: 0.01, filterType: "bandpass", filterFreq: 700, filterFreqEnd: 2400, filterQ: 2 });
        const snap = now + 0.1;
        this._subImpact(snap, 145, 36, 0.32, 0.4);
        this._noise({ color: "white", start: snap, dur: 0.14, gain: 0.32, attack: 0.002, filterType: "bandpass", filterFreq: 1650, filterFreqEnd: 450, filterQ: 1.6, distort: "harsh" });
        this._tone({ type: "sawtooth", freq: 220, freqEnd: 62, start: snap, dur: 0.24, gain: 0.22, attack: 0.003, distort: "brutal", filterType: "lowpass", filterFreq: 920 });
        this._noise({ color: "white", start: snap + 0.12, dur: 0.34, gain: 0.14, attack: 0.02, filterType: "highpass", filterFreq: 2600 });
      },

      desperate_counter(now) {
        this.duckBgm(0.42, 0.95);
        this._subImpact(now, 150, 34, 0.42, 0.46);
        this._noise({ color: "white", start: now, dur: 0.22, gain: 0.34, attack: 0.002, filterType: "bandpass", filterFreq: 1900, filterFreqEnd: 420, filterQ: 1.3, distort: "harsh" });
        this._fmBell({ freq: 520, modRatio: 2.38, modIndex: 320, start: now, dur: 0.48, gain: 0.18, attack: 0.002 });
        this._tone({ type: "sawtooth", freq: hz("A3"), start: now + 0.05, dur: 0.55, gain: 0.17, attack: 0.02, distort: "soft", filterType: "lowpass", filterFreq: 1850, filterFreqEnd: 650, pan: -0.3 });
        this._tone({ type: "sawtooth", freq: hz("E4"), start: now + 0.07, dur: 0.55, gain: 0.16, attack: 0.02, distort: "soft", filterType: "lowpass", filterFreq: 2100, filterFreqEnd: 750, pan: 0.3 });
        this._subImpact(now + 0.2, 110, 30, 0.38, 0.38);
      },

      psych_war(now) {
        this.duckBgm(0.3, 0.9);
        this._tone({ type: "sine", freq: 392, freqEnd: 370, start: now, dur: 0.85, gain: 0.16, attack: 0.04, pan: -0.6 });
        this._tone({ type: "sine", freq: 400, freqEnd: 379, start: now, dur: 0.85, gain: 0.16, attack: 0.04, pan: 0.6 });
        this._fmBell({ freq: 784, modRatio: 1.5, modIndex: 90, start: now + 0.06, dur: 0.75, gain: 0.11 });
        this._tone({ type: "triangle", freq: 72, freqEnd: 46, start: now, dur: 0.78, gain: 0.24, attack: 0.05, filterType: "lowpass", filterFreq: 220 });
      },

      natural_repellent(now) {
        this._noise({
          color: "white", start: now, dur: 0.32, gain: 0.24, attack: 0.008,
          filterType: "bandpass", filterFreq: 4200, filterFreqEnd: 1800, filterQ: 2.2
        });
        ["E5", "B5", "F#6"].forEach((n, i) => {
          this._fmBell({ freq: hz(n), modRatio: 2.5, modIndex: 65, start: now + i * 0.045, dur: 0.36, gain: 0.09, pan: -0.3 + i * 0.3 });
        });
      },

      self_clean(now) {
        this._noise({ color: "pink", start: now, dur: 0.26, gain: 0.16, attack: 0.015, filterType: "bandpass", filterFreq: 1600, filterFreqEnd: 3600, filterQ: 2.5 });
        [520, 680, 860, 1080, 1340].forEach((f, i) => {
          this._tone({ type: "sine", freq: f, freqEnd: f * 1.48, start: now + 0.03 + i * 0.055, dur: 0.085, gain: 0.1, attack: 0.004, pan: -0.4 + i * 0.2 });
        });
        this._fmBell({ freq: hz("A5"), modRatio: 2, modIndex: 25, start: now + 0.24, dur: 0.55, gain: 0.085 });
        this._fmBell({ freq: hz("E6"), modRatio: 2, modIndex: 20, start: now + 0.30, dur: 0.55, gain: 0.075 });
      },

      immune_clear(now) {
        this.duckBgm(0.32, 0.95);
        this._noise({ color: "pink", start: now, dur: 0.55, gain: 0.18, attack: 0.03, filterType: "bandpass", filterFreq: 480, filterFreqEnd: 4600, filterQ: 2.6 });
        ["D5", "F#5", "A5", "D6", "A6"].forEach((n, i) => {
          this._fmBell({ freq: hz(n), modRatio: 2, modIndex: 40, start: now + 0.08 + i * 0.055, dur: 0.95, gain: 0.11, pan: -0.4 + i * 0.2 });
        });
        ["D4", "A4"].forEach(n => {
          this._tone({ type: "triangle", freq: hz(n), start: now + 0.05, dur: 0.9, gain: 0.11, attack: 0.06 });
        });
      },

      host_switch(now) {
        this._tone({ type: "sine", freq: 420, freqEnd: 160, start: now, dur: 0.22, gain: 0.15, attack: 0.015, pan: -0.5 });
        this._tone({ type: "sine", freq: 170, freqEnd: 510, start: now + 0.2, dur: 0.24, gain: 0.15, attack: 0.015, pan: 0.5 });
        this._noise({ color: "pink", start: now + 0.05, dur: 0.36, gain: 0.16, attack: 0.03, filterType: "bandpass", filterFreq: 750, filterFreqEnd: 2100, filterQ: 3.5 });
        this._subImpact(now + 0.42, 130, 52, 0.16, 0.24);
      },

      host_succession(now) {
        ["D3", "Ab3", "D4"].forEach((n, i) => {
          this._tone({ type: "sawtooth", freq: hz(n), start: now + i * 0.08, dur: 0.65, gain: 0.11, attack: 0.03, filterType: "lowpass", filterFreq: 1100 });
        });
        this._fmBell({ freq: hz("A4"), modRatio: 1.414, modIndex: 110, start: now + 0.22, dur: 0.7, gain: 0.12 });
      },

      host_lock(now) {
        this._fmBell({ freq: 660, modRatio: 1.5, modIndex: 80, start: now, dur: 0.25, gain: 0.1 });
        this._fmBell({ freq: 495, modRatio: 1.5, modIndex: 90, start: now + 0.16, dur: 0.35, gain: 0.12 });
        this._subImpact(now + 0.16, 100, 48, 0.22, 0.22);
      },

      shell_block(now) {
        this._fmBell({ freq: 880, modRatio: 2.15, modIndex: 95, start: now, dur: 0.36, gain: 0.15, attack: 0.002 });
        this._fmBell({ freq: 1320, modRatio: 1.5, modIndex: 45, start: now + 0.02, dur: 0.32, gain: 0.1 });
        this._subImpact(now, 150, 72, 0.15, 0.2);
      },

      angiosperm_evade(now) {
        this._noise({ color: "pink", start: now, dur: 0.24, gain: 0.14, attack: 0.01, filterType: "highpass", filterFreq: 2200 });
        ["E5", "G#5", "B5"].forEach((n, i) => {
          this._tone({ type: "sine", freq: hz(n), start: now + i * 0.045, dur: 0.32, gain: 0.085, attack: 0.005 });
        });
      },

      annelid_evade(now) {
        this._noise({ color: "brown", start: now, dur: 0.24, gain: 0.22, attack: 0.01, filterType: "bandpass", filterFreq: 420, filterFreqEnd: 150, filterQ: 1.8 });
        this._tone({ type: "triangle", freq: 290, freqEnd: 110, start: now, dur: 0.18, gain: 0.12, attack: 0.005 });
      },

      stealth_ambush(now) {
        this.duckBgm(0.28, 0.85);
        this._noise({
          color: "pink", start: now, dur: 0.34, gain: 0.17, attack: 0.03,
          filterType: "bandpass", filterFreq: 1850, filterFreqEnd: 420, filterQ: 3.2, pan: -0.35
        });
        this._subImpact(now + 0.06, 92, 38, 0.36, 0.34);
        this._tone({
          type: "triangle", freq: hz("F#3"), freqEnd: hz("F3"), start: now + 0.12, dur: 0.52,
          gain: 0.14, attack: 0.04, filterType: "lowpass", filterFreq: 640
        });
        this._fmBell({
          freq: 1180, modRatio: 2.71, modIndex: 135, start: now + 0.16, dur: 0.28,
          gain: 0.11, attack: 0.004, pan: 0.35
        });
        this._noise({
          color: "white", start: now + 0.24, dur: 0.075, gain: 0.22,
          attack: 0.002, filterType: "highpass", filterFreq: 2400, distort: "soft"
        });
      }
    },

    // ========================================================================
    // 3. 14 项地质事件 + 地质年代 + 随机瘟疫 宏大高冲击力音效
    // ========================================================================
    playGeologicalEvent(eventName) {
      if (!prefs.sfxEnabled) return;
      if (!this.init()) return;
      const fn = this._geoSynth[eventName];
      this.duckBgm(0.55, 1.8);
      if (fn) {
        try { fn.call(this, this.ctx.currentTime); } catch (e) {}
      } else {
        this.playEraBanner();
      }
    },

    playEraBanner(eraName = "") {
      if (!prefs.sfxEnabled) return;
      if (!this.init()) return;
      this.duckBgm(0.32, 1.1);
      const now = this.ctx.currentTime;
      const roots = {
        "奥陶纪": "C4", "志留纪": "D4", "泥盆纪": "E4", "石炭纪": "F4",
        "二叠纪": "G4", "三叠纪": "A3", "侏罗纪": "Bb3", "白垩纪": "C4", "寒武纪": "D4"
      };
      const rootHz = hz(roots[eraName] || "D4");
      [1, 1.5, 2].forEach((mult, i) => {
        this._tone({
          type: i === 0 ? "sawtooth" : "triangle",
          freq: rootHz * mult, start: now, dur: 1.15, gain: 0.11 - i * 0.02,
          attack: 0.12, filterType: "lowpass", filterFreq: 1450, filterFreqEnd: 780,
          pan: -0.3 + i * 0.3
        });
      });
      this._fmBell({ freq: rootHz * 2, modRatio: 2, modIndex: 55, start: now + 0.08, dur: 1.1, gain: 0.1 });
      this._subImpact(now, 82, 42, 0.55, 0.25);
    },

    playPlagueBanner() {
      if (!prefs.sfxEnabled) return;
      if (!this.init()) return;
      this.duckBgm(0.48, 1.5);
      const now = this.ctx.currentTime;
      this._subImpact(now, 96, 36, 0.6, 0.35);
      this._tone({ type: "sawtooth", freq: hz("Eb3"), freqEnd: hz("D3"), start: now, dur: 1.25, gain: 0.16, attack: 0.05, distort: "soft", filterType: "bandpass", filterFreq: 720, filterFreqEnd: 290, filterQ: 2.2, pan: -0.35 });
      this._tone({ type: "sawtooth", freq: hz("E3"), freqEnd: hz("Eb3"), start: now + 0.04, dur: 1.25, gain: 0.15, attack: 0.05, filterType: "bandpass", filterFreq: 860, filterFreqEnd: 340, filterQ: 2.2, pan: 0.35 });
      this._noise({ color: "pink", start: now + 0.1, dur: 1.1, gain: 0.22, attack: 0.08, filterType: "bandpass", filterFreq: 1850, filterFreqEnd: 650, filterQ: 3.4 });
      for (let i = 0; i < 6; i++) {
        this._tone({ type: "sine", freq: 240 + (i % 3) * 110, freqEnd: 540, start: now + 0.15 + i * 0.14, dur: 0.08, gain: 0.09, attack: 0.005 });
      }
    },

    _geoSynth: {
      "紫色地球事件"(now) {
        this._subImpact(now, 86, 30, 1.1, 0.42);
        ["D3", "Ab3", "B3", "F4"].forEach((n, i) => {
          this._tone({
            type: "sawtooth", freq: hz(n), freqEnd: hz(n) * 0.96, start: now + 0.05, dur: 1.75,
            gain: 0.095, attack: 0.22, filterType: "bandpass", filterFreq: 380 + i * 220, filterFreqEnd: 1350, filterQ: 3.2,
            pan: -0.45 + i * 0.3
          });
        });
        this._noise({ color: "pink", start: now, dur: 1.65, gain: 0.2, attack: 0.18, filterType: "bandpass", filterFreq: 950, filterFreqEnd: 280, filterQ: 2.0 });
      },

      "休伦冰河期"(now) {
        this._noise({ color: "pink", start: now, dur: 1.9, gain: 0.28, attack: 0.15, filterType: "bandpass", filterFreq: 680, filterFreqEnd: 2200, filterQ: 3.6 });
        this._noise({ color: "white", start: now + 0.1, dur: 1.75, gain: 0.16, attack: 0.2, filterType: "highpass", filterFreq: 3200 });
        this._subImpact(now + 0.12, 110, 32, 0.95, 0.44);
        ["C6", "F#6", "B6", "E6", "A6"].forEach((n, i) => {
          this._fmBell({ freq: hz(n), modRatio: 2.75, modIndex: 180, start: now + 0.16 + i * 0.11, dur: 0.85, gain: 0.09, pan: -0.5 + i * 0.25 });
        });
      },

      "古新世始新世极热事件"(now) {
        this._subImpact(now, 105, 38, 0.9, 0.38);
        this._noise({ color: "brown", start: now, dur: 1.8, gain: 0.34, attack: 0.12, filterType: "bandpass", filterFreq: 340, filterFreqEnd: 1150, filterQ: 1.8, distort: "soft" });
        this._tone({ type: "sawtooth", freq: hz("E2"), freqEnd: hz("F2"), start: now + 0.06, dur: 1.65, gain: 0.16, attack: 0.18, distort: "soft", filterType: "lowpass", filterFreq: 850, filterFreqEnd: 320 });
        for (let i = 0; i < 9; i++) {
          this._noise({ color: "white", start: now + 0.12 + i * 0.15 + Math.random() * 0.05, dur: 0.03, gain: 0.16, attack: 0.001, filterType: "highpass", filterFreq: 3600, pan: (Math.random() * 1.4 - 0.7) });
        }
      },

      "寒武纪生命大爆发"(now) {
        this._subImpact(now, 96, 40, 0.75, 0.36);
        this._subImpact(now + 0.52, 112, 44, 0.9, 0.38);
        ["D3", "A3", "D4", "F#4", "A4", "E5"].forEach((n, i) => {
          this._tone({
            type: i < 3 ? "sawtooth" : "triangle", freq: hz(n), start: now + 0.04, dur: 1.9,
            gain: 0.1, attack: 0.16, filterType: "lowpass", filterFreq: 950, filterFreqEnd: 3200,
            pan: -0.45 + i * 0.18
          });
        });
        ["D5", "F#5", "A5", "C#6", "D6", "F#6", "A6"].forEach((n, i) => {
          this._fmBell({ freq: hz(n), modRatio: 2, modIndex: 42, start: now + 0.25 + i * 0.085, dur: 1.15, gain: 0.095, pan: -0.5 + i * 0.16 });
        });
      },

      "卡尼期洪积事件"(now) {
        this._noise({ color: "white", start: now, dur: 0.14, gain: 0.34, attack: 0.002, filterType: "highpass", filterFreq: 1800, distort: "soft" });
        this._subImpact(now + 0.05, 118, 28, 1.1, 0.48);
        this._noise({ color: "brown", start: now + 0.06, dur: 1.45, gain: 0.38, attack: 0.04, filterType: "lowpass", filterFreq: 420, filterFreqEnd: 110 });
        this._noise({ color: "pink", start: now + 0.12, dur: 1.85, gain: 0.28, attack: 0.18, filterType: "bandpass", filterFreq: 1650, filterFreqEnd: 980, filterQ: 0.9 });
      },

      "大氧化事件"(now) {
        this._noise({ color: "pink", start: now, dur: 1.8, gain: 0.3, attack: 0.15, filterType: "bandpass", filterFreq: 320, filterFreqEnd: 3400, filterQ: 1.8 });
        ["A3", "E4", "B4", "E5"].forEach((n, i) => {
          this._tone({ type: "triangle", freq: hz(n), freqEnd: hz(n) * 1.06, start: now + 0.08, dur: 1.65, gain: 0.09, attack: 0.25, pan: -0.4 + i * 0.26 });
        });
        for (let i = 0; i < 8; i++) {
          this._fmBell({ freq: 1800 + i * 260, modRatio: 2.7, modIndex: 210, start: now + 0.15 + i * 0.12, dur: 0.28, gain: 0.065, pan: -0.5 + (i % 2) });
        }
      },

      "泥盆纪海洋富营养化事件"(now) {
        this._noise({ color: "brown", start: now, dur: 1.85, gain: 0.34, attack: 0.2, filterType: "lowpass", filterFreq: 240, filterFreqEnd: 95 });
        this._tone({ type: "sine", freq: hz("G3"), freqEnd: hz("D3"), start: now + 0.12, dur: 1.45, gain: 0.2, attack: 0.22 });
        this._tone({ type: "triangle", freq: hz("Bb3"), freqEnd: hz("F3"), start: now + 0.25, dur: 1.35, gain: 0.11, attack: 0.25, filterType: "lowpass", filterFreq: 480 });
        for (let i = 0; i < 10; i++) {
          const f = 190 + (i % 4) * 95;
          this._tone({ type: "sine", freq: f, freqEnd: f * 1.75, start: now + 0.1 + i * 0.13, dur: 0.09, gain: 0.095, attack: 0.008, pan: -0.5 + (i % 5) * 0.25 });
        }
      },

      "西伯利亚火山大爆发"(now) {
        this._subImpact(now, 125, 24, 1.35, 0.56);
        this._subImpact(now + 0.22, 95, 26, 1.2, 0.48);
        this._noise({ color: "brown", start: now, dur: 2.1, gain: 0.45, attack: 0.02, filterType: "lowpass", filterFreq: 780, filterFreqEnd: 160, distort: "brutal" });
        this._noise({ color: "white", start: now + 0.04, dur: 0.65, gain: 0.3, attack: 0.005, filterType: "bandpass", filterFreq: 1350, filterFreqEnd: 320, filterQ: 1.1, distort: "harsh" });
        for (let i = 0; i < 7; i++) {
          this._noise({ color: "white", start: now + 0.45 + i * 0.18, dur: 0.07, gain: 0.17, attack: 0.002, filterType: "bandpass", filterFreq: 950 + i * 180, filterQ: 2.2, pan: (Math.random() * 1.4 - 0.7) });
        }
      },

      "小行星坠落"(now) {
        this._tone({ type: "sawtooth", freq: 2400, freqEnd: 130, start: now, dur: 0.46, gain: 0.19, attack: 0.04, filterType: "bandpass", filterFreq: 2600, filterFreqEnd: 360, filterQ: 2.6 });
        this._noise({ color: "pink", start: now, dur: 0.48, gain: 0.26, attack: 0.05, filterType: "bandpass", filterFreq: 2200, filterFreqEnd: 420, filterQ: 2.0 });
        const boom = now + 0.46;
        this._subImpact(boom, 165, 22, 1.55, 0.6);
        this._noise({ color: "white", start: boom, dur: 1.1, gain: 0.46, attack: 0.002, filterType: "lowpass", filterFreq: 2800, filterFreqEnd: 180, distort: "harsh" });
        this._noise({ color: "brown", start: boom + 0.05, dur: 1.65, gain: 0.42, attack: 0.02, filterType: "lowpass", filterFreq: 480, filterFreqEnd: 95 });
        this._fmBell({ freq: 260, modRatio: 1.414, modIndex: 280, start: boom, dur: 1.25, gain: 0.16, attack: 0.002 });
      },

      "白垩纪末大灭绝"(now) {
        this._subImpact(now, 130, 26, 1.3, 0.52);
        ["D2", "A2", "Eb3", "D3"].forEach((n, i) => {
          this._tone({
            type: "sawtooth", freq: hz(n), freqEnd: hz(n) * 0.97, start: now + 0.03, dur: 1.75,
            gain: 0.15, attack: 0.06, distort: "brutal",
            filterType: "lowpass", filterFreq: 1350, filterFreqEnd: 260, pan: -0.45 + i * 0.3
          });
        });
        this._noise({ color: "brown", start: now + 0.15, dur: 1.85, gain: 0.32, attack: 0.15, filterType: "bandpass", filterFreq: 520, filterFreqEnd: 160, filterQ: 1.4 });
      },

      "盘古大陆分裂"(now) {
        this._subImpact(now, 95, 25, 1.4, 0.5);
        this._noise({ color: "brown", start: now, dur: 1.75, gain: 0.42, attack: 0.05, filterType: "lowpass", filterFreq: 480, filterFreqEnd: 140, distort: "brutal" });
        [0.18, 0.36, 0.56].forEach((dt, i) => {
          this._fmBell({ freq: 310 + i * 140, modRatio: 2.8, modIndex: 260, start: now + dt, dur: 0.42, gain: 0.16, attack: 0.002, pan: i % 2 === 0 ? -0.75 : 0.75 });
          this._noise({ color: "white", start: now + dt, dur: 0.11, gain: 0.25, attack: 0.002, filterType: "bandpass", filterFreq: 1800, filterQ: 2.2, pan: i % 2 === 0 ? -0.75 : 0.75 });
        });
        this._noise({ color: "pink", start: now + 0.65, dur: 1.25, gain: 0.26, attack: 0.15, filterType: "bandpass", filterFreq: 850, filterFreqEnd: 1850, filterQ: 1.2 });
      },

      "二叠纪末大灭绝"(now) {
        this._subImpact(now, 140, 22, 1.4, 0.58);
        this._subImpact(now + 0.45, 115, 22, 1.3, 0.5);
        this._fmBell({ freq: hz("C2"), modRatio: 1.414, modIndex: 220, start: now, dur: 2.1, gain: 0.24, attack: 0.008 });
        this._fmBell({ freq: hz("F#2"), modRatio: 1.618, modIndex: 180, start: now + 0.45, dur: 1.8, gain: 0.2, attack: 0.01 });
        ["C2", "Db2", "G2", "C3"].forEach((n, i) => {
          this._tone({
            type: "sawtooth", freq: hz(n), start: now + 0.1, dur: 1.9, gain: 0.13,
            attack: 0.12, distort: "soft", filterType: "lowpass", filterFreq: 980, filterFreqEnd: 180,
            pan: -0.45 + i * 0.3
          });
        });
        this._noise({ color: "pink", start: now + 0.2, dur: 1.9, gain: 0.24, attack: 0.2, filterType: "bandpass", filterFreq: 640, filterFreqEnd: 220, filterQ: 2.4 });
      },

      "埃迪卡拉纪"(now) {
        this._noise({ color: "pink", start: now, dur: 1.6, gain: 0.15, attack: 0.25, filterType: "lowpass", filterFreq: 720, filterFreqEnd: 320 });
        ["F3", "C4", "G4", "A4"].forEach((n, i) => {
          this._tone({ type: "sine", freq: hz(n), start: now + 0.05, dur: 1.65, gain: 0.09, attack: 0.2, pan: -0.35 + i * 0.23 });
        });
        ["C5", "E5", "G5", "A5", "C6", "E6"].forEach((n, i) => {
          this._fmBell({ freq: hz(n), modRatio: 2, modIndex: 32, start: now + 0.15 + i * 0.1, dur: 1.1, gain: 0.085, pan: -0.5 + i * 0.2 });
        });
      },

      "石炭纪雨林崩溃事件"(now) {
        this._subImpact(now, 92, 26, 0.95, 0.42);
        this._noise({ color: "brown", start: now + 0.04, dur: 1.5, gain: 0.32, attack: 0.08, filterType: "bandpass", filterFreq: 520, filterFreqEnd: 220, filterQ: 1.4 });
        this._noise({ color: "pink", start: now + 0.14, dur: 1.2, gain: 0.2, attack: 0.1, filterType: "highpass", filterFreq: 1400 });
      },

      "早三叠世生物复苏事件"(now) {
        ["C4", "G4", "D5", "E5", "G5", "C6"].forEach((n, i) => {
          this._fmBell({ freq: hz(n), modRatio: 2, modIndex: 28, start: now + i * 0.09, dur: 0.85, gain: 0.09, pan: -0.4 + i * 0.16 });
        });
      },

      "大奥陶纪生物辐射事件"(now) {
        ["D4", "A4", "F#5", "A5", "D6"].forEach((n, i) => {
          this._fmBell({ freq: hz(n), modRatio: 1.5, modIndex: 32, start: now + 0.06 + i * 0.13, dur: 1.25, gain: 0.095, pan: -0.45 + i * 0.22 });
        });
      },

      "志留纪生物多样性事件"(now) {
        this._noise({ color: "pink", start: now, dur: 1.5, gain: 0.16, attack: 0.2, filterType: "bandpass", filterFreq: 1250, filterFreqEnd: 2400, filterQ: 1.4 });
        ["G3", "D4", "B4", "F#5"].forEach((n, i) => {
          this._tone({ type: "triangle", freq: hz(n), start: now, dur: 1.75, gain: 0.085, attack: 0.18, pan: -0.4 + i * 0.26 });
        });
        ["G4", "B4", "D5", "F#5", "A5", "B5", "D6"].forEach((n, i) => {
          const t = now + 0.12 + i * 0.085;
          this._tone({ type: "triangle", freq: hz(n), start: t, dur: 0.42, gain: 0.11, attack: 0.005, pan: -0.45 + i * 0.15 });
          this._fmBell({ freq: hz(n), modRatio: 3, modIndex: 24, start: t, dur: 0.48, gain: 0.055 });
        });
      }
    }
  };

  global.Sound = SoundEngine;
})(window);

;
// ============================================================================
// 1. 12 物种博物学油画立绘映射 + 单包预加载/预解码 + 精密矢量图标
// ============================================================================

const SPECIES_ART_URL = {
  "苔藓": "/assets/moss.jpg",
  "蕨类植物": "/assets/fern.jpg",
  "裸子植物": "/assets/gymnosperm.jpg",
  "被子植物": "/assets/angiosperm.jpg",
  "软体动物": "/assets/mollusk.jpg",
  "环节动物": "/assets/annelid.jpg",
  "节肢动物": "/assets/arthropod.jpg",
  "两栖类": "/assets/amphibian.jpg",
  "爬行类": "/assets/reptile.jpg",
  "鸟类": "/assets/bird.jpg",
  "哺乳类": "/assets/mammal.jpg",
  "寄生虫": "/assets/parasite.jpg"
};

const _decodedPortraitCache = new Map();
let _speciesPreloadStarted = false;
let _webpSupportPromise = null;

function detectWebpSupport() {
  if (_webpSupportPromise) return _webpSupportPromise;
  _webpSupportPromise = new Promise(resolve => {
    try {
      const img = new Image();
      img.onload = () => resolve(img.width > 0 && img.height > 0);
      img.onerror = () => resolve(false);
      img.src = "data:image/webp;base64,UklGRhoAAABXRUJQVlA4TA0AAAAvAAAAEAcQERGIiP4HAA==";
    } catch (e) {
      resolve(false);
    }
  });
  return _webpSupportPromise;
}

function decodeImageUrl(url, fetchPriority = "auto") {
  if (!url || _decodedPortraitCache.has(url)) return Promise.resolve();
  return new Promise(resolve => {
    const img = new Image();
    img.decoding = "async";
    img.fetchPriority = fetchPriority;
    _decodedPortraitCache.set(url, img);
    const canDecode = typeof img.decode === "function";
    if (!canDecode) {
      img.onload = resolve;
      img.onerror = resolve;
    }
    img.src = url;
    if (canDecode) img.decode().then(resolve, resolve);
  });
}

function swapRenderedPortraits() {
  try {
    document.querySelectorAll(".species-card[data-species]").forEach(card => {
      const sp = card.dataset.species;
      const nextUrl = sp && SPECIES_ART_URL[sp];
      const img = card.querySelector(".portrait-box img");
      if (img && nextUrl && img.getAttribute("src") !== nextUrl) {
        img.src = nextUrl;
        card._renderedArt = nextUrl;
      }
    });
  } catch (e) {}
}

async function preloadSpeciesAssets() {
  if (_speciesPreloadStarted) return;
  _speciesPreloadStarted = true;

  const supportsWebp = await detectWebpSupport();
  // 预加载岛屿背景图（优先 WebP，旧内核回退 JPG）
  decodeImageUrl(supportsWebp ? "/assets/island_bg.webp" : "/assets/island_bg.jpg");

  if (supportsWebp && typeof fetch === "function" && typeof URL !== "undefined" && typeof URL.createObjectURL === "function") {
    try {
      const packVer = window.__SPECIES_PACK_VER__ ? `?v=${window.__SPECIES_PACK_VER__}` : "";
      const res = await fetch(`/assets/species-pack.bin${packVer}`, { cache: "force-cache" });
      if (res.ok) {
        const buf = await res.arrayBuffer();
        if (buf.byteLength > 4) {
          const view = new DataView(buf);
          const headerLen = view.getUint32(0, false);
          const headerBytes = new Uint8Array(buf, 4, headerLen);
          const index = JSON.parse(new TextDecoder("utf-8").decode(headerBytes));
          const bodyOffset = 4 + headerLen;
          const urls = [];
          for (const [species, pair] of Object.entries(index)) {
            if (!Array.isArray(pair) || pair.length !== 2) continue;
            const [off, len] = pair;
            const slice = new Uint8Array(buf, bodyOffset + off, len);
            const blobUrl = URL.createObjectURL(new Blob([slice], { type: "image/webp" }));
            SPECIES_ART_URL[species] = blobUrl;
            urls.push(blobUrl);
          }
          swapRenderedPortraits();
          // 分批预解码到内存，避免主线程瞬时峰值
          for (let i = 0; i < urls.length; i += 4) {
            await Promise.all(urls.slice(i, i + 4).map(decodeImageUrl));
          }
          return;
        }
      }
    } catch (e) {
      // 网络异常或旧内核不支持时静默回退到单张预加载
    }
  }

  // 回退方案：按 3 张一组预加载并解码立绘，避免阻塞关键请求
  const fallbackUrls = Object.values(SPECIES_ART_URL);
  for (let i = 0; i < fallbackUrls.length; i += 3) {
    await Promise.all(fallbackUrls.slice(i, i + 3).map(decodeImageUrl));
  }
}

function getFxSvgGlyph(symbol, size = 24) {
  const s = `aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"`;
  if (symbol === "sword") return `<svg ${s}><path d="M14.5 17.5L3 6V3h3l11.5 11.5"/><path d="M13 19l6-6"/><path d="M16 16l4 4"/><path d="M19 21l2-2"/></svg>`;
  if (symbol === "shield") return `<svg ${s}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" fill="rgba(56,189,248,0.22)"/></svg>`;
  if (symbol === "cross") return `<svg ${s}><path d="M12 5v14M5 12h14" stroke-width="3.2"/></svg>`;
  if (symbol === "dice") return `<svg ${s}><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.2" fill="currentColor"/><circle cx="15.5" cy="8.5" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/><circle cx="8.5" cy="15.5" r="1.2" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.2" fill="currentColor"/></svg>`;
  if (symbol === "bond") return `<svg ${s}><circle cx="9" cy="12" r="5"/><circle cx="15" cy="12" r="5"/></svg>`;
  if (symbol === "toxin") return `<svg ${s}><path d="M9 3h6M10 3v5l-5 9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-9V3"/><path d="M7.5 15h9"/></svg>`;
  if (symbol === "parasite") return `<svg ${s}><circle cx="12" cy="12" r="5" fill="rgba(168,85,247,0.25)"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4M4.9 4.9l2.8 2.8M16.3 16.3l2.8 2.8M19.1 4.9l-2.8 2.8M7.7 16.3l-2.8 2.8"/></svg>`;
  if (symbol === "claw") return `<svg ${s}><path d="M8 5Q7 11 2.5 17M14 3Q13 11 6 20M20 4Q19 13 12 21"/></svg>`;
  if (symbol === "sprout") return `<svg ${s}><path d="M12 21v-9m0 4c0-6 3-9 9-9-1 6-4 9-9 9Zm0 0C6 16 3 13 3 7c6 0 9 3 9 9Z"/></svg>`;
  if (symbol === "egg") return `<svg ${s}><path d="M19 14c0 4-3 7-7 7s-7-3-7-7S8 3 12 3s7 7 7 11Z"/><path d="m7 13 4 2 2-3 4 2"/></svg>`;
  if (symbol === "clean") return `<svg ${s}><path d="M12 3c1.4 3.1 4 6 4 8.6a4 4 0 0 1-8 0C8 9 10.6 6.1 12 3Z"/><path d="M4.4 13.8C2.9 14.5 2 15.4 2 16.3 2 18.4 6.5 20 12 20s10-1.6 10-3.7c0-.9-.9-1.8-2.4-2.5"/></svg>`;
  if (symbol === "wave") return `<svg ${s}><path d="M3 12h1m3 0h1a4 4 0 1 1 8 0h1m3 0h1M4 17c4 3 12 3 16 0M4 7c4-3 12-3 16 0"/></svg>`;
  if (symbol === "ambush") return `<svg ${s}><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2v2M12 20v2"/></svg>`;
  if (symbol === "feather") return `<svg ${s}><path d="M3 21 17 7M6 17c-1-6 3-13 15-14-1 9-5 16-13 15m4-5V8m2 3h4"/></svg>`;
  if (symbol === "sun") return `<svg ${s}><circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2"/></svg>`;
  if (symbol === "archive") return `<svg ${s}><path d="M5 3h12a2 2 0 0 1 2 2v16H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm3 5h7m-7 4h7m-7 5h5"/></svg>`;
  if (symbol === "end") return `<svg ${s}><path d="m5 12 5 5 9-10"/></svg>`;
  return `<svg ${s}><circle cx="12" cy="12" r="6"/></svg>`;
}

// 去除后端按钮文字前自带的 emoji，让按钮呈现统一的博物学精致质感
function stripLeadingEmoji(str) {
  return String(str || "").replace(/^[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F\s]+/u, "").trim() || str;
}

;
// ============================================================================
// 2. HTML5 Canvas 24动作粒子特效引擎 + 14种地质灾害真实大气模拟
// ============================================================================

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const coarsePointer = window.matchMedia("(pointer: coarse)");

const GEOLOGICAL_WEATHER = {
  "紫色地球事件": "purple",
  "休伦冰河期": "snow",
  "古新世始新世极热事件": "ember",
  "寒武纪生命大爆发": "life",
  "卡尼期洪积事件": "rain",
  "石炭纪雨林崩溃事件": "ember",
  "大氧化事件": "bubble",
  "泥盆纪海洋富营养化事件": "bubble",
  "西伯利亚火山大爆发": "ember",
  "小行星坠落": "meteor",
  "白垩纪末大灭绝": "meteor",
  "盘古大陆分裂": "split",
  "二叠纪末大灭绝": "meteor",
  "埃迪卡拉纪": "life",
  "志留纪生物多样性事件": "life",
  "早三叠世生物复苏事件": "life",
  "大奥陶纪生物辐射事件": "life"
};

const FACTION_PRESENTATION = {
  "寄生虫": { key: "parasite", icon: "parasite" },
  "食肉动物": { key: "carnivore", icon: "claw" },
  "食草动物": { key: "herbivore", icon: "shield" },
  "植物": { key: "plant", icon: "sprout" }
};

const WEATHER_PARTICLES = {
  snow: { count: 39, color: "#dcf8ff", size: 2.3, vx: 8, vy: 16 },
  ember: { count: 25, color: "#ffab57", size: 2.3, vx: 13, vy: -29 },
  rain: { count: 67, color: "#a3dfe9", size: 2, vx: -98, vy: 255 },
  purple: { count: 17, color: "#c48ef4", size: 7, vx: 10, vy: -6 },
  bubble: { count: 25, color: "#80ead4", size: 4.4, vx: 3, vy: -23 },
  life: { count: 28, color: "#f5e7a3", size: 2.8, vx: 8, vy: -18 },
  meteor: { count: 19, color: "#ffa177", size: 2.3, vx: -41, vy: 35 },
  split: { count: 16, color: "#e6a771", size: 3, vx: 11, vy: -17 },
  plague: { count: 25, color: "#a4a95f", size: 4.5, vx: -9, vy: -10 }
};

function measureCanvas(canvas, cap = 2) {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const ratio = Math.min(cap, window.devicePixelRatio || 1);
  const pixelWidth = Math.round(width * ratio);
  const pixelHeight = Math.round(height * ratio);
  if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
  }
  return { width, height, ratio };
}

const IslandAtmosphere = {
  layers: [],
  frame: 0,
  lastTime: 0,
  key: "",
  _canvas: null,
  _ctx: null,
  _dims: null,
  invalidateSize() { this._dims = null; },
  configure(table, g) {
    const weather = GEOLOGICAL_WEATHER[g.currentEvent] || "";
    // The engine clears or replaces the previous round's environment after the era reveal.
    const earlyReveal = g.envBanner?.round === g.roundNum && ["era", "plague"].includes(g.envBanner.kind);
    const weatherVisible = earlyReveal ? "" : weather;
    const prosperous = g.prosperityMinStreak > 0 && !g.plantProsperityDisabled;
    const plague = g.envBanner?.kind === "era" && g.envBanner.round === g.roundNum ? "" : (g.currentPlague || "");
    table.dataset.era = g.currentEra || "";
    table.dataset.event = g.currentEvent || "";
    table.dataset.plague = g.currentPlague || "";
    table.dataset.weather = weatherVisible;
    table.toggleAttribute("data-outbreak", Boolean(plague));
    table.toggleAttribute("data-prosperity", prosperous);
    const key = `${weatherVisible}/${plague}/${prosperous}`;
    if (key === this.key) return;
    this.key = key;
    const modes = new Set([weatherVisible, plague ? "plague" : "", prosperous ? "life" : ""]);
    this.layers = [...modes].filter(Boolean).map(mode => ({
      mode,
      particles: Array.from({ length: WEATHER_PARTICLES[mode].count }, () => ({
        x: Math.random(), y: Math.random(), size: .45 + Math.random() * .9,
        alpha: .16 + Math.random() * .45, speed: .48 + Math.random() * .65, phase: Math.random() * Math.PI * 2
      }))
    }));
    this.schedule();
  },
  schedule() {
    if (!this.frame) this.frame = requestAnimationFrame(time => this.draw(time));
  },
  draw(time) {
    this.frame = 0;
    const elapsed = Math.min(.075, (time - (this.lastTime || time)) / 1000);
    if (elapsed < .028 && this.lastTime && this.layers.length && !reducedMotion.matches) {
      this.schedule();
      return;
    }
    const canvas = this._canvas || (this._canvas = document.getElementById("table-ambient"));
    if (!canvas) return;
    const ctx = this._ctx || (this._ctx = canvas.getContext("2d"));
    const dims = this._dims || (this._dims = measureCanvas(canvas, 1.35));
    const { width, height, ratio } = dims;
    if (!width || !height) { this._dims = null; return; }
    this.lastTime = time;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, width, height);
    const density = (width < 630 || document.body.classList.contains("short-landscape")) ? .45 : 1;
    for (const { mode, particles } of this.layers) {
      const style = WEATHER_PARTICLES[mode];
      ctx.strokeStyle = ctx.fillStyle = style.color;
      const count = Math.ceil(particles.length * density);
      for (let i = 0; i < count; i++) {
        const p = particles[i];
        const drift = Math.sin(time / 1200 + p.phase) * 9;
        p.x = (p.x + (style.vx * p.speed + drift) * elapsed / width + 1) % 1;
        p.y = (p.y + style.vy * p.speed * elapsed / height + 1) % 1;
        const x = p.x * width;
        const y = p.y * height;
        const r = p.size * style.size;
        const corner = Math.max(Math.abs(p.x - .5), Math.abs(p.y - .5)) * 2;
        ctx.globalAlpha = mode === "plague" ? p.alpha * corner ** 3 : p.alpha;
        ctx.beginPath();
        if (mode === "rain" || mode === "meteor") {
          ctx.moveTo(x, y);
          ctx.lineTo(x - style.vx * .065, y - style.vy * .065);
          ctx.lineWidth = r * .62;
          ctx.stroke();
        } else if (mode === "bubble" || mode === "plague") {
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.lineWidth = .85;
          ctx.stroke();
          if (mode === "plague") {
            ctx.beginPath();
            ctx.arc(x + r / 5, y - r / 4, r / 3, 0, Math.PI * 2);
            ctx.fill();
          }
        } else {
          ctx.arc(x, y, r, 0, Math.PI * 2);
          if (mode === "purple") ctx.globalAlpha *= .30;
          ctx.fill();
        }
      }
    }
    ctx.globalAlpha = 1;
    if (this.layers.length && !reducedMotion.matches) this.schedule();
  },
  reset() {
    cancelAnimationFrame(this.frame);
    this.frame = this.lastTime = 0;
    this.key = "";
    this.layers = [];
    this._dims = null;
    const canvas = this._canvas || document.getElementById("table-ambient");
    if (canvas) canvas.getContext("2d").clearRect(0, 0, canvas.width, canvas.height);
  }
};
window.addEventListener("resize", () => IslandAtmosphere.invalidateSize());

function stageOffset(element, table) {
  let x = 0, y = 0;
  // Layout coordinates stay in table space even when the landscape shell is rotated.
  for (let node = element; node && node !== table; node = node.offsetParent) {
    x += node.offsetLeft + (node.offsetParent === table ? 0 : node.offsetParent?.clientLeft || 0);
    y += node.offsetTop + (node.offsetParent === table ? 0 : node.offsetParent?.clientTop || 0);
  }
  return { x, y };
}

function portraitPoint(card, table) {
  const portrait = card.querySelector(".portrait-box");
  const origin = stageOffset(portrait, table);
  return { x: origin.x + portrait.offsetWidth / 2, y: origin.y + portrait.offsetHeight / 2 };
}

function relationshipPath(from, to, panel, offset = 0) {
  const { left, top, right, bottom } = panel;
  // O(1) Liang-Barsky 线段与轴对齐矩形严格相交判定（替代19点采样循环）
  const crosses = (a, b) => {
    const dx = b.x - a.x, dy = b.y - a.y;
    let t0 = 0, t1 = 1;
    const clip = (p, q) => {
      if (p === 0) return q > 0;
      const r = q / p;
      if (p < 0) { if (r >= t1) return false; if (r > t0) t0 = r; }
      else { if (r <= t0) return false; if (r < t1) t1 = r; }
      return true;
    };
    return clip(-dx, a.x - left) && clip(dx, right - a.x) && clip(-dy, a.y - top) && clip(dy, bottom - a.y) && t0 < t1;
  };
  const commands = [["M", from.x, from.y]];
  if (crosses(from, to)) {
    const corners = [{ x: left, y: top }, { x: right, y: top }, { x: right, y: bottom }, { x: left, y: bottom }];
    const candidates = corners.flatMap((corner, i) => [[corner], [corner, corners[(i + 1) % 4]], [corner, corners[(i + 3) % 4]]]);
    let route = null;
    let length = Infinity;
    for (const turnPoints of candidates) {
      const points = [from, ...turnPoints, to];
      let distance = 0;
      for (let i = 1; i < points.length; i++) {
        if (crosses(points[i - 1], points[i])) { distance = Infinity; break; }
        distance += Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
      }
      if (distance < length) { route = points; length = distance; }
    }
    if (route) {
      const inset = (a, b) => {
        const ratio = Math.min(.25, 9 / Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)));
        return [a.x + (b.x - a.x) * ratio, a.y + (b.y - a.y) * ratio];
      };
      for (let i = 1; i < route.length - 1; i++) {
        const corner = route[i];
        commands.push(["L", ...inset(corner, route[i - 1])], ["Q", corner.x, corner.y, ...inset(corner, route[i + 1])]);
      }
      commands.push(["L", to.x, to.y]);
    }
  }
  if (commands.length === 1) commands.push(["Q", (from.x + to.x) / 2, (from.y + to.y) / 2 - 9, to.x, to.y]);
  return commands.map(([key, ...coords]) => key + coords.map(pos => (pos + offset).toFixed(1)).join(" ")).join(" ");
}

const RelationshipWeb = {
  focus: null,
  frame: 0,
  activeGame: null,
  markup: "",
  schedule(g = this.activeGame) {
    this.activeGame = g;
    if (this.frame || !g) return;
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      if (this.activeGame) this.draw(this.activeGame);
    });
  },
  highlight(pid) {
    this.focus = pid;
    const svg = document.getElementById("table-web-svg");
    svg.classList.toggle("has-focus", pid !== null);
    for (const path of svg.children) {
      path.classList.toggle("is-related", path.dataset.from === String(pid) || path.dataset.to === String(pid));
    }
  },
  draw(g) {
    const table = document.getElementById("eco-table");
    const svg = document.getElementById("table-web-svg");
    const living = new Map(g.players.filter(p => p.alive).map(p => [p.pid, p]));
    const points = new Map([...table.querySelectorAll(".species-card")].map(card => [Number(card.dataset.pid), portraitPoint(card, table)]));
    svg.setAttribute("viewBox", `0 0 ${table.clientWidth} ${table.clientHeight}`);
    const compass = document.getElementById("table-center");
    const origin = stageOffset(compass, table);
    const clearance = 8;
    const panel = {
      left: origin.x - clearance, top: origin.y - clearance,
      right: origin.x + compass.offsetWidth + clearance, bottom: origin.y + compass.offsetHeight + clearance
    };
    const edges = new Map();
    const add = (type, a, b) => {
      if (!living.has(b) || a === b) return;
      const key = type + ":" + Math.min(a, b) + ":" + Math.max(a, b);
      edges.set(key, { type, a, b });
    };
    for (const p of living.values()) {
      add("obligate", p.pid, p.obligatePartnerId);
      add("facultative", p.pid, p.facultativePartnerId);
      if (window.GameIds?.isParasite(p)) {
        add("final", p.pid, p.finalHostId);
        p.intermediateHostIds.forEach(pid => add("intermediate", p.pid, pid));
      }
    }
    const markup = [...edges.values()].map(({ type, a, b }) => {
      const from = points.get(a);
      const to = points.get(b);
      if (!from || !to) return "";
      const path = relationshipPath(from, to, panel, type === "obligate" ? -2 : 0);
      const second = type === "obligate" ? " " + relationshipPath(from, to, panel, 2) : "";
      return `<path class="web-edge web-${type}" data-from="${a}" data-to="${b}" d="${path}${second}"/>`;
    }).join("");
    if (markup !== this.markup) {
      this.markup = markup;
      svg.innerHTML = markup;
      this.highlight(this.focus);
    }
  },
  reset() {
    this.activeGame = null;
    this.markup = "";
    this.highlight(null);
    document.getElementById("table-web-svg").replaceChildren();
  }
};

const TableFX = {
  particles: [],
  rings: [],
  bolts: [],
  timers: new Set(),
  frame: 0,
  _canvas: null,
  _ctx: null,
  _mistSprites: new Map(),

  _getMistSprite(color) {
    let sprite = this._mistSprites.get(color);
    if (sprite) return sprite;
    sprite = document.createElement("canvas");
    sprite.width = sprite.height = 64;
    const sctx = sprite.getContext("2d");
    const grad = sctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, color);
    grad.addColorStop(1, color + "00");
    sctx.fillStyle = grad;
    sctx.fillRect(0, 0, 64, 64);
    this._mistSprites.set(color, sprite);
    return sprite;
  },

  later(callback, duration) {
    const timer = setTimeout(() => {
      this.timers.delete(timer);
      callback();
    }, duration);
    this.timers.add(timer);
    return timer;
  },

  ring(point, color, radius = 64, delay = 0) {
    if (reducedMotion.matches) return;
    this.rings.push({ point, color, radius, start: performance.now() + delay });
    this.start();
  },

  burst(point, color, count, mode = "spark", destination = null) {
    if (reducedMotion.matches) return;
    const now = performance.now();
    for (let i = 0; i < count; i++) {
      const angle = i * Math.PI * 2 / count + Math.random() * .45;
      const speed = 16 + Math.random() * (mode === "mist" ? 43 : 104);
      this.particles.push({
        x: point.x + (mode === "leaf" ? (Math.random() - .5) * 42 : 0), y: point.y,
        vx: mode === "leaf" ? Math.cos(angle) * 16 : Math.cos(angle) * speed,
        vy: mode === "leaf" ? -speed : mode === "feather" ? -speed * .24 : Math.sin(angle) * speed,
        size: mode === "mist" ? 12 + Math.random() * 21 : 1.4 + Math.random() * 3,
        start: now, ttl: .35 + Math.random() * .44, color, mode, destination
      });
    }
    this.start();
  },

  bolt(from, control, to, color, duration) {
    if (reducedMotion.matches) return;
    this.bolts.push({ from, control, to, color, duration, start: performance.now() });
    this.start();
  },

  start() {
    if (this.frame) return;
    this.frame = requestAnimationFrame(time => this.draw(time));
  },

  draw(time) {
    this.frame = 0;
    const canvas = this._canvas || (this._canvas = document.getElementById("table-fx-canvas"));
    if (!canvas) return;
    const ctx = this._ctx || (this._ctx = canvas.getContext("2d"));
    const { width, height, ratio } = measureCanvas(canvas);
    if (!width || !height) return;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, width, height);
    this.rings = this.rings.filter(ring => {
      const t = (time - ring.start) / 560;
      if (t < 0) return true;
      if (t >= 1) return false;
      ctx.globalAlpha = (1 - t) * .75;
      ctx.strokeStyle = ring.color;
      ctx.lineWidth = (1 - t) * 2.2 + .5;
      ctx.beginPath();
      ctx.ellipse(ring.point.x, ring.point.y, 5 + ring.radius * t, 4 + ring.radius * .61 * t, 0, 0, Math.PI * 2);
      ctx.stroke();
      return true;
    });

    this.particles = this.particles.filter(particle => {
      const elapsed = (time - particle.start) / 1000;
      const t = Math.max(0, elapsed / particle.ttl);
      if (t >= 1) return false;
      const { x, y, vx, vy, size, color, mode, destination } = particle;
      let px = x + vx * elapsed;
      let py = y + vy * elapsed;
      if (destination) {
        px += (destination.x - x) * t + vx * -elapsed * t;
        py += (destination.y - y) * t - Math.sin(t * Math.PI) * 35 + vy * -elapsed * t;
      }
      if (mode === "feather") {
        px += Math.sin(t * 8) * 12;
        py += elapsed * elapsed * 165;
      }
      ctx.globalAlpha = (1 - t) * (mode === "mist" ? .45 : .88);
      if (mode === "mist") {
        const radius = size * (1 + t);
        const sprite = this._getMistSprite(color);
        ctx.drawImage(sprite, px - radius, py - radius, radius * 2, radius * 2);
      } else {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.ellipse(px, py, size * (mode === "feather" ? 2.25 : 1),
          size * (mode === "leaf" || mode === "feather" ? .42 : 1), mode === "feather" ? t * 3 : vx / 26, 0, Math.PI * 2);
        ctx.fill();
      }
      return true;
    });

    this.bolts = this.bolts.filter(bolt => {
      const t = Math.max(0, (time - bolt.start) / bolt.duration);
      if (t >= 1) return false;
      for (let trail = 4; trail >= 0; trail--) {
        const point = pointOnArc(bolt.from, bolt.control, bolt.to, Math.max(0, t - trail * .037));
        ctx.globalAlpha = 1 - trail * .18;
        ctx.fillStyle = trail === 0 ? "#fff3d5" : bolt.color;
        if (!coarsePointer.matches) {
          ctx.shadowColor = bolt.color;
          ctx.shadowBlur = 10 * ratio;
        }
        ctx.beginPath();
        ctx.arc(point.x, point.y, 5 - trail * .78, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;
      return true;
    });
    ctx.globalAlpha = 1;
    if (this.rings.length || this.particles.length || this.bolts.length) this.start();
  },

  reset() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.rings = [];
    this.particles = [];
    this.bolts = [];
    this.timers.forEach(clearTimeout);
    this.timers.clear();
    document.getElementById("table-fx-svg").replaceChildren();
    document.getElementById("dice-duel-stage").classList.add("hidden");
    const canvas = document.getElementById("table-fx-canvas");
    canvas.getContext("2d").clearRect(0, 0, canvas.width, canvas.height);
  }
};

function pointOnArc(from, control, to, t) {
  const a = (1 - t) ** 2;
  const b = 2 * (1 - t) * t;
  const c = t ** 2;
  return { x: a * from.x + b * control.x + c * to.x, y: a * from.y + b * control.y + c * to.y };
}

function addStageGraphic(svg, markup, ttl) {
  const graphic = document.createElementNS("http://www.w3.org/2000/svg", "g");
  graphic.innerHTML = markup;
  svg.append(graphic);
  TableFX.later(() => graphic.remove(), ttl);
  return graphic;
}

function showDiceDuel(g, act) {
  const stage = document.getElementById("dice-duel-stage");
  const faces = [document.getElementById("dice-p1-face"), document.getElementById("dice-p2-face")];
  const values = [act.meta.r1, act.meta.r2];
  document.getElementById("dice-p1-name").textContent = g.players.find(p => p.pid === act.actorPid).name;
  document.getElementById("dice-p2-name").textContent = g.players.find(p => p.pid === act.targetPid).name;
  stage.dataset.roll = String(act.id);
  stage.classList.remove("hidden");
  const showResult = () => faces.forEach((face, i) => {
    face.textContent = values[i];
    face.dataset.result = values[i] === values[1 - i] ? "tie" : values[i] > values[1 - i] ? "win" : "loss";
  });
  if (reducedMotion.matches) showResult();
  else {
    faces.forEach((face, i) => {
      delete face.dataset.result;
      face.getAnimations().forEach(animation => animation.cancel());
      face.animate([
        { transform: `perspective(160px) rotateX(0) rotateZ(${i ? 22 : -22}deg) scale(.75)` },
        { transform: "perspective(160px) rotateX(155deg) rotateY(42deg) translateY(-13px) scale(1.25)" },
        { transform: "perspective(160px) rotateX(320deg) rotateY(-22deg) translateY(3px)" },
        { transform: "perspective(160px) rotateX(360deg) rotateY(0) translateY(0)" }
      ], { duration: 340, easing: "cubic-bezier(.2,.65,.3,1)" });
    });
    for (let step = 0; step < 5; step++) {
      TableFX.later(() => {
        if (stage.dataset.roll === String(act.id)) faces.forEach(face => { face.textContent = 1 + Math.floor(Math.random() * 6); });
      }, step * 62);
    }
    TableFX.later(() => { if (stage.dataset.roll === String(act.id)) showResult(); }, 340);
  }
  TableFX.later(() => { if (stage.dataset.roll === String(act.id)) stage.classList.add("hidden"); }, 1130);
}

function impactBadge(card, symbol, color) {
  const portrait = card.querySelector(".portrait-box");
  const emblem = document.createElement("span");
  emblem.className = "fx-emblem-burst";
  emblem.setAttribute("aria-hidden", "true");
  emblem.style.setProperty("--impact", color);
  emblem.innerHTML = getFxSvgGlyph(symbol, 18);
  portrait.appendChild(emblem);
  TableFX.later(() => emblem.remove(), 600);
}

function stageQuake(table) {
  if (reducedMotion.matches) return;
  table.classList.remove("anim-quake");
  void table.offsetWidth;
  table.classList.add("anim-quake");
}

function trigger23ActionFx(g, act) {
  const table = document.getElementById("eco-table");
  const svg = document.getElementById("table-fx-svg");
  const fromEl = table.querySelector(`[data-pid="${act.actorPid}"]`);
  const toEl = act.targetPid == null ? fromEl : table.querySelector(`[data-pid="${act.targetPid}"]`);
  if (!fromEl || !toEl) return;
  const from = portraitPoint(fromEl, table);
  const to = portraitPoint(toEl, table);
  const actor = g.players.find(p => p.pid === act.actorPid);
  const type = act.animType || act.symbol;
  const self = fromEl === toEl;
  const obligate = act.symbol === "bond" && actor?.obligatePartnerId === act.targetPid;
  const colors = { sword: "#fa666f", parasite: "#bc86f6", dice: "#efa956", bond: "#76e4cb", shield: "#a7dff7", cross: "#83e3ac", toxin: "#abef57" };
  const special = { root_expansion: "#64dc87", hatch_egg: "#ffda89", photosynthesis: "#ffe2a1", psych_war: "#c499fb", desperate_counter: "#f5c478", migrate: "#e9c28e", self_clean: "#b0f3f4", bird_fly: "#c6e6ff", stealth_ambush: "#b968ff" };
  const roleStrike = type === "sword" && ({ "食草动物": "#e8bc80", "植物": "#82e2a7" })[actor?.role];
  const color = special[type] || roleStrike || (obligate ? "#f7ce82" : colors[act.symbol]) || "#f0c975";
  const strandLight = { parasite: "#ecd2ff", bond: obligate ? "#fff0b5" : "#bbfff1", root_expansion: "#a5f7af" };
  const eraGlow = getComputedStyle(table).getPropertyValue("--era-light").trim();
  const claw = (window.GameIds?.isCarnivore(actor) && type === "sword") || type === "stealth_ambush";
  const helix = ["parasite", "bond", "root_expansion"].includes(type);

  svg.setAttribute("viewBox", `0 0 ${table.clientWidth} ${table.clientHeight}`);
  if (type === "competition" && act.meta) showDiceDuel(g, act);
  const strike = () => {
    if (!toEl.isConnected) return;
    const shield = act.symbol === "shield";
    const glyph = ({ self_clean: "clean", hatch_egg: "egg", bird_fly: "feather", root_expansion: "sprout", photosynthesis: "sun" })[type] || act.symbol;
    impactBadge(shield ? fromEl : toEl, glyph, color);
    TableFX.ring(to, color, type === "desperate_counter" ? 88 : 62);
    TableFX.ring(to, eraGlow, 72, 108);

    if (type === "bird_fly") {
      const portrait = fromEl.querySelector(".portrait-box");
      portrait.classList.add("anim-fly");
      TableFX.later(() => portrait.classList.remove("anim-fly"), 680);
      TableFX.burst(from, color, 17, "feather");
      addStageGraphic(svg, `<g transform="translate(${from.x - 29} ${from.y - 29})" color="${color}" class="fx-beam">${getFxSvgGlyph("feather", 58)}</g>`, 800);
    } else if (claw) {
      stageQuake(table);
      const portrait = toEl.querySelector(".portrait-box");
      portrait.classList.add("anim-hit", "impact-freeze");
      TableFX.later(() => portrait.classList.remove("impact-freeze"), 80);
      TableFX.later(() => portrait.classList.remove("anim-hit"), 420);
      TableFX.burst(to, "#ff5369", 28);
      addStageGraphic(svg, `<g transform="translate(${to.x - 31} ${to.y - 27})" filter="url(#fx-glow)">
        <path class="claw-stroke" d="M10 9 Q28 16 49 47" stroke="#fb7a8b" stroke-width="3.6"/>
        <path class="claw-stroke" style="animation-delay:42ms" d="M19 3 Q40 15 58 41" stroke="#ffe4de" stroke-width="2.4"/>
        <path class="claw-stroke" style="animation-delay:84ms" d="M4 19 Q21 28 39 52" stroke="#ff4368" stroke-width="3.2"/>
      </g>`, 520);
    } else if (type === "root_expansion" || (type === "parasite" && act.kind === "attack")) {
      TableFX.burst(to, color, 13, type === "root_expansion" ? "leaf" : "spark", from);
      TableFX.burst(to, color, 13, "mist");
      if (type === "root_expansion") TableFX.burst(from, "#b9fac2", 9, "leaf", to);
    } else if (act.symbol === "toxin") {
      TableFX.burst(to, color, 23, "mist");
      TableFX.burst(to, "#e1ffc3", 10);
    } else if (type === "photosynthesis") {
      TableFX.burst(from, "#98f2af", 24, "leaf");
      addStageGraphic(svg, `<path class="fx-beam" d="M${from.x - 16} ${from.y - 110} L${from.x + 16} ${from.y - 110} L${from.x + 26} ${from.y + 3} L${from.x - 26} ${from.y + 3}Z" fill="url(#fx-sunlight)"/>`, 800);
    } else if (type === "hatch_egg") {
      TableFX.burst(from, "#ffe1a1", 27);
      TableFX.ring(from, "#f3b74c", 44, 70);
    } else if (shield || type === "desperate_counter") {
      TableFX.ring(from, color, 54, 62);
      if (type === "psych_war") TableFX.ring(to, "#eeaeff", 94, 134);
      TableFX.burst(shield ? from : to, color, 20, type === "self_clean" ? "leaf" : "spark");
    } else {
      const particleShape = act.kind === "heal" || act.symbol === "bond" || (roleStrike && window.GameIds?.isPlant(actor)) ? "leaf" : "spark";
      TableFX.burst(to, color, 20, particleShape);
      if (act.symbol === "bond") {
        TableFX.ring(from, color, 65);
        TableFX.ring(from, eraGlow, 72, 88);
      }
    }
  };

  if (self || reducedMotion.matches) {
    strike();
    return;
  }
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const arcColor = act.meta?.arcTone === "violet" ? colors.parasite : color;
  const distance = Math.max(1, Math.hypot(dx, dy));
  const height = Math.min(135, Math.max(27, distance * .32), (from.y + to.y) * .46 + 4);
  const control = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 - height };
  const path = `M${from.x} ${from.y} Q${control.x} ${control.y} ${to.x} ${to.y}`;
  const strands = helix ? [-1, 1].map(side => {
    const segments = 42;
    const wave = Array.from({ length: segments + 1 }, (_, i) => {
      const t = i / segments;
      const point = pointOnArc(from, control, to, t);
      const offset = Math.sin(t * Math.PI * 8) * Math.sin(t * Math.PI) * 8 * side;
      return `${i ? "L" : "M"}${point.x - dy / distance * offset} ${point.y + dx / distance * offset}`;
    }).join(" ");
    return `<path class="fx-trail" d="${wave}" stroke="${side === 1 ? color : strandLight[type]}" stroke-width="1.9"/>`;
  }).join("") : `<path class="fx-trail" d="${path}" stroke="${arcColor}" stroke-width="2.8"/>`;

  addStageGraphic(svg, `
    <path class="fx-trail" d="M${from.x} ${from.y + 14} L${to.x} ${to.y + 14}" stroke="#030b0eaa" stroke-width="7" filter="url(#fx-glow)"/>
    <g filter="url(#fx-glow)">
      <path class="fx-trail" d="${path}" stroke="${eraGlow}" stroke-opacity=".32" stroke-width="6"/>
      ${strands}
    </g>`, 740);
  const travel = Math.min(310, 138 + distance * .28);
  TableFX.bolt(from, control, to, arcColor, travel);
  TableFX.later(strike, travel);
}


;
// ============================================================================
// 3. 音效、悬停弹窗与通用工具
// ============================================================================

// 声音引擎已升级并独立至 /audio-engine.js (window.Sound)

function fmtHp(v) { return Number.isInteger(v) ? String(v) : Number(v).toFixed(1); }
function escapeHtml(str) {
  return String(str || "").replace(/[&<>"']/g, s => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[s]));
}
function fmtTime(ts) {
  const d = new Date(ts);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}
function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.add("hidden"), 2600);
}

const Popover = {
  owner: null,
  timer: 0,
  show(point, title, bodyHtml, owner = null) {
    const pop = document.getElementById("hover-popover");
    clearTimeout(this.timer);
    this.owner = owner;
    pop.toggleAttribute("data-interactive", Boolean(owner));
    document.getElementById("hover-popover-title").textContent = title;
    document.getElementById("hover-popover-body").innerHTML = bodyHtml;
    pop.scrollTop = 0;
    pop.classList.remove("hidden");
    const bounds = this.bounds();
    if (owner) {
      const box = this.ownerBox(owner);
      const width = pop.offsetWidth;
      // Place the interactive panel beside its card so the pointer can enter it.
      const left = box.right + width + 12 < bounds.width ? box.right + 5 : box.left - width - 5;
      this.position(left, box.top);
    } else this.move(point);
  },
  bounds() {
    if (document.body.classList.contains("force-landscape")) {
      const shell = document.getElementById("landscape-shell");
      return { width: shell.clientWidth, height: shell.clientHeight };
    }
    return { width: window.innerWidth, height: window.innerHeight };
  },
  ownerBox(owner) {
    const rect = owner.getBoundingClientRect();
    if (!document.body.classList.contains("force-landscape")) return rect;
    // Map rotated screen rect back into #landscape-shell local coordinates.
    const left = rect.top;
    const top = window.innerWidth - rect.right;
    return { left, top, right: left + rect.height, bottom: top + rect.width };
  },
  position(left, top) {
    const pop = document.getElementById("hover-popover");
    const bounds = this.bounds();
    const w = this._w || pop.offsetWidth;
    const h = this._h || pop.offsetHeight;
    pop.style.left = `${Math.max(10, Math.min(left, bounds.width - w - 10))}px`;
    pop.style.top = `${Math.max(10, Math.min(top, bounds.height - h - 10))}px`;
  },
  move(evt) {
    const pop = document.getElementById("hover-popover");
    if (pop.classList.contains("hidden") || this.owner) return;
    const bounds = this.bounds();
    const forced = document.body.classList.contains("force-landscape");
    const cx = forced ? evt.clientY : evt.clientX;
    const cy = forced ? (window.innerWidth - evt.clientX) : evt.clientY;
    const pad = 14;
    const w = this._w || (this._w = pop.offsetWidth);
    const h = this._h || (this._h = pop.offsetHeight);
    const x = cx + w + pad < bounds.width ? cx + pad : cx - w - pad;
    const y = cy + h + pad < bounds.height ? cy + pad : cy - h - pad;
    this.position(x, y);
  },
  deferHide(owner) {
    if (this.owner !== owner) return;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => { if (this.owner === owner) this.hide(); }, 240);
  },
  hide() {
    clearTimeout(this.timer);
    this.owner = null;
    this._w = 0; this._h = 0;
    document.getElementById("hover-popover").classList.add("hidden");
    RelationshipWeb.highlight(null);
  },
  initialize() {
    const pop = document.getElementById("hover-popover");
    pop.addEventListener("pointerenter", () => {
      clearTimeout(this.timer);
      if (this.owner) RelationshipWeb.highlight(Number(this.owner.dataset.pid));
    });
    pop.addEventListener("pointerleave", () => this.deferHide(this.owner));
    document.addEventListener("pointerdown", event => {
      if (this.owner && !this.owner.contains(event.target) && !pop.contains(event.target)) this.hide();
    });
    window.addEventListener("resize", () => this.hide());
  }
};
const _hoverMediaQuery = window.matchMedia("(hover: hover)");
function bindPopover(el, title, bodyHtml) {
  el.addEventListener("contextmenu", event => event.preventDefault());
  el.addEventListener("mouseenter", event => {
    if (_hoverMediaQuery.matches) Popover.show(event, title, bodyHtml);
  });
  el.addEventListener("mousemove", event => {
    if (_hoverMediaQuery.matches) Popover.move(event);
  });
  el.addEventListener("mouseleave", () => Popover.hide());
  el.addEventListener("focus", () => {
    if (!_hoverMediaQuery.matches) return;
    const rect = el.getBoundingClientRect();
    Popover.show({ clientX: rect.right, clientY: rect.top }, title, bodyHtml);
  });
  el.addEventListener("blur", () => Popover.hide());

  // 移动端长按显示技能描述文本框，阻止系统选中/复制文字与误触执行技能
  let pressTimer = 0;
  let longPressTriggered = false;
  let startX = 0, startY = 0;

  el.addEventListener("touchstart", event => {
    if (event.touches.length !== 1) return;
    longPressTriggered = false;
    const t = event.touches[0];
    startX = t.clientX;
    startY = t.clientY;
    clearTimeout(pressTimer);
    pressTimer = setTimeout(() => {
      longPressTriggered = true;
      Popover.show({ clientX: startX, clientY: startY }, title, bodyHtml, el);
    }, 320);
  }, { passive: true });

  el.addEventListener("touchmove", event => {
    if (!pressTimer || event.touches.length !== 1) return;
    const t = event.touches[0];
    if (Math.hypot(t.clientX - startX, t.clientY - startY) > 10) {
      clearTimeout(pressTimer);
      pressTimer = 0;
    }
  }, { passive: true });

  const endPress = (event) => {
    clearTimeout(pressTimer);
    pressTimer = 0;
    if (longPressTriggered) {
      event.preventDefault();
      el.dataset.suppressClickUntil = String(Date.now() + 450);
    }
  };
  el.addEventListener("touchend", endPress, { passive: false });
  el.addEventListener("touchcancel", () => {
    clearTimeout(pressTimer);
    pressTimer = 0;
  }, { passive: true });
  el.addEventListener("click", event => {
    if (Number(el.dataset.suppressClickUntil || 0) > Date.now()) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, true);
}

function saveSession(code, token, name) { try { localStorage.setItem("bio_evo_session", JSON.stringify({ code, token, name })); } catch (e) {} }
function loadSession() { try { const raw = localStorage.getItem("bio_evo_session"); return raw ? JSON.parse(raw) : null; } catch (e) { return null; } }
function clearSession() { try { localStorage.removeItem("bio_evo_session"); } catch (e) {} }
function copyText(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => showToast("已复制邀请链接，发给好友即可加入！")).catch(() => fallbackCopy(text));
  } else fallbackCopy(text);
}
function fallbackCopy(text) {
  const ta = document.createElement("textarea"); ta.value = text;
  document.body.appendChild(ta); ta.select();
  try { document.execCommand("copy"); showToast("已复制邀请链接！"); } catch (e) { showToast("请手动复制地址栏链接"); }
  document.body.removeChild(ta);
}


;
// ============================================================================
// 4. 联机客户端状态与高稳定双通道同步（SSE 具名心跳 + 增量兜底轮询 + 断网/切后台恢复）
// ============================================================================

let roomCode = null, myToken = null, state = null, eventSource = null;
let pendingTargetPick = null;
let lastRenderedLogId = 0, lastRenderedChatId = 0, lastActionAnimId = 0, lastEnvBannerId = 0, lastAlertPromptId = 0;
let lastSpeedupAnnouncedAt = 0, introTipShownForGame = false;
let prevHpByPid = {}, playedWinSound = false;
let countdownTimer = null, cinematicTimer = null, introTipTimer = null, introTipInterval = null, speedupTimer = null;
let actionPanelCollapsed = false, actionPanelUserToggled = false, actionPanelPreferCollapsed = false, actionPanelManualCollapsedPromptId = null;
let currentView = "lobby";
let controlsStamp = null;
let activeSideTab = "log", unreadChatCount = 0;

let pollTimer = null;
let lastSseAt = 0;
let lastStateRev = 0;
let pollInFlight = false;
let sseReconnectTimer = null;

async function apiPost(url, body, timeoutMs = 12000) {
  if (window.Tutorial && window.Tutorial.isActive() && /\/respond$/.test(url)) {
    return window.Tutorial.handleRespond(body);
  }
  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  try {
    const targetUrl = (window.Platform && typeof window.Platform.resolveApiUrl === "function") ? window.Platform.resolveApiUrl(url) : url;
    const res = await fetch(targetUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: controller ? controller.signal : undefined
    });
    let data = null;
    try { data = await res.json(); } catch (e) {}
    if (!res.ok || !data || !data.ok) {
      throw new Error((data && data.error) || `请求失败 (${res.status})`);
    }
    return data;
  } catch (err) {
    if (err && err.name === "AbortError") throw new Error("网络请求超时，请检查网络后重试");
    throw err;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function markConnected(modeText = "● 已连接") {
  const badge = document.getElementById("header-conn-badge");
  badge.classList.remove("hidden");
  badge.textContent = modeText;
  badge.className = "text-[11px] font-medium px-2 py-0.5 rounded-full bg-emerald-950/80 text-emerald-300 border border-emerald-500/35";
}

function isOfflineCampaignMode() {
  return Boolean(window.StoryCampaign?.isActive?.() || roomCode === "CAMPAIGN" || myToken === "CAMPAIGN_TOKEN");
}

function markReconnecting(modeText = "● 重连中...") {
  if (isOfflineCampaignMode()) {
    document.getElementById("header-conn-badge")?.classList.add("hidden");
    return;
  }
  const badge = document.getElementById("header-conn-badge");
  badge.classList.remove("hidden");
  badge.textContent = modeText;
  badge.className = "text-[11px] font-medium px-2 py-0.5 rounded-full bg-amber-950/80 text-amber-300 border border-amber-500/40";
}

async function pollStateOnce(force = false) {
  if (!roomCode || !myToken || pollInFlight) return;
  pollInFlight = true;
  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), 8000) : null;
  try {
    const revParam = (!force && lastStateRev > 0) ? `&rev=${lastStateRev}` : "";
    const res = await fetch(
      (window.Platform?.resolveApiUrl ? window.Platform.resolveApiUrl(`/api/rooms/${encodeURIComponent(roomCode)}/state?token=${encodeURIComponent(myToken)}${revParam}`) : `/api/rooms/${encodeURIComponent(roomCode)}/state?token=${encodeURIComponent(myToken)}${revParam}`),
      { cache: "no-store", signal: controller ? controller.signal : undefined }
    );
    if (!res.ok) return;
    const data = await res.json();
    if (data && data.ok) {
      markConnected("● 已连接");
      if (!data.unchanged && data.snapshot) {
        onStateSnapshot(data.snapshot);
      }
    }
  } catch (e) {
    if (!e || e.name !== "AbortError") console.error("pollStateOnce error:", e);
  } finally {
    if (timer) clearTimeout(timer);
    pollInFlight = false;
  }
}

function openSseConnection(code, token) {
  if (isOfflineCampaignMode() || code === "CAMPAIGN" || token === "CAMPAIGN_TOKEN") return;
  if (typeof EventSource === "undefined") return;
  if (eventSource) {
    try { eventSource.close(); } catch (e) {}
    eventSource = null;
  }
  const ssePath = `/api/rooms/${encodeURIComponent(code)}/stream?token=${encodeURIComponent(token)}`;
  eventSource = new EventSource(window.Platform?.resolveApiUrl ? window.Platform.resolveApiUrl(ssePath) : ssePath);
  eventSource.addEventListener("ping", () => {
    lastSseAt = Date.now();
    markConnected("● 已连接");
  });
  eventSource.addEventListener("state", (ev) => {
    lastSseAt = Date.now();
    markConnected("● 已连接");
    try { onStateSnapshot(JSON.parse(ev.data)); } catch (e) { console.error("Parse state error:", e); }
  });
  eventSource.onerror = () => {
    // SSE 波动时由兜底轮询无缝接管；仅当连接完全关闭时主动延迟重建
    if (Date.now() - lastSseAt > 18000 || !state) {
      markReconnecting("● 重连中...");
      pollStateOnce();
    }
    if (eventSource && eventSource.readyState === EventSource.CLOSED && roomCode === code && myToken === token) {
      clearTimeout(sseReconnectTimer);
      sseReconnectTimer = setTimeout(() => {
        if (roomCode === code && myToken === token) openSseConnection(code, token);
      }, 3000);
    }
  };
}

function connectStream(code, token) {
  disconnectStream();
  roomCode = code;
  myToken = token;
  lastSseAt = 0;
  lastStateRev = state && state.code === code && typeof state.rev === "number" ? state.rev : 0;

  const badge = document.getElementById("header-conn-badge");
  badge.classList.remove("hidden");
  badge.textContent = "● 连接中...";

  // 若本地还没有该房间快照，立即拉取一次最新状态；已有快照则按 rev 增量校验，避免重复首帧渲染
  pollStateOnce(lastStateRev === 0);

  // 双通道兜底：服务器每 15 秒发送具名 ping 心跳；仅在 SSE 静默超 18 秒或断开时触发增量轮询
  pollTimer = setInterval(() => {
    if (!roomCode || !myToken || document.visibilityState === "hidden") return;
    const sseClosed = !eventSource || eventSource.readyState !== EventSource.OPEN;
    if (sseClosed || Date.now() - lastSseAt > 18000) {
      pollStateOnce(false);
    }
  }, 2500);

  openSseConnection(code, token);
}

function disconnectStream() {
  if (eventSource) { try { eventSource.close(); } catch (e) {} eventSource = null; }
  if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
  if (sseReconnectTimer) { clearTimeout(sseReconnectTimer); sseReconnectTimer = null; }
  if (countdownTimer) { clearInterval(countdownTimer); countdownTimer = null; }
  pollInFlight = false;
}

// 手机切后台返回或网络恢复时，立即检查 SSE 并同步最新状态
function resumeConnectionIfNeeded() {
  if (isOfflineCampaignMode()) return;
  if (!roomCode || !myToken) return;
  if (document.visibilityState === "hidden") return;
  pollStateOnce(false);
  if (!eventSource || eventSource.readyState === EventSource.CLOSED || Date.now() - lastSseAt > 20000) {
    openSseConnection(roomCode, myToken);
  }
}

document.addEventListener("visibilitychange", resumeConnectionIfNeeded);
window.addEventListener("online", resumeConnectionIfNeeded);

function setActionPanelCollapsed(collapsed, byUser = false) {
  actionPanelCollapsed = Boolean(collapsed);
  if (byUser) {
    actionPanelUserToggled = true;
    actionPanelPreferCollapsed = actionPanelCollapsed;
    actionPanelManualCollapsedPromptId = actionPanelCollapsed ? (state?.game?.myPrompt?.id ?? null) : null;
  }
  // 移动端展开操作栏时自动收起日志/聊天抽屉，避免双抽屉互相遮挡
  if (!actionPanelCollapsed && !isDesktopDrawerViewport()) {
    const aside = document.getElementById("side-drawer-aside");
    if (aside && aside.classList.contains("drawer-open")) {
      setDrawer(false, false);
    }
  }
  document.body.classList.toggle("action-panel-collapsed", actionPanelCollapsed);
  const btn = document.getElementById("btn-toggle-action-panel");
  if (btn) {
    btn.setAttribute("aria-expanded", String(!actionPanelCollapsed));
    btn.textContent = actionPanelCollapsed ? "展开操作栏" : "收起操作栏";
  }
  if (currentView === "game") {
    requestAnimationFrame(() => {
      RelationshipWeb.schedule();
      IslandAtmosphere.schedule();
    });
  }
}

function updatePortraitHint() {
  const forced = document.body.classList.contains("force-landscape");
  const width = forced ? window.innerHeight : window.innerWidth;
  const height = forced ? window.innerWidth : window.innerHeight;
  const isShortLandscape = width > height && height <= 540;
  document.body.classList.toggle("short-landscape", isShortLandscape);
  // 手机端窄横屏默认折叠左侧操作栏（未手动展开且非自己操作时），给生态岛留出全屏空间
  if (currentView === "game" && isShortLandscape && !actionPanelUserToggled && !state?.game?.myPrompt) {
    setActionPanelCollapsed(true, false);
  }
  if (currentView === "game") {
    RelationshipWeb.schedule();
    IslandAtmosphere.schedule();
  }
}

function onStateSnapshot(snap) {
  if (!snap) return;
  // 剧情状态由本地战役保管，离开收藏阁时再绘制当前棋盘。
  if (currentView === "ledger" && snap.code === "CAMPAIGN") return;
  // 按 rev 去重，避免 POST 直返快照与 SSE / 兜底轮询重复触发整盘渲染
  if (
    state &&
    state.code === snap.code &&
    typeof snap.rev === "number" &&
    snap.rev <= lastStateRev
  ) {
    return;
  }
  if (typeof snap.rev === "number") lastStateRev = snap.rev;
  state = snap;

  if (!snap.game || !snap.game.myPrompt || (pendingTargetPick && pendingTargetPick.promptId !== snap.game.myPrompt.id)) {
    pendingTargetPick = null;
    document.getElementById("target-prompt").classList.add("hidden");
  }

  document.getElementById("header-room-badge").classList.remove("hidden");
  document.getElementById("header-room-badge").textContent = `房间: ${snap.code}`;
  document.getElementById("btn-leave-room").classList.remove("hidden");

  renderChats(snap.chats || [], snap.members || [], snap.myMemberId);

  if (snap.status === "ended" || snap.game?.winType) {
    document.getElementById("header-round-badge").classList.remove("hidden");
    document.getElementById("header-round-badge").textContent = `已结束 (第 ${snap.game.roundNum} 回合)`;
    document.getElementById("modal-overlay").classList.add("hidden");
    showView("gameover");
    renderGameOver();
    Sound.syncBgmForGameState(snap, "gameover");
    playedWinSound = true;
  } else if (snap.status === "waiting") {
    playedWinSound = false;
    lastRenderedLogId = 0; lastActionAnimId = 0; lastEnvBannerId = 0; lastSpeedupAnnouncedAt = 0; introTipShownForGame = false;
    actionPanelUserToggled = false;
    actionPanelPreferCollapsed = false;
    actionPanelManualCollapsedPromptId = null;
    prevHpByPid = {};
    document.getElementById("panel-log").innerHTML = "";
    document.getElementById("header-round-badge").classList.add("hidden");
    document.getElementById("header-turn-badge").classList.add("hidden");
    document.getElementById("btn-toggle-action-panel").classList.add("hidden");
    showView("waiting");
    renderWaitingRoom();
    Sound.syncBgmForGameState(snap, "waiting");
    // 等待区提前静默预热对局 BGM 与立绘，避免开局首回合抢带宽
    if (typeof preloadSpeciesAssets === "function") preloadSpeciesAssets();
    if (typeof Sound.preloadBgm === "function") Sound.preloadBgm("natural");
  } else if (snap.status === "playing") {
    playedWinSound = false;
    document.getElementById("header-round-badge").classList.remove("hidden");
    document.getElementById("header-round-badge").textContent = `第 ${Math.max(1, snap.game.roundNum)} 回合`;
    document.getElementById("header-turn-badge").classList.remove("hidden");
    document.getElementById("btn-toggle-action-panel").classList.remove("hidden");
    showView("game");
    document.getElementById("btn-toggle-drawer").classList.remove("hidden");
    syncDrawerToggleLabel();
    if (!introTipShownForGame) {
      introTipShownForGame = true;
      if (snap.code !== "CAMPAIGN" && typeof showGameIntroTip === "function" && !window.Tutorial?.isActive()) {
        showGameIntroTip();
      }
    }
    updatePortraitHint();
    renderGame();
    Sound.syncBgmForGameState(snap, "game");
  }
}

let desktopDrawerCollapsed = false;

function isDesktopDrawerViewport() {
  return window.innerWidth >= 1280 && !document.body.classList.contains("force-landscape") && !document.body.classList.contains("short-landscape");
}

function syncDrawerToggleLabel() {
  const labelEl = document.getElementById("btn-toggle-drawer-label");
  const trigger = document.getElementById("btn-toggle-drawer");
  if (!trigger) return;
  const noun = window.StoryCampaign?.isActive?.() ? "生态日志" : "日志/聊天";
  if (isDesktopDrawerViewport()) {
    const expanded = !desktopDrawerCollapsed;
    trigger.setAttribute("aria-expanded", String(expanded));
    if (labelEl) labelEl.textContent = expanded ? `收起${noun}` : `展开${noun}`;
  } else {
    const expanded = document.getElementById("side-drawer-aside")?.classList.contains("drawer-open");
    trigger.setAttribute("aria-expanded", String(Boolean(expanded)));
    if (labelEl) labelEl.textContent = noun;
  }
}

function setDesktopDrawerCollapsed(collapsed) {
  desktopDrawerCollapsed = Boolean(collapsed);
  document.body.classList.toggle("desktop-drawer-collapsed", desktopDrawerCollapsed);
  syncDrawerToggleLabel();
  if (currentView === "game") {
    requestAnimationFrame(() => {
      RelationshipWeb.schedule();
      IslandAtmosphere.schedule();
    });
  }
}

function setDrawer(open, returnFocus = true) {
  const aside = document.getElementById("side-drawer-aside");
  const trigger = document.getElementById("btn-toggle-drawer");
  if (isDesktopDrawerViewport()) {
    setDesktopDrawerCollapsed(!open);
    return;
  }
  const wasOpen = trigger.getAttribute("aria-expanded") === "true";
  // 移动端展开日志/聊天抽屉时自动收起浮动操作栏，保持生态岛视野清爽
  if (open && !actionPanelCollapsed) {
    setActionPanelCollapsed(true, false);
  }
  aside.classList.toggle("drawer-closed", !open);
  aside.classList.toggle("drawer-open", open);
  document.getElementById("drawer-scrim").classList.toggle("is-open", open);
  trigger.setAttribute("aria-expanded", String(open));
  syncDrawerToggleLabel();
  if (open) document.getElementById(activeSideTab === "log" ? "tab-btn-log" : "tab-btn-chat").focus({ preventScroll: true });
  else if (wasOpen && returnFocus) trigger.focus({ preventScroll: true });
}

function showView(name) {
  if (name !== currentView) {
    Popover.hide();
    if (!isDesktopDrawerViewport()) setDrawer(false, false);
    if (currentView === "game") {
      IslandAtmosphere.reset();
      RelationshipWeb.reset();
      TableFX.reset();
      clearInterval(countdownTimer);
      countdownTimer = null;
      controlsStamp = null;
      clearTimeout(cinematicTimer);
      document.getElementById("cinematic-overlay").classList.add("hidden");
      document.getElementById("action-spotlight").textContent = "等待首步行动...";
      document.getElementById("action-spotlight").className = "rounded-xl border border-[#c9a66b]/30 bg-black/35 px-2.5 py-2 text-center text-xs font-semibold text-[#f5ebd6]";
      document.getElementById("btn-toggle-drawer").classList.add("hidden");
      document.getElementById("header-turn-badge").classList.add("hidden");
      document.getElementById("btn-toggle-action-panel").classList.add("hidden");
      if (typeof hideGameIntroTip === "function") hideGameIntroTip();
      else document.getElementById("game-intro-tip").classList.add("hidden");
      if (typeof speedupTimer !== "undefined" && speedupTimer) { clearTimeout(speedupTimer); speedupTimer = null; }
      document.getElementById("speedup-overlay").classList.add("hidden");
      actionPanelPreferCollapsed = false;
      actionPanelManualCollapsedPromptId = null;
      setActionPanelCollapsed(false, false);
      setDesktopDrawerCollapsed(false);
    }
    currentView = name;
  }
  document.body.classList.toggle("is-game-view", name === "game");
  document.body.classList.toggle("is-ledger-view", name === "ledger");
  document.getElementById("btn-header-campaign")?.classList.toggle("hidden", name !== "lobby");
  if (name !== "game" && document.body.classList.contains("force-landscape")) {
    document.body.classList.remove("force-landscape");
    const lbtn = document.getElementById("btn-landscape");
    if (lbtn && !document.fullscreenElement) lbtn.textContent = "全屏模式";
  }
  ["lobby", "waiting", "game", "gameover", "ledger"].forEach(v => {
    document.getElementById(`view-${v}`).classList.toggle("hidden", v !== name);
  });
  updatePortraitHint();
}

;
// ============================================================================
// 5. 真人公屏/私聊
// ============================================================================

function syncChatTargetSelect(selectEl, members, myMemberId) {
  const others = members.filter(m => m.id !== myMemberId);
  const sig = others.map(m => `${m.id}:${m.name}:${m.online ? 1 : 0}`).join("|");
  if (selectEl.dataset.sig === sig) return;
  selectEl.dataset.sig = sig;
  const prev = selectEl.value;
  let html = `<option value="public">公屏（全体真人可见）</option>`;
  others.forEach(m => { html += `<option value="private:${m.id}">私聊 ➔ ${escapeHtml(m.name)}${m.online ? "" : " (离线)"}</option>`; });
  selectEl.innerHTML = html;
  if ([...selectEl.options].some(o => o.value === prev)) selectEl.value = prev;
}

function renderChats(chats, members, myMemberId) {
  syncChatTargetSelect(document.getElementById("wait-chat-target"), members, myMemberId);
  syncChatTargetSelect(document.getElementById("game-chat-target"), members, myMemberId);
  const waitList = document.getElementById("wait-chat-list");
  const gameList = document.getElementById("game-chat-list");
  let hasNew = false, newIncoming = 0;

  if (chats.length === 0) {
    if (lastRenderedChatId === 0) {
      const empty = `<div class="text-center text-[#7d918a] py-8">暂无聊天消息，真人玩家可在此公屏发言或私聊结盟。</div>`;
      waitList.innerHTML = empty; gameList.innerHTML = empty;
    }
    return;
  }
  if (lastRenderedChatId === 0) { waitList.innerHTML = ""; gameList.innerHTML = ""; }

  chats.forEach(c => {
    if (c.id <= lastRenderedChatId) return;
    lastRenderedChatId = c.id;
    hasNew = true;
    if (!c.isSelf) newIncoming++;

    const buildBubble = () => {
      const wrap = document.createElement("div");
      wrap.className = c.isSelf ? "flex flex-col items-end" : "flex flex-col items-start";
      const isPriv = c.channel === "private";
      const header = isPriv ? (c.isSelf ? `[私聊] ➔ ${escapeHtml(c.toName)}` : `[私聊] ${escapeHtml(c.fromName)}`) : escapeHtml(c.fromName);
      const bubbleCls = isPriv
        ? "bg-purple-950/80 border border-purple-400/40 text-purple-100"
        : (c.isSelf ? "bg-[#b89252] text-[#0f1614] font-medium" : "bg-white/10 text-[#f2ead9] border border-white/10");
      wrap.innerHTML = `
        <div class="text-[10px] text-[#8da19a] mb-0.5 px-1">${header} · ${fmtTime(c.ts)}</div>
        <div class="max-w-[88%] px-3 py-1.5 rounded-xl break-words ${bubbleCls}">${escapeHtml(c.text)}</div>
      `;
      return wrap;
    };
    waitList.appendChild(buildBubble());
    gameList.appendChild(buildBubble());
  });

  if (hasNew) {
    waitList.scrollTop = waitList.scrollHeight;
    gameList.scrollTop = gameList.scrollHeight;
    if (newIncoming > 0) {
      Sound.play("chat");
      if (state.status === "playing" && activeSideTab !== "chat") {
        unreadChatCount += newIncoming;
        const badge = document.getElementById("chat-unread-badge");
        badge.textContent = String(unreadChatCount);
        badge.classList.remove("hidden");
        const dDot = document.getElementById("drawer-unread-dot");
        if (dDot) { dDot.textContent = String(unreadChatCount); dDot.classList.remove("hidden"); }
      }
    }
  }
}

async function sendChatFrom(inputId, selectId) {
  const inp = document.getElementById(inputId);
  const sel = document.getElementById(selectId);
  const text = inp.value.trim();
  if (!text || !roomCode || !myToken) return;
  const val = sel.value || "public";
  const body = { token: myToken, text, channel: "public" };
  if (val.startsWith("private:")) { body.channel = "private"; body.toMemberId = Number(val.split(":")[1]); }
  inp.value = "";
  try { await apiPost(`/api/rooms/${roomCode}/chat`, body); } catch (e) { showToast(e.message); }
}


;
// ============================================================================
// 6. 等待室、全岛地质灾害模拟、2.5D 卡牌桌面与 24 动作专属特效
// ============================================================================


// ============================================================================
// 直接效果悬停/长按预览引擎（仅模拟直接数值变化，不触发灭绝/连带灭绝，随机判定以 ? 显示）
// ============================================================================
const ActionPreview = {
  _clearTimer: 0,
  _affectedCards: [],
  _hintedCards: [],

  clear() {
    clearTimeout(this._clearTimer);
    this._clearTimer = 0;
    for (const card of this._affectedCards) {
      card.classList.remove("preview-affected", "preview-uncertain-card");
      card.querySelectorAll(".preview-badge").forEach(el => el.remove());
      const hpNum = card._parts?.hpNumber;
      if (hpNum && hpNum.dataset.origHpText !== undefined) {
        hpNum.textContent = hpNum.dataset.origHpText;
        hpNum.classList.remove("hp-num-preview-loss", "hp-num-preview-gain", "hp-num-preview-uncertain");
        delete hpNum.dataset.origHpText;
      }
      const hpSlot = card._parts?.hpSlot;
      if (hpSlot && hpSlot.dataset.origHpHtml !== undefined) {
        hpSlot.innerHTML = hpSlot.dataset.origHpHtml;
        delete hpSlot.dataset.origHpHtml;
      }
    }
    this._affectedCards = [];
    for (const card of this._hintedCards) {
      card.classList.remove("preview-valid-hint");
    }
    this._hintedCards = [];
  },

  _renderPreviewHealth(curHp, simHp, uncertain) {
    const fillAt = (hp, i) => Math.max(0, Math.min(1, hp - i));
    const barColor = curHp <= 1.5 ? "#c44d5a" : curHp <= 3 ? "#dbaa53" : "#63c69e";
    const cells = Array.from({ length: 6 }, (_, i) => {
      const curFill = fillAt(curHp, i);
      if (uncertain) {
        return `<span class="hp-segment hp-seg-uncertain" style="--hp-fill:${curFill};--hp-before:${curFill}"></span>`;
      }
      const simFill = fillAt(simHp, i);
      if (simFill < curFill) {
        return `<span class="hp-segment hp-seg-sim-loss" style="--hp-fill:${simFill};--hp-sim-from:${curFill}"></span>`;
      }
      if (simFill > curFill) {
        return `<span class="hp-segment hp-seg-sim-gain" style="--hp-fill:${curFill};--hp-sim-to:${simFill}"></span>`;
      }
      return `<span class="hp-segment" style="--hp-fill:${curFill};--hp-before:${curFill}"></span>`;
    }).join("");
    return `<div class="hp-track hp-track-preview" aria-hidden="true" style="--hp-ink:${barColor}">${cells}</div>`;
  },

  _applyCardPreview(p, opts) {
    const card = specimenCards.get(p.pid);
    if (!card || !card._parts) return;
    card.classList.add("preview-affected");
    if (opts.uncertain) card.classList.add("preview-uncertain-card");
    if (!this._affectedCards.includes(card)) this._affectedCards.push(card);

    const portrait = card.querySelector(".portrait-box");
    if (portrait && opts.badge) {
      portrait.querySelectorAll(".preview-badge").forEach(el => el.remove());
      const badge = document.createElement("span");
      badge.className = "preview-badge";
      badge.dataset.tone = opts.tone || (opts.uncertain ? "uncertain" : (opts.delta < 0 ? "loss" : (opts.delta > 0 ? "gain" : "info")));
      badge.textContent = opts.badge;
      portrait.appendChild(badge);
    }

    if (opts.uncertain || typeof opts.delta === "number") {
      const hpNum = card._parts.hpNumber;
      const hpSlot = card._parts.hpSlot;
      if (hpNum && hpNum.dataset.origHpText === undefined) {
        hpNum.dataset.origHpText = hpNum.textContent;
      }
      if (hpSlot && hpSlot.dataset.origHpHtml === undefined) {
        hpSlot.dataset.origHpHtml = hpSlot.innerHTML;
      }
      if (opts.uncertain) {
        if (hpNum) {
          hpNum.textContent = `${fmtHp(p.hp)} → ?`;
          hpNum.classList.add("hp-num-preview-uncertain");
        }
        if (hpSlot) hpSlot.innerHTML = this._renderPreviewHealth(p.hp, p.hp, true);
      } else if (typeof opts.delta === "number" && opts.delta !== 0) {
        const simHp = Math.max(0, Math.min(6, +(p.hp + opts.delta).toFixed(2)));
        if (hpNum) {
          hpNum.textContent = `${fmtHp(p.hp)} → ${fmtHp(simHp)}`;
          hpNum.classList.add(opts.delta < 0 ? "hp-num-preview-loss" : "hp-num-preview-gain");
        }
        if (hpSlot) hpSlot.innerHTML = this._renderPreviewHealth(p.hp, simHp, false);
      }
    }
  },

  previewActionButton(g, actionType, validTargets = [], autoClearMs = 0) {
    this.clear();
    if (!g) return;
    const actor = g.players.find(p => p.isSelf) || (g.activePid != null ? g.players.find(p => p.pid === g.activePid) : null);
    if (!actor || !actor.alive) return;

    if (actionType === "reproduce") {
      this._applyCardPreview(actor, { delta: 2, badge: "下回合 +2", tone: "gain" });
    } else if (actionType === "migrate") {
      const parasitized = g.players.some(x => x.alive && window.GameIds?.isParasite(x) && (x.finalHostId === actor.pid || (x.intermediateHostIds || []).includes(actor.pid)));
      if (parasitized) this._applyCardPreview(actor, { delta: 3, badge: "防寄生 · 下回合 +3", tone: "gain" });
      else this._applyCardPreview(actor, { badge: "3回合防寄生", tone: "info" });
    } else if (actionType === "self_clean") {
      this._applyCardPreview(actor, { badge: "下回合免寄生", tone: "info" });
    } else if (actionType === "parasitic_spec") {
      this._applyCardPreview(actor, { badge: "转为寄生虫", tone: "info" });
    } else if (actionType === "end_turn") {
      if (actor.hasPhotosynthesis) {
        this._applyCardPreview(actor, { delta: 1, badge: "光合 +1", tone: "gain" });
      }
    } else if (Array.isArray(validTargets) && validTargets.length > 0) {
      for (const pid of validTargets) {
        const card = specimenCards.get(pid);
        if (card) {
          card.classList.add("preview-valid-hint");
          this._hintedCards.push(card);
        }
      }
    }

    if (autoClearMs > 0) {
      this._clearTimer = setTimeout(() => this.clear(), autoClearMs);
    }
  },

  previewTarget(g, actionType, targetPid, autoClearMs = 0) {
    this.clear();
    if (!g) return;
    const actor = g.players.find(p => p.isSelf) || (g.activePid != null ? g.players.find(p => p.pid === g.activePid) : null);
    const target = g.players.find(p => p.pid === targetPid);
    if (!actor || !target || !target.alive) return;

    if (actionType === "compete") {
      this._applyCardPreview(actor, { uncertain: true, badge: "骰子 ?", tone: "uncertain" });
      this._applyCardPreview(target, { uncertain: true, badge: "骰子 ?", tone: "uncertain" });
    } else if (actionType === "animal_prey") {
      const isAmbush = actor.stealthAmbushTargetId === target.pid && actor.stealthAmbushRound === g.roundNum;
      if (isAmbush) {
        this._applyCardPreview(target, { delta: -3, badge: "伏击 -3", tone: "loss" });
        this._applyCardPreview(actor, { delta: 2, badge: "伏击 +2", tone: "gain" });
      } else if (target.hasShell) {
        this._applyCardPreview(target, { badge: "贝壳抵御 (0)", tone: "info" });
        this._applyCardPreview(actor, { badge: "被贝壳抵御", tone: "info" });
      } else {
        const hasRandomDodge =
          target.species === "鸟类" ||
          (window.GameIds?.isSpecies(target, GameIds.SPECIES.ANNELID) && window.GameIds?.isTaxon(actor, GameIds.TAXON.INVERTEBRATE)) ||
          target.species === "被子植物" ||
          (window.GameIds?.isPlant(target) && Array.isArray(target.learnedToxins) && target.learnedToxins.includes(actor.species));
        if (hasRandomDodge) {
          this._applyCardPreview(target, { uncertain: true, badge: "?", tone: "uncertain" });
          this._applyCardPreview(actor, { uncertain: true, badge: "?", tone: "uncertain" });
        } else {
          let baseDmg = 1.0;
          if (window.GameIds?.isSpecies(actor, GameIds.SPECIES.AMPHIBIAN) && window.GameIds?.isTaxon(target, GameIds.TAXON.INVERTEBRATE)) baseDmg += 1.0;
          if (window.GameIds?.isSpecies(actor, GameIds.SPECIES.MAMMAL) && window.GameIds?.isTaxon(target, GameIds.TAXON.VERTEBRATE)) baseDmg += 1.0;
          this._applyCardPreview(target, { delta: -baseDmg, badge: `-${fmtHp(baseDmg)}`, tone: "loss" });
          this._applyCardPreview(actor, { delta: 1, badge: "+1", tone: "gain" });
        }
      }
    } else if (actionType === "parasite_feed") {
      if (target.hasShell) {
        this._applyCardPreview(target, { badge: "贝壳抵御 (0)", tone: "info" });
      } else if (target.learnedImmuneCount > 0 || target.learnedRepellentCount > 0) {
        this._applyCardPreview(target, { uncertain: true, badge: "?", tone: "uncertain" });
        this._applyCardPreview(actor, { uncertain: true, badge: "?", tone: "uncertain" });
      } else {
        const isFinal = actor.finalHostId === target.pid;
        const dmg = isFinal ? 0.5 : 1.0;
        this._applyCardPreview(target, { delta: -dmg, badge: `-${fmtHp(dmg)}`, tone: "loss" });
        this._applyCardPreview(actor, { delta: 0.5, badge: "+0.5", tone: "gain" });
      }
    } else if (actionType === "carnivore_plant") {
      if (target.hasShell) {
        this._applyCardPreview(target, { badge: "贝壳抵御 (0)", tone: "info" });
      } else if (target.species === "鸟类") {
        this._applyCardPreview(target, { uncertain: true, badge: "?", tone: "uncertain" });
        this._applyCardPreview(actor, { uncertain: true, badge: "?", tone: "uncertain" });
      } else {
        this._applyCardPreview(target, { delta: -1, badge: "-1", tone: "loss" });
        this._applyCardPreview(actor, { delta: 1, badge: "+1", tone: "gain" });
      }
    } else if (actionType === "root_expansion") {
      if (target.hasShell) {
        this._applyCardPreview(target, { badge: "贝壳抵御 (0)", tone: "info" });
      } else {
        this._applyCardPreview(target, { delta: -1, badge: "-1", tone: "loss" });
        this._applyCardPreview(actor, { delta: 1, badge: "+1", tone: "gain" });
      }
    } else if (actionType === "stealth_ambush") {
      this._applyCardPreview(target, { badge: "下回合伏击 -3", tone: "info" });
      this._applyCardPreview(actor, { badge: "暗中蓄力", tone: "info" });
    } else if (actionType === "brood_parasitism") {
      this._applyCardPreview(target, { badge: "2回合后 -1", tone: "info" });
      this._applyCardPreview(actor, { badge: "2回合后 +2", tone: "gain" });
    } else if (actionType === "psych_war") {
      this._applyCardPreview(target, { badge: "下回合禁捕", tone: "info" });
    } else if (actionType === "symbiosis_facultative") {
      this._applyCardPreview(target, { badge: "邀约兼性 ?", tone: "uncertain" });
      this._applyCardPreview(actor, { badge: "待回应 ?", tone: "uncertain" });
    } else if (actionType === "symbiosis_obligate") {
      this._applyCardPreview(target, { badge: "邀约专性 ?", tone: "uncertain" });
      this._applyCardPreview(actor, { badge: "待回应 ?", tone: "uncertain" });
    } else if (actionType === "host_switch" || actionType === "host_succession") {
      this._applyCardPreview(target, { badge: "设为终宿主", tone: "info" });
    }

    if (autoClearMs > 0) {
      this._clearTimer = setTimeout(() => this.clear(), autoClearMs);
    }
  }
};

function syncSelectedActionButtons() {
  const box = document.getElementById("action-buttons");
  if (!box) return;
  const activeType = pendingTargetPick ? pendingTargetPick.actionType : null;
  box.querySelectorAll("button[data-tut-action]").forEach(btn => {
    btn.classList.toggle("is-selected-action", Boolean(activeType && btn.dataset.tutAction === activeType));
  });
}

function cancelPendingTargetPick(silent = false) {
  if (!pendingTargetPick) return false;
  const prevLabel = pendingTargetPick.label || "";
  pendingTargetPick = null;
  ActionPreview.clear();
  document.getElementById("target-prompt")?.classList.add("hidden");
  syncSelectedActionButtons();
  if (state && state.game) renderIslandBoard(state.game);
  if (window.Tutorial && window.Tutorial.isActive()) window.Tutorial.syncHighlights();
  if (!silent && prevLabel) showToast(`已取消【${prevLabel}】`);
  return true;
}

function bindActionPreviewTriggers(button, actionType, validTargets = []) {
  button.addEventListener("mouseenter", () => {
    if (_hoverMediaQuery.matches && state?.game && !button.disabled) {
      ActionPreview.previewActionButton(state.game, actionType, validTargets);
    }
  });
  button.addEventListener("mouseleave", () => {
    if (_hoverMediaQuery.matches) ActionPreview.clear();
  });
  let pressTimer = 0;
  let startX = 0, startY = 0;
  button.addEventListener("touchstart", event => {
    if (event.touches.length !== 1 || button.disabled) return;
    const t = event.touches[0];
    startX = t.clientX; startY = t.clientY;
    clearTimeout(pressTimer);
    pressTimer = setTimeout(() => {
      if (state?.game) ActionPreview.previewActionButton(state.game, actionType, validTargets, 2200);
    }, 280);
  }, { passive: true });
  button.addEventListener("touchmove", event => {
    if (!pressTimer || event.touches.length !== 1) return;
    const t = event.touches[0];
    if (Math.hypot(t.clientX - startX, t.clientY - startY) > 10) {
      clearTimeout(pressTimer); pressTimer = 0;
    }
  }, { passive: true });
  const stopPress = () => { clearTimeout(pressTimer); pressTimer = 0; };
  button.addEventListener("touchend", stopPress, { passive: true });
  button.addEventListener("touchcancel", stopPress, { passive: true });
}

function renderWaitingRoom() {
  document.getElementById("wait-room-code").textContent = state.code;
  const count = state.members.length;
  document.getElementById("wait-seat-summary").textContent = window.I18n ? I18n.t("wait.joined_summary", { count }) : `已加入 ${count} / 9 位真人`;
  document.getElementById("wait-ai-summary").textContent = window.I18n ? I18n.t("wait.ai_summary", { count: 9 - count }) : `剩余 ${9 - count} 个席位将由 AI 自动补位`;

  const grid = document.getElementById("wait-member-grid");
  grid.innerHTML = "";
  for (let i = 0; i < 9; i++) {
    const m = state.members[i];
    const div = document.createElement("div");
    div.className = "wait-seat";
    div.toggleAttribute("data-self", Boolean(m?.isSelf));
    div.toggleAttribute("data-empty", !m);
    if (m) {
      div.innerHTML = `
        <div class="wait-seat-head">
          <span class="seat-stamp" aria-hidden="true">#${i + 1}</span>
          <span class="text-[11px] font-medium ${m.online ? "seat-online text-emerald-300" : "text-amber-300"}">${m.online ? "● 在线" : "● 离线"}</span>
        </div>
        <div class="min-w-0">
          <div class="text-xs font-bold text-[#f5ebd6] break-words">${escapeHtml(m.name)} ${m.isHost ? "(房主)" : ""}</div>
          <div class="text-[11px] text-[#9cb0a9]">${m.isSelf ? "我" : "真人玩家"}</div>
        </div>
      `;
    } else {
      div.innerHTML = `<div class="wait-seat-head"><span class="seat-stamp">席位 #${i + 1}</span></div><span class="text-[11px] text-[#a1b0a7]">AI 补位</span>`;
    }
    grid.appendChild(div);
  }
  document.getElementById("wait-host-controls").classList.toggle("hidden", !state.isHost);
  document.getElementById("wait-guest-tip").classList.toggle("hidden", state.isHost);
}

function renderCinematicBanner(banner) {
  const overlay = document.getElementById("cinematic-overlay");
  const tableEl = document.getElementById("eco-table");
  if (!banner) {
    overlay.classList.add("hidden");
    clearTimeout(cinematicTimer);
    return false;
  }
  if (banner.id <= lastEnvBannerId) return false;
  lastEnvBannerId = banner.id;
  const duration = state.game?.allHumansEliminated ? 1000 : Math.max(1500, state.game?.aiSpeed || state.aiSpeed || 0);
  const remaining = Math.min(duration, duration - (Date.now() - banner.ts));
  clearTimeout(cinematicTimer);
  if (remaining < 80) {
    overlay.classList.add("hidden");
    return false;
  }

  const theme = banner.kind === "event" ? GEOLOGICAL_WEATHER[state.game.currentEvent] : banner.kind;
  let cardStyle = "bg-[#0e1923]/92 border-sky-400/55 text-white";
  let iconBg = "bg-sky-500/20 text-sky-300 border border-sky-400/40";
  let affCls = "bg-sky-400/20 text-sky-100 border border-sky-300/30";
  let kicker = "GEOLOGICAL ERA · 地质年代";
  let svgIcon = `<svg viewBox="0 0 24 24" class="w-8 h-8" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 3h14M5 21h14M7 3v4a5 5 0 0 0 10 0V3M7 21v-4a5 5 0 0 1 10 0v4"/></svg>`;
  let quake = false;

  if (banner.kind === "plague") {
    cardStyle = "bg-[#230b10]/92 border-rose-500/65 text-white";
    iconBg = "bg-rose-500/25 text-rose-300 border border-rose-400/50";
    affCls = "bg-rose-500/25 text-rose-100 border border-rose-400/40";
    kicker = "BIOLOGICAL HAZARD · 瘟疫爆发";
    svgIcon = getFxSvgGlyph("parasite", 32);
  } else if (banner.kind === "event") {
    kicker = "GEOLOGICAL EVENT · 地质事件";
    const mode = theme;
    if (mode === "snow") { cardStyle = "bg-[#0a1d2a]/92 border-cyan-300/55 text-white"; iconBg = "bg-cyan-400/20 text-cyan-200 border border-cyan-300/40"; affCls = "bg-cyan-400/20 text-cyan-100"; }
    else if (mode === "ember") { quake = true; cardStyle = "bg-[#261009]/92 border-orange-400/65 text-white"; iconBg = "bg-orange-500/25 text-orange-300 border border-orange-400/50"; affCls = "bg-orange-500/20 text-orange-100"; }
    else if (mode === "meteor") { quake = true; cardStyle = "bg-[#240e12]/92 border-amber-400/65 text-white"; iconBg = "bg-amber-500/25 text-amber-300 border border-amber-400/50"; affCls = "bg-amber-500/20 text-amber-100"; }
    else if (mode === "rain") { cardStyle = "bg-[#0b1929]/92 border-blue-400/55 text-white"; iconBg = "bg-blue-400/20 text-blue-200 border border-blue-300/40"; affCls = "bg-blue-400/20 text-blue-100"; }
    else if (mode === "split") { quake = true; cardStyle = "bg-[#21150d]/92 border-amber-500/60 text-white"; iconBg = "bg-amber-500/20 text-amber-200 border border-amber-400/40"; affCls = "bg-amber-500/20 text-amber-100"; }
    else if (mode === "purple") { cardStyle = "bg-[#1c0e29]/92 border-purple-400/55 text-white"; iconBg = "bg-purple-400/20 text-purple-200 border border-purple-300/40"; affCls = "bg-purple-400/20 text-purple-100"; }
    else if (mode === "bubble") { cardStyle = "bg-[#092026]/92 border-teal-400/55 text-white"; iconBg = "bg-teal-400/20 text-teal-200 border border-teal-300/40"; affCls = "bg-teal-400/20 text-teal-100"; }
    else if (mode === "life") { cardStyle = "bg-[#0b231a]/92 border-emerald-400/60 text-white"; iconBg = "bg-emerald-400/20 text-emerald-300 border border-emerald-300/40"; affCls = "bg-emerald-400/20 text-emerald-100"; }
    svgIcon = `<svg viewBox="0 0 24 24" class="w-8 h-8" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 2L2 20h20L12 2zm0 6v5m0 3h.01" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }

  const card = document.getElementById("cinematic-card");
  card.dataset.theme = theme || "";
  card.className = `ornamented relative z-10 max-w-md w-full rounded-2xl border p-5 sm:p-6 text-center shadow-2xl overflow-hidden anim-cinematic ${cardStyle}`;
  const iconEl = document.getElementById("cinematic-icon");
  iconEl.className = `w-14 h-14 mx-auto mb-2.5 rounded-2xl flex items-center justify-center shadow-md ${iconBg}`;
  iconEl.innerHTML = svgIcon;
  document.getElementById("cinematic-kicker").textContent = kicker;
  document.getElementById("cinematic-title").textContent = banner.title;
  document.getElementById("cinematic-sub").textContent = banner.subtitle;
  const affEl = document.getElementById("cinematic-aff");
  affEl.className = `inline-block text-xs mt-3 px-3.5 py-1 rounded-full font-semibold ${affCls}`;
  affEl.textContent = banner.affectedText;

  overlay.classList.remove("hidden");
  card.classList.remove("anim-cinematic");
  const progress = document.getElementById("cinematic-progress");
  progress.style.animation = "none";
  void card.offsetWidth;
  card.classList.add("anim-cinematic");
  progress.style.animation = reducedMotion.matches ? "none" : `cinematic-progress ${duration}ms linear -${duration - remaining}ms both`;
  progress.style.transform = reducedMotion.matches ? `scaleX(${remaining / duration})` : "";
  cinematicTimer = setTimeout(() => overlay.classList.add("hidden"), remaining);
  if (banner.kind === "event") Sound.playGeologicalEvent(banner.eventName || state.game.currentEvent);
  else if (banner.kind === "plague") Sound.playPlagueBanner();
  else Sound.playEraBanner(banner.eraName || state.game.currentEra);
  if (quake) stageQuake(tableEl);
  return true;
}

function renderGame() {
  const g = state.game;
  if (!g) return;
  IslandAtmosphere.configure(document.getElementById("eco-table"), g);

  document.getElementById("env-era").textContent = g.currentEra ? (window.I18n ? I18n.era(g.currentEraId || g.currentEra) : g.currentEra) : (window.I18n ? I18n.t("game.era_waiting") : "等待开局");
  document.getElementById("env-era-desc").textContent = g.currentEra ? (window.I18n ? I18n.t("game.era_buffs", { list: (g.currentEraBuffs || []).map(s => I18n.species(s)).join(I18n.isEnglish() ? ", " : "、") }) : `受惠(+1)：${g.currentEraBuffs.join("、")}`) : "-";
  document.getElementById("env-event").textContent = g.currentEvent ? (window.I18n ? I18n.event(g.currentEventId || g.currentEvent) : g.currentEvent) : (window.I18n ? I18n.t("game.event_waiting") : "等待刷新地质事件");
  document.getElementById("env-event-desc").textContent = g.currentEventDesc || "-";

  const plagueEl = document.getElementById("env-plague");
  if (g.currentPlague) {
    plagueEl.textContent = window.I18n ? I18n.t("game.plague_active", { group: I18n.plague(g.currentPlagueId || g.currentPlague) }) : `${g.currentPlague}瘟疫`;
    plagueEl.className = "text-xs font-bold px-2.5 py-0.5 rounded-lg bg-rose-950/90 text-rose-200 border border-rose-400/50";
  } else {
    plagueEl.textContent = window.I18n ? I18n.t("game.plague_none", { round: Math.ceil((g.roundNum + 1) / 3) * 3 }) : `无瘟疫(R${Math.ceil((g.roundNum + 1) / 3) * 3})`;
    plagueEl.className = "text-xs font-medium px-2.5 py-0.5 rounded-lg bg-white/10 text-[#c9c3b8] border border-white/15";
  }

  const ecoAlerts = [];
  if (g.carnivoreCollapseRound != null) ecoAlerts.push(`食肉崩溃R${g.carnivoreCollapseRound}`);
  if (g.herbivoreCollapseRound != null) ecoAlerts.push(`食草崩溃R${g.herbivoreCollapseRound}`);
  document.getElementById("env-eco").textContent = ecoAlerts.length ? ecoAlerts.join(" · ") : (window.I18n ? I18n.t("game.eco_intact") : "食物链完整");
  document.getElementById("env-eco-desc").textContent = window.I18n ? (g.plantProsperityDisabled ? I18n.t("game.prosperity_off") : I18n.t("game.prosperity_progress", { cur: g.prosperityMinStreak })) : (g.plantProsperityDisabled ? "生态繁荣：失效" : `生态繁荣：${g.prosperityMinStreak}/3`);

  document.getElementById("env-eco").toggleAttribute("data-alert", ecoAlerts.length > 0);
  const sprouts = document.getElementById("eco-sprouts");
  sprouts.toggleAttribute("data-disabled", g.plantProsperityDisabled);
  [...sprouts.children].forEach((sprout, i) => sprout.classList.toggle("is-lit", !g.plantProsperityDisabled && i < g.prosperityMinStreak));
  const newBanner = renderCinematicBanner(g.envBanner);

  // 真人玩家全灭时弹出屏幕中央加速提示
  if (g.allHumansEliminated && g.speedupAnnouncedAt && g.speedupAnnouncedAt !== lastSpeedupAnnouncedAt) {
    lastSpeedupAnnouncedAt = g.speedupAnnouncedAt;
    showSpeedupBanner();
  }

  const me = g.players.find(p => p.isSelf);
  const secretBar = document.getElementById("human-secret-bar");
  if (me) {
    secretBar.classList.remove("hidden");
    document.getElementById("human-secret-attrs").textContent = window.I18n ? I18n.t("game.my_identity", { num: me.pid + 1, species: I18n.species(me.speciesId || me.species), role: I18n.role(me.roleId || me.role), attrs: (me.attributes || []).map(a => I18n.attr(a)).join(I18n.isEnglish() ? ", " : "、") }) : `我的身份：#${me.pid + 1} ${me.species}(${me.role}) · 隐藏属性：${me.attributes.join("、")}`;
    document.getElementById("human-secret-talent").textContent = window.I18n ? I18n.t("game.my_talent", { talent: I18n.talent(me.speciesId || me.species, me.talent) }) : `天赋：${me.talent}`;
  } else secretBar.classList.add("hidden");

  let newAnim = null;
  if (g.lastAction && g.lastAction.id > lastActionAnimId) {
    lastActionAnimId = g.lastAction.id;
    newAnim = g.lastAction;
    renderActionSpotlight(newAnim);
    Sound.playActionEvent(newAnim, g);
  }

  const hpDeltas = {};
  g.players.forEach(p => {
    if (prevHpByPid[p.pid] !== undefined) {
      const diff = +(p.hp - prevHpByPid[p.pid]).toFixed(2);
      if (diff !== 0) hpDeltas[p.pid] = diff;
    }
    prevHpByPid[p.pid] = p.hp;
  });

  renderControlsAndModal(g);
  const plagueRevealPending = Boolean(g.currentPlague && g.envBanner?.round === g.roundNum && ["era", "plague"].includes(g.envBanner.kind));
  renderIslandBoard(g, hpDeltas, plagueRevealPending);
  if (newBanner && g.envBanner.kind === "plague") playPlagueDamage(g);
  const prevLogIdBeforeRender = lastRenderedLogId;
  renderLogsIncremental(g.logs);
  if (prevLogIdBeforeRender > 0 && g.logs) {
    const freshLogs = g.logs.filter(l => l.id > prevLogIdBeforeRender);
    if (freshLogs.some(l => l.tone === "death")) Sound.play("death");
    if (freshLogs.some(l => String(l.text || "").includes("竞争释放"))) Sound.playSkill("competitive_release");
  }

  if (newAnim && newAnim.actorPid !== null) {
    const code = state.code;
    requestAnimationFrame(() => {
      if (currentView === "game" && state?.code === code) trigger23ActionFx(g, newAnim);
    });
  }
}

function renderActionSpotlight(act) {
  const el = document.getElementById("action-spotlight");
  const styles = {
    attack: "bg-rose-950/75 border-rose-400/45 text-rose-100",
    heal: "bg-emerald-950/75 border-emerald-400/45 text-emerald-100",
    symbiosis: "bg-teal-950/75 border-teal-400/45 text-teal-100",
    compete: "bg-amber-950/75 border-amber-400/45 text-amber-100",
    special: "bg-purple-950/75 border-purple-400/45 text-purple-100",
    buff: "bg-sky-950/75 border-sky-400/45 text-sky-100"
  };
  el.className = `rounded-xl border px-2.5 py-2 text-center text-xs font-bold shadow ${styles[act.kind] || styles.buff}`;
  el.textContent = stripLeadingEmoji(act.label);
}

function createActionGroup(box) {
  const group = document.createElement("div");
  group.className = "action-group";
  box.append(group);
  return group;
}

function setActionLabel(button, label, symbol) {
  button.innerHTML = getFxSvgGlyph(symbol || "end", 14) + `<span>${escapeHtml(label)}</span>`;
}

function renderControlsAndModal(g) {
  const prompt = g.myPrompt;
  const titleEl = document.getElementById("turn-title");
  const leftEl = document.getElementById("turn-actions-left");
  const box = document.getElementById("action-buttons");
  const modalOverlay = document.getElementById("modal-overlay");
  const timerBadge = document.getElementById("turn-timer-badge");
  // 同步顶部导航栏“XXX行动中”状态文字
  const headerTurnBadge = document.getElementById("header-turn-badge");
  const curActive = g.activePid !== null ? g.players[g.activePid] : null;
  const voting = g.phase === "endgame_vote";
  if (headerTurnBadge) {
    if (voting) {
      headerTurnBadge.textContent = window.I18n ? I18n.t("game.turn_vote") : "残局投票";
    } else if (prompt) {
      headerTurnBadge.textContent = window.I18n ? I18n.t("game.turn_yours") : "轮到你行动";
    } else if (g.waitingForName) {
      headerTurnBadge.textContent = window.I18n ? I18n.t("game.turn_other", { name: g.waitingForName }) : `${g.waitingForName} 行动中`;
    } else if (curActive) {
      headerTurnBadge.textContent = window.I18n ? I18n.t("game.turn_other", { name: curActive.name }) : `${curActive.name} 行动中`;
    } else {
      headerTurnBadge.textContent = window.I18n ? I18n.t("game.turn_env") : "环境演化中";
    }
  }

  // 自动折叠策略：若玩家手动收起了操作栏，则仅在轮到玩家主动操作（非弹窗）时临时展开，操作结束后自动恢复收起
  const needsActionBar = Boolean(prompt && prompt.kind !== "modal");
  if (needsActionBar) {
    const manuallyHiddenThisPrompt = actionPanelManualCollapsedPromptId != null && prompt.id === actionPanelManualCollapsedPromptId;
    if (actionPanelCollapsed && !manuallyHiddenThisPrompt) {
      actionPanelManualCollapsedPromptId = null;
      setActionPanelCollapsed(false, false);
    }
  } else {
    actionPanelManualCollapsedPromptId = null;
    if (actionPanelPreferCollapsed && !actionPanelCollapsed) {
      setActionPanelCollapsed(true, false);
    }
  }

  const nextStamp = prompt
    ? JSON.stringify(prompt)
    : `idle:${g.roundNum}:${g.phase}:${g.activePid}:${g.waitingForName || ""}:${g.allHumansEliminated ? 1 : 0}`;
  if (nextStamp === controlsStamp) return;
  controlsStamp = nextStamp;

  if (countdownTimer) { clearInterval(countdownTimer); countdownTimer = null; }
  if (prompt && prompt.id !== lastAlertPromptId) { lastAlertPromptId = prompt.id; Sound.play("alert"); }

  const updateTimer = () => {
    if (!prompt || !prompt.expiresAt) {
      timerBadge.classList.add("hidden");
      document.getElementById("modal-timer").textContent = "";
      return;
    }
    const sec = Math.max(0, Math.ceil((prompt.expiresAt - Date.now()) / 1000));
    timerBadge.classList.remove("hidden");
    timerBadge.textContent = `${sec}s`;
    const modalTimer = document.getElementById("modal-timer");
    modalTimer.textContent = `${sec}s`;
    for (const timer of [timerBadge, modalTimer]) {
      if (sec <= 15) timer.dataset.urgency = sec <= 5 ? "critical" : "warning";
      else delete timer.dataset.urgency;
    }
  };
  if (prompt) { updateTimer(); countdownTimer = setInterval(updateTimer, 1000); }
  else timerBadge.classList.add("hidden");

  if (prompt && prompt.kind === "modal") {
    titleEl.textContent = stripLeadingEmoji(prompt.title);
    leftEl.textContent = "等待你响应";
    box.innerHTML = `<span class="text-xs text-amber-300 font-medium">请在弹出的窗口中做出选择...</span>`;

    document.getElementById("modal-title").textContent = stripLeadingEmoji(prompt.title);
    document.getElementById("modal-desc").textContent = prompt.desc;
    const mActions = document.getElementById("modal-actions");
    mActions.innerHTML = "";
    prompt.options.forEach(opt => {
      const b = document.createElement("button");
      b.type = "button";
      b.dataset.tutValue = String(opt.value);
      b.textContent = stripLeadingEmoji(opt.label);
      b.className = opt.primary
        ? "px-4 py-2 rounded-xl bg-gradient-to-r from-[#b89252] to-[#967035] hover:from-[#cca460] hover:to-[#a88040] text-[#0f1614] text-sm font-bold transition"
        : (opt.danger
          ? "px-4 py-2 rounded-xl bg-rose-700 hover:bg-rose-600 text-white text-sm font-semibold transition"
          : "px-4 py-2 rounded-xl border border-white/20 bg-white/5 hover:bg-white/15 text-[#e8dec9] text-sm font-medium transition");
      b.addEventListener("click", async () => {
        Sound.play("click");
        const code = roomCode;
        const siblings = [...mActions.querySelectorAll("button")];
        siblings.forEach(btn => { btn.disabled = true; });
        try {
          const data = await apiPost(`/api/rooms/${code}/respond`, { token: myToken, promptId: prompt.id, value: opt.value });
          if (roomCode !== code) return;
          if (state?.game?.myPrompt?.id === prompt.id) modalOverlay.classList.add("hidden");
          if (data && data.snapshot) onStateSnapshot(data.snapshot);
        } catch (e) {
          showToast(e.message);
          siblings.forEach(btn => { btn.disabled = false; });
        }
      });
      mActions.appendChild(b);
    });
    modalOverlay.classList.remove("hidden");
    if (voting) mActions.querySelector("button")?.focus({ preventScroll: true });
    return;
  }

  modalOverlay.classList.add("hidden");

  if (prompt && prompt.kind === "opening") {
    titleEl.textContent = stripLeadingEmoji(prompt.title);
    leftEl.textContent = "开局选项 (选则结束回合)";
    box.innerHTML = "";
    const group = createActionGroup(box);
    prompt.options.forEach(opt => {
      const b = document.createElement("button");
      b.type = "button";
      b.dataset.tutValue = String(opt.value);
      setActionLabel(b, stripLeadingEmoji(opt.label), { reproduce: "egg", migrate: "shield", skip: "end" }[opt.value]);
      const cls = opt.color === "emerald" ? "bg-emerald-800 hover:bg-emerald-700 text-emerald-50 border border-emerald-500/40"
        : (opt.color === "sky" ? "bg-sky-800 hover:bg-sky-700 text-sky-50 border border-sky-500/40" : "bg-[#c9a66b] hover:bg-[#dbb97e] text-[#0f1614]");
      b.className = `px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition ${cls}`;
      if (opt.tip) bindPopover(b, stripLeadingEmoji(opt.label), escapeHtml(opt.tip));
      bindActionPreviewTriggers(b, opt.value, []);
      b.addEventListener("click", async () => {
        Sound.play("click"); Popover.hide(); ActionPreview.clear();
        const siblings = [...group.querySelectorAll("button")];
        siblings.forEach(btn => { btn.disabled = true; });
        try {
          const data = await apiPost(`/api/rooms/${roomCode}/respond`, { token: myToken, promptId: prompt.id, value: opt.value });
          if (data && data.snapshot) onStateSnapshot(data.snapshot);
        } catch (e) {
          showToast(e.message);
          siblings.forEach(btn => { btn.disabled = false; });
        }
      });
      group.appendChild(b);
    });
    return;
  }

  if (prompt && prompt.kind === "action") {
    titleEl.textContent = stripLeadingEmoji(prompt.title);
    leftEl.textContent = `剩余主动操作: ${prompt.actionsLeft}/3`;
    box.innerHTML = "";

    const colorMap = {
      danger: "bg-rose-800/90 hover:bg-rose-700 text-rose-50 border border-rose-500/45",
      purple: "bg-purple-800/90 hover:bg-purple-700 text-purple-50 border border-purple-400/45",
      emerald: "bg-emerald-800/90 hover:bg-emerald-700 text-emerald-50 border border-emerald-400/45",
      dark: "bg-gradient-to-r from-[#b89252] to-[#967035] hover:from-[#cca460] hover:to-[#a88040] text-[#0f1614]",
      default: "bg-white/10 hover:bg-white/15 text-[#f5ebd6] border border-[#c9a66b]/35"
    };

    const offensive = new Set(["parasite_feed", "animal_prey", "stealth_ambush", "compete", "carnivore_plant", "root_expansion"]);
    const groupIndex = action => action.type === "end_turn" ? 2 : (offensive.has(action.type) || action.color === "danger") ? 0 : 1;
    const groups = new Map([...new Set(prompt.options.map(groupIndex))].sort().map(index => [index, createActionGroup(box)]));
    const glyphs = {
      parasite_feed: "parasite", stealth_ambush: "ambush", compete: "dice", symbiosis_facultative: "bond", symbiosis_obligate: "bond",
      end_turn: "end", self_clean: "clean", root_expansion: "sprout", psych_war: "wave",
      brood_parasitism: "parasite", parasitic_spec: "parasite", host_switch: "parasite",
      host_succession: "parasite"
    };

    prompt.options.forEach(act => {
      const cleanLabel = stripLeadingEmoji(act.label);
      const b = document.createElement("button");
      b.type = "button";
      b.dataset.tutAction = String(act.type);
      setActionLabel(b, cleanLabel, glyphs[act.type] || (groupIndex(act) === 0 ? "sword" : "parasite"));
      b.disabled = !act.enabled;
      b.className = act.enabled
        ? `px-3 py-1.5 rounded-xl text-xs font-semibold transition ${colorMap[act.color] || colorMap.default}`
        : "px-3 py-1.5 rounded-xl text-xs font-medium bg-white/5 text-white/30 border border-white/10 cursor-not-allowed";

      if (act.tip) {
        const statusNote = act.enabled ? "" : `<div class="mt-1 text-amber-300">（当前回合不可用或无合法目标）</div>`;
        bindPopover(b, cleanLabel, `<div>${escapeHtml(act.tip)}</div>${statusNote}`);
      }

      if (act.enabled) {
        bindActionPreviewTriggers(b, act.type, act.validTargets || []);
        b.addEventListener("click", async () => {
          Popover.hide();
          ActionPreview.clear();
          if (act.needsTarget) {
            // 需求4：再次点击已选中的操作按钮即可取消当前操作
            if (pendingTargetPick && pendingTargetPick.actionType === act.type) {
              Sound.play("click");
              cancelPendingTargetPick(false);
              return;
            }
            if (act.type === "stealth_ambush") Sound.playSkill("stealth_ambush");
            else Sound.play("click");
            pendingTargetPick = { promptId: prompt.id, actionType: act.type, label: cleanLabel, validIds: new Set(act.validTargets) };
            document.getElementById("target-prompt-text").textContent = `已选中【${cleanLabel}】：点击高亮物种确认（再次点击该按钮或双击空白处可取消）`;
            document.getElementById("target-prompt").classList.remove("hidden");
            syncSelectedActionButtons();
            renderIslandBoard(state.game);
            if (window.Tutorial && window.Tutorial.isActive()) window.Tutorial.syncHighlights();
          } else {
            cancelPendingTargetPick(true);
            Sound.play("click");
            const siblings = [...box.querySelectorAll("button:not(:disabled)")];
            siblings.forEach(btn => { btn.disabled = true; });
            try {
              const data = await apiPost(`/api/rooms/${roomCode}/respond`, { token: myToken, promptId: prompt.id, actionType: act.type });
              if (data && data.snapshot) onStateSnapshot(data.snapshot);
            } catch (e) {
              showToast(e.message);
              siblings.forEach(btn => { btn.disabled = false; });
            }
          }
        });
      }
      groups.get(groupIndex(act)).appendChild(b);
    });
    return;
  }

  const activeP = g.activePid !== null ? g.players[g.activePid] : null;
  if (voting) {
    titleEl.textContent = "等待其他在线玩家投票";
    leftEl.textContent = "残局投票";
    box.textContent = "";
    return;
  }
  if (g.waitingForName) {
    titleEl.textContent = `正在等待【${g.waitingForName}】做出决策...`;
    leftEl.textContent = "等待真人玩家";
  } else if (activeP) {
    titleEl.textContent = `${activeP.isHuman && !activeP.aiTakeover ? "玩家" : "AI"} 行动中：${activeP.name}（${activeP.species} · ${activeP.role}）`;
    leftEl.textContent = activeP.isHuman && !activeP.aiTakeover ? "他人回合" : "AI 思考中";
  } else {
    titleEl.textContent = "正在演化本回合岛屿环境...";
    leftEl.textContent = "地质演化中";
  }
  box.innerHTML = `<span class="text-xs text-[#95a8a1]">${g.allHumansEliminated ? "玩家已全灭，AI 正在 1 秒/步加速演化中..." : "当前非你的行动回合，请观战岛屿演化..."}</span>`;
}

function showSpeedupBanner() {
  const el = document.getElementById("speedup-overlay");
  if (!el) return;
  el.classList.remove("hidden");
  clearTimeout(speedupTimer);
  speedupTimer = setTimeout(() => el.classList.add("hidden"), 3200);
}

function hideGameIntroTip() {
  clearTimeout(introTipTimer);
  clearInterval(introTipInterval);
  introTipTimer = null;
  introTipInterval = null;
  document.getElementById("game-intro-tip")?.classList.add("hidden");
}

function showGameIntroTip() {
  const el = document.getElementById("game-intro-tip");
  const cdEl = document.getElementById("intro-tip-countdown");
  if (!el) return;
  hideGameIntroTip();
  let sec = 5;
  if (cdEl) cdEl.textContent = `${sec} 秒后自动关闭`;
  el.classList.remove("hidden");
  introTipInterval = setInterval(() => {
    sec -= 1;
    if (sec <= 0) {
      hideGameIntroTip();
    } else if (cdEl) {
      cdEl.textContent = `${sec} 秒后自动关闭`;
    }
  }, 1000);
  introTipTimer = setTimeout(hideGameIntroTip, 5000);
}

const specimenCards = new Map();
let specimenBoardKey = null;

function specimenStatuses(p, g, parasites) {
  if (!p.alive) return [];
  const statuses = [];
  const add = (label, glyph, tone, details, aura, tipTitle, tipDesc) =>
    statuses.push({ label, glyph, tone, details: details || label, aura: Boolean(aura), tipTitle: tipTitle || label, tipDesc: tipDesc || details || label });
  const named = pid => g.players.find(player => player.pid === pid)?.name || "";
  if (p.hasShell) {
    add("贝壳", "shield", "ice", "贝壳（抵御下一次伤害）", true,
      "软体动物天赋 · 贝壳",
      "若本回合未受到任何伤害性操作则制造贝壳；下一回合可抵御任意一次伤害（被潜行伏击时无法抵御，已制造好的贝壳将会保留，用于防御下一次伤害；单次生效后失效，后续可再次制造）。");
  }
  if (p.species === "爬行类" && !p.amnioticEggUsed) {
    add("羊膜卵", "egg", "gold", "羊膜卵（濒死可孵化+3血）", false,
      "爬行类专属（被动）· 孵化羊膜卵",
      "开局留存一枚羊膜卵。处于濒死状态（血量 ≤ 2）时可随时选择孵化（不限定在自己回合内），使血量 +3；整局游戏仅限发动一次。");
  }
  if (p.facultativePartnerId != null) {
    const partnerName = named(p.facultativePartnerId);
    add("兼性", "bond", "teal", `兼性共生：${partnerName}`, true,
      `兼性互利共生 · 伙伴：${partnerName}`,
      "每回合开始时双方各 +0.5 血；一方死亡另一方 -2 血；互攻即立刻破裂。植物共生期间失去光合作用与寄生特化，解除后恢复。");
  }
  if (p.obligatePartnerId != null) {
    const partnerName = named(p.obligatePartnerId);
    add("专性", "bond", "gold", `专性共生：${partnerName}`, true,
      `专性互利共生 · 伙伴：${partnerName}`,
      "每回合开始时双方各 +0.5 血，不可互攻且不可取消；同生共死；场上仅剩双方或一方达胜时共赢（≥2对同时达标须待仅剩唯一一对时结算）。植物共生期间失去光合作用与寄生特化，解除后恢复。");
  }
  if (p.rootExpansionUnlocked) {
    add("根系", "sprout", "green", "根系扩张（已解锁）", false,
      "植物特有 · 根系扩张",
      "连续 2 回合血量始终 ≥ 3 后获得。主动指定另一植物使其血量 -1、自身血量 +1；每回合限指定 1 个目标，发动后冷却 1 回合。");
  }
  if (p.learnedToxins.length) {
    const targets = p.learnedToxins.join("、");
    add("毒素", "toxin", "green", `毒素(${targets})`, true,
      `植物特有 · 毒素抗性（针对：${targets}）`,
      "再次被上述分类物种捕食时：50% 概率自身 -0.5 血且捕食者血量不变，50% 概率自身 -1 血且捕食者 -0.5 血；无论哪种情况，该捕食者下一次捕食均不能以本植物为目标。当某一食草动物累计被同一毒素攻击 2 次后，该毒素失效，植物可随时再次产生针对它的毒素。");
  }
  if (p.learnedRepellentCount) {
    add("驱虫", "toxin", "green", "天然驱虫剂（已习得）", true,
      "植物特有（被动）· 天然驱虫剂",
      "被寄生虫捕食后有 25% 概率习得。后续每次被该寄生虫捕食时，自身仅 -0.5 血，寄生虫判定捕食成功但不加血，反而 -0.5 血。");
  }
  if (p.learnedImmuneCount) {
    add("免疫", "shield", "ice", "免疫防御（已习得）", false,
      "动物特有（被动）· 免疫防御",
      "被寄生虫累计造成 ≥ 2 点伤害后习得。后续每次被该寄生虫捕食结算后，有 50% 概率将其彻底清除出体内，解除当前寄生。若该寄生虫仍存活，之后可以通过宿主转换再次指定该个体。");
  }
  if (p.selfCleanImmuneRound > 0 && p.selfCleanImmuneRound >= g.roundNum) {
    add("清洁", "clean", "ice", `自我清洁（R${p.selfCleanImmuneRound}免寄生捕食）`, true,
      "动物特有 · 自我清洁",
      `已发动自我清洁：第 ${p.selfCleanImmuneRound} 回合内寄生虫无法对自己发动捕食。`);
  }
  if (p.migrateImmuneUntilRound > 0 && p.migrateImmuneUntilRound >= g.roundNum) {
    add("迁徙", "shield", "ice", `迁徙护盾（至R${p.migrateImmuneUntilRound}）`, true,
      "迁徙状态 · 跨海避寄生",
      `至第 ${p.migrateImmuneUntilRound} 回合前不能被指定为寄生虫的新目标；若发动迁徙时已被寄生，则下回合寄生虫无法捕食自己且自身血量 +3（冷却 2 回合）。`);
  }
  const psychTargets = Object.keys(p.psychWarUnlockByPredator || {}).map(Number);
  if (psychTargets.length > 0) {
    const targetNames = psychTargets.map(id => named(id)).filter(Boolean).join("、");
    add("心理战", "wave", "violet", `心理战（${targetNames || "已解锁"}）`, false,
      `食草动物特有 · 心理战（针对：${targetNames || "特定食肉动物"}）`,
      "成功发动一次绝地反击后获得针对该食肉动物的心理战（对其他食肉动物无效）。从下一回合开始，可在自己回合指定该血量 > 2 的食肉动物，使其在下回合不能捕食自己（食肉动物血量 ≤ 2 时不可发动，冷却 1 回合）。");
  }
  if (p.stealthAmbushTargetId != null) {
    const targetName = named(p.stealthAmbushTargetId);
    add("潜行", "ambush", "violet", `潜行伏击：${targetName}（仅自己可见）`, true,
      `食肉动物特有 · 潜行伏击（目标：${targetName}）`,
      `仅自己可见。第 ${p.stealthAmbushRound} 回合对 ${targetName} 捕食时，造成 3 点伤害、自身血量 +2，且对方无法防御与绝地反击，鸟类不触发飞行，软体动物无法利用贝壳抵御（贝壳保留）。若对方发动心理战导致下回合无法捕食，则潜行伏击失效。`);
  }
  for (const para of parasites) {
    if (para.finalHostId === p.pid) {
      add("终宿主", "parasite", "violet", `终宿主(${para.name})`, true,
        `寄生关系 · ${para.name} 的终宿主`,
        "寄生虫捕食终宿主时，寄生虫自身 +0.5 血、终宿主 -0.5 血。若终宿主灭绝且存在存活中间宿主，寄生虫下回合需执行宿主继任；若场上仅剩唯一寄生虫及其终宿主且无中间宿主，寄生虫直接获胜。");
    } else if (para.intermediateHostIds.includes(p.pid)) {
      add("中间宿主", "parasite", "violet", `中间宿主(${para.name})`, true,
        `寄生关系 · ${para.name} 的中间宿主`,
        "由寄生虫发动宿主转换后的原终宿主转变而来。寄生虫捕食中间宿主时，寄生虫自身 +0.5 血、中间宿主 -1 血；终宿主灭绝后可被指定继任为新终宿主。");
    }
  }
  return statuses;
}

function specimenDetails(p, statuses, attrText) {
  const art = SPECIES_ART_URL[p.species] || "/assets/moss.jpg";
  const interHtml = p.isSelf
    ? `<div class="text-emerald-300">这是你的角色 · 隐藏属性：${escapeHtml(p.attributes.join("、"))}</div>`
    : (p.myInteractions?.length
      ? `<div class="mt-1.5 pt-1.5 border-t border-white/15"><div class="text-[#f0c975] font-semibold mb-1">我与 TA 的互动履历：</div>${p.myInteractions.map(it => `<div class="text-[11px] text-[#e6dec9]">• [R${it.round}] ${escapeHtml(it.text)}</div>`).join("")}</div>`
      : `<div class="mt-1.5 pt-1.5 border-t border-white/15 text-[#8ea09a]">暂无我与 TA 的直接互动记录</div>`);
  const statusHtml = statuses.length
    ? `<div class="popover-status">${statuses.map(tag => escapeHtml(tag.details)).join(" · ")}</div>` : "";
  return `<img class="popover-portrait" src="${art}" alt="${escapeHtml(p.species)}"><div>天赋：${escapeHtml(p.talent)}</div>
    <div class="text-[#becbc2]">${escapeHtml(attrText)}</div>${statusHtml}${interHtml}`;
}

function identityLabel(p) {
  if (!p.isHuman) return "AI";
  if (p.aiTakeover) return "AI托管";
  return (p.isSelf ? "我" : "真人") + (p.online ? "" : "·离线");
}

function renderHealth(p, delta) {
  const barColor = p.hp <= 1.5 ? "#c44d5a" : p.hp <= 3 ? "#dbaa53" : "#63c69e";
  const fillAt = (hp, i) => Math.max(0, Math.min(1, hp - i));
  const label = p.alive ? `${fmtHp(p.hp)}/6` : "已灭绝";
  const cells = Array.from({ length: 6 }, (_, i) => {
    const fill = fillAt(p.hp, i);
    const before = fillAt(p.hp - Math.min(0, delta), i);
    return `<span class="hp-segment${before > fill ? " has-loss" : ""}" style="--hp-fill:${fill};--hp-before:${before}"></span>`;
  }).join("");
  return `<div class="hp-track" aria-hidden="true" style="--hp-ink:${barColor}" title="${label}">${cells}</div>`;
}

async function selectSpeciesTarget(pid) {
  const pick = pendingTargetPick;
  if (!pick?.validIds.has(pid) || pick.submitting) return;
  pick.submitting = true;
  Sound.play("click");
  Popover.hide();
  ActionPreview.clear();
  try {
    const data = await apiPost(`/api/rooms/${roomCode}/respond`, {
      token: myToken, promptId: pick.promptId, actionType: pick.actionType, targetId: pid
    });
    if (pendingTargetPick === pick) {
      pendingTargetPick = null;
      document.getElementById("target-prompt").classList.add("hidden");
      syncSelectedActionButtons();
      if (data && data.snapshot) {
        onStateSnapshot(data.snapshot);
      } else if (state?.status === "playing") {
        renderIslandBoard(state.game);
      }
    }
  } catch (e) {
    pick.submitting = false;
    showToast(e.message);
  }
}

function createSpecimenCard(pid) {
  const card = document.createElement("article");
  card.className = "species-card ornamented";
  card.dataset.pid = String(pid);
  card.tabIndex = 0;
  card.style.setProperty("--seat-delay", `${-(pid * .67)}s`);
  const open = event => {
    RelationshipWeb.highlight(pid);
    const pointer = event.type.startsWith("pointer");
    if (pendingTargetPick) {
      if (pendingTargetPick.validIds.has(pid) && (!pointer || event.pointerType === "mouse" || event.pointerType === "pen")) {
        ActionPreview.previewTarget(state?.game, pendingTargetPick.actionType, pid);
      }
      return;
    }
    if (pointer && event.pointerType !== "mouse" && event.pointerType !== "pen") return;
    const rect = card.getBoundingClientRect();
    const point = pointer ? event : { clientX: rect.right - 8, clientY: rect.top + 8 };
    Popover.show(point, card.detailTitle, card.detailBody, card);
  };
  const close = () => {
    if (RelationshipWeb.focus === pid) RelationshipWeb.highlight(null);
    if (pendingTargetPick) ActionPreview.clear();
    Popover.deferHide(card);
  };
  card.addEventListener("pointerenter", open);
  card.addEventListener("pointerleave", close);
  card.addEventListener("focus", open);
  card.addEventListener("blur", close);

  // 移动端长按目标卡牌：预览直接效果（不执行）；短按：确定执行
  let cardPressTimer = 0;
  let cardLongPressed = false;
  let cardStartX = 0, cardStartY = 0;
  card.addEventListener("touchstart", event => {
    if (event.touches.length !== 1) return;
    cardLongPressed = false;
    const t = event.touches[0];
    cardStartX = t.clientX; cardStartY = t.clientY;
    clearTimeout(cardPressTimer);
    if (pendingTargetPick?.validIds.has(pid)) {
      cardPressTimer = setTimeout(() => {
        cardLongPressed = true;
        ActionPreview.previewTarget(state?.game, pendingTargetPick.actionType, pid, 2400);
      }, 280);
    }
  }, { passive: true });
  card.addEventListener("touchmove", event => {
    if (!cardPressTimer || event.touches.length !== 1) return;
    const t = event.touches[0];
    if (Math.hypot(t.clientX - cardStartX, t.clientY - cardStartY) > 10) {
      clearTimeout(cardPressTimer); cardPressTimer = 0;
    }
  }, { passive: true });
  card.addEventListener("touchend", event => {
    clearTimeout(cardPressTimer); cardPressTimer = 0;
    if (cardLongPressed) {
      event.preventDefault();
      card.dataset.suppressClickUntil = String(Date.now() + 420);
    }
  }, { passive: false });
  card.addEventListener("touchcancel", () => {
    clearTimeout(cardPressTimer); cardPressTimer = 0;
  }, { passive: true });

  card.addEventListener("keydown", event => {
    if (event.target !== card || !["Enter", " "].includes(event.key)) return;
    event.preventDefault();
    if (pendingTargetPick?.validIds.has(pid)) selectSpeciesTarget(pid);
    else open(event);
  });
  card.addEventListener("click", event => {
    if (event.target.closest(".takeover-btn")) return;
    if (Number(card.dataset.suppressClickUntil || 0) > Date.now()) {
      event.preventDefault();
      return;
    }
    if (pendingTargetPick) {
      if (pendingTargetPick.validIds.has(pid)) {
        selectSpeciesTarget(pid);
      }
    } else if (window.matchMedia("(hover: none)").matches || document.body.classList.contains("short-landscape")) {
      if (Popover.owner === card && !document.getElementById("hover-popover").classList.contains("hidden")) {
        Popover.hide();
      } else {
        open(event);
      }
    }
  });
  return card;
}

function displayHealthDelta(card, delta, infected = false) {
  const portrait = card.querySelector(".portrait-box");
  if (!portrait || !delta) return;
  portrait.querySelector(".float-delta")?.remove();
  const label = document.createElement("span");
  label.className = "float-delta";
  label.toggleAttribute("data-heal", delta > 0);
  label.toggleAttribute("data-infected", infected);
  label.textContent = (delta > 0 ? "+" : "") + fmtHp(delta);
  portrait.appendChild(label);
  TableFX.later(() => label.remove(), 970);
}

function renderIslandBoard(g, hpDeltas = {}, deferPlague = false) {
  ActionPreview.clear();
  const boardKey = state.code === "CAMPAIGN" ? g.campaignBoardKey : state.code;
  if (boardKey !== specimenBoardKey) {
    Popover.hide();
    for (const card of specimenCards.values()) card.remove();
    specimenCards.clear();
    specimenBoardKey = boardKey;
  }

  const table = document.getElementById("eco-table");
  const zones = Object.fromEntries(Object.entries({
    "寄生虫": "seat-top", "食草动物": "seat-left", "食肉动物": "seat-right", "植物": "seat-bottom"
  }).map(([role, id]) => [role, document.getElementById(id)]));
  const parasites = g.players.filter(p => p.alive && window.GameIds?.isParasite(p));
  const players = new Set(g.players.map(p => p.pid));
  for (const [pid, card] of specimenCards) {
    if (players.has(pid)) continue;
    card.remove();
    specimenCards.delete(pid);
  }
  table.toggleAttribute("data-picking", Boolean(pendingTargetPick));
  for (const p of g.players) {
    let card = specimenCards.get(p.pid);
    if (!card) {
      card = createSpecimenCard(p.pid);
      specimenCards.set(p.pid, card);
    }
    const zone = zones[p.role];
    if (card.parentElement !== zone) {
      const successor = [...zone.children].find(other => Number(other.dataset.pid) > p.pid);
      zone.insertBefore(card, successor || null);
    }
    const isTarget = p.alive && Boolean(pendingTargetPick?.validIds.has(p.pid));
    const hasPlague = p.alive && p.taxonomicGroup === g.currentPlague && p.species !== "蕨类植物" && table.hasAttribute("data-outbreak");
    const statuses = specimenStatuses(p, g, parasites);
    const takeover = state.isHost && p.isHuman && !p.isSelf && p.alive && !p.online && !p.aiTakeover;
    const details = !p.attrsHidden ? (p.attributes.length ? p.attributes.join(" · ") : "无属性") : "隐藏属性";
    const identity = identityLabel(p);
    const title = `#${p.pid + 1} ${p.name}（${p.species} · ${p.role}）`;
    const detailBody = specimenDetails(p, statuses, details);
    if (Popover.owner === card && (card.detailTitle !== title || card.detailBody !== detailBody)) {
      document.getElementById("hover-popover-title").textContent = title;
      document.getElementById("hover-popover-body").innerHTML = detailBody;
    }
    card.detailTitle = title;
    card.detailBody = detailBody;
    card.setAttribute("aria-label", title);
    if (isTarget) card.setAttribute("role", "button");
    else card.removeAttribute("role");
    card.dataset.faction = FACTION_PRESENTATION[p.role].key;
    card.classList.toggle("card-fossil", !p.alive);
    card.classList.toggle("card-active", p.alive && g.activePid === p.pid);
    card.classList.toggle("card-target", isTarget);
    card.toggleAttribute("data-benefit", p.alive && g.currentEraBuffs.includes(p.species));
    card.toggleAttribute("data-critical", p.alive && p.hp <= 1.5);
    card.toggleAttribute("data-infected", hasPlague);
    const cardSubtitle = state.code === "CAMPAIGN" ? p.taxonomicGroup : p.name;
    const content = JSON.stringify([title, cardSubtitle, identity, p.isSelf, p.hp, p.alive, p.deathRound, details, statuses, takeover]);
    const delta = hpDeltas[p.pid] || 0;
    card.dataset.species = p.species;
    if (card.contentStamp !== content) {
      card.contentStamp = content;
      const tones = [...new Set(statuses.filter(tag => tag.aura).map(tag => tag.tone))];
      const auraHtml = tones.map(tone => `<span class="portrait-aura" data-tone="${tone}" aria-hidden="true"></span>`).join("");
      const tagHtml = statuses.map(tag => `<span class="status-tag" data-tone="${tag.tone}" data-tip-title="${escapeHtml(tag.tipTitle)}" data-tip-desc="${escapeHtml(tag.tipDesc)}">${getFxSvgGlyph(tag.glyph, 10)}${tag.label}</span>`).join("");
      const artUrl = SPECIES_ART_URL[p.species] || "/assets/moss.jpg";

      if (!card._parts) {
        card.innerHTML = `
          <div class="card-body">
            <div class="portrait-box">
              <img src="${artUrl}" alt="${escapeHtml(p.species)}" decoding="async">
              <span class="portrait-aura-slot" style="display:contents"></span>
              <span class="fossil-stamp-slot" style="display:contents"></span>
            </div>
            <div class="card-info">
              <div class="card-heading">
                <span class="card-seat"></span>
                <span class="card-nickname"></span>
                <span class="card-identity"></span>
              </div>
              <div class="card-health">
                <span class="species-name"></span>
                <span class="hp-number"></span>
              </div>
              <div class="hp-track-slot" style="display:contents"></div>
              <div class="card-attributes"></div>
              <div class="status-strip-slot" style="display:contents"></div>
            </div>
          </div>`;
        card._parts = {
          img: card.querySelector(".portrait-box img"),
          auraSlot: card.querySelector(".portrait-aura-slot"),
          fossilSlot: card.querySelector(".fossil-stamp-slot"),
          seat: card.querySelector(".card-seat"),
          nickname: card.querySelector(".card-nickname"),
          identity: card.querySelector(".card-identity"),
          speciesName: card.querySelector(".species-name"),
          hpNumber: card.querySelector(".hp-number"),
          hpSlot: card.querySelector(".hp-track-slot"),
          attrs: card.querySelector(".card-attributes"),
          statusSlot: card.querySelector(".status-strip-slot")
        };
        card._renderedArt = artUrl;
        card._renderedSpecies = p.species;
      }

      const parts = card._parts;
      // 复用既有 <img> 节点，仅在物种或资源地址变更时更新，彻底消除移动端反复异步解码与闪烁
      if (card._renderedArt !== artUrl || card._renderedSpecies !== p.species) {
        parts.img.src = artUrl;
        parts.img.alt = p.species;
        card._renderedArt = artUrl;
        card._renderedSpecies = p.species;
      }
      parts.auraSlot.innerHTML = auraHtml;
      parts.fossilSlot.innerHTML = p.alive ? "" : `<span class="fossil-stamp" aria-hidden="true">R${p.deathRound} 灭绝</span>`;
      parts.seat.textContent = `#${p.pid + 1}`;
      parts.nickname.textContent = cardSubtitle;
      parts.identity.textContent = identity;
      parts.identity.toggleAttribute("data-self", Boolean(p.isSelf));
      parts.identity.toggleAttribute("data-takeover", Boolean(p.aiTakeover));
      parts.speciesName.textContent = p.species;
      parts.hpNumber.textContent = p.alive ? `${fmtHp(p.hp)}/6` : "已灭绝";
      parts.hpSlot.innerHTML = renderHealth(p, delta);
      parts.attrs.textContent = p.alive ? details : `第${p.deathRound}回合灭绝`;
      parts.statusSlot.innerHTML = (tagHtml || takeover)
        ? `<div class="status-strip">${tagHtml}${takeover
          ? `<button type="button" class="takeover-btn px-1.5 rounded bg-amber-600 text-white font-semibold hover:bg-amber-500">AI接管</button>` : ""}</div>`
        : "";

      parts.statusSlot.querySelector(".takeover-btn")?.addEventListener("click", async event => {
        event.stopPropagation();
        try {
          await apiPost(`/api/rooms/${roomCode}/takeover`, { token: myToken, pid: p.pid, aiTakeover: true });
          showToast(`已将 ${p.name} 交由 AI 托管`);
        } catch (error) { showToast(error.message); }
      });
    }
    if (delta && !(deferPlague && delta < 0 && p.taxonomicGroup === g.currentPlague && p.species !== "蕨类植物")) {
      displayHealthDelta(card, delta);
      if (delta > 0) {
        const point = portraitPoint(card, table);
        const color = g.currentEraBuffs.includes(p.species) && g.envBanner?.kind === "era" ? "#f5d99a" : "#a0efb7";
        TableFX.burst(point, color, 9, "leaf");
      }
    }
  }
  RelationshipWeb.schedule(g);
  if (window.Tutorial && window.Tutorial.isActive()) window.Tutorial.syncHighlights();
}

function playPlagueDamage(g) {
  if (g.envBanner?.kind !== "plague") return;
  const table = document.getElementById("eco-table");
  let entries = Array.isArray(g.envBanner.plagueDamages) ? g.envBanner.plagueDamages : null;
  if (!entries) {
    entries = [];
    const logs = g.logs.filter(log => log.round === g.roundNum && log.tone === "damage");
    for (const p of g.players) {
      if (p.taxonomicGroup !== g.currentPlague || p.species === "蕨类植物") continue;
      const prefix = `${p.name}(${p.species}) 遭遇${g.currentPlague}瘟疫，血量 -`;
      const hit = logs.find(log => log.text.startsWith(prefix));
      const delta = hit && Number.parseFloat(hit.text.slice(prefix.length));
      if (delta) entries.push({ pid: p.pid, delta });
    }
  }
  for (const { pid, delta } of entries) {
    const card = specimenCards.get(pid);
    if (!card || !delta) continue;
    const point = portraitPoint(card, table);
    displayHealthDelta(card, -delta, true);
    TableFX.ring(point, "#b16b70", 68);
    TableFX.ring(point, "#afb665", 53, 100);
    TableFX.burst(point, "#818e3f", 18, "mist");
    TableFX.burst(point, "#aa5366", 12);
  }
}

function renderLogsIncremental(logs) {
  const el = document.getElementById("panel-log");
  document.getElementById("log-count").textContent = `(${logs.length})`;
  const styles = {
    round: "font-bold text-[#f0c975] bg-[#c9a66b]/15 px-2 py-1 rounded text-center my-1 border border-[#c9a66b]/25",
    env: "text-sky-200 bg-sky-950/60 px-2 py-1 rounded border border-sky-500/20",
    damage: "text-rose-300",
    heal: "text-emerald-300",
    death: "font-bold text-rose-200 bg-rose-950/75 px-2 py-1 rounded border border-rose-500/35",
    skill: "text-indigo-200",
    warn: "text-amber-200 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-500/25",
    info: "text-[#c4d0cb]",
    normal: "text-[#ded7c8]"
  };

  let appended = false;
  logs.forEach(item => {
    if (item.id <= lastRenderedLogId) return;
    lastRenderedLogId = item.id;
    appended = true;
    const div = document.createElement("div");
    div.className = `log-entry ${styles[item.tone] || styles.normal}`;
    div.dataset.tone = item.tone;
    div.textContent = item.tone === "round" ? item.text : `[R${item.round}] ${stripLeadingEmoji(item.text)}`;
    el.appendChild(div);
  });
  if (appended) el.scrollTop = el.scrollHeight;
}

function renderGameOver() {
  const g = state.game;
  document.getElementById("gameover-win-type").textContent = g.winType;
  const winners = g.winnerIds.map(id => g.players.find(p => p.pid === id)).filter(Boolean);
  document.getElementById("honor-gallery").innerHTML = winners.map(p => `
    <figure class="honor-card ornamented" data-faction="${FACTION_PRESENTATION[p.role].key}">
      <img src="${SPECIES_ART_URL[p.species]}" alt="${escapeHtml(p.species)}">
      <svg class="honor-laurel" viewBox="0 0 92 36" aria-hidden="true"><use href="#honor-laurel"/></svg>
      <figcaption>${escapeHtml(p.name)}<span>${escapeHtml(p.species)} · ${escapeHtml(p.role)}</span></figcaption>
    </figure>`).join("");
  document.getElementById("gameover-title").textContent = winners.length
    ? `获胜者：${winners.map(w => `${w.name}(${w.species})`).join("、")}`
    : g.winType === "超时平局" ? "本局以平局结束" : "所有物种均已灭绝";
  document.getElementById("gameover-subtitle").textContent = `共历经 ${g.roundNum} 个地质回合`;

  const tbody = document.getElementById("gameover-table-body");
  tbody.innerHTML = "";
  g.players.forEach(p => {
    const won = g.winnerIds.includes(p.pid);
    const tr = document.createElement("tr");
    tr.className = won ? "bg-[#c9a66b]/15 font-medium" : "";
    tr.innerHTML = `
      <td class="py-2.5 px-2">#${p.pid + 1} ${escapeHtml(p.name)} <span class="text-[10px] text-[#9cb0a9]">(${p.isHuman ? "真人" : "AI"})</span></td>
      <td class="py-2.5 px-2"><span class="result-specimen" data-faction="${FACTION_PRESENTATION[p.role].key}">
        <img src="${SPECIES_ART_URL[p.species]}" alt=""><span>${escapeHtml(p.species)} · ${escapeHtml(p.role)}</span>
      </span></td>
      <td class="py-2.5 px-2 text-[#c4d0cb]">${p.attributes.join("、")}</td>
      <td class="py-2.5 px-2">${fmtHp(p.hp)}</td>
      <td class="py-2.5 px-2">${won ? `<span class="text-[#f0c975] font-bold">获胜</span>` : (p.alive ? "存活" : `第${p.deathRound}回合灭绝`)}</td>
    `;
    tbody.appendChild(tr);
  });

  document.getElementById("btn-play-again").classList.toggle("hidden", !state.isHost);
}


;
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
    { id: 4, tier: "advanced", short: "进阶一 · 习得与蜕变", full: "进阶一：习得型防线与寄生特化（毒素/食肉者/清洁/免疫）" },
    { id: 5, tier: "advanced", short: "进阶二 · 共生与似然", full: "进阶二：兼性/专性互利共生与似然竞争" },
    { id: 6, tier: "advanced", short: "进阶三 · 残局研判", full: "进阶三：9人生态残局多回合协同实战剧本" }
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
        kicker: "推荐路线 · 单机剧情模式",
        title: "下一步：优先开启《生命编年史》单机剧情模式！",
        body: "恭喜你已经掌握了《竞生岛：生命编年史》的核心玩法！在正式进入随机性极强的联机对战之前，强烈建议你先游玩【单机剧情模式 · 生命编年史】：",
        bullets: [
          "固定地质史诗，亲历 5 亿年演化：在这里，地质事件按照真实地球历史固定演进，你将亲身体验从寒武纪早期脊椎动物一步步进化到人类始祖的完整历程。",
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
      this.moduleIdx = idx;
      this._showStepHint("");
      if (idx === 0) this._startModule1();
      else if (idx === 1) this._startModule2();
      else if (idx === 2) this._startModule3();
      else if (idx === 3) this._startModule4();
      else if (idx === 4) this._startAdvModule1();
      else if (idx === 5) this._startAdvModule2();
      else if (idx === 6) this._startAdvModule3();
    },

    // ========================================================================
    // 板块一：阵营教学（9人局标准组成、行动顺位、回合流程 + 4种胜利残局）
    // ========================================================================
    _startModule1() {
      this._updateBar("欢迎来到《竞生岛：生命编年史》");
      // 先渲染一个标准 9 人残局画面作为背景（残局 1：植物）
      this._setupM1PlantEndgame(false);
      this._showModal({
        kicker: "启程导览 · 两大核心板块",
        title: "欢迎来到《竞生岛：生命编年史》！",
        body: "本游戏分为联机的《竞生岛》与单机的《生命编年史》两大板块，二者的基本规则与操作逻辑完全相通，但侧重点截然不同：",
        bullets: [
          "【联机模式 · 竞生岛】1–9 人实时生态博弈，侧重玩家之间的合作、背刺与心理拉锯，以及随机地质事件与瘟疫带来的局势剧变。友情提醒：联机房里补位的 AI 智商可不低，懂得合纵连横与精准补刀，千万别掉以轻心！",
          "【单机剧情 · 生命编年史】从寒武纪一路演化至第四纪的沉浸式篇章，侧重真实的古生物演化历史与丰富的生物学科普，在重历大灭绝与演化分支的同时逐步解锁可继承的特征。",
          "【推荐上手路线】建议先完成新手教程，再去体验单机《生命编年史》的前几关实战磨合操作与技能节奏，熟练之后再去联机房与真人及高智商 AI 一较高下，体验会顺畅得多。"
        ],
        btnText: "总而言之，开始新手教程 →",
        onConfirm: () => this._showM1FoldTipModal()
      });
    },

    _showM1FoldTipModal() {
      this._updateBar("界面视野与 9 人局流程");
      this._showModal({
        kicker: "基础教程 · 开篇小贴士 · 界面折叠与视野放大",
        title: "先认识顶栏的两个折叠按钮，随时放大生态岛视野",
        body: "无论是在联机房还是单机剧情模式中，顶部导航栏都为你准备了两个实用折叠开关，帮助你充分利用屏幕空间：",
        bullets: [
          "【收起 / 展开操作栏】点击顶栏（或操作栏右上角）的「收起操作栏」按钮，即可折叠行动控制台，为生态岛腾出更宽敞的纵向视野并放大棋盘。",
          "【收起 / 展开日志/聊天】电脑端点击顶栏的「收起日志/聊天」（单机剧情模式为「收起生态日志」）即可折叠右侧边栏，对战局面与物种卡牌会自动放大；随时再点即可展开查看。"
        ],
        btnText: "知道了，开始第 1 课",
        onConfirm: () => this._showM1WelcomeModal()
      });
    },

    _showM1WelcomeModal() {
      this._updateBar("9人局构成与流程");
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
            body: "你已经掌握了四大胜利条件、基础技能、物种天赋、4 组随机属性（含 r/K 策略）与地质灾变。接下来推荐体验【进阶教程】（3 关，与基础篇零重叠）：掌握习得防线、互利共生与连续多回合 9 人残局实战！",
            bullets: [
              "进阶一：习得防线与阵营蜕变（释放毒素、食肉者、自我清洁、免疫防御、天然驱虫剂与寄生特化）。",
              "进阶二：互利共生与似然竞争（兼性/专性共生结盟、生态代价与似然竞争反击）。",
              "进阶三：9 人残局多回合剧本（全场无遮挡视野，连续 3 回合与 AI 协同配合逆转取胜）。"
            ],
            btnText: "继续挑战：进阶教程（3 关）",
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
      this._updateBar("进阶一 1/3 · 释放毒素与食肉者");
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
        kicker: "进阶一 1/3 · 植物习得防线（释放毒素 & 食肉者）",
        title: "植物并非只能挨打：以毒攻毒，甚至反客为主！",
        body: "基础篇已学过核心主动技，进阶篇专攻高阶习得技能与阵营蜕变。现在陪练AI(爬行类)正要捕食你，且此前已对你造成过 1 点伤害——此时你可以主动承受 2 伤来发动【释放毒素】，同时顺势满足「累计受同动物 ≥3 伤」解锁【食肉者】！",
        bio: "自然界中，许多植物会合成次生代谢毒素抵御啃食；而捕蝇草、猪笼草等食虫植物更演化出捕食动物的能力。",
        btnText: "接受捕食，触发【释放毒素】抉择",
        onConfirm: () => {
          this.game.myPrompt = {
            id: this.promptSeq++, pid: 1, kind: "modal",
            title: "遭到陪练AI(爬行类) 捕食！",
            desc: "当前血量：4。是否发动【释放毒素】？（本次承受 2 点伤害，习得针对「爬行类」的毒素，后续再被其捕食可反伤并禁捕 1 次；同时累计伤害达 3 点将解锁【食肉者】！）",
            options: [
              { label: "🧪 发动【释放毒素】（受 2 伤并习得）", value: "toxin", primary: true },
              { label: "常规承受 -1 血（教学请选释放毒素）", value: "none" }
            ]
          };
          this._pushState(false);
          this._showStepHint("在弹窗中选择「发动【释放毒素】」，同时习得毒素并解锁【食肉者】！");
          this.expected = {
            kind: "modal", value: "toxin",
            wrongTip: "本步请点击「发动【释放毒素】」体验习得反制",
            onMatch: () => {
              this.game.players[1].hp = 2;
              this.game.players[1].learnedToxins = ["爬行类"];
              this.game.players[0].hp = 4;
              this.game.roundNum = 3;
              this.game.activePid = 1;
              this._addLog("🧪 你发动【释放毒素】（4→2），习得针对爬行类的毒素，并累计受其伤害 ≥3 解锁【食肉者】！", "skill");
              this._emitAction(1, 0, "special", "toxin", "习得【毒素】并解锁【食肉者】", null, "toxin");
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
                  this._addLog("🪴 你发动【食肉者捕食】反咬爬行类！目标 -1 → 3，自身 +1 → 3（当回合暂停光合）！", "skill");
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
      this._updateBar("进阶一 2/3 · 抗寄生防线与寄生特化");
      const players = [
        makePlayer({ pid: 0, name: "AI-寄生虫", species: "寄生虫", role: "寄生虫", hp: 2, finalHostId: 1 }),
        makePlayer({ pid: 1, name: "你", isSelf: true, species: "哺乳类", role: "食草动物", hp: 3, attributes: ["耐寒", "K策略"], learnedImmuneCount: 1 })
      ];
      this.game = makeBaseGame({
        roundNum: 4, activePid: 1, viewerPid: 1,
        plantProsperityDisabled: true, players
      });
      this._addLog("面对寄生虫骚扰，你可以通过【自我清洁】卡死对方回血节奏，并依靠【免疫防御】将其彻底驱逐！", "info");
      this.game.myPrompt = {
        id: this.promptSeq++, pid: 1, kind: "action",
        title: "你的回合：哺乳类（对抗寄生虫）", actionsLeft: 3,
        options: [
          { type: "self_clean", label: "🧼 自我清洁", tip: "动物主动技能：下回合完全免疫寄生虫捕食，常用来让缺血的寄生虫饥饿扣血。", color: "emerald", needsTarget: false, validTargets: [], enabled: true }
        ]
      };
      this._pushState(true);
      this._showStepHint("点击「自我清洁」，观察自己获得【清洁】护盾，让寄生虫下回合无从下口！");
      this.expected = {
        kind: "action", actionType: "self_clean",
        wrongTip: "请点击「自我清洁」按钮",
        onMatch: () => {
          this.game.players[1].selfCleanImmuneRound = 5;
          this._addLog("🧼 你发动【自我清洁】！第 5 回合将完全免疫寄生虫捕食！", "heal");
          this._emitAction(1, 1, "buff", "clean", "自我清洁：下回合免寄生", null, "self_clean");
          this._pushState(false);
          this._later(() => {
            this._showModal({
              kicker: "进阶一 3/3 · 寄生防线与阵营蜕变速览",
              title: "这 4 项容易被忽略的机制，关键时刻能逆转乾坤",
              body: "除了刚演练的【释放毒素】【食肉者】【自我清洁】，实战中还有以下关键寄生交互：",
              bullets: [
                "【免疫防御（动物被动）】：被同一寄生虫累计造成 ≥2 伤后习得；此后每次被其捕食后有 50% 概率将其彻底清除。若该寄生虫仍存活，之后仍可再次指定你为宿主。",
                "【天然驱虫剂（植物被动）】：被寄生虫捕食后 25% 习得；此后被吸时自己仅 -0.5，寄生虫不加血反而 -0.5。",
                "【寄生特化（植物主动）】：第 3 回合起，若植物生态繁荣无望，可在主动操作前直接蜕变为寄生虫（如菟丝子），立刻选定宿主（全场限 1 次，繁荣永久失效）。",
                "【宿主继任（寄生虫主动）】：当终宿主灭绝且仍有存活中间宿主时，下回合必须将一名中间宿主扶正为新终宿主。"
              ],
              btnText: "进入进阶二：互利共生与似然竞争",
              onConfirm: () => this.runModule(5)
            });
          }, 950);
        }
      };
      this.syncHighlights();
    },

    // ========================================================================
    // 进阶二（idx=5）：互利共生（兼性/专性）与似然竞争（零重叠）
    // ========================================================================
    _startAdvModule2() {
      this._updateBar("进阶二 1/2 · 互利共生结盟");
      const players = [
        makePlayer({ pid: 0, name: "你", isSelf: true, species: "爬行类", role: "食肉动物", hp: 3.5, attributes: ["耐热", "K策略"] }),
        makePlayer({ pid: 1, name: "AI-裸子植物", species: "裸子植物", role: "植物", hp: 3.5, attributes: ["耐寒", "r策略"] })
      ];
      this.game = makeBaseGame({
        roundNum: 3, activePid: 0, viewerPid: 0,
        plantProsperityDisabled: true, players
      });
      this._addLog("=== 进阶二：互利共生与似然竞争 ===", "round");
      this._pushState(true);
      this._showModal({
        kicker: "进阶二 1/2 · 兼性 vs 专性互利共生",
        title: "孤军奋战不如生态结盟：两种共生的收益与风险",
        body: "向任意其他存活物种发起互利共生，对方同意即可建立强力羁绊（食肉+植物是天然强盟友，因为食肉专属胜利本来就带存活植物共赢）：",
        bullets: [
          "【兼性互利共生】：每回合开始双方各 +0.5 血；一方死亡另一方 -2 血；双方互攻即刻破裂。植物共生期间暂停光合与寄生特化，解除后恢复。",
          "【专性互利共生】：每回合开始各 +0.5 血，不可互攻也不可主动解除；双方同生共死，且共享胜利判定（场上仅剩双方或任意一方达胜即共赢；若 ≥2 对同时达标须待仅剩唯一一对）。"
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
              this._addLog("🤝 AI-裸子植物同意了你的【专性互利共生】邀约！下回合起双方每回合各 +0.5 血并共享胜利！", "heal");
              this._emitAction(0, 1, "symbiosis", "bond", "达成专性互利共生！", null, "symbiosis_obligate");
              this._pushState(false);
              this._later(() => this._adv2ApparentCompDemo(), 1050);
            }
          };
          this.syncHighlights();
        }
      });
    },

    _adv2ApparentCompDemo() {
      this._updateBar("进阶二 2/2 · 似然竞争");
      const players = [
        makePlayer({ pid: 0, name: "AI-食肉", species: "鸟类", role: "食肉动物", hp: 4, attributes: ["耐热", "K策略"] }),
        makePlayer({ pid: 1, name: "你", isSelf: true, species: "软体动物", role: "食草动物", hp: 2.5, attributes: ["喜湿", "r策略"] }),
        makePlayer({ pid: 2, name: "AI-同行食草", species: "环节动物", role: "食草动物", hp: 4, attributes: ["耐寒", "r策略"] })
      ];
      this.game = makeBaseGame({
        roundNum: 4, activePid: 0, viewerPid: 1,
        plantProsperityDisabled: true, players
      });
      this._addLog("AI-食肉(鸟类) 刚刚成功捕食了你（你的血量降至 2.5），触发了食草/植物专属的【似然竞争】！", "damage");
      this._pushState(true);
      this._showModal({
        kicker: "进阶二 2/2 · 似然竞争（祸水东引）",
        title: "被捕食后，还能顺手拉高血量同行下水！",
        body: "当植物或食草动物被成功捕食且仍存活时，会立刻触发【似然竞争】：你可以免费指定一名当前血量 ≥ 自己的同阵营角色，使其血量 -1！这是压制高血量同行滚雪球的神技。",
        bio: "生态学中“似然竞争（Apparent Competition）”指两种猎物共享同一捕食者：捕食者因捕食一方而种群壮大，间接导致另一方也承受更强的捕食压力。",
        btnText: "触发【似然竞争】打击高血量同行",
        onConfirm: () => {
          this.game.myPrompt = {
            id: this.promptSeq++, pid: 1, kind: "modal",
            title: "触发【似然竞争】！",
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
              this._addLog("⚡ 你发动【似然竞争】！AI-同行食草(环节动物) 血量 -1 → 3！", "skill");
              this._emitAction(1, 2, "compete", "wave", "似然竞争：同行 -1 血", null, "apparent_comp");
              this._pushState(false);
              this._later(() => {
                this._showModal({
                  kicker: "进阶二完成",
                  title: "准备好迎接最终考验了吗？",
                  body: "接下来进入进阶终章——【9 人残局多回合协同剧本】！讲解窗将停靠在角落不遮挡岛屿，你可以一边随时观察全场 9 名角色的血量与羁绊，一边连续操作 3 个完整回合，与 AI 协同配合逆转夺冠！",
                  btnText: "进入进阶三：残局研判剧本",
                  onConfirm: () => this.runModule(6)
                });
              }, 950);
            }
          };
          this.syncHighlights();
        }
      });
    },

    // ========================================================================
    // 进阶三（idx=6）：9人残局多回合协同剧本（全程无遮挡 docked 视野 + 连续 3 回合 + AI 协同取胜）
    // ========================================================================
    _startAdvModule3() {
      this._updateBar("进阶三 · 第6回合：结盟与削弱同行");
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
      this._addLog("=== 进阶三：9人残局 3 回合协同剧本（R6 → R8）===", "round");
      this._addLog("观察全场：北岸寄生虫唯一宿主是东崖【AI-食肉对手(爬行类)】；西谷仅剩 1 只【AI-独苗食草(两栖类，2血)】。", "info");
      this._pushState(true);

      this._showModal({
        docked: true,
        kicker: "进阶三 · 第 6 回合局势研判（全场无遮挡）",
        title: "先看全场 9 人：切忌直接秒杀独苗食草！",
        body: "你是【哺乳类(食肉，4血)】，捕食脊椎动物伤害+1，现在一口就能吃死西谷【AI-独苗食草(两栖类，2血)】。但场上还有【AI-食肉对手】与【AI-寄生虫】——若此刻杀光食草，无法直接获胜，反而会触发 3 回合食肉生态崩溃！\n\n破局思路：① 先与南林健康植物【AI-蕨类盟友】结成兼性共生（保血量、稳住植物共赢线）；② 用【种间竞争】压低【AI-食肉对手】血量，伺机一石二鸟带走寄生虫！",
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
          this._addLog("🤝 AI-蕨类盟友看准了食肉+植物共赢前景，欣然同意与你结成【兼性互利共生】！", "heal");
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
              this._addLog("🌲 AI-裸子植物回合末触发【光合作用】回血 +1 → 4。", "heal");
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
      this._updateBar("进阶三 · 第7回合：一石二鸟连锁清场");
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
      this._addLog("🌋 触发【西伯利亚火山大爆发】：所有食肉动物 -1 血（你 4→3，AI-食肉对手 2→1 进入斩杀线）！", "damage");
      this._emitBanner("event", "西伯利亚火山大爆发", "所有食肉动物 -1 血！兼性共生为你抵消了大半损耗", "你 4→3 · 对手食肉 2→1", { eventName: "西伯利亚火山大爆发" });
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
            kicker: "进阶三 · 第 7 回合战机出现（全场无遮挡）",
            title: "绝佳一石二鸟战机！对手仅剩 0.5 血",
            body: "看岛屿东崖和北岸：火山爆发 + 寄生虫吸血，把【AI-食肉对手】压到了 0.5 血！\n\n此刻只要对它发动【种间竞争】：无论掷骰输赢，对手至少扣 0.5 血必定灭绝！而且将同时引爆双重连锁：① 同为脊椎动物且曾种间竞争的你触发【竞争释放 +2 血】；② 北岸【AI-寄生虫】失去唯一宿主，立刻连带淘汰！",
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
          this._addLog("✨ 触发【竞争释放】：曾与对手种间竞争的你回复 +2 血 → 4.5！", "heal");
          this._addLog("💀 连锁淘汰：北岸 AI-寄生虫 的全部宿主均已灭绝，立刻出局！", "death");
          this._emitAction(1, 2, "compete", "dice", "击杀对手 + 竞争释放 + 寄生虫出局！", { actor: 5, target: 3 }, "compete");
          this._pushState(false);
          this._later(() => this._adv3Round7EndAndRound8(), 1250);
        }
      };
      this.syncHighlights();
    },

    _adv3Round7EndAndRound8() {
      this._updateBar("进阶三 · 第8回合：终局收割共赢");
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
          kicker: "进阶三 · 第 8 回合终局时刻（全场无遮挡）",
          title: "大局已定！一击斩杀独苗食草，与植物盟友共同夺冠",
          body: "现在看看整个生态岛：东崖只剩你 1 名食肉动物，北岸寄生虫已出局，南林 2 株植物非常健康，西谷【AI-独苗食草(两栖类)】仅剩 2 血。\n\n你的【哺乳类】天赋对脊椎动物造成 2 点伤害！点击「捕食」并悬停/长按独苗食草，可以看到直接血量模拟「2 → 0 (-2)」，点击确认即刻达成【食肉动物专属胜利】！",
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
                this._addLog("🏆 哺乳类一击 -2 斩杀最后一只食草动物！你与南林盟友 AI-蕨类、AI-裸子共同达成【食肉动物专属胜利】！", "heal");
                this._emitAction(1, 3, "attack", "claw", "终局斩杀：食肉动物专属胜利！", null, "prey");
                this._pushState(false);
                this._later(() => {
                  this._showModal({
                    kicker: "进阶教程全部通关！",
                    title: "漂亮！三回合协同逆转，达成「食肉动物专属胜利」",
                    body: "回顾这 3 个回合的教科书级操作：第 6 回合忍住不杀猎物、拉拢植物结盟并削弱同行 → 第 7 回合借势火山与寄生虫一石二鸟触发竞争释放与连带淘汰 → 第 8 回合精准一击收割与植物共赢！",
                    bullets: [
                      "你已完成《竞生岛：生命编年史》基础 4 关 + 进阶 3 关全部教学。",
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

;
// ============================================================================
// 7. 事件绑定与初始化
// ============================================================================

window.addEventListener("DOMContentLoaded", () => {
  for (const { key, icon } of Object.values(FACTION_PRESENTATION)) {
    document.querySelectorAll(`[data-totem="${key}"]`).forEach(el => { el.innerHTML = getFxSvgGlyph(icon, el.closest(".shore-title") ? 13 : 22); });
  }
  const sprouts = document.getElementById("eco-sprouts");
  sprouts.innerHTML = getFxSvgGlyph("sprout", 15).repeat(3);
  document.getElementById("human-secret-bar").insertAdjacentHTML("afterbegin", getFxSvgGlyph("archive", 16));
  const table = document.getElementById("eco-table");
  const resizeStage = () => {
    if (currentView !== "game") return;
    RelationshipWeb.schedule();
    IslandAtmosphere.schedule();
  };
  if ("ResizeObserver" in window) new ResizeObserver(resizeStage).observe(table);
  reducedMotion.addEventListener?.("change", resizeStage);
  Popover.initialize();

  // 角色技能/状态徽章专属悬停详细说明（替代浏览器默认白底黑字 title）
  const StatusTip = {
    activeTag: null,
    _w: 0,
    _h: 0,
    el() { return document.getElementById("status-tip-popover"); },
    show(tag, evt) {
      const tip = this.el();
      if (!tip || !tag) return;
      this.activeTag = tag;
      document.getElementById("status-tip-title").textContent = tag.dataset.tipTitle || tag.textContent || "";
      document.getElementById("status-tip-body").textContent = tag.dataset.tipDesc || "";
      tip.classList.remove("hidden");
      this._w = tip.offsetWidth;
      this._h = tip.offsetHeight;
      this.position(tag, evt);
    },
    position(tag, evt) {
      const tip = this.el();
      if (!tip || tip.classList.contains("hidden")) return;
      const bounds = Popover.bounds();
      const forced = document.body.classList.contains("force-landscape");
      let cx, cy;
      if (evt && typeof evt.clientX === "number") {
        cx = forced ? evt.clientY : evt.clientX;
        cy = forced ? (window.innerWidth - evt.clientX) : evt.clientY;
      } else {
        const box = Popover.ownerBox(tag);
        cx = box.left + (box.right - box.left) / 2;
        cy = box.top;
      }
      const pad = 12;
      const w = this._w || tip.offsetWidth;
      const h = this._h || tip.offsetHeight;
      const left = Math.max(10, Math.min(cx - w / 2, bounds.width - w - 10));
      const top = (cy - h - pad >= 10) ? (cy - h - pad) : Math.min(bounds.height - h - 10, cy + pad + 14);
      tip.style.left = `${left}px`;
      tip.style.top = `${Math.max(10, top)}px`;
    },
    hide() {
      this.activeTag = null;
      this._w = 0; this._h = 0;
      this.el()?.classList.add("hidden");
    }
  };
  document.addEventListener("pointerdown", evt => {
    if (StatusTip.activeTag && !StatusTip.activeTag.contains(evt.target) && !StatusTip.el()?.contains(evt.target)) {
      StatusTip.hide();
    }
  });
  table.addEventListener("pointerover", evt => {
    const tag = evt.target.closest?.(".status-tag[data-tip-desc]");
    if (tag) StatusTip.show(tag, evt);
  });
  table.addEventListener("pointermove", evt => {
    if (StatusTip.activeTag) {
      const tag = evt.target.closest?.(".status-tag[data-tip-desc]");
      if (tag === StatusTip.activeTag) StatusTip.position(tag, evt);
      else StatusTip.hide();
    }
  });
  table.addEventListener("pointerout", evt => {
    if (StatusTip.activeTag && evt.target.closest?.(".status-tag") === StatusTip.activeTag) {
      const rel = evt.relatedTarget?.closest?.(".status-tag");
      if (rel !== StatusTip.activeTag) StatusTip.hide();
    }
  });
  table.addEventListener("pointerleave", () => StatusTip.hide());

  const nickInput = document.getElementById("input-nickname");
  const codeInput = document.getElementById("input-room-code");

  const urlParams = new URLSearchParams(window.location.search);
  const invitedCode = (urlParams.get("room") || "").trim().toUpperCase();
  if (invitedCode) codeInput.value = invitedCode;

  const saved = loadSession();
  if (saved && saved.code && saved.token) {
    if (saved.name && !nickInput.value) nickInput.value = saved.name;
    document.getElementById("reconnect-banner").classList.remove("hidden");
    document.getElementById("reconnect-desc").textContent = `房间 ${saved.code} · 昵称：${saved.name || "玩家"}`;

    document.getElementById("btn-do-reconnect").addEventListener("click", async () => {
      try {
        const data = await apiPost(`/api/rooms/${saved.code}/join`, { token: saved.token, name: saved.name });
        document.getElementById("reconnect-banner").classList.add("hidden");
        lastRenderedChatId = 0;
        onStateSnapshot(data.snapshot);
        connectStream(data.code, data.token);
        showToast("已恢复对局连接！");
      } catch (e) {
        showToast(e.message || "该房间已关闭");
        clearSession();
        document.getElementById("reconnect-banner").classList.add("hidden");
      }
    });
    document.getElementById("btn-clear-reconnect").addEventListener("click", () => {
      clearSession();
      document.getElementById("reconnect-banner").classList.add("hidden");
    });
  }

  document.getElementById("btn-create-room").addEventListener("click", async () => {
    Sound.init(); Sound.play("click");
    const name = nickInput.value.trim() || "房主";
    const aiSpeed = parseInt(document.getElementById("opt-ai-speed").value, 10);
    try {
      const data = await apiPost("/api/rooms", { name, aiSpeed });
      saveSession(data.code, data.token, name);
      lastRenderedChatId = 0;
      onStateSnapshot(data.snapshot);
      connectStream(data.code, data.token);
    } catch (e) { showToast(e.message); }
  });

  document.getElementById("btn-join-room").addEventListener("click", async () => {
    Sound.init(); Sound.play("click");
    const code = codeInput.value.trim().toUpperCase();
    if (!code) { showToast("请输入房间号"); return; }
    const name = nickInput.value.trim() || "玩家";
    const savedSess = loadSession();
    const reuseToken = (savedSess && savedSess.code === code) ? savedSess.token : undefined;
    try {
      const data = await apiPost(`/api/rooms/${code}/join`, { name, token: reuseToken });
      saveSession(data.code, data.token, name);
      lastRenderedChatId = 0;
      onStateSnapshot(data.snapshot);
      connectStream(data.code, data.token);
    } catch (e) { showToast(e.message); }
  });

  document.getElementById("btn-copy-link").addEventListener("click", () => {
    Sound.play("click");
    copyText(`${window.location.origin}${window.location.pathname}?room=${state.code}`);
  });

  const startOrRestart = async () => {
    Sound.play("click");
    try {
      const data = await apiPost(`/api/rooms/${roomCode}/start`, { token: myToken });
      if (data && data.snapshot) onStateSnapshot(data.snapshot);
      else pollStateOnce();
    } catch (e) { showToast(e.message); }
  };
  document.getElementById("btn-start-online-game").addEventListener("click", startOrRestart);
  document.getElementById("btn-play-again").addEventListener("click", startOrRestart);

  const leaveRoom = () => {
    if (window.Tutorial && window.Tutorial.isActive()) { window.Tutorial.exit(false); return; }
    disconnectStream(); Popover.hide();
    roomCode = null; myToken = null; state = null; lastStateRev = 0;
    pendingTargetPick = null; lastRenderedLogId = 0; lastRenderedChatId = 0; lastActionAnimId = 0; lastEnvBannerId = 0; prevHpByPid = {};
    lastSpeedupAnnouncedAt = 0; introTipShownForGame = false; actionPanelUserToggled = false; actionPanelPreferCollapsed = false; actionPanelManualCollapsedPromptId = null;
    document.getElementById("header-room-badge").classList.add("hidden");
    document.getElementById("header-round-badge").classList.add("hidden");
    document.getElementById("header-turn-badge").classList.add("hidden");
    document.getElementById("header-conn-badge").classList.add("hidden");
    document.getElementById("btn-leave-room").classList.add("hidden");
    document.getElementById("btn-toggle-drawer").classList.add("hidden");
    document.getElementById("btn-toggle-action-panel").classList.add("hidden");
    document.getElementById("modal-overlay").classList.add("hidden");
    hideGameIntroTip();
    document.getElementById("speedup-overlay").classList.add("hidden");
    showView("lobby");
    Sound.syncBgmForGameState(null, "lobby");
  };
  document.getElementById("btn-leave-room").addEventListener("click", leaveRoom);
  document.getElementById("btn-back-lobby").addEventListener("click", leaveRoom);

  document.getElementById("btn-cancel-target").addEventListener("click", () => {
    Sound.play("click");
    cancelPendingTargetPick(false);
  });

  // 移动端：两次短按空白区取消当前选中的操作
  let lastNeutralTapTs = 0;
  document.getElementById("eco-table")?.addEventListener("touchend", evt => {
    if (!pendingTargetPick) { lastNeutralTapTs = 0; return; }
    const targetCard = evt.target.closest?.(".species-card");
    if (targetCard && pendingTargetPick.validIds.has(Number(targetCard.dataset.pid))) {
      lastNeutralTapTs = 0;
      return;
    }
    const now = Date.now();
    if (now - lastNeutralTapTs <= 380) {
      lastNeutralTapTs = 0;
      Sound.play("click");
      cancelPendingTargetPick(false);
    } else {
      lastNeutralTapTs = now;
    }
  }, { passive: true });

  const switchTab = (tab) => {
    activeSideTab = tab;
    const isLog = tab === "log";
    document.getElementById("panel-log").classList.toggle("hidden", !isLog);
    document.getElementById("panel-chat").classList.toggle("hidden", isLog);
    document.getElementById("tab-btn-log").className = isLog
      ? "py-3 text-center border-b-2 border-[#e6c27a] text-[#f5e3be] bg-white/5 transition"
      : "py-3 text-center border-b-2 border-transparent text-[#9fb0aa] hover:text-[#f5ebd6] transition";
    document.getElementById("tab-btn-chat").className = !isLog
      ? "py-3 text-center border-b-2 border-[#e6c27a] text-[#f5e3be] bg-white/5 transition relative"
      : "py-3 text-center border-b-2 border-transparent text-[#9fb0aa] hover:text-[#f5ebd6] transition relative";
    if (!isLog) {
      unreadChatCount = 0;
      document.getElementById("chat-unread-badge").classList.add("hidden");
      const dDot = document.getElementById("drawer-unread-dot");
      if (dDot) dDot.classList.add("hidden");
      const gl = document.getElementById("game-chat-list");
      gl.scrollTop = gl.scrollHeight;
    }
  };
  document.getElementById("tab-btn-log").addEventListener("click", () => switchTab("log"));
  document.getElementById("tab-btn-chat").addEventListener("click", () => switchTab("chat"));

  document.getElementById("wait-chat-send").addEventListener("click", () => sendChatFrom("wait-chat-input", "wait-chat-target"));
  document.getElementById("wait-chat-input").addEventListener("keydown", (e) => { if (e.key === "Enter") sendChatFrom("wait-chat-input", "wait-chat-target"); });
  document.getElementById("game-chat-send").addEventListener("click", () => sendChatFrom("game-chat-input", "game-chat-target"));
  document.getElementById("game-chat-input").addEventListener("keydown", (e) => { if (e.key === "Enter") sendChatFrom("game-chat-input", "game-chat-target"); });

  // 横屏模式切换（优先尝试原生全屏横屏锁定，若 iOS/微信拦截则自动切换为 CSS 强制横屏）
  let resizeRaf = 0;
  window.addEventListener("resize", () => {
    StatusTip.hide();
    if (resizeRaf) return;
    resizeRaf = requestAnimationFrame(() => {
      resizeRaf = 0;
      updatePortraitHint();

      if (window.innerWidth >= 1280 && !document.body.classList.contains("force-landscape")) setDrawer(false, false);
    });
  });
  window.addEventListener("orientationchange", updatePortraitHint);

  async function toggleLandscapeMode() {
    Sound.play("click");
    setDrawer(false, false);
    const btn = document.getElementById("btn-landscape");
    const isForced = document.body.classList.contains("force-landscape");

    if (isForced || document.fullscreenElement) {
      document.body.classList.remove("force-landscape");
      if (document.fullscreenElement && document.exitFullscreen) {
        try { await document.exitFullscreen(); } catch (e) {}
      }
      if (screen.orientation && screen.orientation.unlock) {
        try { screen.orientation.unlock(); } catch (e) {}
      }
      btn.textContent = "全屏模式";
      updatePortraitHint();
      return;
    }

    // 尝试原生全屏 + 锁定横屏
    let enteredNativeFs = false;
    let lockedNative = false;
    try {
      if (document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
        enteredNativeFs = Boolean(document.fullscreenElement);
      }
      if (screen.orientation && screen.orientation.lock) {
        await screen.orientation.lock("landscape");
        lockedNative = true;
      }
    } catch (e) {}

    // 若浏览器不支持原生横屏锁定且仍为竖屏：
    // 仅在游戏对局界面启用 CSS 强制横屏；大厅/等待区保持原生滚动方向，避免触控上下滑动失效！
    let enteredCssLandscape = false;
    if (!lockedNative && window.innerHeight > window.innerWidth) {
      if (currentView === "game") {
        document.body.classList.add("force-landscape");
        enteredCssLandscape = true;
        showToast("已开启横屏视图，横握手机体验更佳");
      } else if (enteredNativeFs) {
        showToast("已进入全屏；请开启手机自动旋转并横握手机以获得横屏视野");
      } else {
        showToast("当前浏览器不支持网页全屏，请开启自动旋转并横握手机（进入对局后可强制横屏）");
      }
    } else if (enteredNativeFs) {
      showToast("已切换全屏模式");
    } else {
      showToast("当前浏览器不支持原生全屏，请横握手机获得最佳视野");
    }
    btn.textContent = (enteredNativeFs || enteredCssLandscape) ? "退出全屏" : "全屏模式";
    updatePortraitHint();
  }

  document.getElementById("btn-landscape").addEventListener("click", toggleLandscapeMode);

  // 中英双语实时切换按钮（页面加载即绑定，与全屏/窗口缩放完全独立）
  const langToggleBtn = document.getElementById("btn-lang-toggle");
  if (langToggleBtn && window.I18n && !langToggleBtn.dataset.i18nBound) {
    langToggleBtn.dataset.i18nBound = "1";
    window.I18n.applyDom();
    langToggleBtn.addEventListener("click", () => {
      Sound.play("click");
      const next = window.I18n.toggleLang();
      if (state) {
        if (currentView === "waiting" && typeof renderWaiting === "function") renderWaiting();
        if (currentView === "game" && typeof renderGame === "function") renderGame();
      }
      if (window.StoryCampaign && typeof window.StoryCampaign._refreshLobbyChapters === "function") {
        window.StoryCampaign._refreshLobbyChapters();
      }
      showToast(next === "en-US" ? "Switched to English (Beta)" : "已切换为简体中文");
    });
  }


  // 左侧操作栏折叠/展开按钮
  document.getElementById("btn-toggle-action-panel")?.addEventListener("click", () => {
    Sound.play("click");
    setActionPanelCollapsed(!actionPanelCollapsed, true);
  });
  document.getElementById("btn-collapse-action-panel")?.addEventListener("click", () => {
    Sound.play("click");
    setActionPanelCollapsed(true, true);
  });

  // 开局 5 秒操作指引弹窗关闭按钮
  document.getElementById("btn-close-intro-tip")?.addEventListener("click", hideGameIntroTip);
  document.getElementById("btn-confirm-intro-tip")?.addEventListener("click", hideGameIntroTip);
  document.getElementById("game-intro-tip")?.addEventListener("click", (e) => {
    if (e.target.id === "game-intro-tip") hideGameIntroTip();
  });

  // 手机端进入游戏大厅时的横屏+全屏提示弹窗（可关闭）
  const mobileLobbyTip = document.getElementById("mobile-lobby-tip-overlay");
  const closeMobileLobbyTip = () => mobileLobbyTip?.classList.add("hidden");
  document.getElementById("btn-close-mobile-lobby-tip")?.addEventListener("click", closeMobileLobbyTip);
  document.getElementById("btn-dismiss-mobile-lobby-tip")?.addEventListener("click", closeMobileLobbyTip);
  document.getElementById("btn-mobile-lobby-fullscreen")?.addEventListener("click", async () => {
    closeMobileLobbyTip();
    await toggleLandscapeMode();
  });
  mobileLobbyTip?.addEventListener("click", (e) => {
    if (e.target === mobileLobbyTip) closeMobileLobbyTip();
  });

  const isMobileClient = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || "") ||
    (window.matchMedia("(pointer: coarse)").matches && Math.min(window.innerWidth, window.innerHeight) <= 768);
  if (isMobileClient && currentView === "lobby" && !document.fullscreenElement && !document.body.classList.contains("force-landscape")) {
    mobileLobbyTip?.classList.remove("hidden");
  }

  const drawerToggle = document.getElementById("btn-toggle-drawer");
  drawerToggle.addEventListener("click", () => {
    Sound.play("click");
    if (typeof isDesktopDrawerViewport === "function" && isDesktopDrawerViewport()) {
      setDesktopDrawerCollapsed(!desktopDrawerCollapsed);
    } else {
      setDrawer(drawerToggle.getAttribute("aria-expanded") !== "true");
    }
  });
  window.addEventListener("resize", () => {
    if (typeof syncDrawerToggleLabel === "function") syncDrawerToggleLabel();
  });
  document.getElementById("drawer-scrim").addEventListener("click", () => setDrawer(false));
  document.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;
    if (pendingTargetPick) { cancelPendingTargetPick(false); return; }
    if (!document.getElementById("hover-popover").classList.contains("hidden")) Popover.hide();
    else if (drawerToggle.getAttribute("aria-expanded") === "true") setDrawer(false);
  });

  const syncAudioButtons = () => {
    const btnSfx = document.getElementById("btn-sound");
    const btnBgm = document.getElementById("btn-bgm");
    if (btnSfx) btnSfx.textContent = Sound.enabled ? "音效: 开" : "音效: 关";
    if (btnBgm) btnBgm.textContent = Sound.bgmEnabled ? "音乐: 开" : "音乐: 关";
    const sBgmBtn = document.getElementById("studio-toggle-bgm");
    const sSfxBtn = document.getElementById("studio-toggle-sfx");
    if (sBgmBtn) sBgmBtn.textContent = Sound.bgmEnabled ? (Sound._bgmRunning ? "播放中" : (Sound._bgmLoading ? "缓冲中..." : (Sound._activeTrackKey === "echoes" ? "已播完" : "待唤醒"))) : "已关闭";
    const bgmCards = document.querySelectorAll("[data-bgm-track]");
    bgmCards.forEach(el => {
      const isCur = el.dataset.bgmTrack === Sound.currentTrackKey && Sound.bgmEnabled;
      el.classList.toggle("ring", isCur);
      el.classList.toggle("border-[#e6c27a]", isCur);
    });
    if (sSfxBtn) sSfxBtn.textContent = Sound.enabled ? "已开启" : "已静音";
    const bgmSlider = document.getElementById("studio-bgm-vol");
    const sfxSlider = document.getElementById("studio-sfx-vol");
    if (bgmSlider) {
      const bv = Math.round(Sound.bgmVolume * 100);
      bgmSlider.value = String(bv);
      document.getElementById("studio-bgm-vol-val").textContent = `${bv}%`;
    }
    if (sfxSlider) {
      const sv = Math.round(Sound.sfxVolume * 100);
      sfxSlider.value = String(sv);
      document.getElementById("studio-sfx-vol-val").textContent = `${sv}%`;
    }
  };
  Sound.onChange(syncAudioButtons);
  syncAudioButtons();

  // 页面加载后立即预缓冲首曲 BGM，并在首屏绘制完成后静默预加载全部 12 物种立绘包（1 次请求 + 预解码）
  if (typeof Sound.preloadBgm === "function") Sound.preloadBgm("river");
  const startBackgroundPreload = () => {
    if (typeof preloadSpeciesAssets === "function") preloadSpeciesAssets();
  };
  if (typeof window.requestIdleCallback === "function") {
    window.requestIdleCallback(startBackgroundPreload, { timeout: 400 });
  } else {
    setTimeout(startBackgroundPreload, 120);
  }
  const unlockEvents = ["touchend", "click", "keydown"];
  let unlockListenersActive = true;
  const attachUnlockListeners = () => {
    if (unlockListenersActive) return;
    unlockListenersActive = true;
    unlockEvents.forEach(ev => document.addEventListener(ev, autoStartAudio, { capture: true, passive: true }));
  };
  const detachUnlockListeners = () => {
    if (!unlockListenersActive) return;
    unlockListenersActive = false;
    unlockEvents.forEach(ev => document.removeEventListener(ev, autoStartAudio, true));
  };
  const isAudioReadyToDetach = () => {
    if (!Sound.bgmEnabled) return true;
    if (!Sound._bgmRunning) return false;
    if (Sound._isIosLike && Sound._isIosLike()) {
      return Boolean(Sound.ctx && Sound.ctx.state === "running");
    }
    return true;
  };
  const autoStartAudio = () => {
    Sound.unlockAndAutoStartBgm();
    syncAudioButtons();
    if (isAudioReadyToDetach()) {
      detachUnlockListeners();
    }
  };
  unlockEvents.forEach(ev => document.addEventListener(ev, autoStartAudio, { capture: true, passive: true }));
  document.addEventListener("WeixinJSBridgeReady", () => {
    Sound.unlockAndAutoStartBgm();
    syncAudioButtons();
  }, false);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      if (typeof Sound.resumeIfInterrupted === "function") {
        Sound.resumeIfInterrupted();
      }
      if (Sound.ctx && Sound.ctx.state !== "running") {
        try {
          Sound.ctx.resume().then(() => {
            if (Sound.ctx && Sound.ctx.state !== "running") attachUnlockListeners();
          }).catch(() => {
            attachUnlockListeners();
          });
        } catch (e) {
          attachUnlockListeners();
        }
      }
    }
  });
  window.addEventListener("pageshow", () => {
    if (typeof Sound.resumeIfInterrupted === "function") {
      Sound.resumeIfInterrupted();
    }
  });
  Sound.onChange(() => {
    if (isAudioReadyToDetach()) {
      detachUnlockListeners();
    }
  });

  document.getElementById("btn-sound").addEventListener("click", () => {
    Sound.setSfxEnabled(!Sound.enabled);
    if (Sound.enabled) Sound.play("click");
  });

  document.getElementById("btn-bgm").addEventListener("click", () => {
    Sound.setBgmEnabled(!Sound.bgmEnabled);
    if (Sound.enabled) Sound.play("click");
  });

  // 音频控制台与 24 技能 / 14 地质事件试听室
  const audioStudioOverlay = document.getElementById("audio-studio-overlay");
  const skillsGrid = document.getElementById("studio-skills-grid");
  const eventsGrid = document.getElementById("studio-events-grid");
  const catStyle = {
    brutal: "border-rose-400/40 bg-rose-950/50 hover:bg-rose-900/60 text-rose-100",
    heal: "border-emerald-400/40 bg-emerald-950/50 hover:bg-emerald-900/60 text-emerald-100",
    defense: "border-sky-400/40 bg-sky-950/50 hover:bg-sky-900/60 text-sky-100",
    parasite: "border-purple-400/40 bg-purple-950/50 hover:bg-purple-900/60 text-purple-100",
    cataclysm: "border-orange-400/45 bg-orange-950/55 hover:bg-orange-900/65 text-orange-100",
    disaster: "border-amber-400/40 bg-amber-950/45 hover:bg-amber-900/55 text-amber-100",
    blessing: "border-emerald-400/45 bg-emerald-950/55 hover:bg-emerald-900/65 text-emerald-100"
  };

  const bgmGrid = document.getElementById("studio-bgm-grid");
  if (bgmGrid && Sound.BGM_ORDER && Sound.BGM_TRACKS) {
    Sound.BGM_ORDER.forEach(key => {
      const tr = Sound.BGM_TRACKS[key];
      const btn = document.createElement("button");
      btn.type = "button";
      btn.dataset.bgmTrack = key;
      btn.className = "text-left p-2.5 rounded-xl border border-[#c9a66b]/35 bg-[#c9a66b]/15 hover:bg-[#c9a66b]/25 text-[#f5e3be] transition";
      btn.innerHTML = `<div class="font-bold">${escapeHtml(tr.title)}</div><div class="text-[10px] text-[#c9d6cf] mt-0.5">${escapeHtml(tr.scene)}</div>`;
      btn.addEventListener("click", () => {
        if (!Sound.bgmEnabled) Sound.setBgmEnabled(true);
        Sound.setBgmTrack(key, { forceRestart: true, fadeSec: 1.4, fromGesture: true, loop: true });
      });
      bgmGrid.appendChild(btn);
    });
    syncAudioButtons();
  }

  if (skillsGrid && Sound.SKILL_CATALOG) {
    Sound.SKILL_CATALOG.forEach(item => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `text-left p-2.5 rounded-xl border transition ${catStyle[item.category] || catStyle.defense}`;
      btn.innerHTML = `<div class="font-bold">${item.num}. ${escapeHtml(item.name)}</div>`;
      btn.addEventListener("click", () => Sound.playSkill(item.key));
      skillsGrid.appendChild(btn);
    });
  }
  if (eventsGrid && Sound.EVENT_CATALOG) {
    Sound.EVENT_CATALOG.forEach(item => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `text-left p-2.5 rounded-xl border transition ${catStyle[item.category] || catStyle.disaster}`;
      btn.innerHTML = `<div class="font-bold">${escapeHtml(item.key)}</div>`;
      btn.addEventListener("click", () => Sound.playGeologicalEvent(item.key));
      eventsGrid.appendChild(btn);
    });
  }

  document.querySelectorAll("[data-audition-misc]").forEach(btn => {
    btn.addEventListener("click", () => {
      const k = btn.dataset.auditionMisc;
      if (k === "era") Sound.playEraBanner("寒武纪");
      else if (k === "plague") Sound.playPlagueBanner();
      else if (k === "parasite_feed" || k === "shell_block") Sound.playSkill(k);
      else Sound.play(k);
    });
  });

  document.getElementById("btn-audio-studio").addEventListener("click", () => {
    Sound.unlockAndAutoStartBgm();
    Sound.play("click");
    syncAudioButtons();
    audioStudioOverlay.classList.remove("hidden");
  });
  const closeAudioStudio = () => {
    audioStudioOverlay.classList.add("hidden");
    if (window.StoryCampaign?.isActive()) Sound.setBgmTrack(window.StoryCampaign.getActiveBgmTrack?.() || "cambrian", { fromGesture: true });
  };
  document.getElementById("btn-close-audio-studio").addEventListener("click", closeAudioStudio);
  audioStudioOverlay.addEventListener("click", (e) => { if (e.target === audioStudioOverlay) closeAudioStudio(); });
  document.getElementById("studio-toggle-bgm").addEventListener("click", () => Sound.setBgmEnabled(!Sound.bgmEnabled));
  document.getElementById("studio-toggle-sfx").addEventListener("click", () => { Sound.setSfxEnabled(!Sound.enabled); if (Sound.enabled) Sound.play("click"); });
  document.getElementById("studio-bgm-vol").addEventListener("input", (e) => Sound.setBgmVolume(Number(e.target.value) / 100));
  document.getElementById("studio-sfx-vol").addEventListener("input", (e) => Sound.setSfxVolume(Number(e.target.value) / 100));

  const rulesOverlay = document.getElementById("rules-overlay");
  const openRulesModal = () => {
    rulesOverlay.classList.remove("hidden");
    document.documentElement.classList.add("rules-modal-open");
    document.body.classList.add("rules-modal-open");
    const rb = rulesOverlay.querySelector(".rules-body");
    if (rb) rb.scrollTop = 0;
  };
  const closeRulesModal = () => {
    rulesOverlay.classList.add("hidden");
    document.documentElement.classList.remove("rules-modal-open");
    document.body.classList.remove("rules-modal-open");
    if (window.Tutorial && typeof window.Tutorial.onRulesClosed === "function") {
      window.Tutorial.onRulesClosed();
    }
  };
  document.getElementById("btn-rules").addEventListener("click", () => {
    Sound.play("click");
    openRulesModal();
    if (window.Tutorial && window.Tutorial.isActive()) window.Tutorial.onRulesOpened();
  });
  document.getElementById("btn-start-tutorial")?.addEventListener("click", () => window.Tutorial?.start(0));
  document.getElementById("btn-header-tutorial")?.addEventListener("click", () => window.Tutorial?.start(0));
  document.getElementById("btn-tutorial-exit")?.addEventListener("click", () => window.Tutorial?.exit(false));
  document.querySelectorAll("[data-tut-start]").forEach(btn => {
    btn.addEventListener("click", () => window.Tutorial?.start(Number(btn.dataset.tutStart) || 0));
  });
  document.querySelectorAll("[data-tut-jump]").forEach(btn => {
    btn.addEventListener("click", () => {
      Sound.play("click");
      window.Tutorial?.runModule(Number(btn.dataset.tutJump) || 0);
    });
  });
  document.getElementById("btn-close-rules").addEventListener("click", closeRulesModal);
  rulesOverlay.addEventListener("click", (e) => { if (e.target === rulesOverlay) closeRulesModal(); });

  document.querySelectorAll(".rule-tab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      Sound.play("click");
      const tab = btn.dataset.rtab;
      document.querySelectorAll(".rule-tab-btn").forEach(b => {
        const active = b.dataset.rtab === tab;
        b.className = active
          ? "rule-tab-btn px-4 py-2.5 border-b-2 border-[#e6c27a] text-[#f5e3be] shrink-0"
          : "rule-tab-btn px-4 py-2.5 border-b-2 border-transparent text-[#9fb0aa] hover:text-white shrink-0";
      });
      document.querySelectorAll(".rule-tab-panel").forEach(p => {
        p.classList.toggle("hidden", p.id !== `rtab-${tab}`);
      });
      const rb = rulesOverlay.querySelector(".rules-body");
      if (rb) rb.scrollTop = 0;
    });
  });

  // 首次访问检测：无任何游玩/教程/单机/联机记录且非房间邀请链接时，自动启动新手教程
  function hasExistingPlayRecord() {
    try {
      if (new URLSearchParams(window.location.search).get("room")) return true;
      if (localStorage.getItem("jingshengdao_has_played_v1") === "1") return true;
      if (localStorage.getItem("bio_evo_session_v1")) return true;
      const rawLedger = localStorage.getItem("jingshengdao_campaign_ledger_v1");
      if (rawLedger) {
        const lg = JSON.parse(rawLedger);
        if (lg && (
          lg.cambrian_attempts > 0 || lg.cambrian_cleared ||
          lg.ordovician_attempts > 0 || lg.ordovician_cleared ||
          lg.silurian_attempts > 0 || lg.silurian_cleared ||
          (Array.isArray(lg.unlocked_traits) && lg.unlocked_traits.length > 0) ||
          (lg.chapters && Object.values(lg.chapters).some(c => c && (c.attempts > 0 || c.cleared)))
        )) {
          return true;
        }
      }
    } catch (e) {}
    return false;
  }

  document.getElementById("btn-create-room")?.addEventListener("click", () => {
    try { localStorage.setItem("jingshengdao_has_played_v1", "1"); } catch (e) {}
  });
  document.getElementById("btn-join-room")?.addEventListener("click", () => {
    try { localStorage.setItem("jingshengdao_has_played_v1", "1"); } catch (e) {}
  });

  if (!hasExistingPlayRecord()) {
    setTimeout(() => {
      if (currentView === "lobby" && !window.StoryCampaign?.isActive() && !window.Tutorial?.isActive() && typeof window.Tutorial?.start === "function") {
        window.Tutorial.start(0);
      }
    }, 380);
  }
});
