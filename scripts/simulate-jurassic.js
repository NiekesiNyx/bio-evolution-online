#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");

function createHeadlessSandbox() {
  const storage = {};
  const noop = () => {};
  const makeEl = (tag = "div") => ({
    tagName: tag.toUpperCase(),
    id: "",
    className: "",
    innerHTML: "",
    textContent: "",
    style: {},
    dataset: {},
    children: [],
    classList: {
      _set: new Set(),
      add(...xs) { xs.forEach(x => this._set.add(x)); },
      remove(...xs) { xs.forEach(x => this._set.delete(x)); },
      contains(x) { return this._set.has(x); },
      toggle(x, v) { if (v === undefined) { this._set.has(x) ? this._set.delete(x) : this._set.add(x); } else if (v) this._set.add(x); else this._set.delete(x); }
    },
    appendChild(c) { this.children.push(c); return c; },
    remove() {},
    addEventListener: noop,
    removeEventListener: noop,
    querySelector: () => null,
    querySelectorAll: () => [],
    closest: () => null,
    cloneNode() { return makeEl(tag); }
  });

  const body = makeEl("body");
  const head = makeEl("head");
  const doc = {
    body,
    head,
    getElementById: () => null,
    querySelector: () => null,
    querySelectorAll: () => [],
    createElement: (t) => makeEl(t)
  };

  const sandbox = {
    console,
    Math,
    Date,
    JSON,
    Set,
    Map,
    Array,
    Object,
    String,
    Number,
    Boolean,
    RegExp,
    Error,
    Promise,
    parseInt,
    parseFloat,
    isNaN,
    encodeURIComponent,
    setTimeout: (fn) => { fn(); return 0; },
    clearTimeout: noop,
    setInterval: () => 0,
    clearInterval: noop,
    localStorage: {
      getItem: (k) => (k in storage ? storage[k] : null),
      setItem: (k, v) => { storage[k] = String(v); },
      removeItem: (k) => { delete storage[k]; }
    },
    document: doc,
    Sound: {
      currentTrackKey: "jurassic",
      setBgmTrack: noop,
      preloadBgm: noop,
      play: noop
    },
    GameIds: {
      isPlant: (p) => p && p.roleId === "plant",
      isHerbivore: (p) => p && p.roleId === "herbivore",
      isCarnivore: (p) => p && p.roleId === "carnivore",
      isParasite: (p) => p && p.roleId === "parasite"
    }
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;

  // Minimal StoryCampaignShared & StoryCampaign harness matching production contract
  const chapters = {};
  sandbox.StoryCampaignShared = {
    AI_CARNIVORE_MS: 0,
    AI_HERBIVORE_MS: 0,
    AI_PARASITE_RESULT_MS: 0,
    safeSound: noop,
    warmArt: noop,
    buildSceneHtml: () => "",
    getChapterLedger(ledger, id) {
      if (!ledger[id]) ledger[id] = { attempts: 0, cleared: false, notes: [], choices: [] };
      return ledger[id];
    },
    saveLedger: noop,
    registerChapter(ch) { chapters[ch.id] = ch; },
    getChapter(id) { return chapters[id]; }
  };

  sandbox.StoryCampaign = {
    active: false,
    ledger: {},
    checkpoints: {},
    game: null,
    runState: null,
    activeChapter: null,
    chapterId: null,
    _sleep: () => Promise.resolve(),
    _addLog: noop,
    _emitAction: noop,
    _emitPredation: noop,
    _emitBanner: noop,
    _pushState: noop,
    _ensureDomScaffold: noop,
    _showCinemaHtml: noop,
    _hideCinema: noop,
    _refreshLobbyChapters: noop,
    _getCheatGuideChapters: () => [],
    _renderLedger: noop,
    exit: noop,
    openLedger: noop
  };

  vm.createContext(sandbox);
  for (const rel of [
    "public/expansions/story-campaign/jurassic-mammal-level8a.js",
    "public/expansions/story-campaign/jurassic-dinosaur-level8b.js",
    "public/expansions/story-campaign/jurassic-engine.js"
  ]) {
    const code = fs.readFileSync(path.join(ROOT, rel), "utf8");
    vm.runInContext(code, sandbox, { filename: rel });
  }
  return { sandbox, chapters };
}

async function runSingleSim(chapterId, policy) {
  const { sandbox, chapters } = createHeadlessSandbox();
  const SC = sandbox.StoryCampaign;
  const ch = chapters[chapterId];
  const level = ch.level;

  let outcome = null;
  let endRound = 0;
  let reInfectCount = 0;
  let dormantSaw = false;
  let trampleCount = 0;

  SC._addLog = (msg) => {
    if (msg.includes("重新沦为吸虫的中间宿主")) reInfectCount += 1;
    if (msg.includes("林下踩踏")) trampleCount += 1;
  };
  SC._jurPlayFx = () => Promise.resolve();
  SC._jurShowStoryModal = () => Promise.resolve();
  SC._showCardCalloutQueue = () => Promise.resolve();

  SC._showFailureScreen = (reasonObj) => {
    outcome = { won: false, title: reasonObj.title, round: SC.game.roundNum };
    endRound = SC.game.roundNum;
    SC.active = false;
  };
  SC._jurTriggerVictory = async () => {
    outcome = { won: true, title: level.victory.title, round: SC.game.roundNum };
    endRound = SC.game.roundNum;
    SC.active = false;
  };

  // Override choice runner so policy picks deterministically without DOM clicks
  SC._jurRunChoice = async function (lvl, qKey) {
    const q = lvl.choices[qKey];
    const pickedKey = (policy.choices && policy.choices[qKey]) || q.correctKey;
    const opt = q.options.find(o => o.key === pickedKey);
    const rs = this.runState;
    rs.jurChoices[qKey] = pickedKey;
    rs.jurPickedTraits.push(opt.traitId);
    const me = this.game.players[lvl.playerPid];
    if (!me.traits.some(t => (typeof t === "string" ? t === opt.name : (t && (t.id === opt.traitId || t.name === opt.name))))) me.traits.push({ id: opt.traitId, name: opt.name, desc: opt.desc });
    const isCerSub = (lvl.id === "jurassic_dinosaur" && qKey.startsWith("cer_"));
    if (isCerSub) {
      if (pickedKey !== q.correctKey) {
        rs.jurCeratoSubWrong = true;
        rs.jurFirstWrongCp = q.checkpointKey;
        rs.jurFirstWrongKey = qKey;
        rs.jurFirstWrongOpt = opt.traitId;
      }
    } else if (pickedKey !== q.correctKey && !rs.jurFirstWrongCp) {
      rs.jurFirstWrongCp = q.checkpointKey;
      rs.jurFirstWrongKey = qKey;
      rs.jurFirstWrongOpt = opt.traitId;
    }
    this._jurApplyChoiceOutcome(lvl, qKey, opt);
    return opt;
  };

  SC._waitPrompt = async function (prompt) {
    const me = this.game.players[level.playerPid];
    const rs = this.runState;
    const r = this.game.roundNum;
    if (rs.jurCicadaDormant) dormantSaw = true;

    const mapActions = [];
    if (prompt.kind === "modal") {
      return { value: policy.disableEgg ? "skip" : "hatch" };
    }
    if (prompt.kind === "opening") {
      for (const o of prompt.options || []) {
        if (o.value === "reproduce") mapActions.push({ id: "repro" });
        else if (o.value === "migrate") mapActions.push({ id: "migrate" });
      }
      mapActions.push({ id: "predate", targets: [{ pid: 5 }] }); // dummy so decideAction only chooses repro/migrate if truly wanted
      const findAct = (id) => mapActions.find(a => a.id === id);
      const choice = policy.decideAction({ level, me, rs, r, actions: mapActions, findAct, players: this.game.players });
      if (choice.id === "repro") return { value: "reproduce" };
      if (choice.id === "migrate") return { value: "migrate" };
      return { value: "skip" };
    }
    if (prompt.kind === "action") {
      const predTargets = [];
      for (const o of prompt.options || []) {
        if ((o.type === "animal_prey" || o.type === "plant_browse") && o.enabled) {
          for (const pid of o.validTargets || []) predTargets.push({ pid, isPlant: o.type === "plant_browse" });
        }
        if (o.type === "stealth_ambush" && o.enabled) {
          mapActions.push({ id: "ambush", targets: (o.validTargets || []).map(pid => ({ pid })) });
        }
        if (o.type === "compete" && o.enabled) {
          mapActions.push({ id: "compete", targets: (o.validTargets || []).map(pid => ({ pid })) });
        }
      }
      if (predTargets.length > 0) mapActions.push({ id: "predate", targets: predTargets });
      mapActions.push({ id: "end" });
      const findAct = (id) => mapActions.find(a => a.id === id);
      const choice = policy.decideAction({ level, me, rs, r, actions: mapActions, findAct, players: this.game.players });
      if (choice.id === "ambush") return { actionType: "stealth_ambush", targetId: choice.targetPid };
      if (choice.id === "compete") return { actionType: "compete", targetId: choice.targetPid };
      if (choice.id === "predate") {
        const hit = predTargets.find(t => t.pid === choice.targetPid) || predTargets[0];
        return { actionType: hit.isPlant ? "plant_browse" : "animal_prey", targetId: hit.pid };
      }
      return { actionType: "end_turn" };
    }
    return { value: "skip" };
  };

  // Initialize match
  SC.active = true;
  SC.chapterId = chapterId;
  SC.activeChapter = ch;
  SC.runState = ch.createRunState();
  SC.game = {
    roundNum: 1,
    phase: "ai",
    players: JSON.parse(JSON.stringify(level.roster)).map(p => ({ ...p, alive: true }))
  };
  if (policy.disableEgg) {
    SC.runState.jurEggUsed = true;
  }
  SC._jurHydrateCustomFields(level);

  await SC._jurRunRound(level);
  const slot1 = SC.game.players[1];
  const alloDead = Boolean(slot1 && slot1.species === "异特龙" && !slot1.alive);
  const rEnd = endRound || SC.game.roundNum;
  return {
    won: Boolean(outcome && outcome.won),
    title: outcome ? outcome.title : "UNRESOLVED",
    round: rEnd,
    alloDead,
    passedR10: rEnd > 10 || Boolean(outcome && outcome.won),
    reInfectCount,
    dormantSaw,
    trampleCount
  };
}

// 8a 哺乳线策略库
function mamDecideSmart({ me, rs, r, findAct, players, cheeseHeal = false, greedyRainy = false, provoke = false }) {
  if (provoke && findAct("compete")) return { id: "compete", targetPid: 1 };

  const para = players[0];
  const isParasitized = para && para.alive && (para.finalHostId === 2 || (para.intermediateHostIds || []).includes(2));

  // R1-R5 优先确保完成 2 次有效进食，之后再视血线与阶段目标迁徙
  const needEarlyFeeds = r <= 5 && ((rs.jurTotalFeeds || 0) < 2 || me.hp < 5);
  const mig = findAct("migrate");
  if (mig && r >= 6 && ((r <= 11 && rs.jurCanopyUnlocked && (rs.jurStage2Migrates || 0) < 2 && rs.jurConsecMiss === 0) || (isParasitized && (r < 21 || !rs.jurPlacentaUnlocked || me.hp <= 2.5) && (rs.jurCanopyUnlocked || me.hp <= 3.0 || cheeseHeal)))) {
    if (true) {
      return { id: "migrate" };
    }
  }
  const rep = findAct("repro");
  if (rep && (!needEarlyFeeds || me.hp <= 1.5) && ((cheeseHeal && me.hp <= 4.5) || (me.hp <= 2.5 && rs.jurConsecMiss === 0))) {
    return { id: "repro" };
  }

  const pred = findAct("predate");
  if (pred && pred.targets.length > 0) {
    const cleanPlants = pred.targets.filter(t => t.pid === 6 || t.pid === 8);
    const cicada = pred.targets.find(t => t.pid === 5);

    if (greedyRainy && cicada) {
      return { id: "predate", targetPid: 5 };
    }
    // 有磨楔齿时优先吃洁净银杏/松柏（尤其雨季或终局断链期）
    if (cleanPlants.length > 0 && (rs.jurCicadaInfected || r >= 21 || rs.jurCicadaDormant)) {
      return { id: "predate", targetPid: cleanPlants[0].pid };
    }
    if (cleanPlants.length > 0) {
      return { id: "predate", targetPid: cleanPlants[0].pid };
    }
    if (cicada) {
      // 若雨季古蝉带囊蚴且不需要抢着防饿死（或必须防饿死）
      if (rs.jurCicadaInfected && !cheeseHeal && r >= 9) {
        return { id: "end" };
      }
      const amb = findAct("ambush");
      if (amb && ((r <= 4 && !rs.jurAmbushArmed && me.hp < 5) || (r > 5 && r <= 11 && rs.jurTotalFeeds >= 2))) {
        return { id: "ambush", targetPid: 5 };
      }
      return { id: "predate", targetPid: 5 };
    }
  }
  return { id: "end" };
}

// 8b 恐龙线策略库
function dinDecideSmart({ me, rs, r, findAct, players, cheeseHeal = false, cerato = false, passiveDilo = false, provokeAllo = false, huntStego = false, passiveAir = false }) {
  if (provokeAllo && r >= 11 && findAct("compete")) {
    return { id: "compete", targetPid: 1 };
  }
  if (huntStego && findAct("predate") && findAct("predate").targets.some(t => t.pid === 4)) {
    return { id: "predate", targetPid: 4 };
  }

  const rep = findAct("repro");
  if (rep && ((cheeseHeal && me.hp <= 4.5 && rs.jurConsecMiss === 0) || (me.hp <= 2.5 && rs.jurConsecMiss === 0))) {
    return { id: "repro" };
  }

  // 正路 R19+ 获得【林冠扑翼机动】后优先与 5 号位喙嘴龙空域竞争
  if (!cerato && !passiveAir && r >= 15 && rs.jurFlightCombatUnlocked && findAct("compete")) {
    const ptero = findAct("compete").targets.find(t => t.pid === 5);
    if (ptero && me.hp >= 2.5) {
      return { id: "compete", targetPid: 5 };
    }
  }

  // 角鼻龙路线：R5-R10 完成至少 2 次与双脊龙正面竞争；R11+ 积极补血或硬拼异特龙（cheeseHeal 模式下尽量只回血/捕食苟活，测试是否仍会战死！）
  if (cerato && findAct("compete")) {
    if (!passiveDilo && r >= 5 && r <= 10 && (rs.jurDiloCompeteCount || 0) < 2 && me.hp >= 3) {
      return { id: "compete", targetPid: 1 };
    }
    if (!cheeseHeal && r >= 11 && me.hp >= 4.5) {
      return { id: "compete", targetPid: 1 };
    }
  }

  const pred = findAct("predate");
  if (pred && pred.targets.length > 0) {
    // 避开 4 号早期剑龙，优先 3 号弯龙或 5 号中华侏罗兽
    const safePrey = pred.targets.filter(t => t.pid !== 4);
    const chosen = safePrey.length > 0 ? safePrey[0] : pred.targets[0];
    const amb = findAct("ambush");
    if (amb && !rs.jurAmbushArmed && chosen.pid !== 4 && (rs.jurTotalFeeds || 0) >= 2 && r <= 14) {
      return { id: "ambush", targetPid: chosen.pid };
    }
    return { id: "predate", targetPid: chosen.pid };
  }

  // 若已喂食完且在 R19+ 正路可继续空域竞争
  if (!cerato && !passiveAir && r >= 15 && rs.jurFlightCombatUnlocked && findAct("compete")) {
    const ptero = findAct("compete").targets.find(t => t.pid === 5);
    if (ptero && me.hp >= 2) return { id: "compete", targetPid: 5 };
  }

  return { id: "end" };
}

async function runSuite(label, chapterId, policy, runs = 300) {
  let wins = 0;
  let roundSum = 0;
  let minR = 999, maxR = 0;
  let reInfectTotal = 0;
  let dormantRuns = 0;
  let trampleTotal = 0;
  let alloDeadTotal = 0;
  let passedR10Total = 0;
  const deathTitles = {};

  for (let i = 0; i < runs; i++) {
    const res = await runSingleSim(chapterId, policy);
    if (res.won) wins += 1;
    else deathTitles[res.title] = (deathTitles[res.title] || 0) + 1;
    roundSum += res.round;
    if (res.round < minR) minR = res.round;
    if (res.round > maxR) maxR = res.round;
    reInfectTotal += res.reInfectCount;
    if (res.dormantSaw) dormantRuns += 1;
    trampleTotal += res.trampleCount;
    if (res.alloDead) alloDeadTotal += 1;
    if (res.passedR10) passedR10Total += 1;
  }

  const rate = ((wins / runs) * 100).toFixed(1);
  const avgR = (roundSum / runs).toFixed(1);
  const r10Rate = ((passedR10Total / runs) * 100).toFixed(1);
  const topDeaths = Object.entries(deathTitles).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, v]) => `${k}:${v}`).join(", ");
  const extraInfo = policy.reportR10 ? ` | R10过关率 ${r10Rate}% | 异特龙死亡=${alloDeadTotal}次` : "";
  console.log(`${label.padEnd(46)} | 胜率 ${rate.padStart(5)}% | 回合均 ${avgR.padStart(4)} (${minR}-${maxR})${extraInfo} | ${topDeaths || "ALL WIN"}`);
  if (reInfectTotal > 0 || dormantRuns > 0 || trampleTotal > 0) {
    console.log(`   -> 剧情校验: 雨季再感染=${reInfectTotal}次, 干季潜藏触发=${dormantRuns}/${runs}局, 地面踩踏=${trampleTotal}次`);
  }
  return { wins, runs, rate: Number(rate), avgR: Number(avgR), minR, maxR, deathTitles };
}

