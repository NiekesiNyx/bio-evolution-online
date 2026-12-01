"use strict";

// ============================================================================
// 《竞生岛 / 生物进化》四阵营 AI 系统性决策模块（挂载至 OnlineBioEvolutionGame.prototype）
// 涵盖：全局终局推演、共生锁胜评估、捕食者/食草生态保护与残局斩杀、
// 灾害生存核算、生态繁荣博弈、寄生特化评估、似然竞争利弊判定、
// 食草积极竞争破局、寄生虫宿主继任与转换长远规划、潜行伏击与育幼寄生战术。
// ============================================================================

const {
  roundHp,
  getPredationBaseDamage,
  pickBest,
  isPlant,
  isHerb,
  isCarn,
  isAnimal,
  isPara
} = require("./constants");

const aiMethods = {
  // ==========================================================================
  // 一、全局态势分析与工具函数（严格遵守信息可见性：仅读取自身隐藏属性）
  // ==========================================================================

  /**
   * 估算角色 p 在下一回合开始时可能遭遇的严重自然灾害伤害（地质事件 + 随机瘟疫 + 苔藓竞争劣势）
   * 仅读取 p 自身的 attributes（符合规则：玩家知道自己的属性，不知道他人隐藏属性）
   */
  _aiEstimateNextRoundDisasterRisk(p) {
    const nextRound = this.roundNum + 1;
    const isPlagueRound = (nextRound % 3 === 0);

    // 1. 最坏地质事件伤害
    let maxGeoDmg = 1.0;
    if (p.species === "节肢动物") {
      maxGeoDmg = 0;
    } else if (p.species === "苔藓") {
      // 苔藓免疫除西伯利亚火山外所有地质伤害；火山将血量降至 ceil(hp*0.25)>=1，不会直接致死
      maxGeoDmg = 0;
    } else {
      const hasAttr = (a) => p.attributes && p.attributes.has(a);
      const vulnerable15 =
        (hasAttr("耐热") && p.species !== "裸子植物") || // 休伦冰河期 -1.5
        hasAttr("耐寒") ||                                // 古新世极热 -1.5
        (hasAttr("喜干") && p.species !== "裸子植物") || // 卡尼期洪积 -1.5
        hasAttr("喜湿") ||                                // 石炭纪雨林崩溃 -1.5
        hasAttr("适应低氧") ||                            // 大氧化 -1.5
        hasAttr("适应高氧");                              // 海洋富营养化 -1.5
      maxGeoDmg = vulnerable15 ? 1.5 : 1.0;
    }

    // 2. 随机瘟疫伤害（每3回合触发，25%命中自身分类）
    let maxPlagueDmg = 0;
    if (isPlagueRound) {
      if (p.species === "蕨类植物") maxPlagueDmg = 0;
      else if (p.species === "被子植物") maxPlagueDmg = 2.0;
      else maxPlagueDmg = 1.0;
    }

    // 3. 苔藓存在其他存活植物时的固定竞争劣势
    const livingPlants = this.players.filter(x => x.alive && isPlant(x));
    const mossPenalty = (p.species === "苔藓" && livingPlants.length > 1) ? 0.5 : 0;

    // 4. 软体动物若当前有贝壳，可抵御下回合第一次伤害
    let severeDmg = maxGeoDmg + maxPlagueDmg + mossPenalty;
    if (p.hasShell) {
      // 贝壳抵御其中较大的一次伤害源
      const blocked = Math.max(maxGeoDmg, maxPlagueDmg);
      severeDmg = Math.max(0, severeDmg - blocked);
    }

    // 常规严重灾害阈值（非瘟疫回合为最坏地质事件；瘟疫回合考虑地质+瘟疫叠加）
    const typicalSevereDmg = isPlagueRound
      ? Math.max(maxGeoDmg + maxPlagueDmg * 0.5, maxPlagueDmg) + mossPenalty
      : maxGeoDmg + mossPenalty;

    return {
      isPlagueRound,
      maxGeoDmg,
      maxPlagueDmg,
      mossPenalty,
      severeDmg: +severeDmg.toFixed(2),
      typicalSevereDmg: +(p.hasShell ? Math.max(0, typicalSevereDmg - Math.max(maxGeoDmg, maxPlagueDmg)) : typicalSevereDmg).toFixed(2)
    };
  },

  /**
   * 评估植物在当前局势下达成【生态繁荣】的可行性与紧迫度
   */
  _aiGetProsperityState() {
    const livingPlants = this.players.filter(x => x.alive && isPlant(x));
    const active = !this.plantProsperityDisabled && livingPlants.length === 3;
    if (!active) {
      return { active: false, minStreak: 0, maxStreak: 0, feasible: false, urgent: false, livingPlants };
    }
    const streaks = livingPlants.map(x => x.plantProsperityStreak);
    const minStreak = Math.min(...streaks);
    const maxStreak = Math.max(...streaks);

    // 估算每株植物本回合结束时的预计血量（若植物尚未行动且保留光合作用，则会+1血）
    const projectedEndHps = livingPlants.map(pl => {
      const photo = (!pl.gaveUpPhotosynthesis && !pl.usedCarnivorePlantThisRound) ? 1.0 : 0;
      return pl.hp + photo;
    });
    const minProjectedHp = Math.min(...projectedEndHps);
    const livingHerbs = this.players.filter(x => x.alive && isHerb(x));

    // 若所有植物预计都能维持 >= 3.0，或最低也有 >= 2.5 且食草动物较少，则生态繁荣高度可行
    const feasible = minProjectedHp >= 3.0 || (minStreak >= 1 && minProjectedHp >= 2.5 && livingHerbs.length <= 2);
    const urgent = minStreak >= 2; // 只要本回合结束全员>=3血就直接获胜！
    return { active: true, minStreak, maxStreak, feasible, urgent, minProjectedHp, livingPlants };
  },

  /**
   * 估算某株植物在本回合结束时的预计血量（假设不再受到新攻击）
   */
  _aiProjectedPlantEndHp(plant) {
    const photo = (!plant.gaveUpPhotosynthesis && !plant.usedCarnivorePlantThisRound) ? 1.0 : 0;
    return roundHp(plant.hp + photo);
  },

  /**
   * 模拟若 target 此刻死亡，将会引发的连锁死亡集合（专性共生伙伴 + 失去全部宿主的寄生虫）
   */
  _aiPredictDeathCascade(target) {
    const dead = new Set([target.pid]);
    let changed = true;
    while (changed) {
      changed = false;
      for (const p of this.players) {
        if (!p.alive || dead.has(p.pid)) continue;
        // 专性共生连带死亡
        if (p.obligatePartnerId !== null && dead.has(p.obligatePartnerId)) {
          dead.add(p.pid);
          changed = true;
          continue;
        }
        // 寄生虫失去全部存活宿主立刻淘汰
        if (isPara(p)) {
          const hasFinal = p.finalHostId !== null && this.players[p.finalHostId].alive && !dead.has(p.finalHostId);
          const hasInter = [...p.intermediateHostIds].some(id => this.players[id].alive && !dead.has(id));
          if (!hasFinal && !hasInter) {
            dead.add(p.pid);
            changed = true;
          }
        }
      }
    }
    return dead;
  },

  /**
   * 判断角色 me 击杀 target 后，是否能立刻触发有利于 me 的直接胜利
   */
  _aiWouldKillWinImmediately(me, target) {
    const dead = this._aiPredictDeathCascade(target);
    if (dead.has(me.pid)) return false;

    const survivors = this.players.filter(p => p.alive && !dead.has(p.pid));
    if (survivors.length === 0) return false;

    const isMeOrObligate = (ids) => {
      if (ids.includes(me.pid)) return true;
      if (me.obligatePartnerId !== null && ids.includes(me.obligatePartnerId)) return true;
      return false;
    };

    // 1. 专性互利共生胜利
    if (survivors.length === 2 && survivors[0].obligatePartnerId === survivors[1].pid) {
      return isMeOrObligate([survivors[0].pid, survivors[1].pid]);
    }

    // 2. 食肉动物专属胜利（同步检查：若 >=2 对专性共生同时满足获胜条件则阻塞结算）
    const carns = survivors.filter(isCarn);
    const nonCarnNonPlant = survivors.filter(p => !isCarn(p) && !isPlant(p));
    if (carns.length === 1 && nonCarnNonPlant.length === 0) {
      const plants = survivors.filter(isPlant);
      const baseWinners = [carns[0].pid, ...plants.map(x => x.pid)];
      const baseSet = new Set(baseWinners);
      const winPairs = new Set();
      for (const s of survivors) {
        if (s.obligatePartnerId !== null) {
          const partner = this.players[s.obligatePartnerId];
          if (partner && partner.alive && !dead.has(partner.pid) && (baseSet.has(s.pid) || baseSet.has(partner.pid))) {
            winPairs.add(s.pid < partner.pid ? `${s.pid}-${partner.pid}` : `${partner.pid}-${s.pid}`);
          }
        }
      }
      if (winPairs.size < 2) {
        return isMeOrObligate(baseWinners);
      }
    }

    // 3. 寄生虫专属胜利
    const paras = survivors.filter(isPara);
    if (paras.length === 1 && survivors.length === 2) {
      const para = paras[0];
      const other = survivors.find(p => p.pid !== para.pid);
      const livingInter = [...para.intermediateHostIds].filter(id => this.players[id].alive && !dead.has(id));
      if (other.pid === para.finalHostId && livingInter.length === 0) {
        return para.pid === me.pid;
      }
    }

    // 4. 通用胜利
    if (survivors.length === 1) {
      return survivors[0].pid === me.pid;
    }

    return false;
  },

  /**
   * 统计当前场上已存在的存活专性共生对数
   */
  _aiCountLivingObligatePairs() {
    const seen = new Set();
    let pairs = 0;
    for (const p of this.players) {
      if (!p.alive || seen.has(p.pid) || p.obligatePartnerId === null) continue;
      const partner = this.players[p.obligatePartnerId];
      if (partner && partner.alive) {
        pairs++;
        seen.add(p.pid);
        seen.add(partner.pid);
      }
    }
    return pairs;
  },

  /**
   * 判断角色 p 当前是否处于生态崩溃倒计时（必死状态）
   */
  _aiIsDoomedByCollapse(p) {
    if (isCarn(p) && this.carnivoreCollapseRound !== null) return true;
    if (isHerb(p) && this.herbivoreCollapseRound !== null) return true;
    return false;
  },

  /**
   * 评估某目标作为寄生虫终宿主的综合价值（用于开局选宿主、宿主继任、宿主转换）
   */
  _aiScoreFinalHost(para, t, { isSuccession = false } = {}) {
    let s = 0;
    const livingPlants = this.players.filter(x => x.alive && isPlant(x));
    const livingHerbs = this.players.filter(x => x.alive && isHerb(x));
    const livingCarns = this.players.filter(x => x.alive && isCarn(x));

    // 1. 生命值与即刻生存安全
    s += t.hp * 2.4;
    if (t.hp <= 1.0) s -= 12;
    else if (t.hp <= 1.5) s -= 6;

    // 2. 生态崩溃倒计时：绝不优先选择即将因生态崩溃必死的角色当终宿主
    if (this._aiIsDoomedByCollapse(t)) s -= 25;

    // 3. 针对本寄生虫的抗性惩罚（免疫防御50%驱逐、天然驱虫剂反伤且不回血）
    if (t.learnedImmuneDefense.has(para.pid)) s -= 14;
    if (t.learnedRepellentFrom.has(para.pid)) s -= 12;

    // 4. 物种生存韧性与灾害抗性
    if (t.species === "节肢动物") s += 7; // 免疫所有地质事件
    else if (t.species === "裸子植物") s += 6; // 免疫冰河+洪积且有光合作用
    else if (t.species === "蕨类植物") s += 6; // 免疫植物瘟疫+3个年代增益+光合作用
    else if (t.species === "爬行类" && !t.amnioticEggUsed) s += 5.5; // 羊膜卵保命
    else if (t.species === "鸟类") s += 4.5; // 50%飞行闪避
    else if (t.species === "软体动物") s += (t.hasShell ? 4.5 : 3.0);
    else if (t.species === "被子植物") s += 2.5;
    else if (t.species === "苔藓") {
      s -= (livingPlants.length > 1 ? 8 : 2); // 有其他植物时每回合-0.5且怕火山
    }

    // 5. 生态位与终局存活概率（终宿主需要活到最后！）
    if (isPlant(t)) {
      if (livingHerbs.length === 0) {
        s += 10; // 食草已灭绝，无天敌且有光合作用，堪称不死终宿主！
      } else if (livingPlants.length === 1 && livingHerbs.length >= 2) {
        s -= 5; // 独苗植物易遭集火
      }
      if (!t.gaveUpPhotosynthesis) s += 2.5;
    } else if (isCarn(t)) {
      if (livingCarns.length === 1 && livingHerbs.length >= 1) {
        s += 7; // 唯一食肉无天敌且有猎物，极难死亡
      } else if (livingHerbs.length >= 1) {
        s += 4;
      }
    } else if (isHerb(t)) {
      if (livingCarns.length === 0 && livingPlants.length >= 1) {
        s += 5; // 食肉已灭绝，食草压力骤减
      } else if (livingCarns.length >= 2) {
        s -= 3; // 双食肉压迫下食草较危险
      }
    }

    // 6. 专性共生连带风险：若其共生伙伴残血，终宿主可能被牵连暴毙
    if (t.obligatePartnerId !== null) {
      const partner = this.players[t.obligatePartnerId];
      if (partner && partner.alive) {
        if (partner.hp <= 2.0) s -= 8;
        else if (this._aiIsDoomedByCollapse(partner)) s -= 20;
        else s += 1.5; // 健康共生每回合+0.5
      }
    }

    // 7. 宿主继任时的残局特殊考量：若场上仅剩 3 人（自己 + 2 个中间宿主），
    //    选更耐活的当终宿主（-0.5慢吸保活），把更弱/有抗性/易死的留作中间宿主（-1快杀锁胜）！
    if (isSuccession) {
      const r = this.roundNum;
      if (t.selfCleanImmuneRound === r || t.pendingMigrateHealRound === r) {
        // 本回合无法吸取，若急需吸血则略微扣分，但长远存活更重要
        if (para.hp <= 1.5) s -= 4;
      }
    }

    return s;
  },

  // ==========================================================================
  // 二、开局宿主选择、共生评估与被动响应决策（供 engine.js 调用）
  // ==========================================================================

  /**
   * 寄生虫开局智能选择初始宿主
   */
  _aiPickInitialHost(para) {
    const hosts = this.players.filter(p => p.pid !== para.pid);
    return hosts
      .map(h => ({ h, score: this._aiScoreFinalHost(para, h) + Math.random() * 1.5 }))
      .sort((a, b) => b.score - a.score)[0].h.pid;
  },

  /**
   * 系统性评估是否接受互利共生邀请（覆盖直接锁胜、搭便车胜利、避免连带暴毙、光合作用权衡）
   */
  _aiEvaluateSymbiosis(me, proposer, isObligate) {
    const living = this.players.filter(p => p.alive);
    const livingPlants = living.filter(isPlant);
    const livingHerbs = living.filter(isHerb);
    const livingCarns = living.filter(isCarn);
    const prosperity = this._aiGetProsperityState();

    // 1. 【直接锁定胜利】场上只剩 2 人，同意专性共生立刻触发专性互利共生胜利！
    if (isObligate && living.length === 2) {
      return true;
    }

    // 2. 【专性共生搭便车锁胜】
    if (isObligate) {
      const existingPairs = this._aiCountLivingObligatePairs();

      // 2a. 植物生态繁荣即将达成（minStreak>=2 或全员高血量且 minStreak>=1），
      //     非植物角色收到健康植物的专性邀请 -> 同意即可连带共享生态繁荣胜利！（前提不触发双专性阻塞）
      if (!isPlant(me) && isPlant(proposer) && prosperity.active && existingPairs === 0) {
        if (prosperity.urgent && proposer.hp >= 3.0) return true;
        if (prosperity.feasible && prosperity.minStreak >= 1 && proposer.hp >= 3.5) return true;
      }

      // 2b. 食肉动物专属胜利即将达成（唯一食肉 + 食草仅剩0~1只 + 无寄生虫）：
      //     植物本身就能随食肉赢，无需放弃光合作用，除非食肉血量健康且植物需要被保护/每回合+0.5
      //     但若场上只剩 3 人（自己 + proposer + 1名弱势第三方），签专性可2打1锁定2人共生胜利！
      if (living.length === 3 && proposer.hp >= 3.0 && !this._aiIsDoomedByCollapse(proposer)) {
        const third = living.find(x => x.pid !== me.pid && x.pid !== proposer.pid);
        if (third && !this._aiIsDoomedByCollapse(me)) {
          // 若对方不是我必须吃掉才能活下去的唯一猎物，2打1结盟极强
          const isOnlyPrey = (isCarn(me) && isHerb(proposer) && livingHerbs.length === 1) ||
                             (isHerb(me) && isPlant(proposer) && livingPlants.length === 1);
          if (!isOnlyPrey) return true;
        }
      }
    }

    // 3. 【硬性拒绝条件】
    // 3a. 拒绝与生态崩溃倒计时中的角色签专性（必连带出局）；残血签兼性也极危险（对方死扣2血）
    if (isObligate && this._aiIsDoomedByCollapse(proposer)) return false;
    if (isObligate && proposer.hp <= 2.5) return false;
    if (!isObligate && proposer.hp <= 2.0) return false;

    // 3b. 拒绝与被重度寄生且血量不高的角色签专性
    if (isObligate && this.isParasitized(proposer) && proposer.hp <= 3.5) return false;

    // 3c. 若自己是食肉且对方是唯一食草（或食草较少），或自己是食草且对方是唯一植物，
    //     专性共生会封死自己的食物来源导致饿死，必须拒绝！
    if (isCarn(me) && isHerb(proposer)) {
      if (isObligate) return false;
      if (livingHerbs.length <= 2) return false;
    }
    if (isHerb(me) && isCarn(proposer)) {
      // 食草与食肉签专性通常不利（食肉专属胜利要求食草灭绝，会连带杀掉食草），除非上面已触发2-3人锁胜
      if (isObligate) return false;
      // 兼性共生：若食肉血量健康且不缺其他食草吃，偶尔可换取免被该食肉捕食 +0.5/回合
      return proposer.hp >= 3.5 && livingHerbs.length >= 2 && me.hp <= 3.5;
    }
    if (isHerb(me) && isPlant(proposer)) {
      if (livingPlants.length <= 2) return false;
      // 若植物生态繁荣活跃，食草接受植物专性可以搭便车躺赢！
      if (isObligate && prosperity.active && prosperity.feasible && this._aiCountLivingObligatePairs() === 0 && proposer.hp >= 3.5) {
        return true;
      }
      return false;
    }

    // 4. 【植物视角评估】植物加入共生需放弃光合作用(+1/回合)换成+0.5/回合，净亏0.5/回合！
    if (isPlant(me)) {
      // 生态繁荣活跃且可行时：
      if (prosperity.active && prosperity.feasible) {
        // 只有与高威胁食草签专性（阻止对方吃自己）且自身血量足够撑过繁荣，才考虑
        if (isObligate && isHerb(proposer) && me.hp >= 4.0 && proposer.hp >= 3.5 && this._aiCountLivingObligatePairs() === 0) {
          return true;
        }
        return false; // 否则保留光合作用冲生态繁荣更稳！
      }

      // 生态繁荣已失效后：
      // 植物+食肉：食肉专属胜利本身就带所有存活植物共赢，但若食肉极强且自己残血/是苔藓，
      // 兼性共生不会连带死亡且防内讧，专性只有在食肉非常健康(>=4.0)且自己需要保护或仅剩少数人时才签
      if (isCarn(proposer)) {
        if (isObligate) {
          if (this._aiCountLivingObligatePairs() >= 1 && livingCarns.length === 1) return false; // 防双专性阻塞食肉胜利
          return proposer.hp >= 4.0 && (me.species === "苔藓" || livingHerbs.length === 0 || livingCarns.length === 1);
        }
        return proposer.hp >= 3.5 && me.species === "苔藓";
      }

      // 植物+食草：生态繁荣失效后，与健康食草签兼性/专性可免遭该食草捕食！
      if (isHerb(proposer)) {
        if (livingHerbs.length >= 2 && proposer.hp >= 3.5 && me.hp <= 3.5) {
          return !isObligate || (livingCarns.length === 0 && proposer.hp >= 4.0);
        }
        return false;
      }

      // 植物+植物：双方都放弃光合作用太亏，除非残局(食草灭绝)或苔藓求生
      return me.species === "苔藓" && proposer.hp >= 4.0 && !isObligate;
    }

    // 5. 【食肉动物视角评估】
    if (isCarn(me)) {
      // 食肉+植物：食肉专属胜利自带植物共赢，且每回合+0.5回血对食肉很香！
      if (isPlant(proposer)) {
        if (isObligate && this._aiCountLivingObligatePairs() >= 1) return false; // 避免双专性阻塞
        if (proposer.species === "苔藓" && livingPlants.length > 1 && isObligate) return false;
        return proposer.hp >= 3.5;
      }
      // 食肉+食肉：食肉专属胜利要求只剩1只食肉，签专性反而阻碍专属胜利（除非场上食草/植物已死光要打2人共生）
      if (isCarn(proposer)) {
        if (isObligate) return living.length <= 3 && proposer.hp >= 3.5;
        return false;
      }
    }

    // 6. 【食草动物视角评估】
    if (isHerb(me)) {
      // 食草+食草：前期有双食肉压迫时，兼性共生(+0.5/回合)不错；后期食肉已死则互为竞争对手，不宜绑定专性（除非仅剩2~3人）
      if (isHerb(proposer)) {
        if (isObligate) {
          return false; // 2人局已在上方L330直接同意，此处>=3人不与同阵营食草锁专性
        }
        return livingCarns.length >= 2 && proposer.hp >= 3.5 && me.hp <= 4.0;
      }
    }

    return false;
  },

  /**
   * 食草动物被食肉动物捕食时的被动响应决策（防御 / 绝地反击 / 不操作）
   * 综合考量：潜行伏击、物种天赋伤害+1、心理战解锁价值、以及扣血后能否挺过下回合严重自然灾害
   */
  _aiDecideHerbReaction(prey, pred, baseDmg, isAmbush) {
    // 1. 面对【潜行伏击】（无法防御也无法绝地反击，猎物只能承伤）
    if (isAmbush) {
      return "none";
    }

    // 2. 计算绝地反击(-2血)后的安全余量（考虑爬行类羊膜卵、贝壳、本回合食草尚未行动可捕食+1血）
    const risk = this._aiEstimateNextRoundDisasterRisk(prey);
    const livingPlants = this.players.filter(x => x.alive && isPlant(x));
    // 食肉行动在食草之前，所以食草本回合大概率还能捕食植物回 +1 血（前提是有健康植物且未被毒素封锁）
    const canFeedLaterThisRound = livingPlants.some(pl =>
      pl.hp > 1.0 && (pl.toxinBlockPredator[prey.pid] || 0) <= 0 && pl.pid !== prey.obligatePartnerId
    );
    const expectedSameRoundHeal = canFeedLaterThisRound ? 1.0 : 0;

    // 若携带贝壳，绝地反击的自损会被贝壳抵挡（hp 不减反解心理战并阻止食肉回血！）
    if (prey.hasShell) {
      if (!(pred.pid in prey.psychWarUnlockByPredator) || baseDmg >= 2.0) {
        return "counter";
      }
      return "none"; // 让贝壳直接挡下普攻并省得浪费？其实普攻也会消耗贝壳，绝地反击额外解锁心理战+断食肉回血，严格更赚！
    }

    const hpAfterCounter = +(prey.hp - 2.0).toFixed(2);
    // 爬行类羊膜卵：若扣血后落在 (0, 2.0] 会立刻+3血
    const effectiveHpAfterCounter = (prey.species === "爬行类" && !prey.amnioticEggUsed && hpAfterCounter > 0 && hpAfterCounter <= 2.0)
      ? Math.min(6.0, +(hpAfterCounter + 3.0).toFixed(2))
      : hpAfterCounter;

    const projectedNextRoundHp = +(effectiveHpAfterCounter + expectedSameRoundHeal).toFixed(2);
    const survivesSevereDisaster = projectedNextRoundHp > risk.severeDmg;
    const survivesTypicalDisaster = projectedNextRoundHp > risk.typicalSevereDmg;

    // 血量 <= 2.0 绝不自杀反击（防御有25%免伤、50%只受1伤）
    if (prey.hp <= 2.0) {
      return "defend";
    }

    const psychUnlocked = (pred.pid in prey.psychWarUnlockByPredator);

    // 3. 面对物种天赋伤害+1（两栖打无脊椎 / 哺乳打脊椎，基础伤害 2.0）：
    //    防御为 25% 扣 1（对方失败）/ 50% 扣 2 / 25% 扣 3；绝地反击固定 2 伤且阻止对方回血+解锁心理战
    if (baseDmg >= 2.0) {
      if (effectiveHpAfterCounter > 0 && (survivesTypicalDisaster || prey.hp <= 3.5)) {
        return "counter";
      }
      return "defend";
    }

    // 4. 面对普通 1.0 伤害捕食：
    //    承受额外 1 点伤害（受2伤 vs 期望1伤）换取解锁心理战+断食肉回血，必须确认能挺过下回合严重自然灾害！
    if (!psychUnlocked && pred.hp > 2.0) {
      if (survivesSevereDisaster) {
        return "counter";
      }
      // 若下回合不是瘟疫回合，且能挺过常规严重灾害且血量 >= 3.5，也可积极解锁
      if (!risk.isPlagueRound && survivesTypicalDisaster && effectiveHpAfterCounter >= 2.0) {
        return "counter";
      }
    }

    // 5. 已解锁心理战时，仅在食肉血量极低(<=1.5)断其回血可致其饿死/被杀且自身极安全时才反击
    if (psychUnlocked && pred.hp <= 1.5 && survivesSevereDisaster && effectiveHpAfterCounter >= 3.0) {
      return "counter";
    }

    return "defend";
  },

  /**
   * 植物被动物捕食时是否发动【释放毒素】（受2伤换取针对该物种的毒素抗性）
   * 综合考量：剩余血量能否挺过下回合严重灾害（尤其被子植物瘟疫双倍！）、以及是否破坏生态繁荣
   */
  _aiDecidePlantToxin(prey, pred) {
    // 血量 <= 2.0 必死，绝不释放
    if (prey.hp <= 2.0) return false;

    const risk = this._aiEstimateNextRoundDisasterRisk(prey);
    const prosperity = this._aiGetProsperityState();

    // 植物行动在食草动物之后，若保留光合作用则本回合结束可自动回 +1.0 血
    const photoHeal = !prey.gaveUpPhotosynthesis ? 1.0 : 0;
    // 估算本回合在 pred 之后可能还会出手的食草动物数量（pid > pred.pid 的存活食草）
    const remainingHerbsAfterPred = isHerb(pred)
      ? this.players.filter(x => x.alive && isHerb(x) && x.pid > pred.pid && x.pid !== prey.obligatePartnerId).length
      : 0;

    const hpAfterToxin = +(prey.hp - 2.0).toFixed(2);
    const projectedEndHp = +(hpAfterToxin + photoHeal).toFixed(2);
    // 考虑可能还有后续食草补刀（保守预留 0.5~1.0 安全垫）
    const conservativeNextRoundHp = +(projectedEndHp - (remainingHerbsAfterPred > 0 ? 0.5 : 0)).toFixed(2);

    // 1. 生态繁荣评估：若生态繁荣可行且急需保住 >= 3.0 血量
    if (prosperity.active && prosperity.feasible) {
      // 如果受 2 伤后连光合作用都拉不回 3.0（即 prey.hp < 4.0 且有光合，或 < 5.0 无光合），
      // 释放毒素会直接打断自己的生态繁荣连胜 -> 放弃释放毒素！
      if (projectedEndHp < 3.0) {
        return false;
      }
      // 即使能拉回 3.0，若后续还有食草可能补刀打断，且已到第2回合冲刺期，谨慎不冒险
      if (prosperity.urgent && remainingHerbsAfterPred > 0 && projectedEndHp < 4.0) {
        return false;
      }
    }

    // 2. 严重自然灾害生存评估（特别是被子植物在下回合瘟疫时可能吃 2.0瘟疫 + 1.5地质 = 3.5！）
    if (conservativeNextRoundHp <= risk.severeDmg) {
      // 若下回合是瘟疫回合且自己是脆皮被子植物，绝不贸然吃2伤
      if (risk.isPlagueRound && prey.species === "被子植物") return false;
      // 若连常规最坏地质事件都扛不住，绝不释放毒素
      if (projectedEndHp <= risk.typicalSevereDmg) return false;
    }

    // 3. 收益评估：对手血量越健康、场上食草越多，学毒的长期收益越大
    if (pred.hp <= 1.0) return false; // 对手快死了，没必要花2血学针对它的毒
    if (projectedEndHp > risk.severeDmg && hpAfterToxin >= 1.5) return true;
    if (!risk.isPlagueRound && projectedEndHp > risk.typicalSevereDmg && hpAfterToxin >= 2.0) return true;

    return false;
  },

  /**
   * 植物/食草动物被成功捕食后，判断是否发动【似然竞争】以及选择哪个目标
   */
  _aiDecideApparentCompetition(prey, pred, eligiblePeers) {
    // 绝不攻击共生伙伴
    const nonPartnerPeers = eligiblePeers.filter(t =>
      t.pid !== prey.facultativePartnerId && t.pid !== prey.obligatePartnerId
    );
    if (nonPartnerPeers.length === 0) return null;

    const livingPlants = this.players.filter(x => x.alive && isPlant(x));
    const livingHerbs = this.players.filter(x => x.alive && isHerb(x));
    const livingCarns = this.players.filter(x => x.alive && isCarn(x));
    const prosperity = this._aiGetProsperityState();

    // A. 植物发动似然竞争的利弊判断
    if (isPlant(prey)) {
      // 1. 生态繁荣仍激活时，打队友会直接摧毁全队胜利希望 -> 绝不发动！
      if (prosperity.active) return null;

      // 2. 生态繁荣已失效，但食肉动物专属胜利接近达成（所有存活植物共赢） -> 没必要内斗！
      if (livingCarns.length === 1 && livingHerbs.length <= 1 && this.players.filter(x => x.alive && isPara(x)).length === 0) {
        return null;
      }

      // 3. 评估每个可选植物目标的净收益
      const scored = nonPartnerPeers.map(t => {
        let s = 0;
        const wouldKill = t.hp <= 1.0;

        // 若场上只剩 2 株植物且食草 >= 2，把另一株打死会让自己成为全体食草唯一靶子！
        if (wouldKill && livingPlants.length === 2 && livingHerbs.length >= 2) {
          // 除非自己濒死(<=1.5)急需靠竞争释放回血续命
          s += (prey.hp <= 1.5) ? 4 : -15;
        } else if (wouldKill) {
          // 击杀同阵营植物可触发竞争释放 (+1 或 +2 血)
          const releaseHeal = prey.competedWith.has(t.pid) ? 2.0 : 1.0;
          s += (prey.hp <= 4.5 ? releaseHeal * 4 : 2);
        }

        // 若对手高血量且是威胁（如被子植物或已解锁根系扩张），削弱之有利
        if (t.hp >= 3.5) s += 3;
        if (t.rootExpansionUnlocked) s += 3;
        if (t.species === "被子植物") s += 2;
        // 若对手与敌方食草专性共生，打死它可连带干掉敌方食草！
        if (t.obligatePartnerId !== null && isHerb(this.players[t.obligatePartnerId])) s += 6;

        return { t, s };
      }).filter(x => x.s > 2);

      if (scored.length === 0) return null;
      return scored.sort((a, b) => b.s - a.s)[0].t;
    }

    // B. 食草动物发动似然竞争的利弊判断
    if (isHerb(prey)) {
      const scored = nonPartnerPeers.map(t => {
        let s = 0;
        const wouldKill = t.hp <= 1.0;

        // 1. 若击杀该同伴能直接获胜（极少见但检查一下），必杀！
        if (wouldKill && this._aiWouldKillWinImmediately(prey, t)) return { t, s: 100 };

        // 2. 【避坑】绝不免费帮爬行类触发羊膜卵！
        //    若对手是爬行类且未用羊膜卵，且血量在 (2.0, 3.0]，打 1 血会直接把对方奶回 4.5~5.0 血！
        if (t.species === "爬行类" && !t.amnioticEggUsed && t.hp > 2.0 && t.hp <= 3.0) {
          return { t, s: -20 };
        }

        // 3. 若场上仍有食肉动物且只剩 2 只食草动物，把另一只食草打死会让自己独自承受所有食肉火力！
        if (wouldKill && livingHerbs.length === 2 && livingCarns.length >= 1) {
          const sameGroup = (prey.taxonomicGroup === t.taxonomicGroup);
          // 除非同分类且自己残血急需竞争释放回血，否则绝不自断肉盾！
          if (sameGroup && prey.hp <= 1.5) s += 5;
          else return { t, s: -18 };
        }

        // 4. 食肉已灭绝（残局食草内战）或 3 食草高血量僵持：积极削弱/击杀同行！
        if (livingCarns.length === 0) {
          s += 8 + t.hp * 1.2;
          if (wouldKill) s += 10;
        } else {
          // 仍有食肉时：削弱高血量同行（防止其滚雪球并打破三食草僵局），不盲目打残低血肉盾
          if (t.hp >= 3.5) s += 6 + (t.hp - 3.0) * 1.5;
          else if (t.hp >= 2.5) s += 3;
          else s -= 2; // 同行本就残血，留着帮自己分担食肉火力
        }

        // 5. 竞争释放加成（击杀同分类目标可给自己回血）
        if (wouldKill && prey.taxonomicGroup === t.taxonomicGroup && prey.hp <= 4.5) {
          s += prey.competedWith.has(t.pid) ? 6 : 3;
        }

        // 6. 贝壳消耗：若对方有贝壳，优先打无贝壳的目标；若没别的目标，破掉对手贝壳也略微有利
        if (t.hasShell) s -= 4;

        // 7. 专性共生牵连价值
        if (t.obligatePartnerId !== null) s += 3;

        return { t, s };
      }).filter(x => x.s > 0);

      if (scored.length === 0) return null;
      return scored.sort((a, b) => b.s - a.s)[0].t;
    }

    return null;
  },

  // ==========================================================================
  // 三、四阵营回合主决策循环（严格遵循原版规则，每步停顿 >= 1.2s）
  // ==========================================================================

  async runAiTurn(p, resumeState = null) {
    const r = this.roundNum;
    const canRep = !resumeState && !isPlant(p) && (r - p.lastReproduceRound >= 2);
    const canMig = !resumeState && !isPara(p) && (r - p.lastMigrateRound >= 2);
    const paraed = this.isParasitized(p);
    const prosperity = this._aiGetProsperityState();
    const risk = this._aiEstimateNextRoundDisasterRisk(p);
    const isPartner = (tid) => (tid === p.obligatePartnerId || tid === p.facultativePartnerId);
    const roleHits = this.targetedThisRoundByRole[p.role] || {};

    // ========================================================================
    // 1. 回合开局抉择：【迁徙】与【繁殖】（真人中途切托管时跳过）
    // ========================================================================
    const wouldStarveIfSkip = isPara(p) || ((isCarn(p) || isHerb(p)) && p.roundsSinceFed >= 1);
    const wouldDieToStarve = wouldStarveIfSkip && p.hp <= 1.0;

    // 1a. 被寄生时优先考虑【迁徙】（下回合免寄生捕食且+3血）
    if (canMig && paraed && !wouldDieToStarve) {
      let shouldMig = false;
      if (isPlant(p)) {
        // 植物迁徙会跳过本回合光合作用！
        // 若生态繁荣活跃且迁徙后血量仍 >= 3.0 且自身血量 <= 4.0，迁徙大赚；
        // 若生态繁荣活跃且当前血量在 [2.0, 3.0)，宁可留光合作用保 >= 3.0！
        if (prosperity.active && prosperity.feasible) {
          shouldMig = (p.hp >= 3.0 && p.hp <= 4.0);
        } else {
          shouldMig = (p.hp <= 4.0);
        }
      } else {
        // 动物：不饿死且血量 <= 4.0（若会扣1饥饿血，要求 hp >= 2.0 且 <= 3.5，迁徙后下回合+3净赚+2）
        shouldMig = wouldStarveIfSkip ? (p.hp >= 2.0 && p.hp <= 3.5) : (p.hp <= 4.0);
      }

      if (shouldMig) {
        p.lastMigrateRound = r;
        p.migrateImmuneUntilRound = r + 3;
        p.pendingMigrateHealRound = r + 1;
        p.migrateParasiteImmuneRound = r + 1;
        this.addLog(`🏃 ${p.name} 选择【迁徙】摆脱寄生（下回合+3血）。`, "info");
        this.emitAction(p.pid, p.pid, "buff", "shield", `${p.name} 跨海【迁徙】摆脱寄生`, "migrate");
        await this.pauseAfterAiStep();
        return;
      }
    }

    // 1b. 【繁殖】决策：低血量保命，或本回合无合法猎物可捕食时利用繁殖白嫖+2血
    if (canRep && !wouldDieToStarve) {
      let shouldRep = false;
      if (isPara(p)) {
        // 寄生虫：若本回合所有宿主都免疫捕食（自我清洁/迁徙），反正要吃-1饥饿，血量>1时繁殖净赚+1！
        const validHosts = [];
        if (p.finalHostId !== null) {
          const fh = this.players[p.finalHostId];
          if (fh.alive && fh.migrateParasiteImmuneRound !== r && fh.selfCleanImmuneRound !== r) validHosts.push(fh);
        }
        for (const hid of p.intermediateHostIds) {
          const ih = this.players[hid];
          if (ih.alive && ih.migrateParasiteImmuneRound !== r && ih.selfCleanImmuneRound !== r) validHosts.push(ih);
        }
        if (validHosts.length === 0 && p.hp > 1.0 && p.hp <= 4.5) {
          shouldRep = true;
        }
      } else if (isCarn(p) || isHerb(p)) {
        const hasAnyPrey = this.players.some(t => t.alive && !isPartner(t.pid) && (
          isCarn(p)
            ? (isHerb(t) && (t.predatorBlockedUntil[p.pid] || -1) < r && (t.toxinBlockPredator[p.pid] || 0) <= 0)
            : (isPlant(t) && (t.toxinBlockPredator[p.pid] || 0) <= 0)
        ));
        // 若不饿且血量偏低（<= 2.5，或不足以扛住下回合严重灾害），或本回合根本无猎物可捕
        if (p.roundsSinceFed === 0 && (p.hp <= 2.5 || (!hasAnyPrey && p.hp <= 4.0))) {
          // 例外：若本回合处于生态繁荣最后1回合紧迫期，食草必须留着行动打断植物！
          const mustStopProsperity = isHerb(p) && prosperity.urgent;
          if (!mustStopProsperity) shouldRep = true;
        }
      }

      if (shouldRep) {
        p.lastReproduceRound = r;
        p.pendingReproduceRound = r + 1;
        this.addLog(`🐣 ${p.name} 选择【繁殖】（下回合 +2 血）。`, "info");
        this.emitAction(p.pid, p.pid, "heal", "cross", `${p.name} 【繁殖】孕育生命`, "reproduce");
        await this.pauseAfterAiStep();
        return;
      }
    }

    // ========================================================================
    // 2. 常规主动操作循环（最多 3 次主动操作）
    // ========================================================================
    let actionsLeft = resumeState ? resumeState.actionsLeft : 3;
    let didPrey = resumeState ? resumeState.didPrey : false;
    let didCompete = resumeState ? resumeState.didCompete : false;
    let didBroodParasitism = resumeState ? resumeState.didBroodParasitism : false;
    let didRoot = resumeState ? resumeState.didRoot : false;
    let didPsych = resumeState ? resumeState.didPsychWar : false;
    let didClean = resumeState ? resumeState.didSelfClean : false;
    let didSucc = resumeState ? resumeState.didHostSuccession : false;
    let triedPrey = didPrey;
    const rejectedSymbiosisIds = new Set();

    while (actionsLeft > 0 && p.alive && !this.checkVictory() && !this.destroyed) {
      let acted = false;
      // 每步动态刷新存活态势（上一步可能造成击杀或状态变化）
      const curLiving = this.players.filter(x => x.alive);
      const curPlants = curLiving.filter(isPlant);
      const curHerbs = curLiving.filter(isHerb);
      const curCarns = curLiving.filter(isCarn);
      const curParas = curLiving.filter(isPara);
      const curProsperity = this._aiGetProsperityState();

      // ----------------------------------------------------------------------
      // A. 植物【寄生特化】：必须有充分战略依据，且只能在未做任何主动操作前发动
      // ----------------------------------------------------------------------
      if (actionsLeft === 3 && isPlant(p) && r >= 3 && !this.parasiticSpecUsed && !this.isParasitized(p) &&
          p.facultativePartnerId === null && p.obligatePartnerId === null) {
        const otherPlants = curPlants.filter(t => t.pid !== p.pid);
        if (otherPlants.length > 0) {
          const shouldSpec = this._aiShouldParasiticSpec(p, otherPlants, curProsperity, curHerbs, curCarns, curParas);
          if (shouldSpec) {
            // 挑选最耐活的植物作为初始终宿主
            const target = pickBest(otherPlants, t => this._aiScoreFinalHost(p, t)).item;
            p.species = "寄生虫"; p.role = "寄生虫"; p.taxonomicGroup = "寄生虫";
            p.isConvertedParasite = true; p.convertedRound = r; p.roundsSinceFed = 0; p.lastHostSwitchRound = r - 1;
            p.rootExpansionUnlocked = false; p.hpGe3Streak = 0; p.plantProsperityStreak = 0;
            p.learnedToxins.clear(); p.learnedRepellentFrom.clear(); p.carnivorePlantUnlock = {};
            this.parasiticSpecUsed = true; this.plantProsperityDisabled = true; p.finalHostId = target.pid;
            actionsLeft--; acted = true;
            this.updateCollapseTimers();
            this.addLog(`🦠 ${p.name} 发动【寄生特化】转为寄生虫，宿主：${target.name}！`, "warn");
            this.recordInteraction(p.pid, target.pid, `${p.name} 寄生特化并指定 ${target.name} 为终宿主`);
            this.emitAction(p.pid, target.pid, "special", "parasite", `🦠 ${p.name} 寄生特化 ➔ ${target.name}`, null, null, "parasitic_spec");
            await this.pauseAfterAiStep();
            continue;
          }
        }
      }

      // ----------------------------------------------------------------------
      // B. 寄生虫【宿主继任】：综合评估抗性、生态崩溃、物种韧性与终局存活能力
      // ----------------------------------------------------------------------
      if (isPara(p) && p.finalHostId === null && p.pendingHostSuccessionRound !== null && r >= p.pendingHostSuccessionRound) {
        const livingInter = [...p.intermediateHostIds].filter(id => this.players[id].alive);
        p.pendingHostSuccessionRound = null;
        if (livingInter.length > 0) {
          const newFh = pickBest(livingInter, id => this._aiScoreFinalHost(p, this.players[id], { isSuccession: true })).item;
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

      // ----------------------------------------------------------------------
      // C. 寄生虫【宿主转换】：建立多宿主安全网；但在3人残局已具备快杀锁胜布局时不乱切
      // ----------------------------------------------------------------------
      if (isPara(p) && !didSucc && (r - p.lastHostSwitchRound >= 3) && !(p.isConvertedParasite && r < (p.convertedRound || 0) + 2)) {
        const cands = curLiving.filter(t =>
          t.pid !== p.pid && t.pid !== p.finalHostId &&
          t.migrateImmuneUntilRound < r
        );
        if (cands.length > 0) {
          const livingInterCount = [...p.intermediateHostIds].filter(id => this.players[id].alive).length;
          const curFh = p.finalHostId !== null ? this.players[p.finalHostId] : null;
          const curFhScore = (curFh && curFh.alive) ? this._aiScoreFinalHost(p, curFh) : -999;

          const { item: bestCand, score: bestCandScore } = pickBest(cands, t => this._aiScoreFinalHost(p, t));

          // 3人残局（自己 + 终宿主 + 1个中间宿主）：若当前终宿主已比中间宿主更稳，绝不乱切换破坏快杀布局
          const in3PlayerCleanEndgame = (curLiving.length === 3 && curFh && curFh.alive && livingInterCount === 1 && curFhScore >= bestCandScore);
          // 正常情况下：缺少备份宿主（livingInterCount === 0）或当前终宿主很差/有抗性/快崩溃时积极转换
          const shouldSwitch = !in3PlayerCleanEndgame && (
            curFh === null || !curFh.alive ||
            livingInterCount === 0 ||
            bestCandScore >= curFhScore + 4
          );

          if (shouldSwitch) {
            if (p.finalHostId !== null && this.players[p.finalHostId].alive) p.intermediateHostIds.add(p.finalHostId);
            p.intermediateHostIds.delete(bestCand.pid);
            p.finalHostId = bestCand.pid;
            p.lastHostSwitchRound = r;
            p.pendingHostSuccessionRound = null;
            actionsLeft--; acted = true;
            this.addLog(`🔄 ${p.name} 转换终宿主为 ${bestCand.name}(${bestCand.species})。`, "skill");
            this.recordInteraction(p.pid, bestCand.pid, `${p.name} 将终宿主转换为 ${bestCand.name}`);
            this.emitAction(p.pid, bestCand.pid, "special", "parasite", `🔄 ${p.name} 宿主转换 ➔ ${bestCand.name}`, null, null, "host_switch");
            await this.pauseAfterAiStep();
            continue;
          }
        }
      }

      // ----------------------------------------------------------------------
      // D. 互利共生【紧急锁胜优先】：若场上仅剩2人，先手直接提出专性共生锁定胜利！
      // ----------------------------------------------------------------------
      if (!isPara(p) && p.facultativePartnerId === null && p.obligatePartnerId === null && curLiving.length === 2) {
        const other = curLiving.find(x => x.pid !== p.pid);
        if (other && !isPara(other) && other.facultativePartnerId === null && other.obligatePartnerId === null && !rejectedSymbiosisIds.has(other.pid)) {
          const res = await this._aiProposeSymbiosis(p, other, true);
          actionsLeft--; acted = true;
          if (res) {
            await this.pauseAfterAiStep();
            if (this.checkVictory()) return;
            continue;
          }
          rejectedSymbiosisIds.add(other.pid);
          await this.pauseAfterAiStep();
          continue;
        }
      }

      // ----------------------------------------------------------------------
      // E. 食草动物【心理战】：震慑高威胁食肉动物（还可顺带破除潜行伏击）
      // ----------------------------------------------------------------------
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
            if (c.species === "两栖类" && p.taxonomicGroup === "无脊椎动物") s += 6;
            if (c.species === "哺乳类" && p.taxonomicGroup === "脊椎动物") s += 6;
            // 若该食肉本回合没捕食（可能暗中准备了潜行伏击！），大幅提高震慑优先级！
            if (!c.fedThisRound) s += 5;
            return s;
          };
          const tc = pickBest(carns, threatScore).item;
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

      // ----------------------------------------------------------------------
      // F. 捕食（寄生虫 / 食肉动物含潜行伏击 / 食草动物 / 食肉者植物）
      // ----------------------------------------------------------------------
      if (!didPrey && !triedPrey) {
        triedPrey = true;
        if (isPara(p)) {
          const didParaFeed = await this._aiDoParasiteFeed(p, curLiving, curProsperity);
          if (didParaFeed) {
            didPrey = true; actionsLeft--; acted = true;
            await this.pauseAfterAiStep();
            continue;
          }
        } else if (isCarn(p)) {
          const didCarnPrey = await this._aiDoCarnivorePrey(p, curLiving, curHerbs, curCarns, curParas, isPartner, roleHits);
          if (didCarnPrey) {
            didPrey = true; actionsLeft--; acted = true;
            await this.pauseAfterAiStep();
            continue;
          }
        } else if (isHerb(p)) {
          const didHerbPrey = await this._aiDoHerbivorePrey(p, curLiving, curPlants, curHerbs, curCarns, curParas, curProsperity, isPartner, roleHits);
          if (didHerbPrey) {
            didPrey = true; actionsLeft--; acted = true;
            await this.pauseAfterAiStep();
            continue;
          }
        } else if (isPlant(p) && Object.keys(p.carnivorePlantUnlock).length > 0 && (r - p.lastCarnivorePlantRound >= 2)) {
          const targets = Object.entries(p.carnivorePlantUnlock)
            .filter(([tid, ur]) => r >= ur && this.players[+tid].alive && !isPartner(+tid))
            .map(([tid]) => this.players[+tid]);
          if (targets.length > 0) {
            // 生态繁荣活跃期：仅在自身血量 >= 3.0 且目标不易闪避（或能直接击杀高威胁食草）时才放弃光合作用
            const safeForProsperity = !curProsperity.active || !curProsperity.feasible || p.hp >= 3.5;
            const scorePlantPrey = (t) => {
              let s = 10 - t.hp;
              if (t.hp <= 1.0) s += 8; // 击杀猎物
              if (t.hasShell) s -= 6;
              if (t.species === "鸟类") s -= 4;
              if (isHerb(t)) s += 3;
              return s;
            };
            const { item: target, score: bestPlantPreyScore } = pickBest(targets, scorePlantPrey);
            if (safeForProsperity && (bestPlantPreyScore > 2 || target.hp <= 1.0)) {
              p.usedCarnivorePlantThisRound = true; p.lastCarnivorePlantRound = r;
              didPrey = true; actionsLeft--; acted = true;
              await this.executePredation(p, target);
              await this.pauseAfterAiStep();
              continue;
            }
          }
        }
      }

      // ----------------------------------------------------------------------
      // G. 动物【自我清洁】：被寄生时积极免疫下回合寄生捕食
      // ----------------------------------------------------------------------
      if (!didClean && isAnimal(p) && this.isParasitized(p) && p.selfCleanImmuneRound < r + 1) {
        p.selfCleanImmuneRound = r + 1;
        didClean = true; actionsLeft--; acted = true;
        this.addLog(`🧼 ${p.name} 发动【自我清洁】。`, "skill");
        this.emitAction(p.pid, p.pid, "buff", "shield", `${p.name} 发动【自我清洁】`, "self_clean");
        await this.pauseAfterAiStep();
        continue;
      }

      // ----------------------------------------------------------------------
      // H. 植物【根系扩张】：生态繁荣未失效绝不吸队友；失效后按血量与残局需求吸取
      // ----------------------------------------------------------------------
      if (!didRoot && isPlant(p) && p.rootExpansionUnlocked && (r - p.lastRootExpansionRound >= 2) && this.plantProsperityDisabled) {
        const others = curPlants.filter(t => t.pid !== p.pid && !isPartner(t.pid));
        if (others.length > 0) {
          // 残局无食草时更积极吸取对手；有食草时仅在自身缺血(<=3.0)且对手血量充裕(>=3.5)时吸取
          const herbGone = (curHerbs.length === 0 && !(curCarns.length === 1 && curParas.length === 0));
          const validTargets = herbGone
            ? others
            : others.filter(t => t.hp >= 3.5);
          if (validTargets.length > 0 && (herbGone || p.hp <= 3.0)) {
            const target = pickBest(validTargets, t => t.hp).item;
            this.recordInteraction(p.pid, target.pid, `${p.name} 对 ${target.name} 发动【根系扩张】`);
            this.emitAction(p.pid, target.pid, "attack", "sword", `${p.name} 【根系扩张】穿刺 ${target.name}`, "root_expansion");
            await this.damage(target, 1.0, p, { reason: `遭 ${p.name} 【根系扩张】` });
            if (this.checkVictory()) return;
            this.heal(p, 1.0, "【根系扩张】");
            p.lastRootExpansionRound = r;
            didRoot = true; actionsLeft--; acted = true;
            await this.pauseAfterAiStep();
            continue;
          }
        }
      }

      // ----------------------------------------------------------------------
      // I. 互利共生主动邀约（支持全阶段：搭生态繁荣便车、食肉+植物强强联手、3人残局2v1）
      // ----------------------------------------------------------------------
      if (!isPara(p) && p.facultativePartnerId === null && p.obligatePartnerId === null) {
        const proposal = this._aiFindBestSymbiosisProposal(p, curLiving, curPlants, curHerbs, curCarns, curProsperity);
        if (proposal && !rejectedSymbiosisIds.has(proposal.partner.pid)) {
          const accepted = await this._aiProposeSymbiosis(p, proposal.partner, proposal.isObligate);
          actionsLeft--; acted = true;
          if (!accepted) rejectedSymbiosisIds.add(proposal.partner.pid);
          await this.pauseAfterAiStep();
          continue;
        }
      }

      // ----------------------------------------------------------------------
      // J. 动物【育幼寄生】：结合下回合免伤概率（节肢免疫地质/软体有贝壳/无瘟疫回合）与目标威胁度
      // ----------------------------------------------------------------------
      if (!didBroodParasitism && isAnimal(p)) {
        const cands = curLiving.filter(t => t.pid !== p.pid && isAnimal(t) && !isPartner(t.pid));
        if (cands.length > 0) {
          // 评估下一回合不受伤害的把握
          const highSurvivalOdds = p.species === "节肢动物" || p.hasShell || (isCarn(p) && !risk.isPlagueRound && curCarns.length === 1);
          const castProb = highSurvivalOdds ? 0.78 : (p.hp >= 3.0 ? 0.42 : 0.20);
          if (Math.random() < castProb) {
            const scoreParaTarget = (t) => {
              let s = t.hp;
              if (isCarn(p) && isCarn(t)) s += 6; // 削弱同行食肉，铺垫食肉专属胜利
              if (isHerb(p) && isCarn(t)) s += 5; // 削弱天敌食肉
              if (isHerb(p) && isHerb(t) && curCarns.length === 0) s += 6; // 食肉已灭，转打同行食草
              if (t.species === "爬行类" && !t.amnioticEggUsed && t.hp > 2.0 && t.hp <= 3.0) s -= 6; // 避免免费触发羊膜卵
              if (t.hasShell) s -= 2;
              return s;
            };
            const target = pickBest(cands, scoreParaTarget).item;
            this.pendingBroodParasitisms.push({ actorId: p.pid, targetId: target.pid, castRound: r, triggerRound: r + 2, interrupted: false });
            didBroodParasitism = true; actionsLeft--; acted = true;
            this.addLog(`🪲 ${p.name} 对 ${target.name} 发动【育幼寄生】。`, "info");
            this.recordInteraction(p.pid, target.pid, `${p.name} 对 ${target.name} 发动【育幼寄生】`);
            this.emitAction(p.pid, target.pid, "special", "parasite", `🪲 ${p.name} 育幼寄生 ➔ ${target.name}`, null, null, "brood_parasitism");
            await this.pauseAfterAiStep();
            continue;
          }
        }
      }

      // ----------------------------------------------------------------------
      // K. 【种间竞争】：食草积极破局防三食草高血量僵持团灭；食肉积极争霸；植物谨慎内斗
      // ----------------------------------------------------------------------
      if (!didCompete && !isPara(p)) {
        const compTarget = this._aiPickCompetitionTarget(p, curPlants, curHerbs, curCarns, curParas, curProsperity, risk, isPartner);
        if (compTarget) {
          didCompete = true; actionsLeft--; acted = true;
          await this.executeCompetition(p, compTarget);
          await this.pauseAfterAiStep();
          continue;
        }
      }

      if (!acted) break;
    }

    if (this.destroyed || this.checkVictory()) return;

    if (p.alive && isPlant(p) && !p.usedCarnivorePlantThisRound) {
      const preHp = p.hp;
      this.heal(p, 1.0, "【光合作用】");
      this.emitAction(p.pid, p.pid, "heal", "cross", `${p.name} 【光合作用】+1 血`, "photosynthesis");
      await this.pauseAfterAiStep();
      if (p.gaveUpPhotosynthesis && !this.destroyed && p.alive) {
        p.hp = preHp;
        this.addLog(`${p.name} 处于互利共生，触发【光合产物分流】-1 血（用于维持共生开销，血量 → ${p.hp}）`, "info");
        this.emitAction(p.pid, p.pid, "buff", "bond", `${p.name} 【光合产物分流】-1 血`, "symbiosis");
        await this.pauseAfterAiStep();
      }
    }
    this.emit();
  },

  // ==========================================================================
  // 四、各子模块精细化战术方法
  // ==========================================================================

  /**
   * 植物【寄生特化】决策依据
   */
  _aiShouldParasiticSpec(p, otherPlants, prosperity, curHerbs, curCarns, curParas) {
    // 1. 生态繁荣仍可行时，绝不背叛植物阵营
    if (prosperity.active && (prosperity.feasible || prosperity.minStreak >= 1)) return false;

    // 2. 若唯一食肉即将达成食肉专属胜利（所有存活植物直接共赢），绝不转寄生虫破坏胜利！
    if (curCarns.length === 1 && curHerbs.length <= 1 && curParas.length === 0) return false;

    // 3. 必须存在足够健康的宿主植物（否则转过去宿主立刻暴毙跟着淘汰）
    const bestHost = pickBest(otherPlants, t => this._aiScoreFinalHost(p, t)).item;
    if (!bestHost || bestHost.hp < 3.0) return false;

    // 4. 场景 A：苔藓在生态繁荣失效后，有其他植物持续每回合扣0.5血，转寄生虫脱困极香！
    if (p.species === "苔藓" && this.plantProsperityDisabled && bestHost.hp >= 3.5) {
      if (curParas.length === 0 || p.hp <= 3.0) return true;
    }

    // 5. 场景 B：遭到食草动物重度围攻濒危（hp <= 2.5 且无针对食草的毒素），转寄生虫可立刻免疫食草捕食！
    if (this.plantProsperityDisabled && p.hp <= 2.5 && curHerbs.length >= 2 && bestHost.hp >= 3.5) {
      const hasAntiHerbToxin = curHerbs.some(h => p.learnedToxins.has(h.species));
      if (!hasAntiHerbToxin) return true;
    }

    // 6. 场景 C：原寄生虫已死 + 生态繁荣失效 + 自己无食肉靠山 + 存在极稳宿主，抢占寄生虫生态位！
    if (this.plantProsperityDisabled && curParas.length === 0 && curCarns.length === 0 && bestHost.hp >= 4.0 && p.hp <= 3.5) {
      return Math.random() < 0.65;
    }

    return false;
  },

  /**
   * 寄生虫捕食宿主决策（优先快杀中间宿主锁胜、绝不杀唯一宿主、避开驱虫剂与免疫防御、打断生态繁荣）
   */
  async _aiDoParasiteFeed(p, curLiving, prosperity) {
    const r = this.roundNum;
    const targets = [];
    if (p.finalHostId !== null) {
      const fh = this.players[p.finalHostId];
      if (fh.alive && fh.migrateParasiteImmuneRound !== r && fh.selfCleanImmuneRound !== r) {
        targets.push({ t: fh, dmg: 0.5, isFinal: true });
      }
    }
    for (const hid of p.intermediateHostIds) {
      const ih = this.players[hid];
      if (ih.alive && ih.migrateParasiteImmuneRound !== r && ih.selfCleanImmuneRound !== r) {
        targets.push({ t: ih, dmg: 1.0, isFinal: false });
      }
    }
    if (targets.length === 0) return false;

    const totalLivingHosts = (p.finalHostId !== null && this.players[p.finalHostId].alive ? 1 : 0) +
      [...p.intermediateHostIds].filter(id => this.players[id].alive).length;

    // 过滤掉会杀光自己全部宿主的自杀行为
    const safeTargets = targets.filter(x => !(totalLivingHosts === 1 && x.t.hp <= x.dmg));
    const pool = safeTargets.length > 0 ? safeTargets : (p.hp > 1.0 ? [] : targets);
    if (pool.length === 0) return false;

    const scoreT = (x) => {
      let s = x.dmg * 4 + x.t.hp;

      // 1. 直接击杀中间宿主即可立刻触发【寄生虫专属胜利】！
      if (!x.isFinal && x.t.hp <= x.dmg && this._aiWouldKillWinImmediately(p, x.t)) {
        return 1000;
      }

      // 2. 3人残局（自己 + 终宿主 + 1个中间宿主）：全力猛吸中间宿主(-1血)促成终局！
      if (!x.isFinal && curLiving.length === 3 && p.finalHostId !== null && this.players[p.finalHostId].alive) {
        s += 14;
      }

      // 3. 避开天然驱虫剂（反伤-0.5且不回血）与免疫防御（50%解除当前寄生）
      if (x.t.learnedRepellentFrom.has(p.pid)) s -= 15;
      if (x.t.learnedImmuneDefense.has(p.pid)) s -= 7;
      if (x.t.hasShell) s -= 6;

      // 4. 避免把健康的终宿主吸得太残（若还有中间宿主可吸）
      if (x.isFinal && x.t.hp <= 2.0 && totalLivingHosts >= 2) s -= 8;

      // 5. 若植物生态繁荣即将达成，优先吸取能将其打落至预计<3.0血的植物打断连胜
      if (prosperity.active && isPlant(x.t)) {
        const endHpAfter = this._aiProjectedPlantEndHp(x.t) - x.dmg;
        if (endHpAfter < 3.0) s += (prosperity.urgent ? 22 : 9);
      }

      return s;
    };

    const best = pickBest(pool, scoreT).item;
    // 若唯一可选目标有天然驱虫剂且打死它会让自己失去唯一宿主淘汰，但自己>1血能扛1回合饥饿，则停手保命
    if (best.t.learnedRepellentFrom.has(p.pid) && best.t.hp <= 0.5 && totalLivingHosts === 1 && p.hp > 1.0) return false;

    await this.executeParasiteFeed(p, best.t);
    return true;
  },

  /**
   * 食肉动物捕食与潜行伏击决策（残局直接斩杀 + 猎物理想血量保护 + 潜行伏击防心理战与秒杀爬行类）
   */
  async _aiDoCarnivorePrey(p, curLiving, curHerbs, curCarns, curParas, isPartner, roleHits) {
    const r = this.roundNum;
    const cands = curHerbs.filter(t => !isPartner(t.pid) && (t.predatorBlockedUntil[p.pid] || -1) < r);
    const valid = cands.filter(t => (t.toxinBlockPredator[p.pid] || 0) <= 0);
    const consumeToxinBlock = () => { p.didAnimalPreyThisRound = true; cands.forEach(t => { if ((t.toxinBlockPredator[p.pid] || 0) > 0) { t.toxinBlockPredator[p.pid] -= 1; if (t.toxinBlockPredator[p.pid] <= 0) { delete t.toxinBlockPredator[p.pid]; delete t.toxinBlockSetRound[p.pid]; } } }); };

    const otherThreats = curLiving.filter(x => x.pid !== p.pid && (isCarn(x) || isPara(x))).length;

    // 1. 若本回合已有【潜行伏击】就绪，优先评估兑现
    const ambushReadyTarget = (p.stealthAmbush && p.stealthAmbush.activeRound === r)
      ? valid.find(t => t.pid === p.stealthAmbush.targetId)
      : null;
    if (ambushReadyTarget) {
      // 检查：若它是唯一食草且还有其他威胁（击杀无法直接获胜，会触发3回合崩溃），则仅在不会打死或自身快饿死时兑现
      const wouldKill = ambushReadyTarget.hp <= 3.0;
      const canWinByKill = wouldKill && this._aiWouldKillWinImmediately(p, ambushReadyTarget);
      if (canWinByKill || curHerbs.length >= 2 || !wouldKill || p.roundsSinceFed >= 1) {
        consumeToxinBlock();
        const ok = await this.executePredation(p, ambushReadyTarget);
        if (ok) { p.fedThisRound = true; p.roundsSinceFed = 0; }
        return true;
      }
    }

    // 2. 【残局直接斩杀检查】若击杀某只食草能立刻触发食肉专属胜利或通用胜利，毫不犹豫立刻击杀！
    for (const t of valid) {
      const estDmg = getPredationBaseDamage(p, t);
      if (t.hp <= estDmg && !t.hasShell && this._aiWouldKillWinImmediately(p, t)) {
        consumeToxinBlock();
        const ok = await this.executePredation(p, t);
        if (ok) { p.fedThisRound = true; p.roundsSinceFed = 0; }
        return true;
      }
    }

    // 3. 【潜行伏击】发起评估（不饿且冷却就绪）
    const canAmbush = !p.stealthAmbush && (r - p.lastStealthAmbushRound >= 2) && p.roundsSinceFed === 0;
    if (canAmbush) {
      const ambushPool = curHerbs.filter(t => !isPartner(t.pid));
      // 过滤掉下回合能对自己发动心理战的食草（除非自己血量<=2对方无法发动心理战）
      const safeAmbushPool = ambushPool.filter(t => {
        const hasPsych = (p.pid in (t.psychWarUnlockByPredator || {})) && r >= t.psychWarUnlockByPredator[p.pid];
        const psychReadyNextTurn = hasPsych && p.hp > 2.0 && ((r + 1) - t.lastPsychWarRound >= 2);
        return !psychReadyNextTurn;
      });

      if (safeAmbushPool.length > 0) {
        const scoreAmbush = (t) => {
          let s = 0;
          // a. 残局绝杀：唯一食草且杀掉即赢，且目标血量在 (1.0, 3.0]，伏击一击必杀！
          if (curHerbs.length === 1 && t.hp <= 3.0 && this._aiWouldKillWinImmediately(p, t)) {
            return 100;
          }
          // b. 秒杀未孵蛋的爬行类（hp <= 3.0 一击带走，不给羊膜卵机会！）
          if (t.species === "爬行类" && !t.amnioticEggUsed && t.hp > 1.0 && t.hp <= 3.0) {
            if (curHerbs.length >= 2 || this._aiWouldKillWinImmediately(p, t)) s += 16;
          }
          // c. 破防鸟类（无视50%飞行）和带壳软体动物（无视贝壳）
          if (t.species === "鸟类") s += 10;
          if (t.hasShell) s += 10;
          // d. 若仅剩1只食草且杀掉无法直接获胜，不要用3伤伏击把猎物直接打死导致生态崩溃！
          if (curHerbs.length === 1 && otherThreats > 0 && t.hp <= 3.5) return -50;
          // e. 猎物血量充裕(>=3.5)时伏击既能压进理想血量区又能回+2血
          if (t.hp >= 3.5) s += 5;
          return s;
        };

        const { item: bestAmbush, score: bestScore } = pickBest(safeAmbushPool, scoreAmbush);
        const shouldAmbush = bestScore >= 15 || (bestScore >= 8 && Math.random() < 0.65) || (bestScore >= 4 && Math.random() < 0.25);
        if (shouldAmbush) {
          p.stealthAmbush = { targetId: bestAmbush.pid, castRound: r, activeRound: r + 1 };
          p.lastStealthAmbushRound = r;
          return true;
        }
      }
    }

    // 4. 常规捕食：维护猎物“理想血量状态”（不至于因灾害波动灭绝，又能随时在短时间内收割）
    if (valid.length === 0) return false;

    const hasFreshTarget = valid.some(t => (roleHits[t.pid] || 0) === 0);
    const scorePrey = (t) => {
      let s = 12;
      const hits = roleHits[t.pid] || 0;
      if (hasFreshTarget && hits > 0) s -= hits * 8;

      const estDmg = getPredationBaseDamage(p, t);

      if (t.hasShell) s -= 6;
      if (t.species === "鸟类") s -= 3;
      if (t.species === "环节动物" && p.taxonomicGroup === "无脊椎动物") s -= 3.5;
      if (estDmg >= 2.0) s += 4.5;

      // 避免免费帮爬行类触发羊膜卵（除非能一击必杀或必须进食）
      if (t.species === "爬行类" && !t.amnioticEggUsed && t.hp > estDmg && (t.hp - estDmg) <= 2.0) {
        s -= 5;
      }

      const hpAfter = +(t.hp - estDmg).toFixed(2);
      const canWinByKill = hpAfter <= 0 && this._aiWouldKillWinImmediately(p, t);

      if (canWinByKill) {
        return 100;
      }

      // 【猎物保护与理想血量区间控制】
      if (curHerbs.length === 1 && otherThreats > 0) {
        // 唯一食草且还有其他竞争者：严防打死或打入灾害暴毙线(<=1.5)
        if (hpAfter <= 0) s -= 30;
        else if (hpAfter <= 1.5) s -= 14;
        else if (t.hp >= 3.5) s += 5; // 血量偏高，修剪到理想区间(2.0~3.0)
      } else if (curHerbs.length >= 2 && otherThreats > 0) {
        // 多只食草存活：优先打高血量(>=3.5)把大家控制在理想区间，避免过早灭绝单个猎物
        if (hpAfter <= 0) s -= 6;
        else if (t.hp >= 3.5) s += (t.hp - 2.0) * 1.4;
        else if (t.hp <= 2.0) s -= 4;
      } else {
        // 已无其他威胁（唯一食肉且无寄生虫）：全力加速收割食草锁定食肉专属胜利！
        s += (6.0 - t.hp) * 1.5;
        if (hpAfter <= 0) s += 15;
      }

      return s;
    };

    const best = pickBest(valid, scorePrey).item;
    const estBestDmg = getPredationBaseDamage(p, best);

    // 若唯一食草处于危险血量(打完<=1.5甚至会死)且还有其他威胁（杀掉不能赢），且自己本回合不饿，选择【停手保护猎物】！
    const wouldEndangerLastHerb = (
      curHerbs.length === 1 &&
      otherThreats > 0 &&
      (best.hp - estBestDmg) <= 1.5 &&
      !this._aiWouldKillWinImmediately(p, best) &&
      p.roundsSinceFed === 0
    );
    if (wouldEndangerLastHerb) {
      return false;
    }

    consumeToxinBlock();
    const ok = await this.executePredation(p, best);
    if (ok) { p.fedThisRound = true; p.roundsSinceFed = 0; }
    return true;
  },

  /**
   * 食草动物捕食植物决策（残局斩杀植物直接获胜 + 开局精准集火打断生态繁荣 + 正常局保护独苗植物）
   */
  async _aiDoHerbivorePrey(p, curLiving, curPlants, curHerbs, curCarns, curParas, prosperity, isPartner, roleHits) {
    const cands = curPlants.filter(t => !isPartner(t.pid));
    const valid = cands.filter(t => (t.toxinBlockPredator[p.pid] || 0) <= 0);
    const consumeToxinBlock = () => { p.didAnimalPreyThisRound = true; cands.forEach(t => { if ((t.toxinBlockPredator[p.pid] || 0) > 0) { t.toxinBlockPredator[p.pid] -= 1; if (t.toxinBlockPredator[p.pid] <= 0) { delete t.toxinBlockPredator[p.pid]; delete t.toxinBlockSetRound[p.pid]; } } }); };
    if (valid.length === 0) return false;

    // 1. 【残局直接斩杀植物获胜】
    //    例如：食肉已灭绝、自己是唯一食草、寄生虫以该植物为唯一宿主 -> 杀死植物同时带走寄生虫，立刻通用胜利！
    for (const t of valid) {
      if (t.hp <= 1.0 && this._aiWouldKillWinImmediately(p, t)) {
        consumeToxinBlock();
        const ok = await this.executePredation(p, t);
        if (ok) { p.fedThisRound = true; p.roundsSinceFed = 0; }
        return true;
      }
    }

    // 2. 【开局预防植物达成生态繁荣】
    //    检查是否已有任一植物预计本回合结束时 < 3.0 血（已成功打断本回合繁荣计数）
    const alreadyBrokenThisRound = prosperity.active && curPlants.some(pl => this._aiProjectedPlantEndHp(pl) < 3.0);
    const needBreakProsperity = prosperity.active && !alreadyBrokenThisRound;

    const hasFreshTarget = valid.some(t => (roleHits[t.pid] || 0) === 0);

    const scorePrey = (t) => {
      let s = 12;
      const hits = roleHits[t.pid] || 0;
      const endHpBeforeHit = this._aiProjectedPlantEndHp(t);
      const endHpAfterHit = +(endHpBeforeHit - 1.0).toFixed(2);

      // 抗性/闪避扣分
      if (t.learnedToxins.has(p.species)) s -= (prosperity.urgent ? 3 : 9);
      if (t.species === "被子植物") s -= 1.5;

      // A. 急需打断生态繁荣时：覆盖反集火惩罚，精准把最容易破防的植物压到预计结束血量 < 3.0（但不打死！）
      if (needBreakProsperity) {
        if (endHpAfterHit < 3.0 && t.hp > 1.0) {
          // 这一口就能直接把该植物打断连胜！最高优先级！
          s += (prosperity.urgent ? 35 : 18);
          // 优先打连胜层数更高的植物
          s += t.plantProsperityStreak * 3;
        } else if (endHpAfterHit <= 3.0 && t.hp > 1.0) {
          // 这一口能压到临界线，让后面的食草补一口即可打断！
          s += (prosperity.urgent ? 20 : 11);
          if (hits > 0) s += 4; // 鼓励同回合接力集火，打破植物+1光合回血
        } else if (t.hp <= 1.0 && prosperity.urgent) {
          // 生态繁荣最后1回合，实在没别的办法打断时，击杀一株植物永久废掉生态繁荣！
          s += 25;
        } else {
          // 优先挑预计结束血量最低的非被子植物开刀，方便队友接力
          s += (6.0 - endHpBeforeHit) * 2.5;
          if (hits > 0) s += 3;
        }
        return s;
      }

      // B. 常规生态保护阶段（生态繁荣已失效，或本回合已有植物被打断连胜）
      if (hasFreshTarget && hits > 0) s -= hits * 9; // 分散火力，保护植物种群

      if (curPlants.length === 1) {
        // 独苗植物保护：严防吃死导致3回合生态崩溃团灭（残局直接斩杀获胜已在上方拦截）
        if (t.hp <= 1.0) s -= 30;
        else if (t.hp <= 1.5) s -= 12;
        else s += t.hp * 0.8;
      } else {
        // 多株植物存活：不把单株残血植物赶尽杀绝，优先吃健康植物
        if (t.hp <= 1.0) s -= 12;
        else if (t.hp <= 1.5) s -= 5;
        else s += t.hp * 0.8;
      }
      return s;
    };

    const best = pickBest(valid, scorePrey).item;

    // 独苗植物保护停手判定：若只剩1株植物且打完会死（且不能直接赢），在不饿死时停手保护！
    const wouldSelfCollapse = (
      curPlants.length === 1 &&
      best.hp <= 1.0 &&
      !this._aiWouldKillWinImmediately(p, best) &&
      (p.roundsSinceFed === 0 || p.hp > 1.0)
    );
    if (wouldSelfCollapse) {
      return false;
    }

    consumeToxinBlock();
    const ok = await this.executePredation(p, best);
    if (ok) { p.fedThisRound = true; p.roundsSinceFed = 0; }
    return true;
  },

  /**
   * 主动发起互利共生邀约的目标与类型选择
   */
  _aiFindBestSymbiosisProposal(p, curLiving, curPlants, curHerbs, curCarns, prosperity) {
    const existingPairs = this._aiCountLivingObligatePairs();
    const candidates = curLiving.filter(t =>
      t.pid !== p.pid && !isPara(t) &&
      t.facultativePartnerId === null && t.obligatePartnerId === null &&
      !this._aiIsDoomedByCollapse(t)
    );
    if (candidates.length === 0) return null;

    // 1. 【搭生态繁荣便车】非植物角色见生态繁荣即将达成，主动向健康植物求签专性共生！
    if (!isPlant(p) && prosperity.active && prosperity.feasible && existingPairs === 0 && prosperity.minStreak >= 1) {
      const plantCands = candidates.filter(t => isPlant(t) && t.hp >= 3.5);
      if (plantCands.length > 0 && Math.random() < 0.65) {
        const bestPlant = plantCands.sort((a, b) => b.hp - a.hp)[0];
        return { partner: bestPlant, isObligate: true };
      }
    }

    // 2. 【3人残局 2v1 结盟】场上只剩3人，找最健康且非唯一食物的盟友签专性共生
    if (curLiving.length === 3 && !this._aiIsDoomedByCollapse(p)) {
      const allies = candidates.filter(t => {
        if (t.hp < 3.0) return false;
        const isOnlyPrey = (isCarn(p) && isHerb(t) && curHerbs.length === 1) ||
                           (isHerb(p) && isPlant(t) && curPlants.length === 1);
        return !isOnlyPrey && !(isHerb(p) && isCarn(t));
      });
      if (allies.length > 0 && Math.random() < 0.55) {
        return { partner: allies.sort((a, b) => b.hp - a.hp)[0], isObligate: true };
      }
    }

    // 3. 【食肉 + 植物天然强盟友】
    if (isCarn(p) && Math.random() < 0.30) {
      const plantAllies = candidates.filter(t => isPlant(t) && t.hp >= 3.5 && !(t.species === "苔藓" && curPlants.length > 1));
      if (plantAllies.length > 0) {
        const best = plantAllies.sort((a, b) => b.hp - a.hp)[0];
        const isOb = existingPairs === 0 && best.hp >= 4.0 && Math.random() < 0.6;
        return { partner: best, isObligate: isOb };
      }
    }

    // 4. 【植物在生态繁荣失效后抱大腿】
    if (isPlant(p) && this.plantProsperityDisabled && Math.random() < 0.25) {
      const carnAllies = candidates.filter(t => isCarn(t) && t.hp >= 3.5);
      if (carnAllies.length > 0) {
        const best = carnAllies.sort((a, b) => b.hp - a.hp)[0];
        const isOb = existingPairs === 0 && best.hp >= 4.0 && (p.species === "苔藓" || curCarns.length === 1);
        return { partner: best, isObligate: isOb };
      }
    }

    return null;
  },

  /**
   * 执行共生邀约交互（人类弹窗 / AI 评估）
   */
  async _aiProposeSymbiosis(p, partner, isOb) {
    let accepted = false;
    if (this.isHumanControlled(partner)) {
      accepted = await this.waitPrompt({
        pid: partner.pid, kind: "modal", icon: "🤝",
        title: `${p.name}(AI) 邀请 ${partner.name} 建立【${isOb ? "专性" : "兼性"}互利共生】`,
        desc: isOb
          ? "每回合+0.5血，同生共死，连带获胜（若场上≥2对专性共生同时达成获胜条件，须待仅剩唯一一对专性共生后方可结算）。"
          : "每回合+0.5血，一方死亡另一方-2血。",
        options: [{ label: "拒绝", value: false }, { label: "同意结盟", value: true, primary: true }],
        defaultVal: false
      });
    } else {
      accepted = this._aiEvaluateSymbiosis(partner, p, isOb);
    }

    if (this.destroyed || !p.alive || !partner.alive) return false;
    if (accepted) {
      if (isOb) { p.obligatePartnerId = partner.pid; partner.obligatePartnerId = p.pid; }
      else { p.facultativePartnerId = partner.pid; partner.facultativePartnerId = p.pid; }
      if (isPlant(p)) p.gaveUpPhotosynthesis = true;
      if (isPlant(partner)) partner.gaveUpPhotosynthesis = true;
      this.addLog(`🤝 ${p.name} 与 ${partner.name} 建立了【${isOb ? "专性" : "兼性"}互利共生】！`, "skill");
      this.recordInteraction(p.pid, partner.pid, `${p.name} 与 ${partner.name} 达成${isOb ? "专性" : "兼性"}互利共生`);
      this.emitAction(p.pid, partner.pid, "symbiosis", "bond", `🤝 ${p.name} & ${partner.name} 达成共生`, null, null, isOb ? "symbiosis_obligate" : "symbiosis_facultative");
    } else {
      this.addLog(`🚫 ${partner.name} 拒绝了 ${p.name} 的${isOb ? "专性" : "兼性"}互利共生邀请。`, "info");
    }
    return accepted;
  },

  /**
   * 【种间竞争】目标与发动时机评估
   * 核心强化：食草动物在三食草高血量僵持、植物稀缺、或食肉灭绝时更积极竞争，防止最后集体因植物灭绝团灭！
   */
  _aiPickCompetitionTarget(p, curPlants, curHerbs, curCarns, curParas, prosperity, risk, isPartner) {
    const cands = this.players.filter(t => t.alive && t.pid !== p.pid && t.role === p.role && !isPartner(t.pid));
    if (cands.length === 0) return null;

    // 最坏情况骰子落败自身扣 1.5 血（若携带贝壳则免伤）
    const worstSelfDmg = p.hasShell ? 0 : 1.5;
    const hpAfterWorst = +(p.hp - worstSelfDmg).toFixed(2);
    const canSurviveWorst = hpAfterWorst > 0 && (
      hpAfterWorst > risk.typicalSevereDmg ||
      (p.species === "爬行类" && !p.amnioticEggUsed && hpAfterWorst <= 2.0)
    );

    // 1. 植物种间竞争：生态繁荣未失效绝不内斗；失效后被子植物（双倍伤害）或无食草残局时积极竞争
    if (isPlant(p)) {
      if (prosperity.active) return null;
      if (curCarns.length === 1 && curHerbs.length <= 1 && curParas.length === 0) return null; // 食肉即将带植物共赢
      const herbGone = curHerbs.length === 0;
      const shouldPlantComp = (p.species === "被子植物" && canSurviveWorst && (herbGone || (p.hp >= 3.5 && Math.random() < 0.35))) ||
                              (herbGone && canSurviveWorst && p.hp >= 3.5 && Math.random() < 0.55);
      if (!shouldPlantComp) return null;
      return cands.sort((a, b) => b.hp - a.hp)[0];
    }

    // 2. 食肉动物种间竞争：2只食肉互相竞争铺垫“食肉专属胜利”
    if (isCarn(p)) {
      if (!canSurviveWorst && p.hp < 3.5) return null;
      // 若对方血量 <= 1.0 且自己血量充裕，高概率强行收割！
      const rival = cands[0];
      if (rival.hp <= 1.0 && p.hp >= 2.5) return rival;
      if (p.hp >= 3.0 && canSurviveWorst && Math.random() < 0.58) return rival;
      return null;
    }

    // 3. 食草动物种间竞争（重点优化：防止三食草高血量僵持导致植物耗尽团灭！）
    if (isHerb(p)) {
      const avgHerbHp = curHerbs.reduce((acc, x) => acc + x.hp, 0) / curHerbs.length;
      const stalemateRisk = (curHerbs.length === 3 && avgHerbHp >= 3.5) || (curHerbs.length >= 2 && curPlants.length <= 2);
      const carnExtinct = (curCarns.length === 0);

      // 计算发动意愿
      let competeProb = 0;
      if (carnExtinct) {
        // 食肉已灭绝：食草之间就是直接决胜负，必须积极竞争，避免拖到植物灭绝团灭！
        if (canSurviveWorst || p.hp >= 3.0) competeProb = 0.85;
        else if (p.hp >= 2.5 && cands.some(t => t.hp <= 1.0)) competeProb = 0.90;
      } else if (stalemateRisk) {
        // 三食草高血量僵持或植物偏少：显著提高竞争积极性！
        if (p.hp >= 3.5 && canSurviveWorst) competeProb = 0.72;
        else if (p.hp >= 3.0 && canSurviveWorst) competeProb = 0.45;
      } else {
        // 常规对局：血量健康时适度竞争削弱高血同行并刷出竞争释放标记
        if (p.hp >= 4.0 && canSurviveWorst) competeProb = 0.35;
      }

      if (competeProb <= 0 || Math.random() >= competeProb) return null;

      // 精选竞争目标
      const scoreTarget = (t) => {
        let s = 0;
        // 残局无食肉时优先收割残血（触发竞争释放回血并清场）
        if (carnExtinct && t.hp <= 1.0) s += 14;
        else s += t.hp * 1.8; // 僵持局优先压低最高血量同行

        // 同分类目标（无脊椎/脊椎）竞争后死亡可触发 +2 竞争释放！
        if (t.taxonomicGroup === p.taxonomicGroup) {
          s += p.competedWith.has(t.pid) ? 1.5 : 4.0;
        }
        // 避开有贝壳的目标（伤害被挡）
        if (t.hasShell) s -= 5;
        // 避开会把未孵蛋爬行类正好打入 (0, 2.0] 的血量段（除非压迫其提前交蛋）
        if (t.species === "爬行类" && !t.amnioticEggUsed && t.hp > 1.5 && t.hp <= 3.0 && !carnExtinct) {
          s -= 4;
        }
        // 若仍有食肉且只剩2只食草，避免把极残血(<=1.0)同行打死让自己独扛食肉
        if (!carnExtinct && curHerbs.length === 2 && t.hp <= 1.0) s -= 15;
        return s;
      };

      const { item: best, score: bestCompScore } = pickBest(cands, scoreTarget);
      if (bestCompScore < -5) return null;
      return best;
    }

    return null;
  }
};

module.exports = { aiMethods };
