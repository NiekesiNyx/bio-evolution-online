"use strict";

// ============================================================================
// 《生物进化》服务器端权威游戏引擎
// 严格保留原版规则 + 独立环境动画 + 互动履历追踪 + 优化AI决策 + >=1.2s节奏
// ============================================================================

const {
  GameIds,
  PLANTS,
  INVERTEBRATES,
  VERTEBRATES,
  ANIMALS,
  SPECIES_EMOJI,
  SPECIES_TALENT,
  ATTR_PAIRS,
  ERAS,
  ERA_BUFFS,
  EVENTS,
  EVENT_DESC,
  PLAGUE_GROUPS,
  shuffle,
  sample,
  choice,
  sleep,
  fmtHp,
  roundHp,
  getPredationBonusDamage,
  getPredationBaseDamage,
  isPlant,
  isHerb,
  isCarn,
  isAnimal,
  isPara
} = require("./constants");
const { aiMethods } = require("./ai");

const ENDGAME_VOTE_ROUND = 20;
const ENDGAME_VOTE_MS = 15000;

class OnlineBioEvolutionGame {
  constructor({ humans, aiSpeed = 1400, testFastMode = false, onUpdate, isTokenOnline }) {
    // 正式对局保证 AI 每步操作至少停留 1200ms；真人全灭后统一加速至 1000ms；仅自动化单元测试可传入 testFastMode
    this.testFastMode = Boolean(testFastMode);
    this.aiSpeed = testFastMode ? Math.max(40, Number(aiSpeed) || 40) : Math.max(1200, Number(aiSpeed) || 1400);
    this.envPause = testFastMode ? 40 : Math.max(1500, this.aiSpeed);
    this.allHumansEliminated = false;
    this.speedupAnnouncedAt = null;
    this.onUpdate = onUpdate || (() => {});
    this.isTokenOnline = isTokenOnline || (() => true);
    this.destroyed = false;

    this.roundNum = 0;
    this.players = [];
    this.activePid = null;
    this.phase = "starting";

    this.plantProsperityDisabled = false;
    this.parasiticSpecUsed = false;
    this.carnivoreCollapseRound = null;
    this.herbivoreCollapseRound = null;
    this.pendingBroodParasitisms = [];
    this.targetedThisRoundByRole = {}; // 本回合各阵营对各目标的攻击计数（防集火围攻）
    this._lastMultiObligateLogRound = -1;
    this._deferCompetitiveRelease = false;
    this._deferredReleaseDeaths = [];

    this.currentEra = "";
    this.currentPlague = null;
    this.currentEvent = "";
    this.winType = null;
    this.winnerIds = [];
    this.logs = [];
    this.nextLogId = 1;

    // 玩家两两互动履历（按玩家对索引，每对仅保留最近12条，消除广播全量扫描）
    this.interactionsByPair = new Map();
    this._activeTimers = new Set();

    // 行动箭头/符号动画事件
    this.lastAction = null;
    this.actionSeq = 1;

    // 独立环境演出事件（地质年代 / 瘟疫 / 地质事件各自独立展示）
    this.envBanner = null;
    this.envBannerSeq = 1;

    this.pendingPrompt = null;
    this.endgameVote = null;
    this.promptSeq = 1;
    this.currentTurnState = null;

    this._setupPlayers(humans);
  }

  _setupPlayers(humans) {
    const chosenPlants = sample(PLANTS, 3);
    const chosenAnimals = sample(ANIMALS, 5);
    const specs = shuffle([
      ...chosenPlants.map(sp => ({ sp, role: "植物", tg: "植物" })),
      ...chosenAnimals.slice(0, 3).map(sp => ({ sp, role: "食草动物", tg: INVERTEBRATES.includes(sp) ? "无脊椎动物" : "脊椎动物" })),
      ...chosenAnimals.slice(3, 5).map(sp => ({ sp, role: "食肉动物", tg: INVERTEBRATES.includes(sp) ? "无脊椎动物" : "脊椎动物" })),
      { sp: "寄生虫", role: "寄生虫", tg: "寄生虫" }
    ]);

    const aiCount = Math.max(0, 9 - humans.length);
    const seats = shuffle([
      ...humans.map(h => ({ isHuman: true, name: h.name, token: h.token })),
      ...Array.from({ length: aiCount }, (_, i) => ({ isHuman: false, name: `AI-${i + 1}`, token: null }))
    ]);

    this.players = specs.map((spec, pid) => {
      const attrs = new Set();
      sample(ATTR_PAIRS, 2).forEach(pair => attrs.add(choice(pair)));
      return {
        pid,
        name: seats[pid].name,
        isHuman: seats[pid].isHuman,
        aiTakeover: false,
        token: seats[pid].token,
        species: spec.sp,
        role: spec.role,
        taxonomicGroup: spec.tg,
        attributes: attrs,
        hp: 4.0,
        alive: true,
        deathRound: null,

        finalHostId: null,
        intermediateHostIds: new Set(),
        lastHostSwitchRound: 0,
        pendingHostSuccessionRound: null,
        isConvertedParasite: false,
        convertedRound: null,

        roundsSinceFed: 0,
        fedThisRound: false,
        didAnimalPreyThisRound: false,

        lastReproduceRound: -99,
        lastMigrateRound: -99,
        migrateImmuneUntilRound: -1,
        migrateParasiteImmuneRound: -1,
        pendingMigrateHealRound: null,
        pendingReproduceRound: null,

        selfCleanImmuneRound: -1,
        damageFromParasite: {},
        learnedImmuneDefense: new Set(),
        immuneDefenseUnlockRound: {},
        learnedRepellentFrom: new Set(),
        repellentUnlockRound: {},

        desperateCounterCount: 0,
        psychWarUnlockByPredator: {},
        lastPsychWarRound: -99,
        predatorBlockedUntil: {},
        lastStealthAmbushRound: -99,
        stealthAmbush: null,

        facultativePartnerId: null,
        obligatePartnerId: null,
        gaveUpPhotosynthesis: false,

        hasShell: false,
        tookDamageThisRound: false,
        amnioticEggUsed: false,

        hpGe3Streak: 0,
        rootExpansionUnlocked: false,
        lastRootExpansionRound: -99,

        plantProsperityStreak: 0,
        learnedToxins: new Set(),
        toxinUnlockRound: {},
        toxinBlockPredator: {},
        toxinBlockSetRound: {},
        toxinHitCounts: {},
        damageFromAnimal: {},
        carnivorePlantUnlock: {},
        lastCarnivorePlantRound: -99,
        usedCarnivorePlantThisRound: false,

        competedWith: new Set()
      };
    });
  }

  _sleep(ms) {
    if (this.destroyed || ms <= 0) return Promise.resolve();
    return new Promise(resolve => {
      const entry = { timer: null, resolve };
      entry.timer = setTimeout(() => {
        this._activeTimers.delete(entry);
        resolve();
      }, ms);
      this._activeTimers.add(entry);
    });
  }

  destroy() {
    this.destroyed = true;
    this.finishEndgameVote(false);
    for (const entry of this._activeTimers) {
      clearTimeout(entry.timer);
      entry.resolve();
    }
    this._activeTimers.clear();
    if (this.pendingPrompt) {
      clearTimeout(this.pendingPrompt.timer);
      const r = this.pendingPrompt.resolve;
      this.pendingPrompt = null;
      r(null);
    }
  }

  isHumanControlled(p) {
    return p.isHuman && !p.aiTakeover;
  }

  setPlayerTakeover(pid, aiTakeover) {
    const p = this.players[pid];
    if (!p || !p.isHuman) return false;
    p.aiTakeover = aiTakeover;
    if (aiTakeover) {
      this.addLog(`🤖 ${p.name} 已切换为 AI 托管。`, "info");
      if (this.pendingPrompt && this.pendingPrompt.pid === pid) {
        const prompt = this.pendingPrompt;
        clearTimeout(prompt.timer);
        this.pendingPrompt = null;
        prompt.resolve(prompt.defaultVal);
      }
    } else {
      this.addLog(`👤 ${p.name} 已重新接管操作。`, "info");
    }
    this.emit();
    return true;
  }

  addLog(text, tone = "normal", onlyPid = null) {
    this.logs.push({ id: this.nextLogId++, round: this.roundNum, text, tone, onlyPid });
    if (this.logs.length > 400) this.logs.shift();
  }

  recordInteraction(aPid, bPid, summary) {
    if (aPid === null || bPid === null || aPid === bPid) return;
    const key = aPid < bPid ? `${aPid}-${bPid}` : `${bPid}-${aPid}`;
    let list = this.interactionsByPair.get(key);
    if (!list) {
      list = [];
      this.interactionsByPair.set(key, list);
    }
    list.push({ round: this.roundNum, aPid, bPid, text: summary });
    if (list.length > 12) list.shift();
  }

  /**
   * 广播操作视觉事件（前端绘制箭头、护盾、红十字、剑刃等符号动画）
   * symbol: "sword" | "shield" | "cross" | "dice" | "bond" | "parasite" | "toxin" | "clean"
   */
  emitAction(actorPid, targetPid, kind, symbol, label, animType = null, meta = null, sfx = null) {
    this.lastAction = {
      id: this.actionSeq++,
      actorPid,
      targetPid,
      kind,
      symbol,
      animType: animType || symbol,
      sfx: sfx || animType || null,
      meta,
      label,
      ts: Date.now()
    };
    this.emit();
  }

  /**
   * 广播开局独立环境演出（地质年代 / 随机瘟疫 / 地质事件）
   */
  async showEnvBanner(kind, icon, title, subtitle, affectedText, extra = null) {
    this.envBanner = {
      id: this.envBannerSeq++,
      round: this.roundNum,
      kind, // "era" | "plague" | "event"
      icon,
      title,
      subtitle,
      affectedText,
      eventName: kind === "event" ? this.currentEvent : null,
      eraName: kind === "era" ? this.currentEra : null,
      plagueDamages: extra && extra.plagueDamages ? extra.plagueDamages : null,
      ts: Date.now()
    };
    this.emit();
    await this._sleep(this.envPause);
  }

  async pauseAfterAiStep() {
    if (this.destroyed) return;
    await this._sleep(this.aiSpeed);
  }

  emit() {
    if (!this.destroyed) this.onUpdate();
  }

  isParasitized(p) {
    return this.players.some(o => o.alive && isPara(o) && (o.finalHostId === p.pid || o.intermediateHostIds.has(p.pid)));
  }

  waitPrompt({ pid, kind, icon = "⚡", title, desc, options, defaultVal, timeoutMs = 90000 }) {
    const p = this.players[pid];
    if (this.destroyed || this.winType || this.checkVictory() || !p || !this.isHumanControlled(p)) {
      return Promise.resolve(defaultVal);
    }
    return new Promise(resolve => {
      const id = this.promptSeq++;
      const expiresAt = Date.now() + timeoutMs;
      const timer = setTimeout(() => {
        if (this.pendingPrompt && this.pendingPrompt.id === id) {
          this.pendingPrompt = null;
          this.addLog(`⏱️ ${p.name} 操作超时，系统自动执行默认选项。`, "warn");
          this.emit();
          resolve(defaultVal);
        }
      }, timeoutMs);

      this.pendingPrompt = {
        id, pid, token: p.token, kind, icon, title, desc, options, defaultVal, expiresAt, timer, resolve
      };
      this.emit();
    });
  }

