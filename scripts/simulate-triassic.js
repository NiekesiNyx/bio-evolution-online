// ============================================================================
// 三叠纪双分支（7a 合弓纲线 / 7b 蜥形纲线）2.0 演化博弈蒙特卡洛真实引擎模拟器
// 运行：node scripts/simulate-triassic.js [trials]
// ============================================================================
"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const trials = Number(process.argv[2] || 1000);
const root = path.resolve(__dirname, "..");
const scDir = path.join(root, "public", "expansions", "story-campaign");

function loadIntoSandbox(sandbox, filePath) {
  const code = fs.readFileSync(filePath, "utf8");
  vm.runInContext(code, sandbox, { filename: filePath });
}

function createHarness() {
  const chapters = {};
  const ledgerStore = {};
  const StoryCampaign = {
    active: false,
    ledger: ledgerStore,
    _sleep: () => Promise.resolve(),
    _addLog: () => {},
    _pushState: () => {},
    _emitAction: () => {},
    _emitPredation: () => {},
    _emitCompetition: () => {},
    _emitBanner: () => {},
    _ensureDomScaffold: () => {},
    _hideCinema: () => {},
    _showCinemaHtml: () => {},
    _playIntroSlide: () => {},
    openLobby: () => {},
    openCollection: () => {},
    _prepareChapterStart(id) {
      this.chapterId = id;
      this.activeChapter = chapters[id];
      this.level = chapters[id].level;
      this.runState = chapters[id].createRunState();
      this.checkpoints = {};
      this.active = true;
      this.game = {
        roundNum: 1,
        activePid: 0,
        myPrompt: null,
        players: JSON.parse(JSON.stringify(this.level.roster)).map(p => ({
          ...p,
          alive: true,
          roundsSinceFed: 0
        }))
      };
    }
  };

  const StoryCampaignShared = {
    AI_CARNIVORE_MS: 0,
    AI_HERBIVORE_MS: 0,
    AI_PARASITE_RESULT_MS: 0,
    safeSound: () => {},
    escapeHtml: (s) => String(s || ""),
    buildSceneHtml: () => "",
    buildScienceBoxHtml: () => "",
    buildChoiceOptionHtml: () => "",
    getChapterLedger: (ledger, id) => {
      if (!ledger[id]) ledger[id] = { attempts: 0, cleared: false, notes: [], choices: [], miracles: [] };
      return ledger[id];
    },
    saveLedger: () => {},
    registerChapter: (plugin) => { chapters[plugin.id] = plugin; },
    getChapter: (id) => chapters[id]
  };

  const sandbox = vm.createContext({
    window: {},
    Math,
    JSON,
    Set,
    Map,
    Array,
    Object,
    Number,
    String,
    Boolean,
    Promise,
    console,
    setTimeout: (fn) => { fn(); return 0; },
    setInterval: () => 0,
    clearInterval: () => {}
  });
  sandbox.window = sandbox;
  sandbox.StoryCampaign = StoryCampaign;
  sandbox.StoryCampaignShared = StoryCampaignShared;

  loadIntoSandbox(sandbox, path.join(root, "public", "js", "game-ids.js"));
  loadIntoSandbox(sandbox, path.join(scDir, "triassic-synapsid-level7a.js"));
  loadIntoSandbox(sandbox, path.join(scDir, "triassic-sauropsid-level7b.js"));
  loadIntoSandbox(sandbox, path.join(scDir, "triassic-engine.js"));

  return { sandbox, StoryCampaign, chapters };
}

