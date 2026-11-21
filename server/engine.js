"use strict";

// ============================================================================
// 《生物进化》服务器端权威游戏引擎
// 严格保留原版规则 + 独立环境动画 + 互动履历追踪 + 优化AI决策 + >=1.2s节奏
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
  "软体动物": "奥陶纪+1；本回合未受伤则造贝壳抵御下回合一次伤害",
  "环节动物": "志留纪+1；被无脊椎动物捕食50%免伤",
  "节肢动物": "寒武纪+1；免疫所有地质事件伤害",
  "两栖类": "泥盆纪+1；捕食无脊椎动物伤害翻倍",
  "爬行类": "二叠纪+1；濒死(≤2)可孵化羊膜卵+3血(限1次)",
  "鸟类": "侏罗纪+1；被捕食50%飞行免伤",
  "哺乳类": "白垩纪+1；捕食脊椎动物伤害翻倍",
  "寄生虫": "每3回合可宿主转换；终宿主+0.5/-0.5，中间宿主+0.5/-1；全部宿主死则淘汰"
};

const ATTR_PAIRS = [
  ["耐热", "耐寒"],
  ["喜湿", "喜干"],
  ["适应高氧", "适应低氧"],
  ["大型", "小型"]
];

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

const ERA_SOUNDS = {
  "奥陶纪": "era_ordovician",
  "志留纪": "era_silurian",
  "泥盆纪": "era_devonian",
  "石炭纪": "era_carboniferous",
  "二叠纪": "era_permian",
  "三叠纪": "era_triassic",
  "侏罗纪": "era_jurassic",
  "白垩纪": "era_cretaceous",
  "寒武纪": "era_cambrian"
};
const ERAS = Object.keys(ERA_SOUNDS);

const EVENT_SOUNDS = {
  "紫色地球事件": "purple_earth",
  "休伦冰河期": "huronian_glaciation",
  "古新世始新世极热事件": "paleocene_eocene_heat",
  "寒武纪生命大爆发": "cambrian_explosion",
  "卡尼期洪积事件": "carnian_pluvial",
  "大氧化事件": "great_oxidation",
  "泥盆纪海洋富营养化事件": "devonian_eutrophication",
  "西伯利亚火山大爆发": "siberian_traps",
  "小行星坠落": "asteroid_impact",
  "白垩纪末大灭绝": "cretaceous_extinction",
  "盘古大陆分裂": "pangaea_breakup",
  "二叠纪末大灭绝": "permian_extinction",
  "埃迪卡拉纪": "ediacaran",
  "志留纪生物多样性事件": "silurian_diversity"
};
const EVENTS = Object.keys(EVENT_SOUNDS);