(async () => {
  console.log("=== 第八关 哺乳线《树冠真兽》(300局/策略) ===");
  await runSuite("8a 正路最优 (C,B,D,C)", "jurassic_mammal", { choices: { q1: "C", q2: "B", q3: "D", q4: "C" }, decideAction: (ctx) => mamDecideSmart(ctx) });
  await runSuite("8a 正路不用羊膜卵 (C,B,D,C)", "jurassic_mammal", { disableEgg: true, choices: { q1: "C", q2: "B", q3: "D", q4: "C" }, decideAction: (ctx) => mamDecideSmart(ctx) });
  await runSuite("8a 错选Q1=A 深挖地穴+极限苟活", "jurassic_mammal", { choices: { q1: "A", q2: "B", q3: "D", q4: "C" }, decideAction: (ctx) => mamDecideSmart({ ...ctx, cheeseHeal: true }) });
  await runSuite("8a 错选Q1=B 转入水域+极限苟活", "jurassic_mammal", { choices: { q1: "B", q2: "B", q3: "D", q4: "C" }, decideAction: (ctx) => mamDecideSmart({ ...ctx, cheeseHeal: true }) });
  await runSuite("8a 错选Q1=D 角质鳞甲+极限苟活", "jurassic_mammal", { choices: { q1: "D", q2: "B", q3: "D", q4: "C" }, decideAction: (ctx) => mamDecideSmart({ ...ctx, cheeseHeal: true }) });
  await runSuite("8a 错选Q2=A 免疫失败+极限苟活", "jurassic_mammal", { choices: { q1: "C", q2: "A", q3: "D", q4: "C" }, decideAction: (ctx) => mamDecideSmart({ ...ctx, cheeseHeal: true }) });
  await runSuite("8a 错选Q3=A 纯食虫齿+极限苟活", "jurassic_mammal", { choices: { q1: "C", q2: "B", q3: "A", q4: "C" }, decideAction: (ctx) => mamDecideSmart({ ...ctx, cheeseHeal: true }) });
  await runSuite("8a 错选Q4=A 固定产卵+极限苟活", "jurassic_mammal", { choices: { q1: "C", q2: "B", q3: "D", q4: "A" }, decideAction: (ctx) => mamDecideSmart({ ...ctx, cheeseHeal: true }) });
  await runSuite("8a 剧情检验: 正路贪吃雨季古蝉", "jurassic_mammal", { choices: { q1: "C", q2: "B", q3: "D", q4: "C" }, decideAction: (ctx) => mamDecideSmart({ ...ctx, greedyRainy: true }) }, 100);
  await runSuite("8a 彩蛋检验: 挑衅永川龙", "jurassic_mammal", { choices: { q1: "C", q2: "B", q3: "D", q4: "C" }, decideAction: (ctx) => mamDecideSmart({ ...ctx, provoke: true }) }, 50);

  console.log("\n=== 第八关 恐龙线《双轨天际》(300局/策略) ===");
  await runSuite("8b 正路始祖鸟最优 (C,D,B,C)", "jurassic_dinosaur", { choices: { q1: "C", q2: "D", q3: "B", q4: "C" }, decideAction: (ctx) => dinDecideSmart(ctx) });
  await runSuite("8b 正路始祖鸟不用羊膜卵", "jurassic_dinosaur", { disableEgg: true, choices: { q1: "C", q2: "D", q3: "B", q4: "C" }, decideAction: (ctx) => dinDecideSmart(ctx) });
  await runSuite("8b 角鼻龙R5-R10阶段目标达成率(常规)", "jurassic_dinosaur", { reportR10: true, choices: { q1: "B", cer_q2: "B", cer_q3: "C", cer_q4: "C" }, decideAction: (ctx) => dinDecideSmart({ ...ctx, cerato: true }) });
  await runSuite("8b 角鼻龙R5-R10未竞争双脊龙(必败校验)", "jurassic_dinosaur", { reportR10: true, choices: { q1: "B", cer_q2: "B", cer_q3: "C", cer_q4: "C" }, decideAction: (ctx) => dinDecideSmart({ ...ctx, cerato: true, passiveDilo: true }) }, 100);
  await runSuite("8b 角鼻龙陷阱(极限苟活回血) B,B,C,C", "jurassic_dinosaur", { reportR10: true, choices: { q1: "B", cer_q2: "B", cer_q3: "C", cer_q4: "C" }, decideAction: (ctx) => dinDecideSmart({ ...ctx, cerato: true, cheeseHeal: true }) });
  await runSuite("8b 角鼻龙中盘选偏 (B,cer_q2=A)", "jurassic_dinosaur", { choices: { q1: "B", cer_q2: "A", cer_q3: "C", cer_q4: "C" }, decideAction: (ctx) => dinDecideSmart({ ...ctx, cerato: true, cheeseHeal: true }) });
  await runSuite("8b 错选Q1=A 骨板+极限苟活", "jurassic_dinosaur", { choices: { q1: "A", q2: "D", q3: "B", q4: "C" }, decideAction: (ctx) => dinDecideSmart({ ...ctx, cheeseHeal: true }) });
  await runSuite("8b 错选Q2=A 炫彩羽+极限苟活", "jurassic_dinosaur", { choices: { q1: "C", q2: "A", q3: "B", q4: "C" }, decideAction: (ctx) => dinDecideSmart({ ...ctx, cheeseHeal: true }) });
  await runSuite("8b 错选Q3=A 对称羽+极限苟活", "jurassic_dinosaur", { choices: { q1: "C", q2: "D", q3: "A", q4: "C" }, decideAction: (ctx) => dinDecideSmart({ ...ctx, cheeseHeal: true }) });
  await runSuite("8b 错选Q4=A 皮膜翼+极限苟活", "jurassic_dinosaur", { choices: { q1: "C", q2: "D", q3: "B", q4: "A" }, decideAction: (ctx) => dinDecideSmart({ ...ctx, cheeseHeal: true }) });
  await runSuite("8b 彩蛋检验: 始祖鸟挑衅异特龙", "jurassic_dinosaur", { choices: { q1: "C", q2: "D", q3: "B", q4: "C" }, decideAction: (ctx) => dinDecideSmart({ ...ctx, provokeAllo: true }) }, 50);
  await runSuite("8b 彩蛋检验: 硬啃早期剑龙", "jurassic_dinosaur", { choices: { q1: "C", q2: "D", q3: "B", q4: "C" }, decideAction: (ctx) => dinDecideSmart({ ...ctx, huntStego: true }) }, 100);
  await runSuite("8b 彩蛋检验: 始祖鸟不驱逐喙嘴龙", "jurassic_dinosaur", { choices: { q1: "C", q2: "D", q3: "B", q4: "C" }, decideAction: (ctx) => dinDecideSmart({ ...ctx, passiveAir: true }) }, 50);

  console.log("\n=== 8b 全量错选 0% 通关率与专属结算校验 (50局/项) ===");
  const allWrongCases = [
    ["8b 错选 Q1=D", { q1: "D", q2: "D", q3: "B", q4: "C" }, false],
    ["8b 错选 Q2=B", { q1: "C", q2: "B", q3: "B", q4: "C" }, false],
    ["8b 错选 Q2=C", { q1: "C", q2: "C", q3: "B", q4: "C" }, false],
    ["8b 错选 Q3=C", { q1: "C", q2: "D", q3: "C", q4: "C" }, false],
    ["8b 错选 Q3=D", { q1: "C", q2: "D", q3: "D", q4: "C" }, false],
    ["8b 错选 Q4=B", { q1: "C", q2: "D", q3: "B", q4: "B" }, false],
    ["8b 错选 Q4=D", { q1: "C", q2: "D", q3: "B", q4: "D" }, false],
    ["8b 角鼻龙错选 cer_q2=C", { q1: "B", cer_q2: "C", cer_q3: "C", cer_q4: "C" }, true],
    ["8b 角鼻龙错选 cer_q2=D", { q1: "B", cer_q2: "D", cer_q3: "C", cer_q4: "C" }, true],
    ["8b 角鼻龙错选 cer_q3=A", { q1: "B", cer_q2: "B", cer_q3: "A", cer_q4: "C" }, true],
    ["8b 角鼻龙错选 cer_q3=B", { q1: "B", cer_q2: "B", cer_q3: "B", cer_q4: "C" }, true],
    ["8b 角鼻龙错选 cer_q3=D", { q1: "B", cer_q2: "B", cer_q3: "D", cer_q4: "C" }, true],
    ["8b 角鼻龙错选 cer_q4=A", { q1: "B", cer_q2: "B", cer_q3: "C", cer_q4: "A" }, true],
    ["8b 角鼻龙错选 cer_q4=B", { q1: "B", cer_q2: "B", cer_q3: "C", cer_q4: "B" }, true],
    ["8b 角鼻龙错选 cer_q4=D", { q1: "B", cer_q2: "B", cer_q3: "C", cer_q4: "D" }, true]
  ];
  for (const [lbl, chMap, isCer] of allWrongCases) {
    const res = await runSuite(lbl, "jurassic_dinosaur", { choices: chMap, decideAction: (ctx) => dinDecideSmart({ ...ctx, cerato: isCer, cheeseHeal: true }) }, 50);
    if (res.rate > 0) throw new Error(`${lbl} had non-zero win rate: ${res.rate}%`);
    if (Object.keys(res.deathTitles).includes("演化中断")) throw new Error(`${lbl} fell back to generic 演化中断!`);
  }
})();
