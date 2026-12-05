#!/usr/bin/env node
// ============================================================================
// 白垩纪双分支（9a 哺乳线 / 9b 鸟类线）30 回合演化博弈蒙特卡洛真实引擎模拟器
// 运行：node scripts/simulate-cretaceous.js [trials]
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
      contains(x) { return this._set.has(x); }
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
    "public/expansions/story-campaign/cretaceous-mammal-level9a.js",
    "public/expansions/story-campaign/cretaceous-bird-level9b.js",
    "public/expansions/story-campaign/cretaceous-engine.js"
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

  SC._creShowStoryModal = () => Promise.resolve();
  SC._showFailureScreen = (reasonObj) => {
    outcome = { type: "fail", title: reasonObj.title, miracleName: null, round: SC.game.roundNum };
    SC.active = false;
  };
  SC._showMiracleVictoryScreen = (miracle) => {
    outcome = { type: "miracle", title: miracle.speciesName, miracleName: miracle.speciesName, round: SC.game.roundNum };
    SC.active = false;
  };
  SC._creTriggerVictory = async () => {
    outcome = { type: "win", title: level.victory.title, miracleName: null, round: SC.game.roundNum };
    SC.active = false;
  };

  SC._creRunChoice = async function (lvl, qKey) {
    const q = lvl.choices[qKey];
    const desired = policy.choices[qKey] || q.correctKey;
    const opt = q.options.find(o => o.key === desired) || q.options[0];
    const res = this._creApplyChoiceOutcome(lvl, qKey, opt);
    return res !== "egg" && this.active;
  };

  // 理性玩家策略模拟器（对接真实 _waitPrompt 与侏罗纪标准按钮）
  SC._waitPrompt = async function (promptObj) {
    const opts = (promptObj.options || []).filter(o => o.enabled !== false);
    const me = this.game.players[level.playerPid];
    const para = this.game.players[0];
    const isPara = Boolean(para && para.alive && (para.intermediateHostIds || []).includes(me.pid));

    if (promptObj.kind === "modal") {
      const p1Name = this.game.players[1]?.name;
      if (me.hp >= 4.5 && p1Name && !(this.runState.crePsychUnlockedNames && this.runState.crePsychUnlockedNames[p1Name])) return { value: "desperate" };
      return { value: "defend" };
    }
    if (promptObj.kind === "opening") {
      const reloc = opts.find(o => o.value === "relocate_polar" || o.value === "relocate_oasis");
      if (reloc && me.hp >= 2) return { value: reloc.value };
      const mig = opts.find(o => o.value === "migrate");
      if (mig && isPara && me.hp <= 4) return { value: "migrate" };
      const sow = opts.find(o => o.value === "disperse_seeds");
      if (sow && me.hp >= 3.5 && (this.runState.creConsecMiss || 0) === 0) return { value: "disperse_seeds" };
      const raid = opts.find(o => o.value === "raid_nest");
      if (raid && raid.label.includes("破坏繁殖") && me.hp >= 3.5 && (this.runState.creConsecMiss || 0) === 0) return { value: "raid_nest" };
      const repro = opts.find(o => o.value === "reproduce");
      if (repro && me.hp <= 3 && (this.runState.creConsecMiss || 0) === 0) return { value: "reproduce" };
      return { value: "skip" };
    }
    const pick = (type) => opts.find(o => o.type === type);
    const wrap = (o) => ({ actionType: o.type, targetId: (o.validTargets && o.validTargets.length) ? o.validTargets[0] : -1 });

    const psych = pick("psych_war");
    if (psych) return wrap(psych);
    const build = pick("build_corridor") || pick("store_fat") || pick("build_shelter");
    if (build && me.hp >= 2.5) return wrap(build);
    const seed = pick("disperse_seeds");
    if (seed) return wrap(seed);
    const browse = pick("plant_browse");
    if (browse && (this.runState.creFernSpike || (me.hp <= 4.5 && !this.runState.crePlantsDormant))) return wrap(browse);
    const marine = pick("marine_forage");
    if (marine && me.hp <= 4.5) return wrap(marine);
    const prey = pick("animal_prey");
    if (prey && (this.runState.creAmbushArmed === 5 || me.hp <= 5)) return wrap(prey);
    const amb = pick("stealth_ambush");
    if (amb && me.hp >= 3.5) return wrap(amb);
    if (prey) return wrap(prey);
    if (browse) return wrap(browse);
    return { actionType: "end_turn" };
  };

  SC.active = true;
  SC.chapterId = chapterId;
  SC.activeChapter = ch;
  SC.runState = ch.createRunState(SC);
  SC.game = {
    roundNum: 1,
    phase: "ai",
    activePid: null,
    myPrompt: null,
    players: level.roster.map(r => ({ ...JSON.parse(JSON.stringify(r)), alive: true, migrateImmuneUntilRound: 0 }))
  };
  SC._creHydrateCustomFields(level);
  SC._creRunSeq = 1;

  await SC._creRunRound(level, 1);
  return outcome;
}

