"use strict";

// ============================================================================
// 《生物进化》四阵营 AI 决策模块（挂载至 OnlineBioEvolutionGame.prototype）
// ============================================================================

const {
  choice,
  isPlant,
  isHerb,
  isCarn,
  isAnimal,
  isPara
} = require("./constants");

const aiMethods = {
  // 智能选择初始宿主（避开脆弱的苔藓，优先耐打物种）
  _aiPickInitialHost(para) {
    const hosts = this.players.filter(p => p.pid !== para.pid);
    const score = (h) => {
      let s = 10;
      if (h.species === "节肢动物") s += 6;
      else if (h.species === "裸子植物" || h.species === "蕨类植物") s += 5;
      else if (h.species === "爬行类" || h.species === "软体动物") s += 4;
      else if (h.species === "苔藓") s -= 6;
      return s + Math.random() * 2;
    };
    return hosts.sort((a, b) => score(b) - score(a))[0].pid;
  },

  // 优化 AI 评估是否接受共生邀约
  _aiEvaluateSymbiosis(me, proposer, isObligate) {
    if (proposer.hp <= 2.0 && isObligate) return false; // 拒绝与残血签同生共死
    const conflict = (isCarn(me) && isHerb(proposer)) || (isHerb(me) && isCarn(proposer)) ||
                     (isHerb(me) && isPlant(proposer)) || (isPlant(me) && isHerb(proposer));
    if (conflict) return false;
    // 食肉 + 植物是天然强盟友（食肉专属胜利带植物共赢）
    if ((isCarn(me) && isPlant(proposer)) || (isPlant(me) && isCarn(proposer))) {
      if (isPlant(me) && me.species !== "苔藓" && !this.plantProsperityDisabled) return Math.random() < 0.35;
      return Math.random() < 0.85;
    }
    if (isPlant(me) && me.species !== "苔藓") return false; // 非苔藓植物通常保留光合作用更赚
    return Math.random() < 0.55;
  },

  // ==========================================================================
  // 优化后的四阵营 AI 决策逻辑（严格遵循原版规则，每步停顿 >= 1.2s）
  // ==========================================================================

  async runAiTurn(p) {
    const r = this.roundNum;
    const canRep = !isPlant(p) && (r - p.lastReproduceRound >= 2);
    const canMig = !isPara(p) && (r - p.lastMigrateRound >= 2);
    const paraed = this.isParasitized(p);
    const livingPlants = this.players.filter(x => x.alive && isPlant(x));
    const livingHerbs = this.players.filter(x => x.alive && isHerb(x));
    const livingCarns = this.players.filter(x => x.alive && isCarn(x));
    const plantProsperityActive = !this.plantProsperityDisabled && livingPlants.length === 3;
    const isPartner = (tid) => (tid === p.obligatePartnerId || tid === p.facultativePartnerId);
    const roleHits = this.targetedThisRoundByRole[p.role] || {};

    // 1. 开局抉择（长远规划：被寄生高收益迁徙；低血且不饿时繁殖保命；植物冲刺生态繁荣保≥3血）
    if (canMig && paraed && p.hp <= 4.0) {
      p.lastMigrateRound = r;
      p.migrateImmuneUntilRound = r + 3;
      p.pendingMigrateHealRound = r + 1;
      this.addLog(`🏃 ${p.name} 选择【迁徙】摆脱寄生（下回合+3血）。`, "info");
      this.emitAction(p.pid, p.pid, "buff", "shield", `${p.name} 跨海【迁徙】摆脱寄生`, "migrate");
      await this.pauseAfterAiStep();
      return;
    }
    if (canRep && p.hp <= 2.5 && p.roundsSinceFed === 0 && !isPara(p)) {
      p.lastReproduceRound = r;
      p.pendingReproduceRound = r + 1;
      this.addLog(`🐣 ${p.name} 选择【繁殖】（下回合 +2 血）。`, "info");
      this.emitAction(p.pid, p.pid, "heal", "cross", `${p.name} 【繁殖】孕育生命`, "reproduce");
      await this.pauseAfterAiStep();
      return;
    }

    let actionsLeft = 3;
    let didPrey = false, didCompete = false, didParasitoid = false, didRoot = false, didPsych = false, didClean = false, didSucc = false;

    while (actionsLeft > 0 && p.alive && !this.checkVictory() && !this.destroyed) {
      let acted = false;

      // A. 植物【寄生特化】：长远规划——生态繁荣未失效时绝不背叛植物阵营；仅在生态繁荣已失效且自身危急时考虑
      if (actionsLeft === 3 && isPlant(p) && r >= 3 && !this.parasiticSpecUsed && !paraed &&
          p.facultativePartnerId === null && p.obligatePartnerId === null &&
          this.plantProsperityDisabled && p.hp <= 2.0) {
        const otherPlants = this.players.filter(t => t.alive && isPlant(t) && t.pid !== p.pid && !isPartner(t.pid));
        if (otherPlants.length > 0) {
          const target = otherPlants.sort((a, b) => b.hp - a.hp)[0];
          p.species = "寄生虫"; p.role = "寄生虫"; p.taxonomicGroup = "寄生虫";
          p.isConvertedParasite = true; p.convertedRound = r; p.roundsSinceFed = 0; p.lastHostSwitchRound = r;
          p.rootExpansionUnlocked = false; p.learnedToxins.clear(); p.carnivorePlantUnlock = {};
          this.parasiticSpecUsed = true; this.plantProsperityDisabled = true; p.finalHostId = target.pid;
          actionsLeft--; acted = true;
          this.addLog(`🦠 ${p.name} 发动【寄生特化】转为寄生虫，宿主：${target.name}！`, "warn");
          this.recordInteraction(p.pid, target.pid, `${p.name} 寄生特化并指定 ${target.name} 为终宿主`);
          this.emitAction(p.pid, target.pid, "special", "parasite", `🦠 ${p.name} 寄生特化 ➔ ${target.name}`, null, null, "parasitic_spec");
          await this.pauseAfterAiStep();
          continue;
        }
      }

      // B. 寄生虫【宿主继任】
      if (isPara(p) && p.finalHostId === null && p.pendingHostSuccessionRound !== null && r >= p.pendingHostSuccessionRound) {
        const livingInter = [...p.intermediateHostIds].filter(id => this.players[id].alive);
        p.pendingHostSuccessionRound = null;
        if (livingInter.length > 0) {
          const newFh = livingInter.sort((a, b) => this.players[b].hp - this.players[a].hp)[0];
          p.intermediateHostIds.delete(newFh);
          p.finalHostId = newFh;
          didSucc = true; actionsLeft--; acted = true;
          this.addLog(`👑 ${p.name} 指定 ${this.players[newFh].name} 继任终宿主。`, "skill");
          this.recordInteraction(p.pid, newFh, `${p.name} 指定 ${this.players[newFh].name} 继任终宿主`);
          this.emitAction(p.pid, newFh, "special", "parasite", `👑 ${p.name} 宿主继任 ➔ ${this.players[newFh].name}`, null, null, "host_succession");
          await this.pauseAfterAiStep();
          continue;
        }
      }

      // C. 寄生虫【宿主转换】：建立多宿主安全网，优先健康且无抗性的目标
      if (isPara(p) && !didSucc && (r - p.lastHostSwitchRound >= 3) && !(p.isConvertedParasite && r < (p.convertedRound || 0) + 2)) {
        const cands = this.players.filter(t => t.alive && t.pid !== p.pid && t.pid !== p.finalHostId && t.migrateImmuneUntilRound < r && !p.bannedHostIds.has(t.pid));
        if (cands.length > 0) {
          const scoreHost = (t) => {
            let s = t.hp * 2;
            if (t.learnedImmuneDefense.has(p.pid)) s -= 7;
            if (t.learnedRepellentFrom.has(p.pid)) s -= 6;
            if (t.species === "节肢动物" || t.species === "裸子植物" || t.species === "蕨类植物") s += 3;
            return s;
          };
          const newFh = cands.sort((a, b) => scoreHost(b) - scoreHost(a))[0];
          if (p.finalHostId !== null && this.players[p.finalHostId].alive) p.intermediateHostIds.add(p.finalHostId);
          p.intermediateHostIds.delete(newFh.pid);
          p.finalHostId = newFh.pid;
          p.lastHostSwitchRound = r;
          p.pendingHostSuccessionRound = null;
          actionsLeft--; acted = true;
          this.addLog(`🔄 ${p.name} 转换终宿主为 ${newFh.name}(${newFh.species})。`, "skill");
          this.recordInteraction(p.pid, newFh.pid, `${p.name} 将终宿主转换为 ${newFh.name}`);
          this.emitAction(p.pid, newFh.pid, "special", "parasite", `🔄 ${p.name} 宿主转换 ➔ ${newFh.name}`, null, null, "host_switch");
          await this.pauseAfterAiStep();
          continue;
        }
      }

      // D. 食草动物【心理战】（新规则：仅针对曾绝地反击过的食肉动物，目标血量 > 2，下回合禁捕，冷却 1 回合，且不针对共生伙伴）
      if (!didPsych && isHerb(p) && (r - p.lastPsychWarRound >= 2)) {
        const unlockedPredIds = Object.entries(p.psychWarUnlockByPredator || {})
          .filter(([, ur]) => r >= ur)
          .map(([cid]) => +cid);
        const carns = unlockedPredIds
          .map(cid => this.players[cid])
          .filter(t =>
            t && t.alive && isCarn(t) && t.hp > 2.0 && !isPartner(t.pid) &&
            (p.predatorBlockedUntil[t.pid] || -1) < r + 1
          );
        if (carns.length > 0) {
          const threatScore = (c) => {
            let s = c.hp;
            if (c.species === "两栖类" && p.taxonomicGroup === "无脊椎动物") s += 5;
            if (c.species === "哺乳类" && p.taxonomicGroup === "脊椎动物") s += 5;
            return s;
          };
          const tc = carns.sort((a, b) => threatScore(b) - threatScore(a))[0];
          p.predatorBlockedUntil[tc.pid] = Math.max(p.predatorBlockedUntil[tc.pid] || -1, r + 1);
          p.lastPsychWarRound = r;
          didPsych = true; actionsLeft--; acted = true;
          if (tc.stealthAmbush && tc.stealthAmbush.targetId === p.pid && tc.stealthAmbush.activeRound === r + 1) {
            tc.stealthAmbush = null;
            this.addLog(`💨 你对 ${p.name} 准备的【潜行伏击】因对方发动心理战而失效（仅自己可见）。`, "warn", tc.pid);
          }
          this.addLog(`🧠 ${p.name} 对 ${tc.name} 发动【心理战】，下回合无法捕食自己！`, "skill");
          this.recordInteraction(p.pid, tc.pid, `${p.name} 对 ${tc.name} 发动【心理战】`);
          this.emitAction(p.pid, tc.pid, "buff", "shield", `${p.name} 【心理战】震慑 ${tc.name}`, "psych_war");
          await this.pauseAfterAiStep();
          continue;
        }
      }

      // E. 捕食（长远规划 + 严禁背刺共生伙伴 + 防止同群体集体围攻单一目标）
      if (!didPrey) {
        if (isPara(p)) {
          const targets = [];
          if (p.finalHostId !== null) {
            const fh = this.players[p.finalHostId];
            if (fh.alive && fh.pendingMigrateHealRound !== r && fh.selfCleanImmuneRound !== r) targets.push({ t: fh, dmg: 0.5, isFinal: true });
          }
          for (const hid of p.intermediateHostIds) {
            const ih = this.players[hid];
            if (ih.alive && ih.pendingMigrateHealRound !== r && ih.selfCleanImmuneRound !== r) targets.push({ t: ih, dmg: 1.0, isFinal: false });
          }
          if (targets.length > 0) {
            const totalLivingHosts = (p.finalHostId !== null && this.players[p.finalHostId].alive ? 1 : 0) +
              [...p.intermediateHostIds].filter(id => this.players[id].alive).length;
            const safeTargets = targets.filter(x => !(totalLivingHosts === 1 && x.t.hp <= x.dmg));
            const pool = safeTargets.length > 0 ? safeTargets : (p.hp > 1.0 ? [] : targets);
            if (pool.length > 0) {
              const scoreT = (x) => {
                let s = x.dmg * 4 + x.t.hp;
                if (x.t.learnedRepellentFrom.has(p.pid)) s -= 10;
                if (x.t.learnedImmuneDefense.has(p.pid)) s -= 4;
                if (x.t.hasShell) s -= 6;
                // 若植物生态繁荣即将达成，优先吸取刚好在 3.0~3.5 血的植物打断连胜
                if (plantProsperityActive && isPlant(x.t) && x.t.hp >= 3.0 && x.t.hp <= 3.5) s += 7;
                return s;
              };
              const best = pool.sort((a, b) => scoreT(b) - scoreT(a))[0];
              didPrey = true; actionsLeft--; acted = true;
              await this.executeParasiteFeed(p, best.t);
              await this.pauseAfterAiStep();
              continue;
            }
          }
        } else if (isCarn(p) || isHerb(p)) {
          // 排除专性与兼性共生伙伴
          const cands = this.players.filter(t => t.alive && !isPartner(t.pid) && (
            isCarn(p) ? (isHerb(t) && (t.predatorBlockedUntil[p.pid] || -1) < r) : isPlant(t)
          ));
          const valid = cands.filter(t => (t.toxinBlockPredator[p.pid] || 0) <= 0);
          cands.forEach(t => { if ((t.toxinBlockPredator[p.pid] || 0) > 0) t.toxinBlockPredator[p.pid] -= 1; });

          // 食肉动物【潜行伏击】：若本回合已有伏击就绪则优先兑现；否则在不饿且冷却就绪时择机暗中潜行伏击（特别针对鸟类/带壳软体动物）
          if (isCarn(p)) {
            const ambushReadyTarget = (p.stealthAmbush && p.stealthAmbush.activeRound === r)
              ? valid.find(t => t.pid === p.stealthAmbush.targetId)
              : null;
            if (ambushReadyTarget) {
              didPrey = true; actionsLeft--; acted = true;
              const ok = await this.executePredation(p, ambushReadyTarget);
              if (ok) { p.fedThisRound = true; p.roundsSinceFed = 0; }
              await this.pauseAfterAiStep();
              continue;
            }
            const canAmbush = !p.stealthAmbush && (r - p.lastStealthAmbushRound >= 2) && p.roundsSinceFed === 0;
            if (canAmbush) {
              const ambushPool = this.players.filter(t => t.alive && isHerb(t) && !isPartner(t.pid));
              if (ambushPool.length > 0) {
                const priorityAmbush = ambushPool.find(t => t.hasShell || t.species === "鸟类");
                const shouldAmbush = priorityAmbush ? (Math.random() < 0.55) : (Math.random() < 0.25);
                if (shouldAmbush) {
                  const chosenAmbush = priorityAmbush || ambushPool.sort((a, b) => b.hp - a.hp)[0];
                  p.stealthAmbush = { targetId: chosenAmbush.pid, castRound: r, activeRound: r + 1 };
                  p.lastStealthAmbushRound = r;
                  didPrey = true; actionsLeft--; acted = true;
                  // 潜行伏击对其他角色完全不可见，不写入公共日志与公共动画
                  await this.pauseAfterAiStep();
                  continue;
                }
              }
            }
          }

          if (valid.length > 0) {
            // 反围攻：如果场上存在本回合尚未被同阵营攻击的目标，大幅惩罚已被攻击过的目标
            const hasFreshTarget = valid.some(t => (roleHits[t.pid] || 0) === 0);
            const scorePrey = (t) => {
              let s = 12;
              const hits = roleHits[t.pid] || 0;
              if (hasFreshTarget && hits > 0) s -= hits * 10; // 强力分散火力，阻止群体围攻赶尽杀绝

              if (t.hasShell) s -= 6;
              if (t.species === "鸟类") s -= 2.5;
              if (t.species === "环节动物" && p.taxonomicGroup === "无脊椎动物") s -= 3;
              if (isPlant(t) && t.learnedToxins.has(p.species)) s -= 8;
              if (isPlant(t) && t.species === "被子植物") s -= 1.5;

              if (p.species === "两栖类" && t.taxonomicGroup === "无脊椎动物") s += 4.5;
              if (p.species === "哺乳类" && t.taxonomicGroup === "脊椎动物") s += 4.5;

              if (isCarn(p)) {
                const otherThreats = this.players.filter(x => x.alive && x.pid !== p.pid && (isCarn(x) || isPara(x))).length;
                // 若只剩最后 1 只食草且还有其他竞争者，避免吃死导致生态崩溃
                if (livingHerbs.length === 1 && t.hp <= 1.0 && otherThreats > 0) s -= 12;
                // 长远规划：若食草血量很健康(>2.5)可放心捕食；若多个食草存活，避免把单个残血赶尽杀绝，优先打健康食草维持食物链
                else if (livingHerbs.length >= 2 && t.hp <= 1.5 && otherThreats > 0) s -= 4;
                else s += t.hp * 0.8;
              } else {
                // 食草动物长远规划：生态繁荣改为连续3回合≥3血，优先打压刚好在3.0~4.0血的植物打断生态繁荣！
                if (plantProsperityActive && t.hp >= 3.0 && t.hp <= 4.0) s += 8;
                else if (plantProsperityActive && t.hp > 4.0) s += 4;
                // 严防吃死最后 1 株植物导致 3 回合生态崩溃
                if (livingPlants.length === 1 && t.hp <= 1.0) s -= 14;
                else if (livingPlants.length >= 2 && t.hp <= 1.5) s -= 5; // 不把单株植物赶尽杀绝
                else s += t.hp * 0.6;
              }
              return s;
            };
            const best = valid.sort((a, b) => scorePrey(b) - scorePrey(a))[0];
            const wouldSelfCollapse = (isHerb(p) && livingPlants.length === 1 && best.hp <= 1.0 && p.roundsSinceFed === 0);
            if (!wouldSelfCollapse) {
              didPrey = true; actionsLeft--; acted = true;
              const ok = await this.executePredation(p, best);
              if (ok) { p.fedThisRound = true; p.roundsSinceFed = 0; }
              await this.pauseAfterAiStep();
              continue;
            }
          }
        } else if (isPlant(p) && Object.keys(p.carnivorePlantUnlock).length > 0 && (r - p.lastCarnivorePlantRound >= 2)) {
          const targets = Object.entries(p.carnivorePlantUnlock)
            .filter(([tid, ur]) => r >= ur && this.players[+tid].alive && !isPartner(+tid))
            .map(([tid]) => this.players[+tid]);
          // 冲刺生态繁荣且自身血量 < 3 时优先留光合作用；否则反制食草/威胁动物
          if (targets.length > 0 && (!plantProsperityActive || p.hp >= 3.5)) {
            const target = targets.sort((a, b) => a.hp - b.hp)[0];
            p.usedCarnivorePlantThisRound = true; p.lastCarnivorePlantRound = r;
            didPrey = true; actionsLeft--; acted = true;
            await this.executePredation(p, target);
            await this.pauseAfterAiStep();
            continue;
          }
        }
      }

      // F. 动物【自我清洁】
      if (!didClean && isAnimal(p) && paraed && p.selfCleanImmuneRound < r + 1) {
        p.selfCleanImmuneRound = r + 1;
        didClean = true; actionsLeft--; acted = true;
        this.addLog(`🧼 ${p.name} 发动【自我清洁】。`, "skill");
        this.emitAction(p.pid, p.pid, "buff", "shield", `${p.name} 发动【自我清洁】`, "self_clean");
        await this.pauseAfterAiStep();
        continue;
      }

      // G. 植物【根系扩张】：大幅降低植物互攻——生态繁荣未失效时绝不吸队友；失效后仅在自身残血(<=2.5)急需续命时吸高血量非共生植物
      if (!didRoot && isPlant(p) && p.rootExpansionUnlocked && (r - p.lastRootExpansionRound >= 2) && this.plantProsperityDisabled && p.hp <= 2.5) {
        const others = this.players.filter(t =>
          t.alive && isPlant(t) && t.pid !== p.pid && !isPartner(t.pid) && t.hp >= 4.0
        );
        if (others.length > 0) {
          const target = others.sort((a, b) => b.hp - a.hp)[0];
          this.recordInteraction(p.pid, target.pid, `${p.name} 对 ${target.name} 发动【根系扩张】`);
          this.emitAction(p.pid, target.pid, "attack", "sword", `${p.name} 【根系扩张】穿刺 ${target.name}`, "root_expansion");
          await this.damage(target, 1.0, p, { reason: `遭 ${p.name} 【根系扩张】` });
          this.heal(p, 1.0, "【根系扩张】");
          p.lastRootExpansionRound = r;
          didRoot = true; actionsLeft--; acted = true;
          await this.pauseAfterAiStep();
          continue;
        }
      }

      // H. 互利共生（长远规划：食肉+植物强强联手共享专属胜利；不与残血签专性；非苔藓植物在生态繁荣活跃期保留光合作用）
      if (!isPara(p) && p.facultativePartnerId === null && p.obligatePartnerId === null && r <= 7 && Math.random() < 0.28) {
        const cands = this.players.filter(t =>
          t.alive && t.pid !== p.pid && !isPara(t) &&
          t.facultativePartnerId === null && t.obligatePartnerId === null && t.hp >= 3.0 &&
          !(isCarn(p) && isHerb(t)) && !(isHerb(p) && isCarn(t)) &&
          !(isHerb(p) && isPlant(t)) && !(isPlant(p) && isHerb(t)) &&
          !(isPlant(p) && p.species !== "苔藓" && plantProsperityActive)
        );
        if (cands.length > 0) {
          const partner = cands.sort((a, b) => ((isCarn(p) && isPlant(b) ? 6 : 0) + b.hp) - ((isCarn(p) && isPlant(a) ? 6 : 0) + a.hp))[0];
          const isOb = (isCarn(p) && isPlant(partner)) ? Math.random() < 0.65 : Math.random() < 0.35;
          let accepted = true;
          if (this.isHumanControlled(partner)) {
            accepted = await this.waitPrompt({
              pid: partner.pid, kind: "modal", icon: "🤝",
              title: `${p.name}(AI) 邀请 ${partner.name} 建立【${isOb ? "专性" : "兼性"}互利共生】`,
              desc: isOb ? "每回合+0.5血，同生共死，连带获胜（若场上≥2对专性共生同时达成获胜条件，须待仅剩唯一一对专性共生后方可结算）。" : "每回合+0.5血，一方死亡另一方-2血。",
              options: [{ label: "拒绝", value: false }, { label: "同意结盟", value: true, primary: true }],
              defaultVal: false
            });
          } else {
            accepted = this._aiEvaluateSymbiosis(partner, p, isOb);
          }
          actionsLeft--; acted = true;
          if (accepted) {
            if (isOb) { p.obligatePartnerId = partner.pid; partner.obligatePartnerId = p.pid; }
            else { p.facultativePartnerId = partner.pid; partner.facultativePartnerId = p.pid; }
            if (isPlant(p)) p.gaveUpPhotosynthesis = true;
            if (isPlant(partner)) partner.gaveUpPhotosynthesis = true;
            this.addLog(`🤝 ${p.name} 与 ${partner.name} 建立了【${isOb ? "专性" : "兼性"}互利共生】！`, "skill");
            this.recordInteraction(p.pid, partner.pid, `${p.name} 与 ${partner.name} 达成${isOb ? "专性" : "兼性"}互利共生`);
            this.emitAction(p.pid, partner.pid, "symbiosis", "bond", `🤝 ${p.name} & ${partner.name} 达成共生`, null, null, isOb ? "symbiosis_obligate" : "symbiosis_facultative");
          }
          await this.pauseAfterAiStep();
          continue;
        }
      }

      // I. 拟寄生（动物专属：不攻击共生伙伴，长远规划优先削弱敌对高威胁或另一只同阵营食肉）
      if (!didParasitoid && isAnimal(p) && (p.hasShell || p.hp >= 3.0) && Math.random() < 0.42) {
        const cands = this.players.filter(t => t.alive && t.pid !== p.pid && isAnimal(t) && !isPartner(t.pid));
        if (cands.length > 0) {
          const scoreParaTarget = (t) => {
            let s = t.hp;
            if (isCarn(p) && isCarn(t)) s += 4; // 食肉动物削弱竞争同行，铺垫食肉专属胜利
            if (t.role !== p.role) s += 3;
            return s;
          };
          const target = cands.sort((a, b) => scoreParaTarget(b) - scoreParaTarget(a))[0];
          this.pendingParasitoids.push({ actorId: p.pid, targetId: target.pid, castRound: r, triggerRound: r + 2, interrupted: false });
          didParasitoid = true; actionsLeft--; acted = true;
          this.addLog(`🪲 ${p.name} 对 ${target.name} 发动【拟寄生】。`, "info");
          this.recordInteraction(p.pid, target.pid, `${p.name} 对 ${target.name} 发动【拟寄生】`);
          this.emitAction(p.pid, target.pid, "special", "parasite", `🪲 ${p.name} 拟寄生 ➔ ${target.name}`, null, null, "parasitoid");
          await this.pauseAfterAiStep();
          continue;
        }
      }

      // J. 种间竞争（严禁攻击共生伙伴；大幅减少植物内斗；食肉动物在人数>=2且血量充裕时削弱同行铺垫专属胜利）
      if (!didCompete && !isPara(p)) {
        const cands = this.players.filter(t => t.alive && t.pid !== p.pid && t.role === p.role && !isPartner(t.pid));
        if (cands.length > 0) {
          let shouldCompete = false;
          if (isPlant(p)) {
            // 植物大幅降低互相攻击倾向：生态繁荣未失效绝不竞争，失效后仅极低概率
            shouldCompete = this.plantProsperityDisabled && p.species === "被子植物" && p.hp >= 3.5 && Math.random() < 0.15;
          } else if (isCarn(p)) {
            shouldCompete = livingCarns.length >= 2 && p.hp >= 3.5 && Math.random() < 0.4;
          } else {
            shouldCompete = p.hp >= 4.0 && Math.random() < 0.25;
          }
          if (shouldCompete) {
            const target = cands.sort((a, b) => b.hp - a.hp)[0]; // 优先削弱更强同行，不把残血赶尽杀绝
            didCompete = true; actionsLeft--; acted = true;
            await this.executeCompetition(p, target);
            await this.pauseAfterAiStep();
            continue;
          }
        }
      }

      if (!acted) break;
    }

    if (p.alive && isPlant(p) && !p.gaveUpPhotosynthesis && !p.usedCarnivorePlantThisRound) {
      this.heal(p, 1.0, "【光合作用】");
      this.emitAction(p.pid, p.pid, "heal", "cross", `${p.name} 【光合作用】+1 血`, "photosynthesis");
      await this.pauseAfterAiStep();
    }
    this.emit();
  }
};

module.exports = { aiMethods };
