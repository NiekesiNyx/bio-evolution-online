// Runs the Carboniferous Level 5 (2.0) campaign state machine with seeded randomness and scripted player input.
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

// Choice keys:
// C1: A=grinding_teeth(wrong), B=soak_in_pond(egg), C=saliva_tongue(correct)
// C2: A=keratin_scales(correct), B=mucus_coat(wrong), C=camel_water(egg)
// C3: A=pause_heart(egg), B=distributed_hearts(wrong), C=double_circulation(correct)
// C4: A=burrow_eggs(wrong), B=premature_viviparity(egg), C=amniotic_egg(correct)

const strategies = [
  {
    name: "【正史路线A】兼性结盟鳞木 + 积极护林 + 伏击续航 + 主动竞争霸主 (C-B-C-C)",
    allyType: "facultative_symbiosis", allyPid: 6,
    c1: "C", c2: "A", c3: "C", c4: "C",
    protectForest: true, useAmbush: true, competeBoss: true, useHatch: true, reproBeforeCrc: true
  },
  {
    name: "【正史路线B】兼性结盟芦木 + 稳健捕食护林 + 主动竞争霸主 (C-B-C-C)",
    allyType: "facultative_symbiosis", allyPid: 7,
    c1: "C", c2: "A", c3: "C", c4: "C",
    protectForest: true, useAmbush: false, competeBoss: true, useHatch: true, reproBeforeCrc: true
  },
  {
    name: "【单错1·磨颌石炭螈】C1选厚重碾碎齿板 (A-B-C-C)",
    allyType: "facultative_symbiosis", allyPid: 6,
    c1: "A", c2: "A", c3: "C", c4: "C",
    protectForest: true, useAmbush: true, competeBoss: true, useHatch: true, reproBeforeCrc: true
  },
  {
    name: "【单错2·润膜泥壳螈】C2选多糖锁水膜 (C-B-C-C)",
    allyType: "facultative_symbiosis", allyPid: 6,
    c1: "C", c2: "B", c3: "C", c4: "C",
    protectForest: true, useAmbush: true, competeBoss: true, useHatch: true, reproBeforeCrc: true
  },
  {
    name: "【单错3·多泵疾行螈】C3选分布式辅助肌泵 (C-A-B-C)",
    allyType: "facultative_symbiosis", allyPid: 6,
    c1: "C", c2: "A", c3: "B", c4: "C",
    protectForest: true, useAmbush: true, competeBoss: true, useHatch: true, reproBeforeCrc: true
  },
  {
    name: "【单错4·深穴育卵螈】C4选深穴潮泥产卵 (C-B-C-A)",
    allyType: "facultative_symbiosis", allyPid: 6,
    c1: "C", c2: "A", c3: "C", c4: "A",
    protectForest: true, useAmbush: true, competeBoss: true, useHatch: true, reproBeforeCrc: true
  },
  {
    name: "【双错·泥泽顽固螈】C1+C2双错 (A-B-C-C)",
    allyType: "facultative_symbiosis", allyPid: 6,
    c1: "A", c2: "B", c3: "C", c4: "C",
    protectForest: true, useAmbush: true, competeBoss: true, useHatch: true, reproBeforeCrc: true
  },
  {
    name: "【双错·泥泽顽固螈】C2+C4双错 (C-B-C-A)",
    allyType: "facultative_symbiosis", allyPid: 6,
    c1: "C", c2: "B", c3: "C", c4: "A",
    protectForest: true, useAmbush: true, competeBoss: true, useHatch: true, reproBeforeCrc: true
  },
  {
    name: "【双错·泥泽顽固螈】C3+C4双错 (C-A-B-A)",
    allyType: "facultative_symbiosis", allyPid: 6,
    c1: "C", c2: "A", c3: "B", c4: "A",
    protectForest: true, useAmbush: true, competeBoss: true, useHatch: true, reproBeforeCrc: true
  },
  {
    name: "【三错·石炭逆潮奇螈】C1+C2+C3三错 (A-B-B-C)",
    allyType: "facultative_symbiosis", allyPid: 6,
    c1: "A", c2: "B", c3: "B", c4: "C",
    protectForest: true, useAmbush: true, competeBoss: true, useHatch: true, reproBeforeCrc: true
  },
  {
    name: "【四错全错·石炭逆潮奇螈】A-B-B-A",
    allyType: "facultative_symbiosis", allyPid: 6,
    c1: "A", c2: "B", c3: "B", c4: "A",
    protectForest: true, useAmbush: true, competeBoss: true, useHatch: true, reproBeforeCrc: true
  },
  {
    name: "【彩蛋1B】石炭纪浣熊（即死）",
    allyType: "facultative_symbiosis", allyPid: 6,
    c1: "B", c2: "A", c3: "C", c4: "C",
    protectForest: true, useAmbush: true, competeBoss: true, useHatch: true, reproBeforeCrc: true
  },
  {
    name: "【彩蛋2C】骆驼式的生存智慧（即死）",
    allyType: "facultative_symbiosis", allyPid: 6,
    c1: "C", c2: "C", c3: "C", c4: "C",
    protectForest: true, useAmbush: true, competeBoss: true, useHatch: true, reproBeforeCrc: true
  },
  {
    name: "【彩蛋3A】省电关机（即死）",
    allyType: "facultative_symbiosis", allyPid: 6,
    c1: "C", c2: "A", c3: "A", c4: "C",
    protectForest: true, useAmbush: true, competeBoss: true, useHatch: true, reproBeforeCrc: true
  },
  {
    name: "【彩蛋4B】在肠子里孕育胎儿（即死）",
    allyType: "facultative_symbiosis", allyPid: 6,
    c1: "C", c2: "A", c3: "C", c4: "B",
    protectForest: true, useAmbush: true, competeBoss: true, useHatch: true, reproBeforeCrc: true
  },
  {
    name: "【错误打法1】不与植物结盟",
    allyType: null, allyPid: null,
    c1: "C", c2: "A", c3: "C", c4: "C",
    protectForest: true, useAmbush: false, competeBoss: true, useHatch: true, reproBeforeCrc: true
  },
  {
    name: "【错误打法2】选择专性互利共生",
    allyType: "obligate_symbiosis", allyPid: 6,
    c1: "C", c2: "A", c3: "C", c4: "C",
    protectForest: true, useAmbush: true, competeBoss: true, useHatch: true, reproBeforeCrc: true
  },
  {
    name: "【错误打法3】结盟后不护林",
    allyType: "facultative_symbiosis", allyPid: 6,
    c1: "C", c2: "A", c3: "C", c4: "C",
    protectForest: false, useAmbush: false, competeBoss: true, useHatch: true, reproBeforeCrc: false
  },
  {
    name: "【错误打法4】终局不与霸主种间竞争",
    allyType: "facultative_symbiosis", allyPid: 6,
    c1: "C", c2: "A", c3: "C", c4: "C",
    protectForest: true, useAmbush: true, competeBoss: false, useHatch: true, reproBeforeCrc: true
  }
];

