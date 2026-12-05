// ============================================================================
// 《竞生岛》单机剧情扩展包 第六关（蜥形纲线）：二叠纪 剧本与美术数据
// 路径：public/expansions/story-campaign/permian-sauropsid-level6b.js
// ============================================================================

(function (global) {
  "use strict";

  function artUrl(filename) {
    return `/expansions/story-campaign/${filename}?v=2`;
  }

  const PERMIAN_SAUROPSID_PORTRAITS = {
    "二叠纪古螨": artUrl("portrait-carb-mite.webp"),
    "异齿龙": artUrl("portrait-dimetrodon.webp"),
    "狼蜥兽": artUrl("portrait-inostrancevia.webp"),
    "杨氏蜥": artUrl("portrait-youngina.webp"),
    "盾甲龙": artUrl("portrait-scutosaurus.webp"),
    "中龙": artUrl("portrait-mesosaurus.webp"),
    "空尾蜥": artUrl("portrait-coelurosauravus.webp"),
    "古鳄": artUrl("portrait-archosaurus.webp"),
    "霍瓦蜥": artUrl("portrait-hovasaurus.webp"),
    "魏格替蜥": artUrl("portrait-weigeltisaurus.webp"),
    "埃尔金龙": artUrl("portrait-elginia.webp"),
    "二齿兽": artUrl("portrait-dicynodon.webp"),
    "基龙": artUrl("portrait-edaphosaurus.webp"),
    "二叠纪荒原甲虫": artUrl("portrait-protobeetle.webp"),
    "舌羊齿": artUrl("portrait-glossopteris.webp"),
    "沃尔茨杉": artUrl("portrait-walchia.webp"),
    "低矮耐旱灌丛": artUrl("portrait-medullosa.webp")
  };

  const MAX_ROUNDS = 28;

  const PERMIAN_SAUROPSID_LEVEL = {
    id: "permian_sauropsid",
    branch: "sauropsid",
    era: "二叠纪",
    eraEn: "PERMIAN 299–252 Ma",
    copy: { deathReasons: {}, infAlgaeTip: "", parasiteLockOn: "" },
    title: "第六关 二叠纪蜥形纲线：阴影中的潜龙",
    chapterName: "二叠纪荒原 · 蜥形纲线",
    chapterSubtitle: "阴影中的潜龙",
    maxRounds: MAX_ROUNDS,
    playerPid: 2,
    goalShort: "淘汰早二叠世对手或累计捕食四次，夺取生态位",
    art: {
      birth: artUrl("scene-perm-pangaea.webp"),
      pangaea: artUrl("scene-perm-pangaea.webp"),
      siberianTraps: artUrl("fx-perm-siberian-traps-plate.webp"),
      greatDying: artUrl("fx-perm-great-dying-plate.webp"),
      fossil: artUrl("scene-perm-b-fossil.webp"),
      firekeeper: artUrl("fx-perm-firekeeper-plate.webp")
    },

    roster: [
      {
        pid: 0,
        name: "二叠纪古螨",
        species: "二叠纪古螨",
        emoji: "🕷️",
        role: "寄生虫",
        roleId: "parasite",
        taxonomicGroup: "节肢动物",
        hp: 4,
        talent: "二叠纪陆生寄生螨类，长期锁定同一终宿主吸取体液",
        attributes: ["喜干"],
        finalHostId: 3
      },
      {
        pid: 1,
        name: "异齿龙",
        species: "异齿龙",
        emoji: "🦖",
        role: "食肉动物",
        roleId: "carnivore",
        taxonomicGroup: "合弓纲",
        hp: 5,
        talent: "早二叠世占据陆地优势的合弓纲掠食者，常在荒原压制弱小对手",
        attributes: ["喜干"]
      },
      {
        pid: 2,
        name: "杨氏蜥",
        species: "杨氏蜥",
        emoji: "🦎",
        role: "食肉动物",
        roleId: "carnivore",
        taxonomicGroup: "蜥形纲",
        hp: 4,
        isSelf: true,
        talent: "踏上蜥形纲之路的早期双孔类先驱，完整继承石炭纪全部进化特征",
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
          { id: "diapsid_fenestra", name: "双颞颥孔", desc: "眼眶后方上下两对颞颥孔，令头骨轻盈而灵活。" }
        ]
      },
      {
        pid: 3,
        name: "二齿兽",
        species: "二齿兽",
        emoji: "🦏",
        role: "食草动物",
        roleId: "herbivore",
        taxonomicGroup: "合弓纲",
        hp: 4.5,
        size: "large",
        talent: "二叠纪繁盛的大型植食兽孔目，依赖高大裸子植物为食",
        attributes: ["喜干"]
      },
      {
        pid: 4,
        name: "基龙",
        species: "基龙",
        emoji: "🦕",
        role: "食草动物",
        roleId: "herbivore",
        taxonomicGroup: "合弓纲",
        hp: 4.5,
        size: "large",
        talent: "背生横突巨帆的大型植食盘龙类，依赖高大裸子植物为食",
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
        talent: "耐旱坚韧的小型荒原甲虫，可依靠低矮灌丛维生",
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
        talent: "构成二叠纪高大林冠的早期针叶乔木",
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
        talent: "中晚二叠世崛起的大型兽孔目掠食者，统领陆地食物链顶端",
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
        kicker: "二叠纪 两亿九千九百万年前 蜥形纲之路",
        title: "巨人阴影下的双孔类先驱",
        body: "石炭纪的雨林散去后，合弓纲巨兽率先占据了盘古超大陆的广阔腹地。你带着石炭纪开启的【双颞颥孔】踏上这片干热荒原，成为了轻盈敏捷的早期双孔类杨氏蜥。\n在体型远超自己的对手环伺之下，你必须寻找属于蜥形纲的立足之道。",
        scene: "perm_pangaea",
        btnText: "继续"
      },
      {
        kicker: "本关说明 生态角逐与演化积累",
        title: "以实战积累换取身体构型的突破",
        body: "当你在盘古大陆上稳住血线、持续捕猎并站稳生态位时，蜥形纲丰富的演化可能性将被激活，你的身体会迎来全面升级，并助你登上霸主宝座。但是，请牢记一个进化的基本原则：物竞天择、适者生存——而非强者恒存。",
        scene: "perm_pangaea",
        btnText: "继续"
      },
      {
        kicker: "当前阶段目标",
        title: "在强敌环伺中站稳脚跟，夺取生态位",
        body: "继承自石炭纪的【羊膜卵】依然可用，助你化解一次危机。现在，请先积极捕食、稳住血量，在合弓纲霸主的阴影下壮大自己的支系，伺机待变。\n本阶段暂定目标：淘汰 1 号位对手或累计成功捕食 4 次，确立陆地秩序的主导权。",
        scene: "perm_pangaea",
        btnText: "踏入二叠纪荒原"
      }
    ],

    // 全部采用中性特征名，彻底消除字面剧透
    giftTraits: {
      S1: {
        id: "heavy_osteoderms",
        name: "皮内骨甲",
        shortName: "皮内骨甲",
        kind: "strong",
        desc: "真皮层形成密实骨板，早中二叠世遭遇主动种间竞争时受伤减少零点五点。"
      },
      B1: {
        id: "uric_acid_excretion",
        name: "尿酸排泄",
        shortName: "尿酸排泄",
        kind: "base",
        desc: "以几乎不消耗多余水分的半固态尿酸排出含氮废物，显著节约体内水分。"
      },
      S2: {
        id: "aquatic_flippers",
        name: "划水桨肢",
        shortName: "划水桨肢",
        kind: "strong",
        desc: "四肢与尾部特化为划水桨，早中二叠世可潜入浅海避开陆地竞争伤害，并在水域觅食回血。"
      },
      B2: {
        id: "proto_erect_gait",
        name: "轻颅直立步态",
        shortName: "轻颅直立",
        kind: "base",
        desc: "保持头骨轻盈并优化后肢踝关节受力角度，提升陆地持续奔跑与转向效率。"
      },
      S3: {
        id: "gliding_ribs",
        name: "体侧翼膜",
        shortName: "体侧翼膜",
        kind: "strong",
        desc: "躯干两侧伸出细长骨棒撑起皮膜，在高大林冠尚存时，遭遇种间竞争有五成概率滑翔避伤。"
      },
      B3: {
        id: "proto_air_sacs",
        name: "单向气囊呼吸",
        shortName: "气囊呼吸",
        kind: "base",
        desc: "肺部末端分化出辅助气囊结构，使新鲜空气得以单向流过气体交换面。"
      }
    },

    milestones: {
      m1: {
        kicker: "生态优势初显 身体结构变化",
        title: "你在干热荒原上站稳了脚跟",
        body: "稳定的生存表现促使你的身体出现两项新特征：【皮内骨甲】与【尿酸排泄】。\n嵌入真皮层的【皮内骨甲】能替你卸去强敌碰撞的力道；【尿酸排泄】则改用微溶于水的半固态尿酸排出含氮废物，大幅节约干燥内陆中的宝贵水分。",
        scienceTitle: "生理学科普 尿酸排泄为何极度节水？",
        scienceBody: "与需要大量水分溶解尿素的合弓纲不同，蜥形纲演化出了将含氮废物转化为微溶于水的半固态尿酸结晶的代谢通路，这让爬行类与鸟类得以在极度干旱的环境中维系体液平衡。",
        btnText: "继续探索"
      },
      m2: {
        kicker: "捕猎优势确立 身体结构变化",
        title: "连续的猎杀拓展了你的活动边界",
        body: "接连成功的捕食为你带来了两项新特征：【划水桨肢】与【轻颅直立步态】。\n特化的【划水桨肢】让你能顺势潜入浅海避开陆地强敌的正面锋芒，并直接在沿岸水域觅食果腹；【轻颅直立步态】则减轻头骨负重、优化后肢发力角度，让陆地奔袭更加灵巧持久。",
        scienceTitle: "古生物科普 二叠纪早期重返水域的尝试",
        scienceBody: "早二叠世的冈瓦纳内陆海与大湖中曾活跃着最早一批重返水体的爬行动物中龙类，它们细长的吻部与划水长尾展示了羊膜动物惊人的形态可塑性。",
        btnText: "继续探索"
      },
      m3: {
        kicker: "生态掌控确立 身体结构变化",
        title: "你的支系展现出多样的特化潜能",
        body: "持续的生存优势促使最后两项特征显现：【体侧翼膜】与【单向气囊呼吸】。\n【体侧翼膜】让你在早中二叠世高大林冠尚存时，遭遇主动种间竞争有 50% 概率滑翔免伤；【单向气囊呼吸】则在肺部末端分化出辅助气囊，使新鲜空气得以单向流过气体交换面。",
        scienceTitle: "生物力学科普 地球最早的脊椎动物滑翔者",
        scienceBody: "晚二叠世的空尾蜥演化出了独立于肋骨之外的细长皮膜支撑骨，成为脊椎动物史上最早利用林冠高度差进行滑翔的爬行类先驱。",
        btnText: "继续探索"
      }
    },

    // 六套特征齐聚后的巅峰与隐患过渡页
    dominancePeakModal: {
      scene: "perm_pangaea",
      kicker: "演化巅峰 触及生态高位",
      title: "六套构型齐聚：你已拥有撼动荒原格局的筹码",
      body: "随着六项新特征陆续成形，你的支系早已不是合弓纲阴影下任人拿捏的小型爬虫。皮内骨甲、划水桨肢、林冠翼膜与高效的节水呼吸构造集于一身，让你的避险手段与捕猎统治力节节攀升，几乎已经摸到了与陆地霸主分庭抗礼的位置。\n然而，自然选择从不免费馈赠。当你在干热的红岩荒原上频繁周旋时，沉重的骨板、水栖桨肢与脆弱皮膜开始互相牵制，日夜消耗着宝贵的能量与水分——这副看似全能的躯体，正悄然暴露出难以长期维持的新隐患。",
      btnText: "感受身体变化"
    },

    midBossArrivalModal: {
      scene: "perm_pangaea",
      kicker: "中二叠世生态更替 两亿六千五百万年前",
      title: "异齿龙退场，兽孔目霸主狼蜥兽踏入荒原",
      body: "随着中二叠世气候愈发干热酷烈，早二叠世称雄一时的盘龙类异齿龙在残酷的动物群更替中渐趋衰落，悄然撤离了这片领地。\n踏着红尘走来的，是步伐更迅猛、咬合更具毁灭性的兽孔目顶级掠食者狼蜥兽。它已将这片荒原视作猎场，并将对你发起猛烈的领地竞争。\n本阶段目标：顶住干热损耗与狼蜥兽的压迫，守住血线。",
      scienceTitle: "古生物科普 兽孔目阴影下的二叠纪蜥形纲",
      scienceBody: "整个中晚二叠世，兽孔目都牢牢占据着陆地大型掠食者与大型植食者的核心生态位，绝大多数早期双孔类只能以中小型体格在边缘生态位中蛰伏求生。",
      btnText: "迎战新霸主"
    },

    overloadModals: {
      o1: {
        scene: "perm_pangaea",
        kicker: "荒原警讯 构型透支",
        title: "正午红岩下，繁复之躯骤然发沉",
        body: "滚烫的尘风掠过干裂的红岩。刚刚结束追逐的你忽然感到四肢酸沉如灌铅，本回合初直接耗损了 1 点血量。自然界从不慷慨白给——身上的每一片骨甲、每一寸皮膜都在日夜索取能量与水分，臃肿的代价第一次刺痛了你。",
        btnText: "咬牙撑过本回合"
      },
      o2: {
        scene: "perm_pangaea",
        kicker: "荒原警讯 干热季风与热应激",
        title: "干风炙烤，热应激锁死了你的步伐",
        body: "中二叠世的干热季风卷着沙尘横扫河谷，狼蜥兽的步步紧逼更让每一次周旋都近乎透支。过于繁复的躯体让积蓄的热量无处散逸，你在剧烈喘息中触发了热应激：本回合初耗损 1 点血量，本回合主动操作上限也被迫骤降至 1 次。",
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
      S1: { label: "放弃【皮内骨甲】", sub: "退化皮下骨板，不再保有早中二叠世的种间竞争减伤效果。" },
      B1: { label: "放弃【尿酸排泄】", sub: "不再维持尿酸结晶代谢通路，回归常规排泄方式。" },
      S2: { label: "放弃【划水桨肢】", sub: "退化划水桨肢与水栖习性，不再借水体规避陆地冲突或浅海觅食。" },
      B2: { label: "放弃【轻颅直立步态】", sub: "不再继续轻量化骨骼与调整后肢踝关节，维持传统爬行步态。" },
      S3: { label: "放弃【体侧翼膜】", sub: "收起体侧延长的骨棒与皮膜，不再保有林冠滑翔避伤能力。" },
      B3: { label: "放弃【单向气囊呼吸】", sub: "不再继续发育辅助气囊结构，维持常规的双向潮汐肺呼吸。" }
    },

    discardModals: {
      d1: {
        kicker: "第一次演化权衡 卸下重负",
        title: "为了止住构型透支，你必须舍弃一项特征",
        body: "代谢透支表明你的身体无法同时背负六套构型，若再不采取措施，未来必然发生惨烈的崩溃，连带你好不容易争来的生态位一起湮灭。请选择一项特征予以放弃，卸下重负、解放进化的潜力："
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
      scutosaurus: {
        kicker: "支系形态定型 重甲副爬行类",
        title: "你演化为盾甲龙",
        body: "你的皮肤之下布满了密实的骨质瘤甲，四肢粗壮如柱，化身为晚二叠世最厚重的陆地装甲巨兽盾甲龙。但这副厚重骨甲不仅阻碍体表散热，也长期抽干了卵壳与骨骼所需的钙质储备，一旦生态彻底恶化，你将再难腾出余力繁衍后代。",
        scienceTitle: "解剖与演化科普 盾甲龙的皮内骨甲",
        scienceBody: "盾甲龙属于二叠纪晚期的锯齿龙类，全身覆盖大量皮内成骨形成的铠甲，能有效抵御当时丽齿兽等顶级掠食者的撕咬。",
        btnText: "继续前行"
      },
      mesosaurus: {
        kicker: "支系形态定型 水生爬行类",
        title: "你演化为中龙",
        body: "你的吻部愈发细长，四肢与长尾彻底适应了水中推进。你滑入内陆浅海，以中龙的姿态在广阔水域中自由穿梭。然而高度水生特化让你几乎丧失了陆地与荒原的适应余地，一旦水域恶化，紧绷的代谢将彻底锁死繁衍的可能。",
        scienceTitle: "地质与气候科普 见证大陆漂移的中龙",
        scienceBody: "中龙化石同时出现在大西洋两岸的南美洲与非洲南部二叠纪地层中，它们无法横渡远洋的特性后来成为了大陆漂移学说的关键古生物证据之一。",
        btnText: "继续前行"
      },
      coelurosauravus: {
        kicker: "支系形态定型 林冠滑翔者",
        title: "你演化为空尾蜥",
        body: "你体侧延长的骨棒撑起了宽阔轻盈的滑翔翼膜，得以在数十米高的沃尔茨杉与舌羊齿林冠间优雅滑行，成为二叠纪天空的先行者空尾蜥。不过，依赖高大林冠与额外骨棒翼膜的生存方式极其脆弱，一旦森林焦枯、低氧来袭，这副特化躯体将无力再支撑卵黄与繁殖消耗。",
        scienceTitle: "生物力学科普 依赖林冠的滑翔生态",
        scienceBody: "空尾蜥无法像鸟类那样主动拍打翅膀起飞，必须依赖高大乔木树干攀爬后借重力滑翔，因此高度依赖连片的高大森林生境。",
        btnText: "继续前行"
      },
      hovasaurus: {
        kicker: "支系形态定型 压载潜水双孔类",
        title: "你演化为霍瓦蜥",
        body: "厚实骨质与长而侧扁的划水桨尾合为一体，你演化为晚二叠世马达加斯加湖泊里的潜水高手——霍瓦蜥。\n你甚至会吞下小石子作为胃石压载来稳定潜行，但在水体剧烈缺氧毒化与干涸的大灾变中，依赖水域的身躯将面临沉重考验。",
        scienceTitle: "吞石潜水的晚二叠世水蜥：霍瓦蜥",
        scienceBody: "霍瓦蜥是晚二叠世著名的半水生双孔类爬行动物，尾部极度加长并左右侧扁如船桨。化石腹腔中常保存有成堆的光滑鹅卵石（胃石），科学家推测它们借此增加比重，像潜水艇压载水舱一样在水中稳稳悬停。",
        btnText: "继续前行"
      },
      weigeltisaurus: {
        kicker: "支系形态定型 披刺滑翔双孔类",
        title: "你演化为魏格替蜥",
        body: "体侧撑开由细长骨棒支撑的滑翔翼膜，头骨后缘更环生出一圈尖刺骨甲，你演化为晚二叠世最具辨识度的滑翔爬行动物——魏格替蜥。\n在繁茂的古森林林冠间你来去如风，但一旦高大乔木在酸雨与野火中崩塌，你的空中优势便会瞬间失去依托。",
        scienceTitle: "头披骨刺的滑翔先驱：魏格替蜥",
        scienceBody: "魏格替蜥与空尾蜥同属晚二叠世的滑翔爬行动物，体侧由二十余根独立骨化的皮内长棒撑起滑翔翼膜，同时在头骨边缘长有一圈威慑性的尖刺骨甲。它们高度依赖二叠纪高大森林的林冠层。",
        btnText: "继续前行"
      },
      elginia: {
        kicker: "支系形态定型 重刺副爬行类",
        title: "你演化为埃尔金龙",
        body: "多重盛世特化构造在你身上叠出了极致的夸张形态——浑身覆满粗糙骨甲、头颅后方伸出成对长角尖刺，你演化为晚二叠世最古怪的重装爬行动物埃尔金龙。\n这副武装到牙齿的躯体在和平年代令掠食者望而却步，却也把能耗与生态特化推到了危险边缘。",
        scienceTitle: "满头长角的二叠纪小坦克：埃尔金龙",
        scienceBody: "埃尔金龙发现于苏格兰晚二叠世砂岩，是体型较小的锯齿龙类副爬行动物。尽管全长不过半米多，它的头骨却布满长短不一的尖锐骨角与突起，被视为副爬行类在二叠纪末大灭绝前走向极端特化的经典缩影。",
        btnText: "继续前行"
      },
      archosaurus: {
        kicker: "支系形态定型 早期主龙形类",
        title: "你演化为古鳄",
        body: "经过三轮严酷的取舍，你卸下了皮甲、桨肢与林冠翼膜，化身为轻盈敏捷的早期主龙形类古鳄。你凭【尿酸排泄】、【轻颅直立步态】与【单向气囊呼吸】扎根在这片干热贫瘠的晚二叠世荒原。",
        scienceTitle: "古生物科普 主龙形类与低氧时代",
        scienceBody: "二叠纪末至早三叠世大气含氧量一度跌至约百分之十五，相当于今日高原缺氧环境。早期主龙形类凭借节水的尿酸排泄与更高效的单向呼吸潜能，在低氧酷热的早三叠世荒原中脱颖而出。",
        btnText: "踏入晚二叠世荒原"
      }
    },

    siberianTrapsModal: {
      scene: "perm_siberian_traps",
      kicker: "重大地质事件 第一幕 两亿五千二百万年前",
      title: "西伯利亚暗色岩火山喷发",
      body: "西伯利亚撕开绵延数千公里的地壳裂隙，滚烫玄武岩浆吞没了广袤大地。火山灰遮蔽阳光，滚烫的二氧化硫酸雨与野火将连片的高大沃尔茨杉与舌羊齿森林烧成焦土。",
      scienceTitle: "地质与气候科普 西伯利亚暗色岩与森林空白期",
      scienceBody: "西伯利亚暗色岩的持续喷发直接摧毁了全球大片木本森林，导致早三叠世地层中出现了长达数百万年几乎没有煤层沉积的著名煤炭空白期。",
      btnText: "继续见证剧变"
    },
    greatDyingModal: {
      scene: "perm_great_dying",
      kicker: "重大地质事件 第二幕 地球史上最严重的生物大灭绝",
      title: "二叠纪末大灭绝：生命史上的至暗时刻",
      body: "地球生命诞生以来最严重、最惨烈的一次生物大灭绝就此降临。极端温室效应将海陆推入酷热炼狱，海洋底层彻底失去氧气并涌起致命硫化氢，九成以上海洋物种在毒海中消亡；陆地大气含氧量暴跌至稀薄高原水平，七成以上陆生脊椎动物在这场浩劫中彻底消失。",
      scienceTitle: "古生物科普 地球史上最严重的生物大灭绝",
      scienceBody: "二叠纪末大灭绝又称大死亡，规模远超后来终结恐龙的白垩纪末大灭绝。它不仅让海洋沦为最惨烈的屠宰场，还将陆地大气含氧量压低至约百分之十五，彻底改写了陆生脊椎动物的竞争规则。",
      btnText: "查看场上生物所受影响"
    },
    crisisImpactModal: {
      scene: "perm_pangaea",
      kicker: "生态级联崩盘 焦土求生",
      title: "林冠瓦解，海洋与内陆同陷炼狱",
      body: "从本回合起，繁盛期的物种补位彻底停止。酸雨与野火摧毁了高大乔木，大型食草动物与狼蜥兽在饥荒与低氧中节节败退，只有低矮耐旱灌丛与小型荒原甲虫仍在焦土缝隙里勉强维生。\n酷热与低氧将持续炙烤到第 28 回合。你必须稳住血线、保住场上至少 1 名食草物种不断链，并在第 21 至 28 回合期间完成 2 次繁殖，为你的支系留住火种。",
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
      kicker: "二叠纪末大灭绝 巨兽与奇观的共同墓碑",
      title: "烈焰灰烬中的终章",
      bodyPrefix: "西伯利亚的火山灰掩埋了盘古荒原，林冠燃尽、海洋毒化、空气稀薄如高原。在漫长而残酷的末日损耗中，你的血量彻底耗尽，支系在这场大洗牌中宣告崩溃。",
      epitaphs: {
        scutosaurus: "你演化成的盾甲龙曾身披令强敌忌惮的骨甲，但在湿地干涸与极端酷热降临后，厚重难散热的身躯终究倒在了滚烫荒原上。",
        mesosaurus: "你演化成的中龙曾借广阔水域避开陆地纷争，却在二叠纪末最惨烈的海洋缺氧与硫化氢毒化中再也无法重返陆地。",
        hovasaurus: "你演化为半水生潜水高手霍瓦蜥，却在二叠纪末湖海毒化缺氧与干涸中失去了最后的栖身水域。",
        weigeltisaurus: "你演化为头披尖刺的滑翔者魏格替蜥，却在西伯利亚酸雨引发的全球森林空白期里彻底失去了起飞的林冠。",
        elginia: "你演化为满头长角的特化重装种埃尔金龙，过度繁复的武装在极端低氧与焦土中拖垮了最后一线生机。",
        coelurosauravus: "你演化成的空尾蜥曾是二叠纪林冠间的优雅滑翔者，可当野火与酸雨抹平了高大森林，失去树冠依托的翼膜在焦土上化作了沉重累赘。",
        incomplete_diapsid: "在低氧、极旱与酷热的联合筛选下，你所保留的身体构型存在致命短板，最终没能撑过这场末日浩劫。",
        youngina: "你的支系未能完成应对终末剧变的身体调整，最终倒在了二叠纪末的漫天灰烬之中。"
      },
      directionHint: "演化微提示：绑定于单一繁盛生境的奇观构造，很难扛过全球剧变；不妨回看先前的权衡节点，重新取舍那些过度特化的结构。",
      scienceTitle: "生态学科普 为什么泛化者能跨过灭绝门槛？",
      scienceBody: "当森林、浅海与湿地等单一微生境在地质剧变中同步瓦解时，高度特化的奇观物种往往随生境一同退场；只有摆脱单一生境束缚、在水分与氧气利用上极具韧性的类群才能迎来新纪元。"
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
        body: "在强敌、寄生节肢动物、身体负荷与饥饿的轮番夹击下，你的血量提前归零，化作了盘古红岩层里一具沉默的化石。"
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
      kicker: "二叠纪通关 蜥形纲火种留存",
      title: "焦土上的主龙黎明"
    },
    victoryPages: [
      {
        scene: "perm_firekeeper",
        kicker: "二叠纪通关 1 / 3",
        title: "焦土上的主龙黎明",
        body: "你主动卸下了皮甲、桨肢与滑翔翼膜，以轻盈克制的早期主龙形类古鳄之躯，独自走过西伯利亚火山与全球低氧的漫长黑夜。\n凭借【尿酸排泄】、【轻颅直立步态】与【单向气囊呼吸】，你守住了最后一份生机，并在焦土上顺利繁衍出两代幼体。",
        btnText: "继续"
      },
      {
        scene: "perm_great_dying",
        kicker: "二叠纪复盘 2 / 3",
        title: "盛世的奇观，为何在剧变中率先退场",
        body: "二叠纪的繁盛海洋、茂密林冠与辽阔湿地，曾孕育出皮甲如山、划水如桨、振翼滑翔的各路奇特物种。然而当西伯利亚暗色岩同时摧毁森林、毒化海洋并抽薄大气含氧量时，绑定在单一繁盛生境里的特化构型反而成了最沉重的枷锁。\n在演化史上，“最强”从来只属于当下的环境；唯有摆脱单一生境束缚、在节水与呼吸上留足冗余的轻装泛化者，才能真正跨过灭绝门槛。",
        btnText: "展望下一纪元"
      },
      {
        scene: "perm_firekeeper",
        kicker: "下一纪元 3 / 3",
        title: "烟尘散尽，空旷的荒原静候新篇",
        body: "漫天火山灰终于散去，劫后余生的早三叠世荒原寂静而空旷。昔日称雄的巨兽与奇观大多留在了二叠纪的岩层之中，崭新的陆地舞台正在你脚下铺开。\n蜥形纲的火种已经牢牢守住——下一站，三叠纪的全新征程已在前方等待。",
        scienceTitle: "二叠纪末大灭绝：为什么“泛化者”能熬过终末浩劫？",
        scienceBody: "二叠纪末大灭绝抹去了全球七成以上的陆生脊椎动物与九成以上的海洋物种。古生态学研究表明，在大规模环境剧变中，决定生死的往往不是和平年代的体型或武装优势，而是生态广度与生理冗余：高度特化于单一食物源、树冠或水域的物种会随微生境瓦解而迅速断绝，反而是体型适中、不依赖单一微生境且具备高效节水与低氧耐受能力的泛化类群，能够率先在荒芜的新纪元里重启演化。",
        btnText: "返回大厅"
      }
    ],

    // 演化日志只收录失败与试错结算（10 条幽默防剧透，绝不含成功通关）

    // 六种真实二叠纪蜥形纲演化奇迹（保持局内演化物种身份通关，收录日志但不解锁三叠纪）
    miracles: [
      {
        id: "miracle_scutosaurus",
        formId: "scutosaurus",
        kicker: "二叠纪平行幸存者 · 锯齿龙类",
        speciesName: "盾甲龙",
        latinName: "Scutosaurus karpinskii",
        title: "滚烫骨甲竟扛住了西伯利亚火山风暴",
        traitSummary: "保留特征：【皮内骨甲】+ 两项底层抗性",
        summary: "以重甲副爬行动物盾甲龙的身份硬顶住酷热低氧，逆势熬过二叠纪末大灭绝并成功繁衍。",
        body: "厚重的【皮内骨甲】在西伯利亚暗色岩喷发后的酷热荒原里就像一口滚烫的铁锅，本该让你步履维艰。可你凭着两项保住的底层抗性与沉稳的进食节奏，硬是扛着一身重甲跨过了第 28 回合的黎明！",
        scienceTitle: "真实历史上盾甲龙为何在二叠纪末灭绝，而你却幸存了？",
        scienceBody: "盾甲龙所在的锯齿龙类是晚二叠世最繁盛的大型植食副爬行动物，但它们体型笨重、行动迟缓，且依赖丰茂的低地植被。二叠纪末大灭绝摧毁了全球陆地植物群，整个锯齿龙类无一跨入三叠纪。\n本局你能带着它奇迹通关，是因为保住了关键底层节水/呼吸优势并精准把握了孵化与繁殖节点；但要开启三叠纪主龙类大辐射，仍需演化为轻颅直立的古鳄。"
      },
      {
        id: "miracle_mesosaurus",
        formId: "mesosaurus",
        kicker: "二叠纪平行幸存者 · 中龙目",
        speciesName: "中龙",
        latinName: "Mesosaurus tenuidens",
        title: "咸水湖中的古老泳者奇迹渡过毒海",
        traitSummary: "保留特征：【划水桨肢】+ 两项底层抗性",
        summary: "以早期水生爬行动物中龙的身份熬过二叠纪末海洋缺氧毒化，奇迹留住支系火种。",
        body: "二叠纪末的海洋与内陆咸水湖泛起剧毒硫化氢、九成以上海洋生命随之凋零。身披【划水桨肢】的你本应最先沦为毒海里的化石，却靠着岸缘浅洼里的顽强捕猎与精准繁殖，硬是带着中龙熬过了第 28 回合！",
        scienceTitle: "真实历史上中龙为何没能延续到三叠纪，而你却幸存了？",
        scienceBody: "中龙是已知最早重返水生的爬行动物，生活在早二叠世南美洲与非洲尚未分裂时的内陆咸水海盆中（后来成为魏格纳大陆漂移学说的关键化石证据）。随着内陆海干涸与气候变迁，中龙目早在早二叠世末便已灭绝，无缘三叠纪。\n本局你能逆风幸存，是依靠灵活的血线管理与及时保住食草猎物创造的平行奇迹。"
      },
      {
        id: "miracle_coelurosauravus",
        formId: "coelurosauravus",
        kicker: "二叠纪平行幸存者 · 滑翔双孔类",
        speciesName: "空尾蜥",
        latinName: "Coelurosauravus elivensis",
        title: "在无树焦土间贴地滑行的天空遗民",
        traitSummary: "保留特征：【体侧翼膜】+ 两项底层抗性",
        summary: "在森林空白期里失去林冠依托，却仍以空尾蜥的身份靠着稳健求生熬过二叠纪末大灭绝。",
        body: "西伯利亚酸雨与野火把高大乔木焚烧殆尽，你体侧精致的【体侧翼膜】再也找不到起飞的树冠。但你没有坐以待毙，而是借助岩壁短距滑翔与精准的荒原捕虫，竟带着这支最古老的滑翔爬行动物跨进了第 28 回合！",
        scienceTitle: "真实历史上空尾蜥为何消失于二叠纪末，而你却幸存了？",
        scienceBody: "空尾蜥等滑翔双孔类高度依赖晚二叠世茂密的裸子植物森林进行树冠间滑翔。二叠纪末大灭绝导致地球进入长达数百万年的“森林空白期”，高大乔木几乎绝迹，这类早期滑翔爬行动物也随之彻底消失。\n本局你能带着它幸存下来，是靠精准的孵化与繁殖节奏硬生生扛过了无林焦土。"
      },
      {
        id: "miracle_hovasaurus",
        formId: "hovasaurus",
        kicker: "二叠纪平行幸存者 · 压载潜水双孔类",
        speciesName: "霍瓦蜥",
        latinName: "Hovasaurus boulei",
        title: "腹藏压载石的水蜥奇迹挺过末日干涸",
        traitSummary: "保留特征：【皮内骨甲】+【划水桨肢】+ 一项底层抗性",
        summary: "同时保留骨甲与桨肢演化为霍瓦蜥，在毒海与荒原夹缝里以低概率奇迹通关。",
        body: "你同时留下了【皮内骨甲】与【划水桨肢】，化身为吞石压载的晚二叠世潜水高手霍瓦蜥。水体毒化与陆地焦热本该两头封死你的退路，可你硬是凭着扎实的残血调度与两轮精准繁殖，把这支半水生奇兵带出了大灭绝！",
        scienceTitle: "真实历史上霍瓦蜥为何未能跨入三叠纪，而你却幸存了？",
        scienceBody: "霍瓦蜥是晚二叠世马达加斯加淡咸水湖泊中的特化潜水爬行动物。二叠纪末极端温室效应引发大范围水体缺氧、酸化与湖盆干涸，高度依赖水域生态位的半水生双孔类几乎全军覆没。\n本局你能逆势通关，是一场小概率博弈与精准续航共同铸就的演化奇迹。"
      },
      {
        id: "miracle_weigeltisaurus",
        formId: "weigeltisaurus",
        kicker: "二叠纪平行幸存者 · 披刺滑翔双孔类",
        speciesName: "魏格替蜥",
        latinName: "Weigeltisaurus jaekeli",
        title: "披刺滑翔者竟在森林灰烬中留住血脉",
        traitSummary: "保留特征：【皮内骨甲】+【体侧翼膜】+ 一项底层抗性",
        summary: "同时保留骨甲与翼膜演化为魏格替蜥，顶住森林崩塌与重甲能耗，逆势熬过第 28 回合。",
        body: "头生骨刺、体侧张翼——你以魏格替蜥的华丽姿态迎来了西伯利亚暗色岩的浩劫。森林化作焦炭、重甲在烈日下烫如烙铁，可你凭着稳健的潜行伏击与羊膜卵孵化，硬是在绝境中为这支披刺滑翔者抢下了一线生机！",
        scienceTitle: "真实历史上魏格替蜥为何在二叠纪末绝迹，而你却幸存了？",
        scienceBody: "魏格替蜥兼具滑翔翼膜与头骨棘刺，是晚二叠世森林生态系中高度特化的树栖滑翔者。一旦森林生态系统在二叠纪末彻底崩盘，失去林冠与昆虫栖息地的滑翔爬行类便迅速走向灭绝。\n你本局以极高容错控制挺过无林焦土，写下了一段只属于平行时间线的滑翔传奇。"
      },
      {
        id: "miracle_elginia",
        formId: "elginia",
        kicker: "二叠纪平行幸存者 · 刺角副爬行类",
        speciesName: "埃尔金龙",
        latinName: "Elginia mirabilis",
        title: "满头长角的极端特化者竟逆风渡劫",
        traitSummary: "保留特征：【划水桨肢】+【体侧翼膜】（含三强全留路线）",
        summary: "在多重盛世特化叠加、底层抗性严重缺位的情况下，以埃尔金龙的身份奇迹跨过二叠纪末。",
        body: "几乎放弃了全部抗旱耐低氧的底层演化，把盛世奇观构造叠到了极致——化身为满头骨角尖刺的埃尔金龙后，每一回合的大灭绝炙烤都如履薄冰。可你偏偏靠着羊膜卵孵化与精准捕猎节奏，硬是把这辆二叠纪刺角小坦克开过了第 28 回合！",
        scienceTitle: "真实历史上埃尔金龙为何随二叠纪落幕，而你却幸存了？",
        scienceBody: "埃尔金龙代表了晚二叠世锯齿龙类在灭绝前夜向奇异骨角特化的极端案例。缺乏高效单向气囊呼吸、轻颅直立步态与节水代谢的副爬行类，在二叠纪末长达数百万年的酷热低氧期里注定无力为继。\n你的这场胜利是微操与运气叠加的天选孤例——要想真正解锁三叠纪，仍需走通古鳄的正史火种之路。"
      }
    ],

    archiveNotes: [
      { id: "form_scutosaurus", title: "行走的滚烫铁锅", text: "把一身皮肉全锻造成了重甲盾甲龙，结果盘古大陆气温一飙升，自己先在铠甲里把自己闷熟了。" },
      { id: "form_mesosaurus", title: "下水一时爽", text: "躲进浅海当上了逍遥中龙，谁曾想二叠纪末最先翻车的恰恰是海洋，无氧硫化氢直接把泳池变成了毒汤。" },
      { id: "form_hovasaurus", title: "沉入毒湖的压载石", text: "同时保留【皮内骨甲】与【划水桨肢】演化为霍瓦蜥，在二叠纪末水域毒化与干涸中出局。" },
      { id: "form_weigeltisaurus", title: "林冠尽毁无枝可依", text: "同时保留【皮内骨甲】与【体侧翼膜】演化为魏格替蜥，在森林空白期中耗尽生机。" },
      { id: "form_elginia", title: "武装过载的刺角坦克", text: "保留【划水桨肢】与【体侧翼膜】（或三强全留）演化为埃尔金龙，在焦土低氧中倒下。" },
      { id: "form_coelurosauravus", title: "风太大我飞不动", text: "好不容易抢在鸟类之前当上了林冠滑翔先锋空尾蜥，可火山野火把树烧了个精光，没了起跳台只剩一地尴尬。" },
      { id: "form_incomplete", title: "差点就差那么一点", text: "三轮断舍离像极了考试涂错答题卡，留下的身体构型总差那么一口气，终究没能跨过二叠纪末的大门。" },
      { id: "overload_fail", title: "贪多嚼不烂", text: "陆海空三栖装备恨不得全焊在身上，结果还没等到天塌下来，自己先把自己的代谢和血条给撑爆了。" },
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
      "perm_sau.title": "第六关 二叠纪蜥形纲线",
      "trait.heavy_osteoderms": "皮内骨甲",
      "trait.heavy_osteoderms.short": "皮内骨甲",
      "trait.uric_acid_excretion": "尿酸排泄",
      "trait.uric_acid_excretion.short": "尿酸排泄",
      "trait.aquatic_flippers": "划水桨肢",
      "trait.aquatic_flippers.short": "划水桨肢",
      "trait.proto_erect_gait": "轻颅直立步态",
      "trait.proto_erect_gait.short": "轻颅直立",
      "trait.gliding_ribs": "体侧翼膜",
      "trait.gliding_ribs.short": "体侧翼膜",
      "trait.proto_air_sacs": "单向气囊呼吸",
      "trait.proto_air_sacs.short": "气囊呼吸"
    });
    global.I18n.registerDict("en-US", {
      "perm_sau.title": "Ch. 6 · Permian Sauropsida",
      "trait.heavy_osteoderms": "Dermal Osteoderms",
      "trait.heavy_osteoderms.short": "Osteoderms",
      "trait.uric_acid_excretion": "Uric Acid Excretion",
      "trait.uric_acid_excretion.short": "Uric Acid",
      "trait.aquatic_flippers": "Aquatic Paddle Limbs",
      "trait.aquatic_flippers.short": "Paddle Limbs",
      "trait.proto_erect_gait": "Light Skull & Erect Gait",
      "trait.proto_erect_gait.short": "Erect Gait",
      "trait.gliding_ribs": "Lateral Gliding Membranes",
      "trait.gliding_ribs.short": "Gliding Wing",
      "trait.proto_air_sacs": "Unidirectional Air Sacs",
      "trait.proto_air_sacs.short": "Air Sacs"
    });
  }

  global.PERMIAN_SAUROPSID_PORTRAITS = PERMIAN_SAUROPSID_PORTRAITS;
  global.PERMIAN_SAUROPSID_LEVEL = PERMIAN_SAUROPSID_LEVEL;
})(window);
