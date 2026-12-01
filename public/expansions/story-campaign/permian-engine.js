// ============================================================================
// 《竞生岛》单机剧情战役 第六关（双分支）：二叠纪 状态机与大厅/日志/作弊插件
// 路径：public/expansions/story-campaign/permian-engine.js
// 零侵入挂载：严禁修改 campaign-shared.js / campaign-core.js / main.js
// ============================================================================

(function (global) {
  "use strict";

  const Shared = global.StoryCampaignShared;
  const StoryCampaign = global.StoryCampaign;
  const synLevel = global.PERMIAN_SYNAPSID_LEVEL;
  const sauLevel = global.PERMIAN_SAUROPSID_LEVEL;
  if (!Shared || !StoryCampaign || !synLevel || !sauLevel) return;

  const {
    AI_CARNIVORE_MS,
    AI_PARASITE_RESULT_MS,
    saveLedger,
    getChapterLedger,
    copyRunState,
    safeSound,
    warmArt,
    buildSceneHtml
  } = Shared;

  const CP_ORDER = ["cp_discard1", "cp_discard2", "cp_discard3"];
  const CP_LABELS = {
    cp_discard1: "回到第一次演化权衡",
    cp_discard2: "回到第二次演化权衡",
    cp_discard3: "回到第三次演化权衡"
  };

  // 全战役各关卡“失去的进化特征”映射表（供演化日志在“继承的进化特征”下方展示）
  const CHAPTER_LOST_TRAITS = {
    cambrian: [],
    ordovician: ["脊索"],
    silurian: ["骨质甲胄", "粗大前鳍棘"],
    devonian: ["侧线", "灵活偶鳍", "鱼鳔"],
    carboniferous: [],
    permian_synapsid: ["巨型血管背帆", "巨型剑齿与巨躯", "重型骨盾与巨胃"],
    permian_sauropsid: ["重型皮内骨甲", "水生桨肢与流线长吻", "肋骨滑翔翼膜"]
  };


  // 二叠纪全物种开场与入场介绍专属进化特征（各两项，仅展示于介绍弹窗）
  const PERM_CALLOUT_TRAITS = {
    "二叠纪硬蜱": ["倒钩刺吸口器", "革质抗旱背盾"],
    "二叠纪古螨": ["螯肢刺吸口器", "四对攀附钩足"],
    "蛇齿龙": ["单下颞颥孔", "细长锥形颌齿"],
    "古窗龙": ["单下颞颥孔", "羊膜卵生殖"],
    "狼蜥兽": ["弧形长剑犬齿", "半直立强健四肢"],
    "异齿龙": ["神经棘血管背帆", "异型分化尖齿"],
    "安蒂欧兽": ["极厚骨质颅顶", "粗壮承重躯干"],
    "原犬鳄龙": ["骨质次生腭", "吻部触须与微毛"],
    "基龙": ["钉状研磨齿列", "宽大桶状消化腔"],
    "二齿兽": ["角质啃咬喙", "一对下弯上犬齿"],
    "原始直翅目": ["强健跳跃后足", "咀嚼式口器"],
    "二叠纪荒原甲虫": ["厚实革质鞘翅", "节水封闭气门"],
    "舌羊齿": ["舌状网脉叶片", "耐旱木质枝干"],
    "沃尔茨杉": ["蜡质鳞片针叶", "抗旱球果结构"],
    "低矮耐旱灌丛": ["深扎耐旱根系", "贴地低耗株型"],
    "杨氏蜥": ["上下双颞颥孔", "轻盈敏捷骨骼"],
    "盾甲龙": ["全身皮内骨甲", "宽阔骨质颊突"],
    "中龙": ["细长滤食长吻", "划水桨状四肢"],
    "空尾蜥": ["体侧骨棒翼膜", "林冠攀爬利爪"],
    "古鳄": ["槽生锋利尖齿", "轻量化直立潜能"]
  };

  function permOrderBadge(p) {
    if (p.isSelf) return "第 2 顺位 你（玩家）";
    if (global.GameIds ? global.GameIds.isParasite(p) : p.roleId === "parasite") return "第 1 顺位 寄生虫";
    if (global.GameIds ? global.GameIds.isCarnivore(p) : p.roleId === "carnivore") return "第 2 顺位 食肉动物";
    if (global.GameIds ? global.GameIds.isHerbivore(p) : p.roleId === "herbivore") return "第 3 顺位 食草动物";
    return "第 4 顺位 植物";
  }

  function permHydrateRosterFields(game, level) {
    if (!game || !Array.isArray(game.players) || !level || !Array.isArray(level.roster)) return;
    level.roster.forEach((spec, idx) => {
      const p = game.players[idx];
      if (!p) return;
      if (spec.roleId) p.roleId = spec.roleId;
      if (spec.size) p.size = spec.size;
      if (spec.tall !== undefined) p.tall = spec.tall;
      if (spec.maxPlantHp) p.maxPlantHp = spec.maxPlantHp;
      if (spec.finalHostId !== undefined && p.finalHostId == null) p.finalHostId = spec.finalHostId;
    });
  }

  const PERM_TRAIT_ICONS = {
    synapsid: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M5 15c1-4 4-8 10-9.5 4.5-1 10-1 14 1.5 2 1.3 2.8 4 2.5 7-.3 2.2-2.2 3-5.5 3H9.5c-2.8 0-4.8-.6-4.5-2z" fill="#e7d7b8" stroke="#92400e" stroke-width="1.2"/><circle cx="14.2" cy="10.2" r="2.6" fill="#1c1917"/><ellipse cx="24.2" cy="12.6" rx="3.4" ry="2.2" fill="#1c1917" stroke="#f59e0b" stroke-width="1"/></svg>`,
    sauropsid: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M5 15c1-4 4-8 10-9.5 4.5-1 10-1 14 1.5 2 1.3 2.8 4 2.5 7-.3 2.2-2.2 3-5.5 3H9.5c-2.8 0-4.8-.6-4.5-2z" fill="#e7d7b8" stroke="#92400e" stroke-width="1.2"/><circle cx="14.2" cy="10.4" r="2.5" fill="#1c1917"/><ellipse cx="23.8" cy="7.8" rx="2.9" ry="1.35" fill="#1c1917"/><ellipse cx="24.4" cy="13.3" rx="3.1" ry="1.65" fill="#1c1917"/></svg>`,
    volcano: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M4 19l9-12h10l9 12z" fill="#57534e" stroke="#f97316" stroke-width="1.2"/><path d="M14 7c1-3 3-4 4-4s3 1 4 4" fill="none" stroke="#fb923c" stroke-width="1.6" stroke-linecap="round"/></svg>`
  };

  function isPlant(p) {
    return global.GameIds ? global.GameIds.isPlant(p) : p?.roleId === "plant";
  }
  function isHerbivore(p) {
    return global.GameIds ? global.GameIds.isHerbivore(p) : p?.roleId === "herbivore";
  }

  function shuffleArray(arr) {
    const out = [...arr];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  function clampVal(v, lo, hi) {
    return Math.max(lo, Math.min(hi, Math.round(v * 10) / 10));
  }

  function getLevelByChapterId(chapterId) {
    return chapterId === "permian_sauropsid" ? sauLevel : synLevel;
  }

  function ensurePermBgm() {
    if (global.Sound && typeof global.Sound.setBgmTrack === "function" && global.Sound.currentTrackKey !== "permian") {
      global.Sound.setBgmTrack("permian", { fromGesture: true });
    }
  }

  function warmPermAssets(level, portraits) {
    if (typeof warmArt !== "function") return;
    if (level && level.art) {
      Object.values(level.art).forEach(url => {
        if (typeof url === "string" && url) warmArt(url);
      });
    }
    if (portraits) {
      Object.values(portraits).forEach(url => {
        if (typeof url === "string" && url) warmArt(url);
      });
    }
    if (global.Sound && typeof global.Sound.preloadBgm === "function") {
      global.Sound.preloadBgm("permian");
    }
  }

  function isBranchUnlocked(ledger, branchKey) {
    const carbCh = getChapterLedger(ledger, "carboniferous");
    if (!carbCh) return false;
    const choices = Array.isArray(carbCh.choices) ? carbCh.choices : [];
    if (carbCh.branch === branchKey) return true;
    if (choices.includes(`branch:${branchKey}`)) return true;
    return false;
  }

  function injectPermStyleOnce() {
    if (typeof document === "undefined" || !document.head || document.getElementById("sc-perm-style")) return;
    const style = document.createElement("style");
    style.id = "sc-perm-style";
    style.textContent = `
      .sc-perm-branch-row {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
        list-style: none;
        padding: 0;
        margin: 0;
      }
      @media (max-width: 520px) {
        .sc-perm-branch-row { grid-template-columns: 1fr; }
      }
      .sc-perm-branch-row > .sc-perm-branch-cell {
        min-width: 0;
      }
      .sc-perm-branch-row .sc-lobby-chapter {
        height: 100%;
        padding: 10px 12px;
      }
      .sc-lobby-chapter--branch-locked {
        opacity: 0.62;
        filter: grayscale(0.35);
        border-style: dashed !important;
      }
      .sc-collection-lost-traits {
        margin-top: 10px;
        padding-top: 10px;
        border-top: 1px dashed rgba(255, 255, 255, 0.12);
      }
      .sc-lost-trait-pill {
        opacity: 0.78;
        border-color: rgba(244, 63, 94, 0.35) !important;
        background: rgba(136, 19, 55, 0.25) !important;
        color: #fecdd3 !important;
      }
      .sc-perm-oil-volcano .sc-oil-fx-glint {
        background: linear-gradient(120deg, transparent 15%, rgba(239, 68, 68, 0.36) 50%, transparent 85%);
      }
      .sc-perm-oil-dawn .sc-oil-fx-glint {
        background: linear-gradient(120deg, transparent 15%, rgba(251, 191, 36, 0.38) 50%, transparent 85%);
      }
      .sc-perm-oil-morph .sc-oil-fx-glint {
        background: linear-gradient(120deg, transparent 15%, rgba(217, 119, 6, 0.32) 50%, transparent 85%);
      }
      .sc-perm-body-crisis {
        filter: sepia(0.14) contrast(1.03);
      }
    `;
    document.head.appendChild(style);
  }

  function clearPermFxOverlays() {
    if (typeof document === "undefined" || !document.querySelectorAll) return;
    document.querySelectorAll(".sc-perm-oil-fx, .sc-perm-ash-layer").forEach(el => el.remove());
  }

  function setPermBodyTone(toneClass) {
    if (typeof document === "undefined" || !document.body) return;
    ["sc-perm-body-arid", "sc-perm-body-crisis"].forEach(c => document.body.classList.remove(c));
    if (toneClass) document.body.classList.add(toneClass);
  }

  function recordPermNote(engine, chapterId, noteId) {
    const ch = getChapterLedger(engine.ledger, chapterId);
    if (!ch.notes.includes(noteId)) {
      ch.notes.push(noteId);
      saveLedger(engine.ledger);
    }
  }

  function recordPermChoice(engine, chapterId, choiceId) {
    const ch = getChapterLedger(engine.ledger, chapterId);
    if (!ch.choices.includes(choiceId)) {
      ch.choices.push(choiceId);
      saveLedger(engine.ledger);
    }
  }

  function savePermCheckpoint(engine, key, roundNum, label) {
    if (!engine.checkpoints) engine.checkpoints = {};
    engine.checkpoints[key] = {
      key,
      roundNum,
      label,
      game: JSON.parse(JSON.stringify(engine.game)),
      runState: copyRunState(engine.runState)
    };
  }

  function pruneLaterCheckpoints(engine, key) {
    if (!engine.checkpoints) return;
    const idx = CP_ORDER.indexOf(key);
    if (idx < 0) return;
    for (let i = idx + 1; i < CP_ORDER.length; i++) {
      delete engine.checkpoints[CP_ORDER[i]];
    }
  }

  function cloneSlotSpec(slotPlayer, spec) {
    slotPlayer.name = spec.name;
    slotPlayer.species = spec.species;
    slotPlayer.emoji = spec.emoji || slotPlayer.emoji;
    slotPlayer.role = spec.role || slotPlayer.role;
    slotPlayer.roleId = spec.roleId || slotPlayer.roleId;
    slotPlayer.taxonomicGroup = spec.taxonomicGroup || slotPlayer.taxonomicGroup;
    slotPlayer.hp = spec.hp;
    if (spec.maxPlantHp) slotPlayer.maxPlantHp = spec.maxPlantHp;
    if (spec.size) slotPlayer.size = spec.size;
    if (spec.tall !== undefined) slotPlayer.tall = spec.tall;
    slotPlayer.alive = true;
    slotPlayer.deathRound = null;
    slotPlayer.exitLabel = null;
    slotPlayer.talent = spec.talent || "";
    slotPlayer.attributes = spec.attributes ? [...spec.attributes] : [];
    slotPlayer.fedThisRound = false;
    slotPlayer.roundsSinceFed = 0;
  }

  // --------------------------------------------------------------------------
  // 零侵入增强 1：大厅二叠纪双分支锁定检查 + 双列并排显示
  // --------------------------------------------------------------------------
  if (!StoryCampaign._permLobbyPatched && typeof StoryCampaign._refreshLobbyChapters === "function") {
    const origRefresh = StoryCampaign._refreshLobbyChapters;
    StoryCampaign._permLobbyPatched = true;
    StoryCampaign._refreshLobbyChapters = function () {
      origRefresh.call(this);
      if (typeof document === "undefined") return;
      injectPermStyleOnce();
      const list = document.getElementById("sc-lobby-chapters");
      if (!list) return;

      const synBtn = document.getElementById("btn-start-permian_synapsid-story");
      const sauBtn = document.getElementById("btn-start-permian_sauropsid-story");
      if (!synBtn || !sauBtn) return;

      const synLi = synBtn.closest("li");
      const sauLi = sauBtn.closest("li");
      if (!synLi || !sauLi) return;

      const synUnlocked = isBranchUnlocked(this.ledger, "synapsid");
      const sauUnlocked = isBranchUnlocked(this.ledger, "sauropsid");

      const applyLock = (btn, unlocked, branchName) => {
        if (unlocked) {
          btn.classList.remove("sc-lobby-chapter--branch-locked");
          return;
        }
        btn.classList.add("sc-lobby-chapter--branch-locked");
        const statusEl = btn.querySelector(".sc-lobby-chapter-status");
        if (statusEl) statusEl.textContent = "🔒 待解锁";
        const clone = btn.cloneNode(true);
        btn.parentNode.replaceChild(clone, btn);
        clone.addEventListener("click", () => {
          safeSound("click");
          this._ensureDomScaffold();
          this._showCinemaHtml(`
            <div class="sc-cinema-stage">
              ${buildSceneHtml("perm_pangaea")}
              <div class="sc-cinema-body">
                <div class="text-[11px] tracking-[0.14em] text-amber-300">分支剧情尚未解锁</div>
                <h2 class="text-lg sm:text-xl text-[#fff5dd] font-serif-title mt-1">需先在石炭纪选择${escapeHtml(branchName)}</h2>
                <p class="mt-2.5 text-xs sm:text-sm text-[#e6f0ed] leading-relaxed">通关第五关石炭纪并在终局永久分叉存档点选择${escapeHtml(branchName)}后，本分支将自动解锁。你可以随时通过石炭纪分叉点体验两条平行演化路线。</p>
              </div>
              <div class="sc-cinema-footer flex items-center justify-end">
                <button type="button" id="sc-perm-lock-ok" class="sc-lobby-btn-primary px-5 py-2 rounded-xl text-sm">知道了</button>
              </div>
            </div>
          `);
          const ok = document.getElementById("sc-perm-lock-ok");
          if (ok) ok.onclick = () => { safeSound("click"); this._hideCinema(); };
        });
      };

      applyLock(synBtn, synUnlocked, "合弓纲路线");
      applyLock(sauBtn, sauUnlocked, "蜥形纲路线");

      const rowLi = document.createElement("li");
      rowLi.className = "sc-perm-branch-row";
      const cellA = document.createElement("div");
      cellA.className = "sc-perm-branch-cell";
      const cellB = document.createElement("div");
      cellB.className = "sc-perm-branch-cell";
      cellA.appendChild(synLi.firstElementChild);
      cellB.appendChild(sauLi.firstElementChild);
      rowLi.appendChild(cellA);
      rowLi.appendChild(cellB);
      synLi.parentNode.insertBefore(rowLi, synLi);
      synLi.remove();
      sauLi.remove();
    };
  }

  // --------------------------------------------------------------------------
  // 零侵入增强 2：演化作弊手册追加二叠纪双分支攻略与模拟胜率
  // --------------------------------------------------------------------------
  if (!StoryCampaign._permCheatPatched && typeof StoryCampaign._getCheatGuideChapters === "function") {
    const origCheat = StoryCampaign._getCheatGuideChapters;
    StoryCampaign._permCheatPatched = true;
    StoryCampaign._getCheatGuideChapters = function () {
      const baseList = origCheat.call(this) || [];
      if (baseList.some(c => c.id === "permian_synapsid")) return baseList;
      return [
        ...baseList,
        {
          id: "permian_synapsid",
          era: "二叠纪 合弓纲线",
          title: "第六关 合弓纲线：王座与地穴",
          choices: [
            { q: "三次演化权衡（第 10、15、20 回合）", a: "在三次强制放弃中，依次放弃【巨型血管背帆】、【巨型剑齿与巨躯】与【重型骨盾与巨胃】（顺序不限），最终只保留【精细异型齿】、【骨质次生腭】与【触须微毛与穴居本能】，演化定型为小型犬齿兽原犬鳄龙。" }
          ],
          strategy: "前期（第 1 至 14 回合）：稳健捕食食草动物、维持血量不低于四点并适度压制对手，顺畅解锁全部三档统治力赠技。\n中期（第 10 至 20 回合）：克制对高攻重甲面板的留恋，果断舍弃三项强力特化特征，守住三项底层生存特征。\n后期（第 21 至 28 回合）：定型为原犬鳄龙后，务必保护场上最后一只小型荒原甲虫不绝种（血线偏低时可交替繁殖或空过一回合让其回血），在灾变期完成至少一次繁殖，血量降至两点及以下时及时发动【羊膜卵】孵化。",
          simRate: "真实引擎千次模拟数据：稳健发育精准舍弃三项强力特征并保护最后食草，通关胜率 100.0%（积极争霸打法 99.5%）；若保留任意强力特化特征演化为狼蜥兽、异齿龙或安蒂欧兽，大灭绝终局胜率均为 0.0%。"
        },
        {
          id: "permian_sauropsid",
          era: "二叠纪 蜥形纲线",
          title: "第六关 蜥形纲线：阴影中的潜龙",
          choices: [
            { q: "三次演化权衡（第 10、15、20 回合）", a: "在三次强制放弃中，依次放弃【重型皮内骨甲】、【水生桨肢与流线长吻】与【肋骨滑翔翼膜】（顺序不限），最终只保留【半固态尿酸排泄】、【轻量化颅骨与直立步态雏形】与【气囊与单向气流雏形】，演化定型为早期主龙形类古鳄。" }
          ],
          strategy: "前期（第 1 至 14 回合）：稳健捕食与维持血线，解锁三档生态优势赠技，切忌与满血合弓纲对手硬拼致残。\n中期（第 10 至 20 回合）：依次舍弃绑定于重甲、水域与林冠的三项外挂特征，留住应对低氧与极旱焦土的三项底层特征。\n后期（第 21 至 28 回合）：定型为古鳄后免疫极旱与低氧损耗，只需控制节奏保住场上最后一只小型荒原甲虫不断链，并在灾变期完成至少一次繁殖即可通关。",
          simRate: "真实引擎千次模拟数据：积极发育与稳健发育精准舍弃三项外挂特征，通关胜率均为 100.0%；若保留任意外挂特征演化为盾甲龙、中龙或空尾蜥，大灭绝终局胜率均为 0.0%。"
        }
      ];
    };
  }

  // --------------------------------------------------------------------------
  // 零侵入增强 3：演化日志“继承的进化特征”下方追加“失去的进化特征”
  // --------------------------------------------------------------------------
  if (!StoryCampaign._permLedgerPatched && typeof StoryCampaign._renderLedger === "function") {
    const origRenderLedger = StoryCampaign._renderLedger;
    StoryCampaign._permLedgerPatched = true;
    StoryCampaign._renderLedger = function (chapterId, status, toolsOpen) {
      origRenderLedger.call(this, chapterId, status, toolsOpen);
      if (typeof document === "undefined") return;
      injectPermStyleOnce();
      const recordEl = document.getElementById("sc-collection-record");
      if (!recordEl) return;
      const traitsBox = recordEl.querySelector(".sc-collection-traits");
      if (!traitsBox || recordEl.querySelector(".sc-collection-lost-traits")) return;

      const ch = Shared.getChapter(chapterId) || Shared.getChapter("cambrian");
      const cid = ch ? ch.id : chapterId;
      const archive = ch && typeof ch.readArchive === "function" ? ch.readArchive(this.ledger) : {};
      const cleared = Boolean(archive.cleared);
      const attempts = Number(archive.attempts || 0);
      const lostList = CHAPTER_LOST_TRAITS[cid] || [];

      const lostDiv = document.createElement("div");
      lostDiv.className = "sc-collection-traits sc-collection-lost-traits";
      let pillsHtml = "";
      if (!lostList.length) {
        pillsHtml = `<span class="text-xs text-slate-400">本关无失去的进化特征</span>`;
      } else if (cleared) {
        pillsHtml = lostList.map(name =>
          `<span class="sc-card-trait-pill sc-lost-trait-pill">${escapeHtml(name)}</span>`
        ).join(" ");
      } else if (attempts > 0) {
        pillsHtml = `<span class="sc-card-trait-pill sc-trait-locked" aria-label="未解锁">🔒</span>`;
      } else {
        pillsHtml = `<span class="text-xs text-slate-400">通关后记录</span>`;
      }
      lostDiv.innerHTML = `<h4>失去的进化特征</h4>${pillsHtml}`;
      traitsBox.insertAdjacentElement("afterend", lostDiv);
    };
  }

  // --------------------------------------------------------------------------
  // 挂载二叠纪双分支共用状态机方法到 StoryCampaign
  // --------------------------------------------------------------------------
  Object.assign(StoryCampaign, {
    _permGetChapterId() {
      return (this.activeChapter && this.activeChapter.id) || this.chapterId || "permian_synapsid";
    },

    _permMaxHp() {
      const rs = this.runState || {};
      if (this._permGetChapterId() === "permian_synapsid" && rs.permTraits?.has("S2") && !rs.permIsFireKeeper) {
        return 7;
      }
      return 6;
    },

    _permApplyHp(p, delta) {
      if (!p || !p.alive) return;
      if (isPlant(p)) {
        const cap = p.maxPlantHp || 8;
        p.hp = clampVal(p.hp + delta, 0, cap);
        return;
      }
      const cap = p.isSelf ? this._permMaxHp() : 6;
      p.hp = clampVal(p.hp + delta, 0, cap);
    },

    _permRemoveTarget(target, exitLabel = "已淘汰") {
      if (!target || !target.alive) return;
      target.alive = false;
      target.hp = 0;
      target.deathRound = this.game.roundNum;
      target.exitLabel = exitLabel;
    },

    async _permPlayFx(styleClass, imgUrl, kicker, title, sub, durationMs = 2300) {
      if (typeof document === "undefined" || !document.body || !document.createElement) return;
      injectPermStyleOnce();
      clearPermFxOverlays();
      safeSound(styleClass.includes("volcano") ? "event" : "heal");
      if (styleClass.includes("volcano")) this._shakeBoard();
      const fx = document.createElement("div");
      fx.className = `sc-oil-fx-layer sc-perm-oil-fx ${styleClass}`;
      fx.setAttribute("aria-hidden", "true");
      fx.innerHTML = `
        <div class="sc-oil-fx-backdrop"></div>
        <div class="sc-oil-fx-frame">
          <img class="sc-oil-fx-img sc-oil-fx-zoom-impact" src="${imgUrl}" alt="" decoding="async">
          <div class="sc-oil-fx-glint"></div>
          <div class="sc-oil-fx-vignette"></div>
        </div>
        <div class="sc-oil-fx-plaque">
          <div class="sc-oil-fx-kicker">${escapeHtml(kicker)}</div>
          <div class="sc-oil-fx-title">${escapeHtml(title)}</div>
          <div class="sc-oil-fx-sub">${escapeHtml(sub)}</div>
        </div>
      `;
      (document.getElementById("landscape-shell") || document.body).appendChild(fx);
      await this._sleep(durationMs);
      fx.remove();
    },

    _permShowScienceModal(cfg) {
      return new Promise(resolve => {
        if (typeof document === "undefined" || !document.getElementById) {
          resolve();
          return;
        }
        safeSound("event");
        this._showCinemaHtml(`
          <div class="sc-cinema-stage">
            ${buildSceneHtml(cfg.scene || "perm_pangaea")}
            <div class="sc-cinema-body">
              <div class="text-[11px] tracking-[0.14em] text-amber-300">${escapeHtml(cfg.kicker || "")}</div>
              <h2 class="text-lg sm:text-xl text-[#fff5dd] font-serif-title mt-1">${escapeHtml(cfg.title || "")}</h2>
              <p class="mt-2 text-xs sm:text-sm text-[#e6f0ed] leading-relaxed whitespace-pre-line">${escapeHtml(cfg.body || "")}</p>
              ${cfg.scienceBody ? `
                <div class="mt-3 p-2.5 rounded-xl bg-emerald-950/50 border border-emerald-400/35">
                  <div class="text-xs text-emerald-300">🔬 ${escapeHtml(cfg.scienceTitle || "生物学背景")}</div>
                  <p class="text-xs text-[#d6ebe2] mt-1 leading-relaxed whitespace-pre-line">${escapeHtml(cfg.scienceBody)}</p>
                </div>
              ` : ""}
            </div>
            <div class="sc-cinema-footer flex items-center justify-end">
              <button type="button" id="sc-perm-sci-ok" class="sc-lobby-btn-primary px-5 py-2 rounded-xl text-sm">${escapeHtml(cfg.btnText || "继续")}</button>
            </div>
          </div>
        `);
        const btn = document.getElementById("sc-perm-sci-ok");
        if (btn) {
          btn.onclick = () => {
            safeSound("click");
            this._hideCinema();
            resolve();
          };
        } else {
          resolve();
        }
      });
    },

    _permShowDiscardModal(cfg, traitKeys, level) {
      return new Promise(resolve => {
        const shuffled = shuffleArray(traitKeys);
        safeSound("event");
        this._showCinemaHtml(`
          <div class="sc-cinema-stage">
            ${buildSceneHtml("perm_pangaea")}
            <div class="sc-cinema-body">
              <div class="text-[11px] tracking-[0.14em] text-amber-300">${escapeHtml(cfg.kicker || "")}</div>
              <h2 class="text-lg sm:text-xl text-[#fff5dd] font-serif-title mt-1">${escapeHtml(cfg.title || "")}</h2>
              <p class="mt-2 text-xs sm:text-sm text-[#e6f0ed] leading-relaxed whitespace-pre-line">${escapeHtml(cfg.body || "")}</p>
              <div class="mt-3 grid grid-cols-1 gap-2">
                ${shuffled.map(k => {
                  const opt = level.discardOptionCopy[k];
                  return `
                    <button type="button" class="sc-milestone-option text-left" data-perm-discard="${escapeHtml(k)}">
                      <div class="text-xs sm:text-sm text-amber-200 whitespace-nowrap overflow-hidden text-ellipsis">${escapeHtml(opt.label)}</div>
                      <div class="text-[11px] text-slate-300 mt-0.5 leading-snug">${escapeHtml(opt.sub)}</div>
                    </button>
                  `;
                }).join("")}
              </div>
            </div>
          </div>
        `);
        document.querySelectorAll("[data-perm-discard]").forEach(btn => {
          btn.onclick = () => {
            safeSound("click");
            this._hideCinema();
            resolve(btn.dataset.permDiscard);
          };
        });
      });
    },

    _permSyncPlayerTraits(level) {
      const me = this.game.players[level.playerPid];
      const rs = this.runState;
      const baseTraits = level.roster[level.playerPid].traits || [];
      const gifted = [];
      for (const key of ["S1", "B1", "S2", "B2", "S3", "B3"]) {
        if (rs.permTraits.has(key)) {
          const def = level.giftTraits[key];
          gifted.push({ id: def.id, name: def.name, desc: def.desc });
        }
      }
      me.traits = [...baseTraits, ...gifted];
    },

    async _permMaybeHatch(level) {
      const me = this.game.players[level.playerPid];
      const rs = this.runState;
      if (!me || !me.alive || rs.permHatchUsed || me.hp <= 0 || me.hp > 2) return;
      const choice = await this._waitPrompt({
        pid: me.pid,
        kind: "modal",
        title: "触发【羊膜卵】濒死孵化",
        desc: "你的血量已降至两点及以下，是否立刻发动【羊膜卵】孵化回复三点血量（全场限一次）？",
        options: [
          { value: "hatch_yes", label: "发动孵化（血量加三）", primary: true },
          { value: "hatch_no", label: "暂不发动" }
        ]
      });
      this.game.myPrompt = null;
      if (!this.active) return;
      const pick = choice && typeof choice === "object" ? (choice.value || choice.actionType || choice.type) : choice;
      if (pick === "hatch_yes") {
        rs.permHatchUsed = true;
        recordPermNote(this, this._permGetChapterId(), "used_hatch");
        this._permApplyHp(me, 3);
        safeSound("heal");
        this._addLog(`🥚 你发动了【羊膜卵】孵化，血量回复至 ${fmtHp(me.hp)}！`, "heal");
        this._pushState(true);
      }
    },

    async _permHurtPlayer(level, dmg, logText) {
      const me = this.game.players[level.playerPid];
      if (!me || !me.alive || dmg <= 0) return;
      this._permApplyHp(me, -dmg);
      if (logText) this._addLog(logText, "danger");
      this._pushState(false);
      if (me.hp <= 0) {
        me.alive = false;
        me.deathRound = this.game.roundNum;
        me.exitLabel = "已崩溃";
        return;
      }
      await this._permMaybeHatch(level);
    },

    _permTriggerFailure(level, failureType) {
      if (!this.active) return;
      const rs = this.runState;
      const chId = this._permGetChapterId();

      if (failureType === "ecologicalCollapse") {
        recordPermNote(this, chId, "eco_collapse");
        this._showFailureScreen(level.deathReasons.ecologicalCollapse, { permDiscardLevel: rs.permDiscardsDone });
        return;
      }
      if (failureType === "missedFireGoal") {
        this._showFailureScreen(level.deathReasons.missedFireGoal, { permDiscardLevel: rs.permDiscardsDone });
        return;
      }
      if (failureType === "earlyCombatDeath" && this.game.roundNum < 18) {
        this._showFailureScreen(level.deathReasons.earlyCombatDeath, { permDiscardLevel: rs.permDiscardsDone });
        return;
      }

      const ext = level.sharedExtinction;
      const formId = rs.permFormId || (chId === "permian_synapsid" ? "archaeothyris" : "youngina");
      const epitaph = ext.epitaphs[formId] || ext.epitaphs[chId === "permian_synapsid" ? "incomplete_therapsid" : "incomplete_diapsid"];
      if (formId === "inostrancevia") recordPermNote(this, chId, "form_inostrancevia");
      else if (formId === "dimetrodon") recordPermNote(this, chId, "form_dimetrodon");
      else if (formId === "anteosaurus") recordPermNote(this, chId, "form_anteosaurus");
      else if (formId === "scutosaurus") recordPermNote(this, chId, "form_scutosaurus");
      else if (formId === "mesosaurus") recordPermNote(this, chId, "form_mesosaurus");
      else if (formId === "coelurosauravus") recordPermNote(this, chId, "form_coelurosauravus");
      else recordPermNote(this, chId, "form_incomplete");

      this._showFailureScreen({
        kicker: ext.kicker,
        title: ext.title,
        body: `${ext.bodyPrefix}\n\n${epitaph}\n\n${ext.directionHint}`,
        scienceTitle: ext.scienceTitle,
        scienceBody: ext.scienceBody
      }, { permDiscardLevel: rs.permDiscardsDone });
    },

    async _permCheckMilestones(level, roundNum) {
      const rs = this.runState;
      const chId = this._permGetChapterId();
      const isSyn = chId === "permian_synapsid";
      const me = this.game.players[level.playerPid];
      if (!me || !me.alive || roundNum > 14) return;

      if (me.hp >= 4) rs.permHpGe4Streak += 1;
      else rs.permHpGe4Streak = 0;

      if (!rs.permM1 && (rs.permHpGe4Streak >= 2 || me.hp >= 5 || rs.permTotalFeeds >= 1)) {
        rs.permM1 = true;
        rs.permTraits.add("S1");
        rs.permTraits.add("B1");
        recordPermNote(this, chId, isSyn ? "syn_m1" : "sau_m1");
        this._permSyncPlayerTraits(level);
        this._addLog(`✨ 生态优势初显！获得【${level.giftTraits.S1.name}】与【${level.giftTraits.B1.name}】。`, "heal");
        this._pushState(true);
        await this._permShowScienceModal({ ...level.milestones.m1, scene: "perm_pangaea" });
        if (!this.active) return;
      }
      if (!rs.permM2 && rs.permM1 && (rs.permTotalFeeds >= 2 || rs.permKills >= 1)) {
        rs.permM2 = true;
        rs.permTraits.add("S2");
        rs.permTraits.add("B2");
        recordPermNote(this, chId, isSyn ? "syn_m2" : "sau_m2");
        this._permSyncPlayerTraits(level);
        this._addLog(`✨ 捕猎优势确立！获得【${level.giftTraits.S2.name}】与【${level.giftTraits.B2.name}】。`, "heal");
        this._pushState(true);
        await this._permShowScienceModal({ ...level.milestones.m2, scene: "perm_pangaea" });
        if (!this.active) return;
      }
      if (!rs.permM3 && rs.permM2 && (rs.permKills >= 1 || rs.permTotalFeeds >= 3 || (me.hp >= 5 && rs.permHpGe4Streak >= 2))) {
        rs.permM3 = true;
        rs.permTraits.add("S3");
        rs.permTraits.add("B3");
        recordPermNote(this, chId, isSyn ? "syn_m3" : "sau_m3");
        this._permSyncPlayerTraits(level);
        this._addLog(`✨ 主导优势确立！获得【${level.giftTraits.S3.name}】与【${level.giftTraits.B3.name}】。`, "heal");
        this._pushState(true);
        await this._permShowScienceModal({ ...level.milestones.m3, scene: "perm_pangaea" });
        if (!this.active) return;
      }
    },

    async _permApplyFormMorph(level, isFinalStage) {
      const rs = this.runState;
      const chId = this._permGetChapterId();
      const me = this.game.players[level.playerPid];
      const isSyn = chId === "permian_synapsid";
      const hasS1 = rs.permTraits.has("S1");
      const hasS2 = rs.permTraits.has("S2");
      const hasS3 = rs.permTraits.has("S3");
      const hasAllB = rs.permTraits.has("B1") && rs.permTraits.has("B2") && rs.permTraits.has("B3");

      let nextForm = rs.permFormId;
      let nextName = me.name;

      if (isFinalStage && !hasS1 && !hasS2 && !hasS3 && hasAllB) {
        rs.permIsFireKeeper = true;
        nextForm = isSyn ? "procynosuchus" : "archosaurus";
        nextName = isSyn ? "原犬鳄龙" : "古鳄";
        me.hp = clampVal(me.hp, 0, 6);
      } else if (hasS2) {
        nextForm = isSyn ? "inostrancevia" : "mesosaurus";
        nextName = isSyn ? "狼蜥兽" : "中龙";
      } else if (hasS1) {
        nextForm = isSyn ? "dimetrodon" : "scutosaurus";
        nextName = isSyn ? "异齿龙" : "盾甲龙";
      } else if (hasS3) {
        nextForm = isSyn ? "anteosaurus" : "coelurosauravus";
        nextName = isSyn ? "安蒂欧兽" : "空尾蜥";
      } else if (isFinalStage && !hasAllB) {
        nextForm = isSyn ? "incomplete_therapsid" : "incomplete_diapsid";
      }

      if (nextForm !== rs.permFormId) {
        rs.permFormId = nextForm;
        me.name = nextName;
        me.species = nextName;
        this._pushState(true);

        const trans = level.formTransitions[nextForm];
        if (trans) {
          const portraits = isSyn ? global.PERMIAN_SYNAPSID_PORTRAITS : global.PERMIAN_SAUROPSID_PORTRAITS;
          const imgUrl = (portraits && portraits[nextName]) || level.art.pangaea;
          await this._permPlayFx("sc-perm-oil-morph", imgUrl, trans.kicker, trans.title, "新的演化形态已经定型", 2000);
          if (!this.active) return;
          await this._permShowScienceModal({ ...trans, scene: "perm_pangaea" });
          if (!this.active) return;
        }
      }
    },

    async _permRunDiscard(level, discardIdx, roundNum) {
      const rs = this.runState;
      const chId = this._permGetChapterId();
      const cpKey = `cp_discard${discardIdx}`;
      savePermCheckpoint(this, cpKey, roundNum, CP_LABELS[cpKey]);

      if (rs.permTraits.size > 3) {
        const cfg = level.discardModals[`d${discardIdx}`];
        const picked = await this._permShowDiscardModal(cfg, [...rs.permTraits], level);
        if (!this.active) return;
        rs.permTraits.delete(picked);
        rs.permDiscardsDone = Math.max(rs.permDiscardsDone, discardIdx);
        recordPermChoice(this, chId, `d${discardIdx}_${picked}`);
        this._permSyncPlayerTraits(level);
        const me = this.game.players[level.playerPid];
        me.hp = clampVal(me.hp, 0, this._permMaxHp());
        this._addLog(`🧬 你在演化权衡中放弃了【${level.giftTraits[picked].name}】。`, "info");
        this._pushState(true);
      }

      if (discardIdx === 2) await this._permApplyFormMorph(level, false);
      if (discardIdx === 3) await this._permApplyFormMorph(level, true);
    },

    async _permRunRound(roundNum) {
      if (!this.active) return;
      ensurePermBgm();
      const chId = this._permGetChapterId();
      const level = getLevelByChapterId(chId);
      const rs = this.runState;
      const isSyn = chId === "permian_synapsid";
      const me = this.game.players[level.playerPid];

      this.game.roundNum = roundNum;
      this.game.currentEraBuffs = [];
      permHydrateRosterFields(this.game, level);

      // 第 1 回合开场：仿照石炭纪逐一展示全部 9 个角色的简单介绍窗口（含两项专属进化特征）
      if (roundNum === 1 && !rs.permIntroCalloutsDone) {
        rs.permIntroCalloutsDone = true;
        this._pushState(true);
        await this._sleep(400);
        if (typeof this._showCardCalloutQueue === "function") {
          const introQueue = this.game.players.map(p => ({
            pid: p.pid,
            name: p.name,
            emoji: p.emoji,
            badge: permOrderBadge(p),
            traits: PERM_CALLOUT_TRAITS[p.species] || [],
            desc: p.talent
          }));
          await this._showCardCalloutQueue(introQueue);
          if (!this.active) return;
        }
      }

      if (rs.permPendingRepro && me.alive) {
        rs.permPendingRepro = false;
        this._permApplyHp(me, 2);
        this._addLog(`🐣 繁殖生效，你的血量回复至 ${fmtHp(me.hp)}！`, "heal");
        if (roundNum >= 21 && rs.permIsFireKeeper) {
          rs.permPostCrisisRepro += 1;
          this._addLog(`🔥 灾变期火种繁殖已完成（${rs.permPostCrisisRepro}/1）！`, "heal");
        }
      }

      if (roundNum <= 16) {
        for (const pid of [3, 4, 5]) {
          if (!this.game.players[pid].alive) {
            if (pid === 5) {
              cloneSlotSpec(this.game.players[pid], level.roster[5]);
              this.game.players[pid].hp = 4.5;
            } else {
              cloneSlotSpec(this.game.players[pid], level.stageRosters.largeHerbivoreRefill);
            }
            this._addLog(`🌿 繁盛的盘古荒原迎来了新的 ${this.game.players[pid].name} 填补空缺。`, "info");
          }
        }
      }

      const aliveHerbsStart = this.game.players.filter(p => isHerbivore(p) && p.alive);
      if (aliveHerbsStart.length === 0) {
        if (rs.permHerbExtinctRound === null) rs.permHerbExtinctRound = roundNum;
        if (roundNum - rs.permHerbExtinctRound >= 3) {
          this._permRemoveTarget(me, "已淘汰");
          this._pushState(true);
          this._permTriggerFailure(level, "ecologicalCollapse");
          return;
        }
      } else {
        rs.permHerbExtinctRound = null;
      }

      if (roundNum === 9) {
        cloneSlotSpec(this.game.players[1], level.stageRosters.midBoss);
        this.game.currentEvent = "中二叠世气候干热化";
        this.game.currentEventDesc = "内陆季风加剧，大型兽孔目霸主登场。";
        this._addLog(`⚠️ 中二叠世到来！新的竞争对手 ${this.game.players[1].name} 踏入荒原。`, "warn");
        this._pushState(true);
        if (typeof this._showCardCalloutQueue === "function") {
          const boss = this.game.players[1];
          await this._showCardCalloutQueue([{
            pid: boss.pid,
            name: boss.name,
            emoji: boss.emoji,
            badge: "新角色入场 第 2 顺位 食肉动物",
            traits: PERM_CALLOUT_TRAITS[boss.species] || [],
            desc: boss.talent
          }]);
          if (!this.active) return;
        }
      }

      if (roundNum === 21) {
        cloneSlotSpec(this.game.players[8], level.roster[8]);
        cloneSlotSpec(this.game.players[5], level.roster[5]);
        this.game.currentEvent = "西伯利亚火山大爆发";
        this.game.currentEventDesc = "火山灰遮蔽天空，酷热、酸雨与低氧全面降临。";
        setPermBodyTone("sc-perm-body-crisis");
        recordPermNote(this, chId, "siberian_witness");
        this._pushState(true);
        await this._permPlayFx("sc-perm-oil-volcano", level.art.siberianTraps, "两亿五千二百万年前", "西伯利亚火山大爆发", "熔岩撕裂大地，二叠纪末大灭绝全面降临", 2500);
        if (!this.active) return;
        await this._permShowScienceModal(level.siberianTrapsModal);
        if (!this.active) return;
      }

      if (roundNum === 10 && !rs.permD1Done) {
        rs.permD1Done = true;
        await this._permRunDiscard(level, 1, roundNum);
        if (!this.active) return;
      } else if (roundNum === 15 && !rs.permD2Done) {
        rs.permD2Done = true;
        await this._permRunDiscard(level, 2, roundNum);
        if (!this.active) return;
      } else if (roundNum === 20 && !rs.permD3Done) {
        rs.permD3Done = true;
        await this._permRunDiscard(level, 3, roundNum);
        if (!this.active) return;
      }

      if (roundNum >= 17 && roundNum <= 20) {
        this.game.currentEvent = "晚二叠世前奏 气候恶化";
        this.game.currentEventDesc = "高大乔木与大型物种开始承受干旱与缺氧损耗。";
        this.game.players.forEach(p => {
          if (!p.alive || p.isSelf) return;
          if (isPlant(p) && p.tall) this._permApplyHp(p, -1);
          else if (isHerbivore(p) && p.size === "large") this._permApplyHp(p, -0.5);
          else if (p.pid === 1) this._permApplyHp(p, -0.5);
          if (p.hp <= 0) this._permRemoveTarget(p, "已崩溃");
        });
        let earlyPen = 0;
        if (isSyn) {
          if (rs.permTraits.has("S1") && roundNum >= 18) earlyPen += 0.5;
          if (rs.permTraits.has("S3") && roundNum >= 18) earlyPen += 0.5;
        } else {
          if (!rs.permTraits.has("B1") && roundNum >= 18) earlyPen += 0.5;
          if (rs.permTraits.has("S1") && roundNum >= 18) earlyPen += 0.5;
        }
        if (earlyPen > 0) {
          await this._permHurtPlayer(level, earlyPen, `🔥 干热环境令你的身体构型开始承压（-${fmtHp(earlyPen)} 血）。`);
          if (!this.active) return;
          if (!me.alive) { this._permTriggerFailure(level, "sharedExtinction"); return; }
        }
      }

      if (roundNum >= 21) {
        this.game.players.forEach(p => {
          if (!p.alive || p.isSelf) return;
          if (isPlant(p) && p.tall) this._permApplyHp(p, -2.5);
          else if (isHerbivore(p) && p.size === "large") this._permApplyHp(p, -1.5);
          else if (p.pid === 1) this._permApplyHp(p, -1.5);
          if (p.hp <= 0) this._permRemoveTarget(p, isPlant(p) ? "已崩溃" : "已撤离");
        });

        let crisisDmg = 0;
        if (roundNum >= 23 && roundNum <= 26) crisisDmg += 0.5;
        if (isSyn) {
          if (!rs.permTraits.has("B2")) crisisDmg += 1.0;
          if (!rs.permTraits.has("B3")) crisisDmg += 1.0;
          if (rs.permTraits.has("S1")) crisisDmg += 1.5;
          if (rs.permTraits.has("S3")) crisisDmg += 1.5;
          if (rs.permTraits.has("S2") && roundNum >= 22) crisisDmg += 1.5;
        } else {
          if (!rs.permTraits.has("B1")) crisisDmg += 1.0;
          if (!rs.permTraits.has("B2")) crisisDmg += 0.5;
          if (!rs.permTraits.has("B3")) crisisDmg += 1.0;
          if (rs.permTraits.has("S1")) crisisDmg += 1.5;
          if (rs.permTraits.has("S2")) crisisDmg += 1.5;
          if (rs.permTraits.has("S3")) crisisDmg += 1.5;
        }
        if (crisisDmg > 0) {
          await this._permHurtPlayer(level, crisisDmg, `🌋 西伯利亚火山与末日低氧炙烤大地，你承受了 -${fmtHp(crisisDmg)} 血损耗。`);
          if (!this.active) return;
          if (!me.alive) { this._permTriggerFailure(level, "sharedExtinction"); return; }
        }
        if (roundNum === 27 && rs.permIsFireKeeper) {
          this._permApplyHp(me, 1.5);
          this._addLog(`🌤️ 烟尘初散，焦土迎来早三叠世第一缕生机（血量 +1.5 → ${fmtHp(me.hp)}）！`, "heal");
        }
      }

      this._pushState(true);

      // 1. 寄生虫行动（第 1 顺位）
      const para = this.game.players[0];
      if (para && para.alive) {
        this.game.activePid = para.pid;
        this._pushState(false);
        await this._sleep(260);
        if (!this.active) return;
      }
      if (para && para.alive && roundNum >= 23) {
        this._permApplyHp(para, -0.5);
        if (para.hp <= 0) this._permRemoveTarget(para, "已崩溃");
      }
      if (para && para.alive) {
        if (roundNum - (rs.permParaSwitchRound || 1) >= 3) {
          const cands = this.game.players.filter(p => p.alive && p.pid !== 0 && !(p.pid === me.pid && roundNum <= (me.migrateImmuneUntilRound || -1)));
          if (cands.length) {
            cands.sort((a, b) => b.hp - a.hp);
            para.finalHostId = cands[0].pid;
            rs.permParaSwitchRound = roundNum;
          }
        }
        let host = this.game.players[para.finalHostId];
        if (!host || !host.alive) {
          host = this.game.players.find(p => p.alive && p.pid !== 0 && !(p.pid === me.pid && roundNum <= (me.migrateImmuneUntilRound || -1)));
          if (host) para.finalHostId = host.pid;
          else this._permRemoveTarget(para, "已淘汰");
        }
        if (para.alive && host && host.alive) {
          if (host.pid === me.pid) {
            const immune = roundNum <= (me.migrateImmuneUntilRound || -1) || me.selfCleanImmuneRound === roundNum;
            if (!immune) {
              this._permApplyHp(para, 0.5);
              await this._permHurtPlayer(level, 0.5, `🕷️ ${para.name} 吸取了你 0.5 点血量（→ ${fmtHp(me.hp)}）。`);
              if (!this.active) return;
              if (!me.alive) { this._permTriggerFailure(level, roundNum >= 18 ? "sharedExtinction" : "earlyCombatDeath"); return; }
            }
          } else if (!(roundNum >= 21 && host.pid === 5 && host.hp <= 2)) {
            this._permApplyHp(host, -0.5);
            this._permApplyHp(para, 0.5);
            if (typeof this._emitPredation === "function") this._emitPredation(para.pid, host.pid, "寄生吸取", "attack");
            this._addLog(`🕷️ ${para.name} 吸取了 ${host.name} 0.5 点血量（${host.name} → ${fmtHp(host.hp)}，${para.name} → ${fmtHp(para.hp)}）。`, "info");
            if (host.hp <= 0) this._permRemoveTarget(host, "已淘汰");
          }
        }
        this._pushState(false);
        await this._sleep(AI_PARASITE_RESULT_MS || 320);
        if (!this.active) return;
      }

      // 2. AI 食肉动物行动（第 2 顺位）
      const aiCarn = this.game.players[1];
      if (aiCarn && aiCarn.alive) {
        this.game.activePid = aiCarn.pid;
        this._pushState(false);
        await this._sleep(240);
        if (!this.active) return;
        const herbs = this.game.players.filter(p => isHerbivore(p) && p.alive && (roundNum < 21 || p.size === "large"));
        if (roundNum >= 5 && roundNum <= 18 && Math.random() < 0.3) {
          const aiRoll = Math.floor(Math.random() * 6) + 1 + (roundNum >= 9 ? 1 : 0);
          const myRoll = Math.floor(Math.random() * 6) + 1 + (isSyn && rs.permTraits.has("S2") ? 2 : 0);
          let myDmg = 0;
          let aiDmg = 0;
          if (aiRoll === myRoll) { myDmg = 1; aiDmg = 1; }
          else if (aiRoll > myRoll) { myDmg = 1.5; aiDmg = 0.5; }
          else { myDmg = 0.5; aiDmg = 1.5; }

          if (!isSyn && rs.permTraits.has("S2") && roundNum <= 18) myDmg = 0;
          else if (!isSyn && rs.permTraits.has("S3") && roundNum <= 18 && Math.random() < 0.5) myDmg = 0;
          else if ((!isSyn && rs.permTraits.has("S1")) || (isSyn && rs.permTraits.has("S3"))) myDmg = Math.max(0, myDmg - 0.5);

          this._permApplyHp(aiCarn, -aiDmg);
          if (aiCarn.hp <= 0) {
            this._permRemoveTarget(aiCarn, "已淘汰");
            rs.permKills += 1;
          }
          await this._permHurtPlayer(level, myDmg, `⚔️ ${aiCarn.name} 向你发起种间竞争（你 ${myRoll} vs 对手 ${aiRoll}），你损失 ${fmtHp(myDmg)} 血。`);
          if (!this.active) return;
          if (!me.alive) { this._permTriggerFailure(level, roundNum >= 18 ? "sharedExtinction" : "earlyCombatDeath"); return; }
        }
        if (aiCarn.alive && herbs.length) {
          herbs.sort((a, b) => b.hp - a.hp);
          const target = herbs[0];
          const r = Math.random();
          if (r < 0.25) {
            aiCarn.roundsSinceFed += 1;
          } else {
            const dmg = r < 0.75 ? 1 : 2;
            this._permApplyHp(target, -dmg);
            this._permApplyHp(aiCarn, 1);
            aiCarn.roundsSinceFed = 0;
            if (typeof this._emitPredation === "function") this._emitPredation(aiCarn.pid, target.pid, "捕食", "attack");
            this._addLog(`${aiCarn.emoji} ${aiCarn.name} 捕食了 ${target.name}（-${fmtHp(dmg)} → ${fmtHp(target.hp)}）。`, "info");
            if (target.hp <= 0) this._permRemoveTarget(target, "已淘汰");
          }
        } else if (aiCarn.alive) {
          aiCarn.roundsSinceFed += 1;
        }
        if (aiCarn.alive && aiCarn.roundsSinceFed >= 2) {
          this._permApplyHp(aiCarn, -1);
          if (aiCarn.hp <= 0) this._permRemoveTarget(aiCarn, "已撤离");
        }
        await this._sleep(AI_CARNIVORE_MS || 280);
        if (!this.active) return;
      }

      // 3. 玩家回合（第 2 顺位）
      this.game.activePid = me.pid;
      if (rs.permReproCd > 0) rs.permReproCd -= 1;
      if (rs.permMigrateCd > 0) rs.permMigrateCd -= 1;

      let fedThisTurn = false;
      let skipMainActions = false;

      const canRepro = rs.permReproCd === 0 && !rs.permPendingRepro;
      const canMigrate = rs.permMigrateCd === 0;
      if (canRepro || canMigrate) {
        const startRes = await this._waitPrompt({
          pid: me.pid,
          kind: "opening",
          title: `第 ${roundNum} 回合 ${me.name}（开局抉择）`,
          options: [
            {
              value: "reproduce",
              label: canRepro ? "繁殖 (+2血/下回合 冷却2回合)" : "繁殖（冷却中）",
              color: canRepro ? "emerald" : "dark",
              disabled: !canRepro,
              tip: "放弃本回合主动操作，下回合开始时血量加二（每两回合可执行一次）。"
            },
            {
              value: "migrate",
              label: canMigrate ? "迁徙 (三回合免寄生 冷却2回合)" : "迁徙（冷却中）",
              color: canMigrate ? "default" : "dark",
              disabled: !canMigrate,
              tip: "放弃本回合主动操作，未来三回合免受寄生指定，已被寄生时额外回复三点血量。"
            },
            {
              value: "skip",
              label: "进入主动操作",
              color: "default",
              tip: "跳过繁殖与迁徙，进入本回合主动操作。"
            }
          ]
        });
        this.game.myPrompt = null;
        if (!this.active) return;
        const startPick = startRes && typeof startRes === "object" ? (startRes.value || startRes.actionType || startRes.type) : startRes;
        if (startPick === "reproduce" && canRepro) {
          rs.permPendingRepro = true;
          rs.permReproCd = 2;
          skipMainActions = true;
          this._addLog("🥚 你选择了繁殖，下回合开始时血量将加二。", "heal");
        } else if (startPick === "migrate" && canMigrate) {
          rs.permMigrateCd = 2;
          me.migrateImmuneUntilRound = roundNum + 3;
          if (para && para.alive && para.finalHostId === me.pid) {
            this._permApplyHp(me, 3);
            this._addLog(`🏃 你执行迁徙甩开寄生，血量回复至 ${fmtHp(me.hp)}。`, "heal");
          } else {
            this._addLog("🏃 你执行了迁徙，未来三回合免受寄生指定。", "info");
          }
          skipMainActions = true;
        }
      }

      if (!skipMainActions) {
        let actionsLeft = 3;
        let usedPred = false;
        let usedComp = false;
        let usedClean = false;

        while (actionsLeft > 0 && this.active && me.alive) {
          const herbPids = this.game.players.filter(p => isHerbivore(p) && p.alive).map(p => p.pid);
          const tallPlantPids = this.game.players.filter(p => isPlant(p) && p.alive && p.hp >= 2).map(p => p.pid);
          const rivalAlive = this.game.players[1] && this.game.players[1].alive;
          const canAmbush = !usedPred && herbPids.length > 0 && roundNum > (rs.permLastAmbushRound || -9) + 1 && !(rs.permAmbushArmed && rs.permAmbushArmed.activeRound === roundNum);
          const canPlantFeed = isSyn && rs.permTraits.has("S3") && roundNum <= 20 && !usedPred && tallPlantPids.length > 0;
          const canAquaFeed = !isSyn && rs.permTraits.has("S2") && roundNum <= 18 && !usedPred;

          const options = [
            {
              type: "animal_prey",
              label: "捕食",
              tip: "指定一名食草动物进行标准捕食结算（成功回血加一）。",
              color: "emerald",
              needsTarget: true,
              validTargets: usedPred ? [] : herbPids,
              enabled: !usedPred && herbPids.length > 0
            },
            ...(canAquaFeed ? [{
              type: "aquatic_forage",
              label: "浅海觅食",
              tip: "凭借【水生桨肢与流线长吻】潜入水域觅食，回复一点血量。",
              color: "emerald",
              needsTarget: false,
              enabled: true
            }] : []),
            ...(canPlantFeed ? [{
              type: "plant_browse",
              label: "啃食高大植物",
              tip: "凭借【重型骨盾与巨胃】直接啃食裸子植物，回复一点血量。",
              color: "emerald",
              needsTarget: true,
              validTargets: tallPlantPids,
              enabled: true
            }] : []),
            {
              type: "stealth_ambush",
              label: "潜行伏击",
              tip: "放弃本回合捕食并锁定目标，下回合对其捕食造成三点不可防御伤害且自身回血加二（冷却一回合）。",
              color: "purple",
              needsTarget: true,
              validTargets: canAmbush ? herbPids : [],
              enabled: canAmbush
            },
            {
              type: "compete",
              label: "种间竞争",
              tip: "向另一名食肉动物发起六面骰对决（平局各减一；大者减零点五，小者减一点五）。",
              color: "danger",
              needsTarget: true,
              validTargets: (!usedComp && rivalAlive) ? [1] : [],
              enabled: Boolean(!usedComp && rivalAlive)
            },
            {
              type: "self_clean",
              label: "自我清洁",
              tip: "发动后下一回合免疫寄生虫的捕食。",
              color: "default",
              needsTarget: false,
              enabled: Boolean(!usedClean && para && para.alive)
            },
            {
              type: "end_turn",
              label: "结束本回合",
              tip: "结束本回合行动。",
              color: "dark",
              needsTarget: false,
              enabled: true
            }
          ];

          const res = await this._waitPrompt({
            pid: me.pid,
            kind: "action",
            title: `第 ${roundNum} 回合 你的回合（${me.name}）`,
            actionsLeft,
            options
          });
          this.game.myPrompt = null;
          if (!this.active) return;

          const actType = res && typeof res === "object" ? (res.actionType || res.type || res.value) : res;
          const targetId = res && typeof res === "object" && res.targetId != null ? Number(res.targetId) : null;
          if (actType === "end_turn" || !actType) break;

          if (actType === "self_clean") {
            usedClean = true;
            actionsLeft -= 1;
            me.selfCleanImmuneRound = roundNum + 1;
            this._addLog("🧼 你执行了自我清洁，下回合免受寄生捕食。", "heal");
            this._pushState(false);
            continue;
          }

          if (actType === "aquatic_forage" && canAquaFeed) {
            usedPred = true;
            actionsLeft -= 1;
            fedThisTurn = true;
            rs.permTotalFeeds += 1;
            this._permApplyHp(me, 1);
            this._addLog(`🌊 你潜入浅海顺利觅食，血量回复至 ${fmtHp(me.hp)}。`, "heal");
            this._pushState(false);
            continue;
          }

          if (actType === "plant_browse" && canPlantFeed) {
            const pl = this.game.players[targetId];
            if (!pl || !pl.alive) continue;
            usedPred = true;
            actionsLeft -= 1;
            fedThisTurn = true;
            this._permApplyHp(pl, -1);
            this._permApplyHp(me, 1);
            if (pl.hp <= 0) this._permRemoveTarget(pl, "已崩溃");
            this._addLog(`🌿 你啃食了 ${pl.name}，血量回复至 ${fmtHp(me.hp)}。`, "heal");
            this._pushState(false);
            continue;
          }

          if (actType === "stealth_ambush") {
            const target = this.game.players[targetId];
            if (!target || !target.alive || !isHerbivore(target)) continue;
            usedPred = true;
            actionsLeft -= 1;
            rs.permLastAmbushRound = roundNum;
            rs.permAmbushArmed = { targetId: target.pid, activeRound: roundNum + 1 };
            this._addLog(`🥷 你隐蔽锁定了 ${target.name}，下回合捕食将发动潜行伏击。`, "info");
            this._pushState(false);
            continue;
          }

          if (actType === "animal_prey") {
            const target = this.game.players[targetId];
            if (!target || !target.alive || !isHerbivore(target)) continue;
            usedPred = true;
            actionsLeft -= 1;

            const isAmbushHit = rs.permAmbushArmed && rs.permAmbushArmed.activeRound === roundNum && rs.permAmbushArmed.targetId === target.pid;
            if (isAmbushHit) {
              rs.permAmbushArmed = null;
              const healVal = (isSyn && roundNum >= 21 && target.size === "small" && (rs.permTraits.has("S2") || !rs.permTraits.has("B1"))) ? 1 : 2;
              this._permApplyHp(target, -3);
              this._permApplyHp(me, healVal);
              fedThisTurn = true;
              rs.permTotalFeeds += 1;
              if (target.hp <= 0) { this._permRemoveTarget(target, "已淘汰"); rs.permKills += 1; }
              this._addLog(`⚡ 潜行伏击命中 ${target.name}（-3 血），你回复 +${fmtHp(healVal)} 血！`, "heal");
              this._pushState(false);
              continue;
            }

            const roll = Math.random();
            if (roll < 0.25) {
              this._addLog(`💨 ${target.name} 成功防御了你的捕食。`, "warn");
            } else {
              let dmg = roll < 0.75 ? 1 : 2;
              if (isSyn && rs.permTraits.has("S1") && roundNum <= 18) dmg += 1;
              if (isSyn && rs.permTraits.has("S2") && roundNum <= 20) dmg += 1;
              if (rs.permIsFireKeeper && roundNum >= 21 && target.size === "small") dmg = 1;

              let healVal = 1;
              if (isSyn && roundNum >= 21 && target.size === "small" && (rs.permTraits.has("S2") || !rs.permTraits.has("B1"))) {
                healVal = 0.5;
              }
              this._permApplyHp(target, -dmg);
              this._permApplyHp(me, healVal);
              fedThisTurn = true;
              rs.permTotalFeeds += 1;
              if (target.hp <= 0) { this._permRemoveTarget(target, "已淘汰"); rs.permKills += 1; }
              this._addLog(`🍖 捕食 ${target.name} 成功（-${fmtHp(dmg)} 血），你回复 +${fmtHp(healVal)} 血。`, "heal");
            }
            this._pushState(false);
            continue;
          }

          if (actType === "compete") {
            const rival = this.game.players[1];
            if (!rival || !rival.alive) continue;
            usedComp = true;
            actionsLeft -= 1;
            const myRoll = Math.floor(Math.random() * 6) + 1 + (isSyn && rs.permTraits.has("S2") ? 2 : 0);
            const aiRoll = Math.floor(Math.random() * 6) + 1;
            let myDmg = 0;
            let aiDmg = 0;
            if (myRoll === aiRoll) { myDmg = 1; aiDmg = 1; }
            else if (myRoll > aiRoll) { myDmg = 0.5; aiDmg = 1.5; }
            else { myDmg = 1.5; aiDmg = 0.5; }
            if ((!isSyn && rs.permTraits.has("S1")) || (isSyn && rs.permTraits.has("S3"))) myDmg = Math.max(0, myDmg - 0.5);
            this._permApplyHp(rival, -aiDmg);
            if (rival.hp <= 0) { this._permRemoveTarget(rival, "已淘汰"); rs.permKills += 1; }
            await this._permHurtPlayer(level, myDmg, `🎲 种间竞争（你 ${myRoll} vs ${rival.name} ${aiRoll}）：对手 -${fmtHp(aiDmg)} 血，你 -${fmtHp(myDmg)} 血。`);
            if (!this.active) return;
            if (!me.alive) { this._permTriggerFailure(level, roundNum >= 18 ? "sharedExtinction" : "earlyCombatDeath"); return; }
          }
        }
      }

      if (fedThisTurn) me.roundsSinceFed = 0;
      else me.roundsSinceFed += 1;

      if (me.alive) {
        if (isSyn && rs.permTraits.has("S2") && roundNum >= 21 && !fedThisTurn) {
          recordPermNote(this, chId, "starve_hit");
          await this._permHurtPlayer(level, 1.5, "🩸 庞大高代谢身躯未能及时进食，饥饿令你损失 1.5 点血量。");
        } else if (me.roundsSinceFed >= 2) {
          recordPermNote(this, chId, "starve_hit");
          await this._permHurtPlayer(level, 1, "🩸 连续两回合未成功进食，饥饿令你损失 1 点血量。");
        }
        if (!this.active) return;
        if (!me.alive) { this._permTriggerFailure(level, roundNum >= 18 ? "sharedExtinction" : "earlyCombatDeath"); return; }
      }

      // 4. 食草动物行动
      for (const h of this.game.players) {
        if (!isHerbivore(h) || !h.alive) continue;
        this.game.activePid = h.pid;
        const edible = this.game.players.filter(p => isPlant(p) && p.alive && !(roundNum >= 21 && h.size === "large" && !p.tall));
        if (edible.length) {
          edible.sort((a, b) => b.hp - a.hp);
          const pl = edible[0];
          this._permApplyHp(pl, -1);
          this._permApplyHp(h, 1);
          h.roundsSinceFed = 0;
          if (pl.hp <= 0) this._permRemoveTarget(pl, "已崩溃");
        } else {
          h.roundsSinceFed += 1;
          if (h.roundsSinceFed >= 2) {
            this._permApplyHp(h, -1);
            if (h.hp <= 0) this._permRemoveTarget(h, "已撤离");
          }
        }
      }

      // 5. 植物光合作用
      for (const pl of this.game.players) {
        if (!isPlant(pl) || !pl.alive) continue;
        this.game.activePid = pl.pid;
        this._permApplyHp(pl, 1);
      }

      await this._permCheckMilestones(level, roundNum);
      if (!this.active) return;

      this._pushState(true);

      if (roundNum >= level.maxRounds) {
        const herbAlive = this.game.players.some(p => isHerbivore(p) && p.alive);
        if (me.alive && rs.permIsFireKeeper && herbAlive && rs.permPostCrisisRepro >= 1) {
          const ch = getChapterLedger(this.ledger, chId);
          ch.cleared = true;
          recordPermNote(this, chId, isSyn ? "syn_cleared" : "sau_cleared");
          saveLedger(this.ledger);
          this._refreshLobbyChapters();
          await this._permPlayFx("sc-perm-oil-dawn", level.art.firekeeper, "早三叠世黎明", level.victoryCopy.title, "大灭绝后的火种得以延续", 2400);
          if (!this.active) return;
          await this._permShowScienceModal({ ...level.victoryCopy, btnText: "返回大厅" });
          this.exit();
          return;
        }
        this._permTriggerFailure(level, rs.permIsFireKeeper ? "missedFireGoal" : "sharedExtinction");
        return;
      }

      await this._sleep(360);
      if (!this.active) return;
      this._permRunRound(roundNum + 1);
    }
  });

  function resumePermCheckpoint(engine, key) {
    const cp = engine.checkpoints && engine.checkpoints[key];
    if (!cp) return;
    engine._clearTimers();
    ensurePermBgm();
    clearPermFxOverlays();
    pruneLaterCheckpoints(engine, key);
    engine.game = JSON.parse(JSON.stringify(cp.game));
    engine.runState = copyRunState(cp.runState);
    engine._addLog(`⏪ 已回溯至检查点：${cp.label}。`, "round");
    engine._pushState(true);
    const idx = key === "cp_discard1" ? 1 : (key === "cp_discard2" ? 2 : 3);
    if (idx === 1) engine.runState.permD1Done = false;
    if (idx === 2) engine.runState.permD2Done = false;
    if (idx === 3) engine.runState.permD3Done = false;
    engine._permRunRound(cp.roundNum);
  }

  function createChapterPlugin(chapterId, level, portraits) {
    const isSyn = chapterId === "permian_synapsid";
    return {
      id: chapterId,
      dlcId: null,
      storeUrl: "",
      branch: level.branch,
      bgmTrack: "permian",
      bodyClasses: ["sc-campaign-carboniferous"],
      transientBodyClasses: ["sc-perm-body-arid", "sc-perm-body-crisis"],
      level,
      portraits: portraits || {},
      sceneArt: {
        perm_pangaea: level.art.pangaea,
        perm_siberian_traps: level.art.siberianTraps,
        perm_fossil: level.art.fossil,
        perm_firekeeper: level.art.firekeeper
      },
      initialGameConfig: {
        currentEraBuffs: [],
        currentEvent: "二叠纪 盘古超大陆",
        currentEventDesc: "干热辽阔的新大陆，生态角逐刚刚开始。"
      },
      createRunState: () => ({
        permIntroCalloutsDone: false,
        permTraits: new Set(),
        permM1: false,
        permM2: false,
        permM3: false,
        permD1Done: false,
        permD2Done: false,
        permD3Done: false,
        permDiscardsDone: 0,
        permHpGe4Streak: 0,
        permTotalFeeds: 0,
        permKills: 0,
        permHatchUsed: false,
        permFormId: isSyn ? "archaeothyris" : "youngina",
        permIsFireKeeper: false,
        permPostCrisisRepro: 0,
        permPendingRepro: false,
        permReproCd: 0,
        permMigrateCd: 0,
        permParaSwitchRound: 1,
        permHerbExtinctRound: null,
        permLastAmbushRound: -9,
        permAmbushArmed: null
      }),
      start: (engine, skipIntro = false) => {
        if (!isBranchUnlocked(engine.ledger, level.branch)) return;
        warmPermAssets(level, portraits);
        engine._prepareChapterStart(chapterId, { recordGenericAttempt: true });
        engine.chapterId = chapterId;
        ensurePermBgm();
        if (skipIntro) {
          engine._beginMatch();
        } else {
          engine._playIntroSlide(0);
        }
      },
      onBeginMatch: (engine) => {
        permHydrateRosterFields(engine.game, level);
        warmPermAssets(level, portraits);
        ensurePermBgm();
        setPermBodyTone("sc-perm-body-arid");
        engine._addLog(`🌍 ${level.title} 正式开始！`, "round");
        engine._emitBanner("era", level.chapterName, level.chapterSubtitle, level.goalShort);
        engine._pushState(true);
        engine._permRunRound(1);
      },
      getGoalText: (engine) => {
        const r = engine.game?.roundNum || 1;
        const rs = engine.runState || {};
        const tag = `（第${r}/${level.maxRounds}回合）`;
        if (r <= 8) return `目标：稳住血线并压制竞争对手，争夺盘古主导权${tag}`;
        if (r <= 16) return `目标：完成演化权衡并稳固生态位${tag}`;
        if (r <= 20) return `目标：环境持续恶化，想办法存活下来${tag}`;
        if (rs.permIsFireKeeper) {
          return `目标：火种留存（熬过第28回合 + 保住食草 + 灾变繁殖 ${rs.permPostCrisisRepro || 0}/1）${tag}`;
        }
        return `目标：在西伯利亚火山与末日焦土中坚持存活${tag}`;
      },
      getBarTraitState: (engine) => {
        const me = engine.game.players[level.playerPid];
        const count = (me?.traits || []).length;
        const r = engine.game?.roundNum || 1;
        return {
          iconKey: r >= 21 ? "perm_volcano" : (isSyn ? "perm_syn" : "perm_sau"),
          iconHtml: r >= 21 ? PERM_TRAIT_ICONS.volcano : (isSyn ? PERM_TRAIT_ICONS.synapsid : PERM_TRAIT_ICONS.sauropsid),
          text: `进化特征(${count})`,
          urgent: false
        };
      },
      decorateCard: (engine, p, card) => {
        if (!p.alive && !p.isSelf && card._parts) {
          const label = p.exitLabel || "已淘汰";
          if (card._parts.hpNumber) card._parts.hpNumber.textContent = label;
          if (card._parts.fossilSlot) {
            card._parts.fossilSlot.innerHTML = `<span class="fossil-stamp" aria-hidden="true">${escapeHtml(label)}</span>`;
          }
        }
        if (isPlant(p) && p.alive && card._parts) {
          const cap = p.maxPlantHp || 8;
          if (card._parts.hpNumber) card._parts.hpNumber.textContent = `${fmtHp(p.hp)}`;
          if (card._parts.hpBar) card._parts.hpBar.style.width = `${Math.min(100, Math.max(0, (p.hp / cap) * 100))}%`;
        }
        if (p.isSelf && card._parts && card._parts.attrs && typeof engine._renderIconOnlyTraitRow === "function") {
          engine._renderIconOnlyTraitRow(p, card);
          return true;
        }
        return false;
      },
      getFailureView: (engine, reason, retryMode) => {
        const ch = getChapterLedger(engine.ledger, chapterId);
        const maxLevel = (retryMode && typeof retryMode === "object" && typeof retryMode.permDiscardLevel === "number")
          ? retryMode.permDiscardLevel
          : (engine.runState.permDiscardsDone || 0);
        const eligible = CP_ORDER.filter((key, idx) => (idx + 1) <= maxLevel && engine.checkpoints && engine.checkpoints[key]);
        const customRetryHtml = eligible.map(key =>
          `<button type="button" data-perm-cp="${escapeHtml(key)}" class="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sky-100 text-xs transition">${escapeHtml(CP_LABELS[key])}</button>`
        ).join("");
        return {
          scene: "perm_fossil",
          logSummary: `📜 演化日志已记录：第 ${ch.attempts} 次二叠纪试错，已解锁记录 ${ch.notes.length} 项`,
          restartLabel: "快速重开（跳过开场）",
          customRetryHtml,
          bindCustomEvents: (eng) => {
            document.querySelectorAll("[data-perm-cp]").forEach(btn => {
              btn.onclick = () => {
                safeSound("click");
                eng._hideCinema();
                resumePermCheckpoint(eng, btn.dataset.permCp);
              };
            });
          }
        };
      },
      onExit: (engine) => {
        engine.checkpoints = {};
        clearPermFxOverlays();
        setPermBodyTone("");
      },
      readArchive: (ledger) => {
        const ch = getChapterLedger(ledger, chapterId);
        return {
          attempts: ch.attempts,
          cleared: ch.cleared,
          allChoices: [],
          collected: [],
          totalChoices: 0,
          choiceTitle: `${level.chapterName} 演化记录`,
          choiceCountLabel: "已探索记录",
          notesTitle: `${level.chapterName} 演化观察笔记`,
          notes: (level.archiveNotes || []).map(item => ({
            title: item.title,
            unlocked: (ch.notes || []).includes(item.id),
            text: item.text
          })),
          traitHint: "完成本分支二叠纪火种留存可永久记录对应支系演化特征。",
          traits: ch.cleared ? (isSyn ? ["精细异型齿", "骨质次生腭", "触须微毛与穴居本能"] : ["半固态尿酸排泄", "轻量化颅骨与直立步态雏形", "气囊与单向气流雏形"]) : []
        };
      }
    };
  }

  Shared.registerChapter(createChapterPlugin("permian_synapsid", synLevel, global.PERMIAN_SYNAPSID_PORTRAITS));
  Shared.registerChapter(createChapterPlugin("permian_sauropsid", sauLevel, global.PERMIAN_SAUROPSID_PORTRAITS));
})(window);