  submitResponse(token, payload) {
    if (this.endgameVote) return this.submitEndgameVote(token, payload);
    if (!this.pendingPrompt) return { ok: false, error: "当前没有等待中的操作" };
    if (this.pendingPrompt.token !== token) return { ok: false, error: "当前未轮到你操作" };
    if (payload.promptId !== undefined && payload.promptId !== this.pendingPrompt.id) {
      return { ok: false, error: "操作已过期，请刷新" };
    }

    const prompt = this.pendingPrompt;
    if (prompt.kind === "modal" || prompt.kind === "opening") {
      const allowed = prompt.options.some(o => o.value === payload.value);
      if (!allowed) return { ok: false, error: "非法选项" };
      clearTimeout(prompt.timer);
      this.pendingPrompt = null;
      this.emit();
      prompt.resolve(payload.value);
      return { ok: true };
    }

    if (prompt.kind === "action") {
      const actionType = payload.actionType;
      const targetId = (payload.targetId !== undefined && payload.targetId !== null) ? Number(payload.targetId) : null;
      const validActions = this.computeAvailableActions(this.players[prompt.pid], this.currentTurnState);
      const matched = validActions.find(a => a.type === actionType && a.enabled);
      if (!matched) return { ok: false, error: "该操作当前不可用" };
      if (matched.needsTarget && (!Number.isInteger(targetId) || !matched.validTargets.includes(targetId))) {
        return { ok: false, error: "目标不合法" };
      }
      clearTimeout(prompt.timer);
      this.pendingPrompt = null;
      this.emit();
      prompt.resolve({ actionType, targetId });
      return { ok: true };
    }

    return { ok: false, error: "未知交互类型" };
  }

  waitForEndgameVote() {
    return new Promise(resolve => {
      const vote = {
        id: this.promptSeq++,
        expiresAt: Date.now() + ENDGAME_VOTE_MS,
        approvals: new Set(),
        resolve,
        timer: null,
        presenceTimer: null
      };
      this.endgameVote = vote;
      this.phase = "endgame_vote";
      this.activePid = null;
      this.envBanner = null;
      this.checkEndgameVote();
      if (!this.endgameVote) return;
      vote.timer = setTimeout(() => this.finishEndgameVote(true), vote.expiresAt - Date.now());
      vote.presenceTimer = setInterval(() => this.checkEndgameVote(), 250);
      this.addLog("第 20 回合结束，发起残局结束投票。15 秒内未投票视为同意。", "info");
      this.emit();
    });
  }

  checkEndgameVote() {
    const vote = this.endgameVote;
    if (!vote) return;
    const hasPendingVoter = this.players.some(p =>
      p.isHuman && this.isTokenOnline(p.token) && !vote.approvals.has(p.token)
    );
    if (!hasPendingVoter || Date.now() >= vote.expiresAt) this.finishEndgameVote(true);
  }

  finishEndgameVote(approved) {
    const vote = this.endgameVote;
    if (!vote) return;
    clearTimeout(vote.timer);
    clearInterval(vote.presenceTimer);
    this.endgameVote = null;
    vote.resolve(approved);
  }

  submitEndgameVote(token, { promptId, value }) {
    const vote = this.endgameVote;
    if (promptId !== vote.id || Date.now() >= vote.expiresAt) {
      this.checkEndgameVote();
      return { ok: false, error: "投票已过期，请等待对局更新" };
    }
    if (!token || !this.players.some(p => p.isHuman && p.token === token) || !this.isTokenOnline(token)) {
      return { ok: false, error: "仅在线房间玩家可以投票" };
    }
    if (typeof value !== "boolean") return { ok: false, error: "非法投票选项" };
    if (vote.approvals.has(token)) {
      return value ? { ok: true } : { ok: false, error: "你的投票已提交" };
    }

    if (!value) {
      this.finishEndgameVote(false);
    } else {
      vote.approvals.add(token);
      this.checkEndgameVote();
      if (this.endgameVote) this.emit();
    }
    return { ok: true };
  }

  computeAvailableActions(p, st) {
    const r = this.roundNum;
    const actions = [];

    if (isPara(p)) {
      const validHosts = [];
      if (p.finalHostId !== null) {
        const fh = this.players[p.finalHostId];
        if (fh.alive && fh.migrateParasiteImmuneRound !== r && fh.selfCleanImmuneRound !== r) validHosts.push(fh.pid);
      }
      for (const hid of p.intermediateHostIds) {
        const ih = this.players[hid];
        if (ih.alive && ih.migrateParasiteImmuneRound !== r && ih.selfCleanImmuneRound !== r) validHosts.push(ih.pid);
      }
      actions.push({
        type: "parasite_feed", label: "🩸 捕食宿主",
        tip: "捕食终宿主：自身+0.5、终宿主-0.5；捕食中间宿主：自身+0.5、中间宿主-1。每1回合不捕食或失败自身-1血。",
        color: "danger", needsTarget: true, validTargets: validHosts, enabled: !st.didPrey && validHosts.length > 0
      });
    } else if (isCarn(p) || isHerb(p)) {
      const cands = this.players.filter(t => t.alive && t.pid !== p.obligatePartnerId && (
        isCarn(p) ? (isHerb(t) && (t.predatorBlockedUntil[p.pid] || -1) < r) : isPlant(t)
      ));
      const validIds = cands.filter(t => (t.toxinBlockPredator[p.pid] || 0) <= 0).map(t => t.pid);
      actions.push({
        type: "animal_prey", label: "🍖 捕食",
        tip: "食肉捕食食草，食草捕食植物。捕食成功猎物-1、自身+1（两栖对无脊椎/哺乳对脊椎伤害+1）。连续2回合不捕食或失败自身-1血。",
        color: "danger", needsTarget: true, validTargets: validIds, enabled: !st.didPrey && validIds.length > 0
      });
      if (isCarn(p)) {
        const canAmbushCd = (r - p.lastStealthAmbushRound >= 2);
        const ambushTargets = this.players.filter(t => t.alive && isHerb(t) && t.pid !== p.obligatePartnerId).map(t => t.pid);
        actions.push({
          type: "stealth_ambush", label: "🥷 潜行伏击",
          tip: "食肉动物特有：放弃本回合捕食操作，指定一名食草动物潜行伏击（其他角色无法得知）。下回合对其捕食时造成3点伤害、自身血量+2，无视防御、绝地反击、鸟类飞行、环节动物闪避与软体动物贝壳（已制造好的贝壳会保留用于防御下一次伤害），仅受心理战反制。冷却1回合。",
          color: "purple", needsTarget: true, validTargets: ambushTargets, enabled: !st.didPrey && canAmbushCd && ambushTargets.length > 0
        });
      }
    } else if (isPlant(p) && Object.keys(p.carnivorePlantUnlock).length > 0) {
      const canUse = !st.didPrey && (r - p.lastCarnivorePlantRound >= 2);
      const validIds = Object.entries(p.carnivorePlantUnlock)
        .filter(([tid, ur]) => r >= ur && this.players[+tid].alive && +tid !== p.obligatePartnerId)
        .map(([tid]) => +tid);
      actions.push({
        type: "carnivore_plant", label: "🪴 食肉者捕食",
        tip: "对累计造成你≥3点伤害的动物发动捕食（自身+1、目标-1），发动回合不能进行光合作用，冷却1回合。",
        color: "danger", needsTarget: true, validTargets: validIds, enabled: canUse && validIds.length > 0
      });
    }

    if (isPara(p)) {
      const livingInter = [...p.intermediateHostIds].filter(id => this.players[id].alive);
      const canSucc = p.finalHostId === null && p.pendingHostSuccessionRound !== null && r >= p.pendingHostSuccessionRound && livingInter.length > 0;
      if (canSucc) {
        actions.push({
          type: "host_succession", label: "👑 宿主继任",
          tip: "终宿主灭绝后的下一回合，指定一名中间宿主成为新终宿主（占用1次主动操作，且本回合不能宿主转换）。",
          color: "purple", needsTarget: true, validTargets: livingInter, enabled: true
        });
      }
      const convBlock = p.isConvertedParasite && r < (p.convertedRound || 0) + 2;
      const canSwitch = !st.didHostSuccession && !convBlock && (r - p.lastHostSwitchRound >= 3);
      const switchCands = this.players.filter(t =>
        t.alive && t.pid !== p.pid && t.pid !== p.finalHostId &&
        t.migrateImmuneUntilRound < r
      ).map(t => t.pid);
      actions.push({
        type: "host_switch", label: "🔄 宿主转换",
        tip: "每3回合可更换一次终宿主，原终宿主自动变为中间宿主（占1次主动操作；无法选处于迁徙免疫的目标）。",
        color: "purple", needsTarget: true, validTargets: switchCands, enabled: canSwitch && switchCands.length > 0
      });
    }

    if (!isPara(p)) {
      const compCands = this.players.filter(t => t.alive && t.pid !== p.pid && t.role === p.role && t.pid !== p.obligatePartnerId).map(t => t.pid);
      actions.push({
        type: "compete", label: "🎲 种间竞争",
        tip: "仅限同阵营单方面发动，双方掷骰子比大小：平局各-1；非平局大者-0.5、小者-1.5（被子植物发动时对目标伤害翻倍）。",
        color: "default", needsTarget: true, validTargets: compCands, enabled: !st.didCompete && compCands.length > 0
      });
    }

    if (isAnimal(p)) {
      const paraCands = this.players.filter(t => t.alive && t.pid !== p.pid && isAnimal(t) && t.pid !== p.obligatePartnerId).map(t => t.pid);
      actions.push({
        type: "brood_parasitism", label: "🪲 育幼寄生",
        tip: "动物专属：指定另一动物，若你在下一回合未受任何伤害，2回合后生效（你+2血，目标-1血）。死亡则失效。",
        color: "default", needsTarget: true, validTargets: paraCands, enabled: !st.didBroodParasitism && paraCands.length > 0
      });
      actions.push({
        type: "self_clean", label: "🧼 自我清洁",
        tip: "所有动物可用：发动后下一回合寄生虫无法捕食自己。",
        color: "default", needsTarget: false, validTargets: [], enabled: !st.didSelfClean
      });
    }

    if (isHerb(p)) {
      const unlockedPredIds = Object.entries(p.psychWarUnlockByPredator)
        .filter(([, ur]) => r >= ur)
        .map(([cid]) => +cid);
      if (unlockedPredIds.length > 0) {
        const canPsychCd = (r - p.lastPsychWarRound >= 2);
        const carns = unlockedPredIds.filter(cid => {
          const t = this.players[cid];
          return t && t.alive && isCarn(t) && t.hp > 2.0;
        });
        actions.push({
          type: "psych_war", label: "🧠 心理战",
          tip: "成功发动绝地反击后获得针对该食肉动物的心理战（对其他食肉动物无效）：从下一回合开始，可在自己回合指定该血量>2的食肉动物，使其在下回合不能捕食自己（食肉血量≤2时不可发动，冷却1回合）。",
          color: "default", needsTarget: true, validTargets: carns, enabled: !st.didPsychWar && canPsychCd && carns.length > 0
        });
      }
    }

    if (isPlant(p) && p.rootExpansionUnlocked) {
      const canRoot = !st.didRoot && (r - p.lastRootExpansionRound >= 2);
      const otherPlants = this.players.filter(t => t.alive && isPlant(t) && t.pid !== p.pid && t.pid !== p.obligatePartnerId).map(t => t.pid);
      actions.push({
        type: "root_expansion", label: "🌱 根系扩张",
        tip: "连续2回合结束时血量≥3解锁：指定另一植物-1血、自身+1血，发动后冷却1回合。",
        color: "emerald", needsTarget: true, validTargets: otherPlants, enabled: canRoot && otherPlants.length > 0
      });
    }

    if (isPlant(p) && r >= 3 && !this.parasiticSpecUsed && st.actionsLeft === 3 && !this.isParasitized(p) && p.facultativePartnerId === null && p.obligatePartnerId === null) {
      const otherPlants = this.players.filter(t => t.alive && isPlant(t) && t.pid !== p.pid).map(t => t.pid);
      actions.push({
        type: "parasitic_spec", label: "🦠 寄生特化",
        tip: "第3回合起且未做任何主动操作前发动：放弃植物变为寄生虫并指定1名植物为宿主，2回合后可选动物为新宿主。全场限1次，触发后生态繁荣永久失效。",
        color: "purple", needsTarget: true, validTargets: otherPlants, enabled: otherPlants.length > 0
      });
    }

    if (!isPara(p) && p.facultativePartnerId === null && p.obligatePartnerId === null) {
      const symCands = this.players.filter(t =>
        t.alive && t.pid !== p.pid && !isPara(t) &&
        t.facultativePartnerId === null && t.obligatePartnerId === null
      ).map(t => t.pid);
      actions.push({
        type: "symbiosis_facultative", label: "🤝 兼性共生",
        tip: "需对方同意：每回合双方各+0.5血；一方死亡另一方-2血；互攻即立刻破裂。植物共生期间回合末触发【光合产物分流】（光合+1后分流-1）并暂停寄生特化，解除后恢复。",
        color: "default", needsTarget: true, validTargets: symCands, enabled: symCands.length > 0
      });
      actions.push({
        type: "symbiosis_obligate", label: "🔗 专性共生",
        tip: "需对方同意：每回合双方各+0.5血；不可互攻；同生共死；一方获胜或仅剩双方时共赢（≥2对同时达标须待仅剩唯一一对时结算）。植物共生期间回合末触发【光合产物分流】（光合+1后分流-1）并暂停寄生特化，解除后恢复。",
        color: "default", needsTarget: true, validTargets: symCands, enabled: symCands.length > 0
      });
    }

    actions.push({
      type: "end_turn", label: "✔ 结束本回合",
      tip: "结束当前玩家回合；植物若本回合未发动食肉者捕食将自动光合作用+1血（处于互利共生时随后触发【光合产物分流】-1血）。",
      color: "dark", needsTarget: false, validTargets: [], enabled: true
    });

    return actions;
  }

