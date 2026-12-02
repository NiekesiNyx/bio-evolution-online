// ============================================================================
// 《竞生岛》单机剧情战役 第一关：寒武纪（澄江浅海）状态机模块
// 路径：public/expansions/story-campaign/engine/cambrian-engine.js
// ============================================================================

(function (global) {
  "use strict";

  const Shared = global.StoryCampaignShared;
  const StoryCampaign = global.StoryCampaign;
  const cambrian = global.CAMBRIAN_LEVEL_1;
  if (!Shared || !StoryCampaign || !cambrian) return;

  const {
    AI_HERBIVORE_MS,
    AI_CARNIVORE_MS,
    saveLedger,
    copyRunState,
    clampHp,
    safeSound,
    warmArt,
    NOTOCHORD_ICON,
    SPINE_ICON,
    buildSceneHtml
  } = Shared;

  const art = cambrian.art || {};

  function buildFishArt(withVertebrae = false) {
    const spine = withVertebrae
      ? '<span class="sc-vertebrae"></span>'
      : '<span class="sc-notochord-glow"></span>';
    return `<img src="${art.fish}" alt="" width="680" height="129" decoding="async">${spine}`;
  }

  Object.assign(StoryCampaign, {
    // ========================================================================
    // 入口：启动寒武纪第一关
    // ========================================================================
    _playNotochordDashFx() {
      return new Promise(resolve => {
        const fx = document.createElement("div");
        fx.className = "sc-dodge-fx-layer";
        fx.setAttribute("aria-hidden", "true");
        fx.innerHTML = `
          <img class="sc-event-art sc-event-silt" src="${art.turbidity}" alt="">
          <div class="sc-fx-flash sc-fx-flash-gold"></div>
          <div class="sc-fx-speedlines"></div>
          <div class="sc-fx-ring sc-fx-ring-1"></div>
          <div class="sc-fx-ring sc-fx-ring-2"></div>
          <div class="sc-dodge-fish-dash">${buildFishArt()}</div>
          <div class="sc-fx-caption">脊索爆发 撕裂浊流！</div>
        `;
        (document.getElementById("landscape-shell") || document.body).appendChild(fx);
        this._shakeBoard();
        safeSound("migrate");
        const id = setTimeout(() => {
          fx.remove();
          resolve();
        }, 1450);
        this.timers.push(id);
      });
    },

    startCambrian(skipIntro = false) {
      this._prepareChapterStart("cambrian");
      this.r4CheckpointGame = null;
      this.r9SymbiosisCheckpoint = null;
      this.ledger.cambrian_attempts = (this.ledger.cambrian_attempts || 0) + 1;
      saveLedger(this.ledger);

      if (skipIntro) {
        this._beginMatch();
      } else {
        this._playIntroSlide(0);
      }
    },


    // ========================================================================
    // 回合主状态机
    // ========================================================================
    async _runRound(roundNum, retryMode = false) {
      if (!this.active) return;
      const isR9Retry = retryMode === "r9_symbiosis";
      const me = this.game.players[this.level.playerPid];
      if (!retryMode) {
        this.game.roundNum = roundNum;
        this.game.myPrompt = null;
        for (const p of this.game.players) {
          p.fedThisRound = false;
        }
        this._addLog(`=== 第 ${roundNum} 回合开始 ===`, "round");

        // 结算玩家延迟繁殖回血（下回合最开始生效）
        if (this.runState.playerReproPendingRound === roundNum && me.alive) {
          me.hp = clampHp(me.hp + 2);
          this.runState.playerReproPendingRound = -1;
          this._addLog(`你(昆明鱼) 繁殖生效，血量 +2 → ${fmtHp(me.hp)}`, "heal");
          this._emitAction(me.pid, me.pid, "heal", "cross", "繁殖生效 +2", "reproduce");
        }

        // 结算食肉动物繁殖回血
        for (const pid of [1, 2]) {
          const carn = this.game.players[pid];
          if (this.runState.carnReproPending[pid] === roundNum && carn.alive) {
            carn.hp = clampHp(carn.hp + 2);
            delete this.runState.carnReproPending[pid];
            this._addLog(`${carn.name} 繁殖生效，血量 +2 → ${fmtHp(carn.hp)}`, "heal");
          }
        }



        // 三叶虫寒武纪每回合 +1
        const trilo = this.game.players[4];
        if (trilo.alive) {
          trilo.hp = clampHp(trilo.hp + 1);
        }

        this._healFacultativePair();
        this._pushState(false);
      }

      // 第 4 回合：突发海底浊流事件！
      if (roundNum === 4) {
        // 保存第 4 回合浊流前快照供重试点使用
        this.r4CheckpointGame = JSON.parse(JSON.stringify(this.game));
        const survivedR4 = await this._runRound4Turbidity();
        if (!survivedR4 || !this.active) return;
      }

      // 顺位 1：寄生虫（若为第 9 回合共生重选则跳过已结算部分）
      if (!isR9Retry) {
        await this._runParasiteTurn();
        if (!this.active || !me.alive) return;
      }

      // 顺位 2：食肉动物（奇虾 pid:1、全齿虫 pid:2）
      const aliveAfterCarns = await this._runCarnivoresTurn(roundNum, isR9Retry);
      if (!aliveAfterCarns || !this.active) return;
      if (!me.alive) {
        this._showFailureScreen(this.level.copy.deathReasons.freePlay, false);
        return;
      }

      // 顺位 3：食草邻居（太阳女神螺 pid:3、三叶虫 pid:4）
      const aliveAfterHerbs = await this._runHerbNeighborsTurn(roundNum);
      if (!aliveAfterHerbs || !this.active) return;

      // 顺位 3（末位）：玩家昆明鱼
      await this._runPlayerTurn(roundNum);
      if (!this.active || !this.game.players[this.level.playerPid].alive) return;

      // 回合末饥饿结算：食草动物与食肉动物连续 2 回合未成功捕食，自身 -1 血
      const aliveAfterStarve = await this._resolveStarvation(roundNum);
      if (!aliveAfterStarve || !this.active) return;

      // 追踪玩家高血量连击（第 4 回合起，连续 2 回合结束血量 ≥ 4.0 将吸引寄生虫转换宿主）
      if (roundNum >= 4 && me.alive) {
        if (me.hp >= 3.5) this.runState.highHpStreak += 1;
        else this.runState.highHpStreak = 0;
      }

      // 回合末特殊演出与结算（留足视觉消化时间再弹框）
      if (roundNum === 3) {
        warmArt(art.turbidity);
        warmArt(art.fish);
        await this._sleep(1600);
        if (!this.active) return;
        await this._showNarrativeModal(this.level.copy.r3CrisisWarning);
        if (!this.active) return;
      }

      if (roundNum >= this.level.maxRounds) {
        await this._sleep(1400);
        if (!this.active) return;
        await this._triggerVictory();
        return;
      }

      await this._sleep(1250);
      this._runRound(roundNum + 1);
    },


    async _runCarnivoresTurn(roundNum, resumeAtOmniSymbiosis = false) {
      const anoma = this.game.players[1]; // 奇虾
      const omni = this.game.players[2];  // 全齿虫
      const me = this.game.players[this.level.playerPid];
      const helc = this.game.players[3];
      const trilo = this.game.players[4];

      // === 第 1 回合剧本 ===
      if (roundNum === 1) {
        this.game.activePid = 1;
        this.game.waitingForName = "奇虾";
        this._pushState(false);
        // 第 2 回合的伏击按剧本结算，第 1 回合只显示奇虾的行动顺位。
        await this._sleep(2200);

        // 全齿虫捕食三叶虫
        this.game.activePid = 2;
        this.game.waitingForName = "全齿虫";
        this._pushState(false);
        await this._sleep(1150);
        trilo.hp = clampHp(trilo.hp - 1);
        omni.hp = clampHp(omni.hp + 1);
        this._markFed(omni);
        this._addLog(`全齿虫 捕食 三叶虫（三叶虫 -1 → ${fmtHp(trilo.hp)}，全齿虫 +1 → ${fmtHp(omni.hp)}）`, "dmg");
        this._emitPredation(2, 4, "捕食 -1");
        this._pushState(false);
        await this._sleep(1150);
        return true;
      }

      // === 第 2 回合剧本：奇虾伏击命中玩家 -4 ===
      if (roundNum === 2) {
        this.game.activePid = 1;
        this.game.waitingForName = "奇虾";
        this._pushState(false);
        await this._sleep(1150);

        this._breakFacultative(anoma, me);
        const r2AmbushDmg = 4;
        me.hp = clampHp(me.hp - r2AmbushDmg);
        anoma.hp = clampHp(anoma.hp + 2);
        this._markFed(anoma);
        this.runState.r2NoRepro = true;
        this._addLog(`⚠ 奇虾潜行伏击暴起命中 你(昆明鱼)！无硬壳保护，血量 -${fmtHp(r2AmbushDmg)} → ${fmtHp(me.hp)}！`, "dmg");
        this._emitAction(1, me.pid, "attack", "sword", `潜行伏击 -${fmtHp(r2AmbushDmg)}！`, "stealth_ambush");
        this._pushState(false);
        await this._sleep(1750);

        // 检查是否因第 1 回合陷阱/未蓄血导致出局
        if (me.hp <= 0) {
          me.alive = false;
          me.deathRound = 2;
          this._loseFacultativePartner(me);
          this._pushState(false);
          const reason = this.runState.r1DidCompete
            ? this.level.copy.deathReasons.r2Trap
            : this.level.copy.deathReasons.r2Default;
          if (this.runState.r1DidCompete) {
            this.ledger.cambrian_fell_for_competition_trap = true;
            saveLedger(this.ledger);
          }
          this._showFailureScreen(reason, false);
          return false;
        }

        await this._showNarrativeModal(this.level.copy.r2AmbushHit);
        if (!this.active) return false;

        // 触发本体的似然竞争机会
        await this._offerApparentCompetition();
        if (!this.active) return false;

        // 全齿虫捕食太阳女神螺（被贝壳挡住）
        this.game.activePid = 2;
        this.game.waitingForName = "全齿虫";
        this._pushState(false);
        await this._sleep(1150);
        if (helc.hasShell) {
          helc.hasShell = false;
          this._addLog(`🛡 ${this.level.copy.r2ShellNote}`, "info");
          this._emitAction(3, 3, "buff", "shield", "贝壳格挡！", null, null, "shell_block");
        } else {
          helc.hp = clampHp(helc.hp - 1);
          omni.hp = clampHp(omni.hp + 1);
          this._markFed(omni);
          this._emitPredation(2, 3, "捕食 -1");
        }
        this._pushState(false);
        await this._sleep(1300);
        return true;
      }

      // === 第 3 回合剧本：若玩家第 2 回合贸然发起种间竞争，奇虾有极高概率趁虚秒杀；否则转向捕食三叶虫 ===
      if (roundNum === 3) {
        this.game.activePid = 1;
        this.game.waitingForName = "奇虾";
        this._pushState(false);
        await this._sleep(1100);
        if (this.runState.r2DidCompete && me.alive && Math.random() < 0.85) {
          this._breakFacultative(anoma, me);
          const lethalDmg = Math.max(3, me.hp);
          me.hp = clampHp(me.hp - lethalDmg);
          anoma.hp = clampHp(anoma.hp + 2);
          this._markFed(anoma);
          this._addLog(`⚠ 奇虾察觉到你在第 2 回合贸然挑起种间竞争、体力见底，暴起猛扑命中 你(昆明鱼)（-${fmtHp(lethalDmg)} → ${fmtHp(me.hp)}）！`, "dmg");
          this._emitAction(1, me.pid, "attack", "sword", `致命追击 -${fmtHp(lethalDmg)}！`, "stealth_ambush");
          this._pushState(false);
          await this._sleep(1650);
          if (me.hp <= 0) {
            me.alive = false;
            me.deathRound = 3;
            this._loseFacultativePartner(me);
            this._pushState(false);
            this.ledger.cambrian_fell_for_competition_trap = true;
            saveLedger(this.ledger);
            this._showFailureScreen(this.level.copy.deathReasons.r3Trap || this.level.copy.deathReasons.r2Trap, false);
            return false;
          }
        } else if (trilo.alive) {
          trilo.hp = clampHp(trilo.hp - 1);
          anoma.hp = clampHp(anoma.hp + 1);
          this._markFed(anoma);
          this._addLog(`奇虾 转向捕食 三叶虫（三叶虫 -1 → ${fmtHp(trilo.hp)}）`, "dmg");
          this._emitPredation(1, 4, "捕食 -1");
          this._checkNpcWithdraw(trilo);
        }
        this._pushState(false);
        await this._sleep(1100);

        this.game.activePid = 2;
        this.game.waitingForName = "全齿虫";
        this._pushState(false);
        await this._sleep(1100);
        if (helc.alive) {
          helc.hp = clampHp(helc.hp - 1);
          omni.hp = clampHp(omni.hp + 1);
          this._markFed(omni);
          this._addLog(`全齿虫 捕食 太阳女神螺（太阳女神螺 -1 → ${fmtHp(helc.hp)}）`, "dmg");
          this._emitPredation(2, 3, "捕食 -1");
          this._checkNpcWithdraw(helc);
        }
        this._pushState(false);
        await this._sleep(1100);
        return true;
      }

      // === 第 4 回合剧本：浊流重创后两个食肉动物都选择繁殖 ===
      if (roundNum === 4) {
        for (const carn of [anoma, omni]) {
          if (!carn.alive) continue;
          this.game.activePid = carn.pid;
          this.game.waitingForName = carn.name;
          this._pushState(false);
          await this._sleep(1100);
          this.runState.carnReproPending[carn.pid] = 5;
          this._addLog(`${carn.name} 遭浊流重创，选择繁殖休整（本回合不再捕食，下回合 +2）`, "heal");
          this._emitAction(carn.pid, carn.pid, "heal", "cross", "繁殖休整", "reproduce");
          this._pushState(false);
          await this._sleep(1150);
        }
        return true;
      }

      // === 第 5–10 回合：策略反馈型生态博弈（稳健繁殖捕食可高概率通关；主动种间竞争招致围猎） ===
      const playerProvoked = this.runState.playerCompeteCount > 0;
      const recentlyCompeted = this.runState.lastCompeteRound >= roundNum - 2;

      for (const carn of [anoma, omni]) {
        if (resumeAtOmniSymbiosis && carn.pid !== 2) continue;
        if (!carn.alive || !me.alive) continue;
        this.game.activePid = carn.pid;
        this.game.waitingForName = carn.name;
        this._pushState(false);
        await this._sleep(resumeAtOmniSymbiosis ? 450 : AI_CARNIVORE_MS);

        // 第 9 回合特别桥段：若玩家此前未主动找掠食者共生，全齿虫会主动发来“兼性互利共生”鸿门宴邀请
        if (roundNum === 9 && carn.pid === 2 && !this.runState.r9SymbiosisResolved && me.alive) {
          this.r9SymbiosisCheckpoint = {
            game: JSON.parse(JSON.stringify(this.game)),
            runState: {
              ...this.runState,
              carnReproPending: { ...this.runState.carnReproPending },
              playerActedTypes: [...this.runState.playerActedTypes]
            }
          };
          const choice = await this._waitPrompt({
            pid: me.pid,
            kind: "modal",
            title: "全齿虫发来兼性互利共生邀请",
            desc: "巨型掠食者全齿虫突然放缓游速，向你发出友善的信号：它提议与你达成兼性互利共生（每回合双方各 +0.5 血），让你帮它清理身旁的残渣，换取互不侵犯。你要接受吗？",
            options: [
              { value: "accept", label: "同意共生（游过去结盟）", primary: true },
              { value: "refuse", label: "果断拒绝，保持距离" }
            ]
          });
          if (!this.active) return false;

          if (choice === "accept") {
            this._addLog("🤝 你接受了全齿虫的兼性互利共生邀请，游向这头巨型掠食者……", "heal");
            this._emitAction(me.pid, omni.pid, "symbiosis", "bond", "接受共生邀请！", null, null, "symbiosis_facultative");
            this._pushState(false);
            await this._sleep(950);
            if (!this.active) return false;

            me.hp = 0;
            me.alive = false;
            me.deathRound = 9;
            omni.hp = clampHp(omni.hp + 2);
            this._loseFacultativePartner(me);
            this._addLog("⚠ 鸿门宴！全齿虫根本没打算共生——等你游到嘴边，它顺口就把 你(昆明鱼) 吞了下去（你 → 0）！", "dmg");
            this._emitAction(omni.pid, me.pid, "attack", "sword", "鸿门宴！", "stealth_ambush");
            this._shakeBoard();
            safeSound("extinct");
            this._pushState(false);
            await this._sleep(1000);
            if (!this.active) return false;

            this.ledger.cambrian_predator_symbiosis_death = true;
            saveLedger(this.ledger);
            this._showFailureScreen(this.level.copy.deathReasons.predatorSymbiosis, "r9_symbiosis");
            return false;
          } else {
            this.runState.r9SymbiosisResolved = true;
            this._addLog("你警惕地甩尾后退，果断拒绝了全齿虫的兼性互利共生邀请——全齿虫失望地合上了满口利齿。", "info");
            this._pushState(false);
            await this._sleep(950);
            continue;
          }
        }

        // 奇虾第 6 回合 & 第 8 回合（第 8 回合在玩家血量 ≥ 3.0 或主动竞争时再次蓄力，保持后半段高压与低血量通关张力）
        const r8AmbushThreshold = playerProvoked ? 1.5 : 3.0;
        if (carn.pid === 1 && (roundNum === 6 || (roundNum === 8 && me.hp >= r8AmbushThreshold)) && me.alive) {
          this.runState.r6AmbushArmed = true;
          await this._sleep(1250);
          continue;
        }

        if (carn.pid === 1 && (roundNum === 7 || roundNum === 9) && this.runState.r6AmbushArmed && me.alive) {
          this.runState.r6AmbushArmed = false;
          // 脊索常驻生理缓冲：潜行伏击固定造成 -2 血（无任何隐形锁血或保底）
          const ok = await this._resolvePredationOnPlayer(carn, 2, true);
          if (!ok) return false;
          continue;
        }

        // 血量偏低则繁殖（若连续未捕食即将挨饿且血量 > 1，则优先捕食防饿死）
        if (carn.hp <= 2 && (carn.roundsSinceFed || 0) < 1) {
          this.runState.carnReproPending[carn.pid] = roundNum + 1;
          this._addLog(`${carn.name} 血量偏低，选择繁殖休整。`, "heal");
          this._emitAction(carn.pid, carn.pid, "heal", "cross", "繁殖", "reproduce");
          this._pushState(false);
          await this._sleep(1100);
          continue;
        }

        // 目标分配：
        // - 主动种间竞争：高概率围殴致死
        // - 稳健捕食/繁殖：血量偏高（≥ 3）时掠食者明显加大压迫，把玩家压到低血量区间；濒危（≤ 1.5）时压力分流给邻居，确保稳健打法极大概率惊险低血过关
        const otherHerbs = [helc, trilo].filter(h => h.alive);
        let target = me;
        let pHitPlayer;
        if (playerProvoked) {
          pHitPlayer = recentlyCompeted ? 0.94 : 0.86;
        } else if (carn.pid === 1) {
          pHitPlayer = me.hp >= 4.0 ? 0.90 : (me.hp >= 3.0 ? 0.72 : (me.hp >= 2.0 ? 0.38 : 0.10));
        } else {
          pHitPlayer = me.hp >= 4.0 ? 0.88 : (me.hp >= 3.0 ? 0.68 : (me.hp >= 2.0 ? 0.34 : 0.08));
        }

        if (otherHerbs.length > 0 && Math.random() > pHitPlayer) {
          target = otherHerbs[Math.floor(Math.random() * otherHerbs.length)];
        }

        if (target.isSelf) {
          const ok = await this._resolvePredationOnPlayer(carn, 1, false);
          if (!ok) return false;
        } else {
          if (target.pid === 3 && target.hasShell) {
            target.hasShell = false;
            this._addLog(`${carn.name} 捕食 太阳女神螺，被贝壳格挡！`, "info");
            this._emitAction(target.pid, target.pid, "buff", "shield", "贝壳格挡", null, null, "shell_block");
          } else {
            target.hp = clampHp(target.hp - 1);
            carn.hp = clampHp(carn.hp + 1);
            this._markFed(carn);
            this._addLog(`${carn.name} 捕食 ${target.name}（${target.name} -1 → ${fmtHp(target.hp)}）`, "dmg");
            this._emitPredation(carn.pid, target.pid, "捕食 -1");
            this._checkNpcWithdraw(target);
          }
          this._pushState(false);
          await this._sleep(AI_CARNIVORE_MS);
        }
      }
      return true;
    },

    // ---------- 食肉动物捕食玩家结算（无临时技能弹窗，节奏清晰留白） ----------
    async _resolvePredationOnPlayer(carn, dmg, isAmbush) {
      const me = this.game.players[this.level.playerPid];
      this._breakFacultative(carn, me);
      me.hp = clampHp(me.hp - dmg);
      carn.hp = clampHp(carn.hp + (isAmbush ? 2 : 1));
      this._markFed(carn);
      const note = isAmbush ? "（脊索摆尾缓冲了部分冲击）" : "";
      this._addLog(`${carn.name} ${isAmbush ? "潜行伏击命中" : "捕食"} 你(昆明鱼)，血量 -${fmtHp(dmg)} → ${fmtHp(me.hp)}${note}`, "dmg");
      if (isAmbush) {
        this._emitAction(carn.pid, me.pid, "attack", "sword", `潜行伏击 -${fmtHp(dmg)}`, "stealth_ambush");
      } else {
        this._emitPredation(carn.pid, me.pid, `捕食 -${fmtHp(dmg)}`);
      }
      this._pushState(false);
      await this._sleep(1500);

      if (me.hp <= 0) {
        me.alive = false;
        me.deathRound = this.game.roundNum;
        this._loseFacultativePartner(me);
        this._pushState(false);
        await this._sleep(1100);
        this._showFailureScreen(this.level.copy.deathReasons.freePlay, false);
        return false;
      }

      // 第 5–10 回合首次在潜行伏击下生还时，弹出脊索成长与上限剧情弹窗（承接通关进化为原始脊椎）
      if (isAmbush && this.game.roundNum >= 5 && !this.runState.notochordLimitShown && this.level.copy.r5AmbushGrowth) {
        this.runState.notochordLimitShown = true;
        await this._showNarrativeModal(this.level.copy.r5AmbushGrowth);
        if (!this.active) return false;
      }

      // 存活则允许触发似然竞争
      await this._offerApparentCompetition();
      return this.active;
    },

    // ---------- 食草邻居行动（太阳女神螺 & 三叶虫） ----------
    async _runHerbNeighborsTurn(roundNum) {
      const helc = this.game.players[3];
      const trilo = this.game.players[4];
      const me = this.game.players[this.level.playerPid];

      // 太阳女神螺
      if (helc.alive) {
        this.game.activePid = 3;
        this.game.waitingForName = "太阳女神螺";
        this._pushState(false);
        await this._sleep(AI_HERBIVORE_MS);

        if (roundNum === 3) {
          // 第 3 回合剧本：确定性种间竞争压低玩家血线（-1.5）
          me.hp = clampHp(me.hp - 1.5);
          helc.hp = clampHp(helc.hp - 0.5);
          this._addLog(`🎲 太阳女神螺 为争夺微藻区向 你(昆明鱼) 发动种间竞争！对方凭硬壳占优（你 -1.5 → ${fmtHp(me.hp)}，太阳女神螺 -0.5）`, "dmg");
          this._emitCompetition(3, me.pid, "种间竞争 -1.5", 5, 2);
          this._pushState(false);
          await this._sleep(1450);

          if (me.hp <= 0) {
            me.alive = false;
            me.deathRound = 3;
            this._loseFacultativePartner(me);
            this._pushState(false);
            this._showFailureScreen(this.level.copy.deathReasons.r3Competition, false);
            return false;
          }
        } else {
          // 常规吃菌藻 + 未受伤造贝壳
          helc.hp = clampHp(helc.hp + 1);
          this._markFed(helc);
          if (roundNum === 1 || roundNum >= 4) helc.hasShell = true;
          this._addLog(`太阳女神螺 刮食 绿藻（血量 +1 → ${fmtHp(helc.hp)}${helc.hasShell ? "，并制造了贝壳" : ""}）`, "heal");
          this._emitPredation(3, 6, "摄食菌藻 +1", "heal");
          this._pushState(false);
          await this._sleep(AI_HERBIVORE_MS);

          // 第 5–10 回合：若玩家主动挑起过种间竞争，太阳女神螺强势反扑；若玩家血量偏高，也会触发资源摩擦压低血线
          const playerProvoked = this.runState.playerCompeteCount > 0;
          const recentlyCompeted = this.runState.lastCompeteRound >= roundNum - 2;
          const helcShouldCompete = roundNum >= 5 && me.alive && (
            playerProvoked
              ? (helc.hp >= 2 && Math.random() < (recentlyCompeted ? 0.88 : 0.75))
              : (me.hp >= 3.0 && helc.hp >= 3.0 && Math.random() < (me.hp >= 4.0 ? 0.65 : 0.42))
          );
          if (helcShouldCompete) {
            const dmg = playerProvoked ? (helc.hp >= 3 ? 1.5 : 1.0) : 1.0;
            const selfDmg = dmg === 1.5 ? 0.5 : 1.0;
            me.hp = clampHp(me.hp - dmg);
            helc.hp = clampHp(helc.hp - selfDmg);
            this._addLog(`🎲 太阳女神螺 向 你(昆明鱼) 发起种间竞争！你 -${fmtHp(dmg)} → ${fmtHp(me.hp)}，太阳女神螺 -${fmtHp(selfDmg)}`, "dmg");
            const roll = dmg === 1.5 ? [5, 2] : [3, 3];
            this._emitCompetition(3, me.pid, `种间竞争 -${fmtHp(dmg)}`, ...roll);
            this._checkNpcWithdraw(helc);
            this._pushState(false);
            await this._sleep(1250);
            if (me.hp <= 0) {
              me.alive = false;
              me.deathRound = roundNum;
              this._loseFacultativePartner(me);
              this._pushState(false);
              this._showFailureScreen(this.level.copy.deathReasons.freePlay, false);
              return false;
            }
          }
        }
      }

      // 三叶虫
      if (trilo.alive) {
        this.game.activePid = 4;
        this.game.waitingForName = "三叶虫";
        this._pushState(false);
        await this._sleep(AI_HERBIVORE_MS);
        trilo.hp = clampHp(trilo.hp + 1);
        this._markFed(trilo);
        this._addLog(`三叶虫 摄食 蓝细菌（血量 +1 → ${fmtHp(trilo.hp)}）`, "heal");
        this._emitPredation(4, 8, "摄食菌藻 +1", "heal");
        this._pushState(false);
        await this._sleep(AI_HERBIVORE_MS);

        // 第 5–10 回合：若玩家主动挑起过种间竞争，三叶虫积极夹击；否则在玩家血量偏高时制造挤压
        const playerProvoked = this.runState.playerCompeteCount > 0;
        const recentlyCompeted = this.runState.lastCompeteRound >= roundNum - 2;
        const triloShouldCompete = roundNum >= 5 && me.alive && (
          playerProvoked
            ? (trilo.hp >= 2.0 && Math.random() < (recentlyCompeted ? 0.80 : 0.68))
            : (me.hp >= 3.0 && trilo.hp >= 3.0 && Math.random() < (me.hp >= 4.0 ? 0.58 : 0.35))
        );
        if (triloShouldCompete) {
          const dmg = 1.0;
          me.hp = clampHp(me.hp - dmg);
          trilo.hp = clampHp(trilo.hp - 1.0);
          this._addLog(`🎲 三叶虫 向 你(昆明鱼) 发起种间竞争！双方僵持各 -1 血（你 → ${fmtHp(me.hp)}）`, "dmg");
          this._emitCompetition(4, me.pid, "种间竞争 -1", 3, 3);
          this._checkNpcWithdraw(trilo);
          this._pushState(false);
          await this._sleep(1250);
          if (me.hp <= 0) {
            me.alive = false;
            me.deathRound = roundNum;
            this._loseFacultativePartner(me);
            this._pushState(false);
            this._showFailureScreen(this.level.copy.deathReasons.freePlay, false);
            return false;
          }
        }
      }

      return true;
    },

    // ========================================================================
    // 第 4 回合核心：海底浊流 + 四选一生死题 + 点亮「脊索」高速闪避
    // ========================================================================
    async _runRound4Turbidity() {
      const anoma = this.game.players[1];
      const omni = this.game.players[2];
      const me = this.game.players[this.level.playerPid];

      // 触发泥流特效与震屏
      document.getElementById("sc-turbidity-backdrop")?.classList.remove("hidden");
      this._shakeBoard();
      safeSound("event");

      this.game.currentEvent = "海底浊流";
      this.game.currentEventDesc = "奇虾和全齿虫各失去 3 点生命；贝壳护住太阳女神螺，三叶虫靠底栖习性与外骨骼避险。";
      this._emitBanner("event", "突发灾变 海底浊流", "泥沙滚滚倾泻而下", "奇虾、全齿虫各 −3 血 太阳女神螺、三叶虫幸免");

      for (const predator of [anoma, omni]) {
        if (!predator.alive) continue;
        predator.hp = clampHp(predator.hp - 3);
        this._checkNpcWithdraw(predator);
      }
      this._addLog("🌊 海底浊流卷翻加拿大奇虾，并将全齿虫冲撞到岩脊上，各 −3 血。太阳女神螺缩入贝壳，三叶虫伏在海床凹处、靠外骨骼挡住砂砾，均未受伤。", "dmg");
      if (!me.alive) {
        this._pushState(false);
        this._showFailureScreen(this.level.copy.deathReasons.freePlay, false);
        return false;
      }
      this._pushState(false);
      await this._sleep(1850);

      // 弹出四选一生死抉择
      const choiceKey = await this._showTurbidityFourChoice();
      if (!this.active) return false;

      const choiceObj = this.level.copy.r4Choices.find(c => c.key === choiceKey);
      if (!choiceObj || choiceObj.outcome === "death") {
        // 选了 A / B / D → 直接死亡并记录演化日志
        me.hp = 0;
        me.alive = false;
        me.deathRound = 4;
        this._loseFacultativePartner(me);
        this._shakeBoard();
        safeSound("extinct");
        this._pushState(false);

        if (!this.ledger.cambrian_turbidity_deaths.includes(choiceKey)) {
          this.ledger.cambrian_turbidity_deaths.push(choiceKey);
          saveLedger(this.ledger);
        }

        this._showFailureScreen({
          kicker: `演化支系中断 海底浊流（选项 ${choiceKey}）`,
          title: choiceObj.deathTitle,
          body: choiceObj.deathBody
        }, true);
        return false;
      }

      // 选了 C（奋力游泳强硬对抗暗流）→ 点亮「脊索」等待玩家亲自点击！
      this.awaitingNotochordClick = true;
      this._updateCampaignBar();
      this._decorateBoard();
      safeSound("heal");

      await this._waitForNotochordClick();
      if (!this.active) return false;

      this.awaitingNotochordClick = false;
      this.runState.notochordAwakened = true;
      document.getElementById("sc-notochord-cta")?.classList.add("hidden");

      // 播放脊索高速摆尾闪避动画
      await this._playNotochordDashFx();
      document.getElementById("sc-turbidity-backdrop")?.classList.add("hidden");
      this._addLog("你点亮【脊索】驱动肌节高速摆尾，成功冲出海底浊流，毫发无伤！此后面对潜行伏击时受到的伤害将降至 -2 血。", "heal");
      this._emitAction(me.pid, me.pid, "heal", "shield", "脊索高速闪避！", "migrate");
      this._pushState(false);

      await this._showNarrativeModal(this.level.copy.r4AfterDodge);
      return this.active;
    },

    _showTurbidityFourChoice() {
      return new Promise(resolve => {
        const intro = this.level.copy.r4TurbidityIntro;
        const choices = this.level.copy.r4Choices;
        const encounters = intro.encounters.map(({ species, result, body }) => `
          <li class="sc-turbidity-encounter">
            <div>${escapeHtml(species)}<span>${escapeHtml(result)}</span></div>
            <p>${escapeHtml(body)}</p>
          </li>
        `).join("");
        const btnsHtml = choices.map(c => `
          <button type="button" class="sc-choice-btn" data-sc-choice="${c.key}">
            <span class="sc-choice-key">${c.key}</span>
            <div>
              <div class="text-[#fff8e7] font-bold">${escapeHtml(c.label)}</div>
              <div class="text-[11px] text-slate-300/80 mt-0.5">${escapeHtml(c.sub)}</div>
            </div>
          </button>
        `).join("");

        this._showCinemaHtml(`
          <div class="sc-cinema-stage sc-cinema-choices">
            ${buildSceneHtml("turbidity")}
            <div class="sc-cinema-body">
              <div class="text-[11px] font-bold tracking-[0.14em] uppercase text-amber-300">${escapeHtml(intro.kicker)}</div>
              <h2 class="text-lg sm:text-xl font-bold text-[#fff3d6] font-serif-title mt-1">${escapeHtml(intro.title)}</h2>
              <p class="mt-1.5 text-xs sm:text-sm text-[#e6dec9] leading-relaxed whitespace-pre-line">${escapeHtml(intro.body)}</p>
              <ul class="sc-turbidity-encounters" aria-label="浊流中的物种遭遇">${encounters}</ul>
              <p class="mt-2.5 text-xs sm:text-sm text-[#fff3d6] leading-relaxed whitespace-pre-line">${escapeHtml(intro.choiceLead)}</p>
              <div class="mt-2.5 flex flex-col gap-2">${btnsHtml}</div>
            </div>
          </div>
        `);

        document.querySelectorAll("[data-sc-choice]").forEach(btn => {
          btn.addEventListener("click", () => {
            safeSound("click");
            const k = btn.dataset.scChoice;
            this._hideCinema();
            resolve(k);
          });
        });
      });
    },

    _waitForNotochordClick() {
      return new Promise(resolve => {
        this._notochordClickResolve = resolve;
        const info = this.level.copy.r4AwakenPrompt;
        const cta = document.getElementById("sc-notochord-cta");
        if (cta) {
          cta.innerHTML = `
            <div class="sc-notochord-plate" aria-hidden="true">
              <div class="sc-notochord-plate-fish">${buildFishArt(false)}</div>
              <span class="sc-notochord-plate-caption">Myllokunmingia Notochord Axis</span>
            </div>
            <div class="text-[11px] font-bold tracking-[0.16em] uppercase text-[#d8b878]">${escapeHtml(info.kicker)}</div>
            <div class="text-base font-bold text-[#f7ebd0] font-serif-title mt-1">${escapeHtml(info.title)}</div>
            <p class="text-xs text-[#d6dfd9] mt-1.5 leading-relaxed whitespace-pre-line">${escapeHtml(info.body)}</p>
            <div class="mt-3 flex justify-center">
              <button type="button" id="sc-cta-notochord-btn" class="sc-trait-chip sc-trait-urgent sc-cta-specimen-btn px-5 py-2 text-xs sm:text-sm">
                ${NOTOCHORD_ICON}<span>${escapeHtml(info.btnLabel)}</span>
              </button>
            </div>
          `;
          cta.classList.remove("hidden");
          document.getElementById("sc-cta-notochord-btn").onclick = () => this._onTraitIconClicked();
        }
      });
    },


    async _runPlayerTurn(roundNum) {
      const me = this.game.players[this.level.playerPid];
      if (!me.alive) return;

      this.game.activePid = me.pid;
      this.game.waitingForName = null;
      this.runState.playerActionsLeft = 3;
      this.runState.playerActedTypes = new Set();

      if (roundNum === 1) {
        this._setHint(this.level.copy.r1Hint);
      } else if (roundNum === 5) {
        this._setHint(this.level.copy.r5FreePlayBanner);
      } else {
        this._setHint(`第 ${roundNum}/${this.level.maxRounds} 回合：自由行动（菌藻血量 ∞，可随时摄食回血）`);
      }

      // 阶段 A：开局选项（繁殖 / 跳过进入主动操作）
      const canRepro = roundNum >= this.runState.playerReproCooldownUntil && !(roundNum === 2 && this.runState.r2NoRepro);
      if (canRepro) {
        const openVal = await this._waitPrompt({
          pid: me.pid,
          kind: "opening",
          title: `第 ${roundNum} 回合 昆明鱼（开局抉择）`,
          options: [
            { value: "reproduce", label: "繁殖 (+2血/下回合)", color: "emerald", tip: "放弃本回合其他主动操作，下回合最开始时血量 +2（冷却 2 回合）。" },
            { value: "skip", label: "进入主动操作", color: "default", tip: "不繁殖，进入本回合主动操作（捕食菌藻、种间竞争、兼性互利共生等）。" }
          ]
        });
        if (!this.active) return;

        if (openVal === "reproduce") {
          this.runState.playerReproPendingRound = roundNum + 1;
          this.runState.playerReproCooldownUntil = roundNum + 2;
          if (roundNum === 1) this.runState.r1DidHealOrRepro = true;
          this._addLog(`你(昆明鱼) 选择了繁殖，下回合开始时血量 +2。`, "heal");
          this._emitAction(me.pid, me.pid, "heal", "cross", "繁殖 (下回合+2)", "reproduce");
          this.game.myPrompt = null;
          this._pushState(false);
          await this._sleep(1100);
          return;
        }
      }

      // 阶段 B：最多 3 次主动操作（仅保留 捕食 / 种间竞争 / 兼性互利共生 / 结束回合）
      while (this.active && me.alive && this.runState.playerActionsLeft > 0) {
        const algaeIds = [6, 7, 8];
        const herbNeighbors = [3, 4].filter(id => this.game.players[id].alive);
        const symTargets = me.facultativePartnerId == null && me.obligatePartnerId == null
          ? this.game.players.filter(target => target.alive && target !== me && (global.GameIds ? !global.GameIds.isParasite(target) : target.role !== "寄生虫")
            && target.facultativePartnerId == null && target.obligatePartnerId == null).map(target => target.pid)
          : [];

        const options = [
          {
            type: "animal_prey",
            label: "捕食菌藻",
            tip: "摄食绿藻、红藻或蓝细菌，自身血量 +1；菌藻血量无穷大，永不减少。",
            color: "emerald",
            needsTarget: true,
            validTargets: algaeIds,
            enabled: !this.runState.playerActedTypes.has("animal_prey")
          },
          {
            type: "compete",
            label: "种间竞争",
            tip: "与太阳女神螺或三叶虫掷骰比大小：平局各 -1；大者 -0.5，小者 -1.5。",
            color: "danger",
            needsTarget: true,
            validTargets: herbNeighbors,
            enabled: herbNeighbors.length > 0 && !this.runState.playerActedTypes.has("compete")
          },
          {
            type: "symbiosis_facultative",
            label: "兼性互利共生",
            tip: "需对方同意。每回合开始双方各 +0.5 血；一方退场时另一方 -2 血；互攻即解除。植物共生期间触发【光合产物分流】（光合 +1 后分流 -1）并暂停寄生特化。",
            color: "purple",
            needsTarget: true,
            validTargets: symTargets,
            enabled: symTargets.length > 0
          },
          {
            type: "end_turn",
            label: "结束本回合",
            tip: "结束当前回合，进入下一轮生态演化。",
            color: "dark",
            needsTarget: false,
            enabled: true
          }
        ];

        const res = await this._waitPrompt({
          pid: me.pid,
          kind: "action",
          title: `第 ${roundNum} 回合 你的回合（昆明鱼）`,
          actionsLeft: this.runState.playerActionsLeft,
          options
        });
        if (!this.active) return;

        const actType = res && typeof res === "object" ? (res.actionType || res.type) : res;
        const targetId = res && typeof res === "object" && res.targetId != null ? Number(res.targetId) : null;

        if (actType === "end_turn") {
          break;
        }

        if (actType === "animal_prey") {
          const target = this.game.players[targetId] || this.game.players[6];
          me.hp = clampHp(me.hp + 1);
          this._markFed(me);
          this.runState.playerActedTypes.add("animal_prey");
          this.runState.playerActionsLeft -= 1;
          if (roundNum === 1) this.runState.r1DidHealOrRepro = true;
          if (roundNum === 2) this.runState.r2AteAlgae = true;
          this._addLog(`你(昆明鱼) 捕食 ${target.name}（血量 +1 → ${fmtHp(me.hp)}；${target.name} 血量仍为 ∞）`, "heal");
          this._emitPredation(me.pid, target.pid, "摄食菌藻 +1", "heal");
          this._pushState(false);
          await this._sleep(420);
        } else if (actType === "compete") {
          const target = this.game.players[targetId];
          if (target && target.alive) {
            this.runState.playerActedTypes.add("compete");
            this.runState.playerActionsLeft -= 1;
            this.runState.playerCompeteCount += 1;
            this.runState.lastCompeteRound = roundNum;
            if (roundNum === 1) {
              this.runState.r1DidCompete = true;
              this.runState.earlyDidCompete = true;
            } else if (roundNum === 2) {
              this.runState.r2DidCompete = true;
              this.runState.earlyDidCompete = true;
            }
            // 第 1 回合若主动竞争，因无硬壳保护明显处于劣势（约 81% 概率不占优，易遭第 2 回合奇虾秒杀），正常回合公平掷骰
            const myRoll = roundNum === 1 ? (Math.floor(Math.random() * 4) + 1) : (Math.floor(Math.random() * 6) + 1);
            const oppRoll = roundNum === 1 ? (Math.floor(Math.random() * 4) + 3) : (Math.floor(Math.random() * 6) + 1);
            this._breakFacultative(me, target);
            if (myRoll === oppRoll) {
              me.hp = clampHp(me.hp - 1);
              target.hp = clampHp(target.hp - 1);
              this._addLog(`🎲 种间竞争平局（${myRoll} vs ${oppRoll}）：你与 ${target.name} 各 -1 血`, "dmg");
            } else if (myRoll > oppRoll) {
              me.hp = clampHp(me.hp - 0.5);
              target.hp = clampHp(target.hp - 1.5);
              this._addLog(`🎲 种间竞争占优（${myRoll} vs ${oppRoll}）：你 -0.5 → ${fmtHp(me.hp)}，${target.name} -1.5 → ${fmtHp(target.hp)}`, "dmg");
            } else {
              me.hp = clampHp(me.hp - 1.5);
              target.hp = clampHp(target.hp - 0.5);
              this._addLog(`🎲 种间竞争落败（${myRoll} vs ${oppRoll}）：你 -1.5 → ${fmtHp(me.hp)}，${target.name} -0.5 → ${fmtHp(target.hp)}`, "dmg");
            }
            this._emitCompetition(me.pid, target.pid, `种间竞争 ${myRoll}:${oppRoll}`, myRoll, oppRoll);
            this._checkNpcWithdraw(target);
            this._pushState(false);
            await this._sleep(1100);
            if (me.hp <= 0) {
              me.alive = false;
              me.deathRound = roundNum;
              this._loseFacultativePartner(me);
              this._pushState(false);
              this._showFailureScreen(this.level.copy.deathReasons.freePlay, false);
              return;
            }
          }
        } else if (actType === "symbiosis_facultative") {
          if (!symTargets.includes(targetId)) continue;
          this.runState.playerActionsLeft -= 1;
          const target = this.game.players[targetId];
          // 剧情设定：奇虾、全齿虫一定会“同意”兼性互利共生，随即把主动游近的昆明鱼一口吞掉；食草动物与菌藻则拒绝。
          if (global.GameIds ? global.GameIds.isCarnivore(target) : target.role === "食肉动物") {
            const acceptLabel = `${target.name} 热情同意了你的兼性互利共生邀请……`;
            this._addLog(`🤝 ${acceptLabel}`, "heal");
            this._emitAction(me.pid, target.pid, "symbiosis", "bond", "共生邀请已同意！", null, null, "symbiosis_facultative");
            this._pushState(false);
            await this._sleep(950);
            if (!this.active) return;

            me.hp = 0;
            me.alive = false;
            me.deathRound = roundNum;
            target.hp = clampHp(target.hp + 2);
            this._loseFacultativePartner(me);
            this._addLog(`⚠ 鸿门宴！${target.name} 根本没打算共生——等你游到嘴边，它顺口就把 你(昆明鱼) 吞了下去（你 → 0）！`, "dmg");
            this._emitAction(target.pid, me.pid, "attack", "sword", "鸿门宴！", "stealth_ambush");
            this._shakeBoard();
            safeSound("extinct");
            this._pushState(false);
            await this._sleep(1000);
            if (!this.active) return;

            this.ledger.cambrian_predator_symbiosis_death = true;
            saveLedger(this.ledger);
            this._showFailureScreen(this.level.copy.deathReasons.predatorSymbiosis, false);
            return;
          } else {
            this.runState.nonCarnSymbiosisAttempts = (this.runState.nonCarnSymbiosisAttempts || 0) + 1;
            const refusal = (global.GameIds ? global.GameIds.isHerbivore(target) : target.role === "食草动物") ? this.level.copy.earlySymbiosisRefuse
              : `${target.name}拒绝了你的兼性互利共生邀请。`;
            if (typeof showToast === "function") showToast(refusal);
            this._addLog(refusal, "info");
            if (this.runState.nonCarnSymbiosisAttempts === 3 && this.level.copy.earlySymbiosisModal) {
              this._pushState(false);
              await this._showNarrativeModal(this.level.copy.earlySymbiosisModal);
              if (!this.active) return;
            }
          }
          this._pushState(false);
          await this._sleep(900);
        }
      }

      this.game.myPrompt = null;
      this._pushState(false);
    },



    // ========================================================================
    // 通关结算动画：脊索 → 原始脊椎 + 演化日志 + 古生物科普
    // ========================================================================
    async _triggerVictory() {
      this.runState.notochordUpgraded = true;
      this.ledger.cambrian_cleared = true;
      if (!this.ledger.unlocked_traits.includes("primitive_spine")) {
        this.ledger.unlocked_traits.push("primitive_spine");
      }
      global.Platform?.unlockAchievement?.("ACH_CAMBRIAN_CLEAR");
      saveLedger(this.ledger);
      this._refreshLobbyChapters();

      const me = this.game.players[this.level.playerPid];
      me.traits = [{ id: "primitive_spine", name: "原始脊椎", desc: "由脊索进化升级而来，将继承至下一地质年代。" }];
      this._addLog("🏆 寒武纪通关！进化特征【脊索】正式升级为【原始脊椎】！", "heal");
      this._pushState(false);
      safeSound("win");

      const v = this.level.copy.victory;
      const deathNote = this.ledger.cambrian_predator_symbiosis_death
        ? "哪怕你曾天真地主动游到顶级捕食者嘴边谈互利共生，"
        : (this.ledger.cambrian_turbidity_deaths.includes("D")
          ? "你甚至在海底浊流里一度试图把泥沙当成自助餐，"
          : (this.ledger.cambrian_fell_for_competition_trap ? "尽管开局曾中过种间竞争的陷阱，" : ""));

      this._showCinemaHtml(`
        <div class="sc-cinema-stage">
          ${buildSceneHtml("victory")}
          <div class="sc-cinema-body">
            <div class="text-[11px] font-bold tracking-[0.14em] uppercase text-amber-300">${escapeHtml(v.kicker)}</div>
            <h2 class="text-lg sm:text-xl font-bold text-[#fffbeb] font-serif-title mt-1">${escapeHtml(v.title)}</h2>

            <div class="flex justify-center my-2.5">
              <div class="sc-trait-unlock-card">
                <span class="sc-trait-upgrade-from">${NOTOCHORD_ICON}${escapeHtml(v.upgradeFrom)}</span>
                <span class="text-amber-300 font-black">➔</span>
                <span class="sc-trait-upgrade-from text-base font-black text-amber-200">${SPINE_ICON}${escapeHtml(v.upgradeTo)}</span>
              </div>
            </div>
            <p class="text-xs sm:text-sm text-[#e6f1ee] leading-relaxed">${escapeHtml(v.upgradeNote)}</p>
            ${v.survivalLesson ? `<p class="mt-2 text-xs sm:text-sm text-[#f7e7c4] leading-relaxed">${escapeHtml(v.survivalLesson)}</p>` : ""}
            <div class="mt-2.5 p-2.5 rounded-xl bg-emerald-950/50 border border-emerald-400/35">
              <div class="text-xs font-bold text-emerald-300">🔬 ${escapeHtml(v.scienceTitle)}</div>
              <p class="text-xs text-[#d6ebe2] mt-1 leading-relaxed">${escapeHtml(v.scienceBody)}</p>
            </div>
            <div class="mt-2.5 p-2 rounded-lg bg-black/30 border border-amber-400/25 text-[11px] text-amber-100/90">
              📜 你的寒武纪演化日志（已存档至结局科普彩蛋）：历经 ${this.ledger.cambrian_attempts} 次自然选择试错，${deathNote}这条 3 厘米的小鱼终于带着【原始脊椎】游向了奥陶纪的晨光。
            </div>
          </div>
          <div class="sc-cinema-footer flex items-center justify-end gap-2 flex-wrap">
            <button type="button" id="sc-win-replay" class="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sky-100 text-xs font-semibold transition">重温寒武纪</button>
            <button type="button" id="sc-win-exit" class="sc-lobby-btn-primary px-5 py-2 rounded-xl text-sm font-bold">保存特征并返回大厅</button>
          </div>
        </div>
      `);

      document.getElementById("sc-win-replay").onclick = () => {
        safeSound("click");
        this._hideCinema();
        this.startCambrian(false);
      };
      document.getElementById("sc-win-exit").onclick = () => {
        safeSound("click");
        this.exit();
      };
    },

  });

  Shared.registerChapter({
    id: "cambrian",
    dlcId: null,
    bgmTrack: "cambrian",
    parasiteHighHpLock: true,
    level: cambrian,
    portraits: global.CAMBRIAN_PORTRAITS || {},
    sceneArt: {
      birth: art.birth,
      predators: art.predators,
      ambush: art.predators,
      turbidity: art.turbidity,
      fossil: art.fossil,
      habitat: art.habitat
    },
    specimenScenes: ["fossil"],
    customSceneRenderers: {
      notochord_unlock: () => `
        <div class="sc-cinema-canvas-wrap sc-scene-notochord_unlock" aria-hidden="true">
          <img class="sc-scene-art" src="${art.habitat || art.birth || ""}" alt="" decoding="async">
          <div class="sc-fish-swim">${buildFishArt(false)}</div>
        </div>`,
      victory: () => `
        <div class="sc-cinema-canvas-wrap sc-scene-victory" aria-hidden="true">
          <img class="sc-scene-art" src="${art.habitat || art.birth || ""}" alt="" decoding="async">
          <div class="sc-fish-swim">${buildFishArt(true)}</div>
        </div>`
    },
    initialGameConfig: {
      currentEraBuffs: ["三叶虫"],
      currentEvent: "寒武纪生命大爆发",
      currentEventDesc: "海洋生命爆发式演化；菌藻血量无穷大，不可灭绝"
    },
    createRunState: () => ({
      r1DidCompete: false,
      r2DidCompete: false,
      earlyDidCompete: false,
      playerCompeteCount: 0,
      lastCompeteRound: -1,
      r1DidHealOrRepro: false,
      r2NoRepro: false,
      r2AteAlgae: false,
      notochordAwakened: false,
      notochordLimitShown: false,
      notochordUpgraded: false,
      r6AmbushArmed: false,
      r9SymbiosisResolved: false,
      nonCarnSymbiosisAttempts: 0
    }),
    onBeginMatch: (engine) => {
      engine._addLog("=== 寒武纪 5.18 亿年前 澄江浅海 ===", "round");
      engine._addLog("你作为早期脊索动物昆明鱼诞生，初始携带进化特征【脊索】。", "info");
      engine._addLog("绿藻、红藻与蓝细菌血量为无穷大（∞），永远无法被灭绝。", "info");
      engine._emitBanner("era", "寒武纪 澄江浅海", "进化特征【脊索】已载入", "目标：存活满 10 个回合");
      engine._pushState(true);
      warmArt(art.predators);
      warmArt(art.fossil);
      engine._runRound(1);
    },
    getGoalText: (engine) => `目标：存活满 ${engine.level.maxRounds} 回合（当前第 ${engine.game.roundNum}/${engine.level.maxRounds} 回合）`,
    getBarTraitState: (engine) => {
      const upgraded = engine.runState.notochordUpgraded;
      return {
        iconKey: upgraded ? "cam_spine" : "cam_noto",
        iconHtml: upgraded ? SPINE_ICON : NOTOCHORD_ICON,
        text: engine.awaitingNotochordClick
          ? "点击启动：脊索闪避！"
          : (upgraded ? "进化特征：原始脊椎" : "进化特征：脊索"),
        urgent: Boolean(engine.awaitingNotochordClick)
      };
    },
    getIntroTraitIcon: () => NOTOCHORD_ICON,
    decorateCard: (engine, p, card) => {
      if (!p.isSelf || !card._parts.attrs) return false;
      let row = card.querySelector(".sc-card-trait-row");
      if (!row) {
        row = document.createElement("div");
        row.className = "sc-card-trait-row";
        card._parts.attrs.insertAdjacentElement("afterend", row);
      }
      const upgraded = engine.runState.notochordUpgraded;
      const traitName = upgraded ? "原始脊椎" : "脊索";
      if (row.dataset.trait !== traitName) {
        row.dataset.trait = traitName;
        row.innerHTML = `
          <span class="sc-card-trait-label">进化特征</span>
          <button type="button" class="sc-card-trait-pill" data-sc-trait="notochord">
            ${upgraded ? SPINE_ICON : NOTOCHORD_ICON}
            <span>${traitName}</span>
          </button>
        `;
        row.querySelector("[data-sc-trait]").onclick = (e) => {
          e.stopPropagation();
          engine._onTraitIconClicked();
        };
      }
      row.querySelector("[data-sc-trait]")?.classList.toggle("sc-trait-urgent", engine.awaitingNotochordClick);
      return true;
    },
    onTraitClick: (engine) => {
      if (engine.awaitingNotochordClick && engine._notochordClickResolve) {
        safeSound("click");
        const fn = engine._notochordClickResolve;
        engine._notochordClickResolve = null;
        fn();
        return;
      }
      safeSound("click");
      const trait = engine.runState.notochordUpgraded
        ? "进化特征 原始脊椎已由脊索进化升级，将继承至下一地质年代（奥陶纪/志留纪）。"
        : "进化特征 脊索昆明鱼体内柔韧的弹性中轴，浊流中可爆发高速摆尾，并在后续回合缓冲潜行伏击冲击（通关后将进化为【原始脊椎】）。";
      if (typeof showToast === "function") showToast(trait);
    },
    getFailureView: (engine, reason, retryMode) => {
      const retryButtons = [];
      const isR4Quiz = (retryMode === true || retryMode === "r4");
      const isR9Quiz = (retryMode === "r9_symbiosis");
      if (engine.r4CheckpointGame) {
        retryButtons.push({
          label: isR4Quiz ? "回到第 4 回合重新选择（推荐）" : "回到第 4 回合重新选择",
          primary: isR4Quiz,
          onClick: () => {
            engine.ledger.cambrian_attempts += 1;
            saveLedger(engine.ledger);
            engine.game = JSON.parse(JSON.stringify(engine.r4CheckpointGame));
            engine._pushState(true);
            engine._runRound(4, true);
          }
        });
      }
      if (!isR4Quiz && engine.r9SymbiosisCheckpoint) {
        retryButtons.push({
          label: isR9Quiz ? "回到第 9 回合重新选择（推荐）" : "回到第 9 回合重新选择",
          primary: isR9Quiz,
          onClick: () => {
            engine.ledger.cambrian_attempts += 1;
            saveLedger(engine.ledger);
            const cp = engine.r9SymbiosisCheckpoint;
            engine.game = JSON.parse(JSON.stringify(cp.game));
            engine.runState = copyRunState(cp.runState);
            engine._pushState(true);
            engine._runRound(9, "r9_symbiosis");
          }
        });
      }
      return {
        scene: "fossil",
        logSummary: `📜 演化日志已记录：第 ${engine.ledger.cambrian_attempts} 次寒武纪试错${engine.ledger.cambrian_turbidity_deaths.length ? ` 已解锁浊流奇葩死法 [${engine.ledger.cambrian_turbidity_deaths.join("/")}]` : ""}`,
        retryButtons
      };
    },
    start: (campaign, skipIntro = false) => campaign.startCambrian(skipIntro),
    readArchive: ledger => {
      const allChoices = cambrian.copy.r4Choices
        .filter(choice => choice.outcome === "death")
        .map(choice => ({
          ...choice,
          unlocked: ledger.cambrian_turbidity_deaths.includes(choice.key)
        }));
      const collected = allChoices.filter(c => c.unlocked);
      return {
        attempts: ledger.cambrian_attempts,
        cleared: ledger.cambrian_cleared,
        allChoices,
        collected,
        totalChoices: allChoices.length,
        choiceTitle: "海底浊流 错误选项图鉴",
        choiceCountLabel: "已解锁错误选项",
        notesTitle: "寒武纪演化观察笔记",
        notes: [
          {
            title: "初生小鱼不怕虾",
            unlocked: Boolean(ledger.cambrian_fell_for_competition_trap),
            text: "顶着不到 3 厘米的身板开局硬刚邻居，结果被奇虾一巴掌送上化石展柜。"
          },
          {
            title: "上门送餐服务",
            unlocked: Boolean(ledger.cambrian_predator_symbiosis_death),
            text: "试图与奇虾或全齿虫谈兼性互利共生，成功把自己送进了对方胃里。"
          }
        ],
        traitHint: "通关后收藏原始脊椎。",
        traits: ledger.cambrian_cleared ? ["primitive_spine"] : []
      };
    }
  });
})(window);
