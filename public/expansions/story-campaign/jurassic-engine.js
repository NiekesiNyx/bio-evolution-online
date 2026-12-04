// ============================================================================
// 《竞生岛》单机剧情扩展包 第八关（侏罗纪双分支共用引擎）
// 路径：public/expansions/story-campaign/jurassic-engine.js
// 严格零侵入插件化：不修改 campaign-core.js / campaign-shared.js / main.js
// ============================================================================

(function (global) {
  "use strict";

  const Shared = global.StoryCampaignShared;
  const StoryCampaign = global.StoryCampaign;
  const mamLevel = global.JURASSIC_MAMMAL_LEVEL;
  const dinLevel = global.JURASSIC_DINOSAUR_LEVEL;
  if (!Shared || !StoryCampaign || !mamLevel || !dinLevel) return;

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

  function ensureJurBgm() {
    if (global.Sound && typeof global.Sound.setBgmTrack === "function" && global.Sound.currentTrackKey !== "jurassic") {
      global.Sound.setBgmTrack("jurassic", { fromGesture: true });
    }
  }

  function warmJurAssets(level, portraits) {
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
      global.Sound.preloadBgm("jurassic");
    }
  }

  // 侏罗纪全物种开场与新角色入场专属介绍特征（每物种各两项，仅作角色卡展示）
  const JUR_SPECIES_CALLOUT_TRAITS = {
    "侏罗纪吸虫": ["【口腹双吸盘】", "【多宿主复杂生活史】"],
    "永川龙": ["【颌部锯齿刀刃】", "【领地巡游步态】"],
    "摩尔根兽": ["【三听小骨中耳】", "【夜间恒温代谢】"],
    "中华侏罗兽": ["【树栖对握前肢】", "【灵巧夜视感官】"],
    "蜀龙": ["【尾锤防御骨结】", "【高冠匙形食叶齿】"],
    "狸尾兽": ["【扁平鳞状泳尾】", "【防水针毛护层】"],
    "侏罗纪古蝉": ["【刺吸式韧性口器】", "【季节性若虫蛰伏】"],
    "银杏": ["【扇形二裂叶脉】", "【厚肉质种皮球果】"],
    "苏铁": ["【羽状革质硬叶】", "【顶生大孢子叶球】"],
    "松柏": ["【针状抗蒸腾叶】", "【木质鳞片球果】"],
    "双脊龙": ["【双冠头嵴】", "【窄长抓握吻部】"],
    "异特龙": ["【宽幅劈砍颅骨】", "【强壮三指猎爪】"],
    "腔骨龙": ["【中空含气骨骼】", "【原始丝状体羽】"],
    "赫氏近鸟龙": ["【黑白带状正羽】", "【轻巧四翼滑翔】"],
    "始祖鸟": ["【不对称飞羽】", "【弹性愈合叉骨】"],
    "角鼻龙": ["【骨质刃状鼻角】", "【修长锯齿上颌齿】"],
    "弯龙": ["【弹性肌腱后肢】", "【集群警觉奔跑】"],
    "早期剑龙": ["【背部骨质剑板】", "【四枚尾部骨刺】"],
    "喙嘴龙": ["【加长第四指翼膜】", "【长尾菱形舵叶】"],
    "本内苏铁": ["【簇生羽状硬叶】", "【木质球果苞片】"],
    "真蕨": ["【卷曲嫩叶芽】", "【羽裂孢子叶】"]
  };

  function buildJurCalloutItem(p, customBadge) {
    const roleMap = { parasite: "寄生虫", carnivore: "食肉动物", herbivore: "食草动物", plant: "植物" };
    const badge = customBadge || (p.isSelf ? "你（玩家）" : (roleMap[p.roleId] || p.role || "林间居民"));
    const traits = JUR_SPECIES_CALLOUT_TRAITS[p.species] || JUR_SPECIES_CALLOUT_TRAITS[p.name] || ["【侏罗纪演化构型】", "【林间生境适应】"];
    return {
      pid: p.pid,
      badge,
      title: `${p.emoji || ""} ${p.name}`,
      traits,
      desc: p.talent || `${p.name}正栖息在侏罗纪森林与河谷之中。`
    };
  }

  const GameIds = global.GameIds;
  const isPlant = (p) => GameIds ? GameIds.isPlant(p) : (p && p.roleId === "plant");
  const isHerbivore = (p) => GameIds ? GameIds.isHerbivore(p) : (p && p.roleId === "herbivore");
  const isCarnivore = (p) => GameIds ? GameIds.isCarnivore(p) : (p && p.roleId === "carnivore");
  const isParasite = (p) => GameIds ? GameIds.isParasite(p) : (p && p.roleId === "parasite");

  const CP_ORDER = ["choice1", "choice2", "choice3", "choice4"];

  const JUR_LOST_TRAITS = {
    jurassic_mammal: ["羊膜卵"],
    jurassic_dinosaur: []
  };

  const JUR_EGG_GUIDES = {
    jurassic_mammal: [
      { title: "精装地下室喜提泳池", how: "第 1 次抉择选择【深层掘穴扩爪】并因地面积水或踩踏淘汰。" },
      { title: "主动下锅给房客加餐", how: "第 1 次抉择选择【半水生蹼爪泳尾】潜入溪流后被水媒吸虫拖垮淘汰。" },
      { title: "穿着防弹衣跑马拉松", how: "第 1 次抉择选择【角质硬甲重皮】后在林下踩踏与吸虫夹击中淘汰。" },
      { title: "保安集体请了年假", how: "第 2 次抉择选择非【高效适应性免疫】的任意一项并在后续淘汰。" },
      { title: "对着满桌硬菜下不去嘴", how: "第 3 次抉择选择非【磨楔齿】的任意一项并在干季/雨季交替中淘汰。" },
      { title: "老家门锁忘了换", how: "第 4 次抉择选择非【早期胎盘与体内孕育】的任意一项并在后续淘汰。" },
      { title: "走着走着天黑了", how: "未完成树冠上树前在地面迁徙或活动时触发永川龙/蜀龙踩踏致死。" },
      { title: "移动无偿献血车", how: "未能及时迁徙或阻断寄生，被侏罗纪吸虫持续吸食至血量归零。" },
      { title: "给九米房东上门催租", how: "主动多次挑衅地面大型肉食恐龙永川龙，遭其全力反击致死。" },
      { title: "路边摊吃出了永久房客", how: "在湿热雨季贪吃携带囊蚴的侏罗纪古蝉，触发体内永久定居寄生致死。" },
      { title: "差一口气就赢了，偏偏响铃了", how: "存活至第 26 回合结束，但仍未能令侏罗纪吸虫出局。" },
      { title: "新手村都没走出去", how: "在早中侏罗世阶段未能稳住进食与血线底线即提前出局。" },
      { title: "光顾着躲猫猫，忘了干饭", how: "连续 2 回合未成功进食，在回合末因高代谢饥饿扣血致死。" }
    ],
    jurassic_dinosaur: [
      { title: "明明考了98分，同桌考了100", how: "第 1 次抉择选 B 演进为角鼻龙并顺势打完中盘，在晚侏罗世与异特龙的重创竞争中力竭战死。" },
      { title: "熬成了河谷钉子户，但地契归别人", how: "走角鼻龙路线硬撑至第 22 回合结束，仍未能将异特龙淘汰出河谷。" },
      { title: "大老板还没来，先被保安劝退", how: "选入角鼻龙路线后，第 10 回合结束时自身血量低于 3.5 点，或 R5–R10 与双脊龙竞争不足 2 次。" },
      { title: "给自己焊了一身防盗门", how: "第 1 次抉择选择【背侧密集骨板】，在中盘争夺中淘汰。" },
      { title: "退潮了才发现没穿泳裤", how: "第 1 次抉择选择【深水桨尾转向】，在河谷水位下降后淘汰。" },
      { title: "颜值拉满，战力为零", how: "赫氏近鸟龙第 2 次抉择选择【颈尾炫彩长鬃羽】并在后续淘汰。" },
      { title: "爬树冠军，落地成盒", how: "赫氏近鸟龙第 2 次抉择选择【轻捷裸肢攀援】并在后续淘汰。" },
      { title: "cosplay 豪猪失败", how: "赫氏近鸟龙第 2 次抉择选择【背尾硬化羽棘】并在后续淘汰。" },
      { title: "风一吹就表演原地托马斯", how: "第 3 次抉择选择【宽幅对称羽衣】并在后续淘汰。" },
      { title: "把自己挂成了树上风铃", how: "第 3 次抉择选择【弯钩倒挂伏击爪】并在后续淘汰。" },
      { title: "起飞挺帅，就是忘了装方向盘", how: "第 3 次抉择选择【极简短尾减重】并在后续淘汰。" },
      { title: "买了个漏气的充气滑翔伞", how: "始祖鸟第 4 次抉择选择【单指宽幅皮膜翼】并在空域争夺中淘汰。" },
      { title: "铅球试图参加跳高比赛", how: "始祖鸟第 4 次抉择选择【强骨重翼俯冲】并在空域争夺中淘汰。" },
      { title: "永远只在往下掉的电梯", how: "始祖鸟第 4 次抉择选择【高枝隐蔽滑降】并在空域争夺中淘汰。" },
      { title: "核桃夹子追不上外卖小哥", how: "角鼻龙第 2 次抉择选择【短吻钝齿碎骨颌】并在中盘淘汰。" },
      { title: "抄暴龙作业抄早了八千万年", how: "角鼻龙第 2 次抉择选择【极简双指前肢】并在中盘淘汰。" },
      { title: "跑车非要改成压路机", how: "角鼻龙第 2 次抉择选择【低伏贴地步态】并在中盘淘汰。" },
      { title: "自带移动桑拿房", how: "角鼻龙第 3 次抉择选择【重装背甲护躯】并在中后期淘汰。" },
      { title: "转弯半径堪比集装箱货轮", how: "角鼻龙第 3 次抉择选择【刚性短尾突刺】并在中后期淘汰。" },
      { title: "指望捡漏发家致富", how: "角鼻龙第 3 次抉择选择【纯食腐低耗转向】并在中后期淘汰。" },
      { title: "主动搬去郊区喝西北风", how: "角鼻龙第 4 次抉择选择【河滩迂回游走】并在后期淘汰。" },
      { title: "非要和带刺仙人掌碰一碰", how: "角鼻龙第 4 次抉择选择【破甲重颚强攻】并在后期淘汰。" },
      { title: "试图靠省电模式熬死老板", how: "角鼻龙第 4 次抉择选择【节律低耗静候】并在后期淘汰。" },
      { title: "羽量级选手硬闯重量级擂台", how: "走赫氏近鸟龙或始祖鸟正路时，在第 11 回合后主动向地面异特龙发起重创竞争并战死。" },
      { title: "拿了飞行驾照，全程没敢上高速", how: "始祖鸟路线四轮全对并存活至第 22 回合结束，但未能将空域守门员喙嘴龙驱逐出局。" },
      { title: "摸了一下不该摸的尾巴", how: "反复捕食高防早期剑龙，被其尾部四枚骨刺反伤带走。" },
      { title: "还没进正片就领了盒饭", how: "前期在河谷起步阶段未能站稳脚跟即提前出局。" },
      { title: "忙着仰望星空，忘了低头找饭", how: "连续 2 回合未成功进食，在回合末因饥饿扣血致死。" }
    ]
  };

  // 为每个新增侏罗纪进化特征配备专属 SVG 图标
  const JUR_TRAIT_ICONS = {
    jur_m_q1_A: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M6 18c3-8 7-12 12-12s9 4 12 12z" fill="#57534e" stroke="#fde68a" stroke-width="1.2"/><path d="M12 18l3-5M18 18v-6M24 18l-3-5" stroke="#fef3c7" stroke-width="1.3" stroke-linecap="round"/></svg>`,
    jur_m_q1_B: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M4 15c5-2 9 2 14 0s9 2 14 0" fill="none" stroke="#7dd3fc" stroke-width="1.5" stroke-linecap="round"/><path d="M10 12c4-5 12-5 16 0z" fill="#0d9488" stroke="#99f6e4" stroke-width="1.1"/></svg>`,
    jur_m_q1_C: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M7 18c4-6 9-10 21-13" fill="none" stroke="#34d399" stroke-width="2" stroke-linecap="round"/><path d="M14 13l5-1.5M17 10l5-1.5M11 16l5-1.5" stroke="#fde68a" stroke-width="1.3" stroke-linecap="round"/></svg>`,
    jur_m_q1_D: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M18 3l11 4v5.5c0 4-5 6.5-11 8-6-1.5-11-4-11-8V7z" fill="#78716c" stroke="#fde68a" stroke-width="1.2"/><path d="M11 10h14M13 14h10" stroke="#fef3c7" stroke-width="1"/></svg>`,
    jur_m_q2_A: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M22 4a7 7 0 1 0 6 11 6 6 0 0 1-6-11z" fill="#7dd3fc" stroke="#e0f2fe" stroke-width="1.1"/></svg>`,
    jur_m_q2_B: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><circle cx="18" cy="11" r="7.5" fill="#065f46" stroke="#34d399" stroke-width="1.2"/><path d="M18 7v8M14 11h8" stroke="#fef3c7" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    jur_m_q2_C: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M7 8c6 4 16 4 22 0M7 14c6 4 16 4 22 0" fill="none" stroke="#fde68a" stroke-width="1.6" stroke-linecap="round"/><circle cx="13" cy="8" r="1.4" fill="#fca5a5"/><circle cx="23" cy="14" r="1.4" fill="#fca5a5"/></svg>`,
    jur_m_q2_D: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M6 11h22" stroke="#fca5a5" stroke-width="2" stroke-linecap="round"/><path d="M23 6l6 5-6 5" fill="none" stroke="#fde68a" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    jur_m_q3_A: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M6 7h24" stroke="#fde68a" stroke-width="1.4"/><path d="M8 7l3 10 3-10M15 7l3 11 3-11M22 7l3 10 3-10" fill="#fef3c7" stroke="#b45309" stroke-width="1"/></svg>`,
    jur_m_q3_B: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><rect x="7" y="7" width="22" height="8" rx="3" fill="#fef3c7" stroke="#78716c" stroke-width="1.2"/><path d="M13 7v8M18 7v8M23 7v8" stroke="#92400e" stroke-width="1.1"/></svg>`,
    jur_m_q3_C: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M7 14l21-7-6 10z" fill="#d97706" stroke="#fde68a" stroke-width="1.2"/></svg>`,
    jur_m_q3_D: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M6 8l4 8 4-7 4 7 4-8" fill="#fef3c7" stroke="#b45309" stroke-width="1.1"/><circle cx="27" cy="13" r="3.5" fill="#34d399" stroke="#a7f3d0" stroke-width="1.1"/></svg>`,
    jur_m_q4_A: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><ellipse cx="12" cy="12" rx="4" ry="5.5" fill="#fef3c7" stroke="#b45309" stroke-width="1.1"/><ellipse cx="24" cy="12" rx="4" ry="5.5" fill="#fef3c7" stroke="#b45309" stroke-width="1.1"/></svg>`,
    jur_m_q4_B: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M6 18c4-8 20-8 24 0z" fill="#78350f" stroke="#fde68a" stroke-width="1.2"/><path d="M18 6v5" stroke="#fca5a5" stroke-width="1.4" stroke-linecap="round"/></svg>`,
    jur_m_q4_C: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M18 19s-9-5-9-11a4.5 4.5 0 0 1 9-2.2A4.5 4.5 0 0 1 27 8c0 6-9 11-9 11z" fill="#be123c" stroke="#fda4af" stroke-width="1.2"/><circle cx="18" cy="10.5" r="2.4" fill="#fef3c7"/></svg>`,
    jur_m_q4_D: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><circle cx="18" cy="11" r="7.5" fill="#44403c" stroke="#fde68a" stroke-width="1.2"/><path d="M13 11h10M18 6v10" stroke="#fef3c7" stroke-width="1.2"/></svg>`,
    jur_d_q1_A: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><polygon points="18,3 28,7 28,15 18,19 8,15 8,7" fill="#78716c" stroke="#fde68a" stroke-width="1.2"/></svg>`,
    jur_d_q1_B: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M6 14l6-8 8 4 9-5-3 12H6z" fill="#b45309" stroke="#fde68a" stroke-width="1.2"/><path d="M12 10l2.5 4M20 10l2.5 4" stroke="#fef3c7" stroke-width="1.3" stroke-linecap="round"/></svg>`,
    jur_d_q1_C: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M27 3C16 4 9 10 7 19c9-2 17-7 20-16z" fill="#0d9488" stroke="#99f6e4" stroke-width="1.2"/><path d="M7 19L21 9" stroke="#fef3c7" stroke-width="1.3" stroke-linecap="round"/></svg>`,
    jur_d_q1_D: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M5 11c7-5 15-5 22 0-7 5-15 5-22 0z" fill="#0284c7" stroke="#7dd3fc" stroke-width="1.2"/><path d="M27 11l5-4v8z" fill="#38bdf8"/></svg>`,
    jur_d_q2_A: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M9 18c3-7 8-11 18-13M14 18c3-5 7-8 13-10" fill="none" stroke="#f59e0b" stroke-width="1.8" stroke-linecap="round"/><circle cx="24" cy="7" r="2" fill="#fda4af"/></svg>`,
    jur_d_q2_B: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><circle cx="18" cy="11" r="5.5" fill="#78716c" stroke="#fde68a" stroke-width="1.2"/><path d="M18 2v4M18 16v4" stroke="#fef3c7" stroke-width="1.4"/></svg>`,
    jur_d_q2_C: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M7 17l6-11 5 8 6-10 5 13z" fill="#57534e" stroke="#fde68a" stroke-width="1.2"/></svg>`,
    jur_d_q2_D: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M5 13c7-8 19-8 26 0-7 4-19 4-26 0z" fill="#d97706" stroke="#fef3c7" stroke-width="1.2"/><path d="M9 15c6-3 12-3 18 0" fill="none" stroke="#fde68a" stroke-width="1.1"/></svg>`,
    jur_d_q3_A: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M6 11h24" stroke="#fde68a" stroke-width="1.6"/><path d="M18 4v14" stroke="#7dd3fc" stroke-width="1.6"/></svg>`,
    jur_d_q3_B: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M29 3C16 4 8 10 6 19c10-2 19-7 23-16z" fill="#b45309" stroke="#fde68a" stroke-width="1.2"/><path d="M12 16l12-8M9 12l7-1" stroke="#fef3c7" stroke-width="1.2" stroke-linecap="round"/></svg>`,
    jur_d_q3_C: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M10 5c0 7 6 12 16 12M16 5c0 5 4 8 10 8" fill="none" stroke="#fde68a" stroke-width="1.6" stroke-linecap="round"/></svg>`,
    jur_d_q3_D: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M6 16c9-6 15-6 24-9" fill="none" stroke="#ecd29a" stroke-width="2.4" stroke-linecap="round"/></svg>`,
    jur_d_q4_A: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M5 15L18 4l13 11-13-3.5L5 15z" fill="#7c2d12" stroke="#fca5a5" stroke-width="1.2"/></svg>`,
    jur_d_q4_B: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M18 4v14M11 12l7 6 7-6" fill="none" stroke="#7dd3fc" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    jur_d_q4_C: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M4 13c5-6 9-6 14 0 5-6 9-6 14 0" fill="none" stroke="#fef3c7" stroke-width="2" stroke-linecap="round"/><path d="M9 17c5-2.5 13-2.5 18 0" fill="none" stroke="#34d399" stroke-width="1.4" stroke-linecap="round"/></svg>`,
    jur_d_q4_D: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M8 17l10-11 10 11z" fill="#57534e" stroke="#fde68a" stroke-width="1.2"/></svg>`,
    jur_c_q2_A: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><rect x="8" y="6" width="20" height="10" rx="2" fill="#78716c" stroke="#fde68a" stroke-width="1.2"/></svg>`,
    jur_c_q2_B: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M7 6l6 11 5-9 5 9 6-11z" fill="#fef3c7" stroke="#b45309" stroke-width="1.1"/></svg>`,
    jur_c_q2_C: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M13 18l4-13M23 18l-4-13" stroke="#fde68a" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    jur_c_q2_D: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M6 16h24l-5-6H11l-5 6z" fill="#44403c" stroke="#d6d3d1" stroke-width="1.2"/></svg>`,
    jur_c_q3_A: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M18 3l11 4v5.5c0 4-5 6.5-11 8-6-1.5-11-4-11-8V7z" fill="#57534e" stroke="#fde68a" stroke-width="1.2"/></svg>`,
    jur_c_q3_B: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M6 11h23M23 7l6 4-6 4" fill="none" stroke="#fde68a" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    jur_c_q3_C: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M18 3l5 7H13l5-7z" fill="#fde68a" stroke="#b45309" stroke-width="1.1"/><path d="M8 18l10-6 10 6" fill="none" stroke="#fca5a5" stroke-width="1.6" stroke-linecap="round"/></svg>`,
    jur_c_q3_D: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><circle cx="18" cy="11" r="7" fill="#44403c" stroke="#d6d3d1" stroke-width="1.2"/><path d="M13 11h10" stroke="#fde68a" stroke-width="1.4"/></svg>`,
    jur_c_q4_A: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M6 16c6-4 18-4 24 0" fill="none" stroke="#fca5a5" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    jur_c_q4_B: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M9 17l9-12 9 12M13 13h10" fill="none" stroke="#fde68a" stroke-width="1.7" stroke-linecap="round"/></svg>`,
    jur_c_q4_C: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M6 11l6-6 6 4 6-4 6 6-12 8z" fill="#b45309" stroke="#fde68a" stroke-width="1.2"/></svg>`,
    jur_c_q4_D: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><circle cx="18" cy="11" r="7" fill="#1e293b" stroke="#7dd3fc" stroke-width="1.2"/><path d="M18 7v4l4 2" stroke="#fde68a" stroke-width="1.5" stroke-linecap="round"/></svg>`
  };

  [mamLevel, dinLevel].forEach(lvl => {
    Object.values(lvl.choices || {}).forEach(q => {
      (q.options || []).forEach(opt => {
        if (opt.traitId && opt.name && JUR_TRAIT_ICONS[opt.traitId]) {
          JUR_TRAIT_ICONS[opt.name] = JUR_TRAIT_ICONS[opt.traitId];
        }
      });
    });
  });

  const JUR_BAR_ICONS = {
    forest: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M12 3l6 8h-4l5 7H5l5-7H6l6-8z"/><path d="M12 18v3"/></svg>`,
    wing: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M2 13c4-5 7-5 10 0 3-5 6-5 10 0"/></svg>`,
    apex: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M4 15l4-8 4 5 4-5 4 8H4z"/></svg>`
  };

  function fmtHp(v) {
    const n = Math.round((Number(v) || 0) * 10) / 10;
    return Number.isInteger(n) ? String(n) : n.toFixed(1);
  }

  function clampVal(v, lo, hi) {
    return Math.max(lo, Math.min(hi, Math.round(v * 2) / 2));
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

  function injectJurStyleOnce() {
    if (typeof document === "undefined" || !document.head || document.getElementById("sc-jur-style")) return;
    const style = document.createElement("style");
    style.id = "sc-jur-style";
    style.textContent = `
      .sc-jur-body-forest { filter: saturate(1.04); }
      @keyframes scJurScreenShake {
        0%, 100% { transform: translate3d(0, 0, 0); }
        15% { transform: translate3d(-8px, 4px, 0); }
        30% { transform: translate3d(8px, -5px, 0); }
        45% { transform: translate3d(-6px, -3px, 0); }
        60% { transform: translate3d(6px, 4px, 0); }
        75% { transform: translate3d(-4px, 2px, 0); }
      }
      .sc-jur-screen-shake { animation: scJurScreenShake 0.46s cubic-bezier(.36,.07,.19,.97) both; }
      .sc-jur-body-rain { filter: saturate(0.88) brightness(0.95) contrast(1.04); }
      .sc-jur-body-dry { filter: saturate(1.08) sepia(0.08); }
      .sc-jur-body-apex { filter: contrast(1.06) saturate(1.08); }
      .sc-jur-oil-apex .sc-oil-fx-glint {
        background: radial-gradient(circle at 30% 24%, rgba(251, 191, 36, 0.34), transparent 55%), linear-gradient(125deg, transparent 20%, rgba(239, 68, 68, 0.24) 68%, transparent 94%);
      }
      .sc-jur-oil-dawn .sc-oil-fx-glint {
        background: linear-gradient(115deg, rgba(16, 185, 129, 0.22) 0%, transparent 45%, rgba(251, 191, 36, 0.36) 100%);
      }
      .sc-jur-oil-flight .sc-oil-fx-glint {
        background: linear-gradient(115deg, rgba(56, 189, 248, 0.26) 0%, transparent 45%, rgba(251, 191, 36, 0.38) 100%);
      }
      .sc-jur-oil-morph .sc-oil-fx-glint {
        background: linear-gradient(120deg, transparent 15%, rgba(56, 189, 248, 0.36) 50%, transparent 85%);
      }
    `;
    document.head.appendChild(style);
  }

  function setJurBodyTone(toneClass) {
    if (typeof document === "undefined" || !document.body) return;
    document.body.classList.remove("sc-jur-body-forest", "sc-jur-body-rain", "sc-jur-body-dry", "sc-jur-body-apex");
    if (toneClass) document.body.classList.add(toneClass);
  }

  function triggerJurScreenShake() {
    if (typeof document === "undefined") return;
    const host = document.getElementById("landscape-shell") || document.body;
    if (!host) return;
    host.classList.remove("sc-jur-screen-shake");
    void host.offsetWidth;
    host.classList.add("sc-jur-screen-shake");
    setTimeout(() => host.classList.remove("sc-jur-screen-shake"), 500);
  }

  function clearJurFxOverlays() {
    if (typeof document === "undefined") return;
    document.querySelectorAll(".sc-jur-fx-overlay").forEach(el => el.remove());
  }

  function isJurBranchUnlocked(ledger, branch) {
    const reqId = branch === "mammal" ? "triassic_synapsid" : "triassic_sauropsid";
    const ch = getChapterLedger(ledger, reqId);
    return Boolean(ch && ch.cleared);
  }

  // --------------------------------------------------------------------------
  // 零侵入增强 1：大厅侏罗纪双分支并排展示 + 前置三叠纪通关解锁检查
  // --------------------------------------------------------------------------
  if (!StoryCampaign._jurLobbyPatched && typeof StoryCampaign._refreshLobbyChapters === "function") {
    const origRefresh = StoryCampaign._refreshLobbyChapters;
    StoryCampaign._jurLobbyPatched = true;
    StoryCampaign._refreshLobbyChapters = function () {
      origRefresh.call(this);
      if (typeof document === "undefined") return;
      injectJurStyleOnce();
      const mamBtn = document.getElementById("btn-start-jurassic_mammal-story");
      const dinBtn = document.getElementById("btn-start-jurassic_dinosaur-story");
      if (!mamBtn || !dinBtn) return;

      const mamLi = mamBtn.closest("li");
      const dinLi = dinBtn.closest("li");
      if (!mamLi || !dinLi) return;

      const mamUnlocked = isJurBranchUnlocked(this.ledger, "mammal");
      const dinUnlocked = isJurBranchUnlocked(this.ledger, "dinosaur");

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
              ${buildSceneHtml("jur_forest")}
              <div class="sc-cinema-body">
                <div class="text-[11px] tracking-[0.14em] text-amber-300">侏罗纪分支尚未解锁</div>
                <h2 class="text-lg sm:text-xl text-[#fff5dd] font-serif-title mt-1">需先通关第七关三叠纪${escapeHtml(reqName)}</h2>
                <p class="mt-2.5 text-xs sm:text-sm text-[#e6f0ed] leading-relaxed">完成第七关三叠纪${escapeHtml(reqName)}后，第八关侏罗纪对应支线将自动解锁。</p>
              </div>
              <div class="sc-cinema-footer flex items-center justify-end">
                <button type="button" id="sc-jur-lock-ok" class="sc-lobby-btn-primary px-5 py-2 rounded-xl text-sm">知道了</button>
              </div>
            </div>
          `);
          const ok = document.getElementById("sc-jur-lock-ok");
          if (ok) ok.onclick = () => { safeSound("click"); this._hideCinema(); };
        });
      };

      applyLock(mamBtn, mamUnlocked, "合弓纲线");
      applyLock(dinBtn, dinUnlocked, "蜥形纲线");

      const rowLi = document.createElement("li");
      rowLi.className = "sc-perm-branch-row";
      const cellA = document.createElement("div");
      cellA.className = "sc-perm-branch-cell";
      const cellB = document.createElement("div");
      cellB.className = "sc-perm-branch-cell";
      cellA.appendChild(mamLi.firstElementChild);
      cellB.appendChild(dinLi.firstElementChild);
      rowLi.appendChild(cellA);
      rowLi.appendChild(cellB);
      mamLi.parentNode.insertBefore(rowLi, mamLi);
      mamLi.remove();
      dinLi.remove();
    };
  }

  // --------------------------------------------------------------------------
  // 零侵入增强 2：演化作弊手册追加侏罗纪双分支攻略（胜率以最新模拟为准）
  // --------------------------------------------------------------------------
  if (!StoryCampaign._jurCheatPatched && typeof StoryCampaign._getCheatGuideChapters === "function") {
    const origCheat = StoryCampaign._getCheatGuideChapters;
    StoryCampaign._jurCheatPatched = true;
    StoryCampaign._getCheatGuideChapters = function () {
      const baseList = origCheat.call(this) || [];
      if (baseList.some(c => c.id === "jurassic_mammal")) return baseList;
      return [
        ...baseList,
        {
          id: "jurassic_mammal",
          era: "侏罗纪 · 201–145 Ma",
          title: "第八关：侏罗纪森林 · 哺乳线",
          choices: [
            { q: "第 1 次抉择（第 5 回合）· 生态位攀登", a: "正史选【C. 树栖抓握与平衡尾】。" },
            { q: "第 2 次抉择（第 11 回合）· 抗寄生防线", a: "正史选【B. 高效适应性免疫】。" },
            { q: "第 3 次抉择（第 15 回合）· 齿列与食性革新", a: "正史选【D. 磨楔齿】。" },
            { q: "第 4 次抉择（第 19 回合）· 生殖方式跃迁", a: "正史选【C. 早期胎盘与体内孕育】。" }
          ],
          strategy: "前期（R1–R4）：本关不提供自我清洁，稳步捕食古蝉 2 次（可借助潜行伏击稳健续航）并在第 5 回合末保持血量 ≥ 5 点，切忌招惹 1 号位永川龙；第 4 回合成为中间宿主后，仅在血线吃紧时谨慎迁徙以跳过下回合吸虫啃食。\n中期（R5–R14）：上树后迁徙可规避地面踩踏，在 R6–R11 于树冠层主动发动 2 次迁徙避虫；雨季古蝉带囊蚴、干季古蝉潜藏 3 回合，拿到【磨楔齿】后直接啃食 6 号银杏与 8 号松柏洁净球果，彻底不断粮且不染虫。\n后期（R15–R20）：狸尾兽退场并获得【早期胎盘与体内孕育】后，保持零寄生并只吃洁净球果，令 0 号位吸虫生活史断裂直至出局即可通关。",
          simRate: "模拟引擎数据：正史路线（C树栖抓握 + B适应性免疫 + D磨楔齿 + C早期胎盘）配合树冠迁徙与洁净球果断链，胜率约 87%（不用羊膜卵约 62%）；任一抉择选错胜率均为 0%。"
        },
        {
          id: "jurassic_dinosaur",
          era: "侏罗纪 · 201–145 Ma",
          title: "第八关：侏罗纪森林 · 恐龙线",
          choices: [
            { q: "第 1 次抉择（第 4 回合末）· 演化路径分岔", a: "首局先选【B. 强壮颌骨与体型增重】体验角鼻龙线（R5–R10 保持 ≥ 3.5 血并与双脊龙竞争 ≥ 2 次，后续直面异特龙战败），即可永久解锁正史【C. 轻量化长前肢】并一键回溯开启始祖鸟路线。" },
            { q: "第 2 次抉择（第 8 回合末）· 羽翼滑翔分化", a: "正史选【D. 片状正羽滑翔】。" },
            { q: "第 3 次抉择（第 12 回合末）· 动力飞行跃迁", a: "正史选【B. 不对称飞羽与弹性叉骨】（演进为始祖鸟）。" },
            { q: "第 4 次抉择（第 15 回合末）· 空域机动强化", a: "正史选【C. 林冠扑翼机动】。" }
          ],
          strategy: "前期（R1–R4）：稳步捕食 3 号弯龙或 5 号中华侏罗兽（吸虫初始寄生中华侏罗兽），避开带四枚尾刺的 4 号早期剑龙。\n中期（R5–R15）：演化为赫氏近鸟龙与始祖鸟后，优先在 6 号松柏树冠捕虫稳血，避开地面双脊龙与第 11 回合降临的异特龙；终局抉择前 5 号位喙嘴龙自带羊膜卵与高频捕鱼续航，无需急于硬耗。\n后期（R16–R22）：取得【林冠扑翼机动】后空域竞争占优，连续主动与 5 号位喙嘴龙展开空域竞争，在 22 回合结束前将其压至 1.5 血以下驱逐即可通关（通常第 19 回合左右完成）。",
          simRate: "模拟引擎数据（22 回合上限）：始祖鸟正史路线（C长前肢 + D片状正羽 + B不对称飞羽 + C扑翼机动）胜率约 99.7%（平均 19.0 回合通关，不用羊膜卵亦近 100%）；角鼻龙线 R10 阶段过关率 100%，终局面对异特龙胜率 0%；其余 20 个错选路线胜率均为 0%。"
        }
      ];
    };
  }

  // --------------------------------------------------------------------------
  // 零侵入增强 3：演化日志补齐侏罗纪“失去的进化特征”与“🥚 彩蛋解锁方法”
  // --------------------------------------------------------------------------
  function openJurEggGuideWarning(chapterTitle, guideItems, unlockedTitles) {
    const existing = document.getElementById("sc-egg-warn-backdrop");
    if (existing) existing.remove();
    const wrap = document.createElement("div");
    wrap.id = "sc-egg-warn-backdrop";
    wrap.className = "sc-mini-notice-backdrop";
    wrap.innerHTML = `
      <div class="sc-mini-notice-card" role="dialog" aria-modal="true" aria-labelledby="sc-egg-warn-title">
        <div class="text-[11px] tracking-[0.12em] text-amber-300">彩蛋解锁指南</div>
        <h3 id="sc-egg-warn-title" class="text-base text-[#fbf4e4] font-serif-title mt-1">查看「${escapeHtml(chapterTitle)}」彩蛋解锁方法前请稍候</h3>
        <p class="mt-2.5 text-xs sm:text-sm text-[#dfe9e6] leading-relaxed">这里收录了本关全部观察笔记与隐藏彩蛋的触发条件。亲自试错、探索不同演化分支也是乐趣之一，请确认是否继续查看。</p>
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
      openJurEggGuideListModal(chapterTitle, guideItems, unlockedTitles);
    };
  }

  function openJurEggGuideListModal(chapterTitle, guideItems, unlockedTitles) {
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

  if (!StoryCampaign._jurLedgerPatched && typeof StoryCampaign._renderLedger === "function") {
    const origRenderLedger = StoryCampaign._renderLedger;
    StoryCampaign._jurLedgerPatched = true;
    StoryCampaign._renderLedger = function (chapterId, status, toolsOpen) {
      origRenderLedger.call(this, chapterId, status, toolsOpen);
      if (typeof document === "undefined") return;
      if (chapterId !== "jurassic_mammal" && chapterId !== "jurassic_dinosaur") return;
      injectJurStyleOnce();
      const recordEl = document.getElementById("sc-collection-record");
      if (!recordEl) return;
      const ch = Shared.getChapter(chapterId);
      const archive = ch && typeof ch.readArchive === "function" ? ch.readArchive(this.ledger) : {};
      const cleared = Boolean(archive.cleared);
      const attempts = Number(archive.attempts || 0);

      const lostDiv = recordEl.querySelector(".sc-collection-lost-traits");
      if (lostDiv && cleared) {
        const lostList = JUR_LOST_TRAITS[chapterId] || [];
        const pillsHtml = lostList.length
          ? lostList.map(name => `<span class="sc-card-trait-pill sc-lost-trait-pill">${escapeHtml(name)}</span>`).join(" ")
          : `<span class="text-xs text-slate-400">本关无失去的进化特征</span>`;
        lostDiv.innerHTML = `<h4>失去的进化特征</h4>${pillsHtml}`;
      } else if (lostDiv && !cleared && attempts > 0) {
        lostDiv.innerHTML = `<h4>失去的进化特征</h4><span class="sc-card-trait-pill sc-trait-locked" aria-label="未解锁">🔒</span>`;
      }

      const notesHeading = recordEl.querySelector(".sc-ledger-notes-heading");
      const guideItems = JUR_EGG_GUIDES[chapterId] || [];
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
          openJurEggGuideWarning(chapterTitle, guideItems, unlockedTitles);
        };
        notesHeading.appendChild(btn);
      }
    };
  }

  // --------------------------------------------------------------------------
  // 核心辅助方法挂载到 StoryCampaign
  // --------------------------------------------------------------------------

  StoryCampaign._jurGetChapterId = function () {
    return (this.activeChapter && this.activeChapter.id) || this.chapterId || "jurassic_mammal";
  };

  StoryCampaign._jurHydrateCustomFields = function (level) {
    if (!this.game || !Array.isArray(this.game.players)) return;
    (level.roster || []).forEach((src, i) => {
      const p = this.game.players[i];
      if (!p) return;
      p.maxPlantHp = src.maxPlantHp || (isPlant(p) ? 9 : null);
      p.exitLabel = src.exitLabel || null;
      p.traits = Array.isArray(src.traits) ? [...src.traits] : (p.traits || []);
    });
    const para = this.game.players[0];
    if (para) {
      if (level.id === "jurassic_mammal") {
        para.finalHostId = 2;
        para.intermediateHostIds = [];
      } else {
        para.finalHostId = 1;
        para.intermediateHostIds = [5];
      }
    }
  };

  StoryCampaign._jurRecordNote = function (level, noteId) {
    if (!noteId) return;
    const ch = getChapterLedger(this.ledger, level.id);
    if (!Array.isArray(ch.notes)) ch.notes = [];
    if (!ch.notes.includes(noteId)) {
      ch.notes.push(noteId);
      saveLedger(this.ledger);
    }
  };

  StoryCampaign._jurRecordChoice = function (level, choiceId) {
    if (!choiceId) return;
    const ch = getChapterLedger(this.ledger, level.id);
    if (!Array.isArray(ch.choices)) ch.choices = [];
    if (!ch.choices.includes(choiceId)) {
      ch.choices.push(choiceId);
      saveLedger(this.ledger);
    }
  };

  StoryCampaign._jurApplyHp = function (p, delta) {
    if (!p || !p.alive) return 0;
    const cap = isPlant(p) ? (p.maxPlantHp || 9) : (p.maxHp || 6);
    const before = p.hp;
    p.hp = clampVal(p.hp + delta, 0, cap);
    if (p.hp <= 0) {
      p.hp = 0;
      p.alive = false;
      p.deathRound = this.game?.roundNum || 1;
      if (!p.isSelf && !p.exitLabel) p.exitLabel = "已退场";
    }
    return Math.round((p.hp - before) * 2) / 2;
  };

  StoryCampaign._jurCheckAmnioticEgg = async function (level) {
    const me = this.game.players[level.playerPid];
    const rs = this.runState;
    if (!me || !me.alive || rs.jurEggUsed || me.hp > 2 || me.hp <= 0) return false;
    if (me.traits && !me.traits.some(t => (typeof t === "string" ? t === "羊膜卵" : (t && (t.id === "amniotic_egg" || t.name === "羊膜卵"))))) return false;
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
    if (!this.active) return false;
    const pick = res && typeof res === "object" ? (res.value || res.type) : res;
    if (pick === "hatch") {
      rs.jurEggUsed = true;
      const healed = this._jurApplyHp(me, 3);
      this._addLog(`🥚 你在危急时刻孵化了【羊膜卵】，血量回复至 ${fmtHp(me.hp)} 点！`, "good");
      this._emitAction(me.pid, me.pid, "heal", "cross", `孵化 +${fmtHp(healed)}`, "hatch");
      this._pushState(false);
      await this._sleep(380);
      return true;
    }
    return false;
  };

  StoryCampaign._jurCheckAlloAmnioticEgg = async function (level) {
    if (level.id !== "jurassic_dinosaur") return false;
    const allo = this.game && this.game.players && this.game.players[1];
    const rs = this.runState;
    if (!allo || !allo.alive || allo.species !== "异特龙" || rs.jurAlloEggUsed || allo.hp > 3.5) return false;
    rs.jurAlloEggUsed = true;
    const healed = this._jurApplyHp(allo, 3);
    this._addLog(`🥚 异特龙在危急时刻孵化了【羊膜卵】，血量回复 +${fmtHp(healed)} 点至 ${fmtHp(allo.hp)} 点！`, "warn");
    this._emitAction(allo.pid, allo.pid, "heal", "cross", `羊膜卵 +${fmtHp(healed)}`, "hatch");
    this._pushState(false);
    await this._sleep(380);
    if (!rs.jurAlloEggModalShown && level.storyEvents && level.storyEvents.alloAmnioticEggNotice) {
      rs.jurAlloEggModalShown = true;
      await this._jurShowStoryModal(level.storyEvents.alloAmnioticEggNotice);
    }
    return true;
  };

  StoryCampaign._jurPlayFx = function (cls, artUrl, eraText, title, subtitle, durationMs = 2100) {
    if (typeof document === "undefined") return Promise.resolve();
    ensureJurBgm();
    clearJurFxOverlays();
    return new Promise((resolve) => {
      const host = document.getElementById("landscape-shell") || document.body;
      const wrap = document.createElement("div");
      wrap.className = `sc-oil-fx-backdrop sc-jur-fx-overlay ${cls || ""}`;
      wrap.innerHTML = `
        <div class="sc-oil-fx-frame">
          <img class="sc-oil-fx-img sc-oil-fx-zoom-impact" src="${escapeHtml(artUrl || "")}" alt="${escapeHtml(title || "")}">
          <div class="sc-oil-fx-glint"></div>
          <div class="sc-oil-fx-vignette"></div>
          <div class="sc-oil-fx-plaque">
            <div class="sc-oil-fx-era">${escapeHtml(eraText || "")}</div>
            <div class="sc-oil-fx-title">${escapeHtml(title || "")}</div>
            <div class="sc-oil-fx-sub">${escapeHtml(subtitle || "")}</div>
          </div>
        </div>
      `;
      host.appendChild(wrap);
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        wrap.classList.add("is-fading");
        setTimeout(() => {
          wrap.remove();
          resolve();
        }, 280);
      };
      wrap.onclick = finish;
      setTimeout(finish, durationMs);
    });
  };

  StoryCampaign._jurShowStoryModal = async function (ev) {
    if (!ev) return;
    ensureJurBgm();
    if (ev.preDelayMs) await this._sleep(ev.preDelayMs);
    if (!this.active) return;
    return new Promise((resolve) => {
      this._ensureDomScaffold();
      const sciHtml = ev.scienceBody ? `
        <div class="mt-3 p-2.5 rounded-xl bg-emerald-950/50 border border-emerald-400/35">
          <div class="text-xs text-emerald-300">🔬 ${escapeHtml(ev.scienceTitle || "古生物科普")}</div>
          <p class="text-xs text-[#d6ebe2] mt-1 leading-relaxed whitespace-pre-line">${escapeHtml(ev.scienceBody)}</p>
        </div>
      ` : "";
      this._showCinemaHtml(`
        <div class="sc-cinema-stage sc-tri-cinema-scroll">
          ${buildSceneHtml(ev.scene || (this._jurGetChapterId() === "jurassic_mammal" ? "jur_forest" : "jur_valley"))}
          <div class="sc-cinema-body">
            <div class="text-[11px] tracking-[0.14em] text-amber-300">${escapeHtml(ev.badge || "侏罗纪事件")}</div>
            <h2 class="text-lg sm:text-xl text-[#fff5dd] font-serif-title mt-1">${escapeHtml(ev.title || "")}</h2>
            <p class="mt-2.5 text-xs sm:text-sm text-[#e6f0ed] leading-relaxed">${escapeHtml(ev.body || "")}</p>
            ${sciHtml}
          </div>
          <div class="sc-cinema-footer flex items-center justify-end">
            <button type="button" id="sc-jur-story-ok" class="sc-lobby-btn-primary px-5 py-2 rounded-xl text-sm">继续</button>
          </div>
        </div>
      `);
      const ok = document.getElementById("sc-jur-story-ok");
      if (ok) {
        ok.onclick = () => {
          safeSound("click");
          this._hideCinema();
          resolve();
        };
      } else {
        resolve();
      }
    });
  };

  StoryCampaign._jurRunChoice = function (level, qKey) {
    const q = level.choices[qKey];
    if (!q) return Promise.resolve(null);
    ensureJurBgm();
    const rs = this.runState;
    const isMam = level.id === "jurassic_mammal";

    // 保存可返回精确抉择点的存档快照
    if (q.checkpointKey) {
      this.checkpoints[q.checkpointKey] = {
        label: q.checkpointLabel,
        choiceKey: qKey,
        roundNum: this.game.roundNum,
        players: JSON.parse(JSON.stringify(this.game.players)),
        runState: copyRunState(rs),
        currentEvent: this.game.currentEvent,
        currentEventDesc: this.game.currentEventDesc
      };
    }

    return new Promise((resolve) => {
      this._ensureDomScaffold();
      const sceneKey = isMam ? "jur_forest" : "jur_valley";
      const chLedger = getChapterLedger(this.ledger, level.id);
      const birdUnlocked = Boolean(chLedger && (chLedger.birdBranchUnlocked || chLedger.cleared));
      this._showCinemaHtml(`
        <div class="sc-cinema-stage sc-tri-cinema-scroll">
          ${buildSceneHtml(sceneKey)}
          <div class="sc-cinema-body">
            <div class="text-[11px] tracking-[0.14em] text-amber-300">${escapeHtml(q.era)}</div>
            <h2 class="text-lg sm:text-xl text-[#fff5dd] font-serif-title mt-1">${escapeHtml(q.title)}</h2>
            <p class="mt-2 text-xs sm:text-sm text-[#e6f0ed] leading-relaxed">${escapeHtml(q.prompt)}</p>
            <div class="mt-3 grid grid-cols-1 gap-2">
              ${q.options.map(opt => {
                const isLockedBird = (level.id === "jurassic_dinosaur" && qKey === "q1" && opt.key === "C" && !birdUnlocked);
                if (isLockedBird) {
                  return `
                    <button type="button" disabled aria-disabled="true"
                      class="sc-milestone-option text-left opacity-55 cursor-not-allowed">
                      <div class="text-xs sm:text-sm text-slate-300 font-serif-title">${escapeHtml(opt.key)}. 🔒 尚未领悟的演化方向</div>
                    </button>
                  `;
                }
                const highlightUnlocked = (level.id === "jurassic_dinosaur" && qKey === "q1" && opt.key === "C" && birdUnlocked);
                return `
                  <button type="button" data-jur-opt="${escapeHtml(opt.key)}"
                    class="sc-milestone-option text-left ${highlightUnlocked ? "border-emerald-300/65 bg-emerald-950/45 hover:bg-emerald-900/50" : ""}">
                    <div class="text-xs sm:text-sm ${highlightUnlocked ? "text-emerald-200" : "text-amber-200"} font-serif-title">${escapeHtml(opt.key)}. 【${escapeHtml(opt.name)}】${highlightUnlocked ? " · 新领悟" : ""}</div>
                    <div class="text-xs text-[#dfe9e6] mt-1 leading-relaxed">${escapeHtml(opt.desc)}</div>
                  </button>
                `;
              }).join("")}
            </div>
          </div>
        </div>
      `);

      document.querySelectorAll("[data-jur-opt]").forEach(btn => {
        btn.onclick = () => {
          const pickedKey = btn.dataset.jurOpt;
          const opt = q.options.find(o => o.key === pickedKey);
          if (!opt) return;
          safeSound("click");

          rs.jurChoices[qKey] = pickedKey;
          rs.jurPickedTraits.push(opt.traitId);
          this._jurRecordChoice(level, `${qKey}_${pickedKey}`);

          const me = this.game.players[level.playerPid];
          if (me) {
            if (!Array.isArray(me.traits)) me.traits = [];
            if (!me.traits.some(t => (typeof t === "string" ? t === opt.name : (t && (t.id === opt.traitId || t.name === opt.name))))) me.traits.push({ id: opt.traitId, name: opt.name, desc: opt.desc });
            // 记录首个偏离正路的检查点用于推荐重试（角鼻龙支线若在后续子题选偏，则推荐该错选的子题检查点）
            const isCerSub = (level.id === "jurassic_dinosaur" && qKey.startsWith("cer_"));
            if (isCerSub) {
              if (pickedKey !== q.correctKey) {
                rs.jurCeratoSubWrong = true;
                rs.jurFirstWrongCp = q.checkpointKey;
                rs.jurFirstWrongKey = qKey;
                rs.jurFirstWrongOpt = opt.traitId;
              }
            } else if (pickedKey !== q.correctKey && !(level.id === "jurassic_dinosaur" && qKey === "q1" && pickedKey === "B") && !rs.jurFirstWrongCp) {
              rs.jurFirstWrongCp = q.checkpointKey;
              rs.jurFirstWrongKey = qKey;
              rs.jurFirstWrongOpt = opt.traitId;
            }
          }

          // 形态演进与专属规则生效
          this._jurApplyChoiceOutcome(level, qKey, opt);

          const sciHtml = opt.scienceBody ? `
            <div class="mt-3 p-2.5 rounded-xl bg-emerald-950/50 border border-emerald-400/35">
              <div class="text-xs text-emerald-300">🔬 ${escapeHtml(opt.scienceTitle || "古生物科普")}</div>
              <p class="text-xs text-[#d6ebe2] mt-1 leading-relaxed whitespace-pre-line">${escapeHtml(opt.scienceBody)}</p>
            </div>
          ` : "";

          this._showCinemaHtml(`
            <div class="sc-cinema-stage sc-tri-cinema-scroll">
              ${buildSceneHtml(sceneKey)}
              <div class="sc-cinema-body">
                <div class="text-[11px] tracking-[0.14em] text-amber-300">演化特征 【${escapeHtml(opt.name)}】</div>
                <h2 class="text-lg sm:text-xl text-[#fff5dd] font-serif-title mt-1">${escapeHtml(opt.resultTitle)}</h2>
                <p class="mt-2.5 text-xs sm:text-sm text-[#e6f0ed] leading-relaxed">${escapeHtml(opt.resultBody)}</p>
                ${sciHtml}
              </div>
              <div class="sc-cinema-footer flex items-center justify-end">
                <button type="button" id="sc-jur-opt-ok" class="sc-lobby-btn-primary px-5 py-2 rounded-xl text-sm">返回对局</button>
              </div>
            </div>
          `);
          const okBtn = document.getElementById("sc-jur-opt-ok");
          if (okBtn) {
            okBtn.onclick = () => {
              safeSound("click");
              this._hideCinema();
              this._pushState(true);
              resolve(opt);
            };
          } else {
            resolve(opt);
          }
        };
      });
    });
  };

  StoryCampaign._jurApplyChoiceOutcome = function (level, qKey, opt) {
    const me = this.game.players[level.playerPid];
    const rs = this.runState;
    if (!me) return;

    if (level.id === "jurassic_mammal") {
      if (qKey === "q1" && opt.key === "C") {
        rs.jurCanopyUnlocked = true;
        this._addLog("🌳 你演化出【树栖抓握与平衡尾】，迁徙转入树冠层，从此彻底免疫大型恐龙地面踩踏！", "good");
      } else if (qKey === "q2" && opt.key === "B") {
        rs.jurImmunityUpgraded = true;
        rs.jurImmunityLearned = true;
        this._addLog("🛡️ 你演化出【高效适应性免疫】，立即习得免疫抗性且每次被吸虫啃食的清除概率提升至 75%！", "good");
      } else if (qKey === "q3" && opt.key === "D") {
        rs.jurOmnivoreUnlocked = true;
        this._addLog("🌿 你演化出【磨楔齿】，从此可直接啃食 6 号银杏与 8 号松柏的洁净球果种子，无惧干季潜藏与雨季囊蚴！", "good");
      } else if (qKey === "q4" && opt.key === "C") {
        rs.jurPlacentaUnlocked = true;
        rs.jurEggUsed = true;
        // 成为真正真兽类哺乳动物后，正式删除羊膜卵特征
        me.traits = (me.traits || []).filter(t => (typeof t === "string" ? t !== "羊膜卵" : (t && t.id !== "amniotic_egg" && t.name !== "羊膜卵")));
        this._addLog("✨ 你演化出【早期胎盘与体内孕育】并正式褪去【羊膜卵】特征，进入生活史决战期：保持零寄生即可令吸虫持续失血出局！", "good");
      }
      return;
    }

    // 8b 恐龙线
    if (qKey === "q1") {
      if (opt.key === "C") {
        rs.jurDinoPath = "bird";
        me.name = "赫氏近鸟龙";
        me.species = "赫氏近鸟龙";
        me.emoji = "🪶";
        me.talent = "中侏罗世四翼带羽小兽脚类：身轻臂长，退出河谷重装内卷，转向林缘与枝头敏捷捕食。";
        this._addLog("🪶 你演进为【赫氏近鸟龙】，走上轻量化与羽翼突围之路！", "good");
      } else if (opt.key === "B") {
        rs.jurDinoPath = "ceratosaurus";
        me.name = "角鼻龙";
        me.species = "角鼻龙";
        me.emoji = "🦖";
        me.talent = "晚侏罗世中大型陆地掠食者：厚重颅骨配锋利锯齿，陆地捕食与正面威慑极具锋芒。";
        this._addLog("🦖 你演进为【角鼻龙】，在河谷陆地掠食者竞争中锋芒毕露！", "good");
      } else {
        rs.jurDinoPath = "other_wrong";
      }
    } else if (qKey === "q2" && opt.key === "D") {
      rs.jurGlideUnlocked = true;
      this._addLog("🪶 【片状正羽滑翔】让你能在松柏枝头平稳滑翔，大幅避开地面大型掠食者施压！", "good");
    } else if (qKey === "q3" && opt.key === "B") {
      rs.jurAsymWingUnlocked = true;
      me.name = "始祖鸟";
      me.species = "始祖鸟";
      me.emoji = "🦅";
      me.talent = "晚侏罗世早期鸟类：身披不对称飞羽与弹性叉骨，已叩开天空生态位的大门。";
      this._addLog("🦅 你正式演进为【始祖鸟】，掌握空气动力学升力与空中转向控制！", "good");
    } else if (qKey === "q4" && opt.key === "C") {
      rs.jurFlightCombatUnlocked = true;
      this._addLog("🌤️ 【林冠扑翼机动】成型！免疫地面异特龙重创拉扯，与喙嘴龙空域竞争时骰点 +1！", "good");
    } else if (qKey === "cer_q2" && opt.key === "B") {
      rs.jurCeratoTier = 1;
      this._addLog("🦷 【锯齿放血长刃齿】大幅增强陆地捕食与中盘竞争压制！", "good");
    } else if (qKey === "cer_q3" && opt.key === "C") {
      rs.jurCeratoTier = 2;
      this._addLog("🦏 【鼻角威慑与爆发追击】让你成为中晚侏罗世河谷的强力主宰！", "good");
    } else if (qKey === "cer_q4" && opt.key === "C") {
      rs.jurCeratoTier = 3;
      this._addLog("🔥 【深裂颌肌与耐力冲撞】已至极限，准备与异特龙死拼到底！", "good");
    } else if (qKey === "cer_q2" || qKey === "cer_q3" || qKey === "cer_q4") {
      rs.jurCeratoSubWrong = true;
    }
  };

  // --------------------------------------------------------------------------
  // 判定本回合季节状态（8a 哺乳线）
  // --------------------------------------------------------------------------
  function syncJurSeasonState(engine, level) {
    const r = engine.game.roundNum;
    const rs = engine.runState;
    if (level.id === "jurassic_mammal") {
      const rainyRounds = [10, 11, 12, 13, 14, 21, 22, 25, 26];
      const dryRounds = [16, 17, 18, 23, 24];
      rs.jurCicadaInfected = rainyRounds.includes(r);
      rs.jurCicadaDormant = dryRounds.includes(r);
      if (rs.jurCicadaDormant) {
        engine.game.currentEvent = "干季蛰伏期";
        engine.game.currentEventDesc = "古蝉潜藏地下不可捕食，须靠洁净树冠球果渡过";
        setJurBodyTone("sc-jur-body-dry");
      } else if (rs.jurCicadaInfected) {
        engine.game.currentEvent = "湿热雨季";
        engine.game.currentEventDesc = "林间湿热多雨，水汽弥漫，觅食与栖息需格外留心";
        setJurBodyTone("sc-jur-body-rain");
      } else {
        engine.game.currentEvent = r >= 21 ? "生活史决战期" : "侏罗纪温带森林";
        engine.game.currentEventDesc = level.goalShort;
        setJurBodyTone("sc-jur-body-forest");
      }
      return;
    }
    // 8b 恐龙线
    if (r >= 11) {
      engine.game.currentEvent = rs.jurDinoPath === "ceratosaurus" ? "异特龙重创血战" : "双霸主时代";
      engine.game.currentEventDesc = rs.jurDinoPath === "ceratosaurus"
        ? "与异特龙竞争适用重创骰子（-1.5/-1.5 与 -1/-2）"
        : "避开地面异特龙，升空驱逐 5 号位喙嘴龙";
      setJurBodyTone("sc-jur-body-apex");
    } else {
      engine.game.currentEvent = "侏罗纪河谷与林缘";
      engine.game.currentEventDesc = level.goalShort;
      setJurBodyTone("sc-jur-body-forest");
    }
  }

  // --------------------------------------------------------------------------
  // 失败与胜利触发
  // --------------------------------------------------------------------------
  StoryCampaign._jurTriggerFailure = function (level, noteId, customRetry) {
    if (!this.active) return;
    const note = (level.archiveNotes || []).find(n => n.id === noteId) || {
      id: noteId,
      title: "演化中断",
      text: "你在侏罗纪的演化之路戛然而止。",
      hint: ""
    };
    this._jurRecordNote(level, note.id);
    const rs = this.runState || {};
    let extraUnlockText = "";
    const jcUnlock = rs.jurChoices || {};
    const ceratoFirst3Right = (rs.jurDinoPath === "ceratosaurus" && jcUnlock.q1 === "B" && jcUnlock.cer_q2 === "B" && jcUnlock.cer_q3 === "C" && !rs.jurCeratoSubWrong);
    if (level.id === "jurassic_dinosaur" && (note.id === "jd_cerato_runnerup" || note.id === "jd_cerato_margin" || ceratoFirst3Right)) {
      const ch = getChapterLedger(this.ledger, level.id);
      if (!ch.birdBranchUnlocked) {
        ch.birdBranchUnlocked = true;
        saveLedger(this.ledger);
        extraUnlockText = "\n\n✨ 你已亲身领教晚侏罗世陆地赛道的极限内卷！第 1 次抉择全新选项【轻量化长前肢】现已永久解锁，点击下方「返回第 1 次抉择（推荐）」即可直接从第 5 回合开启天空之路。";
      }
    }
    this._showFailureScreen(
      {
        noteId: note.id,
        kicker: note.kicker || "演化中断 · 侏罗纪",
        title: note.title,
        body: (note.text || "") + extraUnlockText,
        hint: note.hint || "",
        scienceTitle: note.scienceTitle || "",
        scienceBody: note.scienceBody || ""
      },
      customRetry || { jurFirstWrongCp: rs.jurFirstWrongCp || null }
    );
  };

  StoryCampaign._jurTriggerVictory = async function (level) {
    if (!this.active) return;
    const ch = getChapterLedger(this.ledger, level.id);
    ch.cleared = true;
    saveLedger(this.ledger);
    if (typeof this._refreshLobbyChapters === "function") this._refreshLobbyChapters();
    const v = level.victory;
    const fxCls = level.id === "jurassic_mammal" ? "sc-jur-oil-dawn" : "sc-jur-oil-flight";
    const fxArt = level.id === "jurassic_mammal" ? level.art.canopyDawn : level.art.firstFlight;
    await this._jurPlayFx(fxCls, fxArt, v.era, v.title, level.chapterSubtitle, 2400);
    if (!this.active) return;

    this._ensureDomScaffold();
    const sciHtml = v.scienceBody ? `
      <div class="mt-3 p-2.5 rounded-xl bg-emerald-950/50 border border-emerald-400/35">
        <div class="text-xs text-emerald-300">🔬 ${escapeHtml(v.scienceTitle || "古生物科普")}</div>
        <p class="text-xs text-[#d6ebe2] mt-1 leading-relaxed whitespace-pre-line">${escapeHtml(v.scienceBody)}</p>
      </div>
    ` : "";
    this._showCinemaHtml(`
      <div class="sc-cinema-stage sc-tri-cinema-scroll">
        ${buildSceneHtml(v.scene)}
        <div class="sc-cinema-body">
          <div class="text-[11px] tracking-[0.14em] text-emerald-300">通关达成 · ${escapeHtml(v.era)}</div>
          <h2 class="text-xl sm:text-2xl text-[#fff5dd] font-serif-title mt-1">${escapeHtml(v.title)}</h2>
          <p class="mt-2.5 text-xs sm:text-sm text-[#e6f0ed] leading-relaxed">${escapeHtml(v.body)}</p>
          ${sciHtml}
        </div>
        <div class="sc-cinema-footer flex flex-wrap items-center justify-end gap-2">
          <button type="button" id="sc-jur-win-ledger" class="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-amber-100 text-xs sm:text-sm transition">查看演化日志</button>
          <button type="button" id="sc-jur-win-lobby" class="sc-lobby-btn-primary px-5 py-2 rounded-xl text-sm">返回战役大厅</button>
        </div>
      </div>
    `);
    const ledgerBtn = document.getElementById("sc-jur-win-ledger");
    const lobbyBtn = document.getElementById("sc-jur-win-lobby");
    if (ledgerBtn) {
      ledgerBtn.onclick = () => {
        safeSound("click");
        this._hideCinema();
        if (typeof this.openLedger === "function") this.openLedger();
      };
    }
    if (lobbyBtn) {
      lobbyBtn.onclick = () => {
        safeSound("click");
        this._hideCinema();
        if (typeof this.exit === "function") this.exit();
      };
    }
  };

  // --------------------------------------------------------------------------
  // 判定玩家死亡对应哪个精确的演化日志 ID
  // --------------------------------------------------------------------------
  StoryCampaign._jurResolveDeathNoteId = function (level, causeTag) {
    const rs = this.runState || {};
    if (level.id === "jurassic_mammal") {
      if (causeTag === "provoke") return "jm_provoke_dino";
      if (rs.jurOralCystInfected && !rs.jurFirstWrongKey) return "jm_rainy_cicada_cyst";
      if (causeTag === "trample") return "jm_trampled";
      if (causeTag === "starve") {
        if (rs.jurFirstWrongKey === "q3") return "jm_q3_wrong";
        return "jm_starve";
      }
      if (rs.jurFirstWrongOpt === "jur_m_q1_A") return "jm_q1_burrow";
      if (rs.jurFirstWrongOpt === "jur_m_q1_B") return "jm_q1_water";
      if (rs.jurFirstWrongOpt === "jur_m_q1_D") return "jm_q1_armor";
      if (rs.jurFirstWrongKey === "q2") return "jm_q2_wrong";
      if (rs.jurFirstWrongKey === "q3") return "jm_q3_wrong";
      if (rs.jurFirstWrongKey === "q4") return "jm_q4_wrong";
      if (causeTag === "parasite") return "jm_drained";
      return "jm_drained";
    }

    // 8b 恐龙线：角鼻龙支线只要子题全对（!jurCeratoSubWrong），无论以何种方式战死/饿死，均统一判定为角鼻龙终局败北并仅返回第 1 题！
    if (rs.jurDinoPath === "ceratosaurus") {
      if (rs.jurCeratoSubWrong && rs.jurFirstWrongOpt) {
        return "jd_" + rs.jurFirstWrongOpt.replace("jur_c_", "cer_");
      }
      return "jd_cerato_runnerup";
    }
    if (causeTag === "stego") return "jd_stego_spike";
    if (causeTag === "allosaurus" && !rs.jurFirstWrongOpt) return "jd_feather_vs_allo";
    if (rs.jurFirstWrongOpt && rs.jurFirstWrongOpt.startsWith("jur_d_")) {
      return "jd_" + rs.jurFirstWrongOpt.replace("jur_d_", "");
    }
    if (causeTag === "starve") return "jd_starve";
    return "jd_stage1_fail";
  };

  // --------------------------------------------------------------------------
  // 完全体寄生虫（侏罗纪吸虫）行动逻辑
  // --------------------------------------------------------------------------
  StoryCampaign._jurRunParasiteTurn = async function (level) {
    const para = this.game.players[0];
    if (!para || !para.alive) return;
    this.game.activePid = 0;
    this._pushState(false);
    const r = this.game.roundNum;
    const rs = this.runState;
    const me = this.game.players[level.playerPid];
    const isMam = level.id === "jurassic_mammal";

    if (!Array.isArray(para.intermediateHostIds)) para.intermediateHostIds = [];

    // 每 3 回合主动宿主转换（R4, R7, R10, R13, R16, R19, R22, R25）
    if (r >= 3 && r % 3 === 0) {
      if (isMam) {
        const yong = this.game.players[1];
        const castor = this.game.players[4];
        if (r === 3) {
          para.finalHostId = 1;
          if (!para.intermediateHostIds.includes(2)) para.intermediateHostIds.push(2);
          this._addLog("🪱 侏罗纪吸虫发动【宿主转换】，将 1 号位永川龙锁定为终宿主，你将沦为中间宿主！", "warn");
          this._emitAction(0, 1, "parasite", "🪱", "终宿主转换", "attack");
        } else {
          if (yong && yong.alive) para.finalHostId = 1;
          // 积极补充中间宿主（若玩家未处于迁徙免疫，且未上树或未升级断链，有概率重新锁定；狸尾兽在场时必被锁定）
          if (castor && castor.alive && !para.intermediateHostIds.includes(4)) {
            para.intermediateHostIds.push(4);
          }
          const playerImmune = (rs.jurMigrateImmuneRounds || 0) > 0;
          const canRelockPlayer = me && me.alive && !playerImmune && !para.intermediateHostIds.includes(2) && (
            !rs.jurCanopyUnlocked ||
            rs.jurFirstWrongOpt === "jur_m_q1_B" ||
            (r <= 11 && (rs.jurParasiteClears || 0) < 2) ||
            (r >= 12 && r < 19 && Math.random() < 0.55) ||
            (r >= 21 && !rs.jurPlacentaUnlocked)
          );
          if (canRelockPlayer) {
            para.intermediateHostIds.push(2);
            this._addLog("🪱 侏罗纪吸虫借森林湿气完成宿主轮换，再次将你锁定为中间宿主！", "warn");
          }
        }
      } else {
        // 8b 恐龙线：吸虫控场——始终把 1 号位（双脊龙/异特龙）设为终宿主并保护，优先把 5 号位中华侏罗兽设为中间宿主（喙嘴龙入场或退场后改寄 3 号位弯龙）
        const apex = this.game.players[1];
        const juramaia = !rs.jurPteroActive ? this.game.players[5] : null;
        const campto = this.game.players[3];
        if (apex && apex.alive) para.finalHostId = 1;
        if (rs.jurPteroActive) {
          para.intermediateHostIds = para.intermediateHostIds.filter(id => id !== 5);
        }
        if (juramaia && juramaia.alive) {
          if (!para.intermediateHostIds.includes(5)) para.intermediateHostIds.push(5);
        } else if (campto && campto.alive && !para.intermediateHostIds.includes(3)) {
          para.intermediateHostIds.push(3);
        }
        this._addLog(`🪱 侏罗纪吸虫完成宿主轮换，稳固终宿主${apex ? apex.name : "大型掠食者"}，持续削弱中间宿主。`, "info");
      }
      this._pushState(false);
      await this._sleep(AI_PARASITE_MS);
    }

    // 8a 选错路线后，所处微生境/生理短板使吸虫尾蚴持续补充，吸虫始终牢牢附着
    if (isMam && rs.jurFirstWrongKey && me && me.alive && !para.intermediateHostIds.includes(2)) {
      para.intermediateHostIds.push(2);
      if (rs.jurFirstWrongOpt === "jur_m_q1_B") {
        this._addLog("🌊 林间水体中吸虫尾蚴密布，你再次经水媒沦为吸虫中间宿主！", "warn");
      } else {
        this._addLog("🪱 潮湿环境中的吸虫尾蚴顺着破绽卷土重来，再次将你锁定为中间宿主！", "warn");
      }
    }

    // 清理已退场的中间宿主
    para.intermediateHostIds = para.intermediateHostIds.filter(pid => {
      const t = this.game.players[pid];
      return t && t.alive;
    });

    // 8a 终局阶段（R19+ 且获得【早期胎盘与体内孕育】且狸尾兽已退场）：若无中间宿主，生活史断裂！
    const castorAlive = isMam && this.game.players[4] && this.game.players[4].alive;
    if (isMam && r >= 21 && rs.jurPlacentaUnlocked && !rs.jurFirstWrongKey && !castorAlive && para.intermediateHostIds.length === 0) {
      this._jurApplyHp(para, -2);
      this._addLog(`💥 失去全部中间宿主，侏罗纪吸虫【生活史断裂】，本回合流失 -2 血（剩余 ${fmtHp(para.hp)}）！`, "good");
      this._emitAction(0, null, "starve", "💔", "生活史断裂-2", "damage");
      this._pushState(false);
      await this._sleep(AI_PARASITE_MS);
      if (!para.alive) {
        this._addLog("🌟 侏罗纪吸虫彻底耗尽血量退出森林，寄生链宣告瓦解！", "good");
        this._pushState(true);
        await this._sleep(650);
        await this._jurTriggerVictory(level);
      }
      return;
    }

    // 优先积极伤害中间宿主
    const biteableInter = para.intermediateHostIds.filter(pid => {
      const t = this.game.players[pid];
      if (!t || !t.alive) return false;
      if (pid === level.playerPid && rs.jurMigrateSkipParasite) return false;
      return true;
    });

    if (biteableInter.length > 0) {
      // 8a 优先咬玩家（作为核心挑战），8b 优先咬中华侏罗兽（喙嘴龙入场后才转咬弯龙）
      let targetPid = biteableInter[0];
      if (isMam && biteableInter.includes(2)) targetPid = 2;
      else if (!isMam) targetPid = (!rs.jurPteroActive && biteableInter.includes(5)) ? 5 : (biteableInter.includes(3) ? 3 : biteableInter[0]);

      const target = this.game.players[targetPid];
      let dmg = 1;
      if (isMam && targetPid === 2 && (rs.jurOralCystInfected || (rs.jurFirstWrongKey && r >= 5))) {
        rs.jurWrongParaHits = (rs.jurWrongParaHits || 0) + 1;
        const ladder = rs.jurOralCystInfected ? [1.5, 2, 3, 4.5] : [1, 1.5, 2, 3, 4.5];
        dmg = ladder[Math.min(ladder.length - 1, rs.jurWrongParaHits - 1)];
      }
      const actualParaLoss = (!isMam && (targetPid === 3 || (targetPid === 5 && !rs.jurPteroActive))) ? Math.min(dmg, Math.max(0, target.hp - 1.5)) : dmg;
      if (actualParaLoss > 0) this._jurApplyHp(target, -actualParaLoss);
      this._jurApplyHp(para, 0.5);
      this._emitPredation(0, targetPid, `吸虫啃食-${fmtHp(dmg)}`, "attack");
      const extraParaReason = (target.isSelf && dmg > 1)
        ? (rs.jurOralCystInfected
          ? "（因经口囊蚴在脏器大量定居，单次寄生消耗加剧）"
          : "（因先前演化短板导致体内抵抗/营养失衡，寄生消耗持续加剧）")
        : "";
      this._addLog(`🪱 侏罗纪吸虫重点啃食中间宿主【${target.name}】（-${fmtHp(dmg)} 血）${extraParaReason}，自身恢复 +0.5 血。`, target.isSelf ? "bad" : "info");
      this._pushState(false);
      await this._sleep(AI_PARASITE_MS);

      if (target.isSelf) {
        rs.jurParasiteDmgTaken = (rs.jurParasiteDmgTaken || 0) + dmg;
        if (!target.alive) {
          this._jurTriggerFailure(level, this._jurResolveDeathNoteId(level, "parasite"));
          return;
        }
        await this._jurCheckAmnioticEgg(level);
        if (!this.active) return;

        // 8a 错选后吸虫首次造成 1.5 点递增伤害时，弹出纯生物学解析弹窗
        if (isMam && rs.jurFirstWrongOpt && dmg >= 1.5 && !rs.jurWrongExplainerShown && level.storyEvents && level.storyEvents.wrongExplainers && level.storyEvents.wrongExplainers[rs.jurFirstWrongOpt]) {
          rs.jurWrongExplainerShown = true;
          await this._sleep(480);
          await this._jurShowStoryModal(level.storyEvents.wrongExplainers[rs.jurFirstWrongOpt]);
          if (!this.active) return;
        }

        // 本体免疫抗性判定：累计受寄生伤害 >= 2 习得（50% 清除；Q2=B 提升至 75%；Q2 选错或 Q1=B 降为 0%）
        if (rs.jurParasiteDmgTaken >= 2 && !rs.jurImmunityLearned) {
          rs.jurImmunityLearned = true;
          this._addLog("🛡️ 累计承受吸虫伤害达到 2 点，你已习得本体【免疫抗性】（每次受啃食有 50% 概率清除体内吸虫）！", "good");
        }
        if (rs.jurImmunityLearned && target.alive) {
          let clearProb = rs.jurImmunityUpgraded ? 0.75 : 0.5;
          if (isMam && (rs.jurFirstWrongKey || rs.jurOralCystInfected)) clearProb = 0;
          if (clearProb > 0 && Math.random() < clearProb) {
            para.intermediateHostIds = para.intermediateHostIds.filter(id => id !== 2);
            rs.jurParasiteClears = (rs.jurParasiteClears || 0) + 1;
            this._addLog(`✨ 【免疫抗性】生效！你成功将体内的侏罗纪吸虫彻底清除（累计化解 ${rs.jurParasiteClears} 次）！`, "good");
            this._emitAction(2, 0, "defense", "🛡️", "免疫清除", "defend");
            this._pushState(false);
            await this._sleep(240);
          }
        }
      }
      return;
    }

    // 若无中间宿主可咬，则检查终宿主（积极保护终宿主：若终宿主血量 <= 2.5，宁可挨饿也不吸死终宿主）
    const defHost = this.game.players[para.finalHostId];
    if (defHost && defHost.alive && defHost.hp > 2.5) {
      if (defHost.isSelf && rs.jurMigrateSkipParasite) {
        this._jurApplyHp(para, -1);
        this._addLog(`🪱 你借迁徙避开了吸虫啃食，侏罗纪吸虫空咬受饥 -1 血（剩余 ${fmtHp(para.hp)}）。`, "good");
      } else {
        this._jurApplyHp(defHost, -0.5);
        this._jurApplyHp(para, 0.5);
        this._emitPredation(0, defHost.pid, "吸虫轻咬-0.5", "attack");
        this._addLog(`🪱 侏罗纪吸虫轻咬终宿主【${defHost.name}】（-0.5 血），刻意护住其血线。`, defHost.isSelf ? "warn" : "info");
        if (defHost.isSelf) {
          rs.jurParasiteDmgTaken = (rs.jurParasiteDmgTaken || 0) + 0.5;
        }
      }
    } else {
      this._jurApplyHp(para, -1);
      this._addLog(`🪱 为保护低血量终宿主且无中间宿主可啃，侏罗纪吸虫饥饿自损 -1 血（剩余 ${fmtHp(para.hp)}）。`, "info");
    }
    this._pushState(false);
    await this._sleep(AI_PARASITE_MS);
  };

  // --------------------------------------------------------------------------
  // 1 号位大型肉食恐龙 AI（8a 永川龙 / 8b 双脊龙 → 异特龙）
  // --------------------------------------------------------------------------
  StoryCampaign._jurRunRivalCarnivoreTurn = async function (level) {
    const rival = this.game.players[1];
    const me = this.game.players[level.playerPid];
    if (!rival || !rival.alive || !me || !me.alive) return;
    this.game.activePid = 1;
    this._pushState(false);
    const r = this.game.roundNum;
    const rs = this.runState;

    // 8a 永川龙：平时专猎 3 号位蜀龙；若已被玩家激怒（挑衅 2 次），则每回合追咬玩家直至死亡！
    if (level.id === "jurassic_mammal") {
      if (rs.jurYongEnraged && me && me.alive) {
        this._jurApplyHp(me, -2);
        this._jurApplyHp(rival, 1);
        this._emitPredation(rival.pid, me.pid, "震怒追咬-2", "attack");
        this._addLog("🦖 已被彻底激怒的永川龙无视其余猎物，张开巨口对你发动了不可防御的追咬（你 -2 血，永川龙 +1 血）！", "dmg");
        this._pushState(false);
        await this._sleep(AI_CARNIVORE_MS);
        if (!me.alive) {
          this._jurTriggerFailure(level, "jm_provoke_dino");
          return;
        }
        await this._jurCheckAmnioticEgg(level);
        return;
      }
      const shuno = this.game.players[3];
      if (shuno && shuno.alive) {
        const roll = Math.random();
        if (roll < 0.30) {
          this._emitAction(shuno.pid, rival.pid, "defense", "shield", "防御成功", "defend");
          this._addLog(`🦖 永川龙突袭 3 号位蜀龙，被蜀龙挥动尾锤成功挡下！`, "info");
        } else {
          const dmg = roll < 0.78 ? 1 : 2;
          this._jurApplyHp(shuno, -dmg);
          this._jurApplyHp(rival, 1);
          this._emitPredation(rival.pid, shuno.pid, `捕食-${dmg}`, "attack");
          this._addLog(`🦖 永川龙捕食蜀龙成功（蜀龙 -${dmg}，永川龙 +1），完全未把树影中的小哺乳动物放在眼里。`, "info");
        }
      } else {
        this._jurApplyHp(rival, 0.5);
        this._addLog("🦖 永川龙在林下巡游觅食，维持着森林顶级掠食者的威压。", "info");
      }
      this._pushState(false);
      await this._sleep(AI_CARNIVORE_MS);

      // 第 2 回合林下巨兽追猎引发地面震荡（让玩家在 Q1 前亲身感受地面踩踏威胁）
      if (r === 2 && !rs.jurFirstTrampleDone && me && me.alive) {
        rs.jurFirstTrampleDone = true;
        triggerJurScreenShake();
        this._jurApplyHp(me, -0.5);
        this._emitAction(me.pid, me.pid, "damage", "warn", "林下震荡-0.5", "env");
        this._addLog("💥 永川龙与蜀龙在林下奔袭掀起剧烈震荡与飞溅泥块，躲避不及的你受创 -0.5 血！", "dmg");
        this._pushState(false);
        await this._sleep(500);
        if (me.alive && level.storyEvents && level.storyEvents.firstGroundTrample) {
          await this._jurShowStoryModal({ ...level.storyEvents.firstGroundTrample, preDelayMs: 360 });
        }
      }
      return;
    }

    // 8b 恐龙线：R1–R16 双脊龙，R17+ 异特龙
    const isAllo = r >= 11;
    const campto = this.game.players[3];
    const stego = this.game.players[4];

    // 场景 A：R11+ 异特龙面对【角鼻龙错路】——9 米顶级霸主量级压制（无锁血、骰点严格 ≤ 6，凭优势投骰、羊膜卵与高成功率捕食自然碾压）
    if (isAllo && rs.jurDinoPath === "ceratosaurus") {
      await this._jurCheckAlloAmnioticEgg(level);
      if (!this.active) return;
      // 若异特龙自身血量偏低（<= 4.5），优先捕食河谷植食恐龙回血休整，绝不盲目自损
      const forceClash = rival.hp > 4.5 && (r >= 13 || (r >= 11 && (r % 2 === 0 || rival.hp >= 5)));
      if (forceClash) {
        if (!rs.jurAlloHeavyDiceModalShown && level.storyEvents && level.storyEvents.alloHeavyDiceNotice) {
          rs.jurAlloHeavyDiceModalShown = true;
          await this._jurShowStoryModal(level.storyEvents.alloHeavyDiceNotice);
          if (!this.active) return;
        }
        if (r >= 16 && !rs.jurAlloSuppressModalShown && level.storyEvents && level.storyEvents.alloSuppressNotice) {
          rs.jurAlloSuppressModalShown = true;
          await this._jurShowStoryModal(level.storyEvents.alloSuppressNotice);
          if (!this.active) return;
        }
        const myRoll = 1 + Math.floor(Math.random() * 6);
        // 优势投骰：投掷两枚六面骰取较高值（严格在 1-6 之间，绝不大于 6）
        const alloRoll = Math.max(1 + Math.floor(Math.random() * 6), 1 + Math.floor(Math.random() * 6));
        let myDmg = 1.5;
        let alloDmg = 0.5;
        let outcome = "平局重创";
        if (myRoll > alloRoll) {
          myDmg = 1;
          alloDmg = 1;
          outcome = "角鼻龙险胜";
        } else if (myRoll < alloRoll) {
          myDmg = 2;
          alloDmg = 0.5;
          outcome = "异特龙碾压";
        }
        // R16+ 旱季收紧：异特龙体型全面压制，确保角鼻龙在终局前力竭战死
        if (r >= 16 && myDmg < 2) myDmg = 2;
        if (r >= 18) myDmg = 2.5;
        if (r >= 19) {
          myDmg = 3;
          rs.jurPendingRepro = false;
        }
        this._jurApplyHp(me, -myDmg);
        this._jurApplyHp(rival, -alloDmg);
        this._emitPredation(rival.pid, me.pid, `重创竞争-${fmtHp(myDmg)}`, "attack");
        this._addLog(`⚔️ 异特龙向你发起巨兽重创竞争（你 ${myRoll} 点 vs 异特龙 ${alloRoll} 点，${outcome}）：你 -${fmtHp(myDmg)} 血，异特龙 -${fmtHp(alloDmg)} 血！`, "bad");
        this._pushState(false);
        await this._sleep(AI_CARNIVORE_MS);
        await this._jurCheckAlloAmnioticEgg(level);
        if (!this.active) return;
        if (!me.alive) {
          this._jurTriggerFailure(level, this._jurResolveDeathNoteId(level, "allosaurus"));
          return;
        }
        await this._jurCheckAmnioticEgg(level);
        return;
      }
    }

    // 场景 B：R17+ 异特龙面对【正路选错无法离地】的玩家（Q1 错项 / Q2 错项 / Q3 错项）
    if (isAllo && rs.jurDinoPath !== "ceratosaurus" && !rs.jurAsymWingUnlocked) {
      this._jurApplyHp(me, -2);
      this._emitPredation(rival.pid, me.pid, "巨兽压制-2", "attack");
      this._addLog("🦖 你未能飞离地面，遭异特龙迎面扑击重创 -2 血！", "bad");
      this._pushState(false);
      await this._sleep(AI_CARNIVORE_MS);
      if (!me.alive) {
        this._jurTriggerFailure(level, this._jurResolveDeathNoteId(level, "allosaurus"));
        return;
      }
      await this._jurCheckAmnioticEgg(level);
      return;
    }

    // 场景 C：常规捕食弯龙，或早中盘双脊龙偶尔压制地面错选玩家
    if (!isAllo && (rs.jurDinoPath === "other_wrong" || rs.jurFirstWrongKey === "q2" || rs.jurCeratoSubWrong) && r >= 7 && Math.random() < 0.72) {
      const dmg = 1.5;
      this._jurApplyHp(me, -dmg);
      this._emitPredation(rival.pid, me.pid, `竞争压制-${fmtHp(dmg)}`, "attack");
      this._addLog(`🦖 双脊龙趁你步伐滞重发动压制（-${fmtHp(dmg)} 血）！`, "bad");
      this._pushState(false);
      await this._sleep(AI_CARNIVORE_MS);
      if (!me.alive) {
        this._jurTriggerFailure(level, this._jurResolveDeathNoteId(level, "rival"));
        return;
      }
      await this._jurCheckAmnioticEgg(level);
      return;
    }

    const prey = (campto && campto.alive) ? campto : (stego && stego.alive ? stego : null);
    if (prey) {
      const blockProb = prey.pid === 4 ? (isAllo ? 0.25 : 0.55) : (isAllo ? 0.05 : 0.25);
      if (Math.random() < blockProb) {
        this._emitAction(prey.pid, rival.pid, "defense", "shield", "防御成功", "defend");
        this._addLog(`🦖 ${rival.name}捕食${prey.name}被对方成功防住。`, "info");
      } else {
        const dmg = isAllo ? 1.5 : 1;
        const healGain = isAllo ? 2 : 1;
        const safeLoss = prey.pid === 3 ? Math.min(dmg, Math.max(0, prey.hp - 1.5)) : dmg;
        if (safeLoss > 0) this._jurApplyHp(prey, -safeLoss);
        this._jurApplyHp(rival, healGain);
        this._emitPredation(rival.pid, prey.pid, `捕食-${fmtHp(dmg)}`, "attack");
        this._addLog(`🦖 ${rival.name}捕食${prey.name}成功（-${fmtHp(dmg)}），自身恢复 +${fmtHp(healGain)} 血。`, "info");
      }
    }
    this._pushState(false);
    await this._sleep(AI_CARNIVORE_MS);
  };

  // --------------------------------------------------------------------------
  // 食草动物与植物（以及 8b 5 号位喙嘴龙）回合逻辑
  // --------------------------------------------------------------------------
  StoryCampaign._jurRunHerbivoresAndPlants = async function (level) {
    const r = this.game.roundNum;
    const rs = this.runState;
    const isMam = level.id === "jurassic_mammal";
    const me = this.game.players[level.playerPid];

    for (const pid of [3, 4, 5]) {
      const h = this.game.players[pid];
      if (!h || !h.alive) continue;
      this.game.activePid = pid;

      // 8b 正路 R17+ 5 号位是空中守门员【喙嘴龙】！
      if (!isMam && pid === 5 && rs.jurPteroActive) {
        // 若玩家第 4 题选错，喙嘴龙将在空域中持续压制玩家至死
        if (rs.jurFirstWrongKey === "q4" && r >= 16 && me && me.alive) {
          this._jurApplyHp(me, -1.5);
          this._emitPredation(5, me.pid, "空域俯冲-1.5", "attack");
          this._addLog("🦅 喙嘴龙抓住你的飞行破绽发动空域压制（-1.5 血）！", "bad");
          this._pushState(false);
          await this._sleep(AI_HERBIVORE_MS);
          if (!me.alive) {
            this._jurTriggerFailure(level, this._jurResolveDeathNoteId(level, "ptero"));
            return;
          }
          await this._jurCheckAmnioticEgg(level);
        } else {
          // 终局抉择前（尚未获得【林冠扑翼机动】），喙嘴龙稳居天空霸主，高频捕鱼回血且具备一次濒危羊膜卵/岩崖休整自救，确保其健康活到终局抉择
          if (!rs.jurFlightCombatUnlocked) {
            if (h.hp <= 2.5 && !rs.jurPteroEggUsed) {
              rs.jurPteroEggUsed = true;
              const healed = this._jurApplyHp(h, 3);
              this._addLog(`🥚 喙嘴龙退回滨海岩崖发动【羊膜卵】储蓄生机并迅速休整，恢复 +${fmtHp(healed)} 血（当前 ${fmtHp(h.hp)} 血）！`, "info");
            } else if (h.hp < 5.5) {
              const gain = h.hp <= 3.5 ? 1.5 : 1;
              this._jurApplyHp(h, gain);
              this._addLog(`🦅 喙嘴龙掠过潟湖水面高效捕鱼，恢复 +${fmtHp(gain)} 血（当前 ${fmtHp(h.hp)} 血）。`, "info");
            }
          } else if (h.hp < 4.5 && Math.random() < 0.20) {
            this._jurApplyHp(h, 0.5);
            this._addLog("🦅 喙嘴龙掠过潟湖水面捕鱼，恢复 +0.5 血。", "info");
          }
        }
        continue;
      }

      // 8a 干季古蝉潜藏，跳过进食但自然保底不灭绝
      if (isMam && pid === 5 && rs.jurCicadaDormant) {
        continue;
      }

      // 8a 狸尾兽在 R14–R17 因吸虫与季节更替逐步虚弱，R18 剧情撤离
      if (isMam && pid === 4 && r >= 14) {
        this._jurApplyHp(h, -0.5);
        if (h.hp <= 1.5) h.hp = 1.5; // 留到 R18 正式撤离剧情
        continue;
      }

      // 常规食草动物啃食植物稳血（避免过早团灭导致食物链崩盘；8b 弯龙为集群食草恐龙，低血时集群补员）
      const plants = [6, 7, 8].map(id => this.game.players[id]).filter(p => p && p.alive && p.hp > 2);
      if (plants.length > 0 && h.hp < 5.5) {
        const pt = plants[Math.floor(Math.random() * plants.length)];
        this._jurApplyHp(pt, -0.5);
        const gain = (!isMam && (pid === 3 || pid === 5)) ? (h.hp <= 2.5 ? 2 : 1.5) : 1;
        this._jurApplyHp(h, gain);
      }
      if (!isMam && pid === 3 && h.hp <= 1.5) {
        this._jurApplyHp(h, 1.5);
      }
    }

    // 植物光合作用回血
    for (const pid of [6, 7, 8]) {
      const pl = this.game.players[pid];
      if (pl && pl.alive) {
        this._jurApplyHp(pl, 1);
      }
    }
    this._pushState(false);
    await this._sleep(AI_PLANT_MS);
  };

  // --------------------------------------------------------------------------
  // 玩家回合交互（严格对齐 campaign-core.js 的 _waitPrompt 协议、无自我清洁、伏击文案、迁徙踩踏）
  // --------------------------------------------------------------------------
  StoryCampaign._jurRunPlayerTurn = async function (level) {
    const me = this.game.players[level.playerPid];
    const rs = this.runState;
    const r = this.game.roundNum;
    const isMam = level.id === "jurassic_mammal";
    if (!me || !me.alive) return { fedThisTurn: false };
    this.game.activePid = me.pid;

    let fedThisTurn = false;
    let skipMainActions = false;
    rs.jurMigrateSkipParasite = false;

    const para = this.game.players[0];
    const isParasitized = Boolean(para && para.alive && (para.finalHostId === 2 || (para.intermediateHostIds || []).includes(2)));
    const canRepro = (rs.jurReproCd || 0) <= 0;
    const canMigrate = (rs.jurMigrateCd || 0) <= 0 && (!isMam || Boolean(rs.jurChoices && rs.jurChoices.q1));

    // 阶段 A：开局抉择（繁殖 / 迁徙 / 进入常规主动操作）
    if (canRepro || canMigrate) {
      const openingOpts = [];
      if (canRepro) {
        openingOpts.push({
          value: "reproduce",
          label: "繁殖（下回合 +2 血）",
          color: "emerald",
          tip: "放弃本回合其余主动操作，下回合开始时回复 2 点血量（2 回合冷却）。"
        });
      }
      if (canMigrate) {
        openingOpts.push({
          value: "migrate",
          label: `🏃 迁徙 (2回合防新寄生${isParasitized ? "+1.5血" : ""})`,
          color: "sky",
          tip: "放弃本回合其余主动操作，未来 2 回合免受寄生虫新锁定；若已被寄生则下回合寄生虫无法捕食你并小幅恢复 1.5 点血量（3 回合冷却）。"
        });
      }
      openingOpts.push({
        value: "skip",
        label: "进入本回合行动",
        color: "default",
        tip: "不执行繁殖或迁徙，进入本回合 3 次主动操作。"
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
      if (!this.active || !me.alive) return { fedThisTurn };

      const startPick = startRes && typeof startRes === "object" ? (startRes.value || startRes.type) : startRes;
      if (startPick === "reproduce" && canRepro) {
        rs.jurPendingRepro = true;
        rs.jurReproCd = 3;
        skipMainActions = true;
        this._addLog("🌱 你选择休整繁殖，下回合开始时将恢复 +2 血量。", "heal");
        this._emitAction(me.pid, me.pid, "heal", "cross", "繁殖 (下回合+2)", "reproduce");
        this._pushState(false);
        await this._sleep(350);
      } else if (startPick === "migrate" && canMigrate) {
        rs.jurMigrateCd = 3;
        skipMainActions = true;
        if (isMam && rs.jurOralCystInfected) {
          // 8a 经口吞下囊蚴定居脏器：即使已上树冠，换境也无法甩脱体内定居成虫
          rs.jurMigrateImmuneRounds = 0;
          rs.jurMigrateSkipParasite = false;
          this._addLog("🧭 你纵身跃向高处树冠试图换境避虫，但随雨季古蝉吞下的囊蚴已在脏器深处定居，体内寄生照旧持续！", "warn");
          this._emitAction(me.pid, me.pid, "damage", "warn", "体内定居", "env");
          this._pushState(false);
          await this._sleep(420);
          if (!rs.jurWrongMigrateModalShown && level.storyEvents && level.storyEvents.oralCystMigrateFail) {
            rs.jurWrongMigrateModalShown = true;
            await this._jurShowStoryModal({ ...level.storyEvents.oralCystMigrateFail, preDelayMs: 260 });
            if (!this.active) return { fedThisTurn };
          }
        } else if (isMam && rs.jurFirstWrongKey === "q1") {
          // 8a Q1 错选：仍在潮湿地面/积水地穴/水体中，处处皆是吸虫尾蚴，迁徙无法避虫也无法回血
          rs.jurMigrateImmuneRounds = 0;
          rs.jurMigrateSkipParasite = false;
          this._addLog("🧭 你试图迁徙换境，但四周潮湿环境里依然密布吸虫尾蚴，体内寄生照旧持续！", "warn");
          this._emitAction(me.pid, me.pid, "damage", "warn", "尾蚴环伺", "env");
          this._pushState(false);
          await this._sleep(420);
          if (!rs.jurWrongMigrateModalShown && level.storyEvents && level.storyEvents.wrongHabitatMigrate) {
            rs.jurWrongMigrateModalShown = true;
            await this._jurShowStoryModal({ ...level.storyEvents.wrongHabitatMigrate, preDelayMs: 260 });
            if (!this.active) return { fedThisTurn };
          }
        } else {
          rs.jurMigrateImmuneRounds = 2;
          me.migrateImmuneUntilRound = r + 2;
          if (isMam && r >= 6 && r <= 11 && rs.jurCanopyUnlocked) {
            rs.jurStage2Migrates = (rs.jurStage2Migrates || 0) + 1;
          }
          if (isParasitized) {
            rs.jurMigrateSkipParasite = true;
            const healed = this._jurApplyHp(me, 1.5);
            rs.jurParasiteClears = (rs.jurParasiteClears || 0) + 1;
            this._addLog(`🧭 你发动迁徙转移微生境，下回合吸虫无法啃食你并小幅恢复 +${fmtHp(healed)} 血，未来 2 回合免受新锁定。`, "heal");
            this._emitAction(me.pid, me.pid, "heal", "cross", `迁徙 +${fmtHp(healed)}`, "migrate");
            if (isMam && !rs.jurFirstMigrateRespiteShown && level.storyEvents && level.storyEvents.firstMigrateRespite) {
              rs.jurFirstMigrateRespiteShown = true;
              this._pushState(false);
              await this._jurShowStoryModal({ ...level.storyEvents.firstMigrateRespite, preDelayMs: 420 });
              if (!this.active) return { fedThisTurn };
            }
          } else {
            this._addLog("🧭 你发动迁徙转移微生境，未来 3 回合免受吸虫新锁定。", "info");
            this._emitAction(me.pid, me.pid, "heal", "shield", "迁徙避虫", "migrate");
          }
          this._pushState(false);
          await this._sleep(380);
        }

        const isFirstGroundMigrate = isMam && !rs.jurCanopyUnlocked && !rs.jurFirstTrampleDone;
        if (isMam && !rs.jurCanopyUnlocked && (isFirstGroundMigrate || Math.random() < 0.45)) {
          rs.jurFirstTrampleDone = true;
          const trampleDmg = rs.jurFirstWrongKey === "q1" ? 1.5 : 1;
          this._jurApplyHp(me, -trampleDmg);
          triggerJurScreenShake();
          this._emitAction(me.pid, me.pid, "damage", "warn", `林下踩踏-${fmtHp(trampleDmg)}`, "env");
          this._addLog(`💥 地面迁徙途中遭遇大型恐龙林下踩踏与扰动，扣血 -${fmtHp(trampleDmg)}！`, "dmg");
          this._pushState(false);
          await this._sleep(480);
          if (!me.alive) {
            this._jurTriggerFailure(level, this._jurResolveDeathNoteId(level, "trample"));
            return { fedThisTurn };
          }
          await this._jurCheckAmnioticEgg(level);
          if (isFirstGroundMigrate && me.alive && level.storyEvents && level.storyEvents.firstGroundTrample) {
            await this._jurShowStoryModal({ ...level.storyEvents.firstGroundTrample, preDelayMs: 420 });
            if (!this.active) return { fedThisTurn };
          }
        }
      }
    }

    // 阶段 B：常规主动操作循环（最多 3 次，8a 不提供自我清洁按钮）
    if (!skipMainActions) {
      let actionsLeft = 3;
      let usedPred = false;
      let usedComp = false;

      while (actionsLeft > 0 && this.active && me.alive) {
        const preyPids = [];
        const plantFeedPids = [];
        if (isMam) {
          const cicada = this.game.players[5];
          if (cicada && cicada.alive && !rs.jurCicadaDormant) preyPids.push(5);
          if (rs.jurOmnivoreUnlocked) {
            [6, 8].forEach(id => {
              const pl = this.game.players[id];
              if (pl && pl.alive) plantFeedPids.push(id);
            });
          }
        } else {
          [3, 4, 5].forEach(id => {
            const t = this.game.players[id];
            if (!t || !t.alive) return;
            if (id === 5 && rs.jurPteroActive) return;
            preyPids.push(id);
          });
          if ((rs.jurDinoPath === "bird" || rs.jurAsymWingUnlocked) && this.game.players[6] && this.game.players[6].alive) {
            plantFeedPids.push(6);
          }
        }

        const compPids = [];
        if (this.game.players[1] && this.game.players[1].alive) compPids.push(1);
        if (!isMam && rs.jurPteroActive && this.game.players[5] && this.game.players[5].alive) compPids.push(5);

        const ambTarget = rs.jurAmbushArmed ? this.game.players[rs.jurAmbushArmed] : null;
        if (rs.jurAmbushArmed && (!ambTarget || !ambTarget.alive)) { rs.jurAmbushArmed = null; me.stealthAmbushTargetId = null; me.stealthAmbushRound = null; }
        const ambushReady = Boolean(rs.jurAmbushArmed && ambTarget && ambTarget.alive);
        const canAmbush = !usedPred && !ambushReady && preyPids.length > 0 && (r - (rs.jurLastAmbushRound || -9)) >= 2;

        const options = [
          {
            type: "animal_prey",
            label: ambushReady ? `捕食（${ambTarget.name}伏击准备就绪）` : "捕食",
            tip: isMam && rs.jurCicadaDormant
              ? "当前为干季，古蝉潜藏地下无法捕食。"
              : "指定一名存活猎物进行标准捕食结算（成功回血 +1）。",
            color: "emerald",
            needsTarget: true,
            validTargets: !usedPred ? preyPids : [],
            enabled: !usedPred && preyPids.length > 0
          },
          ...(plantFeedPids.length > 0 ? [{
            type: "plant_browse",
            label: isMam ? "啃食洁净球果（磨楔齿）" : "松柏树冠捕虫",
            tip: isMam
              ? "凭借【磨楔齿】取食 6 号银杏或 8 号松柏的洁净球果，稳回 1 血且不染吸虫。"
              : "凭借飞羽掠过 6 号松柏树冠捕食林间昆虫，稳回 1 血且远离地面巨兽。",
            color: "emerald",
            needsTarget: true,
            validTargets: !usedPred ? plantFeedPids : [],
            enabled: !usedPred
          }] : []),
          {
            type: "stealth_ambush",
            label: "潜行伏击",
            tip: "锁定一名动物猎物进入伏击状态，下次对其捕食大幅提升命中率。",
            color: "purple",
            needsTarget: true,
            validTargets: canAmbush ? preyPids : [],
            enabled: canAmbush
          },
          {
            type: "compete",
            label: (!isMam && rs.jurPteroActive) ? "种间竞争 / 空域驱逐" : "种间竞争",
            tip: isMam
              ? "向 1 号位永川龙发起种间竞争（体型悬殊，后果难料）。"
              : (r >= 11
                ? "与 1 号位异特龙竞争触发重创骰子（平局 -1.5/-1.5，胜 -1 / 负 -2）；鸟类请优先与 5 号位喙嘴龙空域竞争。"
                : "向 1 号位肉食恐龙发起标准六面骰种间竞争。"),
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
        if (!this.active || !me.alive) return { fedThisTurn };

        const act = res && typeof res === "object" ? (res.actionType || res.type || res.value) : res;
        const targetId = res && typeof res === "object" ? Number(res.targetId) : -1;

        if (act === "end_turn" || !act) break;

        if (act === "stealth_ambush") {
          if (!canAmbush) continue;
          const t = this.game.players[targetId];
          if (t && t.alive) {
            usedPred = true;
            rs.jurLastAmbushRound = r;
            rs.jurAmbushArmed = t.pid;
            me.stealthAmbushTargetId = t.pid;
            me.stealthAmbushRound = r + 1;
            actionsLeft -= 1;
            this._addLog(`👁️ 你已锁定【${t.name}】进入潜行伏击状态，下次对其捕食将造成 3 点伤害并回复 2 血（无法防御）！`, "info");
            this._emitAction(me.pid, t.pid, "ambush", "eye", "潜行伏击", "info");
            this._pushState(false);
            await this._sleep(280);
          }
          continue;
        }

        if (act === "plant_browse") {
          const target = this.game.players[targetId];
          if (!target || !target.alive) continue;
          actionsLeft -= 1;
          usedPred = true;
          fedThisTurn = true;
          rs.jurTotalFeeds = (rs.jurTotalFeeds || 0) + 1;
          const healAmt = (isMam && rs.jurFirstWrongKey === "q2") ? 0.5 : 1;
          this._jurApplyHp(target, -0.5);
          this._jurApplyHp(me, healAmt);
          if (isMam) {
            this._emitPredation(me.pid, target.pid, `取食球果+${fmtHp(healAmt)}`, "attack");
            this._addLog(`🌰 你用【磨楔齿】啃食${target.name}洁净球果，恢复 +${fmtHp(healAmt)} 血，完全远离吸虫污染。`, "heal");
          } else {
            this._emitPredation(me.pid, target.pid, `树冠捕虫+${fmtHp(healAmt)}`, "attack");
            this._addLog(`🪶 你掠过${target.name}高耸树冠捕食林间昆虫，恢复 +${fmtHp(healAmt)} 血。`, "heal");
          }
          this._pushState(false);
          await this._sleep(360);
          continue;
        }

        if (act === "animal_prey") {
          const target = this.game.players[targetId];
          if (!target || !target.alive) continue;
          actionsLeft -= 1;
          usedPred = true;
          const hadAmbush = rs.jurAmbushArmed === target.pid;
          rs.jurAmbushArmed = null;
          me.stealthAmbushTargetId = null;
          me.stealthAmbushRound = null;

          if (!hadAmbush && !isMam && target.pid === 4) {
            const firstStegoHit = !rs.jurStegoTried;
            rs.jurStegoTried = true;
            if (firstStegoHit || Math.random() < 0.55) {
              this._emitAction(target.pid, me.pid, "defense", "shield", "尾刺反击-1.5", "defend");
              this._jurApplyHp(me, -1.5);
              this._addLog("🦕 早期剑龙猛甩尾端四枚尖刺，不仅化解捕食还反伤你 -1.5 血！", "dmg");
              this._pushState(false);
              await this._sleep(420);
              if (!me.alive) {
                this._jurTriggerFailure(level, this._jurResolveDeathNoteId(level, "stego"));
                return { fedThisTurn };
              }
              await this._jurCheckAmnioticEgg(level);
              if (!this.active) return { fedThisTurn };
              if (!rs.jurStegoSpikeModalShown && me.alive && level.storyEvents && level.storyEvents.stegoTailSpike) {
                rs.jurStegoSpikeModalShown = true;
                await this._jurShowStoryModal({ ...level.storyEvents.stegoTailSpike, preDelayMs: 360 });
                if (!this.active) return { fedThisTurn };
              }
              continue;
            }
          }

          let blockProb = hadAmbush ? 0 : (isMam && target.pid === 5 ? 0.15 : 0.25);
          if (!hadAmbush && !isMam && rs.jurDinoPath === "ceratosaurus" && target.pid === 3) blockProb = 0.12;
          if ((rs.jurPredMissStreak || 0) >= 2) blockProb = 0;
          const roll = Math.random();
          if (roll < blockProb) {
            rs.jurPredMissStreak = (rs.jurPredMissStreak || 0) + 1;
            this._emitAction(target.pid, me.pid, "defense", "shield", "防御成功", "defend");
            this._addLog(`🛡️ 你向【${target.name}】发动捕食，但被对方敏捷防御成功！`, "info");
          } else {
            rs.jurPredMissStreak = 0;
            const dmg = hadAmbush ? 3 : (roll < (blockProb + 0.50) ? 1 : 2);
            const healAmt = hadAmbush ? 2 : ((isMam && rs.jurFirstWrongOpt === "jur_m_q2_D") ? 0.5 : 1);
            this._jurApplyHp(target, -dmg);
            this._jurApplyHp(me, healAmt);
            fedThisTurn = true;
            rs.jurTotalFeeds = (rs.jurTotalFeeds || 0) + 1;
            if (r <= 5) rs.jurStage1PreyDmg = (rs.jurStage1PreyDmg || 0) + dmg;
            this._emitPredation(me.pid, target.pid, `捕食-${dmg}`, "attack");
            const gutNote = (isMam && !hadAmbush && rs.jurFirstWrongOpt === "jur_m_q2_D") ? "（因短肠排空过快，营养吸收减半）" : "";
            this._addLog(`🍖 你成功捕食【${target.name}】（猎物 -${dmg}，你 +${fmtHp(healAmt)} 血）${gutNote}。`, "heal");
            if (isMam && !hadAmbush && rs.jurFirstWrongOpt === "jur_m_q2_D" && !rs.jurShortGutModalShown && level.storyEvents && level.storyEvents.shortGutHalfHeal) {
              rs.jurShortGutModalShown = true;
              this._pushState(false);
              await this._jurShowStoryModal({ ...level.storyEvents.shortGutHalfHeal, preDelayMs: 420 });
              if (!this.active) return { fedThisTurn };
            }

            if (isMam && target.pid === 5 && rs.jurCicadaInfected) {
              rs.jurOralCystInfected = true;
              if (para && para.alive) {
                if (!Array.isArray(para.intermediateHostIds)) para.intermediateHostIds = [];
                if (!para.intermediateHostIds.includes(2)) para.intermediateHostIds.push(2);
                rs.jurMigrateImmuneRounds = 0;
                rs.jurMigrateSkipParasite = false;
                this._jurApplyHp(para, r >= 21 ? 2 : 1);
                if (r >= 21 && para.hp < 6) para.hp = 6;
                this._addLog("🪱 剧痛袭来！雨季古蝉体内潜伏的吸虫囊蚴在你消化道内脱囊并定居脏器，迁徙已无法甩脱体内成虫！", "dmg");
              }
              this._pushState(false);
              if (!rs.jurOralCystModalShown && level.storyEvents && level.storyEvents.rainyCicadaCystReveal) {
                rs.jurOralCystModalShown = true;
                await this._jurShowStoryModal({ ...level.storyEvents.rainyCicadaCystReveal, preDelayMs: 420 });
                if (!this.active) return { fedThisTurn };
              }
            }
          }
          this._pushState(false);
          await this._sleep(380);
          continue;
        }

        if (act === "compete") {
          const target = this.game.players[targetId];
          if (!target || !target.alive) continue;
          actionsLeft -= 1;
          usedComp = true;

          if (isMam && target.pid === 1) {
            rs.jurYongProvokeCount = (rs.jurYongProvokeCount || 0) + 1;
            this._jurApplyHp(me, -2);
            this._jurApplyHp(target, 1);
            this._emitPredation(1, me.pid, "不可防御捕食-2", "attack");
            this._addLog("🦖 你贸然向体型悬殊的永川龙发起种间竞争，对方根本不屑角力，直接转为一次不可防御的捕食（你 -2 血，永川龙 +1 血）！", "dmg");
            this._pushState(false);
            await this._sleep(480);
            if (!me.alive) {
              this._jurTriggerFailure(level, "jm_provoke_dino");
              return { fedThisTurn };
            }
            await this._jurCheckAmnioticEgg(level);
            if (!this.active) return { fedThisTurn };
            if (rs.jurYongProvokeCount === 1 && level.storyEvents && level.storyEvents.yongFirstWarn) {
              await this._jurShowStoryModal({ ...level.storyEvents.yongFirstWarn, preDelayMs: 260 });
              if (!this.active) return { fedThisTurn };
            } else if (rs.jurYongProvokeCount >= 2 && !rs.jurYongEnraged) {
              rs.jurYongEnraged = true;
              if (level.storyEvents && level.storyEvents.yongEnraged) {
                await this._jurShowStoryModal({ ...level.storyEvents.yongEnraged, preDelayMs: 260 });
                if (!this.active) return { fedThisTurn };
              }
            }
            continue;
          }

          if (!isMam && target.pid === 1 && r >= 11 && rs.jurDinoPath !== "ceratosaurus") {
            this._jurApplyHp(me, -4);
            this._emitPredation(1, me.pid, "重创压制-4", "attack");
            this._addLog("🦖 你收起飞羽落地找九米长异特龙硬拼重创骰子，遭毁灭性重创 -4 血！", "dmg");
            this._pushState(false);
            await this._sleep(480);
            if (!me.alive) {
              this._jurTriggerFailure(level, "jd_feather_vs_allo");
              return { fedThisTurn };
            }
            await this._jurCheckAmnioticEgg(level);
            if (!this.active) return { fedThisTurn };
            if (!rs.jurFeatherVsAlloModalShown && me.alive && level.storyEvents && level.storyEvents.featherVsAlloShock) {
              rs.jurFeatherVsAlloModalShown = true;
              await this._jurShowStoryModal({ ...level.storyEvents.featherVsAlloShock, preDelayMs: 360 });
              if (!this.active) return { fedThisTurn };
            }
            continue;
          }

          if (!isMam && target.pid === 1 && r >= 11 && rs.jurDinoPath === "ceratosaurus") {
            if (!rs.jurAlloHeavyDiceModalShown && level.storyEvents && level.storyEvents.alloHeavyDiceNotice) {
              rs.jurAlloHeavyDiceModalShown = true;
              await this._jurShowStoryModal(level.storyEvents.alloHeavyDiceNotice);
              if (!this.active) return { fedThisTurn };
            }
            if (r >= 16 && !rs.jurAlloSuppressModalShown && level.storyEvents && level.storyEvents.alloSuppressNotice) {
              rs.jurAlloSuppressModalShown = true;
              await this._jurShowStoryModal(level.storyEvents.alloSuppressNotice);
              if (!this.active) return { fedThisTurn };
            }
            const myRoll = 1 + Math.floor(Math.random() * 6);
            // 优势投骰：投掷两枚六面骰取较高值（严格在 1-6 之间，绝不大于 6）
            const oppRoll = Math.max(1 + Math.floor(Math.random() * 6), 1 + Math.floor(Math.random() * 6));
            let myDmg = 1.5, oppDmg = 0.5;
            if (myRoll > oppRoll) { myDmg = 1; oppDmg = 1; }
            else if (myRoll < oppRoll) { myDmg = 2; oppDmg = 0.5; }
            if (r >= 16 && myDmg < 2) myDmg = 2;
            this._jurApplyHp(me, -myDmg);
            this._jurApplyHp(target, -oppDmg);
            this._emitPredation(me.pid, target.pid, `重创竞争-${fmtHp(oppDmg)}`, "attack");
            this._addLog(`⚔️ 重创竞争骰子（你 ${myRoll} vs 异特龙优势骰 ${oppRoll}）：你 -${fmtHp(myDmg)} 血，异特龙 -${fmtHp(oppDmg)} 血！`, "dmg");
            this._pushState(false);
            await this._sleep(420);
            await this._jurCheckAlloAmnioticEgg(level);
            if (!this.active) return { fedThisTurn };
            if (!me.alive) {
              this._jurTriggerFailure(level, this._jurResolveDeathNoteId(level, "allosaurus"));
              return { fedThisTurn };
            }
            await this._jurCheckAmnioticEgg(level);
            continue;
          }

          if (!isMam && target.pid === 5 && rs.jurPteroActive) {
            const bonus = rs.jurFlightCombatUnlocked ? 1 : (rs.jurFirstWrongKey === "q4" ? -2 : 0);
            const oppBonus = rs.jurFlightCombatUnlocked ? 0 : 1;
            const myRoll = Math.max(1, Math.min(6, 1 + Math.floor(Math.random() * 6) + bonus));
            const oppRoll = 1 + Math.floor(Math.random() * 6) + oppBonus;
            let myDmg = 1, oppDmg = 1;
            if (myRoll > oppRoll) { myDmg = 0.5; oppDmg = rs.jurFlightCombatUnlocked ? 1.5 : 1; }
            else if (myRoll < oppRoll) { myDmg = 1.5; oppDmg = 0.5; }
            this._jurApplyHp(me, -myDmg);
            // 终局抉择前喙嘴龙凭制空权稳守底线（不至于在最终抉择前提前濒死）
            const pteroLoss = rs.jurFlightCombatUnlocked ? oppDmg : Math.min(oppDmg, Math.max(0, target.hp - 2.5));
            if (pteroLoss > 0) this._jurApplyHp(target, -pteroLoss);
            rs.jurAirCompeteCount = (rs.jurAirCompeteCount || 0) + 1;
            this._emitPredation(me.pid, target.pid, `空域竞争-${fmtHp(pteroLoss)}`, "attack");
            this._addLog(`🌤️ 林冠空域竞争（你 ${myRoll} vs 喙嘴龙 ${oppRoll}）：你 -${fmtHp(myDmg)} 血，喙嘴龙 -${fmtHp(pteroLoss)} 血（剩余 ${fmtHp(target.hp)}）！`, myRoll >= oppRoll ? "heal" : "info");
            this._pushState(false);
            await this._sleep(450);
            if (!me.alive) {
              this._jurTriggerFailure(level, this._jurResolveDeathNoteId(level, "ptero"));
              return { fedThisTurn };
            }
            await this._jurCheckAmnioticEgg(level);
            if (rs.jurFlightCombatUnlocked && (target.hp <= 1.5 || !target.alive)) {
              target.hp = 0;
              target.alive = false;
              target.exitLabel = "已驱逐";
              this._addLog("🦅 喙嘴龙在林冠急转角逐中节节败退，彻底撤离这片空域！", "heal");
              this._pushState(true);
              await this._sleep(650);
              await this._jurTriggerVictory(level);
              return { fedThisTurn };
            }
            continue;
          }

          if (!isMam && target.pid === 1 && r >= 5 && r <= 10 && rs.jurDinoPath === "ceratosaurus") {
            rs.jurDiloCompeteCount = (rs.jurDiloCompeteCount || 0) + 1;
          }
          const myBonus = (!isMam && rs.jurDinoPath === "ceratosaurus") ? 1 : 0;
          const myRoll = Math.min(6, 1 + Math.floor(Math.random() * 6) + myBonus);
          const oppRoll = 1 + Math.floor(Math.random() * 6);
          let myDmg = 1, oppDmg = 1;
          if (myRoll > oppRoll) { myDmg = 0.5; oppDmg = 1.5; }
          else if (myRoll < oppRoll) { myDmg = 1.5; oppDmg = 0.5; }
          this._jurApplyHp(me, -myDmg);
          this._jurApplyHp(target, -oppDmg);
          this._emitPredation(me.pid, target.pid, `竞争-${fmtHp(oppDmg)}`, "attack");
          this._addLog(`⚔️ 种间竞争（你 ${myRoll} vs ${target.name} ${oppRoll}）：你 -${fmtHp(myDmg)} 血，${target.name} -${fmtHp(oppDmg)} 血。`, myRoll >= oppRoll ? "heal" : "info");
          this._pushState(false);
          await this._sleep(400);
          if (!me.alive) {
            this._jurTriggerFailure(level, this._jurResolveDeathNoteId(level, "rival"));
            return { fedThisTurn };
          }
          await this._jurCheckAmnioticEgg(level);
        }
      }
    }

    this.game.phase = "ai";
    this._pushState(false);
    return { fedThisTurn };
  };

  // --------------------------------------------------------------------------
  // 主回合循环
  // --------------------------------------------------------------------------
  StoryCampaign._jurRunRound = async function (level) {
    if (!this.active) return;
    ensureJurBgm();
    const rs = this.runState;
    const me = this.game.players[level.playerPid];
    if (!me || !me.alive) return;
    const r = this.game.roundNum;
    const isMam = level.id === "jurassic_mammal";

    syncJurSeasonState(this, level);

    // 首次开局角色介绍卡片队列（带每位角色 2 项专属特制特征）
    if (!rs.jurIntroCalloutsDone && r === 1) {
      rs.jurIntroCalloutsDone = true;
      const items = this.game.players.map(p => buildJurCalloutItem(p));
      if (typeof this._showCardCalloutQueue === "function") {
        await this._showCardCalloutQueue(items);
        if (!this.active) return;
      }
    }

    // 冷却与持续状态结算
    if (rs.jurReproCd > 0) rs.jurReproCd -= 1;
    if (rs.jurMigrateCd > 0) rs.jurMigrateCd -= 1;
    if (rs.jurMigrateImmuneRounds > 0) rs.jurMigrateImmuneRounds -= 1;
    if (rs.jurPendingRepro) {
      rs.jurPendingRepro = false;
      const healed = this._jurApplyHp(me, 2);
      if (healed > 0) {
        this._addLog(`🌱 繁殖生效，你恢复了 +${fmtHp(healed)} 点血量。`, "good");
        this._emitAction(me.pid, null, "heal", "🌱", `繁殖+${fmtHp(healed)}`, "heal");
      }
    }

    // 关键节点剧情与事件触发
    if (isMam) {
      if (r === 5 && !rs.jurStage2ModalDone && !rs.jurFirstWrongKey && level.storyEvents.stage2GoalModal) {
        rs.jurStage2ModalDone = true;
        await this._sleep(450);
        await this._jurShowStoryModal(level.storyEvents.stage2GoalModal);
        if (!this.active) return;
      }
      if (r === 10 && !rs.jurRainyWarnDone) {
        rs.jurRainyWarnDone = true;
        await this._sleep(450);
        await this._jurShowStoryModal(level.storyEvents.rainyCicadaWarning);
        if (!this.active) return;
      }
      if (r === 15 && !rs.jurRainClearNoticeDone && level.storyEvents.rainClearCicadaSafe) {
        rs.jurRainClearNoticeDone = true;
        this._addLog("🌤️ 季风雨彻底消散，林间放晴，新一代洁净的古蝉重回枝头，现在可以放心捕食古蝉了。", "info");
        await this._sleep(450);
        await this._jurShowStoryModal(level.storyEvents.rainClearCicadaSafe);
        if (!this.active) return;
      }
      if (r === 16 && !rs.jurDryWarnDone) {
        rs.jurDryWarnDone = true;
        await this._sleep(450);
        await this._jurShowStoryModal(level.storyEvents.dryDormancyWarning);
        if (!this.active) return;
      }
      if (r === 19 && !rs.jurCanopyDivDone && level.storyEvents.canopyDivergenceR17) {
        rs.jurCanopyDivDone = true;
        await this._sleep(450);
        await this._jurShowStoryModal(level.storyEvents.canopyDivergenceR17);
        if (!this.active) return;
      }
      if (r === 20 && !rs.jurCastorExitDone) {
        rs.jurCastorExitDone = true;
        const castor = this.game.players[4];
        if (castor && castor.alive) {
          castor.hp = 0;
          castor.alive = false;
          castor.exitLabel = "已撤离";
        }
        me.name = "中华侏罗兽";
        me.species = "中华侏罗兽";
        me.emoji = "🐿️";
        me.talent = "晚侏罗世早期真兽类祖先：身怀树栖抓握前肢与磨楔齿，即将迎来彻底断链的终局决战。";
        this._pushState(true);
        await this._sleep(600);
        await this._jurShowStoryModal(level.storyEvents.castorExitAndMorph);
        if (!this.active) return;
      }
    } else {
      if (r === 5 && !rs.jurStage2ModalDone && (rs.jurDinoPath === "bird" || rs.jurDinoPath === "ceratosaurus")) {
        rs.jurStage2ModalDone = true;
        const s2Ev = rs.jurDinoPath === "ceratosaurus" ? level.storyEvents.stage2CeratoGoal : level.storyEvents.stage2BirdGoal;
        if (s2Ev) {
          await this._sleep(450);
          await this._jurShowStoryModal(s2Ev);
          if (!this.active) return;
        }
      }
      // 8b R17 异特龙（+ 正路喙嘴龙）震撼入场！
      if (r === 11 && !rs.jurAlloDebutDone) {
        rs.jurAlloDebutDone = true;
        const slot1 = this.game.players[1];
        slot1.name = "异特龙";
        slot1.species = "异特龙";
        slot1.emoji = "🦖";
        slot1.hp = 8;
        slot1.maxHp = 8;
        slot1.alive = true;
        slot1.exitLabel = null;
        slot1.talent = "晚侏罗世顶级陆地霸主：9 米级体型压制，与异特龙竞争触发重创骰子。";

        const para = this.game.players[0];
        if (para && para.alive) para.finalHostId = 1;

        if (rs.jurDinoPath === "bird") {
          rs.jurPteroActive = true;
          if (para && Array.isArray(para.intermediateHostIds)) {
            para.intermediateHostIds = para.intermediateHostIds.filter(id => id !== 5);
            const campto = this.game.players[3];
            if (campto && campto.alive && !para.intermediateHostIds.includes(3)) para.intermediateHostIds.push(3);
          }
          const slot5 = this.game.players[5];
          slot5.name = "喙嘴龙";
          slot5.species = "喙嘴龙";
          slot5.emoji = "🦅";
          slot5.hp = 5.5;
          slot5.maxHp = 6;
          slot5.alive = true;
          slot5.exitLabel = null;
          slot5.talent = "晚侏罗世林冠空域守门员：长尾翼龙，在始祖鸟升空后成为你的终局空域竞争对手。";
        }

        this._pushState(true);
        await this._sleep(500);
        await this._jurPlayFx("sc-jur-oil-apex", level.art.allosaurus, "一亿五千万年前 晚侏罗世", "异特龙降临河谷", "重创竞争骰子（-1.5/-1.5 与 -1/-2）正式生效", 2300);
        if (!this.active) return;
        const debutEv = rs.jurDinoPath === "ceratosaurus" ? level.storyEvents.allosaurusDebutCerato : level.storyEvents.allosaurusDebutMain;
        await this._jurShowStoryModal(debutEv);
        if (!this.active) return;

        // 新角色入场介绍卡片
        if (typeof this._showCardCalloutQueue === "function") {
          const newCards = [buildJurCalloutItem(slot1, "新霸主入场")];
          if (rs.jurPteroActive) newCards.push(buildJurCalloutItem(this.game.players[5], "空域对手入场"));
          await this._showCardCalloutQueue(newCards);
          if (!this.active) return;
        }
      }

      if (r === 15 && rs.jurDinoPath === "ceratosaurus" && !rs.jurDrySqueezeDone) {
        rs.jurDrySqueezeDone = true;
        await this._sleep(450);
        await this._jurShowStoryModal(level.storyEvents.ceratoDrySqueeze);
        if (!this.active) return;
      }
    }

    // 1. 0 号位完全体吸虫行动
    await this._jurRunParasiteTurn(level);
    if (!this.active || !me.alive) return;

    // 8a R4 吸虫首次宿主转换剧情提示（在吸虫行动后停顿展示）
    if (isMam && r === 3 && !rs.jurHostSwitchWarnDone) {
      rs.jurHostSwitchWarnDone = true;
      await this._sleep(550);
      await this._jurShowStoryModal(level.storyEvents.hostSwitchR4);
      if (!this.active) return;
    }

    // 2. 1 号位大型肉食恐龙行动
    await this._jurRunRivalCarnivoreTurn(level);
    if (!this.active || !me.alive) return;

    // 3. 2 号位玩家回合
    const turnRes = await this._jurRunPlayerTurn(level);
    if (!this.active || !me.alive) return;

    // 4. 食草动物与植物回合
    await this._jurRunHerbivoresAndPlants(level);
    if (!this.active || !me.alive) return;

    // 5. 回合末饥饿判定（本体规则：连续 2 回合不进食 -1 血）
    if (turnRes && turnRes.fedThisTurn) {
      rs.jurConsecMiss = 0;
    } else {
      rs.jurConsecMiss = (rs.jurConsecMiss || 0) + 1;
      if (rs.jurConsecMiss >= 2) {
        this._jurApplyHp(me, -1);
        this._emitAction(me.pid, null, "starve", "🍂", "饥饿-1", "damage");
        this._addLog("🍂 连续 2 回合未能进食，你因高代谢饥饿扣血 -1！", "bad");
        this._pushState(false);
        await this._sleep(420);
        if (!me.alive) {
          this._jurTriggerFailure(level, this._jurResolveDeathNoteId(level, "starve"));
          return;
        }
        await this._jurCheckAmnioticEgg(level);
      }
    }

    // 6. 错选生态惩罚（非角鼻龙长线陷阱：确保选错后明确解释原因并在 3-5 回合内淘汰，不拖到终局）
    if (!isMam && rs.jurFirstWrongOpt && !(rs.jurDinoPath === "ceratosaurus" && !rs.jurCeratoSubWrong)) {
      const wrongRoundMap = isMam ? { q1: 6, q2: 11, q3: 15, q4: 20 } : { q1: 5, q2: 9, q3: 13, q4: 16, cer_q2: 9, cer_q3: 13, cer_q4: 16 };
      const startR = wrongRoundMap[rs.jurFirstWrongKey] || 99;
      if (r >= startR) {
        if (!rs.jurWrongExplainerShown && level.storyEvents.wrongExplainers && level.storyEvents.wrongExplainers[rs.jurFirstWrongOpt]) {
          rs.jurWrongExplainerShown = true;
          await this._sleep(500);
          await this._jurShowStoryModal(level.storyEvents.wrongExplainers[rs.jurFirstWrongOpt]);
          if (!this.active) return;
        }
        const penDmg = (r - startR >= 2) ? 2 : 1.5;
        this._jurApplyHp(me, -penDmg);
        this._emitAction(me.pid, null, "damage", "⚠️", `演化受阻-${fmtHp(penDmg)}`, "damage");
        const penTitle = (level.storyEvents.wrongExplainers && level.storyEvents.wrongExplainers[rs.jurFirstWrongOpt] && level.storyEvents.wrongExplainers[rs.jurFirstWrongOpt].title) || "生态适应受阻";
        this._addLog(`⚠️ 【${penTitle}】持续拖累你的生存效率，本回合额外流失 -${fmtHp(penDmg)} 血！`, "bad");
        this._pushState(false);
        await this._sleep(420);
        if (!me.alive) {
          this._jurTriggerFailure(level, this._jurResolveDeathNoteId(level, "wrong_env"));
          return;
        }
        await this._jurCheckAmnioticEgg(level);
      }
    }

    // 7. 去掉凑数硬门槛，完全由自然生态压力（吸虫/季节/竞争/生活史断裂）决定胜负

    // 7b. 8B 角鼻龙线第 10 回合末压制检验（自身 ≥ 3.5 血且 R5-R10 与双脊龙正面竞争 ≥ 2 次）
    if (!isMam && r === 10 && rs.jurDinoPath === "ceratosaurus" && !rs.jurCeratoSubWrong) {
      if (me.hp < 3.5 || (rs.jurDiloCompeteCount || 0) < 2) {
        await this._sleep(450);
        this._jurTriggerFailure(level, "jd_cerato_dilo_fail");
        return;
      }
    }

    // 8. 回合末演化抉择触发
    const runChoiceIfAt = async (roundTarget, qKey) => {
      if (r === roundTarget && !rs.jurChoices[qKey]) {
        await this._sleep(500);
        await this._jurRunChoice(level, qKey);
        if (!this.active) return;
        if (!isMam && qKey === "q3" && rs.jurAsymWingUnlocked && !rs.jurArchFxShown) {
          rs.jurArchFxShown = true;
          const archArt = (global.JURASSIC_DINOSAUR_PORTRAITS && global.JURASSIC_DINOSAUR_PORTRAITS["始祖鸟"]) || level.art.firstFlight;
          await this._jurPlayFx("sc-jur-oil-morph", archArt, "一亿五千万年前 晚侏罗世 · 新物种定型", "演进为：始祖鸟", "不对称飞羽与弹性叉骨已成，动力飞行新形态正式定型", 2200);
        }
      }
    };

    if (isMam) {
      await runChoiceIfAt(4, "q1");
      if (!this.active) return;
      if (!rs.jurFirstWrongKey) await runChoiceIfAt(9, "q2");
      if (!this.active) return;
      await runChoiceIfAt(12, "q3");
      if (!this.active) return;
      await runChoiceIfAt(20, "q4");
      if (!this.active) return;
      if (r === 20 && rs.jurPlacentaUnlocked && !rs.jurRuptureIntroDone) {
        rs.jurRuptureIntroDone = true;
        await this._sleep(450);
        await this._jurShowStoryModal(level.storyEvents.lifeCycleRuptureIntro);
        if (!this.active) return;
      }
    } else {
      await runChoiceIfAt(4, "q1");
      if (!this.active) return;
      if (rs.jurDinoPath === "ceratosaurus") {
        if (!rs.jurCeratoSubWrong) await runChoiceIfAt(8, "cer_q2");
        if (!this.active) return;
        if (!rs.jurCeratoSubWrong) await runChoiceIfAt(12, "cer_q3");
        if (!this.active) return;
        if (!rs.jurCeratoSubWrong) await runChoiceIfAt(15, "cer_q4");
        if (!this.active) return;
      } else {
        if (!rs.jurFirstWrongKey) await runChoiceIfAt(8, "q2");
        if (!this.active) return;
        if (!rs.jurFirstWrongKey) await runChoiceIfAt(12, "q3");
        if (!this.active) return;
        if (!rs.jurFirstWrongKey) await runChoiceIfAt(15, "q4");
        if (!this.active) return;
      }
    }

    // 9. 终局超时判定（第 26 回合结束仍未达成胜利条件）
    if (r >= level.maxRounds) {
      await this._sleep(500);
      if (isMam) {
        this._jurTriggerFailure(level, rs.jurFirstWrongKey ? this._jurResolveDeathNoteId(level, "timeout") : "jm_timeout");
      } else {
        if (rs.jurDinoPath === "ceratosaurus") {
          this._jurTriggerFailure(level, "jd_cerato_margin");
        } else {
          this._jurTriggerFailure(level, rs.jurFirstWrongKey ? this._jurResolveDeathNoteId(level, "timeout") : "jd_no_drive_ptero");
        }
      }
      return;
    }

    // 进入下一回合
    this.game.activePid = null;
    this.game.roundNum += 1;
    this._pushState(false);
    return this._jurRunRound(level);
  };

  // --------------------------------------------------------------------------
  // 检查点精准回溯（直接回到对应的选择题弹窗！）
  // --------------------------------------------------------------------------
  async function resumeJurCheckpoint(engine, cpKey) {
    const cp = engine.checkpoints && engine.checkpoints[cpKey];
    if (!cp) return;
    const chId = engine._jurGetChapterId();
    const level = chId === "jurassic_mammal" ? mamLevel : dinLevel;

    engine.active = true;
    engine.game.roundNum = cp.roundNum;
    engine.game.players = JSON.parse(JSON.stringify(cp.players));
    engine.runState = copyRunState(cp.runState);
    engine.game.currentEvent = cp.currentEvent;
    engine.game.currentEventDesc = cp.currentEventDesc;

    // 清除当前及之后的抉择记录
    const idx = CP_ORDER.indexOf(cpKey);
    if (idx >= 0) {
      for (let i = idx; i < CP_ORDER.length; i++) {
        const k = CP_ORDER[i];
        if (k !== cpKey) delete engine.checkpoints[k];
      }
    }
    if (cp.choiceKey) delete engine.runState.jurChoices[cp.choiceKey];

    syncJurSeasonState(engine, level);
    engine._pushState(true);

    if (cp.choiceKey) {
      await engine._jurRunChoice(level, cp.choiceKey);
      if (!engine.active) return;
      if (level.id === "jurassic_mammal" && cp.choiceKey === "q4" && engine.runState.jurPlacentaUnlocked && !engine.runState.jurRuptureIntroDone) {
        engine.runState.jurRuptureIntroDone = true;
        await engine._jurShowStoryModal(level.storyEvents.lifeCycleRuptureIntro);
        if (!engine.active) return;
      }
      if (level.id === "jurassic_dinosaur" && cp.choiceKey === "q3" && engine.runState.jurAsymWingUnlocked && !engine.runState.jurArchFxShown) {
        engine.runState.jurArchFxShown = true;
        const archArt = (global.JURASSIC_DINOSAUR_PORTRAITS && global.JURASSIC_DINOSAUR_PORTRAITS["始祖鸟"]) || level.art.firstFlight;
        await engine._jurPlayFx("sc-jur-oil-morph", archArt, "一亿五千万年前 晚侏罗世 · 新物种定型", "演进为：始祖鸟", "不对称飞羽与弹性叉骨已成，动力飞行新形态正式定型", 2200);
        if (!engine.active) return;
      }
      engine.game.roundNum += 1;
      syncJurSeasonState(engine, level);
      engine._pushState(false);
    }
    engine._jurRunRound(level);
  }

  // --------------------------------------------------------------------------
  // 插件注册工厂
  // --------------------------------------------------------------------------
  function createJurassicPlugin(chapterId, level, portraits) {
    const isMam = chapterId === "jurassic_mammal";
    return {
      id: chapterId,
      branch: level.branch,
      level,
      dlcId: null,
      storeUrl: null,
      bgmTrack: "jurassic",
      portraits,
      sceneArt: isMam
        ? {
          jur_forest: level.art.forest,
          jur_fossil: level.art.fossil,
          jur_canopy_dawn: level.art.canopyDawn
        }
        : {
          jur_valley: level.art.valley,
          jur_fossil: level.art.fossil,
          jur_allosaurus: level.art.allosaurus,
          jur_first_flight: level.art.firstFlight
        },
      traitIcons: JUR_TRAIT_ICONS,
      bodyClasses: [isMam ? "sc-campaign-jurassic-mammal" : "sc-campaign-jurassic-dinosaur"],
      transientBodyClasses: ["sc-jur-body-forest", "sc-jur-body-rain", "sc-jur-body-dry", "sc-jur-body-apex"],
      initialGameConfig: {
        currentEraBuffs: [isMam ? "侏罗纪温带森林" : "侏罗纪河谷与林缘"],
        currentEvent: isMam ? "侏罗纪温带森林" : "侏罗纪河谷与林缘",
        currentEventDesc: level.goalShort,
        migrateHealAmt: 1.5,
        migrateTitle: isMam ? "迁徙状态 生态层转移" : "迁徙状态 栖息地转移"
      },
      createRunState: () => ({
        jurIntroCalloutsDone: false,
        jurChoices: {},
        jurPickedTraits: [],
        jurFirstWrongCp: null,
        jurFirstWrongKey: null,
        jurFirstWrongOpt: null,
        jurWrongExplainerShown: false,
        jurTotalFeeds: 0,
        jurStage1PreyDmg: 0,
        jurConsecMiss: 0,
        jurPredMissStreak: 0,
        jurReproCd: 0,
        jurPendingRepro: false,
        jurMigrateCd: 0,
        jurMigrateImmuneRounds: 0,
        jurMigrateSkipParasite: false,
        jurAmbushArmed: null,
        jurEggUsed: false,
        // 8a 专属
        jurCanopyUnlocked: false,
        jurImmunityLearned: false,
        jurImmunityUpgraded: false,
        jurOmnivoreUnlocked: false,
        jurPlacentaUnlocked: false,
        jurParasiteDmgTaken: 0,
        jurParasiteClears: 0,
        jurStage2Migrates: 0,
        jurCicadaInfected: false,
        jurCicadaDormant: false,
        jurHostSwitchWarnDone: false,
        jurFirstTrampleDone: false,
        jurWrongParaHits: 0,
        jurWrongMigrateModalShown: false,
        jurOralCystInfected: false,
        jurOralCystModalShown: false,
        jurFirstMigrateRespiteShown: false,
        jurShortGutModalShown: false,
        jurStegoSpikeModalShown: false,
        jurFeatherVsAlloModalShown: false,
        jurYongProvokeCount: 0,
        jurYongEnraged: false,
        jurStegoTried: false,
        jurCanopyDivDone: false,
        jurRainClearNoticeDone: false,
        jurStage2ModalDone: false,
        jurRainyWarnDone: false,
        jurDryWarnDone: false,
        jurCastorExitDone: false,
        jurRuptureIntroDone: false,
        // 8b 专属
        jurDinoPath: null,
        jurGlideUnlocked: false,
        jurAsymWingUnlocked: false,
        jurFlightCombatUnlocked: false,
        jurCeratoTier: 0,
        jurCeratoSubWrong: false,
        jurDiloCompeteCount: 0,
        jurAlloDebutDone: false,
        jurAlloEggUsed: false,
        jurAlloHeavyDiceModalShown: false,
        jurAlloSuppressModalShown: false,
        jurAlloEggModalShown: false,
        jurDrySqueezeDone: false,
        jurPteroActive: false,
        jurPteroEggUsed: false,
        jurArchFxShown: false,
        jurAirCompeteCount: 0
      }),
      start: (engine, opts = {}) => {
        injectJurStyleOnce();
        warmJurAssets(level, portraits);
        ensureJurBgm();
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
        injectJurStyleOnce();
        ensureJurBgm();
        setJurBodyTone("sc-jur-body-forest");
        engine._jurHydrateCustomFields(level);
        engine._emitBanner("era", level.chapterName, level.chapterSubtitle, level.goalShort);
        engine._pushState(true);
        engine._jurRunRound(level);
      },
      getGoalText: (engine) => {
        const r = engine.game?.roundNum || 1;
        const rs = engine.runState || {};
        const tag = `（第 ${r}/${level.maxRounds} 回合）`;
        if (isMam) {
          if (r <= 4) return `目标：在潮湿林下捕食古蝉稳住血线，抵御体内吸虫消耗${tag}`;
          if (r <= 20) return `目标：善用迁徙与免疫防线周旋于吸虫与干湿季之间${tag}`;
          const para = engine.game?.players?.[0];
          const pHp = para && para.alive ? fmtHp(para.hp) : "0";
          return `目标：保持体内洁净并取食树冠球果，切断 0 号位吸虫生活史（吸虫剩余 ${pHp} 血）${tag}`;
        }
        if (r <= 4) return `目标：在河谷捕食猎物积蓄体力${tag}`;
        if (rs.jurDinoPath === "ceratosaurus") {
          if (r < 11) {
            return `目标：第 10 回合结束时自身血量 ≥ 3.5 点，且与双脊龙正面竞争 ≥ 2 次（${rs.jurDiloCompeteCount || 0}/2）${tag}`;
          }
          return `目标：与 1 号位异特龙展开正面对决，争夺陆地王座${tag}`;
        }
        if (r < 11) return `目标：借松柏树冠捕虫稳住血线，避开地面双脊龙争锋${tag}`;
        const ptero = engine.game?.players?.[5];
        const ptHp = ptero && ptero.alive ? fmtHp(ptero.hp) : "0";
        return `目标：在空域竞争中将 5 号位喙嘴龙压制至 1.5 血以下并驱逐（喙嘴龙剩余 ${ptHp} 血）${tag}`;
      },
      getBarTraitState: (engine) => {
        const me = engine.game.players[level.playerPid];
        const count = (me?.traits || []).length;
        const rs = engine.runState || {};
        const iconHtml = isMam ? JUR_BAR_ICONS.forest : (rs.jurDinoPath === "ceratosaurus" ? JUR_BAR_ICONS.apex : JUR_BAR_ICONS.wing);
        return {
          iconKey: isMam ? "jur_forest" : "jur_wing",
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
        const rs = engine.runState || {};
        const jc = rs.jurChoices || {};
        let eligible = CP_ORDER.filter(k => engine.checkpoints && engine.checkpoints[k]);

        const ceratoFirst3Ok = (chapterId === "jurassic_dinosaur" && rs.jurDinoPath === "ceratosaurus" && jc.q1 === "B" && jc.cer_q2 === "B" && jc.cer_q3 === "C" && !rs.jurCeratoSubWrong);
        let onlyCustomRetry = false;
        let recommended = null;

        if (chapterId === "jurassic_dinosaur") {
          if (ceratoFirst3Ok && eligible.includes("choice1")) {
            // 角鼻龙线前三题全对后无论因何出局：仅显示返回第 1 题（解锁始祖鸟支线），不显示返回大厅或快速重开
            eligible = ["choice1"];
            recommended = "choice1";
            onlyCustomRetry = true;
          } else {
            // 其余情况：推荐返回首次做错的题目，且至少为第 2 题（不推荐第 1 题）；若全部选对因其他原因出局则不推荐任何题目
            const firstWrongCp = (retryMode && retryMode.jurFirstWrongCp) || rs.jurFirstWrongCp || null;
            if (firstWrongCp && firstWrongCp !== "choice1" && eligible.includes(firstWrongCp)) {
              recommended = firstWrongCp;
            } else {
              recommended = null;
            }
          }
        } else {
          const mamWrong = (retryMode && retryMode.jurFirstWrongCp) || rs.jurFirstWrongCp || null;
          recommended = (mamWrong && eligible.includes(mamWrong)) ? mamWrong : null;
        }

        const customRetryHtml = eligible.map(key => {
          const label = engine.checkpoints[key].label || key;
          if (key === recommended) {
            return `<button type="button" data-jur-cp="${escapeHtml(key)}" class="sc-lobby-btn-primary px-4 py-2 rounded-xl text-xs sm:text-sm">${escapeHtml(label)}（推荐）</button>`;
          }
          return `<button type="button" data-jur-cp="${escapeHtml(key)}" class="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sky-100 text-xs transition">${escapeHtml(label)}</button>`;
        }).join("");
        return {
          scene: "jur_fossil",
          logSummary: `📜 演化日志已记录：第 ${ch.attempts} 次侏罗纪试错，已解锁记录 ${ch.notes.length} 项`,
          restartLabel: "快速重开（跳过开场）",
          onlyCustomRetry,
          customRetryHtml,
          bindCustomEvents: (eng) => {
            document.querySelectorAll("[data-jur-cp]").forEach(btn => {
              btn.onclick = () => {
                safeSound("click");
                eng._hideCinema();
                resumeJurCheckpoint(eng, btn.dataset.jurCp);
              };
            });
          }
        };
      },
      onExit: (engine) => {
        engine.checkpoints = {};
        clearJurFxOverlays();
        setJurBodyTone("");
      },
      readArchive: (ledger) => {
        const ch = getChapterLedger(ledger, chapterId);
        const savedChoices = Array.isArray(ch.choices) ? ch.choices : [];
        const allChoices = [];
        const noteById = {};
        (level.archiveNotes || []).forEach(n => { if (n && n.id) noteById[n.id] = n; });
        const qKeys = isMam ? ["q1", "q2", "q3", "q4"] : ["q1", "q2", "q3", "q4", "cer_q2", "cer_q3", "cer_q4"];
        for (const qKey of qKeys) {
          const qSpec = level.choices[qKey];
          if (!qSpec) continue;
          const isCer = qKey.startsWith("cer_");
          const keyPrefix = isCer ? `角${qKey.slice(5)}` : qKey.slice(1);
          for (const opt of qSpec.options) {
            if (opt.key === qSpec.correctKey) continue;
            const id = `${qKey}_${opt.key}`;
            let dTitle = opt.resultTitle || opt.name;
            if (isMam) {
              const we = level.storyEvents && level.storyEvents.wrongExplainers && level.storyEvents.wrongExplainers[opt.traitId];
              if (we && we.title) dTitle = we.title;
            } else {
              if (qKey === "q1" && opt.key === "B") {
                dTitle = (noteById.jd_cerato_runnerup && noteById.jd_cerato_runnerup.title) || dTitle;
              } else {
                const nId = isCer ? ("jd_" + opt.traitId.replace("jur_c_", "cer_")) : ("jd_" + opt.traitId.replace("jur_d_", ""));
                if (noteById[nId] && noteById[nId].title) dTitle = noteById[nId].title;
              }
            }
            allChoices.push({
              id,
              key: `${keyPrefix}${opt.key}`,
              label: opt.name,
              deathTitle: dTitle,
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
          notesTitle: isMam ? "侏罗纪哺乳线演化观察笔记" : "侏罗纪恐龙线演化观察笔记",
          notes: (level.archiveNotes || []).map(item => ({
            title: item.title,
            unlocked: (ch.notes || []).includes(item.id),
            text: item.text
          })),
          traitHint: isMam
            ? "完成侏罗纪哺乳线断链通关可永久记录早期真兽类奠基特征。"
            : "完成侏罗纪恐龙线驱逐喙嘴龙通关可永久记录早期鸟类奠基特征。",
          traits: ch.cleared
            ? [
                "脊椎", "次生颌", "颌齿", "髓鞘", "成对鼻孔", "颈关节雏形",
                "三对半规管", "高效肾脏", "原始肺", "承重四肢", "登陆",
                "唾液腺与肌肉舌", "角质鳞片", "双循环心脏", "羊膜卵",
                isMam ? "单下颞颥孔" : "双颞颥孔",
                ...(isMam
                  ? ["分化齿列", "骨质次生腭", "触须与穴居", "致密毛发与内温恒温", "三听小骨中耳", "肌肉膈膜与直立轻躯", "泌乳育幼与亲代守巢", "树栖抓握与平衡尾", "高效适应性免疫", "磨楔齿", "早期胎盘与体内孕育"]
                  : ["尿酸排泄", "轻颅直立步态", "单向气囊呼吸", "穿孔髋臼与双足直立", "杂食齿列与弹性食谱", "中空含气骨骼", "原始丝状羽与高速奔袭", "轻量化长前肢", "片状正羽滑翔", "不对称飞羽与弹性叉骨", "林冠扑翼机动"])
              ]
            : []
        };
      }
    };
  }

  Shared.registerChapter(createJurassicPlugin("jurassic_mammal", mamLevel, global.JURASSIC_MAMMAL_PORTRAITS));
  Shared.registerChapter(createJurassicPlugin("jurassic_dinosaur", dinLevel, global.JURASSIC_DINOSAUR_PORTRAITS));
})(window);