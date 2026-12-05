// ============================================================================
// 《竞生岛》单机剧情扩展包 第七关（三叠纪双分支共用引擎 · 2.0 演化博弈版）
// 路径：public/expansions/story-campaign/triassic-engine.js
// 严格零侵入插件化：不修改 campaign-core.js / campaign-shared.js / audio-engine.js / main.js
// ============================================================================

(function (global) {
  "use strict";

  const Shared = global.StoryCampaignShared;
  const StoryCampaign = global.StoryCampaign;
  const synLevel = global.TRIASSIC_SYNAPSID_LEVEL;
  const sauLevel = global.TRIASSIC_SAUROPSID_LEVEL;
  if (!Shared || !StoryCampaign || !synLevel || !sauLevel) return;

  const {
    AI_CARNIVORE_MS,
    AI_HERBIVORE_MS,
    AI_PARASITE_RESULT_MS,
    safeSound,
    buildSceneHtml,
    buildScienceBoxHtml,
    buildChoiceOptionHtml,
    getChapterLedger,
    saveLedger
  } = Shared;

  const AI_PARASITE_MS = AI_PARASITE_RESULT_MS || 260;
  const AI_PLANT_MS = 180;

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  const warmArt = Shared.warmArt;

  function ensureTriBgm() {
    if (global.Sound && typeof global.Sound.setBgmTrack === "function" && global.Sound.currentTrackKey !== "triassic") {
      global.Sound.setBgmTrack("triassic", { fromGesture: true });
    }
  }

  function warmTriAssets(level, portraits) {
    if (typeof warmArt === "function") {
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
    }
    if (global.Sound && typeof global.Sound.preloadBgm === "function") {
      global.Sound.preloadBgm("triassic");
    }
  }

  const TRI_SPECIES_CALLOUT_TRAITS = {
    "三叠纪硬蜱": ["【倒刺口器】", "【革质背盾】"],
    "三叠纪古螨": ["【螯肢刺吸】", "【耐旱角质膜】"],
    "犬颌兽": ["【宽厚颧弓】", "【高冠裂齿】"],
    "波斯特鳄": ["【双排背甲】", "【柱状直立肢】"],
    "腔骨龙": ["【细长尾平衡】", "【三指抓握爪】"],
    "三尖叉齿兽": ["【腰肋退化】", "【敏锐鼻甲骨】"],
    "摩尔根兽": ["【精准臼齿咬合】", "【细密绒毛】"],
    "派克鳄": ["【细长胫骨】", "【微脊背鳞】"],
    "始盗龙": ["【异型双功能齿】", "【轻巧五指前肢】"],
    "水龙兽": ["【双獠牙掘根】", "【桶状深胸腔】"],
    "喙头龙": ["【弯钩角质喙】", "【宽板研磨齿】"],
    "板龙": ["【强壮拇指爪】", "【高位长颈】"],
    "早期板龙": ["【轻捷奔跑后肢】", "【叶状锯齿颊齿】"],
    "三叠纪古蟋蟀": ["【长丝触角】", "【锯齿跳跃后足】"],
    "叉叶": ["【二叉分枝叶轴】", "【厚蜡质叶表】"],
    "沃尔茨杉": ["【螺旋短针叶】", "【木质松果鳞片】"],
    "三叠纪苏铁": ["【鳞铠粗壮树干】", "【羽状革质叶冠】"],
    "本内苏铁": ["【簇生羽状硬叶】", "【木质球果苞片】"],
    "三叠纪真蕨": ["【卷曲嫩叶芽】", "【羽裂孢子叶】"]
  };

  function buildTriCalloutItem(p, customBadge) {
    const roleMap = { parasite: "寄生虫", carnivore: "食肉动物", herbivore: "食草动物", plant: "植物" };
    const badge = customBadge || (p.isSelf ? "你（玩家）" : (roleMap[p.roleId] || p.role || "河谷居民"));
    const traits = TRI_SPECIES_CALLOUT_TRAITS[p.species] || TRI_SPECIES_CALLOUT_TRAITS[p.name] || ["【三叠纪演化构型】", "【河谷生境适应】"];
    return {
      pid: p.pid,
      badge,
      title: `${p.emoji || ""} ${p.name}`,
      traits,
      desc: p.talent || `${p.name}正栖息在三叠纪河谷之中。`
    };
  }

  const GameIds = global.GameIds;
  const isPlant = (p) => GameIds ? GameIds.isPlant(p) : (p && p.roleId === "plant");
  const isHerbivore = (p) => GameIds ? GameIds.isHerbivore(p) : (p && p.roleId === "herbivore");
  const isCarnivore = (p) => GameIds ? GameIds.isCarnivore(p) : (p && p.roleId === "carnivore");

  const CP_ORDER = ["choice1", "choice2", "choice3", "choice4"];

  const TRI_LOST_TRAITS = {
    triassic_synapsid: ["角质鳞片"],
    triassic_sauropsid: ["角质鳞片"]
  };

  // 两关彩蛋与观察笔记解锁指南（逐条对应 archiveNotes，标题 100% 一致）
  const TRI_EGG_GUIDES = {
    triassic_synapsid: [
      { title: "三叠纪温泉煮兽", how: "第 1 次演化抉择（第 5 回合）选择即死彩蛋【B. 迁去火山温泉边躺平过冬】。" },
      { title: "暗夜里的移动灯牌", how: "第 2 次演化抉择（第 11 回合）选择即死彩蛋【A. 吻部粘满发光苔藓夜间照明】。" },
      { title: "三叠纪热气球", how: "第 3 次演化抉择（第 16 回合）选择即死彩蛋【C. 全身充气浮空随风漂流】。" },
      { title: "三叠纪杜鹃的惨痛教训", how: "第 4 次演化抉择（第 20 回合）选择即死彩蛋【C. 把卵塞进波斯特鳄巢里蹭暖气】。" },
      { title: "硬蜱的长期移动血包", how: "被三叠纪硬蜱锁定吸血后未及时执行「自我清洁」，最终被吸血拿走最后一击。" },
      { title: "寒夜里的冰凉剪影", how: "第 1 次抉择选择【A. 大型惯性恒温】后，在常规黑夜低温损耗中血量归零。" },
      { title: "火山寒潮下的失温标本", how: "在第 22 回合及以后的中大西洋岩浆省寒潮或冰冷溪水损耗中血量归零。" },
      { title: "正午阴影下的猎物", how: "白昼回合未处于地穴蛰伏状态，遭波斯特鳄或腔骨龙直接捕食致死。" },
      { title: "不合时宜的切磋", how: "在白昼回合与犬颌兽、波斯特鳄或腔骨龙的种间竞争中血量归零。" },
      { title: "独行至黎明", how: "存活至第 30 回合结束，但未能完成 3 次夜间育幼（或暖巢繁殖未凑齐 3 代）。" },
      { title: "空转的引擎", how: "连续 2 回合未成功进食，在回合末因饥饿扣血致死。" },
      { title: "静悄悄的河谷", how: "场上全部食草动物连续 3 回合归零，触发食物链崩溃淘汰。" },
      { title: "河谷过客", how: "截至第 6 回合结束，早三叠世累计成功捕食次数不足 3 次。" },
      { title: "节奏失衡", how: "截至第 19 回合结束，黑夜累计捕食次数不足 3 次。" }
    ],
    triassic_sauropsid: [
      { title: "滚烫红岩上的铁板烧", how: "第 1 次演化抉择（第 7 回合）选择即死彩蛋【C. 彻底退化四肢改走蛇形贴地滑行】。" },
      { title: "硬核吃土选手", how: "第 2 次演化抉择（第 10 回合）选择即死彩蛋【A. 大口吞咽河滩鹅卵石充饥】。" },
      { title: "自带化石属性的活体雕像", how: "第 3 次演化抉择（第 15 回合）选择即死彩蛋【B. 全身骨骼彻底钙化为实心石柱】。" },
      { title: "三叠纪烤肉派对", how: "第 4 次演化抉择（血线反超后）选择即死彩蛋【B. 迁去火山裂谷边缘烤火取暖】。" },
      { title: "古螨的移动血站", how: "被三叠纪古螨锁定吸血后未及时执行「自我清洁」，最终被吸血拿走最后一击。" },
      { title: "没穿羽衣硬扛火山冬", how: "在晚三叠世火山寒潮或重型构型寒凉消耗中血量归零。" },
      { title: "差一点就能喊老板让座", how: "截至第 21 回合结束，未能达成连续 3 回合血量严格高于波斯特鳄的目标。" },
      { title: "客气到把王座让给前辈", how: "存活至第 28 回合结束，但未能迫使波斯特鳄耗尽羊膜卵并将其压至 3 血及以下。" },
      { title: "非酋的尊严之战", how: "第 6 回合及以后在与波斯特鳄的种间竞争交锋中血量归零。" },
      { title: "辟谷练到走火入魔", how: "连续 2 回合未成功进食，在回合末因饥饿扣血致死。" },
      { title: "把自助餐厅吃倒闭了", how: "场上全部食草动物连续 3 回合归零，触发食物链崩溃淘汰。" },
      { title: "发令枪响了还在系鞋带", how: "截至第 8 回合结束，既未击败犬颌兽，累计捕食次数又不足 4 次。" },
      { title: "别人洗桑拿，我差点泡发", how: "第 13 回合卡尼期暴雨结束时，自身血量低于 4 点。" },
      { title: "开局就找前辈单挑", how: "第 1 至 5 回合与犬颌兽种间竞争并因此血量归零。" }
    ]
  };

  // 每个新增三叠纪进化特征配备独立 SVG 图标
  const TRI_TRAIT_ICONS = {
    syn_q1_A: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M5 18c2-8 7-12 13-12s11 4 13 12z" fill="#78716c" stroke="#fde68a" stroke-width="1.2"/><circle cx="18" cy="12" r="3.2" fill="#f59e0b" stroke="#fef3c7" stroke-width="1"/></svg>`,
    syn_q1_C: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M18 3c3 4 7 6 7 10.5a7 7 0 1 1-14 0C11 9 15 7 18 3z" fill="#b45309" stroke="#fde68a" stroke-width="1.2"/><path d="M14 14c1.5 2 6.5 2 8 0" fill="none" stroke="#fef3c7" stroke-width="1.2" stroke-linecap="round"/></svg>`,
    syn_q2_B: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M4 11c4-5 9-7 14-7s10 2 14 7c-4 5-9 7-14 7s-10-2-14-7z" fill="#1c1917" stroke="#fde68a" stroke-width="1.2"/><circle cx="18" cy="11" r="3.4" fill="#f59e0b" stroke="#fef3c7" stroke-width="1"/><circle cx="10" cy="11" r="1.2" fill="#ef4444"/><circle cx="26" cy="11" r="1.2" fill="#ef4444"/></svg>`,
    syn_q2_C: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M10 11a7 7 0 1 1 13 3c-1.5 2-2.5 3.5-3.5 5" fill="#142d2b" stroke="#fde68a" stroke-width="1.3" stroke-linecap="round"/><circle cx="17" cy="11" r="2.2" fill="#ecd29a"/><circle cx="22" cy="11" r="1.6" fill="#fef3c7"/><circle cx="26" cy="11" r="1.3" fill="#7dd3fc"/></svg>`,
    syn_q3_A: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M6 16c6-5 18-5 24 0" fill="none" stroke="#fca5a5" stroke-width="2" stroke-linecap="round"/><ellipse cx="13" cy="9" rx="4.5" ry="3.5" fill="#dc2626" fill-opacity="0.5" stroke="#fca5a5" stroke-width="1.1"/><ellipse cx="23" cy="9" rx="4.5" ry="3.5" fill="#dc2626" fill-opacity="0.5" stroke="#fca5a5" stroke-width="1.1"/></svg>`,
    syn_q3_B: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M4 16c5-3 9 2 14 0s9 2 14 0" fill="none" stroke="#7dd3fc" stroke-width="1.5" stroke-linecap="round"/><path d="M8 12c4-6 16-6 20 0z" fill="#0d9488" stroke="#99f6e4" stroke-width="1.1"/></svg>`,
    syn_q4_A: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M5 18c4-7 22-7 26 0z" fill="#78350f" stroke="#fde68a" stroke-width="1.2"/><path d="M13 10c0-2.5 1.5-4 1.5-5M21 10c0-2.5 1.5-4 1.5-5" stroke="#fca5a5" stroke-width="1.3" stroke-linecap="round"/></svg>`,
    syn_q4_B: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M18 19s-9-5-9-11a4.5 4.5 0 0 1 9-2.2A4.5 4.5 0 0 1 27 8c0 6-9 11-9 11z" fill="#be123c" stroke="#fda4af" stroke-width="1.2"/><circle cx="18" cy="10" r="2" fill="#fef3c7"/></svg>`,
    sau_q1_A: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><rect x="7" y="6" width="22" height="5" rx="2" fill="#78716c" stroke="#fde68a" stroke-width="1.1"/><path d="M10 11v8M16 11v7M20 11v7M26 11v8" stroke="#fde68a" stroke-width="2" stroke-linecap="round"/></svg>`,
    sau_q1_B: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><circle cx="18" cy="7" r="3" fill="#b45309" stroke="#fde68a" stroke-width="1.2"/><path d="M18 10l-6 8M18 10l6 8M10 18h4M22 18h4" stroke="#fef3c7" stroke-width="1.7" stroke-linecap="round"/></svg>`,
    sau_q2_B: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M8 5l7 12 4-7 4 7 5-12z" fill="#fef3c7" stroke="#dc2626" stroke-width="1.1"/></svg>`,
    sau_q2_C: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M5 10h26" stroke="#fde68a" stroke-width="1.5"/><path d="M8 10l2.5 6 2.5-6M16 10l2.5 4 2.5-4" fill="#fef3c7" stroke="#b45309" stroke-width="0.9"/><path d="M23 13c2-3 5-3 7 0-2 3-5 3-7 0z" fill="#34d399" stroke="#a7f3d0" stroke-width="1"/></svg>`,
    sau_q3_A: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><rect x="7" y="5" width="22" height="12" rx="4" fill="#1c1917" stroke="#fde68a" stroke-width="1.2"/><circle cx="14" cy="11" r="2.6" fill="#7dd3fc"/><circle cx="22" cy="11" r="2.6" fill="#7dd3fc"/></svg>`,
    sau_q3_C: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><polygon points="18,3 28,7 28,15 18,19 8,15 8,7" fill="#78716c" stroke="#fde68a" stroke-width="1.2"/><path d="M18 3v16M8 11h20" stroke="#d6d3d1" stroke-width="1"/></svg>`,
    sau_q4_A: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M9 10c0-4 4-6 9-6s9 2 9 6v4l-4 5H13l-4-5v-4z" fill="#78716c" stroke="#fde68a" stroke-width="1.2"/><circle cx="14.5" cy="10.5" r="1.4" fill="#fef3c7"/><circle cx="21.5" cy="10.5" r="1.4" fill="#fef3c7"/></svg>`,
    sau_q4_C: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M27 3C16 4 9 10 7 19c9-2 17-7 20-16z" fill="#d97706" stroke="#fef3c7" stroke-width="1.2"/><path d="M7 19L21 9M13 15l5-1M16 12l5-1" stroke="#fef3c7" stroke-width="1.1" stroke-linecap="round"/></svg>`
  };

  // 按中文特征名同步注册图标
  [synLevel, sauLevel].forEach(lvl => {
    Object.values(lvl.choices || {}).forEach(q => {
      (q.options || []).forEach(opt => {
        if (opt.traitId && opt.label && TRI_TRAIT_ICONS[opt.traitId]) {
          TRI_TRAIT_ICONS[opt.label] = TRI_TRAIT_ICONS[opt.traitId];
        }
      });
    });
  });

  const TRI_BAR_ICONS = {
    day: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>`,
    night: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M19 14.5A7.5 7.5 0 1 1 9.5 5a6 6 0 0 0 9.5 9.5z"/></svg>`,
    winter: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M12 3v18M4.5 7.5l15 9M19.5 7.5l-15 9"/></svg>`,
    dino: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M5 19c2-7 6-12 14-14-1 7-6 12-14 14z"/></svg>`
  };

  function fmtHp(v) {
    const n = Math.round((Number(v) || 0) * 10) / 10;
    return Number.isInteger(n) ? String(n) : n.toFixed(1);
  }

  function clampVal(v, lo, hi) {
    return Math.max(lo, Math.min(hi, Math.round(v * 10) / 10));
  }

  function copyRunState(rs) {
    const out = {};
    for (const [k, v] of Object.entries(rs || {})) {
      if (v instanceof Set) out[k] = new Set([...v]);
      else if (v && typeof v === "object") out[k] = JSON.parse(JSON.stringify(v));
      else out[k] = v;
    }
    return out;
  }

  function injectTriStyleOnce() {
    if (typeof document === "undefined" || !document.head || document.getElementById("sc-tri-style")) return;
    const style = document.createElement("style");
    style.id = "sc-tri-style";
    style.textContent = `
      .sc-tri-body-day { filter: saturate(1.03); }
      .sc-tri-body-night { filter: brightness(0.90) contrast(1.03); }
      #sc-tri-night-veil {
        position: fixed; inset: 0; pointer-events: none; z-index: 4;
        background: radial-gradient(circle at 50% 25%, rgba(28, 52, 98, 0.14), rgba(10, 22, 48, 0.30));
        transition: opacity 0.45s ease;
      }
      .sc-tri-body-rain { filter: saturate(0.86) contrast(1.04) brightness(0.95); }
      .sc-tri-body-winter { filter: saturate(0.75) hue-rotate(15deg) contrast(1.06); }
      .sc-tri-oil-rain .sc-oil-fx-glint {
        background: repeating-linear-gradient(108deg, transparent 0 18px, rgba(147, 197, 253, 0.28) 18px 20px, transparent 20px 38px);
        animation: scTriRainMove 0.9s linear infinite;
      }
      @keyframes scTriRainMove {
        0% { background-position: 0 0; }
        100% { background-position: -48px 120px; }
      }
      .sc-tri-oil-winter .sc-oil-fx-glint {
        background: radial-gradient(circle at 22% 24%, rgba(186, 230, 253, 0.35), transparent 52%), linear-gradient(125deg, transparent 15%, rgba(239, 68, 68, 0.26) 65%, transparent 92%);
      }
      .sc-tri-oil-morph .sc-oil-fx-glint {
        background: linear-gradient(120deg, transparent 15%, rgba(245, 158, 11, 0.36) 50%, transparent 85%);
      }
      .sc-tri-oil-dawn .sc-oil-fx-glint {
        background: linear-gradient(115deg, rgba(59, 130, 246, 0.26) 0%, transparent 45%, rgba(251, 191, 36, 0.36) 100%);
      }
      .sc-tri-oil-night .sc-oil-fx-glint {
        background: radial-gradient(circle at 75% 22%, rgba(191, 219, 254, 0.34), transparent 55%);
      }
      .sc-tri-hurt-flash {
        position: fixed; inset: 0; pointer-events: none; z-index: 98;
        background: radial-gradient(circle at center, rgba(220,38,38,0.08), rgba(185,28,28,0.42));
        animation: scTriHurtFlash 0.85s ease-out forwards;
      }
      @keyframes scTriHurtFlash {
        0% { opacity: 0; } 22% { opacity: 1; } 100% { opacity: 0; }
      }
      .sc-tri-cinema-scroll { max-height: 100dvh; overflow-y: auto; }
    `;
    document.head.appendChild(style);
  }

  function setTriBodyTone(toneClass, isNightVeil = false) {
    if (typeof document === "undefined" || !document.body) return;
    ["sc-tri-body-day", "sc-tri-body-night", "sc-tri-body-rain", "sc-tri-body-winter"].forEach(c => {
      document.body.classList.remove(c);
    });
    if (toneClass) document.body.classList.add(toneClass);
    if (isNightVeil) document.body.classList.add("sc-tri-body-night");
    const existingVeil = document.getElementById("sc-tri-night-veil");
    if (isNightVeil) {
      if (!existingVeil) {
        const veil = document.createElement("div");
        veil.id = "sc-tri-night-veil";
        veil.setAttribute("aria-hidden", "true");
        document.body.appendChild(veil);
      }
    } else if (existingVeil) {
      existingVeil.remove();
    }
  }

  function syncTriVisualState(engine, level) {
    if (!engine || !engine.game || !level) return;
    const isSyn = level.branch === "synapsid";
    const r = engine.game.roundNum || 1;
    const rs = engine.runState || {};
    if (isSyn && r >= 7) {
      rs.triIsNight = (r % 2 === 0);
      const weatherTone = r >= 22 ? "sc-tri-body-winter" : (r >= 13 && r <= 15 ? "sc-tri-body-rain" : (rs.triIsNight ? "" : "sc-tri-body-day"));
      setTriBodyTone(weatherTone, rs.triIsNight);
      engine.game.currentEvent = rs.triIsNight ? "🌙 黑夜回合" : "☀️ 白昼回合";
      engine.game.currentEventDesc = rs.triIsNight
        ? "大型变温掠食者进入低温迟滞；未具内温保温者回合末受寒损"
        : "白昼霸主全盛活跃；保留【触须与穴居】可执行地穴蛰伏避开捕食与竞争";
    } else if (isSyn) {
      rs.triIsNight = false;
      setTriBodyTone("sc-tri-body-day", false);
    } else {
      const weatherTone = (r >= 22 || rs.triFinalPhase) ? "sc-tri-body-winter" : (r >= 9 && r <= 12 ? "sc-tri-body-rain" : "sc-tri-body-day");
      setTriBodyTone(weatherTone, false);
    }
  }

  function clearTriFxOverlays() {
    if (typeof document === "undefined") return;
    document.querySelectorAll(".sc-tri-oil-fx").forEach(el => el.remove());
  }

  function recordTriNote(engine, chapterId, noteId) {
    const ch = getChapterLedger(engine.ledger, chapterId);
    if (!ch.notes.includes(noteId)) {
      ch.notes.push(noteId);
      saveLedger(engine.ledger);
    }
  }

  function recordTriChoice(engine, chapterId, choiceId) {
    const ch = getChapterLedger(engine.ledger, chapterId);
    if (!ch.choices.includes(choiceId)) {
      ch.choices.push(choiceId);
      saveLedger(engine.ledger);
    }
  }

  function saveTriCheckpoint(engine, key, roundNum, label, choiceKey) {
    if (!engine.checkpoints) engine.checkpoints = {};
    engine.checkpoints[key] = {
      key,
      choiceKey: choiceKey || null,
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
    if (spec.maxHp) slotPlayer.maxHp = spec.maxHp;
    if (spec.maxPlantHp) slotPlayer.maxPlantHp = spec.maxPlantHp;
    if (spec.size) slotPlayer.size = spec.size;
    if (spec.tall !== undefined) slotPlayer.tall = spec.tall;
    if (spec.burrowEvade !== undefined) slotPlayer.burrowEvade = spec.burrowEvade;
    slotPlayer.alive = true;
    slotPlayer.deathRound = null;
    slotPlayer.exitLabel = null;
    slotPlayer.talent = spec.talent || "";
    slotPlayer.attributes = spec.attributes ? [...spec.attributes] : [];
    slotPlayer.fedThisRound = false;
    slotPlayer.roundsSinceFed = 0;
  }

  function isTriBranchUnlocked(ledger, branch) {
    const reqId = branch === "synapsid" ? "permian_synapsid" : "permian_sauropsid";
    const ch = getChapterLedger(ledger, reqId);
    return Boolean(ch && ch.cleared);
  }

  function getWrongKeys(level, rs) {
    const wrong = [];
    for (const qk of ["q1", "q2", "q3", "q4"]) {
      const qSpec = level.choices && level.choices[qk];
      const picked = rs.triChoices && rs.triChoices[qk];
      if (qSpec && picked && picked !== qSpec.correctKey) {
        wrong.push(qk);
      }
    }
    return wrong;
  }

  function resolveTriMiracle(level, rs) {
    const wrong = getWrongKeys(level, rs);
    const list = level.miracles || [];
    const byId = (id) => list.find(m => m.id === id) || list[0];
    if (level.branch === "synapsid") {
      if (wrong.length >= 3) return byId("miracle_syn_chimera");
      if (wrong.length === 2) return byId("miracle_syn_brawler");
      if (wrong.includes("q1")) return byId("miracle_syn_titan");
      if (wrong.includes("q2")) return byId("miracle_syn_thermal");
      if (wrong.includes("q3")) return byId("miracle_syn_otter");
      if (wrong.includes("q4")) return byId("miracle_syn_mound");
      return byId("miracle_syn_chimera");
    }
    if (wrong.length >= 3) return byId("miracle_sau_chimera");
    if (wrong.length === 2) return byId("miracle_sau_tank");
    if (wrong.includes("q1")) return byId("miracle_sau_quad");
    if (wrong.includes("q2")) return byId("miracle_sau_fang");
    if (wrong.includes("q3")) return byId("miracle_sau_armor");
    if (wrong.includes("q4")) return byId("miracle_sau_skull");
    return byId("miracle_sau_chimera");
  }

  // --------------------------------------------------------------------------
  // 零侵入增强 1：大厅三叠纪双分支并排展示 + 前置二叠纪通关解锁检查
  // --------------------------------------------------------------------------
  if (!StoryCampaign._triLobbyPatched && typeof StoryCampaign._refreshLobbyChapters === "function") {
    const origRefresh = StoryCampaign._refreshLobbyChapters;
    StoryCampaign._triLobbyPatched = true;
    StoryCampaign._refreshLobbyChapters = function () {
      origRefresh.call(this);
      if (typeof document === "undefined") return;
      injectTriStyleOnce();
      const synBtn = document.getElementById("btn-start-triassic_synapsid-story");
      const sauBtn = document.getElementById("btn-start-triassic_sauropsid-story");
      if (!synBtn || !sauBtn) return;

      const synLi = synBtn.closest("li");
      const sauLi = sauBtn.closest("li");
      if (!synLi || !sauLi) return;

      const synUnlocked = isTriBranchUnlocked(this.ledger, "synapsid");
      const sauUnlocked = isTriBranchUnlocked(this.ledger, "sauropsid");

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
            <div class="sc-cinema-stage sc-tri-cinema-scroll">
              ${buildSceneHtml("tri_day")}
              <div class="sc-cinema-body">
                <div class="text-[11px] tracking-[0.14em] text-amber-300">三叠纪分支尚未解锁</div>
                <h2 class="text-lg sm:text-xl text-[#fff5dd] font-serif-title mt-1">需先通关第六关二叠纪${escapeHtml(branchName)}</h2>
                <p class="mt-2.5 text-xs sm:text-sm text-[#e6f0ed] leading-relaxed">完成第六关二叠纪${escapeHtml(branchName)}的正史火种留存后，三叠纪对应支线将自动解锁。</p>
              </div>
              <div class="sc-cinema-footer flex items-center justify-end">
                <button type="button" id="sc-tri-lock-ok" class="sc-lobby-btn-primary px-5 py-2 rounded-xl text-sm">知道了</button>
              </div>
            </div>
          `);
          const ok = document.getElementById("sc-tri-lock-ok");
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
  // 零侵入增强 2：演化作弊手册追加三叠纪双分支攻略与演化奇迹模拟数据
  // --------------------------------------------------------------------------
  if (!StoryCampaign._triCheatPatched && typeof StoryCampaign._getCheatGuideChapters === "function") {
    const origCheat = StoryCampaign._getCheatGuideChapters;
    StoryCampaign._triCheatPatched = true;
    StoryCampaign._getCheatGuideChapters = function () {
      const baseList = origCheat.call(this) || [];
      if (baseList.some(c => c.id === "triassic_synapsid")) return baseList;
      return [
        ...baseList,
        {
          id: "triassic_synapsid",
          era: "三叠纪 · 252–201 Ma",
          title: "第七关：三叠纪河谷 · 合弓纲线",
          choices: [
            { q: "第 1 次抉择（第 5 回合）· 体表与体温策略", a: "正史选【C. 致密毛发与内温】（B 为即死彩蛋）。" },
            { q: "第 2 次抉择（第 11 回合）· 感官与颌骨改造", a: "正史选【C. 三听小骨中耳】（A 为即死彩蛋）。" },
            { q: "第 3 次抉择（第 16 回合）· 运动与呼吸升级", a: "正史选【A. 肌肉膈膜与直立轻躯】（C 为即死彩蛋）。" },
            { q: "第 4 次抉择（第 20 回合）· 繁衍与幼体革新", a: "正史选【B. 泌乳育幼与亲代守巢】（C 为即死彩蛋）。" }
          ],
          strategy: "前期（R1–R6）：稳步捕食 3 次立足河谷，注意及时自我清洁避开硬蜱持续吸血。\n中期（R7–R19）：开启昼夜交替后，每逢破晓天明可选择地穴蛰伏直接避开今日波斯特鳄的白昼巡猎，黑夜捕食三叠纪古蟋蟀累计 3 次并适时繁殖。\n后期（R20–R30）：在黑夜窗口中完成 3 次夜间育幼（次日破晓选择地穴蛰伏即可护住幼体），熬过中大西洋岩浆省寒潮至第 30 回合即可与腔骨龙达成错峰共存并解锁第八关哺乳线。",
          simRate: "正史路线（C内温 + C三听小骨 + A膈膜 + B泌乳）配合破晓入穴蛰伏与夜间育幼护航，1,000 局模拟胜率约 92.4%（全程不用羊膜卵约 79.3%）；白昼不蛰伏将遭 100% 巡猎锁定，任意即死彩蛋选项胜率为 0%。",
          miracleSimRate: "单错路线：Q1=A【巨躯寒兽】约 23.6%、Q2=B【热瞳夜猎兽】约 30.7%、Q3=B【冰溪蹼兽】约 30.8%、Q4=A【暖巢掘兽】约 37.3%；多错路线：双错【热目巨步兽】约 22.6%–25.4%、三错及全错【逆流混元兽】约 27.1%–33.1%（均触发演化奇迹并收录日志，不解锁侏罗纪）。"
        },
        {
          id: "triassic_sauropsid",
          era: "三叠纪 · 252–201 Ma",
          title: "第七关：三叠纪河谷 · 蜥形纲线",
          choices: [
            { q: "第 1 次抉择（第 7 回合）· 步态与骨盆重塑", a: "正史选【B. 穿孔髋臼与双足直立】（C 为即死彩蛋）。" },
            { q: "第 2 次抉择（第 10 回合）· 齿列与摄食策略", a: "正史选【C. 杂食齿列与弹性食谱】（A 为即死彩蛋）。" },
            { q: "第 3 次抉择（第 15 回合）· 骨骼与耐力进阶", a: "正史选【A. 中空含气骨骼】（B 为即死彩蛋）。" },
            { q: "第 4 次抉择（血线反超后）· 体表与机动定型", a: "正史选【C. 原始丝状羽与高速奔袭】（B 为即死彩蛋）。" }
          ],
          strategy: "前期（R1–R8）：稳步捕食 4 次站稳脚跟，避免过早与犬颌兽或刚登场的波斯特鳄硬拼。\n中期（R9–R20）：卡尼期暴雨期间活用始盗龙的啃食植物功能，在第 13 回合雨歇时保持血量 ≥ 4 点；进入干凉季风后波斯特鳄每隔 2 回合会主动竞争压制你的血线，单靠被动回血较难反超，需趁血量充裕时主动竞争压血以达成连续 3 回合反超。\n后期（R20–R28）：演化为腔骨龙抵御寒潮并借进食高代谢续航，以标准六面骰主动向波斯特鳄发起种间竞争，逼迫其耗尽全局唯一一次羊膜卵并将其压至 3 血及以下，即可逼退波斯特鳄通关并解锁第八关恐龙线。",
          simRate: "正史路线（B双足 + C杂食 + A含气骨 + C丝状羽）结合中期主动竞争压血反超与终局逼退，1,000 局模拟胜率约 80.5%（不用羊膜卵约 76.0%；若中期消极无脑回血不竞争则降至约 61.8%）；任意即死彩蛋选项胜率为 0%。",
          miracleSimRate: "单错路线：Q1=A【重步直立龙】约 37.0%、Q2=B【锯齿暴盗龙】约 39.5%、Q3=C【重甲奔袭龙】约 41.0%、Q4=A【铁颅霜龙】约 39.4%；多错路线：双错【铁甲重颌龙】约 27.4%–41.0%、三错及全错【逆潮异骨龙】约 29.6%–31.8%（均触发演化奇迹并收录日志，不解锁侏罗纪）。"
        }
      ];
    };
  }

  // --------------------------------------------------------------------------
  // 零侵入增强 3：演化日志补齐三叠纪“失去的进化特征”与“🥚 彩蛋解锁方法”
  // --------------------------------------------------------------------------
  function openTriEggGuideWarning(chapterTitle, guideItems, unlockedTitles) {
    const existing = document.getElementById("sc-egg-warn-backdrop");
    if (existing) existing.remove();
    const wrap = document.createElement("div");
    wrap.id = "sc-egg-warn-backdrop";
    wrap.className = "sc-mini-notice-backdrop";
    wrap.innerHTML = `
      <div class="sc-mini-notice-card" role="dialog" aria-modal="true" aria-labelledby="sc-egg-warn-title">
        <div class="text-[11px] tracking-[0.12em] text-amber-300">彩蛋解锁指南</div>
        <h3 id="sc-egg-warn-title" class="text-base text-[#fbf4e4] font-serif-title mt-1">查看「${escapeHtml(chapterTitle)}」彩蛋解锁方法前请稍候</h3>
        <p class="mt-2.5 text-xs sm:text-sm text-[#dfe9e6] leading-relaxed">这里收录了本关全部观察笔记与隐藏彩蛋的触发条件。亲自试错、意外撞出意料之外的死法也是探索演化史的乐趣之一，请确认是否继续查看。</p>
        <div class="mt-4 flex items-center justify-end gap-2">
          <button type="button" id="sc-egg-warn-cancel" class="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 text-xs sm:text-sm transition">暂不查看</button>
          <button type="button" id="sc-egg-warn-ok" disabled class="sc-lobby-btn-primary px-4 py-1.5 rounded-xl text-xs sm:text-sm opacity-45 cursor-not-allowed">下一步（3s）</button>
        </div>
      </div>
    `;
    document.body.appendChild(wrap);
    let left = 3;
    const okBtn = document.getElementById("sc-egg-warn-ok");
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
    document.getElementById("sc-egg-warn-cancel").onclick = () => { safeSound("click"); cleanup(); };
    wrap.onclick = (e) => { if (e.target === wrap) { safeSound("click"); cleanup(); } };
    okBtn.onclick = () => {
      if (okBtn.disabled) return;
      safeSound("click");
      cleanup();
      openTriEggGuideListModal(chapterTitle, guideItems, unlockedTitles);
    };
  }

  function openTriEggGuideListModal(chapterTitle, guideItems, unlockedTitles) {
    const existing = document.getElementById("sc-egg-list-backdrop");
    if (existing) existing.remove();
    const wrap = document.createElement("div");
    wrap.id = "sc-egg-list-backdrop";
    wrap.className = "sc-mini-notice-backdrop";
    wrap.innerHTML = `
      <div class="sc-mini-notice-card sc-egg-guide-modal" role="dialog" aria-modal="true" aria-labelledby="sc-egg-list-title">
        <div class="flex items-start justify-between gap-3">
          <div>
            <div class="text-[11px] tracking-[0.12em] text-amber-300">彩蛋解锁指南</div>
            <h3 id="sc-egg-list-title" class="text-base sm:text-lg text-[#fbf4e4] font-serif-title mt-0.5">${escapeHtml(chapterTitle)} 全部彩蛋解锁方法（共 ${guideItems.length} 项）</h3>
          </div>
          <button type="button" id="sc-egg-list-close-x" class="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 text-xs transition" aria-label="关闭">✕</button>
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
          <button type="button" id="sc-egg-list-close" class="sc-lobby-btn-primary px-5 py-1.5 rounded-xl text-xs sm:text-sm">关闭</button>
        </div>
      </div>
    `;
    document.body.appendChild(wrap);
    const close = () => { safeSound("click"); wrap.remove(); };
    document.getElementById("sc-egg-list-close").onclick = close;
    document.getElementById("sc-egg-list-close-x").onclick = close;
    wrap.onclick = (e) => { if (e.target === wrap) close(); };
  }

  if (!StoryCampaign._triLedgerPatched && typeof StoryCampaign._renderLedger === "function") {
    const origRenderLedger = StoryCampaign._renderLedger;
    StoryCampaign._triLedgerPatched = true;
    StoryCampaign._renderLedger = function (chapterId, status, toolsOpen) {
      origRenderLedger.call(this, chapterId, status, toolsOpen);
      if (typeof document === "undefined") return;
      if (chapterId !== "triassic_synapsid" && chapterId !== "triassic_sauropsid") return;
      injectTriStyleOnce();
      const recordEl = document.getElementById("sc-collection-record");
      if (!recordEl) return;
      const ch = Shared.getChapter(chapterId);
      const archive = ch && typeof ch.readArchive === "function" ? ch.readArchive(this.ledger) : {};
      const cleared = Boolean(archive.cleared);
      const attempts = Number(archive.attempts || 0);

      const lostDiv = recordEl.querySelector(".sc-collection-lost-traits");
      if (lostDiv && cleared) {
        const lostList = TRI_LOST_TRAITS[chapterId] || [];
        const pillsHtml = lostList.length
          ? lostList.map(name => `<span class="sc-card-trait-pill sc-lost-trait-pill">${escapeHtml(name)}</span>`).join(" ")
          : `<span class="text-xs text-slate-400">本关无失去的进化特征</span>`;
        lostDiv.innerHTML = `<h4>失去的进化特征</h4>${pillsHtml}`;
      } else if (lostDiv && !cleared && attempts > 0) {
        lostDiv.innerHTML = `<h4>失去的进化特征</h4><span class="sc-card-trait-pill sc-trait-locked" aria-label="未解锁">🔒</span>`;
      }

      const notesHeading = recordEl.querySelector(".sc-ledger-notes-heading");
      const guideItems = TRI_EGG_GUIDES[chapterId] || [];
      if (notesHeading && guideItems.length && !notesHeading.querySelector(".sc-egg-guide-btn")) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "sc-egg-guide-btn";
        btn.textContent = "🥚 彩蛋解锁方法";
        btn.title = "查看本关全部彩蛋与观察笔记的解锁方式";
        const chapterTitle = (ch && ch.level && ch.level.chapterName) ? ch.level.chapterName : "本关";
        const unlockedTitles = new Set((archive.notes || []).filter(n => n.unlocked).map(n => n.title));
        btn.onclick = () => {
          safeSound("click");
          openTriEggGuideWarning(chapterTitle, guideItems, unlockedTitles);
        };
        notesHeading.appendChild(btn);
      }
    };
  }

  // --------------------------------------------------------------------------
  // 核心状态机方法挂载到 StoryCampaign
  // --------------------------------------------------------------------------
  Object.assign(StoryCampaign, {
    _triGetChapterId() {
      return (this.activeChapter && this.activeChapter.id) || this.chapterId || "triassic_synapsid";
    },

    _triApplyHp(p, delta) {
      if (!p || !p.alive) return;
      if (isPlant(p)) {
        const cap = p.maxPlantHp || 9;
        p.hp = clampVal(p.hp + delta, 0, cap);
        return;
      }
      p.hp = clampVal(p.hp + delta, 0, 6);
      if (p.hp <= 0 && p.isSelf) {
        p.hp = 0;
        p.alive = false;
        p.deathRound = this.game ? this.game.roundNum : 0;
      }
    },

    _triRemoveTarget(target, exitLabel = "已淘汰") {
      if (!target || !target.alive) return;
      target.hp = 0;
      target.alive = false;
      target.deathRound = this.game.roundNum;
      target.exitLabel = exitLabel;
      const para = this.game.players[0];
      if (para && para.alive && para.finalHostId === target.pid) {
        const cand = this.game.players.find(p => isHerbivore(p) && p.alive && p.pid !== target.pid)
          || this.game.players.find(p => isCarnivore(p) && p.alive && p.pid !== target.pid && !p.isSelf);
        para.finalHostId = cand ? cand.pid : null;
      }
    },

    _triHydrateCustomFields(level) {
      const rosterMap = new Map((level.roster || []).map(r => [r.pid, r]));
      const rs = this.runState || {};
      for (const p of this.game.players) {
        const base = rosterMap.get(p.pid);
        if (!p.roleId && base && base.roleId) p.roleId = base.roleId;
        if (base && base.maxPlantHp && !p.maxPlantHp) p.maxPlantHp = base.maxPlantHp;
        if (base && base.size && !p.size) p.size = base.size;
        if (base && base.tall !== undefined && p.tall === undefined) p.tall = base.tall;
        if (base && base.burrowEvade !== undefined && p.burrowEvade === undefined) p.burrowEvade = base.burrowEvade;
        if (p.pid === 0 && p.finalHostId === undefined && base && base.finalHostId !== undefined) {
          p.finalHostId = base.finalHostId;
        }
      }
      if (rs.triPlayerTraitsSync && Array.isArray(rs.triPlayerTraitsSync)) {
        const me = this.game.players[level.playerPid];
        if (me) me.traits = JSON.parse(JSON.stringify(rs.triPlayerTraitsSync));
      }
    },

    async _triPlayFx(styleClass, imgUrl, kicker, title, sub, durationMs = 2300) {
      if (typeof document === "undefined" || !document.body || !document.createElement) return;
      injectTriStyleOnce();
      clearTriFxOverlays();
      safeSound(styleClass.includes("winter") || styleClass.includes("rain") ? "event" : "heal");
      if ((styleClass.includes("winter") || styleClass.includes("rain")) && typeof this._shakeBoard === "function") {
        this._shakeBoard();
      }
      const fx = document.createElement("div");
      fx.className = `sc-oil-fx-layer sc-tri-oil-fx ${styleClass}`;
      fx.setAttribute("aria-hidden", "true");
      fx.innerHTML = `
        <div class="sc-oil-fx-backdrop"></div>
        <div class="sc-oil-fx-frame">
          <img class="sc-oil-fx-img sc-oil-fx-zoom-impact" src="${imgUrl}" alt="" decoding="async">
          <div class="sc-oil-fx-glint"></div>
          <div class="sc-oil-fx-vignette"></div>
        </div>
        <div class="sc-oil-fx-plaque">
          <div class="sc-oil-fx-kicker">${escapeHtml(kicker || "")}</div>
          <div class="sc-oil-fx-title">${escapeHtml(title || "")}</div>
          <div class="sc-oil-fx-sub">${escapeHtml(sub || "")}</div>
        </div>
      `;
      (document.getElementById("landscape-shell") || document.body).appendChild(fx);
      await this._sleep(durationMs);
      fx.remove();
    },

    async _triHurtFlashAndPause(pid, dmg, logText, delayMs = 950) {
      if (typeof document !== "undefined") {
        injectTriStyleOnce();
        const flash = document.createElement("div");
        flash.className = "sc-tri-hurt-flash";
        document.body.appendChild(flash);
        setTimeout(() => flash.remove(), 900);
        const stage = document.getElementById("game-board") || document.body;
        if (stage && stage.animate) {
          stage.animate([
            { transform: "translateX(0px)" },
            { transform: "translateX(-6px)" },
            { transform: "translateX(6px)" },
            { transform: "translateX(-4px)" },
            { transform: "translateX(0px)" }
          ], { duration: 360, easing: "ease-out" });
        }
      }
      if (typeof this._emitAction === "function" && dmg > 0) {
        this._emitAction(pid, pid, "damage", "warn", `-${fmtHp(dmg)}`, "env");
      }
      if (logText) this._addLog(logText, "warn");
      this._pushState(false);
      await this._sleep(delayMs);
    },

    async _triShowStoryModal(cfg) {
      await this._sleep(cfg.preDelayMs || 620);
      if (!this.active) return;
      this._ensureDomScaffold();
      const sciHtml = cfg.scienceBody
        ? buildScienceBoxHtml(cfg.scienceTitle || "古生物科普", cfg.scienceBody, false)
        : "";
      const bodyParas = String(cfg.body || "").split("\n\n").filter(Boolean).map(p => `<p class="mt-2.5 text-xs sm:text-sm text-[#e6f0ed] leading-relaxed">${escapeHtml(p)}</p>`).join("");
      return new Promise((resolve) => {
        this._showCinemaHtml(`
          <div class="sc-cinema-stage sc-tri-cinema-scroll">
            ${buildSceneHtml(cfg.scene || "tri_day")}
            <div class="sc-cinema-body">
              <div class="text-[11px] tracking-[0.14em] text-amber-300">${escapeHtml(cfg.kicker || "")}</div>
              <h2 class="text-lg sm:text-xl text-[#fff5dd] font-serif-title mt-1">${escapeHtml(cfg.title || "")}</h2>
              ${bodyParas}
              ${sciHtml}
            </div>
            <div class="sc-cinema-footer flex items-center justify-end gap-2">
              ${cfg.showLedgerBtn ? `<button type="button" id="sc-tri-sci-ledger" class="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sky-100 text-xs sm:text-sm transition">📜 查看演化日志</button>` : ""}
              <button type="button" id="sc-tri-sci-ok" class="sc-lobby-btn-primary px-5 py-2 rounded-xl text-sm">${escapeHtml(cfg.btnText || "继续")}</button>
            </div>
          </div>
        `);
        const ledgerBtn = document.getElementById("sc-tri-sci-ledger");
        if (ledgerBtn) {
          ledgerBtn.onclick = () => {
            safeSound("click");
            this._hideCinema();
            resolve("ledger");
          };
        }
        const okBtn = document.getElementById("sc-tri-sci-ok");
        if (okBtn) {
          okBtn.onclick = () => {
            safeSound("click");
            this._hideCinema();
            resolve("ok");
          };
        }
      });
    },

    // 三选一演化抉择（统一双栏金色组件；即死彩蛋立刻淘汰，非彩蛋错选保留真实增益与代价继续对局）
    async _triRunChoice(level, choiceSpec) {
      const chId = this._triGetChapterId();
      const rs = this.runState;
      const me = this.game.players[level.playerPid];
      saveTriCheckpoint(this, choiceSpec.cpKey, this.game.roundNum, choiceSpec.cpLabel, choiceSpec.key);
      await this._sleep(640);
      if (!this.active) return null;

      const picked = await new Promise((resolve) => {
        this._ensureDomScaffold();
        const cardsHtml = choiceSpec.options.map(opt => buildChoiceOptionHtml(opt, "data-tri-opt")).join("");
        safeSound("event");
        this._showCinemaHtml(`
          <div class="sc-cinema-stage sc-tri-cinema-scroll">
            ${buildSceneHtml(rs.triIsNight ? "tri_night" : "tri_day")}
            <div class="sc-cinema-body">
              <div class="text-[11px] tracking-[0.14em] text-amber-300">${escapeHtml(choiceSpec.kicker)}</div>
              <h2 class="text-lg sm:text-xl text-[#fff5dd] font-serif-title mt-1">${escapeHtml(choiceSpec.title)}</h2>
              <p class="mt-2 text-xs sm:text-sm text-[#e6f0ed] leading-relaxed whitespace-pre-line">${escapeHtml(choiceSpec.prompt)}</p>
              <div class="mt-3 grid grid-cols-1 gap-2">${cardsHtml}</div>
            </div>
          </div>
        `);
        document.querySelectorAll("[data-tri-opt]").forEach(btn => {
          btn.onclick = () => {
            safeSound("click");
            const opt = choiceSpec.options.find(o => o.key === btn.dataset.triOpt);
            this._hideCinema();
            resolve(opt);
          };
        });
      });

      if (!picked || !this.active) return null;

      // 即死彩蛋选项：立刻终止当前回合循环，淘汰并收录彩蛋与错误选项图鉴
      if (picked.role === "egg") {
        this._triRunGen = (this._triRunGen || 0) + 1;
        recordTriChoice(this, chId, `${choiceSpec.key}_${picked.key}`);
        if (picked.noteId) recordTriNote(this, chId, picked.noteId);
        rs.triEggDeathCp = choiceSpec.cpKey;
        me.hp = 0;
        me.alive = false;
        me.deathRound = this.game.roundNum;
        this._pushState(false);
        const reasonObj = {
          kicker: level.branch === "synapsid" ? "三叠纪合弓纲线 演化彩蛋" : "三叠纪蜥形纲线 演化彩蛋",
          title: picked.deathTitle || picked.label,
          body: picked.deathBody || "",
          scienceTitle: picked.scienceTitle || "",
          scienceBody: picked.scienceBody || "",
          reason: picked.noteId || `${choiceSpec.key}_${picked.key}`
        };
        const retryMode = { triEggDeathCp: choiceSpec.cpKey };
        if (typeof this._showFailureScreen === "function") {
          await this._sleep(520);
          this._showFailureScreen(reasonObj, retryMode);
        } else if (typeof this._triggerFailure === "function") {
          this._triggerFailure({ ...reasonObj, retryMode });
        }
        return null;
      }

      rs.triChoices[choiceSpec.key] = picked.key;
      rs.triPickedTraits.push(picked.traitId);

      // 应用特征到玩家卡面（含完整数值说明）
      const newTrait = { id: picked.traitId, name: picked.label, desc: picked.desc || picked.bio };
      if (!me.traits) me.traits = [];
      if (picked.traitId === "syn_q1_C" || picked.traitId === "sau_q4_C") {
        me.traits = me.traits.filter(t => t.id !== "keratin_scales");
      }
      if (picked.traitId === "syn_q1_A") {
        me.traits = me.traits.filter(t => t.id !== "burrow_whiskers");
      }
      me.traits.push(newTrait);
      rs.triPlayerTraitsSync = JSON.parse(JSON.stringify(me.traits));

      // 记录首次错误抉择节点（仅用于回溯推荐，不在当前页面剧透）
      if (picked.key !== choiceSpec.correctKey) {
        if (!rs.triFirstWrongCp) {
          rs.triFirstWrongCp = choiceSpec.cpKey;
          rs.triFirstWrongKey = choiceSpec.key;
          rs.triFirstWrongOpt = picked.key;
        }
        recordTriChoice(this, chId, `${choiceSpec.key}_${picked.key}`);
      }

      // 形态进化演出（始盗龙 / 腔骨龙）
      if (picked.traitId === "sau_q2_C") {
        me.name = "始盗龙";
        me.species = "始盗龙";
        me.emoji = "🦖";
        await this._triPlayFx("sc-tri-oil-morph", global.TRIASSIC_SAUROPSID_PORTRAITS["始盗龙"], "演化跃迁", "你演化为始盗龙", "最早的杂食恐龙步入雨后林地", 2000);
      } else if (picked.traitId === "sau_q4_C") {
        me.name = "腔骨龙";
        me.species = "腔骨龙";
        me.emoji = "🦖";
        await this._triPlayFx("sc-tri-oil-morph", global.TRIASSIC_SAUROPSID_PORTRAITS["腔骨龙"], "终局跃迁", "你演化为腔骨龙", "身披原始丝状羽，双足迎战寒潮", 2000);
      }

      this._pushState(true);

      // 下一页介绍该特征的具体机制与折叠科普
      await this._triShowStoryModal({
        kicker: "特征机制说明",
        title: picked.mechTitle,
        body: picked.mechBody,
        scene: rs.triIsNight ? "tri_night" : "tri_day",
        scienceTitle: picked.scienceTitle,
        scienceBody: picked.scienceBody,
        btnText: "继续探索",
        preDelayMs: 360
      });

      return picked;
    },

    async _triWaitForHatchIfNeeded(level) {
      const me = this.game.players[level.playerPid];
      const rs = this.runState;
      if (!me || !me.alive || rs.triEggUsed || me.hp > 2 || me.hp <= 0) return;
      const res = await this._waitPrompt({
        pid: me.pid,
        kind: "modal",
        title: "濒死自救：是否孵化【羊膜卵】？",
        options: [
          {
            value: "hatch",
            label: "孵化羊膜卵（回复 3 点血量，限一次）",
            color: "emerald",
            tip: "立刻回复 3 点血量（不超过上限 6 点），本关仅可发动一次。"
          },
          {
            value: "skip",
            label: "暂不孵化",
            color: "default",
            tip: "保留羊膜卵留待更危急的时刻。"
          }
        ]
      });
      this.game.myPrompt = null;
      if (!this.active) return;
      const pick = res && typeof res === "object" ? (res.value || res.type) : res;
      if (pick === "hatch") {
        rs.triEggUsed = true;
        this._triApplyHp(me, 3);
        if (typeof this._emitAction === "function") this._emitAction(me.pid, me.pid, "heal", "cross", "孵化 +3", "hatch");
        this._addLog(`🥚 你在危急时刻孵化了【羊膜卵】，血量回复至 ${fmtHp(me.hp)} 点！`, "heal");
        this._pushState(false);
        await this._sleep(380);
      }
    },

    async _triTriggerFailure(level, noteId, customBody) {
      this._triRunGen = (this._triRunGen || 0) + 1;
      const chId = this._triGetChapterId();
      const rs = this.runState;
      const note = (level.archiveNotes || []).find(n => n.id === noteId) || level.archiveNotes[0];
      recordTriNote(this, chId, note.id);

      const isChoiceFail = Boolean(rs.triFirstWrongCp);
      const bodyText = customBody || note.text;
      const hintLine = (isChoiceFail && note.hint) ? `\n\n方向提示：${note.hint}` : "";

      const reasonObj = {
        kicker: level.branch === "synapsid" ? "三叠纪合弓纲线 演化终结" : "三叠纪蜥形纲线 演化终结",
        title: note.title,
        body: `${bodyText}${hintLine}`,
        scienceTitle: note.scienceTitle || "",
        scienceBody: note.scienceBody || "",
        reason: note.id
      };
      const retryMode = { triFirstWrongCp: isChoiceFail ? rs.triFirstWrongCp : null };
      if (typeof this._showFailureScreen === "function") {
        await this._sleep(560);
        this._showFailureScreen(reasonObj, retryMode);
      } else if (typeof this._triggerFailure === "function") {
        this._triggerFailure({ ...reasonObj, retryMode });
      }
    },

    async _triTriggerMiracle(level) {
      const chId = this._triGetChapterId();
      const rs = this.runState;
      const miracle = resolveTriMiracle(level, rs);
      if (!miracle) {
        await this._triTriggerVictory(level);
        return;
      }
      this._addLog(`✨ 触发三叠纪演化奇迹：你以「${miracle.speciesName}」逆势跨过晚三叠世！（不解锁侏罗纪）`, "heal");
      this._pushState(false);
      await this._sleep(480);
      if (!this.active) return;
      if (typeof this._showMiracleVictoryScreen === "function") {
        this._showMiracleVictoryScreen(miracle, {
          chapterId: chId,
          scene: "tri_dawn",
          replayLabel: "重温三叠纪（挑战正史）",
          onReplay: () => this.startChapter(chId, true)
        });
      }
    },

    async _triTriggerVictory(level) {
      const chId = this._triGetChapterId();
      const ch = getChapterLedger(this.ledger, chId);
      ch.cleared = true;
      saveLedger(this.ledger);
      safeSound("win");

      await this._triPlayFx(
        "sc-tri-oil-dawn",
        level.art.dawn,
        level.victoryCopy.kicker,
        level.victoryCopy.title,
        level.branch === "synapsid" ? "两支古老血脉在白昼与黑夜达成错峰共存" : "波斯特鳄退守水岸，恐龙正式接管盘古内陆",
        2400
      );

      const pages = level.victoryPages || [];
      let lastAction = "ok";
      for (let i = 0; i < pages.length; i++) {
        const pg = pages[i];
        lastAction = await this._triShowStoryModal({
          kicker: pg.kicker,
          title: pg.title,
          body: pg.body,
          scene: pg.scene || "tri_dawn",
          scienceTitle: pg.scienceTitle,
          scienceBody: pg.scienceBody,
          showLedgerBtn: Boolean(pg.showLedgerBtn),
          btnText: pg.btnText || (i === pages.length - 1 ? "返回大厅" : "继续"),
          preDelayMs: i === 0 ? 350 : 200
        });
        if (!this.active) return;
      }
      if (lastAction === "ledger") {
        if (typeof this.exit === "function") this.exit();
        if (typeof this.openLedger === "function") this.openLedger(chId);
      } else {
        if (typeof this.exit === "function") this.exit();
      }
    },

    // ------------------------------------------------------------------------
    // 主回合驱动循环（同时兼容 7a 合弓纲线 与 7b 蜥形纲线）
    // ------------------------------------------------------------------------
    async _triRunRound(level, gen) {
      if (gen === undefined) gen = this._triRunGen || 0;
      const isStale = () => !this.active || (this._triRunGen || 0) !== gen;
      if (isStale()) return;
      const isSyn = level.branch === "synapsid";
      const rs = this.runState;
      const me = this.game.players[level.playerPid];
      if (!me || !me.alive) return;

      ensureTriBgm();
      this._triHydrateCustomFields(level);
      const roundNum = this.game.roundNum;

      // 卡尼期洪积事件真实生态衰退
      const inCarnianStorm = (isSyn && roundNum >= 13 && roundNum <= 15) || (!isSyn && roundNum >= 9 && roundNum <= 12);
      if (inCarnianStorm) {
        const declinedNames = [];
        for (const pid of [3, 4]) {
          const h = this.game.players[pid];
          if (h && h.alive && (h.species === "水龙兽" || h.species === "喙头龙")) {
            const stormDrop = h.species === "水龙兽" ? 1.5 : 0.5;
            this._triApplyHp(h, -stormDrop);
            declinedNames.push(`${h.name}(${fmtHp(h.hp)})`);
            if (h.hp <= 0) this._triRemoveTarget(h, "已撤离");
          }
        }
        if (declinedNames.length) {
          this._addLog(`🌧️ 持续暴雨冲垮泥滩，旧食草动物明显衰退：${declinedNames.join("、")}。`, "warn");
          this._pushState(false);
        }
      }

      // 卡尼期洪积事件自然气候前兆日志
      if ((isSyn && roundNum === 11) || (!isSyn && roundNum === 7)) {
        this._addLog("☁️ 河谷远方的天际聚拢起厚重积雨云，干燥的空气渐渐变得闷热潮湿。", "info");
      }

      // ==================== 0. 开场简介与回合初结算 ====================
      if (roundNum === 1 && !rs.triIntroCalloutsDone) {
        rs.triIntroCalloutsDone = true;
        this._pushState(true);
        await this._sleep(420);
        if (typeof this._showCardCalloutQueue === "function") {
          const introQueue = this.game.players.map(p => buildTriCalloutItem(p));
          await this._showCardCalloutQueue(introQueue);
          if (isStale() || !me.alive) return;
        }
      }

      syncTriVisualState(this, level);

      // 结算上回合预约的繁殖
      if (rs.triPendingRepro && me.alive) {
        rs.triPendingRepro = false;
        this._triApplyHp(me, 2);
        if (typeof this._emitAction === "function") this._emitAction(me.pid, me.pid, "heal", "cross", "繁殖 +2", "reproduce");
        // 7a 选 Q4=A（腐殖土堆温暖巢）时，R20+ 暖巢繁殖既可能因受强敌惊扰受伤而打断，也可能因严寒霜冻降温而未能孵化
        if (isSyn && roundNum >= 21 && rs.triPickedTraits.includes("syn_q4_A") && rs.triMoundPending) {
          rs.triMoundPending = false;
          if (rs.triHurtDuringGuardDay) {
            rs.triHurtDuringGuardDay = false;
            this._addLog(`⚠️ 暖巢遭遇惊扰受伤，本窝幼卵未能平安孵出（体况回复至 ${fmtHp(me.hp)} 点）。`, "warn");
            if (!rs.triNurtureFailModalShown && level.storyEvents && level.storyEvents.nurtureFailModal) {
              rs.triNurtureFailModalShown = true;
              this._pushState(false);
              await this._triShowStoryModal(level.storyEvents.nurtureFailModal);
              if (isStale() || !me.alive) return;
            }
          } else {
            const moundSuccess = roundNum >= 22 ? (Math.random() < 0.22) : (Math.random() < 0.30);
            if (moundSuccess) {
              rs.triMoundGenCount = (rs.triMoundGenCount || 0) + 1;
              this._addLog(`🐣 暖巢余温护住了窝卵！你成功育成第 ${rs.triMoundGenCount}/3 代后代，血量回复至 ${fmtHp(me.hp)} 点。`, "heal");
            } else {
              this._addLog(`❄️ 繁殖回复至 ${fmtHp(me.hp)} 血，但霜冻压低了腐叶发酵温度，本窝幼卵未能顺利孵化。`, "warn");
              if (!rs.triMoundFrostModalShown && level.storyEvents && level.storyEvents.moundFrostModal) {
                rs.triMoundFrostModalShown = true;
                this._pushState(false);
                await this._triShowStoryModal(level.storyEvents.moundFrostModal);
                if (isStale() || !me.alive) return;
              }
            }
          }
        } else {
          this._addLog(`🐣 上回合的繁殖生效，你的血量回复至 ${fmtHp(me.hp)} 点。`, "heal");
        }
        this._pushState(false);
        await this._sleep(360);
        if (isStale() || !me.alive) return;
      }

      // 7a 夜间育幼护航结算
      if (isSyn && rs.triNurturePending && rs.triIsNight) {
        if (!rs.triHurtDuringGuardDay) {
          rs.triNurtureCount += 1;
          this._triApplyHp(me, 1);
          this._addLog(`🍼 幼体在白昼安然无恙！你成功育成第 ${rs.triNurtureCount} 代幼体，血量回复至 ${fmtHp(me.hp)} 点。`, "heal");
        } else {
          this._addLog("⚠️ 上个白昼遭遇惊扰，本次夜间育幼未能顺利完成。", "warn");
          if (!rs.triNurtureFailModalShown && level.storyEvents && level.storyEvents.nurtureFailModal) {
            rs.triNurtureFailModalShown = true;
            this._pushState(false);
            await this._triShowStoryModal(level.storyEvents.nurtureFailModal);
            if (isStale() || !me.alive) return;
          }
        }
        rs.triNurturePending = false;
        rs.triHurtDuringGuardDay = false;
        this._pushState(false);
        await this._sleep(380);
      }

      // ==================== 剧情预警、生态更替与前置威胁驱动抉择 ====================
      if (isSyn) {
        // R5：先遭受暮风骤冷威胁，再弹出第 1 次演化抉择
        if (roundNum === 5 && !rs.triChoices.q1) {
          if (me.hp > 1) {
            this._triApplyHp(me, -0.5);
            await this._triHurtFlashAndPause(me.pid, 0.5, `🌬️ 暮风骤起，盘古内陆的刺骨寒意穿透鳞片，你的血量下降 0.5 点至 ${fmtHp(me.hp)}。`, 720);
          }
          const _pickedChoice = await this._triRunChoice(level, level.choices.q1);
          if (!_pickedChoice || isStale() || !me.alive) return;
        }
        if (roundNum === 6 && !rs.triDayNightIntroDone) {
          rs.triDayNightIntroDone = true;
          await this._triPlayFx("sc-tri-oil-night", level.art.night, "盘古气候节律", "昼夜交替即将开启", "白昼酷热主龙活跃，黑夜骤冷万物寂静", 2100);
          await this._triShowStoryModal(level.storyEvents.dayNightIntro);
          if (isStale() || !me.alive) return;
        }
        if (roundNum === 10 && !rs.triPostoDebutDone) {
          rs.triPostoDebutDone = true;
          await this._triShowStoryModal(level.storyEvents.postosuchusDebut);
          if (isStale() || !me.alive) return;
          cloneSlotSpec(this.game.players[1], level.replacements.postosuchus);
          this._addLog("🐊 犬颌兽退场，伪鳄霸主波斯特鳄接管 1 号位！", "warn");
          this._pushState(false);
          await this._sleep(650);
          if (typeof this._showCardCalloutQueue === "function") { await this._showCardCalloutQueue([buildTriCalloutItem(this.game.players[1], "新入场霸主")]); if (isStale() || !me.alive) return; }
        }
        // R11：在 R10 波斯特鳄登场施压后触发第 2 次抉择
        if (roundNum === 11 && !rs.triChoices.q2) {
          const _pickedChoice = await this._triRunChoice(level, level.choices.q2);
          if (!_pickedChoice || isStale() || !me.alive) return;
        }
        // R12：卡尼期洪积事件前置预警
        if (roundNum === 12 && !rs.triCarnianWarnDone) {
          rs.triCarnianWarnDone = true;
          await this._triShowStoryModal(level.storyEvents.carnianWarn);
          if (isStale() || !me.alive) return;
        }
        if (roundNum === 13 && !rs.triCarnianDone) {
          rs.triCarnianDone = true;
          setTriBodyTone("sc-tri-body-rain", rs.triIsNight);
          await this._triPlayFx("sc-tri-oil-rain", level.art.carnian, "两亿三千四百万年前", "卡尼期洪积事件", "持续百万年的全球暴雨席卷盘古大陆", 2300);
          await this._triShowStoryModal(level.storyEvents.carnianPluvial);
          if (isStale() || !me.alive) return;
        }
        if (roundNum === 14 && !rs.triPlateoDebutDone) {
          rs.triPlateoDebutDone = true;
          this._triRemoveTarget(this.game.players[3], "已撤离");
          cloneSlotSpec(this.game.players[3], level.replacements.plateosaurus);
          this._addLog("🦕 水龙兽难以适应暴雨撤离，新兴植食恐龙早期板龙补位 3 号位。", "info");
          this._pushState(false);
          await this._sleep(620);
          if (typeof this._showCardCalloutQueue === "function") { await this._showCardCalloutQueue([buildTriCalloutItem(this.game.players[3], "新入场物种")]); if (isStale() || !me.alive) return; }
        }
        // R16：雨后泥泞呼吸吃紧后触发第 3 次抉择
        if (roundNum === 16 && !rs.triChoices.q3) {
          if (me.hp > 1.5) {
            this._triApplyHp(me, -0.5);
            await this._triHurtFlashAndPause(me.pid, 0.5, `💦 暴雨留下的深泥拖慢了脚步，你在跋涉中气喘吃紧，血量下降 0.5 点至 ${fmtHp(me.hp)}。`, 680);
          }
          const _pickedChoice = await this._triRunChoice(level, level.choices.q3);
          if (!_pickedChoice || isStale() || !me.alive) return;
        }
        // R20：早霜初现后触发第 4 次抉择
        if (roundNum === 20 && !rs.triChoices.q4) {
          if (me.hp > 1.5) {
            this._triApplyHp(me, -0.5);
            await this._triHurtFlashAndPause(me.pid, 0.5, `❄️ 远方飘来清冷的灰雾与早霜，河谷边几枚孤卵受冻开裂，你承受 0.5 点寒损（→ ${fmtHp(me.hp)}）。`, 680);
          }
          const _pickedChoice = await this._triRunChoice(level, level.choices.q4);
          if (!_pickedChoice || isStale() || !me.alive) return;
        }
        // R21：中大西洋岩浆省寒潮前置预警
        if (roundNum === 21 && !rs.triCampWarnDone) {
          rs.triCampWarnDone = true;
          await this._triShowStoryModal(level.storyEvents.campWarn);
          if (isStale() || !me.alive) return;
        }
        if (roundNum === 22 && !rs.triWinterDone) {
          rs.triWinterDone = true;
          setTriBodyTone("sc-tri-body-winter", rs.triIsNight);
          const allCorrect = getWrongKeys(level, rs).length === 0;
          if (allCorrect) {
            me.name = "摩尔根兽";
            me.species = "摩尔根兽";
            me.emoji = "🐭";
            await this._triPlayFx("sc-tri-oil-morph", global.TRIASSIC_SYNAPSID_PORTRAITS["摩尔根兽"], "形态定型", "你演化为摩尔根兽", "暗夜中的早期哺乳形类正式诞生", 2100);
            await this._triShowStoryModal(level.storyEvents.morphMorganucodon);
            if (isStale() || !me.alive) return;
          }
          await this._triPlayFx("sc-tri-oil-winter", level.art.winter, "两亿零一百万年前", "中大西洋岩浆省与晚三叠世寒潮", "火山气溶胶遮天蔽日，剧烈寒潮席卷盘古大陆", 2400);
          await this._triShowStoryModal(level.storyEvents.campWinter);
          if (isStale() || !me.alive) return;
          cloneSlotSpec(this.game.players[1], level.replacements.coelophysis);
          this._addLog("🦖 波斯特鳄在寒潮中退场，早期恐龙腔骨龙接管 1 号位白昼王座！", "warn");
          this._pushState(false);
          await this._sleep(650);
          if (typeof this._showCardCalloutQueue === "function") { await this._showCardCalloutQueue([buildTriCalloutItem(this.game.players[1], "白昼新王入场")]); if (isStale() || !me.alive) return; }
          await this._triShowStoryModal(level.storyEvents.coelophysisCameo);
          if (isStale() || !me.alive) return;
        }
      } else {
        // ---------- 7b 剧情节点 ----------
        if (roundNum === 6 && !rs.triPostoDebutDone) {
          rs.triPostoDebutDone = true;
          await this._triShowStoryModal(level.storyEvents.postosuchusDebut);
          if (isStale() || !me.alive) return;
          cloneSlotSpec(this.game.players[1], level.replacements.postosuchus);
          this._addLog("🐊 犬颌兽退场，伪鳄霸主波斯特鳄强势登场 1 号位！", "warn");
          this._pushState(false);
          await this._sleep(650);
          if (typeof this._showCardCalloutQueue === "function") { await this._showCardCalloutQueue([buildTriCalloutItem(this.game.players[1], "新入场霸主")]); if (isStale() || !me.alive) return; }
        }
        // R7：在 R6 承受波斯特鳄初次领地压迫后再触发第 1 次抉择
        if (roundNum === 7 && !rs.triChoices.q1) {
          const _pickedChoice = await this._triRunChoice(level, level.choices.q1);
          if (!_pickedChoice || isStale() || !me.alive) return;
        }
        // R8：卡尼期暴雨前置预警
        if (roundNum === 8 && !rs.triCarnianWarnDone) {
          rs.triCarnianWarnDone = true;
          await this._triShowStoryModal(level.storyEvents.carnianWarn);
          if (isStale() || !me.alive) return;
        }
        if (roundNum === 9 && !rs.triCarnianDone) {
          rs.triCarnianDone = true;
          setTriBodyTone("sc-tri-body-rain");
          this.game.currentEvent = "🌧️ 卡尼期洪积事件";
          this.game.currentEventDesc = "特大暴雨席卷河谷，旧食草动物迅速衰退，松柏苏铁繁盛";
          await this._triPlayFx("sc-tri-oil-rain", level.art.carnian, "两亿三千四百万年前", "卡尼期洪积事件", "持续百万年的暴雨重塑盘古生态", 2300);
          await this._triShowStoryModal(level.storyEvents.carnianPluvial);
          if (isStale() || !me.alive) return;
        }
        if (roundNum === 10 && !rs.triChoices.q2) {
          const _pickedChoice = await this._triRunChoice(level, level.choices.q2);
          if (!_pickedChoice || isStale() || !me.alive) return;
        }
        if (roundNum === 14 && !rs.triPlateoDebutDone) {
          rs.triPlateoDebutDone = true;
          setTriBodyTone("sc-tri-body-day");
          this.game.currentEvent = "🍂 晚三叠世干凉季风";
          this.game.currentEventDesc = "目标：第 21 回合前达成连续 3 回合血量严格高于波斯特鳄";
          cloneSlotSpec(this.game.players[3], level.replacements.plateosaurus);
          this._addLog("🦕 雨季退去，植食恐龙亲族板龙登场 3 号位！", "info");
          this._pushState(false);
          await this._sleep(650);
          if (typeof this._showCardCalloutQueue === "function") { await this._showCardCalloutQueue([buildTriCalloutItem(this.game.players[3], "新入场物种")]); if (isStale() || !me.alive) return; }
          await this._triShowStoryModal(level.storyEvents.lateTriassicSurpass);
          if (isStale() || !me.alive) return;
        }
        if (roundNum === 15 && !rs.triChoices.q3) {
          const _pickedChoice = await this._triRunChoice(level, level.choices.q3);
          if (!_pickedChoice || isStale() || !me.alive) return;
        }
        if (roundNum === 18 && !rs.triMorgCameoDone) {
          rs.triMorgCameoDone = true;
          const slot5 = this.game.players[5];
          if (slot5 && slot5.alive) {
            const keepHp = Math.max(3.5, slot5.hp);
            cloneSlotSpec(slot5, level.replacements.morganucodon);
            slot5.hp = keepHp;
            this._addLog("🐭 石缝间的三尖叉齿兽悄然演化为警觉的摩尔根兽。", "info");
            this._pushState(false);
            await this._sleep(620);
            if (typeof this._showCardCalloutQueue === "function") { await this._showCardCalloutQueue([buildTriCalloutItem(slot5, "演化更替")]); if (isStale() || !me.alive) return; }
          }
        }
        // R19：中大西洋岩浆省寒潮前置预警
        if (roundNum === 19 && !rs.triCampWarnDone) {
          rs.triCampWarnDone = true;
          await this._triShowStoryModal(level.storyEvents.campWarn);
          if (isStale() || !me.alive) return;
        }
      }

      // ==================== 晚三叠世真实生理权衡寒潮损耗（非必死，单错 20–40%，多错 >15%） ====================
      if (isSyn && roundNum >= 22) {
        const synTriggers = [];
        if (rs.triPickedTraits.includes("syn_q1_A")) synTriggers.push({ prob: 0.88, base: 2, text: "缺乏保暖绒毛在霜雪中持续失温" });
        if (rs.triPickedTraits.includes("syn_q2_B")) synTriggers.push({ prob: 0.80, base: 1, text: "火山灰雾遮蔽微光与温差，热瞳陷入盲区遭暗处惊扰" });
        if (rs.triPickedTraits.includes("syn_q3_B")) synTriggers.push({ prob: 0.84, base: 1, text: "冰冷酸化溪水带来持续寒湿损耗" });
        let winterDmg = 0;
        const reasons = [];
        synTriggers.forEach((tr, idx) => {
          const p = idx === 0 ? tr.prob : 0.10;
          const d = idx === 0 ? tr.base : 0.5;
          if (Math.random() < p) {
            winterDmg += d;
            reasons.push(tr.text);
          }
        });
        const capSyn = rs.triPickedTraits.includes("syn_q1_A") ? 2 : 1.5;
        winterDmg = Math.min(capSyn, winterDmg);
        if (winterDmg > 0) {
          this._triApplyHp(me, -winterDmg);
          await this._triHurtFlashAndPause(me.pid, winterDmg, `❄️ ${reasons.join("，")}，你的血量下降 ${fmtHp(winterDmg)} 点至 ${fmtHp(me.hp)}。`, 720);
          if (!me.alive || me.hp <= 0) {
            await this._triTriggerFailure(level, "syn_winter_cold");
            return;
          }
          await this._triWaitForHatchIfNeeded(level);
          if (isStale() || !me.alive) return;
        }
      }

      if (!isSyn && (rs.triFinalPhase || roundNum >= 22)) {
        const sauTriggers = [];
        if (rs.triPickedTraits.includes("sau_q4_A")) sauTriggers.push({ prob: 0.94, base: 2, text: "裸露鳞片在火山寒潮中流失体温" });
        if (rs.triPickedTraits.includes("sau_q1_A")) sauTriggers.push({ prob: 0.92, base: 2, text: "沉重四足在霜雪拉锯中体能透支" });
        if (rs.triPickedTraits.includes("sau_q3_C")) sauTriggers.push({ prob: 0.96, base: 2, text: "厚重皮内骨甲加重严寒呼吸负担" });
        if (rs.triPickedTraits.includes("sau_q2_B")) sauTriggers.push({ prob: 0.72, base: 1, text: "纯肉食在严寒波动期能量补给吃紧" });
        let coldDmg = 0;
        const reasons = [];
        sauTriggers.forEach((tr, idx) => {
          const p = idx === 0 ? tr.prob : 0.12;
          const d = idx === 0 ? tr.base : 0.5;
          if (Math.random() < p) {
            coldDmg += d;
            reasons.push(tr.text);
          }
        });
        if ((rs.triPickedTraits.includes("sau_q1_A") || rs.triPickedTraits.includes("sau_q3_C") || rs.triPickedTraits.includes("sau_q4_A")) && coldDmg >= 2 && Math.random() < 0.45) {
          coldDmg = 2.5;
        }
        coldDmg = Math.min(2.5, coldDmg);
        if (coldDmg > 0) {
          this._triApplyHp(me, -coldDmg);
          await this._triHurtFlashAndPause(me.pid, coldDmg, `❄️ ${reasons.join("，")}，你的血量下降 ${fmtHp(coldDmg)} 点至 ${fmtHp(me.hp)}。`, 720);
          if (!me.alive || me.hp <= 0) {
            await this._triTriggerFailure(level, "sau_winter_cold");
            return;
          }
          await this._triWaitForHatchIfNeeded(level);
          if (isStale() || !me.alive) return;
        }
      }

      // ==================== 1. 寄生虫行动（0号位） ====================
      const para = this.game.players[0];
      if (para && para.alive) {
        this.game.activePid = 0;
        this._pushState(false);
        await this._sleep(AI_PARASITE_MS || 220);
        if (isStale() || !me.alive) return;
        const host = this.game.players[para.finalHostId];
        if (host && host.alive) {
          if (host.pid === me.pid && rs.triCleanRound === roundNum) {
            this._addLog(`🧼 你的自我清洁生效，${para.name}本回合无法吸取你的血液。`, "info");
          } else {
            this._triApplyHp(host, -0.5);
            this._triApplyHp(para, 0.5);
            if (typeof this._emitAction === "function") this._emitAction(0, host.pid, "attack", "parasite", "寄生汲取 -0.5", null, null, "parasite_feed");
            this._addLog(`🕷️ ${para.name}吸取了${host.name}（-0.5 → ${fmtHp(host.hp)}）。`, "info");
            if (host.pid === me.pid && (!me.alive || me.hp <= 0)) {
              await this._triTriggerFailure(level, isSyn ? "syn_parasite_drain" : "sau_parasite_drain");
              return;
            }
            if (host.hp <= 0) this._triRemoveTarget(host, "已淘汰");
          }
        }
        this._pushState(false);
      }

      // ==================== 1.5 7a 破晓入穴抉择（先决定今日是否蛰伏，再由白昼霸主巡猎） ====================
      let burrowedToday = false;
      if (isSyn && roundNum >= 7 && !rs.triIsNight && !rs.triPickedTraits.includes("syn_q1_A")) {
        const curRival = this.game.players[1];
        const rivalLabel = (curRival && curRival.alive) ? curRival.name : "白昼掠食者";
        this.game.activePid = me.pid;
        const dawnRes = await this._waitPrompt({
          pid: me.pid,
          kind: "opening",
          title: `第 ${roundNum} 回合 破晓天明（${me.name}）`,
          options: [
            {
              value: "burrow",
              label: "地穴蛰伏（避开今日白昼巡猎）",
              color: "emerald",
              tip: `破晓前退入温暖地穴静静蛰伏，今日白昼避开${rivalLabel}的捕食与竞争，并安稳护住巢穴幼体。`
            },
            {
              value: "emerge",
              label: "走出洞穴（直面今日白昼）",
              color: "default",
              tip: `迎着日光走出洞穴，面临${rivalLabel}的白昼巡猎，随后可进行常规繁殖或主动操作。`
            }
          ]
        });
        this.game.myPrompt = null;
        if (isStale() || !me.alive) return;
        const dawnPick = dawnRes && typeof dawnRes === "object" ? (dawnRes.value || dawnRes.actionType || dawnRes.type) : dawnRes;
        if (dawnPick === "burrow") {
          burrowedToday = true;
          rs.triBurrowedRound = roundNum;
          rs.triBurrowedForNextNight = true;
          if (typeof this._emitAction === "function") this._emitAction(me.pid, me.pid, "heal", "shield", "破晓入穴", "clean");
          this._addLog("🕳️ 破晓天明，你悄悄退回温暖的地下洞穴蛰伏休整。", "info");
          this._pushState(false);
          await this._sleep(320);
          if (isStale() || !me.alive) return;
        }
      }

      // ==================== 2. AI 食肉动物行动（1号位） ====================
      const aiCarn = this.game.players[1];
      if (aiCarn && aiCarn.alive) {
        this.game.activePid = 1;
        this._pushState(false);
        await this._sleep(AI_CARNIVORE_MS || 260);
        if (isStale() || !me.alive) return;

        const aiAsleepAtNight = isSyn && rs.triIsNight;
        if (aiAsleepAtNight) {
          this._addLog(`🌙 夜色深沉，${aiCarn.name}在低温中进入静息迟滞状态。`, "info");
        } else {
          const burrowed = isSyn && rs.triBurrowedRound === roundNum;
          if (isSyn && roundNum >= 7 && !rs.triIsNight && burrowed) {
            this._addLog(`🕳️ 你正藏身地下洞穴，${aiCarn.name}的白昼巡猎从洞口擦肩而过。`, "info");
          }
          let shouldPress = false;
          let directPredatePlayer = false;
          if (isSyn && roundNum >= 7 && !rs.triIsNight && !burrowed) {
            const isGiantBuild = rs.triPickedTraits.includes("syn_q1_A");
            const pressRoll = Math.random();
            // 大型惯性恒温（无法钻洞）体格威慑使白昼被骚扰概率为 45% 且不被直接捕食；小型白昼不蛰伏出洞则 100% 遭巡猎锁定
            const pressChance = isGiantBuild ? 0.45 : 1.0;
            const hpGate = isGiantBuild ? 3.5 : 2;
            if (aiCarn.hp >= hpGate && (roundNum === 10 || pressRoll < pressChance)) {
              shouldPress = true;
              directPredatePlayer = (roundNum >= 10 && !isGiantBuild && Math.random() < 0.55);
            }
          } else if (!isSyn) {
            if (rs.triPostoReproCd > 0) rs.triPostoReproCd -= 1;
            // 7b：R6-R19 波斯特鳄血量偏低时按规则发动繁殖回血（公开透明，替代旧版暗箱锁血）
            if (roundNum >= 6 && !rs.triFinalPhase && aiCarn.hp <= 2.5 && rs.triPostoReproCd === 0) {
              rs.triPostoReproCd = 3;
              this._triApplyHp(aiCarn, 2);
              aiCarn.roundsSinceFed = 0;
              if (typeof this._emitAction === "function") this._emitAction(1, 1, "heal", "cross", "繁殖 +2", "reproduce");
              this._addLog(`🐊 ${aiCarn.name}退入领地深处休整繁殖，血量回复至 ${fmtHp(aiCarn.hp)} 点。`, "warn");
              this._pushState(false);
              await this._sleep(360);
              if (isStale() || !me.alive) return;
            } else {
              // R6 初次施压（驱动 R7 Q1）；R14/16/18/20 每 2 回合主动发起种间竞争压制玩家血线（不能无脑回血）
              if (roundNum === 6 && aiCarn.hp >= 3.5) shouldPress = true;
              else if (roundNum >= 8 && roundNum <= 13 && aiCarn.hp >= 5 && roundNum % 3 === 2) shouldPress = true;
              else if (roundNum >= 14 && roundNum <= 20 && !rs.triFinalPhase && aiCarn.hp >= 3.5 && roundNum % 2 === 0) shouldPress = true;
            }
          }

          if (shouldPress && directPredatePlayer) {
            const pRoll = Math.random();
            if (pRoll < 0.25) {
              if (typeof this._emitAction === "function") this._emitAction(me.pid, 1, "defense", "shield", "防御成功", "defend");
              this._addLog(`💨 ${aiCarn.name}在白昼对你发动捕食！你灵巧防御成功，未受伤害。`, "heal");
              this._pushState(false);
              await this._sleep(520);
            } else {
              let myDmg = pRoll < 0.75 ? 1 : 2;
              // 白昼开阔地面对大型主龙，三听小骨提前听见也难以靠逃跑减伤；仅热瞳大眼在白昼强光下偶能抢先半步避开要害
              if (rs.triPickedTraits.includes("syn_q2_B") && Math.random() < 0.35) myDmg = Math.max(0.5, myDmg - 0.5);
              if (rs.triPickedTraits.includes("syn_q3_A") && pRoll >= 0.75) myDmg += 0.5;
              this._triApplyHp(me, -myDmg);
              this._triApplyHp(aiCarn, 1);
              aiCarn.roundsSinceFed = 0;
              if (myDmg > 0 && (rs.triNurturePending || rs.triMoundPending)) rs.triHurtDuringGuardDay = true;
              if (typeof this._emitPredation === "function") this._emitPredation(1, me.pid, `捕食 -${fmtHp(myDmg)}`, "attack");
              const defDesc = pRoll >= 0.75 ? "防御失败受到重创" : "防御未能完全挡住";
              await this._triHurtFlashAndPause(me.pid, myDmg, `🦷 ${aiCarn.name}在白昼直接捕食了你（${defDesc}，你 -${fmtHp(myDmg)} → ${fmtHp(me.hp)}）！`, 720);
              if (!me.alive || me.hp <= 0) {
                await this._triTriggerFailure(level, "syn_day_predation");
                return;
              }
              await this._triWaitForHatchIfNeeded(level);
              if (isStale() || !me.alive) return;
            }
          } else if (shouldPress) {
            const aiRoll = Math.floor(Math.random() * 6) + 1;
            const myRoll = Math.floor(Math.random() * 6) + 1;
            let myDmg = aiRoll === myRoll ? 1 : (aiRoll > myRoll ? 1.5 : 0.5);
            let aiDmg = aiRoll === myRoll ? 1 : (aiRoll > myRoll ? 0.5 : 1.5);
            if (isSyn && rs.triPickedTraits.includes("syn_q1_A")) {
              myDmg = Math.max(0, myDmg - 0.5);
              if (myRoll >= aiRoll) aiDmg += 0.5;
            }
            if (isSyn && rs.triPickedTraits.includes("syn_q2_B") && Math.random() < 0.35) myDmg = Math.max(0, myDmg - 0.5);
            if (isSyn && rs.triPickedTraits.includes("syn_q3_A") && aiRoll > myRoll) myDmg += 0.5;
            if (!isSyn && (rs.triPickedTraits.includes("sau_q1_A") || rs.triPickedTraits.includes("sau_q1_B"))) {
              myDmg = Math.max(0, myDmg - 0.5);
            }
            if (!isSyn && rs.triPickedTraits.includes("sau_q3_A") && (aiRoll - myRoll) >= 3) myDmg += 0.5;
            if (!isSyn && rs.triPickedTraits.includes("sau_q3_C") && Math.random() < 0.5) myDmg = Math.max(0, myDmg - 0.5);

            if (typeof this._emitCompetition === "function") this._emitCompetition(1, me.pid, `种间竞争 ${aiRoll}:${myRoll}`, aiRoll, myRoll);
            this._triApplyHp(aiCarn, -aiDmg);
            this._triApplyHp(me, -myDmg);
            if (myDmg > 0 && isSyn && rs.triNurturePending) rs.triHurtDuringGuardDay = true;
            await this._triHurtFlashAndPause(me.pid, myDmg, `🎲 ${aiCarn.name}向你发起种间竞争（对手 ${aiRoll} vs 你 ${myRoll}）：你 -${fmtHp(myDmg)} 血，对手 -${fmtHp(aiDmg)} 血。`, 650);
            if (!me.alive) {
              await this._triTriggerFailure(level, isSyn ? "syn_day_clash" : (roundNum <= 5 ? "sau_obsessed_cynognathus" : "sau_compete_loss"));
              return;
            }
            await this._triWaitForHatchIfNeeded(level);
            if (isStale() || !me.alive) return;
          }

          // AI 捕食食草动物（7b 寒潮终局前正常捕食，终局寒潮下受低温迟滞回血减半）
          const herbs = this.game.players.filter(p => isHerbivore(p) && p.alive);
          const didPostoRepro = !isSyn && roundNum >= 6 && !rs.triFinalPhase && rs.triPostoReproCd === 3;
          if (aiCarn.alive && herbs.length && !didPostoRepro) {
            herbs.sort((a, b) => b.hp - a.hp);
            const target = herbs[0];
            const winterSlow = !isSyn && (rs.triFinalPhase || roundNum >= 21);
            const missChance = winterSlow ? 0.52 : (!isSyn && roundNum >= 14 ? 0.42 : 0.25);
            if (Math.random() < missChance) {
              aiCarn.roundsSinceFed += 1;
              this._addLog(`💨 ${aiCarn.name}捕食${target.name}未能得手。`, "info");
            } else {
              const dmg = Math.random() < 0.67 ? 1 : 2;
              this._triApplyHp(target, -dmg);
              const healAmt = winterSlow ? 0.5 : 1;
              this._triApplyHp(aiCarn, healAmt);
              aiCarn.roundsSinceFed = 0;
              if (typeof this._emitPredation === "function") this._emitPredation(1, target.pid, `捕食 -${dmg}`, "attack");
              this._addLog(`${aiCarn.emoji} ${aiCarn.name}捕食了${target.name}（-${dmg} → ${fmtHp(target.hp)}，${aiCarn.name} +${fmtHp(healAmt)} → ${fmtHp(aiCarn.hp)}）。`, "info");
              if (target.hp <= 0) this._triRemoveTarget(target, "已淘汰");
            }
          }
          if (aiCarn.alive && aiCarn.roundsSinceFed >= 2) {
            this._triApplyHp(aiCarn, -1);
            if (!isSyn && roundNum >= 6 && !rs.triPostoEggUsed && aiCarn.hp <= 2) {
              rs.triPostoEggUsed = true;
              const eggTargetHp = Math.min(6, Math.max(0, aiCarn.hp) + 3);
              const healed = Math.round((eggTargetHp - Math.max(0, aiCarn.hp)) * 10) / 10;
              aiCarn.hp = eggTargetHp;
              aiCarn.alive = true;
              aiCarn.roundsSinceFed = 0;
              if (typeof this._emitAction === "function") this._emitAction(aiCarn.pid, aiCarn.pid, "heal", "egg", `羊膜卵+${fmtHp(healed)}`, "reproduce");
              this._addLog(`🥚 波斯特鳄触发【羊膜卵】破壳护佑！血量回复至 ${fmtHp(aiCarn.hp)} 点！`, "warn");
            } else if (!isSyn && roundNum >= 6 && !rs.triFinalPhase && aiCarn.hp <= 1.5) {
              aiCarn.roundsSinceFed = 0;
              this._triApplyHp(aiCarn, 1);
              this._addLog(`🐊 波斯特鳄暂退红岩林缘休整保元，血量回复至 ${fmtHp(aiCarn.hp)} 点。`, "info");
            } else if (aiCarn.hp <= 0) {
              this._triRemoveTarget(aiCarn, "已撤离");
            }
          }
        }
        this._pushState(false);
        await this._sleep(260);
        if (isStale() || !me.alive) return;
      }

      // ==================== 3. 玩家回合（2号位） ====================
      this.game.activePid = me.pid;
      if (rs.triReproCd > 0) rs.triReproCd -= 1;
      if (rs.triNurtureCd > 0) rs.triNurtureCd -= 1;

      let fedThisTurn = false;
      let nurturedThisTurn = false;
      let skipMainActions = burrowedToday;

      const canRepro = !burrowedToday && rs.triReproCd === 0 && !rs.triPendingRepro;
      const canNurture = !burrowedToday && isSyn && rs.triPickedTraits.includes("syn_q4_B") && rs.triIsNight && rs.triNurtureCd === 0 && !rs.triNurturePending;

      if (canRepro || canNurture) {
        const openingOpts = [];
        if (canNurture) {
          openingOpts.push({
            value: "nurture",
            label: `夜间育幼（当前 ${rs.triNurtureCount}/3 代）`,
            color: "purple",
            tip: "在黑夜洞穴中哺育幼体；若紧接着的白昼未受其他动物伤害，则育成一代幼体并自身回复 1 点血量。"
          });
        }
        if (canRepro) {
          const isMound = isSyn && rs.triPickedTraits.includes("syn_q4_A");
          const cdTxt = isMound ? "冷却1回合·即时+0.5" : "冷却2回合";
          openingOpts.push({
            value: "reproduce",
            label: isMound && roundNum >= 20
              ? `暖巢繁殖（${rs.triMoundGenCount || 0}/3 代 · ${cdTxt}）`
              : `繁殖（下回合 +2 血 ${cdTxt}）`,
            color: "emerald",
            tip: isMound
              ? "依托腐殖土暖巢繁殖：当回合立刻回复 0.5 点血量，下回合再回复 2 点血量，并在后期尝试育成新一代后代。"
              : "放弃本回合其他主动操作，下回合开始时血量回复 2 点。"
          });
        }
        openingOpts.push({
          value: "skip",
          label: "进入主动操作",
          color: "default",
          tip: "跳过开局特殊动作，进入本回合主动操作。"
        });

        const startRes = await this._waitPrompt({
          pid: me.pid,
          kind: "opening",
          title: `第 ${roundNum} 回合 ${me.name}（${isSyn && roundNum >= 7 ? (rs.triIsNight ? "黑夜" : "白昼") : "开局抉择"}）`,
          options: openingOpts
        });
        this.game.myPrompt = null;
        if (isStale() || !me.alive) return;
        const startPick = startRes && typeof startRes === "object" ? (startRes.value || startRes.actionType || startRes.type) : startRes;
        if (startPick === "nurture" && canNurture) {
          nurturedThisTurn = true;
          rs.triNurturePending = true;
          rs.triHurtDuringGuardDay = false;
          rs.triNurtureCd = 2;
          skipMainActions = true;
          if (typeof this._emitAction === "function") this._emitAction(me.pid, me.pid, "heal", "cross", "夜间育幼", "reproduce");
          this._addLog("🍼 你在温暖的地穴中发动了夜间育幼！请在紧接着的白昼保持安稳护住幼体。", "heal");
          this._pushState(false);
          await this._sleep(360);
        } else if (startPick === "burrow" && canBurrow) {
          rs.triBurrowedRound = roundNum + 2;
          rs.triBurrowedForNextNight = true;
          skipMainActions = true;
          if (typeof this._emitAction === "function") this._emitAction(me.pid, me.pid, "heal", "shield", "地穴蛰伏", "clean");
          this._addLog("🕳️ 你留在温暖的地下洞穴休整，避开了下个白昼的正面冲突。", "info");
          this._pushState(false);
          await this._sleep(320);
        } else if (startPick === "reproduce" && canRepro) {
          rs.triPendingRepro = true;
          const isMound = isSyn && rs.triPickedTraits.includes("syn_q4_A");
          rs.triReproCd = isMound ? 1 : 2;
          if (isMound) {
            this._triApplyHp(me, 0.5);
            if (roundNum >= 20) {
              rs.triMoundPending = true;
              rs.triHurtDuringGuardDay = false;
            }
          }
          skipMainActions = true;
          if (typeof this._emitAction === "function") this._emitAction(me.pid, me.pid, "heal", "cross", isMound ? "暖巢繁殖" : "繁殖 (下回合+2)", "reproduce");
          this._addLog(isMound ? `🐣 你依托腐殖土暖巢发动繁殖（即时 +0.5 → ${fmtHp(me.hp)}），下回合开始将继续回复。` : "🐣 你选择了繁殖，下回合开始时将回复血量。", "heal");
          this._pushState(false);
          await this._sleep(320);
        }
      }

      if (!skipMainActions) {
        let actionsLeft = 3;
        let usedPred = false;
        let usedComp = false;
        let usedClean = false;

        const canPlantBrowse = !isSyn && rs.triPickedTraits.includes("sau_q2_C");
        const canAquaForage = isSyn && rs.triPickedTraits.includes("syn_q3_B");

        while (actionsLeft > 0 && this.active && me.alive) {
          const herbPids = this.game.players.filter(p => isHerbivore(p) && p.alive).map(p => p.pid);
          const plantPids = this.game.players.filter(p => isPlant(p) && p.alive && p.hp >= 1.5).map(p => p.pid);
          const rivalAlive = this.game.players[1] && this.game.players[1].alive;
          if (rs.triAmbushArmed && (!this.game.players[rs.triAmbushArmed.targetId] || !this.game.players[rs.triAmbushArmed.targetId].alive || rs.triAmbushArmed.activeRound < roundNum)) {
            rs.triAmbushArmed = null;
          }
          const ambushReady = Boolean(rs.triAmbushArmed && rs.triAmbushArmed.activeRound === roundNum);
          const armedName = ambushReady && this.game.players[rs.triAmbushArmed.targetId] ? this.game.players[rs.triAmbushArmed.targetId].name : "";
          const canAmbush = !usedPred && !ambushReady && herbPids.length > 0 && (roundNum - (rs.triLastAmbushRound || -9)) >= 2;

          const options = [
            {
              type: "animal_prey",
              label: ambushReady ? (armedName ? `捕食（伏击${armedName}就绪）` : "捕食（触发潜行伏击）") : "捕食",
              tip: "指定一名食草动物进行标准捕食结算（成功回血 +1）。",
              color: "emerald",
              needsTarget: true,
              validTargets: !usedPred ? herbPids : [],
              enabled: !usedPred && herbPids.length > 0
            },
            ...(canPlantBrowse ? [{
              type: "plant_browse",
              label: "啃食植物",
              tip: "啃食存活的陆生植物回复 0.5 点血量并重置饥饿计数。",
              color: "emerald",
              needsTarget: true,
              validTargets: !usedPred ? plantPids : [],
              enabled: !usedPred && plantPids.length > 0
            }] : []),
            ...(canAquaForage ? [{
              type: "aquatic_forage",
              label: "浅水觅食",
              tip: "凭借【扁尾蹼足与水陆两栖】在溪流觅食，回复 0.5 点血量并重置饥饿。",
              color: "emerald",
              needsTarget: false,
              enabled: !usedPred
            }] : []),
            {
              type: "stealth_ambush",
              label: "潜行伏击",
              tip: "放弃本回合捕食并锁定目标，下回合对其捕食造成 3 点不可防御伤害且自身回血 +2（冷却 1 回合）。",
              color: "purple",
              needsTarget: true,
              validTargets: canAmbush ? herbPids : [],
              enabled: canAmbush
            },
            {
              type: "compete",
              label: (!isSyn && rs.triFinalPhase) ? "种间竞争（逼退波斯特鳄）" : "种间竞争",
              tip: `向${this.game.players[1] ? this.game.players[1].name : "对手"}发起标准六面骰对决（平局各减一；大者减零点五，小者减一点五）。`,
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
          if (isStale() || !me.alive) return;

          const act = res && typeof res === "object" ? (res.actionType || res.type || res.value) : res;
          const targetId = res && typeof res === "object" ? Number(res.targetId) : -1;

          if (act === "end_turn" || !act) {
            break;
          }

          if (act === "self_clean") {
            usedClean = true;
            actionsLeft -= 1;
            rs.triCleanRound = roundNum + 1;
            if (typeof this._emitAction === "function") this._emitAction(me.pid, me.pid, "heal", "shield", "自我清洁", "clean");
            this._addLog("🧼 你执行了自我清洁，下回合免疫寄生虫吸取。", "info");
            this._pushState(false);
            await this._sleep(320);
            continue;
          }

          if (act === "stealth_ambush") {
            if (!canAmbush) continue;
            usedPred = true;
            actionsLeft -= 1;
            rs.triAmbushArmed = { targetId, activeRound: roundNum + 1 };
            rs.triLastAmbushRound = roundNum;
            const tgt = this.game.players[targetId];
            if (typeof this._emitAction === "function") this._emitAction(me.pid, targetId, "buff", "ambush", "潜行伏击蓄势", "stealth_ambush");
            this._addLog(`🐾 你悄悄伏低身形，锁定了${tgt ? tgt.name : "猎物"}，下回合可发动潜行伏击。`, "info");
            this._pushState(false);
            await this._sleep(360);
            continue;
          }

          if (act === "aquatic_forage") {
            usedPred = true;
            fedThisTurn = true;
            me.roundsSinceFed = 0;
            actionsLeft -= 1;
            this._triApplyHp(me, 0.5);
            if (isSyn && rs.triIsNight) rs.triNightFeeds += 1;
            if (typeof this._emitAction === "function") this._emitAction(me.pid, me.pid, "heal", "cross", "浅水觅食 +0.5", "predation");
            this._addLog(`🌊 你在浅溪中觅得水生猎物，血量回复至 ${fmtHp(me.hp)} 点。`, "heal");
            this._pushState(false);
            await this._sleep(360);
            continue;
          }

          if (act === "plant_browse") {
            const plant = this.game.players[targetId];
            if (!plant || !plant.alive) continue;
            usedPred = true;
            fedThisTurn = true;
            me.roundsSinceFed = 0;
            rs.triPlantFeeds += 1;
            actionsLeft -= 1;
            this._triApplyHp(plant, -0.5);
            this._triApplyHp(me, 0.5);
            if (!isSyn && rs.triPickedTraits.includes("sau_q4_C") && me.hp <= 4.5) { this._triApplyHp(me, 0.5); }
            if (!isSyn && rs.triPickedTraits.includes("sau_q3_A") && me.hp <= 4.5 && Math.random() < 0.5) {
              this._triApplyHp(me, 0.5);
              this._addLog("💨 【中空含气骨骼】助力高效代谢，额外回复 0.5 点血量。", "heal");
            }
            if (typeof this._emitPredation === "function") this._emitPredation(me.pid, plant.pid, "啃食 -0.5", "attack");
            this._addLog(`🌿 你啃食了${plant.name}（-0.5 → ${fmtHp(plant.hp)}，你的血量 → ${fmtHp(me.hp)}）。`, "heal");
            if (plant.hp <= 0) this._triRemoveTarget(plant, "已崩溃");
            this._pushState(false);
            await this._sleep(380);
            continue;
          }

          if (act === "animal_prey") {
            const target = this.game.players[targetId];
            if (!target || !target.alive) continue;
            usedPred = true;
            actionsLeft -= 1;

            const isAmbushHit = Boolean(rs.triAmbushArmed && rs.triAmbushArmed.activeRound === roundNum && rs.triAmbushArmed.targetId === targetId);
            if (isAmbushHit) {
              rs.triAmbushArmed = null;
              this._triApplyHp(target, -3);
              this._triApplyHp(me, 2);
              fedThisTurn = true;
              me.roundsSinceFed = 0;
              rs.triTotalFeeds += 1;
              if (isSyn && rs.triIsNight) rs.triNightFeeds += 1;
              rs.triConsecMiss = 0;
              if (typeof this._emitPredation === "function") this._emitPredation(me.pid, target.pid, "潜行伏击 -3", "attack");
              this._addLog(`⚡ 潜行伏击命中${target.name}（-3 → ${fmtHp(target.hp)}，你 +2 → ${fmtHp(me.hp)}）！`, "heal");
              if (target.hp <= 0) this._triRemoveTarget(target, "已淘汰");
            } else {
              const burrowEvaded = !isSyn && target.burrowEvade && Math.random() < 0.25;
              const pityLimit = (isSyn && rs.triIsNight && rs.triPickedTraits.includes("syn_q2_C") && target.size === "small")
                ? 1
                : ((!isSyn && rs.triPickedTraits.includes("sau_q1_B")) ? 1 : 2);
              const guaranteed = rs.triConsecMiss >= pityLimit;
              const roll = Math.random();
              if (!guaranteed && (burrowEvaded || roll < 0.25)) {
                rs.triConsecMiss += 1;
                const graze = false;
                if (graze) {
                  this._triApplyHp(target, -0.5);
                  fedThisTurn = true;
                  me.roundsSinceFed = 0;
                  if (typeof this._emitPredation === "function") this._emitPredation(me.pid, target.pid, "擦伤 -0.5", "attack");
                  this._addLog(`💨 ${target.name}挡住正面扑击，但仍被你的粗壮裂齿擦伤 0.5 血（免计本次饥饿）。`, "info");
                  if (target.hp <= 0) this._triRemoveTarget(target, "已淘汰");
                } else {
                  if (typeof this._emitAction === "function") {
                    this._emitAction(target.pid, me.pid, "defense", "shield", burrowEvaded ? "钻穴避伤" : "防御成功", "defend");
                  }
                  this._addLog(burrowEvaded
                    ? `💨 ${target.name}钻入石缝洞穴避开扑击，本次捕食未造成伤害。`
                    : `💨 ${target.name}防御成功，本次捕食未造成伤害。`, "warn");
                }
              } else {
                rs.triConsecMiss = 0;
                const baseDmg = roll < 0.75 ? 1 : 2;
                let extraDmg = 0;
                if (isSyn && rs.triIsNight && rs.triPickedTraits.includes("syn_q2_B")) extraDmg += 0.5;
                if (!isSyn && rs.triPickedTraits.includes("sau_q2_B")) extraDmg += 0.5;
                const totalDmg = baseDmg + extraDmg;
                this._triApplyHp(target, -totalDmg);
                let heal = 1;
                if (isSyn && rs.triIsNight && rs.triPickedTraits.includes("syn_q3_A") && rs.triBurrowedForNextNight) {
                  heal += 0.5;
                  rs.triBurrowedForNextNight = false;
                }
                if (!isSyn && rs.triPickedTraits.includes("sau_q2_B") && me.hp <= 3.5) {
                  heal += 0.5;
                }
                this._triApplyHp(me, heal);
                if (!isSyn && rs.triPickedTraits.includes("sau_q4_C") && me.hp <= 4.5) { this._triApplyHp(me, 0.5); }
                if (!isSyn && rs.triPickedTraits.includes("sau_q3_A") && me.hp <= 4.5 && Math.random() < 0.5) {
                  this._triApplyHp(me, 0.5);
                }
                fedThisTurn = true;
                me.roundsSinceFed = 0;
                rs.triTotalFeeds += 1;
                if (isSyn && rs.triIsNight) rs.triNightFeeds += 1;
                if (typeof this._emitPredation === "function") this._emitPredation(me.pid, target.pid, `捕食 -${fmtHp(totalDmg)}`, "attack");
                const defDesc = baseDmg >= 2 ? "对方防御失败受到重创" : "对方防御未能完全挡住";
                this._addLog(`🍖 捕食${target.name}成功（${defDesc}，-${fmtHp(totalDmg)} → ${fmtHp(target.hp)}），你回复至 ${fmtHp(me.hp)} 血。`, "heal");
                if (target.hp <= 0) this._triRemoveTarget(target, "已淘汰");
              }
            }
            this._pushState(false);
            await this._sleep(420);
            continue;
          }

          if (act === "compete") {
            const rival = this.game.players[1];
            if (!rival || !rival.alive) continue;
            usedComp = true;
            actionsLeft -= 1;
            const isEarlyCynoProvoke = !isSyn && roundNum <= 5 && rival.species === "犬颌兽";
            const isSynDayProvoke = isSyn && roundNum >= 7 && !rs.triIsNight && !rs.triPickedTraits.includes("syn_q1_A");
            // 严格使用公平标准六面骰，绝不暗改点数
            const myRoll = Math.floor(Math.random() * 6) + 1;
            const aiRoll = Math.floor(Math.random() * 6) + 1;
            let myDmg = myRoll === aiRoll ? 1 : (myRoll > aiRoll ? 0.5 : 1.5);
            let aiDmg = myRoll === aiRoll ? 1 : (myRoll > aiRoll ? 1.5 : 0.5);

            // 显性体型与生理特征修正
            if (isEarlyCynoProvoke) myDmg += 1;
            if (isSynDayProvoke) myDmg += 0.5;
            if (isSyn && rs.triPickedTraits.includes("syn_q1_A")) {
              myDmg = Math.max(0, myDmg - 0.5);
              if (myRoll >= aiRoll) aiDmg += 0.5;
            }
            if (isSyn && rs.triPickedTraits.includes("syn_q2_C") && myRoll > aiRoll) {
              aiDmg = Math.max(0.5, aiDmg - 0.5);
            }
            if (!isSyn && rs.triPickedTraits.includes("sau_q1_B") && !rs.triFinalPhase && myRoll < aiRoll) {
              myDmg += 0.5;
            }
            if (!isSyn && rs.triPickedTraits.includes("sau_q3_A") && (aiRoll - myRoll) >= 3) {
              myDmg += 0.5;
            }
            if (!isSyn && rs.triPickedTraits.includes("sau_q3_C") && Math.random() < 0.5) {
              myDmg = Math.max(0, myDmg - 0.5);
            }
            if (!isSyn && rs.triPickedTraits.includes("sau_q4_A") && myRoll >= 5) {
              aiDmg += 0.5;
            }

            if (!isSyn && rs.triFinalPhase) rs.triFinalCompeteCount += 1;
            if (typeof this._emitCompetition === "function") this._emitCompetition(me.pid, 1, `种间竞争 ${myRoll}:${aiRoll}`, myRoll, aiRoll);
            this._triApplyHp(me, -myDmg);
            this._triApplyHp(rival, -aiDmg);
            this._addLog(`🎲 你向${rival.name}发起种间竞争（你 ${myRoll} vs 对手 ${aiRoll}）：你 -${fmtHp(myDmg)} 血，对手 -${fmtHp(aiDmg)} 血。`, myDmg > 0 ? "warn" : "heal");

            if (!me.alive) {
              this._pushState(false);
              await this._sleep(420);
              await this._triTriggerFailure(level, isSyn ? "syn_day_clash" : (roundNum <= 5 ? "sau_obsessed_cynognathus" : "sau_compete_loss"));
              return;
            }
            await this._triWaitForHatchIfNeeded(level);
            if (isStale() || !me.alive) return;

            if (isEarlyCynoProvoke && me.alive && !rs.triCynoProvokeModalShown) {
              rs.triCynoProvokeModalShown = true;
              await this._triShowStoryModal({
                kicker: "生态观察 体型与咬合力差异",
                title: "犬颌兽的颌肌爆发与领地反扑",
                body: `早中三叠世的${rival.name}体格强健，宽厚的下颞颥孔内附着着发达的咀嚼肌群，正面对峙时容易对体型尚小的派克鳄造成额外创伤。`,
                scene: "tri_day",
                btnText: "明白了",
                preDelayMs: 480
              });
              if (isStale() || !me.alive) return;
            }
            if (isSynDayProvoke && me.alive && !rs.triDayProvokeModalShown) {
              rs.triDayProvokeModalShown = true;
              await this._triShowStoryModal({
                kicker: "生态观察 昼夜体能差异",
                title: "正午日照下的大型主龙压迫",
                body: `正午充足的日照使${rival.name}保持着充沛的肌肉爆发力，体型纤细的小型合弓纲在白昼正面挑衅时更容易承受额外战损。`,
                scene: "tri_day",
                btnText: "明白了",
                preDelayMs: 480
              });
              if (isStale() || !me.alive) return;
            }

            // 7b 全局唯一一次【羊膜卵】：第 6 回合起波斯特鳄首次被打至 ≤ 2 血即公开触发 +3 回血（绝不重复触发）
            if (!isSyn && roundNum >= 6 && !rs.triPostoEggUsed && rival.hp <= 2) {
              rs.triPostoEggUsed = true;
              const eggTargetHp = Math.min(6, Math.max(0, rival.hp) + 3);
              const healed = Math.round((eggTargetHp - Math.max(0, rival.hp)) * 10) / 10;
              rival.hp = eggTargetHp;
              rival.alive = true;
              if (typeof this._emitAction === "function") this._emitAction(rival.pid, rival.pid, "heal", "egg", `羊膜卵+${fmtHp(healed)}`, "reproduce");
              this._addLog(`🥚 波斯特鳄触发【羊膜卵】破壳护佑！血量回复至 ${fmtHp(rival.hp)} 点（本局唯一一次羊膜卵已耗尽）！`, "warn");
              this._pushState(false);
              await this._sleep(520);
            }
            // 7b 终局逼退判定：耗尽波斯特鳄唯一羊膜卵并将其压至 ≤ 3 血即可胜利（正史通关解锁下一关，错选触发演化奇迹）
            if (!isSyn && rs.triFinalPhase && rs.triPostoEggUsed && rival.hp <= 3) {
              this._triRemoveTarget(rival, "已撤离");
              this._addLog("🦖 波斯特鳄负伤无力再战，缓缓退守远方河岸湿地！", "heal");
              this._pushState(true);
              await this._sleep(650);
              if (getWrongKeys(level, rs).length === 0) {
                await this._triTriggerVictory(level);
              } else {
                await this._triTriggerMiracle(level);
              }
              return;
            }
            // 7b R6-R19 寒潮前：若已逼出波斯特鳄羊膜卵且将其打至 ≤ 1.5 血，它暂退林缘休整（不静默跳血，也不提前退场）
            if (!isSyn && roundNum >= 6 && !rs.triFinalPhase && rival.hp <= 1.5) {
              const targetHp = Math.min(3, Math.max(1, rival.hp) + 1);
              const rec = Math.round((targetHp - Math.max(0, rival.hp)) * 10) / 10;
              rival.hp = targetHp;
              rival.alive = true;
              if (typeof this._emitAction === "function") this._emitAction(rival.pid, rival.pid, "heal", "shield", `林缘休整+${fmtHp(rec)}`, "clean");
              this._addLog(`🐊 波斯特鳄负伤暂退红岩林缘休整保元，血量稳住至 ${fmtHp(rival.hp)} 点，等待晚三叠世再决高下。`, "info");
            } else if (rival.hp <= 0) {
              if (rival.species === "犬颌兽") rs.triKilledCynognathus = true;
              this._triRemoveTarget(rival, "已淘汰");
              this._addLog(`⚔️ ${rival.name}在竞争中落败退场！`, "heal");
            }
            this._pushState(false);
            await this._sleep(420);
          }
        }
      }

      if (isSyn && !fedThisTurn && !rs.triPendingRepro && nurturedThisTurn && !rs.triNurtureHungerExemptModalShown) {
        rs.triNurtureHungerExemptModalShown = true;
        this._addLog("🍼 夜间育幼期间进入低耗护巢状态，本回合不计入连续饥饿。", "info");
        await this._triShowStoryModal({
          kicker: "生理观察 亲代守巢节能",
          title: "守巢育幼时的代谢节律切换",
          body: "在夜间哺乳守巢期间，小型哺乳形类会将活动收缩至温暖的地穴巢室内，心率与非必要肌肉消耗同步下调，转而调动体内储备维持母体与幼崽的基础代谢，从而免去了当晚外出觅食的即时饥饿压力。",
          scene: "tri_night",
          btnText: "继续",
          preDelayMs: 480
        });
        if (isStale() || !me.alive) return;
      }

      // 玩家饥饿结算（正史内温/羽衣高代谢代价：连续断粮扣 1.5 血；其余扣 1 血）
      if (!fedThisTurn && !rs.triPendingRepro && !nurturedThisTurn) {
        me.roundsSinceFed = (me.roundsSinceFed || 0) + 1;
        if (me.roundsSinceFed >= 2) {
          const highMetab = (isSyn && rs.triPickedTraits.includes("syn_q1_C"))
            || (!isSyn && rs.triPickedTraits.includes("sau_q4_C"));
          const starveDmg = highMetab ? 1.5 : 1;
          this._triApplyHp(me, -starveDmg);
          await this._triHurtFlashAndPause(me.pid, starveDmg, `🥀 你已连续 ${me.roundsSinceFed} 回合未进食，饥饿扣除 ${fmtHp(starveDmg)} 点血量（剩余 ${fmtHp(me.hp)}）。`, 700);
          if (!me.alive) {
            await this._triTriggerFailure(level, isSyn ? "syn_starve" : "sau_starve");
            return;
          }
          await this._triWaitForHatchIfNeeded(level);
          if (isStale() || !me.alive) return;
        }
      }

      // 7a 黑夜低温损耗（选 Q1=C 免疫；选 Q1=A 惯性恒温仅扣 0.5 血）
      if (isSyn && rs.triIsNight) {
        const immuneNight = rs.triPickedTraits.includes("syn_q1_C");
        if (!immuneNight) {
          const nightDmg = rs.triPickedTraits.includes("syn_q1_A") ? 0.5 : 1;
          this._triApplyHp(me, -nightDmg);
          await this._triHurtFlashAndPause(me.pid, nightDmg, `🌙 黑夜骤冷，你承受 ${fmtHp(nightDmg)} 点寒意损耗（剩余 ${fmtHp(me.hp)}）。`, 720);
          if (!me.alive) {
            await this._triTriggerFailure(level, roundNum >= 22 ? "syn_winter_cold" : "syn_night_cold");
            return;
          }
          await this._triWaitForHatchIfNeeded(level);
          if (isStale() || !me.alive) return;
        }
      }

      // ==================== 4. 食草动物行动（3,4,5号位） ====================
      for (const pid of [3, 4, 5]) {
        const h = this.game.players[pid];
        if (!h || !h.alive) continue;
        this.game.activePid = pid;
        const plants = this.game.players.filter(p => isPlant(p) && p.alive);
        const stormWeak = ((isSyn && roundNum >= 13 && roundNum <= 15) || (!isSyn && roundNum >= 9 && roundNum <= 12)) && (h.species === "水龙兽" || h.species === "喙头龙");
        const herbCap = (!isSyn && roundNum >= 14) ? 5 : 4.5;
        if (!stormWeak && h.hp <= herbCap && plants.length) {
          plants.sort((a, b) => b.hp - a.hp);
          const pl = plants[0];
          this._triApplyHp(pl, -0.5);
          this._triApplyHp(h, 1);
          if (pl.hp <= 0) this._triRemoveTarget(pl, "已崩溃");
        }
        if (!isSyn && roundNum >= 10 && h.alive && h.hp <= 3 && plants.length) {
          const aliveCnt = this.game.players.filter(p => isHerbivore(p) && p.alive).length;
          if (aliveCnt <= 2) this._triApplyHp(h, 0.5);
        }
        if (h.species === "水龙兽" && roundNum % 2 === 0 && h.hp <= 4.5) {
          this._triApplyHp(h, 1);
        }
      }
      this._pushState(false);
      await this._sleep(AI_HERBIVORE_MS || 180);
      if (isStale() || !me.alive) return;

      // ==================== 5. 植物光合作用（6,7,8号位） ====================
      for (const pid of [6, 7, 8]) {
        const pl = this.game.players[pid];
        if (!pl || !pl.alive) continue;
        this._triApplyHp(pl, 1);
      }
      this._pushState(false);
      await this._sleep(AI_PLANT_MS || 150);
      if (isStale() || !me.alive) return;

      // ==================== 6. 回合末生态崩溃、阶段推进与胜负检查 ====================
      const aliveHerbs = this.game.players.filter(p => isHerbivore(p) && p.alive).length;
      if (aliveHerbs === 0) {
        rs.triZeroHerbRounds += 1;
        if (rs.triZeroHerbRounds >= 3) {
          await this._triTriggerFailure(level, isSyn ? "syn_eco_collapse" : "sau_eco_collapse");
          return;
        }
      } else {
        rs.triZeroHerbRounds = 0;
      }

      // 第一、二阶段目标检验
      if (isSyn && roundNum === 6 && (rs.triTotalFeeds || 0) < 3) {
        await this._triTriggerFailure(level, "syn_missed_stage1");
        return;
      }
      if (isSyn && roundNum === 19 && (rs.triNightFeeds || 0) < 3) {
        await this._triTriggerFailure(level, "syn_missed_stage2");
        return;
      }
      if (!isSyn && roundNum === 8 && (rs.triTotalFeeds || 0) < 4 && !rs.triKilledCynognathus) {
        await this._triTriggerFailure(level, "sau_missed_stage1");
        return;
      }
      if (!isSyn && roundNum === 13 && me.hp < 4) {
        await this._triTriggerFailure(level, "sau_missed_stage2");
        return;
      }

      // 7b 第三幕血线反超检测与第四次抉择
      if (!isSyn && roundNum >= 14 && !rs.triFinalPhase) {
        const posto = this.game.players[1];
        if (!rs.triSurpassAchieved) {
          if (posto && posto.alive && me.hp > posto.hp) {
            rs.triSurpassStreak += 1;
            this._addLog(`📈 本回合结束时你的血量（${fmtHp(me.hp)}）高于波斯特鳄（${fmtHp(posto.hp)}），连续反超 ${rs.triSurpassStreak}/3 回合！`, "heal");
          } else {
            rs.triSurpassStreak = 0;
          }
          if (rs.triSurpassStreak >= 3) {
            rs.triSurpassAchieved = true;
            if (roundNum < 20) {
              this._addLog("🌟 你已连续 3 回合血量压过波斯特鳄！河谷的掌控权天平已开始倾斜。", "heal");
            }
          }
        }

        if (rs.triSurpassAchieved && roundNum >= 20) {
          rs.triFinalPhase = true;
          // 前置寒意威胁后再弹出 Q4
          if (me.hp > 1.5) {
            this._triApplyHp(me, -0.5);
            await this._triHurtFlashAndPause(me.pid, 0.5, `❄️ 火山灰霾飘过河谷带来一阵刺骨寒意，你的血量下降 0.5 点至 ${fmtHp(me.hp)}。`, 650);
          }
          this._pushState(false);
          const _pickedChoice = await this._triRunChoice(level, level.choices.q4);
          if (!_pickedChoice || isStale() || !me.alive) return;
          setTriBodyTone("sc-tri-body-winter", false);
          await this._triPlayFx("sc-tri-oil-winter", level.art.winter, "两亿零一百万年前", "中大西洋岩浆省与晚三叠世寒潮", "火山寒潮席卷内陆，王座决战正式打响", 2300);
          await this._triShowStoryModal(level.storyEvents.campWinterDriveOff);
          if (isStale() || !me.alive) return;
        } else if (roundNum >= 21 && !rs.triSurpassAchieved) {
          await this._triTriggerFailure(level, "sau_missed_surpass");
          return;
        }
      }

      // 终局回合结算
      if (roundNum >= level.maxRounds) {
        if (isSyn) {
          const isMound = rs.triPickedTraits.includes("syn_q4_A");
          const genCount = isMound ? (rs.triMoundGenCount || 0) : (rs.triNurtureCount || 0);
          if (genCount >= 3) {
            if (getWrongKeys(level, rs).length === 0) {
              await this._triTriggerVictory(level);
            } else {
              await this._triTriggerMiracle(level);
            }
            return;
          }
          await this._triTriggerFailure(level, "syn_missed_nurture");
          return;
        }
        await this._triTriggerFailure(level, "sau_no_drive_off");
        return;
      }

      // 推进至下一回合
      this.game.roundNum += 1;
      syncTriVisualState(this, level);
      this._pushState(false);
      await this._sleep(420);
      if (isStale() || !me.alive) return;
      await this._triRunRound(level, gen);
    }
  });

  async function resumeTriCheckpoint(engine, cpKey) {
    if (!engine.checkpoints || !engine.checkpoints[cpKey]) return;
    const snap = engine.checkpoints[cpKey];
    if (typeof engine._clearTimers === "function") engine._clearTimers();
    engine.pendingResolver = null;
    engine._triRunGen = (engine._triRunGen || 0) + 1;
    const gen = engine._triRunGen;
    pruneLaterCheckpoints(engine, cpKey);
    clearTriFxOverlays();
    engine.game = JSON.parse(JSON.stringify(snap.game));
    engine.runState = copyRunState(snap.runState);
    engine.runState.triEggDeathCp = null;
    engine.active = true;
    const chId = engine._triGetChapterId();
    const level = chId === "triassic_synapsid" ? synLevel : sauLevel;
    const isSyn = level.branch === "synapsid";
    engine._triHydrateCustomFields(level);
    syncTriVisualState(engine, level);
    ensureTriBgm();
    engine._pushState(true);

    if (snap.choiceKey && level.choices && level.choices[snap.choiceKey]) {
      delete engine.runState.triChoices[snap.choiceKey];
      const res = await engine._triRunChoice(level, level.choices[snap.choiceKey]);
      if (!res || !engine.active || engine._triRunGen !== gen) return;
      if (!isSyn && snap.choiceKey === "q4") {
        setTriBodyTone("sc-tri-body-winter", false);
        await engine._triPlayFx("sc-tri-oil-winter", level.art.winter, "两亿零一百万年前", "中大西洋岩浆省与晚三叠世寒潮", "火山寒潮席卷内陆，王座决战正式打响", 2300);
        await engine._triShowStoryModal(level.storyEvents.campWinterDriveOff);
        if (!engine.active) return;
        engine.game.roundNum += 1;
        syncTriVisualState(engine, level);
        engine._pushState(false);
      }
    }
    if (!engine.active || engine._triRunGen !== gen) return;
    engine._triRunRound(level, gen);
  }

  function createTriassicPlugin(chapterId, level, portraits) {
    const isSyn = chapterId === "triassic_synapsid";
    return {
      id: chapterId,
      branch: level.branch,
      level,
      dlcId: null,
      storeUrl: null,
      bgmTrack: "triassic",
      portraits,
      sceneArt: {
        tri_day: level.art.day,
        tri_night: level.art.night,
        tri_carnian: level.art.carnian,
        tri_winter: level.art.winter,
        tri_dawn: level.art.dawn,
        [isSyn ? "tri_a_fossil" : "tri_b_fossil"]: level.art.fossil
      },
      traitIcons: TRI_TRAIT_ICONS,
      bodyClasses: ["sc-campaign-triassic"],
      transientBodyClasses: ["sc-tri-body-day", "sc-tri-body-night", "sc-tri-body-rain", "sc-tri-body-winter"],
      initialGameConfig: {
        currentEraBuffs: ["三叠纪河谷"],
        currentEvent: "早三叠世河谷",
        currentEventDesc: level.goalShort
      },
      createRunState: () => ({
        triIntroCalloutsDone: false,
        triChoices: {},
        triPickedTraits: [],
        triFirstWrongCp: null,
        triFirstWrongKey: null,
        triFirstWrongOpt: null,
        triEggDeathCp: null,
        triIsNight: false,
        triDayNightIntroDone: false,
        triPostoDebutDone: false,
        triCarnianWarnDone: false,
        triCarnianDone: false,
        triPlateoDebutDone: false,
        triCampWarnDone: false,
        triWinterDone: false,
        triMorgCameoDone: false,
        triTotalFeeds: 0,
        triNightFeeds: 0,
        triMoundGenCount: 0,
        triMoundPending: false,
        triMoundFrostModalShown: false,
        triKilledCynognathus: false,
        triPlantFeeds: 0,
        triConsecMiss: 0,
        triReproCd: 0,
        triPendingRepro: false,
        triCleanRound: -9,
        triBurrowedRound: -9,
        triBurrowedForNextNight: false,
        triNurturePending: false,
        triHurtDuringGuardDay: false,
        triNurtureCount: 0,
        triNurtureFailModalShown: false,
        triSurpassAchieved: false,
        triNurtureCd: 0,
        triAmbushArmed: null,
        triLastAmbushRound: -9,
        triZeroHerbRounds: 0,
        triEggUsed: false,
        triSurpassStreak: 0,
        triFinalPhase: false,
        triFinalCompeteCount: 0,
        triPostoEggUsed: false,
        triPostoReproCd: 0,
        triNurtureHungerExemptModalShown: false,
        triDayProvokeModalShown: false,
        triCynoProvokeModalShown: false,
        triPlayerTraitsSync: null
      }),
      start: (engine, opts = {}) => {
        injectTriStyleOnce();
        warmTriAssets(level, portraits);
        ensureTriBgm();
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
        injectTriStyleOnce();
        ensureTriBgm();
        setTriBodyTone("sc-tri-body-day");
        engine._triHydrateCustomFields(level);
        engine._emitBanner("era", level.chapterName, level.chapterSubtitle, level.goalShort);
        engine._pushState(true);
        engine._triRunGen = (engine._triRunGen || 0) + 1;
        engine._triRunRound(level, engine._triRunGen);
      },
      getGoalText: (engine) => {
        const r = engine.game?.roundNum || 1;
        const rs = engine.runState || {};
        const me = engine.game?.players?.[level.playerPid];
        const hpStr = me ? fmtHp(me.hp) : "0";
        const tag = `（第 ${r}/${level.maxRounds} 回合）`;
        if (isSyn) {
          if (r <= 6) {
            const feeds = rs.triTotalFeeds || 0;
            if (feeds >= 3) return `✅ 已完成早期捕食积累（3/3）！${tag}`;
            return `目标：捕食 3 次，在早三叠世河谷站稳脚跟（${feeds}/3）${tag}`;
          }
          if (r <= 19) {
            const nf = rs.triNightFeeds || 0;
            if (nf >= 3) return `✅ 已适应黑夜节奏（3/3）！${tag}`;
            return `目标：黑夜中捕食 3 次，适应黑夜生存节奏（${nf}/3）${tag}`;
          }
          if (rs.triPickedTraits && rs.triPickedTraits.includes("syn_q4_A")) {
            const mc = rs.triMoundGenCount || 0;
            if (mc >= 3) return `✅ 暖巢已育成 3 代后代（3/3）！坚持至第 30 回合${tag}`;
            return `目标：熬过严寒至第 30 回合，借助暖巢繁殖育成 3 代（${mc}/3）${tag}`;
          }
          const nc = rs.triNurtureCount || 0;
          if (nc >= 3) return `✅ 已护住 3 代幼体成长（3/3）！坚持至第 30 回合${tag}`;
          return `目标：熬过严寒至第 30 回合，护住 3 代幼体成长（${nc}/3）${tag}`;
        }
        if (r <= 8) {
          const feeds = rs.triTotalFeeds || 0;
          if (feeds >= 4 || rs.triKilledCynognathus) return `✅ 已在河谷站稳脚跟！${tag}`;
          return `目标：捕食 4 次或击败犬颌兽，在河谷站稳脚跟（${feeds}/4）${tag}`;
        }
        if (r <= 13) return `目标：熬过卡尼期暴雨，第 13 回合雨歇时保持血量 ≥ 4 点（当前 ${hpStr} 血）${tag}`;
        if (!rs.triFinalPhase) return rs.triSurpassAchieved ? `✅ 已证明族群更繁荣！${tag}` : `目标：第 21 回合前连续 3 回合血量高于波斯特鳄（${rs.triSurpassStreak || 0}/3）${tag}`;
        return `目标：逼迫波斯特鳄孵化羊膜卵求生，并将其血量压至 ≤ 3 点逼退${rs.triPostoEggUsed ? "（羊膜卵已耗尽）" : ""}${tag}`;
      },
      getBarTraitState: (engine) => {
        const me = engine.game.players[level.playerPid];
        const split = typeof engine._splitSolidifiedTraits === "function"
          ? engine._splitSolidifiedTraits(me)
          : { currentTraits: me?.traits || [], solidifiedTraits: [] };
        const r = engine.game?.roundNum || 1;
        const rs = engine.runState || {};
        const iconHtml = r >= 22 ? TRI_BAR_ICONS.winter : (isSyn ? (rs.triIsNight ? TRI_BAR_ICONS.night : TRI_BAR_ICONS.day) : TRI_BAR_ICONS.dino);
        return {
          iconKey: r >= 22 ? "tri_winter" : (isSyn ? "tri_night" : "tri_dino"),
          iconHtml,
          text: `本关特征(${split.currentTraits.length}) · 已固化(${split.solidifiedTraits.length})`,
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
        const eligible = CP_ORDER.filter(k => engine.checkpoints && engine.checkpoints[k]);
        const eggCp = (retryMode && retryMode.triEggDeathCp) || (engine.runState && engine.runState.triEggDeathCp) || null;
        const triWrong = (retryMode && retryMode.triFirstWrongCp) || (engine.runState && engine.runState.triFirstWrongCp) || null;
        const recommended = (eggCp && eligible.includes(eggCp))
          ? eggCp
          : ((triWrong && eligible.includes(triWrong)) ? triWrong : null);
        const customRetryHtml = eligible.map(key => {
          const label = engine.checkpoints[key].label || key;
          if (key === recommended) {
            return `<button type="button" data-tri-cp="${escapeHtml(key)}" class="sc-lobby-btn-primary px-4 py-2 rounded-xl text-xs sm:text-sm">${escapeHtml(label)}（推荐）</button>`;
          }
          return `<button type="button" data-tri-cp="${escapeHtml(key)}" class="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sky-100 text-xs transition">${escapeHtml(label)}</button>`;
        }).join("");
        return {
          scene: isSyn ? "tri_a_fossil" : "tri_b_fossil",
          logSummary: `📜 演化日志已记录：第 ${ch.attempts} 次三叠纪试错，已解锁记录 ${ch.notes.length} 项`,
          restartLabel: "快速重开（跳过开场）",
          customRetryHtml,
          bindCustomEvents: (eng) => {
            document.querySelectorAll("[data-tri-cp]").forEach(btn => {
              btn.onclick = () => {
                safeSound("click");
                eng._hideCinema();
                resumeTriCheckpoint(eng, btn.dataset.triCp);
              };
            });
          }
        };
      },
      onExit: (engine) => {
        engine._triRunGen = (engine._triRunGen || 0) + 1;
        engine.pendingResolver = null;
        engine.checkpoints = {};
        clearTriFxOverlays();
        setTriBodyTone("");
      },
      readArchive: (ledger) => {
        const ch = getChapterLedger(ledger, chapterId);
        const savedChoices = Array.isArray(ch.choices) ? ch.choices : [];
        const allChoices = [];
        for (const qKey of ["q1", "q2", "q3", "q4"]) {
          const qSpec = level.choices[qKey];
          for (const opt of qSpec.options) {
            if (opt.key === qSpec.correctKey) continue;
            const id = `${qKey}_${opt.key}`;
            allChoices.push({
              id,
              key: `${qKey.slice(1)}${opt.key}`,
              label: opt.label,
              deathTitle: opt.deathTitle || opt.mechTitle || opt.label,
              unlocked: savedChoices.includes(id)
            });
          }
        }
        const collected = allChoices.filter(c => c.unlocked);
        const miracles = (level.miracles || []).map(m => ({
          ...m,
          unlocked: (ch.miracles || []).includes(m.id)
        }));
        return {
          attempts: ch.attempts,
          cleared: ch.cleared,
          allChoices,
          collected,
          totalChoices: allChoices.length,
          choiceTitle: isSyn ? "三叠纪 · 合弓纲线 错误选项图鉴" : "三叠纪 · 蜥形纲线 错误选项图鉴",
          choiceCountLabel: "已解锁错误选项",
          miracles,
          notesTitle: isSyn ? "三叠纪合弓纲演化观察笔记" : "三叠纪蜥形纲演化观察笔记",
          notes: (level.archiveNotes || []).map(item => ({
            title: item.title,
            unlocked: (ch.notes || []).includes(item.id),
            text: item.text
          })),
          traitHint: isSyn
            ? "完成三叠纪合弓纲正史暗夜共存通关可永久记录哺乳形类奠基特征。"
            : "完成三叠纪蜥形纲正史逼退波斯特鳄通关可永久记录早期恐龙奠基特征。",
          traits: ch.cleared
            ? [
                "脊椎", "次生颌", "颌齿", "髓鞘", "成对鼻孔", "颈关节雏形",
                "三对半规管", "高效肾脏", "原始肺", "承重四肢", "登陆",
                "唾液腺与肌肉舌", "双循环心脏", "羊膜卵",
                isSyn ? "单下颞颥孔" : "双颞颥孔",
                ...(isSyn
                  ? ["分化齿列", "骨质次生腭", "触须与穴居", "致密毛发与内温", "三听小骨中耳", "肌肉膈膜与直立轻躯", "泌乳育幼与亲代守巢"]
                  : ["尿酸排泄", "轻颅直立步态", "单向气囊呼吸", "穿孔髋臼与双足直立", "杂食齿列与弹性食谱", "中空含气骨骼", "原始丝状羽与高速奔袭"])
              ]
            : []
        };
      }
    };
  }

  Shared.registerChapter(createTriassicPlugin("triassic_synapsid", synLevel, global.TRIASSIC_SYNAPSID_PORTRAITS));
  Shared.registerChapter(createTriassicPlugin("triassic_sauropsid", sauLevel, global.TRIASSIC_SAUROPSID_PORTRAITS));
})(window);
