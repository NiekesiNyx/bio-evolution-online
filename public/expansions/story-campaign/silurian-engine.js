// ============================================================================
// 《竞生岛》单机剧情战役 第三关：志留纪乐园（扬子古海）状态机模块（2.0 演化博弈版）
// 路径：public/expansions/story-campaign/silurian-engine.js
// ============================================================================

(function (global) {
  "use strict";

  const Shared = global.StoryCampaignShared;
  const StoryCampaign = global.StoryCampaign;
  const silurian = global.SILURIAN_LEVEL_3;
  if (!Shared || !StoryCampaign || !silurian) return;

  const {
    AI_CARNIVORE_MS,
    AI_PARASITE_RESULT_MS,
    saveLedger,
    getChapterLedger,
    copyRunState,
    clampHp,
    safeSound,
    JAW_ICON,
    FIN_ICON,
    buildSceneHtml,
    buildScienceBoxHtml,
    buildChoiceOptionHtml
  } = Shared;

  const silArt = silurian.art || {};

  function rollD6() {
    return 1 + Math.floor(Math.random() * 6);
  }

  Object.assign(StoryCampaign, {
    startSilurian(skipIntro = false) {
      if (!global.SILURIAN_LEVEL_3) return;
      this._prepareChapterStart("silurian");
      this.silurianCheckpoints = {};
      this.ledger.silurian_attempts = (this.ledger.silurian_attempts || 0) + 1;
      const ch = getChapterLedger(this.ledger, "silurian");
      ch.attempts = (ch.attempts || 0) + 1;
      saveLedger(this.ledger);

      this.runState.silWave1Pool = JSON.parse(JSON.stringify(this.level.replacementPools.herbivoreWave1));
      this.runState.silWave2Pool = JSON.parse(JSON.stringify(this.level.replacementPools.herbivoreWave2));
      this.runState.silCarnPool = JSON.parse(JSON.stringify(this.level.replacementPools.carnivoreWave1));
      this.runState.silRivalExhausted = false;
      this.runState.silAmbushW2Species = new Set();
      this.runState.silPreyFailShown = false;
      this.runState.silCompeteFailShown = false;
      this.runState.silR8WarningShown = false;
      this.runState.silEarlyCompeteCount = 0;
      this.runState.silBossWarned = false;
      this.runState.silBossEnraged = false;

      this.runState.silR4Pick = null;
      this.runState.silR7Pick = null;
      this.runState.silR10Pick = null;
      this.runState.silR10DiscardWrong = false;
      this.runState.silDiscardedCore = false;
      this.runState.silFirstWrongCp = null;

      this.runState.silHasTeeth = false;
      this.runState.silHasSpine = false;
      this.runState.silHasThickArmor = false;
      this.runState.silHasMyelin = false;
      this.runState.silHasElectro = false;
      this.runState.silHasCartilage = false;
      this.runState.silKeptArmorAfterR10 = false;
      this.runState.silR10Done = false;
      this.runState.silAmbushUnlocked = false;
      this.runState.silEverUsedAmbush = false;
      this.runState.silWrongBuildReason = null;
      this.runState.silDeathCause = null;
      this.runState.silFirstAmbushShown = false;
      this.runState.silRivalWeakShown = false;
      this.runState.silLastAmbushRound = -99;
      this.runState.silAmbushArmed = null; // { targetId, targetSpecies, activeRound }
      this.runState.silLastReproByPid = {};
      this.runState.silPendingReproByPid = {};
      this.runState.silParasiteCd = 0;

      this.game = this._buildFreshGame();
      this.game.players.forEach((p, i) => {
        p.wave = this.level.roster[i].wave || 0;
        p.callout = this.level.roster[i].callout || null;
      });
      document.getElementById("sc-turbidity-backdrop")?.classList.add("hidden");
      document.getElementById("sc-notochord-cta")?.classList.add("hidden");

      if (skipIntro) {
        this._beginMatch();
      } else {
        this._playSilurianPreIntro(0);
      }
    },

    _playSilurianPreIntro(idx) {
      const slides = this.level.preIntroSlides;
      if (idx >= slides.length) {
        this._runSilurianReincarnation();
        return;
      }
      const s = slides[idx];
      safeSound("click");
      this._showCinemaHtml(`
        <div class="sc-cinema-stage">
          <div class="sc-cinema-header flex items-center justify-between gap-2">
            <span class="text-[11px] font-bold tracking-[0.14em] uppercase text-sky-300">${escapeHtml(s.kicker)}</span>
            <button type="button" id="sc-intro-skip" class="text-[11px] px-2.5 py-1 rounded-lg bg-white/8 hover:bg-white/15 text-slate-300 transition">跳过开场</button>
          </div>
          ${buildSceneHtml(s.scene)}
          <div class="sc-cinema-body">
            <h2 class="text-lg sm:text-xl font-bold text-[#fbf4e4] font-serif-title">${escapeHtml(s.title)}</h2>
            <p class="mt-2.5 text-sm sm:text-base text-[#e6f0ed] leading-relaxed whitespace-pre-line">${escapeHtml(s.body)}</p>
          </div>
          <div class="sc-cinema-footer flex items-center justify-between gap-2">
            <span class="text-[11px] text-slate-400">志留纪序幕 ${idx + 1} / ${slides.length}</span>
            <button type="button" id="sc-intro-next" class="sc-lobby-btn-primary px-5 py-2 rounded-xl text-sm font-bold">${escapeHtml(s.btnText)}</button>
          </div>
        </div>
      `);
      document.getElementById("sc-intro-skip").onclick = () => {
        safeSound("click");
        this._beginMatch();
      };
      document.getElementById("sc-intro-next").onclick = async () => {
        safeSound("click");
        if (idx === 0) {
          this._hideCinema();
          await this._playSilurianExtinctShock();
          if (!this.active) return;
        }
        this._playSilurianPreIntro(idx + 1);
      };
    },

    _runSilurianReincarnation() {
      const rc = this.level.reincarnation;
      safeSound("event");
      this._showCinemaHtml(`
        <div class="sc-cinema-stage">
          ${buildSceneHtml("sil_paradise")}
          <div class="sc-cinema-body">
            <div class="text-[11px] font-bold tracking-[0.14em] uppercase text-amber-300">${escapeHtml(rc.kicker)}</div>
            <h2 class="text-lg sm:text-xl font-bold text-[#fff5dd] font-serif-title mt-1">${escapeHtml(rc.title)}</h2>
            <p class="mt-2 text-xs sm:text-sm text-[#e6f0ed] leading-relaxed">${escapeHtml(rc.body)}</p>
            <div class="mt-3 grid grid-cols-1 gap-2">
              ${rc.choices.map(c => buildChoiceOptionHtml(c, "data-reinc-key")).join("")}
            </div>
          </div>
        </div>
      `);
      document.querySelectorAll("[data-reinc-key]").forEach(btn => {
        btn.onclick = () => {
          const picked = rc.choices.find(c => c.key === btn.dataset.reincKey);
          if (!picked) return;
          if (picked.outcome === "correct") {
            safeSound("heal");
            this._playSilurianPostIntro(0);
          } else {
            const ch = getChapterLedger(this.ledger, "silurian");
            if (picked.id && !ch.choices.includes(picked.id)) {
              ch.choices.push(picked.id);
            }
            if (!this.ledger.silurian_reincarnation_deaths.includes(picked.key)) {
              this.ledger.silurian_reincarnation_deaths.push(picked.key);
            }
            saveLedger(this.ledger);
            this._showFailureScreen({
              kicker: `投胎分支彩蛋 选项 ${picked.key}`,
              title: picked.deathTitle,
              body: picked.deathBody,
              scienceTitle: picked.scienceTitle,
              scienceBody: picked.scienceBody
            }, "reincarnation");
          }
        };
      });
    },

    _playSilurianPostIntro(idx) {
      const slides = this.level.postIntroSlides;
      if (idx >= slides.length) {
        this._beginMatch();
        return;
      }
      const s = slides[idx];
      safeSound("click");
      this._showCinemaHtml(`
        <div class="sc-cinema-stage">
          <div class="sc-cinema-header flex items-center justify-between gap-2">
            <span class="text-[11px] font-bold tracking-[0.14em] uppercase text-amber-300">${escapeHtml(s.kicker)}</span>
            <button type="button" id="sc-intro-skip" class="text-[11px] px-2.5 py-1 rounded-lg bg-white/8 hover:bg-white/15 text-slate-300 transition">直接开始</button>
          </div>
          ${buildSceneHtml(s.scene)}
          <div class="sc-cinema-body">
            <h2 class="text-lg sm:text-xl font-bold text-[#fbf4e4] font-serif-title">${escapeHtml(s.title)}</h2>
            <p class="mt-2.5 text-xs sm:text-sm text-[#e6f0ed] leading-relaxed whitespace-pre-line">${escapeHtml(s.body)}</p>
            ${(s.scienceTitle || s.scienceBody) ? buildScienceBoxHtml(s.scienceTitle, s.scienceBody, false) : ""}
          </div>
          <div class="sc-cinema-footer flex items-center justify-between gap-2">
            <span class="text-[11px] text-slate-400">战前简报 ${idx + 1} / ${slides.length}</span>
            <button type="button" id="sc-intro-next" class="sc-lobby-btn-primary px-5 py-2 rounded-xl text-sm font-bold">${escapeHtml(s.btnText)}</button>
          </div>
        </div>
      `);
      document.getElementById("sc-intro-skip").onclick = () => {
        safeSound("click");
        this._beginMatch();
      };
      document.getElementById("sc-intro-next").onclick = () => {
        safeSound("click");
        this._playSilurianPostIntro(idx + 1);
      };
    },

    _silKillPlayer(target) {
      if (!target || !target.alive) return;
      target.alive = false;
      target.hp = 0;
      target.deathRound = this.game.roundNum;
      if (target.facultativePartnerId != null) {
        const partner = this.game.players[target.facultativePartnerId];
        target.facultativePartnerId = null;
        if (partner && partner.alive) {
          partner.facultativePartnerId = null;
          partner.hp = clampHp(partner.hp - 2);
          this._addLog(`💔 ${target.name} 出局，兼性互利共生伙伴 ${partner.name} 受到 -2 血冲击（→ ${fmtHp(partner.hp)}）！`, "danger");
          if (partner.hp <= 0) this._silKillPlayer(partner);
        }
      }
      for (const other of this.game.players) {
        if (other.alive && other.role === target.role && other.pid !== target.pid) {
          const hadCompete = (other.competedWith || []).includes(target.pid);
          const gain = hadCompete ? 2 : 1;
          other.hp = clampHp(other.hp + gain);
          this._addLog(`✨ 竞争释放：${target.name} 出局，同阵营 ${other.name} 血量 +${gain}（→ ${fmtHp(other.hp)}）！`, "heal");
        }
      }
    },

    // 标准 6 面骰种间竞争结算（绝不暗改骰子点数，仅按显性生理特征结算 0.5 步长额外冲击/缓冲）
    _silResolveCarnivoreCompete(me, rival, playerInitiated, tagPrefix = "种间竞争") {
      const pRoll = rollD6();
      const rRoll = rollD6();
      me.competedWith.push(rival.pid);
      rival.competedWith.push(me.pid);

      let pLoss = 1.0;
      let rLoss = 1.0;
      if (pRoll > rRoll) {
        pLoss = 0.5;
        rLoss = 1.5;
      } else if (pRoll < rRoll) {
        pLoss = 1.5;
        rLoss = 0.5;
      }

      const preR10 = !this.runState.silR10Done;
      const preR10SizeGap = preR10 && !this.runState.silHasThickArmor;
      const notes = [];

      // R10 成长前：霸主凭借体格优势，无论谁发起竞争，打平或玩家获胜时对手均少扣 0.5 血
      if (preR10 && pRoll >= rRoll) {
        rLoss = Math.max(0.5, rLoss - 0.5);
        notes.push("霸主体格优势减伤0.5");
      }
      if (preR10SizeGap && pRoll <= rRoll) {
        pLoss += 0.5;
        notes.push("3厘米体格悬殊额外-0.5");
      }
      if (this.runState.silHasThickArmor) {
        if (pRoll === rRoll) {
          pLoss = Math.max(0.5, pLoss - 0.5);
          notes.push("厚重骨甲减伤0.5");
        } else if (!preR10 && pRoll > rRoll) {
          rLoss += 0.5;
          notes.push("厚重颌板重击对手+0.5");
        }
      } else if (this.runState.silKeptArmorAfterR10 && pRoll === rRoll) {
        pLoss = Math.max(0.5, pLoss - 0.5);
        notes.push("留甲缓冲0.5");
      }
      if (this.runState.silHasCartilage && !this.runState.silHasThickArmor && pRoll > rRoll) {
        rLoss += 0.5;
        notes.push("多排替换齿撕咬+0.5");
      }
      if (this.runState.silAmbushUnlocked && pRoll > rRoll) {
        rLoss += 0.5;
        notes.push("灵活偶鳍精准突刺+0.5");
      }

      me.hp = clampHp(me.hp - pLoss);
      rival.hp = clampHp(rival.hp - rLoss);

      const noteStr = notes.length ? `（${notes.join("，")}）` : "";
      if (playerInitiated) {
        this._emitCompetition(me.pid, rival.pid, `${tagPrefix} (${pRoll} vs ${rRoll})`, pRoll, rRoll);
        this._addLog(`🎲 你对 ${rival.name} 发起${tagPrefix}（${pRoll} vs ${rRoll}）${noteStr}，你 -${fmtHp(pLoss)} → ${fmtHp(me.hp)}，对手 -${fmtHp(rLoss)} → ${fmtHp(rival.hp)}`, pRoll >= rRoll ? "heal" : "danger");
      } else {
        this._emitCompetition(rival.pid, me.pid, `${tagPrefix} (${rRoll} vs ${pRoll})`, rRoll, pRoll);
        this._addLog(`🎲 ${rival.name} 向你发起${tagPrefix}（${rRoll} vs ${pRoll}）${noteStr}，你 -${fmtHp(pLoss)} → ${fmtHp(me.hp)}，对手 -${fmtHp(rLoss)} → ${fmtHp(rival.hp)}`, pRoll > rRoll ? "heal" : "danger");
      }

      if (rival.hp <= 0) this._silKillPlayer(rival);
      if (me.hp <= 0) { if (!this.runState.silDeathCause && rival.wave === 1) this.runState.silDeathCause = "rival"; this._silKillPlayer(me); }
      return { pRoll, rRoll, pLoss, rLoss };
    },

    // 计算非正史构型对 Wave 2 超级食草动物的正面捕食命中率与伤害/回血（全 0.5 步长）
    _silGetWave2FrontalProfile() {
      const rs = this.runState;
      const wrongR4 = rs.silR4Pick !== "teeth_spine";
      const wrongR7 = rs.silR7Pick !== "myelin_nostrils";
      const wrongR10Pick = rs.silR10Pick !== "fins_bladder_neck";
      const discardedCore = Boolean(rs.silDiscardedCore);
      const keptArmorOnly = !wrongR4 && !discardedCore && Boolean(rs.silKeptArmorAfterR10);
      const devCount = (wrongR4 ? 1 : 0) + (wrongR7 ? 1 : 0) + (wrongR10Pick ? 1 : 0) + (discardedCore ? 1 : 0) + (keptArmorOnly ? 1 : 0);

      if (devCount >= 3 || discardedCore) {
        return { hitProb: 0.20, dmg: 1.0, heal: 1.0 };
      }
      if (devCount === 2) {
        return { hitProb: 0.22, dmg: 1.0, heal: 1.0 };
      }
      if (wrongR7) {
        return { hitProb: 0.26, dmg: 1.5, heal: 1.0 };
      }
      if (wrongR10Pick) {
        return { hitProb: 0.26, dmg: 1.5, heal: 1.0 };
      }
      if (wrongR4) {
        return { hitProb: 0.29, dmg: 1.5, heal: 1.0 };
      }
      return { hitProb: 0.27, dmg: 1.0, heal: 1.0 };
    },

    _silPickReplacementSpec(p, roundNum) {
      if (global.GameIds ? global.GameIds.isHerbivore(p) : p.role === "食草动物") {
        if (roundNum >= 10 && this.runState.silWave2Pool.length) return this.runState.silWave2Pool.shift();
        if (roundNum < 10 && this.runState.silWave1Pool.length) return this.runState.silWave1Pool.shift();
        if (this.runState.silWave2Pool.length) return this.runState.silWave2Pool.shift();
      } else if ((global.GameIds ? global.GameIds.isCarnivore(p) : p.role === "食肉动物") && !p.isSelf) {
        if (this.runState.silCarnPool.length) return this.runState.silCarnPool.shift();
      }
      return null;
    },

    async _silProcessReplacements(roundNum) {
      for (const p of this.game.players) {
        if (p.isSelf || (global.GameIds ? !global.GameIds.isAnimal(p) : (p.role === "植物" || p.role === "寄生虫"))) continue;
        const isCritical = p.alive && p.hp <= 1.5;
        const canReplace = (!p.alive || isCritical) && (
          ((global.GameIds ? global.GameIds.isHerbivore(p) : p.role === "食草动物") && ((roundNum < 10 && p.wave === 0 && this.runState.silWave1Pool.length) || (roundNum >= 10 && p.wave < 2 && this.runState.silWave2Pool.length) || (!p.alive && (this.runState.silWave1Pool.length || this.runState.silWave2Pool.length)))) ||
          ((global.GameIds ? global.GameIds.isCarnivore(p) : p.role === "食肉动物") && p.wave === 0 && this.runState.silCarnPool.length)
        );
        if (!canReplace) continue;

        const nextSpec = this._silPickReplacementSpec(p, roundNum);
        if (!nextSpec) continue;

        if (p.alive) {
          this._addLog(`⚔ 生态演替：${p.name} 生命降至 ${fmtHp(p.hp)} 血，场外更进化的 ${nextSpec.name} 发起种间竞争将其击败取代！`, "round");
          this._pushState(false);
          await this._playOffboardReplacementAnimation(p, nextSpec);
          if (!this.active) return;
          this._silKillPlayer(p);
          this._pushState(false);
          await this._sleep(500);
        } else {
          this._addLog(`🌊 生态位替补：新物种 ${nextSpec.name} 接管了 ${p.name} 留下的空位！`, "round");
          await this._sleep(500);
        }

        if (this.runState.silAmbushArmed && this.runState.silAmbushArmed.targetId === p.pid) {
          this.runState.silAmbushArmed = null;
          this._addLog(`💨 你潜行锁定的目标 ${p.name} 已被生态演替取代，潜行伏击蓄力随之失效。`, "info");
        }

        p.name = nextSpec.name;
        p.species = nextSpec.species;
        p.emoji = nextSpec.emoji;
        p.talent = nextSpec.talent;
        p.taxonomicGroup = nextSpec.taxonomicGroup;
        p.hp = nextSpec.hp;
        p.maxHp = nextSpec.maxHp || 6;
        p.alive = true;
        p.deathRound = null;
        p.wave = nextSpec.wave;
        p.attributes = [...nextSpec.attributes];
        p.callout = nextSpec.callout;
        p.fedThisRound = false;
        p.roundsSinceFed = 0;
        p.competedWith = [];
        p.facultativePartnerId = null;
        this.runState.silLastReproByPid[p.pid] = -99;
        this.runState.silPendingReproByPid[p.pid] = -1;

        this._pushState(false);
        await this._sleep(400);
        await this._showCardCalloutQueue([{
          pid: p.pid,
          name: p.name,
          emoji: p.emoji,
          badge: p.callout?.badge || "新替补登场",
          traits: p.callout?.traits || [],
          desc: p.callout?.desc || p.talent
        }]);
        if (!this.active) return;
      }

      if (!this.game.players[1].alive && this.runState.silCarnPool.length === 0) {
        this.runState.silRivalExhausted = true;
      }
    },

    async _runSilurianRound(roundNum) {
      if (!this.active) return;
      this.game.roundNum = roundNum;
      for (const p of this.game.players) p.fedThisRound = false;

      if (roundNum > 1) {
        this._addLog(`=== 第 ${roundNum} / ${this.level.maxRounds} 回合 ===`, "round");
      }

      // 1. 回合初：生态位替补 + 繁殖结算
      await this._silProcessReplacements(roundNum);
      if (!this.active) return;

      for (const p of this.game.players) {
        if (p.alive && this.runState.silPendingReproByPid[p.pid] === roundNum) {
          p.hp = clampHp(p.hp + 2);
          this.runState.silPendingReproByPid[p.pid] = -1;
          this._addLog(`🐣 ${p.name} 繁殖完成，血量 +2（→ ${fmtHp(p.hp)}）`, "heal");
        }
      }
      this._pushState(false);

      // R1 开局：非遮挡箭头文本框逐个介绍初始角色
      if (roundNum === 1) {
        await this._sleep(450);
        const introQueue = [0, 1, 2, 3, 4, 5, 6].map(pid => {
          const p = this.game.players[pid];
          return {
            pid: p.pid,
            name: p.name,
            emoji: p.emoji,
            badge: p.callout?.badge || p.role,
            traits: p.callout?.traits || [],
            desc: p.callout?.desc || p.talent
          };
        });
        await this._showCardCalloutQueue(introQueue);
        if (!this.active) return;
      }

      // 2. 第 1 顺位：角管虫（寄生虫）
      await this._runSilurianParasiteTurn(roundNum);
      if (!this.active || this._checkSilurianEnd()) return;

      // 3. 第 2 顺位：AI 食肉竞争者 → 玩家食肉
      await this._runSilurianRivalTurn(roundNum);
      if (!this.active || this._checkSilurianEnd()) return;

      await this._runSilurianPlayerTurn(roundNum);
      if (!this.active || this._checkSilurianEnd()) return;

      // 4. 第 3 顺位：食草动物
      await this._runSilurianHerbivoresTurn(roundNum);
      if (!this.active || this._checkSilurianEnd()) return;

      // 5. 回合末：饥饿扣血规则（连续 2 回合未成功捕食扣 1 血；高能耗神经/巡航特征额外 -0.5）
      for (const p of this.game.players.slice(1, 6)) {
        if (!p.alive) continue;
        if (!p.fedThisRound) {
          p.roundsSinceFed += 1;
          if (p.roundsSinceFed >= 2) {
            let starveDmg = 1.0;
            let extraNote = "";
            if (p.isSelf && (this.runState.silHasMyelin || this.runState.silHasCartilage)) {
              starveDmg = 1.5;
              extraNote = this.runState.silHasCartilage ? "（持续巡航高耗能）" : "（髓鞘高代谢维持）";
            }
            p.hp = clampHp(p.hp - starveDmg);
            this._addLog(`⚠ ${p.name} 连续 ${p.roundsSinceFed} 回合未成功捕食，因饥饿 -${fmtHp(starveDmg)} 血${extraNote}（→ ${fmtHp(p.hp)}）`, "danger");
            if (p.hp <= 0) this._silKillPlayer(p);
          }
        } else {
          p.roundsSinceFed = 0;
        }
      }
      this._pushState(false);
      await this._sleep(650);
      if (!this.active || this._checkSilurianEnd()) return;

      // 检查回合末生态演替
      await this._silProcessReplacements(roundNum);
      if (!this.active || this._checkSilurianEnd()) return;

      // 长吻麒麟鱼跌至残血时弹窗提醒收割
      const rival = this.game.players[1];
      if (roundNum >= 12 && rival.alive && rival.wave === 1 && rival.hp <= 3 && !this.runState.silRivalWeakShown) {
        this.runState.silRivalWeakShown = true;
        await this._showNarrativeModal(this.level.copy.rivalWeakModal);
        if (!this.active) return;
      }

      // 6. 特征演化里程碑与地质/生态剧变预警（R4 末、R7 末、R8 末预警、R10 末）
      if (roundNum === 4) {
        this._saveSilurianCheckpoint("sil_r4", 4, "第 4 回合演化前");
        const aliveAfter = await this._runSilurianMilestoneR4();
        if (!this.active || !aliveAfter) return;
      } else if (roundNum === 7) {
        this._saveSilurianCheckpoint("sil_r7", 7, "第 7 回合演化前");
        const aliveAfter = await this._runSilurianMilestoneR7();
        if (!this.active || !aliveAfter) return;
      } else if (roundNum === 8 && !this.runState.silR8WarningShown) {
        this.runState.silR8WarningShown = true;
        this.game.currentEvent = "扬子古海礁盘异动";
        this.game.currentEventDesc = "重装全颌盾皮鱼与超级食草动物大军即将压境";
        this._emitBanner("event", "礁盘暗流预警", "长吻麒麟鱼与重盾超级食草动物正在逼近", "提前做好第 9–10 回合的演替准备");
        this._pushState(false);
        await this._sleep(500);
        await this._showNarrativeModal(this.level.copy.r8ReefShiftWarning);
        if (!this.active) return;
      } else if (roundNum === 10) {
        this._saveSilurianCheckpoint("sil_r10", 10, "第 10 回合终极演化前");
        const aliveAfter = await this._runSilurianMilestoneR10();
        if (!this.active || !aliveAfter) return;
      }

      if (roundNum >= this.level.maxRounds) {
        this._triggerSilurianFailure(this.runState.silWrongBuildReason || "timeout");
        return;
      }

      this._runSilurianRound(roundNum + 1);
    },

    async _runSilurianParasiteTurn(roundNum) {
      const p = this.game.players[0];
      if (!p.alive) return;
      this.game.activePid = 0;
      if (this.runState.silParasiteCd > 0) this.runState.silParasiteCd -= 1;

      let host = p.finalHostId != null ? this.game.players[p.finalHostId] : null;
      if (!host || !host.alive || (this.runState.silParasiteCd === 0 && roundNum % 3 === 1)) {
        const cands = this.game.players.slice(1, 6).filter(a => a.alive && a.selfCleanImmuneRound !== roundNum);
        if (cands.length) {
          cands.sort((a, b) => b.hp - a.hp);
          p.finalHostId = cands[0].pid;
          host = cands[0];
          this.runState.silParasiteCd = 3;
          this._addLog(`🪱 角管虫执行宿主转换，盯上了高血量的 ${host.name}！`, "info");
        }
      }
      if (host && host.alive && host.selfCleanImmuneRound !== roundNum) {
        host.hp = clampHp(host.hp - 0.5);
        p.hp = clampHp(p.hp + 0.5);
        p.fedThisRound = true;
        this._emitPredation(0, host.pid, "寄生吸血 (-0.5)");
        this._addLog(`🪱 角管虫吸取 ${host.name} 生机 -0.5 血（→ ${fmtHp(host.hp)}）`, "danger");
        if (host.hp <= 0) { if (host.isSelf) this.runState.silDeathCause = "parasite"; this._silKillPlayer(host); }
      } else {
        p.hp = clampHp(p.hp - 1);
        this._addLog(`🪱 角管虫本回合未能吸血，饥饿 -1 血（→ ${fmtHp(p.hp)}）`, "info");
        if (p.hp <= 0) this._silKillPlayer(p);
      }
      this._pushState(false);
      await this._sleep(AI_PARASITE_RESULT_MS);
    },

    async _runSilurianRivalTurn(roundNum) {
      const rival = this.game.players[1];
      const me = this.game.players[this.level.playerPid];
      if (!rival.alive) return;
      this.game.activePid = rival.pid;

      // R9 若初代翼肢鲎仍在场，场外长吻麒麟鱼通过种间竞争将其取代
      if (roundNum === 9 && rival.wave === 0 && this.runState.silCarnPool.length) {
        rival.hp = Math.min(rival.hp, 1.5);
        await this._silProcessReplacements(roundNum);
        return;
      }

      // 前 3 回合若玩家尚未经历过与翼肢鲎的种间竞争，R3 由翼肢鲎主动发起标准 6 面骰交锋（含显性体格压制机制）
      if (roundNum === 3 && !this.runState.silCompeteFailShown && me.alive) {
        this.runState.silCompeteFailShown = true;
        this._silResolveCarnivoreCompete(me, rival, false, "种间竞争");
        this._pushState(false);
        await this._sleep(AI_CARNIVORE_MS);
        if (me.alive) {
          await this._showNarrativeModal(this.level.copy.firstCompeteFailModal);
        }
        return;
      }

      // K 策略（4 回合繁殖）
      const lastRep = this.runState.silLastReproByPid[rival.pid] ?? -99;
      if (rival.hp <= 2.5 && (roundNum - lastRep >= 4) && rival.roundsSinceFed === 0) {
        this.runState.silLastReproByPid[rival.pid] = roundNum;
        this.runState.silPendingReproByPid[rival.pid] = roundNum + 1;
        this._addLog(`🐣 ${rival.name} 执行繁殖（K策略冷却 4 回合），下回合初 +2 血。`, "info");
        this._emitAction(rival.pid, rival.pid, "heal", "cross", "繁殖 (+2)", "reproduce");
        this._pushState(false);
        await this._sleep(AI_CARNIVORE_MS);
        return;
      }

      // 正常捕食一只存活食草动物
      const herbs = this.game.players.slice(3, 6).filter(h => h.alive);
      if (herbs.length) {
        herbs.sort((a, b) => (a.wave - b.wave) || (a.hp - b.hp));
        const tgt = herbs[0];
        if (tgt.wave === 0) {
          const def = Math.random() < 0.2;
          if (def && Math.random() < 0.25) {
            this._emitAction(rival.pid, tgt.pid, "buff", "shield", "防御免伤");
            this._addLog(`🛡️ ${tgt.name} 防御成功，弹开了 ${rival.name} 的捕食！`, "info");
          } else {
            tgt.hp = clampHp(tgt.hp - 1);
            rival.hp = clampHp(rival.hp + 1);
            rival.fedThisRound = true;
            this._emitPredation(rival.pid, tgt.pid, "捕食 (-1)");
            this._addLog(`${rival.emoji}${rival.name} 捕食了 ${tgt.name}（自身 +1 → ${fmtHp(rival.hp)}，猎物 → ${fmtHp(tgt.hp)}）`, "attack");
          }
        } else if (tgt.wave === 1) {
          if (Math.random() < 0.45) {
            this._emitAction(rival.pid, tgt.pid, "buff", "shield", "厚壳防御免伤");
            this._addLog(`🛡️ ${tgt.name} 凭硬壳防御成功免伤，${rival.name} 捕食失败！`, "info");
          } else {
            tgt.hp = clampHp(tgt.hp - 1);
            rival.hp = clampHp(rival.hp + 1);
            rival.fedThisRound = true;
            this._emitPredation(rival.pid, tgt.pid, "捕食 (-1)");
            this._addLog(`${rival.emoji}${rival.name} 咬穿了 ${tgt.name}（自身 +1 → ${fmtHp(rival.hp)}，猎物 → ${fmtHp(tgt.hp)}）`, "attack");
          }
        } else {
          // 超级食草动物对重甲正面扑咬保持 80% 免伤
          if (Math.random() < 0.8) {
            this._emitAction(rival.pid, tgt.pid, "buff", "shield", "重盾防御免伤!");
            this._addLog(`🛡️ 超级食草动物 ${tgt.name} 发动防御并完全免伤，${rival.name} 正面扑空（捕食失败）！`, "info");
          } else {
            tgt.hp = clampHp(tgt.hp - 1);
            rival.hp = clampHp(rival.hp + 1);
            rival.fedThisRound = true;
            this._emitPredation(rival.pid, tgt.pid, "勉强擦伤");
            this._addLog(`${rival.name} 勉强擦伤了 ${tgt.name}（自身 +1 → ${fmtHp(rival.hp)}）`, "attack");
          }
        }
        if (tgt.hp <= 0) this._silKillPlayer(tgt);
      }

      // 被激怒的霸主每回合主动发起标准 6 面骰种间竞争反击；R11+ 若玩家未解锁潜行且对手血量健康，对手会择机发起公平竞争压迫
      const enragedAttack = this.runState.silBossEnraged && rival.alive && me.alive;
      const latePressureAttack = roundNum >= 11 && rival.alive && rival.wave === 1 && me.alive && !this.runState.silAmbushUnlocked && rival.hp >= 3.0 && Math.random() < 0.65;
      if (enragedAttack || latePressureAttack) {
        await this._sleep(550);
        this._silResolveCarnivoreCompete(me, rival, false, enragedAttack ? "震怒反击" : "种间竞争");
        if (!me.alive && enragedAttack && !this.runState.silWrongBuildReason) {
          this.runState.silWrongBuildReason = "enragedBossDeath";
        }
      }

      this._pushState(false);
      await this._sleep(AI_CARNIVORE_MS);
    },

    async _runSilurianPlayerTurn(roundNum) {
      const me = this.game.players[this.level.playerPid];
      if (!me.alive) return;
      this.game.activePid = me.pid;
      this.runState.playerActionsLeft = 3;
      this.runState.playerActedTypes = new Set();

      if (this.runState.silAmbushArmed) {
        const armed = this.runState.silAmbushArmed;
        const t = this.game.players[armed.targetId];
        const invalidTarget = !t || !t.alive || (armed.targetSpecies && t.species !== armed.targetSpecies);
        if (armed.activeRound < roundNum || invalidTarget) {
          this.runState.silAmbushArmed = null;
        }
      }
      const armedTarget = (this.runState.silAmbushArmed && this.runState.silAmbushArmed.activeRound === roundNum)
        ? this.game.players[this.runState.silAmbushArmed.targetId]
        : null;

      this._setHint(armedTarget && armedTarget.alive
        ? `潜行伏击已就绪！点击“捕食”并选中 ${armedTarget.name}，即可打出无视防御的致命一击！`
        : (roundNum === 1
          ? this.level.copy.r1Hint
          : `第 ${roundNum}/${this.level.maxRounds} 回合 K策略繁殖冷却 4 回合${this.runState.silAmbushUnlocked ? " 可使用潜行伏击" : ""}`));

      const lastRep = this.runState.silLastReproByPid[me.pid] ?? -99;
      const canRepro = (roundNum - lastRep >= 4);
      if (canRepro) {
        const openVal = await this._waitPrompt({
          pid: me.pid,
          kind: "opening",
          title: `第 ${roundNum} 回合 ${me.name}（K策略开局抉择）`,
          options: [
            { value: "reproduce", label: "繁殖 (+2血/下回合 冷却4回合)", color: "emerald", tip: "K策略掠食者每 4 回合才能繁殖一次；放弃本回合主动操作，下回合初血量 +2。" },
            { value: "skip", label: "进入主动操作", color: "default", tip: "进入本回合主动操作（捕食 / 潜行伏击 / 种间竞争 / 自我清洁）。" }
          ]
        });
        if (!this.active) return;
        if (openVal === "reproduce") {
          this.runState.silAmbushArmed = null;
          this.runState.silLastReproByPid[me.pid] = roundNum;
          this.runState.silPendingReproByPid[me.pid] = roundNum + 1;
          this._addLog(`🐣 你选择了繁殖（K策略冷却 4 回合），下回合初血量 +2。`, "heal");
          this._emitAction(me.pid, me.pid, "heal", "cross", "繁殖 (下回合+2)", "reproduce");
          this.game.myPrompt = null;
          this._pushState(false);
          await this._sleep(800);
          return;
        }
      }

      while (this.active && me.alive && this.runState.playerActionsLeft > 0) {
        const herbs = this.game.players.slice(3, 6).filter(h => h.alive).map(h => h.pid);
        const rival = this.game.players[1];
        const armedObj = this.runState.silAmbushArmed;
        const armedPlayer = armedObj ? this.game.players[armedObj.targetId] : null;
        const hasArmedNow = Boolean(armedObj && armedObj.activeRound === roundNum && armedPlayer?.alive && (!armedObj.targetSpecies || armedPlayer.species === armedObj.targetSpecies));
        const armedName = hasArmedNow ? this.game.players[this.runState.silAmbushArmed.targetId].name : "";
        const usedPred = this.runState.playerActedTypes.has("animal_prey");
        const canAmbush = this.runState.silAmbushUnlocked
          && (roundNum - this.runState.silLastAmbushRound >= 2)
          && !usedPred
          && !this.runState.playerActedTypes.has("stealth_ambush")
          && herbs.length > 0;

        const options = [
          {
            type: "animal_prey",
            label: hasArmedNow ? `捕食 (伏击${armedName}就绪)` : "捕食",
            tip: hasArmedNow
              ? `选择已锁定的 ${armedName} 触发潜行伏击爆发（-3 伤、自身 +2 血、无视防御与绝地反击）！`
              : "指定一只食草动物发起捕食。",
            color: "emerald",
            needsTarget: true,
            validTargets: herbs,
            enabled: herbs.length > 0 && !usedPred && !this.runState.playerActedTypes.has("stealth_ambush")
          },
          ...(this.runState.silAmbushUnlocked ? [{
            type: "stealth_ambush",
            label: "🥷 潜行伏击",
            tip: "放弃本回合捕食并锁定一只食草动物，下一回合亲自点击“捕食”选中该目标即可无视防御造成 3 伤、自身 +2 血（冷却 1 回合）。",
            color: "purple",
            needsTarget: true,
            validTargets: herbs,
            enabled: canAmbush
          }] : []),
          {
            type: "compete",
            label: "种间竞争",
            tip: "与另一位食肉动物掷标准 6 面骰比大小（平局各 -1；胜者 -0.5，败者 -1.5；特征可能带来显性重击或减伤）。淘汰对手触发竞争释放！",
            color: "danger",
            needsTarget: true,
            validTargets: rival.alive ? [rival.pid] : [],
            enabled: rival.alive && !this.runState.playerActedTypes.has("compete")
          },
          {
            type: "self_clean",
            label: "自我清洁",
            tip: "发动后下一回合角管虫无法吸取你的生机。",
            color: "default",
            needsTarget: false,
            enabled: !this.runState.playerActedTypes.has("self_clean")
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
          title: `第 ${roundNum} 回合 你的回合（${me.name}）`,
          actionsLeft: this.runState.playerActionsLeft,
          options
        });
        if (!this.active) return;

        const actType = res && typeof res === "object" ? (res.actionType || res.type) : res;
        const targetId = res && typeof res === "object" && res.targetId != null ? Number(res.targetId) : null;
        if (actType === "end_turn") break;

        if (actType === "stealth_ambush") {
          if (!canAmbush) continue;
          const tgt = this.game.players[targetId];
          if (tgt && tgt.alive) {
            this.runState.silEverUsedAmbush = true;
            this.runState.silAmbushArmed = { targetId: tgt.pid, targetSpecies: tgt.species, activeRound: roundNum + 1 };
            this.runState.silLastAmbushRound = roundNum;
            this.runState.playerActedTypes.add("stealth_ambush");
            this.runState.playerActionsLeft -= 1;
            this._addLog(`🥷 你凭【鱼鳔】静默悬停在暗流中，锁定了 ${tgt.name}！下回合请亲自点击“捕食”触发潜行伏击。`, "info");
            this._emitAction(me.pid, tgt.pid, "buff", "shield", "潜行锁定");
            this._pushState(false);
            await this._sleep(550);
          }
        } else if (actType === "animal_prey") {
          const tgt = this.game.players[targetId];
          if (tgt && tgt.alive) {
            this.runState.playerActedTypes.add("animal_prey");
            this.runState.playerActionsLeft -= 1;

            const isAmbushHit = Boolean(
              this.runState.silAmbushArmed &&
              this.runState.silAmbushArmed.activeRound === roundNum &&
              this.runState.silAmbushArmed.targetId === tgt.pid &&
              (!this.runState.silAmbushArmed.targetSpecies || this.runState.silAmbushArmed.targetSpecies === tgt.species)
            );
            this.runState.silAmbushArmed = null;

            if (isAmbushHit) {
              tgt.hp = clampHp(tgt.hp - 3);
              me.hp = clampHp(me.hp + 2);
              me.fedThisRound = true;
              if (tgt.wave === 2) {
                this.runState.silAmbushW2Species.add(tgt.species);
              }
              this._emitPredation(me.pid, tgt.pid, "潜行伏击 (-3/+2)");
              this._addLog(`🥷 潜行伏击命中！你无视防御重创 ${tgt.name}（猎物 -3 → ${fmtHp(tgt.hp)}，你 +2 → ${fmtHp(me.hp)}）！`, "heal");
              if (tgt.hp <= 0) this._silKillPlayer(tgt);
              this._pushState(false);
              await this._sleep(750);
              if (!this.runState.silFirstAmbushShown && tgt.wave === 2) {
                this.runState.silFirstAmbushShown = true;
                await this._showNarrativeModal(this.level.copy.firstAmbushModal);
              }
            } else if (roundNum <= 4 && !this.runState.silPreyFailShown && (roundNum >= 2 || tgt.pid === 3)) {
              this.runState.silPreyFailShown = true;
              this._emitAction(me.pid, tgt.pid, "buff", "shield", "防御弹开 (捕食失败)");
              this._addLog(`🛡️ ${this.level.copy.r2PreyFailNote}`, "danger");
              this._pushState(false);
              await this._sleep(650);
              if (this.active && me.alive && this.level.copy.firstPreyFailModal) {
                await this._showNarrativeModal(this.level.copy.firstPreyFailModal);
              }
            } else if (tgt.wave === 0) {
              if (Math.random() < 0.2 && Math.random() < 0.25) {
                const needModal = roundNum <= 4 && !this.runState.silPreyFailShown;
                if (needModal) this.runState.silPreyFailShown = true;
                this._emitAction(me.pid, tgt.pid, "buff", "shield", "防御免伤");
                this._addLog(`🛡️ ${tgt.name} 发动防御躲过了你的扑咬（捕食失败）。`, "info");
                if (needModal && this.level.copy.firstPreyFailModal) {
                  this._pushState(false);
                  await this._sleep(650);
                  if (this.active && me.alive) {
                    await this._showNarrativeModal(this.level.copy.firstPreyFailModal);
                  }
                }
              } else {
                tgt.hp = clampHp(tgt.hp - 1);
                me.hp = clampHp(me.hp + 1);
                me.fedThisRound = true;
                this._emitPredation(me.pid, tgt.pid, "捕食 (+1)");
                this._addLog(`🐟 你捕食了 ${tgt.name}（你 +1 → ${fmtHp(me.hp)}，猎物 → ${fmtHp(tgt.hp)}）`, "heal");
              }
            } else if (tgt.wave === 1) {
              let blockProb = this.runState.silHasTeeth ? 0.25 : 0.55;
              if (this.runState.silHasElectro) blockProb = Math.max(0.15, blockProb - 0.15);
              if (Math.random() < blockProb) {
                this._emitAction(me.pid, tgt.pid, "buff", "shield", "硬壳防御免伤");
                this._addLog(`🛡️ ${tgt.name} 凭借厚壳防御成功免伤，你的普通捕食扑空了！`, "danger");
              } else {
                tgt.hp = clampHp(tgt.hp - 1);
                me.hp = clampHp(me.hp + 1);
                me.fedThisRound = true;
                this._emitPredation(me.pid, tgt.pid, "破甲捕食 (+1)");
                this._addLog(`🦷 你成功咬穿 ${tgt.name}（你 +1 → ${fmtHp(me.hp)}，猎物 → ${fmtHp(tgt.hp)}）`, "heal");
              }
            } else {
              // 超级食草动物（Wave 2）：正史解锁潜行者需用潜行伏击；非正史构型可凭自身特征正面强攻破防
              if (this.runState.silAmbushUnlocked) {
                if (Math.random() < 0.8) {
                  this._emitAction(me.pid, tgt.pid, "buff", "shield", "重盾防御免伤!");
                  this._addLog(`🛡️ 超级食草动物 ${tgt.name} 发动防御完全免伤！请使用【潜行伏击】破防！`, "danger");
                } else {
                  tgt.hp = clampHp(tgt.hp - 1);
                  me.hp = clampHp(me.hp + 1);
                  me.fedThisRound = true;
                  this._emitPredation(me.pid, tgt.pid, "勉强擦伤 (+1)");
                  this._addLog(`🐟 你勉强擦伤了 ${tgt.name}（你 +1 → ${fmtHp(me.hp)}，猎物 → ${fmtHp(tgt.hp)}），但并未触发潜行破防。`, "info");
                }
              } else if (this.runState.silR10Done) {
                const prof = this._silGetWave2FrontalProfile();
                if (Math.random() < prof.hitProb) {
                  tgt.hp = clampHp(tgt.hp - prof.dmg);
                  me.hp = clampHp(me.hp + prof.heal);
                  me.fedThisRound = true;
                  this.runState.silAmbushW2Species.add(tgt.species);
                  this._emitPredation(me.pid, tgt.pid, `强攻破防 (-${fmtHp(prof.dmg)}/+${fmtHp(prof.heal)})`);
                  this._addLog(`💥 你凭独特构型正面撕开了超级食草动物 ${tgt.name} 的防线（猎物 -${fmtHp(prof.dmg)} → ${fmtHp(tgt.hp)}，你 +${fmtHp(prof.heal)} → ${fmtHp(me.hp)}）！`, "heal");
                } else {
                  this._emitAction(me.pid, tgt.pid, "buff", "shield", "重盾防御免伤!");
                  this._addLog(`🛡️ 超级食草动物 ${tgt.name} 凭厚重防线挡住了你的正面强攻（捕食失败）！`, "danger");
                }
              } else {
                if (Math.random() < 0.8) {
                  this._emitAction(me.pid, tgt.pid, "buff", "shield", "重盾防御免伤!");
                  this._addLog(`🛡️ 超级食草动物 ${tgt.name} 发动防御完全免伤！正面普通捕食极难奏效！`, "danger");
                } else {
                  tgt.hp = clampHp(tgt.hp - 1);
                  me.hp = clampHp(me.hp + 1);
                  me.fedThisRound = true;
                  this._emitPredation(me.pid, tgt.pid, "勉强擦伤 (+1)");
                  this._addLog(`🐟 你勉强擦伤了 ${tgt.name}（你 +1 → ${fmtHp(me.hp)}，猎物 → ${fmtHp(tgt.hp)}）。`, "info");
                }
              }
            }
            if (tgt.hp <= 0) this._silKillPlayer(tgt);
            this._pushState(false);
            await this._sleep(650);
          }
        } else if (actType === "compete") {
          const tgt = this.game.players[targetId];
          if (tgt && tgt.alive) {
            this.runState.playerActedTypes.add("compete");
            this.runState.playerActionsLeft -= 1;

            const isFirstEarly = !this.runState.silR10Done && !this.runState.silCompeteFailShown;
            this._silResolveCarnivoreCompete(me, tgt, true, "种间竞争");
            this._pushState(false);
            await this._sleep(750);

            if (roundNum <= 10) {
              this.runState.silEarlyCompeteCount = (this.runState.silEarlyCompeteCount || 0) + 1;
            }
            if (!me.alive && this.runState.silBossEnraged && !this.runState.silWrongBuildReason) {
              this.runState.silWrongBuildReason = "enragedBossDeath";
            }
            if (isFirstEarly && me.alive) {
              this.runState.silCompeteFailShown = true;
              await this._showNarrativeModal(this.level.copy.firstCompeteFailModal);
            }
            if (roundNum <= 10 && !this.runState.silHasThickArmor && !this.runState.silBossWarned && this.runState.silEarlyCompeteCount === 2 && me.alive) {
              this.runState.silBossWarned = true;
              this._addLog("⚠️ 海洋霸主向你发出低沉警告：不要再继续挑衅，否则将面临严重后果！", "danger");
              const warnScene = tgt.species === "翼肢鲎" ? "sil_pterygotus_warn" : "sil_hunt";
              await this._showNarrativeModal({ ...this.level.copy.bossWarningModal, scene: warnScene });
            }
            if (roundNum <= 10 && !this.runState.silHasThickArmor && !this.runState.silBossEnraged && this.runState.silEarlyCompeteCount >= 3 && me.alive) {
              this.runState.silBossEnraged = true;
              this._addLog("💢 你连续三次主动挑衅，彻底激怒了海洋霸主！对手接下来每回合都会积极反击！", "danger");
              const rageScene = tgt.species === "翼肢鲎" ? "sil_pterygotus_warn" : "sil_hunt";
              await this._showNarrativeModal({ ...this.level.copy.bossEnragedModal, scene: rageScene });
            }
          }
        } else if (actType === "self_clean") {
          me.selfCleanImmuneRound = roundNum + 1;
          this.runState.playerActedTypes.add("self_clean");
          this.runState.playerActionsLeft -= 1;
          this._addLog(`🫧 你执行了自我清洁，下回合角管虫无法吸取你的生机。`, "info");
          this._emitAction(me.pid, me.pid, "buff", "shield", "自我清洁");
          this._pushState(false);
          await this._sleep(450);
        }

        if (this._checkSilurianEnd()) return;
      }
      this.game.myPrompt = null;
      this._pushState(false);
    },

    async _runSilurianHerbivoresTurn(roundNum) {
      for (const h of this.game.players.slice(3, 6)) {
        if (!h.alive) continue;
        this.game.activePid = h.pid;
        const lastRep = this.runState.silLastReproByPid[h.pid] ?? -99;
        if (h.hp <= 2.5 && (roundNum - lastRep >= 2)) {
          this.runState.silLastReproByPid[h.pid] = roundNum;
          this.runState.silPendingReproByPid[h.pid] = roundNum + 1;
          this._addLog(`🐣 ${h.name} 选择了繁殖（下回合 +2 血）`, "info");
          continue;
        }
        h.hp = clampHp(h.hp + 1);
        h.fedThisRound = true;

        if (h.facultativePartnerId == null && (h.wave >= 1 || roundNum >= 8)) {
          const peer = this.game.players.slice(3, 6).find(x => x.alive && x.pid !== h.pid && x.facultativePartnerId == null && (x.wave >= 1 || roundNum >= 8));
          if (peer) {
            h.facultativePartnerId = peer.pid;
            peer.facultativePartnerId = h.pid;
            this._emitAction(h.pid, peer.pid, "heal", "cross", "建立兼性互利共生 (+0.5/回合)");
            this._addLog(`🤝 ${h.name} 与 ${peer.name} 正式建立兼性互利共生关系（每回合双方各 +0.5 血）！`, "heal");
            this._pushState(false);
            await this._sleep(650);
          }
        }
        if (h.facultativePartnerId != null) {
          h.hp = clampHp(h.hp + 0.5);
        }

        // 标准 6 面骰推动老旧食草自然演替（高代厚甲物种额外 -0.5 压制）
        if ((roundNum >= 6 && h.wave === 1) || (roundNum >= 10 && h.wave === 2)) {
          const old = this.game.players.slice(3, 6).find(x => x.alive && x.wave < h.wave);
          if (old) {
            const rNew = rollD6();
            const rOld = rollD6();
            h.competedWith.push(old.pid);
            old.competedWith.push(h.pid);
            let newLoss = rNew > rOld ? 0.5 : (rNew === rOld ? 1.0 : 1.5);
            let oldLoss = rNew > rOld ? 2.0 : (rNew === rOld ? 1.5 : 0.5);
            h.hp = clampHp(h.hp - newLoss);
            old.hp = clampHp(old.hp - oldLoss);
            this._emitCompetition(h.pid, old.pid, `种间竞争 (${rNew} vs ${rOld})`, rNew, rOld);
            this._addLog(`🎲 ${h.name} 向旧代食草 ${old.name} 发起种间竞争（${rNew} vs ${rOld}，${old.name} → ${fmtHp(old.hp)}）`, "info");
            if (old.hp <= 0) this._silKillPlayer(old);
            if (h.hp <= 0) this._silKillPlayer(h);
            this._pushState(false);
            await this._sleep(550);
          }
        }
      }

      if (roundNum === 6 && this.game.players.slice(3, 6).every(h => h.alive && h.wave === 0) && this.runState.silWave1Pool.length) {
        const weakest = this.game.players.slice(3, 6).sort((a, b) => a.hp - b.hp)[0];
        weakest.hp = Math.min(weakest.hp, 1.5);
      }
      if (roundNum === 10 && this.game.players.slice(3, 6).every(h => h.alive && h.wave < 2) && this.runState.silWave2Pool.length) {
        const weakest = this.game.players.slice(3, 6).sort((a, b) => a.hp - b.hp)[0];
        weakest.hp = Math.min(weakest.hp, 1.5);
      }

      this._pushState(false);
      await this._sleep(500);
    },

    _showSilurianOptionModal(cfg) {
      return new Promise(resolve => {
        safeSound("event");
        this._showCinemaHtml(`
          <div class="sc-cinema-stage">
            ${buildSceneHtml(cfg.scene || "sil_paradise")}
            <div class="sc-cinema-body">
              <div class="text-[11px] font-bold tracking-[0.14em] uppercase text-amber-300">${escapeHtml(cfg.kicker)}</div>
              <h2 class="text-lg sm:text-xl font-bold text-[#fff5dd] font-serif-title mt-1">${escapeHtml(cfg.title)}</h2>
              <p class="mt-2 text-xs sm:text-sm text-[#e6f0ed] leading-relaxed whitespace-pre-line">${escapeHtml(cfg.body)}</p>
              <div class="mt-3 grid grid-cols-1 gap-2">
                ${cfg.options.map(o => buildChoiceOptionHtml(o, "data-sil-opt")).join("")}
              </div>
            </div>
            ${cfg.backBtnText ? `
            <div class="sc-cinema-footer flex items-center justify-between gap-2">
              <button type="button" id="sc-sil-opt-back" class="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 text-xs sm:text-sm font-semibold transition">${escapeHtml(cfg.backBtnText)}</button>
              <span class="text-[11px] text-slate-400">可随时返回修改上一页舍弃的特征</span>
            </div>` : ""}
          </div>
        `);
        const backBtn = document.getElementById("sc-sil-opt-back");
        if (backBtn) {
          backBtn.onclick = () => {
            safeSound("click");
            this._hideCinema();
            resolve("__BACK__");
          };
        }
        document.querySelectorAll("[data-sil-opt]").forEach(btn => {
          btn.onclick = () => {
            const key = btn.dataset.silOpt;
            const picked = cfg.options.find(o => o.key === key || o.id === key);
            safeSound(picked && picked.role === "egg" ? "extinct" : "heal");
            this._hideCinema();
            resolve(picked ? picked.id : key);
          };
        });
      });
    },

    _triggerSilurianEggDeath(opt, cpId) {
      const me = this.game.players[this.level.playerPid];
      me.alive = false;
      me.hp = 0;
      me.deathRound = this.game.roundNum;
      const ch = getChapterLedger(this.ledger, "silurian");
      if (opt.id && !ch.choices.includes(opt.id)) {
        ch.choices.push(opt.id);
      }
      if (!Array.isArray(this.ledger.silurian_death_keys)) this.ledger.silurian_death_keys = [];
      if (opt.id === "egg_lung" && !this.ledger.silurian_death_keys.includes("wrongLung")) {
        this.ledger.silurian_death_keys.push("wrongLung");
      }
      saveLedger(this.ledger);
      this._pushState(false);
      this._showFailureScreen({
        kicker: `演化彩蛋淘汰 选项 ${opt.key}`,
        title: opt.deathTitle,
        body: opt.deathBody,
        scienceTitle: opt.scienceTitle,
        scienceBody: opt.scienceBody
      }, { silFailureKey: opt.id, exactCp: cpId });
    },

    async _runSilurianMilestoneR4() {
      const me = this.game.players[this.level.playerPid];
      const cfg = this.level.milestones.r4Choice;
      const pick = await this._showSilurianOptionModal(cfg);
      const pickedOpt = cfg.options.find(o => o.id === pick || o.key === pick);
      if (pickedOpt && pickedOpt.role === "egg") {
        this._triggerSilurianEggDeath(pickedOpt, "sil_r4");
        return false;
      }
      if (pick === "teeth_spine" || (pickedOpt && pickedOpt.id === "teeth_spine")) {
        this.runState.silR4Pick = "teeth_spine";
        this.runState.silHasTeeth = true;
        this.runState.silHasSpine = true;
        me.traits.push(
          { id: "teeth", name: "颌齿", desc: "长在颌缘的真正牙齿，能在正面撕咬中更有效地穿透硬壳猎物。" },
          { id: "fin_spine", name: "粗大前鳍棘", desc: "胸鳍前缘生出的粗大硬刺，辅助破甲之余也让躯体前端更加沉重。" }
        );
        this._addLog("🦷 演化获得【颌齿】与【粗大前鳍棘】！", "heal");
      } else {
        this.runState.silR4Pick = "thick_armor";
        this.runState.silHasThickArmor = true;
        if (!this.runState.silFirstWrongCp) this.runState.silFirstWrongCp = "sil_r4";
        me.traits.push(
          { id: "thick_armor", name: "骨甲再加固", desc: "全面加厚的头胸骨板，在正面硬撼与种间竞争中提供扎实缓冲，无惧霸主早期压迫。" },
          { id: "heavy_jaw_plate", name: "厚重颌板", desc: "加厚的下颌硬骨板，种间碰撞时极具冲击力，正面也能强行撬动重盾猎物。" }
        );
        this._addLog("🛡️ 演化获得【骨甲再加固】与【厚重颌板】！", "info");
      }
      this._pushState(false);
      return true;
    },

    async _runSilurianMilestoneR7() {
      const me = this.game.players[this.level.playerPid];
      const cfg = this.level.milestones.r7Choice;
      const pick = await this._showSilurianOptionModal(cfg);
      const pickedOpt = cfg.options.find(o => o.id === pick || o.key === pick);
      if (pickedOpt && pickedOpt.role === "egg") {
        this._triggerSilurianEggDeath(pickedOpt, "sil_r7");
        return false;
      }
      if (pick === "myelin_nostrils" || (pickedOpt && pickedOpt.id === "myelin_nostrils")) {
        this.runState.silR7Pick = "myelin_nostrils";
        this.runState.silHasMyelin = true;
        me.traits.push(
          { id: "myelin", name: "髓鞘", desc: "包裹在神经轴突外的脂质绝缘层，让指令跳跃式高速传导，但日常代谢消耗也偏高。" },
          { id: "nostrils", name: "成对鼻孔", desc: "左右一对鼻孔，借助水流双侧浓度差实现精准立体嗅觉定位。" }
        );
        this._addLog("⚡ 演化获得【髓鞘】与【成对鼻孔】！", "heal");
      } else {
        this.runState.silR7Pick = "electro_brain";
        this.runState.silHasElectro = true;
        if (!this.runState.silFirstWrongCp) this.runState.silFirstWrongCp = "sil_r7";
        me.traits.push(
          { id: "electro", name: "电感受器", desc: "密布吻端的生物电感受器，能穿透泥沙与重盾捕捉猎物心跳破绽，提升正面捕食把握。" },
          { id: "brain_lobe", name: "强化脑叶", desc: "扩大的中枢脑叶，处理水下信号更稳健，无额外饥饿耗能，但爆发反应略慢。" }
        );
        this._addLog("⚡ 演化获得【电感受器】与【强化脑叶】！", "info");
      }
      this._pushState(false);
      return true;
    },

    async _runSilurianMilestoneR10() {
      const me = this.game.players[this.level.playerPid];
      const cfg = this.level.milestones.r10DiscardAndChoose;

      let discardedIds = [];
      let finalPick = null;
      const selected = new Set();

      while (true) {
        discardedIds = await new Promise(resolve => {
          const render = () => {
            this._showCinemaHtml(`
              <div class="sc-cinema-stage">
                ${buildSceneHtml(cfg.scene || "sil_paradise")}
                <div class="sc-cinema-body">
                  <div class="text-[11px] font-bold tracking-[0.14em] uppercase text-rose-300">${escapeHtml(cfg.kicker)}</div>
                  <h2 class="text-lg sm:text-xl font-bold text-[#fff5dd] font-serif-title mt-1">${escapeHtml(cfg.title)}</h2>
                  <p class="mt-2 text-xs sm:text-sm text-[#e6f0ed] leading-relaxed">${escapeHtml(cfg.discardLead)}</p>
                  <div class="sc-discard-grid">
                    ${me.traits.map(t => `
                      <button type="button" class="sc-discard-card ${selected.has(t.id) ? "sc-discard-selected" : ""}" data-disc-id="${escapeHtml(t.id)}">
                        <div class="text-xs font-bold text-amber-200">${selected.has(t.id) ? "✖ 拟舍弃 " : ""}${escapeHtml(t.name)}</div>
                        <div class="text-[10.5px] text-slate-300 mt-1 line-clamp-2">${escapeHtml(t.desc)}</div>
                      </button>
                    `).join("")}
                  </div>
                </div>
                <div class="sc-cinema-footer flex items-center justify-between gap-2">
                  <span class="text-xs text-slate-300">已选择舍弃：${selected.size} / 2 项</span>
                  <button type="button" id="sc-discard-confirm" class="sc-lobby-btn-primary px-5 py-2 rounded-xl text-sm font-bold ${selected.size === 2 ? "" : "opacity-40 cursor-not-allowed"}" ${selected.size === 2 ? "" : "disabled"}>下一步：进入终极演化</button>
                </div>
              </div>
            `);
            document.querySelectorAll("[data-disc-id]").forEach(btn => {
              btn.onclick = () => {
                const id = btn.dataset.discId;
                if (selected.has(id)) selected.delete(id);
                else if (selected.size < 2) selected.add(id);
                safeSound("click");
                render();
              };
            });
            const confirmBtn = document.getElementById("sc-discard-confirm");
            if (confirmBtn) {
              confirmBtn.onclick = () => {
                if (selected.size !== 2) return;
                safeSound("click");
                this._hideCinema();
                resolve([...selected]);
              };
            }
          };
          render();
        });

        // 若玩家拟舍弃【原始脊椎 / 侧线 / 初生颌】中的至少一项，先弹出“逆天而行”软拦截确认窗
        const foundationalHits = discardedIds.filter(id => ["primitive_spine", "lateral_line", "primitive_jaw"].includes(id));
        if (foundationalHits.length && cfg.foundationalWarn) {
          const proceedAnyway = await this._confirmSilurianFoundationalDiscard(foundationalHits, cfg.foundationalWarn);
          if (!this.active) return false;
          if (!proceedAnyway) continue;
        }

        finalPick = await this._showSilurianOptionModal({
          kicker: cfg.kicker,
          title: "志留纪终极演化抉择（三选一）",
          body: cfg.chooseLead,
          options: cfg.options,
          backBtnText: "← 返回重选舍弃"
        });
        if (finalPick !== "__BACK__") break;
      }

      const pickedOpt = cfg.options.find(o => o.id === finalPick || o.key === finalPick);
      if (pickedOpt && pickedOpt.role === "egg") {
        this._triggerSilurianEggDeath(pickedOpt, "sil_r10");
        return false;
      }

      const droppedNames = me.traits.filter(t => discardedIds.includes(t.id)).map(t => t.name);
      me.traits = me.traits.filter(t => !discardedIds.includes(t.id));
      this._addLog(`🧬 你主动舍弃了特征：${droppedNames.join("、")}`, "info");

      if (!Array.isArray(this.ledger.silurian_death_keys)) this.ledger.silurian_death_keys = [];
      const recordSilKey = (k) => {
        if (!this.ledger.silurian_death_keys.includes(k)) {
          this.ledger.silurian_death_keys.push(k);
          saveLedger(this.ledger);
        }
      };
      const droppedJaw = discardedIds.includes("primitive_jaw") || discardedIds.includes("teeth");
      const droppedSpine = discardedIds.includes("primitive_spine");
      const droppedMyelin = discardedIds.includes("myelin") || discardedIds.includes("lateral_line");
      if (droppedJaw) recordSilKey("discardedJaw");
      if (droppedSpine) recordSilKey("discardedSpine");
      if (droppedMyelin) recordSilKey("discardedMyelin");
      if (!me.traits.some(t => t.id === "bony_armor") && me.traits.some(t => t.id === "fin_spine")) recordSilKey("keptSpineFin");
      if (this.runState.silHasThickArmor) recordSilKey("wrongThickArmor");

      this.runState.silR10Done = true;

      const stillHasArmor = me.traits.some(t => ["bony_armor", "fin_spine", "thick_armor", "heavy_jaw_plate"].includes(t.id));
      const keptCore = me.traits.some(t => t.id === "teeth") && me.traits.some(t => t.id === "myelin") && me.traits.some(t => t.id === "primitive_jaw") && me.traits.some(t => t.id === "primitive_spine");
      this.runState.silKeptArmorAfterR10 = stillHasArmor;
      this.runState.silDiscardedCore = droppedJaw || droppedSpine || discardedIds.includes("myelin");
      this.runState.silR10DiscardWrong = stillHasArmor || !keptCore;

      if (finalPick === "fins_bladder_neck" || (pickedOpt && pickedOpt.id === "fins_bladder_neck")) {
        this.runState.silR10Pick = "fins_bladder_neck";
        me.traits.push(
          { id: "paired_fins", name: "灵活偶鳍", desc: "像船桨一样灵活的胸鳍和腹鳍，急停、转向和冲刺都更顺手。" },
          { id: "swim_bladder", name: "鱼鳔", desc: "肚子里能充气放气的气囊，让你不费力就能安静悬浮在水中。" },
          { id: "semicircular", name: "三对半规管", desc: "耳朵里的立体平衡器，让你在水里翻滚转向也不头晕。" },
          { id: "neck_joint", name: "颈关节雏形", desc: "头和身体之间多了一道活动缝隙，转头咬猎物更灵活。" }
        );
        if (!stillHasArmor && keptCore) {
          this.runState.silAmbushUnlocked = true;
          this._addLog("🥷 完美蜕变！你觉醒了全新技能：潜行伏击！", "heal");
          this._pushState(false);
          await this._showNarrativeModal(this.level.copy.ambushUnlockModal);
        } else if (!stillHasArmor && !this.runState.silHasMyelin) {
          if (!this.runState.silFirstWrongCp) this.runState.silFirstWrongCp = "sil_r7";
          this.runState.silWrongBuildReason = "wrongElectro";
          this._pushState(false);
          await this._showNarrativeModal(this.level.copy.finalPhaseGoalModal);
        } else {
          if (!this.runState.silFirstWrongCp) this.runState.silFirstWrongCp = "sil_r10";
          this.runState.silWrongBuildReason = "keptArmor";
          this._pushState(false);
          await this._showNarrativeModal(this.level.copy.finalPhaseGoalModal);
        }
      } else {
        this.runState.silR10Pick = "cartilage_body";
        this.runState.silHasCartilage = true;
        me.traits.push(
          { id: "cartilage", name: "全身软骨化", desc: "将沉重硬骨替换为轻盈柔韧的软骨骨架，需要持续游动维持浮力，饥饿消耗偏高。" },
          { id: "tail_fin", name: "宽大尾鳍", desc: "大而有力的尾巴，推力十足。" },
          { id: "placoid", name: "楯鳞", desc: "像细沙一样顺滑的小鳞片，减少游动时的水流阻力。" },
          { id: "multi_teeth", name: "多排替换齿", desc: "不断更替的多排锋利尖牙，正面撕咬与种间碰撞都颇具威力。" }
        );
        if (!this.runState.silFirstWrongCp) this.runState.silFirstWrongCp = "sil_r10";
        this.runState.silWrongBuildReason = "wrongCartilage";
        this._pushState(false);
        await this._showNarrativeModal(this.level.copy.finalPhaseGoalModal);
      }
      this._pushState(false);
      return true;
    },

    _confirmSilurianFoundationalDiscard(hitIds, warnCfg) {
      return new Promise(resolve => {
        safeSound("event");
        const title = hitIds.length >= 2
          ? warnCfg.titleMulti
          : (warnCfg.titles[hitIds[0]] || warnCfg.titleMulti);
        const detailLines = hitIds.map(id => warnCfg.lines[id]).filter(Boolean);
        const bodyText = [...detailLines, warnCfg.closing].join("\n");
        this._showCinemaHtml(`
          <div class="sc-cinema-stage">
            ${buildSceneHtml("sil_paradise")}
            <div class="sc-cinema-body">
              <div class="text-[11px] font-bold tracking-[0.14em] uppercase text-rose-300">${escapeHtml(warnCfg.kicker)}</div>
              <h2 class="text-lg sm:text-xl font-bold text-[#fff5dd] font-serif-title mt-1">${escapeHtml(title)}</h2>
              <p class="mt-2.5 text-xs sm:text-sm text-[#f0e2e5] leading-relaxed whitespace-pre-line">${escapeHtml(bodyText)}</p>
            </div>
            <div class="sc-cinema-footer flex items-center justify-between gap-2 flex-wrap">
              <button type="button" id="sc-sil-warn-proceed" class="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-rose-200 text-xs font-semibold transition">${escapeHtml(warnCfg.proceedBtn)}</button>
              <button type="button" id="sc-sil-warn-reselect" class="sc-lobby-btn-primary px-5 py-2 rounded-xl text-xs sm:text-sm font-bold">${escapeHtml(warnCfg.reselectBtn)}</button>
            </div>
          </div>
        `);
        const proceedBtn = document.getElementById("sc-sil-warn-proceed");
        const reselectBtn = document.getElementById("sc-sil-warn-reselect");
        if (proceedBtn) {
          proceedBtn.onclick = () => {
            safeSound("click");
            this._hideCinema();
            resolve(true);
          };
        }
        if (reselectBtn) {
          reselectBtn.onclick = () => {
            safeSound("click");
            this._hideCinema();
            resolve(false);
          };
        }
      });
    },

    _resolveSilurianMiracle() {
      const miracles = this.level.miracles || [];
      const byId = id => miracles.find(m => m.id === id) || miracles[0];
      const rs = this.runState;
      const wrongR4 = rs.silR4Pick !== "teeth_spine";
      const wrongR7 = rs.silR7Pick !== "myelin_nostrils";
      const wrongR10Pick = rs.silR10Pick !== "fins_bladder_neck";
      const discardedCore = Boolean(rs.silDiscardedCore);
      const keptArmorOnly = !wrongR4 && !wrongR7 && !wrongR10Pick && !discardedCore && Boolean(rs.silKeptArmorAfterR10);

      // 特殊经典趋同组合：电感受器 + 全身软骨化（现代鲨鱼蓝图）
      if (!wrongR4 && wrongR7 && wrongR10Pick && !discardedCore) {
        return byId("miracle_bathygnathus");
      }
      // 单错断舍离留甲：前三题全对仅舍不得脱甲
      if (keptArmorOnly) {
        return byId("miracle_spinopleura");
      }
      const devCount = (wrongR4 ? 1 : 0) + (wrongR7 ? 1 : 0) + (wrongR10Pick ? 1 : 0) + (discardedCore ? 1 : 0);
      if (devCount >= 2 || discardedCore) {
        return byId("miracle_paradoxosteus");
      }
      if (wrongR10Pick) {
        return byId("miracle_chondrodromus");
      }
      if (wrongR7) {
        return byId("miracle_electrostoma");
      }
      return byId("miracle_loricosteus");
    },

    _saveSilurianCheckpoint(id, roundNum, label) {
      if (!this.silurianCheckpoints) this.silurianCheckpoints = {};
      this.silurianCheckpoints[id] = {
        id,
        round: roundNum,
        label,
        game: JSON.parse(JSON.stringify(this.game)),
        runState: copyRunState(this.runState)
      };
    },

    _getSilurianRetryButtonsHtml(failureKey = null, exactCp = null) {
      const cps = this.silurianCheckpoints || {};
      const curRound = this.game ? (this.game.roundNum || 1) : 1;
      const cpRoundMap = { sil_r4: 4, sil_r7: 7, sil_r10: 10 };
      const order = ["sil_r4", "sil_r7", "sil_r10"].filter(id => Boolean(cps[id]) && cpRoundMap[id] <= curRound);
      if (!order.length) return "";

      let recommended = null;
      if (exactCp && order.includes(exactCp)) {
        // 即死彩蛋：只推荐返回触发彩蛋的那道题
        recommended = exactCp;
      } else if (this.runState.silFirstWrongCp && order.includes(this.runState.silFirstWrongCp)) {
        // 其他失败：若存在非正史选错，唯一推荐最早选错的节点
        recommended = this.runState.silFirstWrongCp;
      }

      const shortLabels = {
        sil_r4: "回到第 4 回合重选演化",
        sil_r7: "回到第 7 回合重选演化",
        sil_r10: "回到第 10 回合终极演化"
      };
      return order.map(id => {
        if (id === recommended) {
          return `<button type="button" data-sil-cp="${id}" class="sc-lobby-btn-primary px-4 py-2 rounded-xl text-xs sm:text-sm font-bold">${shortLabels[id]}（推荐）</button>`;
        }
        return `<button type="button" data-sil-cp="${id}" class="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sky-100 text-xs font-semibold transition">${shortLabels[id]}</button>`;
      }).join("");
    },

    async _resumeSilurianCheckpoint(cpId) {
      const cp = this.silurianCheckpoints && this.silurianCheckpoints[cpId];
      if (!cp) return;
      this._clearTimers();
      this._hideCardCallout();
      this._hideCinema();
      this.pendingResolver = null;
      this.active = true;
      this.ledger.silurian_attempts = (this.ledger.silurian_attempts || 0) + 1;
      saveLedger(this.ledger);

      this.game = JSON.parse(JSON.stringify(cp.game));
      this.runState = copyRunState(cp.runState);
      this._addLog(`⏪ 已回溯至中盘检查点：${cp.label}，可重新规划演化路线！`, "round");
      this._pushState(true);

      if (cpId === "sil_r4") {
        delete this.silurianCheckpoints.sil_r7;
        delete this.silurianCheckpoints.sil_r10;
        const ok = await this._runSilurianMilestoneR4();
        if (!this.active || !ok) return;
        this._runSilurianRound(5);
      } else if (cpId === "sil_r7") {
        delete this.silurianCheckpoints.sil_r10;
        const ok = await this._runSilurianMilestoneR7();
        if (!this.active || !ok) return;
        this._runSilurianRound(8);
      } else if (cpId === "sil_r10") {
        const ok = await this._runSilurianMilestoneR10();
        if (!this.active || !ok) return;
        this._runSilurianRound(11);
      }
    },

    _checkSilurianEnd() {
      const me = this.game.players[this.level.playerPid];
      if (!this.game.players[1].alive && this.runState.silCarnPool.length === 0) {
        this.runState.silRivalExhausted = true;
      }
      if (!me.alive) {
        if (!Array.isArray(this.ledger.silurian_death_keys)) this.ledger.silurian_death_keys = [];
        if (this.runState.silBossEnraged && !this.ledger.silurian_death_keys.includes("enragedBossDeath")) {
          this.ledger.silurian_death_keys.push("enragedBossDeath");
          saveLedger(this.ledger);
        }
        if (me.roundsSinceFed >= 2 && !this.ledger.silurian_death_keys.includes("starvation")) {
          this.ledger.silurian_death_keys.push("starvation");
          saveLedger(this.ledger);
        }
        let failKey = this.runState.silWrongBuildReason;
        if (this.runState.silDeathCause === "parasite") {
          failKey = "parasiteDrainedSil";
        } else if (this.runState.silBossEnraged) {
          failKey = "enragedBossDeath";
        } else if (this.runState.silHasThickArmor && this.runState.silHasCartilage) {
          failKey = "armorCartilageConflict";
        } else if (this.runState.silHasThickArmor && this.runState.silHasElectro) {
          failKey = "toothlessHunter";
        } else if (this.runState.silDeathCause === "rival" && !failKey) {
          failKey = "rivalShowdownKO";
        } else if (!failKey) {
          failKey = me.roundsSinceFed >= 2 ? "starvation" : "freePlay";
        }
        this._triggerSilurianFailure(failKey);
        return true;
      }
      // 胜利条件：淘汰全部食肉对手 + 击穿至少 2 种不同超级食草动物防线
      if (this.runState.silRivalExhausted && this.runState.silAmbushW2Species.size >= 2) {
        if (this.runState.silAmbushUnlocked) {
          this._triggerSilurianVictory();
        } else {
          this._triggerSilurianMiracleVictory();
        }
        return true;
      }
      return false;
    },

    _triggerSilurianFailure(key) {
      const reasons = this.level.copy.deathReasons;
      if (!Array.isArray(this.ledger.silurian_death_keys)) this.ledger.silurian_death_keys = [];
      if (this.runState.silAmbushUnlocked && !this.runState.silEverUsedAmbush) {
        this.ledger.silurian_unused_ambush_mock = true;
        if (!this.ledger.silurian_death_keys.includes("unusedAmbushMock")) {
          this.ledger.silurian_death_keys.push("unusedAmbushMock");
        }
        saveLedger(this.ledger);
        this._showFailureScreen(reasons.unusedAmbushMock, { silFailureKey: "unusedAmbushMock" });
        return;
      }
      const recordKey = reasons[key] ? key : "freePlay";
      if (!this.ledger.silurian_death_keys.includes(recordKey)) {
        this.ledger.silurian_death_keys.push(recordKey);
        saveLedger(this.ledger);
      }
      const base = reasons[recordKey];
      const reasonObj = { ...base };
      if (!this.runState.silAmbushUnlocked && this.runState.silR10Done) {
        reasonObj.body = `${reasonObj.body}\n\n提示：你在本局中还没有解锁【潜行伏击】。`;
      }
      this._showFailureScreen(reasonObj, { silFailureKey: recordKey });
    },

    _triggerSilurianMiracleVictory() {
      const miracle = this._resolveSilurianMiracle();
      this._addLog(`✨ 志留纪演化奇迹达成：诞生平行新物种「${miracle.speciesName}」！`, "heal");
      this._pushState(false);
      this._showMiracleVictoryScreen(miracle, {
        chapterId: "silurian",
        scene: "sil_paradise",
        replayLabel: "重温志留纪（挑战正史）",
        onReplay: () => this.startSilurian(false)
      });
    },

    async _triggerSilurianVictory() {
      this.ledger.silurian_cleared = true;
      const ch = getChapterLedger(this.ledger, "silurian");
      ch.cleared = true;
      global.Platform?.unlockAchievement?.("ACH_SILURIAN_CLEAR");
      const me = this.game.players[silurian.playerPid];
      if (me && Array.isArray(me.traits)) {
        me.traits = me.traits.map(t => (t && t.id === "primitive_jaw")
          ? { id: "secondary_jaw", name: "次生颌", desc: "由前颌骨、上颌骨与齿骨包覆加固的次生颌，咬合稳固而有力。" }
          : t);
      }
      this.ledger.unlocked_traits = (this.ledger.unlocked_traits || []).filter(tr => tr !== "primitive_jaw");
      for (const tr of ["secondary_jaw", "teeth", "myelin", "paired_fins", "swim_bladder", "semicircular", "neck_joint"]) {
        if (!this.ledger.unlocked_traits.includes(tr)) {
          this.ledger.unlocked_traits.push(tr);
        }
      }
      saveLedger(this.ledger);
      this._refreshLobbyChapters();
      this._addLog("🏆 志留纪正史通关！你跑赢了红皇后，确立了早期硬骨鱼黄金蓝图，解锁泥盆纪！", "heal");
      this._pushState(false);
      safeSound("win");

      const v = this.level.copy.victory;
      this._showCinemaHtml(`
        <div class="sc-cinema-stage sc-cinema-settlement">
          ${buildSceneHtml("sil_paradise")}
          <div class="sc-cinema-body">
            <div class="text-[11px] font-bold tracking-[0.14em] uppercase text-amber-300">${escapeHtml(v.kicker)}</div>
            <h2 class="text-lg sm:text-xl font-bold text-[#fffbeb] font-serif-title mt-1">${escapeHtml(v.title)}</h2>
            <p class="mt-2 text-xs sm:text-sm text-[#e6f1ee] leading-relaxed">${escapeHtml(v.body)}</p>
            <p class="mt-2 text-xs sm:text-sm text-[#f7e7c4] leading-relaxed">${escapeHtml(v.upgradeNote)}</p>
            ${buildScienceBoxHtml(v.scienceTitle, v.scienceBody, false)}
            <p class="mt-2.5 text-xs text-amber-200/90 leading-relaxed">${escapeHtml(v.epilogue)}</p>
          </div>
          <div class="sc-cinema-footer flex items-center justify-end gap-2 flex-wrap">
            <button type="button" id="sc-sil-win-ledger" class="px-3.5 py-2 rounded-xl bg-amber-950/75 hover:bg-amber-900 text-amber-200 border border-amber-400/35 text-xs font-semibold transition">📜 查看演化日志</button>
            <button type="button" id="sc-sil-win-replay" class="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sky-100 text-xs font-semibold transition">重温志留纪乐园</button>
            <button type="button" id="sc-sil-win-exit" class="sc-lobby-btn-primary px-5 py-2 rounded-xl text-sm font-bold">保存特征并返回大厅</button>
          </div>
        </div>
      `);
      document.getElementById("sc-sil-win-ledger").onclick = () => {
        safeSound("click");
        this.exit();
        this.openLedger("silurian");
      };
      document.getElementById("sc-sil-win-replay").onclick = () => {
        safeSound("click");
        this._hideCinema();
        this.startSilurian(false);
      };
      document.getElementById("sc-sil-win-exit").onclick = () => {
        safeSound("click");
        this.exit();
      };
    },

    _hideTraitHoverTip() {
      const tip = document.getElementById("sc-trait-hover-tooltip");
      if (tip) {
        tip.classList.remove("sc-tip-show");
        tip._anchorEl = null;
      }
    },

    _showTraitHoverTip(anchorEl, titleText, descText) {
      let tip = document.getElementById("sc-trait-hover-tooltip");
      if (!tip) {
        tip = document.createElement("div");
        tip.id = "sc-trait-hover-tooltip";
        tip.className = "sc-trait-hover-tooltip";
        document.body.appendChild(tip);
        document.addEventListener("click", (ev) => {
          if (!ev.target.closest("[data-sc-trait]") && !ev.target.closest("#sc-trait-hover-tooltip")) {
            this._hideTraitHoverTip();
          }
        });
      }
      tip._anchorEl = anchorEl;
      tip.innerHTML = `<div class="sc-trait-hover-tooltip-title">${escapeHtml(titleText)}</div><div class="sc-trait-hover-tooltip-desc">${escapeHtml(descText || "")}</div>`;
      tip.classList.add("sc-tip-show");
      const rect = anchorEl.getBoundingClientRect();
      const tipRect = tip.getBoundingClientRect();
      let left = rect.left + rect.width / 2 - tipRect.width / 2;
      left = Math.max(10, Math.min(window.innerWidth - tipRect.width - 10, left));
      let top = rect.top - tipRect.height - 8;
      if (top < 10) top = rect.bottom + 8;
      tip.style.left = `${Math.round(left)}px`;
      tip.style.top = `${Math.round(top)}px`;
    },

    _renderIconOnlyTraitRow(p, card) {
      let row = card.querySelector(".sc-card-trait-row");
      if (!row) {
        row = document.createElement("div");
        row.className = "sc-card-trait-row sc-traits-icon-only";
        card._parts.attrs.insertAdjacentElement("afterend", row);
      } else {
        row.classList.add("sc-traits-icon-only");
      }
      const list = (p.traits || []).map(t => (typeof t === "string" ? { name: t, desc: "" } : t)).filter(t => t && t.name);
      const key = `icononly:${this.level?.id || "std"}:${list.map(t => t.name).join("|")}`;
      if (row.dataset.trait !== key) {
        row.dataset.trait = key;
        const getIcon = Shared.getTraitIcon || ((n) => (Shared.TRAIT_ICONS && Shared.TRAIT_ICONS[n]) || "");
        const getDisp = Shared.getTraitDisplayName || ((n) => n);
        const fallbackSvg = `<svg class="sc-jaw-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="#1e3533" stroke="#e5c787" stroke-width="1.5"/><circle cx="12" cy="12" r="3" fill="#e5c787"/></svg>`;
        row.innerHTML = `
          <span class="sc-card-trait-label">进化特征</span>
          ${list.map((t, idx) => {
            const disp = getDisp(t.name);
            const iconHtml = getIcon(t.name) || (Shared.TRAIT_ICONS && Shared.TRAIT_ICONS[t.name]) || fallbackSvg;
            return `<button type="button" class="sc-card-trait-pill" data-sc-trait="${escapeHtml(t.name)}" data-sc-trait-idx="${idx}" aria-label="${escapeHtml(disp)}">${iconHtml}<span class="sc-trait-text-sr">${escapeHtml(disp)}</span></button>`;
          }).join("")}
        `;
        row.querySelectorAll("[data-sc-trait]").forEach(btn => {
          const item = list[Number(btn.dataset.scTraitIdx)] || { name: btn.dataset.scTrait, desc: "" };
          const disp = getDisp(item.name);
          btn.addEventListener("mouseenter", () => this._showTraitHoverTip(btn, disp, item.desc));
          btn.addEventListener("mouseleave", () => this._hideTraitHoverTip());
          btn.addEventListener("focus", () => this._showTraitHoverTip(btn, disp, item.desc));
          btn.addEventListener("blur", () => this._hideTraitHoverTip());
          btn.onclick = (e) => {
            e.stopPropagation();
            const tip = document.getElementById("sc-trait-hover-tooltip");
            if (tip && tip.classList.contains("sc-tip-show") && tip._anchorEl === btn) {
              this._hideTraitHoverTip();
            } else {
              this._showTraitHoverTip(btn, disp, item.desc);
            }
          };
        });
      }
      return row;
    },

    _showSilurianIconNotice() {
      return new Promise(resolve => {
        const existing = document.getElementById("sc-sil-icon-notice");
        if (existing) existing.remove();
        const wrap = document.createElement("div");
        wrap.id = "sc-sil-icon-notice";
        wrap.className = "sc-mini-notice-backdrop";
        wrap.innerHTML = `
          <div class="sc-mini-notice-card">
            <div class="text-[11px] tracking-[0.12em] uppercase text-amber-300">界面提示</div>
            <h3 class="text-base text-[#fbf4e4] font-serif-title mt-1">进化特征已简化为图标</h3>
            <p class="mt-2 text-xs sm:text-sm text-[#dfe9e6] leading-relaxed">从志留纪开始，你携带的进化特征会越来越多。为保持角色卡片清晰整洁，卡面上的进化特征已统一简化为图标表示。你可以将鼠标悬停在任意图标上查看详情，手机端轻触图标即可查看。</p>
            <div class="mt-4 flex justify-end">
              <button type="button" id="sc-sil-icon-notice-ok" class="sc-lobby-btn-primary px-4 py-1.5 rounded-xl text-xs sm:text-sm">知道了</button>
            </div>
          </div>
        `;
        document.body.appendChild(wrap);
        document.getElementById("sc-sil-icon-notice-ok").onclick = () => {
          safeSound("click");
          wrap.remove();
          resolve();
        };
      });
    }
  });

  Shared.registerChapter({
    id: "silurian",
    dlcId: null,
    bgmTrack: "silurian",
    bodyClasses: ["sc-campaign-silurian"],
    level: silurian,
    portraits: global.SILURIAN_PORTRAITS || {},
    sceneArt: {
      sil_xiushan: silArt.xiushan,
      sil_paradise: silArt.paradise,
      sil_hunt: silArt.hunt,
      sil_pterygotus_warn: silArt.pterygotusWarn,
      sil_fossil: silArt.fossil
    },
    initialGameConfig: {
      currentEraBuffs: [],
      currentEvent: "志留纪有颌类辐射",
      currentEventDesc: "红皇后军备竞赛开启；生态位跌至危急线将被更强新物种替补，K策略食肉每4回合繁殖一次"
    },
    onBeginMatch: async (engine) => {
      engine._addLog("=== 志留纪乐园 4.36 亿年前 扬子古海 ===", "round");
      engine._addLog("你投胎为早期有颌鱼奇迹秀山鱼，首次以食肉动物身份加入红皇后军备竞赛！", "info");
      engine._addLog("K 策略限制：食肉动物每 4 回合繁殖一次，食草动物每 2 回合繁殖一次。生物生命 ≤ 1.5 时会被场外新物种通过种间竞争取代。", "info");
      engine._emitBanner("era", "志留纪乐园 扬子古海", "红皇后军备竞赛 生态位演替已激活", engine.level.goalShort);
      engine._pushState(true);
      await engine._showSilurianIconNotice();
      if (!engine.active) return;
      engine._runSilurianRound(1);
    },
    decorateCard: (engine, p, card) => {
      if (!p.isSelf || !card._parts || !card._parts.attrs) return false;
      engine._renderIconOnlyTraitRow(p, card);
      return true;
    },
    getGoalText: (engine) => {
      const kills = engine.runState.silAmbushW2Species ? engine.runState.silAmbushW2Species.size : 0;
      const rivalDone = engine.runState.silRivalExhausted ? "✓" : "未完成";
      const breakLabel = engine.runState.silAmbushUnlocked ? "潜行击穿" : "击穿";
      return `目标：淘汰食肉对手[${rivalDone}] + ${breakLabel}超级食草[${kills}/2种]（R${engine.game.roundNum}/${engine.level.maxRounds}）`;
    },
    getBarTraitState: (engine) => {
      const me = engine.game.players[engine.level.playerPid];
      const count = (me?.traits || []).length;
      return {
        iconKey: engine.runState.silAmbushUnlocked ? "sil_ambush" : "sil_jaw",
        iconHtml: engine.runState.silAmbushUnlocked ? FIN_ICON : JAW_ICON,
        text: engine.runState.silAmbushUnlocked
          ? `潜行已觉醒 进化特征(${count})`
          : `进化特征(${count}) 点击查看`,
        urgent: false
      };
    },
    onTraitClick: () => {
      // 仅保留悬停/移动端轻触提示
    },
    getFailureView: (engine, reason, retryMode) => {
      const silFailureKey = (retryMode && typeof retryMode === "object" && retryMode.silFailureKey) ? retryMode.silFailureKey : null;
      const exactCp = (retryMode && typeof retryMode === "object" && retryMode.exactCp) ? retryMode.exactCp : null;
      const customRetryHtml = (retryMode !== "reincarnation" && typeof engine._getSilurianRetryButtonsHtml === "function")
        ? engine._getSilurianRetryButtonsHtml(silFailureKey, exactCp)
        : "";
      return {
        scene: "sil_fossil",
        logSummary: `📜 演化日志已记录：第 ${engine.ledger.silurian_attempts} 次志留纪试错`,
        restartLabel: retryMode === "reincarnation" ? "重新投胎" : "快速重开（跳过开场）",
        onRestart: retryMode === "reincarnation" ? () => engine._runSilurianReincarnation() : null,
        customRetryHtml,
        bindCustomEvents: (eng) => {
          document.querySelectorAll("[data-sil-cp]").forEach(btn => {
            btn.onclick = () => {
              safeSound("click");
              eng._hideCinema();
              if (typeof eng._resumeSilurianCheckpoint === "function") {
                eng._resumeSilurianCheckpoint(btn.dataset.silCp);
              }
            };
          });
        }
      };
    },
    onExit: (engine) => {
      engine.silurianCheckpoints = {};
      if (typeof engine._hideTraitHoverTip === "function") engine._hideTraitHoverTip();
      const notice = document.getElementById("sc-sil-icon-notice");
      if (notice) notice.remove();
    },
    start: (campaign, skipIntro = false) => campaign.startSilurian(skipIntro),
    readArchive: ledger => {
      const ch = getChapterLedger(ledger, "silurian");
      const eggOpts = [
        ...silurian.reincarnation.choices.filter(c => c.outcome === "death").map(o => ({ ...o, qNum: 1 })),
        ...silurian.milestones.r4Choice.options.filter(o => o.role === "egg").map(o => ({ ...o, qNum: 2 })),
        ...silurian.milestones.r7Choice.options.filter(o => o.role === "egg").map(o => ({ ...o, qNum: 3 })),
        ...silurian.milestones.r10DiscardAndChoose.options.filter(o => o.role === "egg").map(o => ({ ...o, qNum: 4 }))
      ];
      const allChoices = eggOpts.map(opt => ({
        key: `${opt.qNum}${opt.key}`,
        label: opt.label,
        deathTitle: opt.deathTitle,
        unlocked: (ch.choices || []).includes(opt.id)
          || (opt.outcome === "death" && (ledger.silurian_reincarnation_deaths || []).includes(opt.key))
          || (opt.id === "egg_lung" && (ledger.silurian_death_keys || []).includes("wrongLung"))
      }));
      const collected = allChoices.filter(c => c.unlocked);
      const miracles = (silurian.miracles || []).map(m => ({
        ...m,
        unlocked: (ch.miracles || []).includes(m.id)
      }));
      return {
        attempts: ledger.silurian_attempts,
        cleared: Boolean(ledger.silurian_cleared),
        allChoices,
        collected,
        totalChoices: allChoices.length,
        choiceTitle: "志留纪 错误选项图鉴",
        choiceCountLabel: "已解锁错误选项",
        notesTitle: "志留纪演化观察笔记",
        notes: [
          {
            title: "远视主义进化路线",
            unlocked: (ledger.silurian_death_keys || []).includes("wrongLung") || (ch.choices || []).includes("egg_lung"),
            text: "提前四千万年点出【原始肺】冲上荒芜的志留纪滩涂，晒成了第一批咸鱼干。"
          },
          {
            title: "高速巡航却难熬饥荒",
            unlocked: (ledger.silurian_death_keys || []).includes("wrongCartilage"),
            text: "选择【全身软骨化】失去静水悬停，虽能正面撕咬却因持续耗能折戟于饥荒。"
          },
          {
            title: "脑子够用，就是手慢半拍",
            unlocked: (ledger.silurian_death_keys || []).includes("wrongElectro"),
            text: "点了【电感受器】与【强化脑叶】却错失【髓鞘】，算得再准也因神经传导慢半拍无缘潜行伏击。"
          },
          {
            title: "路径依赖的代价",
            unlocked: (ledger.silurian_death_keys || []).includes("keptArmor"),
            text: "舍不得脱下旧甲或错失前置特征，被红皇后甩出了赛道。"
          },
          {
            title: "寻衅滋事犯",
            unlocked: (ledger.silurian_death_keys || []).includes("enragedBossDeath"),
            text: "前 10 回合未加固骨甲却三次主动挑衅海洋霸主，被彻底激怒的对手连续反击拍成化石。"
          },
          {
            title: "神技在手，到死不用",
            unlocked: Boolean(ledger.silurian_unused_ambush_mock) || (ledger.silurian_death_keys || []).includes("unusedAmbushMock"),
            text: "好不容易觉醒了潜行伏击，却硬是到死一次都没点过。"
          },
          {
            title: "K策略掠食者的饥荒",
            unlocked: (ledger.silurian_death_keys || []).includes("starvation"),
            text: "连续未成功捕食，在漫长的 4 回合繁殖冷却中于饥饿里消亡。"
          },
          {
            title: "平庸地活着",
            unlocked: (ledger.silurian_death_keys || []).includes("timeout"),
            text: "熬满 22 回合却未能同时淘汰食肉竞争对手并击穿 2 种超级食草动物。"
          },
          {
            title: "重甲坦克的黄昏",
            unlocked: (ledger.silurian_death_keys || []).includes("wrongThickArmor"),
            text: "第 4 回合选择了【骨甲再加固】与【厚重颌板】，虽在正面推搡中底气十足，却因缺乏真正牙齿而在破壳效率上吃了亏。"
          },
          {
            title: "自废武功：扔掉吃饭家伙",
            unlocked: (ledger.silurian_death_keys || []).includes("discardedJaw"),
            text: "第 10 回合断舍离时居然舍弃了【初生颌】或【颌齿】，好不容易爬上掠食者生态位，转头又把最核心的咬合武器丢回了海底。"
          },
          {
            title: "抽掉自己的主心骨",
            unlocked: (ledger.silurian_death_keys || []).includes("discardedSpine"),
            text: "第 10 回合断舍离时竟然把【原始脊椎】舍弃了，从寒武纪一路攒到志留纪的脊梁骨说扔就扔，连游泳发力都成了奢望。"
          },
          {
            title: "刚装上的光纤说剪就剪",
            unlocked: (ledger.silurian_death_keys || []).includes("discardedMyelin"),
            text: "第 10 回合断舍离时舍弃了【髓鞘】或【侧线】，让刚刚建立起来的高速神经反射与水流雷达瞬间瘫痪，无缘潜行伏击。"
          },
          {
            title: "背着沉重鱼刺去潜行",
            unlocked: (ledger.silurian_death_keys || []).includes("keptSpineFin"),
            text: "第 10 回合舍弃了骨甲却舍不得丢掉【粗大前鳍棘】，拖着沉重的前鳍棘根本无法在水中静默悬停，潜行伏击功亏一篑。"
          },
          {
            title: "又想穿重甲，又想当鲨鱼",
            unlocked: (ledger.silurian_death_keys || []).includes("armorCartilageConflict"),
            text: "R4 加厚骨甲、R10 又点出全身软骨化，前后两种截然相反的生存路线在体内打了一架。"
          },
          {
            title: "光有下巴没长牙",
            unlocked: (ledger.silurian_death_keys || []).includes("toothlessHunter"),
            text: "点出重甲与电感受器却始终没长出真正的颌齿，看清猎物破绽也咬不下去。"
          },
          {
            title: "角管虫的移动血包",
            unlocked: (ledger.silurian_death_keys || []).includes("parasiteDrainedSil"),
            text: "忙着和海蝎与麒麟鱼周旋，忘了自我清洁，最终被角管虫吸干了最后一滴血。"
          },
          {
            title: "倒在长吻麒麟鱼的铁蹄下",
            unlocked: (ledger.silurian_death_keys || []).includes("rivalShowdownKO"),
            text: "在与重装盾皮鱼长吻麒麟鱼的正面种间竞争中耗尽了最后一口生机。"
          }
        ],
        miracles,
        traitHint: "正史通关后收藏硬骨鱼核心蓝图（颌齿、髓鞘、灵活偶鳍、鱼鳔等）。",
        traits: ledger.silurian_cleared ? ["primitive_spine", "lateral_line", "secondary_jaw", "teeth", "myelin", "nostrils", "neck_joint", "paired_fins", "semicircular", "swim_bladder"] : []
      };
    }
  });
})(window);
