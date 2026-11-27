// Runs the browser campaign state machine with seeded randomness and scripted player input.
// Usage: node scripts/simulate-ordovician.js [trials] [round limits...]
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const trials = Number(process.argv[2] || 2000);
if (!Number.isSafeInteger(trials) || trials < 1) throw new Error("试验次数须为正整数");
const roundLimits = process.argv.slice(3).map(Number);
if (roundLimits.some(n => !Number.isSafeInteger(n) || n < 8)) {
  throw new Error("回合上限须为不小于 8 的整数");
}

const dir = path.resolve(__dirname, "../public/expansions/story-campaign");
let seed = 1;
const math = Object.create(Math);
math.random = () => {
  seed = (seed + 0x6D2B79F5) >>> 0;
  let word = Math.imul(seed ^ (seed >>> 15), seed | 1);
  word ^= word + Math.imul(word ^ (word >>> 7), word | 61);
  return ((word ^ (word >>> 14)) >>> 0) / 4294967296;
};
const context = vm.createContext({
  Math: math,
  fmtHp: String,
  document: {
    readyState: "loading",
    addEventListener() {},
    getElementById() {},
    body: { classList: { add() {} } }
  }
});
context.window = context;
for (const file of ["cambrian-level1.js", "ordovician-level2.js", "engine/campaign-shared.js", "engine/campaign-core.js", "engine/ordovician-engine.js", "campaign-engine.js"]) {
  vm.runInContext(fs.readFileSync(path.join(dir, file), "utf8"), context, { filename: file });
}

const strategies = [
  { name: "第3回合竞争 · 无共生 · 前期不繁殖", competeFrom: 3, reproduceRound: null },
  { name: "第3回合竞争 · 尝试共生 · 前期不繁殖", competeFrom: 3, symbiosis: true, reproduceRound: null },
  { name: "第3回合竞争 · 无共生 · 第2回合繁殖", competeFrom: 3, reproduceRound: 2 },
  { name: "第3回合竞争 · 尝试共生 · 第2回合繁殖", competeFrom: 3, symbiosis: true, reproduceRound: 2 },
  { name: "第4回合竞争 · 无共生 · 前期不繁殖", competeFrom: 4, reproduceRound: null },
  { name: "第4回合竞争 · 尝试共生 · 前期不繁殖", competeFrom: 4, symbiosis: true, reproduceRound: null },
  { name: "第4回合竞争 · 无共生 · 第2回合繁殖", competeFrom: 4, reproduceRound: 2 },
  { name: "第4回合竞争 · 尝试共生 · 第2回合繁殖", competeFrom: 4, symbiosis: true, reproduceRound: 2 },
  { name: "第4回合竞争 · 无共生 · 第3回合繁殖", competeFrom: 4 },
  { name: "第4回合竞争 · 尝试共生 · 第3回合繁殖", competeFrom: 4, symbiosis: true },
  { name: "第3回合只做似然竞争 · 第4回合主动竞争", competeFrom: 4, apparentFrom: 3 },
  { name: "第4回合竞争 · 全程防御", competeFrom: 4, defenseOnly: true },
  { name: "第1回合起竞争", competeFrom: 1 },
  { name: "只捕食和繁殖 · 反击兜底", competeFrom: Infinity },
  { name: "只捕食和繁殖 · 全程防御", competeFrom: Infinity, defenseOnly: true }
];

