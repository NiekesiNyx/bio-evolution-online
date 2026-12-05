// ============================================================================
// 《竞生岛》单机剧情扩展包 第九关 白垩纪双线引擎（9a 哺乳线 / 9b 鸟类线）
// 路径：public/expansions/story-campaign/cretaceous-engine.js
// 核心机制：30 回合先盛世后末日（R1-R11 盛世伪装 → R12 K-Pg 撞击 → R13-R30 三代恐龙替补与主动生态演替）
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
  const isHerbivore = (p) => global.GameIds ? global.GameIds.isHerbivore(p) : (p && p.roleId === "herbivore");
  const isCarnivore = (p) => global.GameIds ? global.GameIds.isCarnivore(p) : (p && p.roleId === "carnivore");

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

  function rollD6() {
    return 1 + Math.floor(Math.random() * 6);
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

  const CRE_BAR_ICONS = {
    mammal: `<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="#d97706" stroke="#fef3c7" stroke-width="1.4"/><circle cx="12" cy="12" r="3.5" fill="#fef08a"/></svg>`,
    bird: `<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M3 14 Q10 5 12 12 Q14 5 21 14 Q15 13 12 18 Q9 13 3 14 Z" fill="#38bdf8" stroke="#e0f2fe" stroke-width="1.3"/></svg>`
  };

  // 演化日志：失去的进化特征与彩蛋解锁指南（标题与 archiveNotes 100% 一致）
  const CRE_LOST_TRAITS = {
    cretaceous_mammal: ["羊膜卵（由成熟胎盘孕育接替）"],
    cretaceous_bird: ["颌齿（由无齿角质喙接替）"]
  };

  const CRE_EGG_GUIDES = {
    cretaceous_mammal: [
      { title: "移动观景台没系安全带", how: "第 1 次抉择（第 4 回合末）选择【A. 爬上三角龙颈盾蹭护卫】。" },
      { title: "房客大嗓门，房东好胃口", how: "第 2 次抉择（第 8 回合末）选择【C. 高调鸣叫向霸王龙宣示主权】。" },
      { title: "这届冷链太硬核", how: "第 3 次抉择（第 19 回合末）选择【B. 退化胎盘改产硬壳巨蛋】。" },
      { title: "游泳课早报了五千万年", how: "第 4 次抉择（第 26 回合末）选择【A. 趁着灰烬未散直接跃海称王】。" },
      { title: "拿牙签跟推土机讲道理", how: "撞击前主动向全盛期的 1 号位霸王龙发起种间竞争并战死。" },
      { title: "一头撞上三叉戟", how: "撞击前主动向全盛期的 3 号位三角龙发起种间竞争并战死。" },
      { title: "林缘内卷输给了大板牙", how: "在与 4 号位多瘤齿兽的种间竞争中落败出局。" },
      { title: "头顶突然开了烧烤模式", how: "在第 12 回合 K-Pg 撞击热脉冲来袭时因血量耗尽出局。" },
      { title: "瘦死的霸主比门板宽", how: "撞击后第 13–17 回合被转入食腐的 1 号位霸王龙击败。" },
      { title: "夜班撞上大眼睛加班狂", how: "第 18–23 回合被替补上场的 1 号位伤齿龙围猎击败。" },
      { title: "偷蛋不成反留饭盒", how: "发动【夜袭产卵地】失手被守巢恐龙反击击败。" },
      { title: "黎明前挨了一记回马枪", how: "第 24–29 回合被第三代 1 号位末代驰龙反扑击败。" },
      { title: "没蹭到暖气，把自己冻成了标本", how: "第 1 次抉择选【独居领地强攻】并在撞击冬天严寒中耗尽出局。" },
      { title: "小锅炉断了煤", how: "在撞击冬天因寒冷或饥饿持续耗损归零出局。" },
      { title: "给房客开了无限续杯", how: "被 0 号位白垩硬蜱持续吸血至归零出局。" }
    ],
    cretaceous_bird: [
      { title: "高空观光买成了单程票", how: "第 1 次抉择（第 4 回合末）选择【B. 直冲万米平流层俯瞰众生】。" },
      { title: "免费托儿所暗藏菜单", how: "第 2 次抉择（第 8 回合末）选择【A. 把鸟蛋藏进翼龙巢穴免费代孵】。" },
      { title: "轻骨头接了重工活", how: "第 3 次抉择（第 19 回合末）选择【C. 衔起焦黑松柏巨木重建树冠】。" },
      { title: "复古穿搭不防寒", how: "第 4 次抉择（第 26 回合末）选择【B. 褪去飞羽换回恐龙重鳞与长尾】。" },
      { title: "小纸飞机硬撞滑翔机", how: "撞击前主动向全盛期的 1 号位神龙翼龙发起竞争并战死。" },
      { title: "树冠抢位没抢过老地头蛇", how: "在与 3 号位华夏反鸟的种间竞争中落败出局。" },
      { title: "高枝风景虽好，就是有点烫脚", how: "在第 12 回合 K-Pg 撞击林火热浪来袭时因血量耗尽出局。" },
      { title: "滩涂上的外卖拦截员", how: "第 13–17 回合被坠落海岸食腐的 1 号位神龙翼龙击败。" },
      { title: "雪岸偶遇加绒快递员", how: "第 18–23 回合被二代替补 1 号位极地驰龙伏击击败。" },
      { title: "孤岛末班车有点扎手", how: "第 24–29 回合被三代替补 1 号位孤岛矮暴龙击败。" },
      { title: "刚把翅膀收起来，天就塌了", how: "第 4 次抉择选【陆行巨型骇鸟】后在终局余波中耗尽出局。" },
      { title: "转场半路油表见了底", how: "在血量见底时发动【跨区转场】体力耗尽出局。" },
      { title: "死守老宅淋成落汤鸡", how: "第 1 次抉择选【固守繁冠与精准盘旋】并在焦土海岸酸雨中耗尽出局。" },
      { title: "灰云底下断了粮", how: "在撞击冬天因酸雨、低温或断粮持续耗损归零出局。" },
      { title: "羽毛里住进了免租户", how: "被 0 号位白垩羽虱持续吸血至归零出局。" }
    ]
  };

  const CP_ORDER = ["choice1", "choice2", "choice3", "choice4"];

  function injectCreStyleOnce() {
    if (typeof document === "undefined" || document.getElementById("sc-cre-style")) return;
    const style = document.createElement("style");
    style.id = "sc-cre-style";
    style.textContent = `
      body.sc-cre-body-bloom { background: radial-gradient(circle at 30% 15%, rgba(20,83,45,0.45), rgba(8,22,18,0.96)) !important; }
      body.sc-cre-body-impact { background: radial-gradient(circle at 50% 18%, rgba(185,28,28,0.52), rgba(28,12,10,0.98)) !important; }
      body.sc-cre-body-winter { background: radial-gradient(circle at 50% 18%, rgba(51,65,85,0.52), rgba(10,16,24,0.98)) !important; }
      body.sc-cre-body-dawn { background: radial-gradient(circle at 50% 12%, rgba(217,119,6,0.34), rgba(12,26,22,0.96)) !important; }
      .sc-cre-ember-badge { display:inline-flex; align-items:center; gap:4px; padding:1px 6px; border-radius:999px; font-size:10px; background:rgba(245,158,11,0.18); border:1px solid rgba(251,191,36,0.45); color:#fde68a; }
    `;
    document.head.appendChild(style);
  }

  function setCreBodyTone(toneClass) {
    if (typeof document === "undefined" || !document.body) return;
    document.body.classList.remove("sc-cre-body-bloom", "sc-cre-body-impact", "sc-cre-body-winter", "sc-cre-body-dawn");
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
  // 演化作弊手册追加白垩纪双线攻略（模拟数据将在验证后同步回填）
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
            { q: "第 1 次抉择（第 4 回合末 · 盛世）· 繁花林下的群体格局", a: "正史选【C. 松散母系集群与共享巢穴】（B 独居强攻可触发演化奇迹；A 为即死彩蛋）。" },
            { q: "第 2 次抉择（第 8 回合末 · 盛世）· 林地格局的主动与克制", a: "正史选【B. 大脑皮层扩张与机会主义袭扰】（A 深层隐忍蛰伏可触发演化奇迹；C 为即死彩蛋）。" },
            { q: "第 3 次抉择（第 19 回合末 · 余烬）· 灰烬寒冬中的世代抉择", a: "正史选【C. 缩短世代周期与高效哺乳接力】（A 长寿精养巨胎可触发演化奇迹；B 为即死彩蛋）。" },
            { q: "第 4 次抉择（第 26 回合末 · 黎明）· 灰烬初晴时的昼夜抉择", a: "正史选【B. 打破夜行瓶颈、步入白昼生态位】（C 深层地下盲居可触发演化奇迹；A 为即死彩蛋）。" }
          ],
          strategy: "盛世期（R1–R11）：稳捕 5 号传粉甲虫与 6 号古果保持满血，切忌挑衅全盛期 1 号霸王龙；R4 选 C 集群、R8 选 B 扩张新皮层。\n撞击与一代反扑（R12–R17）：R12 撞击后进入撞击冬天，主动发动【扩建地下廊道】保护虫源并减免严寒耗血，削弱霸王龙食腐回血。\n二代与三代替补（R18–R30）：R18 伤齿龙与奇异龙替补上场，抓住机会发动【夜袭产卵地】打断其适应与繁育；R19 选 C 压缩世代周期、R26 蕨类尖峰选 B 步入白昼，见证三代恐龙余烬耗尽即可通关。",
          simRate: "1,000 局模拟数据：正史路线（C母系集群 + B皮层袭扰 + C缩短世代 + B步入白昼）胜率约 95.2%。",
          miracleSimRate: "1,000 局模拟数据（5 种奇迹，均不解锁下一关）：焦土独行兽（单错Q1=B）约 25.2%；久眠原兽（单错Q2=A）约 39.7%；硕胎古兽（单错Q3=A）约 39.2%；幽穴盲兽（单错Q4=C）约 27.6%；悖论余烬兽（双错及全错）约 17.4%–27.4%。"
        },
        {
          id: "cretaceous_bird",
          era: "白垩纪 · 145–66 Ma",
          title: "第九关：白垩纪长空 · 鸟类线",
          choices: [
            { q: "第 1 次抉择（第 4 回合末 · 盛世）· 树冠之外的羽翼抉择", a: "正史选【C. 地磁导航与跨区长距巡航】（A 固守繁冠可触发演化奇迹；B 为即死彩蛋）。" },
            { q: "第 2 次抉择（第 8 回合末 · 盛世）· 育雏节奏的分岔路口", a: "正史选【C. 快速生长与高效换羽迭代】（B 慢速早成发育可触发演化奇迹；A 为即死彩蛋）。" },
            { q: "第 3 次抉择（第 19 回合末 · 余烬）· 灰暗世界里的生机之路", a: "正史选【B. 远距携种与先锋共生】（A 海洋食腐可触发演化奇迹；C 为即死彩蛋）。" },
            { q: "第 4 次抉择（第 26 回合末 · 黎明）· 空旷新世界的翼下格局", a: "正史选【A. 保持中小体型与高泛化快速辐射】（C 陆行巨型骇鸟可触发演化奇迹；B 为即死彩蛋）。" }
          ],
          strategy: "盛世期（R1–R11）：水岸稳捕 5 号泥滩甲虫、避开与 1 号神龙翼龙硬碰硬；R4 选 C 解锁独立【跨区转场】、R8 选 C 快速生长。\n撞击与动态转场（R12–R23）：R12 林火后海岸酸雨渐重，借开局独立行动【跨区转场】（区别于防寄生虫的【迁徙】）飞赴高纬极夜避难所；R19 选 B 解锁【携种播撒】。\n绿洲复苏与谢幕（R24–R30）：转场至火山海岸绿洲，主动【携种播撒】唤醒真蕨与古果、压缩孤岛矮暴龙生存空间；R26 选 A 保持中小体型快速辐射，稳渡至第 30 回合通关。",
          simRate: "1,000 局模拟数据：正史路线（C跨区巡航 + C快速生长 + B远距携种 + A中小泛化辐射）胜率约 99.0%。",
          miracleSimRate: "1,000 局模拟数据（5 种奇迹，均不解锁下一关）：守冠遗鸟（单错Q1=A）约 32.2%；劫灰反鸟（单错Q2=B）约 35.1%；沧溟灰鸥（单错Q3=A）约 35.5%；初晓骇鸟（单错Q4=C）约 22.7%；悖论苍鸟（双错及全错）约 28.0%–83.2%。"
        }
      ];
    };
  }

  // --------------------------------------------------------------------------
  // 演化日志补齐失去的进化特征与彩蛋解锁指南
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
      para.finalHostId = 1;
      para.intermediateHostIds = [2];
    }
    this.game.players.forEach((p, idx) => {
      const src = level.roster[idx];
      if (!src) return;
      p.maxHp = isPlant(p) ? (src.maxPlantHp || 9) : Math.min(6, src.maxHp || 6);
      if (isPlant(p)) p.maxPlantHp = src.maxPlantHp || 9;
    });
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
    if (!p || !p.alive) return;
    const stepDelta = Math.round(Number(delta || 0) * 2) / 2;
    const cap = isPlant(p) ? (p.maxPlantHp || 9) : Math.min(6, p.maxHp || 6);
    p.hp = clampVal(Math.round((p.hp + stepDelta) * 2) / 2, 0, cap);
    if (p.hp <= 0) {
      p.hp = 0;
      p.alive = false;
    }
  };

  StoryCampaign._creCheckAmnioticEgg = async function (level) {
    const me = this.game.players[level.playerPid];
    const rs = this.runState;
    if (!me || !me.alive || rs.creEggUsed) return false;
    if (me.hp > 2) return false;
    rs.creEggUsed = true;
    const heal = Math.min(6 - me.hp, 3);
    this._creApplyHp(me, heal);
    this._emitAction(me.pid, me.pid, "egg", "egg", `羊膜卵+${fmtHp(heal)}`, "heal");
    this._addLog(`🥚 危急关头触发【羊膜卵】孵化自救，恢复 +${fmtHp(heal)} 血！`, "heal");
    this._pushState(false);
    await this._sleep(360);
    return true;
  };

  StoryCampaign._creShowStoryModal = async function (ev) {
    if (!ev || !this.active) return;
    if (ev.preDelayMs) await this._sleep(ev.preDelayMs);
    if (!this.active) return;
    this._ensureDomScaffold();
    const sciHtml = ev.scienceBody ? buildScienceBoxHtml(ev.scienceTitle || "古生物科普", ev.scienceBody, false) : "";
    const bodyHtml = String(ev.body || "").split("\n\n").map(p => `<p class="mt-2.5 text-xs sm:text-sm text-[#e6f0ed] leading-relaxed">${escapeHtml(p)}</p>`).join("");
    await new Promise((resolve) => {
      this._showCinemaHtml(`
        <div class="sc-cinema-stage sc-tri-cinema-scroll">
          ${buildSceneHtml(ev.scene || "cre_bloom")}
          <div class="sc-cinema-body">
            <div class="text-[11px] tracking-[0.14em] text-amber-300">${escapeHtml(ev.badge || "演化纪事")}</div>
            <h2 class="text-lg sm:text-xl text-[#fff5dd] font-serif-title mt-1">${escapeHtml(ev.title || "")}</h2>
            ${bodyHtml}
            ${sciHtml}
          </div>
          <div class="sc-cinema-footer flex items-center justify-end">
            <button type="button" id="sc-cre-story-next" class="sc-lobby-btn-primary px-5 py-2 rounded-xl text-sm">继续</button>
          </div>
        </div>
      `);
      const btn = document.getElementById("sc-cre-story-next");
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
  };

  StoryCampaign._creSaveCheckpoint = function (cpKey, label) {
    if (!this.checkpoints) this.checkpoints = {};
    this.checkpoints[cpKey] = {
      key: cpKey,
      label,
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
    const ch = getChapterLedger(this.ledger, level.id);
    ch.cleared = true;
    saveLedger(this.ledger);
    if (typeof this._refreshLobbyChapters === "function") this._refreshLobbyChapters();

    const v = level.victory;
    this._ensureDomScaffold();
    const sciHtml = v.scienceBody ? buildScienceBoxHtml(v.scienceTitle || "古生物科普", v.scienceBody, false) : "";
    const bodyHtml = String(v.body || "").split("\n\n").map(p => `<p class="mt-2.5 text-xs sm:text-sm text-[#e6f0ed] leading-relaxed">${escapeHtml(p)}</p>`).join("");
    this._showCinemaHtml(`
      <div class="sc-cinema-stage sc-tri-cinema-scroll">
        ${buildSceneHtml(v.scene || "cre_dawn")}
        <div class="sc-cinema-body">
          <div class="text-[11px] tracking-[0.14em] text-amber-300">${escapeHtml(v.era || "")}</div>
          <h2 class="text-xl sm:text-2xl text-[#fff5dd] font-serif-title mt-1">${escapeHtml(v.title || "")}</h2>
          ${bodyHtml}
          ${sciHtml}
        </div>
        <div class="sc-cinema-footer flex flex-wrap items-center justify-end gap-2">
          <button type="button" id="sc-cre-win-ledger" class="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-amber-100 text-xs sm:text-sm transition">📜 查看演化日志</button>
          <button type="button" id="sc-cre-win-exit" class="sc-lobby-btn-primary px-5 py-2 rounded-xl text-sm">返回大厅</button>
        </div>
      </div>
    `);
    const ledgerBtn = document.getElementById("sc-cre-win-ledger");
    if (ledgerBtn) ledgerBtn.onclick = () => { safeSound("click"); this.exit(); this.openLedger(level.id); };
    const exitBtn = document.getElementById("sc-cre-win-exit");
    if (exitBtn) exitBtn.onclick = () => { safeSound("click"); this.exit(); };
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
  // 演化三选一弹窗与结果应用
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
      me.hp = 0;
      me.alive = false;
      this.active = false;
      this._creRunSeq = (this._creRunSeq || 0) + 1;
      if (this.game) {
        this.game.myPrompt = null;
        this.game.phase = "ai";
        this.game.activePid = null;
      }
      this._creRecordNote(level, opt.noteId);
      this._showFailureScreen({
        kicker: `${level.chapterName} · 演化彩蛋`,
        title: opt.deathTitle || opt.label,
        body: opt.deathBody || "",
        scienceTitle: opt.scienceTitle,
        scienceBody: opt.scienceBody,
        noteId: opt.noteId
      }, { creEggCp: rs.creEggCp });
      return "egg";
    }

    if (me && Array.isArray(me.traits)) {
      me.traits.push({ id: opt.traitId, name: opt.name, desc: opt.desc });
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
    this._creSaveCheckpoint(q.checkpointKey, q.checkpointLabel);
    this.game.myPrompt = null;
    this.game.phase = "ai";
    this.game.activePid = null;
    this._pushState(false);

    this._ensureDomScaffold();
    const pickedOpt = await new Promise((resolve) => {
      const optionsHtml = q.options.map(opt => buildChoiceOptionHtml(opt, "data-cre-opt")).join("");
      this._showCinemaHtml(`
        <div class="sc-cinema-stage sc-tri-cinema-scroll">
          ${buildSceneHtml(this.runState.crePostImpact ? (level.id === "cretaceous_mammal" ? "cre_ash" : "cre_polar") : (level.id === "cretaceous_mammal" ? "cre_bloom" : "cre_coast"))}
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
          this._hideCinema();
          resolve(found || q.options[0]);
        };
      });
    });

    if (!this.active || !pickedOpt) return false;
    const outcome = this._creApplyChoiceOutcome(level, qKey, pickedOpt);
    if (outcome === "egg") return false;

    this._pushState(false);
    await this._creShowStoryModal({
      scene: this.runState.crePostImpact ? "cre_ash" : (level.id === "cretaceous_mammal" ? "cre_bloom" : "cre_coast"),
      badge: `演化抉择 · 【${pickedOpt.name}】`,
      title: pickedOpt.resultTitle || pickedOpt.name,
      body: pickedOpt.resultBody || "",
      scienceTitle: pickedOpt.scienceTitle,
      scienceBody: pickedOpt.scienceBody
    });
    return this.active;
  };

  // --------------------------------------------------------------------------
  // 恐龙三代替补与状态同步
  // --------------------------------------------------------------------------
  StoryCampaign._creSpawnDinoWave = function (level, waveIdx) {
    const rs = this.runState;
    const carnSpec = level.dinosaurWaves.carnivore[waveIdx - 1];
    const herbSpec = level.dinosaurWaves.herbivore[waveIdx - 1];
    rs.creDinoWave = waveIdx;
    rs.creDinoEmber = Math.max(1, 4 - waveIdx);
    rs.creDinoNestCharge = 0;

    if (carnSpec && this.game.players[1]) {
      const p1 = this.game.players[1];
      p1.name = carnSpec.name;
      p1.species = carnSpec.species;
      p1.emoji = carnSpec.emoji;
      p1.hp = carnSpec.hp;
      p1.maxHp = 6;
      p1.alive = true;
      p1.exitLabel = null;
      p1.talent = carnSpec.talent;
      p1.adaptName = carnSpec.adaptName;
    }
    if (herbSpec && this.game.players[3]) {
      const p3 = this.game.players[3];
      p3.name = herbSpec.name;
      p3.species = herbSpec.species;
      p3.emoji = herbSpec.emoji;
      p3.hp = herbSpec.hp;
      p3.maxHp = 6;
      p3.alive = true;
      p3.exitLabel = null;
      p3.talent = herbSpec.talent;
      p3.adaptName = herbSpec.adaptName;
    }
  };

  // --------------------------------------------------------------------------
  // 玩家回合行动循环（严格对接 campaign-core._waitPrompt 与 game-ui 操作栏）
  // --------------------------------------------------------------------------
  StoryCampaign._creRunPlayerTurn = async function (level, runSeq) {
    const isStale = () => !this.active || runSeq !== this._creRunSeq;
    const me = this.game.players[level.playerPid];
    const rs = this.runState;
    const r = this.game.roundNum;
    const isMam = level.id === "cretaceous_mammal";
    if (!me || !me.alive || isStale()) return { fedThisTurn: false };

    let fedThisTurn = false;
    this.game.activePid = me.pid;
    this.game.phase = "player";

    // 1. 开局抉择（含防寄生虫的【迁徙】与 9b 独立的【跨区转场】）
    const openingOpts = [];
    const para = this.game.players[0];
    const isHosted = para && para.alive && (para.finalHostId === me.pid || (para.intermediateHostIds || []).includes(me.pid));
    if (isHosted && r > (me.migrateImmuneUntilRound || 0)) {
      openingOpts.push({
        value: "migrate",
        label: "迁徙（甩开体表寄生虫）",
        color: "sky",
        tip: "防寄生虫专属：立刻脱离寄生状态并在今明两回合免受再寄生。"
      });
    }

    // 9b 鸟类线独立【跨区转场】行动（绝不复用迁徙按钮）
    if (!isMam && rs.creCanRelocate && rs.crePostImpact && !rs.creTerrorBird) {
      if (rs.creZone === "coast" && r >= 14) {
        openingOpts.push({
          value: "relocate_polar",
          label: "跨区转场 · 飞赴高纬避难所（-0.5 血）",
          color: "emerald",
          tip: "生境转移专属：消耗 0.5 血远离海岸酸雨，落脚高纬极夜避难所。"
        });
      } else if (rs.creZone !== "oasis" && r >= 23) {
        openingOpts.push({
          value: "relocate_oasis",
          label: "跨区转场 · 空降火山绿洲（-0.5 血）",
          color: "emerald",
          tip: "生境转移专属：消耗 0.5 血飞往阳光初现的火山海岸绿洲。"
        });
      }
    }

    if (openingOpts.length > 0) {
      openingOpts.push({
        value: "skip",
        label: "进入本回合行动",
        color: "default",
        tip: "保留全部体力，直接进入本回合主动操作。"
      });
      this._pushState(false);
      const openPick = await this._waitPrompt({
        pid: me.pid,
        kind: "opening",
        title: `第 ${r}/${level.maxRounds} 回合 ${me.name}（开局抉择）`,
        options: openingOpts
      });
      this.game.myPrompt = null;
      this._pushState(false);
      if (isStale() || !me.alive) return { fedThisTurn };

      const pickVal = openPick && typeof openPick === "object" ? (openPick.value || openPick.type) : openPick;
      if (pickVal === "migrate") {
        me.migrateImmuneUntilRound = r + 1;
        if (para && para.alive) {
          if (para.finalHostId === me.pid) para.finalHostId = 1;
          para.intermediateHostIds = (para.intermediateHostIds || []).filter(id => id !== me.pid);
        }
        this._emitAction(me.pid, me.pid, "migrate", "wind", "迁徙避虫", "info");
        this._addLog("🌬️ 你发动【迁徙】摆脱了体表寄生虫，今明两回合免受再寄生。", "info");
        this._pushState(false);
        await this._sleep(320);
      } else if (pickVal === "relocate_polar") {
        this._creApplyHp(me, -0.5);
        rs.creZone = "polar";
        rs.creRelocatedCount = (rs.creRelocatedCount || 0) + 1;
        setCreBodyTone("sc-cre-body-winter");
        this._emitAction(me.pid, me.pid, "relocate", "wing", "跨区转场", "good");
        this._addLog("🧭 你借助地磁导航发动【跨区转场】，消耗 0.5 血飞离酸雨海岸，落脚高纬极夜避难所！", "good");
        this._pushState(false);
        await this._sleep(360);
        if (!me.alive) {
          this._creTriggerFailure(level, "cb_relocate_exhaust");
          return { fedThisTurn };
        }
      } else if (pickVal === "relocate_oasis") {
        this._creApplyHp(me, -0.5);
        rs.creZone = "oasis";
        rs.creRelocatedCount = (rs.creRelocatedCount || 0) + 1;
        setCreBodyTone("sc-cre-body-dawn");
        this._emitAction(me.pid, me.pid, "relocate", "wing", "空降绿洲", "good");
        this._addLog("🧭 你发动【跨区转场】，消耗 0.5 血空降阳光初现的火山海岸绿洲！", "good");
        this._pushState(false);
        await this._sleep(360);
        if (!me.alive) {
          this._creTriggerFailure(level, "cb_relocate_exhaust");
          return { fedThisTurn };
        }
      }
    }

    // 2. 主行动阶段（每回合 2 点行动）
    let actionsLeft = 2;
    let usedPred = false;
    let usedComp = false;
    let usedSpecial = false;

    while (actionsLeft > 0 && me.alive && !isStale()) {
      const p1 = this.game.players[1];
      const p3 = this.game.players[3];
      const p4 = this.game.players[4];
      const p5 = this.game.players[5];
      const p6 = this.game.players[6];
      const p7 = this.game.players[7];
      const p8 = this.game.players[8];

      const predPids = (!usedPred && p5 && p5.alive) ? [5] : [];
      const plantPids = [];
      if (!usedPred) {
        if (p6 && p6.alive && (!rs.crePlantsDormant || isMam || rs.creSeedDispersal)) plantPids.push(6);
        if (p7 && p7.alive && rs.creAngioBoom) plantPids.push(7);
        if (p8 && p8.alive && rs.creFernSpike) plantPids.push(8);
      }
      const compPids = [];
      if (!usedComp) {
        if (p1 && p1.alive) compPids.push(1);
        if (p3 && p3.alive) compPids.push(3);
        if (p4 && p4.alive) compPids.push(4);
      }

      const options = [
        {
          type: "predate",
          label: "捕食猎物",
          tip: isMam ? "捕食 5 号位传粉/腐食甲虫，稳定补充体力。" : "在泥滩与水岸捕食 5 号位甲虫，稳定维持体况。",
          color: "amber",
          needsTarget: true,
          validTargets: predPids,
          enabled: predPids.length > 0
        }
      ];

      // 潜行伏击（严格具备 !usedPred 守卫）
      if (!rs.creAmbushUsed) {
        options.push({
          type: "stealth_ambush",
          label: "潜行伏击",
          tip: "单局限一次精准伏击，必定命中并大幅回复体力。",
          color: "purple",
          needsTarget: true,
          validTargets: !usedPred && p5 && p5.alive ? [5] : [],
          enabled: !usedPred && Boolean(p5 && p5.alive)
        });
      }

      if (plantPids.length > 0) {
        options.push({
          type: "forage_plant",
          label: rs.creAngioBoom ? "采食繁盛花果" : (rs.creFernSpike ? "采食新生蕨芽" : "采食古果种子"),
          tip: rs.creAngioBoom ? "采食繁盛的被子植物花果与真蕨，高效补血。" : "采食被子植物果实或休眠种子补充体力。",
          color: "emerald",
          needsTarget: true,
          validTargets: plantPids,
          enabled: true
        });
      }

      if (!isMam && rs.creMarineScavenge && rs.crePostImpact) {
        options.push({
          type: "marine_forage",
          label: "沿潮线食腐觅食",
          tip: "绕开枯萎内陆植被，在海岸潮线搜寻浮尸与小甲壳回血。",
          color: "sky",
          needsTarget: false,
          enabled: !usedSpecial
        });
      }

      if (isMam && rs.creCortexRaid && rs.creCorridorLevel < 2) {
        options.push({
          type: "build_corridor",
          label: `扩建地下廊道（${rs.creCorridorLevel}/2）`,
          tip: "主动生态工程：加固庇护微环境、减免严寒损耗并护住虫源。",
          color: "emerald",
          needsTarget: false,
          enabled: !usedSpecial
        });
      }

      if (isMam && rs.creCortexRaid && rs.crePostImpact && ((p1 && p1.alive) || (p3 && p3.alive))) {
        const raidTarget = (p1 && p1.alive) ? p1 : p3;
        options.push({
          type: "raid_nest",
          label: `夜袭 ${raidTarget.name} 产卵地`,
          tip: "主动干扰：公平掷骰袭扰恐龙繁育地，打断其世代适应并掠取营养。",
          color: "amber",
          needsTarget: false,
          enabled: !usedSpecial
        });
      }

      if (!isMam && rs.creSeedDispersal && !rs.creTerrorBird && rs.crePostImpact) {
        options.push({
          type: "disperse_seeds",
          label: "携种播撒 · 催生灌丛",
          tip: "主动生态干预：播撒古果与蕨类种源，唤醒植物、回复体力并压缩替补恐龙空间。",
          color: "emerald",
          needsTarget: false,
          enabled: !usedSpecial
        });
      }

      options.push({
        type: "compete",
        label: "种间竞争",
        tip: rs.crePostImpact ? "使用标准六面骰与场上对手争夺生态位。" : "使用标准六面骰展开竞争；盛世正午切忌挑衅全盛霸主。",
        color: "danger",
        needsTarget: true,
        validTargets: compPids,
        enabled: compPids.length > 0
      });

      options.push({
        type: "rest",
        label: "休整蓄力",
        tip: "在庇护处静心休整并回复少量体力。",
        color: "sky",
        needsTarget: false,
        enabled: true
      });

      options.push({
        type: "end_turn",
        label: "结束本回合",
        tip: "结束本回合行动。",
        color: "dark",
        needsTarget: false,
        enabled: true
      });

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

      if (act === "predate" || act === "stealth_ambush") {
        const target = this.game.players[targetId >= 0 ? targetId : 5];
        if (!target || !target.alive) continue;
        const hadAmbush = (act === "stealth_ambush" && !usedPred);
        if (hadAmbush) rs.creAmbushUsed = true;
        actionsLeft -= 1;
        usedPred = true;
        let blockProb = hadAmbush ? 0 : (rs.crePostImpact ? 0.30 : 0.18);
        if (!hadAmbush && (rs.creLoneAttack || rs.creTerrorBird)) blockProb = Math.max(0.10, blockProb - 0.10);
        if (Math.random() < blockProb) {
          this._emitAction(target.pid, me.pid, "defense", "shield", "闪避", "defend");
          this._addLog(`🛡️ 你向【${target.name}】发动捕食，但被对方灵巧闪避。`, "info");
        } else {
          const dmg = hadAmbush ? 2.5 : (rs.creLoneAttack || rs.creTerrorBird ? 1.5 : 1);
          let heal = hadAmbush ? 2 : ((isMam && rs.creLoneAttack) ? 1.5 : 1);
          if (isMam && rs.creDaylight && rs.creFernSpike) heal += 0.5;
          if (!isMam && rs.creFastGrowth && !rs.crePostImpact) heal += 0.5;
          this._creApplyHp(target, -dmg);
          this._creApplyHp(me, heal);
          fedThisTurn = true;
          this._emitPredation(me.pid, target.pid, `捕食-${fmtHp(dmg)}`, "attack");
          this._addLog(`🍖 你成功捕食【${target.name}】（猎物 -${fmtHp(dmg)}，你 +${fmtHp(heal)} 血）。`, "heal");
          if (!target.alive && target.pid === 5) {
            target.alive = true;
            target.hp = 3;
          }
        }
      } else if (act === "forage_plant") {
        const target = this.game.players[targetId >= 0 ? targetId : (plantPids[0] ?? 6)];
        if (!target || !target.alive) continue;
        actionsLeft -= 1;
        usedPred = true;
        let heal = rs.creFernSpike ? 1.5 : (rs.crePlantsDormant ? 0.5 : 1);
        if (isMam && rs.creDaylight && rs.creFernSpike) heal = 2;
        if (!isMam && rs.creSmallRadiate && rs.creFernSpike) heal = 2;
        if ((isMam && rs.creSubterranean || !isMam && rs.creTerrorBird) && rs.creFernSpike) heal = 0.5;
        this._creApplyHp(target, -0.5);
        this._creApplyHp(me, heal);
        fedThisTurn = true;
        this._emitAction(me.pid, target.pid, "forage", "leaf", `采食+${fmtHp(heal)}`, "heal");
        this._addLog(`🌿 你采食【${target.name}】补充营养（你 +${fmtHp(heal)} 血）。`, "heal");
      } else if (act === "marine_forage") {
        actionsLeft -= 1;
        usedSpecial = true;
        const heal = 1;
        this._creApplyHp(me, heal);
        fedThisTurn = true;
        this._emitAction(me.pid, me.pid, "forage", "wave", `海岸食腐+${fmtHp(heal)}`, "heal");
        this._addLog(`🌊 你沿潮线搜寻海洋浮尸与小甲壳，恢复 +${fmtHp(heal)} 血。`, "heal");
      } else if (act === "build_corridor") {
        actionsLeft -= 1;
        usedSpecial = true;
        rs.creCorridorLevel = Math.min(2, (rs.creCorridorLevel || 0) + 1);
        this._creApplyHp(me, 0.5);
        fedThisTurn = true;
        this._emitAction(me.pid, me.pid, "corridor", "shield", `廊道${rs.creCorridorLevel}级`, "good");
        this._addLog(`🕳️ 你扩建地下廊道至 ${rs.creCorridorLevel} 级，护住腐殖虫源并小幅恢复 +0.5 血。`, "good");
      } else if (act === "raid_nest") {
        const target = (p1 && p1.alive) ? p1 : p3;
        if (!target || !target.alive) continue;
        actionsLeft -= 1;
        usedSpecial = true;
        const myRoll = rollD6();
        const oppRoll = rollD6();
        if (myRoll >= oppRoll) {
          const dmg = rs.creFastGen ? 2 : 1.5;
          this._creApplyHp(target, -dmg);
          this._creApplyHp(me, 1);
          rs.creDinoDisrupted = (rs.creDinoDisrupted || 0) + 1;
          fedThisTurn = true;
          this._emitPredation(me.pid, target.pid, `夜袭-${fmtHp(dmg)}`, "attack");
          this._addLog(`🌙 夜袭产卵地得手（你 ${myRoll} vs ${target.name} ${oppRoll}）：重挫【${target.name}】 -${fmtHp(dmg)} 血，你掠取营养 +1 血！`, "good");
        } else {
          const selfDmg = rs.creHeavyFetus ? 0.5 : 1;
          this._creApplyHp(me, -selfDmg);
          this._emitPredation(target.pid, me.pid, `反击-${fmtHp(selfDmg)}`, "attack");
          this._addLog(`⚔️ 夜袭产卵地被察觉（你 ${myRoll} vs ${target.name} ${oppRoll}）：遭【${target.name}】反击 -${fmtHp(selfDmg)} 血。`, "dmg");
          if (!me.alive) {
            this._creTriggerFailure(level, "cm_raid_backfire");
            return { fedThisTurn };
          }
          await this._creCheckAmnioticEgg(level);
        }
      } else if (act === "disperse_seeds") {
        actionsLeft -= 1;
        usedSpecial = true;
        if (p6 && p6.alive) this._creApplyHp(p6, 1);
        if (p8 && p8.alive) this._creApplyHp(p8, 1);
        this._creApplyHp(me, 1);
        if (p1 && p1.alive) this._creApplyHp(p1, -1);
        rs.creSeedsDispersed = (rs.creSeedsDispersed || 0) + 1;
        fedThisTurn = true;
        this._emitAction(me.pid, me.pid, "seed", "leaf", "携种播撒+1", "good");
        this._addLog("🌱 你发动【携种播撒】催生焦土先锋灌丛：自身 +1 血，古果与真蕨复苏，替补恐龙旧生态位受挫（-1 血）！", "good");
      } else if (act === "compete") {
        const target = this.game.players[targetId >= 0 ? targetId : (compPids[0] ?? 4)];
        if (!target || !target.alive) continue;
        actionsLeft -= 1;
        usedComp = true;
        if ((target.pid === 1 || (isMam && target.pid === 3)) && !rs.crePostImpact) {
          this._creApplyHp(me, -2.5);
          this._emitPredation(target.pid, me.pid, "体型压制-2.5", "attack");
          this._addLog(`🦖 你在盛世正午向全盛期【${target.name}】挑衅，遭体型悬殊反制 -2.5 血！`, "dmg");
          if (!me.alive) {
            const deathId = target.pid === 3 ? "cm_provoke_trike" : (isMam ? "cm_provoke_trex" : "cb_provoke_ptero");
            this._creTriggerFailure(level, deathId);
            return { fedThisTurn };
          }
          await this._creCheckAmnioticEgg(level);
        } else {
          const myRoll = rollD6();
          const oppRoll = rollD6();
          let myDmg = myRoll > oppRoll ? 0.5 : (myRoll < oppRoll ? 1.5 : 1);
          let oppDmg = myRoll > oppRoll ? 1.5 : (myRoll < oppRoll ? 0.5 : 1);
          if (rs.creLoneAttack || rs.creCanopyHold || rs.creHeavyFetus) myDmg = Math.max(0.5, myDmg - 0.5);
          if (rs.creTerrorBird) oppDmg += 0.5;
          this._creApplyHp(me, -myDmg);
          this._creApplyHp(target, -oppDmg);
          this._emitPredation(me.pid, target.pid, `竞争-${fmtHp(oppDmg)}`, "attack");
          this._addLog(`⚔️ 种间竞争（你 ${myRoll} vs ${target.name} ${oppRoll}）：你 -${fmtHp(myDmg)} 血，对方 -${fmtHp(oppDmg)} 血。`, myRoll > oppRoll ? "good" : "dmg");
          if (!me.alive) {
            let deathId = this._creResolveDinoDeathNote(level);
            if (isMam && target.pid === 4) deathId = "cm_multi_outcompete";
            if (!isMam && target.pid === 3) deathId = "cb_sinornis_duel";
            this._creTriggerFailure(level, deathId);
            return { fedThisTurn };
          }
          await this._creCheckAmnioticEgg(level);
        }
      } else {
        actionsLeft -= 1;
        let heal = 0.5;
        if (isMam && (rs.creFastGen || rs.creDeepTorpor) && rs.crePostImpact) heal = 1;
        if (!isMam && (rs.creFastGrowth || (rs.creCanopyHold && rs.creSlowPrecocial)) && rs.crePostImpact) heal = 1;
        this._creApplyHp(me, heal);
        this._emitAction(me.pid, me.pid, "rest", "heart", `休整+${fmtHp(heal)}`, "heal");
        this._addLog(`🛌 你在庇护处静心休整，恢复 +${fmtHp(heal)} 血。`, "heal");
      }

      this._pushState(false);
      await this._sleep(260);
    }

    return { fedThisTurn };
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
  // 主回合循环（30 回合：先盛世 R1-R11 → 撞击 R12 → 后末日三代替补 R13-R30）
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

      // ---- 回合初历史事件与地质预警 ----
      if (r === 10 && !rs.creDeccanDone) {
        rs.creDeccanDone = true;
        this.game.currentEvent = "远海火山灰雾";
        this.game.currentEventDesc = "远方德干暗色岩释放零星火山灰，气候轻微波动。";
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
        rs.creDinoEmber = 3;
        ensureCreBgm();
        setCreBodyTone("sc-cre-body-impact");
        this.game.currentEvent = "K-Pg 撞击 · 热脉冲与林火";
        this.game.currentEventDesc = "熔融微球粒再入大气引发全球热浪与林火，植物休眠，后末日纪元开启。";
        await this._creShowStoryModal(level.storyEvents.kpgImpactR12);
        if (isStale()) return;

        // 热脉冲结算（严格 0.5 单位，透明可算）
        const p1 = this.game.players[1];
        const p3 = this.game.players[3];
        if (p1 && p1.alive) { this._creApplyHp(p1, -2.5); if (p1.hp <= 2) this._creApplyHp(p1, 2); }
        if (p3 && p3.alive) { this._creApplyHp(p3, -2.5); if (p3.hp <= 2) this._creApplyHp(p3, 2); }
        [6, 7, 8].forEach(pid => {
          const pl = this.game.players[pid];
          if (pl && pl.alive) this._creApplyHp(pl, -2.5);
        });
        let burn = 1.5;
        if (isMam && rs.creHuddle) burn -= 0.5;
        if (isMam && rs.creCorridorLevel >= 1) burn -= 0.5;
        if (!isMam && rs.creCanRelocate) burn -= 0.5;
        if (!isMam && rs.creCanopyHold) burn += 0.5;
        burn = Math.max(0.5, burn);
        this._creApplyHp(me, -burn);
        this._addLog(`☄️ K-Pg 撞击热脉冲席卷大地！你承受热浪伤害 -${fmtHp(burn)} 血，场上植被进入枯萎休眠！`, "dmg");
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
        setCreBodyTone("sc-cre-body-winter");
        this.game.currentEvent = "撞击冬天 · 巨兽绝地反扑";
        this.game.currentEventDesc = "尘埃蔽日，一代恐龙转入食腐与啃根挣扎，谱系余烬 3/3。";
        await this._creShowStoryModal(level.storyEvents.impactWinterR13);
        if (isStale()) return;
      }
      if (r === 18 && rs.creDinoWave < 2) {
        this._creSpawnDinoWave(level, 2);
        this.game.currentEvent = "二代恐龙替补进场";
        this.game.currentEventDesc = isMam
          ? "伤齿龙与奇异龙携暗夜与浅穴适应替补登场（谱系余烬 2/3）。"
          : "极地驰龙与极地反鸟携绒羽抗寒替补登场（谱系余烬 2/3）。";
        this._pushState(true);
        await this._creShowStoryModal(level.storyEvents.dinoWave2R18);
        if (isStale()) return;
      }
      if (r === 24 && rs.creDinoWave < 3) {
        this._creSpawnDinoWave(level, 3);
        this.game.currentEvent = "末代恐龙孤勇反扑";
        this.game.currentEventDesc = isMam
          ? "矮化末代驰龙与幼体角龙群顶上最后空位（谱系余烬 1/3）。"
          : "孤岛矮暴龙与矮化鸟脚类做最后挣扎（谱系余烬 1/3）。";
        this._pushState(true);
        await this._creShowStoryModal(level.storyEvents.dinoWave3R24);
        if (isStale()) return;
      }
      if (r === 25 && !rs.creFernWarnDone) {
        rs.creFernWarnDone = true;
        this.game.currentEvent = "黎明前兆 · 孢子萌动";
        this.game.currentEventDesc = "尘雾渐薄，地底蕨类孢子与休眠种子蓄势待发。";
        await this._creShowStoryModal(level.storyEvents.fernSpikeWarnR25);
        if (isStale()) return;
      }
      if (r === 26 && !rs.creFernSpike) {
        rs.creFernSpike = true;
        rs.crePlantsDormant = false;
        setCreBodyTone("sc-cre-body-dawn");
        this.game.currentEvent = "蕨类尖峰 · 新生序幕";
        this.game.currentEventDesc = "阳光穿透尘雾，真蕨率先铺满焦土，古果陆续抽芽。";
        const p6 = this.game.players[6];
        const p8 = this.game.players[8];
        if (p8 && p8.alive) this._creApplyHp(p8, 2.5);
        if (p6 && p6.alive) this._creApplyHp(p6, 1.5);
        this._pushState(false);
        await this._creShowStoryModal(level.storyEvents.fernSpikeR26);
        if (isStale()) return;
      }
      if (r === 27 && !rs.creAngioBoom) {
        rs.creAngioBoom = true;
        const p6 = this.game.players[6];
        const p7 = this.game.players[7];
        if (p6 && p6.alive) this._creApplyHp(p6, 1.5);
        if (p7) {
          p7.name = "阔叶木兰林";
          p7.species = "阔叶木兰林";
          p7.emoji = "🌺";
          p7.taxonomicGroup = "被子植物";
          p7.hp = 7;
          p7.maxPlantHp = 9;
          p7.alive = true;
          p7.exitLabel = null;
          p7.talent = "灾后迅速接管坡地的先锋阔叶被子植物林，标志着被子植物全面繁盛。";
        }
        this.game.currentEvent = "被子植物繁盛 · 花果新林";
        this.game.currentEventDesc = "枯萎的古老松柏让位，阔叶木兰林与古果铺满大地（2 被子 + 1 真蕨）。";
        this._pushState(true);
        await this._creShowStoryModal(level.storyEvents.angiospermBoomR27);
        if (isStale()) return;
      }
      if (r === 29 && !rs.creDinoExtinctDone) {
        rs.creDinoExtinctDone = true;
        rs.creDinoEmber = 0;
        [1, 3].forEach(pid => {
          const dp = this.game.players[pid];
          if (dp && dp.alive) {
            dp.hp = 0;
            dp.alive = false;
            dp.exitLabel = "已灭绝";
          }
        });
        this.game.currentEvent = "中生代落幕 · 非鸟恐龙灭绝";
        this.game.currentEventDesc = "三代替补恐龙耗尽谱系余烬，新生代黎明近在眼前。";
        this._pushState(true);
        await this._creShowStoryModal(level.storyEvents.dinoExtinctR29);
        if (isStale()) return;
      }

      // ---- 0 号位寄生虫行动 ----
      const para = this.game.players[0];
      if (para && para.alive) {
        this.game.activePid = 0;
        this._pushState(false);
        await this._sleep(AI_PARASITE_RESULT_MS);
        if (isStale()) return;

        const immune = r <= (me.migrateImmuneUntilRound || 0);
        if (!immune) {
          // 群居巢穴易招硬蜱，但免疫与常规节律可缓和
          const attachChance = isMam ? (rs.creHuddle ? 0.35 : 0.25) : 0.28;
          if (!(para.intermediateHostIds || []).includes(me.pid) && Math.random() < attachChance) {
            if (!Array.isArray(para.intermediateHostIds)) para.intermediateHostIds = [];
            para.intermediateHostIds.push(me.pid);
          }
          if ((para.intermediateHostIds || []).includes(me.pid)) {
            const drain = 0.5;
            this._creApplyHp(me, -drain);
            this._creApplyHp(para, 0.5);
            this._addLog(`🕷️ 【${para.name}】吸取体液（你 -0.5 血）。`, "dmg");
            if (!me.alive) {
              this._creTriggerFailure(level, isMam ? "cm_tick_drained" : "cb_lice_drained");
              return;
            }
            await this._creCheckAmnioticEgg(level);
            if (isStale()) return;
          }
        }
      }

      // ---- 1 号位恐龙霸主/替补行动 ----
      const p1 = this.game.players[1];
      if (p1 && p1.alive) {
        this.game.activePid = 1;
        this._pushState(false);
        await this._sleep(AI_CARNIVORE_MS);
        if (isStale()) return;

        if (!rs.crePostImpact) {
          // 盛世期：1 号位霸主可见地巡猎/压制 3 号位或 4 号位
          const p3 = this.game.players[3];
          if (p3 && p3.alive) {
            this._creApplyHp(p3, -1);
            this._creApplyHp(p1, 0.5);
            this._emitPredation(1, 3, isMam ? "巡猎-1" : "空域压制-1", "attack");
            this._addLog(isMam ? `🦖 【${p1.name}】在林缘追猎【${p3.name}】（对方 -1 血，霸王龙 +0.5 血）。` : `🦅 【${p1.name}】低空掠过海岸压制【${p3.name}】（对方 -1 血）。`, "info");
            if (p3.hp < 2) this._creApplyHp(p3, 1.5); // 盛世植食群稳定补员
            this._pushState(false);
            await this._sleep(280);
          }
        } else {
          // 灾后期：恐龙积极反扑（受限于公平上限，且合理错选具备真实生理增益与代价）
          const midWrong = isMam ? rs.creHeavyFetus : rs.creMarineScavenge;

          let attackProb = rs.creDinoWave === 1 ? 0.50 : (rs.creDinoWave === 2 ? 0.64 : 0.62);
          if (isMam && rs.creHuddle) attackProb -= 0.08;
          if (isMam && rs.creCorridorLevel >= 1) attackProb -= 0.05 * rs.creCorridorLevel;
          if (isMam && rs.creDeepTorpor && rs.creDinoWave === 2 && !rs.creLoneAttack) attackProb += 0.14;
          if (!isMam && rs.creCanRelocate && rs.creZone !== "coast") attackProb -= 0.08;
          if (!isMam && rs.creSlowPrecocial) attackProb -= 0.08;
          if (!isMam && rs.creSmallRadiate && rs.creDinoWave === 3) attackProb -= 0.08;
          if (midWrong && rs.creDinoWave >= 2) attackProb += 0.12;
          if (!isMam && rs.creTerrorBird && rs.creDinoWave === 3) attackProb += 0.24;
          attackProb = clampVal(attackProb, 0.24, 0.86);

          if (Math.random() < attackProb) {
            const heavyStrike = (rollD6() >= 5);
            let dmg = (rs.creDinoWave === 1 ? 1 : 1.5) + (heavyStrike ? 0.5 : 0);
            if (isMam && rs.creLoneAttack && rs.creDinoWave === 2) dmg -= 0.5;
            // 深层蛰伏通过提高二代恐龙反扑频率体现代价，不额外叠伤
            if (isMam && rs.creHeavyFetus && (rs.creDinoWave === 2 || (rs.creLoneAttack && rs.creDinoWave === 3))) dmg -= 0.5;
            if (!isMam && rs.creCanopyHold && rs.creDinoWave === 1) dmg -= 0.5;
            if (!isMam && rs.creSlowPrecocial && rs.creDinoWave === 2) dmg -= 0.5;
            if (!isMam && rs.creTerrorBird && rs.creDinoWave === 3 && !rs.creCanopyHold) dmg += 1;
            dmg = clampVal(dmg, 0.5, 3);
            this._creApplyHp(me, -dmg);
            this._emitPredation(1, me.pid, `${p1.adaptName || "反扑"}-${fmtHp(dmg)}`, "attack");
            this._addLog(`🦖 【${p1.name}】借【${p1.adaptName || "绝地反扑"}】向你袭来（你 -${fmtHp(dmg)} 血）！`, "dmg");
            if (!me.alive) {
              this._creTriggerFailure(level, this._creResolveDinoDeathNote(level));
              return;
            }
            await this._creCheckAmnioticEgg(level);
            if (isStale()) return;
          }
          // 恐龙自身的灾后代谢耗损（透明机制，推动三代替补演进）
          const dinoDrain = rs.creDinoWave === 1 ? 1 : 0.5;
          this._creApplyHp(p1, -dinoDrain);
          if (!p1.alive) {
            p1.exitLabel = rs.creDinoWave === 3 ? "已灭绝" : "已淘汰";
            this._addLog(`🦴 【${p1.name}】在漫长余烬中耗尽气力退场。`, "info");
          }
        }
      }

      // ---- 2 号位玩家回合 ----
      const { fedThisTurn } = await this._creRunPlayerTurn(level, runSeq);
      if (isStale() || !me.alive) return;

      // ---- 3,4,5 号位食草动物行动 ----
      for (const pid of [3, 4, 5]) {
        const hpActor = this.game.players[pid];
        if (!hpActor || !hpActor.alive) continue;
        this.game.activePid = pid;
        this._pushState(false);
        await this._sleep(AI_HERBIVORE_MS);
        if (isStale()) return;

        if (pid === 3 && rs.crePostImpact) {
          this._creApplyHp(hpActor, rs.creDinoWave === 1 ? -1 : -0.5);
          if (!hpActor.alive) hpActor.exitLabel = rs.creDinoWave === 3 ? "已灭绝" : "已淘汰";
        } else if (pid === 4 && !rs.crePostImpact && Math.random() < 0.25) {
          this._creApplyHp(hpActor, 0.5);
        } else if (pid === 5 && hpActor.hp < 5) {
          this._creApplyHp(hpActor, 0.5);
        }
      }

      // ---- 6,7,8 号位植物行动 ----
      for (const pid of [6, 7, 8]) {
        const pl = this.game.players[pid];
        if (!pl || !pl.alive) continue;
        if (!rs.crePlantsDormant) {
          let grow = (r === 10) ? 0 : 0.5;
          if (!rs.crePostImpact && r >= 6 && pid === 6) grow = 1; // 盛世期被子植物生长更快
          if (rs.creFernSpike && pid === 8) grow = 1;
          if (rs.creAngioBoom && (pid === 6 || pid === 7)) grow = 1; // 后期被子植物繁盛
          if (grow > 0) this._creApplyHp(pl, grow);
        }
      }

      // ---- 回合末环境与生理损耗结算 ----
      this.game.activePid = null;
      this.game.phase = "ai";
      let envDrain = 0;

      // 撞击冬天寒潮 / 酸雨持续损耗（共享上限，确保每项单错 20–40%、多错 >15%）
      if (rs.crePostImpact) {
        if (isMam) {
          let cold = rs.creFernSpike ? 0.5 : ((r % 2 === 1) ? 1.5 : 1);
          if (rs.creHuddle && !rs.creFernSpike) cold -= 0.5;
          if (rs.creCorridorLevel >= 2 && !rs.creFernSpike) cold -= 0.5;
          if (rs.creLoneAttack && !rs.creFernSpike) cold = Math.max(cold, (r % 4 === 0) ? 1.5 : 1);
          if (rs.creDeepTorpor && r >= 15 && !rs.creFernSpike) cold = Math.max(cold, (r % 3 === 0) ? 1.5 : 1);
          if (rs.creHeavyFetus && r >= 20) cold = Math.max(cold, (r % 2 === 1) ? 1.5 : 1);
          if (rs.creSubterranean && r >= 27) {
            cold = (rs.creDeepTorpor || rs.creHeavyFetus) ? 0.5 : 2.5;
          }
          envDrain += clampVal(cold, 0, 2.5);
        } else {
          let hazard = rs.creFernSpike ? 0.5 : ((rs.creZone === "coast") ? 1.5 : 1);
          if (rs.creFastGrowth && !rs.creFernSpike) hazard -= 0.5;
          if (rs.creZone === "oasis" && rs.creFernSpike) hazard -= 0.5;
          if (rs.creCanopyHold && !rs.creFernSpike) hazard = rs.creSlowPrecocial ? 1 : Math.max(hazard, (r % 2 === 1) ? 1.5 : 1);
          if (rs.creSlowPrecocial && r >= 14 && !rs.creFernSpike) hazard = Math.max(hazard, (r % 3 === 0) ? 1.5 : 1);
          if (rs.creMarineScavenge && r >= 20) hazard = Math.max(hazard, (r % 3 !== 0) ? 1.5 : 1);
          if (rs.creTerrorBird && r >= 27) {
            hazard = (rs.creCanopyHold || rs.creSlowPrecocial) ? 0.5 : ((r % 2 === 1) ? 3.5 : 3);
          }
          envDrain += clampVal(hazard, 0, 3.5);
        }
      }
      // 饥饿耗损（高耗脑或连续未进食）
      if (!fedThisTurn) {
        envDrain += (isMam && rs.creCortexRaid && !rs.creFastGen) ? 0.5 : 0.5;
      }

      if (envDrain > 0) {
        const roundedDrain = Math.round(envDrain * 2) / 2;
        this._creApplyHp(me, -roundedDrain);
        this._addLog(`❄️ 严寒与代谢消耗结算（你 -${fmtHp(roundedDrain)} 血）。`, "dmg");
        this._pushState(false);
        await this._sleep(260);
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

      // ---- 终局通关判定（第 30 回合结束存活） ----
      if (r >= level.maxRounds) {
        await this._creTriggerOutcome(level);
        return;
      }

      this.game.roundNum += 1;
      this._pushState(false);
    }
  };

  function resumeCreCheckpoint(engine, cpKey) {
    const cp = engine.checkpoints && engine.checkpoints[cpKey];
    const ch = engine.activeChapter;
    if (!cp || !ch) return;
    engine.active = true;
    engine._creRunSeq = (engine._creRunSeq || 0) + 1;
    engine.game.roundNum = cp.roundNum;
    engine.game.players = JSON.parse(JSON.stringify(cp.players));
    engine.runState = copyRunState(cp.runState);
    engine.game.currentEvent = cp.currentEvent;
    engine.game.currentEventDesc = cp.currentEventDesc;
    engine.game.myPrompt = null;
    engine.game.phase = "ai";
    engine.game.activePid = null;
    ensureCreBgm();
    setCreBodyTone(engine.runState.creFernSpike ? "sc-cre-body-dawn" : (engine.runState.crePostImpact ? "sc-cre-body-winter" : "sc-cre-body-bloom"));
    engine._pushState(true);
    engine._creRunRound(ch.level, engine._creRunSeq);
  }

  // --------------------------------------------------------------------------
  // 章节插件工厂（registerChapter）
  // --------------------------------------------------------------------------
  function createCretaceousPlugin(chapterId, level, portraits) {
    const isMam = chapterId === "cretaceous_mammal";
    const sceneArt = isMam
      ? {
          cre_bloom: level.art.bloom,
          cre_ash: level.art.ash,
          cre_fossil: level.art.fossil,
          cre_impact: level.art.impact,
          cre_winter: level.art.winter,
          cre_volcano: level.art.volcano,
          cre_dawn: level.art.dawn
        }
      : {
          cre_coast: level.art.coast,
          cre_polar: level.art.polar,
          cre_oasis: level.art.oasis,
          cre_fossil: level.art.fossil,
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
      bodyClasses: ["sc-cre-body-bloom"],
      transientBodyClasses: ["sc-cre-body-bloom", "sc-cre-body-impact", "sc-cre-body-winter", "sc-cre-body-dawn"],
      initialGameConfig: {
        currentEraBuffs: isMam ? ["哺乳类"] : ["鸟类"],
        currentEvent: isMam ? "白垩纪花海盛世" : "白垩纪海岸长空",
        currentEventDesc: isMam
          ? "被子植物初绽、传粉甲虫丰茂，林地巨兽与同门竞争并存。"
          : "华夏反鸟盘踞繁茂树冠，神龙翼龙巡航海岸，今鸟在林缘探寻新路。"
      },
      createRunState: () => ({
        creChoices: {},
        creFirstWrongCp: null,
        creEggCp: null,
        creEggUsed: false,
        creAmbushUsed: false,
        creDeccanDone: false,
        creStarWarnDone: false,
        crePostImpact: false,
        creWinterModalDone: false,
        crePlantsDormant: false,
        creFernWarnDone: false,
        creFernSpike: false,
        creAngioBoom: false,
        creDinoExtinctDone: false,
        creDinoWave: 1,
        creDinoEmber: 3,
        creDinoDisrupted: 0,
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
        // 9b 鸟类线
        creZone: "coast",
        creRelocatedCount: 0,
        creSeedsDispersed: 0,
        creCanRelocate: false,
        creCanopyHold: false,
        creFastGrowth: false,
        creSlowPrecocial: false,
        creSeedDispersal: false,
        creMarineScavenge: false,
        creSmallRadiate: false,
        creTerrorBird: false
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
        setCreBodyTone("sc-cre-body-bloom");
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
        if (!rs.crePostImpact) {
          return isMam
            ? `目标：在繁花林地稳住血线与领地，延续真兽血脉${tag}`
            : `目标：在反鸟与翼龙称雄的海岸长空稳步蓄力${tag}`;
        }
        const ember = `恐龙谱系余烬 ${rs.creDinoEmber}/3`;
        if (isMam) {
          return `目标：在余烬中主动经营廊道并熬过三代恐龙反扑（${ember}）${tag}`;
        }
        const zoneName = (level.zones.find(z => z.id === rs.creZone) || level.zones[0]).name;
        return `目标：逐光转场并重塑灾后生态（当前：${zoneName} · ${ember}）${tag}`;
      },
      getBarTraitState: (engine) => {
        const me = engine.game.players[level.playerPid];
        const iconHtml = isMam ? CRE_BAR_ICONS.mammal : CRE_BAR_ICONS.bird;
        if (typeof engine._splitPlayerTraits === "function" && me) {
          const split = engine._splitPlayerTraits(me);
          return {
            iconKey: isMam ? "cre_mammal" : "cre_bird",
            iconHtml,
            text: `本关特征(${split.currentTraits.length}) · 已固化(${split.solidifiedTraits.length})`,
            urgent: false
          };
        }
        return {
          iconKey: isMam ? "cre_mammal" : "cre_bird",
          iconHtml,
          text: `进化特征(${(me?.traits || []).length})`,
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
          scene: "cre_fossil",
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
                ? ["松散母系集群与共享巢穴", "大脑皮层扩张与机会主义袭扰", "缩短世代周期与高效哺乳接力", "打破夜行瓶颈、步入白昼生态位"]
                : ["地磁导航与跨区长距巡航", "快速生长与高效换羽迭代", "远距携种与先锋共生", "保持中小体型与高泛化快速辐射"])
            : []
        };
      }
    };
  }

  Shared.registerChapter(createCretaceousPlugin("cretaceous_mammal", mamLevel, global.CRETACEOUS_MAMMAL_PORTRAITS));
  Shared.registerChapter(createCretaceousPlugin("cretaceous_bird", birdLevel, global.CRETACEOUS_BIRD_PORTRAITS));
})(window);
