// Runs the refactored Silurian Level 3 campaign state machine across canon + all single/multi-mistake miracle routes.
// Usage: node scripts/simulate-silurian.js [trials] [round limits...]
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const trials = Number(process.argv[2] || 1000);
if (!Number.isSafeInteger(trials) || trials < 1) throw new Error("试验次数须为正整数");
const roundLimits = process.argv.slice(3).map(Number);
if (roundLimits.some(n => !Number.isSafeInteger(n) || n < 12)) {
  throw new Error("回合上限须为不小于 12 的整数");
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

for (const file of [
  "cambrian-level1.js",
  "ordovician-level2.js",
  "silurian-level3.js",
  "campaign-shared.js",
  "campaign-core.js",
  "silurian-engine.js",
  "campaign-engine.js"
]) {
  vm.runInContext(fs.readFileSync(path.join(dir, file), "utf8"), context, { filename: file });
}

const strategies = [
  {
    name: "正史路线 (C颌齿 + C髓鞘 + 卸甲 + B鱼鳔)",
    r4: "teeth_spine", r7: "myelin_nostrils",
    r10Discard: ["bony_armor", "fin_spine"], r10Pick: "fins_bladder_neck",
    useAmbush: true, competeFrom: 11, rivalHpThreshold: 6.0, reproHp: 3.0, useSelfClean: true
  },
  {
    name: "单错R4 (A重甲 + C髓鞘 + 卸旧甲 + B鱼鳔)",
    r4: "thick_armor", r7: "myelin_nostrils",
    r10Discard: ["bony_armor", "thick_armor"], r10Pick: "fins_bladder_neck",
    useAmbush: false, competeFrom: 11, rivalHpThreshold: 6.0, reproHp: 3.0, useSelfClean: true
  },
  {
    name: "单错R7 (C颌齿 + B电感 + 卸甲 + B鱼鳔)",
    r4: "teeth_spine", r7: "electro_brain",
    r10Discard: ["bony_armor", "fin_spine"], r10Pick: "fins_bladder_neck",
    useAmbush: false, competeFrom: 11, rivalHpThreshold: 6.0, reproHp: 3.0, useSelfClean: true
  },
  {
    name: "单错R10选 (C颌齿 + C髓鞘 + 卸甲 + A软骨)",
    r4: "teeth_spine", r7: "myelin_nostrils",
    r10Discard: ["bony_armor", "fin_spine"], r10Pick: "cartilage_body",
    useAmbush: false, competeFrom: 11, rivalHpThreshold: 6.0, reproHp: 3.0, useSelfClean: true
  },
  {
    name: "单错R10留甲 (C颌齿 + C髓鞘 + 留甲 + B鱼鳔)",
    r4: "teeth_spine", r7: "myelin_nostrils",
    r10Discard: ["lateral_line", "nostrils"], r10Pick: "fins_bladder_neck",
    useAmbush: false, competeFrom: 11, rivalHpThreshold: 6.0, reproHp: 3.0, useSelfClean: true
  },
  {
    name: "双错 R4+R7 (A重甲 + B电感 + B鱼鳔)",
    r4: "thick_armor", r7: "electro_brain",
    r10Discard: ["bony_armor", "thick_armor"], r10Pick: "fins_bladder_neck",
    useAmbush: false, competeFrom: 11, rivalHpThreshold: 6.0, reproHp: 3.0, useSelfClean: true
  },
  {
    name: "双错 R4+R10 (A重甲 + C髓鞘 + A软骨)",
    r4: "thick_armor", r7: "myelin_nostrils",
    r10Discard: ["bony_armor", "thick_armor"], r10Pick: "cartilage_body",
    useAmbush: false, competeFrom: 11, rivalHpThreshold: 6.0, reproHp: 3.0, useSelfClean: true
  },
  {
    name: "双错 R7+R10 (C颌齿 + B电感 + A软骨)",
    r4: "teeth_spine", r7: "electro_brain",
    r10Discard: ["bony_armor", "fin_spine"], r10Pick: "cartilage_body",
    useAmbush: false, competeFrom: 11, rivalHpThreshold: 6.0, reproHp: 3.0, useSelfClean: true
  },
  {
    name: "全错线 (A重甲 + B电感 + A软骨)",
    r4: "thick_armor", r7: "electro_brain",
    r10Discard: ["bony_armor", "thick_armor"], r10Pick: "cartilage_body",
    useAmbush: false, competeFrom: 11, rivalHpThreshold: 6.0, reproHp: 3.0, useSelfClean: true
  },
  {
    name: "正史觉醒但完全不用潜行伏击",
    r4: "teeth_spine", r7: "myelin_nostrils",
    r10Discard: ["bony_armor", "fin_spine"], r10Pick: "fins_bladder_neck",
    useAmbush: false, competeFrom: 11, rivalHpThreshold: 6.0, reproHp: 3.0, useSelfClean: true
  },
  {
    name: "前期连续挑衅霸主 (R1-R10 主动竞争)",
    r4: "teeth_spine", r7: "myelin_nostrils",
    r10Discard: ["bony_armor", "fin_spine"], r10Pick: "fins_bladder_neck",
    useAmbush: true, competeFrom: 1, rivalHpThreshold: 6.0, reproHp: 2.5, useSelfClean: false
  }
];

function play(strategy, level) {
  return new Promise((resolve, reject) => {
    const run = Object.create(context.StoryCampaign);
    Object.assign(run, {
      level,
      activeChapter: context.StoryCampaignShared.getChapter("silurian"),
      active: true,
      silurianCheckpoints: {},
      ledger: structuredClone(context.StoryCampaign.ledger)
    });
    run._resetRunState();
    run.runState.silWave1Pool = JSON.parse(JSON.stringify(level.replacementPools.herbivoreWave1));
    run.runState.silWave2Pool = JSON.parse(JSON.stringify(level.replacementPools.herbivoreWave2));
    run.runState.silCarnPool = JSON.parse(JSON.stringify(level.replacementPools.carnivoreWave1));
    run.runState.silRivalExhausted = false;
    run.runState.silAmbushW2Species = new Set();
    run.runState.silPreyFailShown = false;
    run.runState.silCompeteFailShown = false;
    run.runState.silR8WarningShown = false;
    run.runState.silEarlyCompeteCount = 0;
    run.runState.silBossWarned = false;
    run.runState.silBossEnraged = false;
    run.runState.silR4Pick = null;
    run.runState.silR7Pick = null;
    run.runState.silR10Pick = null;
    run.runState.silR10DiscardWrong = false;
    run.runState.silDiscardedCore = false;
    run.runState.silFirstWrongCp = null;
    run.runState.silHasTeeth = false;
    run.runState.silHasSpine = false;
    run.runState.silHasThickArmor = false;
    run.runState.silHasMyelin = false;
    run.runState.silHasElectro = false;
    run.runState.silHasCartilage = false;
    run.runState.silKeptArmorAfterR10 = false;
    run.runState.silR10Done = false;
    run.runState.silAmbushUnlocked = false;
    run.runState.silEverUsedAmbush = false;
    run.runState.silWrongBuildReason = null;
    run.runState.silFirstAmbushShown = false;
    run.runState.silRivalWeakShown = false;
    run.runState.silLastAmbushRound = -99;
    run.runState.silAmbushArmed = null;
    run.runState.silLastReproByPid = {};
    run.runState.silPendingReproByPid = {};
    run.runState.silParasiteCd = 0;

    run.game = run._buildFreshGame();
    run.game.players.forEach((p, i) => {
      p.wave = level.roster[i].wave || 0;
      p.callout = level.roster[i].callout || null;
    });

    const { players } = run.game;
    const me = players[level.playerPid];
    let roundsRunning = 0;
    const noop = () => {};
    for (const name of [
      "_sleep", "_addLog", "_pushState", "_setHint", "_emitAction", "_emitBanner",
      "_showNarrativeModal", "_emitPredation", "_emitCompetition", "_shakeBoard",
      "_updateCampaignBar", "_decorateBoard", "_showCardCalloutQueue",
      "_playOffboardReplacementAnimation", "_hideCinema", "_hideCardCallout", "_refreshLobbyChapters"
    ]) run[name] = noop;

    run._showSilurianOptionModal = (cfg) => {
      if (cfg === level.milestones.r4Choice) return Promise.resolve(strategy.r4);
      if (cfg === level.milestones.r7Choice) return Promise.resolve(strategy.r7);
      return Promise.resolve(strategy.r10Pick);
    };

    run._runSilurianMilestoneR10 = async function () {
      const droppedIds = strategy.r10Discard;
      me.traits = me.traits.filter(t => !droppedIds.includes(t.id));
      this.runState.silR10Done = true;

      const droppedJaw = droppedIds.includes("primitive_jaw") || droppedIds.includes("teeth");
      const droppedSpine = droppedIds.includes("primitive_spine");
      const stillHasArmor = me.traits.some(t => ["bony_armor", "fin_spine", "thick_armor", "heavy_jaw_plate"].includes(t.id));
      const keptCore = me.traits.some(t => t.id === "teeth") && me.traits.some(t => t.id === "myelin") && me.traits.some(t => t.id === "primitive_jaw") && me.traits.some(t => t.id === "primitive_spine");
      this.runState.silKeptArmorAfterR10 = stillHasArmor;
      this.runState.silDiscardedCore = droppedJaw || droppedSpine || droppedIds.includes("myelin");
      this.runState.silR10DiscardWrong = stillHasArmor || !keptCore;

      if (strategy.r10Pick === "fins_bladder_neck") {
        this.runState.silR10Pick = "fins_bladder_neck";
        me.traits.push(
          { id: "paired_fins", name: "灵活偶鳍", desc: "" },
          { id: "swim_bladder", name: "鱼鳔", desc: "" },
          { id: "semicircular", name: "三对半规管", desc: "" },
          { id: "neck_joint", name: "颈关节雏形", desc: "" }
        );
        if (!stillHasArmor && keptCore) {
          this.runState.silAmbushUnlocked = true;
        } else if (!stillHasArmor && !this.runState.silHasMyelin) {
          this.runState.silWrongBuildReason = "wrongElectro";
        } else {
          this.runState.silWrongBuildReason = "keptArmor";
        }
      } else {
        this.runState.silR10Pick = "cartilage_body";
        this.runState.silHasCartilage = true;
        me.traits.push(
          { id: "cartilage", name: "全身软骨化", desc: "" },
          { id: "tail_fin", name: "宽大尾鳍", desc: "" },
          { id: "placoid", name: "楯鳞", desc: "" },
          { id: "multi_teeth", name: "多排替换齿", desc: "" }
        );
        this.runState.silWrongBuildReason = "wrongCartilage";
      }
      return true;
    };

    const finish = (outcome, extra = "") => {
      if (!run.active) return;
      run.active = false;
      resolve({ outcome, extra, round: run.game.roundNum });
    };

    run._showFailureScreen = (reason, retryMode) => {
      const key = (retryMode && retryMode.silFailureKey) || "unknown";
      const isTimeout = run.game.roundNum >= level.maxRounds && me.alive;
      finish(isTimeout ? "超时" : "死亡", key);
    };
    run._triggerSilurianVictory = () => finish("正史胜利", "canon");
    run._showMiracleVictoryScreen = (m) => finish("演化奇迹", m.speciesName);

    run._waitPrompt = (prompt) => {
      const round = run.game.roundNum;
      const herbs = players.slice(3, 6).filter(h => h.alive);
      const rival = players[1];
      const armed = run.runState.silAmbushArmed;
      const armedValid = Boolean(
        armed && armed.activeRound === round &&
        players[armed.targetId]?.alive &&
        (!armed.targetSpecies || players[armed.targetId].species === armed.targetSpecies)
      );

      if (prompt.kind === "opening") {
        if (!armedValid && me.hp <= strategy.reproHp && me.roundsSinceFed === 0) {
          return "reproduce";
        }
        return "skip";
      }

      if (prompt.kind === "action") {
        const enabled = type => prompt.options.find(o => o.type === type && o.enabled);

        if (armedValid && enabled("animal_prey")) {
          return { actionType: "animal_prey", targetId: armed.targetId };
        }

        if (strategy.useAmbush && enabled("stealth_ambush")) {
          const w2Unseen = herbs.filter(h => h.wave === 2 && !run.runState.silAmbushW2Species.has(h.species));
          const w2Any = herbs.filter(h => h.wave === 2);
          const pool = w2Unseen.length ? w2Unseen : (w2Any.length ? w2Any : herbs);
          pool.sort((a, b) => b.hp - a.hp);
          if (pool.length && (w2Unseen.length || me.roundsSinceFed === 0 || me.hp >= 2.5)) {
            return { actionType: "stealth_ambush", targetId: pool[0].pid };
          }
        }

        if (enabled("animal_prey") && herbs.length) {
          // 非正史 R11+ 主动优先攻击尚未击穿的 Wave 2 超级食草动物，血线紧张时优先挑低 wave 稳血
          if (run.runState.silR10Done && !run.runState.silAmbushUnlocked && me.hp >= 2.5) {
            const w2Unseen = herbs.filter(h => h.wave === 2 && !run.runState.silAmbushW2Species.has(h.species));
            if (w2Unseen.length) {
              w2Unseen.sort((a, b) => a.hp - b.hp);
              return { actionType: "animal_prey", targetId: w2Unseen[0].pid };
            }
          }
          const sorted = [...herbs].sort((a, b) => (a.wave - b.wave) || (a.hp - b.hp));
          return { actionType: "animal_prey", targetId: sorted[0].pid };
        }

        if (enabled("compete") && rival.alive && round >= strategy.competeFrom) {
          const safeHp = me.hp >= 2.5 || rival.hp <= 1.5;
          if (safeHp && rival.hp <= strategy.rivalHpThreshold) {
            return { actionType: "compete", targetId: rival.pid };
          }
        }

        if (strategy.useSelfClean && enabled("self_clean") && players[0].alive && players[0].finalHostId === me.pid) {
          return { actionType: "self_clean" };
        }

        return "end_turn";
      }

      throw new Error(`Unhandled prompt: ${prompt.title}`);
    };

    const startRound = run._runSilurianRound;
    run._runSilurianRound = (...args) => {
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

    run._runSilurianRound(1);
  });
}

async function main() {
  const original = context.SILURIAN_LEVEL_3;
  for (const limit of roundLimits.length ? roundLimits : [original.maxRounds]) {
    const level = { ...original, maxRounds: limit };
    console.log(`\n志留纪 2.0 模拟 · 回合上限 ${limit} · 每种策略 ${trials} 局 · 种子 1–${trials}`);
    const table = [];
    for (const strategy of strategies) {
      const counts = { 正史胜利: 0, 演化奇迹: 0, 死亡: 0, 超时: 0 };
      const miracles = {};
      for (let i = 1; i <= trials; i++) {
        seed = i;
        const result = await play(strategy, level);
        counts[result.outcome]++;
        if (result.outcome === "演化奇迹") {
          miracles[result.extra] = (miracles[result.extra] || 0) + 1;
        }
      }
      const pct = n => (100 * n / trials).toFixed(1) + "%";
      table.push({
        策略: strategy.name,
        正史胜率: pct(counts.正史胜利),
        演化奇迹: pct(counts.演化奇迹),
        死亡: pct(counts.死亡),
        超时: pct(counts.超时),
        奇迹物种: Object.keys(miracles).join("/") || "-"
      });
    }
    console.table(table);
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
