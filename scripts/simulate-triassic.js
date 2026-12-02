// ============================================================================
// 三叠纪双分支（7a 合弓纲线 / 7b 蜥形纲线）蒙特卡洛真实引擎平衡模拟器
// 运行：node scripts/simulate-triassic.js
// ============================================================================

const fs = require("fs");
const path = require("path");
const vm = require("vm");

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
    AI_PARASITE_MS: 0,
    AI_PLANT_MS: 0,
    safeSound: () => {},
    escapeHtml: (s) => String(s || ""),
    buildSceneHtml: () => "",
    getChapterLedger: (ledger, id) => {
      if (!ledger[id]) ledger[id] = { attempts: 0, cleared: false, notes: [], choices: [] };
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
  let outcome = { win: false, failId: null, round: 0 };

  StoryCampaign._triPlayFx = async () => {};
  StoryCampaign._triHurtFlashAndPause = async () => {};
  StoryCampaign._triShowStoryModal = async () => "ok";

  StoryCampaign._triRunChoice = async function (lvl, choiceSpec) {
    const pickKey = policy.choices[choiceSpec.key] || choiceSpec.correctKey;
    const picked = choiceSpec.options.find(o => o.key === pickKey) || choiceSpec.options[0];
    const rs = this.runState;
    const me = this.game.players[lvl.playerPid];
    rs.triChoices[choiceSpec.key] = picked.key;
    rs.triPickedTraits.push(picked.traitId);
    if (picked.traitId === "syn_q1_C" || picked.traitId === "sau_q4_B") {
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
    outcome = { win: false, failId: cfg.reason, round: this.game.roundNum };
    this.active = false;
  };
  StoryCampaign._triTriggerVictory = async function () {
    outcome = { win: true, failId: null, round: this.game.roundNum };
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
        if (policy.mode === "skip_nurture") {
          if (vals.includes("burrow") && !rs.triIsNight && r >= 7) return { value: "burrow" };
          if (vals.includes("reproduce") && me.hp <= 4) return { value: "reproduce" };
          return { value: "skip" };
        }
        if (policy.mode === "day_brawler") {
          return { value: "skip" };
        }
        // Optimal synapsid: nurture at night if < 3, burrow during day, reproduce when low HP
        if (vals.includes("nurture") && rs.triNurtureCount < 3) return { value: "nurture" };
        if (vals.includes("burrow") && !rs.triIsNight && r >= 7 && (rs.triNurturePending || me.hp <= 5.5)) return { value: "burrow" };
        if (vals.includes("reproduce") && me.hp <= 3.5 && (!rs.triIsNight || rs.triNurtureCount >= 3)) return { value: "reproduce" };
        return { value: "skip" };
      } else {
        // Sauropsid
        if (vals.includes("reproduce") && me.hp <= 3.5 && !rs.triFinalPhase) return { value: "reproduce" };
        if (vals.includes("reproduce") && rs.triFinalPhase && me.hp <= 3) return { value: "reproduce" };
        return { value: "skip" };
      }
    }
    if (prompt.kind === "action") {
      const opts = prompt.options;
      const find = (t) => opts.find(o => o.type === t && o.enabled);

      if (chapterId === "triassic_synapsid") {
        if (policy.mode === "day_brawler") {
          const comp = find("compete");
          if (comp && !rs.triIsNight && r >= 10) return { actionType: "compete", targetId: 1 };
        }
        const prey = find("animal_prey");
        if (prey && prey.validTargets.length) {
          // Prefer small prey (cricket pid 5) at night, or highest HP herbivore
          const tgt = prey.validTargets.includes(5) && rs.triIsNight ? 5 : prey.validTargets[0];
          return { actionType: "animal_prey", targetId: tgt };
        }
        const browse = find("plant_browse");
        if (browse && browse.validTargets.length) return { actionType: "plant_browse", targetId: browse.validTargets[0] };
        const aqua = find("aquatic_forage");
        if (aqua) return { actionType: "aquatic_forage" };
        return { actionType: "end_turn" };
      } else {
        // Sauropsid
        if (policy.mode === "obsessed_cyno" && r <= 5) {
          const comp = find("compete");
          if (comp) return { actionType: "compete", targetId: 1 };
        }
        if (policy.mode === "no_compete") {
          const browse = find("plant_browse");
          if (browse && browse.validTargets.length && me.hp <= 5.5) return { actionType: "plant_browse", targetId: browse.validTargets[0] };
          const prey = find("animal_prey");
          if (prey && prey.validTargets.length) return { actionType: "animal_prey", targetId: prey.validTargets[0] };
          return { actionType: "end_turn" };
        }
        if (rs.triFinalPhase) {
          // Final phase: feed first if HP <= 4.5, and actively compete with Postosuchus!
          const browse = find("plant_browse");
          const prey = find("animal_prey");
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
        // Mid game (R14-21 surpass): feed reliably (prefer non-evading herbivore or plant browse to keep HP high)
        const prey = find("animal_prey");
        const browse = find("plant_browse");
        if (policy.mode === "ignore_omnivory") {
          if (prey && prey.validTargets.length) return { actionType: "animal_prey", targetId: prey.validTargets[0] };
          return { actionType: "end_turn" };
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

async function bench(chapterId, label, policy, runs = 300) {
  let wins = 0;
  const fails = {};
  let sumRound = 0;
  for (let i = 0; i < runs; i++) {
    const res = await runOneGame(chapterId, policy);
    if (res.win) wins += 1;
    else fails[res.failId] = (fails[res.failId] || 0) + 1;
    sumRound += res.round;
  }
  const rate = ((wins / runs) * 100).toFixed(1);
  const avgR = (sumRound / runs).toFixed(1);
  const failStr = Object.entries(fails).map(([k, v]) => `${k}:${v}`).join(", ");
  console.log(`[${chapterId}] ${label.padEnd(28)} => Win: ${rate}% (${wins}/${runs}), avgRound: ${avgR} | fails: ${failStr || "-"}`);
}

(async () => {
  console.log("=== 7a 三叠纪合弓纲线 蒙特卡洛模拟（每策略 300 局） ===");
  const synOpt = { q1: "C", q2: "B", q3: "C", q4: "D" };
  await bench("triassic_synapsid", "最优策略(C,B,C,D + 错峰育幼)", { choices: synOpt, mode: "optimal" });
  await bench("triassic_synapsid", "最优路线但不用羊膜卵", { choices: synOpt, mode: "optimal", useEgg: false });
  await bench("triassic_synapsid", "错误打法：白昼硬刚霸主", { choices: synOpt, mode: "day_brawler" });
  await bench("triassic_synapsid", "错误打法：忽视夜间育幼", { choices: synOpt, mode: "skip_nurture" });
  await bench("triassic_synapsid", "错选 Q1=A (大型惯性)", { choices: { ...synOpt, q1: "A" }, mode: "optimal" });
  await bench("triassic_synapsid", "错选 Q1=B (低温蛰伏)", { choices: { ...synOpt, q1: "B" }, mode: "optimal" });
  await bench("triassic_synapsid", "错选 Q1=D (皮下血管网)", { choices: { ...synOpt, q1: "D" }, mode: "optimal" });
  await bench("triassic_synapsid", "错选 Q2=A (宽面研磨)", { choices: { ...synOpt, q2: "A" }, mode: "optimal" });
  await bench("triassic_synapsid", "错选 Q3=B (水陆两栖)", { choices: { ...synOpt, q3: "B" }, mode: "optimal" });
  await bench("triassic_synapsid", "错选 Q4=A (硬壳卵)", { choices: { ...synOpt, q4: "A" }, mode: "optimal" });

  console.log("\n=== 7b 三叠纪蜥形纲线 蒙特卡洛模拟（每策略 300 局） ===");
  const sauOpt = { q1: "C", q2: "D", q3: "C", q4: "B" };
  await bench("triassic_sauropsid", "最优策略(C,D,C,B + 杂食逼退)", { choices: sauOpt, mode: "optimal" });
  await bench("triassic_sauropsid", "最优路线但不用羊膜卵", { choices: sauOpt, mode: "optimal", useEgg: false });
  await bench("triassic_sauropsid", "错误打法：开局执着硬刚犬颌兽", { choices: sauOpt, mode: "obsessed_cyno" });
  await bench("triassic_sauropsid", "错误打法：终局不敢主动竞争", { choices: sauOpt, mode: "no_compete" });
  await bench("triassic_sauropsid", "错选 Q1=A (柱状四足)", { choices: { ...sauOpt, q1: "A" }, mode: "optimal" });
  await bench("triassic_sauropsid", "错选 Q1=B (侧扁桨尾)", { choices: { ...sauOpt, q1: "B" }, mode: "optimal" });
  await bench("triassic_sauropsid", "错选 Q2=B (纯肉食裂齿)", { choices: { ...sauOpt, q2: "B" }, mode: "optimal" });
  await bench("triassic_sauropsid", "错选 Q3=A (厚重骨甲)", { choices: { ...sauOpt, q3: "A" }, mode: "optimal" });
  await bench("triassic_sauropsid", "错选 Q4=A (致密颅骨)", { choices: { ...sauOpt, q4: "A" }, mode: "optimal" });
  await bench("triassic_sauropsid", "错选 Q4=C (集群冬眠)", { choices: { ...sauOpt, q4: "C" }, mode: "optimal" });
})();
