// Runs the Silurian Level 3 campaign state machine with seeded randomness and scripted player input.
// Usage: node scripts/simulate-silurian.js [trials] [round limits...]
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const trials = Number(process.argv[2] || 2000);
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
  escapeHtml: String,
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
  "engine/campaign-shared.js",
  "engine/campaign-core.js",
  "engine/silurian-engine.js",
  "campaign-engine.js"
]) {
  vm.runInContext(fs.readFileSync(path.join(dir, file), "utf8"), context, { filename: file });
}

const strategies = [
  {
    name: "标准正确路线 · 稳健伏击 + 残血收割对手",
    r4: "teeth_spine", r7: "myelin_nostrils",
    r10Discard: ["bony_armor", "fin_spine"], r10Pick: "fins_bladder_neck",
    useAmbush: true, competeFrom: 12, rivalHpThreshold: 4.5, reproHp: 3.0
  },
  {
    name: "标准正确路线 · R11 起积极竞争收割对手",
    r4: "teeth_spine", r7: "myelin_nostrils",
    r10Discard: ["bony_armor", "fin_spine"], r10Pick: "fins_bladder_neck",
    useAmbush: true, competeFrom: 11, rivalHpThreshold: 6.0, reproHp: 3.0
  },
  {
    name: "标准正确路线 · 自我清洁防寄生 + 稳健伏击",
    r4: "teeth_spine", r7: "myelin_nostrils",
    r10Discard: ["bony_armor", "fin_spine"], r10Pick: "fins_bladder_neck",
    useAmbush: true, competeFrom: 12, rivalHpThreshold: 4.5, reproHp: 3.0, useSelfClean: true
  },
  {
    name: "正确路线 · 觉醒后完全不用潜行伏击",
    r4: "teeth_spine", r7: "myelin_nostrils",
    r10Discard: ["bony_armor", "fin_spine"], r10Pick: "fins_bladder_neck",
    useAmbush: false, competeFrom: 11, rivalHpThreshold: 6.0, reproHp: 3.0
  },
  {
    name: "前期连续挑衅霸主（R1-R10 主动竞争）",
    r4: "teeth_spine", r7: "myelin_nostrils",
    r10Discard: ["bony_armor", "fin_spine"], r10Pick: "fins_bladder_neck",
    useAmbush: true, competeFrom: 1, rivalHpThreshold: 6.0, reproHp: 2.5
  },
  {
    name: "错误路线 · R4 骨甲再加固（路径依赖）",
    r4: "thick_armor", r7: "myelin_nostrils",
    r10Discard: ["bony_armor", "thick_armor"], r10Pick: "fins_bladder_neck",
    useAmbush: false, competeFrom: 11, rivalHpThreshold: 6.0, reproHp: 3.0
  },
  {
    name: "错误路线 · R7 电感受器（缺髓鞘）",
    r4: "teeth_spine", r7: "electro_brain",
    r10Discard: ["bony_armor", "fin_spine"], r10Pick: "fins_bladder_neck",
    useAmbush: false, competeFrom: 11, rivalHpThreshold: 6.0, reproHp: 3.0
  },
  {
    name: "错误路线 · R10 原始肺（远视主义）",
    r4: "teeth_spine", r7: "myelin_nostrils",
    r10Discard: ["bony_armor", "fin_spine"], r10Pick: "primitive_lung",
    useAmbush: false, competeFrom: 11, rivalHpThreshold: 6.0, reproHp: 3.0
  },
  {
    name: "错误路线 · R10 全身软骨化（失悬停）",
    r4: "teeth_spine", r7: "myelin_nostrils",
    r10Discard: ["bony_armor", "fin_spine"], r10Pick: "cartilage_body",
    useAmbush: false, competeFrom: 11, rivalHpThreshold: 6.0, reproHp: 3.0
  },
  {
    name: "错误路线 · R10 保留骨质甲胄选鱼鳔",
    r4: "teeth_spine", r7: "myelin_nostrils",
    r10Discard: ["lateral_line", "nostrils"], r10Pick: "fins_bladder_neck",
    useAmbush: false, competeFrom: 11, rivalHpThreshold: 6.0, reproHp: 3.0
  }
];

