// Runs the REAL Permian Level 6A (Synapsid) & Level 6B (Sauropsid) campaign state machines
// via node:vm with seeded randomness and scripted player strategies.
// Usage: node scripts/simulate-permian.js [trials]
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const trials = Number(process.argv[2] || 1000);
if (!Number.isSafeInteger(trials) || trials < 1) throw new Error("试验次数须为正整数");

const dir = path.resolve(__dirname, "../public/expansions/story-campaign");
const jsDir = path.resolve(__dirname, "../public/js");

let seed = 20261130;
const math = Object.create(Math);
math.random = () => {
  seed = (seed + 0x6D2B79F5) >>> 0;
  let word = Math.imul(seed ^ (seed >>> 15), seed | 1);
  word ^= word + Math.imul(word ^ (word >>> 7), word | 61);
  return ((word ^ (word >>> 14)) >>> 0) / 4294967296;
};

const fakeDiscardBtns = [];
let fakeModalBtn = null;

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
      if (id === "sc-perm-style") return { id };
      if (id === "sc-perm-sci-ok") return fakeModalBtn;
      return null;
    },
    querySelectorAll(sel) {
      if (sel === "[data-perm-discard]") return fakeDiscardBtns;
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
  "permian-synapsid-level6a.js",
  "permian-sauropsid-level6b.js",
  "campaign-shared.js",
  "campaign-core.js",
  "permian-engine.js",
  "campaign-engine.js"
]) {
  vm.runInContext(fs.readFileSync(path.join(dir, file), "utf8"), context, { filename: file });
}

