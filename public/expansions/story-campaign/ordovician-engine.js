// ============================================================================
// 《竞生岛》单机剧情战役 第二关：奥陶纪（冈瓦纳浅海）状态机模块
// 路径：public/expansions/story-campaign/engine/ordovician-engine.js
// ============================================================================

(function (global) {
  "use strict";

  const Shared = global.StoryCampaignShared;
  const StoryCampaign = global.StoryCampaign;
  const ordovician = global.ORDOVICIAN_LEVEL_2;
  if (!Shared || !StoryCampaign || !ordovician) return;

  const {
    AI_HERBIVORE_MS,
    AI_CARNIVORE_MS,
    ORD_LATERAL_LINE_CHANCE,
    saveLedger,
    copyRunState,
    clampHp,
    safeSound,
    warmArt,
    SPINE_ICON,
    ARMOR_ICON,
    JAW_ICON,
    LATERAL_LINE_ICON,
    buildSceneHtml
  } = Shared;

  const ordArt = ordovician.art || {};

  function buildCamerocerasSubHtml() {
    const subUrl = ordArt.camerocerasSub || "/expansions/story-campaign/scene-ord-cameroceras-sub.webp?v=6";
    return `
      <div class="sc-sub-plate-stage">
        <div class="sc-sub-plate-float">
          <img class="sc-sub-plate-img" src="${subUrl}" alt="房角石气室潜艇解剖剖面图" decoding="async">
          <span class="sc-sub-chamber-glint" aria-hidden="true"></span>
        </div>
        <div class="sc-sub-plate-legend">
          <span>金色气室 充气上浮</span>
          <span>深蓝水室 注水下潜</span>
          <span>中央体管 精准调压</span>
        </div>
      </div>`;
  }

  Object.assign(StoryCampaign, {
    _playArmorBlockFx() {
      return new Promise(resolve => {
        const imgUrl = ordArt.armorFx || "/expansions/story-campaign/fx-ord-armor-plate.webp?v=1";
        const fx = document.createElement("div");
        fx.className = "sc-oil-fx-layer sc-oil-fx-armor";
        fx.setAttribute("aria-hidden", "true");
        fx.innerHTML = `
          <div class="sc-oil-fx-backdrop"></div>
          <div class="sc-oil-fx-frame">
            <img class="sc-oil-fx-img sc-oil-fx-zoom-impact" src="${imgUrl}" alt="" decoding="async">
            <div class="sc-oil-fx-glint sc-oil-fx-glint-bronze"></div>
            <div class="sc-oil-fx-vignette"></div>
          </div>
          <div class="sc-oil-fx-plaque">
            <div class="sc-oil-fx-kicker">EVOLUTIONARY TRAIT DERMAL HEAD SHIELD</div>
            <div class="sc-oil-fx-title">骨质甲胄 硬抗啃咬</div>
            <div class="sc-oil-fx-sub">厚重骨质头盾稳稳抵住巨型房角石的角质喙冲击</div>
          </div>
        `;
        (document.getElementById("landscape-shell") || document.body).appendChild(fx);
        this._shakeBoard();
        safeSound("event");
        const id = setTimeout(() => {
          fx.remove();
          resolve();
        }, 2150);
        this.timers.push(id);
      });
    },

    _playIceAgeFx() {
      return new Promise(resolve => {
        const fx = document.createElement("div");
        fx.className = "sc-iceage-fx-layer";
        fx.setAttribute("aria-hidden", "true");
        fx.innerHTML = `
          <img class="sc-event-art sc-event-glacier" src="${ordArt.iceage}" alt="">
          <div class="sc-iceage-moss-pulse"></div>
          <div class="sc-iceage-frost-sweep"></div>
          <div class="sc-iceage-counter">原始苔藓 0 ➔ 10000</div>
          <div class="sc-fx-caption sc-fx-caption-ice">晚奥陶世大冰期降临</div>
        `;
        (document.getElementById("landscape-shell") || document.body).appendChild(fx);
        this._shakeBoard();
        safeSound("event");
        const id = setTimeout(() => {
          fx.remove();
          resolve();
        }, 2400);
        this.timers.push(id);
      });
    },

    _playLateralLineFx(carnName = "掠食者") {
      return new Promise(resolve => {
        const imgUrl = ordArt.lateralLineFx || "/expansions/story-campaign/fx-ord-lateralline-plate.webp?v=1";
        const fx = document.createElement("div");
        fx.className = "sc-oil-fx-layer sc-oil-fx-lateralline";
        fx.setAttribute("aria-hidden", "true");
        fx.innerHTML = `
          <div class="sc-oil-fx-backdrop"></div>
          <div class="sc-oil-fx-frame">
            <img class="sc-oil-fx-img sc-oil-fx-zoom-glide" src="${imgUrl}" alt="" decoding="async">
            <div class="sc-oil-fx-glint sc-oil-fx-glint-aqua"></div>
            <div class="sc-oil-fx-vignette"></div>
          </div>
          <div class="sc-oil-fx-plaque">
            <div class="sc-oil-fx-kicker">EVOLUTIONARY TRAIT LATERAL LINE SYSTEM</div>
            <div class="sc-oil-fx-title">侧线觉醒 洞察暗流震动</div>
            <div class="sc-oil-fx-sub">抢先感知 ${escapeHtml(carnName)} 掀起的细微水流压差 瞬间无伤脱身</div>
          </div>
        `;
        (document.getElementById("landscape-shell") || document.body).appendChild(fx);
        safeSound("heal");
        const id = setTimeout(() => {
          fx.remove();
          resolve();
        }, 2250);
        this.timers.push(id);
      });
    },

    startOrdovician(skipIntro = false) {
      if (!global.ORDOVICIAN_LEVEL_2) return;
      this._prepareChapterStart("ordovician");
      if (ordArt.armorFx) warmArt(ordArt.armorFx);
      if (ordArt.lateralLineFx) warmArt(ordArt.lateralLineFx);
      this.r4CheckpointGame = null;
      this.r9SymbiosisCheckpoint = null;
      this.ledger.ordovician_attempts = (this.ledger.ordovician_attempts || 0) + 1;
      saveLedger(this.ledger);

      if (skipIntro) {
        this._beginMatch();
      } else {
        this._playIntroSlide(0);
      }
    },


    // ========================================================================
    // 奥陶纪第二关：完整主状态机（骨质甲胄防御、0→10000 苔藓冰期、淘汰房角石）
    // ========================================================================
    _resolveOrdFailureReason(fallbackReason) {
      if (this.runState && this.runState.ordEarlyCompeted && this.level?.copy?.deathReasons?.earlyCompeteWarlord) {
        this.ledger.ordovician_early_compete_death = true;
        saveLedger(this.ledger);
        return this.level.copy.deathReasons.earlyCompeteWarlord;
      }
      return fallbackReason;
    },

    async _runOrdovicianRound(roundNum, retryMode = false) {
      if (!this.active || !this.isOrdovician()) return;
      const me = this.game.players[this.level.playerPid];
      const cam = this.game.players[1];  // 房角石
      const eur = this.game.players[2];  // 五桨翼鲎
      const ort = this.game.players[3];  // 正形贝
      const cri = this.game.players[4];  // 海百合
      const moss = this.game.players[8]; // 原始苔藓

      if (!retryMode) {
        this.game.roundNum = roundNum;
        this.game.myPrompt = null;
        for (const p of this.game.players) p.fedThisRound = false;
        this._addLog(`=== 第 ${roundNum} 回合开始 ===`, "round");

        // 结算玩家延迟繁殖回血
        if (this.runState.playerReproPendingRound === roundNum && me.alive) {
          me.hp = clampHp(me.hp + 2);
          this.runState.playerReproPendingRound = -1;
          this._addLog(`你(萨卡班甲鱼) 繁殖生效，血量 +2 → ${fmtHp(me.hp)}`, "heal");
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
        this._healFacultativePair();
        this._pushState(false);
      }

      // 第 4 回合：礁盘突袭四选一 + 点亮【骨质甲胄】
      if (roundNum === 4) {
        if (!retryMode) {
          this.r4CheckpointGame = JSON.parse(JSON.stringify(this.game));
          this.r4CheckpointRunState = copyRunState(this.runState);
        }
        const survivedR4 = await this._runOrdovicianRound4Raid();
        if (!survivedR4 || !this.active) return;
      }

      // 第 8 回合：0 血原始苔藓暴涨 10000 血 + 晚奥陶世大冰期 + 藻类减产至 +0.5 + 房角石重创 -3
      if (roundNum === 8 && !this.runState.iceAgeActive) {
        const okIce = await this._runOrdovicianRound8IceAge();
        if (!okIce || !this.active) return;
      }

      // 顺位 1：寄生虫（钻孔海稚虫 pid:0）
      await this._runParasiteTurn();
      if (!this.active) return;

      // 顺位 2：食肉动物（房角石 pid:1、五桨翼鲎 pid:2）
      if (me.alive) {
        const resolved = await this._runOrdovicianCarnivoresTurn(roundNum);
        if (!resolved || !this.active) return;
      }
      if (!me.alive) {
        this._showFailureScreen(this._resolveOrdFailureReason(this.level.copy.deathReasons.freePlay), false);
        return;
      }
      if (this.runState.iceAgeActive && !cam.alive) {
        await this._handleCamerocerasExtinction();
        return;
      }

      // 顺位 3：食草邻居（正形贝 pid:3、海百合 pid:4）
      const aliveAfterHerbs = await this._runOrdovicianHerbNeighborsTurn(roundNum);
      if (!aliveAfterHerbs || !this.active) return;

      // 顺位 3（末位）：玩家萨卡班甲鱼
      await this._runOrdovicianPlayerTurn(roundNum);
      if (!this.active || !me.alive) return;

      // 回合末饥饿结算（所有食肉/食草连续 2 回合未成功捕食 -1 血）
      const aliveAfterStarve = await this._resolveStarvation(roundNum);
      if (!aliveAfterStarve || !this.active) return;

      // 检查房角石是否因饥饿灭绝！
      if (this.runState.iceAgeActive && !cam.alive) {
        await this._handleCamerocerasExtinction();
        return;
      }

      // 钻孔海稚虫仅寄生有壳无脊椎动物（正形贝/海百合），不会因高血量转换寄生萨卡班甲鱼

      // 第 3 回合末食物链提示
      if (roundNum === 3) {
        this._setHint(this.level.copy.r3FoodWebTip);
      }

      // 第 7 回合末：提前预警冰期降温与藻类减产（+0.5 血）
      if (roundNum === 7) {
        warmArt(ordArt.iceage);
        await this._sleep(1300);
        if (!this.active) return;
        await this._showNarrativeModal(this.level.copy.r7CoolingWarning);
        if (!this.active) return;
      }

      // 最后一回合结束仍未淘汰房角石 → 专属失败
      if (roundNum >= this.level.maxRounds) {
        await this._sleep(1100);
        if (!this.active) return;
        if (!cam.alive) {
          await this._handleCamerocerasExtinction();
        } else {
          this.ledger.ordovician_cameroceras_survived_fail = true;
          saveLedger(this.ledger);
          this._showFailureScreen(this.level.copy.deathReasons.camerocerasSurvived, false);
        }
        return;
      }

      await this._sleep(1100);
      this._runOrdovicianRound(roundNum + 1);
    },

    // ---------- 房角石血量归零灭绝演出 + 史实告知 + 胜利 ----------
    async _handleCamerocerasExtinction() {
      if (this.runState.ordCamerocerasExtinctShown) return;
      this.runState.ordCamerocerasExtinctShown = true;
      const cam = this.game.players[1];
      cam.hp = 0;
      cam.alive = false;
      cam.deathRound = this.game.roundNum;
      this._addLog("🏆 巨型房角石在冰海饥荒中彻底灭绝！", "heal");
      this._pushState(false);
      await this._sleep(1200);
      if (!this.active) return;
      await this._showNarrativeModal(this.level.copy.camerocerasExtinct);
      if (!this.active) return;
      await this._triggerOrdovicianVictory();
    },

    // ---------- 奥陶纪被动防御响应与结算（与原版规则一致：被食肉动物捕食时弹出；底层静默应用骨质甲胄概率） ----------
    async _resolveOrdovicianAttackOnPlayer(carn, baseDmg = 1, isR2MandatoryCheck = false) {
      const me = this.game.players[this.level.playerPid];
      this._breakFacultative(carn, me);

      // 进化特征 侧线：在捕食者发起捕食后、弹出防御前，按隐藏概率提前感知水流震动直接无伤逃脱（不向玩家披露概率；R2 强制防御检验跳过）
      if (!isR2MandatoryCheck && !this.runState.ordMissedR2Defense && Math.random() < ORD_LATERAL_LINE_CHANCE) {
        if (!this.runState.lateralLineTriggeredOnce) {
          this.runState.lateralLineTriggeredOnce = true;
          await this._playLateralLineFx(carn.name);
          if (!this.active) return false;
        }
        this._addLog(`🌊 【侧线】提前感知到 ${carn.name} 掀起的暗流震动！你在交锋前抢先逃脱，未受伤害，${carn.name} 捕食落空！`, "heal");
        this._emitAction(me.pid, me.pid, "buff", "shield", "🌊 侧线预警 无伤脱身！", null, null, "defend");
        this._pushState(false);
        await this._sleep(1250);
        return true;
      }

      // 与原版一致：遭到食肉动物捕食时弹出被动防御响应弹窗（不向玩家透露底层概率调整）
      let reaction = "none";
      if (!this.runState.ordMissedR2Defense) {
        reaction = await this._waitPrompt({
          pid: me.pid,
          kind: "modal",
          icon: "⚔️",
          title: `萨卡班甲鱼 遭到 ${carn.name}(${carn.species}) 捕食！`,
          desc: `当前血量：${fmtHp(me.hp)}（基础伤害 ${fmtHp(baseDmg)}）\n请选择你的被动响应：`,
          options: [
            { label: "🛡️ 防御 (25%免伤/50%-1/25%-2)", value: "defend", primary: true },
            ...(!isR2MandatoryCheck ? [{ label: "💥 绝地反击 (自身-2,对方血量不变)", value: "counter", danger: true }] : []),
            { label: "不操作 (承受基础伤害)", value: "none" }
          ]
        });
        if (!this.active) return false;
      }

      // 第 2 回合若玩家放弃防御 → 重创 -3.5 血（不给重选）并标记后续嘲讽致死
      if (isR2MandatoryCheck && reaction !== "defend") {
        this.runState.ordMissedR2Defense = true;
        me.hp = clampHp(me.hp - 3.5);
        carn.hp = clampHp(carn.hp + 2);
        this._markFed(carn);
        this._addLog(`⚠ 你放弃了被动防御！${carn.name} 迎面重创 你(萨卡班甲鱼)（−3.5 → ${fmtHp(me.hp)}）！`, "dmg");
        this._emitAction(carn.pid, me.pid, "attack", "sword", "未防御重创 -3.5！", "stealth_ambush");
        this._shakeBoard();
        this._pushState(false);
        await this._sleep(1300);
        if (me.hp <= 0) {
          me.alive = false;
          me.deathRound = this.game.roundNum;
          this._loseFacultativePartner(me);
          this.ledger.ordovician_no_armor_mock = true;
          saveLedger(this.ledger);
          this._showFailureScreen(this.level.copy.deathReasons.noArmorMock, false);
          return false;
        }
        await this._showNarrativeModal(this.level.copy.r2NoDefenseHit);
        return this.active;
      }

      if (isR2MandatoryCheck && reaction === "defend") {
        this.runState.ordR2Defended = true;
      }

      // 规则 5.18 绝地反击：自身 -2 血，捕食者血量不变（捕食失败计入饥饿）
      if (reaction === "counter") {
        me.hp = clampHp(me.hp - 2);
        if (carn.pid === 1 && this.runState.iceAgeActive && !this.game.players[3].alive && !this.game.players[4].alive) {
          this.runState.ordCamerocerasRecoverThrough = this.game.roundNum + 2;
        }
        this._addLog(`💥 你(萨卡班甲鱼) 发动绝地反击对抗 ${carn.name}！你 -2 → ${fmtHp(me.hp)}，${carn.name} 未能回血！`, "dmg");
        this._emitAction(me.pid, carn.pid, "attack", "sword", "💥 绝地反击！", "desperate_counter");
        this._pushState(false);
        await this._sleep(1250);
        if (me.hp <= 0) {
          me.alive = false;
          me.deathRound = this.game.roundNum;
          this._loseFacultativePartner(me);
          this._pushState(false);
          this._showFailureScreen(this._resolveOrdFailureReason(this.level.copy.deathReasons.freePlay), false);
          return false;
        }
        return true;
      }

      let dmg = baseDmg;
      let blockedZero = false;
      const didDefend = reaction === "defend";

      if (didDefend) {
        // 静默使用骨质甲胄优化概率：25% 免伤 / 65% -1 血 / 10% -2 血
        const roll = Math.random();
        if (roll < 0.25) {
          dmg = 0;
          blockedZero = true;
        } else if (roll < 0.90) {
          dmg = 1;
        } else {
          dmg = 2;
        }
      }

      if (blockedZero) {
        this._addLog(`🛡️ 萨卡班甲鱼 防御大成功！免受伤害且 ${carn.name} 捕食失败。`, "heal");
        this._emitAction(me.pid, me.pid, "buff", "shield", "🛡️ 防御大成功！", null, null, "defend");
        this._pushState(false);
        await this._sleep(1250);
        return true;
      }

      me.hp = clampHp(me.hp - dmg);
      const carnHeal = 1;
      carn.hp = clampHp(carn.hp + carnHeal);
      this._markFed(carn);
      const defLog = didDefend ? (dmg === 1 ? "（防御生效，承受 1 点伤害）" : "（防御失误，承受 2 点伤害）") : "";
      this._addLog(`${carn.name} 捕食 你(萨卡班甲鱼)，血量 -${fmtHp(dmg)} → ${fmtHp(me.hp)}${defLog}`, "dmg");
      this._emitPredation(carn.pid, me.pid, `捕食 -${fmtHp(dmg)}`);
      this._pushState(false);
      await this._sleep(1300);

      if (me.hp <= 0) {
        me.alive = false;
        me.deathRound = this.game.roundNum;
        this._loseFacultativePartner(me);
        this._pushState(false);
        await this._sleep(950);
        const failReason = this.runState.ordMissedR2Defense
          ? this.level.copy.deathReasons.noArmorMock
          : this.level.copy.deathReasons.freePlay;
        if (this.runState.ordMissedR2Defense) {
          this.ledger.ordovician_no_armor_mock = true;
          saveLedger(this.ledger);
        }
        this._showFailureScreen(failReason, false);
        return false;
      }

      await this._offerApparentCompetition();
      return this.active;
    },

    // ---------- 奥陶纪食肉动物行动（房角石 & 五桨翼鲎） ----------
    async _runOrdovicianCarnivoresTurn(roundNum) {
      const cam = this.game.players[1];
      const eur = this.game.players[2];
      const ort = this.game.players[3];
      const cri = this.game.players[4];
      const me = this.game.players[this.level.playerPid];

      // R1：房角石悬停盘旋锁定（未直接袭击玩家），五桨翼鲎捕食海百合
      if (roundNum === 1) {
        this.game.activePid = 1;
        this.game.waitingForName = cam.name;
        this._pushState(false);
        await this._sleep(AI_CARNIVORE_MS);
        ort.hp = clampHp(ort.hp - 1);
        cam.hp = clampHp(cam.hp + 1);
        this._markFed(cam);
        this._addLog(`房角石 调整气室俯冲捕食 正形贝（正形贝 -1 → ${fmtHp(ort.hp)}），同时阴影已向你逼近。`, "dmg");
        this._emitPredation(1, 3, "捕食 -1");
        this._pushState(false);
        await this._sleep(AI_CARNIVORE_MS);

        this.game.activePid = 2;
        this.game.waitingForName = eur.name;
        this._pushState(false);
        await this._sleep(AI_CARNIVORE_MS);
        cri.hp = clampHp(cri.hp - 1);
        eur.hp = clampHp(eur.hp + 1);
        this._markFed(eur);
        this._addLog(`五桨翼鲎 巡猎捕食 海百合（海百合 -1 → ${fmtHp(cri.hp)}）`, "dmg");
        this._emitPredation(2, 4, "捕食 -1");
        this._pushState(false);
        await this._sleep(AI_CARNIVORE_MS);
        return true;
      }

      // R2：房角石迎面扑向玩家，弹出原版被动防御检验！若玩家放弃防御则重创 -3.5 血（不给重选）并被迅速淘汰嘲讽
      if (roundNum === 2) {
        this.game.activePid = 1;
        this.game.waitingForName = cam.name;
        this._pushState(false);
        await this._sleep(1450);
        const okCam = await this._resolveOrdovicianAttackOnPlayer(cam, 1, true);
        if (!okCam || !this.active) return false;

        this.game.activePid = 2;
        this.game.waitingForName = eur.name;
        this._pushState(false);
        await this._sleep(AI_CARNIVORE_MS);
        if ((this.runState.ordMissedR2Defense || this.runState.ordEarlyCompeted) && me.alive) {
          const okEur = await this._resolveOrdovicianAttackOnPlayer(eur, 2, false);
          if (!okEur) return false;
        } else if (cri.alive) {
          cri.hp = clampHp(cri.hp - 1);
          eur.hp = clampHp(eur.hp + 1);
          this._markFed(eur);
          this._addLog(`五桨翼鲎 捕食 海百合（海百合 -1 → ${fmtHp(cri.hp)}）`, "dmg");
          this._emitPredation(2, 4, "捕食 -1");
          this._checkNpcWithdraw(cri);
          this._pushState(false);
          await this._sleep(AI_CARNIVORE_MS);
        }
        return true;
      }

      // 第 3 回合起：动态生态博弈
      for (const carn of [cam, eur]) {
        if (!carn.alive || !me.alive) continue;
        this.game.activePid = carn.pid;
        this.game.waitingForName = carn.name;
        this._pushState(false);
        await this._sleep(AI_CARNIVORE_MS);

        // 若玩家第 2 回合放弃防御，掠食者持续集火收割并触发嘲讽失败
        if (this.runState.ordMissedR2Defense) {
          const ok = await this._resolveOrdovicianAttackOnPlayer(carn, 2, false);
          if (!ok) return false;
          continue;
        }

        if (carn.pid === 1 && this.runState.ordCamerocerasRecoverThrough >= roundNum) {
          this._addLog("❄ 房角石被绝地反击逼退，在冰海中休整，错过本轮捕食。", "info");
          this._pushState(false);
          await this._sleep(AI_CARNIVORE_MS);
          continue;
        }

        const otherHerbs = [ort, cri].filter(h => h.alive);
        // 危机后，捕食者会追击因种间竞争暴露的邻居。
        const exposedHerbs = !this.runState.iceAgeActive && !this.runState.ordEarlyCompeted
          ? otherHerbs.filter(h => h.competedWith.includes(me.pid))
          : [];
        // 第 7 回合海水骤冷，若食草邻居已清空且玩家未提前内卷，五桨翼鲎感知寒潮准备撤离，不再与房角石双打围攻玩家
        if (carn.pid === 2 && roundNum === 7 && otherHerbs.length === 0 && !this.runState.ordEarlyCompeted) {
          this._addLog("❄ 海水骤然变冷，五桨翼鲎察觉寒潮逼近，停止围攻并准备撤离浅海。", "info");
          this._pushState(false);
          await this._sleep(AI_CARNIVORE_MS);
          continue;
        }
        // 食物充足时可以休整；有暴露的猎物或断粮时则继续围猎。
        if (carn.pid === 2 && otherHerbs.length > 0 && !exposedHerbs.length && (carn.hp <= 2.5 || (roundNum >= 5 && roundNum <= 7 && Math.random() < 0.30)) && (carn.roundsSinceFed || 0) < 1) {
          this.runState.carnReproPending[carn.pid] = roundNum + 1;
          this._addLog(`${carn.name} 暂停巡猎，选择繁殖休整。`, "heal");
          this._emitAction(carn.pid, carn.pid, "heal", "cross", "繁殖", "reproduce");
          this._pushState(false);
          await this._sleep(AI_CARNIVORE_MS);
          continue;
        }

        const healthyHerbs = otherHerbs.filter(h => h.hp > 2.0);
        let target = me;

        if (exposedHerbs.length) {
          target = exposedHerbs.reduce((weakest, herb) => herb.hp < weakest.hp ? herb : weakest);
        } else if (carn.pid === 1) {
          if (this.runState.iceAgeActive && healthyHerbs.length > 0) {
            // 冰期优先捕食体力足够的邻居，避免仅靠冰期自然清空食物链。
            target = healthyHerbs.reduce((strongest, herb) => herb.hp > strongest.hp ? herb : strongest);
          } else if (!this.runState.iceAgeActive && !this.runState.ordEarlyCompeted && healthyHerbs.length > 0 && Math.random() < 0.75) {
            target = healthyHerbs[Math.floor(Math.random() * healthyHerbs.length)];
          }
        } else if (!this.runState.ordEarlyCompeted) {
          const pHitMe = me.hp >= 4.0 ? 0.36 : (me.hp >= 2.5 ? 0.22 : 0.10);
          if (healthyHerbs.length > 0 && Math.random() > pHitMe) {
            target = healthyHerbs[Math.floor(Math.random() * healthyHerbs.length)];
          } else if (otherHerbs.length > 0 && me.hp <= 2.0 && Math.random() < 0.80) {
            target = otherHerbs[Math.floor(Math.random() * otherHerbs.length)];
          }
        }

        if (target.isSelf) {
          const ok = await this._resolveOrdovicianAttackOnPlayer(carn, 1, false);
          if (!ok) return false;
        } else {
          // 所有食草动物（正形贝/海百合）同样可以发动绝地反击（自身 -2 血，捕食者未进食不回血）
          if (target.hp >= 3.5 && Math.random() < 0.20) {
            target.hp = clampHp(target.hp - 2);
            this._addLog(`💥 ${target.name} 发动绝地反击对抗 ${carn.name}！（${target.name} -2 → ${fmtHp(target.hp)}，${carn.name} 捕食失败未回血）`, "dmg");
            this._emitAction(target.pid, carn.pid, "attack", "sword", "💥 绝地反击！", "desperate_counter");
            this._checkNpcWithdraw(target);
          } else {
            const preyGain = 1;
            target.hp = clampHp(target.hp - 1);
            carn.hp = clampHp(carn.hp + preyGain);
            this._markFed(carn);
            this._addLog(`${carn.name} 捕食 ${target.name}（${target.name} -1 → ${fmtHp(target.hp)}，${carn.name} +${fmtHp(preyGain)} → ${fmtHp(carn.hp)}）`, "dmg");
            this._emitPredation(carn.pid, target.pid, "捕食 -1");
            this._checkNpcWithdraw(target);
          }
          this._pushState(false);
          await this._sleep(AI_CARNIVORE_MS);
        }
      }
      return true;
    },

    // ---------- 奥陶纪食草邻居行动（正形贝 & 海百合；R1-R2 啃光原始苔藓；R8起吃藻仅 +0.5） ----------
    async _runOrdovicianHerbNeighborsTurn(roundNum) {
      const ort = this.game.players[3];
      const cri = this.game.players[4];
      const moss = this.game.players[8];
      const algaeHeal = this.runState.iceAgeActive ? 0.5 : 1.0;

      for (const herb of [ort, cri]) {
        if (!herb.alive) continue;
        this.game.activePid = herb.pid;
        this.game.waitingForName = herb.name;
        this._pushState(false);
        await this._sleep(AI_HERBIVORE_MS);

        // R1–R2 优先啃食原始苔藓直至其变为 0 血假死态
        if (roundNum <= 2 && !this.runState.mossDormant && moss.hp > 0) {
          moss.hp = clampHp(moss.hp - 1);
          herb.hp = clampHp(herb.hp + 1);
          this._markFed(herb);
          this._addLog(`${herb.name} 啃食 原始苔藓（${herb.name} +1 → ${fmtHp(herb.hp)}，原始苔藓 → ${fmtHp(moss.hp)}）`, "heal");
          this._emitPredation(herb.pid, 8, "摄食 +1", "heal");
          if (moss.hp <= 0) {
            this.runState.mossDormant = true;
            this._addLog(this.level.copy.mossZeroNote, "info");
          }
        } else {
          const algaePid = herb.pid === 3 ? 6 : 7;
          const algaeName = this.game.players[algaePid].name;
          herb.hp = clampHp(herb.hp + algaeHeal);
          this._markFed(herb);
          this._addLog(`${herb.name} 滤食 ${algaeName}（血量 +${fmtHp(algaeHeal)} → ${fmtHp(herb.hp)}）`, "heal");
          this._emitPredation(herb.pid, algaePid, `摄食 +${fmtHp(algaeHeal)}`, "heal");
        }
        this._pushState(false);
        await this._sleep(AI_HERBIVORE_MS);
      }
      return true;
    },

    // ---------- 奥陶纪第 4 回合：礁盘危机四选一（B 呆着不动让它咬一口 → 点亮【骨质甲胄】） ----------
    async _runOrdovicianRound4Raid() {
      const ort = this.game.players[3];
      const cri = this.game.players[4];
      const me = this.game.players[this.level.playerPid];

      this._shakeBoard();
      safeSound("event");
      this.game.currentEvent = "浅海礁盘危机";
      this.game.currentEventDesc = "房角石与五桨翼鲎合围礁盘；如何应对近在咫尺的撕咬？";
      this._emitBanner("event", "突发危机 礁盘合围", "房角石自上方张口压下", "五桨翼鲎封死了侧翼退路");
      this._pushState(false);
      await this._sleep(1750);

      const choiceKey = await this._showOrdovicianFourChoice();
      if (!this.active) return false;

      const choiceObj = this.level.copy.r4Choices.find(c => c.key === choiceKey);
      if (!choiceObj || choiceObj.outcome === "death") {
        me.hp = 0;
        me.alive = false;
        me.deathRound = 4;
        this._loseFacultativePartner(me);
        this._shakeBoard();
        safeSound("extinct");
        this._pushState(false);
        if (!this.ledger.ordovician_raid_deaths.includes(choiceKey)) {
          this.ledger.ordovician_raid_deaths.push(choiceKey);
          saveLedger(this.ledger);
        }
        this._showFailureScreen({
          kicker: `演化支系中断 礁盘危机（选项 ${choiceKey}）`,
          title: choiceObj.deathTitle,
          body: choiceObj.deathBody,
          scienceTitle: choiceObj.scienceTitle,
          scienceBody: choiceObj.scienceBody
        }, true);
        return false;
      }

      // 选了 B（呆着不动让它咬一口）→ 点亮【骨质甲胄】等待玩家点击！
      this.awaitingNotochordClick = true;
      this._updateCampaignBar();
      this._decorateBoard();
      safeSound("heal");
      await this._waitForOrdovicianArmorClick();
      if (!this.active) return false;

      this.awaitingNotochordClick = false;
      document.getElementById("sc-notochord-cta")?.classList.add("hidden");
      await this._playArmorBlockFx();
      if (!this.active) return false;

      // 结算：玩家被房角石咬一口承受 -1 血；房角石硌牙松口，转头和五桨翼鲎重创正形贝与海百合（各 -2 血）
      me.hp = clampHp(me.hp - 1);
      for (const neighbor of [ort, cri]) {
        if (!neighbor.alive) continue;
        neighbor.hp = clampHp(neighbor.hp - 2.0);
        this._checkNpcWithdraw(neighbor);
      }
      this._addLog(`🛡 你点亮【骨质甲胄】硬扛房角石的啃咬（你 −1 → ${fmtHp(me.hp)}）！房角石硌得慌松口转向，正形贝与海百合双双受创（各 −2 血）！`, "heal");
      if (me.hp <= 0) {
        me.alive = false;
        me.deathRound = 4;
        this._loseFacultativePartner(me);
        this._pushState(false);
        this._showFailureScreen(this._resolveOrdFailureReason(this.level.copy.deathReasons.freePlay), true);
        return false;
      }
      this._emitAction(me.pid, me.pid, "buff", "shield", "骨甲硬抗成功！", null, null, "shell_block");
      this._pushState(false);

      await this._showNarrativeModal(this.level.copy.r4AfterBlock);
      return this.active;
    },

    _showOrdovicianFourChoice() {
      return new Promise(resolve => {
        const intro = this.level.copy.r4RaidIntro;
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
            ${buildSceneHtml("ord_raid")}
            <div class="sc-cinema-body">
              <div class="text-[11px] font-bold tracking-[0.14em] uppercase text-amber-300">${escapeHtml(intro.kicker)}</div>
              <h2 class="text-lg sm:text-xl font-bold text-[#fff3d6] font-serif-title mt-1">${escapeHtml(intro.title)}</h2>
              <p class="mt-1.5 text-xs sm:text-sm text-[#e6dec9] leading-relaxed whitespace-pre-line">${escapeHtml(intro.body)}</p>
              <ul class="sc-turbidity-encounters" aria-label="危机现场">${encounters}</ul>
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

    _waitForOrdovicianArmorClick() {
      return new Promise(resolve => {
        this._notochordClickResolve = resolve;
        const info = this.level.copy.r4AwakenPrompt;
        const cta = document.getElementById("sc-notochord-cta");
        if (cta) {
          cta.innerHTML = `
            <div class="sc-notochord-plate" aria-hidden="true">
              <div class="text-xs font-serif-title text-[#ecd29a] py-1">Sacabambaspis Dermal Head Shield</div>
              <span class="sc-notochord-plate-caption">骨质头盾 抗压就绪</span>
            </div>
            <div class="text-[11px] font-bold tracking-[0.16em] uppercase text-[#d8b878]">${escapeHtml(info.kicker)}</div>
            <div class="text-base font-bold text-[#f7ebd0] font-serif-title mt-1">${escapeHtml(info.title)}</div>
            <p class="text-xs text-[#d6dfd9] mt-1.5 leading-relaxed whitespace-pre-line">${escapeHtml(info.body)}</p>
            <div class="mt-3 flex justify-center">
              <button type="button" id="sc-cta-notochord-btn" class="sc-trait-chip sc-trait-urgent sc-cta-specimen-btn px-5 py-2 text-xs sm:text-sm">
                ${ARMOR_ICON}<span>${escapeHtml(info.btnLabel)}</span>
              </button>
            </div>
          `;
          cta.classList.remove("hidden");
          document.getElementById("sc-cta-notochord-btn").onclick = () => this._onTraitIconClicked();
        }
      });
    },

    // ---------- 奥陶纪第 8 回合：0 血原始苔藓暴涨 10000 血 + 晚奥陶世大冰期 ----------
    async _runOrdovicianRound8IceAge() {
      const cam = this.game.players[1];
      const eur = this.game.players[2];
      const ort = this.game.players[3];
      const cri = this.game.players[4];
      const me = this.game.players[this.level.playerPid];
      const moss = this.game.players[8];

      this.runState.iceAgeActive = true;
      this.runState.mossLanded = true;
      moss.hp = 10000;
      moss.alive = true;
      document.body.classList.add("sc-iceage-active");
      await this._playIceAgeFx();
      if (!this.active) return false;

      this.game.currentEvent = "晚奥陶世大冰期";
      this.game.currentEventDesc = "原始苔藓暴涨至 10000；全员食草 −2 血；房角石 −4 血（享竞争释放 +1）；藻类减产至 +0.5 血";
      this._emitBanner("event", "大反转 晚奥陶世大冰期", "原始苔藓血量 0 ➔ 10000（占领陆地）", "全员食草 −2 房角石 −4（竞争释放 +1）  藻类 +0.5");

      // 严格遵循规则 5.6：群体地质灾害先统一扣血、统计死亡，再统一结算竞争释放
      const ortWasAlive = ort && ort.alive;
      const criWasAlive = cri && cri.alive;
      const eurWasAlive = eur && eur.alive;

      if (me.alive) me.hp = clampHp(me.hp - 2.0);
      if (ortWasAlive) ort.hp = clampHp(ort.hp - 2.0);
      if (criWasAlive) cri.hp = clampHp(cri.hp - 2.0);
      if (cam.alive) cam.hp = clampHp(cam.hp - 4.0);
      if (eurWasAlive) {
        eur.hp = 0;
        eur.alive = false;
        eur.deathRound = 8;
        this._addLog("❄ 五桨翼鲎 受冰期海退影响退入深水避寒，退出本场海域。", "info");
      }

      this._addLog("🌱 惊天反转！原始苔藓早已悄悄登陆并占领大陆，血量暴涨至 10000！", "heal");
      this._addLog(`❄ 晚奥陶世大冰期降临！寒潮冲击全体食草动物（你 −2 → ${fmtHp(me.hp)}），房角石遭到一次性重创（−4 → ${fmtHp(cam.hp)}），藻类减产至 +0.5 血！`, "dmg");

      if (me.hp <= 0) {
        me.alive = false;
        me.deathRound = 8;
        this._loseFacultativePartner(me);
        this._pushState(false);
        await this._sleep(1100);
        if (!this.active) return false;
        this._showFailureScreen(this._resolveOrdFailureReason(this.level.copy.deathReasons.freePlay), false);
        return false;
      }

      // 统一结算群体灾变后的竞争释放
      for (const herb of [ort, cri]) {
        const wasAlive = herb === ort ? ortWasAlive : criWasAlive;
        if (wasAlive && herb.hp <= 0) {
          this._markNpcWithdraw(herb, "在晚奥陶世大冰期严寒冲击中退出浅海", false);
        }
      }
      if (eurWasAlive && cam.alive && cam.hp > 0) {
        cam.hp = clampHp(cam.hp + 1.0);
        this._addLog(`⚡ 五桨翼鲎撤离触发竞争释放，房角石独享浅海猎场（+1 → ${fmtHp(cam.hp)}）！`, "dmg");
        this._emitAction(cam.pid, cam.pid, "heal", "cross", "竞争释放 +1", "release");
      }

      if (me.hp <= 0) {
        me.alive = false;
        me.deathRound = 8;
        this._pushState(false);
        await this._sleep(1100);
        if (!this.active) return false;
        this._showFailureScreen(this._resolveOrdFailureReason(this.level.copy.deathReasons.freePlay), false);
        return false;
      }

      this._pushState(false);
      await this._sleep(1500);
      if (!this.active) return false;

      await this._showNarrativeModal(this.level.copy.r8IceAgeTwist);
      if (!this.active) return false;

      if (cam.hp <= 0) {
        await this._handleCamerocerasExtinction();
        return false;
      }
      return true;
    },

    // ---------- 奥陶纪玩家回合（开放防御受骨质甲胄强化 + 藻类冰期减产 + 原始苔藓不可选） ----------
    async _runOrdovicianPlayerTurn(roundNum) {
      const me = this.game.players[this.level.playerPid];
      if (!me.alive) return;

      this.game.activePid = me.pid;
      this.game.waitingForName = null;
      this.runState.playerActionsLeft = 3;
      this.runState.playerActedTypes = new Set();
      this.runState.ordDefending = false;

      if (roundNum === 1) {
        this._setHint(this.level.copy.r1Hint);
      } else if (roundNum === 2) {
        this._setHint(this.level.copy.r2Hint);
      } else if (this.runState.iceAgeActive) {
        this._setHint(`第 ${roundNum}/${this.level.maxRounds} 回合（大冰期）：善用【侧线】、防御与绝地反击耗死房角石！`);
      } else {
        this._setHint(`第 ${roundNum}/${this.level.maxRounds} 回合：目标「${this.level.goalShort}」`);
      }

      const canRepro = roundNum >= this.runState.playerReproCooldownUntil;
      if (canRepro) {
        const openVal = await this._waitPrompt({
          pid: me.pid,
          kind: "opening",
          title: `第 ${roundNum} 回合 萨卡班甲鱼（开局抉择）`,
          options: [
            { value: "reproduce", label: "繁殖 (+2血/下回合)", color: "emerald", tip: "放弃本回合其他主动操作，下回合最开始时血量 +2（冷却 2 回合）。" },
            { value: "skip", label: "进入主动操作", color: "default", tip: "进入本回合主动操作（捕食藻类、种间竞争、兼性互利共生）。" }
          ]
        });
        if (!this.active) return;

        if (openVal === "reproduce") {
          this.runState.playerReproPendingRound = roundNum + 1;
          this.runState.playerReproCooldownUntil = roundNum + 2;
          this._addLog(`你(萨卡班甲鱼) 选择了繁殖，下回合开始时血量 +2。`, "heal");
          this._emitAction(me.pid, me.pid, "heal", "cross", "繁殖 (下回合+2)", "reproduce");
          this.game.myPrompt = null;
          this._pushState(false);
          await this._sleep(1000);
          return;
        }
      }

      const algaeHeal = this.runState.iceAgeActive ? 0.5 : 1.0;

      while (this.active && me.alive && this.runState.playerActionsLeft > 0) {
        const plantIds = [6, 7];
        if (!this.runState.mossDormant && !this.runState.mossLanded && this.game.players[8].hp > 0) {
          plantIds.push(8);
        }
        const herbNeighbors = [3, 4].filter(id => this.game.players[id].alive);
        const symTargets = me.facultativePartnerId == null && me.obligatePartnerId == null
          ? this.game.players.filter(t => t.alive && t !== me && (global.GameIds ? !global.GameIds.isParasite(t) : t.role !== "寄生虫")
            && !(t.pid === 8 && (this.runState.mossDormant || this.runState.mossLanded))).map(t => t.pid)
          : [];

        const options = [
          {
            type: "animal_prey",
            label: this.runState.iceAgeActive ? "捕食藻类 (+0.5)" : "捕食植物 (+1)",
            tip: this.runState.iceAgeActive
              ? "受大冰期影响藻类减产，捕食浮游微藻或绿藻仅回复 +0.5 血（可重置饥饿计数）。"
              : "摄食浮游微藻、绿藻（或尚未退离海域的原始苔藓），自身血量 +1。",
            color: "emerald",
            needsTarget: true,
            validTargets: plantIds,
            enabled: !this.runState.playerActedTypes.has("animal_prey")
          },
          {
            type: "compete",
            label: "种间竞争",
            tip: "与正形贝或海百合掷骰比大小（平局各 -1；大者 -0.5，小者 -1.5）。淘汰竞争对手可切断房角石的食物来源！",
            color: "danger",
            needsTarget: true,
            validTargets: herbNeighbors,
            enabled: herbNeighbors.length > 0 && !this.runState.playerActedTypes.has("compete")
          },
          {
            type: "symbiosis_facultative",
            label: "兼性互利共生",
            tip: "向其他物种提议兼性互利共生（需对方同意）。",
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
          title: `第 ${roundNum} 回合 你的回合（萨卡班甲鱼）`,
          actionsLeft: this.runState.playerActionsLeft,
          options
        });
        if (!this.active) return;

        const actType = res && typeof res === "object" ? (res.actionType || res.type) : res;
        const targetId = res && typeof res === "object" && res.targetId != null ? Number(res.targetId) : null;

        if (actType === "end_turn") break;

        if (actType === "defend") {
          this.runState.ordDefending = true;
          if (roundNum === 2) this.runState.ordR2Defended = true;
          this.runState.playerActedTypes.add("defend");
          this.runState.playerActionsLeft -= 1;
          this._addLog("🛡 你(萨卡班甲鱼) 开启了防御，收拢身躯以骨质甲胄戒备！", "heal");
          this._emitAction(me.pid, me.pid, "buff", "shield", "骨甲防御就绪", null, null, "shell_block");
          this._pushState(false);
          await this._sleep(500);
        } else if (actType === "animal_prey") {
          const target = this.game.players[targetId] || this.game.players[6];
          const gain = target.pid === 8 ? 1 : algaeHeal;
          me.hp = clampHp(me.hp + gain);
          this._markFed(me);
          this.runState.playerActedTypes.add("animal_prey");
          this.runState.playerActionsLeft -= 1;
          if (target.pid === 8) {
            target.hp = clampHp(target.hp - 1);
            this._addLog(`你(萨卡班甲鱼) 啃食 原始苔藓（血量 +1 → ${fmtHp(me.hp)}，原始苔藓 → ${fmtHp(target.hp)}）`, "heal");
            if (target.hp <= 0) {
              this.runState.mossDormant = true;
              this._addLog(this.level.copy.mossZeroNote, "info");
            }
          } else {
            this._addLog(`你(萨卡班甲鱼) 滤食 ${target.name}（血量 +${fmtHp(gain)} → ${fmtHp(me.hp)}）`, "heal");
          }
          this._emitPredation(me.pid, target.pid, `摄食 +${fmtHp(gain)}`, "heal");
          this._pushState(false);
          await this._sleep(450);
        } else if (actType === "compete") {
          const target = this.game.players[targetId];
          if (target && target.alive) {
            this.runState.playerActedTypes.add("compete");
            this.runState.playerActionsLeft -= 1;
            // 严格执行《游戏规则（最高解释）》5.4 种间竞争与 5.8 互攻解除共生
            this._breakFacultative(me, target);
            if (!me.competedWith.includes(target.pid)) me.competedWith.push(target.pid);
            if (!target.competedWith.includes(me.pid)) target.competedWith.push(me.pid);
            if (roundNum <= 3) {
              this.runState.ordEarlyCompeted = true;
            }
            const myRoll = Math.floor(Math.random() * 6) + 1;
            const oppRoll = Math.floor(Math.random() * 6) + 1;
            if (myRoll === oppRoll) {
              me.hp = clampHp(me.hp - 1);
              target.hp = clampHp(target.hp - 1);
              this._addLog(`🎲 种间竞争平局（${myRoll} vs ${oppRoll}）：你与 ${target.name} 各 -1 血（你 → ${fmtHp(me.hp)}，${target.name} → ${fmtHp(target.hp)}）`, "dmg");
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
            await this._sleep(1050);
            if (me.hp <= 0) {
              me.alive = false;
              me.deathRound = roundNum;
              this._loseFacultativePartner(me);
              this._pushState(false);
              this._showFailureScreen(this._resolveOrdFailureReason(this.level.copy.deathReasons.freePlay), false);
              return;
            }
          }
        } else if (actType === "symbiosis_facultative") {
          if (!symTargets.includes(targetId)) continue;
          this.runState.playerActionsLeft -= 1;
          const target = this.game.players[targetId];
          if (global.GameIds ? global.GameIds.isHerbivore(target) : target.role === "食草动物") {
            // 奥陶纪食草动物正常判定兼性互利共生（80% 概率同意）
            if (Math.random() < 0.80) {
              me.facultativePartnerId = target.pid;
              target.facultativePartnerId = me.pid;
              this._addLog(`🤝 ${target.name}同意了你的兼性互利共生邀请！每回合开始双方各 +0.5 血。提示：若后期需要淘汰它以切断房角石粮道，向它发起种间竞争即可先解除共生（免受其退场时的 −2 血连坐）。`, "heal");
              this._emitAction(me.pid, target.pid, "symbiosis", "bond", "兼性互利共生达成！", null, null, "symbiosis_facultative");
              if (typeof showToast === "function") showToast(`已与 ${target.name} 达成兼性互利共生！`);
            } else {
              const refusal = `${target.name}权衡了浅海资源后，拒绝了你的兼性互利共生邀请。`;
              if (typeof showToast === "function") showToast(refusal);
              this._addLog(refusal, "info");
            }
          } else if (global.GameIds ? global.GameIds.isCarnivore(target) : target.role === "食肉动物") {
            // 食肉动物直接拒绝，不触发寒武纪专属即死陷阱
            const refusal = `${target.name}冷冷扫了你一眼，拒绝了你的兼性互利共生邀请。`;
            if (typeof showToast === "function") showToast(refusal);
            this._addLog(refusal, "info");
          } else {
            // 植物拒绝
            const refusal = `${target.name}无法响应复杂的结盟信号，拒绝了你的兼性互利共生邀请。`;
            if (typeof showToast === "function") showToast(refusal);
            this._addLog(refusal, "info");
          }
          this._pushState(false);
          await this._sleep(800);
        }
      }

      this.game.myPrompt = null;
      this._pushState(false);
    },

    // ---------- 奥陶纪通关结算动画：解锁志留纪特征【初生颌】 ----------
    async _triggerOrdovicianVictory() {
      this.runState.ordJawUnlocked = true;
      this.ledger.ordovician_cleared = true;
      global.Platform?.unlockAchievement?.("ACH_ORDOVICIAN_CLEAR");
      for (const tr of ["bony_armor", "lateral_line", "primitive_jaw"]) {
        if (!this.ledger.unlocked_traits.includes(tr)) {
          this.ledger.unlocked_traits.push(tr);
        }
      }
      saveLedger(this.ledger);
      this._refreshLobbyChapters();
      this._addLog("🏆 奥陶纪通关！解锁下一时代（志留纪）特征【初生颌】！", "heal");
      this._pushState(false);
      safeSound("win");

      const v = this.level.copy.victory;
      const deathNote = this.ledger.ordovician_raid_deaths.includes("D")
        ? "哪怕你曾试图用清澈的眼神感化掠食者，"
        : (this.ledger.ordovician_no_armor_mock
          ? "尽管你曾一度忘了举起自己辛苦进化出的铠甲，"
          : (this.ledger.ordovician_cameroceras_survived_fail ? "尽管你曾一度放任房角石吃饱过冬，" : ""));

      const renderPage = (showJaw) => {
        this._showCinemaHtml(`
          <div class="sc-cinema-stage sc-cinema-settlement">
            ${buildSceneHtml(showJaw ? "ord_birth" : "ord_iceage")}
            <div class="sc-cinema-body">
              <div class="text-[11px] font-bold tracking-[0.14em] uppercase text-amber-300">${escapeHtml(v.kicker)}</div>
              <h2 class="text-lg sm:text-xl font-bold text-[#fffbeb] font-serif-title mt-1">${escapeHtml(v.title)}</h2>
              ${showJaw ? `
              <div class="flex justify-center my-2.5">
                <div class="sc-trait-unlock-card">
                  <span class="sc-trait-upgrade-from">${ARMOR_ICON}${escapeHtml(v.upgradeFrom)}</span>
                  <span class="text-amber-300 font-black">➔</span>
                  <span class="sc-trait-upgrade-from text-base font-black text-amber-200">${JAW_ICON}${escapeHtml(v.upgradeTo)}</span>
                </div>
              </div>
              <p class="text-xs sm:text-sm text-[#e6f1ee] leading-relaxed">${escapeHtml(v.upgradeNote)}</p>
              <div class="mt-2.5 p-2.5 rounded-xl bg-emerald-950/50 border border-emerald-400/35">
                <div class="text-xs font-bold text-emerald-300">🔬 ${escapeHtml(v.scienceTitle)}</div>
                <p class="text-xs text-[#d6ebe2] mt-1 leading-relaxed">${escapeHtml(v.scienceBody)}</p>
              </div>
              <div class="mt-2.5 p-2 rounded-lg bg-black/30 border border-amber-400/25 text-[11px] text-amber-100/90">
                📜 你的奥陶纪演化日志：历经 ${this.ledger.ordovician_attempts} 次自然选择试错，${deathNote}这条呆萌却倔强的萨卡班甲鱼终于熬走了房角石，带着【原始脊椎】、【骨质甲胄】与崭新的【初生颌】游向了志留纪的碧海。
              </div>
              <p class="mt-2.5 text-xs sm:text-sm text-[#f7e7c4] leading-relaxed">${escapeHtml(v.epilogue)}</p>
              ` : `
                <p class="mt-2.5 text-xs sm:text-sm text-[#e6f1ee] leading-relaxed">${escapeHtml(v.survivalLesson)}</p>
                <p class="mt-2.5 text-xs sm:text-sm text-[#f7e7c4] leading-relaxed">${escapeHtml(v.transition)}</p>
              `}
            </div>
            <div class="sc-cinema-footer flex items-center gap-2 flex-wrap">
              <span class="text-xs text-slate-400 mr-auto">第 ${showJaw ? 2 : 1} / 2 页</span>
              ${showJaw ? `
                <button type="button" id="sc-win-prev" class="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sky-100 text-xs font-semibold transition">上一页</button>
                <button type="button" id="sc-win-replay" class="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sky-100 text-xs font-semibold transition">重温奥陶纪</button>
                <button type="button" id="sc-win-exit" class="sc-lobby-btn-primary px-5 py-2 rounded-xl text-sm font-bold">保存特征并返回大厅</button>
              ` : `
                <button type="button" id="sc-win-next" class="sc-lobby-btn-primary px-5 py-2 rounded-xl text-sm font-bold">下一页</button>
              `}
            </div>
          </div>
        `);

        if (!showJaw) {
          document.getElementById("sc-win-next").onclick = () => {
            safeSound("heal");
            renderPage(true);
          };
          warmArt(ordArt.birth);
          return;
        }

        document.getElementById("sc-win-prev").onclick = () => {
          safeSound("click");
          renderPage(false);
        };
        document.getElementById("sc-win-replay").onclick = () => {
          safeSound("click");
          this._hideCinema();
          this.startOrdovician(false);
        };
        document.getElementById("sc-win-exit").onclick = () => {
          safeSound("click");
          this.exit();
        };
      };
      renderPage(false);
    },


    // ========================================================================
    // 志留纪第三关：非遮挡角色箭头引导框 + 场外种间竞争替补动画 + 完整状态机

  });

  Shared.registerChapter({
    id: "ordovician",
    dlcId: null,
    bgmTrack: "ordovician",
    bodyClasses: ["sc-campaign-ordovician"],
    transientBodyClasses: ["sc-iceage-active"],
    competitiveRelease: true,
    isExtinctBoss: (p) => p.pid === 1,
    level: ordovician,
    portraits: global.ORDOVICIAN_PORTRAITS || {},
    sceneArt: {
      ord_prologue: ordArt.prologue,
      ord_birth: ordArt.birth,
      ord_radiation: ordArt.radiation,
      ord_raid: ordArt.raid,
      ord_iceage: ordArt.iceage,
      ord_fossil: ordArt.fossil
    },
    specimenScenes: ["ord_birth", "ord_fossil"],
    customSceneRenderers: {
      cameroceras_sub: () => `<div class="sc-cinema-canvas-wrap sc-scene-notochord_unlock" aria-hidden="true">${buildCamerocerasSubHtml()}</div>`
    },
    initialGameConfig: {
      currentEraBuffs: [],
      currentEvent: "奥陶纪生物大辐射",
      currentEventDesc: "浅海礁盘空前繁荣；房角石与五桨翼鲎主宰海洋，原始苔藓悄悄登陆"
    },
    createRunState: () => ({
      ordDefending: false,
      ordR2Defended: false,
      ordMissedR2Defense: false,
      ordCamerocerasRecoverThrough: -1,
      ordEarlyCompeted: false,
      mossDormant: false,
      mossLanded: false,
      iceAgeActive: false,
      lateralLineTriggeredOnce: false,
      ordJawUnlocked: false,
      ordCamerocerasExtinctShown: false
    }),
    onBeginMatch: (engine) => {
      engine._addLog("=== 奥陶纪 4.6 亿年前 冈瓦纳浅海 ===", "round");
      engine._addLog("你作为披甲无颌鱼萨卡班甲鱼登场，携带进化特征【原始脊椎】与【骨质甲胄】。", "info");
      engine._addLog("浮游微藻与绿藻血量为无穷大（∞）；遭到食肉动物捕食时可触发被动防御。", "info");
      engine._emitBanner("era", "奥陶纪 冈瓦纳浅海", "进化特征【骨质甲胄】+【原始脊椎】已载入", `目标：${engine.level.goalShort}`);
      engine._pushState(true);
      warmArt(ordArt.raid);
      warmArt(ordArt.iceage);
      engine._runOrdovicianRound(1);
    },
    getGoalText: (engine) => `目标：${engine.level.goalShort}（第 ${engine.game.roundNum}/${engine.level.maxRounds} 回合）`,
    getBarTraitState: (engine) => ({
      iconKey: engine.runState.ordJawUnlocked ? "ord_jaw" : "ord_armor",
      iconHtml: engine.runState.ordJawUnlocked ? JAW_ICON : ARMOR_ICON,
      text: engine.awaitingNotochordClick
        ? "点击点亮：骨质甲胄硬抗！"
        : (engine.runState.ordJawUnlocked ? "进化特征：初生颌已解锁" : "进化特征：骨质甲胄 侧线 原始脊椎"),
      urgent: Boolean(engine.awaitingNotochordClick)
    }),
    getIntroTraitIcon: () => ARMOR_ICON,
    decorateCard: (engine, p, card) => {
      if (p.pid === 8) {
        if (engine.runState.mossLanded) {
          if (card._parts.hpNumber) {
            card._parts.hpNumber.textContent = "10000 (陆地)";
            card._parts.hpNumber.className = "sc-moss-land-num";
          }
          if (card._parts.hpSlot) {
            card._parts.hpSlot.innerHTML = `<div class="sc-moss-land-track" title="原始苔藓已占领潮湿大陆，引发晚奥陶世大冰期！"></div>`;
          }
        } else if (engine.runState.mossDormant) {
          if (card._parts.hpNumber) {
            card._parts.hpNumber.textContent = "0 (海域无踪)";
            card._parts.hpNumber.className = "sc-moss-dormant-num";
          }
          if (card._parts.hpSlot) {
            card._parts.hpSlot.innerHTML = `<div class="sc-moss-dormant-track" title="奇怪……它血量归零却没有灭绝"></div>`;
          }
        }
        return false;
      }
      if (!p.isSelf || !card._parts.attrs) return false;
      let row = card.querySelector(".sc-card-trait-row");
      if (!row) {
        row = document.createElement("div");
        row.className = "sc-card-trait-row";
        card._parts.attrs.insertAdjacentElement("afterend", row);
      }
      const key = engine.runState.ordJawUnlocked ? "ord_jaw" : "ord_base";
      if (row.dataset.trait !== key) {
        row.dataset.trait = key;
        row.innerHTML = `
          <span class="sc-card-trait-label">进化特征</span>
          <span class="sc-card-trait-pill" title="继承自寒武纪，本关常驻">${SPINE_ICON}<span>原始脊椎</span></span>
          <button type="button" class="sc-card-trait-pill" data-sc-trait="armor">
            ${ARMOR_ICON}<span>骨质甲胄</span>
          </button>
          <button type="button" class="sc-card-trait-pill" data-sc-trait="lateral_line" title="点击查看侧线说明">
            ${LATERAL_LINE_ICON}<span>侧线</span>
          </button>
          ${engine.runState.ordJawUnlocked ? `<span class="sc-card-trait-pill">${JAW_ICON}<span>初生颌</span></span>` : ""}
        `;
        row.querySelector("[data-sc-trait='armor']").onclick = (e) => {
          e.stopPropagation();
          engine._onTraitIconClicked("armor");
        };
        row.querySelector("[data-sc-trait='lateral_line']").onclick = (e) => {
          e.stopPropagation();
          engine._onTraitIconClicked("lateral_line");
        };
      }
      row.querySelector("[data-sc-trait='armor']")?.classList.toggle("sc-trait-urgent", engine.awaitingNotochordClick);
      return true;
    },
    onTraitClick: (engine, traitKey) => {
      if (engine.awaitingNotochordClick && engine._notochordClickResolve && traitKey !== "lateral_line") {
        safeSound("click");
        const fn = engine._notochordClickResolve;
        engine._notochordClickResolve = null;
        fn();
        return;
      }
      safeSound("click");
      let trait = "";
      if (traitKey === "lateral_line") {
        trait = "进化特征 侧线分布于萨卡班甲鱼头盾与体侧的感觉沟与神经孔（寒武纪昆明鱼尚不具备）。能在掠食者扑来时提前感知水流震动，有一定概率在防御前直接无伤逃脱！";
      } else if (engine.runState.ordJawUnlocked) {
        trait = "进化特征 初生颌由鳃弓演化而来，将继承至下一地质年代（志留纪）。";
      } else {
        trait = "进化特征 骨质甲胄 & 侧线厚重骨质头盾助你在捕食中发动被动防御硬扛冲击；【侧线】可提前感知水流压差、有概率在交锋前无伤逃脱；同时常驻继承自寒武纪的【原始脊椎】。";
      }
      if (typeof showToast === "function") showToast(trait);
    },
    getFailureView: (engine, reason, retryMode) => {
      const retryButtons = [];
      const isR4Quiz = (retryMode === true || retryMode === "r4");
      if (engine.r4CheckpointGame) {
        retryButtons.push({
          label: isR4Quiz ? "回到第 4 回合重新选择（推荐）" : "回到第 4 回合重新选择",
          primary: isR4Quiz,
          onClick: () => {
            engine.ledger.ordovician_attempts += 1;
            saveLedger(engine.ledger);
            engine.game = JSON.parse(JSON.stringify(engine.r4CheckpointGame));
            engine.runState = copyRunState(engine.r4CheckpointRunState);
            engine._pushState(true);
            engine._runOrdovicianRound(4, true);
          }
        });
      }
      return {
        scene: "ord_fossil",
        logSummary: `📜 演化日志已记录：第 ${engine.ledger.ordovician_attempts} 次奥陶纪试错${engine.ledger.ordovician_raid_deaths.length ? ` 已解锁礁盘危机错误选项 [${engine.ledger.ordovician_raid_deaths.join("/")}]` : ""}`,
        retryButtons
      };
    },
    start: (campaign, skipIntro = false) => campaign.startOrdovician(skipIntro),
    readArchive: ledger => {
      const allChoices = ordovician.copy.r4Choices
        .filter(choice => choice.outcome === "death")
        .map(choice => ({
          ...choice,
          unlocked: ledger.ordovician_raid_deaths.includes(choice.key)
        }));
      const collected = allChoices.filter(c => c.unlocked);
      return {
        attempts: ledger.ordovician_attempts,
        cleared: ledger.ordovician_cleared,
        allChoices,
        collected,
        totalChoices: allChoices.length,
        choiceTitle: "礁盘危机 错误选项图鉴",
        choiceCountLabel: "已解锁错误选项",
        notesTitle: "奥陶纪演化观察笔记",
        notes: [
          {
            id: "ord_early_compete",
            title: "激进的战争狂魔",
            unlocked: Boolean(ledger.ordovician_early_compete_death),
            text: "刚刚升级好甲胄就在前 3 回合开始欺负邻居，没意识到种间竞争本质是双输的，在错误时机开始竞争导致自己率先出局。"
          },
          {
            id: "ord_no_armor",
            title: "铠甲白长了",
            unlocked: Boolean(ledger.ordovician_no_armor_mock),
            text: "第 2 回合房角石扑到脑门上了都没点防御，白白浪费了辛苦进化出的骨质甲胄。"
          },
          {
            id: "ord_cameroceras_survived",
            title: "帮霸主渡过难关",
            unlocked: Boolean(ledger.ordovician_cameroceras_survived_fail),
            text: `撑满 ${ordovician.maxRounds} 回合却没切断房角石的食物链，眼睁睁看着旧霸主活过了大冰期。`
          }
        ],
        traitHint: "通关后收藏骨质甲胄、侧线与初生颌。",
        traits: ledger.ordovician_cleared ? ["primitive_spine", "bony_armor", "lateral_line", "primitive_jaw"] : []
      };
    }
  });
})(window);