  getViewForToken(viewerToken) {
    const viewer = this.players.find(p => p.token && p.token === viewerToken) || null;
    const viewerPid = viewer ? viewer.pid : null;
    const gameOver = Boolean(this.winType);

    const sanitizedPlayers = this.players.map(p => {
      const showAttrs = !p.alive || gameOver || (viewerPid !== null && p.pid === viewerPid);
      const hasPhotosynthesis = isPlant(p) && !p.gaveUpPhotosynthesis && p.facultativePartnerId === null && p.obligatePartnerId === null;

      // O(1) 提取当前查看者与该角色发生过的最近12条互动
      let myInteractions = [];
      if (viewerPid !== null && p.pid !== viewerPid) {
        const pairKey = viewerPid < p.pid ? `${viewerPid}-${p.pid}` : `${p.pid}-${viewerPid}`;
        const pairList = this.interactionsByPair.get(pairKey);
        if (pairList) myInteractions = pairList.slice();
      }

      return {
        pid: p.pid,
        name: p.name,
        isHuman: p.isHuman,
        aiTakeover: p.aiTakeover,
        online: p.isHuman ? this.isTokenOnline(p.token) : true,
        isSelf: viewerPid !== null && p.pid === viewerPid,
        species: p.species,
        emoji: SPECIES_EMOJI[p.species] || "🧬",
        talent: SPECIES_TALENT[p.species] || "",
        role: p.role,
        taxonomicGroup: p.taxonomicGroup,
        hp: p.hp,
        alive: p.alive,
        deathRound: p.deathRound,
        attributes: showAttrs ? [...p.attributes] : [],
        attrsHidden: !showAttrs,
        hasPhotosynthesis,
        hasShell: p.hasShell,
        amnioticEggUsed: p.amnioticEggUsed,
        facultativePartnerId: p.facultativePartnerId,
        obligatePartnerId: p.obligatePartnerId,
        rootExpansionUnlocked: p.rootExpansionUnlocked,
        learnedToxins: [...p.learnedToxins],
        learnedRepellentCount: p.learnedRepellentFrom.size,
        learnedImmuneCount: p.learnedImmuneDefense.size,
        selfCleanImmuneRound: p.selfCleanImmuneRound,
        migrateImmuneUntilRound: p.migrateImmuneUntilRound,
        psychWarUnlockByPredator: { ...p.psychWarUnlockByPredator },
        stealthAmbushTargetId: (p.stealthAmbush && (gameOver || (viewerPid !== null && p.pid === viewerPid))) ? p.stealthAmbush.targetId : null,
        stealthAmbushRound: (p.stealthAmbush && (gameOver || (viewerPid !== null && p.pid === viewerPid))) ? p.stealthAmbush.activeRound : null,
        finalHostId: isPara(p) ? p.finalHostId : null,
        intermediateHostIds: isPara(p) ? [...p.intermediateHostIds] : [],
        myInteractions
      };
    });

    let myPrompt = null;
    let waitingForName = null;
    if (this.pendingPrompt) {
      waitingForName = this.players[this.pendingPrompt.pid].name;
      if (viewerToken && this.pendingPrompt.token === viewerToken) {
        myPrompt = {
          id: this.pendingPrompt.id,
          pid: this.pendingPrompt.pid,
          kind: this.pendingPrompt.kind,
          icon: this.pendingPrompt.icon,
          title: this.pendingPrompt.title,
          desc: this.pendingPrompt.desc,
          options: this.pendingPrompt.options,
          expiresAt: this.pendingPrompt.expiresAt,
          actionsLeft: this.currentTurnState ? this.currentTurnState.actionsLeft : null
        };
      }
    }

    const vote = this.endgameVote;
    if (vote && viewer?.isHuman && this.isTokenOnline(viewerToken) && !vote.approvals.has(viewerToken)) {
      myPrompt = {
        id: vote.id,
        kind: "modal",
        title: "现在结束残局？",
        desc: "第 20 回合已结束。所有在线玩家同意后，本局将结算为超时平局。15 秒内未投票视为同意。任何一票反对都会继续对局。",
        options: [{ label: "同意结束", value: true, primary: true }, { label: "继续对局", value: false }],
        expiresAt: vote.expiresAt
      };
    }

    const plants = this.players.filter(isPlant);
    const prosperityMinStreak = (!this.plantProsperityDisabled && plants.length === 3)
      ? Math.min(...plants.map(p => p.plantProsperityStreak))
      : 0;

    return {
      roundNum: this.roundNum,
      phase: this.phase,
      activePid: this.activePid,
      viewerPid,
      currentEra: this.currentEra,
      currentEraId: GameIds.normalizeEraId(this.currentEra),
      currentEraBuffs: this.currentEra ? ERA_BUFFS[this.currentEra] : [],
      currentPlague: this.currentPlague,
      currentPlagueId: GameIds.normalizeTaxonId(this.currentPlague),
      currentEvent: this.currentEvent,
      currentEventId: GameIds.normalizeEventId(this.currentEvent),
      currentEventDesc: this.currentEvent ? EVENT_DESC[this.currentEvent] : "",
      carnivoreCollapseRound: this.carnivoreCollapseRound,
      herbivoreCollapseRound: this.herbivoreCollapseRound,
      plantProsperityDisabled: this.plantProsperityDisabled,
      prosperityMinStreak,
      winType: this.winType,
      winnerIds: this.winnerIds,
      players: sanitizedPlayers,
      logs: this.logs.filter(l => l.onlyPid === null || l.onlyPid === undefined || l.onlyPid === viewerPid),
      lastAction: this.lastAction,
      envBanner: this.envBanner,
      myPrompt,
      waitingForName,
      allHumansEliminated: this.allHumansEliminated,
      speedupAnnouncedAt: this.speedupAnnouncedAt,
      aiSpeed: this.aiSpeed
    };
  }

  heal(p, amount, reason = "") {
    if (!p.alive || amount <= 0) return;
    const old = p.hp;
    p.hp = Math.min(6.0, roundHp(p.hp + amount));
    const diff = roundHp(p.hp - old);
    if (diff > 0 && reason) {
      this.addLog(`${p.name}(${p.species}) ${reason}，血量 +${fmtHp(diff)} → ${fmtHp(p.hp)}`, "heal");
    }
  }

  async damage(p, amount, source = null, opts = {}) {
    if (!p.alive || amount <= 0 || this.destroyed) return 0;
    const { isPlague = false, reason = "", ignoreShell = false } = opts;

    if (p.hasShell && !ignoreShell) {
      p.hasShell = false;
      p.tookDamageThisRound = true;
      this.addLog(`🐚 ${p.name}(软体动物) 触发贝壳抵御了本次伤害！`, "info");
      this.emitAction(p.pid, p.pid, "buff", "shield", `🛡️ ${p.name} 贝壳抵御伤害！`, null, null, "shell_block");
      return 0;
    }

    if (isPlague && p.species === "被子植物") amount *= 2.0;

    p.hp = roundHp(p.hp - amount);
    p.tookDamageThisRound = true;

    if (reason) {
      this.addLog(`${p.name}(${p.species}) ${reason}，血量 -${fmtHp(amount)} → ${fmtHp(Math.max(0, p.hp))}`, "damage");
    }

    this.pendingBroodParasitisms.forEach(para => {
      if (para.actorId === p.pid && this.roundNum === para.castRound + 1) {
        para.interrupted = true;
      }
    });

    if (isPlant(p) && source && isAnimal(source)) {
      p.damageFromAnimal[source.pid] = (p.damageFromAnimal[source.pid] || 0) + amount;
      if (p.damageFromAnimal[source.pid] >= 3.0 && !(source.pid in p.carnivorePlantUnlock)) {
        p.carnivorePlantUnlock[source.pid] = this.roundNum + 1;
        this.addLog(`🪴 ${p.name}(${p.species}) 累计受 ${source.name} 伤害 ≥3，下回合解锁【食肉者】！`, "skill");
      }
    }

    if (isAnimal(p) && source && isPara(source)) {
      p.damageFromParasite[source.pid] = (p.damageFromParasite[source.pid] || 0) + amount;
      if (p.damageFromParasite[source.pid] >= 2.0 && !p.learnedImmuneDefense.has(source.pid)) {
        p.learnedImmuneDefense.add(source.pid);
        p.immuneDefenseUnlockRound[source.pid] = this.roundNum + 1;
        this.addLog(`🛡️ ${p.name}(${p.species}) 累计受 ${source.name} 伤害 ≥2，习得【免疫防御】（下回合起生效）！`, "skill");
      }
    }

    this.emit();

    if (p.hp <= 0) {
      await this.handleDeath(p, source);
      return amount;
    }

    if (this.winType || this.checkVictory()) return amount;

    if (p.species === "爬行类" && !p.amnioticEggUsed && p.hp > 0 && p.hp <= 2.0) {
      let doHatch = true;
      if (this.isHumanControlled(p)) {
        doHatch = await this.waitPrompt({
          pid: p.pid, kind: "modal", icon: "🥚",
          title: `${p.name} 濒死触发【孵化羊膜卵】`,
          desc: `当前血量 ${fmtHp(p.hp)} (≤2)，是否立即孵化羊膜卵回复 +3 血？（整局游戏仅限一次）`,
          options: [
            { label: "暂不孵化", value: false },
            { label: "立即孵化 (+3 血)", value: true, primary: true }
          ],
          defaultVal: true
        });
      }
      if (doHatch && p.alive && !p.amnioticEggUsed) {
        p.amnioticEggUsed = true;
        this.heal(p, 3.0, "孵化羊膜卵");
        this.emitAction(p.pid, p.pid, "heal", "cross", `${p.name} 破壳【孵化羊膜卵】+3 血`, "hatch_egg");
      }
    }

    return amount;
  }