function playOne(chapterId, st) {
  return new Promise(resolve => {
    const sc = context.StoryCampaign;
    const shared = context.StoryCampaignShared;
    const reg = shared.getChapter(chapterId);
    const run = Object.create(sc);

    let ended = false;
    run.active = true;
    run.level = reg.level;
    run.chapterId = chapterId;
    run.ledger = shared.defaultLedger();
    // Unlock branch in ledger
    const carbCh = shared.getChapterLedger(run.ledger, "carboniferous");
    carbCh.branch = reg.branch;
    carbCh.choices.push(`branch:${reg.branch}`);

    run.checkpoints = {};
    run.runState = reg.createRunState(run);
    run.timers = [];
    run.game = {
      roundNum: 1,
      players: reg.level.roster.map(r => ({
        ...r,
        alive: true,
        deathRound: null,
        exitLabel: null,
        roundsSinceFed: 0,
        selfCleanImmuneRound: -1,
        migrateImmuneUntilRound: -1,
        traits: r.traits ? r.traits.map(t => ({ ...t })) : []
      })),
      currentEraBuffs: [],
      currentEvent: "",
      currentEventDesc: "",
      myPrompt: null
    };

    run._sleep = () => Promise.resolve();
    run._addLog = () => {};
    run._emitBanner = () => {};
    run._pushState = () => {};
    run._shakeBoard = () => {};
    run._hideCinema = () => {};
    run._refreshLobbyChapters = () => {};
    run._permPlayFx = () => Promise.resolve();
    run._showCardCalloutQueue = () => Promise.resolve();
    run._emitPredation = () => {};
    run._emitCompetition = () => {};
    run._emitAction = () => {};

    run._showCinemaHtml = (html) => {
      const s = String(html);
      const discardMatches = [...s.matchAll(/data-perm-discard="([^"]+)"/g)].map(m => m[1]);
      if (discardMatches.length) {
        fakeDiscardBtns.length = 0;
        let pick = discardMatches[0];
        for (const key of st.discardOrder) {
          if (discardMatches.includes(key)) { pick = key; break; }
        }
        for (const k of discardMatches) {
          fakeDiscardBtns.push({ dataset: { permDiscard: k }, onclick: null });
        }
        setTimeout(() => {
          const chosen = fakeDiscardBtns.find(b => b.dataset.permDiscard === pick);
          if (chosen && chosen.onclick) chosen.onclick();
        }, 0);
        return;
      }
      if (s.includes("sc-perm-sci-ok")) {
        fakeModalBtn = { onclick: null };
        setTimeout(() => {
          if (fakeModalBtn && fakeModalBtn.onclick) fakeModalBtn.onclick();
        }, 0);
      }
    };

    run._showFailureScreen = (reason) => {
      if (!ended) {
        ended = true;
        run.active = false;
        if (!reason || !reason.title || !reason.body) {
          throw new Error("EMPTY FAILURE SCREEN: " + JSON.stringify(reason));
        }
        resolve({
          outcome: "fail",
          reason: reason.title,
          round: run.game.roundNum,
          form: run.runState.permFormId,
          milestones: Number(run.runState.permM1) + Number(run.runState.permM2) + Number(run.runState.permM3),
          hatched: Boolean(run.runState.permHatchUsed)
        });
      }
    };

    run._showMiracleVictoryScreen = (miracle) => {
      if (!ended) {
        ended = true;
        run.active = false;
        resolve({
          outcome: "miracle",
          reason: `奇迹:${miracle ? miracle.speciesName : "unknown"}`,
          round: run.game.roundNum,
          form: run.runState.permFormId,
          milestones: Number(run.runState.permM1) + Number(run.runState.permM2) + Number(run.runState.permM3),
          hatched: Boolean(run.runState.permHatchUsed)
        });
      }
    };

    run.exit = () => {
      if (!ended) {
        ended = true;
        run.active = false;
        resolve({
          outcome: "win",
          reason: "fire_keeper_victory",
          round: run.game.roundNum,
          form: run.runState.permFormId,
          milestones: Number(run.runState.permM1) + Number(run.runState.permM2) + Number(run.runState.permM3),
          hatched: Boolean(run.runState.permHatchUsed)
        });
      }
    };

    run._waitPrompt = (prompt) => {
      const me = run.game.players[reg.level.playerPid];
      const rs = run.runState;
      const r = run.game.roundNum;

      if (prompt.kind === "modal") {
        return Promise.resolve(st.useHatch ? "hatch_yes" : "hatch_no");
      }
      if (prompt.kind === "opening") {
        const herbs = run.game.players.filter(p => p.roleId === "herbivore" && p.alive);
        const canRepro = !prompt.options.find(o => o.value === "reproduce")?.disabled;
        const needRepro = r >= 21 && r <= 27 && rs.permPostCrisisRepro < 2;
        const lowHp = me.hp <= 3.5 && me.roundsSinceFed === 0;
        const onlyWeakHerb = herbs.length === 1 && herbs[0].hp <= 2.5;
        if (canRepro && ((needRepro && me.hp >= 2) || lowHp || (st.protectLastHerb && r >= 21 && onlyWeakHerb))) {
          return Promise.resolve("reproduce");
        }
        return Promise.resolve("skip");
      }
      if (prompt.kind === "action") {
        const opts = prompt.options;
        const findOpt = (t) => opts.find(o => o.type === t && o.enabled);
        const herbs = run.game.players.filter(p => p.roleId === "herbivore" && p.alive);

        // If protecting last herbivore and it's weak, rest 1 turn when not starving
        if (st.protectLastHerb && r >= 21 && herbs.length === 1 && herbs[0].hp <= 2.5 && me.roundsSinceFed === 0) {
          return Promise.resolve({ type: "end_turn" });
        }

        // Aquatic forage if available in early-mid game
        const aqua = findOpt("aquatic_forage");
        if (aqua && r <= 18) return Promise.resolve({ type: "aquatic_forage" });

        // Smart strategy uses stealth_ambush in R21+ or when HP <= 4.5 to get +2 HP unblockable recovery!
        const ambush = findOpt("stealth_ambush");
        if (st.useAmbush && ambush && ambush.validTargets.length && r >= 18 && me.hp <= 4.5 && me.roundsSinceFed === 0) {
          const sortedA = [...ambush.validTargets].sort((a, b) => run.game.players[b].hp - run.game.players[a].hp);
          return Promise.resolve({ type: "stealth_ambush", targetId: sortedA[0] });
        }
        // Hunt herbivore
        const prey = findOpt("animal_prey");
        if (prey && prey.validTargets.length) {
          const sorted = [...prey.validTargets].sort((a, b) => run.game.players[b].hp - run.game.players[a].hp);
          const tid = sorted[0];
          if (!(st.protectLastHerb && r >= 21 && sorted.length === 1 && run.game.players[tid].hp <= 1.5)) {
            return Promise.resolve({ type: "animal_prey", targetId: tid });
          }
        }

        // Early aggressive compete
        const comp = findOpt("compete");
        if (comp && st.aggressiveEarly && r <= 12 && me.hp >= 4) {
          return Promise.resolve({ type: "compete", targetId: 1 });
        }

        return Promise.resolve({ type: "end_turn" });
      }
      return Promise.resolve({ type: "end_turn" });
    };

    run._permRunRound(1);
  });
}

