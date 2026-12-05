// ============================================================================
// 《竞生岛》单机剧情扩展包 第六关（合弓纲线）：二叠纪 剧本与美术数据
// 路径：public/expansions/story-campaign/permian-synapsid-level6a.js
// ============================================================================

(function (global) {
  "use strict";

  function artUrl(filename) {
    return `/expansions/story-campaign/${filename}?v=2`;
  }

  const PERMIAN_SYNAPSID_PORTRAITS = {
    "二叠纪硬蜱": artUrl("portrait-carb-mite.webp"),
    "蛇齿龙": artUrl("portrait-ophiacodon.webp"),
    "狼蜥兽": artUrl("portrait-inostrancevia.webp"),
    "古窗龙": artUrl("portrait-archaeothyris.webp"),
    "异齿龙": artUrl("portrait-dimetrodon.webp"),
    "安蒂欧兽": artUrl("portrait-anteosaurus.webp"),
    "原犬鳄龙": artUrl("portrait-procynosuchus.webp"),
    "雷塞兽": artUrl("portrait-rubidgea.webp"),
    "冠鳄兽": artUrl("portrait-estemmenosuchus.webp"),
    "赛氏龙": artUrl("portrait-secodontosaurus.webp"),
    "基龙": artUrl("portrait-edaphosaurus.webp"),
    "盾甲龙": artUrl("portrait-scutosaurus.webp"),
    "二齿兽": artUrl("portrait-dicynodon.webp"),
    "二叠纪荒原甲虫": artUrl("portrait-protobeetle.webp"),
    "舌羊齿": artUrl("portrait-glossopteris.webp"),
    "沃尔茨杉": artUrl("portrait-walchia.webp"),
    "低矮耐旱灌丛": artUrl("portrait-medullosa.webp")
  };

  const MAX_ROUNDS = 28;

  const PERMIAN_SYNAPSID_LEVEL = {
    id: "permian_synapsid",
    branch: "synapsid",
    era: "二叠纪",
    eraEn: "PERMIAN 299–252 Ma",
    copy: { deathReasons: {}, infAlgaeTip: "", parasiteLockOn: "" },
    title: "第六关 二叠纪合弓纲线：王座与地穴",
    chapterName: "二叠纪荒原 · 合弓纲线",
    chapterSubtitle: "王座与地穴",
    maxRounds: MAX_ROUNDS,
    playerPid: 2,
    goalShort: "淘汰早二叠世对手或累计捕食四次，确立盘古主导权",
    art: {
      birth: artUrl("scene-perm-pangaea.webp"),
      pangaea: artUrl("scene-perm-pangaea.webp"),
      siberianTraps: artUrl("fx-perm-siberian-traps-plate.webp"),
      greatDying: artUrl("fx-perm-great-dying-plate.webp"),
      fossil: artUrl("scene-perm-a-fossil.webp"),
      firekeeper: artUrl("fx-perm-firekeeper-plate.webp")
    },

    // 9 角色初始配置（含蜥形纲代表盾甲龙）
    roster: [
      {
        pid: 0,
        name: "二叠纪硬蜱",
        species: "二叠纪硬蜱",
        emoji: "🕷️",
        role: "寄生虫",
        roleId: "parasite",
        taxonomicGroup: "节肢动物",
        hp: 4,
        talent: "二叠纪陆生体表寄生节肢动物，长期锁定同一终宿主吸取血液",
        attributes: ["喜干"],
        finalHostId: 3
      },
      {
        pid: 1,
        name: "蛇齿龙",
        species: "蛇齿龙",
        emoji: "🐊",
        role: "食肉动物",
        roleId: "carnivore",
        taxonomicGroup: "合弓纲",
        hp: 5,
        talent: "早二叠世颌骨细长的盘龙类掠食者，常在河岸荒原与你争夺猎物",
        attributes: ["喜干"]
      },
      {
        pid: 2,
        name: "古窗龙",
        species: "古窗龙",
        emoji: "🦎",
        role: "食肉动物",
        roleId: "carnivore",
        taxonomicGroup: "合弓纲",
        hp: 4,
        isSelf: true,
        talent: "踏上合弓纲之路的早期单弓类先驱，完整继承石炭纪全部进化特征",
        attributes: ["喜干"],
        traits: [
          { id: "spine", name: "脊椎", desc: "结实的骨质脊柱，支撑陆地躯体活动。" },
          { id: "secondary_jaw", name: "次生颌", desc: "由前颌骨、上颌骨与齿骨包覆加固的次生颌，咬合稳固而有力。" },
          { id: "teeth", name: "颌齿", desc: "咬合稳固的真正牙齿。" },
          { id: "myelin", name: "髓鞘", desc: "包裹神经的绝缘层，大幅提升反应速度。" },
          { id: "paired_nostrils", name: "成对鼻孔", desc: "精准辨别气味与猎物方位。" },
          { id: "neck_joint", name: "颈关节雏形", desc: "头部与躯干间可灵活转动。" },
          { id: "semicircular", name: "三对半规管", desc: "立体平衡器官，维持高速行动时的稳定。" },
          { id: "efficient_kidney", name: "高效肾脏", desc: "高效过滤水分与盐分，维持体液平衡。" },
          { id: "primitive_lung", name: "原始肺", desc: "直接呼吸陆地空气的呼吸器官。" },
          { id: "weight_bearing_limbs", name: "承重四肢", desc: "带脚趾的四肢，支撑躯体在陆地行走。" },
          { id: "landing", name: "登陆", desc: "彻底迈入陆地生态系统的新篇章。" },
          { id: "saliva_tongue", name: "唾液腺与肌肉舌", desc: "润湿并推送干燥食物入喉。" },
          { id: "keratin_scales", name: "角质鳞片", desc: "锁住体表水分，适应内陆干燥空气。" },
          { id: "double_circulation", name: "双循环心脏", desc: "体肺分流，维持陆地高效供血。" },
          { id: "amniotic_egg", name: "羊膜卵", desc: "血量降至两点及以下时可发动一次孵化回复三点血量。" },
          { id: "synapsid_fenestra", name: "单下颞颥孔", desc: "眼眶后方的一对下颞颥孔，为更强壮的咀嚼肌留出空间。" }
        ]
      },
      {
        pid: 3,
        name: "基龙",
        species: "基龙",
        emoji: "🦕",
        role: "食草动物",
        roleId: "herbivore",
        taxonomicGroup: "合弓纲",
        hp: 4.5,
        size: "large",
        talent: "早二叠世背生横突巨帆的大型植食盘龙类，依赖高大裸子植物为食",
        attributes: ["喜干"]
      },
      {
        pid: 4,
        name: "盾甲龙",
        species: "盾甲龙",
        emoji: "🐢",
        role: "食草动物",
        roleId: "herbivore",
        taxonomicGroup: "蜥形纲",
        hp: 5,
        size: "large",
        talent: "身披皮内骨甲的二叠纪大型植食蜥形纲，同样以高大裸子植物为食",
        attributes: ["喜干"]
      },
      {
        pid: 5,
        name: "二叠纪荒原甲虫",
        species: "二叠纪荒原甲虫",
        emoji: "🪲",
        role: "食草动物",
        roleId: "herbivore",
        taxonomicGroup: "节肢动物",
        hp: 5,
        size: "small",
        talent: "体表坚韧的耐旱小型植食昆虫，可依靠低矮灌丛维生",
        attributes: ["喜干"]
      },
      {
        pid: 6,
        name: "舌羊齿",
        species: "舌羊齿",
        emoji: "🌳",
        role: "植物",
        roleId: "plant",
        taxonomicGroup: "裸子植物",
        hp: 9,
        maxPlantHp: 9,
        tall: true,
        talent: "二叠纪盘古大陆广泛分布的高大种子蕨乔木",
        attributes: ["喜干"]
      },
      {
        pid: 7,
        name: "沃尔茨杉",
        species: "沃尔茨杉",
        emoji: "🌲",
        role: "植物",
        roleId: "plant",
        taxonomicGroup: "裸子植物",
        hp: 9,
        maxPlantHp: 9,
        tall: true,
        talent: "早中二叠世扩张的高大早期针叶乔木",
        attributes: ["喜干"]
      },
      {
        pid: 8,
        name: "低矮耐旱灌丛",
        species: "低矮耐旱灌丛",
        emoji: "🌿",
        role: "植物",
        roleId: "plant",
        taxonomicGroup: "裸子植物",
        hp: 10,
        maxPlantHp: 10,
        tall: false,
        talent: "贴地生长的耐旱低矮植物，体量细小但生命力顽强",
        attributes: ["喜干"]
      }
    ],

    stageRosters: {
      midBoss: {
        name: "狼蜥兽",
        species: "狼蜥兽",
        emoji: "🐺",
        role: "食肉动物",
        roleId: "carnivore",
        taxonomicGroup: "合弓纲",
        hp: 6,
        talent: "中晚二叠世崛起的兽孔目顶级掠食者，领地意识强烈、压迫感十足",
        attributes: ["喜干"]
      },
      largeHerbivoreRefill: {
        name: "二齿兽",
        species: "二齿兽",
        emoji: "🦏",
        role: "食草动物",
        roleId: "herbivore",
        taxonomicGroup: "合弓纲",
        hp: 4.5,
        size: "large",
        talent: "繁盛期迁入荒原的植食兽孔目",
        attributes: ["喜干"]
      }
    },

    introSlides: [
      {
        kicker: "二叠纪 两亿九千九百万年前 合弓纲之路",
        title: "盘古合拢：干热辽阔的新大陆",
        body: "石炭纪的煤林沼泽已渐渐沉入地底，分散的陆块拼合成了一整片盘古超大陆。你带着石炭纪开启的【单下颞颥孔】踏入内陆荒原，成为早期合弓纲先驱古窗龙。\n裸子植物正在取代高大蕨类，这片崭新的大陆上，第一场陆地生态位的激烈角逐刚刚拉开帷幕。",
        scene: "perm_pangaea",
        btnText: "继续"
      },
      {
        kicker: "本关说明 生态角逐与演化积累",
        title: "用实战表现赢得自然选择的回应",
        body: "在这片广袤的大陆上，演化会随着你的生存表现逐步推进。当你稳住自身血线、持续成功捕食或压制对手时，你的身体会陆续出现新的结构变化。不过，请牢记一个进化的基本原则：物竞天择、适者生存——而非强者恒存。",
        scene: "perm_pangaea",
        btnText: "继续"
      },
      {
        kicker: "当前阶段目标",
        title: "稳住阵脚，争夺盘古大陆的主导权",
        body: "你在石炭纪获得的【羊膜卵】濒死孵化能力依然可用。面对一旁虎视眈眈的竞争对手，请先稳健捕食、守住血量，在盘古大陆上确立你的地位，伺机行动。\n本阶段暂定目标：淘汰 1 号位对手或累计成功捕食 4 次，确立主导权。",
        scene: "perm_pangaea",
        btnText: "踏入二叠纪荒原"
      }
    ],

    // 全部采用中性特征名，彻底消除字面剧透，且绝不破坏基础捕食/血量上限规则
    giftTraits: {
      S1: {
        id: "neural_sail",
        name: "血管背帆",
        shortName: "血管背帆",
        kind: "strong",
        desc: "背部神经棘拉长并布满皮下血管，早中二叠世清晨快速升温，捕食遭遇防御时仍可擦伤零点五血并免计一次饥饿。"
      },
      B1: {
        id: "fine_heterodont",
        name: "分化齿列",
        shortName: "分化齿列",
        kind: "base",
        desc: "前后牙齿出现分工，处理与吞咽各类小型干燥猎物更为从容。"
      },
      S2: {
        id: "saber_giant",
        name: "长刃犬齿",
        shortName: "长刃犬齿",
        kind: "strong",
        desc: "上颌犬齿显著拉长弯曲，早中二叠世种间竞争打平时你的扣血减少零点五点。"
      },
      B2: {
        id: "secondary_palate",
        name: "骨质次生腭",
        shortName: "骨质次生腭",
        kind: "base",
        desc: "上颚骨板向后延伸分隔口鼻通道，进食与呼吸可以同时进行。"
      },
      S3: {
        id: "bony_boss",
        name: "厚颅骨盾",
        shortName: "厚颅骨盾",
        kind: "strong",
        desc: "颅顶与肩部骨骼增厚形成硬盾，早中二叠世遭遇主动种间竞争受伤减少零点五点，且缺猎物时可啃食存活的高大裸子植物回血。"
      },
      B3: {
        id: "burrow_whiskers",
        name: "触须与穴居",
        shortName: "触须穴居",
        kind: "base",
        desc: "吻部生出细微感知触须，体表出现稀疏丝状结构，并保留挖掘地下洞穴的习性。"
      }
    },

    milestones: {
      m1: {
        kicker: "生态优势初显 身体结构变化",
        title: "你在干热内陆稳住了脚跟",
        body: "稳定的生存状态促使你的身体分化出两项新特征：【血管背帆】与【分化齿列】。\n清晨阳光洒上布满血管的【血管背帆】，让你比冷血猎物更早进入活跃状态，即便正面扑咬被对方挡下也能趁势留下伤口并维系体能；【分化齿列】则让前后牙齿各司其职，处理各类干燥小型猎物更加从容。",
        scienceTitle: "生理学科普 早二叠世盘龙类的温控探索",
        scienceBody: "早二叠世盘古大陆昼夜温差显著，部分早期合弓纲演化出由脊椎神经棘支撑的背帆，借由丰富的皮下血管在清晨阳光下加快升温，以便抢先展开捕猎活动。",
        btnText: "继续探索"
      },
      m2: {
        kicker: "捕猎优势确立 身体结构变化",
        title: "连续的猎杀重塑了你的颌骨",
        body: "持续成功的捕食为你带来了两项新特征：【长刃犬齿】与【骨质次生腭】。\n弯曲锋利的【长刃犬齿】让你在领地僵持中更具威慑与缓冲余地；【骨质次生腭】则在口腔上方搭起骨板分隔口鼻通道，使细致咀嚼与持续换气得以同时进行。",
        scienceTitle: "解剖与演化科普 次生腭与咀嚼呼吸同步",
        scienceBody: "大多数早期爬行动物在咀嚼或吞咽大型食物时必须暂时屏住呼吸。合弓纲逐步演化出的骨质次生腭把鼻腔通道引向咽喉后方，让动物得以一边细致咀嚼一边持续换气。",
        btnText: "继续探索"
      },
      m3: {
        kicker: "陆地主导确立 身体结构变化",
        title: "你的支系在盘古荒原站上了高位",
        body: "你的实战表现促使最后两项特征显现：【厚颅骨盾】与【触须与穴居】。\n增厚的【厚颅骨盾】既能替你分担强敌碰撞的冲击，也赋予了啃食高大裸子植物枝叶来应急果腹的胃口；【触须与穴居】则让你在吻端生出敏锐感知丝，并养成了潜入地下洞穴避险的习惯。",
        btnText: "继续探索"
      }
    },

    // 六套特征齐聚后的巅峰与隐患过渡页（衔接赠技与第一次放弃）
    dominancePeakModal: {
      scene: "perm_pangaea",
      kicker: "演化巅峰 触及霸主之位",
      title: "六套构型齐聚：你已站在盘古霸权的门槛前",
      body: "随着六项新特征陆续成形，你的支系迎来了早二叠世最意气风发的时刻。背帆、长刃犬齿、厚重骨盾与精细的口腔呼吸构造集于一身，让你的捕猎效率与领地统治力节节攀升，几乎已经摸到了盘古荒原霸主的位置。\n然而，演化的账本从不轻易赊账。当你在正午的灼风里全速奔袭时，沉重的骨骼、高昂的代谢能耗与错综复杂的散热管网开始彼此掣肘——这副看似无所不能的躯体，正悄然暴露出难以长期维持的新隐患。",
      btnText: "感受身体变化"
    },

    // 狼蜥兽入场前的剧情征兆弹窗
    midBossArrivalModal: {
      scene: "perm_pangaea",
      kicker: "中二叠世生态更替 两亿六千五百万年前",
      title: "盘龙类退场，兽孔目霸主狼蜥兽踏入荒原",
      body: "随着中二叠世内陆愈发干热，依赖河岸浅水的早二叠世盘龙类蛇齿龙在生态洗牌中难以为继，悄然撤离了这片领地。\n取而代之的，是四肢更加直立、步幅更快的新一代兽孔目顶级掠食者狼蜥兽。它已锁定了这片荒原的猎物，并将对你发起猛烈的领地竞争。\n本阶段目标：顶住干热损耗与狼蜥兽的压迫，守住血线。",
      scienceTitle: "古生物科普 从盘龙类到兽孔目的时代交替",
      scienceBody: "二叠纪中期发生了著名的奥尔森灭绝与动物群更替事件，早期匍匐爬行的盘龙类迅速衰落，步态更高效、咬合力更强的兽孔目全面接管了陆地生态系统。",
      btnText: "迎战新霸主"
    },

    // 三次放弃前的真实生理困境弹窗（自然演化过渡，绝不预言大灭绝）
    overloadModals: {
      o1: {
        scene: "perm_pangaea",
        kicker: "荒原警讯 代谢透支",
        title: "烈日之下，臃肿之躯骤然发沉",
        body: "正午的盘古内陆蒸腾着滚烫的尘风。刚刚完成一轮追猎的你忽然觉得四肢如灌铅般沉重，体能骤然透支。\n自然界从不免费馈赠——身上每一寸繁复的新生骨肉都在日夜索取能量与水分，臃肿构型的代价第一次浮出水面。",
        btnText: "咬牙撑过本回合"
      },
      o2: {
        scene: "perm_pangaea",
        kicker: "荒原警讯 干热季风与热应激",
        title: "热浪翻涌，热应激锁死了你的步伐",
        body: "中二叠世的干热季风裹挟着红尘席卷河谷，狼蜥兽的压迫更让每一次周旋都耗尽气力。\n过重的体态令体内积热难以散去，你在剧烈喘息中陷入热应激，体力受损且本回合的行动节奏被迫大幅放缓。",
        btnText: "顶着热浪撑过本回合"
      },
      o3: {
        scene: "perm_pangaea",
        kicker: "荒原警讯 繁衍储备枯竭",
        title: "繁复的成体构造，正在抽干孕育后代的生机",
        body: "晚二叠世的荒原日渐严酷，你试图为种群孕育新一窝羊膜卵，却发现体内的钙质与卵黄脂质早已捉襟见肘。维系四套沉重的成体构造吸干了本该留给后代的营养储备，你在剧烈的生理反噬中元气受损，本回合也无力再孕育后代。\n在演化史上，活下来只是起点，繁衍延续才是终点。",
        scienceTitle: "生殖生物学科普 生存武装与生殖投入的生活史权衡",
        scienceBody: "任何生物体内的营养与钙质总额都是有限的。当物种把过多资源倾注于维持庞大的成体骨骼、防御甲片或特化附肢时，用于合成卵黄与蛋壳的生殖储备便会被严重挤压，最终迫使物种在成体武装与繁衍效率之间做出取舍。",
        btnText: "咬牙撑过本回合"
      }
    },

    discardOptionCopy: {
      S1: { label: "放弃【血管背帆】", sub: "退化背部神经棘与皮膜，不再保有晨间升温擦伤与防饥饿效果。" },
      B1: { label: "放弃【分化齿列】", sub: "简化牙齿的精细分工，口腔结构回归较为统一的咬合形态。" },
      S2: { label: "放弃【长刃犬齿】", sub: "缩减上颌弯曲长犬齿，不再保有种间竞争平局时的减伤优势。" },
      B2: { label: "放弃【骨质次生腭】", sub: "不再继续发育分隔口鼻的骨板，维持原始的口腔通气路径。" },
      S3: { label: "放弃【厚颅骨盾】", sub: "减薄颅顶与肩部骨甲，不再保有竞争减伤与啃食高大植物的能力。" },
      B3: { label: "放弃【触须与穴居】", sub: "褪去吻部触须与钻洞习性，专注于地表开阔环境活动。" }
    },

    discardModals: {
      d1: {
        kicker: "第一次演化权衡 卸下重负",
        title: "为了止住代谢透支，你必须舍弃一项特征",
        body: "代谢透支表明你的身体无法同时背负六套构型，若再不采取措施，未来必然发生惨烈的崩溃，连带你好不容易得来的霸主争夺资格一起湮灭。请选择一项特征予以放弃，卸下重负、解放进化的潜力："
      },
      d2: {
        kicker: "第二次演化权衡 收束方向",
        title: "干热季风与狼蜥兽步步紧逼，你的身体依旧过于臃肿",
        body: "热应激与种间竞争再次击穿了五套构型的能耗底线。请选择一项特征予以放弃，进一步收束你的演化方向："
      },
      d3: {
        kicker: "第三次演化权衡 生存与繁衍的抉择",
        title: "为了腾出孕育后代的生理储备，请再放弃一项特征",
        body: "繁殖受阻所传达的信号已十分清晰：四套成体构型正在不断挤压卵黄资源与钙质储备，长此以往，种群将陷入无声断代。请再对你的身体做一次精简，把有限的生机留给下一代："
      }
    },

    formTransitions: {
      inostrancevia: {
        kicker: "支系形态定型 兽孔目掠食者",
        title: "你演化为狼蜥兽",
        body: "你的体格愈发魁梧，一对弯曲锋利的上犬齿完全成形。你已步入晚二叠世陆地顶级掠食者的行列，以狼蜥兽的姿态继续巡视荒原。但这副高能耗的庞大躯体也把基础代谢推到了极限——一旦荒原陷入长期匮乏，你将很难再腾出多余能量去孕育后代。",
        scienceTitle: "古生物科普 丽齿兽类的巅峰时代",
        scienceBody: "狼蜥兽属于晚二叠世最著名的丽齿兽类，体长可达三米以上，拥有合弓纲中最具代表性的剑齿结构，曾统治东欧与南非等地的盘古陆地生态系。",
        btnText: "继续前行"
      },
      dimetrodon: {
        kicker: "支系形态定型 盘龙类掠食者",
        title: "你演化为异齿龙",
        body: "你背部的棘突彻底舒展为高耸醒目的背帆，上下颌布满长短错落的尖齿。你以异齿龙的姿态继续活跃在干热荒原之上。不过，庞大的背帆血管网每时每刻都在剧烈蒸发水分与消耗热量，一旦遭遇持久酷热与荒原断档，这副身躯甚至难以挤出维持繁衍的生理储备。",
        scienceTitle: "古生物科普 异齿龙并不是恐龙",
        scienceBody: "尽管名字里带有一个龙字，异齿龙实际上属于合弓纲盘龙类，在演化树上与哺乳动物的亲缘关系远比任何恐龙或鸟类更近。",
        btnText: "继续前行"
      },
      anteosaurus: {
        kicker: "支系形态定型 恐头兽类",
        title: "你演化为安蒂欧兽",
        body: "你的颅骨与肩部愈发厚重如磐石，庞大的身躯赋予了你稳健的对抗底气。你以安蒂欧兽的姿态扎根荒原，迎战中晚二叠世的残酷竞争。只是沉重的骨骼早已大幅挤压了体内的钙质与卵黄储备，在贫瘠与低氧加剧时，繁殖几乎成为奢望。",
        scienceTitle: "解剖与演化科普 恐头兽类的厚颅特征",
        scienceBody: "安蒂欧兽属于中二叠世繁盛的恐头兽类，它们普遍拥有极度增厚的颅顶骨质与庞大躯体，是中二叠世陆地食物链中不可忽视的重量级成员。",
        btnText: "继续前行"
      },
      rubidgea: {
        kicker: "支系形态定型 重装丽齿兽",
        title: "你演化为雷塞兽",
        body: "一对弯曲如军刀的长刃犬齿配上了布满骨瘤的厚重颅盾，你演化为晚二叠世最重装的顶级掠食者——雷塞兽。\n正面角力几乎无人能挡，但这副兼具重甲与巨齿的庞大身躯能耗高企，一旦荒原陷入长期匮乏，维持体能与繁衍都将面临严峻考验。",
        scienceTitle: "重装剑齿霸王：雷塞兽",
        scienceBody: "雷塞兽生活在晚二叠世的南非卡鲁盆地，是丽齿兽亚目中头骨最为厚重粗壮的代表之一。它不仅拥有长达十几厘米的弯刀状上犬齿，眉弓与颞部还覆盖着厚实的骨质结节，堪称二叠纪陆地顶级武装的巅峰。",
        btnText: "继续前行"
      },
      estemmenosuchus: {
        kicker: "支系形态定型 冠角恐头兽",
        title: "你演化为冠鳄兽",
        body: "厚重的颅顶与散热皮膜融合成一对夸张的骨质冠突，你演化为中晚二叠世辨识度拉满的巨型恐头兽——冠鳄兽。\n厚实的体格让你既能硬扛争锋又能啃食高大植物维生，但庞大的躯体与表皮散热结构对水源与植被高度依赖，干旱加剧时不容掉以轻心。",
        scienceTitle: "头生骨冠的二叠纪巨兽：冠鳄兽",
        scienceBody: "发现于俄罗斯乌拉尔地区的冠鳄兽体长可达三至四米，头顶和颊部生有向外舒张的宽厚骨质冠突，表皮光滑富含腺体。它属于杂食偏植食的大型恐头兽，依赖中二叠世湿润的河岸森林生态系。",
        btnText: "继续前行"
      },
      secodontosaurus: {
        kicker: "支系形态定型 高帆长吻盘龙",
        title: "你演化为赛氏龙",
        body: "高耸的血管背帆与锐利细长的颌齿同时保留了下来，你演化为早中二叠世极具特色的盘龙类掠食者——赛氏龙。\n细长灵活的吻部配合背帆晨间抢先升温让你在捕猎中颇占先机，但暴露在烈日下的高大背帆也在不断加快水分与热量消耗。",
        scienceTitle: "长吻背帆猎手：赛氏龙",
        scienceBody: "赛氏龙与异齿龙同属楔齿龙科，同样长有高大的神经棘背帆，却演化出截然不同的低矮细长吻部，形似鳄鱼或狐狸，专门用来探入岩缝或浅水捕捉小型猎物。随着二叠纪气候全面干热化，这类早期背帆盘龙迅速衰落。",
        btnText: "继续前行"
      },
      procynosuchus: {
        kicker: "支系形态定型 小型犬齿兽",
        title: "你演化为原犬鳄龙",
        body: "经过三轮严酷的取舍，你舍弃了背帆、长犬齿与厚重骨盾，体型缩小为灵活敏捷的小型犬齿兽原犬鳄龙。你退入岩石与深层土穴之中，凭借【分化齿列】、【骨质次生腭】与【触须与穴居】在贫瘠的晚二叠世荒原中悄然蛰伏。",
        scienceTitle: "生态学科普 小人国效应与犬齿兽幸存",
        scienceBody: "在重大灭绝事件前后，幸存类群往往呈现显著的体型缩小趋势，古生物学称之为小人国效应。晚二叠世的小型犬齿兽凭借较低的能量需求、分化齿列、次生腭与穴居能力，成为极少数跨入三叠纪的合弓纲支系之一。",
        btnText: "踏入晚二叠世荒原"
      }
    },

    // 两幕不重叠的重大地质事件弹窗 + 一页血量影响速览
    siberianTrapsModal: {
      scene: "perm_siberian_traps",
      kicker: "重大地质事件 第一幕 两亿五千二百万年前",
      title: "西伯利亚暗色岩火山喷发",
      body: "盘古大陆北方撕开绵延数千公里的地壳裂隙，滚烫的玄武岩浆如洪流般覆盖数百万平方公里。火山喷发将巨量二氧化硫、氯化氢与火山灰抛入高空，滚烫的酸雨浇遍陆地，高大乔木的林冠在毒雾与野火中成片焦枯。",
      scienceTitle: "地质与气候科普 西伯利亚暗色岩的直接破坏",
      scienceBody: "西伯利亚暗色岩并非单座火山，而是持续数十万年的超级裂隙洪流玄武岩喷发，其熔岩穿透地下厚煤层与盐岩层，直接向大气释放了海量有毒气体、酸雨前体与遮蔽阳光的尘埃。",
      btnText: "继续见证剧变"
    },
    greatDyingModal: {
      scene: "perm_great_dying",
      kicker: "重大地质事件 第二幕 地球史上最严重的生物大灭绝",
      title: "二叠纪末大灭绝：生命史上的至暗时刻",
      body: "地球生命诞生以来最严重、最惨烈的一次生物大灭绝就此降临。火山释放的温室气体把海陆推入持续数百万年的极端酷热，海水表层温度逼近 40 摄氏度，深海彻底失去氧气并泛起剧毒硫化氢；陆地大气含氧量断崖式跌落至稀薄高原水平，九成以上的海洋物种与七成以上的陆生脊椎动物在这场浩劫中彻底消逝。",
      scienceTitle: "古生物科普 地球史上最严重的生物大灭绝",
      scienceBody: "二叠纪末大灭绝又称大死亡，规模远超后来终结恐龙的白垩纪末大灭绝。火山喷发引发的极端温室效应、海洋缺氧毒化与大气低氧形成致命级联，使地球生态系花费了近千万年才重新恢复元气。",
      btnText: "查看场上生物所受影响"
    },
    crisisImpactModal: {
      scene: "perm_pangaea",
      kicker: "生态级联崩盘 荒原求生",
      title: "森林焚毁，繁盛时代画上句号",
      body: "从本回合起，繁盛期的物种补位彻底停止。酸雨与野火正在摧毁高大乔木，大型食草动物与狼蜥兽也在饥荒与酷热中节节败退，唯有低矮耐旱灌丛与小型荒原甲虫仍在焦土缝隙里勉强维生。\n烈焰与低氧将持续炙烤到第 28 回合。你必须稳住血线、保住场上至少 1 名食草物种不断链，并在第 21 至 28 回合期间完成 2 次繁殖，为你的支系留住火种。",
      btnText: "直面二叠纪末大灭绝"
    },

    missedFourFeedsModal: {
      scene: "perm_pangaea",
      kicker: "荒原观察彩蛋 佛系求生",
      title: "荒原减肥冠军",
      body: "眼看早二叠世已经落幕，你既没能放倒 1 号位对手，连累计四顿饱饭都没凑齐。盘古大陆上的食草动物们纷纷松了一口气，甚至想为你颁一面生态环保锦旗。",
      btnText: "继续前行"
    },

    sharedExtinction: {
      kicker: "二叠纪末大灭绝 巨兽纪元的共同墓碑",
      title: "烈焰灰烬中的终章",
      bodyPrefix: "西伯利亚的火山灰掩埋了曾经喧嚣的盘古荒原。在极端酷热、酸雨、低氧与食物链全面断档的联合绞杀下，你的血量彻底耗尽，支系在这场大洗牌中宣告崩溃。",
      epitaphs: {
        inostrancevia: "你演化成的狼蜥兽曾站在食物链顶端，但当大型植食动物陆续崩溃后，高代谢的庞大身躯再也无法靠稀少的微小猎物维持生机。",
        dimetrodon: "你演化成的异齿龙曾凭背帆抢占先机，但在席卷大陆的极热酸雨中，无法钻穴避难的身躯终究耗尽了最后一点体力。",
        rubidgea: "你演化为重装剑齿霸王雷塞兽，却在大型猎物清零与低氧酷热的双重夹击下耗尽了最后一口气。",
        estemmenosuchus: "你演化为头生骨冠的冠鳄兽，却因高度依赖湿润河岸植被，在干热焦土与森林焚毁中轰然倒下。",
        secodontosaurus: "你演化为高帆长吻的赛氏龙，高耸的背帆在极端酷热中抽干了体内水分，最终定格在了红层砂岩里。",
        anteosaurus: "你演化成的安蒂欧兽曾拥有厚重骨盾与庞大胃容，但当高大裸子植物林在酸雨中成片枯死后，沉重躯体终究困死在了干涸焦土上。",
        incomplete_therapsid: "在终末环境的残酷筛选下，你所保留的身体构型存在致命短板，未能在低氧、酸雨与食物匮乏的夹击中撑到黎明。",
        archaeothyris: "你的支系未能及时完成面对剧变的身体调整，最终倒在了二叠纪末的漫天灰烬之中。"
      },
      directionHint: "演化微提示：盛世称霸的耀眼武装，未必能熬过焦土与低氧；不妨回看先前的权衡节点，重新取舍那些高能耗特化构型。",
      scienceTitle: "生态学科普 盛世特化者的灭绝陷阱",
      scienceBody: "在生态稳定繁荣的时期，大型化与高攻击性往往带来显著的竞争优势；然而当全球初级生产力骤降时，能量需求高、生态位狭窄的顶级特化者往往最先倒下，反而是体型小巧、代谢灵活的泛化类群更有机会跨过灭绝门槛。"
    },

    deathReasons: {
      ecologicalCollapse: {
        kicker: "食物链断裂 连带淘汰",
        title: "竭泽而渔的代价",
        body: "场上全部食草动物连续三回合归零。空荡荡的荒原上只剩下你和滚烫的风沙，失去猎物来源的掠食者最终独自饿倒在焦土之上。"
      },
      earlyCombatDeath: {
        kicker: "演化支系中断 荒原折戟",
        title: "你倒在了二叠纪的角逐之中",
        body: "在竞争对手、寄生节肢动物、身体负荷与饥饿的轮番夹击下，你的血量提前归零，化作了盘古红岩层里一具沉默的化石。"
      },
      missedFireGoal: {
        kicker: "二叠纪终局 未能完成火种延续",
        title: "光顾着活忘了生娃",
        body: "你咬牙熬到了第二十八回合的黎明，却没能在焦土上同时保住食草微生态并留下两代幼体。你活成了支系里最后一位孤独的守墓人。"
      }
    },

    // 胜利结算（分三页：火种留存 → 强者为何陨落 → 展望三叠纪）
    victoryCopy: {
      scene: "perm_firekeeper",
      kicker: "二叠纪通关 合弓纲火种留存",
      title: "褪去王冠的幸存者"
    },
    victoryPages: [
      {
        scene: "perm_firekeeper",
        kicker: "二叠纪通关 1 / 3",
        title: "褪去王冠的幸存者",
        body: "你亲手舍弃了昔日称霸荒原的背帆、长犬齿与厚重骨盾，以不起眼的小型犬齿兽原犬鳄龙之躯，熬过了西伯利亚火山与全球低氧的漫长黑夜。\n凭借【分化齿列】、【骨质次生腭】与【触须与穴居】，你守住了最后一份生机，并在焦土上顺利繁衍出两代幼体，为合弓纲留住了跨越纪元的火种。",
        btnText: "继续"
      },
      {
        scene: "perm_great_dying",
        kicker: "二叠纪复盘 2 / 3",
        title: "盛世的王冠，为何成了末日的枷锁",
        body: "在气候稳定的繁盛年代，庞大的体型、夸张的骨盾与锋利的军刀犬齿是无可争议的生存通行证。然而当西伯利亚暗色岩引发全球初级生产力断崖式崩塌时，生态金字塔的顶端最先发生雪崩。\n越是高度特化、代谢昂贵的顶级霸主，对单一猎物与稳定生境的依赖就越深；反而是那些在盛世里不起眼、食性宽泛、懂得钻穴节流的小型类群，凭着极低的生存门槛保住了繁衍的火种。",
        btnText: "展望下一纪元"
      },
      {
        scene: "perm_firekeeper",
        kicker: "下一纪元 3 / 3",
        title: "烟尘散尽，空旷的新世界正在苏醒",
        body: "漫天火山灰终于散开了一丝缝隙，劫后余生的盘古荒原寂静而辽阔。旧时代的陆地霸主大多留在了二叠纪的红层砂岩里，新的生态秩序正等待幸存者重新书写。\n合弓纲的火种已经稳稳攥在了你的爪下——下一站，三叠纪的崭新篇章已在前方静候。",
        scienceTitle: "二叠纪末大灭绝：为什么“强者”反而最先倒下？",
        scienceBody: "古生物学中将大灭绝后幸存类群普遍呈现体型缩小的现象称为“小人国效应”。在能量金字塔中，大型顶级掠食者与高度特化的巨型植食动物需要极其庞大的初级生产力来维持基础代谢与繁衍储备；一旦火山活动、酷热与低氧摧毁植被底盘，这些昔日“强者”会率先触发级联灭绝，而体型小巧、世代周期短、生理容错率高的泛化者则能跨过灭绝门槛，成为下一个纪元生态辐射的起点。",
        btnText: "返回大厅"
      }
    ],

    // 演化日志只收录失败与试错结算（10 条幽默防剧透，绝不含成功通关）

    // 六种真实二叠纪合弓纲演化奇迹（保持局内演化物种身份通关，收录日志但不解锁三叠纪）
    miracles: [
      {
        id: "miracle_dimetrodon",
        formId: "dimetrodon",
        kicker: "二叠纪平行幸存者 · 盘龙类",
        speciesName: "异齿龙",
        latinName: "Dimetrodon grandis",
        title: "高耸背帆竟撑过了西伯利亚烈焰",
        traitSummary: "保留特征：【血管背帆】+ 两项底层抗性",
        summary: "以早二叠世明星盘龙异齿龙的身份逆势熬过二叠纪末大灭绝，并成功留住后代火种。",
        body: "你没有舍弃那面醒目的【血管背帆】，而是以异齿龙的姿态一路杀进西伯利亚暗色岩的焦土。尽管滚烫干风不断抽走水分，你凭着克制的捕食与精准的繁殖时机，竟让这支古老盘龙奇迹般地跨过了第 28 回合！",
        scienceTitle: "真实历史上异齿龙为何没能跨入三叠纪，而你却幸存了？",
        scienceBody: "真实化石记录显示，异齿龙早在早二叠世末期（约 2.72 亿年前）便已灭绝，甚至没来得及见到晚二叠世大灭绝——庞大的背帆在干热化气候中散热与保水成本过高，且四肢匍匐步态在竞争中败给了更敏捷的兽孔目。\n本局你能带着它奇迹通关，是因为你保住了基础底层抗性、活用羊膜卵孵化并踩准了大灭绝期的繁殖节奏；但要开启三叠纪哺乳类黎明，仍需演化为小型犬齿兽原犬鳄龙。"
      },
      {
        id: "miracle_inostrancevia",
        formId: "inostrancevia",
        kicker: "二叠纪平行幸存者 · 丽齿兽亚目",
        speciesName: "狼蜥兽",
        latinName: "Inostrancevia alexandri",
        title: "顶级剑齿霸主在灰烬中守住了王座",
        traitSummary: "保留特征：【长刃犬齿】+ 两项底层抗性",
        summary: "以晚二叠世顶级掠食者狼蜥兽的身份顶住大型猎物断档与低氧酷热，逆势熬过生物大灭绝。",
        body: "当荒原上最后一批大型食草动物接连倒下，所有人都以为顶级剑齿掠食者必将随食物链一同崩塌。可你凭着【长刃犬齿】早早确立的血线优势与精准的潜行伏击，硬是靠残存的小型猎物与卵黄储备扛过了第 28 回合！",
        scienceTitle: "真实历史上狼蜥兽为何在二叠纪末灭绝，而你却幸存了？",
        scienceBody: "狼蜥兽是晚二叠世最强大的陆地掠食者，但顶级肉食动物处于能量金字塔最顶端，对大型食草动物（如二齿兽、盾甲龙）高度依赖。二叠纪末大灭绝摧毁了植物与大型植食动物，整个丽齿兽亚目随之彻底清零。\n本局你能逆风幸存，是因为及时保护了场上最后的小型食草火种并精确卡住了孵化与繁殖窗口。"
      },
      {
        id: "miracle_anteosaurus",
        formId: "anteosaurus",
        kicker: "二叠纪平行幸存者 · 恐头兽亚目",
        speciesName: "安蒂欧兽",
        latinName: "Anteosaurus magnificus",
        title: "磐石厚颅硬生生顶穿了末日酷热",
        traitSummary: "保留特征：【厚颅骨盾】+ 两项底层抗性",
        summary: "以重装恐头兽安蒂欧兽的身份熬过西伯利亚暗色岩与荒原饥荒，奇迹般延续了恐头兽火种。",
        body: "沉重的颅顶骨甲与庞大的身躯原本是灭绝期最大的累赘，可你靠着中前期积攒的稳健血线与顽强的生存调度，硬是顶着酸雨、酷热与低氧撑过了第 28 回合并完成两次繁衍，让恐头兽的脚步意外踏入了黎明！",
        scienceTitle: "真实历史上安蒂欧兽为何没能留到三叠纪，而你却幸存了？",
        scienceBody: "包括安蒂欧兽在内的整个恐头兽亚目其实在中二叠世末期的卡皮坦阶灭绝事件（约 2.6 亿年前）中便已全军覆没。它们体型过于沉重、代谢与钙质消耗高昂，在气候剧烈动荡与植被退化时缺乏转圜余地。\n本局你能带着它熬过终末浩劫，是一场资源管理与小概率博弈共同造就的平行奇迹。"
      },
      {
        id: "miracle_rubidgea",
        formId: "rubidgea",
        kicker: "二叠纪平行幸存者 · 重装丽齿兽",
        speciesName: "雷塞兽",
        latinName: "Rubidgea atrox",
        title: "重甲剑齿霸王在焦土上写下平行传奇",
        traitSummary: "保留特征：【长刃犬齿】+【厚颅骨盾】+ 一项底层抗性",
        summary: "同时背负剑齿与重颅双重高耗武装，却以雷塞兽的身份在二叠纪末大灭绝的缝隙里奇迹生还。",
        body: "你同时留下了【长刃犬齿】与【厚颅骨盾】，化身晚二叠世最重装的掠食机器雷塞兽。按理说，双重高能耗武装在西伯利亚暗色岩的炙烤下早已入不敷出，可你凭着精妙的孵化时机与对最后猎物的精准控制，竟让这头巨兽熬到了第 28 回合的黎明！",
        scienceTitle: "真实历史上雷塞兽为何消失于二叠纪末，而你却幸存了？",
        scienceBody: "雷塞兽代表了晚二叠世丽齿兽向极致大型化与重装化演化的终点。这种高度特化的顶级掠食者需要极其肥沃的生态金字塔来供养，在二叠纪末 70% 以上陆生脊椎动物灭绝的冲击下根本无以为继。\n你本局以极低容错率护住食草与繁衍节奏，硬生生改写了重装剑齿兽的命运。"
      },
      {
        id: "miracle_estemmenosuchus",
        formId: "estemmenosuchus",
        kicker: "二叠纪平行幸存者 · 冠角恐头兽",
        speciesName: "冠鳄兽",
        latinName: "Estemmenosuchus uralensis",
        title: "头生骨冠的河岸巨兽奇迹跨过焦土",
        traitSummary: "保留特征：【血管背帆】+【厚颅骨盾】+ 一项底层抗性",
        summary: "以头生夸张骨冠的冠鳄兽身份挺过酸雨野火与低氧荒原，打破了大型恐头兽的灭绝宿命。",
        body: "背帆散热与厚颅骨盾的组合让你化身为中二叠世最奇特的巨兽——冠鳄兽。森林焚毁与持续高温本该第一时间抽干这副庞大身躯的生机，但你硬是凭着前期的厚实积累与末日的克制节奏，带着一对骨冠走出了灰烬！",
        scienceTitle: "真实历史上冠鳄兽为何没能走到三叠纪，而你却幸存了？",
        scienceBody: "冠鳄兽生活在约 2.67 亿年前中二叠世的湿润河岸林地，随着盘古大陆内陆持续干旱化与中二叠世末生态洗牌，这类体型庞大、依赖丰沛植物与水源的恐头兽很快彻底退场。\n本局你能带着它熬过二叠纪末大灭绝，是精细血线控制下的平行演化奇迹。"
      },
      {
        id: "miracle_secodontosaurus",
        formId: "secodontosaurus",
        kicker: "二叠纪平行幸存者 · 高帆长吻盘龙",
        speciesName: "赛氏龙",
        latinName: "Secodontosaurus obtusidens",
        title: "古老背帆与长吻在末日风暴中逆风延续",
        traitSummary: "保留特征：【血管背帆】+【长刃犬齿】（含三强全留路线）",
        summary: "背负多重盛世武装演化为赛氏龙，在底层抗性严重缺位的情况下依然奇迹跨过二叠纪末。",
        body: "高耸背帆配锐利长齿，甚至把三项盛世大招一股脑全留在了身上——这副几乎放弃了抗旱耐低氧底层装备的赛氏龙身躯，本该在西伯利亚暗色岩喷发之初便轰然倒下。可你偏偏踩着最刁钻的补血、孵化与繁殖节点，硬是把这支早二叠世老古董带进了黎明！",
        scienceTitle: "真实历史上赛氏龙为何早早退场，而你却幸存了？",
        scienceBody: "赛氏龙是早二叠世特化的长吻背帆盘龙，在距离二叠纪末大灭绝还有两千多万年前就已消逝。缺乏次生腭、穴居习性与节水低耗体格的盘龙类，在地质尺度的气候剧变中几乎没有长期存续的可能。\n你的这场胜利是极致微操催生的天选孤例——要想真正解锁三叠纪，仍需走通原犬鳄龙的正史火种之路。"
      }
    ],

    archiveNotes: [
      { id: "form_inostrancevia", title: "剑齿帅不过三秒", text: "好不容易进化成晚二叠世头号剑齿猛男狼蜥兽，结果大型猎物一断档，对着几只小甲虫连塞牙缝都不够。" },
      { id: "form_dimetrodon", title: "自带太阳能板", text: "顶着两米高的大背帆当上了荒原显眼包，可酸雨和酷热砸下来时，别说钻洞了，连块能遮背的石头都找不到。" },
      { id: "form_rubidgea", title: "重甲剑齿的黄昏", text: "同时保留【长刃犬齿】与【厚颅骨盾】演化为雷塞兽，在二叠纪末大灭绝中耗尽生机。" },
      { id: "form_estemmenosuchus", title: "骨冠折于焦土", text: "同时保留【血管背帆】与【厚颅骨盾】演化为冠鳄兽，在森林焚毁与干旱酷热中倒下。" },
      { id: "form_secodontosaurus", title: "长吻帆影消散", text: "保留【血管背帆】与【长刃犬齿】（或三强全留）演化为赛氏龙，在盘古荒漠化中退场。" },
      { id: "form_anteosaurus", title: "头铁是真的铁", text: "把全身家当都堆成了厚颅骨盾和吨位，结果高大乔木一夜烧秃，自己成了焦土上最沉重的一块路标。" },
      { id: "form_incomplete", title: "差点就差那么一点", text: "三轮断舍离像极了考试涂错答题卡，留下的身体构型总差那么一口气，终究没能跨过二叠纪末的大门。" },
      { id: "overload_fail", title: "贪多嚼不烂", text: "恨不得把演化树上的装备全焊在身上，结果还没等到天塌下来，自己先把自己的代谢和血条给撑爆了。" },
      { id: "boss_compete_fail", title: "硬碰硬的教训", text: "在种间竞争的骰子与利齿间被狼蜥兽按在地上摩擦，亲身领教了什么叫中晚二叠世的绝对霸主。" },
      { id: "starve_hit", title: "饿到怀疑人生", text: "满地都是活蹦乱跳的干粮，你却愣是连着两回合一口没吃上，把食肉动物活生生玩成了辟谷修士。" },
      { id: "eco_collapse", title: "竭泽而渔的代价", text: "把荒原上最后一只食草动物也吃得干干净净，成功实现了绝对统治——然后对着空荡荡的沙地把自己饿死了。" },
      { id: "missed_fire_goal", title: "光顾着活忘了生娃", text: "拼尽全力熬到了第二十八回合的太阳升起，回头一看，居然忘了把火种生出来，活成了支系最后的孤家寡人。" },
      { id: "obsessed_rival_death", title: "头铁非要单挑大哥", text: "明明捕猎就能稳步发育，偏要一遍遍找 1 号位大哥碰一碰，最后把血量全交在了荣誉之战上。" },
      { id: "missed_four_feeds", title: "荒原减肥冠军", text: "早二叠世都快落幕了，你既没放倒 1 号位对手，连四顿饱饭都没凑齐，食草动物们差点联名给你颁一面环保锦旗。" },
      { id: "siberian_fail", title: "倒在黎明前的灰烬里", text: "方向明明全都选对了，却还是没扛住西伯利亚暗色岩的连环炙烤，离早三叠世的晨光只差最后几步。" }
    ]
  };

  if (global.I18n && typeof global.I18n.registerDict === "function") {
    global.I18n.registerDict("zh-CN", {
      "perm_syn.title": "第六关 二叠纪合弓纲线",
      "trait.neural_sail": "血管背帆",
      "trait.neural_sail.short": "血管背帆",
      "trait.fine_heterodont": "分化齿列",
      "trait.fine_heterodont.short": "分化齿列",
      "trait.saber_giant": "长刃犬齿",
      "trait.saber_giant.short": "长刃犬齿",
      "trait.secondary_palate": "骨质次生腭",
      "trait.secondary_palate.short": "骨质次生腭",
      "trait.bony_boss": "厚颅骨盾",
      "trait.bony_boss.short": "厚颅骨盾",
      "trait.burrow_whiskers": "触须与穴居",
      "trait.burrow_whiskers.short": "触须穴居"
    });
    global.I18n.registerDict("en-US", {
      "perm_syn.title": "Ch. 6 · Permian Synapsida",
      "trait.neural_sail": "Vascularized Dorsal Sail",
      "trait.neural_sail.short": "Dorsal Sail",
      "trait.fine_heterodont": "Heterodont Dentition",
      "trait.fine_heterodont.short": "Heterodonty",
      "trait.saber_giant": "Saber Canines",
      "trait.saber_giant.short": "Saber Canines",
      "trait.secondary_palate": "Bony Secondary Palate",
      "trait.secondary_palate.short": "Bony Palate",
      "trait.bony_boss": "Pachyostotic Skull Shield",
      "trait.bony_boss.short": "Skull Shield",
      "trait.burrow_whiskers": "Whiskers & Burrowing",
      "trait.burrow_whiskers.short": "Burrowing"
    });
  }

  global.PERMIAN_SYNAPSID_PORTRAITS = PERMIAN_SYNAPSID_PORTRAITS;
  global.PERMIAN_SYNAPSID_LEVEL = PERMIAN_SYNAPSID_LEVEL;
})(window);