  async handleDeath(p, killer = null) {
    if (!p.alive) return;
    p.alive = false;
    p.hp = 0;
    p.deathRound = this.roundNum;
    p.stealthAmbush = null;
    this.addLog(`💀 ${p.name}(${p.species} · ${p.role}) 灭绝出局！${killer ? `（致死来源：${killer.name}）` : ""}`, "death");
    if (killer) this.recordInteraction(killer.pid, p.pid, `${killer.name} 击杀了 ${p.name}`);

    if (isPlant(p) || p.isConvertedParasite) this.plantProsperityDisabled = true;

    this.pendingBroodParasitisms = this.pendingBroodParasitisms.filter(x => x.actorId !== p.pid);

    if (["植物", "无脊椎动物", "脊椎动物"].includes(p.taxonomicGroup)) {
      if (this._deferCompetitiveRelease) {
        this._deferredReleaseDeaths.push(p);
      } else {
        this._applyCompetitiveReleaseFor(p);
      }
    }

    if (p.facultativePartnerId !== null) {
      const partner = this.players[p.facultativePartnerId];
      p.facultativePartnerId = null;
      if (partner.alive) {
        partner.facultativePartnerId = null;
        if (isPlant(partner)) partner.gaveUpPhotosynthesis = false;
        await this.damage(partner, 2.0, null, { reason: `兼性共生伙伴 ${p.name} 死亡` });
      }
    }

    if (p.obligatePartnerId !== null) {
      const partner = this.players[p.obligatePartnerId];
      p.obligatePartnerId = null;
      if (partner.alive) {
        partner.obligatePartnerId = null;
        this.addLog(`🔗 专性共生伙伴 ${partner.name} 因 ${p.name} 死亡连带出局！`, "death");
        await this.handleDeath(partner, null);
      }
    }

    for (const o of this.players) {
      if (!o.alive || !isPara(o)) continue;
      const wasHost = (o.finalHostId === p.pid) || o.intermediateHostIds.has(p.pid);
      o.intermediateHostIds.delete(p.pid);
      if (o.finalHostId === p.pid) {
        o.finalHostId = null;
        const livingInter = [...o.intermediateHostIds].filter(id => this.players[id].alive);
        if (livingInter.length > 0) {
          o.pendingHostSuccessionRound = this.roundNum + 1;
          this.addLog(`🦠 ${o.name} 的终宿主灭绝，下回合可执行【宿主继任】。`, "info");
        }
      }
      if (wasHost) {
        const hasHost = (o.finalHostId !== null && this.players[o.finalHostId].alive) ||
          [...o.intermediateHostIds].some(id => this.players[id].alive);
        if (!hasHost) {
          this.addLog(`🦠 ${o.name} 的全部宿主均已灭绝，立刻淘汰！`, "death");
          await this.handleDeath(o, null);
        }
      }
    }

    this.updateCollapseTimers();
    this._checkAllHumansEliminated();
    this.emit();
  }

  _checkAllHumansEliminated() {
    if (this.allHumansEliminated) return;
    const humans = this.players.filter(x => x.isHuman);
    if (humans.length > 0 && humans.every(x => !x.alive)) {
      this.allHumansEliminated = true;
      this.speedupAnnouncedAt = Date.now();
      if (!this.testFastMode) {
        this.aiSpeed = 1000;
        this.envPause = 1000;
      }
      this.addLog("⚡ 场上真人玩家已全部灭绝，游戏进入加速模式（AI 操作间隔统一为 1 秒）！", "warn");
    }
  }

  updateCollapseTimers() {
    const living = this.players.filter(p => p.alive);
    if (!living.some(isHerb) && this.carnivoreCollapseRound === null) {
      this.carnivoreCollapseRound = this.roundNum + 3;
      this.addLog(`⚠️ 食草动物全部灭绝！食肉动物将在第 ${this.carnivoreCollapseRound} 回合最开始全体出局！`, "warn");
    }
    if (!living.some(isPlant) && this.herbivoreCollapseRound === null) {
      this.herbivoreCollapseRound = this.roundNum + 3;
      this.addLog(`⚠️ 植物全部灭绝！食草动物将在第 ${this.herbivoreCollapseRound} 回合最开始全体出局！`, "warn");
    }
  }

  _applyCompetitiveReleaseFor(deadPlayer) {
    if (!deadPlayer || !["植物", "无脊椎动物", "脊椎动物"].includes(deadPlayer.taxonomicGroup)) return;
    for (const o of this.players) {
      if (o.alive && o.taxonomicGroup === deadPlayer.taxonomicGroup) {
        const bonus = o.competedWith.has(deadPlayer.pid) ? 2.0 : 1.0;
        this.heal(o, bonus, "触发【竞争释放】");
      }
    }
  }

  _flushDeferredCompetitiveRelease() {
    this._deferCompetitiveRelease = false;
    if (this._deferredReleaseDeaths.length === 0) return;
    const deaths = this._deferredReleaseDeaths;
    this._deferredReleaseDeaths = [];
    for (const deadPlayer of deaths) {
      this._applyCompetitiveReleaseFor(deadPlayer);
    }
  }

  _decayUnusedToxinBlocksFor(p) {
    if (!p || !p.alive || p.didAnimalPreyThisRound) return;
    const r = this.roundNum;
    for (const t of this.players) {
      if (!t.alive) continue;
      if ((t.toxinBlockPredator[p.pid] || 0) > 0 && (t.toxinBlockSetRound[p.pid] || 0) < r) {
        t.toxinBlockPredator[p.pid] -= 1;
        if (t.toxinBlockPredator[p.pid] <= 0) {
          delete t.toxinBlockPredator[p.pid];
          delete t.toxinBlockSetRound[p.pid];
        }
      }
    }
  }

  breakFacultative(a, b) {
    if (a.facultativePartnerId === b.pid) {
      a.facultativePartnerId = null;
      b.facultativePartnerId = null;
      if (isPlant(a)) a.gaveUpPhotosynthesis = false;
      if (isPlant(b)) b.gaveUpPhotosynthesis = false;
      this.addLog(`💔 ${a.name} 对 ${b.name} 发动攻击，兼性互利共生关系破裂！`, "warn");
      this.recordInteraction(a.pid, b.pid, `${a.name} 攻击 ${b.name}，兼性共生破裂`);
    }
  }

  checkVictory() {
    if (this.winType) return true;
    const living = this.players.filter(p => p.alive);
    if (living.length === 0) {
      this.winType = "全灭平局";
      this.winnerIds = [];
      return true;
    }

    const expandObligate = (ids) => {
      const res = new Set(ids);
      for (const id of [...res]) {
        const p = this.players[id];
        if (p.obligatePartnerId !== null && this.players[p.obligatePartnerId].alive) {
          res.add(p.obligatePartnerId);
        }
      }
      return [...res].sort((a, b) => a - b);
    };

    // 检查是否存在 >= 2 对专性互利共生关系同时达到了本次获胜条件
    const countWinningObligatePairs = (baseWinnerIds) => {
      const baseSet = new Set(baseWinnerIds);
      const pairs = new Set();
      for (const p of living) {
        if (p.obligatePartnerId !== null) {
          const partner = this.players[p.obligatePartnerId];
          if (partner && partner.alive && (baseSet.has(p.pid) || baseSet.has(partner.pid))) {
            const key = p.pid < partner.pid ? `${p.pid}-${partner.pid}` : `${partner.pid}-${p.pid}`;
            pairs.add(key);
          }
        }
      }
      return pairs.size;
    };

    const noteMultiObligateBlocked = () => {
      if (this._lastMultiObligateLogRound !== this.roundNum) {
        this._lastMultiObligateLogRound = this.roundNum;
        this.addLog("🔗 场上存在 ≥2 对专性互利共生关系同时达到获胜条件，暂不进行专性共生胜利结算，须待场上仅剩唯一一对专性共生关系后方可结算。", "warn");
      }
    };

    if (living.length === 2 && living[0].obligatePartnerId === living[1].pid) {
      this.winType = "专性互利共生胜利";
      this.winnerIds = [living[0].pid, living[1].pid];
      return true;
    }

    const carns = living.filter(isCarn);
    const nonCarnNonPlant = living.filter(p => !isCarn(p) && !isPlant(p));
    if (carns.length === 1 && nonCarnNonPlant.length === 0) {
      const plants = living.filter(isPlant);
      const baseWinners = [carns[0].pid, ...plants.map(x => x.pid)];
      if (countWinningObligatePairs(baseWinners) >= 2) {
        noteMultiObligateBlocked();
      } else {
        this.winType = "食肉动物专属胜利";
        this.winnerIds = expandObligate(baseWinners);
        return true;
      }
    }

    const paras = living.filter(isPara);
    if (paras.length === 1 && living.length === 2) {
      const para = paras[0];
      const other = living.find(p => p.pid !== para.pid);
      const livingInter = [...para.intermediateHostIds].filter(id => this.players[id].alive);
      if (other.pid === para.finalHostId && livingInter.length === 0) {
        this.winType = "寄生虫专属胜利";
        this.winnerIds = [para.pid];
        return true;
      }
    }

    if (!this.plantProsperityDisabled) {
      const allPlants = this.players.filter(isPlant);
      if (allPlants.length === 3 && allPlants.every(p => p.alive && p.plantProsperityStreak >= 3)) {
        const baseWinners = allPlants.map(p => p.pid);
        if (countWinningObligatePairs(baseWinners) >= 2) {
          noteMultiObligateBlocked();
        } else {
          this.winType = "植物专属胜利（生态繁荣）";
          this.winnerIds = expandObligate(baseWinners);
          return true;
        }
      }
    }

    if (living.length === 1) {
      this.winType = "通用胜利";
      this.winnerIds = [living[0].pid];
      return true;
    }

    return false;
  }

  async executeParasiteFeed(p, target) {
    const r = this.roundNum;
    const isFinal = (p.finalHostId === target.pid);
    const dmg = isFinal ? 0.5 : 1.0;

    this.emitAction(p.pid, target.pid, "attack", "parasite", `🦠 ${p.name} 捕食宿主 ${target.name}`, null, null, "parasite_feed");

    if (target.species === "被子植物" && Math.random() < 0.25) {
      this.heal(p, 0.5, `捕食 ${target.name}(被子植物触发25%免伤)`);
      this.recordInteraction(p.pid, target.pid, `${p.name} 捕食 ${target.name}（被子植物25%免伤）`);
      p.fedThisRound = true;
      p.roundsSinceFed = 0;
      this.emit();
      return true;
    }

    if (isPlant(target) && target.learnedRepellentFrom.has(p.pid) && r >= (target.repellentUnlockRound[p.pid] || 0)) {
      this.addLog(`🌿 ${target.name} 触发【天然驱虫剂】！`, "skill");
      this.recordInteraction(p.pid, target.pid, `${p.name} 捕食 ${target.name} 触发【天然驱虫剂】反伤`);
      this.emitAction(target.pid, p.pid, "attack", "toxin", `🌿 ${target.name} 天然驱虫剂反伤 ${p.name}`, null, null, "natural_repellent");
      await this.damage(target, 0.5, p, { reason: `被 ${p.name} 捕食(驱虫剂减伤)` });
      p.fedThisRound = true;
      p.roundsSinceFed = 0;
      if (this.checkVictory()) return true;
      await this.damage(p, 0.5, target, { reason: `中了 ${target.name} 的天然驱虫剂` });
      return true;
    }

    const actual = await this.damage(target, dmg, p, { reason: `被寄生虫 ${p.name} 捕食(${isFinal ? "终宿主" : "中间宿主"})` });
    if (actual <= 0) return false;
    if (this.checkVictory()) return true;

    this.recordInteraction(p.pid, target.pid, `${p.name} 捕食 ${target.name}（造成 ${fmtHp(actual)} 伤害）`);
    this.heal(p, 0.5, `成功捕食 ${target.name}`);
    p.fedThisRound = true;
    p.roundsSinceFed = 0;

    if (isPlant(target) && target.alive && !target.learnedRepellentFrom.has(p.pid) && Math.random() < 0.25) {
      target.learnedRepellentFrom.add(p.pid);
      target.repellentUnlockRound[p.pid] = r + 1;
      this.addLog(`🌿 ${target.name} 习得了针对 ${p.name} 的【天然驱虫剂】（下回合起生效）！`, "skill");
      this.recordInteraction(target.pid, p.pid, `${target.name} 习得针对 ${p.name} 的天然驱虫剂`);
    }

    if (isAnimal(target) && target.alive && target.learnedImmuneDefense.has(p.pid) && r >= (target.immuneDefenseUnlockRound[p.pid] || 0) && Math.random() < 0.5) {
      this.addLog(`🛡️ ${target.name} 触发【免疫防御】，彻底清除了体内的 ${p.name}！`, "skill");
      this.recordInteraction(target.pid, p.pid, `${target.name} 触发【免疫防御】彻底清除 ${p.name}`);
      this.emitAction(target.pid, p.pid, "buff", "shield", `${target.name} 【免疫防御】彻底清除 ${p.name}！`, "immune_clear");
      if (p.finalHostId === target.pid) {
        p.finalHostId = null;
        const livingInter = [...p.intermediateHostIds].filter(id => this.players[id].alive);
        if (livingInter.length > 0) p.pendingHostSuccessionRound = r + 1;
      } else {
        p.intermediateHostIds.delete(target.pid);
      }
      const hasHost = (p.finalHostId !== null && this.players[p.finalHostId].alive) ||
        [...p.intermediateHostIds].some(id => this.players[id].alive);
      if (!hasHost) {
        this.addLog(`🦠 ${p.name} 失去全部宿主，立刻淘汰！`, "death");
        await this.handleDeath(p, null);
      }
    }
    this.emit();
    return true;
  }

