// ============================================================================
// 《竞生岛》单机剧情战役 第三关：志留纪乐园（扬子古海）状态机模块
// 路径：public/expansions/story-campaign/engine/silurian-engine.js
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
    copyRunState,
    clampHp,
    safeSound,
    JAW_ICON,
    FIN_ICON,
    buildSceneHtml
  } = Shared;

  const silArt = silurian.art || {};

  Object.assign(StoryCampaign, {
    startSilurian(skipIntro = false) {
      if (!global.SILURIAN_LEVEL_3) return;
      this._prepareChapterStart("silurian");
      this.silurianCheckpoints = {};
      this.ledger.silurian_attempts = (this.ledger.silurian_attempts || 0) + 1;
      saveLedger(this.ledger);
      this.runState.silWave1Pool = JSON.parse(JSON.stringify(this.level.replacementPools.herbivoreWave1));
      this.runState.silWave2Pool = JSON.parse(JSON.stringify(this.level.replacementPools.herbivoreWave2));
      this.runState.silCarnPool = JSON.parse(JSON.stringify(this.level.replacementPools.carnivoreWave1));
      this.runState.silRivalExhausted = false;
      this.runState.silAmbushW2Species = new Set();
      this.runState.silPreyFailShown = false;
      this.runState.silCompeteFailShown = false;
      this.runState.silEarlyCompeteCount = 0;
      this.runState.silBossEnraged = false;
      this.runState.silHasTeeth = false;
      this.runState.silHasSpine = false;
      this.runState.silHasThickArmor = false;
      this.runState.silHasMyelin = false;
      this.runState.silR10Done = false;
      this.runState.silAmbushUnlocked = false;
      this.runState.silEverUsedAmbush = false;
      this.runState.silWrongBuildReason = null;
      this.runState.silFirstAmbushShown = false;
      this.runState.silRivalWeakShown = false;
      this.runState.silLastAmbushRound = -99;
      this.runState.silAmbushArmed = null; // { targetId, activeRound }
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
            <div class="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
              ${rc.choices.map(c => `
                <button type="button" class="sc-milestone-option" data-reinc-key="${escapeHtml(c.key)}">
                  <div class="text-xs sm:text-sm font-bold text-amber-200">${escapeHtml(c.key)}. ${escapeHtml(c.label)}</div>
                  <div class="text-[11px] text-slate-300 mt-0.5">${escapeHtml(c.sub)}</div>
                </button>
              `).join("")}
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
            if (!this.ledger.silurian_reincarnation_deaths.includes(picked.key)) {
              this.ledger.silurian_reincarnation_deaths.push(picked.key);
              saveLedger(this.ledger);
            }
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
        // 当非玩家动物灭绝，或生命降至危急线（≤ 1.5 血）且有更进化替补时，由场外新物种通过种间竞争击杀取代！
        const isCritical = p.alive && p.hp <= 1.5;
        const canReplace = (!p.alive || isCritical) && (
          ((global.GameIds ? global.GameIds.isHerbivore(p) : p.role === "食草动物") && ((roundNum < 10 && p.wave === 0 && this.runState.silWave1Pool.length) || (roundNum >= 10 && p.wave < 2 && this.runState.silWave2Pool.length) || (!p.alive && (this.runState.silWave1Pool.length || this.runState.silWave2Pool.length)))) ||
          ((global.GameIds ? global.GameIds.isCarnivore(p) : p.role === "食肉动物") && p.wave === 0 && this.runState.silCarnPool.length)
        );
        if (!canReplace) continue;

        const nextSpec = this._silPickReplacementSpec(p, roundNum);
        if (!nextSpec) continue;

        if (p.alive) {
          // 场外新物种滑出卡牌，播放种间竞争击杀动画！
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

        // 若玩家上一回合潜行锁定了即将被取代的目标，则清除失效的潜行蓄力
        if (this.runState.silAmbushArmed && this.runState.silAmbushArmed.targetId === p.pid) {
          this.runState.silAmbushArmed = null;
          this._addLog(`💨 你潜行锁定的目标 ${p.name} 已被生态演替取代，潜行伏击蓄力随之失效。`, "info");
        }

        // 正式替换入场
        p.name = nextSpec.name;
        p.species = nextSpec.species;
        p.emoji = nextSpec.emoji;
        p.talent = nextSpec.talent;
        p.taxonomicGroup = nextSpec.taxonomicGroup;
        p.hp = nextSpec.hp;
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

      // 4. 第 3 顺位：食草动物（吃植物、2回合繁殖、建立兼性互利共生、种间竞争演替）
      await this._runSilurianHerbivoresTurn(roundNum);
      if (!this.active || this._checkSilurianEnd()) return;

      // 5. 回合末：严格遵守原版饥饿扣血规则（仅连续 2 回合未成功捕食才扣 1 血）
      for (const p of this.game.players.slice(1, 6)) {
        if (!p.alive) continue;
        if (!p.fedThisRound) {
          p.roundsSinceFed += 1;
          if (p.roundsSinceFed >= 2) {
            p.hp = clampHp(p.hp - 1);
            this._addLog(`⚠ ${p.name} 连续 ${p.roundsSinceFed} 回合未成功捕食，因饥饿 -1 血（→ ${fmtHp(p.hp)}）`, "danger");
            if (p.hp <= 0) this._silKillPlayer(p);
          }
        } else {
          p.roundsSinceFed = 0;
        }
      }
      this._pushState(false);
      await this._sleep(700);
      if (!this.active || this._checkSilurianEnd()) return;

      // 检查回合末是否有非玩家动物降至危急线（≤ 1.5 血）触发场外竞争取代
      await this._silProcessReplacements(roundNum);
      if (!this.active || this._checkSilurianEnd()) return;

      // 长吻麒麟鱼跌至残血时弹窗提醒收割
      const rival = this.game.players[1];
      if (roundNum >= 12 && rival.alive && rival.wave === 1 && rival.hp <= 3 && this.runState.silAmbushUnlocked && !this.runState.silRivalWeakShown) {
        this.runState.silRivalWeakShown = true;
        await this._showNarrativeModal(this.level.copy.rivalWeakModal);
        if (!this.active) return;
      }

      // 6. 特征演化里程碑（R4 末、R7 末、R10 末）——进入抉择前自动记录中盘检查点
      if (roundNum === 4) {
        this._saveSilurianCheckpoint("sil_r4", 4, "第 4 回合演化前");
        await this._runSilurianMilestoneR4();
        if (!this.active) return;
      } else if (roundNum === 7) {
        this._saveSilurianCheckpoint("sil_r7", 7, "第 7 回合演化前");
        await this._runSilurianMilestoneR7();
        if (!this.active) return;
      } else if (roundNum === 10) {
        this._saveSilurianCheckpoint("sil_r10", 10, "第 10 回合终极演化前");
        await this._runSilurianMilestoneR10();
        if (!this.active) return;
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
        if (host.hp <= 0) this._silKillPlayer(host);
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

      // 要求 7 & 8：若玩家前 3 回合未主动发起种间竞争，则在 R3 由翼肢鲎主动发起并确保玩家失败，弹窗解释
      if (roundNum === 3 && !this.runState.silCompeteFailShown && me.alive) {
        this.runState.silCompeteFailShown = true;
        rival.competedWith.push(me.pid);
        me.competedWith.push(rival.pid);
        rival.hp = clampHp(rival.hp - 0.5);
        me.hp = clampHp(me.hp - 1.5);
        this._emitCompetition(rival.pid, me.pid, "种间竞争 (6 vs 2)", 6, 2);
        this._addLog(`🎲 ${rival.name} 主动向你发起种间竞争（6 vs 2），你落败 -1.5 血（→ ${fmtHp(me.hp)}）！`, "danger");
        if (me.hp <= 0) this._silKillPlayer(me);
        this._pushState(false);
        await this._sleep(AI_CARNIVORE_MS);
        if (me.alive) {
          await this._showNarrativeModal(this.level.copy.firstCompeteFailModal);
        }
        return;
      }

      // 要求 17：严格遵守 K 策略（4回合繁殖）与常规捕食逻辑，绝不无故跳过捕食或额外扣血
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
          const r = Math.random();
          if (r < 0.45) {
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
          // 要求 19 & 20：最后登场的超级食草动物高度倾向于防御且 80% 免伤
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

      // 若海洋霸主被前中期 3 次挑衅彻底激怒，或在 R11+ 面对未解锁潜行的玩家，顺手发起种间竞争反击
      const enragedAttack = this.runState.silBossEnraged && rival.alive && me.alive;
      const lateWrongAttack = roundNum >= 11 && rival.alive && rival.wave === 1 && me.alive && !this.runState.silAmbushUnlocked && rival.hp >= 3;
      if (enragedAttack || lateWrongAttack) {
        await this._sleep(600);
        let r1, r2;
        if (enragedAttack && !this.runState.silR10Done && !this.runState.silHasThickArmor) {
          // 激怒状态下，霸主在 R10 蜕变前占据绝对压制优势
          r1 = 4 + Math.floor(Math.random() * 3);
          r2 = 1 + Math.floor(Math.random() * 3);
        } else {
          r1 = 1 + Math.floor(Math.random() * 6);
          r2 = 1 + Math.floor(Math.random() * 6);
        }
        rival.competedWith.push(me.pid);
        me.competedWith.push(rival.pid);
        if (r1 === r2) {
          rival.hp = clampHp(rival.hp - 1); me.hp = clampHp(me.hp - 1);
        } else if (r1 > r2) {
          rival.hp = clampHp(rival.hp - 0.5); me.hp = clampHp(me.hp - 1.5);
        } else {
          rival.hp = clampHp(rival.hp - 1.5); me.hp = clampHp(me.hp - 0.5);
        }
        this._emitCompetition(rival.pid, me.pid, `${enragedAttack ? "震怒反击" : "种间竞争"} (${r1} vs ${r2})`, r1, r2);
        this._addLog(`🎲 ${enragedAttack ? "被激怒的 " : ""}${rival.name} 向你发起种间竞争（${r1} vs ${r2}），你 → ${fmtHp(me.hp)}，对手 → ${fmtHp(rival.hp)}`, "danger");
        if (me.hp <= 0) {
          if (enragedAttack && !this.runState.silWrongBuildReason) {
            this.runState.silWrongBuildReason = "enragedBossDeath";
          }
          this._silKillPlayer(me);
        }
        if (rival.hp <= 0) this._silKillPlayer(rival);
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

      // 清理过期、目标已阵亡或已被新物种顶替的潜行伏击蓄力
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

      // K策略繁殖：每 4 回合冷却一次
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
        const canAmbush = this.runState.silAmbushUnlocked
          && (roundNum - this.runState.silLastAmbushRound >= 2)
          && !this.runState.playerActedTypes.has("animal_prey")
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
            enabled: herbs.length > 0 && !this.runState.playerActedTypes.has("animal_prey") && !this.runState.playerActedTypes.has("stealth_ambush")
          },
          ...(this.runState.silAmbushUnlocked ? [{
            type: "stealth_ambush",
            label: "🥷 潜行伏击",
            tip: "放弃本回合捕食并锁定一只食草动物，下一回合亲自点击“捕食”选中该目标即可无视防御与绝地反击造成 3 伤、自身 +2 血（冷却 1 回合）。",
            color: "purple",
            needsTarget: true,
            validTargets: herbs,
            enabled: canAmbush
          }] : []),
          {
            type: "compete",
            label: "种间竞争",
            tip: "与另一位食肉动物掷骰比大小（平局各 -1；大者 -0.5，小者 -1.5）。淘汰对手触发竞争释放！",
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

            // 要求 15：玩家手动点击捕食，若命中上一回合潜行锁定的目标，结算潜行伏击！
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
              // R1-R3 优先保底（若前3回合未捕食则R4兜底），确保玩家在 R4 选特征前至少遭遇一次捕食失败并弹窗说明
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
              // 第一代替补（始石燕/王冠虫/修水鱼）：高防御，有【颌齿】显著提高咬穿率
              const blockProb = this.runState.silHasTeeth ? 0.25 : 0.65;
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
              // 要求 19 & 20：最后登场的超级食草动物（中华盔甲鱼/志留纪翼蛤/冠海百合）
              // 强烈倾向防御且 80% 完全免伤（不送绝地反击！）
              if (Math.random() < 0.8) {
                this._emitAction(me.pid, tgt.pid, "buff", "shield", "重盾防御免伤!");
                this._addLog(`🛡️ 超级食草动物 ${tgt.name} 发动防御完全免伤！正面普通捕食极难奏效！`, "danger");
              } else {
                tgt.hp = clampHp(tgt.hp - 1);
                me.hp = clampHp(me.hp + 1);
                me.fedThisRound = true;
                this._emitPredation(me.pid, tgt.pid, "勉强擦伤 (+1)");
                this._addLog(`🐟 你勉强擦伤了 ${tgt.name}（你 +1 → ${fmtHp(me.hp)}，猎物 → ${fmtHp(tgt.hp)}），但并未触发潜行破防。`, "info");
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
            me.competedWith.push(tgt.pid);
            tgt.competedWith.push(me.pid);

            let r1, r2;
            const forceEarlyFail = roundNum <= 3 && !this.runState.silCompeteFailShown;
            if (forceEarlyFail) {
              r1 = 2;
              r2 = 6;
            } else if (!this.runState.silR10Done) {
              if (this.runState.silHasThickArmor) {
                r1 = 1 + Math.floor(Math.random() * 6);
                r2 = 1 + Math.floor(Math.random() * 6);
              } else {
                // 未点骨甲再加固时，前中期种间竞争大概率失败（隐藏概率）
                r1 = 1 + Math.floor(Math.random() * 3);
                r2 = 4 + Math.floor(Math.random() * 3);
              }
            } else if (this.runState.silAmbushUnlocked) {
              // 完成最终正确选择后，提高种间竞争胜率
              r1 = 3 + Math.floor(Math.random() * 4);
              r2 = 1 + Math.floor(Math.random() * 4);
            } else {
              r1 = 1 + Math.floor(Math.random() * 6);
              r2 = 1 + Math.floor(Math.random() * 6);
            }

            if (r1 === r2) {
              me.hp = clampHp(me.hp - 1); tgt.hp = clampHp(tgt.hp - 1);
            } else if (r1 > r2) {
              me.hp = clampHp(me.hp - 0.5); tgt.hp = clampHp(tgt.hp - 1.5);
            } else {
              me.hp = clampHp(me.hp - 1.5); tgt.hp = clampHp(tgt.hp - 0.5);
            }
            this._emitCompetition(me.pid, tgt.pid, `种间竞争 (${r1} vs ${r2})`, r1, r2);
            this._addLog(`🎲 你对 ${tgt.name} 发起种间竞争（${r1} vs ${r2}），你 → ${fmtHp(me.hp)}，对手 → ${fmtHp(tgt.hp)}`, r1 >= r2 ? "heal" : "danger");
            if (tgt.hp <= 0) this._silKillPlayer(tgt);
            if (me.hp <= 0) this._silKillPlayer(me);
            this._pushState(false);
            await this._sleep(750);

            if (roundNum <= 10) {
              this.runState.silEarlyCompeteCount = (this.runState.silEarlyCompeteCount || 0) + 1;
            }
            if (!me.alive && this.runState.silBossEnraged && !this.runState.silWrongBuildReason) {
              this.runState.silWrongBuildReason = "enragedBossDeath";
            }
            // 首次种间竞争失败弹窗
            if (forceEarlyFail && me.alive) {
              this.runState.silCompeteFailShown = true;
              await this._showNarrativeModal(this.level.copy.firstCompeteFailModal);
            }
            // 前 10 回合内第 2 次主动发动种间竞争且未选【骨甲再加固】：海洋霸主第一人称严厉警告
            if (roundNum <= 10 && !this.runState.silHasThickArmor && !this.runState.silBossWarned && this.runState.silEarlyCompeteCount === 2 && me.alive) {
              this.runState.silBossWarned = true;
              this._addLog("⚠️ 海洋霸主向你发出低沉警告：不要再继续挑衅，否则将面临严重后果！", "danger");
              const warnScene = tgt.species === "翼肢鲎" ? "sil_pterygotus_warn" : "sil_hunt";
              await this._showNarrativeModal({ ...this.level.copy.bossWarningModal, scene: warnScene });
            }
            // 前 10 回合内第 3 次主动发动种间竞争且未选【骨甲再加固】：激怒海洋霸主！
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
        // 食草动物保持原版 2 回合繁殖一次
        if (h.hp <= 2.5 && (roundNum - lastRep >= 2)) {
          this.runState.silLastReproByPid[h.pid] = roundNum;
          this.runState.silPendingReproByPid[h.pid] = roundNum + 1;
          this._addLog(`🐣 ${h.name} 选择了繁殖（下回合 +2 血）`, "info");
          continue;
        }
        // 摄食植物 +1
        h.hp = clampHp(h.hp + 1);
        h.fedThisRound = true;

        // 要求 18：食草动物之间主动建立兼性互利共生（每回合 +0.5 血），带连线动画与日志！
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

        // 用种间竞争自然推动老旧食草降至危急线并触发场外替补
        if (roundNum >= 6 && h.wave === 1) {
          const old = this.game.players.slice(3, 6).find(x => x.alive && x.wave === 0);
          if (old) {
            h.competedWith.push(old.pid); old.competedWith.push(h.pid);
            h.hp = clampHp(h.hp - 0.5); old.hp = clampHp(old.hp - 1.5);
            this._emitCompetition(h.pid, old.pid, "种间竞争 (5 vs 2)", 5, 2);
            this._addLog(`🎲 ${h.name} 向初代食草 ${old.name} 发起种间竞争挤压生态位（${old.name} → ${fmtHp(old.hp)}）`, "info");
            if (old.hp <= 0) this._silKillPlayer(old);
            this._pushState(false);
            await this._sleep(600);
          }
        }
        if (roundNum >= 10 && h.wave === 2) {
          const old = this.game.players.slice(3, 6).find(x => x.alive && x.wave < 2);
          if (old) {
            h.competedWith.push(old.pid); old.competedWith.push(h.pid);
            h.hp = clampHp(h.hp - 0.5); old.hp = clampHp(old.hp - 1.5);
            this._emitCompetition(h.pid, old.pid, "种间竞争 (6 vs 2)", 6, 2);
            this._addLog(`🎲 ${h.name} 向旧代食草 ${old.name} 发起种间竞争（${old.name} → ${fmtHp(old.hp)}）`, "info");
            if (old.hp <= 0) this._silKillPlayer(old);
            this._pushState(false);
            await this._sleep(600);
          }
        }
      }

      // 若 R6 末 3 只初代食草全活，将最弱一只压入 1.5 血危急线，让场外始石燕通过种间竞争动画登场
      if (roundNum === 6 && this.game.players.slice(3, 6).every(h => h.alive && h.wave === 0) && this.runState.silWave1Pool.length) {
        const weakest = this.game.players.slice(3, 6).sort((a, b) => a.hp - b.hp)[0];
        weakest.hp = Math.min(weakest.hp, 1.5);
      }
      // 若 R10 末场上还没有最后登场的超级食草动物，将最弱旧食草压入 1.5 血触发场外中华盔甲鱼竞争取代
      if (roundNum === 10 && this.game.players.slice(3, 6).every(h => h.alive && h.wave < 2) && this.runState.silWave2Pool.length) {
        const weakest = this.game.players.slice(3, 6).sort((a, b) => a.hp - b.hp)[0];
        weakest.hp = Math.min(weakest.hp, 1.5);
      }

      this._pushState(false);
      await this._sleep(550);
    },

    _showSilurianOptionModal(cfg) {
      return new Promise(resolve => {
        safeSound("event");
        this._showCinemaHtml(`
          <div class="sc-cinema-stage">
            <div class="sc-cinema-body">
              <div class="text-[11px] font-bold tracking-[0.14em] uppercase text-amber-300">${escapeHtml(cfg.kicker)}</div>
              <h2 class="text-lg sm:text-xl font-bold text-[#fff5dd] font-serif-title mt-1">${escapeHtml(cfg.title)}</h2>
              <p class="mt-2 text-xs sm:text-sm text-[#e6f0ed] leading-relaxed whitespace-pre-line">${escapeHtml(cfg.body)}</p>
              <div class="mt-3 flex flex-col gap-2">
                ${cfg.options.map(o => `
                  <button type="button" class="sc-milestone-option" data-sil-opt="${escapeHtml(o.id)}">
                    <div class="flex items-center justify-between gap-2">
                      <span class="text-xs sm:text-sm font-bold text-amber-200">${escapeHtml(o.title)}</span>
                      <span class="text-[10px] px-2 py-0.5 rounded-full bg-sky-900/70 text-sky-200 border border-sky-400/35">${escapeHtml(o.badge)}</span>
                    </div>
                    <p class="text-[11px] sm:text-xs text-slate-300 mt-1 leading-relaxed">${escapeHtml(o.desc)}</p>
                  </button>
                `).join("")}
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
            safeSound("heal");
            this._hideCinema();
            resolve(btn.dataset.silOpt);
          };
        });
      });
    },

    async _runSilurianMilestoneR4() {
      const me = this.game.players[this.level.playerPid];
      const pick = await this._showSilurianOptionModal(this.level.milestones.r4Choice);
      if (pick === "teeth_spine") {
        this.runState.silHasTeeth = true;
        this.runState.silHasSpine = true;
        me.traits.push(
          { id: "teeth", name: "颌齿", desc: "长在嘴里的真正牙齿，咬穿硬壳猎物更轻松。" },
          { id: "fin_spine", name: "粗大前鳍棘", desc: "胸鳍前缘的粗大硬刺，能辅助破甲，但会让身体变沉。" }
        );
        this._addLog("🦷 演化获得【颌齿】与【粗大前鳍棘】！", "heal");
      } else {
        this.runState.silHasThickArmor = true;
        if (!this.runState.silFirstWrongCp) this.runState.silFirstWrongCp = "sil_r4";
        me.traits.push(
          { id: "thick_armor", name: "骨甲再加固", desc: "把头和胸部的骨甲加厚，正面硬碰硬更有底气。" },
          { id: "heavy_jaw_plate", name: "厚重颌板", desc: "加厚嘴边的硬骨板，正面顶撞对手更占优势。" }
        );
        this._addLog("🛡️ 演化获得【骨甲再加固】与【厚重颌板】！", "info");
      }
      this._pushState(false);
    },

    async _runSilurianMilestoneR7() {
      const me = this.game.players[this.level.playerPid];
      const pick = await this._showSilurianOptionModal(this.level.milestones.r7Choice);
      if (pick === "myelin_nostrils") {
        this.runState.silHasMyelin = true;
        me.traits.push(
          { id: "myelin", name: "髓鞘", desc: "包在神经外面的绝缘套，让信号传得飞快，反应速度大增。" },
          { id: "nostrils", name: "成对鼻孔", desc: "左右一对鼻孔，像立体声一样帮你精准闻出猎物在哪边。" }
        );
        this._addLog("⚡ 演化获得【髓鞘】与【成对鼻孔】！", "heal");
      } else {
        if (!this.runState.silFirstWrongCp) this.runState.silFirstWrongCp = "sil_r7";
        me.traits.push(
          { id: "electro", name: "电感受器", desc: "嘴尖上的微弱电流探测器，能感知躲在泥沙里的猎物。" },
          { id: "brain_lobe", name: "强化脑叶", desc: "更大的大脑中枢，处理环境信息更灵敏。" }
        );
        this._addLog("⚡ 演化获得【电感受器】与【强化脑叶】！", "info");
      }
      this._pushState(false);
    },

    async _runSilurianMilestoneR10() {
      const me = this.game.players[this.level.playerPid];
      const cfg = this.level.milestones.r10DiscardAndChoose;

      let discardedIds = [];
      let finalPick = null;
      const selected = new Set();

      while (true) {
        // 第一步：强制舍弃 2 项已有特征（支持从下一步退回重新修改）
        discardedIds = await new Promise(resolve => {
          const render = () => {
            this._showCinemaHtml(`
              <div class="sc-cinema-stage">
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

        // 第二步：终极三选一（支持点“← 返回重选舍弃”回到第一步）
        finalPick = await this._showSilurianOptionModal({
          kicker: cfg.kicker,
          title: "志留纪终极演化抉择（三选一）",
          body: cfg.chooseLead,
          options: cfg.options,
          backBtnText: "← 返回重选舍弃"
        });
        if (finalPick !== "__BACK__") break;
      }

      const droppedNames = me.traits.filter(t => discardedIds.includes(t.id)).map(t => t.name);
      me.traits = me.traits.filter(t => !discardedIds.includes(t.id));
      this._addLog(`🧬 你主动舍弃了特征：${droppedNames.map(n => `${n}`).join("、")}`, "info");
      if (!Array.isArray(this.ledger.silurian_death_keys)) this.ledger.silurian_death_keys = [];
      const recordSilKey = (k) => {
        if (!this.ledger.silurian_death_keys.includes(k)) {
          this.ledger.silurian_death_keys.push(k);
          saveLedger(this.ledger);
        }
      };
      if (discardedIds.includes("primitive_jaw") || discardedIds.includes("teeth")) recordSilKey("discardedJaw");
      if (discardedIds.includes("primitive_spine")) recordSilKey("discardedSpine");
      if (discardedIds.includes("myelin") || discardedIds.includes("lateral_line")) recordSilKey("discardedMyelin");
      if (!me.traits.some(t => t.id === "bony_armor") && me.traits.some(t => t.id === "fin_spine")) recordSilKey("keptSpineFin");
      if (this.runState.silHasThickArmor) recordSilKey("wrongThickArmor");

      this.runState.silR10Done = true;

      const stillHasArmor = me.traits.some(t => ["bony_armor", "fin_spine", "thick_armor", "heavy_jaw_plate"].includes(t.id));
      const keptCore = me.traits.some(t => t.id === "teeth") && me.traits.some(t => t.id === "myelin") && me.traits.some(t => t.id === "primitive_jaw");

      if (finalPick === "fins_bladder_neck") {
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
      } else if (finalPick === "primitive_lung") {
        me.traits.push(
          { id: "primitive_lung", name: "原始肺", desc: "由前肠气囊特化而来的简易肺，可以浮出水面直接呼吸空气。" },
          { id: "lobe_fin", name: "肌质肉鳍雏形", desc: "长满肌肉的粗壮鱼鳍，为以后撑起身体打基础。" },
          { id: "choana", name: "内鼻孔雏形", desc: "把鼻孔和口腔打通的小通道，闭着嘴也能呼吸空气。" },
          { id: "shoulder", name: "强化肩带", desc: "更结实的肩膀骨架，能帮前鳍分担更多重量。" }
        );
        if (!this.runState.silFirstWrongCp) this.runState.silFirstWrongCp = "sil_r10";
        this.runState.silWrongBuildReason = "wrongLung";
        this._pushState(false);
        await this._showNarrativeModal(this.level.copy.finalPhaseGoalModal);
      } else {
        me.traits.push(
          { id: "cartilage", name: "全身软骨化", desc: "把沉重硬骨换成轻便有弹性的软骨，适合长时间高速游动。" },
          { id: "tail_fin", name: "宽大尾鳍", desc: "大而有力的尾巴，游起来推力十足。" },
          { id: "placoid", name: "楯鳞", desc: "像细沙一样顺滑的小鳞片，减少游动时的水流阻力。" },
          { id: "multi_teeth", name: "多排替换齿", desc: "像鲨鱼一样掉一颗长一颗的多排尖牙，永远锋利。" }
        );
        if (!this.runState.silFirstWrongCp) this.runState.silFirstWrongCp = "sil_r10";
        this.runState.silWrongBuildReason = "wrongCartilage";
        this._pushState(false);
        await this._showNarrativeModal(this.level.copy.finalPhaseGoalModal);
      }
      this._pushState(false);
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

    _getSilurianRetryButtonsHtml(failureKey = null) {
      const cps = this.silurianCheckpoints || {};
      const curRound = this.game ? (this.game.roundNum || 1) : 1;
      const cpRoundMap = { sil_r4: 4, sil_r7: 7, sil_r10: 10 };
      const order = ["sil_r4", "sil_r7", "sil_r10"].filter(id => Boolean(cps[id]) && cpRoundMap[id] <= curRound);
      if (!order.length) return "";

      // #6 & #7: 若为选择题/构型错误导致的失败，推荐最早做错的那一次选择；若为常规战斗/饥饿/超时出局，不标“推荐”，所有返回按钮一致
      const isChoiceFail = ["wrongLung", "wrongCartilage", "wrongElectro", "keptArmor"].includes(failureKey);
      let recommended = null;
      if (isChoiceFail) {
        if (this.runState.silFirstWrongCp && order.includes(this.runState.silFirstWrongCp)) {
          recommended = this.runState.silFirstWrongCp;
        } else if (!this.runState.silHasTeeth && order.includes("sil_r4")) {
          recommended = "sil_r4";
        } else if (!this.runState.silHasMyelin && order.includes("sil_r7")) {
          recommended = "sil_r7";
        } else {
          recommended = order[0];
        }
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

      // 回溯到较早节点时，清除所有更靠后的检查点
      if (cpId === "sil_r4") {
        delete this.silurianCheckpoints.sil_r7;
        delete this.silurianCheckpoints.sil_r10;
        await this._runSilurianMilestoneR4();
        if (!this.active) return;
        this._runSilurianRound(5);
      } else if (cpId === "sil_r7") {
        delete this.silurianCheckpoints.sil_r10;
        await this._runSilurianMilestoneR7();
        if (!this.active) return;
        this._runSilurianRound(8);
      } else if (cpId === "sil_r10") {
        await this._runSilurianMilestoneR10();
        if (!this.active) return;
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
        this._triggerSilurianFailure(this.runState.silWrongBuildReason || (this.runState.silBossEnraged ? "enragedBossDeath" : (me.roundsSinceFed >= 2 ? "starvation" : "freePlay")));
        return true;
      }
      // 要求 20：必须淘汰全部食肉对手，且用潜行伏击击穿至少 2 种不同的最后登场的超级食草动物
      if (this.runState.silRivalExhausted && this.runState.silAmbushW2Species.size >= 2) {
        this._triggerSilurianVictory();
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
      if (!this.runState.silAmbushUnlocked) {
        reasonObj.body = `${reasonObj.body}\n\n提示：你在本局中还没有解锁潜行伏击。`;
      }
      this._showFailureScreen(reasonObj, { silFailureKey: recordKey });
    },

    async _triggerSilurianVictory() {
      this.ledger.silurian_cleared = true;
      global.Platform?.unlockAchievement?.("ACH_SILURIAN_CLEAR");
      for (const tr of ["teeth", "myelin", "paired_fins", "swim_bladder", "semicircular", "neck_joint"]) {
        if (!this.ledger.unlocked_traits.includes(tr)) {
          this.ledger.unlocked_traits.push(tr);
        }
      }
      saveLedger(this.ledger);
      this._refreshLobbyChapters();
      this._addLog("🏆 志留纪乐园通关！你跑赢了红皇后，确立了早期硬骨鱼黄金蓝图！", "heal");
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
            <div class="mt-2.5 p-2.5 rounded-xl bg-emerald-950/50 border border-emerald-400/35">
              <div class="text-xs font-bold text-emerald-300">🔬 ${escapeHtml(v.scienceTitle)}</div>
              <p class="text-xs text-[#d6ebe2] mt-1 leading-relaxed">${escapeHtml(v.scienceBody)}</p>
            </div>
            <p class="mt-2.5 text-xs text-amber-200/90 leading-relaxed">${escapeHtml(v.epilogue)}</p>
          </div>
          <div class="sc-cinema-footer flex items-center justify-end gap-2 flex-wrap">
            <button type="button" id="sc-sil-win-replay" class="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sky-100 text-xs font-semibold transition">重温志留纪乐园</button>
            <button type="button" id="sc-sil-win-exit" class="sc-lobby-btn-primary px-5 py-2 rounded-xl text-sm font-bold">保存特征并返回大厅</button>
          </div>
        </div>
      `);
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
    },

  });

  Shared.registerChapter({
    id: "silurian",
    dlcId: null,
    bgmTrack: "silurian",
    bodyClasses: ["sc-campaign-ordovician"],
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
      currentEventDesc: "红皇后军备竞赛开启；生态位灭绝后会有更强新物种替补，K策略食肉每4回合繁殖一次"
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
      return `目标：淘汰食肉对手[${rivalDone}] + 潜行击穿超级食草[${kills}/2种]（R${engine.game.roundNum}/${engine.level.maxRounds}）`;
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
      // 仅保留悬停/移动端轻触提示，不再弹出双页介绍窗
    },
    getFailureView: (engine, reason, retryMode) => {
      const silFailureKey = (retryMode && typeof retryMode === "object" && retryMode.silFailureKey) ? retryMode.silFailureKey : null;
      const customRetryHtml = (retryMode !== "reincarnation" && typeof engine._getSilurianRetryButtonsHtml === "function")
        ? engine._getSilurianRetryButtonsHtml(silFailureKey)
        : "";
      return {
        scene: "sil_fossil",
        logSummary: `📜 演化日志已记录：第 ${engine.ledger.silurian_attempts} 次志留纪试错${engine.ledger.silurian_reincarnation_deaths.length ? ` 已收录投胎错误选项 [${engine.ledger.silurian_reincarnation_deaths.join("/")}]` : ""}`,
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
      const allChoices = silurian.reincarnation.choices
        .filter(choice => choice.outcome === "death")
        .map(choice => ({
          ...choice,
          unlocked: ledger.silurian_reincarnation_deaths.includes(choice.key)
        }));
      const collected = allChoices.filter(c => c.unlocked);
      return {
        attempts: ledger.silurian_attempts,
        cleared: ledger.silurian_cleared,
        allChoices,
        collected,
        totalChoices: allChoices.length,
        choiceTitle: "志留纪投胎 错误选项图鉴",
        choiceCountLabel: "已解锁错误选项",
        notesTitle: "志留纪演化观察笔记",
        notes: [
          {
            title: "远视主义进化路线",
            unlocked: (ledger.silurian_death_keys || []).includes("wrongLung"),
            text: "提前几千万年点出【原始肺】占用鱼鳔位置，困死在志留纪水底。"
          },
          {
            title: "高速巡航却难熬饥荒",
            unlocked: (ledger.silurian_death_keys || []).includes("wrongCartilage"),
            text: "选择【全身软骨化】失去静水悬停，无法潜行伏击最终耗尽生机。"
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
            text: "第 4 回合选择了【骨甲再加固】与【厚重颌板】，虽在正面推搡中底气十足，却因缺乏真正牙齿而难以高效破甲，最终像盾皮鱼一样被轻盈敏捷的有颌鱼甩在身后。"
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
          }
        ],
        traitHint: "通关后收藏硬骨鱼核心蓝图（颌齿、髓鞘、灵活偶鳍、鱼鳔等）。",
        traits: ledger.silurian_cleared ? ["primitive_spine", "lateral_line", "primitive_jaw", "teeth", "myelin", "nostrils", "neck_joint", "paired_fins", "semicircular", "swim_bladder"] : []
      };
    }
  });
})(window);
