// ============================================================================
// 《竞生岛》单机剧情扩展包 第七关（三叠纪双分支共用引擎）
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

  // 三叠纪全物种开场与新角色入场专属介绍特征（每物种各两项，仅作角色卡展示）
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
  const isParasite = (p) => GameIds ? GameIds.isParasite(p) : (p && p.roleId === "parasite");

  const CP_ORDER = ["choice1", "choice2", "choice3", "choice4"];

  const TRI_LOST_TRAITS = {
    triassic_synapsid: ["角质鳞片"],
    triassic_sauropsid: ["角质鳞片"]
  };

  // 两关彩蛋解锁指南（逐条对应观察笔记，标题 100% 一致）
  const TRI_EGG_GUIDES = {
    triassic_synapsid: [
      { title: "庞大的背影", how: "在第一次演化抉择（第 5 回合）选择【大型惯性恒温】，在后续白昼压迫或晚三叠世寒潮中落败。" },
      { title: "错过闹钟的人", how: "在第一次演化抉择（第 5 回合）选择【节律性低温蛰伏】，因黑夜无法捕食而在后续回合失利。" },
      { title: "追光者的黄昏", how: "在第一次演化抉择（第 5 回合）选择【皮下血管热交换网】，在黑夜低温或晚三叠世寒潮中失温淘汰。" },
      { title: "失灵的雷达", how: "第一轮选对后，在第二次演化抉择（第 11 回合）选择非【三听小骨中耳】的任意一项并在后续回合淘汰。" },
      { title: "慢了一拍", how: "前两轮选对后，在第三次演化抉择（第 16 回合）选择非【肌肉膈膜与直立轻躯】的任意一项并在后续回合淘汰。" },
      { title: "冷风里的摇篮", how: "前三轮选对后，在第四次演化抉择（第 20 回合）选择非【泌乳育幼与亲代守巢】的任意一项并在终局断代。" },
      { title: "不合时宜的切磋", how: "演化路线正确的情况下，在白昼回合主动向波斯特鳄或腔骨龙发起种间竞争并因此血量归零。" },
      { title: "独行至黎明", how: "四轮全对演化为摩尔根兽并存活至第 30 回合结束，但累计完成的夜间育幼次数不足 3 次。" },
      { title: "空转的引擎", how: "连续 2 回合未成功进食，在回合末因饥饿扣血致死。" },
      { title: "静悄悄的河谷", how: "场上全部食草动物连续 3 回合归零，触发食物链崩溃淘汰。" },
      { title: "河谷过客", how: "截至第 6 回合结束，早三叠世累计成功捕食次数不足 3 次。" },
      { title: "节奏失衡", how: "第 7 至 19 回合未达成第二阶段目标（黑夜捕食 2 次，或休眠路线白昼维持 4 血以上累计 4 回合）。" }
    ],
    triassic_sauropsid: [
      { title: "活成对手的青春版", how: "在第一次演化抉择（第 6 回合）选择【柱状直立四足】，与波斯特鳄路线重叠而在中后期落败。" },
      { title: "还没上岸就想另起炉灶", how: "在第一次演化抉择（第 6 回合）选择【侧扁桨尾与长吻】或【肋骨延展滑翔膜】，在晚三叠世剧变中淘汰。" },
      { title: "偏食患者的终极惩罚", how: "第一轮选对后，在第二次演化抉择（第 10 回合）选择非【杂食齿列与弹性食谱】的任意一项并在后续回合失利。" },
      { title: "跑两步就得扶墙喘", how: "前两轮选对后，在第三次演化抉择（第 15 回合）选择非【中空含气骨骼】的任意一项并在晚三叠世失利。" },
      { title: "没穿秋裤硬扛火山冬", how: "前三轮选对且血量反超后，在第四次演化抉择选择非【原始丝状羽与高速奔袭】的任意一项并在终局寒潮失利。" },
      { title: "差一点就能喊老板让座", how: "前三轮均选对，但截至第 21 回合结束仍未达成连续 2 回合血量高于波斯特鳄的目标。" },
      { title: "客气到把王座让给前辈", how: "四轮全对演化为腔骨龙并存活至第 28 回合结束，但未完成主动竞争至少 2 次并逼退波斯特鳄。" },
      { title: "非酋的尊严之战", how: "终局阶段主动向波斯特鳄发起种间竞争时，因投骰战损导致自身血量归零。" },
      { title: "辟谷练到走火入魔", how: "连续 2 回合（或低耗特化下连续 3 回合）未进食，触发饥饿扣血致死。" },
      { title: "把自助餐厅吃倒闭了", how: "场上全部食草动物连续 3 回合归零，触发食物链崩溃淘汰。" },
      { title: "发令枪响了还在系鞋带", how: "截至第 8 回合结束，既未击败犬颌兽，累计捕食次数又不足 3 次。" },
      { title: "别人洗桑拿，我差点泡发", how: "第 13 回合卡尼期暴雨结束时，自身血量低于 4 点。" },
      { title: "开局就找满级大佬单挑", how: "第 1 至 5 回合执着于与 1 号位犬颌兽种间竞争并因此血量归零。" }
    ]
  };

  // 每个新增三叠纪进化特征配备独立 SVG 图标
  const TRI_TRAIT_ICONS = {
    syn_q1_A: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M5 18c2-8 7-12 13-12s11 4 13 12z" fill="#78716c" stroke="#fde68a" stroke-width="1.2"/><circle cx="18" cy="12" r="3.2" fill="#f59e0b" stroke="#fef3c7" stroke-width="1"/></svg>`,
    syn_q1_B: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M22 4a7 7 0 1 0 6 11 6 6 0 0 1-6-11z" fill="#7dd3fc" stroke="#e0f2fe" stroke-width="1.1"/><path d="M24 6h5l-5 4h5" fill="none" stroke="#fde68a" stroke-width="1.2" stroke-linecap="round"/></svg>`,
    syn_q1_C: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M18 3c3 4 7 6 7 10.5a7 7 0 1 1-14 0C11 9 15 7 18 3z" fill="#b45309" stroke="#fde68a" stroke-width="1.2"/><path d="M14 14c1.5 2 6.5 2 8 0" fill="none" stroke="#fef3c7" stroke-width="1.2" stroke-linecap="round"/></svg>`,
    syn_q1_D: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><circle cx="18" cy="11" r="4.5" fill="#dc2626" stroke="#fca5a5" stroke-width="1.2"/><path d="M18 3v3M18 16v3M9 11h4M23 11h4M11 5l3 3M22 14l3 3M25 5l-3 3M14 14l-3 3" stroke="#fde68a" stroke-width="1.2" stroke-linecap="round"/></svg>`,
    syn_q2_A: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><rect x="6" y="7" width="24" height="8" rx="3" fill="#fef3c7" stroke="#b45309" stroke-width="1.2"/><path d="M12 7v8M18 7v8M24 7v8" stroke="#92400e" stroke-width="1.1"/></svg>`,
    syn_q2_B: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M10 11a7 7 0 1 1 13 3c-1.5 2-2.5 3.5-3.5 5" fill="#142d2b" stroke="#fde68a" stroke-width="1.3" stroke-linecap="round"/><circle cx="17" cy="11" r="2.2" fill="#ecd29a"/><circle cx="22" cy="11" r="1.6" fill="#fef3c7"/><circle cx="26" cy="11" r="1.3" fill="#7dd3fc"/></svg>`,
    syn_q2_C: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M4 11c4-5 9-7 14-7s10 2 14 7c-4 5-9 7-14 7s-10-2-14-7z" fill="#1c1917" stroke="#fde68a" stroke-width="1.2"/><circle cx="18" cy="11" r="3.2" fill="#f59e0b" stroke="#fef3c7" stroke-width="1"/></svg>`,
    syn_q2_D: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M6 7h24" stroke="#fde68a" stroke-width="1.6"/><path d="M8 7l3 9 3-9M15 7l3 11 3-11M22 7l3 8 3-8" fill="#fef3c7" stroke="#b45309" stroke-width="1"/></svg>`,
    syn_q3_A: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M18 3l11 4v5.5c0 4-5 6.5-11 8-6-1.5-11-4-11-8V7z" fill="#57534e" stroke="#fde68a" stroke-width="1.2"/><path d="M11 10h14M13 14h10" stroke="#d6d3d1" stroke-width="1.1"/></svg>`,
    syn_q3_B: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M4 16c5-3 9 2 14 0s9 2 14 0" fill="none" stroke="#7dd3fc" stroke-width="1.5" stroke-linecap="round"/><path d="M8 12c4-6 16-6 20 0z" fill="#0d9488" stroke="#99f6e4" stroke-width="1.1"/></svg>`,
    syn_q3_C: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M6 16c6-5 18-5 24 0" fill="none" stroke="#fca5a5" stroke-width="2" stroke-linecap="round"/><ellipse cx="13" cy="9" rx="4.5" ry="3.5" fill="#dc2626" fill-opacity="0.5" stroke="#fca5a5" stroke-width="1.1"/><ellipse cx="23" cy="9" rx="4.5" ry="3.5" fill="#dc2626" fill-opacity="0.5" stroke="#fca5a5" stroke-width="1.1"/></svg>`,
    syn_q3_D: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M5 17l7-5 5 3 11-9" fill="none" stroke="#fde68a" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M23 6h5v5" fill="none" stroke="#34d399" stroke-width="1.6" stroke-linecap="round"/></svg>`,
    syn_q4_A: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><ellipse cx="11" cy="13" rx="4" ry="5" fill="#fef3c7" stroke="#b45309" stroke-width="1.1"/><ellipse cx="25" cy="13" rx="4" ry="5" fill="#fef3c7" stroke="#b45309" stroke-width="1.1"/><ellipse cx="18" cy="9" rx="3.8" ry="4.8" fill="#fde68a" stroke="#92400e" stroke-width="1.1"/></svg>`,
    syn_q4_B: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M5 18c4-7 22-7 26 0z" fill="#78350f" stroke="#fde68a" stroke-width="1.2"/><path d="M13 10c0-2.5 1.5-4 1.5-5M21 10c0-2.5 1.5-4 1.5-5" stroke="#fca5a5" stroke-width="1.3" stroke-linecap="round"/></svg>`,
    syn_q4_C: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><ellipse cx="18" cy="11" rx="9" ry="7" fill="#1e293b" stroke="#7dd3fc" stroke-width="1.2"/><path d="M15 8v6M21 8v6" stroke="#fde68a" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    syn_q4_D: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M18 19s-9-5-9-11a4.5 4.5 0 0 1 9-2.2A4.5 4.5 0 0 1 27 8c0 6-9 11-9 11z" fill="#be123c" stroke="#fda4af" stroke-width="1.2"/><circle cx="18" cy="10" r="2" fill="#fef3c7"/></svg>`,
    sau_q1_A: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><rect x="7" y="6" width="22" height="5" rx="2" fill="#78716c" stroke="#fde68a" stroke-width="1.1"/><path d="M10 11v8M16 11v7M20 11v7M26 11v8" stroke="#fde68a" stroke-width="2" stroke-linecap="round"/></svg>`,
    sau_q1_B: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M5 11c7-5 15-5 22 0-7 5-15 5-22 0z" fill="#0d9488" stroke="#99f6e4" stroke-width="1.2"/><path d="M27 11l5-4v8z" fill="#14b8a6" stroke="#99f6e4" stroke-width="1"/></svg>`,
    sau_q1_C: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><circle cx="18" cy="7" r="3" fill="#b45309" stroke="#fde68a" stroke-width="1.2"/><path d="M18 10l-6 8M18 10l6 8M10 18h4M22 18h4" stroke="#fef3c7" stroke-width="1.7" stroke-linecap="round"/></svg>`,
    sau_q1_D: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M18 4L5 14c4 1 9 0 13-2.5 4 2.5 9 3.5 13 2.5L18 4z" fill="#d97706" fill-opacity="0.85" stroke="#fef3c7" stroke-width="1.2"/><path d="M18 4v14" stroke="#fef3c7" stroke-width="1.3"/></svg>`,
    sau_q2_A: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M6 14c3-7 13-10 23-7-3 7-10 10-23 7z" fill="#d97706" stroke="#fde68a" stroke-width="1.2"/><path d="M11 13l12-4" stroke="#fef3c7" stroke-width="1.2" stroke-linecap="round"/></svg>`,
    sau_q2_B: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M8 5l7 12 4-7 4 7 5-12z" fill="#fef3c7" stroke="#dc2626" stroke-width="1.1"/></svg>`,
    sau_q2_C: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><circle cx="18" cy="11" r="7.5" fill="#1e293b" stroke="#7dd3fc" stroke-width="1.2"/><path d="M18 6v5l4 2.5" stroke="#fde68a" stroke-width="1.5" stroke-linecap="round"/></svg>`,
    sau_q2_D: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M5 10h26" stroke="#fde68a" stroke-width="1.5"/><path d="M8 10l2.5 6 2.5-6M16 10l2.5 4 2.5-4" fill="#fef3c7" stroke="#b45309" stroke-width="0.9"/><path d="M23 13c2-3 5-3 7 0-2 3-5 3-7 0z" fill="#34d399" stroke="#a7f3d0" stroke-width="1"/></svg>`,
    sau_q3_A: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><polygon points="18,3 28,7 28,15 18,19 8,15 8,7" fill="#78716c" stroke="#fde68a" stroke-width="1.2"/><path d="M18 3v16M8 11h20" stroke="#d6d3d1" stroke-width="1"/></svg>`,
    sau_q3_B: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M8 19c2-7 8-12 18-14" fill="none" stroke="#fde68a" stroke-width="2.2" stroke-linecap="round"/><circle cx="27" cy="5" r="2.5" fill="#ecd29a" stroke="#92400e" stroke-width="1"/></svg>`,
    sau_q3_C: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><rect x="7" y="5" width="22" height="12" rx="4" fill="#1c1917" stroke="#fde68a" stroke-width="1.2"/><circle cx="14" cy="11" r="2.6" fill="#7dd3fc"/><circle cx="22" cy="11" r="2.6" fill="#7dd3fc"/></svg>`,
    sau_q3_D: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><ellipse cx="18" cy="11" rx="11" ry="6.5" fill="#b45309" stroke="#fde68a" stroke-width="1.2"/><ellipse cx="18" cy="11" rx="6" ry="3.2" fill="#fde68a"/></svg>`,
    sau_q4_A: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M9 10c0-4 4-6 9-6s9 2 9 6v4l-4 5H13l-4-5v-4z" fill="#78716c" stroke="#fde68a" stroke-width="1.2"/><circle cx="14.5" cy="10.5" r="1.4" fill="#fef3c7"/><circle cx="21.5" cy="10.5" r="1.4" fill="#fef3c7"/></svg>`,
    sau_q4_B: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M27 3C16 4 9 10 7 19c9-2 17-7 20-16z" fill="#d97706" stroke="#fef3c7" stroke-width="1.2"/><path d="M7 19L21 9M13 15l5-1M16 12l5-1" stroke="#fef3c7" stroke-width="1.1" stroke-linecap="round"/></svg>`,
    sau_q4_C: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M6 18h24l-5-10-7-4-7 4-5 10z" fill="#44403c" stroke="#d6d3d1" stroke-width="1.2"/><path d="M13 18c1-4 3-6 5-6s4 2 5 6" fill="#0c0a09"/></svg>`,
    sau_q4_D: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><circle cx="18" cy="11" r="7.5" fill="#1e293b" stroke="#fde68a" stroke-width="1.2"/><circle cx="18" cy="11" r="3.5" fill="#f59e0b" stroke="#fef3c7" stroke-width="1"/></svg>`
  };

  // 同时按中文特征名注册图标，确保卡面 _renderIconOnlyTraitRow 与特征详情窗均能准确匹配专属图标
  [synLevel, sauLevel].forEach(lvl => {
    Object.values(lvl.choices || {}).forEach(q => {
      (q.options || []).forEach(opt => {
        if (opt.traitId && opt.name && TRI_TRAIT_ICONS[opt.traitId]) {
          TRI_TRAIT_ICONS[opt.name] = TRI_TRAIT_ICONS[opt.traitId];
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
      .sc-tri-choice-grid {
        display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 14px;
      }
      @media (max-width: 640px) { .sc-tri-choice-grid { grid-template-columns: 1fr; } }
      .sc-tri-choice-card {
        text-align: left; padding: 12px 14px; border-radius: 14px;
        border: 1px solid rgba(251, 191, 36, 0.26);
        background: linear-gradient(180deg, rgba(25, 36, 46, 0.86), rgba(14, 22, 30, 0.92));
        color: #eef4f1; cursor: pointer; transition: transform 0.16s ease, border-color 0.16s ease, background 0.16s ease;
      }
      .sc-tri-choice-card:hover {
        transform: translateY(-2px); border-color: rgba(251, 191, 36, 0.72);
        background: linear-gradient(180deg, rgba(36, 49, 61, 0.92), rgba(19, 30, 40, 0.96));
      }
      .sc-tri-choice-head {
        display: flex; align-items: center; gap: 8px; font-size: 14px; color: #fff5dd;
      }
      .sc-tri-choice-badge {
        display: inline-flex; align-items: center; justify-content: center;
        width: 22px; height: 22px; border-radius: 999px; font-size: 12px;
        background: rgba(251, 191, 36, 0.22); border: 1px solid rgba(251, 191, 36, 0.52); color: #fde68a;
        flex-shrink: 0;
      }
      .sc-tri-choice-bio {
        margin-top: 6px; font-size: 12px; line-height: 1.55; color: #d5e2df;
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
        ? "大型变温掠食者进入低温迟滞；未具低温适应者回合末受寒损"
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
                <p class="mt-2.5 text-xs sm:text-sm text-[#e6f0ed] leading-relaxed">完成第六关二叠纪${escapeHtml(branchName)}的火种留存后，三叠纪对应支线将自动解锁。</p>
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
  // 零侵入增强 2：演化作弊手册追加三叠纪双分支攻略（胜率由蒙特卡洛模拟填充）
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
            { q: "第 1 次抉择（第 5 回合）· 体温与被毛分化", a: "正史选【C. 致密毛发与内温恒温】。" },
            { q: "第 2 次抉择（第 11 回合）· 听觉系统分化", a: "正史选【B. 三听小骨中耳】。" },
            { q: "第 3 次抉择（第 16 回合）· 呼吸与体态分化", a: "正史选【C. 肌肉膈膜与直立轻躯】。" },
            { q: "第 4 次抉择（第 20 回合）· 育幼方式分化", a: "正史选【D. 泌乳育幼与亲代守巢】。" }
          ],
          strategy: "前期（R1–R6）：常规捕食 3 次稳住根基，切忌过早与波斯特鳄硬拼。\n中期（R7–R19）：开启昼夜交替后，白昼执行地穴蛰伏可避开下个白昼波斯特鳄的捕食与竞争，黑夜捕食三叠纪古蟋蟀累计 3 次并适时繁殖。\n后期（R20–R30）：在 5 个黑夜窗口中完成 3 次夜间育幼（发动夜间育幼前的白昼先地穴蛰伏可护住幼体平安），熬过寒潮至第 30 回合即可与腔骨龙达成错峰共存并解锁第八关哺乳线。",
          simRate: "模拟引擎数据：正史路线（C恒温 + B三听小骨 + C膈膜 + D泌乳）配合昼夜错峰与夜间育幼护航，胜率约 81%（全程不用羊膜卵约 74%）；白昼硬拼、忽视育幼或任一抉择选错胜率均为 0%。"
        },
        {
          id: "triassic_sauropsid",
          era: "三叠纪 · 252–201 Ma",
          title: "第七关：三叠纪河谷 · 蜥形纲线",
          choices: [
            { q: "第 1 次抉择（第 6 回合）· 步态与骨盆分化", a: "正史选【C. 穿孔髋臼与双足直立】。" },
            { q: "第 2 次抉择（第 10 回合）· 食性与齿列分化", a: "正史选【D. 杂食齿列与弹性食谱】。" },
            { q: "第 3 次抉择（第 15 回合）· 骨骼结构分化", a: "正史选【C. 中空含气骨骼】。" },
            { q: "第 4 次抉择（血线反超后）· 体表与机动分化", a: "正史选【B. 原始丝状羽与高速奔袭】。" }
          ],
          strategy: "前期（R1–R8）：稳步捕食 4 次站稳脚跟，避免过早与犬颌兽或刚登场的波斯特鳄死磕。\n中期（R9–R20）：卡尼期暴雨期间活用始盗龙的啃食植物功能，在第 13 回合雨歇时稳住血量 ≥ 4 点；随后在 R14–R21 达成连续 3 回合血量严格高于波斯特鳄。\n后期（R20–R28）：演化为腔骨龙后抵御寒潮并获进食高代谢续航，以标准六面骰主动向波斯特鳄发起种间竞争，逼迫其孵化羊膜卵求生后再将其压至 3 血及以下，即可将其逼退至水岸通关并解锁第八关恐龙线。",
          simRate: "模拟引擎数据：正史路线（C双足 + D杂食 + C含气骨 + B丝状羽）结合稳血反超与终局主动竞争逼退，胜率约 94%（不用羊膜卵约 90%）；终局不敢主动竞争或任一抉择选错胜率均为 0%。"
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

    async _triHurtFlashAndPause(pid, dmg, logText, delayMs = 1150) {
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
      await this._sleep(cfg.preDelayMs || 780);
      if (!this.active) return;
      this._ensureDomScaffold();
      const sciHtml = cfg.scienceBody
        ? `<div class="mt-3 p-2.5 rounded-xl bg-emerald-950/50 border border-emerald-400/35"><div class="text-xs text-emerald-300">🔬 ${escapeHtml(cfg.scienceTitle || "古生物科普")}</div><p class="text-xs text-[#d6ebe2] mt-1 leading-relaxed whitespace-pre-line">${escapeHtml(cfg.scienceBody)}</p></div>`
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
              ${cfg.showLedgerBtn ? `<button type="button" id="sc-tri-sci-ledger" class="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sky-100 text-xs sm:text-sm transition">查看演化日志</button>` : ""}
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

    // 四选一演化抉择（选项页仅生物学事实 -> 选择后下一页介绍游戏机制）
    async _triRunChoice(level, choiceSpec) {
      const chId = this._triGetChapterId();
      const rs = this.runState;
      const me = this.game.players[level.playerPid];
      saveTriCheckpoint(this, choiceSpec.cpKey, this.game.roundNum, choiceSpec.cpLabel, choiceSpec.key);
      await this._sleep(780);
      if (!this.active) return null;

      const picked = await new Promise((resolve) => {
        this._ensureDomScaffold();
        const cardsHtml = choiceSpec.options.map(opt => `
          <button type="button" class="sc-milestone-option text-left" data-tri-opt="${escapeHtml(opt.key)}">
            <div class="text-xs sm:text-sm text-amber-200 whitespace-nowrap overflow-hidden text-ellipsis">${escapeHtml(opt.key)}. 【${escapeHtml(opt.name)}】</div>
            <div class="text-[11px] text-slate-300 mt-0.5 leading-snug">${escapeHtml(opt.bioDesc)}</div>
          </button>
        `).join("");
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
      rs.triChoices[choiceSpec.key] = picked.key;
      rs.triPickedTraits.push(picked.traitId);

      // 应用特征到玩家卡面
      const newTrait = { id: picked.traitId, name: picked.name, desc: picked.bioDesc };
      if (!me.traits) me.traits = [];
      // 7a 选 C 或 7b 选 Q4 B 时褪去角质鳞片；7a 选 Q1 A 时失去触须与穴居
      if (picked.traitId === "syn_q1_C" || picked.traitId === "sau_q4_B") {
        me.traits = me.traits.filter(t => t.id !== "keratin_scales");
      }
      if (picked.traitId === "syn_q1_A") {
        me.traits = me.traits.filter(t => t.id !== "burrow_whiskers");
      }
      me.traits.push(newTrait);
      rs.triPlayerTraitsSync = JSON.parse(JSON.stringify(me.traits));

      // 记录首次错误抉择节点（用于智能回溯推荐，不在当前页面剧透）
      if (picked.key !== choiceSpec.correctKey) {
        if (!rs.triFirstWrongCp) {
          rs.triFirstWrongCp = choiceSpec.cpKey;
          rs.triFirstWrongKey = choiceSpec.key;
          rs.triFirstWrongOpt = picked.key;
        }
        recordTriChoice(this, chId, `${choiceSpec.key}_${picked.key}`);
      }

      // 形态进化演出（始盗龙 / 腔骨龙）
      if (picked.traitId === "sau_q2_D") {
        me.name = "始盗龙";
        me.species = "始盗龙";
        me.emoji = "🦖";
        await this._triPlayFx("sc-tri-oil-morph", global.TRIASSIC_SAUROPSID_PORTRAITS["始盗龙"], "演化跃迁", "你演化为始盗龙", "最早的杂食恐龙步入雨后林地", 2000);
      } else if (picked.traitId === "sau_q4_B") {
        me.name = "腔骨龙";
        me.species = "腔骨龙";
        me.emoji = "🦖";
        await this._triPlayFx("sc-tri-oil-morph", global.TRIASSIC_SAUROPSID_PORTRAITS["腔骨龙"], "终局跃迁", "你演化为腔骨龙", "身披原始丝状羽，双足迎战寒潮", 2000);
      }

      this._pushState(true);

      // 下一页再介绍该特征在游戏中的具体机制与科普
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

    _triResolveWrongChoiceNoteId(level) {
      const isSyn = level.branch === "synapsid";
      const rs = this.runState;
      const k = rs.triFirstWrongKey;
      const opt = rs.triFirstWrongOpt;
      if (!k) return null;
      if (isSyn) {
        if (k === "q1") {
          if (opt === "A") return "syn_q1_giant";
          if (opt === "B") return "syn_q1_sleep";
          return "syn_q1_vascular";
        }
        if (k === "q2") return "syn_q2_wrong";
        if (k === "q3") return "syn_q3_wrong";
        return "syn_q4_wrong";
      }
      if (k === "q1") {
        if (opt === "A") return "sau_q1_pillar";
        return "sau_q1_branch";
      }
      if (k === "q2") return "sau_q2_wrong";
      if (k === "q3") return "sau_q3_wrong";
      return "sau_q4_wrong";
    },

    async _triTriggerFailure(level, noteId, customBody) {
      const chId = this._triGetChapterId();
      const rs = this.runState;
      const note = (level.archiveNotes || []).find(n => n.id === noteId) || level.archiveNotes[0];
      recordTriNote(this, chId, note.id);

      // 严格遵守规范：结算弹窗标题与演化日志标题 100% 一致；仅因选错特征失败才给克制微提示
      const isChoiceFail = Boolean(note.hint && note.hint.length > 0 && rs.triFirstWrongCp);
      const bodyText = customBody || note.text;
      const hintLine = isChoiceFail ? `\n\n方向提示：${note.hint}` : "";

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
        await this._sleep(680);
        this._showFailureScreen(reasonObj, retryMode);
      } else if (typeof this._triggerFailure === "function") {
        this._triggerFailure({ ...reasonObj, retryMode });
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
        if (typeof this.openLedger === "function") this.openLedger();
      } else {
        if (typeof this.exit === "function") this.exit();
      }
    },

    // ------------------------------------------------------------------------
    // 主回合驱动循环（同时兼容 7a 合弓纲线 与 7b 蜥形纲线）
    // ------------------------------------------------------------------------
    async _triRunRound(level) {
      if (!this.active) return;
      const isSyn = level.branch === "synapsid";
      const rs = this.runState;
      const me = this.game.players[level.playerPid];
      if (!me || !me.alive) return;

      ensureTriBgm();
      this._triHydrateCustomFields(level);
      const roundNum = this.game.roundNum;

      // 卡尼期洪积事件真实生态衰退：暴雨期水龙兽与喙头龙每回合受泥石流与湿热损耗 -1.5 血
      const inCarnianStorm = (isSyn && roundNum >= 13 && roundNum <= 15) || (!isSyn && roundNum >= 9 && roundNum <= 12);
      if (inCarnianStorm) {
        let declinedNames = [];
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

      // 卡尼期洪积事件自然气候前兆铺垫（不再突兀出现）
      if ((isSyn && roundNum === 11) || (!isSyn && roundNum === 7)) {
        this._addLog("☁️ 河谷远方的天际开始聚拢厚重积雨云，干燥的空气渐渐变得闷热潮湿。", "info");
      } else if ((isSyn && roundNum === 12) || (!isSyn && roundNum === 8)) {
        this._addLog("🌦️ 零星骤雨落上干裂的红砂岩，远山传来低沉雷鸣，河谷水位悄然上涨。", "warn");
      }

      // ==================== 0. 回合初环境、生态更替与演化抉择 ====================
      // 第 1 回合开场：依次展示全部 9 位角色的简介卡片（含两项专属进化特征）
      if (roundNum === 1 && !rs.triIntroCalloutsDone) {
        rs.triIntroCalloutsDone = true;
        this._pushState(true);
        await this._sleep(420);
        if (typeof this._showCardCalloutQueue === "function") {
          const introQueue = this.game.players.map(p => buildTriCalloutItem(p));
          await this._showCardCalloutQueue(introQueue);
          if (!this.active) return;
        }
      }

      syncTriVisualState(this, level);

      // 结算上回合预约的繁殖
      if (rs.triPendingRepro && me.alive) {
        rs.triPendingRepro = false;
        const bonus = (!isSyn && rs.triPickedTraits.includes("sau_q3_D")) ? 2.5 : 2;
        this._triApplyHp(me, bonus);
        if (typeof this._emitAction === "function") this._emitAction(me.pid, me.pid, "heal", "cross", `繁殖 +${fmtHp(bonus)}`, "reproduce");
        this._addLog(`🐣 上回合的繁殖生效，你的血量回复至 ${fmtHp(me.hp)} 点。`, "heal");
        this._pushState(false);
        await this._sleep(360);
      }

      // 7a 白昼皮下血管网回血（选 D 效果）
      if (isSyn && rs.triPickedTraits.includes("syn_q1_D") && !rs.triIsNight && Math.random() < 0.5) {
        this._triApplyHp(me, 0.5);
        this._addLog(`☀️ 【皮下血管热交换网】借晨光升温，你的血量回复 0.5 点至 ${fmtHp(me.hp)}。`, "heal");
      }

      // 7a 夜间育幼护航结算（若上回合黑夜育幼且刚经历完白昼未受动物伤害）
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
            if (!this.active) return;
          }
        }
        rs.triNurturePending = false;
        rs.triHurtDuringGuardDay = false;
        this._pushState(false);
        await this._sleep(380);
      }

      // ---------- 7a 剧情节点 ----------
      if (isSyn) {
        if (roundNum === 5 && !rs.triChoices.q1) {
          await this._triRunChoice(level, level.choices.q1);
          if (!this.active) return;
        }
        if (roundNum === 6 && !rs.triDayNightIntroDone) {
          rs.triDayNightIntroDone = true;
          await this._triPlayFx("sc-tri-oil-night", level.art.night, "盘古气候节律", "昼夜交替即将开启", "白昼酷热主龙活跃，黑夜骤冷万物寂静", 2100);
          await this._triShowStoryModal(rs.triPickedTraits.includes("syn_q1_B") ? level.storyEvents.dayNightIntroSleep : level.storyEvents.dayNightIntro);
          if (!this.active) return;
        }
        if (roundNum === 10 && !rs.triPostoDebutDone) {
          rs.triPostoDebutDone = true;
          await this._triShowStoryModal(level.storyEvents.postosuchusDebut);
          if (!this.active) return;
          cloneSlotSpec(this.game.players[1], level.replacements.postosuchus);
          this._addLog("🐊 犬颌兽退场，伪鳄霸主波斯特鳄接管 1 号位！", "warn");
          this._pushState(false);
          await this._sleep(650);
          if (typeof this._showCardCalloutQueue === "function") { await this._showCardCalloutQueue([buildTriCalloutItem(this.game.players[1], "新入场霸主")]); if (!this.active) return; }
        }
        if (roundNum === 11 && !rs.triChoices.q2) {
          await this._triRunChoice(level, level.choices.q2);
          if (!this.active) return;
        }
        if (roundNum === 13 && !rs.triCarnianDone) {
          rs.triCarnianDone = true;
          setTriBodyTone("sc-tri-body-rain");
          await this._triPlayFx("sc-tri-oil-rain", level.art.carnian, "两亿三千四百万年前", "卡尼期洪积事件", "持续百万年的全球暴雨席卷盘古大陆", 2300);
          await this._triShowStoryModal(level.storyEvents.carnianPluvial);
          if (!this.active) return;
        }
        if (roundNum === 14 && !rs.triPlateoDebutDone) {
          rs.triPlateoDebutDone = true;
          this._triRemoveTarget(this.game.players[3], "已撤离");
          cloneSlotSpec(this.game.players[3], level.replacements.plateosaurus);
          this._addLog("🦕 水龙兽难以适应暴雨撤离，新兴植食恐龙早期板龙补位 3 号位。", "info");
          this._pushState(false);
          await this._sleep(620);
          if (typeof this._showCardCalloutQueue === "function") { await this._showCardCalloutQueue([buildTriCalloutItem(this.game.players[3], "新入场物种")]); if (!this.active) return; }
        }
        if (roundNum === 16 && !rs.triChoices.q3) {
          await this._triRunChoice(level, level.choices.q3);
          if (!this.active) return;
        }
        if (roundNum === 20 && !rs.triChoices.q4) {
          await this._triRunChoice(level, level.choices.q4);
          if (!this.active) return;
        }
        if (roundNum === 22 && !rs.triWinterDone) {
          rs.triWinterDone = true;
          setTriBodyTone("sc-tri-body-winter");
          const allCorrect = !rs.triFirstWrongCp;
          if (allCorrect) {
            me.name = "摩尔根兽";
            me.species = "摩尔根兽";
            me.emoji = "🐭";
            await this._triPlayFx("sc-tri-oil-morph", global.TRIASSIC_SYNAPSID_PORTRAITS["摩尔根兽"], "形态定型", "你演化为摩尔根兽", "暗夜中的早期哺乳形类正式诞生", 2100);
            await this._triShowStoryModal(level.storyEvents.morphMorganucodon);
            if (!this.active) return;
          }
          await this._triPlayFx("sc-tri-oil-winter", level.art.winter, "两亿零一百万年前", "中大西洋岩浆省与晚三叠世寒潮", "火山气溶胶遮天蔽日，剧烈寒潮席卷盘古大陆", 2400);
          await this._triShowStoryModal(level.storyEvents.campWinter);
          if (!this.active) return;
          cloneSlotSpec(this.game.players[1], level.replacements.coelophysis);
          this._addLog("🦖 波斯特鳄在寒潮中退场，早期恐龙腔骨龙接管 1 号位白昼王座！", "warn");
          this._pushState(false);
          await this._sleep(650);
          if (typeof this._showCardCalloutQueue === "function") { await this._showCardCalloutQueue([buildTriCalloutItem(this.game.players[1], "白昼新王入场")]); if (!this.active) return; }
          if (allCorrect) {
            await this._triShowStoryModal(level.storyEvents.coelophysisCameo);
            if (!this.active) return;
          }
        }
      } else {
        // ---------- 7b 剧情节点 ----------
        if (roundNum === 6 && !rs.triPostoDebutDone) {
          rs.triPostoDebutDone = true;
          await this._triShowStoryModal(level.storyEvents.postosuchusDebut);
          if (!this.active) return;
          cloneSlotSpec(this.game.players[1], level.replacements.postosuchus);
          this._addLog("🐊 犬颌兽退场，伪鳄霸主波斯特鳄强势登场 1 号位！", "warn");
          this._pushState(false);
          await this._sleep(650);
          if (typeof this._showCardCalloutQueue === "function") { await this._showCardCalloutQueue([buildTriCalloutItem(this.game.players[1], "新入场霸主")]); if (!this.active) return; }
          await this._triRunChoice(level, level.choices.q1);
          if (!this.active) return;
        }
        if (roundNum === 9 && !rs.triCarnianDone) {
          rs.triCarnianDone = true;
          setTriBodyTone("sc-tri-body-rain");
          this.game.currentEvent = "🌧️ 卡尼期洪积事件";
          this.game.currentEventDesc = "特大暴雨席卷河谷，旧食草动物迅速衰退，松柏苏铁繁盛";
          await this._triPlayFx("sc-tri-oil-rain", level.art.carnian, "两亿三千四百万年前", "卡尼期洪积事件", "持续百万年的暴雨重塑盘古生态", 2300);
          await this._triShowStoryModal(level.storyEvents.carnianPluvial);
          if (!this.active) return;
        }
        if (roundNum === 10 && !rs.triChoices.q2) {
          await this._triRunChoice(level, level.choices.q2);
          if (!this.active) return;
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
          if (typeof this._showCardCalloutQueue === "function") { await this._showCardCalloutQueue([buildTriCalloutItem(this.game.players[3], "新入场物种")]); if (!this.active) return; }
          await this._triShowStoryModal(level.storyEvents.lateTriassicSurpass);
          if (!this.active) return;
        }
        if (roundNum === 15 && !rs.triChoices.q3) {
          await this._triRunChoice(level, level.choices.q3);
          if (!this.active) return;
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
            if (typeof this._showCardCalloutQueue === "function") { await this._showCardCalloutQueue([buildTriCalloutItem(slot5, "演化更替")]); if (!this.active) return; }
          }
        }
      }

      // 环境气候损耗（视觉先于弹窗）
      if (isSyn && roundNum >= 22 && rs.triFirstWrongCp) {
        const symMap = {
          q1: "缺乏自主产热保温的体表与代谢构型，严寒正迅速抽干你的体温与生机",
          q2: "暗处缺乏敏锐的全向听觉预警，你在寒夜迷雾中屡屡陷入被动失血",
          q3: "奔跑与呼吸效率在严寒中急速透支，你的高代谢躯体已难以为继",
          q4: "寒霜冻透了巢穴里的孤卵，缺乏亲代贴身保温与哺育的后代难以存活"
        };
        const symText = symMap[rs.triFirstWrongKey] || "构型短板在晚三叠世严寒中彻底暴露";
        const envDmg = roundNum === 22 ? 1.5 : (roundNum === 23 ? 2 : (roundNum === 24 ? 2.5 : 3));
        this._triApplyHp(me, -envDmg);
        await this._triHurtFlashAndPause(me.pid, envDmg, `❄️ ${symText}！你的血量下降 ${fmtHp(envDmg)} 点至 ${fmtHp(me.hp)}。`, 950);
        if (!me.alive || me.hp <= 0) {
          await this._triTriggerFailure(level, this._triResolveWrongChoiceNoteId(level));
          return;
        }
        if (envDmg >= 1.5 && !rs.triColdExplainerShown && level.wrongColdExplainers) {
          rs.triColdExplainerShown = true;
          const expKey = `syn_${rs.triFirstWrongKey}_${rs.triFirstWrongOpt}`;
          const expCfg = level.wrongColdExplainers[expKey];
          if (expCfg) {
            await this._triShowStoryModal({ ...expCfg, scene: "tri_winter", btnText: "明白了", preDelayMs: 320 });
            if (!this.active) return;
          }
        }
        await this._triWaitForHatchIfNeeded(level);
        if (!this.active) return;
      }

      if (!isSyn && (rs.triFinalPhase || roundNum >= 22)) {
        // 7b 晚三叠世寒潮：未选 B（原始丝状羽）或此前有错选则持续受寒潮严损
        const hasFeather = rs.triPickedTraits.includes("sau_q4_B");
        const isCorrectBuild = !rs.triFirstWrongCp && hasFeather;
        if (!isCorrectBuild) {
          const symMap7b = {
            q1: "偏离轻盈双足主线的骨架构型在晚三叠世剧变中步履维艰",
            q2: "单一食谱在气候剧变与猎物波动中彻底暴露能量补给短板",
            q3: "缺乏中空含气骨骼的轻盈耐力支撑，你在严寒与拉锯中呼吸吃紧",
            q4: "缺乏抵御严寒的体表保温覆盖物，火山寒潮正迅速夺走你的体温"
          };
          const sym7b = symMap7b[rs.triFirstWrongKey] || "缺乏抵御严寒的体表保温覆盖物";
          const skipHibernate = rs.triPickedTraits.includes("sau_q4_C") && rs.triHibernatedLastTurn;
          const coldDmg = skipHibernate ? 1 : (roundNum <= 22 ? 1.5 : (roundNum === 23 ? 2 : (roundNum === 24 ? 2.5 : 3)));
          this._triApplyHp(me, -coldDmg);
          await this._triHurtFlashAndPause(me.pid, coldDmg, `❄️ ${sym7b}！你的血量下降 ${fmtHp(coldDmg)} 点至 ${fmtHp(me.hp)}。`, 950);
          if (!me.alive || me.hp <= 0) {
            await this._triTriggerFailure(level, this._triResolveWrongChoiceNoteId(level) || "sau_q4_wrong");
            return;
          }
          if (coldDmg >= 1.5 && !rs.triColdExplainerShown && level.wrongColdExplainers) {
            rs.triColdExplainerShown = true;
            const expKey = `sau_${rs.triFirstWrongKey || "q4"}_${rs.triFirstWrongOpt || "A"}`;
            const expCfg = level.wrongColdExplainers[expKey];
            if (expCfg) {
              await this._triShowStoryModal({ ...expCfg, scene: "tri_winter", btnText: "明白了", preDelayMs: 320 });
              if (!this.active) return;
            }
          }
          await this._triWaitForHatchIfNeeded(level);
          if (!this.active) return;
        }
      }

      // ==================== 1. 寄生虫行动（0号位） ====================
      const para = this.game.players[0];
      if (para && para.alive) {
        this.game.activePid = 0;
        this._pushState(false);
        await this._sleep(AI_PARASITE_MS || 220);
        if (!this.active) return;
        const host = this.game.players[para.finalHostId];
        if (host && host.alive) {
          if (host.pid === me.pid && rs.triCleanRound === roundNum) {
            this._addLog(`🧼 你的自我清洁生效，${para.name} 本回合无法吸取你的血液。`, "info");
          } else {
            this._triApplyHp(host, -0.5);
            this._triApplyHp(para, 0.5);
            if (typeof this._emitAction === "function") this._emitAction(0, host.pid, "attack", "parasite", "寄生汲取 -0.5", null, null, "parasite_feed");
            this._addLog(`🕷️ ${para.name} 吸取了 ${host.name}（-0.5 → ${fmtHp(host.hp)}）。`, "info");
            if (host.hp <= 0) this._triRemoveTarget(host, "已淘汰");
          }
        }
        this._pushState(false);
      }

      // ==================== 2. AI 食肉动物行动（1号位） ====================
      const aiCarn = this.game.players[1];
      if (aiCarn && aiCarn.alive) {
        this.game.activePid = 1;
        this._pushState(false);
        await this._sleep(AI_CARNIVORE_MS || 260);
        if (!this.active) return;

        // 7a 黑夜时大型主龙/伪鳄休眠不主动攻击
        const aiAsleepAtNight = isSyn && rs.triIsNight;
        if (aiAsleepAtNight) {
          this._addLog(`🌙 夜色深沉，${aiCarn.name} 在低温中进入静息迟滞状态。`, "info");
        } else {
          // 7a 白昼：对手可直接捕食玩家（非每回合针对）或发动种间竞争；地穴蛰伏可完全躲过！
          const burrowed = isSyn && rs.triBurrowedRound === roundNum;
          if (isSyn && roundNum >= 7 && !rs.triIsNight && burrowed) {
            this._addLog(`🕳️ 你正藏身地下洞穴，${aiCarn.name} 的白昼巡猎从洞口擦肩而过。`, "info");
          }
          let shouldPress = false;
          let directPredatePlayer = false;
          if (isSyn && roundNum >= 7 && !rs.triIsNight && !burrowed) {
            const isGiantWrong = rs.triPickedTraits.includes("syn_q1_A");
            const pressRoll = Math.random();
            if (aiCarn.hp >= 3.5 && (roundNum === 10 || (isGiantWrong && roundNum >= 9) || pressRoll < 0.85)) {
              shouldPress = true;
              // 约一半概率直接捕食体形娇小的玩家（波斯特鳄/腔骨龙），另一半概率发动种间竞争
              directPredatePlayer = (roundNum >= 10 && !isGiantWrong && Math.random() < 0.60);
            }
          } else if (!isSyn) {
            if (roundNum === 7 && aiCarn.hp >= 4.5) shouldPress = true;
            else if (roundNum >= 8 && roundNum <= 14 && aiCarn.hp >= 5 && roundNum % 3 === 2) shouldPress = true;
          }

          if (shouldPress && directPredatePlayer) {
            // 白昼直接捕食玩家（严格按标准 25%/50%/25% 防御结算）
            const pRoll = Math.random();
            if (pRoll < 0.25) {
              if (typeof this._emitAction === "function") this._emitAction(me.pid, 1, "defense", "shield", "防御成功", "defend");
              this._addLog(`💨 ${aiCarn.name} 在白昼对你发动捕食！你灵巧防御成功，未受伤害。`, "heal");
              this._pushState(false);
              await this._sleep(520);
            } else {
              let myDmg = pRoll < 0.75 ? 1 : 2;
              if (rs.triPickedTraits.includes("syn_q2_B")) myDmg = Math.max(0.5, myDmg - 0.5);
              this._triApplyHp(me, -myDmg);
              this._triApplyHp(aiCarn, 1);
              aiCarn.roundsSinceFed = 0;
              if (myDmg > 0 && rs.triNurturePending) rs.triHurtDuringGuardDay = true;
              if (typeof this._emitPredation === "function") this._emitPredation(1, me.pid, `捕食 -${fmtHp(myDmg)}`, "attack");
              const defDesc = pRoll >= 0.75 ? "防御失败受到重创" : "防御未能完全挡住";
              await this._triHurtFlashAndPause(me.pid, myDmg, `🦷 ${aiCarn.name} 在白昼直接捕食了你（${defDesc}，你 -${fmtHp(myDmg)} → ${fmtHp(me.hp)}）！`, 720);
              if (!me.alive || me.hp <= 0) {
                const failId = rs.triFirstWrongCp ? this._triResolveWrongChoiceNoteId(level) : "syn_day_clash";
                await this._triTriggerFailure(level, failId);
                return;
              }
              await this._triWaitForHatchIfNeeded(level);
              if (!this.active) return;
            }
          } else if (shouldPress) {
            const glideEvade = !isSyn && rs.triPickedTraits.includes("sau_q1_D") && Math.random() < 0.25;
            const twilightEvade = !isSyn && rs.triPickedTraits.includes("sau_q4_D") && Math.random() < 0.5;
            if (glideEvade || twilightEvade) {
              this._addLog(`💨 你凭借特化优势灵巧避开了 ${aiCarn.name} 的种间竞争！`, "info");
            } else {
              const aiRoll = Math.floor(Math.random() * 6) + 1;
              const myRoll = Math.floor(Math.random() * 6) + 1;
              let myDmg = aiRoll === myRoll ? 1 : (aiRoll > myRoll ? 1.5 : 0.5);
              let aiDmg = aiRoll === myRoll ? 1 : (aiRoll > myRoll ? 0.5 : 1.5);
              if (isSyn && rs.triPickedTraits.includes("syn_q1_A") && aiRoll === myRoll) myDmg = Math.max(0, myDmg - 0.5);
              if (isSyn && rs.triPickedTraits.includes("syn_q2_B")) myDmg = Math.max(0, myDmg - 0.5);
              if (isSyn && rs.triPickedTraits.includes("syn_q3_A")) myDmg = Math.max(0, myDmg - 0.5);
              if (!isSyn && (rs.triPickedTraits.includes("sau_q1_A") || rs.triPickedTraits.includes("sau_q1_C"))) myDmg = Math.max(0, myDmg - 0.5);
              if (!isSyn && rs.triPickedTraits.includes("sau_q3_A") && Math.random() < 0.5) myDmg = Math.max(0, myDmg - 0.5);

              if (typeof this._emitCompetition === "function") this._emitCompetition(1, me.pid, `种间竞争 ${aiRoll}:${myRoll}`, aiRoll, myRoll);
              this._triApplyHp(aiCarn, -aiDmg);
              this._triApplyHp(me, -myDmg);
              if (myDmg > 0 && isSyn && rs.triNurturePending) rs.triHurtDuringGuardDay = true;
              await this._triHurtFlashAndPause(me.pid, myDmg, `🎲 ${aiCarn.name} 向你发起种间竞争（对手 ${aiRoll} vs 你 ${myRoll}）：你 -${fmtHp(myDmg)} 血，对手 -${fmtHp(aiDmg)} 血。`, 650);
              if (!me.alive) {
                const failId = rs.triFirstWrongCp ? this._triResolveWrongChoiceNoteId(level) : (isSyn ? "syn_day_clash" : (roundNum <= 5 ? "sau_obsessed_cynognathus" : "sau_compete_loss"));
                await this._triTriggerFailure(level, failId);
                return;
              }
              await this._triWaitForHatchIfNeeded(level);
              if (!this.active) return;
            }
          }

          // AI 捕食食草动物（7b 晚三叠世后波斯特鳄受寒凉/大体型影响捕食失手率上升，但绝不自动暴毙）
          const herbs = this.game.players.filter(p => isHerbivore(p) && p.alive);
          if (aiCarn.alive && herbs.length) {
            herbs.sort((a, b) => b.hp - a.hp);
            const target = herbs[0];
            const lateWeak = !isSyn && roundNum >= 14;
            const missChance = lateWeak ? 0.58 : 0.25;
            if (lateWeak && roundNum <= 20 && aiCarn.hp >= 5.5) this._triApplyHp(aiCarn, -0.5);
            if (Math.random() < missChance) {
              aiCarn.roundsSinceFed += 1;
              this._addLog(`💨 ${aiCarn.name} 捕食 ${target.name} 未能得手。`, "info");
            } else {
              const dmg = Math.random() < 0.67 ? 1 : 2;
              this._triApplyHp(target, -dmg);
              const healAmt = lateWeak ? 0.5 : 1;
              this._triApplyHp(aiCarn, healAmt);
              aiCarn.roundsSinceFed = 0;
              if (typeof this._emitPredation === "function") this._emitPredation(1, target.pid, `捕食 -${dmg}`, "attack");
              this._addLog(`${aiCarn.emoji} ${aiCarn.name} 捕食了 ${target.name}（-${dmg} → ${fmtHp(target.hp)}，${aiCarn.name} +${fmtHp(healAmt)} → ${fmtHp(aiCarn.hp)}）。`, "info");
              if (target.hp <= 0) this._triRemoveTarget(target, "已淘汰");
            }
          }
          // 7b 保障波斯特鳄不会在第三/四幕自己饿死（始终需要玩家亲手反超与逼退）
          if (aiCarn.alive && aiCarn.roundsSinceFed >= 2) {
            if (!isSyn && roundNum >= 6 && aiCarn.hp <= 2.5) {
              aiCarn.roundsSinceFed = 0;
            } else {
              this._triApplyHp(aiCarn, -1);
              if (!isSyn && roundNum >= 6 && aiCarn.hp < 2) aiCarn.hp = 2;
              else if (aiCarn.hp <= 0) this._triRemoveTarget(aiCarn, "已撤离");
            }
          }
        }
        this._pushState(false);
        await this._sleep(260);
        if (!this.active) return;
      }

      // ==================== 3. 玩家回合（2号位） ====================
      this.game.activePid = me.pid;
      if (rs.triReproCd > 0) rs.triReproCd -= 1;
      if (rs.triMigrateCd > 0) rs.triMigrateCd -= 1;
      if (rs.triNurtureCd > 0) rs.triNurtureCd -= 1;
      rs.triHibernatedLastTurn = false;

      let fedThisTurn = false;
      let nurturedThisTurn = false;
      let skipMainActions = false;

      // 7a 白昼地穴蛰伏 + 常规繁殖（开局抉择栏）
      const canBurrow = isSyn && roundNum >= 7 && !rs.triIsNight && !rs.triPickedTraits.includes("syn_q1_A");
      const reproExhausted = Boolean(rs.triFirstWrongCp && (roundNum >= 23 || (!isSyn && rs.triFinalPhase)));
      const sleepNightLock = isSyn && rs.triIsNight && rs.triPickedTraits.includes("syn_q1_B");
      const canRepro = !sleepNightLock && !reproExhausted && rs.triReproCd === 0 && !rs.triPendingRepro;
      const canMigrate = !sleepNightLock && isSyn && rs.triPickedTraits.includes("syn_q3_D") && rs.triMigrateCd === 0;
      const canNurture = !sleepNightLock && isSyn && rs.triPickedTraits.includes("syn_q4_D") && rs.triIsNight && rs.triNurtureCd === 0 && !rs.triNurturePending;

      if (canRepro || canBurrow || canMigrate || canNurture) {
        const openingOpts = [];
        if (canNurture) {
          openingOpts.push({
            value: "nurture",
            label: `夜间育幼（当前 ${rs.triNurtureCount}/3 代）`,
            color: "purple",
            tip: "在黑夜洞穴中哺育幼体；若紧接着的白昼未受其他动物伤害，则育成一代幼体并自身回复 1 点血量。"
          });
        }
        if (canBurrow) {
          openingOpts.push({
            value: "burrow",
            label: "地穴蛰伏（避开白昼竞争）",
            color: "emerald",
            tip: `留在地下洞穴休整并加固洞口，下 1 个白昼回合（第 ${roundNum + 2} 回合）彻底免受 1 号位霸主的捕食与种间竞争。`
          });
        }
        if (canRepro) {
          const cdTxt = (isSyn && rs.triPickedTraits.includes("syn_q4_A")) ? "冷却1回合" : "冷却2回合";
          openingOpts.push({
            value: "reproduce",
            label: `繁殖（下回合 +2 血 ${cdTxt}）`,
            color: "emerald",
            tip: "放弃本回合其他主动操作，下回合开始时血量回复 2 点。"
          });
        }
        if (canMigrate) {
          openingOpts.push({
            value: "migrate",
            label: "迁徙（回复 2 血 避开寄生）",
            color: "default",
            tip: "凭借【季风迁徙与耐力步态】转移猎场，回复 2 点血量并下回合免疫寄生虫吸取。"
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
        if (!this.active) return;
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
          this._addLog("🕳️ 你留在温暖的地下洞穴休整，避开了白昼河谷上的正面冲突。", "info");
          this._pushState(false);
          await this._sleep(320);
        } else if (startPick === "reproduce" && canRepro) {
          rs.triPendingRepro = true;
          rs.triReproCd = (isSyn && rs.triPickedTraits.includes("syn_q4_A")) ? 1 : 2;
          if (isSyn && rs.triPickedTraits.includes("syn_q4_B")) {
            this._triApplyHp(me, 0.5);
          }
          skipMainActions = true;
          if (typeof this._emitAction === "function") this._emitAction(me.pid, me.pid, "heal", "cross", "繁殖 (下回合+2)", "reproduce");
          this._addLog("🐣 你选择了繁殖，下回合开始时将回复血量。", "heal");
          this._pushState(false);
          await this._sleep(320);
        } else if (startPick === "migrate" && canMigrate) {
          rs.triMigrateCd = 2;
          rs.triCleanRound = roundNum + 1;
          this._triApplyHp(me, 2);
          skipMainActions = true;
          if (typeof this._emitAction === "function") this._emitAction(me.pid, me.pid, "heal", "cross", "迁徙 +2", "migrate");
          this._addLog(`🧭 你发动迁徙转移至新猎场，血量回复至 ${fmtHp(me.hp)} 点。`, "heal");
          this._pushState(false);
          await this._sleep(320);
        }
      }

      if (!skipMainActions) {
        let actionsLeft = 3;
        let usedPred = false;
        let usedComp = false;
        let usedClean = false;

        // 7a 选 B（低温蛰伏）在黑夜无法主动捕食
        const sleepBlocked = isSyn && rs.triIsNight && rs.triPickedTraits.includes("syn_q1_B");
        const canPlantBrowse = (isSyn && rs.triPickedTraits.includes("syn_q2_A"))
          || (!isSyn && (rs.triPickedTraits.includes("sau_q2_D") || rs.triPickedTraits.includes("sau_q2_A")));
        const canAquaForage = isSyn && rs.triPickedTraits.includes("syn_q3_B");
        const ambushDisabled = !isSyn && rs.triPickedTraits.includes("sau_q2_A");

        while (actionsLeft > 0 && this.active && me.alive) {
          const herbPids = this.game.players.filter(p => isHerbivore(p) && p.alive).map(p => p.pid);
          const plantPids = this.game.players.filter(p => isPlant(p) && p.alive && p.hp >= 1.5).map(p => p.pid);
          const rivalAlive = this.game.players[1] && this.game.players[1].alive;
          if (rs.triAmbushArmed && (!this.game.players[rs.triAmbushArmed.targetId] || !this.game.players[rs.triAmbushArmed.targetId].alive || rs.triAmbushArmed.activeRound < roundNum)) {
            rs.triAmbushArmed = null;
          }
          const ambushReady = Boolean(rs.triAmbushArmed && rs.triAmbushArmed.activeRound === roundNum);
          const armedName = ambushReady && this.game.players[rs.triAmbushArmed.targetId] ? this.game.players[rs.triAmbushArmed.targetId].name : "";
          const canAmbush = !ambushDisabled && !sleepBlocked && !usedPred && !ambushReady && herbPids.length > 0 && (roundNum - (rs.triLastAmbushRound || -9)) >= 2;

          const options = sleepNightLock ? [
            {
              type: "end_turn",
              label: "结束本回合（低温休眠中）",
              tip: "受【节律性低温蛰伏】影响，你在黑夜处于低耗休眠状态，无法执行任何主动操作。",
              color: "dark",
              needsTarget: false,
              enabled: true
            }
          ] : [
            {
              type: "animal_prey",
              label: ambushReady ? (armedName ? `捕食（伏击${armedName}就绪）` : "捕食（触发潜行伏击）") : "捕食",
              tip: sleepBlocked ? "当前处于黑夜低温蛰伏状态，无法主动捕食。" : "指定一名食草动物进行标准捕食结算（成功回血 +1）。",
              color: "emerald",
              needsTarget: true,
              validTargets: (!usedPred && !sleepBlocked) ? herbPids : [],
              enabled: !usedPred && !sleepBlocked && herbPids.length > 0
            },
            ...(canPlantBrowse ? [{
              type: "plant_browse",
              label: "啃食植物",
              tip: "啃食存活的陆生植物回复血量并重置饥饿计数。",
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
            ...(!ambushDisabled ? [{
              type: "stealth_ambush",
              label: "潜行伏击",
              tip: "放弃本回合捕食并锁定目标，下回合对其捕食造成3 点不可防御伤害且自身回血 +2（冷却 1 回合）。",
              color: "purple",
              needsTarget: true,
              validTargets: canAmbush ? herbPids : [],
              enabled: canAmbush
            }] : []),
            {
              type: "compete",
              label: (!isSyn && rs.triFinalPhase) ? "种间竞争（逼退波斯特鳄）" : "种间竞争",
              tip: "向 1 号位食肉动物发起标准六面骰对决（平局各减一；大者减零点五，小者减一点五）。",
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

          const act = res && typeof res === "object" ? (res.actionType || res.type || res.value) : res;
          const targetId = res && typeof res === "object" ? Number(res.targetId) : -1;

          if (act === "end_turn" || !act) {
            if (!usedPred && !usedComp) rs.triHibernatedLastTurn = true;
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
            this._addLog(`🐾 你悄悄伏低身形，锁定了 ${tgt ? tgt.name : "猎物"}，下回合可发动潜行伏击。`, "info");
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
            if (isSyn && roundNum >= 7 && roundNum <= 19) rs.triStage2Feeds += 1;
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
            if ((isSyn && roundNum >= 7 && roundNum <= 19) || (!isSyn && roundNum >= 9 && roundNum <= 13)) rs.triStage2Feeds += 1;
            actionsLeft -= 1;
            let heal = (!isSyn && rs.triPickedTraits.includes("sau_q2_A")) ? 1 : 0.5;
            if (!isSyn && rs.triPickedTraits.includes("sau_q3_B") && plant.tall) heal = 1;
            const pDmg = heal >= 1 ? 1 : 0.5;
            this._triApplyHp(plant, -pDmg);
            this._triApplyHp(me, heal);
            if (!isSyn && rs.triPickedTraits.includes("sau_q4_B") && me.hp <= 4.5) { this._triApplyHp(me, 0.5); }
            if (!isSyn && rs.triPickedTraits.includes("sau_q3_C") && me.hp <= 4 && Math.random() < 0.5) {
              this._triApplyHp(me, 0.5);
              this._addLog("💨 【中空含气骨骼】助力高效代谢，额外回复 0.5 点血量。", "heal");
            }
            if (typeof this._emitPredation === "function") this._emitPredation(me.pid, plant.pid, `啃食 -${fmtHp(pDmg)}`, "attack");
            this._addLog(`🌿 你啃食了 ${plant.name}（-${fmtHp(pDmg)} → ${fmtHp(plant.hp)}，你 +${fmtHp(heal)} → ${fmtHp(me.hp)}）。`, "heal");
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
              if ((isSyn && roundNum >= 7 && roundNum <= 19) || (!isSyn && roundNum >= 9 && roundNum <= 13)) rs.triStage2Feeds += 1;
              if (isSyn && rs.triIsNight) rs.triNightFeeds += 1;
              rs.triConsecMiss = 0;
              if (typeof this._emitPredation === "function") this._emitPredation(me.pid, target.pid, "潜行伏击 -3", "attack");
              this._addLog(`⚡ 潜行伏击命中 ${target.name}（-3 → ${fmtHp(target.hp)}，你 +2 → ${fmtHp(me.hp)}）！`, "heal");
              if (target.hp <= 0) this._triRemoveTarget(target, "已淘汰");
            } else {
              // 7b 客串三尖叉齿兽/摩尔根兽有额外 25% 钻穴闪避
              const burrowEvaded = !isSyn && target.burrowEvade && Math.random() < 0.25;
              const pityLimit = (isSyn && rs.triIsNight && rs.triPickedTraits.includes("syn_q2_B") && target.size === "small") ? 1 : 2;
              const guaranteed = rs.triConsecMiss >= pityLimit;
              const roll = Math.random();
              if (!guaranteed && (burrowEvaded || roll < 0.25)) {
                rs.triConsecMiss += 1;
                const graze = (isSyn && rs.triPickedTraits.includes("syn_q2_D")) || (!isSyn && rs.triPickedTraits.includes("sau_q1_B"));
                if (graze) {
                  this._triApplyHp(target, -0.5);
                  fedThisTurn = true;
                  me.roundsSinceFed = 0;
                  if (typeof this._emitPredation === "function") this._emitPredation(me.pid, target.pid, "擦伤 -0.5", "attack");
                  this._addLog(`💨 ${target.name} 防御成功挡住正面扑击，但仍被你擦伤 0.5 血（免计本次饥饿）。`, "info");
                  if (target.hp <= 0) this._triRemoveTarget(target, "已淘汰");
                } else {
                  if (typeof this._emitAction === "function") {
                    this._emitAction(target.pid, me.pid, "defense", "shield", burrowEvaded ? "钻穴避伤" : "防御成功", "defend");
                  }
                  this._addLog(burrowEvaded
                    ? `💨 ${target.name} 钻入石缝洞穴避开扑击，本次捕食未造成伤害。`
                    : `💨 ${target.name} 防御成功，本次捕食未造成伤害。`, "warn");
                }
              } else {
                rs.triConsecMiss = 0;
                const baseDmg = roll < 0.75 ? 1 : 2;
                let extraDmg = 0;
                if (isSyn && rs.triIsNight && rs.triPickedTraits.includes("syn_q2_C")) extraDmg += 0.5;
                if (!isSyn && rs.triPickedTraits.includes("sau_q2_B")) extraDmg += 0.5;
                const totalDmg = baseDmg + extraDmg;
                this._triApplyHp(target, -totalDmg);
                let heal = 1;
                if (isSyn && rs.triIsNight && rs.triPickedTraits.includes("syn_q3_C") && rs.triBurrowedForNextNight) {
                  heal += 0.5;
                  rs.triBurrowedForNextNight = false;
                }
                this._triApplyHp(me, heal);
                if (!isSyn && rs.triPickedTraits.includes("sau_q4_B") && me.hp <= 4.5) { this._triApplyHp(me, 0.5); }
            if (!isSyn && rs.triPickedTraits.includes("sau_q3_C") && me.hp <= 4 && Math.random() < 0.5) {
                  this._triApplyHp(me, 0.5);
                }
                fedThisTurn = true;
                me.roundsSinceFed = 0;
                rs.triTotalFeeds += 1;
                if ((isSyn && roundNum >= 7 && roundNum <= 19) || (!isSyn && roundNum >= 9 && roundNum <= 13)) rs.triStage2Feeds += 1;
                if (isSyn && rs.triIsNight) rs.triNightFeeds += 1;
                if (typeof this._emitPredation === "function") this._emitPredation(me.pid, target.pid, `捕食 -${fmtHp(totalDmg)}`, "attack");
                const defDesc = baseDmg >= 2 ? "对方防御失败受到重创" : "对方防御未能完全挡住";
                this._addLog(`🍖 捕食 ${target.name} 成功（${defDesc}，-${fmtHp(totalDmg)} → ${fmtHp(target.hp)}），你回复 +${fmtHp(heal)} 血（→ ${fmtHp(me.hp)}）。`, "heal");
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
            const isSynDayProvoke = isSyn && roundNum >= 7 && !rs.triIsNight;
            const myRoll = Math.floor(Math.random() * 6) + 1;
            const aiRoll = (isEarlyCynoProvoke || isSynDayProvoke)
              ? Math.min(6, Math.floor(Math.random() * 6) + 3)
              : (Math.floor(Math.random() * 6) + 1);
            let myDmg = myRoll === aiRoll ? 1 : (myRoll > aiRoll ? 0.5 : 1.5);
            let aiDmg = myRoll === aiRoll ? 1 : (myRoll > aiRoll ? 1.5 : 0.5);
            if (isEarlyCynoProvoke) {
              rs.triCynoProvokeCount = (rs.triCynoProvokeCount || 0) + 1;
              myDmg += rs.triCynoProvokeCount >= 3 ? 4 : (rs.triCynoProvokeCount === 2 ? 2.5 : 1);
              if (rs.triCynoProvokeCount === 1) {
                this._addLog("⚠️ 犬颌兽体型远胜于你，贸然挑衅反遭重口咬伤！继续纠缠必将危及生机。", "warn");
              } else if (rs.triCynoProvokeCount >= 2) {
                this._addLog("💢 犬颌兽已被彻底激怒，凶狠的反扑正迅速撕碎你的血线！", "danger");
              }
            } else if (isSynDayProvoke) {
              myDmg += 1;
            }

            if (isSyn && rs.triPickedTraits.includes("syn_q1_A") && myRoll === aiRoll) myDmg = Math.max(0, myDmg - 0.5);
            if (!isSyn && rs.triPickedTraits.includes("sau_q4_A") && myRoll >= 5) aiDmg += 0.5;

            if (!isSyn && rs.triFinalPhase) rs.triFinalCompeteCount += 1;
            if (typeof this._emitCompetition === "function") this._emitCompetition(me.pid, 1, `种间竞争 ${myRoll}:${aiRoll}`, myRoll, aiRoll);
            this._triApplyHp(me, -myDmg);
            this._triApplyHp(rival, -aiDmg);
            this._addLog(`🎲 你向 ${rival.name} 发起种间竞争（你 ${myRoll} vs 对手 ${aiRoll}）：你 -${fmtHp(myDmg)} 血，对手 -${fmtHp(aiDmg)} 血。`, myDmg > 0 ? "warn" : "heal");

            if (!me.alive) {
              this._pushState(false);
              await this._sleep(420);
              const failId = rs.triFirstWrongCp ? this._triResolveWrongChoiceNoteId(level) : (isSyn ? "syn_day_clash" : (roundNum <= 5 ? "sau_obsessed_cynognathus" : "sau_compete_loss"));
              await this._triTriggerFailure(level, failId);
              return;
            }
            await this._triWaitForHatchIfNeeded(level);
            if (!this.active) return;

            if (isEarlyCynoProvoke && me.alive && !rs.triCynoProvokeModalShown) {
              rs.triCynoProvokeModalShown = true;
              await this._triShowStoryModal({
                kicker: "生态观察 体型与咬合力悬殊",
                title: "犬齿兽类的颌肌爆发与领地反扑",
                body: `早中三叠世的${rival.name}不仅体格远超体型纤细的早期双孔类，其硕大的下颞颥孔内更附着了极其发达的咀嚼肌群，配合前切齿、长犬齿与分化颊齿的协同咬合，正面对峙时单次撕咬即可造成远超普通种间冲突的深层创伤。`,
                scene: "tri_day",
                btnText: "明白了",
                preDelayMs: 520
              });
              if (!this.active) return;
            }
            if (isSynDayProvoke && me.alive && !rs.triDayProvokeModalShown) {
              rs.triDayProvokeModalShown = true;
              await this._triShowStoryModal({
                kicker: "生态观察 昼夜体能差异",
                title: "正午高温下的外温与直立肌群爆发",
                body: `正午充足的日照使 ${rival.name} 维持着极高的肌肉温度与爆发力，配合其宽厚颌骨与直立四肢的体型优势，体型娇小的合弓纲在白昼正面挑衅时往往会承受远超常规的撕咬与撞击创伤。`,
                scene: "tri_day",
                btnText: "明白了",
                preDelayMs: 520
              });
              if (!this.active) return;
            }

            // 7b 终局：波斯特鳄同为羊膜动物，首次被打至 ≤ 2 血时触发 1 次【羊膜卵】破壳回血 +3！
            if (!isSyn && rs.triFinalPhase && !rs.triPostoEggUsed && rival.hp <= 2) {
              rs.triPostoEggUsed = true;
              const eggTargetHp = Math.min(6, Math.max(0, rival.hp) + 3);
              const healed = Math.round((eggTargetHp - Math.max(0, rival.hp)) * 10) / 10;
              rival.hp = eggTargetHp;
              rival.alive = true;
              this._emitAction(rival.pid, rival.pid, "heal", "egg", `羊膜卵+${fmtHp(healed)}`, "reproduce");
              this._addLog(`🥚 波斯特鳄触发【羊膜卵】破壳护佑！同为羊膜动物的陆地霸主借后代补充稳住阵脚，血量回复至 ${fmtHp(rival.hp)} 点！`, "warn");
              this._pushState(false);
              await this._sleep(520);
            }
            // 7b 终局逼退判定（波斯特鳄已孵化羊膜卵且血量 ≤ 3，未孵化前即便 ≤ 3 也不判定）
            if (!isSyn && rs.triFinalPhase && rs.triPostoEggUsed && !rs.triFirstWrongCp && rs.triPickedTraits.includes("sau_q4_B")
              && rival.hp <= 3) {
              this._triRemoveTarget(rival, "已撤离");
              this._addLog("🦖 波斯特鳄负伤无力再战，缓缓退守远方河岸湿地！", "heal");
              this._pushState(true);
              await this._sleep(650);
              await this._triTriggerVictory(level);
              return;
            }
            if (!isSyn && roundNum >= 6 && rival.hp <= 0) {
              // 非终局阶段保底拦截波斯特鳄不死
              rival.hp = 1.5;
            } else if (rival.hp <= 0) {
              if (rival.species === "犬颌兽") rs.triKilledCynognathus = true;
              this._triRemoveTarget(rival, "已淘汰");
              this._addLog(`⚔️ ${rival.name} 在竞争中落败退场！`, "heal");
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
          body: "在夜间哺乳守巢期间，小型哺乳形类会将活动范围收缩至温暖的地穴巢室内，心率与非必要肌肉消耗同步下调，转而调动体内储备的脂肪与乳腺养分维持母体与幼崽的基础代谢，从而大幅降低当晚频繁外出觅食的即时需求。",
          scene: "tri_night",
          btnText: "继续",
          preDelayMs: 520
        });
        if (!this.active) return;
      }

      // 玩家饥饿结算
      if (!fedThisTurn && !rs.triPendingRepro && !nurturedThisTurn) {
        me.roundsSinceFed = (me.roundsSinceFed || 0) + 1;
        const starveThreshold = (!isSyn && rs.triPickedTraits.includes("sau_q2_C")) ? 3 : 2;
        if (me.roundsSinceFed >= starveThreshold) {
          this._triApplyHp(me, -1);
          await this._triHurtFlashAndPause(me.pid, 1, `🥀 你已连续 ${me.roundsSinceFed} 回合未进食，饥饿扣除 1 点血量（剩余 ${fmtHp(me.hp)}）。`, 700);
          if (!me.alive) {
            const starveNote = (isSyn && rs.triPickedTraits.includes("syn_q1_B") && roundNum >= 8) ? "syn_q1_sleep" : (isSyn ? "syn_starve" : "sau_starve");
            await this._triTriggerFailure(level, starveNote);
            return;
          }
          await this._triWaitForHatchIfNeeded(level);
          if (!this.active) return;
        }
      }

      // 7a 黑夜低温损耗（无恒温且无蛰伏者扣 1 血）
      if (isSyn && rs.triIsNight) {
        const immuneNight = rs.triPickedTraits.includes("syn_q1_C") || rs.triPickedTraits.includes("syn_q1_B");
        if (!immuneNight) {
          this._triApplyHp(me, -1);
          await this._triHurtFlashAndPause(me.pid, 1, `🌙 黑夜骤冷，缺乏有效保温的你损失 1 点血量（剩余 ${fmtHp(me.hp)}）。`, 750);
          if (!me.alive) {
            await this._triTriggerFailure(level, this._triResolveWrongChoiceNoteId(level) || "syn_q1_vascular");
            return;
          }
          await this._triWaitForHatchIfNeeded(level);
          if (!this.active) return;
        }
      }

      // ==================== 4. 食草动物行动（3,4,5号位） ====================
      for (const pid of [3, 4, 5]) {
        const h = this.game.players[pid];
        if (!h || !h.alive) continue;
        this.game.activePid = pid;
        const plants = this.game.players.filter(p => isPlant(p) && p.alive);
        const stormWeak = ((isSyn && roundNum >= 13 && roundNum <= 15) || (!isSyn && roundNum >= 9 && roundNum <= 12)) && (h.species === "水龙兽" || h.species === "喙头龙");
        if (!stormWeak && h.hp <= 4.5 && plants.length) {
          plants.sort((a, b) => b.hp - a.hp);
          const pl = plants[0];
          this._triApplyHp(pl, -0.5);
          this._triApplyHp(h, 1);
          if (pl.hp <= 0) this._triRemoveTarget(pl, "已崩溃");
        }
        // 水龙兽早三叠世高频繁殖
        if (h.species === "水龙兽" && roundNum % 2 === 0 && h.hp <= 4.5) {
          this._triApplyHp(h, 1);
        }
      }
      this._pushState(false);
      await this._sleep(AI_HERBIVORE_MS || 180);
      if (!this.active) return;

      // ==================== 5. 植物光合作用（6,7,8号位） ====================
      for (const pid of [6, 7, 8]) {
        const pl = this.game.players[pid];
        if (!pl || !pl.alive) continue;
        this._triApplyHp(pl, 1);
      }
      this._pushState(false);
      await this._sleep(AI_PLANT_MS || 150);
      if (!this.active) return;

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

      // 第一、二阶段目标达标检验（未达标则淘汰并记录对应观察笔记）
      if (isSyn && roundNum === 6 && (rs.triTotalFeeds || 0) < 3) {
        await this._triTriggerFailure(level, "syn_missed_stage1");
        return;
      }
      if (isSyn && roundNum >= 7 && roundNum <= 19 && !rs.triIsNight && me.hp >= 4) {
        rs.triSleepHighHpDays = (rs.triSleepHighHpDays || 0) + 1;
      }
      if (isSyn && roundNum === 19) {
        const sleepPath = rs.triPickedTraits.includes("syn_q1_B");
        const okStage2 = sleepPath ? ((rs.triSleepHighHpDays || 0) >= 4) : ((rs.triNightFeeds || 0) >= 3);
        if (!okStage2) {
          await this._triTriggerFailure(level, "syn_missed_stage2");
          return;
        }
      }
      if (!isSyn && roundNum === 8 && (rs.triTotalFeeds || 0) < 4 && !rs.triKilledCynognathus) {
        await this._triTriggerFailure(level, "sau_missed_stage1");
        return;
      }
      if (!isSyn && roundNum === 13 && me.hp < 4) {
        await this._triTriggerFailure(level, "sau_missed_stage2");
        return;
      }

      // 7b 第三幕倒数第二个阶段性目标检测：连续 2 回合结束时血量严格高于波斯特鳄（最早第 20 回合开启终局决战，避免 18 回合速通）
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
              this._addLog("🌟 你已连续 3 回合血量压过波斯特鳄！河谷的掌控权天平已彻底倾斜。", "heal");
            }
          }
        }

        if (rs.triSurpassAchieved && roundNum >= 20) {
          rs.triFinalPhase = true;
          if (posto && posto.alive && posto.hp < 5) posto.hp = 5;
          this._pushState(false);
          await this._triRunChoice(level, level.choices.q4);
          if (!this.active) return;
          setTriBodyTone("sc-tri-body-winter", false);
          await this._triPlayFx("sc-tri-oil-winter", level.art.winter, "两亿零一百万年前", "中大西洋岩浆省与晚三叠世寒潮", "火山寒潮席卷内陆，王座决战正式打响", 2300);
          await this._triShowStoryModal(level.storyEvents.campWinterDriveOff);
          if (!this.active) return;
        } else if (roundNum >= 21 && !rs.triSurpassAchieved) {
          const failId = rs.triFirstWrongCp ? this._triResolveWrongChoiceNoteId(level) : "sau_missed_surpass";
          await this._triTriggerFailure(level, failId);
          return;
        }
      }

      // 第 28 回合终局结算
      if (roundNum >= level.maxRounds) {
        if (isSyn) {
          if (rs.triFirstWrongCp) {
            await this._triTriggerFailure(level, this._triResolveWrongChoiceNoteId(level));
            return;
          }
          if (rs.triNurtureCount >= 3) {
            await this._triTriggerVictory(level);
            return;
          }
          await this._triTriggerFailure(level, "syn_missed_nurture");
          return;
        } else {
          if (rs.triFirstWrongCp) {
            await this._triTriggerFailure(level, this._triResolveWrongChoiceNoteId(level));
            return;
          }
          await this._triTriggerFailure(level, "sau_no_drive_off");
          return;
        }
      }

      // 推进至下一回合
      this.game.roundNum += 1;
      syncTriVisualState(this, level);
      this._pushState(false);
      await this._sleep(420);
      await this._triRunRound(level);
    }
  });

  async function resumeTriCheckpoint(engine, cpKey) {
    if (!engine.checkpoints || !engine.checkpoints[cpKey]) return;
    const snap = engine.checkpoints[cpKey];
    pruneLaterCheckpoints(engine, cpKey);
    clearTriFxOverlays();
    engine.game = JSON.parse(JSON.stringify(snap.game));
    engine.runState = copyRunState(snap.runState);
    engine.active = true;
    const chId = engine._triGetChapterId();
    const level = chId === "triassic_synapsid" ? synLevel : sauLevel;
    const isSyn = level.branch === "synapsid";
    engine._triHydrateCustomFields(level);
    syncTriVisualState(engine, level);
    ensureTriBgm();
    engine._pushState(true);

    // 直接精准定位回该次演化选择题（无论 7a 还是 7b、包括 R6 与终局 Q4 均 100% 弹出对应选择题）
    if (snap.choiceKey && level.choices && level.choices[snap.choiceKey]) {
      delete engine.runState.triChoices[snap.choiceKey];
      await engine._triRunChoice(level, level.choices[snap.choiceKey]);
      if (!engine.active) return;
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
    engine._triRunRound(level);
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
        tri_fossil: level.art.fossil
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
        triIsNight: false,
        triDayNightIntroDone: false,
        triPostoDebutDone: false,
        triCarnianDone: false,
        triPlateoDebutDone: false,
        triWinterDone: false,
        triMorgCameoDone: false,
        triTotalFeeds: 0,
        triStage2Feeds: 0,
        triNightFeeds: 0,
        triSleepHighHpDays: 0,
        triKilledCynognathus: false,
        triColdExplainerShown: false,
        triPlantFeeds: 0,
        triConsecMiss: 0,
        triReproCd: 0,
        triPendingRepro: false,
        triMigrateCd: 0,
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
        triHibernatedLastTurn: false,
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
        engine._triRunRound(level);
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
            if (rs.triPickedTraits && rs.triPickedTraits.includes("syn_q1_B")) {
              const days = rs.triSleepHighHpDays || 0;
              if (days >= 4) return `✅ 寒夜储备已达标（4/4）！${tag}`;
              return `目标：白昼维持血量 ≥ 4 点累计 4 回合，蓄积寒夜储备（${days}/4）${tag}`;
            }
            const nf = rs.triNightFeeds || 0;
            if (nf >= 3) return `✅ 已适应黑夜节奏（3/3）！${tag}`;
            return `目标：黑夜中捕食 3 次，适应黑夜生存节奏（${nf}/3）${tag}`;
          }
          if (rs.triPickedTraits && rs.triPickedTraits.includes("syn_q4_D")) {
            const nc = rs.triNurtureCount || 0;
            if (nc >= 3) return `✅ 已护住 3 代幼体成长（3/3）！${tag}`;
            return `目标：熬过严寒至第 30 回合，护住 3 代幼体成长（${nc}/3）${tag}`;
          }
          return `目标：熬过晚三叠世严寒至第 30 回合，延续族群血脉${tag}`;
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
        const count = (me?.traits || []).length;
        const r = engine.game?.roundNum || 1;
        const rs = engine.runState || {};
        const iconHtml = r >= 22 ? TRI_BAR_ICONS.winter : (isSyn ? (rs.triIsNight ? TRI_BAR_ICONS.night : TRI_BAR_ICONS.day) : TRI_BAR_ICONS.dino);
        return {
          iconKey: r >= 22 ? "tri_winter" : (isSyn ? "tri_night" : "tri_dino"),
          iconHtml,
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
        const triWrong = (retryMode && retryMode.triFirstWrongCp) || (engine.runState && engine.runState.triFirstWrongCp) || null;
        const recommended = (triWrong && eligible.includes(triWrong)) ? triWrong : null;
        const customRetryHtml = eligible.map(key => {
          const label = engine.checkpoints[key].label || key;
          if (key === recommended) {
            return `<button type="button" data-tri-cp="${escapeHtml(key)}" class="sc-lobby-btn-primary px-4 py-2 rounded-xl text-xs sm:text-sm">${escapeHtml(label)}（推荐）</button>`;
          }
          return `<button type="button" data-tri-cp="${escapeHtml(key)}" class="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sky-100 text-xs transition">${escapeHtml(label)}</button>`;
        }).join("");
        return {
          scene: "tri_fossil",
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
            const we = level.storyEvents && level.storyEvents.wrongExplainers && level.storyEvents.wrongExplainers[opt.traitId];
            allChoices.push({
              id,
              key: `${qKey.slice(1)}${opt.key}`,
              label: opt.name,
              deathTitle: (we && we.title) || opt.resultTitle || opt.name,
              unlocked: savedChoices.includes(id)
            });
          }
        }
        const collected = allChoices.filter(c => c.unlocked);
        return {
          attempts: ch.attempts,
          cleared: ch.cleared,
          allChoices,
          collected,
          totalChoices: allChoices.length,
          choiceTitle: `${level.chapterName} 错误选项图鉴`,
          choiceCountLabel: "已解锁错误选项",
          notesTitle: isSyn ? "三叠纪合弓纲演化观察笔记" : "三叠纪蜥形纲演化观察笔记",
          notes: (level.archiveNotes || []).map(item => ({
            title: item.title,
            unlocked: (ch.notes || []).includes(item.id),
            text: item.text
          })),
          traitHint: isSyn
            ? "完成三叠纪合弓纲暗夜共存通关可永久记录哺乳形类奠基特征。"
            : "完成三叠纪蜥形纲逼退波斯特鳄通关可永久记录早期恐龙奠基特征。",
          traits: ch.cleared
            ? [
                "脊椎", "次生颌", "颌齿", "髓鞘", "成对鼻孔", "颈关节雏形",
                "三对半规管", "高效肾脏", "原始肺", "承重四肢", "登陆",
                "唾液腺与肌肉舌", "角质鳞片", "双循环心脏", "羊膜卵",
                isSyn ? "单下颞颥孔" : "双颞颥孔",
                ...(isSyn
                  ? ["分化齿列", "骨质次生腭", "触须与穴居", "致密毛发与内温恒温", "三听小骨中耳", "肌肉膈膜与直立轻躯", "泌乳育幼与亲代守巢"]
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
