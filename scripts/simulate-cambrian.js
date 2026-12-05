// Runs the refactored Cambrian campaign state machine with seeded randomness.
// Usage: node scripts/simulate-cambrian.js [trials]
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const trials = Number(process.argv[2] || 1000);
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
  escapeHtml: s => String(s),
  document: {
    readyState: "loading",
    addEventListener() {},
    getElementById() { return null; },
    querySelectorAll() { return []; },
    body: { classList: { add() {}, remove() {} } }
  }
});
context.window = context;

for (const file of ["cambrian-level1.js", "campaign-shared.js", "campaign-core.js", "cambrian-engine.js", "campaign-engine.js"]) {
  vm.runInContext(fs.readFileSync(path.join(dir, file), "utf8"), context, { filename: file });
}

const routes = [
  { name: "正史路线 (B脊索 + C肌节尾鳍)", c1: "B", c2: "C" },
  { name: "单错一 (A胶膜 + C肌节尾鳍)", c1: "A", c2: "C" },
  { name: "单错二 (B脊索 + B底栖钻沙)", c1: "B", c2: "B" },
  { name: "双错路线 (A胶膜 + B底栖钻沙)", c1: "A", c2: "B" },
  { name: "正史 + 开局挑起竞争", c1: "B", c2: "C", competeR1: true }
];

function play(route) {
  return new Promise((resolve, reject) => {
    const run = Object.create(context.StoryCampaign);
    const level = context.CAMBRIAN_LEVEL_1;
    Object.assign(run, {
      level,
      activeChapter: context.StoryCampaignShared.getChapter("cambrian"),
      active: true,
      checkpoints: {},
      ledger: structuredClone(context.StoryCampaign.ledger)
    });
    run._resetRunState();
    run.game = run._buildFreshGame();
    const me = run.game.players[level.playerPid];

    const noop = () => {};
    for (const fn of [
      "_sleep", "_addLog", "_pushState", "_setHint", "_emitAction", "_emitBanner",
      "_showNarrativeModal", "_emitPredation", "_emitCompetition", "_shakeBoard",
      "_updateCampaignBar", "_decorateBoard", "_waitForNotochordClick",
      "_playNotochordDashFx", "_refreshLobbyChapters"
    ]) run[fn] = noop;

    let finished = false;
    const done = (outcome, miracleId = null) => {
      if (finished) return;
      finished = true;
      run.active = false;
      resolve({ outcome, miracleId, round: run.game.roundNum });
    };

    run._showCambrianChoiceModal = (spec) => spec.id === "c1_support" ? route.c1 : route.c2;
    run._showFailureScreen = () => done("死亡");
    run._triggerVictory = () => done("正史胜利");
    run._showMiracleVictoryScreen = (m) => done("演化奇迹", m.id);

    run._waitPrompt = (prompt) => {
      const r = run.game.roundNum;
      if (prompt.kind === "opening") {
        // Smart survival: reproduce if we won't starve (roundsSinceFed === 0) and hp <= 4.0
        if (r === 1) return route.competeR1 ? "skip" : "reproduce";
        if (me.roundsSinceFed === 0 && me.hp <= 4.0) return "reproduce";
        return "skip";
      }
      if (prompt.kind === "action") {
        const enabled = t => prompt.options.find(o => o.type === t && o.enabled);
        if (route.competeR1 && r === 1 && enabled("compete")) {
          return { actionType: "compete", targetId: 3 };
        }
        if (enabled("animal_prey")) {
          return { actionType: "animal_prey", targetId: 6 };
        }
        return "end_turn";
      }
      if (prompt.options.some(o => o.value === "refuse")) return "refuse";
      if (prompt.options.some(o => o.value === "skip")) {
        const target = prompt.options.find(o => o.value !== "skip");
        return target ? target.value : "skip";
      }
      return prompt.options[0].value;
    };

    run._runRound(1).catch(reject);
  });
}

async function main() {
  console.log(`\n寒武纪蒙特卡洛模拟（每路线 ${trials} 局）`);
  const rows = [];
  for (const route of routes) {
    const counts = { 正史胜利: 0, 演化奇迹: 0, 死亡: 0 };
    for (let i = 1; i <= trials; i++) {
      seed = i * 17 + 3;
      const res = await play(route);
      counts[res.outcome]++;
    }
    const pct = n => (100 * n / trials).toFixed(1) + "%";
    rows.push({
      路线: route.name,
      正史胜利: pct(counts.正史胜利),
      演化奇迹: pct(counts.演化奇迹),
      总胜率: pct(counts.正史胜利 + counts.演化奇迹),
      死亡: pct(counts.死亡)
    });
  }
  console.table(rows);
}

main().catch(err => {
  console.error(err);
  process.exitCode = 1;
});
