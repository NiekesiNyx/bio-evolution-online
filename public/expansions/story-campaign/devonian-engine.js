// ============================================================================
// 《竞生岛》单机剧情战役 · 第四关：泥盆纪大逃杀 状态机模块
// 路径：public/expansions/story-campaign/devonian-engine.js
// ============================================================================

(function (global) {
  "use strict";

  const Shared = global.StoryCampaignShared;
  const StoryCampaign = global.StoryCampaign;
  const devonian = global.DEVONIAN_LEVEL_4;
  if (!Shared || !StoryCampaign || !devonian) return;

  const {
    AI_CARNIVORE_MS,
    AI_PARASITE_RESULT_MS,
    saveLedger,
    getChapterLedger,
    copyRunState,
    clampHp,
    safeSound,
    FIN_ICON,
    LUNG_ICON,
    buildSceneHtml
  } = Shared;

  const CHAPTER_ID = "devonian";
  const devArt = devonian.art || {};

  // 本关新增进化特征 SVG 图标
  const KIDNEY_ICON = `
    <svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true">
      <path d="M13 4c-5 0-8 4-7 9 1 4 5 6 8 4 2-1 2-4 1-6-1-2 1-4 0-6-1-1-1-1-2-1z" fill="#3a2926" stroke="#f2b880" stroke-width="1.3"/>
      <path d="M23 4c5 0 8 4 7 9-1 4-5 6-8 4-2-1-2-4-1-6 1-2-1-4 0-6 1-1 1-1 2-1z" fill="#3a2926" stroke="#f2b880" stroke-width="1.3"/>
      <path d="M18 11v8" stroke="#7dd3fc" stroke-width="1.3" stroke-linecap="round"/>
    </svg>`;

  const LIMBS_ICON = `
    <svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true">
      <path d="M5 10c6-2 13-2 20 0" fill="none" stroke="#e5c787" stroke-width="2.1" stroke-linecap="round"/>
      <path d="M12 10l-3 7m0 0l-3 2m3-2l1 3m-1-3l3 2" fill="none" stroke="#f5d996" stroke-width="1.4" stroke-linecap="round"/>
      <path d="M23 10l3 7m0 0l-2 2m2-2l1 3m-1-3l3 1" fill="none" stroke="#f5d996" stroke-width="1.4" stroke-linecap="round"/>
    </svg>`;

  const LANDING_ICON = `
    <svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true">
      <path d="M2 16c6-2 10 1 16-2 6-3 10-3 16-2v8H2z" fill="#2c3a27" stroke="#c8d88a" stroke-width="1.1"/>
      <path d="M16 12l3-6 4 2m-4-2l-4 3" fill="none" stroke="#fde68a" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="24" cy="7" r="2.2" fill="#fde68a"/>
    </svg>`;

  function isPlant(p) {
    return global.GameIds ? global.GameIds.isPlant(p) : p?.role === "植物";
  }
  function isHerbivore(p) {
    return global.GameIds ? global.GameIds.isHerbivore(p) : p?.role === "食草动物";
  }
  function isAnimal(p) {
    return global.GameIds ? global.GameIds.isAnimal(p) : (p?.role === "食肉动物" || p?.role === "食草动物");
  }

  function applyHpDelta(p, delta) {
    if (!p || !p.alive) return;
    if (p.isInfiniteHp) return;
    if (isPlant(p) && p.hp > 6) {
      p.hp = Math.max(0, Math.round((p.hp + delta) * 10) / 10);
      return;
    }
    p.hp = clampHp(p.hp + delta);
  }

  function cloneSpecIntoSlot(slotPlayer, spec) {
    slotPlayer.name = spec.name;
    slotPlayer.species = spec.species;
    slotPlayer.emoji = spec.emoji || slotPlayer.emoji;
    slotPlayer.role = spec.role || slotPlayer.role;
    slotPlayer.taxonomicGroup = spec.taxonomicGroup || slotPlayer.taxonomicGroup;
    slotPlayer.hp = spec.hp;
    slotPlayer.isInfiniteHp = Boolean(spec.isInfiniteHp);
    slotPlayer.alive = true;
    slotPlayer.deathRound = null;
    slotPlayer.talent = spec.talent || "";
    slotPlayer.attributes = spec.attributes ? [...spec.attributes] : [...(slotPlayer.attributes || [])];
    slotPlayer.fedThisRound = false;
    slotPlayer.roundsSinceFed = 0;
    slotPlayer.facultativePartnerId = null;
    slotPlayer.obligatePartnerId = null;
    slotPlayer.selfCleanImmuneRound = -1;
    slotPlayer.migrateImmuneUntilRound = -1;
    if (spec.finalHostId !== undefined) slotPlayer.finalHostId = spec.finalHostId;
  }

  function recordDevNote(engine, noteKey) {
    const ch = getChapterLedger(engine.ledger, CHAPTER_ID);
    if (!ch.notes.includes(noteKey)) {
      ch.notes.push(noteKey);
      saveLedger(engine.ledger);
    }
  }

  function recordDevChoice(engine, choiceKey) {
    const ch = getChapterLedger(engine.ledger, CHAPTER_ID);
    if (!ch.choices.includes(choiceKey)) {
      ch.choices.push(choiceKey);
      saveLedger(engine.ledger);
    }
  }

  function setDevBodyTone(toneClass) {
    ["sc-dev-deep", "sc-dev-anoxia", "sc-dev-estuary", "sc-dev-landing"].forEach(cls => {
      document.body.classList.remove(cls);
    });
    if (toneClass) document.body.classList.add(toneClass);
  }

  function showChoiceModal(engine, cfg, sceneKey) {
    return new Promise(resolve => {
      safeSound("event");
      engine._showCinemaHtml(`
        <div class="sc-cinema-stage">
          ${buildSceneHtml(sceneKey)}
          <div class="sc-cinema-body">
            <div class="text-[11px] tracking-[0.14em] uppercase text-amber-300">${escapeHtml(cfg.kicker)}</div>
            <h2 class="text-lg sm:text-xl text-[#fff5dd] font-serif-title mt-1">${escapeHtml(cfg.title)}</h2>
            <p class="mt-2 text-xs sm:text-sm text-[#e6f0ed] leading-relaxed whitespace-pre-line">${escapeHtml(cfg.body)}</p>
            <div class="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
              ${cfg.options.map(opt => `
                <button type="button" class="sc-milestone-option" data-dev-choice="${escapeHtml(opt.key)}">
                  <div class="text-xs sm:text-sm text-amber-200">${escapeHtml(opt.label)}</div>
                  <div class="text-[11px] text-slate-300 mt-0.5 leading-snug">${escapeHtml(opt.sub)}</div>
                </button>
              `).join("")}
            </div>
          </div>
        </div>
      `);
      document.querySelectorAll("[data-dev-choice]").forEach(btn => {
        btn.onclick = () => {
          safeSound("click");
          engine._hideCinema();
          resolve(btn.dataset.devChoice);
        };
      });
    });
  }

  function saveDevCheckpoint(engine, key, roundNum, label) {
    if (!engine.checkpoints) engine.checkpoints = {};
    engine.checkpoints[key] = {
      key,
      roundNum,
      label,
      game: JSON.parse(JSON.stringify(engine.game)),
      runState: copyRunState(engine.runState),
      bodyTone: ["sc-dev-deep", "sc-dev-anoxia", "sc-dev-estuary", "sc-dev-landing"].find(c => document.body.classList.contains(c)) || ""
    };
  }

  function resumeDevCheckpoint(engine, key) {
    const cp = engine.checkpoints && engine.checkpoints[key];
    if (!cp) return;
    engine._clearTimers();
    engine.game = JSON.parse(JSON.stringify(cp.game));
    engine.runState = copyRunState(cp.runState);
    setDevBodyTone(cp.bodyTone || "");
    engine._addLog(`⏪ 已回溯至检查点：${cp.label}，可重新做出抉择！`, "round");
    engine._pushState(true);
    if (key === "cp_choice1") {
      engine._devRunChoice1(cp.roundNum);
    } else if (key === "cp_choice2") {
      engine._devRunChoice2(cp.roundNum);
    } else if (key === "cp_choice3") {
      engine._devRunChoice3(cp.roundNum);
    } else if (key === "cp_choice4") {
      engine._devRunChoice4(cp.roundNum);
    } else {
      engine._runDevonianRound(cp.roundNum);
    }
  }

  Object.assign(StoryCampaign, {
    _devKillPlayer(target) {
      if (!target || !target.alive) return;
      target.alive = false;
      target.hp = 0;
      target.deathRound = this.game.roundNum;
      for (const other of this.game.players) {
        if (other.alive && other.role === target.role && other.pid !== target.pid) {
          const hadCompete = (other.competedWith || []).includes(target.pid);
          const gain = hadCompete ? 2 : 1;
          applyHpDelta(other, gain);
          this._addLog(`✨ 触发【竞争释放】：${target.name} 出局，同阵营 ${other.name} 血量 +${gain}（→ ${fmtHp(other.hp)}）`, "heal");
        }
      }
    },

    _devFail(reasonKey, noteKey = null, choiceRecordKey = null) {
      if (noteKey) recordDevNote(this, noteKey);
      if (choiceRecordKey) recordDevChoice(this, choiceRecordKey);
      this.game.myPrompt = null;
      const reason = devonian.copy.deathReasons[reasonKey] || devonian.copy.deathReasons.freePlay;
      this._showFailureScreen(reason, { devFailureKey: reasonKey });
    },

    _devCheckPlayerDead(fallbackReasonKey = "freePlay") {
      const me = this.game.players[devonian.playerPid];
      if (!me || me.alive) return false;
      this._devFail(fallbackReasonKey, fallbackReasonKey);
      return true;
    },

    async _devDunkleosteusHuntPlayer(undefendable = false, isAmbushStrike = false) {
      const dunk = this.game.players[1];
      const me = this.game.players[devonian.playerPid];
      if (!dunk || !dunk.alive || !me || !me.alive) return;

      if (isAmbushStrike) {
        // 本体规则 5.24 潜行伏击：固定造成 3 点伤害、自身 +2 血、无视防御与绝地反击
        this._emitPredation(dunk.pid, me.pid, "【潜行伏击】-3", "attack");
        applyHpDelta(me, -3);
        applyHpDelta(dunk, 2);
        this._markFed(dunk);
        this._addLog(`🥷 邓氏鱼从暗流中暴起发动【潜行伏击】！无视【防御】重创了你（你 -3 → ${fmtHp(me.hp)}，邓氏鱼 +2 → ${fmtHp(dunk.hp)}）！`, "danger");
        this._shakeBoard();
        if (me.hp <= 0) this._devKillPlayer(me);
        this._pushState(false);
        await this._sleep(900);
        return;
      }

      this._emitPredation(dunk.pid, me.pid, undefendable ? "不可防御【捕食】" : "【捕食】", "attack");
      this._addLog(`🦈 邓氏鱼直接对你发动了${undefendable ? "不可防御的" : ""}【捕食】！`, "danger");
      this._pushState(false);

      if (undefendable) {
        // 玩家主动发动种间竞争转化为邓氏鱼不可防御捕食（标准捕食 -1 血；但紧接邓氏鱼回合压力）
        const dmg = 1;
        applyHpDelta(me, -dmg);
        applyHpDelta(dunk, 1);
        this._markFed(dunk);
        this._addLog(`💥 邓氏鱼的骨质颌板重重咬中了你（你 -${dmg} → ${fmtHp(me.hp)}，邓氏鱼 +1 → ${fmtHp(dunk.hp)}）！`, "danger");
        this._shakeBoard();
        if (me.hp <= 0) this._devKillPlayer(me);
        this._pushState(false);
        await this._sleep(750);
      } else {
        // 严格遵循 game-ui.js 的 kind: "modal" 弹窗结构，把玩家视为食草动物执行规则
        const reaction = await this._waitPrompt({
          pid: me.pid,
          kind: "modal",
          icon: "⚔️",
          title: `真掌鳍鱼 遭到 邓氏鱼 【捕食】！`,
          desc: `当前血量：${fmtHp(me.hp)}（基础伤害 1）\n请按食草动物规则选择你的被动响应：`,
          options: [
            { label: "🛡️ 【防御】 (25%免伤/50%-1/25%-2)", value: "defend", primary: true },
            { label: "💥 【绝地反击】 (自身-2,对方血量不变)", value: "counter", danger: true },
            { label: "不操作 (承受基础伤害)", value: "none" }
          ]
        });
        this.game.myPrompt = null;
        if (!this.active) return;

        if (reaction === "defend") {
          const r = Math.random();
          if (r < 0.25) {
            this._emitAction(me.pid, dunk.pid, "defense", "shield", "【防御】大成功！", "defense");
            this._addLog(`🛡️ 你触发【防御】大成功！免受伤害且邓氏鱼本回合【捕食】失败！`, "heal");
          } else {
            const dmg = r < 0.75 ? 1 : 2;
            applyHpDelta(me, -dmg);
            applyHpDelta(dunk, 1);
            this._markFed(dunk);
            this._addLog(`🛡️ 你发动【防御】但仍受骨质颌板冲击（你 -${dmg} → ${fmtHp(me.hp)}，邓氏鱼 +1 → ${fmtHp(dunk.hp)}）。`, "danger");
            this._shakeBoard();
            if (me.hp <= 0) this._devKillPlayer(me);
          }
        } else if (reaction === "counter") {
          applyHpDelta(me, -2);
          this._emitAction(me.pid, dunk.pid, "attack", "sword", "💥 【绝地反击】！", "desperate_counter");
          this._addLog(`💥 你发动【绝地反击】！自身 -2 → ${fmtHp(me.hp)}，阻断了邓氏鱼回血！`, "danger");
          this._shakeBoard();
          if (me.hp <= 0) this._devKillPlayer(me);
        } else {
          applyHpDelta(me, -1);
          applyHpDelta(dunk, 1);
          this._markFed(dunk);
          this._addLog(`💥 你未作规避，承受了邓氏鱼的【捕食】（你 -1 → ${fmtHp(me.hp)}，邓氏鱼 +1 → ${fmtHp(dunk.hp)}）。`, "danger");
          this._shakeBoard();
          if (me.hp <= 0) this._devKillPlayer(me);
        }
        this._pushState(false);
        await this._sleep(650);
      }

      // 首次遭到邓氏鱼捕食后，解锁档案并弹出震撼介绍弹窗
      if (!this.runState.devDunkRevealed && me.alive) {
        this.runState.devDunkRevealed = true;
        dunk.talent = devonian.roster[1].revealedTalent;
        this._pushState(false);
        await this._showNarrativeModal(devonian.copy.dunkleosteusReveal);
      }
    },

    async _devRunChoice1(roundNum) {
      saveDevCheckpoint(this, "cp_choice1", roundNum, "第 1 次抉择：生境迁徙前");
      const picked = await showChoiceModal(this, devonian.choices.migration, "dev_dunkleosteus");
      if (!this.active) return;

      if (picked === "vent") {
        this._devFail("ventEgg", "ventEgg", "migration_vent");
        return;
      }

      if (picked === "deep") {
        this.runState.devBranch = "deep";
        this.runState.devWrongBranchRounds = 0;
        setDevBodyTone("sc-dev-deep");
        this.game.currentEvent = "泥盆纪深海";
        this.game.currentEventDesc = "你潜入了光线昏暗的深海，暂时摆脱了浅海霸主";
        this.game.players[1].alive = false;
        this.game.players[1].hp = 0;
        this.game.players[1].deathRound = roundNum;
        this._addLog("🌊 你带领种群潜入蔚蓝深海，暂时甩开了邓氏鱼。", "round");
        this._pushState(false);
        await this._showNarrativeModal(devonian.copy.deepEntered);
        if (!this.active) return;
        this._runDevonianRound(roundNum + 1);
        return;
      }

      if (picked === "shallows") {
        this.runState.devBranch = "shallows";
        this.runState.devWrongBranchRounds = 0;
        cloneSpecIntoSlot(this.game.players[1], devonian.stageRosters.shallowsCarnivore);
        this.game.currentEvent = "近海浅滩礁盘";
        this.game.currentEventDesc = "裂口鲨接管了浅滩食肉生态位，礁盘暗流涌动";
        this._addLog("🌊 你退守至近海浅滩，食肉竞争对手换成了敏捷的裂口鲨。", "round");
        this._pushState(false);
        await this._showNarrativeModal(devonian.copy.shallowsEntered);
        if (!this.active) return;
        this._runDevonianRound(roundNum + 1);
        return;
      }

      // 正解：淡水河口
      this.runState.devBranch = "estuary";
      this.runState.devStage = 2;
      this.runState.devEstuaryRounds = 0;
      this.runState.devDunkAmbushReadyRound = -1;
      setDevBodyTone("sc-dev-estuary");
      for (const [pidStr, spec] of Object.entries(devonian.stageRosters.estuaryStage2)) {
        cloneSpecIntoSlot(this.game.players[Number(pidStr)], spec);
      }
      this.game.currentEvent = "淡水河口休整期";
      this.game.currentEventDesc = "摆脱海洋巨兽后，尽快在河口恢复血量并站稳脚跟";
      this._addLog("🌿 你溯游进入淡水河口，彻底甩开了海生邓氏鱼！", "heal");
      this._emitBanner("era", "阶段二 · 淡水河口", "摆脱海生霸主 · 休整回血", "目标：将血量恢复至 5 点及以上");
      this._pushState(true);
      await this._showNarrativeModal(devonian.copy.estuaryEntered);
      if (!this.active) return;
      saveDevCheckpoint(this, "cp_stage2", roundNum + 1, "阶段二：进入淡水河口");
      this._runDevonianRound(roundNum + 1);
    },

    async _devRunChoice2(roundNum) {
      saveDevCheckpoint(this, "cp_choice2", roundNum, "第 2 次抉择：淡水生理急症前");
      const picked = await showChoiceModal(this, devonian.choices.osmoregulation, "dev_estuary");
      if (!this.active) return;

      if (picked !== "kidney") {
        const map = {
          locomotion: "wrongOsmoregLocomotion",
          circulation: "wrongOsmoregCirculation",
          respiration: "wrongOsmoregRespiration"
        };
        const rk = map[picked] || "wrongOsmoregLocomotion";
        this._devFail(rk, rk, `osmoreg_${picked}`);
        return;
      }

      const me = this.game.players[devonian.playerPid];
      me.traits.push({
        id: "efficient_kidney",
        name: "高效肾脏",
        desc: "大幅提升肾小球滤过率并反转鳃部离子泵，在低渗淡水中稳定排出多余水分、保住电解质。"
      });
      this.runState.devHasKidney = true;
      this.runState.devStage = 3;
      this._addLog("🧬 你完成了渗透压革新，获得进化特征【高效肾脏】！", "heal");
      this._pushState(false);
      await this._showNarrativeModal(devonian.copy.kidneySuccess);
      if (!this.active) return;
      saveDevCheckpoint(this, "cp_stage3", roundNum + 1, "阶段三：完成肾脏革新后");
      this._runDevonianRound(roundNum + 1);
    },

    async _devRunChoice3(roundNum) {
      saveDevCheckpoint(this, "cp_choice3", roundNum, "第 3 次抉择：氧气利用革新前");
      const picked = await showChoiceModal(this, devonian.choices.oxygen, "dev_anoxia");
      if (!this.active) return;

      if (picked !== "lung") {
        const map = {
          hemoglobin: "wrongO2Hemoglobin",
          rbc: "wrongO2Rbc",
          heart_gill: "wrongO2HeartGill"
        };
        const rk = map[picked] || "wrongO2Hemoglobin";
        this._devFail(rk, rk, `o2_${picked}`);
        return;
      }

      const me = this.game.players[devonian.playerPid];
      me.traits.push({
        id: "primitive_lung",
        name: "原始肺",
        desc: "由【鱼鳔】血管化特化而来的空气呼吸囊，可探出水面吞咽空气，免疫水体缺氧伤害。"
      });
      this.runState.devHasLung = true;
      this.runState.devStage3DoneRounds = 0;
      this.runState.devAmbushArmed = null;
      this._addLog("🫁 你演化出【原始肺】，正式摆脱对水体溶解氧的绝对依赖！", "heal");
      this._pushState(false);
      await this._showNarrativeModal(devonian.copy.lungSuccess);
      if (!this.active) return;
      saveDevCheckpoint(this, "cp_stage4", roundNum + 1, "阶段三：演化出原始肺后");
      this._runDevonianRound(roundNum + 1);
    },

    async _devRunChoice4(roundNum) {
      saveDevCheckpoint(this, "cp_choice4", roundNum, "第 4 次抉择：寻找食物来源前");
      const picked = await showChoiceModal(this, devonian.choices.foodSource, "dev_estuary");
      if (!this.active) return;

      this.runState.devFoodChoice = picked;
      this.runState.devPostChoice4Rounds = 0;

      if (picked === "limbs") {
        const me = this.game.players[devonian.playerPid];
        me.traits.push({
          id: "weight_bearing_limbs",
          name: "承重四肢",
          desc: "带内骨骼与指趾的强健肉鳍四肢与强化骨盆，可在浅水烂泥与湿润泥岸撑起体重前行。"
        });
        this.runState.devHasLimbs = true;
        this._addLog("🦴 你将偶鳍改造为【承重四肢】，开始向水际泥岸试探！", "heal");
        this._pushState(false);
        await this._showNarrativeModal(devonian.copy.limbsReady);
      } else if (picked === "tail_speed") {
        this._addLog("💨 你强化了尾鳍与流线型躯干，试图加速在河道里与海纳鱼抢食。", "info");
      } else if (picked === "benthic_crusher") {
        this._addLog("🪨 你强化了厚重齿板与底栖构型，贴着河底啃食有机碎屑维生。", "info");
      } else if (picked === "estivation") {
        this._addLog("💤 你大幅压低代谢，钻入河底湿泥分泌黏液结茧休眠。", "info");
      }

      if (!this.active) return;
      this._pushState(false);
      this._runDevonianRound(roundNum + 1);
    },

    async _devTriggerHangenberg(roundNum) {
      this.runState.devHangenbergFired = true;
      const choice = this.runState.devFoodChoice;
      this._emitBanner("event", "汉根贝格事件 · 海平面骤降", "泥盆纪末冰川降临", "河口剧烈退水，水生食物链彻底瓦解");
      this._addLog("❄️ 全球海平面骤降！淡水河口瞬间剧烈退水干涸！", "danger");
      this._shakeBoard();
      this._pushState(false);
      await this._sleep(900);
      if (!this.active) return;

      if (choice !== "limbs") {
        const map = {
          tail_speed: "wrongFoodTail",
          benthic_crusher: "wrongFoodBenthic",
          estivation: "wrongFoodEstivation"
        };
        const rk = map[choice] || "wrongFoodTail";
        this._devFail(rk, rk, `food_${choice}`);
        return;
      }

      // 选对承重四肢：爬上泥岸，海纳鱼搁浅，陆生节肢动物入场！
      setDevBodyTone("sc-dev-landing");
      this.runState.devOnShore = true;
      this.game.carnivoreCollapseRound = null;
      this.game.currentEvent = "汉根贝格退水 · 泥岸新世界";
      this.game.currentEventDesc = "海纳鱼搁浅干涸；泥岸上爬满了毫无防备的早期陆生节肢动物！";

      [3, 4, 5].forEach(pid => {
        this.game.players[pid].alive = false;
        this.game.players[pid].hp = 0;
        this.game.players[pid].deathRound = roundNum;
      });
      cloneSpecIntoSlot(this.game.players[3], devonian.stageRosters.shoreArthropods[3]);
      cloneSpecIntoSlot(this.game.players[4], devonian.stageRosters.shoreArthropods[4]);

      const hyneria = this.game.players[1];
      if (hyneria && hyneria.alive) {
        hyneria.hp = clampHp(hyneria.hp - 3);
        hyneria.talent = "庞大的身躯死死搁浅在干涸浅泥潭中，动弹不得，每回合持续流失生命";
        if (hyneria.hp <= 0) this._devKillPlayer(hyneria);
      }

      this._addLog("🐾 你撑起【承重四肢】爬上湿润泥岸！肺马陆与泥盆纪原始蝎子出现在你的视野中！", "heal");
      this._pushState(true);
      await this._showNarrativeModal(devonian.copy.hangenbergTwist);
    },

    async _finishDevonianVictory() {
      const me = this.game.players[devonian.playerPid];
      const aquaticOnlyNames = new Set(["侧线", "灵活偶鳍", "鱼鳔"]);
      const aquaticOnlyIds = new Set(["lateral_line", "paired_fins", "swim_bladder"]);
      me.traits = (me.traits || []).filter(t => {
        const name = typeof t === "string" ? t : t.name;
        const id = typeof t === "object" ? t.id : "";
        return !aquaticOnlyNames.has(name) && !aquaticOnlyIds.has(id);
      });
      me.traits.push({
        id: "landing",
        name: "登陆",
        desc: "正式告别水生演化阶段，整合渗透压调节、空气呼吸与承重四肢，开启陆生脊椎动物全新纪元。"
      });

      const ch = getChapterLedger(this.ledger, CHAPTER_ID);
      ch.cleared = true;
      this.ledger.unlocked_traits = (this.ledger.unlocked_traits || []).filter(tr => !aquaticOnlyIds.has(tr));
      for (const tr of ["efficient_kidney", "primitive_lung", "weight_bearing_limbs", "landing"]) {
        if (!this.ledger.unlocked_traits.includes(tr)) {
          this.ledger.unlocked_traits.push(tr);
        }
      }
      saveLedger(this.ledger);
      this._refreshLobbyChapters();
      this._addLog("🏆 泥盆纪大逃杀通关！已获得里程碑进化特征【登陆】，并一次性清空所有水生专属特征！", "heal");
      this._pushState(false);
      safeSound("win");

      const v = devonian.copy.victory;
      this._showCinemaHtml(`
        <div class="sc-cinema-stage sc-cinema-settlement">
          ${buildSceneHtml("dev_landing")}
          <div class="sc-cinema-body">
            <div class="text-[11px] tracking-[0.14em] uppercase text-amber-300">${escapeHtml(v.kicker)}</div>
            <h2 class="text-lg sm:text-xl text-[#fffbeb] font-serif-title mt-1">${escapeHtml(v.title)}</h2>
            <p class="mt-2 text-xs sm:text-sm text-[#e6f1ee] leading-relaxed">${escapeHtml(v.body)}</p>
            <div class="mt-2.5 p-2.5 rounded-xl bg-amber-950/45 border border-amber-400/35 space-y-1">
              <div class="text-xs text-amber-300">${escapeHtml(v.cleanupTitle)}</div>
              <div class="text-xs text-rose-200">${escapeHtml(v.cleanupRemoved)}</div>
              <div class="text-xs text-emerald-200">${escapeHtml(v.cleanupAdded)}</div>
              <div class="text-[11px] text-[#f3e6c8] leading-relaxed">${escapeHtml(v.cleanupNote)}</div>
            </div>
            <div class="mt-2.5 p-2.5 rounded-xl bg-emerald-950/50 border border-emerald-400/35">
              <div class="text-xs text-emerald-300">${escapeHtml(v.scienceTitle)}</div>
              <p class="text-xs text-[#d6ebe2] mt-1 leading-relaxed">${escapeHtml(v.scienceBody)}</p>
            </div>
            <p class="mt-2.5 text-xs text-amber-200/90 leading-relaxed">${escapeHtml(v.epilogue)}</p>
          </div>
          <div class="sc-cinema-footer flex items-center justify-end gap-2 flex-wrap">
            <button type="button" id="sc-dev-win-replay" class="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sky-100 text-xs transition">重温泥盆纪大逃杀</button>
            <button type="button" id="sc-dev-win-exit" class="sc-lobby-btn-primary px-5 py-2 rounded-xl text-sm">保存特征并返回大厅</button>
          </div>
        </div>
      `);
      document.getElementById("sc-dev-win-replay").onclick = () => {
        safeSound("click");
        this._hideCinema();
        this.startChapter(CHAPTER_ID, false);
      };
      document.getElementById("sc-dev-win-exit").onclick = () => {
        safeSound("click");
        this.exit();
      };
    },

    async _runDevonianRound(roundNum) {
      if (!this.active || this.level !== devonian) return;
      this.game.roundNum = roundNum;
      this.game.myPrompt = null;
      this.game.players.forEach(p => { p.fedThisRound = false; });

      this._addLog(`━━━━━━━━ 第 ${roundNum} 回合开始 ━━━━━━━━`, "round");
      const me = this.game.players[devonian.playerPid];

      // 1. 回合初结算：待生效的【繁殖】与【迁徙】回血
      for (const p of this.game.players) {
        if (!p.alive) continue;
        if (this.runState.devPendingRepro[p.pid] === roundNum) {
          delete this.runState.devPendingRepro[p.pid];
          applyHpDelta(p, 2);
          this._addLog(`🐣 ${p.name} 【繁殖】生效，血量 +2（→ ${fmtHp(p.hp)}）`, "heal");
        }
        if (this.runState.devPendingMigrateHeal[p.pid] === roundNum) {
          delete this.runState.devPendingMigrateHeal[p.pid];
          applyHpDelta(p, 3);
          this._addLog(`🏃 ${p.name} 凭【迁徙】摆脱寄生，血量 +3（→ ${fmtHp(p.hp)}）`, "heal");
        }
      }

      // 检查生态崩溃连带灭绝倒计时
      if (this.game.carnivoreCollapseRound && roundNum >= this.game.carnivoreCollapseRound && !this.runState.devOnShore) {
        this._addLog("💥 食草动物灭绝已满 3 回合，食肉动物触发连带灭绝！", "danger");
        this._devKillPlayer(me);
        this._pushState(false);
        this._devFail("collapseDeath", "collapseDeath");
        return;
      }

      // 阶段三初：目睹深海凯尔瓦塞惨状并立刻触发第 3 次选择
      if (this.runState.devStage === 3 && !this.runState.devHasLung && !this.runState.devDeepHorrorShown) {
        this.runState.devDeepHorrorShown = true;
        setDevBodyTone("sc-dev-anoxia");
        this.game.currentEvent = "泥盆纪海洋富营养化事件";
        this.game.currentEventDesc = "凯尔瓦塞缺氧浪潮席卷海洋，淡水河口也开始严重缺氧";
        this._emitBanner("event", "凯尔瓦塞事件 · 海洋富营养化", "旧世界正在窒息", "淡水河口溶解氧急速下跌");
        this._pushState(false);
        await this._showNarrativeModal(devonian.copy.deepSeaHorrorModal);
        if (!this.active) return;
        await this._devRunChoice3(roundNum);
        return;
      }

      // 阶段四初：海纳鱼登场 + 新来残血食草 + 藻类减产
      if (this.runState.devStage === 4 && !this.runState.devStage4Entered) {
        this.runState.devStage4Entered = true;
        this.runState.devAlgaeYield = 0.5;
        setDevBodyTone("sc-dev-estuary");
        for (const [pidStr, spec] of Object.entries(devonian.stageRosters.estuaryStage4)) {
          cloneSpecIntoSlot(this.game.players[Number(pidStr)], spec);
        }
        this.game.currentEvent = "泥盆纪河口动荡";
        this.game.currentEventDesc = "海纳鱼清扫残血新来食草动物，藻类减产（进食仅 +0.5 血）";
        this._emitBanner("era", "阶段四 · 食物链告急", "海纳鱼降临 · 残血新难民涌入", "目标：寻找食物来源");
        this._pushState(true);
        await this._showNarrativeModal(devonian.copy.stage4Arrival);
        if (!this.active) return;
      }

      // 错误分支（深海 / 近海浅滩）延迟致死演化
      if (this.runState.devBranch === "deep") {
        this.runState.devWrongBranchRounds += 1;
        if (this.runState.devWrongBranchRounds === 2) {
          setDevBodyTone("sc-dev-anoxia");
          this.game.currentEvent = "泥盆纪海洋富营养化事件";
          this.game.currentEventDesc = "深海沦为缺氧黑页岩死亡区，每回合持续缺氧扣血";
          this._emitBanner("event", "泥盆纪海洋富营养化事件", "深海缺氧黑页岩爆发", "溶解氧归零，持续窒息扣血");
          await this._showNarrativeModal(devonian.copy.deepAnoxiaHit);
          if (!this.active) return;
        }
        if (this.runState.devWrongBranchRounds >= 2) {
          const loss = this.runState.devWrongBranchRounds >= 3 ? 3 : 2;
          applyHpDelta(me, -loss);
          this._addLog(`☠️ 深海缺氧黑页岩吞噬了你的生机（你 -${loss} → ${fmtHp(me.hp)}）！`, "danger");
          this._shakeBoard();
          if (me.hp <= 0) {
            this._devKillPlayer(me);
            this._pushState(false);
            this._devFail("deepAnoxia", "deepAnoxia", "migration_deep");
            return;
          }
          this._pushState(false);
        }
      } else if (this.runState.devBranch === "shallows") {
        this.runState.devWrongBranchRounds += 1;
        if (this.runState.devWrongBranchRounds === 2) {
          this.runState.devAlgaeYield = 0.5;
          setDevBodyTone("sc-dev-anoxia");
          this.game.currentEvent = "浅滩礁盘崩盘";
          this.game.currentEventDesc = "海平面骤降、藻类断崖枯竭，外海阴影逼近";
          this._emitBanner("event", "浅海礁盘崩盘", "海平面波动 · 藻类断崖", "浅滩食物链迅速瓦解");
          await this._showNarrativeModal(devonian.copy.shallowsCollapse);
          if (!this.active) return;
          [3, 4, 5].forEach(pid => {
            if (this.game.players[pid].alive) {
              applyHpDelta(this.game.players[pid], -2.5);
              if (this.game.players[pid].hp <= 0) this._devKillPlayer(this.game.players[pid]);
            }
          });
          applyHpDelta(me, -1.5);
          this._addLog(`🌊 浅滩礁盘崩盘冲击了你的种群（你 -1.5 → ${fmtHp(me.hp)}）！`, "danger");
          this._pushState(false);
          if (me.hp <= 0) {
            this._devKillPlayer(me);
            this._devFail("shallowsCollapse", "shallowsCollapse", "migration_shallows");
            return;
          }
        } else if (this.runState.devWrongBranchRounds >= 3) {
          this._addLog("🦈 警报！场外的邓氏鱼破浪杀入崩盘的浅滩，对你发动了不可防御的致命【捕食】！", "danger");
          this._emitBanner("event", "场外突袭 · 邓氏鱼杀回", "无处可逃的浅滩", "邓氏鱼对你发动不可防御的致命一击");
          this._shakeBoard();
          await this._sleep(900);
          if (!this.active) return;
          me.hp = 0;
          this._devKillPlayer(me);
          this._pushState(false);
          this._devFail("shallowsCollapse", "shallowsCollapse", "migration_shallows");
          return;
        }
      }

      // 阶段三有肺后的河口缺氧环境伤害
      if (this.runState.devStage === 3 && this.runState.devHasLung) {
        this._addLog("🌫️ 河口水体持续缺氧：你凭【原始肺】吞咽空气毫发无伤，水下其他鱼类则承受了 -0.5 血缺氧消耗。", "info");
        for (const p of this.game.players) {
          if (p.alive && isAnimal(p) && !p.isSelf) {
            applyHpDelta(p, -0.5);
            if (p.hp <= 0) this._devKillPlayer(p);
          }
        }
      }

      // 阶段四第 4 次选择后 2 回合触发汉根贝格海平面骤降
      if (this.runState.devFoodChoice && !this.runState.devHangenbergFired) {
        this.runState.devPostChoice4Rounds += 1;
        if (this.runState.devPostChoice4Rounds >= 2) {
          await this._devTriggerHangenberg(roundNum);
          if (!this.active) return;
        }
      }

      // 搁浅的海纳鱼每回合干涸掉血
      if (this.runState.devOnShore) {
        const hyn = this.game.players[1];
        if (hyn && hyn.alive) {
          applyHpDelta(hyn, -2);
          this._addLog(`☀️ 搁浅在干涸泥潭中的海纳鱼失去 2 点生命（→ ${fmtHp(hyn.hp)}）`, "info");
          if (hyn.hp <= 0) this._devKillPlayer(hyn);
        }
      }

      this._pushState(false);
      await this._sleep(450);
      if (!this.active) return;

      // 2. 第 1 顺位：寄生虫行动
      const para = this.game.players[0];
      if (para && para.alive && !this.runState.devOnShore) {
        this.game.activePid = para.pid;
        let host = para.finalHostId != null ? this.game.players[para.finalHostId] : null;
        if (!host || !host.alive) {
          const candidates = this.game.players.filter(p => p.alive && isAnimal(p) && (p.migrateImmuneUntilRound || -1) < roundNum);
          host = candidates.length ? candidates[0] : null;
          para.finalHostId = host ? host.pid : null;
        }
        if (host && host.alive) {
          if (host.selfCleanImmuneRound === roundNum || (host.migrateImmuneUntilRound || -1) >= roundNum) {
            this._addLog(`🧼 ${host.name} 处于防寄生保护状态，${para.name} 本回合未能吸血！`, "info");
          } else {
            applyHpDelta(host, -0.5);
            applyHpDelta(para, 0.5);
            this._markFed(para);
            this._emitPredation(para.pid, host.pid, "寄生 -0.5", "parasite");
            this._addLog(`🪱 ${para.name} 吸取宿主 ${host.name} 0.5 血（${host.name} → ${fmtHp(host.hp)}）`, "info");
            if (host.hp <= 0) this._devKillPlayer(host);
          }
        }
        this._pushState(false);
        await this._sleep(AI_PARASITE_RESULT_MS || 550);
        if (!this.active || this._devCheckPlayerDead()) return;
      }

      // 3. 第 2 顺位：AI 食肉动物行动（邓氏鱼 / 裂口鲨 / 河口棘鱼 / 海纳鱼）
      const rival = this.game.players[1];
      if (rival && rival.alive && !this.runState.devOnShore) {
        this.game.activePid = rival.pid;
        if (this.runState.devStage === 1 && this.runState.devBranch === "ocean") {
          // 阶段一：邓氏鱼仅用本体官方技能【捕食】与【潜行伏击】主动压迫玩家
          if (this.runState.devDunkAmbushReadyRound === roundNum) {
            this.runState.devDunkAmbushReadyRound = -1;
            this.runState.devDunkLastAmbushRound = roundNum;
            await this._devDunkleosteusHuntPlayer(true, true);
            if (!this.active || this._devCheckPlayerDead("dunkleosteusDeath")) return;
          } else if (roundNum >= 2 && me.hp >= 4 && (roundNum - (this.runState.devDunkLastAmbushRound || -99)) >= 2) {
            // 玩家血量过高时，邓氏鱼发动官方【潜行伏击】蓄力（下回合 -3 伤）
            this.runState.devDunkAmbushReadyRound = roundNum + 1;
            this._addLog("🌑 暗流骤然静止……巨大的邓氏鱼隐入阴影之中，放弃了本回合常规进食。", "danger");
            this._pushState(false);
            await this._sleep(550);
          } else {
            await this._devDunkleosteusHuntPlayer(false, false);
            if (!this.active || this._devCheckPlayerDead("dunkleosteusDeath")) return;
          }
        } else if (this.runState.devStage === 4) {
          const herbs = this.game.players.filter(p => p.alive && isHerbivore(p)).sort((a, b) => a.hp - b.hp);
          if (herbs.length) {
            const prey = herbs[0];
            const dmg = 1.5;
            applyHpDelta(prey, -dmg);
            applyHpDelta(rival, 1);
            this._markFed(rival);
            this._emitPredation(rival.pid, prey.pid, "清场【捕食】", "attack");
            this._addLog(`🐊 海纳鱼猛扑吞噬了残血的 ${prey.name}（${prey.name} -${dmg} → ${fmtHp(prey.hp)}，海纳鱼 +1 → ${fmtHp(rival.hp)}）！`, "danger");
            if (prey.hp <= 0) this._devKillPlayer(prey);
          }
        } else {
          const herbs = this.game.players.filter(p => p.alive && isHerbivore(p));
          if (herbs.length) {
            const prey = herbs[roundNum % herbs.length];
            applyHpDelta(prey, -1);
            applyHpDelta(rival, 1);
            this._markFed(rival);
            this._emitPredation(rival.pid, prey.pid, "【捕食】", "attack");
            this._addLog(`🦈 ${rival.name} 【捕食】了 ${prey.name}（${prey.name} -1 → ${fmtHp(prey.hp)}，${rival.name} +1 → ${fmtHp(rival.hp)}）`, "info");
            if (prey.hp <= 0) this._devKillPlayer(prey);
          } else if (this.runState.devBranch === "shallows") {
            applyHpDelta(me, -1.5);
            applyHpDelta(rival, -0.5);
            this._emitCompetition(rival.pid, me.pid, "【种间竞争】", 5, 2);
            this._addLog(`⚔️ 裂口鲨在资源枯竭的浅滩向你发起【种间竞争】（你 -1.5 → ${fmtHp(me.hp)}）！`, "danger");
            if (me.hp <= 0) {
              this._devKillPlayer(me);
              this._pushState(false);
              this._devFail("shallowsCollapse", "shallowsCollapse", "migration_shallows");
              return;
            }
          }
        }
        this._pushState(false);
        await this._sleep(AI_CARNIVORE_MS || 650);
        if (!this.active) return;
      }

      // 4. 第 2 顺位：玩家行动回合（严格遵循 game-ui.js 的 kind: "opening" 和 kind: "action" 协议）
      this.game.activePid = me.pid;
      const canRepro = (roundNum - (this.runState.devLastReproRound || -99)) >= 4;
      const canMigrate = (roundNum - (this.runState.devLastMigrateRound || -99)) >= 2;
      let skipActions = false;

      if (canRepro || canMigrate) {
        const openOpts = [];
        if (canRepro) {
          openOpts.push({
            value: "reproduce",
            label: "繁殖 (+2血/下回合 · 冷却4回合)",
            color: "emerald",
            tip: "K策略掠食者每 4 回合才能【繁殖】一次；放弃本回合主动操作，下回合初血量 +2。"
          });
        }
        if (canMigrate) {
          openOpts.push({
            value: "migrate",
            label: "迁徙 (防寄生 · 冷却2回合)",
            color: "default",
            tip: "未来 3 回合不能被寄生虫新锁定；若已被寄生则下回合免寄生捕食且 +3 血（直接结束本回合）。"
          });
        }
        openOpts.push({
          value: "skip",
          label: "进入主动操作",
          color: "default",
          tip: "跳过开局选项，进入本回合主动操作（【捕食】 / 【潜行伏击】 / 【种间竞争】 / 【自我清洁】）。"
        });

        const openVal = await this._waitPrompt({
          pid: me.pid,
          kind: "opening",
          title: `第 ${roundNum} 回合 · ${me.name}（K策略开局抉择）`,
          options: openOpts
        });
        this.game.myPrompt = null;
        if (!this.active) return;

        if (openVal === "reproduce") {
          skipActions = true;
          this.runState.devLastReproRound = roundNum;
          this.runState.devPendingRepro[me.pid] = roundNum + 1;
          this._addLog("🐣 你选择了【繁殖】（K策略冷却 4 回合），下回合开始时血量 +2。", "heal");
          this._emitAction(me.pid, me.pid, "heal", "cross", "繁殖 (下回合+2)", "reproduce");
          this._pushState(false);
          await this._sleep(550);
        } else if (openVal === "migrate") {
          skipActions = true;
          this.runState.devLastMigrateRound = roundNum;
          me.migrateImmuneUntilRound = roundNum + 3;
          const isHosted = para && para.alive && para.finalHostId === me.pid;
          if (isHosted) {
            this.runState.devPendingMigrateHeal[me.pid] = roundNum + 1;
            this._addLog("🏃 你执行了【迁徙】摆脱寄生！下回合免受寄生捕食且血量 +3。", "heal");
          } else {
            this._addLog(`🏃 你执行了【迁徙】，至第 ${roundNum + 3} 回合前不会被寄生虫新锁定。`, "heal");
          }
          this._pushState(false);
          await this._sleep(550);
        }
      }

      if (!skipActions) {
        let actionsLeft = 3;
        let usedPred = false;
        let usedComp = false;
        let usedClean = false;
        let usedAmbush = false;

        while (actionsLeft > 0 && this.active && me.alive) {
          const aliveHerbs = this.game.players.filter(p => p.alive && isHerbivore(p));
          const herbPids = aliveHerbs.map(h => h.pid);
          const aliveRival = this.game.players[1] && this.game.players[1].alive ? this.game.players[1] : null;
          const hasSwimBladder = !this.runState.devHasLung && !this.runState.devOnShore;
          const ambushReady = Boolean(this.runState.devAmbushArmed && this.runState.devAmbushArmed.activeRound === roundNum);
          const armedName = ambushReady && this.game.players[this.runState.devAmbushArmed.targetId]
            ? this.game.players[this.runState.devAmbushArmed.targetId].name
            : "";
          const canAmbush = hasSwimBladder && !usedPred && !usedAmbush && !ambushReady && herbPids.length > 0 && (roundNum - (this.runState.devLastAmbushRound || -99)) >= 2;

          const options = [
            {
              type: "animal_prey",
              label: ambushReady ? `捕食 (伏击${armedName}就绪)` : (this.runState.devOnShore ? "捕食 (岸边无脊椎 +1伤)" : "捕食"),
              tip: this.runState.devOnShore
                ? "在湿润泥岸扑杀陆生节肢动物：固定造成 2 点伤害，自身血量 +1！"
                : "指定一只存活食草动物发动【捕食】（成功则目标 -1 血、自身 +1 血）。",
              color: "emerald",
              needsTarget: true,
              validTargets: herbPids,
              enabled: !usedPred && herbPids.length > 0
            },
            ...(hasSwimBladder ? [{
              type: "stealth_ambush",
              label: "🥷 潜行伏击",
              tip: "凭【鱼鳔】静默悬停锁定一名食草动物（放弃本回合捕食），下回合对其捕食造成 3 点伤害、自身 +2 血。",
              color: "purple",
              needsTarget: true,
              validTargets: herbPids,
              enabled: canAmbush
            }] : []),
            {
              type: "compete",
              label: "种间竞争",
              tip: "向另一位食肉动物发起【种间竞争】掷骰对决。",
              color: "danger",
              needsTarget: true,
              validTargets: (aliveRival && !this.runState.devOnShore && this.runState.devStage !== 4) ? [aliveRival.pid] : [],
              enabled: Boolean(!usedComp && aliveRival && !this.runState.devOnShore && this.runState.devStage !== 4)
            },
            {
              type: "self_clean",
              label: "自我清洁",
              tip: "发动后下一回合免疫寄生虫的【捕食】。",
              color: "default",
              needsTarget: false,
              enabled: Boolean(!usedClean && para && para.alive && !this.runState.devOnShore)
            },
            {
              type: "end_turn",
              label: "结束本回合",
              tip: "结束当前回合操作。",
              color: "dark",
              needsTarget: false,
              enabled: true
            }
          ];

          const res = await this._waitPrompt({
            pid: me.pid,
            kind: "action",
            title: `第 ${roundNum} 回合 · 你的回合（${me.name}）`,
            actionsLeft,
            options
          });
          this.game.myPrompt = null;
          if (!this.active) return;

          const actType = res && typeof res === "object" ? (res.actionType || res.type) : res;
          const targetId = res && typeof res === "object" && res.targetId != null ? Number(res.targetId) : null;
          if (actType === "end_turn" || !actType) break;

          if (actType === "self_clean") {
            usedClean = true;
            actionsLeft -= 1;
            me.selfCleanImmuneRound = roundNum + 1;
            this._addLog(`🧼 你执行了【自我清洁】，第 ${roundNum + 1} 回合免疫寄生虫【捕食】。`, "heal");
            this._pushState(false);
            continue;
          }

          if (actType === "stealth_ambush") {
            const target = this.game.players[targetId];
            if (target && target.alive) {
              usedAmbush = true;
              usedPred = true;
              actionsLeft -= 1;
              this.runState.devLastAmbushRound = roundNum;
              this.runState.devAmbushArmed = { targetId: target.pid, activeRound: roundNum + 1 };
              this._addLog(`🥷 你凭【鱼鳔】静默悬停锁定了 ${target.name}，下回合对其发动【捕食】将触发【潜行伏击】！`, "info");
              this._emitAction(me.pid, target.pid, "buff", "shield", "潜行锁定");
              this._pushState(false);
              await this._sleep(450);
            }
            continue;
          }

          if (actType === "animal_prey") {
            const target = this.game.players[targetId];
            if (target && target.alive) {
              usedPred = true;
              actionsLeft -= 1;
              const isAmbushHit = ambushReady && this.runState.devAmbushArmed.targetId === target.pid;
              if (isAmbushHit) {
                this.runState.devAmbushArmed = null;
                applyHpDelta(target, -3);
                applyHpDelta(me, 2);
                this._markFed(me);
                this._emitPredation(me.pid, target.pid, "【潜行伏击】-3/+2", "attack");
                this._addLog(`🥷 【潜行伏击】命中 ${target.name}（目标 -3 → ${fmtHp(target.hp)}，你 +2 → ${fmtHp(me.hp)}）！`, "heal");
              } else if (this.runState.devOnShore) {
                applyHpDelta(target, -2);
                applyHpDelta(me, 1);
                this._markFed(me);
                this.runState.devShoreHunts += 1;
                this._emitPredation(me.pid, target.pid, "陆缘【捕食】-2/+1", "attack");
                this._addLog(`🐾 你在湿润泥岸成功【捕食】了 ${target.name}（目标 -2 → ${fmtHp(target.hp)}，你 +1 → ${fmtHp(me.hp)}）！已捕食陆生节肢动物 ${this.runState.devShoreHunts}/2 次。`, "heal");
              } else {
                applyHpDelta(target, -1);
                applyHpDelta(me, 1);
                this._markFed(me);
                this._emitPredation(me.pid, target.pid, "【捕食】+1", "attack");
                this._addLog(`🐟 你【捕食】了 ${target.name}（目标 -1 → ${fmtHp(target.hp)}，你 +1 → ${fmtHp(me.hp)}）`, "heal");
              }
              if (target.hp <= 0) this._devKillPlayer(target);
              this._pushState(false);
              await this._sleep(450);

              if (this.runState.devOnShore && this.runState.devShoreHunts >= 2 && me.hp >= 5) {
                await this._sleep(400);
                if (!this.active) return;
                await this._finishDevonianVictory();
                return;
              }
            }
            continue;
          }

          if (actType === "compete") {
            const target = this.game.players[targetId];
            if (target && target.alive) {
              usedComp = true;
              actionsLeft -= 1;
              if (this.runState.devStage === 1 && this.runState.devBranch === "ocean" && target.pid === 1) {
                // 玩家主动对邓氏鱼发动种间竞争 → 直接转为邓氏鱼不可防御的捕食，且激怒邓氏鱼在下回合发动潜行伏击！
                this._addLog(devonian.copy.dunkleosteusCompeteTrap, "danger");
                this.runState.devDunkAmbushReadyRound = roundNum + 1;
                await this._devDunkleosteusHuntPlayer(true, false);
                if (!this.active || this._devCheckPlayerDead("dunkleosteusDeath")) return;
              } else {
                const rMe = 1 + Math.floor(Math.random() * 6);
                const rOp = 1 + Math.floor(Math.random() * 6);
                if (!me.competedWith.includes(target.pid)) me.competedWith.push(target.pid);
                if (!target.competedWith.includes(me.pid)) target.competedWith.push(me.pid);
                this._emitCompetition(me.pid, target.pid, `【种间竞争】 ${rMe}:${rOp}`, rMe, rOp);
                if (rMe === rOp) {
                  applyHpDelta(me, -1);
                  applyHpDelta(target, -1);
                  this._addLog(`🎲 【种间竞争】平局（${rMe} vs ${rOp}）：你与 ${target.name} 各 -1 血（你 → ${fmtHp(me.hp)}）`, "info");
                } else if (rMe > rOp) {
                  applyHpDelta(me, -0.5);
                  applyHpDelta(target, -1.5);
                  this._addLog(`🎲 【种间竞争】胜出（${rMe} vs ${rOp}）：你 -0.5 → ${fmtHp(me.hp)}，${target.name} -1.5 → ${fmtHp(target.hp)}`, "heal");
                } else {
                  applyHpDelta(me, -1.5);
                  applyHpDelta(target, -0.5);
                  this._addLog(`🎲 【种间竞争】落败（${rMe} vs ${rOp}）：你 -1.5 → ${fmtHp(me.hp)}，${target.name} -0.5 → ${fmtHp(target.hp)}`, "danger");
                }
                if (target.hp <= 0) this._devKillPlayer(target);
                if (me.hp <= 0) this._devKillPlayer(me);
                this._pushState(false);
                if (!this.active || this._devCheckPlayerDead()) return;
              }
            }
            continue;
          }
        }
      }

      if (!this.active || !me.alive) return;

      // 5. 第 3 顺位：食草动物行动（摄食植物，支持陆地植物血量 = 100 扣减）
      const alivePlants = this.game.players.filter(p => p.alive && isPlant(p));
      for (const h of this.game.players.filter(p => p.alive && isHerbivore(p))) {
        if (!alivePlants.length) break;
        const plant = this.runState.devOnShore
          ? (alivePlants.find(pl => !pl.isInfiniteHp) || alivePlants[0])
          : (alivePlants.find(pl => pl.isInfiniteHp) || alivePlants[0]);
        const healAmt = this.runState.devOnShore ? 1 : (this.runState.devAlgaeYield || 1);
        applyHpDelta(h, healAmt);
        if (!plant.isInfiniteHp) {
          applyHpDelta(plant, -1);
        }
        this._markFed(h);
        this._addLog(`🌿 ${h.name} 摄食 ${plant.name}（${h.name} +${healAmt} → ${fmtHp(h.hp)}${plant.isInfiniteHp ? "" : `，${plant.name} → ${fmtHp(plant.hp)}`}）`, "info");
      }

      // 6. 回合末饥饿结算（连续 2 回合未成功捕食 -1 血）
      for (const p of this.game.players) {
        if (!p.alive || !isAnimal(p)) continue;
        if (this.runState.devOnShore && p.pid === 1) continue;
        if (!p.fedThisRound) {
          p.roundsSinceFed = (p.roundsSinceFed || 0) + 1;
          if (p.roundsSinceFed >= 2) {
            applyHpDelta(p, -1);
            this._addLog(`🍽 ${p.name} 连续 ${p.roundsSinceFed} 回合未成功进食，因饥饿 -1 血（→ ${fmtHp(p.hp)}）`, "danger");
            if (p.hp <= 0) this._devKillPlayer(p);
          }
        } else {
          p.roundsSinceFed = 0;
        }
      }

      // 检查食草动物是否全灭 → 启动 3 回合连带灭绝倒计时
      const remainingHerbs = this.game.players.filter(p => p.alive && isHerbivore(p));
      if (remainingHerbs.length === 0 && !this.game.carnivoreCollapseRound && !this.runState.devOnShore) {
        this.game.carnivoreCollapseRound = roundNum + 3;
        this._addLog(`⚠️ 场上食草动物已全部灭绝！若不及时开辟新食物来源，食肉动物将在第 ${this.game.carnivoreCollapseRound} 回合初触发连带灭绝！`, "danger");
      }

      this._pushState(false);
      await this._sleep(500);
      if (!this.active) return;

      if (!me.alive) {
        this._devFail(this.runState.devStage === 1 ? "dunkleosteusDeath" : "starvation", "starvation");
        return;
      }

      if (this.runState.devOnShore && this.runState.devShoreHunts >= 2 && me.hp >= 5) {
        await this._finishDevonianVictory();
        return;
      }

      // 7. 各阶段关键抉择触发判定
      // 阶段一 → 延长至最多第 6 回合：在邓氏鱼持续【捕食】与【潜行伏击】压迫下，血量 ≤ 2.5（第 3 回合起）或到达第 6 回合末触发第 1 次选择
      if (this.runState.devStage === 1 && this.runState.devBranch === "ocean") {
        if ((roundNum >= 3 && me.hp <= 2.5) || roundNum >= 6) {
          await this._devRunChoice1(roundNum);
          return;
        }
      }

      // 阶段二 → 进入淡水河口后，至少休整 2 回合且血量 ≥ 5 触发第 2 次选择；满 5 回合仍未达标则判定未完成阶段目标失败
      if (this.runState.devStage === 2 && !this.runState.devHasKidney) {
        this.runState.devEstuaryRounds += 1;
        if (this.runState.devEstuaryRounds >= 2 && me.hp >= 5) {
          await this._devRunChoice2(roundNum);
          return;
        }
        if (this.runState.devEstuaryRounds >= 5 && me.hp < 5) {
          this._devFail("stageGoalFailed", "stageGoalFailed");
          return;
        }
      }

      // 阶段三有肺后，稳过 2–3 回合 → 进入阶段四
      if (this.runState.devStage === 3 && this.runState.devHasLung) {
        this.runState.devStage3DoneRounds += 1;
        if (this.runState.devStage3DoneRounds >= 3) {
          this.runState.devStage = 4;
        }
      }

      // 阶段四 → 食草动物仅剩 ≤ 1 只（或进入阶段四满 2 回合）→ 触发第 4 次选择
      if (this.runState.devStage === 4 && this.runState.devStage4Entered && !this.runState.devFoodChoice) {
        this.runState.devStage4Rounds += 1;
        if (remainingHerbs.length <= 1 || this.runState.devStage4Rounds >= 2) {
          await this._devRunChoice4(roundNum);
          return;
        }
      }

      if (roundNum >= devonian.maxRounds) {
        this._devFail("timeout", "timeout");
        return;
      }

      this._runDevonianRound(roundNum + 1);
    }
  });

  Shared.registerChapter({
    id: CHAPTER_ID,
    dlcId: null,
    storeUrl: "",
    branch: null,
    bgmTrack: "silurian",
    bodyClasses: ["sc-campaign-devonian"],
    transientBodyClasses: ["sc-dev-deep", "sc-dev-anoxia", "sc-dev-estuary", "sc-dev-landing"],
    parasiteHighHpLock: false,
    competitiveRelease: true,
    isExtinctBoss: (p) => p && (p.species === "邓氏鱼" || p.species === "海纳鱼"),
    level: devonian,
    portraits: global.DEVONIAN_PORTRAITS || {},
    sceneArt: {
      dev_ocean: devArt.ocean,
      dev_dunkleosteus: devArt.dunkleosteus,
      dev_estuary: devArt.estuary,
      dev_anoxia: devArt.anoxia,
      dev_landing: devArt.landing,
      dev_fossil: devArt.fossil
    },
    specimenScenes: ["dev_fossil"],
    traitIcons: {
      "高效肾脏": KIDNEY_ICON,
      "efficient_kidney": KIDNEY_ICON,
      "承重四肢": LIMBS_ICON,
      "weight_bearing_limbs": LIMBS_ICON,
      "登陆": LANDING_ICON,
      "landing": LANDING_ICON
    },
    initialGameConfig: {
      currentEraBuffs: [],
      currentEvent: "泥盆纪大逃杀",
      currentEventDesc: "剧烈动荡的时代；在泥盆纪海域中站稳脚跟"
    },

    createRunState: () => ({
      devStage: 1,
      devBranch: "ocean",
      devDunkRevealed: false,
      devDunkAmbushReadyRound: -1,
      devDunkLastAmbushRound: -99,
      devWrongBranchRounds: 0,
      devEstuaryRounds: 0,
      devHasKidney: false,
      devDeepHorrorShown: false,
      devHasLung: false,
      devStage3DoneRounds: 0,
      devStage4Entered: false,
      devStage4Rounds: 0,
      devFoodChoice: null,
      devPostChoice4Rounds: 0,
      devHasLimbs: false,
      devHangenbergFired: false,
      devOnShore: false,
      devShoreHunts: 0,
      devAlgaeYield: 1,
      devLastReproRound: -99,
      devLastMigrateRound: -99,
      devLastAmbushRound: -99,
      devAmbushArmed: null,
      devPendingRepro: {},
      devPendingMigrateHeal: {}
    }),

    start: (engine, skipIntro = false) => {
      engine._prepareChapterStart(CHAPTER_ID, { recordGenericAttempt: true });
      engine.checkpoints = {};
      setDevBodyTone("");
      if (skipIntro) {
        engine._beginMatch();
      } else {
        engine._playIntroSlide(0);
      }
    },

    onBeginMatch: (engine) => {
      engine._addLog("=== 泥盆纪大逃杀 · 3.82 亿年前 · 剧烈动荡的时代 ===", "round");
      engine._addLog("你以早期肉鳍鱼真掌鳍鱼身份启程，本关沿用 K 策略每 4 回合可【繁殖】一次的限制。", "info");
      engine._addLog("岸边早期海岸蕨类血量固定为 100；请先在泥盆纪海域中站稳脚跟。", "info");
      engine._emitBanner("era", "泥盆纪大逃杀", "剧烈动荡的时代", "阶段一目标：在泥盆纪海洋中站稳脚跟");
      engine._pushState(true);
      engine._runDevonianRound(1);
    },

    getGoalText: (engine) => {
      const rs = engine.runState || {};
      const r = `${engine.game.roundNum}/${devonian.maxRounds}`;
      if (rs.devOnShore) {
        return `最终目标：捕食陆生节肢动物[${rs.devShoreHunts || 0}/2] 并稳住血量≥5（R${r}）`;
      }
      if (rs.devStage === 4) {
        return `阶段四目标：寻找食物来源（R${r}）`;
      }
      if (rs.devStage === 3) {
        return rs.devHasLung
          ? `阶段三目标：在缺氧河口稳住种群（R${r}）`
          : `阶段三目标：应对即将蔓延的生态异变（R${r}）`;
      }
      if (rs.devStage === 2) {
        return `阶段二目标：在淡水河口休整回血至 ≥ 5（R${r}）`;
      }
      if (rs.devBranch === "deep") {
        return `目标：在蔚蓝深海中求生（R${r}）`;
      }
      if (rs.devBranch === "shallows") {
        return `目标：在近海浅滩中稳住脚跟（R${r}）`;
      }
      return `阶段一目标：在泥盆纪海洋中站稳脚跟（R${r}）`;
    },

    getBarTraitState: (engine) => {
      const me = engine.game.players[devonian.playerPid];
      const count = (me?.traits || []).length;
      const rs = engine.runState || {};
      return {
        iconKey: rs.devHasLimbs ? "dev_limbs" : (rs.devHasLung ? "dev_lung" : "dev_fin"),
        iconHtml: rs.devHasLimbs ? LIMBS_ICON : (rs.devHasLung ? LUNG_ICON : FIN_ICON),
        text: `进化特征(${count}) · 点击查看`,
        urgent: false
      };
    },

    decorateCard: (engine, p, card) => {
      if (isPlant(p) && !p.isInfiniteHp && p.hp > 6 && card._parts) {
        if (card._parts.hpNumber) card._parts.hpNumber.textContent = `${fmtHp(p.hp)}`;
        if (card._parts.hpBar) card._parts.hpBar.style.width = `${Math.min(100, Math.max(0, p.hp))}%`;
      }
      if (p.isSelf && card._parts && card._parts.attrs) {
        if (typeof engine._renderIconOnlyTraitRow === "function") {
          engine._renderIconOnlyTraitRow(p, card);
          return true;
        }
      }
      return false;
    },

    onTraitClick: (engine, traitKey) => {
      safeSound("click");
      engine._showStandardTraitsModal(traitKey);
    },

    getFailureView: (engine, reason, retryMode) => {
      const ch = getChapterLedger(engine.ledger, CHAPTER_ID);
      const cpList = [
        { key: "cp_choice4", label: "回到第 4 次抉择（寻找食物来源）" },
        { key: "cp_choice3", label: "回到第 3 次抉择（氧气利用革新）" },
        { key: "cp_choice2", label: "回到第 2 次抉择（生理急症革新）" },
        { key: "cp_choice1", label: "回到第 1 次抉择（生境迁徙）" }
      ].filter(item => engine.checkpoints && engine.checkpoints[item.key]);

      const customRetryHtml = cpList.slice(0, 2).map(item =>
        `<button type="button" data-dev-cp="${escapeHtml(item.key)}" class="px-3.5 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-400/45 text-xs transition">${escapeHtml(item.label)}</button>`
      ).join("");

      return {
        scene: "dev_fossil",
        logSummary: `📜 演化日志已记录：第 ${ch.attempts} 次泥盆纪试错 · 已解锁死法彩蛋 ${ch.notes.length} 项`,
        restartLabel: "快速重开（跳过开场）",
        customRetryHtml,
        bindCustomEvents: (eng) => {
          document.querySelectorAll("[data-dev-cp]").forEach(btn => {
            btn.onclick = () => {
              safeSound("click");
              eng._hideCinema();
              resumeDevCheckpoint(eng, btn.dataset.devCp);
            };
          });
        }
      };
    },

    onExit: (engine) => {
      engine.checkpoints = {};
      setDevBodyTone("");
      if (typeof engine._hideTraitHoverTip === "function") engine._hideTraitHoverTip();
    },

    readArchive: (ledger) => {
      const ch = getChapterLedger(ledger, CHAPTER_ID);
      return {
        attempts: ch.attempts,
        cleared: ch.cleared,
        allChoices: [],
        collected: [],
        totalChoices: 0,
        notesTitle: "泥盆纪分支与死法图鉴",
        notes: [
          { title: "古生代原味水煮鱼", unlocked: ch.notes.includes("ventEgg"), text: "逃向海底热泉，亲身验证了常温鱼类不适合泡火山温泉。" },
          { title: "黑页岩里的无声墓碑", unlocked: ch.notes.includes("deepAnoxia"), text: "潜入蔚蓝深海，最终在海洋富营养化缺氧事件中耗尽生机。" },
          { title: "邓氏鱼的回马枪", unlocked: ch.notes.includes("shallowsCollapse"), text: "退守近海浅滩，在礁盘崩盘后被场外杀出的邓氏鱼终结。" },
          { title: "渗透压休克（运动/循环/呼吸误选）", unlocked: ["wrongOsmoregLocomotion", "wrongOsmoregCirculation", "wrongOsmoregRespiration"].some(k => ch.notes.includes(k)), text: "初入淡水未优先解决体液渗透压危机，在低渗水肿中迅速出局。" },
          { title: "无氧黑水的窒息陷阱", unlocked: ["wrongO2Hemoglobin", "wrongO2Rbc", "wrongO2HeartGill"].some(k => ch.notes.includes(k)), text: "在溶解氧归零的水体中试图仅靠血液或鳃泵水硬扛，最终窒息。" },
          { title: "海平面骤降 · 搁浅河床", unlocked: ["wrongFoodTail", "wrongFoodBenthic"].some(k => ch.notes.includes(k)), text: "未能突破水域边界，在汉根贝格退水灾变中搁浅干涸。" },
          { title: "转职肺鱼 · 夏眠四亿年", unlocked: ch.notes.includes("wrongFoodEstivation"), text: "钻泥结茧成功熬过干涸，却因睡得太香彻底告别陆地主线。" }
        ],
        traitHint: "通关后获得【登陆】，并一次性清空所有水生专属特征。",
        traits: ch.cleared ? (ledger.unlocked_traits || []).filter(tr => ["efficient_kidney", "primitive_lung", "weight_bearing_limbs", "landing"].includes(tr)) : []
      };
    }
  });
})(window);
