// ============================================================================
// 《竞生岛》单机剧情扩展包 第九关 白垩纪双线引擎（9a 哺乳线 / 9b 鸟类线）
// 路径：public/expansions/story-campaign/cretaceous-engine.js
// 严格对齐侏罗纪引擎规则、按钮样式、音效、寄生虫判定与即死彩蛋停机契约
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

  const CRE_LOST_TRAITS = {
    cretaceous_mammal: ["羊膜卵（由成熟胎盘孕育接替）"],
    cretaceous_bird: ["颌齿（由无齿角质喙接替）"]
  };

  // 标题与 archiveNotes 100% 一致
  const CRE_EGG_GUIDES = {
    cretaceous_mammal: [
      { title: "移动观景台没系安全带", how: "第 1 次抉择（第 4 回合末）选择【A. 爬上三角龙颈盾蹭护卫】。" },
      { title: "房客大嗓门，房东好胃口", how: "第 2 次抉择（第 8 回合末）选择【C. 高调鸣叫向霸王龙宣示主权】。" },
      { title: "这届冷链太硬核", how: "第 3 次抉择（第 19 回合末）选择【B. 退化胎盘改产硬壳巨蛋】。" },
      { title: "游泳课早报了五千万年", how: "第 4 次抉择（第 26 回合末）选择【A. 趁着灰烬未散直接跃海称王】。" },
      { title: "拿牙签跟推土机讲道理", how: "撞击前主动向全盛期的 1 号位霸王龙发起种间竞争并战死。" },
      { title: "脚底一抖，天花板塌了", how: "在林缘地面震荡冲击中因血量见底出局。" },
      { title: "甲虫跑太快，花果被抢光", how: "在林缘觅食收紧期因接连断粮耗尽出局。" },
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
      { title: "小纸飞机硬撞滑翔机", how: "撞击前主动向全盛期的 1 号位神龙翼龙发起种间竞争并战死。" },
      { title: "树冠门禁太严，刷脸失败", how: "在海岸林遭遇华夏反鸟树冠驱逐俯冲时血量耗尽出局。" },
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
  // 演化作弊手册追加白垩纪双线攻略（无交流限定词）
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
            { q: "第 1 次抉择（第 4 回合末）· 繁花林下的群体格局", a: "正史选【C. 松散母系集群与共享巢穴】（B 独居强攻可触发演化奇迹；A 为即死彩蛋）。" },
            { q: "第 2 次抉择（第 8 回合末）· 林地格局的主动与克制", a: "正史选【B. 大脑皮层扩张与机会主义袭扰】（A 深层隐忍蛰伏可触发演化奇迹；C 为即死彩蛋）。" },
            { q: "第 3 次抉择（第 19 回合末）· 灰烬寒冬中的世代抉择", a: "正史选【C. 缩短世代周期与高效哺乳接力】（A 长寿精养巨胎可触发演化奇迹；B 为即死彩蛋）。" },
            { q: "第 4 次抉择（第 26 回合末）· 灰烬初晴时的昼夜抉择", a: "正史选【B. 打破夜行瓶颈、步入白昼生态位】（C 深层地下盲居可触发演化奇迹；A 为即死彩蛋）。" }
          ],
          strategy: "前期（R1–R11）：稳捕 5 号传粉甲虫、善用磨楔齿采食 6 号古果，及时借【繁殖】与【迁徙】化解硬蜱（中间宿主 -1 血）与林缘震荡压力，切忌挑衅 1 号霸王龙；R4 选 C 集群、R8 选 B 扩张新皮层。\n撞击与一代反扑（R12–R17）：R12 撞击后进入撞击冬天，主动发动【扩建地下廊道】保护虫源并减免严寒耗血。\n二代与三代替补（R18–R30）：R18 伤齿龙与奇异龙替补上场，抓住机会发动【夜袭产卵地】打断其繁育节奏；R19 选 C 压缩世代周期、R26 蕨类尖峰选 B 步入白昼，见证 R27 被子植物繁盛与三代恐龙落幕即可通关。",
          simRate: "1,000 局模拟数据：正史路线（C母系集群 + B皮层袭扰 + C缩短世代 + B步入白昼）胜率约 97.4%。",
          miracleSimRate: "1,000 局模拟数据（5 种奇迹，均不解锁下一关）：焦土独行兽（单错Q1=B）约 37.6%；久眠原兽（单错Q2=A）约 30.1%；硕胎古兽（单错Q3=A）约 29.6%；幽穴盲兽（单错Q4=C）约 35.5%；悖论灰烬兽（双错及全错）约 18.0%–42.8%。"
        },
        {
          id: "cretaceous_bird",
          era: "白垩纪 · 145–66 Ma",
          title: "第九关：白垩纪长空 · 鸟类线",
          choices: [
            { q: "第 1 次抉择（第 4 回合末）· 树冠之外的羽翼抉择", a: "正史选【C. 地磁导航与跨区长距巡航】（A 固守繁冠可触发演化奇迹；B 为即死彩蛋）。" },
            { q: "第 2 次抉择（第 8 回合末）· 育雏节奏的分岔路口", a: "正史选【C. 快速生长与高效换羽迭代】（B 慢速早成发育可触发演化奇迹；A 为即死彩蛋）。" },
            { q: "第 3 次抉择（第 19 回合末）· 灰暗世界里的生机之路", a: "正史选【B. 远距携种与先锋共生】（A 海洋食腐可触发演化奇迹；C 为即死彩蛋）。" },
            { q: "第 4 次抉择（第 26 回合末）· 空旷新世界的翼下格局", a: "正史选【A. 保持中小体型与高泛化快速辐射】（C 陆行巨型骇鸟可触发演化奇迹；B 为即死彩蛋）。" }
          ],
          strategy: "前期（R1–R11）：泥滩稳捕 5 号甲虫并善用【繁殖】与【迁徙】应对华夏反鸟驱逐及白垩羽虱（中间宿主 -1 血），切忌挑衅 1 号神龙翼龙；R4 选 C 解锁独立【跨区转场】、R8 选 C 快速生长。\n撞击与动态转场（R12–R23）：R12 林火后海岸酸雨渐重，借独立开局行动【跨区转场】飞赴高纬极夜避难所；R19 选 B 解锁【携种播撒】。\n绿洲复苏与谢幕（R24–R30）：转场至火山海岸绿洲，主动【携种播撒】唤醒真蕨与被子植物、压制孤岛矮暴龙；R26 选 A 保持中小体型快速辐射，稳渡至第 30 回合通关。",
          simRate: "1,000 局模拟数据：正史路线（C跨区巡航 + C快速生长 + B远距携种 + A中小泛化辐射）胜率约 91.4%。",
          miracleSimRate: "1,000 局模拟数据（5 种奇迹，均不解锁下一关）：守冠遗鸟（单错Q1=A）约 29.2%；劫灰反鸟（单错Q2=B）约 28.8%；沧溟灰鸥（单错Q3=A）约 27.4%；初晓骇鸟（单错Q4=C）约 40.2%；悖论苍鸟（双错及全错）约 29.4%–43.4%。"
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
      para.finalHostId = 1;
      para.intermediateHostIds = [4]; // 开局先在 4 号位，R3 锁定玩家制造真实压迫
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
    if (!p || !p.alive) return 0;
    const before = p.hp;
    const stepDelta = Math.round(Number(delta || 0) * 2) / 2;
    const cap = isPlant(p) ? (p.maxPlantHp || 9) : Math.min(6, p.maxHp || 6);
    p.hp = clampVal(Math.round((p.hp + stepDelta) * 2) / 2, 0, cap);
    if (p.hp <= 0) {
      p.hp = 0;
      p.alive = false;
    }
    return Math.round((p.hp - before) * 2) / 2;
  };

  StoryCampaign._creCheckAmnioticEgg = async function (level) {
    const me = this.game.players[level.playerPid];
    const rs = this.runState;
    if (!me || !me.alive || rs.creEggUsed) return false;
    if (me.hp > 2) return false;
    rs.creEggUsed = true;
    const heal = Math.min(6 - me.hp, 3);
    this._creApplyHp(me, heal);
    safeSound("heal");
    this._emitAction(me.pid, me.pid, "heal", "cross", `羊膜卵+${fmtHp(heal)}`, "reproduce");
    this._addLog(`🥚 危急关头触发【羊膜卵】孵化自救，恢复 +${fmtHp(heal)} 点血量！`, "heal");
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
    safeSound("dmg");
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
    safeSound("era");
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
    safeSound("era");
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
  // 演化三选一弹窗与即死彩蛋严格停机（完全对齐侏罗纪）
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
      safeSound("dmg");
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
            // 即死彩蛋绝不 hideCinema，直接停机并切入失败界面
            this._creApplyChoiceOutcome(level, qKey, found);
            resolve(null);
            return;
          }
          this._creApplyChoiceOutcome(level, qKey, found);
          const sciHtml = found.scienceBody ? buildScienceBoxHtml(found.scienceTitle || "古生物科普", found.scienceBody, false) : "";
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
  // 恐龙三代替补
  // --------------------------------------------------------------------------
  StoryCampaign._creSpawnDinoWave = function (level, waveIdx) {
    const rs = this.runState;
    const carnSpec = level.dinosaurWaves.carnivore[waveIdx - 1];
    const herbSpec = level.dinosaurWaves.herbivore[waveIdx - 1];
    rs.creDinoWave = waveIdx;
    rs.creDinoEmber = Math.max(1, 4 - waveIdx);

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

  StoryCampaign._creResolveDinoDeathNote = function (level) {
    const rs = this.runState;
    const isMam = level.id === "cretaceous_mammal";
    if (!rs.crePostImpact) return isMam ? "cm_provoke_trex" : "cb_provoke_ptero";
    if (rs.creDinoWave === 1) return isMam ? "cm_trex_scavenge" : "cb_ptero_scavenge";
    if (rs.creDinoWave === 2) return isMam ? "cm_troodon_hunt" : "cb_polar_raptor";
    return isMam ? "cm_dromaeo_last" : "cb_island_rex";
  };

  // --------------------------------------------------------------------------
  // 玩家回合行动循环（完全对齐侏罗纪按钮样式、迁徙 3 回合冷却防 1 回合、潜行伏击、仅与食肉竞争、无休整蓄力）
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

    // 回合初结算上回合挂起的【繁殖】回血
    if (rs.crePendingRepro) {
      rs.crePendingRepro = false;
      const amt = rs.crePendingReproAmt || 2;
      const healed = this._creApplyHp(me, amt);
      safeSound("heal");
      this._emitAction(me.pid, me.pid, "heal", "cross", `繁殖+${fmtHp(healed)}`, "reproduce");
      this._addLog(`🌱 上回合发动的【繁殖】完成，恢复 +${fmtHp(healed)} 点血量。`, "heal");
      this._pushState(false);
      await this._sleep(300);
    }

    // 冷却递减
    if ((rs.creReproCd || 0) > 0) rs.creReproCd -= 1;
    if ((rs.creMigrateCd || 0) > 0) rs.creMigrateCd -= 1;

    this.game.activePid = me.pid;
    const para = this.game.players[0];
    const isParasitized = Boolean(para && para.alive && (para.finalHostId === me.pid || (para.intermediateHostIds || []).includes(me.pid)));

    const reproHealAmt = (isMam && (rs.creDeepTorpor || rs.creFastGen)) || (!isMam && rs.creFastGrowth) ? 2.5 : 2;
    const reproCdBase = 3;
    const canRepro = (rs.creReproCd || 0) <= 0;
    // 迁徙严格对齐侏罗纪：3 回合冷却，只能防下一回合（1 回合）新寄生，若已被寄生则下回合免啃食并恢复 1 点血量
    const canMigrate = (rs.creMigrateCd || 0) <= 0;

    // 9b 鸟类线独立【跨区转场】按钮（绝不复用迁徙）
    const canRelocPolar = !isMam && rs.creCanRelocate && rs.crePostImpact && !rs.creTerrorBird && rs.creZone === "coast" && r >= 14;
    const canRelocOasis = !isMam && rs.creCanRelocate && rs.crePostImpact && !rs.creTerrorBird && rs.creZone !== "oasis" && r >= 23;

    // 阶段 A：开局抉择（繁殖 / 迁徙 / 独立跨区转场 / 进入本回合行动）
    if (canRepro || canMigrate || canRelocPolar || canRelocOasis) {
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
          label: `🏃 迁徙 (1回合防新寄生${isParasitized ? "+1血" : ""})`,
          color: "sky",
          tip: "放弃本回合其余主动操作，下回合免受寄生虫新锁定；若已被寄生则下回合免啃食并恢复 1 点血量（3 回合冷却）。"
        });
      }
      if (canRelocPolar) {
        openingOpts.push({
          value: "relocate_polar",
          label: "🧭 跨区转场 · 飞赴高纬避难所（-0.5 血）",
          color: "amber",
          tip: "生境转移专属行动（与防寄生迁徙独立）：消耗 0.5 血飞离酸雨海岸，进入高纬极夜避难所，随后仍可继续本回合行动。"
        });
      }
      if (canRelocOasis) {
        openingOpts.push({
          value: "relocate_oasis",
          label: "🧭 跨区转场 · 空降火山绿洲（-0.5 血）",
          color: "amber",
          tip: "生境转移专属行动（与防寄生迁徙独立）：消耗 0.5 血飞赴阳光率先透出的火山海岸绿洲，随后仍可继续本回合行动。"
        });
      }
      openingOpts.push({
        value: "skip",
        label: "进入本回合行动",
        color: "default",
        tip: "不执行繁殖或迁徙，进入本回合主动操作。"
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
        safeSound("heal");
        this._addLog(`🌱 你选择休整繁殖，下回合开始时将恢复 +${fmtHp(reproHealAmt)} 血量。`, "heal");
        this._emitAction(me.pid, me.pid, "heal", "cross", `繁殖 (+${fmtHp(reproHealAmt)})`, "reproduce");
        this._pushState(false);
        await this._sleep(340);
      } else if (startPick === "migrate" && canMigrate) {
        rs.creMigrateCd = 3;
        me.migrateImmuneUntilRound = r + 1; // 只能防下一回合（1 回合）
        rs.creMigrateSkipParasite = true;
        skipMainActions = true;
        safeSound("click");
        if (para && para.alive) {
          para.intermediateHostIds = (para.intermediateHostIds || []).filter(id => id !== me.pid);
          if (!para.intermediateHostIds.length) para.intermediateHostIds = [4];
        }
        if (isParasitized) {
          const healed = this._creApplyHp(me, 1);
          this._addLog(`🏃 你发动【迁徙】甩开寄生虫，下回合免疫新锁定并恢复 +${fmtHp(healed)} 点血量。`, "heal");
          this._emitAction(me.pid, me.pid, "migrate", "wind", `迁徙+${fmtHp(healed)}`, "info");
        } else {
          this._addLog("🏃 你发动【迁徙】，下回合免受寄生虫新锁定。", "info");
          this._emitAction(me.pid, me.pid, "migrate", "wind", "迁徙避虫", "info");
        }
        this._pushState(false);
        await this._sleep(340);
      } else if (startPick === "relocate_polar" && canRelocPolar) {
        this._creApplyHp(me, -0.5);
        rs.creZone = "polar";
        setCreBodyTone("sc-cre-body-polar");
        safeSound("era");
        this._emitAction(me.pid, me.pid, "migrate", "wind", "跨区转场", "good");
        this._addLog("🧭 你借地磁导航发动【跨区转场】（-0.5 血），飞离酸雨海岸落脚高纬极夜避难所！", "good");
        this._pushState(false);
        await this._sleep(360);
        if (!me.alive) {
          this._creTriggerFailure(level, "cb_relocate_exhaust");
          return { fedThisTurn };
        }
      } else if (startPick === "relocate_oasis" && canRelocOasis) {
        this._creApplyHp(me, -0.5);
        rs.creZone = "oasis";
        setCreBodyTone("sc-cre-body-oasis");
        safeSound("era");
        this._emitAction(me.pid, me.pid, "migrate", "wind", "空降绿洲", "good");
        this._addLog("🧭 你发动【跨区转场】（-0.5 血），空降阳光初现的火山海岸绿洲！", "good");
        this._pushState(false);
        await this._sleep(360);
        if (!me.alive) {
          this._creTriggerFailure(level, "cb_relocate_exhaust");
          return { fedThisTurn };
        }
      }
    }

    if (skipMainActions || isStale() || !me.alive) return { fedThisTurn };

    // 阶段 B：主行动阶段（最多 2 次操作，样式与判定完全对齐侏罗纪）
    let actionsLeft = 2;
    let usedPred = false;
    let usedComp = false;
    let usedSpecial = false;

    while (actionsLeft > 0 && me.alive && !isStale()) {
      const p1 = this.game.players[1];
      const p3 = this.game.players[3];
      const p5 = this.game.players[5];
      const p6 = this.game.players[6];
      const p7 = this.game.players[7];
      const p8 = this.game.players[8];

      const preyPids = (p5 && p5.alive) ? [5] : [];
      const plantFeedPids = [];
      if (p6 && p6.alive && (!rs.crePlantsDormant || isMam || rs.creSeedDispersal)) plantFeedPids.push(6);
      if (p7 && p7.alive && rs.creAngioBoom) plantFeedPids.push(7);
      if (p8 && p8.alive && rs.creFernSpike) plantFeedPids.push(8);

      // 种间竞争仅限同层食肉动物（1 号位），严禁与食草动物竞争
      const compPids = (p1 && p1.alive) ? [1] : [];

      const ambTarget = rs.creAmbushArmed ? this.game.players[rs.creAmbushArmed] : null;
      if (rs.creAmbushArmed && (!ambTarget || !ambTarget.alive)) {
        rs.creAmbushArmed = null;
        me.stealthAmbushTargetId = null;
        me.stealthAmbushRound = null;
      }
      const ambushReady = Boolean(rs.creAmbushArmed && ambTarget && ambTarget.alive);
      const canAmbush = !usedPred && !ambushReady && preyPids.length > 0 && (r - (rs.creLastAmbushRound || -9)) >= 2;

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
          label: rs.creAngioBoom ? "采食繁盛花果" : (isMam ? "啃食古果（磨楔齿）" : "林缘采食花果"),
          tip: rs.creAngioBoom
            ? "取食繁盛的被子植物花果或新生真蕨回复血量。"
            : "取食古果果实或休眠种子回复血量。",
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
        ...(isMam && rs.creCortexRaid && rs.creCorridorLevel < 2 ? [{
          type: "build_corridor",
          label: `扩建地下廊道（${rs.creCorridorLevel}/2）`,
          tip: "依托扩张的新皮层加固地下廊道，保护虫源并减免寒潮耗血。",
          color: "emerald",
          needsTarget: false,
          enabled: !usedSpecial
        }] : []),
        ...(isMam && rs.creCortexRaid && rs.crePostImpact && ((p1 && p1.alive) || (p3 && p3.alive)) ? [{
          type: "raid_nest",
          label: "夜袭恐龙产卵地",
          tip: "使用标准六面骰主动袭扰恐龙繁育地，得手可重挫对手并掠取营养。",
          color: "amber",
          needsTarget: false,
          enabled: !usedSpecial
        }] : []),
        ...(!isMam && rs.creSeedDispersal && !rs.creTerrorBird && rs.crePostImpact ? [{
          type: "disperse_seeds",
          label: "携种播撒",
          tip: "播撒古果种子与真蕨孢子，加速植物复苏、回复血量并压缩替补恐龙空间。",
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
          tip: rs.crePostImpact
            ? "向 1 号位食肉对手发起标准六面骰种间竞争。"
            : `向 1 号位${p1 ? p1.name : "食肉霸主"}发起种间竞争（体型悬殊）。`,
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
        safeSound("click");
        this._emitAction(me.pid, target.pid, "ambush", "eye", "潜行锁定", "info");
        this._addLog(`👁️ 你潜伏暗处锁定了【${target.name}】，下次对其发动【捕食】将无法防御并造成更高伤害！`, "info");
        this._pushState(false);
        await this._sleep(300);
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
        // R6-R8 觅食收紧期虫群受惊闪避率上升，制造真实前期生存压力
        let blockProb = hadAmbush ? 0 : (rs.creForageSqueeze && !rs.crePostImpact ? 0.36 : (rs.crePostImpact ? 0.28 : 0.18));
        if (!hadAmbush && (rs.creLoneAttack || rs.creTerrorBird)) blockProb = Math.max(0.08, blockProb - 0.10);

        if (Math.random() < blockProb) {
          safeSound("defend");
          this._emitAction(target.pid, me.pid, "defense", "shield", "防御成功", "defend");
          this._addLog(`🛡️ 你向【${target.name}】发动捕食，但被对方敏捷防御成功！`, "info");
        } else {
          const dmg = hadAmbush ? 3 : (rs.creLoneAttack || rs.creTerrorBird ? 1.5 : 1);
          let heal = hadAmbush ? 2 : ((isMam && rs.creLoneAttack) ? 1.5 : 1);
          if (isMam && rs.creDaylight && rs.creFernSpike) heal += 0.5;
          if (!isMam && rs.creFastGrowth && !rs.crePostImpact) heal += 0.5;
          this._creApplyHp(target, -dmg);
          this._creApplyHp(me, heal);
          fedThisTurn = true;
          safeSound("attack");
          this._emitPredation(me.pid, target.pid, `捕食-${fmtHp(dmg)}`, "attack");
          this._addLog(`🍖 你成功捕食【${target.name}】（猎物 -${fmtHp(dmg)}，你 +${fmtHp(heal)} 血）。`, "heal");
          if (!target.alive && target.pid === 5) {
            target.alive = true;
            target.hp = 3;
          }
        }
      } else if (act === "plant_browse") {
        const target = this.game.players[targetId >= 0 ? targetId : (plantFeedPids[0] ?? 6)];
        if (!target || !target.alive) continue;
        actionsLeft -= 1;
        usedPred = true;
        let heal = rs.creAngioBoom ? 1.5 : (rs.creFernSpike ? 1.5 : (rs.crePlantsDormant ? 0.5 : 1));
        if (isMam && rs.creDaylight && rs.creFernSpike) heal = 2;
        if (!isMam && rs.creSmallRadiate && rs.creFernSpike) heal = 2;
        if ((isMam && rs.creSubterranean || !isMam && rs.creTerrorBird) && rs.creFernSpike) heal = 0.5;
        this._creApplyHp(target, -0.5);
        this._creApplyHp(me, heal);
        fedThisTurn = true;
        safeSound("heal");
        this._emitAction(me.pid, target.pid, "heal", "cross", `采食+${fmtHp(heal)}`, "heal");
        this._addLog(`🌿 你采食【${target.name}】（植物 -0.5，你 +${fmtHp(heal)} 血）。`, "heal");
      } else if (act === "build_corridor") {
        actionsLeft -= 1;
        usedSpecial = true;
        rs.creCorridorLevel = Math.min(2, (rs.creCorridorLevel || 0) + 1);
        this._creApplyHp(me, 0.5);
        fedThisTurn = true;
        safeSound("heal");
        this._emitAction(me.pid, me.pid, "heal", "cross", `廊道${rs.creCorridorLevel}级`, "good");
        this._addLog(`🕳️ 你扩建地下廊道至 ${rs.creCorridorLevel} 级，护住虫源并恢复 +0.5 血。`, "good");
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
          fedThisTurn = true;
          safeSound("attack");
          this._emitPredation(me.pid, target.pid, `夜袭-${fmtHp(dmg)}`, "attack");
          this._addLog(`🌙 夜袭产卵地得手（你 ${myRoll} vs ${target.name} ${oppRoll}）：重挫【${target.name}】 -${fmtHp(dmg)} 血，你掠取营养 +1 血！`, "good");
        } else {
          const selfDmg = rs.creHeavyFetus ? 0.5 : 1;
          this._creApplyHp(me, -selfDmg);
          safeSound("dmg");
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
        fedThisTurn = true;
        safeSound("heal");
        this._emitAction(me.pid, me.pid, "heal", "cross", "携种播撒+1", "good");
        this._addLog("🌱 你发动【携种播撒】催生焦土先锋灌丛：自身 +1 血，古果与真蕨复苏，替补恐龙空间受挫（-1 血）！", "good");
      } else if (act === "marine_forage") {
        actionsLeft -= 1;
        usedSpecial = true;
        this._creApplyHp(me, 1);
        fedThisTurn = true;
        safeSound("heal");
        this._emitAction(me.pid, me.pid, "heal", "cross", "潮线食腐+1", "heal");
        this._addLog("🌊 你沿潮线搜寻海洋浮尸与小甲壳，恢复 +1 血。", "heal");
      } else if (act === "compete") {
        const target = this.game.players[targetId >= 0 ? targetId : 1];
        if (!target || !target.alive || target.pid !== 1) continue;
        actionsLeft -= 1;
        usedComp = true;
        if (!rs.crePostImpact) {
          this._creApplyHp(me, -2.5);
          safeSound("dmg");
          triggerCreScreenShake();
          this._emitPredation(1, me.pid, "体型压制-2.5", "attack");
          this._addLog(`🦖 你贸然向体型悬殊的【${target.name}】发起种间竞争，遭单方面反制 -2.5 血！`, "dmg");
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
        } else {
          const myRoll = rollD6();
          const oppRoll = rollD6();
          let myDmg = myRoll > oppRoll ? 0.5 : (myRoll < oppRoll ? 1.5 : 1);
          let oppDmg = myRoll > oppRoll ? 1.5 : (myRoll < oppRoll ? 0.5 : 1);
          if (rs.creLoneAttack || rs.creCanopyHold || rs.creHeavyFetus) myDmg = Math.max(0.5, myDmg - 0.5);
          if (rs.creTerrorBird) oppDmg += 0.5;
          this._creApplyHp(me, -myDmg);
          this._creApplyHp(target, -oppDmg);
          safeSound(myRoll > oppRoll ? "attack" : "dmg");
          this._emitPredation(me.pid, target.pid, `竞争-${fmtHp(oppDmg)}`, "attack");
          this._addLog(`⚔️ 种间竞争（你 ${myRoll} vs ${target.name} ${oppRoll}）：你 -${fmtHp(myDmg)} 血，对方 -${fmtHp(oppDmg)} 血。`, myRoll > oppRoll ? "good" : "dmg");
          if (!me.alive) {
            this._creTriggerFailure(level, this._creResolveDinoDeathNote(level));
            return { fedThisTurn };
          }
          await this._creCheckAmnioticEgg(level);
        }
      }

      this._pushState(false);
      await this._sleep(260);
    }

    return { fedThisTurn };
  };

  // --------------------------------------------------------------------------
  // 主回合循环（30 回合：先白垩纪繁荣 R1-R11 → 撞击 R12 → 灾后三代替补 R13-R30）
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

      // ---- 回合初地质/生态事件与前置压迫 ----
      if (r === 2 && !rs.creR2ThreatDone) {
        rs.creR2ThreatDone = true;
        triggerCreScreenShake();
        safeSound("dmg");
        if (isMam) {
          this._creApplyHp(me, -0.5);
          const p6 = this.game.players[6];
          if (p6 && p6.alive) this._creApplyHp(p6, -1.5);
          this._emitPredation(1, me.pid, "震荡-0.5", "attack");
          this._addLog("🦖 霸王龙追猎三角龙掀起林缘震荡（你 -0.5 血），多瘤齿兽趁乱抢食古果（古果 -1.5 血）！", "dmg");
          this._pushState(false);
          if (!me.alive) { this._creTriggerFailure(level, "cm_tremor_crush"); return; }
          await this._creShowStoryModal({ ...level.storyEvents.trexTremorR2, preDelayMs: 320 });
        } else {
          this._creApplyHp(me, -1);
          this._emitPredation(3, me.pid, "树冠驱逐-1", "attack");
          this._addLog("🦜 华夏反鸟从松柏高枝俯冲驱逐（你 -1 血），将你逼退回林缘泥滩！", "dmg");
          this._pushState(false);
          if (!me.alive) { this._creTriggerFailure(level, "cb_swoop_fall"); return; }
          await this._creShowStoryModal({ ...level.storyEvents.sinornisSwoopR2, preDelayMs: 320 });
        }
        if (isStale()) return;
      }

      if (r === 6 && !rs.creR6SqueezeDone) {
        rs.creR6SqueezeDone = true;
        rs.creForageSqueeze = true;
        safeSound("dmg");
        if (isMam) {
          const p6 = this.game.players[6];
          if (p6 && p6.alive) this._creApplyHp(p6, -1.5);
          this._addLog("🐿️ 多瘤齿兽族群扩编抢食古果，巨兽踏林令传粉甲虫受惊难捕！", "warn");
          this._pushState(false);
          await this._creShowStoryModal({ ...level.storyEvents.forageSqueezeR6, preDelayMs: 280 });
        } else {
          this._creApplyHp(me, -0.5);
          this._emitPredation(1, me.pid, "低空掠袭-0.5", "attack");
          this._addLog("🦅 神龙翼龙低空巡岸掠袭（你 -0.5 血），泥滩甲虫受惊闪避大增！", "dmg");
          this._pushState(false);
          if (!me.alive) { this._creTriggerFailure(level, "cb_provoke_ptero"); return; }
          await this._creShowStoryModal({ ...level.storyEvents.pteroBlockadeR6, preDelayMs: 280 });
        }
        if (isStale()) return;
      }
      if (r === 9) rs.creForageSqueeze = false;

      if (r === 10 && !rs.creDeccanDone) {
        rs.creDeccanDone = true;
        this.game.currentEvent = "远海火山灰雾";
        this.game.currentEventDesc = "远方德干暗色岩释放零星火山灰，气候轻微波动。";
        await this._creShowStoryModal(level.storyEvents.deccanAshR10);
        if (isStale()) return;
      }
      if (r === 11 && !rs.creStarWarnDone) {
        rs.creStarWarnDone = true;
        safeSound("era");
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
        setCreBodyTone("sc-cre-body-impact");
        triggerCreScreenShake();
        safeSound("dmg");
        this.game.currentEvent = "K-Pg 撞击 · 热脉冲与林火";
        this.game.currentEventDesc = "熔融微球粒再入大气引发全球热浪与林火，植物休眠。";
        await this._creShowStoryModal(level.storyEvents.kpgImpactR12);
        if (isStale()) return;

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
        this.game.currentEventDesc = "尘埃蔽日，一代恐龙转入食腐与啃根挣扎（恐龙谱系火种 3/3）。";
        await this._creShowStoryModal(level.storyEvents.impactWinterR13);
        if (isStale()) return;
      }
      if (r === 18 && rs.creDinoWave < 2) {
        this._creSpawnDinoWave(level, 2);
        safeSound("era");
        this.game.currentEvent = "二代恐龙替补进场";
        this.game.currentEventDesc = isMam
          ? "伤齿龙与奇异龙携暗夜与浅穴适应替补登场（恐龙谱系火种 2/3）。"
          : "极地驰龙与极地反鸟携绒羽抗寒替补登场（恐龙谱系火种 2/3）。";
        this._pushState(true);
        await this._creShowStoryModal(level.storyEvents.dinoWave2R18);
        if (isStale()) return;
      }
      if (r === 24 && rs.creDinoWave < 3) {
        this._creSpawnDinoWave(level, 3);
        safeSound("era");
        this.game.currentEvent = "末代恐龙孤勇反扑";
        this.game.currentEventDesc = isMam
          ? "矮化末代驰龙与幼体角龙群顶上最后空位（恐龙谱系火种 1/3）。"
          : "孤岛矮暴龙与矮化鸟脚类做最后挣扎（恐龙谱系火种 1/3）。";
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
        safeSound("era");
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
        safeSound("era");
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
          p7.talent = "灾后迅速接管坡地的先锋阔叶被子植物林，标志着被子植物繁盛。";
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
        safeSound("era");
        [1, 3].forEach(pid => {
          const dp = this.game.players[pid];
          if (dp && dp.alive) {
            dp.hp = 0;
            dp.alive = false;
            dp.exitLabel = "已灭绝";
          }
        });
        this.game.currentEvent = "中生代落幕 · 非鸟恐龙灭绝";
        this.game.currentEventDesc = "三代替补恐龙耗尽谱系火种，新生代黎明近在眼前。";
        this._pushState(true);
        await this._creShowStoryModal(level.storyEvents.dinoExtinctR29);
        if (isStale()) return;
      }

      // ---- 0 号位寄生虫行动（严格遵守原版规则：终宿主 -0.5/+0.5，中间宿主 -1/+0.5） ----
      const para = this.game.players[0];
      if (para && para.alive) {
        this.game.activePid = 0;
        this._pushState(false);
        await this._sleep(AI_PARASITE_RESULT_MS);
        if (isStale()) return;

        // 终宿主同步
        const defHost = this.game.players[para.finalHostId];
        if (defHost && defHost.alive) {
          this._creApplyHp(defHost, -0.5);
          this._creApplyHp(para, 0.5);
        }

        const immune = r <= (me.migrateImmuneUntilRound || 0) || rs.creMigrateSkipParasite;
        rs.creMigrateSkipParasite = false;

        // 原版每 3 回合宿主轮换机制：R3 必锁定玩家制造 Q1 前压迫，之后每 3 回合在 2 号位与 4 号位间轮换
        if (r === 3 && !immune) {
          para.intermediateHostIds = [me.pid];
          this._addLog(`🕷️ 【${para.name}】顺着巢穴气味钻入体表，正式将你锁定为中间宿主！`, "warn");
        } else if (r > 3 && r % 3 === 0) {
          const onMe = (para.intermediateHostIds || []).includes(me.pid);
          if (onMe) {
            para.intermediateHostIds = [4];
            this._addLog(`🕷️ 【${para.name}】轮换宿主，暂离你转向 4 号位同门。`, "info");
          } else if (!immune) {
            const relockProb = rs.crePostImpact ? 0.35 : 0.65;
            if (Math.random() < relockProb) {
              para.intermediateHostIds = [me.pid];
              this._addLog(`🕷️ 【${para.name}】完成轮换，再次将你锁定为中间宿主！`, "warn");
            }
          }
        }

        if ((para.intermediateHostIds || []).includes(me.pid)) {
          if (immune) {
            this._addLog(`🌬️ 借【迁徙】余威，本回合免受【${para.name}】啃食。`, "info");
          } else {
            this._creApplyHp(me, -1); // 原版中间宿主固定 -1 血！
            this._creApplyHp(para, 0.5);
            safeSound("dmg");
            this._emitPredation(0, me.pid, "寄生-1", "attack");
            this._addLog(`🕷️ 你作为中间宿主遭【${para.name}】吸食（你 -1 血，寄生虫 +0.5 血）。`, "dmg");
            this._pushState(false);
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
          const p3 = this.game.players[3];
          if (p3 && p3.alive) {
            this._creApplyHp(p3, -1);
            this._creApplyHp(p1, 0.5);
            safeSound("attack");
            this._emitPredation(1, 3, isMam ? "巡猎-1" : "空域压制-1", "attack");
            this._addLog(
              isMam
                ? `🦖 【${p1.name}】在林缘追猎【${p3.name}】（猎物 -1 血，霸王龙 +0.5 血）。`
                : `🦅 【${p1.name}】低空掠过海岸压制【${p3.name}】（对方 -1 血）。`,
              "info"
            );
            if (p3.hp < 2) this._creApplyHp(p3, 1.5);
            this._pushState(false);
            await this._sleep(260);
          }
        } else {
          const midWrong = isMam ? rs.creHeavyFetus : rs.creMarineScavenge;
          let attackProb = rs.creDinoWave === 1 ? 0.44 : (rs.creDinoWave === 2 ? 0.56 : 0.54);
          if (isMam && rs.creHuddle) attackProb -= 0.08;
          if (isMam && rs.creCorridorLevel >= 1) attackProb -= 0.06 * rs.creCorridorLevel;
          if (isMam && rs.creDeepTorpor && rs.creDinoWave === 2 && !rs.creLoneAttack) attackProb += 0.08;
          if (!isMam && rs.creCanRelocate && rs.creZone !== "coast") attackProb -= 0.08;
          if (!isMam && rs.creSlowPrecocial) attackProb -= 0.04;
          if (!isMam && rs.creSmallRadiate && rs.creDinoWave === 3) attackProb -= 0.08;
          if (midWrong && rs.creDinoWave >= 2) attackProb += 0.14;
          if (!isMam && rs.creTerrorBird && rs.creDinoWave === 3) attackProb += 0.24;
          attackProb = clampVal(attackProb, 0.20, 0.84);

          if (Math.random() < attackProb) {
            const heavyStrike = (rollD6() >= 5);
            let dmg = (rs.creDinoWave === 1 ? 1 : 1.5) + (heavyStrike ? 0.5 : 0);
            if (isMam && rs.creLoneAttack && rs.creDinoWave === 2) dmg -= 0.5;
            if (isMam && rs.creHeavyFetus && (rs.creDinoWave === 2 || (rs.creLoneAttack && rs.creDinoWave === 3))) dmg -= 0.5;
            if (!isMam && rs.creCanopyHold && rs.creDinoWave === 1) dmg -= 0.5;
            if (!isMam && rs.creSlowPrecocial && rs.creDinoWave === 2) dmg -= 0.5;
            if (!isMam && rs.creTerrorBird && rs.creDinoWave === 3 && !rs.creCanopyHold) dmg += 1;
            dmg = clampVal(dmg, 0.5, 2.5);
            this._creApplyHp(me, -dmg);
            safeSound("dmg");
            this._emitPredation(1, me.pid, `${p1.adaptName || "反扑"}-${fmtHp(dmg)}`, "attack");
            this._addLog(`🦖 【${p1.name}】借【${p1.adaptName || "绝地反扑"}】向你袭来（你 -${fmtHp(dmg)} 血）！`, "dmg");
            this._pushState(false);
            if (!me.alive) {
              this._creTriggerFailure(level, this._creResolveDinoDeathNote(level));
              return;
            }
            await this._creCheckAmnioticEgg(level);
            if (isStale()) return;
          }
          const dinoDrain = rs.creDinoWave === 1 ? 1 : 0.5;
          this._creApplyHp(p1, -dinoDrain);
          if (!p1.alive) {
            p1.exitLabel = rs.creDinoWave === 3 ? "已灭绝" : "已淘汰";
            this._addLog(`🦴 【${p1.name}】在漫长寒冬中耗尽气力退场。`, "info");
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
        } else if (pid === 4 && !rs.crePostImpact) {
          const p6 = this.game.players[6];
          if (isMam && p6 && p6.alive && p6.hp > 2 && Math.random() < 0.45) {
            this._creApplyHp(p6, -0.5);
            this._creApplyHp(hpActor, 0.5);
          }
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
          if (!rs.crePostImpact && r >= 6 && pid === 6) grow = 1;
          if (rs.creFernSpike && pid === 8) grow = 1;
          if (rs.creAngioBoom && (pid === 6 || pid === 7)) grow = 1;
          if (grow > 0) this._creApplyHp(pl, grow);
        }
      }

      // ---- 回合末环境与生理损耗结算 ----
      this.game.activePid = null;
      this.game.phase = "ai";
      let envDrain = 0;

      if (rs.crePostImpact) {
        if (isMam) {
          let cold = rs.creFernSpike ? 0.5 : ((r % 2 === 1) ? 1.5 : 1);
          if (rs.creHuddle && !rs.creFernSpike) cold -= 0.5;
          if (rs.creCorridorLevel >= 2 && !rs.creFernSpike) cold -= 0.5;
          if (rs.creLoneAttack && !rs.creFernSpike) cold = Math.max(cold, (r % 2 === 1) ? 1.5 : 1);
          if (rs.creDeepTorpor && r >= 15 && !rs.creFernSpike) cold = Math.max(cold, (r % 3 !== 0) ? 1 : 0.5);
          if (rs.creHeavyFetus && r >= 20) cold = (rs.creLoneAttack && rs.creDeepTorpor) ? Math.min(cold, 1) : Math.max(cold, 1.5);
          if (rs.creSubterranean && r >= 27) {
            cold = (rs.creDeepTorpor || rs.creHeavyFetus) ? 0.5 : 2.5;
          }
          envDrain += clampVal(cold, 0, 2.5);
        } else {
          let hazard = rs.creFernSpike ? 0.5 : ((rs.creZone === "coast") ? 1.5 : 1);
          if (rs.creFastGrowth && !rs.creFernSpike) hazard -= 0.5;
          if (rs.creZone === "oasis" && rs.creFernSpike) hazard -= 0.5;
          if (rs.creCanopyHold && !rs.creFernSpike) hazard = rs.creSlowPrecocial ? 0.5 : Math.max(hazard, 1);
          if (rs.creSlowPrecocial && r >= 14 && !rs.creFernSpike) hazard = Math.max(hazard, (r % 3 === 0) ? 1.5 : 1);
          if (rs.creMarineScavenge && r >= 20) hazard = (rs.creCanopyHold && rs.creSlowPrecocial) ? Math.min(hazard, 1) : Math.max(hazard, (r % 3 === 0) ? 1.5 : 1);
          if (rs.creTerrorBird && r >= 27) {
            hazard = (rs.creCanopyHold || rs.creSlowPrecocial) ? 0.5 : ((r === 27 || r === 29) ? 2.5 : 2);
          }
          envDrain += clampVal(hazard, 0, 2.5);
        }
      }

      if (envDrain > 0) {
        const roundedDrain = Math.round(envDrain * 2) / 2;
        this._creApplyHp(me, -roundedDrain);
        safeSound("dmg");
        this._addLog(`❄️ 严寒与环境消耗结算（你 -${fmtHp(roundedDrain)} 血）。`, "dmg");
        this._pushState(false);
        await this._sleep(240);
        if (!me.alive) {
          let envDeath = isMam ? (rs.creForageSqueeze ? "cm_squeeze_starve" : "cm_winter_starve") : "cb_acid_starve";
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
      bodyClasses: [isMam ? "sc-campaign-cretaceous-mammal" : "sc-campaign-cretaceous-bird"],
      transientBodyClasses: ["sc-cre-body-impact", "sc-cre-body-winter", "sc-cre-body-polar", "sc-cre-body-oasis", "sc-cre-body-dawn"],
      initialGameConfig: {
        currentEraBuffs: isMam ? ["哺乳类"] : ["鸟类"],
        currentEvent: isMam ? "白垩纪花海林缘" : "白垩纪海岸长空",
        currentEventDesc: isMam
          ? "被子植物初绽、传粉甲虫丰茂，林地巨兽与同门竞争并存。"
          : "华夏反鸟盘踞繁茂树冠，神龙翼龙巡航海岸，今鸟在林缘探寻新路。"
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
        creBossWarnShown: false,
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
        creAngioBoom: false,
        creDinoExtinctDone: false,
        creDinoWave: 1,
        creDinoEmber: 3,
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
        if (!rs.crePostImpact) {
          return isMam
            ? `目标：在繁花林地稳住血线与领地，延续真兽血脉${tag}`
            : `目标：在反鸟与翼龙称雄的海岸长空稳步蓄力${tag}`;
        }
        const ember = `恐龙谱系火种 ${rs.creDinoEmber}/3`;
        if (isMam) {
          return `目标：在撞击寒冬中经营廊道并熬过三代恐龙反扑（${ember}）${tag}`;
        }
        const zoneName = (level.zones.find(z => z.id === rs.creZone) || level.zones[0]).name;
        return `目标：逐光转场并重塑灾后生态（当前：${zoneName} · ${ember}）${tag}`;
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