async function runOneGame(chapterId, policy) {
  const { StoryCampaign, chapters } = createHarness();
  const plugin = chapters[chapterId];
  const level = plugin.level;
  let outcome = { type: "fail", failId: null, miracleId: null, round: 0 };

  StoryCampaign._triPlayFx = async () => {};
  StoryCampaign._triHurtFlashAndPause = async () => {};
  StoryCampaign._triShowStoryModal = async () => "ok";

  StoryCampaign._triRunChoice = async function (lvl, choiceSpec) {
    const pickKey = policy.choices[choiceSpec.key] || choiceSpec.correctKey;
    const picked = choiceSpec.options.find(o => o.key === pickKey) || choiceSpec.options[0];
    const rs = this.runState;
    const me = this.game.players[lvl.playerPid];
    if (picked.role === "egg") {
      outcome = { type: "egg", failId: picked.noteId || `${choiceSpec.key}_${picked.key}`, miracleId: null, round: this.game.roundNum };
      this.active = false;
      return null;
    }
    rs.triChoices[choiceSpec.key] = picked.key;
    rs.triPickedTraits.push(picked.traitId);
    if (picked.traitId === "syn_q1_C" || picked.traitId === "sau_q4_C") {
      me.traits = me.traits.filter(t => t.id !== "keratin_scales");
    }
    if (picked.traitId === "syn_q1_A") {
      me.traits = me.traits.filter(t => t.id !== "burrow_whiskers");
    }
    if (picked.key !== choiceSpec.correctKey && !rs.triFirstWrongCp) {
      rs.triFirstWrongCp = choiceSpec.cpKey;
      rs.triFirstWrongKey = choiceSpec.key;
      rs.triFirstWrongOpt = picked.key;
    }
    return picked;
  };

  StoryCampaign._triggerFailure = function (cfg) {
    outcome = { type: "fail", failId: cfg.reason, miracleId: null, round: this.game.roundNum };
    this.active = false;
  };
  StoryCampaign._showMiracleVictoryScreen = function (miracle) {
    outcome = { type: "miracle", failId: null, miracleId: miracle ? miracle.speciesName : "unknown", round: this.game.roundNum };
    this.active = false;
  };
  StoryCampaign._triTriggerVictory = async function () {
    outcome = { type: "win", failId: null, miracleId: null, round: this.game.roundNum };
    this.active = false;
  };

  StoryCampaign._waitPrompt = async function (prompt) {
    const me = this.game.players[level.playerPid];
    const rs = this.runState;
    const r = this.game.roundNum;
    if (prompt.kind === "modal") {
      return policy.useEgg === false ? { value: "skip" } : { value: "hatch" };
    }
    if (prompt.kind === "opening") {
      const vals = prompt.options.map(o => o.value);
      if (chapterId === "triassic_synapsid") {
        // Dawn burrow prompt (emerge vs burrow)
        if (vals.includes("burrow") && vals.includes("emerge")) {
          const isMound = rs.triPickedTraits.includes("syn_q4_A");
          // If nurturing or mound pending, burrow to stay safe! Otherwise burrow unless needing mound repro on day or HP <= 2.5
          if (rs.triNurturePending || rs.triMoundPending) return { value: "burrow" };
          if (isMound && r >= 20 && (rs.triMoundGenCount || 0) < 3 && rs.triReproCd === 0 && !rs.triPendingRepro && me.hp >= 2.5) {
            return { value: "emerge" };
          }
          if (me.hp <= 5.5) return { value: "burrow" };
          return { value: "emerge" };
        }
        const isMound = rs.triPickedTraits.includes("syn_q4_A");
        if (isMound && r >= 20 && vals.includes("reproduce") && (rs.triMoundGenCount || 0) < 3 && me.hp >= 2) {
          return { value: "reproduce" };
        }
        if (vals.includes("nurture") && rs.triNurtureCount < 3) return { value: "nurture" };
        if (vals.includes("reproduce") && me.hp <= 3.5 && (!rs.triIsNight || rs.triNurtureCount >= 3)) return { value: "reproduce" };
        return { value: "skip" };
      } else {
        if (vals.includes("reproduce") && me.hp <= 3.5 && !rs.triFinalPhase) return { value: "reproduce" };
        if (vals.includes("reproduce") && rs.triFinalPhase && me.hp <= 3) return { value: "reproduce" };
        return { value: "skip" };
      }
    }
    if (prompt.kind === "action") {
      const opts = prompt.options;
      const find = (t) => opts.find(o => o.type === t && o.enabled);

      if (chapterId === "triassic_synapsid") {
        const prey = find("animal_prey");
        const aqua = find("aquatic_forage");
        if (prey && prey.validTargets.length) {
          const tgt = prey.validTargets.includes(5) && rs.triIsNight ? 5 : prey.validTargets[0];
          return { actionType: "animal_prey", targetId: tgt };
        }
        if (aqua) return { actionType: "aquatic_forage" };
        return { actionType: "end_turn" };
      } else {
        const prey = find("animal_prey");
        const browse = find("plant_browse");
        if (rs.triFinalPhase) {
          if (me.hp <= 4.5) {
            if (prey && prey.validTargets.length) {
              const bestH = prey.validTargets.find(id => id !== 5) ?? prey.validTargets[0];
              return { actionType: "animal_prey", targetId: bestH };
            }
            if (browse && browse.validTargets.length) return { actionType: "plant_browse", targetId: browse.validTargets[0] };
          }
          const comp = find("compete");
          if (comp && me.hp >= 2.5) return { actionType: "compete", targetId: 1 };
          if (browse && browse.validTargets.length) return { actionType: "plant_browse", targetId: browse.validTargets[0] };
          if (prey && prey.validTargets.length) return { actionType: "animal_prey", targetId: prey.validTargets[0] };
          return { actionType: "end_turn" };
        }
        // Active mid-game (R14-R20): if not passive mode and Postosuchus HP >= our HP (and we have >= 4.5 HP), actively compete to push it down!
        const posto = this.game.players[1];
        const compMid = find("compete");
        if (policy.mode !== "passive_heal" && r >= 14 && r <= 20 && !rs.triSurpassAchieved && posto && posto.alive && posto.hp >= me.hp - 0.5 && me.hp >= 4 && compMid) {
          return { actionType: "compete", targetId: 1 };
        }
        if (prey && prey.validTargets.length) {
          const nonBurrow = prey.validTargets.find(id => id !== 5);
          if (nonBurrow !== undefined) return { actionType: "animal_prey", targetId: nonBurrow };
        }
        if (browse && browse.validTargets.length) return { actionType: "plant_browse", targetId: browse.validTargets[0] };
        if (prey && prey.validTargets.length) return { actionType: "animal_prey", targetId: prey.validTargets[0] };
        return { actionType: "end_turn" };
      }
    }
    return { actionType: "end_turn" };
  };

  StoryCampaign._prepareChapterStart(chapterId);
  await StoryCampaign._triRunRound(level);
  return outcome;
}

