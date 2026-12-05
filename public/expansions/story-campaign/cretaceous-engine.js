// ============================================================================
// 《竞生岛》单机剧情扩展包 第九关 白垩纪双线引擎（9a 哺乳线 / 9b 鸟类线）
// 路径：public/expansions/story-campaign/cretaceous-engine.js
// 严格对齐《游戏规则（最高解释）》与侏罗纪引擎标准：
// 真实饥饿、光合与植物自然演替、食草与食肉主动AI、防御/绝地反击/心理战、
// 夜袭破坏恐龙繁殖、准确技能音效、A/B 独立印模化石场景键
// ============================================================================

(function (global) {
  "use strict";

  const StoryCampaign = global.StoryCampaign;
  const Shared = global.StoryCampaignShared;
  const mamLevel = global.CRETACEOUS_MAMMAL_LEVEL;
  const birdLevel = global.CRETACEOUS_BIRD_LEVEL;
  if (!StoryCampaign || !Shared || !mamLevel || !birdLevel) return;

  const {
    AI_CARNIVORE_MS,
    AI_HERBIVORE_MS,
    AI_PARASITE_RESULT_MS,
    safeSound,
    warmArt,
    buildSceneHtml,
    buildScienceBoxHtml,
    buildChoiceOptionHtml,
    getChapterLedger,
    saveLedger
  } = Shared;

  const isPlant = (p) => global.GameIds ? global.GameIds.isPlant(p) : (p && p.roleId === "plant");

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function ensureCreBgm() {
    if (!global.Sound || typeof global.Sound.setBgmTrack !== "function") return;
    if (global.Sound.currentTrackKey !== "cretaceous") {
      global.Sound.setBgmTrack("cretaceous");
    }
  }

  function warmCreAssets(level, portraits) {
    if (typeof warmArt === "function") {
      warmArt([
        ...Object.values(level.art || {}),
        ...Object.values(portraits || {})
      ]);
    }
    if (global.Sound && typeof global.Sound.preloadBgm === "function") {
      try {
        global.Sound.preloadBgm("cretaceous");
      } catch (_) {}
    }
  }

  function fmtHp(v) {
    const n = Math.round(Number(v || 0) * 2) / 2;
    return Number.isInteger(n) ? String(n) : n.toFixed(1);
  }

  function clampVal(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function copyRunState(rs) {
    return JSON.parse(JSON.stringify(rs || {}));
  }

  // --------------------------------------------------------------------------
  // 多色特征 SVG 图标（viewBox="0 0 36 22"）
  // --------------------------------------------------------------------------
  const CRE_TRAIT_ICONS = {
    cre_m_q1_C: `<svg viewBox="0 0 36 22" width="32" height="20" aria-hidden="true"><ellipse cx="14" cy="14" rx="8" ry="5" fill="#d97706" stroke="#fef3c7" stroke-width="1.3"/><ellipse cx="23" cy="13" rx="7" ry="4.5" fill="#b45309" stroke="#fef3c7" stroke-width="1.3"/><circle cx="11" cy="12" r="1.3" fill="#fffbeb"/><circle cx="25" cy="11" r="1.3" fill="#fffbeb"/></svg>`,
    cre_m_q1_B: `<svg viewBox="0 0 36 22" width="32" height="20" aria-hidden="true"><path d="M6 16 L15 6 L20 12 L28 5 L24 17 Z" fill="#dc2626" stroke="#fee2e2" stroke-width="1.3"/></svg>`,
    cre_m_q2_B: `<svg viewBox="0 0 36 22" width="32" height="20" aria-hidden="true"><ellipse cx="18" cy="11" rx="11" ry="7" fill="#7c3aed" stroke="#ede9fe" stroke-width="1.3"/><path d="M12 10 Q18 6 24 10 M11 13 Q18 16 25 13" fill="none" stroke="#ddd6fe" stroke-width="1.2"/></svg>`,
    cre_m_q2_A: `<svg viewBox="0 0 36 22" width="32" height="20" aria-hidden="true"><path d="M8 15 A10 8 0 1 1 28 15 Z" fill="#475569" stroke="#cbd5e1" stroke-width="1.3"/><path d="M14 9 L19 9 L14 14 L19 14" fill="none" stroke="#93c5fd" stroke-width="1.3"/></svg>`,
    cre_m_q3_C: `<svg viewBox="0 0 36 22" width="32" height="20" aria-hidden="true"><circle cx="11" cy="11" r="5" fill="#10b981" stroke="#d1fae5" stroke-width="1.2"/><circle cx="25" cy="11" r="5" fill="#34d399" stroke="#d1fae5" stroke-width="1.2"/><path d="M16 11 L20 11" stroke="#fef08a" stroke-width="1.6"/></svg>`,
    cre_m_q3_A: `<svg viewBox="0 0 36 22" width="32" height="20" aria-hidden="true"><ellipse cx="18" cy="11" rx="10" ry="7.5" fill="#92400e" stroke="#fde68a" stroke-width="1.4"/><circle cx="18" cy="11" r="3.5" fill="#f59e0b"/></svg>`,
    cre_m_q4_B: `<svg viewBox="0 0 36 22" width="32" height="20" aria-hidden="true"><circle cx="18" cy="11" r="6" fill="#f59e0b" stroke="#fef3c7" stroke-width="1.3"/><path d="M18 2 V4 M18 18 V20 M7 11 H10 M26 11 H29" stroke="#fde047" stroke-width="1.5"/></svg>`,
    cre_m_q4_C: `<svg viewBox="0 0 36 22" width="32" height="20" aria-hidden="true"><path d="M4 16 Q18 6 32 16 L32 20 L4 20 Z" fill="#78350f" stroke="#fed7aa" stroke-width="1.2"/><ellipse cx="18" cy="15" rx="6" ry="3" fill="#a8a29e"/></svg>`,
    cre_b_q1_C: `<svg viewBox="0 0 36 22" width="32" height="20" aria-hidden="true"><path d="M4 14 Q14 4 18 12 Q22 4 32 14 Q22 12 18 17 Q14 12 4 14 Z" fill="#0284c7" stroke="#e0f2fe" stroke-width="1.3"/></svg>`,
    cre_b_q1_A: `<svg viewBox="0 0 36 22" width="32" height="20" aria-hidden="true"><ellipse cx="18" cy="11" rx="12" ry="6" fill="#15803d" stroke="#dcfce7" stroke-width="1.3"/><path d="M12 11 Q18 6 24 11" fill="none" stroke="#fef08a" stroke-width="1.3"/></svg>`,
    cre_b_q2_C: `<svg viewBox="0 0 36 22" width="32" height="20" aria-hidden="true"><path d="M8 16 L18 4 L28 16 L22 16 L18 10 L14 16 Z" fill="#f97316" stroke="#ffedd5" stroke-width="1.3"/></svg>`,
    cre_b_q2_B: `<svg viewBox="0 0 36 22" width="32" height="20" aria-hidden="true"><ellipse cx="18" cy="12" rx="7" ry="8" fill="#64748b" stroke="#e2e8f0" stroke-width="1.3"/><path d="M15 12 H21" stroke="#fde68a" stroke-width="1.3"/></svg>`,
    cre_b_q3_B: `<svg viewBox="0 0 36 22" width="32" height="20" aria-hidden="true"><path d="M18 19 V9 M18 11 C12 9 10 5 15 4 C18 4 18 8 18 11 Z M18 12 C24 10 26 6 21 5 C18 5 18 9 18 12 Z" fill="#16a34a" stroke="#dcfce7" stroke-width="1.2"/></svg>`,
    cre_b_q3_A: `<svg viewBox="0 0 36 22" width="32" height="20" aria-hidden="true"><path d="M4 15 Q11 10 18 15 Q25 10 32 15 V19 H4 Z" fill="#0369a1" stroke="#bae6fd" stroke-width="1.2"/><path d="M10 9 Q18 4 26 9" fill="none" stroke="#f8fafc" stroke-width="1.4"/></svg>`,
    cre_b_q4_A: `<svg viewBox="0 0 36 22" width="32" height="20" aria-hidden="true"><circle cx="18" cy="11" r="6" fill="#38bdf8" stroke="#f0f9ff" stroke-width="1.3"/><path d="M6 12 Q12 6 18 12 Q24 6 30 12" fill="none" stroke="#fef08a" stroke-width="1.5"/></svg>`,
    cre_b_q4_C: `<svg viewBox="0 0 36 22" width="32" height="20" aria-hidden="true"><path d="M10 17 L16 6 L26 9 L20 13 L23 18 Z" fill="#b91c1c" stroke="#fecaca" stroke-width="1.3"/></svg>`
  };
  // 同时按中文进化特征名建立别名，确保演化日志与卡牌特征栏均显示专属彩色图标
  const CRE_TRAIT_NAME_ALIASES = {
    "松散母系集群与共享巢穴": CRE_TRAIT_ICONS.cre_m_q1_C,
    "独居领地强攻": CRE_TRAIT_ICONS.cre_m_q1_B,
    "新皮层扩张与机会主义袭扰": CRE_TRAIT_ICONS.cre_m_q2_B,
    "机会主义袭扰": CRE_TRAIT_ICONS.cre_m_q2_B,
    "深层隐忍蛰伏": CRE_TRAIT_ICONS.cre_m_q2_A,
    "缩短世代周期与高效哺乳接力": CRE_TRAIT_ICONS.cre_m_q3_C,
    "长寿精养巨胎": CRE_TRAIT_ICONS.cre_m_q3_A,
    "试探晨昏与白昼生态位": CRE_TRAIT_ICONS.cre_m_q4_B,
    "深掘地底恒温洞系": CRE_TRAIT_ICONS.cre_m_q4_C,
    "地磁导航与跨区长距巡航": CRE_TRAIT_ICONS.cre_b_q1_C,
    "深耕林冠领地与精准悬停": CRE_TRAIT_ICONS.cre_b_q1_A,
    "快速生长与高效换羽迭代": CRE_TRAIT_ICONS.cre_b_q2_C,
    "反鸟式稳健早成发育": CRE_TRAIT_ICONS.cre_b_q2_B,
    "远距携种与先锋共生": CRE_TRAIT_ICONS.cre_b_q3_B,
    "强化盐腺与海洋潮线食腐": CRE_TRAIT_ICONS.cre_b_q3_A,
    "保持中小体型与高泛化快速辐射": CRE_TRAIT_ICONS.cre_b_q4_A,
    "放弃飞行、提前演化陆行巨型骇鸟": CRE_TRAIT_ICONS.cre_b_q4_C
  };
  Object.assign(CRE_TRAIT_ICONS, CRE_TRAIT_NAME_ALIASES);

  const CRE_LOST_TRAITS = {
    cretaceous_mammal: [],
    cretaceous_bird: ["颌齿（由无齿角质喙接替）"]
  };

  const CRE_EGG_GUIDES = {
    cretaceous_mammal: [
      { title: "移动观景台没系安全带", how: "第 1 次抉择（第 4 回合末）选择【A. 爬上三角龙颈盾蹭护卫】。" },
      { title: "房客大嗓门，房东好胃口", how: "第 2 次抉择（第 8 回合末）选择【C. 高调鸣叫向霸王龙宣示主权】。" },
      { title: "这届冷链太硬核", how: "第 3 次抉择（第 19 回合末）选择【B. 退化胎盘改产硬壳巨蛋】。" },
      { title: "游泳课早报了五千万年", how: "第 4 次抉择（第 26 回合末）选择【A. 趁海面空旷直接跃海谋生】。" },
      { title: "拿牙签跟推土机讲道理", how: "主动向 1 号位食肉恐龙发起种间竞争并战死。" },
      { title: "脚底一抖，天花板塌了", how: "在大型恐龙踩踏或奇异龙闯穴震荡中因血量见底出局。" },
      { title: "甲虫跑太快，花果被抢光", how: "在林缘觅食收紧期因接连断粮饥饿出局。" },
      { title: "头顶突然开了烧烤模式", how: "在第 12 回合 K-Pg 撞击热脉冲来袭时因血量耗尽出局。" },
      { title: "瘦死的霸主比门板宽", how: "撞击后第 13–17 回合被转入食腐的 1 号位霸王龙捕杀击败。" },
      { title: "夜班撞上大眼睛加班狂", how: "第 18–23 回合被替补上场的 1 号位伤齿龙捕杀击败。" },
      { title: "偷蛋不成反留饭盒", how: "发动夜袭恐龙产卵地被守巢恐龙察觉并反击击败。" },
      { title: "黎明前挨了一记回马枪", how: "第 24–29 回合被 1 号位矮化驰龙捕杀击败。" },
      { title: "没蹭到暖气，把自己冻成了标本", how: "第 1 次抉择选【独居领地强攻】并在灰烬寒冬严寒中耗尽出局。" },
      { title: "小锅炉断了煤", how: "在灰烬寒冬因严寒或饥饿持续耗损归零出局。" },
      { title: "给房客开了无限续杯", how: "被 0 号位白垩硬蜱吸血至归零出局。" }
    ],
    cretaceous_bird: [
      { title: "高空观光买成了单程票", how: "第 1 次抉择（第 4 回合末）选择【B. 直冲万米平流层俯瞰众生】。" },
      { title: "免费托儿所暗藏菜单", how: "第 2 次抉择（第 8 回合末）选择【A. 把鸟蛋藏进翼龙巢穴免费代孵】。" },
      { title: "轻骨头接了重工活", how: "第 3 次抉择（第 19 回合末）选择【C. 衔起焦黑松柏巨木重建树冠】。" },
      { title: "复古穿搭不防寒", how: "第 4 次抉择（第 26 回合末）选择【B. 褪去飞羽换回恐龙重鳞与长尾】。" },
      { title: "小纸飞机硬撞滑翔机", how: "主动向 1 号位神龙翼龙或食肉恐龙发起种间竞争并战死。" },
      { title: "树冠门禁太严，刷脸失败", how: "在海岸林遭遇华夏反鸟树冠俯冲驱逐时血量耗尽出局。" },
      { title: "高枝风景虽好，就是有点烫脚", how: "在第 12 回合 K-Pg 撞击林火热浪来袭时因血量耗尽出局。" },
      { title: "滩涂上的外卖拦截员", how: "第 13–17 回合被坠落海岸食腐的 1 号位神龙翼龙捕杀击败。" },
      { title: "雪岸偶遇加绒快递员", how: "第 18–23 回合被 1 号位极地驰龙捕杀击败。" },
      { title: "孤岛末班车有点扎手", how: "第 24–29 回合被 1 号位孤岛矮暴龙捕杀击败。" },
      { title: "刚把翅膀收起来，天就塌了", how: "第 4 次抉择选【增重强化后肢、演化陆行巨型掠食鸟】后在终局余波中耗尽出局。" },
      { title: "转场半路油表见了底", how: "在血量见底时发动跨区转场体力耗尽出局。" },
      { title: "死守老宅淋成落汤鸡", how: "第 1 次抉择选【深耕林冠领地与精准悬停】并在焦土海岸酸雨中耗尽出局。" },
      { title: "灰云底下断了粮", how: "在灰烬寒冬因酸雨、低温或断粮饥饿耗损归零出局。" },
      { title: "羽毛里住进了免租户", how: "被 0 号位白垩羽虱吸血至归零出局。" }
    ]
  };

  const CP_ORDER = ["choice1", "choice2", "choice3", "choice4"];
  const DINO_EGG_SVG = `<svg viewBox="0 0 18 22" width="12" height="15" aria-hidden="true" style="display:inline-block;vertical-align:-2px;flex-shrink:0"><path d="M9 1.4 C13.6 1.4 16.4 7.6 16.2 13.6 C16.0 18.2 13.0 20.8 9 20.8 C5.0 20.8 2.0 18.2 1.8 13.6 C1.6 7.6 4.4 1.4 9 1.4 Z" fill="#f3efe6" stroke="#b6a88e" stroke-width="1.3"/><path d="M5.4 6.8 C6.0 4.6 7.4 3.4 9.0 3.2" fill="none" stroke="#ffffff" stroke-width="1.2" stroke-linecap="round" opacity="0.85"/><circle cx="11.5" cy="9.2" r="0.85" fill="#bfb29a" opacity="0.75"/><circle cx="7.0" cy="14.2" r="1.05" fill="#bfb29a" opacity="0.7"/><circle cx="12.2" cy="15.8" r="0.7" fill="#a89b82" opacity="0.7"/></svg>`;

  function injectCreStyleOnce() {
    if (typeof document === "undefined" || !document.head || document.getElementById("sc-cre-style")) return;
    const style = document.createElement("style");
    style.id = "sc-cre-style";
    style.textContent = `
      @keyframes scCreScreenShake {
        0%, 100% { transform: translate3d(0, 0, 0); }
        15% { transform: translate3d(-8px, 4px, 0); }
        30% { transform: translate3d(8px, -5px, 0); }
        45% { transform: translate3d(-6px, -3px, 0); }
        60% { transform: translate3d(6px, 4px, 0); }
        75% { transform: translate3d(-4px, 2px, 0); }
      }
      .sc-cre-screen-shake { animation: scCreScreenShake 0.46s cubic-bezier(.36,.07,.19,.97) both; }
    `;
    document.head.appendChild(style);
  }

  function triggerCreScreenShake() {
    if (typeof document === "undefined") return;
    const host = document.getElementById("landscape-shell") || document.body;
    if (!host) return;
    host.classList.remove("sc-cre-screen-shake");
    void host.offsetWidth;
    host.classList.add("sc-cre-screen-shake");
    setTimeout(() => host.classList.remove("sc-cre-screen-shake"), 500);
  }

  function setCreBodyTone(toneClass) {
    if (typeof document === "undefined" || !document.body) return;
    document.body.classList.remove(
      "sc-cre-body-impact",
      "sc-cre-body-winter",
      "sc-cre-body-polar",
      "sc-cre-body-oasis",
      "sc-cre-body-dawn"
    );
    if (toneClass) document.body.classList.add(toneClass);
  }

  function isCreBranchUnlocked(ledger, branch) {
    const reqId = branch === "mammal" ? "jurassic_mammal" : "jurassic_dinosaur";
    const ch = getChapterLedger(ledger, reqId);
    return Boolean(ch && ch.cleared);
  }

  function resolveCreMiracle(level, rs) {
    const list = level.miracles || [];
    const byId = (id) => list.find(m => m.id === id) || list[0] || null;
    const cc = (rs && rs.creChoices) || {};
    const isMam = level.id === "cretaceous_mammal";
    const correctMap = isMam
      ? { q1: "C", q2: "B", q3: "C", q4: "B" }
      : { q1: "C", q2: "C", q3: "B", q4: "A" };
    const wrongKeys = Object.keys(correctMap).filter(k => cc[k] && cc[k] !== correctMap[k]);
    if (wrongKeys.length === 0) return null;
    if (wrongKeys.length >= 2) {
      return byId(isMam ? "miracle_cm_paradox" : "miracle_cb_paradox");
    }
    const wk = wrongKeys[0];
    if (isMam) {
      if (wk === "q1") return byId("miracle_cm_lone");
      if (wk === "q2") return byId("miracle_cm_sleeper");
      if (wk === "q3") return byId("miracle_cm_heavy");
      return byId("miracle_cm_mole");
    }
    if (wk === "q1") return byId("miracle_cb_canopy");
    if (wk === "q2") return byId("miracle_cb_enant");
    if (wk === "q3") return byId("miracle_cb_gull");
    return byId("miracle_cb_terror");
  }

  // --------------------------------------------------------------------------
  // 大厅双分支并排展示 + 侏罗纪前置通关解锁检查
  // --------------------------------------------------------------------------
  if (!StoryCampaign._creLobbyPatched && typeof StoryCampaign._refreshLobbyChapters === "function") {
    const origRefresh = StoryCampaign._refreshLobbyChapters;
    StoryCampaign._creLobbyPatched = true;
    StoryCampaign._refreshLobbyChapters = function () {
      origRefresh.call(this);
      if (typeof document === "undefined") return;
      injectCreStyleOnce();
      const mamBtn = document.getElementById("btn-start-cretaceous_mammal-story");
      const birdBtn = document.getElementById("btn-start-cretaceous_bird-story");
      if (!mamBtn || !birdBtn) return;
      const mamLi = mamBtn.closest("li");
      const birdLi = birdBtn.closest("li");
      if (!mamLi || !birdLi) return;

      const applyLock = (btn, unlocked, reqName) => {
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
            <div class="sc-cinema-stage sc-tri-cinema-scroll">
              ${buildSceneHtml("cre_bloom")}
              <div class="sc-cinema-body">
                <div class="text-[11px] tracking-[0.14em] text-amber-300">白垩纪分支尚未解锁</div>
                <h2 class="text-lg sm:text-xl text-[#fff5dd] font-serif-title mt-1">需先通关第八关侏罗纪${escapeHtml(reqName)}</h2>
                <p class="mt-2.5 text-xs sm:text-sm text-[#e6f0ed] leading-relaxed">完成第八关侏罗纪${escapeHtml(reqName)}正史通关后，第九关白垩纪对应支线将自动解锁。</p>
              </div>
              <div class="sc-cinema-footer flex items-center justify-end">
                <button type="button" id="sc-cre-lock-ok" class="sc-lobby-btn-primary px-5 py-2 rounded-xl text-sm">知道了</button>
              </div>
            </div>
          `);
          const ok = document.getElementById("sc-cre-lock-ok");
          if (ok) ok.onclick = () => { safeSound("click"); this._hideCinema(); };
        });
      };

      applyLock(mamBtn, isCreBranchUnlocked(this.ledger, "mammal"), "哺乳线");
      applyLock(birdBtn, isCreBranchUnlocked(this.ledger, "bird"), "恐龙线");

      const rowLi = document.createElement("li");
      rowLi.className = "sc-perm-branch-row";
      const cellA = document.createElement("div");
      cellA.className = "sc-perm-branch-cell";
      const cellB = document.createElement("div");
      cellB.className = "sc-perm-branch-cell";
      cellA.appendChild(mamLi.firstElementChild);
      cellB.appendChild(birdLi.firstElementChild);
      rowLi.appendChild(cellA);
      rowLi.appendChild(cellB);
      mamLi.parentNode.insertBefore(rowLi, mamLi);
      mamLi.remove();
      birdLi.remove();
    };
  }

  // --------------------------------------------------------------------------
  // 演化作弊手册追加白垩纪双线攻略
  // --------------------------------------------------------------------------
  if (!StoryCampaign._creCheatPatched && typeof StoryCampaign._getCheatGuideChapters === "function") {
    const origCheat = StoryCampaign._getCheatGuideChapters;
    StoryCampaign._creCheatPatched = true;
    StoryCampaign._getCheatGuideChapters = function () {
      const baseList = origCheat.call(this) || [];
      if (baseList.some(c => c.id === "cretaceous_mammal")) return baseList;
      return [
        ...baseList,
        {
          id: "cretaceous_mammal",
          era: "白垩纪 · 145–66 Ma",
          title: "第九关：白垩纪花海 · 哺乳线",
          choices: [
            { q: "第 1 次抉择（第 4 回合末）· 繁花林下的群体格局", a: "正史选【C. 松散母系集群与共享巢穴】（B 独居领地强攻可触发演化奇迹；A 为即死彩蛋）。" },
            { q: "第 2 次抉择（第 8 回合末）· 林地格局的主动与克制", a: "正史选【B. 机会主义袭扰】（选后揭示大脑新皮层扩张；A 深层隐忍蛰伏可触发演化奇迹；C 为即死彩蛋）。" },
            { q: "第 3 次抉择（第 19 回合末）· 灰烬寒冬中的世代抉择", a: "正史选【C. 缩短世代周期与高效哺乳接力】（A 长寿精养巨胎可触发演化奇迹；B 为即死彩蛋）。" },
            { q: "第 4 次抉择（第 26 回合末）· 尘雾初散时的栖息抉择", a: "正史选【B. 冒险试探晨昏与白昼林缘】（C 深掘地底恒温洞系可触发演化奇迹；A 为即死彩蛋）。" }
          ],
          strategy: "前期（R1–R11）：留意多瘤齿兽扫荡古果的空档，切勿连续两回合断粮触发饥饿扣血，且永远不要向食肉恐龙发起种间竞争；R4 选 C 母系集群，R8 选 B 后尽快在撞击前打通两段地下廊道（2/2）。\n撞击与寒冬（R12–R25）：R12 撞击后进入暗黑燃烧与严寒阶段，直面霸王龙、伤齿龙与奇异龙的直接捕杀与抢穴——善用防御、绝地反击后施展心理战，并盯紧恐龙繁殖回合发动夜袭恐龙产卵地破坏其回血。\n复苏与黎明（R26–R30）：R19 选 C 提升繁殖回血至 +2.5，R26 选 B 试探白昼生态位，在三株被子植物全面取代旧植被的浪潮里熬过矮化驰龙反扑即可通关。",
          simRate: "1,000 局模拟数据：正史路线（C+B+C+B）胜率约 92% 以上。",
          miracleSimRate: "1,000 局模拟数据（5 种奇迹，均不解锁下一关）：单错与双错组合均具备 25%–45% 左右的博弈通关空间。"
        },
        {
          id: "cretaceous_bird",
          era: "白垩纪 · 145–66 Ma",
          title: "第九关：白垩纪长空 · 鸟类线",
          choices: [
            { q: "第 1 次抉择（第 4 回合末）· 树冠之外的羽翼抉择", a: "正史选【C. 转向开阔水岸与远距巡航】（A 深耕林冠领地与精准悬停可触发演化奇迹；B 为即死彩蛋）。" },
            { q: "第 2 次抉择（第 8 回合末）· 育雏节奏的分岔路口", a: "正史选【C. 爆发式快速生长与密集哺育】（B 反鸟式稳健早成发育可触发演化奇迹；A 为即死彩蛋）。" },
            { q: "第 3 次抉择（第 19 回合末）· 灰暗世界里的生机之路", a: "正史选【B. 吞食硬壳种子并跨区播撒】（A 强化盐腺与海洋潮线食腐可触发演化奇迹；C 为即死彩蛋）。" },
            { q: "第 4 次抉择（第 26 回合末）· 空旷新世界的翼下格局", a: "正史选【A. 维持轻盈中小体型与广食性】（C 增重强化后肢演化陆行巨型掠食鸟可触发演化奇迹；B 为即死彩蛋）。" }
          ],
          strategy: "前期（R1–R11）：面对华夏反鸟对古果高枝的封锁与神龙翼龙的巡岸截杀，善用鸟类飞行闪避、防御与绝地反击后的心理战，切忌向翼龙发起种间竞争；R4 选 C 远距巡航，R8 选 C 提升繁殖回复至 +2.5。\n撞击与逐光（R12–R23）：R12 撞击后海岸酸雨加剧，及时在 R14+ 发动跨区转场飞赴高纬极夜避难所躲避剧毒酸雨；R19 选 B 解锁携种播撒。\n绿洲与破晓（R24–R30）：空降火山海岸绿洲，持续携种播撒催生三株新生被子植物并压制孤岛矮暴龙；R26 选 A 维持中小体型与广食性，稳渡至第 30 回合即可通关。",
          simRate: "1,000 局模拟数据：正史路线（C+C+B+A）胜率约 90% 以上。",
          miracleSimRate: "1,000 局模拟数据（5 种奇迹，均不解锁下一关）：各冷门演化支系均具备 25%–45% 的逆势通关空间。"
        }
      ];
    };
  }

  // --------------------------------------------------------------------------
  // 演化日志：3 秒等待彩蛋指南 + 失去的进化特征
  // --------------------------------------------------------------------------
  function openCreEggGuideWarning(chapterTitle, guideItems, unlockedTitles) {
    const existing = document.getElementById("sc-egg-warn-backdrop");
    if (existing) existing.remove();
    const wrap = document.createElement("div");
    wrap.id = "sc-egg-warn-backdrop";
    wrap.className = "sc-mini-notice-backdrop";
    wrap.innerHTML = `
      <div class="sc-mini-notice-card" role="dialog" aria-modal="true" aria-labelledby="sc-cre-egg-warn-title">
        <div class="text-[11px] tracking-[0.12em] text-amber-300">彩蛋解锁指南</div>
        <h3 id="sc-cre-egg-warn-title" class="text-base text-[#fbf4e4] font-serif-title mt-1">查看「${escapeHtml(chapterTitle)}」彩蛋解锁方法前请稍候</h3>
        <p class="mt-2.5 text-xs sm:text-sm text-[#dfe9e6] leading-relaxed">这里收录了本关全部观察笔记与隐藏彩蛋的触发条件。亲自试错、探索不同演化分支也是乐趣之一，请确认是否继续查看。</p>
        <div class="mt-4 flex items-center justify-end gap-2">
          <button type="button" id="sc-cre-egg-warn-cancel" class="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 text-xs sm:text-sm transition">暂不查看</button>
          <button type="button" id="sc-cre-egg-warn-ok" disabled class="sc-lobby-btn-primary px-4 py-1.5 rounded-xl text-xs sm:text-sm opacity-45 cursor-not-allowed">下一步（3s）</button>
        </div>
      </div>
    `;
    document.body.appendChild(wrap);
    let left = 3;
    const okBtn = document.getElementById("sc-cre-egg-warn-ok");
    const timer = setInterval(() => {
      left -= 1;
      if (left > 0) {
        if (okBtn) okBtn.textContent = `下一步（${left}s）`;
      } else {
        clearInterval(timer);
        if (okBtn) {
          okBtn.disabled = false;
          okBtn.classList.remove("opacity-45", "cursor-not-allowed");
          okBtn.textContent = "下一步";
        }
      }
    }, 1000);
    const cleanup = () => { clearInterval(timer); wrap.remove(); };
    document.getElementById("sc-cre-egg-warn-cancel").onclick = () => { safeSound("click"); cleanup(); };
    wrap.onclick = (e) => { if (e.target === wrap) { safeSound("click"); cleanup(); } };
    okBtn.onclick = () => {
      if (okBtn.disabled) return;
      safeSound("click");
      cleanup();
      openCreEggGuideList(chapterTitle, guideItems, unlockedTitles);
    };
  }

  function openCreEggGuideList(chapterTitle, guideItems, unlockedTitles) {
    const existing = document.getElementById("sc-egg-list-backdrop");
    if (existing) existing.remove();
    const wrap = document.createElement("div");
    wrap.id = "sc-egg-list-backdrop";
    wrap.className = "sc-mini-notice-backdrop";
    wrap.innerHTML = `
      <div class="sc-mini-notice-card sc-egg-guide-modal" role="dialog" aria-modal="true">
        <div class="flex items-start justify-between gap-3">
          <div>
            <div class="text-[11px] tracking-[0.12em] text-amber-300">彩蛋解锁指南</div>
            <h3 class="text-base sm:text-lg text-[#fbf4e4] font-serif-title mt-0.5">${escapeHtml(chapterTitle)} 全部观察笔记与彩蛋（共 ${guideItems.length} 项）</h3>
          </div>
          <button type="button" id="sc-cre-egg-close-x" class="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 text-xs transition" aria-label="关闭">✕</button>
        </div>
        <div class="sc-egg-guide-list">
          ${guideItems.map((item, idx) => {
            const done = unlockedTitles.has(item.title);
            return `
              <div class="sc-egg-guide-item ${done ? "is-unlocked" : ""}">
                <div class="sc-egg-guide-item-head">
                  <span>${idx + 1}. ${escapeHtml(item.title)}</span>
                  <span class="sc-egg-guide-badge ${done ? "is-done" : "is-todo"}">${done ? "已解锁" : "未解锁"}</span>
                </div>
                <div class="sc-egg-guide-how">解锁方法：${escapeHtml(item.how)}</div>
              </div>
            `;
          }).join("")}
        </div>
        <div class="mt-4 flex items-center justify-end">
          <button type="button" id="sc-cre-egg-close" class="sc-lobby-btn-primary px-5 py-1.5 rounded-xl text-xs sm:text-sm">关闭</button>
        </div>
      </div>
    `;
    document.body.appendChild(wrap);
    const close = () => { safeSound("click"); wrap.remove(); };
    document.getElementById("sc-cre-egg-close").onclick = close;
    document.getElementById("sc-cre-egg-close-x").onclick = close;
    wrap.onclick = (e) => { if (e.target === wrap) close(); };
  }

  if (!StoryCampaign._creLedgerPatched && typeof StoryCampaign._renderLedger === "function") {
    const origRenderLedger = StoryCampaign._renderLedger;
    StoryCampaign._creLedgerPatched = true;
    StoryCampaign._renderLedger = function (chapterId, status, toolsOpen) {
      origRenderLedger.call(this, chapterId, status, toolsOpen);
      if (typeof document === "undefined") return;
      if (chapterId !== "cretaceous_mammal" && chapterId !== "cretaceous_bird") return;
      injectCreStyleOnce();
      const recordEl = document.getElementById("sc-collection-record");
      if (!recordEl) return;
      const ch = Shared.getChapter(chapterId);
      const archive = ch && typeof ch.readArchive === "function" ? ch.readArchive(this.ledger) : {};
      const cleared = Boolean(archive.cleared);
      const attempts = Number(archive.attempts || 0);

      const lostDiv = recordEl.querySelector(".sc-collection-lost-traits");
      if (lostDiv && cleared) {
        const lostList = CRE_LOST_TRAITS[chapterId] || [];
        const pillsHtml = lostList.length
          ? lostList.map(name => `<span class="sc-card-trait-pill sc-lost-trait-pill">${escapeHtml(name)}</span>`).join(" ")
          : `<span class="text-xs text-slate-400">本关无失去的进化特征</span>`;
        lostDiv.innerHTML = `<h4>失去的进化特征</h4>${pillsHtml}`;
      } else if (lostDiv && !cleared && attempts > 0) {
        lostDiv.innerHTML = `<h4>失去的进化特征</h4><span class="sc-card-trait-pill sc-trait-locked" aria-label="未解锁">🔒</span>`;
      }

      const notesHeading = recordEl.querySelector(".sc-ledger-notes-heading");
      const guideItems = CRE_EGG_GUIDES[chapterId] || [];
      if (notesHeading && guideItems.length && !notesHeading.querySelector(".sc-egg-guide-btn")) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "sc-egg-guide-btn";
        btn.textContent = "🥚 彩蛋解锁方法";
        const chapterTitle = (ch && ch.level && ch.level.chapterName) ? ch.level.chapterName : "本关";
        const unlockedTitles = new Set((archive.notes || []).filter(n => n.unlocked).map(n => n.title));
        btn.onclick = () => {
          safeSound("click");
          openCreEggGuideWarning(chapterTitle, guideItems, unlockedTitles);
        };
        notesHeading.appendChild(btn);
      }
    };
  }

  // --------------------------------------------------------------------------
  // 核心状态与辅助方法
  // --------------------------------------------------------------------------
  StoryCampaign._creHydrateCustomFields = function (level) {
    if (!this.game || !Array.isArray(this.game.players)) return;
    const para = this.game.players[0];
    if (para) {
      // 寄生虫以大型恐龙与林下其他动物为主宿主，不以玩家为主要目标
      para.finalHostId = 1;
      para.intermediateHostIds = [3, 4];
    }
    this.game.players.forEach((p, idx) => {
      const src = level.roster[idx];
      if (!src) return;
      p.maxHp = isPlant(p) ? (src.maxPlantHp || 9) : Math.min(6, src.maxHp || 6);
      if (isPlant(p)) p.maxPlantHp = src.maxPlantHp || 9;
      p.consecMiss = 0;
      p.pendingRepro = false;
      p.reproCd = 0;
      p.noBreedUntilRound = 0;
      p.replacedByAngio = false;
    });
    // 传粉甲虫/泥滩甲虫（5 号位）与古果（6 号位）建立兼性互利共生（分流保持 -0.5）
    if (this.game.players[5] && this.game.players[6]) {
      this.game.players[5].facultativePartnerId = 6;
      this.game.players[6].facultativePartnerId = 5;
    }
  };

  StoryCampaign._creRecordNote = function (level, noteId) {
    if (!noteId) return;
    const ch = getChapterLedger(this.ledger, level.id);
    if (!ch.notes.includes(noteId)) {
      ch.notes.push(noteId);
      saveLedger(this.ledger);
    }
  };

  StoryCampaign._creRecordChoice = function (level, choiceId) {
    if (!choiceId) return;
    const ch = getChapterLedger(this.ledger, level.id);
    if (!ch.choices.includes(choiceId)) {
      ch.choices.push(choiceId);
      saveLedger(this.ledger);
    }
  };

  StoryCampaign._creApplyHp = function (p, delta) {
    if (!p || !p.alive) return 0;
    const before = p.hp;
    const stepDelta = Math.round(Number(delta || 0) * 2) / 2;
    const cap = isPlant(p) ? (p.maxPlantHp || 9) : Math.min(6, p.maxHp || 6);
    p.hp = clampVal(Math.round((p.hp + stepDelta) * 2) / 2, 0, cap);
    if (p.hp <= 0) {
      p.hp = 0;
      p.alive = false;
      if (p.pid === 6 && !p.replacedByAngio) {
        p.exitLabel = "已枯萎";
        p.facultativePartnerId = null;
        if (this.game && this.game.players && this.game.players[5]) {
          this.game.players[5].facultativePartnerId = null;
        }
      }
    }
    return Math.round((p.hp - before) * 2) / 2;
  };

  // 白垩纪哺乳类与鸟类已不再启用【羊膜卵】濒死孵化机制
  StoryCampaign._creCheckAmnioticEgg = async function () {
    return false;
  };

  StoryCampaign._creShowStoryModal = async function (ev) {
    if (!ev || !this.active) return;
    await this._sleep(ev.preDelayMs !== undefined ? ev.preDelayMs : 520);
    if (!this.active) return;
    this._ensureDomScaffold();
    const pages = Array.isArray(ev.pages) && ev.pages.length
      ? ev.pages
      : [{ title: ev.title || "", body: ev.body || "", scienceTitle: ev.scienceTitle, scienceBody: ev.scienceBody }];

    for (let i = 0; i < pages.length; i++) {
      if (!this.active) return;
      const pg = pages[i];
      const isLast = i === pages.length - 1;
      const sciHtml = pg.scienceBody ? buildScienceBoxHtml(pg.scienceTitle || "演化科普", pg.scienceBody, false) : "";
      const bodyHtml = String(pg.body || "").split("\n\n").map(p => `<p class="mt-2.5 text-xs sm:text-sm text-[#e6f0ed] leading-relaxed">${escapeHtml(p)}</p>`).join("");
      const pageTag = pages.length > 1 ? ` · ${i + 1}/${pages.length}` : "";
      await new Promise((resolve) => {
        this._showCinemaHtml(`
          <div class="sc-cinema-stage sc-tri-cinema-scroll">
            ${buildSceneHtml(pg.scene || ev.scene || "cre_bloom")}
            <div class="sc-cinema-body">
              <div class="text-[11px] tracking-[0.14em] text-amber-300">${escapeHtml((pg.badge || ev.badge || "演化纪事") + pageTag)}</div>
              <h2 class="text-lg sm:text-xl text-[#fff5dd] font-serif-title mt-1">${escapeHtml(pg.title || ev.title || "")}</h2>
              ${bodyHtml}
              ${sciHtml}
            </div>
            <div class="sc-cinema-footer flex items-center justify-end">
              <button type="button" id="sc-cre-story-next" class="sc-lobby-btn-primary px-5 py-2 rounded-xl text-sm">${isLast ? "继续" : "下一页"}</button>
            </div>
          </div>
        `);
        const btn = document.getElementById("sc-cre-story-next");
        if (btn) {
          btn.onclick = () => {
            safeSound("click");
            if (isLast) this._hideCinema();
            resolve();
          };
        } else {
          resolve();
        }
      });
    }
  };

  StoryCampaign._creSaveCheckpoint = function (cpKey, label, choiceKey) {
    if (!this.checkpoints) this.checkpoints = {};
    this.checkpoints[cpKey] = {
      key: cpKey,
      label,
      choiceKey: choiceKey || null,
      roundNum: this.game.roundNum,
      players: JSON.parse(JSON.stringify(this.game.players)),
      runState: copyRunState(this.runState),
      currentEvent: this.game.currentEvent,
      currentEventDesc: this.game.currentEventDesc
    };
  };

  StoryCampaign._creTriggerFailure = function (level, noteId, retryMode) {
    if (!this.active) return;
    this.active = false;
    this._creRunSeq = (this._creRunSeq || 0) + 1;
    if (this.game) {
      this.game.myPrompt = null;
      this.game.phase = "ai";
      this.game.activePid = null;
    }
    safeSound("death");
    this._creRecordNote(level, noteId);
    const note = (level.archiveNotes || []).find(n => n.id === noteId) || {
      id: noteId,
      title: "演化中断",
      text: "你的血脉在白垩纪的剧烈波动中遗憾中断。"
    };
    this._showFailureScreen({
      kicker: `${level.chapterName} · 演化观察记录`,
      title: note.title,
      body: note.text,
      noteId: note.id
    }, retryMode || {});
  };

  StoryCampaign._creTriggerVictory = async function (level) {
    if (!this.active) return;
    this.active = false;
    this._creRunSeq = (this._creRunSeq || 0) + 1;
    if (this.game) {
      this.game.myPrompt = null;
      this.game.phase = "ai";
      this.game.activePid = null;
    }
    safeSound("win");
    const ch = getChapterLedger(this.ledger, level.id);
    ch.cleared = true;
    saveLedger(this.ledger);
    if (typeof this._refreshLobbyChapters === "function") this._refreshLobbyChapters();

    const rs = this.runState || {};
    const isMam = level.id === "cretaceous_mammal";
    const angioCount = [6, 7, 8].filter(pid => {
      const pl = this.game.players[pid];
      return pl && pl.alive && pl.taxonomicGroup === "被子植物";
    }).length;
    const statsHtml = `
      <div class="sc-cre-scoreboard" aria-label="本局演化战报">
        <div class="sc-cre-score-cell">
          <span class="sc-cre-score-label">${isMam ? "破坏恐龙繁育" : "播撒先锋种子"}</span>
          <span class="sc-cre-score-val">${isMam ? (rs.creRaidsSucceeded || 0) : (rs.creSeedsSown || 0)} 次</span>
        </div>
        <div class="sc-cre-score-cell">
          <span class="sc-cre-score-label">化解掠食者扑杀</span>
          <span class="sc-cre-score-val">${rs.creHuntsSurvived || 0} 次</span>
        </div>
        <div class="sc-cre-score-cell">
          <span class="sc-cre-score-label">新生被子植物</span>
          <span class="sc-cre-score-val">${angioCount}/3 株</span>
        </div>
      </div>
    `;

    const v = level.victory;
    const pages = Array.isArray(v.pages) && v.pages.length
      ? v.pages
      : [{ title: v.title || "", body: v.body || "", scienceTitle: v.scienceTitle, scienceBody: v.scienceBody }];
    this._ensureDomScaffold();

    for (let i = 0; i < pages.length; i++) {
      const pg = pages[i];
      const isLast = i === pages.length - 1;
      const sciHtml = pg.scienceBody ? buildScienceBoxHtml(pg.scienceTitle || "演化史科普", pg.scienceBody, false) : "";
      const bodyHtml = String(pg.body || "").split("\n\n").map(p => `<p class="mt-2.5 text-xs sm:text-sm text-[#e6f0ed] leading-relaxed">${escapeHtml(p)}</p>`).join("");
      const footerHtml = isLast
        ? `
          <button type="button" id="sc-cre-win-ledger" class="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-amber-100 text-xs sm:text-sm transition">📜 查看演化日志</button>
          <button type="button" id="sc-cre-win-exit" class="sc-lobby-btn-primary px-5 py-2 rounded-xl text-sm">返回大厅</button>
        `
        : `<button type="button" id="sc-cre-win-next" class="sc-lobby-btn-primary px-5 py-2 rounded-xl text-sm">继续（${i + 1}/${pages.length}）</button>`;

      await new Promise((resolve) => {
        this._showCinemaHtml(`
          <div class="sc-cinema-stage sc-tri-cinema-scroll">
            ${buildSceneHtml(v.scene || "cre_dawn")}
            <div class="sc-cinema-body">
              <div class="text-[11px] tracking-[0.14em] text-amber-300">${escapeHtml(v.era || "")}${pages.length > 1 ? ` · ${i + 1}/${pages.length}` : ""}</div>
              <h2 class="text-xl sm:text-2xl text-[#fff5dd] font-serif-title mt-1">${escapeHtml(pg.title || v.title || "")}</h2>
              ${i === 0 ? statsHtml : ""}
              ${bodyHtml}
              ${sciHtml}
            </div>
            <div class="sc-cinema-footer flex flex-wrap items-center justify-end gap-2">
              ${footerHtml}
            </div>
          </div>
        `);
        if (isLast) {
          const ledgerBtn = document.getElementById("sc-cre-win-ledger");
          if (ledgerBtn) ledgerBtn.onclick = () => { safeSound("click"); this.exit(); this.openLedger(level.id); resolve(); };
          const exitBtn = document.getElementById("sc-cre-win-exit");
          if (exitBtn) exitBtn.onclick = () => { safeSound("click"); this.exit(); resolve(); };
          if (!ledgerBtn && !exitBtn) resolve();
        } else {
          const nextBtn = document.getElementById("sc-cre-win-next");
          if (nextBtn) nextBtn.onclick = () => { safeSound("click"); resolve(); };
          else resolve();
        }
      });
    }
  };

  StoryCampaign._creTriggerOutcome = async function (level) {
    const miracle = resolveCreMiracle(level, this.runState);
    if (!miracle) {
      await this._creTriggerVictory(level);
      return;
    }
    if (!this.active) return;
    this.active = false;
    this._creRunSeq = (this._creRunSeq || 0) + 1;
    if (this.game) {
      this.game.myPrompt = null;
      this.game.phase = "ai";
      this.game.activePid = null;
    }
    safeSound("win");
    const ch = getChapterLedger(this.ledger, level.id);
    if (!Array.isArray(ch.miracles)) ch.miracles = [];
    if (!ch.miracles.includes(miracle.id)) {
      ch.miracles.push(miracle.id);
      saveLedger(this.ledger);
    }
    if (typeof this._showMiracleVictoryScreen === "function") {
      this._showMiracleVictoryScreen(miracle, {
        chapterId: level.id,
        scene: "cre_dawn",
        onLedger: () => { this.exit(); this.openLedger(level.id); },
        onExit: () => { this.exit(); }
      });
    }
  };

  // --------------------------------------------------------------------------
  // 演化三选一弹窗与即死彩蛋严格停机
  // --------------------------------------------------------------------------
  StoryCampaign._creApplyChoiceOutcome = function (level, qKey, opt) {
    const me = this.game.players[level.playerPid];
    const rs = this.runState;
    const isMam = level.id === "cretaceous_mammal";
    rs.creChoices[qKey] = opt.key;

    if (opt.role !== "correct") {
      this._creRecordChoice(level, `${qKey}_${opt.key}`);
      if (!rs.creFirstWrongCp && opt.role === "wrong") {
        rs.creFirstWrongCp = level.choices[qKey].checkpointKey;
      }
    }

    if (opt.role === "egg") {
      rs.creEggCp = level.choices[qKey].checkpointKey;
      if (me) {
        me.hp = 0;
        me.alive = false;
      }
      this.active = false;
      this._creRunSeq = (this._creRunSeq || 0) + 1;
      if (this.game) {
        this.game.myPrompt = null;
        this.game.phase = "ai";
        this.game.activePid = null;
      }
      safeSound("death");
      this._creRecordNote(level, opt.noteId);
      this._pushState(false);
      this._showFailureScreen({
        kicker: `演化彩蛋 · ${level.choices[qKey].era}`,
        title: opt.deathTitle || opt.label,
        body: opt.deathBody || "",
        scienceTitle: opt.scienceTitle || "",
        scienceBody: opt.scienceBody || "",
        noteId: opt.noteId
      }, { creEggCp: rs.creEggCp });
      return "egg";
    }

    if (me && Array.isArray(me.traits)) {
      if (!me.traits.some(t => t && (t.id === opt.traitId || t.name === opt.name))) {
        me.traits.push({ id: opt.traitId, name: opt.name, desc: opt.desc });
      }
    }

    if (isMam) {
      if (qKey === "q1") { rs.creHuddle = (opt.key === "C"); rs.creLoneAttack = (opt.key === "B"); }
      if (qKey === "q2") { rs.creCortexRaid = (opt.key === "B"); rs.creDeepTorpor = (opt.key === "A"); }
      if (qKey === "q3") { rs.creFastGen = (opt.key === "C"); rs.creHeavyFetus = (opt.key === "A"); }
      if (qKey === "q4") { rs.creDaylight = (opt.key === "B"); rs.creSubterranean = (opt.key === "C"); }
    } else {
      if (qKey === "q1") { rs.creCanRelocate = (opt.key === "C"); rs.creCanopyHold = (opt.key === "A"); }
      if (qKey === "q2") { rs.creFastGrowth = (opt.key === "C"); rs.creSlowPrecocial = (opt.key === "B"); }
      if (qKey === "q3") { rs.creSeedDispersal = (opt.key === "B"); rs.creMarineScavenge = (opt.key === "A"); }
      if (qKey === "q4") { rs.creSmallRadiate = (opt.key === "A"); rs.creTerrorBird = (opt.key === "C"); }
    }
    return opt.role;
  };

  StoryCampaign._creRunChoice = async function (level, qKey) {
    const q = level.choices[qKey];
    if (!q || !this.active) return false;
    await this._sleep(520);
    if (!this.active) return false;
    this._creSaveCheckpoint(q.checkpointKey, q.checkpointLabel, qKey);
    this.game.myPrompt = null;
    this.game.phase = "ai";
    this.game.activePid = null;
    this._pushState(false);

    const sceneKey = this.runState.crePostImpact
      ? (level.id === "cretaceous_mammal" ? "cre_ash" : (this.runState.creZone === "oasis" ? "cre_oasis" : "cre_polar"))
      : (level.id === "cretaceous_mammal" ? "cre_bloom" : "cre_coast");

    this._ensureDomScaffold();
    const pickedOpt = await new Promise((resolve) => {
      const optionsHtml = q.options.map(opt => buildChoiceOptionHtml(opt, "data-cre-opt")).join("");
      this._showCinemaHtml(`
        <div class="sc-cinema-stage sc-tri-cinema-scroll">
          ${buildSceneHtml(sceneKey)}
          <div class="sc-cinema-body">
            <div class="text-[11px] tracking-[0.14em] text-amber-300">${escapeHtml(q.era)}</div>
            <h2 class="text-lg sm:text-xl text-[#fff5dd] font-serif-title mt-1">${escapeHtml(q.title)}</h2>
            <p class="mt-2 text-xs sm:text-sm text-[#e6f0ed] leading-relaxed">${escapeHtml(q.prompt)}</p>
            <div class="mt-3 space-y-2.5">${optionsHtml}</div>
          </div>
        </div>
      `);
      document.querySelectorAll("[data-cre-opt]").forEach(btn => {
        btn.onclick = () => {
          safeSound("click");
          const k = btn.getAttribute("data-cre-opt");
          const found = q.options.find(o => o.key === k);
          if (!found) return;
          if (found.role === "egg") {
            this._creApplyChoiceOutcome(level, qKey, found);
            resolve(null);
            return;
          }
          this._creApplyChoiceOutcome(level, qKey, found);
          const sciHtml = found.scienceBody ? buildScienceBoxHtml(found.scienceTitle || "演化科普", found.scienceBody, false) : "";
          this._showCinemaHtml(`
            <div class="sc-cinema-stage sc-tri-cinema-scroll">
              ${buildSceneHtml(sceneKey)}
              <div class="sc-cinema-body">
                <div class="text-[11px] tracking-[0.14em] text-amber-300">演化特征 【${escapeHtml(found.name)}】</div>
                <h2 class="text-lg sm:text-xl text-[#fff5dd] font-serif-title mt-1">${escapeHtml(found.resultTitle || found.name)}</h2>
                <p class="mt-2.5 text-xs sm:text-sm text-[#e6f0ed] leading-relaxed whitespace-pre-line">${escapeHtml(found.resultBody || "")}</p>
                ${sciHtml}
              </div>
              <div class="sc-cinema-footer flex items-center justify-end">
                <button type="button" id="sc-cre-opt-ok" class="sc-lobby-btn-primary px-5 py-2 rounded-xl text-sm">返回对局</button>
              </div>
            </div>
          `);
          const okBtn = document.getElementById("sc-cre-opt-ok");
          if (okBtn) {
            okBtn.onclick = () => {
              safeSound("click");
              this._hideCinema();
              this._pushState(true);
              resolve(found);
            };
          } else {
            resolve(found);
          }
        };
      });
    });

    return Boolean(pickedOpt && this.active);
  };

  // --------------------------------------------------------------------------
  // 恐龙三代替补（同步更新精准白垩纪分类）
  // --------------------------------------------------------------------------
  StoryCampaign._creSpawnDinoWave = function (level, waveIdx) {
    const rs = this.runState;
    const carnSpec = level.dinosaurWaves.carnivore[waveIdx - 1];
    const herbSpec = level.dinosaurWaves.herbivore[waveIdx - 1];
    rs.creDinoWave = waveIdx;
    rs.crePsychWarTargetPid = null;
    rs.crePsychWarBlockedPid = null;

    if (carnSpec && this.game.players[1]) {
      const p1 = this.game.players[1];
      p1.name = carnSpec.name;
      p1.species = carnSpec.species;
      p1.emoji = carnSpec.emoji;
      p1.taxonomicGroup = carnSpec.taxonomicGroup || p1.taxonomicGroup;
      p1.hp = carnSpec.hp;
      p1.maxHp = 6;
      p1.alive = true;
      p1.exitLabel = null;
      p1.talent = carnSpec.talent;
      p1.pendingRepro = false;
      p1.reproCd = 0;
      p1.consecMiss = 0;
      p1.noBreedUntilRound = 0;
    }
    if (herbSpec && this.game.players[3]) {
      const p3 = this.game.players[3];
      p3.name = herbSpec.name;
      p3.species = herbSpec.species;
      p3.emoji = herbSpec.emoji;
      p3.taxonomicGroup = herbSpec.taxonomicGroup || p3.taxonomicGroup;
      p3.hp = herbSpec.hp;
      p3.maxHp = 6;
      p3.alive = true;
      p3.exitLabel = null;
      p3.talent = herbSpec.talent;
      p3.pendingRepro = false;
      p3.reproCd = 0;
      p3.consecMiss = 0;
      p3.noBreedUntilRound = 0;
    }
  };

  StoryCampaign._creResolveDinoDeathNote = function (level) {
    const rs = this.runState;
    const isMam = level.id === "cretaceous_mammal";
    if (!rs.crePostImpact) return isMam ? "cm_provoke_trex" : "cb_provoke_ptero";
    if (rs.creDinoWave === 1) return isMam ? "cm_trex_scavenge" : "cb_ptero_scavenge";
    if (rs.creDinoWave === 2) return isMam ? "cm_troodon_hunt" : "cb_polar_raptor";
    return isMam ? "cm_dromaeo_last" : "cb_island_rex";
  };

  // --------------------------------------------------------------------------
  // 被食肉恐龙/翼龙直接捕食时的交互响应（鸟类飞行 / 防御 / 绝地反击解锁心理战）
  // --------------------------------------------------------------------------
  StoryCampaign._creHandlePredationOnPlayer = async function (level, attacker, runSeq) {
    const isStale = () => !this.active || runSeq !== this._creRunSeq;
    const me = this.game.players[level.playerPid];
    const rs = this.runState;
    const isMam = level.id === "cretaceous_mammal";
    if (!me || !me.alive || !attacker || !attacker.alive || isStale()) return;

    // 鸟类被动技能：遭遇捕食最先判定飞行（25% 概率飞离免伤；演化陆行巨型骇鸟后失去飞行）
    if (!isMam && !rs.creTerrorBird) {
      let flyProb = 0.25;
      if (rs.creCanopyHold) flyProb = 0.32;
      if (Math.random() < flyProb) {
        rs.creHuntsSurvived = (rs.creHuntsSurvived || 0) + 1;
        attacker.consecMiss = (attacker.consecMiss || 0) + 1;
        this._emitAction(me.pid, attacker.pid, "defense", "wind", "振翅飞离", "bird_fly");
        this._addLog(`🕊️ ${attacker.name}向你扑杀而来，你抢先振翅飞离，毫发无伤！`, "good");
        this._pushState(false);
        await this._sleep(420);
        return;
      }
    }

    // 对齐奥陶纪与寒武纪样式：防御 / 绝地反击（严格-2）/ 不操作
    const psychSkillName = isMam ? "心理战" : "假伤诱敌";
    const alreadyUnlockedPsych = Boolean(rs.crePsychUnlockedNames && rs.crePsychUnlockedNames[attacker.name]);
    const counterLabel = alreadyUnlockedPsych
      ? "💥 绝地反击 (自身-2,对方血量不变)"
      : `💥 绝地反击 (自身-2,对方血量不变,解锁${psychSkillName})`;

    this.game.phase = "player";
    this.game.activePid = me.pid;
    this._pushState(false);
    const resp = await this._waitPrompt({
      pid: me.pid,
      kind: "modal",
      icon: "⚔️",
      title: `${me.name} 遭到 ${attacker.name} 捕食！`,
      desc: `当前血量：${fmtHp(me.hp)}（基础伤害 1）\n请选择你的被动响应：`,
      options: [
        { label: "🛡️ 防御 (25%免伤/50%-1/25%-2)", value: "defend", primary: true },
        { label: counterLabel, value: "desperate", danger: true },
        { label: "不操作 (承受基础伤害)", value: "none" }
      ]
    });
    this.game.myPrompt = null;
    this.game.phase = "ai";
    this._pushState(false);
    if (isStale() || !me.alive) return;

    const pick = resp && typeof resp === "object" ? (resp.value || resp.type) : resp;

    if (pick === "none") {
      this._creApplyHp(me, -1);
      this._creApplyHp(attacker, 1);
      attacker.consecMiss = 0;
      rs.creHuntsSurvived = (rs.creHuntsSurvived || 0) + 1;
      this._emitPredation(attacker.pid, me.pid, "捕食-1", "attack");
      this._addLog(`🦖 你选择不操作，承受了${attacker.name}的基础捕食伤害（你 -1 血，对方 +1 血）。`, "dmg");
      this._pushState(false);
      await this._sleep(380);
      if (!me.alive) {
        this._creTriggerFailure(level, this._creResolveDinoDeathNote(level));
        return;
      }
      return;
    }

    if (pick === "desperate") {
      // 严格对齐原版规则：绝地反击固定自身 -2，对方血量不变，永久解锁针对该食肉动物的心理战/假伤诱敌
      const dmg = 2;
      this._creApplyHp(me, -dmg);
      attacker.consecMiss = (attacker.consecMiss || 0) + 1;
      if (!rs.crePsychUnlockedNames) rs.crePsychUnlockedNames = {};
      const firstUnlock = !rs.crePsychUnlockedNames[attacker.name];
      rs.crePsychUnlockedNames[attacker.name] = true;
      rs.creHuntsSurvived = (rs.creHuntsSurvived || 0) + 1;
      this._emitAction(me.pid, attacker.pid, "attack", "sword", "💥 绝地反击！", "desperate_counter");
      this._addLog(
        firstUnlock
          ? `💥 你对${attacker.name}发动绝地反击（你 -2 血，对方血量不变），从此解锁针对它的${psychSkillName}！`
          : `💥 你对${attacker.name}发动绝地反击（你 -2 血，对方血量不变）！`,
        "warn"
      );
      this._pushState(false);
      await this._sleep(420);
      if (!me.alive) {
        this._creTriggerFailure(level, this._creResolveDinoDeathNote(level));
        return;
      }
      if (!isMam && !rs.creFeignedInjuryShown && level.storyEvents && level.storyEvents.feignedInjuryFirst) {
        rs.creFeignedInjuryShown = true;
        await this._creShowStoryModal({ ...level.storyEvents.feignedInjuryFirst, preDelayMs: 360 });
      }
      return;
    }

    // 防御结算（基础 25% 免伤 / 50% -1 / 25% -2，进化特征可微调）
    let dodgeProb = 0.25;
    if (isMam && rs.creHuddle) dodgeProb += 0.10;
    if (isMam && rs.creCorridorLevel >= 1) dodgeProb += 0.09 * rs.creCorridorLevel;
    if (!isMam && rs.creCanopyHold) dodgeProb += 0.10;
    if (!isMam && rs.creSmallRadiate && rs.creDinoWave === 3) dodgeProb += 0.10;
    if (!isMam && rs.creTerrorBird) dodgeProb = 0.15;

    const roll = Math.random();
    if (roll < dodgeProb) {
      attacker.consecMiss = (attacker.consecMiss || 0) + 1;
      rs.creHuntsSurvived = (rs.creHuntsSurvived || 0) + 1;
      this._emitAction(me.pid, attacker.pid, "defense", "shield", "防御脱身", "defend");
      this._addLog(`🛡️ 你敏捷防御，成功避开了${attacker.name}的扑杀（对方捕食失败）！`, "good");
    } else {
      let dmg = roll < (dodgeProb + 0.55) ? 1 : 2;
      if ((isMam && rs.creHeavyFetus && rs.creDinoWave === 2) || (!isMam && rs.creSlowPrecocial && rs.creDinoWave === 1)) dmg = Math.max(0.5, dmg - 0.5);
      if (isMam && rs.creHuddle && rs.creCorridorLevel >= 2 && rs.crePostImpact && dmg >= 2) dmg = 1;
      else if (isMam && rs.creCorridorLevel >= 2 && rs.crePostImpact && dmg >= 2) dmg -= 0.5;
      if (!isMam && rs.creTerrorBird && rs.creDinoWave === 3) dmg = Math.min(3, dmg + 1);
      this._creApplyHp(me, -dmg);
      this._creApplyHp(attacker, 1);
      attacker.consecMiss = 0;
      rs.creHuntsSurvived = (rs.creHuntsSurvived || 0) + 1;
      this._emitPredation(attacker.pid, me.pid, `捕食-${fmtHp(dmg)}`, "attack");
      this._addLog(`🦖 ${attacker.name}突破防御对你造成 -${fmtHp(dmg)} 血（对方 +1 血）！`, "dmg");
      this._pushState(false);
      await this._sleep(380);
      if (!me.alive) {
        this._creTriggerFailure(level, this._creResolveDinoDeathNote(level));
        return;
      }
      await this._creCheckAmnioticEgg(level);
    }
    this._pushState(false);
    await this._sleep(320);
  };

  // --------------------------------------------------------------------------
  // 玩家回合行动循环（严格对齐规则与音效：繁殖 / 迁徙 / 夜袭独占 / 跨区转场 / 捕食 / 心理战 / 潜行伏击）
  // --------------------------------------------------------------------------
  StoryCampaign._creRunPlayerTurn = async function (level, runSeq) {
    const isStale = () => !this.active || runSeq !== this._creRunSeq;
    const me = this.game.players[level.playerPid];
    const rs = this.runState;
    const r = this.game.roundNum;
    const isMam = level.id === "cretaceous_mammal";
    if (!me || !me.alive || isStale()) return { fedThisTurn: false };

    let fedThisTurn = false;
    let skipMainActions = false;
    rs.creMigrateSkipParasite = false;

// 玩家繁殖已提前至回合最开始时统一结算

    // 冷却递减
    if ((rs.creReproCd || 0) > 0) rs.creReproCd -= 1;
    if ((rs.creMigrateCd || 0) > 0) rs.creMigrateCd -= 1;
    if ((rs.crePsychWarCd || 0) > 0) rs.crePsychWarCd -= 1;

    this.game.activePid = me.pid;
    const para = this.game.players[0];
    const isParasitized = Boolean(para && para.alive && (para.finalHostId === me.pid || (para.intermediateHostIds || []).includes(me.pid)));

    // 仅在明确告知过玩家的演化特征解锁后，繁殖回血才由 +2 提升至 +2.5
    const reproHealAmt = (isMam && rs.creFastGen) || (!isMam && rs.creFastGrowth) ? 2.5 : 2;
    const reproCdBase = 3;
    const canRepro = (rs.creReproCd || 0) <= 0;
    const canMigrate = (rs.creMigrateCd || 0) <= 0;

    // 9a 哺乳线：夜袭恐龙产卵地仅在 R13 剧情告知后、且场上有恐龙正在繁殖时才可点击！
    const p1 = this.game.players[1];
    const p3 = this.game.players[3];
    const breedingDinos = [p1, p3].filter(d => d && d.alive && d.pendingRepro);
    const canNightRaid = isMam && rs.creCortexRaid && rs.creWinterModalDone && breedingDinos.length > 0;

    // 9b 鸟类线：携种播撒移至开局独占栏（放弃本回合其余操作、不回血；第二次转场前最多播撒 1 次，抵达绿洲/R23后解锁剩余 2 次；满 3 株植物时隐藏）
    const alivePlantCount = [6, 7, 8].filter(pid => this.game.players[pid] && this.game.players[pid].alive).length;
    const hasEmptyPlantSlot = alivePlantCount < 3;
    const sowCap = (rs.creZone === "oasis" || r >= 24) ? 3 : 1;
    const canSowSeedsOpening = !isMam && rs.creSeedDispersal && !rs.creTerrorBird && rs.crePostImpact && hasEmptyPlantSlot && !rs.crePendingSeedSow && (rs.creSeedsSown || 0) < sowCap;

    // 9b 鸟类线独立跨区转场按钮（首次可点、轮到玩家操作那一刻弹出环境暗示页）
    const canRelocPolar = !isMam && rs.creCanRelocate && rs.crePostImpact && !rs.creTerrorBird && rs.creZone === "coast" && r >= 14;
    const canRelocOasis = !isMam && rs.creCanRelocate && rs.crePostImpact && !rs.creTerrorBird && rs.creZone !== "oasis" && r >= 23;
    if (canRelocPolar && !rs.creRelocPolarHintShown && level.storyEvents && level.storyEvents.relocPolarHint) {
      rs.creRelocPolarHintShown = true;
      await this._creShowStoryModal({ ...level.storyEvents.relocPolarHint, preDelayMs: 300 });
      if (isStale() || !me.alive) return { fedThisTurn };
    }
    if (canRelocOasis && !rs.creRelocOasisHintShown && level.storyEvents && level.storyEvents.relocOasisHint) {
      rs.creRelocOasisHintShown = true;
      await this._creShowStoryModal({ ...level.storyEvents.relocOasisHint, preDelayMs: 300 });
      if (isStale() || !me.alive) return { fedThisTurn };
    }

    // 阶段 A：开局抉择（繁殖 / 迁徙 / 夜袭产卵地 / 携种播撒 / 跨区转场 / 进入本回合行动）
    if (canRepro || canMigrate || canNightRaid || canSowSeedsOpening || canRelocPolar || canRelocOasis) {
      const openingOpts = [];
      if (canRepro) {
        openingOpts.push({
          value: "reproduce",
          label: `繁殖（下回合 +${fmtHp(reproHealAmt)} 血）`,
          color: "emerald",
          tip: `放弃本回合其余主动操作，下回合开始时回复 ${fmtHp(reproHealAmt)} 点血量（${reproCdBase} 回合冷却）。`
        });
      }
      if (canMigrate) {
        openingOpts.push({
          value: "migrate",
          label: `🏃 迁徙（防新寄生${isParasitized ? "且+1血" : ""}）`,
          color: "sky",
          tip: "放弃本回合其余主动操作，下回合免受寄生虫新锁定；若已被寄生则下回合免吸血并恢复 1 点血量（3 回合冷却）。"
        });
      }
      if (canNightRaid) {
        const raidTarget = breedingDinos[0];
        openingOpts.push({
          value: "raid_nest",
          label: `🌙 夜袭${raidTarget.name}产卵地（破坏繁殖）`,
          color: "amber",
          tip: `放弃本回合其余操作，趁夜潜入正在繁殖的${raidTarget.name}产卵地，得手可大幅削减其下回合繁殖回血并掠食 +1 血！`
        });
      }
      if (canSowSeedsOpening) {
        openingOpts.push({
          value: "disperse_seeds",
          label: "🌱 携种播撒（下回合萌发新被子植物）",
          color: "emerald",
          tip: "放弃本回合其余主动操作（不回复血量），将硬壳种子播向空缺焦土，下回合将萌发一株全新被子植物。"
        });
      }
      if (canRelocPolar) {
        openingOpts.push({
          value: "relocate_polar",
          label: "🧭 跨区转场 · 飞赴高纬避难所",
          color: "amber",
          tip: "生境转移专属行动：借地磁导航飞离酸雨海岸，进入高纬极夜避难所，随后仍可继续本回合行动。"
        });
      }
      if (canRelocOasis) {
        openingOpts.push({
          value: "relocate_oasis",
          label: "🧭 跨区转场 · 空降火山绿洲",
          color: "amber",
          tip: "生境转移专属行动：借地磁导航飞赴阳光率先透出的火山海岸绿洲，随后仍可继续本回合行动。"
        });
      }
      openingOpts.push({
        value: "skip",
        label: "进入本回合行动",
        color: "default",
        tip: "直接进入本回合常规捕食与策略行动。"
      });

      this.game.phase = "player";
      this._pushState(false);
      const startRes = await this._waitPrompt({
        pid: me.pid,
        kind: "opening",
        title: `第 ${r}/${level.maxRounds} 回合 ${me.name}（开局抉择）`,
        options: openingOpts
      });
      this.game.myPrompt = null;
      this._pushState(false);
      if (isStale() || !me.alive) return { fedThisTurn };

      const startPick = startRes && typeof startRes === "object" ? (startRes.value || startRes.type) : startRes;
      if (startPick === "reproduce" && canRepro) {
        rs.crePendingRepro = true;
        rs.crePendingReproAmt = reproHealAmt;
        rs.creReproCd = reproCdBase;
        skipMainActions = true;
        // 贯通两段地下廊道后，繁殖守巢期间可就近取食廊道腐殖虫源，避免繁殖当回合累计饥饿
        if (isMam && (rs.creCorridorLevel || 0) >= 2) fedThisTurn = true;
        this._addLog(`🌱 你选择执行繁殖，下回合开始时将恢复 +${fmtHp(reproHealAmt)} 血量。`, "heal");
        this._emitAction(me.pid, me.pid, "heal", "cross", `繁殖 (+${fmtHp(reproHealAmt)})`, "reproduce");
        this._pushState(false);
        await this._sleep(360);
      } else if (startPick === "migrate" && canMigrate) {
        rs.creMigrateCd = 3;
        me.migrateImmuneUntilRound = r + 1;
        rs.creMigrateSkipParasite = true;
        skipMainActions = true;
        if (para && para.alive) {
          para.intermediateHostIds = (para.intermediateHostIds || []).filter(id => id !== me.pid);
          if (!para.intermediateHostIds.length) para.intermediateHostIds = [4];
        }
        if (isParasitized) {
          const healed = this._creApplyHp(me, 1);
          this._addLog(`🏃 你发动迁徙甩开寄生虫，下回合免疫新锁定并恢复 +${fmtHp(healed)} 点血量。`, "heal");
          this._emitAction(me.pid, me.pid, "heal", "shield", `迁徙+${fmtHp(healed)}`, "migrate");
        } else {
          this._addLog("🏃 你发动迁徙转移栖息点，下回合免受寄生虫新锁定。", "info");
          this._emitAction(me.pid, me.pid, "heal", "shield", "迁徙避虫", "migrate");
        }
        this._pushState(false);
        await this._sleep(360);
      } else if (startPick === "raid_nest" && canNightRaid) {
        skipMainActions = true;
        const target = breedingDinos[0];
        const isBreedingNow = Boolean(target && target.pendingRepro);
        // 小保底：连续失败两次，下一次必定成功！
        let successProb = (rs.creRaidFailStreak || 0) >= 2 ? 1.0 : 0.70;
        if (successProb < 1.0 && rs.creFastGen) successProb += 0.10;
        if (successProb < 1.0 && rs.creCorridorLevel >= 2) successProb += 0.06;

        if (Math.random() < successProb) {
          rs.creRaidFailStreak = 0;
          rs.creRaidsSucceeded = (rs.creRaidsSucceeded || 0) + 1;
          this._creApplyHp(me, 1);
          fedThisTurn = true;
          if (isBreedingNow) {
            target.pendingRepro = false;
            target.sabotagedReproAmt = rs.creFastGen ? 0 : 0.5;
            target.noBreedUntilRound = r + 2;
            this._emitPredation(me.pid, target.pid, "破卵得手+1", "attack");
            this._addLog(
              rs.creFastGen
                ? `🌙 你趁夜潜入${target.name}产卵地，彻底破坏了它的本轮繁殖（原 +2 血被压至 0），并掠取卵液恢复 +1 血！`
                : `🌙 你趁夜潜入${target.name}产卵地，重挫了它的本轮繁殖（原 +2 血降至 +0.5 血），并掠取营养恢复 +1 血！`,
              "good"
            );
          } else {
            this._creApplyHp(target, -0.5);
            target.noBreedUntilRound = r + 2;
            this._emitPredation(me.pid, target.pid, "夜袭巢穴-0.5", "attack");
            this._addLog(`🌙 你趁夜袭扰了${target.name}的产卵地（对方 -0.5 血且短期难以繁殖），顺手觅食恢复 +1 血！`, "good");
          }
          this._pushState(false);
          await this._sleep(380);
        } else {
          rs.creRaidFailStreak = (rs.creRaidFailStreak || 0) + 1;
          const selfDmg = rs.creHeavyFetus ? 0.5 : 1;
          this._creApplyHp(me, -selfDmg);
          this._emitPredation(target.pid, me.pid, `守巢反击-${fmtHp(selfDmg)}`, "attack");
          this._addLog(`⚔️ 夜袭${target.name}产卵地时惊动守巢恐龙，遭猛烈反击 -${fmtHp(selfDmg)} 血！`, "dmg");
          this._pushState(false);
          await this._sleep(420);
          if (!me.alive) {
            this._creTriggerFailure(level, "cm_raid_backfire");
            return { fedThisTurn };
          }
          if (target.name === "伤齿龙" && !rs.creTroodonRaidDetectedShown && level.storyEvents && level.storyEvents.troodonRaidDetectedFirst) {
            rs.creTroodonRaidDetectedShown = true;
            await this._creShowStoryModal({ ...level.storyEvents.troodonRaidDetectedFirst, preDelayMs: 360 });
            if (isStale()) return { fedThisTurn };
          } else if (!rs.creRaidDetectedShown && level.storyEvents && level.storyEvents.raidDetectedFirst) {
            rs.creRaidDetectedShown = true;
            await this._creShowStoryModal({ ...level.storyEvents.raidDetectedFirst, preDelayMs: 360 });
            if (isStale()) return { fedThisTurn };
          }
        }
      } else if (startPick === "disperse_seeds" && canSowSeedsOpening) {
        skipMainActions = true;
        rs.crePendingSeedSow = true;
        rs.creSeedsSown = (rs.creSeedsSown || 0) + 1;
        this._emitAction(me.pid, me.pid, "heal", "leaf", "播撒种子", "migrate");
        this._addLog("🌱 你放弃本回合其余行动，迎风将硬壳被子植物种子播撒到空缺焦土，静待下回合破土萌发！", "good");
        this._pushState(false);
        await this._sleep(380);
      } else if (startPick === "relocate_polar" && canRelocPolar) {
        rs.creZone = "polar";
        setCreBodyTone("sc-cre-body-polar");
        this.game.currentEvent = "生境切换 · 高纬极夜避难所";
        this.game.currentEventDesc = "跨越千里酸雨云带抵达寒地雪岸，海岸酸雨消散，极地生物群落现身。";
        // 真正切换场上局势：提前遭遇高纬极地生态群落并刷新寒岸泥滩甲虫
        if (rs.creDinoWave < 2) this._creSpawnDinoWave(level, 2);
        const p5 = this.game.players[5];
        if (p5) { p5.alive = true; p5.exitLabel = null; p5.hp = Math.max(p5.hp, 4); }
        this._emitBanner("era", "抵达高纬极夜避难所", "跨越酸雨死区，落脚寒地雪岸", "海岸剧毒酸雨消散 · 极地驰龙与极地反鸟盘踞此地");
        this._emitAction(me.pid, me.pid, "heal", "wind", "跨区转场", "migrate");
        this._addLog("🧭 你跨越千里酸雨云带抵达高纬极夜避难所！海岸酸雨消散，雪岸上盘踞着披羽的极地驰龙与极地反鸟。", "good");
        this._pushState(true);
        await this._sleep(520);
      } else if (startPick === "relocate_oasis" && canRelocOasis) {
        rs.creZone = "oasis";
        setCreBodyTone("sc-cre-body-oasis");
        this.game.currentEvent = "生境切换 · 火山海岸绿洲";
        this.game.currentEventDesc = "空降阳光初透的暖灰火山岛，旧世孤岛恐龙困守于此，焦土正待先锋种子唤醒。";
        if (rs.creDinoWave < 3) this._creSpawnDinoWave(level, 3);
        const p5 = this.game.players[5];
        if (p5) { p5.alive = true; p5.exitLabel = null; p5.hp = Math.max(p5.hp, 4.5); }
        this._emitBanner("era", "空降火山海岸绿洲", "暖风拂过火山灰坡，阳光率先裂云", "极夜严寒退去 · 孤岛矮暴龙现身 · 焦土宜于播撒新种");
        this._emitAction(me.pid, me.pid, "heal", "wind", "空降绿洲", "migrate");
        this._addLog("🧭 你空降阳光率先穿透云层的火山海岸绿洲！极夜严寒散去，孤岛矮暴龙与矮化鸟脚类映入眼帘。", "good");
        this._pushState(true);
        await this._sleep(520);
      }
    }

    if (skipMainActions || isStale() || !me.alive) return { fedThisTurn };

    // 阶段 B：主行动阶段（最多 2 次操作）
    let actionsLeft = 2;
    let usedPred = false;
    let usedComp = false;
    let usedSpecial = false;

    while (actionsLeft > 0 && me.alive && !isStale()) {
      const c1 = this.game.players[1];
      const p5 = this.game.players[5];
      const p6 = this.game.players[6];
      const p7 = this.game.players[7];
      const p8 = this.game.players[8];

      const preyPids = (p5 && p5.alive) ? [5] : [];
      const sweptPid = rs.creSweptPlantPid;
      const plantFeedPids = [];
      for (const pl of [p6, p7, p8]) {
        if (!pl || !pl.alive) continue;
        if (pl.pid === sweptPid) continue; // 本回合被多瘤齿兽扫荡或反鸟封锁的植物无法采食
        const canEatThis =
          pl.taxonomicGroup === "被子植物"
            ? true
            : (rs.creFernSpike && pl.pid === 8);
        if (canEatThis) plantFeedPids.push(pl.pid);
      }

      const compPids = (c1 && c1.alive) ? [1] : [];

      const ambTarget = rs.creAmbushArmed ? this.game.players[rs.creAmbushArmed] : null;
      if (rs.creAmbushArmed && (!ambTarget || !ambTarget.alive)) {
        rs.creAmbushArmed = null;
        me.stealthAmbushTargetId = null;
        me.stealthAmbushRound = null;
      }
      const ambushReady = Boolean(rs.creAmbushArmed && ambTarget && ambTarget.alive);
      const canAmbush = !usedPred && !ambushReady && preyPids.length > 0 && (r - (rs.creLastAmbushRound || -9)) >= 2;

      // 心理战 / 鸟类假伤诱敌（对该食肉动物发动过一次绝地反击即永久解锁，主动操作，目标血量 > 2 且冷却 1 回合）
      const psychSkillName = isMam ? "心理战" : "假伤诱敌";
      const psychTarget = (c1 && c1.alive && rs.crePsychUnlockedNames && rs.crePsychUnlockedNames[c1.name] && c1.hp > 2 && (rs.crePsychWarCd || 0) <= 0) ? c1 : null;

      const options = [
        {
          type: "animal_prey",
          label: ambushReady ? `捕食（${ambTarget.name}伏击就绪）` : "捕食",
          tip: "指定一名存活猎物进行捕食结算。",
          color: "danger",
          needsTarget: true,
          validTargets: !usedPred ? preyPids : [],
          enabled: !usedPred && preyPids.length > 0
        },
        ...(plantFeedPids.length > 0 ? [{
          type: "plant_browse",
          label: isMam ? "啃食花果（磨楔齿）" : "林缘采食花果",
          tip: "啃食未被扫荡或封锁的被子植物花果回复血量（采用捕食判定）。",
          color: "emerald",
          needsTarget: true,
          validTargets: !usedPred ? plantFeedPids : [],
          enabled: !usedPred
        }] : []),
        {
          type: "stealth_ambush",
          label: "潜行伏击",
          tip: "锁定一名动物猎物进入伏击状态，下次对其捕食无法防御并造成更高伤害。",
          color: "purple",
          needsTarget: true,
          validTargets: canAmbush ? preyPids : [],
          enabled: canAmbush
        },
        ...(psychTarget ? [{
          type: "psych_war",
          label: isMam ? `🧠 心理战（威慑${psychTarget.name}）` : `🕊️ 假伤诱敌（调离${psychTarget.name}）`,
          tip: `主动操作：令${psychTarget.name}下一回合无法对你发动捕食（目标血量 ≤ 2 时不可用，冷却 1 回合）。`,
          color: "sky",
          needsTarget: false,
          enabled: !usedSpecial
        }] : []),
        ...(isMam && rs.creCortexRaid && (rs.creCorridorLevel || 0) < 2 ? [{
          type: "build_corridor",
          label: `扩建地下廊道（${rs.creCorridorLevel || 0}/2）`,
          tip: "打通树根下的隐蔽地下廊道，护住虫源并在严寒与踩踏中提供坚实庇护。",
          color: "emerald",
          needsTarget: false,
          enabled: !usedSpecial
        }] : []),
        ...(isMam && rs.creDeepTorpor && (rs.creFatReserve || 0) < 2 && !rs.crePostImpact ? [{
          type: "store_fat",
          label: `囤积休眠脂储备（${rs.creFatReserve || 0}/2）`,
          tip: "趁林缘尚有余粮将多余热量转化为皮下休眠脂肪，为后续严寒缓冲伤害。",
          color: "emerald",
          needsTarget: false,
          enabled: !usedSpecial
        }] : []),
        ...(!isMam && rs.creCanopyHold && (rs.creShelterLevel || 0) < 2 && !rs.crePostImpact ? [{
          type: "build_shelter",
          label: `修筑岩洞栖巢（${rs.creShelterLevel || 0}/2）`,
          tip: "在海岸背风崖壁间筑牢避风栖巢，大幅缓冲原地酸雨与热浪折损。",
          color: "emerald",
          needsTarget: false,
          enabled: !usedSpecial
        }] : []),

        ...(!isMam && rs.creMarineScavenge && rs.crePostImpact ? [{
          type: "marine_forage",
          label: "沿潮线食腐",
          tip: "绕开枯萎陆地植被，沿潮线搜寻海洋浮尸与小甲壳回血。",
          color: "sky",
          needsTarget: false,
          enabled: !usedSpecial
        }] : []),
        {
          type: "compete",
          label: "种间竞争",
          tip: `向 1 号位${c1 ? c1.name : "大型掠食者"}发起种间竞争（极度危险，体型与掠食本能悬殊）。`,
          color: "danger",
          needsTarget: true,
          validTargets: !usedComp ? compPids : [],
          enabled: !usedComp && compPids.length > 0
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

      this.game.phase = "player";
      this._pushState(false);

      const res = await this._waitPrompt({
        pid: me.pid,
        kind: "action",
        title: `第 ${r}/${level.maxRounds} 回合 你的回合（${me.name}）`,
        actionsLeft,
        options
      });
      this.game.myPrompt = null;
      this._pushState(false);
      if (isStale() || !me.alive) return { fedThisTurn };

      const act = res && typeof res === "object" ? (res.actionType || res.type || res.value) : res;
      const targetId = res && typeof res === "object" ? Number(res.targetId) : -1;
      if (act === "end_turn" || !act) break;

      if (act === "stealth_ambush") {
        if (!canAmbush) continue;
        const target = this.game.players[targetId >= 0 ? targetId : 5];
        if (!target || !target.alive) continue;
        actionsLeft -= 1;
        rs.creAmbushArmed = target.pid;
        rs.creLastAmbushRound = r;
        me.stealthAmbushTargetId = target.pid;
        me.stealthAmbushRound = r;
        this._emitAction(me.pid, target.pid, "ambush", "eye", "潜行伏击", "stealth_ambush");
        this._addLog(`👁️ 你潜伏暗处锁定了${target.name}，下次对其发动捕食将无法防御并造成更高伤害！`, "info");
        this._pushState(false);
        await this._sleep(320);
        continue;
      }

      if (act === "psych_war" && psychTarget) {
        actionsLeft -= 1;
        usedSpecial = true;
        rs.crePsychWarBlockedPid = psychTarget.pid;
        rs.crePsychWarCd = 2;
        this._emitAction(me.pid, psychTarget.pid, "defense", "zap", isMam ? "心理威慑" : "假伤诱敌", "psych_war");
        this._addLog(
          isMam
            ? `🧠 你对${psychTarget.name}发动心理战，成功震慑对手，下一回合它无法对你发动捕食！`
            : `🕊️ 你对${psychTarget.name}施展假伤诱敌，成功将其引离巢区，下一回合它无法对你发动捕食！`,
          "good"
        );
        this._pushState(false);
        await this._sleep(320);
        continue;
      }

      if (act === "animal_prey") {
        const target = this.game.players[targetId >= 0 ? targetId : 5];
        if (!target || !target.alive) continue;
        actionsLeft -= 1;
        usedPred = true;
        const hadAmbush = Boolean(rs.creAmbushArmed === target.pid);
        if (hadAmbush) {
          rs.creAmbushArmed = null;
          me.stealthAmbushTargetId = null;
          me.stealthAmbushRound = null;
        }
        let blockProb = hadAmbush ? 0 : (rs.creForageSqueeze && !rs.crePostImpact ? 0.42 : (rs.crePostImpact ? ((isMam && (rs.creCorridorLevel || 0) >= 2) ? 0 : (isMam ? 0.12 : 0.08)) : (isMam ? 0.12 : 0.08)));
        if (!hadAmbush && (rs.creLoneAttack || rs.creTerrorBird)) blockProb = Math.max(0.08, blockProb - 0.10);

        if (Math.random() < blockProb) {
          this._emitAction(target.pid, me.pid, "defense", "shield", "防御成功", "defend");
          this._addLog(`🛡️ 你向${target.name}发动捕食，但被对方敏捷防御脱身！`, "info");
        } else {
          const dmg = hadAmbush ? 3 : (rs.creLoneAttack || rs.creTerrorBird ? 1.5 : 1);
          let heal = hadAmbush ? 2 : ((isMam && rs.creLoneAttack) ? 1.5 : ((isMam && rs.creSubterranean && rs.creFernSpike) ? 0.5 : 1));
          if (isMam && rs.creDaylight && rs.creFernSpike) heal += 0.5;
          if (!isMam && rs.creFastGrowth && !rs.crePostImpact) heal += 0.5;
          this._creApplyHp(target, -dmg);
          this._creApplyHp(me, heal);
          fedThisTurn = true;
          this._emitPredation(me.pid, target.pid, `捕食-${fmtHp(dmg)}`, "attack");
          this._addLog(`🍖 你成功捕食${target.name}（猎物 -${fmtHp(dmg)}，你 +${fmtHp(heal)} 血）。`, "heal");
          if (!target.alive && target.pid === 5) {
            target.alive = true;
            target.hp = 3;
            this._addLog(`🪲 林下腐殖层中很快又钻出了一批新羽化的${target.name}。`, "info");
          }
        }
      } else if (act === "plant_browse") {
        const target = this.game.players[targetId >= 0 ? targetId : (plantFeedPids[0] ?? 6)];
        if (!target || !target.alive || target.pid === sweptPid) continue;
        actionsLeft -= 1;
        usedPred = true;
        // 被子植物受捕食时有 25% 概率免受伤害（捕食者仍视为捕食成功回血）
        const angioEvade = target.taxonomicGroup === "被子植物" && Math.random() < 0.25;
        let heal = rs.creFernSpike ? 1.5 : (rs.crePlantsDormant ? ((isMam && (rs.creCorridorLevel || 0) >= 2) ? 1 : 0.5) : 1);
        if (target.replacedByAngio) heal = Math.max(heal, 1.5);
        if (isMam && rs.creDaylight && rs.creFernSpike) heal = 2;
        if (!isMam && rs.creSmallRadiate && rs.creFernSpike) heal = 2;
        if ((isMam && rs.creSubterranean || !isMam && rs.creTerrorBird) && rs.creFernSpike) heal = 0.5;
        if (!angioEvade) this._creApplyHp(target, -1);
        this._creApplyHp(me, heal);
        fedThisTurn = true;
        // 啃食古果/花果采用捕食音效！
        this._emitPredation(me.pid, target.pid, angioEvade ? `啃食+${fmtHp(heal)}` : `啃食-1`, "attack");
        this._addLog(
          angioEvade
            ? `🌸 你啃食${target.name}获得 +${fmtHp(heal)} 血（被子植物凭分散果序免受损伤）。`
            : `🌸 你啃食${target.name}（植物 -1，你 +${fmtHp(heal)} 血）。`,
          "heal"
        );
      } else if (act === "build_corridor") {
        actionsLeft -= 1;
        usedSpecial = true;
        rs.creCorridorLevel = Math.min(2, (rs.creCorridorLevel || 0) + 1);
        this._creApplyHp(me, 0.5);
        fedThisTurn = true;
        this._emitAction(me.pid, me.pid, "heal", "cross", `廊道${rs.creCorridorLevel}/2`, "reproduce");
        this._addLog(`🕳️ 你扩建地下廊道至 ${rs.creCorridorLevel}/2 段，护住腐殖虫源并恢复 +0.5 血。`, "good");
        this._pushState(false);
        await this._sleep(320);
        if (rs.creCorridorLevel >= 2 && !rs.creCorridorModalDone && level.storyEvents && level.storyEvents.corridorComplete) {
          rs.creCorridorModalDone = true;
          await this._creShowStoryModal({ ...level.storyEvents.corridorComplete, preDelayMs: 180 });
          if (isStale()) return { fedThisTurn };
        }
      } else if (act === "store_fat") {
        actionsLeft -= 1;
        usedSpecial = true;
        rs.creFatReserve = Math.min(2, (rs.creFatReserve || 0) + 1);
        this._creApplyHp(me, 0.5);
        fedThisTurn = true;
        this._emitAction(me.pid, me.pid, "heal", "cross", `休眠脂${rs.creFatReserve}/2`, "reproduce");
        this._addLog(`🌰 你完成第 ${rs.creFatReserve}/2 轮休眠脂囤积（自身 +0.5 血）。`, "good");
        this._pushState(false);
        await this._sleep(320);
        if (rs.creFatReserve >= 2 && !rs.creFatModalDone && level.storyEvents && level.storyEvents.fatReserveComplete) {
          rs.creFatModalDone = true;
          await this._creShowStoryModal({ ...level.storyEvents.fatReserveComplete, preDelayMs: 180 });
          if (isStale()) return { fedThisTurn };
        }
      } else if (act === "build_shelter") {
        actionsLeft -= 1;
        usedSpecial = true;
        rs.creShelterLevel = Math.min(2, (rs.creShelterLevel || 0) + 1);
        this._creApplyHp(me, 0.5);
        fedThisTurn = true;
        this._emitAction(me.pid, me.pid, "heal", "cross", `岩洞栖巢${rs.creShelterLevel}/2`, "reproduce");
        this._addLog(`🪨 你在海岸崖壁修筑岩洞栖巢（${rs.creShelterLevel}/2），恢复 +0.5 血。`, "good");
        this._pushState(false);
        await this._sleep(320);
        if (rs.creShelterLevel >= 2 && !rs.creShelterModalDone && level.storyEvents && level.storyEvents.shelterComplete) {
          rs.creShelterModalDone = true;
          await this._creShowStoryModal({ ...level.storyEvents.shelterComplete, preDelayMs: 180 });
          if (isStale()) return { fedThisTurn };
        }
      } else if (act === "disperse_seeds") {
        actionsLeft -= 1;
        usedSpecial = true;
        rs.creSeedsSown = (rs.creSeedsSown || 0) + 1;
        this._creApplyHp(me, 1);
        if (p6 && p6.alive) this._creApplyHp(p6, 1);
        if (c1 && c1.alive) this._creApplyHp(c1, -0.5);
        fedThisTurn = true;
        this._emitAction(me.pid, me.pid, "heal", "leaf", "携种播撒+1", "photosynthesis");
        this._addLog("🌱 你将硬壳种子播撒至向阳暖灰坡：自身 +1 血，加速被子植物接管焦土并压缩掠食者旧生态空间！", "good");
      } else if (act === "marine_forage") {
        actionsLeft -= 1;
        usedSpecial = true;
        rs.creMarineForageCount = (rs.creMarineForageCount || 0) + 1;
        this._creApplyHp(me, 0.5);
        fedThisTurn = true;
        this._emitPredation(me.pid, me.pid, "潮线食腐+0.5", "attack");
        this._addLog("🌊 海洋酸化令潮线浮尸稀薄，你顶着逆风排盐仅恢复 +0.5 血。", "heal");
      } else if (act === "compete") {
        // 玩家永远不能对食肉恐龙/巨型翼龙发动平等种间竞争，无论何时都会遭到惨重反制！
        const target = this.game.players[targetId >= 0 ? targetId : 1];
        if (!target || !target.alive || target.pid !== 1) continue;
        actionsLeft -= 1;
        usedComp = true;
        const penalty = rs.crePostImpact ? 2 : 2.5;
        this._creApplyHp(me, -penalty);
        triggerCreScreenShake();
        this._emitPredation(1, me.pid, `掠食压制-${fmtHp(penalty)}`, "attack");
        this._addLog(`🦖 你贸然向食肉霸主${target.name}发起种间竞争，遭到毫不留情的毁灭性反制 -${fmtHp(penalty)} 血！`, "dmg");
        this._pushState(false);
        await this._sleep(420);
        if (!me.alive) {
          this._creTriggerFailure(level, isMam ? "cm_provoke_trex" : "cb_provoke_ptero");
          return { fedThisTurn };
        }
        await this._creCheckAmnioticEgg(level);
        if (isStale()) return { fedThisTurn };
        if (!rs.creBossWarnShown) {
          rs.creBossWarnShown = true;
          const warnEv = isMam ? level.storyEvents.trexFirstWarn : level.storyEvents.pteroFirstWarn;
          if (warnEv) {
            await this._creShowStoryModal({ ...warnEv, preDelayMs: 200 });
            if (isStale()) return { fedThisTurn };
          }
        }
      }

      this._pushState(false);
      await this._sleep(260);
    }

    return { fedThisTurn };
  };

  // --------------------------------------------------------------------------
  // 植物自然损耗、光合作用、根系竞争与三株被子植物自然替代
  // --------------------------------------------------------------------------
  StoryCampaign._creRunPlantsTurn = async function (level, runSeq) {
    const isStale = () => !this.active || runSeq !== this._creRunSeq;
    const rs = this.runState;
    const r = this.game.roundNum;
    const isMam = level.id === "cretaceous_mammal";
    const succPool = level.plantSuccession || {};

    // 自然触发新被子植物萌发接替（鸟类线正史选择携种播撒后，改由玩家手动播撒逐株萌发，绝不一次全冒出来！）
    const maybeSproutNewAngio = (pid) => {
      if (!isMam && rs.creSeedDispersal) return false;
      const pl = this.game.players[pid];
      const spec = succPool[pid];
      if (!pl || !spec || pl.replacedByAngio) return false;
      const readyRound = pid === 6 ? 21 : (pid === 7 ? 24 : 27);
      if (!pl.alive && r >= readyRound - 2) {
        Object.assign(pl, {
          name: spec.name,
          species: spec.species,
          emoji: spec.emoji,
          taxonomicGroup: "被子植物",
          hp: spec.hp,
          maxPlantHp: spec.maxPlantHp || 9,
          alive: true,
          exitLabel: null,
          talent: spec.talent,
          replacedByAngio: true
        });
        this._emitAction(pl.pid, pl.pid, "heal", "leaf", "新被子萌发", "photosynthesis");
        this._addLog(`🌺 枯萎空位迅速被耐逆休眠种子接管，新生被子植物【${pl.name}】破土成林！`, "good");
        return true;
      }
      return false;
    };

    for (const pid of [6, 7, 8]) {
      const pl = this.game.players[pid];
      if (!pl) continue;
      if (isStale()) return;

      if (!pl.alive) {
        if (maybeSproutNewAngio(pid)) {
          this._pushState(true);
          await this._sleep(300);
        }
        continue;
      }

      this.game.activePid = pid;
      this._pushState(false);

      // 火山灰期（R10-R11）：持续沉降火山灰每回合消耗植物
      if (r === 10 || r === 11) {
        this._creApplyHp(pl, -0.5);
        this._addLog(`🌋 德干火山灰持续飘落，${pl.name}叶片受酸灼（-0.5 血）。`, "warn");
      }

      // 撞击寒冬期（R13-R25）：无光合作用，旧植物（松柏、真蕨、初代古果）持续承受严寒与酸雨折损
      if (rs.crePlantsDormant && !pl.replacedByAngio) {
        const winterLoss = pid === 7 ? 1 : (pid === 6 ? 0.5 : 0.5);
        this._creApplyHp(pl, -winterLoss);
        if (!pl.alive) {
          pl.exitLabel = "已枯萎";
          if (pid === 6) {
            pl.facultativePartnerId = null;
            if (this.game.players[5]) this.game.players[5].facultativePartnerId = null;
          }
          this._addLog(
            pid === 6
              ? `🍂 ${pl.name}在漫长寒冬中地上枝叶枯萎，仅余耐旱种子深埋泥底。`
              : `🍂 ${pl.name}在漫长寒冬与酸雨中彻底枯萎，腾出了林地空位。`,
            "warn"
          );
          maybeSproutNewAngio(pid);
        } else {
          this._addLog(`❄️ 尘雾蔽日无光合作用，${pl.name}在严寒酸雨中枯耗 -${fmtHp(winterLoss)} 血。`, "info");
        }
      } else if (!rs.crePlantsDormant) {
        // 正常光照期：植物执行光合作用 +1 血
        const photoGain = (rs.creFernSpike && pl.taxonomicGroup === "被子植物") ? 1.5 : 1;
        const gained = this._creApplyHp(pl, photoGain);
        if (gained > 0) {
          this._addLog(`☀️ ${pl.name}完成光合作用（+${fmtHp(gained)} 血）。`, "info");
        }
        // 被子植物在光照恢复期对旧松柏/真蕨展开根系扩张竞争，加速其自然退场！
        if (rs.creFernSpike && pl.taxonomicGroup === "被子植物" && pl.hp >= 3) {
          const oldRival = [7, 8, 6].map(id => this.game.players[id]).find(x => x && x.alive && !x.replacedByAngio && x.pid !== pl.pid);
          if (oldRival) {
            const compDmg = 1.5;
            this._creApplyHp(oldRival, -compDmg);
            this._creApplyHp(pl, 1);
            this._emitPredation(pl.pid, oldRival.pid, `根系扩张-${fmtHp(compDmg)}`, "attack");
            this._addLog(`🌿 ${pl.name}发动根系扩张与光照竞争压制${oldRival.name}（对方 -${fmtHp(compDmg)} 血，自身 +1 血）！`, "good");
            if (!oldRival.alive) {
              oldRival.exitLabel = oldRival.pid === 6 ? "已枯萎" : "被竞争替代";
              if (oldRival.pid === 6) {
                oldRival.facultativePartnerId = null;
                if (this.game.players[5]) this.game.players[5].facultativePartnerId = null;
              }
              this._addLog(`🍂 ${oldRival.name}在被子植物的激烈竞争中彻底退出林地！`, "warn");
              maybeSproutNewAngio(oldRival.pid);
            }
          }
        }
      }

      // 若旧植物在 R27 仍残存微血，随着被子植物全面优势继续承受竞争压迫直至自然被替代
      if (r >= 26 && pl.alive && !pl.replacedByAngio && pl.hp <= 1.5) {
        this._creApplyHp(pl, -pl.hp);
        pl.exitLabel = pid === 6 ? "已枯萎" : "被竞争替代";
        if (pid === 6) {
          pl.facultativePartnerId = null;
          if (this.game.players[5]) this.game.players[5].facultativePartnerId = null;
        }
        maybeSproutNewAngio(pid);
      }

      this._pushState(false);
      await this._sleep(180);
    }

    // 同步食物链崩溃倒计时 HUD（植物全灭时不再错误显示“食物链完整”！）与中期应急种子库萌发
    const livePlantsNow = [6, 7, 8].filter(pid => this.game.players[pid] && this.game.players[pid].alive).length;
    if (livePlantsNow === 0) {
      if (this.game.herbivoreCollapseRound == null) {
        this.game.herbivoreCollapseRound = r + 3;
        this._addLog("⚠️ 场上植物全部凋零，食物链濒临断裂！若三回合内无新芽萌发，植食群落将面临崩溃。", "warn");
      } else if (r >= this.game.herbivoreCollapseRound - 2) {
        // 应急种子库复苏（确保绝不会发生连续 3 回合无植物导致食草动物全灭！）
        const emergPid = [6, 7, 8].find(pid => this.game.players[pid] && !this.game.players[pid].alive) ?? 6;
        const spec = succPool[emergPid];
        const pl = this.game.players[emergPid];
        if (pl && spec) {
          Object.assign(pl, {
            name: spec.name,
            species: spec.species,
            emoji: spec.emoji,
            taxonomicGroup: "被子植物",
            hp: spec.hp,
            maxPlantHp: spec.maxPlantHp || 9,
            alive: true,
            exitLabel: null,
            talent: spec.talent,
            replacedByAngio: true
          });
          this.game.herbivoreCollapseRound = null;
          this._addLog(`🌱 危急关头，深埋泥底的休眠种子库应急萌发，新生被子植物【${pl.name}】撑住了摇摇欲坠的食物链！`, "good");
          this._pushState(true);
        }
      }
    } else {
      this.game.herbivoreCollapseRound = null;
    }

    // 兜底检查：哺乳线或鸟类未选携种播撒分支在 R28 完成三株轮换（鸟类携种播撒线仍尊重玩家手动播撒节奏）
    if (r >= 28 && (isMam || !rs.creSeedDispersal)) {
      for (const pid of [6, 7, 8]) {
        const pl = this.game.players[pid];
        if (pl && !pl.replacedByAngio) {
          if (pl.alive) {
            this._creApplyHp(pl, -pl.hp);
            pl.exitLabel = pid === 6 ? "已枯萎" : "被竞争替代";
            if (pid === 6) {
              pl.facultativePartnerId = null;
              if (this.game.players[5]) this.game.players[5].facultativePartnerId = null;
            }
          }
          maybeSproutNewAngio(pid);
        }
      }
      this._pushState(true);
    }
  };

  // --------------------------------------------------------------------------
  // 主回合循环（30 回合）
  // --------------------------------------------------------------------------
  StoryCampaign._creRunRound = async function (level, runSeq) {
    const isStale = () => !this.active || runSeq !== this._creRunSeq;
    const rs = this.runState;
    const isMam = level.id === "cretaceous_mammal";

    while (this.active && !isStale()) {
      const r = this.game.roundNum;
      const me = this.game.players[level.playerPid];
      if (!me || !me.alive) break;

      this.game.myPrompt = null;
      this.game.phase = "ai";
      this.game.activePid = null;
      this._pushState(false);

      // ---- 回合最开始结算玩家上回合挂起的繁殖回血 ----
      if (rs.crePendingRepro) {
        rs.crePendingRepro = false;
        const amt = rs.crePendingReproAmt || 2;
        const healed = this._creApplyHp(me, amt);
        this._emitAction(me.pid, me.pid, "heal", "cross", `繁殖+${fmtHp(healed)}`, "reproduce");
        this._addLog(`🌱 回合开始，上回合执行的繁殖完成，恢复 +${fmtHp(healed)} 点血量。`, "heal");
        this._pushState(false);
        await this._sleep(360);
      }

      // ---- 回合初事件与阶段切换 ----
      if (r === 2 && !rs.creR2ThreatDone) {
        rs.creR2ThreatDone = true;
        triggerCreScreenShake();
        if (isMam) {
          this._creApplyHp(me, -0.5);
          const p6 = this.game.players[6];
          if (p6 && p6.alive) this._creApplyHp(p6, -1);
          rs.creSweptPlantPid = 6;
          this._emitPredation(1, me.pid, "震荡-0.5", "attack");
          this._addLog("🦖 霸王龙追猎三角龙掀起林缘震荡（你 -0.5 血），多瘤齿兽趁乱扫荡了古果（本回合古果已被扫空）！", "dmg");
          this._pushState(false);
          if (!me.alive) { this._creTriggerFailure(level, "cm_tremor_crush"); return; }
          await this._creShowStoryModal({ ...level.storyEvents.trexTremorR2, preDelayMs: 320 });
        } else {
          this._creApplyHp(me, -0.5);
          rs.creSweptPlantPid = 6;
          this._emitPredation(3, me.pid, "树冠驱逐-0.5", "attack");
          this._addLog("🦜 华夏反鸟从古果高枝俯冲驱逐（你 -0.5 血），并封锁了古果树冠！", "dmg");
          this._pushState(false);
          if (!me.alive) { this._creTriggerFailure(level, "cb_swoop_fall"); return; }
          await this._creShowStoryModal({ ...level.storyEvents.sinornisSwoopR2, preDelayMs: 320 });
        }
        if (isStale()) return;
      }

      if (r === 6 && !rs.creR6SqueezeDone) {
        rs.creR6SqueezeDone = true;
        rs.creForageSqueeze = true;
        if (isMam) {
          const p6 = this.game.players[6];
          if (p6 && p6.alive) this._creApplyHp(p6, -1);
          rs.creSweptPlantPid = 6;
          this._addLog("🐿️ 多瘤齿兽族群扩编扫荡古果，巨兽踏林令传粉甲虫受惊难捕！", "warn");
          this._pushState(false);
          await this._creShowStoryModal({ ...level.storyEvents.forageSqueezeR6, preDelayMs: 280 });
        } else {
          this._creApplyHp(me, -0.5);
          this._emitPredation(1, me.pid, "低空掠袭-0.5", "attack");
          this._addLog("🦅 神龙翼龙低空巡岸掠袭（你 -0.5 血），泥滩甲虫受惊闪避大增！", "dmg");
          this._pushState(false);
          if (!me.alive) { this._creTriggerFailure(level, "cb_provoke_ptero"); return; }
          await this._creShowStoryModal({ ...level.storyEvents.pteroBlockadeR6, preDelayMs: 920 });
        }
        if (isStale()) return;
      }
      // 霸王龙中期林缘踩踏震荡（R5 与 R9，复用全屏震动动效，打通廊道可缓冲）
      if (isMam && (r === 5 || r === 9) && !rs[`creTrexStompR${r}`]) {
        rs[`creTrexStompR${r}`] = true;
        triggerCreScreenShake();
        const tremorDmg = (rs.creCorridorLevel || 0) >= 1 ? 0 : 0.5;
        if (tremorDmg > 0) {
          this._creApplyHp(me, -tremorDmg);
          this._emitPredation(1, me.pid, "霸王龙踩踏-0.5", "attack");
          this._addLog("🦖 霸王龙在林缘全速追猎三角龙，沉重踩踏掀起地表震荡（你 -0.5 血）！", "dmg");
          this._pushState(false);
          await this._sleep(360);
          if (!me.alive) { this._creTriggerFailure(level, "cm_tremor_crush"); return; }
        } else {
          this._emitAction(me.pid, 1, "defense", "shield", "廊道避震", "defend");
          this._addLog("🕳️ 霸王龙踏林掀起剧烈震荡，但你缩进已动工的地下廊道安然避开了冲击！", "good");
          this._pushState(false);
          await this._sleep(320);
        }
      }
      if (r === 9) rs.creForageSqueeze = false;

      if (r === 10 && !rs.creDeccanDone) {
        rs.creDeccanDone = true;
        this.game.currentEvent = "德干火山灰降";
        this.game.currentEventDesc = "远方火山灰持续飘落，每回合消耗所有植物与食草动物。";
        await this._creShowStoryModal(level.storyEvents.deccanAshR10);
        if (isStale()) return;
      }
      if (r === 11 && !rs.creStarWarnDone) {
        rs.creStarWarnDone = true;
        this.game.currentEvent = "天象预警 · 白昼星辰";
        this.game.currentEventDesc = "正午天际亮起刺目星光，万物躁动不安。";
        await this._creShowStoryModal(level.storyEvents.daylightStarR11);
        if (isStale()) return;
      }
      if (r === 12 && !rs.crePostImpact) {
        rs.crePostImpact = true;
        rs.crePlantsDormant = true;
        rs.creDinoWave = 1;
        setCreBodyTone("sc-cre-body-impact");
        triggerCreScreenShake();
        this.game.currentEvent = "K-Pg 撞击 · 暗黑火海";
        this.game.currentEventDesc = "熔融玻璃雨点燃全球森林，光合作用中断，战局步入灰烬时代。";
        await this._creShowStoryModal(level.storyEvents.kpgImpactR12);
        if (isStale()) return;

        const p1 = this.game.players[1];
        const p3 = this.game.players[3];
        if (p1 && p1.alive) { this._creApplyHp(p1, -2); if (p1.hp <= 2) this._creApplyHp(p1, 2); }
        if (p3 && p3.alive) { this._creApplyHp(p3, -1.5); if (p3.hp <= 2) this._creApplyHp(p3, 2); }
        [6, 7, 8].forEach(pid => {
          const pl = this.game.players[pid];
          if (pl && pl.alive) this._creApplyHp(pl, -2);
        });
        let burn = 1.5;
        if (isMam && rs.creHuddle) burn -= 0.5;
        if (isMam && (rs.creCorridorLevel || 0) >= 2) burn -= 0.5;
        if (isMam && rs.creCortexRaid && (rs.creCorridorLevel || 0) < 2) burn += 0.5;
        if (isMam && (rs.creFatReserve || 0) >= 2) burn -= 0.5;
        if (!isMam && rs.creCanRelocate) burn -= 0.5;
        if (!isMam && (rs.creShelterLevel || 0) >= 2) burn -= 0.5;
        if (!isMam && rs.creCanopyHold && (rs.creShelterLevel || 0) < 2) burn += 0.5;
        burn = clampVal(burn, 0.5, 2);
        this._creApplyHp(me, -burn);
        this._emitPredation(me.pid, me.pid, `热浪-${fmtHp(burn)}`, "attack");
        const unfinishedNote = (isMam && rs.creCortexRaid && (rs.creCorridorLevel || 0) < 2)
          ? `（地下廊道仅完成 ${rs.creCorridorLevel || 0}/2 段未能完全隔热，后续仍可继续扩建！）`
          : "";
        this._addLog(`☄️ K-Pg 撞击热脉冲席卷大地！你承受热浪伤害 -${fmtHp(burn)} 血${unfinishedNote}，整片战场化作暗黑燃烧的焦土！`, "dmg");
        this._pushState(false);
        await this._sleep(420);
        if (!me.alive) {
          this._creTriggerFailure(level, isMam ? "cm_impact_burn" : "cb_impact_fire");
          return;
        }
        await this._creCheckAmnioticEgg(level);
        if (isStale()) return;
      }
      if (r === 13 && !rs.creWinterModalDone) {
        rs.creWinterModalDone = true;
        // 保持暗黑燃烧余烬风直至黎明（鸟类线跨区转场后切极夜/绿洲）
        setCreBodyTone("sc-cre-body-winter");
        this.game.currentEvent = "撞击寒冬 · 绝地反扑";
        this.game.currentEventDesc = isMam
          ? "尘埃蔽日严寒持续耗血，霸王龙转入食腐直接猎杀小兽，三角龙狂躁踩踏林地。"
          : "海岸酸雨与低温持续耗血，神龙翼龙封锁泥滩截杀飞鸟，亟待跨区转场避险。";
        await this._creShowStoryModal(level.storyEvents.impactWinterR13);
        if (isStale()) return;
      }
      if (r === 18 && rs.creDinoWave < 2) {
        this._creSpawnDinoWave(level, 2);
        this.game.currentEvent = isMam ? "暗夜围猎 · 伤齿龙与奇异龙登场" : "极夜寒潮 · 极地驰龙与极地反鸟登场";
        this.game.currentEventDesc = isMam
          ? "伤齿龙在昏暗荒原追踪捕杀哺乳类，奇异龙强闯洞穴争夺庇护所。"
          : "极地驰龙在昏暗雪岸巡猎飞鸟，极地反鸟俯冲抢占避风栖木。";
        this._pushState(true);
        await this._creShowStoryModal(level.storyEvents.dinoWave2R18);
        if (isStale()) return;
      }
      if (r === 24 && rs.creDinoWave < 3) {
        this._creSpawnDinoWave(level, 3);
        this.game.currentEvent = isMam ? "焦土余烬 · 矮化驰龙与幼体角龙群" : "孤岛余烬 · 孤岛矮暴龙与矮化鸟脚类";
        this.game.currentEventDesc = isMam
          ? "矮化驰龙拼死游猎，幼体角龙群在焦土间翻掘繁育。"
          : "孤岛矮暴龙死守火山绿洲，矮化鸟脚类成群啃食新芽。";
        this._pushState(true);
        await this._creShowStoryModal(level.storyEvents.dinoWave3R24);
        if (isStale()) return;
      }
      if (r === 25 && !rs.creFernWarnDone) {
        rs.creFernWarnDone = true;
        this.game.currentEvent = "尘雾初裂 · 孢子与种子萌动";
        this.game.currentEventDesc = "厚重尘雾渐渐变薄，沉睡泥底的休眠种子蓄势待发。";
        await this._creShowStoryModal(level.storyEvents.fernSpikeWarnR25);
        if (isStale()) return;
      }
      if (r === 26 && !rs.creFernSpike) {
        rs.creFernSpike = true;
        rs.crePlantsDormant = false;
        setCreBodyTone("sc-cre-body-dawn");
        this.game.currentEvent = "阳光重临 · 被子植物竞相破土";
        this.game.currentEventDesc = "光合作用全面重启，新锐被子植物在竞争中加速接管焦土。";
        this._pushState(false);
        await this._creShowStoryModal(level.storyEvents.fernSpikeR26);
        if (isStale()) return;
      }
      // 9b 鸟类线：结算上回合【携种播撒】，萌发全新被子植物并弹出专属文学文案！
      if (!isMam && rs.crePendingSeedSow) {
        rs.crePendingSeedSow = false;
        const emptyPid = [6, 7, 8].find(pid => this.game.players[pid] && !this.game.players[pid].alive);
        if (emptyPid !== undefined) {
          const spec = (level.plantSuccession || {})[emptyPid];
          const pl = this.game.players[emptyPid];
          if (pl && spec) {
            Object.assign(pl, {
              name: spec.name,
              species: spec.species,
              emoji: spec.emoji,
              taxonomicGroup: "被子植物",
              hp: spec.hp,
              maxPlantHp: spec.maxPlantHp || 9,
              alive: true,
              exitLabel: null,
              talent: spec.talent,
              replacedByAngio: true
            });
            this.game.herbivoreCollapseRound = null;
            this._addLog(`🌺 你上回合播撒的种子破土而出，新生被子植物【${pl.name}】扎根成林！`, "good");
            this._pushState(true);
            const evKey = emptyPid === 6 ? "sproutLotus" : (emptyPid === 7 ? "sproutMagnolia" : "sproutGrass");
            if (level.storyEvents && level.storyEvents[evKey]) {
              await this._creShowStoryModal({ ...level.storyEvents[evKey], preDelayMs: 420 });
              if (isStale()) return;
            }
          }
        }
      }

      // 生态崩塌末期（R27–R30）：旧世恐龙无法再成功育雏并持续自然衰竭，保证通关前 100% 自然灭绝
      if (r >= 27) {
        [1, 3].forEach(pid => {
          const dp = this.game.players[pid];
          if (dp && dp.alive) {
            const lateDrain = r >= 30 ? Math.max(2, dp.hp) : (r === 29 ? 2 : 1.5);
            this._creApplyHp(dp, -lateDrain);
            if (!dp.alive) {
              dp.exitLabel = "已灭绝";
              this._addLog(`🦴 ${dp.name}在植被全面更替与饥荒中耗尽最后气力，自然退出了历史舞台。`, "good");
            }
          }
        });
      }
      if (r >= 29 && !rs.creDinoExtinctDone) {
        const anyDinoAlive = [1, 3].some(pid => this.game.players[pid] && this.game.players[pid].alive);
        if (!anyDinoAlive) {
          rs.creDinoExtinctDone = true;
          this.game.currentEvent = "中生代落幕 · 新生黎明";
          this.game.currentEventDesc = "旧世恐龙已在生态洗牌中自然谢幕，新生被子植物铺满晨光。";
          this._pushState(true);
          await this._creShowStoryModal(level.storyEvents.dinoExtinctR29);
          if (isStale()) return;
        }
      }

      // ---- 0 号位寄生虫行动（活跃可见，但以其他动物为主宿主，不以玩家为主要寄生目标） ----
      const para = this.game.players[0];
      if (para && para.alive) {
        this.game.activePid = 0;
        this._pushState(false);
        await this._sleep(AI_PARASITE_RESULT_MS);
        if (isStale()) return;

        // 每 3 回合在 1/3/4 号位之间轮换，极少波及玩家
        if (r % 3 === 0) {
          const aliveAiHosts = [1, 3, 4].filter(id => this.game.players[id] && this.game.players[id].alive);
          if (aliveAiHosts.length > 0) {
            const newFinal = aliveAiHosts[Math.floor(Math.random() * aliveAiHosts.length)];
            if (para.finalHostId !== newFinal) {
              const prevFinal = para.finalHostId;
              para.finalHostId = newFinal;
              para.intermediateHostIds = Array.from(new Set([...(para.intermediateHostIds || []), prevFinal])).filter(id => id !== newFinal && id !== me.pid);
              this._emitAction(0, newFinal, "parasite", "🕷️", "宿主转换", "host_switch");
              this._addLog(`🕷️ ${para.name}将终宿主转换至${this.game.players[newFinal].name}。`, "info");
            }
          }
          // 仅在玩家未迁徙免疫且极小概率（12%）顺带波及一次
          const immune = r <= (me.migrateImmuneUntilRound || 0) || rs.creMigrateSkipParasite;
          if (!immune && !rs.crePostImpact && Math.random() < 0.12 && !(para.intermediateHostIds || []).includes(me.pid)) {
            para.intermediateHostIds = [...(para.intermediateHostIds || []), me.pid];
            this._addLog(`🕷️ ${para.name}在林间偶遇并短暂附着到你体表。`, "warn");
          }
        }

        // 优先吸食 AI 宿主，保证每回合有清晰可见动作
        const defHost = this.game.players[para.finalHostId];
        const immune = r <= (me.migrateImmuneUntilRound || 0) || rs.creMigrateSkipParasite;
        rs.creMigrateSkipParasite = false;

        if ((para.intermediateHostIds || []).includes(me.pid) && !immune) {
          this._creApplyHp(me, -1);
          this._creApplyHp(para, 0.5);
          this._emitAction(0, me.pid, "attack", "🕷️", "捕食宿主-1", "parasite_feed");
          this._addLog(`🕷️ ${para.name}吸食了体表血液（你 -1 血，对方 +0.5 血）。`, "dmg");
          // 玩家具备适应性免疫，50% 概率吸食后将其清除
          if (me.alive && Math.random() < 0.55) {
            para.intermediateHostIds = (para.intermediateHostIds || []).filter(id => id !== me.pid);
            this._emitAction(me.pid, 0, "defense", "🛡️", "免疫清除", "immune_clear");
            this._addLog(`🛡️ 你的免疫系统将${para.name}彻底清除了体表！`, "good");
          }
          this._pushState(false);
          if (!me.alive) {
            this._creTriggerFailure(level, isMam ? "cm_tick_drained" : "cb_lice_drained");
            return;
          }
          await this._creCheckAmnioticEgg(level);
          if (isStale()) return;
        } else if (defHost && defHost.alive) {
          this._creApplyHp(defHost, -0.5);
          this._creApplyHp(para, 0.5);
          this._emitAction(0, defHost.pid, "attack", "🕷️", "寄生吸血-0.5", "parasite_feed");
          this._addLog(`🕷️ ${para.name}吸食终宿主${defHost.name}（对方 -0.5 血，自身 +0.5 血）。`, "info");
        } else {
          const fallbackHost = [3, 4, 5].map(id => this.game.players[id]).find(x => x && x.alive);
          if (fallbackHost) {
            para.finalHostId = fallbackHost.pid;
            this._creApplyHp(fallbackHost, -0.5);
            this._creApplyHp(para, 0.5);
            this._emitAction(0, fallbackHost.pid, "attack", "🕷️", "宿主继任", "host_succession");
            this._addLog(`🕷️ ${para.name}锁定新宿主${fallbackHost.name}并吸血（对方 -0.5 血）。`, "info");
          }
        }
        this._pushState(false);
      }

      // ---- 1 号位食肉恐龙/翼龙行动（结算挂起繁殖 → 繁殖或直接捕食） ----
      const p1 = this.game.players[1];
      if (p1 && p1.alive) {
        this.game.activePid = 1;
        this._pushState(false);
        await this._sleep(AI_CARNIVORE_MS);
        if (isStale()) return;

        // 结算上回合挂起的繁殖（可能已被玩家夜袭破坏！）
        if (p1.pendingRepro) {
          p1.pendingRepro = false;
          const healed = this._creApplyHp(p1, 2);
          this._emitAction(1, 1, "heal", "cross", `繁殖+${fmtHp(healed)}`, "reproduce");
          this._addLog(`🥚 ${p1.name}完成本轮繁殖，恢复 +${fmtHp(healed)} 点血量！`, "warn");
          this._pushState(false);
          await this._sleep(260);
        } else if (p1.sabotagedReproAmt !== undefined && p1.sabotagedReproAmt !== null) {
          const amt = p1.sabotagedReproAmt;
          p1.sabotagedReproAmt = null;
          if (amt > 0) {
            const healed = this._creApplyHp(p1, amt);
            this._addLog(`🥚 遭夜袭重创的${p1.name}本轮繁殖仅勉强恢复 +${fmtHp(healed)} 血。`, "good");
          } else {
            this._addLog(`🥚 遭彻底破卵的${p1.name}本轮繁殖颗粒无收！`, "good");
          }
        }
        if ((p1.reproCd || 0) > 0) p1.reproCd -= 1;

        const blockedByPsych = (rs.crePsychWarBlockedPid === 1);
        if (blockedByPsych) rs.crePsychWarBlockedPid = null;

        if (!rs.crePostImpact) {
          // 撞击前：哺乳线霸王龙巡猎三角龙；鸟类线神龙翼龙会在 R3/R7 等回合直接截杀玩家或压制反鸟！
          const p3 = this.game.players[3];
          if (!isMam && !blockedByPsych && (r === 3 || r === 7 || (r >= 4 && Math.random() < 0.20))) {
            await this._creHandlePredationOnPlayer(level, p1, runSeq);
            if (isStale() || !me.alive) return;
          } else if (p3 && p3.alive) {
            this._creApplyHp(p3, -1);
            this._creApplyHp(p1, 1);
            p1.consecMiss = 0;
            this._emitPredation(1, 3, isMam ? "巡猎-1" : "低空捕猎-1", "attack");
            this._addLog(
              isMam
                ? `🦖 ${p1.name}在林缘追猎${p3.name}（猎物 -1 血，${p1.name} +1 血）。`
                : `🦅 ${p1.name}低空掠过海岸捕猎${p3.name}（对方 -1 血，自身 +1 血）。`,
              "info"
            );
            this._pushState(false);
            await this._sleep(260);
          }
        } else {
          // 撞击后：各代恐龙都会高频筑窝繁殖（确保伤齿龙、奇异龙与矮化驰龙也持续给出清晰的夜袭窗口！）
          const canBreed = r < 27 && p1.hp <= 5.5 && (p1.reproCd || 0) <= 0 && r >= (p1.noBreedUntilRound || 0);
          if (canBreed && Math.random() < 0.78) {
            p1.pendingRepro = true;
            p1.reproCd = 2;
            this._emitAction(1, 1, "heal", "cross", "产卵繁殖", "reproduce");
            this._emitBanner("event", `${p1.name}正在筑窝繁殖`, "下回合开始将恢复 +2 血量", isMam && rs.creCortexRaid && rs.creWinterModalDone ? "可趁夜袭扰产卵地破坏其繁育！" : "留意对手血线回升");
            this._addLog(`🥚 ${p1.name}在焦土深处筑窝繁殖，下回合开始将恢复 +2 血量！`, "warn");
            this._pushState(true);
            await this._sleep(420);
          } else if (blockedByPsych) {
            p1.consecMiss = (p1.consecMiss || 0) + 1;
            this._addLog(`🧠 受你的心理战震慑，${p1.name}本回合逡巡不前，未能对你发动捕食！`, "good");
            this._pushState(false);
            await this._sleep(260);
          } else {
            // 面对死亡威胁的食肉恐龙直接对玩家发动捕食（绝不对玩家客气发动竞争）
            let huntProb = rs.creDinoWave === 1 ? 0.62 : (rs.creDinoWave === 2 ? 0.72 : 0.70);
            if (isMam && rs.creSubterranean && r >= 26) huntProb -= 0.10;
            if (!isMam && rs.creTerrorBird && r >= 27) huntProb = 0.92;
            if (!isMam && rs.creZone !== "coast") huntProb -= 0.14;
            if (!isMam && rs.creZone === "polar" && rs.creDinoWave === 1) huntProb -= 0.12;
            if (Math.random() < huntProb) {
              await this._creHandlePredationOnPlayer(level, p1, runSeq);
              if (isStale() || !me.alive) return;
            } else {
              // 捕食场上其他动物
              const altPrey = [3, 4].map(id => this.game.players[id]).find(x => x && x.alive);
              if (altPrey) {
                this._creApplyHp(altPrey, -1);
                this._creApplyHp(p1, 1);
                p1.consecMiss = 0;
                this._emitPredation(1, altPrey.pid, "食腐捕猎-1", "attack");
                this._addLog(`🦖 ${p1.name}在焦土上扑咬${altPrey.name}（对方 -1 血，自身 +1 血）。`, "info");
              } else {
                p1.consecMiss = (p1.consecMiss || 0) + 1;
                this._addLog(`🦖 ${p1.name}在灰暗焦土中四处搜寻猎物，本回合空手而归。`, "info");
              }
            }
          }

          // 撞击寒冬中食肉恐龙承受环境损耗（鸟类线因白垩真兽会主动夜袭削弱恐龙，略微补强恐龙耐力以展现双线合围）
          const dinoDrain = (!isMam ? 0.5 : (rs.creDinoWave === 1 ? 1 : 0.5));
          this._creApplyHp(p1, -dinoDrain);
          if (p1.alive && (p1.consecMiss || 0) >= 2) {
            p1.consecMiss = 0;
            this._creApplyHp(p1, -1);
            this._addLog(`🍂 ${p1.name}接连捕猎落空，承受饥饿扣血 -1！`, "good");
          }
          if (!p1.alive) {
            p1.exitLabel = rs.creDinoWave === 3 ? "已灭绝" : "已淘汰";
            this._addLog(`🦴 ${p1.name}在漫长寒冬与激烈博弈中耗尽气力倒下！`, "good");
          }
          this._pushState(false);
        }
      }

      // ---- 2 号位玩家回合 ----
      const { fedThisTurn } = await this._creRunPlayerTurn(level, runSeq);
      if (isStale() || !me.alive) return;
      // 本回合植物扫荡/封锁状态在玩家行动结束后清零，等待食草动物重新行动
      rs.creSweptPlantPid = null;

      // ---- 3, 4, 5 号位食草动物行动（每回合都有清晰可见的捕食植物、扫荡、繁殖或新攻击手段！） ----
      for (const pid of [3, 4, 5]) {
        const hpActor = this.game.players[pid];
        if (!hpActor) continue;
        if (!hpActor.alive) {
          // 5 号位腐食/泥滩甲虫若因火山灰或捕食清空，腐殖与湿泥层中会自然羽化新一批虫群，避免全场零食源死局
          if (pid === 5) {
            hpActor.alive = true;
            hpActor.exitLabel = null;
            hpActor.hp = 3;
            hpActor.consecMiss = 0;
            this._addLog(`🪲 林下腐殖与湿泥层中又羽化出一批新的${hpActor.name}。`, "info");
          }
          continue;
        }
        this.game.activePid = pid;
        this._pushState(false);
        await this._sleep(AI_HERBIVORE_MS);
        if (isStale()) return;

        // 结算上回合挂起的繁殖
        if (hpActor.pendingRepro) {
          hpActor.pendingRepro = false;
          const healed = this._creApplyHp(hpActor, 2);
          this._emitAction(pid, pid, "heal", "cross", `繁殖+${fmtHp(healed)}`, "reproduce");
          this._addLog(`🥚 ${hpActor.name}完成本轮繁殖，恢复 +${fmtHp(healed)} 血。`, "info");
        } else if (hpActor.sabotagedReproAmt !== undefined && hpActor.sabotagedReproAmt !== null) {
          const amt = hpActor.sabotagedReproAmt;
          hpActor.sabotagedReproAmt = null;
          if (amt > 0) this._creApplyHp(hpActor, amt);
          this._addLog(`🥚 遭夜袭重创的${hpActor.name}本轮繁殖仅恢复 +${fmtHp(amt)} 血。`, "good");
        }
        if ((hpActor.reproCd || 0) > 0) hpActor.reproCd -= 1;

        // 火山灰期（R10-R11）食草动物同样每回合承受消耗
        if (r === 10 || r === 11) {
          this._creApplyHp(hpActor, -0.5);
          this._addLog(`🌋 火山灰覆盖植被，${hpActor.name}进食受阻（-0.5 血）。`, "info");
          if (!hpActor.alive) {
            hpActor.exitLabel = "已淘汰";
            continue;
          }
        }

        // 优先选择血量最高的植物分散取食，避免食草动物集火导致单株（如古果或古睡莲丛）早早暴毙
        const alivePlants = [6, 7, 8]
          .map(id => this.game.players[id])
          .filter(pl => pl && pl.alive && pl.hp > 1)
          .sort((a, b) => (b.hp - a.hp) || ((a.replacedByAngio ? 1 : 0) - (b.replacedByAngio ? 1 : 0)));

        if (pid === 3) {
          if (!rs.crePostImpact) {
            const prefPlant = alivePlants[0];
            const canSweepNow = (r - (rs.creLastSweepRound || -9)) >= 2;
            if (!isMam && canSweepNow && this.game.players[6]?.alive && this.game.players[6].hp > 2 && Math.random() < 0.55) {
              const p6 = this.game.players[6];
              this._creApplyHp(p6, -1);
              this._creApplyHp(hpActor, 1);
              hpActor.consecMiss = 0;
              rs.creSweptPlantPid = 6;
              rs.creLastSweepRound = r;
              this._emitPredation(3, 6, "封锁古果-1", "attack");
              this._addLog("🦜 华夏反鸟成群占据古果高枝大快朵颐（古果 -1，反鸟 +1），下回合你将无法采食古果！", "warn");
            } else if (prefPlant) {
              this._creApplyHp(prefPlant, -1);
              this._creApplyHp(hpActor, 1);
              hpActor.consecMiss = 0;
              this._emitPredation(3, prefPlant.pid, "啃食-1", "attack");
              this._addLog(`🦕 ${hpActor.name}啃食${prefPlant.name}（植物 -1 血，自身 +1 血）。`, "info");
            } else {
              hpActor.consecMiss = (hpActor.consecMiss || 0) + 1;
            }
          } else {
            const canBreed3 = r < 27 && hpActor.hp <= 5.5 && (hpActor.reproCd || 0) <= 0 && r >= (hpActor.noBreedUntilRound || 0);
            if (canBreed3 && Math.random() < 0.72) {
              hpActor.pendingRepro = true;
              hpActor.reproCd = 2;
              this._emitAction(3, 3, "heal", "cross", "筑巢繁殖", "reproduce");
              this._emitBanner("event", `${hpActor.name}正在筑巢繁殖`, "下回合开始将恢复 +2 血量", isMam && rs.creCortexRaid && rs.creWinterModalDone ? "可趁夜袭扰产卵地打断其繁育！" : "");
              this._addLog(`🥚 ${hpActor.name}在焦土间勉力繁殖续命，下回合将恢复 +2 血量！`, "warn");
            } else {
              // 先正常啃食/刨食植物，紧接着再触发全屏震荡踩踏或俯冲抢巢（绝不用捕食箭头！）
              if (alivePlants.length > 0) {
                const pt = alivePlants[0];
                const bite = pt.replacedByAngio ? 0.5 : 1;
                this._creApplyHp(pt, -bite);
                this._creApplyHp(hpActor, 1);
                hpActor.consecMiss = 0;
                this._emitPredation(3, pt.pid, `刨食-${fmtHp(bite)}`, "attack");
                this._addLog(`🦕 ${hpActor.name}在焦土上拼命刨食${pt.name}（植物 -${fmtHp(bite)}，自身 +1）。`, "info");
                this._pushState(false);
                await this._sleep(260);
              } else {
                hpActor.consecMiss = (hpActor.consecMiss || 0) + 1;
                this._addLog(`🦕 ${hpActor.name}在枯萎焦土上找不到足够鲜叶，饥肠辘辘。`, "info");
              }

              if (Math.random() < 0.35 && me.alive) {
                let hDmg = 1;
                if (isMam && (rs.creCorridorLevel || 0) >= 2) hDmg = 0.5;
                if (!isMam && rs.creZone !== "coast" && rs.creDinoWave === 1) hDmg = 0.5;
                if (isMam && rs.creHeavyFetus) hDmg = 0.5;
                this._creApplyHp(me, -hDmg);
                const atkTitle = isMam
                  ? (rs.creDinoWave === 1 ? "狂躁踩踏" : (rs.creDinoWave === 2 ? "强闯洞穴" : "幼群冲撞"))
                  : (rs.creDinoWave <= 2 ? "俯冲抢巢" : "灌丛冲撞");
                triggerCreScreenShake();
                this._emitBanner("event", `${hpActor.name} · ${atkTitle}`, isMam ? "绝境中的植食恐龙掀起地表冲击" : "无枝可栖的对手凶悍冲撞你的栖所", `你承受 -${fmtHp(hDmg)} 血`);
                this._addLog(`⚠️ ${hpActor.name}紧接着对你发动${atkTitle}（你 -${fmtHp(hDmg)} 血）！`, "dmg");
                this._pushState(false);
                await this._sleep(440);
                if (!me.alive) {
                  this._creTriggerFailure(level, isMam ? "cm_tremor_crush" : "cb_swoop_fall");
                  return;
                }
                if (!isMam && rs.creDinoWave <= 2 && !rs.creBirdNestStealShown && level.storyEvents && level.storyEvents.birdNestStealFirst) {
                  rs.creBirdNestStealShown = true;
                  await this._creShowStoryModal({ ...level.storyEvents.birdNestStealFirst, preDelayMs: 360 });
                  if (isStale()) return;
                }
              }
            }

            const herbWinterDrain = (rs.creDinoWave === 1 && r < 16) ? 0.5 : (rs.creDinoWave === 1 ? 1 : 0.5);
            this._creApplyHp(hpActor, -herbWinterDrain);
            if (!hpActor.alive) {
              hpActor.exitLabel = rs.creDinoWave === 3 ? "已灭绝" : "已淘汰";
              this._addLog(`🦴 ${hpActor.name}终究熬不过漫长寒冬，退出了这片荒原。`, "info");
            }
          }
        } else if (pid === 4) {
          // 9b 鸟类线：白垩真兽在撞击后会主动对正在繁殖的恐龙发动夜间袭扰，展现哺乳类瓦解恐龙的作用！
          const birdBreedingDino = !isMam && rs.crePostImpact
            ? [this.game.players[1], this.game.players[3]].find(d => d && d.alive && d.pendingRepro)
            : null;
          if (birdBreedingDino && Math.random() < 0.70) {
            birdBreedingDino.pendingRepro = false;
            birdBreedingDino.sabotagedReproAmt = 0.5;
            birdBreedingDino.noBreedUntilRound = r + 2;
            this._creApplyHp(hpActor, 0.5);
            hpActor.consecMiss = 0;
            this._emitPredation(4, birdBreedingDino.pid, "真兽夜袭破卵", "attack");
            this._addLog(`🌙 白垩真兽趁夜潜入${birdBreedingDino.name}的产卵地盗食恐龙蛋，重挫了它的本轮繁殖（真兽 +0.5 血）！`, "good");
            this._pushState(false);
            await this._sleep(380);
            if (!rs.creMammalRaidShown && level.storyEvents && level.storyEvents.mammalRaidFirst) {
              rs.creMammalRaidShown = true;
              await this._creShowStoryModal({ ...level.storyEvents.mammalRaidFirst, preDelayMs: 360 });
              if (isStale()) return;
            }
            continue;
          }
          // 4 号位：分散挑选血量最充裕的植物（绝不反复集火古果或新萌发的古睡莲丛）
          const targetPlant = alivePlants[0];
          if (targetPlant) {
            const canSweepNow = (r - (rs.creLastSweepRound || -9)) >= 2;
            const doSweep = isMam && canSweepNow && targetPlant.hp > 2 && Math.random() < (rs.crePostImpact ? 0.40 : 0.60);
            const plantLoss = doSweep ? 1 : 0.5;
            this._creApplyHp(targetPlant, -plantLoss);
            this._creApplyHp(hpActor, 1);
            hpActor.consecMiss = 0;
            this._emitPredation(4, targetPlant.pid, doSweep ? "扫荡囤粮-1" : "觅食-0.5", "attack");
            if (doSweep) {
              rs.creSweptPlantPid = targetPlant.pid;
              rs.creLastSweepRound = r;
              this._addLog(`🐿️ ${hpActor.name}抢先扫荡了${targetPlant.name}的花果囤回洞穴（植物 -1，自身 +1），下回合你将无法再啃食${targetPlant.name}！`, "warn");
            } else {
              this._addLog(`🐿️ ${hpActor.name}啃食了${targetPlant.name}（植物 -0.5，自身 +1）。`, "info");
            }
          } else {
            hpActor.consecMiss = (hpActor.consecMiss || 0) + 1;
            this._addLog(`🐿️ ${hpActor.name}四处翻找休眠种子与腐根，勉强维生。`, "info");
          }
        } else if (pid === 5) {
          const partner = hpActor.facultativePartnerId != null ? this.game.players[hpActor.facultativePartnerId] : null;
          if (!rs.crePlantsDormant && partner && partner.alive) {
            this._creApplyHp(partner, -0.5);
            this._creApplyHp(hpActor, 0.5);
            hpActor.consecMiss = 0;
            this._emitAction(5, partner.pid, "heal", "bond", "兼性共生", "symbiosis_facultative");
            this._addLog(`🤝 ${hpActor.name}与${partner.name}维持兼性互利共生（古果光合分流 -0.5，${hpActor.name} +0.5 血）。`, "info");
          } else {
            this._creApplyHp(hpActor, 0.5);
            hpActor.consecMiss = 0;
            this._addLog(`🪲 ${hpActor.name}在腐木与湿泥层中啃食碎屑维生（+0.5 血）。`, "info");
            if (rs.crePostImpact && !rs.creBeetleDetritusShown && level.storyEvents && level.storyEvents.beetleDetritusFirst) {
              rs.creBeetleDetritusShown = true;
              this._pushState(false);
              await this._creShowStoryModal({ ...level.storyEvents.beetleDetritusFirst, preDelayMs: 420 });
              if (isStale()) return;
            }
          }
        }

        // 食草动物连续 2 回合未进食触发真实饥饿扣血
        if (hpActor.alive && (hpActor.consecMiss || 0) >= 2) {
          hpActor.consecMiss = 0;
          this._creApplyHp(hpActor, -1);
          this._addLog(`🍂 ${hpActor.name}连续两回合断粮，因饥饿扣血 -1！`, "info");
          if (!hpActor.alive) hpActor.exitLabel = "饥饿淘汰";
        }
        this._pushState(false);
      }

      // ---- 6, 7, 8 号位植物回合（光合作用 / 火山灰损耗 / 寒冬枯耗 / 被子植物自然替代） ----
      await this._creRunPlantsTurn(level, runSeq);
      if (isStale()) return;

      // ---- 回合末玩家真实饥饿判定 ----
      this.game.activePid = null;
      this.game.phase = "ai";
      const hungerLimit = (isMam && rs.creDeepTorpor) ? 3 : 2;
      if (fedThisTurn) {
        rs.creConsecMiss = 0;
      } else {
        rs.creConsecMiss = (rs.creConsecMiss || 0) + 1;
        if (rs.creConsecMiss >= hungerLimit) {
          const starveDmg = 1;
          this._creApplyHp(me, -starveDmg);
          this._emitAction(me.pid, me.pid, "attack", "🍂", `饥饿-${fmtHp(starveDmg)}`, "predation");
          this._addLog(
            (isMam && rs.creCortexRaid)
              ? `🍂 连续 ${hungerLimit} 回合未能进食，高耗能新皮层令饥饿消耗加剧（你 -${fmtHp(starveDmg)} 血）！`
              : `🍂 连续 ${hungerLimit} 回合未能进食，你因饥饿扣血 -${fmtHp(starveDmg)}！`,
            "dmg"
          );
          this._pushState(false);
          await this._sleep(360);
          if (!me.alive) {
            this._creTriggerFailure(level, isMam ? (rs.crePostImpact ? "cm_winter_starve" : "cm_squeeze_starve") : "cb_acid_starve");
            return;
          }
          await this._creCheckAmnioticEgg(level);
          if (isStale()) return;
        }
      }

      // ---- 回合末严寒与酸雨环境消耗结算（R13 已提前在剧情弹窗里明确告知） ----
      let envDrain = 0;
      if (rs.crePostImpact && r >= 13) {
        if (isMam) {
          let cold = rs.creFernSpike ? 0 : ((r % 2 === 1) ? 1 : 0.5);
          if (rs.creHuddle && (rs.creCorridorLevel || 0) >= 2 && !rs.creFernSpike) cold = 0;
          if (rs.creHuddle && !rs.creFernSpike) cold -= 0.5;
          if ((rs.creCorridorLevel || 0) >= 2 && !rs.creFernSpike) cold -= 0.5;
          if (rs.creLoneAttack && !rs.creFernSpike) cold = Math.max(cold, (r % 2 === 1) ? 1.5 : 1);
          if (rs.creDeepTorpor && !rs.creFernSpike) cold = Math.max(cold, ((rs.creFatReserve || 0) >= 2 && r <= 17) ? 0.5 : 1.5);
          if (rs.creHeavyFetus && r >= 20) cold = Math.max(cold, 1.5);
          if (rs.creSubterranean && r >= 27) cold = Math.max(cold, r === 27 ? 2.5 : 2);
          envDrain = clampVal(cold, 0, 2.5);
        } else {
          let hazard = rs.creFernSpike ? 0 : ((rs.creZone === "coast") ? (r === 13 ? 0.5 : 1.5) : 0.5);
          if (rs.creFastGrowth && !rs.creFernSpike) hazard -= 0.5;
          if ((rs.creShelterLevel || 0) >= 2 && rs.creZone === "coast" && !rs.creFernSpike) hazard -= 0.5;
          if (rs.creCanopyHold) hazard = Math.max(hazard, !rs.creFernSpike ? ((r % 2 === 1) ? 1.5 : 1) : 0.5);
          if (rs.creSlowPrecocial && r >= 14) hazard = Math.max(hazard, r <= 25 ? 1 : 0.5);
          if (rs.creMarineScavenge && r >= 20) hazard = Math.max(hazard, (r % 2 === 1) ? 2 : 1.5);
          // 若拥有跨区转场却始终不点转场，滞留海岸/寒地将承受递增环境惩罚
          if (rs.creCanRelocate && rs.creZone === "coast" && r >= 16 && !rs.creFernSpike) hazard = Math.max(hazard, 2);
          if (rs.creCanRelocate && rs.creZone === "polar" && r >= 25) hazard = Math.max(hazard, 1.5);
          if (rs.creTerrorBird && r >= 27) hazard = Math.max(hazard, 2);
          envDrain = clampVal(hazard, 0, 2.5);
        }
      }

      if (envDrain > 0) {
        const roundedDrain = Math.round(envDrain * 2) / 2;
        this._creApplyHp(me, -roundedDrain);
        this._emitAction(me.pid, me.pid, "attack", "❄️", `寒潮-${fmtHp(roundedDrain)}`, "predation");
        this._addLog(
          isMam
            ? `❄️ 撞击寒冬严寒与恒温代谢消耗结算（你 -${fmtHp(roundedDrain)} 血）。`
            : `🌧️ 酸雨与严寒环境消耗结算（你 -${fmtHp(roundedDrain)} 血）。`,
          "dmg"
        );
        this._pushState(false);
        await this._sleep(280);
        if (!me.alive) {
          let envDeath = isMam ? "cm_winter_starve" : "cb_acid_starve";
          if (isMam && rs.creLoneAttack && !rs.creFernSpike) envDeath = "cm_lone_freeze";
          if (!isMam && rs.creTerrorBird && rs.creFernSpike) envDeath = "cb_terror_backfire";
          else if (!isMam && rs.creCanopyHold && rs.creZone === "coast") envDeath = "cb_canopy_acid";
          this._creTriggerFailure(level, envDeath);
          return;
        }
        await this._creCheckAmnioticEgg(level);
        if (isStale()) return;
      }

      // ---- 回合末演化三选一 ----
      const qMap = { 4: "q1", 8: "q2", 19: "q3", 26: "q4" };
      if (qMap[r] && !rs.creChoices[qMap[r]]) {
        const ok = await this._creRunChoice(level, qMap[r]);
        if (!ok || isStale()) return;
      }

      if (r >= level.maxRounds) {
        await this._creTriggerOutcome(level);
        return;
      }

      this.game.roundNum += 1;
      this._pushState(false);
    }
  };

  async function resumeCreCheckpoint(engine, cpKey) {
    const cp = engine.checkpoints && engine.checkpoints[cpKey];
    const ch = engine.activeChapter;
    if (!cp || !ch) return;
    const level = ch.level;

    engine.active = true;
    engine._creRunSeq = (engine._creRunSeq || 0) + 1;
    const mySeq = engine._creRunSeq;
    engine.game.roundNum = cp.roundNum;
    engine.game.players = JSON.parse(JSON.stringify(cp.players));
    engine.runState = copyRunState(cp.runState);
    engine.runState.creEggCp = null;
    engine.game.currentEvent = cp.currentEvent;
    engine.game.currentEventDesc = cp.currentEventDesc;
    engine.game.myPrompt = null;
    engine.game.phase = "ai";
    engine.game.activePid = null;

    const idx = CP_ORDER.indexOf(cpKey);
    if (idx >= 0) {
      for (let i = idx; i < CP_ORDER.length; i++) {
        const k = CP_ORDER[i];
        if (k !== cpKey) delete engine.checkpoints[k];
      }
    }
    if (cp.choiceKey) delete engine.runState.creChoices[cp.choiceKey];

    ensureCreBgm();
    setCreBodyTone(
      engine.runState.creFernSpike
        ? "sc-cre-body-dawn"
        : (engine.runState.crePostImpact
          ? (engine.runState.creZone === "polar" ? "sc-cre-body-polar" : (engine.runState.creZone === "oasis" ? "sc-cre-body-oasis" : "sc-cre-body-winter"))
          : "")
    );
    engine._pushState(true);

    if (cp.choiceKey) {
      const ok = await engine._creRunChoice(level, cp.choiceKey);
      if (!ok || !engine.active || mySeq !== engine._creRunSeq) return;
      engine.game.roundNum += 1;
      engine._pushState(false);
    }
    engine._creRunRound(level, mySeq);
  }

  // --------------------------------------------------------------------------
  // 章节插件工厂（registerChapter）
  // --------------------------------------------------------------------------
  function createCretaceousPlugin(chapterId, level, portraits) {
    const isMam = chapterId === "cretaceous_mammal";
    const fossilKey = isMam ? "cre_a_fossil" : "cre_b_fossil";
    const sceneArt = isMam
      ? {
          cre_bloom: level.art.bloom,
          cre_ash: level.art.ash,
          [fossilKey]: level.art.fossil,
          cre_impact: level.art.impact,
          cre_winter: level.art.winter,
          cre_volcano: level.art.volcano,
          cre_dawn: level.art.dawn
        }
      : {
          cre_coast: level.art.coast,
          cre_polar: level.art.polar,
          cre_oasis: level.art.oasis,
          [fossilKey]: level.art.fossil,
          cre_impact: level.art.impact,
          cre_winter: level.art.winter,
          cre_volcano: level.art.volcano,
          cre_dawn: level.art.dawn
        };

    return {
      id: chapterId,
      level,
      dlcId: null,
      storeUrl: null,
      bgmTrack: "cretaceous",
      portraits,
      sceneArt,
      traitIcons: CRE_TRAIT_ICONS,
      bodyClasses: [isMam ? "sc-campaign-cretaceous-mammal" : "sc-campaign-cretaceous-bird"],
      transientBodyClasses: ["sc-cre-body-impact", "sc-cre-body-winter", "sc-cre-body-polar", "sc-cre-body-oasis", "sc-cre-body-dawn"],
      initialGameConfig: {
        currentEraBuffs: isMam ? ["哺乳类"] : ["鸟类"],
        currentEvent: isMam ? "白垩纪花海林缘" : "白垩纪海岸长空",
        currentEventDesc: isMam
          ? "被子植物初绽、多瘤齿兽频频扫果抢食，霸王龙巡游林缘。"
          : "华夏反鸟封锁古果高枝，神龙翼龙低空巡航海岸，今鸟在夹缝中搏出航道。"
      },
      createRunState: () => ({
        creChoices: {},
        creFirstWrongCp: null,
        creEggCp: null,
        creEggUsed: false,
        creAmbushArmed: null,
        creLastAmbushRound: -9,
        creReproCd: 0,
        crePendingRepro: false,
        crePendingReproAmt: 2,
        creMigrateCd: 0,
        creMigrateSkipParasite: false,
        creConsecMiss: 0,
        creSweptPlantPid: null,
        creLastSweepRound: -9,
        crePsychUnlockedNames: {},
        crePendingSeedSow: false,
        creBeetleDetritusShown: false,
        creBirdNestStealShown: false,
        creTroodonRaidDetectedShown: false,
        creFeignedInjuryShown: false,
        creRelocPolarHintShown: false,
        creRelocOasisHintShown: false,
        creMammalRaidShown: false,
        creRaidFailStreak: 0,
        crePsychWarBlockedPid: null,
        crePsychWarCd: 0,
        creBossWarnShown: false,
        creRaidDetectedShown: false,
        creR2ThreatDone: false,
        creR6SqueezeDone: false,
        creForageSqueeze: false,
        creDeccanDone: false,
        creStarWarnDone: false,
        crePostImpact: false,
        creWinterModalDone: false,
        crePlantsDormant: false,
        creFernWarnDone: false,
        creFernSpike: false,
        creDinoExtinctDone: false,
        creDinoWave: 1,
        // 战报统计
        creRaidsSucceeded: 0,
        creHuntsSurvived: 0,
        creSeedsSown: 0,
        // 9a 哺乳线
        creHuddle: false,
        creLoneAttack: false,
        creCortexRaid: false,
        creDeepTorpor: false,
        creFastGen: false,
        creHeavyFetus: false,
        creDaylight: false,
        creSubterranean: false,
        creCorridorLevel: 0,
        creCorridorModalDone: false,
        creFatReserve: 0,
        creFatModalDone: false,
        // 9b 鸟类线
        creZone: "coast",
        creCanRelocate: false,
        creCanopyHold: false,
        creFastGrowth: false,
        creSlowPrecocial: false,
        creSeedDispersal: false,
        creMarineScavenge: false,
        creSmallRadiate: false,
        creTerrorBird: false,
        creShelterLevel: 0,
        creShelterModalDone: false,
        creMarineForageCount: 0
      }),
      start: (engine, opts = {}) => {
        injectCreStyleOnce();
        warmCreAssets(level, portraits);
        ensureCreBgm();
        engine.chapterId = chapterId;
        engine._prepareChapterStart(chapterId, { recordGenericAttempt: true });
        if (opts === true || (opts && opts.skipIntro)) {
          engine._hideCinema();
          engine.activeChapter.onBeginMatch(engine);
        } else {
          engine._playIntroSlide(0);
        }
      },
      onBeginMatch: (engine) => {
        injectCreStyleOnce();
        ensureCreBgm();
        setCreBodyTone("");
        engine._creHydrateCustomFields(level);
        engine._emitBanner("era", level.chapterName, level.chapterSubtitle, level.goalShort);
        engine._creRunSeq = (engine._creRunSeq || 0) + 1;
        engine.game.myPrompt = null;
        engine.game.phase = "ai";
        engine.game.activePid = null;
        engine._pushState(true);
        engine._creRunRound(level, engine._creRunSeq);
      },
      getGoalText: (engine) => {
        const r = engine.game?.roundNum || 1;
        const rs = engine.runState || {};
        const tag = `（第 ${r}/${level.maxRounds} 回合）`;
        if (isMam) {
          if (!rs.crePostImpact) {
            if (rs.creCortexRaid && (rs.creCorridorLevel || 0) < 2) {
              return `目标：打通两段地下廊道（${rs.creCorridorLevel || 0}/2），为真兽群落筑牢虫源与退路${tag}`;
            }
            if (rs.creDeepTorpor && (rs.creFatReserve || 0) < 2) {
              return `目标：趁花海余粮尚存囤积休眠脂储备（${rs.creFatReserve || 0}/2）${tag}`;
            }
            if (r >= 9) {
              return `目标：在火山灰与多瘤齿兽抢食中守住进食节奏，提防气候异动${tag}`;
            }
            return `目标：与多瘤齿兽争夺古果与甲虫，在巨兽林立的花海稳住血线${tag}`;
          }
          if (rs.creFernSpike) {
            return `目标：在新生被子植物铺开之际化解矮化驰龙反扑，迎接白昼黎明${tag}`;
          }
          if (rs.creDinoWave === 2) {
            return `目标：化解伤齿龙暗夜捕杀与奇异龙抢穴，伺机夜袭破坏其繁殖${tag}`;
          }
          return `目标：熬过焦土严寒，防范霸王龙扑杀与三角龙踩踏并破坏恐龙繁殖${tag}`;
        } else {
          const zoneName = (level.zones.find(z => z.id === rs.creZone) || level.zones[0]).name;
          if (!rs.crePostImpact) {
            if (rs.creCanopyHold && (rs.creShelterLevel || 0) < 2) {
              return `目标：在海岸崖壁修筑岩洞栖巢（${rs.creShelterLevel || 0}/2），巩固原生地防线${tag}`;
            }
            return `目标：冲破华夏反鸟树冠封锁与神龙翼龙截杀，在海岸长空夺下生存航道${tag}`;
          }
          if (rs.creFernSpike) {
            return `目标：${rs.creSeedDispersal ? "播撒先锋种子加速被子植物接管" : "稳住补给"}，在${zoneName}熬过孤岛矮暴龙反扑${tag}`;
          }
          if (rs.creCanRelocate && rs.creZone === "coast" && r >= 14) {
            return `目标：酸雨剧增，尽快发动跨区转场飞赴高纬极夜避难所${tag}`;
          }
          if (rs.creCanRelocate && rs.creZone !== "oasis" && r >= 23) {
            return `目标：火山海岸透光，尽快跨区转场空降火山绿洲${tag}`;
          }
          return `目标：在${zoneName}化解掠食者扑杀并熬过严寒酸雨${tag}`;
        }
      },
      decorateCard: (engine, p, card) => {
        if (card) {
          const existingBreed = card.querySelector(".sc-cre-breed-badge");
          if (p.alive && p.pendingRepro) {
            if (!existingBreed) {
              const b = document.createElement("span");
              b.className = "sc-cre-breed-badge";
              b.innerHTML = isMam && engine.runState?.creCortexRaid && engine.runState?.creWinterModalDone
                ? `${DINO_EGG_SVG}<span>产卵繁殖中 · 可夜袭</span>`
                : `${DINO_EGG_SVG}<span>产卵繁殖中</span>`;
              (card._parts?.attrs || card).appendChild(b);
            }
          } else if (existingBreed) {
            existingBreed.remove();
          }
        }
        if (!p.alive && !p.isSelf && card._parts) {
          const label = (p.pid === 6 && !p.replacedByAngio) ? "已枯萎" : (p.exitLabel || "已淘汰");
          if (card._parts.hpNumber) card._parts.hpNumber.textContent = label;
          if (card._parts.fossilSlot) {
            card._parts.fossilSlot.innerHTML = `<span class="fossil-stamp" aria-hidden="true">${escapeHtml(label)}</span>`;
          }
        }
        if (isPlant(p) && p.alive && card._parts) {
          const cap = p.maxPlantHp || 9;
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
        const rs = engine.runState || {};
        const eligible = CP_ORDER.filter(k => engine.checkpoints && engine.checkpoints[k]);
        const eggCp = (retryMode && retryMode.creEggCp) || rs.creEggCp || null;
        const firstWrongCp = (retryMode && retryMode.creFirstWrongCp) || rs.creFirstWrongCp || null;
        const recommended = (eggCp && eligible.includes(eggCp))
          ? eggCp
          : ((firstWrongCp && eligible.includes(firstWrongCp)) ? firstWrongCp : null);

        const customRetryHtml = eligible.map(key => {
          const label = engine.checkpoints[key].label || key;
          if (key === recommended) {
            return `<button type="button" data-cre-cp="${escapeHtml(key)}" class="sc-lobby-btn-primary px-4 py-2 rounded-xl text-xs sm:text-sm">${escapeHtml(label)}（推荐）</button>`;
          }
          return `<button type="button" data-cre-cp="${escapeHtml(key)}" class="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sky-100 text-xs transition">${escapeHtml(label)}</button>`;
        }).join("");

        return {
          scene: fossilKey,
          logSummary: `📜 演化日志已记录：第 ${ch.attempts} 次白垩纪试错，已解锁记录 ${ch.notes.length} 项`,
          restartLabel: "快速重开（跳过开场）",
          onlyCustomRetry: false,
          customRetryHtml,
          bindCustomEvents: (eng) => {
            document.querySelectorAll("[data-cre-cp]").forEach(btn => {
              btn.onclick = () => {
                safeSound("click");
                eng._hideCinema();
                resumeCreCheckpoint(eng, btn.dataset.creCp);
              };
            });
          }
        };
      },
      onExit: (engine) => {
        engine._creRunSeq = (engine._creRunSeq || 0) + 1;
        if (engine.game) {
          engine.game.myPrompt = null;
          engine.game.activePid = null;
        }
        engine.checkpoints = {};
        setCreBodyTone("");
      },
      readArchive: (ledger) => {
        const ch = getChapterLedger(ledger, chapterId);
        const savedChoices = Array.isArray(ch.choices) ? ch.choices : [];
        const allChoices = [];
        for (const qKey of ["q1", "q2", "q3", "q4"]) {
          const qSpec = level.choices[qKey];
          if (!qSpec) continue;
          const prefix = qKey.slice(1);
          for (const opt of qSpec.options) {
            if (opt.key === qSpec.correctKey) continue;
            const id = `${qKey}_${opt.key}`;
            allChoices.push({
              id,
              key: `${prefix}${opt.key}`,
              label: opt.label || opt.name,
              deathTitle: opt.role === "egg" ? (opt.deathTitle || opt.label) : (opt.resultTitle || opt.label),
              unlocked: savedChoices.includes(id)
            });
          }
        }
        const miracles = (level.miracles || []).map(m => ({
          ...m,
          unlocked: (ch.miracles || []).includes(m.id)
        }));
        return {
          attempts: ch.attempts,
          cleared: ch.cleared,
          allChoices,
          collected: allChoices.filter(c => c.unlocked),
          totalChoices: allChoices.length,
          choiceTitle: isMam ? "白垩纪 · 哺乳线 错误选项图鉴" : "白垩纪 · 鸟类线 错误选项图鉴",
          choiceCountLabel: "已探索分支选项",
          notesTitle: isMam ? "白垩纪哺乳线演化观察笔记" : "白垩纪鸟类线演化观察笔记",
          notes: (level.archiveNotes || []).map(item => ({
            title: item.title,
            unlocked: (ch.notes || []).includes(item.id),
            text: item.text
          })),
          miracles,
          traitHint: isMam
            ? "完成白垩纪哺乳线正史黎明通关可永久记录新生代真兽类奠基特征。"
            : "完成白垩纪鸟类线正史逐光通关可永久记录新生代今鸟亚纲奠基特征。",
          traits: ch.cleared
            ? (isMam
                ? ["松散母系集群与共享巢穴", "新皮层扩张与机会主义袭扰", "缩短世代周期与高效哺乳接力", "试探晨昏与白昼生态位"]
                : ["地磁导航与跨区长距巡航", "快速生长与高效换羽迭代", "远距携种与先锋共生", "保持中小体型与高泛化快速辐射"])
            : []
        };
      }
    };
  }

  Shared.registerChapter(createCretaceousPlugin("cretaceous_mammal", mamLevel, global.CRETACEOUS_MAMMAL_PORTRAITS));
  Shared.registerChapter(createCretaceousPlugin("cretaceous_bird", birdLevel, global.CRETACEOUS_BIRD_PORTRAITS));
})(window);
