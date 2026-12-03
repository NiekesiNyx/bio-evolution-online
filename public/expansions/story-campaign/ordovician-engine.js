// ============================================================================
// 《竞生岛》单机剧情战役 第二关：奥陶纪（冈瓦纳浅海）状态机模块（重构版）
// 路径：public/expansions/story-campaign/ordovician-engine.js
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
    getChapterLedger,
    copyRunState,
    clampHp,
    safeSound,
    warmArt,
    SPINE_ICON,
    ARMOR_ICON,
    JAW_ICON,
    LATERAL_LINE_ICON,
    CARTILAGE_SPINES_ICON,
    LOW_LIGHT_EYES_ICON,
    buildScienceBoxHtml,
    buildChoiceOptionHtml,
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
        const imgUrl = ordArt.armorFx || "/expansions/story-campaign/fx-ord-armor-plate.webp?v=2";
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
      const skip = skipIntro === true || Boolean(skipIntro && skipIntro.skipIntro);
      this._prepareChapterStart("ordovician");
      if (ordArt.armorFx) warmArt(ordArt.armorFx);
      if (ordArt.lateralLineFx) warmArt(ordArt.lateralLineFx);
      this.ledger.ordovician_attempts = (this.ledger.ordovician_attempts || 0) + 1;
      const ch = getChapterLedger(this.ledger, "ordovician");
      ch.attempts = this.ledger.ordovician_attempts;
      saveLedger(this.ledger);

      if (skip) {
        this._beginMatch();
      } else {
        this._playIntroSlide(0);
      }
    },

    _saveOrdCheckpoint(key) {
      this.checkpoints[key] = {
        game: JSON.parse(JSON.stringify(this.game)),
        runState: copyRunState(this.runState)
      };
    },

    _resumeOrdCheckpoint(key) {
      const cp = this.checkpoints[key];
      if (!cp) return;
      this.ledger.ordovician_attempts = (this.ledger.ordovician_attempts || 0) + 1;
      const ch = getChapterLedger(this.ledger, "ordovician");
      ch.attempts = this.ledger.ordovician_attempts;
      saveLedger(this.ledger);
      this.game = JSON.parse(JSON.stringify(cp.game));
      this.runState = copyRunState(cp.runState);
      this._pushState(true);
      if (key === "cp_ord_c1") {
        this._runOrdChoiceAndContinue("c1_armor", 2);
      } else if (key === "cp_ord_r4") {
        this._runOrdovicianRound(4, true);
      } else if (key === "cp_ord_c2") {
        this._runOrdChoiceAndContinue("c2_sense", 5);
      }
    },

    _showOrdChoiceModal(spec) {
      return new Promise(resolve => {
        const btnsHtml = spec.options.map(opt => buildChoiceOptionHtml(opt, "data-sc-ord-opt")).join("");

        this._showCinemaHtml(`
          <div class="sc-cinema-stage sc-cinema-choices">
            ${spec.scene ? buildSceneHtml(spec.scene) : ""}
            <div class="sc-cinema-body">
              <div class="text-[11px] font-bold tracking-[0.14em] uppercase text-amber-300">${escapeHtml(spec.kicker)}</div>
              <h2 class="text-lg sm:text-xl font-bold text-[#fff3d6] font-serif-title mt-1">${escapeHtml(spec.title)}</h2>
              <p class="mt-2 text-xs sm:text-sm text-[#e6dec9] leading-relaxed whitespace-pre-line">${escapeHtml(spec.body)}</p>
              <div class="mt-3 grid grid-cols-1 gap-2">${btnsHtml}</div>
            </div>
          </div>
        `);

        document.querySelectorAll("[data-sc-ord-opt]").forEach(btn => {
          btn.addEventListener("click", () => {
            safeSound("click");
            const k = btn.dataset.scOrdOpt;
            this._hideCinema();
            resolve(k);
          });
        });
      });
    },

    async _runOrdChoiceAndContinue(choiceId, afterRoundNum) {
      const ok = await this._runOrdChoice(choiceId, afterRoundNum);
      if (!ok || !this.active) return;
      await this._sleep(850);
      this._runOrdovicianRound(afterRoundNum + 1);
    },

    async _runOrdChoice(choiceId, roundNum) {
      const spec = this.level.choices[choiceId];
      const me = this.game.players[this.level.playerPid];
      if (!spec || !me.alive) return false;

      const cpKey = choiceId === "c1_armor" ? "cp_ord_c1" : "cp_ord_c2";
      this._saveOrdCheckpoint(cpKey);
      await this._sleep(500);
      if (!this.active) return false;

      const key = await this._showOrdChoiceModal(spec);
      if (!this.active) return false;
      const picked = spec.options.find(o => o.key === key) || spec.options[0];

      if (picked.role === "egg") {
        me.hp = 0;
        me.alive = false;
        me.deathRound = roundNum;
        this._loseFacultativePartner(me);
        this._shakeBoard();
        safeSound("extinct");
        this._pushState(false);

        const ch = getChapterLedger(this.ledger, "ordovician");
        if (!ch.choices.includes(picked.id)) ch.choices.push(picked.id);
        saveLedger(this.ledger);

        this._showFailureScreen({
          kicker: `演化支系中断 彩蛋结局（选项 ${picked.key}）`,
          title: picked.deathTitle,
          body: picked.deathBody,
          scienceTitle: picked.scienceTitle,
          scienceBody: picked.scienceBody
        }, cpKey);
        return false;
      }

      me.traits = me.traits || [];
      me.traits.push({ id: picked.traitId, name: picked.name, desc: picked.desc });
      if (choiceId === "c1_armor") {
        this.runState.ordArmorTrait = picked.traitId;
        if (picked.role === "wrong" && !this.runState.firstWrongCp) {
          this.runState.firstWrongCp = "cp_ord_c1";
        }
      } else {
        this.runState.ordSenseTrait = picked.traitId;
        if (picked.role === "wrong" && !this.runState.firstWrongCp) {
          this.runState.firstWrongCp = "cp_ord_c2";
        }
      }
      safeSound("heal");
      this._addLog(`🧬 你演化出了新特征【${picked.name}】！`, "heal");
      this._pushState(false);

      await this._showNarrativeModal({
        kicker: `演化特征成型 · ${picked.name}`,
        title: picked.afterTitle,
        body: picked.afterBody,
        scene: choiceId === "c1_armor" ? "ord_birth" : "ord_radiation",
        btnText: "继续演化"
      });
      return this.active;
    },

    _resolveOrdFailureReason(fallbackReason, cause = null) {
      const dr = this.level?.copy?.deathReasons || {};
      const rs = this.runState || {};
      let chosen = fallbackReason;
      if (rs.ordEarlyCompeted && dr.earlyCompeteWarlord) {
        this.ledger.ordovician_early_compete_death = true;
        saveLedger(this.ledger);
        return dr.earlyCompeteWarlord;
      }
      if (cause === "iceage" && dr.iceAgeFreeze) {
        chosen = dr.iceAgeFreeze;
      } else if (cause === "parasite" && dr.parasiteDrainedOrd) {
        chosen = dr.parasiteDrainedOrd;
      } else if (cause === "counter" && dr.counterSelfKO) {
        chosen = dr.counterSelfKO;
      } else if ((cause === "raid" || cause === "predator") && rs.ordArmorTrait === "cartilage_spines" && dr.spinesBroken) {
        chosen = dr.spinesBroken;
      } else if (cause === "predator" && rs.ordSenseTrait === "low_light_eyes" && dr.blindFlankAmbush) {
        chosen = dr.blindFlankAmbush;
      }
      if (chosen && chosen.noteId) {
        const ch = getChapterLedger(this.ledger, "ordovician");
        if (!ch.notes.includes(chosen.noteId)) {
          ch.notes.push(chosen.noteId);
          saveLedger(this.ledger);
        }
      }
      return chosen;
    },

    async _runOrdovicianRound(roundNum, retryMode = false) {
      if (!this.active || !this.isOrdovician()) return;
      const me = this.game.players[this.level.playerPid];
      const cam = this.game.players[1];

      if (!retryMode) {
        this.game.roundNum = roundNum;
        this.game.myPrompt = null;
        for (const p of this.game.players) p.fedThisRound = false;
        this._addLog(`=== 第 ${roundNum} 回合开始 ===`, "round");

        if (this.runState.playerReproPendingRound === roundNum && me.alive) {
          me.hp = clampHp(me.hp + 2);
          this.runState.playerReproPendingRound = -1;
          this._addLog(`你(萨卡班甲鱼) 繁殖生效，血量 +2 → ${fmtHp(me.hp)}`, "heal");
          this._emitAction(me.pid, me.pid, "heal", "cross", "繁殖生效 +2", "reproduce");
        }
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

      // 第 4 回合：礁盘突袭三选一（第 3 回合末已有预警）
      if (roundNum === 4) {
        if (!retryMode) this._saveOrdCheckpoint("cp_ord_r4");
        const survivedR4 = await this._runOrdovicianRound4Raid();
        if (!survivedR4 || !this.active) return;
      }

      // 第 8 回合：晚奥陶世大冰期（第 7 回合末已有预警）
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
        this._showFailureScreen(this._resolveOrdFailureReason(this.level.copy.deathReasons.freePlay, "iceage"), false);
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

      // 回合末饥饿结算
      const aliveAfterStarve = await this._resolveStarvation(roundNum);
      if (!aliveAfterStarve || !this.active) return;

      if (this.runState.iceAgeActive && !cam.alive) {
        await this._handleCamerocerasExtinction();
        return;
      }

      // 第 2 回合末：亲历房角石扑击后，触发护甲演化三选一
      if (roundNum === 2) {
        const okC1 = await this._runOrdChoice("c1_armor", 2);
        if (!okC1 || !this.active) return;
      }

      // 第 3 回合末：食物链提示 + 礁盘合围预警
      if (roundNum === 3) {
        this._setHint(this.level.copy.r3FoodWebTip);
        warmArt(ordArt.raid);
        await this._sleep(950);
        if (!this.active) return;
        await this._showNarrativeModal(this.level.copy.r3RaidWarning);
        if (!this.active) return;
      }

      // 第 5 回合末：经历礁盘混战与暗流压迫后，触发感官演化三选一
      if (roundNum === 5) {
        const okC2 = await this._runOrdChoice("c2_sense", 5);
        if (!okC2 || !this.active) return;
      }

      // 第 7 回合末：气候异变与大冰期预警
      if (roundNum === 7) {
        warmArt(ordArt.iceage);
        await this._sleep(1050);
        if (!this.active) return;
        await this._showNarrativeModal(this.level.copy.r7CoolingWarning);
        if (!this.active) return;
      }

      if (roundNum >= this.level.maxRounds) {
        await this._sleep(1000);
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

      await this._sleep(1000);
      this._runOrdovicianRound(roundNum + 1);
    },

    async _handleCamerocerasExtinction() {
      if (this.runState.ordCamerocerasExtinctShown) return;
      this.runState.ordCamerocerasExtinctShown = true;
      const cam = this.game.players[1];
      cam.hp = 0;
      cam.alive = false;
      cam.deathRound = this.game.roundNum;
      this._addLog("🏆 巨型房角石在冰海饥荒中彻底退场！", "heal");
      this._pushState(false);
      await this._sleep(1100);
      if (!this.active) return;
      await this._showNarrativeModal(this.level.copy.camerocerasExtinct);
      if (!this.active) return;
      await this._resolveOrdovicianEnding();
    },

    async _resolveOrdovicianAttackOnPlayer(carn, baseDmg = 1, isR2Check = false) {
      const me = this.game.players[this.level.playerPid];
      this._breakFacultative(carn, me);

      // 感官特征判定（第 5 回合末获得）：侧线 25% 抢先无伤脱身；大眼眶弱光视觉 10%
      const sense = this.runState.ordSenseTrait;
      const evadeChance = sense === "lateral_line" ? ORD_LATERAL_LINE_CHANCE : (sense === "low_light_eyes" ? 0.05 : 0);
      if (!isR2Check && evadeChance > 0 && Math.random() < evadeChance) {
        if (sense === "lateral_line" && !this.runState.lateralLineTriggeredOnce) {
          this.runState.lateralLineTriggeredOnce = true;
          await this._playLateralLineFx(carn.name);
          if (!this.active) return false;
          if (this.level.copy.firstLateralLineModal) {
            await this._showNarrativeModal(this.level.copy.firstLateralLineModal);
            if (!this.active) return false;
          }
        }
        const label = sense === "lateral_line" ? "侧线预警 无伤脱身！" : "弱光视觉 抢先避险！";
        this._addLog(`🌊 【${sense === "lateral_line" ? "侧线" : "大眼眶弱光视觉"}】提前察觉 ${carn.name} 扑击，抢先无伤脱身！`, "heal");
        this._emitAction(me.pid, me.pid, "buff", "shield", label, null, null, "defend");
        this._pushState(false);
        await this._sleep(1100);
        return true;
      }

      const reaction = await this._waitPrompt({
        pid: me.pid,
        kind: "modal",
        icon: "⚔️",
        title: `萨卡班甲鱼 遭到 ${carn.name}(${carn.species}) 捕食！`,
        desc: `当前血量：${fmtHp(me.hp)}（基础伤害 ${fmtHp(baseDmg)}）\n请选择你的被动响应：`,
        options: [
          { label: "🛡️ 防御 (25%免伤/50%-1/25%-2)", value: "defend", primary: true },
          ...(!isR2Check ? [{ label: "💥 绝地反击 (自身-2,对方血量不变)", value: "counter", danger: true }] : []),
          { label: "不操作 (承受基础伤害)", value: "none" }
        ]
      });
      if (!this.active) return false;

      if (isR2Check && reaction !== "defend") {
        me.hp = clampHp(me.hp - 2.5);
        carn.hp = clampHp(carn.hp + 1);
        this._markFed(carn);
        this._addLog(`⚠ 你未启动被动防御！${carn.name} 迎面重创 你(萨卡班甲鱼)（-2.5 → ${fmtHp(me.hp)}）！`, "dmg");
        this._emitAction(carn.pid, me.pid, "attack", "sword", "未防御重创 -2.5！", "stealth_ambush");
        this._shakeBoard();
        this._pushState(false);
        await this._sleep(1150);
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

      if (reaction === "counter") {
        const noArmor = this.runState.ordArmorTrait === "cartilage_spines";
        const noLat = this.runState.ordSenseTrait === "low_light_eyes";
        const dodgedR4 = this.runState.ordR4Choice === "crevice_dodge";
        const multiWrong = (noArmor ? 1 : 0) + (noLat ? 1 : 0) + (dodgedR4 ? 1 : 0) >= 2;
        const blindIntercept = noLat && Math.random() < (multiWrong ? 0.16 : 0.34);
        const counterSelfDmg = noArmor ? (multiWrong ? 2.0 : (Math.random() < 0.6 ? 3.0 : 2.5)) : (blindIntercept ? 2.5 : 2.0);
        me.hp = clampHp(me.hp - counterSelfDmg);
        if (blindIntercept) {
          carn.hp = clampHp(carn.hp + 1);
          this._markFed(carn);
          this._addLog(`💥 缺乏侧线预警，${carn.name} 从视觉盲区抢先切入打断了你的绝地反击！你 -${fmtHp(counterSelfDmg)} → ${fmtHp(me.hp)}，${carn.name} 顺势回血！`, "dmg");
        } else {
          if (carn.pid === 1 && this.runState.iceAgeActive && !this.game.players[3].alive && !this.game.players[4].alive) {
            // 绝地反击可震慑房角石、降低其下一回合攻击倾向，但最多休整 1 回合，绝不连续数回合发呆
            const stunChance = (!noArmor && !noLat && !dodgedR4) ? 0.65 : (multiWrong ? 0.55 : (dodgedR4 ? 0.08 : 0.42));
            if (Math.random() < stunChance) {
              this.runState.ordCamerocerasRecoverThrough = this.game.roundNum + 1;
            }
          }
          this._addLog(`💥 你(萨卡班甲鱼) 发动绝地反击对抗 ${carn.name}！你 -${fmtHp(counterSelfDmg)} → ${fmtHp(me.hp)}，${carn.name} 未能回血！`, "dmg");
        }
        this._emitAction(me.pid, carn.pid, "attack", "sword", "💥 绝地反击！", "desperate_counter");
        this._pushState(false);
        await this._sleep(1100);
        if (me.hp <= 0) {
          me.alive = false;
          me.deathRound = this.game.roundNum;
          this._loseFacultativePartner(me);
          this._pushState(false);
          this._showFailureScreen(this._resolveOrdFailureReason(this.level.copy.deathReasons.freePlay, "counter"), false);
          return false;
        }
        return true;
      }

      let dmg = baseDmg;
      let blockedZero = false;
      const didDefend = reaction === "defend";
      const armor = this.runState.ordArmorTrait;

      if (didDefend) {
        const roll = Math.random();
        if (armor === "bony_armor") {
          // 骨质甲胄：25% 免伤 / 65% -1 / 10% -2
          if (roll < 0.25) { dmg = 0; blockedZero = true; }
          else if (roll < 0.90) dmg = 1;
          else dmg = 2;
        } else if (armor === "cartilage_spines") {
          // 棘刺软骨棘突：10% 免伤 / 35% -1.5 / 55% -2.5
          if (roll < 0.10) { dmg = 0; blockedZero = true; }
          else if (roll < 0.45) dmg = 1.5;
          else dmg = 2.5;
        } else {
          // R2 尚未分化护甲：标准防御 25% 免伤 / 50% -1 / 25% -2（R2 必承受至少 1.5 让玩家直观感受无甲之痛）
          if (isR2Check) {
            dmg = 1.5;
          } else if (roll < 0.25) { dmg = 0; blockedZero = true; }
          else if (roll < 0.75) dmg = 1;
          else dmg = 2;
        }
      }

      if (blockedZero && !(sense === "low_light_eyes" && Math.random() < 0.55)) {
        this._addLog(`🛡️ 萨卡班甲鱼 防御成功！免受伤害且 ${carn.name} 捕食落空。`, "heal");
        this._emitAction(me.pid, me.pid, "buff", "shield", "🛡️ 防御大成功！", null, null, "defend");
        this._pushState(false);
        await this._sleep(1100);
        return true;
      }

      // 大眼眶弱光视觉代价：缺乏侧线导致侧翼盲区暴露，掠食者 75% 概率打出侧翼突袭（+1.5 伤害，单次上限 2.75）
      const blindsideBonus = (!isR2Check && sense === "low_light_eyes" && Math.random() < ((armor === "cartilage_spines" || this.runState.ordR4Choice === "crevice_dodge") ? 0.25 : 0.45)) ? 1.0 : 0;
      const totalDmg = Math.min(2.5, dmg + blindsideBonus);
      me.hp = clampHp(me.hp - totalDmg);
      // 棘刺软骨棘突真实增益：30% 概率扎伤掠食者口腔使其无法回血也不算成功进食（加速饥饿！）
      const spinesBlockedFeed = armor === "cartilage_spines" && Math.random() < 0.30;
      if (!spinesBlockedFeed) {
        carn.hp = clampHp(carn.hp + 1);
        this._markFed(carn);
      }
      const defLog = spinesBlockedFeed
        ? "（棘刺软骨棘突扎伤对方口腔，阻断回血！）"
        : (didDefend ? (dmg <= 1 ? "（防御生效，承受较轻伤害）" : "（防御未能完全挡住，承受重创）") : "");
      this._addLog(`${carn.name} 捕食 你(萨卡班甲鱼)，血量 -${fmtHp(dmg)} → ${fmtHp(me.hp)}${defLog}`, "dmg");
      this._emitPredation(carn.pid, me.pid, `捕食 -${fmtHp(dmg)}`);
      this._pushState(false);
      await this._sleep(1150);

      if (me.hp <= 0) {
        me.alive = false;
        me.deathRound = this.game.roundNum;
        this._loseFacultativePartner(me);
        this._pushState(false);
        await this._sleep(900);
        this._showFailureScreen(this._resolveOrdFailureReason(this.level.copy.deathReasons.freePlay, "predator"), false);
        return false;
      }

      await this._offerApparentCompetition();
      return this.active;
    },

    async _runOrdovicianCarnivoresTurn(roundNum) {
      const cam = this.game.players[1];
      const eur = this.game.players[2];
      const ort = this.game.players[3];
      const cri = this.game.players[4];
      const me = this.game.players[this.level.playerPid];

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

      if (roundNum === 2) {
        this.game.activePid = 1;
        this.game.waitingForName = cam.name;
        this._pushState(false);
        await this._sleep(1200);
        const okCam = await this._resolveOrdovicianAttackOnPlayer(cam, 1.5, true);
        if (!okCam || !this.active) return false;

        this.game.activePid = 2;
        this.game.waitingForName = eur.name;
        this._pushState(false);
        await this._sleep(AI_CARNIVORE_MS);
        if (this.runState.ordEarlyCompeted && me.alive) {
          const okEur = await this._resolveOrdovicianAttackOnPlayer(eur, 1.5, false);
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

      const isSpines = this.runState.ordArmorTrait === "cartilage_spines";
      const isEyes = this.runState.ordSenseTrait === "low_light_eyes";
      const isDodgedR4 = this.runState.ordR4Choice === "crevice_dodge";

      for (const carn of [cam, eur]) {
        if (!carn.alive || !me.alive) continue;
        this.game.activePid = carn.pid;
        this.game.waitingForName = carn.name;
        this._pushState(false);
        await this._sleep(AI_CARNIVORE_MS);

        if (carn.pid === 1 && this.runState.ordCamerocerasRecoverThrough >= roundNum) {
          this._addLog("❄ 房角石被绝地反击逼退，在冰海中休整，错过本轮捕食。", "info");
          this._pushState(false);
          await this._sleep(AI_CARNIVORE_MS);
          continue;
        }

        const otherHerbs = [ort, cri].filter(h => h.alive);
        const exposedHerbs = !this.runState.iceAgeActive && !this.runState.ordEarlyCompeted
          ? otherHerbs.filter(h => h.competedWith.includes(me.pid))
          : [];

        if (carn.pid === 2 && roundNum === 7 && otherHerbs.length === 0 && !this.runState.ordEarlyCompeted) {
          this._addLog("❄ 海水骤然变冷，五桨翼鲎察觉寒潮逼近，停止围攻并准备撤离浅海。", "info");
          this._pushState(false);
          await this._sleep(AI_CARNIVORE_MS);
          continue;
        }

        if (carn.pid === 2 && otherHerbs.length > 0 && !exposedHerbs.length && (carn.hp <= 2.5 || (roundNum >= 5 && roundNum <= 7 && Math.random() < 0.30)) && (carn.roundsSinceFed || 0) < 1) {
          this.runState.carnReproPending[carn.pid] = roundNum + 1;
          this._addLog(`${carn.name} 暂停巡猎，选择繁殖休整。`, "heal");
          this._emitAction(carn.pid, carn.pid, "heal", "cross", "繁殖", "reproduce");
          this._pushState(false);
          await this._sleep(AI_CARNIVORE_MS);
          continue;
        }

        // 未被玩家通过种间竞争动摇生态位的固着邻居在礁石缝里较稳固（血量 <= 3.0 时掠食者更倾向捕食游动的你）
        const healthyHerbs = otherHerbs.filter(h => h.competedWith.includes(me.pid) ? h.hp > 2.0 : h.hp > 3.5);
        let target = me;

        if (exposedHerbs.length && !(isDodgedR4 && Math.random() < 0.45)) {
          target = exposedHerbs.reduce((weakest, herb) => herb.hp < weakest.hp ? herb : weakest);
        } else if (carn.pid === 1) {
          if (this.runState.iceAgeActive && healthyHerbs.length > 0) {
            target = healthyHerbs.reduce((strongest, herb) => herb.hp > strongest.hp ? herb : strongest);
          } else if (!this.runState.iceAgeActive && !this.runState.ordEarlyCompeted && healthyHerbs.length > 0) {
            const pOther = isEyes ? 0.45 : (isSpines ? 0.55 : 0.75);
            if (Math.random() < pOther) {
              target = healthyHerbs[Math.floor(Math.random() * healthyHerbs.length)];
            }
          }
        } else if (!this.runState.ordEarlyCompeted) {
          let pHitMe = me.hp >= 4.0 ? 0.38 : (me.hp >= 2.5 ? 0.24 : 0.12);
          if (isEyes) pHitMe = Math.min(0.85, pHitMe + 0.24);
          if (isSpines) pHitMe = Math.min(0.85, pHitMe + 0.14);
          if (healthyHerbs.length > 0 && Math.random() > pHitMe) {
            target = healthyHerbs[Math.floor(Math.random() * healthyHerbs.length)];
          } else if (otherHerbs.length > 0 && me.hp <= 2.0 && Math.random() < 0.75) {
            target = otherHerbs[Math.floor(Math.random() * otherHerbs.length)];
          }
        }

        if (target.isSelf) {
          const ok = await this._resolveOrdovicianAttackOnPlayer(carn, 1, false);
          if (!ok) return false;
        } else {
          if (target.competedWith.includes(me.pid) && target.hp >= 3.5 && Math.random() < 0.20) {
            target.hp = clampHp(target.hp - 2);
            this._addLog(`💥 ${target.name} 发动绝地反击对抗 ${carn.name}！（${target.name} -2 → ${fmtHp(target.hp)}，${carn.name} 捕食失败未回血）`, "dmg");
            this._emitAction(target.pid, carn.pid, "attack", "sword", "💥 绝地反击！", "desperate_counter");
            this._checkNpcWithdraw(target);
          } else {
            target.hp = clampHp(target.hp - 1);
            carn.hp = clampHp(carn.hp + 1);
            this._markFed(carn);
            this._addLog(`${carn.name} 捕食 ${target.name}（${target.name} -1 → ${fmtHp(target.hp)}，${carn.name} +1 → ${fmtHp(carn.hp)}）`, "dmg");
            this._emitPredation(carn.pid, target.pid, "捕食 -1");
            this._checkNpcWithdraw(target);
          }
          this._pushState(false);
          await this._sleep(AI_CARNIVORE_MS);
        }
      }
      return true;
    },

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

    // ---------- 第 4 回合：礁盘突袭三选一（A 硬扛 / B 呆萌瞪眼彩蛋 / C 礁缝迂回） ----------
    async _runOrdovicianRound4Raid() {
      const cam = this.game.players[1];
      const ort = this.game.players[3];
      const cri = this.game.players[4];
      const me = this.game.players[this.level.playerPid];

      this._shakeBoard();
      safeSound("event");
      this.game.currentEvent = "浅海礁盘危机";
      this.game.currentEventDesc = "房角石与五桨翼鲎合围礁盘；如何应对近在咫尺的撕咬？";
      this._emitBanner("event", "浅海危机 礁盘合围", "房角石自上方张口压下", "五桨翼鲎封死了侧翼退路");
      this._pushState(false);
      await this._sleep(1400);

      const spec = this.level.choices.r4_raid;
      const key = await this._showOrdChoiceModal(spec);
      if (!this.active) return false;
      const picked = spec.options.find(o => o.key === key) || spec.options[0];

      if (picked.role === "egg") {
        me.hp = 0;
        me.alive = false;
        me.deathRound = 4;
        this._loseFacultativePartner(me);
        this._shakeBoard();
        safeSound("extinct");
        this._pushState(false);
        const ch = getChapterLedger(this.ledger, "ordovician");
        if (!ch.choices.includes(picked.id)) ch.choices.push(picked.id);
        if (!this.ledger.ordovician_raid_deaths.includes(picked.key)) {
          this.ledger.ordovician_raid_deaths.push(picked.key);
        }
        saveLedger(this.ledger);
        this._showFailureScreen({
          kicker: `演化支系中断 礁盘危机（选项 ${picked.key}）`,
          title: picked.deathTitle,
          body: picked.deathBody,
          scienceTitle: picked.scienceTitle,
          scienceBody: picked.scienceBody
        }, "cp_ord_r4");
        return false;
      }

      this.runState.ordR4Choice = picked.id;
      if (picked.role === "wrong" && !this.runState.firstWrongCp) {
        this.runState.firstWrongCp = "cp_ord_r4";
      }

      if (picked.id === "brace") {
        if (this.runState.ordArmorTrait === "bony_armor") {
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

          me.hp = clampHp(me.hp - 1);
          for (const neighbor of [ort, cri]) {
            if (!neighbor.alive) continue;
            neighbor.hp = clampHp(neighbor.hp - 2.0);
            this._checkNpcWithdraw(neighbor);
          }
          this._addLog(`🛡 你点亮【骨质甲胄】硬扛房角石的啃咬（你 -1 → ${fmtHp(me.hp)}）！房角石硌得慌松口转向，正形贝与海百合双双受创（各 -2 血）！`, "heal");
          if (me.hp <= 0) {
            me.alive = false;
            me.deathRound = 4;
            this._loseFacultativePartner(me);
            this._pushState(false);
            this._showFailureScreen(this._resolveOrdFailureReason(this.level.copy.deathReasons.freePlay, "raid"), "cp_ord_r4");
            return false;
          }
          this._emitAction(me.pid, me.pid, "buff", "shield", "骨甲硬抗成功！", null, null, "shell_block");
          this._pushState(false);
          await this._showNarrativeModal(this.level.copy.r4AfterArmorBlock);
        } else {
          // 棘刺软骨棘突硬扛：自己 -2，扎伤房角石 -1，邻居 -1.5
          me.hp = clampHp(me.hp - 2);
          cam.hp = clampHp(cam.hp - 1);
          for (const neighbor of [ort, cri]) {
            if (!neighbor.alive) continue;
            neighbor.hp = clampHp(neighbor.hp - 1.5);
            this._checkNpcWithdraw(neighbor);
          }
          this._addLog(`🐡 你以【棘刺软骨棘突】硬扛房角石（你 -2 → ${fmtHp(me.hp)}，房角石被背棘扎伤 -1 → ${fmtHp(cam.hp)}），正形贝与海百合各 -1.5 血！`, "dmg");
          this._pushState(false);
          if (me.hp <= 0) {
            me.alive = false;
            me.deathRound = 4;
            this._loseFacultativePartner(me);
            this._pushState(false);
            this._showFailureScreen(this._resolveOrdFailureReason(this.level.copy.deathReasons.freePlay, "raid"), "cp_ord_r4");
            return false;
          }
          await this._showNarrativeModal(this.level.copy.r4AfterSpinesBlock);
        }
      } else {
        // C: 礁缝迂回：自己仅 -0.5，但房角石未受挫败且气势正盛（+1.5），邻居安然无恙
        me.hp = clampHp(me.hp - 0.5);
        cam.hp = clampHp(cam.hp + 0.5);
        this._addLog(`🪨 你借礁石缝隙急速迂回脱身（你 -0.5 → ${fmtHp(me.hp)}）；房角石势头未减（+0.5），正形贝与海百合仅受轻伤（各 -0.5 血）。`, "info");
        this._pushState(false);
        if (me.hp <= 0) {
          me.alive = false;
          me.deathRound = 4;
          this._loseFacultativePartner(me);
          this._pushState(false);
          this._showFailureScreen(this._resolveOrdFailureReason(this.level.copy.deathReasons.freePlay, "raid"), "cp_ord_r4");
          return false;
        }
        await this._showNarrativeModal(this.level.copy.r4AfterCreviceDodge);
      }

      return this.active;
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
          document.getElementById("sc-cta-notochord-btn").onclick = () => this._onTraitIconClicked("骨质甲胄");
        }
      });
    },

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
      this.game.currentEventDesc = "原始苔藓暴涨至 10000；全员食草 -2 血；房角石 -4 血（享竞争释放 +1）；藻类减产";
      this._emitBanner("event", "大反转 晚奥陶世大冰期", "原始苔藓血量 0 ➔ 10000（占领陆地）", "全员食草 -2 房角石 -4（竞争释放 +1） 藻类减产");

      const ortWasAlive = ort && ort.alive;
      const criWasAlive = cri && cri.alive;
      const eurWasAlive = eur && eur.alive;

      if (me.alive) me.hp = clampHp(me.hp - (this.runState.ordArmorTrait === "cartilage_spines" ? (this.runState.ordSenseTrait === "low_light_eyes" ? 2.0 : 2.5) : 2.0));
      if (ortWasAlive) ort.hp = clampHp(ort.hp - (ort.competedWith.includes(me.pid) ? 2.0 : 1.0));
      if (criWasAlive) cri.hp = clampHp(cri.hp - (cri.competedWith.includes(me.pid) ? 2.0 : 1.0));
      if (cam.alive) {
        const dodged = this.runState.ordR4Choice === "crevice_dodge";
        const otherWrong = this.runState.ordArmorTrait === "cartilage_spines" || this.runState.ordSenseTrait === "low_light_eyes";
        const allThree = dodged && this.runState.ordArmorTrait === "cartilage_spines" && this.runState.ordSenseTrait === "low_light_eyes";
        cam.hp = clampHp(cam.hp - (dodged ? (allThree ? 3.5 : (otherWrong ? 3.0 : (Math.random() < 0.25 ? 2.5 : 2.0))) : 4.0));
      }
      if (eurWasAlive) {
        eur.hp = 0;
        eur.alive = false;
        eur.deathRound = 8;
        this._addLog("❄ 五桨翼鲎 受冰期海退影响退入深水避寒，退出本场海域。", "info");
      }

      this._addLog("🌱 惊天反转！原始苔藓早已悄悄登陆并占领大陆，血量暴涨至 10000！", "heal");
      this._addLog(`❄ 晚奥陶世大冰期降临！寒潮冲击全体食草动物（你 -2 → ${fmtHp(me.hp)}），房角石遭到一次性重创（-4 → ${fmtHp(cam.hp)}），海洋藻类全面减产！`, "dmg");

      if (me.hp <= 0) {
        me.alive = false;
        me.deathRound = 8;
        this._loseFacultativePartner(me);
        this._pushState(false);
        await this._sleep(1000);
        if (!this.active) return false;
        this._showFailureScreen(this._resolveOrdFailureReason(this.level.copy.deathReasons.freePlay, "iceage"), false);
        return false;
      }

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
        await this._sleep(1000);
        if (!this.active) return false;
        this._showFailureScreen(this._resolveOrdFailureReason(this.level.copy.deathReasons.freePlay, "iceage"), false);
        return false;
      }

      this._pushState(false);
      await this._sleep(1300);
      if (!this.active) return false;

      await this._showNarrativeModal(this.level.copy.r8IceAgeTwist);
      if (!this.active) return false;

      if (cam.hp <= 0) {
        await this._handleCamerocerasExtinction();
        return false;
      }
      return true;
    },

    async _runOrdovicianPlayerTurn(roundNum) {
      const me = this.game.players[this.level.playerPid];
      if (!me.alive) return;

      this.game.activePid = me.pid;
      this.game.waitingForName = null;
      this.runState.playerActionsLeft = 3;
      this.runState.playerActedTypes = new Set();

      if (roundNum === 1) {
        this._setHint(this.level.copy.r1Hint);
      } else if (roundNum === 2) {
        this._setHint(this.level.copy.r2Hint);
      } else if (this.runState.iceAgeActive) {
        this._setHint(`第 ${roundNum}/${this.level.maxRounds} 回合（大冰期）：善用防御与绝地反击耗死房角石！`);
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
          await this._sleep(900);
          return;
        }
      }

      // 大眼眶弱光视觉在冰期可从稀疏藻群多获 +0.25（共 +0.75）
      const algaeHeal = this.runState.iceAgeActive
        ? (this.runState.ordSenseTrait === "low_light_eyes" ? 1.0 : 0.5)
        : 1.0;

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
            label: this.runState.iceAgeActive ? `捕食藻类 (+${fmtHp(algaeHeal)})` : "捕食植物 (+1)",
            tip: this.runState.iceAgeActive
              ? `受大冰期影响藻类减产，当前摄食浮游微藻或绿藻回复 +${fmtHp(algaeHeal)} 血（可重置饥饿计数）。`
              : "摄食浮游微藻、绿藻（或尚未退离海域的原始苔藓），自身血量 +1。",
            color: "emerald",
            needsTarget: true,
            validTargets: plantIds,
            enabled: !this.runState.playerActedTypes.has("animal_prey")
          },
          {
            type: "compete",
            label: "种间竞争",
            tip: "与正形贝或海百合掷标准六面骰比大小（平局各 -1；大者 -0.5，小者 -1.5）。淘汰竞争对手可切断房角石的食物来源！",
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

        if (actType === "animal_prey") {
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
            this._breakFacultative(me, target);
            if (!me.competedWith.includes(target.pid)) me.competedWith.push(target.pid);
            if (!target.competedWith.includes(me.pid)) target.competedWith.push(me.pid);
            if (roundNum <= 3) this.runState.ordEarlyCompeted = true;

            const myRoll = Math.floor(Math.random() * 6) + 1;
            const oppRoll = Math.floor(Math.random() * 6) + 1;
            const armor = this.runState.ordArmorTrait;
            let myLoss = 1;
            let oppLoss = 1;
            if (myRoll === oppRoll) {
              myLoss = armor === "cartilage_spines" ? 0.5 : 1;
              oppLoss = 1;
              this._addLog(`🎲 种间竞争平局（${myRoll} vs ${oppRoll}）：你 -${fmtHp(myLoss)}，${target.name} -${fmtHp(oppLoss)}`, "dmg");
            } else if (myRoll > oppRoll) {
              myLoss = 0.5;
              oppLoss = 1.5;
              this._addLog(`🎲 种间竞争占优（${myRoll} vs ${oppRoll}）：你 -0.5，${target.name} -1.5`, "dmg");
            } else {
              myLoss = armor === "bony_armor" ? 2.0 : 1.5;
              oppLoss = 0.5;
              this._addLog(`🎲 种间竞争落败（${myRoll} vs ${oppRoll}）：你 -${fmtHp(myLoss)}，${target.name} -0.5`, "dmg");
            }
            me.hp = clampHp(me.hp - myLoss);
            target.hp = clampHp(target.hp - oppLoss);
            this._emitCompetition(me.pid, target.pid, `种间竞争 ${myRoll}:${oppRoll}`, myRoll, oppRoll);
            this._checkNpcWithdraw(target);
            this._pushState(false);
            await this._sleep(950);
            if (me.hp <= 0) {
              me.alive = false;
              me.deathRound = roundNum;
              this._loseFacultativePartner(me);
              this._pushState(false);
              this._showFailureScreen(this._resolveOrdFailureReason(this.level.copy.deathReasons.freePlay, "predator"), false);
              return;
            }
          }
        } else if (actType === "symbiosis_facultative") {
          if (!symTargets.includes(targetId)) continue;
          this.runState.playerActionsLeft -= 1;
          const target = this.game.players[targetId];
          if (global.GameIds ? global.GameIds.isHerbivore(target) : target.role === "食草动物") {
            if (Math.random() < 0.80) {
              me.facultativePartnerId = target.pid;
              target.facultativePartnerId = me.pid;
              this._addLog(`🤝 ${target.name}同意了你的兼性互利共生邀请！每回合开始双方各 +0.5 血。`, "heal");
              this._emitAction(me.pid, target.pid, "symbiosis", "bond", "兼性互利共生达成！", null, null, "symbiosis_facultative");
              if (typeof showToast === "function") showToast(`已与 ${target.name} 达成兼性互利共生！`);
            } else {
              const refusal = `${target.name}权衡了浅海资源后，拒绝了你的兼性互利共生邀请。`;
              if (typeof showToast === "function") showToast(refusal);
              this._addLog(refusal, "info");
            }
          } else {
            const refusal = `${target.name}拒绝了你的兼性互利共生邀请。`;
            if (typeof showToast === "function") showToast(refusal);
            this._addLog(refusal, "info");
          }
          this._pushState(false);
          await this._sleep(750);
        }
      }

      this.game.myPrompt = null;
      this._pushState(false);
    },

    // ---------- 终局判定：正史全对解锁志留纪；非正史触发四类演化奇迹 ----------
    async _resolveOrdovicianEnding() {
      const armor = this.runState.ordArmorTrait;
      const r4 = this.runState.ordR4Choice;
      const sense = this.runState.ordSenseTrait;

      const wrongArmor = armor !== "bony_armor";
      const wrongR4 = r4 !== "brace";
      const wrongSense = sense !== "lateral_line";
      const wrongCount = (wrongArmor ? 1 : 0) + (wrongR4 ? 1 : 0) + (wrongSense ? 1 : 0);

      if (wrongCount === 0) {
        await this._triggerOrdovicianVictory();
        return;
      }

      let miracleId = "miracle_paradoxaspis";
      if (wrongCount === 1) {
        if (wrongArmor) miracleId = "miracle_acanthaspis";
        else if (wrongSense) miracleId = "miracle_megops";
        else if (wrongR4) miracleId = "miracle_cryptaspis";
      }
      const miracle = (this.level.miracles || []).find(m => m.id === miracleId) || this.level.miracles[0];
      this._addLog(`✨ 演化奇迹达成！平行新物种【${miracle.speciesName}】在奥陶纪大冰期中逆势淘汰房角石！`, "heal");
      this._pushState(false);
      this._showMiracleVictoryScreen(miracle, {
        chapterId: "ordovician",
        scene: "ord_iceage",
        replayLabel: "重温奥陶纪（挑战正史）",
        onReplay: () => this.startOrdovician(true)
      });
    },

    async _triggerOrdovicianVictory() {
      this.runState.ordJawUnlocked = true;
      this.ledger.ordovician_cleared = true;
      const ch = getChapterLedger(this.ledger, "ordovician");
      ch.cleared = true;
      global.Platform?.unlockAchievement?.("ACH_ORDOVICIAN_CLEAR");
      for (const tr of ["bony_armor", "lateral_line", "primitive_jaw"]) {
        if (!this.ledger.unlocked_traits.includes(tr)) {
          this.ledger.unlocked_traits.push(tr);
        }
      }
      saveLedger(this.ledger);
      this._refreshLobbyChapters();
      this._addLog("🏆 奥陶纪正史通关！解锁志留纪与革命性特征【初生颌】！", "heal");
      this._pushState(false);
      safeSound("win");

      const v = this.level.copy.victory;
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
              ${buildScienceBoxHtml(v.scienceTitle, v.scienceBody, false)}
              <div class="mt-2.5 p-2 rounded-lg bg-black/30 border border-amber-400/25 text-[11px] text-amber-100/90">
                📜 奥陶纪演化日志已更新：历经 ${this.ledger.ordovician_attempts} 次试错，萨卡班甲鱼带着【原始脊椎】、【骨质甲胄】、【侧线】与【初生颌】游向志留纪。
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
                <button type="button" id="sc-win-prev" class="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sky-100 text-xs font-semibold transition">上一页</button>
                <button type="button" id="sc-win-ledger" class="px-3.5 py-2 rounded-xl bg-amber-950/75 hover:bg-amber-900 text-amber-200 border border-amber-400/35 text-xs font-semibold transition">📜 查看演化日志</button>
                <button type="button" id="sc-win-exit" class="sc-lobby-btn-primary px-5 py-2 rounded-xl text-sm font-bold">返回大厅</button>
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
        document.getElementById("sc-win-ledger").onclick = () => {
          safeSound("click");
          this.exit();
          this.openLedger("ordovician");
        };
        document.getElementById("sc-win-exit").onclick = () => {
          safeSound("click");
          this.exit();
        };
      };
      renderPage(false);
    }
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
    traitIcons: {
      cartilage_spines: CARTILAGE_SPINES_ICON,
      low_light_eyes: LOW_LIGHT_EYES_ICON
    },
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
      ordArmorTrait: null,
      ordR4Choice: null,
      ordSenseTrait: null,
      firstWrongCp: null,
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
      engine._addLog("你作为继承【原始脊椎】的早期无颌鱼登场，将在巨型头足类压迫下演化护甲与感官。", "info");
      engine._addLog("浮游微藻与绿藻血量为无穷大；遭到食肉动物捕食时可触发被动防御。", "info");
      engine._emitBanner("era", "奥陶纪 冈瓦纳礁盘", "继承特征【原始脊椎】已载入", `目标：${engine.level.goalShort}`);
      engine._pushState(true);
      warmArt(ordArt.raid);
      warmArt(ordArt.iceage);
      engine._runOrdovicianRound(1);
    },
    getGoalText: (engine) => `目标：${engine.level.goalShort}（第 ${engine.game.roundNum}/${engine.level.maxRounds} 回合）`,
    getBarTraitState: (engine) => {
      const me = engine.game.players[engine.level.playerPid];
      const count = (me?.traits || []).length;
      return {
        iconKey: engine.runState.ordJawUnlocked ? "ord_jaw" : `ord_t_${count}_${engine.runState.ordArmorTrait || "base"}`,
        iconHtml: engine.runState.ordJawUnlocked ? JAW_ICON : (engine.runState.ordArmorTrait === "cartilage_spines" ? CARTILAGE_SPINES_ICON : (engine.runState.ordArmorTrait === "bony_armor" ? ARMOR_ICON : SPINE_ICON)),
        text: engine.awaitingNotochordClick
          ? "点击点亮：骨质甲胄硬抗！"
          : (engine.runState.ordJawUnlocked ? "进化特征：初生颌已解锁" : `进化特征(${count}) · 点击查看`),
        urgent: Boolean(engine.awaitingNotochordClick)
      };
    },
    getIntroTraitIcon: () => SPINE_ICON,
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
            card._parts.hpSlot.innerHTML = `<div class="sc-moss-dormant-track" title="奇怪……它血量归零却没有退场"></div>`;
          }
        }
        return false;
      }
      if (!p.isSelf || !card._parts.attrs) return false;
      const row = engine._renderStandardTraitRow(p, card);
      if (row) {
        row.querySelector("[data-sc-trait='骨质甲胄']")?.classList.toggle("sc-trait-urgent", Boolean(engine.awaitingNotochordClick));
      }
      return true;
    },
    onTraitClick: (engine, traitKey) => {
      if (engine.awaitingNotochordClick && engine._notochordClickResolve) {
        safeSound("click");
        const fn = engine._notochordClickResolve;
        engine._notochordClickResolve = null;
        fn();
        return;
      }
      safeSound("click");
      engine._showStandardTraitsModal(traitKey);
    },
    getFailureView: (engine, reason, retryMode) => {
      const retryButtons = [];
      const recCp = (retryMode === "cp_ord_c1" || retryMode === "cp_ord_r4" || retryMode === "cp_ord_c2")
        ? retryMode
        : (engine.runState.firstWrongCp || null);

      const cpLabels = [
        ["cp_ord_c1", "回到第 2 回合末重选护甲"],
        ["cp_ord_r4", "回到第 4 回合重选礁盘应对"],
        ["cp_ord_c2", "回到第 5 回合末重选感官"]
      ];
      for (const [k, baseLabel] of cpLabels) {
        if (engine.checkpoints[k]) {
          const isRec = recCp === k;
          retryButtons.push({
            label: isRec ? `${baseLabel}（推荐）` : baseLabel,
            primary: isRec,
            onClick: () => engine._resumeOrdCheckpoint(k)
          });
        }
      }
      return {
        scene: "ord_fossil",
        logSummary: `📜 演化日志已记录：第 ${engine.ledger.ordovician_attempts} 次奥陶纪试错`,
        retryButtons
      };
    },
    start: (campaign, skipIntro = false) => campaign.startOrdovician(skipIntro),
    readArchive: ledger => {
      const ch = getChapterLedger(ledger, "ordovician");
      const eggOpts = [
        ...ordovician.choices.c1_armor.options.filter(o => o.role === "egg").map(o => ({ ...o, qNum: 1 })),
        ...ordovician.choices.r4_raid.options.filter(o => o.role === "egg").map(o => ({ ...o, qNum: 2 })),
        ...ordovician.choices.c2_sense.options.filter(o => o.role === "egg").map(o => ({ ...o, qNum: 3 }))
      ];
      const allChoices = eggOpts.map(opt => ({
        key: `${opt.qNum}${opt.key}`,
        label: opt.label,
        deathTitle: opt.deathTitle,
        unlocked: (ch.choices || []).includes(opt.id) || (opt.id === "egg_stare" && (ledger.ordovician_raid_deaths || []).length > 0)
      }));
      const collected = allChoices.filter(c => c.unlocked);
      const miracles = (ordovician.miracles || []).map(m => ({
        ...m,
        unlocked: (ch.miracles || []).includes(m.id)
      }));
      return {
        attempts: ledger.ordovician_attempts,
        cleared: Boolean(ledger.ordovician_cleared),
        allChoices,
        collected,
        totalChoices: allChoices.length,
        choiceTitle: "奥陶纪 错误选项图鉴",
        choiceCountLabel: "已解锁错误选项",
        notesTitle: "奥陶纪演化观察笔记",
        notes: [
          {
            id: "ord_early_compete",
            title: "激进的战争狂魔",
            unlocked: Boolean(ledger.ordovician_early_compete_death),
            text: "在前 3 回合急着欺负邻居，没意识到种间竞争本质是双输消耗战，导致自己率先出局。"
          },
          {
            id: "ord_no_armor",
            title: "站着挨打的鱼",
            unlocked: Boolean(ledger.ordovician_no_armor_mock),
            text: "第 2 回合房角石扑到脑门上了都没点防御，硬是用脸去接角质喙。"
          },
          {
            id: "ord_cameroceras_survived",
            title: "帮霸主渡过难关",
            unlocked: Boolean(ledger.ordovician_cameroceras_survived_fail),
            text: `撑满 ${ordovician.maxRounds} 回合却没切断房角石的食物链，眼睁睁看着旧霸主活过了大冰期。`
          },
          {
            id: "ord_iceage_freeze",
            title: "冰海里的鱼干标本",
            unlocked: (ch.notes || []).includes("ord_iceage_freeze"),
            text: "在第 8 回合晚奥陶世大冰期的首波寒潮冲击中血线见底。"
          },
          {
            id: "ord_parasite_drained",
            title: "钻孔海稚虫的长期饭票",
            unlocked: (ch.notes || []).includes("ord_parasite_drained"),
            text: "顾着防备房角石却忘了清理钻孔海稚虫，最终被吸干出局。"
          },
          {
            id: "ord_counter_self_ko",
            title: "玉石俱焚，先碎的是自己",
            unlocked: (ch.notes || []).includes("ord_counter_self_ko"),
            text: "低血量强行发动绝地反击，被反震之力抢先送走。"
          },
          {
            id: "ord_spines_broken",
            title: "背棘虽尖，终究怕锤",
            unlocked: (ch.notes || []).includes("ord_spines_broken"),
            text: "选了软骨背棘却没扛住房角石或礁盘的正面重击。"
          },
          {
            id: "ord_blind_flank",
            title: "看得见微藻，看不见背后",
            unlocked: (ch.notes || []).includes("ord_blind_flank"),
            text: "选了大眼眶弱光视觉却在缺乏侧线预警时遭掠食者突袭淘汰。"
          }
        ],
        miracles,
        traitHint: "正史通关后收藏骨质甲胄、侧线与初生颌。",
        traits: ledger.ordovician_cleared ? ["primitive_spine", "bony_armor", "lateral_line", "primitive_jaw"] : []
      };
    }
  });
})(window);
