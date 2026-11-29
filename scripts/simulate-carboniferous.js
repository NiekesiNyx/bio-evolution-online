// Runs the Carboniferous Level 5 campaign state machine with seeded randomness and scripted player input.
// Usage: node scripts/simulate-carboniferous.js [trials]
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const trials = Number(process.argv[2] || 1000);
if (!Number.isSafeInteger(trials) || trials < 1) throw new Error("试验次数须为正整数");

const dir = path.resolve(__dirname, "../public/expansions/story-campaign");
const jsDir = path.resolve(__dirname, "../public/js");
let seed = 101;
const math = Object.create(Math);
math.random = () => {
  seed = (seed + 0x6D2B79F5) >>> 0;
  let word = Math.imul(seed ^ (seed >>> 15), seed | 1);
  word ^= word + Math.imul(word ^ (word >>> 7), word | 61);
  return ((word ^ (word >>> 14)) >>> 0) / 4294967296;
};

let currentChoiceHandler = null;
const fakeButtons = [];

const context = vm.createContext({
  Math: math,
  fmtHp: (v) => String(Math.round(Number(v) * 10) / 10),
  escapeHtml: String,
  setTimeout: (fn) => { fn(); return 0; },
  clearTimeout() {},
  requestAnimationFrame: (fn) => fn(),
  document: {
    readyState: "loading",
    addEventListener() {},
    head: { appendChild() {} },
    getElementById(id) {
      if (id === "sc-carb-style") return { id };
      return null;
    },
    querySelectorAll(sel) {
      if (sel === "[data-carb-choice]") return fakeButtons;
      return [];
    },
    body: {
      classList: { add() {}, remove() {}, contains() { return false; } }
    }
  }
});
context.window = context;

vm.runInContext(fs.readFileSync(path.join(jsDir, "game-ids.js"), "utf8"), context, { filename: "game-ids.js" });
for (const file of [
  "cambrian-level1.js",
  "ordovician-level2.js",
  "silurian-level3.js",
  "devonian-level4.js",
  "carboniferous-level5.js",
  "campaign-shared.js",
  "campaign-core.js",
  "carboniferous-engine.js",
  "campaign-engine.js"
]) {
  vm.runInContext(fs.readFileSync(path.join(dir, file), "utf8"), context, { filename: file });
}