async function bench(chapterId, label, policy, runs = trials) {
  let wins = 0, mirs = 0, eggs = 0;
  const fails = {}, mirNames = {};
  let sumRound = 0;
  for (let i = 0; i < runs; i++) {
    const res = await runOneGame(chapterId, policy);
    if (res.type === "win") wins += 1;
    else if (res.type === "miracle") {
      mirs += 1;
      mirNames[res.miracleId] = (mirNames[res.miracleId] || 0) + 1;
    } else if (res.type === "egg") {
      eggs += 1;
      fails[res.failId] = (fails[res.failId] || 0) + 1;
    } else {
      fails[res.failId] = (fails[res.failId] || 0) + 1;
    }
    sumRound += res.round;
  }
  const totalPass = (((wins + mirs) / runs) * 100).toFixed(1);
  const wPct = ((wins / runs) * 100).toFixed(1);
  const mPct = ((mirs / runs) * 100).toFixed(1);
  const avgR = (sumRound / runs).toFixed(1);
  const mirStr = Object.entries(mirNames).map(([k, v]) => `${k}:${v}`).join(", ");
  const failStr = Object.entries(fails).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, v]) => `${k}:${v}`).join(", ");
  console.log(`[${chapterId}] ${label.padEnd(32)} => Pass: ${totalPass}% (正史:${wPct}% 奇迹:${mPct}%) | avgR:${avgR} | mir:[${mirStr || "-"}] | topFails:[${failStr || "-"}]`);
}

