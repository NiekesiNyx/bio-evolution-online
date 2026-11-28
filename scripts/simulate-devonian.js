// Runs the Devonian Level 4 campaign state machine with seeded randomness and scripted player input.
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

let currentChoiceHandler = null;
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
      if (id === "sc-dev-win-exit" || id === "sc-dev-win-replay") return { onclick: null };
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

const strategies = [
  {
    name: "【正确策略A】稳健防御 + 优先捕食 + 四选全对",
    c1: "estuary", c2: "kidney", c3: "lung", c4: "limbs",
    dunkReact: "defend", competeDunk: false, useAmbush: false, skipFeed: false, shoreHunt: true, reproBelow: 3.0
  },
  {
    name: "【正确策略B】稳健防御 + 善用潜行伏击 + 四选全对",
    c1: "estuary", c2: "kidney", c3: "lung", c4: "limbs",
    dunkReact: "defend", competeDunk: false, useAmbush: true, skipFeed: false, shoreHunt: true, reproBelow: 2.5
  },
  {
    name: "【正确策略C】阶段一选绝地反击 + 四选全对",
    c1: "estuary", c2: "kidney", c3: "lung", c4: "limbs",
    dunkReact: "counter", competeDunk: false, useAmbush: false, skipFeed: false, shoreHunt: true, reproBelow: 3.0
  },
  {
    name: "【选错1-A】生境选蔚蓝深海（须在第2次选择前死）",
    c1: "deep", c2: "kidney", c3: "lung", c4: "limbs",
    dunkReact: "defend", competeDunk: false, useAmbush: false, skipFeed: false, shoreHunt: true, reproBelow: 3.0
  },
  {
    name: "【选错1-B】生境选近海浅滩（须在第2次选择前死）",
    c1: "shallows", c2: "kidney", c3: "lung", c4: "limbs",
    dunkReact: "defend", competeDunk: false, useAmbush: false, skipFeed: false, shoreHunt: true, reproBelow: 3.0
  },
  {
    name: "【选错1-D】生境选海底热泉（立刻死亡）",
    c1: "vent", c2: "kidney", c3: "lung", c4: "limbs",
    dunkReact: "defend", competeDunk: false, useAmbush: false, skipFeed: false, shoreHunt: true, reproBelow: 3.0
  },
  {
    name: "【选错2-B】生理急症选运动系统（立刻死亡）",
    c1: "estuary", c2: "locomotion", c3: "lung", c4: "limbs",
    dunkReact: "defend", competeDunk: false, useAmbush: false, skipFeed: false, shoreHunt: true, reproBelow: 3.0
  },
  {
    name: "【选错3-B】氧气革新选血红蛋白（立刻死亡）",
    c1: "estuary", c2: "kidney", c3: "hemoglobin", c4: "limbs",
    dunkReact: "defend", competeDunk: false, useAmbush: false, skipFeed: false, shoreHunt: true, reproBelow: 3.0
  },
  {
    name: "【选错4-B】食物来源选强化尾鳍（退水延迟死）",
    c1: "estuary", c2: "kidney", c3: "lung", c4: "tail_speed",
    dunkReact: "defend", competeDunk: false, useAmbush: false, skipFeed: false, shoreHunt: true, reproBelow: 3.0
  },
  {
    name: "【选错4-C】食物来源选底栖滤食（退水延迟死）",
    c1: "estuary", c2: "kidney", c3: "lung", c4: "benthic_crusher",
    dunkReact: "defend", competeDunk: false, useAmbush: false, skipFeed: false, shoreHunt: true, reproBelow: 3.0
  },
  {
    name: "【选错4-D】食物来源选钻泥夏眠（肺鱼延迟彩蛋）",
    c1: "estuary", c2: "kidney", c3: "lung", c4: "estivation",
    dunkReact: "defend", competeDunk: false, useAmbush: false, skipFeed: false, shoreHunt: true, reproBelow: 3.0
  },
  {
    name: "【错误打法1】阶段一主动对邓氏鱼发动种间竞争",
    c1: "estuary", c2: "kidney", c3: "lung", c4: "limbs",
    dunkReact: "defend", competeDunk: true, useAmbush: false, skipFeed: false, shoreHunt: true, reproBelow: 3.0
  },
  {
    name: "【错误打法2】阶段一面对邓氏鱼捕食从不防御",
    c1: "estuary", c2: "kidney", c3: "lung", c4: "limbs",
    dunkReact: "none", competeDunk: false, useAmbush: false, skipFeed: false, shoreHunt: true, reproBelow: 3.0
  },
  {
    name: "【错误打法3】全程不捕食（只靠繁殖与跳过）",
    c1: "estuary", c2: "kidney", c3: "lung", c4: "limbs",
    dunkReact: "defend", competeDunk: false, useAmbush: false, skipFeed: true, shoreHunt: false, reproBelow: 6.0
  },
  {
    name: "【错误打法4】上岸后不捕食陆生节肢动物",
    c1: "estuary", c2: "kidney", c3: "lung", c4: "limbs",
    dunkReact: "defend", competeDunk: false, useAmbush: false, skipFeed: false, shoreHunt: false, reproBelow: 3.0
  },
  {
    name: "【错误打法5】阶段二消极划水（不捕食回血，完不成阶段目标）",
    c1: "estuary", c2: "kidney", c3: "lung", c4: "limbs",
    dunkReact: "defend", competeDunk: false, useAmbush: false, skipFeed: false, slackStage2: true, shoreHunt: true, reproBelow: 3.0
  }
];