const strategies = [
  {
    name: "【正确战术A】兼性结盟鳞木 + 积极护林 + 潜行伏击续航 + 主动压血霸主 + 活用孵化",
    allyType: "facultative_symbiosis", allyPid: 6,
    c1: "saliva_tongue", c2: "keratin_scales", c3: "double_circulation", c4: "amniotic_egg",
    protectForest: true, useAmbush: true, competeBoss: true, useHatch: true, reproBeforeCrc: true
  },
  {
    name: "【正确战术B】兼性结盟芦木 + 稳健捕食护林 + 主动压血霸主 + 活用孵化",
    allyType: "facultative_symbiosis", allyPid: 7,
    c1: "saliva_tongue", c2: "keratin_scales", c3: "double_circulation", c4: "amniotic_egg",
    protectForest: true, useAmbush: false, competeBoss: true, useHatch: true, reproBeforeCrc: true
  },
  {
    name: "【错误打法1】不与植物结盟（即使疯狂2回合繁殖+捕食）",
    allyType: null, allyPid: null,
    c1: "saliva_tongue", c2: "keratin_scales", c3: "double_circulation", c4: "amniotic_egg",
    protectForest: true, useAmbush: false, competeBoss: true, useHatch: true, reproBeforeCrc: true
  },
  {
    name: "【错误打法2】选择专性互利共生（R11雨林崩溃须连带崩溃）",
    allyType: "obligate_symbiosis", allyPid: 6,
    c1: "saliva_tongue", c2: "keratin_scales", c3: "double_circulation", c4: "amniotic_egg",
    protectForest: true, useAmbush: true, competeBoss: true, useHatch: true, reproBeforeCrc: true
  },
  {
    name: "【错误打法3】选对全部4题，但第三幕挂机不与霸主种间竞争",
    allyType: "facultative_symbiosis", allyPid: 6,
    c1: "saliva_tongue", c2: "keratin_scales", c3: "double_circulation", c4: "amniotic_egg",
    protectForest: true, useAmbush: true, competeBoss: false, useHatch: true, reproBeforeCrc: true
  },
  {
    name: "【错误打法4】结盟后不护林（放任食草节肢动物啃食盟友）",
    allyType: "facultative_symbiosis", allyPid: 6,
    c1: "saliva_tongue", c2: "keratin_scales", c3: "double_circulation", c4: "amniotic_egg",
    protectForest: false, useAmbush: false, competeBoss: true, useHatch: true, reproBeforeCrc: false
  },
  {
    name: "【选错1-A】磨盘齿板（须渐进死亡于第2抉择前）",
    allyType: "facultative_symbiosis", allyPid: 6,
    c1: "grinding_teeth", c2: "keratin_scales", c3: "double_circulation", c4: "amniotic_egg",
    protectForest: true, useAmbush: true, competeBoss: true, useHatch: true, reproBeforeCrc: true
  },
  {
    name: "【选错1-C】加粗食道硬吞（须渐进死亡于第2抉择前）",
    allyType: "facultative_symbiosis", allyPid: 6,
    c1: "thick_esophagus", c2: "keratin_scales", c3: "double_circulation", c4: "amniotic_egg",
    protectForest: true, useAmbush: true, competeBoss: true, useHatch: true, reproBeforeCrc: true
  },
  {
    name: "【选错1-D】彩蛋：叼回水塘泡软",
    allyType: "facultative_symbiosis", allyPid: 6,
    c1: "soak_in_pond", c2: "keratin_scales", c3: "double_circulation", c4: "amniotic_egg",
    protectForest: true, useAmbush: true, competeBoss: true, useHatch: true, reproBeforeCrc: true
  },
  {
    name: "【选错2-A】厚重黏液膜（须渐进死亡于第3抉择前）",
    allyType: "facultative_symbiosis", allyPid: 6,
    c1: "saliva_tongue", c2: "mucus_coat", c3: "double_circulation", c4: "amniotic_egg",
    protectForest: true, useAmbush: true, competeBoss: true, useHatch: true, reproBeforeCrc: true
  },
  {
    name: "【选错2-B】皮下汗腺（须渐进死亡于第3抉择前）",
    allyType: "facultative_symbiosis", allyPid: 6,
    c1: "saliva_tongue", c2: "sweat_glands", c3: "double_circulation", c4: "amniotic_egg",
    protectForest: true, useAmbush: true, competeBoss: true, useHatch: true, reproBeforeCrc: true
  },
  {
    name: "【选错2-D】彩蛋：把大量的水提前囤积在体内（须苟延残喘>=2回合后死）",
    allyType: "facultative_symbiosis", allyPid: 6,
    c1: "saliva_tongue", c2: "camel_water", c3: "double_circulation", c4: "amniotic_egg",
    protectForest: true, useAmbush: true, competeBoss: true, useHatch: true, reproBeforeCrc: true
  },
  {
    name: "【选错3-B】单心室超高压（须渐进死亡于第4抉择前）",
    allyType: "facultative_symbiosis", allyPid: 6,
    c1: "saliva_tongue", c2: "keratin_scales", c3: "single_high_pressure", c4: "amniotic_egg",
    protectForest: true, useAmbush: true, competeBoss: true, useHatch: true, reproBeforeCrc: true
  },
  {
    name: "【选错3-C】分散副心脏（须渐进死亡于第4抉择前）",
    allyType: "facultative_symbiosis", allyPid: 6,
    c1: "saliva_tongue", c2: "keratin_scales", c3: "distributed_hearts", c4: "amniotic_egg",
    protectForest: true, useAmbush: true, competeBoss: true, useHatch: true, reproBeforeCrc: true
  },
  {
    name: "【选错3-D】彩蛋：心脏停跳省电",
    allyType: "facultative_symbiosis", allyPid: 6,
    c1: "saliva_tongue", c2: "keratin_scales", c3: "pause_heart", c4: "amniotic_egg",
    protectForest: true, useAmbush: true, competeBoss: true, useHatch: true, reproBeforeCrc: true
  },
  {
    name: "【选错4-A】地下土穴护卵（须终局必败）",
    allyType: "facultative_symbiosis", allyPid: 6,
    c1: "saliva_tongue", c2: "keratin_scales", c3: "double_circulation", c4: "burrow_eggs",
    protectForest: true, useAmbush: true, competeBoss: true, useHatch: true, reproBeforeCrc: true
  },
  {
    name: "【选错4-C】无胎盘强行胎生（须渐进死亡）",
    allyType: "facultative_symbiosis", allyPid: 6,
    c1: "saliva_tongue", c2: "keratin_scales", c3: "double_circulation", c4: "premature_viviparity",
    protectForest: true, useAmbush: true, competeBoss: true, useHatch: true, reproBeforeCrc: true
  },
  {
    name: "【选错4-A】加强亲代抚育（须渐进失败）",
    allyType: "facultative_symbiosis", allyPid: 6,
    c1: "saliva_tongue", c2: "keratin_scales", c3: "double_circulation", c4: "parental_care",
    protectForest: true, useAmbush: true, competeBoss: true, useHatch: true, reproBeforeCrc: true
  }
];