async function evalRoute(chapterId, name, choices) {
  let wins = 0, miracles = 0, fails = 0;
  const miracleCounts = {};
  const failReasons = {};
  for (let i = 0; i < trials; i++) {
    const out = await runSingleSim(chapterId, { choices });
    if (out.type === "win") wins++;
    else if (out.type === "miracle") {
      miracles++;
      miracleCounts[out.miracleName] = (miracleCounts[out.miracleName] || 0) + 1;
    } else {
      fails++;
      failReasons[out.title] = (failReasons[out.title] || 0) + 1;
    }
  }
  const passRate = (((wins + miracles) / trials) * 100).toFixed(1);
  const topMiracle = Object.entries(miracleCounts).sort((a, b) => b[1] - a[1])[0];
  const topFail = Object.entries(failReasons).sort((a, b) => b[1] - a[1])[0];
  console.log(
    `  ${name.padEnd(28)} 通关率=${passRate.padStart(5)}% (正史:${wins} 奇迹:${miracles} 失败:${fails})` +
    (topMiracle ? ` | 奇迹:${topMiracle[0]}` : "") +
    (topFail ? ` | 主死因:${topFail[0]}(${topFail[1]})` : "")
  );
}

(async () => {
  console.log(`=== 白垩纪双线蒙特卡洛模拟（每路线 ${trials} 局）===`);
  console.log("\n【9a 白垩纪哺乳线】");
  await evalRoute("cretaceous_mammal", "正史最优 (C/B/C/B)", { q1: "C", q2: "B", q3: "C", q4: "B" });
  await evalRoute("cretaceous_mammal", "单错 Q1=B 独居强攻", { q1: "B", q2: "B", q3: "C", q4: "B" });
  await evalRoute("cretaceous_mammal", "单错 Q2=A 深层蛰伏", { q1: "C", q2: "A", q3: "C", q4: "B" });
  await evalRoute("cretaceous_mammal", "单错 Q3=A 长寿精养", { q1: "C", q2: "B", q3: "A", q4: "B" });
  await evalRoute("cretaceous_mammal", "单错 Q4=C 地下盲居", { q1: "C", q2: "B", q3: "C", q4: "C" });
  await evalRoute("cretaceous_mammal", "双错 Q1=B + Q2=A",   { q1: "B", q2: "A", q3: "C", q4: "B" });
  await evalRoute("cretaceous_mammal", "全错 (B/A/A/C)",     { q1: "B", q2: "A", q3: "A", q4: "C" });

  console.log("\n【9b 白垩纪鸟类线】");
  await evalRoute("cretaceous_bird", "正史最优 (C/C/B/A)",   { q1: "C", q2: "C", q3: "B", q4: "A" });
  await evalRoute("cretaceous_bird", "单错 Q1=A 固守繁冠",   { q1: "A", q2: "C", q3: "B", q4: "A" });
  await evalRoute("cretaceous_bird", "单错 Q2=B 慢速早成",   { q1: "C", q2: "B", q3: "B", q4: "A" });
  await evalRoute("cretaceous_bird", "单错 Q3=A 海洋食腐",   { q1: "C", q2: "C", q3: "A", q4: "A" });
  await evalRoute("cretaceous_bird", "单错 Q4=C 陆行骇鸟",   { q1: "C", q2: "C", q3: "B", q4: "C" });
  await evalRoute("cretaceous_bird", "双错 Q1=A + Q2=B",     { q1: "A", q2: "B", q3: "B", q4: "A" });
  await evalRoute("cretaceous_bird", "全错 (A/B/A/C)",       { q1: "A", q2: "B", q3: "A", q4: "C" });
})();
