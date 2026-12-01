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
