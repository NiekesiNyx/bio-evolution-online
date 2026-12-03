// Runs the Devonian Level 4 (2.0) campaign state machine with seeded randomness and scripted player input.
// Usage: node scripts/simulate-devonian.js [trials]
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const trials = Number(process.argv[2] || 1000);
if (!Number.isSafeInteger(trials) || trials < 1) throw new Error("试验次数须为正整数");

const dir = path.resolve(__dirname, "../public/expansions/story-campaign");
const jsDir = path.resolve(__dirname, "../public/js");
let seed = 42;
const math = Object.create(Math);
math.random = () => {
  seed = (seed + 0x6D2B79F5) >>> 0;
  let word = Math.imul(seed ^ (seed >>> 15), seed | 1);
  word ^= word + Math.imul(word ^ (word >>> 7), word | 61);
  return ((word ^ (word >>> 14)) >>> 0) / 4294967296;
};

const fakeDomButtons = [];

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
    getElementById(id) {
      if (id === "sc-dev-win-exit" || id === "sc-dev-win-replay" || id === "sc-dev-win-ledger") return { onclick: null };
      return null;
    },
    querySelectorAll(sel) {
      if (sel === "[data-dev-choice]") return fakeDomButtons;
      return [];
    },
    body: { classList: { add() {}, remove() {}, contains() { return false; } } }
  }
});
context.window = context;

vm.runInContext(fs.readFileSync(path.join(jsDir, "game-ids.js"), "utf8"), context, { filename: "game-ids.js" });
for (const file of [
  "cambrian-level1.js",
  "ordovician-level2.js",
  "silurian-level3.js",
  "devonian-level4.js",
  "campaign-shared.js",
  "campaign-core.js",
  "silurian-engine.js",
  "devonian-engine.js",
  "campaign-engine.js"
]) {
  vm.runInContext(fs.readFileSync(path.join(dir, file), "utf8"), context, { filename: file });
}

// Choice keys:
// C1: A=shallows(wrong), B=vent(egg), C=estuary(correct)
// C2: A=circulation(wrong), B=kidney(correct), C=egg_salt_mud(egg)
// C3: A=egg_hold_breath(egg), B=lung(correct), C=hemoglobin(wrong)
// C4: A=tail_speed(wrong), B=estivation(egg), C=limbs(correct)

