// ============================================================================
// 《竞生岛》单机剧情扩展包 第八关（侏罗纪双分支共用引擎 · 2.1 演化博弈版）
// 路径：public/expansions/story-campaign/jurassic-engine.js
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
    "异特龙": ["【九米体型压制】", "【强壮三指猎爪】"],
    "腔骨龙": ["【中空含气骨骼】", "【原始丝状体羽】"],
    "赫氏近鸟龙": ["【黑白带状正羽】", "【轻巧四翼滑翔】"],
    "始祖鸟": ["【不对称飞羽】", "【弹性愈合叉骨】"],
    "角鼻龙": ["【骨质刃状鼻角】", "【锯齿放血长刃齿】"],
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
  const isJurBirdPath = (rs) => Boolean(rs && rs.jurDinoPath === "bird");
  const isJurTerrestrialPath = (rs) => Boolean(rs && (rs.jurDinoPath === "ceratosaurus" || rs.jurDinoPath === "terrestrial_armor"));

  const CP_ORDER = ["choice1", "choice2", "choice3", "choice4"];

  const JUR_LOST_TRAITS = {
    jurassic_mammal: ["羊膜卵"],
    jurassic_dinosaur: ["羊膜卵"]
  };

  const JUR_EGG_GUIDES = {
    jurassic_mammal: [
      { title: "给八米巨兽当挂件", how: "第 1 次抉择选择彩蛋项【A. 抱紧永川龙脚趾蹭电梯】。" },
      { title: "亲手把自己做成琥珀", how: "第 2 次抉择选择彩蛋项【C. 猛吞松脂给内脏刷漆】。" },
      { title: "在霸主嘴边嘬冷饮", how: "第 3 次抉择选择彩蛋项【B. 无齿角质吸管嘴】。" },
      { title: "请八米保安代孵蛋", how: "第 4 次抉择选择彩蛋项【A. 把卵藏进永川龙的午睡窝】。" },
      { title: "给八米房东上门催租", how: "主动多次挑衅 1 号位永川龙，遭其震怒追咬致死。" },
      { title: "走着走着天黑了", how: "在林下受永川龙与蜀龙奔袭踩踏震荡致死。" },
      { title: "暮色枝头的空中外卖", how: "第 6 回合起在树冠层遭巡空喙嘴龙暮色俯冲致死。" },
      { title: "树洞暖窝遭了贼", how: "第 4 次抉择选【C. 厚草树洞守巢】后在终局遭喙嘴龙突袭掏窝致死。" },
      { title: "路边摊吃出了永久房客", how: "在湿热雨季贪吃携带囊蚴的古蝉后，被体内吸虫持续吸食致死。" },
      { title: "主动下锅给房客加餐", how: "第 1 次抉择选【B. 半水生蹼爪泳尾】后在溪流中被水媒吸虫拖垮致死。" },
      { title: "保安集体请了年假", how: "第 2 次抉择选【A. 低温低耗休眠】后因免疫迟缓被吸虫吸干致死。" },
      { title: "对着满桌硬菜下不去嘴", how: "第 3 次抉择选【A. 单一尖锐食虫齿】后在干季古蝉蛰伏期饿死。" },
      { title: "移动无偿献血车", how: "未能及时迁徙喘息或清虫，被侏罗纪吸虫持续吸食致死。" },
      { title: "光顾着躲猫猫，忘了干饭", how: "连续断粮在回合末因高代谢饥饿扣血致死。" },
      { title: "独行至林海晨光", how: "存活至第 24 回合结束，但未能成功育成 2 代新生幼体。" }
    ],
    jurassic_dinosaur: [
      { title: "退潮了才发现没穿泳裤", how: "第 1 次抉择选择彩蛋项【B. 深水桨尾潜艇梦】。" },
      { title: "cosplay 豪猪失败", how: "赫氏近鸟龙线第 2 次抉择选择彩蛋项【B. 背尾硬化羽棘】。" },
      { title: "起飞挺帅，就是忘了装方向盘", how: "赫氏近鸟龙线第 3 次抉择选择彩蛋项【A. 极简短尾减重】。" },
      { title: "铅球试图参加跳高比赛", how: "始祖鸟线第 4 次抉择选择彩蛋项【C. 灌铅重骨俯冲撞击】。" },
      { title: "抄暴龙作业抄早了八千万年", how: "角鼻龙线第 2 次抉择选择彩蛋项【B. 极简双指前肢】。" },
      { title: "非要和带刺仙人掌碰一碰", how: "角鼻龙线第 3 次抉择选择彩蛋项【A. 破甲重颚硬啃剑龙】。" },
      { title: "明明考了98分，同桌考了100", how: "第 1 次抉择选【C. 强壮颌骨与体型增重】演进为角鼻龙，在晚侏罗世与异特龙的正面交锋中力竭战死。" },
      { title: "熬成了河谷钉子户，但地契归别人", how: "角鼻龙路线硬撑至第 22 回合结束，但未能击倒异特龙。" },
      { title: "自带移动桑拿房", how: "角鼻龙线第 2 次抉择选【A. 重装背甲护躯】后在中后期战败。" },
      { title: "主动搬去郊区喝西北风", how: "角鼻龙线第 3 次抉择选【C. 边缘河滩迂回游走】后在后期消耗致死。" },
      { title: "羽量级选手硬闯重量级擂台", how: "走轻量化鸟类路线时，在第 11 回合后主动向地面异特龙发起竞争并战死。" },
      { title: "摸了一下不该摸的尾巴", how: "反复捕食 4 号早期剑龙，被其尾部四枚骨刺反伤带走。" },
      { title: "折翼索伦霍芬上空", how: "与 5 号位喙嘴龙的林冠空域竞争中落败战死。" },
      { title: "没来得及起飞的地面留级生", how: "未能演化不对称飞羽彻底离地，被地面异特龙扑击致死。" },
      { title: "河谷中盘折戟", how: "早中侏罗世与 1 号位双脊龙的竞争摩擦中战死。" },
      { title: "拿了飞行驾照，全程没敢上高速", how: "存活至第 22 回合结束，但未能将 5 号位喙嘴龙驱逐出局。" },
      { title: "忙着仰望星空，忘了低头找饭", how: "连续 2 回合未成功进食，在回合末因饥饿扣血致死。" },
      { title: "还没进正片就领了盒饭", how: "早中侏罗世起步阶段即提前出局。" }
    ]
  };

  const JUR_TRAIT_ICONS = {
    jur_m_q1_B: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M4 15c5-2 9 2 14 0s9 2 14 0" fill="none" stroke="#7dd3fc" stroke-width="1.5" stroke-linecap="round"/><path d="M10 12c4-5 12-5 16 0z" fill="#0d9488" stroke="#99f6e4" stroke-width="1.1"/></svg>`,
    jur_m_q1_C: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M7 18c4-6 9-10 21-13" fill="none" stroke="#34d399" stroke-width="2" stroke-linecap="round"/><path d="M14 13l5-1.5M17 10l5-1.5M11 16l5-1.5" stroke="#fde68a" stroke-width="1.3" stroke-linecap="round"/></svg>`,
    jur_m_q2_A: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M22 4a7 7 0 1 0 6 11 6 6 0 0 1-6-11z" fill="#7dd3fc" stroke="#e0f2fe" stroke-width="1.1"/></svg>`,
    jur_m_q2_B: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><circle cx="18" cy="11" r="7.5" fill="#065f46" stroke="#34d399" stroke-width="1.2"/><path d="M18 7v8M14 11h8" stroke="#fef3c7" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    jur_m_q3_A: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M6 7h24" stroke="#fde68a" stroke-width="1.4"/><path d="M8 7l3 10 3-10M15 7l3 11 3-11M22 7l3 10 3-10" fill="#fef3c7" stroke="#b45309" stroke-width="1"/></svg>`,
    jur_m_q3_C: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M6 8l4 8 4-7 4 7 4-8" fill="#fef3c7" stroke="#b45309" stroke-width="1.1"/><circle cx="27" cy="13" r="3.5" fill="#34d399" stroke="#a7f3d0" stroke-width="1.1"/></svg>`,
    jur_m_q4_B: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M18 19s-9-5-9-11a4.5 4.5 0 0 1 9-2.2A4.5 4.5 0 0 1 27 8c0 6-9 11-9 11z" fill="#be123c" stroke="#fda4af" stroke-width="1.2"/><circle cx="18" cy="10.5" r="2.4" fill="#fef3c7"/></svg>`,
    jur_m_q4_C: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><circle cx="18" cy="11" r="7.5" fill="#44403c" stroke="#fde68a" stroke-width="1.2"/><path d="M13 11h10M18 6v10" stroke="#fef3c7" stroke-width="1.2"/></svg>`,
    jur_d_q1_A: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><polygon points="18,3 28,7 28,15 18,19 8,15 8,7" fill="#78716c" stroke="#fde68a" stroke-width="1.2"/></svg>`,
    jur_d_q1_C: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M6 14l6-8 8 4 9-5-3 12H6z" fill="#b45309" stroke="#fde68a" stroke-width="1.2"/><path d="M12 10l2.5 4M20 10l2.5 4" stroke="#fef3c7" stroke-width="1.3" stroke-linecap="round"/></svg>`,
    jur_d_q1_D: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M27 3C16 4 9 10 7 19c9-2 17-7 20-16z" fill="#0d9488" stroke="#99f6e4" stroke-width="1.2"/><path d="M7 19L21 9" stroke="#fef3c7" stroke-width="1.3" stroke-linecap="round"/></svg>`,
    jur_c_razor_teeth: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M7 6l6 11 5-9 5 9 6-11z" fill="#fef3c7" stroke="#b45309" stroke-width="1.1"/></svg>`,
    jur_d_q2_A: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><circle cx="18" cy="11" r="5.5" fill="#78716c" stroke="#fde68a" stroke-width="1.2"/><path d="M18 2v4M18 16v4" stroke="#fef3c7" stroke-width="1.4"/></svg>`,
    jur_d_q2_C: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M5 13c7-8 19-8 26 0-7 4-19 4-26 0z" fill="#d97706" stroke="#fef3c7" stroke-width="1.2"/><path d="M9 15c6-3 12-3 18 0" fill="none" stroke="#fde68a" stroke-width="1.1"/></svg>`,
    jur_d_q3_B: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M6 11h24" stroke="#fde68a" stroke-width="1.6"/><path d="M18 4v14" stroke="#7dd3fc" stroke-width="1.6"/></svg>`,
    jur_d_q3_C: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M29 3C16 4 8 10 6 19c10-2 19-7 23-16z" fill="#b45309" stroke="#fde68a" stroke-width="1.2"/><path d="M12 16l12-8M9 12l7-1" stroke="#fef3c7" stroke-width="1.2" stroke-linecap="round"/></svg>`,
    jur_d_q4_A: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M5 15L18 4l13 11-13-3.5L5 15z" fill="#7c2d12" stroke="#fca5a5" stroke-width="1.2"/></svg>`,
    jur_d_q4_B: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M4 13c5-6 9-6 14 0 5-6 9-6 14 0" fill="none" stroke="#fef3c7" stroke-width="2" stroke-linecap="round"/><path d="M9 17c5-2.5 13-2.5 18 0" fill="none" stroke="#34d399" stroke-width="1.4" stroke-linecap="round"/></svg>`,
    jur_c_q2_A: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M18 3l11 4v5.5c0 4-5 6.5-11 8-6-1.5-11-4-11-8V7z" fill="#57534e" stroke="#fde68a" stroke-width="1.2"/></svg>`,
    jur_c_q2_C: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M18 3l5 7H13l5-7z" fill="#fde68a" stroke="#b45309" stroke-width="1.1"/><path d="M8 18l10-6 10 6" fill="none" stroke="#fca5a5" stroke-width="1.6" stroke-linecap="round"/></svg>`,
    jur_c_q3_B: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M6 11l6-6 6 4 6-4 6 6-12 8z" fill="#b45309" stroke="#fde68a" stroke-width="1.2"/></svg>`,
    jur_c_q3_C: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M6 16c6-4 18-4 24 0" fill="none" stroke="#fca5a5" stroke-width="1.8" stroke-linecap="round"/></svg>`
  };
  JUR_TRAIT_ICONS["锯齿放血长刃齿"] = JUR_TRAIT_ICONS.jur_c_razor_teeth;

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

  function rollD6() {
    return 1 + Math.floor(Math.random() * 6);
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
  // 演化奇迹归类解析（6 种/关，覆盖全部非正史通关路径）
  // --------------------------------------------------------------------------
  function resolveJurMiracle(level, rs) {
    const list = level.miracles || [];
    const byId = (id) => list.find(m => m.id === id) || list[0] || null;
    const jc = (rs && rs.jurChoices) || {};

    if (level.id === "jurassic_mammal") {
      const wrongKeys = [];
      if (jc.q1 && jc.q1 !== "C") wrongKeys.push("q1");
      if (jc.q2 && jc.q2 !== "B") wrongKeys.push("q2");
      if (jc.q3 && jc.q3 !== "C") wrongKeys.push("q3");
      if (jc.q4 && jc.q4 !== "B") wrongKeys.push("q4");
      if (wrongKeys.length === 0) return null;
      if (wrongKeys.length === 1) {
        if (wrongKeys[0] === "q1") return byId("miracle_jm_otter");
        if (wrongKeys[0] === "q2") return byId("miracle_jm_torpor");
        if (wrongKeys[0] === "q3") return byId("miracle_jm_fang");
        return byId("miracle_jm_nest");
      }
      if (wrongKeys.length === 2) return byId("miracle_jm_stream_hunter");
      return byId("miracle_jm_chimera");
    }

    // 8b 恐龙线：严格区分前置陆地恐龙线（角鼻龙 / 骨甲龙）与解锁后始祖鸟天空线
    if (rs.jurDinoPath === "ceratosaurus") {
      return byId("miracle_din_cerato_king");
    }
    if (rs.jurDinoPath === "terrestrial_armor") {
      return byId("miracle_din_armored_king");
    }
    const wrongKeys = [];
    if (jc.q2 && jc.q2 !== "C") wrongKeys.push("q2");
    if (jc.q3 && jc.q3 !== "C") wrongKeys.push("q3");
    if (jc.q4 && jc.q4 !== "B") wrongKeys.push("q4");
    if (wrongKeys.length === 0) return null;
    if (wrongKeys.length === 1) {
      if (wrongKeys[0] === "q2") return byId("miracle_din_climber");
      if (wrongKeys[0] === "q3") return byId("miracle_din_glider");
      return byId("miracle_din_membrane");
    }
    return byId("miracle_din_chimera");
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
                <p class="mt-2.5 text-xs sm:text-sm text-[#e6f0ed] leading-relaxed">完成第七关三叠纪${escapeHtml(reqName)}正史通关后，第八关侏罗纪对应支线将自动解锁。</p>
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
  // 零侵入增强 2：演化作弊手册追加侏罗纪双分支攻略（含正史与演化奇迹模拟数据）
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
          title: "第八关：侏罗纪林海 · 哺乳线",
          choices: [
            { q: "第 1 次抉择（第 4 回合末）· 潮湿林下的空间突围", a: "正史选【C. 树栖抓握与平衡尾】（B 半水生可触发演化奇迹；A 为即死彩蛋）。" },
            { q: "第 2 次抉择（第 9 回合末）· 高体温警备与体内防线", a: "正史选【B. 高效适应性免疫】（A 低温休眠可触发演化奇迹；C 为即死彩蛋）。" },
            { q: "第 3 次抉择（第 13 回合末）· 颊齿与食谱的跨越", a: "正史选【C. 磨楔齿】（A 单一尖齿可触发演化奇迹；B 为即死彩蛋）。" },
            { q: "第 4 次抉择（第 19 回合末）· 随行摇篮与固定树巢", a: "正史选【B. 早期胎盘与体内孕育】（C 厚草树洞可触发演化奇迹；A 为即死彩蛋）。" }
          ],
          strategy: "前期（R1–R4）：稳步捕食 5 号古蝉维持血线，切忌招惹 1 号永川龙；R2 地面震荡、R3 吸虫转换宿主后迎来第一次抉择。\n中期（R5–R19）：R6 起暮色喙嘴龙巡空树冠，形成“地面恐龙+空中翼龙+体内吸虫”三明治夹击；R9 取得【高效适应性免疫】可同时提升清虫与夜间闪避翼龙俯冲；R10–R13 雨季古蝉带囊蚴、R15–R17 干季古蝉蛰伏，R13 取得【磨楔齿】后可直接啃食 6 号银杏与 8 号松柏洁净球果。\n终局（R20–R24）：R18 狸尾兽退场、R19 演进为中华侏罗兽并取得【早期胎盘与体内孕育】，在最后五回合内发动 2 次【体内孕育】育成 2 代幼体并存活至第 24 回合黎明即可通关。",
          simRate: "1,000 局模拟数据：正史路线（C树栖抓握 + B适应性免疫 + C磨楔齿 + B早期胎盘）胜率约 81.0%（不用羊膜卵约 40.8%）。",
          miracleSimRate: "1,000 局模拟数据（6 种奇迹）：溪影水兽（单错Q1=B）约 37.1%；蛰寒小兽（单错Q2=A）约 32.2%；裂甲尖齿兽（单错Q3=A）约 37.3%；高巢卵兽（单错Q4=C）约 37.0%；潜溪奇齿兽（双错组合）约 15.9%–45.8%；逆林混元兽（三错及全错）约 16.3%–48.2%（均触发演化奇迹并收录日志，不解锁下一关）。"
        },
        {
          id: "jurassic_dinosaur",
          era: "侏罗纪 · 201–145 Ma",
          title: "第八关：侏罗纪河谷 · 恐龙线",
          choices: [
            { q: "第 1 次抉择（第 4 回合末）· 体型的十字路口（四选一）", a: "首周目选【C. 强壮颌骨与体型增重】体验角鼻龙线（直赠【锯齿放血长刃齿】），战败于异特龙或奇迹击败异特龙后永久解锁【D. 轻量化长前肢】开启始祖鸟正史（A 骨板可触发奇迹；B 为即死彩蛋）。" },
            { q: "第 2 次抉择（第 8 回合末）· 羽片结构革新 / 角鼻龙冲刺升级", a: "始祖鸟正史选【C. 片状正羽滑翔】（A 裸肢攀援触发奇迹；B 为即死彩蛋）；角鼻龙线选【C. 鼻角威慑与爆发追击】（A 重甲护躯；B 彩蛋）。" },
            { q: "第 3 次抉择（第 12/14 回合末）· 升力之门 / 角鼻龙血战", a: "始祖鸟正史选【C. 不对称飞羽与弹性叉骨】（B 对称羽衣触发奇迹；A 为即死彩蛋）；角鼻龙线 R14 选【B. 深裂颌肌与耐力冲撞】（C 河滩游走；A 彩蛋）。" },
            { q: "第 4 次抉择（第 15 回合末）· 空域争霸", a: "始祖鸟正史选【B. 林冠扑翼机动】（A 单指皮膜翼触发奇迹；C 为即死彩蛋）。" }
          ],
          strategy: "角鼻龙体验（首周目）：选 C 演进角鼻龙后直赠【锯齿放血长刃齿】，R5–R10 尽情猎杀弯龙并压制双脊龙；R11 异特龙携【九米体型压制】与【羊膜卵】入场后硬拼决战，大概率战败解锁始祖鸟线，若奇迹击倒异特龙则触发【霸谷巨角龙】奇迹并可直达始祖鸟线。\n始祖鸟正史：第 1 题选 D 后优先在 6 号松柏树冠捕虫稳血，避开 4 号剑龙与地面异特龙；R15 取得【林冠扑翼机动】后主动与 5 号喙嘴龙展开空域竞争，将其击退即可通关。",
          simRate: "1,000 局模拟数据：始祖鸟正史路线（D长前肢 + C片状正羽 + C不对称飞羽 + B扑翼机动）胜率约 97.2%（不用羊膜卵约 97.0%）。",
          miracleSimRate: "1,000 局分线模拟（6 种奇迹，均不解锁下一关）：【前置陆地恐龙线】霸谷巨角龙（角鼻龙正面击倒异特龙）约 17.2%（其余 82.8% 败于异特龙解锁始祖鸟）、重甲霸谷龙（Q1=A 骨甲龙击倒异特龙）约 14.1%；【始祖鸟天空线】攀冠爪鸟（单错Q2=A）约 28.9%、宽翼滑降鸟（单错Q3=B）约 25.0%、奇翼膜龙（单错Q4=A）约 35.8%、逆风异羽龙（多错及全错）约 28.4%–46.2%。"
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
  // 核心辅助方法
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
    if (!allo || !allo.alive || allo.species !== "异特龙" || rs.jurAlloEggUsed || allo.hp > 2.5) return false;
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
          <div class="sc-oil-fx-copy">
            <div class="sc-oil-fx-era">${escapeHtml(eraText || "")}</div>
            <div class="sc-oil-fx-title">${escapeHtml(title || "")}</div>
            ${subtitle ? `<div class="sc-oil-fx-sub">${escapeHtml(subtitle)}</div>` : ""}
          </div>
        </div>
      `;
      host.appendChild(wrap);
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        wrap.classList.add("sc-oil-fx-fadeout");
        setTimeout(() => { wrap.remove(); resolve(); }, 340);
      };
      wrap.onclick = finish;
      setTimeout(finish, durationMs);
    });
  };

  StoryCampaign._jurShowStoryModal = async function (ev) {
    if (!ev) return;
    if (ev.preDelayMs && ev.preDelayMs > 0) {
      await this._sleep(ev.preDelayMs);
      if (!this.active) return;
    }
    ensureJurBgm();
    return new Promise((resolve) => {
      this._ensureDomScaffold();
      const sciHtml = ev.scienceBody ? buildScienceBoxHtml(ev.scienceTitle || "古生物科普", ev.scienceBody, false) : "";
      this._showCinemaHtml(`
        <div class="sc-cinema-stage sc-tri-cinema-scroll">
          ${buildSceneHtml(ev.scene || "jur_forest")}
          <div class="sc-cinema-body">
            ${ev.badge ? `<div class="text-[11px] tracking-[0.14em] text-amber-300">${escapeHtml(ev.badge)}</div>` : ""}
            <h2 class="text-lg sm:text-xl text-[#fff5dd] font-serif-title mt-1">${escapeHtml(ev.title || "")}</h2>
            <p class="mt-2.5 text-xs sm:text-sm text-[#e6f0ed] leading-relaxed whitespace-pre-line">${escapeHtml(ev.body || "")}</p>
            ${sciHtml}
          </div>
          <div class="sc-cinema-footer flex items-center justify-end">
            <button type="button" id="sc-jur-story-ok" class="sc-lobby-btn-primary px-5 py-2 rounded-xl text-sm">${escapeHtml(ev.btnText || "继续")}</button>
          </div>
        </div>
      `);
      const okBtn = document.getElementById("sc-jur-story-ok");
      if (okBtn) {
        okBtn.onclick = () => {
          safeSound("click");
          this._hideCinema();
          resolve();
        };
      } else {
        resolve();
      }
    });
  };

  // --------------------------------------------------------------------------
  // 演化抉择弹窗（双栏金色样式 + 随机位置即死彩蛋 + 8b Q1 D 锁始祖鸟）
  // --------------------------------------------------------------------------
  StoryCampaign._jurRunChoice = async function (level, qKey) {
    const q = level.choices && level.choices[qKey];
    if (!q) return null;
    ensureJurBgm();
    const rs = this.runState;
    const isMam = level.id === "jurassic_mammal";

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

      const optionsHtml = q.options.map(opt => {
        const isLockedBird = (level.id === "jurassic_dinosaur" && qKey === "q1" && opt.key === "D" && !birdUnlocked);
        if (isLockedBird) {
          return `
            <button type="button" disabled aria-disabled="true"
              class="sc-milestone-option text-left opacity-55 cursor-not-allowed">
              <div class="text-xs sm:text-sm text-slate-300 font-serif-title">${escapeHtml(opt.key)}. 🔒 尚未领悟的演化方向</div>
              <div class="text-[11px] text-slate-400 mt-1">完成角鼻龙陆地试炼后解锁</div>
            </button>
          `;
        }
        return buildChoiceOptionHtml(opt, "data-jur-opt");
      }).join("");

      this._showCinemaHtml(`
        <div class="sc-cinema-stage sc-tri-cinema-scroll">
          ${buildSceneHtml(sceneKey)}
          <div class="sc-cinema-body">
            <div class="text-[11px] tracking-[0.14em] text-amber-300">${escapeHtml(q.era)}</div>
            <h2 class="text-lg sm:text-xl text-[#fff5dd] font-serif-title mt-1">${escapeHtml(q.title)}</h2>
            <p class="mt-2 text-xs sm:text-sm text-[#e6f0ed] leading-relaxed">${escapeHtml(q.prompt)}</p>
            <div class="mt-3 grid grid-cols-1 gap-2">
              ${optionsHtml}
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

          this._jurRecordChoice(level, `${qKey}_${pickedKey}`);

          // 即死彩蛋选项：当场淘汰、立即终止对局并收录观察笔记，失败页只推荐返回当前彩蛋抉择点
          if (opt.role === "egg") {
            const selfP = this.game && this.game.players && this.game.players[level.playerPid];
            if (selfP) {
              selfP.hp = 0;
              selfP.alive = false;
            }
            this.active = false;
            rs.jurEggCp = q.checkpointKey;
            this._jurRecordNote(level, opt.noteId);
            this._pushState(false);
            this._showFailureScreen(
              {
                noteId: opt.noteId,
                kicker: `演化彩蛋 · ${q.era}`,
                title: opt.deathTitle || opt.label,
                body: opt.deathBody || "",
                hint: "",
                scienceTitle: opt.scienceTitle || "",
                scienceBody: opt.scienceBody || ""
              },
              { jurEggCp: q.checkpointKey }
            );
            resolve(null);
            return;
          }

          rs.jurChoices[qKey] = pickedKey;
          rs.jurPickedTraits.push(opt.traitId);

          const me = this.game.players[level.playerPid];
          if (me) {
            if (!Array.isArray(me.traits)) me.traits = [];
            if (!me.traits.some(t => (typeof t === "string" ? t === opt.name : (t && (t.id === opt.traitId || t.name === opt.name))))) {
              me.traits.push({ id: opt.traitId, name: opt.name, desc: opt.desc });
            }
            const isCerSub = (level.id === "jurassic_dinosaur" && qKey.startsWith("cer_"));
            if (isCerSub) {
              if (pickedKey !== q.correctKey) {
                rs.jurCeratoSubWrong = true;
                if (!rs.jurFirstWrongCp) {
                  rs.jurFirstWrongCp = q.checkpointKey;
                  rs.jurFirstWrongKey = qKey;
                  rs.jurFirstWrongOpt = opt.traitId;
                }
              }
            } else if (pickedKey !== q.correctKey && !(level.id === "jurassic_dinosaur" && qKey === "q1" && (pickedKey === "C" || pickedKey === "A"))) {
              if (!rs.jurFirstWrongCp) {
                rs.jurFirstWrongCp = q.checkpointKey;
                rs.jurFirstWrongKey = qKey;
                rs.jurFirstWrongOpt = opt.traitId;
              }
            }
          }

          this._jurApplyChoiceOutcome(level, qKey, opt);

          const sciHtml = opt.scienceBody ? buildScienceBoxHtml(opt.scienceTitle || "古生物科普", opt.scienceBody, false) : "";

          this._showCinemaHtml(`
            <div class="sc-cinema-stage sc-tri-cinema-scroll">
              ${buildSceneHtml(sceneKey)}
              <div class="sc-cinema-body">
                <div class="text-[11px] tracking-[0.14em] text-amber-300">演化特征 【${escapeHtml(opt.name)}】</div>
                <h2 class="text-lg sm:text-xl text-[#fff5dd] font-serif-title mt-1">${escapeHtml(opt.resultTitle)}</h2>
                <p class="mt-2.5 text-xs sm:text-sm text-[#e6f0ed] leading-relaxed whitespace-pre-line">${escapeHtml(opt.resultBody)}</p>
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
      if (qKey === "q1") {
        if (opt.key === "C") {
          rs.jurCanopyUnlocked = true;
          this._addLog("🌳 你演化出【树栖抓握与平衡尾】，迁徙沿树冠穿行，免疫地面踩踏并获得 2 回合避虫窗口！", "good");
        } else if (opt.key === "B") {
          rs.jurStreamUnlocked = true;
          this._addLog("🌊 你演化出【半水生蹼爪泳尾】，解锁浅溪捕虫与水路迁徙，但淡水中尾蚴活跃度更高。", "info");
        }
      } else if (qKey === "q2") {
        if (opt.key === "B") {
          rs.jurImmunityUpgraded = true;
          rs.jurImmunityLearned = true;
          this._addLog("🛡️ 你演化出【高效适应性免疫】，立即习得免疫抗性且每次遭啃食清除吸虫概率提升至 75%！", "good");
        } else if (opt.key === "A") {
          rs.jurTorporUnlocked = true;
          this._addLog("🌙 你演化出【低温低耗休眠】，耐饥放宽至 3 回合且繁殖回复 +2.5 血，但免疫清除节奏放缓。", "info");
        }
      } else if (qKey === "q3") {
        if (opt.key === "C") {
          rs.jurOmnivoreUnlocked = true;
          this._addLog("🌿 你演化出【磨楔齿】，可直接啃食 6 号银杏与 8 号松柏洁净球果，远离干季断粮与雨季囊蚴！", "good");
        } else if (opt.key === "A") {
          rs.jurSharpInsectTeeth = true;
          this._addLog("🦷 你演化出【单一尖锐食虫齿】，捕食古蝉 100% 命中且回复 +1.5 血，但咬不开球果。", "info");
        }
      } else if (qKey === "q4") {
        if (opt.key === "B") {
          rs.jurPlacentaUnlocked = true;
          rs.jurEggUsed = true;
          me.traits = (me.traits || []).filter(t => (typeof t === "string" ? t !== "羊膜卵" : (t && t.id !== "amniotic_egg" && t.name !== "羊膜卵")));
          this._addLog("✨ 你演化出【早期胎盘与体内孕育】并褪去【羊膜卵】，解锁【体内孕育】随行护幼，彻底告别固定树巢隐患！", "good");
        } else if (opt.key === "C") {
          rs.jurNestUnlocked = true;
          this._addLog("🪺 你演化出【厚草树洞守巢】，保留【羊膜卵】并缩短繁殖冷却，但固守树洞育幼存在遭翼龙掏窝与吸虫回潮风险。", "info");
        }
      }
      return;
    }

    // 8b 恐龙线
    if (qKey === "q1") {
      if (opt.key === "D") {
        rs.jurDinoPath = "bird";
        me.name = "赫氏近鸟龙";
        me.species = "赫氏近鸟龙";
        me.emoji = "🪶";
        me.talent = "中侏罗世四翼带羽小兽脚类：身轻臂长，退出河谷重装内卷，转向林缘与枝头敏捷捕食。";
        this._addLog("🪶 你演进为【赫氏近鸟龙】，转向轻量化与树冠捕虫新赛道！", "good");
      } else if (opt.key === "C") {
        rs.jurDinoPath = "ceratosaurus";
        me.name = "角鼻龙";
        me.species = "角鼻龙";
        me.emoji = "🦖";
        me.talent = "中晚侏罗世六米级陆地悍将：厚重颅骨配【锯齿放血长刃齿】，纵横河谷极具锋芒。";
        if (!me.traits.some(t => t && (t.id === "jur_c_razor_teeth" || t.name === "锯齿放血长刃齿"))) {
          me.traits.push({
            id: "jur_c_razor_teeth",
            name: "锯齿放血长刃齿",
            desc: "修长锋利的上颌刃齿：捕食弯龙与小兽更稳且回复 +1.5 血，与双脊龙竞争时伤害 +0.5 且受伤 -0.5。"
          });
        }
        this._addLog("🦖 你演进为【角鼻龙】并同步获得【锯齿放血长刃齿】，捕猎弯龙与压制双脊龙威力大增！", "good");
      } else if (opt.key === "A") {
        rs.jurDinoPath = "terrestrial_armor";
        rs.jurOsteoderms = true;
        this._addLog("🛡️ 你演化出【背侧密集骨板】，遭遇竞争与扑击时受伤减少 0.5 血，但自重增加略拖慢机动。", "info");
      }
    } else if (qKey === "q2") {
      if (opt.key === "C") {
        rs.jurGlideUnlocked = true;
        this._addLog("🪶 【片状正羽滑翔】成型，可在松柏枝头滑翔避开地面双脊龙压制！", "good");
      } else if (opt.key === "A") {
        rs.jurBareClimbUnlocked = true;
        this._addLog("🧗 【轻捷裸肢攀援】成型，松柏树冠捕虫回复提升至 +1.5 血，但缺少四翼滑翔面。", "info");
      }
    } else if (qKey === "q3") {
      if (opt.key === "C") {
        rs.jurAsymWingUnlocked = true;
        me.name = "始祖鸟";
        me.species = "始祖鸟";
        me.emoji = "🦅";
        me.talent = "晚侏罗世早期鸟类：身披不对称飞羽与弹性叉骨，已叩开天空生态位的大门。";
        this._addLog("🦅 你正式演进为【始祖鸟】，掌握气动升力与空中转向！", "good");
      } else if (opt.key === "B") {
        rs.jurSymWingUnlocked = true;
        this._addLog("🪁 【宽幅对称羽衣】成型，繁殖冷却缩短至 2 回合，但空域急转抗扭偏弱。", "info");
      }
    } else if (qKey === "q4") {
      if (opt.key === "B") {
        rs.jurFlightCombatUnlocked = true;
        this._addLog("🌤️ 【林冠扑翼机动】成型，与喙嘴龙空域竞争攻守占优，主动将其逐出长空吧！", "good");
      } else if (opt.key === "A") {
        rs.jurMembraneWingUnlocked = true;
        this._addLog("🦇 【单指宽幅皮膜翼】成型，空域竞争胜出可造成 2 血重创，但平局与落败更易撕裂失血。", "info");
      }
    } else if (qKey === "cer_q2") {
      if (opt.key === "C") {
        rs.jurCeratoHorn = true;
        this._addLog("🦏 【鼻角威慑与爆发追击】成型，竞争胜出额外 +0.5 血伤害且捕猎更稳！", "good");
      } else if (opt.key === "A") {
        rs.jurCeratoArmor = true;
        this._addLog("🛡️ 【重装背甲护躯】成型，竞争受伤减少 0.5 血，但负重令捕猎回血略降。", "info");
      }
    } else if (qKey === "cer_q3") {
      if (opt.key === "B") {
        rs.jurCeratoJaw = true;
        this._addLog("🔥 【深裂颌肌与耐力冲撞】成型，正面与异特龙交锋时额外 +0.5 血伤害！", "good");
      } else if (opt.key === "C") {
        rs.jurCeratoEdge = true;
        this._addLog("🏞️ 【边缘河滩迂回游走】成型，异特龙主动发起冲突的频率降低，但边缘猎物稀疏。", "info");
      }
    }
  };

  // --------------------------------------------------------------------------
  // 判定本回合季节状态
  // --------------------------------------------------------------------------
  function syncJurSeasonState(engine, level) {
    const r = engine.game.roundNum;
    const rs = engine.runState;
    if (level.id === "jurassic_mammal") {
      const rainyRounds = [10, 11, 12, 13, 21, 22];
      const dryRounds = [15, 16, 17];
      rs.jurCicadaInfected = rainyRounds.includes(r);
      rs.jurCicadaDormant = dryRounds.includes(r);
      if (rs.jurCicadaDormant) {
        engine.game.currentEvent = "干季虫荒";
        engine.game.currentEventDesc = "古蝉潜藏地下不可捕食，须靠球果、浅溪或休整渡过";
        setJurBodyTone("sc-jur-body-dry");
      } else if (rs.jurCicadaInfected) {
        engine.game.currentEvent = r >= 20 ? "终局雨夜夹击" : "湿热季风雨";
        engine.game.currentEventDesc = "林间湿热多雨，古蝉易带囊蚴，暮色喙嘴龙仍在树冠巡航";
        setJurBodyTone("sc-jur-body-rain");
      } else if (r >= 20) {
        engine.game.currentEvent = "随行摇篮终局";
        engine.game.currentEventDesc = "在永川龙、喙嘴龙与吸虫夹击下育成 2 代幼体并活至第 24 回合";
        setJurBodyTone("sc-jur-body-apex");
      } else {
        engine.game.currentEvent = r >= 6 ? "暮色立体林海" : "侏罗纪温带林海";
        engine.game.currentEventDesc = level.goalShort;
        setJurBodyTone("sc-jur-body-forest");
      }
      return;
    }
    if (r >= 11) {
      const birdMode = isJurBirdPath(rs);
      engine.game.currentEvent = birdMode ? "双霸主时代" : "陆地王座之战";
      engine.game.currentEventDesc = birdMode
        ? "避开地面异特龙，与 5 号位喙嘴龙争夺林冠空域"
        : "异特龙携【九米体型压制】入场，展开公平六面骰陆地对决";
      setJurBodyTone("sc-jur-body-apex");
    } else {
      engine.game.currentEvent = "侏罗纪河谷与林缘";
      engine.game.currentEventDesc = level.goalShort;
      setJurBodyTone("sc-jur-body-forest");
    }
  }

  // --------------------------------------------------------------------------
  // 失败、演化奇迹与正史胜利触发
  // --------------------------------------------------------------------------
  StoryCampaign._jurTriggerFailure = function (level, noteId, customRetry) {
    if (!this.active) return;
    this.active = false;
    this._jurRunSeq = (this._jurRunSeq || 0) + 1;
    if (this.game) this.game.myPrompt = null;
    const note = (level.archiveNotes || []).find(n => n.id === noteId) || {
      id: noteId,
      title: "演化中断",
      text: "你在侏罗纪的演化之路戛然而止。",
      hint: ""
    };
    this._jurRecordNote(level, note.id);
    const rs = this.runState || {};
    let extraUnlockText = "";

    // 角鼻龙线在 R11+ 遭遇异特龙后战败或超时（无论是否选错子题，只要亲历异特龙压制即可永久解锁 D 始祖鸟线！）
    if (level.id === "jurassic_dinosaur" && isJurTerrestrialPath(rs) && (this.game.roundNum >= 11 || note.id === "jd_cerato_runnerup" || note.id === "jd_cerato_margin")) {
      const ch = getChapterLedger(this.ledger, level.id);
      if (!ch.birdBranchUnlocked) {
        ch.birdBranchUnlocked = true;
        saveLedger(this.ledger);
        extraUnlockText = "\n\n✨ 你已亲身领教晚侏罗世陆地赛道的极限内卷！第 1 次抉择全新选项【D. 轻量化长前肢】现已永久解锁，返回第 1 次抉择即可直接开启始祖鸟天空之路。";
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
      customRetry || { jurFirstWrongCp: rs.jurFirstWrongCp || null, jurEggCp: rs.jurEggCp || null }
    );
  };

  StoryCampaign._jurTriggerOutcome = async function (level) {
    if (!this.active) return;
    const rs = this.runState || {};
    const miracle = resolveJurMiracle(level, rs);
    if (miracle) {
      await this._jurTriggerMiracle(level, miracle);
      return;
    }
    await this._jurTriggerVictory(level);
  };

  StoryCampaign._jurTriggerMiracle = async function (level, miracle) {
    if (!this.active) return;
    const rs = this.runState || {};
    const isCeratoKing = (level.id === "jurassic_dinosaur" && (miracle.id === "miracle_din_cerato_king" || miracle.id === "miracle_din_armored_king"));
    if (isCeratoKing) {
      const ch = getChapterLedger(this.ledger, level.id);
      if (!ch.birdBranchUnlocked) {
        ch.birdBranchUnlocked = true;
        saveLedger(this.ledger);
      }
    }
    this._addLog(`✨ 触发侏罗纪演化奇迹：你以「${miracle.speciesName}」逆势通关！（不解锁下一关）`, "good");
    this._pushState(false);
    await this._sleep(480);
    if (!this.active) return;

    const opts = {
      chapterId: level.id,
      scene: level.id === "jurassic_mammal" ? "jur_canopy_dawn" : (isCeratoKing ? "jur_allosaurus" : "jur_first_flight"),
      replayLabel: "重温本关（挑战正史）",
      onReplay: () => this.startChapter(level.id, true)
    };

    if (isCeratoKing && this.checkpoints && this.checkpoints.choice1) {
      opts.extraBtnLabel = "🦅 直达始祖鸟线（回到第 1 次抉择）";
      opts.lockNote = "🔒 此胜利属于角鼻龙平行「演化奇迹」，已永久收录至演化日志，且第 1 次抉择【D. 轻量化长前肢】已解锁！点击下方绿色按钮即可直达始祖鸟线完成真正通关。";
      opts.onExtraBtn = () => {
        resumeJurCheckpoint(this, "choice1");
      };
    }

    this.active = false;
    this._jurRunSeq = (this._jurRunSeq || 0) + 1;
    if (this.game) this.game.myPrompt = null;
    if (typeof this._showMiracleVictoryScreen === "function") {
      this._showMiracleVictoryScreen(miracle, opts);
    }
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

    this.active = false;
    this._jurRunSeq = (this._jurRunSeq || 0) + 1;
    if (this.game) this.game.myPrompt = null;
    this._ensureDomScaffold();
    const sciHtml = v.scienceBody ? buildScienceBoxHtml(v.scienceTitle || "古生物科普", v.scienceBody, false) : "";
    this._showCinemaHtml(`
      <div class="sc-cinema-stage sc-tri-cinema-scroll">
        ${buildSceneHtml(v.scene)}
        <div class="sc-cinema-body">
          <div class="text-[11px] tracking-[0.14em] text-emerald-300">通关达成 · ${escapeHtml(v.era)}</div>
          <h2 class="text-xl sm:text-2xl text-[#fff5dd] font-serif-title mt-1">${escapeHtml(v.title)}</h2>
          <p class="mt-2.5 text-xs sm:text-sm text-[#e6f0ed] leading-relaxed whitespace-pre-line">${escapeHtml(v.body)}</p>
          ${sciHtml}
        </div>
        <div class="sc-cinema-footer flex flex-wrap items-center justify-end gap-2">
          <button type="button" id="sc-jur-win-ledger" class="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-amber-100 text-xs sm:text-sm transition">📜 查看演化日志</button>
          <button type="button" id="sc-jur-win-lobby" class="sc-lobby-btn-primary px-5 py-2 rounded-xl text-sm">返回战役大厅</button>
        </div>
      </div>
    `);
    const ledgerBtn = document.getElementById("sc-jur-win-ledger");
    const lobbyBtn = document.getElementById("sc-jur-win-lobby");
    if (ledgerBtn) {
      ledgerBtn.onclick = () => {
        safeSound("click");
        if (typeof this.exit === "function") this.exit();
        if (typeof this.openLedger === "function") this.openLedger(level.id);
      };
    }
    if (lobbyBtn) {
      lobbyBtn.onclick = () => {
        safeSound("click");
        if (typeof this.exit === "function") this.exit();
      };
    }
  };

  // --------------------------------------------------------------------------
  // 细化死因判定（杜绝笼统兜底文案）
  // --------------------------------------------------------------------------
  StoryCampaign._jurResolveDeathNoteId = function (level, causeTag) {
    const rs = this.runState || {};
    if (level.id === "jurassic_mammal") {
      if (causeTag === "provoke") return "jm_provoke_dino";
      if (causeTag === "trample") return "jm_trampled";
      if (causeTag === "nest_raid") return "jm_nest_raided";
      if (causeTag === "ptero_snatch") return "jm_ptero_snatch";
      if (causeTag === "missed_brood") return "jm_missed_brood";
      if (causeTag === "starve") {
        if (rs.jurSharpInsectTeeth && rs.jurCicadaDormant) return "jm_dry_starve";
        return "jm_starve";
      }
      if (causeTag === "parasite") {
        if (rs.jurOralCystInfected) return "jm_rainy_cicada_cyst";
        if (rs.jurStreamUnlocked) return "jm_stream_drained";
        if (rs.jurTorporUnlocked) return "jm_torpor_drained";
        return "jm_drained";
      }
      return "jm_drained";
    }

    // 8b 恐龙线
    if (causeTag === "stego") return "jd_stego_spike";
    if (causeTag === "starve") return "jd_starve";
    if (isJurTerrestrialPath(rs)) {
      if (causeTag === "timeout") return "jd_cerato_margin";
      if (rs.jurCeratoEdge) return "jd_cerato_edge_fall";
      if (rs.jurCeratoArmor) return "jd_cerato_armor_fall";
      return "jd_cerato_runnerup";
    }
    if (causeTag === "feather_vs_allo") return "jd_feather_vs_allo";
    if (causeTag === "ptero") return "jd_ptero_down";
    if (causeTag === "allosaurus") return "jd_allo_crush";
    if (causeTag === "rival") return "jd_dilo_clash";
    if (causeTag === "timeout") return "jd_no_drive_ptero";
    return "jd_stage1_fail";
  };

  // --------------------------------------------------------------------------
  // 0 号位 侏罗纪吸虫行动逻辑（完全公平，无暗改必杀与锁血）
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

    const playerImmune = Boolean(me && r <= (me.migrateImmuneUntilRound || 0));

    if (isMam) {
      const yong = this.game.players[1];
      const castor = this.game.players[4];
      if (r === 3) {
        para.finalHostId = 1;
        if (!para.intermediateHostIds.includes(2)) para.intermediateHostIds.push(2);
        this._addLog("🪱 侏罗纪吸虫发动【宿主转换】，将 1 号位永川龙锁定为终宿主，你沦为中间宿主！", "warn");
        this._emitAction(0, 1, "parasite", "🪱", "终宿主转换", "attack");
        this._pushState(false);
        await this._sleep(AI_PARASITE_MS);
      } else if (r >= 4) {
        if (yong && yong.alive) para.finalHostId = 1;
        if (castor && castor.alive && !para.intermediateHostIds.includes(4)) {
          para.intermediateHostIds.push(4);
        }
        // 吸虫不再死等每 3 回合：只要玩家未处于迁徙免疫期，吸虫就会主动寻机再次将玩家锁为中间宿主！
        if (me && me.alive && !playerImmune && !para.intermediateHostIds.includes(2)) {
          const mamWrongs = (rs.jurStreamUnlocked ? 1 : 0) + (rs.jurTorporUnlocked ? 1 : 0) + (rs.jurNestUnlocked ? 1 : 0);
          let relockProb = 0;
          if (r <= 9) {
            // 早中盘（Q2 前）：高频施压，让玩家切身感受迁徙喘息结束后的反复纠缠
            relockProb = rs.jurStreamUnlocked ? 0.92 : 0.80;
          } else if (r <= 19) {
            // 中盘（R10–R19）：吸虫作为持续支线压力反复试探
            relockProb = (rs.jurStreamUnlocked || rs.jurTorporUnlocked) ? 0.82 : 0.52;
          } else {
            // 终局夹击期（R20–R24）：树冠胎生大幅压低复染，半水生/休眠/固定草巢更易复染
            if (mamWrongs === 0) relockProb = rs.jurCicadaInfected ? 0.30 : 0.18;
            else relockProb = 0.68;
          }
          if (relockProb > 0 && Math.random() < relockProb) {
            para.intermediateHostIds.push(2);
            if (rs.jurNestUnlocked && r >= 21) rs.jurNestRelapsed = true;
            this._addLog(
              rs.jurStreamUnlocked
                ? "🌊 迁徙避虫窗口已过，溪流中密集的吸虫尾蚴再度将你锁定为中间宿主！"
                : (rs.jurNestUnlocked && r >= 21
                  ? "🪺 树洞厚草巢回潮，潜伏的吸虫幼虫顺巢再次将你锁定为中间宿主！"
                  : "🪱 迁徙避虫窗口已过，侏罗纪吸虫借林间湿气再次将你锁定为中间宿主！"),
              "warn"
            );
            this._pushState(false);
            await this._sleep(AI_PARASITE_MS);
          }
        }
      }
    } else if (r >= 3 && r % 3 === 0) {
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
      this._addLog(`🪱 侏罗纪吸虫完成宿主轮换，稳固终宿主${apex ? apex.name : "大型掠食者"}。`, "info");
      this._pushState(false);
      await this._sleep(AI_PARASITE_MS);
    }

    // 清理已退场的中间宿主
    para.intermediateHostIds = para.intermediateHostIds.filter(pid => {
      const t = this.game.players[pid];
      return t && t.alive;
    });

    // 优先啃食中间宿主
    const biteableInter = para.intermediateHostIds.filter(pid => {
      const t = this.game.players[pid];
      if (!t || !t.alive) return false;
      if (pid === level.playerPid && rs.jurMigrateSkipParasite) return false;
      return true;
    });

    if (biteableInter.length > 0) {
      let targetPid = biteableInter[0];
      if (isMam && biteableInter.includes(2)) targetPid = 2;
      else if (!isMam) targetPid = (!rs.jurPteroActive && biteableInter.includes(5)) ? 5 : (biteableInter.includes(3) ? 3 : biteableInter[0]);

      const target = this.game.players[targetPid];
      // 显性机制：常规中间宿主啃食 -1 血；雨季经口吞下囊蚴后脏器寄生加重至 -1.5 血（被免疫清除即解除）
      const dmg = (isMam && targetPid === 2 && (rs.jurOralCystInfected || rs.jurStreamUnlocked)) ? 1.5 : 1;
      this._jurApplyHp(target, -dmg);
      this._jurApplyHp(para, 0.5);
      this._emitPredation(0, targetPid, `吸虫啃食-${fmtHp(dmg)}`, "attack");
      const cystNote = (target.isSelf && rs.jurOralCystInfected) ? "（经口囊蚴定居使消耗加重）" : "";
      this._addLog(`🪱 侏罗纪吸虫啃食中间宿主【${target.name}】（-${fmtHp(dmg)} 血）${cystNote}，自身恢复 +0.5 血。`, target.isSelf ? "bad" : "info");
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

        // 本体免疫抗性判定：累计受寄生伤害 >= 2 习得（基础 50%；Q2=B 提升至 75%；Q2=A 低温休眠为 35%）
        if (rs.jurParasiteDmgTaken >= 2 && !rs.jurImmunityLearned) {
          rs.jurImmunityLearned = true;
          this._addLog("🛡️ 累计承受吸虫伤害达到 2 点，你习得了本体【免疫抗性】！", "good");
        }
        // R3 首次宿主转换当回合不瞬间清除，保证宿主转换剧情与体感一致；经口囊蚴首次啃食时清除率减半
        if (rs.jurImmunityLearned && target.alive && (!isMam || r >= 4)) {
          let clearProb = rs.jurImmunityUpgraded ? 0.75 : (rs.jurTorporUnlocked ? 0.40 : 0.50);
          if (isMam && rs.jurOralCystFresh) {
            clearProb *= 0.5;
            rs.jurOralCystFresh = false;
          }
          if (Math.random() < clearProb) {
            para.intermediateHostIds = para.intermediateHostIds.filter(id => id !== 2);
            rs.jurOralCystInfected = false;
            rs.jurOralCystFresh = false;
            rs.jurParasiteClears = (rs.jurParasiteClears || 0) + 1;
            this._addLog(`✨ 【免疫抗性】生效！你成功将体内的侏罗纪吸虫清除出体外！`, "good");
            this._emitAction(2, 0, "defense", "🛡️", "免疫清除", "defend");
            this._pushState(false);
            await this._sleep(240);
          }
        }
      }
      return;
    }

    // 若无中间宿主可咬，检查终宿主
    const defHost = this.game.players[para.finalHostId];
    if (defHost && defHost.alive && defHost.hp > 2.5) {
      if (defHost.isSelf && rs.jurMigrateSkipParasite) {
        this._jurApplyHp(para, -1);
        this._addLog(`🪱 你借迁徙避开了吸虫啃食，侏罗纪吸虫空咬受饥 -1 血（剩余 ${fmtHp(para.hp)}）。`, "good");
      } else {
        this._jurApplyHp(defHost, -0.5);
        this._jurApplyHp(para, 0.5);
        this._emitPredation(0, defHost.pid, "吸虫轻咬-0.5", "attack");
        this._addLog(`🪱 侏罗纪吸虫轻咬终宿主【${defHost.name}】（-0.5 血）。`, defHost.isSelf ? "warn" : "info");
        if (defHost.isSelf) {
          rs.jurParasiteDmgTaken = (rs.jurParasiteDmgTaken || 0) + 0.5;
        }
      }
    } else {
      this._jurApplyHp(para, -1);
      this._addLog(`🪱 无合适宿主可啃，侏罗纪吸虫饥饿自损 -1 血（剩余 ${fmtHp(para.hp)}）。`, "info");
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

    // 8a 永川龙
    if (level.id === "jurassic_mammal") {
      if (rs.jurYongEnraged && me && me.alive) {
        this._jurApplyHp(me, -2);
        this._jurApplyHp(rival, 1);
        this._emitPredation(rival.pid, me.pid, "震怒追咬-2", "attack");
        this._addLog("🦖 被激怒的永川龙无视其余猎物，对你发动追咬（你 -2 血，永川龙 +1 血）！", "dmg");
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
          this._addLog("🦖 永川龙突袭 3 号位蜀龙，被蜀龙挥动尾锤挡下。", "info");
        } else {
          const dmg = roll < 0.78 ? 1 : 2;
          this._jurApplyHp(shuno, -dmg);
          this._jurApplyHp(rival, 1);
          this._emitPredation(rival.pid, shuno.pid, `捕食-${dmg}`, "attack");
          this._addLog(`🦖 永川龙捕食蜀龙成功（蜀龙 -${dmg}，永川龙 +1）。`, "info");
        }
      } else {
        this._jurApplyHp(rival, 0.5);
      }
      this._pushState(false);
      await this._sleep(AI_CARNIVORE_MS);

      // R2 林下震荡（前置威胁，在 Q1 之前）
      if (r === 2 && !rs.jurFirstTrampleDone && me && me.alive) {
        rs.jurFirstTrampleDone = true;
        triggerJurScreenShake();
        this._jurApplyHp(me, -0.5);
        this._emitAction(me.pid, me.pid, "damage", "warn", "林下震荡-0.5", "env");
        this._addLog("💥 永川龙与蜀龙在林下奔袭掀起剧烈震荡与飞溅泥块，你受创 -0.5 血！", "dmg");
        this._pushState(false);
        await this._sleep(480);
        if (!me.alive) {
          this._jurTriggerFailure(level, "jm_trampled");
          return;
        }
        if (level.storyEvents && level.storyEvents.firstGroundTrample) {
          await this._jurShowStoryModal({ ...level.storyEvents.firstGroundTrample, preDelayMs: 360 });
        }
      }
      return;
    }

    // 8b 恐龙线：R1–R10 双脊龙，R11+ 异特龙
    const isAllo = r >= 11;
    const campto = this.game.players[3];
    const stego = this.game.players[4];

    // R3 双脊龙前置示威（让玩家在 Q1 前切身感受到河谷压力）
    if (r === 3 && !rs.jurDiloPressureDone && me && me.alive) {
      rs.jurDiloPressureDone = true;
      this._jurApplyHp(me, -0.5);
      this._emitPredation(rival.pid, me.pid, "领地示威-0.5", "attack");
      this._addLog("🦖 双脊龙冲你发起领地示威擦伤 -0.5 血，河谷竞争骤然升温！", "warn");
      this._pushState(false);
      await this._sleep(460);
      if (!me.alive) {
        this._jurTriggerFailure(level, "jd_dilo_clash");
        return;
      }
      if (level.storyEvents && level.storyEvents.diloPressureR3) {
        await this._jurShowStoryModal({ ...level.storyEvents.diloPressureR3, preDelayMs: 320 });
        if (!this.active) return;
      }
    }

    // 场景 A：R11+ 异特龙面对【角鼻龙】——完全公平 1d6 + 显性【九米体型压制】(+0.5 冲撞伤害) + 羊膜卵
    if (isAllo && isJurTerrestrialPath(rs)) {
      await this._jurCheckAlloAmnioticEgg(level);
      if (!this.active) return;

      const engageProb = rs.jurCeratoEdge ? 0.35 : 0.85;
      if (rival.hp >= 3.5 && Math.random() < engageProb) {
        const myRoll = rollD6();
        const alloRoll = rollD6();
        let myDmg = 1;
        let alloDmg = 1;
        let outcome = "平局";
        if (myRoll > alloRoll) {
          myDmg = 0.5;
          alloDmg = 1.5;
          outcome = "角鼻龙占优";
        } else if (myRoll < alloRoll) {
          myDmg = 1.5;
          alloDmg = 0.5;
          outcome = "异特龙占优";
        }
        // 显性【九米体型压制】：异特龙对较小陆地食肉动物在平局与胜出时额外造成 +1 冲撞伤害（落败仍 +0.5）
        myDmg += (myRoll <= alloRoll ? 1 : 0.5);
        if (rs.jurCeratoArmor || rs.jurOsteoderms) myDmg = Math.max(0.5, myDmg - 0.5);
        if (rs.jurCeratoJaw && myRoll > alloRoll) alloDmg += 0.5;

        this._jurApplyHp(me, -myDmg);
        this._jurApplyHp(rival, -alloDmg);
        this._emitPredation(rival.pid, me.pid, `陆地竞争-${fmtHp(myDmg)}`, "attack");
        this._addLog(
          `⚔️ 异特龙向你发起领地竞争（你 ${myRoll} 点 vs 异特龙 ${alloRoll} 点，${outcome}，含九米体型压制）：你 -${fmtHp(myDmg)} 血，异特龙 -${fmtHp(alloDmg)} 血！`,
          myRoll > alloRoll ? "info" : "bad"
        );
        this._pushState(false);
        await this._sleep(AI_CARNIVORE_MS);

        if (!rival.alive) {
          this._addLog("🌟 不可思议！你以六米角鼻龙之躯正面击倒了九米霸主异特龙！", "good");
          this._pushState(true);
          await this._sleep(650);
          await this._jurTriggerOutcome(level);
          return;
        }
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

    // 场景 B：R11+ 异特龙面对未能彻底离地的非角鼻龙玩家（尚未获得【不对称飞羽】且未靠【宽幅对称羽衣】升空）
    if (isAllo && isJurBirdPath(rs) && !rs.jurAsymWingUnlocked && !rs.jurSymWingUnlocked && r >= 13 && Math.random() < 0.55) {
      let dmg = 1.5;
      if (rs.jurOsteoderms) dmg = Math.max(0.5, dmg - 0.5);
      this._jurApplyHp(me, -dmg);
      this._emitPredation(rival.pid, me.pid, `地面压制-${fmtHp(dmg)}`, "attack");
      this._addLog(`🦖 你尚未彻底离地，遭地面异特龙袭扰 -${fmtHp(dmg)} 血！`, "bad");
      this._pushState(false);
      await this._sleep(AI_CARNIVORE_MS);
      if (!me.alive) {
        this._jurTriggerFailure(level, this._jurResolveDeathNoteId(level, "allosaurus"));
        return;
      }
      await this._jurCheckAmnioticEgg(level);
      return;
    }

    // 场景 C：早中盘（R5–R10）双脊龙向轻骨树栖小恐龙持续施压（未掌握片状正羽滑翔前高压扑击，掌握滑翔后大幅避开）
    if (!isAllo && r >= 5 && isJurBirdPath(rs)) {
      const hasGlide = Boolean(rs.jurGlideUnlocked);
      const harassProb = hasGlide ? 0.15 : 0.65;
      if (Math.random() < harassProb) {
        const dmg = hasGlide ? 1 : 1.5;
        this._jurApplyHp(me, -dmg);
        this._emitPredation(rival.pid, me.pid, `林缘扑击-${fmtHp(dmg)}`, "attack");
        this._addLog(
          hasGlide
            ? `🦖 双脊龙跃起截击，幸好你凭【片状正羽滑翔】卸去大半力道（仅 -${fmtHp(dmg)} 血）。`
            : `🦖 双脊龙趁你尚未掌握林冠滑翔，顺着低枝猛扑过来（-${fmtHp(dmg)} 血）！`,
          hasGlide ? "warn" : "bad"
        );
        this._pushState(false);
        await this._sleep(AI_CARNIVORE_MS);
        if (!me.alive) {
          this._jurTriggerFailure(level, this._jurResolveDeathNoteId(level, "rival"));
          return;
        }
        await this._jurCheckAmnioticEgg(level);
        return;
      }
    }

    // 常规捕食弯龙 / 早期剑龙回血
    const prey = (campto && campto.alive) ? campto : (stego && stego.alive ? stego : null);
    if (prey) {
      const blockProb = prey.pid === 4 ? (isAllo ? 0.30 : 0.55) : (isAllo ? 0.15 : 0.25);
      if (Math.random() < blockProb) {
        this._emitAction(prey.pid, rival.pid, "defense", "shield", "防御成功", "defend");
        this._addLog(`🦖 ${rival.name}捕食${prey.name}被对方成功防住。`, "info");
      } else {
        const dmg = isAllo ? 1.5 : 1;
        const healGain = isAllo ? (rival.hp <= 3.5 ? 2 : 1.5) : 1;
        this._jurApplyHp(prey, -dmg);
        this._jurApplyHp(rival, healGain);
        this._emitPredation(rival.pid, prey.pid, `捕食-${fmtHp(dmg)}`, "attack");
        this._addLog(`🦖 ${rival.name}捕食${prey.name}成功（-${fmtHp(dmg)}），自身恢复 +${fmtHp(healGain)} 血。`, "info");
      }
    }
    this._pushState(false);
    await this._sleep(AI_CARNIVORE_MS);
  };

  // --------------------------------------------------------------------------
  // 8a 顶层夹击：树冠上空暮色喙嘴龙巡航（R6 起激活，形成地面恐龙+空中翼龙+体内吸虫三明治压力）
  // --------------------------------------------------------------------------
  StoryCampaign._jurRunCanopyPteroThreat = async function (level) {
    if (level.id !== "jurassic_mammal") return;
    const r = this.game.roundNum;
    const rs = this.runState;
    const me = this.game.players[level.playerPid];
    if (r < 6 || !me || !me.alive) return;

    // R6 首次暮色俯冲登场（让玩家切身感受“上树也有天敌”）
    if (r === 6 && !rs.jurMamPteroDebutDone) {
      rs.jurMamPteroDebutDone = true;
      this._jurApplyHp(me, -0.5);
      this._emitAction(me.pid, me.pid, "damage", "warn", "喙嘴龙掠袭-0.5", "attack");
      this._addLog("🦅 暮色中喙嘴龙展开宽阔翼膜低空掠过松柏树梢，尖喙擦伤你 -0.5 血！", "warn");
      this._pushState(false);
      await this._sleep(460);
      if (!me.alive) {
        this._jurTriggerFailure(level, "jm_ptero_snatch");
        return;
      }
      if (level.storyEvents && level.storyEvents.pteroCanopyDebut) {
        await this._jurShowStoryModal({ ...level.storyEvents.pteroCanopyDebut, preDelayMs: 320 });
      }
      return;
    }

    // R7–R24 喙嘴龙常规暮色巡空判定（显性生理权衡）
    let swoopProb = 0.28;
    let dmg = 1;
    if (r >= 10) {
      if (rs.jurImmunityUpgraded) {
        // 高体温灵敏听觉反射：可凭三听小骨提前闪避大部分俯冲
        swoopProb = 0.10;
      } else if (rs.jurTorporUnlocked) {
        // 低温休眠反应慢半拍：更容易被暮色喙嘴龙抓住破绽（若潜伏溪影则略减轻直击伤）
        swoopProb = rs.jurStreamUnlocked ? 0.34 : 0.44;
        dmg = rs.jurStreamUnlocked ? 1 : 1.5;
      } else {
        swoopProb = 0.28;
      }
      if (rs.jurStreamUnlocked && rs.jurCicadaDormant) {
        // 干季浅溪水位骤降，缺乏树冠遮蔽的裸露溪滩极易遭喙嘴龙俯冲
        swoopProb = Math.max(swoopProb, 0.55);
        dmg = 1.5;
      }
      if (r >= 20 && rs.jurNestUnlocked) {
        // 固定树洞草巢气味外泄，终局吸引高频掏窝俯冲
        swoopProb = Math.max(swoopProb, 0.50);
        dmg = 1.5;
      }
    }

    if (Math.random() < swoopProb) {
      this._jurApplyHp(me, -dmg);
      this._emitAction(me.pid, me.pid, "damage", "warn", `喙嘴龙俯冲-${fmtHp(dmg)}`, "attack");
      this._addLog(
        (r >= 20 && rs.jurNestUnlocked)
          ? `🦅 暮色喙嘴龙循着树洞草巢气味突袭俯冲，造成 -${fmtHp(dmg)} 血创伤！`
          : `🦅 喙嘴龙掠过松柏林冠发动暮色俯冲，你闪避不及受创 -${fmtHp(dmg)} 血！`,
        "bad"
      );
      this._pushState(false);
      await this._sleep(420);
      if (!me.alive) {
        this._jurTriggerFailure(level, this._jurResolveDeathNoteId(level, (r >= 20 && rs.jurNestUnlocked) ? "nest_raid" : "ptero_snatch"));
        return;
      }
      await this._jurCheckAmnioticEgg(level);
    }
  };

  // --------------------------------------------------------------------------
  // 食草动物与植物（及 8b 5 号位喙嘴龙）回合逻辑
  // --------------------------------------------------------------------------
  StoryCampaign._jurRunHerbivoresAndPlants = async function (level) {
    const r = this.game.roundNum;
    const rs = this.runState;
    const isMam = level.id === "jurassic_mammal";
    const me = this.game.players[level.playerPid];

    for (const pid of [3, 4, 5]) {
      const h = this.game.players[pid];
      if (!h) continue;
      if (!h.alive) {
        if (!isMam && pid === 3) {
          h.alive = true;
          h.exitLabel = null;
          h.hp = 4.5;
          this._addLog("🦕 新一群弯龙沿泛滥平原迁入河谷，补充了草食群落。", "info");
        }
        continue;
      }
      this.game.activePid = pid;

      // 8b R11+ 5 号位喙嘴龙
      if (!isMam && pid === 5 && rs.jurPteroActive) {
        if (r === 11 && !rs.jurPteroPressureDone && me && me.alive) {
          rs.jurPteroPressureDone = true;
          this._jurApplyHp(me, -0.5);
          this._emitPredation(5, me.pid, "空域俯冲-0.5", "attack");
          this._addLog("🦅 喙嘴龙掠过松柏树梢俯冲示威，掀起的乱流擦伤你 -0.5 血！", "warn");
          this._pushState(false);
          await this._sleep(AI_HERBIVORE_MS);
          if (!me.alive) {
            this._jurTriggerFailure(level, "jd_ptero_down");
            return;
          }
          if (level.storyEvents && level.storyEvents.pteroPressureR11) {
            await this._jurShowStoryModal({ ...level.storyEvents.pteroPressureR11, preDelayMs: 320 });
            if (!this.active) return;
          }
          continue;
        }

        // 喙嘴龙自身续航与主动巡空施压（完全公平：无锁血）
        if (r <= 15 && h.hp < 5.5) {
          this._jurApplyHp(h, 1.5);
          this._addLog("🦅 喙嘴龙掠过潟湖水面捕鱼，恢复 +1.5 血。", "info");
        }
        const airWrongCount = (rs.jurOsteoderms ? 1 : 0) + (rs.jurBareClimbUnlocked ? 1 : 0) + (rs.jurSymWingUnlocked ? 1 : 0) + (rs.jurMembraneWingUnlocked ? 1 : 0);
        const pteroFishProb = airWrongCount === 0 ? 0.42 : (rs.jurSymWingUnlocked ? 0.54 : (rs.jurMembraneWingUnlocked ? 0.58 : 0.62));
        if (r > 15 && h.hp < 5 && Math.random() < pteroFishProb) {
          this._jurApplyHp(h, 1);
          this._addLog("🦅 喙嘴龙掠过潟湖水面捕鱼，恢复 +1 血。", "info");
        }
        const swoopProb = airWrongCount >= 2 ? 0.48 : (airWrongCount === 1 ? 0.45 : 0);
        if (r >= 15 && me && me.alive && swoopProb > 0 && Math.random() < swoopProb) {
          let dmg = rs.jurMembraneWingUnlocked ? 1.5 : 1;
          if (rs.jurOsteoderms) dmg = Math.max(0.5, dmg - 0.5);
          this._jurApplyHp(me, -dmg);
          this._emitPredation(5, me.pid, `空域俯冲-${fmtHp(dmg)}`, "attack");
          this._addLog(`🦅 喙嘴龙抓住你的飞行破绽发动俯冲压制（-${fmtHp(dmg)} 血）！`, "warn");
          this._pushState(false);
          await this._sleep(AI_HERBIVORE_MS);
          if (!me.alive) {
            this._jurTriggerFailure(level, "jd_ptero_down");
            return;
          }
          await this._jurCheckAmnioticEgg(level);
        }
        continue;
      }

      // 8a 干季古蝉蛰伏
      if (isMam && pid === 5 && rs.jurCicadaDormant) {
        continue;
      }

      // 8a 狸尾兽在 R14–R19 因吸虫与气候起伏逐渐虚弱，R20 剧情撤离
      if (isMam && pid === 4 && r >= 14) {
        if (h.hp > 1.5) this._jurApplyHp(h, -0.5);
        continue;
      }

      // 常规食草动物啃食植物自然回血
      const plants = [6, 7, 8].map(id => this.game.players[id]).filter(p => p && p.alive && p.hp > 2);
      if (plants.length > 0 && h.hp < 5.5) {
        const pt = plants[Math.floor(Math.random() * plants.length)];
        this._jurApplyHp(pt, -0.5);
        const gain = (!isMam && pid === 3) ? (h.hp <= 3 ? 2 : 1.5) : (h.hp <= 2.5 ? 1.5 : 1);
        this._jurApplyHp(h, gain);
      }
    }

    for (const pid of [6, 7, 8]) {
      const pl = this.game.players[pid];
      if (pl && pl.alive) {
        this._jurApplyHp(pl, 1);
      }
    }
    this.game.activePid = null;
    this._pushState(false);
    await this._sleep(Math.max(AI_PLANT_MS, 280));
  };

  // --------------------------------------------------------------------------
  // 玩家回合交互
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
    const reproCdBase = (isMam && rs.jurNestUnlocked) || (!isMam && rs.jurSymWingUnlocked) ? 2 : 3;
    const reproHealAmt = (isMam && rs.jurTorporUnlocked) ? 2.5 : 2;
    const canRepro = (rs.jurReproCd || 0) <= 0;
    const canNurture = isMam && r >= 20 && rs.jurPlacentaUnlocked && (rs.jurBroodCount || 0) < 2 && (rs.jurNurtureCd || 0) <= 0;
    const canMigrate = (rs.jurMigrateCd || 0) <= 0 && (!isMam || Boolean(rs.jurChoices && rs.jurChoices.q1));

    // 阶段 A：开局抉择（体内孕育 / 繁殖 / 迁徙 / 进入主动操作）
    if (canNurture || canRepro || canMigrate) {
      const openingOpts = [];
      if (canNurture) {
        openingOpts.push({
          value: "nurture",
          label: `🤱 体内孕育（随行护幼 +1 血，进度 ${rs.jurBroodCount || 0}/2）`,
          color: "emerald",
          tip: "借助【早期胎盘与体内孕育】在移动中安全育成 1 代新生幼体并回复 +1 血（1 回合冷却，免疫翼龙掏窝）。"
        });
      }
      if (canRepro) {
        const nestBroodHint = (isMam && r >= 20 && rs.jurNestUnlocked && (rs.jurBroodCount || 0) < 2) ? ` · 树洞育幼(${rs.jurBroodCount || 0}/2)` : "";
        openingOpts.push({
          value: "reproduce",
          label: `繁殖（下回合 +${fmtHp(reproHealAmt)} 血${nestBroodHint}）`,
          color: "emerald",
          tip: nestBroodHint
            ? `放弃本回合主动操作，下回合回复 ${fmtHp(reproHealAmt)} 血并在树洞尝试育成 1 代幼体（存在遭喙嘴龙掏窝风险，${reproCdBase} 回合冷却）。`
            : `放弃本回合其余主动操作，下回合开始时回复 ${fmtHp(reproHealAmt)} 点血量（${reproCdBase} 回合冷却）。`
        });
      }
      if (canMigrate) {
        const immRounds = (isMam && rs.jurStreamUnlocked) ? 1 : 2;
        const migHeal = (isMam && rs.jurStreamUnlocked) ? 1 : 1.5;
        openingOpts.push({
          value: "migrate",
          label: `🏃 迁徙 (${immRounds}回合防新寄生${isParasitized ? `+${fmtHp(migHeal)}血` : ""})`,
          color: "sky",
          tip: `放弃本回合其余主动操作，未来 ${immRounds} 回合免受寄生虫新锁定；若已被寄生则下回合免啃食并恢复 ${fmtHp(migHeal)} 点血量（3 回合冷却）。`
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
      if (!this.active || !me.alive) return { fedThisTurn };

      const startPick = startRes && typeof startRes === "object" ? (startRes.value || startRes.type) : startRes;
      if (startPick === "nurture" && canNurture) {
        rs.jurNurtureCd = 2;
        rs.jurBroodCount = (rs.jurBroodCount || 0) + 1;
        skipMainActions = true;
        const healed = this._jurApplyHp(me, 1);
        this._addLog(`🤱 你借【早期胎盘与体内孕育】在树冠间安全育成第 ${rs.jurBroodCount}/2 代新生真兽（恢复 +${fmtHp(healed)} 血）！`, "good");
        this._emitAction(me.pid, me.pid, "heal", "cross", `育幼 ${rs.jurBroodCount}/2`, "reproduce");
        this._pushState(false);
        await this._sleep(380);
      } else if (startPick === "reproduce" && canRepro) {
        rs.jurPendingRepro = true;
        rs.jurPendingReproAmt = reproHealAmt;
        rs.jurReproCd = reproCdBase;
        if (isMam && r >= 20 && rs.jurNestUnlocked && (rs.jurBroodCount || 0) < 2) {
          rs.jurPendingNestBrood = true;
        }
        skipMainActions = true;
        this._addLog(`🌱 你选择休整繁殖，下回合开始时将恢复 +${fmtHp(reproHealAmt)} 血量。`, "heal");
        this._emitAction(me.pid, me.pid, "heal", "cross", `繁殖 (+${fmtHp(reproHealAmt)})`, "reproduce");
        this._pushState(false);
        await this._sleep(350);
      } else if (startPick === "migrate" && canMigrate) {
        rs.jurMigrateCd = 3;
        skipMainActions = true;
        const immRounds = (isMam && rs.jurStreamUnlocked) ? 1 : 2;
        const migHeal = (isMam && rs.jurStreamUnlocked) ? 1 : 1.5;
        rs.jurMigrateImmuneRounds = immRounds;
        me.migrateImmuneUntilRound = r + immRounds;
        if (isParasitized && isMam && rs.jurOralCystInfected) {
          rs.jurMigrateSkipParasite = false;
          this._addLog(`🧭 你发动迁徙避开了外界新尾蚴（未来 ${immRounds} 回合免受新锁定），但随雨季古蝉吞入脏器深处的吸虫仍在体内活动！`, "warn");
          this._emitAction(me.pid, me.pid, "heal", "shield", "仅避外源", "migrate");
        } else if (isParasitized) {
          rs.jurMigrateSkipParasite = true;
          const healed = this._jurApplyHp(me, migHeal);
          this._addLog(`🧭 你发动迁徙转移微生境，下回合吸虫无法啃食你并恢复 +${fmtHp(healed)} 血，未来 ${immRounds} 回合免受新锁定。`, "heal");
          this._emitAction(me.pid, me.pid, "heal", "cross", `迁徙 +${fmtHp(healed)}`, "migrate");
          if (isMam && !rs.jurFirstMigrateRespiteShown && level.storyEvents && level.storyEvents.firstMigrateRespite) {
            rs.jurFirstMigrateRespiteShown = true;
            this._pushState(false);
            await this._jurShowStoryModal({ ...level.storyEvents.firstMigrateRespite, preDelayMs: 380 });
            if (!this.active) return { fedThisTurn };
          }
        } else {
          this._addLog(`🧭 你发动迁徙转移微生境，未来 ${immRounds} 回合免受吸虫新锁定。`, "info");
          this._emitAction(me.pid, me.pid, "heal", "shield", "迁徙避虫", "migrate");
        }
        this._pushState(false);
        await this._sleep(360);
      }
    }

    // 阶段 B：常规主动操作循环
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
          if (isJurBirdPath(rs) && this.game.players[6] && this.game.players[6].alive) {
            plantFeedPids.push(6);
          }
        }

        const compPids = [];
        if (this.game.players[1] && this.game.players[1].alive) compPids.push(1);
        if (!isMam && rs.jurPteroActive && this.game.players[5] && this.game.players[5].alive) compPids.push(5);

        const ambTarget = rs.jurAmbushArmed ? this.game.players[rs.jurAmbushArmed] : null;
        if (rs.jurAmbushArmed && (!ambTarget || !ambTarget.alive)) {
          rs.jurAmbushArmed = null;
          me.stealthAmbushTargetId = null;
          me.stealthAmbushRound = null;
        }
        const ambushReady = Boolean(rs.jurAmbushArmed && ambTarget && ambTarget.alive);
        const canAmbush = !usedPred && !ambushReady && preyPids.length > 0 && (r - (rs.jurLastAmbushRound || -9)) >= 2;
        const canStreamForage = isMam && rs.jurStreamUnlocked && !usedPred;

        const options = [
          {
            type: "animal_prey",
            label: ambushReady ? `捕食（${ambTarget.name}伏击准备就绪）` : "捕食",
            tip: isMam && rs.jurCicadaDormant
              ? "当前为干季，古蝉潜藏地下无法捕食。"
              : "指定一名存活猎物进行捕食结算。",
            color: "emerald",
            needsTarget: true,
            validTargets: !usedPred ? preyPids : [],
            enabled: !usedPred && preyPids.length > 0
          },
          ...(plantFeedPids.length > 0 ? [{
            type: "plant_browse",
            label: isMam ? "啃食洁净球果（磨楔齿）" : "松柏树冠捕虫",
            tip: isMam
              ? "凭借【磨楔齿】取食 6 号银杏或 8 号松柏洁净球果，稳回 1 血且不染吸虫。"
              : `掠过 6 号松柏树冠捕食林间昆虫，稳回 ${rs.jurBareClimbUnlocked ? "1.5" : "1"} 血。`,
            color: "emerald",
            needsTarget: true,
            validTargets: !usedPred ? plantFeedPids : [],
            enabled: !usedPred
          }] : []),
          ...(canStreamForage ? [{
            type: "stream_forage",
            label: "浅溪捕食水虫（蹼爪泳尾）",
            tip: "潜入林间浅溪捕捞水生小虫，无视干季稳定回复 1 血。",
            color: "sky",
            needsTarget: false,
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
          {
            type: "compete",
            label: (!isMam && isJurBirdPath(rs) && rs.jurPteroActive) ? "种间竞争 / 空域驱逐" : "种间竞争",
            tip: isMam
              ? "向 1 号位永川龙发起种间竞争（体型悬殊）。"
              : (r >= 11
                ? (isJurBirdPath(rs) ? "使用标准六面骰发起种间竞争；请优先与 5 号位喙嘴龙争夺空域。" : "向 1 号位异特龙发起标准六面骰陆地种间竞争。")
                : "向 1 号位双脊龙发起标准六面骰种间竞争。"),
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

        if (act === "stream_forage") {
          if (!canStreamForage) continue;
          actionsLeft -= 1;
          usedPred = true;
          fedThisTurn = true;
          rs.jurTotalFeeds = (rs.jurTotalFeeds || 0) + 1;
          this._jurApplyHp(me, 1);
          this._emitAction(me.pid, me.pid, "heal", "cross", "浅溪捕虫+1", "heal");
          this._addLog("🌊 你潜入林间浅溪捕捞水生小虫，恢复 +1 血。", "heal");
          if (rs.jurCicadaInfected && para && para.alive && Math.random() < 0.50) {
            if (!Array.isArray(para.intermediateHostIds)) para.intermediateHostIds = [];
            if (!para.intermediateHostIds.includes(2)) para.intermediateHostIds.push(2);
            this._addLog("🪱 雨季溪水泛涨，涉水捕虫时活跃的水媒吸虫尾蚴趁机钻入了你的体内！", "warn");
          }
          this._pushState(false);
          await this._sleep(340);
          continue;
        }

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
          const healAmt = (!isMam && rs.jurBareClimbUnlocked) ? 1.5 : 1;
          this._jurApplyHp(target, -0.5);
          this._jurApplyHp(me, healAmt);
          if (isMam) {
            this._emitPredation(me.pid, target.pid, `取食球果+${fmtHp(healAmt)}`, "attack");
            this._addLog(`🌰 你用【磨楔齿】啃食${target.name}洁净球果，恢复 +${fmtHp(healAmt)} 血，远离吸虫污染。`, "heal");
          } else {
            this._emitPredation(me.pid, target.pid, `树冠捕虫+${fmtHp(healAmt)}`, "attack");
            this._addLog(`🪶 你掠过${target.name}树冠捕食林间昆虫，恢复 +${fmtHp(healAmt)} 血。`, "heal");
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

          // 8b 早期剑龙尾刺反击
          if (!hadAmbush && !isMam && target.pid === 4) {
            if (Math.random() < 0.60) {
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

          // 显性捕食命中率（无任何连败保底！）
          let blockProb = hadAmbush ? 0 : (isMam && target.pid === 5 ? 0.15 : 0.25);
          if (!hadAmbush && isMam && rs.jurSharpInsectTeeth && target.pid === 5) blockProb = 0;
          if (!hadAmbush && !isMam && rs.jurDinoPath === "ceratosaurus") {
            blockProb = rs.jurCeratoHorn ? 0.05 : 0.10;
            if (rs.jurCeratoArmor || rs.jurCeratoEdge) blockProb += 0.15;
          }
          if (!hadAmbush && !isMam && rs.jurOsteoderms) blockProb += 0.10;

          const roll = Math.random();
          if (roll < blockProb) {
            this._emitAction(target.pid, me.pid, "defense", "shield", "防御成功", "defend");
            this._addLog(`🛡️ 你向【${target.name}】发动捕食，但被对方敏捷防御成功！`, "info");
          } else {
            let dmg = hadAmbush ? 3 : (roll < (blockProb + 0.50) ? 1 : 2);
            let healAmt = hadAmbush ? 2 : 1;
            if (!hadAmbush && isMam && rs.jurSharpInsectTeeth && target.pid === 5) {
              healAmt = 2;
            }
            if (!hadAmbush && !isMam && rs.jurDinoPath === "ceratosaurus") {
              dmg += 0.5;
              if (!rs.jurCeratoArmor && !rs.jurCeratoEdge) healAmt = 1.5;
            }
            this._jurApplyHp(target, -dmg);
            this._jurApplyHp(me, healAmt);
            fedThisTurn = true;
            rs.jurTotalFeeds = (rs.jurTotalFeeds || 0) + 1;
            this._emitPredation(me.pid, target.pid, `捕食-${fmtHp(dmg)}`, "attack");
            this._addLog(`🍖 你成功捕食【${target.name}】（猎物 -${fmtHp(dmg)}，你 +${fmtHp(healAmt)} 血）。`, "heal");

            // 8a 雨季吃古蝉感染囊蚴（【单一尖锐食虫齿】精细剔食有 25% 概率避开）
            if (isMam && target.pid === 5 && rs.jurCicadaInfected) {
              const avoidedCyst = rs.jurSharpInsectTeeth && Math.random() < 0.55;
              if (avoidedCyst) {
                this._addLog("🦷 凭借【单一尖锐食虫齿】精细剔食，你避开了这只雨季古蝉体内的吸虫囊蚴。", "info");
              } else {
                rs.jurOralCystInfected = true;
                rs.jurOralCystFresh = true;
                this._jurApplyHp(me, -0.5);
                if (para && para.alive) {
                  if (!Array.isArray(para.intermediateHostIds)) para.intermediateHostIds = [];
                  if (!para.intermediateHostIds.includes(2)) para.intermediateHostIds.push(2);
                  me.migrateImmuneUntilRound = 0;
                  rs.jurMigrateImmuneRounds = 0;
                  this._jurApplyHp(para, 1);
                  this._addLog("🪱 腹腔剧痛（-0.5 血）！雨季古蝉体内的吸虫囊蚴在你消化道内破壳钻壁并扎根脏器，体内寄生骤然加重！", "dmg");
                }
                this._pushState(false);
                if (!rs.jurOralCystModalShown && level.storyEvents && level.storyEvents.rainyCicadaCystReveal) {
                  rs.jurOralCystModalShown = true;
                  await this._jurShowStoryModal({ ...level.storyEvents.rainyCicadaCystReveal, preDelayMs: 380 });
                  if (!this.active) return { fedThisTurn };
                }
              }
            }
          }
          this._pushState(false);
          await this._sleep(360);
          continue;
        }

        if (act === "compete") {
          const target = this.game.players[targetId];
          if (!target || !target.alive) continue;
          actionsLeft -= 1;
          usedComp = true;

          // 8a 挑衅永川龙
          if (isMam && target.pid === 1) {
            rs.jurYongProvokeCount = (rs.jurYongProvokeCount || 0) + 1;
            this._jurApplyHp(me, -2);
            this._jurApplyHp(target, 1);
            this._emitPredation(1, me.pid, "不可防御捕食-2", "attack");
            this._addLog("🦖 你贸然向体型悬殊的永川龙发起种间竞争，对方直接转为不可防御的捕食（你 -2 血，永川龙 +1 血）！", "dmg");
            this._pushState(false);
            await this._sleep(460);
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

          // 8b 轻量化鸟类主动挑衅异特龙
          if (!isMam && target.pid === 1 && r >= 11 && isJurBirdPath(rs)) {
            let dmg = rs.jurOsteoderms ? 2.5 : 4;
            this._jurApplyHp(me, -dmg);
            this._emitPredation(1, me.pid, `量级重创-${fmtHp(dmg)}`, "attack");
            this._addLog(`🦖 你主动落地向九米长异特龙叫阵，遭悬殊体型重创 -${fmtHp(dmg)} 血！`, "dmg");
            this._pushState(false);
            await this._sleep(460);
            if (!me.alive) {
              this._jurTriggerFailure(level, this._jurResolveDeathNoteId(level, "feather_vs_allo"));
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

          // 8b 角鼻龙主动与异特龙竞争（完全公平 1d6 + 显性九米体型压制）
          if (!isMam && target.pid === 1 && r >= 11 && isJurTerrestrialPath(rs)) {
            const myRoll = rollD6();
            const oppRoll = rollD6();
            let myDmg = 1, oppDmg = 1;
            if (myRoll > oppRoll) { myDmg = 0.5; oppDmg = 1.5; }
            else if (myRoll < oppRoll) { myDmg = 1.5; oppDmg = 0.5; }
            myDmg += (myRoll <= oppRoll ? 1 : 0.5); // 异特龙显性【九米体型压制】
            if (rs.jurCeratoArmor || rs.jurOsteoderms) myDmg = Math.max(0.5, myDmg - 0.5);
            if (rs.jurCeratoJaw && myRoll > oppRoll) oppDmg += 0.5;

            this._jurApplyHp(me, -myDmg);
            this._jurApplyHp(target, -oppDmg);
            this._emitPredation(me.pid, target.pid, `陆地竞争-${fmtHp(oppDmg)}`, "attack");
            this._addLog(`⚔️ 陆地霸主竞争（你 ${myRoll} vs 异特龙 ${oppRoll}）：你 -${fmtHp(myDmg)} 血，异特龙 -${fmtHp(oppDmg)} 血！`, myRoll > oppRoll ? "heal" : "dmg");
            this._pushState(false);
            await this._sleep(420);
            if (!target.alive) {
              this._addLog("🌟 不可思议！你以六米角鼻龙之躯正面击倒了九米霸主异特龙！", "good");
              this._pushState(true);
              await this._sleep(650);
              await this._jurTriggerOutcome(level);
              return { fedThisTurn };
            }
            await this._jurCheckAlloAmnioticEgg(level);
            if (!this.active) return { fedThisTurn };
            if (!me.alive) {
              this._jurTriggerFailure(level, this._jurResolveDeathNoteId(level, "allosaurus"));
              return { fedThisTurn };
            }
            await this._jurCheckAmnioticEgg(level);
            continue;
          }

          // 8b 与 5 号位喙嘴龙空域竞争（完全公平 1d6，无骰点篡改、无锁血！）
          if (!isMam && target.pid === 5 && rs.jurPteroActive) {
            const myRoll = rollD6();
            const oppRoll = rollD6();
            let myDmg = 1, oppDmg = 1;
            if (myRoll > oppRoll) { myDmg = 0.5; oppDmg = 1.5; }
            else if (myRoll < oppRoll) { myDmg = 1.5; oppDmg = 0.5; }

            // 显性飞行特征结算（完全公平 1d6，综合气动短板不无限叠加）
            const preQ4Wrongs = (rs.jurOsteoderms ? 1 : 0) + (rs.jurBareClimbUnlocked ? 1 : 0) + (rs.jurSymWingUnlocked ? 1 : 0);
            if (r <= 15 && !rs.jurFlightCombatUnlocked && !rs.jurMembraneWingUnlocked) {
              if (myRoll > oppRoll) { myDmg = 1; oppDmg = 1; }
              else if (myRoll === oppRoll) { myDmg = 1.5; oppDmg = 0.5; }
              else { myDmg = 2; oppDmg = 0.5; }
            } else if (rs.jurFlightCombatUnlocked) {
              if (myRoll > oppRoll) { myDmg = 0.5; oppDmg = 2; }
              else if (myRoll === oppRoll) { myDmg = 0.5; oppDmg = 1.5; }
              else { myDmg = 1; oppDmg = 1; }
            } else if (rs.jurMembraneWingUnlocked) {
              if (myRoll > oppRoll) { myDmg = 0.5; oppDmg = 2; }
              else if (myRoll === oppRoll) { myDmg = 1.5; oppDmg = 0.5; }
              else { myDmg = 2; oppDmg = 0.5; }
            }
            if (r > 15 && preQ4Wrongs > 0) {
              if (!rs.jurMembraneWingUnlocked) {
                oppDmg = Math.max(0.5, oppDmg - 0.5);
              }
              if (!rs.jurOsteoderms && myRoll <= oppRoll && !rs.jurMembraneWingUnlocked) myDmg += 0.5;
              if (rs.jurOsteoderms) { myDmg = Math.max(0.5, myDmg - 0.5); if (rs.jurMembraneWingUnlocked && myRoll > oppRoll) oppDmg = Math.max(1, oppDmg - 0.5); }
            }

            this._jurApplyHp(me, -myDmg);
            this._jurApplyHp(target, -oppDmg);
            this._emitPredation(me.pid, target.pid, `空域竞争-${fmtHp(oppDmg)}`, "attack");
            this._addLog(`🌤️ 林冠空域竞争（你 ${myRoll} vs 喙嘴龙 ${oppRoll}）：你 -${fmtHp(myDmg)} 血，喙嘴龙 -${fmtHp(oppDmg)} 血（剩余 ${fmtHp(target.hp)}）！`, myRoll >= oppRoll ? "heal" : "info");
            this._pushState(false);
            await this._sleep(440);
            if (!me.alive) {
              this._jurTriggerFailure(level, this._jurResolveDeathNoteId(level, "ptero"));
              return { fedThisTurn };
            }
            await this._jurCheckAmnioticEgg(level);
            if (!this.active) return { fedThisTurn };
            if (target.hp <= 1 || !target.alive) {
              target.hp = 0;
              target.alive = false;
              target.exitLabel = "已驱逐";
              this._addLog("🦅 喙嘴龙在林冠角逐中节节败退，彻底撤离了这片空域！", "good");
              this._pushState(true);
              await this._sleep(650);
              await this._jurTriggerOutcome(level);
              return { fedThisTurn };
            }
            continue;
          }

          // 8b 早中盘与双脊龙竞争（完全公平 1d6；角鼻龙凭【锯齿放血长刃齿】享受压制爽感！）
          const myRoll = rollD6();
          const oppRoll = rollD6();
          let myDmg = 1, oppDmg = 1;
          if (myRoll > oppRoll) { myDmg = 0.5; oppDmg = 1.5; }
          else if (myRoll < oppRoll) { myDmg = 1.5; oppDmg = 0.5; }
          if (!isMam && rs.jurDinoPath === "ceratosaurus") {
            oppDmg += 0.5;
            myDmg = Math.max(0.5, myDmg - 0.5);
            if (rs.jurCeratoHorn && myRoll > oppRoll) oppDmg += 0.5;
          } else if (!isMam && rs.jurOsteoderms) {
            myDmg = Math.max(0.5, myDmg - 0.5);
          }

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

    this.game.myPrompt = null;
    this.game.phase = "ai";
    this.game.activePid = null;
    this._pushState(false);
    return { fedThisTurn };
  };

  // --------------------------------------------------------------------------
  // 主回合循环
  // --------------------------------------------------------------------------
  StoryCampaign._jurRunRound = async function (level, runSeq) {
    if (runSeq === undefined) runSeq = this._jurRunSeq || 0;
    const isStale = () => !this.active || (this._jurRunSeq || 0) !== runSeq;
    if (isStale()) return;
    ensureJurBgm();
    const rs = this.runState;
    const me = this.game.players[level.playerPid];
    if (!me || !me.alive) return;
    const r = this.game.roundNum;
    const isMam = level.id === "jurassic_mammal";

    // 每回合开场先清空玩家操作栏与设为 AI 阶段，杜绝其他动物行动期间提前显示操作按钮
    this.game.myPrompt = null;
    this.game.phase = "ai";
    syncJurSeasonState(this, level);
    this._pushState(false);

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
    if (rs.jurNurtureCd > 0) rs.jurNurtureCd -= 1;
    if (rs.jurMigrateCd > 0) rs.jurMigrateCd -= 1;
    rs.jurMigrateImmuneRounds = Math.max(0, (me.migrateImmuneUntilRound || 0) - r);
    if (rs.jurPendingRepro) {
      rs.jurPendingRepro = false;
      const amt = rs.jurPendingReproAmt || 2;
      const healed = this._jurApplyHp(me, amt);
      if (healed > 0) {
        this._addLog(`🌱 繁殖生效，你恢复了 +${fmtHp(healed)} 点血量。`, "good");
        this._emitAction(me.pid, null, "heal", "🌱", `繁殖+${fmtHp(healed)}`, "heal");
      }
      if (isMam && rs.jurPendingNestBrood) {
        rs.jurPendingNestBrood = false;
        if (Math.random() < 0.68) {
          rs.jurBroodCount = (rs.jurBroodCount || 0) + 1;
          this._addLog(`🪺 你在厚草树洞中顶住风波，成功护下第 ${rs.jurBroodCount}/2 代幼体！`, "good");
        } else {
          this._jurApplyHp(me, -1);
          this._addLog("🦅 树洞草巢气味引来喙嘴龙突袭掏窝，本轮育幼功亏一篑且受创 -1 血！", "bad");
          if (!me.alive) {
            this._jurTriggerFailure(level, "jm_nest_raided");
            return;
          }
          await this._jurCheckAmnioticEgg(level);
          if (isStale()) return;
        }
      }
    }

    // 关键节点预警与气候/天敌/同门事件
    if (isMam) {
      if (r === 5 && !rs.jurMamPteroForeDone && level.storyEvents.pteroForeshadowR5) {
        rs.jurMamPteroForeDone = true;
        await this._sleep(420);
        await this._jurShowStoryModal(level.storyEvents.pteroForeshadowR5);
        if (isStale()) return;
      }
      if (r === 9 && !rs.jurRainyForeshadowDone && level.storyEvents.rainyForeshadowR9) {
        rs.jurRainyForeshadowDone = true;
        await this._sleep(420);
        await this._jurShowStoryModal(level.storyEvents.rainyForeshadowR9);
        if (isStale()) return;
      }
      if (r === 10 && !rs.jurRainyWarnDone) {
        rs.jurRainyWarnDone = true;
        await this._sleep(420);
        await this._jurShowStoryModal(level.storyEvents.rainyCicadaWarning);
        if (isStale()) return;
      }
      if (r === 14 && !rs.jurRainClearNoticeDone && level.storyEvents.rainClearDryForeshadowR14) {
        rs.jurRainClearNoticeDone = true;
        this._addLog("🌤️ 季风雨停歇，林间古蝉重归洁净，但内陆干凉风正悄然逼近。", "info");
        await this._sleep(420);
        await this._jurShowStoryModal(level.storyEvents.rainClearDryForeshadowR14);
        if (isStale()) return;
      }
      if (r === 15 && !rs.jurDryWarnDone) {
        rs.jurDryWarnDone = true;
        await this._sleep(420);
        await this._jurShowStoryModal(level.storyEvents.dryDormancyWarning);
        if (isStale()) return;
      }
      if (r === 18 && !rs.jurCastorExitDone) {
        rs.jurCastorExitDone = true;
        const castor = this.game.players[4];
        if (castor && castor.alive) {
          castor.hp = 0;
          castor.alive = false;
          castor.exitLabel = "已撤离";
        }
        this._pushState(true);
        await this._sleep(500);
        await this._jurShowStoryModal(level.storyEvents.castorExitR18);
        if (isStale()) return;
      }
      if (r === 19 && !rs.jurMorphDone) {
        rs.jurMorphDone = true;
        me.name = "中华侏罗兽";
        me.species = "中华侏罗兽";
        me.emoji = "🐿️";
        me.talent = "晚侏罗世早期真兽类代表：在地面恐龙、高空翼龙与体内吸虫夹缝中延续血脉。";
        this._pushState(true);
        await this._sleep(500);
        await this._jurShowStoryModal(level.storyEvents.morphJuramaiaR19);
        if (isStale()) return;
      }
    } else {
      // 8b R10 前置预警（严格按当前局路线：陆地恐龙线只预警异特龙，始祖鸟线预警异特龙与喙嘴龙）
      if (r === 10 && !rs.jurAlloForeshadowDone) {
        rs.jurAlloForeshadowDone = true;
        const foreEv = isJurBirdPath(rs) ? level.storyEvents.alloForeshadowBird : level.storyEvents.alloForeshadowCerato;
        if (foreEv) {
          await this._sleep(450);
          await this._jurShowStoryModal(foreEv);
          if (isStale()) return;
        }
      }
      // 8b R11 异特龙（+ 非角鼻龙线喙嘴龙）入场！严格遵守 maxHp = 6！
      if (r === 11 && !rs.jurAlloDebutDone) {
        rs.jurAlloDebutDone = true;
        const slot1 = this.game.players[1];
        slot1.name = "异特龙";
        slot1.species = "异特龙";
        slot1.emoji = "🦖";
        slot1.hp = 6;
        slot1.maxHp = 6;
        slot1.alive = true;
        slot1.exitLabel = null;
        slot1.talent = "晚侏罗世九米级陆地霸主：【九米体型压制】（陆地竞争额外 +0.5 伤害）与 1 次【羊膜卵】补员。";

        const para = this.game.players[0];
        if (para && para.alive) para.finalHostId = 1;

        // 晚侏罗世泛滥平原新一批弯龙群迁入河谷，维持食物链完整
        const campto = this.game.players[3];
        if (campto && (!campto.alive || campto.hp < 4.5)) {
          campto.alive = true;
          campto.exitLabel = null;
          campto.hp = 5.5;
        }

        if (isJurBirdPath(rs)) {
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
          slot5.talent = "晚侏罗世林冠空域守门员：长尾翼龙，占据松柏林冠上空的空中生态位。";
        }

        this._pushState(true);
        await this._sleep(500);
        await this._jurPlayFx("sc-jur-oil-apex", level.art.allosaurus, "一亿五千万年前 晚侏罗世", "异特龙降临河谷", "九米级陆地霸主踏入莫里森泛滥平原", 2200);
        if (!this.active) return;
        const debutEv = isJurBirdPath(rs) ? level.storyEvents.allosaurusDebutMain : level.storyEvents.allosaurusDebutCerato;
        await this._jurShowStoryModal(debutEv);
        if (!this.active) return;

        if (typeof this._showCardCalloutQueue === "function") {
          const newCards = [buildJurCalloutItem(slot1, "新霸主入场")];
          if (rs.jurPteroActive) newCards.push(buildJurCalloutItem(this.game.players[5], "空域对手入场"));
          await this._showCardCalloutQueue(newCards);
          if (!this.active) return;
        }
      }
    }

    // 1. 0 号位吸虫行动
    await this._jurRunParasiteTurn(level);
    if (isStale() || !me.alive) return;

    if (isMam && r === 3 && !rs.jurHostSwitchWarnDone) {
      rs.jurHostSwitchWarnDone = true;
      await this._sleep(520);
      await this._jurShowStoryModal(level.storyEvents.hostSwitchR4);
      if (!this.active) return;
    }

    // 2. 1 号位大型肉食恐龙行动
    await this._jurRunRivalCarnivoreTurn(level);
    if (isStale() || !me.alive) return;

    // 2b. 8a 顶层夹击：树冠上空暮色喙嘴龙巡航
    if (isMam) {
      await this._jurRunCanopyPteroThreat(level);
      if (isStale() || !me.alive) return;
    }

    // 3. 2 号位玩家回合
    const turnRes = await this._jurRunPlayerTurn(level);
    if (isStale() || !me.alive) return;

    // 4. 食草动物与植物回合
    await this._jurRunHerbivoresAndPlants(level);
    if (isStale() || !me.alive) return;

    // 5. 回合末饥饿判定（常规连续 2 回合不进食 -1 血；8a 低温休眠放宽至连续 3 回合）
    const hungerLimit = (isMam && rs.jurTorporUnlocked) ? 3 : 2;
    if (turnRes && turnRes.fedThisTurn) {
      rs.jurConsecMiss = 0;
    } else {
      rs.jurConsecMiss = (rs.jurConsecMiss || 0) + 1;
      if (rs.jurConsecMiss >= hungerLimit) {
        this._jurApplyHp(me, -1);
        this._emitAction(me.pid, null, "starve", "🍂", "饥饿-1", "damage");
        this._addLog(`🍂 连续 ${hungerLimit} 回合未能进食，你因饥饿扣血 -1！`, "bad");
        this._pushState(false);
        await this._sleep(420);
        if (!me.alive) {
          this._jurTriggerFailure(level, this._jurResolveDeathNoteId(level, "starve"));
          return;
        }
        await this._jurCheckAmnioticEgg(level);
        if (!this.active) return;
      }
    }

    // 6. 回合末演化抉择触发（全部题目均可触发，绝不因前题选错而跳过后续抉择）
    const runChoiceIfAt = async (roundTarget, qKey) => {
      if (r === roundTarget && !rs.jurChoices[qKey]) {
        await this._sleep(480);
        const picked = await this._jurRunChoice(level, qKey);
        if (isStale() || !picked || !me.alive) return;
        await this._sleep(360);
        if (isStale()) return;
        if (!isMam && qKey === "q3" && rs.jurAsymWingUnlocked && !rs.jurArchFxShown) {
          rs.jurArchFxShown = true;
          const archArt = (global.JURASSIC_DINOSAUR_PORTRAITS && global.JURASSIC_DINOSAUR_PORTRAITS["始祖鸟"]) || level.art.firstFlight;
          await this._jurPlayFx("sc-jur-oil-morph", archArt, "一亿五千万年前 晚侏罗世 · 新物种定型", "演进为：始祖鸟", "不对称飞羽与弹性叉骨已成，动力飞行新形态正式定型", 2100);
        }
      }
    };

    if (isMam) {
      await runChoiceIfAt(4, "q1");
      if (!this.active) return;
      await runChoiceIfAt(9, "q2");
      if (!this.active) return;
      await runChoiceIfAt(13, "q3");
      if (!this.active) return;
      await runChoiceIfAt(19, "q4");
      if (isStale()) return;
      if (r === 19 && !rs.jurFinaleIntroDone) {
        rs.jurFinaleIntroDone = true;
        await this._sleep(420);
        await this._jurShowStoryModal(level.storyEvents.finaleIntro);
        if (isStale()) return;
      }
    } else {
      await runChoiceIfAt(4, "q1");
      if (!this.active) return;
      if (isJurTerrestrialPath(rs)) {
        await runChoiceIfAt(8, "cer_q2");
        if (!this.active) return;
        await runChoiceIfAt(14, "cer_q3");
        if (!this.active) return;
      } else {
        await runChoiceIfAt(8, "q2");
        if (!this.active) return;
        await runChoiceIfAt(12, "q3");
        if (!this.active) return;
        await runChoiceIfAt(15, "q4");
        if (!this.active) return;
      }
    }

    // 7. 终局判定（8a 存活至第 24 回合并育成 >= 2 代即通关/奇迹；8b 仍为超时失败）
    if (r >= level.maxRounds) {
      await this._sleep(500);
      if (isMam) {
        if ((rs.jurBroodCount || 0) >= 2) {
          await this._jurTriggerOutcome(level);
        } else {
          this._jurTriggerFailure(level, this._jurResolveDeathNoteId(level, "missed_brood"));
        }
      } else {
        this._jurTriggerFailure(level, this._jurResolveDeathNoteId(level, "timeout"));
      }
      return;
    }

    if (isStale()) return;
    this.game.myPrompt = null;
    this.game.phase = "ai";
    this.game.activePid = null;
    this.game.roundNum += 1;
    this._pushState(false);
    return this._jurRunRound(level, runSeq);
  };

  // --------------------------------------------------------------------------
  // 检查点精准回溯
  // --------------------------------------------------------------------------
  async function resumeJurCheckpoint(engine, cpKey) {
    const cp = engine.checkpoints && engine.checkpoints[cpKey];
    if (!cp) return;
    const chId = engine._jurGetChapterId();
    const level = chId === "jurassic_mammal" ? mamLevel : dinLevel;

    engine.active = true;
    engine._jurRunSeq = (engine._jurRunSeq || 0) + 1;
    const mySeq = engine._jurRunSeq;
    engine.game.myPrompt = null;
    engine.game.phase = "ai";
    engine.game.roundNum = cp.roundNum;
    engine.game.players = JSON.parse(JSON.stringify(cp.players));
    engine.runState = copyRunState(cp.runState);
    engine.runState.jurEggCp = null;
    engine.game.currentEvent = cp.currentEvent;
    engine.game.currentEventDesc = cp.currentEventDesc;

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
      if (level.id === "jurassic_mammal" && cp.choiceKey === "q4" && !engine.runState.jurFinaleIntroDone) {
        engine.runState.jurFinaleIntroDone = true;
        await engine._jurShowStoryModal(level.storyEvents.finaleIntro);
        if (!engine.active) return;
      }
      if (level.id === "jurassic_dinosaur" && cp.choiceKey === "q3" && engine.runState.jurAsymWingUnlocked && !engine.runState.jurArchFxShown) {
        engine.runState.jurArchFxShown = true;
        const archArt = (global.JURASSIC_DINOSAUR_PORTRAITS && global.JURASSIC_DINOSAUR_PORTRAITS["始祖鸟"]) || level.art.firstFlight;
        await engine._jurPlayFx("sc-jur-oil-morph", archArt, "一亿五千万年前 晚侏罗世 · 新物种定型", "演进为：始祖鸟", "不对称飞羽与弹性叉骨已成，动力飞行新形态正式定型", 2100);
        if (!engine.active) return;
      }
      engine.game.roundNum += 1;
      syncJurSeasonState(engine, level);
      engine._pushState(false);
    }
    if (!engine.active || engine._jurRunSeq !== mySeq) return;
    await engine._sleep(360);
    if (!engine.active || engine._jurRunSeq !== mySeq) return;
    engine._jurRunRound(level, mySeq);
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
          jur_a_fossil: level.art.fossil,
          jur_canopy_dawn: level.art.canopyDawn
        }
        : {
          jur_valley: level.art.valley,
          jur_b_fossil: level.art.fossil,
          jur_allosaurus: level.art.allosaurus,
          jur_first_flight: level.art.firstFlight
        },
      traitIcons: JUR_TRAIT_ICONS,
      bodyClasses: [isMam ? "sc-campaign-jurassic-mammal" : "sc-campaign-jurassic-dinosaur"],
      transientBodyClasses: ["sc-jur-body-forest", "sc-jur-body-rain", "sc-jur-body-dry", "sc-jur-body-apex"],
      initialGameConfig: {
        currentEraBuffs: [isMam ? "侏罗纪温带林海" : "侏罗纪河谷与林缘"],
        currentEvent: isMam ? "侏罗纪温带林海" : "侏罗纪河谷与林缘",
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
        jurEggCp: null,
        jurTotalFeeds: 0,
        jurConsecMiss: 0,
        jurReproCd: 0,
        jurPendingRepro: false,
        jurPendingReproAmt: 2,
        jurMigrateCd: 0,
        jurMigrateImmuneRounds: 0,
        jurMigrateSkipParasite: false,
        jurAmbushArmed: null,
        jurLastAmbushRound: -9,
        jurEggUsed: false,
        // 8a 专属
        jurCanopyUnlocked: false,
        jurStreamUnlocked: false,
        jurImmunityLearned: false,
        jurImmunityUpgraded: false,
        jurTorporUnlocked: false,
        jurOmnivoreUnlocked: false,
        jurSharpInsectTeeth: false,
        jurPlacentaUnlocked: false,
        jurNestUnlocked: false,
        jurBroodCount: 0,
        jurNurtureCd: 0,
        jurPendingNestBrood: false,
        jurParasiteDmgTaken: 0,
        jurParasiteClears: 0,
        jurCicadaInfected: false,
        jurCicadaDormant: false,
        jurHostSwitchWarnDone: false,
        jurFirstTrampleDone: false,
        jurOralCystInfected: false,
        jurOralCystFresh: false,
        jurOralCystModalShown: false,
        jurFirstMigrateRespiteShown: false,
        jurYongProvokeCount: 0,
        jurYongEnraged: false,
        jurMamPteroForeDone: false,
        jurMamPteroDebutDone: false,
        jurRainyForeshadowDone: false,
        jurRainyWarnDone: false,
        jurRainClearNoticeDone: false,
        jurDryWarnDone: false,
        jurCastorExitDone: false,
        jurMorphDone: false,
        jurFinaleIntroDone: false,
        // 8b 专属
        jurDinoPath: null,
        jurOsteoderms: false,
        jurGlideUnlocked: false,
        jurBareClimbUnlocked: false,
        jurAsymWingUnlocked: false,
        jurSymWingUnlocked: false,
        jurFlightCombatUnlocked: false,
        jurMembraneWingUnlocked: false,
        jurCeratoHorn: false,
        jurCeratoArmor: false,
        jurCeratoJaw: false,
        jurCeratoEdge: false,
        jurCeratoSubWrong: false,
        jurDiloPressureDone: false,
        jurAlloForeshadowDone: false,
        jurAlloDebutDone: false,
        jurAlloEggUsed: false,
        jurAlloEggModalShown: false,
        jurPteroActive: false,
        jurPteroPressureDone: false,
        jurPteroEggUsed: false,
        jurArchFxShown: false,
        jurStegoSpikeModalShown: false,
        jurFeatherVsAlloModalShown: false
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
        engine._jurRunSeq = (engine._jurRunSeq || 0) + 1;
        engine.game.myPrompt = null;
        engine.game.phase = "ai";
        engine._pushState(true);
        engine._jurRunRound(level, engine._jurRunSeq);
      },
      getGoalText: (engine) => {
        const r = engine.game?.roundNum || 1;
        const rs = engine.runState || {};
        const tag = `（第 ${r}/${level.maxRounds} 回合）`;
        if (isMam) {
          if (r <= 4) return `目标：在潮湿林下稳步觅食，留意巨兽震荡与吸虫暗流${tag}`;
          if (r <= 19) return `目标：在地面永川龙、树冠喙嘴龙与吸虫夹击下稳住血线${tag}`;
          return `目标：在三明治立体夹击中育成 2 代幼体并存活至黎明（已育成 ${rs.jurBroodCount || 0}/2）${tag}`;
        }
        if (r <= 4) return `目标：在莫里森河谷捕食蓄力，留意双脊龙动向${tag}`;
        if (isJurBirdPath(rs)) {
          if (r < 11) return `目标：在林缘与松柏树冠稳步觅食蓄力${tag}`;
          const ptero = engine.game?.players?.[5];
          const ptHp = ptero && ptero.alive ? fmtHp(ptero.hp) : "0";
          return `目标：在空域竞争中压制并驱逐 5 号位喙嘴龙（剩余 ${ptHp} 血）${tag}`;
        }
        if (r < 11) return `目标：在莫里森河谷猎食壮大、稳住血线${tag}`;
        const allo = engine.game?.players?.[1];
        const aHp = allo && allo.alive ? fmtHp(allo.hp) : "0";
        return `目标：与 1 号位异特龙正面角逐陆地王座（异特龙剩余 ${aHp} 血）${tag}`;
      },
      getBarTraitState: (engine) => {
        const me = engine.game.players[level.playerPid];
        const rs = engine.runState || {};
        const iconHtml = isMam ? JUR_BAR_ICONS.forest : (isJurBirdPath(rs) ? JUR_BAR_ICONS.wing : JUR_BAR_ICONS.apex);
        if (typeof engine._splitPlayerTraits === "function" && me) {
          const split = engine._splitPlayerTraits(me);
          return {
            iconKey: isMam ? "jur_forest" : "jur_wing",
            iconHtml,
            text: `本关特征(${split.currentTraits.length}) · 已固化(${split.solidifiedTraits.length})`,
            urgent: false
          };
        }
        const count = (me?.traits || []).length;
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
        const eligible = CP_ORDER.filter(k => engine.checkpoints && engine.checkpoints[k]);

        let recommended = null;
        const eggCp = (retryMode && retryMode.jurEggCp) || rs.jurEggCp || null;
        if (eggCp && eligible.includes(eggCp)) {
          recommended = eggCp;
        } else {
          const firstWrongCp = (retryMode && retryMode.jurFirstWrongCp) || rs.jurFirstWrongCp || null;
          if (chapterId === "jurassic_dinosaur" && isJurTerrestrialPath(rs)) {
            // 角鼻龙中途死亡：绝不推荐第 1 题；若子题有错选则推荐除第 1 题外最早错选的那道题；若未错选则不推荐任何题
            if (firstWrongCp && firstWrongCp !== "choice1" && eligible.includes(firstWrongCp)) {
              recommended = firstWrongCp;
            } else {
              recommended = null;
            }
          } else {
            recommended = (firstWrongCp && eligible.includes(firstWrongCp)) ? firstWrongCp : null;
          }
        }

        const customRetryHtml = eligible.map(key => {
          const label = engine.checkpoints[key].label || key;
          if (key === recommended) {
            return `<button type="button" data-jur-cp="${escapeHtml(key)}" class="sc-lobby-btn-primary px-4 py-2 rounded-xl text-xs sm:text-sm">${escapeHtml(label)}（推荐）</button>`;
          }
          return `<button type="button" data-jur-cp="${escapeHtml(key)}" class="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sky-100 text-xs transition">${escapeHtml(label)}</button>`;
        }).join("");

        return {
          scene: isMam ? "jur_a_fossil" : "jur_b_fossil",
          logSummary: `📜 演化日志已记录：第 ${ch.attempts} 次侏罗纪试错，已解锁记录 ${ch.notes.length} 项`,
          restartLabel: "快速重开（跳过开场）",
          onlyCustomRetry: false,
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
        engine._jurRunSeq = (engine._jurRunSeq || 0) + 1;
        if (engine.game) engine.game.myPrompt = null;
        engine.checkpoints = {};
        clearJurFxOverlays();
        setJurBodyTone("");
      },
      readArchive: (ledger) => {
        const ch = getChapterLedger(ledger, chapterId);
        const savedChoices = Array.isArray(ch.choices) ? ch.choices : [];
        const allChoices = [];
        const qKeys = isMam ? ["q1", "q2", "q3", "q4"] : ["q1", "q2", "q3", "q4", "cer_q2", "cer_q3"];
        for (const qKey of qKeys) {
          const qSpec = level.choices[qKey];
          if (!qSpec) continue;
          const isCer = qKey.startsWith("cer_");
          const keyPrefix = isCer ? `角${qKey.slice(5)}` : qKey.slice(1);
          for (const opt of qSpec.options) {
            if (opt.key === qSpec.correctKey) continue;
            const id = `${qKey}_${opt.key}`;
            const dTitle = opt.role === "egg" ? (opt.deathTitle || opt.label) : (opt.resultTitle || opt.label);
            allChoices.push({
              id,
              key: `${keyPrefix}${opt.key}`,
              label: opt.label || opt.name,
              deathTitle: dTitle,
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
          choiceTitle: isMam ? "侏罗纪 · 哺乳线 错误选项图鉴" : "侏罗纪 · 恐龙线 错误选项图鉴",
          choiceCountLabel: "已探索分支选项",
          notesTitle: isMam ? "侏罗纪哺乳线演化观察笔记" : "侏罗纪恐龙线演化观察笔记",
          notes: (level.archiveNotes || []).map(item => ({
            title: item.title,
            unlocked: (ch.notes || []).includes(item.id),
            text: item.text
          })),
          miracles,
          traitHint: isMam
            ? "完成侏罗纪哺乳线正史黎明通关可永久记录早期真兽类奠基特征。"
            : "完成侏罗纪恐龙线始祖鸟正史驱逐喙嘴龙通关可永久记录早期鸟类奠基特征。",
          traits: ch.cleared
            ? [
                "脊椎", "次生颌", "颌齿", "髓鞘", "成对鼻孔", "颈关节雏形",
                "三对半规管", "高效肾脏", "原始肺", "承重四肢", "登陆",
                "唾液腺与肌肉舌", "角质鳞片", "双循环心脏", "羊膜卵",
                isMam ? "单下颞颥孔" : "双颞颥孔",
                ...(isMam
                  ? ["分化齿列", "骨质次生腭", "触须与穴居", "致密毛发与内温", "三听小骨中耳", "肌肉膈膜与直立轻躯", "泌乳育幼与亲代守巢", "树栖抓握与平衡尾", "高效适应性免疫", "磨楔齿", "早期胎盘与体内孕育"]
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