function play(strategy, level) {
  return new Promise((resolve, reject) => {
    const run = Object.create(context.StoryCampaign);
    Object.assign(run, { level, active: true, ledger: structuredClone(context.StoryCampaign.ledger) });
    run._resetRunState();
    run.game = run._buildFreshGame();
    const { players } = run.game;
    const me = players[level.playerPid];
    let lastSymbiosisRound = 0;
    let counters = 0;
    let roundsRunning = 0;
    const siegeRounds = new Map();
    const narrator = () => {};
    for (const name of [
      "_sleep", "_addLog", "_pushState", "_setHint", "_emitAction", "_emitBanner",
      "_showNarrativeModal", "_emitPredation", "_emitCompetition", "_shakeBoard",
      "_updateCampaignBar", "_decorateBoard", "_waitForOrdovicianArmorClick",
      "_playArmorBlockFx", "_playLateralLineFx", "_playIceAgeFx"
    ]) run[name] = narrator;
    run._showOrdovicianFourChoice = () => "B";
    const attackPlayer = run._resolveOrdovicianAttackOnPlayer;
    run._resolveOrdovicianAttackOnPlayer = (predator, ...args) => {
      if (players[1].alive && players[2].alive && !players[3].alive && !players[4].alive) {
        const round = run.game.roundNum;
        if (!siegeRounds.has(round)) siegeRounds.set(round, new Set());
        siegeRounds.get(round).add(predator.pid);
      }
      return attackPlayer.call(run, predator, ...args);
    };
    const finish = (outcome) => {
      run.active = false;
      const neighbors = players.slice(3, 5);
      const clearRound = neighbors.every(p => !p.alive) ? Math.max(...neighbors.map(p => p.deathRound)) : 0;
      const facedBoth = [...siegeRounds.values()].some(predators => predators.size === 2);
      resolve({ outcome, round: run.game.roundNum, clearRound, counters, facedBoth });
    };
    run._showFailureScreen = reason => finish(reason === level.copy.deathReasons.camerocerasSurvived ? "超时" : "死亡");
    run._triggerOrdovicianVictory = () => finish("胜利");
    const { reproduceRound = 3, competeFrom, apparentFrom = competeFrom } = strategy;
    run._waitPrompt = (prompt) => {
      const round = run.game.roundNum;
      const neighbors = players.slice(3, 5).filter(p => p.alive);
      const competing = round >= competeFrom;
      if (prompt.kind === "opening") {
        if (round === reproduceRound && !competing) return "reproduce";
        const canSkipFeeding = me.roundsSinceFed === 0;
        if (!neighbors.length || strategy.competeFrom === Infinity) {
          if (round >= 5 && canSkipFeeding && me.hp <= 4) return "reproduce";
        }
        return "skip";
      }
      if (prompt.kind === "action") {
        const enabled = type => prompt.options.find(o => o.type === type && o.enabled);
        const symbiosis = enabled("symbiosis_facultative");
        if (round <= 2 && strategy.symbiosis && lastSymbiosisRound !== round && symbiosis?.validTargets.includes(3)) {
          lastSymbiosisRound = round;
          return { actionType: symbiosis.type, targetId: 3 };
        }
        if (enabled("animal_prey")) return { actionType: "animal_prey", targetId: 6 };
        if (competing && enabled("compete")) {
          const partner = neighbors.find(p => p.pid === me.facultativePartnerId);
          const target = partner || neighbors.sort((a, b) => a.hp - b.hp)[0];
          return { actionType: "compete", targetId: target.pid };
        }
        return "end_turn";
      }
      if (prompt.options.some(o => o.value === "defend")) {
        const camAttacking = run.game.activePid === 1;
        const priorityHp = run.runState.iceAgeActive ? 2.5 : (camAttacking && players[2].alive ? 5 : 4);
        if (!neighbors.length && !strategy.defenseOnly && me.hp >= priorityHp && prompt.options.some(o => o.value === "counter")) {
          counters++;
          return "counter";
        }
        return "defend";
      }
      if (prompt.options.some(o => o.value === "skip")) {
        if (round < apparentFrom) return "skip";
        const available = neighbors.filter(p => prompt.options.some(o => o.value === String(p.pid)));
        available.sort((a, b) => a.hp - b.hp);
        return available.length ? String(available[0].pid) : "skip";
      }
      throw new Error(`Unhandled prompt: ${prompt.title}`);
    };

    const startRound = run._runOrdovicianRound;
    run._runOrdovicianRound = (...args) => {
      roundsRunning++;
      const task = startRound.apply(run, args);
      task.then(() => {
        roundsRunning--;
        if (roundsRunning === 0 && run.active) {
          reject(new Error(`第 ${run.game.roundNum} 回合结束后缺少下一回合或结算`));
        }
      }, reject);
      return task;
    };
    run._runOrdovicianRound(1);
  });
}

async function main() {
  const original = context.ORDOVICIAN_LEVEL_2;
  for (const limit of roundLimits.length ? roundLimits : [original.maxRounds]) {
    const level = { ...original, maxRounds: limit };
    console.log(`\n回合上限 ${limit} · 每种策略 ${trials} 局 · 种子 1–${trials}`);
    const table = [];
    for (const strategy of strategies) {
      const counts = { 胜利: 0, 死亡: 0, 超时: 0 };
      const wins = {};
      const cleared = {};
      let counters = 0;
      let facedBoth = 0;
      for (let i = 1; i <= trials; i++) {
        seed = i;
        const result = await play(strategy, level);
        counts[result.outcome]++;
        if (result.outcome === "胜利") wins[result.round] = (wins[result.round] || 0) + 1;
        if (result.clearRound) cleared[result.clearRound] = (cleared[result.clearRound] || 0) + 1;
        counters += result.counters;
        if (result.facedBoth) facedBoth++;
      }
      const pct = n => (100 * n / trials).toFixed(1) + "%";
      table.push({ 策略: strategy.name, 胜利: pct(counts.胜利), 死亡: pct(counts.死亡), 超时: pct(counts.超时),
        场均反击: (counters / trials).toFixed(1), 双猎手围攻: pct(facedBoth),
        "通关回合（局数）": JSON.stringify(wins), "清空食草回合（局数）": JSON.stringify(cleared) });
    }
    console.table(table);
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