const strategies = [
  {
    name: "【正史路线A】稳健防御 + 优先捕食 + 四选全对 (C-B-B-C)",
    c1: "C", c2: "B", c3: "B", c4: "C",
    dunkReact: "defend", competeDunk: false, useAmbush: false, skipFeed: false, shoreHunt: true, reproBelow: 3.0
  },
  {
    name: "【正史路线B】善用潜行伏击 + 四选全对 (C-B-B-C)",
    c1: "C", c2: "B", c3: "B", c4: "C",
    dunkReact: "defend", competeDunk: false, useAmbush: true, skipFeed: false, shoreHunt: true, reproBelow: 2.5
  },
  {
    name: "【单错1·礁潮游龙鱼】C1选近海浅滩 (A-B-B-C)",
    c1: "A", c2: "B", c3: "B", c4: "C",
    dunkReact: "defend", competeDunk: false, useAmbush: false, skipFeed: false, shoreHunt: true, reproBelow: 3.0
  },
  {
    name: "【单错2·尿素逆流鱼】C2选保尿素调节 (C-A-B-C)",
    c1: "C", c2: "A", c3: "B", c4: "C",
    dunkReact: "defend", competeDunk: false, useAmbush: false, skipFeed: false, shoreHunt: true, reproBelow: 3.0
  },
  {
    name: "【单错3·暗血汲氧鱼】C3选高亲和血红蛋白 (C-B-C-C)",
    c1: "C", c2: "B", c3: "C", c4: "C",
    dunkReact: "defend", competeDunk: false, useAmbush: true, skipFeed: false, shoreHunt: true, reproBelow: 3.0
  },
  {
    name: "【单错4·跃泥疾尾鱼】C4选强力尾鳍 (C-B-B-A)",
    c1: "C", c2: "B", c3: "B", c4: "A",
    dunkReact: "defend", competeDunk: false, useAmbush: false, skipFeed: false, shoreHunt: true, reproBelow: 3.0
  },
  {
    name: "【双错·潮汐潜行鱼】C1浅滩 + C3血红蛋白 (A-B-C-C)",
    c1: "A", c2: "B", c3: "C", c4: "C",
    dunkReact: "defend", competeDunk: false, useAmbush: true, skipFeed: false, shoreHunt: true, reproBelow: 3.0
  },
  {
    name: "【双错·潮汐潜行鱼】C2循环 + C3血红蛋白 (C-A-C-C)",
    c1: "C", c2: "A", c3: "C", c4: "C",
    dunkReact: "defend", competeDunk: false, useAmbush: true, skipFeed: false, shoreHunt: true, reproBelow: 3.0
  },
  {
    name: "【双错·逆潮奇鱼】C3血红蛋白 + C4强力尾鳍 (C-B-C-A)",
    c1: "C", c2: "B", c3: "C", c4: "A",
    dunkReact: "defend", competeDunk: false, useAmbush: true, skipFeed: false, shoreHunt: true, reproBelow: 3.0
  },
  {
    name: "【三错·逆潮奇鱼】C1+C2+C3全错 (A-A-C-C)",
    c1: "A", c2: "A", c3: "C", c4: "C",
    dunkReact: "defend", competeDunk: false, useAmbush: true, skipFeed: false, shoreHunt: true, reproBelow: 3.0
  },
  {
    name: "【四错全错·泥盆纪逆潮奇鱼】A-A-C-A",
    c1: "A", c2: "A", c3: "C", c4: "A",
    dunkReact: "defend", competeDunk: false, useAmbush: true, skipFeed: false, shoreHunt: true, reproBelow: 3.0
  },
  {
    name: "【彩蛋1B】海底火山热泉（即死）",
    c1: "B", c2: "B", c3: "B", c4: "C",
    dunkReact: "defend", competeDunk: false, useAmbush: false, skipFeed: false, shoreHunt: true, reproBelow: 3.0
  },
  {
    name: "【彩蛋2C】狂吞河底咸泥（即死）",
    c1: "C", c2: "C", c3: "B", c4: "C",
    dunkReact: "defend", competeDunk: false, useAmbush: false, skipFeed: false, shoreHunt: true, reproBelow: 3.0
  },
  {
    name: "【彩蛋3A】紧闭鳃盖憋气（即死）",
    c1: "C", c2: "B", c3: "A", c4: "C",
    dunkReact: "defend", competeDunk: false, useAmbush: false, skipFeed: false, shoreHunt: true, reproBelow: 3.0
  },
  {
    name: "【彩蛋4B】钻泥结茧休眠·睡美鱼（即死）",
    c1: "C", c2: "B", c3: "B", c4: "B",
    dunkReact: "defend", competeDunk: false, useAmbush: false, skipFeed: false, shoreHunt: true, reproBelow: 3.0
  },
  {
    name: "【错误打法】阶段一主动对邓氏鱼种间竞争",
    c1: "C", c2: "B", c3: "B", c4: "C",
    dunkReact: "defend", competeDunk: true, useAmbush: false, skipFeed: false, shoreHunt: true, reproBelow: 3.0
  },
  {
    name: "【错误打法】上岸后不捕食陆生节肢动物",
    c1: "C", c2: "B", c3: "B", c4: "C",
    dunkReact: "defend", competeDunk: false, useAmbush: false, skipFeed: false, shoreHunt: false, reproBelow: 3.0
  }
];