function playOne(st) {
  return new Promise(resolve => {
    const sc = context.StoryCampaign;
    const shared = context.StoryCampaignShared;
    const reg = shared.getChapter("carboniferous");
    const run = Object.create(sc);

    let ended = false;
    const reached = { c1: false, c2: false, c3: false, c4: false };

    run.active = true;
    run.level = reg.level;
    run.chapterId = "carboniferous";
    run.ledger = shared.defaultLedger();
    run.checkpoints = {};
    run.runState = reg.createRunState(run);
    run.timers = [];

    run._sleep = () => Promise.resolve();
    run._addLog = () => {};
    run._emitBanner = () => {};
    run._emitPredation = () => {};
    run._emitCompetition = () => {};
    run._emitAction = () => {};
    run._pushState = () => {};
    run._shakeBoard = () => {};
    run._hideCinema = () => {};
    run._refreshLobbyChapters = () => {};
    run._playCarbCrcFx = () => Promise.resolve();
    run._playCarbAmnioteFx = () => Promise.resolve();
    run._playCarbBranchFx = () => Promise.resolve();
    run._showCarbScienceModal = () => Promise.resolve();

    run._showCinemaHtml = (html) => {
      // 模拟选择题点击
      const matches = [...String(html).matchAll(/data-carb-choice="([^"]+)"/g)].map(m => m[1]);
      if (matches.length) {
        fakeButtons.length = 0;
        let pick = matches[0];
        if (matches.includes("saliva_tongue")) { reached.c1 = true; pick = st.c1; }
        else if (matches.includes("keratin_scales")) { reached.c2 = true; pick = st.c2; }
        else if (matches.includes("double_circulation")) { reached.c3 = true; pick = st.c3; }
        else if (matches.includes("amniotic_egg")) { reached.c4 = true; pick = st.c4; }
        for (const key of matches) {
          const btn = { dataset: { carbChoice: key }, onclick: null };
          fakeButtons.push(btn);
        }
        setTimeout(() => {
          const chosen = fakeButtons.find(b => b.dataset.carbChoice === pick);
          if (chosen && chosen.onclick) chosen.onclick();
        }, 0);
      }
    };

    run._showFailureScreen = (reason) => {
      if (!ended) {
        ended = true;
        run.active = false;
        if (!reason || typeof reason !== "object" || !reason.title || !reason.body) {
          throw new Error("EMPTY FAILURE SCREEN TEXT: " + JSON.stringify(reason));
        }
        resolve({ outcome: "fail", reason: reason.title, round: run.game?.roundNum || 0, reached, hatched: Boolean(run.runState.carbHatchUsed), drySeen: Boolean(run.runState.carbDrySwallowSeen) });
      }
    };

    run._carbTriggerVictoryAndBranch = () => {
      if (!ended) {
        ended = true;
        run.active = false;
        resolve({ outcome: "win", reason: "victory", round: run.game?.roundNum || 0, reached, hatched: Boolean(run.runState.carbHatchUsed), drySeen: Boolean(run.runState.carbDrySwallowSeen) });
      }
      return Promise.resolve();
    };

    run._waitPrompt = (prompt) => {
      const me = run.game.players[2];
      const r = run.game.roundNum;
      const rs = run.runState;

      if (prompt.kind === "modal" && prompt.title.includes("孵化")) {
        return Promise.resolve(st.useHatch ? "hatch" : "skip");
      }

      if (prompt.kind === "opening") {
        const reproOpt = prompt.options.find(o => o.value === "reproduce");
        if (reproOpt && !reproOpt.disabled) {
          // 策略决定何时繁殖
          if (!st.allyType && me.hp <= 4.0) return Promise.resolve("reproduce");
          if (rs.carbHasAmniote && (rs.carbLandBreedCount || 0) < 2 && me.hp <= 5.0 && r >= 21) {
            return Promise.resolve("reproduce");
          }
          if (rs.carbHasAmniote && (rs.carbLandBreedCount || 0) < 2 && r >= 23) {
            return Promise.resolve("reproduce");
          }
          if (st.reproBeforeCrc && (r === 8 || r === 9) && me.hp < 5.5) {
            return Promise.resolve("reproduce");
          }
          if (me.hp <= 2.5) return Promise.resolve("reproduce");
        }
        return Promise.resolve("skip");
      }

      if (prompt.kind === "action") {
        const byType = (t) => prompt.options.find(o => o.type === t && o.enabled);

        // 1. 结盟（R1）
        if (st.allyType) {
          const symOpt = byType(st.allyType);
          if (symOpt && symOpt.validTargets.includes(st.allyPid)) {
            return Promise.resolve({ actionType: st.allyType, targetId: st.allyPid });
          }
        }

        // 2. 自我清洁防寄生螨
        const para = run.game.players[0];
        const cleanOpt = byType("self_clean");
        if (cleanOpt && para && para.alive && para.finalHostId === me.pid && me.hp <= 4.5) {
          return Promise.resolve({ actionType: "self_clean" });
        }

        // 3. 潜行伏击（仅在繁殖锁死期 R12-R15 或血线吃紧时使用）
        const ambushOpt = byType("stealth_ambush");
        const aliveHerbs = run.game.players.filter(p => p.alive && p.role === "食草动物");
        if (st.useAmbush && ambushOpt && r >= 12 && r <= 15 && me.hp <= 4.0 && aliveHerbs.length >= 2) {
          const t = aliveHerbs.sort((a, b) => b.hp - a.hp)[0];
          return Promise.resolve({ actionType: "stealth_ambush", targetId: t.pid });
        }

        // 4. 捕食（若不护林，则跳过捕食让盟友被啃死；护林则积极捕食但避免杀绝全部食草）
        const preyOpt = byType("animal_prey");
        if (preyOpt && aliveHerbs.length > 0) {
          if (!st.protectForest && r <= 9 && me.hp >= 3.5) {
            // 故意划水不护林
          } else {
            // 优先打高血量非节胸蜈蚣（避免高氧重甲弹刀），且如果只剩1只残血食草则放其一马防生态崩溃
            const sorted = [...aliveHerbs].sort((a, b) => {
              const aPen = a.species === "节胸蜈蚣" ? -2 : 0;
              const bPen = b.species === "节胸蜈蚣" ? -2 : 0;
              return (b.hp + bPen) - (a.hp + aPen);
            });
            const pickTarget = sorted[0];
            if (!(aliveHerbs.length === 1 && pickTarget.hp <= 1.5 && r <= 12)) {
              return Promise.resolve({ actionType: "animal_prey", targetId: pickTarget.pid });
            }
          }
        }

        // 5. 第三幕主动向离片椎两栖霸主发起种间竞争
        const compOpt = byType("compete");
        const boss = run.game.players[1];
        if (st.competeBoss && compOpt && boss && boss.alive && boss.species === "大型离片椎两栖霸主") {
          if (r >= 21 && (me.hp >= 3.0 || (!rs.carbHatchUsed && me.hp >= 2.0))) {
            return Promise.resolve({ actionType: "compete", targetId: 1 });
          }
        }

        return Promise.resolve({ actionType: "end_turn" });
      }
      return Promise.resolve("end_turn");
    };

    run.game = run._buildFreshGame();
    run._runCarboniferousRound(1, false).catch(err => {
      if (!ended) {
        ended = true;
        resolve({ outcome: "error", reason: String(err), round: run.game?.roundNum || 0, reached });
      }
    });
  });
}