async function runBranch(chapterId, label, strategies) {
  console.log(`\n==================== ${label} (真实引擎 ${trials} 局/策略) ====================`);
  for (const st of strategies) {
    let wins = 0, mirs = 0, fullM = 0, hatchCnt = 0, roundSum = 0;
    const forms = {}, reasons = {};
    for (let i = 0; i < trials; i++) {
      const res = await playOne(chapterId, st);
      if (res.outcome === "win") wins++;
      if (res.outcome === "miracle") mirs++;
      if (res.milestones === 3) fullM++;
      if (res.hatched) hatchCnt++;
      roundSum += res.round;
      forms[res.form] = (forms[res.form] || 0) + 1;
      reasons[res.reason] = (reasons[res.reason] || 0) + 1;
    }
    const fStr = Object.entries(forms).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}:${v}`).join(", ");
    const rStr = Object.entries(reasons).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}:${v}`).join(", ");
    console.log(`- ${st.name}`);
    console.log(`  总通关率: ${((wins + mirs) / trials * 100).toFixed(1)}% (正史:${(wins / trials * 100).toFixed(1)}% / 奇迹:${(mirs / trials * 100).toFixed(1)}%) | 全统治达标: ${(fullM / trials * 100).toFixed(1)}% | 平均结束: R${(roundSum / trials).toFixed(1)} | 孵化触发: ${(hatchCnt / trials * 100).toFixed(1)}%`);
    console.log(`  终局形态: ${fStr}`);
    console.log(`  结算原因: ${rStr}`);
  }
}

(async () => {
  await runBranch("permian_synapsid", "第六关A 二叠纪合弓纲线（哺乳类分支 · 2.0）", [
    { name: "【正史·原犬鳄龙】稳健发育 + 舍弃S2/S1/S3 + 潜行伏击 + 活用孵化", discardOrder: ["S2", "S1", "S3"], aggressiveEarly: false, protectLastHerb: true, useHatch: true, useAmbush: true },
    { name: "【单错1·异齿龙】留S1背帆 (舍S2/S3/B3)", discardOrder: ["S2", "S3", "B3"], aggressiveEarly: false, protectLastHerb: true, useHatch: true, useAmbush: true },
    { name: "【单错2·狼蜥兽】留S2剑齿 (舍S1/S3/B1)", discardOrder: ["S1", "S3", "B1"], aggressiveEarly: false, protectLastHerb: true, useHatch: true, useAmbush: true },
    { name: "【单错3·安蒂欧兽】留S3骨盾 (舍S1/S2/B2)", discardOrder: ["S1", "S2", "B2"], aggressiveEarly: false, protectLastHerb: true, useHatch: true, useAmbush: true },
    { name: "【双错·雷塞兽】留S2+S3 (舍S1/B1/B2)", discardOrder: ["S1", "B1", "B2"], aggressiveEarly: false, protectLastHerb: true, useHatch: true, useAmbush: true },
    { name: "【双错·冠鳄兽】留S1+S3 (舍S2/B1/B3)", discardOrder: ["S2", "B1", "B3"], aggressiveEarly: false, protectLastHerb: true, useHatch: true, useAmbush: true },
    { name: "【多错·赛氏龙】三强全留S1+S2+S3 (全丢B1/B2/B3)", discardOrder: ["B1", "B2", "B3"], aggressiveEarly: false, protectLastHerb: true, useHatch: true, useAmbush: true }
  ]);

  await runBranch("permian_sauropsid", "第六关B 二叠纪蜥形纲线（恐龙分支 · 2.0）", [
    { name: "【正史·古鳄】稳健发育 + 舍弃S3/S2/S1 + 潜行伏击 + 活用孵化", discardOrder: ["S3", "S2", "S1"], aggressiveEarly: false, protectLastHerb: true, useHatch: true, useAmbush: true },
    { name: "【单错1·盾甲龙】留S1骨甲 (舍S2/S3/B1)", discardOrder: ["S2", "S3", "B1"], aggressiveEarly: false, protectLastHerb: true, useHatch: true, useAmbush: true },
    { name: "【单错2·中龙】留S2桨肢 (舍S1/S3/B3)", discardOrder: ["S1", "S3", "B3"], aggressiveEarly: false, protectLastHerb: true, useHatch: true, useAmbush: true },
    { name: "【单错3·空尾蜥】留S3翼膜 (舍S1/S2/B2)", discardOrder: ["S1", "S2", "B2"], aggressiveEarly: false, protectLastHerb: true, useHatch: true, useAmbush: true },
    { name: "【双错·霍瓦蜥】留S1+S2 (舍S3/B1/B2)", discardOrder: ["S3", "B1", "B2"], aggressiveEarly: false, protectLastHerb: true, useHatch: true, useAmbush: true },
    { name: "【双错·魏格替蜥】留S1+S3 (舍S2/B1/B3)", discardOrder: ["S2", "B1", "B3"], aggressiveEarly: false, protectLastHerb: true, useHatch: true, useAmbush: true },
    { name: "【多错·埃尔金龙】三强全留S1+S2+S3 (全丢B1/B2/B3)", discardOrder: ["B1", "B2", "B3"], aggressiveEarly: false, protectLastHerb: true, useHatch: true, useAmbush: true }
  ]);
})();