function playOne(strategy) {
  return new Promise((resolve) => {
    const run = Object.create(context.StoryCampaign);
    const ch = context.StoryCampaignShared.getChapter("devonian");
    const ledger = {
      unlocked_traits: ["primitive_spine", "lateral_line", "primitive_jaw", "teeth", "myelin", "paired_nostrils", "neck_joint", "paired_fins", "semicircular", "swim_bladder"],
      chapters: {}
    };
    const reached = { c1: false, c2: false, c3: false, c4: false, win: false };
    let ended = false;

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
      _showFailureScreen(reason, retryMode) {
        if (ended) return;
        ended = true;
        run.active = false;
        const key = (retryMode && retryMode.devFailureKey) || reason?.title || "fail";
        resolve({ outcome: "fail", reason: key, round: run.game.roundNum, reached });
      },
      _finishDevonianVictory: async function () {
        if (ended) return;
        ended = true;
        reached.win = true;
        run.active = false;
        resolve({ outcome: "win", reason: "victory", round: run.game.roundNum, reached });
      },
      _showCinemaHtml(html) {
        // Detect which choice modal is being shown and trigger the scripted button click
        fakeDomButtons.length = 0;
        const matches = [...String(html).matchAll(/data-dev-choice="([^"]+)"/g)].map(m => m[1]);
        if (matches.length) {
          let pick = matches[0];
          if (matches.includes("estuary")) {
            reached.c1 = true;
            pick = strategy.c1;
          } else if (matches.includes("kidney")) {
            reached.c2 = true;
            pick = strategy.c2;
          } else if (matches.includes("lung")) {
            reached.c3 = true;
            pick = strategy.c3;
          } else if (matches.includes("limbs")) {
            reached.c4 = true;
            pick = strategy.c4;
          }
          for (const key of matches) {
            const btn = { dataset: { devChoice: key }, onclick: null };
            fakeDomButtons.push(btn);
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
          const canMigrate = opts.some(o => o.value === "migrate");
          const para = run.game.players[0];
          const isHosted = para && para.alive && para.finalHostId === me.pid;
          if (isHosted && canMigrate && me.hp <= 3.5) {
            return Promise.resolve("migrate");
          }
          if (canRepro && !(strategy.slackStage2 && run.runState.devStage === 2) && (strategy.skipFeed || me.hp <= strategy.reproBelow)) {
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

          if (strategy.skipFeed || (strategy.slackStage2 && run.runState.devStage === 2)) {
            return Promise.resolve({ actionType: "end_turn" });
          }

          if (run.runState.devOnShore && !strategy.shoreHunt) {
            return Promise.resolve({ actionType: "end_turn" });
          }

          if (hasPred && run.runState.devAmbushArmed && run.runState.devAmbushArmed.activeRound === run.game.roundNum) {
            const tid = run.runState.devAmbushArmed.targetId;
            if (hasPred.validTargets.includes(tid)) {
              return Promise.resolve({ actionType: "animal_prey", targetId: tid });
            }
          }

          if (strategy.useAmbush && hasAmbush && me.hp >= 3.5 && run.runState.devStage >= 2 && hasAmbush.validTargets.length) {
            return Promise.resolve({ actionType: "stealth_ambush", targetId: hasAmbush.validTargets[0] });
          }

          if (run.runState.devOnShore) {
            const hunted = run.runState.devShoreSpeciesHunted || new Set();
            if (hasPred && hasPred.validTargets.length) {
              const unhunted = hasPred.validTargets.find(pid => !hunted.has(run.game.players[pid].species));
              const pickPid = unhunted != null ? unhunted : hasPred.validTargets[0];
              return Promise.resolve({ actionType: "animal_prey", targetId: pickPid });
            }
            if (hasCompete && hasCompete.validTargets.length && me.hp >= 2.5) {
              return Promise.resolve({ actionType: "compete", targetId: hasCompete.validTargets[0] });
            }
          }

          if (run.runState.devStage === 3 && run.runState.devHasLung && hasCompete && hasCompete.validTargets.length && me.hp >= 3.0) {
            return Promise.resolve({ actionType: "compete", targetId: hasCompete.validTargets[0] });
          }

          if (hasPred && hasPred.validTargets.length) {
            const sorted = [...hasPred.validTargets].sort((a, b) => run.game.players[b].hp - run.game.players[a].hp);
            return Promise.resolve({ actionType: "animal_prey", targetId: sorted[0] });
          }

          const para = run.game.players[0];
          if (hasClean && para && para.alive && para.finalHostId === me.pid) {
            return Promise.resolve({ actionType: "self_clean" });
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
  console.log(`=== 晚泥盆世第四关仿真测试（每策略 ${trials} 局）===\n`);
  for (const st of strategies) {
    let wins = 0;
    let c1 = 0, c2 = 0, c3 = 0, c4 = 0;
    const reasons = {};
    for (let i = 0; i < trials; i++) {
      const res = await playOne(st);
      if (res.outcome === "win") wins++;
      if (res.reached.c1) c1++;
      if (res.reached.c2) c2++;
      if (res.reached.c3) c3++;
      if (res.reached.c4) c4++;
      reasons[res.reason] = (reasons[res.reason] || 0) + 1;
    }
    const pct = (n) => ((n / trials) * 100).toFixed(1) + "%";
    console.log(`${st.name}`);
    console.log(`  胜率: ${pct(wins)} | 到达率: 选1=${pct(c1)} -> 选2=${pct(c2)} -> 选3=${pct(c3)} -> 选4=${pct(c4)}`);
    console.log(`  结局分布: ${Object.entries(reasons).map(([k, v]) => `${k}:${v}`).join(", ")}\n`);
  }
})();