const EVENT_DESC = {
  "紫色地球事件": "古菌覆盖地球遮挡阳光，所有植物血量 -1",
  "休伦冰河期": "无耐寒 -1；耐热 -1.5；耐寒免疫（裸子植物免疫）",
  "古新世始新世极热事件": "无耐热 -1；耐寒 -1.5；耐热免疫",
  "寒武纪生命大爆发": "所有存活生物血量 +2",
  "卡尼期洪积事件": "不喜湿 -1；喜干 -1.5；喜湿免疫（裸子植物免疫）",
  "大氧化事件": "不适应高氧 -1；适应低氧 -1.5；高氧免疫",
  "泥盆纪海洋富营养化事件": "不适应低氧 -1；适应高氧 -1.5；低氧免疫",
  "西伯利亚火山大爆发": "所有食肉动物 -1；苔藓血量降至原有的25%(向上取整)",
  "小行星坠落": "所有植物与食草动物血量 -1",
  "白垩纪末大灭绝": "除哺乳类外所有生物血量 -1",
  "盘古大陆分裂": "拆散场上所有兼性/专性互利共生，允许再次结盟",
  "二叠纪末大灭绝": "所有生物血量 -1",
  "埃迪卡拉纪": "所有无脊椎动物血量 +1",
  "志留纪生物多样性事件": "所有植物血量 +1"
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

function isPlant(p) { return p.role === "植物"; }
function isHerb(p) { return p.role === "食草动物"; }
function isCarn(p) { return p.role === "食肉动物"; }
function isAnimal(p) { return p.role === "食草动物" || p.role === "食肉动物"; }
function isPara(p) { return p.role === "寄生虫"; }

class OnlineBioEvolutionGame {
  constructor({ humans, aiSpeed = 1400, testFastMode = false, onUpdate, isTokenOnline }) {
    // 正式对局保证 AI 每步操作至少停留 1200ms；仅自动化单元测试可传入 testFastMode
    this.aiSpeed = testFastMode ? Math.max(40, Number(aiSpeed) || 40) : Math.max(1200, Number(aiSpeed) || 1400);
    this.envPause = testFastMode ? 40 : Math.max(1500, this.aiSpeed);
    this.onUpdate = onUpdate || (() => {});
    this.isTokenOnline = isTokenOnline || (() => true);
    this.destroyed = false;

    this.roundNum = 0;
    this.players = [];
    this.activePid = null;
    this.phase = "starting";

    this.plantProsperityDisabled = false;
    this.parasiticSpecUsed = false;
    this.carnivoreCollapseRound = null;
    this.herbivoreCollapseRound = null;
    this.pendingParasitoids = [];
    this.targetedThisRoundByRole = {}; // 本回合各阵营对各目标的攻击计数（防集火围攻）

    this.currentEra = "";
    this.currentPlague = null;
    this.currentEvent = "";
    this.winType = null;
    this.winnerIds = [];
    this.logs = [];
    this.nextLogId = 1;

    // 玩家两两互动履历（供悬停查看“自己与该角色发生过的所有事件”）
    this.interactions = [];

    // 行动箭头/符号动画事件
    this.lastAction = null;
    this.actionSeq = 1;
    this.soundEvents = [];
    this.soundSeq = 1;

    // 独立环境演出事件（地质年代 / 瘟疫 / 地质事件各自独立展示）
    this.envBanner = null;
    this.envBannerSeq = 1;

    this.pendingPrompt = null;
    this.promptSeq = 1;
    this.currentTurnState = null;

    this._setupPlayers(humans);
  }

  _setupPlayers(humans) {
    const chosenPlants = sample(PLANTS, 3);
    const chosenAnimals = sample(ANIMALS, 5);
    const specs = shuffle([
      ...chosenPlants.map(sp => ({ sp, role: "植物", tg: "植物" })),
      ...chosenAnimals.slice(0, 3).map(sp => ({ sp, role: "食草动物", tg: INVERTEBRATES.includes(sp) ? "无脊椎动物" : "脊椎动物" })),
      ...chosenAnimals.slice(3, 5).map(sp => ({ sp, role: "食肉动物", tg: INVERTEBRATES.includes(sp) ? "无脊椎动物" : "脊椎动物" })),
      { sp: "寄生虫", role: "寄生虫", tg: "寄生虫" }
    ]);

    const aiCount = Math.max(0, 9 - humans.length);
    const seats = shuffle([
      ...humans.map(h => ({ isHuman: true, name: h.name, token: h.token })),
      ...Array.from({ length: aiCount }, (_, i) => ({ isHuman: false, name: `AI-${i + 1}`, token: null }))
    ]);

    this.players = specs.map((spec, pid) => {
      const attrs = new Set();
      if (spec.role === "食草动物" || spec.role === "食肉动物") {
        attrs.add(spec.role === "食肉动物" ? "食肉" : "食草");
        attrs.add(choice(choice(ATTR_PAIRS)));
      } else {
        sample(ATTR_PAIRS, 2).forEach(pair => attrs.add(choice(pair)));
      }
      return {
        pid,
        name: seats[pid].name,
        isHuman: seats[pid].isHuman,
        aiTakeover: false,
        token: seats[pid].token,
        species: spec.sp,
        role: spec.role,
        taxonomicGroup: spec.tg,
        attributes: attrs,
        hp: 4.0,
        alive: true,
        deathRound: null,

        finalHostId: null,
        intermediateHostIds: new Set(),
        bannedHostIds: new Set(),
        lastHostSwitchRound: 0,
        pendingHostSuccessionRound: null,
        isConvertedParasite: false,
        convertedRound: null,

        roundsSinceFed: 0,
        fedThisRound: false,

        lastReproduceRound: -99,
        lastMigrateRound: -99,
        migrateImmuneUntilRound: -1,
        pendingMigrateHealRound: null,
        pendingReproduceRound: null,

        selfCleanImmuneRound: -1,
        damageFromParasite: {},
        learnedImmuneDefense: new Set(),
        learnedRepellentFrom: new Set(),

        desperateCounterCount: 0,
        psychWarUnlockRound: null,
        lastPsychWarRound: -99,
        predatorBlockedUntil: {},

        facultativePartnerId: null,
        obligatePartnerId: null,
        gaveUpPhotosynthesis: false,

        hasShell: false,
        tookDamageThisRound: false,
        amnioticEggUsed: false,

        hpGe3Streak: 0,
        dippedBelow3ThisRound: false,
        rootExpansionUnlocked: false,
        lastRootExpansionRound: -99,

        hpGe4StreakFromR3: 0,
        learnedToxins: new Set(),
        toxinBlockPredator: {},
        damageFromAnimal: {},
        carnivorePlantUnlock: {},
        lastCarnivorePlantRound: -99,
        usedCarnivorePlantThisRound: false,

        competedWith: new Set()
      };
    });
  }

  destroy() {
    this.destroyed = true;
    if (this.pendingPrompt) {
      clearTimeout(this.pendingPrompt.timer);
      const r = this.pendingPrompt.resolve;
      this.pendingPrompt = null;
      r(null);
    }
  }

  isHumanControlled(p) {
    return p.isHuman && !p.aiTakeover;
  }

  setPlayerTakeover(pid, aiTakeover) {
    const p = this.players[pid];
    if (!p || !p.isHuman) return false;
    p.aiTakeover = aiTakeover;
    if (aiTakeover) {
      this.addLog(`🤖 ${p.name} 已切换为 AI 托管。`, "info");
      if (this.pendingPrompt && this.pendingPrompt.pid === pid) {
        const prompt = this.pendingPrompt;
        clearTimeout(prompt.timer);
        this.pendingPrompt = null;
        prompt.resolve(prompt.defaultVal);
      }
    } else {
      this.addLog(`👤 ${p.name} 已重新接管操作。`, "info");
    }
    this.emit();
    return true;
  }

  addLog(text, tone = "normal") {
    this.logs.push({ id: this.nextLogId++, round: this.roundNum, text, tone });
    if (this.logs.length > 400) this.logs.shift();
  }

  recordInteraction(aPid, bPid, summary) {
    if (aPid === null || bPid === null || aPid === bPid) return;
    this.interactions.push({
      round: this.roundNum,
      aPid,
      bPid,
      text: summary
    });
    if (this.interactions.length > 500) this.interactions.shift();
  }

  /**
   * 广播操作视觉事件（前端绘制箭头、护盾、红十字、剑刃等符号动画）
   * symbol: "sword" | "shield" | "cross" | "dice" | "bond" | "parasite" | "toxin" | "clean"
   */
  emitAction(actorPid, targetPid, kind, symbol, label, { animType = null, meta = null, cue = animType } = {}) {
    this.lastAction = {
      id: this.actionSeq++,
      actorPid,
      targetPid,
      kind,
      symbol,
      animType: animType || symbol,
      meta,
      label,
      ts: Date.now()
    };
    if (cue) this.queueSound(cue);
    this.emit();
  }

  queueSound(cue) {
    this.soundEvents.push({ id: this.soundSeq++, cue, ts: Date.now() });
    if (this.soundEvents.length > 24) this.soundEvents.shift();
  }

  /**
   * 广播开局独立环境演出（地质年代 / 随机瘟疫 / 地质事件）
   */
  async showEnvBanner(kind, icon, title, subtitle, affectedText) {
    this.envBanner = {
      id: this.envBannerSeq++,
      round: this.roundNum,
      kind, // "era" | "plague" | "event"
      icon,
      title,
      subtitle,
      affectedText,
      ts: Date.now()
    };
    const sound = kind === "era" ? ERA_SOUNDS[this.currentEra]
      : kind === "event" ? EVENT_SOUNDS[this.currentEvent] : "plague";
    if (sound) this.queueSound(sound);
    this.emit();
    await sleep(this.envPause);
  }

  async pauseAfterAiStep() {
    if (this.destroyed) return;
    await sleep(this.aiSpeed);
  }

  emit() {
    if (!this.destroyed) this.onUpdate();
  }

  isParasitized(p) {
    return this.players.some(o => o.alive && isPara(o) && (o.finalHostId === p.pid || o.intermediateHostIds.has(p.pid)));
  }

  waitPrompt({ pid, kind, icon = "⚡", title, desc, options, defaultVal, timeoutMs = 90000 }) {
    const p = this.players[pid];
    if (this.destroyed || !p || !this.isHumanControlled(p)) {
      return Promise.resolve(defaultVal);
    }
    return new Promise(resolve => {
      const id = this.promptSeq++;
      const expiresAt = Date.now() + timeoutMs;
      const timer = setTimeout(() => {
        if (this.pendingPrompt && this.pendingPrompt.id === id) {
          this.pendingPrompt = null;
          this.addLog(`⏱️ ${p.name} 操作超时，系统自动执行默认选项。`, "warn");
          this.emit();
          resolve(defaultVal);
        }
      }, timeoutMs);

      this.pendingPrompt = {
        id, pid, token: p.token, kind, icon, title, desc, options, defaultVal, expiresAt, timer, resolve
      };
      this.emit();
    });
  }

  submitResponse(token, payload) {
    if (!this.pendingPrompt) return { ok: false, error: "当前没有等待中的操作" };
    if (this.pendingPrompt.token !== token) return { ok: false, error: "当前未轮到你操作" };
    if (payload.promptId !== undefined && payload.promptId !== this.pendingPrompt.id) {
      return { ok: false, error: "操作已过期，请刷新" };
    }

    const prompt = this.pendingPrompt;
    if (prompt.kind === "modal" || prompt.kind === "opening") {
      const allowed = prompt.options.some(o => o.value === payload.value);
      if (!allowed) return { ok: false, error: "非法选项" };
      clearTimeout(prompt.timer);
      this.pendingPrompt = null;
      this.emit();
      prompt.resolve(payload.value);
      return { ok: true };
    }

    if (prompt.kind === "action") {
      const { actionType, targetId } = payload;
      const validActions = this.computeAvailableActions(this.players[prompt.pid], this.currentTurnState);
      const matched = validActions.find(a => a.type === actionType && a.enabled);
      if (!matched) return { ok: false, error: "该操作当前不可用" };
      if (matched.needsTarget && !matched.validTargets.includes(targetId)) {
        return { ok: false, error: "目标不合法" };
      }
      clearTimeout(prompt.timer);
      this.pendingPrompt = null;
      this.emit();
      prompt.resolve({ actionType, targetId });
      return { ok: true };
    }

    return { ok: false, error: "未知交互类型" };
  }

  computeAvailableActions(p, st) {
    const r = this.roundNum;
    const actions = [];

    if (isPara(p)) {
      const validHosts = [];
      if (p.finalHostId !== null) {
        const fh = this.players[p.finalHostId];
        if (fh.alive && fh.pendingMigrateHealRound !== r && fh.selfCleanImmuneRound !== r) validHosts.push(fh.pid);
      }
      for (const hid of p.intermediateHostIds) {
        const ih = this.players[hid];
        if (ih.alive && ih.pendingMigrateHealRound !== r && ih.selfCleanImmuneRound !== r) validHosts.push(ih.pid);
      }
      actions.push({
        type: "parasite_feed", label: "🩸 捕食宿主",
        tip: "捕食终宿主：自身+0.5、终宿主-0.5；捕食中间宿主：自身+0.5、中间宿主-1。每1回合不捕食或失败自身-1血。",
        color: "danger", needsTarget: true, validTargets: validHosts, enabled: !st.didPrey && validHosts.length > 0
      });
    } else if (isCarn(p) || isHerb(p)) {
      const cands = this.players.filter(t => t.alive && t.pid !== p.obligatePartnerId && (
        isCarn(p) ? (isHerb(t) && (t.predatorBlockedUntil[p.pid] || -1) < r) : isPlant(t)
      ));
      const validIds = cands.filter(t => (t.toxinBlockPredator[p.pid] || 0) <= 0).map(t => t.pid);
      actions.push({
        type: "animal_prey", label: "🍖 捕食",
        tip: "食肉捕食食草，食草捕食植物。捕食成功猎物-1、自身+1（两栖对无脊椎/哺乳对脊椎伤害翻倍）。连续2回合不捕食或失败自身-1血。",
        color: "danger", needsTarget: true, validTargets: validIds, enabled: !st.didPrey && validIds.length > 0
      });
    } else if (isPlant(p) && Object.keys(p.carnivorePlantUnlock).length > 0) {
      const canUse = !st.didPrey && (r - p.lastCarnivorePlantRound >= 2);
      const validIds = Object.entries(p.carnivorePlantUnlock)
        .filter(([tid, ur]) => r >= ur && this.players[+tid].alive && +tid !== p.obligatePartnerId)
        .map(([tid]) => +tid);
      actions.push({
        type: "carnivore_plant", label: "🪴 食肉者捕食",
        tip: "对累计造成你≥3点伤害的动物发动捕食（自身+1、目标-1），发动回合不能进行光合作用，冷却1回合。",
        color: "danger", needsTarget: true, validTargets: validIds, enabled: canUse && validIds.length > 0
      });
    }

    if (isPara(p)) {
      const livingInter = [...p.intermediateHostIds].filter(id => this.players[id].alive);
      const canSucc = p.finalHostId === null && p.pendingHostSuccessionRound !== null && r >= p.pendingHostSuccessionRound && livingInter.length > 0;
      if (canSucc) {
        actions.push({
          type: "host_succession", label: "👑 宿主继任",
          tip: "终宿主灭绝后的下一回合，指定一名中间宿主成为新终宿主（占用1次主动操作，且本回合不能宿主转换）。",
          color: "purple", needsTarget: true, validTargets: livingInter, enabled: true
        });
      }
      const convBlock = p.isConvertedParasite && r < (p.convertedRound || 0) + 2;
      const canSwitch = !st.didHostSuccession && !convBlock && (r - p.lastHostSwitchRound >= 3);
      const switchCands = this.players.filter(t =>
        t.alive && t.pid !== p.pid && t.pid !== p.finalHostId &&
        t.migrateImmuneUntilRound < r && !p.bannedHostIds.has(t.pid)
      ).map(t => t.pid);
      actions.push({
        type: "host_switch", label: "🔄 宿主转换",
        tip: "每3回合可更换一次终宿主，原终宿主自动变为中间宿主（占1次主动操作；无法选处于迁徙免疫或免疫清除的目标）。",
        color: "purple", needsTarget: true, validTargets: switchCands, enabled: canSwitch && switchCands.length > 0
      });
    }

    if (!isPara(p)) {
      const compCands = this.players.filter(t => t.alive && t.pid !== p.pid && t.role === p.role && t.pid !== p.obligatePartnerId).map(t => t.pid);
      actions.push({
        type: "compete", label: "🎲 种间竞争",
        tip: "仅限同阵营单方面发动，双方掷骰子比大小：平局各-1；非平局大者-0.5、小者-1.5（被子植物发动时对目标伤害翻倍）。",
        color: "default", needsTarget: true, validTargets: compCands, enabled: !st.didCompete && compCands.length > 0
      });
    }

    if (isAnimal(p)) {
      const paraCands = this.players.filter(t => t.alive && t.pid !== p.pid && isAnimal(t) && t.pid !== p.obligatePartnerId).map(t => t.pid);
      actions.push({
        type: "parasitoid", label: "🪲 拟寄生",
        tip: "动物专属：指定另一动物，若你在下一回合未受任何伤害，2回合后生效（你+2血，目标-1血）。死亡则失效。",
        color: "default", needsTarget: true, validTargets: paraCands, enabled: !st.didParasitoid && paraCands.length > 0
      });
      actions.push({
        type: "self_clean", label: "🧼 自我清洁",
        tip: "所有动物可用：发动后下一回合寄生虫无法捕食自己。",
        color: "default", needsTarget: false, validTargets: [], enabled: !st.didSelfClean
      });
    }

    if (isHerb(p) && p.psychWarUnlockRound !== null && r >= p.psychWarUnlockRound) {
      const canPsychCd = (r - p.lastPsychWarRound >= 2);
      const carns = this.players.filter(t => t.alive && isCarn(t) && t.hp > 2.0).map(t => t.pid);
      actions.push({
        type: "psych_war", label: "🧠 心理战",
        tip: "发动过绝地反击后解锁：指定一名血量>2的食肉动物，使其在下2个回合内不能捕食自己（冷却1回合，食肉血量≤2时不可发动）。",
        color: "default", needsTarget: true, validTargets: carns, enabled: !st.didPsychWar && canPsychCd && carns.length > 0
      });
    }

    if (isPlant(p) && p.rootExpansionUnlocked) {
      const canRoot = !st.didRoot && (r - p.lastRootExpansionRound >= 2);
      const otherPlants = this.players.filter(t => t.alive && isPlant(t) && t.pid !== p.pid && t.pid !== p.obligatePartnerId).map(t => t.pid);
      actions.push({
        type: "root_expansion", label: "🌱 根系扩张",
        tip: "连续2回合血量始终≥3解锁：指定另一植物-1血、自身+1血，发动后冷却1回合。",
        color: "emerald", needsTarget: true, validTargets: otherPlants, enabled: canRoot && otherPlants.length > 0
      });
    }

    if (isPlant(p) && r >= 3 && !this.parasiticSpecUsed && st.actionsLeft === 3 && !this.isParasitized(p) && p.facultativePartnerId === null && p.obligatePartnerId === null) {
      const otherPlants = this.players.filter(t => t.alive && isPlant(t) && t.pid !== p.pid).map(t => t.pid);
      actions.push({
        type: "parasitic_spec", label: "🦠 寄生特化",
        tip: "第3回合起且未做任何主动操作前发动：放弃植物变为寄生虫并指定1名植物为宿主，2回合后可选动物为新宿主。全场限1次，触发后生态繁荣永久失效。",
        color: "purple", needsTarget: true, validTargets: otherPlants, enabled: otherPlants.length > 0
      });
    }

    if (!isPara(p) && p.facultativePartnerId === null && p.obligatePartnerId === null) {
      const symCands = this.players.filter(t =>
        t.alive && t.pid !== p.pid && !isPara(t) &&
        t.facultativePartnerId === null && t.obligatePartnerId === null
      ).map(t => t.pid);
      actions.push({
        type: "symbiosis_facultative", label: "🤝 兼性共生",
        tip: "需对方同意：偶数回合双方各+0.5血；一方死亡另一方-3血；互攻即立刻破裂。植物加入须放弃光合作用与寄生特化。",
        color: "default", needsTarget: true, validTargets: symCands, enabled: symCands.length > 0
      });
      actions.push({
        type: "symbiosis_obligate", label: "🔗 专性共生",
        tip: "需对方同意：偶数回合双方各+1血；不可互攻；一方死亡另一方连带出局；一方满足胜利条件或仅剩双方时共同获胜。植物加入须放弃光合作用与寄生特化。",
        color: "default", needsTarget: true, validTargets: symCands, enabled: symCands.length > 0
      });
    }

    actions.push({
      type: "end_turn", label: "✔ 结束本回合",
      tip: "结束当前玩家回合；拥有光合作用的植物若本回合未发动食肉者捕食，将自动+1血。",
      color: "dark", needsTarget: false, validTargets: [], enabled: true
    });

    return actions;
  }

  getViewForToken(viewerToken) {
    const viewer = this.players.find(p => p.token && p.token === viewerToken) || null;
    const viewerPid = viewer ? viewer.pid : null;
    const gameOver = Boolean(this.winType);

    const sanitizedPlayers = this.players.map(p => {
      const showAttrs = !p.alive || gameOver || (viewerPid !== null && p.pid === viewerPid);
      const visibleDiet = isAnimal(p) ? (isCarn(p) ? "食肉" : "食草") : "";

      // 提取当前查看者与该角色发生过的所有历史互动
      let myInteractions = [];
      if (viewerPid !== null && p.pid !== viewerPid) {
        myInteractions = this.interactions
          .filter(it => (it.aPid === viewerPid && it.bPid === p.pid) || (it.aPid === p.pid && it.bPid === viewerPid))
          .slice(-12);
      }

      return {
        pid: p.pid,
        name: p.name,
        isHuman: p.isHuman,
        aiTakeover: p.aiTakeover,
        online: p.isHuman ? this.isTokenOnline(p.token) : true,
        isSelf: viewerPid !== null && p.pid === viewerPid,
        species: p.species,
        emoji: SPECIES_EMOJI[p.species] || "🧬",
        talent: SPECIES_TALENT[p.species] || "",
        role: p.role,
        taxonomicGroup: p.taxonomicGroup,
        hp: p.hp,
        alive: p.alive,
        deathRound: p.deathRound,
        attributes: showAttrs ? [...p.attributes] : (visibleDiet ? [visibleDiet] : []),
        attrsHidden: !showAttrs,
        hasShell: p.hasShell,
        amnioticEggUsed: p.amnioticEggUsed,
        facultativePartnerId: p.facultativePartnerId,
        obligatePartnerId: p.obligatePartnerId,
        rootExpansionUnlocked: p.rootExpansionUnlocked,
        learnedToxins: [...p.learnedToxins],
        learnedRepellentCount: p.learnedRepellentFrom.size,
        learnedImmuneCount: p.learnedImmuneDefense.size,
        selfCleanImmuneRound: p.selfCleanImmuneRound,
        migrateImmuneUntilRound: p.migrateImmuneUntilRound,
        psychWarUnlockRound: p.psychWarUnlockRound,
        finalHostId: isPara(p) ? p.finalHostId : null,
        intermediateHostIds: isPara(p) ? [...p.intermediateHostIds] : [],
        myInteractions
      };
    });

    let myPrompt = null;
    let waitingForName = null;
    if (this.pendingPrompt) {
      waitingForName = this.players[this.pendingPrompt.pid].name;
      if (viewerToken && this.pendingPrompt.token === viewerToken) {
        myPrompt = {
          id: this.pendingPrompt.id,
          pid: this.pendingPrompt.pid,
          kind: this.pendingPrompt.kind,
          icon: this.pendingPrompt.icon,
          title: this.pendingPrompt.title,
          desc: this.pendingPrompt.desc,
          options: this.pendingPrompt.options,
          expiresAt: this.pendingPrompt.expiresAt,
          actionsLeft: this.currentTurnState ? this.currentTurnState.actionsLeft : null
        };
      }
    }

    const plants = this.players.filter(isPlant);
    const prosperityMinStreak = (!this.plantProsperityDisabled && plants.length === 3)
      ? Math.min(...plants.map(p => p.hpGe4StreakFromR3))
      : 0;

    const soundCutoff = Date.now() - 4200;
    return {
      roundNum: this.roundNum,
      phase: this.phase,
      activePid: this.activePid,
      viewerPid,
      currentEra: this.currentEra,
      currentEraBuffs: this.currentEra ? ERA_BUFFS[this.currentEra] : [],
      currentPlague: this.currentPlague,
      currentEvent: this.currentEvent,
      currentEventDesc: this.currentEvent ? EVENT_DESC[this.currentEvent] : "",
      carnivoreCollapseRound: this.carnivoreCollapseRound,
      herbivoreCollapseRound: this.herbivoreCollapseRound,
      plantProsperityDisabled: this.plantProsperityDisabled,
      prosperityMinStreak,
      winType: this.winType,
      winnerIds: this.winnerIds,
      players: sanitizedPlayers,
      logs: this.logs,
      lastAction: this.lastAction,
      envBanner: this.envBanner,
      soundEvents: this.soundEvents.filter(event => event.ts >= soundCutoff),
      myPrompt,
      waitingForName
    };
  }

  heal(p, amount, reason = "") {
    if (!p.alive || amount <= 0) return 0;
    const old = p.hp;
    p.hp = Math.min(6.0, +(p.hp + amount).toFixed(2));
    const diff = +(p.hp - old).toFixed(2);
    if (diff > 0 && reason) {
      this.addLog(`${p.name}(${p.species}) ${reason}，血量 +${fmtHp(diff)} → ${fmtHp(p.hp)}`, "heal");
    }
    return diff;
  }

  async damage(p, amount, source = null, opts = {}) {
    if (!p.alive || amount <= 0 || this.destroyed) return 0;
    const { isPlague = false, reason = "" } = opts;

    if (p.hasShell) {
      p.hasShell = false;
      this.addLog(`🐚 ${p.name}(软体动物) 触发贝壳抵御了本次伤害！`, "info");
      this.emitAction(p.pid, p.pid, "buff", "shield", `🛡️ ${p.name} 贝壳抵御伤害！`, { cue: "shell" });
      return 0;
    }

    if (isPlague && p.species === "被子植物") amount *= 2.0;

    p.hp = +(p.hp - amount).toFixed(2);
    p.tookDamageThisRound = true;
    if (p.hp < 3.0) p.dippedBelow3ThisRound = true;

    if (reason) {
      this.addLog(`${p.name}(${p.species}) ${reason}，血量 -${fmtHp(amount)} → ${fmtHp(Math.max(0, p.hp))}`, "damage");
    }

    this.pendingParasitoids.forEach(para => {
      if (para.actorId === p.pid && this.roundNum === para.castRound + 1) {
        para.interrupted = true;
      }
    });

    if (isPlant(p) && source && isAnimal(source)) {
      p.damageFromAnimal[source.pid] = (p.damageFromAnimal[source.pid] || 0) + amount;
      if (p.damageFromAnimal[source.pid] >= 3.0 && !(source.pid in p.carnivorePlantUnlock)) {
        p.carnivorePlantUnlock[source.pid] = this.roundNum + 1;
        this.addLog(`🪴 ${p.name}(${p.species}) 累计受 ${source.name} 伤害 ≥3，下回合解锁【食肉者】！`, "skill");
      }
    }

    if (isAnimal(p) && source && isPara(source)) {
      p.damageFromParasite[source.pid] = (p.damageFromParasite[source.pid] || 0) + amount;
      if (p.damageFromParasite[source.pid] >= 2.0 && !p.learnedImmuneDefense.has(source.pid)) {
        p.learnedImmuneDefense.add(source.pid);
        this.addLog(`🛡️ ${p.name}(${p.species}) 累计受 ${source.name} 伤害 ≥2，习得【免疫防御】！`, "skill");
      }
    }

    this.emit();

    if (p.hp <= 0) {
      await this.handleDeath(p, source);
      return amount;
    }

    if (p.species === "爬行类" && !p.amnioticEggUsed && p.hp > 0 && p.hp <= 2.0) {
      let doHatch = true;
      if (this.isHumanControlled(p)) {
        doHatch = await this.waitPrompt({
          pid: p.pid, kind: "modal", icon: "🥚",
          title: `${p.name} 濒死触发【孵化羊膜卵】`,
          desc: `当前血量 ${fmtHp(p.hp)} (≤2)，是否立即孵化羊膜卵回复 +3 血？（整局游戏仅限一次）`,
          options: [
            { label: "暂不孵化", value: false },
            { label: "立即孵化 (+3 血)", value: true, primary: true }
          ],
          defaultVal: true
        });
      }
      if (doHatch && p.alive && !p.amnioticEggUsed) {
        p.amnioticEggUsed = true;
        this.heal(p, 3.0, "孵化羊膜卵");
        this.emitAction(p.pid, p.pid, "heal", "cross", `${p.name} 破壳【孵化羊膜卵】+3 血`, { animType: "hatch_egg" });
      }
    }

    return amount;
  }

  async handleDeath(p, killer = null) {
    if (!p.alive) return;
    p.alive = false;
    p.hp = 0;
    p.deathRound = this.roundNum;
    this.addLog(`💀 ${p.name}(${p.species} · ${p.role}) 灭绝出局！${killer ? `（致死来源：${killer.name}）` : ""}`, "death");
    if (killer) this.recordInteraction(killer.pid, p.pid, `${killer.name} 击杀了 ${p.name}`);

    if (isPlant(p) || p.isConvertedParasite) this.plantProsperityDisabled = true;

    this.pendingParasitoids = this.pendingParasitoids.filter(x => x.actorId !== p.pid);

    if (["植物", "无脊椎动物", "脊椎动物"].includes(p.taxonomicGroup)) {
      let recovered = false;
      for (const o of this.players) {
        if (o.alive && o.taxonomicGroup === p.taxonomicGroup) {
          const bonus = o.competedWith.has(p.pid) ? 2.0 : 1.0;
          if (this.heal(o, bonus, "触发【竞争释放】") > 0) recovered = true;
        }
      }
      if (recovered) this.queueSound("competitive_release");
    }

    if (p.facultativePartnerId !== null) {
      const partner = this.players[p.facultativePartnerId];
      p.facultativePartnerId = null;
      if (partner.alive) {
        partner.facultativePartnerId = null;
        await this.damage(partner, 3.0, null, { reason: `兼性共生伙伴 ${p.name} 死亡` });
      }
    }

    if (p.obligatePartnerId !== null) {
      const partner = this.players[p.obligatePartnerId];
      p.obligatePartnerId = null;
      if (partner.alive) {
        partner.obligatePartnerId = null;
        this.addLog(`🔗 专性共生伙伴 ${partner.name} 因 ${p.name} 死亡连带出局！`, "death");
        await this.handleDeath(partner, null);
      }
    }

    for (const o of [...this.players]) {
      if (!o.alive || !isPara(o)) continue;
      const wasHost = (o.finalHostId === p.pid) || o.intermediateHostIds.has(p.pid);
      o.intermediateHostIds.delete(p.pid);
      if (o.finalHostId === p.pid) {
        o.finalHostId = null;
        const livingInter = [...o.intermediateHostIds].filter(id => this.players[id].alive);
        if (livingInter.length > 0) {
          o.pendingHostSuccessionRound = this.roundNum + 1;
          this.addLog(`🦠 ${o.name} 的终宿主灭绝，下回合可执行【宿主继任】。`, "info");
        }
      }
      if (wasHost) {
        const hasHost = (o.finalHostId !== null && this.players[o.finalHostId].alive) ||
          [...o.intermediateHostIds].some(id => this.players[id].alive);
        if (!hasHost) {
          this.addLog(`🦠 ${o.name} 的全部宿主均已灭绝，立刻淘汰！`, "death");
          await this.handleDeath(o, null);
        }
      }
    }

    this.updateCollapseTimers();
    this.emit();
  }

  updateCollapseTimers() {
    const living = this.players.filter(p => p.alive);
    if (!living.some(isHerb) && this.carnivoreCollapseRound === null) {
      this.carnivoreCollapseRound = this.roundNum + 3;
      this.addLog(`⚠️ 食草动物全部灭绝！食肉动物将在第 ${this.carnivoreCollapseRound} 回合最开始全体出局！`, "warn");
    }
    if (!living.some(isPlant) && this.herbivoreCollapseRound === null) {
      this.herbivoreCollapseRound = this.roundNum + 3;
      this.addLog(`⚠️ 植物全部灭绝！食草动物将在第 ${this.herbivoreCollapseRound} 回合最开始全体出局！`, "warn");
    }
  }

  breakFacultative(a, b) {
    if (a.facultativePartnerId === b.pid) {
      a.facultativePartnerId = null;
      b.facultativePartnerId = null;
      this.addLog(`💔 ${a.name} 对 ${b.name} 发动攻击，兼性互利共生关系破裂！`, "warn");
      this.recordInteraction(a.pid, b.pid, `${a.name} 攻击 ${b.name}，兼性共生破裂`);
    }
  }

  checkVictory() {
    if (this.winType) return true;
    const living = this.players.filter(p => p.alive);
    if (living.length === 0) {
      this.winType = "全灭平局";
      this.winnerIds = [];
      return true;
    }

    const expandObligate = (ids) => {
      const res = new Set(ids);
      for (const id of [...res]) {
        const p = this.players[id];
        if (p.obligatePartnerId !== null && this.players[p.obligatePartnerId].alive) {
          res.add(p.obligatePartnerId);
        }
      }
      return [...res].sort((a, b) => a - b);
    };

    if (living.length === 2 && living[0].obligatePartnerId === living[1].pid) {
      this.winType = "专性互利共生胜利";
      this.winnerIds = [living[0].pid, living[1].pid];
      return true;
    }

    const carns = living.filter(isCarn);
    const nonCarnNonPlant = living.filter(p => !isCarn(p) && !isPlant(p));
    if (carns.length === 1 && nonCarnNonPlant.length === 0) {
      const plants = living.filter(isPlant);
      this.winType = "食肉动物专属胜利";
      this.winnerIds = expandObligate([carns[0].pid, ...plants.map(x => x.pid)]);
      return true;
    }

    const paras = living.filter(isPara);
    if (paras.length === 1 && living.length === 2) {
      const para = paras[0];
      const other = living.find(p => p.pid !== para.pid);
      const livingInter = [...para.intermediateHostIds].filter(id => this.players[id].alive);
      if (other.pid === para.finalHostId && livingInter.length === 0) {
        this.winType = "寄生虫专属胜利";
        this.winnerIds = expandObligate([para.pid]);
        return true;
      }
    }

    if (!this.plantProsperityDisabled) {
      const allPlants = this.players.filter(isPlant);
      if (allPlants.length === 3 && allPlants.every(p => p.alive && p.hpGe4StreakFromR3 >= 3)) {
        this.winType = "植物专属胜利（生态繁荣）";
        this.winnerIds = expandObligate(allPlants.map(p => p.pid));
        return true;
      }
    }

    if (living.length === 1) {
      this.winType = "通用胜利";
      this.winnerIds = [living[0].pid];
      return true;
    }

    return false;
  }

  async executeParasiteFeed(p, target) {
    const r = this.roundNum;
    const isFinal = (p.finalHostId === target.pid);
    const dmg = isFinal ? 0.5 : 1.0;

    this.emitAction(p.pid, target.pid, "attack", "parasite", `🦠 ${p.name} 捕食宿主 ${target.name}`, { cue: "parasite_feed" });

    if (target.species === "被子植物" && Math.random() < 0.25) {
      this.heal(p, 0.5, `捕食 ${target.name}(被子植物触发25%免伤)`);
      this.recordInteraction(p.pid, target.pid, `${p.name} 捕食 ${target.name}（被子植物25%免伤）`);
      p.fedThisRound = true;
      p.roundsSinceFed = 0;
      this.emit();
      return true;
    }

    if (isPlant(target) && target.learnedRepellentFrom.has(p.pid)) {
      this.addLog(`🌿 ${target.name} 触发【天然驱虫剂】！`, "skill");
      this.recordInteraction(p.pid, target.pid, `${p.name} 捕食 ${target.name} 触发【天然驱虫剂】反伤`);
      this.emitAction(target.pid, p.pid, "attack", "toxin", `🌿 ${target.name} 天然驱虫剂反伤 ${p.name}`, { cue: "natural_repellent" });
      await this.damage(target, 0.5, p, { reason: `被 ${p.name} 捕食(驱虫剂减伤)` });
      p.fedThisRound = true;
      p.roundsSinceFed = 0;
      await this.damage(p, 0.5, target, { reason: `中了 ${target.name} 的天然驱虫剂` });
      return true;
    }

    const actual = await this.damage(target, dmg, p, { reason: `被寄生虫 ${p.name} 捕食(${isFinal ? "终宿主" : "中间宿主"})` });
    if (actual <= 0) return false;

    this.recordInteraction(p.pid, target.pid, `${p.name} 捕食 ${target.name}（造成 ${fmtHp(actual)} 伤害）`);
    this.heal(p, 0.5, `成功捕食 ${target.name}`);
    p.fedThisRound = true;
    p.roundsSinceFed = 0;

    if (isPlant(target) && target.alive && !target.learnedRepellentFrom.has(p.pid) && Math.random() < 0.5) {
      target.learnedRepellentFrom.add(p.pid);
      this.addLog(`🌿 ${target.name} 习得了针对 ${p.name} 的【天然驱虫剂】！`, "skill");
      this.recordInteraction(target.pid, p.pid, `${target.name} 习得针对 ${p.name} 的天然驱虫剂`);
    }

    if (isAnimal(target) && target.alive && target.learnedImmuneDefense.has(p.pid) && Math.random() < 0.5) {
      this.addLog(`🛡️ ${target.name} 触发【免疫防御】，彻底清除了体内的 ${p.name}！`, "skill");
      this.recordInteraction(target.pid, p.pid, `${target.name} 触发【免疫防御】彻底清除 ${p.name}`);
      this.emitAction(target.pid, p.pid, "buff", "shield", `${target.name} 【免疫防御】彻底清除 ${p.name}！`, { animType: "immune_clear" });
      p.bannedHostIds.add(target.pid);
      if (p.finalHostId === target.pid) {
        p.finalHostId = null;
        const livingInter = [...p.intermediateHostIds].filter(id => this.players[id].alive);
        if (livingInter.length > 0) p.pendingHostSuccessionRound = r + 1;
      } else {
        p.intermediateHostIds.delete(target.pid);
      }
      const hasHost = (p.finalHostId !== null && this.players[p.finalHostId].alive) ||
        [...p.intermediateHostIds].some(id => this.players[id].alive);
      if (!hasHost) {
        this.addLog(`🦠 ${p.name} 失去全部宿主，立刻淘汰！`, "death");
        await this.handleDeath(p, null);
      }
    }
    this.emit();
    return true;
  }

  async executePredation(pred, prey) {
    const r = this.roundNum;
    this.breakFacultative(pred, prey);
    const cue = isPlant(pred) ? "carnivore_plant" : "predation";
    this.emitAction(pred.pid, prey.pid, "attack", "sword", `⚔️ ${pred.name}(${pred.species}) 捕食 ${prey.name}(${prey.species})`, { cue });

    if (prey.species === "被子植物" && Math.random() < 0.25) {
      this.heal(pred, 1.0, `捕食 ${prey.name}(被子植物触发25%免伤)`);
      this.recordInteraction(pred.pid, prey.pid, `${pred.name} 捕食 ${prey.name}（被子植物25%免伤）`);
      this.emitAction(prey.pid, pred.pid, "buff", "shield", `🛡️ ${prey.name} 触发25%免伤`, { cue: "dodge" });
      return true;
    }

    if (isPlant(prey) && prey.learnedToxins.has(pred.species)) {
      let actual = 0;
      if (Math.random() < 0.5) {
        actual = await this.damage(prey, 0.5, pred, { reason: `触发【毒素】对抗 ${pred.name}(捕食者不回血)` });
      } else {
        actual = await this.damage(prey, 1.0, pred, { reason: `触发【毒素】反伤 ${pred.name}` });
        await this.damage(pred, 0.5, prey, { reason: `中了 ${prey.name} 的毒素` });
      }
      prey.toxinBlockPredator[pred.pid] = 1;
      this.addLog(`☠️ ${pred.name} 下次捕食无法以 ${prey.name} 为目标。`, "info");
      this.recordInteraction(pred.pid, prey.pid, `${pred.name} 捕食 ${prey.name} 触发【毒素】`);
      this.emitAction(prey.pid, pred.pid, "attack", "toxin", `☠️ ${prey.name} 毒素反制 ${pred.name}`, { cue: "toxin" });
      return actual > 0;
    }

    if (prey.species === "鸟类" && Math.random() < 0.5) {
      this.addLog(`🦅 ${prey.name}(鸟类) 触发【飞行】躲避了 ${pred.name} 的捕食！`, "skill");
      this.recordInteraction(pred.pid, prey.pid, `${pred.name} 捕食 ${prey.name}（鸟类飞行闪避）`);
      this.emitAction(prey.pid, pred.pid, "buff", "shield", `${prey.name} 展翅【飞行】闪避！`, { animType: "bird_fly" });
      return false;
    }

    if (prey.species === "环节动物" && pred.taxonomicGroup === "无脊椎动物" && Math.random() < 0.5) {
      this.addLog(`🪱 ${prey.name}(环节动物) 躲避了无脊椎动物 ${pred.name} 的捕食！`, "skill");
      this.recordInteraction(pred.pid, prey.pid, `${pred.name} 捕食 ${prey.name}（环节动物闪避）`);
      this.emitAction(prey.pid, pred.pid, "buff", "shield", `🛡️ ${prey.name} 闪避成功！`, { cue: "dodge" });
      return false;
    }

    let baseDmg = 1.0;
    if (pred.species === "两栖类" && prey.taxonomicGroup === "无脊椎动物") baseDmg *= 2.0;
    else if (pred.species === "哺乳类" && prey.taxonomicGroup === "脊椎动物") baseDmg *= 2.0;

    let dmg = baseDmg;

    // 记录本回合该阵营对该目标的攻击次数（防集火围攻）
    if (!this.targetedThisRoundByRole[pred.role]) this.targetedThisRoundByRole[pred.role] = {};
    this.targetedThisRoundByRole[pred.role][prey.pid] = (this.targetedThisRoundByRole[pred.role][prey.pid] || 0) + 1;

    // 食草动物被动防御/绝地反击（新规则：自身-1.5、食肉-0.5、下1回合禁捕）
    if (isHerb(prey) && isCarn(pred)) {
      let reaction = "defend";
      if (this.isHumanControlled(prey)) {
        reaction = await this.waitPrompt({
          pid: prey.pid, kind: "modal", icon: "⚔️",
          title: `${prey.name} 遭到 ${pred.name}(${pred.species}) 捕食！`,
          desc: `当前血量：${fmtHp(prey.hp)}（基础伤害 ${fmtHp(baseDmg)}）\n请选择你的被动响应（防御与绝地反击不可同时发动）：`,
          options: [
            { label: "🛡️ 防御 (25%免伤/50%-1/25%-2)", value: "defend", primary: true },
            { label: "💥 绝地反击 (自身-1.5,对方-0.5,禁捕1回合)", value: "counter", danger: true },
            { label: "不操作 (承受基础伤害)", value: "none" }
          ],
          defaultVal: "defend"
        });
      } else {
        // AI 长远规划：血量<=1.5 不自杀反击；若能反杀<=0.5血食肉果断反击；未解锁心理战且血>=2.5积极反击解锁；面对2倍克制且血>2.0优先反击
        if (prey.hp <= 1.5) {
          reaction = "defend";
        } else if (pred.hp <= 0.5 && prey.hp > 1.5) {
          reaction = "counter";
        } else if (prey.psychWarUnlockRound === null && prey.hp >= 2.5 && Math.random() < 0.72) {
          reaction = "counter";
        } else if (baseDmg >= 2.0 && prey.hp >= 2.5) {
          reaction = "counter";
        } else {
          reaction = "defend";
        }
      }

      if (reaction === "counter") {
        this.addLog(`💥 ${prey.name} 发动【绝地反击】对抗 ${pred.name}！`, "skill");
        this.recordInteraction(prey.pid, pred.pid, `${prey.name} 绝地反击 ${pred.name}（自身-1.5/对方-0.5，禁捕1回合）`);
        this.emitAction(prey.pid, pred.pid, "attack", "sword", `${prey.name} 【绝地反击】反制 ${pred.name}！`, { animType: "desperate_counter" });
        await this.damage(prey, 1.5, pred, { reason: "绝地反击自损" });
        await this.damage(pred, 0.5, prey, { reason: `遭 ${prey.name} 绝地反击` });
        prey.predatorBlockedUntil[pred.pid] = r + 1;
        prey.desperateCounterCount += 1;
        if (prey.psychWarUnlockRound === null) {
          prey.psychWarUnlockRound = r + 1;
          this.addLog(`🧠 ${prey.name} 下回合起解锁【心理战】技能！`, "skill");
        }
        this.emit();
        return false;
      } else if (reaction === "defend") {
        const roll = Math.random();
        if (roll < 0.25) {
          this.addLog(`🛡️ ${prey.name} 【防御】大成功！免受伤害且 ${pred.name} 捕食失败。`, "skill");
          this.recordInteraction(pred.pid, prey.pid, `${pred.name} 捕食 ${prey.name}（防御大成功免伤）`);
          this.emitAction(prey.pid, pred.pid, "buff", "shield", `🛡️ ${prey.name} 防御大成功！`, { cue: "defense" });
          return false;
        } else if (roll < 0.75) {
          dmg = 1.0 * baseDmg;
          this.addLog(`🛡️ ${prey.name} 【防御】普通生效，承受 ${fmtHp(dmg)} 点伤害。`, "info");
        } else {
          dmg = 2.0 * baseDmg;
          this.addLog(`🛡️ ${prey.name} 【防御】失误，承受 ${fmtHp(dmg)} 点伤害。`, "warn");
        }
        this.queueSound("defense");
      }
    }

    // 植物释放毒素决策（优化 AI：血量 >= 3.5 时积极学毒，<= 2.5 不自杀）
    if (isPlant(prey) && isAnimal(pred) && !prey.learnedToxins.has(pred.species)) {
      let learnToxin = false;
      if (this.isHumanControlled(prey)) {
        learnToxin = await this.waitPrompt({
          pid: prey.pid, kind: "modal", icon: "☠️",
          title: `${prey.name} 遭到 ${pred.name}(${pred.species}) 捕食！`,
          desc: `当前血量：${fmtHp(prey.hp)}。\n是否发动【释放毒素】？（本次承受 2 点伤害，永久习得针对所有「${pred.species}」的毒素）`,
          options: [
            { label: "正常承受伤害", value: false },
            { label: "☠️ 释放毒素 (受2伤习得)", value: true, primary: true }
          ],
          defaultVal: false
        });
      } else {
        const tryingProsperity = !this.plantProsperityDisabled && r >= 2 && prey.hp < 5.5;
        if (prey.hp >= 3.5 && !tryingProsperity && Math.random() < 0.55) learnToxin = true;
      }
      if (learnToxin) {
        prey.learnedToxins.add(pred.species);
        this.addLog(`☠️ ${prey.name} 选择承受 2 伤，习得针对【${pred.species}】的毒素！`, "skill");
        this.recordInteraction(prey.pid, pred.pid, `${prey.name} 承受2伤习得针对 ${pred.species} 的毒素`);
        this.queueSound("toxin");
        const actual = await this.damage(prey, 2.0, pred, { reason: `释放毒素承受 ${pred.name} 捕食` });
        if (actual > 0) {
          this.heal(pred, 1.0, `成功捕食 ${prey.name}`);
          this.emit();
          return true;
        }
        return false;
      }
    }

    const actual = await this.damage(prey, dmg, pred, { reason: `被 ${pred.name}(${pred.species}) 捕食` });
    if (actual <= 0) return false;

    this.recordInteraction(pred.pid, prey.pid, `${pred.name} 捕食 ${prey.name}（造成 ${fmtHp(actual)} 伤害）`);
    this.heal(pred, 1.0, `成功捕食 ${prey.name}`);

    if (prey.alive && ((isPlant(prey) && isHerb(pred)) || (isHerb(prey) && isCarn(pred)))) {
      const eligiblePeers = this.players.filter(t =>
        t.alive && t.role === prey.role && t.pid !== prey.pid &&
        t.pid !== prey.obligatePartnerId && t.hp >= prey.hp
      );
      if (eligiblePeers.length > 0) {
        let chosenPeer = null;
        if (this.isHumanControlled(prey)) {
          const pid = await this.waitPrompt({
            pid: prey.pid, kind: "modal", icon: "🎯",
            title: `${prey.name} 可发动【似然竞争】`,
            desc: `你被成功捕食（当前血量 ${fmtHp(prey.hp)}）。可指定一名血量 ≥ 你的同阵营角色使其血量 -1：`,
            options: [
              ...eligiblePeers.map(t => ({ label: `${t.name}(${t.species} HP:${fmtHp(t.hp)})`, value: t.pid, primary: true })),
              { label: "不发动", value: null }
            ],
            defaultVal: null
          });
          if (pid !== null) chosenPeer = this.players[pid];
        } else {
          // 绝不主动攻击共生伙伴；植物尽量避免内斗（生态繁荣未失效时绝不打队友，失效后也大幅降低倾向）
          const nonPartnerPeers = eligiblePeers.filter(t => t.pid !== prey.facultativePartnerId && t.pid !== prey.obligatePartnerId);
          if (nonPartnerPeers.length > 0) {
            if (isPlant(prey)) {
              if (this.plantProsperityDisabled && Math.random() < 0.2) {
                chosenPeer = nonPartnerPeers.sort((a, b) => b.hp - a.hp)[0];
              }
            } else {
              chosenPeer = nonPartnerPeers.sort((a, b) => b.hp - a.hp)[0];
            }
          }
        }
        if (chosenPeer) {
          this.breakFacultative(prey, chosenPeer);
          this.recordInteraction(prey.pid, chosenPeer.pid, `${prey.name} 对 ${chosenPeer.name} 发动【似然竞争】(-1血)`);
          this.emitAction(prey.pid, chosenPeer.pid, "attack", "sword", `🎯 ${prey.name} 似然竞争 ➔ ${chosenPeer.name}`, { cue: "apparent_competition" });
          await this.damage(chosenPeer, 1.0, prey, { reason: `遭 ${prey.name} 发动【似然竞争】` });
        }
      }
    }

    this.emit();
    return true;
  }

  async executeCompetition(actor, target) {
    this.breakFacultative(actor, target);
    actor.competedWith.add(target.pid);
    target.competedWith.add(actor.pid);

    const r1 = 1 + Math.floor(Math.random() * 6);
    const r2 = 1 + Math.floor(Math.random() * 6);
    const mult = actor.species === "被子植物" ? 2.0 : 1.0;

    this.addLog(`🎲 ${actor.name} 对 ${target.name} 发动【种间竞争】：骰子 ${r1} vs ${r2}${mult > 1 ? "（被子植物伤害翻倍）" : ""}`, "info");
    this.recordInteraction(actor.pid, target.pid, `${actor.name} 与 ${target.name} 种间竞争（${r1} vs ${r2}）`);
    this.emitAction(actor.pid, target.pid, "compete", "dice", `${actor.name} vs ${target.name} 种间竞争 (${r1}:${r2})`, { animType: "competition", meta: { r1, r2 } });

    if (r1 === r2) {
      await this.damage(actor, 1.0, target, { reason: "种间竞争平局" });
      await this.damage(target, 1.0 * mult, actor, { reason: "种间竞争平局" });
    } else if (r1 > r2) {
      await this.damage(actor, 0.5, target, { reason: "种间竞争胜出" });
      await this.damage(target, 1.5 * mult, actor, { reason: "种间竞争落败" });
    } else {
      await this.damage(actor, 1.5, target, { reason: "种间竞争落败" });
      await this.damage(target, 0.5 * mult, actor, { reason: "种间竞争胜出" });
    }
    this.emit();
  }

  // 智能选择初始宿主（避开脆弱的苔藓，优先耐打物种）
  _aiPickInitialHost(para) {
    const hosts = this.players.filter(p => p.pid !== para.pid);
    const score = (h) => {
      let s = 10;
      if (h.species === "节肢动物") s += 6;
      else if (h.species === "裸子植物" || h.species === "蕨类植物") s += 5;
      else if (h.species === "爬行类" || h.species === "软体动物") s += 4;
      else if (h.species === "苔藓") s -= 6;
      return s + Math.random() * 2;
    };
    return hosts.sort((a, b) => score(b) - score(a))[0].pid;
  }

  async start() {
    this.emit();

    const para = this.players.find(isPara);
    const hosts = this.players.filter(p => p.pid !== para.pid);
    if (this.isHumanControlled(para)) {
      const chosenId = await this.waitPrompt({
        pid: para.pid, kind: "modal", icon: "🦠",
        title: `${para.name}（寄生虫）开局指定初始宿主`,
        desc: "请选择你的初始终宿主（任意物种）：",
        options: hosts.map(h => ({ label: `#${h.pid + 1} ${h.name}(${h.species})`, value: h.pid })),
        defaultVal: this._aiPickInitialHost(para)
      });
      para.finalHostId = chosenId;
    } else {
      para.finalHostId = this._aiPickInitialHost(para);
    }
    if (this.destroyed) return;
    const initHost = this.players[para.finalHostId];
    this.addLog(`🦠 寄生虫 ${para.name} 开局指定 ${initHost.name}(${initHost.species}) 为终宿主。`, "info");
    this.recordInteraction(para.pid, initHost.pid, `${para.name} 开局指定 ${initHost.name} 为终宿主`);
    this.emitAction(para.pid, initHost.pid, "special", "parasite", `🦠 ${para.name} 锁定终宿主 ${initHost.name}`, { cue: "host_mark" });
    await this.pauseAfterAiStep();

    while (!this.destroyed && !this.winType && this.roundNum < 60) {
      await this.runRound();
    }

    if (this.destroyed) return;
    if (!this.winType) {
      this.winType = "超时平局(达到60回合)";
      this.winnerIds = this.players.filter(p => p.alive).map(p => p.pid);
    }
    this.phase = "ended";
    this.activePid = null;
    this.envBanner = null;
    this.emit();
  }

  async runRound() {
    this.roundNum += 1;
    const r = this.roundNum;
    this.targetedThisRoundByRole = {};
    this.addLog(`━━━━━━━━ 第 ${r} 回合开始 ━━━━━━━━`, "round");

    for (const p of this.players) {
      if (!p.alive) continue;
      p.fedThisRound = false;
      p.tookDamageThisRound = false;
      p.usedCarnivorePlantThisRound = false;
      p.dippedBelow3ThisRound = (p.hp < 3.0);
    }

    if (this.carnivoreCollapseRound === r) {
      for (const p of this.players.filter(x => x.alive && isCarn(x))) {
        this.addLog(`💥 生态崩溃：食肉动物 ${p.name} 灭绝！`, "death");
        await this.handleDeath(p);
      }
    }
    if (this.herbivoreCollapseRound === r) {
      for (const p of this.players.filter(x => x.alive && isHerb(x))) {
        this.addLog(`💥 生态崩溃：食草动物 ${p.name} 灭绝！`, "death");
        await this.handleDeath(p);
      }
    }
    if (this.checkVictory()) return;

    // 1. 独立展示【地质年代】动画
    this.currentEra = choice(ERAS);
    const eraBuffs = ERA_BUFFS[this.currentEra];
    this.addLog(`⏳ 地质年代：【${this.currentEra}】（受惠：${eraBuffs.join("、")} +1血）`, "env");
    const eraBeneficiaries = [];
    for (const p of this.players) {
      if (p.alive && eraBuffs.includes(p.species)) {
        this.heal(p, 1.0, `${this.currentEra}增益`);
        eraBeneficiaries.push(`${p.name}(${p.species})`);
      }
    }
    await this.showEnvBanner(
      "era", "⏳",
      `第 ${r} 回合 · 地质年代：${this.currentEra}`,
      `受惠物种（血量 +1）：${eraBuffs.join("、")}`,
      eraBeneficiaries.length ? `本回合增益：${eraBeneficiaries.join("、")}` : "场上暂无该年代受惠物种"
    );
    if (this.destroyed) return;

    // 2. 独立展示【随机瘟疫】动画（每 3 回合）
    this.currentPlague = null;
    if (r % 3 === 0) {
      this.currentPlague = choice(PLAGUE_GROUPS);
      this.addLog(`☣️ 随机瘟疫爆发！目标群体：【${this.currentPlague}】`, "warn");
      const plaguedNames = [];
      for (const p of [...this.players]) {
        if (p.alive && p.taxonomicGroup === this.currentPlague) {
          if (p.species === "蕨类植物") {
            this.addLog(`🌿 ${p.name}(蕨类植物) 免疫植物瘟疫。`, "info");
            continue;
          }
          plaguedNames.push(`${p.name}(${p.species})`);
          await this.damage(p, 1.0, null, { isPlague: true, reason: `遭遇${this.currentPlague}瘟疫` });
        }
      }
      await this.showEnvBanner(
        "plague", "☣️",
        `第 ${r} 回合 · 瘟疫爆发：${this.currentPlague}`,
        `受感染目标血量 -1（被子植物双倍，蕨类植物免疫）`,
        plaguedNames.length ? `受感染：${plaguedNames.join("、")}` : "无存活受感染目标"
      );
      if (this.destroyed || this.checkVictory()) return;
    }

    // 3. 独立展示【地质事件】动画
    this.currentEvent = choice(EVENTS);
    this.addLog(`🌋 地质事件：【${this.currentEvent}】— ${EVENT_DESC[this.currentEvent]}`, "env");
    await this.resolveGeologicalEvent(this.currentEvent);
    await this.showEnvBanner(
      "event", "🌋",
      `第 ${r} 回合 · 地质事件：${this.currentEvent}`,
      EVENT_DESC[this.currentEvent],
      "环境结算完成，即将进入玩家行动阶段"
    );
    if (this.destroyed || this.checkVictory()) return;

    // 清除环境演出卡片，进入持续事件结算
    this.envBanner = null;

    const remPara = [];
    for (const para of this.pendingParasitoids) {
      if (para.triggerRound === r) {
        const actor = this.players[para.actorId];
        const target = this.players[para.targetId];
        if (actor.alive && !para.interrupted) {
          this.queueSound("parasitoid");
          this.heal(actor, 2.0, `对 ${target.name} 的【拟寄生】生效`);
          this.recordInteraction(actor.pid, target.pid, `${actor.name} 的【拟寄生】生效（+2/-1）`);
          if (target.alive) await this.damage(target, 1.0, actor, { reason: `受到 ${actor.name} 的【拟寄生】结算` });
        } else if (actor.alive && para.interrupted) {
          this.addLog(`💨 ${actor.name} 的【拟寄生】因中途受伤而失效。`, "info");
        }
      } else {
        remPara.push(para);
      }
    }
    this.pendingParasitoids = remPara;

    for (const p of [...this.players]) {
      if (!p.alive) continue;
      if (p.pendingReproduceRound === r) {
        if (this.heal(p, 2.0, "【繁殖】生效") > 0) this.queueSound("reproduce");
        p.pendingReproduceRound = null;
      }
      if (p.pendingMigrateHealRound === r) {
        if (this.heal(p, 3.0, "【迁徙】摆脱寄生回血") > 0) this.queueSound("recovery");
        p.pendingMigrateHealRound = null;
      }
    }

    if (r % 2 === 0) {
      const visited = new Set();
      for (const p of this.players) {
        if (!p.alive || visited.has(p.pid)) continue;
        if (p.facultativePartnerId !== null) {
          const partner = this.players[p.facultativePartnerId];
          if (partner.alive) {
            const recovered = this.heal(p, 0.5, "兼性共生偶数回合");
            const partnerRecovery = this.heal(partner, 0.5, "兼性共生偶数回合");
            if (recovered > 0 || partnerRecovery > 0) this.queueSound("symbiosis_facultative");
            visited.add(p.pid); visited.add(partner.pid);
          }
        } else if (p.obligatePartnerId !== null) {
          const partner = this.players[p.obligatePartnerId];
          if (partner.alive) {
            const recovered = this.heal(p, 1.0, "专性共生偶数回合");
            const partnerRecovery = this.heal(partner, 1.0, "专性共生偶数回合");
            if (recovered > 0 || partnerRecovery > 0) this.queueSound("symbiosis_obligate");
            visited.add(p.pid); visited.add(partner.pid);
          }
        }
      }
    }

    const livingPlants = this.players.filter(p => p.alive && isPlant(p));
    if (livingPlants.length > 1) {
      for (const p of livingPlants) {
        if (p.species === "苔藓") await this.damage(p, 0.5, null, { reason: "苔藓竞争劣势" });
      }
    }

    this.emit();
    if (this.checkVictory()) return;

    const orderGroups = [
      this.players.filter(p => p.alive && isPara(p)),
      this.players.filter(p => p.alive && isCarn(p)),
      this.players.filter(p => p.alive && isHerb(p)),
      this.players.filter(p => p.alive && isPlant(p))
    ];

    for (const group of orderGroups) {
      for (const p of group) {
        if (this.destroyed) return;
        if (!p.alive) continue;
        this.activePid = p.pid;
        if (this.isHumanControlled(p)) {
          await this.runHumanTurn(p);
        } else {
          this.phase = "ai";
          this.emit();
          await sleep(Math.round(this.aiSpeed * 0.45));
          if (this.destroyed) return;
          await this.runAiTurn(p);
        }
        if (this.checkVictory()) return;
      }
    }
    this.activePid = null;

    for (const p of [...this.players]) {
      if (!p.alive) continue;
      if (!p.fedThisRound) {
        p.roundsSinceFed += 1;
        if (isPara(p) && p.roundsSinceFed >= 1) {
          await this.damage(p, 1.0, null, { reason: "本回合未成功捕食(饥饿)" });
        } else if ((isCarn(p) || isHerb(p)) && p.roundsSinceFed >= 2) {
          await this.damage(p, 1.0, null, { reason: "连续2回合未成功捕食(饥饿)" });
        }
      }
      if (!p.alive) continue;

      if (p.species === "软体动物" && !p.tookDamageThisRound) {
        p.hasShell = true;
        this.addLog(`🐚 ${p.name}(软体动物) 本回合未受伤，制造了一枚【贝壳】！`, "skill");
      }

      if (isPlant(p)) {
        if (p.hp >= 3.0 && !p.dippedBelow3ThisRound) {
          p.hpGe3Streak += 1;
          if (p.hpGe3Streak >= 2 && !p.rootExpansionUnlocked) {
            p.rootExpansionUnlocked = true;
            this.addLog(`🌱 ${p.name}(${p.species}) 连续2回合血量始终≥3，解锁【根系扩张】！`, "skill");
          }
        } else {
          p.hpGe3Streak = 0;
        }
        p.hpGe4StreakFromR3 = p.hp >= 3.0 ? p.hpGe4StreakFromR3 + 1 : 0;
      }
    }

    this.updateCollapseTimers();
    this.checkVictory();
    this.emit();
  }

  async resolveGeologicalEvent(ev) {
    if (ev === "盘古大陆分裂") {
      this.players.forEach(p => { p.facultativePartnerId = null; p.obligatePartnerId = null; });
      return;
    }
    for (const p of [...this.players]) {
      if (!p.alive) continue;
      if (ev === "寒武纪生命大爆发") { this.heal(p, 2.0, "寒武纪大爆发"); continue; }
      if (ev === "埃迪卡拉纪") { if (p.taxonomicGroup === "无脊椎动物") this.heal(p, 1.0, "埃迪卡拉纪"); continue; }
      if (ev === "志留纪生物多样性事件") { if (isPlant(p)) this.heal(p, 1.0, "志留纪多样性事件"); continue; }

      if (p.species === "节肢动物") continue;
      if (p.species === "苔藓" && ev !== "西伯利亚火山大爆发") continue;

      let dmg = 0;
      if (ev === "紫色地球事件" && isPlant(p)) dmg = 1.0;
      else if (ev === "休伦冰河期") {
        if (p.species === "裸子植物" || p.attributes.has("耐寒")) dmg = 0;
        else dmg = p.attributes.has("耐热") ? 1.5 : 1.0;
      } else if (ev === "古新世始新世极热事件") {
        if (p.attributes.has("耐热")) dmg = 0;
        else dmg = p.attributes.has("耐寒") ? 1.5 : 1.0;
      } else if (ev === "卡尼期洪积事件") {
        if (p.species === "裸子植物" || p.attributes.has("喜湿")) dmg = 0;
        else dmg = p.attributes.has("喜干") ? 1.5 : 1.0;
      } else if (ev === "大氧化事件") {
        if (p.attributes.has("适应高氧")) dmg = 0;
        else dmg = p.attributes.has("适应低氧") ? 1.5 : 1.0;
      } else if (ev === "泥盆纪海洋富营养化事件") {
        if (p.attributes.has("适应低氧")) dmg = 0;
        else dmg = p.attributes.has("适应高氧") ? 1.5 : 1.0;
      } else if (ev === "西伯利亚火山大爆发") {
        if (p.species === "苔藓") {
          const newHp = Math.ceil(p.hp * 0.25);
          dmg = Math.max(0, +(p.hp - newHp).toFixed(2));
        } else if (isCarn(p)) dmg = 1.0;
      } else if (ev === "小行星坠落" && (isPlant(p) || isHerb(p))) dmg = 1.0;
      else if (ev === "白垩纪末大灭绝" && p.species !== "哺乳类") dmg = 1.0;
      else if (ev === "二叠纪末大灭绝") dmg = 1.0;

      if (dmg > 0) await this.damage(p, dmg, null, { reason: `受【${ev}】影响` });
    }
  }

  async runHumanTurn(p) {
    const r = this.roundNum;
    const canRep = !isPlant(p) && (r - p.lastReproduceRound >= 2);
    const canMig = !isPara(p) && (r - p.lastMigrateRound >= 2);

    if (canRep || canMig) {
      this.phase = "opening";
      const opts = [];
      if (canRep) opts.push({
        label: "🐣 繁殖 (下回合+2血)", value: "reproduce", color: "emerald",
        tip: "放弃本回合其他操作（防御除外），直接结束回合；下回合开始时血量+2（冷却2回合）。"
      });
      if (canMig) opts.push({
        label: `🏃 迁徙 (3回合防新寄生${this.isParasitized(p) ? "+3血" : ""})`, value: "migrate", color: "sky",
        tip: "放弃本回合其他操作（防御除外），直接结束回合；未来3回合不能被指定为寄生虫新目标，若已被寄生则下回合免疫寄生虫捕食且血量+3（冷却2回合）。"
      });
      opts.push({
        label: "▶ 跳过，进入常规主动操作 (最多3次)", value: "skip", color: "dark",
        tip: "不执行繁殖或迁徙，进入本回合最多3次主动操作阶段。"
      });

      const choiceVal = await this.waitPrompt({
        pid: p.pid, kind: "opening",
        title: `轮到 ${p.name}（${p.species} · ${p.role}）— 回合开局抉择`,
        desc: "选择繁殖/迁徙将直接结束本回合，或跳过进入常规操作。",
        options: opts, defaultVal: "skip"
      });
      if (this.destroyed) return;
      if (choiceVal === "reproduce") {
        p.lastReproduceRound = r;
        p.pendingReproduceRound = r + 1;
        this.addLog(`🐣 ${p.name} 选择【繁殖】，下回合血量 +2，本回合结束。`, "info");
        this.emitAction(p.pid, p.pid, "heal", "cross", `${p.name} 【繁殖】孕育生命`, { animType: "reproduce" });
        return;
      } else if (choiceVal === "migrate") {
        p.lastMigrateRound = r;
        p.migrateImmuneUntilRound = r + 3;
        const paraed = this.isParasitized(p);
        if (paraed) p.pendingMigrateHealRound = r + 1;
        this.addLog(`🏃 ${p.name} 选择【迁徙】（未来3回合不被新寄生${paraed ? "，下回合免寄生捕食且+3血" : ""}），本回合结束。`, "info");
        this.emitAction(p.pid, p.pid, "buff", "shield", `${p.name} 跨海【迁徙】`, { animType: "migrate" });
        return;
      }
    }

    this.phase = "action";
    const st = {
      actionsLeft: 3, didPrey: false, didCompete: false, didParasitoid: false,
      didRoot: false, didPsychWar: false, didSelfClean: false, didHostSuccession: false
    };
    this.currentTurnState = st;

    while (st.actionsLeft > 0 && p.alive && !this.checkVictory() && !this.destroyed && this.isHumanControlled(p)) {
      const avail = this.computeAvailableActions(p, st);
      const act = await this.waitPrompt({
        pid: p.pid, kind: "action",
        title: `轮到 ${p.name}（${p.species} · ${p.role}）行动`,
        desc: `剩余主动操作：${st.actionsLeft}/3`,
        options: avail, defaultVal: { actionType: "end_turn" }
      });
      if (this.destroyed || !act || act.actionType === "end_turn") break;

      const target = (act.targetId !== undefined && act.targetId !== null) ? this.players[act.targetId] : null;
      await this._applyHumanAction(p, st, act.actionType, target);
    }

    this.currentTurnState = null;

    if (!this.isHumanControlled(p) && p.alive && !this.checkVictory() && !this.destroyed) {
      await this.runAiTurn(p);
      return;
    }

    if (p.alive && isPlant(p) && !p.gaveUpPhotosynthesis && !p.usedCarnivorePlantThisRound) {
      this.heal(p, 1.0, "自动发动【光合作用】");
      this.emitAction(p.pid, p.pid, "heal", "cross", `${p.name} 【光合作用】+1 血`, { animType: "photosynthesis" });
    }
    this.emit();
  }

  async _applyHumanAction(p, st, type, target) {
    const r = this.roundNum;
    if (type === "parasite_feed") {
      st.didPrey = true; st.actionsLeft--;
      await this.executeParasiteFeed(p, target);
    } else if (type === "animal_prey") {
      const cands = this.players.filter(t => t.alive && t.pid !== p.obligatePartnerId && (
        isCarn(p) ? (isHerb(t) && (t.predatorBlockedUntil[p.pid] || -1) < r) : isPlant(t)
      ));
      cands.forEach(t => { if ((t.toxinBlockPredator[p.pid] || 0) > 0) t.toxinBlockPredator[p.pid] -= 1; });
      st.didPrey = true; st.actionsLeft--;
      const ok = await this.executePredation(p, target);
      if (ok) { p.fedThisRound = true; p.roundsSinceFed = 0; }
    } else if (type === "carnivore_plant") {
      st.didPrey = true; st.actionsLeft--;
      p.usedCarnivorePlantThisRound = true;
      p.lastCarnivorePlantRound = r;
      await this.executePredation(p, target);
    } else if (type === "host_succession") {
      p.intermediateHostIds.delete(target.pid);
      p.finalHostId = target.pid;
      p.pendingHostSuccessionRound = null;
      st.didHostSuccession = true; st.actionsLeft--;
      this.addLog(`👑 ${p.name} 指定 ${target.name} 继任为新终宿主。`, "skill");
      this.recordInteraction(p.pid, target.pid, `${p.name} 指定 ${target.name} 继任终宿主`);
      this.emitAction(p.pid, target.pid, "special", "parasite", `👑 ${p.name} 宿主继任 ➔ ${target.name}`, { cue: "host_succession" });
    } else if (type === "host_switch") {
      if (p.finalHostId !== null && this.players[p.finalHostId].alive) p.intermediateHostIds.add(p.finalHostId);
      p.intermediateHostIds.delete(target.pid);
      p.finalHostId = target.pid;
      p.lastHostSwitchRound = r;
      p.pendingHostSuccessionRound = null;
      st.actionsLeft--;
      this.addLog(`🔄 ${p.name} 将终宿主转换为 ${target.name}(${target.species})。`, "skill");
      this.recordInteraction(p.pid, target.pid, `${p.name} 将终宿主转换为 ${target.name}`);
      this.emitAction(p.pid, target.pid, "special", "parasite", `🔄 ${p.name} 宿主转换 ➔ ${target.name}`, { cue: "host_switch" });
    } else if (type === "compete") {
      st.didCompete = true; st.actionsLeft--;
      await this.executeCompetition(p, target);
    } else if (type === "parasitoid") {
      this.breakFacultative(p, target);
      this.pendingParasitoids.push({ actorId: p.pid, targetId: target.pid, castRound: r, triggerRound: r + 2, interrupted: false });
      st.didParasitoid = true; st.actionsLeft--;
      this.addLog(`🪲 ${p.name} 对 ${target.name} 发动【拟寄生】（第 ${r + 2} 回合结算）。`, "info");
      this.recordInteraction(p.pid, target.pid, `${p.name} 对 ${target.name} 发动【拟寄生】`);
      this.emitAction(p.pid, target.pid, "special", "parasite", `🪲 ${p.name} 拟寄生 ➔ ${target.name}`, { cue: "parasitoid" });
    } else if (type === "self_clean") {
      p.selfCleanImmuneRound = r + 1;
      st.didSelfClean = true; st.actionsLeft--;
      this.addLog(`🧼 ${p.name} 发动【自我清洁】，下回合免疫寄生虫捕食。`, "skill");
      this.emitAction(p.pid, p.pid, "buff", "shield", `${p.name} 发动【自我清洁】`, { animType: "self_clean" });
    } else if (type === "psych_war") {
      p.predatorBlockedUntil[target.pid] = r + 2;
      p.lastPsychWarRound = r;
      st.didPsychWar = true; st.actionsLeft--;
      this.addLog(`🧠 ${p.name} 对 ${target.name} 发动【心理战】，未来2回合无法捕食自己！`, "skill");
      this.recordInteraction(p.pid, target.pid, `${p.name} 对 ${target.name} 发动【心理战】`);
      this.emitAction(p.pid, target.pid, "buff", "shield", `${p.name} 【心理战】震慑 ${target.name}`, { animType: "psych_war" });
    } else if (type === "root_expansion") {
      this.breakFacultative(p, target);
      this.recordInteraction(p.pid, target.pid, `${p.name} 对 ${target.name} 发动【根系扩张】`);
      this.emitAction(p.pid, target.pid, "attack", "sword", `${p.name} 【根系扩张】穿刺 ${target.name}`, { animType: "root_expansion" });
      await this.damage(target, 1.0, p, { reason: `遭 ${p.name} 【根系扩张】吸取` });
      this.heal(p, 1.0, "【根系扩张】");
      p.lastRootExpansionRound = r;
      st.didRoot = true; st.actionsLeft--;
    } else if (type === "parasitic_spec") {
      p.species = "寄生虫"; p.role = "寄生虫"; p.taxonomicGroup = "寄生虫";
      p.isConvertedParasite = true; p.convertedRound = r; p.roundsSinceFed = 0; p.lastHostSwitchRound = r;
      p.rootExpansionUnlocked = false; p.learnedToxins.clear(); p.carnivorePlantUnlock = {};
      this.parasiticSpecUsed = true; this.plantProsperityDisabled = true; p.finalHostId = target.pid;
      st.actionsLeft--;
      this.addLog(`🦠 ${p.name} 发动【寄生特化】转为寄生虫，指定 ${target.name} 为终宿主！生态繁荣永久失效。`, "warn");
      this.recordInteraction(p.pid, target.pid, `${p.name} 寄生特化并指定 ${target.name} 为终宿主`);
      this.emitAction(p.pid, target.pid, "special", "parasite", `🦠 ${p.name} 寄生特化 ➔ ${target.name}`, { cue: "parasitic_spec" });
    } else if (type === "symbiosis_facultative" || type === "symbiosis_obligate") {
      const isOb = (type === "symbiosis_obligate");
      let accepted = false;
      if (this.isHumanControlled(target)) {
        accepted = await this.waitPrompt({
          pid: target.pid, kind: "modal", icon: "🤝",
          title: `${p.name} 邀请 ${target.name} 建立【${isOb ? "专性" : "兼性"}互利共生】`,
          desc: isOb
            ? "专性互利共生：偶数回合双方各+1血，不可互攻，同生共死，一方获胜另一方连带获胜。植物加入将放弃光合作用与寄生特化。"
            : "兼性互利共生：偶数回合双方各+0.5血，一方死亡另一方-3血，互攻即破裂。植物加入将放弃光合作用与寄生特化。",
          options: [{ label: "拒绝", value: false }, { label: "同意结盟", value: true, primary: true }],
          defaultVal: false
        });
      } else {
        accepted = this._aiEvaluateSymbiosis(target, p, isOb);
      }
      st.actionsLeft--;
      if (accepted) {
        if (isOb) { p.obligatePartnerId = target.pid; target.obligatePartnerId = p.pid; }
        else { p.facultativePartnerId = target.pid; target.facultativePartnerId = p.pid; }
        if (isPlant(p)) p.gaveUpPhotosynthesis = true;
        if (isPlant(target)) target.gaveUpPhotosynthesis = true;
        this.addLog(`🤝 ${p.name} 与 ${target.name} 达成【${isOb ? "专性" : "兼性"}互利共生】！`, "skill");
        this.recordInteraction(p.pid, target.pid, `${p.name} 与 ${target.name} 达成${isOb ? "专性" : "兼性"}互利共生`);
        this.emitAction(p.pid, target.pid, "symbiosis", "bond", `🤝 ${p.name} & ${target.name} 达成${isOb ? "专性" : "兼性"}共生！`, { cue: type });
      } else {
        this.addLog(`🚫 ${target.name} 拒绝了 ${p.name} 的${isOb ? "专性" : "兼性"}互利共生邀请。`, "info");
      }
    }
    this.emit();
  }

  // 优化 AI 评估是否接受共生邀约
  _aiEvaluateSymbiosis(me, proposer, isObligate) {
    if (proposer.hp <= 2.0 && isObligate) return false; // 拒绝与残血签同生共死
    const conflict = (isCarn(me) && isHerb(proposer)) || (isHerb(me) && isCarn(proposer)) ||
                     (isHerb(me) && isPlant(proposer)) || (isPlant(me) && isHerb(proposer));
    if (conflict) return false;
    // 食肉 + 植物是天然强盟友（食肉专属胜利带植物共赢）
    if ((isCarn(me) && isPlant(proposer)) || (isPlant(me) && isCarn(proposer))) {
      if (isPlant(me) && me.species !== "苔藓" && !this.plantProsperityDisabled) return Math.random() < 0.35;
      return Math.random() < 0.85;
    }
    if (isPlant(me) && me.species !== "苔藓") return false; // 非苔藓植物通常保留光合作用更赚
    return Math.random() < 0.55;
  }

  // ==========================================================================
  // 优化后的四阵营 AI 决策逻辑（严格遵循原版规则，每步停顿 >= 1.2s）
  // ==========================================================================

  async runAiTurn(p) {
    const r = this.roundNum;
    const canRep = !isPlant(p) && (r - p.lastReproduceRound >= 2);
    const canMig = !isPara(p) && (r - p.lastMigrateRound >= 2);
    const paraed = this.isParasitized(p);
    const livingPlants = this.players.filter(x => x.alive && isPlant(x));
    const livingHerbs = this.players.filter(x => x.alive && isHerb(x));
    const livingCarns = this.players.filter(x => x.alive && isCarn(x));
    const plantProsperityActive = !this.plantProsperityDisabled && livingPlants.length === 3;
    const isPartner = (tid) => (tid === p.obligatePartnerId || tid === p.facultativePartnerId);
    const roleHits = this.targetedThisRoundByRole[p.role] || {};

    // 1. 开局抉择（长远规划：被寄生高收益迁徙；低血且不饿时繁殖保命；植物冲刺生态繁荣保≥3血）
    if (canMig && paraed && p.hp <= 4.0) {
      p.lastMigrateRound = r;
      p.migrateImmuneUntilRound = r + 3;
      p.pendingMigrateHealRound = r + 1;
      this.addLog(`🏃 ${p.name} 选择【迁徙】摆脱寄生（下回合+3血）。`, "info");
      this.emitAction(p.pid, p.pid, "buff", "shield", `${p.name} 跨海【迁徙】摆脱寄生`, { animType: "migrate" });
      await this.pauseAfterAiStep();
      return;
    }
    if (canRep && p.hp <= 2.5 && p.roundsSinceFed === 0 && !isPara(p)) {
      p.lastReproduceRound = r;
      p.pendingReproduceRound = r + 1;
      this.addLog(`🐣 ${p.name} 选择【繁殖】（下回合 +2 血）。`, "info");
      this.emitAction(p.pid, p.pid, "heal", "cross", `${p.name} 【繁殖】孕育生命`, { animType: "reproduce" });
      await this.pauseAfterAiStep();
      return;
    }

    let actionsLeft = 3;
    let didPrey = false, didCompete = false, didParasitoid = false, didRoot = false, didPsych = false, didClean = false, didSucc = false;

    while (actionsLeft > 0 && p.alive && !this.checkVictory() && !this.destroyed) {
      let acted = false;

      // A. 植物【寄生特化】：长远规划——生态繁荣未失效时绝不背叛植物阵营；仅在生态繁荣已失效且自身危急时考虑
      if (actionsLeft === 3 && isPlant(p) && r >= 3 && !this.parasiticSpecUsed && !paraed &&
          p.facultativePartnerId === null && p.obligatePartnerId === null &&
          this.plantProsperityDisabled && p.hp <= 2.0) {
        const otherPlants = this.players.filter(t => t.alive && isPlant(t) && t.pid !== p.pid && !isPartner(t.pid));
        if (otherPlants.length > 0) {
          const target = otherPlants.sort((a, b) => b.hp - a.hp)[0];
          p.species = "寄生虫"; p.role = "寄生虫"; p.taxonomicGroup = "寄生虫";
          p.isConvertedParasite = true; p.convertedRound = r; p.roundsSinceFed = 0; p.lastHostSwitchRound = r;
          p.rootExpansionUnlocked = false; p.learnedToxins.clear(); p.carnivorePlantUnlock = {};
          this.parasiticSpecUsed = true; this.plantProsperityDisabled = true; p.finalHostId = target.pid;
          actionsLeft--; acted = true;
          this.addLog(`🦠 ${p.name} 发动【寄生特化】转为寄生虫，宿主：${target.name}！`, "warn");
          this.recordInteraction(p.pid, target.pid, `${p.name} 寄生特化并指定 ${target.name} 为终宿主`);
          this.emitAction(p.pid, target.pid, "special", "parasite", `🦠 ${p.name} 寄生特化 ➔ ${target.name}`, { cue: "parasitic_spec" });
          await this.pauseAfterAiStep();
          continue;
        }
      }

      // B. 寄生虫【宿主继任】
      if (isPara(p) && p.finalHostId === null && p.pendingHostSuccessionRound !== null && r >= p.pendingHostSuccessionRound) {
        const livingInter = [...p.intermediateHostIds].filter(id => this.players[id].alive);
        p.pendingHostSuccessionRound = null;
        if (livingInter.length > 0) {
          const newFh = livingInter.sort((a, b) => this.players[b].hp - this.players[a].hp)[0];
          p.intermediateHostIds.delete(newFh);
          p.finalHostId = newFh;
          didSucc = true; actionsLeft--; acted = true;
          this.addLog(`👑 ${p.name} 指定 ${this.players[newFh].name} 继任终宿主。`, "skill");
          this.recordInteraction(p.pid, newFh, `${p.name} 指定 ${this.players[newFh].name} 继任终宿主`);
          this.emitAction(p.pid, newFh, "special", "parasite", `👑 ${p.name} 宿主继任 ➔ ${this.players[newFh].name}`, { cue: "host_succession" });
          await this.pauseAfterAiStep();
          continue;
        }
      }

      // C. 寄生虫【宿主转换】：建立多宿主安全网，优先健康且无抗性的目标
      if (isPara(p) && !didSucc && (r - p.lastHostSwitchRound >= 3) && !(p.isConvertedParasite && r < (p.convertedRound || 0) + 2)) {
        const cands = this.players.filter(t => t.alive && t.pid !== p.pid && t.pid !== p.finalHostId && t.migrateImmuneUntilRound < r && !p.bannedHostIds.has(t.pid));
        if (cands.length > 0) {
          const scoreHost = (t) => {
            let s = t.hp * 2;
            if (t.learnedImmuneDefense.has(p.pid)) s -= 7;
            if (t.learnedRepellentFrom.has(p.pid)) s -= 6;
            if (t.species === "节肢动物" || t.species === "裸子植物" || t.species === "蕨类植物") s += 3;
            return s;
          };
          const newFh = cands.sort((a, b) => scoreHost(b) - scoreHost(a))[0];
          if (p.finalHostId !== null && this.players[p.finalHostId].alive) p.intermediateHostIds.add(p.finalHostId);
          p.intermediateHostIds.delete(newFh.pid);
          p.finalHostId = newFh.pid;
          p.lastHostSwitchRound = r;
          p.pendingHostSuccessionRound = null;
          actionsLeft--; acted = true;
          this.addLog(`🔄 ${p.name} 转换终宿主为 ${newFh.name}(${newFh.species})。`, "skill");
          this.recordInteraction(p.pid, newFh.pid, `${p.name} 将终宿主转换为 ${newFh.name}`);
          this.emitAction(p.pid, newFh.pid, "special", "parasite", `🔄 ${p.name} 宿主转换 ➔ ${newFh.name}`, { cue: "host_switch" });
          await this.pauseAfterAiStep();
          continue;
        }
      }

      // D. 食草动物【心理战】（新规则：目标血量 > 2 且冷却 1 回合，且不针对共生伙伴）
      if (!didPsych && isHerb(p) && p.psychWarUnlockRound !== null && r >= p.psychWarUnlockRound && (r - p.lastPsychWarRound >= 2)) {
        const carns = this.players.filter(t =>
          t.alive && isCarn(t) && t.hp > 2.0 && !isPartner(t.pid) &&
          (p.predatorBlockedUntil[t.pid] || -1) < r + 2
        );
        if (carns.length > 0) {
          const threatScore = (c) => {
            let s = c.hp;
            if (c.species === "两栖类" && p.taxonomicGroup === "无脊椎动物") s += 5;
            if (c.species === "哺乳类" && p.taxonomicGroup === "脊椎动物") s += 5;
            return s;
          };
          const tc = carns.sort((a, b) => threatScore(b) - threatScore(a))[0];
          p.predatorBlockedUntil[tc.pid] = r + 2;
          p.lastPsychWarRound = r;
          didPsych = true; actionsLeft--; acted = true;
          this.addLog(`🧠 ${p.name} 对 ${tc.name} 发动【心理战】！`, "skill");
          this.recordInteraction(p.pid, tc.pid, `${p.name} 对 ${tc.name} 发动【心理战】`);
          this.emitAction(p.pid, tc.pid, "buff", "shield", `${p.name} 【心理战】震慑 ${tc.name}`, { animType: "psych_war" });
          await this.pauseAfterAiStep();
          continue;
        }
      }

      // E. 捕食（长远规划 + 严禁背刺共生伙伴 + 防止同群体集体围攻单一目标）
      if (!didPrey) {
        if (isPara(p)) {
          const targets = [];
          if (p.finalHostId !== null) {
            const fh = this.players[p.finalHostId];
            if (fh.alive && fh.pendingMigrateHealRound !== r && fh.selfCleanImmuneRound !== r) targets.push({ t: fh, dmg: 0.5, isFinal: true });
          }
          for (const hid of p.intermediateHostIds) {
            const ih = this.players[hid];
            if (ih.alive && ih.pendingMigrateHealRound !== r && ih.selfCleanImmuneRound !== r) targets.push({ t: ih, dmg: 1.0, isFinal: false });
          }
          if (targets.length > 0) {
            const totalLivingHosts = (p.finalHostId !== null && this.players[p.finalHostId].alive ? 1 : 0) +
              [...p.intermediateHostIds].filter(id => this.players[id].alive).length;
            const safeTargets = targets.filter(x => !(totalLivingHosts === 1 && x.t.hp <= x.dmg));
            const pool = safeTargets.length > 0 ? safeTargets : (p.hp > 1.0 ? [] : targets);
            if (pool.length > 0) {
              const scoreT = (x) => {
                let s = x.dmg * 4 + x.t.hp;
                if (x.t.learnedRepellentFrom.has(p.pid)) s -= 10;
                if (x.t.learnedImmuneDefense.has(p.pid)) s -= 4;
                if (x.t.hasShell) s -= 6;
                // 若植物生态繁荣即将达成，优先吸取刚好在 3.0~3.5 血的植物打断连胜
                if (plantProsperityActive && isPlant(x.t) && x.t.hp >= 3.0 && x.t.hp <= 3.5) s += 7;
                return s;
              };
              const best = pool.sort((a, b) => scoreT(b) - scoreT(a))[0];
              didPrey = true; actionsLeft--; acted = true;
              await this.executeParasiteFeed(p, best.t);
              await this.pauseAfterAiStep();
              continue;
            }
          }
        } else if (isCarn(p) || isHerb(p)) {
          // 排除专性与兼性共生伙伴
          const cands = this.players.filter(t => t.alive && !isPartner(t.pid) && (
            isCarn(p) ? (isHerb(t) && (t.predatorBlockedUntil[p.pid] || -1) < r) : isPlant(t)
          ));
          const valid = cands.filter(t => (t.toxinBlockPredator[p.pid] || 0) <= 0);
          cands.forEach(t => { if ((t.toxinBlockPredator[p.pid] || 0) > 0) t.toxinBlockPredator[p.pid] -= 1; });

          if (valid.length > 0) {
            // 反围攻：如果场上存在本回合尚未被同阵营攻击的目标，大幅惩罚已被攻击过的目标
            const hasFreshTarget = valid.some(t => (roleHits[t.pid] || 0) === 0);
            const scorePrey = (t) => {
              let s = 12;
              const hits = roleHits[t.pid] || 0;
              if (hasFreshTarget && hits > 0) s -= hits * 10; // 强力分散火力，阻止群体围攻赶尽杀绝

              if (t.hasShell) s -= 6;
              if (t.species === "鸟类") s -= 2.5;
              if (t.species === "环节动物" && p.taxonomicGroup === "无脊椎动物") s -= 3;
              if (isPlant(t) && t.learnedToxins.has(p.species)) s -= 8;
              if (isPlant(t) && t.species === "被子植物") s -= 1.5;

              if (p.species === "两栖类" && t.taxonomicGroup === "无脊椎动物") s += 4.5;
              if (p.species === "哺乳类" && t.taxonomicGroup === "脊椎动物") s += 4.5;

              if (isCarn(p)) {
                const otherThreats = this.players.filter(x => x.alive && x.pid !== p.pid && (isCarn(x) || isPara(x))).length;
                // 若只剩最后 1 只食草且还有其他竞争者，避免吃死导致生态崩溃
                if (livingHerbs.length === 1 && t.hp <= 1.0 && otherThreats > 0) s -= 12;
                // 长远规划：若食草血量很健康(>2.5)可放心捕食；若多个食草存活，避免把单个残血赶尽杀绝，优先打健康食草维持食物链
                else if (livingHerbs.length >= 2 && t.hp <= 1.5 && otherThreats > 0) s -= 4;
                else s += t.hp * 0.8;
              } else {
                // 食草动物长远规划：生态繁荣改为连续3回合≥3血，优先打压刚好在3.0~4.0血的植物打断生态繁荣！
                if (plantProsperityActive && t.hp >= 3.0 && t.hp <= 4.0) s += 8;
                else if (plantProsperityActive && t.hp > 4.0) s += 4;
                // 严防吃死最后 1 株植物导致 3 回合生态崩溃
                if (livingPlants.length === 1 && t.hp <= 1.0) s -= 14;
                else if (livingPlants.length >= 2 && t.hp <= 1.5) s -= 5; // 不把单株植物赶尽杀绝
                else s += t.hp * 0.6;
              }
              return s;
            };
            const best = valid.sort((a, b) => scorePrey(b) - scorePrey(a))[0];
            const wouldSelfCollapse = (isHerb(p) && livingPlants.length === 1 && best.hp <= 1.0 && p.roundsSinceFed === 0);
            if (!wouldSelfCollapse) {
              didPrey = true; actionsLeft--; acted = true;
              const ok = await this.executePredation(p, best);
              if (ok) { p.fedThisRound = true; p.roundsSinceFed = 0; }
              await this.pauseAfterAiStep();
              continue;
            }
          }
        } else if (isPlant(p) && Object.keys(p.carnivorePlantUnlock).length > 0 && (r - p.lastCarnivorePlantRound >= 2)) {
          const targets = Object.entries(p.carnivorePlantUnlock)
            .filter(([tid, ur]) => r >= ur && this.players[+tid].alive && !isPartner(+tid))
            .map(([tid]) => this.players[+tid]);
          // 冲刺生态繁荣且自身血量 < 3 时优先留光合作用；否则反制食草/威胁动物
          if (targets.length > 0 && (!plantProsperityActive || p.hp >= 3.5)) {
            const target = targets.sort((a, b) => a.hp - b.hp)[0];
            p.usedCarnivorePlantThisRound = true; p.lastCarnivorePlantRound = r;
            didPrey = true; actionsLeft--; acted = true;
            await this.executePredation(p, target);
            await this.pauseAfterAiStep();
            continue;
          }
        }
      }

      // F. 动物【自我清洁】
      if (!didClean && isAnimal(p) && paraed && p.selfCleanImmuneRound < r + 1) {
        p.selfCleanImmuneRound = r + 1;
        didClean = true; actionsLeft--; acted = true;
        this.addLog(`🧼 ${p.name} 发动【自我清洁】。`, "skill");
        this.emitAction(p.pid, p.pid, "buff", "shield", `${p.name} 发动【自我清洁】`, { animType: "self_clean" });
        await this.pauseAfterAiStep();
        continue;
      }

      // G. 植物【根系扩张】：大幅降低植物互攻——生态繁荣未失效时绝不吸队友；失效后仅在自身残血(<=2.5)急需续命时吸高血量非共生植物
      if (!didRoot && isPlant(p) && p.rootExpansionUnlocked && (r - p.lastRootExpansionRound >= 2) && this.plantProsperityDisabled && p.hp <= 2.5) {
        const others = this.players.filter(t =>
          t.alive && isPlant(t) && t.pid !== p.pid && !isPartner(t.pid) && t.hp >= 4.0
        );
        if (others.length > 0) {
          const target = others.sort((a, b) => b.hp - a.hp)[0];
          this.recordInteraction(p.pid, target.pid, `${p.name} 对 ${target.name} 发动【根系扩张】`);
          this.emitAction(p.pid, target.pid, "attack", "sword", `${p.name} 【根系扩张】穿刺 ${target.name}`, { animType: "root_expansion" });
          await this.damage(target, 1.0, p, { reason: `遭 ${p.name} 【根系扩张】` });
          this.heal(p, 1.0, "【根系扩张】");
          p.lastRootExpansionRound = r;
          didRoot = true; actionsLeft--; acted = true;
          await this.pauseAfterAiStep();
          continue;
        }
      }

      // H. 互利共生（长远规划：食肉+植物强强联手共享专属胜利；不与残血签专性；非苔藓植物在生态繁荣活跃期保留光合作用）
      if (!isPara(p) && p.facultativePartnerId === null && p.obligatePartnerId === null && r <= 7 && Math.random() < 0.28) {
        const cands = this.players.filter(t =>
          t.alive && t.pid !== p.pid && !isPara(t) &&
          t.facultativePartnerId === null && t.obligatePartnerId === null && t.hp >= 3.0 &&
          !(isCarn(p) && isHerb(t)) && !(isHerb(p) && isCarn(t)) &&
          !(isHerb(p) && isPlant(t)) && !(isPlant(p) && isHerb(t)) &&
          !(isPlant(p) && p.species !== "苔藓" && plantProsperityActive)
        );
        if (cands.length > 0) {
          const partner = cands.sort((a, b) => ((isCarn(p) && isPlant(b) ? 6 : 0) + b.hp) - ((isCarn(p) && isPlant(a) ? 6 : 0) + a.hp))[0];
          const isOb = (isCarn(p) && isPlant(partner)) ? Math.random() < 0.65 : Math.random() < 0.35;
          let accepted = true;
          if (this.isHumanControlled(partner)) {
            accepted = await this.waitPrompt({
              pid: partner.pid, kind: "modal", icon: "🤝",
              title: `${p.name}(AI) 邀请 ${partner.name} 建立【${isOb ? "专性" : "兼性"}互利共生】`,
              desc: isOb ? "偶数回合+1血，同生共死，连带获胜。" : "偶数回合+0.5血，一方死亡另一方-3血。",
              options: [{ label: "拒绝", value: false }, { label: "同意结盟", value: true, primary: true }],
              defaultVal: false
            });
          } else {
            accepted = this._aiEvaluateSymbiosis(partner, p, isOb);
          }
          actionsLeft--; acted = true;
          if (accepted) {
            if (isOb) { p.obligatePartnerId = partner.pid; partner.obligatePartnerId = p.pid; }
            else { p.facultativePartnerId = partner.pid; partner.facultativePartnerId = p.pid; }
            if (isPlant(p)) p.gaveUpPhotosynthesis = true;
            if (isPlant(partner)) partner.gaveUpPhotosynthesis = true;
            this.addLog(`🤝 ${p.name} 与 ${partner.name} 建立了【${isOb ? "专性" : "兼性"}互利共生】！`, "skill");
            this.recordInteraction(p.pid, partner.pid, `${p.name} 与 ${partner.name} 达成${isOb ? "专性" : "兼性"}互利共生`);
            const cue = isOb ? "symbiosis_obligate" : "symbiosis_facultative";
            this.emitAction(p.pid, partner.pid, "symbiosis", "bond", `🤝 ${p.name} & ${partner.name} 达成共生`, { cue });
          }
          await this.pauseAfterAiStep();
          continue;
        }
      }

      // I. 拟寄生（动物专属：不攻击共生伙伴，长远规划优先削弱敌对高威胁或另一只同阵营食肉）
      if (!didParasitoid && isAnimal(p) && (p.hasShell || p.hp >= 3.0) && Math.random() < 0.42) {
        const cands = this.players.filter(t => t.alive && t.pid !== p.pid && isAnimal(t) && !isPartner(t.pid));
        if (cands.length > 0) {
          const scoreParaTarget = (t) => {
            let s = t.hp;
            if (isCarn(p) && isCarn(t)) s += 4; // 食肉动物削弱竞争同行，铺垫食肉专属胜利
            if (t.role !== p.role) s += 3;
            return s;
          };
          const target = cands.sort((a, b) => scoreParaTarget(b) - scoreParaTarget(a))[0];
          this.pendingParasitoids.push({ actorId: p.pid, targetId: target.pid, castRound: r, triggerRound: r + 2, interrupted: false });
          didParasitoid = true; actionsLeft--; acted = true;
          this.addLog(`🪲 ${p.name} 对 ${target.name} 发动【拟寄生】。`, "info");
          this.recordInteraction(p.pid, target.pid, `${p.name} 对 ${target.name} 发动【拟寄生】`);
          this.emitAction(p.pid, target.pid, "special", "parasite", `🪲 ${p.name} 拟寄生 ➔ ${target.name}`, { cue: "parasitoid" });
          await this.pauseAfterAiStep();
          continue;
        }
      }

      // J. 种间竞争（严禁攻击共生伙伴；大幅减少植物内斗；食肉动物在人数>=2且血量充裕时削弱同行铺垫专属胜利）
      if (!didCompete && !isPara(p)) {
        const cands = this.players.filter(t => t.alive && t.pid !== p.pid && t.role === p.role && !isPartner(t.pid));
        if (cands.length > 0) {
          let shouldCompete = false;
          if (isPlant(p)) {
            // 植物大幅降低互相攻击倾向：生态繁荣未失效绝不竞争，失效后仅极低概率
            shouldCompete = this.plantProsperityDisabled && p.species === "被子植物" && p.hp >= 3.5 && Math.random() < 0.15;
          } else if (isCarn(p)) {
            shouldCompete = livingCarns.length >= 2 && p.hp >= 3.5 && Math.random() < 0.4;
          } else {
            shouldCompete = p.hp >= 4.0 && Math.random() < 0.25;
          }
          if (shouldCompete) {
            const target = cands.sort((a, b) => b.hp - a.hp)[0]; // 优先削弱更强同行，不把残血赶尽杀绝
            didCompete = true; actionsLeft--; acted = true;
            await this.executeCompetition(p, target);
            await this.pauseAfterAiStep();
            continue;
          }
        }
      }

      if (!acted) break;
    }

    if (p.alive && isPlant(p) && !p.gaveUpPhotosynthesis && !p.usedCarnivorePlantThisRound) {
      this.heal(p, 1.0, "【光合作用】");
      this.emitAction(p.pid, p.pid, "heal", "cross", `${p.name} 【光合作用】+1 血`, { animType: "photosynthesis" });
      await this.pauseAfterAiStep();
    }
    this.emit();
  }
}

module.exports = { OnlineBioEvolutionGame };