  async executePredation(pred, prey) {
    const r = this.roundNum;
    this.breakFacultative(pred, prey);
    const isAmbush = Boolean(
      isCarn(pred) && pred.stealthAmbush &&
      pred.stealthAmbush.activeRound === r &&
      pred.stealthAmbush.targetId === prey.pid
    );
    if (isAmbush) {
      pred.stealthAmbush = null;
      this.addLog(`🥷 ${pred.name}(${pred.species}) 对 ${prey.name}(${prey.species}) 触发【潜行伏击】！（伤害 3，回血 +2，无视一切防御/闪避/贝壳，仅受心理战反制）`, "skill");
      this.emitAction(pred.pid, prey.pid, "attack", "sword", `🥷 ${pred.name}(${pred.species}) 潜行伏击 ${prey.name}(${prey.species})`, "stealth_ambush", null, "stealth_ambush");
    } else {
      this.emitAction(pred.pid, prey.pid, "attack", "sword", `⚔️ ${pred.name}(${pred.species}) 捕食 ${prey.name}(${prey.species})`, null, null, isPlant(pred) ? "carnivore_plant" : "predation");
    }

    if (prey.species === "被子植物" && Math.random() < 0.25) {
      this.heal(pred, 1.0, `捕食 ${prey.name}(被子植物触发25%免伤)`);
      this.recordInteraction(pred.pid, prey.pid, `${pred.name} 捕食 ${prey.name}（被子植物25%免伤）`);
      this.emitAction(prey.pid, pred.pid, "buff", "shield", `🛡️ ${prey.name} 触发25%免伤`, null, null, "angiosperm_evade");
      return true;
    }

    if (isPlant(prey) && prey.learnedToxins.has(pred.species) && r >= (prey.toxinUnlockRound[pred.species] || 0)) {
      let actual = 0;
      if (Math.random() < 0.5) {
        actual = await this.damage(prey, 0.5, pred, { reason: `触发【毒素】对抗 ${pred.name}(捕食者不回血)` });
        if (this.checkVictory()) return actual > 0;
      } else {
        actual = await this.damage(prey, 1.0, pred, { reason: `触发【毒素】反伤 ${pred.name}` });
        if (this.checkVictory()) return actual > 0;
        await this.damage(pred, 0.5, prey, { reason: `中了 ${prey.name} 的毒素` });
        if (this.checkVictory()) return actual > 0;
      }
      prey.toxinBlockPredator[pred.pid] = 1;
      prey.toxinBlockSetRound[pred.pid] = r;
      this.addLog(`☠️ ${pred.name} 下次捕食无法以 ${prey.name} 为目标。`, "info");
      this.recordInteraction(pred.pid, prey.pid, `${pred.name} 捕食 ${prey.name} 触发【毒素】`);
      this.emitAction(prey.pid, pred.pid, "attack", "toxin", `☠️ ${prey.name} 毒素反制 ${pred.name}`, null, null, "release_toxin");
      if (isHerb(pred)) {
        prey.toxinHitCounts[pred.pid] = (prey.toxinHitCounts[pred.pid] || 0) + 1;
        if (prey.toxinHitCounts[pred.pid] >= 2) {
          prey.learnedToxins.delete(pred.species);
          delete prey.toxinUnlockRound[pred.species];
          delete prey.toxinHitCounts[pred.pid];
          this.addLog(`🧪 ${pred.name} 累计被 ${prey.name} 的该【毒素】攻击 2 次，该毒素已失效（${prey.name} 可随时再次产生针对它的毒素）。`, "info");
        }
      }
      return actual > 0;
    }

    if (!isAmbush && prey.species === "鸟类" && Math.random() < 0.5) {
      this.addLog(`🦅 ${prey.name}(鸟类) 触发【飞行】躲避了 ${pred.name} 的捕食！`, "skill");
      this.recordInteraction(pred.pid, prey.pid, `${pred.name} 捕食 ${prey.name}（鸟类飞行闪避）`);
      this.emitAction(prey.pid, pred.pid, "buff", "shield", `${prey.name} 展翅【飞行】闪避！`, "bird_fly");
      return false;
    }

    if (!isAmbush && prey.species === "环节动物" && pred.taxonomicGroup === "无脊椎动物" && Math.random() < 0.5) {
      this.addLog(`🪱 ${prey.name}(环节动物) 躲避了无脊椎动物 ${pred.name} 的捕食！`, "skill");
      this.recordInteraction(pred.pid, prey.pid, `${pred.name} 捕食 ${prey.name}（环节动物闪避）`);
      this.emitAction(prey.pid, pred.pid, "buff", "shield", `🛡️ ${prey.name} 闪避成功！`, null, null, "annelid_evade");
      return false;
    }

    const bonusDmg = isAmbush ? 0.0 : getPredationBonusDamage(pred, prey);
    const baseDmg = isAmbush ? 3.0 : (1.0 + bonusDmg);

    let dmg = baseDmg;

    // 记录本回合该阵营对该目标的攻击次数（防集火围攻）
    if (!this.targetedThisRoundByRole[pred.role]) this.targetedThisRoundByRole[pred.role] = {};
    this.targetedThisRoundByRole[pred.role][prey.pid] = (this.targetedThisRoundByRole[pred.role][prey.pid] || 0) + 1;

    // 食草动物被动防御/绝地反击（潜行伏击时无视两栖/哺乳天赋，且无法防御或绝地反击，猎物直接-3、捕食者+2）
    if (isHerb(prey) && isCarn(pred) && !isAmbush) {
      let reaction = "defend";
      if (this.isHumanControlled(prey)) {
        const defendLabel = bonusDmg > 0
          ? "🛡️ 防御 (25%-1且对方失败/50%-2/25%-3)"
          : "🛡️ 防御 (25%免伤/50%-1/25%-2)";
        reaction = await this.waitPrompt({
          pid: prey.pid, kind: "modal", icon: "⚔️",
          title: `${prey.name} 遭到 ${pred.name}(${pred.species}) 捕食！`,
          desc: `当前血量：${fmtHp(prey.hp)}（基础伤害 ${fmtHp(baseDmg)}${bonusDmg > 0 ? "，含物种天赋+1" : ""}）\n请选择你的被动响应（需先放弃防御才能发动绝地反击）：`,
          options: [
            { label: defendLabel, value: "defend", primary: true },
            { label: "💥 绝地反击 (自身-2,对方血量不变)", value: "counter", danger: true },
            { label: "不操作 (承受基础伤害)", value: "none" }
          ],
          defaultVal: "defend"
        });
      } else {
        reaction = this._aiDecideHerbReaction(prey, pred, baseDmg, false);
      }
      if (this.destroyed || this.checkVictory()) return false;

      if (reaction === "counter") {
        this.addLog(`💥 ${prey.name} 发动【绝地反击】对抗 ${pred.name}！`, "skill");
        this.recordInteraction(prey.pid, pred.pid, `${prey.name} 绝地反击 ${pred.name}（自身-2/对方血量不变）`);
        this.emitAction(prey.pid, pred.pid, "attack", "sword", `${prey.name} 【绝地反击】反制 ${pred.name}！`, "desperate_counter");
        await this.damage(prey, 2.0, pred, { reason: "绝地反击自损" });
        if (this.checkVictory()) return false;
        prey.desperateCounterCount += 1;
        if (prey.alive && !(pred.pid in prey.psychWarUnlockByPredator)) {
          prey.psychWarUnlockByPredator[pred.pid] = r + 1;
          this.addLog(`🧠 ${prey.name} 下回合起解锁针对 ${pred.name} 的【心理战】技能！`, "skill");
        }
        this.emit();
        return false;
      } else if (reaction === "defend") {
        const roll = Math.random();
        if (roll < 0.25) {
          if (bonusDmg > 0) {
            this.addLog(`🛡️ ${prey.name} 【防御】成功阻断捕食！因 ${pred.name}(${pred.species}) 天赋伤害+1，承受 ${fmtHp(bonusDmg)} 点伤害，${pred.name} 捕食失败。`, "skill");
            this.recordInteraction(pred.pid, prey.pid, `${pred.name} 捕食 ${prey.name}（防御阻断捕食，天赋扣${fmtHp(bonusDmg)}血）`);
            this.emitAction(prey.pid, pred.pid, "buff", "shield", `🛡️ ${prey.name} 防御阻断捕食！`, null, null, "defend");
            await this.damage(prey, bonusDmg, pred, { reason: `防御阻断 ${pred.name}(${pred.species}) 捕食(天赋伤害+1)` });
          } else {
            this.addLog(`🛡️ ${prey.name} 【防御】大成功！免受伤害且 ${pred.name} 捕食失败。`, "skill");
            this.recordInteraction(pred.pid, prey.pid, `${pred.name} 捕食 ${prey.name}（防御大成功免伤）`);
            this.emitAction(prey.pid, pred.pid, "buff", "shield", `🛡️ ${prey.name} 防御大成功！`, null, null, "defend");
          }
          return false;
        } else if (roll < 0.75) {
          dmg = 1.0 + bonusDmg;
          this.addLog(`🛡️ ${prey.name} 【防御】普通生效，承受 ${fmtHp(dmg)} 点伤害。`, "info");
        } else {
          dmg = 2.0 + bonusDmg;
          this.addLog(`🛡️ ${prey.name} 【防御】失误，承受 ${fmtHp(dmg)} 点伤害。`, "warn");
        }
      }
    }

    // 植物释放毒素决策（优化 AI：血量 >= 3.5 时积极学毒，<= 2.5 不自杀）
    if (isPlant(prey) && isAnimal(pred) && !prey.learnedToxins.has(pred.species)) {
      let learnToxin = false;
      if (this.isHumanControlled(prey)) {
        learnToxin = await this.waitPrompt({
          pid: prey.pid, kind: "modal", icon: "☠️",
          title: `${prey.name} 遭到 ${pred.name}(${pred.species}) 捕食！`,
          desc: `当前血量：${fmtHp(prey.hp)}。\n是否发动【释放毒素】？（本次承受 2 点伤害，习得针对「${pred.species}」的毒素；食草动物累计被同一毒素攻击 2 次后该毒素失效，可随时再次产生）`,
          options: [
            { label: "正常承受伤害", value: false },
            { label: "☠️ 释放毒素 (受2伤习得)", value: true, primary: true }
          ],
          defaultVal: false
        });
      } else {
        learnToxin = this._aiDecidePlantToxin(prey, pred);
      }
      if (learnToxin) {
        prey.learnedToxins.add(pred.species);
        prey.toxinUnlockRound[pred.species] = r + 1;
        prey.toxinHitCounts[pred.pid] = 0;
        this.addLog(`☠️ ${prey.name} 选择承受 2 伤，习得针对【${pred.species}】的毒素（下回合起生效）！`, "skill");
        this.recordInteraction(prey.pid, pred.pid, `${prey.name} 承受2伤习得针对 ${pred.species} 的毒素`);
        this.emitAction(prey.pid, pred.pid, "attack", "toxin", `☠️ ${prey.name} 释放毒素并习得抗性`, null, null, "release_toxin");
        const actual = await this.damage(prey, 2.0, pred, { reason: `释放毒素承受 ${pred.name} 捕食` });
        if (actual <= 0) return false;
        this.heal(pred, 1.0, `成功捕食 ${prey.name}`);
        // 按规则：植物被食草动物成功捕食后，若仍存活仍可触发似然竞争
      } else {
        const hadShellBefore = prey.hasShell;
        const actual = await this.damage(prey, dmg, pred, {
          reason: isAmbush ? `遭 ${pred.name}(${pred.species}) 【潜行伏击】捕食` : `被 ${pred.name}(${pred.species}) 捕食`,
          ignoreShell: isAmbush
        });
        if (actual <= 0) return false;
        if (isAmbush && hadShellBefore && prey.alive) {
          this.addLog(`🐚 ${prey.name} 的【贝壳】无法抵御潜行伏击，已保留用于防御下一次伤害。`, "info");
        }
        this.recordInteraction(
          pred.pid, prey.pid,
          isAmbush
            ? `${pred.name} 潜行伏击 ${prey.name}（造成 ${fmtHp(actual)} 伤害，自身+2血）`
            : `${pred.name} 捕食 ${prey.name}（造成 ${fmtHp(actual)} 伤害）`
        );
        this.heal(pred, isAmbush ? 2.0 : 1.0, isAmbush ? `【潜行伏击】成功捕食 ${prey.name}` : `成功捕食 ${prey.name}`);
      }
    } else {
      const hadShellBefore = prey.hasShell;
      const actual = await this.damage(prey, dmg, pred, {
        reason: isAmbush ? `遭 ${pred.name}(${pred.species}) 【潜行伏击】捕食` : `被 ${pred.name}(${pred.species}) 捕食`,
        ignoreShell: isAmbush
      });
      if (actual <= 0) return false;
      if (isAmbush && hadShellBefore && prey.alive) {
        this.addLog(`🐚 ${prey.name} 的【贝壳】无法抵御潜行伏击，已保留用于防御下一次伤害。`, "info");
      }
      this.recordInteraction(
        pred.pid, prey.pid,
        isAmbush
          ? `${pred.name} 潜行伏击 ${prey.name}（造成 ${fmtHp(actual)} 伤害，自身+2血）`
          : `${pred.name} 捕食 ${prey.name}（造成 ${fmtHp(actual)} 伤害）`
      );
      this.heal(pred, isAmbush ? 2.0 : 1.0, isAmbush ? `【潜行伏击】成功捕食 ${prey.name}` : `成功捕食 ${prey.name}`);
    }

    if (this.destroyed || this.checkVictory()) return true;

    if (prey.alive && ((isPlant(prey) && isHerb(pred)) || (isHerb(prey) && isCarn(pred)))) {
      const eligiblePeers = this.players.filter(t =>
        t.alive && t.role === prey.role && t.pid !== prey.pid &&
        t.pid !== prey.obligatePartnerId && t.hp >= prey.hp
      );
      if (eligiblePeers.length > 0) {
        let chosenPeer = null;
        if (this.isHumanControlled(prey)) {
          const pid = await this.waitPrompt({
            pid: prey.pid, kind: "modal", icon: "🎯",
            title: `${prey.name} 可发动【似然竞争】`,
            desc: `你被成功捕食（当前血量 ${fmtHp(prey.hp)}）。可指定一名血量 ≥ 你的同阵营角色使其血量 -1：`,
            options: [
              ...eligiblePeers.map(t => ({ label: `${t.name}(${t.species} HP:${fmtHp(t.hp)})`, value: t.pid, primary: true })),
              { label: "不发动", value: null }
            ],
            defaultVal: null
          });
          if (pid !== null) chosenPeer = this.players[pid];
        } else {
          chosenPeer = this._aiDecideApparentCompetition(prey, pred, eligiblePeers);
        }
        if (chosenPeer) {
          this.breakFacultative(prey, chosenPeer);
          this.recordInteraction(prey.pid, chosenPeer.pid, `${prey.name} 对 ${chosenPeer.name} 发动【似然竞争】(-1血)`);
          this.emitAction(prey.pid, chosenPeer.pid, "attack", "sword", `🎯 ${prey.name} 似然竞争 ➔ ${chosenPeer.name}`, null, null, "apparent_competition");
          await this.damage(chosenPeer, 1.0, prey, { reason: `遭 ${prey.name} 发动【似然竞争】` });
        }
      }
    }

    this.emit();
    return true;
  }

