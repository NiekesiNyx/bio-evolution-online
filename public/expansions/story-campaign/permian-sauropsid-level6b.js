// ============================================================================
// 《竞生岛》单机剧情扩展包 第六关（蜥形纲线）：二叠纪 剧本与美术数据
// 路径：public/expansions/story-campaign/permian-sauropsid-level6b.js
// ============================================================================

(function (global) {
  "use strict";

  function artUrl(filename) {
    return `/expansions/story-campaign/${filename}?v=1`;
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
    "二齿兽": artUrl("portrait-dicynodon.webp"),
    "原始直翅目": artUrl("portrait-protorthoptera.webp"),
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
    eraEn: "二叠纪 · 两亿九千九百万年前",
    copy: { deathReasons: {}, infAlgaeTip: "", parasiteLockOn: "" },
    title: "第六关 二叠纪蜥形纲线：阴影中的潜龙",
    chapterName: "二叠纪 蜥形纲线",
    chapterSubtitle: "阴影中的潜龙",
    maxRounds: MAX_ROUNDS,
    playerPid: 2,
    goalShort: "在强敌环伺的盘古大陆站稳脚跟，夺取生态位",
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
        name: "二叠纪古螨",
        species: "二叠纪古螨",
        emoji: "🕷️",
        role: "寄生虫",
        roleId: "parasite",
        taxonomicGroup: "节肢动物",
        hp: 4,
        talent: "二叠纪陆生寄生螨类，每三回合按规则转换终宿主",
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
        talent: "早二叠世占据陆地优势的合弓纲掠食者，压迫感极强",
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
        talent: "踏上蜥形纲之路的早期双孔类先驱，保留石炭纪获得的濒死孵化能力",
        attributes: ["喜干"],
        traits: [
          { id: "spine", name: "脊椎", desc: "结实的骨质脊柱，支撑陆地躯体活动。" },
          { id: "primitive_jaw", name: "初生颌", desc: "可张合的上下颌结构，支持主动捕食。" },
          { id: "teeth", name: "颌齿", desc: "咬合稳固的真正牙齿。" },
          { id: "saliva_tongue", name: "唾液腺与肌肉舌", desc: "润湿并推送干燥食物入喉。" },
          { id: "keratin_scales", name: "角质鳞片", desc: "锁住体表水分，适应内陆干燥空气。" },
          { id: "double_circulation", name: "双循环心脏", desc: "体肺分流，维持陆地高效供血。" },
          { id: "amniotic_egg", name: "羊膜卵", desc: "彻底摆脱产卵对水体的依赖，血量降至两点及以下时可发动一次孵化回复三点血量。" },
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
        hp: 4,
        size: "large",
        talent: "二叠纪繁盛的大型植食兽孔目，依赖高大裸子植物为食",
        attributes: ["喜干"]
      },
      {
        pid: 4,
        name: "原始直翅目",
        species: "原始直翅目",
        emoji: "🦗",
        role: "食草动物",
        roleId: "herbivore",
        taxonomicGroup: "节肢动物",
        hp: 4,
        size: "large",
        talent: "栖息于裸子植物林缘的植食昆虫",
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
        hp: 5.5,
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

    // 开场三屏序幕（不剧透特征，不吹牛，无英文无粗体）
    introSlides: [
      {
        kicker: "二叠纪 两亿九千九百万年前 蜥形纲之路",
        title: "巨人阴影下的双孔类先驱",
        body: "石炭纪的雨林散去后，合弓纲巨兽率先占据了盘古超大陆的广阔腹地。你带着石炭纪开启的【双颞颥孔】踏上这片干热荒原，成为了轻盈敏捷的早期双孔类杨氏蜥。\n\n在体型远超自己的对手环伺之下，你必须寻找属于蜥形纲的立足之道。",
        scene: "perm_pangaea",
        btnText: "继续"
      },
      {
        kicker: "本关说明 生态角逐与演化积累",
        title: "以实战积累换取身体构型的突破",
        body: "随着你在盘古大陆上稳住血线、持续捕猎并站稳生态位，蜥形纲多样的演化可塑性会不断赋予你新的身体结构，并助你登上霸主宝座。不过，请牢记一个进化的基本原则：物竞天择、适者生存——而非强者恒存。",
        scene: "perm_pangaea",
        btnText: "继续"
      },
      {
        kicker: "当前阶段目标",
        title: "在强敌环伺中站稳脚跟，夺取生态位",
        body: "你在石炭纪获得的【羊膜卵】濒死孵化能力依然可用。请先稳健捕食、守住血量，在合弓纲霸主的阴影下壮大自己的支系，伺机待变。",
        scene: "perm_pangaea",
        btnText: "踏入二叠纪荒原"
      }
    ],

    // 六项通过统治力里程碑赠送的特征定义
    giftTraits: {
      S1: {
        id: "heavy_osteoderms",
        name: "重型皮内骨甲",
        shortName: "皮内骨甲",
        kind: "strong",
        desc: "真皮层形成厚重骨板且体格显著增大，早中二叠世种间竞争受伤减少零点五点。"
      },
      B1: {
        id: "uric_acid_excretion",
        name: "半固态尿酸排泄",
        shortName: "尿酸排泄",
        kind: "base",
        desc: "以几乎不消耗多余水分的半固态尿酸排出含氮废物，显著节约体内水分。"
      },
      S2: {
        id: "aquatic_flippers",
        name: "水生桨肢与流线长吻",
        shortName: "水生桨肢",
        kind: "strong",
        desc: "四肢与尾部特化为划水桨，早中二叠世可潜入浅海与大湖避开陆地竞争伤害，并在水下稳定觅食。"
      },
      B2: {
        id: "proto_erect_gait",
        name: "轻量化颅骨与直立步态雏形",
        shortName: "轻颅直立",
        kind: "base",
        desc: "保持头骨轻盈并优化后肢踝关节受力角度，提升陆地持续奔跑与转向效率。"
      },
      S3: {
        id: "gliding_ribs",
        name: "肋骨滑翔翼膜",
        shortName: "滑翔翼膜",
        kind: "strong",
        desc: "躯干两侧伸出细长骨棒撑起皮膜，在高大林冠尚存时，遭遇种间竞争有五成概率滑翔避伤。"
      },
      B3: {
        id: "proto_air_sacs",
        name: "气囊与单向气流雏形",
        shortName: "气囊呼吸",
        kind: "base",
        desc: "肺部末端分化出辅助气囊结构，使新鲜空气得以单向流过气体交换面。"
      }
    },

    // 三次统治力达标弹窗
    milestones: {
      m1: {
        kicker: "生态优势初显 身体结构变化",
        title: "你在干热荒原上站稳了脚跟",
        body: "稳定的生存表现促使你的身体出现两项新特征：【重型皮内骨甲】与【半固态尿酸排泄】。\n\n【重型皮内骨甲】可为你分担早中二叠世种间竞争带来的部分伤害；【半固态尿酸排泄】则让你在干燥内陆中大幅减少排泄耗水。",
        scienceTitle: "古生物科普 尿酸排泄为何极度节水？",
        scienceBody: "与需要大量水分溶解尿素的合弓纲不同，蜥形纲演化出了将含氮废物转化为微溶于水的半固态尿酸结晶的代谢通路，这让现代爬行类与鸟类得以在极度干旱的环境中维系体液平衡。",
        btnText: "继续探索"
      },
      m2: {
        kicker: "捕猎优势确立 身体结构变化",
        title: "连续的猎杀拓展了你的活动边界",
        body: "接连成功的捕食为你带来了两项新特征：【水生桨肢与流线长吻】与【轻量化颅骨与直立步态雏形】。\n\n【水生桨肢与流线长吻】让你在早中二叠世可以借浅海湖泊避开陆地冲突；【轻量化颅骨与直立步态雏形】则使你在陆地上的移动更加轻快灵活。",
        scienceTitle: "古生物科普 二叠纪早期重返水域的尝试",
        scienceBody: "早二叠世的冈瓦纳内陆海与大湖中曾活跃着最早一批重返水体的爬行动物中龙类，它们细长的吻部与划水长尾展示了羊膜动物惊人的形态可塑性。",
        btnText: "继续探索"
      },
      m3: {
        kicker: "生态掌控确立 身体结构变化",
        title: "你的支系展现出多样的特化潜能",
        body: "持续的生存优势促使最后两项特征显现：【肋骨滑翔翼膜】与【气囊与单向气流雏形】。\n\n【肋骨滑翔翼膜】让你在高大林冠尚存时可借滑翔规避部分陆地冲突；【气囊与单向气流雏形】则悄悄改进了你的肺部换气方式。",
        scienceTitle: "古生物科普 地球最早的脊椎动物滑翔者",
        scienceBody: "晚二叠世的空尾蜥演化出了独立于肋骨之外的细长皮膜支撑骨，成为脊椎动物史上最早利用林冠高度差进行滑翔的爬行类先驱。",
        btnText: "继续探索"
      }
    },

    // 放弃弹窗中每个特征的平实描述（不煽情、不说反话、不诱导）
    discardOptionCopy: {
      S1: { label: "放弃【重型皮内骨甲】", sub: "退化皮下厚重骨板并缩减体格，不再保有种间竞争减伤效果。" },
      B1: { label: "放弃【半固态尿酸排泄】", sub: "不再维持复杂的尿酸结晶代谢通路，回归常规排泄方式。" },
      S2: { label: "放弃【水生桨肢与流线长吻】", sub: "退化划水桨肢与水栖习性，不再借水体规避陆地冲突。" },
      B2: { label: "放弃【轻量化颅骨与直立步态雏形】", sub: "不再继续轻量化骨骼与调整后肢踝关节，维持传统爬行步态。" },
      S3: { label: "放弃【肋骨滑翔翼膜】", sub: "收起体侧延长的骨棒与皮膜，不再保有林冠滑翔避伤能力。" },
      B3: { label: "放弃【气囊与单向气流雏形】", sub: "不再继续发育辅助气囊结构，维持常规的双向潮汐肺呼吸。" }
    },

    // 三次强制断舍离弹窗主文案
    discardModals: {
      d1: {
        kicker: "第一次演化权衡 构型彼此牵制",
        title: "多项身体构型难以兼得，你必须放弃一项特征",
        body: "重甲、桨肢、翼膜与骨骼轻量化在发育上彼此拉扯，已经超出你的承受极限。为了在竞争激烈的荒原上继续前进，请选择一项特征予以放弃："
      },
      d2: {
        kicker: "第二次演化权衡 生态位收束",
        title: "环境持续干热，你需要再次精简身体构型",
        body: "中二叠世的气候起伏正在筛选盘古大陆上的每一个物种，新的兽孔目强敌已经登场。请再选择一项特征予以放弃，确立你的演化重心："
      },
      d3: {
        kicker: "第三次演化权衡 终末洗牌前夜",
        title: "林冠枯萎，空气日渐稀薄，做出最后一次取舍",
        body: "远方天空被火山烟尘染暗，高大乔木成片焦枯，浅海也泛起异常浑浊的暗色。在最终剧变倾泻之前，你必须完成最后一次结构取舍，只留下三项特征："
      }
    },

    // 变身真实物种的过渡弹窗（不剧透对错，不写提示，只写形态演变与科普）
    formTransitions: {
      scutosaurus: {
        kicker: "支系形态定型 重甲副爬行类",
        title: "你演化为盾甲龙",
        body: "你的皮肤之下布满了密实的骨质瘤甲，四肢粗壮如柱，化身为晚二叠世最厚重的陆地装甲巨兽盾甲龙。",
        scienceTitle: "古生物科普 盾甲龙的皮内骨甲",
        scienceBody: "盾甲龙属于二叠纪晚期的锯齿龙类，全身覆盖大量皮内成骨形成的铠甲，能有效抵御当时丽齿兽等顶级掠食者的撕咬。",
        btnText: "继续前行"
      },
      mesosaurus: {
        kicker: "支系形态定型 水生爬行类",
        title: "你演化为中龙",
        body: "你的吻部愈发细长，四肢与长尾彻底适应了水中推进。你滑入内陆浅海，以中龙的姿态在广阔水域中自由穿梭。",
        scienceTitle: "古生物科普 见证大陆漂移的中龙",
        scienceBody: "中龙化石同时出现在大西洋两岸的南美洲与非洲南部二叠纪地层中，它们无法横渡远洋的特性后来成为了大陆漂移学说的关键古生物证据之一。",
        btnText: "继续前行"
      },
      coelurosauravus: {
        kicker: "支系形态定型 林冠滑翔者",
        title: "你演化为空尾蜥",
        body: "你体侧延长的骨棒撑起了宽阔轻盈的滑翔翼膜，得以在数十米高的沃尔茨杉与舌羊齿林冠间优雅滑行，成为二叠纪天空的先行者空尾蜥。",
        scienceTitle: "古生物科普 依赖林冠的滑翔生态",
        scienceBody: "空尾蜥无法像鸟类那样主动拍打翅膀起飞，必须依赖高大乔木树干攀爬后借重力滑翔，因此高度依赖连片的高大森林生境。",
        btnText: "继续前行"
      },
      archosaurus: {
        kicker: "支系形态定型 早期主龙形类",
        title: "你演化为古鳄",
        body: "你主动舍弃了厚重骨甲、水生桨肢与林冠翼膜，化身为轻盈敏捷的早期主龙形类古鳄。你凭借【半固态尿酸排泄】、【轻量化颅骨与直立步态雏形】与【气囊与单向气流雏形】踏入荒芜焦土。\n\n你的新目标已经明晰：熬过这场史无前例的地质灾变，保护好场上最后一份食草微生态不断链，并在灾变期完成一次繁殖，把支系的火种带向下一个纪元。",
        scienceTitle: "古生物科普 主龙形类与低氧时代",
        scienceBody: "二叠纪末至早三叠世大气含氧量一度跌至约百分之十五，相当于今日高原缺氧环境。早期主龙形类凭借节水的尿酸排泄与更高效的单向呼吸潜能，在低氧酷热的早三叠世荒原中脱颖而出，最终孕育出恐龙与鸟类。",
        btnText: "守住最后火种"
      }
    },

    // 重大地质事件弹窗
    siberianTrapsModal: {
      scene: "perm_siberian_traps",
      kicker: "重大地质事件 两亿五千二百万年前",
      title: "西伯利亚火山大爆发与二叠纪末大灭绝",
      body: "西伯利亚熔岩洪流吞没了北方大地，森林在野火与酸雨中化作漫长煤炭空白期的焦土，海洋沦为泛着硫化氢的无氧死海，大气含氧量暴跌至稀薄极限。\n\n昔日繁盛的生态位接连崩塌。从此刻起，活过这场浩劫并留住种群火种，便是唯一的出路。",
      scienceTitle: "古生物科普 海洋缺氧与森林空白期",
      scienceBody: "二叠纪末大灭绝不仅让超过九成的海洋物种在缺氧与硫化氢毒化中消失，还令全球高大木本森林几乎中断数百万年，地层中出现了著名的早三叠世煤炭空白期。",
      btnText: "直面末日焦土"
    },

    // 共用大灭绝结局（所有错误爬虫实战战死共用，仅死亡时给大方向提示，不剧透答案）
    sharedExtinction: {
      kicker: "二叠纪末大灭绝 巨兽与奇观的共同墓碑",
      title: "烈焰灰烬中的终章",
      bodyPrefix: "西伯利亚的火山灰掩埋了盘古荒原，林冠燃尽、海洋毒化、空气稀薄如高原。在漫长而残酷的末日损耗中，你的血量彻底耗尽，支系在这场大洗牌中宣告崩溃。",
      epitaphs: {
        scutosaurus: "你演化成的盾甲龙曾身披令强敌忌惮的重甲，但在湿地干涸与极端酷热降临后，厚重难散热的身躯终究倒在了滚烫荒原上。",
        mesosaurus: "你演化成的中龙曾借广阔水域避开陆地纷争，却在二叠纪末最惨烈的海洋缺氧与硫化氢毒化中再也无法重返陆地。",
        coelurosauravus: "你演化成的空尾蜥曾是二叠纪林冠间的优雅滑翔者，可当野火与酸雨抹平了高大森林，失去树冠依托的翼膜在焦土上化作了沉重累赘。",
        incomplete_diapsid: "在低氧、极旱与酷热的联合筛选下，你所保留的身体构型存在致命短板，最终没能撑过这场末日浩劫。",
        youngina: "你的支系未能完成应对终末剧变的身体调整，最终倒在了二叠纪末的漫天灰烬之中。"
      },
      directionHint: "演化复盘方向：大灭绝会瞬间摧毁高度依赖特定繁荣生境的特化路线。不妨回溯至先前的演化权衡节点，重新分辨哪些结构绑定于森林、水体或重装体型，哪些结构才能带你熬过极旱与低氧焦土。",
      scienceTitle: "古生物科普 为什么泛化者能跨过灭绝门槛？",
      scienceBody: "当森林、浅海与湿地等单一微生境在地质剧变中同步瓦解时，高度特化的奇观物种往往随生境一同退场；只有摆脱单一生境束缚、在水分与氧气利用上极具韧性的类群才能迎来新纪元。"
    },

    deathReasons: {
      ecologicalCollapse: {
        kicker: "食物链断裂 连带淘汰",
        title: "荒原上再无猎物",
        body: "场上全部食草动物连续三回合归零，失去食物来源的食肉动物无法独自在焦土上存活。\n\n演化复盘方向：在生态急剧恶化的终局阶段，请务必留意残存小型食草物种的血线，切忌涸泽而渔。"
      },
      earlyCombatDeath: {
        kicker: "演化支系中断 荒原折戟",
        title: "你倒在了二叠纪的角逐之中",
        body: "在强敌、寄生节肢动物与饥饿的夹击下，你的血量提前归零。\n\n演化复盘方向：前期请稳健捕食并善用繁殖与潜行伏击维持血线，在血量危机时及时借助【羊膜卵】孵化续命。"
      },
      missedFireGoal: {
        kicker: "二叠纪终局 未能完成火种延续",
        title: "孤影残存，后继无人",
        body: "你虽然咬牙熬到了第二十八回合，却未能在灾变后的焦土上同时保住食草微生态并完成一次繁殖，支系终究未能迎来新生。\n\n演化复盘方向：完成最终形态转变后，请在确保场上仍有食草物种存活的前提下，找准时机执行一次繁殖。"
      }
    },

    victoryCopy: {
      scene: "perm_firekeeper",
      kicker: "二叠纪通关 蜥形纲火种留存",
      title: "焦土上的主龙黎明：通往恐龙时代的通行证",
      body: "你主动卸下了重甲、桨肢与滑翔翼膜，以轻盈克制的早期主龙形类古鳄之躯独自走过西伯利亚火山的漫长黑夜。当高耗能的兽孔目巨兽在稀薄空气里接连倒下，当森林与浅海吞没了所有特化奇观，你凭【半固态尿酸排泄】、【轻量化颅骨与直立步态雏形】与【气囊与单向气流雏形】守住了最后一份生机，并在焦土上顺利繁衍出新一代幼体。\n\n漫天烟尘终于散开一丝缝隙，早三叠世的荒原向你敞开。通往恐龙与飞鸟的壮阔纪元，正由你亲手推开。",
      scienceTitle: "古生物科普 早三叠世的主龙类大辐射",
      scienceBody: "熬过二叠纪末大灭绝后，早期主龙形类迅速填补了兽孔目留下的陆地生态真空，在三叠纪演化出直立步态、槽生齿与更完善的气囊呼吸系统，最终在中三叠世孕育出最早的恐龙。"
    },

    // 演化日志条目（幽默防剧透，12 条）
    archiveNotes: [
      { id: "sau_m1", title: "在巨人脚边干饭", text: "在合弓纲霸主的阴影下稳住血线，首次迎来身体结构的变化。" },
      { id: "sau_m2", title: "不按套路出牌", text: "持续捕猎拓展了活动边界，解锁了蜥形纲独具一格的演化分支。" },
      { id: "sau_m3", title: "全能选手的烦恼", text: "展现出惊人的生态可塑性，一度集齐了多种截然不同的特化构型。" },
      { id: "form_scutosaurus", title: "行走的滚烫铁锅", text: "曾演化为重甲爬虫盾甲龙，亲历了厚重铠甲在滚烫干旱荒原上难以散热的窘境。" },
      { id: "form_mesosaurus", title: "下水一时爽", text: "曾演化为水生爬虫中龙，见证了二叠纪末无氧毒海带来的残酷洗礼。" },
      { id: "form_coelurosauravus", title: "风太大我飞不动", text: "曾演化为地球最早的滑翔爬虫空尾蜥，亲历了森林燃尽后失去起跳林冠的时刻。" },
      { id: "siberian_witness", title: "这届火山太难带", text: "亲历了两亿五千二百万年前的西伯利亚火山大爆发与二叠纪末大灭绝。" },
      { id: "used_hatch", title: "绝境破壳自救", text: "在血量告急时及时发动【羊膜卵】孵化，硬生生把支系从鬼门关拉了回来。" },
      { id: "starve_hit", title: "饿到怀疑人生", text: "在二叠纪的漫长角逐中尝到了连续断粮导致饥饿掉血的滋味。" },
      { id: "eco_collapse", title: "竭泽而渔的代价", text: "因场上全部食草动物崩溃满三回合，导致食肉支系触发连带淘汰。" },
      { id: "form_incomplete", title: "差点就差那么一点", text: "在多次结构取舍后留下了未能兼顾终末环境的组合，最终止步于二叠纪末。" },
      { id: "sau_cleared", title: "焦土上的新剧本", text: "卸下昔日外挂熬过低氧焦土，成功将蜥形纲的火种带向三叠纪黎明。" }
    ]
  };

  if (global.I18n && typeof global.I18n.registerDict === "function") {
    global.I18n.registerDict("zh-CN", {
      "perm_sau.title": "第六关 二叠纪蜥形纲线",
      "trait.heavy_osteoderms": "重型皮内骨甲",
      "trait.heavy_osteoderms.short": "皮内骨甲",
      "trait.uric_acid_excretion": "半固态尿酸排泄",
      "trait.uric_acid_excretion.short": "尿酸排泄",
      "trait.aquatic_flippers": "水生桨肢与流线长吻",
      "trait.aquatic_flippers.short": "水生桨肢",
      "trait.proto_erect_gait": "轻量化颅骨与直立步态雏形",
      "trait.proto_erect_gait.short": "轻颅直立",
      "trait.gliding_ribs": "肋骨滑翔翼膜",
      "trait.gliding_ribs.short": "滑翔翼膜",
      "trait.proto_air_sacs": "气囊与单向气流雏形",
      "trait.proto_air_sacs.short": "气囊呼吸"
    });
  }

  global.PERMIAN_SAUROPSID_PORTRAITS = PERMIAN_SAUROPSID_PORTRAITS;
  global.PERMIAN_SAUROPSID_LEVEL = PERMIAN_SAUROPSID_LEVEL;
})(window);
