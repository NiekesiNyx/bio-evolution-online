window.__SPECIES_PACK_VER__ = "a0164a0d";
// ============================================================================
// 《竞生岛》平台适配层（Web / Electron / Steamworks DLC Cloud Achievements API Base）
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

    // 桌面端可通过 window.API_BASE_URL 指定公网联机服务器，单机剧情则完全离线运行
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
      "lobby.story_desc": "从寒武纪到第四纪 · 从早期脊椎动物到天空主宰或人类始祖",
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
      "game.my_identity": "我的身份：#{num} {species}({role}) 隐藏属性：{attrs}",
      "game.my_talent": "天赋：{talent}",
      "game.status_extinct": "已灭绝",
      "game.status_withdrawn": "已撤离",
      "game.shore_north": "北岸 寄生虫",
      "game.shore_west": "西岸 食肉动物",
      "game.shore_east": "东岸 食草动物",
      "game.shore_south": "南岸 植物",

      // ---------- DLC ----------
      "dlc.badge": "DLC 扩展",
      "dlc.locked_status": "🔒 DLC",
      "dlc.modal_kicker": "扩展剧情章节 STEAM DLC",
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
      "lobby.story_desc": "Cambrian to Quaternary · From Early Vertebrates to Rulers of the Sky or Human Ancestors",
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
    devonian: {
      key: "devonian",
      title: "A World Untouched",
      scene: "泥盆纪剧情战役",
      fastUrl: "/assets/audio/" + encodeURIComponent("A World Untouched.m4a") + "?v=1",
      url: "/assets/audio/" + encodeURIComponent("A World Untouched.mp3") + "?v=1",
      loop: true
    },
    carboniferous: {
      key: "carboniferous",
      title: "The Emerald Age",
      scene: "石炭纪剧情战役",
      fastUrl: "/assets/audio/" + encodeURIComponent("The Emerald Age.m4a") + "?v=1",
      url: "/assets/audio/" + encodeURIComponent("The Emerald Age.mp3") + "?v=1",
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
  const BGM_ORDER = ["river", "natural", "predatory", "echoes", "cambrian", "ordovician", "silurian", "devonian", "carboniferous"];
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

    _isMobileLike() {
      try {
        if (this._isIosLike()) return true;
        const nav = global.navigator || {};
        const ua = String(nav.userAgent || "");
        if (/Android|HarmonyOS|Mobile|Tablet|MicroMessenger|QQ\//i.test(ua)) return true;
        return typeof global.matchMedia === "function" && global.matchMedia("(pointer: coarse)").matches;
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
    _createStreamAudio(meta, preloadMode = "auto") {
      const audio = new global.Audio();
      audio.preload = preloadMode;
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
            } else {
              // 竞态兜底：若切歌期间上一首异步 play() 才完成，立即静音并暂停，防止串音盖过当前章节音乐
              target.fadeLevel = 0;
              this._applyStreamDeckVolume(target, true);
              try {
                target.audio.pause();
                target.audio.currentTime = 0;
              } catch (e) {}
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
      const mobile = this._isMobileLike();
      if (this._isIosLike()) {
        // iOS 避免 fetch + <audio> 双份重复下载抢带宽：预热阶段仅准备轻量化流式元数据，点击时 200ms 秒开，播放后再后台解码接管
        if (global.Audio && !this._preloadedStreamAudio[trackKey]) {
          try {
            const audio = this._createStreamAudio(meta, "metadata");
            this._preloadedStreamAudio[trackKey] = audio;
          } catch (e) {}
        }
      } else if (global.Audio && !this._streamDecks[trackKey] && !this._preloadedStreamAudio[trackKey]) {
        try {
          // 移动端仅预热 metadata（几十 KB），避免后台全量下载挤占图片并发连接；桌面端保持 auto
          const mode = mobile ? "metadata" : "auto";
          const audio = this._createStreamAudio(meta, mode);
          if (!mobile) audio.load();
          this._preloadedStreamAudio[trackKey] = audio;
        } catch (e) {}
      }
    },

    _scheduleNextTrackPreload(activeKey) {
      if (!prefs.bgmEnabled) return;
      clearTimeout(this._stagedWarmupTimer);
      const mobile = this._isMobileLike();
      if (activeKey === "river") {
        this._stagedWarmupTimer = setTimeout(() => {
          this.preloadBgm("natural");
          setTimeout(() => this.preloadBgm("cambrian"), mobile ? 4500 : 2400);
        }, mobile ? 5000 : 1800);
      } else if (activeKey === "natural") {
        // 等首回合首玩家完成操作后再静默预热中后期曲目，绝不与首回合抢带宽
        this._stagedWarmupTimer = setTimeout(() => {
          this.preloadBgm("predatory");
          setTimeout(() => this.preloadBgm("echoes"), mobile ? 5000 : 2500);
        }, mobile ? 9000 : 6000);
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
      const inStoryCampaign = snap?.code === "CAMPAIGN"
        || (global.StoryCampaign && typeof global.StoryCampaign.isActive === "function" && global.StoryCampaign.isActive());
      if (inStoryCampaign) {
        if (global.StoryCampaign && typeof global.StoryCampaign.getActiveBgmTrack === "function") {
          return global.StoryCampaign.getActiveBgmTrack();
        }
        if (global.StoryCampaign && typeof global.StoryCampaign.isDevonian === "function" && global.StoryCampaign.isDevonian()) {
          return "devonian";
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
  if (typeof Tutorial !== "undefined" && Tutorial && typeof Tutorial.onLayoutToggle === "function") {
    Tutorial.onLayoutToggle();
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
  if (typeof Tutorial !== "undefined" && Tutorial && typeof Tutorial.onLayoutToggle === "function") {
    Tutorial.onLayoutToggle();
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
  if (typeof Tutorial !== "undefined" && Tutorial && typeof Tutorial.onLayoutToggle === "function") {
    Tutorial.onLayoutToggle();
  }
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
        <div class="text-[10px] text-[#8da19a] mb-0.5 px-1">${header} ${fmtTime(c.ts)}</div>
        <div class="max-w-[88%] px-3 py-1.5 rounded-xl break-words ${bubbleCls}" data-l10n-user>${escapeHtml(c.text)}</div>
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
      if (parasitized) this._applyCardPreview(actor, { delta: 3, badge: "防寄生 下回合 +3", tone: "gain" });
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
  if (!silent && prevLabel) showToast(`已取消${prevLabel}`);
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
          <div class="text-xs font-bold text-[#f5ebd6] break-words"><span data-l10n-user>${escapeHtml(m.name)}</span> ${m.isHost ? "(房主)" : ""}</div>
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
  let kicker = "GEOLOGICAL ERA 地质年代";
  let svgIcon = `<svg viewBox="0 0 24 24" class="w-8 h-8" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 3h14M5 21h14M7 3v4a5 5 0 0 0 10 0V3M7 21v-4a5 5 0 0 1 10 0v4"/></svg>`;
  let quake = false;

  if (banner.kind === "plague") {
    cardStyle = "bg-[#230b10]/92 border-rose-500/65 text-white";
    iconBg = "bg-rose-500/25 text-rose-300 border border-rose-400/50";
    affCls = "bg-rose-500/25 text-rose-100 border border-rose-400/40";
    kicker = "BIOLOGICAL HAZARD 瘟疫爆发";
    svgIcon = getFxSvgGlyph("parasite", 32);
  } else if (banner.kind === "event") {
    kicker = "GEOLOGICAL EVENT 地质事件";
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
  document.getElementById("env-eco").textContent = ecoAlerts.length ? ecoAlerts.join(" ") : (window.I18n ? I18n.t("game.eco_intact") : "食物链完整");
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
    document.getElementById("human-secret-attrs").textContent = window.I18n ? I18n.t("game.my_identity", { num: me.pid + 1, species: I18n.species(me.speciesId || me.species), role: I18n.role(me.roleId || me.role), attrs: (me.attributes || []).map(a => I18n.attr(a)).join(I18n.isEnglish() ? ", " : "、") }) : `我的身份：#${me.pid + 1} ${me.species}(${me.role}) 隐藏属性：${me.attributes.join("、")}`;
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
            document.getElementById("target-prompt-text").textContent = `已选中${cleanLabel}：点击高亮物种确认（再次点击该按钮或双击空白处可取消）`;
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
    titleEl.textContent = `正在等待${g.waitingForName}做出决策...`;
    leftEl.textContent = "等待真人玩家";
  } else if (activeP) {
    titleEl.textContent = `${activeP.isHuman && !activeP.aiTakeover ? "玩家" : "AI"} 行动中：${activeP.name}（${activeP.species} ${activeP.role}）`;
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
      "软体动物天赋 贝壳",
      "若本回合未受到任何伤害性操作则制造贝壳；下一回合可抵御任意一次伤害（被潜行伏击时无法抵御，已制造好的贝壳将会保留，用于防御下一次伤害；单次生效后失效，后续可再次制造）。");
  }
  if (p.species === "爬行类" && !p.amnioticEggUsed) {
    add("羊膜卵", "egg", "gold", "羊膜卵（濒死可孵化+3血）", false,
      "爬行类专属（被动）  孵化羊膜卵",
      "开局留存一枚羊膜卵。处于濒死状态（血量 ≤ 2）时可随时选择孵化（不限定在自己回合内），使血量 +3；整局游戏仅限发动一次。");
  }
  if (p.facultativePartnerId != null) {
    const partnerName = named(p.facultativePartnerId);
    add("兼性", "bond", "teal", `兼性共生：${partnerName}`, true,
      `兼性互利共生 伙伴：${partnerName}`,
      "每回合开始时双方各 +0.5 血；一方死亡另一方 -2 血；互攻即立刻破裂。植物共生期间失去光合作用与寄生特化，解除后恢复。");
  }
  if (p.obligatePartnerId != null) {
    const partnerName = named(p.obligatePartnerId);
    add("专性", "bond", "gold", `专性共生：${partnerName}`, true,
      `专性互利共生 伙伴：${partnerName}`,
      "每回合开始时双方各 +0.5 血，不可互攻且不可取消；同生共死；场上仅剩双方或一方达胜时共赢（≥2对同时达标须待仅剩唯一一对时结算）。植物共生期间失去光合作用与寄生特化，解除后恢复。");
  }
  if (p.rootExpansionUnlocked) {
    add("根系", "sprout", "green", "根系扩张（已解锁）", false,
      "植物特有 根系扩张",
      "连续 2 回合血量始终 ≥ 3 后获得。主动指定另一植物使其血量 -1、自身血量 +1；每回合限指定 1 个目标，发动后冷却 1 回合。");
  }
  if (p.learnedToxins.length) {
    const targets = p.learnedToxins.join("、");
    add("毒素", "toxin", "green", `毒素(${targets})`, true,
      `植物特有 毒素抗性（针对：${targets}）`,
      "再次被上述分类物种捕食时：50% 概率自身 -0.5 血且捕食者血量不变，50% 概率自身 -1 血且捕食者 -0.5 血；无论哪种情况，该捕食者下一次捕食均不能以本植物为目标。当某一食草动物累计被同一毒素攻击 2 次后，该毒素失效，植物可随时再次产生针对它的毒素。");
  }
  if (p.learnedRepellentCount) {
    add("驱虫", "toxin", "green", "天然驱虫剂（已习得）", true,
      "植物特有（被动）  天然驱虫剂",
      "被寄生虫捕食后有 25% 概率习得。后续每次被该寄生虫捕食时，自身仅 -0.5 血，寄生虫判定捕食成功但不加血，反而 -0.5 血。");
  }
  if (p.learnedImmuneCount) {
    add("免疫", "shield", "ice", "免疫防御（已习得）", false,
      "动物特有（被动）  免疫防御",
      "被寄生虫累计造成 ≥ 2 点伤害后习得。后续每次被该寄生虫捕食结算后，有 50% 概率将其彻底清除出体内，解除当前寄生。若该寄生虫仍存活，之后可以通过宿主转换再次指定该个体。");
  }
  if (p.selfCleanImmuneRound > 0 && p.selfCleanImmuneRound >= g.roundNum) {
    add("清洁", "clean", "ice", `自我清洁（R${p.selfCleanImmuneRound}免寄生捕食）`, true,
      "动物特有 自我清洁",
      `已发动自我清洁：第 ${p.selfCleanImmuneRound} 回合内寄生虫无法对自己发动捕食。`);
  }
  if (p.migrateImmuneUntilRound > 0 && p.migrateImmuneUntilRound >= g.roundNum) {
    add("迁徙", "shield", "ice", `迁徙护盾（至R${p.migrateImmuneUntilRound}）`, true,
      "迁徙状态 跨海避寄生",
      `至第 ${p.migrateImmuneUntilRound} 回合前不能被指定为寄生虫的新目标；若发动迁徙时已被寄生，则下回合寄生虫无法捕食自己且自身血量 +3（冷却 2 回合）。`);
  }
  const psychTargets = Object.keys(p.psychWarUnlockByPredator || {}).map(Number);
  if (psychTargets.length > 0) {
    const targetNames = psychTargets.map(id => named(id)).filter(Boolean).join("、");
    add("心理战", "wave", "violet", `心理战（${targetNames || "已解锁"}）`, false,
      `食草动物特有 心理战（针对：${targetNames || "特定食肉动物"}）`,
      "成功发动一次绝地反击后获得针对该食肉动物的心理战（对其他食肉动物无效）。从下一回合开始，可在自己回合指定该血量 > 2 的食肉动物，使其在下回合不能捕食自己（食肉动物血量 ≤ 2 时不可发动，冷却 1 回合）。");
  }
  if (p.stealthAmbushTargetId != null) {
    const targetName = named(p.stealthAmbushTargetId);
    add("潜行", "ambush", "violet", `潜行伏击：${targetName}（仅自己可见）`, true,
      `食肉动物特有 潜行伏击（目标：${targetName}）`,
      `仅自己可见。第 ${p.stealthAmbushRound} 回合对 ${targetName} 捕食时，造成 3 点伤害、自身血量 +2，且对方无法防御与绝地反击，鸟类不触发飞行，软体动物无法利用贝壳抵御（贝壳保留）。若对方发动心理战导致下回合无法捕食，则潜行伏击失效。`);
  }
  for (const para of parasites) {
    if (para.finalHostId === p.pid) {
      add("终宿主", "parasite", "violet", `终宿主(${para.name})`, true,
        `寄生关系 ${para.name} 的终宿主`,
        "寄生虫捕食终宿主时，寄生虫自身 +0.5 血、终宿主 -0.5 血。若终宿主灭绝且存在存活中间宿主，寄生虫下回合需执行宿主继任；若场上仅剩唯一寄生虫及其终宿主且无中间宿主，寄生虫直接获胜。");
    } else if (para.intermediateHostIds.includes(p.pid)) {
      add("中间宿主", "parasite", "violet", `中间宿主(${para.name})`, true,
        `寄生关系 ${para.name} 的中间宿主`,
        "由寄生虫发动宿主转换后的原终宿主转变而来。寄生虫捕食中间宿主时，寄生虫自身 +0.5 血、中间宿主 -1 血；终宿主灭绝后可被指定继任为新终宿主。");
    }
  }
  return statuses;
}

function specimenDetails(p, statuses, attrText) {
  const art = SPECIES_ART_URL[p.species] || "/assets/moss.jpg";
  const interHtml = p.isSelf
    ? `<div class="text-emerald-300">这是你的角色 隐藏属性：${escapeHtml(p.attributes.join("、"))}</div>`
    : (p.myInteractions?.length
      ? `<div class="mt-1.5 pt-1.5 border-t border-white/15"><div class="text-[#f0c975] font-semibold mb-1">我与 TA 的互动履历：</div>${p.myInteractions.map(it => `<div class="text-[11px] text-[#e6dec9]">• [R${it.round}] ${escapeHtml(it.text)}</div>`).join("")}</div>`
      : `<div class="mt-1.5 pt-1.5 border-t border-white/15 text-[#8ea09a]">暂无我与 TA 的直接互动记录</div>`);
  const statusHtml = statuses.length
    ? `<div class="popover-status">${statuses.map(tag => escapeHtml(tag.details)).join(" ")}</div>` : "";
  return `<img class="popover-portrait" src="${art}" alt="${escapeHtml(p.species)}"><div>天赋：${escapeHtml(p.talent)}</div>
    <div class="text-[#becbc2]">${escapeHtml(attrText)}</div>${statusHtml}${interHtml}`;
}

function identityLabel(p) {
  if (!p.isHuman) return "AI";
  if (p.aiTakeover) return "AI托管";
  return (p.isSelf ? "我" : "真人") + (p.online ? "" : " 离线");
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
    const details = !p.attrsHidden ? (p.attributes.length ? p.attributes.join(" ") : "无属性") : "隐藏属性";
    const identity = identityLabel(p);
    const title = `#${p.pid + 1} ${p.name}（${p.species} ${p.role}）`;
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
      <figcaption>${escapeHtml(p.name)}<span>${escapeHtml(p.species)} ${escapeHtml(p.role)}</span></figcaption>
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
        <img src="${SPECIES_ART_URL[p.species]}" alt=""><span>${escapeHtml(p.species)} ${escapeHtml(p.role)}</span>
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
// 《竞生岛》新手导引系统（4 大板块 全假随机确定性教学引擎）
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
    { id: 0, tier: "basic", short: "基础一 阵营", full: "基础一：操作方式、阵营组成与四种胜利" },
    { id: 1, tier: "basic", short: "基础二 技能", full: "基础二：核心技能 1v1 实战教学" },
    { id: 2, tier: "basic", short: "基础三 天赋", full: "基础三：代表性物种天赋与开局属性（含r/K策略）" },
    { id: 3, tier: "basic", short: "基础四 环境", full: "基础四：地质年代、地质事件与瘟疫" },
    { id: 4, tier: "advanced", short: "进阶一 习得与蜕变", full: "进阶一：习得型防线与寄生特化（毒素/食肉者/清洁/免疫）" },
    { id: 5, tier: "advanced", short: "进阶二 共生与似然", full: "进阶二：兼性/专性互利共生与似然竞争" },
    { id: 6, tier: "advanced", short: "进阶三 残局研判", full: "进阶三：9人生态残局多回合协同实战剧本" }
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
      if (titleEl) titleEl.textContent = stepTitle ? `${meta.full} ${stepTitle}` : meta.full;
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
      this.foldPracticeActive = false;
      this.game = null;
      document.getElementById("tutorial-bar")?.classList.add("hidden");
      document.getElementById("tutorial-step-hint")?.classList.add("hidden");
      document.getElementById("tutorial-fold-banner")?.classList.add("hidden");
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
        kicker: "推荐路线 单机剧情模式",
        title: "下一步：优先开启《生命编年史》单机剧情模式！",
        body: "恭喜你已经掌握了《竞生岛：生命编年史》的核心玩法！在正式进入随机性极强的联机对战之前，强烈建议你先游玩单机剧情模式 生命编年史：",
        bullets: [
          "固定地质史诗，亲历 5 亿年演化：在这里，地质事件按照真实地球历史固定演进，你将从寒武纪早期脊椎动物起步，并在后续分叉中自行选择演化为鸟类（天空主宰）或哺乳类（人类始祖），亲历波澜壮阔的演化史诗。",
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
      this.foldPracticeActive = false;
      document.getElementById("tutorial-fold-banner")?.classList.add("hidden");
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
        kicker: "启程导览 两大核心板块",
        title: "欢迎来到《竞生岛：生命编年史》！",
        body: "本游戏分为联机的《竞生岛》与单机的《生命编年史》两大板块，二者的基本规则与操作逻辑完全相通，但侧重点截然不同：",
        bullets: [
          "联机模式 竞生岛1–9 人实时生态博弈，侧重玩家之间的合作、背刺与心理拉锯，以及随机地质事件与瘟疫带来的局势剧变。友情提醒：联机房里补位的 AI 智商可不低，懂得合纵连横与精准补刀，千万别掉以轻心！",
          "单机剧情 生命编年史从寒武纪一路演化至第四纪的沉浸式篇章，侧重真实的古生物演化历史与丰富的生物学科普，在重历大灭绝与演化分支的同时逐步解锁可继承的特征。",
          "推荐上手路线建议先完成新手教程，再去体验单机《生命编年史》的前几关实战磨合操作与技能节奏，熟练之后再去联机房与真人及高智商 AI 一较高下，体验会顺畅得多。"
        ],
        btnText: "总而言之，开始新手教程 →",
        onConfirm: () => this._showM1FoldTipModal()
      });
    },

    _showM1FoldTipModal() {
      this._updateBar("界面视野与 9 人局流程");
      this._showModal({
        kicker: "基础教程 开篇小贴士 界面折叠与视野放大",
        title: "先认识顶栏的两个折叠按钮，随时放大生态岛视野",
        body: "无论是在联机房还是单机剧情模式中，顶部导航栏都为你准备了两个实用折叠开关，帮助你充分利用屏幕空间：",
        bullets: [
          "收起 / 展开操作栏点击顶栏（或操作栏右上角）的「收起操作栏」按钮，即可折叠行动控制台，为生态岛腾出更宽敞的纵向视野并放大棋盘。",
          "收起 / 展开日志/聊天电脑端点击顶栏的「收起日志/聊天」（单机剧情模式为「收起生态日志」）即可折叠右侧边栏，对战局面与物种卡牌会自动放大；随时再点即可展开查看。"
        ],
        btnText: "亲自试试折叠界面 →",
        onConfirm: () => this._runM1FoldPractice()
      });
    },

    _setFoldBanner(text) {
      const box = document.getElementById("tutorial-fold-banner");
      const txt = document.getElementById("tutorial-fold-banner-text");
      if (!box || !txt) return;
      if (!text) {
        box.classList.add("hidden");
        return;
      }
      txt.textContent = text;
      box.classList.remove("hidden");
    },

    _isDrawerCollapsedNow() {
      if (typeof isDesktopDrawerViewport === "function" && isDesktopDrawerViewport()) {
        return typeof desktopDrawerCollapsed !== "undefined" ? Boolean(desktopDrawerCollapsed) : false;
      }
      const aside = document.getElementById("side-drawer-aside");
      return !aside || !aside.classList.contains("drawer-open");
    },

    _isActionCollapsedNow() {
      return typeof actionPanelCollapsed !== "undefined" ? Boolean(actionPanelCollapsed) : false;
    },

    _runM1FoldPractice() {
      this._updateBar("实操演练 折叠日志与操作栏");
      this.foldPracticeActive = false;
      this.expected = null;
      this._showStepHint("");
      // 确保操作栏当前处于展开状态，让玩家亲自体验折叠；桌面端也确保日志先展开
      if (typeof isDesktopDrawerViewport === "function" && isDesktopDrawerViewport()) {
        if (typeof setDesktopDrawerCollapsed === "function") setDesktopDrawerCollapsed(false);
      }
      if (typeof setActionPanelCollapsed === "function") setActionPanelCollapsed(false, false);
      this.foldPracticeActive = true;
      this._syncFoldPracticeStep();
    },

    _syncFoldPracticeStep() {
      if (!this.active || !this.foldPracticeActive) return;
      this._clearSpotlights();
      const drawerCollapsed = this._isDrawerCollapsedNow();
      const actionCollapsed = this._isActionCollapsedNow();

      if (!drawerCollapsed) {
        const drawerBtn = document.getElementById("btn-toggle-drawer");
        if (drawerBtn) drawerBtn.classList.add("tutorial-spotlight");
        this._setFoldBanner("实操 1/2：请点击顶栏高亮的「收起日志/聊天」按钮，折叠右侧日志栏放大视野！");
        return;
      }
      if (!actionCollapsed) {
        const collapseBtn = document.getElementById("btn-collapse-action-panel");
        const toggleBtn = document.getElementById("btn-toggle-action-panel");
        if (collapseBtn) collapseBtn.classList.add("tutorial-spotlight");
        if (toggleBtn) toggleBtn.classList.add("tutorial-spotlight");
        const stepPrefix = (typeof isDesktopDrawerViewport === "function" && isDesktopDrawerViewport())
          ? "实操 2/2："
          : "实操：日志已收起，";
        this._setFoldBanner(`${stepPrefix}请点击高亮的「收起」按钮（或顶栏「收起操作栏」），折叠操作栏体验全屏生态岛视野！`);
        return;
      }

      // 两者均已折叠！保持双折叠状态，无缝进入下一幕
      this.foldPracticeActive = false;
      this._clearSpotlights();
      this._setFoldBanner("");
      showToast("✨ 日志与操作栏均已折叠，生态岛视野已最大化！");
      this._later(() => {
        if (!this.active) return;
        this._showM1WelcomeModal();
      }, 450);
    },

    onLayoutToggle() {
      if (!this.active || !this.foldPracticeActive) return;
      this._syncFoldPracticeStep();
    },

    _showM1WelcomeModal() {
      this._updateBar("9人局构成与流程");
      this._showModal({
        kicker: "基础教程 第 1 课 操控与 9 人局生态",
        title: "欢迎登上《竞生岛》！先掌握操作手势与 9 人局节奏",
        body: "开始前请先记住本游戏最核心的交互方式（支持直接效果预览与随时取消）：",
        bullets: [
          "手机端操作长按技能按钮或目标卡牌 = 预览直接效果（随机判定以「?」显示）；短按 = 确定执行；再次短按已选按钮（或两次短按空白处）= 取消操作。",
          "电脑端操作鼠标悬停技能按钮或目标卡牌 = 预览直接效果模拟（仅展示直接血量变化，不含灭绝动画）；再次点击已选按钮或按 Esc = 取消操作。",
          "9 人局阵营北岸 寄生虫×1、东崖 食肉动物×2、西谷 食草动物×3、南林 植物×3（初始 4 血，上限 6 血）。",
          "行动顺位① 寄生虫 → ② 食肉动物 → ③ 食草动物 → ④ 植物（每人每回合最多 3 次主动操作）。"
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
      this._addLog("=== 板块一 残局 1/4：植物阵营（生态繁荣）===", "round");
      this._addLog("当前3株植物均存活且已连续 2 回合结束时血量 ≥ 3（生态繁荣 2/3）。", "info");
      if (withPrompt) {
        this.game.myPrompt = {
          id: this.promptSeq++, pid: 6, kind: "action",
          title: "你的回合：蕨类植物（植物）", actionsLeft: 3,
          options: [
            { type: "end_turn", label: "结束本回合", tip: "结束主动操作，回合末自动触发被动光合作用血量 +1。", color: "dark", needsTarget: false, enabled: true }
          ]
        };
      }
      this._pushState(true);
    },

    _runM1PlantStep() {
      this._updateBar("残局 1/4 植物胜利");
      this._setupM1PlantEndgame(true);
      this._showStepHint("植物残局你的蕨类植物当前 2.5 血，另两株植物均为 4 血。点击高亮的「结束本回合」，在回合末触发光合作用回血达标！");
      this.expected = {
        kind: "action", actionType: "end_turn",
        wrongTip: "请点击高亮的「结束本回合」按钮",
        onMatch: () => {
          const me = this.game.players[6];
          me.hp = 3.5;
          this.game.prosperityMinStreak = 3;
          this._addLog("你(蕨类植物) 触发光合作用，血量 +1 → 3.5", "heal");
          this._addLog("🎉 3株植物连续 3 回合血量 ≥ 3，触发生态繁荣，植物阵营集体获胜！", "round");
          this._emitAction(6, 6, "heal", "leaf", "光合作用 +1 → 生态繁荣！", null, "photosynthesis");
          this._pushState(false);
          Sound.play("win");
          this._later(() => {
            this._showModal({
              kicker: "胜利结算 1/4 植物专属胜利（生态繁荣）",
              title: "恭喜达成「生态繁荣」，植物阵营集体获胜！",
              body: "回合末光合作用让你的血量从 2.5 升至 3.5（≥3），全部 3 株植物连续 3 回合保持 ≥3 血，触发植物专属胜利！",
              bullets: [
                "植物专属胜利条件：场上所有 3 株植物连续 3 回合结束时血量均 ≥ 3，即集体获胜。",
                "注意：只要有任意 1 株植物灭绝，或任意植物发动「寄生特化」转变为寄生虫，生态繁荣将永久失效。"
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
      this._updateBar("残局 2/4 食草胜利");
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
      this._addLog("=== 板块一 残局 2/4：食草动物（通用胜利）===", "round");
      this._addLog("场上其他 7 个物种均已灭绝，仅剩你（环节动物 食草）与最后 1 株 1 血的裸子植物！", "info");
      this.game.myPrompt = {
        id: this.promptSeq++, pid: 3, kind: "action",
        title: "你的回合：环节动物（食草动物）", actionsLeft: 3,
        options: [
          { type: "animal_prey", label: "捕食", tip: "食草动物捕食植物：成功使目标 -1 血、自身 +1 血。", color: "danger", needsTarget: true, validTargets: [7], enabled: true },
          { type: "end_turn", label: "结束本回合", tip: "结束行动", color: "dark", needsTarget: false, enabled: true }
        ]
      };
      this._pushState(true);
      this._showStepHint("食草残局点击高亮的「捕食」按钮，再点击南林高亮的「裸子植物（1血）」卡牌完成最后一击！");
      this.expected = {
        kind: "action", actionType: "animal_prey", targetId: 7,
        wrongTip: "请先点击「捕食」，再点击高亮的裸子植物卡牌",
        onMatch: () => {
          const me = this.game.players[3];
          const prey = this.game.players[7];
          prey.hp = 0; prey.alive = false; prey.deathRound = 9;
          me.hp = 5;
          this._addLog("你(环节动物) 捕食 AI-植物2(裸子植物)，对方血量 -1 → 0 灭绝！自身 +1 → 5", "damage");
          this._addLog("🎉 场上仅剩你独自存活，达成通用胜利！", "round");
          this._emitAction(3, 7, "attack", "sword", "捕食最后一株植物 → 通用胜利！", null, "predation");
          this._pushState(false);
          Sound.play("win");
          this._later(() => {
            this._showModal({
              kicker: "胜利结算 2/4 通用胜利（最后存活者）",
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
      this._updateBar("残局 3/4 食肉胜利");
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
      this._addLog("=== 板块一 残局 3/4：食肉动物（食肉专属胜利）===", "round");
      this._addLog("场上仅剩你（鸟类 食肉）、最后 1 名食草动物（节肢动物 1 血）与 2 株存活植物。", "info");
      this.game.myPrompt = {
        id: this.promptSeq++, pid: 1, kind: "action",
        title: "你的回合：鸟类（食肉动物）", actionsLeft: 3,
        options: [
          { type: "animal_prey", label: "捕食", tip: "食肉动物捕食食草动物：成功使目标 -1 血、自身 +1 血。", color: "danger", needsTarget: true, validTargets: [3], enabled: true },
          { type: "end_turn", label: "结束本回合", tip: "结束行动", color: "dark", needsTarget: false, enabled: true }
        ]
      };
      this._pushState(true);
      this._showStepHint("食肉残局点击「捕食」，再点击西谷高亮的「节肢动物（1血）」，体验食肉动物的专属胜利！");
      this.expected = {
        kind: "action", actionType: "animal_prey", targetId: 3,
        wrongTip: "请先点击「捕食」，再点击高亮的节肢动物卡牌",
        onMatch: () => {
          const me = this.game.players[1];
          const prey = this.game.players[3];
          prey.hp = 0; prey.alive = false; prey.deathRound = 8;
          me.hp = 5;
          this._addLog("你(鸟类) 捕食 AI-食草1(节肢动物)，对方血量 -1 → 0 灭绝！自身 +1 → 5", "damage");
          this._addLog("🎉 场上仅剩 1 名食肉动物 + 存活植物，触发食肉动物专属胜利，你与存活植物共同获胜！", "round");
          this._emitAction(1, 3, "attack", "sword", "捕食最后食草 → 食肉与植物共赢！", null, "predation");
          this._pushState(false);
          Sound.play("win");
          this._later(() => {
            this._showModal({
              kicker: "胜利结算 3/4 食肉动物专属胜利",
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
      this._updateBar("残局 4/4 寄生虫胜利");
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
      this._addLog("=== 板块一 残局 4/4：寄生虫（寄生虫专属胜利）===", "round");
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
      this._showStepHint("寄生虫残局点击「捕食宿主」，再点击西谷高亮的中间宿主「软体动物（1血）」，让场上只剩你与终宿主！");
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
          this._addLog("🎉 场上仅剩唯一寄生虫及其终宿主、中间宿主全灭，达成寄生虫专属胜利！", "round");
          this._emitAction(0, 3, "attack", "parasite", "吞噬中间宿主 → 寄生虫专属胜利！", null, "parasite_feed");
          this._pushState(false);
          Sound.play("win");
          this._later(() => {
            this._showModal({
              kicker: "胜利结算 4/4 寄生虫专属胜利（板块一完成！）",
              title: "恭喜达成「寄生虫专属胜利」，四阵营结算全部掌握！",
              body: "场上只剩唯一寄生虫与它的终宿主，且中间宿主全部死亡时，寄生虫独自获胜！",
              bullets: [
                "寄生虫专属胜利：场上仅剩 1 名寄生虫 + 其终宿主且无存活中间宿主时直接获胜（双寄生虫时不触发；若全部宿主灭绝则寄生虫立刻出局）。",
                "补充（最高优先级）：若任意两名角色缔结「专性互利共生」，则同生共死，场上仅剩该对或其中一方达胜时双方共同胜利。",
                "下一步将进入板块二：技能教学，让你在无地质干扰的面对面对战中逐一上手核心技能！"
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
        kicker: "板块二 技能实战教学",
        title: "1v1 面对面演练：亲手掌握四大阵营核心技能",
        body: "接下来的 4 场教学对局关闭了所有地质年代、瘟疫和地质事件，只有你与固定模式 AI 的操作会影响局面。请跟随高亮引导依次点击，点完所有教学技能后正好获得胜利！",
        bullets: [
          "第 1 局（植物）：学习种间竞争、根系扩张、光合作用与竞争释放。",
          "第 2 局（寄生虫）：学习开局繁殖、宿主转换与捕食宿主。",
          "第 3 局（食草动物）：学习绝地反击、育幼寄生、防御、心理战、自我清洁与迁徙。",
          "第 4 局（食肉动物）：学习潜行伏击与捕食，并揭开一个神秘伏笔！"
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
      this._addLog("=== 板块二 第 1/4 局：植物技能教学（无地质环境）===", "round");
      this._addLog("教学设定：你已满足连续 2 回合 ≥ 3 血，根系扩张已解锁！", "info");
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
      this._updateBar("第 1/4 局 植物技能");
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
              kicker: "技能解析 种间竞争",
              title: "掷骰胜出！你仅损失 0.5 血，对手重创 -1.5 血",
              body: "种间竞争只能对同阵营角色发动（植物打植物、食草打食草、食肉打食肉）。双方掷骰：平局各 -1；点数大者 -0.5，点数小者 -1.5。",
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
          this._addLog("🌱 你(蕨类植物) 发动根系扩张，自身 +1 → 4.5，陪练AI(裸子植物) -1 → 0.5！", "heal");
          this._emitAction(0, 1, "heal", "sprout", "根系扩张：自身+1 / 对方-1", null, "root_expansion");
          this._pushState(false);
          this._later(() => {
            this._showModal({
              kicker: "技能解析 根系扩张",
              title: "此消彼长！你回复 +1 血，对手仅剩 0.5 血",
              body: "根系扩张是植物特有主动技：连续 2 回合血量 ≥ 3 即可解锁，指定另一植物 -1 血、自己 +1 血（冷却 1 回合）。",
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
          { type: "end_turn", label: "结束本回合", tip: "结束主动操作，回合末自动发动光合作用血量 +1。", color: "dark", needsTarget: false, enabled: true }
        ]
      };
      this._pushState(false);
      this._showStepHint("步骤 3/3：点击「结束本回合」，触发被动光合作用并观察对手反扑！");
      this.expected = {
        kind: "action", actionType: "end_turn",
        wrongTip: "请点击高亮的「结束本回合」",
        onMatch: () => {
          const me = this.game.players[0];
          const ai = this.game.players[1];
          me.hp = 5.5;
          this._addLog("☀️ 回合末触发光合作用，你(蕨类植物) 血量 +1 → 5.5", "heal");
          this._emitAction(0, 0, "heal", "leaf", "光合作用 +1", null, "photosynthesis");
          this._pushState(false);

          this._later(() => {
            // AI 反扑发动种间竞争，结果自灭并触发竞争释放
            this.game.activePid = 1;
            me.hp = 5.0;
            ai.hp = 0; ai.alive = false; ai.deathRound = 1;
            this._addLog("🎲 陪练AI(裸子植物) 孤注一掷发动种间竞争：你 5 点 vs 对方 2 点！你 -0.5 → 5.0，对方 -1.5 → 0 灭绝！", "death");
            this._emitAction(1, 0, "compete", "dice", "AI 种间竞争失利：5 vs 2 → 灭绝！", { actor: 2, target: 5 }, "compete");
            this._pushState(false);
            this._later(() => {
              me.hp = 6.0;
              this._addLog("🌿 触发竞争释放：因你曾与灭绝的同阵营物种竞争，血量额外 +2 → 6（满血上限）！", "heal");
              this._emitAction(0, 0, "heal", "sprout", "竞争释放 +2 → 胜利！", null, "competitive_release");
              this._pushState(false);
              Sound.play("win");
              this._later(() => {
                this._showModal({
                  kicker: "第 1/4 局胜利 植物技能与竞争释放",
                  title: "对手灭绝，触发「竞争释放」并赢得胜利！",
                  body: "你不仅体验了种间竞争根系扩张光合作用，还在对手灭绝瞬间触发了重要的被动机制——竞争释放！",
                  bullets: [
                    "竞争释放（被动）：同阵营有角色灭绝时，其他存活同阵营自动 +1 血；若曾与其进行过种间竞争，则改为 +2 血！",
                    "植物还拥有释放毒素食肉者寄生特化迁徙与互利共生等丰富策略，实战中悬停按钮即可随时查看。"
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
      this._updateBar("第 2/4 局 寄生虫技能");
      const players = [
        makePlayer({ pid: 0, name: "你", isSelf: true, species: "寄生虫", role: "寄生虫", hp: 3, attributes: ["耐热", "喜干"], finalHostId: 1, intermediateHostIds: [] }),
        makePlayer({ pid: 1, name: "陪练宿主A", species: "环节动物", role: "食草动物", hp: 1 }),
        makePlayer({ pid: 2, name: "陪练宿主B", species: "节肢动物", role: "食草动物", hp: 4 })
      ];
      this.game = makeBaseGame({
        roundNum: 1, activePid: 0, viewerPid: 0,
        plantProsperityDisabled: true, players
      });
      this._addLog("=== 板块二 第 2/4 局：寄生虫技能教学（无地质环境）===", "round");
      this._addLog("寄生虫需要依托宿主生存，当前陪练宿主A(环节动物) 是你的初始终宿主。", "info");
      this.game.myPrompt = {
        id: this.promptSeq++, pid: 0, kind: "opening",
        title: "开局选项：是否执行繁殖？",
        options: [
          { value: "reproduce", label: "繁殖", color: "emerald", tip: "放弃本回合其他操作，下回合开始时血量 +2（冷却 2 回合）。" },
          { value: "skip", label: "跳过，进入常规行动", color: "default", tip: "进入常规主动操作阶段。" }
        ]
      };
      this._pushState(true);
      this._showStepHint("步骤 1/3：每回合开始会先弹出繁殖/迁徙开局选项。先点击高亮的「繁殖」体验蓄力回血！");
      this.expected = {
        kind: "opening", value: "reproduce",
        wrongTip: "请点击高亮的「繁殖」按钮",
        onMatch: () => {
          this._addLog("🥚 你(寄生虫) 选择繁殖，放弃本回合其余操作，下回合将回复 +2 血！", "heal");
          this._emitAction(0, 0, "heal", "egg", "选择繁殖（下回合+2血）", null, "reproduce");
          this._pushState(false);
          this._later(() => {
            this._showModal({
              kicker: "技能解析 开局选项繁殖",
              title: "繁殖生效！但要留意寄生虫的饥饿机制",
              body: "除植物外所有角色都可在回合最开始选择繁殖（下回合 +2 血，直接结束本回合，冷却 2 回合）。",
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
          this._addLog("🦠 你(寄生虫) 发动宿主转换：节肢动物成为新终宿主，原终宿主环节动物转为中间宿主！", "skill");
          this._emitAction(0, 2, "special", "parasite", "宿主转换 → 节肢动物成为终宿主", null, "host_switch");
          this._pushState(false);
          this._later(() => {
            this._showModal({
              kicker: "技能解析 宿主转换",
              title: "转换成功！现在你同时拥有终宿主与中间宿主",
              body: "宿主转换每 3 回合可使用一次，能帮你把健康的新目标绑定为终宿主，并将原终宿主降级为中间宿主（捕食中间宿主伤害更高，达 -1 血）。",
              bio: "终宿主是寄生虫得以长久寄生与获胜的依傍，绝不能轻易让终宿主灭绝；而利用宿主转换淘汰残血中间宿主，正是寄生虫的致胜之道！",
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
          this._addLog("🎉 场上仅剩你与终宿主且中间宿主全灭，触发寄生虫专属胜利！", "round");
          this._emitAction(0, 1, "attack", "parasite", "捕食中间宿主 → 寄生虫胜利！", null, "parasite_feed");
          this._pushState(false);
          Sound.play("win");
          this._later(() => {
            this._showModal({
              kicker: "第 2/4 局胜利 寄生虫技能掌握",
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
      this._updateBar("第 3/4 局 食草动物技能");
      const players = [
        makePlayer({ pid: 0, name: "陪练AI", species: "鸟类", role: "食肉动物", hp: 3 }),
        makePlayer({ pid: 1, name: "你", isSelf: true, species: "节肢动物", role: "食草动物", hp: 4, attributes: ["喜湿", "r策略"] })
      ];
      this.game = makeBaseGame({
        roundNum: 1, activePid: 0, viewerPid: 1,
        plantProsperityDisabled: true, players
      });
      this._addLog("=== 板块二 第 3/4 局：食草动物技能教学（无地质环境）===", "round");
      this._addLog("食肉动物顺位靠前！陪练AI(鸟类) 对你发动了捕食！", "warn");
      this.game.myPrompt = {
        id: this.promptSeq++, pid: 1, kind: "modal",
        title: "遭到食肉动物捕食！请选择应对方式",
        desc: "陪练AI(鸟类 食肉) 正在捕食你！食草动物可选择防御或放弃防御发动绝地反击。",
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
          this._addLog("⚡ 你发动绝地反击：自身 -2 → 2 血，陪练AI(鸟类) 未能回血，并解锁针对它的心理战（下回合可用）！", "skill");
          this._emitAction(1, 0, "attack", "sword", "绝地反击！解锁心理战", null, "desperate_counter");
          this._pushState(false);
          this._later(() => {
            this._showModal({
              kicker: "技能解析 绝地反击",
              title: "以伤换权！阻止对方回血并解锁心理战",
              body: "食草动物被捕食时，防御与绝地反击二选一。发动绝地反击虽然自己承受 -2 血，但能让捕食者无法回血，并从下回合起解锁针对该食肉动物的心理战。",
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
          this._addLog("🥚 你对陪练AI(鸟类) 发动育幼寄生：若第 2 回合你未受伤，将在第 3 回合开始时自身 +2、对方 -1！", "skill");
          this._emitAction(1, 0, "special", "parasite", "埋下育幼寄生（2回合后生效）", null, "brood_parasitism");
          this._pushState(false);
          this._later(() => {
            this._showModal({
              kicker: "技能解析 育幼寄生",
              title: "已埋下育幼寄生！只要下回合不受伤就能大赚",
              body: "育幼寄生可在任意动物之间发动：只要你在下一回合未受到任何伤害（成功防御免伤也算未受伤），2 回合后就会自动生效：自身 +2 血、目标 -1 血。",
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
      this._addLog("陪练AI(鸟类) 再次对你发动捕食！", "warn");
      this.game.myPrompt = {
        id: this.promptSeq++, pid: 1, kind: "modal",
        title: "遭到捕食！这次请选择防御",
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
              kicker: "技能解析 防御",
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
          this._addLog("🧠 你对陪练AI(鸟类) 发动心理战，第 3 回合它无法再捕食你！", "skill");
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
            this._addLog("🐣 育幼寄生生效！你血量 +2 → 4，陪练AI(鸟类) -1 → 2！", "heal");
            this._addLog("🧠 陪练AI(鸟类) 受心理战影响本回合无法捕食，连续 2 回合未觅食触发饥饿 -1 → 1 血！", "damage");
            this._emitAction(1, 0, "heal", "parasite", "育幼寄生生效(+2/-1) + 对方饥饿-1", null, "brood_parasitism");
            this._pushState(false);
            this._later(() => {
              this._showModal({
                kicker: "技能联动 心理战 + 育幼寄生 + 饥饿机制",
                title: "连招大成！对手被心理战封锁，饥饿掉至 1 血！",
                body: "你的育幼寄生回复 +2 并打掉对手 1 血，紧接着心理战让对手连续 2 回合无法捕食，触发饥饿再扣 1 血（剩 1 血）！另外，所有动物还拥有自我清洁（下回合防寄生虫捕食）。",
                btnText: "最后一步：体验开局迁徙并获胜",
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
        title: "开局选项：体验迁徙",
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
          this._addLog("🌊 你发动迁徙，获得 3 回合防寄生护盾！", "heal");
          this._emitAction(1, 1, "buff", "shield", "迁徙护盾（3回合防新寄生）", null, "migrate");
          this._pushState(false);
          this._later(() => {
            // 第 4 回合：AI 鸟类再次捕食失败，直接饥饿至 0 灭绝
            this.game.roundNum = 4;
            this.game.activePid = 0;
            ai.hp = 0; ai.alive = false; ai.deathRound = 4;
            this._addLog("=== 第 4 回合开始 ===", "round");
            this._addLog("陪练AI(鸟类) 饥肠辘辘扑空，连续未成功捕食再次触发饥饿 -1 → 0 灭绝！", "death");
            this._addLog("🎉 你依靠防御与策略拖垮掠食者，获得通用胜利！", "round");
            this._emitAction(0, 0, "attack", "cross", "掠食者饥饿灭绝 → 食草动物胜利！", null, "death");
            this._pushState(false);
            Sound.play("win");
            this._later(() => {
              this._showModal({
                kicker: "第 3/4 局胜利 食草动物技能掌握",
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
      this._updateBar("第 4/4 局 食肉动物技能");
      const players = [
        makePlayer({ pid: 0, name: "你", isSelf: true, species: "哺乳类", role: "食肉动物", hp: 4, attributes: ["耐寒", "K策略"] }),
        makePlayer({ pid: 1, name: "陪练AI", species: "两栖类", role: "食草动物", hp: 5 })
      ];
      this.game = makeBaseGame({
        roundNum: 1, activePid: 0, viewerPid: 0,
        plantProsperityDisabled: true, players
      });
      this._addLog("=== 板块二 第 4/4 局：食肉动物技能教学（无地质环境）===", "round");
      this._addLog("本局你扮演哺乳类 食肉，面对 5 血的两栖类 食草。", "info");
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
          this._addLog("🥷 你暗中对陪练AI(两栖类) 发动了潜行伏击（仅自己可见），下回合捕食将造成致命一击！", "skill");
          this._emitAction(0, 1, "special", "ambush", "潜行伏击已暗中锁定目标", null, "stealth_ambush");
          this._pushState(false);
          this._later(() => {
            this._showModal({
              kicker: "技能解析 潜行伏击",
              title: "暗中锁定成功！下回合将打出破防重击",
              body: "潜行伏击放弃本回合捕食，换取下回合对目标的强力偷袭：固定造成 -3 血、自身 +2 血，并且完全无视对方的防御、绝地反击、鸟类飞行、环节闪避与软体动物贝壳（仅会被心理战打断）。",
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
          this._addLog("🥷 潜行伏击爆发！你对陪练AI(两栖类) 造成 3 点破防伤害（5 → 2），自身回复 +2 → 6！", "damage");
          this._emitAction(0, 1, "attack", "ambush", "潜行伏击爆发！-3血 / 自身+2", null, "stealth_ambush");
          this._pushState(false);
          this._later(() => {
            this._showModal({
              kicker: "效果解析 伏击爆发",
              title: "重创对手！现在对手只剩 2 血，进入下回合收尾",
              body: "潜行伏击直接打掉对手 3 点血量且让你回到满血 6 点。下回合伏击处于冷却中，我们用一次普通捕食试试看会发生什么！",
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
          this._addLog("🐺 你(哺乳类) 普通捕食陪练AI(两栖类 脊椎动物)，触发哺乳类天赋伤害 +1，共造成 -2 血 → 0 灭绝！", "damage");
          this._addLog("🎉 你击败了对手，完成全部技能教学！", "round");
          this._emitAction(0, 1, "attack", "sword", "哺乳类捕食脊椎动物：-2 血！", null, "predation");
          this._pushState(false);
          Sound.play("win");
          this._later(() => {
            this._showModal({
              kicker: "悬念伏笔 板块二完成！",
              title: "等等！刚才普通捕食为什么直接扣了对手 2 点血？",
              body: "此前几次普通捕食操作都是令对方 -1 血，但刚才你扮演的哺乳类并没有使用潜行伏击，却通过普通捕食直接让两栖类（脊椎动物）掉了 2 血并瞬间灭绝！\n\n为什么哺乳类捕食脊椎动物会导致伤害 +1？这就涉及到各个物种特有的天赋与开局随机分配的属性了！",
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
      this._updateBar("典型天赋实操 1/4 两栖与哺乳");
      const players = [
        makePlayer({ pid: 0, name: "你", isSelf: true, species: "两栖类", role: "食肉动物", hp: 4, attributes: ["食肉", "喜湿"] }),
        makePlayer({ pid: 1, name: "陪练AI", species: "节肢动物", role: "食草动物", hp: 2 })
      ];
      this.game = makeBaseGame({
        roundNum: 1, activePid: 0, viewerPid: 0,
        plantProsperityDisabled: true, players
      });
      this._addLog("=== 板块三 物种天赋与属性：演练 1/4（两栖类 & 哺乳类）===", "round");
      this._pushState(true);
      this._showModal({
        kicker: "板块三 物种天赋与属性",
        title: "每个物种都有源自真实生物学的独特天赋！",
        body: "《竞生岛》共有 12 种生物，你无需死记硬背——随时将鼠标悬停在任意物种卡牌或技能按钮上（手机端点击卡牌/长按技能），就能立刻查看完整天赋与规则！\n\n先揭晓刚才的伏笔：哺乳类捕食脊椎动物伤害 +1，而两栖类捕食无脊椎动物伤害 +1。现在你扮演两栖类，亲自试试捕食 2 血的无脊椎动物（节肢动物）！",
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
              this._addLog("🐸 你(两栖类) 触发天赋捕食无脊椎伤害+1，对节肢动物造成 -2 血直接淘汰！", "damage");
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
      this._updateBar("典型天赋实操 2/4 爬行类羊膜卵");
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
              kicker: "天赋解析 爬行类【羊膜卵】",
              title: "瞬间回血 +3！爬行类的保命王牌",
              body: "只要爬行类血量降到 ≤ 2（无论是否在自己回合内），都会弹出孵化羊膜卵选项，一次性回复 +3 血（整局限 1 次）。",
              bio: "爬行类是地球上最早的羊膜动物，羊膜卵自带羊水与坚韧保护壳，彻底摆脱了繁殖对水环境的限制，因此在演化史上实现了真正的陆地征服。",
              btnText: "下一个天赋：软体动物贝壳",
              onConfirm: () => this._m3MolluskDemo()
            });
          }, 850);
        }
      };
      this.syncHighlights();
    },

    _m3MolluskDemo() {
      this._updateBar("典型天赋实操 3/4 软体动物贝壳");
      const players = [
        makePlayer({ pid: 0, name: "陪练AI", species: "鸟类", role: "食肉动物", hp: 4 }),
        makePlayer({ pid: 1, name: "你", isSelf: true, species: "软体动物", role: "食草动物", hp: 4, attributes: ["喜湿", "r策略"], hasShell: true })
      ];
      this.game = makeBaseGame({
        roundNum: 2, activePid: 0, viewerPid: 1,
        plantProsperityDisabled: true, players
      });
      this._addLog("=== 天赋演练 3/4：软体动物贝壳===", "round");
      this._addLog("上一回合你未受到任何伤害，软体动物自动制造了贝壳护盾（卡牌上可见“贝壳”徽章）。", "info");
      this._pushState(true);
      this._showModal({
        kicker: "天赋演练 3/4 软体动物贝壳",
        title: "先看看你卡牌上的「贝壳」状态徽章！",
        body: "软体动物只要本回合未受到任何伤害，回合末就会自动造出一枚贝壳，在下回合免费抵御任意一次伤害（包括捕食、地质灾害或瘟疫！仅潜行伏击可绕过，且贝壳会保留）。\n\n点击下方按钮，看陪练 AI 攻击你的贝壳会发生什么！",
        bio: "软体动物（如贝类、鹦鹉螺）的外套膜能分泌碳酸钙形成坚硬贝壳，是寒武纪以来最经典的防御演化策略之一。",
        btnText: "让陪练 AI 发动捕食测试贝壳",
        onConfirm: () => {
          const me = this.game.players[1];
          me.hasShell = false;
          this._addLog("🐚 陪练AI(鸟类) 发动捕食，你的软体动物触发贝壳完全抵御了本次伤害！（0 伤害）", "heal");
          this._emitAction(1, 1, "buff", "shield", "贝壳抵御伤害！（0 伤）", null, "shell_block");
          this._pushState(false);
          this._later(() => {
            this._showModal({
              kicker: "效果验证 贝壳挡伤成功",
              title: "毫发无伤！贝壳帮你挡下了完整一次攻击",
              body: "只要下一回合你再次保持不受伤，软体动物又会重新造出新贝壳。接下来看看植物界最极端的两位代表：被子植物与苔藓！",
              btnText: "进入天赋演练 4/4：被子植物 vs 苔藓",
              onConfirm: () => this._m3AngioMossDemo()
            });
          }, 900);
        }
      });
    },

    _m3AngioMossDemo() {
      this._updateBar("典型天赋实操 4/4 被子植物与苔藓");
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
      this._showStepHint("点击「种间竞争」→ 选中「苔藓（3血）」，检验被子植物种间竞争伤害翻倍的威力！");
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
              kicker: "天赋解析 被子植物 & 苔藓",
              title: "一击 -3 血！被子植物的竞争统治力",
              body: "被子植物种间竞争伤害翻倍且被捕食 25% 免伤，但代价是瘟疫伤害翻倍；而苔藓在有其他植物竞争时每回合自动 -0.5 血，却能免疫除西伯利亚火山外几乎所有地质灾害！",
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
        kicker: "基础三 开局随机属性（共 4 组互斥对）",
        title: "所有角色开局均随机获得 2 项独立隐藏属性",
        body: "每局开始时，包括食肉/食草动物在内的全部 9 名角色，都会从以下 4 组互斥属性对中随机抽选 2 组各得 1 项（「食草/食肉」是阵营身份，不再占用属性位）。这些属性开局仅自己可见，会在对应地质事件中决定你的命运：",
        attrTable: [
          { pair: "1. 耐热 vs 耐寒", desc: "关联休伦冰河期与古新世始新世极热事件的免疫或加重伤害。" },
          { pair: "2. 喜湿 vs 喜干", desc: "关联卡尼期洪积事件与石炭纪雨林崩溃事件的免疫或加重伤害。" },
          { pair: "3. 适应高氧 vs 适应低氧", desc: "关联大氧化事件与泥盆纪海洋富营养化事件的伤害判定。" },
          { pair: "4. r策略 vs K策略", desc: "关联早三叠世生物复苏事件（r策略 +1.5，无此组 +0.5）与大奥陶纪生物辐射事件（K策略 +1.5，无此组 +0.5）。" }
        ],
        bio: "生态学核心概念r/K选择理论：r策略生物（如蒲公英、蝗虫、鼠类）繁殖极快、世代短，擅长在大灭绝后的空旷环境中迅速扩张；K策略生物（如大象、鲸、大型乔木）繁殖慢但竞争力强、寿命长，擅长在稳定饱和的生态系统中占据优势生态位。",
        btnText: "进入基础四：地质年代、事件与瘟疫",
        onConfirm: () => this.runModule(3)
      });
    },

    // ========================================================================
    // 板块四：地质年代、地质事件与瘟疫 → 引导点击《规则速查》结束教程
    // ========================================================================
    _startModule4() {
      this._updateBar("环境演化 1/4 地质年代");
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
      this._addLog("本局你扮演苔藓（隐藏属性：耐寒、喜干），同场展示 AI 哺乳类（耐寒）与 AI 蕨类植物（耐热）。", "info");
      this._pushState(true);
      this._showModal({
        kicker: "板块四 地质年代、事件与瘟疫",
        title: "见证大自然的伟力：属性与天赋如何决定生死",
        body: "本局你扮演苔藓，携带属性「耐寒 + 喜干」。为了方便观察，我们暂时公开了同场 AI 的属性。下面你将依次亲身经历：地质年代、冰河期、西伯利亚火山大爆发与随机瘟疫！",
        btnText: "第 1 幕：刷新地质年代「白垩纪」",
        onConfirm: () => this._m4EraStep()
      });
    },

    _m4EraStep() {
      this.game.currentEra = "白垩纪";
      this.game.currentEraBuffs = ["哺乳类"];
      this.game.players[0].hp = 5;
      this._addLog("⏳ 地质年代刷新：白垩纪！受惠物种哺乳类血量 +1 → 5！", "env");
      this._emitBanner("era", "白垩纪降临", "该地质年代的繁盛物种获得演化红利", "受惠(+1)：哺乳类", { eraName: "白垩纪" });
      this._pushState(false);
      this._later(() => {
        this._showModal({
          kicker: "环境解析 1/4 地质年代",
          title: "白垩纪降临，哺乳类获得 +1 血增益！",
          body: "每回合开始都会刷新九大地质年代之一（如奥陶纪、泥盆纪、侏罗纪、白垩纪等），对应在历史上繁盛的物种会自动获得 +1 血增益（注意：地质年代与地质事件可以同时叠加生效）。",
          btnText: "第 2 幕：触发「休伦冰河期」（属性判定）",
          onConfirm: () => this._m4IceAgeStep()
        });
      }, 1700);
    },

    _m4IceAgeStep() {
      this._updateBar("环境演化 2/4 属性与冰河期");
      this.game.roundNum = 2;
      this.game.currentEvent = "休伦冰河期";
      this.game.currentEventDesc = TUT_EVENT_DESC["休伦冰河期"];
      // 你（苔藓 耐寒）免疫；哺乳类（耐寒）免疫；蕨类（耐热）重创 -1.5 → 2.5
      this.game.players[2].hp = 2.5;
      this._addLog("❄️ 地质事件触发：休伦冰河期！你(耐寒)与哺乳类(耐寒)免疫；蕨类植物(耐热) 受到 -1.5 血重创 → 2.5！", "damage");
      this._emitBanner("event", "休伦冰河期", "全球急剧降温冰封，耐寒者免疫，无耐寒 -1，耐热者反受 -1.5 重创", "耐寒免疫 耐热 -1.5", { eventName: "休伦冰河期" });
      this._pushState(false);
      this._later(() => {
        this._showModal({
          kicker: "环境解析 2/4 开局属性 × 地质事件",
          title: "耐寒让你毫发无伤，耐热的蕨类却惨遭 -1.5 血！",
          body: "这就是开局随机属性的核心作用：面对休伦冰河期，拥有「耐寒」属性直接免疫，无耐寒者 -1 血，而拥有相反属性「耐热」者会受到更严重的 -1.5 血惩罚！同理，喜湿/喜干对应卡尼期洪积，高氧/低氧对应大氧化与富营养化事件。",
          bio: "约 24 亿年前的休伦冰河期是地球历史上最漫长的冰期之一，低温筛选淘汰了大量不耐寒的原始生物。",
          btnText: "第 3 幕：触发「西伯利亚火山大爆发」",
          onConfirm: () => this._m4VolcanoStep()
        });
      }, 1700);
    },

    _m4VolcanoStep() {
      this._updateBar("环境演化 3/4 苔藓与西伯利亚火山");
      this.game.roundNum = 3;
      this.game.currentEvent = "西伯利亚火山大爆发";
      this.game.currentEventDesc = TUT_EVENT_DESC["西伯利亚火山大爆发"];
      // 哺乳类(食肉) -1 → 4；苔藓 4 → ceil(4*0.25)=1；蕨类不受火山影响
      this.game.players[0].hp = 4;
      this.game.players[1].hp = 1;
      this._addLog("🌋 地质事件触发：西伯利亚火山大爆发！食肉动物(哺乳类) -1 → 4；你的苔藓血量骤降至 25% 向上取整（4 → 1）！", "damage");
      this._emitBanner("event", "西伯利亚火山大爆发", "海量二氧化硫与火山灰遮蔽天日！食肉动物 -1，苔藓血量骤降至 25%（向上取整）", "食肉 -1 苔藓 4→1", { eventName: "西伯利亚火山大爆发" });
      this._pushState(false);
      this._later(() => {
        this._showModal({
          kicker: "环境解析 3/4 物种天赋 × 地质灾变",
          title: "惊险！免疫几乎所有灾害的苔藓，唯独在火山中瞬间残血！",
          body: "你的苔藓血量直接从 4 血暴跌至 1 血（4 × 25% 向上取整 = 1），同时所有食肉动物也会 -1 血。",
          bio: "苔藓虽然生命力顽强、可以抵御几乎所有自然灾害，但却因缺乏角质层保护而对二氧化硫极度敏感，因此在“西伯利亚火山大爆发”的酸雨与硫化物毒雾中会遭到毁灭性冲击。",
          btnText: "第 4 幕：触发每 3 回合的「随机瘟疫」",
          onConfirm: () => this._m4PlagueStep()
        });
      }, 1800);
    },

    _m4PlagueStep() {
      this._updateBar("环境演化 4/4 随机瘟疫");
      // 先模拟苔藓回血至 2，再吃植物瘟疫 -1 剩 1，展示蕨类免疫植物瘟疫
      this.game.players[1].hp = 2;
      this._pushState(false);
      this._later(() => {
        this.game.currentPlague = "植物";
        this.game.players[1].hp = 1;
        this._addLog("☣️ 第 3 回合随机瘟疫爆发：植物瘟疫！你(苔藓) 血量 -1 → 1；AI-蕨类因天赋免疫植物瘟疫毫发无伤！", "damage");
        this._emitBanner("plague", "植物瘟疫爆发", "每 3 回合随机席卷一个生物大类（植物/无脊椎/脊椎/寄生虫）", "受感染群体 -1（蕨类免疫）", {
          plagueDamages: [{ pid: 1, delta: 1 }]
        });
        this._pushState(false);
        this._later(() => {
          this._showModal({
            kicker: "基础教程完成！",
            title: "恭喜完成基础教程！你已经可以开局对战了",
            body: "你已经掌握了四大胜利条件、基础技能、物种天赋、4 组随机属性（含 r/K 策略）与地质灾变。接下来推荐体验进阶教程（3 关，与基础篇零重叠）：掌握习得防线、互利共生与连续多回合 9 人残局实战！",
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
      this._updateBar("进阶一 1/3 释放毒素与食肉者");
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
        kicker: "进阶一 1/3 植物习得防线（释放毒素 & 食肉者）",
        title: "植物并非只能挨打：以毒攻毒，甚至反客为主！",
        body: "基础篇已学过核心主动技，进阶篇专攻高阶习得技能与阵营蜕变。现在陪练AI(爬行类)正要捕食你，且此前已对你造成过 1 点伤害——此时你可以主动承受 2 伤来发动释放毒素，同时顺势满足「累计受同动物 ≥3 伤」解锁食肉者！",
        bio: "自然界中，许多植物会合成次生代谢毒素抵御啃食；而捕蝇草、猪笼草等食虫植物更演化出捕食动物的能力。",
        btnText: "接受捕食，触发释放毒素抉择",
        onConfirm: () => {
          this.game.myPrompt = {
            id: this.promptSeq++, pid: 1, kind: "modal",
            title: "遭到陪练AI(爬行类) 捕食！",
            desc: "当前血量：4。是否发动释放毒素？（本次承受 2 点伤害，习得针对「爬行类」的毒素，后续再被其捕食可反伤并禁捕 1 次；同时累计伤害达 3 点将解锁食肉者！）",
            options: [
              { label: "🧪 发动释放毒素（受 2 伤并习得）", value: "toxin", primary: true },
              { label: "常规承受 -1 血（教学请选释放毒素）", value: "none" }
            ]
          };
          this._pushState(false);
          this._showStepHint("在弹窗中选择「发动释放毒素」，同时习得毒素并解锁食肉者！");
          this.expected = {
            kind: "modal", value: "toxin",
            wrongTip: "本步请点击「发动释放毒素」体验习得反制",
            onMatch: () => {
              this.game.players[1].hp = 2;
              this.game.players[1].learnedToxins = ["爬行类"];
              this.game.players[0].hp = 4;
              this.game.roundNum = 3;
              this.game.activePid = 1;
              this._addLog("🧪 你发动释放毒素（4→2），习得针对爬行类的毒素，并累计受其伤害 ≥3 解锁食肉者！", "skill");
              this._emitAction(1, 0, "special", "toxin", "习得毒素并解锁食肉者", null, "toxin");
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
                  this._addLog("🪴 你发动食肉者捕食反咬爬行类！目标 -1 → 3，自身 +1 → 3（当回合暂停光合）！", "skill");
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
      this._updateBar("进阶一 2/3 抗寄生防线与寄生特化");
      const players = [
        makePlayer({ pid: 0, name: "AI-寄生虫", species: "寄生虫", role: "寄生虫", hp: 2, finalHostId: 1 }),
        makePlayer({ pid: 1, name: "你", isSelf: true, species: "哺乳类", role: "食草动物", hp: 3, attributes: ["耐寒", "K策略"], learnedImmuneCount: 1 })
      ];
      this.game = makeBaseGame({
        roundNum: 4, activePid: 1, viewerPid: 1,
        plantProsperityDisabled: true, players
      });
      this._addLog("面对寄生虫骚扰，你可以通过自我清洁卡死对方回血节奏，并依靠免疫防御将其彻底驱逐！", "info");
      this.game.myPrompt = {
        id: this.promptSeq++, pid: 1, kind: "action",
        title: "你的回合：哺乳类（对抗寄生虫）", actionsLeft: 3,
        options: [
          { type: "self_clean", label: "🧼 自我清洁", tip: "动物主动技能：下回合完全免疫寄生虫捕食，常用来让缺血的寄生虫饥饿扣血。", color: "emerald", needsTarget: false, validTargets: [], enabled: true }
        ]
      };
      this._pushState(true);
      this._showStepHint("点击「自我清洁」，观察自己获得清洁护盾，让寄生虫下回合无从下口！");
      this.expected = {
        kind: "action", actionType: "self_clean",
        wrongTip: "请点击「自我清洁」按钮",
        onMatch: () => {
          this.game.players[1].selfCleanImmuneRound = 5;
          this._addLog("🧼 你发动自我清洁！第 5 回合将完全免疫寄生虫捕食！", "heal");
          this._emitAction(1, 1, "buff", "clean", "自我清洁：下回合免寄生", null, "self_clean");
          this._pushState(false);
          this._later(() => {
            this._showModal({
              kicker: "进阶一 3/3 寄生防线与阵营蜕变速览",
              title: "这 4 项容易被忽略的机制，关键时刻能逆转乾坤",
              body: "除了刚演练的释放毒素食肉者自我清洁，实战中还有以下关键寄生交互：",
              bullets: [
                "免疫防御（动物被动）：被同一寄生虫累计造成 ≥2 伤后习得；此后每次被其捕食后有 50% 概率将其彻底清除。若该寄生虫仍存活，之后仍可再次指定你为宿主。",
                "天然驱虫剂（植物被动）：被寄生虫捕食后 25% 习得；此后被吸时自己仅 -0.5，寄生虫不加血反而 -0.5。",
                "寄生特化（植物主动）：第 3 回合起，若植物生态繁荣无望，可在主动操作前直接蜕变为寄生虫（如菟丝子），立刻选定宿主（全场限 1 次，繁荣永久失效）。",
                "宿主继任（寄生虫主动）：当终宿主灭绝且仍有存活中间宿主时，下回合必须将一名中间宿主扶正为新终宿主。"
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
      this._updateBar("进阶二 1/2 互利共生结盟");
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
        kicker: "进阶二 1/2 兼性 vs 专性互利共生",
        title: "孤军奋战不如生态结盟：两种共生的收益与风险",
        body: "向任意其他存活物种发起互利共生，对方同意即可建立强力羁绊（食肉+植物是天然强盟友，因为食肉专属胜利本来就带存活植物共赢）：",
        bullets: [
          "兼性互利共生：每回合开始双方各 +0.5 血；一方死亡另一方 -2 血；双方互攻即刻破裂。植物共生期间暂停光合与寄生特化，解除后恢复。",
          "专性互利共生：每回合开始各 +0.5 血，不可互攻也不可主动解除；双方同生共死，且共享胜利判定（场上仅剩双方或任意一方达胜即共赢；若 ≥2 对同时达标须待仅剩唯一一对）。"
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
              this._addLog("🤝 AI-裸子植物同意了你的专性互利共生邀约！下回合起双方每回合各 +0.5 血并共享胜利！", "heal");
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
      this._updateBar("进阶二 2/2 似然竞争");
      const players = [
        makePlayer({ pid: 0, name: "AI-食肉", species: "鸟类", role: "食肉动物", hp: 4, attributes: ["耐热", "K策略"] }),
        makePlayer({ pid: 1, name: "你", isSelf: true, species: "软体动物", role: "食草动物", hp: 2.5, attributes: ["喜湿", "r策略"] }),
        makePlayer({ pid: 2, name: "AI-同行食草", species: "环节动物", role: "食草动物", hp: 4, attributes: ["耐寒", "r策略"] })
      ];
      this.game = makeBaseGame({
        roundNum: 4, activePid: 0, viewerPid: 1,
        plantProsperityDisabled: true, players
      });
      this._addLog("AI-食肉(鸟类) 刚刚成功捕食了你（你的血量降至 2.5），触发了食草/植物专属的似然竞争！", "damage");
      this._pushState(true);
      this._showModal({
        kicker: "进阶二 2/2 似然竞争（祸水东引）",
        title: "被捕食后，还能顺手拉高血量同行下水！",
        body: "当植物或食草动物被成功捕食且仍存活时，会立刻触发似然竞争：你可以免费指定一名当前血量 ≥ 自己的同阵营角色，使其血量 -1！这是压制高血量同行滚雪球的神技。",
        bio: "生态学中“似然竞争”指两种猎物共享同一捕食者：捕食者因捕食一方而种群壮大，间接导致另一方也承受更强的捕食压力。",
        btnText: "触发似然竞争打击高血量同行",
        onConfirm: () => {
          this.game.myPrompt = {
            id: this.promptSeq++, pid: 1, kind: "modal",
            title: "触发似然竞争！",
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
              this._addLog("⚡ 你发动似然竞争！AI-同行食草(环节动物) 血量 -1 → 3！", "skill");
              this._emitAction(1, 2, "compete", "wave", "似然竞争：同行 -1 血", null, "apparent_comp");
              this._pushState(false);
              this._later(() => {
                this._showModal({
                  kicker: "进阶二完成",
                  title: "准备好迎接最终考验了吗？",
                  body: "接下来进入进阶终章——9 人残局多回合协同剧本！讲解窗将停靠在角落不遮挡岛屿，你可以一边随时观察全场 9 名角色的血量与羁绊，一边连续操作 3 个完整回合，与 AI 协同配合逆转夺冠！",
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
      this._updateBar("进阶三 第6回合：结盟与削弱同行");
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
      this._addLog("观察全场：北岸寄生虫唯一宿主是东崖AI-食肉对手(爬行类)；西谷仅剩 1 只AI-独苗食草(两栖类，2血)。", "info");
      this._pushState(true);

      this._showModal({
        docked: true,
        kicker: "进阶三 第 6 回合局势研判（全场无遮挡）",
        title: "先看全场 9 人：切忌直接秒杀独苗食草！",
        body: "你是哺乳类(食肉，4血)，捕食脊椎动物伤害+1，现在一口就能吃死西谷AI-独苗食草(两栖类，2血)。但场上还有AI-食肉对手与AI-寄生虫——若此刻杀光食草，无法直接获胜，反而会触发 3 回合食肉生态崩溃！\n\n破局思路：① 先与南林健康植物AI-蕨类盟友结成兼性共生（保血量、稳住植物共赢线）；② 用种间竞争压低AI-食肉对手血量，伺机一石二鸟带走寄生虫！",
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
          this._addLog("🤝 AI-蕨类盟友看准了食肉+植物共赢前景，欣然同意与你结成兼性互利共生！", "heal");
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
              this._addLog("🌲 AI-裸子植物回合末触发光合作用回血 +1 → 4。", "heal");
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
      this._updateBar("进阶三 第7回合：一石二鸟连锁清场");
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
      this._addLog("🌋 触发西伯利亚火山大爆发：所有食肉动物 -1 血（你 4→3，AI-食肉对手 2→1 进入斩杀线）！", "damage");
      this._emitBanner("event", "西伯利亚火山大爆发", "所有食肉动物 -1 血！兼性共生为你抵消了大半损耗", "你 4→3 对手食肉 2→1", { eventName: "西伯利亚火山大爆发" });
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
            kicker: "进阶三 第 7 回合战机出现（全场无遮挡）",
            title: "绝佳一石二鸟战机！对手仅剩 0.5 血",
            body: "看岛屿东崖和北岸：火山爆发 + 寄生虫吸血，把AI-食肉对手压到了 0.5 血！\n\n此刻只要对它发动种间竞争：无论掷骰输赢，对手至少扣 0.5 血必定灭绝！而且将同时引爆双重连锁：① 同为脊椎动物且曾种间竞争的你触发竞争释放 +2 血；② 北岸AI-寄生虫失去唯一宿主，立刻连带淘汰！",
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
          this._addLog("✨ 触发竞争释放：曾与对手种间竞争的你回复 +2 血 → 4.5！", "heal");
          this._addLog("💀 连锁淘汰：北岸 AI-寄生虫 的全部宿主均已灭绝，立刻出局！", "death");
          this._emitAction(1, 2, "compete", "dice", "击杀对手 + 竞争释放 + 寄生虫出局！", { actor: 5, target: 3 }, "compete");
          this._pushState(false);
          this._later(() => this._adv3Round7EndAndRound8(), 1250);
        }
      };
      this.syncHighlights();
    },

    _adv3Round7EndAndRound8() {
      this._updateBar("进阶三 第8回合：终局收割共赢");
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
          kicker: "进阶三 第 8 回合终局时刻（全场无遮挡）",
          title: "大局已定！一击斩杀独苗食草，与植物盟友共同夺冠",
          body: "现在看看整个生态岛：东崖只剩你 1 名食肉动物，北岸寄生虫已出局，南林 2 株植物非常健康，西谷AI-独苗食草(两栖类)仅剩 2 血。\n\n你的哺乳类天赋对脊椎动物造成 2 点伤害！点击「捕食」并悬停/长按独苗食草，可以看到直接血量模拟「2 → 0 (-2)」，点击确认即刻达成食肉动物专属胜利！",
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
                this._addLog("🏆 哺乳类一击 -2 斩杀最后一只食草动物！你与南林盟友 AI-蕨类、AI-裸子共同达成食肉动物专属胜利！", "heal");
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

  function syncFullscreenButton() {
    const btn = document.getElementById("btn-landscape");
    if (!btn) return;
    const isNativeFs = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
    const isForced = document.body.classList.contains("force-landscape");
    btn.textContent = (isNativeFs || isForced) ? "退出全屏" : "全屏模式";
    updatePortraitHint();
  }

  document.getElementById("btn-landscape").addEventListener("click", toggleLandscapeMode);
  document.addEventListener("fullscreenchange", syncFullscreenButton);
  document.addEventListener("webkitfullscreenchange", syncFullscreenButton);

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

  // 首屏优先加载背景图与 12 物种立绘包，随后再轻量预热首曲 BGM，避免移动端首屏图片与音频争抢并发带宽
  const startBackgroundPreload = () => {
    const artPromise = typeof preloadSpeciesAssets === "function" ? preloadSpeciesAssets() : Promise.resolve();
    const warmBgm = () => {
      if (typeof Sound.preloadBgm === "function") Sound.preloadBgm("river");
    };
    const isMobile = typeof Sound._isMobileLike === "function" && Sound._isMobileLike();
    if (isMobile && artPromise && typeof artPromise.finally === "function") {
      let done = false;
      const once = () => { if (!done) { done = true; warmBgm(); } };
      artPromise.finally(once);
      setTimeout(once, 1200);
    } else {
      setTimeout(warmBgm, 120);
    }
  };
  if (typeof window.requestIdleCallback === "function") {
    window.requestIdleCallback(startBackgroundPreload, { timeout: 250 });
  } else {
    setTimeout(startBackgroundPreload, 60);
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

;
// Auto-generated English presentation catalog for Isle of Selection: Chronicle of Life
(function (global) {
  "use strict";
  global.EnglishPresentation = {
  "words": {
    "竞生岛": "Isle of Selection",
    "竞生岛：生命编年史": "Isle of Selection: Chronicle of Life",
    "收起操作栏": "Hide Actions",
    "展开操作栏": "Actions",
    "全屏模式": "Fullscreen",
    "退出全屏": "Exit FS",
    "日志/聊天": "Log / Chat",
    "生态日志": "Eco Log",
    "音乐: 开": "BGM: On",
    "音乐: 关": "BGM: Off",
    "音效: 开": "SFX: On",
    "音效: 关": "SFX: Off",
    "调音试听": "Audio",
    "单机剧情模式": "SINGLE-PLAYER CAMPAIGN",
    "新手导引": "Tutorial",
    "规则速查": "Field Guide",
    "退出房间": "Leave",
    "生命编年史": "Chronicle of Life",
    "演化日志": "Evo Ledger",
    "输入昵称（例如：达尔文）": "Enter nickname (e.g. Darwin)",
    "加入房间": "Join Room",
    "开始基础教程": "Basic Tutorial",
    "直达进阶教程": "Advanced Tactics",
    "复制邀请链接": "Copy Invite Link",
    "开始演化对局": "Start Evolution Match",
    "AI 补位": "AI Seat",
    "等待服务器同步...": "Syncing with server...",
    "等待中": "Waiting",
    "收起": "Hide",
    "残局投票": "Endgame Vote",
    "轮到你行动": "Your Turn",
    "环境演化中": "Era Shift",
    "等待你响应": "Action Needed",
    "取消选择": "Cancel",
    "等待开局": "Awaiting Start",
    "等待刷新地质事件": "Awaiting Geological Event",
    "食物链完整": "Food Web Intact",
    "生态繁荣：失效": "Prosperity: Off",
    "已灭绝": "Extinct",
    "已撤离": "Withdrawn",
    "北岸 · 寄生虫": "North · Parasite",
    "西岸 · 食肉动物": "West · Carnivores",
    "东岸 · 食草动物": "East · Herbivores",
    "南岸 · 植物": "South · Plants",
    "DLC 扩展": "DLC Expansion",
    "🔒 DLC": "🔒 DLC",
    "暂不解锁": "Maybe Later",
    "寄生虫": "Parasite",
    "食肉动物": "Carnivore",
    "食草动物": "Herbivore",
    "植物": "Plant",
    "无脊椎动物": "Invertebrate",
    "脊椎动物": "Vertebrate",
    "苔藓": "Moss",
    "蕨类植物": "Fern",
    "裸子植物": "Gymnosperm",
    "被子植物": "Angiosperm",
    "软体动物": "Mollusk",
    "环节动物": "Annelid",
    "节肢动物": "Arthropod",
    "两栖类": "Amphibian",
    "爬行类": "Reptile",
    "鸟类": "Bird",
    "哺乳类": "Mammal",
    "耐热": "Heat-Tol.",
    "耐寒": "Cold-Tol.",
    "喜湿": "Wet-Adapt",
    "喜干": "Arid-Adapt",
    "适应高氧": "High-O₂",
    "适应低氧": "Low-O₂",
    "r策略": "r-Strategy",
    "K策略": "K-Strategy",
    "寒武纪": "Cambrian",
    "奥陶纪": "Ordovician",
    "志留纪": "Silurian",
    "泥盆纪": "Devonian",
    "石炭纪": "Carboniferous",
    "二叠纪": "Permian",
    "三叠纪": "Triassic",
    "侏罗纪": "Jurassic",
    "白垩纪": "Cretaceous",
    "紫色地球事件": "Purple Earth",
    "休伦冰河期": "Huronian Ice Age",
    "古新世始新世极热事件": "PETM Thermal Max",
    "寒武纪生命大爆发": "Cambrian Explosion",
    "卡尼期洪积事件": "Carnian Pluvial",
    "石炭纪雨林崩溃事件": "Rainforest Collapse",
    "大氧化事件": "Great Oxidation",
    "泥盆纪海洋富营养化事件": "Devonian Anoxia",
    "西伯利亚火山大爆发": "Siberian Traps",
    "小行星坠落": "Asteroid Impact",
    "白垩纪末大灭绝": "K-Pg Extinction",
    "盘古大陆分裂": "Pangaea Breakup",
    "二叠纪末大灭绝": "Great Dying",
    "埃迪卡拉纪": "Ediacaran Bloom",
    "志留纪生物多样性事件": "Silurian Flora Boom",
    "早三叠世生物复苏事件": "Triassic Recovery",
    "大奥陶纪生物辐射事件": "Ordovician Radiation",
    "脊索": "Notochord",
    "原始脊椎": "Primitive Spine",
    "骨质甲胄": "Bony Armor",
    "侧线": "Lateral Line",
    "初生颌": "Primitive Jaw",
    "颌齿": "Jaw Teeth",
    "粗大前鳍棘": "Fin Spines",
    "骨甲再加固": "Reinforced Armor",
    "厚重颌板": "Heavy Jaw Plate",
    "髓鞘": "Myelin Sheath",
    "成对鼻孔": "Paired Nostrils",
    "电感受器": "Electroreceptors",
    "强化脑叶": "Enlarged Brain Lobes",
    "灵活偶鳍": "Flexible Paired Fins",
    "鱼鳔": "Swim Bladder",
    "三对半规管": "Three Semicircular Canals",
    "颈关节雏形": "Proto-Neck Joint",
    "原始肺": "Primitive Lungs",
    "肌质肉鳍雏形": "Proto-Lobe Fins",
    "内鼻孔雏形": "Proto-Choanae",
    "强化肩带": "Reinforced Shoulder Girdle",
    "全身软骨化": "Cartilaginous Skeleton",
    "宽大尾鳍": "Broad Caudal Fin",
    "楯鳞": "Placoid Scales",
    "多排替换齿": "Multi-Row Replacement Teeth",
    "昆明鱼": "Myllokunmingia fengjiaoa",
    "凤姣昆明鱼": "Myllokunmingia fengjiaoa",
    "奇虾": "Anomalocaris",
    "加拿大奇虾": "Anomalocaris canadensis",
    "全齿虫": "Omnidens amplus",
    "太阳女神螺": "Helcionella",
    "三叶虫": "Trilobite",
    "原始寄生蠕虫": "Parasitic Tubeworm",
    "原始寄生管虫": "Parasitic Tubeworm",
    "寄生管虫": "Parasitic Tubeworm",
    "绿藻": "Green Algae",
    "红藻": "Red Algae",
    "蓝细菌": "Cyanobacteria",
    "钻孔海稚虫": "Boring Spionid",
    "房角石": "Cameroceras",
    "五桨翼鲎": "Pentecopterus decorahensis",
    "正形贝": "Orthis",
    "海百合": "Sea Lily",
    "萨卡班甲鱼": "Sacabambaspis janvieri",
    "浮游微藻": "Planktonic Microalgae",
    "原始苔藓": "Early Moss",
    "角管虫": "Conchicolites",
    "翼肢鲎": "Pterygotus",
    "奇迹秀山鱼": "Xiushanosteus mirabilis",
    "秀山鱼": "Xiushanosteus",
    "五房贝": "Pentamerus",
    "扁螺": "Platyceras",
    "花鳞鱼": "Thelodus",
    "顶囊蕨": "Cooksonia",
    "始石燕": "Eospirifer",
    "王冠虫": "Coronocephalus",
    "修水鱼": "Xiushuiaspis",
    "中华盔甲鱼": "Sinogaleaspis",
    "志留纪翼蛤": "Pterinea",
    "冠海百合": "Crotalocrinites",
    "长吻麒麟鱼": "Qilinyu rostrata",
    "麒麟鱼": "Qilinyu",
    "黔齿鱼": "Qianodus",
    "早期脊索动物": "Early Chordate",
    "早期脊椎动物": "Early Vertebrate",
    "无颌脊椎动物": "Jawless Vertebrate",
    "早期有颌鱼类": "Early Jawed Fish",
    "真核藻类": "Eukaryotic Algae",
    "原核藻类": "Cyanobacteria",
    "海洋微藻（疑源类）": "Marine Microalgae (Acritarchs)",
    "疑源类": "Acritarchs",
    "蠕虫": "Worm",
    "泛节肢动物": "Panarthropod",
    "腕足动物": "Brachiopod",
    "棘皮动物": "Echinoderm",
    "头足类": "Cephalopod",
    "裸蕨类": "Early Vascular Plants",
    "早期维管植物": "Early Vascular Plant",
    "非维管陆生植物": "Nonvascular Land Plant",
    "非维管植物": "Nonvascular Plant",
    "盔甲鱼纲": "Galeaspida",
    "盾皮鱼纲": "Placodermi",
    "颌齿（齿旋）": "Jaw Teeth (Tooth Whorl)",
    "脊椎初生": "First Backbones",
    "寒武纪浅海": "Cambrian Shallows",
    "奥陶纪浅海": "Ordovician Shallows",
    "甲胄与冰潮": "Armor and Ice",
    "志留纪乐园": "Silurian Paradise",
    "红皇后与有颌黎明": "The Red Queen and the Dawn of Jaws",
    "正在进行": "In Progress",
    "已通关": "Cleared",
    "未通关": "Uncleared",
    "未解锁": "Locked",
    "尚未解锁": "Locked",
    "即将推出": "Coming Soon",
    "演化特征": "Evolutionary Traits",
    "进化特征": "Evolutionary Traits",
    "演化史": "History of Life",
    "自然选择": "Natural Selection",
    "赫南特冰期": "Hirnantian Glaciation",
    "奥陶纪末大灭绝": "End-Ordovician Mass Extinction",
    "浊流": "Turbidity Current",
    "海底浊流": "Submarine Turbidity Current",
    "板足鲎": "Sea Scorpion",
    "几丁质重甲": "Chitinous Armor",
    "锯齿巨螯": "Serrated Claws",
    "种间竞争": "Interspecific Competition",
    "竞争释放": "Competitive Release",
    "似然竞争": "Apparent Competition",
    "兼性互利共生": "Facultative Mutualism",
    "专性互利共生": "Obligate Mutualism",
    "互利共生": "Mutualism",
    "自我清洁": "Self-Grooming",
    "寄生": "Parasitism",
    "宿主转换": "Host Switch",
    "中间宿主": "Intermediate Host",
    "终宿主": "Definitive Host",
    "最终宿主": "Definitive Host",
    "潜行伏击": "Ambush",
    "绝地反击": "Last Stand",
    "心理战": "Psychological Warfare",
    "羊膜卵": "Amniotic Egg",
    "捕食": "Predation",
    "繁殖": "Reproduce",
    "防御": "Defend",
    "跳过": "Skip",
    "迁徙": "Migrate",
    "共生": "Symbiosis",
    "反击": "Counterattack",
    "适应性演化": "Adaptive Evolution",
    "瘟疫": "Plague",
    "光合作用": "Photosynthesis",
    "枯萎": "Wither",
    "饥饿": "Starvation",
    "复活": "Revive",
    "弃权": "Abstain",
    "撤离": "Withdraw",
    "认输": "Concede",
    "继续": "Continue",
    "确定": "OK",
    "确认": "Confirm",
    "取消": "Cancel",
    "关闭": "Close",
    "返回": "Back",
    "我知道了": "Got It",
    "明白了": "Got It",
    "下一步": "Next",
    "上一步": "Back",
    "完成": "Done",
    "生命值": "HP",
    "血量": "HP",
    "血": "HP",
    "回合": "Round",
    "隐藏属性": "Hidden Traits",
    "属性": "Traits",
    "天赋": "Talent",
    "棘皮": "Echinoderm",
    "菌藻类": "Algae and Cyanobacteria",
    "菌藻": "Algae",
    "食物链": "Food Web",
    "澄江生物群": "Chengjiang Biota",
    "澄江": "Chengjiang",
    "红皇后": "Red Queen",
    "地质事件": "Geological Event",
    "地质年代": "Geological Period",
    "紫色地球假说": "Purple Earth Hypothesis",
    "古近纪": "Paleogene",
    "新近纪": "Neogene",
    "第四纪": "Quaternary",
    "灵动土家鱼": "Tujiaaspis vividus",
    "蠕纹沈氏棘鱼": "Shenacanthus vermiformis",
    "黔齿鱼齿旋": "Qianodus tooth whorls",
    "未开始": "Not Started",
    "试玩": "Play",
    "认真": "Seriously",
    "根系扩张": "Root Expansion",
    "育幼寄生": "Brood Parasitism",
    "释放毒素": "Release Toxin",
    "寄生特化": "Parasitic Specialization",
    "食肉者": "Carnivory",
    "天然驱虫剂": "Natural Repellent",
    "免疫防御": "Immune Defense",
    "宿主继任": "Host Succession",
    "孵化羊膜卵": "Hatch Amniotic Egg",
    "飞行": "Flight",
    "生态繁荣": "Ecological Prosperity",
    "胜利": "Victory",
    "光合": "Photosynthesis",
    "失去": "Lost",
    "匿迹": "Hidden",
    "忌避": "Repelled",
    "结束本回合": "End Turn",
    "结束回合": "End Turn",
    "捕食宿主": "Feed on Host",
    "兼性共生": "Facultative Mutualism",
    "专性共生": "Obligate Mutualism",
    "食肉者捕食": "Carnivory",
    "开始": "Begin",
    "等待": "Waiting",
    "拒绝": "Decline",
    "同意结盟": "Accept",
    "暂不孵化": "Keep the Egg",
    "不发动": "Skip",
    "正常承受伤害": "Take the Hit",
    "目标准备": "Target Ready",
    "上门送餐": "Food Delivery",
    "闪避": "Dodge",
    "飞行闪避": "Flight Dodge",
    "你": "You",
    "真人": "Human",
    "陪练AI": "Practice AI",
    "陪练": "Practice",
    "专属": "Exclusive",
    "拟舍弃": "To Discard",
    "新物种登场": "New Species Enters",
    "AI-植物": "AI Plant",
    "AI-食草": "AI Herbivore",
    "AI-食肉": "AI Carnivore",
    "AI-寄生虫": "AI Parasite",
    "AI-独苗食草": "AI Last Herbivore",
    "AI-蕨类": "AI Fern",
    "AI-裸子": "AI Gymnosperm",
    "植物专属胜利": "Plant Victory",
    "食肉动物专属胜利": "Carnivore Victory",
    "寄生虫专属胜利": "Parasite Victory",
    "残局": "Endgame",
    "泥盆纪大逃杀": "Devonian Royale",
    "泥盆纪寄生吸虫": "Devonian Fluke",
    "淡水寄生甲壳类": "Freshwater Parasitic Crustacean",
    "邓氏鱼": "Dunkleosteus",
    "裂口鲨": "Cladoselache",
    "河口棘鱼": "Estuarine Acanthodian",
    "海纳鱼": "Hyneria",
    "真掌鳍鱼": "Eusthenopteron",
    "棱菊石": "Goniatite",
    "沟鳞鱼": "Bothriolepis",
    "镜眼三叶虫": "Phacopid Trilobite",
    "古无齿蚌": "Archanodon Mussel",
    "淡水叶肢介": "Clam Shrimp",
    "肺马陆": "Pneumodesmus Millipede",
    "泥盆纪原始蝎子": "Early Devonian Scorpion",
    "海洋浮游微藻": "Marine Microalgae",
    "海洋绿藻": "Marine Green Algae",
    "淡水丝状绿藻": "Filamentous Green Algae",
    "早期海岸蕨类": "Early Coastal Ferns",
    "工蕨": "Zosterophyllum",
    "古羊齿": "Archaeopteris",
    "早期肉鳍鱼": "Early Lobe-Finned Fish",
    "大型肉鳍鱼": "Giant Lobe-Finned Fish",
    "早期软骨鱼": "Early Shark",
    "棘鱼纲": "Acanthodii",
    "扁形动物": "Flatworm",
    "海洋微藻": "Marine Microalgae",
    "前裸子植物": "Progymnosperm",
    "高效肾脏": "Efficient Kidneys",
    "承重四肢": "Weight-Bearing Limbs",
    "登陆": "Landfall",
    "脊椎": "True Spine",
    "已淘汰": "Eliminated",
    "不在此海域": "Not in This Zone",
    "未完成": "Incomplete",
    "维管植物": "Vascular Plant",
    "随机瘟疫": "Random Plagues",
    "石炭纪寄生螨": "Carboniferous Parasitic Mite",
    "普莫诺蝎": "Pulmonoscorpius",
    "大型离片椎两栖霸主": "Giant Temnospondyl",
    "西洛锡安螈": "Westlothiana",
    "基部羊膜动物": "Basal Amniote",
    "节胸蜈蚣": "Arthropleura",
    "古蟑螂": "Ancient Roachoid",
    "古网翅目昆虫": "Ancient Six-Winged Insect",
    "原始直翅目": "Early Orthopteran",
    "原始甲虫": "Early Beetle",
    "鳞木": "Scale Tree",
    "芦木": "Giant Horsetail",
    "早期种子蕨": "Early Seed Fern",
    "科达树": "Cordaites",
    "早期针叶树": "Early Conifer",
    "蕨类植物 石松纲": "Fern · Lycopsida",
    "蕨类植物 楔叶纲": "Fern · Equisetopsida",
    "蕨类植物 种子蕨纲": "Fern · Seed Fern",
    "早期羊膜动物": "Early Amniote",
    "唾液腺与肌肉舌": "Salivary Glands & Muscular Tongue",
    "角质鳞片": "Keratinized Scales",
    "双循环心脏": "Double-Circuit Heart",
    "单下颞颥孔": "Synapsid Fenestra",
    "双颞颥孔": "Diapsid Fenestrae",
    "合弓纲": "Synapsida",
    "蜥形纲": "Sauropsida",
    "已崩溃": "Collapsed",
    "不在此区域": "Not in This Zone",
    "两栖动物": "Amphibian",
    "孵化 +3": "Hatch +3",
    "寄生 -0.5": "Parasitism -0.5",
    "（已体验）": "(Explored)",
    "尚未选定": "Not yet chosen",
    "已完成": "Completed",
    "古窗龙": "Archaeothyris",
    "林蜥": "Hylonomus",
    "油页岩蜥": "Petrolacosaurus",
    "在肠子里孕育胎儿": "Gestating in the Gut",
    "大型离片椎类": "Large Temnospondyl",
    "繁殖失败 (+0)": "Breeding Failed (+0)"
  },
  "compact": {
    "Myllokunmingia fengjiaoa": "Myllokunmingia",
    "Omnidens amplus": "Omnidens",
    "Anomalocaris canadensis": "Anomalocaris",
    "Pentecopterus decorahensis": "Pentecopterus",
    "Sacabambaspis janvieri": "Sacabambaspis",
    "Xiushanosteus mirabilis": "Xiushanosteus",
    "Qilinyu rostrata": "Qilinyu",
    "Planktonic Microalgae": "Microalgae",
    "Parasitic Tubeworm": "Tubeworm",
    "Freshwater Parasitic Crustacean": "Parasitic Crustacean",
    "Estuarine Acanthodian": "Acanthodian",
    "Phacopid Trilobite": "Phacopid",
    "Archanodon Mussel": "Archanodon",
    "Pneumodesmus Millipede": "Pneumodesmus",
    "Early Devonian Scorpion": "Devonian Scorpion",
    "Filamentous Green Algae": "Filamentous Algae",
    "Early Coastal Ferns": "Coastal Ferns"
  },
  "exact": [
    [
      "竞生岛",
      "Isle of Selection"
    ],
    [
      "竞生岛：生命编年史",
      "Isle of Selection: Chronicle of Life"
    ],
    [
      "收起操作栏",
      "Hide Actions"
    ],
    [
      "展开操作栏",
      "Actions"
    ],
    [
      "全屏模式",
      "Fullscreen"
    ],
    [
      "退出全屏",
      "Exit FS"
    ],
    [
      "日志/聊天",
      "Log / Chat"
    ],
    [
      "生态日志",
      "Eco Log"
    ],
    [
      "音乐: 开",
      "BGM: On"
    ],
    [
      "音乐: 关",
      "BGM: Off"
    ],
    [
      "音效: 开",
      "SFX: On"
    ],
    [
      "音效: 关",
      "SFX: Off"
    ],
    [
      "调音试听",
      "Audio"
    ],
    [
      "单机剧情模式",
      "SINGLE-PLAYER CAMPAIGN"
    ],
    [
      "新手导引",
      "Tutorial"
    ],
    [
      "规则速查",
      "Field Guide"
    ],
    [
      "退出房间",
      "Leave"
    ],
    [
      "生命编年史",
      "Chronicle of Life"
    ],
    [
      "演化日志",
      "Evo Ledger"
    ],
    [
      "输入昵称（例如：达尔文）",
      "Enter nickname (e.g. Darwin)"
    ],
    [
      "加入房间",
      "Join Room"
    ],
    [
      "开始基础教程",
      "Basic Tutorial"
    ],
    [
      "直达进阶教程",
      "Advanced Tactics"
    ],
    [
      "复制邀请链接",
      "Copy Invite Link"
    ],
    [
      "开始演化对局",
      "Start Evolution Match"
    ],
    [
      "AI 补位",
      "AI Seat"
    ],
    [
      "等待服务器同步...",
      "Syncing with server..."
    ],
    [
      "等待中",
      "Waiting"
    ],
    [
      "收起",
      "Hide"
    ],
    [
      "残局投票",
      "Endgame Vote"
    ],
    [
      "轮到你行动",
      "Your Turn"
    ],
    [
      "环境演化中",
      "Era Shift"
    ],
    [
      "等待你响应",
      "Action Needed"
    ],
    [
      "取消选择",
      "Cancel"
    ],
    [
      "等待开局",
      "Awaiting Start"
    ],
    [
      "等待刷新地质事件",
      "Awaiting Geological Event"
    ],
    [
      "食物链完整",
      "Food Web Intact"
    ],
    [
      "生态繁荣：失效",
      "Prosperity: Off"
    ],
    [
      "已灭绝",
      "Extinct"
    ],
    [
      "已撤离",
      "Withdrawn"
    ],
    [
      "北岸 · 寄生虫",
      "North · Parasite"
    ],
    [
      "西岸 · 食肉动物",
      "West · Carnivores"
    ],
    [
      "东岸 · 食草动物",
      "East · Herbivores"
    ],
    [
      "南岸 · 植物",
      "South · Plants"
    ],
    [
      "DLC 扩展",
      "DLC Expansion"
    ],
    [
      "🔒 DLC",
      "🔒 DLC"
    ],
    [
      "暂不解锁",
      "Maybe Later"
    ],
    [
      "寄生虫",
      "Parasite"
    ],
    [
      "食肉动物",
      "Carnivore"
    ],
    [
      "食草动物",
      "Herbivore"
    ],
    [
      "植物",
      "Plant"
    ],
    [
      "无脊椎动物",
      "Invertebrate"
    ],
    [
      "脊椎动物",
      "Vertebrate"
    ],
    [
      "苔藓",
      "Moss"
    ],
    [
      "蕨类植物",
      "Fern"
    ],
    [
      "裸子植物",
      "Gymnosperm"
    ],
    [
      "被子植物",
      "Angiosperm"
    ],
    [
      "软体动物",
      "Mollusk"
    ],
    [
      "环节动物",
      "Annelid"
    ],
    [
      "节肢动物",
      "Arthropod"
    ],
    [
      "两栖类",
      "Amphibian"
    ],
    [
      "爬行类",
      "Reptile"
    ],
    [
      "鸟类",
      "Bird"
    ],
    [
      "哺乳类",
      "Mammal"
    ],
    [
      "耐热",
      "Heat-Tol."
    ],
    [
      "耐寒",
      "Cold-Tol."
    ],
    [
      "喜湿",
      "Wet-Adapt"
    ],
    [
      "喜干",
      "Arid-Adapt"
    ],
    [
      "适应高氧",
      "High-O₂"
    ],
    [
      "适应低氧",
      "Low-O₂"
    ],
    [
      "r策略",
      "r-Strategy"
    ],
    [
      "K策略",
      "K-Strategy"
    ],
    [
      "寒武纪",
      "Cambrian"
    ],
    [
      "奥陶纪",
      "Ordovician"
    ],
    [
      "志留纪",
      "Silurian"
    ],
    [
      "泥盆纪",
      "Devonian"
    ],
    [
      "石炭纪",
      "Carboniferous"
    ],
    [
      "二叠纪",
      "Permian"
    ],
    [
      "三叠纪",
      "Triassic"
    ],
    [
      "侏罗纪",
      "Jurassic"
    ],
    [
      "白垩纪",
      "Cretaceous"
    ],
    [
      "紫色地球事件",
      "Purple Earth"
    ],
    [
      "休伦冰河期",
      "Huronian Ice Age"
    ],
    [
      "古新世始新世极热事件",
      "PETM Thermal Max"
    ],
    [
      "寒武纪生命大爆发",
      "Cambrian Explosion"
    ],
    [
      "卡尼期洪积事件",
      "Carnian Pluvial"
    ],
    [
      "石炭纪雨林崩溃事件",
      "Rainforest Collapse"
    ],
    [
      "大氧化事件",
      "Great Oxidation"
    ],
    [
      "泥盆纪海洋富营养化事件",
      "Devonian Anoxia"
    ],
    [
      "西伯利亚火山大爆发",
      "Siberian Traps"
    ],
    [
      "小行星坠落",
      "Asteroid Impact"
    ],
    [
      "白垩纪末大灭绝",
      "K-Pg Extinction"
    ],
    [
      "盘古大陆分裂",
      "Pangaea Breakup"
    ],
    [
      "二叠纪末大灭绝",
      "Great Dying"
    ],
    [
      "埃迪卡拉纪",
      "Ediacaran Bloom"
    ],
    [
      "志留纪生物多样性事件",
      "Silurian Flora Boom"
    ],
    [
      "早三叠世生物复苏事件",
      "Triassic Recovery"
    ],
    [
      "大奥陶纪生物辐射事件",
      "Ordovician Radiation"
    ],
    [
      "脊索",
      "Notochord"
    ],
    [
      "原始脊椎",
      "Primitive Spine"
    ],
    [
      "骨质甲胄",
      "Bony Armor"
    ],
    [
      "侧线",
      "Lateral Line"
    ],
    [
      "初生颌",
      "Primitive Jaw"
    ],
    [
      "颌齿",
      "Jaw Teeth"
    ],
    [
      "粗大前鳍棘",
      "Fin Spines"
    ],
    [
      "骨甲再加固",
      "Reinforced Armor"
    ],
    [
      "厚重颌板",
      "Heavy Jaw Plate"
    ],
    [
      "髓鞘",
      "Myelin Sheath"
    ],
    [
      "成对鼻孔",
      "Paired Nostrils"
    ],
    [
      "电感受器",
      "Electroreceptors"
    ],
    [
      "强化脑叶",
      "Enlarged Brain Lobes"
    ],
    [
      "灵活偶鳍",
      "Flexible Paired Fins"
    ],
    [
      "鱼鳔",
      "Swim Bladder"
    ],
    [
      "三对半规管",
      "Three Semicircular Canals"
    ],
    [
      "颈关节雏形",
      "Proto-Neck Joint"
    ],
    [
      "原始肺",
      "Primitive Lungs"
    ],
    [
      "肌质肉鳍雏形",
      "Proto-Lobe Fins"
    ],
    [
      "内鼻孔雏形",
      "Proto-Choanae"
    ],
    [
      "强化肩带",
      "Reinforced Shoulder Girdle"
    ],
    [
      "全身软骨化",
      "Cartilaginous Skeleton"
    ],
    [
      "宽大尾鳍",
      "Broad Caudal Fin"
    ],
    [
      "楯鳞",
      "Placoid Scales"
    ],
    [
      "多排替换齿",
      "Multi-Row Replacement Teeth"
    ],
    [
      "昆明鱼",
      "Myllokunmingia fengjiaoa"
    ],
    [
      "凤姣昆明鱼",
      "Myllokunmingia fengjiaoa"
    ],
    [
      "奇虾",
      "Anomalocaris"
    ],
    [
      "加拿大奇虾",
      "Anomalocaris canadensis"
    ],
    [
      "全齿虫",
      "Omnidens amplus"
    ],
    [
      "太阳女神螺",
      "Helcionella"
    ],
    [
      "三叶虫",
      "Trilobite"
    ],
    [
      "原始寄生蠕虫",
      "Parasitic Tubeworm"
    ],
    [
      "原始寄生管虫",
      "Parasitic Tubeworm"
    ],
    [
      "寄生管虫",
      "Parasitic Tubeworm"
    ],
    [
      "绿藻",
      "Green Algae"
    ],
    [
      "红藻",
      "Red Algae"
    ],
    [
      "蓝细菌",
      "Cyanobacteria"
    ],
    [
      "钻孔海稚虫",
      "Boring Spionid"
    ],
    [
      "房角石",
      "Cameroceras"
    ],
    [
      "五桨翼鲎",
      "Pentecopterus decorahensis"
    ],
    [
      "正形贝",
      "Orthis"
    ],
    [
      "海百合",
      "Sea Lily"
    ],
    [
      "萨卡班甲鱼",
      "Sacabambaspis janvieri"
    ],
    [
      "浮游微藻",
      "Planktonic Microalgae"
    ],
    [
      "原始苔藓",
      "Early Moss"
    ],
    [
      "角管虫",
      "Conchicolites"
    ],
    [
      "翼肢鲎",
      "Pterygotus"
    ],
    [
      "奇迹秀山鱼",
      "Xiushanosteus mirabilis"
    ],
    [
      "秀山鱼",
      "Xiushanosteus"
    ],
    [
      "五房贝",
      "Pentamerus"
    ],
    [
      "扁螺",
      "Platyceras"
    ],
    [
      "花鳞鱼",
      "Thelodus"
    ],
    [
      "顶囊蕨",
      "Cooksonia"
    ],
    [
      "始石燕",
      "Eospirifer"
    ],
    [
      "王冠虫",
      "Coronocephalus"
    ],
    [
      "修水鱼",
      "Xiushuiaspis"
    ],
    [
      "中华盔甲鱼",
      "Sinogaleaspis"
    ],
    [
      "志留纪翼蛤",
      "Pterinea"
    ],
    [
      "冠海百合",
      "Crotalocrinites"
    ],
    [
      "长吻麒麟鱼",
      "Qilinyu rostrata"
    ],
    [
      "麒麟鱼",
      "Qilinyu"
    ],
    [
      "黔齿鱼",
      "Qianodus"
    ],
    [
      "早期脊索动物",
      "Early Chordate"
    ],
    [
      "早期脊椎动物",
      "Early Vertebrate"
    ],
    [
      "无颌脊椎动物",
      "Jawless Vertebrate"
    ],
    [
      "早期有颌鱼类",
      "Early Jawed Fish"
    ],
    [
      "真核藻类",
      "Eukaryotic Algae"
    ],
    [
      "原核藻类",
      "Cyanobacteria"
    ],
    [
      "海洋微藻（疑源类）",
      "Marine Microalgae (Acritarchs)"
    ],
    [
      "疑源类",
      "Acritarchs"
    ],
    [
      "蠕虫",
      "Worm"
    ],
    [
      "泛节肢动物",
      "Panarthropod"
    ],
    [
      "腕足动物",
      "Brachiopod"
    ],
    [
      "棘皮动物",
      "Echinoderm"
    ],
    [
      "头足类",
      "Cephalopod"
    ],
    [
      "裸蕨类",
      "Early Vascular Plants"
    ],
    [
      "早期维管植物",
      "Early Vascular Plant"
    ],
    [
      "非维管陆生植物",
      "Nonvascular Land Plant"
    ],
    [
      "非维管植物",
      "Nonvascular Plant"
    ],
    [
      "盔甲鱼纲",
      "Galeaspida"
    ],
    [
      "盾皮鱼纲",
      "Placodermi"
    ],
    [
      "颌齿（齿旋）",
      "Jaw Teeth (Tooth Whorl)"
    ],
    [
      "脊椎初生",
      "First Backbones"
    ],
    [
      "寒武纪浅海",
      "Cambrian Shallows"
    ],
    [
      "奥陶纪浅海",
      "Ordovician Shallows"
    ],
    [
      "甲胄与冰潮",
      "Armor and Ice"
    ],
    [
      "志留纪乐园",
      "Silurian Paradise"
    ],
    [
      "红皇后与有颌黎明",
      "The Red Queen and the Dawn of Jaws"
    ],
    [
      "正在进行",
      "In Progress"
    ],
    [
      "已通关",
      "Cleared"
    ],
    [
      "未通关",
      "Uncleared"
    ],
    [
      "未解锁",
      "Locked"
    ],
    [
      "尚未解锁",
      "Locked"
    ],
    [
      "即将推出",
      "Coming Soon"
    ],
    [
      "演化特征",
      "Evolutionary Traits"
    ],
    [
      "进化特征",
      "Evolutionary Traits"
    ],
    [
      "演化史",
      "History of Life"
    ],
    [
      "自然选择",
      "Natural Selection"
    ],
    [
      "赫南特冰期",
      "Hirnantian Glaciation"
    ],
    [
      "奥陶纪末大灭绝",
      "End-Ordovician Mass Extinction"
    ],
    [
      "浊流",
      "Turbidity Current"
    ],
    [
      "海底浊流",
      "Submarine Turbidity Current"
    ],
    [
      "板足鲎",
      "Sea Scorpion"
    ],
    [
      "几丁质重甲",
      "Chitinous Armor"
    ],
    [
      "锯齿巨螯",
      "Serrated Claws"
    ],
    [
      "种间竞争",
      "Interspecific Competition"
    ],
    [
      "竞争释放",
      "Competitive Release"
    ],
    [
      "似然竞争",
      "Apparent Competition"
    ],
    [
      "兼性互利共生",
      "Facultative Mutualism"
    ],
    [
      "专性互利共生",
      "Obligate Mutualism"
    ],
    [
      "互利共生",
      "Mutualism"
    ],
    [
      "自我清洁",
      "Self-Grooming"
    ],
    [
      "寄生",
      "Parasitism"
    ],
    [
      "宿主转换",
      "Host Switch"
    ],
    [
      "中间宿主",
      "Intermediate Host"
    ],
    [
      "终宿主",
      "Definitive Host"
    ],
    [
      "最终宿主",
      "Definitive Host"
    ],
    [
      "潜行伏击",
      "Ambush"
    ],
    [
      "绝地反击",
      "Last Stand"
    ],
    [
      "心理战",
      "Psychological Warfare"
    ],
    [
      "羊膜卵",
      "Amniotic Egg"
    ],
    [
      "捕食",
      "Predation"
    ],
    [
      "繁殖",
      "Reproduce"
    ],
    [
      "防御",
      "Defend"
    ],
    [
      "跳过",
      "Skip"
    ],
    [
      "迁徙",
      "Migrate"
    ],
    [
      "共生",
      "Symbiosis"
    ],
    [
      "反击",
      "Counterattack"
    ],
    [
      "适应性演化",
      "Adaptive Evolution"
    ],
    [
      "瘟疫",
      "Plague"
    ],
    [
      "光合作用",
      "Photosynthesis"
    ],
    [
      "枯萎",
      "Wither"
    ],
    [
      "饥饿",
      "Starvation"
    ],
    [
      "复活",
      "Revive"
    ],
    [
      "弃权",
      "Abstain"
    ],
    [
      "撤离",
      "Withdraw"
    ],
    [
      "认输",
      "Concede"
    ],
    [
      "继续",
      "Continue"
    ],
    [
      "确定",
      "OK"
    ],
    [
      "确认",
      "Confirm"
    ],
    [
      "取消",
      "Cancel"
    ],
    [
      "关闭",
      "Close"
    ],
    [
      "返回",
      "Back"
    ],
    [
      "我知道了",
      "Got It"
    ],
    [
      "明白了",
      "Got It"
    ],
    [
      "下一步",
      "Next"
    ],
    [
      "上一步",
      "Back"
    ],
    [
      "完成",
      "Done"
    ],
    [
      "生命值",
      "HP"
    ],
    [
      "血量",
      "HP"
    ],
    [
      "血",
      "HP"
    ],
    [
      "回合",
      "Round"
    ],
    [
      "隐藏属性",
      "Hidden Traits"
    ],
    [
      "属性",
      "Traits"
    ],
    [
      "天赋",
      "Talent"
    ],
    [
      "棘皮",
      "Echinoderm"
    ],
    [
      "菌藻类",
      "Algae and Cyanobacteria"
    ],
    [
      "菌藻",
      "Algae"
    ],
    [
      "食物链",
      "Food Web"
    ],
    [
      "澄江生物群",
      "Chengjiang Biota"
    ],
    [
      "澄江",
      "Chengjiang"
    ],
    [
      "红皇后",
      "Red Queen"
    ],
    [
      "地质事件",
      "Geological Event"
    ],
    [
      "地质年代",
      "Geological Period"
    ],
    [
      "紫色地球假说",
      "Purple Earth Hypothesis"
    ],
    [
      "古近纪",
      "Paleogene"
    ],
    [
      "新近纪",
      "Neogene"
    ],
    [
      "第四纪",
      "Quaternary"
    ],
    [
      "灵动土家鱼",
      "Tujiaaspis vividus"
    ],
    [
      "蠕纹沈氏棘鱼",
      "Shenacanthus vermiformis"
    ],
    [
      "黔齿鱼齿旋",
      "Qianodus tooth whorls"
    ],
    [
      "未开始",
      "Not Started"
    ],
    [
      "试玩",
      "Play"
    ],
    [
      "认真",
      "Seriously"
    ],
    [
      "根系扩张",
      "Root Expansion"
    ],
    [
      "育幼寄生",
      "Brood Parasitism"
    ],
    [
      "释放毒素",
      "Release Toxin"
    ],
    [
      "寄生特化",
      "Parasitic Specialization"
    ],
    [
      "食肉者",
      "Carnivory"
    ],
    [
      "天然驱虫剂",
      "Natural Repellent"
    ],
    [
      "免疫防御",
      "Immune Defense"
    ],
    [
      "宿主继任",
      "Host Succession"
    ],
    [
      "孵化羊膜卵",
      "Hatch Amniotic Egg"
    ],
    [
      "飞行",
      "Flight"
    ],
    [
      "生态繁荣",
      "Ecological Prosperity"
    ],
    [
      "胜利",
      "Victory"
    ],
    [
      "光合",
      "Photosynthesis"
    ],
    [
      "失去",
      "Lost"
    ],
    [
      "匿迹",
      "Hidden"
    ],
    [
      "忌避",
      "Repelled"
    ],
    [
      "结束本回合",
      "End Turn"
    ],
    [
      "结束回合",
      "End Turn"
    ],
    [
      "捕食宿主",
      "Feed on Host"
    ],
    [
      "兼性共生",
      "Facultative Mutualism"
    ],
    [
      "专性共生",
      "Obligate Mutualism"
    ],
    [
      "食肉者捕食",
      "Carnivory"
    ],
    [
      "开始",
      "Begin"
    ],
    [
      "等待",
      "Waiting"
    ],
    [
      "拒绝",
      "Decline"
    ],
    [
      "同意结盟",
      "Accept"
    ],
    [
      "暂不孵化",
      "Keep the Egg"
    ],
    [
      "不发动",
      "Skip"
    ],
    [
      "正常承受伤害",
      "Take the Hit"
    ],
    [
      "目标准备",
      "Target Ready"
    ],
    [
      "上门送餐",
      "Food Delivery"
    ],
    [
      "闪避",
      "Dodge"
    ],
    [
      "飞行闪避",
      "Flight Dodge"
    ],
    [
      "公屏（全体真人可见）",
      "Public (all human players)"
    ],
    [
      "(离线)",
      "(Offline)"
    ],
    [
      "暂无聊天消息，真人玩家可在此公屏发言或私聊结盟。",
      "No messages yet. Chat publicly or whisper to form alliances."
    ],
    [
      "下回合 +2",
      "Next round: +2"
    ],
    [
      "防寄生 · 下回合 +3",
      "Parasite shield · Next round +3"
    ],
    [
      "3回合防寄生",
      "Parasite shield (3 rounds)"
    ],
    [
      "下回合免寄生",
      "Parasite shield next round"
    ],
    [
      "转为寄生虫",
      "Become a Parasite"
    ],
    [
      "光合 +1",
      "Photosynthesis +1"
    ],
    [
      "骰子 ?",
      "Roll Dice"
    ],
    [
      "伏击 -3",
      "Ambush −3"
    ],
    [
      "伏击 +2",
      "Ambush +2"
    ],
    [
      "贝壳抵御 (0)",
      "Shell Block (0)"
    ],
    [
      "被贝壳抵御",
      "Blocked by Shell"
    ],
    [
      "下回合伏击 -3",
      "Ambush Next Round −3"
    ],
    [
      "暗中蓄力",
      "Setting an Ambush"
    ],
    [
      "2回合后 -1",
      "In 2 Rounds −1"
    ],
    [
      "2回合后 +2",
      "In 2 Rounds +2"
    ],
    [
      "下回合禁捕",
      "No Predation Next Round"
    ],
    [
      "邀约兼性 ?",
      "Offer Mutualism"
    ],
    [
      "待回应 ?",
      "Awaiting Reply"
    ],
    [
      "邀约专性 ?",
      "Offer Obligate Mutualism"
    ],
    [
      "设为终宿主",
      "Set Definitive Host"
    ],
    [
      "● 在线",
      "● Online"
    ],
    [
      "● 离线",
      "● Offline"
    ],
    [
      "(房主)",
      "(Host)"
    ],
    [
      "我",
      "You"
    ],
    [
      "真人玩家",
      "Human Player"
    ],
    [
      "GEOLOGICAL ERA · 地质年代",
      "GEOLOGICAL ERA"
    ],
    [
      "BIOLOGICAL HAZARD · 瘟疫爆发",
      "PLAGUE OUTBREAK"
    ],
    [
      "GEOLOGICAL EVENT · 地质事件",
      "GEOLOGICAL EVENT"
    ],
    [
      "请在弹出的窗口中做出选择...",
      "Choose an option in the dialog..."
    ],
    [
      "开局选项 (选则结束回合)",
      "Opening Choice (ends turn)"
    ],
    [
      "（当前回合不可用或无合法目标）",
      "Unavailable this round or no valid targets."
    ],
    [
      "等待其他在线玩家投票",
      "Waiting for other players to vote"
    ],
    [
      "等待真人玩家",
      "Waiting for Player"
    ],
    [
      "玩家",
      "Players"
    ],
    [
      "他人回合",
      "Another Player's Turn"
    ],
    [
      "AI 思考中",
      "AI Thinking"
    ],
    [
      "正在演化本回合岛屿环境...",
      "The island's environment is changing…"
    ],
    [
      "地质演化中",
      "Environmental Phase"
    ],
    [
      "玩家已全灭，AI 正在 1 秒/步加速演化中...",
      "All human players went extinct. AI now plays at 1 second per action."
    ],
    [
      "当前非你的行动回合，请观战岛屿演化...",
      "Watch the island while the other species take their turns."
    ],
    [
      "贝壳",
      "Shell"
    ],
    [
      "贝壳（抵御下一次伤害）",
      "Shell (blocks next hit)"
    ],
    [
      "软体动物天赋 · 贝壳",
      "Mollusk Talent · Shell"
    ],
    [
      "若本回合未受到任何伤害性操作则制造贝壳；下一回合可抵御任意一次伤害（被潜行伏击时无法抵御，已制造好的贝壳将会保留，用于防御下一次伤害；单次生效后失效，后续可再次制造）。",
      "If unharmed this round, you grow a Shell that blocks one hit next round. Ambush bypasses it, leaving the Shell intact for the next hit. Consumed after one block, then can be regrown."
    ],
    [
      "羊膜卵（濒死可孵化+3血）",
      "Amniotic Egg (+3 HP when near death)"
    ],
    [
      "爬行类专属（被动）· 孵化羊膜卵",
      "Reptile Passive · Hatch Amniotic Egg"
    ],
    [
      "开局留存一枚羊膜卵。处于濒死状态（血量 ≤ 2）时可随时选择孵化（不限定在自己回合内），使血量 +3；整局游戏仅限发动一次。",
      "You start with one amniotic egg. At 2 HP or less, hatch it to recover 3 HP, even outside your turn. Once per match."
    ],
    [
      "兼性",
      "Mutualism"
    ],
    [
      "每回合开始时双方各 +0.5 血；一方死亡另一方 -2 血；互攻即立刻破裂。植物共生期间失去光合作用与寄生特化，解除后恢复。",
      "Both partners gain 0.5 HP at the start of each round. If one dies, the other loses 2 HP. Attacking each other breaks the pact. Plants suspend Photosynthesis and Parasitic Specialization while bonded."
    ],
    [
      "专性",
      "Obligate"
    ],
    [
      "每回合开始时双方各 +0.5 血，不可互攻且不可取消；同生共死；场上仅剩双方或一方达胜时共赢（≥2对同时达标须待仅剩唯一一对时结算）。植物共生期间失去光合作用与寄生特化，解除后恢复。",
      "Both partners gain 0.5 HP at the start of each round. Cannot attack each other or cancel. Live, die, and win together (if 2+ pairs qualify at once, play continues until one pair remains). Plants suspend Photosynthesis and Parasitic Specialization while bonded."
    ],
    [
      "根系",
      "Roots"
    ],
    [
      "根系扩张（已解锁）",
      "Root Expansion (Unlocked)"
    ],
    [
      "植物特有 · 根系扩张",
      "Plant Skill · Root Expansion"
    ],
    [
      "连续 2 回合血量始终 ≥ 3 后获得。主动指定另一植物使其血量 -1、自身血量 +1；每回合限指定 1 个目标，发动后冷却 1 回合。",
      "Unlocked after staying at 3 HP or more for two consecutive rounds. Target another plant: target −1 HP, you +1 HP. One target per round; 1-round cooldown."
    ],
    [
      "毒素",
      "Toxin"
    ],
    [
      "再次被上述分类物种捕食时：50% 概率自身 -0.5 血且捕食者血量不变，50% 概率自身 -1 血且捕食者 -0.5 血；无论哪种情况，该捕食者下一次捕食均不能以本植物为目标。当某一食草动物累计被同一毒素攻击 2 次后，该毒素失效，植物可随时再次产生针对它的毒素。",
      "Against the listed species, the next attack has a 50% chance to cost you 0.5 HP with no change to the attacker, or 50% to cost you 1 HP and the attacker 0.5. The attacker must choose another target next time. The toxin wears off after it hits the same herbivore twice and can be learned again."
    ],
    [
      "驱虫",
      "Repellent"
    ],
    [
      "天然驱虫剂（已习得）",
      "Natural Repellent (Learned)"
    ],
    [
      "植物特有（被动）· 天然驱虫剂",
      "Plant Passive · Natural Repellent"
    ],
    [
      "被寄生虫捕食后有 25% 概率习得。后续每次被该寄生虫捕食时，自身仅 -0.5 血，寄生虫判定捕食成功但不加血，反而 -0.5 血。",
      "Each attack by a parasite has a 25% chance to teach this defense. Future attacks by it cost you 0.5 HP. It feeds successfully but loses 0.5 HP."
    ],
    [
      "免疫",
      "Immunity"
    ],
    [
      "免疫防御（已习得）",
      "Immune Defense (Learned)"
    ],
    [
      "动物特有（被动）· 免疫防御",
      "Animal Passive · Immune Defense"
    ],
    [
      "被寄生虫累计造成 ≥ 2 点伤害后习得。后续每次被该寄生虫捕食结算后，有 50% 概率将其彻底清除出体内，解除当前寄生。若该寄生虫仍存活，之后可以通过宿主转换再次指定该个体。",
      "Learned after taking at least 2 cumulative damage from a parasite. Each subsequent attack by it has a 50% chance to purge it. If still alive, it may re-target you later via Host Switch."
    ],
    [
      "清洁",
      "Grooming"
    ],
    [
      "动物特有 · 自我清洁",
      "Animal Skill · Self-Grooming"
    ],
    [
      "迁徙状态 · 跨海避寄生",
      "Migrating · Safe from parasites at sea"
    ],
    [
      "已解锁",
      "Unlocked"
    ],
    [
      "特定食肉动物",
      "A specific carnivore"
    ],
    [
      "成功发动一次绝地反击后获得针对该食肉动物的心理战（对其他食肉动物无效）。从下一回合开始，可在自己回合指定该血量 > 2 的食肉动物，使其在下回合不能捕食自己（食肉动物血量 ≤ 2 时不可发动，冷却 1 回合）。",
      "Unlocked against a carnivore after using Last Stand (ineffective vs. others). On your turn, if that carnivore has > 2 HP, block it from attacking you next round. 1-round cooldown."
    ],
    [
      "潜行",
      "Ambush"
    ],
    [
      "寄生虫捕食终宿主时，寄生虫自身 +0.5 血、终宿主 -0.5 血。若终宿主灭绝且存在存活中间宿主，寄生虫下回合需执行宿主继任；若场上仅剩唯一寄生虫及其终宿主且无中间宿主，寄生虫直接获胜。",
      "Feeding on a definitive host gives the parasite +0.5 HP and deals 0.5 HP. If the definitive host dies, promote an intermediate host next round. If only one parasite and its definitive host remain with no intermediate hosts, the parasite wins."
    ],
    [
      "由寄生虫发动宿主转换后的原终宿主转变而来。寄生虫捕食中间宿主时，寄生虫自身 +0.5 血、中间宿主 -1 血；终宿主灭绝后可被指定继任为新终宿主。",
      "A former definitive host demoted by Host Switch. Feeding on an intermediate host gives the parasite +0.5 HP and deals 1 HP. Can be promoted back via Host Succession if the definitive host dies."
    ],
    [
      "我与 TA 的互动履历：",
      "Your encounters with this species"
    ],
    [
      "暂无我与 TA 的直接互动记录",
      "No direct encounters yet"
    ],
    [
      "AI托管",
      "AI-Controlled"
    ],
    [
      "真人",
      "Human"
    ],
    [
      "·离线",
      "· Offline"
    ],
    [
      "无属性",
      "No Traits"
    ],
    [
      "AI接管",
      "AI Takeover"
    ],
    [
      "超时平局",
      "Time Limit Draw"
    ],
    [
      "本局以平局结束",
      "The match ended in a draw"
    ],
    [
      "所有物种均已灭绝",
      "All species went extinct"
    ],
    [
      "获胜",
      "Winner"
    ],
    [
      "存活",
      "Survived"
    ],
    [
      "已恢复对局连接！",
      "Reconnected!"
    ],
    [
      "该房间已关闭",
      "This room has closed."
    ],
    [
      "房主",
      "Host"
    ],
    [
      "请输入房间号",
      "Enter a room code."
    ],
    [
      "已开启横屏视图，横握手机体验更佳",
      "Landscape view is on. Turn your phone sideways."
    ],
    [
      "已进入全屏；请开启手机自动旋转并横握手机以获得横屏视野",
      "Fullscreen is on. Enable auto-rotate and turn your phone sideways."
    ],
    [
      "当前浏览器不支持网页全屏，请开启自动旋转并横握手机（进入对局后可强制横屏）",
      "This browser can't enter fullscreen. Turn your phone sideways, or enable landscape view during a match."
    ],
    [
      "已切换全屏模式",
      "Fullscreen enabled."
    ],
    [
      "当前浏览器不支持原生全屏，请横握手机获得最佳视野",
      "This browser can't enter fullscreen. Turn your phone sideways for a wider view."
    ],
    [
      "已切换为简体中文",
      "Translated to Simplified Chinese"
    ],
    [
      "播放中",
      "Playing"
    ],
    [
      "缓冲中...",
      "Buffering…"
    ],
    [
      "已播完",
      "Finished"
    ],
    [
      "待唤醒",
      "Ready"
    ],
    [
      "已关闭",
      "Off"
    ],
    [
      "已开启",
      "On"
    ],
    [
      "已静音",
      "Muted"
    ],
    [
      "网络请求超时，请检查网络后重试",
      "Connection timed out. Check your network and try again."
    ],
    [
      "● 已连接",
      "● Connected"
    ],
    [
      "● 重连中...",
      "● Reconnecting…"
    ],
    [
      "● 连接中...",
      "● Connecting…"
    ],
    [
      "等待首步行动...",
      "Waiting for the first move…"
    ],
    [
      "该扩展章节将在 Steam DLC 商店上线后开放解锁",
      "The expansion section will be unlocked after the Steam DLC store goes online."
    ],
    [
      "免疫除西伯利亚火山外地质伤害；有其他植物时每回合-0.5；火山血量降至25%向上取整",
      "Immune to geological damage except Siberian Traps; -0.5 HP/round if other plants live; Traps drops HP to ceil(25%)."
    ],
    [
      "志留/泥盆/石炭纪+1；免疫植物瘟疫",
      "+1 HP in Silurian/Devonian/Carboniferous; immune to Plant Plague."
    ],
    [
      "二叠/三叠纪+1；免疫休伦冰河期与卡尼期洪积",
      "+1 HP in Permian/Triassic; immune to Huronian Glaciation & Carnian Pluvial."
    ],
    [
      "种间竞争伤害翻倍；被捕食25%免伤；瘟疫伤害翻倍",
      "2x competition damage; 25% dodge vs predation; 2x plague damage."
    ],
    [
      "奥陶纪+1；本回合未受伤则造贝壳抵御下回合一次伤害（无法抵御潜行伏击，贝壳保留）",
      "+1 HP in Ordovician; if unharmed this round, grows a shell blocking next hit (not Ambush)."
    ],
    [
      "志留纪+1；被无脊椎动物捕食50%免伤（被潜行伏击时不触发）",
      "+1 HP in Silurian; 50% dodge vs Invertebrate predation (not Ambush)."
    ],
    [
      "寒武纪+1；免疫所有地质事件伤害",
      "+1 HP in Cambrian; immune to all geological event damage."
    ],
    [
      "泥盆纪+1；捕食无脊椎动物伤害+1",
      "+1 HP in Devonian; +1 predation damage vs Invertebrates."
    ],
    [
      "二叠纪+1；濒死(≤2)可孵化羊膜卵+3血(限1次)",
      "+1 HP in Permian; at ≤2 HP, hatches Amniotic Egg for +3 HP (once)."
    ],
    [
      "侏罗纪+1；被捕食50%飞行免伤（被潜行伏击时不触发）",
      "+1 HP in Jurassic; 50% flight dodge vs predation (not Ambush)."
    ],
    [
      "白垩纪+1；捕食脊椎动物伤害+1",
      "+1 HP in Cretaceous; +1 predation damage vs Vertebrates."
    ],
    [
      "每3回合可宿主转换；终宿主+0.5/-0.5，中间宿主+0.5/-1；全部宿主死则淘汰",
      "Switches host every 3 rounds; +0.5/-0.5 final host, +0.5/-1 intermediate; dies if all hosts perish."
    ],
    [
      "无耐寒 -1；耐热 -1.5；耐寒免疫（裸子植物免疫）",
      "Without Cold-Tol.: −1 HP. Heat-Tol.: −1.5 HP. Cold-Tol. and gymnosperms: immune."
    ],
    [
      "所有食肉动物 -1；苔藓血量降至原有的25%(向上取整)",
      "All carnivores: −1 HP. Moss drops to 25% HP, rounded up."
    ],
    [
      "所有存活生物血量 +2",
      "All living species gain 2 HP."
    ],
    [
      "除哺乳类外所有生物血量 -1",
      "All species except mammals lose 1 HP."
    ],
    [
      "r策略 +1.5；K策略不变；无此组属性 +0.5",
      "r-Strategy: +1.5 HP. K-Strategy: unchanged. Neither trait: +0.5 HP."
    ],
    [
      "K策略 +1.5；r策略不变；无此组属性 +0.5",
      "K-Strategy: +1.5 HP. r-Strategy: unchanged. Neither trait: +0.5 HP."
    ],
    [
      "喜干免疫；无喜干/喜湿 -1；喜湿 -1.5",
      "Arid-Adapt: immune. Wet-Adapt: −1.5 HP. Neither trait: −1 HP."
    ],
    [
      "基础一 · 阵营",
      "Basics 1 · Factions"
    ],
    [
      "基础一：操作方式、阵营组成与四种胜利",
      "Basics 1: Controls, Factions & Four Ways to Win"
    ],
    [
      "基础二 · 技能",
      "Basics 2 · Skills"
    ],
    [
      "基础二：核心技能 1v1 实战教学",
      "Basics 2: Core Skills 1v1 Practice"
    ],
    [
      "基础三 · 天赋",
      "Basics 3 · Talents"
    ],
    [
      "基础三：代表性物种天赋与开局属性（含r/K策略）",
      "Basics 3: Species Talents & Starting Traits (incl. r/K-Strategy)"
    ],
    [
      "基础四 · 环境",
      "Basics 4 · Environment"
    ],
    [
      "基础四：地质年代、地质事件与瘟疫",
      "Basics 4: Geological Periods, Events & Plagues"
    ],
    [
      "进阶一 · 习得与蜕变",
      "Advanced 1 · Adaptations"
    ],
    [
      "进阶一：习得型防线与寄生特化（毒素/食肉者/清洁/免疫）",
      "Advanced 1: Learned Defenses & Parasitism (Toxin / Carnivory / Clean / Immune)"
    ],
    [
      "进阶二 · 共生与似然",
      "Advanced 2 · Mutualism"
    ],
    [
      "进阶二：兼性/专性互利共生与似然竞争",
      "Advanced 2: Mutualism & Apparent Competition"
    ],
    [
      "进阶三 · 残局研判",
      "Advanced 3 · Endgame"
    ],
    [
      "进阶三：9人生态残局多回合协同实战剧本",
      "Advanced 3: Nine-Player Endgame Scenario"
    ],
    [
      "你",
      "You"
    ],
    [
      "新手探险者",
      "New Explorer"
    ],
    [
      "房间: 新手教学",
      "Room: Tutorial"
    ],
    [
      "● 教学模式",
      "● Tutorial Mode"
    ],
    [
      "收起看全场",
      "Show the Board"
    ],
    [
      "展开讲解",
      "Resume Explanation"
    ],
    [
      "🎉 新手导引已完成！关闭《规则速查》后将为您推荐下一步演化旅程",
      "🎉 Tutorial complete! Close the Field Guide for a suggested next step."
    ],
    [
      "推荐路线 · 单机剧情模式",
      "UP NEXT · STORY MODE"
    ],
    [
      "下一步：优先开启《生命编年史》单机剧情模式！",
      "Start the Chronicle of Life campaign"
    ],
    [
      "恭喜你已经掌握了《竞生岛：生命编年史》的核心玩法！在正式进入随机性极强的联机对战之前，强烈建议你先游玩【单机剧情模式 · 生命编年史】：",
      "You've learned the basics of Isle of Selection: Chronicle of Life. Before a classic match, try the single-player campaign."
    ],
    [
      "固定地质史诗，亲历 5 亿年演化：在这里，地质事件按照真实地球历史固定演进，你将亲身体验从寒武纪早期脊椎动物一步步进化到人类始祖的完整历程。",
      "Play through 500 million years of evolution. Geological events follow a scripted timeline from early vertebrates toward the story of human origins."
    ],
    [
      "循序渐进的难度曲线：寒武纪与奥陶纪剧本较为简单、机制精简，适合轻松巩固手感；从志留纪开始，将正式进入红皇后军备竞赛与构型抉择的真正进化博弈！",
      "The Cambrian and Ordovician ease you in. The Silurian introduces the Red Queen's arms race and tougher choices about your body plan."
    ],
    [
      "寓教于乐的硬核科普：每一关都融入了大量有趣的古生物与演化生物学知识——在攻克演化难关的同时，助力你一步步成长为进化生物学专家。",
      "Each chapter introduces fossils and evolutionary biology as you play."
    ],
    [
      "提示：单机剧情进度支持“演化日志”与跨设备“演化基因码”存档，随时可以反复试错、收集彩蛋并解锁可继承的进化特征。",
      "The Evo Ledger records your attempts and unlocked traits. Use a Gene Code to transfer progress between devices."
    ],
    [
      "立即开启寒武纪第一关",
      "Start Chapter 1"
    ],
    [
      "先返回大厅看看",
      "Back to Lobby"
    ],
    [
      "请点击高亮提示的按钮或物种卡牌以完成本步教学",
      "Tap the highlighted button or species card to continue."
    ],
    [
      "请按教学引导操作",
      "Follow the tutorial steps."
    ],
    [
      "欢迎来到《竞生岛：生命编年史》",
      "Welcome to Isle of Selection: Chronicle of Life"
    ],
    [
      "启程导览 · 两大核心板块",
      "GETTING STARTED · TWO WAYS TO PLAY"
    ],
    [
      "欢迎来到《竞生岛：生命编年史》！",
      "Welcome to Isle of Selection: Chronicle of Life!"
    ],
    [
      "本游戏分为联机的《竞生岛》与单机的《生命编年史》两大板块，二者的基本规则与操作逻辑完全相通，但侧重点截然不同：",
      "The classic match and the solo campaign share the same controls and core rules. What you do with them is up to you."
    ],
    [
      "【联机模式 · 竞生岛】1–9 人实时生态博弈，侧重玩家之间的合作、背刺与心理拉锯，以及随机地质事件与瘟疫带来的局势剧变。友情提醒：联机房里补位的 AI 智商可不低，懂得合纵连横与精准补刀，千万别掉以轻心！",
      "Classic match · An ecological strategy game for 1–9 players. Make alliances, betray them, and adapt to random disasters and plagues. The AI is perfectly capable of shaking your hand and finishing you off in the same round."
    ],
    [
      "【单机剧情 · 生命编年史】从寒武纪一路演化至第四纪的沉浸式篇章，侧重真实的古生物演化历史与丰富的生物学科普，在重历大灭绝与演化分支的同时逐步解锁可继承的特征。",
      "Chronicle of Life · Evolve through chapters running from the Cambrian toward the Quaternary. Survive extinctions, explore alternative body plans, and collect traits you can carry forward."
    ],
    [
      "【推荐上手路线】建议先完成新手教程，再去体验单机《生命编年史》的前几关实战磨合操作与技能节奏，熟练之后再去联机房与真人及高智商 AI 一较高下，体验会顺畅得多。",
      "Try the tutorial first, then put the controls into practice in the early campaign chapters before a classic match."
    ],
    [
      "总而言之，开始新手教程 →",
      "Start the Tutorial →"
    ],
    [
      "界面视野与 9 人局流程",
      "Board View & Turn Flow"
    ],
    [
      "基础教程 · 开篇小贴士 · 界面折叠与视野放大",
      "BASIC TUTORIAL · BOARD VIEW"
    ],
    [
      "先认识顶栏的两个折叠按钮，随时放大生态岛视野",
      "Make room to see the island"
    ],
    [
      "无论是在联机房还是单机剧情模式中，顶部导航栏都为你准备了两个实用折叠开关，帮助你充分利用屏幕空间：",
      "The top bar has two controls that free up space in both classic and campaign play."
    ],
    [
      "【收起 / 展开操作栏】点击顶栏（或操作栏右上角）的「收起操作栏」按钮，即可折叠行动控制台，为生态岛腾出更宽敞的纵向视野并放大棋盘。",
      "Hide Actions collapses the action panel and gives the board more room. Tap it again to bring the panel back."
    ],
    [
      "【收起 / 展开日志/聊天】电脑端点击顶栏的「收起日志/聊天」（单机剧情模式为「收起生态日志」）即可折叠右侧边栏，对战局面与物种卡牌会自动放大；随时再点即可展开查看。",
      "On desktop, Hide Log / Chat folds away the right sidebar. In the campaign it shows Hide Eco Log. Tap again to reopen it."
    ],
    [
      "亲自试试折叠界面 →",
      "Try Folding the Panels →"
    ],
    [
      "实操演练 · 折叠日志与操作栏",
      "Practice · Fold Log & Actions"
    ],
    [
      "实操 1/2：请点击顶栏高亮的「收起日志/聊天」按钮，折叠右侧日志栏放大视野！",
      "Step 1/2: Tap the highlighted Hide Log / Chat button in the top bar to expand the island view!"
    ],
    [
      "实操 2/2：请点击高亮的「收起」按钮（或顶栏「收起操作栏」），折叠操作栏体验全屏生态岛视野！",
      "Step 2/2: Tap the highlighted Hide button (or Hide Actions in the top bar) to maximize the island view!"
    ],
    [
      "实操：日志已收起，请点击高亮的「收起」按钮（或顶栏「收起操作栏」），折叠操作栏体验全屏生态岛视野！",
      "The log is hidden. Now tap the highlighted Hide button (or Hide Actions in the top bar) to see the full island!"
    ],
    [
      "✨ 日志与操作栏均已折叠，生态岛视野已最大化！",
      "✨ Both log and actions are folded—full island view unlocked!"
    ],
    [
      "知道了，开始第 1 课",
      "Start Lesson 1"
    ],
    [
      "9人局构成与流程",
      "How a Nine-Player Match Works"
    ],
    [
      "基础教程 · 第 1 课 · 操控与 9 人局生态",
      "BASIC TUTORIAL · LESSON 1"
    ],
    [
      "欢迎登上《竞生岛》！先掌握操作手势与 9 人局节奏",
      "Welcome to the island"
    ],
    [
      "开始前请先记住本游戏最核心的交互方式（支持直接效果预览与随时取消）：",
      "You can preview an action before you commit."
    ],
    [
      "【手机端操作】长按技能按钮或目标卡牌 = 预览直接效果（随机判定以「?」显示）；短按 = 确定执行；再次短按已选按钮（或两次短按空白处）= 取消操作。",
      "Mobile: hold a skill or target card to preview its direct effect. A ? marks an uncertain result. Tap to confirm. Tap the selected action again or double-tap empty space to cancel."
    ],
    [
      "【电脑端操作】鼠标悬停技能按钮或目标卡牌 = 预览直接效果模拟（仅展示直接血量变化，不含灭绝动画）；再次点击已选按钮或按 Esc = 取消操作。",
      "Desktop: hover over a skill or target to preview HP changes. Click the selected action again or press Esc to cancel."
    ],
    [
      "【9 人局阵营】北岸 寄生虫×1、东崖 食肉动物×2、西谷 食草动物×3、南林 植物×3（初始 4 血，上限 6 血）。",
      "Factions: 1 parasite on the north shore, 2 carnivores on the east cliffs, 3 herbivores in the west valley, and 3 plants in the south forest. Everyone starts at 4 HP. The cap is 6 HP."
    ],
    [
      "【行动顺位】① 寄生虫 → ② 食肉动物 → ③ 食草动物 → ④ 植物（每人每回合最多 3 次主动操作）。",
      "Turn order: parasites, carnivores, herbivores, plants. Each player gets up to three active actions per round."
    ],
    [
      "知道了，体验残局 1/4：植物阵营",
      "Try Endgame 1/4 · Plants"
    ],
    [
      "AI-寄生虫",
      "AI Parasite"
    ],
    [
      "AI-食肉1",
      "AI Carnivore 1"
    ],
    [
      "AI-食肉2",
      "AI Carnivore 2"
    ],
    [
      "AI-食草1",
      "AI Herbivore 1"
    ],
    [
      "AI-食草2",
      "AI Herbivore 2"
    ],
    [
      "AI-食草3",
      "AI Herbivore 3"
    ],
    [
      "AI-植物2",
      "AI Plant 2"
    ],
    [
      "AI-植物3",
      "AI Plant 3"
    ],
    [
      "=== 板块一 · 残局 1/4：植物阵营（生态繁荣）===",
      "=== Lesson 1 · Endgame 1/4: Plants ==="
    ],
    [
      "当前3株植物均存活且已连续 2 回合结束时血量 ≥ 3（生态繁荣 2/3）。",
      "All three plants are alive and have ended two consecutive rounds at 3 HP or more. Prosperity: 2/3."
    ],
    [
      "你的回合：蕨类植物（植物）",
      "Your Turn · Fern"
    ],
    [
      "结束主动操作，回合末自动触发被动【光合作用】血量 +1。",
      "End your turn. Photosynthesis gives you 1 HP."
    ],
    [
      "残局 1/4 · 植物胜利",
      "Endgame 1/4 · Plant Victory"
    ],
    [
      "【植物残局】你的蕨类植物当前 2.5 血，另两株植物均为 4 血。点击高亮的「结束本回合」，在回合末触发【光合作用】回血达标！",
      "Your fern has 2.5 HP. The other two plants have 4. Tap End Turn to gain enough HP through Photosynthesis."
    ],
    [
      "请点击高亮的「结束本回合」按钮",
      "Please click the high-light \"End this round\" button"
    ],
    [
      "你(蕨类植物) 触发【光合作用】，血量 +1 → 3.5",
      "You (plants) triggered \"photosynthesis\", and the HP was +1 → 3.5."
    ],
    [
      "🎉 3株植物连续 3 回合血量 ≥ 3，触发【生态繁荣】，植物阵营集体获胜！",
      "🎉 All three plants stayed at 3 HP or more for three rounds. The plants win through Ecological Prosperity!"
    ],
    [
      "光合作用 +1 → 生态繁荣！",
      "Photosynthesis +1 → Ecological Prosperity"
    ],
    [
      "胜利结算 1/4 · 植物专属胜利（生态繁荣）",
      "ENDGAME 1/4 · PLANT VICTORY"
    ],
    [
      "恭喜达成「生态繁荣」，植物阵营集体获胜！",
      "Ecological Prosperity! The plants win together."
    ],
    [
      "回合末【光合作用】让你的血量从 2.5 升至 3.5（≥3），全部 3 株植物连续 3 回合保持 ≥3 血，触发植物专属胜利！",
      "Photosynthesis took your fern from 2.5 to 3.5 HP. All three plants have now met the 3 HP threshold for three rounds."
    ],
    [
      "植物专属胜利条件：场上所有 3 株植物连续 3 回合结束时血量均 ≥ 3，即集体获胜。",
      "Plant-specific winning conditions: all three plant-species in the field have a HP of ≥ 3 at the end of three consecutive matches, which is a collective win."
    ],
    [
      "注意：只要有任意 1 株植物灭绝，或任意植物发动「寄生特化」转变为寄生虫，【生态繁荣】将永久失效。",
      "Note: As long as any one plant species is extinct or any plant species is \"parasitic\" and transforms into parasites, \"ecological prosperity\" will be permanently void."
    ],
    [
      "植物是生态系统的初级生产者，通过叶绿体进行光合作用将光能转化为化学能。当植被群落持续茂盛时，整个岛屿便迎来了生态繁荣。",
      "Plants are primary producers. In chloroplasts, photosynthesis converts light energy into chemical energy. A thriving plant community supports the rest of the island."
    ],
    [
      "进入残局 2/4：食草动物",
      "Endgame 2/4 · Herbivore"
    ],
    [
      "残局 2/4 · 食草胜利",
      "Endgame 2/4 · Herbivore Victory"
    ],
    [
      "AI-植物1",
      "AI Plant 1"
    ],
    [
      "=== 板块一 · 残局 2/4：食草动物（通用胜利）===",
      "=== Lesson 1 · Endgame 2/4: Herbivore ==="
    ],
    [
      "场上其他 7 个物种均已灭绝，仅剩你（环节动物·食草）与最后 1 株 1 血的裸子植物！",
      "Seven species are extinct. Only you, an herbivorous annelid, and a 1 HP gymnosperm remain."
    ],
    [
      "你的回合：环节动物（食草动物）",
      "Your Turn · Herbivorous Annelid"
    ],
    [
      "食草动物捕食植物：成功使目标 -1 血、自身 +1 血。",
      "Feed on a plant. Target −1 HP, you +1 HP."
    ],
    [
      "结束行动",
      "End Turn"
    ],
    [
      "【食草残局】点击高亮的「捕食」按钮，再点击南林高亮的「裸子植物（1血）」卡牌完成最后一击！",
      "Choose Predation, then tap the highlighted 1 HP gymnosperm in the south forest."
    ],
    [
      "请先点击「捕食」，再点击高亮的裸子植物卡牌",
      "Choose Predation and select the gymnosperm."
    ],
    [
      "你(环节动物) 捕食 AI-植物2(裸子植物)，对方血量 -1 → 0 灭绝！自身 +1 → 5",
      "You fed on the gymnosperm. It goes extinct (1 → 0 HP). You gain 1 HP → 5."
    ],
    [
      "🎉 场上仅剩你独自存活，达成【通用胜利】！",
      "🎉 You're the last survivor—Universal Victory!"
    ],
    [
      "捕食最后一株植物 → 通用胜利！",
      "Last plant eaten → Universal Victory!"
    ],
    [
      "胜利结算 2/4 · 通用胜利（最后存活者）",
      "ENDGAME 2/4 · LAST SPECIES STANDING"
    ],
    [
      "恭喜达成「通用胜利」，成为岛屿最后的幸存者！",
      "You're the last species on the island!"
    ],
    [
      "食草动物没有专属捷径，需要凭借稳健生存与精准博弈笑到最后。",
      "Herbivores have no faction-specific win condition. Outlast everyone else to take the island."
    ],
    [
      "通用胜利条件：消灭其他所有物种，存活至最后的玩家获得最终胜利。",
      "Universal Victory: Eliminate every other species and be the last one standing."
    ],
    [
      "生态崩溃提醒：若植物全部灭绝而场上仍有其他动物，食草动物会在 3 回合后因食物链断裂而全体出局！本局因你已成为唯一存活者，优先判定通用胜利。",
      "Collapse warning: If all plants die while other animals remain, herbivores starve out in 3 rounds. Here, Universal Victory triggers first since you're the sole survivor."
    ],
    [
      "食草动物是连接植物与掠食者的初级消费者。在真实生态系统中，一旦植被彻底崩溃，依赖植物为生的食草动物也会迅速陷入饥荒与灭绝。",
      "Herbivores are primary consumers, linking plants to predators. When vegetation collapses, the animals that depend on it can quickly starve."
    ],
    [
      "进入残局 3/4：食肉动物",
      "Endgame 3/4 · Carnivore"
    ],
    [
      "残局 3/4 · 食肉胜利",
      "Endgame 3/4 · Carnivore Win"
    ],
    [
      "=== 板块一 · 残局 3/4：食肉动物（食肉专属胜利）===",
      "=== Basics 1 · Endgame 3/4: Carnivores ==="
    ],
    [
      "场上仅剩你（鸟类·食肉）、最后 1 名食草动物（节肢动物 1 血）与 2 株存活植物。",
      "You're a carnivorous bird. Only one 1 HP arthropod and two living plants remain."
    ],
    [
      "你的回合：鸟类（食肉动物）",
      "Your Turn · Carnivorous Bird"
    ],
    [
      "食肉动物捕食食草动物：成功使目标 -1 血、自身 +1 血。",
      "Hunt a herbivore. Target −1 HP, you +1 HP."
    ],
    [
      "【食肉残局】点击「捕食」，再点击西谷高亮的「节肢动物（1血）」，体验食肉动物的专属胜利！",
      "Choose Predation and tap the highlighted 1 HP arthropod. You'll win alongside the plants."
    ],
    [
      "请先点击「捕食」，再点击高亮的节肢动物卡牌",
      "Choose Predation and tap the highlighted arthropod."
    ],
    [
      "你(鸟类) 捕食 AI-食草1(节肢动物)，对方血量 -1 → 0 灭绝！自身 +1 → 5",
      "You (Bird) fed on AI-Herbivore 1 (Arthropod): target −1 → 0 (Extinct), you +1 → 5 HP."
    ],
    [
      "🎉 场上仅剩 1 名食肉动物 + 存活植物，触发【食肉动物专属胜利】，你与存活植物共同获胜！",
      "🎉 Only one carnivore and living plants remain! Carnivore Victory—you win alongside the plants!"
    ],
    [
      "捕食最后食草 → 食肉与植物共赢！",
      "The last herbivore falls. Carnivore and plants win!"
    ],
    [
      "胜利结算 3/4 · 食肉动物专属胜利",
      "ENDGAME 3/4 · CARNIVORE VICTORY"
    ],
    [
      "恭喜达成「食肉动物专属胜利」，与存活植物共同称霸岛屿！",
      "You and the surviving plants win!"
    ],
    [
      "食肉动物无法直接攻击植物，因此在淘汰所有竞争对手与食草动物后，只需留下自己（或自己+植物）即可立刻获胜。",
      "Carnivores can't attack plants directly. Eliminate the other carnivore, the herbivores, and any parasite to win alongside any survivors in the plant faction."
    ],
    [
      "食肉动物专属胜利条件：场上仅剩 1 名食肉动物，或 1 名食肉动物 + 任意植物时，该食肉动物与所有存活植物同时获胜。",
      "Carnivore Victory: When only 1 carnivore remains (or 1 carnivore + any plants), that carnivore and all living plants win together."
    ],
    [
      "生态崩溃提醒：若食草动物全部灭绝，但场上仍有 ≥2 名食肉动物或寄生虫未决出胜负，则食肉动物将在 3 回合后因食物枯竭而全体出局！",
      "Collapse warning: If all herbivores die while 2+ carnivores or parasites remain, carnivores starve out in 3 rounds."
    ],
    [
      "食肉动物位于食物链顶端，捕食行为间接抑制了食草动物对植被的啃食（生态学上的“营养级联效应”），因此游戏中食肉霸主与存活植物共享胜利。",
      "Carnivores can ease pressure on plants by eating herbivores. This indirect effect is a trophic cascade. In the game, plants share the last carnivore's victory."
    ],
    [
      "进入残局 4/4：寄生虫",
      "Endgame 4/4 · Parasite"
    ],
    [
      "残局 4/4 · 寄生虫胜利",
      "Endgame 4/4 · Parasite Win"
    ],
    [
      "AI-终宿主",
      "AI-Definitive Host"
    ],
    [
      "AI-中间宿主",
      "AI-Intermediate Host"
    ],
    [
      "=== 板块一 · 残局 4/4：寄生虫（寄生虫专属胜利）===",
      "=== Basics 1 · Endgame 4/4: Parasites ==="
    ],
    [
      "场上仅剩你（寄生虫）、终宿主（爬行类）与 1 血的中间宿主（软体动物）。",
      "Only you, your reptile definitive host, and a 1 HP mollusk intermediate host remain."
    ],
    [
      "你的回合：寄生虫（寄生虫）",
      "Your Turn · Parasite"
    ],
    [
      "捕食终宿主：自身+0.5、对方-0.5；捕食中间宿主：自身+0.5、对方-1。",
      "You gain 0.5 HP. A definitive host loses 0.5 HP, an intermediate host 1 HP."
    ],
    [
      "【寄生虫残局】点击「捕食宿主」，再点击西谷高亮的中间宿主「软体动物（1血）」，让场上只剩你与终宿主！",
      "Choose Feed on Host, then select the highlighted 1 HP mollusk in the west valley. You'll be left with only your definitive host."
    ],
    [
      "请先点击「捕食宿主」，再点击高亮的中间宿主（软体动物）",
      "Choose Feed on Host and tap the highlighted mollusk, your intermediate host."
    ],
    [
      "你(寄生虫) 捕食中间宿主 AI-中间宿主(软体动物)，对方 -1 → 0 灭绝！自身 +0.5 → 4.5",
      "You (Parasite) fed on AI-Intermediate Host (Mollusk): target −1 → 0 (Extinct), you +0.5 → 4.5 HP."
    ],
    [
      "🎉 场上仅剩唯一寄生虫及其终宿主、中间宿主全灭，达成【寄生虫专属胜利】！",
      "🎉 Only one parasite and its definitive host remain—Parasite Victory!"
    ],
    [
      "吞噬中间宿主 → 寄生虫专属胜利！",
      "Intermediate host down → Parasite Victory!"
    ],
    [
      "胜利结算 4/4 · 寄生虫专属胜利（板块一完成！）",
      "ENDGAME 4/4 · PARASITE VICTORY"
    ],
    [
      "恭喜达成「寄生虫专属胜利」，四阵营结算全部掌握！",
      "Parasite victory! You've seen all four endgames."
    ],
    [
      "场上只剩唯一寄生虫与它的终宿主，且中间宿主全部死亡时，寄生虫独自获胜！",
      "If the only survivors are one parasite and its definitive host, the parasite wins."
    ],
    [
      "寄生虫专属胜利：场上仅剩 1 名寄生虫 + 其终宿主且无存活中间宿主时直接获胜（双寄生虫时不触发；若全部宿主灭绝则寄生虫立刻出局）。",
      "Parasite Victory: Win immediately when only 1 parasite and its definitive host remain with no intermediate hosts (requires 1 parasite; if all hosts die, the parasite dies too)."
    ],
    [
      "补充（最高优先级）：若任意两名角色缔结「专性互利共生」，则同生共死，场上仅剩该对或其中一方达胜时双方共同胜利。",
      "Highest Priority: Obligate Mutualism partners live and die together, sharing victory if they're the last pair or either meets a win condition."
    ],
    [
      "下一步将进入【板块二：技能教学】，让你在无地质干扰的面对面对战中逐一上手核心技能！",
      "Next up: Basics 2 · Core Skills—hands-on drills with no geological interference."
    ],
    [
      "许多寄生虫（如吸虫、绦虫）在生活史中会先寄居在软体动物等“中间宿主”体内发育，再转移至脊椎动物“终宿主”体内成熟繁殖。",
      "Many flatworm parasites, including flukes and tapeworms, develop in intermediate hosts before reaching sexual maturity in a definitive host. Depending on the species, these can be mollusks and vertebrates, respectively."
    ],
    [
      "进入板块二：技能实战教学",
      "Practice Core Skills"
    ],
    [
      "技能教学导览",
      "Core Skills Guide"
    ],
    [
      "板块二 · 技能实战教学",
      "BASICS 2 · CORE SKILLS"
    ],
    [
      "1v1 面对面演练：亲手掌握四大阵营核心技能",
      "Four factions. Four practice matches."
    ],
    [
      "接下来的 4 场教学对局关闭了所有地质年代、瘟疫和地质事件，只有你与固定模式 AI 的操作会影响局面。请跟随高亮引导依次点击，点完所有教学技能后正好获得胜利！",
      "There are no geological periods, events, or plagues during these drills. Follow the highlights, try each skill, and take the win."
    ],
    [
      "第 1 局（植物）：学习【种间竞争】、【根系扩张】、【光合作用】与【竞争释放】。",
      "Match 1 (Plant): Learn Interspecific Competition, Root Expansion, Photosynthesis, and Competitive Release."
    ],
    [
      "第 2 局（寄生虫）：学习开局【繁殖】、【宿主转换】与【捕食宿主】。",
      "Match 2 (Parasite): Learn Reproduce, Host Switch, and Feed on Host."
    ],
    [
      "第 3 局（食草动物）：学习【绝地反击】、【育幼寄生】、【防御】、【心理战】、【自我清洁】与【迁徙】。",
      "Match 3 (Herbivore): Learn Last Stand, Brood Parasitism, Defend, Psychological Warfare, Self-Grooming, and Migrate."
    ],
    [
      "第 4 局（食肉动物）：学习【潜行伏击】与【捕食】，并揭开一个神秘伏笔！",
      "Match 4 (Carnivore): Learn Ambush and Predation—and uncover a twist!"
    ],
    [
      "开始第 1 局：植物技能实战",
      "Match 1 · Plants"
    ],
    [
      "陪练AI",
      "Practice AI"
    ],
    [
      "=== 板块二 · 第 1/4 局：植物技能教学（无地质环境）===",
      "=== Practice Match 1/4 · Plants ==="
    ],
    [
      "教学设定：你已满足连续 2 回合 ≥ 3 血，【根系扩张】已解锁！",
      "You kept at least 3 HP for two rounds. Root Expansion is unlocked."
    ],
    [
      "同阵营单方面发动，双方掷骰比大小：平局各-1；非平局大者-0.5，小者-1.5。",
      "Challenge a faction ally. Tie: each −1 HP. Otherwise high roll −0.5 HP, low roll −1.5 HP."
    ],
    [
      "植物特有：连续2回合≥3血解锁，目标植物-1血、自身+1血，冷却1回合。",
      "Plants only. Unlock after two rounds at 3 HP or more. Target −1 HP, you +1 HP. One-round cooldown."
    ],
    [
      "结束行动并触发光合作用 +1 血。",
      "End your turn and gain 1 HP through Photosynthesis."
    ],
    [
      "第 1/4 局 · 植物技能",
      "Match 1/4 · Plant Skills"
    ],
    [
      "步骤 1/3：点击「种间竞争」，再点击陪练 AI「裸子植物」，体验同阵营掷骰对决！",
      "Step 1/3 · Choose Interspecific Competition, then select the practice gymnosperm for a dice duel."
    ],
    [
      "请先点击「种间竞争」，再点击裸子植物卡牌",
      "Choose Interspecific Competition and select the gymnosperm."
    ],
    [
      "🎲 种间竞争掷骰：你掷出 6 点 vs 陪练AI 掷出 2 点！你 -0.5 → 3.5，对方 -1.5 → 1.5",
      "🎲 Interspecific Competition roll: You 6 vs. AI 2! You −0.5 → 3.5 HP, AI −1.5 → 1.5 HP."
    ],
    [
      "种间竞争：6 vs 2（大者-0.5 / 小者-1.5）",
      "Competition: 6 vs. 2 (High −0.5 / Low −1.5)"
    ],
    [
      "技能解析 · 种间竞争",
      "SKILL · INTERSPECIFIC COMPETITION"
    ],
    [
      "掷骰胜出！你仅损失 0.5 血，对手重创 -1.5 血",
      "You won the roll. You lose 0.5 HP, your opponent loses 1.5 HP."
    ],
    [
      "【种间竞争】只能对同阵营角色发动（植物打植物、食草打食草、食肉打食肉）。双方掷骰：平局各 -1；点数大者 -0.5，点数小者 -1.5。",
      "Challenge a member of your own faction. In a tie, both lose 1 HP. Otherwise the higher roll loses 0.5 HP and the lower roll loses 1.5 HP."
    ],
    [
      "同生态位的物种需要争夺阳光、领地与食物，竞争往往是两败俱伤的“消耗战”，但优势方能以较小代价压垮对手。",
      "Species that share a niche compete for sunlight, territory, or food. Both pay a cost, even if one gains the upper hand."
    ],
    [
      "学习下一个技能：根系扩张",
      "Practice Root Expansion"
    ],
    [
      "本回合已发动过种间竞争",
      "Already used Interspecific Competition this round."
    ],
    [
      "植物特有：目标植物 -1 血、自身 +1 血，冷却 1 回合。",
      "Plants only. Target −1 HP, you +1 HP. One-round cooldown."
    ],
    [
      "步骤 2/3：点击「根系扩张」，再点击陪练 AI「裸子植物」，抢夺土壤养分！",
      "Step 2/3 · Choose Root Expansion and tap the gymnosperm to take its resources."
    ],
    [
      "请先点击「根系扩张」，再点击裸子植物卡牌",
      "Choose Root Expansion and select the gymnosperm."
    ],
    [
      "🌱 你(蕨类植物) 发动【根系扩张】，自身 +1 → 4.5，陪练AI(裸子植物) -1 → 0.5！",
      "🌱 Your fern used Root Expansion (you +1 HP → 4.5, gymnosperm −1 HP → 0.5)."
    ],
    [
      "根系扩张：自身+1 / 对方-1",
      "Root Expansion: You +1 / Target −1"
    ],
    [
      "技能解析 · 根系扩张",
      "SKILL · ROOT EXPANSION"
    ],
    [
      "此消彼长！你回复 +1 血，对手仅剩 0.5 血",
      "You gained 1 HP. Your rival is down to 0.5."
    ],
    [
      "【根系扩张】是植物特有主动技：连续 2 回合血量 ≥ 3 即可解锁，指定另一植物 -1 血、自己 +1 血（冷却 1 回合）。",
      "Plants unlock Root Expansion by staying at 3 HP or above for two rounds. Deal 1 damage to another plant and gain 1 HP. One-round cooldown."
    ],
    [
      "植物通过向地下延伸庞大的根系网络，直接截流水分与矿物质，从而在竞争中压制邻近植物。",
      "Roots let plants reach water and minerals before their neighbors do."
    ],
    [
      "结束本回合触发光合作用",
      "End Turn and Photosynthesize"
    ],
    [
      "结束主动操作，回合末自动发动【光合作用】血量 +1。",
      "End your turn and gain 1 HP through Photosynthesis."
    ],
    [
      "步骤 3/3：点击「结束本回合」，触发被动【光合作用】并观察对手反扑！",
      "Step 3/3 · Choose End Turn to trigger Photosynthesis and watch the AI's move."
    ],
    [
      "请点击高亮的「结束本回合」",
      "Tap the highlighted End Turn button."
    ],
    [
      "☀️ 回合末触发【光合作用】，你(蕨类植物) 血量 +1 → 5.5",
      "☀️ End-of-round Photosynthesis: your Fern gains +1 → 5.5 HP."
    ],
    [
      "光合作用 +1",
      "Photosynthesis +1"
    ],
    [
      "🎲 陪练AI(裸子植物) 孤注一掷发动【种间竞争】：你 5 点 vs 对方 2 点！你 -0.5 → 5.0，对方 -1.5 → 0 灭绝！",
      "🎲 AI (Gymnosperm) gambles on Interspecific Competition: You 5 vs. AI 2! You −0.5 → 5.0 HP, AI −1.5 → 0 (Extinct)!"
    ],
    [
      "AI 种间竞争失利：5 vs 2 → 灭绝！",
      "AI loses Competition (5 vs. 2) → Extinct!"
    ],
    [
      "🌿 触发【竞争释放】：因你曾与灭绝的同阵营物种竞争，血量额外 +2 → 6（满血上限）！",
      "🌿 Competitive Release gives you 2 HP for outlasting a species you competed with. You're at the 6 HP cap."
    ],
    [
      "竞争释放 +2 → 胜利！",
      "Competitive Release +2 → Victory!"
    ],
    [
      "第 1/4 局胜利 · 植物技能与竞争释放",
      "MATCH 1/4 WON · PLANTS"
    ],
    [
      "对手灭绝，触发「竞争释放」并赢得胜利！",
      "Your rival is extinct. Competitive Release wins the day."
    ],
    [
      "你不仅体验了【种间竞争】【根系扩张】【光合作用】，还在对手灭绝瞬间触发了重要的被动机制——【竞争释放】！",
      "You used Competition, Root Expansion, and Photosynthesis. When your rival went extinct, you also gained HP through Competitive Release."
    ],
    [
      "竞争释放（被动）：同阵营有角色灭绝时，其他存活同阵营自动 +1 血；若曾与其进行过种间竞争，则改为 +2 血！",
      "When a faction ally goes extinct, surviving allies gain 1 HP. Gain 2 instead if you competed with that species."
    ],
    [
      "植物还拥有【释放毒素】【食肉者】【寄生特化】【迁徙】与【互利共生】等丰富策略，实战中悬停按钮即可随时查看。",
      "Plants also have Release Toxin, Carnivory, Parasitic Specialization, Migrate, and Mutualism—hover any button in a real match to read its rules."
    ],
    [
      "由于生物之间彼此争夺生存资源，当一方灭绝后，竞争对手的生存资源会随之扩张，这就是生态学中的“竞争释放”。",
      "When a competitor disappears, survivors can gain access to the resources it used. Ecologists call this competitive release."
    ],
    [
      "开始第 2 局：寄生虫技能实战",
      "Match 2 · Parasites"
    ],
    [
      "第 2/4 局 · 寄生虫技能",
      "Match 2/4 · Parasite Skills"
    ],
    [
      "陪练宿主A",
      "Host A"
    ],
    [
      "陪练宿主B",
      "Host B"
    ],
    [
      "=== 板块二 · 第 2/4 局：寄生虫技能教学（无地质环境）===",
      "=== Practice Match 2/4 · Parasites ==="
    ],
    [
      "寄生虫需要依托宿主生存，当前陪练宿主A(环节动物) 是你的初始终宿主。",
      "Parasites need hosts to survive. Host A (Annelid) is your starting definitive host."
    ],
    [
      "开局选项：是否执行【繁殖】？",
      "Opening Choice · Reproduce?"
    ],
    [
      "放弃本回合其他操作，下回合开始时血量 +2（冷却 2 回合）。",
      "End your turn and gain 2 HP next round. Two-round cooldown."
    ],
    [
      "跳过，进入常规行动",
      "Skip to Actions"
    ],
    [
      "进入常规主动操作阶段。",
      "Skip to your active actions."
    ],
    [
      "步骤 1/3：每回合开始会先弹出【繁殖/迁徙】开局选项。先点击高亮的「繁殖」体验蓄力回血！",
      "Step 1/3 · Reproduce or Migrate appear at the start of your turn. Choose Reproduce to recover HP next round."
    ],
    [
      "请点击高亮的「繁殖」按钮",
      "Please click on the high-light \"Reproduce\" button"
    ],
    [
      "🥚 你(寄生虫) 选择【繁殖】，放弃本回合其余操作，下回合将回复 +2 血！",
      "🥚 You (Parasite) chose Reproduce, ending your turn to gain +2 HP next round!"
    ],
    [
      "选择繁殖（下回合+2血）",
      "Reproduce (+2 HP next round)"
    ],
    [
      "技能解析 · 开局选项【繁殖】",
      "OPENING CHOICE · REPRODUCE"
    ],
    [
      "繁殖生效！但要留意寄生虫的饥饿机制",
      "You reproduced. Watch the starvation cost."
    ],
    [
      "除植物外所有角色都可在回合最开始选择【繁殖】（下回合 +2 血，直接结束本回合，冷却 2 回合）。",
      "Any non-plant can end its turn to reproduce and gain 2 HP next round. Two-round cooldown."
    ],
    [
      "寄生虫每 1 回合未捕食自身会 -1 血（动物则是连续 2 回合未捕食 -1 血）。本回合因选择繁殖未捕食，下回合先结算繁殖 +2、再抵消饥饿，净赚血量！",
      "Parasites lose 1 HP for every round without feeding. Other animals lose 1 HP after two. Reproducing gives you 2 HP next round, more than enough to offset starvation here."
    ],
    [
      "进入第 2 回合：学习宿主转换",
      "Round 2 · Host Switch"
    ],
    [
      "=== 第 2 回合开始 ===",
      "=== Round 2 Begins ==="
    ],
    [
      "🥚 繁殖生效 +2 血，抵消上回合未捕食 -1 血，当前血量 4。",
      "🥚 Reproduction +2 HP, starvation −1 HP. You now have 4 HP."
    ],
    [
      "每3回合可更换1次终宿主，原终宿主自动变为中间宿主。",
      "Switch definitive hosts every three rounds. The old host becomes an intermediate host."
    ],
    [
      "捕食终宿主+0.5/-0.5；捕食中间宿主+0.5/-1。",
      "Gain 0.5 HP per feed. Definitive host −0.5 HP, intermediate host −1 HP."
    ],
    [
      "步骤 2/3：点击「宿主转换」，再选择健康的新目标「陪练宿主B（节肢动物）」作为新终宿主！",
      "Step 2/3 · Choose Host Switch, then select Host B (Arthropod) as your new definitive host."
    ],
    [
      "请先点击「宿主转换」，再点击节肢动物卡牌",
      "Choose Host Switch, then tap the Arthropod card."
    ],
    [
      "🦠 你(寄生虫) 发动【宿主转换】：节肢动物成为新终宿主，原终宿主环节动物转为中间宿主！",
      "🦠 Host Switch: Arthropod becomes your definitive host; Annelid becomes an intermediate host!"
    ],
    [
      "宿主转换 → 节肢动物成为终宿主",
      "Host Switch → Arthropod is Definitive Host"
    ],
    [
      "技能解析 · 宿主转换",
      "SKILL · HOST SWITCH"
    ],
    [
      "转换成功！现在你同时拥有终宿主与中间宿主",
      "You now have a definitive and an intermediate host"
    ],
    [
      "【宿主转换】每 3 回合可使用一次，能帮你把健康的新目标绑定为终宿主，并将原终宿主降级为中间宿主（捕食中间宿主伤害更高，达 -1 血）。",
      "Every three rounds you can choose a new definitive host. The old host becomes an intermediate host, which takes 1 HP damage when you feed."
    ],
    [
      "终宿主是寄生虫得以长久寄生与获胜的依傍，绝不能轻易让终宿主灭绝；而利用【宿主转换】淘汰残血中间宿主，正是寄生虫的致胜之道！",
      "Keep your definitive host healthy. This time, removing the weakened intermediate host will leave you with the winning board."
    ],
    [
      "最后一步：捕食中间宿主获胜",
      "Feed on the Intermediate Host"
    ],
    [
      "步骤 3/3：点击「捕食宿主」，选择 1 血的中间宿主「环节动物」，精准收割获胜！",
      "Step 3/3 · Choose Feed on Host and target the 1 HP annelid to win."
    ],
    [
      "请先点击「捕食宿主」，再点击 1 血的环节动物（中间宿主）",
      "Choose Feed on Host and tap the 1 HP annelid, your intermediate host."
    ],
    [
      "🦠 你(寄生虫) 捕食中间宿主(环节动物)：自身 +0.5 → 4.5，对方 -1 → 0 灭绝！",
      "🦠 You fed on the intermediate host (Annelid): you +0.5 → 4.5 HP, target −1 → 0 (Extinct)!"
    ],
    [
      "🎉 场上仅剩你与终宿主且中间宿主全灭，触发【寄生虫专属胜利】！",
      "🎉 Only you and your definitive host remain—Parasite Victory!"
    ],
    [
      "捕食中间宿主 → 寄生虫胜利！",
      "Intermediate host down → Parasite Victory!"
    ],
    [
      "第 2/4 局胜利 · 寄生虫技能掌握",
      "MATCH 2/4 WON · PARASITE"
    ],
    [
      "完美控场！寄生虫的核心循环已全部学会",
      "That's the parasite's winning sequence"
    ],
    [
      "通过「繁殖续航 → 宿主转换保护终宿主 → 捕食中间宿主清场」，你打出了教科书般的寄生虫致胜节奏。",
      "You reproduced, switched hosts, and finished the weakened intermediate host."
    ],
    [
      "开始第 3 局：食草动物技能实战",
      "Match 3 · Herbivores"
    ],
    [
      "第 3/4 局 · 食草动物技能",
      "Match 3/4 · Herbivore Skills"
    ],
    [
      "=== 板块二 · 第 3/4 局：食草动物技能教学（无地质环境）===",
      "=== Practice Match 3/4 · Herbivores ==="
    ],
    [
      "食肉动物顺位靠前！陪练AI(鸟类) 对你发动了【捕食】！",
      "Carnivores act first! The practice AI (Bird) attacks you!"
    ],
    [
      "遭到食肉动物捕食！请选择应对方式",
      "A carnivore attacks! Choose a response."
    ],
    [
      "陪练AI(鸟类·食肉) 正在捕食你！食草动物可选择【防御】或放弃防御发动【绝地反击】。",
      "The AI Bird is attacking! Herbivores can Defend, or skip defense to trigger Last Stand."
    ],
    [
      "防御（25%免伤/50%-1/25%-2）",
      "Defend (25% no damage / 50% −1 / 25% −2)"
    ],
    [
      "绝地反击（自身-2，对方不回血，下回合解锁心理战）",
      "Last Stand (you −2 HP, predator gains nothing)"
    ],
    [
      "步骤 1/5：面对食肉动物捕食，先在弹窗中点击高亮的「绝地反击」，解锁强力反制技！",
      "Step 1/5 · Choose the highlighted Last Stand in the dialog to unlock a strong counter!"
    ],
    [
      "本步请先点击「绝地反击」体验其效果",
      "Click on Last Stand to see the results."
    ],
    [
      "⚡ 你发动【绝地反击】：自身 -2 → 2 血，陪练AI(鸟类) 未能回血，并解锁针对它的【心理战】（下回合可用）！",
      "⚡ Last Stand! You −2 → 2 HP. The AI Bird gains no HP, and you unlock Psychological Warfare against it next round!"
    ],
    [
      "绝地反击！解锁心理战",
      "Last Stand! Psychological Warfare unlocked"
    ],
    [
      "技能解析 · 绝地反击",
      "REACTION · LAST STAND"
    ],
    [
      "以伤换权！阻止对方回血并解锁【心理战】",
      "Take a hit to deny the predator a meal"
    ],
    [
      "食草动物被捕食时，【防御】与【绝地反击】二选一。发动【绝地反击】虽然自己承受 -2 血，但能让捕食者无法回血，并从下回合起解锁针对该食肉动物的【心理战】。",
      "When attacked, an herbivore can choose Defend or Last Stand. Last Stand costs 2 HP, prevents the predator from healing, and unlocks Psychological Warfare against it next round."
    ],
    [
      "自然界中许多食草动物（如羚羊、豪猪）在绝境下会拼死反抗，虽可能负伤，却能给掠食者留下强烈威慑阴影。",
      "Cornered prey, such as antelope or porcupines, may fight back at considerable cost. An unpleasant encounter can deter a predator from trying again."
    ],
    [
      "轮到你行动：学习育幼寄生",
      "Practice Brood Parasitism"
    ],
    [
      "你的回合：节肢动物（食草动物）",
      "Your Turn · Herbivorous Arthropod"
    ],
    [
      "动物间发动：若你下回合未受任何伤害，2回合后自身 +2 血、目标 -1 血。",
      "Animals only. Take no damage next round and the effect resolves in two rounds. You +2 HP, target −1 HP."
    ],
    [
      "步骤 2/5：点击「育幼寄生」，再点击东崖的陪练 AI「鸟类」，埋下延迟反击！",
      "Step 2/5 · Choose Brood Parasitism, then tap the AI Bird on the east cliffs to plant a delayed strike!"
    ],
    [
      "请先点击「育幼寄生」，再点击鸟类卡牌",
      "Choose Brood Parasitism, then tap the Bird card."
    ],
    [
      "🥚 你对陪练AI(鸟类) 发动【育幼寄生】：若第 2 回合你未受伤，将在第 3 回合开始时自身 +2、对方 -1！",
      "🥚 Brood Parasitism planted on AI (Bird): stay unharmed in Round 2 to gain +2 HP and deal −1 HP at the start of Round 3!"
    ],
    [
      "埋下育幼寄生（2回合后生效）",
      "Brood Parasitism planted (2 rounds)"
    ],
    [
      "技能解析 · 育幼寄生",
      "SKILL · BROOD PARASITISM"
    ],
    [
      "已埋下【育幼寄生】！只要下回合不受伤就能大赚",
      "Now make it through the next round unharmed"
    ],
    [
      "【育幼寄生】可在任意动物之间发动：只要你在下一回合未受到任何伤害（成功防御免伤也算未受伤），2 回合后就会自动生效：自身 +2 血、目标 -1 血。",
      "Use Brood Parasitism on another animal. If you take no damage throughout the next round, in two rounds you gain 2 HP and the target loses 1 HP. A defense that blocks all damage counts as unharmed."
    ],
    [
      "生物学上称作“巢寄生”或“育幼寄生”，典型代表是杜鹃将蛋产在宿主鸟巢中，由对方代为孵化和哺育，从而节省自身繁殖成本。",
      "Known in biology as brood parasitism, a classic example is the cuckoo laying its eggs in a host bird's nest so the host incubates and raises the chick, saving the parasite the cost of parental care."
    ],
    [
      "进入第 2 回合：体验防御",
      "Round 2 · Defend"
    ],
    [
      "陪练AI(鸟类) 再次对你发动【捕食】！",
      "The practice bird attacks again!"
    ],
    [
      "遭到捕食！这次请选择【防御】",
      "You're under attack. Select Defend."
    ],
    [
      "防御概率：25% 免伤且对方捕食失败 / 50% 扣 1 血 / 25% 扣 2 血。（教学假判定将触发 25% 完美防御）",
      "Defend odds: 25% no damage (blocks feeding) / 50% −1 HP / 25% −2 HP. (This drill triggers the 25% perfect defense.)"
    ],
    [
      "防御（25%免伤并令对方捕食失败）",
      "Defend (25% chance to evade and block feeding)"
    ],
    [
      "步骤 3/5：在弹窗中点击高亮的「防御」，保护你的育幼寄生不被打断！",
      "Step 3/5 · Choose the highlighted Defend in the dialog to protect your Brood Parasitism!"
    ],
    [
      "请点击高亮的「防御」按钮",
      "Tap the highlighted Defend button."
    ],
    [
      "🛡️ 完美防御！你未受任何伤害，陪练AI(鸟类) 捕食失败！（已连续 1 回合未成功捕食）",
      "🛡️ Perfect defense! Zero damage taken—the AI Bird's attack failed (1 missed meal)."
    ],
    [
      "防御成功！无伤挡下捕食",
      "Defended! Zero damage taken"
    ],
    [
      "技能解析 · 防御",
      "REACTION · DEFEND"
    ],
    [
      "防御成功！你毫发无伤，对方还记了一次捕食失败",
      "Perfect defense. The predator goes hungry."
    ],
    [
      "成功触发 25% 完美防御时，不仅自己 0 伤害（保住了育幼寄生），对方还会被判定为「捕食失败」——动物只要连续 2 回合不捕食或捕食失败，就会因饥饿 -1 血！",
      "A perfect defense has a 25% chance here. You took no damage and kept Brood Parasitism active. The attack also counts as a missed meal. Two missed rounds cost the predator 1 HP."
    ],
    [
      "轮到你行动：发动心理战",
      "Use Psychological Warfare"
    ],
    [
      "指定曾被你绝地反击过且血量 > 2 的食肉动物，使其下回合无法捕食你（冷却1回合）。",
      "Stop a carnivore you countered with Last Stand from attacking you next round. It must have more than 2 HP. One-round cooldown."
    ],
    [
      "所有动物可用：下回合免疫寄生虫捕食。",
      "Animals only. Blocks parasite predation next round."
    ],
    [
      "步骤 4/5：点击「心理战」并选中陪练 AI「鸟类」，封锁它下回合的捕食！",
      "Step 4/5 · Choose Psychological Warfare and target the AI Bird to block its attack next round!"
    ],
    [
      "请先点击「心理战」，再点击鸟类卡牌",
      "Choose Psychological Warfare, then tap the Bird card."
    ],
    [
      "🧠 你对陪练AI(鸟类) 发动【心理战】，第 3 回合它无法再捕食你！",
      "🧠 Psychological Warfare used on AI (Bird)! It can't attack you in Round 3."
    ],
    [
      "心理战！封锁下回合捕食",
      "Psychological Warfare! Attack blocked"
    ],
    [
      "=== 第 3 回合开始 ===",
      "=== Round 3 Begins ==="
    ],
    [
      "🐣 【育幼寄生】生效！你血量 +2 → 4，陪练AI(鸟类) -1 → 2！",
      "🐣 Brood Parasitism resolves. You gain 2 HP → 4. The bird loses 1 HP → 2."
    ],
    [
      "🧠 陪练AI(鸟类) 受【心理战】影响本回合无法捕食，连续 2 回合未觅食触发饥饿 -1 → 1 血！",
      "🧠 Blocked by Psychological Warfare, the AI Bird goes 2 rounds without feeding—Starvation −1 → 1 HP!"
    ],
    [
      "育幼寄生生效(+2/-1) + 对方饥饿-1",
      "Brood Parasitism (+2/−1 HP) · Starvation (rival −1 HP)"
    ],
    [
      "技能联动 · 心理战 + 育幼寄生 + 饥饿机制",
      "SKILL COMBO · PARASITISM, WARFARE & STARVATION"
    ],
    [
      "连招大成！对手被心理战封锁，饥饿掉至 1 血！",
      "Your rival missed another meal and fell to 1 HP"
    ],
    [
      "你的【育幼寄生】回复 +2 并打掉对手 1 血，紧接着【心理战】让对手连续 2 回合无法捕食，触发饥饿再扣 1 血（剩 1 血）！另外，所有动物还拥有【自我清洁】（下回合防寄生虫捕食）。",
      "Brood Parasitism gave you 2 HP and dealt 1 damage. Psychological Warfare denied your rival a meal twice, costing it another HP through starvation. Animals can also use Self-Grooming to avoid parasite predation next round."
    ],
    [
      "最后一步：体验开局【迁徙】并获胜",
      "Finish with Migrate"
    ],
    [
      "开局选项：体验【迁徙】",
      "Opening Choice · Migrate"
    ],
    [
      "放弃本回合常规操作：未来3回合不能被指定为寄生虫新目标；若已被寄生则下回合免寄生捕食且+3血。",
      "End your turn and avoid becoming a new parasite host for three rounds. If you're already a host, gain 3 HP and avoid parasite attacks next round."
    ],
    [
      "进入常规行动",
      "Skip to your active actions."
    ],
    [
      "步骤 5/5：点击开局选项「迁徙」，安全度过回合，看饥饿的对手如何收场！",
      "Step 5/5 · Choose Migrate at the start of the turn and watch your starving rival collapse!"
    ],
    [
      "请点击高亮的「迁徙」按钮",
      "Please click the highlighted \"Migrate\" button"
    ],
    [
      "🌊 你发动【迁徙】，获得 3 回合防寄生护盾！",
      "🌊 You used Migrate and gained a 3-round parasite shield!"
    ],
    [
      "迁徙护盾（3回合防新寄生）",
      "Migration Shield (3 Rounds)"
    ],
    [
      "=== 第 4 回合开始 ===",
      "=== Round 4 Begins ==="
    ],
    [
      "陪练AI(鸟类) 饥肠辘辘扑空，连续未成功捕食再次触发饥饿 -1 → 0 灭绝！",
      "The starving AI Bird misses another meal and starves to extinction (−1 → 0 HP)!"
    ],
    [
      "🎉 你依靠防御与策略拖垮掠食者，获得【通用胜利】！",
      "🎉 You outlasted the predator with defense and strategy—Universal Victory!"
    ],
    [
      "掠食者饥饿灭绝 → 食草动物胜利！",
      "Predator starved → Herbivore Victory!"
    ],
    [
      "第 3/4 局胜利 · 食草动物技能掌握",
      "MATCH 3/4 WON · HERBIVORES"
    ],
    [
      "以柔克刚！食草动物生存套路全部上手",
      "You can outlast a predator without biting back"
    ],
    [
      "食草动物虽然不能直接反杀食肉动物，但通过【绝地反击 → 心理战 → 防御 → 育幼寄生 → 迁徙/自我清洁】的组合，完全能逼迫掠食者陷入饥饿危机。",
      "Last Stand and Psychological Warfare deny meals. Defend can stop damage while Brood Parasitism takes effect. Use Migrate or Self-Grooming against parasites."
    ],
    [
      "开始第 4 局：食肉动物（哺乳类）",
      "Match 4 · Carnivores"
    ],
    [
      "第 4/4 局 · 食肉动物技能",
      "Match 4/4 · Carnivore Skills"
    ],
    [
      "=== 板块二 · 第 4/4 局：食肉动物技能教学（无地质环境）===",
      "=== Practice Match 4/4 · Carnivores ==="
    ],
    [
      "本局你扮演【哺乳类·食肉】，面对 5 血的【两栖类·食草】。",
      "You play a carnivorous mammal facing a 5 HP herbivorous amphibian."
    ],
    [
      "你的回合：哺乳类（食肉动物）",
      "Your Turn · Carnivorous Mammal"
    ],
    [
      "食肉动物特有：放弃本回合捕食，暗中锁定一名食草动物；下回合对其捕食固定造成 -3 血、自身 +2 血，无视防御/绝地反击/飞行/贝壳（冷却1回合）。",
      "Carnivores only. Skip feeding and mark a herbivore in secret. Attack next round for 3 HP damage and heal 2 HP, bypassing Defend, Last Stand, Flight, and Shell. One-round cooldown."
    ],
    [
      "捕食食草动物。",
      "Hunt an herbivore."
    ],
    [
      "步骤 1/3：先点击食肉专属技能「潜行伏击」，暗中锁定西谷的「两栖类」！其他玩家看不到你的伏击标记。",
      "Step 1/3 · Choose Ambush and secretly target the Amphibian in the west valley! Other players can't see your mark."
    ],
    [
      "请先点击「潜行伏击」，再点击两栖类卡牌",
      "Choose Ambush, then tap the Amphibian card."
    ],
    [
      "🥷 你暗中对陪练AI(两栖类) 发动了【潜行伏击】（仅自己可见），下回合捕食将造成致命一击！",
      "🥷 You secretly marked AI (Amphibian) with Ambush (private)—strike next round for massive damage!"
    ],
    [
      "潜行伏击已暗中锁定目标",
      "Ambush target locked in secret"
    ],
    [
      "技能解析 · 潜行伏击",
      "SKILL BREAKDOWN · AMBUSH"
    ],
    [
      "暗中锁定成功！下回合将打出破防重击",
      "Target marked. Strike next round."
    ],
    [
      "【潜行伏击】放弃本回合捕食，换取下回合对目标的强力偷袭：固定造成 -3 血、自身 +2 血，并且完全无视对方的防御、绝地反击、鸟类飞行、环节闪避与软体动物贝壳（仅会被心理战打断）。",
      "Ambush trades this round's meal for a stronger hit next round. Deal 3 damage and gain 2 HP, bypassing defenses and dodges. Psychological Warfare can stop it."
    ],
    [
      "进入第 2 回合：发动伏击捕食",
      "Round 2 · Spring the Ambush"
    ],
    [
      "你的回合：哺乳类（潜行伏击已就绪！）",
      "Your Turn · Ambush Ready"
    ],
    [
      "触发潜行伏击：固定对目标造成 -3 血、自身 +2 血！",
      "Spring Ambush. Target −3 HP, you +2 HP."
    ],
    [
      "步骤 2/3：潜行伏击已就绪！点击「捕食」→ 点击「两栖类」，打出 -3 血爆发！",
      "Step 2/3 · Ambush is ready. Choose Predation and target the amphibian for 3 damage."
    ],
    [
      "请先点击「捕食」，再点击两栖类卡牌",
      "Choose Predation and select the amphibian."
    ],
    [
      "🥷 【潜行伏击】爆发！你对陪练AI(两栖类) 造成 3 点破防伤害（5 → 2），自身回复 +2 → 6！",
      "🥷 Ambush hits! You deal 3 armor-piercing damage to AI (Amphibian) (5 → 2 HP) and heal +2 → 6 HP!"
    ],
    [
      "潜行伏击爆发！-3血 / 自身+2",
      "Ambush! Target −3 HP / You +2 HP"
    ],
    [
      "效果解析 · 伏击爆发",
      "OUTCOME · AMBUSH"
    ],
    [
      "重创对手！现在对手只剩 2 血，进入下回合收尾",
      "Your prey is down to 2 HP. Finish the job next round."
    ],
    [
      "潜行伏击直接打掉对手 3 点血量且让你回到满血 6 点。下回合伏击处于冷却中，我们用一次普通【捕食】试试看会发生什么！",
      "Ambush dealt 3 damage and brought you to the 6 HP cap. It's on cooldown next round, so try ordinary Predation."
    ],
    [
      "进入第 3 回合：普通捕食",
      "Round 3 · Predation"
    ],
    [
      "普通捕食食草动物。",
      "Use ordinary Predation on a herbivore."
    ],
    [
      "步骤 3/3：点击普通「捕食」→ 点击 2 血的「两栖类」，仔细观察本次伤害数值！",
      "Step 3/3 · Choose Predation and select the 2 HP amphibian. Watch the damage."
    ],
    [
      "🐺 你(哺乳类) 普通捕食陪练AI(两栖类·脊椎动物)，触发哺乳类天赋伤害 +1，共造成 -2 血 → 0 灭绝！",
      "🐺 Your Mammal attacks AI (Amphibian · Vertebrate). Talent (+1 vs. Vertebrates) deals −2 → 0 HP (Extinct)!"
    ],
    [
      "🎉 你击败了对手，完成全部技能教学！",
      "🎉 Rival defeated! All core skill drills complete!"
    ],
    [
      "哺乳类捕食脊椎动物：-2 血！",
      "Mammal against vertebrate: −2 HP!"
    ],
    [
      "悬念伏笔 · 板块二完成！",
      "BASICS 2 COMPLETE · ONE MORE QUESTION"
    ],
    [
      "等等！刚才普通捕食为什么直接扣了对手 2 点血？",
      "Why did ordinary Predation deal 2 damage?"
    ],
    [
      "此前几次普通捕食操作都是令对方 -1 血，但刚才你扮演的【哺乳类】并没有使用潜行伏击，却通过普通捕食直接让【两栖类（脊椎动物）】掉了 2 血并瞬间灭绝！\n\n为什么哺乳类捕食脊椎动物会导致伤害 +1？这就涉及到各个物种特有的【天赋】与开局随机分配的【属性】了！",
      "Ordinary predation usually deals 1 HP damage. But your mammal just took out a 2 HP vertebrate with a single normal attack.\n\nMammals deal 1 extra damage to vertebrates. That's a species talent. Each species has its own, along with two randomly assigned starting traits."
    ],
    [
      "此前几次普通捕食操作都是令对方 -1 血，但刚才你扮演的【哺乳类】并没有使用潜行伏击，却通过普通捕食直接让【两栖类（脊椎动物）】掉了 2 血并瞬间灭绝！",
      "Earlier ordinary attacks dealt 1 damage. Yet your Mammal didn't use Ambush and still dealt 2 damage to the Amphibian (a Vertebrate), wiping it out!"
    ],
    [
      "为什么哺乳类捕食脊椎动物会导致伤害 +1？这就涉及到各个物种特有的【天赋】与开局随机分配的【属性】了！",
      "Why did your Mammal deal +1 damage to a Vertebrate? That's where species Talents and starting Traits come in!"
    ],
    [
      "揭晓答案：进入板块三（天赋与属性）",
      "Reveal the Answer: Basics 3 (Talents & Traits)"
    ],
    [
      "典型天赋实操 1/4 · 两栖与哺乳",
      "Talent Drill 1/4 · Amphibian & Mammal"
    ],
    [
      "食肉",
      "Carnivore"
    ],
    [
      "=== 板块三 · 物种天赋与属性：演练 1/4（两栖类 & 哺乳类）===",
      "=== Basics 3 · Talent Drill 1/4 (Amphibian & Mammal) ==="
    ],
    [
      "板块三 · 物种天赋与属性",
      "BASICS 3 · TALENTS & TRAITS"
    ],
    [
      "每个物种都有源自真实生物学的独特天赋！",
      "Every species has a talent rooted in real biology!"
    ],
    [
      "《竞生岛》共有 12 种生物，你无需死记硬背——随时将鼠标悬停在任意物种卡牌或技能按钮上（手机端点击卡牌/长按技能），就能立刻查看完整天赋与规则！\n\n先揭晓刚才的伏笔：【哺乳类】捕食脊椎动物伤害 +1，而【两栖类】捕食无脊椎动物伤害 +1。现在你扮演两栖类，亲自试试捕食 2 血的无脊椎动物（节肢动物）！",
      "Hover over any species card or skill to read its talent and rules. On mobile, tap the card or hold the skill.\n\nMammals deal 1 extra damage to vertebrates. Amphibians deal 1 extra damage to invertebrates. You're an amphibian now. Try attacking the 2 HP arthropod."
    ],
    [
      "《竞生岛》共有 12 种生物，你无需死记硬背——随时将鼠标悬停在任意物种卡牌或技能按钮上（手机端点击卡牌/长按技能），就能立刻查看完整天赋与规则！",
      "Isle of Selection has 12 species—no memorization needed. Hover any card or skill (on mobile, tap a card or hold a skill) to view its full talent and rules!"
    ],
    [
      "先揭晓刚才的伏笔：【哺乳类】捕食脊椎动物伤害 +1，而【两栖类】捕食无脊椎动物伤害 +1。现在你扮演两栖类，亲自试试捕食 2 血的无脊椎动物（节肢动物）！",
      "Mammals deal 1 extra damage to vertebrates. Amphibians deal 1 extra damage to invertebrates. Switch to the amphibian and attack the 2 HP arthropod."
    ],
    [
      "两栖类是最早登陆的脊椎动物，以昆虫、节肢等无脊椎动物为主要猎物；哺乳类拥有高效恒温代谢与发达神经系统，在捕食脊椎动物时极具统治力。",
      "Amphibians were the first vertebrates on land, preying mainly on insects and other invertebrates. Mammals, with endothermy and advanced nervous systems, dominate vertebrate prey."
    ],
    [
      "实操验证：两栖类捕食无脊椎",
      "Drill: Amphibian vs. Invertebrate"
    ],
    [
      "天赋演练：两栖类（可先悬停卡牌查看天赋）",
      "Talent Practice · Amphibian"
    ],
    [
      "两栖类天赋：捕食无脊椎动物（软体/环节/节肢）基础伤害 +1（即 -2 血）！",
      "Amphibian talent: +1 damage against mollusks, annelids, and arthropods (2 damage total)."
    ],
    [
      "小提示：鼠标悬停任意卡牌可查看天赋！请点击「捕食」→ 选中 2 血的「节肢动物（无脊椎）」。",
      "Hover over any card to see its talent. Choose Predation and select the 2 HP arthropod."
    ],
    [
      "请点击「捕食」并选择节肢动物卡牌",
      "Choose Predation and select the arthropod."
    ],
    [
      "🐸 你(两栖类) 触发天赋【捕食无脊椎伤害+1】，对节肢动物造成 -2 血直接淘汰！",
      "🐸 Your amphibian dealt 2 HP to the arthropod. It went extinct!"
    ],
    [
      "两栖天赋生效：-2 血！",
      "Amphibian Talent: −2 HP!"
    ],
    [
      "典型天赋实操 2/4 · 爬行类羊膜卵",
      "Talent Drill 2/4 · Reptile Amniotic Egg"
    ],
    [
      "食草",
      "Herbivore"
    ],
    [
      "=== 天赋演练 2/4：爬行类【羊膜卵】===",
      "=== Talents 2/4 · Amniotic Egg ==="
    ],
    [
      "陪练AI(哺乳类) 对你发动捕食，你的爬行类血量降至 2 血（进入濒死状态 ≤ 2）！",
      "The AI Mammal attacks! Your Reptile drops to 2 HP (near extinction: ≤ 2 HP)!"
    ],
    [
      "濒死触发！是否孵化【羊膜卵】？",
      "You're close to extinction. Hatch your Amniotic Egg?"
    ],
    [
      "你的爬行类血量已降至 2（≤2 濒死线）。爬行类专属被动：整局游戏限 1 次，可随时孵化羊膜卵，立刻回复 +3 血！",
      "Your Reptile is at 2 HP (≤ 2). Reptile Passive (once per match): hatch your Amniotic Egg anytime for +3 HP!"
    ],
    [
      "孵化羊膜卵（立刻 +3 血）",
      "Hatch Amniotic Egg (+3 HP)"
    ],
    [
      "爬行类进入濒死状态（≤2血）！点击弹窗中「孵化羊膜卵」，体验绝地回血！",
      "Your reptile is at 2 HP or less. Choose Hatch Amniotic Egg to recover."
    ],
    [
      "请点击高亮的「孵化羊膜卵」按钮",
      "Tap the highlighted Hatch Amniotic Egg button."
    ],
    [
      "🥚 你(爬行类) 孵化【羊膜卵】，血量 +3 → 5！绝处逢生！",
      "🥚 You (Reptile) hatched your Amniotic Egg: +3 → 5 HP! Back from the brink!"
    ],
    [
      "孵化羊膜卵 +3 血！",
      "Amniotic Egg hatched (+3 HP)!"
    ],
    [
      "天赋解析 · 爬行类【羊膜卵】",
      "TALENT · REPTILE AMNIOTIC EGG"
    ],
    [
      "瞬间回血 +3！爬行类的保命王牌",
      "+3 HP in a pinch—the Reptile's trump card"
    ],
    [
      "只要爬行类血量降到 ≤ 2（无论是否在自己回合内），都会弹出【孵化羊膜卵】选项，一次性回复 +3 血（整局限 1 次）。",
      "At 2 HP or less, a reptile can hatch its amniotic egg to gain 3 HP, even during another species' turn. Once per match."
    ],
    [
      "爬行类是地球上最早的羊膜动物，羊膜卵自带羊水与坚韧保护壳，彻底摆脱了繁殖对水环境的限制，因此在演化史上实现了真正的陆地征服。",
      "Reptiles were Earth's earliest amniotes. Enclosed in amniotic fluid and a tough protective shell, the amniotic egg freed reproduction from water—achieving the true conquest of land in evolutionary history."
    ],
    [
      "下一个天赋：软体动物【贝壳】",
      "Next Talent · Shell"
    ],
    [
      "典型天赋实操 3/4 · 软体动物贝壳",
      "Talent Drill 3/4 · Mollusk Shell"
    ],
    [
      "=== 天赋演练 3/4：软体动物【贝壳】===",
      "=== Talents 3/4 · Shell ==="
    ],
    [
      "上一回合你未受到任何伤害，软体动物自动制造了【贝壳】护盾（卡牌上可见“贝壳”徽章）。",
      "You took no damage last round, so your Mollusk grew a Shell (look for the Shell badge on your card)."
    ],
    [
      "天赋演练 3/4 · 软体动物【贝壳】",
      "TALENTS 3/4 · MOLLUSK SHELL"
    ],
    [
      "先看看你卡牌上的「贝壳」状态徽章！",
      "Look for the Shell badge on your card"
    ],
    [
      "软体动物只要本回合未受到任何伤害，回合末就会自动造出一枚【贝壳】，在下回合免费抵御任意一次伤害（包括捕食、地质灾害或瘟疫！仅潜行伏击可绕过，且贝壳会保留）。\n\n点击下方按钮，看陪练 AI 攻击你的贝壳会发生什么！",
      "A mollusk that takes no damage all round grows a Shell at the end. It blocks one hit next round, including a disaster or plague. Ambush bypasses the Shell, leaving it intact.\n\nContinue to see what happens when the practice AI attacks."
    ],
    [
      "软体动物只要本回合未受到任何伤害，回合末就会自动造出一枚【贝壳】，在下回合免费抵御任意一次伤害（包括捕食、地质灾害或瘟疫！仅潜行伏击可绕过，且贝壳会保留）。",
      "An unharmed mollusk grows a Shell at the end of the round. It blocks one hit the next round, including an event or plague. Ambush bypasses it, leaving it intact."
    ],
    [
      "点击下方按钮，看陪练 AI 攻击你的贝壳会发生什么！",
      "Continue to see the practice AI attack."
    ],
    [
      "软体动物（如贝类、鹦鹉螺）的外套膜能分泌碳酸钙形成坚硬贝壳，是寒武纪以来最经典的防御演化策略之一。",
      "The mantle of a mollusk can secrete calcium carbonate to build a protective shell. This form of defense dates back to the Cambrian."
    ],
    [
      "让陪练 AI 发动捕食测试贝壳",
      "Test the Shell"
    ],
    [
      "🐚 陪练AI(鸟类) 发动捕食，你的软体动物触发【贝壳】完全抵御了本次伤害！（0 伤害）",
      "🐚 The AI Bird attacks, and your Mollusk's Shell blocks all damage! (0 damage)"
    ],
    [
      "贝壳抵御伤害！（0 伤）",
      "Blocked by Shell! (0 damage)"
    ],
    [
      "效果验证 · 贝壳挡伤成功",
      "OUTCOME · SHELL"
    ],
    [
      "毫发无伤！贝壳帮你挡下了完整一次攻击",
      "The Shell absorbed the entire hit"
    ],
    [
      "只要下一回合你再次保持不受伤，软体动物又会重新造出新贝壳。接下来看看植物界最极端的两位代表：【被子植物】与【苔藓】！",
      "Stay unharmed again and you'll grow another Shell. Next up, the angiosperm and the moss."
    ],
    [
      "进入天赋演练 4/4：被子植物 vs 苔藓",
      "Talents 4/4 · Plants"
    ],
    [
      "典型天赋实操 4/4 · 被子植物与苔藓",
      "Talent Drill 4/4 · Angiosperm & Moss"
    ],
    [
      "=== 天赋演练 4/4：被子植物（竞争翻倍）vs 苔藓 ===",
      "=== Talent Drill 4/4 · Angiosperm (2× Competition) vs. Moss ==="
    ],
    [
      "天赋演练：被子植物（植物）",
      "Talent Practice · Angiosperm"
    ],
    [
      "被子植物天赋：种间竞争伤害翻倍（大者-1 / 小者-3，平局各-2）！",
      "Angiosperm competition damage doubles. High roll −1 HP, low roll −3 HP, tie −2 HP each."
    ],
    [
      "点击「种间竞争」→ 选中「苔藓（3血）」，检验被子植物【种间竞争伤害翻倍】的威力！",
      "Choose Interspecific Competition and target the 3 HP moss to see what an angiosperm can do."
    ],
    [
      "请先点击「种间竞争」，再点击苔藓卡牌",
      "Choose Interspecific Competition, then tap the Moss card."
    ],
    [
      "🎲 被子植物种间竞争（伤害翻倍）：你 6 点 vs 苔藓 2 点！你 -1 → 3，苔藓 -3 → 0 瞬间出局！",
      "🎲 Angiosperm Competition (2× damage): You 6 vs. Moss 2! You −1 → 3 HP, Moss −3 → 0 (Extinct)!"
    ],
    [
      "被子植物竞争翻倍：-3 血秒杀！",
      "Angiosperm competition: 3 damage in one hit!"
    ],
    [
      "天赋解析 · 被子植物 & 苔藓",
      "TALENTS · ANGIOSPERM AND MOSS"
    ],
    [
      "一击 -3 血！被子植物的竞争统治力",
      "Double damage from plant competition"
    ],
    [
      "被子植物【种间竞争伤害翻倍】且【被捕食 25% 免伤】，但代价是【瘟疫伤害翻倍】；而【苔藓】在有其他植物竞争时每回合自动 -0.5 血，却能免疫除西伯利亚火山外几乎所有地质灾害！",
      "Angiosperms deal double competition damage, have a 25% chance to avoid predation damage, and take double plague damage. Moss loses 0.5 HP per round while other plants survive, but is immune to geological damage except the Siberian Traps."
    ],
    [
      "被子植物（开花植物）拥有高效的导管与双受精机制，迅速占据了现代陆地生态主导权；苔藓结构原始但生命力极强。其他物种（如鸟类50%飞行免伤、节肢免疫所有地质伤害等）均可在实战中悬停卡牌随时查看。",
      "Angiosperms (flowering plants) evolved efficient water-conducting vessels and double fertilization, rapidly coming to dominate modern terrestrial ecosystems; mosses are structurally primitive yet remarkably resilient. You can hover over any species card in play to inspect its talent (such as birds' 50% flight dodge or arthropods' immunity to all geological event damage)."
    ],
    [
      "查看全部开局随机属性",
      "View Starting Traits"
    ],
    [
      "开局随机属性总览（含 r/K 策略）",
      "Starting Traits Overview (incl. r/K-Strategy)"
    ],
    [
      "基础三 · 开局随机属性（共 4 组互斥对）",
      "BASICS 3 · STARTING TRAITS"
    ],
    [
      "所有角色开局均随机获得 2 项独立隐藏属性",
      "Every species starts with two hidden traits"
    ],
    [
      "每局开始时，包括食肉/食草动物在内的全部 9 名角色，都会从以下 4 组互斥属性对中随机抽选 2 组各得 1 项（「食草/食肉」是阵营身份，不再占用属性位）。这些属性开局仅自己可见，会在对应地质事件中决定你的命运：",
      "All nine species draw one trait from each of two different pairs. Faction is assigned separately. These private traits determine how geological events affect you."
    ],
    [
      "1. 耐热 vs 耐寒",
      "1. Heat-Tol. vs. Cold-Tol."
    ],
    [
      "关联【休伦冰河期】与【古新世始新世极热事件】的免疫或加重伤害。",
      "Changes damage from the Huronian Ice Age and Paleocene–Eocene Thermal Maximum."
    ],
    [
      "2. 喜湿 vs 喜干",
      "2. Wet-Adapt vs. Arid-Adapt"
    ],
    [
      "关联【卡尼期洪积事件】与【石炭纪雨林崩溃事件】的免疫或加重伤害。",
      "Modifies damage from Carnian Pluvial and Rainforest Collapse."
    ],
    [
      "3. 适应高氧 vs 适应低氧",
      "3. High-O₂ vs. Low-O₂"
    ],
    [
      "关联【大氧化事件】与【泥盆纪海洋富营养化事件】的伤害判定。",
      "Modifies damage from Great Oxidation and Devonian Anoxia."
    ],
    [
      "4. r策略 vs K策略",
      "4. r-Strategy vs. K-Strategy"
    ],
    [
      "关联【早三叠世生物复苏事件】（r策略 +1.5，无此组 +0.5）与【大奥陶纪生物辐射事件】（K策略 +1.5，无此组 +0.5）。",
      "r-Strategy gives 1.5 HP in Triassic Recovery. K-Strategy gives 1.5 HP in Ordovician Radiation. Species without either gain 0.5 HP in both events."
    ],
    [
      "生态学核心概念【r/K选择理论】：r策略生物（如蒲公英、蝗虫、鼠类）繁殖极快、世代短，擅长在大灭绝后的空旷环境中迅速扩张；K策略生物（如大象、鲸、大型乔木）繁殖慢但竞争力强、寿命长，擅长在稳定饱和的生态系统中占据优势生态位。",
      "Core ecology concept — r/K Selection Theory: r-strategists (such as dandelions, locusts, and mice) reproduce rapidly with short generations, excelling at colonizing empty habitats after mass extinctions; K-strategists (such as elephants, whales, and large trees) reproduce slowly but are long-lived strong competitors that dominate stable, saturated ecosystems."
    ],
    [
      "进入基础四：地质年代、事件与瘟疫",
      "Basics 4 · Environment"
    ],
    [
      "环境演化 1/4 · 地质年代",
      "Environment 1/4 · Geological Period"
    ],
    [
      "AI-哺乳类",
      "AI-Mammal"
    ],
    [
      "AI-蕨类",
      "AI Fern"
    ],
    [
      "=== 板块四：地质年代、地质事件与瘟疫（全假随机演示）===",
      "=== Basics 4: Geological Periods, Events & Plagues (Scripted Demo) ==="
    ],
    [
      "本局你扮演【苔藓】（隐藏属性：耐寒、喜干），同场展示 AI 哺乳类（耐寒）与 AI 蕨类植物（耐热）。",
      "You play Moss (Cold-Tol., Arid-Adapt), alongside AI Mammal (Cold-Tol.) and AI Fern (Heat-Tol.)."
    ],
    [
      "板块四 · 地质年代、事件与瘟疫",
      "BASICS 4 · ENVIRONMENT"
    ],
    [
      "见证大自然的伟力：属性与天赋如何决定生死",
      "Traits and talents can determine who survives"
    ],
    [
      "本局你扮演【苔藓】，携带属性「耐寒 + 喜干」。为了方便观察，我们暂时公开了同场 AI 的属性。下面你将依次亲身经历：地质年代、冰河期、西伯利亚火山大爆发与随机瘟疫！",
      "You're Moss with Cold-Tol. and Arid-Adapt. We've revealed the AI's traits for this drill. You'll see a geological period, an ice age, the Siberian Traps, and a plague."
    ],
    [
      "第 1 幕：刷新地质年代「白垩纪」",
      "1. Draw the Cretaceous"
    ],
    [
      "⏳ 地质年代刷新：【白垩纪】！受惠物种【哺乳类】血量 +1 → 5！",
      "⏳ Geological Period: Cretaceous! Favored species Mammal gains +1 → 5 HP!"
    ],
    [
      "白垩纪降临",
      "Cretaceous Arrives"
    ],
    [
      "该地质年代的繁盛物种获得演化红利",
      "Species that thrived in this era gain an evolutionary bonus"
    ],
    [
      "受惠(+1)：哺乳类",
      "Favored (+1): Mammal"
    ],
    [
      "环境解析 1/4 · 地质年代",
      "ENVIRONMENT 1/4 · GEOLOGICAL PERIOD"
    ],
    [
      "【白垩纪】降临，哺乳类获得 +1 血增益！",
      "Cretaceous · Mammal +1 HP"
    ],
    [
      "每回合开始都会刷新九大地质年代之一（如奥陶纪、泥盆纪、侏罗纪、白垩纪等），对应在历史上繁盛的物种会自动获得 +1 血增益（注意：地质年代与地质事件可以同时叠加生效）。",
      "Each round begins with one of nine geological periods. Favored species gain 1 HP. The period and the geological event can both affect the same round."
    ],
    [
      "第 2 幕：触发「休伦冰河期」（属性判定）",
      "2. Trigger the Huronian Ice Age"
    ],
    [
      "环境演化 2/4 · 属性与冰河期",
      "Environment 2/4 · Traits & Ice Age"
    ],
    [
      "❄️ 地质事件触发：【休伦冰河期】！你(耐寒)与哺乳类(耐寒)免疫；蕨类植物(耐热) 受到 -1.5 血重创 → 2.5！",
      "❄️ Huronian Ice Age. Your moss and the mammal are immune through Cold-Tol. The heat-tolerant fern loses 1.5 HP → 2.5."
    ],
    [
      "全球急剧降温冰封，耐寒者免疫，无耐寒 -1，耐热者反受 -1.5 重创",
      "Global freeze: Cold-Tol. is immune, neutral loses 1 HP, Heat-Tol. loses 1.5 HP."
    ],
    [
      "耐寒免疫 · 耐热 -1.5",
      "Cold-Tol. Immune · Heat-Tol. −1.5"
    ],
    [
      "环境解析 2/4 · 开局属性 × 地质事件",
      "ENVIRONMENT 2/4 · TRAITS"
    ],
    [
      "耐寒让你毫发无伤，耐热的蕨类却惨遭 -1.5 血！",
      "Cold-Tol. kept you safe. The heat-tolerant fern lost 1.5 HP."
    ],
    [
      "这就是开局随机属性的核心作用：面对【休伦冰河期】，拥有「耐寒」属性直接免疫，无耐寒者 -1 血，而拥有相反属性「耐热」者会受到更严重的 -1.5 血惩罚！同理，喜湿/喜干对应卡尼期洪积，高氧/低氧对应大氧化与富营养化事件。",
      "Cold-Tol. blocks Huronian Ice Age damage. Heat-Tol. takes 1.5 damage, and species with neither lose 1 HP. Moisture traits matter in the Carnian Pluvial. Oxygen traits matter in Great Oxidation and Devonian Anoxia."
    ],
    [
      "约 24 亿年前的休伦冰河期是地球历史上最漫长的冰期之一，低温筛选淘汰了大量不耐寒的原始生物。",
      "Beginning around 2.4 billion years ago, the Huronian glaciation was one of Earth's longest ice ages, and extreme cold selected against and eliminated vast numbers of cold-intolerant early organisms."
    ],
    [
      "第 3 幕：触发「西伯利亚火山大爆发」",
      "3. Trigger the Siberian Traps"
    ],
    [
      "环境演化 3/4 · 苔藓与西伯利亚火山",
      "Environment 3/4 · Moss & Siberian Traps"
    ],
    [
      "🌋 地质事件触发：【西伯利亚火山大爆发】！食肉动物(哺乳类) -1 → 4；你的【苔藓】血量骤降至 25% 向上取整（4 → 1）！",
      "🌋 Siberian Traps erupted. Mammal −1 HP → 4. Moss fell to 25% HP, rounded up (4 → 1)."
    ],
    [
      "海量二氧化硫与火山灰遮蔽天日！食肉动物 -1，苔藓血量骤降至 25%（向上取整）",
      "Sulfur dioxide and ash blot out the sun! Carnivores −1 HP; Moss drops to ceil(25% HP)."
    ],
    [
      "食肉 -1 · 苔藓 4→1",
      "Carnivores −1 · Moss 4 → 1"
    ],
    [
      "环境解析 3/4 · 物种天赋 × 地质灾变",
      "ENVIRONMENT 3/4 · SPECIES TALENTS"
    ],
    [
      "惊险！免疫几乎所有灾害的苔藓，唯独在火山中瞬间残血！",
      "Moss shrugs off most disasters. This one nearly finished it."
    ],
    [
      "你的苔藓血量直接从 4 血暴跌至 1 血（4 × 25% 向上取整 = 1），同时所有食肉动物也会 -1 血。",
      "Your moss falls from 4 HP to 1 (25%, rounded up). All carnivores lose 1 HP."
    ],
    [
      "苔藓虽然生命力顽强、可以抵御几乎所有自然灾害，但却因缺乏角质层保护而对二氧化硫极度敏感，因此在“西伯利亚火山大爆发”的酸雨与硫化物毒雾中会遭到毁灭性冲击。",
      "Although mosses are remarkably resilient and withstand nearly all natural disasters, they lack a protective waxy cuticle and are extremely sensitive to sulfur dioxide—suffering devastating damage from the acid rain and sulfurous volcanic gases of the Siberian Traps."
    ],
    [
      "第 4 幕：触发每 3 回合的「随机瘟疫」",
      "4. Trigger a Plague"
    ],
    [
      "环境演化 4/4 · 随机瘟疫",
      "Environment 4/4 · Random Plagues"
    ],
    [
      "☣️ 第 3 回合随机瘟疫爆发：【植物瘟疫】！你(苔藓) 血量 -1 → 1；AI-蕨类因天赋【免疫植物瘟疫】毫发无伤！",
      "☣️ Round 3 Plague: Plant Plague! You (Moss) −1 → 1 HP; AI-Fern is immune via its talent!"
    ],
    [
      "植物瘟疫爆发",
      "Plant Plague Outbreak"
    ],
    [
      "每 3 回合随机席卷一个生物大类（植物/无脊椎/脊椎/寄生虫）",
      "Every three rounds, a plague hits plants, invertebrates, vertebrates, or parasites."
    ],
    [
      "受感染群体 -1（蕨类免疫）",
      "Infected group −1 HP (Fern immune)"
    ],
    [
      "基础教程完成！",
      "BASIC TUTORIAL COMPLETE"
    ],
    [
      "恭喜完成基础教程！你已经可以开局对战了",
      "You're ready for a classic match"
    ],
    [
      "你已经掌握了四大胜利条件、基础技能、物种天赋、4 组随机属性（含 r/K 策略）与地质灾变。接下来推荐体验【进阶教程】（3 关，与基础篇零重叠）：掌握习得防线、互利共生与连续多回合 9 人残局实战！",
      "You've seen the four endgames, core skills, talents, traits, and geological events. The three advanced lessons cover learned defenses, mutualism, and a nine-player endgame."
    ],
    [
      "进阶一：习得防线与阵营蜕变（释放毒素、食肉者、自我清洁、免疫防御、天然驱虫剂与寄生特化）。",
      "Advanced 1 · Release Toxin, Carnivory, Self-Grooming, Immune Defense, Natural Repellent, and Parasitic Specialization."
    ],
    [
      "进阶二：互利共生与似然竞争（兼性/专性共生结盟、生态代价与似然竞争反击）。",
      "Advanced 2 · Facultative/Obligate Mutualism, ecological trade-offs, and Apparent Competition."
    ],
    [
      "进阶三：9 人残局多回合剧本（全场无遮挡视野，连续 3 回合与 AI 协同配合逆转取胜）。",
      "Advanced 3 · 9-player endgame drill (full board view, 3-round scripted comeback with AI)."
    ],
    [
      "继续挑战：进阶教程（3 关）",
      "Start Advanced Tutorials"
    ],
    [
      "进阶一 1/3 · 释放毒素与食肉者",
      "Advanced 1 (1/3) · Release Toxin & Carnivory"
    ],
    [
      "陪练AI-食草",
      "Practice AI Herbivore"
    ],
    [
      "=== 进阶一：习得防线与阵营蜕变（基础篇未涵盖技能）===",
      "=== Advanced 1 · Learned Defenses and Parasitic Specialization ==="
    ],
    [
      "进阶一 1/3 · 植物习得防线（释放毒素 & 食肉者）",
      "ADVANCED 1 · RELEASE TOXIN AND CARNIVORY"
    ],
    [
      "植物并非只能挨打：以毒攻毒，甚至反客为主！",
      "Plants can fight back"
    ],
    [
      "基础篇已学过核心主动技，进阶篇专攻高阶习得技能与阵营蜕变。现在陪练AI(爬行类)正要捕食你，且此前已对你造成过 1 点伤害——此时你可以主动承受 2 伤来发动【释放毒素】，同时顺势满足「累计受同动物 ≥3 伤」解锁【食肉者】！",
      "The practice reptile has already dealt you 1 damage. Accept 2 more to learn Release Toxin. At 3 total damage from the same animal, you also unlock Carnivory."
    ],
    [
      "自然界中，许多植物会合成次生代谢毒素抵御啃食；而捕蝇草、猪笼草等食虫植物更演化出捕食动物的能力。",
      "Many plants make defensive secondary metabolites. Carnivorous plants such as Venus flytraps and pitcher plants also capture animals."
    ],
    [
      "接受捕食，触发【释放毒素】抉择",
      "Take the Attack"
    ],
    [
      "遭到陪练AI(爬行类) 捕食！",
      "The practice reptile is attacking!"
    ],
    [
      "当前血量：4。是否发动【释放毒素】？（本次承受 2 点伤害，习得针对「爬行类」的毒素，后续再被其捕食可反伤并禁捕 1 次；同时累计伤害达 3 点将解锁【食肉者】！）",
      "HP: 4. Use Release Toxin? Take 2 damage now to learn a Toxin against Reptile (retaliates and blocks its next attack), while reaching 3 cumulative damage to unlock Carnivory!"
    ],
    [
      "🧪 发动【释放毒素】（受 2 伤并习得）",
      "🧪 Learn Release Toxin (Take 2 HP)"
    ],
    [
      "常规承受 -1 血（教学请选释放毒素）",
      "Take normal −1 HP (choose Release Toxin for drill)"
    ],
    [
      "在弹窗中选择「发动【释放毒素】」，同时习得毒素并解锁【食肉者】！",
      "Choose Release Toxin in the dialog to learn the toxin and unlock Carnivory!"
    ],
    [
      "本步请点击「发动【释放毒素】」体验习得反制",
      "Tap Learn Release Toxin to proceed."
    ],
    [
      "🧪 你发动【释放毒素】（4→2），习得针对爬行类的毒素，并累计受其伤害 ≥3 解锁【食肉者】！",
      "🧪 Release Toxin (4 → 2 HP)! Learned Toxin vs. Reptile and reached 3+ cumulative damage—Carnivory unlocked!"
    ],
    [
      "习得【毒素】并解锁【食肉者】",
      "Toxin Learned & Carnivory Unlocked"
    ],
    [
      "第 3 回合：蕨类植物（已解锁食肉者）",
      "Round 3 · Fern (Carnivory Unlocked)"
    ],
    [
      "🪴 食肉者捕食",
      "🪴 Carnivory"
    ],
    [
      "反过来捕食曾累计对自己造成≥3伤的动物（目标-1、自身+1，当回合无光合，冷却1回合）。",
      "Feed on an animal that dealt you 3 or more damage. Target −1 HP, you +1 HP. No Photosynthesis this round. One-round cooldown."
    ],
    [
      "进入第 3 回合！点击「食肉者捕食」→ 选中「陪练AI-食草」，亲手体验植物反杀动物！",
      "Round 3! Choose Carnivory and tap Practice AI Herbivore to turn the tables!"
    ],
    [
      "请点击「食肉者捕食」并选中陪练AI-食草",
      "Choose Carnivory, then tap Practice AI Herbivore."
    ],
    [
      "🪴 你发动【食肉者捕食】反咬爬行类！目标 -1 → 3，自身 +1 → 3（当回合暂停光合）！",
      "🪴 Carnivory! You bit back at the Reptile: target −1 → 3 HP, you +1 → 3 HP (Photosynthesis paused this round)!"
    ],
    [
      "食肉者反杀：-1 / +1",
      "Carnivory · Target −1 HP, plant +1 HP"
    ],
    [
      "进阶一 2/3 · 抗寄生防线与寄生特化",
      "Advanced 1 (2/3) · Anti-Parasite Defenses"
    ],
    [
      "面对寄生虫骚扰，你可以通过【自我清洁】卡死对方回血节奏，并依靠【免疫防御】将其彻底驱逐！",
      "Self-Grooming can deny a parasite its meal. Immune Defense can clear it from your body."
    ],
    [
      "你的回合：哺乳类（对抗寄生虫）",
      "Your Turn · Mammal vs. Parasite"
    ],
    [
      "🧼 自我清洁",
      "🧼 Self-Grooming"
    ],
    [
      "动物主动技能：下回合完全免疫寄生虫捕食，常用来让缺血的寄生虫饥饿扣血。",
      "Spend an action to avoid parasite predation next round. A parasite that can't feed loses HP to starvation."
    ],
    [
      "点击「自我清洁」，观察自己获得【清洁】护盾，让寄生虫下回合无从下口！",
      "Choose Self-Grooming to gain the Grooming shield and block the parasite next round!"
    ],
    [
      "请点击「自我清洁」按钮",
      "Tap the Self-Grooming button."
    ],
    [
      "🧼 你发动【自我清洁】！第 5 回合将完全免疫寄生虫捕食！",
      "🧼 Self-Grooming active! Immune to parasite predation in Round 5!"
    ],
    [
      "自我清洁：下回合免寄生",
      "Self-Grooming: Immune next round"
    ],
    [
      "进阶一 3/3 · 寄生防线与阵营蜕变速览",
      "ADVANCED 1 · PARASITE DEFENSE AND SPECIALIZATION"
    ],
    [
      "这 4 项容易被忽略的机制，关键时刻能逆转乾坤",
      "Four defenses that can turn a match"
    ],
    [
      "除了刚演练的【释放毒素】【食肉者】【自我清洁】，实战中还有以下关键寄生交互：",
      "You've tried Release Toxin, Carnivory, and Self-Grooming. Here are more ways species can respond to parasites."
    ],
    [
      "【免疫防御（动物被动）】：被同一寄生虫累计造成 ≥2 伤后习得；此后每次被其捕食后有 50% 概率将其彻底清除。若该寄生虫仍存活，之后仍可再次指定你为宿主。",
      "Immune Defense (Animal Passive): Learned after 2+ cumulative damage from the same parasite. Each future attack has a 50% chance to purge it (if alive, it can re-target you later)."
    ],
    [
      "【天然驱虫剂（植物被动）】：被寄生虫捕食后 25% 习得；此后被吸时自己仅 -0.5，寄生虫不加血反而 -0.5。",
      "Natural Repellent · Each parasite attack has a 25% chance to teach it. Subsequent attacks by that parasite cost both you and the parasite 0.5 HP."
    ],
    [
      "【寄生特化（植物主动）】：第 3 回合起，若植物生态繁荣无望，可在主动操作前直接蜕变为寄生虫（如菟丝子），立刻选定宿主（全场限 1 次，繁荣永久失效）。",
      "Parasitic Specialization (Plant Active): From Round 3, if Ecological Prosperity is out of reach, transform into a parasite (like dodder) before acting and pick a host (1 per match; disables Prosperity)."
    ],
    [
      "【宿主继任（寄生虫主动）】：当终宿主灭绝且仍有存活中间宿主时，下回合必须将一名中间宿主扶正为新终宿主。",
      "Host Succession (Parasite Active): When your definitive host dies while intermediate hosts survive, promote an intermediate host next round."
    ],
    [
      "进入进阶二：互利共生与似然竞争",
      "Advanced 2 · Mutualism"
    ],
    [
      "进阶二 1/2 · 互利共生结盟",
      "Advanced 2 (1/2) · Mutualism Pacts"
    ],
    [
      "AI-裸子植物",
      "AI Gymnosperm"
    ],
    [
      "=== 进阶二：互利共生与似然竞争 ===",
      "=== Advanced 2: Mutualism & Apparent Competition ==="
    ],
    [
      "进阶二 1/2 · 兼性 vs 专性互利共生",
      "ADVANCED 2 · FACULTATIVE AND OBLIGATE MUTUALISM"
    ],
    [
      "孤军奋战不如生态结盟：两种共生的收益与风险",
      "Two alliances, two kinds of risk"
    ],
    [
      "向任意其他存活物种发起互利共生，对方同意即可建立强力羁绊（食肉+植物是天然强盟友，因为食肉专属胜利本来就带存活植物共赢）：",
      "Offer a pact to another eligible species. If it accepts, both benefit. Carnivores and plants can make good partners because they already share the solo carnivore victory."
    ],
    [
      "【兼性互利共生】：每回合开始双方各 +0.5 血；一方死亡另一方 -2 血；双方互攻即刻破裂。植物共生期间暂停光合与寄生特化，解除后恢复。",
      "Facultative Mutualism: Both gain +0.5 HP each round. If one dies, the other loses 2 HP. Attacking each other breaks it. Plants pause Photosynthesis and Parasitic Specialization while bonded."
    ],
    [
      "【专性互利共生】：每回合开始各 +0.5 血，不可互攻也不可主动解除；双方同生共死，且共享胜利判定（场上仅剩双方或任意一方达胜即共赢；若 ≥2 对同时达标须待仅剩唯一一对）。",
      "Obligate Mutualism: Both gain +0.5 HP each round; cannot attack each other or cancel. Live, die, and win together (if 2+ pairs qualify, wait until one pair remains)."
    ],
    [
      "地衣（真菌与藻类）是典型的专性互利共生；鳄鱼与牙签鸟、清洁鱼与大型鱼类则属于可分离的兼性互利共生。",
      "Lichens (fungi and algae) are a classic example of obligate mutualism, whereas crocodiles with plovers and cleaner fish with larger reef fish are separable examples of facultative mutualism."
    ],
    [
      "实操：向 AI-裸子植物 发起专性互利共生",
      "Offer Obligate Mutualism to the AI gymnosperm"
    ],
    [
      "你的回合：爬行类（发起互利共生）",
      "Your Turn · Offer a Pact"
    ],
    [
      "🤝 专性互利共生",
      "🤝 Obligate Mutualism"
    ],
    [
      "双方同意后每回合各+0.5血，同生共死并共享胜利（不可互攻或解除）。",
      "Partners gain 0.5 HP each round. They can't attack each other or end the bond. They live, die, and win together."
    ],
    [
      "点击「专性互利共生」→ 选中「AI-裸子植物」，观察双方建立金色共生连线！",
      "Choose Obligate Mutualism and tap the AI gymnosperm. Look for the gold line linking you."
    ],
    [
      "请点击「专性互利共生」并选中 AI-裸子植物",
      "Choose Obligate Mutualism and select the AI gymnosperm."
    ],
    [
      "🤝 AI-裸子植物同意了你的【专性互利共生】邀约！下回合起双方每回合各 +0.5 血并共享胜利！",
      "🤝 The gymnosperm accepted. Starting next round, you each gain 0.5 HP and share victory."
    ],
    [
      "达成专性互利共生！",
      "Obligate Mutualism Formed!"
    ],
    [
      "进阶二 2/2 · 似然竞争",
      "Advanced 2 (2/2) · Apparent Competition"
    ],
    [
      "AI-食肉",
      "AI-Carnivore"
    ],
    [
      "AI-同行食草",
      "AI-Rival Herbivore"
    ],
    [
      "AI-食肉(鸟类) 刚刚成功捕食了你（你的血量降至 2.5），触发了食草/植物专属的【似然竞争】！",
      "The AI bird attacked you. Your HP fell to 2.5, so you can now trigger Apparent Competition."
    ],
    [
      "进阶二 2/2 · 似然竞争（祸水东引）",
      "ADVANCED 2 · APPARENT COMPETITION"
    ],
    [
      "被捕食后，还能顺手拉高血量同行下水！",
      "Redirect pressure to a healthier rival"
    ],
    [
      "当植物或食草动物被成功捕食且仍存活时，会立刻触发【似然竞争】：你可以免费指定一名当前血量 ≥ 自己的同阵营角色，使其血量 -1！这是压制高血量同行滚雪球的神技。",
      "If you survive a successful attack as a plant or herbivore, choose a faction ally with at least as much HP as you. Apparent Competition deals it 1 HP without spending an action."
    ],
    [
      "生态学中“似然竞争（Apparent Competition）”指两种猎物共享同一捕食者：捕食者因捕食一方而种群壮大，间接导致另一方也承受更强的捕食压力。",
      "In ecology, Apparent Competition occurs when two prey species share the same predator: feeding on one boosts the predator's population, indirectly increasing predation pressure on the other."
    ],
    [
      "触发【似然竞争】打击高血量同行",
      "Use Apparent Competition"
    ],
    [
      "触发【似然竞争】！",
      "Apparent Competition Available"
    ],
    [
      "你刚被成功捕食（当前 2.5 血），可指定一名血量 ≥ 你的同阵营食草动物使其 -1 血：",
      "You survived predation with 2.5 HP. Choose a herbivore with at least as much HP as you to deal it 1 damage."
    ],
    [
      "⚡ 指定 AI-同行食草（4血）使其 -1 血",
      "⚡ Target AI-Rival Herbivore (4 HP) for −1 HP"
    ],
    [
      "放弃发动（教学请选打击同行）",
      "Skip (the tutorial asks you to pick a target)"
    ],
    [
      "在弹窗中选择打击「AI-同行食草（4血）」，体验似然竞争！",
      "Select the 4 HP AI herbivore to use Apparent Competition."
    ],
    [
      "请选择打击 AI-同行食草",
      "Select AI-Rival Herbivore to hit."
    ],
    [
      "⚡ 你发动【似然竞争】！AI-同行食草(环节动物) 血量 -1 → 3！",
      "⚡ Apparent Competition! AI-Rival Herbivore (Annelid) loses 1 HP → 3!"
    ],
    [
      "似然竞争：同行 -1 血",
      "Apparent Competition · Rival −1 HP"
    ],
    [
      "进阶二完成",
      "ADVANCED 2 COMPLETE"
    ],
    [
      "准备好迎接最终考验了吗？",
      "Ready for the final drill?"
    ],
    [
      "接下来进入进阶终章——【9 人残局多回合协同剧本】！讲解窗将停靠在角落不遮挡岛屿，你可以一边随时观察全场 9 名角色的血量与羁绊，一边连续操作 3 个完整回合，与 AI 协同配合逆转夺冠！",
      "Play three full rounds of a nine-player endgame. The explanation moves to the corner so you can keep an eye on every species and alliance."
    ],
    [
      "进入进阶三：残局研判剧本",
      "Advanced 3 · Endgame"
    ],
    [
      "进阶三 · 第6回合：结盟与削弱同行",
      "Advanced 3 · Round 6: Ally & Weaken Rival"
    ],
    [
      "AI-食肉对手",
      "AI Carnivore Rival"
    ],
    [
      "AI-独苗食草",
      "AI Last Herbivore"
    ],
    [
      "AI-蕨类盟友",
      "AI Fern Ally"
    ],
    [
      "AI-裸子",
      "AI Gymnosperm"
    ],
    [
      "=== 进阶三：9人残局 3 回合协同剧本（R6 → R8）===",
      "=== Advanced 3: 9-Player Endgame (Rounds 6–8) ==="
    ],
    [
      "观察全场：北岸寄生虫唯一宿主是东崖【AI-食肉对手(爬行类)】；西谷仅剩 1 只【AI-独苗食草(两栖类，2血)】。",
      "The north-shore parasite has one host, the rival reptile on the east cliffs. The amphibian in the west valley is the last herbivore, at 2 HP."
    ],
    [
      "进阶三 · 第 6 回合局势研判（全场无遮挡）",
      "ADVANCED 3 · ROUND 6"
    ],
    [
      "先看全场 9 人：切忌直接秒杀独苗食草！",
      "Leave the last herbivore alive for now"
    ],
    [
      "你是【哺乳类(食肉，4血)】，捕食脊椎动物伤害+1，现在一口就能吃死西谷【AI-独苗食草(两栖类，2血)】。但场上还有【AI-食肉对手】与【AI-寄生虫】——若此刻杀光食草，无法直接获胜，反而会触发 3 回合食肉生态崩溃！\n\n破局思路：① 先与南林健康植物【AI-蕨类盟友】结成兼性共生（保血量、稳住植物共赢线）；② 用【种间竞争】压低【AI-食肉对手】血量，伺机一石二鸟带走寄生虫！",
      "You're a 4 HP mammal. Your bonus damage could finish the 2 HP amphibian in one bite. But with another carnivore and a parasite still on the island, eliminating the last herbivore starts the three-round collapse timer.\n\nForm Facultative Mutualism with the fern to keep your HP up. Then use Interspecific Competition to weaken the rival carnivore and leave the parasite without a host."
    ],
    [
      "你是【哺乳类(食肉，4血)】，捕食脊椎动物伤害+1，现在一口就能吃死西谷【AI-独苗食草(两栖类，2血)】。但场上还有【AI-食肉对手】与【AI-寄生虫】——若此刻杀光食草，无法直接获胜，反而会触发 3 回合食肉生态崩溃！",
      "You're a 4 HP mammal and could take out the 2 HP amphibian in one bite. The other carnivore and the parasite are still alive. Removing the herbivore now would start the collapse timer."
    ],
    [
      "破局思路：① 先与南林健康植物【AI-蕨类盟友】结成兼性共生（保血量、稳住植物共赢线）；② 用【种间竞争】压低【AI-食肉对手】血量，伺机一石二鸟带走寄生虫！",
      "Form Facultative Mutualism with the fern. Then use Interspecific Competition to weaken the carnivore. Its extinction can take the parasite with it."
    ],
    [
      "开始第 6 回合行动",
      "Play Round 6"
    ],
    [
      "第 6 回合（你的行动 1/3）：先拉拢植物盟友",
      "Round 6 · 1/3: Recruit a Plant Ally"
    ],
    [
      "🤝 兼性互利共生",
      "🤝 Facultative Mutualism"
    ],
    [
      "与健康植物结盟：下回合起每回合各 +0.5 血，稳固食肉+植物共赢联盟。",
      "An alliance with a healthy plant gives you both 0.5 HP per round."
    ],
    [
      "🎲 种间竞争",
      "🎲 Interspecific Competition"
    ],
    [
      "与同阵营食肉对手掷骰对决。",
      "Roll the dice against the rival carnivore."
    ],
    [
      "⚔ 捕食（慎用！）",
      "⚔ Predation (Careful!)"
    ],
    [
      "直接击杀独苗食草将导致 3 回合食肉崩溃，本步请先结盟！",
      "Removing the last herbivore now starts a three-round collapse timer. Make the pact first."
    ],
    [
      "第 6 回合第 1 步：点击「兼性互利共生」→ 选中南林「AI-蕨类盟友(4血)」，建立每回合 +0.5 血的联盟！",
      "Round 6, Step 1 · Choose Facultative Mutualism, then tap AI-Fern Ally (4 HP) in the south forest for +0.5 HP/round!"
    ],
    [
      "第 1 步请先与南林的「AI-蕨类盟友」结成兼性互利共生",
      "Step 1: Form Facultative Mutualism with AI-Fern Ally in the south forest."
    ],
    [
      "🤝 AI-蕨类盟友看准了食肉+植物共赢前景，欣然同意与你结成【兼性互利共生】！",
      "🤝 AI-Fern Ally sees the shared carnivore-plant win ahead and happily accepts Facultative Mutualism!"
    ],
    [
      "与 AI-蕨类盟友结成兼性共生",
      "Facultative Mutualism with AI-Fern Ally"
    ],
    [
      "第 6 回合（你的行动 2/3）：削弱食肉对手",
      "Round 6 · 2/3: Weaken the Rival"
    ],
    [
      "向 AI-食肉对手(爬行类，3.5血)发起种间竞争，压低其血量，同时留住独苗食草！",
      "Challenge the 3.5 HP reptile to Interspecific Competition. Leave the last herbivore alive."
    ],
    [
      "✔ 结束本回合",
      "✔ End Turn"
    ],
    [
      "结束第 6 回合。",
      "End Round 6."
    ],
    [
      "第 6 回合第 2 步：点击「种间竞争」→ 选中东崖「AI-食肉对手(爬行类，3.5血)」（记住：它也是寄生虫的唯一宿主！）",
      "Round 6, Step 2 · Choose Interspecific Competition, then tap AI-Carnivore Rival (Reptile, 3.5 HP)—remember, it's the parasite's only host!"
    ],
    [
      "请点击「种间竞争」并选中 AI-食肉对手（爬行类）",
      "Choose Interspecific Competition, then tap AI-Carnivore Rival (Reptile)."
    ],
    [
      "🎲 种间竞争：你 6 点 vs AI-食肉对手 2 点！你 -0.5 → 3.5，对手重创 -1.5 → 2！",
      "🎲 Interspecific Competition: You 6 vs. AI-Carnivore Rival 2! You −0.5 → 3.5 HP, Rival −1.5 → 2 HP!"
    ],
    [
      "种间竞争胜出：6 vs 2",
      "Competition Won: 6 vs. 2"
    ],
    [
      "第 6 回合（你的行动 3/3）：保留猎物并结束回合",
      "Round 6 · 3/3: End Your Turn"
    ],
    [
      "保留独苗食草，观察 AI 协同回合与第 7 回合环境变化！",
      "Leave the last herbivore alive. Watch the AI turns and the environment change."
    ],
    [
      "第 6 回合第 3 步：点击「结束本回合」，观看 AI 阵营依次行动并进入第 7 回合！",
      "Round 6, step 3 · Choose End Turn. Watch the AI play before Round 7."
    ],
    [
      "请点击「结束本回合」进入 AI 协同回合",
      "Tap End Turn to watch the AI round."
    ],
    [
      "✔ 你选择停手保护独苗食草，结束第 6 回合。",
      "✔ You hold back to keep the last herbivore alive and end Round 6."
    ],
    [
      "🐸 AI-独苗食草(两栖类) 捕食了 AI-裸子植物（裸子 4→3，独苗食草 2→3，稳住食物链）。",
      "🐸 The amphibian fed on the gymnosperm (gymnosperm 4 → 3 HP, amphibian 2 → 3 HP). The food web holds."
    ],
    [
      "AI-独苗食草捕食裸子植物",
      "AI-Last Herbivore feeds on Gymnosperm"
    ],
    [
      "🌲 AI-裸子植物回合末触发【光合作用】回血 +1 → 4。",
      "🌲 The gymnosperm gained 1 HP from Photosynthesis → 4."
    ],
    [
      "裸子植物光合作用 +1",
      "Gymnosperm Photosynthesis +1"
    ],
    [
      "进阶三 · 第7回合：一石二鸟连锁清场",
      "Advanced 3 · Round 7: Two Birds, One Stone"
    ],
    [
      "=== 第 7 回合开始：三叠纪 + 西伯利亚火山大爆发 ===",
      "=== Round 7 Begins: Triassic + Siberian Traps ==="
    ],
    [
      "🤝 兼性共生生效：你与 AI-蕨类盟友各 +0.5 血！",
      "🤝 Mutualism active: You and AI-Fern Ally each gain +0.5 HP!"
    ],
    [
      "🌋 触发【西伯利亚火山大爆发】：所有食肉动物 -1 血（你 4→3，AI-食肉对手 2→1 进入斩杀线）！",
      "🌋 Siberian Traps! All carnivores −1 HP (you 4 → 3, AI-Carnivore Rival 2 → 1, in lethal range)!"
    ],
    [
      "所有食肉动物 -1 血！兼性共生为你抵消了大半损耗",
      "All carnivores lose 1 HP. Facultative Mutualism softens the blow."
    ],
    [
      "你 4→3 · 对手食肉 2→1",
      "You 4 → 3 · Rival 2 → 1"
    ],
    [
      "🦠 第 1 顺位 AI-寄生虫 捕食终宿主 AI-食肉对手（对手 1→0.5 血，寄生虫 2.5→3 血）！",
      "🦠 The parasite fed on its definitive host. Rival carnivore 1 → 0.5 HP. Parasite 2.5 → 3 HP."
    ],
    [
      "寄生虫吸食终宿主 (-0.5)",
      "Parasite drains definitive host (−0.5)"
    ],
    [
      "进阶三 · 第 7 回合战机出现（全场无遮挡）",
      "ADVANCED 3 · ROUND 7"
    ],
    [
      "绝佳一石二鸟战机！对手仅剩 0.5 血",
      "One move, two extinctions"
    ],
    [
      "看岛屿东崖和北岸：火山爆发 + 寄生虫吸血，把【AI-食肉对手】压到了 0.5 血！\n\n此刻只要对它发动【种间竞争】：无论掷骰输赢，对手至少扣 0.5 血必定灭绝！而且将同时引爆双重连锁：① 同为脊椎动物且曾种间竞争的你触发【竞争释放 +2 血】；② 北岸【AI-寄生虫】失去唯一宿主，立刻连带淘汰！",
      "The eruption and the parasite's feeding have left the rival carnivore at 0.5 HP.\n\nInterspecific Competition deals at least 0.5 damage whatever you roll. You gain 2 HP from Competitive Release because you've competed before, and the parasite goes extinct when it loses its only host."
    ],
    [
      "看岛屿东崖和北岸：火山爆发 + 寄生虫吸血，把【AI-食肉对手】压到了 0.5 血！",
      "The eruption and the parasite have left your carnivore rival at 0.5 HP."
    ],
    [
      "此刻只要对它发动【种间竞争】：无论掷骰输赢，对手至少扣 0.5 血必定灭绝！而且将同时引爆双重连锁：① 同为脊椎动物且曾种间竞争的你触发【竞争释放 +2 血】；② 北岸【AI-寄生虫】失去唯一宿主，立刻连带淘汰！",
      "Competition deals at least 0.5 damage whatever you roll. You'll gain 2 HP from Competitive Release, and the parasite goes extinct when it loses its only host."
    ],
    [
      "立即出手：斩杀 AI-食肉对手",
      "Challenge Your Rival"
    ],
    [
      "第 7 回合（你的行动）：一石二鸟清场",
      "Round 7 · Take Out the Rival"
    ],
    [
      "对手仅剩 0.5 血，种间竞争必定击杀并连锁淘汰北岸寄生虫！",
      "Competition deals at least 0.5 damage. The rival's parasite will lose its only host."
    ],
    [
      "第 7 回合：点击「种间竞争」→ 选中 0.5 血的「AI-食肉对手」，引爆竞争释放与寄生虫连带淘汰！",
      "Round 7 · Use Interspecific Competition against the carnivore at 0.5 HP."
    ],
    [
      "请点击「种间竞争」并选中 AI-食肉对手",
      "Choose Interspecific Competition and tap AI-Carnivore Rival."
    ],
    [
      "🎲 种间竞争击杀 AI-食肉对手（0.5→0 灭绝）！",
      "🎲 Interspecific Competition eliminates AI-Carnivore Rival (0.5 → 0 HP)!"
    ],
    [
      "✨ 触发【竞争释放】：曾与对手种间竞争的你回复 +2 血 → 4.5！",
      "✨ Competitive Release: You competed with the rival, gaining +2 → 4.5 HP!"
    ],
    [
      "💀 连锁淘汰：北岸 AI-寄生虫 的全部宿主均已灭绝，立刻出局！",
      "💀 Chain elimination: AI-Parasite lost its only host and goes extinct!"
    ],
    [
      "击杀对手 + 竞争释放 + 寄生虫出局！",
      "Rival Extinct · Competitive Release · Parasite Extinct"
    ],
    [
      "进阶三 · 第8回合：终局收割共赢",
      "Advanced 3 · Round 8: Final Strike"
    ],
    [
      "所有生物血量 -1",
      "All species lose 1 HP."
    ],
    [
      "=== 第 8 回合：白垩纪 + 二叠纪末大灭绝 ===",
      "=== Round 8 · Cretaceous + Great Dying ==="
    ],
    [
      "🌋 全员 -1 血：西谷 AI-独苗食草(两栖类) 降至 2 血！你的哺乳类（捕食脊椎动物伤害+1 → 2伤）已进入一击必杀线！",
      "🌋 All species lose 1 HP. The amphibian is down to 2 HP, within your mammal's attack range."
    ],
    [
      "所有存活生物血量 -1，独苗食草进入一击斩杀线",
      "All surviving species lose 1 HP. Your mammal can finish the herbivore in one hit."
    ],
    [
      "独苗食草 3→2",
      "Last Herbivore 3 → 2 HP"
    ],
    [
      "进阶三 · 第 8 回合终局时刻（全场无遮挡）",
      "ADVANCED 3 · ROUND 8"
    ],
    [
      "大局已定！一击斩杀独苗食草，与植物盟友共同夺冠",
      "One last bite. You and the plants win."
    ],
    [
      "现在看看整个生态岛：东崖只剩你 1 名食肉动物，北岸寄生虫已出局，南林 2 株植物非常健康，西谷【AI-独苗食草(两栖类)】仅剩 2 血。\n\n你的【哺乳类】天赋对脊椎动物造成 2 点伤害！点击「捕食」并悬停/长按独苗食草，可以看到直接血量模拟「2 → 0 (-2)」，点击确认即刻达成【食肉动物专属胜利】！",
      "You're the last carnivore. The parasite is gone, both plants are healthy, and the last herbivore is a 2 HP amphibian.\n\nSelect Predation and preview the target. Your mammal deals 2 damage to vertebrates, so the preview shows 2 → 0. Confirm the attack to win with the plants."
    ],
    [
      "现在看看整个生态岛：东崖只剩你 1 名食肉动物，北岸寄生虫已出局，南林 2 株植物非常健康，西谷【AI-独苗食草(两栖类)】仅剩 2 血。",
      "You're the last carnivore. The parasite is gone, both plants are healthy, and the last herbivore has 2 HP."
    ],
    [
      "你的【哺乳类】天赋对脊椎动物造成 2 点伤害！点击「捕食」并悬停/长按独苗食草，可以看到直接血量模拟「2 → 0 (-2)」，点击确认即刻达成【食肉动物专属胜利】！",
      "Select Predation and preview the amphibian. Your mammal deals 2 damage to vertebrates, so the preview shows 2 → 0. Confirm to win with the plants."
    ],
    [
      "执行最后一击：捕食斩杀",
      "Make the Final Attack"
    ],
    [
      "第 8 回合终局：哺乳类（食肉动物）",
      "Round 8 · Mammal Endgame"
    ],
    [
      "⚔ 捕食",
      "⚔ Predation"
    ],
    [
      "哺乳类捕食脊椎动物(两栖类)基础伤害 2 点，直接清空食草达成食肉动物专属胜利！",
      "Mammals deal 2 damage to vertebrates. Remove the last herbivore to win."
    ],
    [
      "终局一击：点击「捕食」→ 悬停/长按「AI-独苗食草(2血)」查看 2→0 预览 → 点击确认夺冠！",
      "Choose Predation. Hover or hold the 2 HP herbivore to preview 2 → 0 HP, then confirm."
    ],
    [
      "请点击「捕食」并选中 AI-独苗食草（两栖类）",
      "Choose Predation and select the AI amphibian."
    ],
    [
      "食肉动物专属胜利",
      "Carnivore Victory"
    ],
    [
      "🏆 哺乳类一击 -2 斩杀最后一只食草动物！你与南林盟友 AI-蕨类、AI-裸子共同达成【食肉动物专属胜利】！",
      "🏆 Your mammal dealt the final 2 HP. You win alongside the fern and gymnosperm."
    ],
    [
      "终局斩杀：食肉动物专属胜利！",
      "Final Strike: Carnivore Victory!"
    ],
    [
      "进阶教程全部通关！",
      "ADVANCED TUTORIAL COMPLETE"
    ],
    [
      "漂亮！三回合协同逆转，达成「食肉动物专属胜利」",
      "Clean 3-round comeback—Carnivore Victory!"
    ],
    [
      "回顾这 3 个回合的教科书级操作：第 6 回合忍住不杀猎物、拉拢植物结盟并削弱同行 → 第 7 回合借势火山与寄生虫一石二鸟触发竞争释放与连带淘汰 → 第 8 回合精准一击收割与植物共赢！",
      "A textbook 3-round sequence: Round 6 held the prey, allied with a plant, and weakened the rival → Round 7 used the volcano and parasite for Competitive Release and host-loss elimination → Round 8 sealed the Carnivore Victory!"
    ],
    [
      "你已完成《竞生岛：生命编年史》基础 4 关 + 进阶 3 关全部教学。",
      "You've completed all 4 Basic and 3 Advanced tutorials in Isle of Selection: Chronicle of Life."
    ],
    [
      "现在点击下方按钮，可前往浏览《规则速查》，随时准备开启 9 人联机实战！",
      "Open the Field Guide below anytime, or jump straight into a 9-player match!"
    ],
    [
      "前往打开《规则速查》",
      "Open Field Guide"
    ],
    [
      "最后一步：请点击页面右上角金色高亮的「规则速查」按钮，完成全部导引！",
      "Final step: Tap the highlighted Field Guide button in the top right to finish!"
    ],
    [
      "已复制邀请链接，发给好友即可加入！",
      "Invite link copied—send it to friends to join!"
    ],
    [
      "已复制邀请链接！",
      "Invite link copied!"
    ],
    [
      "请手动复制地址栏链接",
      "Please copy the URL from your address bar."
    ],
    [
      "脊索爆发 · 撕裂浊流！",
      "Notochord Burst · Break Through the Current"
    ],
    [
      "繁殖生效 +2",
      "Reproduce +2 HP"
    ],
    [
      "捕食 -1",
      "Predation −1"
    ],
    [
      "贝壳格挡！",
      "Blocked by Shell!"
    ],
    [
      "繁殖休整",
      "Reproducing"
    ],
    [
      "全齿虫发来【兼性互利共生】邀请",
      "Omnidens amplus offers Facultative Mutualism"
    ],
    [
      "巨型掠食者全齿虫突然放缓游速，向你发出友善的信号：它提议与你达成【兼性互利共生】（每回合双方各 +0.5 血），让你帮它清理身旁的残渣，换取互不侵犯。你要接受吗？",
      "The giant predator Omnidens amplus slows down and signals a truce: Facultative Mutualism (+0.5 HP each round). Clean up scraps around it, and it won't eat you. Accept?"
    ],
    [
      "同意共生（游过去结盟）",
      "Accept and swim over"
    ],
    [
      "果断拒绝，保持距离",
      "Resolved to refuse, kept a distance"
    ],
    [
      "🤝 你接受了全齿虫的【兼性互利共生】邀请，游向这头巨型掠食者……",
      "🤝 You accept Omnidens's offer of Facultative Mutualism and swim closer…"
    ],
    [
      "接受共生邀请！",
      "Accepted Mutualism!"
    ],
    [
      "⚠ 鸿门宴！全齿虫根本没打算共生——等你游到嘴边，它顺口就把 你(昆明鱼) 吞了下去（你 → 0）！",
      "⚠ It's a trap! Omnidens never meant to share—the moment you swim within reach, it swallows you whole (you → 0 HP)!"
    ],
    [
      "鸿门宴！",
      "A Trap!"
    ],
    [
      "你警惕地甩尾后退，果断拒绝了全齿虫的【兼性互利共生】邀请——全齿虫失望地合上了满口利齿。",
      "You flick your tail back and decline. Omnidens snaps its toothy mouth shut in disappointment."
    ],
    [
      "贝壳格挡",
      "Shell Block"
    ],
    [
      "（脊索摆尾缓冲了部分冲击）",
      "(Notochord cushioned the blow)"
    ],
    [
      "【潜行伏击】命中",
      "Ambush hit"
    ],
    [
      "种间竞争 -1.5",
      "Competition −1.5"
    ],
    [
      "，并制造了贝壳",
      "and grew a Shell"
    ],
    [
      "摄食菌藻 +1",
      "Fed on Algae +1"
    ],
    [
      "种间竞争 -1",
      "Competition −1"
    ],
    [
      "奇虾和全齿虫各失去 3 点生命；贝壳护住太阳女神螺，三叶虫靠底栖习性与外骨骼避险。",
      "Anomalocaris and Omnidens each lose 3 HP. Helcionella hides in its shell; Trilobite weathers it on the seabed."
    ],
    [
      "突发灾变 · 海底浊流",
      "Submarine Turbidity Current"
    ],
    [
      "泥沙滚滚倾泻而下",
      "A wall of silt sweeps down"
    ],
    [
      "奇虾、全齿虫各 −3 血 · 太阳女神螺、三叶虫幸免",
      "Anomalocaris & Omnidens −3 HP each · Helcionella & Trilobite unharmed"
    ],
    [
      "🌊 海底浊流卷翻加拿大奇虾，并将全齿虫冲撞到岩脊上，各 −3 血。太阳女神螺缩入贝壳，三叶虫伏在海床凹处、靠外骨骼挡住砂砾，均未受伤。",
      "🌊 The turbidity current tumbles Anomalocaris and slams Omnidens into a ridge (−3 HP each). Helcionella retreats into its shell and Trilobite hugs the seafloor, both unharmed."
    ],
    [
      "你点亮【脊索】驱动肌节高速摆尾，成功冲出海底浊流，毫发无伤！此后面对潜行伏击时受到的伤害将降至 -2 血。",
      "Your Notochord powers a burst of tail-beats, shooting you clear of the turbidity current unharmed! Future Ambush hits now deal only 2 damage."
    ],
    [
      "脊索高速闪避！",
      "Notochord Dash!"
    ],
    [
      "浊流中的物种遭遇",
      "Species encountered in Turbidity Current"
    ],
    [
      "繁殖 (+2血/下回合)",
      "Reproduce (+2 HP next round)"
    ],
    [
      "放弃本回合其他主动操作，下回合最开始时血量 +2（冷却 2 回合）。",
      "End your turn. Gain 2 HP next round. Two-round cooldown."
    ],
    [
      "进入主动操作",
      "Take Active Actions"
    ],
    [
      "不繁殖，进入本回合主动操作（捕食菌藻、种间竞争、兼性互利共生等）。",
      "Skip reproduction to feed, compete, or offer Facultative Mutualism this turn."
    ],
    [
      "你(昆明鱼) 选择了【繁殖】，下回合开始时血量 +2。",
      "You chose Reproduce. Gain 2 HP at the start of the next round."
    ],
    [
      "繁殖 (下回合+2)",
      "Reproduce (+2 next round)"
    ],
    [
      "捕食菌藻",
      "Feed on Algae"
    ],
    [
      "摄食绿藻、红藻或蓝细菌，自身血量 +1；菌藻血量无穷大，永不减少。",
      "Feed on Green Algae, Red Algae, or Cyanobacteria for +1 HP. Their HP is infinite."
    ],
    [
      "与太阳女神螺或三叶虫掷骰比大小：平局各 -1；大者 -0.5，小者 -1.5。",
      "Roll dice against Helcionella or Trilobite: tie −1 each; higher −0.5, lower −1.5."
    ],
    [
      "需对方同意。每回合开始双方各 +0.5 血；一方退场时另一方 -2 血；互攻即解除。共生期间不能光合作用或寄生特化。",
      "Requires consent. Both gain +0.5 HP/round; if one dies, the other loses 2 HP; attacking breaks it. Suspends Photosynthesis and Parasitic Specialization."
    ],
    [
      "结束当前回合，进入下一轮生态演化。",
      "End your turn and advance to the next round."
    ],
    [
      "共生邀请已同意！",
      "Mutualism Accepted!"
    ],
    [
      "由脊索进化升级而来，将继承至下一地质年代。",
      "Evolved from Notochord; carries over to the next geological period."
    ],
    [
      "🏆 寒武纪通关！进化特征【脊索】正式升级为【原始脊椎】！",
      "🏆 Cambrian Cleared! Notochord evolved into Primitive Spine!"
    ],
    [
      "哪怕你曾天真地主动游到顶级捕食者嘴边谈互利共生，",
      "Even if you swam right into an apex predator's jaws to talk mutualism,"
    ],
    [
      "你甚至在海底浊流里一度试图把泥沙当成自助餐，",
      "Even if you tried to treat a turbidity current like an all-you-can-eat buffet,"
    ],
    [
      "尽管开局曾中过种间竞争的陷阱，",
      "Even after stumbling into early competition traps,"
    ],
    [
      "你的寒武纪演化日志（已存档至结局科普彩蛋）：",
      "Your Cambrian Evo Ledger (saved in the ending extras)"
    ],
    [
      "重温寒武纪",
      "Replay Cambrian"
    ],
    [
      "保存特征并返回大厅",
      "Save Traits & Return to Lobby"
    ],
    [
      "海洋生命爆发式演化；菌藻血量无穷大，不可灭绝",
      "Explosive marine diversification; algae have infinite HP and cannot go extinct."
    ],
    [
      "=== 寒武纪 · 5.18 亿年前 · 澄江浅海 ===",
      "=== Cambrian · 518 Ma · Chengjiang Shallows ==="
    ],
    [
      "你作为早期脊索动物【昆明鱼】诞生，初始携带进化特征【脊索】。",
      "You begin as the early chordate Myllokunmingia fengjiaoa, carrying the Notochord trait."
    ],
    [
      "绿藻、红藻与蓝细菌血量为无穷大（∞），永远无法被灭绝。",
      "Green Algae, Red Algae, and Cyanobacteria have infinite HP (∞) and cannot go extinct."
    ],
    [
      "寒武纪 · 澄江浅海",
      "Cambrian · Chengjiang Shallows"
    ],
    [
      "进化特征【脊索】已载入",
      "Trait Loaded: Notochord"
    ],
    [
      "目标：存活满 10 个回合",
      "Objective: Survive 10 Rounds"
    ],
    [
      "点击启动：脊索闪避！",
      "Tap to Activate: Notochord Dash!"
    ],
    [
      "进化特征：原始脊椎",
      "Trait: Primitive Spine"
    ],
    [
      "进化特征：脊索",
      "Trait: Notochord"
    ],
    [
      "【进化特征 · 原始脊椎】已由脊索进化升级，将继承至下一地质年代（奥陶纪/志留纪）。",
      "[Trait · Primitive Spine] Evolved from Notochord; carries over into the Ordovician and Silurian."
    ],
    [
      "【进化特征 · 脊索】昆明鱼体内柔韧的弹性中轴，浊流中可爆发高速摆尾，并在后续回合缓冲潜行伏击冲击（通关后将进化为【原始脊椎】）。",
      "[Trait · Notochord] A flexible elastic rod along your back. Outswims the turbidity current and cushions Ambush hits to −2 HP. Evolves into Primitive Spine on clear."
    ],
    [
      "回到浊流前重试（第 4 回合）",
      "Retry Before the Current (Round 4)"
    ],
    [
      "回到第 9 回合重新选择",
      "Retry from Round 9"
    ],
    [
      "海底浊流 · 错误选项图鉴",
      "Turbidity Current · Wrong Choices"
    ],
    [
      "已解锁错误选项",
      "Wrong Choices Discovered"
    ],
    [
      "寒武纪隐藏彩蛋",
      "Cambrian Easter Eggs"
    ],
    [
      "初生小鱼不怕虾",
      "Newborn Fish vs. Apex Predator"
    ],
    [
      "顶着不到 3 厘米的身板开局硬刚邻居，结果被奇虾一巴掌送上化石展柜。",
      "Under 3 cm long and you picked a fight on Turn 1. Anomalocaris slapped you straight into a museum case."
    ],
    [
      "上门送餐服务",
      "Door-to-Door Food Delivery"
    ],
    [
      "试图与奇虾或全齿虫谈兼性互利共生，成功把自己送进了对方胃里。",
      "Tried to negotiate Mutualism with Anomalocaris or Omnidens—and delivered yourself straight to their stomach."
    ],
    [
      "通关后收藏原始脊椎。",
      "Clear to unlock Primitive Spine."
    ],
    [
      "第一关 · 寒武纪浅海：脊椎初生",
      "Chapter 1 · Cambrian Shallows: First Backbones"
    ],
    [
      "寒武纪早期寄生管虫；本关锁定寄生于非玩家宿主（三叶虫）",
      "Early parasitic tubeworm. Starts on the trilobite, an NPC host."
    ],
    [
      "寒武纪海洋霸主；擅长【潜行伏击】，对无硬壳目标具压倒性杀伤",
      "Cambrian apex predator. Its Ambush hits unarmored prey especially hard."
    ],
    [
      "巨型泛节肢掠食者；高频主动捕食浅海动物",
      "Giant panarthropod predator that hunts often in the shallows."
    ],
    [
      "早期软体动物；未受伤时造贝壳抵御一次伤害，硬壳免疫海底浊流",
      "Early mollusk. Grows a shell after an unhurt round to block one hit. Its shell withstands turbidity currents."
    ],
    [
      "寒武纪繁盛节肢动物；寒武纪每回合 +1，紧贴海床，依靠底栖习性与外骨骼抵御海底浊流",
      "Cambrian arthropod. Gains 1 HP each round. Its hard exoskeleton and bottom-dwelling habits keep it safe in turbidity currents."
    ],
    [
      "早期脊索动物；体长不足 3cm，无硬壳防御，依靠进化特征【脊索】求生",
      "Early chordate under 3 cm long. No hard shell. Its notochord is its lifeline."
    ],
    [
      "体内柔韧的弹性支撑轴。第 4 回合浊流危机中可点亮冲出泥流；此后你学会了在危机降临时激活它以保命，面对潜行伏击的捕食者时受到的伤害会更小（降至 -2 血），通关后将直接进化升级为【原始脊椎】。",
      "A flexible support rod. Activate it in Round 4 to outswim the turbidity current. After that, incoming Ambush damage drops to 2 HP. On clearing the chapter, it upgrades to Primitive Spine."
    ],
    [
      "永恒的海洋初级生产者；血量无穷大，永远无法被灭绝",
      "An enduring marine primary producer. Infinite HP."
    ],
    [
      "深浅海广布藻类；血量无穷大，永远无法被灭绝",
      "Widespread algae of shallow and deep seas. Infinite HP."
    ],
    [
      "存在逾 30 亿年的地球生命基石；血量无穷大，永远无法被灭绝",
      "A mainstay of life on Earth for over 3 billion years. Infinite HP."
    ],
    [
      "单机剧情模式 · 难度提示",
      "STORY MODE · DIFFICULTY"
    ],
    [
      "先熟悉规则，再迎接真正的演化挑战",
      "Learn the ropes before evolution ups the stakes"
    ],
    [
      "提示：寒武纪与奥陶纪剧本较为简单，并且在这两关里，进化特征是直接赋予的而不是玩家亲自选择的，因此无需操心选错进化特征带来的后果；可让您快速熟悉单机模式的玩法；到了志留纪，难度会明显提升。",
      "The Cambrian and Ordovician ease you into story mode, and in these two chapters evolutionary traits are granted directly rather than chosen by you—so there's no need to worry about picking the wrong trait. Expect a much tougher fight in the Silurian."
    ],
    [
      "开启寒武纪旅程",
      "Begin the Cambrian"
    ],
    [
      "寒武纪 · 5.18 亿年前 · 澄江浅海",
      "CAMBRIAN · 518 MILLION YEARS AGO · CHENGJIANG"
    ],
    [
      "你在寒武纪生命大爆发中诞生",
      "You hatch in the Cambrian Explosion"
    ],
    [
      "你的身份是一条身长不足 3 厘米的【昆明鱼】。虽然你没有利爪、没有硬壳，甚至还没有真正的脊椎，但作为澄江生物群的代表生命之一，你却是现代所有脊椎动物的祖先之一。",
      "You're Myllokunmingia fengjiaoa, a fish less than 3 cm long. No claws. No shell. You don't even have a proper backbone. Yet this little member of the Chengjiang Biota is an early branch of the vertebrate family tree."
    ],
    [
      "弱肉强食的澄江海洋",
      "THE EAT-OR-BE-EATEN SEAS OF CHENGJIANG"
    ],
    [
      "强敌环伺，亦步亦趋",
      "Danger circles the shallows"
    ],
    [
      "此时你还非常弱小，面对奇虾、全齿虫等寒武纪巨型掠食者时，你毫无反抗能力。",
      "You're tiny, and the Cambrian's giants know it. If Anomalocaris or Omnidens amplus comes for you, you can hardly fight back."
    ],
    [
      "机会，还是陷阱？",
      "Opportunity or trap?"
    ],
    [
      "不要以为其他食草动物是你的伙伴，它们会想尽各种办法与你争夺生存资源；幸运的是，你确实有办法在竞争中削弱甚至淘汰它们——这可能是机会，也可能是陷阱。",
      "The other herbivores are your rivals. They'll take every scrap they can get. You could push back and even drive them out. That's either an opportunity or a very good trap."
    ],
    [
      "唤醒底牌",
      "Awaken Your Trump Card"
    ],
    [
      "进化特征觉醒",
      "Evolutionary Trait Awakened"
    ],
    [
      "然而，演化史最终选择了你",
      "But evolution picked you"
    ],
    [
      "你要利用好身上最重要的进化特征——【脊索】，在自然之力和凶猛捕食的连环冲击下，存活满 10 个回合。",
      "Make the most of your Notochord. Survive 10 rounds of disasters and hungry predators."
    ],
    [
      "已加入【进化特征】栏（与天赋、属性并列显示）",
      "Added to Evolutionary Traits, next to Talents and Hidden Traits."
    ],
    [
      "寒武纪生存规则",
      "CAMBRIAN SURVIVAL"
    ],
    [
      "浅海法则与行动边界",
      "Rules of the shallows"
    ],
    [
      "请记住：菌藻类是世界上最简单却最顽强的生命之一，你永远无法使它们真正灭绝，它们的血量是无穷大（∞）。此外，因实力弱小且生命原始，你无法发动防御、绝地反击与心理战，仅能使用捕食、繁殖、种间竞争、兼性互利共生与似然竞争。",
      "Algae and cyanobacteria look simple, but they're here to stay. Their HP is infinite (∞). You're too small and primitive to use Defend, Last Stand, or Psychological Warfare. You can feed, reproduce, compete, propose Facultative Mutualism, or use Apparent Competition."
    ],
    [
      "潜入寒武纪浅海",
      "Dive into the Cambrian"
    ],
    [
      "菌藻类是地球上最简单、却最顽强的生命基石。你永远无法使它们真正灭绝，因此它们的生命值是无穷大（∞）。",
      "Algae and cyanobacteria are among Earth's simplest and toughest organisms. You can't wipe them out, so they have infinite HP (∞)."
    ],
    [
      "寒武纪浅海的资源争夺极为残酷，其他食草动物绝不会与竞争对手结盟——对方警惕地游开了。",
      "Resources are scarce in the Cambrian shallows. Your fellow herbivore eyes the competition and swims off."
    ],
    [
      "寒武纪生态提示",
      "CAMBRIAN ECOLOGY"
    ],
    [
      "寒武纪物种尚无结盟倾向",
      "It's too early for alliances"
    ],
    [
      "在 5.18 亿年前的澄江浅海，菌藻类尚未演化出复杂的互利共生机制，而同生态位的食草邻居彼此间只有赤裸裸的资源争夺，绝不会与你结盟。\n\n请不必再向植物或食草动物反复发送共生申请——把宝贵的行动次数留给捕食菌藻与稳健繁殖吧（至于向食肉动物提议共生，那只会变成上门送餐）。",
      "In the Chengjiang seas of 518 million years ago, algae and cyanobacteria have yet to evolve complex mutualisms. Herbivores sharing your niche are here for the same food, and they're in no mood to share.\n\nSave your turns for feeding and reproducing. Sending more offers won't win over plants or herbivores. As for offering a carnivore a deal? That's just door-to-door food delivery."
    ],
    [
      "在 5.18 亿年前的澄江浅海，菌藻类尚未演化出复杂的互利共生机制，而同生态位的食草邻居彼此间只有赤裸裸的资源争夺，绝不会与你结盟。",
      "In the Chengjiang seas of 518 million years ago, algae and cyanobacteria have yet to evolve complex mutualisms. Herbivores sharing your niche are here for the same food, and they're in no mood to share."
    ],
    [
      "请不必再向植物或食草动物反复发送共生申请——把宝贵的行动次数留给捕食菌藻与稳健繁殖吧（至于向食肉动物提议共生，那只会变成上门送餐）。",
      "Save your turns for feeding and reproducing. Sending more offers won't win over plants or herbivores. As for offering a carnivore a deal? That's just door-to-door food delivery."
    ],
    [
      "⚠ 【寄生锁定】你的种群持续繁盛（连续保持高血量），吸引了原始寄生蠕虫的注意！它执行宿主转换寄生到了你身上，此后每回合都将吸取你的生机（-0.5 血）！",
      "⚠ HOST SWITCH · Your population has been thriving, and the parasitic tubeworm noticed. You're its new host. Lose 0.5 HP each round."
    ],
    [
      "第 1 回合（自由选择）：点击「繁殖」或跳过进入主动操作（捕食菌藻 / 种间竞争 / 兼性互利共生）。",
      "Round 1 · Reproduce or skip to your actions. Feed on algae, compete, or propose Facultative Mutualism."
    ],
    [
      "第 2 回合 · 奇虾潜行伏击命中！",
      "ROUND 2 · ANOMALOCARIS AMBUSH"
    ],
    [
      "无甲之躯遭到降维打击（-4 血）",
      "No armor, no chance (−4 HP)"
    ],
    [
      "暗处骤然扑出的奇虾以巨型前肢将你重创！你的身体剧烈震颤，本回合已无力繁殖——快趁机吞食菌藻稳住生机，或借「似然竞争」将压力引向邻居！",
      "Anomalocaris lunges from the dark and crushes you in its giant frontal appendages. You're too shaken to reproduce this round. Feed on algae to recover, or redirect the pressure with Apparent Competition."
    ],
    [
      "强忍剧痛，继续求生",
      "Shake it off"
    ],
    [
      "全齿虫扑向太阳女神螺，却被对方坚硬的碳酸钙贝壳硬生生弹回！没有硬壳的你显得格外脆弱。",
      "Omnidens amplus lunges at Helcionella and bounces right off its calcium carbonate shell. Suddenly, being soft-bodied feels like a design flaw."
    ],
    [
      "第 3 回合末 · 演化危机警告",
      "END OF ROUND 3 · CRISIS AHEAD"
    ],
    [
      "你的种群已滑落至崩溃边缘！",
      "Your population is on the brink"
    ],
    [
      "经过奇虾的重创与太阳女神螺的竞争挤压，你的血量已岌岌可危。请注意保持自己的血量——如果这支微小而珍贵的脊索血脉在此断绝，地球的演化史也会由此改写。",
      "Between Anomalocaris and competition from Helcionella, your HP is dangerously low. If your little chordate lineage ends here, the history of life takes a different turn."
    ],
    [
      "进入第 4 回合",
      "Enter Round 4"
    ],
    [
      "第 4 回合 · 突发自然灾变",
      "ROUND 4 · DISASTER"
    ],
    [
      "海底浊流倾泻而下！",
      "A turbidity current barrels down the seabed!"
    ],
    [
      "风暴掀起的泥沙沿海床倾泻而下。你在浊流边缘看见了截然不同的命运：",
      "A storm has stirred up a torrent of sediment. At the edge of the flow, your neighbors fare very differently."
    ],
    [
      "幸免",
      "Safe"
    ],
    [
      "它贴住岩面，把柔软的身体缩进贝壳下，让裹挟砂砾的泥流从壳面滑过。",
      "It clings to the rock and tucks under its shell. Grit and mud race right over it."
    ],
    [
      "它伏在海床的凹处，稳住身体；坚硬的外骨骼挡住了砂砾的擦撞。",
      "It braces in a hollow on the seabed. Its exoskeleton takes the scrape of the gravel."
    ],
    [
      "−3 血",
      "−3 HP"
    ],
    [
      "它在水中被急流卷翻，外骨骼挡住了一部分砂砾，但游泳叶和伸出的捕食附肢仍在翻滚中受创。",
      "The current tumbles it end over end. Its exoskeleton deflects some grit, but its swimming flaps and projecting feeding appendages take a beating."
    ],
    [
      "它试图抓住海床，却被冲离落脚处，裹在泥沙中撞上岩脊。",
      "It tries to grip the seabed. The current rips it loose and slams it into a ridge."
    ],
    [
      "泥流已近在眼前。如果你的支系就此断绝，鱼类、两栖类、爬行类、哺乳类、乃至人类，或许都将不复存在；即使它们依然出现，也不再携带着你的血脉！\n\n危急关头，你决定：",
      "The mud is almost on top of you. If your lineage ends here, fish, amphibians, reptiles, mammals, and even humans may never exist. If they do, they won't be descended from you.\n\nIn the split second you have left, you decide to…"
    ],
    [
      "泥流已近在眼前。如果你的支系就此断绝，鱼类、两栖类、爬行类、哺乳类、乃至人类，或许都将不复存在；即使它们依然出现，也不再携带着你的血脉！",
      "The mud is almost on top of you. If your lineage ends here, fish, amphibians, reptiles, mammals, and even humans may never exist. If they do, they won't be descended from you."
    ],
    [
      "危急关头，你决定：",
      "In the split second you have left, you decide to…"
    ],
    [
      "把自己埋在沙子里",
      "Bury yourself in the sand"
    ],
    [
      "躲进海底泥沙，等待浊流过去",
      "Hide in the sediment until the current passes."
    ],
    [
      "你被沙子淹没在演化的长河中",
      "Buried in the sands of time"
    ],
    [
      "你以为钻进沙子就能避开风浪，却只是提前为自己选好了墓碑。滚滚浊流瞬间将海底封死——5 亿年后，古生物学家在澄江页岩里发现了保存完好的你，但脊椎动物的故事也在此戛然而止。",
      "You dig in to wait out the storm. Congratulations on picking your own grave. The current seals the seabed in seconds. Half a billion years later, paleontologists find you beautifully preserved in Chengjiang shale. The vertebrate story ends right there."
    ],
    [
      "为避免受伤而放松下来，顺着水流漂流",
      "Relax and drift"
    ],
    [
      "节省体力，随波逐流",
      "Save your strength. Go with the flow."
    ],
    [
      "你被狂暴的暗流彻底吞没",
      "Swallowed by the current"
    ],
    [
      "面对高密度海底浊流，放弃抵抗等于交出命运。你松弛的身体瞬间被混乱的暗流扯入深海泥潭，连一丝挣扎的波纹都没能留下。",
      "The dense flow sweeps you into the mud. Your last act of energy conservation doesn't make so much as a ripple."
    ],
    [
      "奋力游泳，强硬对抗暗流",
      "Swim against the current"
    ],
    [
      "以不到 3 厘米的身躯正面迎击泥流",
      "All 3 centimeters of you versus a wall of mud."
    ],
    [
      "浊流？听起来很有营养",
      "Turbidity current? Sounds nutritious."
    ],
    [
      "张开嘴，准备大快朵颐",
      "Open wide. Dinner is served."
    ],
    [
      "你自己变成了海里的营养",
      "You became the nutrients"
    ],
    [
      "你的好奇心与好胃口令人敬佩，只可惜这次被『消化』的是你。滚滚泥沙裹挟着你沉入黑暗海底，经由分解者之手，你光荣地变成了寒武纪海洋的营养。",
      "Your curiosity and appetite were admirable. The decomposers felt the same way about you. Buried on the dark seafloor, you make one last contribution to the Cambrian food web."
    ],
    [
      "绝境逆转 · 脊索响应！",
      "AGAINST THE ODDS · NOTOCHORD ACTIVATED"
    ],
    [
      "区区 3 厘米，竟敢直面海底浊流？",
      "Three centimeters against a wall of mud?"
    ],
    [
      "就在泥沙合拢的刹那，你体内那根独一无二的柔韧骨轴骤然亮起！\n请立刻点击下方（或顶部栏）发光的【脊索】图标，激发肌节高速摆尾！",
      "As the mud closes in, the flexible rod along your back lights up.\nTap the glowing Notochord icon below or in the top bar. Fire your muscle segments and kick hard."
    ],
    [
      "就在泥沙合拢的刹那，你体内那根独一无二的柔韧骨轴骤然亮起！",
      "As the mud closes in, the flexible rod along your back lights up."
    ],
    [
      "请立刻点击下方（或顶部栏）发光的【脊索】图标，激发肌节高速摆尾！",
      "Tap the glowing Notochord icon below or in the top bar. Fire your muscle segments and kick hard."
    ],
    [
      "点亮【脊索】· 高速摆尾冲出浊流",
      "Activate Notochord"
    ],
    [
      "脊索闪避成功！",
      "NOTOCHORD ESCAPE"
    ],
    [
      "你在泥沙合拢前撕开了生路",
      "You break through before the mud closes in"
    ],
    [
      "脊索像一张拉满的弹性长弓骤然回弹，带动全身肌节爆发出远超同代生物的冲刺推力，让你安然冲出浊流边缘！\n\n你第一次认识到背后的这根脊索蕴藏着巨大潜力，并且学会了在危机降临时激活它以保命。你的爆发力在同时代生物中处于前列，因此，在接下来的第 5–10 回合里，当你面对潜行伏击的捕食者时，你受到的伤害会更小（仅 -2 血，而非 -3 或 -4 血）。\n\n遭到重创的奇虾与全齿虫被迫停止追击，本回合双双选择了【繁殖】休整。趁现在喘一口气，准备迎接自由生存博弈吧！",
      "Your notochord springs back like a drawn bow. Waves of muscle contractions rocket you out of the current.\n\nYou've learned to use that burst of speed under pressure. In Rounds 5–10, an incoming Ambush deals only 2 HP of damage instead of 3 or 4.\n\nBattered by the current, Anomalocaris and Omnidens amplus both call off the hunt and reproduce this round. Catch your breath. From here on, survival is up to you."
    ],
    [
      "脊索像一张拉满的弹性长弓骤然回弹，带动全身肌节爆发出远超同代生物的冲刺推力，让你安然冲出浊流边缘！",
      "Your notochord springs back like a drawn bow. Waves of muscle contractions rocket you out of the current."
    ],
    [
      "你第一次认识到背后的这根脊索蕴藏着巨大潜力，并且学会了在危机降临时激活它以保命。你的爆发力在同时代生物中处于前列，因此，在接下来的第 5–10 回合里，当你面对潜行伏击的捕食者时，你受到的伤害会更小（仅 -2 血，而非 -3 或 -4 血）。",
      "You've learned to use that burst of speed under pressure. In Rounds 5–10, an incoming Ambush deals only 2 HP of damage instead of 3 or 4."
    ],
    [
      "遭到重创的奇虾与全齿虫被迫停止追击，本回合双双选择了【繁殖】休整。趁现在喘一口气，准备迎接自由生存博弈吧！",
      "Battered by the current, Anomalocaris and Omnidens amplus both call off the hunt and reproduce this round. Catch your breath. From here on, survival is up to you."
    ],
    [
      "开始第 4 回合行动",
      "Play Round 4"
    ],
    [
      "脊索爆发 · 潜力触顶",
      "NOTOCHORD · LIMIT REACHED"
    ],
    [
      "你扛住了霸主的偷袭，却也触到了脊索的上限",
      "You survived the ambush. Your notochord has reached its limit."
    ],
    [
      "面对奇虾再度袭来的潜行伏击，你不再像第 2 回合那样束手无策——背后的脊索瞬间绷紧回弹，硬生生为你卸去了致命冲击！\n\n从初生时的险些折戟，到如今能在顶级掠食者的偷袭下稳住生机，你已经将这根柔韧脊索的潜力发掘到了上限。但它终究只是一根尚未骨化的支撑轴：面对越来越凶险的海洋演替，你仍然需要更强、更坚固的进化特征，才能在未来的竞争中真正取得优势。",
      "Anomalocaris ambushes you again. This time your notochord snaps taut, taking the force out of what could have been a killing blow.\n\nYou've come a long way since your first near miss. But a notochord is still an unossified support rod. As the seas grow more dangerous, you'll need something sturdier."
    ],
    [
      "面对奇虾再度袭来的潜行伏击，你不再像第 2 回合那样束手无策——背后的脊索瞬间绷紧回弹，硬生生为你卸去了致命冲击！",
      "Anomalocaris ambushes you again. This time your notochord snaps taut, taking the force out of what could have been a killing blow."
    ],
    [
      "从初生时的险些折戟，到如今能在顶级掠食者的偷袭下稳住生机，你已经将这根柔韧脊索的潜力发掘到了上限。但它终究只是一根尚未骨化的支撑轴：面对越来越凶险的海洋演替，你仍然需要更强、更坚固的进化特征，才能在未来的竞争中真正取得优势。",
      "You've come a long way since your first near miss. But a notochord is still an unossified support rod. As the seas grow more dangerous, you'll need something sturdier."
    ],
    [
      "咬牙撑到最后",
      "Hold Out to the End"
    ],
    [
      "第 5 回合 · 自由生存开启！你已学会借【脊索】爆发卸力，面对潜行伏击时仅受 -2 血伤害。稳健繁殖与摄食菌藻，撑完第 10 回合即获胜！",
      "Round 5 · You're on your own. Incoming Ambushes now deal 2 HP. Keep feeding and reproducing. Survive Round 10 to win."
    ],
    [
      "演化支系中断 · 第 2 回合",
      "LINEAGE LOST · ROUND 2"
    ],
    [
      "开场就说过——那可能是陷阱，你还真踩了！",
      "We said it could be a trap. You went for it anyway."
    ],
    [
      "身长不到 3 厘米、浑身上下连块像样的硬壳都没有，开局第一回合就敢冲上去找带壳邻居单挑，这份勇气连奇虾都忍不住为你鼓掌——然后顺手一巴掌把你拍进了澄江页岩。\n\n自然选择向来专治各种不服：弱小者开局先吃菌藻、搞繁殖稳住血线，活下来才有资格谈竞争！",
      "Under 3 cm long, without so much as a shell, you challenged an armored neighbor on turn one. Even Anomalocaris applauded your nerve. Then it slapped you straight into the Chengjiang shale.\n\nNatural selection has a cure for picking fights. If you're small, eat your algae and reproduce first. You can pick a fight when you're alive to finish it."
    ],
    [
      "身长不到 3 厘米、浑身上下连块像样的硬壳都没有，开局第一回合就敢冲上去找带壳邻居单挑，这份勇气连奇虾都忍不住为你鼓掌——然后顺手一巴掌把你拍进了澄江页岩。",
      "Under 3 cm long, without so much as a shell, you challenged an armored neighbor on turn one. Even Anomalocaris applauded your nerve. Then it slapped you straight into the Chengjiang shale."
    ],
    [
      "自然选择向来专治各种不服：弱小者开局先吃菌藻、搞繁殖稳住血线，活下来才有资格谈竞争！",
      "Natural selection has a cure for picking fights. If you're small, eat your algae and reproduce first. You can pick a fight when you're alive to finish it."
    ],
    [
      "顶级掠食者的突袭终结了这一支系",
      "An apex predator ends your lineage"
    ],
    [
      "没有硬壳保护的昆明鱼无法硬扛奇虾的潜行伏击。记住：菌藻是无穷尽的能量来源，开局先通过捕食菌藻或繁殖拉高种群韧性，才能熬过第一波致命冲击。",
      "An unarmored Myllokunmingia can't take an Ambush from Anomalocaris head-on. Algae are an endless food source. Feed or reproduce early to survive the first hit."
    ],
    [
      "演化支系中断 · 第 3 回合",
      "LINEAGE LOST · ROUND 3"
    ],
    [
      "刚挨完奇虾一顿毒打，居然还敢找邻居约架？",
      "Anomalocaris just walloped you. And you picked another fight?"
    ],
    [
      "第 2 回合刚被奇虾拍得七荤八素，转头就顶着残血冲去跟邻居拼刺刀——暗流里的奇虾都看呆了，只好贴心地再补上一记致命追击，送你提前入驻古生物博物馆。\n\n记住：在寒武纪，先干饭和繁殖保命，比逞一时之勇管用得多！",
      "You barely survived Round 2 and went straight after your neighbor on a sliver of HP. Even Anomalocaris was stunned. It recovered just in time to punch your ticket to the fossil museum.\n\nIn the Cambrian, a full stomach and a new generation beat a brave last stand."
    ],
    [
      "第 2 回合刚被奇虾拍得七荤八素，转头就顶着残血冲去跟邻居拼刺刀——暗流里的奇虾都看呆了，只好贴心地再补上一记致命追击，送你提前入驻古生物博物馆。",
      "You barely survived Round 2 and went straight after your neighbor on a sliver of HP. Even Anomalocaris was stunned. It recovered just in time to punch your ticket to the fossil museum."
    ],
    [
      "记住：在寒武纪，先干饭和繁殖保命，比逞一时之勇管用得多！",
      "In the Cambrian, a full stomach and a new generation beat a brave last stand."
    ],
    [
      "演化支系中断 · 跨物种外交翻车",
      "LINEAGE LOST · DIPLOMACY GONE WRONG"
    ],
    [
      "它们同意了——然后顺手把你当成了加餐",
      "They accepted. Then they had you as a snack."
    ],
    [
      "为顶级捕食者清理碎屑以换取不被捕食的特权？抱歉，寒武纪的掠食者没有那么高的智力，却有相当好的胃口。\n\n它们热情地招呼你游近谈「兼性互利共生」，只是想把你骗过去直接吃掉。恭喜你用不到 3 厘米的身躯，完成了地球历史上最早的一次上门送餐服务。",
      "Clean debris off an apex predator in exchange for safe passage? Cambrian predators have small brains and very healthy appetites.\n\nThey waved you over to discuss Facultative Mutualism and ate you instead. Congratulations. At under 3 cm, you've made Earth's first doorstep food delivery."
    ],
    [
      "为顶级捕食者清理碎屑以换取不被捕食的特权？抱歉，寒武纪的掠食者没有那么高的智力，却有相当好的胃口。",
      "Clean debris off an apex predator in exchange for safe passage? Cambrian predators have small brains and very healthy appetites."
    ],
    [
      "它们热情地招呼你游近谈「兼性互利共生」，只是想把你骗过去直接吃掉。恭喜你用不到 3 厘米的身躯，完成了地球历史上最早的一次上门送餐服务。",
      "They waved you over to discuss Facultative Mutualism and ate you instead. Congratulations. At under 3 cm, you've made Earth's first doorstep food delivery."
    ],
    [
      "重创之后未及时止血，种群彻底溃散",
      "Your population never recovered from the ambush"
    ],
    [
      "第 2 回合遭遇伏击重创后，如果你没有第一时间吞食菌藻稳住血线，就会在邻居的生态位挤压中黯然退场。活下来，才有资格谈竞争！",
      "Feed on algae as soon as the Round 2 Ambush leaves you hurt. Otherwise, competition from your neighbors will finish the job."
    ],
    [
      "演化支系中断 · 能量枯竭",
      "Lineage Ended · Starvation"
    ],
    [
      "连续两回合未能摄食，种群在饥饿中消亡",
      "Two rounds without a meal. Starvation wins."
    ],
    [
      "在竞争激烈的寒武纪浅海，无论是食肉动物还是食草动物，连续 2 个回合未能成功捕食都会因能量枯竭损失 1 点生命。\n\n海洋里遍布无穷无尽的菌藻，别让饥饿替掠食者收尾——保持摄食与繁殖的稳定节奏，再试一次！",
      "Any animal that goes two rounds without feeding loses 1 HP to starvation in the Cambrian shallows.\n\nThere's algae everywhere. Don't let hunger finish the predators' work. Feed and reproduce regularly, then try again."
    ],
    [
      "在竞争激烈的寒武纪浅海，无论是食肉动物还是食草动物，连续 2 个回合未能成功捕食都会因能量枯竭损失 1 点生命。",
      "Any animal that goes two rounds without feeding loses 1 HP to starvation in the Cambrian shallows."
    ],
    [
      "海洋里遍布无穷无尽的菌藻，别让饥饿替掠食者收尾——保持摄食与繁殖的稳定节奏，再试一次！",
      "There's algae everywhere. Don't let hunger finish the predators' work. Feed and reproduce regularly, then try again."
    ],
    [
      "演化支系中断",
      "Lineage Ended"
    ],
    [
      "寒武纪的浪潮带走了这一支系",
      "Your lineage was swept out of the Cambrian"
    ],
    [
      "寒武纪海洋里，绝大多数早期演化实验都悄无声息地落幕了。记住：你不是靠蛮力赢下这片海洋的——合理利用无穷尽的菌藻补给与繁殖节奏，并用似然竞争分担火力，再试一次！",
      "Most Cambrian experiments in evolution ended quietly. Muscle won't win this sea for you. Feed on the endless algae, time your breeding, and use Apparent Competition to draw fire away."
    ],
    [
      "寒武纪通关 · 浅海存续",
      "CAMBRIAN CLEARED · SHALLOWS SURVIVED"
    ],
    [
      "祝贺！你挺过了自然灾变与超级捕食者的联合冲击",
      "You survived a disaster and the ocean's fiercest hunters"
    ],
    [
      "在奇虾、全齿虫的围猎与海底浊流的双重考验下，你以不到 3 厘米的身躯守住了生命的火种，让脊椎动物的血脉成功延续。",
      "At under 3 cm, you outlasted Anomalocaris, Omnidens amplus, and a turbidity current. Your lineage lives on."
    ],
    [
      "历经数百万年的自然选择，你背部的软骨结构开始逐步包裹脊索与脆弱的神经索，【脊索】正式进化升级为【原始脊椎】！从此，你成为了真正的早期脊椎动物。",
      "Over millions of years of natural selection, cartilage forms around the notochord and vulnerable nerve cord. Notochord upgrades to Primitive Spine. You're now an early vertebrate."
    ],
    [
      "身为r策略者的你，终于意识到了一条属于弱者的生存法则：频繁进行种间竞争、与强大的掠食者硬碰硬会使你快速走向灭亡，而积极繁殖、多多捕食海洋里无穷无尽的菌藻才是繁衍生息之道。",
      "As an r-strategist, you've learned how the little guys survive. Picking fights and taking on big predators gets you killed. Feed on abundant algae and reproduce often."
    ],
    [
      "古生物科普 · 为什么「脊椎」改变了地球的命运？",
      "PALEONTOLOGY · How a backbone changed life on Earth"
    ],
    [
      "相比节肢动物受限于蜕壳与重量的外骨骼，内生骨骼（从柔韧的脊索演化为分节的脊椎）既严密保护了中枢神经系统，又为强健的肌肉提供了更高效的杠杆支点，使动物能够突破体型天花板、实现高速游动与敏捷转向。正是这根小小的骨轴，在未来五亿年里撑起了鱼类冲出海洋、爬行动物征服大陆、鸟类飞向蓝天，以及人类直立行走的壮阔史诗。",
      "An arthropod has to molt its exoskeleton to grow, and armor adds weight. An internal skeleton protects the central nervous system and gives muscles leverage, making larger bodies, faster swimming, and tighter turns possible. Over the next half billion years, that small support rod helps set the stage for vertebrates to take to land, birds to take flight, and humans to walk upright."
    ],
    [
      "在演化博弈中存活并达成章节目标",
      "Survive and complete the chapter objectives."
    ],
    [
      "演化者",
      "Evolution Explorer"
    ],
    [
      "灭绝",
      "Extinct"
    ],
    [
      "寒武纪 · 518 Ma",
      "Cambrian · 518 Ma"
    ],
    [
      "查看进化特征",
      "View Evolutionary Traits"
    ],
    [
      "📜 演化日志",
      "📜 Evo Ledger"
    ],
    [
      "快速重开",
      "Quick Restart"
    ],
    [
      "退出战役",
      "Exit Campaign"
    ],
    [
      "单机剧情战役",
      "Single-Player Campaign"
    ],
    [
      "跳过开场",
      "Skip Intro"
    ],
    [
      "饥饿 -1",
      "Starvation −1"
    ],
    [
      "原始寄生蠕虫已转换宿主寄生到你身上！",
      "The parasitic tubeworm has switched to you!"
    ],
    [
      "宿主均已撤离",
      "All hosts withdrew."
    ],
    [
      "寄生汲取 -0.5",
      "Parasitic Drain −0.5"
    ],
    [
      "单机剧情",
      "Story Mode"
    ],
    [
      "暂无进化特征。",
      "No evolutionary traits yet."
    ],
    [
      "知道了",
      "Got It"
    ],
    [
      "触发【似然竞争】机会",
      "Apparent Competition Available"
    ],
    [
      "你刚遭到食肉动物捕食！可指定一名血量 ≥ 你的食草邻居发动似然竞争（令其血量 -1），将生态压力分摊出去：",
      "A carnivore just attacked you! Target a herbivore neighbor with HP ≥ yours for Apparent Competition (−1 HP) to shift the pressure:"
    ],
    [
      "放弃发动",
      "Skip"
    ],
    [
      "似然竞争 -1",
      "Apparent Competition −1"
    ],
    [
      "失去兼性互利共生伙伴",
      "Lost Facultative Mutualism Partner"
    ],
    [
      "种群势能耗尽",
      "Population Exhausted"
    ],
    [
      "上一页",
      "Previous"
    ],
    [
      "剧情演出",
      "Story Scene"
    ],
    [
      "下一页",
      "Next"
    ],
    [
      "本关",
      "This Chapter"
    ],
    [
      "快速重开（跳过开场）",
      "Quick Restart (Skip Intro)"
    ],
    [
      "返回大厅",
      "Back to Lobby"
    ],
    [
      "生态特征介绍",
      "Ecological Traits"
    ],
    [
      "生态位图鉴",
      "Field Guide"
    ],
    [
      "新物种登场",
      "New Species Enters"
    ],
    [
      "跳过介绍",
      "Skip Introduction"
    ],
    [
      "下一个 →",
      "Next →"
    ],
    [
      "场外新物种 · 种间竞争取代",
      "Incoming Species · Interspecific Competition"
    ],
    [
      "🎲 6 vs 2 · 压倒胜出！",
      "🎲 6 vs 2 · Decisive Win!"
    ],
    [
      "萨卡班甲鱼 · 已灭绝",
      "Sacabambaspis janvieri · Extinct"
    ],
    [
      "晚奥陶世大灭绝第二幕 · 缺氧底层水上涌",
      "END-ORDOVICIAN EXTINCTION · ANOXIC UPWELLING"
    ],
    [
      "↕ 滑动查看更多地质年代剧集",
      "↕ Scroll for more chapters"
    ],
    [
      "扩展章节",
      "Expansion Chapters"
    ],
    [
      "← 返回战役",
      "← Back to Campaign"
    ],
    [
      "← 返回大厅",
      "← Back to Lobby"
    ],
    [
      "剧集档案",
      "Chapter Records"
    ],
    [
      "累计试错",
      "Attempts"
    ],
    [
      "次",
      "Attempts"
    ],
    [
      "通关状态",
      "Completion"
    ],
    [
      "继承的进化特征",
      "Inherited Traits"
    ],
    [
      "尚未通关",
      "Uncleared"
    ],
    [
      "隐藏彩蛋",
      "Easter Eggs"
    ],
    [
      "演化基因码与存档管理",
      "Gene Code and Saves"
    ],
    [
      "复制基因码，或粘贴此前的基因码以恢复演化进度。",
      "Copy your Gene Code or paste an earlier one to restore your progress."
    ],
    [
      "当前基因码",
      "Current Gene Code"
    ],
    [
      "复制基因码",
      "Copy Gene Code"
    ],
    [
      "导入基因码",
      "Import Gene Code"
    ],
    [
      "导入恢复",
      "Restore"
    ],
    [
      "重置本地档案",
      "Reset Local Progress"
    ],
    [
      "✅ 演化基因码已复制到剪贴板！",
      "✅ Gene Code copied!"
    ],
    [
      "请长按上方输入框手动全选复制。",
      "Press and hold the field above to select and copy the code."
    ],
    [
      "🧬 演化基因码导入成功！",
      "🧬 Gene Code imported!"
    ],
    [
      "导入成功，演化日志已更新。",
      "Import complete. Evo Ledger updated."
    ],
    [
      "再次点击确认清空",
      "Tap Again to Reset"
    ],
    [
      "已清空本地演化档案。",
      "Local progress cleared."
    ],
    [
      "基因码格式无效，请确认以 EVO1- 或 EVO2- 开头并完整粘贴",
      "Invalid Gene Code format. Make sure it starts with EVO1- or EVO2- and is pasted in full."
    ],
    [
      "基因码校验失败（可能遗漏字符或被修改），请重新复制完整代码",
      "Gene Code checksum failed (missing or altered characters). Please copy the full code again."
    ],
    [
      "不支持的基因码版本",
      "Unsupported Gene Code Version"
    ],
    [
      "房角石气室潜艇解剖剖面图",
      "Cameroceras Buoyancy-Chamber Cutaway"
    ],
    [
      "金色气室 · 充气上浮",
      "Gold Gas Chambers · Rise"
    ],
    [
      "深蓝水室 · 注水下潜",
      "Blue Fluid Chambers · Dive"
    ],
    [
      "中央体管 · 精准调压",
      "Siphuncle · Buoyancy Control"
    ],
    [
      "骨质甲胄 · 硬抗啃咬",
      "Bony Armor · Brace for the Bite"
    ],
    [
      "厚重骨质头盾稳稳抵住巨型房角石的角质喙冲击",
      "Your bony head shield holds against Cameroceras's beak."
    ],
    [
      "原始苔藓 · 0 ➔ 10000",
      "Early Moss · 0 → 10,000"
    ],
    [
      "晚奥陶世大冰期降临",
      "Late Ordovician Ice Age"
    ],
    [
      "掠食者",
      "Predators"
    ],
    [
      "侧线觉醒 · 洞察暗流震动",
      "Lateral Line · Detect Water Movement"
    ],
    [
      "🏆 巨型房角石在冰海饥荒中彻底灭绝！",
      "🏆 Giant Cameroceras starved to extinction in the frozen sea!"
    ],
    [
      "🌊 侧线预警 · 无伤脱身！",
      "🌊 Lateral Line Alert · Slipped Away Unharmed!"
    ],
    [
      "请选择你的被动响应：",
      "Choose a response."
    ],
    [
      "🛡️ 防御 (25%免伤/50%-1/25%-2)",
      "🛡️ Defend (25% Block / 50% -1 / 25% -2)"
    ],
    [
      "💥 绝地反击 (自身-2,对方血量不变)",
      "💥 Desperate Counter (-2 HP self, foe gains 0)"
    ],
    [
      "不操作 (承受基础伤害)",
      "No Action (Take base damage)"
    ],
    [
      "未防御重创 -3.5！",
      "Undefended Hit −3.5!"
    ],
    [
      "💥 绝地反击！",
      "💥 Desperate Counter!"
    ],
    [
      "🛡️ 防御大成功！",
      "🛡️ Perfect Defense!"
    ],
    [
      "（防御生效，承受 1 点伤害）",
      "(Defended: took 1 damage)"
    ],
    [
      "（防御失误，承受 2 点伤害）",
      "(Defense slipped: took 2 damage)"
    ],
    [
      "❄ 房角石被绝地反击逼退，在冰海中休整，错过本轮捕食。",
      "❄ Last Stand drove Cameroceras back into the icy sea, costing it this round's hunt."
    ],
    [
      "摄食 +1",
      "Fed +1"
    ],
    [
      "浅海礁盘危机",
      "Reef Crisis"
    ],
    [
      "房角石与五桨翼鲎合围礁盘；如何应对近在咫尺的撕咬？",
      "Cameroceras and Pentecopterus corner you on the reef. How do you survive the lunge?"
    ],
    [
      "突发危机 · 礁盘合围",
      "CRISIS · REEF AMBUSH"
    ],
    [
      "房角石自上方张口压下",
      "Cameroceras dives from above"
    ],
    [
      "五桨翼鲎封死了侧翼退路",
      "Pentecopterus blocks the flank"
    ],
    [
      "骨甲硬抗成功！",
      "Bony Armor Held!"
    ],
    [
      "危机现场",
      "Crisis Scene"
    ],
    [
      "骨质头盾 · 抗压就绪",
      "Bony Head Shield · Ready"
    ],
    [
      "晚奥陶世大冰期",
      "Late Ordovician Ice Age"
    ],
    [
      "原始苔藓暴涨至 10000；全员食草 −2 血；房角石 −4 血（享竞争释放 +1）；藻类减产至 +0.5 血",
      "Early Moss reaches 10,000 HP. Herbivores −2 HP. Cameroceras −4 HP after +1 from Competitive Release. Algae restore 0.5 HP."
    ],
    [
      "大反转 · 晚奥陶世大冰期",
      "THE TWIST · LATE ORDOVICIAN ICE AGE"
    ],
    [
      "原始苔藓血量 0 ➔ 10000（占领陆地）",
      "Early Moss HP 0 → 10,000 (colonized land)"
    ],
    [
      "全员食草 −2 · 房角石 −4（竞争释放 +1）· 藻类 +0.5",
      "Herbivores −2 · Cameroceras −4 (+1 Release) · Algae +0.5"
    ],
    [
      "❄ 五桨翼鲎 受冰期海退影响退入深水避寒，退出本场海域。",
      "❄ Falling seas drove Pentecopterus into deeper waters, removing it from this match."
    ],
    [
      "🌱 惊天反转！原始苔藓早已悄悄登陆并占领大陆，血量暴涨至 10000！",
      "🌱 Early Moss had already moved ashore. It's taken over the continent and surged to 10,000 HP!"
    ],
    [
      "在晚奥陶世大冰期严寒冲击中退出浅海",
      "Withdrew from the shallows during the Ice Age"
    ],
    [
      "竞争释放 +1",
      "Competitive Release +1"
    ],
    [
      "进入本回合主动操作（捕食藻类、种间竞争、兼性互利共生）。",
      "Proceed to actions (Feed on Algae, Competition, or Facultative Mutualism)."
    ],
    [
      "你(萨卡班甲鱼) 选择了【繁殖】，下回合开始时血量 +2。",
      "You chose Reproduce. Gain 2 HP at the start of the next round."
    ],
    [
      "捕食藻类 (+0.5)",
      "Feed on Algae (+0.5)"
    ],
    [
      "捕食植物 (+1)",
      "Feed on Plants (+1)"
    ],
    [
      "受大冰期影响藻类减产，捕食浮游微藻或绿藻仅回复 +0.5 血（可重置饥饿计数）。",
      "Ice Age slowdown: feeding on Planktonic Microalgae or Green Algae restores only +0.5 HP (still resets starvation)."
    ],
    [
      "摄食浮游微藻、绿藻（或尚未退离海域的原始苔藓），自身血量 +1。",
      "Feed on Planktonic Microalgae, Green Algae (or Early Moss still in the sea) for +1 HP."
    ],
    [
      "与正形贝或海百合掷骰比大小（平局各 -1；大者 -0.5，小者 -1.5）。淘汰竞争对手可切断房角石的食物来源！",
      "Roll dice against Orthis or Sea Lily (tie −1 each; higher −0.5, lower −1.5). Eliminating rivals cuts off Cameroceras's food!"
    ],
    [
      "向其他物种提议兼性互利共生（需对方同意）。",
      "Offer Facultative Mutualism to another species (requires consent)."
    ],
    [
      "🛡 你(萨卡班甲鱼) 开启了【防御】，收拢身躯以骨质甲胄戒备！",
      "🛡 You (Sacabambaspis) raise your Bony Armor and brace for impact!"
    ],
    [
      "骨甲防御就绪",
      "Armor Guard Ready"
    ],
    [
      "兼性互利共生达成！",
      "Facultative Mutualism Formed!"
    ],
    [
      "🏆 奥陶纪通关！解锁下一时代（志留纪）特征【初生颌】！",
      "🏆 Ordovician cleared! Primitive Jaw unlocked for the Silurian."
    ],
    [
      "哪怕你曾试图用清澈的眼神感化掠食者，",
      "Even if you tried to melt a predator's heart with those big round eyes,"
    ],
    [
      "尽管你曾一度忘了举起自己辛苦进化出的铠甲，",
      "Even if you forgot to raise the armor you spent an era growing,"
    ],
    [
      "尽管你曾一度放任房角石吃饱过冬，",
      "Even if you let Cameroceras feast through the winter,"
    ],
    [
      "你的奥陶纪演化日志：",
      "Your Ordovician Evo Ledger"
    ],
    [
      "重温奥陶纪",
      "Replay Ordovician"
    ],
    [
      "奥陶纪生物大辐射",
      "Great Ordovician Biodiversification Event"
    ],
    [
      "浅海礁盘空前繁荣；房角石与五桨翼鲎主宰海洋，原始苔藓悄悄登陆",
      "Reefs boom; Cameroceras and Pentecopterus rule the sea while Early Moss creeps ashore."
    ],
    [
      "=== 奥陶纪 · 4.6 亿年前 · 冈瓦纳浅海 ===",
      "=== Ordovician · 460 Ma · Gondwana Shallows ==="
    ],
    [
      "你作为披甲无颌鱼【萨卡班甲鱼】登场，携带进化特征【原始脊椎】与【骨质甲胄】。",
      "You enter as the armored jawless fish Sacabambaspis janvieri, carrying Primitive Spine and Bony Armor."
    ],
    [
      "浮游微藻与绿藻血量为无穷大（∞）；遭到食肉动物捕食时可触发被动【防御】。",
      "Planktonic microalgae and green algae have infinite HP. Use Defend if a carnivore attacks."
    ],
    [
      "奥陶纪 · 冈瓦纳浅海",
      "Ordovician · Gondwana Shallows"
    ],
    [
      "进化特征【骨质甲胄】+【原始脊椎】已载入",
      "Traits Loaded: Bony Armor + Primitive Spine"
    ],
    [
      "点击点亮：骨质甲胄硬抗！",
      "Tap to Activate: Brace with Bony Armor!"
    ],
    [
      "进化特征：初生颌已解锁",
      "Trait Unlocked: Primitive Jaw"
    ],
    [
      "进化特征：骨质甲胄 · 侧线 · 原始脊椎",
      "Traits: Bony Armor · Lateral Line · Primitive Spine"
    ],
    [
      "10000 (陆地)",
      "10,000 (land)"
    ],
    [
      "原始苔藓已占领潮湿大陆，引发晚奥陶世大冰期！",
      "Early Moss has colonized the damp continents, triggering the Late Ordovician Ice Age!"
    ],
    [
      "0 (海域无踪)",
      "0 (sea missing)"
    ],
    [
      "奇怪……它血量归零却没有灭绝",
      "Odd… It reached 0 HP, but it hasn't gone extinct."
    ],
    [
      "继承自寒武纪，本关常驻",
      "Inherited from the Cambrian; active all chapter"
    ],
    [
      "点击查看侧线说明",
      "Tap to view Lateral Line info"
    ],
    [
      "【进化特征 · 侧线】分布于萨卡班甲鱼头盾与体侧的感觉沟与神经孔（寒武纪昆明鱼尚不具备）。能在掠食者扑来时提前感知水流震动，有一定概率在防御前直接无伤逃脱！",
      "[Trait · Lateral Line] Sensory canals along your head shield and flanks (absent in Myllokunmingia). Detects approaching currents for a chance to slip away unharmed before defending!"
    ],
    [
      "【进化特征 · 初生颌】由鳃弓演化而来，将继承至下一地质年代（志留纪）。",
      "[Trait · Primitive Jaw] Evolved from gill arches; carries over into the Silurian."
    ],
    [
      "【进化特征 · 骨质甲胄 & 侧线】厚重骨质头盾助你在捕食中发动被动【防御】硬扛冲击；【侧线】可提前感知水流压差、有概率在交锋前无伤逃脱；同时常驻继承自寒武纪的【原始脊椎】。",
      "Bony Armor lets you defend against predation. Lateral Line senses water movement and can let you escape unharmed. Primitive Spine is inherited from the Cambrian and stays active."
    ],
    [
      "回到危机前重试（第 4 回合）",
      "Retry Before the Crisis (Round 4)"
    ],
    [
      "礁盘危机 · 错误选项图鉴",
      "Reef Crisis · Wrong Choices"
    ],
    [
      "奥陶纪隐藏彩蛋",
      "Ordovician Easter Eggs"
    ],
    [
      "铠甲白长了",
      "Wasted Armor"
    ],
    [
      "第 2 回合房角石扑到脑门上了都没点防御，白白浪费了辛苦进化出的骨质甲胄。",
      "Cameroceras was already on top of you in Round 2 and you still didn't hit Defend. There goes that hard-earned armor."
    ],
    [
      "帮霸主渡过难关",
      "You Helped the Apex Predator Survive"
    ],
    [
      "通关后收藏骨质甲胄、侧线与初生颌。",
      "Clear the chapter to collect Bony Armor, Lateral Line, and Primitive Jaw."
    ],
    [
      "第二关 · 奥陶纪浅海：甲胄与冰潮",
      "Chapter 2 · Ordovician Shallows: Armor and Ice"
    ],
    [
      "让房角石永不再对你构成威胁",
      "End the threat from Cameroceras."
    ],
    [
      "奥陶纪壳栖钻孔寄生多毛类；初始锁定寄生正形贝，每回合吸取 -0.5 血",
      "Shell-boring parasitic polychaete. Starts on Orthis and drains 0.5 HP each round."
    ],
    [
      "奥陶纪巨型直壳头足类霸主；气室壳赋予潜艇般机动性，但极度依赖温暖浅海与充足猎物",
      "A giant straight-shelled cephalopod with submarine-like maneuverability. It needs warm shallows and plenty of prey."
    ],
    [
      "奥陶纪巨型板足鲎（海蝎）；带刺捕食附肢与桨状尾足兼备的浅海巡猎者",
      "A giant sea scorpion with spiny feeding appendages and swimming paddles. Hunts the shallows."
    ],
    [
      "奥陶纪繁盛底栖双壳滤食者；固着于海床，难以逃离环境剧变",
      "A bottom-dwelling, two-valved filter feeder. Anchored in place and vulnerable to rapid environmental change."
    ],
    [
      "奥陶纪固着高位滤食棘皮动物；以羽腕滤食浮游微藻，晚奥陶世灭绝中损失惨重",
      "A stalked filter-feeding echinoderm. Its feathery arms catch microalgae. Sea lilies suffered heavy losses in the end-Ordovician extinction."
    ],
    [
      "奥陶纪披甲无颌鱼；开局自带【原始脊椎】、【骨质甲胄】与【侧线】，既能提前感知暗流脱身，又能以厚重头甲稳健防御",
      "Armored jawless fish. Starts with Primitive Spine, Bony Armor, and Lateral Line. Sense approaching predators or let the head shield take the hit."
    ],
    [
      "由寒武纪【脊索】进化继承而来的软骨脊椎基底。本关全程常驻作为内骨骼支撑，无需主动激活。",
      "A cartilaginous support inherited from the Cambrian Notochord. Always active this chapter."
    ],
    [
      "覆盖头部与躯干前段的厚重骨质护甲。让你在遭到捕食时能够发动【防御】抗衡掠食者，并在第 4 回合危机中硬扛撕咬。",
      "Heavy bone plates cover your head and forebody. Use Defend against predators and brace for the attack in Round 4."
    ],
    [
      "分布于头盾与体侧的感觉沟与神经孔（寒武纪昆明鱼尚不具备）。能在掠食者扑来时提前捕捉水流压差与震动，有一定概率在防御前直接抢先逃脱、不受伤害。",
      "Sensory canals and pores on the head shield and flanks detect vibrations and water movement. They give you a chance to dodge predators before you need to defend."
    ],
    [
      "奥陶纪海洋浮游生物革命的初级生产者；血量无穷大，但大冰期后减产（捕食仅 +0.5 血）",
      "A primary producer of the Ordovician plankton revolution. Infinite HP. After the ice age begins, feeding on it restores just 0.5 HP."
    ],
    [
      "奥陶纪浅海广布大型藻类；血量无穷大，但大冰期后减产（捕食仅 +0.5 血）",
      "Widespread shallow-water algae. Infinite HP. After the ice age begins, feeding on it restores just 0.5 HP."
    ],
    [
      "悄悄登上潮湿陆地的原始植物先锋；看似在海洋里极易被吃光，却在岸上酝酿着改写地球气候的巨变",
      "A pioneer of damp land. Easy to graze down at sea, but quietly getting ready to change the climate ashore."
    ],
    [
      "奥陶纪 · 4.6 亿年前 · 冈瓦纳浅海",
      "ORDOVICIAN · 460 MILLION YEARS AGO · GONDWANA"
    ],
    [
      "回望寒武纪，迎接新的演化考题",
      "New seas, new rules"
    ],
    [
      "回想寒武纪的艰难求生：那时的你身长不足 3 厘米、浑身无甲，唯有克制冲动、远离种间竞争、靠繁殖与无穷菌藻稳住血脉，才熬过了奇虾的围猎。请牢记这条铁律——在奥陶纪，和寒武纪一样，你必须找出并遵从与真实演化史相仿的唯一正确策略，才能极大概率赢得进化的胜利。",
      "In the Cambrian you were under 3 cm and unarmored. You survived Anomalocaris by keeping your head down, breeding, and eating plenty of algae. The Ordovician has its own lessons. Your best chance is to follow a strategy that echoes the history of life."
    ],
    [
      "披甲登场 · 萨卡班甲鱼",
      "MEET THE ARMORED SACABAMBASPIS"
    ],
    [
      "披上铠甲，认识你的新身份",
      "New era. New armor. New you."
    ],
    [
      "经历过寒武纪的毒打后，你意识到一身坚硬装甲对生存的决定性作用，于是自然也选择披上了铠甲——认识你的新角色吧：【萨卡班甲鱼】。对，就是赫尔辛基博物馆里的现象级生物、互联网上爆火的萨卡班甲鱼。至于你问你是怎么从昆明鱼进化成萨卡班甲鱼的？那得问造物主了。",
      "After the beating you took in the Cambrian, you can see the appeal of a good suit of armor. Meet Sacabambaspis janvieri, star of the Helsinki museum and the internet. How did you get here from Myllokunmingia? You'll have to ask the Creator."
    ],
    [
      "骨质甲胄 + 原始脊椎",
      "Bony Armor + Primitive Spine"
    ],
    [
      "已载入【进化特征】栏（原始脊椎常驻，骨质甲胄守护要害）",
      "Added to Evolutionary Traits. Your spine is always active and your armor guards your vital areas."
    ],
    [
      "感知新的感官器官",
      "Discover Your New Sense"
    ],
    [
      "感官突破 · 侧线系统",
      "SENSORY UPGRADE · LATERAL LINE"
    ],
    [
      "听见水流的颤动：【侧线】",
      "Feel the water move"
    ],
    [
      "除了厚重的骨质甲胄，你还演化出了寒武纪昆明鱼所不具备的感官利器——【侧线】。这是一排沿头盾与体侧排布的浅沟与感觉孔，内部布满神经末梢，能敏锐捕捉掠食者游近时掀起的细微水流压差与震动。当房角石或五桨翼鲎向你发起捕食时，【侧线】有一定概率让你在交锋前抢先察觉危机，直接无伤脱身！",
      "Beyond heavy bony armor, you have evolved a sensory weapon that Cambrian Myllokunmingia lacked—the Lateral Line. These shallow canals and sensory pores along your head shield and flanks are packed with nerve endings that detect subtle water-pressure differentials and vibrations from approaching predators. When Cameroceras or Pentecopterus attacks, Lateral Line gives you a chance to sense the danger in advance and slip away unharmed!"
    ],
    [
      "侧线系统（水流感知）",
      "Lateral Line (Water Movement)"
    ],
    [
      "已载入【进化特征】栏（捕食来临前有概率抢先察觉并无伤逃脱）",
      "Added to Evolutionary Traits. Gives you a chance to evade an attack unharmed."
    ],
    [
      "环顾奥陶纪海洋",
      "Survey the Ordovician"
    ],
    [
      "奥陶纪生物大辐射（GOBE）",
      "GREAT ORDOVICIAN BIODIVERSIFICATION EVENT"
    ],
    [
      "海底前所未有地拥挤而繁荣",
      "The seabed has never been busier"
    ],
    [
      "寒武纪生命大爆发的余波已基本停止，紧接着而来的是【奥陶纪生物大辐射】——寒武纪奠定了生物多样性的基础，而奥陶纪的生命则在原有身体构型的基础上不断演化，产生大量新的目、科、属和种，进一步向不同生活空间扩展。",
      "After the Cambrian Explosion came the Great Ordovician Biodiversification Event. Cambrian life established many major body plans. Ordovician life built on them, branching into new orders, families, genera, and species that filled new habitats."
    ],
    [
      "新一代海洋霸主崛起",
      "New rulers of the sea"
    ],
    [
      "原本空空如也的海底布满了腕足动物、珊瑚和海百合，食物网日益复杂。昔日你最畏惧的敌人——奇虾虽未灭绝，但已经开始走下坡路；取而代之的是新一代软体动物霸主——以角石为代表。",
      "Brachiopods, corals, and sea lilies crowd the seabed. Food webs are growing more complex. The great radiodont predators of your youth are in decline. Now straight-shelled cephalopods rule the seas."
    ],
    [
      "望向潮湿的海岸",
      "Look Toward the Shore"
    ],
    [
      "陆地的第一缕绿意",
      "THE FIRST GREEN ON LAND"
    ],
    [
      "悄悄登上陆地的原始苔藓",
      "Early moss creeps ashore"
    ],
    [
      "最值得注意的是植物。海洋中的浮游微藻与绿藻依旧繁盛，但有一小撮类似苔藓的原始植物已经悄悄登上了陆地。尽管它们还完全没有摆脱对海洋的依赖、更没有征服陆地，在浅海边缘甚至随时会被食草动物啃食一空——但这无疑是一个奇妙的开始。",
      "Planktonic microalgae and green algae still thrive offshore. Meanwhile, a few mosslike plants have made it onto wet land. They still depend on water and are easy pickings near the shore. Every conquest starts somewhere."
    ],
    [
      "查看海洋霸主档案",
      "Meet the Apex Predator"
    ],
    [
      "特别档案 · 海洋顶级掠食者",
      "SPECIMEN FILE · APEX PREDATOR"
    ],
    [
      "深海潜艇：巨型直壳霸主【房角石】",
      "Cameroceras, the Ordovician submarine"
    ],
    [
      "以【房角石】为代表的大型软体动物统治着奥陶纪的海洋，一个你或许更加熟悉的名字叫做“鹦鹉螺”。它们的体型巨大，外套膜分泌了坚固的贝壳以保护柔软的内脏囊；贝壳的内部存在一节节分隔的气室，通过体管调节气室中的海水与气体比例，因此能够像潜艇一样在水中精准悬停、急速升降，获得极高的机动性——完全不输你的脊椎。",
      "Giant mollusks led by Cameroceras rule the Ordovician seas—relatives of a creature you may know better as the nautilus. Their massive bodies are protected by sturdy shells secreted by the mantle around their soft visceral mass. Inside the shell are segmented gas chambers regulated by a central siphuncle that balances seawater and gas, letting them hover precisely and rise or dive rapidly like a submarine—agility that rivals your backbone."
    ],
    [
      "查看本关目标",
      "View the Objective"
    ],
    [
      "本关目标与生存提示",
      "OBJECTIVE & SURVIVAL"
    ],
    [
      "【本关胜利目标】：存活下来，并让房角石永不再对你构成威胁。\n\n如今你身披骨质甲胄，已不再是寒武纪里那条只能被动挨打的昆明鱼。如果你想赢得最终的胜利，主动发起竞争或许是必不可少的——但请保持耐心，抓住最恰当的时机再出手。\n\n你已解锁【绝地反击】技能，但因房角石与五桨翼鲎无法记住你的威慑，本关依然无法发动【心理战】。一个至关重要的提示：所有食草与食肉动物连续 2 回合未成功捕食都会因饥饿 -1 血。",
      "Survive and put an end to the threat from Cameroceras.\n\nYou're armored now. You can pick a fight and sometimes win. Be patient and wait for the right opening.\n\nLast Stand is unlocked. Cameroceras and Pentecopterus don't remember threats, so Psychological Warfare is unavailable. Any herbivore or carnivore that goes two rounds without feeding loses 1 HP."
    ],
    [
      "【本关胜利目标】：存活下来，并让房角石永不再对你构成威胁。",
      "Survive and put an end to the threat from Cameroceras."
    ],
    [
      "如今你身披骨质甲胄，已不再是寒武纪里那条只能被动挨打的昆明鱼。如果你想赢得最终的胜利，主动发起竞争或许是必不可少的——但请保持耐心，抓住最恰当的时机再出手。",
      "You're armored now. You can pick a fight and sometimes win. Be patient and wait for the right opening."
    ],
    [
      "你已解锁【绝地反击】技能，但因房角石与五桨翼鲎无法记住你的威慑，本关依然无法发动【心理战】。一个至关重要的提示：所有食草与食肉动物连续 2 回合未成功捕食都会因饥饿 -1 血。",
      "Last Stand is unlocked. Cameroceras and Pentecopterus don't remember threats, so Psychological Warfare is unavailable. Any herbivore or carnivore that goes two rounds without feeding loses 1 HP."
    ],
    [
      "潜入奥陶纪浅海",
      "Dive into the Ordovician"
    ],
    [
      "海洋藻类是奥陶纪食物网的初级生产者，血量为无穷大（∞）；但受后期大冰期影响，捕食回复量可能发生剧变。",
      "Marine algae are primary producers with infinite HP. When the ice age hits, feeding on them may restore less HP."
    ],
    [
      "🌿 原始苔藓在浅海中的血量已降至 0——奇怪的是，它既没有变灰也没有宣告灭绝，只是从海域中悄然隐去了踪迹……",
      "🌿 Early moss has reached 0 HP. It hasn't gone gray or been marked extinct. It just slipped out of sight…"
    ],
    [
      "第 1 回合：可先摄食藻类或原始苔藓稳住血线，遭到食肉动物捕食时可触发被动【防御】。",
      "Round 1 · Feed on algae or early moss. Defend is available if a predator attacks."
    ],
    [
      "第 2 回合：正形贝与海百合正在啃食原始苔藓，留意房角石的动向并稳住血线。",
      "Round 2 · Orthis and the sea lily are grazing on early moss. Watch Cameroceras and keep your HP up."
    ],
    [
      "第 2 回合 · 放弃防御，遭到重创！",
      "ROUND 2 · YOU LEFT YOURSELF OPEN"
    ],
    [
      "你没有点击【防御】，被房角石迎面重创（-3.5 血）",
      "You skipped Defend. Cameroceras hit you for 3.5 HP."
    ],
    [
      "面对俯冲扑来的房角石，你竟然放弃了被动【防御】！没有收拢身躯用骨甲迎敌的你被触手狠狠拍中，血量暴跌，险些当场出局。\n\n此刻的你身受重伤、破绽百出，嗅到血腥味的掠食者们已经彻底盯上了你……",
      "You left your flank exposed as Cameroceras dived. Its tentacles slammed you. You barely stayed in the game.\n\nYou're badly hurt, and the predators can smell it."
    ],
    [
      "面对俯冲扑来的房角石，你竟然放弃了被动【防御】！没有收拢身躯用骨甲迎敌的你被触手狠狠拍中，血量暴跌，险些当场出局。",
      "You left your flank exposed as Cameroceras dived. Its tentacles slammed you. You barely stayed in the game."
    ],
    [
      "此刻的你身受重伤、破绽百出，嗅到血腥味的掠食者们已经彻底盯上了你……",
      "You're badly hurt, and the predators can smell it."
    ],
    [
      "强撑残躯，继续求生",
      "Keep Going"
    ],
    [
      "🛡 面对房角石的俯冲扑击，你提前举起的【骨质甲胄】稳稳护住了要害！",
      "🛡 You braced with Bony Armor and blocked Cameroceras's lunge!"
    ],
    [
      "观察提示：只要正形贝与海百合还在浅海安稳繁衍，房角石就能随时捕食它们补充能量，几乎不会陷入饥饿。",
      "As long as Orthis and the sea lily thrive on the reef, Cameroceras has an easy meal. It's unlikely to starve."
    ],
    [
      "第 4 回合 · 浅海危机突袭",
      "ROUND 4 · CORNERED ON THE REEF"
    ],
    [
      "巨型房角石与五桨翼鲎封锁了浅海礁盘！",
      "Cameroceras and Pentecopterus have blocked your escape!"
    ],
    [
      "水流骤然紊乱，房角石排空半数气室从上方悄无声息地压低身形，直直朝礁盘中央的你张开触手与坚硬角质喙；与此同时，五桨翼鲎在礁石间游弋封死了侧翼退路。眼看血盆大口近在咫尺，你决定：",
      "The current stirs. Cameroceras slips down from above, tentacles spread and beak open. Pentecopterus cuts off the side routes. You've got seconds to decide."
    ],
    [
      "锁定中",
      "Lining Up a Strike"
    ],
    [
      "它悬停在礁盘正上方，气室微调保持着极佳的伏击高度，正准备一口咬下。",
      "It adjusts its buoyancy and hovers just above the reef, ready to bite."
    ],
    [
      "正形贝 & 海百合",
      "Orthis & Sea Lily"
    ],
    [
      "近在咫尺",
      "Right Beside You"
    ],
    [
      "两位固着在礁石上的食草邻居无处可逃，就挤在你身旁不远处的泥沙与岩面上。",
      "Your two herbivore neighbors are anchored to the reef. They have nowhere to run, either."
    ],
    [
      "逃无可逃的刹那，你的大脑（虽然还不算太大）飞速闪过四个念头：",
      "Your brain, modest as it is, comes up with four ideas."
    ],
    [
      "藏进一边的珊瑚里",
      "Hide in the coral"
    ],
    [
      "借着茂密的珊瑚礁丛隐蔽身形",
      "Squeeze into the shelter of the reef."
    ],
    [
      "你藏得很认真，但房角石绝不是瞎子",
      "You hid very carefully. Cameroceras still found you."
    ],
    [
      "你缩进珊瑚缝里以为神不知鬼不觉，却被房角石精准探入触手一把揪了出来。\n\n虽然古生物学界对房角石的具体视力尚无定论，但它绝对不是瞎子——更何况后世的头足类软体动物（如章鱼、乌贼）视力极其发达，且眼球结构上完全没有“盲点”！",
      "You wedge yourself between the corals and hold still. A tentacle reaches in and plucks you out.\n\nWe don't know how well Cameroceras saw. Its distant cephalopod relatives, including octopuses and squid, have excellent vision. They don't even have our retinal blind spot."
    ],
    [
      "你缩进珊瑚缝里以为神不知鬼不觉，却被房角石精准探入触手一把揪了出来。",
      "You wedge yourself between the corals and hold still. A tentacle reaches in and plucks you out."
    ],
    [
      "虽然古生物学界对房角石的具体视力尚无定论，但它绝对不是瞎子——更何况后世的头足类软体动物（如章鱼、乌贼）视力极其发达，且眼球结构上完全没有“盲点”！",
      "We don't know how well Cameroceras saw. Its distant cephalopod relatives, including octopuses and squid, have excellent vision. They don't even have our retinal blind spot."
    ],
    [
      "古生物与生理科普 · 为什么脊椎动物的眼睛有“盲点”，而头足类没有？",
      "ANATOMY · Why Do Vertebrate Eyes Have a Blind Spot, While Cephalopods Don't?"
    ],
    [
      "包括人类、鱼类、鸟类与哺乳类在内的所有脊椎动物，在演化中都形成了“倒置式视网膜”：感光细胞朝向眼球后方，神经纤维必须先铺在视网膜表面，再汇总成视神经穿过视网膜通向大脑——这个穿出点没有感光细胞，于是形成了天生的视觉“盲点”。而章鱼、乌贼等头足类软体动物独立演化出了“正置式视网膜”，神经纤维直接从感光细胞后方引出，完全不遮挡光线，因此天生没有盲点！",
      "In vertebrate eyes, the photoreceptors face away from incoming light. Nerve fibers run in front of the retina and converge at the optic disc, where the optic nerve exits. There are no photoreceptors at that spot. In the camera eyes of octopuses and squid, nerve fibers leave from behind the photoreceptors, so there's no equivalent blind spot."
    ],
    [
      "呆着不动，让它咬一口",
      "Hold still and let it bite"
    ],
    [
      "放弃挣扎，节省体力",
      "Save your strength and trust your armor."
    ],
    [
      "全力摆尾冲向海面逃跑",
      "Dash for the surface"
    ],
    [
      "试图凭速度甩开海底的包围网",
      "Try to outrun the ambush from below."
    ],
    [
      "你一头撞进了房角石的怀里",
      "You swam right into its arms"
    ],
    [
      "你忘了头顶正悬停着一艘气室潜艇。当你奋力冲出礁盘掩体时，早就在上层水域守株待兔的房角石只需轻轻张开触手，就顺理成章地收下了这份自己送上门的午餐。",
      "You forgot about the living submarine overhead. The moment you shoot out of cover, Cameroceras opens its tentacles and accepts delivery of lunch."
    ],
    [
      "转过身，用正前方那对清澈的大眼睛死死瞪住它",
      "Turn and stare it down"
    ],
    [
      "发动萨卡班甲鱼的精神威慑",
      "Deploy the full power of those big, innocent eyes."
    ],
    [
      "眼神很清澈，肉质也很鲜美",
      "Bright eyes. Delicious fish."
    ],
    [
      "你那双挤在鼻尖上方、像车头灯一样的呆萌大眼确实让掠食者愣了足足一秒——然后它迅速得出结论：这么蠢萌的猎物肯定很好抓。4.6 亿年后，赫尔辛基博物馆失去了一位顶流明星。",
      "Those two headlights on the front of your face stop the predator for a whole second. Then it decides something that adorable ought to be easy to catch. In 460 million years, the Helsinki museum will be short one superstar."
    ],
    [
      "以静制动 · 甲胄共鸣！",
      "STAND YOUR GROUND · ARMOR READY"
    ],
    [
      "放弃挣扎？不——你是在用骨甲赌它硌牙！",
      "Bite down. See how that goes."
    ],
    [
      "房角石的角质喙已经重重咬在了你的头盾上！请立刻点击下方（或顶部栏）亮起的【骨质甲胄】标本徽章，让它尝尝硬骨头的滋味！",
      "Cameroceras has its beak on your head shield. Tap the glowing Bony Armor badge below or in the top bar. Give it something to chew on."
    ],
    [
      "点亮【骨质甲胄】· 硬扛这一口",
      "Activate Bony Armor"
    ],
    [
      "骨质甲胄立功！",
      "BONY ARMOR HELD"
    ],
    [
      "房角石被硌得慌，转头祸害了你的邻居",
      "Cameroceras gets a sore beak. Your neighbors get the rest."
    ],
    [
      "咔嘣一声闷响！房角石一口咬在你厚实的骨质头盾上，巨大的咬合力依然震掉了你 1 点生命（你 −1 血），但坚硬的骨板把房角石硌得嘴疼！它嫌弃地甩开你，转而气急败坏地连同五桨翼鲎一起扑向旁边的邻居——【正形贝】与【海百合】双双受创（各 −2 血）！\n\n当你缓缓重新游起时，完好无损的厚重头盾让你第一次真正体会到防御的底气——在强敌环伺的奥陶纪浅海，这身骨质甲胄正是你安身立命的最大依仗。\n\n硝烟散去，浅海礁盘暂时恢复了寂静。正形贝与海百合缩在礁石缝里元气大伤，而这片浅海的资源与生态位终究有限——接下来该如何借势破局，全由你自己观察与抉择。",
      "Crunch! The force costs you 1 HP, but your head shield gives Cameroceras a sore beak. It tosses you aside and joins Pentecopterus in attacking Orthis and the sea lily. Both lose 2 HP.\n\nYou swim away, head shield intact. In these waters, good armor is the difference between a narrow escape and lunch.\n\nThe reef goes quiet. Orthis and the sea lily are licking their wounds, and there is only so much food and room to go around. What happens next is up to you."
    ],
    [
      "咔嘣一声闷响！房角石一口咬在你厚实的骨质头盾上，巨大的咬合力依然震掉了你 1 点生命（你 −1 血），但坚硬的骨板把房角石硌得嘴疼！它嫌弃地甩开你，转而气急败坏地连同五桨翼鲎一起扑向旁边的邻居——【正形贝】与【海百合】双双受创（各 −2 血）！",
      "Crunch! The force costs you 1 HP, but your head shield gives Cameroceras a sore beak. It tosses you aside and joins Pentecopterus in attacking Orthis and the sea lily. Both lose 2 HP."
    ],
    [
      "当你缓缓重新游起时，完好无损的厚重头盾让你第一次真正体会到防御的底气——在强敌环伺的奥陶纪浅海，这身骨质甲胄正是你安身立命的最大依仗。",
      "You swim away, head shield intact. In these waters, good armor is the difference between a narrow escape and lunch."
    ],
    [
      "硝烟散去，浅海礁盘暂时恢复了寂静。正形贝与海百合缩在礁石缝里元气大伤，而这片浅海的资源与生态位终究有限——接下来该如何借势破局，全由你自己观察与抉择。",
      "The reef goes quiet. Orthis and the sea lily are licking their wounds, and there is only so much food and room to go around. What happens next is up to you."
    ],
    [
      "第 7 回合末 · 气候异变预警",
      "END OF ROUND 7 · COLD SNAP"
    ],
    [
      "海水骤然变冷，海洋藻类开始减产！",
      "The sea chills, and the algae slow down"
    ],
    [
      "浅海表层的水温正在以反常的速度骤降，海平面隐约开始后退。你敏锐地察觉到，【浮游微藻】与【绿藻】的生长明显放缓——\n\n⚠ 提前预警：从第 8 回合起，受冰期降温影响，所有食草动物捕食浮游微藻或绿藻都只能回复 +0.5 血（而非 +1 血）！这也会让残血的正形贝与海百合更难翻身。\n\n一场席卷全球的剧变正在逼近，而真正的推手，竟然不在海里……",
      "Surface waters are cooling fast. Sea level starts to fall. Planktonic microalgae and green algae aren't growing as quickly.\n\n⚠ From Round 8, eating algae restores 0.5 HP instead of 1. Orthis and the sea lily will have a harder time recovering.\n\nGlobal upheaval is coming. And it started on land…"
    ],
    [
      "浅海表层的水温正在以反常的速度骤降，海平面隐约开始后退。你敏锐地察觉到，【浮游微藻】与【绿藻】的生长明显放缓——",
      "Surface waters are cooling fast. Sea level starts to fall. Planktonic microalgae and green algae aren't growing as quickly."
    ],
    [
      "⚠ 提前预警：从第 8 回合起，受冰期降温影响，所有食草动物捕食浮游微藻或绿藻都只能回复 +0.5 血（而非 +1 血）！这也会让残血的正形贝与海百合更难翻身。",
      "⚠ From Round 8, eating algae restores 0.5 HP instead of 1. Orthis and the sea lily will have a harder time recovering."
    ],
    [
      "一场席卷全球的剧变正在逼近，而真正的推手，竟然不在海里……",
      "Global upheaval is coming. And it started on land…"
    ],
    [
      "迎接第 8 回合",
      "Enter Round 8"
    ],
    [
      "第 8 回合 · 晚奥陶世大冰期爆发！",
      "ROUND 8 · LATE ORDOVICIAN GLACIATION"
    ],
    [
      "它没有灭绝——它只是占领了陆地",
      "The moss moved ashore and took over"
    ],
    [
      "还记得前两回合被你们啃到 0 血、却始终没有显示灭绝的【原始苔藓】吗？它根本没有死！\n\n悄悄逃离海洋的原始植物已经在潮湿荒芜的冈瓦纳大陆上疯狂蔓延，生命力瞬间暴涨至 10000！铺天盖地的苔藓大幅加速了大陆岩石的硅酸盐风化，持续抽干大气中的二氧化碳；再叠加冈瓦纳大陆漂移至南极与火山活动，地球的温室保温层轰然崩塌——【晚奥陶世大冰期】就此降临！\n\n【古生物科普 · 地球史上第一次生物大灭绝（LOME）】\n约 4.45–4.43 亿年前，巨型冰盖覆盖了南半球大陆并锁住海量海水，全球海平面骤降约 100 米，原本繁盛的浅海大陆架大片裸露干涸；随后冰期结束时的快速升温与海平面回升，又将深海缺氧、富含金属毒物的底层水推上浅海，形成了致命的“两幕式打击”。这场显生宙“五大生物大灭绝”的首战抹去了约 85% 的海洋物种与近半数海洋属——腕足动物、三叶虫、海百合、笔石、珊瑚与巨型房角石类惨遭洗牌，却也意外为耐寒、耐低氧的早期脊椎动物在志留纪的崛起腾出了生态位！\n\n• 场上剧变：寒潮瞬间席卷浅海，所有食草动物（含你自身）统一承受 −2 血严寒冲击；五桨翼鲎在海退中撤离，并按【竞争释放】规则为房角石带来 +1 血；巨型浅海霸主【房角石】遭到冰海一次性重创（−4 血），此后不再自动掉血，只受“连续 2 回合未成功捕食 −1 血”的饥饿铁律约束；浮游微藻与绿藻全面减产至捕食仅回复 +0.5 血。趁现在彻底清空它的猎物，依托【侧线】预警、【防御】与【绝地反击】连续断其进食，用纯正的饥饿机制将它活活饿死！",
      "Remember the Early Moss you grazed down to 0 HP without an extinction notice? It never died!\n\nThe early plants that slipped out of the sea have spread across damp, barren Gondwana—their HP skyrocketing to 10,000! Vast carpets of moss sharply accelerated silicate weathering of continental rocks, steadily drawing down atmospheric CO₂. Combined with Gondwana's drift over the South Pole and volcanic activity, Earth's greenhouse blanket collapsed—and the Late Ordovician Ice Age arrived!\n\nPALEONTOLOGY · The First Mass Extinction in Earth's History (LOME)\nAbout 445–443 million years ago, massive ice sheets covered southern continents and locked up vast volumes of seawater. Global sea level fell by roughly 100 m, exposing thriving shallow continental shelves. When rapid warming ended the ice age and seas rose again, anoxic, toxic metal-rich deep waters surged into the shallows—delivering a lethal two-pulse strike. This first of the Phanerozoic Big Five mass extinctions erased about 85% of marine species and nearly half of marine genera—devastating brachiopods, trilobites, sea lilies, graptolites, corals, and giant endocerids, while unexpectedly opening niches for cold- and low-oxygen-tolerant early vertebrates to rise in the Silurian!\n\n• Battlefield upheaval: Freezing cold strikes the shallows, dealing 2 HP damage to every herbivore (including you). Pentecopterus withdraws as sea levels drop, granting Cameroceras +1 HP via Competitive Release. Cameroceras then suffers a one-time cold shock (−4 HP); thereafter it no longer loses HP automatically, only losing 1 HP whenever it goes two rounds without feeding. Planktonic microalgae and green algae now restore only +0.5 HP. Clear out its other prey, then use Lateral Line, Defend, and Last Stand to starve it out!"
    ],
    [
      "还记得前两回合被你们啃到 0 血、却始终没有显示灭绝的【原始苔藓】吗？它根本没有死！",
      "Remember the early moss you ate down to 0 HP? There was no extinction notice. Now you know why."
    ],
    [
      "悄悄逃离海洋的原始植物已经在潮湿荒芜的冈瓦纳大陆上疯狂蔓延，生命力瞬间暴涨至 10000！铺天盖地的苔藓大幅加速了大陆岩石的硅酸盐风化，持续抽干大气中的二氧化碳；再叠加冈瓦纳大陆漂移至南极与火山活动，地球的温室保温层轰然崩塌——【晚奥陶世大冰期】就此降临！",
      "The early plants that slipped out of the sea have spread across damp, barren Gondwana—their HP skyrocketing to 10,000! Vast carpets of moss sharply accelerated silicate weathering of continental rocks, steadily drawing down atmospheric CO₂. Combined with Gondwana's drift over the South Pole and volcanic activity, Earth's greenhouse blanket collapsed—and the Late Ordovician Ice Age arrived!"
    ],
    [
      "【古生物科普 · 地球史上第一次生物大灭绝（LOME）】",
      "PALEONTOLOGY · The Late Ordovician Mass Extinction"
    ],
    [
      "约 4.45–4.43 亿年前，巨型冰盖覆盖了南半球大陆并锁住海量海水，全球海平面骤降约 100 米，原本繁盛的浅海大陆架大片裸露干涸；随后冰期结束时的快速升温与海平面回升，又将深海缺氧、富含金属毒物的底层水推上浅海，形成了致命的“两幕式打击”。这场显生宙“五大生物大灭绝”的首战抹去了约 85% 的海洋物种与近半数海洋属——腕足动物、三叶虫、海百合、笔石、珊瑚与巨型房角石类惨遭洗牌，却也意外为耐寒、耐低氧的早期脊椎动物在志留纪的崛起腾出了生态位！",
      "About 445–443 million years ago, massive ice sheets covered southern continents and locked up vast volumes of seawater. Global sea level fell by roughly 100 m, exposing thriving shallow continental shelves. When rapid warming ended the ice age and seas rose again, anoxic, toxic metal-rich deep waters surged into the shallows—delivering a lethal two-pulse strike. This first of the Phanerozoic Big Five mass extinctions erased about 85% of marine species and nearly half of marine genera—devastating brachiopods, trilobites, sea lilies, graptolites, corals, and giant endocerids, while unexpectedly opening niches for cold- and low-oxygen-tolerant early vertebrates to rise in the Silurian!"
    ],
    [
      "• 场上剧变：寒潮瞬间席卷浅海，所有食草动物（含你自身）统一承受 −2 血严寒冲击；五桨翼鲎在海退中撤离，并按【竞争释放】规则为房角石带来 +1 血；巨型浅海霸主【房角石】遭到冰海一次性重创（−4 血），此后不再自动掉血，只受“连续 2 回合未成功捕食 −1 血”的饥饿铁律约束；浮游微藻与绿藻全面减产至捕食仅回复 +0.5 血。趁现在彻底清空它的猎物，依托【侧线】预警、【防御】与【绝地反击】连续断其进食，用纯正的饥饿机制将它活活饿死！",
      "Cold deals 2 HP damage to every herbivore, including you. Pentecopterus withdraws, granting Cameroceras 1 HP through Competitive Release. Cameroceras then takes a one-time hit of 4 HP. From then on, it loses 1 HP each time it goes two rounds without feeding. Algae now restore only 0.5 HP. Remove its other prey, then use Lateral Line, Defend, and Last Stand to keep it hungry."
    ],
    [
      "在冰海中展开决战",
      "Fight in the Ice"
    ],
    [
      "历史节点 · 旧时代霸主落幕",
      "HISTORY · AN OLD RULER FALLS"
    ],
    [
      "巨型房角石在冰海饥荒中彻底灭绝了！",
      "Cameroceras starved in the frozen sea"
    ],
    [
      "随着最后一口气室失去浮力，这头曾经统治奥陶纪海洋的巨型直壳头足类缓缓沉入冰冷的海床，再也无法对你构成任何威胁。\n\n古生物史实正是如此：房角石所在的巨型内角石类在奥陶纪中晚期便已走向衰落，并在晚奥陶世大冰期与生态剧变中彻底退出了历史舞台——它们在奥陶纪确实灭绝了。",
      "As the last of its chambers loses buoyancy, this once-mighty straight-shelled cephalopod settles onto the cold seabed, never to threaten you again.\n\nPaleontological fact: giant endocerids such as Cameroceras began declining in the Middle to Late Ordovician and vanished completely during the Late Ordovician glaciation and ecological upheaval—they truly went extinct in the Ordovician."
    ],
    [
      "随着最后一口气室失去浮力，这头曾经统治奥陶纪海洋的巨型直壳头足类缓缓沉入冰冷的海床，再也无法对你构成任何威胁。",
      "As the last of its buoyancy gives out, the once-mighty straight-shelled cephalopod settles on the cold seabed. You're safe from it at last."
    ],
    [
      "古生物史实正是如此：房角石所在的巨型内角石类在奥陶纪中晚期便已走向衰落，并在晚奥陶世大冰期与生态剧变中彻底退出了历史舞台——它们在奥陶纪确实灭绝了。",
      "Paleontological fact: giant endocerids such as Cameroceras began declining in the Middle to Late Ordovician and vanished completely during the Late Ordovician glaciation and ecological upheaval—they truly went extinct in the Ordovician."
    ],
    [
      "迎接演化结算",
      "View Results"
    ],
    [
      "演化支系中断 · 甲胄白长了",
      "LINEAGE LOST · ARMOR UNUSED"
    ],
    [
      "不懂得利用自己好不容易进化出的铠甲！",
      "All that armor, and you didn't use it"
    ],
    [
      "辛辛苦苦从寒武纪 3 厘米的小裸鱼进化出一身厚重的【骨质甲胄】，第 2 回合房角石都俯冲到脑门上了，你居然连【防御】都不点，硬是用脸去接触手——造物主看了都想把你的头甲收回重造！\n\n记住：在奥陶纪，举起【防御】用骨甲抗衡掠食者，是与历史上相仿的唯一正确起手策略！",
      "You spent an era evolving Bony Armor from scratch, only to catch Cameroceras's tentacles with your face in Round 2. The Creator is considering a recall.\n\nWhen a predator lunges, use Defend to put that armor to work."
    ],
    [
      "辛辛苦苦从寒武纪 3 厘米的小裸鱼进化出一身厚重的【骨质甲胄】，第 2 回合房角石都俯冲到脑门上了，你居然连【防御】都不点，硬是用脸去接触手——造物主看了都想把你的头甲收回重造！",
      "You spent an era evolving Bony Armor from scratch, only to catch Cameroceras's tentacles with your face in Round 2. The Creator is considering a recall."
    ],
    [
      "记住：在奥陶纪，举起【防御】用骨甲抗衡掠食者，是与历史上相仿的唯一正确起手策略！",
      "When a predator lunges, use Defend to put that armor to work."
    ],
    [
      "你熬过了冰期，但房角石也活了下来",
      "You survived the ice age. So did Cameroceras."
    ],
    [
      "无颌鱼赢不了正面硬拼：中期主动用【种间竞争】和【似然竞争】淘汰正形贝与海百合，后期靠【防御】逼房角石断粮饥饿，才能让它永不再对你构成威胁！",
      "Use Interspecific and Apparent Competition to remove Orthis and the sea lily. Then Defend against Cameroceras until it starves."
    ],
    [
      "演化支系中断 · 冰海饥荒",
      "LINEAGE LOST · ICE AGE FAMINE"
    ],
    [
      "连续两回合未能摄食，种群在严寒中消亡",
      "Two rounds without food. The cold finished you."
    ],
    [
      "无论是食草动物还是食肉动物，连续 2 个回合未能成功捕食都会因饥饿损失 1 点生命。大冰期后藻类虽减产至 +0.5 血，但依然是续命的底线——在防御和竞争之余，别忘了按时进食！",
      "Any animal that goes two rounds without feeding loses 1 HP. After the ice age begins, algae restore only 0.5 HP. Keep feeding between defenses and contests."
    ],
    [
      "奥陶纪的冰潮带走了这支披甲血脉",
      "The ice took your armored lineage"
    ],
    [
      "在地球史上第一次生物大灭绝的浪潮中，绝大多数浅海生命都未能跨越志留纪的门槛。记住：善用【骨质甲胄】强化后的防御，趁第 4 回合与冰期藻类减产淘汰食草竞争对手，再把重创的房角石活活饿死，再试一次！",
      "Most shallow-water species didn't make it through the extinction. Use Bony Armor to defend, take out your herbivore rivals when they're weakened, and starve Cameroceras."
    ],
    [
      "奥陶纪通关 · 霸主更迭",
      "ORDOVICIAN CLEARED · A NEW RULER"
    ],
    [
      "祝贺！你让房角石永不再对你构成威胁",
      "Cameroceras will never threaten you again"
    ],
    [
      "在晚奥陶世大冰期与食物链剧变的双重洗牌中，你以一身骨质甲胄守住阵脚、挤压掉固着底栖对手并耗死了旧时代霸主房角石，带着脊椎动物的火种挺过了地球史上第一次生物大灭绝。",
      "You held on through the ice age, outcompeted your neighbors, and starved the old ruler of the sea. Your vertebrate lineage has survived the first of the Big Five mass extinctions."
    ],
    [
      "从昆明鱼到萨卡班甲鱼，你从纯粹的猎物逐渐成长为具有一定竞争能力的生物，面对强敌已不再束手就擒。望着旧时代霸主远去的背影，你心中也涌起一个全新的念头——要是有一天，我也能像奇虾和房角石那样拥有强大的进攻武器该多好……",
      "From Myllokunmingia to Sacabambaspis, you've gone from easy prey to a proper rival. As the old king sinks out of sight, a thought crosses your mind. What if you had a weapon like Anomalocaris or Cameroceras?"
    ],
    [
      "历经数百万年的冰海磨砺，你靠着坚实的骨甲守住了生命火种，而演化也在悄然为你打开下一扇大门——想要从被动防守走向主动觅食与捕猎，你必须拥有能够开合撕咬的器官！于是，你支撑呼吸的第一对鳃弓开始向前弯折骨化，属于志留纪的革命性特征【初生颌】正式解锁！",
      "Through millions of years in the freezing seas, your sturdy bony armor kept the spark of life alive—and evolution is quietly opening the next door. To shift from passive defense to active feeding and hunting, you need an organ that can open, close, and bite. Your first pair of gill arches, once supporting respiration, bends forward and ossifies—unlocking the revolutionary Silurian trait [Primitive Jaw]!"
    ],
    [
      "演化从不存在一成不变的万能公式：寒武纪的弱者靠忍让与繁殖活命，而奥陶纪的披甲者必须学会以甲御敌、借环境剧变淘汰竞争对手并切断霸主的粮道。",
      "Evolution keeps changing the rules. In the Cambrian, the little guy survived by feeding and breeding. In the Ordovician, armor bought time to outlast your rivals and cut off the apex predator's food."
    ],
    [
      "古生物科普 · 为什么“颌”的出现改写了脊椎动物的命运？",
      "PALEONTOLOGY · How jaws changed the vertebrate story"
    ],
    [
      "奥陶纪的萨卡班甲鱼等无颌甲胄鱼类位于有颌脊椎动物干群的最基部。厚重的骨质外甲帮助它们熬过了奥陶纪生物大辐射与晚奥陶世大灭绝（房角石等巨型内角石类正是在此期间走向灭绝），但缺乏上下颌限制了主动捕食能力。进入志留纪后，由鳃弓特化演化而来的【初生颌】彻底释放了脊椎动物的咬合与摄食潜能，正式拉开了有颌脊椎动物辐射演化的壮阔序幕。",
      "Ordovician armored jawless fishes such as Sacabambaspis sit at the base of the jawed-vertebrate stem. Heavy bony armor helped them survive the Great Ordovician Biodiversification Event and the Late Ordovician Mass Extinction (when giant endocerids like Cameroceras went extinct), but the lack of jaws limited active predation. In the Silurian, the Primitive Jaw—evolved from modified gill arches—unleashed vertebrate biting and feeding potential, launching the great radiation of jawed vertebrates."
    ],
    [
      "随着晚奥陶纪大冰期的降临，萨卡班甲鱼的故事也即将走向终点，最终在赫尔辛基博物馆重见天日；然而，脊椎动物的演化史才刚刚开始……",
      "Sacabambaspis's story ends in the Ordovician, only for the fish to reappear in a Helsinki museum. The vertebrate story is just getting started."
    ],
    [
      "直接开始",
      "Skip to Match"
    ],
    [
      "新替补登场",
      "New Challenger Enters"
    ],
    [
      "第 4 回合演化前",
      "Before Round 4 Evolution"
    ],
    [
      "第 7 回合演化前",
      "Before Round 7 Evolution"
    ],
    [
      "第 10 回合终极演化前",
      "Before Round 10 Final Evolution"
    ],
    [
      "寄生吸血 (-0.5)",
      "Parasitic Drain −0.5"
    ],
    [
      "种间竞争 (6 vs 2)",
      "Competition (6 vs. 2)"
    ],
    [
      "繁殖 (+2)",
      "Reproduce (+2)"
    ],
    [
      "防御免伤",
      "Defended (0 dmg)"
    ],
    [
      "捕食 (-1)",
      "Predation (−1)"
    ],
    [
      "厚壳防御免伤",
      "Thick Shell Blocked"
    ],
    [
      "重盾防御免伤!",
      "Heavy Shield Blocked!"
    ],
    [
      "勉强擦伤",
      "Grazed"
    ],
    [
      "震怒反击",
      "Furious Retaliation"
    ],
    [
      "被激怒的",
      "Enraged"
    ],
    [
      "· 可使用潜行伏击",
      "• Ambush is available"
    ],
    [
      "繁殖 (+2血/下回合 · 冷却4回合)",
      "Reproduce (+2 HP next round · 4-round CD)"
    ],
    [
      "K策略掠食者每 4 回合才能繁殖一次；放弃本回合主动操作，下回合初血量 +2。",
      "K-strategy predators can Reproduce once every 4 rounds; skip active actions this turn to gain +2 HP at the start of next round."
    ],
    [
      "进入本回合主动操作（捕食 / 潜行伏击 / 种间竞争 / 自我清洁）。",
      "Proceed to actions (Predation / Ambush / Competition / Self-Grooming)."
    ],
    [
      "🐣 你选择了繁殖（K策略冷却 4 回合），下回合初血量 +2。",
      "🐣 You chose Reproduce (four-round cooldown). Gain 2 HP next round."
    ],
    [
      "指定一只食草动物发起捕食。",
      "Choose a herbivore to hunt."
    ],
    [
      "🥷 潜行伏击",
      "🥷 Ambush"
    ],
    [
      "放弃本回合捕食并锁定一只食草动物，下一回合亲自点击“捕食”选中该目标即可无视防御与绝地反击造成 3 伤、自身 +2 血（冷却 1 回合）。",
      "Skip feeding and mark a herbivore. Next round, select that target with Predation to deal 3 damage and gain 2 HP. Bypasses Defend and Last Stand. One-round cooldown."
    ],
    [
      "与另一位食肉动物掷骰比大小（平局各 -1；大者 -0.5，小者 -1.5）。淘汰对手触发竞争释放！",
      "Roll dice against the rival carnivore (tie −1 each; higher −0.5, lower −1.5). Eliminating it triggers Competitive Release!"
    ],
    [
      "发动后下一回合角管虫无法吸取你的生机。",
      "Blocks Conchicolites from draining your HP next round."
    ],
    [
      "结束当前回合操作。",
      "End your actions for this round."
    ],
    [
      "潜行锁定",
      "Ambush Locked"
    ],
    [
      "潜行伏击 (-3/+2)",
      "Ambush (−3/+2 HP)"
    ],
    [
      "防御弹开 (捕食失败)",
      "Deflected by Defense"
    ],
    [
      "捕食 (+1)",
      "Predation (+1)"
    ],
    [
      "硬壳防御免伤",
      "Hard Shell Blocked"
    ],
    [
      "破甲捕食 (+1)",
      "Armor-Piercing Bite (+1 HP)"
    ],
    [
      "勉强擦伤 (+1)",
      "Grazed (+1)"
    ],
    [
      "💢 你连续三次主动挑衅，彻底激怒了海洋霸主！对手接下来每回合都会积极反击！",
      "💢 Three challenges in a row—you've enraged the apex rival! Expect retaliation every round!"
    ],
    [
      "🫧 你执行了自我清洁，下回合角管虫无法吸取你的生机。",
      "🫧 You used Self-Grooming. Conchicolites can't drain your HP next round."
    ],
    [
      "建立兼性互利共生 (+0.5/回合)",
      "Facultative Mutualism (+0.5/round)"
    ],
    [
      "种间竞争 (5 vs 2)",
      "Competition (5 vs. 2)"
    ],
    [
      "可随时返回修改上一页舍弃的特征",
      "Go back to change which traits you discard."
    ],
    [
      "志留纪最早的有颌类牙齿，显著强化对硬壳猎物的撕咬穿透力。",
      "Earliest jawed-vertebrate teeth—sharply boosts bite penetration against armored prey."
    ],
    [
      "胸鳍前缘的粗大棘刺，辅助中期破甲但增加负重。",
      "Stout pectoral fin spines—aid mid-game armor piercing but add weight."
    ],
    [
      "🦷 演化获得【颌齿】与【粗大前鳍棘】！",
      "🦷 Evolved Jaw Teeth and Fin Spines!"
    ],
    [
      "进一步增厚头胸骨板，使你在面对重装对手的种间竞争中不落下风。",
      "Thickens your head-and-trunk armor so you can hold your own against heavy rivals in competition."
    ],
    [
      "强化下颌边缘骨板硬度，提升正面抗衡能力。",
      "Reinforces the lower jaw margin for head-on contests."
    ],
    [
      "🛡️ 演化获得【骨甲再加固】与【厚重颌板】！",
      "🛡️ Evolved Reinforced Armor and Heavy Jaw Plate!"
    ],
    [
      "包裹神经轴突实现跳跃式传导，让反应速度提升数十倍。",
      "Insulates nerve axons for saltatory conduction, multiplying reaction speed."
    ],
    [
      "立体嗅觉精准追踪水下猎物方位。",
      "Stereo olfaction pinpoints underwater prey."
    ],
    [
      "⚡ 演化获得【髓鞘】与【成对鼻孔】！",
      "⚡ Evolved Myelin Sheath and Paired Nostrils!"
    ],
    [
      "吻端捕捉微弱生物电流的感官结构。",
      "Sensory organs in the snout detect weak bioelectric signals."
    ],
    [
      "扩大的神经中枢，提升环境信息处理能力。",
      "Expanded neural centers for processing complex sensory input."
    ],
    [
      "⚡ 演化获得【电感受器】与【强化脑叶】！",
      "⚡ Evolved Electroreceptors and Enlarged Brain Lobes!"
    ],
    [
      "下一步：进入终极演化",
      "Next: Final Evolution"
    ],
    [
      "✖ 拟舍弃",
      "✖ To Discard"
    ],
    [
      "志留纪终极演化抉择（三选一）",
      "Silurian Final Evolution (Pick 1 of 3)"
    ],
    [
      "← 返回重选舍弃",
      "← Change Discarded Traits"
    ],
    [
      "高度分化的胸腹鳍，实现急停与爆发机动。",
      "Specialized pectoral and pelvic fins for instant braking and burst maneuvers."
    ],
    [
      "精准调节水下静水浮力，实现静默悬停。",
      "Fine-tunes hydrostatic buoyancy for silent hovering."
    ],
    [
      "三维立体平衡系统。",
      "Three-dimensional balance and orientation system."
    ],
    [
      "头部可独立抬落，提升捕猎转向效率。",
      "Independent head elevation for quicker strikes and turns."
    ],
    [
      "🥷 完美蜕变！你觉醒了全新技能：潜行伏击！",
      "🥷 You've awakened a whole new skill: Ambush!"
    ],
    [
      "前肠特化出的空气呼吸囊。",
      "Air-breathing pouch evolved from the foregut."
    ],
    [
      "强健的肉质偶鳍基底。",
      "Muscular, fleshy bases for paired fins."
    ],
    [
      "沟通口腔与鼻腔的早期通道。",
      "Early passage linking nasal cavity and mouth."
    ],
    [
      "加强前肢支撑的肩带骨骼。",
      "Strengthened shoulder girdle for limb support."
    ],
    [
      "柔韧轻盈的软骨内骨骼。",
      "Light, flexible cartilaginous endoskeleton."
    ],
    [
      "提供持续巡航推力的尾鳍。",
      "Broad tail fin for sustained cruising thrust."
    ],
    [
      "降低水流阻力的细密盾状鳞片。",
      "Small, shield-shaped scales reduce drag in water."
    ],
    [
      "不断向前推移更替的锐利齿列。",
      "Conveyor-belt rows of sharp replacement teeth."
    ],
    [
      "回到第 4 回合重选演化",
      "Retry Round 4 Evolution"
    ],
    [
      "回到第 7 回合重选演化",
      "Retry Round 7 Evolution"
    ],
    [
      "回到第 10 回合终极演化",
      "Retry Round 10 Final Evolution"
    ],
    [
      "提示：你在本局中还没有解锁潜行伏击。",
      "Tip: You haven't unlocked Ambush yet in this chapter."
    ],
    [
      "🏆 志留纪乐园通关！你跑赢了红皇后，确立了早期硬骨鱼黄金蓝图！",
      "🏆 Silurian Cleared! You outran the Red Queen and forged the bony-fish blueprint!"
    ],
    [
      "重温志留纪乐园",
      "Replay Silurian"
    ],
    [
      "志留纪有颌类辐射",
      "Silurian Gnathostome Radiation"
    ],
    [
      "红皇后军备竞赛开启；生态位灭绝后会有更强新物种替补，K策略食肉每4回合繁殖一次",
      "Red Queen arms race: stronger species replace fallen niches; K-Strategy carnivores breed every 4 rounds."
    ],
    [
      "=== 志留纪乐园 · 4.36 亿年前 · 扬子古海 ===",
      "=== Silurian Paradise · 436 Ma · Ancient Yangtze Sea ==="
    ],
    [
      "你投胎为早期有颌鱼奇迹秀山鱼，首次以食肉动物身份加入红皇后军备竞赛！",
      "Reborn as Xiushanosteus mirabilis—an early jawed fish entering the Red Queen arms race as a carnivore!"
    ],
    [
      "K 策略限制：食肉动物每 4 回合繁殖一次，食草动物每 2 回合繁殖一次。生物生命 ≤ 1.5 时会被场外新物种通过种间竞争取代。",
      "K-Strategy: Carnivores breed every 4 rounds; herbivores every 2. Animals at ≤ 1.5 HP are replaced via competition."
    ],
    [
      "志留纪乐园 · 扬子古海",
      "Silurian Paradise · Yangtze Sea"
    ],
    [
      "红皇后军备竞赛 · 生态位演替已激活",
      "Red Queen Arms Race · Niche Succession Active"
    ],
    [
      "未完成",
      "Incomplete"
    ],
    [
      "重新投胎",
      "Reincarnate"
    ],
    [
      "志留纪投胎 · 错误选项图鉴",
      "Silurian Rebirth · Wrong Choices"
    ],
    [
      "志留纪死法与结局图鉴",
      "Silurian Endings & Deaths"
    ],
    [
      "远视主义进化路线",
      "Too Far Ahead of Its Time"
    ],
    [
      "提前几千万年点出【原始肺】占用鱼鳔位置，困死在志留纪水底。",
      "Evolved a Primitive Lung millions of years too early—giving up the Swim Bladder and sinking to the Silurian floor."
    ],
    [
      "高速巡航却难熬饥荒",
      "Fast Cruiser, Empty Stomach"
    ],
    [
      "选择【全身软骨化】失去静水悬停，无法潜行伏击最终耗尽生机。",
      "Chose Cartilaginous Skeleton, lost silent hovering and Ambush, and starved out."
    ],
    [
      "脑子够用，就是手慢半拍",
      "Big Brain, Slow Reflexes"
    ],
    [
      "点了【电感受器】与【强化脑叶】却错失【髓鞘】，算得再准也因神经传导慢半拍无缘潜行伏击。",
      "Took Electroreceptors and Enlarged Brain Lobes but skipped Myelin Sheath—brilliant calculations, too slow to Ambush."
    ],
    [
      "路径依赖的代价",
      "Cost of Path Dependence"
    ],
    [
      "舍不得脱下旧甲或错失前置特征，被红皇后甩出了赛道。",
      "Clung to old armor or missed key prerequisites, falling behind the Red Queen."
    ],
    [
      "寻衅滋事犯",
      "Serial Provocateur"
    ],
    [
      "前 10 回合未加固骨甲却三次主动挑衅海洋霸主，被彻底激怒的对手连续反击拍成化石。",
      "Picked three fights with the apex rival before Round 10 without reinforcing armor—and got pounded into a fossil."
    ],
    [
      "神技在手，到死不用",
      "Never Pressed the Button"
    ],
    [
      "好不容易觉醒了潜行伏击，却硬是到死一次都没点过。",
      "Unlocked Ambush after all that effort—and died without using it once."
    ],
    [
      "K策略掠食者的饥荒",
      "K-Strategist's Famine"
    ],
    [
      "连续未成功捕食，在漫长的 4 回合繁殖冷却中于饥饿里消亡。",
      "Missed too many meals and starved during the long 4-round breeding cooldown."
    ],
    [
      "平庸地活着",
      "Merely Surviving"
    ],
    [
      "熬满 22 回合却未能同时淘汰食肉竞争对手并击穿 2 种超级食草动物。",
      "Lasted all 22 rounds, but failed to eliminate carnivore rivals and Ambush 2 super herbivores."
    ],
    [
      "通关后收藏硬骨鱼核心蓝图（颌齿、髓鞘、灵活偶鳍、鱼鳔等）。",
      "Clear to unlock the Bony Fish Blueprint (Jaw Teeth, Myelin, Paired Fins, Swim Bladder, etc.)."
    ],
    [
      "第三关 · 志留纪乐园：红皇后与有颌黎明",
      "Chapter 3 · Silurian Paradise: The Red Queen and the Dawn of Jaws"
    ],
    [
      "淘汰全部食肉竞争对手，并用潜行伏击击穿 2 种不同的最后登场的超级食草动物",
      "Eliminate both carnivore rivals and Ambush two different late-stage super herbivores."
    ],
    [
      "志留纪壳栖管虫；每回合吸取终宿主 -0.5 血，每 3 回合按高血量规则转换宿主",
      "Shell-dwelling tubeworm. Drains 0.5 HP from its definitive host each round. Switches to a high-HP host every three rounds."
    ],
    [
      "第 1 顺位 · 寄生虫",
      "1st Turn · Parasite"
    ],
    [
      "【钙质寄居管】",
      "Calcareous Tube"
    ],
    [
      "【钻孔附着】",
      "Boring Attachment"
    ],
    [
      "角管虫（Conchicolites）是志留纪海洋中常附着于大型生物体表的寄生环节动物。它会优先锁定场上血量最高的动物，每回合吸取 0.5 点生命，每 3 回合转换一次终宿主。血线吃紧时可用“自我清洁”防备。",
      "Conchicolites lives in a tube attached to larger animals in this campaign. It targets the animal with the most HP, drains 0.5 HP each round, and changes hosts every three rounds. Use Self-Grooming when HP is low."
    ],
    [
      "志留纪巨型海蝎霸主；凭厚重外骨骼与锯齿巨螯在前期种间竞争中极占优势，每 4 回合可繁殖一次",
      "A giant sea scorpion. Heavy armor and serrated claws give it the upper hand in early competition. Breeds every four rounds."
    ],
    [
      "第 2 顺位 · 初代食肉竞争者",
      "2nd Turn · Carnivore Rival"
    ],
    [
      "【几丁质重甲】",
      "Chitinous Armor"
    ],
    [
      "【锯齿巨螯】",
      "Serrated Claws"
    ],
    [
      "翼肢鲎（Pterygotus）是志留纪声名赫赫的巨型板足鲎。它同样是 K 策略者（每 4 回合繁殖一次），前期凭着宽大螯肢与外骨骼在种间竞争中占据压倒性优势，切莫轻敌。",
      "Pterygotus breeds every four rounds. Its outsized claws and exoskeleton give it a commanding lead in early interspecific competition."
    ],
    [
      "重庆特异埋藏化石库的早期有颌鱼类；首次扮演食肉动物，K 策略者每 4 回合繁殖一次",
      "An early jawed fish from the Chongqing fossil site. Your first carnivore. As a K-strategist, it breeds every four rounds."
    ],
    [
      "继承自寒武纪的软骨脊椎基底，常驻支撑内骨骼。",
      "Cartilaginous internal support inherited from the Cambrian. Always active."
    ],
    [
      "继承自奥陶纪的水流震动感知器官，辅助捕捉水中猎物动向。",
      "Inherited from the Ordovician. Senses water movement to track prey."
    ],
    [
      "由第一对鳃弓演化而来的原始上下颌，使你首次获得食肉动物的捕食能力，但尚未长出真正的牙齿。",
      "Early jaws derived from the first pair of pharyngeal arches. You can hunt as a carnivore, although your jaws lack true teeth."
    ],
    [
      "覆于头胸部的骨板护甲，在早期对抗中能提供一定保护。",
      "Bone plates cover the head and chest, providing some protection in early fights."
    ],
    [
      "第 2 顺位 · 你（玩家）",
      "2nd Turn · You"
    ],
    [
      "【原始脊椎】",
      "Primitive Spine"
    ],
    [
      "【侧线】",
      "Lateral Line"
    ],
    [
      "【初生颌】",
      "Primitive Jaw"
    ],
    [
      "【骨质甲胄】",
      "Bony Armor"
    ],
    [
      "这就是重新投胎后的奇迹秀山鱼！你首次以食肉动物身份出战，作为 K 策略者每 4 回合才能繁殖一次。你目前的【初生颌】尚未长出牙齿，请在志留纪乐园的红皇后军备竞赛中谨慎抉择每一次演化。",
      "Meet your new body, Xiushanosteus mirabilis. You hunt as a carnivore and breed only every four rounds. Your Primitive Jaw has yet to grow teeth, so choose your upgrades carefully."
    ],
    [
      "志留纪极具代表性的大型腕足动物；每 2 回合可繁殖一次，偶发防御",
      "A large Silurian brachiopod. Breeds every two rounds and occasionally defends."
    ],
    [
      "第 3 顺位 · 初代食草动物",
      "3rd Turn · Starting Herbivore"
    ],
    [
      "【放射肋薄壳】",
      "Thin Radially Ribbed Shell"
    ],
    [
      "五房贝（Pentamerus）是志留纪礁盘最常见的腕足动物之一。它每 2 回合即可繁殖一次，偶尔会用防御弹开你无齿的捕食。当它的生命降至 1.5 及以下时，将被更进化的物种取代。",
      "Pentamerus is common on Silurian reefs. It breeds every two rounds and can sometimes fend off a toothless attack. A new species replaces it at 1.5 HP or lower."
    ],
    [
      "志留纪常见帽状腹足软体动物；每 2 回合可繁殖一次，是前期较稳定的捕食目标",
      "A cap-shaped Silurian gastropod. Breeds every two rounds. Reliable early prey."
    ],
    [
      "【低塔螺壳】",
      "Low-Spired Shell"
    ],
    [
      "扁螺（Platyceras）是常栖息于志留纪礁盘的原始腹足类软体动物，行动缓慢，是你前期稳住血线的好目标。一旦它生命跌至 1.5 及以下，新演化的食草物种便会从场外发起种间竞争将其取代。",
      "Platyceras is a slow-moving reef gastropod and a good early meal. At 1.5 HP or lower, an incoming herbivore defeats and replaces it."
    ],
    [
      "志留纪代表性无颌鱼类；体表覆细小齿状鳞片，偶发防御与似然竞争",
      "Jawless fish with tiny toothlike scales. Can Defend or trigger Apparent Competition."
    ],
    [
      "【细密花鳞】",
      "Fine Toothlike Scales"
    ],
    [
      "花鳞鱼（Thelodus）是大灭绝后繁盛的小型无颌鱼类，缺乏厚重骨甲，遭到捕食时可能触发似然竞争，将压力引向同生态位邻居。",
      "Thelodus prospered after the extinction. It lacks heavy bone armor, but if attacked it may use Apparent Competition to redirect pressure to a neighbor."
    ],
    [
      "永恒海洋初级生产者；血量无穷大，支撑整个志留纪食物网",
      "A primary producer that supports the entire Silurian food web. Infinite HP."
    ],
    [
      "第 4 顺位 · 初级生产者",
      "4th Turn · Primary Producer"
    ],
    [
      "【光合固碳】",
      "Photosynthetic Carbon Fixation"
    ],
    [
      "绿藻、顶囊蕨与原始苔藓共同构成志留纪乐园的食物网底盘（血量无穷大）。顶囊蕨（Cooksonia）更是地球上最早的维管植物先锋，正沿着潮湿海岸悄悄扩展绿意。",
      "Green algae, Cooksonia, and early moss make up the base of this food web. All have infinite HP. Cooksonia is among the earliest vascular plants and is spreading along damp shores."
    ],
    [
      "志留纪最早的维管植物先锋（Cooksonia）；血量无穷大",
      "One of the earliest vascular plants. Infinite HP."
    ],
    [
      "早已铺满湿润岸线的植物先锋；血量无穷大",
      "A plant pioneer thriving along damp shores. Infinite HP."
    ],
    [
      "志留纪厚壳石燕贝目腕足动物；高频发动防御，极难被无齿初生颌咬穿",
      "Thick-shelled spiriferide brachiopod. Defends often. Hard to bite through with a toothless jaw."
    ],
    [
      "新替补入场 · 腕足动物门",
      "New Arrival · Brachiopod"
    ],
    [
      "【翼展厚壳】",
      "Broad, Thick Shell"
    ],
    [
      "始石燕（Eospirifer）通过种间竞争淘汰了衰弱的初代食草！它演化出了宽大厚实的碳酸钙外壳，面对普通捕食时会高频发动防御并弹开攻击。",
      "Eospirifer has outcompeted a weakened herbivore. Its thick calcium carbonate shell often deflects ordinary predation."
    ],
    [
      "中国华南志留纪最具代表性的多刺三叶虫；高频防御并偶发绝地反击",
      "A spiny South China trilobite. Defends often and sometimes uses Last Stand."
    ],
    [
      "新替补入场 · 节肢动物门",
      "New Arrival · Arthropod"
    ],
    [
      "【瘤点头鞍】",
      "Tuberculate Glabella"
    ],
    [
      "【修长颊刺】",
      "Long Genal Spines"
    ],
    [
      "王冠虫（Coronocephalus）是华南志留纪最具代表性的三叶虫！它背甲布满瘤点与修长颊刺，面对普通捕食不仅高频防御，血量充足时还可能触发绝地反击。",
      "Coronocephalus is a classic Silurian trilobite from South China. Its bumps and long genal spines help block attacks. With enough HP it can use Last Stand."
    ],
    [
      "华南志留纪早中期披甲盔甲鱼；厚重头甲带来高防御成功率",
      "A South China galeaspid. Its thick head shield frequently blocks attacks."
    ],
    [
      "新替补入场 · 盔甲鱼纲",
      "New Arrival · Galeaspid"
    ],
    [
      "【三角骨质头甲】",
      "Triangular Bony Head Shield"
    ],
    [
      "修水鱼（Xiushuiaspis）是华南特有的早期盔甲鱼类。宽厚坚硬的骨质头甲让它在遭到普通捕食时频繁防御成功，迫使掠食者寻找更高效的狩猎手段。",
      "Xiushuiaspis is an early galeaspid from South China. Its thick bony head shield often blocks ordinary predation. Try a different way to hunt it."
    ],
    [
      "最后登场的超级食草动物；极高免伤防御率，且会与同类建立兼性互利共生",
      "Late-stage super herbivore. Defends with a very high success rate and forms Facultative Mutualism."
    ],
    [
      "最后登场的超级食草动物 · 盔甲鱼纲",
      "Super Herbivore · Galeaspid"
    ],
    [
      "【马蹄形重盾】",
      "Horseshoe Head Shield"
    ],
    [
      "【群体警觉】",
      "Group Vigilance"
    ],
    [
      "中华盔甲鱼（Sinogaleaspis）披着厚重无比的马蹄形骨质重盾登场！面对普通捕食它几乎总能凭防御完全免伤，还会与其他食草动物建立兼性互利共生（每回合各回复 0.5 血）。常规正面扑咬已极难奏效！",
      "Sinogaleaspis shows up in a massive horseshoe-shaped head shield. Defend blocks nearly all direct attacks. It also forms Facultative Mutualism with other herbivores, restoring 0.5 HP to each per round."
    ],
    [
      "最后登场的超级食草动物；双层厚壳带来极高防御免伤率，并与同类兼性互利共生",
      "Late-stage super herbivore. Thick valves frequently block damage. Forms Facultative Mutualism."
    ],
    [
      "最后登场的超级食草动物 · 软体动物门",
      "Super Herbivore · Mollusk"
    ],
    [
      "【双层翼状厚壳】",
      "Thick Winged Valves"
    ],
    [
      "志留纪翼蛤（Pterinea）拥有厚重且具宽大铰合翼的双壳。一旦感受到正面扑击的水流扰动便会瞬间紧闭双壳，极高概率完全免伤，同时还会与同伴结成兼性互利共生。",
      "Pterinea has thick valves and a broad, winged hinge. It detects the disturbance of head-on attacks and snaps shut, usually avoiding all damage. It also forms Facultative Mutualism."
    ],
    [
      "最后登场的超级食草动物；厚板萼杯带来极高防御免伤率，并与同类兼性互利共生",
      "Late-stage super herbivore. A thick-plated calyx blocks most attacks. Forms Facultative Mutualism."
    ],
    [
      "最后登场的超级食草动物 · 棘皮动物门",
      "Super Herbivore · Echinoderm"
    ],
    [
      "【钙质重板萼杯】",
      "Thick Calcareous Calyx"
    ],
    [
      "冠海百合（Crotalocrinites）是志留纪礁盘上的厚板棘皮动物，密布骨板的羽腕与萼杯能极高概率防御免伤，并与同伴通过兼性互利共生构筑坚固防线。",
      "Crotalocrinites is a heavily plated sea lily. Its feathery arms and calyx give it a high chance to block damage. It forms Facultative Mutualism to strengthen its defenses."
    ],
    [
      "志留纪重装全颌盾皮鱼；大半躯体覆箱形厚甲，正面种间竞争极强，每 4 回合可繁殖一次",
      "Heavily armored Silurian placoderm with marginal jaw bones. Excels at interspecific competition and breeds every four rounds."
    ],
    [
      "食肉生态位替补 · 盾皮鱼纲",
      "New Carnivore Rival · Placoderm"
    ],
    [
      "【箱形重甲】",
      "Heavy Box Armor"
    ],
    [
      "【不完全全颌】",
      "Early Marginal Jaw Bones"
    ],
    [
      "长吻麒麟鱼（Qilinyu rostrata）击败了衰弱的翼肢鲎！它拥有海豚状前伸吻突与覆满躯干的厚重箱形骨甲，正面种间竞争能力极其强悍。在彻底完成最终演化蜕变之前，贸然对它发起种间竞争极易吃大亏（除非你曾专门强化过骨甲）。",
      "Qilinyu rostrata has ousted the weakened Pterygotus. Its projecting snout and boxy armor make it a formidable competitor. Challenge it after your final transformation, or reinforce your armor first."
    ],
    [
      "奥陶纪末 · 4.44 亿年前 · 冈瓦纳浅海",
      "END OF THE ORDOVICIAN · 444 MILLION YEARS AGO · GONDWANA"
    ],
    [
      "恭喜！你熬死了不可一世的房角石",
      "The mighty Cameroceras couldn't outlast you"
    ],
    [
      "在晚奥陶世大冰期的严寒中，你靠着厚重的【骨质甲胄】与断粮战术，亲手送走了旧时代的头足类霸主。脊椎动物的火种，似乎已经稳稳握在了你的鳍里……",
      "You weathered the ice age in Bony Armor and starved the supreme cephalopod. The future of vertebrates seems safe in your fins…"
    ],
    [
      "准备庆祝胜利",
      "Time to Celebrate"
    ],
    [
      "晚奥陶世大灭绝 · 第二幕冲击",
      "END-ORDOVICIAN EXTINCTION · THE SECOND WAVE"
    ],
    [
      "萨卡班甲鱼在终末浪潮中彻底灭绝",
      "The final wave wipes out Sacabambaspis"
    ],
    [
      "冰期结束后的快速升温与海平面回升，将深海缺氧且富含金属毒物的底层水推上了浅海。萨卡班甲鱼所属的无颌甲胄鱼支系在这场两幕式大灭绝中遭到毁灭性打击，最终只能在 4.6 亿年后去赫尔辛基博物馆当网红。\n\n但好消息是：在灾难边缘的华南扬子古海里，你的远亲——早期有颌脊椎动物基部类群保留了足够多的生物多样性火种，允许你立刻重新投胎！",
      "When the ice recedes, rising seas push oxygen-poor, metal-rich bottom water into the shallows. The two-wave extinction devastates armored jawless fishes. Your next gig is internet celebrity at the Helsinki museum, approximately 460 million years from now.\n\nGood news from the ancient Yangtze sea. Early branches of the jawed-vertebrate family survived there. One of your distant relatives has a body available right now."
    ],
    [
      "冰期结束后的快速升温与海平面回升，将深海缺氧且富含金属毒物的底层水推上了浅海。萨卡班甲鱼所属的无颌甲胄鱼支系在这场两幕式大灭绝中遭到毁灭性打击，最终只能在 4.6 亿年后去赫尔辛基博物馆当网红。",
      "When the ice recedes, rising seas push oxygen-poor, metal-rich bottom water into the shallows. The two-wave extinction devastates armored jawless fishes. Your next gig is internet celebrity at the Helsinki museum, approximately 460 million years from now."
    ],
    [
      "但好消息是：在灾难边缘的华南扬子古海里，你的远亲——早期有颌脊椎动物基部类群保留了足够多的生物多样性火种，允许你立刻重新投胎！",
      "Good news from the ancient Yangtze sea. Early branches of the jawed-vertebrate family survived there. One of your distant relatives has a body available right now."
    ],
    [
      "选择你的新躯壳",
      "Choose Your New Body"
    ],
    [
      "志留纪投胎抉择 · 四选一",
      "SILURIAN REBIRTH · PICK ONE"
    ],
    [
      "演化史的接力棒交给了谁？",
      "Who carries the vertebrate story forward?"
    ],
    [
      "大灭绝洗牌后的志留纪海洋生机勃勃，请从以下四个古生代生物中，选出与后来有颌鱼类乃至陆生脊椎动物一以贯之的正确基部类群：",
      "Life rebounds after the extinction. Choose the early lineage that best sets up the rise of jawed fishes and, eventually, land vertebrates."
    ],
    [
      "体侧首次演化出成对连续鳍褶，率先开启脊椎动物偶鳍与四肢起源之门",
      "Paired fin folds hint at the origins of fins and limbs."
    ],
    [
      "空有一身鳍褶，却还是没有下巴",
      "All those fins and still no jaw"
    ],
    [
      "你看着它头甲帅气、体侧还长着成对鳍褶，果断投胎过去——结果低头一看，嘴还是个只会吸泥沙的圆洞。\n\n在志留纪有颌掠食者的追杀下，你连咬一口反击的资格都没有，光荣地成为了别人餐盘里的“土家菜”。",
      "You saw the stylish head shield and the paired fin folds and signed up on the spot. Then you looked down. You still have a round mouth for sucking up mud.\n\nAgainst a hungry jawed predator, you can't even bite back. Dinner tonight is Tujiaaspis."
    ],
    [
      "你看着它头甲帅气、体侧还长着成对鳍褶，果断投胎过去——结果低头一看，嘴还是个只会吸泥沙的圆洞。",
      "You saw the stylish head shield and the paired fin folds and signed up on the spot. Then you looked down. You still have a round mouth for sucking up mud."
    ],
    [
      "在志留纪有颌掠食者的追杀下，你连咬一口反击的资格都没有，光荣地成为了别人餐盘里的“土家菜”。",
      "Against a hungry jawed predator, you can't even bite back. Dinner tonight is Tujiaaspis."
    ],
    [
      "古生物科普 · 灵动土家鱼的意义",
      "PALEONTOLOGY · Why Tujiaaspis matters"
    ],
    [
      "发现于重庆特异埋藏化石库的灵动土家鱼，为脊椎动物成对附肢（偶鳍与人类四肢）的起源提供了关键证据；但它本身仍属于无颌的盔甲鱼类，并非有颌脊椎动物的直系祖先。",
      "Discovered in the Chongqing Konservat-Lagerstätte, Tujiaaspis vividus provides key evidence for the origin of vertebrate paired appendages (paired fins and human limbs). However, it remains a jawless galeaspid and is not a direct ancestor of jawed vertebrates."
    ],
    [
      "身披厚重肩带骨甲与锐利棘刺，攻防兼备的志留纪早期先锋鱼类",
      "An early fish with shoulder armor and sharp spines."
    ],
    [
      "恭喜锁定大白鲨远祖，但你走偏了主线",
      "Future great white. Wrong campaign."
    ],
    [
      "你披着一身酷炫棘刺高调登场，战斗力确实爆表——结果游着游着发现自己的内骨骼全是软骨、也没有鱼鳔。\n\n你确实开启了鲨鱼与鳐鱼的辉煌旁支，但这条路与“硬骨鱼 → 肉鳍鱼 → 陆生脊椎动物”的主线彻底分道扬镳，主线任务就此终止！",
      "You arrive in a spectacular suit of spikes, looking ready to take on the world. Then you notice your skeleton is cartilage, and nobody issued you a swim bladder.\n\nYou've picked the remarkable branch that leads toward sharks and rays. The trail to land vertebrates runs through bony and lobe-finned fishes instead. Your main quest ends here."
    ],
    [
      "你披着一身酷炫棘刺高调登场，战斗力确实爆表——结果游着游着发现自己的内骨骼全是软骨、也没有鱼鳔。",
      "You arrive in a spectacular suit of spikes, looking ready to take on the world. Then you notice your skeleton is cartilage, and nobody issued you a swim bladder."
    ],
    [
      "你确实开启了鲨鱼与鳐鱼的辉煌旁支，但这条路与“硬骨鱼 → 肉鳍鱼 → 陆生脊椎动物”的主线彻底分道扬镳，主线任务就此终止！",
      "You've picked the remarkable branch that leads toward sharks and rays. The trail to land vertebrates runs through bony and lobe-finned fishes instead. Your main quest ends here."
    ],
    [
      "古生物科普 · 软骨鱼与硬骨鱼的分道扬镳",
      "PALEONTOLOGY · When cartilaginous and bony fishes diverged"
    ],
    [
      "蠕纹沈氏棘鱼是目前已知最早保存完好的软骨鱼大化石，证明鲨鱼的祖先也曾披盔戴甲；但软骨鱼类与演化出人类在内的硬骨鱼类早在志留纪便已分家。",
      "Shenacanthus vermiformis is among the oldest well-preserved cartilaginous fishes. Armor was part of the early shark story, too. By the Silurian this branch had diverged from the lineage that includes bony fishes and humans."
    ],
    [
      "头尾完整留存于重庆特异化石库，头甲裂隙暗藏未来脖颈与灵活转向的演化蓝图",
      "A complete Chongqing fossil. A gap in the head shield hints at how the head might move."
    ],
    [
      "打不过就加入，让我做一回海洋霸主",
      "Can't beat it? Join it. Take a turn as the apex predator."
    ],
    [
      "造物主把你的投胎申请直接打回了寒武纪",
      "The Creator sent your application back to the Cambrian"
    ],
    [
      "造物主看着你的投胎申请陷入了长达十秒的沉默——你上上辈子刚被它拍进澄江页岩，这辈子居然想跨纪元投胎成节肢动物老祖宗？\n\n由于严重违反生物演化单向铁律与时代跨度，你在投胎通道里直接被时光乱流碾成了微体化石。",
      "The Creator reads your application and stares in silence for ten seconds. Anomalocaris slapped you into the shale two lives ago, and now you want to travel back in time and become the thing?\n\nYour application broke the timeline. The resulting turbulence ground you into a microfossil."
    ],
    [
      "造物主看着你的投胎申请陷入了长达十秒的沉默——你上上辈子刚被它拍进澄江页岩，这辈子居然想跨纪元投胎成节肢动物老祖宗？",
      "The Creator reads your application and stares in silence for ten seconds. Anomalocaris slapped you into the shale two lives ago, and now you want to travel back in time and become the thing?"
    ],
    [
      "由于严重违反生物演化单向铁律与时代跨度，你在投胎通道里直接被时光乱流碾成了微体化石。",
      "Your application broke the timeline. The resulting turbulence ground you into a microfossil."
    ],
    [
      "投胎成功 · 奇迹秀山鱼（Xiushanosteus mirabilis）",
      "REBORN · XIUSHANOSTEUS MIRABILIS"
    ],
    [
      "命运的黑色幽默：兜兜转转，你又回到了 3 厘米",
      "After all that, you're three centimeters long. Again."
    ],
    [
      "先别急着高兴——低头看看你的新身板：全长依然只有区区 3 厘米，和一亿年前那条寒武纪昆明鱼简直一模一样。熬过了寒武纪浊流、挺过了奥陶纪大冰期，结果一投胎又打回原形，堪称演化史上最辛辣的黑色笑话。\n\n但古生物学家之所以把你命名为“奇迹”秀山鱼，是因为你在重庆特异埋藏化石库中奇迹般地头尾完整保存了下来，填补了有颌类早期演化长达三千万年的化石空白；你揉合了多个早期有颌类群的蓝图，头甲上那道可活动的横向裂隙，甚至正是未来人类枕骨与脖子的起源。\n\n小小的 3 厘米躯壳里，藏着改写地球脊椎动物命运的无限潜力——既然名为奇迹，那就请你在这片海洋里，亲手创造一次奇迹吧！",
      "Don't celebrate too soon—look down at your new body. Still a mere 3 centimeters long, just like the Cambrian Myllokunmingia you were 100 million years ago. You survived turbidity currents and an ice age only to get reset to square one—evolution's darkest joke.\n\nYet paleontologists named you Xiushanosteus mirabilis ('marvelous') for good reason: preserved miraculously complete from head to tail in the Chongqing Konservat-Lagerstätte, you filled a 30-million-year fossil gap in the early evolution of jawed vertebrates. Blending blueprints from multiple early jawed groups, the movable transverse seam in your head armor even marks the evolutionary origin of the future human occipital bone and neck.\n\nWithin a tiny 3-centimeter frame lies the potential to rewrite vertebrate destiny—since your name means marvelous, go work a miracle in these seas!"
    ],
    [
      "先别急着高兴——低头看看你的新身板：全长依然只有区区 3 厘米，和一亿年前那条寒武纪昆明鱼简直一模一样。熬过了寒武纪浊流、挺过了奥陶纪大冰期，结果一投胎又打回原形，堪称演化史上最辛辣的黑色笑话。",
      "Take a look at your new body. A whole three centimeters, just like the little Cambrian fish you were millions of years ago. You survived a wall of mud and an ice age and got a full reset. Evolution has a dark sense of humor."
    ],
    [
      "但古生物学家之所以把你命名为“奇迹”秀山鱼，是因为你在重庆特异埋藏化石库中奇迹般地头尾完整保存了下来，填补了有颌类早期演化长达三千万年的化石空白；你揉合了多个早期有颌类群的蓝图，头甲上那道可活动的横向裂隙，甚至正是未来人类枕骨与脖子的起源。",
      "Paleontologists called you mirabilis for a reason. Your head and tail were preserved together at the Chongqing fossil site, helping fill a major gap in the early record of jawed vertebrates. Your skull combines features from several early groups. A movable seam in the armor hints at how the head and shoulder region became more mobile."
    ],
    [
      "小小的 3 厘米躯壳里，藏着改写地球脊椎动物命运的无限潜力——既然名为奇迹，那就请你在这片海洋里，亲手创造一次奇迹吧！",
      "Three centimeters is plenty of room for potential. Your name means marvelous. Go earn it."
    ],
    [
      "迎接志留纪挑战",
      "Face the Silurian"
    ],
    [
      "志留纪 · 4.36 亿年前 · 鱼类的黎明",
      "SILURIAN · 436 MILLION YEARS AGO · DAWN OF JAWED FISHES"
    ],
    [
      "高难预警：欢迎来到“志留纪乐园”",
      "Welcome to Silurian Paradise. It's harder than it sounds."
    ],
    [
      "投胎成功！欢迎来到华南扬子古海的志留纪乐园。奥陶纪的冰川已经消融，海岸线上顶囊蕨等最早的维管植物正悄然铺开绿意，而水下正迎来有颌鱼类爆发式的进化辐射。\n\n难度提示：本关难度将明显高于寒武纪与奥陶纪！因为辐射演化极为剧烈，场上除了你以外的物种并非等到彻底灭绝才会被替换——只要某只动物的生命值降至危急线（1.5 血及以下），场外更进化的新物种就会主动发起种间竞争将其击败并接管生态位。",
      "Reincarnation complete! Welcome to the Silurian paradise of the ancient Yangtze Sea in South China. The Ordovician glaciers have melted, Cooksonia and other earliest vascular plants are quietly greening the shoreline, and beneath the waves jawed fishes are undergoing an explosive evolutionary radiation.\n\nDifficulty note: This chapter is noticeably tougher than the Cambrian and Ordovician! Because evolutionary radiation is so intense, other animals don't wait for extinction to be replaced—as soon as any other animal drops to 1.5 HP or less, a more derived incoming species defeats it in interspecific competition and takes over its niche."
    ],
    [
      "投胎成功！欢迎来到华南扬子古海的志留纪乐园。奥陶纪的冰川已经消融，海岸线上顶囊蕨等最早的维管植物正悄然铺开绿意，而水下正迎来有颌鱼类爆发式的进化辐射。",
      "Reincarnation complete! Welcome to the Silurian paradise of the ancient Yangtze Sea in South China. The Ordovician glaciers have melted, Cooksonia and other earliest vascular plants are quietly greening the shoreline, and beneath the waves jawed fishes are undergoing an explosive evolutionary radiation."
    ],
    [
      "难度提示：本关难度将明显高于寒武纪与奥陶纪！因为辐射演化极为剧烈，场上除了你以外的物种并非等到彻底灭绝才会被替换——只要某只动物的生命值降至危急线（1.5 血及以下），场外更进化的新物种就会主动发起种间竞争将其击败并接管生态位。",
      "Expect a tougher chapter. When any other animal falls to 1.5 HP or less, a new species can defeat it in competition and take over its niche before it goes extinct on its own."
    ],
    [
      "了解新身份",
      "Meet Your New Self"
    ],
    [
      "本关法则 · K策略掠食者",
      "CHAPTER RULES · K-STRATEGIST PREDATOR"
    ],
    [
      "首次成为食肉动物：特征与繁殖限制",
      "Your first time as a carnivore"
    ],
    [
      "你目前携带的进化特征为：【原始脊椎】、【侧线】、【初生颌】与【骨质甲胄】。在后续的关键节点，你将获得新的进化特征，也可能因构型冲突而必须主动舍弃部分旧特征。\n\nK 策略限制：身为食肉掠食者，你和另一位食肉竞争者都是 K 策略者，每 4 个回合才能执行一次繁殖；而食草动物依然保持每 2 回合繁殖一次的节奏。请务必保持捕食节奏，连续 2 回合未成功捕食依然会因饥饿失去 1 点生命。",
      "You carry Primitive Spine, Lateral Line, Primitive Jaw, and Bony Armor. At key points you'll gain new traits or have to drop old ones that no longer fit your body plan.\n\nBoth carnivores are K-strategists and breed once every four rounds. Herbivores breed every two. Keep feeding. Two rounds without a successful hunt costs 1 HP to starvation."
    ],
    [
      "你目前携带的进化特征为：【原始脊椎】、【侧线】、【初生颌】与【骨质甲胄】。在后续的关键节点，你将获得新的进化特征，也可能因构型冲突而必须主动舍弃部分旧特征。",
      "You carry Primitive Spine, Lateral Line, Primitive Jaw, and Bony Armor. At key points you'll gain new traits or have to drop old ones that no longer fit your body plan."
    ],
    [
      "K 策略限制：身为食肉掠食者，你和另一位食肉竞争者都是 K 策略者，每 4 个回合才能执行一次繁殖；而食草动物依然保持每 2 回合繁殖一次的节奏。请务必保持捕食节奏，连续 2 回合未成功捕食依然会因饥饿失去 1 点生命。",
      "Both carnivores are K-strategists and breed once every four rounds. Herbivores breed every two. Keep feeding. Two rounds without a successful hunt costs 1 HP to starvation."
    ],
    [
      "查看直觉与目标",
      "View Your Objectives"
    ],
    [
      "本关目标 · 红皇后军备竞赛",
      "OBJECTIVES · RED QUEEN ARMS RACE"
    ],
    [
      "跑赢红皇后，确立有颌类霸权",
      "Outrun the Red Queen"
    ],
    [
      "虽然你长出了可以咬合的【初生颌】，但尚未长出真正的牙齿，厚重的【骨质甲胄】也让你在礁石间游动时声响颇大，每次正面扑击都会提前惊动猎物——要是未来能像幽灵一样悄无声息地悬停潜伏、绕开猎物的防备一击制敌就好了……\n\n本关胜利目标（限 22 回合）：\n1. 彻底淘汰另一条食肉竞争生态位（翼肢鲎及其替补长吻麒麟鱼）；\n2. 面对最后登场的超级食草动物，用潜行伏击击穿至少 2 种不同超级食草动物的防线。",
      "Your Primitive Jaw can bite, but still has no teeth. Bony Armor makes enough noise to give every lunge away. If only you could hover without a ripple and strike before prey saw you coming…\n\nWin within 22 rounds:\n1. Eliminate Pterygotus and its replacement, Qilinyu rostrata.\n2. Use Ambush to break the defenses of at least two different late-stage super herbivores."
    ],
    [
      "虽然你长出了可以咬合的【初生颌】，但尚未长出真正的牙齿，厚重的【骨质甲胄】也让你在礁石间游动时声响颇大，每次正面扑击都会提前惊动猎物——要是未来能像幽灵一样悄无声息地悬停潜伏、绕开猎物的防备一击制敌就好了……",
      "Your Primitive Jaw can bite, but still has no teeth. Bony Armor makes enough noise to give every lunge away. If only you could hover without a ripple and strike before prey saw you coming…"
    ],
    [
      "本关胜利目标（限 22 回合）：",
      "Win within 22 rounds:"
    ],
    [
      "1. 彻底淘汰另一条食肉竞争生态位（翼肢鲎及其替补长吻麒麟鱼）；",
      "1. Eliminate Pterygotus and its replacement, Qilinyu rostrata."
    ],
    [
      "2. 面对最后登场的超级食草动物，用潜行伏击击穿至少 2 种不同超级食草动物的防线。",
      "2. Use Ambush to break the defenses of at least two different late-stage super herbivores."
    ],
    [
      "迈入志留纪乐园",
      "Enter Silurian Paradise"
    ],
    [
      "第 4 回合末 · 第一次演化抉择",
      "END OF ROUND 4 · FIRST EVOLUTION CHOICE"
    ],
    [
      "捕食受挫、竞争吃瘪——你决定优先强化哪一端？",
      "Your prey won't budge. Your rival won't back down."
    ],
    [
      "前四个回合里，你已经亲身经历了无齿【初生颌】被猎物弹开的无奈，也在种间竞争中尝到了被翼肢鲎压制的苦头。接下来，始石燕、王冠虫与修水鱼等披甲食草物种以及更凶猛的食肉竞争者即将涌入浅海，你决定将宝贵的演化方向投向哪里？",
      "You've bounced off your prey and lost to Pterygotus in competition. Armored herbivores and fiercer carnivores are on their way. Where will you invest your next upgrade?"
    ],
    [
      "A. 演化【颌齿】与【粗大前鳍棘】",
      "A. Jaw Teeth + Fin Spines"
    ],
    [
      "牙棘破甲路线",
      "Armor-Piercing Bite"
    ],
    [
      "参照贵州石阡化石库的黔齿鱼齿旋长出真正牙齿，并在胸鳍前缘生出粗大棘刺。正面捕食始石燕、王冠虫与修水鱼时穿透力大幅增强，但躯体前端负重随之增加，种间竞争中仍需谨慎应对重甲强敌。",
      "Grow true teeth like the Qianodus tooth whorls from Shiqian, Guizhou, and stout spines along the front edge of your pectoral fins. Bite through Eospirifer, Coronocephalus, and Xiushuiaspis more easily. The extra weight up front still leaves you at a disadvantage against heavy rivals."
    ],
    [
      "B. 演化【骨甲再加固】与【厚重颌板】",
      "B. Reinforced Armor + Heavy Jaw Plate"
    ],
    [
      "重装对抗路线",
      "Heavyweight Build"
    ],
    [
      "将头胸骨板与下颌边缘全面增厚硬化，如同大型盾皮鱼般以重量与硬度压制同生态位对手。在面对翼肢鲎与后续重装食肉对手的种间竞争时底气十足，不再处于下风。",
      "Thicken your head and chest plates and reinforce your lower jaw. The armor gives you a fighting chance in interspecific competition against Pterygotus and later heavyweights."
    ],
    [
      "第 7 回合末 · 神经与感官跃迁",
      "END OF ROUND 7 · NERVES AND SENSES"
    ],
    [
      "军备竞赛白热化，你的神经感官迎来关键分化",
      "The arms race moves to your nervous system"
    ],
    [
      "志留纪乐园的博弈越来越激烈，新登场的猎物不仅外壳坚硬，躲避与反制也愈发敏锐。你的神经与感觉系统正处在分化的十字路口，你决定优先发展哪一套感官神经构造？",
      "Your new prey is tougher, quicker to flee, and better at fighting back. Which sensory and neural traits will you develop?"
    ],
    [
      "A. 演化【髓鞘】与【成对鼻孔】",
      "A. Myelin Sheath + Paired Nostrils"
    ],
    [
      "高速传导 · 立体嗅觉",
      "Rapid Signals · Directional Smell"
    ],
    [
      "在神经轴突外包裹脂质【髓鞘】，使电信号以跳跃式高速传导，显著压缩从察觉破绽到肌肉爆发的延迟；同时演化出【成对鼻孔】，借助水流双侧浓度差实现精准的立体嗅觉定位。",
      "Myelin insulates axons, speeding up signals by saltatory conduction. Paired nostrils compare odor levels on both sides so you can locate prey and strike sooner."
    ],
    [
      "B. 演化【电感受器】与【强化脑叶】",
      "B. Electroreceptors + Enlarged Brain Lobes"
    ],
    [
      "生物电感知 · 精密运算",
      "Electric Sensing · Sharper Prediction"
    ],
    [
      "在吻端密布类似劳伦氏壶腹雏形的【电感受器】，能够穿透浑浊泥沙与厚重外壳，直接捕捉猎物肌肉与心脏发出的微弱生物电流；配合扩大的【强化脑叶】精准预判猎物动向。",
      "Electroreceptors like early ampullae of Lorenzini detect weak electric signals from prey muscles and hearts, even through murky water. Enlarged brain lobes help predict where prey will move."
    ],
    [
      "第 10 回合末 · 演化瓶颈与终极断舍离",
      "END OF ROUND 10 · FINAL TRANSFORMATION"
    ],
    [
      "构型负重已达极限！必须主动舍弃 2 项旧特征",
      "You've reached your limit. Drop two traits."
    ],
    [
      "中华盔甲鱼、志留纪翼蛤与冠海百合等最后登场的超级食草动物即将全面接管志留纪乐园。你的身体构型已达到负重与代谢上限，必须主动点击舍弃 2 项已有特征，才能腾出空间迎接终极跃迁：",
      "Sinogaleaspis, Pterinea, and Crotalocrinites are about to take over the reef. Your body has hit its limits for weight and metabolism. Select two old traits to discard."
    ],
    [
      "你已腾出宝贵的演化空间！请在以下三条各具特色的志留纪终极演化路线中做出最终抉择：",
      "Room made. Choose your final body plan."
    ],
    [
      "A. 【灵活偶鳍】+【三对半规管】+【鱼鳔】+【颈关节雏形】",
      "A. Paired Fins, Inner Ear, Swim Bladder, Proto-Neck"
    ],
    [
      "静默悬停 · 硬骨鱼蓝图",
      "Silent Hovering · Bony Fish"
    ],
    [
      "以【鱼鳔】精确调节水下静水浮力，借【三对半规管】掌控三维空间姿态，配合【灵活偶鳍】与秀山鱼头颈裂隙演化出的【颈关节雏形】，实现水中极低扰动的静默悬停与瞬时转向爆发。",
      "A Swim Bladder controls buoyancy. Three semicircular canals in each inner ear track rotation in three dimensions. Flexible Paired Fins and a Proto-Neck let you hover almost motionless, then turn and strike."
    ],
    [
      "B. 【原始肺】+【肌质肉鳍雏形】+【内鼻孔雏形】+【强化肩带】",
      "B. Proto-Lung, Lobe Fins, Choanae, Shoulder"
    ],
    [
      "浅滩突破 · 呼吸革新",
      "Air-Breathing Shallows"
    ],
    [
      "前肠特化为可吞咽空气的【原始肺】，配合【内鼻孔雏形】、【强化肩带】与强健的【肌质肉鳍雏形】，大幅拓展你在低氧浅滩与河口礁盘的活动边界，为征服更广阔的新世界做好准备。",
      "An early lung develops from the foregut so you can gulp air. With internal nostrils, a stronger shoulder girdle, and muscular lobe fins, you can venture into low-oxygen shallows and estuaries."
    ],
    [
      "C. 【全身软骨化】+【宽大尾鳍】+【楯鳞】+【多排替换齿】",
      "C. Cartilage, Tail Fin, Placoid Scales, Replacement Teeth"
    ],
    [
      "高速巡航 · 锐齿猎手",
      "Fast Cruiser · Sharp Teeth"
    ],
    [
      "将沉重硬骨替换为柔韧轻盈的【全身软骨化】骨架，覆以减阻【楯鳞】，配合强力【宽大尾鳍】与不断更替的【多排替换齿】，化身为不知疲倦的高速巡航顶级掠食者。",
      "Trade heavy bone for a flexible cartilaginous skeleton. Placoid scales reduce drag, a broad tail gives thrust, and rows of replacement teeth keep your bite sharp."
    ],
    [
      "志留纪海洋植物与早期海岸维管植物（顶囊蕨）血量为无穷大（∞），支撑整个浅海食物网。",
      "Marine algae and shoreline plants such as Cooksonia have infinite HP. They sustain the shallows."
    ],
    [
      "第 1 回合：顺着箭头了解志留纪乐园的初始生态，优先捕食五房贝、扁螺或花鳞鱼稳住血线（K策略食肉每 4 回合繁殖一次）。",
      "Round 1 · Follow the arrows to meet your neighbors. Hunt Pentamerus, Platyceras, or Thelodus early. Carnivores breed every four rounds."
    ],
    [
      "你的无齿【初生颌】扑了个空！对方靠防御灵巧弹开了正面扑咬（捕食失败）——没有真正牙齿的咬合还是太吃力了。",
      "Your toothless bite bounced off Defend. It might be time to grow some teeth."
    ],
    [
      "捕食受挫 · 原始颌骨的局限",
      "PREDATION FAILED · PRIMITIVE JAW"
    ],
    [
      "你的扑咬被猎物弹开了（捕食失败）",
      "Your prey bounced you off"
    ],
    [
      "尽管你已经由鳃弓演化出了划时代的【初生颌】，但此刻的颌骨还非常原始——既没有锋利的牙齿，咬合威力也远远不够。面对食草动物的防御与外壳阻挡，你的正面扑咬被硬生生弹了回来。\n\n仅仅拥有一张能开合的嘴，还不足以在志留纪海洋里稳稳进食。先稳住血线，待到第 4 回合末的演化抉择到来时，再好好决定该如何强化自己吧！",
      "A jaw is a huge step forward, but yours is weak and toothless. The herbivore's shell and defense turn your lunge right around.\n\nA mouth that opens and shuts only gets you so far. Keep your HP up until your first upgrade at the end of Round 4."
    ],
    [
      "尽管你已经由鳃弓演化出了划时代的【初生颌】，但此刻的颌骨还非常原始——既没有锋利的牙齿，咬合威力也远远不够。面对食草动物的防御与外壳阻挡，你的正面扑咬被硬生生弹了回来。",
      "A jaw is a huge step forward, but yours is weak and toothless. The herbivore's shell and defense turn your lunge right around."
    ],
    [
      "仅仅拥有一张能开合的嘴，还不足以在志留纪海洋里稳稳进食。先稳住血线，待到第 4 回合末的演化抉择到来时，再好好决定该如何强化自己吧！",
      "A mouth that opens and shuts only gets you so far. Keep your HP up until your first upgrade at the end of Round 4."
    ],
    [
      "记下教训，继续求生",
      "Lesson Learned"
    ],
    [
      "海洋霸主震怒 · 持续反击开启",
      "APEX PREDATOR ENRAGED"
    ],
    [
      "你三番五次主动挑衅，彻底激怒了海洋霸主！",
      "You picked one fight too many"
    ],
    [
      "顶着区区 3 厘米的身板，在尚未完成终极蜕变、也未加固【骨质甲胄】的情况下，你居然在前 10 回合内第三次主动冲上去与体型庞大的海洋霸主叫板！\n\n彻底被激怒的掠食霸主已经死死锁定了你的气息——从现在起，它每回合都会积极向你发起猛烈的种间竞争反击，绝不轻易放过你！",
      "You're three centimeters long, without upgraded armor or your final body plan. Somehow you've challenged the biggest predator here three times in the first ten rounds.\n\nIt knows your scent. Expect an interspecific competition attack from it every round."
    ],
    [
      "顶着区区 3 厘米的身板，在尚未完成终极蜕变、也未加固【骨质甲胄】的情况下，你居然在前 10 回合内第三次主动冲上去与体型庞大的海洋霸主叫板！",
      "You're three centimeters long, without upgraded armor or your final body plan. Somehow you've challenged the biggest predator here three times in the first ten rounds."
    ],
    [
      "彻底被激怒的掠食霸主已经死死锁定了你的气息——从现在起，它每回合都会积极向你发起猛烈的种间竞争反击，绝不轻易放过你！",
      "It knows your scent. Expect an interspecific competition attack from it every round."
    ],
    [
      "硬着头皮迎战",
      "Face the Rival"
    ],
    [
      "种间竞争失利 · 生态位压制",
      "COMPETITION LOST · OUTCLASSED"
    ],
    [
      "你在与翼肢鲎的种间竞争中落败了（你 -1.5 血）",
      "Pterygotus beat you in competition (−1.5 HP)"
    ],
    [
      "面对体格庞大、身披【几丁质重甲】并挥舞【锯齿巨螯】的志留纪老牌霸主翼肢鲎，身长不过数厘米、仅凭旧式【骨质甲胄】支撑的你在正面角力中落了下风。\n\n请先稳住血线，在接下来的演化节点中做出正确的选择，通过不断进化壮大自己的实力之后，再来与这些海洋强敌一较高下吧！",
      "Pterygotus brings thick chitin armor and serrated claws. You bring a few centimeters of fish and last era's bone plates. The contest goes about as well as you'd expect.\n\nKeep your HP up. Make the most of your upcoming upgrades before you challenge it again."
    ],
    [
      "面对体格庞大、身披【几丁质重甲】并挥舞【锯齿巨螯】的志留纪老牌霸主翼肢鲎，身长不过数厘米、仅凭旧式【骨质甲胄】支撑的你在正面角力中落了下风。",
      "Pterygotus brings thick chitin armor and serrated claws. You bring a few centimeters of fish and last era's bone plates. The contest goes about as well as you'd expect."
    ],
    [
      "请先稳住血线，在接下来的演化节点中做出正确的选择，通过不断进化壮大自己的实力之后，再来与这些海洋强敌一较高下吧！",
      "Keep your HP up. Make the most of your upcoming upgrades before you challenge it again."
    ],
    [
      "终极蜕变完成 · 新技能觉醒",
      "FINAL TRANSFORMATION · NEW SKILL"
    ],
    [
      "祝贺！你已觉醒全新技能：潜行伏击",
      "Ambush unlocked"
    ],
    [
      "凭借卸下沉重束缚后的轻盈身姿，配合【髓鞘】、【成对鼻孔】、【鱼鳔】、【灵活偶鳍】、【三对半规管】与【颈关节雏形】的协同运作，你终于掌握了水下顶级掠食者的全新技能——潜行伏击！\n\n使用方式：先在当前回合对目标发动潜行伏击进入蓄力状态，下一回合再亲自点击“捕食”并选定该目标，即可打出无视防御与绝地反击的致命一击。\n\n完成这次彻底的构型蜕变后，你已不再是昔日那条任人拿捏的 3 厘米小鱼——如今的你，终于有了与海洋霸主正面掰一掰手腕的底气。\n\n最后博弈提醒（本关胜利条件）：1. 彻底淘汰另一条食肉竞争生态位（翼肢鲎与长吻麒麟鱼）；2. 击穿至少 2 种不同的最后登场的超级食草动物的防线。",
      "With your old weight gone, Myelin Sheath, Paired Nostrils, Swim Bladder, Flexible Paired Fins, Semicircular Canals, and Proto-Neck work together. You've unlocked Ambush.\n\nUse Ambush to mark a target this round. Next round, choose Predation and select the same target. The strike bypasses Defend and Last Stand.\n\nYou've come a long way from that three-centimeter fish everyone pushed around. Now you can take on the big ones.\n\nFinish off Pterygotus and Qilinyu rostrata. Use Ambush to breach the defenses of two different late-stage super herbivores."
    ],
    [
      "凭借卸下沉重束缚后的轻盈身姿，配合【髓鞘】、【成对鼻孔】、【鱼鳔】、【灵活偶鳍】、【三对半规管】与【颈关节雏形】的协同运作，你终于掌握了水下顶级掠食者的全新技能——潜行伏击！",
      "With your old weight gone, Myelin Sheath, Paired Nostrils, Swim Bladder, Flexible Paired Fins, Semicircular Canals, and Proto-Neck work together. You've unlocked Ambush."
    ],
    [
      "使用方式：先在当前回合对目标发动潜行伏击进入蓄力状态，下一回合再亲自点击“捕食”并选定该目标，即可打出无视防御与绝地反击的致命一击。",
      "Use Ambush to mark a target this round. Next round, choose Predation and select the same target. The strike bypasses Defend and Last Stand."
    ],
    [
      "完成这次彻底的构型蜕变后，你已不再是昔日那条任人拿捏的 3 厘米小鱼——如今的你，终于有了与海洋霸主正面掰一掰手腕的底气。",
      "You've come a long way from that three-centimeter fish everyone pushed around. Now you can take on the big ones."
    ],
    [
      "最后博弈提醒（本关胜利条件）：1. 彻底淘汰另一条食肉竞争生态位（翼肢鲎与长吻麒麟鱼）；2. 击穿至少 2 种不同的最后登场的超级食草动物的防线。",
      "Finish off Pterygotus and Qilinyu rostrata. Use Ambush to breach the defenses of two different late-stage super herbivores."
    ],
    [
      "迈入最后博弈",
      "Enter the Endgame"
    ],
    [
      "终局阶段开启 · 最后博弈",
      "ENDGAME"
    ],
    [
      "演化定型，志留纪乐园迎来最终对决",
      "The final showdown in Silurian Paradise"
    ],
    [
      "你的最终身体构型已经定型，体魄与实力已远非昔日那条 3 厘米小鱼可比——如今你终于有了与海洋霸主正面掰一掰手腕的资本。同时，中华盔甲鱼、志留纪翼蛤与冠海百合等最后登场的超级食草动物也已陆续接管礁盘。\n\n再次提醒本关胜利条件（限 22 回合）：\n1. 彻底淘汰另一条食肉竞争生态位（翼肢鲎与长吻麒麟鱼）；\n2. 成功击穿至少 2 种不同的最后登场的超级食草动物的防线。",
      "Your new body plan is complete. You're ready to take on the apex predators. And the newcomers, Sinogaleaspis, Pterinea, and Crotalocrinites, are already taking over the reef.\n\nWin within 22 rounds:\n1. Eliminate Pterygotus and Qilinyu rostrata.\n2. Ambush at least two different late-stage super herbivores."
    ],
    [
      "你的最终身体构型已经定型，体魄与实力已远非昔日那条 3 厘米小鱼可比——如今你终于有了与海洋霸主正面掰一掰手腕的资本。同时，中华盔甲鱼、志留纪翼蛤与冠海百合等最后登场的超级食草动物也已陆续接管礁盘。",
      "Your new body plan is complete. You're ready to take on the apex predators. And the newcomers, Sinogaleaspis, Pterinea, and Crotalocrinites, are already taking over the reef."
    ],
    [
      "再次提醒本关胜利条件（限 22 回合）：",
      "Win within 22 rounds:"
    ],
    [
      "1. 彻底淘汰另一条食肉竞争生态位（翼肢鲎与长吻麒麟鱼）；",
      "1. Eliminate Pterygotus and Qilinyu rostrata."
    ],
    [
      "2. 成功击穿至少 2 种不同的最后登场的超级食草动物的防线。",
      "2. Ambush at least two different late-stage super herbivores."
    ],
    [
      "开始最后博弈",
      "Start the Showdown"
    ],
    [
      "古生物与行为学科普 · 水下伏击革命",
      "BEHAVIOR · THE UNDERWATER AMBUSH"
    ],
    [
      "寂静暗流中的致命一击",
      "A deadly strike in still water"
    ],
    [
      "在志留纪的海洋里，绝大多数厚壳腕足动物、双壳贝与重盾盔甲鱼都依赖水流震动提前闭壳或缩盾自保。当早期硬骨鱼类同时演化出静水浮力器官【鱼鳔】与三维平衡系统【三对半规管】后，它们首次无需不停摆尾就能在暗流中近乎零扰动地悬停潜伏。\n\n在猎物毫无防备的瞬间，包裹神经轴突的【髓鞘】将电信号以百倍速度传向肌肉，【灵活偶鳍】与【颈关节雏形】驱动躯体骤然折转突刺——这种将能量倾注于一瞬爆发的伏击捕食策略，彻底打破了“叠甲就能高枕无忧”的古老生态平衡，重塑了此后的整个海洋食物网。",
      "In Silurian seas, most thick-shelled brachiopods, bivalves, and heavily armored galeaspids relied on water vibrations to snap shut or tuck behind their shields in time. Once early bony fishes evolved both a hydrostatic buoyancy organ (the Swim Bladder) and a 3D balance system (Three Semicircular Canals), they could hover and stalk in dark currents with near-zero disturbance—no longer needing to constantly flick their tails.\n\nThe instant prey drops its guard, the Myelin Sheath insulating nerve axons transmits electrical signals to the muscles up to 100 times faster, while Flexible Paired Fins and the Proto-Neck drive a sudden pivot and lunge. This burst-energy ambush strategy shattered the ancient ecological balance where heavy armor guaranteed safety—reshaping the entire marine food web thereafter."
    ],
    [
      "在志留纪的海洋里，绝大多数厚壳腕足动物、双壳贝与重盾盔甲鱼都依赖水流震动提前闭壳或缩盾自保。当早期硬骨鱼类同时演化出静水浮力器官【鱼鳔】与三维平衡系统【三对半规管】后，它们首次无需不停摆尾就能在暗流中近乎零扰动地悬停潜伏。",
      "In Silurian seas, most thick-shelled brachiopods, bivalves, and heavily armored galeaspids relied on water vibrations to snap shut or tuck behind their shields in time. Once early bony fishes evolved both a hydrostatic buoyancy organ (the Swim Bladder) and a 3D balance system (Three Semicircular Canals), they could hover and stalk in dark currents with near-zero disturbance—no longer needing to constantly flick their tails."
    ],
    [
      "在猎物毫无防备的瞬间，包裹神经轴突的【髓鞘】将电信号以百倍速度传向肌肉，【灵活偶鳍】与【颈关节雏形】驱动躯体骤然折转突刺——这种将能量倾注于一瞬爆发的伏击捕食策略，彻底打破了“叠甲就能高枕无忧”的古老生态平衡，重塑了此后的整个海洋食物网。",
      "The instant prey drops its guard, the Myelin Sheath insulating nerve axons transmits electrical signals to the muscles up to 100 times faster, while Flexible Paired Fins and the Proto-Neck drive a sudden pivot and lunge. This burst-energy ambush strategy shattered the ancient ecological balance where heavy armor guaranteed safety—reshaping the entire marine food web thereafter."
    ],
    [
      "乘胜追击",
      "Press the Advantage"
    ],
    [
      "红皇后淘汰预警 · 对照组崩溃",
      "RED QUEEN · YOUR RIVAL IS FAILING"
    ],
    [
      "长吻麒麟鱼已被超级食草动物拖入残血！",
      "The super herbivores have worn Qilinyu down"
    ],
    [
      "固守【箱形重甲】的长吻麒麟鱼无法在暗流中静默潜伏，面对中华盔甲鱼、志留纪翼蛤与冠海百合的高免伤防御，它接连扑空并陷入饥饿消耗。\n\n趁现在你血量健康，找准时机对它发动种间竞争将其彻底淘汰，还能顺便触发竞争释放恢复生机！",
      "Heavy box armor makes it hard for Qilinyu rostrata to approach silently. Sinogaleaspis, Pterinea, and Crotalocrinites keep blocking its attacks. It's starting to starve.\n\nWhile your HP is high, finish it with Interspecific Competition. Competitive Release can restore some of your HP."
    ],
    [
      "固守【箱形重甲】的长吻麒麟鱼无法在暗流中静默潜伏，面对中华盔甲鱼、志留纪翼蛤与冠海百合的高免伤防御，它接连扑空并陷入饥饿消耗。",
      "Heavy box armor makes it hard for Qilinyu rostrata to approach silently. Sinogaleaspis, Pterinea, and Crotalocrinites keep blocking its attacks. It's starting to starve."
    ],
    [
      "趁现在你血量健康，找准时机对它发动种间竞争将其彻底淘汰，还能顺便触发竞争释放恢复生机！",
      "While your HP is high, finish it with Interspecific Competition. Competitive Release can restore some of your HP."
    ],
    [
      "准备收割",
      "Finish the Job"
    ],
    [
      "演化支系中断 · 时代尚未到来",
      "LINEAGE LOST · AHEAD OF YOUR TIME"
    ],
    [
      "你提前几千万年把目光投向了岸边，却困死在志留纪水底——此时陆地上只有几丛顶囊蕨和零星节肢动物，脊椎动物离真正踏上大陆还隔着漫长的岁月！\n\n当下的战场仍在深水暗流之中。想在猎物毫无防备时贴近制敌，你需要的是真正属于水下的精准控浮与静默潜伏能力，而不是过早为陆地做准备。",
      "You set your sights on land tens of millions of years early. There's a little Cooksonia and the odd arthropod up there. You, meanwhile, are stuck at the bottom of the Silurian sea.\n\nYour prey is underwater. Try a body that can hold its buoyancy and hover quietly."
    ],
    [
      "你提前几千万年把目光投向了岸边，却困死在志留纪水底——此时陆地上只有几丛顶囊蕨和零星节肢动物，脊椎动物离真正踏上大陆还隔着漫长的岁月！",
      "You set your sights on land tens of millions of years early. There's a little Cooksonia and the odd arthropod up there. You, meanwhile, are stuck at the bottom of the Silurian sea."
    ],
    [
      "当下的战场仍在深水暗流之中。想在猎物毫无防备时贴近制敌，你需要的是真正属于水下的精准控浮与静默潜伏能力，而不是过早为陆地做准备。",
      "Your prey is underwater. Try a body that can hold its buoyancy and hover quietly."
    ],
    [
      "演化支系中断 · 失去静水悬停",
      "LINEAGE LOST · COULDN'T HOVER"
    ],
    [
      "一刻不停地高速巡航，还是没能熬过饥荒",
      "You cruised nonstop and still starved"
    ],
    [
      "【全身软骨化】与【宽大尾鳍】虽然让你成为敏捷的游弋者，却迫使你一刻不停地摆尾巡航以防下沉——源源不断的水流扰动早已提前惊动了重盾猎物。\n\n想想看，什么样的身体构型才能让你在水下稳稳悬停、悄无声息地蓄势待发？",
      "A Cartilaginous Skeleton and Broad Caudal Fin made you fast. But you had to keep swimming to stay up, and the wake warned every armored herbivore well in advance.\n\nWhat would let you hover quietly underwater until the moment you strike?"
    ],
    [
      "【全身软骨化】与【宽大尾鳍】虽然让你成为敏捷的游弋者，却迫使你一刻不停地摆尾巡航以防下沉——源源不断的水流扰动早已提前惊动了重盾猎物。",
      "A Cartilaginous Skeleton and Broad Caudal Fin made you fast. But you had to keep swimming to stay up, and the wake warned every armored herbivore well in advance."
    ],
    [
      "想想看，什么样的身体构型才能让你在水下稳稳悬停、悄无声息地蓄势待发？",
      "What would let you hover quietly underwater until the moment you strike?"
    ],
    [
      "演化支系中断 · 神经延迟陷阱",
      "LINEAGE LOST · SIGNAL DELAY"
    ],
    [
      "凭借敏锐的感知与发达的脑叶，你隔着浑浊泥沙就能精准算出猎物的心跳与走位——算力堪称志留纪海洋里的超级计算机。\n\n可惜“看得清”不等于“动得快”：大脑发出的突刺指令一路慢吞吞爬到尾巴，等你终于甩出那一记扑击，中华盔甲鱼早就淡定合盾走远了。下一次神经分化时，不妨思考怎样把反应延迟压缩到极致！",
      "You can hear a heartbeat through muddy water and work out precisely where your prey will go. You're the Silurian sea's first supercomputer.\n\nThen the signal to lunge spends an age getting down to your tail. By the time you move, Sinogaleaspis has closed its shield and left. Next time, work on the lag."
    ],
    [
      "凭借敏锐的感知与发达的脑叶，你隔着浑浊泥沙就能精准算出猎物的心跳与走位——算力堪称志留纪海洋里的超级计算机。",
      "You can hear a heartbeat through muddy water and work out precisely where your prey will go. You're the Silurian sea's first supercomputer."
    ],
    [
      "可惜“看得清”不等于“动得快”：大脑发出的突刺指令一路慢吞吞爬到尾巴，等你终于甩出那一记扑击，中华盔甲鱼早就淡定合盾走远了。下一次神经分化时，不妨思考怎样把反应延迟压缩到极致！",
      "Then the signal to lunge spends an age getting down to your tail. By the time you move, Sinogaleaspis has closed its shield and left. Next time, work on the lag."
    ],
    [
      "演化支系中断 · 路径依赖的代价",
      "LINEAGE LOST · OUTDATED BODY PLAN"
    ],
    [
      "演化的铁律从不留恋过去的成功",
      "Evolution doesn't give points for past success"
    ],
    [
      "过去护你周全的优势，未必适配下一阶段的海洋。当猎物的防线越筑越高，沉重的躯壳或迟滞的构型会锁死你的腾挪空间——试着重新审视：哪些旧时代的特征已经成了包袱，哪些环节又让你在冲刺与咬合时慢了一拍？",
      "What kept you safe before can hold you back as prey gets tougher. Think about which old traits slow down your lunge or keep you from biting through a defense."
    ],
    [
      "你熬到了第 22 回合，却没能锁定志留纪乐园的霸权。在红皇后的世界里，仅仅活着还不够：你必须在 22 回合内彻底淘汰翼肢鲎与长吻麒麟鱼，并用潜行伏击成功击穿至少 2 种不同的最后登场的超级食草动物。再调整一下演化选择与进攻节奏试试吧！",
      "You reached Round 22 without meeting both objectives. In the Red Queen's world, survival isn't enough. Eliminate Pterygotus and Qilinyu rostrata, and Ambush two different late-stage super herbivores."
    ],
    [
      "演化支系中断 · 连续断粮",
      "LINEAGE LOST · STARVATION"
    ],
    [
      "连续未成功捕食，种群在饥饿中消亡",
      "No successful hunts. Your lineage starved."
    ],
    [
      "K 策略掠食者每 4 回合才能繁殖一次，绝不能只靠繁殖硬扛连续 2 回合未捕食的饥饿扣血。稳住前中期的捕食节奏，并在后期找到绕开重盾猎物正面防御的破局之道，才能熬过志留纪的军备竞赛！",
      "A K-strategist only breeds every four rounds. Reproduction won't cover the cost of repeated starvation. Feed regularly early on and find a way around heavy defenses later."
    ],
    [
      "演化支系中断 · 挑衅海洋霸主",
      "LINEAGE LOST · PICKED A FIGHT"
    ],
    [
      "在尚未完成最终蜕变、又没有强化【骨质甲胄】的前中期，全长区区 3 厘米的你连续三次主动向翼肢鲎或长吻麒麟鱼发起种间竞争，彻底激怒了对方，最终被按在海床上摩擦成化石。\n\n这份不畏强权的勇气令人肃然起敬——但在残酷的志留纪乐园里，忍辱负重熬到第 10 回合完成蜕变后再跟霸主掰手腕，才是活下去的智慧！",
      "You were three centimeters long and hadn't reinforced your armor or finished your transformation. Three challenges later, Pterygotus or Qilinyu rubbed you into the seabed until you qualified as a fossil.\n\nYour courage was admirable. It might have been more effective after Round 10."
    ],
    [
      "在尚未完成最终蜕变、又没有强化【骨质甲胄】的前中期，全长区区 3 厘米的你连续三次主动向翼肢鲎或长吻麒麟鱼发起种间竞争，彻底激怒了对方，最终被按在海床上摩擦成化石。",
      "You were three centimeters long and hadn't reinforced your armor or finished your transformation. Three challenges later, Pterygotus or Qilinyu rubbed you into the seabed until you qualified as a fossil."
    ],
    [
      "这份不畏强权的勇气令人肃然起敬——但在残酷的志留纪乐园里，忍辱负重熬到第 10 回合完成蜕变后再跟霸主掰手腕，才是活下去的智慧！",
      "Your courage was admirable. It might have been more effective after Round 10."
    ],
    [
      "演化支系中断 · 神技吃灰",
      "LINEAGE LOST · THE BUTTON GATHERED DUST"
    ],
    [
      "好不容易觉醒了潜行伏击，你居然到死一次都没用？",
      "You unlocked Ambush and never once used it?"
    ],
    [
      "辛辛苦苦在 R4 长出【颌齿】、R7 演化【髓鞘】与【成对鼻孔】、R10 果断脱掉重甲换来【鱼鳔】与【灵活偶鳍】，好不容易把水下顶级神技“潜行伏击”摆到了你的操作栏里——结果你从头到尾愣是一次都没点过，硬是拿着普通捕食去撞中华盔甲鱼和志留纪翼蛤的厚盾！\n\n造物主表示：技能给你放到手边了，下回记得点它！",
      "Teeth in R4, myelin and nostrils in R7, armor traded for a swim bladder and paired fins in R10. And after all that, you spent the endgame trying to bite through Sinogaleaspis and Pterinea with ordinary Predation.\n\nA message from the Creator: the button was right there."
    ],
    [
      "辛辛苦苦在 R4 长出【颌齿】、R7 演化【髓鞘】与【成对鼻孔】、R10 果断脱掉重甲换来【鱼鳔】与【灵活偶鳍】，好不容易把水下顶级神技“潜行伏击”摆到了你的操作栏里——结果你从头到尾愣是一次都没点过，硬是拿着普通捕食去撞中华盔甲鱼和志留纪翼蛤的厚盾！",
      "Teeth in R4, myelin and nostrils in R7, armor traded for a swim bladder and paired fins in R10. And after all that, you spent the endgame trying to bite through Sinogaleaspis and Pterinea with ordinary Predation."
    ],
    [
      "造物主表示：技能给你放到手边了，下回记得点它！",
      "A message from the Creator: the button was right there."
    ],
    [
      "演化支系中断 · 志留纪乐园",
      "LINEAGE LOST · SILURIAN PARADISE"
    ],
    [
      "红皇后的浪潮吞没了这一支系",
      "The Red Queen left your lineage behind"
    ],
    [
      "志留纪乐园是一场漫长的协同演化赛跑：每一次特征获取与舍弃都环环相扣，重新审视猎物的防御方式与自己的身体构型，再试一次！",
      "Every gain and every discarded trait matters in this coevolutionary race. Take another look at your prey's defenses and try a different body plan."
    ],
    [
      "志留纪通关 · 有颌类崛起",
      "SILURIAN CLEARED · RISE OF JAWED FISHES"
    ],
    [
      "祝贺！你跑赢了“红皇后”，统治了志留纪乐园",
      "You outran the Red Queen"
    ],
    [
      "你亲手淘汰了固守重甲的竞争对手，并用轻量化、高机动的潜行伏击成功击穿了多种最后登场的超级食草动物的防线。在生物演化的赛跑里，你不仅留在了原地，还把旧时代远远甩在了身后。",
      "You drove out the armored rival and used swift ambushes to breach the strongest herbivore defenses. This time you left the old order behind."
    ],
    [
      "骨质甲胄 + 粗大前鳍棘",
      "Bony Armor + Fin Spines"
    ],
    [
      "硬骨鱼黄金蓝图（全颌 · 髓鞘 · 偶鳍 · 鱼鳔 · 半规管 · 颈关节）",
      "Bony Fish Body Plan · Jaws, Myelin, Paired Fins, Swim Bladder, Semicircular Canals, Neck"
    ],
    [
      "经历志留纪乐园的红皇后军备竞赛，你主动舍弃了沉重的旧时代甲胄与过渡棘刺，将【原始脊椎】、【侧线】、【初生颌】、【颌齿】、【髓鞘】、【成对鼻孔】、【颈关节雏形】、【灵活偶鳍】、【三对半规管】与【鱼鳔】融为一体，确立了早期硬骨鱼类的完美身体构型！",
      "You put aside heavy armor and transitional spines. Together, your internal support, lateral line, jaw and teeth, myelin, nostrils, neck, fins, inner ear, and swim bladder give you a body plan suited to the new seas."
    ],
    [
      "红皇后假说告诉我们：没有永远正确的静态优势。敢于在环境与猎物演替时果断舍弃不再适配的旧特征，才能站上食物链的顶端。",
      "The Red Queen hypothesis is a reminder that yesterday's edge can become today's handicap. As the environment and your prey change, so must you."
    ],
    [
      "古生物科普 · 志留纪：为什么被称为“鱼类的黎明”？",
      "Paleontology · Silurian: Why \"The Dawn of Fishes\"?"
    ],
    [
      "以中国重庆特异埋藏化石库、贵州石阡化石库和云南曲靖古鱼王国为代表的志留纪化石证明，早在 4.36–4.2 亿年前，有颌脊椎动物便已完成了牙齿（齿旋）、颈关节雏形、成对偶鳍、三对半规管、成对鼻孔与神经髓鞘等核心解剖结构的爆发式创新。虽然志留纪的鱼类还远远没有登上陆地，但正是这套轻装而精密的硬骨鱼蓝图，将在下一个纪元——泥盆纪“鱼类时代”里，孕育出真正迈向大陆的肉鳍鱼先驱。",
      "Silurian fossils from Chongqing, Shiqian (Guizhou), and Qujing (Yunnan) show that by 436–420 Ma, jawed vertebrates had already evolved teeth (tooth whorls), proto-necks, paired fins, three semicircular canals, paired nostrils, and myelin. Fishes hadn't walked ashore yet, but this agile bony-fish blueprint paved the way for lobe-finned pioneers in the Devonian \"Age of Fishes.\""
    ],
    [
      "扬子古海的波涛仍在拍打着长满顶囊蕨的海岸。志留纪乐园落幕了，而属于硬骨鱼与泥盆纪的壮阔史诗，才刚刚拉开帷幕……",
      "Waves still lap against Cooksonia-lined shores of the ancient Yangtze sea. Silurian Paradise closes—and the Devonian epic of bony fishes is about to begin…"
    ],
    [
      "主界面 / 等待区",
      "Lobby / Waiting Room"
    ],
    [
      "游戏开始后常规阶段",
      "Standard Match Phase"
    ],
    [
      "存活 ≤4 人或食物链崩溃",
      "≤4 Survivors or Food Web Collapse"
    ],
    [
      "寒武纪剧情战役",
      "Cambrian Campaign"
    ],
    [
      "奥陶纪剧情战役",
      "Ordovician Campaign"
    ],
    [
      "志留纪剧情战役",
      "Silurian Campaign"
    ],
    [
      "泥盆纪剧情战役",
      "Devonian Campaign"
    ],
    [
      "石炭纪剧情战役",
      "Carboniferous Campaign"
    ],
    [
      "结算界面专属",
      "Victory / Endgame Screen"
    ],
    [
      "温暖阳光竖琴琶音 + 晶体泛音（光明感）",
      "Warm sunlit harp arpeggios + crystal harmonics (bright)"
    ],
    [
      "猛兽咆哮低吼 + 骨骼撕咬爆裂重击（残酷感）",
      "Predator growl + bone-crunching impact (visceral)"
    ],
    [
      "重甲角质格挡铿锵 + 沉稳震地反震",
      "Metallic shell clang + heavy ground thud"
    ],
    [
      "骨骰急促翻滚 + 犄角金属残酷撞击 + 紧张铜管",
      "Clattering bone dice + horn clash + tense brass"
    ],
    [
      "虫翼高频颤振 + 尖刺穿刺 + 阴森潜伏低震",
      "Rapid wing buzz + needle sting + eerie low rumble"
    ],
    [
      "生态位解放号角五度舒展 + 晨光和弦绽放（光明感）",
      "Expansive fifths horn + blooming dawn chords (bright)"
    ],
    [
      "三声清脆破壳裂响 + 金色新生大七和弦钟琴（光明感）",
      "Three crisp shell cracks + golden maj7 glockenspiel (bright)"
    ],
    [
      "双声部马林巴与长笛三五度交织呼应（和谐光明）",
      "Duet marimba & flute in thirds/fifths (harmonious)"
    ],
    [
      "圣殿金钟共鸣 + 双重谐波锁定八度宏大誓约（庄严光明）",
      "Sacred bell resonance + grand octave harmonic vow (solemn)"
    ],
    [
      "祸水东引鞭裂弹射 + 冷冽捕猎短促尖刺（残酷感）",
      "Snapping whip ricochet + cold hunter sting (sharp)"
    ],
    [
      "三连羽翼破风拍击 + 凌空清越哨音攀升",
      "Triple wingbeats + soaring aerial whistle"
    ],
    [
      "温暖双搏生命心跳 + 五声音阶竖琴星辉绽放（光明感）",
      "Double heartbeat + pentatonic harp shimmer (bright)"
    ],
    [
      "跨海疾风呼啸 + 远行蹄步韵律 + 辽阔圆号呼唤",
      "Ocean gale + rhythmic stride + distant French horn"
    ],
    [
      "地底低频轰鸣 + 木质根须爆裂穿刺 + 树液汲取吸吮",
      "Subterranean rumble + snapping roots + sap siphon"
    ],
    [
      "高压毒雾喷射嘶鸣 + 腐蚀酸液沸泡 + 增四度毒刺",
      "Pressurized venom hiss + bubbling acid + tritone sting"
    ],
    [
      "植物和弦扭曲畸变 + 暗黑虫群嗡鸣 + 深渊转化低扫",
      "Warped plant chords + dark swarm buzz + abyssal sweep"
    ],
    [
      "黏液陷阱触发 + 锯齿捕虫夹猛然咬合 + 酸液消化嘶响（残酷感）",
      "A sticky trap snaps shut, followed by the hiss of digestive fluid."
    ],
    [
      "烈性冲击波爆鸣 + 不屈战号咆哮 + 惨烈双重骨裂反杀（残酷感）",
      "A shock wave, a defiant roar, and two sharp cracks."
    ],
    [
      "双耳失谐精神震荡 + 诡异水晶钵脉冲 + 压迫低频威慑",
      "Binaural dissonance + eerie crystal bowl + oppressive sub-bass"
    ],
    [
      "辛辣草本雾气喷涌 + 清冽驱散高音铃 + 灼烧退散嘶响",
      "Sharp herbal spray + crisp chime + sizzling repel"
    ],
    [
      "清泉水花飞溅 + 晶莹气泡涟漪 + 纯净五度风铃（光明感）",
      "Spring water splash + bubbly ripples + pure fifths wind chime (bright)"
    ],
    [
      "圣光高通净化脉冲 + 金色三和弦璀璨肃清（光明感）",
      "Purifying high-pass pulse + radiant triad (bright)"
    ],
    [
      "阴湿触须剥离滑行 + 诡异相位转移 + 骤然吸附锁定",
      "Damp tendril peel + eerie phase shift + sudden lock-on"
    ],
    [
      "暗影潜伏低频心跳 + 利爪寒光锐鸣 + 致命突袭切风",
      "Shadowy sub-heartbeat + blade glint + lethal wind slash"
    ],
    [
      "异星日蚀低频嗡鸣 + 紫雾共振圣咏 + 暗影压境",
      "Alien eclipse drone + purple-mist chant + looming shadow"
    ],
    [
      "极地暴风雪呼啸 + 巨型冰川炸裂轰鸣 + 碎冰晶铃",
      "Polar blizzard howl + cracking glacier boom + ice chimes"
    ],
    [
      "烈日耀斑热浪轰鸣 + 焦土扭曲扫频 + 干裂火星爆响",
      "Solar flare roar + scorched-earth sweep + dry crackle"
    ],
    [
      "宏大管弦黎明号角 + 璀璨生命竖琴星瀑 + 暖心定音鼓（史诗光明）",
      "Grand dawn fanfare + cascading harp + warm timpani (epic)"
    ],
    [
      "撕裂雷霆炸响 + 百万年暴雨倾盆 + 滔天洪峰奔涌",
      "Splitting thunder + torrential rain + surging flood"
    ],
    [
      "行星大气狂飙 + 臭氧电离高频闪烁 + 氧化灼烧嘶鸣",
      "Planetary gale + ionized ozone shimmer + oxidizing hiss"
    ],
    [
      "深海高压沉闷呻吟 + 藻华窒息浓密气泡 + 悲怆鲸鸣沉寂",
      "Abyssal pressure groan + suffocating bubbles + mournful whale silence"
    ],
    [
      "超低频地壳核爆级震颤 + 熔岩喷发过载咆哮 + 火山碎石坠落",
      "Sub-bass tectonic blast + overloaded magma roar + falling tephra"
    ],
    [
      "超音速陨石撕裂大气尖啸 → 灭世级撞击冲击波核爆",
      "Supersonic meteor shriek → cataclysmic impact shockwave"
    ],
    [
      "末日巨兽铜管哀鸣（BRAAAM）+ 灭世震荡 + 焦土寒风余烬",
      "Doomsday brass (BRAAAM) + extinction quake + ash-choked wind"
    ],
    [
      "超级大陆板块撕裂碾压 + 地壳锁链崩断 + 大洋裂谷奔涌",
      "Tectonic plate tear + snapping crust + surging ocean rift"
    ],
    [
      "史上最大灭绝双重地壳震爆 + 末日丧钟铜管 + 死寂虚空狂风",
      "Double tectonic blast + doomsday toll + desolate void gale"
    ],
    [
      "太古海洋清澈回响 + 透明水下竖琴泛音 + 原始生命光晕（光明）",
      "Primordial ocean echo + underwater harp harmonics + dawn glow (bright)"
    ],
    [
      "远古森林苏醒木琴与长笛琶音 + 林海清风 + 翡翠利底亚和弦（光明）",
      "Forest marimba & flute arpeggio + breeze + Lydian chords (bright)"
    ],
    [
      "枯林断木低沉震响 + 干热疾风呼啸 + 沼泽干涸龟裂",
      "Snapping deadwood thud + parched gale + cracking swamp"
    ],
    [
      "劫后荒原微风转暖 + 灵动快速拨弦脉冲 + 新生号角（光明）",
      "Warming wasteland breeze + brisk pizzicato + rebirth horn (bright)"
    ],
    [
      "深海宏大弦乐铺底 + 珊瑚礁清透钟琴泛音 + 生态繁盛共鸣（光明）",
      "Deep-sea strings + reef glockenspiel + thriving resonance (bright)"
    ],
    [
      "锁定终宿主",
      "Lock Definitive Host"
    ],
    [
      "25%免伤",
      "25% Dodge"
    ],
    [
      "闪避成功",
      "Dodged"
    ],
    [
      "【根系扩张】",
      "Root Expansion"
    ],
    [
      "【光合作用】",
      "Photosynthesis"
    ],
    [
      "每回合+0.5血，同生共死，连带获胜（若场上≥2对专性共生同时达成获胜条件，须待仅剩唯一一对专性共生后方可结算）。",
      "Both partners gain 0.5 HP each round. They live, die, and win together. If several pairs qualify for victory, play continues until only one qualifies."
    ],
    [
      "每回合+0.5血，一方死亡另一方-2血。",
      "Both partners gain 0.5 HP per round. If one dies, the other loses 2 HP."
    ],
    [
      "古菌覆盖地球遮挡阳光，所有植物血量 -1",
      "Archaea block sunlight. All plants lose 1 HP."
    ],
    [
      "无耐热 -1；耐寒 -1.5；耐热免疫",
      "Heat-Tol.: immune. Cold-Tol.: −1.5 HP. Neither: −1 HP."
    ],
    [
      "不喜湿 -1；喜干 -1.5；喜湿免疫（裸子植物免疫）",
      "Wet-Adapt and gymnosperms: immune. Arid-Adapt: −1.5 HP. Neither: −1 HP."
    ],
    [
      "气候干旱化、雨林碎片化：喜干免疫；无喜干/喜湿 -1；喜湿 -1.5",
      "Drought fragments the rainforest. Arid-Adapt: immune. Wet-Adapt: −1.5 HP. Neither: −1 HP."
    ],
    [
      "不适应高氧 -1；适应低氧 -1.5；高氧免疫",
      "High-O₂: immune. Low-O₂: −1.5 HP. Neither: −1 HP."
    ],
    [
      "不适应低氧 -1；适应高氧 -1.5；低氧免疫",
      "Low-O₂: immune. High-O₂: −1.5 HP. Neither: −1 HP."
    ],
    [
      "所有植物与食草动物血量 -1",
      "All plants and herbivores lose 1 HP."
    ],
    [
      "拆散场上所有兼性/专性互利共生，允许再次结盟",
      "All mutualism pacts break. New pacts can form."
    ],
    [
      "所有无脊椎动物血量 +1",
      "All invertebrates gain 1 HP."
    ],
    [
      "所有植物血量 +1",
      "All plants gain 1 HP."
    ],
    [
      "大灭绝后机会主义物种快速填补空缺：r策略 +1.5；K策略不变；无此组属性 +0.5",
      "r-Strategy: +1.5 HP. K-Strategy: no change. Neither: +0.5 HP."
    ],
    [
      "稳定生态位深度分化：K策略 +1.5；r策略不变；无此组属性 +0.5",
      "K-Strategy: +1.5 HP. r-Strategy: no change. Neither: +0.5 HP."
    ],
    [
      "当前没有等待中的操作",
      "No action is waiting for a response."
    ],
    [
      "当前未轮到你操作",
      "It isn't your turn."
    ],
    [
      "操作已过期，请刷新",
      "This action expired. Refresh and try again."
    ],
    [
      "非法选项",
      "Invalid option."
    ],
    [
      "该操作当前不可用",
      "This action is unavailable."
    ],
    [
      "目标不合法",
      "Invalid target."
    ],
    [
      "未知交互类型",
      "Unknown interaction type."
    ],
    [
      "第 20 回合结束，发起残局结束投票。15 秒内未投票视为同意。",
      "Round 20 is over. Vote to end the match. No vote within 15 seconds counts as agreement."
    ],
    [
      "投票已过期，请等待对局更新",
      "Voting has closed. Wait for the match update."
    ],
    [
      "仅在线房间玩家可以投票",
      "Only players who are online can vote."
    ],
    [
      "非法投票选项",
      "Invalid vote."
    ],
    [
      "你的投票已提交",
      "Vote submitted."
    ],
    [
      "🩸 捕食宿主",
      "🩸 Feed on Host"
    ],
    [
      "捕食终宿主：自身+0.5、终宿主-0.5；捕食中间宿主：自身+0.5、中间宿主-1。每1回合不捕食或失败自身-1血。",
      "Feeding restores 0.5 HP. A definitive host loses 0.5 HP; an intermediate host loses 1. Miss a meal and lose 1 HP."
    ],
    [
      "🍖 捕食",
      "🍖 Predation"
    ],
    [
      "食肉捕食食草，食草捕食植物。捕食成功猎物-1、自身+1（两栖对无脊椎/哺乳对脊椎伤害+1）。连续2回合不捕食或失败自身-1血。",
      "Carnivores hunt herbivores, and herbivores feed on plants. On success: prey −1 HP, you +1 HP. Amphibians deal +1 to invertebrates, mammals +1 to vertebrates. Miss two rounds of feeding and lose 1 HP."
    ],
    [
      "食肉动物特有：放弃本回合捕食操作，指定一名食草动物潜行伏击（其他角色无法得知）。下回合对其捕食时造成3点伤害、自身血量+2，无视防御、绝地反击、鸟类飞行、环节动物闪避与软体动物贝壳（已制造好的贝壳会保留用于防御下一次伤害），仅受心理战反制。冷却1回合。",
      "Skip feeding and secretly mark a herbivore. Attack it next round for 3 damage and gain 2 HP. Ignores Defend, Last Stand, Flight, annelid dodge, and Shell. Shell stays intact. Psychological Warfare can cancel it. One-round cooldown."
    ],
    [
      "对累计造成你≥3点伤害的动物发动捕食（自身+1、目标-1），发动回合不能进行光合作用，冷却1回合。",
      "Feed on an animal that has dealt you at least 3 total damage. Target −1 HP, you +1 HP. Skips Photosynthesis this round. One-round cooldown."
    ],
    [
      "👑 宿主继任",
      "👑 Host Succession"
    ],
    [
      "终宿主灭绝后的下一回合，指定一名中间宿主成为新终宿主（占用1次主动操作，且本回合不能宿主转换）。",
      "On the round after your definitive host dies, promote an intermediate host. Costs one action and prevents Host Switch this round."
    ],
    [
      "🔄 宿主转换",
      "🔄 Host Switch"
    ],
    [
      "每3回合可更换一次终宿主，原终宿主自动变为中间宿主（占1次主动操作；无法选处于迁徙免疫的目标）。",
      "Every three rounds, switch definitive hosts. The old one becomes an intermediate host. Costs one action. Targets protected by Migrate are ineligible."
    ],
    [
      "仅限同阵营单方面发动，双方掷骰子比大小：平局各-1；非平局大者-0.5、小者-1.5（被子植物发动时对目标伤害翻倍）。",
      "Challenge a faction ally. Both roll. Tie: −1 HP each. Otherwise, high roll −0.5 HP, low roll −1.5 HP. An attacking angiosperm doubles damage to the target."
    ],
    [
      "🪲 育幼寄生",
      "🪲 Brood Parasitism"
    ],
    [
      "动物专属：指定另一动物，若你在下一回合未受任何伤害，2回合后生效（你+2血，目标-1血）。死亡则失效。",
      "Choose an animal. If you take no damage next round and survive until the effect resolves in two rounds, gain 2 HP and deal 1 HP damage."
    ],
    [
      "所有动物可用：发动后下一回合寄生虫无法捕食自己。",
      "Animals only. Prevents parasite predation next round."
    ],
    [
      "🧠 心理战",
      "🧠 Psychological Warfare"
    ],
    [
      "成功发动绝地反击后获得针对该食肉动物的心理战（对其他食肉动物无效）：从下一回合开始，可在自己回合指定该血量>2的食肉动物，使其在下回合不能捕食自己（食肉血量≤2时不可发动，冷却1回合）。",
      "Unlock against a carnivore after using Last Stand. Starting next round, you can stop that carnivore from feeding on you next round if it has more than 2 HP. One-round cooldown."
    ],
    [
      "🌱 根系扩张",
      "🌱 Root Expansion"
    ],
    [
      "连续2回合结束时血量≥3解锁：指定另一植物-1血、自身+1血，发动后冷却1回合。",
      "Unlock at 3 HP or more after two consecutive rounds. A target plant loses 1 HP and you gain 1 HP. One-round cooldown."
    ],
    [
      "🦠 寄生特化",
      "🦠 Parasitic Specialization"
    ],
    [
      "第3回合起且未做任何主动操作前发动：放弃植物变为寄生虫并指定1名植物为宿主，2回合后可选动物为新宿主。全场限1次，触发后生态繁荣永久失效。",
      "From Round 3, become a parasite before taking other active actions and choose a plant host. Animals become available two rounds later. Once per match. Ecological Prosperity becomes unavailable."
    ],
    [
      "🤝 兼性共生",
      "🤝 Facultative Mutualism"
    ],
    [
      "需对方同意：每回合双方各+0.5血；一方死亡另一方-2血；互攻即立刻破裂。植物共生期间失去光合作用与寄生特化，解除后恢复。",
      "Both must agree. Gain 0.5 HP each round. If one partner dies, the other loses 2 HP. An attack between partners breaks the pact. Plants suspend Photosynthesis and Parasitic Specialization while allied."
    ],
    [
      "🔗 专性共生",
      "🔗 Obligate Mutualism"
    ],
    [
      "需对方同意：每回合双方各+0.5血；不可互攻；同生共死；一方获胜或仅剩双方时共赢（≥2对同时达标须待仅剩唯一一对时结算）。植物共生期间失去光合作用与寄生特化，解除后恢复。",
      "Both must agree. Gain 0.5 HP each round. Partners cannot attack each other and live, die, and win together. If several pairs qualify, wait for one to remain. Plants suspend Photosynthesis and Parasitic Specialization while allied."
    ],
    [
      "结束当前玩家回合；拥有光合作用的植物若本回合未发动食肉者捕食，将自动+1血。",
      "End your turn. Plants with Photosynthesis gain 1 HP if they didn't use Carnivory this round."
    ],
    [
      "现在结束残局？",
      "End the match now?"
    ],
    [
      "第 20 回合已结束。所有在线玩家同意后，本局将结算为超时平局。15 秒内未投票视为同意。任何一票反对都会继续对局。",
      "Round 20 is over. If every online player agrees, the match ends in a draw. Abstaining for 15 seconds counts as agreement. Any vote against keeps the match going."
    ],
    [
      "同意结束",
      "End Match"
    ],
    [
      "继续对局",
      "Keep Playing"
    ],
    [
      "立即孵化 (+3 血)",
      "Hatch (+3 HP)"
    ],
    [
      "⚡ 场上真人玩家已全部灭绝，游戏进入加速模式（AI 操作间隔统一为 1 秒）！",
      "⚡ All human players went extinct. AI now takes one second per action."
    ],
    [
      "触发【竞争释放】",
      "Competitive Release"
    ],
    [
      "全灭平局",
      "Draw · All Species Extinct"
    ],
    [
      "🔗 场上存在 ≥2 对专性互利共生关系同时达到获胜条件，暂不进行专性共生胜利结算，须待场上仅剩唯一一对专性共生关系后方可结算。",
      "🔗 More than one Obligate Mutualism pair qualifies for victory. Play continues until only one qualifies."
    ],
    [
      "专性互利共生胜利",
      "Obligate Mutualism Victory"
    ],
    [
      "寄生虫专属胜利",
      "Parasite Victory"
    ],
    [
      "植物专属胜利（生态繁荣）",
      "Plant Victory (Ecological Prosperity)"
    ],
    [
      "通用胜利",
      "Last Species Standing"
    ],
    [
      "🛡️ 防御 (25%-1且对方失败/50%-2/25%-3)",
      "🛡️ Defend (25% −1 and block feeding / 50% −2 / 25% −3)"
    ],
    [
      "请选择你的被动响应（需先放弃防御才能发动绝地反击）：",
      "Choose a reaction. Decline Defend to use Last Stand."
    ],
    [
      "，含物种天赋+1",
      ", including +1 from talent"
    ],
    [
      "绝地反击自损",
      "Last Stand damage"
    ],
    [
      "☠️ 释放毒素 (受2伤习得)",
      "☠️ Release Toxin (Take 2 HP)"
    ],
    [
      "（被子植物伤害翻倍）",
      " (Angiosperm damage doubles)"
    ],
    [
      "种间竞争平局",
      "Competition Tied"
    ],
    [
      "种间竞争胜出",
      "Competition Won"
    ],
    [
      "种间竞争落败",
      "Competition Lost"
    ],
    [
      "请选择你的初始终宿主（任意物种）：",
      "Choose your first definitive host. Any species is eligible."
    ],
    [
      "残局结束，结算为超时平局。",
      "Time limit reached. The match is a draw."
    ],
    [
      "有玩家选择继续对局，残局继续。",
      "A player voted to keep going. The match continues."
    ],
    [
      "超时平局(达到60回合)",
      "Time Limit Draw (60 Rounds)"
    ],
    [
      "场上暂无该年代受惠物种",
      "No species receive a bonus this period."
    ],
    [
      "受感染目标血量 -1（被子植物双倍，蕨类植物免疫）",
      "Infected species lose 1 HP. Angiosperms take double damage. Ferns are immune."
    ],
    [
      "无存活受感染目标",
      "No surviving species were infected."
    ],
    [
      "环境结算完成，即将进入玩家行动阶段",
      "Environmental effects resolved. Player turns begin."
    ],
    [
      "【繁殖】生效",
      "Reproduction Resolved"
    ],
    [
      "【迁徙】摆脱寄生回血",
      "Migration blocks parasite feeding and restores HP."
    ],
    [
      "兼性共生每回合",
      "Facultative Mutualism Bonus"
    ],
    [
      "专性共生每回合",
      "Obligate Mutualism Bonus"
    ],
    [
      "苔藓竞争劣势",
      "Moss Competition Penalty"
    ],
    [
      "💨 你准备的【潜行伏击】因目标无法被捕食而失效（仅自己可见）。",
      "💨 Your Ambush was canceled because its target is unavailable (private)."
    ],
    [
      "本回合未成功捕食(饥饿)",
      "Starvation · Missed This Round"
    ],
    [
      "连续2回合未成功捕食(饥饿)",
      "Starvation · Missed Two Rounds"
    ],
    [
      "寒武纪大爆发",
      "Cambrian Explosion"
    ],
    [
      "志留纪多样性事件",
      "Silurian Biodiversity Event"
    ],
    [
      "早三叠世生物复苏(r策略)",
      "Triassic Recovery (r-Strategy)"
    ],
    [
      "早三叠世生物复苏",
      "Triassic Recovery"
    ],
    [
      "大奥陶纪生物辐射(K策略)",
      "Ordovician Radiation (K-Strategy)"
    ],
    [
      "大奥陶纪生物辐射",
      "Ordovician Radiation"
    ],
    [
      "🐣 繁殖 (下回合+2血)",
      "🐣 Reproduce (+2 HP Next Round)"
    ],
    [
      "放弃本回合其他操作（防御除外），直接结束回合；下回合开始时血量+2（2回合后方可再次执行）。",
      "End your turn and recover 2 HP next round. You can still Defend. Two-round cooldown."
    ],
    [
      "+3血",
      ", +3 HP"
    ],
    [
      "放弃本回合其他操作（防御除外），直接结束回合；未来3回合不能被指定为寄生虫新目标，若已被寄生则下回合免疫寄生虫捕食且血量+3（2回合后方可再次执行）。",
      "End your turn and avoid becoming a new parasite host for three rounds. If already a host, avoid parasite predation and gain 3 HP next round. Two-round cooldown."
    ],
    [
      "▶ 跳过，进入常规主动操作 (最多3次)",
      "▶ Skip to Actions"
    ],
    [
      "不执行繁殖或迁徙，进入本回合最多3次主动操作阶段。",
      "Skip Reproduce and Migrate. You can take up to three actions this turn."
    ],
    [
      "选择繁殖/迁徙将直接结束本回合，或跳过进入常规操作。",
      "Reproduce or Migrate to end your turn, or skip to your active actions."
    ],
    [
      "，下回合免寄生捕食且+3血",
      ", and blocks parasite predation and gains 3 HP next round"
    ],
    [
      "自动发动【光合作用】",
      "Photosynthesis triggered automatically."
    ],
    [
      "专性互利共生：每回合各+0.5血，不可互攻，同生共死，一方获胜另一方连带获胜（≥2对同时达标须待仅剩唯一一对时结算）。植物共生期间失去光合作用与寄生特化，解除后恢复。",
      "Obligate Mutualism. Both gain 0.5 HP each round, can't attack each other, and live, die, and win together. If multiple pairs qualify, wait until only one does. Plants suspend Photosynthesis and Parasitic Specialization until the pact ends."
    ],
    [
      "兼性互利共生：每回合各+0.5血，一方死亡另一方-2血，互攻即破裂。植物共生期间失去光合作用与寄生特化，解除后恢复。",
      "Facultative Mutualism. Both gain 0.5 HP each round. If one dies, the other loses 2 HP. Attacking a partner breaks the pact. Plants suspend Photosynthesis and Parasitic Specialization until the pact ends."
    ],
    [
      "请求体过大",
      "Request is too large."
    ],
    [
      "请求体必须为 JSON 对象",
      "Request body must be a JSON object."
    ],
    [
      "无效的 JSON 格式",
      "Invalid JSON."
    ],
    [
      "当前服务器房间数已达上限，请稍后再试",
      "All room slots are in use. Try again shortly."
    ],
    [
      "房间不存在或已过期",
      "This room doesn't exist or has expired."
    ],
    [
      "该房间游戏已开始，无法新加入（断线玩家请使用原浏览器重连）",
      "The match has started. To reconnect, return in the browser you used to join."
    ],
    [
      "房间已满（最多 9 位玩家）",
      "The room is full (9 players)."
    ],
    [
      "房间不存在",
      "Room not found."
    ],
    [
      "仅房间内真人玩家可发言",
      "Only human players in this room can chat."
    ],
    [
      "发言过于频繁，请稍后再试",
      "You're sending messages too quickly. Try again in a moment."
    ],
    [
      "消息内容不能为空",
      "Type a message first."
    ],
    [
      "私聊目标不是房间内的真人玩家",
      "That player isn't available for private chat."
    ],
    [
      "不能给自己发送私聊",
      "Choose another player for private chat."
    ],
    [
      "只有房主可以开始游戏",
      "Only the host can start the match."
    ],
    [
      "游戏正在进行中",
      "The match is already in progress."
    ],
    [
      "对局不存在",
      "Match not found."
    ],
    [
      "仅房主可操作托管",
      "Only the host can assign AI takeover."
    ],
    [
      "房间或身份无效",
      "Invalid room or player credentials."
    ],
    [
      "服务器内部错误",
      "An internal server error occurred."
    ],
    [
      "房间: ------",
      "Room: ------"
    ],
    [
      "第 1 回合",
      "Round 1"
    ],
    [
      "等待同步",
      "Waiting to Sync"
    ],
    [
      "收起日志/聊天",
      "Hide Log / Chat"
    ],
    [
      "Switch Language / 切换语言",
      "Switch Language"
    ],
    [
      "检测到之前的联机房间",
      "Previous online room found"
    ],
    [
      "房间 ------ · 点击可尝试恢复席位",
      "Room ------ · Try to reclaim your seat"
    ],
    [
      "恢复对局",
      "Reconnect"
    ],
    [
      "忽略",
      "Dismiss"
    ],
    [
      "单机演化剧情 · 1–9 人联机桌游",
      "History of Life · 1–9 Player Strategy"
    ],
    [
      "从寒武纪到第四纪 · 从早期脊椎动物到人类始祖",
      "Cambrian to Quaternary · From Early Chordates to Human Ancestors"
    ],
    [
      "剧情章节",
      "Story Chapters"
    ],
    [
      "打开演化日志",
      "Open Evo Ledger"
    ],
    [
      "按地质年代排列的剧情章节",
      "Chapters by Geological Period"
    ],
    [
      "经典 9 人局（单人 / 联机）",
      "Classic 9-Player (Solo / Online)"
    ],
    [
      "探险者昵称",
      "Explorer Nickname"
    ],
    [
      "创建新岛屿",
      "Create an Island"
    ],
    [
      "生成 6 位房间号和邀请链接，1 人也可直接开局对战 8 AI。",
      "Get a six-character room code and invite link. You can also play solo against eight AI."
    ],
    [
      "AI 行动节奏",
      "AI Pace"
    ],
    [
      "紧凑 (1.2秒/步)",
      "Fast (1.2 s/action)"
    ],
    [
      "标准 (1.4秒/步)",
      "Standard (1.4 s/action)"
    ],
    [
      "从容 (1.8秒/步)",
      "Relaxed (1.8 s/action)"
    ],
    [
      "慢速 (2.4秒/步)",
      "Slow (2.4 s/action)"
    ],
    [
      "创建房间",
      "Create Room"
    ],
    [
      "输入房间号加入",
      "Join with a Room Code"
    ],
    [
      "向房主要取 6 位房间号，或直接打开好友发来的邀请链接。",
      "Ask the host for the six-character room code, or open their invite link."
    ],
    [
      "输入房间号（如 A7K3P9）",
      "Room code (e.g. A7K3P9)"
    ],
    [
      "INTERACTIVE FIELD GUIDE · 新手与进阶教学",
      "INTERACTIVE FIELD GUIDE"
    ],
    [
      "基础篇快速上手操控、胜利、核心技能、天赋与属性；进阶篇演练习得防线、共生与残局研判",
      "Learn the controls, win conditions, core skills, talents, and traits. Then practice defenses, mutualism, and endgame tactics."
    ],
    [
      "基础篇：",
      "Basics"
    ],
    [
      "一 · 操控与胜利",
      "1 · Controls & Victory"
    ],
    [
      "二 · 核心技能",
      "2 · Core Skills"
    ],
    [
      "三 · 天赋与属性",
      "3 · Talents & Traits"
    ],
    [
      "四 · 年代与灾变",
      "4 · Eras & Disasters"
    ],
    [
      "进阶篇：",
      "Advanced"
    ],
    [
      "一 · 习得与蜕变",
      "1 · Adaptations"
    ],
    [
      "二 · 共生与似然",
      "2 · Mutualism & Competition"
    ],
    [
      "三 · 残局研判",
      "3 · Endgame Tactics"
    ],
    [
      "北岸 · 寄生虫 ×1",
      "North · 1 Parasite"
    ],
    [
      "第1顺位行动",
      "Acts 1st"
    ],
    [
      "东崖 · 食肉动物 ×2",
      "East · 2 Carnivores"
    ],
    [
      "第2顺位行动",
      "Act 2nd"
    ],
    [
      "西谷 · 食草动物 ×3",
      "West · 3 Herbivores"
    ],
    [
      "第3顺位行动",
      "Act 3rd"
    ],
    [
      "南林 · 植物 ×3",
      "South · 3 Plants"
    ],
    [
      "第4顺位行动",
      "Act 4th"
    ],
    [
      "岛屿房间号（分享给好友跨设备加入）",
      "Room Code · Share with Friends"
    ],
    [
      "已加入 1 / 9 位真人",
      "1 / 9 Human Players Joined"
    ],
    [
      "剩余 8 个席位将由 AI 补位",
      "8 seats will be filled by AI."
    ],
    [
      "登岛开始演化（空位自动由 AI 补齐）",
      "Start Match"
    ],
    [
      "等待房主点击「登岛开始演化」...",
      "Waiting for the host to start…"
    ],
    [
      "房间聊天（仅限真人）",
      "Room Chat"
    ],
    [
      "公屏 / 私聊",
      "Public / Private"
    ],
    [
      "输入消息...",
      "Type a message…"
    ],
    [
      "发送",
      "Send"
    ],
    [
      "板块一：阵营组成与四种胜利结算",
      "1 · Factions and Four Ways to Win"
    ],
    [
      "基一",
      "B1"
    ],
    [
      "基二",
      "B2"
    ],
    [
      "基三",
      "B3"
    ],
    [
      "基四",
      "B4"
    ],
    [
      "进一",
      "A1"
    ],
    [
      "进二",
      "A2"
    ],
    [
      "进三",
      "A3"
    ],
    [
      "退出",
      "Exit"
    ],
    [
      "请点击岛屿上高亮的物种卡牌选择目标",
      "Tap a highlighted species card on the island"
    ],
    [
      "种间竞争 · 骰子对决",
      "Interspecific Competition · Dice Duel"
    ],
    [
      "玩家A",
      "Player A"
    ],
    [
      "玩家B",
      "Player B"
    ],
    [
      "玩家全灭，游戏加速",
      "Human Players Extinct · Speeding Up"
    ],
    [
      "AI 操作间隔已统一调整为 1 秒",
      "AI now plays at 1 second per action."
    ],
    [
      "北岸暗礁 · 寄生虫区（第1顺位）",
      "North · Parasites (1st)"
    ],
    [
      "西岸河谷 · 食草动物区（第3顺位）",
      "West · Herbivores (3rd)"
    ],
    [
      "无瘟疫",
      "No Plague"
    ],
    [
      "生态繁荣：0/3",
      "Prosperity: 0/3"
    ],
    [
      "东岸岩崖 · 食肉动物区（第2顺位）",
      "East · Carnivores (2nd)"
    ],
    [
      "南岸密林 · 植物区（第4顺位）",
      "South · Plants (4th)"
    ],
    [
      "玩家聊天",
      "Player Chat"
    ],
    [
      "仅限真人玩家交流（AI 不会发言或回复）",
      "Chat with other human players. AI players stay silent."
    ],
    [
      "发公屏或选择好友私聊...",
      "Message the room or a friend…"
    ],
    [
      "游戏结束",
      "Match Over"
    ],
    [
      "获胜者揭晓",
      "Winners"
    ],
    [
      "座位/玩家",
      "Seat / Player"
    ],
    [
      "物种与阵营",
      "Species & Faction"
    ],
    [
      "最终血量",
      "Final HP"
    ],
    [
      "状态",
      "Status"
    ],
    [
      "再来一局（房主）",
      "Play Again (Host)"
    ],
    [
      "演化收藏阁",
      "Evolution Collection"
    ],
    [
      "按剧集查阅试错记录与继承的进化特征。",
      "Review attempts and inherited traits by chapter."
    ],
    [
      "提示",
      "Notice"
    ],
    [
      "《竞生岛：生命编年史》完整规则速查",
      "Isle of Selection: Chronicle of Life · Field Guide"
    ],
    [
      "涵盖操作与预览手势、胜负优先级、4 组属性与 17 项地质事件、12 物种天赋及 24 项操作详解",
      "Covers controls and previews, victory priority, 4 trait pairs, 17 geological events, 12 species talents, and all 24 actions."
    ],
    [
      "胜负与基础",
      "Basics & Victory"
    ],
    [
      "属性与环境（17事件）",
      "Traits & Events"
    ],
    [
      "12 物种天赋",
      "12 Species Talents"
    ],
    [
      "24 项操作详解",
      "24 Actions"
    ],
    [
      "1. 操作手势与直接效果预览",
      "1. Controls and action previews"
    ],
    [
      "电脑端",
      "Desktop"
    ],
    [
      "：将鼠标悬停在技能按钮或可选目标卡牌上，会实时展示该操作的",
      " — Hover over a skill or target card to preview the"
    ],
    [
      "直接血量模拟",
      "immediate HP change"
    ],
    [
      "（例如目标从 1 血降至 0 血，但不提前播放灭绝或连带灭绝动画）；涉及骰子、闪避、毒素等随机判定时，统一以",
      "(for example, 1 → 0 HP without previewing extinction or linked-extinction animations); when dice, dodge, toxin, or other random checks apply, they are marked with"
    ],
    [
      "提示。再次点击已选中的操作按钮，或按",
      "marks uncertain effects such as dice rolls, dodges, or toxin rolls. Click the selected action again or press"
    ],
    [
      "键即可取消当前操作。",
      "to cancel."
    ],
    [
      "移动端",
      "Mobile"
    ],
    [
      "长按",
      "Touch and hold"
    ],
    [
      "技能按钮或目标卡牌可预览直接效果与说明；",
      "a skill or target card to preview its effect."
    ],
    [
      "短按",
      "Tap"
    ],
    [
      "确定执行；",
      "to confirm."
    ],
    [
      "再次短按已选按钮",
      "Tap the selected action again"
    ],
    [
      "（或在空白区域",
      "(or"
    ],
    [
      "两次短按",
      "double-tap empty space"
    ],
    [
      "）即可取消当前操作。",
      ") to cancel."
    ],
    [
      "2. 胜利条件（严格按以下优先级判定，达成任意一条即立刻结束游戏）",
      "2. Win conditions in priority order"
    ],
    [
      "：结成专性互利共生的双方同生共死。当场上仅剩这一对存活，或其中任意一方满足自身阵营胜利条件时，双方共同获胜。注意：若场上同时存在 2 对及以上专性共生且都满足条件，胜利会暂时阻塞，直到仅剩唯一一对达标时才结算。",
      " — Partners live and die together. They win if they are the only survivors or if either meets its faction's win condition. If several pairs qualify at once, play continues until only one qualifies."
    ],
    [
      "：当场上仅剩 1 名食肉动物存活（且无寄生虫、无食草动物存活，可存在任意数量存活植物）时，该食肉动物与场上所有存活植物共同获胜。",
      " — If just one carnivore remains and all parasites and herbivores are gone, that carnivore and all surviving plants win."
    ],
    [
      "：当场上仅剩 1 名寄生虫及其终宿主存活，且所有中间宿主均已灭绝时，该寄生虫直接获胜（若场上同时存在 2 名寄生虫则不触发）。",
      " — If one parasite and its definitive host are the only survivors and all intermediate hosts are gone, the parasite wins. This condition requires exactly one parasite."
    ],
    [
      "：当连续 3 个回合结束时，开局全部 3 株植物均存活且各自血量都 ≥ 3，所有植物集体获胜。只要有任意 1 株植物灭绝，或任意植物发动【寄生特化】，生态繁荣胜利即永久失效。",
      " — All three original plants win if each ends three consecutive rounds at 3 HP or more. This victory becomes unavailable if any plant dies or becomes a parasite."
    ],
    [
      "：消灭场上其他所有物种，最后唯一存活者获胜。",
      " — The last species standing wins."
    ],
    [
      "3. 生态崩溃（食物链断裂导致的连带灭绝）",
      "3. Ecological collapse (extinctions caused by a broken food web)"
    ],
    [
      "食肉动物生态崩溃",
      "Carnivore Collapse"
    ],
    [
      "：若场上所有食草动物均已灭绝，从灭绝回合起算，第 3 个回合后的回合最开始，所有仍存活的食肉动物将全体出局。",
      " — If all herbivores go extinct in Round N, all remaining carnivores go extinct at the start of Round N + 3."
    ],
    [
      "食草动物生态崩溃",
      "Herbivore Collapse"
    ],
    [
      "：若场上所有植物均已灭绝，从灭绝回合起算，第 3 个回合后的回合最开始，所有仍存活的食草动物将全体出局。",
      " — If all plants go extinct in Round N, all remaining herbivores go extinct at the start of Round N + 3."
    ],
    [
      "寄生虫宿主崩溃",
      "Parasite Collapse"
    ],
    [
      "：若寄生虫的全部宿主（终宿主与全部中间宿主）均已灭绝，该寄生虫立刻出局。",
      " — If its definitive and all intermediate hosts go extinct, the parasite is eliminated immediately."
    ],
    [
      "4. 生命值、信息可见性与行动顺位",
      "4. HP, visibility, and turn order"
    ],
    [
      "生命值规则",
      "HP"
    ],
    [
      "：全部 9 名角色初始血量均为",
      " — All nine players start at"
    ],
    [
      "，血量上限为",
      ", with a maximum of"
    ],
    [
      "。血量 ≤ 0 时立即死亡，未生效的持续效果随之失效，并优先结算死亡引发的连锁效果（如专性共生同死、竞争释放等）。",
      ". At 0 HP or less, a species goes extinct. Its pending effects expire. Resolve extinction effects such as Obligate Mutualism and Competitive Release first."
    ],
    [
      "信息可见性",
      "Visibility"
    ],
    [
      "：所有角色的血量、物种、所属阵营（寄生虫/食肉/食草/植物）与常规操作对全场公开；开局随机分配的 2 项基础属性，以及食肉动物准备的【潜行伏击】目标，仅自己可见。",
      " — HP, species, faction, and ordinary actions are public. Starting traits and the target of a prepared Ambush are private."
    ],
    [
      "行动顺位与次数",
      "Turn order and actions"
    ],
    [
      "：每回合环境演化结束后，严格按",
      " — After the environment changes, the turn order is"
    ],
    [
      "① 寄生虫 → ② 食肉动物 → ③ 食草动物 → ④ 植物",
      "① Parasites → ② Carnivores → ③ Herbivores → ④ Plants"
    ],
    [
      "的顺序行动，每人每回合最多可执行",
      ". Each player gets up to"
    ],
    [
      "3 次",
      "three"
    ],
    [
      "主动操作。",
      "active actions per round."
    ],
    [
      "1. 开局随机属性（4 组互斥属性对 · 全员随机获得 2 项）",
      "1. Starting traits (two drawn at random from four opposing pairs)"
    ],
    [
      "开局时，",
      "At the start,"
    ],
    [
      "所有角色",
      "each species"
    ],
    [
      "都会从以下 4 组互斥属性对中随机抽选 2 组、每组各获得 1 项属性。基础属性开局仅自己可见，灭绝或游戏结束时公开。",
      "draws one trait from each of two different pairs below. Traits stay hidden until extinction or match end."
    ],
    [
      "耐热 vs 耐寒",
      "Heat-Tol. vs. Cold-Tol."
    ],
    [
      "温度适应",
      "Temperature Tolerance"
    ],
    [
      "决定在【休伦冰河期】与【古新世始新世极热事件】中是完全免疫，还是承受加重的 -1.5 血伤害。",
      "Determines resistance or vulnerability to the Huronian Ice Age and Paleocene–Eocene Thermal Maximum."
    ],
    [
      "喜湿 vs 喜干",
      "Wet-Adapt vs. Arid-Adapt"
    ],
    [
      "水分适应",
      "Moisture Adaptation"
    ],
    [
      "决定在【卡尼期洪积事件】（暴雨洪涝）与【石炭纪雨林崩溃事件】（干旱化）中的免疫或加重伤害。",
      "Determines resistance or vulnerability to the Carnian Pluvial and Carboniferous Rainforest Collapse."
    ],
    [
      "适应高氧 vs 适应低氧",
      "High-O₂ vs. Low-O₂"
    ],
    [
      "大气溶氧",
      "Oxygen Adaptation"
    ],
    [
      "决定在【大氧化事件】与【泥盆纪海洋富营养化事件】中的免疫或加重伤害。",
      "Determines resistance or vulnerability to Great Oxidation and Devonian Anoxia."
    ],
    [
      "r策略 vs K策略",
      "r-Strategy vs. K-Strategy"
    ],
    [
      "生活史策略",
      "Life-History Strategy"
    ],
    [
      "r策略代表高繁殖机会主义，在【早三叠世生物复苏事件】中 +1.5 血；K策略代表稳定生态强竞争，在【大奥陶纪生物辐射事件】中 +1.5 血。",
      "r-Strategy represents high-reproduction opportunism (+1.5 HP in Triassic Recovery); K-Strategy represents strong competition in stable ecosystems (+1.5 HP in Ordovician Radiation)."
    ],
    [
      "2. 九大地质年代（每回合随机刷新 1 个，受惠物种自动 +1 血）",
      "2. Nine geological periods (one each round; favored species gain 1 HP)"
    ],
    [
      "：节肢动物 +1",
      " — Arthropod +1"
    ],
    [
      "：软体动物 +1",
      " — Mollusk +1"
    ],
    [
      "：蕨类植物、环节动物 +1",
      " — Fern, Annelid +1"
    ],
    [
      "：蕨类植物、两栖类 +1",
      " — Fern, Amphibian +1"
    ],
    [
      "：蕨类植物 +1",
      " — Fern +1"
    ],
    [
      "：裸子植物、爬行类 +1",
      " — Gymnosperm, Reptile +1"
    ],
    [
      "：裸子植物 +1",
      " — Gymnosperm +1"
    ],
    [
      "：鸟类 +1",
      " — Bird +1"
    ],
    [
      "：哺乳类 +1",
      " — Mammal +1"
    ],
    [
      "3. 十七项地质事件与每 3 回合随机瘟疫",
      "3. Seventeen geological events and a random plague every three rounds"
    ],
    [
      "每回合随机触发 1 项地质事件（节肢动物免疫全部地质伤害；苔藓免疫除西伯利亚火山外的全部地质伤害）。此外，每逢第 3、6、9… 回合还会爆发一次随机瘟疫（随机命中植物 / 无脊椎 / 脊椎 / 寄生虫之一，目标群体 -1 血，被子植物双倍，蕨类植物免疫）。",
      "One geological event occurs each round. Arthropods are immune to geological damage. Moss is immune except during the Siberian Traps. Rounds 3, 6, 9, and so on also bring a plague that hits plants, invertebrates, vertebrates, or parasites for 1 HP. Angiosperms take double damage. Ferns are immune."
    ],
    [
      "增益",
      "Bonus"
    ],
    [
      "大灭绝后快速复苏：拥有「r策略」+1.5 血；拥有「K策略」血量不变；不具备该组属性的角色 +0.5 血。",
      "Fast recovery after mass extinction. r-Strategy: +1.5 HP. K-Strategy: no change. Neither: +0.5 HP."
    ],
    [
      "生态位精细分化：拥有「K策略」+1.5 血；拥有「r策略」血量不变；不具备该组属性的角色 +0.5 血。",
      "More specialized niches. K-Strategy: +1.5 HP. r-Strategy: no change. Neither: +0.5 HP."
    ],
    [
      "灾害",
      "Disaster"
    ],
    [
      "气候干旱化、沼泽萎缩：拥有「喜干」不扣血；不具备喜干/喜湿 -1 血；拥有「喜湿」-1.5 血。",
      "Drought shrinks the swamps. Arid-Adapt: immune. Wet-Adapt: −1.5 HP. Neither: −1 HP."
    ],
    [
      "持续百万年的暴雨：拥有「喜湿」或裸子植物不扣血；无相关属性 -1 血；拥有「喜干」-1.5 血。",
      "Prolonged rains. Wet-Adapt and gymnosperms: immune. Arid-Adapt: −1.5 HP. Neither trait: −1 HP."
    ],
    [
      "全球冰封降温：拥有「耐寒」或裸子植物不扣血；无相关属性 -1 血；拥有「耐热」-1.5 血。",
      "Global cooling. Cold-Tol. and gymnosperms: immune. Heat-Tol.: −1.5 HP. Neither trait: −1 HP."
    ],
    [
      "全球剧烈升温：拥有「耐热」不扣血；无相关属性 -1 血；拥有「耐寒」-1.5 血。",
      "Extreme warming. Heat-Tol.: immune. Cold-Tol.: −1.5 HP. Neither: −1 HP."
    ],
    [
      "大气含氧量剧增：拥有「适应高氧」不扣血；无相关属性 -1 血；拥有「适应低氧」-1.5 血。",
      "Atmospheric oxygen rises. High-O₂: immune. Low-O₂: −1.5 HP. Neither: −1 HP."
    ],
    [
      "水体严重缺氧：拥有「适应低氧」不扣血；无相关属性 -1 血；拥有「适应高氧」-1.5 血。",
      "Ocean oxygen falls. Low-O₂: immune. High-O₂: −1.5 HP. Neither: −1 HP."
    ],
    [
      "灾变",
      "Catastrophe"
    ],
    [
      "剧烈火山喷发与酸雨：所有食肉动物 -1 血；苔藓对二氧化硫极敏感，血量直接降至原有的 25%（向上取整）。",
      "Eruptions and acid rain deal 1 HP to all carnivores. Moss drops to 25% of its current HP, rounded up."
    ],
    [
      "嗜盐古菌遮挡阳光，光合作用受阻，所有植物血量 -1。",
      "Halophilic archaea block light and hinder photosynthesis. All plants lose 1 HP."
    ],
    [
      "撞击尘埃遮蔽阳光，所有植物与食草动物血量 -1。",
      "Impact dust blocks sunlight. All plants and herbivores lose 1 HP."
    ],
    [
      "除哺乳类外，场上所有其他生物血量 -1。",
      "All living species except mammals lose 1 HP."
    ],
    [
      "史上最惨烈大灭绝，场上所有存活生物血量 -1。",
      "The deadliest mass extinction. All living species lose 1 HP."
    ],
    [
      "特殊",
      "Special"
    ],
    [
      "板块漂移隔离种群：强制拆散场上所有兼性与专性互利共生关系，植物恢复光合作用，后续允许重新结盟。",
      "Continental drift breaks all Facultative and Obligate Mutualism. Plants resume photosynthesis. New alliances can form."
    ],
    [
      "演化黄金时代，场上所有存活生物血量 +2。",
      "Early life flourishes. All surviving species gain 2 HP."
    ],
    [
      "远古海洋繁荣，场上所有无脊椎动物血量 +1。",
      "Ancient seas flourish. All invertebrates gain 1 HP."
    ],
    [
      "陆生植物繁盛扩张，场上所有植物血量 +1。",
      "Land plants spread. All plants gain 1 HP."
    ],
    [
      "🦠 寄生虫",
      "🦠 Parasite"
    ],
    [
      "北岸 · 寄生阵营",
      "North · Parasite"
    ],
    [
      "开局选定 1 名终宿主。每 1 回合未成功捕食自身 -1 血；全部宿主均灭绝时立刻淘汰。每 3 回合可执行【宿主转换】，终宿主灭绝后下回合可执行【宿主继任】。",
      "Start with one definitive host. Lose 1 HP each round you fail to feed. Go extinct if all hosts are lost. Use Host Switch every three rounds. If your definitive host dies, use Host Succession next round."
    ],
    [
      "🪴 苔藓",
      "🪴 Moss"
    ],
    [
      "南林 · 植物",
      "South · Plant"
    ],
    [
      "完全免疫除【西伯利亚火山大爆发】外的一切地质事件伤害。但只要场上仍有其他存活植物，每回合开始因竞争劣势自动 -0.5 血；遭遇西伯利亚火山时血量骤降至原有的 25%（向上取整）。",
      "Immune to geological damage except the Siberian Traps. Lose 0.5 HP at the start of each round while another plant survives. During the Traps, HP drops to 25%, rounded up."
    ],
    [
      "🌿 蕨类植物",
      "🌿 Fern"
    ],
    [
      "在志留纪、泥盆纪、石炭纪均获得 +1 血年代红利；同时完全免疫【植物瘟疫】伤害。",
      "+1 HP in the Silurian, Devonian, or Carboniferous. Immune to Plant Plague."
    ],
    [
      "🌲 裸子植物",
      "🌲 Gymnosperm"
    ],
    [
      "在二叠纪、三叠纪获得 +1 血年代红利；同时完全免疫【休伦冰河期】与【卡尼期洪积事件】的伤害。",
      "+1 HP in the Permian or Triassic. Immune to Huronian Ice Age and Carnian Pluvial damage."
    ],
    [
      "🌸 被子植物",
      "🌸 Angiosperm"
    ],
    [
      "发动【种间竞争】时双方伤害翻倍；被捕食时有 25% 概率直接免伤；但遭遇【植物瘟疫】时承受双倍伤害（-2 血）。",
      "Interspecific Competition damage doubles for both sides. Has a 25% chance to take no predation damage. Takes double damage from Plant Plague."
    ],
    [
      "🐚 软体动物",
      "🐚 Mollusk"
    ],
    [
      "在奥陶纪获得 +1 血。若本回合未受到任何伤害，回合末自动制造 1 枚【贝壳】，在下回合免费抵御任意一次伤害（被潜行伏击时无法抵御，但已造好的贝壳会保留至下一次伤害）。",
      "+1 HP in the Ordovician. After an unharmed round, grow a Shell that blocks one hit next round. Ambush bypasses the Shell and leaves it intact."
    ],
    [
      "🪱 环节动物",
      "🪱 Annelid"
    ],
    [
      "在志留纪获得 +1 血；当被其他无脊椎动物捕食时，有 50% 概率直接闪避免伤（被潜行伏击时不触发）。",
      "+1 HP in the Silurian. A 50% chance to dodge invertebrate predation. Ambush bypasses this talent."
    ],
    [
      "🦀 节肢动物",
      "🦀 Arthropod"
    ],
    [
      "在寒武纪获得 +1 血；拥有外骨骼与极强适应力，完全免疫所有地质事件造成的伤害。",
      "+1 HP in the Cambrian. With a tough exoskeleton and extraordinary adaptability, arthropods are completely immune to all geological event damage."
    ],
    [
      "🐸 两栖类",
      "🐸 Amphibian"
    ],
    [
      "在泥盆纪获得 +1 血；捕食无脊椎动物时基础伤害额外 +1（造成 2 点伤害）。",
      "+1 HP in the Devonian. Deal 1 extra damage to invertebrates when feeding (2 total)."
    ],
    [
      "🦎 爬行类",
      "🦎 Reptile"
    ],
    [
      "在二叠纪获得 +1 血；开局留存一枚羊膜卵，当血量降至濒死（≤ 2）时可随时选择【孵化羊膜卵】立刻回复 +3 血（整局游戏限用 1 次）。",
      "+1 HP in the Permian. At 2 HP or less, Hatch Amniotic Egg to restore 3 HP. Once per match."
    ],
    [
      "🦅 鸟类",
      "🦅 Bird"
    ],
    [
      "在侏罗纪获得 +1 血；被捕食时有 50% 概率触发【飞行】完全免伤（被食肉动物潜行伏击时无法触发飞行）。",
      "+1 HP in the Jurassic. A 50% chance to evade predation with Flight. Ambush bypasses Flight."
    ],
    [
      "🐺 哺乳类",
      "🐺 Mammal"
    ],
    [
      "在白垩纪获得 +1 血；捕食脊椎动物时基础伤害额外 +1（造成 2 点伤害）。",
      "+1 HP in the Cretaceous. Deal 1 extra damage to vertebrates when feeding (2 total)."
    ],
    [
      "一、通用与生态核心操作",
      "I. Core Actions"
    ],
    [
      "1. 光合作用",
      "1. Photosynthesis"
    ],
    [
      "被动 · 植物",
      "Passive · Plants"
    ],
    [
      "植物回合结束时自动回复 +1 血。若当回合发动了【食肉者捕食】则当回合暂停；处于互利共生期间暂停，解除共生后恢复。",
      "Plants gain 1 HP at the end of their turn. Mutualism suspends Photosynthesis. Using Carnivory also suspends it for that round."
    ],
    [
      "2. 捕食",
      "2. Predation"
    ],
    [
      "主动 · 动物/寄生虫",
      "Active · Animals and Parasites"
    ],
    [
      "食肉捕食食草、食草捕食植物，成功时猎物 -1 血、自身 +1 血（两栖对无脊椎、哺乳对脊椎伤害 +1）；连续 2 回合未成功捕食则饥饿 -1 血。寄生虫捕食终宿主 +0.5/-0.5，捕食中间宿主 +0.5/-1，每 1 回合未成功捕食自身 -1 血。",
      "Carnivores hunt herbivores, and herbivores feed on plants. A successful attack costs prey 1 HP and heals the attacker by 1 HP. Amphibians deal 1 extra damage to invertebrates. Mammals deal 1 extra damage to vertebrates. Missing two rounds of feeding costs 1 HP. Parasites gain 0.5 HP per feed, deal 0.5 damage to a definitive host or 1 to an intermediate host, and lose 1 HP each round they fail to feed."
    ],
    [
      "4. 种间竞争",
      "4. Interspecific Competition"
    ],
    [
      "主动 · 同阵营",
      "Active · Same Faction"
    ],
    [
      "向同阵营角色发起 6 面骰对决：平局双方各 -1 血；非平局时点数大者 -0.5 血、小者 -1.5 血（被子植物参与时伤害翻倍）。",
      "Challenge a member of your faction. Both roll a six-sided die. A tie costs both 1 HP. Otherwise, the higher roll loses 0.5 HP and the lower roll loses 1.5 HP. An angiosperm doubles both losses."
    ],
    [
      "6. 竞争释放",
      "6. Competitive Release"
    ],
    [
      "被动 · 全局",
      "Passive · All Factions"
    ],
    [
      "当某一角色灭绝时，场上存活的同分类角色各 +1 血，曾与该灭绝角色发生过【种间竞争】的同分类角色改为 +2 血（群体灾害会先统一扣血再集中结算）。",
      "When a species goes extinct, each surviving faction ally gains 1 HP, or 2 if it competed with that species. Group disasters apply all damage before resolving Competitive Release."
    ],
    [
      "8. 兼性互利共生",
      "8. Facultative Mutualism"
    ],
    [
      "主动 · 需同意",
      "Active · Consent Required"
    ],
    [
      "双方同意后结盟：每回合开始时双方各 +0.5 血；若一方死亡，另一方承受 -2 血打击；双方任意互攻会立刻打破共生。植物共生期间暂停光合与寄生特化，解除后恢复。",
      "Both partners gain 0.5 HP at the start of each round. An attack between partners ends the pact. If one dies while allied, the other loses 2 HP. Plants suspend Photosynthesis and Parasitic Specialization until the pact ends."
    ],
    [
      "9. 专性互利共生",
      "9. Obligate Mutualism"
    ],
    [
      "双方同意后深度绑定：每回合开始各 +0.5 血，不可互攻且不可主动解除；双方同生共死，并共享胜利判定（仅剩双方或一方达胜即共赢；≥2 对同时达标时须待仅剩唯一一对）。植物共生期间暂停光合与寄生特化。",
      "Both partners gain 0.5 HP at the start of each round. They cannot attack each other or leave the pact. They live, die, and win together. If several pairs qualify for victory, play continues until only one qualifies. Allied plants suspend Photosynthesis and Parasitic Specialization."
    ],
    [
      "10. 似然竞争",
      "10. Apparent Competition"
    ],
    [
      "被动触发 · 植物/食草",
      "Reaction · Plants and Herbivores"
    ],
    [
      "当植物或食草动物被成功捕食且仍存活时，可指定 1 名当前血量 ≥ 自己的同阵营角色，使其血量 -1。",
      "After surviving successful predation, deal 1 HP damage to a member of your faction with at least as much HP as you."
    ],
    [
      "12. 繁殖",
      "12. Reproduce"
    ],
    [
      "开局抉择 · 非植物",
      "Opening Choice · Non-Plants"
    ],
    [
      "在回合最开始选择放弃本回合其他主动操作（被动防御不受影响），直接结束回合；下一回合开始时自身血量 +2。发动后需间隔 2 回合才能再次使用。",
      "Reproduce at the start of your turn to end it. Gain 2 HP next round if you're still alive. You can still defend. Wait two rounds before using it again."
    ],
    [
      "13. 迁徙",
      "13. Migrate"
    ],
    [
      "开局抉择 · 非寄生虫",
      "Opening Choice · Non-Parasites"
    ],
    [
      "在回合最开始选择放弃本回合其他主动操作并结束回合：未来 3 回合内不能被指定为寄生虫的新目标；若发动时已被寄生，则下回合免疫寄生虫捕食并回复 +3 血（间隔 2 回合可再用）。",
      "Migrate at the start of your turn to end it. You cannot be chosen as a new parasite host for three rounds. If already a host, gain 3 HP and block parasite predation next round. Two-round cooldown."
    ],
    [
      "二、动物专属与反制操作",
      "II. Animal Actions & Defenses"
    ],
    [
      "3. 防御",
      "3. Defend"
    ],
    [
      "被动 · 食草动物",
      "Reaction · Herbivores"
    ],
    [
      "被食肉动物常规捕食时可选择防御：25% 概率完全免伤且令对方捕食失败、50% 概率 -1 血、25% 概率 -2 血（面对两栖对无脊椎或哺乳对脊椎增伤时，三档分别变为 -1且对方失败 / -2 / -3）。",
      "When a carnivore uses normal Predation, Defend gives a 25% chance to take no damage and stop it feeding, a 50% chance to lose 1 HP, and a 25% chance to lose 2 HP. If a talent adds damage, the three outcomes cost 1, 2, and 3 HP instead. The first outcome still stops it feeding."
    ],
    [
      "5. 育幼寄生",
      "5. Brood Parasitism"
    ],
    [
      "主动 · 动物",
      "Active · Animals"
    ],
    [
      "对另一动物发动，若自身在下一回合全程未受到任何伤害，则在 2 回合后结算：自身 +2 血、目标 -1 血。",
      "Target another animal. If you take no damage throughout the next round, gain 2 HP and the target loses 1 HP at the start of the round after that."
    ],
    [
      "7. 孵化羊膜卵",
      "7. Hatch Amniotic Egg"
    ],
    [
      "被动 · 爬行类",
      "Reaction · Reptiles"
    ],
    [
      "爬行类血量降至 ≤ 2 的濒死状态时，可随时选择孵化羊膜卵回复 +3 血（不限自己回合），整局游戏限发动 1 次。",
      "At 2 HP or less, hatch your egg to recover 3 HP, even outside your turn. Once per match."
    ],
    [
      "11. 飞行",
      "11. Flight"
    ],
    [
      "被动 · 鸟类",
      "Passive · Birds"
    ],
    [
      "鸟类被捕食时自动触发判定，有 50% 概率飞离免伤（遭遇食肉动物【潜行伏击】时不触发）。",
      "Birds have a 50% chance to fly away unharmed during predation. Ambush bypasses Flight."
    ],
    [
      "18. 绝地反击",
      "18. Last Stand"
    ],
    [
      "被食肉动物捕食时，放弃防御方可选择发动：自身固定承受 -2 血，但彻底阻断捕食者回血，并永久解锁针对该食肉动物的【心理战】。",
      "Decline Defend to use Last Stand. Lose 2 HP, prevent the predator from healing, and unlock Psychological Warfare against it."
    ],
    [
      "19. 心理战",
      "19. Psychological Warfare"
    ],
    [
      "习得主动 · 食草动物",
      "Learned Active · Herbivores"
    ],
    [
      "成功对某食肉动物发动【绝地反击】后解锁（仅对该食肉动物有效）。从下一回合起，只要该食肉动物血量 > 2，即可指定其下回合无法捕食自己，并能破除其已准备好的【潜行伏击】（冷却 1 回合）。",
      "Unlock this against a carnivore by using Last Stand. Starting next round, if that carnivore is above 2 HP, you can stop it from feeding on you next round and cancel any prepared Ambush. One-round cooldown."
    ],
    [
      "21. 自我清洁",
      "21. Self-Grooming"
    ],
    [
      "消耗 1 次主动操作，使自己在下一回合完全免疫寄生虫的捕食。",
      "Spend one active action. Parasites can't feed on you next round."
    ],
    [
      "22. 免疫防御",
      "22. Immune Defense"
    ],
    [
      "习得被动 · 动物",
      "Learned Passive · Animals"
    ],
    [
      "被同一寄生虫累计造成 ≥ 2 点伤害后自动习得。后续每次被该寄生虫捕食结算后，均有 50% 概率将其彻底清除出体内。若该寄生虫仍存活，之后可以通过宿主转换再次指定该个体。",
      "Unlock after the same parasite deals at least 2 HP total damage. After each future feeding by that parasite, there is a 50% chance to clear it. A surviving parasite can target you again with Host Switch."
    ],
    [
      "24. 潜行伏击",
      "24. Ambush"
    ],
    [
      "主动 · 食肉动物",
      "Active · Carnivores"
    ],
    [
      "本回合放弃捕食，暗中锁定 1 名食草动物（其他玩家不可见）。下回合对其捕食时固定造成 3 点伤害、自身 +2 血，无视防御、绝地反击、鸟类飞行、环节闪避与软体贝壳（贝壳保留）。若被对方【心理战】禁捕则伏击失效，冷却 1 回合。",
      "Skip Predation and secretly mark a herbivore. Attack it next round for 3 damage and gain 2 HP. Ambush bypasses Defend, Last Stand, Flight, annelid dodge, and Shell. The Shell stays intact. Psychological Warfare can cancel Ambush. One-round cooldown."
    ],
    [
      "三、植物与寄生虫专属操作",
      "III. Plant & Parasite Actions"
    ],
    [
      "14. 根系扩张",
      "14. Root Expansion"
    ],
    [
      "习得主动 · 植物",
      "Learned Active · Plants"
    ],
    [
      "连续 2 回合结束时血量始终 ≥ 3 后解锁。可指定另一株植物使其 -1 血、自身 +1 血，每回合限 1 个目标，冷却 1 回合。",
      "Unlock by keeping at least 3 HP for two rounds. Target one plant, deal 1 damage, and gain 1 HP. One-round cooldown."
    ],
    [
      "15. 释放毒素",
      "15. Release Toxin"
    ],
    [
      "被动习得 · 植物",
      "Learned Reaction · Plants"
    ],
    [
      "被食草动物捕食时，可选择承受 2 点伤害来习得针对该物种的毒素。后续再被该物种捕食时：50% 概率自身 -0.5 且对方不变，50% 概率自身 -1 且对方 -0.5，且对方下次捕食不能再以自己为目标。同一食草动物累计触发该毒素 2 次后失效，植物可重新习得。",
      "When attacked, accept 2 damage to learn a toxin against the predator's species. Future attacks have a 50% chance to deal 0.5 HP without healing the attacker, or a 50% chance to cost you 1 HP and the attacker 0.5 HP. The attacker must pick another target next time. The toxin wears off after two hits on the same herbivore and can be learned again."
    ],
    [
      "16. 寄生特化",
      "16. Parasitic Specialization"
    ],
    [
      "主动 · 植物",
      "Active · Plants"
    ],
    [
      "第 3 回合起，植物在执行其他主动操作前可选择转变为寄生虫（全场仅限 1 次），立即选定 1 名宿主；发动后植物【生态繁荣】胜利永久失效（共生期间暂停，解除后恢复）。",
      "From Round 3, a plant can become a parasite before taking other active actions, then choose one host. Only one plant can do this per match. This permanently removes the Ecological Prosperity win condition. Mutualism suspends access to the skill."
    ],
    [
      "17. 食肉者",
      "17. Carnivory"
    ],
    [
      "被某一只动物累计造成 ≥ 3 点伤害后解锁。可主动反过来捕食该动物（目标 -1 血、自身 +1 血），发动当回合失去光合作用，冷却 1 回合。",
      "Unlock when a single animal deals at least 3 HP total damage to you. Feed on it to deal 1 damage and gain 1 HP. Suspends Photosynthesis that round. One-round cooldown."
    ],
    [
      "20. 天然驱虫剂",
      "20. Natural Repellent"
    ],
    [
      "习得被动 · 植物",
      "Learned Passive · Plants"
    ],
    [
      "被寄生虫捕食后有 25% 概率自动习得。后续每次被该寄生虫捕食时，植物自身仅 -0.5 血，寄生虫虽判定捕食成功但不加血，反而自身 -0.5 血。",
      "Each parasite attack has a 25% chance to teach you this defense. Subsequent attacks by that parasite deal 0.5 damage to you. The parasite feeds successfully but loses 0.5 HP."
    ],
    [
      "23. 宿主转换 / 宿主继任",
      "23. Host Switch / Host Succession"
    ],
    [
      "主动 · 寄生虫",
      "Active · Parasites"
    ],
    [
      "每间隔 3 回合，寄生虫可执行【宿主转换】更换终宿主，原终宿主自动转为中间宿主（被吸 -1 血）。当终宿主灭绝且仍有存活中间宿主时，下回合需执行【宿主继任】指定新的终宿主。",
      "Every three rounds, choose a new definitive host. The old one becomes an intermediate host and loses 1 HP when you feed on it. If the definitive host dies, promote an intermediate host next round using Host Succession."
    ],
    [
      "声音系统控制台 · 音效试听室",
      "Audio Studio"
    ],
    [
      "原创场景背景音乐 (BGM)",
      "Original Soundtrack (BGM)"
    ],
    [
      "音量",
      "Volume"
    ],
    [
      "技能与地质事件音效 (SFX)",
      "Skill & Event Sounds (SFX)"
    ],
    [
      "9首原创背景音乐",
      "Nine Original Music Tracks"
    ],
    [
      "七首原创背景音乐",
      "Seven Original Music Tracks"
    ],
    [
      "24 项核心技能独立音效",
      "24 Core Skill Sounds"
    ],
    [
      "17 项地质事件音效",
      "17 Geological Event Sounds"
    ],
    [
      "环境与局势音效",
      "Environment & Match Sounds"
    ],
    [
      "地质年代降临",
      "Geological Era Begins"
    ],
    [
      "随机瘟疫爆发",
      "Plague Outbreak"
    ],
    [
      "寄生捕食",
      "Parasite Predation"
    ],
    [
      "贝壳抵御",
      "Shell Block"
    ],
    [
      "物种灭绝",
      "Species Extinction"
    ],
    [
      "胜利凯旋",
      "Victory"
    ],
    [
      "操作提示",
      "Controls"
    ],
    [
      "电脑端悬停技能或目标卡牌可预览直接效果模拟（随机结果以「?」显示），再次点击已选按钮或按 Esc 可取消。",
      "Desktop: hover a skill or target card to preview direct effects (? marks random outcomes). Click again or press Esc to cancel."
    ],
    [
      "手机端：",
      "On Mobile:"
    ],
    [
      "预览结果与说明 ·",
      "to preview effects ·"
    ],
    [
      "确定执行 ·",
      "to confirm ·"
    ],
    [
      "再次短按已选按钮（或两次短按空白处）",
      "Tap the selected button again (or double-tap empty space)"
    ],
    [
      "取消操作。",
      "to cancel."
    ],
    [
      "5 秒后自动关闭",
      "Closes in 5 seconds"
    ],
    [
      "手机端显示提示",
      "Mobile Display Tip"
    ],
    [
      "建议先开启手机「自动旋转」并横握手机，再点击「全屏模式」隐藏浏览器工具栏，以获得顺畅滑动与完整的四边岛屿视野。",
      "Enable auto-rotate and hold your phone horizontally, then tap Fullscreen to hide browser bars for a full view of the island."
    ],
    [
      "暂不切换",
      "Keep Current View"
    ],
    [
      "进入全屏模式",
      "Enter Fullscreen"
    ],
    [
      "🔬 生物学背景",
      "🔬 Biology Background"
    ],
    [
      "植物专属胜利",
      "Plant Victory"
    ],
    [
      "✖ 拟舍弃 ·",
      "✖ To Discard ·"
    ],
    [
      "(真人)",
      "(Human)"
    ],
    [
      "陪练AI(爬行类)",
      "Practice AI (Reptile)"
    ],
    [
      "提示：寒武纪与奥陶纪剧本较为简单，可让您快速熟悉单机模式的玩法。在这两关里，进化特征将直接赋予您并展示效果，而无需您亲自选择。到了志留纪，趣味性和难度将明显提升。",
      "Tip: The Cambrian and Ordovician chapters are designed to be approachable so you can get comfortable with the single-player mode. In these first two chapters, evolutionary traits are granted directly to show how they work rather than requiring you to choose them. Starting in the Silurian, both the depth and the challenge ramp up noticeably."
    ],
    [
      "残局 1/4",
      "Endgame 1/4"
    ],
    [
      "残局 2/4",
      "Endgame 2/4"
    ],
    [
      "残局 3/4",
      "Endgame 3/4"
    ],
    [
      "残局 4/4",
      "Endgame 4/4"
    ],
    [
      "植物胜利",
      "Plant Victory"
    ],
    [
      "食草胜利",
      "Herbivore Victory"
    ],
    [
      "食肉胜利",
      "Carnivore Victory"
    ],
    [
      "寄生虫胜利",
      "Parasite Victory"
    ],
    [
      "实操演练",
      "Hands-On Drill"
    ],
    [
      "折叠日志与操作栏",
      "Collapsing the Log & Action Bar"
    ],
    [
      "实操 2/2：",
      "Drill 2/2: "
    ],
    [
      "实操：日志已收起，",
      "Drill: Log hidden — "
    ],
    [
      "植物技能",
      "Plant Skills"
    ],
    [
      "寄生虫技能",
      "Parasite Skills"
    ],
    [
      "食草动物技能",
      "Herbivore Skills"
    ],
    [
      "食肉动物技能",
      "Carnivore Skills"
    ],
    [
      "两栖与哺乳",
      "Amphibians & Mammals"
    ],
    [
      "爬行类羊膜卵",
      "Reptile Amniotic Egg"
    ],
    [
      "软体动物贝壳",
      "Mollusk Shell"
    ],
    [
      "被子植物与苔藓",
      "Angiosperms & Moss"
    ],
    [
      "属性与冰河期",
      "Traits & Ice Age"
    ],
    [
      "苔藓与西伯利亚火山",
      "Moss & Siberian Traps"
    ],
    [
      "随机瘟疫",
      "Random Plagues"
    ],
    [
      "释放毒素与食肉者",
      "Release Toxin & Carnivory"
    ],
    [
      "抗寄生防线与寄生特化",
      "Anti-Parasite Defense & Parasitic Specialization"
    ],
    [
      "互利共生结盟",
      "Mutualism Alliances"
    ],
    [
      "进阶三",
      "Advanced 3"
    ],
    [
      "第6回合：结盟与削弱同行",
      "Round 6: Form an Alliance & Weaken Rivals"
    ],
    [
      "第7回合：一石二鸟连锁清场",
      "Round 7: Chain Eliminations"
    ],
    [
      "第8回合：终局收割共赢",
      "Round 8: Endgame Sweep & Shared Victory"
    ],
    [
      "生态繁荣（植物专属胜利）",
      "Ecological Prosperity (Plant Victory)"
    ],
    [
      "通用胜利（最后存活者）",
      "Last Species Standing"
    ],
    [
      "专性互利共生共同胜利",
      "Obligate Mutualism Shared Victory"
    ],
    [
      "全部灭绝",
      "Total Extinction"
    ],
    [
      "界面提示",
      "UI Tip"
    ],
    [
      "进化特征已简化为图标",
      "Evolutionary Traits Now Appear as Icons"
    ],
    [
      "从志留纪开始，你携带的进化特征会越来越多。为保持角色卡片清晰整洁，卡面上的进化特征已统一简化为图标表示。你可以将鼠标悬停在任意图标上查看详情，也可以直接点开图标或顶栏特征按钮查阅完整说明。",
      "From the Silurian onward, your lineage carries more and more evolutionary traits. To keep species cards clean and readable, traits are now displayed as icons. Hover over any icon for a quick tooltip, or click an icon or the top-bar Traits button to view the full breakdown."
    ],
    [
      "第四关 · 泥盆纪大逃杀",
      "Ch. 4 · Devonian Royale"
    ],
    [
      "泥盆纪大逃杀",
      "Devonian Royale"
    ],
    [
      "剧烈动荡的时代",
      "An Age of Upheaval"
    ],
    [
      "在泥盆纪海洋中站稳脚跟",
      "Gain a foothold in the Devonian seas"
    ],
    [
      "泥盆纪寄生吸虫",
      "Devonian Fluke"
    ],
    [
      "淡水寄生甲壳类",
      "Freshwater Parasitic Crustacean"
    ],
    [
      "邓氏鱼",
      "Dunkleosteus"
    ],
    [
      "裂口鲨",
      "Cladoselache"
    ],
    [
      "河口棘鱼",
      "Estuarine Acanthodian"
    ],
    [
      "海纳鱼",
      "Hyneria"
    ],
    [
      "真掌鳍鱼",
      "Eusthenopteron"
    ],
    [
      "棱菊石",
      "Goniatite"
    ],
    [
      "沟鳞鱼",
      "Bothriolepis"
    ],
    [
      "镜眼三叶虫",
      "Phacopid Trilobite"
    ],
    [
      "古无齿蚌",
      "Archanodon Mussel"
    ],
    [
      "淡水叶肢介",
      "Clam Shrimp"
    ],
    [
      "肺马陆",
      "Pneumodesmus Millipede"
    ],
    [
      "泥盆纪原始蝎子",
      "Early Devonian Scorpion"
    ],
    [
      "海洋浮游微藻",
      "Marine Microalgae"
    ],
    [
      "海洋绿藻",
      "Marine Green Algae"
    ],
    [
      "淡水丝状绿藻",
      "Filamentous Green Algae"
    ],
    [
      "早期海岸蕨类",
      "Early Coastal Ferns"
    ],
    [
      "工蕨",
      "Zosterophyllum"
    ],
    [
      "古羊齿",
      "Archaeopteris"
    ],
    [
      "早期肉鳍鱼",
      "Early Lobe-Finned Fish"
    ],
    [
      "大型肉鳍鱼",
      "Giant Lobe-Finned Fish"
    ],
    [
      "早期软骨鱼",
      "Early Shark"
    ],
    [
      "棘鱼纲",
      "Acanthodii"
    ],
    [
      "扁形动物",
      "Flatworm"
    ],
    [
      "海洋微藻",
      "Marine Microalgae"
    ],
    [
      "前裸子植物",
      "Progymnosperm"
    ],
    [
      "高效肾脏",
      "Efficient Kidneys"
    ],
    [
      "承重四肢",
      "Weight-Bearing Limbs"
    ],
    [
      "登陆",
      "Landfall"
    ],
    [
      "脊椎",
      "True Spine"
    ],
    [
      "不在此海域",
      "Not in This Zone"
    ],
    [
      "已淘汰",
      "Eliminated"
    ],
    [
      "泥盆纪海洋寄生扁虫；初始锁定寄生棱菊石，每回合吸取宿主 0.5 血",
      "Marine parasitic flatworm; initially latched onto the Goniatite, draining 0.5 HP per round."
    ],
    [
      "游弋在暗流深处的神秘大型盾皮鱼，似乎并不急于展露全部实力",
      "A mysterious giant placoderm cruising the deeper currents, not yet showing its full power."
    ],
    [
      "泥盆纪海洋顶级霸主；可直接对你发动捕食与潜行伏击，若你主动对其发动种间竞争将直接转为不可防御的捕食",
      "Apex predator of the Devonian seas. Can directly predate or ambush you; initiating Competition against it triggers an undefendable Predation back at you."
    ],
    [
      "泥盆纪早期肉鳍鱼；继承志留纪硬骨鱼黄金蓝图，K策略食肉每 4 回合可繁殖一次",
      "Early lobe-finned fish inheriting the Silurian bony-fish blueprint. As a K-strategy carnivore, you may Reproduce once every 4 rounds."
    ],
    [
      "泥盆纪繁盛的盘卷头足类，在浅海礁盘间游弋觅食",
      "Coiled cephalopod thriving across Devonian reefs."
    ],
    [
      "身披扁平箱形骨甲的底栖小型盾皮鱼，常在海底泥沙中滤食藻类",
      "Small bottom-dwelling placoderm with flattened bony armor, grazing algae along the seabed."
    ],
    [
      "拥有发达复眼的泥盆纪底栖三叶虫，遇到危险时会迅速蜷曲成球",
      "Benthic Devonian trilobite with large compound eyes that rolls into a ball when threatened."
    ],
    [
      "泥盆纪海洋初级生产者，血量无穷大",
      "Primary producer of the Devonian seas; infinite HP."
    ],
    [
      "浅海广布大型绿藻，血量无穷大",
      "Widespread shallow-sea macroalgae; infinite HP."
    ],
    [
      "扎根在潮湿海岸边的早期陆生蕨类先锋，血量固定为 100",
      "Early terrestrial fern pioneering damp coastlines; fixed at 100 HP."
    ],
    [
      "泥盆纪近海原始鲨类；身手敏捷，在浅滩珊瑚礁间高频巡猎",
      "Agile early coastal shark patrolling shallow coral reefs."
    ],
    [
      "河口与淡水常见体表寄生者；每回合吸取终宿主 0.5 血，可用自我清洁防备",
      "Common estuarine and freshwater ectoparasite; drains 0.5 HP from its host each round (countered by Self-Clean)."
    ],
    [
      "栖息在咸淡水交界的中型掠食者，与你处于同级生态位",
      "Mid-sized brackish-water predator occupying the same ecological niche as you."
    ],
    [
      "泥盆纪最早的大型淡水双壳贝类，半埋于河口淤泥中滤食",
      "One of the earliest large freshwater mussels, half-buried in estuarine mud."
    ],
    [
      "广盐性底栖小型盾皮鱼，能够忍受浑浊的河口水体",
      "Euryhaline bottom-dwelling placoderm tolerant of murky estuarine waters."
    ],
    [
      "淡水浅水区常见的小型甲壳动物，繁殖迅速",
      "Small, fast-reproducing crustacean common in shallow freshwaters."
    ],
    [
      "河口浅水区常见的丝状绿藻，血量无穷大",
      "Filamentous green algae common in shallow estuaries; infinite HP."
    ],
    [
      "成片丛生于淡水河岸泥滩上的无叶维管植物，血量固定为 100",
      "Leafless early vascular plants blanketing freshwater mudflats; fixed at 100 HP."
    ],
    [
      "地球上最早的高大木本森林树种，深根扎入河岸岩石，血量固定为 100",
      "Earth's earliest tall woody forest trees, driving deep roots into riverbanks; fixed at 100 HP."
    ],
    [
      "泥盆纪淡水河道里的巨型肉鳍鱼霸主；它完全不认识你，也懒得和你进行任何互动，却会疯狂吞噬河道中本就虚弱的食草动物",
      "Colossal freshwater lobe-finned apex predator. It ignores you completely, yet relentlessly devours the weakened herbivores in the river."
    ],
    [
      "同样刚迁入这片河口避难的新来者，元气大伤，开场便是残血",
      "A battered newcomer fleeing the marine crisis, arriving already low on HP."
    ],
    [
      "刚刚从外部海域逃难而来的新成员，体力濒临耗尽",
      "A freshly arrived refugee from the open sea, nearly exhausted."
    ],
    [
      "新近涌入浅水区的残血种群，在减产的藻类间艰难维生",
      "A weakened population newly crowded into the shallows, scraping by on dwindling algae."
    ],
    [
      "比你更早踏上陆地的节肢动物先锋，如今在湿润泥岸上直面你的狩猎",
      "An arthropod pioneer that reached land before you, now exposed to your hunt along the wet mudflats."
    ],
    [
      "早在泥盆纪便已登岸的陆生节肢动物，行动迟缓而毫无防备",
      "An early terrestrial scorpion already roaming the Devonian shore, slow and unprepared for a vertebrate predator."
    ],
    [
      "被困在干涸浅泥潭中的傲慢巨兽；水里已无猎物，又爬不上陆地，只能在饥饿与你的种间竞争中走向终结",
      "An arrogant giant stranded in a shrinking mudhole. With no aquatic prey left and no way onto land, it faces starvation and your final challenge."
    ],
    [
      "继承自寒武纪的脊椎内骨骼基底，支撑躯干游动。",
      "Endoskeletal backbone inherited from the Cambrian, supporting trunk locomotion."
    ],
    [
      "继承自奥陶纪的水流震动感知系统，在水下敏锐捕捉暗流变化。",
      "Hydrodynamic vibration-sensing system inherited from the Ordovician."
    ],
    [
      "继承自志留纪的上下颌结构，赋予食肉捕猎能力。",
      "Upper and lower jaws inherited from the Silurian, enabling active predation."
    ],
    [
      "锐利的有颌类真齿，显著提升撕咬穿透力。",
      "Sharp true jaw teeth that greatly boost biting power."
    ],
    [
      "包裹神经轴突的脂质绝缘层，令神经信号高速跳跃传导。",
      "Lipid insulation around nerve axons for high-speed saltatory signal conduction."
    ],
    [
      "双侧立体嗅觉定位器官，精准锁定水下猎物气味。",
      "Paired nostrils enabling stereo olfactory tracking of underwater prey."
    ],
    [
      "头甲与肩带间的活动裂隙雏形，提升转向灵活性。",
      "Early mobile gap between skull and shoulder girdle for sharper turning."
    ],
    [
      "高度分化的胸腹偶鳍，提供水下急停与转向推力。",
      "Well-differentiated pectoral and pelvic fins for agile braking and maneuvering."
    ],
    [
      "内耳三维空间平衡系统，精确掌控身体姿态。",
      "Three-axis inner-ear balance system for precise body orientation."
    ],
    [
      "水下静水浮力调节囊，支撑潜行伏击时的静默悬停。",
      "Hydrostatic buoyancy organ enabling silent hovering before an ambush."
    ],
    [
      "大幅提升肾小球滤过率并反转鳃部离子泵，在低渗淡水中稳定排出多余水分、保住电解质。",
      "Boosts glomerular filtration and reverses gill ion pumps to expel excess water and retain salts in hypotonic freshwater."
    ],
    [
      "由【鱼鳔】血管化特化而来的空气呼吸囊，可探出水面吞咽空气，免疫水体缺氧伤害。",
      "Vascularized air-breathing sac evolved from the [Swim Bladder], letting you gulp air at the surface and ignore aquatic hypoxia."
    ],
    [
      "带内骨骼与指趾的强健肉鳍四肢与强化骨盆，可在浅水烂泥与湿润泥岸撑起体重前行。",
      "Sturdy endoskeletal limbs with digits and a reinforced pelvis, capable of supporting your weight across mudflats and shore."
    ],
    [
      "由【原始脊椎】骨化加固并紧密连接肋骨与骨盆演化而来，能够脱离水体浮力独立承载陆地重力。",
      "Evolved from the [Primitive Spine] into a fully ossified vertebral column braced by ribs and pelvis to bear gravity on land."
    ],
    [
      "正式告别水生演化阶段，整合渗透压调节、空气呼吸与承重四肢，开启陆生脊椎动物全新纪元。",
      "Marks the end of your aquatic era—uniting osmoregulation, air-breathing, and weight-bearing limbs to launch the age of land vertebrates."
    ],
    [
      "泥盆纪 · 3.82 亿年前 · 剧烈动荡的时代",
      "Devonian · 382 Ma · An Age of Upheaval"
    ],
    [
      "黄金蓝图在手，你驶入了鱼类时代",
      "With a Golden Blueprint, You Enter the Age of Fishes"
    ],
    [
      "跑赢志留纪的红皇后军备竞赛后，你带着轻盈精密的硬骨鱼蓝图步入了泥盆纪。这是地球海洋中脊椎动物的第一个黄金盛世，各类鱼群空前繁盛，食物网也远比志留纪更加庞大。\n\n如今的你是真掌鳍鱼，一支生机勃勃的早期肉鳍鱼。凭借继承自志留纪的潜行伏击与全套硬骨鱼构造，你正准备在这片广阔海域大展拳脚。",
      "Having outpaced the Silurian Red Queen arms race, you enter the Devonian armed with the sleek, agile blueprint of bony fishes. This is the first golden age of marine vertebrates—fish diversity explodes, and the food web is vastly larger than in the Silurian.\n\nYou are now Eusthenopteron, a thriving early lobe-finned fish. Carrying Ambush and a full suite of bony-fish adaptations from the Silurian, you are ready to make your mark on these expansive seas."
    ],
    [
      "本关法则 · 动态阶段抉择",
      "Chapter Rules · Dynamic Evolutionary Crossroads"
    ],
    [
      "没有预设的终点，只有接踵而至的十字路口",
      "No Fixed Destination—Only One Crossroad After Another"
    ],
    [
      "泥盆纪的生态动荡远超以往。本关将随着局势演进出现多次主动选择的时机，你的每一次抉择都会动态规划下一阶段的生存目标；未能在限定回合内完成目标或血量归零，都会导致支系中断。\n\n规则提醒：本关仍然沿用志留纪的 K 策略限制，每 4 个回合才能执行一次繁殖。现在，请先稳健捕食，在泥盆纪海洋中站稳脚跟吧。",
      "Devonian upheaval dwarfs anything that came before. As crises unfold, you will face repeated evolutionary crossroads—each choice dynamically reshapes your next survival objective. Failing an objective in time or dropping to 0 HP ends your lineage.\n\nRule reminder: The Silurian K-strategy restriction still applies—you can Reproduce only once every 4 rounds. For now, hunt steadily and secure your place in the Devonian sea."
    ],
    [
      "潜入泥盆纪海域",
      "Dive into the Devonian Sea"
    ],
    [
      "第 1 次抉择 · 生境迁徙",
      "Choice 1 · Habitat Migration"
    ],
    [
      "开阔海域已无容身之处，你决定迁往何方？",
      "The Open Sea Is No Longer Safe—Where Will You Go?"
    ],
    [
      "那头巨型重甲盾皮鱼的阴影如影随形，你躲得过初一也躲不过十五。继续留在原地与它硬耗，灭绝只是时间问题。趁它暂时转向的空隙，你必须立刻决定整支种群的迁徙方向：",
      "The shadow of that heavily armored giant placoderm stalks your every move—you may dodge it today, but not forever. Staying here to trade blows means certain extinction. While it momentarily turns away, you must commit your entire population to a new habitat:"
    ],
    [
      "A. 蔚蓝深海",
      "A. Deep Blue Ocean"
    ],
    [
      "光线昏暗、水压稳定，大型浅海霸主极少下潜的静谧深水避难所",
      "A dim, tranquil deep-water refuge where massive shallow-sea predators rarely descend."
    ],
    [
      "B. 近海浅滩",
      "B. Coastal Shallows"
    ],
    [
      "水流温暖、阳光充足，珊瑚礁与藻类最为繁茂的近岸浅水区",
      "Warm, sunlit coastal shallows teeming with coral reefs and lush algae."
    ],
    [
      "C. 淡水河口",
      "C. Freshwater Estuary"
    ],
    [
      "水体浑浊、地形浅窄的入海河口，海生巨兽难以涉足的边缘地带",
      "A murky, narrow river mouth too shallow and cramped for marine titans to enter."
    ],
    [
      "D. 海底热泉",
      "D. Hydrothermal Vents"
    ],
    [
      "最危险的地方就是最安全的地方！去海底火山热液喷口躲避追杀",
      "The most dangerous place is the safest! Hide from the predator around volcanic seabed vents."
    ],
    [
      "第 2 次抉择 · 淡水适应革新",
      "Choice 2 · Freshwater Adaptation"
    ],
    [
      "深入陌生环境，挑战接踵而至",
      "Deeper into Unfamiliar Waters, New Challenges Strike"
    ],
    [
      "你的族群获得了喘息的机会，并恢复了一定的元气。但随着族群继续向河道上游深入，一切都与你所熟悉的环境截然不同：河道里水流湍急且遍布枯木泥沙，游动与转向阻力骤增；温暖浅水中的溶解氧起伏不定，随时有窒息风险；全新的代谢节律加重了血液输送负荷；水体盐度的降低也让体液平衡面临考验。\n\n以下四套系统革新都对迁徙后的生存至关重要，但眼下只能立刻推进最紧迫的一项——一旦选错优先级，支系将立刻崩溃：",
      "Your lineage has caught its breath and regained some strength. Yet as you push farther upstream, everything differs from the ocean you knew: swift currents choked with silt and fallen timber sharply raise swimming drag; dissolved oxygen in the warm shallows fluctuates dangerously; a new metabolic rhythm strains blood delivery; and falling salinity threatens your internal fluid balance.\n\nAll four upgrades matter for life after migration, but you can only push one through right now—pick the wrong priority and your lineage collapses immediately:"
    ],
    [
      "A. 呼吸系统革新",
      "A. Respiratory Overhaul"
    ],
    [
      "改造鳃腔与前肠结构，应对淡水浅滩可能出现的水体溶解氧波动",
      "Remodel your gill chambers and foregut to handle dissolved-oxygen swings in shallow freshwaters."
    ],
    [
      "B. 运动系统革新",
      "B. Locomotor Overhaul"
    ],
    [
      "加粗偶鳍基底骨骼与肌肉附着面，克服泥沙淤积与湍急河道的游动阻力",
      "Thicken fin-base bones and muscle attachments to power through silt and swift river currents."
    ],
    [
      "C. 循环系统革新",
      "C. Circulatory Overhaul"
    ],
    [
      "增厚心肌并提高血管舒缩效率，应对陌生水域中剧烈变化的代谢输送负荷",
      "Strengthen heart muscle and vascular regulation to handle shifting metabolic transport loads."
    ],
    [
      "D. 泌尿系统革新",
      "D. Urinary Overhaul"
    ],
    [
      "大幅强化肾小球滤过能力、持续排出大量极稀尿液以排水保盐，并反转鳃部离子泵主动吸盐",
      "Supercharge glomerular filtration to excrete copious dilute urine while reversing gill ion pumps to actively absorb salts."
    ],
    [
      "第 3 次抉择 · 呼吸与氧气利用革新",
      "Choice 3 · Oxygen Uptake Overhaul"
    ],
    [
      "水体溶解氧趋近于零，你决定如何突破窒息危机？",
      "Dissolved Oxygen Drops Near Zero—How Do You Survive?"
    ],
    [
      "腐烂的枯枝落叶正在吞噬河口水体里最后一点溶解氧，你的每一次鳃呼吸都像在吞咽滚烫的浓烟。以下四项革新全部指向增强氧气获取与利用，但只有一项能让你在极度缺氧的绝境中活下来——选错将立刻窒息灭绝：",
      "Rotting leaf litter is devouring the last dissolved oxygen in the estuary; every gulp through your gills feels like breathing scalding smoke. All four adaptations aim to boost oxygen supply, but only one can save you in near-anoxic water—choose wrong and suffocate immediately:"
    ],
    [
      "A. 红细胞数量大幅扩增",
      "A. Massive Red Blood Cell Surge"
    ],
    [
      "成倍扩增血液中的红细胞密度，全面拉高单位体积血液的理论载氧上限",
      "Multiply red blood cell density to maximize the theoretical oxygen capacity of your blood."
    ],
    [
      "B. 血红蛋白高亲和力变异",
      "B. Ultra-High-Affinity Hemoglobin"
    ],
    [
      "大幅提高血红蛋白对氧分子的结合亲和力，从稀薄水体中榨取每一丝残存氧气",
      "Dramatically boost hemoglobin's oxygen affinity to extract every trace of oxygen from depleted water."
    ],
    [
      "C. 演化原始肺与内鼻孔",
      "C. Evolve Primitive Lungs & Internal Nostrils"
    ],
    [
      "将鱼鳔血管化特化为空气呼吸囊，把头探出水面直接吞咽空气中的氧气",
      "Vascularize your swim bladder into air-breathing lungs and break the surface to breathe atmospheric oxygen."
    ],
    [
      "D. 强化心脏与鳃部高频泵水",
      "D. Hyper-Drive Heart & Gill Pumping"
    ],
    [
      "大幅加快心率与鳃盖开合频率，让更多水流与血液在单位时间内流过呼吸表面",
      "Accelerate heart rate and gill-cover pumping to force far more water and blood across the gills."
    ],
    [
      "第 4 次抉择 · 寻找食物来源",
      "Choice 4 · Seeking a New Food Source"
    ],
    [
      "河道里只剩最后一点猎物，你决定把赌注押在哪条出路上？",
      "Only One Prey Remains in the River—Where Do You Bet Your Future?"
    ],
    [
      "海纳鱼几乎清扫光了河口里本就残血的新来食草动物，如今水里只剩下最后一只苟延残喘的猎物，河口藻类也严重减产。生态崩溃的阴影已悬在头顶，为了避免在食物链断裂中活活饿死，你必须立刻决定种群的新出路：",
      "Hyneria has nearly wiped out the weakened refugee herbivores, leaving only one struggling prey in the water as estuarine algae dwindle. With ecological collapse looming, you must pick a new survival path before starvation claims your lineage:"
    ],
    [
      "A. 降低代谢并钻泥结茧休眠",
      "A. Lower Metabolism & Estivate in a Mud Cocoon"
    ],
    [
      "既然河道食物枯竭，不如彻底降低耗能、分泌黏液裹身沉睡，硬熬到食草动物重新繁盛",
      "Shut down your metabolism, burrow into the mud in a mucus cocoon, and sleep until prey returns."
    ],
    [
      "B. 强化尾鳍与流线型躯干",
      "B. Boost Tail Fin & Streamlined Speed"
    ],
    [
      "把水下冲刺速度推向极限，抢在海纳鱼之前奔袭更远水域拦截残存的游动猎物",
      "Push burst swimming speed to the limit to outrace Hyneria across wider stretches of river."
    ],
    [
      "C. 强化厚重齿板与底栖滤食",
      "C. Heavy Crushing Plates & Bottom Foraging"
    ],
    [
      "不再与大型掠食者争抢活鱼，转而增重躯干贴底游动，啃食河床泥沙里的有机碎屑与硬壳",
      "Abandon the race for live prey; grow heavier and hug the riverbed to crush shells and eat detritus."
    ],
    [
      "D. 改造偶鳍为承重四肢并强化骨盆",
      "D. Remodel Paired Fins into Weight-Bearing Limbs"
    ],
    [
      "将柔软的灵活偶鳍改造成带内骨骼与指趾的支撑肢体，尝试向水际线与潮湿泥岸拓展觅食边界",
      "Transform your flexible paired fins into sturdy bony limbs with digits and probe the muddy shoreline for food."
    ],
    [
      "第 1 回合：先像在志留纪那样稳健捕食浅海食草动物，摸清这片泥盆纪海域的局势。",
      "Round 1: Hunt shallow-sea herbivores steadily just as in the Silurian, and size up these Devonian waters."
    ],
    [
      "遭遇海洋霸主 · 集团内捕食",
      "Apex Encounter · Intraguild Predation"
    ],
    [
      "在它眼里，你不是竞争对手，而是猎物",
      "To It, You Are Not a Rival—You Are Prey"
    ],
    [
      "巨大的黑影骤然压下！这头体长超过 6 米、身披厚重骨甲的泥盆纪巨兽名为邓氏鱼。它没有真正的牙齿，取而代之的是两对会自行研磨锋利的巨型骨质颌板，咬合力足以剪断一切硬壳。\n\n在它的眼里，你和最底层的食草动物没有什么本质区别，并且你的出肉率和营养价值似乎更高。邓氏鱼可以直接对你发动捕食与潜行伏击，但你无法对它发动捕食或潜行伏击；如果你贸然对它发动种间竞争，将直接转为邓氏鱼对你的一次不可防御捕食！",
      "A colossal shadow slams down from above! Over six meters long and sheathed in heavy bony armor, this Devonian titan is Dunkleosteus. Instead of true teeth, it wields self-sharpening bony jaw plates strong enough to shear through any shell.\n\nIn its eyes, you are no different from a bottom-tier herbivore—only meatier and more nutritious. Dunkleosteus can directly Predate and Ambush you, while you cannot Predate or Ambush it; challenging it to Competition immediately triggers an undefendable Predation strike against you!"
    ],
    [
      "强撑周旋，寻找退路",
      "Hold Out & Look for an Escape"
    ],
    [
      "你贸然向体型悬殊的邓氏鱼发起种间竞争，对方根本不屑角力，直接张开骨质颌板对你发动了不可防御的捕食！",
      "You recklessly challenged the colossal Dunkleosteus to Competition—it didn't bother contesting and snapped straight down with an undefendable Predation strike!"
    ],
    [
      "生境切换 · 蔚蓝深海",
      "Habitat Shift · Deep Blue Ocean"
    ],
    [
      "你潜入了昏暗静谧的深海",
      "You Descend into the Dim, Silent Depths"
    ],
    [
      "巨型盾皮鱼的轮廓逐渐消失在上方摇曳的光影里，四周一片寂静。暂时摆脱追杀的你松了一口气——但你并未察觉，上层海水正悄然泛起一层诡异的暗绿色浮沫。",
      "The giant placoderm's silhouette fades into the shimmering light above, leaving only silence. You breathe a sigh of relief—unaware that an eerie dark-green algal scum is spreading across the surface overhead."
    ],
    [
      "在深海继续求生",
      "Keep Surviving in the Deep"
    ],
    [
      "环境灾变 · 泥盆纪海洋富营养化事件",
      "Catastrophe · Devonian Marine Eutrophication"
    ],
    [
      "深海正在沦为毫无氧气的黑页岩死亡区！",
      "The Deep Sea Is Turning into an Anoxic Black-Shale Dead Zone!"
    ],
    [
      "陆地上日益茂盛的森林将海量营养盐冲入大海，引发海洋表层微藻疯狂水华。死亡藻类源源不断沉入深海腐烂，正一点点抽干深层水体的溶解氧。\n\n深海率先化作缺氧的黑页岩炼狱，你的生命正在窒息中不断流逝……",
      "Expanding forests on land wash vast loads of nutrients into the sea, triggering massive algal blooms. Dead algae rain down and rot on the seafloor, stripping the deep water of dissolved oxygen.\n\nThe abyss becomes a suffocating black-shale dead zone, draining your life away round by round..."
    ],
    [
      "挣扎求生",
      "Struggle On"
    ],
    [
      "生境切换 · 近海浅滩",
      "Habitat Shift · Coastal Shallows"
    ],
    [
      "你退守进了阳光充足的近海礁盘",
      "You Retreat to the Sunlit Coastal Reefs"
    ],
    [
      "这里珊瑚林立、光线明亮，巨型邓氏鱼的身影暂时不在眼前，取而代之的是一头身手敏捷的近海原始鲨类——裂口鲨。先抓紧时间在浅滩稳住脚跟吧。",
      "Bright sunlight filters through towering coral reefs. Dunkleosteus is nowhere in sight—in its place patrols an agile early shark, Cladoselache. Hurry and stabilize your foothold in the shallows."
    ],
    [
      "在近海浅滩求生",
      "Survive in the Shallows"
    ],
    [
      "环境灾变 · 浅海礁盘崩盘",
      "Catastrophe · Coastal Reef Collapse"
    ],
    [
      "海平面剧烈波动，浅滩藻类断崖式枯竭！",
      "Sea Levels Swing Wildly as Reef Algae Collapse!"
    ],
    [
      "泥盆纪的海洋剧变重创了近海礁盘生态，海水退涌与缺氧底层水让藻类与珊瑚大片白化枯竭，浅滩水体溶解氧持续下跌，你只能眼睁睁看着生机在缺氧中一点点被拖垮……",
      "Devonian ocean upheaval shatters the coastal reefs. Retreating tides and anoxic bottom waters bleach the corals and starve the algae, steadily draining oxygen from the shallows as your strength ebbs away..."
    ],
    [
      "咬牙硬撑",
      "Grit Your Teeth"
    ],
    [
      "生境切换 · 淡水河口",
      "Habitat Shift · Freshwater Estuary"
    ],
    [
      "你溯游闯入了浑浊的淡水河口",
      "You Push Upstream into the Murky Estuary"
    ],
    [
      "巨型海生盾皮鱼的庞大身躯被浅窄浑浊的河口地形拦在了外海。眼前是一片由淡水丝状绿藻、工蕨与岸上古羊齿森林构成的全新水系，竞争对手换成了同级体型的河口棘鱼。\n\n下一阶段目标已更新：趁着摆脱巨兽的喘息之机，抓紧捕食或繁殖将血量恢复至 5 点及以上，站稳脚跟！",
      "The narrow, murky estuary bars the colossal marine placoderm from following. Ahead stretches a brand-new river ecosystem of filamentous green algae, Zosterophyllum, and towering Archaeopteris forests along the banks, where your rival is a similarly sized Estuarine Acanthodian.\n\nNext objective: Use this reprieve to hunt or reproduce until you reach 5 HP or more and secure your foothold!"
    ],
    [
      "在淡水河口休整",
      "Recover in the Estuary"
    ],
    [
      "泌尿系统革新完成 · 获得【高效肾脏】",
      "Urinary Overhaul Complete · [Efficient Kidneys] Unlocked"
    ],
    [
      "你稳住了体液渗透压，真正扎根于淡水",
      "Osmotic Balance Stabilized—You Take Root in Freshwater"
    ],
    [
      "你大幅强化了肾小球滤过与排水保盐机能，同时反转鳃部离子泵主动吸盐，成功化解了淡水低渗休克！进化特征【高效肾脏】已载入你的身体构型。下一阶段目标已更新：在淡水河口继续稳住生态位，留意河口之外的动向。",
      "By supercharging glomerular filtration to expel excess water and reversing gill ion pumps to retain salts, you overcome hypotonic freshwater shock! [Efficient Kidneys] has been added to your body plan. Next objective: Hold your niche in the estuary and watch for signs from the sea."
    ],
    [
      "动物生理学科普 · 三类鱼的肾脏差异",
      "Animal Physiology · How Three Fish Groups Solve Osmoregulation"
    ],
    [
      "海水硬骨鱼体液浓度低于海水、时刻面临失水，因此肾小球高度退化、只排极少量浓尿，靠不停喝海水并用鳃排盐维生。\n\n淡水硬骨鱼恰恰相反，体液高于淡水、水分不断涌入体内，因此演化出极其发达的肾小球，源源不断排出大量极稀尿液以排水保盐。\n\n而鲨鱼等软骨鱼走了第三条路——它们在血液中主动保留高浓度尿素与氧化三甲胺，让体液渗透压略高于海水，从而无需喝海水，同时拥有发达的肾小球与直肠腺排盐。",
      "Marine bony fishes have body fluids less concentrated than seawater and constantly lose water; their glomeruli are reduced so they excrete tiny amounts of concentrated urine, drinking seawater continuously and pumping excess salt out through their gills.\n\nFreshwater bony fishes face the opposite problem—water floods into their more concentrated bodies—so they evolved large, abundant glomeruli that continuously excrete copious dilute urine while conserving salts.\n\nCartilaginous fishes like sharks took a third path: they retain high levels of urea and TMAO (trimethylamine N-oxide) in their blood so their internal osmotic pressure slightly exceeds seawater, eliminating the need to drink seawater while pairing well-developed glomeruli with a rectal salt gland."
    ],
    [
      "继续淡水演化",
      "Continue Freshwater Evolution"
    ],
    [
      "泥盆纪大灭绝 · 第一幕（凯尔瓦塞事件）",
      "Devonian Mass Extinction · Act I (Kellwasser Event)"
    ],
    [
      "你的亲戚带来了来自海洋的消息",
      "Wounded Kin Bring Grim News from the Sea"
    ],
    [
      "几尾浑身伤痕、仓皇溯游而上的海洋远亲闯进了河口，带来了令人毛骨悚然的噩耗：河口之外的大海已经彻底变了颜色。\n\n岸上不断扩张的古羊齿森林将深根扎入岩石，剧烈风化并将海量氮磷营养盐冲入大海。海洋表层微藻爆发了史无前例的水华，随即大片死亡、沉底腐烂，将深海与浅海大陆架的溶解氧彻底抽干！曾经繁盛的海洋礁盘化作死寂，深海沦为黑页岩炼狱，连不可一世的海洋霸主也遭受重创。\n\n更致命的是，古羊齿的枯枝落叶同样铺满了你所在的淡水河口，腐烂正在吞噬水中的每一丝氧气——河水马上就要发黑发臭，你也绝对无法幸免！",
      "Several battered marine relatives surge upstream into the estuary with chilling news: the ocean beyond the river mouth has changed color.\n\nSpreading Archaeopteris forests have driven deep roots into bedrock, accelerating weathering and flushing vast loads of nitrogen and phosphorus into the sea. Unprecedented algal blooms died, sank, and rotted, stripping the deep sea and continental shelves of dissolved oxygen—turning reefs to graveyards and hammering even the mightiest ocean predators.\n\nWorse still, rotting Archaeopteris litter is choking your estuary as well. The water is turning black and foul—you will not be spared!"
    ],
    [
      "立刻革新氧气利用系统",
      "Overhaul Oxygen Uptake Now"
    ],
    [
      "呼吸革新完成 · 获得【原始肺】",
      "Respiratory Overhaul Complete · [Primitive Lungs] Unlocked"
    ],
    [
      "第一口空气进入了围心腔，视野重归清明",
      "Your First Breath of Air Clears the Darkness"
    ],
    [
      "当河水里的溶解氧跌至谷底时，你果断将【鱼鳔】血管化特化为【原始肺】，配合内鼻孔第一次把头探出水面吞咽空气！清新甘甜的空气进入了围心腔旁的呼吸囊，水体缺氧对你而言已经不是无法克服的生死难题。\n而水下的河口棘鱼与其他鱼类就没这么幸运了——缺氧黑水正每回合持续削弱它们的生机。下一阶段目标已更新：趁着呼吸优势，彻底淘汰河口棘鱼，独霸这片河口！",
      "As dissolved oxygen bottoms out, you vascularize your [Swim Bladder] into [Primitive Lungs] and pair them with internal nostrils to gulp atmospheric air at the surface! Fresh oxygen fills the breathing sacs beside your pericardial cavity—aquatic hypoxia can no longer defeat you.\nThe submerged Estuarine Acanthodian and other fishes are not so lucky, losing HP to anoxic water every round. Next objective: Press your breathing advantage and eliminate the Estuarine Acanthodian!"
    ],
    [
      "解剖学科普 · 为什么鱼没有“胸腔”，而是围心腔？",
      "Anatomy Note · Why Fish Have a Pericardial Cavity Instead of a Chest Cavity"
    ],
    [
      "胸腔是哺乳动物演化出肌肉质膈肌之后才将体腔分隔出的独立空间。鱼类并没有膈肌，其心脏位于鳃部后方独立包被的围心腔内，而由前肠特化而来的鱼鳔与原始肺则紧邻围心腔后方的体腔背侧，与心脏紧密配合完成气体交换。",
      "A true thoracic (chest) cavity only arose in mammals once a muscular diaphragm partitioned the body cavity. Fishes lack a diaphragm: their heart sits inside a dedicated pericardial cavity just behind the gills, while the swim bladder and primitive lungs—derived from the foregut—lie dorsally right behind it, working closely with the heart for gas exchange."
    ],
    [
      "发起总攻，淘汰河口棘鱼",
      "Press the Attack on the Acanthodian"
    ],
    [
      "第四阶段 · 淡水巨兽降临",
      "Stage 4 · A Freshwater Titan Arrives"
    ],
    [
      "河口棘鱼落幕，真正的淡水巨兽悄然现身",
      "The Acanthodian Falls—and a True River Titan Emerges"
    ],
    [
      "你刚刚淘汰了河口棘鱼，还没来得及庆祝，河口便涌入了一批同样躲避海洋灾变的新食草动物——它们都是刚逃难来的新成员，开场就个个残血；受水体恶化影响，河口藻类也大幅减产（食草动物进食仅回复 0.5 血）。\n\n紧随其后的是一头体长 4 米的巨型淡水肉鳍鱼霸主——海纳鱼。它完全不认识你，也懒得和你进行任何互动，却以惊人的效率大口吞噬着残血的食草动物。眼看河道里的猎物即将被清空，下一阶段目标已更新：寻找新的食物来源！",
      "Before you can even celebrate defeating the Estuarine Acanthodian, a wave of weakened herbivore refugees floods into the estuary from the dying sea—while deteriorating water slashes algal yields (herbivores now recover only 0.5 HP from grazing).\n\nRight behind them glides a four-meter freshwater apex predator: Hyneria. It pays you no attention at all, yet devours the wounded herbivores with terrifying speed. With river prey about to vanish, your next objective is clear: find a new food source!"
    ],
    [
      "进入第四阶段",
      "Enter Stage 4"
    ],
    [
      "构型改造完成 · 获得【承重四肢】",
      "Anatomy Remodeled · [Weight-Bearing Limbs] Unlocked"
    ],
    [
      "你的偶鳍长出了足以支撑体重的骨骼与指趾",
      "Your Paired Fins Develop Weight-Bearing Bones & Digits"
    ],
    [
      "你开始将柔软的【灵活偶鳍】改造成具备肱骨、桡尺骨与指趾的【承重四肢】，同时强化骨盆与脊椎连接。你已经能够沿着泥泞的浅水岸线撑起身体，试探水面之外的未知边界。",
      "You reshape your soft [Flexible Paired Fins] into [Weight-Bearing Limbs] equipped with humerus, radius-ulna, and digits, reinforcing the link between pelvis and spine. You can now prop yourself up along the muddy shallows and test the frontier beyond the water."
    ],
    [
      "继续寻找食物来源",
      "Keep Searching for Food"
    ],
    [
      "突发全球灾变 · 汉根贝格事件（3.59 亿年前）",
      "Sudden Global Catastrophe · Hangenberg Event (359 Ma)"
    ],
    [
      "一场谁也没有预料到的剧变：全球海平面骤降！",
      "An Unforeseen Cataclysm: Global Sea Levels Plummet!"
    ],
    [
      "就在所有河道生物还以为危机只是食物短缺时，一场此前毫无征兆的终末剧变轰然降临！南半球冈瓦纳大陆突然爆发大规模冰川形成，锁住了地球上的海量海水——全球海平面骤然暴跌！\n短短数个回合之内，你所在的淡水河口剧烈退水，原本宽阔的河道迅速干涸收缩成孤立的浅泥潭，水生食物链彻底清零。",
      "Just when every creature in the river thought food scarcity was the worst of it, an unheralded final blow strikes! Massive glaciation across southern Gondwana locks away vast volumes of seawater, sending global sea levels plunging!\nWithin a few rounds, your estuary drains away into isolated shallow mudholes, wiping out the aquatic food web."
    ],
    [
      "古生物科普 · 汉根贝格事件",
      "Paleontology Note · The Hangenberg Event"
    ],
    [
      "汉根贝格事件是泥盆纪末期（约 3.59 亿年前）的最后一次大灭绝重击。它叠加了全球降温、海退与水体缺氧，彻底终结了称霸海洋数千万年的邓氏鱼等全部盾皮鱼类，也几乎抹去了大型水生掠食者——却唯独没有摧毁陆地上的森林与早期节肢动物。",
      "The Hangenberg Event (359 Ma) delivered the final mass-extinction blow of the Devonian. Combining rapid cooling, sea-level fall, and anoxia, it ended Dunkleosteus and all other placoderms after tens of millions of years of dominance and devastated large aquatic predators—yet spared the forests and early arthropods on land."
    ],
    [
      "直面退水后的命运",
      "Face the Receding Waters"
    ],
    [
      "历史性的跨越 · 踏上泥岸",
      "A Historic Crossing · Onto the Mudflats"
    ],
    [
      "四亿年的潮汐留在身后，整片大陆在你脚下苏醒",
      "400 Million Years of Tides Behind You—A Continent Awakens Ahead"
    ],
    [
      "河水退去的那一刻，留在水里的庞然大物失去了赖以为生的水域。而你先以【高效肾脏】驯服了淡水，再以【原始肺】吞下了第一口空气，又在最后关头以【承重四肢】撑起了脱离浮力的身躯。\n泥泞的岸边寒风拂过鳞片，重力沉重却真实。你第一次抬起头，望见了没有水波阻隔的天空，以及在蕨类与古羊齿根系间爬行的早期陆生节肢动物——肺马陆与泥盆纪原始蝎子。它们比你更早踏上陆地，却从未见过脊椎动物掠食者的锋芒！\n\n最终目标已更新：彻底淘汰困在泥潭里傲慢的海纳鱼，并向肺马陆与泥盆纪原始蝎子各完成至少 1 次成功捕食，向这片新大陆宣告脊椎动物的统治力！",
      "As the waters retreat, the giants trapped in the river lose their world. Yet you tamed freshwater with [Efficient Kidneys], gulped your first breath with [Primitive Lungs], and hauled yourself free of buoyancy on [Weight-Bearing Limbs].\nCool wind brushes your scales on the muddy bank as real gravity presses down. Raising your head for the first time, you see an unbroken sky—and early land arthropods, Pneumodesmus Millipedes and Early Devonian Scorpions, crawling among ferns and Archaeopteris roots. They reached land before you, but they have never met a vertebrate predator!\n\nFinal objective: Eliminate the stranded Hyneria, and successfully predate both Pneumodesmus Millipede and Early Devonian Scorpion at least once each to claim this new continent!"
    ],
    [
      "向新大陆证明统治力",
      "Claim the New Continent"
    ],
    [
      "霸主末路 · 食物来源断绝",
      "End of a Titan · No Prey Left"
    ],
    [
      "海纳鱼扑向岸边的陆生节肢动物，却惨遭失败！",
      "Hyneria Lunges at the Shoreline Arthropods—and Fails!"
    ],
    [
      "饥肠辘辘的海纳鱼试图甩动庞大的身躯冲上泥岸捕食肺马陆，却在离岸边仅一步之遥的浅泥里重重搁浅，眼睁睁看着猎物从眼前爬走！\n庞大的海纳鱼已经失去了所有的食物来源——它既爬不上陆地，水里又再无猎物可吃，只能在干涸的泥潭里等待饥饿一步步吞噬。趁现在，你可以亲手加速它的落幕！",
      "Starving, Hyneria thrashes toward the bank to snatch a millipede—only to beach itself heavily in the shallow mud a step short of land, watching its prey crawl safely away!\nThe giant has lost every food source: unable to climb ashore and with nothing left in the water, it can only waste away in the drying mudhole. Now is your chance to finish its reign!"
    ],
    [
      "继续最终决战",
      "Press On to the Finale"
    ],
    [
      "生境迁徙彩蛋 · 选项 D",
      "Migration Easter Egg · Option D"
    ],
    [
      "古生代原味水煮鱼",
      "Paleozoic Poached Fish"
    ],
    [
      "你的逆向思维令人拍案叫绝——巨型盾皮鱼确实被滚烫的热液水流劝退了，顺便在远处闻到了一股鲜美的鱼汤味。蛋白质瞬间变性的你，光荣地成为了泥盆纪第一锅无调料清蒸鱼。",
      "Brilliant reverse psychology—the scalding hydrothermal plumes did indeed drive off the giant placoderm, leaving it to catch a savory whiff of fish broth from afar. Instantly denatured, you proudly became the Devonian's very first unseasoned poached fish."
    ],
    [
      "古生物与生命起源科普 · 深海热泉假说",
      "Origins of Life · The Hydrothermal Vent Hypothesis"
    ],
    [
      "深海热泉确实是地球生命史上最神秘的圣地之一。现代主流的深海碱性热液喷口假说认为，约 40 亿年前，海底碱性热泉提供了天然的质子浓度梯度、持续化学能与铁硫矿物催化微孔，极可能孕育了地球最早的原始生命。但那里的原住民是嗜热古菌和化能合成管虫，绝不是常温脊椎鱼类。",
      "Deep-sea vents really are one of life's great cradles. The leading alkaline hydrothermal vent hypothesis proposes that around 4 billion years ago, natural proton gradients, chemical energy, and catalytic iron-sulfur micropores sparked Earth's earliest life. Its natives, however, are thermophilic archaea and chemosynthetic tubeworms—not temperate vertebrate fish."
    ],
    [
      "生境迁徙结局 · 深海窒息",
      "Migration Ending · Abyssal Suffocation"
    ],
    [
      "黑页岩里的无声墓碑",
      "Silent Tombstone in Black Shale"
    ],
    [
      "你确实甩开了那头巨型盾皮鱼，却一头扎进了泥盆纪最致命的死神怀里。陆地森林风化冲入海洋的营养盐引发了剧烈富营养化，死亡藻类沉入深海腐烂耗尽了所有溶解氧，深海最先沦为毫无生机的黑页岩死亡区，你的生命在漫长的窒息中彻底熄灭。",
      "You shook off the giant placoderm only to dive straight into the Devonian's deadliest killer. Nutrient runoff from land forests triggered massive algal blooms whose rotting remains stripped the abyss of oxygen, turning the deep sea into a lifeless black-shale grave."
    ],
    [
      "古生物科普 · 泥盆纪凯尔瓦塞黑页岩事件",
      "Paleontology Note · The Kellwasser Black-Shale Event"
    ],
    [
      "约 3.72 亿年前的泥盆纪爆发了著名的凯尔瓦塞富营养化大灭绝。陆地木本森林扩张加速了岩石风化与营养盐入海，引发海洋藻华与大范围深海缺氧，在全球地层中留下了厚重的黑色富有机质页岩。",
      "Around 372 Ma, the Kellwasser Crisis struck as expanding woody forests accelerated rock weathering and nutrient runoff, sparking oceanic algal blooms, widespread deep-sea anoxia, and thick global layers of organic-rich black shale."
    ],
    [
      "生境迁徙结局 · 浅滩崩盘",
      "Migration Ending · Reef Collapse"
    ],
    [
      "躲得了初一，躲不了邓氏鱼的回马枪",
      "You Dodged Today—Not Dunkleosteus's Return"
    ],
    [
      "近海浅滩看似温暖繁茂，却在泥盆纪海平面波动与礁盘崩盘中迅速瓦解。持续的缺氧一点点耗干了你的体力，而且你错误地以为邓氏鱼完全无法涉足这片海域——它只是不是此处的常客，但当它偶尔巡逻路过，轻轻一口便能终结你仅存的生机。",
      "The warm coastal reefs seemed lush, yet crumbled rapidly under Devonian sea-level swings and reef collapse. Creeping hypoxia drained your strength—and you mistakenly assumed Dunkleosteus could never enter these waters. It wasn't a regular here, but one casual patrol was all it took to end your last spark of life."
    ],
    [
      "古生物科普 · 泥盆纪珊瑚礁大崩溃",
      "Paleontology Note · The Devonian Reef Collapse"
    ],
    [
      "泥盆纪大灭绝是地球历史上对浅海珊瑚礁打击最惨重的事件之一，由层孔虫和床板珊瑚构筑的庞大礁盘生态系统几乎全军覆没，近八成浅海物种就此消失。",
      "The Devonian mass extinction delivered one of history's harshest blows to shallow reefs: vast ecosystems built by stromatoporoids and tabulate corals collapsed almost completely, wiping out nearly 80% of shallow marine species."
    ],
    [
      "淡水适应失误 · 渗透压休克",
      "Freshwater Failure · Osmotic Shock"
    ],
    [
      "腿还没长好，身体先胀圆了",
      "Swollen Round Before Your Legs Even Grew"
    ],
    [
      "强化运动系统从长远看确实有价值，但此时你连体液平衡都还没守住。大量淡水顺着鳃与体表疯狂涌入体内、电解质彻底崩盘，你还没来得及施展强健的偶鳍，就先在低渗休克中全身水肿而亡。",
      "Stronger locomotion pays off later, but you hadn't stabilized your internal fluids yet. Freshwater flooded in through your gills and skin, crashing your electrolytes and killing you from hypotonic edema before those stout fins could ever be used."
    ],
    [
      "顶配水泵，抽的全是稀汤",
      "Top-Tier Pump, Circulating Watered-Down Broth"
    ],
    [
      "强化后的心脏拼命搏动，却只能把被淡水疯狂稀释的血液更快地泵向全身。没有稳住体内的盐分与水分平衡，红细胞接连吸水破裂，整个循环系统瞬间停摆。",
      "Your upgraded heart pumped furiously—only to circulate rapidly diluting blood even faster. Without salt and water balance, red blood cells swelled and burst until the entire circulatory system shut down."
    ],
    [
      "远视主义梅开二度",
      "Too Far Ahead of Yourself—Again"
    ],
    [
      "你的眼光很长远，提前把宝贵的演化机会投向了呼吸革新——可惜呼吸系统还没派上用场，你就先因为疯狂吸水与盐分流失而水肿爆体了。",
      "Farsighted as ever, you invested early in respiratory upgrades—but before they ever mattered, uncontrolled water intake and salt loss left you bloated and gone."
    ],
    [
      "呼吸革新失误 · 氧释放受阻",
      "Respiratory Failure · Trapped Oxygen"
    ],
    [
      "死攥着氧气不撒手",
      "Holding On to Oxygen for Dear Life"
    ],
    [
      "极限提高血红蛋白氧亲和力后，它确实像磁铁一样抓住了水中最后一点稀薄氧分子——代价是到了肌肉与大脑组织里死活不肯放手，全身细胞在满载氧气的血液旁活活窒息。",
      "Pushing hemoglobin affinity to the extreme let it cling to every last oxygen molecule in the water—at the cost of refusing to release it in your muscles and brain. Your tissues suffocated right beside oxygen-loaded blood."
    ],
    [
      "生理学科普 · 血红蛋白的波尔效应（Bohr Effect）",
      "Physiology Note · The Bohr Effect"
    ],
    [
      "血红蛋白的精妙之处在于“该抓时抓紧、该放时松手”。在活跃耗氧的肌肉与组织中，代谢产生大量二氧化碳与乳酸，使局部血液 pH 下降（偏酸性）；氢离子结合到血红蛋白上会改变其空间构象，主动降低它对氧气的亲和力，从而把氧气精准卸载给最需要氧气的细胞——这就是波尔效应。若盲目将氧亲和力推向极限，波尔效应失灵，氧气就成了看得见却用不上的摆设。",
      "Hemoglobin's brilliance lies in knowing when to grab oxygen and when to let go. In hard-working muscles, CO₂ and lactic acid lower local blood pH; hydrogen ions bind hemoglobin, shifting its shape to lower oxygen affinity and unload oxygen right where it's needed—the Bohr Effect. Push affinity too high and that release mechanism breaks, leaving oxygen locked away."
    ],
    [
      "呼吸革新失误 · 高黏滞血症",
      "Respiratory Failure · Hyperviscosity"
    ],
    [
      "血管里流淌着黑芝麻糊",
      "Black Sesame Paste in Your Veins"
    ],
    [
      "水里本就没有多少氧气，硬堆红细胞也变不出新的氧分子。过度浓缩的血液变得如泥浆般粘稠，毛细血管大面积栓塞，心脏在剧烈过载中当场罢工。",
      "Packing in more red blood cells can't conjure oxygen out of anoxic water. Over-concentrated blood thickened like sludge, clogging capillaries and overloading your heart into instant failure."
    ],
    [
      "生理学科普 · 血液黏度与红细胞比容",
      "Physiology Note · Blood Viscosity & Hematocrit"
    ],
    [
      "血液并非越“浓”越好。当红细胞占全血体积的比例（血细胞比容）超过安全阈值（通常约 50%–55%）后，血液黏度不再是线性增加，而是呈指数级飙升。根据流体力学泊肃叶定律，血流阻力与黏度成正比，过高的血液黏度会让微循环淤滞、供氧效率反而暴跌，并迅速拖垮心脏。",
      "Thicker blood is not better. Once red blood cell volume fraction (hematocrit) exceeds ~50–55%, blood viscosity spikes exponentially. By Poiseuille's Law, flow resistance scales directly with viscosity—stalling microcirculation, slashing oxygen delivery, and rapidly exhausting the heart."
    ],
    [
      "呼吸革新失误 · 耗氧反噬",
      "Respiratory Failure · Oxygen Burnout"
    ],
    [
      "抽水机越努力，死得越快",
      "The Harder You Pump, the Faster You Die"
    ],
    [
      "你的心脏升级成了顶配涡轮，鳃盖扇出了残影，但抽过鳃丝的全是无氧黑水。剧烈心跳与泵水本身极度耗氧，反而帮你把体内最后一点存氧加速烧干了。",
      "Your turbo-charged heart and blurring gill covers only forced oxygen-free black water past your gills. The frantic pumping burned through your last internal oxygen reserves even faster."
    ],
    [
      "汉根贝格退水结局 · 搁浅泥潭",
      "Hangenberg Retreat · Stranded in Mud"
    ],
    [
      "泥潭里的极速赛车",
      "A Race Car Stuck in a Mud Pit"
    ],
    [
      "你凭借强力尾鳍抢到了几口残存食物，却完全没料到突如其来的全球海平面骤降让整片河口瞬间退水成浅泥浆。流线型尾鳍在淤泥里完全划不开水，你动弹不得地搁浅在干裂的河床上。",
      "Your boosted tail fin snatched a few last meals, but you never saw the sudden sea-level drop coming. Reduced to shallow mud, your streamlined tail couldn't push an inch, stranding you on the cracking riverbed."
    ],
    [
      "汉根贝格退水结局 · 河床干涸",
      "Hangenberg Retreat · Dried Riverbed"
    ],
    [
      "连鱼带饭一起风干",
      "Sun-Dried Along with Your Dinner"
    ],
    [
      "你沉重地贴在河底啃食碎屑，勉强避开了与海纳鱼的正面争食。然而突如其来的海平面骤降很快抽干了河口，笨重的底栖构型寸步难行，最终连同河底碎屑一起风干成了标本。",
      "Hugging the riverbed to crush detritus kept you out of Hyneria's jaws for a while—until the sudden retreat drained the estuary dry, leaving your heavy benthic body sun-baked alongside its riverbed meal."
    ],
    [
      "汉根贝格退水彩蛋 · 旁支分流",
      "Hangenberg Easter Egg · Side Branch"
    ],
    [
      "恭喜转职肺鱼，但主线没你份了",
      "Congrats, You're a Lungfish—Main Quest Missed"
    ],
    [
      "河口彻底干涸的那一天，你的黏液泥茧居然奇迹般地扛住了干旱！你安稳地睡过了泥盆纪末大灭绝，甚至一路睡到了四亿年后的今天——只是因为睡得太香，你彻底错过了离开水域、开辟全新演化纪元的主线。",
      "When the estuary dried completely, your mucus mud cocoon miraculously survived! You slept peacefully through the end-Devonian extinction and straight into the modern era—so soundly that you completely missed the main quest of conquering land."
    ],
    [
      "古生物科普 · 肺鱼的夏眠之道",
      "Paleontology Note · Lungfish Estivation"
    ],
    [
      "肺鱼与四足形肉鳍鱼在泥盆纪是近亲。面对干旱退水，非洲肺鱼演化出了钻泥分泌黏液结茧夏眠的绝技，成为跨越数亿年的活化石；但真正迈向广阔新天地的，是另一支选择主动拓展移动边界的肉鳍鱼。",
      "Lungfishes and tetrapodomorph lobe-finned fishes were close Devonian cousins. Facing drought, African lungfishes mastered burrowing into mucus cocoons to estivate, becoming living fossils across hundreds of millions of years—while their cousins pushed onto land."
    ],
    [
      "演化支系中断 · 海洋霸权",
      "Lineage Ended · Ocean Supremacy"
    ],
    [
      "没能熬到转机便折戟在骨质颌板下",
      "Crushed by Bony Jaw Plates Before Relief Arrived"
    ],
    [
      "在体型相差数十倍的邓氏鱼面前，正面硬碰只会招致毁灭性打击。面对它的捕食请务必灵活周旋，先稳住血线撑到局势转机。",
      "Going head-to-head with a predator dozens of times your size is fatal. Defend smartly, manage your HP, and hold out until the tide turns."
    ],
    [
      "连续两回合未成功进食，种群在饥饿中消亡",
      "Two Rounds Without Feeding—Your Lineage Starves"
    ],
    [
      "K策略食肉动物每 4 回合才能繁殖一次，连续 2 回合未成功捕食仍会触发饥饿扣血。请稳住每阶段的进食节奏，不要让饥饿替环境收尾。",
      "K-strategy carnivores can only Reproduce every 4 rounds, and 2 straight rounds without feeding still trigger starvation damage. Keep a steady hunting rhythm."
    ],
    [
      "演化支系中断 · 生态崩溃",
      "Lineage Ended · Ecological Collapse"
    ],
    [
      "食物链彻底断裂，连带灭绝降临",
      "Food Web Severed—Co-Extinction Strikes"
    ],
    [
      "水生食草动物全灭后，若未能在倒计时结束前开辟出全新的食物来源，食肉动物将不可避免地陷入连带灭绝。",
      "Once aquatic herbivores vanish, carnivores face inevitable co-extinction unless you open a new food source before the countdown expires."
    ],
    [
      "阶段目标未达成 · 演化受阻",
      "Stage Objective Missed · Evolution Stalled"
    ],
    [
      "未能在限定回合内达成当前阶段目标",
      "Failed to Complete the Stage Objective in Time"
    ],
    [
      "泥盆纪的生态窗口转瞬即逝。你没能在限定回合内完成本阶段的休整与准备，很快被接踵而至的环境剧变吞没。调整捕食与繁殖节奏，再试一次！",
      "Devonian survival windows close fast. You missed this stage's preparation window and were swept away by the next upheaval. Adjust your hunting and reproduction tempo and try again!"
    ],
    [
      "演化目标未达成 · 第 30 回合末",
      "Objective Missed · End of Round 30"
    ],
    [
      "功亏一篑，被泥盆纪末浪潮追上",
      "So Close—Overtaken by the End-Devonian Tide"
    ],
    [
      "你熬到了第 30 回合，却没能及时完成当前阶段的生存目标。调整一下进食、回复与各阶段节奏，再试一次！",
      "You survived to Round 30, yet fell short of the current stage objective. Tune your feeding, recovery, and pacing and try again!"
    ],
    [
      "演化支系中断 · 泥盆纪大逃杀",
      "Lineage Ended · Devonian Royale"
    ],
    [
      "泥盆纪的大洗牌带走了这一支系",
      "The Devonian Shake-Up Claimed This Lineage"
    ],
    [
      "在泥盆纪两幕大灭绝夹缝中求生并不容易。留意每一阶段环境释放的危险信号，再试一次！",
      "Surviving between the Devonian's twin extinction pulses is no small feat. Watch each stage's environmental warning signs and try again!"
    ],
    [
      "泥盆纪通关 · 脊椎动物的登陆赞歌",
      "Devonian Cleared · Anthem of Vertebrate Landfall"
    ],
    [
      "你告别了四亿年的海洋，将第一串足迹印在了大陆上！",
      "You Leave 400 Million Years of Ocean Behind—and Print the First Footsteps on Land!"
    ],
    [
      "从被邓氏鱼逼出海洋的绝境逃亡，到在淡水中重塑【高效肾脏】、在窒息黑水里吞下第一口空气演化【原始肺】，再到汉根贝格海退中撑起【承重四肢】——你目送傲慢的海纳鱼在干涸泥潭中落幕，并向早早登岸的肺马陆与原始蝎子宣告了脊椎动物的到来。\n\n身后是退去的海潮与四亿年水生岁月的背影，眼前是无边无际的古羊齿森林与自由呼吸的天空。你起初只是为了活下去，却在一次次孤注一掷的选择里，替地球上的两栖类、爬行类、鸟类、哺乳类乃至人类，亲手推开了陆地世界的大门。",
      "Driven from the open sea by Dunkleosteus, you forged [Efficient Kidneys] in freshwater, gulped your first breath of air with [Primitive Lungs] in black anoxic water, and hauled yourself onto [Weight-Bearing Limbs] during the Hangenberg retreat—watching arrogant Hyneria fall in a drying mudhole and announcing the vertebrate arrival to the shore's millipedes and scorpions.\n\nBehind you lie the receding tides of 400 million aquatic years; ahead stretch endless Archaeopteris forests under an open sky. You only set out to survive—yet through one desperate choice after another, you pushed open the door to land for amphibians, reptiles, birds, mammals, and humanity alike."
    ],
    [
      "特征大清洗 · 告别水生时代",
      "Trait Overhaul · Farewell to the Aquatic Era"
    ],
    [
      "已一次性删除全部水生专属特征：【侧线】、【灵活偶鳍】、【鱼鳔】",
      "Aquatic-only traits retired: [Lateral Line], [Flexible Paired Fins], [Swim Bladder]"
    ],
    [
      "已进化升级核心骨骼特征：【原始脊椎】 → 【脊椎】（脱离水体浮力后，椎骨全面骨化加固并紧密连接肋骨与骨盆，正式具备承载陆地重力的完整脊柱结构）",
      "Core skeleton upgraded: [Primitive Spine] → [True Spine] (freed from water buoyancy, the vertebrae ossify and lock tightly with ribs and pelvis to bear gravity on land)"
    ],
    [
      "已获得全新里程碑进化特征：【登陆】",
      "Milestone evolutionary trait unlocked: [Landfall]"
    ],
    [
      "保留的陆生脊椎动物通用特征：【脊椎】、【初生颌】、【颌齿】、【髓鞘】、【成对鼻孔】、【颈关节雏形】、【三对半规管】、【高效肾脏】、【原始肺】、【承重四肢】与【登陆】将随你步入下一个纪元。",
      "Retained terrestrial vertebrate traits carrying into the next period: [True Spine], [Primitive Jaw], [Jaw Teeth], [Myelin Sheath], [Paired Nostrils], [Proto-Neck Joint], [Three Semicircular Canals], [Efficient Kidneys], [Primitive Lungs], [Weight-Bearing Limbs], and [Landfall]."
    ],
    [
      "古生物科普 · 为什么说登陆是一场外适应的奇迹？",
      "Paleontology Note · Why Landfall Was a Triumph of Exaptation"
    ],
    [
      "演化从来没有提前写好的蓝图。泥盆纪的真掌鳍鱼、提塔利克鱼与棘螈等过渡化石证明，肾脏渗透压调节、原始肺和带骨骼的肉鳍最初并不是为了上岸走路而凭空长出来的，而是肉鳍鱼祖先为了在缺氧、浅水、危机四伏的淡水河口活下去而演化出的水下生存工具（演化生物学称之为外适应）。当海平面骤降摧毁旧水系时，这套装备才顺理成章地成为了叩开石炭纪陆地大门的钥匙。",
      "Evolution never works from a blueprint. Transitional Devonian fossils like Eusthenopteron, Tiktaalik, and Acanthostega show that freshwater kidneys, primitive lungs, and bony lobe-fins did not evolve in anticipation of walking on land—they evolved as underwater survival gear for shallow, hypoxic, predator-filled estuaries (a process called exaptation). Only when plummeting sea levels destroyed those waterways did this toolkit become the key to the Carboniferous continents."
    ],
    [
      "第一缕晨光照亮了泥滩上湿润的脚印。泥盆纪大逃杀落幕了，而石炭纪的巨虫雨林与羊膜卵分叉之路，已在前方静候你的脚步……",
      "First light catches wet footprints on the mudflat. Devonian Royale has come to a close—ahead lie the giant-insect rainforests of the Carboniferous and the crossroads of the amniotic egg..."
    ],
    [
      "回到第 1 次抉择（生境迁徙）",
      "Return to Choice 1 (Habitat Migration)"
    ],
    [
      "回到第 2 次抉择（淡水适应）",
      "Return to Choice 2 (Freshwater Adaptation)"
    ],
    [
      "回到第 3 次抉择（氧气利用）",
      "Return to Choice 3 (Oxygen Uptake)"
    ],
    [
      "回到第 4 次抉择（寻找食物来源）",
      "Return to Choice 4 (Food Source)"
    ],
    [
      "场外突袭 · 邓氏鱼杀回浅滩",
      "Off-Board Strike · Dunkleosteus Breaches the Shallows"
    ],
    [
      "巨型骨质颌板从浅滩外缘猛然扑下（-1 血）！",
      "Colossal bony jaw plates lunge in from the reef edge (-1 HP)!"
    ],
    [
      "邓氏鱼破浪杀出",
      "Dunkleosteus lunging through the waves"
    ],
    [
      "泥盆纪大灭绝 · 第一幕",
      "Devonian Mass Extinction · Act I"
    ],
    [
      "凯尔瓦塞缺氧黑潮正在席卷水域",
      "The Kellwasser Anoxic Tide Sweeps the Waters"
    ],
    [
      "溶解氧急速抽干，海洋与河口同步滑向窒息边缘",
      "Dissolved oxygen plunges as ocean and estuary slide toward suffocation"
    ],
    [
      "地质事件判定中 · 泥盆纪末终极灾变",
      "Geological Event · End-Devonian Cataclysm"
    ],
    [
      "汉根贝格事件 · 全球海平面骤降",
      "Hangenberg Event · Global Sea-Level Drop"
    ],
    [
      "突发冰川锁住海量海水，淡水河口正以肉眼可见的速度剧烈退水……",
      "Sudden glaciation locks away the oceans as the estuary visibly drains away..."
    ],
    [
      "历史性跨越 · 3.59 亿年前",
      "Historic Crossing · 359 Ma"
    ],
    [
      "告别四亿年海洋，脊椎动物迈出第一步",
      "Farewell to 400 Million Years of Sea—Vertebrates Take Their First Step"
    ],
    [
      "所有专属于水生时代的旧特征正在化光退场，崭新的陆地纪元就此铸就——",
      "All aquatic-only traits dissolve into light as a new terrestrial age begins—"
    ],
    [
      "【侧线】 退场",
      "[Lateral Line] Retired"
    ],
    [
      "【灵活偶鳍】 退场",
      "[Flexible Paired Fins] Retired"
    ],
    [
      "【鱼鳔】 退场",
      "[Swim Bladder] Retired"
    ],
    [
      "全新里程碑进化特征：【登陆】",
      "New Milestone Trait: [Landfall]"
    ],
    [
      "捕食失败 · 浅泥搁浅",
      "Predation Failed · Beached in Mud"
    ],
    [
      "它沉重的身躯无法爬上泥岸——海纳鱼已经彻底失去了所有食物来源！",
      "Too heavy to haul onto the bank—Hyneria has lost every last food source!"
    ],
    [
      "不可防御捕食",
      "Undefendable Predation"
    ],
    [
      "真掌鳍鱼 遭到 邓氏鱼 捕食！",
      "Eusthenopteron Is Attacked by Dunkleosteus!"
    ],
    [
      "防御大成功！",
      "Defense Block!"
    ],
    [
      "🛡️ 你触发防御大成功！免受伤害且邓氏鱼本回合捕食失败！",
      "🛡️ Perfect defense! You take no damage and Dunkleosteus's hunt fails!"
    ],
    [
      "第 1 次抉择：生境迁徙前",
      "Before Choice 1: Habitat Migration"
    ],
    [
      "泥盆纪深海",
      "Devonian Deep Sea"
    ],
    [
      "你潜入了光线昏暗的深海，暂时摆脱了浅海霸主",
      "You descend into the dim depths, temporarily shaking off the shallow-sea titan"
    ],
    [
      "🌊 你带领种群潜入蔚蓝深海，暂时甩开了邓氏鱼。",
      "🌊 You lead your lineage into the deep ocean, shaking off Dunkleosteus for now."
    ],
    [
      "近海浅滩礁盘",
      "Coastal Shallow Reefs"
    ],
    [
      "裂口鲨接管了浅滩食肉生态位，礁盘暗流涌动",
      "Cladoselache holds the reef carnivore niche as currents turn restless"
    ],
    [
      "🌊 你退守至近海浅滩，食肉竞争对手换成了敏捷的裂口鲨。",
      "🌊 You retreat to the coastal shallows; your new carnivore rival is the agile Cladoselache."
    ],
    [
      "淡水河口休整期",
      "Freshwater Estuary Recovery"
    ],
    [
      "摆脱海洋巨兽后，尽快在河口恢复血量并站稳脚跟",
      "Free of the marine titan, recover HP in the estuary and secure your foothold"
    ],
    [
      "🌿 你溯游进入淡水河口，彻底甩开了海生邓氏鱼！",
      "🌿 You push upstream into the freshwater estuary, leaving Dunkleosteus behind!"
    ],
    [
      "阶段二 · 淡水河口",
      "Stage 2 · Freshwater Estuary"
    ],
    [
      "摆脱海生霸主 · 休整回血",
      "Free of the Marine Titan · Recover HP"
    ],
    [
      "目标：将血量恢复至 5 点及以上",
      "Objective: Recover to 5 HP or more"
    ],
    [
      "第 2 次抉择：淡水适应革新前",
      "Before Choice 2: Freshwater Adaptation"
    ],
    [
      "🧬 你完成了泌尿系统革新，获得进化特征【高效肾脏】！",
      "🧬 Urinary overhaul complete—unlocked [Efficient Kidneys]!"
    ],
    [
      "第 3 次抉择：氧气利用革新前",
      "Before Choice 3: Oxygen Uptake Overhaul"
    ],
    [
      "河口缺氧波及",
      "Estuary Anoxia Spreads"
    ],
    [
      "你凭【原始肺】免疫缺氧，水下其他鱼类每回合受到缺氧消耗；淘汰河口棘鱼！",
      "Your [Primitive Lungs] shield you from anoxia while submerged fish lose HP each round—eliminate the Estuarine Acanthodian!"
    ],
    [
      "🫁 你演化出【原始肺】，视野重归清明！水下其他生物每回合将受到缺氧波及。",
      "🫁 You evolved [Primitive Lungs] and your vision clears! Submerged creatures now suffer hypoxia each round."
    ],
    [
      "第 4 次抉择：寻找食物来源前",
      "Before Choice 4: Seeking a New Food Source"
    ],
    [
      "🦴 你将偶鳍改造为【承重四肢】，开始向水际泥岸试探！",
      "🦴 You remodeled your fins into [Weight-Bearing Limbs] and begin probing the muddy shore!"
    ],
    [
      "💨 你强化了尾鳍与流线型躯干，试图加速在河道里与海纳鱼抢食。",
      "💨 You boosted your tail fin and streamlined body to race Hyneria for remaining prey."
    ],
    [
      "🪨 你强化了厚重齿板与底栖构型，贴着河底啃食有机碎屑维生。",
      "🪨 You reinforced heavy crushing plates and hugged the riverbed to forage on detritus."
    ],
    [
      "💤 你大幅压低代谢，钻入河底湿泥分泌黏液结茧休眠。",
      "💤 You slashed your metabolism and burrowed into a mucus mud cocoon to estivate."
    ],
    [
      "汉根贝格事件 · 海平面骤降",
      "Hangenberg Event · Sea-Level Drop"
    ],
    [
      "突发冰川降临",
      "Sudden Glaciation Strikes"
    ],
    [
      "河口剧烈退水，水生食物链彻底瓦解",
      "The estuary drains away as the aquatic food web collapses"
    ],
    [
      "❄️ 突发汉根贝格事件！全球海平面骤降，淡水河口瞬间剧烈退水干涸！",
      "❄️ Hangenberg Event! Global sea levels plummet and the freshwater estuary rapidly drains!"
    ],
    [
      "汉根贝格退水 · 泥岸决战",
      "Hangenberg Retreat · Mudflat Showdown"
    ],
    [
      "淘汰困在泥潭中的海纳鱼，并向肺马陆与原始蝎子证明你的统治力！",
      "Eliminate the stranded Hyneria and prove your dominance over Pneumodesmus Millipede and Early Devonian Scorpion!"
    ],
    [
      "🐾 你撑起【承重四肢】爬上湿润泥岸！肺马陆与泥盆纪原始蝎子出现在你的视野中！",
      "🐾 You haul yourself onto the mudflat on [Weight-Bearing Limbs]! Pneumodesmus Millipede and Early Devonian Scorpion enter your sights!"
    ],
    [
      "🏆 泥盆纪大逃杀通关！已获得里程碑进化特征【登陆】，并一次性清空所有水生专属特征！",
      "🏆 Devonian Royale cleared! Unlocked milestone trait [Landfall] and retired all aquatic-only traits!"
    ],
    [
      "第 1 / 2 页",
      "Page 1 / 2"
    ],
    [
      "下一页：特征大清洗 →",
      "Next: Trait Overhaul →"
    ],
    [
      "特征结算",
      "Trait Summary"
    ],
    [
      "← 上一页",
      "← Previous"
    ],
    [
      "重温泥盆纪大逃杀",
      "Replay Devonian Royale"
    ],
    [
      "💥 食草动物灭绝已满 3 回合，食肉动物触发连带灭绝！",
      "💥 Herbivores have been extinct for 3 rounds—carnivores suffer co-extinction!"
    ],
    [
      "凯尔瓦塞缺氧浪潮席卷海洋，淡水河口也即将沦陷",
      "Kellwasser anoxia sweeps the seas and closes in on the estuary"
    ],
    [
      "凯尔瓦塞事件 · 海洋富营养化",
      "Kellwasser Event · Marine Eutrophication"
    ],
    [
      "来自海洋的噩耗",
      "Grim News from the Sea"
    ],
    [
      "淡水河口溶解氧急速下跌",
      "Estuary dissolved oxygen plummets"
    ],
    [
      "泥盆纪河口动荡",
      "Devonian Estuary Upheaval"
    ],
    [
      "海纳鱼清扫残血新来食草动物，藻类减产（进食仅 +0.5 血）",
      "Hyneria sweeps up weakened refugee herbivores as algae dwindle (grazing heals only +0.5 HP)"
    ],
    [
      "阶段四 · 食物链告急",
      "Stage 4 · Food Web in Crisis"
    ],
    [
      "海纳鱼降临 · 残血新难民涌入",
      "Hyneria Arrives · Weakened Refugees Flood In"
    ],
    [
      "目标：寻找食物来源",
      "Objective: Find a New Food Source"
    ],
    [
      "深海沦为缺氧黑页岩死亡区，每回合持续缺氧扣血",
      "The deep sea turns into an anoxic black-shale dead zone, draining HP each round"
    ],
    [
      "深海缺氧黑页岩爆发",
      "Abyssal Black-Shale Anoxia"
    ],
    [
      "溶解氧归零，持续窒息扣血",
      "Dissolved oxygen hits zero—ongoing suffocation damage"
    ],
    [
      "浅滩礁盘崩盘",
      "Shallow Reef Collapse"
    ],
    [
      "海平面波动、藻类断崖枯竭，浅滩水体持续缺氧",
      "Sea-level swings and collapsing algae leave the shallows starved of oxygen"
    ],
    [
      "浅海礁盘崩盘",
      "Coastal Reef Collapse"
    ],
    [
      "海平面波动 · 藻类断崖",
      "Sea-Level Swings · Algal Collapse"
    ],
    [
      "浅滩缺氧蔓延，生机持续流失",
      "Hypoxia spreads across the shallows, steadily draining life"
    ],
    [
      "🦈 场外的邓氏鱼破浪杀出，对你发动捕食（-1 血 → 0）！",
      "🦈 Dunkleosteus surges in from outside the reef and strikes you (-1 HP → 0)!"
    ],
    [
      "🌫️ 河口水体持续缺氧：你凭【原始肺】呼吸空气毫发无伤，不适应低氧的河口棘鱼等水下生物承受 -1 血缺氧消耗。",
      "🌫️ Estuary hypoxia persists: your [Primitive Lungs] keep you unharmed while submerged species like Estuarine Acanthodian take -1 HP."
    ],
    [
      "🏆 河口棘鱼在缺氧消耗中彻底淘汰！",
      "🏆 Estuarine Acanthodian succumbs to hypoxia and is eliminated!"
    ],
    [
      "捕食失败！",
      "Predation Failed!"
    ],
    [
      "🌑 暗流骤然静止……巨大的邓氏鱼隐入阴影之中，放弃了本回合常规进食。",
      "🌑 The currents fall eerily still... Dunkleosteus slips into the shadows, skipping its regular hunt this round."
    ],
    [
      "跳过开局选项，进入本回合主动操作（捕食 / 潜行伏击 / 种间竞争 / 自我清洁）。",
      "Skip opening choice and proceed to active actions (Predation / Ambush / Competition / Self-Clean)."
    ],
    [
      "🐣 你选择了繁殖（K策略冷却 4 回合），下回合开始时血量 +2。",
      "🐣 You chose Reproduce (4-round K-strategy cooldown); +2 HP at the start of next round."
    ],
    [
      "在湿润泥岸捕食陆生节肢动物（成功则目标 -1 血、自身 +1 血）。",
      "Hunt terrestrial arthropods along the muddy bank (-1 HP target, +1 HP self on success)."
    ],
    [
      "指定一只存活食草动物发动捕食（成功则目标 -1 血、自身 +1 血）。",
      "Target a living herbivore to Predate (-1 HP target, +1 HP self on success)."
    ],
    [
      "凭【鱼鳔】静默悬停锁定一名食草动物（放弃本回合捕食），下回合对其捕食造成 3 点伤害、自身 +2 血。",
      "Hover silently with your [Swim Bladder] to lock onto a herbivore (skipping predation this turn); next round's attack deals 3 damage and heals +2 HP."
    ],
    [
      "向搁浅在泥潭中的海纳鱼发起种间竞争，彻底淘汰这位傲慢的旧霸主！",
      "Challenge the stranded Hyneria to Competition and end the arrogant giant's reign!"
    ],
    [
      "向另一位食肉动物发起种间竞争掷骰对决。",
      "Challenge another carnivore to a dice-roll Competition duel."
    ],
    [
      "发动后下一回合免疫寄生虫的捕食。",
      "Grants immunity to parasite feeding on the next round."
    ],
    [
      "潜行伏击 -3/+2",
      "Ambush -3 / +2"
    ],
    [
      "陆缘捕食 -1/+1",
      "Shore Hunt -1 / +1"
    ],
    [
      "捕食 +1",
      "Predation +1"
    ],
    [
      "🏆 你成功淘汰了河口棘鱼！但河口深处正传来更加沉重的水波……",
      "🏆 You eliminated the Estuarine Acanthodian! Yet heavier ripples are stirring from the depths of the estuary..."
    ],
    [
      "剧烈动荡的时代；在泥盆纪海域中站稳脚跟",
      "An Age of Upheaval; gain a foothold in the Devonian seas"
    ],
    [
      "=== 泥盆纪大逃杀 · 3.82 亿年前 · 剧烈动荡的时代 ===",
      "=== Devonian Royale · 382 Ma · An Age of Upheaval ==="
    ],
    [
      "你以早期肉鳍鱼真掌鳍鱼身份启程，本关沿用 K 策略每 4 回合可繁殖一次的限制。",
      "You begin as Eusthenopteron, an early lobe-finned fish. K-strategy reproduction remains limited to once every 4 rounds."
    ],
    [
      "阶段一目标：在泥盆纪海洋中站稳脚跟",
      "Stage 1 Objective: Gain a foothold in the Devonian seas"
    ],
    [
      "蔚蓝深海",
      "Deep Blue Ocean"
    ],
    [
      "近海浅滩",
      "Coastal Shallows"
    ],
    [
      "海底热泉",
      "Hydrothermal Vents"
    ],
    [
      "呼吸系统革新",
      "Respiratory Overhaul"
    ],
    [
      "运动系统革新",
      "Locomotor Overhaul"
    ],
    [
      "循环系统革新",
      "Circulatory Overhaul"
    ],
    [
      "红细胞数量大幅扩增",
      "Massive Red Blood Cell Surge"
    ],
    [
      "血红蛋白高亲和力变异",
      "Ultra-High-Affinity Hemoglobin"
    ],
    [
      "强化心脏与鳃部高频泵水",
      "Hyper-Drive Heart & Gill Pumping"
    ],
    [
      "降低代谢并钻泥结茧休眠",
      "Lower Metabolism & Estivate"
    ],
    [
      "强化尾鳍与流线型躯干",
      "Boost Tail Fin & Streamlined Speed"
    ],
    [
      "强化厚重齿板与底栖滤食",
      "Heavy Crushing Plates & Bottom Foraging"
    ],
    [
      "泥盆纪大逃杀 · 错误选项图鉴",
      "Devonian Royale · Wrong-Choice Ledger"
    ],
    [
      "泥盆纪分支与死法图鉴",
      "Devonian Branches & Extinction Notes"
    ],
    [
      "逃向海底热泉，亲身验证了常温鱼类不适合泡火山温泉。",
      "Fled to hydrothermal vents and proved firsthand that temperate fish do not belong in volcanic hot springs."
    ],
    [
      "潜入蔚蓝深海，最终在海洋富营养化缺氧事件中耗尽生机。",
      "Dove into the deep blue ocean and perished in the marine eutrophication anoxia crisis."
    ],
    [
      "回马枪",
      "The Return Strike"
    ],
    [
      "退守近海浅滩，在礁盘崩盘后被偶尔巡逻路过的邓氏鱼终结。",
      "Retreated to the coastal shallows, only to be finished off by a patrolling Dunkleosteus after the reefs collapsed."
    ],
    [
      "水肿患者",
      "Osmotic Bloat"
    ],
    [
      "初入淡水未优先解决体液渗透压危机，在低渗水肿中迅速出局。",
      "Entered freshwater without prioritizing osmoregulation and swiftly succumbed to hypotonic edema."
    ],
    [
      "无氧黑水的窒息陷阱",
      "Anoxic Black-Water Trap"
    ],
    [
      "在溶解氧归零的水体中试图仅靠血液或鳃泵水硬扛，最终窒息。",
      "Tried to brute-force zero-oxygen water with blood or gill upgrades alone and suffocated."
    ],
    [
      "在水里溺死的鱼",
      "A Fish Drowned by Drought"
    ],
    [
      "未能突破水域边界，在汉根贝格退水灾变中搁浅干涸。",
      "Failed to break past the water's edge and dried out during the Hangenberg retreat."
    ],
    [
      "睡美鱼",
      "Sleeping Beauty Fish"
    ],
    [
      "钻泥结茧成功熬过干涸，却因睡得太香彻底告别陆地主线。",
      "Survived drought inside a mud cocoon, but slept right past the terrestrial main quest."
    ],
    [
      "通关后获得【登陆】，保留全部陆生通用特征并一次性清空所有水生专属特征。",
      "Clearing unlocks [Landfall], retains all terrestrial traits, and retires all aquatic-only traits."
    ],
    [
      "维管植物",
      "Vascular Plant"
    ],
    [
      "跑赢志留纪的红皇后军备竞赛后，你带着轻盈精密的硬骨鱼蓝图步入了泥盆纪。这是地球海洋中脊椎动物的第一个黄金盛世，各类鱼群空前繁盛，食物网也远比志留纪更加庞大。",
      "Having outpaced the Silurian Red Queen arms race, you enter the Devonian armed with the sleek, agile blueprint of bony fishes. This is the first golden age of marine vertebrates—fish diversity explodes, and the food web is vastly larger than in the Silurian."
    ],
    [
      "如今的你是真掌鳍鱼，一支生机勃勃的早期肉鳍鱼。凭借继承自志留纪的潜行伏击与全套硬骨鱼构造，你正准备在这片广阔海域大展拳脚。",
      "You are now Eusthenopteron, a thriving early lobe-finned fish. Carrying Ambush and a full suite of bony-fish adaptations from the Silurian, you are ready to make your mark on these expansive seas."
    ],
    [
      "泥盆纪的生态动荡远超以往。本关将随着局势演进出现多次主动选择的时机，你的每一次抉择都会动态规划下一阶段的生存目标；未能在限定回合内完成目标或血量归零，都会导致支系中断。",
      "Devonian upheaval dwarfs anything that came before. As crises unfold, you will face repeated evolutionary crossroads—each choice dynamically reshapes your next survival objective. Failing an objective in time or dropping to 0 HP ends your lineage."
    ],
    [
      "规则提醒：本关仍然沿用志留纪的 K 策略限制，每 4 个回合才能执行一次繁殖。现在，请先稳健捕食，在泥盆纪海洋中站稳脚跟吧。",
      "Rule reminder: The Silurian K-strategy restriction still applies—you can Reproduce only once every 4 rounds. For now, hunt steadily and secure your place in the Devonian sea."
    ],
    [
      "你的族群获得了喘息的机会，并恢复了一定的元气。但随着族群继续向河道上游深入，一切都与你所熟悉的环境截然不同：河道里水流湍急且遍布枯木泥沙，游动与转向阻力骤增；温暖浅水中的溶解氧起伏不定，随时有窒息风险；全新的代谢节律加重了血液输送负荷；水体盐度的降低也让体液平衡面临考验。",
      "Your lineage has caught its breath and regained some strength. Yet as you push farther upstream, everything differs from the ocean you knew: swift currents choked with silt and fallen timber sharply raise swimming drag; dissolved oxygen in the warm shallows fluctuates dangerously; a new metabolic rhythm strains blood delivery; and falling salinity threatens your internal fluid balance."
    ],
    [
      "以下四套系统革新都对迁徙后的生存至关重要，但眼下只能立刻推进最紧迫的一项——一旦选错优先级，支系将立刻崩溃：",
      "All four upgrades matter for life after migration, but you can only push one through right now—pick the wrong priority and your lineage collapses immediately:"
    ],
    [
      "巨大的黑影骤然压下！这头体长超过 6 米、身披厚重骨甲的泥盆纪巨兽名为邓氏鱼。它没有真正的牙齿，取而代之的是两对会自行研磨锋利的巨型骨质颌板，咬合力足以剪断一切硬壳。",
      "A colossal shadow slams down from above! Over six meters long and sheathed in heavy bony armor, this Devonian titan is Dunkleosteus. Instead of true teeth, it wields self-sharpening bony jaw plates strong enough to shear through any shell."
    ],
    [
      "在它的眼里，你和最底层的食草动物没有什么本质区别，并且你的出肉率和营养价值似乎更高。邓氏鱼可以直接对你发动捕食与潜行伏击，但你无法对它发动捕食或潜行伏击；如果你贸然对它发动种间竞争，将直接转为邓氏鱼对你的一次不可防御捕食！",
      "In its eyes, you are no different from a bottom-tier herbivore—only meatier and more nutritious. Dunkleosteus can directly Predate and Ambush you, while you cannot Predate or Ambush it; challenging it to Competition immediately triggers an undefendable Predation strike against you!"
    ],
    [
      "陆地上日益茂盛的森林将海量营养盐冲入大海，引发海洋表层微藻疯狂水华。死亡藻类源源不断沉入深海腐烂，正一点点抽干深层水体的溶解氧。",
      "Expanding forests on land wash vast loads of nutrients into the sea, triggering massive algal blooms. Dead algae rain down and rot on the seafloor, stripping the deep water of dissolved oxygen."
    ],
    [
      "深海率先化作缺氧的黑页岩炼狱，你的生命正在窒息中不断流逝……",
      "The abyss becomes a suffocating black-shale dead zone, draining your life away round by round..."
    ],
    [
      "巨型海生盾皮鱼的庞大身躯被浅窄浑浊的河口地形拦在了外海。眼前是一片由淡水丝状绿藻、工蕨与岸上古羊齿森林构成的全新水系，竞争对手换成了同级体型的河口棘鱼。",
      "The narrow, murky estuary bars the colossal marine placoderm from following. Ahead stretches a brand-new river ecosystem of filamentous green algae, Zosterophyllum, and towering Archaeopteris forests along the banks, where your rival is a similarly sized Estuarine Acanthodian."
    ],
    [
      "下一阶段目标已更新：趁着摆脱巨兽的喘息之机，抓紧捕食或繁殖将血量恢复至 5 点及以上，站稳脚跟！",
      "Next objective: Use this reprieve to hunt or reproduce until you reach 5 HP or more and secure your foothold!"
    ],
    [
      "海水硬骨鱼体液浓度低于海水、时刻面临失水，因此肾小球高度退化、只排极少量浓尿，靠不停喝海水并用鳃排盐维生。",
      "Marine bony fishes have body fluids less concentrated than seawater and constantly lose water; their glomeruli are reduced so they excrete tiny amounts of concentrated urine, drinking seawater continuously and pumping excess salt out through their gills."
    ],
    [
      "淡水硬骨鱼恰恰相反，体液高于淡水、水分不断涌入体内，因此演化出极其发达的肾小球，源源不断排出大量极稀尿液以排水保盐。",
      "Freshwater bony fishes face the opposite problem—water floods into their more concentrated bodies—so they evolved large, abundant glomeruli that continuously excrete copious dilute urine while conserving salts."
    ],
    [
      "而鲨鱼等软骨鱼走了第三条路——它们在血液中主动保留高浓度尿素与氧化三甲胺，让体液渗透压略高于海水，从而无需喝海水，同时拥有发达的肾小球与直肠腺排盐。",
      "Cartilaginous fishes like sharks took a third path: they retain high levels of urea and TMAO (trimethylamine N-oxide) in their blood so their internal osmotic pressure slightly exceeds seawater, eliminating the need to drink seawater while pairing well-developed glomeruli with a rectal salt gland."
    ],
    [
      "几尾浑身伤痕、仓皇溯游而上的海洋远亲闯进了河口，带来了令人毛骨悚然的噩耗：河口之外的大海已经彻底变了颜色。",
      "Several battered marine relatives surge upstream into the estuary with chilling news: the ocean beyond the river mouth has changed color."
    ],
    [
      "岸上不断扩张的古羊齿森林将深根扎入岩石，剧烈风化并将海量氮磷营养盐冲入大海。海洋表层微藻爆发了史无前例的水华，随即大片死亡、沉底腐烂，将深海与浅海大陆架的溶解氧彻底抽干！曾经繁盛的海洋礁盘化作死寂，深海沦为黑页岩炼狱，连不可一世的海洋霸主也遭受重创。",
      "Spreading Archaeopteris forests have driven deep roots into bedrock, accelerating weathering and flushing vast loads of nitrogen and phosphorus into the sea. Unprecedented algal blooms died, sank, and rotted, stripping the deep sea and continental shelves of dissolved oxygen—turning reefs to graveyards and hammering even the mightiest ocean predators."
    ],
    [
      "更致命的是，古羊齿的枯枝落叶同样铺满了你所在的淡水河口，腐烂正在吞噬水中的每一丝氧气——河水马上就要发黑发臭，你也绝对无法幸免！",
      "Worse still, rotting Archaeopteris litter is choking your estuary as well. The water is turning black and foul—you will not be spared!"
    ],
    [
      "当河水里的溶解氧跌至谷底时，你果断将【鱼鳔】血管化特化为【原始肺】，配合内鼻孔第一次把头探出水面吞咽空气！清新甘甜的空气进入了围心腔旁的呼吸囊，水体缺氧对你而言已经不是无法克服的生死难题。",
      "As dissolved oxygen bottoms out, you vascularize your [Swim Bladder] into [Primitive Lungs] and pair them with internal nostrils to gulp atmospheric air at the surface! Fresh oxygen fills the breathing sacs beside your pericardial cavity—aquatic hypoxia can no longer defeat you."
    ],
    [
      "而水下的河口棘鱼与其他鱼类就没这么幸运了——缺氧黑水正每回合持续削弱它们的生机。下一阶段目标已更新：趁着呼吸优势，彻底淘汰河口棘鱼，独霸这片河口！",
      "The submerged Estuarine Acanthodian and other fishes are not so lucky, losing HP to anoxic water every round. Next objective: Press your breathing advantage and eliminate the Estuarine Acanthodian!"
    ],
    [
      "你刚刚淘汰了河口棘鱼，还没来得及庆祝，河口便涌入了一批同样躲避海洋灾变的新食草动物——它们都是刚逃难来的新成员，开场就个个残血；受水体恶化影响，河口藻类也大幅减产（食草动物进食仅回复 0.5 血）。",
      "Before you can even celebrate defeating the Estuarine Acanthodian, a wave of weakened herbivore refugees floods into the estuary from the dying sea—while deteriorating water slashes algal yields (herbivores now recover only 0.5 HP from grazing)."
    ],
    [
      "紧随其后的是一头体长 4 米的巨型淡水肉鳍鱼霸主——海纳鱼。它完全不认识你，也懒得和你进行任何互动，却以惊人的效率大口吞噬着残血的食草动物。眼看河道里的猎物即将被清空，下一阶段目标已更新：寻找新的食物来源！",
      "Right behind them glides a four-meter freshwater apex predator: Hyneria. It pays you no attention at all, yet devours the wounded herbivores with terrifying speed. With river prey about to vanish, your next objective is clear: find a new food source!"
    ],
    [
      "就在所有河道生物还以为危机只是食物短缺时，一场此前毫无征兆的终末剧变轰然降临！南半球冈瓦纳大陆突然爆发大规模冰川形成，锁住了地球上的海量海水——全球海平面骤然暴跌！",
      "Just when every creature in the river thought food scarcity was the worst of it, an unheralded final blow strikes! Massive glaciation across southern Gondwana locks away vast volumes of seawater, sending global sea levels plunging!"
    ],
    [
      "短短数个回合之内，你所在的淡水河口剧烈退水，原本宽阔的河道迅速干涸收缩成孤立的浅泥潭，水生食物链彻底清零。",
      "Within a few rounds, your estuary drains away into isolated shallow mudholes, wiping out the aquatic food web."
    ],
    [
      "河水退去的那一刻，留在水里的庞然大物失去了赖以为生的水域。而你先以【高效肾脏】驯服了淡水，再以【原始肺】吞下了第一口空气，又在最后关头以【承重四肢】撑起了脱离浮力的身躯。",
      "As the waters retreat, the giants trapped in the river lose their world. Yet you tamed freshwater with [Efficient Kidneys], gulped your first breath with [Primitive Lungs], and hauled yourself free of buoyancy on [Weight-Bearing Limbs]."
    ],
    [
      "泥泞的岸边寒风拂过鳞片，重力沉重却真实。你第一次抬起头，望见了没有水波阻隔的天空，以及在蕨类与古羊齿根系间爬行的早期陆生节肢动物——肺马陆与泥盆纪原始蝎子。它们比你更早踏上陆地，却从未见过脊椎动物掠食者的锋芒！",
      "Cool wind brushes your scales on the muddy bank as real gravity presses down. Raising your head for the first time, you see an unbroken sky—and early land arthropods, Pneumodesmus Millipedes and Early Devonian Scorpions, crawling among ferns and Archaeopteris roots. They reached land before you, but they have never met a vertebrate predator!"
    ],
    [
      "最终目标已更新：彻底淘汰困在泥潭里傲慢的海纳鱼，并向肺马陆与泥盆纪原始蝎子各完成至少 1 次成功捕食，向这片新大陆宣告脊椎动物的统治力！",
      "Final objective: Eliminate the stranded Hyneria, and successfully predate both Pneumodesmus Millipede and Early Devonian Scorpion at least once each to claim this new continent!"
    ],
    [
      "饥肠辘辘的海纳鱼试图甩动庞大的身躯冲上泥岸捕食肺马陆，却在离岸边仅一步之遥的浅泥里重重搁浅，眼睁睁看着猎物从眼前爬走！",
      "Starving, Hyneria thrashes toward the bank to snatch a millipede—only to beach itself heavily in the shallow mud a step short of land, watching its prey crawl safely away!"
    ],
    [
      "庞大的海纳鱼已经失去了所有的食物来源——它既爬不上陆地，水里又再无猎物可吃，只能在干涸的泥潭里等待饥饿一步步吞噬。趁现在，你可以亲手加速它的落幕！",
      "The giant has lost every food source: unable to climb ashore and with nothing left in the water, it can only waste away in the drying mudhole. Now is your chance to finish its reign!"
    ],
    [
      "从被邓氏鱼逼出海洋的绝境逃亡，到在淡水中重塑【高效肾脏】、在窒息黑水里吞下第一口空气演化【原始肺】，再到汉根贝格海退中撑起【承重四肢】——你目送傲慢的海纳鱼在干涸泥潭中落幕，并向早早登岸的肺马陆与原始蝎子宣告了脊椎动物的到来。",
      "Driven from the open sea by Dunkleosteus, you forged [Efficient Kidneys] in freshwater, gulped your first breath of air with [Primitive Lungs] in black anoxic water, and hauled yourself onto [Weight-Bearing Limbs] during the Hangenberg retreat—watching arrogant Hyneria fall in a drying mudhole and announcing the vertebrate arrival to the shore's millipedes and scorpions."
    ],
    [
      "身后是退去的海潮与四亿年水生岁月的背影，眼前是无边无际的古羊齿森林与自由呼吸的天空。你起初只是为了活下去，却在一次次孤注一掷的选择里，替地球上的两栖类、爬行类、鸟类、哺乳类乃至人类，亲手推开了陆地世界的大门。",
      "Behind you lie the receding tides of 400 million aquatic years; ahead stretch endless Archaeopteris forests under an open sky. You only set out to survive—yet through one desperate choice after another, you pushed open the door to land for amphibians, reptiles, birds, mammals, and humanity alike."
    ],
    [
      "基础四：地质年代、地质事件与瘟疫 · 环境演化 4/4 · 随机瘟疫",
      "Basics 4: Geological Periods, Events & Plagues · Environment 4/4 · Random Plagues"
    ],
    [
      "邓氏鱼压境 · 海洋霸主现身",
      "Dunkleosteus Arrives · Apex of the Seas"
    ],
    [
      "体长六米的泥盆纪重甲巨兽从暗流中猛然压下",
      "A six-meter armored Devonian titan bears down from the dark current"
    ],
    [
      "凯尔瓦塞缺氧黑潮",
      "The Kellwasser Anoxic Tide"
    ],
    [
      "藻华腐烂抽干溶解氧 · 海洋与河口同步滑向窒息边缘",
      "Rotting algal blooms strip dissolved oxygen from sea and estuary alike"
    ],
    [
      "破水而出 · 第一口大气空气",
      "Breaking the Surface · First Breath of Air"
    ],
    [
      "鱼鳔血管化特化为原始肺 · 从此不再受水体缺氧束缚",
      "Vascularized swim bladder becomes Primitive Lungs—aquatic hypoxia can no longer hold you"
    ],
    [
      "南半球冰川锁住海量海水 · 淡水河口剧烈退水干涸",
      "Southern glaciation locks away the oceans as the estuary drains dry"
    ],
    [
      "【原始脊椎】→【脊椎】 · 解锁【登陆】",
      "[Primitive Spine] → [True Spine] · [Landfall] Unlocked"
    ],
    [
      "北岸 寄生虫",
      "North · Parasite"
    ],
    [
      "西岸 食肉动物",
      "West · Carnivores"
    ],
    [
      "东岸 食草动物",
      "East · Herbivores"
    ],
    [
      "南岸 植物",
      "South · Plants"
    ],
    [
      "防寄生 下回合 +3",
      "Parasite shield · Next round +3"
    ],
    [
      "GEOLOGICAL ERA 地质年代",
      "GEOLOGICAL ERA"
    ],
    [
      "BIOLOGICAL HAZARD 瘟疫爆发",
      "PLAGUE OUTBREAK"
    ],
    [
      "GEOLOGICAL EVENT 地质事件",
      "GEOLOGICAL EVENT"
    ],
    [
      "软体动物天赋 贝壳",
      "Mollusk Talent · Shell"
    ],
    [
      "爬行类专属（被动）  孵化羊膜卵",
      "Reptile Passive · Hatch Amniotic Egg"
    ],
    [
      "植物特有 根系扩张",
      "Plant Skill · Root Expansion"
    ],
    [
      "植物特有（被动）  天然驱虫剂",
      "Plant Passive · Natural Repellent"
    ],
    [
      "动物特有（被动）  免疫防御",
      "Animal Passive · Immune Defense"
    ],
    [
      "动物特有 自我清洁",
      "Animal Skill · Self-Grooming"
    ],
    [
      "迁徙状态 跨海避寄生",
      "Migrating · Safe from parasites at sea"
    ],
    [
      " 离线",
      "· Offline"
    ],
    [
      "基础一 阵营",
      "Basics 1 · Factions"
    ],
    [
      "基础二 技能",
      "Basics 2 · Skills"
    ],
    [
      "基础三 天赋",
      "Basics 3 · Talents"
    ],
    [
      "基础四 环境",
      "Basics 4 · Environment"
    ],
    [
      "进阶一 习得与蜕变",
      "Advanced 1 · Adaptations"
    ],
    [
      "进阶二 共生与似然",
      "Advanced 2 · Mutualism"
    ],
    [
      "进阶三 残局研判",
      "Advanced 3 · Endgame"
    ],
    [
      "推荐路线 单机剧情模式",
      "UP NEXT · STORY MODE"
    ],
    [
      "恭喜你已经掌握了《竞生岛：生命编年史》的核心玩法！在正式进入随机性极强的联机对战之前，强烈建议你先游玩单机剧情模式 生命编年史：",
      "You've learned the basics of Isle of Selection: Chronicle of Life. Before a classic match, try the single-player campaign."
    ],
    [
      "启程导览 两大核心板块",
      "GETTING STARTED · TWO WAYS TO PLAY"
    ],
    [
      "联机模式 竞生岛1–9 人实时生态博弈，侧重玩家之间的合作、背刺与心理拉锯，以及随机地质事件与瘟疫带来的局势剧变。友情提醒：联机房里补位的 AI 智商可不低，懂得合纵连横与精准补刀，千万别掉以轻心！",
      "Classic match · An ecological strategy game for 1–9 players. Make alliances, betray them, and adapt to random disasters and plagues. The AI is perfectly capable of shaking your hand and finishing you off in the same round."
    ],
    [
      "单机剧情 生命编年史从寒武纪一路演化至第四纪的沉浸式篇章，侧重真实的古生物演化历史与丰富的生物学科普，在重历大灭绝与演化分支的同时逐步解锁可继承的特征。",
      "Chronicle of Life · Evolve through chapters running from the Cambrian toward the Quaternary. Survive extinctions, explore alternative body plans, and collect traits you can carry forward."
    ],
    [
      "推荐上手路线建议先完成新手教程，再去体验单机《生命编年史》的前几关实战磨合操作与技能节奏，熟练之后再去联机房与真人及高智商 AI 一较高下，体验会顺畅得多。",
      "Try the tutorial first, then put the controls into practice in the early campaign chapters before a classic match."
    ],
    [
      "基础教程 开篇小贴士 界面折叠与视野放大",
      "BASIC TUTORIAL · BOARD VIEW"
    ],
    [
      "收起 / 展开操作栏点击顶栏（或操作栏右上角）的「收起操作栏」按钮，即可折叠行动控制台，为生态岛腾出更宽敞的纵向视野并放大棋盘。",
      "Hide Actions collapses the action panel and gives the board more room. Tap it again to bring the panel back."
    ],
    [
      "收起 / 展开日志/聊天电脑端点击顶栏的「收起日志/聊天」（单机剧情模式为「收起生态日志」）即可折叠右侧边栏，对战局面与物种卡牌会自动放大；随时再点即可展开查看。",
      "On desktop, Hide Log / Chat folds away the right sidebar. In the campaign it shows Hide Eco Log. Tap again to reopen it."
    ],
    [
      "实操演练 折叠日志与操作栏",
      "Practice · Fold Log & Actions"
    ],
    [
      "基础教程 第 1 课 操控与 9 人局生态",
      "BASIC TUTORIAL · LESSON 1"
    ],
    [
      "手机端操作长按技能按钮或目标卡牌 = 预览直接效果（随机判定以「?」显示）；短按 = 确定执行；再次短按已选按钮（或两次短按空白处）= 取消操作。",
      "Mobile: hold a skill or target card to preview its direct effect. A ? marks an uncertain result. Tap to confirm. Tap the selected action again or double-tap empty space to cancel."
    ],
    [
      "电脑端操作鼠标悬停技能按钮或目标卡牌 = 预览直接效果模拟（仅展示直接血量变化，不含灭绝动画）；再次点击已选按钮或按 Esc = 取消操作。",
      "Desktop: hover over a skill or target to preview HP changes. Click the selected action again or press Esc to cancel."
    ],
    [
      "9 人局阵营北岸 寄生虫×1、东崖 食肉动物×2、西谷 食草动物×3、南林 植物×3（初始 4 血，上限 6 血）。",
      "Factions: 1 parasite on the north shore, 2 carnivores on the east cliffs, 3 herbivores in the west valley, and 3 plants in the south forest. Everyone starts at 4 HP. The cap is 6 HP."
    ],
    [
      "行动顺位① 寄生虫 → ② 食肉动物 → ③ 食草动物 → ④ 植物（每人每回合最多 3 次主动操作）。",
      "Turn order: parasites, carnivores, herbivores, plants. Each player gets up to three active actions per round."
    ],
    [
      "=== 板块一 残局 1/4：植物阵营（生态繁荣）===",
      "=== Lesson 1 · Endgame 1/4: Plants ==="
    ],
    [
      "结束主动操作，回合末自动触发被动光合作用血量 +1。",
      "End your turn. Photosynthesis gives you 1 HP."
    ],
    [
      "残局 1/4 植物胜利",
      "Endgame 1/4 · Plant Victory"
    ],
    [
      "植物残局你的蕨类植物当前 2.5 血，另两株植物均为 4 血。点击高亮的「结束本回合」，在回合末触发光合作用回血达标！",
      "Your fern has 2.5 HP. The other two plants have 4. Tap End Turn to gain enough HP through Photosynthesis."
    ],
    [
      "你(蕨类植物) 触发光合作用，血量 +1 → 3.5",
      "You (plants) triggered \"photosynthesis\", and the HP was +1 → 3.5."
    ],
    [
      "🎉 3株植物连续 3 回合血量 ≥ 3，触发生态繁荣，植物阵营集体获胜！",
      "🎉 All three plants stayed at 3 HP or more for three rounds. The plants win through Ecological Prosperity!"
    ],
    [
      "胜利结算 1/4 植物专属胜利（生态繁荣）",
      "ENDGAME 1/4 · PLANT VICTORY"
    ],
    [
      "回合末光合作用让你的血量从 2.5 升至 3.5（≥3），全部 3 株植物连续 3 回合保持 ≥3 血，触发植物专属胜利！",
      "Photosynthesis took your fern from 2.5 to 3.5 HP. All three plants have now met the 3 HP threshold for three rounds."
    ],
    [
      "注意：只要有任意 1 株植物灭绝，或任意植物发动「寄生特化」转变为寄生虫，生态繁荣将永久失效。",
      "Note: As long as any one plant species is extinct or any plant species is \"parasitic\" and transforms into parasites, \"ecological prosperity\" will be permanently void."
    ],
    [
      "残局 2/4 食草胜利",
      "Endgame 2/4 · Herbivore Victory"
    ],
    [
      "=== 板块一 残局 2/4：食草动物（通用胜利）===",
      "=== Lesson 1 · Endgame 2/4: Herbivore ==="
    ],
    [
      "场上其他 7 个物种均已灭绝，仅剩你（环节动物 食草）与最后 1 株 1 血的裸子植物！",
      "Seven species are extinct. Only you, an herbivorous annelid, and a 1 HP gymnosperm remain."
    ],
    [
      "食草残局点击高亮的「捕食」按钮，再点击南林高亮的「裸子植物（1血）」卡牌完成最后一击！",
      "Choose Predation, then tap the highlighted 1 HP gymnosperm in the south forest."
    ],
    [
      "🎉 场上仅剩你独自存活，达成通用胜利！",
      "🎉 You're the last survivor—Universal Victory!"
    ],
    [
      "胜利结算 2/4 通用胜利（最后存活者）",
      "ENDGAME 2/4 · LAST SPECIES STANDING"
    ],
    [
      "残局 3/4 食肉胜利",
      "Endgame 3/4 · Carnivore Win"
    ],
    [
      "=== 板块一 残局 3/4：食肉动物（食肉专属胜利）===",
      "=== Basics 1 · Endgame 3/4: Carnivores ==="
    ],
    [
      "场上仅剩你（鸟类 食肉）、最后 1 名食草动物（节肢动物 1 血）与 2 株存活植物。",
      "You're a carnivorous bird. Only one 1 HP arthropod and two living plants remain."
    ],
    [
      "食肉残局点击「捕食」，再点击西谷高亮的「节肢动物（1血）」，体验食肉动物的专属胜利！",
      "Choose Predation and tap the highlighted 1 HP arthropod. You'll win alongside the plants."
    ],
    [
      "🎉 场上仅剩 1 名食肉动物 + 存活植物，触发食肉动物专属胜利，你与存活植物共同获胜！",
      "🎉 Only one carnivore and living plants remain! Carnivore Victory—you win alongside the plants!"
    ],
    [
      "胜利结算 3/4 食肉动物专属胜利",
      "ENDGAME 3/4 · CARNIVORE VICTORY"
    ],
    [
      "残局 4/4 寄生虫胜利",
      "Endgame 4/4 · Parasite Win"
    ],
    [
      "=== 板块一 残局 4/4：寄生虫（寄生虫专属胜利）===",
      "=== Basics 1 · Endgame 4/4: Parasites ==="
    ],
    [
      "寄生虫残局点击「捕食宿主」，再点击西谷高亮的中间宿主「软体动物（1血）」，让场上只剩你与终宿主！",
      "Choose Feed on Host, then select the highlighted 1 HP mollusk in the west valley. You'll be left with only your definitive host."
    ],
    [
      "🎉 场上仅剩唯一寄生虫及其终宿主、中间宿主全灭，达成寄生虫专属胜利！",
      "🎉 Only one parasite and its definitive host remain—Parasite Victory!"
    ],
    [
      "胜利结算 4/4 寄生虫专属胜利（板块一完成！）",
      "ENDGAME 4/4 · PARASITE VICTORY"
    ],
    [
      "下一步将进入板块二：技能教学，让你在无地质干扰的面对面对战中逐一上手核心技能！",
      "Next up: Basics 2 · Core Skills—hands-on drills with no geological interference."
    ],
    [
      "板块二 技能实战教学",
      "BASICS 2 · CORE SKILLS"
    ],
    [
      "第 1 局（植物）：学习种间竞争、根系扩张、光合作用与竞争释放。",
      "Match 1 (Plant): Learn Interspecific Competition, Root Expansion, Photosynthesis, and Competitive Release."
    ],
    [
      "第 2 局（寄生虫）：学习开局繁殖、宿主转换与捕食宿主。",
      "Match 2 (Parasite): Learn Reproduce, Host Switch, and Feed on Host."
    ],
    [
      "第 3 局（食草动物）：学习绝地反击、育幼寄生、防御、心理战、自我清洁与迁徙。",
      "Match 3 (Herbivore): Learn Last Stand, Brood Parasitism, Defend, Psychological Warfare, Self-Grooming, and Migrate."
    ],
    [
      "第 4 局（食肉动物）：学习潜行伏击与捕食，并揭开一个神秘伏笔！",
      "Match 4 (Carnivore): Learn Ambush and Predation—and uncover a twist!"
    ],
    [
      "=== 板块二 第 1/4 局：植物技能教学（无地质环境）===",
      "=== Practice Match 1/4 · Plants ==="
    ],
    [
      "教学设定：你已满足连续 2 回合 ≥ 3 血，根系扩张已解锁！",
      "You kept at least 3 HP for two rounds. Root Expansion is unlocked."
    ],
    [
      "第 1/4 局 植物技能",
      "Match 1/4 · Plant Skills"
    ],
    [
      "技能解析 种间竞争",
      "SKILL · INTERSPECIFIC COMPETITION"
    ],
    [
      "种间竞争只能对同阵营角色发动（植物打植物、食草打食草、食肉打食肉）。双方掷骰：平局各 -1；点数大者 -0.5，点数小者 -1.5。",
      "Challenge a member of your own faction. In a tie, both lose 1 HP. Otherwise the higher roll loses 0.5 HP and the lower roll loses 1.5 HP."
    ],
    [
      "🌱 你(蕨类植物) 发动根系扩张，自身 +1 → 4.5，陪练AI(裸子植物) -1 → 0.5！",
      "🌱 Your fern used Root Expansion (you +1 HP → 4.5, gymnosperm −1 HP → 0.5)."
    ],
    [
      "技能解析 根系扩张",
      "SKILL · ROOT EXPANSION"
    ],
    [
      "根系扩张是植物特有主动技：连续 2 回合血量 ≥ 3 即可解锁，指定另一植物 -1 血、自己 +1 血（冷却 1 回合）。",
      "Plants unlock Root Expansion by staying at 3 HP or above for two rounds. Deal 1 damage to another plant and gain 1 HP. One-round cooldown."
    ],
    [
      "结束主动操作，回合末自动发动光合作用血量 +1。",
      "End your turn and gain 1 HP through Photosynthesis."
    ],
    [
      "步骤 3/3：点击「结束本回合」，触发被动光合作用并观察对手反扑！",
      "Step 3/3 · Choose End Turn to trigger Photosynthesis and watch the AI's move."
    ],
    [
      "☀️ 回合末触发光合作用，你(蕨类植物) 血量 +1 → 5.5",
      "☀️ End-of-round Photosynthesis: your Fern gains +1 → 5.5 HP."
    ],
    [
      "🎲 陪练AI(裸子植物) 孤注一掷发动种间竞争：你 5 点 vs 对方 2 点！你 -0.5 → 5.0，对方 -1.5 → 0 灭绝！",
      "🎲 AI (Gymnosperm) gambles on Interspecific Competition: You 5 vs. AI 2! You −0.5 → 5.0 HP, AI −1.5 → 0 (Extinct)!"
    ],
    [
      "🌿 触发竞争释放：因你曾与灭绝的同阵营物种竞争，血量额外 +2 → 6（满血上限）！",
      "🌿 Competitive Release gives you 2 HP for outlasting a species you competed with. You're at the 6 HP cap."
    ],
    [
      "第 1/4 局胜利 植物技能与竞争释放",
      "MATCH 1/4 WON · PLANTS"
    ],
    [
      "你不仅体验了种间竞争根系扩张光合作用，还在对手灭绝瞬间触发了重要的被动机制——竞争释放！",
      "You used Competition, Root Expansion, and Photosynthesis. When your rival went extinct, you also gained HP through Competitive Release."
    ],
    [
      "植物还拥有释放毒素食肉者寄生特化迁徙与互利共生等丰富策略，实战中悬停按钮即可随时查看。",
      "Plants also have Release Toxin, Carnivory, Parasitic Specialization, Migrate, and Mutualism—hover any button in a real match to read its rules."
    ],
    [
      "第 2/4 局 寄生虫技能",
      "Match 2/4 · Parasite Skills"
    ],
    [
      "=== 板块二 第 2/4 局：寄生虫技能教学（无地质环境）===",
      "=== Practice Match 2/4 · Parasites ==="
    ],
    [
      "开局选项：是否执行繁殖？",
      "Opening Choice · Reproduce?"
    ],
    [
      "步骤 1/3：每回合开始会先弹出繁殖/迁徙开局选项。先点击高亮的「繁殖」体验蓄力回血！",
      "Step 1/3 · Reproduce or Migrate appear at the start of your turn. Choose Reproduce to recover HP next round."
    ],
    [
      "🥚 你(寄生虫) 选择繁殖，放弃本回合其余操作，下回合将回复 +2 血！",
      "🥚 You (Parasite) chose Reproduce, ending your turn to gain +2 HP next round!"
    ],
    [
      "技能解析 开局选项繁殖",
      "OPENING CHOICE · REPRODUCE"
    ],
    [
      "除植物外所有角色都可在回合最开始选择繁殖（下回合 +2 血，直接结束本回合，冷却 2 回合）。",
      "Any non-plant can end its turn to reproduce and gain 2 HP next round. Two-round cooldown."
    ],
    [
      "🦠 你(寄生虫) 发动宿主转换：节肢动物成为新终宿主，原终宿主环节动物转为中间宿主！",
      "🦠 Host Switch: Arthropod becomes your definitive host; Annelid becomes an intermediate host!"
    ],
    [
      "技能解析 宿主转换",
      "SKILL · HOST SWITCH"
    ],
    [
      "宿主转换每 3 回合可使用一次，能帮你把健康的新目标绑定为终宿主，并将原终宿主降级为中间宿主（捕食中间宿主伤害更高，达 -1 血）。",
      "Every three rounds you can choose a new definitive host. The old host becomes an intermediate host, which takes 1 HP damage when you feed."
    ],
    [
      "终宿主是寄生虫得以长久寄生与获胜的依傍，绝不能轻易让终宿主灭绝；而利用宿主转换淘汰残血中间宿主，正是寄生虫的致胜之道！",
      "Keep your definitive host healthy. This time, removing the weakened intermediate host will leave you with the winning board."
    ],
    [
      "🎉 场上仅剩你与终宿主且中间宿主全灭，触发寄生虫专属胜利！",
      "🎉 Only you and your definitive host remain—Parasite Victory!"
    ],
    [
      "第 2/4 局胜利 寄生虫技能掌握",
      "MATCH 2/4 WON · PARASITE"
    ],
    [
      "第 3/4 局 食草动物技能",
      "Match 3/4 · Herbivore Skills"
    ],
    [
      "=== 板块二 第 3/4 局：食草动物技能教学（无地质环境）===",
      "=== Practice Match 3/4 · Herbivores ==="
    ],
    [
      "食肉动物顺位靠前！陪练AI(鸟类) 对你发动了捕食！",
      "Carnivores act first! The practice AI (Bird) attacks you!"
    ],
    [
      "陪练AI(鸟类 食肉) 正在捕食你！食草动物可选择防御或放弃防御发动绝地反击。",
      "The AI Bird is attacking! Herbivores can Defend, or skip defense to trigger Last Stand."
    ],
    [
      "⚡ 你发动绝地反击：自身 -2 → 2 血，陪练AI(鸟类) 未能回血，并解锁针对它的心理战（下回合可用）！",
      "⚡ Last Stand! You −2 → 2 HP. The AI Bird gains no HP, and you unlock Psychological Warfare against it next round!"
    ],
    [
      "技能解析 绝地反击",
      "REACTION · LAST STAND"
    ],
    [
      "以伤换权！阻止对方回血并解锁心理战",
      "Take a hit to deny the predator a meal"
    ],
    [
      "食草动物被捕食时，防御与绝地反击二选一。发动绝地反击虽然自己承受 -2 血，但能让捕食者无法回血，并从下回合起解锁针对该食肉动物的心理战。",
      "When attacked, an herbivore can choose Defend or Last Stand. Last Stand costs 2 HP, prevents the predator from healing, and unlocks Psychological Warfare against it next round."
    ],
    [
      "🥚 你对陪练AI(鸟类) 发动育幼寄生：若第 2 回合你未受伤，将在第 3 回合开始时自身 +2、对方 -1！",
      "🥚 Brood Parasitism planted on AI (Bird): stay unharmed in Round 2 to gain +2 HP and deal −1 HP at the start of Round 3!"
    ],
    [
      "技能解析 育幼寄生",
      "SKILL · BROOD PARASITISM"
    ],
    [
      "已埋下育幼寄生！只要下回合不受伤就能大赚",
      "Now make it through the next round unharmed"
    ],
    [
      "育幼寄生可在任意动物之间发动：只要你在下一回合未受到任何伤害（成功防御免伤也算未受伤），2 回合后就会自动生效：自身 +2 血、目标 -1 血。",
      "Use Brood Parasitism on another animal. If you take no damage throughout the next round, in two rounds you gain 2 HP and the target loses 1 HP. A defense that blocks all damage counts as unharmed."
    ],
    [
      "陪练AI(鸟类) 再次对你发动捕食！",
      "The practice bird attacks again!"
    ],
    [
      "遭到捕食！这次请选择防御",
      "You're under attack. Select Defend."
    ],
    [
      "技能解析 防御",
      "REACTION · DEFEND"
    ],
    [
      "🧠 你对陪练AI(鸟类) 发动心理战，第 3 回合它无法再捕食你！",
      "🧠 Psychological Warfare used on AI (Bird)! It can't attack you in Round 3."
    ],
    [
      "🐣 育幼寄生生效！你血量 +2 → 4，陪练AI(鸟类) -1 → 2！",
      "🐣 Brood Parasitism resolves. You gain 2 HP → 4. The bird loses 1 HP → 2."
    ],
    [
      "🧠 陪练AI(鸟类) 受心理战影响本回合无法捕食，连续 2 回合未觅食触发饥饿 -1 → 1 血！",
      "🧠 Blocked by Psychological Warfare, the AI Bird goes 2 rounds without feeding—Starvation −1 → 1 HP!"
    ],
    [
      "技能联动 心理战 + 育幼寄生 + 饥饿机制",
      "SKILL COMBO · PARASITISM, WARFARE & STARVATION"
    ],
    [
      "你的育幼寄生回复 +2 并打掉对手 1 血，紧接着心理战让对手连续 2 回合无法捕食，触发饥饿再扣 1 血（剩 1 血）！另外，所有动物还拥有自我清洁（下回合防寄生虫捕食）。",
      "Brood Parasitism gave you 2 HP and dealt 1 damage. Psychological Warfare denied your rival a meal twice, costing it another HP through starvation. Animals can also use Self-Grooming to avoid parasite predation next round."
    ],
    [
      "最后一步：体验开局迁徙并获胜",
      "Finish with Migrate"
    ],
    [
      "开局选项：体验迁徙",
      "Opening Choice · Migrate"
    ],
    [
      "🌊 你发动迁徙，获得 3 回合防寄生护盾！",
      "🌊 You used Migrate and gained a 3-round parasite shield!"
    ],
    [
      "🎉 你依靠防御与策略拖垮掠食者，获得通用胜利！",
      "🎉 You outlasted the predator with defense and strategy—Universal Victory!"
    ],
    [
      "第 3/4 局胜利 食草动物技能掌握",
      "MATCH 3/4 WON · HERBIVORES"
    ],
    [
      "第 4/4 局 食肉动物技能",
      "Match 4/4 · Carnivore Skills"
    ],
    [
      "=== 板块二 第 4/4 局：食肉动物技能教学（无地质环境）===",
      "=== Practice Match 4/4 · Carnivores ==="
    ],
    [
      "本局你扮演哺乳类 食肉，面对 5 血的两栖类 食草。",
      "You play a carnivorous mammal facing a 5 HP herbivorous amphibian."
    ],
    [
      "🥷 你暗中对陪练AI(两栖类) 发动了潜行伏击（仅自己可见），下回合捕食将造成致命一击！",
      "🥷 You secretly marked AI (Amphibian) with Ambush (private)—strike next round for massive damage!"
    ],
    [
      "技能解析 潜行伏击",
      "SKILL BREAKDOWN · AMBUSH"
    ],
    [
      "潜行伏击放弃本回合捕食，换取下回合对目标的强力偷袭：固定造成 -3 血、自身 +2 血，并且完全无视对方的防御、绝地反击、鸟类飞行、环节闪避与软体动物贝壳（仅会被心理战打断）。",
      "Ambush trades this round's meal for a stronger hit next round. Deal 3 damage and gain 2 HP, bypassing defenses and dodges. Psychological Warfare can stop it."
    ],
    [
      "🥷 潜行伏击爆发！你对陪练AI(两栖类) 造成 3 点破防伤害（5 → 2），自身回复 +2 → 6！",
      "🥷 Ambush hits! You deal 3 armor-piercing damage to AI (Amphibian) (5 → 2 HP) and heal +2 → 6 HP!"
    ],
    [
      "效果解析 伏击爆发",
      "OUTCOME · AMBUSH"
    ],
    [
      "潜行伏击直接打掉对手 3 点血量且让你回到满血 6 点。下回合伏击处于冷却中，我们用一次普通捕食试试看会发生什么！",
      "Ambush dealt 3 damage and brought you to the 6 HP cap. It's on cooldown next round, so try ordinary Predation."
    ],
    [
      "🐺 你(哺乳类) 普通捕食陪练AI(两栖类 脊椎动物)，触发哺乳类天赋伤害 +1，共造成 -2 血 → 0 灭绝！",
      "🐺 Your Mammal attacks AI (Amphibian · Vertebrate). Talent (+1 vs. Vertebrates) deals −2 → 0 HP (Extinct)!"
    ],
    [
      "悬念伏笔 板块二完成！",
      "BASICS 2 COMPLETE · ONE MORE QUESTION"
    ],
    [
      "此前几次普通捕食操作都是令对方 -1 血，但刚才你扮演的哺乳类并没有使用潜行伏击，却通过普通捕食直接让两栖类（脊椎动物）掉了 2 血并瞬间灭绝！\n\n为什么哺乳类捕食脊椎动物会导致伤害 +1？这就涉及到各个物种特有的天赋与开局随机分配的属性了！",
      "Ordinary predation usually deals 1 HP damage. But your mammal just took out a 2 HP vertebrate with a single normal attack.\n\nMammals deal 1 extra damage to vertebrates. That's a species talent. Each species has its own, along with two randomly assigned starting traits."
    ],
    [
      "此前几次普通捕食操作都是令对方 -1 血，但刚才你扮演的哺乳类并没有使用潜行伏击，却通过普通捕食直接让两栖类（脊椎动物）掉了 2 血并瞬间灭绝！",
      "Earlier ordinary attacks dealt 1 damage. Yet your Mammal didn't use Ambush and still dealt 2 damage to the Amphibian (a Vertebrate), wiping it out!"
    ],
    [
      "为什么哺乳类捕食脊椎动物会导致伤害 +1？这就涉及到各个物种特有的天赋与开局随机分配的属性了！",
      "Why did your Mammal deal +1 damage to a Vertebrate? That's where species Talents and starting Traits come in!"
    ],
    [
      "典型天赋实操 1/4 两栖与哺乳",
      "Talent Drill 1/4 · Amphibian & Mammal"
    ],
    [
      "=== 板块三 物种天赋与属性：演练 1/4（两栖类 & 哺乳类）===",
      "=== Basics 3 · Talent Drill 1/4 (Amphibian & Mammal) ==="
    ],
    [
      "板块三 物种天赋与属性",
      "BASICS 3 · TALENTS & TRAITS"
    ],
    [
      "《竞生岛》共有 12 种生物，你无需死记硬背——随时将鼠标悬停在任意物种卡牌或技能按钮上（手机端点击卡牌/长按技能），就能立刻查看完整天赋与规则！\n\n先揭晓刚才的伏笔：哺乳类捕食脊椎动物伤害 +1，而两栖类捕食无脊椎动物伤害 +1。现在你扮演两栖类，亲自试试捕食 2 血的无脊椎动物（节肢动物）！",
      "Hover over any species card or skill to read its talent and rules. On mobile, tap the card or hold the skill.\n\nMammals deal 1 extra damage to vertebrates. Amphibians deal 1 extra damage to invertebrates. You're an amphibian now. Try attacking the 2 HP arthropod."
    ],
    [
      "先揭晓刚才的伏笔：哺乳类捕食脊椎动物伤害 +1，而两栖类捕食无脊椎动物伤害 +1。现在你扮演两栖类，亲自试试捕食 2 血的无脊椎动物（节肢动物）！",
      "Mammals deal 1 extra damage to vertebrates. Amphibians deal 1 extra damage to invertebrates. Switch to the amphibian and attack the 2 HP arthropod."
    ],
    [
      "🐸 你(两栖类) 触发天赋捕食无脊椎伤害+1，对节肢动物造成 -2 血直接淘汰！",
      "🐸 Your amphibian dealt 2 HP to the arthropod. It went extinct!"
    ],
    [
      "典型天赋实操 2/4 爬行类羊膜卵",
      "Talent Drill 2/4 · Reptile Amniotic Egg"
    ],
    [
      "天赋解析 爬行类【羊膜卵】",
      "TALENT · REPTILE AMNIOTIC EGG"
    ],
    [
      "只要爬行类血量降到 ≤ 2（无论是否在自己回合内），都会弹出孵化羊膜卵选项，一次性回复 +3 血（整局限 1 次）。",
      "At 2 HP or less, a reptile can hatch its amniotic egg to gain 3 HP, even during another species' turn. Once per match."
    ],
    [
      "下一个天赋：软体动物贝壳",
      "Next Talent · Shell"
    ],
    [
      "典型天赋实操 3/4 软体动物贝壳",
      "Talent Drill 3/4 · Mollusk Shell"
    ],
    [
      "=== 天赋演练 3/4：软体动物贝壳===",
      "=== Talents 3/4 · Shell ==="
    ],
    [
      "上一回合你未受到任何伤害，软体动物自动制造了贝壳护盾（卡牌上可见“贝壳”徽章）。",
      "You took no damage last round, so your Mollusk grew a Shell (look for the Shell badge on your card)."
    ],
    [
      "天赋演练 3/4 软体动物贝壳",
      "TALENTS 3/4 · MOLLUSK SHELL"
    ],
    [
      "软体动物只要本回合未受到任何伤害，回合末就会自动造出一枚贝壳，在下回合免费抵御任意一次伤害（包括捕食、地质灾害或瘟疫！仅潜行伏击可绕过，且贝壳会保留）。\n\n点击下方按钮，看陪练 AI 攻击你的贝壳会发生什么！",
      "A mollusk that takes no damage all round grows a Shell at the end. It blocks one hit next round, including a disaster or plague. Ambush bypasses the Shell, leaving it intact.\n\nContinue to see what happens when the practice AI attacks."
    ],
    [
      "软体动物只要本回合未受到任何伤害，回合末就会自动造出一枚贝壳，在下回合免费抵御任意一次伤害（包括捕食、地质灾害或瘟疫！仅潜行伏击可绕过，且贝壳会保留）。",
      "An unharmed mollusk grows a Shell at the end of the round. It blocks one hit the next round, including an event or plague. Ambush bypasses it, leaving it intact."
    ],
    [
      "🐚 陪练AI(鸟类) 发动捕食，你的软体动物触发贝壳完全抵御了本次伤害！（0 伤害）",
      "🐚 The AI Bird attacks, and your Mollusk's Shell blocks all damage! (0 damage)"
    ],
    [
      "效果验证 贝壳挡伤成功",
      "OUTCOME · SHELL"
    ],
    [
      "只要下一回合你再次保持不受伤，软体动物又会重新造出新贝壳。接下来看看植物界最极端的两位代表：被子植物与苔藓！",
      "Stay unharmed again and you'll grow another Shell. Next up, the angiosperm and the moss."
    ],
    [
      "典型天赋实操 4/4 被子植物与苔藓",
      "Talent Drill 4/4 · Angiosperm & Moss"
    ],
    [
      "点击「种间竞争」→ 选中「苔藓（3血）」，检验被子植物种间竞争伤害翻倍的威力！",
      "Choose Interspecific Competition and target the 3 HP moss to see what an angiosperm can do."
    ],
    [
      "天赋解析 被子植物 & 苔藓",
      "TALENTS · ANGIOSPERM AND MOSS"
    ],
    [
      "被子植物种间竞争伤害翻倍且被捕食 25% 免伤，但代价是瘟疫伤害翻倍；而苔藓在有其他植物竞争时每回合自动 -0.5 血，却能免疫除西伯利亚火山外几乎所有地质灾害！",
      "Angiosperms deal double competition damage, have a 25% chance to avoid predation damage, and take double plague damage. Moss loses 0.5 HP per round while other plants survive, but is immune to geological damage except the Siberian Traps."
    ],
    [
      "基础三 开局随机属性（共 4 组互斥对）",
      "BASICS 3 · STARTING TRAITS"
    ],
    [
      "关联休伦冰河期与古新世始新世极热事件的免疫或加重伤害。",
      "Changes damage from the Huronian Ice Age and Paleocene–Eocene Thermal Maximum."
    ],
    [
      "关联卡尼期洪积事件与石炭纪雨林崩溃事件的免疫或加重伤害。",
      "Modifies damage from Carnian Pluvial and Rainforest Collapse."
    ],
    [
      "关联大氧化事件与泥盆纪海洋富营养化事件的伤害判定。",
      "Modifies damage from Great Oxidation and Devonian Anoxia."
    ],
    [
      "关联早三叠世生物复苏事件（r策略 +1.5，无此组 +0.5）与大奥陶纪生物辐射事件（K策略 +1.5，无此组 +0.5）。",
      "r-Strategy gives 1.5 HP in Triassic Recovery. K-Strategy gives 1.5 HP in Ordovician Radiation. Species without either gain 0.5 HP in both events."
    ],
    [
      "生态学核心概念r/K选择理论：r策略生物（如蒲公英、蝗虫、鼠类）繁殖极快、世代短，擅长在大灭绝后的空旷环境中迅速扩张；K策略生物（如大象、鲸、大型乔木）繁殖慢但竞争力强、寿命长，擅长在稳定饱和的生态系统中占据优势生态位。",
      "Core ecology concept — r/K Selection Theory: r-strategists (such as dandelions, locusts, and mice) reproduce rapidly with short generations, excelling at colonizing empty habitats after mass extinctions; K-strategists (such as elephants, whales, and large trees) reproduce slowly but are long-lived strong competitors that dominate stable, saturated ecosystems."
    ],
    [
      "环境演化 1/4 地质年代",
      "Environment 1/4 · Geological Period"
    ],
    [
      "本局你扮演苔藓（隐藏属性：耐寒、喜干），同场展示 AI 哺乳类（耐寒）与 AI 蕨类植物（耐热）。",
      "You play Moss (Cold-Tol., Arid-Adapt), alongside AI Mammal (Cold-Tol.) and AI Fern (Heat-Tol.)."
    ],
    [
      "板块四 地质年代、事件与瘟疫",
      "BASICS 4 · ENVIRONMENT"
    ],
    [
      "本局你扮演苔藓，携带属性「耐寒 + 喜干」。为了方便观察，我们暂时公开了同场 AI 的属性。下面你将依次亲身经历：地质年代、冰河期、西伯利亚火山大爆发与随机瘟疫！",
      "You're Moss with Cold-Tol. and Arid-Adapt. We've revealed the AI's traits for this drill. You'll see a geological period, an ice age, the Siberian Traps, and a plague."
    ],
    [
      "⏳ 地质年代刷新：白垩纪！受惠物种哺乳类血量 +1 → 5！",
      "⏳ Geological Period: Cretaceous! Favored species Mammal gains +1 → 5 HP!"
    ],
    [
      "环境解析 1/4 地质年代",
      "ENVIRONMENT 1/4 · GEOLOGICAL PERIOD"
    ],
    [
      "白垩纪降临，哺乳类获得 +1 血增益！",
      "Cretaceous · Mammal +1 HP"
    ],
    [
      "环境演化 2/4 属性与冰河期",
      "Environment 2/4 · Traits & Ice Age"
    ],
    [
      "❄️ 地质事件触发：休伦冰河期！你(耐寒)与哺乳类(耐寒)免疫；蕨类植物(耐热) 受到 -1.5 血重创 → 2.5！",
      "❄️ Huronian Ice Age. Your moss and the mammal are immune through Cold-Tol. The heat-tolerant fern loses 1.5 HP → 2.5."
    ],
    [
      "耐寒免疫 耐热 -1.5",
      "Cold-Tol. Immune · Heat-Tol. −1.5"
    ],
    [
      "环境解析 2/4 开局属性 × 地质事件",
      "ENVIRONMENT 2/4 · TRAITS"
    ],
    [
      "这就是开局随机属性的核心作用：面对休伦冰河期，拥有「耐寒」属性直接免疫，无耐寒者 -1 血，而拥有相反属性「耐热」者会受到更严重的 -1.5 血惩罚！同理，喜湿/喜干对应卡尼期洪积，高氧/低氧对应大氧化与富营养化事件。",
      "Cold-Tol. blocks Huronian Ice Age damage. Heat-Tol. takes 1.5 damage, and species with neither lose 1 HP. Moisture traits matter in the Carnian Pluvial. Oxygen traits matter in Great Oxidation and Devonian Anoxia."
    ],
    [
      "环境演化 3/4 苔藓与西伯利亚火山",
      "Environment 3/4 · Moss & Siberian Traps"
    ],
    [
      "🌋 地质事件触发：西伯利亚火山大爆发！食肉动物(哺乳类) -1 → 4；你的苔藓血量骤降至 25% 向上取整（4 → 1）！",
      "🌋 Siberian Traps erupted. Mammal −1 HP → 4. Moss fell to 25% HP, rounded up (4 → 1)."
    ],
    [
      "食肉 -1 苔藓 4→1",
      "Carnivores −1 · Moss 4 → 1"
    ],
    [
      "环境解析 3/4 物种天赋 × 地质灾变",
      "ENVIRONMENT 3/4 · SPECIES TALENTS"
    ],
    [
      "环境演化 4/4 随机瘟疫",
      "Environment 4/4 · Random Plagues"
    ],
    [
      "☣️ 第 3 回合随机瘟疫爆发：植物瘟疫！你(苔藓) 血量 -1 → 1；AI-蕨类因天赋免疫植物瘟疫毫发无伤！",
      "☣️ Round 3 Plague: Plant Plague! You (Moss) −1 → 1 HP; AI-Fern is immune via its talent!"
    ],
    [
      "你已经掌握了四大胜利条件、基础技能、物种天赋、4 组随机属性（含 r/K 策略）与地质灾变。接下来推荐体验进阶教程（3 关，与基础篇零重叠）：掌握习得防线、互利共生与连续多回合 9 人残局实战！",
      "You've seen the four endgames, core skills, talents, traits, and geological events. The three advanced lessons cover learned defenses, mutualism, and a nine-player endgame."
    ],
    [
      "进阶一 1/3 释放毒素与食肉者",
      "Advanced 1 (1/3) · Release Toxin & Carnivory"
    ],
    [
      "进阶一 1/3 植物习得防线（释放毒素 & 食肉者）",
      "ADVANCED 1 · RELEASE TOXIN AND CARNIVORY"
    ],
    [
      "基础篇已学过核心主动技，进阶篇专攻高阶习得技能与阵营蜕变。现在陪练AI(爬行类)正要捕食你，且此前已对你造成过 1 点伤害——此时你可以主动承受 2 伤来发动释放毒素，同时顺势满足「累计受同动物 ≥3 伤」解锁食肉者！",
      "The practice reptile has already dealt you 1 damage. Accept 2 more to learn Release Toxin. At 3 total damage from the same animal, you also unlock Carnivory."
    ],
    [
      "接受捕食，触发释放毒素抉择",
      "Take the Attack"
    ],
    [
      "当前血量：4。是否发动释放毒素？（本次承受 2 点伤害，习得针对「爬行类」的毒素，后续再被其捕食可反伤并禁捕 1 次；同时累计伤害达 3 点将解锁食肉者！）",
      "HP: 4. Use Release Toxin? Take 2 damage now to learn a Toxin against Reptile (retaliates and blocks its next attack), while reaching 3 cumulative damage to unlock Carnivory!"
    ],
    [
      "🧪 发动释放毒素（受 2 伤并习得）",
      "🧪 Learn Release Toxin (Take 2 HP)"
    ],
    [
      "在弹窗中选择「发动释放毒素」，同时习得毒素并解锁食肉者！",
      "Choose Release Toxin in the dialog to learn the toxin and unlock Carnivory!"
    ],
    [
      "本步请点击「发动释放毒素」体验习得反制",
      "Tap Learn Release Toxin to proceed."
    ],
    [
      "🧪 你发动释放毒素（4→2），习得针对爬行类的毒素，并累计受其伤害 ≥3 解锁食肉者！",
      "🧪 Release Toxin (4 → 2 HP)! Learned Toxin vs. Reptile and reached 3+ cumulative damage—Carnivory unlocked!"
    ],
    [
      "习得毒素并解锁食肉者",
      "Toxin Learned & Carnivory Unlocked"
    ],
    [
      "🪴 你发动食肉者捕食反咬爬行类！目标 -1 → 3，自身 +1 → 3（当回合暂停光合）！",
      "🪴 Carnivory! You bit back at the Reptile: target −1 → 3 HP, you +1 → 3 HP (Photosynthesis paused this round)!"
    ],
    [
      "进阶一 2/3 抗寄生防线与寄生特化",
      "Advanced 1 (2/3) · Anti-Parasite Defenses"
    ],
    [
      "面对寄生虫骚扰，你可以通过自我清洁卡死对方回血节奏，并依靠免疫防御将其彻底驱逐！",
      "Self-Grooming can deny a parasite its meal. Immune Defense can clear it from your body."
    ],
    [
      "点击「自我清洁」，观察自己获得清洁护盾，让寄生虫下回合无从下口！",
      "Choose Self-Grooming to gain the Grooming shield and block the parasite next round!"
    ],
    [
      "🧼 你发动自我清洁！第 5 回合将完全免疫寄生虫捕食！",
      "🧼 Self-Grooming active! Immune to parasite predation in Round 5!"
    ],
    [
      "进阶一 3/3 寄生防线与阵营蜕变速览",
      "ADVANCED 1 · PARASITE DEFENSE AND SPECIALIZATION"
    ],
    [
      "除了刚演练的释放毒素食肉者自我清洁，实战中还有以下关键寄生交互：",
      "You've tried Release Toxin, Carnivory, and Self-Grooming. Here are more ways species can respond to parasites."
    ],
    [
      "免疫防御（动物被动）：被同一寄生虫累计造成 ≥2 伤后习得；此后每次被其捕食后有 50% 概率将其彻底清除。若该寄生虫仍存活，之后仍可再次指定你为宿主。",
      "Immune Defense (Animal Passive): Learned after 2+ cumulative damage from the same parasite. Each future attack has a 50% chance to purge it (if alive, it can re-target you later)."
    ],
    [
      "天然驱虫剂（植物被动）：被寄生虫捕食后 25% 习得；此后被吸时自己仅 -0.5，寄生虫不加血反而 -0.5。",
      "Natural Repellent · Each parasite attack has a 25% chance to teach it. Subsequent attacks by that parasite cost both you and the parasite 0.5 HP."
    ],
    [
      "寄生特化（植物主动）：第 3 回合起，若植物生态繁荣无望，可在主动操作前直接蜕变为寄生虫（如菟丝子），立刻选定宿主（全场限 1 次，繁荣永久失效）。",
      "Parasitic Specialization (Plant Active): From Round 3, if Ecological Prosperity is out of reach, transform into a parasite (like dodder) before acting and pick a host (1 per match; disables Prosperity)."
    ],
    [
      "宿主继任（寄生虫主动）：当终宿主灭绝且仍有存活中间宿主时，下回合必须将一名中间宿主扶正为新终宿主。",
      "Host Succession (Parasite Active): When your definitive host dies while intermediate hosts survive, promote an intermediate host next round."
    ],
    [
      "进阶二 1/2 互利共生结盟",
      "Advanced 2 (1/2) · Mutualism Pacts"
    ],
    [
      "进阶二 1/2 兼性 vs 专性互利共生",
      "ADVANCED 2 · FACULTATIVE AND OBLIGATE MUTUALISM"
    ],
    [
      "兼性互利共生：每回合开始双方各 +0.5 血；一方死亡另一方 -2 血；双方互攻即刻破裂。植物共生期间暂停光合与寄生特化，解除后恢复。",
      "Facultative Mutualism: Both gain +0.5 HP each round. If one dies, the other loses 2 HP. Attacking each other breaks it. Plants pause Photosynthesis and Parasitic Specialization while bonded."
    ],
    [
      "专性互利共生：每回合开始各 +0.5 血，不可互攻也不可主动解除；双方同生共死，且共享胜利判定（场上仅剩双方或任意一方达胜即共赢；若 ≥2 对同时达标须待仅剩唯一一对）。",
      "Obligate Mutualism: Both gain +0.5 HP each round; cannot attack each other or cancel. Live, die, and win together (if 2+ pairs qualify, wait until one pair remains)."
    ],
    [
      "🤝 AI-裸子植物同意了你的专性互利共生邀约！下回合起双方每回合各 +0.5 血并共享胜利！",
      "🤝 The gymnosperm accepted. Starting next round, you each gain 0.5 HP and share victory."
    ],
    [
      "进阶二 2/2 似然竞争",
      "Advanced 2 (2/2) · Apparent Competition"
    ],
    [
      "AI-食肉(鸟类) 刚刚成功捕食了你（你的血量降至 2.5），触发了食草/植物专属的似然竞争！",
      "The AI bird attacked you. Your HP fell to 2.5, so you can now trigger Apparent Competition."
    ],
    [
      "进阶二 2/2 似然竞争（祸水东引）",
      "ADVANCED 2 · APPARENT COMPETITION"
    ],
    [
      "当植物或食草动物被成功捕食且仍存活时，会立刻触发似然竞争：你可以免费指定一名当前血量 ≥ 自己的同阵营角色，使其血量 -1！这是压制高血量同行滚雪球的神技。",
      "If you survive a successful attack as a plant or herbivore, choose a faction ally with at least as much HP as you. Apparent Competition deals it 1 HP without spending an action."
    ],
    [
      "生态学中“似然竞争”指两种猎物共享同一捕食者：捕食者因捕食一方而种群壮大，间接导致另一方也承受更强的捕食压力。",
      "In ecology, Apparent Competition occurs when two prey species share the same predator: feeding on one boosts the predator's population, indirectly increasing predation pressure on the other."
    ],
    [
      "触发似然竞争打击高血量同行",
      "Use Apparent Competition"
    ],
    [
      "触发似然竞争！",
      "Apparent Competition Available"
    ],
    [
      "⚡ 你发动似然竞争！AI-同行食草(环节动物) 血量 -1 → 3！",
      "⚡ Apparent Competition! AI-Rival Herbivore (Annelid) loses 1 HP → 3!"
    ],
    [
      "接下来进入进阶终章——9 人残局多回合协同剧本！讲解窗将停靠在角落不遮挡岛屿，你可以一边随时观察全场 9 名角色的血量与羁绊，一边连续操作 3 个完整回合，与 AI 协同配合逆转夺冠！",
      "Play three full rounds of a nine-player endgame. The explanation moves to the corner so you can keep an eye on every species and alliance."
    ],
    [
      "进阶三 第6回合：结盟与削弱同行",
      "Advanced 3 · Round 6: Ally & Weaken Rival"
    ],
    [
      "观察全场：北岸寄生虫唯一宿主是东崖AI-食肉对手(爬行类)；西谷仅剩 1 只AI-独苗食草(两栖类，2血)。",
      "The north-shore parasite has one host, the rival reptile on the east cliffs. The amphibian in the west valley is the last herbivore, at 2 HP."
    ],
    [
      "进阶三 第 6 回合局势研判（全场无遮挡）",
      "ADVANCED 3 · ROUND 6"
    ],
    [
      "你是哺乳类(食肉，4血)，捕食脊椎动物伤害+1，现在一口就能吃死西谷AI-独苗食草(两栖类，2血)。但场上还有AI-食肉对手与AI-寄生虫——若此刻杀光食草，无法直接获胜，反而会触发 3 回合食肉生态崩溃！\n\n破局思路：① 先与南林健康植物AI-蕨类盟友结成兼性共生（保血量、稳住植物共赢线）；② 用种间竞争压低AI-食肉对手血量，伺机一石二鸟带走寄生虫！",
      "You're a 4 HP mammal. Your bonus damage could finish the 2 HP amphibian in one bite. But with another carnivore and a parasite still on the island, eliminating the last herbivore starts the three-round collapse timer.\n\nForm Facultative Mutualism with the fern to keep your HP up. Then use Interspecific Competition to weaken the rival carnivore and leave the parasite without a host."
    ],
    [
      "你是哺乳类(食肉，4血)，捕食脊椎动物伤害+1，现在一口就能吃死西谷AI-独苗食草(两栖类，2血)。但场上还有AI-食肉对手与AI-寄生虫——若此刻杀光食草，无法直接获胜，反而会触发 3 回合食肉生态崩溃！",
      "You're a 4 HP mammal and could take out the 2 HP amphibian in one bite. The other carnivore and the parasite are still alive. Removing the herbivore now would start the collapse timer."
    ],
    [
      "破局思路：① 先与南林健康植物AI-蕨类盟友结成兼性共生（保血量、稳住植物共赢线）；② 用种间竞争压低AI-食肉对手血量，伺机一石二鸟带走寄生虫！",
      "Form Facultative Mutualism with the fern. Then use Interspecific Competition to weaken the carnivore. Its extinction can take the parasite with it."
    ],
    [
      "🤝 AI-蕨类盟友看准了食肉+植物共赢前景，欣然同意与你结成兼性互利共生！",
      "🤝 AI-Fern Ally sees the shared carnivore-plant win ahead and happily accepts Facultative Mutualism!"
    ],
    [
      "🌲 AI-裸子植物回合末触发光合作用回血 +1 → 4。",
      "🌲 The gymnosperm gained 1 HP from Photosynthesis → 4."
    ],
    [
      "进阶三 第7回合：一石二鸟连锁清场",
      "Advanced 3 · Round 7: Two Birds, One Stone"
    ],
    [
      "🌋 触发西伯利亚火山大爆发：所有食肉动物 -1 血（你 4→3，AI-食肉对手 2→1 进入斩杀线）！",
      "🌋 Siberian Traps! All carnivores −1 HP (you 4 → 3, AI-Carnivore Rival 2 → 1, in lethal range)!"
    ],
    [
      "你 4→3 对手食肉 2→1",
      "You 4 → 3 · Rival 2 → 1"
    ],
    [
      "进阶三 第 7 回合战机出现（全场无遮挡）",
      "ADVANCED 3 · ROUND 7"
    ],
    [
      "看岛屿东崖和北岸：火山爆发 + 寄生虫吸血，把AI-食肉对手压到了 0.5 血！\n\n此刻只要对它发动种间竞争：无论掷骰输赢，对手至少扣 0.5 血必定灭绝！而且将同时引爆双重连锁：① 同为脊椎动物且曾种间竞争的你触发竞争释放 +2 血；② 北岸AI-寄生虫失去唯一宿主，立刻连带淘汰！",
      "The eruption and the parasite's feeding have left the rival carnivore at 0.5 HP.\n\nInterspecific Competition deals at least 0.5 damage whatever you roll. You gain 2 HP from Competitive Release because you've competed before, and the parasite goes extinct when it loses its only host."
    ],
    [
      "看岛屿东崖和北岸：火山爆发 + 寄生虫吸血，把AI-食肉对手压到了 0.5 血！",
      "The eruption and the parasite have left your carnivore rival at 0.5 HP."
    ],
    [
      "此刻只要对它发动种间竞争：无论掷骰输赢，对手至少扣 0.5 血必定灭绝！而且将同时引爆双重连锁：① 同为脊椎动物且曾种间竞争的你触发竞争释放 +2 血；② 北岸AI-寄生虫失去唯一宿主，立刻连带淘汰！",
      "Competition deals at least 0.5 damage whatever you roll. You'll gain 2 HP from Competitive Release, and the parasite goes extinct when it loses its only host."
    ],
    [
      "✨ 触发竞争释放：曾与对手种间竞争的你回复 +2 血 → 4.5！",
      "✨ Competitive Release: You competed with the rival, gaining +2 → 4.5 HP!"
    ],
    [
      "进阶三 第8回合：终局收割共赢",
      "Advanced 3 · Round 8: Final Strike"
    ],
    [
      "进阶三 第 8 回合终局时刻（全场无遮挡）",
      "ADVANCED 3 · ROUND 8"
    ],
    [
      "现在看看整个生态岛：东崖只剩你 1 名食肉动物，北岸寄生虫已出局，南林 2 株植物非常健康，西谷AI-独苗食草(两栖类)仅剩 2 血。\n\n你的哺乳类天赋对脊椎动物造成 2 点伤害！点击「捕食」并悬停/长按独苗食草，可以看到直接血量模拟「2 → 0 (-2)」，点击确认即刻达成食肉动物专属胜利！",
      "You're the last carnivore. The parasite is gone, both plants are healthy, and the last herbivore is a 2 HP amphibian.\n\nSelect Predation and preview the target. Your mammal deals 2 damage to vertebrates, so the preview shows 2 → 0. Confirm the attack to win with the plants."
    ],
    [
      "现在看看整个生态岛：东崖只剩你 1 名食肉动物，北岸寄生虫已出局，南林 2 株植物非常健康，西谷AI-独苗食草(两栖类)仅剩 2 血。",
      "You're the last carnivore. The parasite is gone, both plants are healthy, and the last herbivore has 2 HP."
    ],
    [
      "你的哺乳类天赋对脊椎动物造成 2 点伤害！点击「捕食」并悬停/长按独苗食草，可以看到直接血量模拟「2 → 0 (-2)」，点击确认即刻达成食肉动物专属胜利！",
      "Select Predation and preview the amphibian. Your mammal deals 2 damage to vertebrates, so the preview shows 2 → 0. Confirm to win with the plants."
    ],
    [
      "🏆 哺乳类一击 -2 斩杀最后一只食草动物！你与南林盟友 AI-蕨类、AI-裸子共同达成食肉动物专属胜利！",
      "🏆 Your mammal dealt the final 2 HP. You win alongside the fern and gymnosperm."
    ],
    [
      "脊索爆发 撕裂浊流！",
      "Notochord Burst · Break Through the Current"
    ],
    [
      "全齿虫发来兼性互利共生邀请",
      "Omnidens amplus offers Facultative Mutualism"
    ],
    [
      "巨型掠食者全齿虫突然放缓游速，向你发出友善的信号：它提议与你达成兼性互利共生（每回合双方各 +0.5 血），让你帮它清理身旁的残渣，换取互不侵犯。你要接受吗？",
      "The giant predator Omnidens amplus slows down and signals a truce: Facultative Mutualism (+0.5 HP each round). Clean up scraps around it, and it won't eat you. Accept?"
    ],
    [
      "🤝 你接受了全齿虫的兼性互利共生邀请，游向这头巨型掠食者……",
      "🤝 You accept Omnidens's offer of Facultative Mutualism and swim closer…"
    ],
    [
      "你警惕地甩尾后退，果断拒绝了全齿虫的兼性互利共生邀请——全齿虫失望地合上了满口利齿。",
      "You flick your tail back and decline. Omnidens snaps its toothy mouth shut in disappointment."
    ],
    [
      "潜行伏击命中",
      "Ambush hit"
    ],
    [
      "突发灾变 海底浊流",
      "Submarine Turbidity Current"
    ],
    [
      "奇虾、全齿虫各 −3 血 太阳女神螺、三叶虫幸免",
      "Anomalocaris & Omnidens −3 HP each · Helcionella & Trilobite unharmed"
    ],
    [
      "你(昆明鱼) 选择了繁殖，下回合开始时血量 +2。",
      "You chose Reproduce. Gain 2 HP at the start of the next round."
    ],
    [
      "=== 寒武纪 5.18 亿年前 澄江浅海 ===",
      "=== Cambrian · 518 Ma · Chengjiang Shallows ==="
    ],
    [
      "你作为早期脊索动物昆明鱼诞生，初始携带进化特征【脊索】。",
      "You begin as the early chordate Myllokunmingia fengjiaoa, carrying the Notochord trait."
    ],
    [
      "寒武纪 澄江浅海",
      "Cambrian · Chengjiang Shallows"
    ],
    [
      "进化特征 原始脊椎已由脊索进化升级，将继承至下一地质年代（奥陶纪/志留纪）。",
      "[Trait · Primitive Spine] Evolved from Notochord; carries over into the Ordovician and Silurian."
    ],
    [
      "进化特征 脊索昆明鱼体内柔韧的弹性中轴，浊流中可爆发高速摆尾，并在后续回合缓冲潜行伏击冲击（通关后将进化为【原始脊椎】）。",
      "[Trait · Notochord] A flexible elastic rod along your back. Outswims the turbidity current and cushions Ambush hits to −2 HP. Evolves into Primitive Spine on clear."
    ],
    [
      "海底浊流 错误选项图鉴",
      "Turbidity Current · Wrong Choices"
    ],
    [
      "第一关 寒武纪浅海：脊椎初生",
      "Chapter 1 · Cambrian Shallows: First Backbones"
    ],
    [
      "寒武纪海洋霸主；擅长潜行伏击，对无硬壳目标具压倒性杀伤",
      "Cambrian apex predator. Its Ambush hits unarmored prey especially hard."
    ],
    [
      "单机剧情模式 难度提示",
      "STORY MODE · DIFFICULTY"
    ],
    [
      "寒武纪 5.18 亿年前 澄江浅海",
      "CAMBRIAN · 518 MILLION YEARS AGO · CHENGJIANG"
    ],
    [
      "你的身份是一条身长不足 3 厘米的昆明鱼。虽然你没有利爪、没有硬壳，甚至还没有真正的脊椎，但作为澄江生物群的代表生命之一，你却是现代所有脊椎动物的祖先之一。",
      "You're Myllokunmingia fengjiaoa, a fish less than 3 cm long. No claws. No shell. You don't even have a proper backbone. Yet this little member of the Chengjiang Biota is an early branch of the vertebrate family tree."
    ],
    [
      "已加入进化特征栏（与天赋、属性并列显示）",
      "Added to Evolutionary Traits, next to Talents and Hidden Traits."
    ],
    [
      "⚠ 寄生锁定你的种群持续繁盛（连续保持高血量），吸引了原始寄生蠕虫的注意！它执行宿主转换寄生到了你身上，此后每回合都将吸取你的生机（-0.5 血）！",
      "⚠ HOST SWITCH · Your population has been thriving, and the parasitic tubeworm noticed. You're its new host. Lose 0.5 HP each round."
    ],
    [
      "第 2 回合 奇虾潜行伏击命中！",
      "ROUND 2 · ANOMALOCARIS AMBUSH"
    ],
    [
      "第 3 回合末 演化危机警告",
      "END OF ROUND 3 · CRISIS AHEAD"
    ],
    [
      "第 4 回合 突发自然灾变",
      "ROUND 4 · DISASTER"
    ],
    [
      "绝境逆转 脊索响应！",
      "AGAINST THE ODDS · NOTOCHORD ACTIVATED"
    ],
    [
      "点亮【脊索】  高速摆尾冲出浊流",
      "Activate Notochord"
    ],
    [
      "脊索像一张拉满的弹性长弓骤然回弹，带动全身肌节爆发出远超同代生物的冲刺推力，让你安然冲出浊流边缘！\n\n你第一次认识到背后的这根脊索蕴藏着巨大潜力，并且学会了在危机降临时激活它以保命。你的爆发力在同时代生物中处于前列，因此，在接下来的第 5–10 回合里，当你面对潜行伏击的捕食者时，你受到的伤害会更小（仅 -2 血，而非 -3 或 -4 血）。\n\n遭到重创的奇虾与全齿虫被迫停止追击，本回合双双选择了繁殖休整。趁现在喘一口气，准备迎接自由生存博弈吧！",
      "Your notochord springs back like a drawn bow. Waves of muscle contractions rocket you out of the current.\n\nYou've learned to use that burst of speed under pressure. In Rounds 5–10, an incoming Ambush deals only 2 HP of damage instead of 3 or 4.\n\nBattered by the current, Anomalocaris and Omnidens amplus both call off the hunt and reproduce this round. Catch your breath. From here on, survival is up to you."
    ],
    [
      "遭到重创的奇虾与全齿虫被迫停止追击，本回合双双选择了繁殖休整。趁现在喘一口气，准备迎接自由生存博弈吧！",
      "Battered by the current, Anomalocaris and Omnidens amplus both call off the hunt and reproduce this round. Catch your breath. From here on, survival is up to you."
    ],
    [
      "脊索爆发 潜力触顶",
      "NOTOCHORD · LIMIT REACHED"
    ],
    [
      "第 5 回合 自由生存开启！你已学会借【脊索】爆发卸力，面对潜行伏击时仅受 -2 血伤害。稳健繁殖与摄食菌藻，撑完第 10 回合即获胜！",
      "Round 5 · You're on your own. Incoming Ambushes now deal 2 HP. Keep feeding and reproducing. Survive Round 10 to win."
    ],
    [
      "演化支系中断 第 2 回合",
      "LINEAGE LOST · ROUND 2"
    ],
    [
      "演化支系中断 第 3 回合",
      "LINEAGE LOST · ROUND 3"
    ],
    [
      "演化支系中断 跨物种外交翻车",
      "LINEAGE LOST · DIPLOMACY GONE WRONG"
    ],
    [
      "演化支系中断 能量枯竭",
      "Lineage Ended · Starvation"
    ],
    [
      "寒武纪通关 浅海存续",
      "CAMBRIAN CLEARED · SHALLOWS SURVIVED"
    ],
    [
      "古生物科普 为什么「脊椎」改变了地球的命运？",
      "PALEONTOLOGY · How a backbone changed life on Earth"
    ],
    [
      "寒武纪 518 Ma",
      "Cambrian · 518 Ma"
    ],
    [
      "触发似然竞争机会",
      "Apparent Competition Available"
    ],
    [
      "场外新物种 种间竞争取代",
      "Incoming Species · Interspecific Competition"
    ],
    [
      "🎲 6 vs 2 压倒胜出！",
      "🎲 6 vs 2 · Decisive Win!"
    ],
    [
      "萨卡班甲鱼 已灭绝",
      "Sacabambaspis janvieri · Extinct"
    ],
    [
      "晚奥陶世大灭绝第二幕 缺氧底层水上涌",
      "END-ORDOVICIAN EXTINCTION · ANOXIC UPWELLING"
    ],
    [
      "金色气室 充气上浮",
      "Gold Gas Chambers · Rise"
    ],
    [
      "深蓝水室 注水下潜",
      "Blue Fluid Chambers · Dive"
    ],
    [
      "中央体管 精准调压",
      "Siphuncle · Buoyancy Control"
    ],
    [
      "骨质甲胄 硬抗啃咬",
      "Bony Armor · Brace for the Bite"
    ],
    [
      "原始苔藓 0 ➔ 10000",
      "Early Moss · 0 → 10,000"
    ],
    [
      "侧线觉醒 洞察暗流震动",
      "Lateral Line · Detect Water Movement"
    ],
    [
      "🌊 侧线预警 无伤脱身！",
      "🌊 Lateral Line Alert · Slipped Away Unharmed!"
    ],
    [
      "突发危机 礁盘合围",
      "CRISIS · REEF AMBUSH"
    ],
    [
      "骨质头盾 抗压就绪",
      "Bony Head Shield · Ready"
    ],
    [
      "大反转 晚奥陶世大冰期",
      "THE TWIST · LATE ORDOVICIAN ICE AGE"
    ],
    [
      "全员食草 −2 房角石 −4（竞争释放 +1）  藻类 +0.5",
      "Herbivores −2 · Cameroceras −4 (+1 Release) · Algae +0.5"
    ],
    [
      "你(萨卡班甲鱼) 选择了繁殖，下回合开始时血量 +2。",
      "You chose Reproduce. Gain 2 HP at the start of the next round."
    ],
    [
      "🛡 你(萨卡班甲鱼) 开启了防御，收拢身躯以骨质甲胄戒备！",
      "🛡 You (Sacabambaspis) raise your Bony Armor and brace for impact!"
    ],
    [
      "=== 奥陶纪 4.6 亿年前 冈瓦纳浅海 ===",
      "=== Ordovician · 460 Ma · Gondwana Shallows ==="
    ],
    [
      "你作为披甲无颌鱼萨卡班甲鱼登场，携带进化特征【原始脊椎】与【骨质甲胄】。",
      "You enter as the armored jawless fish Sacabambaspis janvieri, carrying Primitive Spine and Bony Armor."
    ],
    [
      "浮游微藻与绿藻血量为无穷大（∞）；遭到食肉动物捕食时可触发被动防御。",
      "Planktonic microalgae and green algae have infinite HP. Use Defend if a carnivore attacks."
    ],
    [
      "奥陶纪 冈瓦纳浅海",
      "Ordovician · Gondwana Shallows"
    ],
    [
      "进化特征：骨质甲胄 侧线 原始脊椎",
      "Traits: Bony Armor · Lateral Line · Primitive Spine"
    ],
    [
      "进化特征 侧线分布于萨卡班甲鱼头盾与体侧的感觉沟与神经孔（寒武纪昆明鱼尚不具备）。能在掠食者扑来时提前感知水流震动，有一定概率在防御前直接无伤逃脱！",
      "[Trait · Lateral Line] Sensory canals along your head shield and flanks (absent in Myllokunmingia). Detects approaching currents for a chance to slip away unharmed before defending!"
    ],
    [
      "进化特征 初生颌由鳃弓演化而来，将继承至下一地质年代（志留纪）。",
      "[Trait · Primitive Jaw] Evolved from gill arches; carries over into the Silurian."
    ],
    [
      "进化特征 骨质甲胄 & 侧线厚重骨质头盾助你在捕食中发动被动防御硬扛冲击；【侧线】可提前感知水流压差、有概率在交锋前无伤逃脱；同时常驻继承自寒武纪的【原始脊椎】。",
      "Bony Armor lets you defend against predation. Lateral Line senses water movement and can let you escape unharmed. Primitive Spine is inherited from the Cambrian and stays active."
    ],
    [
      "礁盘危机 错误选项图鉴",
      "Reef Crisis · Wrong Choices"
    ],
    [
      "第二关 奥陶纪浅海：甲胄与冰潮",
      "Chapter 2 · Ordovician Shallows: Armor and Ice"
    ],
    [
      "覆盖头部与躯干前段的厚重骨质护甲。让你在遭到捕食时能够发动防御抗衡掠食者，并在第 4 回合危机中硬扛撕咬。",
      "Heavy bone plates cover your head and forebody. Use Defend against predators and brace for the attack in Round 4."
    ],
    [
      "奥陶纪 4.6 亿年前 冈瓦纳浅海",
      "ORDOVICIAN · 460 MILLION YEARS AGO · GONDWANA"
    ],
    [
      "披甲登场 萨卡班甲鱼",
      "MEET THE ARMORED SACABAMBASPIS"
    ],
    [
      "经历过寒武纪的毒打后，你意识到一身坚硬装甲对生存的决定性作用，于是自然也选择披上了铠甲——认识你的新角色吧：萨卡班甲鱼。对，就是赫尔辛基博物馆里的现象级生物、互联网上爆火的萨卡班甲鱼。至于你问你是怎么从昆明鱼进化成萨卡班甲鱼的？那得问造物主了。",
      "After the beating you took in the Cambrian, you can see the appeal of a good suit of armor. Meet Sacabambaspis janvieri, star of the Helsinki museum and the internet. How did you get here from Myllokunmingia? You'll have to ask the Creator."
    ],
    [
      "已载入进化特征栏（原始脊椎常驻，骨质甲胄守护要害）",
      "Added to Evolutionary Traits. Your spine is always active and your armor guards your vital areas."
    ],
    [
      "感官突破 侧线系统",
      "SENSORY UPGRADE · LATERAL LINE"
    ],
    [
      "已载入进化特征栏（捕食来临前有概率抢先察觉并无伤逃脱）",
      "Added to Evolutionary Traits. Gives you a chance to evade an attack unharmed."
    ],
    [
      "寒武纪生命大爆发的余波已基本停止，紧接着而来的是奥陶纪生物大辐射——寒武纪奠定了生物多样性的基础，而奥陶纪的生命则在原有身体构型的基础上不断演化，产生大量新的目、科、属和种，进一步向不同生活空间扩展。",
      "After the Cambrian Explosion came the Great Ordovician Biodiversification Event. Cambrian life established many major body plans. Ordovician life built on them, branching into new orders, families, genera, and species that filled new habitats."
    ],
    [
      "特别档案 海洋顶级掠食者",
      "SPECIMEN FILE · APEX PREDATOR"
    ],
    [
      "深海潜艇：巨型直壳霸主房角石",
      "Cameroceras, the Ordovician submarine"
    ],
    [
      "以房角石为代表的大型软体动物统治着奥陶纪的海洋，一个你或许更加熟悉的名字叫做“鹦鹉螺”。它们的体型巨大，外套膜分泌了坚固的贝壳以保护柔软的内脏囊；贝壳的内部存在一节节分隔的气室，通过体管调节气室中的海水与气体比例，因此能够像潜艇一样在水中精准悬停、急速升降，获得极高的机动性——完全不输你的脊椎。",
      "Giant mollusks led by Cameroceras rule the Ordovician seas—relatives of a creature you may know better as the nautilus. Their massive bodies are protected by sturdy shells secreted by the mantle around their soft visceral mass. Inside the shell are segmented gas chambers regulated by a central siphuncle that balances seawater and gas, letting them hover precisely and rise or dive rapidly like a submarine—agility that rivals your backbone."
    ],
    [
      "本关胜利目标：存活下来，并让房角石永不再对你构成威胁。\n\n如今你身披骨质甲胄，已不再是寒武纪里那条只能被动挨打的昆明鱼。如果你想赢得最终的胜利，主动发起竞争或许是必不可少的——但请保持耐心，抓住最恰当的时机再出手。\n\n你已解锁绝地反击技能，但因房角石与五桨翼鲎无法记住你的威慑，本关依然无法发动心理战。一个至关重要的提示：所有食草与食肉动物连续 2 回合未成功捕食都会因饥饿 -1 血。",
      "Survive and put an end to the threat from Cameroceras.\n\nYou're armored now. You can pick a fight and sometimes win. Be patient and wait for the right opening.\n\nLast Stand is unlocked. Cameroceras and Pentecopterus don't remember threats, so Psychological Warfare is unavailable. Any herbivore or carnivore that goes two rounds without feeding loses 1 HP."
    ],
    [
      "本关胜利目标：存活下来，并让房角石永不再对你构成威胁。",
      "Survive and put an end to the threat from Cameroceras."
    ],
    [
      "你已解锁绝地反击技能，但因房角石与五桨翼鲎无法记住你的威慑，本关依然无法发动心理战。一个至关重要的提示：所有食草与食肉动物连续 2 回合未成功捕食都会因饥饿 -1 血。",
      "Last Stand is unlocked. Cameroceras and Pentecopterus don't remember threats, so Psychological Warfare is unavailable. Any herbivore or carnivore that goes two rounds without feeding loses 1 HP."
    ],
    [
      "第 1 回合：可先摄食藻类或原始苔藓稳住血线，遭到食肉动物捕食时可触发被动防御。",
      "Round 1 · Feed on algae or early moss. Defend is available if a predator attacks."
    ],
    [
      "第 2 回合 放弃防御，遭到重创！",
      "ROUND 2 · YOU LEFT YOURSELF OPEN"
    ],
    [
      "你没有点击防御，被房角石迎面重创（-3.5 血）",
      "You skipped Defend. Cameroceras hit you for 3.5 HP."
    ],
    [
      "面对俯冲扑来的房角石，你竟然放弃了被动防御！没有收拢身躯用骨甲迎敌的你被触手狠狠拍中，血量暴跌，险些当场出局。\n\n此刻的你身受重伤、破绽百出，嗅到血腥味的掠食者们已经彻底盯上了你……",
      "You left your flank exposed as Cameroceras dived. Its tentacles slammed you. You barely stayed in the game.\n\nYou're badly hurt, and the predators can smell it."
    ],
    [
      "面对俯冲扑来的房角石，你竟然放弃了被动防御！没有收拢身躯用骨甲迎敌的你被触手狠狠拍中，血量暴跌，险些当场出局。",
      "You left your flank exposed as Cameroceras dived. Its tentacles slammed you. You barely stayed in the game."
    ],
    [
      "第 4 回合 浅海危机突袭",
      "ROUND 4 · CORNERED ON THE REEF"
    ],
    [
      "古生物与生理科普 为什么脊椎动物的眼睛有“盲点”，而头足类没有？",
      "ANATOMY · Why Do Vertebrate Eyes Have a Blind Spot, While Cephalopods Don't?"
    ],
    [
      "以静制动 甲胄共鸣！",
      "STAND YOUR GROUND · ARMOR READY"
    ],
    [
      "点亮【骨质甲胄】  硬扛这一口",
      "Activate Bony Armor"
    ],
    [
      "咔嘣一声闷响！房角石一口咬在你厚实的骨质头盾上，巨大的咬合力依然震掉了你 1 点生命（你 −1 血），但坚硬的骨板把房角石硌得嘴疼！它嫌弃地甩开你，转而气急败坏地连同五桨翼鲎一起扑向旁边的邻居——正形贝与海百合双双受创（各 −2 血）！\n\n当你缓缓重新游起时，完好无损的厚重头盾让你第一次真正体会到防御的底气——在强敌环伺的奥陶纪浅海，这身骨质甲胄正是你安身立命的最大依仗。\n\n硝烟散去，浅海礁盘暂时恢复了寂静。正形贝与海百合缩在礁石缝里元气大伤，而这片浅海的资源与生态位终究有限——接下来该如何借势破局，全由你自己观察与抉择。",
      "Crunch! The force costs you 1 HP, but your head shield gives Cameroceras a sore beak. It tosses you aside and joins Pentecopterus in attacking Orthis and the sea lily. Both lose 2 HP.\n\nYou swim away, head shield intact. In these waters, good armor is the difference between a narrow escape and lunch.\n\nThe reef goes quiet. Orthis and the sea lily are licking their wounds, and there is only so much food and room to go around. What happens next is up to you."
    ],
    [
      "咔嘣一声闷响！房角石一口咬在你厚实的骨质头盾上，巨大的咬合力依然震掉了你 1 点生命（你 −1 血），但坚硬的骨板把房角石硌得嘴疼！它嫌弃地甩开你，转而气急败坏地连同五桨翼鲎一起扑向旁边的邻居——正形贝与海百合双双受创（各 −2 血）！",
      "Crunch! The force costs you 1 HP, but your head shield gives Cameroceras a sore beak. It tosses you aside and joins Pentecopterus in attacking Orthis and the sea lily. Both lose 2 HP."
    ],
    [
      "第 7 回合末 气候异变预警",
      "END OF ROUND 7 · COLD SNAP"
    ],
    [
      "浅海表层的水温正在以反常的速度骤降，海平面隐约开始后退。你敏锐地察觉到，浮游微藻与绿藻的生长明显放缓——\n\n⚠ 提前预警：从第 8 回合起，受冰期降温影响，所有食草动物捕食浮游微藻或绿藻都只能回复 +0.5 血（而非 +1 血）！这也会让残血的正形贝与海百合更难翻身。\n\n一场席卷全球的剧变正在逼近，而真正的推手，竟然不在海里……",
      "Surface waters are cooling fast. Sea level starts to fall. Planktonic microalgae and green algae aren't growing as quickly.\n\n⚠ From Round 8, eating algae restores 0.5 HP instead of 1. Orthis and the sea lily will have a harder time recovering.\n\nGlobal upheaval is coming. And it started on land…"
    ],
    [
      "浅海表层的水温正在以反常的速度骤降，海平面隐约开始后退。你敏锐地察觉到，浮游微藻与绿藻的生长明显放缓——",
      "Surface waters are cooling fast. Sea level starts to fall. Planktonic microalgae and green algae aren't growing as quickly."
    ],
    [
      "第 8 回合 晚奥陶世大冰期爆发！",
      "ROUND 8 · LATE ORDOVICIAN GLACIATION"
    ],
    [
      "还记得前两回合被你们啃到 0 血、却始终没有显示灭绝的原始苔藓吗？它根本没有死！\n\n悄悄逃离海洋的原始植物已经在潮湿荒芜的冈瓦纳大陆上疯狂蔓延，生命力瞬间暴涨至 10000！铺天盖地的苔藓大幅加速了大陆岩石的硅酸盐风化，持续抽干大气中的二氧化碳；再叠加冈瓦纳大陆漂移至南极与火山活动，地球的温室保温层轰然崩塌——晚奥陶世大冰期就此降临！\n\n古生物科普 地球史上第一次生物大灭绝\n约 4.45–4.43 亿年前，巨型冰盖覆盖了南半球大陆并锁住海量海水，全球海平面骤降约 100 米，原本繁盛的浅海大陆架大片裸露干涸；随后冰期结束时的快速升温与海平面回升，又将深海缺氧、富含金属毒物的底层水推上浅海，形成了致命的“两幕式打击”。这场显生宙“五大生物大灭绝”的首战抹去了约 85% 的海洋物种与近半数海洋属——腕足动物、三叶虫、海百合、笔石、珊瑚与巨型房角石类惨遭洗牌，却也意外为耐寒、耐低氧的早期脊椎动物在志留纪的崛起腾出了生态位！\n\n• 场上剧变：寒潮瞬间席卷浅海，所有食草动物（含你自身）统一承受 −2 血严寒冲击；五桨翼鲎在海退中撤离，并按竞争释放规则为房角石带来 +1 血；巨型浅海霸主房角石遭到冰海一次性重创（−4 血），此后不再自动掉血，只受“连续 2 回合未成功捕食 −1 血”的饥饿铁律约束；浮游微藻与绿藻全面减产至捕食仅回复 +0.5 血。趁现在彻底清空它的猎物，依托【侧线】预警、防御与绝地反击连续断其进食，用纯正的饥饿机制将它活活饿死！",
      "Remember the Early Moss you grazed down to 0 HP without an extinction notice? It never died!\n\nThe early plants that slipped out of the sea have spread across damp, barren Gondwana—their HP skyrocketing to 10,000! Vast carpets of moss sharply accelerated silicate weathering of continental rocks, steadily drawing down atmospheric CO₂. Combined with Gondwana's drift over the South Pole and volcanic activity, Earth's greenhouse blanket collapsed—and the Late Ordovician Ice Age arrived!\n\nPALEONTOLOGY · The First Mass Extinction in Earth's History (LOME)\nAbout 445–443 million years ago, massive ice sheets covered southern continents and locked up vast volumes of seawater. Global sea level fell by roughly 100 m, exposing thriving shallow continental shelves. When rapid warming ended the ice age and seas rose again, anoxic, toxic metal-rich deep waters surged into the shallows—delivering a lethal two-pulse strike. This first of the Phanerozoic Big Five mass extinctions erased about 85% of marine species and nearly half of marine genera—devastating brachiopods, trilobites, sea lilies, graptolites, corals, and giant endocerids, while unexpectedly opening niches for cold- and low-oxygen-tolerant early vertebrates to rise in the Silurian!\n\n• Battlefield upheaval: Freezing cold strikes the shallows, dealing 2 HP damage to every herbivore (including you). Pentecopterus withdraws as sea levels drop, granting Cameroceras +1 HP via Competitive Release. Cameroceras then suffers a one-time cold shock (−4 HP); thereafter it no longer loses HP automatically, only losing 1 HP whenever it goes two rounds without feeding. Planktonic microalgae and green algae now restore only +0.5 HP. Clear out its other prey, then use Lateral Line, Defend, and Last Stand to starve it out!"
    ],
    [
      "还记得前两回合被你们啃到 0 血、却始终没有显示灭绝的原始苔藓吗？它根本没有死！",
      "Remember the early moss you ate down to 0 HP? There was no extinction notice. Now you know why."
    ],
    [
      "悄悄逃离海洋的原始植物已经在潮湿荒芜的冈瓦纳大陆上疯狂蔓延，生命力瞬间暴涨至 10000！铺天盖地的苔藓大幅加速了大陆岩石的硅酸盐风化，持续抽干大气中的二氧化碳；再叠加冈瓦纳大陆漂移至南极与火山活动，地球的温室保温层轰然崩塌——晚奥陶世大冰期就此降临！",
      "The early plants that slipped out of the sea have spread across damp, barren Gondwana—their HP skyrocketing to 10,000! Vast carpets of moss sharply accelerated silicate weathering of continental rocks, steadily drawing down atmospheric CO₂. Combined with Gondwana's drift over the South Pole and volcanic activity, Earth's greenhouse blanket collapsed—and the Late Ordovician Ice Age arrived!"
    ],
    [
      "古生物科普 地球史上第一次生物大灭绝",
      "PALEONTOLOGY · The Late Ordovician Mass Extinction"
    ],
    [
      "• 场上剧变：寒潮瞬间席卷浅海，所有食草动物（含你自身）统一承受 −2 血严寒冲击；五桨翼鲎在海退中撤离，并按竞争释放规则为房角石带来 +1 血；巨型浅海霸主房角石遭到冰海一次性重创（−4 血），此后不再自动掉血，只受“连续 2 回合未成功捕食 −1 血”的饥饿铁律约束；浮游微藻与绿藻全面减产至捕食仅回复 +0.5 血。趁现在彻底清空它的猎物，依托【侧线】预警、防御与绝地反击连续断其进食，用纯正的饥饿机制将它活活饿死！",
      "Cold deals 2 HP damage to every herbivore, including you. Pentecopterus withdraws, granting Cameroceras 1 HP through Competitive Release. Cameroceras then takes a one-time hit of 4 HP. From then on, it loses 1 HP each time it goes two rounds without feeding. Algae now restore only 0.5 HP. Remove its other prey, then use Lateral Line, Defend, and Last Stand to keep it hungry."
    ],
    [
      "历史节点 旧时代霸主落幕",
      "HISTORY · AN OLD RULER FALLS"
    ],
    [
      "演化支系中断 甲胄白长了",
      "LINEAGE LOST · ARMOR UNUSED"
    ],
    [
      "辛辛苦苦从寒武纪 3 厘米的小裸鱼进化出一身厚重的【骨质甲胄】，第 2 回合房角石都俯冲到脑门上了，你居然连防御都不点，硬是用脸去接触手——造物主看了都想把你的头甲收回重造！\n\n记住：在奥陶纪，举起防御用骨甲抗衡掠食者，是与历史上相仿的唯一正确起手策略！",
      "You spent an era evolving Bony Armor from scratch, only to catch Cameroceras's tentacles with your face in Round 2. The Creator is considering a recall.\n\nWhen a predator lunges, use Defend to put that armor to work."
    ],
    [
      "辛辛苦苦从寒武纪 3 厘米的小裸鱼进化出一身厚重的【骨质甲胄】，第 2 回合房角石都俯冲到脑门上了，你居然连防御都不点，硬是用脸去接触手——造物主看了都想把你的头甲收回重造！",
      "You spent an era evolving Bony Armor from scratch, only to catch Cameroceras's tentacles with your face in Round 2. The Creator is considering a recall."
    ],
    [
      "记住：在奥陶纪，举起防御用骨甲抗衡掠食者，是与历史上相仿的唯一正确起手策略！",
      "When a predator lunges, use Defend to put that armor to work."
    ],
    [
      "无颌鱼赢不了正面硬拼：中期主动用种间竞争和似然竞争淘汰正形贝与海百合，后期靠防御逼房角石断粮饥饿，才能让它永不再对你构成威胁！",
      "Use Interspecific and Apparent Competition to remove Orthis and the sea lily. Then Defend against Cameroceras until it starves."
    ],
    [
      "演化支系中断 冰海饥荒",
      "LINEAGE LOST · ICE AGE FAMINE"
    ],
    [
      "奥陶纪通关 霸主更迭",
      "ORDOVICIAN CLEARED · A NEW RULER"
    ],
    [
      "古生物科普 为什么“颌”的出现改写了脊椎动物的命运？",
      "PALEONTOLOGY · How jaws changed the vertebrate story"
    ],
    [
      "  可使用潜行伏击",
      "• Ambush is available"
    ],
    [
      "繁殖 (+2血/下回合 冷却4回合)",
      "Reproduce (+2 HP next round · 4-round CD)"
    ],
    [
      "=== 志留纪乐园 4.36 亿年前 扬子古海 ===",
      "=== Silurian Paradise · 436 Ma · Ancient Yangtze Sea ==="
    ],
    [
      "志留纪乐园 扬子古海",
      "Silurian Paradise · Yangtze Sea"
    ],
    [
      "红皇后军备竞赛 生态位演替已激活",
      "Red Queen Arms Race · Niche Succession Active"
    ],
    [
      "志留纪投胎 错误选项图鉴",
      "Silurian Rebirth · Wrong Choices"
    ],
    [
      "第三关 志留纪乐园：红皇后与有颌黎明",
      "Chapter 3 · Silurian Paradise: The Red Queen and the Dawn of Jaws"
    ],
    [
      "第 1 顺位 寄生虫",
      "1st Turn · Parasite"
    ],
    [
      "钙质寄居管",
      "Calcareous Tube"
    ],
    [
      "钻孔附着",
      "Boring Attachment"
    ],
    [
      "角管虫是志留纪海洋中常附着于大型生物体表的寄生环节动物。它会优先锁定场上血量最高的动物，每回合吸取 0.5 点生命，每 3 回合转换一次终宿主。血线吃紧时可用“自我清洁”防备。",
      "Conchicolites lives in a tube attached to larger animals in this campaign. It targets the animal with the most HP, drains 0.5 HP each round, and changes hosts every three rounds. Use Self-Grooming when HP is low."
    ],
    [
      "第 2 顺位 初代食肉竞争者",
      "2nd Turn · Carnivore Rival"
    ],
    [
      "翼肢鲎是志留纪声名赫赫的巨型板足鲎。它同样是 K 策略者（每 4 回合繁殖一次），前期凭着宽大螯肢与外骨骼在种间竞争中占据压倒性优势，切莫轻敌。",
      "Pterygotus breeds every four rounds. Its outsized claws and exoskeleton give it a commanding lead in early interspecific competition."
    ],
    [
      "第 2 顺位 你（玩家）",
      "2nd Turn · You"
    ],
    [
      "第 3 顺位 初代食草动物",
      "3rd Turn · Starting Herbivore"
    ],
    [
      "放射肋薄壳",
      "Thin Radially Ribbed Shell"
    ],
    [
      "五房贝是志留纪礁盘最常见的腕足动物之一。它每 2 回合即可繁殖一次，偶尔会用防御弹开你无齿的捕食。当它的生命降至 1.5 及以下时，将被更进化的物种取代。",
      "Pentamerus is common on Silurian reefs. It breeds every two rounds and can sometimes fend off a toothless attack. A new species replaces it at 1.5 HP or lower."
    ],
    [
      "低塔螺壳",
      "Low-Spired Shell"
    ],
    [
      "扁螺是常栖息于志留纪礁盘的原始腹足类软体动物，行动缓慢，是你前期稳住血线的好目标。一旦它生命跌至 1.5 及以下，新演化的食草物种便会从场外发起种间竞争将其取代。",
      "Platyceras is a slow-moving reef gastropod and a good early meal. At 1.5 HP or lower, an incoming herbivore defeats and replaces it."
    ],
    [
      "细密花鳞",
      "Fine Toothlike Scales"
    ],
    [
      "花鳞鱼是大灭绝后繁盛的小型无颌鱼类，缺乏厚重骨甲，遭到捕食时可能触发似然竞争，将压力引向同生态位邻居。",
      "Thelodus prospered after the extinction. It lacks heavy bone armor, but if attacked it may use Apparent Competition to redirect pressure to a neighbor."
    ],
    [
      "第 4 顺位 初级生产者",
      "4th Turn · Primary Producer"
    ],
    [
      "光合固碳",
      "Photosynthetic Carbon Fixation"
    ],
    [
      "绿藻、顶囊蕨与原始苔藓共同构成志留纪乐园的食物网底盘（血量无穷大）。顶囊蕨更是地球上最早的维管植物先锋，正沿着潮湿海岸悄悄扩展绿意。",
      "Green algae, Cooksonia, and early moss make up the base of this food web. All have infinite HP. Cooksonia is among the earliest vascular plants and is spreading along damp shores."
    ],
    [
      "志留纪最早的维管植物先锋；血量无穷大",
      "One of the earliest vascular plants. Infinite HP."
    ],
    [
      "新替补入场 腕足动物门",
      "New Arrival · Brachiopod"
    ],
    [
      "翼展厚壳",
      "Broad, Thick Shell"
    ],
    [
      "始石燕通过种间竞争淘汰了衰弱的初代食草！它演化出了宽大厚实的碳酸钙外壳，面对普通捕食时会高频发动防御并弹开攻击。",
      "Eospirifer has outcompeted a weakened herbivore. Its thick calcium carbonate shell often deflects ordinary predation."
    ],
    [
      "新替补入场 节肢动物门",
      "New Arrival · Arthropod"
    ],
    [
      "瘤点头鞍",
      "Tuberculate Glabella"
    ],
    [
      "修长颊刺",
      "Long Genal Spines"
    ],
    [
      "王冠虫是华南志留纪最具代表性的三叶虫！它背甲布满瘤点与修长颊刺，面对普通捕食不仅高频防御，血量充足时还可能触发绝地反击。",
      "Coronocephalus is a classic Silurian trilobite from South China. Its bumps and long genal spines help block attacks. With enough HP it can use Last Stand."
    ],
    [
      "新替补入场 盔甲鱼纲",
      "New Arrival · Galeaspid"
    ],
    [
      "三角骨质头甲",
      "Triangular Bony Head Shield"
    ],
    [
      "修水鱼是华南特有的早期盔甲鱼类。宽厚坚硬的骨质头甲让它在遭到普通捕食时频繁防御成功，迫使掠食者寻找更高效的狩猎手段。",
      "Xiushuiaspis is an early galeaspid from South China. Its thick bony head shield often blocks ordinary predation. Try a different way to hunt it."
    ],
    [
      "最后登场的超级食草动物 盔甲鱼纲",
      "Super Herbivore · Galeaspid"
    ],
    [
      "马蹄形重盾",
      "Horseshoe Head Shield"
    ],
    [
      "群体警觉",
      "Group Vigilance"
    ],
    [
      "中华盔甲鱼披着厚重无比的马蹄形骨质重盾登场！面对普通捕食它几乎总能凭防御完全免伤，还会与其他食草动物建立兼性互利共生（每回合各回复 0.5 血）。常规正面扑咬已极难奏效！",
      "Sinogaleaspis shows up in a massive horseshoe-shaped head shield. Defend blocks nearly all direct attacks. It also forms Facultative Mutualism with other herbivores, restoring 0.5 HP to each per round."
    ],
    [
      "最后登场的超级食草动物 软体动物门",
      "Super Herbivore · Mollusk"
    ],
    [
      "双层翼状厚壳",
      "Thick Winged Valves"
    ],
    [
      "志留纪翼蛤拥有厚重且具宽大铰合翼的双壳。一旦感受到正面扑击的水流扰动便会瞬间紧闭双壳，极高概率完全免伤，同时还会与同伴结成兼性互利共生。",
      "Pterinea has thick valves and a broad, winged hinge. It detects the disturbance of head-on attacks and snaps shut, usually avoiding all damage. It also forms Facultative Mutualism."
    ],
    [
      "最后登场的超级食草动物 棘皮动物门",
      "Super Herbivore · Echinoderm"
    ],
    [
      "钙质重板萼杯",
      "Thick Calcareous Calyx"
    ],
    [
      "冠海百合是志留纪礁盘上的厚板棘皮动物，密布骨板的羽腕与萼杯能极高概率防御免伤，并与同伴通过兼性互利共生构筑坚固防线。",
      "Crotalocrinites is a heavily plated sea lily. Its feathery arms and calyx give it a high chance to block damage. It forms Facultative Mutualism to strengthen its defenses."
    ],
    [
      "食肉生态位替补 盾皮鱼纲",
      "New Carnivore Rival · Placoderm"
    ],
    [
      "箱形重甲",
      "Heavy Box Armor"
    ],
    [
      "不完全全颌",
      "Early Marginal Jaw Bones"
    ],
    [
      "长吻麒麟鱼击败了衰弱的翼肢鲎！它拥有海豚状前伸吻突与覆满躯干的厚重箱形骨甲，正面种间竞争能力极其强悍。在彻底完成最终演化蜕变之前，贸然对它发起种间竞争极易吃大亏（除非你曾专门强化过骨甲）。",
      "Qilinyu rostrata has ousted the weakened Pterygotus. Its projecting snout and boxy armor make it a formidable competitor. Challenge it after your final transformation, or reinforce your armor first."
    ],
    [
      "奥陶纪末 4.44 亿年前 冈瓦纳浅海",
      "END OF THE ORDOVICIAN · 444 MILLION YEARS AGO · GONDWANA"
    ],
    [
      "晚奥陶世大灭绝 第二幕冲击",
      "END-ORDOVICIAN EXTINCTION · THE SECOND WAVE"
    ],
    [
      "志留纪投胎抉择 四选一",
      "SILURIAN REBIRTH · PICK ONE"
    ],
    [
      "古生物科普 灵动土家鱼的意义",
      "PALEONTOLOGY · Why Tujiaaspis matters"
    ],
    [
      "古生物科普 软骨鱼与硬骨鱼的分道扬镳",
      "PALEONTOLOGY · When cartilaginous and bony fishes diverged"
    ],
    [
      "投胎成功 奇迹秀山鱼",
      "REBORN · XIUSHANOSTEUS MIRABILIS"
    ],
    [
      "志留纪 4.36 亿年前 鱼类的黎明",
      "SILURIAN · 436 MILLION YEARS AGO · DAWN OF JAWED FISHES"
    ],
    [
      "本关法则 K策略掠食者",
      "CHAPTER RULES · K-STRATEGIST PREDATOR"
    ],
    [
      "本关目标 红皇后军备竞赛",
      "OBJECTIVES · RED QUEEN ARMS RACE"
    ],
    [
      "第 4 回合末 第一次演化抉择",
      "END OF ROUND 4 · FIRST EVOLUTION CHOICE"
    ],
    [
      "第 7 回合末 神经与感官跃迁",
      "END OF ROUND 7 · NERVES AND SENSES"
    ],
    [
      "高速传导 立体嗅觉",
      "Rapid Signals · Directional Smell"
    ],
    [
      "生物电感知 精密运算",
      "Electric Sensing · Sharper Prediction"
    ],
    [
      "第 10 回合末 演化瓶颈与终极断舍离",
      "END OF ROUND 10 · FINAL TRANSFORMATION"
    ],
    [
      "静默悬停 硬骨鱼蓝图",
      "Silent Hovering · Bony Fish"
    ],
    [
      "浅滩突破 呼吸革新",
      "Air-Breathing Shallows"
    ],
    [
      "高速巡航 锐齿猎手",
      "Fast Cruiser · Sharp Teeth"
    ],
    [
      "捕食受挫 原始颌骨的局限",
      "PREDATION FAILED · PRIMITIVE JAW"
    ],
    [
      "海洋霸主震怒 持续反击开启",
      "APEX PREDATOR ENRAGED"
    ],
    [
      "种间竞争失利 生态位压制",
      "COMPETITION LOST · OUTCLASSED"
    ],
    [
      "面对体格庞大、身披几丁质重甲并挥舞锯齿巨螯的志留纪老牌霸主翼肢鲎，身长不过数厘米、仅凭旧式【骨质甲胄】支撑的你在正面角力中落了下风。\n\n请先稳住血线，在接下来的演化节点中做出正确的选择，通过不断进化壮大自己的实力之后，再来与这些海洋强敌一较高下吧！",
      "Pterygotus brings thick chitin armor and serrated claws. You bring a few centimeters of fish and last era's bone plates. The contest goes about as well as you'd expect.\n\nKeep your HP up. Make the most of your upcoming upgrades before you challenge it again."
    ],
    [
      "面对体格庞大、身披几丁质重甲并挥舞锯齿巨螯的志留纪老牌霸主翼肢鲎，身长不过数厘米、仅凭旧式【骨质甲胄】支撑的你在正面角力中落了下风。",
      "Pterygotus brings thick chitin armor and serrated claws. You bring a few centimeters of fish and last era's bone plates. The contest goes about as well as you'd expect."
    ],
    [
      "终极蜕变完成 新技能觉醒",
      "FINAL TRANSFORMATION · NEW SKILL"
    ],
    [
      "终局阶段开启 最后博弈",
      "ENDGAME"
    ],
    [
      "古生物与行为学科普 水下伏击革命",
      "BEHAVIOR · THE UNDERWATER AMBUSH"
    ],
    [
      "红皇后淘汰预警 对照组崩溃",
      "RED QUEEN · YOUR RIVAL IS FAILING"
    ],
    [
      "固守箱形重甲的长吻麒麟鱼无法在暗流中静默潜伏，面对中华盔甲鱼、志留纪翼蛤与冠海百合的高免伤防御，它接连扑空并陷入饥饿消耗。\n\n趁现在你血量健康，找准时机对它发动种间竞争将其彻底淘汰，还能顺便触发竞争释放恢复生机！",
      "Heavy box armor makes it hard for Qilinyu rostrata to approach silently. Sinogaleaspis, Pterinea, and Crotalocrinites keep blocking its attacks. It's starting to starve.\n\nWhile your HP is high, finish it with Interspecific Competition. Competitive Release can restore some of your HP."
    ],
    [
      "固守箱形重甲的长吻麒麟鱼无法在暗流中静默潜伏，面对中华盔甲鱼、志留纪翼蛤与冠海百合的高免伤防御，它接连扑空并陷入饥饿消耗。",
      "Heavy box armor makes it hard for Qilinyu rostrata to approach silently. Sinogaleaspis, Pterinea, and Crotalocrinites keep blocking its attacks. It's starting to starve."
    ],
    [
      "演化支系中断 时代尚未到来",
      "LINEAGE LOST · AHEAD OF YOUR TIME"
    ],
    [
      "演化支系中断 失去静水悬停",
      "LINEAGE LOST · COULDN'T HOVER"
    ],
    [
      "演化支系中断 神经延迟陷阱",
      "LINEAGE LOST · SIGNAL DELAY"
    ],
    [
      "演化支系中断 路径依赖的代价",
      "LINEAGE LOST · OUTDATED BODY PLAN"
    ],
    [
      "演化支系中断 连续断粮",
      "LINEAGE LOST · STARVATION"
    ],
    [
      "演化支系中断 挑衅海洋霸主",
      "LINEAGE LOST · PICKED A FIGHT"
    ],
    [
      "演化支系中断 神技吃灰",
      "LINEAGE LOST · THE BUTTON GATHERED DUST"
    ],
    [
      "演化支系中断 志留纪乐园",
      "LINEAGE LOST · SILURIAN PARADISE"
    ],
    [
      "志留纪通关 有颌类崛起",
      "SILURIAN CLEARED · RISE OF JAWED FISHES"
    ],
    [
      "硬骨鱼黄金蓝图（全颌 髓鞘 偶鳍 鱼鳔 半规管 颈关节）",
      "Bony Fish Body Plan · Jaws, Myelin, Paired Fins, Swim Bladder, Semicircular Canals, Neck"
    ],
    [
      "古生物科普 志留纪：为什么被称为“鱼类的黎明”？",
      "Paleontology · Silurian: Why \"The Dawn of Fishes\"?"
    ],
    [
      "末日巨兽铜管哀鸣+ 灭世震荡 + 焦土寒风余烬",
      "Doomsday brass (BRAAAM) + extinction quake + ash-choked wind"
    ],
    [
      "触发竞争释放",
      "Competitive Release"
    ],
    [
      "繁殖生效",
      "Reproduction Resolved"
    ],
    [
      "迁徙摆脱寄生回血",
      "Migration blocks parasite feeding and restores HP."
    ],
    [
      "💨 你准备的潜行伏击因目标无法被捕食而失效（仅自己可见）。",
      "💨 Your Ambush was canceled because its target is unavailable (private)."
    ],
    [
      "自动发动光合作用",
      "Photosynthesis triggered automatically."
    ],
    [
      "房间 ------ 点击可尝试恢复席位",
      "Room ------ · Try to reclaim your seat"
    ],
    [
      "单机演化剧情 1–9 人联机桌游",
      "History of Life · 1–9 Player Strategy"
    ],
    [
      "从寒武纪到第四纪 从早期脊椎动物到人类始祖",
      "Cambrian to Quaternary · From Early Chordates to Human Ancestors"
    ],
    [
      "INTERACTIVE FIELD GUIDE 新手与进阶教学",
      "INTERACTIVE FIELD GUIDE"
    ],
    [
      "一 操控与胜利",
      "1 · Controls & Victory"
    ],
    [
      "二 核心技能",
      "2 · Core Skills"
    ],
    [
      "三 天赋与属性",
      "3 · Talents & Traits"
    ],
    [
      "四 年代与灾变",
      "4 · Eras & Disasters"
    ],
    [
      "一 习得与蜕变",
      "1 · Adaptations"
    ],
    [
      "二 共生与似然",
      "2 · Mutualism & Competition"
    ],
    [
      "三 残局研判",
      "3 · Endgame Tactics"
    ],
    [
      "北岸 寄生虫 ×1",
      "North · 1 Parasite"
    ],
    [
      "东崖 食肉动物 ×2",
      "East · 2 Carnivores"
    ],
    [
      "西谷 食草动物 ×3",
      "West · 3 Herbivores"
    ],
    [
      "南林 植物 ×3",
      "South · 3 Plants"
    ],
    [
      "种间竞争 骰子对决",
      "Interspecific Competition · Dice Duel"
    ],
    [
      "北岸暗礁 寄生虫区（第1顺位）",
      "North · Parasites (1st)"
    ],
    [
      "西岸河谷 食草动物区（第3顺位）",
      "West · Herbivores (3rd)"
    ],
    [
      "东岸岩崖 食肉动物区（第2顺位）",
      "East · Carnivores (2nd)"
    ],
    [
      "南岸密林 植物区（第4顺位）",
      "South · Plants (4th)"
    ],
    [
      "：当连续 3 个回合结束时，开局全部 3 株植物均存活且各自血量都 ≥ 3，所有植物集体获胜。只要有任意 1 株植物灭绝，或任意植物发动寄生特化，生态繁荣胜利即永久失效。",
      " — All three original plants win if each ends three consecutive rounds at 3 HP or more. This victory becomes unavailable if any plant dies or becomes a parasite."
    ],
    [
      "：所有角色的血量、物种、所属阵营（寄生虫/食肉/食草/植物）与常规操作对全场公开；开局随机分配的 2 项基础属性，以及食肉动物准备的潜行伏击目标，仅自己可见。",
      " — HP, species, faction, and ordinary actions are public. Starting traits and the target of a prepared Ambush are private."
    ],
    [
      "1. 开局随机属性（4 组互斥属性对 全员随机获得 2 项）",
      "1. Starting traits (two drawn at random from four opposing pairs)"
    ],
    [
      "决定在休伦冰河期与古新世始新世极热事件中是完全免疫，还是承受加重的 -1.5 血伤害。",
      "Determines resistance or vulnerability to the Huronian Ice Age and Paleocene–Eocene Thermal Maximum."
    ],
    [
      "决定在卡尼期洪积事件（暴雨洪涝）与石炭纪雨林崩溃事件（干旱化）中的免疫或加重伤害。",
      "Determines resistance or vulnerability to the Carnian Pluvial and Carboniferous Rainforest Collapse."
    ],
    [
      "决定在大氧化事件与泥盆纪海洋富营养化事件中的免疫或加重伤害。",
      "Determines resistance or vulnerability to Great Oxidation and Devonian Anoxia."
    ],
    [
      "r策略代表高繁殖机会主义，在早三叠世生物复苏事件中 +1.5 血；K策略代表稳定生态强竞争，在大奥陶纪生物辐射事件中 +1.5 血。",
      "r-Strategy represents high-reproduction opportunism (+1.5 HP in Triassic Recovery); K-Strategy represents strong competition in stable ecosystems (+1.5 HP in Ordovician Radiation)."
    ],
    [
      "北岸 寄生阵营",
      "North · Parasite"
    ],
    [
      "开局选定 1 名终宿主。每 1 回合未成功捕食自身 -1 血；全部宿主均灭绝时立刻淘汰。每 3 回合可执行宿主转换，终宿主灭绝后下回合可执行宿主继任。",
      "Start with one definitive host. Lose 1 HP each round you fail to feed. Go extinct if all hosts are lost. Use Host Switch every three rounds. If your definitive host dies, use Host Succession next round."
    ],
    [
      "南林 植物",
      "South · Plant"
    ],
    [
      "完全免疫除西伯利亚火山大爆发外的一切地质事件伤害。但只要场上仍有其他存活植物，每回合开始因竞争劣势自动 -0.5 血；遭遇西伯利亚火山时血量骤降至原有的 25%（向上取整）。",
      "Immune to geological damage except the Siberian Traps. Lose 0.5 HP at the start of each round while another plant survives. During the Traps, HP drops to 25%, rounded up."
    ],
    [
      "在志留纪、泥盆纪、石炭纪均获得 +1 血年代红利；同时完全免疫植物瘟疫伤害。",
      "+1 HP in the Silurian, Devonian, or Carboniferous. Immune to Plant Plague."
    ],
    [
      "在二叠纪、三叠纪获得 +1 血年代红利；同时完全免疫休伦冰河期与卡尼期洪积事件的伤害。",
      "+1 HP in the Permian or Triassic. Immune to Huronian Ice Age and Carnian Pluvial damage."
    ],
    [
      "发动种间竞争时双方伤害翻倍；被捕食时有 25% 概率直接免伤；但遭遇植物瘟疫时承受双倍伤害（-2 血）。",
      "Interspecific Competition damage doubles for both sides. Has a 25% chance to take no predation damage. Takes double damage from Plant Plague."
    ],
    [
      "在奥陶纪获得 +1 血。若本回合未受到任何伤害，回合末自动制造 1 枚贝壳，在下回合免费抵御任意一次伤害（被潜行伏击时无法抵御，但已造好的贝壳会保留至下一次伤害）。",
      "+1 HP in the Ordovician. After an unharmed round, grow a Shell that blocks one hit next round. Ambush bypasses the Shell and leaves it intact."
    ],
    [
      "在二叠纪获得 +1 血；开局留存一枚羊膜卵，当血量降至濒死（≤ 2）时可随时选择孵化羊膜卵立刻回复 +3 血（整局游戏限用 1 次）。",
      "+1 HP in the Permian. At 2 HP or less, Hatch Amniotic Egg to restore 3 HP. Once per match."
    ],
    [
      "在侏罗纪获得 +1 血；被捕食时有 50% 概率触发飞行完全免伤（被食肉动物潜行伏击时无法触发飞行）。",
      "+1 HP in the Jurassic. A 50% chance to evade predation with Flight. Ambush bypasses Flight."
    ],
    [
      "被动 植物",
      "Passive · Plants"
    ],
    [
      "植物回合结束时自动回复 +1 血。若当回合发动了食肉者捕食则当回合暂停；处于互利共生期间暂停，解除共生后恢复。",
      "Plants gain 1 HP at the end of their turn. Mutualism suspends Photosynthesis. Using Carnivory also suspends it for that round."
    ],
    [
      "主动 动物/寄生虫",
      "Active · Animals and Parasites"
    ],
    [
      "主动 同阵营",
      "Active · Same Faction"
    ],
    [
      "被动 全局",
      "Passive · All Factions"
    ],
    [
      "当某一角色灭绝时，场上存活的同分类角色各 +1 血，曾与该灭绝角色发生过种间竞争的同分类角色改为 +2 血（群体灾害会先统一扣血再集中结算）。",
      "When a species goes extinct, each surviving faction ally gains 1 HP, or 2 if it competed with that species. Group disasters apply all damage before resolving Competitive Release."
    ],
    [
      "主动 需同意",
      "Active · Consent Required"
    ],
    [
      "被动触发 植物/食草",
      "Reaction · Plants and Herbivores"
    ],
    [
      "开局抉择 非植物",
      "Opening Choice · Non-Plants"
    ],
    [
      "开局抉择 非寄生虫",
      "Opening Choice · Non-Parasites"
    ],
    [
      "被动 食草动物",
      "Reaction · Herbivores"
    ],
    [
      "主动 动物",
      "Active · Animals"
    ],
    [
      "被动 爬行类",
      "Reaction · Reptiles"
    ],
    [
      "被动 鸟类",
      "Passive · Birds"
    ],
    [
      "鸟类被捕食时自动触发判定，有 50% 概率飞离免伤（遭遇食肉动物潜行伏击时不触发）。",
      "Birds have a 50% chance to fly away unharmed during predation. Ambush bypasses Flight."
    ],
    [
      "被食肉动物捕食时，放弃防御方可选择发动：自身固定承受 -2 血，但彻底阻断捕食者回血，并永久解锁针对该食肉动物的心理战。",
      "Decline Defend to use Last Stand. Lose 2 HP, prevent the predator from healing, and unlock Psychological Warfare against it."
    ],
    [
      "习得主动 食草动物",
      "Learned Active · Herbivores"
    ],
    [
      "成功对某食肉动物发动绝地反击后解锁（仅对该食肉动物有效）。从下一回合起，只要该食肉动物血量 > 2，即可指定其下回合无法捕食自己，并能破除其已准备好的潜行伏击（冷却 1 回合）。",
      "Unlock this against a carnivore by using Last Stand. Starting next round, if that carnivore is above 2 HP, you can stop it from feeding on you next round and cancel any prepared Ambush. One-round cooldown."
    ],
    [
      "习得被动 动物",
      "Learned Passive · Animals"
    ],
    [
      "主动 食肉动物",
      "Active · Carnivores"
    ],
    [
      "本回合放弃捕食，暗中锁定 1 名食草动物（其他玩家不可见）。下回合对其捕食时固定造成 3 点伤害、自身 +2 血，无视防御、绝地反击、鸟类飞行、环节闪避与软体贝壳（贝壳保留）。若被对方心理战禁捕则伏击失效，冷却 1 回合。",
      "Skip Predation and secretly mark a herbivore. Attack it next round for 3 damage and gain 2 HP. Ambush bypasses Defend, Last Stand, Flight, annelid dodge, and Shell. The Shell stays intact. Psychological Warfare can cancel Ambush. One-round cooldown."
    ],
    [
      "习得主动 植物",
      "Learned Active · Plants"
    ],
    [
      "被动习得 植物",
      "Learned Reaction · Plants"
    ],
    [
      "主动 植物",
      "Active · Plants"
    ],
    [
      "第 3 回合起，植物在执行其他主动操作前可选择转变为寄生虫（全场仅限 1 次），立即选定 1 名宿主；发动后植物生态繁荣胜利永久失效（共生期间暂停，解除后恢复）。",
      "From Round 3, a plant can become a parasite before taking other active actions, then choose one host. Only one plant can do this per match. This permanently removes the Ecological Prosperity win condition. Mutualism suspends access to the skill."
    ],
    [
      "习得被动 植物",
      "Learned Passive · Plants"
    ],
    [
      "主动 寄生虫",
      "Active · Parasites"
    ],
    [
      "每间隔 3 回合，寄生虫可执行宿主转换更换终宿主，原终宿主自动转为中间宿主（被吸 -1 血）。当终宿主灭绝且仍有存活中间宿主时，下回合需执行宿主继任指定新的终宿主。",
      "Every three rounds, choose a new definitive host. The old one becomes an intermediate host and loses 1 HP when you feed on it. If the definitive host dies, promote an intermediate host next round using Host Succession."
    ],
    [
      "声音系统控制台 音效试听室",
      "Audio Studio"
    ],
    [
      "预览结果与说明  ",
      "to preview effects ·"
    ],
    [
      "确定执行  ",
      "to confirm ·"
    ],
    [
      "✖ 拟舍弃  ",
      "✖ To Discard ·"
    ],
    [
      "第四关 泥盆纪大逃杀",
      "Ch. 4 · Devonian Royale"
    ],
    [
      "泥盆纪 3.82 亿年前 剧烈动荡的时代",
      "Devonian · 382 Ma · An Age of Upheaval"
    ],
    [
      "本关法则 动态阶段抉择",
      "Chapter Rules · Dynamic Evolutionary Crossroads"
    ],
    [
      "第 1 次抉择 生境迁徙",
      "Choice 1 · Habitat Migration"
    ],
    [
      "第 2 次抉择 淡水适应革新",
      "Choice 2 · Freshwater Adaptation"
    ],
    [
      "第 3 次抉择 呼吸与氧气利用革新",
      "Choice 3 · Oxygen Uptake Overhaul"
    ],
    [
      "第 4 次抉择 寻找食物来源",
      "Choice 4 · Seeking a New Food Source"
    ],
    [
      "遭遇海洋霸主 集团内捕食",
      "Apex Encounter · Intraguild Predation"
    ],
    [
      "生境切换 蔚蓝深海",
      "Habitat Shift · Deep Blue Ocean"
    ],
    [
      "环境灾变 泥盆纪海洋富营养化事件",
      "Catastrophe · Devonian Marine Eutrophication"
    ],
    [
      "生境切换 近海浅滩",
      "Habitat Shift · Coastal Shallows"
    ],
    [
      "环境灾变 浅海礁盘崩盘",
      "Catastrophe · Coastal Reef Collapse"
    ],
    [
      "生境切换 淡水河口",
      "Habitat Shift · Freshwater Estuary"
    ],
    [
      "泌尿系统革新完成 获得【高效肾脏】",
      "Urinary Overhaul Complete · [Efficient Kidneys] Unlocked"
    ],
    [
      "动物生理学科普 三类鱼的肾脏差异",
      "Animal Physiology · How Three Fish Groups Solve Osmoregulation"
    ],
    [
      "泥盆纪大灭绝 第一幕（凯尔瓦塞事件）",
      "Devonian Mass Extinction · Act I (Kellwasser Event)"
    ],
    [
      "呼吸革新完成 获得【原始肺】",
      "Respiratory Overhaul Complete · [Primitive Lungs] Unlocked"
    ],
    [
      "解剖学科普 为什么鱼没有“胸腔”，而是围心腔？",
      "Anatomy Note · Why Fish Have a Pericardial Cavity Instead of a Chest Cavity"
    ],
    [
      "第四阶段 淡水巨兽降临",
      "Stage 4 · A Freshwater Titan Arrives"
    ],
    [
      "构型改造完成 获得【承重四肢】",
      "Anatomy Remodeled · [Weight-Bearing Limbs] Unlocked"
    ],
    [
      "突发全球灾变 汉根贝格事件（3.59 亿年前）",
      "Sudden Global Catastrophe · Hangenberg Event (359 Ma)"
    ],
    [
      "古生物科普 汉根贝格事件",
      "Paleontology Note · The Hangenberg Event"
    ],
    [
      "历史性的跨越 踏上泥岸",
      "A Historic Crossing · Onto the Mudflats"
    ],
    [
      "霸主末路 食物来源断绝",
      "End of a Titan · No Prey Left"
    ],
    [
      "生境迁徙彩蛋 选项 D",
      "Migration Easter Egg · Option D"
    ],
    [
      "古生物与生命起源科普 深海热泉假说",
      "Origins of Life · The Hydrothermal Vent Hypothesis"
    ],
    [
      "生境迁徙结局 深海窒息",
      "Migration Ending · Abyssal Suffocation"
    ],
    [
      "古生物科普 泥盆纪凯尔瓦塞黑页岩事件",
      "Paleontology Note · The Kellwasser Black-Shale Event"
    ],
    [
      "生境迁徙结局 浅滩崩盘",
      "Migration Ending · Reef Collapse"
    ],
    [
      "古生物科普 泥盆纪珊瑚礁大崩溃",
      "Paleontology Note · The Devonian Reef Collapse"
    ],
    [
      "淡水适应失误 渗透压休克",
      "Freshwater Failure · Osmotic Shock"
    ],
    [
      "呼吸革新失误 氧释放受阻",
      "Respiratory Failure · Trapped Oxygen"
    ],
    [
      "生理学科普 血红蛋白的波尔效应",
      "Physiology Note · The Bohr Effect"
    ],
    [
      "呼吸革新失误 高黏滞血症",
      "Respiratory Failure · Hyperviscosity"
    ],
    [
      "生理学科普 血液黏度与红细胞比容",
      "Physiology Note · Blood Viscosity & Hematocrit"
    ],
    [
      "呼吸革新失误 耗氧反噬",
      "Respiratory Failure · Oxygen Burnout"
    ],
    [
      "汉根贝格退水结局 搁浅泥潭",
      "Hangenberg Retreat · Stranded in Mud"
    ],
    [
      "汉根贝格退水结局 河床干涸",
      "Hangenberg Retreat · Dried Riverbed"
    ],
    [
      "汉根贝格退水彩蛋 旁支分流",
      "Hangenberg Easter Egg · Side Branch"
    ],
    [
      "古生物科普 肺鱼的夏眠之道",
      "Paleontology Note · Lungfish Estivation"
    ],
    [
      "演化支系中断 海洋霸权",
      "Lineage Ended · Ocean Supremacy"
    ],
    [
      "演化支系中断 生态崩溃",
      "Lineage Ended · Ecological Collapse"
    ],
    [
      "阶段目标未达成 演化受阻",
      "Stage Objective Missed · Evolution Stalled"
    ],
    [
      "演化目标未达成 第 30 回合末",
      "Objective Missed · End of Round 30"
    ],
    [
      "演化支系中断 泥盆纪大逃杀",
      "Lineage Ended · Devonian Royale"
    ],
    [
      "泥盆纪通关 脊椎动物的登陆赞歌",
      "Devonian Cleared · Anthem of Vertebrate Landfall"
    ],
    [
      "特征大清洗 告别水生时代",
      "Trait Overhaul · Farewell to the Aquatic Era"
    ],
    [
      "古生物科普 为什么说登陆是一场外适应的奇迹？",
      "Paleontology Note · Why Landfall Was a Triumph of Exaptation"
    ],
    [
      "场外突袭 邓氏鱼杀回浅滩",
      "Off-Board Strike · Dunkleosteus Breaches the Shallows"
    ],
    [
      "泥盆纪大灭绝 第一幕",
      "Devonian Mass Extinction · Act I"
    ],
    [
      "地质事件判定中 泥盆纪末终极灾变",
      "Geological Event · End-Devonian Cataclysm"
    ],
    [
      "汉根贝格事件 全球海平面骤降",
      "Hangenberg Event · Global Sea-Level Drop"
    ],
    [
      "历史性跨越 3.59 亿年前",
      "Historic Crossing · 359 Ma"
    ],
    [
      "捕食失败 浅泥搁浅",
      "Predation Failed · Beached in Mud"
    ],
    [
      "阶段二 淡水河口",
      "Stage 2 · Freshwater Estuary"
    ],
    [
      "摆脱海生霸主 休整回血",
      "Free of the Marine Titan · Recover HP"
    ],
    [
      "汉根贝格事件 海平面骤降",
      "Hangenberg Event · Sea-Level Drop"
    ],
    [
      "汉根贝格退水 泥岸决战",
      "Hangenberg Retreat · Mudflat Showdown"
    ],
    [
      "凯尔瓦塞事件 海洋富营养化",
      "Kellwasser Event · Marine Eutrophication"
    ],
    [
      "阶段四 食物链告急",
      "Stage 4 · Food Web in Crisis"
    ],
    [
      "海纳鱼降临 残血新难民涌入",
      "Hyneria Arrives · Weakened Refugees Flood In"
    ],
    [
      "海平面波动 藻类断崖",
      "Sea-Level Swings · Algal Collapse"
    ],
    [
      "=== 泥盆纪大逃杀 3.82 亿年前 剧烈动荡的时代 ===",
      "=== Devonian Royale · 382 Ma · An Age of Upheaval ==="
    ],
    [
      "泥盆纪大逃杀 错误选项图鉴",
      "Devonian Royale · Wrong-Choice Ledger"
    ],
    [
      "基础四：地质年代、地质事件与瘟疫 环境演化 4/4 随机瘟疫",
      "Basics 4: Geological Periods, Events & Plagues · Environment 4/4 · Random Plagues"
    ],
    [
      "邓氏鱼压境 海洋霸主现身",
      "Dunkleosteus Arrives · Apex of the Seas"
    ],
    [
      "藻华腐烂抽干溶解氧 海洋与河口同步滑向窒息边缘",
      "Rotting algal blooms strip dissolved oxygen from sea and estuary alike"
    ],
    [
      "破水而出 第一口大气空气",
      "Breaking the Surface · First Breath of Air"
    ],
    [
      "鱼鳔血管化特化为原始肺 从此不再受水体缺氧束缚",
      "Vascularized swim bladder becomes Primitive Lungs—aquatic hypoxia can no longer hold you"
    ],
    [
      "南半球冰川锁住海量海水 淡水河口剧烈退水干涸",
      "Southern glaciation locks away the oceans as the estuary drains dry"
    ],
    [
      "【原始脊椎】→【脊椎】 解锁【登陆】",
      "[Primitive Spine] → [True Spine] · [Landfall] Unlocked"
    ],
    [
      "寒武纪演化观察笔记",
      "Cambrian Evolutionary Field Notes"
    ],
    [
      "奥陶纪演化观察笔记",
      "Ordovician Evolutionary Field Notes"
    ],
    [
      "志留纪演化观察笔记",
      "Silurian Evolutionary Field Notes"
    ],
    [
      "泥盆纪演化观察笔记",
      "Devonian Evolutionary Field Notes"
    ],
    [
      "石炭纪演化观察笔记",
      "Carboniferous Evolutionary Field Notes"
    ],
    [
      "石炭纪煤林 错误选项图鉴",
      "Carboniferous Coal Forest · Wrong Choices"
    ],
    [
      "第五关 石炭纪：盟约、兴衰、分道扬镳",
      "Ch. 5 · Carboniferous: Pacts, Collapse, and Divergence"
    ],
    [
      "石炭纪煤林",
      "Carboniferous Coal Forest"
    ],
    [
      "盟约、兴衰、分道扬镳",
      "Pacts, Collapse, and Divergence"
    ],
    [
      "在干燥耗尽生机前找到陆地盟友，站稳脚跟",
      "Find a land ally before desiccation drains you, and secure your foothold."
    ],
    [
      "石炭纪高氧煤林",
      "High-Oxygen Coal Forest"
    ],
    [
      "大气含氧量 35%；无林冠遮蔽的两栖类每回合持续失水",
      "Atmospheric oxygen at 35%; unshaded amphibians lose HP to desiccation each round."
    ],
    [
      "早石炭世陆生体表寄生螨；仅锁定一名终宿主（无中间宿主），每回合吸取 0.5 血，每 3 回合按规则转换终宿主",
      "Early Carboniferous terrestrial ectoparasitic mite. Latches onto one definitive host (no intermediate hosts), drains 0.5 HP per round, and switches hosts every 3 rounds."
    ],
    [
      "高氧时代催生的巨型陆生蝎类；免疫地质事件伤害，高氧期外骨骼厚重，不接受与两栖类结盟",
      "Giant terrestrial scorpion fueled by high oxygen. Immune to geological events, heavily armored, and refuses mutualism with amphibians."
    ],
    [
      "早石炭世最原始的有尾两栖类；先天适应高氧、喜湿，r/K 策略不典型，每 2 回合可繁殖一次",
      "One of the earliest tailed amphibians on land. Starts High-O₂ and Wet-Adapt with an atypical r/K strategy, allowing Reproduction every 2 rounds."
    ],
    [
      "石炭纪高氧煤林的巨型植食多足类；免疫地质事件伤害，偏好啃食高大湿生煤林植物",
      "Giant herbivorous millipede of the high-oxygen coal swamps. Immune to geological events; favors grazing tall swamp trees."
    ],
    [
      "石炭纪繁盛的原始蜚蠊类昆虫；免疫地质事件伤害，繁殖迅速，偏好啃食林下嫩枝与孢子",
      "Thriving primitive roachoid insect. Immune to geological events, breeds rapidly, and grazes tender shoots and spores."
    ],
    [
      "石炭纪特有的原始六翅植食昆虫；免疫地质事件伤害，常栖息于鳞木与芦木枝干上吸食汁液",
      "Ancient six-winged herbivorous insect unique to the Paleozoic. Immune to geological events; feeds on sap along scale trees and giant horsetails."
    ],
    [
      "高达数十米的石炭纪巨型石松乔木；浓密树冠可为湿生两栖类提供阴湿遮蔽，饱受节肢动物啃食",
      "Towering Carboniferous arborescent clubmoss. Its dense humid canopy shelters wet-skinned amphibians, though arthropods graze it relentlessly."
    ],
    [
      "成片生长于煤林水岸的巨型节状木贼；高湿林荫适合两栖类藏身，同样亟需驱除啃叶虫害",
      "Giant jointed horsetail lining the swamp banks. Its damp shade shelters amphibians, and it badly needs protection from grazing bugs."
    ],
    [
      "扎根于干燥高地边缘的原始种子植物；耐旱性强，但树冠稀疏低矮，无法提供浓密湿荫",
      "Early seed plant rooted on dry rocky ridges. Drought-hardy, but its sparse low canopy offers no humid shade."
    ],
    [
      "石炭纪中晚期的巨型离片椎掠食者；死守残存泥塘，会主动抢食并向你发起种间竞争",
      "Massive Late Carboniferous temnospondyl predator clinging to the last mud pool. Competes fiercely for prey and challenges you to duels."
    ],
    [
      "石炭纪晚期适应较干旱林地的原始直翅目昆虫，行动敏捷",
      "Agile early orthopteran insect adapted to drier Late Carboniferous woodlands."
    ],
    [
      "前翅开始革质化的早期甲虫祖先，能耐受干旱荒原气候",
      "Early stem-beetle with toughened leathery forewings, built for arid uplands."
    ],
    [
      "取代崩塌煤林的高大早期裸子植物，深根耐旱",
      "Tall early gymnosperm with deep roots that replaces the collapsed coal forests."
    ],
    [
      "石炭纪晚期在干旱高地扩张的原始针叶树，叶片缩成鳞片状减少蒸腾",
      "Early conifer spreading across dry uplands, with scale-like needles that cut water loss."
    ],
    [
      "石炭纪 3.59 亿年前 盟约、兴衰、分道扬镳",
      "Carboniferous · 359 Ma · Pacts, Collapse, and Divergence"
    ],
    [
      "初登煤林：高氧巨兽与无边的沼泽",
      "Into the Coal Swamps: Giant Bugs and Endless Mire"
    ],
    [
      "初登煤林：高氧巨虫与无边的沼泽",
      "Into the Coal Swamps: Giant Bugs and Endless Mire"
    ],
    [
      "告别泥盆纪干涸的河口后，你沿着潮湿的泥岸一路深入大陆，成为了早石炭世第一批真正活跃在陆地上的两栖动物。眼前是一片由数十米高的鳞木与芦木织成的无边煤林沼泽，空气中弥漫着高达 35% 的浓烈氧气，这极大加强了节肢动物的代谢率，从而催生出各种数米长的史前巨虫；而你，这个刚刚登陆不久的晚辈，也已经适应了高浓度的氧气。本关你的先天属性是：适应高氧、喜湿。\n\n尽管两栖动物在生活史上总体偏向 r 策略，但你的 r/K 策略属性尚不典型，因此在本关，你每两回合可以繁殖一次。",
      "Leaving the drying Devonian estuaries behind, you push inland along damp mudflats as one of the earliest active land amphibians. Before you stretches an endless coal swamp of towering scale trees and giant horsetails, bathed in 35% atmospheric oxygen that supercharges arthropod metabolism and spawns meter-long prehistoric bugs. Even as a newcomer ashore, you have adapted to this oxygen-rich air. Your starting traits are High-O₂ and Wet-Adapt.\n\nAlthough amphibians lean toward an r-strategy overall, yours is not yet specialized—so in this chapter, you can Reproduce once every 2 rounds."
    ],
    [
      "你的身份 最原始的有尾两栖类",
      "Your Identity · Earliest Tailed Amphibian"
    ],
    [
      "西洛锡安螈：刚刚踏上泥岸的陆地晚辈",
      "Westlothiana: A Primitive Newcomer Ashore"
    ],
    [
      "此刻的你是西洛锡安螈，属于最早踏上陆地的有尾两栖类，也是所有陆生四足动物中最原始的那一类。你的身躯修长，身后拖着一条类似蝾螈的长尾，四肢向躯干两侧伸展贴地爬行。\n\n你保留着许多从鱼类祖先沿袭下来的原始构造，动作尚显笨拙，既没有坚固的外壳，也没有庞大的体型。面对这片陌生而险峻的新大陆，每一步适应都关乎生死。",
      "You are Westlothiana—one of the earliest tailed amphibians to walk on land, among the most primitive terrestrial tetrapods. Your slender body trails a long salamander-like tail, propelled by sprawling limbs low to the ground.\n\nYou still carry many ancestral traits from your aquatic forebears, moving clumsily with neither armor nor bulk. On this unforgiving new continent, every adaptation is a matter of life and death."
    ],
    [
      "陆地生存法则",
      "Rules of Land Survival"
    ],
    [
      "裸露之躯，无法独自承受大陆的干燥",
      "Bare Skin Cannot Endure the Dry Air Alone"
    ],
    [
      "虽然你已经带着【承重四肢】【原始肺】与【高效肾脏】踏上了陆地，但你依然披着一层湿润透水的两栖皮肤。离开水体暴露在陆地空气中，体表水分会以惊人的速度流失，如果不采取措施，将会对你造成生命危险；拖得越久，你受到的伤害就越严重。\n\n唯有找到合适的陆地伙伴，你才可能在这片新大陆站稳脚跟。",
      "Even with [Weight-Bearing Limbs], [Primitive Lungs], and [Efficient Kidneys], your body is still wrapped in thin, permeable amphibian skin. Exposed to open air, moisture evaporates rapidly—without shelter, it will kill you, and the longer you wait, the harsher the toll.\n\nOnly by finding the right land partner can you gain a foothold on this continent."
    ],
    [
      "踏入石炭纪煤林",
      "Enter the Coal Forest"
    ],
    [
      "林冠之约 互利共生达成",
      "Canopy Pact · Mutualism Formed"
    ],
    [
      "鳞木接受了你的结盟",
      "The Scale Tree Accepts Your Pact"
    ],
    [
      "高耸入云的鳞木低垂下密布菱形叶痕的枝干，为你撑起一片终年阴湿的巨伞。\n\n“我的嫩枝与孢子囊正饱受节肢动物的疯狂啃食，而你那身湿润的两栖皮肤离不开我浓密树冠的遮荫。藏进我的林荫里吧，我替你挡住干燥的阳光，你替我清除树下的虫害！”\n\n机制说明：结盟后，你受到的陆地干燥伤害将显著降低，而互利共生又会带来每回合 0.5 血量的增益。但请注意：植物加入互利共生后将放弃光合作用，请务必主动清除啃食鳞木的食草节肢动物，保护你的盟友！",
      "The towering scale tree lowers its diamond-barked boughs, spreading a cool, damp canopy overhead.\n\n\"Arthropods are chewing my shoots and spore cones to shreds, while your moist amphibian skin needs my shade. Shelter beneath my crown—I'll block the drying sun if you clear out the pests below!\"\n\nMechanics: Allied under the canopy, your terrestrial desiccation damage drops sharply, while Mutualism restores +0.5 HP per round. Note that allied plants suspend Photosynthesis—actively hunt grazing arthropods to keep the Scale Tree alive!"
    ],
    [
      "携手扎根煤林",
      "Take Root Together"
    ],
    [
      "泽畔盟约 互利共生达成",
      "Swamp-Bank Pact · Mutualism Formed"
    ],
    [
      "芦木接受了你的结盟",
      "The Giant Horsetail Accepts Your Pact"
    ],
    [
      "沼泽边缘成片摇曳的巨型芦木发出沙沙低语，宽阔的轮生叶片将湿润水汽牢牢锁在林下。\n\n“啃食茎叶的古虫源源不断，光靠我自己根本防不胜防。躲进我潮湿的茎丛阴影下吧，只要你替我猎杀这些虫害，这片湿润的林荫就永远向你敞开！”\n\n机制说明：结盟后，你受到的陆地干燥伤害将显著降低，而互利共生又会带来每回合 0.5 血量的增益。但请注意：植物加入互利共生后将放弃光合作用，请务必主动清除啃食芦木的食草节肢动物，保护你的盟友！",
      "Groves of giant horsetails rustle along the mire, their whorled foliage trapping cool moisture beneath.\n\n\"Hungry bugs never stop gnawing my stems. Hide in my damp shade—hunt down these pests, and this humid shelter is yours!\"\n\nMechanics: Allied under the foliage, your desiccation damage drops sharply, while Mutualism restores +0.5 HP per round. Remember that allied plants suspend Photosynthesis—hunt the grazing arthropods to protect your ally!"
    ],
    [
      "携手扎根水岸",
      "Take Shelter by the Bank"
    ],
    [
      "道不同不相为谋",
      "Different Worlds, Different Needs"
    ],
    [
      "早期种子蕨拒绝了你的结盟",
      "The Early Seed Fern Declines"
    ],
    [
      "阳光毫无遮拦地洒在干裂的红褐色高地上，矮壮的早期种子蕨在热风中纹丝不动。\n\n“我扎根在干燥的高地边缘，树冠低矮稀疏，根本给不了你两栖皮肤渴望的浓荫与湿气；沼泽里的虫害也离我很远。我们现在并非彼此的答案，去低洼潮湿处找鳞木或芦木碰碰运气吧。”",
      "Harsh sun bakes the dry ochre ridge where the sturdy seed fern stands unmoved in the hot wind.\n\n\"I grow on dry uplands with a sparse, low crown—I can't give your damp skin the shade it craves, and swamp pests rarely reach me. We aren't meant for each other yet. Try the Scale Tree or Giant Horsetail down in the mire.\""
    ],
    [
      "返回煤林另寻盟友",
      "Return to the Coal Forest"
    ],
    [
      "普莫诺蝎冷哼一声挥舞巨螯：它只把湿滑无甲的你当成竞争对手与潜在猎物，拒绝了互利共生。",
      "Pulmonoscorpius snaps its massive pincers—it sees your soft, damp body as a rival and a meal, and refuses Mutualism."
    ],
    [
      "大型离片椎两栖霸主死守着残存猎物，视你为生死死敌，拒绝了互利共生。",
      "The Giant Temnospondyl guards its dwindling prey fiercely and refuses Mutualism with a mortal rival."
    ],
    [
      "面对两栖掠食者，食草节肢动物根本不敢与天敌结盟，果断拒绝了互利共生。",
      "Faced with an amphibian predator, the herbivorous arthropods flatly refuse to ally with their hunter."
    ],
    [
      "捕食成功，但你吞不下去",
      "Caught it—but couldn't swallow!"
    ],
    [
      "捕食受挫",
      "Feeding Stalled"
    ],
    [
      "干燥虫壳卡在咽喉，未能回血",
      "Dry chitin stuck in your throat—no HP gained."
    ],
    [
      "陆地摄食受挫",
      "Terrestrial Feeding Trouble"
    ],
    [
      "离开水流之后，连吞下一口食物都成了难题",
      "Out of Water, Even Swallowing Is a Struggle"
    ],
    [
      "你明明精准咬中了猎物，却没能顺利咽下回血！在水中时，鱼类只要猛然张口就能靠水流负压把猎物直接吸进喉咙；可空气密度只有水的八百分之一，负压吸食彻底失灵。粗糙带刺的干燥虫壳死死卡在干涩的咽喉里，让你一时难以下咽。\n\n在尚未完成消化系统改造前，陆地捕食将有一定概率出现捕食成功但未能回血的情况。",
      "You bit straight into your prey—yet couldn't get it down to heal! Underwater, fish snap open their jaws and let water suction pull food down the throat. Air is 800 times thinner, so suction feeding fails completely, leaving dry, spiny chitin wedged in your parched throat.\n\nUntil you upgrade your digestive system, land hunts have a chance to succeed without restoring HP."
    ],
    [
      "继续求生",
      "Press On"
    ],
    [
      "第 1 次抉择 消化系统改造",
      "Choice 1 · Digestive Overhaul"
    ],
    [
      "捕食屡屡受挫，你决定如何改造消化系统？",
      "Feeding Keeps Failing—How Will You Upgrade Digestion?"
    ],
    [
      "前几个回合里，干燥带刺的陆生节肢动物一次次卡在干涩的咽喉里，让你空有猎物却难以下咽。面对陆地摄食的燃眉之急，你必须立刻选定一项消化系统改造方向：",
      "Over the past few rounds, dry, spiny land arthropods have repeatedly jammed in your parched throat, leaving you unable to swallow what you catch. Pick an urgent digestive upgrade:"
    ],
    [
      "A. 演化厚重碾碎齿板",
      "A. Heavy Crushing Tooth Plates"
    ],
    [
      "将颌齿全面加宽磨平，先用厚实齿板把节肢动物外骨骼压碎磨细，再尝试吞咽",
      "Widen and flatten your teeth into crushing plates to grind arthropod armor into fine powder before swallowing."
    ],
    [
      "B. 演化口腔黏液腺与肌肉舌",
      "B. Salivary Glands & Muscular Tongue"
    ],
    [
      "让口腔持续分泌湿润黏液包裹干燥食物，同时强化底舌骨骼与肌肉推送食团入喉",
      "Secrete lubricating mucus to coat dry prey, and remodel the gill-floor into a muscular tongue that pushes food down the throat."
    ],
    [
      "C. 加粗食道肌肉强力挤压",
      "C. Muscular Esophageal Crushing"
    ],
    [
      "省去口腔处理步骤，大幅加粗食道环状平滑肌，靠强力蠕动把整只猎物硬挤进胃部",
      "Skip oral processing and thicken the esophageal muscles to force whole prey straight into the stomach."
    ],
    [
      "D. 抓到虫子叼回水塘泡软",
      "D. Soak Caught Bugs in a Pond"
    ],
    [
      "既然水里吸食又顺手又省力，不如把陆地昆虫叼回泥塘泡透了再一口吸进去",
      "Since underwater suction worked so well, carry every caught bug back to a puddle to soak before eating."
    ],
    [
      "第 2 次抉择 皮肤系统改造",
      "Choice 2 · Skin Overhaul"
    ],
    [
      "林冠化作枯木，你如何应对干燥季风？",
      "The Canopy Is Gone—How Will You Face the Dry Wind?"
    ],
    [
      "随着盟友在雨林崩溃中倒下，头顶最后的阴湿遮蔽彻底消失。干燥的热风直接刮在你薄而透水的两栖皮肤上，水分流失骤然失控。你必须立刻做出抉择：",
      "With your plant ally collapsed in the drought, the last humid canopy is gone. Parched winds lash your thin, permeable amphibian skin as water loss spirals out of control. Decide now:"
    ],
    [
      "A. 表皮角质化形成致密鳞片",
      "A. Keratinized Scales & Lipid Seal"
    ],
    [
      "推动表皮角蛋白角质化并嵌入疏水脂质层，从物理与化学双层面封死水分蒸发通道",
      "Build dense keratinized scales infused with hydrophobic lipids to seal off water evaporation."
    ],
    [
      "B. 分泌高黏度多糖锁水膜",
      "B. Thick Mucus Moisture Coat"
    ],
    [
      "扩增真皮黏液腺，用持续分泌的致密湿润黏液包裹全身以减缓体表蒸发",
      "Expand dermal mucus glands to blanket your body in thick, wet slime that slows evaporation."
    ],
    [
      "C. 演化皮下汗腺与散热网",
      "C. Sweat Glands & Cooling Network"
    ],
    [
      "通过主动调节体表排液与局部蒸发降温，抵消干燥酷热带来的表皮灼伤",
      "Evolve active sweat glands and skin capillaries to cool your body through evaporation."
    ],
    [
      "D. 把大量的水提前囤积在体内",
      "D. Store Huge Reserves of Water Inside"
    ],
    [
      "趁着泥沼尚未彻底蒸发，拼命在皮下与体腔深处储备海量水分，靠吃老本硬熬旱季",
      "Gulp down massive water reserves beneath your skin and body cavity to ride out the dry season."
    ],
    [
      "第 3 次抉择 循环系统改造",
      "Choice 3 · Circulatory Overhaul"
    ],
    [
      "离开水体浮力后，血液输送全面告急",
      "Without Buoyancy, Your Circulation Hits Its Limit"
    ],
    [
      "上一回合长距离追猎后的剧烈眩晕让你警铃大作。脱离水体浮力后，血液对抗重力回流并泵向大脑的阻力成倍飙升；在开阔旱原上反复奔跑与周旋又大幅拉高了全身耗氧负荷，你的心脏已不堪重负。你必须立刻升级血液输送方案：",
      "That sudden bout of dizziness after chasing prey set off every alarm. Without water buoyancy, pumping blood uphill against gravity to your brain takes far more force, while sprinting across open drylands multiplies oxygen demand. Upgrade your circulation now:"
    ],
    [
      "A. 扩增全身毛细血管网密度",
      "A. Dense Whole-Body Capillary Network"
    ],
    [
      "在肌肉、皮肤与大脑深处成倍铺设细密毛细血管网，大幅缩短氧气扩散距离以缓解组织缺氧",
      "Multiply capillary density across muscles, skin, and brain to shorten oxygen diffusion distances."
    ],
    [
      "B. 演化心室隔膜与双循环分流",
      "B. Ventricular Septum & Double Circuit"
    ],
    [
      "在心室内构建肌性隔膜，保持低压保护脆弱肺血管，同时单独拉高泵向全身的动脉血压",
      "Build a muscular ventricular septum to keep lung pressure safely low while boosting arterial pressure to the body."
    ],
    [
      "C. 动脉串联多座辅助肌泵",
      "C. Distributed Auxiliary Artery Pumps"
    ],
    [
      "在躯干与四肢动脉中演化分布式微型肌泵与瓣膜接力推送血液，逐段克服陆地重力阻力",
      "Add miniature muscular relay pumps and valves along trunk and limb arteries to push blood against gravity."
    ],
    [
      "D. 平时心脏停跳以极致省电",
      "D. Pause Your Heart Between Hunts"
    ],
    [
      "既然陆地供血如此耗能，不如平时静止停跳降低消耗，等猎物爬到嘴边再一键重启",
      "Save energy by stopping your heart while resting, then restart it when prey walks by."
    ],
    [
      "第 4 次抉择 生殖系统改造",
      "Choice 4 · Reproductive Overhaul"
    ],
    [
      "即使你已不再害怕干旱，你仍然无法离开水产卵",
      "You No Longer Fear Drought—Yet Still Need Water to Breed"
    ],
    [
      "你终于能在干旱的内陆稳住自己的性命，可方圆数十里内最后一片沼泽也已干裂成硬土。你产下的无壳胶质卵一离开水便迅速干瘪，种群的繁殖已被彻底锁死。面对最后一道生殖壁垒，你决定：",
      "You can now survive on arid land, yet the last swamp for miles has cracked into dry clay. Your shell-less jelly eggs shrivel within hours out of water, locking Reproduction completely. Facing this final reproductive barrier, you choose:"
    ],
    [
      "A. 加强亲代抚育与持续护卵",
      "A. Intensive Parental Egg Guarding"
    ],
    [
      "亲代轮流用湿润体表严密包裹卵群，并频繁往返寻找微弱露水与潮湿腐殖质润湿卵囊",
      "Coil around the clutch in shifts and haul back dew and damp humus to keep the eggs moist."
    ],
    [
      "B. 转为体内滞留发育与胎生",
      "B. Internal Retention & Live Birth"
    ],
    [
      "彻底放弃体外产卵，直接将受精卵滞留在湿润安全的母体输卵管内直至幼体成形",
      "Abandon egg-laying altogether and retain fertilized eggs inside the body until young emerge."
    ],
    [
      "C. 改为地下深穴产卵与穴居",
      "C. Deep Underground Burrow Nesting"
    ],
    [
      "深挖地下避光土穴并在深层泥土中产卵，借地下土层隔绝烈日与干燥季风",
      "Dig deep shaded burrows to lay eggs in subsoil away from harsh sun and dry wind."
    ],
    [
      "D. 演化多层胚胎膜与透气保护壳",
      "D. Multi-Membrane Shelled Land Egg"
    ],
    [
      "在卵内构筑独立液囊、营养卵黄、储废囊腔与换气薄膜，外覆坚韧透气外壳供旱地独立发育",
      "Package a private fluid sac, yolk supply, waste chamber, and gas membrane inside a tough, breathable shell."
    ],
    [
      "消化系统革新完成 获得【唾液腺与肌肉舌】",
      "Digestive Overhaul Complete · [Salivary Glands & Muscular Tongue]"
    ],
    [
      "陆地捕猎豁然开朗，两栖类天赋正式启动",
      "Land Hunting Unlocked—Amphibian Talent Active!"
    ],
    [
      "消化系统科普 为什么鱼没有口水，登陆后却必须长出唾液腺与舌头？",
      "Digestive Physiology · Why Land Vertebrates Needed Saliva and Tongues"
    ],
    [
      "地质事件：石炭纪雨林崩溃事件",
      "Geological Event: Carboniferous Rainforest Collapse"
    ],
    [
      "煤林轰然倒塌，你的植物盟友彻底崩溃",
      "The Coal Forest Falls—Your Plant Ally Collapses"
    ],
    [
      "古生物科普 石炭纪雨林崩溃事件",
      "Paleontology · The Carboniferous Rainforest Collapse"
    ],
    [
      "皮肤系统革新完成 获得【角质鳞片】",
      "Skin Overhaul Complete · [Keratinized Scales]"
    ],
    [
      "防水鳞甲锁住生机，你告别了体表失水",
      "Waterproof Scales Seal In Your Moisture"
    ],
    [
      "皮肤系统科普 皮肤锁水的真正功臣不只是鳞片",
      "Integumentary Biology · What Truly Waterproofs Land Skin"
    ],
    [
      "循环系统革新完成 获得【双循环心脏】",
      "Circulatory Overhaul Complete · [Double-Circuit Heart]"
    ],
    [
      "体肺分流就位，你的耐力与爆发力全面跃升",
      "Double Circulation Online—Stamina Restored"
    ],
    [
      "循环系统科普 为什么陆地动物不能只靠一颗鱼心？",
      "Circulatory Physiology · Why Land Animals Outgrew the Fish Heart"
    ],
    [
      "生殖系统革命完成 获得【羊膜卵】",
      "Reproductive Revolution Complete · [Amniotic Egg]"
    ],
    [
      "随身携带私人小池塘，你成为了最早的羊膜动物！",
      "A Private Pond in a Shell—You Are Now an Early Amniote!"
    ],
    [
      "生殖系统科普 羊膜卵为何是征服大陆的终极通行证？",
      "Evolutionary Biology · Why the Amniotic Egg Conquered the Continents"
    ],
    [
      "晒成石炭纪风干标本",
      "Sun-Dried Carboniferous Specimen"
    ],
    [
      "与巨型石松同葬煤层",
      "Buried in the Coal Seam Together"
    ],
    [
      "放任虫害啃塌了你的庇护所",
      "Pests Devoured Your Only Shelter"
    ],
    [
      "石炭纪干噎挑战冠军",
      "Carboniferous Dry-Swallow Champion"
    ],
    [
      "硬核吞咽，物理破防",
      "Hardcore Swallowing, Internal Damage"
    ],
    [
      "石炭纪浣熊的悲剧",
      "Tragedy of the Carboniferous Raccoon"
    ],
    [
      "石炭纪原味叫花蜥",
      "Clay-Baked Carboniferous Lizard"
    ],
    [
      "越降温越干瘪的加湿器",
      "A Humidifier Drying Itself Out"
    ],
    [
      "骆驼式的生存智慧",
      "Camel-Style Survival Wisdom"
    ],
    [
      "管网越密，血流越慢",
      "Denser Vessels, Crashed Pressure"
    ],
    [
      "管线太多，同步崩溃",
      "Too Many Pumps, Total Failure"
    ],
    [
      "永久关机的省电大师",
      "Power-Saving Permanent Shutdown"
    ],
    [
      "寸步不离也守不住干瘪的卵",
      "Guarded Closely, Still Dried Out"
    ],
    [
      "地下室里的绝望奶爸",
      "Desperate Dad in a Dry Basement"
    ],
    [
      "在肠子里孕育胎儿",
      "Raising a Fetus in Your Gut"
    ],
    [
      "连续两回合未能进食，支系在饥饿中崩溃",
      "Two Rounds Without Food—Starvation Claims Your Lineage"
    ],
    [
      "食草猎物清空，食物链断裂导致连带淘汰",
      "Prey Wiped Out—Food-Web Collapse Eliminates You"
    ],
    [
      "未能扛住雨林崩溃与盟友倒下的连环重创",
      "Crushed by Rainforest Collapse and Ally Loss"
    ],
    [
      "功亏一篑，未能在荒原上确立新秩序",
      "So Close—Failed to Establish Dominance in Time"
    ],
    [
      "你的支系止步于石炭纪荒原",
      "Your Lineage Ends on the Carboniferous Drylands"
    ],
    [
      "石炭纪通关 基部羊膜动物分叉节点",
      "Carboniferous Cleared · Basal Amniote Crossroads"
    ],
    [
      "欢迎来到陆地演化的伟大十字路口",
      "Welcome to the Great Crossroads of Land Evolution"
    ],
    [
      "演化生物学科普 什么是基部类群？",
      "Evolutionary Biology · What Is a Basal Group?"
    ],
    [
      "石炭纪终局 永久分叉存档点",
      "Carboniferous Finale · Permanent Branching Savepoint"
    ],
    [
      "演化十字路口：两条平行的伟大征途",
      "Evolutionary Crossroads: Two Parallel Journeys"
    ],
    [
      "路线 A：合弓纲（单孔类之路）",
      "Path A: Synapsida (Path to Mammals)"
    ],
    [
      "路线 B：蜥形纲（双孔类之路）",
      "Path B: Sauropsida (Path to Dinosaurs & Birds)"
    ],
    [
      "下一页：迈向演化分叉 →",
      "Next: Evolutionary Divergence →"
    ],
    [
      "立即切换另一条线",
      "Switch to the Other Branch"
    ],
    [
      "从头重玩石炭纪",
      "Replay Carboniferous from Round 1"
    ],
    [
      "保存分支并返回大厅",
      "Save Branch & Return to Lobby"
    ],
    [
      "石炭纪 永久分叉存档点",
      "Carboniferous · Permanent Branching Savepoint"
    ],
    [
      "已检测到基部类群分叉存档点",
      "Basal Group Branching Savepoint Found"
    ],
    [
      "从第 1 回合重新游玩",
      "Replay from Round 1"
    ],
    [
      "直达基部类群分叉点",
      "Jump to Branching Crossroads"
    ],
    [
      "繁殖（已锁定：无水产卵）",
      "Reproduce (Locked: No Water to Lay Eggs)"
    ],
    [
      "繁殖 (+2血/下回合 冷却2回合)",
      "Reproduce (+2 HP next round · 2-round CD)"
    ],
    [
      "捕食（眩晕无法捕食）",
      "Predation (Dizzy—Cannot Hunt)"
    ],
    [
      "触发被动技：孵化羊膜卵",
      "Passive Triggered: Hatch Amniotic Egg"
    ],
    [
      "立刻孵化羊膜卵（+3 血）",
      "Hatch Amniotic Egg Now (+3 HP)"
    ],
    [
      "暂不发动",
      "Skip for Now"
    ],
    [
      "回到第 1 次抉择（消化系统）",
      "Return to Choice 1 (Digestion)"
    ],
    [
      "回到第 2 次抉择（皮肤系统）",
      "Return to Choice 2 (Skin)"
    ],
    [
      "回到第 3 次抉择（循环系统）",
      "Return to Choice 3 (Circulation)"
    ],
    [
      "回到第 4 次抉择（生殖系统）",
      "Return to Choice 4 (Reproduction)"
    ],
    [
      "风干标本",
      "Sun-Dried Specimen"
    ],
    [
      "煤层葬礼",
      "Coal-Seam Burial"
    ],
    [
      "牢不可破的联盟",
      "Unbreakable Union"
    ],
    [
      "雨林重击",
      "Rainforest Blow"
    ],
    [
      "石炭纪干噎冠军",
      "Dry-Swallow Champion"
    ],
    [
      "硬核吞咽",
      "Hardcore Swallow"
    ],
    [
      "石炭纪浣熊",
      "Carboniferous Raccoon"
    ],
    [
      "原味叫花蜥",
      "Clay-Baked Lizard"
    ],
    [
      "荒原加湿器",
      "Arid Humidifier"
    ],
    [
      "管网失压",
      "Pressure Crash"
    ],
    [
      "同步崩溃",
      "Sync Collapse"
    ],
    [
      "省电关机",
      "Power-Save Shutdown"
    ],
    [
      "守不住的胶质卵",
      "Unshielded Jelly Eggs"
    ],
    [
      "通关石炭纪可解锁永久分叉存档点，分别体验合弓纲与蜥形纲两条平行演化线。",
      "Clear Carboniferous to unlock a permanent branching savepoint and explore both Synapsida and Sauropsida lines."
    ],
    [
      "继承自泥盆纪的骨化脊柱结构，脱离水体浮力独立承载陆地重力。",
      "An ossified vertebral column inherited from the Devonian, supporting your weight against gravity without water's buoyancy."
    ],
    [
      "继承自志留纪的上下颌结构，赋予主动捕猎能力。",
      "Upper and lower jaws inherited from the Silurian, enabling active predation."
    ],
    [
      "锐利的有颌类真齿，提升撕咬穿透力。",
      "Sharp true gnathostome teeth that increase biting penetration."
    ],
    [
      "神经轴突脂质绝缘层，保证神经信号高速跳跃传导。",
      "A lipid insulating sheath around nerve axons that speeds up saltatory signal conduction."
    ],
    [
      "双侧立体嗅觉定位器官。",
      "Paired olfactory organs for stereo scent tracking."
    ],
    [
      "头骨与肩带间的活动裂隙雏形，提供初步转向能力。",
      "An early movable gap between skull and shoulder girdle, allowing basic head turning."
    ],
    [
      "内耳三维空间平衡系统。",
      "An inner-ear sensory system for three-dimensional balance."
    ],
    [
      "继承自泥盆纪淡水的肾小球排泄与体液调节结构。",
      "Glomerular kidneys inherited from Devonian freshwaters for waste excretion and fluid balance."
    ],
    [
      "由鱼鳔血管化特化而来的空气呼吸囊，支持在陆地呼吸空气。",
      "Vascularized air-breathing sacs evolved from the swim bladder, allowing you to breathe air on land."
    ],
    [
      "由偶鳍改造而来的带指趾骨骼四肢，支撑躯干在陆地爬行。",
      "Bony, digit-bearing limbs remodeled from paired fins to haul your body across land."
    ],
    [
      "告别四亿年水生演化阶段，踏上陆地新世界的里程碑。",
      "A watershed milestone ending 400 million years in water and opening the terrestrial frontier."
    ],
    [
      "第 1 回合：干燥的陆地空气正在迅速抽走你湿润皮肤的水分。请尽快在操作面板中寻找合适的陆地伙伴建立互利共生，同时稳健捕食。",
      "Round 1: Dry terrestrial air is rapidly draining moisture through your permeable skin. Open the action panel to form a mutualism with a suitable land partner while hunting steadily."
    ],
    [
      "口腔腺体源源不断分泌出湿润黏液，配合灵活伸展的肌肉舌，干硬带刺的陆生节肢动物终于不再卡喉！进化特征【唾液腺与肌肉舌】已载入你的身体构型，捕食不再出现卡喉不回血。\n\n重要提示：你的两栖类天赋现已正式启动！从此你捕食无脊椎动物时将额外造成 +1 点伤害（目标多扣 1 血），你自身的回血保持不变（仍为 +1）。趁着这份锋芒，替你的植物盟友清除林下虫害吧！",
      "Oral glands now coat every bite in slick mucus while a flexible muscular tongue sweeps dry, spiny arthropods straight down your throat! [Salivary Glands & Muscular Tongue] has been added to your body plan—you will no longer choke and lose healing when hunting.\n\nImportant: Your Amphibian Talent is now active! Hunting invertebrates deals +1 bonus damage (the target loses 1 extra HP), while your own healing remains +1 HP. Put this edge to work and clear the herbivores chewing on your plant ally!"
    ],
    [
      "水生鱼类靠水流负压就能把猎物直接吸进食道，水本身就是现成的润滑剂，因此鱼类既没有真正的唾液腺，也没有灵活的肌肉舌。踏上陆地后，空气既吸不动食物、也无法润湿干硬的猎物，脊椎动物才首次演化出真正意义上的唾液腺与可动肌肉舌，专门负责粘捕、润湿并将干燥食团推送入喉。",
      "Aquatic fishes suck prey straight into their gullet using water pressure, with the surrounding water acting as built-in lubricant—so they never needed true salivary glands or a mobile muscular tongue. On land, thin air can neither pull food in nor moisten dry prey, driving vertebrates to evolve true salivary glands and a muscular tongue to catch, lubricate, and push dry food down the throat."
    ],
    [
      "继续守护煤林",
      "Keep Guarding the Coal Forest"
    ],
    [
      "连绵数千万年的热带煤林沼泽终于在干冷气候中彻底瓦解！鳞木与芦木大片倒伏成未来的煤层，头顶最后一片阴湿林冠随之消散。你承受了兼性互利共生伙伴崩溃带来的 -2 血重创，彻底失去了林冠遮蔽。\n\n更严峻的是，周遭水塘已全面干涸，你那层无壳胶质卵无法在陆地孵化，种群的繁殖已被锁死！你必须挺过眼前的干旱绝境。",
      "The equatorial coal swamps that stood for tens of millions of years have finally shattered under a cold, arid climate! Scale Trees and Giant Horsetails topple into future coal seams, stripping away the last damp canopy overhead. Your facultative mutualism partner's collapse deals a heavy -2 HP blow and leaves you completely exposed.\n\nWorse still, every nearby pond has dried up. Your shell-less jelly eggs cannot survive on dry ground, locking your reproduction! You must weather the arid wasteland ahead."
    ],
    [
      "约 3.05 亿年前的晚石炭世，冰期降温与大陆拼合导致赤道热带煤林骤然萎缩并碎裂成孤立的绿洲岛屿。高度依赖湿润沼泽的巨型石松与巨型两栖类遭受重创，而耐旱的早期裸子植物与摆脱了水体束缚的羊膜动物则由此崛起，彻底改写了陆地生态格局。",
      "Around 305 million years ago in the Late Carboniferous, glacial cooling and continental collision abruptly shrank the equatorial coal forests into isolated oasis islands. Giant lycopsids and swamp-bound amphibians were devastated, opening the stage for drought-tolerant early gymnosperms and water-independent amniotes to reshape terrestrial life."
    ],
    [
      "直面干旱荒原",
      "Face the Arid Wastes"
    ],
    [
      "表皮外层角蛋白与疏水脂质屏障密密实实封住了水分蒸发通道！进化特征【角质鳞片】已载入你的身体构型，你从此不再惧怕陆地的干燥，同时也失去了喜湿的属性。\n\n接下来请稳健捕食并善用潜行伏击续航，准备迎战闯入荒原的新对手。",
      "Outer epidermal keratin and hydrophobic lipids have sealed off evaporation! [Keratinized Scales] has been added to your body plan—you no longer suffer terrestrial desiccation, and you have shed the Moisture-Loving trait.\n\nHunt steadily, rely on Stealth Ambush to stay healthy, and brace for a new rival entering the wasteland."
    ],
    [
      "单纯的角蛋白层其实仍会缓慢透水。陆生脊椎动物真正的防水核心是填充在角质层细胞间隙中的中性脂质与神经酰胺层，它们像砖墙缝隙里的防水水泥一样把体表水分蒸发率压低了数十倍，这一底层结构至今仍保留在鸟类与人类的皮肤里。",
      "Keratin alone still leaks water slowly. The real waterproofing breakthrough in terrestrial vertebrates is the layer of neutral lipids and ceramides packed between dead cornified cells—acting like waterproof mortar between bricks to slash water loss by an order of magnitude. Birds and humans still rely on this exact architecture today."
    ],
    [
      "继续荒原求生",
      "Press On Across the Wastes"
    ],
    [
      "心室隔膜成功把低压肺循环与高压体循环分流开来，富含氧气的鲜红动脉血源源不断冲上大脑与四肢！进化特征【双循环心脏】已载入你的身体构型，你彻底克服了陆地重力下的供血负荷。\n\n然而最后一口泥塘也在不断萎缩，种群依然无法繁殖。请继续稳住局势，寻找打破生殖枷锁的契机。",
      "A ventricular septum now separates low-pressure pulmonary flow from high-pressure systemic flow, surging oxygen-rich blood to your brain and limbs! [Double-Circulation Heart] has been added to your body plan, conquering terrestrial gravity's strain on circulation.\n\nYet the last muddy pond is shrinking fast, and your lineage still cannot breed. Hold steady and watch for a chance to break the reproductive shackle."
    ],
    [
      "鱼类是一心房一心室的单循环，血液流经细密的鳃毛细血管后血压骤降，全靠水体浮力勉强流回全身。登陆后对抗重力必须把体循环血压拉高，但同样的高压会直接冲破娇嫩的肺毛细血管；因此陆生脊椎动物必须演化出体循环高压、肺循环低压的双循环心脏。",
      "Fishes use a single-circuit, two-chambered heart: blood pressure plunges after passing through fine gill capillaries, relying on buoyancy to return. Fighting gravity on land demands high systemic pressure, but that same pressure would rupture delicate lung capillaries—forcing terrestrial vertebrates to evolve a dual-pressure, double-circulation heart."
    ],
    [
      "坚守荒原",
      "Hold the Wasteland"
    ],
    [
      "你在壳内构筑出羊膜、尿囊、绒毛膜与卵黄囊的精妙结构，彻底剪断了拴在水塘边的最后一根脐带！进化特征【羊膜卵】已载入你的身体构型，你正式晋升为基部羊膜动物。\n\n重大质变：\n1. 你的先天属性已转为喜干，从此彻底免疫石炭纪雨林崩溃事件伤害。\n2. 陆地繁殖锁定已全面解除（恢复每 2 回合可繁殖一次）。\n3. 爬行类专属被动技孵化已激活：当你的血量降至 2 及以下时，可随时发动孵化羊膜卵，瞬间回复 +3 血（全场限一次）！\n\n最终目标已公布：在无植物结盟的干旱荒原中独立完成 2 次陆地繁殖，并彻底淘汰死守残存泥塘的大型离片椎两栖霸主！",
      "Inside a breathable shell, you have assembled the amnion, allantois, chorion, and yolk sac—severing the last tether to the pond! [Amniotic Egg] has been added to your body plan, and you have ascended into a Basal Amniote.\n\nMajor Breakthroughs:\n1. Your innate trait has shifted to Arid-Adapted, making you completely immune to Carboniferous Rainforest Collapse damage.\n2. Terrestrial reproduction is unlocked (you can breed once every 2 rounds again).\n3. Reptilian Passive Skill [Hatch] is active: whenever your HP drops to 2 or below, you may hatch your amniotic egg to instantly restore +3 HP (once per game)!\n\nFinal Objective: Complete 2 independent land reproductions in the arid wastes without a plant ally, and eliminate the Giant Temnospondyl clinging to the last mudhole!"
    ],
    [
      "羊膜囊在蛋壳内为胚胎包住了一汪自备的羊水池塘，卵黄囊备齐发育全程的营养干粮，尿囊专门安全囤放代谢废物，绒毛膜紧贴多孔蛋壳负责呼吸换气。从此脊椎动物再也不必为了产卵而回到水边，真正开启了征服大陆腹地的时代。",
      "Inside the shell, the amnion wraps the embryo in its own private pond, the yolk sac packs a full ration of nutrients, the allantois safely stores metabolic waste, and the chorion exchanges gases through the porous shell. Vertebrates no longer had to return to water to lay eggs—the conquest of the continental interior had begun."
    ],
    [
      "开启最终决战",
      "Begin the Final Showdown"
    ],
    [
      "消化改造已生效 隐患浮现",
      "Digestive Overhaul Active · Hidden Risk"
    ],
    [
      "你的颌齿宽厚如磨盘，但口腔干涩无比",
      "Millstone Jaws, Parched Mouth"
    ],
    [
      "宽大的齿板确实把节肢动物的外骨骼碾成了细碎的粉末。然而没有液体润湿，干燥的几丁质碎粉像细沙一样糊在你的咽喉深处，吞咽愈发困难，呛咳与窒息正在步步逼近……",
      "Broad tooth plates crush arthropod exoskeletons into fine powder. Without liquid lubrication, however, dry chitin dust cakes your throat like sand, making every swallow harder as choking closes in..."
    ],
    [
      "食道肌肉强力挤压，却划开了脆弱内壁",
      "Powerful Esophagus, Torn Lining"
    ],
    [
      "你省去了口腔润湿，全靠粗壮的食道平滑肌硬生生把带刺的干燥虫壳往下挤。尖锐的几丁质芒刺瞬间划破了干涩的食道壁，内出血正在一点点耗尽你的体力……",
      "Skipping oral lubrication, you rely on thick esophageal muscles to force spiny, dry shells downward. Razor-sharp chitin spines slice through the dry lining, draining your strength through internal bleeding..."
    ],
    [
      "皮肤改造已生效 隐患浮现",
      "Skin Overhaul Active · Hidden Risk"
    ],
    [
      "厚重黏液裹满全身，却粘上了漫天干尘",
      "Slime-Coated, Caked in Dust"
    ],
    [
      "浓稠的多糖黏液刚分泌到体表，便在干热沙风里迅速粘满枯叶碎屑与干裂泥尘，在你全身糊成了一层闷热的泥壳。水分与生机仍在一点点流失……",
      "The moment thick polysaccharide mucus coats your skin, hot desert winds plaster it with dead leaves and dust, baking you inside a suffocating mud shell while moisture keeps draining away..."
    ],
    [
      "皮下汗腺全力运转，体液却在加速流失",
      "Sweat Glands Firing, Fluids Draining"
    ],
    [
      "面对干热荒原的炙烤，新演化出的皮下腺体拼命往体表排液降温。然而四周根本没有水源补充，你的皮肤正以肉眼可见的速度干瘪下去……",
      "Under the scorching wasteland sun, your new skin glands pump fluid outward to cool off. With no water anywhere to replenish it, your body shrivels before your eyes..."
    ],
    [
      "体液储水已生效 隐患浮现",
      "Water Hoarding Active · Hidden Risk"
    ],
    [
      "你喝得圆滚滚的，可裸露皮肤依然在疯狂漏水",
      "Belly Full of Water, Skin Still Leaking"
    ],
    [
      "你在最后一口泥潭边拼命把肚皮灌得胀鼓鼓的，试图靠提前囤水熬过旱季。可踏上干燥荒原没走几步，没有锁水屏障的两栖皮肤便像漏底的木桶一样疯狂蒸腾，囤下的水正在一回合回合迅速漏光……",
      "You guzzle water at the last mudhole until your belly bulges, hoping to ride out the drought. Barely a few steps into the arid wastes, your unsealed amphibian skin evaporates it like a leaky bucket, round after round..."
    ],
    [
      "循环改造已生效 隐患浮现",
      "Circulatory Overhaul Active · Hidden Risk"
    ],
    [
      "超强单心室全速泵血，肺部却传出撕裂剧痛",
      "Overpowered Single Ventricle, Rupturing Lungs"
    ],
    [
      "增厚三倍的心肌把体循环血压拉到了前所未有的高度，但同样直面超高压的娇嫩肺毛细血管瞬间渗水破裂，你每迈出一步都在咳出血沫……",
      "Tripled heart muscle drives systemic blood pressure to new heights, but the same surge blows out your delicate lung capillaries, leaving you coughing blood with every stride..."
    ],
    [
      "勉强支撑",
      "Push On Barely"
    ],
    [
      "分散肌泵各自为战，混血顽疾毫无缓解",
      "Uncoordinated Pumps, Blood Still Mixed"
    ],
    [
      "遍布躯干与四肢的辅助肌泵缺乏中枢统一节律，奔跑时彼此逆流内耗；富氧血与缺氧血依旧在单心室里混作一团，全身组织正在严重缺氧中迅速衰竭……",
      "Auxiliary muscle pumps scattered along your trunk and limbs lack central coordination, fighting each other during a sprint while oxygenated and deoxygenated blood still mix inside a single ventricle..."
    ],
    [
      "生殖策略已生效 隐患浮现",
      "Reproductive Strategy Active · Hidden Risk"
    ],
    [
      "你日夜盘绕护卵，却挡不住漫天干风",
      "Guarding the Clutch Against Relentless Dry Winds"
    ],
    [
      "你拼尽全力用身体护住卵群，四处寻找微弱湿气润湿卵囊。然而在连年极旱的荒原上，裸露的胶质卵依旧迅速干瘪，你在旱地上的繁殖屡屡落空……",
      "You coil around your clutch day and night, scouring for traces of dampness to keep them wet. Yet under relentless wasteland winds, naked jelly eggs still shrivel away, foiling every attempt to breed..."
    ],
    [
      "面对现实",
      "Face Reality"
    ],
    [
      "你把胶质卵埋进了干裂的地下土穴",
      "Jelly Eggs Buried in Parched Earth"
    ],
    [
      "你试着避开烈日在地下深挖土穴产卵，但连年极旱让深层土壤同样干裂如砖。干燥土粒通过毛细作用迅速抽干了胶质卵里的水分，每一次繁殖尝试都悄无声息地化作泡影……",
      "You dig deep burrows to shield your eggs from the sun, but years of drought have baked even the subsoil into dry brick. Parched soil grains wick the moisture straight out of your jelly eggs, turning every clutch to dust..."
    ],
    [
      "无膜胶质卵滞留体内，母体开始发热衰竭",
      "Unprotected Eggs Retained, Maternal Failure"
    ],
    [
      "你强行把受精卵留在了湿润的输卵管内。然而在没有绒毛膜、尿囊与胎盘提供氧气交换和免疫隔离的情况下，滞留体内的胚胎很快缺氧坏死，致命感染正在侵蚀母体……",
      "You force fertilized eggs to remain inside your body. Without a chorion, allantois, or placenta to supply oxygen and immune separation, the trapped embryos quickly suffocate and decay, triggering fatal infection..."
    ],
    [
      "苦苦支撑",
      "Hang On"
    ],
    [
      "演化支系中断 陆地干涸",
      "Lineage Ended · Desiccated on Land"
    ],
    [
      "裸露湿润的两栖皮肤在开阔陆地上根本扛不住持续蒸腾，单靠进食与繁殖根本补不回越来越快的失水。提示：本关初期的大方向是寻找合适的陆地伙伴建立互利共生，借助其微生境撑过初登期。",
      "Exposed, permeable amphibian skin cannot withstand relentless evaporation on open land; hunting and breeding alone cannot outpace escalating dehydration. Tip: Early in this chapter, seek a suitable land partner for mutualism to survive under its humid microhabitat."
    ],
    [
      "生理生态科普 两栖类皮肤的透水宿命",
      "Ecophysiology · The Permeable Fate of Amphibian Skin"
    ],
    [
      "早期两栖类缺乏致密的角质防水屏障，皮肤既薄又湿润，在干燥空气中的水分蒸发速率几乎等同于一滩敞口清水，因此必须依托高湿荫蔽微生境才能在陆地活动。",
      "Early amphibians lacked a dense waterproof keratin barrier. Their thin, moist skin loses water in dry air nearly as fast as an open puddle, forcing them to stay within damp, shaded microhabitats."
    ],
    [
      "演化支系中断 同生共死",
      "Lineage Ended · Bound in Collapse"
    ],
    [
      "你与煤林植物缔结了不可分割的专性互利共生。当石炭纪雨林崩溃事件摧毁了你的植物伙伴，按照自然法则，你也随之在同一瞬间彻底崩溃。提示：在剧变将至的时代，请慎重权衡结盟关系的绑定深度。",
      "You bound yourself to a coal-forest plant in an inseparable obligate mutualism. When the Carboniferous Rainforest Collapse destroyed your partner, nature's rule claimed you in the very same instant. Tip: In an era of looming upheaval, weigh carefully how tightly you bind your fate."
    ],
    [
      "古生态科普 特化者的崩溃陷阱",
      "Paleoecology · The Specialist's Trap"
    ],
    [
      "演化史上，高度专性特化于单一稳定生境的物种往往在黄金时代如鱼得水，却在气候突变、基础生产者崩盘时连带消失；保留一定生态弹性的类群才更有机会熬过危机。",
      "Throughout evolutionary history, extreme specialists thrive in stable golden ages only to vanish alongside their hosts when climate shifts collapse primary producers; lineages that keep ecological flexibility have far better odds of surviving crises."
    ],
    [
      "演化支系中断 林冠早夭",
      "Lineage Ended · Canopy Lost Too Soon"
    ],
    [
      "植物加入互利共生后会放弃光合作用，只能依赖共生回血勉强维生。你未能及时清除围啃盟友的食草节肢动物，导致林冠提前崩溃，失去了唯一遮蔽的你很快被干燥吞噬。提示：结盟后请积极扮演护林者角色。",
      "Once a plant enters mutualism, it forgoes photosynthesis and relies solely on mutualism healing to survive. Failing to clear the herbivorous arthropods chewing on your ally caused the canopy to collapse early, leaving you to dry out. Tip: After allying, actively defend your forest partner."
    ],
    [
      "生态学科普 互利共生不是单方面索取",
      "Ecology · Mutualism Goes Both Ways"
    ],
    [
      "自然界中许多植物与捕食性动物的互利关系建立在庇护与除虫的双向交换上。如果捕食者无法压制植食性害虫，宿主植物便会衰亡，庇护关系也随之瓦解。",
      "Many plant-predator mutualisms in nature rest on a two-way trade of shelter for pest control. If the predator fails to suppress herbivores, the host plant dies and the shelter vanishes with it."
    ],
    [
      "消化改造失误 咽喉堵塞",
      "Digestive Misstep · Choked Throat"
    ],
    [
      "宽大的齿板把虫壳磨成了干燥细粉，却因缺乏湿润与推送机制糊死了咽喉与气管入口，你在饥饿与窒息中耗尽了生机。提示：陆地进食的核心难题不只是把食物咬碎，更在于如何把干燥食物顺利送进食道。",
      "Broad tooth plates ground insect shells into dry powder, only for the unmoistened dust to clog your throat and airway, leaving you to starve and suffocate. Tip: Feeding on land isn't just about crushing prey—it's about moving dry food smoothly down the gullet."
    ],
    [
      "消化改造失误 内壁穿孔",
      "Digestive Misstep · Torn Esophagus"
    ],
    [
      "缺少口腔润湿与灵活引导，强行靠食道平滑肌挤压带刺的干燥虫壳导致严重内出血。提示：想在空气中安全吞下干硬猎物，必须先解决口腔内的润湿与推送问题。",
      "Without oral lubrication or nimble guidance, forcing spiny dry shells down by muscular squeeze alone caused fatal internal bleeding. Tip: To swallow dry prey safely in air, solve lubrication and transport inside the mouth first."
    ],
    [
      "陆地摄食彩蛋 选项 D",
      "Terrestrial Feeding Easter Egg · Option D"
    ],
    [
      "你的思路非常环保，每次抓到肥美的古蟑螂都吭哧吭哧叼回水塘泡软再吸。可惜半路上总会被蹲守在灌木里的普莫诺蝎连虫带人一起截胡；好不容易冲进水塘，松口一泡，猎物又顺着水流漂得无影无踪。",
      "An admirably eco-friendly plan—hauling every plump Ancient Roachoid back to the pond to soak and slurp. Sadly, Pulmonoscorpius lurking in the undergrowth kept ambushing you mid-commute; and the one time you made it to the water and opened your mouth, your dinner floated away with the current."
    ],
    [
      "行为生态科普 浣熊真的在洗食物吗？",
      "Behavioral Ecology · Do Raccoons Really Wash Their Food?"
    ],
    [
      "现代浣熊常把食物放进水里搓揉，看起来像在泡软或讲卫生，其实是因为它们前爪布满高密度触觉神经，沾水能让角质层变软、触觉灵敏度暴增，方便检查食物里有没有硬刺或异物。",
      "Modern raccoons often dunk and rub food in water, looking as if they are washing or softening it. In reality, wetting the skin softens the outer layer over their densely innervated forepaws, dramatically boosting touch sensitivity so they can inspect food for spines or grit."
    ],
    [
      "皮肤改造失误 泥壳闷闭",
      "Skin Misstep · Baked in a Mud Shell"
    ],
    [
      "厚重黏液在干热沙风里粘满枯叶与煤尘，在你体表糊成了一层密不透风的硬泥壳，你亲手把自己闷烤在了荒原上。提示：面对长期干旱，靠体表持续渗液保湿只会适得其反。",
      "Thick mucus trapped dry leaves and coal dust in the scorching wind, sealing you inside an airtight crust of mud that baked you alive. Tip: In a prolonged drought, oozing moisture onto your skin only backfires."
    ],
    [
      "皮肤改造失误 加速脱水",
      "Skin Misstep · Accelerated Dehydration"
    ],
    [
      "在滴水难求的石炭纪旱原上主动往体表排液散热，反而把你体内最后一点水分彻底抽干。提示：在干旱荒原上，皮肤改造的首要大方向是彻底锁水而非主动排液。",
      "Pumping fluid onto your skin to cool off in a bone-dry Carboniferous wasteland drained your last drops of water. Tip: In arid terrain, skin adaptation must lock water in rather than vent it out."
    ],
    [
      "皮肤生理科普 汗腺的演化前提",
      "Skin Physiology · The Prerequisite for Sweat Glands"
    ],
    [
      "汗腺属于后期恒温哺乳动物的衍征，必须建立在已有防水角质层与相对充足水源的基础上；早期陆生羊膜动物的皮肤几乎完全缺乏皮肤腺，靠的就是极致减少水分流失。",
      "Sweat glands are a later specialization of warm-blooded mammals that depend on already having a waterproof epidermis and reliable drinking water. Early terrestrial amniotes had almost completely glandless skin built to minimize every drop of water loss."
    ],
    [
      "皮肤适应彩蛋 选项 D",
      "Skin Adaptation Easter Egg · Option D"
    ],
    [
      "你把肚皮灌得像水袋一样圆滚滚的，雄赳赳气昂昂踏上了干旱荒原。可惜短短两三个回合，裸露透水的两栖皮肤就把你辛苦囤下的水蒸腾得一干二净，你最终还是在一步步脱水中干涸倒下。提示：先堵住漏水的桶壁，储水才有意义。",
      "You marched into the arid wastes proudly with a belly sloshing like a canteen. Within two or three rounds, your permeable amphibian skin had evaporated every drop you hoarded, leaving you parched and collapsed. Tip: Patch the leaky bucket before trying to store water."
    ],
    [
      "生理学科普 沙漠动物耐旱的真正底牌",
      "Physiology · The Real Secret of Desert Survival"
    ],
    [
      "骆驼之所以能在沙漠里长时间不喝水，一方面驼峰中储存的脂肪在体内氧化代谢时确实能产生大量代谢水（脂肪代谢产生水），另一方面更离不开极低蒸发率的防水表皮、鼻腔冷凝回水结构与极致浓缩尿液的节水肾脏。如果没有防水皮肤兜底，单靠囤水或代谢产水都会迅速蒸腾殆尽。",
      "Camels endure long stretches without drinking partly because oxidizing fat in their humps yields metabolic water—but far more critically because of low-evaporation waterproof skin, nasal moisture-recovery passages, and ultra-concentrating kidneys. Without waterproof skin first, hoarded or metabolic water simply evaporates away."
    ],
    [
      "循环改造失误 血压崩盘",
      "Circulatory Misstep · Blood Pressure Collapse"
    ],
    [
      "你在肌肉与大脑里铺满了密密麻麻的毛细血管网，总横截面积瞬间暴增。然而在心泵推动力不足的前提下，过度扩张的毛细血管床让全身血压瞬间断崖式暴跌，大脑在失压与休克中迅速熄灭。",
      "You packed dense capillary beds throughout your brain and muscles, massively expanding total vascular cross-section. Without a stronger pump behind it, systemic blood pressure fell off a cliff, snuffing out your brain in hypotensive shock."
    ],
    [
      "循环生理科普 毛细血管网与总外周阻力",
      "Circulatory Physiology · Capillary Beds & Vascular Pressure"
    ],
    [
      "血管床总容量大幅增加时，若没有足够的动脉压与心输出量支撑，血液会大量滞留在微循环中导致回心血量骤减、有效循环血量不足，反而引发致命的低血压休克。",
      "When total vascular capacity balloons without matching arterial pressure and cardiac output, blood pools in the microcirculation, starving venous return and triggering fatal hypotensive shock."
    ],
    [
      "循环改造失误 节律崩盘",
      "Circulatory Misstep · Rhythm Collapse"
    ],
    [
      "分散在躯干与四肢的辅助肌泵缺乏中枢统一节律，奔跑时彼此逆流内耗，血流在动脉里彻底紊乱停滞，你在荒原追逐中骤然倒下。",
      "Auxiliary muscle pumps scattered through your body lacked central timing; during a chase they pushed against one another, snarling arterial flow to a halt until you dropped mid-stride."
    ],
    [
      "循环改造彩蛋 选项 D",
      "Circulatory Easter Egg · Option D"
    ],
    [
      "脊椎动物大脑神经细胞对缺氧的忍耐力只有短短几分钟。你满怀信心地按下了心脏暂停键，然后就再也没有然后了。",
      "Vertebrate brain neurons can survive only minutes without oxygen. You confidently hit the pause button on your heart—and never hit play again."
    ],
    [
      "生理学科普 休眠能降速，不能断电",
      "Physiology · Torpor Slows Down, Never Powers Off"
    ],
    [
      "冬眠动物或潜水龟类确实能把心率压低到每分钟一两次以极致节能，但绝不会在常温活跃期彻底停跳，否则脑组织会立刻不可逆坏死。",
      "Hibernating mammals and diving turtles can slow their heartbeat to just one or two beats per minute to conserve energy, but they never shut it off during active waking life—brain tissue suffers irreversible necrosis almost immediately."
    ],
    [
      "生殖策略失误 护卵难敌极旱",
      "Reproductive Misstep · Brooding Cannot Beat Drought"
    ],
    [
      "亲代耗尽体力盘绕护卵、四处寻水润湿，仍敌不过荒原连绵不断的干热季风。未能打破卵本身对外部水体的依赖，你的支系在无声断代中落幕。提示：单纯依靠亲代行为难以拯救裸露的胶质卵。",
      "Exhausting yourself coiling over your clutch and fetching drops of moisture was no match for relentless hot winds. Without breaking the egg's own need for external water, your lineage quietly died out. Tip: Parental care alone cannot save naked jelly eggs."
    ],
    [
      "生殖策略失误 种群断代",
      "Reproductive Misstep · Generational End"
    ],
    [
      "连年极旱把地下土层抽干成了硬砖，埋在土穴里的胶质卵无一存活。未能彻底打破对外部水体的依赖，你的支系最终在干旱荒原中无声断代。提示：仅靠外部遮挡无法挽救裸露的胶质卵，卵本身必须发生革命性变化。",
      "Years of drought baked the subsoil into dry brick, killing every buried jelly egg. Unable to break free of external water, your lineage vanished in silence. Tip: External shelter isn't enough—the egg itself must undergo a revolution."
    ],
    [
      "生殖改造失误 肠道孕育",
      "Reproductive Misstep · Gestating in the Gut"
    ],
    [
      "你急着搞体内胎生，却忘了自己连子宫和胎盘的基础都还没有——受精卵无处安放，只好被迫塞进肠道里碰运气！缺乏绒毛膜、尿囊与免疫隔离的胚胎很快在消化道里缺氧腐败，致命感染带走了母体。提示：演化的台阶需要循序渐进，胎生建立在更基础的陆生卵膜结构之上。",
      "You rushed straight into live birth while forgetting you didn't even have a uterus or placenta yet—leaving nowhere to stash the fertilized eggs except your own gut! Without a chorion, allantois, or immune barrier, the embryos quickly suffocated and rotted in your digestive tract, claiming the mother in fatal sepsis. Tip: Evolution climbs step by step; live birth builds on more fundamental terrestrial egg membranes."
    ],
    [
      "发育生物学科普 胎盘来自何方？",
      "Developmental Biology · Where Did the Placenta Come From?"
    ],
    [
      "哺乳动物与部分胎生爬行动物的胎盘，恰恰是由羊膜卵中的绒毛膜与尿囊特化改造而来的；而专门容纳胚胎的子宫也需要输卵管特化演化。没有这些基础结构打底就强行胎生，反而会触发致命危机。",
      "The placenta of mammals and live-bearing reptiles was remodeled directly from the chorion and allantois of the amniotic egg, while a dedicated uterus evolved from specialized oviducts. Attempting live birth without those foundations triggers a fatal crisis."
    ],
    [
      "连续两回合未成功捕食会触发饥饿扣血。在繁殖被锁死或高强度对抗的阶段，请务必规划好捕食与潜行伏击的节奏，不要让饥饿替环境收尾。",
      "Failing to feed for two consecutive rounds triggers starvation damage. When reproduction is locked or combat heats up, pace your hunts and Stealth Ambushes carefully so hunger doesn't finish what the drought started."
    ],
    [
      "食草动物全部退场满三回合后，食肉动物将不可避免地陷入连带淘汰。在替植物盟友清虫时，也请留住食物网的底线。",
      "Once all herbivores have been gone for three full rounds, carnivores inevitably suffer cascading collapse. Even while clearing pests for your plant ally, never wipe out the base of the food web."
    ],
    [
      "演化支系中断 雨林崩溃重击",
      "Lineage Ended · Crushed by the Rainforest Collapse"
    ],
    [
      "石炭纪雨林崩溃事件叠加兼性互利共生伙伴崩溃的连带扣血，会在短短两回合内造成沉重打击。提示：察觉气候异变预警后，请提前拉满血量并清理寄生威胁再迎接崩盘。",
      "The Carboniferous Rainforest Collapse combined with the -2 HP shock of losing a facultative mutualism partner delivers a brutal two-round punch. Tip: Once you see the climate anomaly warning, top off your HP and clear parasites before the collapse hits."
    ],
    [
      "你熬到了第 28 回合，却没能同时完成两次旱地独立繁殖并淘汰大型离片椎两栖霸主。提示：请趁雨林崩溃窗口主动种间竞争压血，并善用孵化逆转战局。",
      "You survived to Round 28, but failed to both complete two independent land reproductions and eliminate the Giant Temnospondyl. Tip: Press your advantage with Interspecific Competition during the collapse window and save Hatch to turn the tide."
    ],
    [
      "演化支系中断 石炭纪洗牌",
      "Lineage Ended · Carboniferous Shake-Up"
    ],
    [
      "从高氧煤林到干旱孤岛的跨越危机四伏。留意每一阶段的生态信号，合理运用共生、潜行伏击、种间竞争与孵化，再试一次！",
      "Crossing from high-oxygen coal swamps to arid oasis islands is fraught with peril. Watch each phase's ecological cues, balance mutualism, Stealth Ambush, Interspecific Competition, and Hatch, and try again!"
    ],
    [
      "你终于彻底摆脱了水体的束缚，淘汰了固守旧泥塘的离片椎霸主，在干旱荒原上独立繁衍出了新一代羊膜动物。雨林崩溃将连绵的大陆切割成了一座座彼此隔离的生态孤岛，站在这片荒原上的你，正处于羊膜动物演化树的基部类群。",
      "You have severed your last tie to water, outlasted the Giant Temnospondyl clinging to its drying mudhole, and raised a new generation of amniotes across the arid plains. The rainforest collapse fractured the continent into isolated ecological islands—and standing here, you are the Basal Group of the amniote tree of life."
    ],
    [
      "基部类群指的是两个或多个姊妹支系在演化树上分道扬镳之前的早期共同类群。它绝不意味着低等或落后，恰恰相反，它代表着一套已经高度成熟的祖先核心蓝图（拥有【羊膜卵】【角质鳞片】【双循环心脏】与【唾液腺与肌肉舌】），只是尚未朝某一个极端方向高度特化，因此手里握着通往不同未来的钥匙。",
      "A basal group is the early common lineage before two or more sister clades split on the evolutionary tree. It never means 'primitive' or 'inferior'—on the contrary, it carries a fully mature core blueprint ([Amniotic Egg], [Keratinized Scales], [Double-Circulation Heart], and [Salivary Glands & Muscular Tongue]), unspecialized toward any single extreme and holding the keys to multiple futures."
    ],
    [
      "重要说明：接下来的两个选择没有任何对错与高低之分，只是两条平行的演化路线。它们通往完全不同的后续纪元剧情与单机最终成就，且两条路线彼此不互通。\n\n系统已在此为你设立永久分叉存档点：无论你现在选择哪一条路线，之后都可以随时返回石炭纪的这个节点体验另一条线，两条线的进度与最终成就都会各自独立保存。",
      "Important: Neither of the two paths ahead is right or wrong, higher or lower—they are parallel evolutionary routes leading to different future chapters and distinct single-player endgame achievements that do not overlap.\n\nA Permanent Branch Checkpoint has been saved here: whichever path you pick now, you can return to this exact Carboniferous fork anytime to play the other route, with both records and achievements saved independently."
    ],
    [
      "头骨眼眶后方演化出一对下颞颥孔，为更强壮的咀嚼肌留出空间，走尿素排泄与异型齿演化潜能路线。代表早期先驱为古窗龙，未来将走向二叠纪兽孔目与哺乳动物时代。",
      "A single lower temporal fenestra opens behind each eye socket, making room for stronger jaw muscles alongside urea excretion and the potential for differentiated teeth. Pioneered by Archaeothyris, this path leads toward Permian therapsids and the Age of Mammals."
    ],
    [
      "头骨眼眶后方演化出上下两对颞颥孔，头骨轻盈灵活，走极致节水的尿酸排泄路线。代表早期先驱为林蜥与油页岩蜥，未来将走向爬行类、恐龙与鸟类时代。",
      "Two pairs of temporal fenestrae—upper and lower—lighten and flex the skull alongside ultra-water-saving uric acid excretion. Pioneered by Hylonomus and Petrolacosaurus, this path leads toward reptiles, dinosaurs, and birds."
    ],
    [
      "石炭纪通关 已锁定合弓纲路线",
      "Carboniferous Cleared · Synapsid Path Locked"
    ],
    [
      "单下颞颥孔开启，你踏上了通往哺乳类的漫长史诗",
      "A Single Fenestra Opens — The Road to Mammals Begins"
    ],
    [
      "你的头骨眼眶后方打开了第一扇下颞颥孔，强健的咬肌与更精细的颌部力学正在重塑你的面容。特征【单下颞颥孔】已记入你的演化档案。\n\n石炭纪的煤林已化作深埋地下的黑金，前方的二叠纪超级大陆正等待合弓纲的率先崛起。你随时可以通过石炭纪的永久分叉存档点返回，另开一条蜥形纲平行路线。",
      "A single lower temporal fenestra has opened behind your eye sockets, reshaping your skull for powerful jaw muscles and refined bite mechanics. [Single Lower Temporal Fenestra] has been recorded in your evolutionary archive.\n\nThe Carboniferous coal forests now lie buried as black gold beneath your feet, and the Permian supercontinent awaits the rise of the synapsids. You can return to the Permanent Branch Checkpoint anytime to explore the parallel Sauropsid route."
    ],
    [
      "石炭纪通关 已锁定蜥形纲路线",
      "Carboniferous Cleared · Sauropsid Path Locked"
    ],
    [
      "双颞颥孔开启，你踏上了通往恐龙与飞鸟的壮阔征途",
      "Twin Fenestrae Open — The Road to Dinosaurs and Birds Begins"
    ],
    [
      "你的头骨眼眶后方打开了上下两对颞颥孔，轻盈敏捷的体态与极致节水的代谢让你在干旱大陆游刃有余。特征【双颞颥孔】已记入你的演化档案。\n\n石炭纪的煤林已化作深埋地下的黑金，前方的二叠纪荒原与中生代天空正静候蜥形纲的降临。你随时可以通过石炭纪的永久分叉存档点返回，另开一条合弓纲平行路线。",
      "Upper and lower temporal fenestrae have opened behind your eye sockets, pairing a light, agile build with ultra-water-saving metabolism across the dry interior. [Diapsid Temporal Fenestrae] has been recorded in your evolutionary archive.\n\nThe Carboniferous coal forests now lie buried as black gold beneath your feet, while Permian wastes and Mesozoic skies await the sauropsids. You can return to the Permanent Branch Checkpoint anytime to explore the parallel Synapsid route."
    ],
    [
      "晚石炭世 3.05 亿年前",
      "Late Carboniferous · 305 Ma"
    ],
    [
      "冰期降温与干旱席卷赤道，连绵煤林碎裂为孤立绿洲",
      "Glacial cooling and drought sweep the equator, shattering the coal swamps into isolated oases"
    ],
    [
      "生殖革命 摆脱最后的水边枷锁",
      "Reproductive Revolution · Breaking the Last Aquatic Tether"
    ],
    [
      "【羊膜卵】诞生，基部羊膜动物崛起",
      "[Amniotic Egg] Born — Rise of the Basal Amniotes"
    ],
    [
      "解除陆地繁殖锁定，激活爬行类专属被动技孵化",
      "Land reproduction unlocked; Reptilian Passive Skill [Hatch] activated"
    ],
    [
      "石炭纪终局 异域成种与演化分叉",
      "Carboniferous Finale · Allopatric Speciation & Evolutionary Fork"
    ],
    [
      "基部羊膜类一分为二",
      "The Basal Amniotes Diverge"
    ],
    [
      "合弓纲与蜥形纲，两条平行的伟大征途就此展开",
      "Synapsida and Sauropsida — two parallel epics begin"
    ],
    [
      "亿年演化回响 陆地与天空的召唤",
      "Echoes Across Eons · Call of Land and Sky"
    ],
    [
      "从基部羊膜类出发，迈向截然不同的未来",
      "From Basal Amniotes Toward Two Vastly Different Futures"
    ],
    [
      "无论是兽孔目与哺乳类，还是恐龙与始祖鸟，都在前方静候你的抉择",
      "Whether therapsids and mammals or dinosaurs and Archaeopteryx, your future awaits your choice"
    ],
    [
      "口腔腺体分泌黏液润湿干燥食物，配合灵活肌肉舌推送食团入喉；同时正式启动两栖类天赋（捕食无脊椎动物伤害 +1，回血不变）。",
      "Oral glands moisten dry food while a muscular tongue pushes it down the throat; also activates Amphibian Talent (+1 damage when hunting invertebrates; healing unchanged)."
    ],
    [
      "👅 消化系统革新完成：获得【唾液腺与肌肉舌】，两栖类天赋（捕食无脊椎伤害 +1）正式启动！",
      "👅 Digestive overhaul complete: gained [Salivary Glands & Muscular Tongue], and Amphibian Talent (+1 damage vs. invertebrates) is now active!"
    ],
    [
      "表皮角蛋白与疏水脂质层彻底封死水分蒸发通道，不再惧怕陆地干燥，同时也失去了喜湿属性。",
      "Epidermal keratin and hydrophobic lipids seal off evaporation, ending terrestrial drying while shedding the Moisture-Loving trait."
    ],
    [
      "🛡️ 皮肤系统革新完成：获得【角质鳞片】，不再惧怕陆地干燥，同时失去了喜湿属性！",
      "🛡️ Skin overhaul complete: gained [Keratinized Scales], ending terrestrial drying and shedding the Moisture-Loving trait!"
    ],
    [
      "心室隔膜推动高压体循环与低压肺循环分流，大幅提升陆地奔袭耐力与大脑供氧效率。",
      "A ventricular septum separates high-pressure systemic flow from low-pressure lung flow, boosting overland stamina and brain oxygenation."
    ],
    [
      "❤️ 循环系统革新完成：获得【双循环心脏】，陆地高压供血难题迎刃而解！",
      "❤️ Circulatory overhaul complete: gained [Double-Circulation Heart], solving high-pressure blood delivery on land!"
    ],
    [
      "内置羊膜、尿囊、绒毛膜与透气保护壳的封闭陆生卵，彻底摆脱对水源的繁殖依赖，并激活爬行类专属被动技孵化（濒死血量 ≤ 2 时回复 +3 血，全场一次）。",
      "A self-contained terrestrial egg with amnion, allantois, chorion, and porous shell—ending aquatic breeding dependence and activating Reptilian Passive [Hatch] (+3 HP at ≤ 2 HP, once per game)."
    ],
    [
      "🥚 生殖革命完成！你晋升为基部羊膜动物，获得【羊膜卵】，属性转为喜干，解除陆地繁殖锁定并激活孵化！",
      "🥚 Reproductive revolution complete! You ascended to Basal Amniote, gained [Amniotic Egg], shifted to Arid-Adapted, unlocked land breeding, and activated [Hatch]!"
    ],
    [
      "永久分叉存档点已保存：下次点击石炭纪章节时，可直接选择回到此处切换另一条演化路线，两条线的记录与成就互不覆盖。",
      "Permanent Branch Checkpoint saved: next time you open the Carboniferous chapter, you can jump straight back here to play the other evolutionary path without overwriting either record or achievement."
    ],
    [
      "🏜️ 极旱荒原迅速抽干了无壳胶质卵的水分，本次旱地繁殖失败！",
      "🏜️ The arid wasteland quickly dried out your shell-less jelly eggs—land reproduction failed!"
    ],
    [
      "💥 食草动物清空已满 3 回合，食肉动物触发连带淘汰！",
      "💥 Herbivores have been wiped out for 3 full rounds—carnivores suffer cascading collapse!"
    ],
    [
      "气候异象预警",
      "Climate Anomaly Warning"
    ],
    [
      "南半球冰川扩张，煤林树冠大片枯黄",
      "Southern glaciers expand; coal-forest canopies yellow"
    ],
    [
      "请提前拉满血量，准备迎接剧变",
      "Top off your HP and brace for upheaval"
    ],
    [
      "⚠️ 气候异象预警：干冷季风吹入煤林，鳞木与芦木树冠大片发黄，请提前拉满血线！",
      "⚠️ Climate Anomaly Warning: Cold, dry winds sweep the coal forest, yellowing Scale Tree and Giant Horsetail canopies—top off your HP!"
    ],
    [
      "气候骤冷变干，喜湿生物 -1.5 血，不喜干生物 -1 血；煤林植物剧烈枯萎",
      "Sudden cold and drought: Moisture-Loving -1.5 HP, Drought-Sensitive -1 HP; coal-forest plants wither rapidly"
    ],
    [
      "煤林大面积枯黄",
      "Coal Forests Wither"
    ],
    [
      "喜湿生物 -1.5 血，鳞木与芦木濒临崩溃",
      "Moisture-Loving -1.5 HP; Scale Tree & Giant Horsetail near collapse"
    ],
    [
      "煤林沼泽彻底崩塌，鳞木与芦木相继崩溃，水塘干涸",
      "The coal swamps shatter; Scale Trees and Giant Horsetails collapse as ponds dry up"
    ],
    [
      "干旱荒原季风",
      "Arid Wasteland Monsoon"
    ],
    [
      "干旱冲击：喜湿生物 -1.5 血，不喜干生物 -1 血，喜干生物免疫",
      "Drought shock: Moisture-Loving -1.5 HP, Drought-Sensitive -1 HP, Arid-Adapted immune"
    ],
    [
      "连绵煤林已碎裂为孤立生态岛屿，大气含氧量回落至 21%",
      "Continuous coal forests fracture into isolated oasis islands; atmospheric oxygen falls back to 21%"
    ],
    [
      "💨 大气含氧量回落至 21%，普莫诺蝎被迫撤离！",
      "💨 Atmospheric oxygen drops to 21%—Pulmonoscorpius is forced to withdraw!"
    ],
    [
      "生态洗牌",
      "Ecological Shake-Up"
    ],
    [
      "大型离片椎两栖霸主闯入荒原",
      "Giant Temnospondyl Enters the Wastes"
    ],
    [
      "高氧巨虫陆续撤离，旧时代两栖霸主占据最后泥塘",
      "Giant arthropods retreat as an old-guard amphibian apex claims the last mudhole"
    ],
    [
      "🐊 大型离片椎两栖霸主入场！它死守最后残存泥塘，会主动抢食并发起种间竞争。",
      "🐊 Giant Temnospondyl enters! Clinging to the last mudhole, it competes aggressively for prey and initiates Interspecific Competition."
    ],
    [
      "💨 节胸蜈蚣与古网翅目撤离，原始直翅目与原始甲虫进入旱原！",
      "💨 Arthropleura and Ancient Six-Winged Insects retreat as Early Orthopterans and Early Beetles move into the arid plains!"
    ],
    [
      "生理警报：供血吃紧",
      "Physiological Alert: Circulation Strained"
    ],
    [
      "长距离追猎后突然一阵眩晕（-0.5 血）",
      "Sudden dizziness after a long chase (-0.5 HP)"
    ],
    [
      "下回合（第 15 回合）将因眩晕无法捕食",
      "Too dizzy to hunt next round (Round 15)"
    ],
    [
      "💓 生理警报：在干旱荒原长距离追猎后，你突然一阵眩晕、四肢发软（-0.5 血），下一回合（第 15 回合）将无法执行捕食！",
      "💓 Physiological Alert: After a long chase across the dry plains, sudden dizziness weakens your limbs (-0.5 HP)—you cannot hunt next round (Round 15)!"
    ],
    [
      "🌲 生态演替完成：耐旱的科达树与早期针叶树取代倒伏煤林！",
      "🌲 Ecological succession complete: drought-tolerant Cordaites and Early Conifers replace the fallen coal forest!"
    ],
    [
      "💫 眩晕余波未消：本回合（第 15 回合）你无法执行捕食操作！",
      "💫 Lingering dizziness: you cannot hunt this round (Round 15)!"
    ],
    [
      "错误演化带来的生理崩溃持续恶化",
      "Physiological failure from your misstep worsens"
    ],
    [
      "干燥虫壳细粉堵住咽喉，呛咳与窒息令你血量 -2",
      "Dry chitin dust clogs your throat—choking and suffocation deal -2 HP"
    ],
    [
      "干涩食道反复划伤引发剧烈内出血，血量 -2",
      "Repeated lacerations in your dry esophagus cause severe internal bleeding (-2 HP)"
    ],
    [
      "未能打破生殖与干旱枷锁，极旱荒原持续消耗你的生机 -1.5",
      "Still bound by drought and aquatic breeding, the parched wasteland drains -1.5 HP"
    ],
    [
      "滞留体内的胶质卵缺氧腐败，败血症令你血量 -2",
      "Retained jelly eggs rot inside your body—sepsis deals -2 HP"
    ],
    [
      "水塘已彻底干涸，无壳胶质卵无法在干旱陆地存活，当前无法繁殖。",
      "The ponds have dried up; shell-less jelly eggs cannot survive on dry land, so reproduction is locked."
    ],
    [
      "放弃本回合主动操作，下回合开始时血量 +2（每 2 回合可执行一次）。",
      "Skip your active action this round to gain +2 HP at the start of next round (once every 2 rounds)."
    ],
    [
      "跳过繁殖，进入本回合主动操作。",
      "Skip breeding and proceed to your active action this round."
    ],
    [
      "🐣 你选择了繁殖（冷却 2 回合），下回合开始时血量 +2。",
      "🐣 You chose to reproduce (2-round cooldown); +2 HP at the start of next round."
    ],
    [
      "长距离追猎后的眩晕余波未消，本回合无法执行捕食。",
      "Still dizzy from your long overland chase—you cannot hunt this round."
    ],
    [
      "捕食无脊椎动物额外造成 +1 伤害（目标 -2 血），自身回血仍为 +1。",
      "Hunting invertebrates deals +1 bonus damage (target -2 HP), while your own healing stays +1 HP."
    ],
    [
      "指定一只存活食草动物发动捕食（目标 -1 血，自身 +1 血）。",
      "Target a living herbivore to hunt (target -1 HP, you +1 HP)."
    ],
    [
      "放弃本回合捕食，锁定一名食草动物；下回合对其捕食造成 3 点伤害、自身 +2 血且不可防御（冷却 1 回合）。",
      "Forgo hunting this round to lock onto a herbivore; next round's hunt deals 3 damage, heals +2 HP, and cannot be defended (1-round cooldown)."
    ],
    [
      "向另一位食肉动物发起标准 6 面骰对决（平局各 -1；胜者 -0.5，败者 -1.5）。",
      "Challenge another carnivore to a standard 6-sided dice duel (tie: -1 each; winner -0.5, loser -1.5)."
    ],
    [
      "向一名陆地伙伴发起兼性互利共生（每回合各 +0.5 血；若一方崩溃，另一方 -2 血）。",
      "Form a Facultative Mutualism with a land partner (+0.5 HP each per round; if one collapses, the other loses 2 HP)."
    ],
    [
      "向一名陆地伙伴发起专性互利共生（每回合各 +0.5 血；同生共死，一方崩溃另一方立刻连带崩溃）。",
      "Form an Obligate Mutualism with a land partner (+0.5 HP each per round; shared fate—if one collapses, the other collapses immediately)."
    ],
    [
      "🌴 早期种子蕨拒绝了你的结盟邀请。",
      "🌴 Early Seed Fern turned down your alliance offer."
    ],
    [
      "🐊 大型离片椎两栖霸主嘶吼着退回泥塘边缘，死死撑住最后一口气（1.5 血）！",
      "🐊 The Giant Temnospondyl hisses and retreats to the mudhole's edge, clinging to life (1.5 HP)!"
    ],
    [
      "演化厚重碾碎齿板",
      "Heavy Crushing Tooth Plates"
    ],
    [
      "加粗食道肌肉强力挤压",
      "Thickened Esophageal Squeeze"
    ],
    [
      "抓到虫子叼回水塘泡软",
      "Haul Prey Back to the Pond to Soak"
    ],
    [
      "分泌高黏度多糖锁水膜",
      "Thick Polysaccharide Mucus Coat"
    ],
    [
      "演化皮下汗腺与散热网",
      "Subcutaneous Sweat Glands"
    ],
    [
      "把大量的水提前囤积在体内",
      "Hoard Water Inside the Body"
    ],
    [
      "扩增全身毛细血管网密度",
      "Dense Body-Wide Capillary Network"
    ],
    [
      "动脉串联多座辅助肌泵",
      "Distributed Arterial Muscle Pumps"
    ],
    [
      "平时心脏停跳以极致省电",
      "Pause the Heart to Save Energy"
    ],
    [
      "加强亲代抚育与持续护卵",
      "Intensive Parental Egg-Guarding"
    ],
    [
      "转为体内滞留发育与胎生",
      "Internal Retention & Live Birth"
    ],
    [
      "改为地下深穴产卵与穴居",
      "Deep Underground Burrow Nesting"
    ],
    [
      "在开阔陆地独自承受持续蒸腾，最终干涸。",
      "Endured relentless evaporation alone on open land until completely desiccated."
    ],
    [
      "与湿生植物深度绑定，在雨林崩溃中一同退场。",
      "Bound tightly to a swamp plant and fell alongside it in the Rainforest Collapse."
    ],
    [
      "未能及时清除林下虫害，导致庇护所提前崩溃。",
      "Failed to clear understory pests in time, causing your canopy shelter to collapse early."
    ],
    [
      "未能在气候异变预警前拉高血线，被雨林崩溃与盟友倒下连环带走。",
      "Failed to top off HP before the climate anomaly hit and fell to the double shock of collapse and ally loss."
    ],
    [
      "把虫壳磨成干粉却缺水润湿，活活噎死在煤林里。",
      "Ground insect shells into dry powder with no saliva to wet them, choking in the coal forest."
    ],
    [
      "省去口腔处理靠食道硬挤带刺虫壳，惨遭物理破防。",
      "Skipped oral prep and forced spiny shells down a dry esophagus, tearing it apart."
    ],
    [
      "试图把陆地昆虫叼回水塘泡软再吃，结果半路被截胡。",
      "Tried hauling land bugs back to the pond to soak, only to get ambushed on the way."
    ],
    [
      "在干热沙风里涂满厚重黏液，把自己糊成了密不透风的泥壳。",
      "Coated yourself in thick mucus under hot winds, baking into an airtight mud shell."
    ],
    [
      "在滴水难求的旱原主动排汗降温，反而加速脱干。",
      "Sweated to cool down in a waterless wasteland, accelerating dehydration."
    ],
    [
      "在体表漏水未堵住前提前囤水，结果在荒原一步步干涸。",
      "Hoarded water before sealing your leaky skin, drying out step by step."
    ],
    [
      "在心泵不足时盲目铺满毛细血管网，引发致命低血压休克。",
      "Packed dense capillary beds without pump pressure to match, causing fatal hypotensive shock."
    ],
    [
      "全身串联多座分散肌泵彼此内耗，血流紊乱倒在荒原。",
      "Scattered auxiliary muscle pumps fought each other, snarling circulation in the wastes."
    ],
    [
      "试图在平时停跳心脏省电，却低估了大脑对缺氧的敏感度。",
      "Tried pausing your heart to save energy, underestimating how fast a brain starves of oxygen."
    ],
    [
      "仅靠亲代护卵或深挖土穴，依然没能挡住极旱荒原抽干无壳胶质卵。",
      "Neither brooding nor deep burrows could stop the parched wasteland from drying out naked jelly eggs."
    ],
    [
      "连子宫和胎盘的基础都还没有，强行胎生只能把胎儿塞进肠子里，最终引发致命感染。",
      "With no uterus or placenta yet, forcing live birth meant cramming embryos into the gut—ending in fatal infection."
    ],
    [
      "虽然你的种群坚持到了第 18 回合，但房角石依然在冰海里虎视眈眈——你没能趁第 4 回合重创邻居、以及第 8 回合大冰期与藻类减产的窗口切断它的食物链。\n\n无颌鱼赢不了正面硬拼：中期主动用种间竞争和似然竞争淘汰正形贝与海百合，后期靠防御逼房角石断粮饥饿，才是这片冰海里唯一的胜机。",
      "Your lineage held out to Round 18, yet Cameroceras still prowls the icy sea—you missed the window to cripple neighbors in Round 4 and sever its food chain during the Round 8 Ice Age and algal decline.\n\nA jawless fish cannot win a head-on brawl: eliminate Orthida and Crinoids mid-game through Interspecific and Apparent Competition, then use Defense late-game to starve Cameroceras out."
    ],
    [
      "生殖改造已生效 隐患浮现",
      "Reproductive Overhaul Active · Hidden Risk"
    ],
    [
      "捕食受挫，你决定如何改造消化系统？",
      "Your hunt stalled—how will you overhaul your digestive system?"
    ],
    [
      "干燥带刺的陆生节肢动物卡在干涩的咽喉里，让你空有猎物却难以下咽。面对陆地摄食的燃眉之急，你必须立刻选定一项消化系统改造方向：",
      "Dry, spiny land arthropods catch in your parched throat, leaving prey right in your jaws that you can barely swallow. Facing an urgent terrestrial feeding crisis, choose your digestive overhaul:"
    ],
    [
      "裸露湿润的两栖皮肤在开阔陆地上根本扛不住持续蒸腾，单靠进食与繁殖根本补不回越来越快的失水。",
      "Exposed, permeable amphibian skin cannot withstand relentless evaporation on open land; hunting and breeding alone cannot outpace escalating dehydration."
    ],
    [
      "你与煤林植物缔结了不可分割的专性互利共生。当石炭纪雨林崩溃事件摧毁了你的植物伙伴，按照自然法则，你也随之在同一瞬间彻底崩溃。",
      "You bound yourself to a coal-forest plant in an inseparable obligate mutualism. When the Carboniferous Rainforest Collapse destroyed your partner, nature's rule claimed you in the very same instant."
    ],
    [
      "植物加入互利共生后会放弃光合作用，只能依赖共生回血勉强维生。你未能及时清除围啃盟友的食草节肢动物，导致林冠提前崩溃，失去了唯一遮蔽的你很快被干燥吞噬。",
      "Once a plant enters mutualism, it forgoes photosynthesis and relies solely on mutualism healing to survive. Failing to clear the herbivorous arthropods chewing on your ally caused the canopy to collapse early, leaving you to dry out."
    ],
    [
      "宽大的齿板把虫壳磨成了干燥细粉，却因缺乏湿润与推送机制糊死了咽喉与气管入口，你在饥饿与窒息中耗尽了生机。",
      "Broad tooth plates ground insect shells into dry powder, only for the unmoistened dust to clog your throat and airway, leaving you to starve and suffocate."
    ],
    [
      "缺少口腔润湿与灵活引导，强行靠食道平滑肌挤压带刺的干燥虫壳导致严重内出血。",
      "Without oral lubrication or nimble guidance, forcing spiny dry shells down by muscular squeeze alone caused fatal internal bleeding."
    ],
    [
      "厚重黏液在干热沙风里粘满枯叶与煤尘，在你体表糊成了一层密不透风的硬泥壳，你亲手把自己闷烤在了荒原上。",
      "Thick mucus trapped dry leaves and coal dust in the scorching wind, sealing you inside an airtight crust of mud that baked you alive."
    ],
    [
      "在滴水难求的石炭纪旱原上主动往体表排液散热，反而把你体内最后一点水分彻底抽干。",
      "Pumping fluid onto your skin to cool off in a bone-dry Carboniferous wasteland drained your last drops of water."
    ],
    [
      "你把肚皮灌得像水袋一样圆滚滚的，雄赳赳气昂昂踏上了干旱荒原。可惜短短两三个回合，裸露透水的两栖皮肤就把你辛苦囤下的水蒸腾得一干二净，你最终还是在一步步脱水中干涸倒下。",
      "You marched into the arid wastes proudly with a belly sloshing like a canteen. Within two or three rounds, your permeable amphibian skin had evaporated every drop you hoarded, leaving you parched and collapsed."
    ],
    [
      "亲代耗尽体力盘绕护卵、四处寻水润湿，仍敌不过荒原连绵不断的干热季风。未能打破卵本身对外部水体的依赖，你的支系在无声断代中落幕。",
      "Exhausting yourself coiling over your clutch and fetching drops of moisture was no match for relentless hot winds. Without breaking the egg's own need for external water, your lineage quietly died out."
    ],
    [
      "连年极旱把地下土层抽干成了硬砖，埋在土穴里的胶质卵无一存活。未能彻底打破对外部水体的依赖，你的支系最终在干旱荒原中无声断代。",
      "Years of drought baked the subsoil into dry brick, killing every buried jelly egg. Unable to break free of external water, your lineage vanished in silence."
    ],
    [
      "你急着搞体内胎生，却忘了自己连子宫和胎盘的基础都还没有——受精卵无处安放，只好被迫塞进肠道里碰运气！缺乏绒毛膜、尿囊与免疫隔离的胚胎很快在消化道里缺氧腐败，致命感染带走了母体。",
      "You rushed straight into live birth while forgetting you didn't even have a uterus or placenta yet—leaving nowhere to stash the fertilized eggs except your own gut! Without a chorion, allantois, or immune barrier, the embryos quickly suffocated and rotted in your digestive tract, claiming the mother in fatal sepsis."
    ],
    [
      "连续两回合未成功捕食会触发饥饿扣血。你在荒原的饥饿消耗中耗尽了最后的生机。",
      "Failing to feed for two consecutive rounds triggers starvation damage. Hunger drained your last spark of life in the wasteland."
    ],
    [
      "食草动物全部退场满三回合后，食肉动物将不可避免地陷入连带淘汰。失去猎物基础的捕食者终究无法独自存活。",
      "Once all herbivores have been gone for three full rounds, carnivores inevitably suffer cascading collapse. Without prey, a predator cannot survive alone."
    ],
    [
      "石炭纪雨林崩溃事件叠加兼性互利共生伙伴崩溃的连带扣血，会在短短两回合内造成沉重打击。",
      "The Carboniferous Rainforest Collapse combined with the -2 HP shock of losing a facultative mutualism partner delivered a fatal two-round blow."
    ],
    [
      "你熬到了第 28 回合，却没能同时完成两次旱地独立繁殖并击败大型离片椎类。",
      "You survived to Round 28, but failed to both complete two independent land reproductions and defeat the Large Temnospondyl."
    ],
    [
      "从高氧煤林到干旱孤岛的跨越危机四伏。你的支系未能挺过石炭纪的生态巨变。",
      "Crossing from high-oxygen coal swamps to arid oasis islands is fraught with peril. Your lineage could not weather the Carboniferous upheaval."
    ],
    [
      "大型离片椎类死守着残存猎物，视你为生死死敌，拒绝了互利共生。",
      "The Large Temnospondyl guards its dwindling prey fiercely and refuses Mutualism with a mortal rival."
    ],
    [
      "你在壳内构筑出羊膜、尿囊、绒毛膜与卵黄囊的精妙结构，彻底剪断了拴在水塘边的最后一根脐带！进化特征【羊膜卵】已载入你的身体构型，你正式晋升为基部羊膜动物。\n\n最终胜利目标：\n1. 完成 2 次旱地繁殖，证明羊膜卵能真正摆脱生殖对水环境的依赖。\n2. 击败死守残存泥塘的大型离片椎类。\n\n重大质变：\n1. 你的先天属性已转为喜干，从此彻底免疫石炭纪雨林崩溃事件伤害。\n2. 陆地繁殖锁定已全面解除（恢复每 2 回合可繁殖一次）。\n3. 专属被动技孵化已激活：当你的血量降至 2 及以下时，可随时发动孵化羊膜卵，瞬间回复 +3 血（全场限一次）！",
      "Inside a breathable shell, you have assembled the amnion, allantois, chorion, and yolk sac—severing the last tether to the pond! [Amniotic Egg] has been added to your body plan, and you have ascended into a Basal Amniote.\n\nFinal Victory Objectives:\n1. Complete 2 dry-land reproductions to prove the amniotic egg can truly free reproduction from water.\n2. Defeat the Large Temnospondyl clinging to the last mudhole.\n\nMajor Breakthroughs:\n1. Your innate trait has shifted to Arid-Adapted, making you completely immune to Carboniferous Rainforest Collapse damage.\n2. Terrestrial reproduction is unlocked (you can breed once every 2 rounds again).\n3. Exclusive Passive Skill [Hatch] is active: whenever your HP drops to 2 or below, you may hatch your amniotic egg to instantly restore +3 HP (once per game)!"
    ],
    [
      "你终于彻底摆脱了水体的束缚，淘汰了固守旧泥塘的大型离片椎类，在干旱荒原上独立繁衍出了新一代羊膜动物。雨林崩溃将连绵的大陆切割成了一座座彼此隔离的生态孤岛，站在这片荒原上的你，正处于羊膜动物演化树的基部类群。",
      "You have severed your last tie to water, defeated the Large Temnospondyl clinging to its drying mudhole, and raised a new generation of amniotes across the arid plains. The rainforest collapse fractured the continent into isolated ecological islands—and standing here, you are the Basal Group of the amniote tree of life."
    ],
    [
      "解除陆地繁殖锁定，激活专属被动技孵化",
      "Land reproduction unlocked; Exclusive Passive Skill [Hatch] activated"
    ],
    [
      "内置羊膜、尿囊、绒毛膜与透气保护壳的封闭陆生卵，彻底摆脱对水源的繁殖依赖，并激活专属被动技孵化（濒死血量 ≤ 2 时回复 +3 血，全场一次）。",
      "A self-contained terrestrial egg with amnion, allantois, chorion, and porous shell—ending aquatic breeding dependence and activating Exclusive Passive Skill [Hatch] (+3 HP at ≤ 2 HP, once per game)."
    ],
    [
      "最终目标：旱地繁殖 + 击败大型离片椎类",
      "Final Goal: Dry-Land Breeding + Defeat Large Temnospondyl"
    ],
    [
      "完成 2 次旱地繁殖，证明羊膜卵能真正摆脱生殖对水环境的依赖；并击败大型离片椎类",
      "Complete 2 dry-land reproductions to prove the amniotic egg frees breeding from water, and defeat the Large Temnospondyl"
    ],
    [
      "🎯 最终胜利目标：完成 2 次旱地繁殖，证明羊膜卵能真正摆脱生殖对水环境的依赖；并击败大型离片椎类！",
      "🎯 Final Victory Objectives: Complete 2 dry-land reproductions to prove the amniotic egg frees breeding from water, and defeat the Large Temnospondyl!"
    ],
    [
      "大型离片椎类闯入荒原",
      "Large Temnospondyl Enters the Wastes"
    ],
    [
      "高氧巨虫陆续撤离，大型离片椎类占据最后泥塘",
      "Giant arthropods retreat as the Large Temnospondyl claims the last mudhole"
    ],
    [
      "🐊 大型离片椎类入场！它死守最后残存泥塘，会主动抢食并发起种间竞争。",
      "🐊 Large Temnospondyl enters! Clinging to the last mudhole, it competes aggressively for prey and initiates Interspecific Competition."
    ],
    [
      "🐊 大型离片椎类嘶吼着退回泥塘边缘，死死撑住最后一口气（1.5 血）！",
      "🐊 The Large Temnospondyl hisses and retreats to the mudhole's edge, clinging to life (1.5 HP)!"
    ],
    [
      "🏜️ 极旱荒原迅速抽干了无壳胶质卵的水分，本次旱地繁殖失败（未回血）！",
      "🏜️ The arid wasteland quickly dried out your shell-less jelly eggs—land reproduction failed (+0 HP)!"
    ],
    [
      "你熬到了第 28 回合，却没能同时完成两次旱地独立繁殖并淘汰大型离片椎类。",
      "You survived to Round 28, but failed to both complete two independent land reproductions and defeat the Large Temnospondyl."
    ],
    [
      "从寒武纪到第四纪 · 从早期脊椎动物到天空主宰或人类始祖",
      "Cambrian to Quaternary · From Early Vertebrates to Rulers of the Sky or Human Ancestors"
    ],
    [
      "固定地质史诗，亲历 5 亿年演化：在这里，地质事件按照真实地球历史固定演进，你将从寒武纪早期脊椎动物起步，并在后续分叉中自行选择演化为鸟类（天空主宰）或哺乳类（人类始祖），亲历波澜壮阔的演化史诗。",
      "A fixed geological epic spanning 500 million years: geological events unfold according to Earth history as you begin as an early Cambrian vertebrate and later choose your own evolutionary branch toward birds (rulers of the sky) or mammals (human ancestors)."
    ]
  ],
  "patterns": [
    [
      "#{v0} 你",
      "#{v0} You"
    ],
    [
      "你({v0})",
      "You ({v0})"
    ],
    [
      "陪练AI({v0})",
      "Practice AI ({v0})"
    ],
    [
      "✖ 拟舍弃 · {v0}",
      "✖ To Discard · {v0}"
    ],
    [
      "请选择你的被动响应：",
      "Choose your defensive response:"
    ],
    [
      "请选择你的被动响应（需先放弃防御才能发动绝地反击）：",
      "Choose your passive response (you must give up Defend to use Last Stand):"
    ],
    [
      "是否发动【释放毒素】？（本次承受 2 点伤害，习得针对「{v0}」的毒素；食草动物累计被同一毒素攻击 2 次后该毒素失效，可随时再次产生）",
      "Activate [Release Toxin]? (Take 2 damage now to learn a toxin targeting {v0}; once a herbivore is hit twice by the same toxin, it wears off and can be produced again anytime.)"
    ],
    [
      "虽然你的种群坚持到了第 {v0} 回合，但房角石依然在冰海里虎视眈眈——你没能趁第 4 回合重创邻居、以及第 8 回合大冰期与藻类减产的窗口切断它的食物链。\n\n无颌鱼赢不了正面硬拼：中期主动用【种间竞争】和【似然竞争】淘汰正形贝与海百合，后期靠【防御】逼房角石断粮饥饿，才能让它永不再对你构成威胁！",
      "You made it to Round {v0}, but Cameroceras is still out there. Round 4 weakens your neighbors, and Round 8 cuts their food supply. Use those openings to break its food web.\n\nUse Interspecific and Apparent Competition to remove Orthis and the sea lily. Then Defend against Cameroceras until it starves."
    ],
    [
      "仅自己可见。第 {v0} 回合对 {v1} 捕食时，造成 3 点伤害、自身血量 +2，且对方无法防御与绝地反击，鸟类不触发飞行，软体动物无法利用贝壳抵御（贝壳保留）。若对方发动心理战导致下回合无法捕食，则潜行伏击失效。",
      "Private. Attack {v1} in Round {v0} for 3 damage and gain 2 HP. Ambush bypasses Defend, Last Stand, Flight, and Shell. The Shell remains intact. Psychological Warfare can cancel the Ambush."
    ],
    [
      "🤝 【{v0}】同意了你的【兼性互利共生】邀请！每回合开始双方各 +0.5 血。提示：若后期需要淘汰它以切断房角石粮道，向它发起【种间竞争】即可先解除共生（免受其退场时的 −2 血连坐）。",
      "🤝 {v0} accepted Facultative Mutualism. You each gain 0.5 HP at the start of each round. If you need to remove it later, use Interspecific Competition to break the pact first and avoid the 2 HP penalty."
    ],
    [
      "虽然你的种群坚持到了第 {v0} 回合，但房角石依然在冰海里虎视眈眈——你没能趁第 4 回合重创邻居、以及第 8 回合大冰期与藻类减产的窗口切断它的食物链。",
      "You made it to Round {v0}, but Cameroceras is still out there. Round 4 weakens your neighbors, and Round 8 cuts their food supply. Use those openings to break its food web."
    ],
    [
      "当前血量：{v0}。\n是否发动【释放毒素】？（本次承受 2 点伤害，习得针对「{v1}」的毒素；食草动物累计被同一毒素攻击 2 次后该毒素失效，可随时再次产生）",
      "HP: {v0}.\nRelease Toxin? Take 2 damage now and learn a Toxin against {v1}. It wears off after two hits on the same herbivore and can be learned again."
    ],
    [
      "🥷 你已暗中对 {v0} 发动【潜行伏击】（仅自己可见），下回合对其捕食将造成 3 点伤害、自身 +2 血，对方无法防御与绝地反击，且无视飞行/贝壳。",
      "🥷 You secretly targeted {v0}. Feed on it next round to deal 3 damage and gain 2 HP. Ambush bypasses Defend, Last Stand, Flight, and Shell."
    ],
    [
      "历经 {v7} 次自然选择试错，{v8}这条呆萌却倔强的萨卡班甲鱼终于熬走了房角石，带着【原始脊椎】、【骨质甲胄】与崭新的【初生颌】游向了志留纪的碧海。",
      "After {v7} attempts, {v8}that sweet, stubborn Sacabambaspis outlasted Cameroceras. With Primitive Spine, Bony Armor, and a new Primitive Jaw, it swims into the Silurian."
    ],
    [
      "是否发动【释放毒素】？（本次承受 2 点伤害，习得针对「{v1}」的毒素；食草动物累计被同一毒素攻击 2 次后该毒素失效，可随时再次产生）",
      "Release Toxin? Take 2 damage now to learn it against {v1}. After two hits on the same herbivore, the toxin wears off and can be learned again."
    ],
    [
      "至第 {v0} 回合前不能被指定为寄生虫的新目标；若发动迁徙时已被寄生，则下回合寄生虫无法捕食自己且自身血量 +3（冷却 2 回合）。",
      "Through Round {v0}, parasites can't target you as a new host. If you're already a host, you gain 3 HP next round and can't be attacked by parasites that round. Two-round cooldown."
    ],
    [
      "❄ 晚奥陶世大冰期降临！寒潮冲击全体食草动物（你 −2 → {v0}），房角石遭到一次性重创（−4 → {v1}），藻类减产至 +0.5 血！",
      "❄ The ice age begins. Herbivores are hit by the cold (you −2 HP → {v0}). Cameroceras takes a one-time hit (−4 HP → {v1}). Algae now restore 0.5 HP."
    ],
    [
      "🎲 太阳女神螺 为争夺微藻区向 你(昆明鱼) 发动【种间竞争】！对方凭硬壳占优（你 -1.5 → {v0}，太阳女神螺 -0.5）",
      "🎲 Helcionella challenged you for the algae field. Its shell tipped the contest in its favor (you −1.5 HP → {v0}, Helcionella −0.5 HP)."
    ],
    [
      "🛡 你点亮【骨质甲胄】硬扛房角石的啃咬（你 −1 → {v0}）！房角石硌得慌松口转向，正形贝与海百合双双受创（各 −2 血）！",
      "🛡 You braced with Bony Armor. Cameroceras chipped its beak (you −1 HP → {v0}), let go, and went after Orthis and the sea lily (−2 HP each)."
    ],
    [
      "🥷 {v0}({v1}) 对 {v2}({v3}) 触发【潜行伏击】！（伤害 3，回血 +2，无视一切防御/闪避/贝壳，仅受心理战反制）",
      "🥷 {v0} ({v1}) ambushed {v2} ({v3}). Prey −3 HP, attacker +2 HP. Ambush bypasses defenses, dodges, and Shell. Psychological Warfare can counter it."
    ],
    [
      "⚠ 奇虾察觉到你在第 2 回合贸然挑起种间竞争、体力见底，暴起猛扑命中 你(昆明鱼)（-{v0} → {v1}）！",
      "⚠ Anomalocaris saw you were weak after picking a fight in Round 2. It struck for {v0} HP → {v1}!"
    ],
    [
      "⚠ 鸿门宴！{v0} 根本没打算共生——等你游到嘴边，它顺口就把 你(昆明鱼) 吞了下去（你 → 0）！",
      "⚠ It was a dinner invitation. {v0} waited until you came within reach, then swallowed you whole (you → 0 HP)."
    ],
    [
      "🧪 {v0} 累计被 {v1} 的该【毒素】攻击 2 次，该毒素已失效（{v2} 可随时再次产生针对它的毒素）。",
      "🧪 {v0} has been hit twice by {v1}'s Toxin. The Toxin wore off. {v2} can produce a new one."
    ],
    [
      "🌊 【侧线】提前感知到 {v0} 掀起的暗流震动！你在交锋前抢先逃脱，未受伤害，{v1} 捕食落空！",
      "🌊 Lateral Line detected {v0}'s approach. You dodged unharmed. {v1} missed."
    ],
    [
      "历经 {v11} 次自然选择试错，{v12}这条 3 厘米的小鱼终于带着【原始脊椎】游向了奥陶纪的晨光。",
      "It took natural selection {v11} attempts. {v12}This three-centimeter fish finally swims into the Ordovician with Primitive Spine."
    ],
    [
      "🥷 你凭【鱼鳔】静默悬停在暗流中，锁定了 {v0}！下回合请亲自点击“捕食”触发潜行伏击。",
      "🥷 Your Swim Bladder lets you hover silently and target {v0}. Choose Predation next round to spring the Ambush."
    ],
    [
      "🛡️ {v0} 【防御】成功阻断捕食！因 {v1}({v2}) 天赋伤害+1，承受 {v3} 点伤害，{v4} 捕食失败。",
      "🛡️ {v0} blocked feeding. {v1} ({v2}) still dealt {v3} HP through its damage talent. {v4} didn't feed."
    ],
    [
      "🎲 太阳女神螺 向 你(昆明鱼) 发起【种间竞争】！你 -{v0} → {v1}，太阳女神螺 -{v2}",
      "🎲 Helcionella challenged you. You lose {v0} HP → {v1}. Helcionella loses {v2} HP."
    ],
    [
      "🎲 三叶虫 向 你(昆明鱼) 发起【种间竞争】！双方僵持各 -1 血（你 → {v0}）",
      "🎲 Trilobite challenged you. Tie. You each lose 1 HP (you → {v0})."
    ],
    [
      "选择已锁定的 {v0} 触发潜行伏击爆发（-3 伤、自身 +2 血、无视防御与绝地反击）！",
      "Select {v0} to spring the Ambush. Target −3 HP. You +2 HP. Bypasses Defend and Last Stand."
    ],
    [
      "当前血量：{v0}（基础伤害 {v1}{v2}）\n请选择你的被动响应（需先放弃防御才能发动绝地反击）：",
      "HP: {v0} · Base damage: {v1}{v2}\nChoose a reaction. Decline Defend to use Last Stand."
    ],
    [
      "你被成功捕食（当前血量 {v0}）。可指定一名血量 ≥ 你的同阵营角色使其血量 -1：",
      "You survived predation with {v0} HP. Choose a faction ally with at least as much HP as you to deal it 1 damage."
    ],
    [
      "💥 你(萨卡班甲鱼) 发动【绝地反击】对抗 {v0}！你 -2 → {v1}，{v2} 未能回血！",
      "💥 You used Last Stand against {v0}. You −2 HP → {v1}. {v2} didn't heal."
    ],
    [
      "房角石 调整气室俯冲捕食 正形贝（正形贝 -1 → {v0}），同时阴影已向你逼近。",
      "Cameroceras dived on Orthis (−1 HP → {v0}). Its shadow edges closer to you."
    ],
    [
      "🎲 {v0} 主动向你发起种间竞争（6 vs 2），你落败 -1.5 血（→ {v1}）！",
      "🎲 {v0} challenged you (6 vs. 2). You lose 1.5 HP → {v1}."
    ],
    [
      "当前血量 {v0} (≤2)，是否立即孵化羊膜卵回复 +3 血？（整局游戏仅限一次）",
      "You're at {v0} HP (2 or less). Hatch now for +3 HP? Once per match."
    ],
    [
      "⚠ 你放弃了被动【防御】！{v0} 迎面重创 你(萨卡班甲鱼)（−3.5 → {v1}）！",
      "⚠ You skipped Defend. {v0} hit you for 3.5 HP → {v1}."
    ],
    [
      "⚔ 生态演替：{v0} 生命降至 {v1} 血，场外更进化的 {v2} 发起种间竞争将其击败取代！",
      "⚔ Ecological Succession: {v0} dropped to {v1} HP. {v2} defeated and replaced it."
    ],
    [
      "🥷 潜行伏击命中！你无视防御重创 {v0}（猎物 -3 → {v1}，你 +2 → {v2}）！",
      "🥷 Ambush hit! You bypassed {v0}'s defense (prey −3 HP → {v1}, you +2 HP → {v2})."
    ],
    [
      "⚠ 奇虾【潜行伏击】暴起命中 你(昆明鱼)！无硬壳保护，血量 -{v0} → {v1}！",
      "⚠ Anomalocaris ambushed you! Without a shell, you lose {v0} HP → {v1}."
    ],
    [
      "第 {v0}/{v1} 回合（大冰期）：善用【侧线】、【防御】与【绝地反击】耗死房角石！",
      "Round {v0}/{v1} · Ice Age. Use Lateral Line, Defend, and Last Stand to starve Cameroceras."
    ],
    [
      "🎲 种间竞争平局（{v0} vs {v1}）：你与 {v2} 各 -1 血（你 → {v3}，{v4} → {v5}）",
      "🎲 Competition tied ({v0} vs. {v1}). You and {v2} each lose 1 HP (you → {v3}, {v4} → {v5})."
    ],
    [
      "🐟 你勉强擦伤了 {v0}（你 +1 → {v1}，猎物 → {v2}），但并未触发潜行破防。",
      "🐟 You grazed {v0} (you +1 HP → {v1}, prey → {v2}). Ambush didn't trigger."
    ],
    [
      "🦠 {v0} 发动【寄生特化】转为寄生虫，指定 {v1} 为终宿主！生态繁荣永久失效。",
      "🦠 {v0} became a parasite and chose {v1} as definitive host. Ecological Prosperity is disabled."
    ],
    [
      "🤝 {v0} 与 {v1} 正式建立兼性互利共生关系（每回合双方各 +0.5 血）！",
      "🤝 {v0} and {v1} formed Facultative Mutualism (+0.5 HP each round)."
    ],
    [
      "💨 你对 {v0} 准备的【潜行伏击】因对方发动心理战而失效（仅自己可见）。",
      "💨 {v0}'s Psychological Warfare canceled your Ambush (private)."
    ],
    [
      "🛡️ {v0}({v1}) 累计受 {v2} 伤害 ≥2，习得【免疫防御】（下回合起生效）！",
      "🛡️ {v0} ({v1}) took at least 2 damage from {v2}. Immune Defense unlocks next round."
    ],
    [
      "🎲 种间竞争占优（{v0} vs {v1}）：你 -0.5 → {v2}，{v3} -1.5 → {v4}",
      "🎲 You won the competition ({v0} vs. {v1}). You −0.5 HP → {v2}. {v3} −1.5 HP → {v4}."
    ],
    [
      "🎲 种间竞争落败（{v0} vs {v1}）：你 -1.5 → {v2}，{v3} -0.5 → {v4}",
      "🎲 Competition lost ({v0} vs {v1}): You -1.5 → {v2}, {v3} -0.5 → {v4}"
    ],
    [
      "⚡ 五桨翼鲎撤离触发【竞争释放】，房角石独享浅海猎场（+1 → {v0}）！",
      "⚡ Pentecopterus withdrew. Competitive Release grants Cameroceras 1 HP → {v0}."
    ],
    [
      "你(萨卡班甲鱼) 啃食 原始苔藓（血量 +1 → {v0}，原始苔藓 → {v1}）",
      "You grazed on early moss. HP +1 → {v0}. Moss → {v1}."
    ],
    [
      "🛡️ 超级食草动物 {v0} 发动防御并完全免伤，{v1} 正面扑空（捕食失败）！",
      "🛡️ {v0} blocked all damage. {v1}'s attack failed."
    ],
    [
      "💥 {v0} 发动【绝地反击】对抗 {v1}！（{v2} -2 → {v3}，{v4} 捕食失败未回血）",
      "💥 {v0} used Last Stand against {v1}. {v2} −2 HP → {v3}. {v4} didn't heal."
    ],
    [
      "撑满 {v0} 回合却没切断房角石的食物链，眼睁睁看着旧霸主活过了大冰期。",
      "You lasted {v0} rounds, but never cut off its food supply. Cameroceras lived through the ice age."
    ],
    [
      "💨 你潜行锁定的目标 {v0} 已被生态演替取代，潜行伏击蓄力随之失效。",
      "💨 {v0}, your Ambush target, was replaced. Ambush is canceled."
    ],
    [
      "潜行伏击已就绪！点击“捕食”并选中 {v0}，即可打出无视防御的致命一击！",
      "Ambush ready. Choose Predation and tap {v0} to bypass its defenses."
    ],
    [
      "《生物进化》联机服务器已启动: http://localhost:{v0}",
      "Isle of Selection server running at http://localhost:{v0}"
    ],
    [
      "已选中【{v0}】：点击高亮物种确认（再次点击该按钮或双击空白处可取消）",
      "{v0} selected. Tap a highlighted species to confirm. Tap again or double-tap empty space to cancel."
    ],
    [
      "🛡️ 超级食草动物 {v0} 发动防御完全免伤！正面普通捕食极难奏效！",
      "🛡️ {v0} blocked all damage. Try getting around its defenses."
    ],
    [
      "全齿虫 捕食 三叶虫（三叶虫 -1 → {v0}，全齿虫 +1 → {v1}）",
      "Omnidens attacked the trilobite (trilobite −1 HP → {v0}, Omnidens +1 HP → {v1})."
    ],
    [
      "{v0} 遭浊流重创，选择【繁殖】休整（本回合不再捕食，下回合 +2）",
      "{v0} was badly hurt by the turbidity current. It breeds instead of hunting this round (+2 HP next round)."
    ],
    [
      "{v3} 生命危急（{v4}血），被场外更进化的 {v5} 通过种间竞争直接击杀取代！",
      "{v3} was down to {v4} HP. {v5} killed and replaced it through interspecific competition."
    ],
    [
      "💔 {v0} 出局，兼性互利共生伙伴 {v1} 受到 -2 血冲击（→ {v2}）！",
      "💔 {v0} left. Its mutualism partner {v1} lost 2 HP → {v2}."
    ],
    [
      "🐣 {v0} 执行繁殖（K策略冷却 4 回合），下回合初 +2 血。",
      "🐣 {v0} chose Reproduce (four-round K-Strategy cooldown). +2 HP next round."
    ],
    [
      "目标：淘汰食肉对手[{v0}] + 潜行击穿超级食草[{v1}/2种]（R{v2}/{v3}）",
      "Carnivore rivals out: {v0} · Ambushes through defense: {v1}/2 · R{v2}/{v3}"
    ],
    [
      "⚠️ 食草动物全部灭绝！食肉动物将在第 {v0} 回合最开始全体出局！",
      "⚠️ All herbivores went extinct. The carnivores will go extinct at the start of Round {v0}."
    ],
    [
      "☠️ {v0} 选择承受 2 伤，习得针对【{v1}】的毒素（下回合起生效）！",
      "☠️ {v0} took 2 damage and learned a toxin against {v1}. Active next round."
    ],
    [
      "🐚 {v0} 的【贝壳】无法抵御潜行伏击，已保留用于防御下一次伤害。",
      "🐚 Ambush bypassed {v0}'s Shell, which is still intact."
    ],
    [
      "🛡️ 萨卡班甲鱼 【防御】大成功！免受伤害且 {v0} 捕食失败。",
      "🛡️ You defended successfully. {v0} missed and you took no damage."
    ],
    [
      "🎲 你对 {v0} 发起种间竞争（{v1} vs {v2}），你 → {v3}，对手 → {v4}",
      "🎲 You challenged {v0} ({v1} vs. {v2}). You → {v3} HP. Rival → {v4} HP."
    ],
    [
      "🎲 {v0}{v1} 向你发起种间竞争（{v2} vs {v3}），你 → {v4}，对手 → {v5}",
      "🎲 {v0}{v1} challenged you ({v2} vs. {v3}). You → {v4} HP. Rival → {v5} HP."
    ],
    [
      "⚠️ 植物全部灭绝！食草动物将在第 {v0} 回合最开始全体出局！",
      "⚠️ All plants went extinct. Herbivores will go extinct at the start of Round {v0}."
    ],
    [
      "🏃 {v0} 选择【迁徙】（未来3回合不被新寄生{v1}），本回合结束。",
      "🏃 {v0} migrated and ended their turn. No new parasitism for three rounds{v1}."
    ],
    [
      "你(昆明鱼) 捕食 {v0}（血量 +1 → {v1}；{v2} 血量仍为 ∞）",
      "You fed on {v0}. HP +1 → {v1}. {v2} still has infinite HP."
    ],
    [
      "【{v0}】无法响应复杂的结盟信号，拒绝了你的兼性互利共生邀请。",
      "{v0} couldn't interpret your signals and declined Facultative Mutualism."
    ],
    [
      "🪴 {v0}({v1}) 累计受 {v2} 伤害 ≥3，下回合解锁【食肉者】！",
      "🪴 {v0} ({v1}) took at least 3 damage from {v2}. Carnivory unlocks next round."
    ],
    [
      "🌿 {v0} 习得了针对 {v1} 的【天然驱虫剂】（下回合起生效）！",
      "🌿 {v0} learned Natural Repellent against {v1}. Active next round."
    ],
    [
      "🌱 {v0}({v1}) 连续2回合结束时血量≥3，解锁【根系扩张】！",
      "🌱 {v0} ({v1}) stayed at 3 HP or more for two rounds and unlocked Root Expansion."
    ],
    [
      "已发动自我清洁：第 {v0} 回合内寄生虫无法对自己发动捕食。",
      "Self-Grooming active. Parasites can't prey on this species in Round {v0}."
    ],
    [
      "第 {v0}/{v1} 回合：自由行动（菌藻血量 ∞，可随时摄食回血）",
      "Round {v0}/{v1} · Feed on algae to recover whenever you need to. Algae have infinite HP."
    ],
    [
      "🍽 {v0} 连续 {v1} 回合未成功捕食，因饥饿血量 -1 → {v2}",
      "🍽 {v0} hasn't fed for {v1} rounds. Starvation −1 HP → {v2}"
    ],
    [
      "{v0} 吸取宿主 {v1} 营养（自身 +0.5，{v2} -0.5 → {v3}）",
      "{v0} draws nutrients from {v1} (+0.5 HP). {v2} loses 0.5 HP → {v3}."
    ],
    [
      "⚠ {v0} 连续 {v1} 回合未成功捕食，因饥饿 -1 血（→ {v2}）",
      "⚠ {v0} went {v1} rounds without feeding. Starvation −1 HP → {v2}."
    ],
    [
      "🎲 {v0} 向初代食草 {v1} 发起种间竞争挤压生态位（{v2} → {v3}）",
      "🎲 {v0} challenged the starting herbivore {v1} for its niche ({v2} → {v3})."
    ],
    [
      "🐚 {v0}(软体动物) 本回合未受伤，制造了一枚【贝壳】！",
      "🐚 {v0} (Mollusk) took no damage and grew a Shell."
    ],
    [
      "🎲 种间竞争平局（{v0} vs {v1}）：你与 {v2} 各 -1 血",
      "🎲 Competition tied ({v0} vs. {v1}). You and {v2} each lose 1 HP."
    ],
    [
      "🌿 【竞争释放】因同阵营 {v0} 退场，{v1} 血量 +{v2} → {v3}",
      "🌿 Competitive Release: {v0} leaves the faction. {v1} gains {v2} HP → {v3}."
    ],
    [
      "🛡️ {v0} 凭借厚壳防御成功免伤，你的普通捕食扑空了！",
      "🛡️ {v0}'s shell blocked your attack."
    ],
    [
      "🐣 {v0} 选择【繁殖】，下回合血量 +2，本回合结束。",
      "🐣 {v0} ended the turn to reproduce. +2 HP next round."
    ],
    [
      "全齿虫 捕食 太阳女神螺（太阳女神螺 -1 → {v0}）",
      "Omnidens attacked Helcionella. Helcionella −1 HP → {v0}."
    ],
    [
      "【{v0}】权衡了浅海资源后，拒绝了你的兼性互利共生邀请。",
      "{v0} weighed its options and declined Facultative Mutualism."
    ],
    [
      "✨ 竞争释放：{v0} 出局，同阵营 {v1} 血量 +{v2}（→ {v3}）！",
      "✨ Competitive Release: {v0} left. Its faction ally {v1} gains {v2} HP → {v3}."
    ],
    [
      "🌊 生态位替补：新物种 {v0} 接管了 {v1} 留下的空位！",
      "🌊 {v0} has taken over {v1}'s niche."
    ],
    [
      "🪱 角管虫本回合未能吸血，饥饿 -1 血（→ {v0}）",
      "🪱 Conchicolites failed to feed this round. Starvation −1 HP → {v0}."
    ],
    [
      "🧠 {v0} 对 {v1} 发动【心理战】，下回合无法捕食自己！",
      "🧠 {v0} used Psychological Warfare on {v1}, blocking predation next round."
    ],
    [
      "🛡️ {v0} 【防御】大成功！免受伤害且 {v1} 捕食失败。",
      "🛡️ {v0} defended successfully. {v1} missed."
    ],
    [
      "━━━━━━━━ 第 {v0} 回合开始 ━━━━━━━━",
      "━━━━━━━━ Round {v0} Begins ━━━━━━━━"
    ],
    [
      "🪲 {v0} 对 {v1} 发动【育幼寄生】（第 {v2} 回合结算）。",
      "🪲 {v0} used Brood Parasitism on {v1}. Resolves in Round {v2}."
    ],
    [
      "抢先感知 {v1} 掀起的细微水流压差 · 瞬间无伤脱身",
      "You sense the wake from {v1} and slip away unharmed."
    ],
    [
      "五桨翼鲎 巡猎捕食 海百合（海百合 -1 → {v0}）",
      "Pentecopterus attacked the sea lily (−1 HP → {v0})."
    ],
    [
      "{v0} 啃食 原始苔藓（{v1} +1 → {v2}，原始苔藓 → {v3}）",
      "{v0} grazed on early moss. {v1} +1 HP → {v2}. Moss → {v3}."
    ],
    [
      "【{v0}】冷冷扫了你一眼，拒绝了你的兼性互利共生邀请。",
      "{v0} gave you a cold stare and declined Facultative Mutualism."
    ],
    [
      "🦷 你成功咬穿 {v0}（你 +1 → {v1}，猎物 → {v2}）",
      "🦷 You bit through {v0}'s defenses (you +1 HP → {v1}, prey → {v2})."
    ],
    [
      "🦠 {v0} 的终宿主灭绝，下回合可执行【宿主继任】。",
      "🦠 {v0}'s definitive host went extinct. Host Succession is available next round."
    ],
    [
      "🛡️ {v0} 触发【免疫防御】，彻底清除了体内的 {v1}！",
      "🛡️ {v0} cleared {v1} with Immune Defense."
    ],
    [
      "🪱 {v0}(环节动物) 躲避了无脊椎动物 {v1} 的捕食！",
      "🪱 {v0} (Annelid) dodged the invertebrate {v1}."
    ],
    [
      "🧼 {v0} 发动【自我清洁】，下回合免疫寄生虫捕食。",
      "🧼 {v0} used Self-Grooming and is immune to parasite predation next round."
    ],
    [
      "当前血量：{v0}（基础伤害 {v1}）\n请选择你的被动响应：",
      "HP: {v0} · Base damage: {v1}\nChoose a response."
    ],
    [
      "🪱 角管虫吸取 {v0} 生机 -0.5 血（→ {v1}）",
      "🪱 Conchicolites drained 0.5 HP from {v0} → {v1}."
    ],
    [
      "🛡️ {v0} 发动防御躲过了你的扑咬（捕食失败）。",
      "🛡️ {v0} defended against your attack."
    ],
    [
      "🐟 你捕食了 {v0}（你 +1 → {v1}，猎物 → {v2}）",
      "🐟 You fed on {v0} (you +1 HP → {v1}, prey → {v2})."
    ],
    [
      "⏪ 已回溯至中盘检查点：{v0}，可重新规划演化路线！",
      "⏪ Rewound to {v0}. You can choose a different path."
    ],
    [
      "🏃 {v0} 选择【迁徙】摆脱寄生（下回合+3血）。",
      "🏃 {v0} migrated to escape parasitism (+3 HP next round)."
    ],
    [
      "💔 {v0} 对 {v1} 发动攻击，兼性互利共生关系破裂！",
      "💔 {v0} attacked {v1}, breaking their Facultative Mutualism pact."
    ],
    [
      "🦅 {v0}(鸟类) 触发【飞行】躲避了 {v1} 的捕食！",
      "🦅 {v0} (Bird) used Flight to evade {v1}."
    ],
    [
      "🧠 {v0} 下回合起解锁针对 {v1} 的【心理战】技能！",
      "🧠 {v0} unlocks Psychological Warfare against {v1} next round."
    ],
    [
      "🎲 {v0} 对 {v1} 发动【种间竞争】：骰子 {v2} vs {v3}{v4}",
      "🎲 {v0} challenged {v1} to Interspecific Competition. Dice: {v2} vs. {v3}{v4}"
    ],
    [
      "奇虾 转向捕食 三叶虫（三叶虫 -1 → {v0}）",
      "Anomalocaris turned on the trilobite. Trilobite −1 HP → {v0}."
    ],
    [
      "你(萨卡班甲鱼) 繁殖生效，血量 +2 → {v0}",
      "You reproduced. HP +2 → {v0}."
    ],
    [
      "五桨翼鲎 捕食 海百合（海百合 -1 → {v0}）",
      "Pentecopterus attacked the sea lily (−1 HP → {v0})."
    ],
    [
      "🪱 角管虫执行宿主转换，盯上了高血量的 {v0}！",
      "🪱 Conchicolites switched to a high-HP host: {v0}."
    ],
    [
      "🎲 {v0} 向旧代食草 {v1} 发起种间竞争（{v2} → {v3}）",
      "🎲 {v0} challenged the established herbivore {v1} ({v2} → {v3})."
    ],
    [
      "🦠 {v0} 发动【寄生特化】转为寄生虫，宿主：{v1}！",
      "🦠 {v0} became a parasite and chose {v1} as host."
    ],
    [
      "🐚 {v0}(软体动物) 触发贝壳抵御了本次伤害！",
      "🐚 {v0} (Mollusk) blocked the hit with its Shell."
    ],
    [
      "🛡️ {v0} 【防御】普通生效，承受 {v1} 点伤害。",
      "🛡️ {v0} defended and took {v1} damage."
    ],
    [
      "太阳女神螺 刮食 绿藻（血量 +1 → {v0}{v1}）",
      "Helcionella grazed on green algae. HP +1 → {v0}{v1}."
    ],
    [
      "🤝 兼性互利共生生效：{v0}与{v1}各 +0.5 血",
      "🤝 Facultative Mutualism: {v0} and {v1} each gain 0.5 HP."
    ],
    [
      "你(萨卡班甲鱼) 滤食 {v0}（血量 +{v1} → {v2}）",
      "You filtered {v0}. HP +{v1} → {v2}."
    ],
    [
      "{v0}{v1} 捕食了 {v2}（自身 +1 → {v3}，猎物 → {v4}）",
      "{v0}{v1} fed on {v2} (attacker +1 HP → {v3}, prey → {v4})."
    ],
    [
      "🛡️ {v0} 凭硬壳防御成功免伤，{v1} 捕食失败！",
      "🛡️ {v0}'s shell blocked {v1}'s attack."
    ],
    [
      "{v0}{v1} 咬穿了 {v2}（自身 +1 → {v3}，猎物 → {v4}）",
      "{v0}{v1} bit through {v2}'s defense (attacker +1 HP → {v3}, prey → {v4})."
    ],
    [
      "第 {v0}/{v1} 回合 · K策略繁殖冷却 4 回合{v2}",
      "Round {v0}/{v1} · Four-round reproduction cooldown{v2}"
    ],
    [
      "🐣 {v0} 选择【繁殖】（下回合 +2 血）。",
      "🐣 {v0} reproduced (+2 HP next round)."
    ],
    [
      "🔗 专性共生伙伴 {v0} 因 {v1} 死亡连带出局！",
      "🔗 {v1} died. Its Obligate Mutualism partner {v0} went extinct too."
    ],
    [
      "🦠 寄生虫 {v0} 开局指定 {v1}({v2}) 为终宿主。",
      "🦠 {v0} selected {v1} ({v2}) as its definitive host."
    ],
    [
      "你(昆明鱼) 繁殖生效，血量 +2 → {v0}",
      "You reproduced. HP +2 → {v0}."
    ],
    [
      "三叶虫 摄食 蓝细菌（血量 +1 → {v0}）",
      "Trilobite fed on cyanobacteria. HP +1 → {v0}."
    ],
    [
      "{v0} 热情同意了你的【兼性互利共生】邀请……",
      "{v0} eagerly agreed to your offer of Facultative Mutualism…"
    ],
    [
      "目标：存活满 {v0} 回合（当前第 {v1}/{v2} 回合）",
      "Survive {v0} rounds · Round {v1}/{v2}"
    ],
    [
      "📜 演化日志已记录：第 {v0} 次寒武纪试错{v1}",
      "📜 Cambrian Evo Ledger · Attempt {v0}{v1}"
    ],
    [
      "{v0} 捕食 你(萨卡班甲鱼)，血量 -{v1} → {v2}{v3}",
      "{v0} attacked you. HP −{v1} → {v2}{v3}."
    ],
    [
      "📜 演化日志已记录：第 {v0} 次奥陶纪试错{v1}",
      "📜 Ordovician Evo Ledger · Attempt {v0}{v1}"
    ],
    [
      "{v0}\n\n提示：你在本局中还没有解锁潜行伏击。",
      "{v0}\n\nYou haven't unlocked Ambush this run."
    ],
    [
      "📜 演化日志已记录：第 {v0} 次志留纪试错{v1}",
      "📜 Silurian Evo Ledger · Attempt {v0}{v1}"
    ],
    [
      "⏱️ {v0} 操作超时，系统自动执行默认选项。",
      "⏱️ {v0} ran out of time. The default choice was used."
    ],
    [
      "🛡️ {v0} 【防御】失误，承受 {v1} 点伤害。",
      "🛡️ {v0}'s defense failed. It took {v1} damage."
    ],
    [
      "{v0} 潜行伏击 {v1}（造成 {v2} 伤害，自身+2血）",
      "{v0} ambushed {v1} ({v2} damage, attacker +2 HP)."
    ],
    [
      "💨 {v0} 的【育幼寄生】因中途受伤而失效。",
      "💨 {v0} took damage, canceling its Brood Parasitism."
    ],
    [
      "你发动【似然竞争】，{v0} 血量 -1 → {v1}",
      "You trigger Apparent Competition. {v0} loses 1 HP → {v1}."
    ],
    [
      "第 {v0} 回合 · 萨卡班甲鱼（开局抉择）",
      "Round {v0} · Sacabambaspis's Opening Choice"
    ],
    [
      "第 {v0} 回合 · 你的回合（萨卡班甲鱼）",
      "Round {v0} · Your Turn"
    ],
    [
      "🛡️ {v0} 防御成功，弹开了 {v1} 的捕食！",
      "🛡️ {v0} defended against {v1}'s attack."
    ],
    [
      "🐣 {v0} 选择了繁殖（下回合 +2 血）",
      "🐣 {v0} chose Reproduce (+2 HP next round)."
    ],
    [
      "🦠 {v0} 的全部宿主均已灭绝，立刻淘汰！",
      "🦠 {v0} lost all hosts and went extinct."
    ],
    [
      "{v0} 绝地反击 {v1}（自身-2/对方血量不变）",
      "{v0} used Last Stand against {v1} (user −2 HP, attacker gains nothing)."
    ],
    [
      "食肉动物特有 · 潜行伏击（目标：{v0}）",
      "Carnivore Skill · Ambush ({v0})"
    ],
    [
      "演化支系中断 · 海底浊流（选项 {v0}）",
      "LINEAGE LOST · TURBIDITY CURRENT (CHOICE {v0})"
    ],
    [
      "{v0} 捕食 {v1}（{v2} -1 → {v3}，{v4} +{v5} → {v6}）",
      "{v0} fed on {v1}. {v2} −1 HP → {v3}. {v4} +{v5} HP → {v6}."
    ],
    [
      "演化支系中断 · 礁盘危机（选项 {v0}）",
      "LINEAGE LOST · REEF CRISIS (CHOICE {v0})"
    ],
    [
      "🐣 {v0} 繁殖完成，血量 +2（→ {v1}）",
      "🐣 {v0} reproduced. HP +2 → {v1}."
    ],
    [
      "防御阻断 {v0}({v1}) 捕食(天赋伤害+1)",
      "Defended against {v0} ({v1}); its talent added 1 damage."
    ],
    [
      "⏳ 地质年代：【{v0}】（受惠：{v1} +1血）",
      "⏳ Geological period: {v0} ({v1} +1 HP)"
    ],
    [
      "剩余 {v0} 个席位将由 AI 自动补位",
      "{v0} open seat(s) will be filled by AI"
    ],
    [
      "我的身份：#{v0} {v1}({v2}) · 隐藏属性：{v3}",
      "You: #{v0} {v1} ({v2}) · Traits: {v3}"
    ],
    [
      "食草动物特有 · 心理战（针对：{v0}）",
      "Herbivore Skill · Psychological Warfare ({v0})"
    ],
    [
      "第 {v0} 回合 · 昆明鱼（开局抉择）",
      "Round {v0} · Myllokunmingia's Opening Choice"
    ],
    [
      "第 {v0} 回合 · 你的回合（昆明鱼）",
      "Round {v0} · Your Turn"
    ],
    [
      "{v0}退场，兼性互利共生伙伴{v1} −2 血。",
      "{v0} leaves. Its mutualism partner {v1} loses 2 HP."
    ],
    [
      "📜 演化日志已记录：第 {v0} 次{v1}试错",
      "📜 Evo Ledger updated: attempt {v0} {v1}"
    ],
    [
      "{v0} 勉强擦伤了 {v1}（自身 +1 → {v2}）",
      "{v0} just grazed {v1} (attacker +1 HP → {v2})."
    ],
    [
      "第 {v0} 回合 · {v1}（K策略开局抉择）",
      "Round {v0} · {v1} (K-Strategy Opening)"
    ],
    [
      "{v0}(AI) 邀请 {v1} 建立【{v2}互利共生】",
      "{v0} (AI) offered {v1} {v2} Mutualism."
    ],
    [
      "🤝 {v0} 与 {v1} 建立了【{v2}互利共生】！",
      "🤝 {v0} and {v1} formed {v2} Mutualism."
    ],
    [
      "🚫 {v0} 拒绝了 {v1} 的{v2}互利共生邀请。",
      "🚫 {v0} declined {v1}'s offer of {v2} Mutualism."
    ],
    [
      "触发【毒素】对抗 {v0}(捕食者不回血)",
      "Toxin triggered against {v0}. The predator didn't heal."
    ],
    [
      "☠️ {v0} 下次捕食无法以 {v1} 为目标。",
      "☠️ {v0} can't target {v1} on its next attack."
    ],
    [
      "{v0} 捕食 {v1}（防御阻断捕食，天赋扣{v2}血）",
      "{v0} attacked {v1}. Defend blocked feeding. The attacker's talent still dealt {v2} damage."
    ],
    [
      "{v0} 对 {v1} 发动【似然竞争】(-1血)",
      "{v0} used Apparent Competition on {v1} (−1 HP)."
    ],
    [
      "💥 生态崩溃：食肉动物 {v0} 灭绝！",
      "💥 Food web collapse: carnivore {v0} went extinct."
    ],
    [
      "💥 生态崩溃：食草动物 {v0} 灭绝！",
      "💥 Food web collapse: herbivore {v0} went extinct."
    ],
    [
      "☣️ 随机瘟疫爆发！目标群体：【{v0}】",
      "☣️ Plague outbreak: {v0}."
    ],
    [
      "🌿 {v0}(蕨类植物) 免疫植物瘟疫。",
      "🌿 {v0} (Fern) is immune to Plant Plague."
    ],
    [
      "{v0} 的【育幼寄生】生效（+2/-1）",
      "{v0}'s Brood Parasitism resolved (+2/−1 HP)."
    ],
    [
      "植物特有 · 毒素抗性（针对：{v0}）",
      "Plant Skill · Toxin Resistance ({v0})"
    ],
    [
      "{v0} 捕食 太阳女神螺，被贝壳格挡！",
      "{v0} attacked Helcionella, but its shell blocked the hit."
    ],
    [
      "{v0} {v1} 你(昆明鱼)，血量 -{v2} → {v3}{v4}",
      "{v0} {v1} you. HP −{v2} → {v3}{v4}"
    ],
    [
      "【{v0}】拒绝了你的兼性互利共生邀请。",
      "{v0} declined your offer of Facultative Mutualism."
    ],
    [
      "· 已解锁礁盘危机错误选项 [{v0}]",
      "· Unlocked reef-crisis ending [{v0}]."
    ],
    [
      "演化目标未达成 · 第 {v0} 回合末",
      "Objective Missed · End of Round {v0}"
    ],
    [
      "=== 第 {v0} / {v1} 回合 ===",
      "=== Round {v0}/{v1} ==="
    ],
    [
      "🪲 {v0} 对 {v1} 发动【育幼寄生】。",
      "🪲 {v0} used Brood Parasitism on {v1}."
    ],
    [
      "捕食 {v0}(被子植物触发25%免伤)",
      "Attacked {v0} (Angiosperm dodged on its 25% talent roll)"
    ],
    [
      "{v0} 捕食 {v1} 触发【天然驱虫剂】反伤",
      "{v1}'s Natural Repellent hurt {v0} as it fed."
    ],
    [
      "🦠 {v0} 失去全部宿主，立刻淘汰！",
      "🦠 {v0} lost all hosts and went extinct."
    ],
    [
      "💥 {v0} 发动【绝地反击】对抗 {v1}！",
      "💥 {v0} used Last Stand against {v1}."
    ],
    [
      "轮到 {v0}（{v1} · {v2}）— 回合开局抉择",
      "{v0} ({v1} · {v2}) · Opening Choice"
    ],
    [
      "👑 {v0} 指定 {v1} 继任为新终宿主。",
      "👑 {v0} promoted {v1} to definitive host."
    ],
    [
      "🤝 {v0} 与 {v1} 达成【{v2}互利共生】！",
      "🤝 {v0} and {v1} formed {v2} Mutualism."
    ],
    [
      "=== 第 {v0} 回合开始 ===",
      "=== Round {v0} Begins ==="
    ],
    [
      "{v0} 血量偏低，选择【繁殖】休整。",
      "{v0} was low on HP and chose to reproduce."
    ],
    [
      "💔 {v0}攻击{v1}，兼性互利共生解除。",
      "💔 {v0} attacked {v1}, ending Facultative Mutualism."
    ],
    [
      "🌊 {v0} {v1}，被迫撤离了本片浅海。",
      "🌊 {v0} {v1} and withdraws from the shallows."
    ],
    [
      "萨卡班甲鱼 遭到 {v0}({v1}) 捕食！",
      "{v0} ({v1}) attacks Sacabambaspis!"
    ],
    [
      "{v0} 暂停巡猎，选择【繁殖】休整。",
      "{v0} stopped hunting and chose to reproduce."
    ],
    [
      "🤖 {v0} 已切换为 AI 托管。",
      "🤖 AI took over for {v0}."
    ],
    [
      "{v0} 捕食 {v1}（被子植物25%免伤）",
      "{v0} fed on {v1}. The angiosperm rolled no damage."
    ],
    [
      "🏃 迁徙 (3回合防新寄生{v0})",
      "🏃 Migrate (Host Protection{v0})"
    ],
    [
      "🔄 {v0} 将终宿主转换为 {v1}({v2})。",
      "🔄 {v0} switched definitive hosts to {v1} ({v2})."
    ],
    [
      "这是你的角色 · 隐藏属性：{v0}",
      "This is you · Hidden Traits: {v0}"
    ],
    [
      "{v0} 繁殖生效，血量 +2 → {v1}",
      "{v0} reproduced. HP +2 → {v1}."
    ],
    [
      "· 已解锁浊流奇葩死法 [{v0}]",
      "· Unlocked turbidity-current ending [{v0}]."
    ],
    [
      "第 {v0} 回合 · 你的回合（{v1}）",
      "Round {v0} · Your Turn ({v1})"
    ],
    [
      "潜行已觉醒 · 进化特征({v0})",
      "Ambush Unlocked · Traits ({v0})"
    ],
    [
      "· 已收录投胎错误选项 [{v0}]",
      "· Unlocked rebirth ending [{v0}]."
    ],
    [
      "{v0} 寄生特化并指定 {v1} 为终宿主",
      "{v0} became a parasite and chose {v1} as definitive host."
    ],
    [
      "👑 {v0} 指定 {v1} 继任终宿主。",
      "👑 {v0} promoted {v1} to definitive host."
    ],
    [
      "🔄 {v0} 转换终宿主为 {v1}({v2})。",
      "🔄 {v0} switched definitive hosts to {v1} ({v2})."
    ],
    [
      "{v0} 破壳【孵化羊膜卵】+3 血",
      "{v0} hatched an Amniotic Egg (+3 HP)."
    ],
    [
      "💀 {v0}({v1} · {v2}) 灭绝出局！{v3}",
      "💀 {v0} ({v1} · {v2}) went extinct!{v3}"
    ],
    [
      "🌿 {v0} 触发【天然驱虫剂】！",
      "🌿 {v0} triggered Natural Repellent."
    ],
    [
      "{v0} 触发【免疫防御】彻底清除 {v1}",
      "{v0} cleared {v1} with Immune Defense."
    ],
    [
      "{v0} 承受2伤习得针对 {v1} 的毒素",
      "{v0} took 2 damage to learn Toxin against {v1}."
    ],
    [
      "{v0} 与 {v1} 种间竞争（{v2} vs {v3}）",
      "{v0} challenged {v1} ({v2} vs. {v3})."
    ],
    [
      "正在等待【{v0}】做出决策...",
      "Waiting for {v0} to decide…"
    ],
    [
      "寄生关系 · {v0} 的中间宿主",
      "Parasitism · Intermediate host of {v0}"
    ],
    [
      "进化特征({v0}) · 点击查看",
      "Traits ({v0}) · Tap to View"
    ],
    [
      "{v0} 滤食 {v1}（血量 +{v2} → {v3}）",
      "{v0} filtered {v1}. HP +{v2} → {v3}."
    ],
    [
      "已与 {v0} 达成兼性互利共生！",
      "Facultative Mutualism established with {v0}."
    ],
    [
      "🧼 {v0} 发动【自我清洁】。",
      "🧼 {v0} used Self-Grooming."
    ],
    [
      "{v0} 习得针对 {v1} 的天然驱虫剂",
      "{v0} learned Natural Repellent against {v1}."
    ],
    [
      "{v0} 【免疫防御】彻底清除 {v1}！",
      "{v0} cleared {v1} with Immune Defense."
    ],
    [
      "🥷 {v0}({v1}) 潜行伏击 {v2}({v3})",
      "🥷 {v0} ({v1}) ambushed {v2} ({v3})."
    ],
    [
      "{v0} 捕食 {v1}（防御大成功免伤）",
      "{v0} attacked {v1}, which defended and took no damage."
    ],
    [
      "☠️ {v0} 释放毒素并习得抗性",
      "☠️ {v0} released Toxin and learned a defense."
    ],
    [
      "遭 {v0}({v1}) 【潜行伏击】捕食",
      "Ambushed by {v0} ({v1})"
    ],
    [
      "{v0} vs {v1} 种间竞争 ({v2}:{v3})",
      "Competition: {v0} vs. {v1} ({v2}:{v3})"
    ],
    [
      "{v0}（寄生虫）开局指定初始宿主",
      "{v0} (Parasite) is choosing a host."
    ],
    [
      "第 {v0} 回合 · 地质年代：{v1}",
      "Round {v0} · Geological Period: {v1}"
    ],
    [
      "第 {v0} 回合 · 瘟疫爆发：{v1}",
      "Round {v0} · Plague: {v1}"
    ],
    [
      "第 {v0} 回合 · 地质事件：{v1}",
      "Round {v0} · Geological Event: {v1}"
    ],
    [
      "受到 {v0} 的【育幼寄生】结算",
      "Took damage from {v0}'s Brood Parasitism."
    ],
    [
      "{v0} 邀请 {v1} 建立【{v2}互利共生】",
      "{v0} offered {v1} {v2} Mutualism."
    ],
    [
      "已加入 {v0} / 9 位真人",
      "{v0} / 9 Human Players Joined"
    ],
    [
      "兼性互利共生 · 伙伴：{v0}",
      "Facultative Mutualism · Partner: {v0}"
    ],
    [
      "专性互利共生 · 伙伴：{v0}",
      "Obligate Mutualism · Partner: {v0}"
    ],
    [
      "自我清洁（R{v0}免寄生捕食）",
      "Self-Grooming (immune to Parasite Predation in R{v0})"
    ],
    [
      "潜行伏击：{v0}（仅自己可见）",
      "Ambush: {v0} (visible only to you)"
    ],
    [
      "寄生关系 · {v0} 的终宿主",
      "Parasitism · Definitive host of {v0}"
    ],
    [
      "已将 {v0} 交由 AI 托管",
      "AI has taken over for {v0}."
    ],
    [
      "{v0}({v1}) 遭遇{v2}瘟疫，血量 -",
      "{v0} ({v1}) hit by {v2} Plague, HP −"
    ],
    [
      "{v0} 捕食 {v1}（{v2} -1 → {v3}）",
      "{v0} attacked {v1}. {v2} −1 HP → {v3}."
    ],
    [
      "当前已携带 {v0} 项进化特征",
      "Active Traits: {v0}"
    ],
    [
      "当前血量：{v0}（基础伤害 {v1}）",
      "HP: {v0} · Base damage: {v1}"
    ],
    [
      "投胎分支彩蛋 · 选项 {v0}",
      "Rebirth Ending · Choice {v0}"
    ],
    [
      "已选择舍弃：{v4} / 2 项",
      "Traits selected: {v4}/2"
    ],
    [
      "🧬 你主动舍弃了特征：{v0}",
      "🧬 You discarded {v0}."
    ],
    [
      "{v0} 对 {v1} 发动【根系扩张】",
      "{v0} targeted {v1} with Root Expansion."
    ],
    [
      "{v0} 对 {v1} 发动【育幼寄生】",
      "{v0} used Brood Parasitism on {v1}."
    ],
    [
      "👤 {v0} 已重新接管操作。",
      "👤 {v0} has resumed control."
    ],
    [
      "🛡️ {v0} 贝壳抵御伤害！",
      "🛡️ {v0}'s Shell blocked the hit."
    ],
    [
      "{v0} 濒死触发【孵化羊膜卵】",
      "{v0} is near extinction. Hatch Amniotic Egg?"
    ],
    [
      "🌿 {v0} 天然驱虫剂反伤 {v1}",
      "🌿 {v0}'s Natural Repellent hurt {v1}."
    ],
    [
      "被 {v0} 捕食(驱虫剂减伤)",
      "Attacked by {v0} (Natural Repellent reduced the damage)"
    ],
    [
      "{v0} 捕食 {v1}（造成 {v2} 伤害）",
      "{v0} fed on {v1} ({v2} damage)."
    ],
    [
      "🛡️ {v0} 触发25%免伤",
      "🛡️ {v0} rolled no damage (25%)."
    ],
    [
      "{v0} 捕食 {v1}（鸟类飞行闪避）",
      "{v0} attacked {v1}, but the bird flew away."
    ],
    [
      "{v0} 捕食 {v1}（环节动物闪避）",
      "{v0} attacked {v1}, but the annelid dodged."
    ],
    [
      "当前血量：{v0}（基础伤害 {v1}{v2}）",
      "HP: {v0} · Base damage: {v1}{v2}"
    ],
    [
      "🛡️ {v0} 防御阻断捕食！",
      "🛡️ {v0} blocked the attack."
    ],
    [
      "受惠物种（血量 +1）：{v0}",
      "Favored Species (+1 HP): {v0}"
    ],
    [
      "🌋 地质事件：【{v0}】— {v1}",
      "🌋 Geological event: {v0} · {v1}"
    ],
    [
      "对 {v0} 的【育幼寄生】生效",
      "Brood Parasitism on {v0} resolved."
    ],
    [
      "🤝 {v0} & {v1} 达成{v2}共生！",
      "🤝 {v0} and {v1} formed {v2} Mutualism."
    ],
    [
      "已结束 (第 {v0} 回合)",
      "Ended (Round {v0})"
    ],
    [
      "目标：{v0}（第 {v1}/{v2} 回合）",
      "{v0} · Round {v1}/{v2}"
    ],
    [
      "第 {v0}/{v1} 回合：目标「{v2}」",
      "Round {v0}/{v1} · {v2}"
    ],
    [
      "种间竞争 ({v0} vs {v1})",
      "Competition ({v0} vs. {v1})"
    ],
    [
      "{v0} 跨海【迁徙】摆脱寄生",
      "{v0} migrated across the sea to escape parasitism."
    ],
    [
      "🦠 {v0} 寄生特化 ➔ {v1}",
      "🦠 {v0} specialized as a parasite ➔ {v1}"
    ],
    [
      "👑 {v0} 宿主继任 ➔ {v1}",
      "👑 {v0} promoted {v1} to Definitive Host."
    ],
    [
      "🔄 {v0} 宿主转换 ➔ {v1}",
      "🔄 {v0} switched hosts ➔ {v1}"
    ],
    [
      "{v0} 对 {v1} 发动【心理战】",
      "{v0} used Psychological Warfare on {v1}."
    ],
    [
      "🪲 {v0} 育幼寄生 ➔ {v1}",
      "🪲 {v0} used Brood Parasitism on {v1}."
    ],
    [
      "{v0} 【光合作用】+1 血",
      "{v0} gained 1 HP through Photosynthesis."
    ],
    [
      "🤝 {v0} & {v1} 达成共生",
      "🤝 {v0} and {v1} formed a pact."
    ],
    [
      "{v0}({v1}) {v2}，血量 +{v3} → {v4}",
      "{v0} ({v1}) · {v2} · HP +{v3} → {v4}"
    ],
    [
      "{v0}({v1}) {v2}，血量 -{v3} → {v4}",
      "{v0} ({v1}) · {v2} · HP −{v3} → {v4}"
    ],
    [
      "{v0} 攻击 {v1}，兼性共生破裂",
      "{v0} attacked {v1}. Facultative Mutualism ended."
    ],
    [
      "⚔️ {v0}({v1}) 捕食 {v2}({v3})",
      "⚔️ {v0} ({v1}) attacked {v2} ({v3})."
    ],
    [
      "{v0} 捕食 {v1} 触发【毒素】",
      "{v0} attacked {v1}, triggering Toxin."
    ],
    [
      "{v0} 【绝地反击】反制 {v1}！",
      "{v0} countered {v1} with Last Stand."
    ],
    [
      "🛡️ {v0} 防御大成功！",
      "🛡️ {v0} defended successfully."
    ],
    [
      "【潜行伏击】成功捕食 {v0}",
      "Ambushed {v0}"
    ],
    [
      "🎯 {v0} 似然竞争 ➔ {v1}",
      "🎯 {v0} used Apparent Competition on {v1}."
    ],
    [
      "遭 {v0} 发动【似然竞争】",
      "Apparent Competition from {v0}"
    ],
    [
      "{v0} 开局指定 {v1} 为终宿主",
      "{v0} selected {v1} as its definitive host."
    ],
    [
      "遭 {v0} 【根系扩张】吸取",
      "Took damage from {v0}'s Root Expansion."
    ],
    [
      "剩余主动操作: {v0}/3",
      "Actions left: {v0}/3"
    ],
    [
      "{v0} 行动中：{v1}（{v2} · {v3}）",
      "{v0} turn: {v1} ({v2} · {v3})"
    ],
    [
      "共历经 {v0} 个地质回合",
      "{v0} geological rounds played"
    ],
    [
      "指向 {v0}（当前 {v1} 血）",
      "Target {v0} ({v1} HP)"
    ],
    [
      "{v0} 指定 {v1} 继任终宿主",
      "{v0} chose {v1} as the new definitive host."
    ],
    [
      "{v0} 【根系扩张】穿刺 {v1}",
      "{v0}'s roots reached {v1}."
    ],
    [
      "{v0} 与 {v1} 达成{v2}互利共生",
      "{v0} and {v1} formed {v2} Mutualism."
    ],
    [
      "兼性共生伙伴 {v0} 死亡",
      "Mutualism partner {v0} died."
    ],
    [
      "中了 {v0} 的天然驱虫剂",
      "Hit by {v0}'s Natural Repellent"
    ],
    [
      "被寄生虫 {v0} 捕食({v1})",
      "Attacked by parasite {v0} ({v1})"
    ],
    [
      "{v0} 展翅【飞行】闪避！",
      "{v0} escaped with Flight."
    ],
    [
      "🛡️ {v0} 闪避成功！",
      "🛡️ {v0} dodged."
    ],
    [
      "{v0} 遭到 {v1}({v2}) 捕食！",
      "{v1} ({v2}) is attacking {v0}!"
    ],
    [
      "释放毒素承受 {v0} 捕食",
      "Took {v0}'s attack to learn Toxin"
    ],
    [
      "{v0} 可发动【似然竞争】",
      "{v0} can use Apparent Competition."
    ],
    [
      "🦠 {v0} 锁定终宿主 {v1}",
      "🦠 {v0} targeted {v1} as definitive host."
    ],
    [
      "轮到 {v0}（{v1} · {v2}）行动",
      "{v0}'s turn ({v1} · {v2})"
    ],
    [
      "房间 {v0} · 昵称：{v1}",
      "Room {v0} · Nickname: {v1}"
    ],
    [
      "获得进化特征 · {v1}",
      "Trait Acquired · {v1}"
    ],
    [
      "{v0} · 当前进化特征",
      "{v0} · Active Traits"
    ],
    [
      "志留纪序幕 {v4} / {v5}",
      "Silurian Prologue {v4}/{v5}"
    ],
    [
      "捕食 (伏击{v0}就绪)",
      "Predation (Ambush {v0} Ready)"
    ],
    [
      "{v0} 【繁殖】孕育生命",
      "{v0} reproduced."
    ],
    [
      "{v0} 将终宿主转换为 {v1}",
      "{v0} switched definitive hosts to {v1}."
    ],
    [
      "{v0} 【心理战】震慑 {v1}",
      "{v0} intimidated {v1} with Psychological Warfare."
    ],
    [
      "{v0} 发动【自我清洁】",
      "{v0} used Self-Grooming."
    ],
    [
      "遭 {v0} 【根系扩张】",
      "Hit by {v0}'s Root Expansion"
    ],
    [
      "🦠 {v0} 捕食宿主 {v1}",
      "🦠 {v0} fed on host {v1}."
    ],
    [
      "触发【毒素】反伤 {v0}",
      "Toxin hurt {v0}."
    ],
    [
      "☠️ {v0} 毒素反制 {v1}",
      "☠️ {v0} countered {v1} with Toxin."
    ],
    [
      "剩余主动操作：{v0}/3",
      "Actions left: {v0}/3"
    ],
    [
      "迁徙护盾（至R{v0}）",
      "Migration Shield (through R{v0})"
    ],
    [
      "宿主转换：锁定{v0}！",
      "Host Switch: {v0} targeted!"
    ],
    [
      "生态介绍 {v0} / {v1}",
      "Ecology {v0}/{v1}"
    ],
    [
      "第 {v4} / 2 页",
      "Page {v4}/2"
    ],
    [
      "战前简报 {v4} / {v5}",
      "Briefing {v4}/{v5}"
    ],
    [
      "[私聊] ➔ {v0}",
      "[Private] {v0}"
    ],
    [
      "受惠(+1)：{v0}",
      "Favored (+1 HP): {v0}"
    ],
    [
      "生态繁荣：{v0}/3",
      "Prosperity: {v0}/3"
    ],
    [
      "{v0} 秒后自动关闭",
      "Closes in {v0}s"
    ],
    [
      "请求失败 ({v0})",
      "Request failed ({v0})."
    ],
    [
      "潜行伏击 -{v0}！",
      "Ambush −{v0}"
    ],
    [
      "致命追击 -{v0}！",
      "Follow-up Strike −{v0}"
    ],
    [
      "第 {v0} / {v1} 页",
      "Page {v0}/{v1}"
    ],
    [
      "（致死来源：{v0}）",
      " (Cause: {v0})"
    ],
    [
      "中了 {v0} 的毒素",
      "Hit by {v0}'s Toxin"
    ],
    [
      "被 {v0}({v1}) 捕食",
      "Attacked by {v0} ({v1})"
    ],
    [
      "{v0} 跨海【迁徙】",
      "{v0} migrated across the sea."
    ],
    [
      "无瘟疫(R{v0})",
      "No Plague (R{v0})"
    ],
    [
      "中间宿主({v0})",
      "Intermediate Host ({v0})"
    ],
    [
      "潜行伏击 -{v0}",
      "Ambush −{v0}"
    ],
    [
      "种间竞争 -{v0}",
      "Competition −{v0}"
    ],
    [
      "种间竞争 {v0}:{v1}",
      "Competition {v0}:{v1}"
    ],
    [
      "剧情战役: {v0}",
      "Campaign: {v0}"
    ],
    [
      "序幕 {v5} / {v6}",
      "Prologue {v5}/{v6}"
    ],
    [
      "当前血量：{v0}。",
      "Current HP: {v0}."
    ],
    [
      "本回合增益：{v0}",
      "This Round's Bonus: {v0}"
    ],
    [
      "私聊 ➔ {v1}{v2}",
      "Private ➔ {v1}{v2}"
    ],
    [
      "[私聊] {v0}",
      "[Private] {v0}"
    ],
    [
      "已取消【{v0}】",
      "Canceled {v0}"
    ],
    [
      "食肉崩溃R{v0}",
      "Carnivores Collapse R{v0}"
    ],
    [
      "食草崩溃R{v0}",
      "Herbivores Collapse R{v0}"
    ],
    [
      "兼性共生：{v0}",
      "Facultative Mutualism: {v0}"
    ],
    [
      "专性共生：{v0}",
      "Obligate Mutualism: {v0}"
    ],
    [
      "心理战（{v0}）",
      "Psychological Warfare ({v0})"
    ],
    [
      "终宿主({v0})",
      "Definitive Host ({v0})"
    ],
    [
      "第{v0}回合灭绝",
      "Extinct in Round {v0}"
    ],
    [
      "第 {v0} 回合",
      "Round {v0}"
    ],
    [
      "教学AI-{v0}",
      "Tutorial AI-{v0}"
    ],
    [
      "进化特征：{v0}",
      "Evolutionary Trait: {v0}"
    ],
    [
      "{v0} 击杀了 {v1}",
      "{v0} eliminated {v1}."
    ],
    [
      "成功捕食 {v0}",
      "Successfully fed on {v0}"
    ],
    [
      "受【{v0}】影响",
      "Affected by {v0}"
    ],
    [
      "席位 #{v0}",
      "Seat #{v0}"
    ],
    [
      "{v0} 行动中",
      "{v0}'s Turn"
    ],
    [
      "毒素({v0})",
      "Toxin ({v0})"
    ],
    [
      "R{v0} 灭绝",
      "Extinct in R{v0}"
    ],
    [
      "获胜者：{v0}",
      "Winners: {v0}"
    ],
    [
      "房间: {v0}",
      "Room: {v0}"
    ],
    [
      "捕食 -{v0}",
      "Predation −{v0}"
    ],
    [
      "{v0}演化事件",
      "{v0} Evolution"
    ],
    [
      "摄食 +{v0}",
      "Feeding +{v0}"
    ],
    [
      "{v1}（推荐）",
      "{v1} (Recommended)"
    ],
    [
      "遭遇{v0}瘟疫",
      "Hit by {v0} Plague"
    ],
    [
      "受感染：{v0}",
      "Infected: {v0}"
    ],
    [
      "天赋：{v0}",
      "Talent: {v0}"
    ],
    [
      "天赋：{v2}",
      "Talent: {v2}"
    ],
    [
      "目标：{v0}",
      "Objective: {v0}"
    ],
    [
      "{v0}瘟疫",
      "{v0} Plague"
    ],
    [
      "收起{v0}",
      "Hide {v0}"
    ],
    [
      "展开{v0}",
      "Show {v0}"
    ],
    [
      "{v0}剧情",
      "{v0} Story"
    ],
    [
      "{v0}增益",
      "{v0} Bonus"
    ],
    [
      "玩家{v0}",
      "Player {v0}"
    ],
    [
      "{v0}请点击高亮的「收起」按钮（或顶栏「收起操作栏」），折叠操作栏体验全屏生态岛视野！",
      "{v0}Click the highlighted \"Hide\" button (or \"Hide Actions\" in the top bar) to collapse the action panel and enjoy a full view of the island!"
    ],
    [
      "残局 {v0}",
      "Endgame {v0}"
    ],
    [
      "第 {v0} 局",
      "Match {v0}"
    ],
    [
      "典型天赋实操 {v0}",
      "Talent Drill {v0}"
    ],
    [
      "环境演化 {v0}",
      "Environment {v0}"
    ],
    [
      "进阶一 {v0}",
      "Advanced 1 ({v0})"
    ],
    [
      "进阶二 {v0}",
      "Advanced 2 ({v0})"
    ],
    [
      "⏪ 已回溯至检查点：{v0}，可重新做出抉择！",
      "⏪ Rewound to checkpoint: {v0}. Make your choice again!"
    ],
    [
      "海纳鱼扑向 {v0}，却被浅泥死死拦住！",
      "Hyneria lunges at {v0}, only to beach itself in the shallow mud!"
    ],
    [
      "✨ 触发竞争释放：{v0} 出局，同阵营 {v1} 血量 +{v2}（→ {v3}）",
      "✨ Competitive Release: {v0} eliminated; ally {v1} +{v2} HP (→ {v3})"
    ],
    [
      "🥷 邓氏鱼从暗流中暴起发动潜行伏击！无视防御重创了你（你 -3 → {v0}，邓氏鱼 +2 → {v1}）！",
      "🥷 Dunkleosteus erupts from the depths with an Ambush! Ignores defense (You -3 → {v0}, Dunkleosteus +2 → {v1})!"
    ],
    [
      "🦈 邓氏鱼直接对你发动了{v0}捕食！",
      "🦈 Dunkleosteus launches {v0}Predation directly at you!"
    ],
    [
      "💥 邓氏鱼的骨质颌板重重咬中了你（你 -{v0} → {v1}，邓氏鱼 +1 → {v2}）！",
      "💥 Dunkleosteus's bony jaw plates clamp down on you (You -{v0} → {v1}, Dunkleosteus +1 → {v2})!"
    ],
    [
      "当前血量：{v0}（基础伤害 1）",
      "Current HP: {v0} (Base damage: 1)"
    ],
    [
      "🛡️ 你发动防御但仍受骨质颌板冲击（你 -{v0} → {v1}，邓氏鱼 +1 → {v2}）。",
      "🛡️ You defended but still took a blow from the bony jaw plates (You -{v0} → {v1}, Dunkleosteus +1 → {v2})."
    ],
    [
      "💥 你发动绝地反击！自身 -2 → {v0}，阻断了邓氏鱼回血！",
      "💥 Desperate Counter! You take -2 HP (→ {v0}) and deny Dunkleosteus its heal!"
    ],
    [
      "💥 你未作规避，承受了邓氏鱼的捕食（你 -1 → {v0}，邓氏鱼 +1 → {v1}）。",
      "💥 You took no action and absorbed Dunkleosteus's strike (You -1 → {v0}, Dunkleosteus +1 → {v1})."
    ],
    [
      "🐣 {v0} 繁殖生效，血量 +2（→ {v1}）",
      "🐣 {v0} Reproduction resolves: +2 HP (→ {v1})"
    ],
    [
      "🏃 {v0} 凭迁徙摆脱寄生，血量 +3（→ {v1}）",
      "🏃 {v0} Migrates free of parasitism: +3 HP (→ {v1})"
    ],
    [
      "☠️ 深海缺氧黑页岩持续吞噬着你的生机（你 -{v0} → {v1}）！",
      "☠️ Deep-sea black-shale anoxia drains your life (You -{v0} → {v1})!"
    ],
    [
      "🌫️ 浅滩缺氧与礁盘枯竭令你流失生命（你 -{v0} → {v1}）。",
      "🌫️ Shallow hypoxia and reef collapse sap your strength (You -{v0} → {v1})."
    ],
    [
      "🧼 {v0} 处于防寄生保护状态，{v1} 本回合未能吸血！",
      "🧼 {v0} is protected against parasites; {v1} fails to feed this round!"
    ],
    [
      "🪱 {v0} 吸取宿主 {v1} 0.5 血（{v2} → {v3}）",
      "🪱 {v0} drains 0.5 HP from host {v1} ({v2} → {v3})"
    ],
    [
      "🐊 海纳鱼试图冲上泥岸捕食 {v0}，却因沉重身躯搁浅在浅泥里，捕食失败！它已经彻底没有食物来源了！",
      "🐊 Hyneria lunges toward the mudflat after {v0}, but beaches itself in the shallow mud! It has no food source left!"
    ],
    [
      "🐊 海纳鱼猛扑吞噬了残血的 {v0}（{v1} -{v2} → {v3}，海纳鱼 +1 → {v4}）！",
      "🐊 Hyneria devours weakened {v0} ({v1} -{v2} → {v3}, Hyneria +1 → {v4})!"
    ],
    [
      "🦈 {v0} 捕食了 {v1}（{v2} -1 → {v3}，{v4} +1 → {v5}）",
      "🦈 {v0} predates {v1} ({v2} -1 → {v3}, {v4} +1 → {v5})"
    ],
    [
      "🧼 你执行了自我清洁，第 {v0} 回合免疫寄生虫捕食。",
      "🧼 Self-Clean active: immune to parasite feeding in Round {v0}."
    ],
    [
      "🥷 你凭【鱼鳔】静默悬停锁定了 {v0}，下回合对其发动捕食将触发潜行伏击！",
      "🥷 Hovering silently with [Swim Bladder], you lock onto {v0} for an Ambush next round!"
    ],
    [
      "🥷 潜行伏击命中 {v0}（目标 -3 → {v1}，你 +2 → {v2}）！",
      "🥷 Ambush hits {v0} (Target -3 → {v1}, You +2 → {v2})!"
    ],
    [
      "🐾 你在湿润泥岸成功捕食了 {v0}（目标 -1 → {v1}，你 +1 → {v2}）！已向 {v3}/2 种陆生节肢动物证明统治力。",
      "🐾 You hunt {v0} on the muddy shore (Target -1 → {v1}, You +1 → {v2})! Dominance proven over {v3}/2 land arthropods."
    ],
    [
      "🐟 你捕食了 {v0}（目标 -1 → {v1}，你 +1 → {v2}）",
      "🐟 You predate {v0} (Target -1 → {v1}, You +1 → {v2})"
    ],
    [
      "🎲 种间竞争平局（{v0} vs {v1}）：你与 {v2} 各 -1 血（你 → {v3}）",
      "🎲 Competition tie ({v0} vs {v1}): You and {v2} each take -1 HP (You → {v3})"
    ],
    [
      "🎲 种间竞争胜出（{v0} vs {v1}）：你 -0.5 → {v2}，{v3} -1.5 → {v4}",
      "🎲 Competition won ({v0} vs {v1}): You -0.5 → {v2}, {v3} -1.5 → {v4}"
    ],
    [
      "🌿 {v0} 摄食 {v1}（{v2} +{v3} → {v4}）",
      "🌿 {v0} grazes on {v1} ({v2} +{v3} → {v4})"
    ],
    [
      "🌿 {v0} 摄食 {v1}（{v2} +{v3} → {v4}，{v5} → {v6}）",
      "🌿 {v0} grazes on {v1} ({v2} +{v3} → {v4}, {v5} → {v6})"
    ],
    [
      "🍽 {v0} 连续 {v1} 回合未成功进食，因饥饿 -1 血（→ {v2}）",
      "🍽 {v0} went {v1} rounds without feeding and loses -1 HP to starvation (→ {v2})"
    ],
    [
      "⚠️ 场上食草动物已全部灭绝！若不及时开辟新食物来源，食肉动物将在第 {v0} 回合初触发连带灭绝！",
      "⚠️ All herbivores are extinct! Without a new food source, carnivores will suffer co-extinction at the start of Round {v0}!"
    ],
    [
      "最终目标：淘汰海纳鱼[{v0}] + 捕食陆生无脊椎[{v1}/2种]（R{v2}）",
      "Final Goal: Eliminate Hyneria [{v0}] + Hunt Land Arthropods [{v1}/2] (R{v2})"
    ],
    [
      "阶段四目标：寻找食物来源（R{v0}）",
      "Stage 4 Goal: Find a New Food Source (R{v0})"
    ],
    [
      "阶段三目标：趁缺氧优势淘汰河口棘鱼（R{v0}）",
      "Stage 3 Goal: Eliminate Estuarine Acanthodian (R{v0})"
    ],
    [
      "阶段三目标：在淡水河口稳住生态位（R{v0}）",
      "Stage 3 Goal: Hold Your Estuary Niche (R{v0})"
    ],
    [
      "阶段二目标：在淡水河口休整回血至 ≥ 5（R{v0}）",
      "Stage 2 Goal: Recover to ≥ 5 HP in Estuary (R{v0})"
    ],
    [
      "目标：在蔚蓝深海中求生（R{v0}）",
      "Goal: Survive in the Deep Blue Ocean (R{v0})"
    ],
    [
      "目标：在近海浅滩中稳住脚跟（R{v0}）",
      "Goal: Hold On in the Coastal Shallows (R{v0})"
    ],
    [
      "阶段一目标：在泥盆纪海洋中站稳脚跟（R{v0}）",
      "Stage 1 Goal: Gain a Foothold in Devonian Seas (R{v0})"
    ],
    [
      "R{v0} 淘汰",
      "R{v0} Eliminated"
    ],
    [
      "{v0}（推荐）",
      "{v0} (Recommended)"
    ],
    [
      "📜 演化日志已记录：第 {v0} 次泥盆纪试错 · 已解锁死法彩蛋 {v1} 项",
      "📜 Evo Ledger: Devonian Attempt #{v0} · {v1} Extinction Notes Unlocked"
    ],
    [
      "不可防御的",
      "undefendable "
    ],
    [
      "你熬到了第 {v0} 回合，却没能及时完成当前阶段的生存目标。调整一下进食、回复与各阶段节奏，再试一次！",
      "You survived to Round {v0}, yet fell short of the current stage objective. Tune your feeding, recovery, and pacing and try again!"
    ],
    [
      "在蔚蓝深海中求生（R{v0}）",
      "Survive in the Deep Blue Ocean (R{v0})"
    ],
    [
      "在近海浅滩中稳住脚跟（R{v0}）",
      "Hold On in the Coastal Shallows (R{v0})"
    ],
    [
      "🎲 {v0} 主动向你发起种间竞争并打平（{v1} vs {v2}）：双方各 -1 血（你 → {v3}）",
      "🎲 {v0} challenges you to Competition and ties ({v1} vs {v2}): both take -1 HP (You → {v3})"
    ],
    [
      "🎲 {v0} 主动向你发起种间竞争并胜出（{v1} vs {v2}）：你 -1.5 → {v3}，{v4} -0.5 → {v5}",
      "🎲 {v0} challenges you to Competition and wins ({v1} vs {v2}): You -1.5 → {v3}, {v4} -0.5 → {v5}"
    ],
    [
      "🎲 {v0} 主动向你发起种间竞争却落败（{v1} vs {v2}）：你 -0.5 → {v3}，{v4} -1.5 → {v5}",
      "🎲 {v0} challenges you to Competition and loses ({v1} vs {v2}): You -0.5 → {v3}, {v4} -1.5 → {v5}"
    ],
    [
      "✖ 拟舍弃 {v0}",
      "✖ To Discard · {v0}"
    ],
    [
      "是否发动释放毒素？（本次承受 2 点伤害，习得针对「{v0}」的毒素；食草动物累计被同一毒素攻击 2 次后该毒素失效，可随时再次产生）",
      "Activate [Release Toxin]? (Take 2 damage now to learn a toxin targeting {v0}; once a herbivore is hit twice by the same toxin, it wears off and can be produced again anytime.)"
    ],
    [
      "虽然你的种群坚持到了第 {v0} 回合，但房角石依然在冰海里虎视眈眈——你没能趁第 4 回合重创邻居、以及第 8 回合大冰期与藻类减产的窗口切断它的食物链。\n\n无颌鱼赢不了正面硬拼：中期主动用种间竞争和似然竞争淘汰正形贝与海百合，后期靠防御逼房角石断粮饥饿，才能让它永不再对你构成威胁！",
      "You made it to Round {v0}, but Cameroceras is still out there. Round 4 weakens your neighbors, and Round 8 cuts their food supply. Use those openings to break its food web.\n\nUse Interspecific and Apparent Competition to remove Orthis and the sea lily. Then Defend against Cameroceras until it starves."
    ],
    [
      "🤝 {v0}同意了你的兼性互利共生邀请！每回合开始双方各 +0.5 血。提示：若后期需要淘汰它以切断房角石粮道，向它发起种间竞争即可先解除共生（免受其退场时的 −2 血连坐）。",
      "🤝 {v0} accepted Facultative Mutualism. You each gain 0.5 HP at the start of each round. If you need to remove it later, use Interspecific Competition to break the pact first and avoid the 2 HP penalty."
    ],
    [
      "当前血量：{v0}。\n是否发动释放毒素？（本次承受 2 点伤害，习得针对「{v1}」的毒素；食草动物累计被同一毒素攻击 2 次后该毒素失效，可随时再次产生）",
      "HP: {v0}.\nRelease Toxin? Take 2 damage now and learn a Toxin against {v1}. It wears off after two hits on the same herbivore and can be learned again."
    ],
    [
      "🥷 你已暗中对 {v0} 发动潜行伏击（仅自己可见），下回合对其捕食将造成 3 点伤害、自身 +2 血，对方无法防御与绝地反击，且无视飞行/贝壳。",
      "🥷 You secretly targeted {v0}. Feed on it next round to deal 3 damage and gain 2 HP. Ambush bypasses Defend, Last Stand, Flight, and Shell."
    ],
    [
      "是否发动释放毒素？（本次承受 2 点伤害，习得针对「{v1}」的毒素；食草动物累计被同一毒素攻击 2 次后该毒素失效，可随时再次产生）",
      "Release Toxin? Take 2 damage now to learn it against {v1}. After two hits on the same herbivore, the toxin wears off and can be learned again."
    ],
    [
      "🎲 太阳女神螺 为争夺微藻区向 你(昆明鱼) 发动种间竞争！对方凭硬壳占优（你 -1.5 → {v0}，太阳女神螺 -0.5）",
      "🎲 Helcionella challenged you for the algae field. Its shell tipped the contest in its favor (you −1.5 HP → {v0}, Helcionella −0.5 HP)."
    ],
    [
      "🥷 {v0}({v1}) 对 {v2}({v3}) 触发潜行伏击！（伤害 3，回血 +2，无视一切防御/闪避/贝壳，仅受心理战反制）",
      "🥷 {v0} ({v1}) ambushed {v2} ({v3}). Prey −3 HP, attacker +2 HP. Ambush bypasses defenses, dodges, and Shell. Psychological Warfare can counter it."
    ],
    [
      "🧪 {v0} 累计被 {v1} 的该毒素攻击 2 次，该毒素已失效（{v2} 可随时再次产生针对它的毒素）。",
      "🧪 {v0} has been hit twice by {v1}'s Toxin. The Toxin wore off. {v2} can produce a new one."
    ],
    [
      "🛡️ {v0} 防御成功阻断捕食！因 {v1}({v2}) 天赋伤害+1，承受 {v3} 点伤害，{v4} 捕食失败。",
      "🛡️ {v0} blocked feeding. {v1} ({v2}) still dealt {v3} HP through its damage talent. {v4} didn't feed."
    ],
    [
      "🎲 太阳女神螺 向 你(昆明鱼) 发起种间竞争！你 -{v0} → {v1}，太阳女神螺 -{v2}",
      "🎲 Helcionella challenged you. You lose {v0} HP → {v1}. Helcionella loses {v2} HP."
    ],
    [
      "🎲 三叶虫 向 你(昆明鱼) 发起种间竞争！双方僵持各 -1 血（你 → {v0}）",
      "🎲 Trilobite challenged you. Tie. You each lose 1 HP (you → {v0})."
    ],
    [
      "💥 你(萨卡班甲鱼) 发动绝地反击对抗 {v0}！你 -2 → {v1}，{v2} 未能回血！",
      "💥 You used Last Stand against {v0}. You −2 HP → {v1}. {v2} didn't heal."
    ],
    [
      "⚠ 你放弃了被动防御！{v0} 迎面重创 你(萨卡班甲鱼)（−3.5 → {v1}）！",
      "⚠ You skipped Defend. {v0} hit you for 3.5 HP → {v1}."
    ],
    [
      "⚠ 奇虾潜行伏击暴起命中 你(昆明鱼)！无硬壳保护，血量 -{v0} → {v1}！",
      "⚠ Anomalocaris ambushed you! Without a shell, you lose {v0} HP → {v1}."
    ],
    [
      "第 {v0}/{v1} 回合（大冰期）：善用【侧线】、防御与绝地反击耗死房角石！",
      "Round {v0}/{v1} · Ice Age. Use Lateral Line, Defend, and Last Stand to starve Cameroceras."
    ],
    [
      "🦠 {v0} 发动寄生特化转为寄生虫，指定 {v1} 为终宿主！生态繁荣永久失效。",
      "🦠 {v0} became a parasite and chose {v1} as definitive host. Ecological Prosperity is disabled."
    ],
    [
      "💨 你对 {v0} 准备的潜行伏击因对方发动心理战而失效（仅自己可见）。",
      "💨 {v0}'s Psychological Warfare canceled your Ambush (private)."
    ],
    [
      "🛡️ {v0}({v1}) 累计受 {v2} 伤害 ≥2，习得免疫防御（下回合起生效）！",
      "🛡️ {v0} ({v1}) took at least 2 damage from {v2}. Immune Defense unlocks next round."
    ],
    [
      "⚡ 五桨翼鲎撤离触发竞争释放，房角石独享浅海猎场（+1 → {v0}）！",
      "⚡ Pentecopterus withdrew. Competitive Release grants Cameroceras 1 HP → {v0}."
    ],
    [
      "💥 {v0} 发动绝地反击对抗 {v1}！（{v2} -2 → {v3}，{v4} 捕食失败未回血）",
      "💥 {v0} used Last Stand against {v1}. {v2} −2 HP → {v3}. {v4} didn't heal."
    ],
    [
      "已选中{v0}：点击高亮物种确认（再次点击该按钮或双击空白处可取消）",
      "{v0} selected. Tap a highlighted species to confirm. Tap again or double-tap empty space to cancel."
    ],
    [
      "{v0} 遭浊流重创，选择繁殖休整（本回合不再捕食，下回合 +2）",
      "{v0} was badly hurt by the turbidity current. It breeds instead of hunting this round (+2 HP next round)."
    ],
    [
      "☠️ {v0} 选择承受 2 伤，习得针对{v1}的毒素（下回合起生效）！",
      "☠️ {v0} took 2 damage and learned a toxin against {v1}. Active next round."
    ],
    [
      "🐚 {v0} 的贝壳无法抵御潜行伏击，已保留用于防御下一次伤害。",
      "🐚 Ambush bypassed {v0}'s Shell, which is still intact."
    ],
    [
      "🛡️ 萨卡班甲鱼 防御大成功！免受伤害且 {v0} 捕食失败。",
      "🛡️ You defended successfully. {v0} missed and you took no damage."
    ],
    [
      "🏃 {v0} 选择迁徙（未来3回合不被新寄生{v1}），本回合结束。",
      "🏃 {v0} migrated and ended their turn. No new parasitism for three rounds{v1}."
    ],
    [
      "{v0}无法响应复杂的结盟信号，拒绝了你的兼性互利共生邀请。",
      "{v0} couldn't interpret your signals and declined Facultative Mutualism."
    ],
    [
      "🪴 {v0}({v1}) 累计受 {v2} 伤害 ≥3，下回合解锁食肉者！",
      "🪴 {v0} ({v1}) took at least 3 damage from {v2}. Carnivory unlocks next round."
    ],
    [
      "🌿 {v0} 习得了针对 {v1} 的天然驱虫剂（下回合起生效）！",
      "🌿 {v0} learned Natural Repellent against {v1}. Active next round."
    ],
    [
      "🌱 {v0}({v1}) 连续2回合结束时血量≥3，解锁根系扩张！",
      "🌱 {v0} ({v1}) stayed at 3 HP or more for two rounds and unlocked Root Expansion."
    ],
    [
      "🐚 {v0}(软体动物) 本回合未受伤，制造了一枚贝壳！",
      "🐚 {v0} (Mollusk) took no damage and grew a Shell."
    ],
    [
      "🌿 竞争释放因同阵营 {v0} 退场，{v1} 血量 +{v2} → {v3}",
      "🌿 Competitive Release: {v0} leaves the faction. {v1} gains {v2} HP → {v3}."
    ],
    [
      "🐣 {v0} 选择繁殖，下回合血量 +2，本回合结束。",
      "🐣 {v0} ended the turn to reproduce. +2 HP next round."
    ],
    [
      "{v0}权衡了浅海资源后，拒绝了你的兼性互利共生邀请。",
      "{v0} weighed its options and declined Facultative Mutualism."
    ],
    [
      "🧠 {v0} 对 {v1} 发动心理战，下回合无法捕食自己！",
      "🧠 {v0} used Psychological Warfare on {v1}, blocking predation next round."
    ],
    [
      "🛡️ {v0} 防御大成功！免受伤害且 {v1} 捕食失败。",
      "🛡️ {v0} defended successfully. {v1} missed."
    ],
    [
      "🪲 {v0} 对 {v1} 发动育幼寄生（第 {v2} 回合结算）。",
      "🪲 {v0} used Brood Parasitism on {v1}. Resolves in Round {v2}."
    ],
    [
      "抢先感知 {v1} 掀起的细微水流压差 瞬间无伤脱身",
      "You sense the wake from {v1} and slip away unharmed."
    ],
    [
      "{v0}冷冷扫了你一眼，拒绝了你的兼性互利共生邀请。",
      "{v0} gave you a cold stare and declined Facultative Mutualism."
    ],
    [
      "🦠 {v0} 的终宿主灭绝，下回合可执行宿主继任。",
      "🦠 {v0}'s definitive host went extinct. Host Succession is available next round."
    ],
    [
      "🛡️ {v0} 触发免疫防御，彻底清除了体内的 {v1}！",
      "🛡️ {v0} cleared {v1} with Immune Defense."
    ],
    [
      "🧼 {v0} 发动自我清洁，下回合免疫寄生虫捕食。",
      "🧼 {v0} used Self-Grooming and is immune to parasite predation next round."
    ],
    [
      "🏃 {v0} 选择迁徙摆脱寄生（下回合+3血）。",
      "🏃 {v0} migrated to escape parasitism (+3 HP next round)."
    ],
    [
      "🦅 {v0}(鸟类) 触发飞行躲避了 {v1} 的捕食！",
      "🦅 {v0} (Bird) used Flight to evade {v1}."
    ],
    [
      "🧠 {v0} 下回合起解锁针对 {v1} 的心理战技能！",
      "🧠 {v0} unlocks Psychological Warfare against {v1} next round."
    ],
    [
      "🎲 {v0} 对 {v1} 发动种间竞争：骰子 {v2} vs {v3}{v4}",
      "🎲 {v0} challenged {v1} to Interspecific Competition. Dice: {v2} vs. {v3}{v4}"
    ],
    [
      "🦠 {v0} 发动寄生特化转为寄生虫，宿主：{v1}！",
      "🦠 {v0} became a parasite and chose {v1} as host."
    ],
    [
      "🛡️ {v0} 防御普通生效，承受 {v1} 点伤害。",
      "🛡️ {v0} defended and took {v1} damage."
    ],
    [
      "第 {v0}/{v1} 回合 K策略繁殖冷却 4 回合{v2}",
      "Round {v0}/{v1} · Four-round reproduction cooldown{v2}"
    ],
    [
      "🐣 {v0} 选择繁殖（下回合 +2 血）。",
      "🐣 {v0} reproduced (+2 HP next round)."
    ],
    [
      "{v0} 热情同意了你的兼性互利共生邀请……",
      "{v0} eagerly agreed to your offer of Facultative Mutualism…"
    ],
    [
      "🛡️ {v0} 防御失误，承受 {v1} 点伤害。",
      "🛡️ {v0}'s defense failed. It took {v1} damage."
    ],
    [
      "💨 {v0} 的育幼寄生因中途受伤而失效。",
      "💨 {v0} took damage, canceling its Brood Parasitism."
    ],
    [
      "你发动似然竞争，{v0} 血量 -1 → {v1}",
      "You trigger Apparent Competition. {v0} loses 1 HP → {v1}."
    ],
    [
      "第 {v0} 回合 萨卡班甲鱼（开局抉择）",
      "Round {v0} · Sacabambaspis's Opening Choice"
    ],
    [
      "第 {v0} 回合 你的回合（萨卡班甲鱼）",
      "Round {v0} · Your Turn"
    ],
    [
      "食肉动物特有 潜行伏击（目标：{v0}）",
      "Carnivore Skill · Ambush ({v0})"
    ],
    [
      "演化支系中断 海底浊流（选项 {v0}）",
      "LINEAGE LOST · TURBIDITY CURRENT (CHOICE {v0})"
    ],
    [
      "演化支系中断 礁盘危机（选项 {v0}）",
      "LINEAGE LOST · REEF CRISIS (CHOICE {v0})"
    ],
    [
      "⏳ 地质年代：{v0}（受惠：{v1} +1血）",
      "⏳ Geological period: {v0} ({v1} +1 HP)"
    ],
    [
      "我的身份：#{v0} {v1}({v2}) 隐藏属性：{v3}",
      "You: #{v0} {v1} ({v2}) · Traits: {v3}"
    ],
    [
      "食草动物特有 心理战（针对：{v0}）",
      "Herbivore Skill · Psychological Warfare ({v0})"
    ],
    [
      "第 {v0} 回合 昆明鱼（开局抉择）",
      "Round {v0} · Myllokunmingia's Opening Choice"
    ],
    [
      "第 {v0} 回合 你的回合（昆明鱼）",
      "Round {v0} · Your Turn"
    ],
    [
      "第 {v0} 回合 {v1}（K策略开局抉择）",
      "Round {v0} · {v1} (K-Strategy Opening)"
    ],
    [
      "{v0}(AI) 邀请 {v1} 建立{v2}互利共生",
      "{v0} (AI) offered {v1} {v2} Mutualism."
    ],
    [
      "🤝 {v0} 与 {v1} 建立了{v2}互利共生！",
      "🤝 {v0} and {v1} formed {v2} Mutualism."
    ],
    [
      "触发毒素对抗 {v0}(捕食者不回血)",
      "Toxin triggered against {v0}. The predator didn't heal."
    ],
    [
      "{v0} 对 {v1} 发动似然竞争(-1血)",
      "{v0} used Apparent Competition on {v1} (−1 HP)."
    ],
    [
      "☣️ 随机瘟疫爆发！目标群体：{v0}",
      "☣️ Plague outbreak: {v0}."
    ],
    [
      "{v0} 的育幼寄生生效（+2/-1）",
      "{v0}'s Brood Parasitism resolved (+2/−1 HP)."
    ],
    [
      "植物特有 毒素抗性（针对：{v0}）",
      "Plant Skill · Toxin Resistance ({v0})"
    ],
    [
      "{v0}拒绝了你的兼性互利共生邀请。",
      "{v0} declined your offer of Facultative Mutualism."
    ],
    [
      "  已解锁礁盘危机错误选项 [{v0}]",
      "· Unlocked reef-crisis ending [{v0}]."
    ],
    [
      "演化目标未达成 第 {v0} 回合末",
      "Objective Missed · End of Round {v0}"
    ],
    [
      "🪲 {v0} 对 {v1} 发动育幼寄生。",
      "🪲 {v0} used Brood Parasitism on {v1}."
    ],
    [
      "{v0} 捕食 {v1} 触发天然驱虫剂反伤",
      "{v1}'s Natural Repellent hurt {v0} as it fed."
    ],
    [
      "💥 {v0} 发动绝地反击对抗 {v1}！",
      "💥 {v0} used Last Stand against {v1}."
    ],
    [
      "轮到 {v0}（{v1} {v2}）— 回合开局抉择",
      "{v0} ({v1} · {v2}) · Opening Choice"
    ],
    [
      "🤝 {v0} 与 {v1} 达成{v2}互利共生！",
      "🤝 {v0} and {v1} formed {v2} Mutualism."
    ],
    [
      "{v0} 血量偏低，选择繁殖休整。",
      "{v0} was low on HP and chose to reproduce."
    ],
    [
      "{v0} 暂停巡猎，选择繁殖休整。",
      "{v0} stopped hunting and chose to reproduce."
    ],
    [
      "这是你的角色 隐藏属性：{v0}",
      "This is you · Hidden Traits: {v0}"
    ],
    [
      "  已解锁浊流奇葩死法 [{v0}]",
      "· Unlocked turbidity-current ending [{v0}]."
    ],
    [
      "第 {v0} 回合 你的回合（{v1}）",
      "Round {v0} · Your Turn ({v1})"
    ],
    [
      "潜行已觉醒 进化特征({v0})",
      "Ambush Unlocked · Traits ({v0})"
    ],
    [
      "  已收录投胎错误选项 [{v0}]",
      "· Unlocked rebirth ending [{v0}]."
    ],
    [
      "{v0} 破壳孵化羊膜卵+3 血",
      "{v0} hatched an Amniotic Egg (+3 HP)."
    ],
    [
      "💀 {v0}({v1} {v2}) 灭绝出局！{v3}",
      "💀 {v0} ({v1} · {v2}) went extinct!{v3}"
    ],
    [
      "🌿 {v0} 触发天然驱虫剂！",
      "🌿 {v0} triggered Natural Repellent."
    ],
    [
      "{v0} 触发免疫防御彻底清除 {v1}",
      "{v0} cleared {v1} with Immune Defense."
    ],
    [
      "正在等待{v0}做出决策...",
      "Waiting for {v0} to decide…"
    ],
    [
      "寄生关系 {v0} 的中间宿主",
      "Parasitism · Intermediate host of {v0}"
    ],
    [
      "进化特征({v0}) 点击查看",
      "Traits ({v0}) · Tap to View"
    ],
    [
      "🧼 {v0} 发动自我清洁。",
      "🧼 {v0} used Self-Grooming."
    ],
    [
      "{v0} 免疫防御彻底清除 {v1}！",
      "{v0} cleared {v1} with Immune Defense."
    ],
    [
      "遭 {v0}({v1}) 潜行伏击捕食",
      "Ambushed by {v0} ({v1})"
    ],
    [
      "第 {v0} 回合 地质年代：{v1}",
      "Round {v0} · Geological Period: {v1}"
    ],
    [
      "第 {v0} 回合 瘟疫爆发：{v1}",
      "Round {v0} · Plague: {v1}"
    ],
    [
      "第 {v0} 回合 地质事件：{v1}",
      "Round {v0} · Geological Event: {v1}"
    ],
    [
      "受到 {v0} 的育幼寄生结算",
      "Took damage from {v0}'s Brood Parasitism."
    ],
    [
      "{v0} 邀请 {v1} 建立{v2}互利共生",
      "{v0} offered {v1} {v2} Mutualism."
    ],
    [
      "兼性互利共生 伙伴：{v0}",
      "Facultative Mutualism · Partner: {v0}"
    ],
    [
      "专性互利共生 伙伴：{v0}",
      "Obligate Mutualism · Partner: {v0}"
    ],
    [
      "寄生关系 {v0} 的终宿主",
      "Parasitism · Definitive host of {v0}"
    ],
    [
      "投胎分支彩蛋 选项 {v0}",
      "Rebirth Ending · Choice {v0}"
    ],
    [
      "{v0} 对 {v1} 发动根系扩张",
      "{v0} targeted {v1} with Root Expansion."
    ],
    [
      "{v0} 对 {v1} 发动育幼寄生",
      "{v0} used Brood Parasitism on {v1}."
    ],
    [
      "{v0} 濒死触发孵化羊膜卵",
      "{v0} is near extinction. Hatch Amniotic Egg?"
    ],
    [
      "🌋 地质事件：{v0}— {v1}",
      "🌋 Geological event: {v0} · {v1}"
    ],
    [
      "对 {v0} 的育幼寄生生效",
      "Brood Parasitism on {v0} resolved."
    ],
    [
      "{v0} 跨海迁徙摆脱寄生",
      "{v0} migrated across the sea to escape parasitism."
    ],
    [
      "{v0} 对 {v1} 发动心理战",
      "{v0} used Psychological Warfare on {v1}."
    ],
    [
      "{v0} 光合作用+1 血",
      "{v0} gained 1 HP through Photosynthesis."
    ],
    [
      "{v0} 捕食 {v1} 触发毒素",
      "{v0} attacked {v1}, triggering Toxin."
    ],
    [
      "{v0} 绝地反击反制 {v1}！",
      "{v0} countered {v1} with Last Stand."
    ],
    [
      "潜行伏击成功捕食 {v0}",
      "Ambushed {v0}"
    ],
    [
      "遭 {v0} 发动似然竞争",
      "Apparent Competition from {v0}"
    ],
    [
      "遭 {v0} 根系扩张吸取",
      "Took damage from {v0}'s Root Expansion."
    ],
    [
      "{v0} 行动中：{v1}（{v2} {v3}）",
      "{v0} turn: {v1} ({v2} · {v3})"
    ],
    [
      "{v0} 根系扩张穿刺 {v1}",
      "{v0}'s roots reached {v1}."
    ],
    [
      "{v0} 展翅飞行闪避！",
      "{v0} escaped with Flight."
    ],
    [
      "{v0} 可发动似然竞争",
      "{v0} can use Apparent Competition."
    ],
    [
      "轮到 {v0}（{v1} {v2}）行动",
      "{v0}'s turn ({v1} · {v2})"
    ],
    [
      "房间 {v0} 昵称：{v1}",
      "Room {v0} · Nickname: {v1}"
    ],
    [
      "获得进化特征 {v1}",
      "Trait Acquired · {v1}"
    ],
    [
      "{v0} 当前进化特征",
      "{v0} · Active Traits"
    ],
    [
      "{v0} 繁殖孕育生命",
      "{v0} reproduced."
    ],
    [
      "{v0} 心理战震慑 {v1}",
      "{v0} intimidated {v1} with Psychological Warfare."
    ],
    [
      "{v0} 发动自我清洁",
      "{v0} used Self-Grooming."
    ],
    [
      "遭 {v0} 根系扩张",
      "Hit by {v0}'s Root Expansion"
    ],
    [
      "触发毒素反伤 {v0}",
      "Toxin hurt {v0}."
    ],
    [
      "{v0} 跨海迁徙",
      "{v0} migrated across the sea."
    ],
    [
      "已取消{v0}",
      "Canceled {v0}"
    ],
    [
      "受{v0}影响",
      "Affected by {v0}"
    ],
    [
      "📜 演化日志已记录：第 {v0} 次泥盆纪试错 已解锁死法彩蛋 {v1} 项",
      "📜 Evo Ledger: Devonian Attempt #{v0} · {v1} Extinction Notes Unlocked"
    ],
    [
      "最终目标：旱地繁殖[{v0}/2] + 淘汰离片椎霸主[{v1}]（R{v2}/{v3}）",
      "Final Goal: Dry-Land Breed [{v0}/2] + Eliminate Giant Temnospondyl [{v1}] (R{v2}/{v3})"
    ],
    [
      "干旱求生：熬过繁殖锁死期并迎战离片椎霸主（R{v0}/{v1}）",
      "Arid Survival: Endure the Breeding Lock & Face the Giant Temnospondyl (R{v0}/{v1})"
    ],
    [
      "煤林护林：保护盟友{v0}({v1}血)并稳步演化（R{v2}/{v3}）",
      "Forest Guardian: Protect {v0} ({v1} HP) & Evolve (R{v2}/{v3})"
    ],
    [
      "紧急目标：寻找陆地植物盟友抵御干燥失水（R{v0}/{v1}）",
      "Urgent Goal: Ally with a Swamp Plant Against Desiccation (R{v0}/{v1})"
    ],
    [
      "📜 演化日志已记录：第 {v0} 次石炭纪试错，已解锁记录 {v1} 项",
      "📜 Evo Ledger: Carboniferous Attempt #{v0} · {v1} Notes Unlocked"
    ],
    [
      "第 {v0} 回合 目标：旱地繁殖({v1}/2) + 淘汰霸主",
      "Round {v0} · Goal: Dry-Land Breed ({v1}/2) + Eliminate Boss"
    ],
    [
      "第 {v0} 回合 霸主已淘汰！请执行「繁殖」完成旱地繁殖（{v1}/2）即可通关！",
      "Round {v0} · Boss Eliminated! Reproduce ({v1}/2) on Dry Land to Win!"
    ],
    [
      "第 {v0} 回合 霸主已淘汰！下个可繁殖回合点击「繁殖」（{v1}/2）即可通关",
      "Round {v0} · Boss Eliminated! Click Reproduce ({v1}/2) on Your Next Available Turn to Win"
    ],
    [
      "💥 专性互利共生伙伴 {v0} {v1}，按规则你随之连带崩溃！",
      "💥 Obligate mutualism partner {v0} {v1}—by nature's rule, you collapse alongside it!"
    ],
    [
      "💔 兼性互利共生伙伴 {v0} {v1}，你承受连带重创 -2 血（→ {v2}）！",
      "💔 Facultative mutualism partner {v0} {v1}—you take a -2 HP shock (→ {v2})!"
    ],
    [
      "⚠️ 场上食草动物已全部清空！若 3 回合内未能恢复，第 {v0} 回合初食肉动物将触发连带淘汰。",
      "⚠️ All herbivores are gone! If none return within 3 rounds, carnivores will suffer cascading collapse at the start of Round {v0}."
    ],
    [
      "你的血量已降至 {v0}（濒死状态）！是否立刻孵化留存的羊膜卵，瞬间回复 +3 血？（全场限发动一次）",
      "Your HP has dropped to {v0} (critical)! Hatch your amniotic egg right now to instantly restore +3 HP? (Once per game)"
    ],
    [
      "🥚 你在濒死关头发动孵化，羊膜卵瞬间回复 +3 血（→ {v0}）！",
      "🥚 On the brink of death, you trigger Hatch—your amniotic egg restores +3 HP (→ {v0})!"
    ],
    [
      "🌿 旱地独立繁殖进度：{v0} / 2",
      "🌿 Independent Land Reproductions: {v0} / 2"
    ],
    [
      "🍂 {v0} 在雨林崩溃中剧烈枯萎，仅剩 {v1} 血，下回合即将崩溃！",
      "🍂 {v0} withers severely in the Rainforest Collapse, down to {v1} HP—collapse imminent next round!"
    ],
    [
      "🪵 {v0} 在石炭纪雨林崩溃中彻底倒伏（已崩溃）！",
      "🪵 {v0} topples completely in the Carboniferous Rainforest Collapse (Collapsed)!"
    ],
    [
      "🏜️ 地质事件：石炭纪雨林崩溃事件，{v0} {v1} 血（→ {v2}）",
      "🏜️ Geological Event: Carboniferous Rainforest Collapse—{v0} {v1} HP (→ {v2})"
    ],
    [
      "泥沙黏壳闷闭体表，持续失水与窒息令你血量 {v0}",
      "A baked mud crust seals your skin—dehydration and suffocation deal {v0} HP"
    ],
    [
      "旱原排汗加速脱水枯竭，血量 {v0}",
      "Sweating in the arid wasteland accelerates dehydration ({v0} HP)"
    ],
    [
      "裸露皮肤疯狂蒸腾，体内囤积的水分迅速漏干，血量 {v0}",
      "Your exposed skin evaporates hoarded water rapidly ({v0} HP)"
    ],
    [
      "☠️ {v0}（你强撑着剩下一口气 → 1.0 血）",
      "☠️ {v0} (clinging to a final breath → 1.0 HP)"
    ],
    [
      "困兽猛扑 -{v0}",
      "Cornered Lunge -{v0}"
    ],
    [
      "🐊 泥塘彻底干涸，大型离片椎两栖霸主发动困兽猛扑重创你（你 → {v0} 血），自身亦力竭 -2 血（→ {v1}）！",
      "🐊 As the mudhole dries up, the Giant Temnospondyl unleashes a Cornered Lunge (you → {v0} HP), exhausting itself for -2 HP (→ {v1})!"
    ],
    [
      "🕷️ {v0} 转换了终宿主，锁定了 {v1}。",
      "🕷️ {v0} switched final hosts and latched onto {v1}."
    ],
    [
      "🧼 {v0} 凭自我清洁防住了 {v1} 的吸血，寄生螨未捕食 -1 血（→ {v2}）。",
      "🧼 {v0} fended off {v1} with Self-Cleaning; the unfed mite loses -1 HP (→ {v2})."
    ],
    [
      "🕷️ {v0} 吸取终宿主 {v1} 0.5 血（{v2} → {v3}）",
      "🕷️ {v0} drains 0.5 HP from final host {v1} ({v2} → {v3})"
    ],
    [
      "🐊 {v0} 退回残存泥塘执行繁殖，下回合初将回复 +2 血！",
      "🐊 {v0} retreats to the remaining mudhole to breed (+2 HP next round)!"
    ],
    [
      "{v0} {v1} 捕食了 {v2}（{v3} -1 → {v4}，{v5} +1 → {v6}）",
      "{v0} {v1} hunted {v2} ({v3} -1 → {v4}, {v5} +1 → {v6})"
    ],
    [
      "第 {v0} 回合 {v1}（开局抉择）",
      "Round {v0} · {v1} (Opening Choice)"
    ],
    [
      "🤝 你与 {v0} 建立了{v1}互利共生！陆地干燥伤害显著降低，{v2} 放弃光合作用。",
      "🤝 You formed a {v1} Mutualism with {v0}! Terrestrial drying drops sharply, and {v2} forgoes photosynthesis."
    ],
    [
      "🥷 你隐入暗影锁定了 {v0}，下回合对其捕食将触发不可防御的潜行伏击（伤害 3，回血 +2）！",
      "🥷 You melt into shadow and lock onto {v0}—next round's hunt triggers an unblockable Stealth Ambush (3 dmg, +2 HP)!"
    ],
    [
      "😖 捕食 {v0} 失败！干涩卡喉与内壁划伤令你反扣 -0.5 血（→ {v1}）。",
      "😖 Hunt on {v0} failed! Dry choking and throat lacerations cost you -0.5 HP (→ {v1})."
    ],
    [
      "🥷 潜行伏击命中 {v0}！造成 3 点伤害（→ {v1}），你回复 +2 血（→ {v2}）！",
      "🥷 Stealth Ambush strikes {v0} for 3 damage (→ {v1}), healing you +2 HP (→ {v2})!"
    ],
    [
      "😮‍💨 捕食成功，但你吞不下去！（{v0} -1 → {v1}，你未获回血）",
      "😮‍💨 Hunt succeeded, but you couldn't swallow it! ({v0} -1 → {v1}, no HP gained)"
    ],
    [
      "🛡️ {v0} 防御挡下致命一击（仍受两栖天赋 -1 → {v1}），你本次捕食未获回血。",
      "🛡️ {v0} defended the main blow (still takes -1 from Amphibian Talent → {v1}); you gain no HP."
    ],
    [
      "🛡️ {v0} 凭厚重背甲成功防御，你的捕食落空！",
      "🛡️ {v0} deflected your hunt with its thick armor!"
    ],
    [
      "🎯 你突破 {v0} 防御造成 -{v1} 血（→ {v2}），自身 +1 血（→ {v3}）。",
      "🎯 You broke through {v0}'s defense for -{v1} HP (→ {v2}) and healed +1 HP (→ {v3})."
    ],
    [
      "🎯 你捕食了 {v0}（{v1} -{v2} → {v3}，你 +1 → {v4}）。",
      "🎯 You hunted {v0} ({v1} -{v2} → {v3}, you +1 → {v4})."
    ],
    [
      "🎲 种间竞争打平（{v0} vs {v1}）：双方各 -1 血（你 → {v2}，{v3} → {v4}）",
      "🎲 Interspecific Competition tied ({v0} vs {v1}): -1 HP each (you → {v2}, {v3} → {v4})"
    ],
    [
      "🎲 种间竞争获胜（{v0} vs {v1}）：你 -0.5 → {v2}，{v3} -1.5 → {v4}！",
      "🎲 Won Interspecific Competition ({v0} vs {v1}): you -0.5 → {v2}, {v3} -1.5 → {v4}!"
    ],
    [
      "{v0} {v1} 血量吃紧，选择繁殖休整（下回合 +2 血）。",
      "{v0} {v1} runs low on HP and rests to breed (+2 HP next round)."
    ],
    [
      "{v0} {v1} 啃食了 {v2}（{v3} -1 → {v4}）",
      "{v0} {v1} grazed on {v2} ({v3} -1 → {v4})"
    ],
    [
      "🤝 互利共生生效：你与 {v0} 各 +0.5 血（{v1} → {v2}）",
      "🤝 Mutualism active: you and {v0} each gain +0.5 HP ({v1} → {v2})"
    ],
    [
      "☀️ 林冠遮荫下仍有轻微干燥失水 -0.5 血（与互利共生 +0.5 抵消，当前 {v0} 血）",
      "☀️ Mild drying under the canopy (-0.5 HP, offset by +0.5 mutualism; current HP: {v0})"
    ],
    [
      "🔥 裸露皮肤在干燥空气中剧烈失水 {v0} 血（→ {v1}）！",
      "🔥 Exposed skin loses {v0} HP in the dry air (→ {v1})!"
    ],
    [
      "🍽️ 你已连续 {v0} 回合未能成功捕食，饥饿 -1 血（→ {v1}）",
      "🍽️ Starving after {v0} rounds without a successful hunt: -1 HP (→ {v1})"
    ],
    [
      "你已通关石炭纪（当前激活路线：{v0}）。你可以直接跳回基部羊膜类分叉点切换合弓纲或蜥形纲路线，两条线的记录与成就都会分别保存；也可以从第 1 回合重新挑战石炭纪。",
      "You have cleared the Carboniferous (Active path: {v0}). Jump straight back to the Basal Amniote fork to switch between Synapsida and Sauropsida—both records and achievements are saved independently—or replay from Round 1."
    ],
    [
      "{v0} 特征结算",
      "{v0} · Trait Summary"
    ],
    [
      "虽然你的种群坚持到了第 {v0} 回合，但房角石依然在冰海里虎视眈眈——你没能趁第 4 回合重创邻居、以及第 8 回合大冰期与藻类减产的窗口切断它的食物链。\n\n无颌鱼赢不了正面硬拼：中期主动用种间竞争和似然竞争淘汰正形贝与海百合，后期靠防御逼房角石断粮饥饿，才是这片冰海里唯一的胜机。",
      "Your lineage held out to Round {v0}, yet Cameroceras still prowls the icy sea—you missed the window to cripple neighbors in Round 4 and sever its food chain during the Round 8 Ice Age and algal decline.\n\nA jawless fish cannot win a head-on brawl: eliminate Orthida and Crinoids mid-game through Interspecific and Apparent Competition, then use Defense late-game to starve Cameroceras out."
    ],
    [
      "🐊 泥塘彻底干涸，大型离片椎类发动困兽猛扑重创你（你 → {v0} 血），自身亦力竭 -2 血（→ {v1}）！",
      "🐊 As the mudhole dries up, the Large Temnospondyl unleashes a Cornered Lunge (you → {v0} HP), exhausting itself for -2 HP (→ {v1})!"
    ],
    [
      "未能打破生殖与干旱枷锁，无壳卵接连干涸、极旱持续消耗你的生机 {v0}",
      "Still bound by drought and aquatic breeding, your shell-less eggs dry out as the wasteland drains {v0} HP"
    ],
    [
      "最终目标：旱地繁殖[{v0}/2] + 击败大型离片椎类[{v1}]（R{v2}/{v3}）",
      "Final Goal: Dry-Land Breed [{v0}/2] + Defeat Large Temnospondyl [{v1}] (R{v2}/{v3})"
    ],
    [
      "干旱求生：熬过繁殖锁死期并迎战大型离片椎类（R{v0}/{v1}）",
      "Arid Survival: Endure the Breeding Lock & Face the Large Temnospondyl (R{v0}/{v1})"
    ],
    [
      "第 {v0} 回合 目标：旱地繁殖({v1}/2) + 击败大型离片椎类",
      "Round {v0} · Goal: Dry-Land Breed ({v1}/2) + Defeat Large Temnospondyl"
    ],
    [
      "第 {v0} 回合 大型离片椎类已淘汰！请执行「繁殖」完成旱地繁殖（{v1}/2）即可通关！",
      "Round {v0} · Large Temnospondyl Defeated! Click 'Reproduce' to finish dry-land breeding ({v1}/2) and win!"
    ],
    [
      "第 {v0} 回合 大型离片椎类已淘汰！下个可繁殖回合点击「繁殖」（{v1}/2）即可通关",
      "Round {v0} · Large Temnospondyl Defeated! Click 'Reproduce' on the next available round ({v1}/2) to win"
    ]
  ]
};
})(typeof window !== "undefined" ? window : globalThis);

;
/* English presentation for legacy copy emitted by the game and campaign. */
(() => {
  "use strict";

  const i18n = window.I18n;
  const catalog = window.EnglishPresentation;
  if (!i18n || !catalog) return;

  const han = /\p{Script=Han}/u;
  const emojiPrefix = /^[\p{Extended_Pictographic}\uFE0F\u200D]+\s*/u;
  const slot = /\{v(\d+)\}/g;
  const space = /\s+/g;
  const normalize = text => text.trim().replace(space, " ");
  const escapeRegExp = text => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const words = new Map(Object.entries(catalog.words));
  const exact = new Map();
  const patterns = new Map();
  const textSources = new WeakMap();
  const attributeSources = new WeakMap();
  const attributes = ["alt", "title", "placeholder", "aria-label", "data-tip-title", "data-tip-desc"];
  const skipped = "script,style,template,textarea,pre,code,[contenteditable],[data-l10n-user],#btn-lang-toggle";
  const termMatcher = new RegExp(
    [...words.keys()].sort((a, b) => b.length - a.length).map(escapeRegExp).join("|"), "gu"
  );

  for (const [source, english] of catalog.exact) {
    exact.set(source, english);
    const normalized = normalize(source);
    if (!exact.has(normalized)) exact.set(normalized, english);
    const bare = source.replace(emojiPrefix, "").trim();
    if (bare !== source && !exact.has(bare)) exact.set(bare, english.replace(emojiPrefix, "").trim());
  }

  function registerPattern(source, english) {
    const fragments = normalize(source).split(slot);
    const anchors = fragments.filter((_, i) => i % 2 === 0)
      .flatMap(value => value.match(/\p{Script=Han}+/gu) || [])
      .sort((a, b) => b.length - a.length);
    if (!anchors.length) return;
    const indices = [];
    const expression = fragments.map((fragment, i) => {
      if (i % 2 === 0) return escapeRegExp(fragment);
      indices.push(Number(fragment));
      return i === fragments.length - 2 && fragments.at(-1) === "" ? "([\\s\\S]*)" : "([\\s\\S]*?)";
    }).join("");
    const anchor = anchors[0];
    const bucket = patterns.get(anchor) || [];
    bucket.push({ regexp: new RegExp("^" + expression + "$", "u"), indices, english });
    patterns.set(anchor, bucket);
  }

  for (const [source, english] of catalog.patterns) {
    registerPattern(source, english);
    const bare = source.replace(emojiPrefix, "").trim();
    if (bare !== source) registerPattern(bare, english.replace(emojiPrefix, "").trim());
  }

  const textCache = new Map();
  function userNames() {
    if (typeof state === "undefined" || !state || state.code === "CAMPAIGN" || state.code === "TUTORIAL") return [];
    return (state.members || []).map(member => member.name).filter(Boolean);
  }

  function translateKnownTerms(text, names) {
    if (!han.test(text)) return text;
    if (names.includes(text.trim())) return text;
    if (exact.has(text) && !/[。！？\n]/.test(text)) return exact.get(text);
    const pieces = names.filter(name => text.includes(name)).sort((a, b) => b.length - a.length);
    const replace = part => part.replace(termMatcher, match => " " + words.get(match) + " ")
      .replace(/[ \t]{2,}/g, " ").replace(/ +([.,;:!?%)\]】])/g, "$1")
      .replace(/([(#\[【]) +/g, "$1")
      .replace(/\b(AI-) +/g, "$1");
    if (!pieces.length) return replace(text).trim();
    const tokens = new RegExp("(" + pieces.map(escapeRegExp).join("|") + ")", "gu");
    return text.split(tokens).map((part, index) => index % 2 ? part : replace(part)).join("").trim();
  }

  function translateLine(source, names, depth = 0) {
    if (!han.test(source)) return source;
    const unnormalized = source.trim();
    if (exact.has(unnormalized)) return exact.get(unnormalized);
    const value = normalize(unnormalized);
    if (exact.has(value)) return exact.get(value);
    if (depth >= 6) return translateKnownTerms(source, names);
    const translatePart = part => names.includes(part.trim())
      ? part
      : translateLine(part, names, depth + 1);

    if (value === "你's Turn") return i18n.t("game.turn_yours");
    const talent = value.match(/^Talent: (.+)$/u);
    if (talent) return "Talent: " + translatePart(talent[1]);

    const logPrefix = value.match(/^\[R\d+\]\s+/u);
    if (logPrefix) return logPrefix[0] + translatePart(value.slice(logPrefix[0].length));

    for (const [anchor, group] of patterns) {
      if (!value.includes(anchor)) continue;
      for (const { regexp, indices, english } of group) {
        const matched = regexp.exec(value);
        if (!matched) continue;
        const values = {};
        indices.forEach((id, index) => {
          const part = matched[index + 1];
          values[id] = part.trim() === value ? translateKnownTerms(part, names) : translatePart(part);
        });
        return english.replace(slot, (_, id) => values[id]);
      }
    }

    const leadingEmoji = value.match(emojiPrefix);
    if (leadingEmoji && leadingEmoji[0].trim()) {
      const stripped = translatePart(value.slice(leadingEmoji[0].length));
      if (stripped !== value.slice(leadingEmoji[0].length)) return leadingEmoji[0] + stripped;
    }

    if (unnormalized.includes("\n")) {
      return unnormalized.split(/(\n+)/).map((line, index) =>
        index % 2 ? line : translatePart(line)).join("");
    }

    const separator = value.includes(" · ") ? /( · )/u : value.includes(" / ") ? /( \/ )/u : /(、)/u;
    const parts = value.split(separator);
    if (parts.length > 1) {
      return parts.map((part, index) =>
        index % 2 ? (part === "、" ? ", " : part) : translatePart(part)).join("");
    }
    return translateKnownTerms(source, names);
  }

  function translate(source, names) {
    if (!han.test(source)) return source;
    const cacheKey = names.length ? null : source;
    if (cacheKey !== null && textCache.has(cacheKey)) return textCache.get(cacheKey);
    const leading = source.match(/^\s*/u)[0];
    const trailing = source.match(/\s*$/u)[0];
    const english = leading + translateLine(source.trim(), names) + trailing;
    if (cacheKey !== null) {
      if (textCache.size >= 2400) textCache.clear();
      textCache.set(cacheKey, english);
    }
    return english;
  }

  function updateText(node, names, english) {
    const element = node.parentElement;
    if (!element || element.closest(skipped)) return;
    const tracked = textSources.get(node);
    const source = tracked && tracked.display === node.data ? tracked.source : node.data;
    if (!han.test(source)) {
      textSources.delete(node);
      return;
    }
    const isNickname = names.includes(source.trim()) &&
      element.matches(".card-nickname, figcaption, #dice-p1-name, #dice-p2-name");
    let display = english && !isNickname ? translate(source, names) : source;
    if (english && element.matches(".species-name, .sc-callout-name")) {
      display = catalog.compact[display.trim()] || display;
    }
    if (display !== node.data) node.data = display;
    if (display !== source) textSources.set(node, { source, display });
    else textSources.delete(node);
  }

  function updateAttributes(element, names, english) {
    if (element.closest(skipped)) return;
    const previous = attributeSources.get(element) || new Map();
    for (const name of attributes) {
      if (!element.hasAttribute(name)) {
        previous.delete(name);
        continue;
      }
      const current = element.getAttribute(name);
      const tracked = previous.get(name);
      const source = tracked && tracked.display === current ? tracked.source : current;
      const display = english ? translate(source, names) : source;
      if (display !== current) element.setAttribute(name, display);
      if (display !== source) previous.set(name, { source, display });
      else previous.delete(name);
    }
    if (previous.size) attributeSources.set(element, previous);
    else attributeSources.delete(element);
  }

  function walk(root, names, english) {
    if (root.nodeType === Node.TEXT_NODE) {
      updateText(root, names, english);
      return;
    }
    if (root.nodeType !== Node.ELEMENT_NODE || root.closest(skipped)) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        return node.nodeType === Node.ELEMENT_NODE && node.matches(skipped)
          ? NodeFilter.FILTER_REJECT
          : NodeFilter.FILTER_ACCEPT;
      }
    });
    updateAttributes(root, names, english);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (node.nodeType === Node.TEXT_NODE) updateText(node, names, english);
      else updateAttributes(node, names, english);
    }
  }

  // Remain outside the game state and save format. Restore Chinese from the
  // original DOM values when the player switches languages during a match.
  function refresh() {
    walk(document.body, userNames(), i18n.isEnglish());
  }

  const observer = new MutationObserver(mutations => {
    const english = i18n.isEnglish();
    const names = userNames();
    const changed = new Set();
    const changedAttributes = new Set();
    for (const change of mutations) {
      if (change.type === "attributes") changedAttributes.add(change.target);
      if (change.type === "characterData") changed.add(change.target);
      for (const added of change.addedNodes) if (added.isConnected) changed.add(added);
    }
    for (const node of changed) if (node.isConnected) walk(node, names, english);
    for (const element of changedAttributes) if (element.isConnected) updateAttributes(element, names, english);
  });

  try {
    if (!localStorage.getItem("jingshengdao_lang_v1")) i18n.setLang("en-US");
  } catch {
    i18n.setLang("en-US");
  }
  i18n.onChange(refresh);
  refresh();
  observer.observe(document.body, {
    subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: attributes
  });
})();
