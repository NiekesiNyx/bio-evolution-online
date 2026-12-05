// Runs the refactored Ordovician campaign state machine across all 8 valid choice routes.
// Usage: node scripts/simulate-ordovician.js [trials]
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

for (const file of ["cambrian-level1.js", "ordovician-level2.js", "campaign-shared.js", "campaign-core.js", "ordovician-engine.js", "campaign-engine.js"]) {
  vm.runInContext(fs.readFileSync(path.join(dir, file), "utf8"), context, { filename: file });
}

const routes = [
  { name: "正史路线 (C骨甲 + B硬扛 + C侧线)", c1: "C", r4: "B", c2: "C" },
  { name: "单错一 (A棘刺 + B硬扛 + C侧线)", c1: "A", r4: "B", c2: "C" },
  { name: "单错二 (C骨甲 + A迂回 + C侧线)", c1: "C", r4: "A", c2: "C" },
  { name: "单错三 (C骨甲 + B硬扛 + B大眼)", c1: "C", r4: "B", c2: "B" },
  { name: "双错一 (A棘刺 + A迂回 + C侧线)", c1: "A", r4: "A", c2: "C" },
  { name: "双错二 (A棘刺 + B硬扛 + B大眼)", c1: "A", r4: "B", c2: "B" },
  { name: "双错三 (C骨甲 + A迂回 + B大眼)", c1: "C", r4: "A", c2: "B" },
  { name: "全错线 (A棘刺 + A迂回 + B大眼)", c1: "A", r4: "A", c2: "B" }
];

function play(route) {
  return new Promise((resolve, reject) => {
    const run = Object.create(context.StoryCampaign);
    const level = context.ORDOVICIAN_LEVEL_2;
    Object.assign(run, {
      level,
      activeChapter: context.StoryCampaignShared.getChapter("ordovician"),
      active: true,
      checkpoints: {},
      ledger: structuredClone(context.StoryCampaign.ledger)
    });
    run._resetRunState();
    run.game = run._buildFreshGame();
    const { players } = run.game;
    const me = players[level.playerPid];
    let lastSymbiosisRound = 0;

    const noop = () => {};
    for (const fn of [
      "_sleep", "_addLog", "_pushState", "_setHint", "_emitAction", "_emitBanner",
      "_showNarrativeModal", "_emitPredation", "_emitCompetition", "_shakeBoard",
      "_updateCampaignBar", "_decorateBoard", "_waitForOrdovicianArmorClick",
      "_playArmorBlockFx", "_playLateralLineFx", "_playIceAgeFx", "_refreshLobbyChapters"
    ]) run[fn] = noop;

    let finished = false;
    const done = (outcome, miracleId = null) => {
      if (finished) return;
      finished = true;
      run.active = false;
      resolve({ outcome, miracleId, round: run.game.roundNum });
    };

    run._showOrdChoiceModal = (spec) => {
      if (spec.id === "c1_armor") return route.c1;
      if (spec.id === "r4_raid") return route.r4;
      if (spec.id === "c2_sense") return route.c2;
      return spec.options[0].key;
    };
    run._showFailureScreen = (reason) => done(reason === level.copy.deathReasons.camerocerasSurvived ? "超时" : "死亡");
    run._triggerOrdovicianVictory = () => done("正史胜利");
    run._showMiracleVictoryScreen = (m) => done("演化奇迹", m.id);

    run._waitPrompt = (prompt) => {
      const round = run.game.roundNum;
      const neighbors = players.slice(3, 5).filter(p => p.alive);
      const competing = round >= 4;
      if (prompt.kind === "opening") {
        if (round === 3 && !competing) return "reproduce";
        const canSkipFeeding = me.roundsSinceFed === 0;
        if (!neighbors.length && round >= 5 && canSkipFeeding && me.hp <= 4) return "reproduce";
        if (round >= 6 && canSkipFeeding && me.hp <= 2.5) return "reproduce";
        return "skip";
      }
      if (prompt.kind === "action") {
        const enabled = t => prompt.options.find(o => o.type === t && o.enabled);
        const symbiosis = enabled("symbiosis_facultative");
        if (round <= 2 && lastSymbiosisRound !== round && symbiosis?.validTargets.includes(3)) {
          lastSymbiosisRound = round;
          return { actionType: symbiosis.type, targetId: 3 };
        }
        if (enabled("animal_prey")) return { actionType: "animal_prey", targetId: 6 };
        if (competing && enabled("compete") && me.hp >= 2.0) {
          const partner = neighbors.find(p => p.pid === me.facultativePartnerId);
          const target = partner || neighbors.sort((a, b) => a.hp - b.hp)[0];
          return { actionType: "compete", targetId: target.pid };
        }
        return "end_turn";
      }
      if (prompt.options.some(o => o.value === "defend")) {
        const camAttacking = run.game.activePid === 1;
        const priorityHp = run.runState.iceAgeActive ? 2.5 : (camAttacking && players[2].alive ? 5 : 4);
        if (!neighbors.length && me.hp >= priorityHp && prompt.options.some(o => o.value === "counter")) {
          return "counter";
        }
        return "defend";
      }
      if (prompt.options.some(o => o.value === "skip")) {
        if (round < 4) return "skip";
        const available = neighbors.filter(p => prompt.options.some(o => o.value === String(p.pid)));
        available.sort((a, b) => a.hp - b.hp);
        return available.length ? String(available[0].pid) : "skip";
      }
      return prompt.options[0].value;
    };

    run._runOrdovicianRound(1).catch(reject);
  });
}

async function main() {
  console.log(`\n奥陶纪全路线蒙特卡洛模拟（每路线 ${trials} 局）`);
  const rows = [];
  for (const route of routes) {
    const counts = { 正史胜利: 0, 演化奇迹: 0, 死亡: 0, 超时: 0 };
    for (let i = 1; i <= trials; i++) {
      seed = i * 29 + 7;
      const res = await play(route);
      counts[res.outcome]++;
    }
    const pct = n => (100 * n / trials).toFixed(1) + "%";
    rows.push({
      路线: route.name,
      正史胜利: pct(counts.正史胜利),
      演化奇迹: pct(counts.演化奇迹),
      死亡: pct(counts.死亡),
      超时: pct(counts.超时)
    });
  }
  console.table(rows);
}

main().catch(err => {
  console.error(err);
  process.exitCode = 1;
});
