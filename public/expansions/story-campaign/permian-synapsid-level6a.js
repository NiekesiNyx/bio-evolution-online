// ============================================================================
// 《竞生岛》单机剧情扩展包 第六关（合弓纲线）：二叠纪 剧本与美术数据
// 路径：public/expansions/story-campaign/permian-synapsid-level6a.js
// ============================================================================

(function (global) {
  "use strict";

  function artUrl(filename) {
    return `/expansions/story-campaign/${filename}?v=1`;
  }

  const PERMIAN_SYNAPSID_PORTRAITS = {
    "二叠纪硬蜱": artUrl("portrait-carb-mite.webp"),
    "蛇齿龙": artUrl("portrait-archaeothyris.webp"),
    "狼蜥兽": artUrl("portrait-inostrancevia.webp"),
    "古窗龙": artUrl("portrait-archaeothyris.webp"),
    "异齿龙": artUrl("portrait-dimetrodon.webp"),
    "安蒂欧兽": artUrl("portrait-anteosaurus.webp"),
    "原犬鳄龙": artUrl("portrait-procynosuchus.webp"),
    "基龙": artUrl("portrait-dimetrodon.webp"),
    "二齿兽": artUrl("portrait-dicynodon.webp"),
    "原始直翅目": artUrl("portrait-protorthoptera.webp"),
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
    eraEn: "二叠纪 · 两亿九千九百万年前",
    copy: { deathReasons: {}, infAlgaeTip: "", parasiteLockOn: "" },
    title: "第六关 二叠纪合弓纲线：王座与地穴",
    chapterName: "二叠纪 合弓纲线",
    chapterSubtitle: "王座与地穴",
    maxRounds: MAX_ROUNDS,
    playerPid: 2,
    goalShort: "压制竞争对手，在盘古大陆站稳脚跟",
    art: {
      birth: artUrl("scene-perm-pangaea.webp"),
      pangaea: artUrl("scene-perm-pangaea.webp"),
      siberianTraps: artUrl("fx-perm-siberian-traps-plate.webp"),
      fossil: artUrl("scene-perm-fossil.webp"),
      firekeeper: artUrl("fx-perm-firekeeper-plate.webp")
    },

    // 9 角色初始配置（0 寄生虫 → 1,2 食肉 → 3,4,5 食草 → 6,7,8 植物）
    // 本关属性仅作博物学展示，不触发联机模式地质年代或属性加成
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
        talent: "二叠纪陆生体表寄生节肢动物，每三回合按规则转换终宿主",
        attributes: ["喜干"],
        finalHostId: 3
      },
      {
        pid: 1,
        name: "蛇齿龙",
        species: "蛇齿龙",
        emoji: "🦎",
        role: "食肉动物",
        roleId: "carnivore",
        taxonomicGroup: "合弓纲",
        hp: 5,
        talent: "早二叠世活跃的肉食盘龙类，会主动捕猎并与你争夺生态位",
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
        talent: "踏上合弓纲之路的早期单孔类先驱，保留石炭纪获得的濒死孵化能力",
        attributes: ["喜干"],
        traits: [
          { id: "spine", name: "脊椎", desc: "结实的骨质脊柱，支撑陆地躯体活动。" },
          { id: "primitive_jaw", name: "初生颌", desc: "可张合的上下颌结构，支持主动捕食。" },
          { id: "teeth", name: "颌齿", desc: "咬合稳固的真正牙齿。" },
          { id: "saliva_tongue", name: "唾液腺与肌肉舌", desc: "润湿并推送干燥食物入喉。" },
          { id: "keratin_scales", name: "角质鳞片", desc: "锁住体表水分，适应内陆干燥空气。" },
          { id: "double_circulation", name: "双循环心脏", desc: "体肺分流，维持陆地高效供血。" },
          { id: "amniotic_egg", name: "羊膜卵", desc: "彻底摆脱产卵对水体的依赖，血量降至两点及以下时可发动一次孵化回复三点血量。" },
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
        hp: 4,
        size: "large",
        talent: "早二叠世大型植食盘龙类，依赖高大裸子植物为食",
        attributes: ["喜干"]
      },
      {
        pid: 4,
        name: "二齿兽",
        species: "二齿兽",
        emoji: "🦏",
        role: "食草动物",
        roleId: "herbivore",
        taxonomicGroup: "合弓纲",
        hp: 4,
        size: "large",
        talent: "长有角质喙与一对上犬齿的植食兽孔目，主要啃食高大枝叶",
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
        hp: 8,
        maxPlantHp: 8,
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
        hp: 8,
        maxPlantHp: 8,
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
        hp: 5.5,
        talent: "中晚二叠世体格庞大的兽孔目掠食者，攻击性极强",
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

    // 开场三屏序幕（不剧透特征，不吹牛，不出现英文和粗体）
    introSlides: [
      {
        kicker: "二叠纪 两亿九千九百万年前 合弓纲之路",
        title: "盘古合拢：干热辽阔的新大陆",
        body: "石炭纪的煤林沼泽已渐渐沉入地底，分散的陆块拼合成了一整片盘古超大陆。你带着石炭纪开启的【单下颞颥孔】踏入内陆荒原，成为早期合弓纲先驱古窗龙。\n\n裸子植物正在取代高大蕨类，这片崭新的大陆上，第一场陆地生态位的激烈角逐刚刚拉开帷幕。",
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
        body: "你在石炭纪获得的【羊膜卵】濒死孵化能力依然可用。面对一旁虎视眈眈的竞争对手，请先稳健捕食、守住血量，在盘古大陆上确立你的地位，伺机行动。",
        scene: "perm_pangaea",
        btnText: "踏入二叠纪荒原"
      }
    ],

    // 六项通过统治力里程碑赠送的特征定义（仅在获得后才展示）
    giftTraits: {
      S1: {
        id: "neural_sail",
        name: "巨型血管背帆",
        shortName: "血管背帆",
        kind: "strong",
        desc: "背部神经棘拉长并布满血管，晨间迅速吸热升温，早中二叠世每次捕食额外造成一点伤害。"
      },
      B1: {
        id: "fine_heterodont",
        name: "精细异型齿",
        shortName: "精细异型齿",
        kind: "base",
        desc: "前后牙齿出现精细分工，处理与吞咽小型干燥猎物更为从容。"
      },
      S2: {
        id: "saber_giant",
        name: "巨型剑齿与巨躯",
        shortName: "剑齿巨躯",
        kind: "strong",
        desc: "犬齿显著拉长且体格大幅膨胀，血量上限临时增至七点，早中二叠世捕食额外造成一点伤害，种间竞争掷骰点数额外加二。"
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
        name: "重型骨盾与巨胃",
        shortName: "重型骨盾",
        kind: "strong",
        desc: "颅顶与肩部骨骼增厚形成硬盾，种间竞争受伤减少零点五点，且在缺乏动物猎物时可直接啃食存活的高大裸子植物回复一点血量。"
      },
      B3: {
        id: "burrow_whiskers",
        name: "触须微毛与穴居本能",
        shortName: "微毛穴居",
        kind: "base",
        desc: "吻部生出细微感知触须，体表出现稀疏保温丝状结构，并保留挖掘地下洞穴的习性。"
      }
    },

    // 三次统治力达标弹窗（克制客观，不夸大不吹牛）
    milestones: {
      m1: {
        kicker: "生态优势初显 身体结构变化",
        title: "你在干热内陆稳住了脚跟",
        body: "稳定的生存状态促使你的身体分化出两项新特征：【巨型血管背帆】与【精细异型齿】。\n\n【巨型血管背帆】让你在早中二叠世捕食时额外造成一点伤害；【精细异型齿】则让口腔对各类小型干燥食物的处理更加细腻。",
        scienceTitle: "古生物科普 早二叠世盘龙类的温控探索",
        scienceBody: "早二叠世盘古大陆昼夜温差显著，部分早期合弓纲演化出由脊椎神经棘支撑的背帆，借由丰富的皮下血管在清晨阳光下加快升温，以便抢先展开捕猎活动。",
        btnText: "继续探索"
      },
      m2: {
        kicker: "捕猎优势确立 身体结构变化",
        title: "连续的猎杀重塑了你的颌骨与体格",
        body: "持续成功的捕食为你带来了两项新特征：【巨型剑齿与巨躯】与【骨质次生腭】。\n\n【巨型剑齿与巨躯】将你的血量上限临时提升至七点，早中二叠世捕食额外造成一点伤害且种间竞争点数加二；【骨质次生腭】则在口腔上方搭起骨板，使呼吸与进食互不干扰。",
        scienceTitle: "古生物科普 次生腭与咀嚼呼吸同步",
        scienceBody: "大多数早期爬行动物在咀嚼或吞咽大型食物时必须暂时屏住呼吸。合弓纲逐步演化出的骨质次生腭把鼻腔通道引向咽喉后方，让动物得以一边细致咀嚼一边持续换气。",
        btnText: "继续探索"
      },
      m3: {
        kicker: "陆地主导确立 身体结构变化",
        title: "你的支系已成为这片荒原的强势力量",
        body: "你的生存表现促使最后两项特征显现：【重型骨盾与巨胃】与【触须微毛与穴居本能】。\n\n【重型骨盾与巨胃】可减少种间竞争伤害零点五点，并在缺猎物时啃食高大裸子植物回血；【触须微毛与穴居本能】则赋予了体表微弱保温、感知与钻入地穴的习惯。",
        btnText: "继续探索"
      }
    },

    // 放弃弹窗中每个特征的平实描述（不煽情、不说反话、不诱导）
    discardOptionCopy: {
      S1: { label: "放弃【巨型血管背帆】", sub: "退化背部高耸的棘突与皮膜，不再保有早中二叠世的捕食增伤效果。" },
      B1: { label: "放弃【精细异型齿】", sub: "简化牙齿的精细分化，口腔结构回归较为统一的咬合形态。" },
      S2: { label: "放弃【巨型剑齿与巨躯】", sub: "缩减庞大体格与长犬齿，血量上限恢复至六点，不再保有捕食与竞争加成。" },
      B2: { label: "放弃【骨质次生腭】", sub: "不再继续发育分隔口鼻的骨板，维持原始的口腔通气路径。" },
      S3: { label: "放弃【重型骨盾与巨胃】", sub: "减薄颅顶与肩部骨甲，不再保有竞争减伤与啃食高大植物的能力。" },
      B3: { label: "放弃【触须微毛与穴居本能】", sub: "褪去细微体表丝状结构与钻洞习性，专注于地表开阔环境活动。" }
    },

    // 三次强制断舍离弹窗主文案
    discardModals: {
      d1: {
        kicker: "第一次演化权衡 结构负荷上升",
        title: "多项身体构型彼此冲突，你必须放弃一项特征",
        body: "随着二叠纪内陆气候日渐干燥，同时发育并维持多套差异巨大的身体结构已经超出资源上限。为了继续在荒原上立足，请选择一项特征予以放弃："
      },
      d2: {
        kicker: "第二次演化权衡 支系方向收束",
        title: "气候波动加剧，你需要再次精简身体构型",
        body: "中二叠世的环境动荡正在重塑整片大陆的食物网，新的强敌已经现身。你的演化方向必须进一步聚焦，请再选择一项特征予以放弃："
      },
      d3: {
        kicker: "第三次演化权衡 终末洗牌前夜",
        title: "远方地平线泛起红光，做出最后一次取舍",
        body: "高大乔木开始大片枯黄，空气变得干燥而稀薄。在更剧烈的环境变化全面到来之前，你必须完成最后一次结构取舍，只留下三项特征："
      }
    },

    // 变身真实物种的过渡弹窗（绝不剧透对错，绝不写提示，只写形态演变与科普）
    formTransitions: {
      inostrancevia: {
        kicker: "支系形态定型 兽孔目巨兽",
        title: "你演化为狼蜥兽",
        body: "你的体格进一步膨胀，一对弯曲如匕首的上犬齿完全成形。你已步入晚二叠世陆地顶级掠食者的行列，成为盘古大陆上令众多植食动物避之不及的狼蜥兽。",
        scienceTitle: "古生物科普 丽齿兽类的巅峰时代",
        scienceBody: "狼蜥兽属于晚二叠世最著名的丽齿兽类，体长可达三米以上，拥有合弓纲中最具代表性的剑齿结构，曾统治东欧与南非等地的盘古陆地生态系。",
        btnText: "继续前行"
      },
      dimetrodon: {
        kicker: "支系形态定型 盘龙类霸主",
        title: "你演化为异齿龙",
        body: "你背部的棘突彻底舒展为高耸醒目的巨帆，上下颌布满长短错落的锋利尖齿。作为盘龙类中最负盛名的掠食者，你以异齿龙的姿态继续巡视这片干热荒原。",
        scienceTitle: "古生物科普 异齿龙并不是恐龙",
        scienceBody: "尽管名字里带有一个龙字，异齿龙实际上属于合弓纲盘龙类，在演化树上与哺乳动物的亲缘关系远近于任何恐龙或鸟类。",
        btnText: "继续前行"
      },
      anteosaurus: {
        kicker: "支系形态定型 恐头兽巨兽",
        title: "你演化为安蒂欧兽",
        body: "你的颅骨与肩部愈发厚重如磐石，庞大的身躯赋予了你惊人的对抗底气。你以安蒂欧兽的姿态扎根荒原，准备迎战中晚二叠世的激烈角逐。",
        scienceTitle: "古生物科普 恐头兽类的厚颅特征",
        scienceBody: "安蒂欧兽属于中二叠世繁盛的恐头兽类，它们普遍拥有极度增厚的颅顶骨质与庞大躯体，是中二叠世陆地食物链中不可忽视的重量级成员。",
        btnText: "继续前行"
      },
      procynosuchus: {
        kicker: "支系形态定型 小型犬齿兽",
        title: "你演化为原犬鳄龙",
        body: "你主动舍弃了庞大身躯、高耸背帆与厚重骨甲，体型大幅缩小为灵活敏捷的小型犬齿兽原犬鳄龙。你退入岩石与深层土穴之中，凭借【精细异型齿】、【骨质次生腭】与【触须微毛与穴居本能】直面即将降临的漫长寒暑。\n\n你的新目标已经明晰：熬过这场史无前例的地质灾变，保护好场上最后一份食草微生态不断链，并在灾变期完成一次繁殖，把支系的火种留到下一个纪元。",
        scienceTitle: "古生物科普 小人国效应与犬齿兽幸存",
        scienceBody: "在重大灭绝事件前后，幸存类群往往呈现显著的体型缩小趋势，古生物学称之为小人国效应。晚二叠世的小型犬齿兽凭借较低的能量需求、精细齿列、次生腭与穴居能力，成为极少数跨入三叠纪的合弓纲支系之一。",
        btnText: "守住最后火种"
      }
    },

    // 重大地质事件弹窗（配高级动画与 🔬 科普）
    siberianTrapsModal: {
      scene: "perm_siberian_traps",
      kicker: "重大地质事件 两亿五千二百万年前",
      title: "西伯利亚火山大爆发与二叠纪末大灭绝",
      body: "大地深处撕开绵延数千公里的熔岩裂隙，滚烫玄武岩浆与遮天蔽日的火山灰喷涌而出。全球气温骤升、酸雨肆虐、大气含氧量断崖式跌落，高大乔木与大型植食动物正在成片崩溃。\n\n争霸的时代已经彻底结束。从此刻起，活下去并留住种群火种，是这片焦土上唯一的意义。",
      scienceTitle: "古生物科普 地球史上最惨烈的生命浩劫",
      scienceBody: "二叠纪末大灭绝又称大死亡，由西伯利亚暗色岩持续数十万年的大规模火山喷发触发。海量二氧化碳与二氧化硫引发极端温室升温、海洋缺氧毒化与臭氧层破坏，导致超过七成陆生脊椎动物和九成以上海洋物种在地质瞬间消失。",
      btnText: "直面末日焦土"
    },

    // 共用大灭绝结局（所有错误猛兽实战战死共用，只有死亡时才给大方向提示，不剧透答案）
    sharedExtinction: {
      kicker: "二叠纪末大灭绝 巨兽纪元的共同墓碑",
      title: "烈焰灰烬中的终章",
      bodyPrefix: "西伯利亚的火山灰掩埋了曾经喧嚣的盘古荒原。在极端酷热、酸雨、低氧与食物链全面断档的联合绞杀下，你的血量彻底耗尽，支系在这场大洗牌中宣告崩溃。",
      epitaphs: {
        inostrancevia: "你演化成的狼蜥兽曾站在食物链顶端，但当大型植食动物陆续崩溃后，高代谢的庞大身躯再也无法靠稀少的微小猎物维持生机。",
        dimetrodon: "你演化成的异齿龙曾凭高耸背帆抢占先机，但在席卷大陆的极热酸雨中，无法钻穴避难的身躯终究耗尽了最后一点体力。",
        anteosaurus: "你演化成的安蒂欧兽曾拥有厚重骨甲与庞大胃容，但当高大裸子植物林在酸雨中成片枯死后，沉重躯体终究困死在了干涸焦土上。",
        incomplete_therapsid: "在终末环境的残酷筛选下，你所保留的身体构型存在致命短板，未能在低氧、酸雨与食物匮乏的夹击中撑到黎明。",
        archaeothyris: "你的支系未能及时完成面对剧变的身体调整，最终倒在了二叠纪末的漫天灰烬之中。"
      },
      directionHint: "演化复盘方向：大灭绝往往不是在淘汰弱者，而是在淘汰高度依赖繁盛生态与高能耗的强者。不妨回溯至先前的演化权衡节点，重新审视哪些结构适合盛世争霸，哪些结构才是熬过寒冬与焦土的底牌。",
      scienceTitle: "古生物科普 盛世特化者的灭绝陷阱",
      scienceBody: "在生态稳定繁荣的时期，大型化与高攻击性往往带来显著的竞争优势；然而当全球初级生产力骤降时，能量需求高、生态位狭窄的顶级特化者往往最先倒下，反而是体型小巧、代谢灵活的泛化类群更有机会跨过灭绝门槛。"
    },

    // 其他常规死亡原因
    deathReasons: {
      ecologicalCollapse: {
        kicker: "食物链断裂 连带淘汰",
        title: "荒原上再无猎物",
        body: "场上全部食草动物连续三回合归零，失去食物来源的食肉动物无法独自在焦土上存活。\n\n演化复盘方向：在生态急剧恶化的终局阶段，请务必留意残存小型食草物种的血线，切忌涸泽而渔。"
      },
      earlyCombatDeath: {
        kicker: "演化支系中断 荒原折戟",
        title: "你倒在了二叠纪的角逐之中",
        body: "在竞争对手、寄生节肢动物与饥饿的夹击下，你的血量提前归零。\n\n演化复盘方向：前期请稳健捕食并善用繁殖与潜行伏击维持血线，在血量危机时及时借助【羊膜卵】孵化续命。"
      },
      missedFireGoal: {
        kicker: "二叠纪终局 未能完成火种延续",
        title: "孤影残存，后继无人",
        body: "你虽然咬牙熬到了第二十八回合，却未能在灾变后的焦土上同时保住食草微生态并完成一次繁殖，支系终究未能迎来新生。\n\n演化复盘方向：完成最终形态转变后，请在确保场上仍有食草物种存活的前提下，找准时机执行一次繁殖。"
      }
    },

    // 正解通关文案
    victoryCopy: {
      scene: "perm_firekeeper",
      kicker: "二叠纪通关 合弓纲火种留存",
      title: "褪去王冠的幸存者：地穴外的第一缕晨光",
      body: "你亲手舍弃了昔日称霸荒原的背帆、剑齿与重甲，以不起眼的小型犬齿兽原犬鳄龙之躯熬过了西伯利亚火山的漫长黑夜。当不可一世的巨兽们接连倒在灰烬里，你凭借【精细异型齿】、【骨质次生腭】与【触须微毛与穴居本能】守住了最后一份生机，并在焦土上顺利繁衍出新一代幼体。\n\n漫天烟尘终于散开一丝缝隙，早三叠世的晨光照进了地穴洞口。通往现代哺乳动物的漫长血脉，就此延续。",
      scienceTitle: "古生物科普 从二叠纪犬齿兽到哺乳动物",
      scienceBody: "熬过二叠纪末大灭绝的小型犬齿兽在三叠纪继续演化出更完整的次生腭、更精密的臼齿咬合与更稳定的内温调节能力，最终在晚三叠世孕育出了地球上最早的真正哺乳动物。"
    },

    // 演化日志条目（幽默防剧透，12 条）
    archiveNotes: [
      { id: "syn_m1", title: "盘古第一缕阳光", text: "在干热荒原上稳住阵脚，首次触发了生态优势带来的身体变化。" },
      { id: "syn_m2", title: "牙好胃口就好", text: "凭借接连成功的捕猎，在早中二叠世确立了捕猎优势。" },
      { id: "syn_m3", title: "荒原扛把子", text: "在盘古大陆上展现出强劲的主导地位，解锁了全部前期结构。" },
      { id: "form_inostrancevia", title: "剑齿帅不过三秒", text: "曾演化为晚二叠世剑齿霸主狼蜥兽，亲历了高代谢巨兽在猎物枯竭时的无奈。" },
      { id: "form_dimetrodon", title: "自带太阳能板", text: "曾演化为盘龙类代表异齿龙，见证了高耸背帆在酷热酸雨里无处躲藏的尴尬。" },
      { id: "form_anteosaurus", title: "头铁是真的铁", text: "曾演化为厚颅巨兽安蒂欧兽，体会到高大植物崩塌后沉重躯体的艰难处境。" },
      { id: "siberian_witness", title: "这届火山太难带", text: "亲历了两亿五千二百万年前的西伯利亚火山大爆发与二叠纪末大灭绝。" },
      { id: "used_hatch", title: "绝境破壳自救", text: "在血量告急时及时发动【羊膜卵】孵化，硬生生把支系从鬼门关拉了回来。" },
      { id: "starve_hit", title: "饿到怀疑人生", text: "在二叠纪的漫长角逐中尝到了连续断粮导致饥饿掉血的滋味。" },
      { id: "eco_collapse", title: "竭泽而渔的代价", text: "因场上全部食草动物崩溃满三回合，导致食肉支系触发连带淘汰。" },
      { id: "form_incomplete", title: "差点就差那么一点", text: "在多次结构取舍后留下了未能兼顾终末环境的组合，最终止步于二叠纪末。" },
      { id: "syn_cleared", title: "地穴里的真主角", text: "褪去昔日王冠熬过漫天灰烬，成功将合弓纲的火种延续至早三叠世。" }
    ]
  };

  if (global.I18n && typeof global.I18n.registerDict === "function") {
    global.I18n.registerDict("zh-CN", {
      "perm_syn.title": "第六关 二叠纪合弓纲线",
      "trait.neural_sail": "巨型血管背帆",
      "trait.neural_sail.short": "血管背帆",
      "trait.fine_heterodont": "精细异型齿",
      "trait.fine_heterodont.short": "精细异型齿",
      "trait.saber_giant": "巨型剑齿与巨躯",
      "trait.saber_giant.short": "剑齿巨躯",
      "trait.secondary_palate": "骨质次生腭",
      "trait.secondary_palate.short": "骨质次生腭",
      "trait.bony_boss": "重型骨盾与巨胃",
      "trait.bony_boss.short": "重型骨盾",
      "trait.burrow_whiskers": "触须微毛与穴居本能",
      "trait.burrow_whiskers.short": "微毛穴居"
    });
  }

  global.PERMIAN_SYNAPSID_PORTRAITS = PERMIAN_SYNAPSID_PORTRAITS;
  global.PERMIAN_SYNAPSID_LEVEL = PERMIAN_SYNAPSID_LEVEL;
})(window);