function play(strategy, level) {
  return new Promise((resolve, reject) => {
    const run = Object.create(context.StoryCampaign);
    Object.assign(run, {
      level,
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
    run.runState.silEarlyCompeteCount = 0;
    run.runState.silBossEnraged = false;
    run.runState.silHasTeeth = false;
    run.runState.silHasSpine = false;
    run.runState.silHasThickArmor = false;
    run.runState.silHasMyelin = false;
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
    let ambushCount = 0;
    const noop = () => {};
    for (const name of [
      "_sleep", "_addLog", "_pushState", "_setHint", "_emitAction", "_emitBanner",
      "_showNarrativeModal", "_emitPredation", "_emitCompetition", "_shakeBoard",
      "_updateCampaignBar", "_decorateBoard", "_showCardCalloutQueue",
      "_playOffboardReplacementAnimation", "_hideCinema", "_hideCardCallout"
    ]) run[name] = noop;

    // 模拟 R4 / R7 / R10 演化抉择
    run._showSilurianOptionModal = (cfg) => {
      if (cfg === level.milestones.r4Choice) return Promise.resolve(strategy.r4);
      if (cfg === level.milestones.r7Choice) return Promise.resolve(strategy.r7);
      return Promise.resolve(strategy.r10Pick);
    };
    run._runSilurianMilestoneR10 = async function () {
      const droppedIds = strategy.r10Discard;
      me.traits = me.traits.filter(t => !droppedIds.includes(t.id));
      this.runState.silR10Done = true;

      const stillHasArmor = me.traits.some(t => ["bony_armor", "fin_spine", "thick_armor", "heavy_jaw_plate"].includes(t.id));
      const keptCore = me.traits.some(t => t.id === "teeth") && me.traits.some(t => t.id === "myelin") && me.traits.some(t => t.id === "primitive_jaw");

      if (strategy.r10Pick === "fins_bladder_neck") {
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
      } else if (strategy.r10Pick === "primitive_lung") {
        this.runState.silWrongBuildReason = "wrongLung";
      } else {
        this.runState.silWrongBuildReason = "wrongCartilage";
      }
    };

    const finish = (outcome, failKey = "") => {
      if (!run.active) return;
      run.active = false;
      resolve({
        outcome,
        failKey,
        round: run.game.roundNum,
        ambushCount,
        w2SpeciesHit: run.runState.silAmbushW2Species.size,
        rivalExhausted: run.runState.silRivalExhausted,
        checkpointsSaved: Object.keys(run.silurianCheckpoints).length
      });
    };

    run._showFailureScreen = (reason, retryMode) => {
      const key = (retryMode && retryMode.silFailureKey) || "unknown";
      const isTimeout = run.game.roundNum >= level.maxRounds && me.alive;
      finish(isTimeout ? "超时" : "死亡", key);
    };
    run._triggerSilurianVictory = () => finish("胜利", "");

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
        // 若潜行已就绪，优先打出伏击；否则仅在血量偏低且不会立刻饿死时繁殖
        if (!armedValid && me.hp <= strategy.reproHp && me.roundsSinceFed === 0) {
          return "reproduce";
        }
        return "skip";
      }

      if (prompt.kind === "action") {
        const enabled = type => prompt.options.find(o => o.type === type && o.enabled);

        // 1. 若上一回合已潜行锁定有效目标，优先捕食触发伏击
        if (armedValid && enabled("animal_prey")) {
          ambushCount++;
          return { actionType: "animal_prey", targetId: armed.targetId };
        }

        // 2. 若已解锁潜行伏击且策略允许，优先锁定尚未被伏击过的超级食草动物（wave === 2）
        if (strategy.useAmbush && enabled("stealth_ambush")) {
          const w2Unseen = herbs.filter(h => h.wave === 2 && !run.runState.silAmbushW2Species.has(h.species));
          const w2Any = herbs.filter(h => h.wave === 2);
          const pool = w2Unseen.length ? w2Unseen : (w2Any.length ? w2Any : herbs);
          // 优先选血量相对健康的，降低下回合初被生态演替顶掉的概率
          pool.sort((a, b) => b.hp - a.hp);
          if (pool.length && (w2Unseen.length || me.roundsSinceFed === 0 || me.hp >= 2.5)) {
            return { actionType: "stealth_ambush", targetId: pool[0].pid };
          }
        }

        // 3. 常规捕食：优先选 wave 最低（防御最弱）、血量适中的食草动物稳血线
        if (enabled("animal_prey") && herbs.length) {
          const sorted = [...herbs].sort((a, b) => (a.wave - b.wave) || (a.hp - b.hp));
          return { actionType: "animal_prey", targetId: sorted[0].pid };
        }

        // 4. 种间竞争：按策略回合与对手血量阈值发起
        if (enabled("compete") && rival.alive && round >= strategy.competeFrom) {
          const safeHp = me.hp >= 2.5 || rival.hp <= 1.5;
          if (safeHp && rival.hp <= strategy.rivalHpThreshold) {
            return { actionType: "compete", targetId: rival.pid };
          }
        }

        // 5. 自我清洁防角管虫吸血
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
    console.log(`\n志留纪模拟 · 回合上限 ${limit} · 每种策略 ${trials} 局 · 种子 1–${trials}`);
    const table = [];
    for (const strategy of strategies) {
      const counts = { 胜利: 0, 死亡: 0, 超时: 0 };
      const failKeys = {};
      const wins = {};
      let totalAmbush = 0;
      for (let i = 1; i <= trials; i++) {
        seed = i;
        const result = await play(strategy, level);
        counts[result.outcome]++;
        totalAmbush += result.ambushCount;
        if (result.outcome === "胜利") {
          wins[result.round] = (wins[result.round] || 0) + 1;
        } else if (result.failKey) {
          failKeys[result.failKey] = (failKeys[result.failKey] || 0) + 1;
        }
      }
      const pct = n => (100 * n / trials).toFixed(1) + "%";
      table.push({
        策略: strategy.name,
        胜利: pct(counts.胜利),
        死亡: pct(counts.死亡),
        超时: pct(counts.超时),
        场均伏击: (totalAmbush / trials).toFixed(1),
        "主要失败原因": JSON.stringify(failKeys),
        "通关回合分布": JSON.stringify(wins)
      });
    }
    console.table(table);
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