  async executeCompetition(actor, target) {
    this.breakFacultative(actor, target);
    actor.competedWith.add(target.pid);
    target.competedWith.add(actor.pid);

    const r1 = 1 + Math.floor(Math.random() * 6);
    const r2 = 1 + Math.floor(Math.random() * 6);
    const mult = actor.species === "被子植物" ? 2.0 : 1.0;

    this.addLog(`🎲 ${actor.name} 对 ${target.name} 发动【种间竞争】：骰子 ${r1} vs ${r2}${mult > 1 ? "（被子植物伤害翻倍）" : ""}`, "info");
    this.recordInteraction(actor.pid, target.pid, `${actor.name} 与 ${target.name} 种间竞争（${r1} vs ${r2}）`);
    this.emitAction(actor.pid, target.pid, "compete", "dice", `${actor.name} vs ${target.name} 种间竞争 (${r1}:${r2})`, "competition", { r1, r2 });

    if (r1 === r2) {
      await this.damage(actor, 1.0, target, { reason: "种间竞争平局" });
      if (this.checkVictory()) return;
      await this.damage(target, 1.0 * mult, actor, { reason: "种间竞争平局" });
    } else if (r1 > r2) {
      await this.damage(actor, 0.5, target, { reason: "种间竞争胜出" });
      if (this.checkVictory()) return;
      await this.damage(target, 1.5 * mult, actor, { reason: "种间竞争落败" });
    } else {
      await this.damage(actor, 1.5, target, { reason: "种间竞争落败" });
      if (this.checkVictory()) return;
      await this.damage(target, 0.5 * mult, actor, { reason: "种间竞争胜出" });
    }
    this.emit();
  }


  async start() {
    this.emit();

    const para = this.players.find(isPara);
    const hosts = this.players.filter(p => p.pid !== para.pid);
    if (this.isHumanControlled(para)) {
      const chosenId = await this.waitPrompt({
        pid: para.pid, kind: "modal", icon: "🦠",
        title: `${para.name}（寄生虫）开局指定初始宿主`,
        desc: "请选择你的初始终宿主（任意物种）：",
        options: hosts.map(h => ({ label: `#${h.pid + 1} ${h.name}(${h.species})`, value: h.pid })),
        defaultVal: this._aiPickInitialHost(para)
      });
      para.finalHostId = chosenId;
    } else {
      para.finalHostId = this._aiPickInitialHost(para);
    }
    if (this.destroyed) return;
    const initHost = this.players[para.finalHostId];
    this.addLog(`🦠 寄生虫 ${para.name} 开局指定 ${initHost.name}(${initHost.species}) 为终宿主。`, "info");
    this.recordInteraction(para.pid, initHost.pid, `${para.name} 开局指定 ${initHost.name} 为终宿主`);
    this.emitAction(para.pid, initHost.pid, "special", "parasite", `🦠 ${para.name} 锁定终宿主 ${initHost.name}`, null, null, "host_lock");
    await this.pauseAfterAiStep();

    while (!this.destroyed && !this.winType && this.roundNum < 60) {
      await this.runRound();
      if (!this.destroyed && !this.winType && this.roundNum === ENDGAME_VOTE_ROUND) {
        const approved = await this.waitForEndgameVote();
        if (this.destroyed) return;
        if (approved) {
          this.winType = "超时平局";
          this.winnerIds = [];
          this.addLog("残局结束，结算为超时平局。", "info");
        } else {
          this.phase = "round_start";
          this.addLog("有玩家选择继续对局，残局继续。", "info");
          this.emit();
        }
      }
    }

    if (this.destroyed) return;
    if (!this.winType) {
      this.winType = "超时平局(达到60回合)";
      this.winnerIds = this.players.filter(p => p.alive).map(p => p.pid);
    }
    this.phase = "ended";
    this.activePid = null;
    this.envBanner = null;
    this.emit();
  }