(async () => {
  console.log(`=== 石炭纪第五关仿真测试（每策略 ${trials} 局）===\n`);
  for (const st of strategies) {
    let wins = 0;
    let c1 = 0, c2 = 0, c3 = 0, c4 = 0;
    let roundSum = 0, hatchCount = 0, dryCount = 0;
    const reasons = {};
    for (let i = 0; i < trials; i++) {
      const res = await playOne(st);
      if (res.outcome === "win") wins++;
      if (res.reached.c1) c1++;
      if (res.reached.c2) c2++;
      if (res.reached.c3) c3++;
      if (res.reached.c4) c4++;
      roundSum += res.round;
      if (res.hatched) hatchCount++;
      if (res.drySeen) dryCount++;
      reasons[res.reason] = (reasons[res.reason] || 0) + 1;
    }
    const pct = (n) => ((n / trials) * 100).toFixed(1) + "%";
    const avgR = (roundSum / trials).toFixed(1);
    console.log(`${st.name}`);
    console.log(`  胜率: ${pct(wins)} | 平均回合: ${avgR} | 触发孵化: ${pct(hatchCount)} | 触发卡喉: ${pct(dryCount)} | 到达率: 选1=${pct(c1)} -> 选2=${pct(c2)} -> 选3=${pct(c3)} -> 选4=${pct(c4)}`);
    console.log(`  结局分布: ${Object.entries(reasons).map(([k, v]) => `${k}:${v}`).join(", ")}\n`);
  }
})();
