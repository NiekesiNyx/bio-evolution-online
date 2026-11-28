// ============================================================================
// 《竞生岛》单机剧情扩展包 · 第四关：泥盆纪大逃杀 剧本与美术数据
// 路径：public/expansions/story-campaign/devonian-level4.js
// ============================================================================

(function (global) {
  "use strict";

  function artUrl(filename) {
    return `/expansions/story-campaign/${filename}?v=1`;
  }

  const DEVONIAN_PORTRAITS = {
    "泥盆纪寄生吸虫": artUrl("portrait-spionid.webp"),
    "淡水寄生甲壳类": artUrl("portrait-spionid.webp"),
    "邓氏鱼": artUrl("portrait-dunkleosteus.webp"),
    "裂口鲨": artUrl("portrait-cladoselache.webp"),
    "河口棘鱼": artUrl("portrait-xiushanosteus.webp"),
    "海纳鱼": artUrl("portrait-hyneria.webp"),
    "真掌鳍鱼": artUrl("portrait-eusthenopteron.webp"),
    "棱菊石": artUrl("portrait-manticoceras.webp"),
    "沟鳞鱼": artUrl("portrait-bothriolepis.webp"),
    "镜眼三叶虫": artUrl("portrait-trilobite.webp"),
    "古无齿蚌": artUrl("portrait-archanodon.webp"),
    "淡水叶肢介": artUrl("portrait-coronocephalus.webp"),
    "肺马陆": artUrl("portrait-pneumodesmus.webp"),
    "泥盆纪原始蝎子": artUrl("portrait-devonian-scorpion.webp"),
    "海洋浮游微藻": artUrl("portrait-acritarch.webp"),
    "海洋绿藻": artUrl("portrait-green-algae.webp"),
    "淡水丝状绿藻": artUrl("portrait-green-algae.webp"),
    "早期海岸蕨类": artUrl("portrait-cooksonia.webp"),
    "工蕨": artUrl("portrait-cooksonia.webp"),
    "古羊齿": artUrl("portrait-archaeopteris.webp")
  };

  const MAX_ROUNDS = 30;

  const DEVONIAN_LEVEL_4 = {
    id: "devonian_4",
    era: "泥盆纪",
    eraEn: "DEVONIAN · 382–359 Ma",
    title: "第四关 · 泥盆纪大逃杀",
    chapterName: "泥盆纪大逃杀",
    chapterSubtitle: "剧烈动荡的时代",
    maxRounds: MAX_ROUNDS,
    playerPid: 2,
    infinityHpValue: 999,
    goalShort: "在泥盆纪海洋中站稳脚跟",
    art: {
      birth: artUrl("scene-dev-ocean.webp"),
      ocean: artUrl("scene-dev-ocean.webp"),
      dunkleosteus: artUrl("scene-dev-dunkleosteus.webp"),
      estuary: artUrl("scene-dev-estuary.webp"),
      anoxia: artUrl("scene-dev-anoxia.webp"),
      landing: artUrl("scene-dev-landing.webp"),
      fossil: artUrl("scene-dev-fossil.webp"),
      landingFx: artUrl("fx-dev-landing-plate.webp"),
      hangenbergFx: artUrl("fx-dev-hangenberg-plate.webp"),
      kellwasserFx: artUrl("fx-dev-kellwasser-plate.webp"),
      firstBreathFx: artUrl("fx-dev-first-breath-plate.webp")
    },

    // 阶段一（泥盆纪海洋）9 角色初始配置（0寄生虫 → 1,2食肉 → 3,4,5食草 → 6,7,8植物）
    roster: [
      {
        pid: 0, name: "泥盆纪寄生吸虫", species: "泥盆纪寄生吸虫", emoji: "🪱",
        role: "寄生虫", taxonomicGroup: "扁形动物", hp: 4,
        talent: "泥盆纪海洋寄生扁虫；初始锁定寄生棱菊石，每回合吸取宿主 0.5 血",
        attributes: ["喜湿", "r策略"], finalHostId: 3
      },
      {
        pid: 1, name: "邓氏鱼", species: "邓氏鱼", emoji: "🦈",
        role: "食肉动物", taxonomicGroup: "盾皮鱼纲", hp: 6,
        talent: "游弋在暗流深处的神秘大型盾皮鱼，似乎并不急于展露全部实力",
        revealedTalent: "泥盆纪海洋顶级霸主；可直接对你发动捕食与潜行伏击，若你主动对其发动种间竞争将直接转为不可防御的捕食",
        attributes: ["耐热", "K策略"]
      },
      {
        pid: 2, name: "真掌鳍鱼", species: "真掌鳍鱼", emoji: "🐟",
        role: "食肉动物", taxonomicGroup: "早期肉鳍鱼", hp: 4, isSelf: true,
        talent: "泥盆纪早期肉鳍鱼；继承志留纪硬骨鱼黄金蓝图，K策略食肉每 4 回合可繁殖一次",
        attributes: ["耐热", "K策略"],
        traits: [
          { id: "primitive_spine", name: "原始脊椎", desc: "继承自寒武纪的脊椎内骨骼基底，支撑躯干游动。" },
          { id: "lateral_line", name: "侧线", desc: "继承自奥陶纪的水流震动感知系统，在水下敏锐捕捉暗流变化。" },
          { id: "primitive_jaw", name: "初生颌", desc: "继承自志留纪的上下颌结构，赋予食肉捕猎能力。" },
          { id: "teeth", name: "颌齿", desc: "锐利的有颌类真齿，显著提升撕咬穿透力。" },
          { id: "myelin", name: "髓鞘", desc: "包裹神经轴突的脂质绝缘层，令神经信号高速跳跃传导。" },
          { id: "paired_nostrils", name: "成对鼻孔", desc: "双侧立体嗅觉定位器官，精准锁定水下猎物气味。" },
          { id: "neck_joint", name: "颈关节雏形", desc: "头甲与肩带间的活动裂隙雏形，提升转向灵活性。" },
          { id: "paired_fins", name: "灵活偶鳍", desc: "高度分化的胸腹偶鳍，提供水下急停与转向推力。" },
          { id: "semicircular", name: "三对半规管", desc: "内耳三维空间平衡系统，精确掌控身体姿态。" },
          { id: "swim_bladder", name: "鱼鳔", desc: "水下静水浮力调节囊，支撑潜行伏击时的静默悬停。" }
        ]
      },
      {
        pid: 3, name: "棱菊石", species: "棱菊石", emoji: "🐚",
        role: "食草动物", taxonomicGroup: "软体动物", hp: 4,
        talent: "泥盆纪繁盛的盘卷头足类，在浅海礁盘间游弋觅食",
        attributes: ["耐热", "r策略"]
      },
      {
        pid: 4, name: "沟鳞鱼", species: "沟鳞鱼", emoji: "🐟",
        role: "食草动物", taxonomicGroup: "盾皮鱼纲", hp: 4,
        talent: "身披扁平箱形骨甲的底栖小型盾皮鱼，常在海底泥沙中滤食藻类",
        attributes: ["适应低氧", "r策略"]
      },
      {
        pid: 5, name: "镜眼三叶虫", species: "镜眼三叶虫", emoji: "🪲",
        role: "食草动物", taxonomicGroup: "节肢动物", hp: 4,
        talent: "拥有发达复眼的泥盆纪底栖三叶虫，遇到危险时会迅速蜷曲成球",
        attributes: ["耐寒", "r策略"]
      },
      {
        pid: 6, name: "海洋浮游微藻", species: "海洋浮游微藻", emoji: "🫧",
        role: "植物", taxonomicGroup: "海洋微藻", hp: 999, isInfiniteHp: true,
        talent: "泥盆纪海洋初级生产者，血量无穷大",
        attributes: ["喜湿", "r策略"]
      },
      {
        pid: 7, name: "海洋绿藻", species: "海洋绿藻", emoji: "🌿",
        role: "植物", taxonomicGroup: "真核藻类", hp: 999, isInfiniteHp: true,
        talent: "浅海广布大型绿藻，血量无穷大",
        attributes: ["喜湿", "r策略"]
      },
      {
        pid: 8, name: "早期海岸蕨类", species: "早期海岸蕨类", emoji: "🌱",
        role: "植物", taxonomicGroup: "维管植物", hp: 100, isInfiniteHp: false,
        talent: "扎根在潮湿海岸边的早期陆生蕨类先锋，血量固定为 100",
        attributes: ["喜湿", "r策略"]
      }
    ],

    // 分支与阶段替换物种数据
    stageRosters: {
      shallowsCarnivore: {
        name: "裂口鲨", species: "裂口鲨", emoji: "🦈",
        role: "食肉动物", taxonomicGroup: "早期软骨鱼", hp: 5,
        talent: "泥盆纪近海原始鲨类；身手敏捷，在浅滩珊瑚礁间高频巡猎",
        attributes: ["耐热", "K策略"]
      },
      estuaryStage2: {
        0: {
          name: "淡水寄生甲壳类", species: "淡水寄生甲壳类", emoji: "🪱",
          role: "寄生虫", taxonomicGroup: "节肢动物", hp: 4,
          talent: "河口与淡水常见体表寄生者；每回合吸取终宿主 0.5 血，可用自我清洁防备",
          attributes: ["喜湿", "r策略"], finalHostId: 3
        },
        1: {
          name: "河口棘鱼", species: "河口棘鱼", emoji: "🐟",
          role: "食肉动物", taxonomicGroup: "棘鱼纲", hp: 4,
          talent: "栖息在咸淡水交界的中型掠食者，与你处于同级生态位",
          attributes: ["喜湿", "K策略"]
        },
        3: {
          name: "古无齿蚌", species: "古无齿蚌", emoji: "🦪",
          role: "食草动物", taxonomicGroup: "软体动物", hp: 4,
          talent: "泥盆纪最早的大型淡水双壳贝类，半埋于河口淤泥中滤食",
          attributes: ["喜湿", "r策略"]
        },
        4: {
          name: "沟鳞鱼", species: "沟鳞鱼", emoji: "🐟",
          role: "食草动物", taxonomicGroup: "盾皮鱼纲", hp: 4,
          talent: "广盐性底栖小型盾皮鱼，能够忍受浑浊的河口水体",
          attributes: ["适应低氧", "r策略"]
        },
        5: {
          name: "淡水叶肢介", species: "淡水叶肢介", emoji: "🦐",
          role: "食草动物", taxonomicGroup: "节肢动物", hp: 4,
          talent: "淡水浅水区常见的小型甲壳动物，繁殖迅速",
          attributes: ["喜湿", "r策略"]
        },
        6: {
          name: "淡水丝状绿藻", species: "淡水丝状绿藻", emoji: "🌿",
          role: "植物", taxonomicGroup: "真核藻类", hp: 999, isInfiniteHp: true,
          talent: "河口浅水区常见的丝状绿藻，血量无穷大",
          attributes: ["喜湿", "r策略"]
        },
        7: {
          name: "工蕨", species: "工蕨", emoji: "🌾",
          role: "植物", taxonomicGroup: "早期维管植物", hp: 100, isInfiniteHp: false,
          talent: "成片丛生于淡水河岸泥滩上的无叶维管植物，血量固定为 100",
          attributes: ["喜湿", "r策略"]
        },
        8: {
          name: "古羊齿", species: "古羊齿", emoji: "🌲",
          role: "植物", taxonomicGroup: "前裸子植物", hp: 100, isInfiniteHp: false,
          talent: "地球上最早的高大木本森林树种，深根扎入河岸岩石，血量固定为 100",
          attributes: ["喜湿", "K策略"]
        }
      },
      estuaryStage4: {
        1: {
          name: "海纳鱼", species: "海纳鱼", emoji: "🐊",
          role: "食肉动物", taxonomicGroup: "大型肉鳍鱼", hp: 6,
          talent: "泥盆纪淡水河道里的巨型肉鳍鱼霸主；它完全不认识你，也懒得和你进行任何互动，却会疯狂吞噬河道中本就虚弱的食草动物",
          attributes: ["适应低氧", "K策略"]
        },
        3: {
          name: "古无齿蚌", species: "古无齿蚌", emoji: "🦪",
          role: "食草动物", taxonomicGroup: "软体动物", hp: 1.5,
          talent: "同样刚迁入这片河口避难的新来者，元气大伤，开场便是残血",
          attributes: ["喜湿", "r策略"]
        },
        4: {
          name: "沟鳞鱼", species: "沟鳞鱼", emoji: "🐟",
          role: "食草动物", taxonomicGroup: "盾皮鱼纲", hp: 1,
          talent: "刚刚从外部海域逃难而来的新成员，体力濒临耗尽",
          attributes: ["适应低氧", "r策略"]
        },
        5: {
          name: "淡水叶肢介", species: "淡水叶肢介", emoji: "🦐",
          role: "食草动物", taxonomicGroup: "节肢动物", hp: 1.5,
          talent: "新近涌入浅水区的残血种群，在减产的藻类间艰难维生",
          attributes: ["喜湿", "r策略"]
        }
      },
      shoreArthropods: {
        3: {
          name: "肺马陆", species: "肺马陆", emoji: "🐛",
          role: "食草动物", taxonomicGroup: "节肢动物", hp: 4,
          talent: "比你更早踏上陆地的节肢动物先锋，如今在湿润泥岸上直面你的狩猎",
          attributes: ["喜湿", "r策略"]
        },
        4: {
          name: "泥盆纪原始蝎子", species: "泥盆纪原始蝎子", emoji: "🦂",
          role: "食草动物", taxonomicGroup: "节肢动物", hp: 4,
          talent: "早在泥盆纪便已登岸的陆生节肢动物，行动迟缓而毫无防备",
          attributes: ["喜湿", "r策略"]
        }
      }
    },

    // 开场两屏序幕
    introSlides: [
      {
        kicker: "泥盆纪 · 3.82 亿年前 · 剧烈动荡的时代",
        title: "黄金蓝图在手，你驶入了鱼类时代",
        body: "跑赢志留纪的红皇后军备竞赛后，你带着轻盈精密的硬骨鱼蓝图步入了泥盆纪。这是地球海洋中脊椎动物的第一个黄金盛世，各类鱼群空前繁盛，食物网也远比志留纪更加庞大。\n\n如今的你是真掌鳍鱼，一支生机勃勃的早期肉鳍鱼。凭借继承自志留纪的潜行伏击与全套硬骨鱼构造，你正准备在这片广阔海域大展拳脚。",
        scene: "dev_ocean",
        btnText: "继续"
      },
      {
        kicker: "本关法则 · 动态阶段抉择",
        title: "没有预设的终点，只有接踵而至的十字路口",
        body: "泥盆纪的生态动荡远超以往。本关将随着局势演进出现多次主动选择的时机，你的每一次抉择都会动态规划下一阶段的生存目标；未能在限定回合内完成目标或血量归零，都会导致支系中断。\n\n规则提醒：本关仍然沿用志留纪的 K 策略限制，每 4 个回合才能执行一次繁殖。现在，请先稳健捕食，在泥盆纪海洋中站稳脚跟吧。",
        scene: "dev_ocean",
        btnText: "潜入泥盆纪海域"
      }
    ],

    // 4 次核心抉择配置
    choices: {
      migration: {
        kicker: "第 1 次抉择 · 生境迁徙",
        title: "开阔海域已无容身之处，你决定迁往何方？",
        body: "那头巨型重甲盾皮鱼的阴影如影随形，你躲得过初一也躲不过十五。继续留在原地与它硬耗，灭绝只是时间问题。趁它暂时转向的空隙，你必须立刻决定整支种群的迁徙方向：",
        options: [
          {
            key: "deep",
            label: "A. 蔚蓝深海",
            sub: "光线昏暗、水压稳定，大型浅海霸主极少下潜的静谧深水避难所"
          },
          {
            key: "shallows",
            label: "B. 近海浅滩",
            sub: "水流温暖、阳光充足，珊瑚礁与藻类最为繁茂的近岸浅水区"
          },
          {
            key: "estuary",
            label: "C. 淡水河口",
            sub: "水体浑浊、地形浅窄的入海河口，海生巨兽难以涉足的边缘地带"
          },
          {
            key: "vent",
            label: "D. 海底热泉",
            sub: "最危险的地方就是最安全的地方！去海底火山热液喷口躲避追杀"
          }
        ]
      },

      osmoregulation: {
        kicker: "第 2 次抉择 · 淡水适应革新",
        title: "深入陌生环境，挑战接踵而至",
        body: "你的族群获得了喘息的机会，并恢复了一定的元气。但随着族群继续向河道上游深入，一切都与你所熟悉的环境截然不同：河道里水流湍急且遍布枯木泥沙，游动与转向阻力骤增；温暖浅水中的溶解氧起伏不定，随时有窒息风险；全新的代谢节律加重了血液输送负荷；水体盐度的降低也让体液平衡面临考验。\n\n以下四套系统革新都对迁徙后的生存至关重要，但眼下只能立刻推进最紧迫的一项——一旦选错优先级，支系将立刻崩溃：",
        options: [
          {
            key: "respiration",
            label: "A. 呼吸系统革新",
            sub: "改造鳃腔与前肠结构，应对淡水浅滩可能出现的水体溶解氧波动"
          },
          {
            key: "locomotion",
            label: "B. 运动系统革新",
            sub: "加粗偶鳍基底骨骼与肌肉附着面，克服泥沙淤积与湍急河道的游动阻力"
          },
          {
            key: "circulation",
            label: "C. 循环系统革新",
            sub: "增厚心肌并提高血管舒缩效率，应对陌生水域中剧烈变化的代谢输送负荷"
          },
          {
            key: "kidney",
            label: "D. 泌尿系统革新",
            sub: "大幅强化肾小球滤过能力、持续排出大量极稀尿液以排水保盐，并反转鳃部离子泵主动吸盐"
          }
        ]
      },

      // 第 3 次选择：A 与 C 交换，且去掉原始肺的【】防剧透，大幅扩增替换极限暴增
      oxygen: {
        kicker: "第 3 次抉择 · 呼吸与氧气利用革新",
        title: "水体溶解氧趋近于零，你决定如何突破窒息危机？",
        body: "腐烂的枯枝落叶正在吞噬河口水体里最后一点溶解氧，你的每一次鳃呼吸都像在吞咽滚烫的浓烟。以下四项革新全部指向增强氧气获取与利用，但只有一项能让你在极度缺氧的绝境中活下来——选错将立刻窒息灭绝：",
        options: [
          {
            key: "rbc",
            label: "A. 红细胞数量大幅扩增",
            sub: "成倍扩增血液中的红细胞密度，全面拉高单位体积血液的理论载氧上限"
          },
          {
            key: "hemoglobin",
            label: "B. 血红蛋白高亲和力变异",
            sub: "大幅提高血红蛋白对氧分子的结合亲和力，从稀薄水体中榨取每一丝残存氧气"
          },
          {
            key: "lung",
            label: "C. 演化原始肺与内鼻孔",
            sub: "将鱼鳔血管化特化为空气呼吸囊，把头探出水面直接吞咽空气中的氧气"
          },
          {
            key: "heart_gill",
            label: "D. 强化心脏与鳃部高频泵水",
            sub: "大幅加快心率与鳃盖开合频率，让更多水流与血液在单位时间内流过呼吸表面"
          }
        ]
      },

      // 第 4 次选择：D 选项去掉所有【】防止暴露正确答案
      foodSource: {
        kicker: "第 4 次抉择 · 寻找食物来源",
        title: "河道里只剩最后一点猎物，你决定把赌注押在哪条出路上？",
        body: "海纳鱼几乎清扫光了河口里本就残血的新来食草动物，如今水里只剩下最后一只苟延残喘的猎物，河口藻类也严重减产。生态崩溃的阴影已悬在头顶，为了避免在食物链断裂中活活饿死，你必须立刻决定种群的新出路：",
        options: [
          {
            key: "estivation",
            label: "A. 降低代谢并钻泥结茧休眠",
            sub: "既然河道食物枯竭，不如彻底降低耗能、分泌黏液裹身沉睡，硬熬到食草动物重新繁盛"
          },
          {
            key: "tail_speed",
            label: "B. 强化尾鳍与流线型躯干",
            sub: "把水下冲刺速度推向极限，抢在海纳鱼之前奔袭更远水域拦截残存的游动猎物"
          },
          {
            key: "benthic_crusher",
            label: "C. 强化厚重齿板与底栖滤食",
            sub: "不再与大型掠食者争抢活鱼，转而增重躯干贴底游动，啃食河床泥沙里的有机碎屑与硬壳"
          },
          {
            key: "limbs",
            label: "D. 改造偶鳍为承重四肢并强化骨盆",
            sub: "将柔软的灵活偶鳍改造成带内骨骼与指趾的支撑肢体，尝试向水际线与潮湿泥岸拓展觅食边界"
          }
        ]
      }
    },

    // 各节点剧情弹窗与失败文案
    copy: {
      r1Hint: "第 1 回合：先像在志留纪那样稳健捕食浅海食草动物，摸清这片泥盆纪海域的局势。",
      dunkleosteusReveal: {
        scene: "dev_dunkleosteus",
        kicker: "遭遇海洋霸主 · 集团内捕食",
        title: "在它眼里，你不是竞争对手，而是猎物",
        body: "巨大的黑影骤然压下！这头体长超过 6 米、身披厚重骨甲的泥盆纪巨兽名为邓氏鱼。它没有真正的牙齿，取而代之的是两对会自行研磨锋利的巨型骨质颌板，咬合力足以剪断一切硬壳。\n\n在它的眼里，你和最底层的食草动物没有什么本质区别，并且你的出肉率和营养价值似乎更高。邓氏鱼可以直接对你发动捕食与潜行伏击，但你无法对它发动捕食或潜行伏击；如果你贸然对它发动种间竞争，将直接转为邓氏鱼对你的一次不可防御捕食！",
        btnText: "强撑周旋，寻找退路"
      },
      dunkleosteusCompeteTrap: "你贸然向体型悬殊的邓氏鱼发起种间竞争，对方根本不屑角力，直接张开骨质颌板对你发动了不可防御的捕食！",
      deepEntered: {
        scene: "dev_anoxia",
        kicker: "生境切换 · 蔚蓝深海",
        title: "你潜入了昏暗静谧的深海",
        body: "巨型盾皮鱼的轮廓逐渐消失在上方摇曳的光影里，四周一片寂静。暂时摆脱追杀的你松了一口气——但你并未察觉，上层海水正悄然泛起一层诡异的暗绿色浮沫。",
        btnText: "在深海继续求生"
      },
      deepAnoxiaHit: {
        scene: "dev_anoxia",
        kicker: "环境灾变 · 泥盆纪海洋富营养化事件",
        title: "深海正在沦为毫无氧气的黑页岩死亡区！",
        body: "陆地上日益茂盛的森林将海量营养盐冲入大海，引发海洋表层微藻疯狂水华。死亡藻类源源不断沉入深海腐烂，正一点点抽干深层水体的溶解氧。\n\n深海率先化作缺氧的黑页岩炼狱，你的生命正在窒息中不断流逝……",
        btnText: "挣扎求生"
      },
      shallowsEntered: {
        scene: "dev_ocean",
        kicker: "生境切换 · 近海浅滩",
        title: "你退守进了阳光充足的近海礁盘",
        body: "这里珊瑚林立、光线明亮，巨型邓氏鱼的身影暂时不在眼前，取而代之的是一头身手敏捷的近海原始鲨类——裂口鲨。先抓紧时间在浅滩稳住脚跟吧。",
        btnText: "在近海浅滩求生"
      },
      shallowsCollapse: {
        scene: "dev_anoxia",
        kicker: "环境灾变 · 浅海礁盘崩盘",
        title: "海平面剧烈波动，浅滩藻类断崖式枯竭！",
        body: "泥盆纪的海洋剧变重创了近海礁盘生态，海水退涌与缺氧底层水让藻类与珊瑚大片白化枯竭，浅滩水体溶解氧持续下跌，你只能眼睁睁看着生机在缺氧中一点点被拖垮……",
        btnText: "咬牙硬撑"
      },
      estuaryEntered: {
        scene: "dev_estuary",
        kicker: "生境切换 · 淡水河口",
        title: "你溯游闯入了浑浊的淡水河口",
        body: "巨型海生盾皮鱼的庞大身躯被浅窄浑浊的河口地形拦在了外海。眼前是一片由淡水丝状绿藻、工蕨与岸上古羊齿森林构成的全新水系，竞争对手换成了同级体型的河口棘鱼。\n\n下一阶段目标已更新：趁着摆脱巨兽的喘息之机，抓紧捕食或繁殖将血量恢复至 5 点及以上，站稳脚跟！",
        btnText: "在淡水河口休整"
      },
      // 单页合并 + 动物生理学科普🔬（三类鱼肾脏差异分段陈述）
      kidneySuccess: {
        scene: "dev_estuary",
        kicker: "泌尿系统革新完成 · 获得【高效肾脏】",
        title: "你稳住了体液渗透压，真正扎根于淡水",
        body: "你大幅强化了肾小球滤过与排水保盐机能，同时反转鳃部离子泵主动吸盐，成功化解了淡水低渗休克！进化特征【高效肾脏】已载入你的身体构型。下一阶段目标已更新：在淡水河口继续稳住生态位，留意河口之外的动向。",
        scienceTitle: "动物生理学科普 · 三类鱼的肾脏差异",
        scienceBody: "海水硬骨鱼体液浓度低于海水、时刻面临失水，因此肾小球高度退化、只排极少量浓尿，靠不停喝海水并用鳃排盐维生。\n\n淡水硬骨鱼恰恰相反，体液高于淡水、水分不断涌入体内，因此演化出极其发达的肾小球，源源不断排出大量极稀尿液以排水保盐。\n\n而鲨鱼等软骨鱼走了第三条路——它们在血液中主动保留高浓度尿素与氧化三甲胺，让体液渗透压略高于海水，从而无需喝海水，同时拥有发达的肾小球与直肠腺排盐。",
        btnText: "继续淡水演化"
      },
      deepSeaHorrorModal: {
        scene: "dev_anoxia",
        kicker: "泥盆纪大灭绝 · 第一幕（凯尔瓦塞事件）",
        title: "你的亲戚带来了来自海洋的消息",
        body: "几尾浑身伤痕、仓皇溯游而上的海洋远亲闯进了河口，带来了令人毛骨悚然的噩耗：河口之外的大海已经彻底变了颜色。\n\n岸上不断扩张的古羊齿森林将深根扎入岩石，剧烈风化并将海量氮磷营养盐冲入大海。海洋表层微藻爆发了史无前例的水华，随即大片死亡、沉底腐烂，将深海与浅海大陆架的溶解氧彻底抽干！曾经繁盛的海洋礁盘化作死寂，深海沦为黑页岩炼狱，连不可一世的海洋霸主也遭受重创。\n\n更致命的是，古羊齿的枯枝落叶同样铺满了你所在的淡水河口，腐烂正在吞噬水中的每一丝氧气——河水马上就要发黑发臭，你也绝对无法幸免！",
        btnText: "立刻革新氧气利用系统"
      },
      // 合并为一页 + 围心腔科普 + 修正措辞
      lungSuccess: {
        scene: "dev_estuary",
        kicker: "呼吸革新完成 · 获得【原始肺】",
        title: "第一口空气进入了围心腔，视野重归清明",
        body: "当河水里的溶解氧跌至谷底时，你果断将【鱼鳔】血管化特化为【原始肺】，配合内鼻孔第一次把头探出水面吞咽空气！清新甘甜的空气进入了围心腔旁的呼吸囊，水体缺氧对你而言已经不是无法克服的生死难题。\n而水下的河口棘鱼与其他鱼类就没这么幸运了——缺氧黑水正每回合持续削弱它们的生机。下一阶段目标已更新：趁着呼吸优势，彻底淘汰河口棘鱼，独霸这片河口！",
        scienceTitle: "解剖学科普 · 为什么鱼没有“胸腔”，而是围心腔？",
        scienceBody: "胸腔是哺乳动物演化出肌肉质膈肌之后才将体腔分隔出的独立空间。鱼类并没有膈肌，其心脏位于鳃部后方独立包被的围心腔内，而由前肠特化而来的鱼鳔与原始肺则紧邻围心腔后方的体腔背侧，与心脏紧密配合完成气体交换。",
        btnText: "发起总攻，淘汰河口棘鱼"
      },
      stage4Arrival: {
        scene: "dev_estuary",
        kicker: "第四阶段 · 淡水巨兽降临",
        title: "河口棘鱼落幕，真正的淡水巨兽悄然现身",
        body: "你刚刚淘汰了河口棘鱼，还没来得及庆祝，河口便涌入了一批同样躲避海洋灾变的新食草动物——它们都是刚逃难来的新成员，开场就个个残血；受水体恶化影响，河口藻类也大幅减产（食草动物进食仅回复 0.5 血）。\n\n紧随其后的是一头体长 4 米的巨型淡水肉鳍鱼霸主——海纳鱼。它完全不认识你，也懒得和你进行任何互动，却以惊人的效率大口吞噬着残血的食草动物。眼看河道里的猎物即将被清空，下一阶段目标已更新：寻找新的食物来源！",
        btnText: "进入第四阶段"
      },
      limbsReady: {
        scene: "dev_estuary",
        kicker: "构型改造完成 · 获得【承重四肢】",
        title: "你的偶鳍长出了足以支撑体重的骨骼与指趾",
        body: "你开始将柔软的【灵活偶鳍】改造成具备肱骨、桡尺骨与指趾的【承重四肢】，同时强化骨盆与脊椎连接。你已经能够沿着泥泞的浅水岸线撑起身体，试探水面之外的未知边界。",
        btnText: "继续寻找食物来源"
      },
      // 合并为 1 页 + 🔬 科普框
      hangenbergUnexpectedModal: {
        scene: "dev_landing",
        kicker: "突发全球灾变 · 汉根贝格事件（3.59 亿年前）",
        title: "一场谁也没有预料到的剧变：全球海平面骤降！",
        body: "就在所有河道生物还以为危机只是食物短缺时，一场此前毫无征兆的终末剧变轰然降临！南半球冈瓦纳大陆突然爆发大规模冰川形成，锁住了地球上的海量海水——全球海平面骤然暴跌！\n短短数个回合之内，你所在的淡水河口剧烈退水，原本宽阔的河道迅速干涸收缩成孤立的浅泥潭，水生食物链彻底清零。",
        scienceTitle: "古生物科普 · 汉根贝格事件",
        scienceBody: "汉根贝格事件是泥盆纪末期（约 3.59 亿年前）的最后一次大灭绝重击。它叠加了全球降温、海退与水体缺氧，彻底终结了称霸海洋数千万年的邓氏鱼等全部盾皮鱼类，也几乎抹去了大型水生掠食者——却唯独没有摧毁陆地上的森林与早期节肢动物。",
        btnText: "直面退水后的命运"
      },
      // 前两页合并为一页（共 2 页：第1页描写，第2页最终目标）
      shoreArrivalModal: {
        scene: "dev_landing",
        kicker: "历史性的跨越 · 踏上泥岸",
        title: "四亿年的潮汐留在身后，整片大陆在你脚下苏醒",
        body: "河水退去的那一刻，留在水里的庞然大物失去了赖以为生的水域。而你先以【高效肾脏】驯服了淡水，再以【原始肺】吞下了第一口空气，又在最后关头以【承重四肢】撑起了脱离浮力的身躯。\n泥泞的岸边寒风拂过鳞片，重力沉重却真实。你第一次抬起头，望见了没有水波阻隔的天空，以及在蕨类与古羊齿根系间爬行的早期陆生节肢动物——肺马陆与泥盆纪原始蝎子。它们比你更早踏上陆地，却从未见过脊椎动物掠食者的锋芒！\n\n最终目标已更新：彻底淘汰困在泥潭里傲慢的海纳鱼，并向肺马陆与泥盆纪原始蝎子各完成至少 1 次成功捕食，向这片新大陆宣告脊椎动物的统治力！",
        btnText: "向新大陆证明统治力"
      },
      // 合并为一页
      hyneriaFailHuntModal: {
        scene: "dev_landing",
        kicker: "霸主末路 · 食物来源断绝",
        title: "海纳鱼扑向岸边的陆生节肢动物，却惨遭失败！",
        body: "饥肠辘辘的海纳鱼试图甩动庞大的身躯冲上泥岸捕食肺马陆，却在离岸边仅一步之遥的浅泥里重重搁浅，眼睁睁看着猎物从眼前爬走！\n庞大的海纳鱼已经失去了所有的食物来源——它既爬不上陆地，水里又再无猎物可吃，只能在干涸的泥潭里等待饥饿一步步吞噬。趁现在，你可以亲手加速它的落幕！",
        btnText: "继续最终决战"
      },

      deathReasons: {
        ventEgg: {
          kicker: "生境迁徙彩蛋 · 选项 D",
          title: "古生代原味水煮鱼",
          body: "你的逆向思维令人拍案叫绝——巨型盾皮鱼确实被滚烫的热液水流劝退了，顺便在远处闻到了一股鲜美的鱼汤味。蛋白质瞬间变性的你，光荣地成为了泥盆纪第一锅无调料清蒸鱼。",
          scienceTitle: "古生物与生命起源科普 · 深海热泉假说",
          scienceBody: "深海热泉确实是地球生命史上最神秘的圣地之一。现代主流的深海碱性热液喷口假说认为，约 40 亿年前，海底碱性热泉提供了天然的质子浓度梯度、持续化学能与铁硫矿物催化微孔，极可能孕育了地球最早的原始生命。但那里的原住民是嗜热古菌和化能合成管虫，绝不是常温脊椎鱼类。"
        },
        deepAnoxia: {
          kicker: "生境迁徙结局 · 深海窒息",
          title: "黑页岩里的无声墓碑",
          body: "你确实甩开了那头巨型盾皮鱼，却一头扎进了泥盆纪最致命的死神怀里。陆地森林风化冲入海洋的营养盐引发了剧烈富营养化，死亡藻类沉入深海腐烂耗尽了所有溶解氧，深海最先沦为毫无生机的黑页岩死亡区，你的生命在漫长的窒息中彻底熄灭。",
          scienceTitle: "古生物科普 · 泥盆纪凯尔瓦塞黑页岩事件",
          scienceBody: "约 3.72 亿年前的泥盆纪爆发了著名的凯尔瓦塞富营养化大灭绝。陆地木本森林扩张加速了岩石风化与营养盐入海，引发海洋藻华与大范围深海缺氧，在全球地层中留下了厚重的黑色富有机质页岩。"
        },
        shallowsCollapse: {
          kicker: "生境迁徙结局 · 浅滩崩盘",
          title: "躲得了初一，躲不了邓氏鱼的回马枪",
          body: "近海浅滩看似温暖繁茂，却在泥盆纪海平面波动与礁盘崩盘中迅速瓦解。持续的缺氧一点点耗干了你的体力，而且你错误地以为邓氏鱼完全无法涉足这片海域——它只是不是此处的常客，但当它偶尔巡逻路过，轻轻一口便能终结你仅存的生机。",
          scienceTitle: "古生物科普 · 泥盆纪珊瑚礁大崩溃",
          scienceBody: "泥盆纪大灭绝是地球历史上对浅海珊瑚礁打击最惨重的事件之一，由层孔虫和床板珊瑚构筑的庞大礁盘生态系统几乎全军覆没，近八成浅海物种就此消失。"
        },
        wrongOsmoregLocomotion: {
          kicker: "淡水适应失误 · 渗透压休克",
          title: "腿还没长好，身体先胀圆了",
          body: "强化运动系统从长远看确实有价值，但此时你连体液平衡都还没守住。大量淡水顺着鳃与体表疯狂涌入体内、电解质彻底崩盘，你还没来得及施展强健的偶鳍，就先在低渗休克中全身水肿而亡。"
        },
        wrongOsmoregCirculation: {
          kicker: "淡水适应失误 · 渗透压休克",
          title: "顶配水泵，抽的全是稀汤",
          body: "强化后的心脏拼命搏动，却只能把被淡水疯狂稀释的血液更快地泵向全身。没有稳住体内的盐分与水分平衡，红细胞接连吸水破裂，整个循环系统瞬间停摆。"
        },
        wrongOsmoregRespiration: {
          kicker: "淡水适应失误 · 渗透压休克",
          title: "远视主义梅开二度",
          body: "你的眼光很长远，提前把宝贵的演化机会投向了呼吸革新——可惜呼吸系统还没派上用场，你就先因为疯狂吸水与盐分流失而水肿爆体了。"
        },
        wrongO2Hemoglobin: {
          kicker: "呼吸革新失误 · 氧释放受阻",
          title: "死攥着氧气不撒手",
          body: "极限提高血红蛋白氧亲和力后，它确实像磁铁一样抓住了水中最后一点稀薄氧分子——代价是到了肌肉与大脑组织里死活不肯放手，全身细胞在满载氧气的血液旁活活窒息。",
          scienceTitle: "生理学科普 · 血红蛋白的波尔效应（Bohr Effect）",
          scienceBody: "血红蛋白的精妙之处在于“该抓时抓紧、该放时松手”。在活跃耗氧的肌肉与组织中，代谢产生大量二氧化碳与乳酸，使局部血液 pH 下降（偏酸性）；氢离子结合到血红蛋白上会改变其空间构象，主动降低它对氧气的亲和力，从而把氧气精准卸载给最需要氧气的细胞——这就是波尔效应。若盲目将氧亲和力推向极限，波尔效应失灵，氧气就成了看得见却用不上的摆设。"
        },
        wrongO2Rbc: {
          kicker: "呼吸革新失误 · 高黏滞血症",
          title: "血管里流淌着黑芝麻糊",
          body: "水里本就没有多少氧气，硬堆红细胞也变不出新的氧分子。过度浓缩的血液变得如泥浆般粘稠，毛细血管大面积栓塞，心脏在剧烈过载中当场罢工。",
          scienceTitle: "生理学科普 · 血液黏度与红细胞比容",
          scienceBody: "血液并非越“浓”越好。当红细胞占全血体积的比例（血细胞比容）超过安全阈值（通常约 50%–55%）后，血液黏度不再是线性增加，而是呈指数级飙升。根据流体力学泊肃叶定律，血流阻力与黏度成正比，过高的血液黏度会让微循环淤滞、供氧效率反而暴跌，并迅速拖垮心脏。"
        },
        wrongO2HeartGill: {
          kicker: "呼吸革新失误 · 耗氧反噬",
          title: "抽水机越努力，死得越快",
          body: "你的心脏升级成了顶配涡轮，鳃盖扇出了残影，但抽过鳃丝的全是无氧黑水。剧烈心跳与泵水本身极度耗氧，反而帮你把体内最后一点存氧加速烧干了。"
        },
        wrongFoodTail: {
          kicker: "汉根贝格退水结局 · 搁浅泥潭",
          title: "泥潭里的极速赛车",
          body: "你凭借强力尾鳍抢到了几口残存食物，却完全没料到突如其来的全球海平面骤降让整片河口瞬间退水成浅泥浆。流线型尾鳍在淤泥里完全划不开水，你动弹不得地搁浅在干裂的河床上。"
        },
        wrongFoodBenthic: {
          kicker: "汉根贝格退水结局 · 河床干涸",
          title: "连鱼带饭一起风干",
          body: "你沉重地贴在河底啃食碎屑，勉强避开了与海纳鱼的正面争食。然而突如其来的海平面骤降很快抽干了河口，笨重的底栖构型寸步难行，最终连同河底碎屑一起风干成了标本。"
        },
        wrongFoodEstivation: {
          kicker: "汉根贝格退水彩蛋 · 旁支分流",
          title: "恭喜转职肺鱼，但主线没你份了",
          body: "河口彻底干涸的那一天，你的黏液泥茧居然奇迹般地扛住了干旱！你安稳地睡过了泥盆纪末大灭绝，甚至一路睡到了四亿年后的今天——只是因为睡得太香，你彻底错过了离开水域、开辟全新演化纪元的主线。",
          scienceTitle: "古生物科普 · 肺鱼的夏眠之道",
          scienceBody: "肺鱼与四足形肉鳍鱼在泥盆纪是近亲。面对干旱退水，非洲肺鱼演化出了钻泥分泌黏液结茧夏眠的绝技，成为跨越数亿年的活化石；但真正迈向广阔新天地的，是另一支选择主动拓展移动边界的肉鳍鱼。"
        },
        dunkleosteusDeath: {
          kicker: "演化支系中断 · 海洋霸权",
          title: "没能熬到转机便折戟在骨质颌板下",
          body: "在体型相差数十倍的邓氏鱼面前，正面硬碰只会招致毁灭性打击。面对它的捕食请务必灵活周旋，先稳住血线撑到局势转机。"
        },
        starvation: {
          kicker: "演化支系中断 · 能量枯竭",
          title: "连续两回合未成功进食，种群在饥饿中消亡",
          body: "K策略食肉动物每 4 回合才能繁殖一次，连续 2 回合未成功捕食仍会触发饥饿扣血。请稳住每阶段的进食节奏，不要让饥饿替环境收尾。"
        },
        collapseDeath: {
          kicker: "演化支系中断 · 生态崩溃",
          title: "食物链彻底断裂，连带灭绝降临",
          body: "水生食草动物全灭后，若未能在倒计时结束前开辟出全新的食物来源，食肉动物将不可避免地陷入连带灭绝。"
        },
        stageGoalFailed: {
          kicker: "阶段目标未达成 · 演化受阻",
          title: "未能在限定回合内达成当前阶段目标",
          body: "泥盆纪的生态窗口转瞬即逝。你没能在限定回合内完成本阶段的休整与准备，很快被接踵而至的环境剧变吞没。调整捕食与繁殖节奏，再试一次！"
        },
        timeout: {
          kicker: `演化目标未达成 · 第 ${MAX_ROUNDS} 回合末`,
          title: "功亏一篑，被泥盆纪末浪潮追上",
          body: `你熬到了第 ${MAX_ROUNDS} 回合，却没能及时完成当前阶段的生存目标。调整一下进食、回复与各阶段节奏，再试一次！`
        },
        freePlay: {
          kicker: "演化支系中断 · 泥盆纪大逃杀",
          title: "泥盆纪的大洗牌带走了这一支系",
          body: "在泥盆纪两幕大灭绝夹缝中求生并不容易。留意每一阶段环境释放的危险信号，再试一次！"
        }
      },

      victory: {
        kicker: "泥盆纪通关 · 脊椎动物的登陆赞歌",
        title: "你告别了四亿年的海洋，将第一串足迹印在了大陆上！",
        body: "从被邓氏鱼逼出海洋的绝境逃亡，到在淡水中重塑【高效肾脏】、在窒息黑水里吞下第一口空气演化【原始肺】，再到汉根贝格海退中撑起【承重四肢】——你目送傲慢的海纳鱼在干涸泥潭中落幕，并向早早登岸的肺马陆与原始蝎子宣告了脊椎动物的到来。\n\n身后是退去的海潮与四亿年水生岁月的背影，眼前是无边无际的古羊齿森林与自由呼吸的天空。你起初只是为了活下去，却在一次次孤注一掷的选择里，替地球上的两栖类、爬行类、鸟类、哺乳类乃至人类，亲手推开了陆地世界的大门。",
        cleanupTitle: "特征大清洗 · 告别水生时代",
        cleanupRemoved: "已一次性删除全部水生专属特征：【侧线】、【灵活偶鳍】、【鱼鳔】",
        cleanupUpgraded: "已进化升级核心骨骼特征：【原始脊椎】 → 【脊椎】（脱离水体浮力后，椎骨全面骨化加固并紧密连接肋骨与骨盆，正式具备承载陆地重力的完整脊柱结构）",
        cleanupAdded: "已获得全新里程碑进化特征：【登陆】",
        cleanupNote: "保留的陆生脊椎动物通用特征：【脊椎】、【初生颌】、【颌齿】、【髓鞘】、【成对鼻孔】、【颈关节雏形】、【三对半规管】、【高效肾脏】、【原始肺】、【承重四肢】与【登陆】将随你步入下一个纪元。",
        scienceTitle: "古生物科普 · 为什么说登陆是一场外适应的奇迹？",
        scienceBody: "演化从来没有提前写好的蓝图。泥盆纪的真掌鳍鱼、提塔利克鱼与棘螈等过渡化石证明，肾脏渗透压调节、原始肺和带骨骼的肉鳍最初并不是为了上岸走路而凭空长出来的，而是肉鳍鱼祖先为了在缺氧、浅水、危机四伏的淡水河口活下去而演化出的水下生存工具（演化生物学称之为外适应）。当海平面骤降摧毁旧水系时，这套装备才顺理成章地成为了叩开石炭纪陆地大门的钥匙。",
        epilogue: "第一缕晨光照亮了泥滩上湿润的脚印。泥盆纪大逃杀落幕了，而石炭纪的巨虫雨林与羊膜卵分叉之路，已在前方静候你的脚步……"
      }
    }
  };


  if (global.I18n && typeof global.I18n.registerDict === "function") {
    global.I18n.registerDict("zh-CN", {
      "trait.spine": "脊椎",
      "trait.spine.short": "脊椎",
      "trait.efficient_kidney": "高效肾脏",
      "trait.efficient_kidney.short": "高效肾脏",
      "trait.primitive_lung": "原始肺",
      "trait.primitive_lung.short": "原始肺",
      "trait.weight_bearing_limbs": "承重四肢",
      "trait.weight_bearing_limbs.short": "承重四肢",
      "trait.landing": "登陆",
      "trait.landing.short": "登陆"
    });
    global.I18n.registerDict("en-US", {
      "trait.spine": "True Spine",
      "trait.spine.short": "Spine",
      "trait.efficient_kidney": "Efficient Kidneys",
      "trait.efficient_kidney.short": "Kidneys",
      "trait.primitive_lung": "Primitive Lungs",
      "trait.primitive_lung.short": "Proto-Lungs",
      "trait.weight_bearing_limbs": "Weight-Bearing Limbs",
      "trait.weight_bearing_limbs.short": "Limbs",
      "trait.landing": "Landfall",
      "trait.landing.short": "Landfall"
    });
  }

  global.DEVONIAN_PORTRAITS = DEVONIAN_PORTRAITS;
  global.DEVONIAN_LEVEL_4 = DEVONIAN_LEVEL_4;
})(window);