  async runRound() {
    this.roundNum += 1;
    const r = this.roundNum;
    this.targetedThisRoundByRole = {};
    this.addLog(`━━━━━━━━ 第 ${r} 回合开始 ━━━━━━━━`, "round");

    for (const p of this.players) {
      if (!p.alive) continue;
      p.fedThisRound = false;
      p.didAnimalPreyThisRound = false;
      p.tookDamageThisRound = false;
      p.usedCarnivorePlantThisRound = false;
      if (p.stealthAmbush && p.stealthAmbush.activeRound < r) {
        p.stealthAmbush = null;
      }
    }

    if (this.carnivoreCollapseRound === r) {
      for (const p of this.players.filter(x => x.alive && isCarn(x))) {
        this.addLog(`💥 生态崩溃：食肉动物 ${p.name} 灭绝！`, "death");
        await this.handleDeath(p);
      }
    }
    if (this.herbivoreCollapseRound === r) {
      for (const p of this.players.filter(x => x.alive && isHerb(x))) {
        this.addLog(`💥 生态崩溃：食草动物 ${p.name} 灭绝！`, "death");
        await this.handleDeath(p);
      }
    }
    if (this.checkVictory()) return;

    // 1. 独立展示【地质年代】动画
    this.currentEra = choice(ERAS);
    const eraBuffs = ERA_BUFFS[this.currentEra];
    this.addLog(`⏳ 地质年代：【${this.currentEra}】（受惠：${eraBuffs.join("、")} +1血）`, "env");
    const eraBeneficiaries = [];
    for (const p of this.players) {
      if (p.alive && eraBuffs.includes(p.species)) {
        this.heal(p, 1.0, `${this.currentEra}增益`);
        eraBeneficiaries.push(`${p.name}(${p.species})`);
      }
    }
    await this.showEnvBanner(
      "era", "⏳",
      `第 ${r} 回合 · 地质年代：${this.currentEra}`,
      `受惠物种（血量 +1）：${eraBuffs.join("、")}`,
      eraBeneficiaries.length ? `本回合增益：${eraBeneficiaries.join("、")}` : "场上暂无该年代受惠物种"
    );
    if (this.destroyed) return;

    // 2. 独立展示【随机瘟疫】动画（每 3 回合）
    this.currentPlague = null;
    if (r % 3 === 0) {
      this.currentPlague = choice(PLAGUE_GROUPS);
      this.addLog(`☣️ 随机瘟疫爆发！目标群体：【${this.currentPlague}】`, "warn");
      const plaguedNames = [];
      const plagueDamages = [];
      this._deferCompetitiveRelease = true;
      this._deferredReleaseDeaths = [];
      try {
        for (const p of this.players) {
          if (p.alive && p.taxonomicGroup === this.currentPlague) {
            if (p.species === "蕨类植物") {
              this.addLog(`🌿 ${p.name}(蕨类植物) 免疫植物瘟疫。`, "info");
              continue;
            }
            plaguedNames.push(`${p.name}(${p.species})`);
            const dealt = await this.damage(p, 1.0, null, { isPlague: true, reason: `遭遇${this.currentPlague}瘟疫` });
            if (dealt > 0) plagueDamages.push({ pid: p.pid, delta: dealt });
          }
        }
      } finally {
        this._flushDeferredCompetitiveRelease();
      }
      if (this.destroyed || this.checkVictory()) return;
      await this.showEnvBanner(
        "plague", "☣️",
        `第 ${r} 回合 · 瘟疫爆发：${this.currentPlague}`,
        `受感染目标血量 -1（被子植物双倍，蕨类植物免疫）`,
        plaguedNames.length ? `受感染：${plaguedNames.join("、")}` : "无存活受感染目标",
        { plagueDamages }
      );
      if (this.destroyed || this.checkVictory()) return;
    }

    // 3. 独立展示【地质事件】动画
    this.currentEvent = choice(EVENTS);
    this.addLog(`🌋 地质事件：【${this.currentEvent}】— ${EVENT_DESC[this.currentEvent]}`, "env");
    await this.resolveGeologicalEvent(this.currentEvent);
    if (this.destroyed || this.checkVictory()) return;
    await this.showEnvBanner(
      "event", "🌋",
      `第 ${r} 回合 · 地质事件：${this.currentEvent}`,
      EVENT_DESC[this.currentEvent],
      "环境结算完成，即将进入玩家行动阶段"
    );
    if (this.destroyed || this.checkVictory()) return;

    // 清除环境演出卡片，进入持续事件结算
    this.envBanner = null;

    const remPara = [];
    for (const para of this.pendingBroodParasitisms) {
      if (para.triggerRound === r) {
        const actor = this.players[para.actorId];
        const target = this.players[para.targetId];
        if (actor.alive && !para.interrupted) {
          this.heal(actor, 2.0, `对 ${target.name} 的【育幼寄生】生效`);
          this.recordInteraction(actor.pid, target.pid, `${actor.name} 的【育幼寄生】生效（+2/-1）`);
          if (target.alive) await this.damage(target, 1.0, actor, { reason: `受到 ${actor.name} 的【育幼寄生】结算` });
          if (this.destroyed || this.checkVictory()) return;
        } else if (actor.alive && para.interrupted) {
          this.addLog(`💨 ${actor.name} 的【育幼寄生】因中途受伤而失效。`, "info");
        }
      } else {
        remPara.push(para);
      }
    }
    this.pendingBroodParasitisms = remPara;

    for (const p of this.players) {
      if (!p.alive) continue;
      if (p.pendingReproduceRound === r) {
        this.heal(p, 2.0, "【繁殖】生效");
        p.pendingReproduceRound = null;
      }
      if (p.pendingMigrateHealRound === r) {
        this.heal(p, 3.0, "【迁徙】摆脱寄生回血");
        p.pendingMigrateHealRound = null;
      }
    }

    {
      const visited = new Set();
      for (const p of this.players) {
        if (!p.alive || visited.has(p.pid)) continue;
        if (p.facultativePartnerId !== null) {
          const partner = this.players[p.facultativePartnerId];
          if (partner.alive) {
            this.heal(p, 0.5, "兼性共生每回合");
            this.heal(partner, 0.5, "兼性共生每回合");
            visited.add(p.pid); visited.add(partner.pid);
          }
        } else if (p.obligatePartnerId !== null) {
          const partner = this.players[p.obligatePartnerId];
          if (partner.alive) {
            this.heal(p, 0.5, "专性共生每回合");
            this.heal(partner, 0.5, "专性共生每回合");
            visited.add(p.pid); visited.add(partner.pid);
          }
        }
      }
    }

    const livingPlants = this.players.filter(p => p.alive && isPlant(p));
    if (livingPlants.length > 1) {
      for (const p of livingPlants) {
        if (p.species === "苔藓") {
          await this.damage(p, 0.5, null, { reason: "苔藓竞争劣势" });
          if (this.destroyed || this.checkVictory()) return;
        }
      }
    }

    this.emit();
    if (this.checkVictory()) return;

    const orderGroups = [
      this.players.filter(p => p.alive && isPara(p)),
      this.players.filter(p => p.alive && isCarn(p)),
      this.players.filter(p => p.alive && isHerb(p)),
      this.players.filter(p => p.alive && isPlant(p))
    ];

    for (const group of orderGroups) {
      for (const p of group) {
        if (this.destroyed) return;
        if (!p.alive) continue;
        if (p.stealthAmbush && p.stealthAmbush.activeRound === r) {
          const ambushTarget = this.players[p.stealthAmbush.targetId];
          if (!ambushTarget || !ambushTarget.alive || (ambushTarget.predatorBlockedUntil[p.pid] || -1) >= r) {
            p.stealthAmbush = null;
            this.addLog(`💨 你准备的【潜行伏击】因目标无法被捕食而失效（仅自己可见）。`, "warn", p.pid);
          }
        }
        this.activePid = p.pid;
        if (this.isHumanControlled(p)) {
          await this.runHumanTurn(p);
        } else {
          this.phase = "ai";
          this.emit();
          await this._sleep(Math.round(this.aiSpeed * 0.45));
          if (this.destroyed) return;
          await this.runAiTurn(p);
        }
        if (p.stealthAmbush && p.stealthAmbush.activeRound <= r) {
          p.stealthAmbush = null;
        }
        this._decayUnusedToxinBlocksFor(p);
        if (this.checkVictory()) return;
      }
    }
    this.activePid = null;

    for (const p of this.players) {
      if (!p.alive) continue;
      if (!p.fedThisRound) {
        p.roundsSinceFed += 1;
        if (isPara(p) && p.roundsSinceFed >= 1) {
          await this.damage(p, 1.0, null, { reason: "本回合未成功捕食(饥饿)" });
          if (this.destroyed || this.checkVictory()) return;
        } else if ((isCarn(p) || isHerb(p)) && p.roundsSinceFed >= 2) {
          await this.damage(p, 1.0, null, { reason: "连续2回合未成功捕食(饥饿)" });
          if (this.destroyed || this.checkVictory()) return;
        }
      }
      if (!p.alive) continue;

      if (p.species === "软体动物" && !p.tookDamageThisRound) {
        p.hasShell = true;
        this.addLog(`🐚 ${p.name}(软体动物) 本回合未受伤，制造了一枚【贝壳】！`, "skill");
      }

      if (isPlant(p)) {
        if (p.hp >= 3.0) {
          p.hpGe3Streak += 1;
          if (p.hpGe3Streak >= 2 && !p.rootExpansionUnlocked) {
            p.rootExpansionUnlocked = true;
            this.addLog(`🌱 ${p.name}(${p.species}) 连续2回合结束时血量≥3，解锁【根系扩张】！`, "skill");
          }
        } else {
          p.hpGe3Streak = 0;
        }
        p.plantProsperityStreak = p.hp >= 3.0 ? p.plantProsperityStreak + 1 : 0;
      }
    }

    this.updateCollapseTimers();
    this.checkVictory();
    this.emit();
  }

  async resolveGeologicalEvent(ev) {
    if (ev === "盘古大陆分裂") {
      this.players.forEach(p => {
        p.facultativePartnerId = null;
        p.obligatePartnerId = null;
        if (isPlant(p)) p.gaveUpPhotosynthesis = false;
      });
      return;
    }
    this._deferCompetitiveRelease = true;
    this._deferredReleaseDeaths = [];
    try {
      for (const p of this.players) {
        if (!p.alive) continue;
        if (ev === "寒武纪生命大爆发") { this.heal(p, 2.0, "寒武纪大爆发"); continue; }
        if (ev === "埃迪卡拉纪") { if (p.taxonomicGroup === "无脊椎动物") this.heal(p, 1.0, "埃迪卡拉纪"); continue; }
        if (ev === "志留纪生物多样性事件") { if (isPlant(p)) this.heal(p, 1.0, "志留纪多样性事件"); continue; }
        if (ev === "早三叠世生物复苏事件") {
          if (p.attributes.has("r策略")) this.heal(p, 1.5, "早三叠世生物复苏(r策略)");
          else if (!p.attributes.has("K策略")) this.heal(p, 0.5, "早三叠世生物复苏");
          continue;
        }
        if (ev === "大奥陶纪生物辐射事件") {
          if (p.attributes.has("K策略")) this.heal(p, 1.5, "大奥陶纪生物辐射(K策略)");
          else if (!p.attributes.has("r策略")) this.heal(p, 0.5, "大奥陶纪生物辐射");
          continue;
        }

        if (p.species === "节肢动物") continue;
        if (p.species === "苔藓" && ev !== "西伯利亚火山大爆发") continue;

        let dmg = 0;
        if (ev === "紫色地球事件" && isPlant(p)) dmg = 1.0;
        else if (ev === "休伦冰河期") {
          if (p.species === "裸子植物" || p.attributes.has("耐寒")) dmg = 0;
          else dmg = p.attributes.has("耐热") ? 1.5 : 1.0;
        } else if (ev === "古新世始新世极热事件") {
          if (p.attributes.has("耐热")) dmg = 0;
          else dmg = p.attributes.has("耐寒") ? 1.5 : 1.0;
        } else if (ev === "卡尼期洪积事件") {
          if (p.species === "裸子植物" || p.attributes.has("喜湿")) dmg = 0;
          else dmg = p.attributes.has("喜干") ? 1.5 : 1.0;
        } else if (ev === "石炭纪雨林崩溃事件") {
          if (p.attributes.has("喜干")) dmg = 0;
          else dmg = p.attributes.has("喜湿") ? 1.5 : 1.0;
        } else if (ev === "大氧化事件") {
          if (p.attributes.has("适应高氧")) dmg = 0;
          else dmg = p.attributes.has("适应低氧") ? 1.5 : 1.0;
        } else if (ev === "泥盆纪海洋富营养化事件") {
          if (p.attributes.has("适应低氧")) dmg = 0;
          else dmg = p.attributes.has("适应高氧") ? 1.5 : 1.0;
        } else if (ev === "西伯利亚火山大爆发") {
          if (p.species === "苔藓") {
            const newHp = Math.ceil(p.hp * 0.25);
            dmg = Math.max(0, roundHp(p.hp - newHp));
          } else if (isCarn(p)) dmg = 1.0;
        } else if (ev === "小行星坠落" && (isPlant(p) || isHerb(p))) dmg = 1.0;
        else if (ev === "白垩纪末大灭绝" && p.species !== "哺乳类") dmg = 1.0;
        else if (ev === "二叠纪末大灭绝") dmg = 1.0;

        if (dmg > 0) await this.damage(p, dmg, null, { reason: `受【${ev}】影响` });
      }
    } finally {
      this._flushDeferredCompetitiveRelease();
    }
  }

  async runHumanTurn(p) {
    const r = this.roundNum;
    const canRep = !isPlant(p) && (r - p.lastReproduceRound >= 2);
    const canMig = !isPara(p) && (r - p.lastMigrateRound >= 2);

    if (canRep || canMig) {
      this.phase = "opening";
      const opts = [];
      if (canRep) opts.push({
        label: "🐣 繁殖 (下回合+2血)", value: "reproduce", color: "emerald",
        tip: "放弃本回合其他操作（防御除外），直接结束回合；下回合开始时血量+2（2回合后方可再次执行）。"
      });
      if (canMig) opts.push({
        label: `🏃 迁徙 (3回合防新寄生${this.isParasitized(p) ? "+3血" : ""})`, value: "migrate", color: "sky",
        tip: "放弃本回合其他操作（防御除外），直接结束回合；未来3回合不能被指定为寄生虫新目标，若已被寄生则下回合免疫寄生虫捕食且血量+3（2回合后方可再次执行）。"
      });
      opts.push({
        label: "▶ 跳过，进入常规主动操作 (最多3次)", value: "skip", color: "dark",
        tip: "不执行繁殖或迁徙，进入本回合最多3次主动操作阶段。"
      });

      const choiceVal = await this.waitPrompt({
        pid: p.pid, kind: "opening",
        title: `轮到 ${p.name}（${p.species} · ${p.role}）— 回合开局抉择`,
        desc: "选择繁殖/迁徙将直接结束本回合，或跳过进入常规操作。",
        options: opts, defaultVal: "skip"
      });
      if (this.destroyed) return;
      if (choiceVal === "reproduce") {
        p.lastReproduceRound = r;
        p.pendingReproduceRound = r + 1;
        this.addLog(`🐣 ${p.name} 选择【繁殖】，下回合血量 +2，本回合结束。`, "info");
        this.emitAction(p.pid, p.pid, "heal", "cross", `${p.name} 【繁殖】孕育生命`, "reproduce");
        return;
      } else if (choiceVal === "migrate") {
        p.lastMigrateRound = r;
        p.migrateImmuneUntilRound = r + 3;
        const paraed = this.isParasitized(p);
        if (paraed) {
          p.pendingMigrateHealRound = r + 1;
          p.migrateParasiteImmuneRound = r + 1;
        }
        this.addLog(`🏃 ${p.name} 选择【迁徙】（未来3回合不被新寄生${paraed ? "，下回合免寄生捕食且+3血" : ""}），本回合结束。`, "info");
        this.emitAction(p.pid, p.pid, "buff", "shield", `${p.name} 跨海【迁徙】`, "migrate");
        return;
      }
    }

    this.phase = "action";
    const st = {
      actionsLeft: 3, didPrey: false, didCompete: false, didBroodParasitism: false,
      didRoot: false, didPsychWar: false, didSelfClean: false, didHostSuccession: false
    };
    this.currentTurnState = st;

    while (st.actionsLeft > 0 && p.alive && !this.checkVictory() && !this.destroyed && this.isHumanControlled(p)) {
      const avail = this.computeAvailableActions(p, st);
      const act = await this.waitPrompt({
        pid: p.pid, kind: "action",
        title: `轮到 ${p.name}（${p.species} · ${p.role}）行动`,
        desc: `剩余主动操作：${st.actionsLeft}/3`,
        options: avail, defaultVal: { actionType: "end_turn" }
      });
      if (this.destroyed || !act || act.actionType === "end_turn") break;

      const target = (act.targetId !== undefined && act.targetId !== null) ? this.players[act.targetId] : null;
      await this._applyHumanAction(p, st, act.actionType, target);
    }

    this.currentTurnState = null;

    if (this.destroyed || this.checkVictory()) return;

    if (!this.isHumanControlled(p) && p.alive && !this.checkVictory() && !this.destroyed) {
      await this.runAiTurn(p, st);
      return;
    }

    if (p.alive && isPlant(p) && !p.usedCarnivorePlantThisRound) {
      const preHp = p.hp;
      this.heal(p, 1.0, "自动发动【光合作用】");
      this.emitAction(p.pid, p.pid, "heal", "cross", `${p.name} 【光合作用】+1 血`, "photosynthesis");
      if (p.gaveUpPhotosynthesis) {
        this.emit();
        await new Promise(r => setTimeout(r, 550));
        if (!this.destroyed && p.alive) {
          p.hp = preHp;
          this.addLog(`${p.name} 处于互利共生，触发【光合产物分流】-1 血（用于维持共生开销，血量 → ${p.hp}）`, "info");
          this.emitAction(p.pid, p.pid, "buff", "bond", `${p.name} 【光合产物分流】-1 血`, "symbiosis");
        }
      }
    }
    this.emit();
  }

