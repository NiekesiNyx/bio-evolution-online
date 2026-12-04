#!/usr/bin/env node
// ============================================================================
// 侏罗纪双分支（8a 哺乳线 / 8b 恐龙线）2.1 演化博弈蒙特卡洛真实引擎模拟器
// 运行：node scripts/simulate-jurassic.js [trials]
// ============================================================================
"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");
const trials = Number(process.argv[2] || 1000);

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
    console, Math, Date, JSON, Set, Map, Array, Object, String, Number, Boolean, RegExp, Error, Promise,
    parseInt, parseFloat, isNaN, encodeURIComponent,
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
    Sound: { currentTrackKey: "jurassic", setBgmTrack: noop, preloadBgm: noop, play: noop },
    GameIds: {
      isPlant: (p) => p && p.roleId === "plant",
      isHerbivore: (p) => p && p.roleId === "herbivore",
      isCarnivore: (p) => p && p.roleId === "carnivore",
      isParasite: (p) => p && p.roleId === "parasite"
    }
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;

  const chapters = {};
  sandbox.StoryCampaignShared = {
    AI_CARNIVORE_MS: 0,
    AI_HERBIVORE_MS: 0,
    AI_PARASITE_RESULT_MS: 0,
    safeSound: noop,
    warmArt: noop,
    buildSceneHtml: () => "",
    buildScienceBoxHtml: () => "",
    buildChoiceOptionHtml: () => "",
    getChapterLedger(ledger, id) {
      if (!ledger[id]) ledger[id] = { attempts: 0, cleared: false, notes: [], choices: [], miracles: [] };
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

  let outcome = { type: "fail", title: "UNRESOLVED", miracleName: null, round: 0 };

  SC._jurPlayFx = () => Promise.resolve();
  SC._jurShowStoryModal = () => Promise.resolve();
  SC._showCardCalloutQueue = () => Promise.resolve();

  SC._showFailureScreen = (reasonObj) => {
    outcome = { type: "fail", title: reasonObj.title, miracleName: null, round: SC.game.roundNum };
    SC.active = false;
  };
  SC._showMiracleVictoryScreen = (miracle) => {
    outcome = { type: "miracle", title: miracle.speciesName, miracleName: miracle.speciesName, round: SC.game.roundNum };
    SC.active = false;
  };
  SC._jurTriggerVictory = async () => {
    outcome = { type: "win", title: level.victory.title, miracleName: null, round: SC.game.roundNum };
    SC.active = false;
  };

  SC._jurRunChoice = async function (lvl, qKey) {
    const q = lvl.choices[qKey];
    const pickedKey = (policy.choices && policy.choices[qKey]) || q.correctKey;
    const opt = q.options.find(o => o.key === pickedKey);
    const rs = this.runState;
    if (opt.role === "egg") {
      outcome = { type: "egg", title: opt.deathTitle || opt.label, miracleName: null, round: this.game.roundNum };
      this.active = false;
      return null;
    }
    rs.jurChoices[qKey] = pickedKey;
    rs.jurPickedTraits.push(opt.traitId);
    const me = this.game.players[lvl.playerPid];
    if (!me.traits.some(t => (typeof t === "string" ? t === opt.name : (t && (t.id === opt.traitId || t.name === opt.name))))) {
      me.traits.push({ id: opt.traitId, name: opt.name, desc: opt.desc });
    }
    this._jurApplyChoiceOutcome(lvl, qKey, opt);
    return opt;
  };

  SC._waitPrompt = async function (prompt) {
    const me = this.game.players[level.playerPid];
    const rs = this.runState;
    const r = this.game.roundNum;

    if (prompt.kind === "modal") {
      return { value: policy.disableEgg ? "skip" : "hatch" };
    }
    if (prompt.kind === "opening") {
      const vals = (prompt.options || []).map(o => o.value);
      const choice = policy.decideOpening({ level, me, rs, r, vals, players: this.game.players });
      return { value: choice || "skip" };
    }
    if (prompt.kind === "action") {
      const opts = prompt.options || [];
      const find = (t) => opts.find(o => o.type === t && o.enabled);
      return policy.decideAction({ level, me, rs, r, opts, find, players: this.game.players });
    }
    return { value: "skip" };
  };

  SC.active = true;
  SC.chapterId = chapterId;
  SC.activeChapter = ch;
  SC.runState = ch.createRunState();
  SC.game = {
    roundNum: 1,
    phase: "ai",
    players: JSON.parse(JSON.stringify(level.roster)).map(p => ({ ...p, alive: true }))
  };
  if (policy.disableEgg) SC.runState.jurEggUsed = true;
  SC._jurHydrateCustomFields(level);

  await SC._jurRunRound(level);
  if (chapterId === "jurassic_dinosaur" && (SC.runState.jurDinoPath === "ceratosaurus" || SC.runState.jurDinoPath === "terrestrial_armor") && SC.runState.jurPteroActive) {
    throw new Error("BUG: jurPteroActive became true on terrestrial dinosaur track!");
  }
  return outcome;
}

// 8a 哺乳线智能策略
function mamOpening({ me, rs, r, vals, players }) {
  const para = players[0];
  const isParasitized = para && para.alive && (para.finalHostId === 2 || (para.intermediateHostIds || []).includes(2));
  const hungerLimit = rs.jurTorporUnlocked ? 3 : 2;
  const nearStarve = (rs.jurConsecMiss || 0) >= hungerLimit - 1;

  if (vals.includes("nurture") && !nearStarve && (rs.jurBroodCount || 0) < 2 && me.hp >= 2.5) {
    return "nurture";
  }
  if (vals.includes("reproduce") && !nearStarve && r >= 20 && rs.jurNestUnlocked && (rs.jurBroodCount || 0) < 2 && me.hp >= 2.5) {
    return "reproduce";
  }
  if (vals.includes("migrate") && isParasitized && !nearStarve && me.hp <= 4.0) {
    return "migrate";
  }
  if (vals.includes("reproduce") && !nearStarve && me.hp <= 3.0) {
    return "reproduce";
  }
  return "skip";
}

function mamAction({ me, rs, r, find }) {
  const browse = find("plant_browse");
  const stream = find("stream_forage");
  const prey = find("animal_prey");
  const amb = find("stealth_ambush");

  if (browse && browse.validTargets.length) {
    return { actionType: "plant_browse", targetId: browse.validTargets[0] };
  }
  if (stream && (rs.jurCicadaDormant || rs.jurCicadaInfected || me.hp <= 4)) {
    return { actionType: "stream_forage" };
  }
  if (prey && prey.validTargets.includes(5)) {
    if (rs.jurCicadaInfected && !rs.jurSharpInsectTeeth && (rs.jurConsecMiss || 0) === 0 && me.hp >= 3.5) {
      return { actionType: "end_turn" };
    }
    if (amb && amb.validTargets.includes(5) && !rs.jurAmbushArmed && r <= 4 && me.hp <= 4.5 && (rs.jurConsecMiss || 0) === 0) {
      return { actionType: "stealth_ambush", targetId: 5 };
    }
    return { actionType: "animal_prey", targetId: 5 };
  }
  if (stream) return { actionType: "stream_forage" };
  return { actionType: "end_turn" };
}

// 8b 恐龙线智能策略
function dinOpening({ me, rs, r, vals }) {
  if (vals.includes("reproduce") && me.hp <= 3.0 && (rs.jurConsecMiss || 0) === 0) {
    return "reproduce";
  }
  return "skip";
}

function dinAction({ me, rs, r, find, players }) {
  const prey = find("animal_prey");
  const browse = find("plant_browse");
  const comp = find("compete");

  if (rs.jurDinoPath === "ceratosaurus" || rs.jurDinoPath === "terrestrial_armor") {
    // R11+ 与异特龙正面交锋：血线健康时积极竞争，偏低时先捕猎回血
    if (r >= 11 && comp && comp.validTargets.includes(1) && me.hp >= 3.5) {
      return { actionType: "compete", targetId: 1 };
    }
    if (prey && prey.validTargets.length) {
      const safe = prey.validTargets.filter(id => id !== 4);
      const tgt = safe.includes(3) ? 3 : (safe[0] ?? prey.validTargets[0]);
      if (tgt !== 4) return { actionType: "animal_prey", targetId: tgt };
    }
    if (r >= 11 && comp && comp.validTargets.includes(1) && me.hp >= 2.5) {
      return { actionType: "compete", targetId: 1 };
    }
    return { actionType: "end_turn" };
  }

  // 始祖鸟 / 非角鼻龙线：R15+（或已升空且血线健康）积极与 5 号喙嘴龙空域竞争
  if (rs.jurPteroActive && comp && comp.validTargets.includes(5)) {
    const readyAir = r >= 15 || (r >= 12 && me.hp >= 5);
    if (readyAir && me.hp >= 3.0) {
      return { actionType: "compete", targetId: 5 };
    }
  }
  if (browse && browse.validTargets.length && me.hp < 5.5) {
    return { actionType: "plant_browse", targetId: browse.validTargets[0] };
  }
  if (prey && prey.validTargets.length) {
    const safe = prey.validTargets.filter(id => id !== 4);
    if (safe.length) return { actionType: "animal_prey", targetId: safe[0] };
  }
  if (browse && browse.validTargets.length) {
    return { actionType: "plant_browse", targetId: browse.validTargets[0] };
  }
  if (rs.jurPteroActive && comp && comp.validTargets.includes(5) && me.hp >= 2.0) {
    return { actionType: "compete", targetId: 5 };
  }
  return { actionType: "end_turn" };
}

async function bench(chapterId, label, policy, runs = trials) {
  let wins = 0, mirs = 0, eggs = 0, sumR = 0;
  const mirNames = {}, fails = {};
  for (let i = 0; i < runs; i++) {
    const res = await runSingleSim(chapterId, policy);
    if (res.type === "win") wins += 1;
    else if (res.type === "miracle") {
      mirs += 1;
      mirNames[res.miracleName] = (mirNames[res.miracleName] || 0) + 1;
    } else if (res.type === "egg") {
      eggs += 1;
      fails[res.title] = (fails[res.title] || 0) + 1;
    } else {
      fails[res.title] = (fails[res.title] || 0) + 1;
    }
    sumR += res.round;
  }
  const passPct = (((wins + mirs) / runs) * 100).toFixed(1);
  const wPct = ((wins / runs) * 100).toFixed(1);
  const mPct = ((mirs / runs) * 100).toFixed(1);
  const avgR = (sumR / runs).toFixed(1);
  const mirStr = Object.entries(mirNames).map(([k, v]) => `${k}:${v}`).join(", ");
  const failStr = Object.entries(fails).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, v]) => `${k}:${v}`).join(", ");
  console.log(`[${chapterId}] ${label.padEnd(32)} => Pass ${passPct.padStart(5)}% (正史:${wPct}% 奇迹:${mPct}%) | avgR:${avgR} | mir:[${mirStr || "-"}] | topFails:[${failStr || "-"}]`);
}