function playOne(strategy) {
  return new Promise((resolve) => {
    const run = Object.create(context.StoryCampaign);
    const ch = context.StoryCampaignShared.getChapter("devonian");
    const ledger = {
      unlocked_traits: ["primitive_spine", "lateral_line", "secondary_jaw", "teeth", "myelin", "paired_nostrils", "neck_joint", "paired_fins", "semicircular", "swim_bladder"],
      chapters: {}
    };
    const reached = { c1: false, c2: false, c3: false, c4: false, win: false, miracle: null };
    let ended = false;
    let choiceStep = 0;

    Object.assign(run, {
      level: ch.level,
      active: true,
      rev: 1,
      ledger,
      checkpoints: {},
      runState: ch.createRunState(run),
      _sleep: () => Promise.resolve(),
      _pushState() {},
      _addLog() {},
      _emitBanner() {},
      _emitPredation() {},
      _emitCompetition() {},
      _emitAction() {},
      _shakeBoard() {},
      _refreshLobbyChapters() {},
      _hideCinema() {},
      _showNarrativeModal: () => Promise.resolve(),
      _showDevScienceModal: () => Promise.resolve(),
      _showCardCalloutQueue: () => Promise.resolve(),
      _showFailureScreen(reason, retryMode) {
        if (ended) return;
        ended = true;
        run.active = false;
        const key = (retryMode && retryMode.devFailureKey) || reason?.title || "fail";
        resolve({ outcome: "fail", reason: key, round: run.game.roundNum, reached });
      },
      _showMiracleVictoryScreen(miracle) {
        if (ended) return;
        ended = true;
        reached.win = true;
        reached.miracle = miracle ? miracle.speciesName : "miracle";
        run.active = false;
        resolve({ outcome: "miracle", reason: reached.miracle, round: run.game.roundNum, reached });
      },
      _finishDevonianVictory: async function () {
        if (ended) return;
        ended = true;
        reached.win = true;
        run.active = false;
        resolve({ outcome: "win", reason: "canonical_win", round: run.game.roundNum, reached });
      },
      _showCinemaHtml(html) {
        fakeDomButtons.length = 0;
        const matches = [...String(html).matchAll(/data-dev-choice="([^"]+)"/g)].map(m => m[1]);
        if (matches.length) {
          choiceStep += 1;
          let pick = matches[0];
          if (choiceStep === 1) { reached.c1 = true; pick = strategy.c1; }
          else if (choiceStep === 2) { reached.c2 = true; pick = strategy.c2; }
          else if (choiceStep === 3) { reached.c3 = true; pick = strategy.c3; }
          else if (choiceStep === 4) { reached.c4 = true; pick = strategy.c4; }
          for (const key of matches) {
            fakeDomButtons.push({ dataset: { devChoice: key }, onclick: null });
          }
          queueMicrotask(() => {
            const targetBtn = fakeDomButtons.find(b => b.dataset.devChoice === pick);
            if (targetBtn && typeof targetBtn.onclick === "function") targetBtn.onclick();
          });
        }
      },
      _waitPrompt(promptObj) {
        const me = run.game.players[ch.level.playerPid];
        const opts = promptObj.options || [];
        if (promptObj.kind === "modal") {
          return Promise.resolve(strategy.dunkReact);
        }
        if (promptObj.kind === "opening") {
          const canRepro = opts.some(o => o.value === "reproduce");
          if (canRepro && (strategy.skipFeed || me.hp <= strategy.reproBelow)) {
            return Promise.resolve("reproduce");
          }
          return Promise.resolve("skip");
        }
        if (promptObj.kind === "action") {
          const hasCompete = opts.find(o => o.type === "compete" && o.enabled);
          const hasPred = opts.find(o => o.type === "animal_prey" && o.enabled);
          const hasAmbush = opts.find(o => o.type === "stealth_ambush" && o.enabled);
          const hasClean = opts.find(o => o.type === "self_clean" && o.enabled);

          if (strategy.competeDunk && run.runState.devStage === 1 && run.runState.devBranch === "ocean" && hasCompete && hasCompete.validTargets.length) {
            return Promise.resolve({ actionType: "compete", targetId: hasCompete.validTargets[0] });
          }

          if (strategy.skipFeed) return Promise.resolve({ actionType: "end_turn" });
          if (run.runState.devOnShore && !strategy.shoreHunt) return Promise.resolve({ actionType: "end_turn" });

          const para = run.game.players[0];
          if (hasClean && para && para.alive && para.finalHostId === me.pid && me.hp <= 4.0) {
            return Promise.resolve({ actionType: "self_clean" });
          }

          if (hasPred && run.runState.devAmbushArmed && run.runState.devAmbushArmed.activeRound === run.game.roundNum) {
            const tid = run.runState.devAmbushArmed.targetId;
            if (hasPred.validTargets.includes(tid)) {
              return Promise.resolve({ actionType: "animal_prey", targetId: tid });
            }
          }

          if (strategy.useAmbush && hasAmbush && me.hp >= 3.5 && run.runState.devStage >= 2 && hasAmbush.validTargets.length) {
            const sorted = [...hasAmbush.validTargets].sort((a, b) => run.game.players[b].hp - run.game.players[a].hp);
            return Promise.resolve({ actionType: "stealth_ambush", targetId: sorted[0] });
          }

          if (run.runState.devOnShore) {
            const hunted = run.runState.devShoreSpeciesHunted || new Set();
            if (hasPred && hasPred.validTargets.length) {
              const unhunted = hasPred.validTargets.find(pid => !hunted.has(run.game.players[pid].species));
              const pickPid = unhunted != null ? unhunted : hasPred.validTargets[0];
              return Promise.resolve({ actionType: "animal_prey", targetId: pickPid });
            }
            if (hasCompete && hasCompete.validTargets.length && me.hp >= 3.0) {
              return Promise.resolve({ actionType: "compete", targetId: hasCompete.validTargets[0] });
            }
          }

          if (run.runState.devStage === 3 && run.runState.devO2Choice && hasCompete && hasCompete.validTargets.length && me.hp >= 3.0) {
            return Promise.resolve({ actionType: "compete", targetId: hasCompete.validTargets[0] });
          }

          if (hasPred && hasPred.validTargets.length) {
            const sorted = [...hasPred.validTargets].sort((a, b) => run.game.players[b].hp - run.game.players[a].hp);
            return Promise.resolve({ actionType: "animal_prey", targetId: sorted[0] });
          }

          return Promise.resolve({ actionType: "end_turn" });
        }
        return Promise.resolve("end_turn");
      }
    });

    run.game = run._buildFreshGame();
    run._runDevonianRound(1).catch(err => {
      if (!ended) {
        ended = true;
        resolve({ outcome: "error", reason: String(err), round: run.game?.roundNum || 0, reached });
      }
    });
  });
}

(async () => {
  console.log(`=== 泥盆纪第四关（2.0 演化博弈版）蒙特卡洛仿真测试（每策略 ${trials} 局）===\n`);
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
    const p95R = winRounds.length ? winRounds[Math.min(winRounds.length - 1, Math.floor(winRounds.length * 0.95))] : "-";
    const maxR = winRounds.length ? winRounds[winRounds.length - 1] : "-";
    console.log(`${st.name}`);
    console.log(`  总通关率: ${pct(totalPass)} (正史:${pct(wins)} / 奇迹:${pct(miracles)}) | 通关回合 avg=${avgR} p95=${p95R} max=${maxR} | 到达率: 选1=${pct(c1)} -> 选2=${pct(c2)} -> 选3=${pct(c3)} -> 选4=${pct(c4)}`);
    console.log(`  结局分布: ${Object.entries(reasons).map(([k, v]) => `${k}:${v}`).join(", ")}\n`);
  }
})();
