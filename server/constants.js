"use strict";

const GameIds = require("../public/js/game-ids");

// ============================================================================
// 《生物进化》基础常量、物种天赋、地质年代、地质事件与通用工具函数
// ============================================================================

const PLANTS = ["苔藓", "蕨类植物", "裸子植物", "被子植物"];
const INVERTEBRATES = ["软体动物", "环节动物", "节肢动物"];
const VERTEBRATES = ["两栖类", "爬行类", "鸟类", "哺乳类"];
const ANIMALS = [...INVERTEBRATES, ...VERTEBRATES];

const SPECIES_EMOJI = {
  "苔藓": "🪴", "蕨类植物": "🌿", "裸子植物": "🌲", "被子植物": "🌸",
  "软体动物": "🐚", "环节动物": "🪱", "节肢动物": "🦀",
  "两栖类": "🐸", "爬行类": "🦎", "鸟类": "🦅", "哺乳类": "🐺",
  "寄生虫": "🦠"
};

const SPECIES_TALENT = {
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

const ATTR_PAIRS = [
  ["耐热", "耐寒"],
  ["喜湿", "喜干"],
  ["适应高氧", "适应低氧"],
  ["r策略", "K策略"]
];

const ERAS = ["奥陶纪", "志留纪", "泥盆纪", "石炭纪", "二叠纪", "三叠纪", "侏罗纪", "白垩纪", "寒武纪"];
const ERA_BUFFS = {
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

const EVENTS = [
  "紫色地球事件", "休伦冰河期", "古新世始新世极热事件", "寒武纪生命大爆发",
  "卡尼期洪积事件", "石炭纪雨林崩溃事件", "大氧化事件", "泥盆纪海洋富营养化事件",
  "西伯利亚火山大爆发", "小行星坠落", "白垩纪末大灭绝", "盘古大陆分裂",
  "二叠纪末大灭绝", "埃迪卡拉纪", "志留纪生物多样性事件",
  "早三叠世生物复苏事件", "大奥陶纪生物辐射事件"
];

const EVENT_DESC = {
  "紫色地球事件": "古菌覆盖地球遮挡阳光，所有植物血量 -1",
  "休伦冰河期": "无耐寒 -1；耐热 -1.5；耐寒免疫（裸子植物免疫）",
  "古新世始新世极热事件": "无耐热 -1；耐寒 -1.5；耐热免疫",
  "寒武纪生命大爆发": "所有存活生物血量 +2",
  "卡尼期洪积事件": "不喜湿 -1；喜干 -1.5；喜湿免疫（裸子植物免疫）",
  "石炭纪雨林崩溃事件": "气候干旱化、雨林碎片化：喜干免疫；无喜干/喜湿 -1；喜湿 -1.5",
  "大氧化事件": "不适应高氧 -1；适应低氧 -1.5；高氧免疫",
  "泥盆纪海洋富营养化事件": "不适应低氧 -1；适应高氧 -1.5；低氧免疫",
  "西伯利亚火山大爆发": "所有食肉动物 -1；苔藓血量降至原有的25%(向上取整)",
  "小行星坠落": "所有植物与食草动物血量 -1",
  "白垩纪末大灭绝": "除哺乳类外所有生物血量 -1",
  "盘古大陆分裂": "拆散场上所有兼性/专性互利共生，允许再次结盟",
  "二叠纪末大灭绝": "所有生物血量 -1",
  "埃迪卡拉纪": "所有无脊椎动物血量 +1",
  "志留纪生物多样性事件": "所有植物血量 +1",
  "早三叠世生物复苏事件": "大灭绝后机会主义物种快速填补空缺：r策略 +1.5；K策略不变；无此组属性 +0.5",
  "大奥陶纪生物辐射事件": "稳定生态位深度分化：K策略 +1.5；r策略不变；无此组属性 +0.5"
};

const PLAGUE_GROUPS = ["寄生虫", "植物", "无脊椎动物", "脊椎动物"];

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function sample(arr, k) { return shuffle(arr).slice(0, k); }
function choice(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function sleep(ms) { return new Promise(res => setTimeout(res, ms)); }
function fmtHp(v) { return Number.isInteger(v) ? String(v) : v.toFixed(1); }
function roundHp(v) { return Math.round(v * 100) / 100; }

function getPredationBonusDamage(pred, prey) {
  if (pred.species === "两栖类" && prey.taxonomicGroup === "无脊椎动物") return 1.0;
  if (pred.species === "哺乳类" && prey.taxonomicGroup === "脊椎动物") return 1.0;
  return 0.0;
}

function getPredationBaseDamage(pred, prey) {
  return 1.0 + getPredationBonusDamage(pred, prey);
}

function pickBest(list, scoreFn) {
  let bestItem = null;
  let bestScore = -Infinity;
  for (let i = 0; i < list.length; i++) {
    const item = list[i];
    const score = scoreFn(item);
    if (bestItem === null || score > bestScore) {
      bestItem = item;
      bestScore = score;
    }
  }
  return { item: bestItem, score: bestScore };
}

function isPlant(p) { return GameIds.isPlant(p); }
function isHerb(p) { return GameIds.isHerbivore(p); }
function isCarn(p) { return GameIds.isCarnivore(p); }
function isAnimal(p) { return GameIds.isAnimal(p); }
function isPara(p) { return GameIds.isParasite(p); }

module.exports = {
  GameIds,
  PLANTS,
  INVERTEBRATES,
  VERTEBRATES,
  ANIMALS,
  SPECIES_EMOJI,
  SPECIES_TALENT,
  ATTR_PAIRS,
  ERAS,
  ERA_BUFFS,
  EVENTS,
  EVENT_DESC,
  PLAGUE_GROUPS,
  shuffle,
  sample,
  choice,
  sleep,
  fmtHp,
  roundHp,
  getPredationBonusDamage,
  getPredationBaseDamage,
  pickBest,
  isPlant,
  isHerb,
  isCarn,
  isAnimal,
  isPara
};