function playOne(st) {
  return new Promise(resolve => {
    const sc = context.StoryCampaign;
    const shared = context.StoryCampaignShared;
    const reg = shared.getChapter("carboniferous");
    const run = Object.create(sc);

    let ended = false;
    let choiceStep = 0;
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
    run._playCarbDinoBirdFx = () => Promise.resolve();
    run._showCarbScienceModal = () => Promise.resolve();
    run._showCardCalloutQueue = () => Promise.resolve();

    run._showCinemaHtml = (html) => {
      const matches = [...String(html).matchAll(/data-carb-choice="([^"]+)"/g)].map(m => m[1]);
      if (matches.length) {
        fakeButtons.length = 0;
        choiceStep += 1;
        let pick = matches[0];
        if (choiceStep === 1) { reached.c1 = true; pick = st.c1; }
        else if (choiceStep === 2) { reached.c2 = true; pick = st.c2; }
        else if (choiceStep === 3) { reached.c3 = true; pick = st.c3; }
        else if (choiceStep === 4) { reached.c4 = true; pick = st.c4; }
        for (const key of matches) {
          fakeButtons.push({ dataset: { carbChoice: key }, onclick: null });
        }
        queueMicrotask(() => {
          const chosen = fakeButtons.find(b => b.dataset.carbChoice === pick);
          if (chosen && chosen.onclick) chosen.onclick();
        });
      }
    };

    run._showFailureScreen = (reason) => {
      if (!ended) {
        ended = true;
        run.active = false;
        if (!reason || typeof reason !== "object" || !reason.title || !reason.body) {
          throw new Error("EMPTY FAILURE SCREEN TEXT: " + JSON.stringify(reason));
        }
        resolve({ outcome: "fail", reason: reason.title, round: run.game?.roundNum || 0, reached });
      }
    };

    run._showMiracleVictoryScreen = (miracle) => {
      if (!ended) {
        ended = true;
        run.active = false;
        resolve({ outcome: "miracle", reason: miracle ? miracle.speciesName : "miracle", round: run.game?.roundNum || 0, reached });
      }
    };

    run._carbTriggerVictoryAndBranch = () => {
      if (!ended) {
        ended = true;
        run.active = false;
        resolve({ outcome: "win", reason: "canonical_win", round: run.game?.roundNum || 0, reached });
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
          if (!st.allyType && me.hp <= 4.0) return Promise.resolve("reproduce");
          if (rs.carbReproChoice && (rs.carbLandBreedCount || 0) < 2) {
            if (!run.game.players[1]?.alive) return Promise.resolve("reproduce");
            if (rs.carbReproChoice === "burrow_eggs" && me.hp >= 2.0) return Promise.resolve("reproduce");
            if (me.hp <= 5.0 && r >= 21) return Promise.resolve("reproduce");
            if (r >= 22) return Promise.resolve("reproduce");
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

        if (st.allyType) {
          const symOpt = byType(st.allyType);
          if (symOpt && symOpt.validTargets.includes(st.allyPid)) {
            return Promise.resolve({ actionType: st.allyType, targetId: st.allyPid });
          }
        }

        const para = run.game.players[0];
        const cleanOpt = byType("self_clean");
        if (cleanOpt && para && para.alive && para.finalHostId === me.pid && me.hp <= 4.5) {
          return Promise.resolve({ actionType: "self_clean" });
        }

        const ambushOpt = byType("stealth_ambush");
        const aliveHerbs = run.game.players.filter(p => p.alive && p.role === "食草动物");
        if (st.useAmbush && ambushOpt && aliveHerbs.length >= 2 && (me.roundsSinceFed || 0) === 0 && r !== 14) {
          const wantAmbush = (r >= 12 && r <= 13 && me.hp <= 4.0)
            || (rs.carbCircChoice === "distributed_hearts" && r >= 17 && r <= 23 && me.hp <= 4.5 && me.hp >= 2.5);
          if (wantAmbush) {
            const t = [...aliveHerbs].sort((a, b) => b.hp - a.hp)[0];
            return Promise.resolve({ actionType: "stealth_ambush", targetId: t.pid });
          }
        }

        const preyOpt = byType("animal_prey");
        if (preyOpt && aliveHerbs.length > 0) {
          if (!st.protectForest && r <= 9 && me.hp >= 3.5) {
            // 故意不护林
          } else {
            const sorted = [...aliveHerbs].sort((a, b) => {
              const aPen = (a.species === "节胸蜈蚣" && rs.carbDigestChoice !== "grinding_teeth") ? -2 : 0;
              const bPen = (b.species === "节胸蜈蚣" && rs.carbDigestChoice !== "grinding_teeth") ? -2 : 0;
              return (b.hp + bPen) - (a.hp + aPen);
            });
            const pickTarget = sorted[0];
            if (!(aliveHerbs.length === 1 && pickTarget.hp <= 1.5 && r <= 12)) {
              return Promise.resolve({ actionType: "animal_prey", targetId: pickTarget.pid });
            }
          }
        }

        const compOpt = byType("compete");
        const boss = run.game.players[1];
        if (st.competeBoss && compOpt && boss && boss.alive && boss.species === "大型离片椎类") {
          const readyToFight = r >= 20 && (me.hp >= 2.5 || (rs.carbHasAmniote && !rs.carbHatchUsed && me.hp >= 1.5));
          if (readyToFight) {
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
  console.log(`=== 石炭纪第五关（2.0 演化博弈版）蒙特卡洛仿真测试（每策略 ${trials} 局）===\n`);
  for (const st of strategies) {
    let wins = 0;
    let miracles = 0;
    let c1 = 0, c2 = 0, c3 = 0, c4 = 0;
    const winRounds = [];
    const reasons = {};
    for (let i = 0; i < trials; i++) {
      const res = await playOne(st);
      if (res.outcome === "win") { wins++; winRounds.push(res.round); }
      if (res.outcome === "miracle") { miracles++; winRounds.push(res.round); }
      if (res.reached.c1) c1++;
      if (res.reached.c2) c2++;
      if (res.reached.c3) c3++;
      if (res.reached.c4) c4++;
      reasons[res.reason] = (reasons[res.reason] || 0) + 1;
    }
    const pct = (n) => ((n / trials) * 100).toFixed(1) + "%";
    const totalPass = wins + miracles;
    winRounds.sort((a, b) => a - b);
    const avgR = winRounds.length ? (winRounds.reduce((a, b) => a + b, 0) / winRounds.length).toFixed(1) : "-";
    console.log(`${st.name}`);
    console.log(`  总通关率: ${pct(totalPass)} (正史:${pct(wins)} / 奇迹:${pct(miracles)}) | 平均通关回合=${avgR} | 到达率: 选1=${pct(c1)} -> 选2=${pct(c2)} -> 选3=${pct(c3)} -> 选4=${pct(c4)}`);
    console.log(`  结局分布: ${Object.entries(reasons).map(([k, v]) => `${k}:${v}`).join(", ")}\n`);
  }
})();