  async _applyHumanAction(p, st, type, target) {
    const r = this.roundNum;
    if (type === "parasite_feed") {
      st.didPrey = true; st.actionsLeft--;
      await this.executeParasiteFeed(p, target);
    } else if (type === "animal_prey") {
      const cands = this.players.filter(t => t.alive && t.pid !== p.obligatePartnerId && (
        isCarn(p) ? (isHerb(t) && (t.predatorBlockedUntil[p.pid] || -1) < r) : isPlant(t)
      ));
      cands.forEach(t => {
        if ((t.toxinBlockPredator[p.pid] || 0) > 0) {
          t.toxinBlockPredator[p.pid] -= 1;
          if (t.toxinBlockPredator[p.pid] <= 0) {
            delete t.toxinBlockPredator[p.pid];
            delete t.toxinBlockSetRound[p.pid];
          }
        }
      });
      p.didAnimalPreyThisRound = true;
      st.didPrey = true; st.actionsLeft--;
      const ok = await this.executePredation(p, target);
      if (ok) { p.fedThisRound = true; p.roundsSinceFed = 0; }
    } else if (type === "stealth_ambush") {
      if (st.didPrey || (r - p.lastStealthAmbushRound < 2) || !target || !target.alive || !isHerb(target) || target.pid === p.obligatePartnerId) return;
      p.stealthAmbush = { targetId: target.pid, castRound: r, activeRound: r + 1 };
      p.lastStealthAmbushRound = r;
      st.didPrey = true; st.actionsLeft--;
      this.addLog(`🥷 你已暗中对 ${target.name} 发动【潜行伏击】（仅自己可见），下回合对其捕食将造成 3 点伤害、自身 +2 血，对方无法防御与绝地反击，且无视飞行/贝壳。`, "skill", p.pid);
    } else if (type === "carnivore_plant") {
      st.didPrey = true; st.actionsLeft--;
      p.usedCarnivorePlantThisRound = true;
      p.lastCarnivorePlantRound = r;
      await this.executePredation(p, target);
    } else if (type === "host_succession") {
      p.intermediateHostIds.delete(target.pid);
      p.finalHostId = target.pid;
      p.pendingHostSuccessionRound = null;
      st.didHostSuccession = true; st.actionsLeft--;
      this.addLog(`👑 ${p.name} 指定 ${target.name} 继任为新终宿主。`, "skill");
      this.recordInteraction(p.pid, target.pid, `${p.name} 指定 ${target.name} 继任终宿主`);
      this.emitAction(p.pid, target.pid, "special", "parasite", `👑 ${p.name} 宿主继任 ➔ ${target.name}`, null, null, "host_succession");
    } else if (type === "host_switch") {
      if (p.finalHostId !== null && this.players[p.finalHostId].alive) p.intermediateHostIds.add(p.finalHostId);
      p.intermediateHostIds.delete(target.pid);
      p.finalHostId = target.pid;
      p.lastHostSwitchRound = r;
      p.pendingHostSuccessionRound = null;
      st.actionsLeft--;
      this.addLog(`🔄 ${p.name} 将终宿主转换为 ${target.name}(${target.species})。`, "skill");
      this.recordInteraction(p.pid, target.pid, `${p.name} 将终宿主转换为 ${target.name}`);
      this.emitAction(p.pid, target.pid, "special", "parasite", `🔄 ${p.name} 宿主转换 ➔ ${target.name}`, null, null, "host_switch");
    } else if (type === "compete") {
      st.didCompete = true; st.actionsLeft--;
      await this.executeCompetition(p, target);
    } else if (type === "brood_parasitism") {
      this.breakFacultative(p, target);
      this.pendingBroodParasitisms.push({ actorId: p.pid, targetId: target.pid, castRound: r, triggerRound: r + 2, interrupted: false });
      st.didBroodParasitism = true; st.actionsLeft--;
      this.addLog(`🪲 ${p.name} 对 ${target.name} 发动【育幼寄生】（第 ${r + 2} 回合结算）。`, "info");
      this.recordInteraction(p.pid, target.pid, `${p.name} 对 ${target.name} 发动【育幼寄生】`);
      this.emitAction(p.pid, target.pid, "special", "parasite", `🪲 ${p.name} 育幼寄生 ➔ ${target.name}`, null, null, "brood_parasitism");
    } else if (type === "self_clean") {
      p.selfCleanImmuneRound = r + 1;
      st.didSelfClean = true; st.actionsLeft--;
      this.addLog(`🧼 ${p.name} 发动【自我清洁】，下回合免疫寄生虫捕食。`, "skill");
      this.emitAction(p.pid, p.pid, "buff", "shield", `${p.name} 发动【自我清洁】`, "self_clean");
    } else if (type === "psych_war") {
      p.predatorBlockedUntil[target.pid] = Math.max(p.predatorBlockedUntil[target.pid] || -1, r + 1);
      p.lastPsychWarRound = r;
      st.didPsychWar = true; st.actionsLeft--;
      if (target.stealthAmbush && target.stealthAmbush.targetId === p.pid && target.stealthAmbush.activeRound === r + 1) {
        target.stealthAmbush = null;
        this.addLog(`💨 你对 ${p.name} 准备的【潜行伏击】因对方发动心理战而失效（仅自己可见）。`, "warn", target.pid);
      }
      this.addLog(`🧠 ${p.name} 对 ${target.name} 发动【心理战】，下回合无法捕食自己！`, "skill");
      this.recordInteraction(p.pid, target.pid, `${p.name} 对 ${target.name} 发动【心理战】`);
      this.emitAction(p.pid, target.pid, "buff", "shield", `${p.name} 【心理战】震慑 ${target.name}`, "psych_war");
    } else if (type === "root_expansion") {
      this.breakFacultative(p, target);
      this.recordInteraction(p.pid, target.pid, `${p.name} 对 ${target.name} 发动【根系扩张】`);
      this.emitAction(p.pid, target.pid, "attack", "sword", `${p.name} 【根系扩张】穿刺 ${target.name}`, "root_expansion");
      await this.damage(target, 1.0, p, { reason: `遭 ${p.name} 【根系扩张】吸取` });
      if (this.checkVictory()) return;
      this.heal(p, 1.0, "【根系扩张】");
      p.lastRootExpansionRound = r;
      st.didRoot = true; st.actionsLeft--;
    } else if (type === "parasitic_spec") {
      p.species = "寄生虫"; p.role = "寄生虫"; p.taxonomicGroup = "寄生虫";
      p.isConvertedParasite = true; p.convertedRound = r; p.roundsSinceFed = 0; p.lastHostSwitchRound = r - 1;
      p.rootExpansionUnlocked = false; p.hpGe3Streak = 0; p.plantProsperityStreak = 0;
      p.learnedToxins.clear(); p.toxinUnlockRound = {}; p.learnedRepellentFrom.clear(); p.repellentUnlockRound = {}; p.carnivorePlantUnlock = {};
      this.parasiticSpecUsed = true; this.plantProsperityDisabled = true; p.finalHostId = target.pid;
      st.actionsLeft--;
      this.updateCollapseTimers();
      this.addLog(`🦠 ${p.name} 发动【寄生特化】转为寄生虫，指定 ${target.name} 为终宿主！生态繁荣永久失效。`, "warn");
      this.recordInteraction(p.pid, target.pid, `${p.name} 寄生特化并指定 ${target.name} 为终宿主`);
      this.emitAction(p.pid, target.pid, "special", "parasite", `🦠 ${p.name} 寄生特化 ➔ ${target.name}`, null, null, "parasitic_spec");
    } else if (type === "symbiosis_facultative" || type === "symbiosis_obligate") {
      const isOb = (type === "symbiosis_obligate");
      let accepted = false;
      if (this.isHumanControlled(target)) {
        accepted = await this.waitPrompt({
          pid: target.pid, kind: "modal", icon: "🤝",
          title: `${p.name} 邀请 ${target.name} 建立【${isOb ? "专性" : "兼性"}互利共生】`,
          desc: isOb
            ? "专性互利共生：每回合各+0.5血，不可互攻，同生共死，一方获胜另一方连带获胜（≥2对同时达标须待仅剩唯一一对时结算）。植物共生期间回合末触发【光合产物分流】（光合+1后分流-1）并暂停寄生特化，解除后恢复。"
            : "兼性互利共生：每回合各+0.5血，一方死亡另一方-2血，互攻即破裂。植物共生期间回合末触发【光合产物分流】（光合+1后分流-1）并暂停寄生特化，解除后恢复。",
          options: [{ label: "拒绝", value: false }, { label: "同意结盟", value: true, primary: true }],
          defaultVal: false
        });
      } else {
        accepted = this._aiEvaluateSymbiosis(target, p, isOb);
      }
      st.actionsLeft--;
      if (accepted) {
        if (isOb) { p.obligatePartnerId = target.pid; target.obligatePartnerId = p.pid; }
        else { p.facultativePartnerId = target.pid; target.facultativePartnerId = p.pid; }
        if (isPlant(p)) p.gaveUpPhotosynthesis = true;
        if (isPlant(target)) target.gaveUpPhotosynthesis = true;
        this.addLog(`🤝 ${p.name} 与 ${target.name} 达成【${isOb ? "专性" : "兼性"}互利共生】！`, "skill");
        this.recordInteraction(p.pid, target.pid, `${p.name} 与 ${target.name} 达成${isOb ? "专性" : "兼性"}互利共生`);
        this.emitAction(p.pid, target.pid, "symbiosis", "bond", `🤝 ${p.name} & ${target.name} 达成${isOb ? "专性" : "兼性"}共生！`, null, null, isOb ? "symbiosis_obligate" : "symbiosis_facultative");
      } else {
        this.addLog(`🚫 ${target.name} 拒绝了 ${p.name} 的${isOb ? "专性" : "兼性"}互利共生邀请。`, "info");
      }
    }
    this.emit();
  }

}

Object.assign(OnlineBioEvolutionGame.prototype, aiMethods);

module.exports = { OnlineBioEvolutionGame };