(async () => {
  console.log(`=== 7a 三叠纪合弓纲线 蒙特卡洛模拟（每路线 ${trials} 局） ===`);
  const synOpt = { q1: "C", q2: "C", q3: "A", q4: "B" };
  await bench("triassic_synapsid", "正史(C,C,A,B)", { choices: synOpt });
  await bench("triassic_synapsid", "正史不用羊膜卵", { choices: synOpt, useEgg: false });
  await bench("triassic_synapsid", "单错 Q1=A (大型惯性恒温)", { choices: { ...synOpt, q1: "A" } });
  await bench("triassic_synapsid", "单错 Q2=B (夜视热感)", { choices: { ...synOpt, q2: "B" } });
  await bench("triassic_synapsid", "单错 Q3=B (扁尾蹼足)", { choices: { ...synOpt, q3: "B" } });
  await bench("triassic_synapsid", "单错 Q4=A (腐殖土暖巢)", { choices: { ...synOpt, q4: "A" } });
  await bench("triassic_synapsid", "双错 Q1=A + Q2=B", { choices: { ...synOpt, q1: "A", q2: "B" } });
  await bench("triassic_synapsid", "双错 Q2=B + Q3=B", { choices: { ...synOpt, q2: "B", q3: "B" } });
  await bench("triassic_synapsid", "三错 Q1=A + Q2=B + Q3=B", { choices: { ...synOpt, q1: "A", q2: "B", q3: "B" } });
  await bench("triassic_synapsid", "全错 Q1=A + Q2=B + Q3=B + Q4=A", { choices: { q1: "A", q2: "B", q3: "B", q4: "A" } });
  await bench("triassic_synapsid", "彩蛋 Q1=B (温泉煮兽)", { choices: { ...synOpt, q1: "B" } }, 10);

  console.log(`\n=== 7b 三叠纪蜥形纲线 蒙特卡洛模拟（每路线 ${trials} 局） ===`);
  const sauOpt = { q1: "B", q2: "C", q3: "A", q4: "C" };
  await bench("triassic_sauropsid", "正史(B,C,A,C)", { choices: sauOpt });
  await bench("triassic_sauropsid", "正史不用羊膜卵", { choices: sauOpt, useEgg: false });
  await bench("triassic_sauropsid", "正史但中期无脑回血不竞争", { choices: sauOpt, mode: "passive_heal" });
  await bench("triassic_sauropsid", "单错 Q1=A (柱状直立四足)", { choices: { ...sauOpt, q1: "A" } });
  await bench("triassic_sauropsid", "单错 Q2=B (锯齿裂肉齿)", { choices: { ...sauOpt, q2: "B" } });
  await bench("triassic_sauropsid", "单错 Q3=C (厚重皮内骨甲)", { choices: { ...sauOpt, q3: "C" } });
  await bench("triassic_sauropsid", "单错 Q4=A (致密颅骨)", { choices: { ...sauOpt, q4: "A" } });
  await bench("triassic_sauropsid", "双错 Q1=A + Q3=C", { choices: { ...sauOpt, q1: "A", q3: "C" } });
  await bench("triassic_sauropsid", "双错 Q2=B + Q4=A", { choices: { ...sauOpt, q2: "B", q4: "A" } });
  await bench("triassic_sauropsid", "三错 Q1=A + Q2=B + Q3=C", { choices: { ...sauOpt, q1: "A", q2: "B", q3: "C" } });
  await bench("triassic_sauropsid", "全错 Q1=A + Q2=B + Q3=C + Q4=A", { choices: { q1: "A", q2: "B", q3: "C", q4: "A" } });
  await bench("triassic_sauropsid", "彩蛋 Q1=C (红岩铁板烧)", { choices: { ...sauOpt, q1: "C" } }, 10);
})();
