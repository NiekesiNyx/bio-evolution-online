// ============================================================================
// 《竞生岛》单机剧情战役 第一关：寒武纪（澄江浅海）状态机模块（重构版）
// 路径：public/expansions/story-campaign/cambrian-engine.js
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
    getChapterLedger,
    copyRunState,
    clampHp,
    safeSound,
    warmArt,
    NOTOCHORD_ICON,
    SPINE_ICON,
    MUCOUS_COAT_ICON,
    MYOMERE_FIN_ICON,
    BURROW_ICON,
    getTraitIcon,
    buildScienceBoxHtml,
    buildChoiceOptionHtml,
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
      const skip = skipIntro === true || Boolean(skipIntro && skipIntro.skipIntro);
      this._prepareChapterStart("cambrian");
      this.r9SymbiosisCheckpoint = null;
      this.ledger.cambrian_attempts = (this.ledger.cambrian_attempts || 0) + 1;
      const ch = getChapterLedger(this.ledger, "cambrian");
      ch.attempts = this.ledger.cambrian_attempts;
      saveLedger(this.ledger);

      if (skip) {
        this._beginMatch();
      } else {
        this._playIntroSlide(0);
      }
    },

    _saveCambrianCheckpoint(key) {
      this.checkpoints[key] = {
        game: JSON.parse(JSON.stringify(this.game)),
        runState: copyRunState(this.runState)
      };
    },

    _resumeCambrianCheckpoint(key) {
      const cp = this.checkpoints[key];
      if (!cp) return;
      this.ledger.cambrian_attempts = (this.ledger.cambrian_attempts || 0) + 1;
      const ch = getChapterLedger(this.ledger, "cambrian");
      ch.attempts = this.ledger.cambrian_attempts;
      saveLedger(this.ledger);
      this.game = JSON.parse(JSON.stringify(cp.game));
      this.runState = copyRunState(cp.runState);
      this._pushState(true);
      if (key === "cp_c1") {
        this._runCambrianChoiceAndContinue("c1_support", 2);
      } else if (key === "cp_c2") {
        this._runCambrianChoiceAndContinue("c2_niche", 5);
      }
    },

    _resolveCambrianFailureReason(cause) {
      const dr = this.level.copy.deathReasons;
      const rs = this.runState || {};
      let chosen = dr.freePlay;
      if (cause === "turbidity" && dr.turbidityBuried) {
        chosen = dr.turbidityBuried;
      } else if (cause === "parasite" && dr.parasiteDrained) {
        chosen = dr.parasiteDrained;
      } else if (cause === "compete" && dr.burrowNeighborSqueezed) {
        chosen = dr.burrowNeighborSqueezed;
      } else if (cause === "predator" && rs.camSupportTrait === "mucous_coat" && dr.mucousAmbushSnapped) {
        chosen = dr.mucousAmbushSnapped;
      } else if (rs.camNicheTrait === "benthic_burrow" && dr.burrowNeighborSqueezed) {
        chosen = dr.burrowNeighborSqueezed;
      }
      if (chosen && chosen.noteId) {
        const ch = getChapterLedger(this.ledger, "cambrian");
        if (!ch.notes.includes(chosen.noteId)) {
          ch.notes.push(chosen.noteId);
          saveLedger(this.ledger);
        }
      }
      return chosen;
    },

    _showCambrianChoiceModal(choiceSpec) {
      return new Promise(resolve => {
        const btnsHtml = choiceSpec.options.map(opt => buildChoiceOptionHtml(opt, "data-sc-cam-opt")).join("");

        this._showCinemaHtml(`
          <div class="sc-cinema-stage sc-cinema-choices">
            ${choiceSpec.scene ? buildSceneHtml(choiceSpec.scene) : ""}
            <div class="sc-cinema-body">
              <div class="text-[11px] font-bold tracking-[0.14em] uppercase text-amber-300">${escapeHtml(choiceSpec.kicker)}</div>
              <h2 class="text-lg sm:text-xl font-bold text-[#fff3d6] font-serif-title mt-1">${escapeHtml(choiceSpec.title)}</h2>
              <p class="mt-2 text-xs sm:text-sm text-[#e6dec9] leading-relaxed whitespace-pre-line">${escapeHtml(choiceSpec.body)}</p>
              <div class="mt-3 grid grid-cols-1 gap-2">${btnsHtml}</div>
            </div>
          </div>
        `);

        document.querySelectorAll("[data-sc-cam-opt]").forEach(btn => {
          btn.addEventListener("click", () => {
            safeSound("click");
            const k = btn.dataset.scCamOpt;
            this._hideCinema();
            resolve(k);
          });
        });
      });
    },

    async _runCambrianChoiceAndContinue(choiceId, afterRoundNum) {
      const ok = await this._runCambrianChoice(choiceId, afterRoundNum);
      if (!ok || !this.active) return;
      await this._sleep(900);
      this._runRound(afterRoundNum + 1);
    },

    async _runCambrianChoice(choiceId, roundNum) {
      const spec = this.level.choices[choiceId];
      const me = this.game.players[this.level.playerPid];
      if (!spec || !me.alive) return false;

      const cpKey = choiceId === "c1_support" ? "cp_c1" : "cp_c2";
      this._saveCambrianCheckpoint(cpKey);
      await this._sleep(520);
      if (!this.active) return false;

      const key = await this._showCambrianChoiceModal(spec);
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

        const ch = getChapterLedger(this.ledger, "cambrian");
        if (!ch.choices.includes(picked.id)) ch.choices.push(picked.id);
        if (picked.id === "egg_eat_mud" && !this.ledger.cambrian_turbidity_deaths.includes("A")) {
          this.ledger.cambrian_turbidity_deaths.push("A");
        }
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

      // 正式获得演化特征（正史或非正史皆有真实增益与代价，文案保持中性不剧透）
      me.traits = me.traits || [];
      me.traits.push({ id: picked.traitId, name: picked.name, desc: picked.desc });
      if (choiceId === "c1_support") {
        this.runState.camSupportTrait = picked.traitId;
        if (picked.role === "wrong" && !this.runState.firstWrongCp) {
          this.runState.firstWrongCp = "cp_c1";
        }
      } else {
        this.runState.camNicheTrait = picked.traitId;
        if (picked.role === "wrong" && !this.runState.firstWrongCp) {
          this.runState.firstWrongCp = "cp_c2";
        }
      }
      safeSound("heal");
      this._addLog(`🧬 你演化出了新特征【${picked.name}】！`, "heal");
      this._pushState(false);

      await this._showNarrativeModal({
        kicker: `演化特征成型 · ${picked.name}`,
        title: picked.afterTitle,
        body: picked.afterBody,
        scene: choiceId === "c1_support" && picked.traitId === "notochord" ? "notochord_unlock" : "habitat",
        btnText: "继续演化"
      });
      return this.active;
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

        // 结算玩家延迟繁殖回血（底栖钻沙习性繁殖额外 +0.5，共 +2.5）
        if (this.runState.playerReproPendingRound === roundNum && me.alive) {
          const reproHeal = this.runState.camNicheTrait === "benthic_burrow" ? 2.5 : 2;
          me.hp = clampHp(me.hp + reproHeal);
          this.runState.playerReproPendingRound = -1;
          this._addLog(`你(昆明鱼) 繁殖生效，血量 +${fmtHp(reproHeal)} → ${fmtHp(me.hp)}`, "heal");
          this._emitAction(me.pid, me.pid, "heal", "cross", `繁殖生效 +${fmtHp(reproHeal)}`, "reproduce");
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

      // 第 4 回合：海底浊流来袭（第 3 回合末已给出环境预警，依据第 2 回合末演化的特征结算）
      if (roundNum === 4) {
        const survivedR4 = await this._runRound4Turbidity();
        if (!survivedR4 || !this.active) return;
      }

      // 顺位 1：寄生虫（增厚胶质外膜可减轻寄生损耗）
      if (!isR9Retry) {
        await this._runCambrianParasiteTurn();
        if (!this.active || !me.alive) return;
      }

      // 顺位 2：食肉动物（奇虾 pid:1、全齿虫 pid:2）
      const aliveAfterCarns = await this._runCarnivoresTurn(roundNum, isR9Retry);
      if (!aliveAfterCarns || !this.active) return;
      if (!me.alive) {
        this._showFailureScreen(this._resolveCambrianFailureReason("parasite"), false);
        return;
      }

      // 顺位 3：食草邻居（太阳女神螺 pid:3、三叶虫 pid:4）
      const aliveAfterHerbs = await this._runHerbNeighborsTurn(roundNum);
      if (!aliveAfterHerbs || !this.active) return;

      // 顺位 3（末位）：玩家昆明鱼
      await this._runPlayerTurn(roundNum);
      if (!this.active || !me.alive) return;

      // 回合末饥饿结算（脊索高能耗使饥饿扣血略增至 -1.25）
      const aliveAfterStarve = await this._resolveCambrianStarvation(roundNum);
      if (!aliveAfterStarve || !this.active) return;

      // 追踪玩家高血量连击（第 4 回合起，连续 2 回合结束血量 ≥ 4.0 将吸引寄生虫转换宿主）
      if (roundNum >= 4 && me.alive) {
        const lockThreshold = this.runState.camNicheTrait === "myomere_fin" ? 4.0 : 4.5;
        if (me.hp >= lockThreshold) this.runState.highHpStreak += 1;
        else this.runState.highHpStreak = 0;
      }

      // 第 2 回合末：亲历奇虾重创与贝壳格挡后，触发演化抉择一（三选一）
      if (roundNum === 2) {
        const okC1 = await this._runCambrianChoice("c1_support", 2);
        if (!okC1 || !this.active) return;
      }

      // 第 3 回合末：海底浊流地质事件预警
      if (roundNum === 3) {
        warmArt(art.turbidity);
        warmArt(art.fish);
        await this._sleep(1000);
        if (!this.active) return;
        await this._showNarrativeModal(this.level.copy.r3TurbidityWarning);
        if (!this.active) return;
      }

      // 第 5 回合末：浊流后浮泥弥漫、掠食者恢复巡猎，触发演化抉择二（三选一）
      if (roundNum === 5) {
        const okC2 = await this._runCambrianChoice("c2_niche", 5);
        if (!okC2 || !this.active) return;
      }

      if (roundNum >= this.level.maxRounds) {
        await this._sleep(1200);
        if (!this.active) return;
        await this._resolveCambrianEnding();
        return;
      }

      await this._sleep(1050);
      this._runRound(roundNum + 1);
    },

    async _runCambrianParasiteTurn() {
      const para = this.game.players[0];
      const me = this.game.players[this.level.playerPid];
      if (!para.alive) return;

      if (this.game.roundNum >= 5 && !this.runState.parasiteLockedPlayer && this.runState.highHpStreak >= 2 && me.alive) {
        this.runState.parasiteLockedPlayer = true;
        if (para.finalHostId != null && para.finalHostId !== me.pid && !para.intermediateHostIds.includes(para.finalHostId)) {
          para.intermediateHostIds.push(para.finalHostId);
        }
        para.finalHostId = me.pid;
        this.game.activePid = 0;
        this.game.waitingForName = para.name;
        this._addLog(this.level.copy.parasiteLockOn, "dmg");
        this._emitAction(0, me.pid, "special", "parasite", `宿主转换：锁定${me.name}！`, null, null, "host_switch");
        this._pushState(false);
        if (typeof showToast === "function") showToast("原始寄生蠕虫已转换宿主寄生到你身上！");
        await this._sleep(1200);
      }

      let host = this.game.players[para.finalHostId];
      if (!host || !host.alive) {
        host = this.game.players[3].alive ? this.game.players[3] : (this.game.players[4].alive ? this.game.players[4] : null);
        para.finalHostId = host ? host.pid : null;
      }
      if (!host) {
        this._markNpcWithdraw(para, "宿主均已撤离");
        return;
      }
      this.game.activePid = 0;
      this.game.waitingForName = para.name;
      this._pushState(false);
      await this._sleep(AI_HERBIVORE_MS);

      const drain = (host.isSelf && this.runState.camSupportTrait === "mucous_coat" && Math.random() < 0.5) ? 0 : 0.5;
      para.hp = clampHp(para.hp + 0.5);
      host.hp = clampHp(host.hp - drain);
      const coatNote = host.isSelf && drain < 0.5 ? "（增厚胶质外膜缓冲了部分吸取）" : "";
      this._addLog(`${para.name} 吸取宿主 ${host.name} 营养（自身 +0.5，${host.name} -${fmtHp(drain)} → ${fmtHp(host.hp)}）${coatNote}`, host.isSelf ? "dmg" : "info");
      this._emitAction(0, host.pid, "attack", "parasite", `寄生汲取 -${fmtHp(drain)}`, null, null, "parasite_feed");
      if (host.isSelf && host.hp <= 0) {
        host.alive = false;
        host.deathRound = this.game.roundNum;
        this._loseFacultativePartner(host);
        this._pushState(false);
        await this._sleep(950);
        if (!this.active) return;
        this._showFailureScreen(this._resolveCambrianFailureReason("parasite"), false);
        return;
      }
      this._checkNpcWithdraw(host);
      this._pushState(false);
      await this._sleep(950);
    },

    async _resolveCambrianStarvation(roundNum) {
      const me = this.game.players[this.level.playerPid];
      for (const p of this.game.players) {
        if (!p.alive) continue;
        if (global.GameIds ? !global.GameIds.isAnimal(p) : (p.role !== "食肉动物" && p.role !== "食草动物")) continue;
        if (p.fedThisRound) {
          p.roundsSinceFed = 0;
          continue;
        }
        p.roundsSinceFed = (p.roundsSinceFed || 0) + 1;
        if (p.roundsSinceFed >= 2) {
          const starveDmg = (p.isSelf && this.runState.camSupportTrait === "notochord") ? 1.5 : 1;
          p.hp = clampHp(p.hp - starveDmg);
          this._addLog(`🍽 ${p.name} 连续 ${p.roundsSinceFed} 回合未成功捕食，因饥饿血量 -${fmtHp(starveDmg)} → ${fmtHp(p.hp)}`, "dmg");
          this._emitAction(p.pid, p.pid, "attack", "dmg", `饥饿 -${fmtHp(starveDmg)}`);
          if (p.isSelf) {
            this._pushState(false);
            await this._sleep(950);
            if (!this.active) return false;
            if (p.hp <= 0) {
              p.alive = false;
              p.deathRound = roundNum;
              this._loseFacultativePartner(p);
              this._pushState(false);
              this._showFailureScreen(this.level.copy.deathReasons.starvation, false);
              return false;
            }
          } else {
            this._checkNpcWithdraw(p);
            this._pushState(false);
            await this._sleep(600);
            if (!this.active) return false;
          }
        }
      }
      return me.alive;
    },

    async _runCarnivoresTurn(roundNum, resumeAtOmniSymbiosis = false) {
      const anoma = this.game.players[1];
      const omni = this.game.players[2];
      const me = this.game.players[this.level.playerPid];
      const helc = this.game.players[3];
      const trilo = this.game.players[4];

      // === 第 1 回合 ===
      if (roundNum === 1) {
        this.game.activePid = 1;
        this.game.waitingForName = "奇虾";
        this._pushState(false);
        await this._sleep(1400);

        this.game.activePid = 2;
        this.game.waitingForName = "全齿虫";
        this._pushState(false);
        await this._sleep(1050);
        trilo.hp = clampHp(trilo.hp - 1);
        omni.hp = clampHp(omni.hp + 1);
        this._markFed(omni);
        this._addLog(`全齿虫 捕食 三叶虫（三叶虫 -1 → ${fmtHp(trilo.hp)}，全齿虫 +1 → ${fmtHp(omni.hp)}）`, "dmg");
        this._emitPredation(2, 4, "捕食 -1");
        this._pushState(false);
        await this._sleep(1050);
        return true;
      }

      // === 第 2 回合：奇虾伏击命中玩家 -3，随后全齿虫被太阳女神螺贝壳弹开 ===
      if (roundNum === 2) {
        this.game.activePid = 1;
        this.game.waitingForName = "奇虾";
        this._pushState(false);
        await this._sleep(1100);

        this._breakFacultative(anoma, me);
        const r2AmbushDmg = 3;
        me.hp = clampHp(me.hp - r2AmbushDmg);
        anoma.hp = clampHp(anoma.hp + 2);
        this._markFed(anoma);
        this.runState.r2NoRepro = true;
        this._addLog(`⚠ 奇虾潜行伏击暴起命中 你(昆明鱼)！无硬壳保护，血量 -${fmtHp(r2AmbushDmg)} → ${fmtHp(me.hp)}！`, "dmg");
        this._emitAction(1, me.pid, "attack", "sword", `潜行伏击 -${fmtHp(r2AmbushDmg)}！`, "stealth_ambush");
        this._pushState(false);
        await this._sleep(1450);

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

        await this._offerApparentCompetition();
        if (!this.active) return false;

        this.game.activePid = 2;
        this.game.waitingForName = "全齿虫";
        this._pushState(false);
        await this._sleep(1050);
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
        await this._sleep(1100);
        return true;
      }

      // === 第 3 回合 ===
      if (roundNum === 3) {
        this.game.activePid = 1;
        this.game.waitingForName = "奇虾";
        this._pushState(false);
        await this._sleep(1000);
        if (trilo.alive) {
          trilo.hp = clampHp(trilo.hp - 1);
          anoma.hp = clampHp(anoma.hp + 1);
          this._markFed(anoma);
          this._addLog(`奇虾 转向捕食 三叶虫（三叶虫 -1 → ${fmtHp(trilo.hp)}）`, "dmg");
          this._emitPredation(1, 4, "捕食 -1");
          this._checkNpcWithdraw(trilo);
        }
        this._pushState(false);
        await this._sleep(1000);

        this.game.activePid = 2;
        this.game.waitingForName = "全齿虫";
        this._pushState(false);
        await this._sleep(1000);
        if (helc.alive) {
          helc.hp = clampHp(helc.hp - 1);
          omni.hp = clampHp(omni.hp + 1);
          this._markFed(omni);
          this._addLog(`全齿虫 捕食 太阳女神螺（太阳女神螺 -1 → ${fmtHp(helc.hp)}）`, "dmg");
          this._emitPredation(2, 3, "捕食 -1");
          this._checkNpcWithdraw(helc);
        }
        this._pushState(false);
        await this._sleep(1000);
        return true;
      }

      // === 第 4 回合：浊流重创后两个食肉动物都选择繁殖 ===
      if (roundNum === 4) {
        for (const carn of [anoma, omni]) {
          if (!carn.alive) continue;
          this.game.activePid = carn.pid;
          this.game.waitingForName = carn.name;
          this._pushState(false);
          await this._sleep(950);
          this.runState.carnReproPending[carn.pid] = 5;
          this._addLog(`${carn.name} 遭浊流重创，选择繁殖休整（本回合不再捕食，下回合 +2）`, "heal");
          this._emitAction(carn.pid, carn.pid, "heal", "cross", "繁殖休整", "reproduce");
          this._pushState(false);
          await this._sleep(1000);
        }
        return true;
      }

      // === 第 5–10 回合：基于演化特征与操作节奏的生态博弈 ===
      const playerProvoked = this.runState.playerCompeteCount > 0;
      const recentlyCompeted = this.runState.lastCompeteRound >= roundNum - 2;
      const isBurrow = this.runState.camNicheTrait === "benthic_burrow";
      const isMucous = this.runState.camSupportTrait === "mucous_coat";

      for (const carn of [anoma, omni]) {
        if (resumeAtOmniSymbiosis && carn.pid !== 2) continue;
        if (!carn.alive || !me.alive) continue;
        this.game.activePid = carn.pid;
        this.game.waitingForName = carn.name;
        this._pushState(false);
        await this._sleep(resumeAtOmniSymbiosis ? 450 : AI_CARNIVORE_MS);

        // 第 9 回合全齿虫互利共生鸿门宴邀请
        if (roundNum === 9 && carn.pid === 2 && !this.runState.r9SymbiosisResolved && me.alive) {
          this.r9SymbiosisCheckpoint = {
            game: JSON.parse(JSON.stringify(this.game)),
            runState: copyRunState(this.runState)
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
            await this._sleep(900);
            if (!this.active) return false;

            me.hp = 0;
            me.alive = false;
            me.deathRound = 9;
            omni.hp = clampHp(omni.hp + 2);
            this._loseFacultativePartner(me);
            this._addLog("⚠ 鸿门宴！全齿虫根本没打算共生——等你游到嘴边，它顺口就把 你(昆明鱼) 吞了下去！", "dmg");
            this._emitAction(omni.pid, me.pid, "attack", "sword", "鸿门宴！", "stealth_ambush");
            this._shakeBoard();
            safeSound("extinct");
            this._pushState(false);
            await this._sleep(950);
            if (!this.active) return false;

            this.ledger.cambrian_predator_symbiosis_death = true;
            saveLedger(this.ledger);
            this._showFailureScreen(this.level.copy.deathReasons.predatorSymbiosis, "r9_symbiosis");
            return false;
          } else {
            this.runState.r9SymbiosisResolved = true;
            this._addLog("你警惕地甩尾后退，果断拒绝了全齿虫的兼性互利共生邀请——全齿虫失望地合上了满口利齿。", "info");
            this._pushState(false);
            await this._sleep(850);
            continue;
          }
        }

        // 奇虾第 6 回合 & 第 8 回合潜行蓄力
        const r8AmbushThreshold = (playerProvoked || isMucous) ? 1.5 : 2.5;
        if (carn.pid === 1 && (roundNum === 6 || (roundNum === 8 && me.hp >= r8AmbushThreshold)) && me.alive) {
          this.runState.r6AmbushArmed = true;
          this._addLog("奇虾潜入暗流阴影，正在蓄力准备下回合的潜行伏击。", "warn");
          await this._sleep(1050);
          continue;
        }

        if (carn.pid === 1 && (roundNum === 7 || roundNum === 9) && this.runState.r6AmbushArmed && me.alive) {
          this.runState.r6AmbushArmed = false;
          const ambushDmg = this.runState.camSupportTrait === "notochord" ? 2.0 : (this.runState.camNicheTrait === "benthic_burrow" ? 2.5 : 3.0);
          const ok = await this._resolvePredationOnPlayer(carn, ambushDmg, true);
          if (!ok) return false;
          continue;
        }

        if (carn.hp <= 2 && (carn.roundsSinceFed || 0) < 1) {
          this.runState.carnReproPending[carn.pid] = roundNum + 1;
          this._addLog(`${carn.name} 血量偏低，选择繁殖休整。`, "heal");
          this._emitAction(carn.pid, carn.pid, "heal", "cross", "繁殖", "reproduce");
          this._pushState(false);
          await this._sleep(950);
          continue;
        }

        // 目标分配：受底栖钻沙隐蔽、肌节开阔水层暴露、及种间竞争影响
        const otherHerbs = [helc, trilo].filter(h => h.alive);
        let target = me;
        let pHitPlayer;
        if (playerProvoked) {
          pHitPlayer = recentlyCompeted ? 0.90 : 0.82;
        } else if (carn.pid === 1) {
          pHitPlayer = me.hp >= 4.0 ? 0.90 : (me.hp >= 3.0 ? 0.75 : (me.hp >= 2.0 ? 0.52 : 0.28));
        } else {
          pHitPlayer = me.hp >= 4.0 ? 0.86 : (me.hp >= 3.0 ? 0.72 : (me.hp >= 2.0 ? 0.48 : 0.24));
        }
        if (isBurrow) pHitPlayer = Math.max(0.12, pHitPlayer - 0.30);
        if (isMucous && !isBurrow) pHitPlayer = Math.min(0.96, pHitPlayer + 0.22);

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

    async _resolvePredationOnPlayer(carn, dmg, isAmbush) {
      const me = this.game.players[this.level.playerPid];
      this._breakFacultative(carn, me);

      // 【原始肌节与尾鳍强化】常规捕食 25% 概率甩尾无伤闪避
      if (!isAmbush && this.runState.camNicheTrait === "myomere_fin" && Math.random() < 0.20) {
        this._addLog(`💨 你凭借【原始肌节与尾鳍强化】抢先甩尾加速，灵巧闪开了 ${carn.name} 的捕食！`, "heal");
        this._emitAction(me.pid, me.pid, "buff", "shield", "尾鳍闪避！", null, null, "defend");
        this._pushState(false);
        await this._sleep(1050);
        return true;
      }

      let finalDmg = dmg;
      let note = "";
      // 【增厚胶质外膜】常规捕食 45% 概率滑脱减半至 -0.5
      if (!isAmbush && this.runState.camSupportTrait === "mucous_coat" && Math.random() < 0.30) {
        finalDmg = 0.5;
        note = "（增厚胶质外膜滑脱卸去一半伤害）";
      } else if (isAmbush && this.runState.camSupportTrait === "notochord") {
        note = "（脊索摆尾缓冲了部分冲击）";
      } else if (isAmbush && this.runState.camSupportTrait === "mucous_coat") {
        note = "（胶质外膜阻力影响了爆发闪避）";
      }

      me.hp = clampHp(me.hp - finalDmg);
      carn.hp = clampHp(carn.hp + (isAmbush ? 2 : 1));
      this._markFed(carn);
      this._addLog(`${carn.name} ${isAmbush ? "潜行伏击命中" : "捕食"} 你(昆明鱼)，血量 -${fmtHp(finalDmg)} → ${fmtHp(me.hp)}${note}`, "dmg");
      if (isAmbush) {
        this._emitAction(carn.pid, me.pid, "attack", "sword", `潜行伏击 -${fmtHp(finalDmg)}`, "stealth_ambush");
      } else {
        this._emitPredation(carn.pid, me.pid, `捕食 -${fmtHp(finalDmg)}`);
      }
      this._pushState(false);
      await this._sleep(1250);

      if (me.hp <= 0) {
        me.alive = false;
        me.deathRound = this.game.roundNum;
        this._loseFacultativePartner(me);
        this._pushState(false);
        await this._sleep(950);
        this._showFailureScreen(this._resolveCambrianFailureReason("predator"), false);
        return false;
      }

      await this._offerApparentCompetition();
      return this.active;
    },

    async _runHerbNeighborsTurn(roundNum) {
      const helc = this.game.players[3];
      const trilo = this.game.players[4];
      const me = this.game.players[this.level.playerPid];
      const isBurrow = this.runState.camNicheTrait === "benthic_burrow";
      const isMucous = this.runState.camSupportTrait === "mucous_coat";

      // 太阳女神螺
      if (helc.alive) {
        this.game.activePid = 3;
        this.game.waitingForName = "太阳女神螺";
        this._pushState(false);
        await this._sleep(AI_HERBIVORE_MS);

        helc.hp = clampHp(helc.hp + 1);
        this._markFed(helc);
        if (roundNum === 1 || roundNum >= 4) helc.hasShell = true;
        this._addLog(`太阳女神螺 刮食 绿藻（血量 +1 → ${fmtHp(helc.hp)}${helc.hasShell ? "，并制造了贝壳" : ""}）`, "heal");
        this._emitPredation(3, 6, "摄食菌藻 +1", "heal");
        this._pushState(false);
        await this._sleep(AI_HERBIVORE_MS);

        const playerProvoked = this.runState.playerCompeteCount > 0;
        const recentlyCompeted = this.runState.lastCompeteRound >= roundNum - 2;
        const helcShouldCompete = (roundNum === 3 && me.hp >= 2.5 && Math.random() < 0.55) || (roundNum >= 5 && me.alive && (
          playerProvoked
            ? (helc.hp >= 2 && Math.random() < (recentlyCompeted ? 0.85 : 0.72))
            : (isBurrow
              ? (helc.hp >= 2.5 && Math.random() < (isMucous ? 0.44 : 0.50))
              : (me.hp >= 3.0 && helc.hp >= 3.0 && Math.random() < (isMucous ? 0.78 : (me.hp >= 4.0 ? 0.52 : 0.32))))
        ));
        if (helcShouldCompete) {
          const r1 = Math.floor(Math.random() * 6) + 1;
          const r2 = Math.floor(Math.random() * 6) + 1;
          const dmg = r1 === r2 ? 1.0 : (r1 > r2 ? 1.5 : 0.5);
          const selfDmg = r1 === r2 ? 1.0 : (r1 > r2 ? 0.5 : 1.5);
          me.hp = clampHp(me.hp - dmg);
          helc.hp = clampHp(helc.hp - selfDmg);
          this._addLog(`🎲 太阳女神螺 向 你(昆明鱼) 发起种间竞争（${r1} vs ${r2}）！你 -${fmtHp(dmg)} → ${fmtHp(me.hp)}，太阳女神螺 -${fmtHp(selfDmg)}`, "dmg");
          this._emitCompetition(3, me.pid, `种间竞争 ${r1}:${r2}`, r1, r2);
          this._checkNpcWithdraw(helc);
          this._pushState(false);
          await this._sleep(1150);
          if (me.hp <= 0) {
            me.alive = false;
            me.deathRound = roundNum;
            this._loseFacultativePartner(me);
            this._pushState(false);
            this._showFailureScreen(this._resolveCambrianFailureReason("compete"), false);
            return false;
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

        const playerProvoked = this.runState.playerCompeteCount > 0;
        const recentlyCompeted = this.runState.lastCompeteRound >= roundNum - 2;
        const triloShouldCompete = roundNum >= 5 && me.alive && (
          playerProvoked
            ? (trilo.hp >= 2.0 && Math.random() < (recentlyCompeted ? 0.78 : 0.65))
            : (isBurrow
              ? (trilo.hp >= 2.5 && Math.random() < (isMucous ? 0.46 : 0.52))
              : (me.hp >= 3.5 && trilo.hp >= 3.0 && Math.random() < (isMucous ? 0.74 : 0.36)))
        );
        if (triloShouldCompete) {
          const r1 = Math.floor(Math.random() * 6) + 1;
          const r2 = Math.floor(Math.random() * 6) + 1;
          const dmg = r1 === r2 ? 1.0 : (r1 > r2 ? 1.5 : 0.5);
          const selfDmg = r1 === r2 ? 1.0 : (r1 > r2 ? 0.5 : 1.5);
          me.hp = clampHp(me.hp - dmg);
          trilo.hp = clampHp(trilo.hp - selfDmg);
          this._addLog(`🎲 三叶虫 向 你(昆明鱼) 发起种间竞争（${r1} vs ${r2}）！你 -${fmtHp(dmg)} → ${fmtHp(me.hp)}，三叶虫 -${fmtHp(selfDmg)}`, "dmg");
          this._emitCompetition(4, me.pid, `种间竞争 ${r1}:${r2}`, r1, r2);
          this._checkNpcWithdraw(trilo);
          this._pushState(false);
          await this._sleep(1150);
          if (me.hp <= 0) {
            me.alive = false;
            me.deathRound = roundNum;
            this._loseFacultativePartner(me);
            this._pushState(false);
            this._showFailureScreen(this._resolveCambrianFailureReason("compete"), false);
            return false;
          }
        }
      }

      return true;
    },

    // ========================================================================
    // 第 4 回合：海底浊流结算（依据第 2 回合末所选特征自然演化响应）
    // ========================================================================
    async _runRound4Turbidity() {
      const anoma = this.game.players[1];
      const omni = this.game.players[2];
      const me = this.game.players[this.level.playerPid];

      document.getElementById("sc-turbidity-backdrop")?.classList.remove("hidden");
      this._shakeBoard();
      safeSound("event");

      this.game.currentEvent = "海底浊流";
      this.game.currentEventDesc = "奇虾和全齿虫各失去 3 点生命；贝壳护住太阳女神螺，三叶虫靠底栖习性与外骨骼避险。";
      this._emitBanner("event", "地质灾变 海底浊流", "泥沙滚滚倾泻而下", "奇虾、全齿虫各 -3 血 太阳女神螺、三叶虫幸免");

      for (const predator of [anoma, omni]) {
        if (!predator.alive) continue;
        predator.hp = clampHp(predator.hp - 3);
        this._checkNpcWithdraw(predator);
      }
      this._addLog("🌊 海底浊流卷翻奇虾与全齿虫，各 -3 血。太阳女神螺缩入贝壳，三叶虫贴伏海床，均未受伤。", "dmg");
      this._pushState(false);
      await this._sleep(1500);

      if (this.runState.camSupportTrait === "notochord") {
        this.awaitingNotochordClick = true;
        this._updateCampaignBar();
        this._decorateBoard();
        safeSound("heal");

        await this._waitForNotochordClick();
        if (!this.active) return false;

        this.awaitingNotochordClick = false;
        this.runState.notochordAwakened = true;
        document.getElementById("sc-notochord-cta")?.classList.add("hidden");

        await this._playNotochordDashFx();
        document.getElementById("sc-turbidity-backdrop")?.classList.add("hidden");
        me.hp = clampHp(me.hp - 0.5);
        this._addLog(`你点亮【脊索】驱动肌节高速摆尾冲出浊流，耗损体力 -0.5 → ${fmtHp(me.hp)}！`, "heal");
        this._emitAction(me.pid, me.pid, "heal", "shield", "脊索高速闪避 (-0.5)", "migrate");
        this._pushState(false);
        if (me.hp <= 0) {
          me.alive = false;
          me.deathRound = 4;
          this._loseFacultativePartner(me);
          this._pushState(false);
          this._showFailureScreen(this._resolveCambrianFailureReason("turbidity"), false);
          return false;
        }
        await this._showNarrativeModal(this.level.copy.r4AfterNotochordDodge);
      } else {
        // 增厚胶质外膜：挡住砂砾割伤，但阻力导致脱困耗损 -1.5 血
        me.hp = clampHp(me.hp - 2.0);
        this._addLog(`🌊 浊流冲击下，【增厚胶质外膜】挡住了砂砾切割，但沉重阻力拖慢脱身，你 -2 → ${fmtHp(me.hp)}！`, "dmg");
        this._emitAction(me.pid, me.pid, "attack", "dmg", "浊流阻力 -2");
        this._pushState(false);
        await this._sleep(1250);
        document.getElementById("sc-turbidity-backdrop")?.classList.add("hidden");
        if (me.hp <= 0) {
          me.alive = false;
          me.deathRound = 4;
          this._loseFacultativePartner(me);
          this._pushState(false);
          this._showFailureScreen(this._resolveCambrianFailureReason("turbidity"), false);
          return false;
        }
        await this._showNarrativeModal(this.level.copy.r4AfterMucousSurvive);
      }
      return this.active;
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
      } else if (roundNum === 6) {
        this._setHint(this.level.copy.r5FreePlayBanner);
      } else {
        this._setHint(`第 ${roundNum}/${this.level.maxRounds} 回合：自由行动（菌藻血量 ∞，可随时摄食回血）`);
      }

      const canRepro = roundNum >= this.runState.playerReproCooldownUntil && !(roundNum === 2 && this.runState.r2NoRepro);
      const reproGainLabel = this.runState.camNicheTrait === "benthic_burrow" ? "+2.5血" : "+2血";
      if (canRepro) {
        const openVal = await this._waitPrompt({
          pid: me.pid,
          kind: "opening",
          title: `第 ${roundNum} 回合 昆明鱼（开局抉择）`,
          options: [
            { value: "reproduce", label: `繁殖 (${reproGainLabel}/下回合)`, color: "emerald", tip: `放弃本回合其他主动操作，下回合最开始时血量 ${reproGainLabel}（冷却 2 回合）。` },
            { value: "skip", label: "进入主动操作", color: "default", tip: "不繁殖，进入本回合主动操作（捕食菌藻、种间竞争、兼性互利共生）。" }
          ]
        });
        if (!this.active) return;

        if (openVal === "reproduce") {
          this.runState.playerReproPendingRound = roundNum + 1;
          this.runState.playerReproCooldownUntil = roundNum + 2;
          this._addLog(`你(昆明鱼) 选择了繁殖，下回合开始时血量 ${reproGainLabel}。`, "heal");
          this._emitAction(me.pid, me.pid, "heal", "cross", `繁殖 (下回合${reproGainLabel})`, "reproduce");
          this.game.myPrompt = null;
          this._pushState(false);
          await this._sleep(950);
          return;
        }
      }

      const algaeHeal = this.runState.camNicheTrait === "benthic_burrow" ? 0.5 : 1;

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
            label: algaeHeal < 1 ? `捕食菌藻 (+${fmtHp(algaeHeal)})` : "捕食菌藻",
            tip: `摄食绿藻、红藻或蓝细菌，自身血量 +${fmtHp(algaeHeal)}；菌藻血量无穷大，永不减少。`,
            color: "emerald",
            needsTarget: true,
            validTargets: algaeIds,
            enabled: !this.runState.playerActedTypes.has("animal_prey")
          },
          {
            type: "compete",
            label: "种间竞争",
            tip: "与太阳女神螺或三叶虫掷标准六面骰比大小：平局各 -1；大者 -0.5，小者 -1.5。",
            color: "danger",
            needsTarget: true,
            validTargets: herbNeighbors,
            enabled: herbNeighbors.length > 0 && !this.runState.playerActedTypes.has("compete")
          },
          {
            type: "symbiosis_facultative",
            label: "兼性互利共生",
            tip: "需对方同意。每回合开始双方各 +0.5 血；一方退场时另一方 -2 血；互攻即解除。",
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

        if (actType === "end_turn") break;

        if (actType === "animal_prey") {
          const target = this.game.players[targetId] || this.game.players[6];
          me.hp = clampHp(me.hp + algaeHeal);
          this._markFed(me);
          this.runState.playerActedTypes.add("animal_prey");
          this.runState.playerActionsLeft -= 1;
          this._addLog(`你(昆明鱼) 捕食 ${target.name}（血量 +${fmtHp(algaeHeal)} → ${fmtHp(me.hp)}；${target.name} 血量仍为 ∞）`, "heal");
          this._emitPredation(me.pid, target.pid, `摄食菌藻 +${fmtHp(algaeHeal)}`, "heal");
          this._pushState(false);
          await this._sleep(420);
        } else if (actType === "compete") {
          const target = this.game.players[targetId];
          if (target && target.alive) {
            this.runState.playerActedTypes.add("compete");
            this.runState.playerActionsLeft -= 1;
            this.runState.playerCompeteCount += 1;
            this.runState.lastCompeteRound = roundNum;
            if (roundNum === 1) this.runState.r1DidCompete = true;

            // 严格遵守标准六面骰，严禁暗改骰子
            const myRoll = Math.floor(Math.random() * 6) + 1;
            const oppRoll = Math.floor(Math.random() * 6) + 1;
            const extraWear = this.runState.camNicheTrait === "myomere_fin" ? 0.5 : 0;
            this._breakFacultative(me, target);
            if (myRoll === oppRoll) {
              me.hp = clampHp(me.hp - (1 + extraWear));
              target.hp = clampHp(target.hp - 1);
              this._addLog(`🎲 种间竞争平局（${myRoll} vs ${oppRoll}）：你 -${fmtHp(1 + extraWear)} → ${fmtHp(me.hp)}，${target.name} -1 → ${fmtHp(target.hp)}`, "dmg");
            } else if (myRoll > oppRoll) {
              me.hp = clampHp(me.hp - (0.5 + extraWear));
              target.hp = clampHp(target.hp - 1.5);
              this._addLog(`🎲 种间竞争占优（${myRoll} vs ${oppRoll}）：你 -${fmtHp(0.5 + extraWear)} → ${fmtHp(me.hp)}，${target.name} -1.5 → ${fmtHp(target.hp)}`, "dmg");
            } else {
              me.hp = clampHp(me.hp - (1.5 + extraWear));
              target.hp = clampHp(target.hp - 0.5);
              this._addLog(`🎲 种间竞争落败（${myRoll} vs ${oppRoll}）：你 -${fmtHp(1.5 + extraWear)} → ${fmtHp(me.hp)}，${target.name} -0.5 → ${fmtHp(target.hp)}`, "dmg");
            }
            this._emitCompetition(me.pid, target.pid, `种间竞争 ${myRoll}:${oppRoll}`, myRoll, oppRoll);
            this._checkNpcWithdraw(target);
            this._pushState(false);
            await this._sleep(1000);
            if (me.hp <= 0) {
              me.alive = false;
              me.deathRound = roundNum;
              this._loseFacultativePartner(me);
              this._pushState(false);
              this._showFailureScreen(this._resolveCambrianFailureReason("compete"), false);
              return;
            }
          }
        } else if (actType === "symbiosis_facultative") {
          if (!symTargets.includes(targetId)) continue;
          this.runState.playerActionsLeft -= 1;
          const target = this.game.players[targetId];
          if (global.GameIds ? global.GameIds.isCarnivore(target) : target.role === "食肉动物") {
            const acceptLabel = `${target.name} 热情同意了你的兼性互利共生邀请……`;
            this._addLog(`🤝 ${acceptLabel}`, "heal");
            this._emitAction(me.pid, target.pid, "symbiosis", "bond", "共生邀请已同意！", null, null, "symbiosis_facultative");
            this._pushState(false);
            await this._sleep(900);
            if (!this.active) return;

            me.hp = 0;
            me.alive = false;
            me.deathRound = roundNum;
            target.hp = clampHp(target.hp + 2);
            this._loseFacultativePartner(me);
            this._addLog(`⚠ 鸿门宴！${target.name} 根本没打算共生——等你游到嘴边，它顺口就把 你(昆明鱼) 吞了下去！`, "dmg");
            this._emitAction(target.pid, me.pid, "attack", "sword", "鸿门宴！", "stealth_ambush");
            this._shakeBoard();
            safeSound("extinct");
            this._pushState(false);
            await this._sleep(950);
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
          await this._sleep(850);
        }
      }

      this.game.myPrompt = null;
      this._pushState(false);
    },

    // ========================================================================
    // 终局判定：正史全对解锁奥陶纪；非正史通关触发「演化奇迹」（不解锁下一关）
    // ========================================================================
    async _resolveCambrianEnding() {
      const c1 = this.runState.camSupportTrait;
      const c2 = this.runState.camNicheTrait;
      if (c1 === "notochord" && c2 === "myomere_fin") {
        await this._triggerVictory();
        return;
      }
      let miracleId = "miracle_limosaccula";
      if (c1 === "mucous_coat" && c2 === "myomere_fin") miracleId = "miracle_mucochorda";
      else if (c1 === "notochord" && c2 === "benthic_burrow") miracleId = "miracle_arenamyllus";
      const miracle = (this.level.miracles || []).find(m => m.id === miracleId) || this.level.miracles[0];
      this._addLog(`✨ 演化奇迹达成！平行新物种【${miracle.speciesName}】逆势挺过寒武纪！`, "heal");
      this._pushState(false);
      this._showMiracleVictoryScreen(miracle, {
        chapterId: "cambrian",
        scene: "habitat",
        replayLabel: "重温寒武纪（挑战正史）",
        onReplay: () => this.startCambrian(true)
      });
    },

    async _triggerVictory() {
      this.runState.notochordUpgraded = true;
      this.ledger.cambrian_cleared = true;
      const ch = getChapterLedger(this.ledger, "cambrian");
      ch.cleared = true;
      if (!this.ledger.unlocked_traits.includes("primitive_spine")) {
        this.ledger.unlocked_traits.push("primitive_spine");
      }
      global.Platform?.unlockAchievement?.("ACH_CAMBRIAN_CLEAR");
      saveLedger(this.ledger);
      this._refreshLobbyChapters();

      const me = this.game.players[this.level.playerPid];
      me.traits = [{ id: "primitive_spine", name: "原始脊椎", desc: "由脊索进化升级而来，将继承至下一地质年代。" }];
      this._addLog("🏆 寒武纪正史通关！进化特征【脊索】正式升级为【原始脊椎】，奥陶纪浅海已解锁！", "heal");
      this._pushState(false);
      safeSound("win");

      const v = this.level.copy.victory;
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
            ${buildScienceBoxHtml(v.scienceTitle, v.scienceBody, false)}
            <div class="mt-2.5 p-2 rounded-lg bg-black/30 border border-amber-400/25 text-[11px] text-amber-100/90">
              📜 寒武纪演化日志已更新：历经 ${this.ledger.cambrian_attempts} 次自然选择试错，这条 3 厘米的小鱼终于带着【原始脊椎】游向了奥陶纪的晨光。
            </div>
          </div>
          <div class="sc-cinema-footer flex items-center justify-end gap-2 flex-wrap">
            <button type="button" id="sc-win-ledger" class="px-3.5 py-2 rounded-xl bg-amber-950/75 hover:bg-amber-900 text-amber-200 border border-amber-400/35 text-xs font-semibold transition">📜 查看演化日志</button>
            <button type="button" id="sc-win-replay" class="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sky-100 text-xs font-semibold transition">重温寒武纪</button>
            <button type="button" id="sc-win-exit" class="sc-lobby-btn-primary px-5 py-2 rounded-xl text-sm font-bold">返回大厅</button>
          </div>
        </div>
      `);

      document.getElementById("sc-win-ledger").onclick = () => {
        safeSound("click");
        this.exit();
        this.openLedger("cambrian");
      };
      document.getElementById("sc-win-replay").onclick = () => {
        safeSound("click");
        this._hideCinema();
        this.startCambrian(false);
      };
      document.getElementById("sc-win-exit").onclick = () => {
        safeSound("click");
        this.exit();
      };
    }
  });

  Shared.registerChapter({
    id: "cambrian",
    dlcId: null,
    bgmTrack: "cambrian",
    parasiteHighHpLock: true,
    level: cambrian,
    portraits: global.CAMBRIAN_PORTRAITS || {},
    traitIcons: {
      mucous_coat: MUCOUS_COAT_ICON,
      myomere_fin: MYOMERE_FIN_ICON,
      benthic_burrow: BURROW_ICON
    },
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
      playerCompeteCount: 0,
      lastCompeteRound: -1,
      r2NoRepro: false,
      camSupportTrait: null,
      camNicheTrait: null,
      firstWrongCp: null,
      notochordAwakened: false,
      notochordUpgraded: false,
      r6AmbushArmed: false,
      r9SymbiosisResolved: false,
      nonCarnSymbiosisAttempts: 0
    }),
    onBeginMatch: (engine) => {
      engine._addLog("=== 寒武纪 5.18 亿年前 澄江浅海 ===", "round");
      engine._addLog("你作为尚未分化出成型骨骼的原始昆明鱼诞生，必须在实战威胁中选择演化方向。", "info");
      engine._addLog("绿藻、红藻与蓝细菌血量为无穷大，永远无法被灭绝。", "info");
      engine._emitBanner("era", "寒武纪 澄江浅海", "原始脊索血脉初生", "目标：在实战中完成演化抉择，存活满 10 个回合");
      engine._pushState(true);
      warmArt(art.predators);
      warmArt(art.fossil);
      engine._runRound(1);
    },
    getGoalText: (engine) => `目标：存活满 ${engine.level.maxRounds} 回合（当前第 ${engine.game.roundNum}/${engine.level.maxRounds} 回合）`,
    getBarTraitState: (engine) => {
      const me = engine.game.players[engine.level.playerPid];
      const count = (me?.traits || []).length;
      const upgraded = engine.runState.notochordUpgraded;
      return {
        iconKey: upgraded ? "cam_spine" : `cam_t_${count}_${engine.runState.camSupportTrait || "none"}`,
        iconHtml: upgraded ? SPINE_ICON : (engine.runState.camSupportTrait === "mucous_coat" ? MUCOUS_COAT_ICON : NOTOCHORD_ICON),
        text: engine.awaitingNotochordClick
          ? "点击启动：脊索闪避！"
          : (upgraded ? "进化特征：原始脊椎" : (count ? `进化特征(${count}) · 点击查看` : "进化特征：尚未分化")),
        urgent: Boolean(engine.awaitingNotochordClick)
      };
    },
    getIntroTraitIcon: () => NOTOCHORD_ICON,
    decorateCard: (engine, p, card) => {
      if (!p.isSelf || !card._parts.attrs) return false;
      const row = engine._renderStandardTraitRow(p, card);
      if (row) {
        row.querySelector("[data-sc-trait='脊索']")?.classList.toggle("sc-trait-urgent", Boolean(engine.awaitingNotochordClick));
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
      const isR9Sym = retryMode === "r9_symbiosis";
      const recCp = isR9Sym
        ? "r9_symbiosis"
        : ((retryMode === "cp_c1" || retryMode === "cp_c2") ? retryMode : (engine.runState.firstWrongCp || null));

      // 严格按回合先后顺序排列：第 2 回合末 -> 第 5 回合末 -> 第 9 回合
      if (engine.checkpoints.cp_c1) {
        const isRec = recCp === "cp_c1";
        retryButtons.push({
          label: isRec ? "回到第 2 回合末重选演化（推荐）" : "回到第 2 回合末重选演化",
          primary: isRec,
          onClick: () => engine._resumeCambrianCheckpoint("cp_c1")
        });
      }
      if (engine.checkpoints.cp_c2) {
        const isRec = recCp === "cp_c2";
        retryButtons.push({
          label: isRec ? "回到第 5 回合末重选演化（推荐）" : "回到第 5 回合末重选演化",
          primary: isRec,
          onClick: () => engine._resumeCambrianCheckpoint("cp_c2")
        });
      }
      if (engine.r9SymbiosisCheckpoint) {
        const isRec = recCp === "r9_symbiosis";
        retryButtons.push({
          label: isRec ? "回到第 9 回合重选共生（推荐）" : "回到第 9 回合重选共生",
          primary: isRec,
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
        logSummary: `📜 演化日志已记录：第 ${engine.ledger.cambrian_attempts} 次寒武纪试错`,
        retryButtons
      };
    },
    start: (campaign, skipIntro = false) => campaign.startCambrian(skipIntro),
    readArchive: ledger => {
      const ch = getChapterLedger(ledger, "cambrian");
      const eggOpts = [
        ...cambrian.choices.c1_support.options.filter(o => o.role === "egg").map(o => ({ ...o, qNum: 1 })),
        ...cambrian.choices.c2_niche.options.filter(o => o.role === "egg").map(o => ({ ...o, qNum: 2 }))
      ];
      const allChoices = eggOpts.map(opt => ({
        key: `${opt.qNum}${opt.key}`,
        label: opt.label,
        deathTitle: opt.deathTitle,
        unlocked: (ch.choices || []).includes(opt.id) || (opt.id === "egg_eat_mud" && (ledger.cambrian_turbidity_deaths || []).length > 0)
      }));
      const collected = allChoices.filter(c => c.unlocked);
      const miracles = (cambrian.miracles || []).map(m => ({
        ...m,
        unlocked: (ch.miracles || []).includes(m.id)
      }));
      return {
        attempts: ledger.cambrian_attempts,
        cleared: Boolean(ledger.cambrian_cleared),
        allChoices,
        collected,
        totalChoices: allChoices.length,
        choiceTitle: "寒武纪 错误选项图鉴",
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
          },
          {
            title: "浊流中的泥塑标本",
            unlocked: (ch.notes || []).includes("cam_turbidity_buried"),
            text: "在第 4 回合海底浊流冲击下未能挣脱，直接被封进了澄江页岩。"
          },
          {
            title: "被蠕虫吸干的胖小鱼",
            unlocked: (ch.notes || []).includes("cam_parasite_drained"),
            text: "被原始寄生蠕虫盯上后一直没清理，最终失血出局。"
          },
          {
            title: "滑得过小咬，滑不过伏击",
            unlocked: (ch.notes || []).includes("cam_mucous_snapped"),
            text: "选了增厚胶质外膜却在掠食者突袭下未能脱身。"
          },
          {
            title: "地盘没抢过三叶虫",
            unlocked: (ch.notes || []).includes("cam_burrow_squeezed"),
            text: "底栖钻沙或与带壳邻居硬耗，反倒被挤出了生态位。"
          }
        ],
        miracles,
        traitHint: "正史通关后收藏原始脊椎。",
        traits: ledger.cambrian_cleared ? ["primitive_spine"] : []
      };
    }
  });
})(window);