(async () => {
  console.log(`=== 8a 侏罗纪哺乳线 蒙特卡洛模拟（每路线 ${trials} 局） ===`);
  const mamOpt = { q1: "C", q2: "B", q3: "C", q4: "B" };
  const mamPol = (choices, extra = {}) => ({ choices, decideOpening: mamOpening, decideAction: mamAction, ...extra });
  await bench("jurassic_mammal", "正史(C,B,C,B)", mamPol(mamOpt));
  await bench("jurassic_mammal", "正史不用羊膜卵", mamPol(mamOpt, { disableEgg: true }));
  await bench("jurassic_mammal", "单错 Q1=B (半水生蹼爪)", mamPol({ ...mamOpt, q1: "B" }));
  await bench("jurassic_mammal", "单错 Q2=A (低温低耗休眠)", mamPol({ ...mamOpt, q2: "A" }));
  await bench("jurassic_mammal", "单错 Q3=A (单一尖锐食虫齿)", mamPol({ ...mamOpt, q3: "A" }));
  await bench("jurassic_mammal", "单错 Q4=C (厚草树洞守巢)", mamPol({ ...mamOpt, q4: "C" }));
  await bench("jurassic_mammal", "双错 Q1=B + Q2=A", mamPol({ ...mamOpt, q1: "B", q2: "A" }));
  await bench("jurassic_mammal", "双错 Q2=A + Q4=C", mamPol({ ...mamOpt, q2: "A", q4: "C" }));
  await bench("jurassic_mammal", "三错 Q1=B + Q2=A + Q3=A", mamPol({ ...mamOpt, q1: "B", q2: "A", q3: "A" }));
  await bench("jurassic_mammal", "全错 Q1=B + Q2=A + Q3=A + Q4=C", mamPol({ q1: "B", q2: "A", q3: "A", q4: "C" }));
  await bench("jurassic_mammal", "彩蛋 Q1=A (给八米巨兽当挂件)", mamPol({ ...mamOpt, q1: "A" }), 10);

  console.log(`\n=== 8b-1 侏罗纪前置陆地恐龙线（角鼻龙 / 骨甲龙 vs 异特龙，每路线 ${trials} 局） ===`);
  const dinPol = (choices, extra = {}) => ({ choices, decideOpening: dinOpening, decideAction: dinAction, ...extra });
  await bench("jurassic_dinosaur", "陆地角鼻龙正选(C,cer_q2=C,cer_q3=B)", dinPol({ q1: "C", cer_q2: "C", cer_q3: "B" }));
  await bench("jurassic_dinosaur", "陆地角鼻龙重甲(C,cer_q2=A,cer_q3=B)", dinPol({ q1: "C", cer_q2: "A", cer_q3: "B" }));
  await bench("jurassic_dinosaur", "陆地角鼻龙河滩(C,cer_q2=C,cer_q3=C)", dinPol({ q1: "C", cer_q2: "C", cer_q3: "C" }));
  await bench("jurassic_dinosaur", "陆地骨甲龙线(A,cer_q2=C,cer_q3=B)", dinPol({ q1: "A", cer_q2: "C", cer_q3: "B" }));
  await bench("jurassic_dinosaur", "陆地彩蛋 Q1=B (退潮没穿泳裤)", dinPol({ q1: "B" }), 10);

  console.log(`\n=== 8b-2 侏罗纪解锁后始祖鸟天空线（赫氏近鸟龙→始祖鸟 vs 喙嘴龙，每路线 ${trials} 局） ===`);
  const dinOpt = { q1: "D", q2: "C", q3: "C", q4: "B" };
  await bench("jurassic_dinosaur", "始祖鸟正史(D,C,C,B)", dinPol(dinOpt));
  await bench("jurassic_dinosaur", "始祖鸟正史不用羊膜卵", dinPol(dinOpt, { disableEgg: true }));
  await bench("jurassic_dinosaur", "鸟线单错 Q2=A (轻捷裸肢攀援)", dinPol({ ...dinOpt, q2: "A" }));
  await bench("jurassic_dinosaur", "鸟线单错 Q3=B (宽幅对称羽衣)", dinPol({ ...dinOpt, q3: "B" }));
  await bench("jurassic_dinosaur", "鸟线单错 Q4=A (单指宽幅皮膜翼)", dinPol({ ...dinOpt, q4: "A" }));
  await bench("jurassic_dinosaur", "鸟线双错 Q2=A + Q3=B", dinPol({ ...dinOpt, q2: "A", q3: "B" }));
  await bench("jurassic_dinosaur", "鸟线双错 Q2=A + Q4=A", dinPol({ ...dinOpt, q2: "A", q4: "A" }));
  await bench("jurassic_dinosaur", "鸟线双错 Q3=B + Q4=A", dinPol({ ...dinOpt, q3: "B", q4: "A" }));
  await bench("jurassic_dinosaur", "鸟线全错 Q2=A + Q3=B + Q4=A", dinPol({ q1: "D", q2: "A", q3: "B", q4: "A" }));
})();
