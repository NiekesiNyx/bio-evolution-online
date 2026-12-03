// ============================================================================
// 《竞生岛》单机剧情扩展包 第四关：泥盆纪大逃杀 剧本与美术数据（2.0 演化博弈版）
// 路径：public/expansions/story-campaign/devonian-level4.js
// ============================================================================

(function (global) {
  "use strict";

  function artUrl(filename) {
    return `/expansions/story-campaign/${filename}?v=2`;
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

  const MAX_ROUNDS = 28;

  const DEVONIAN_LEVEL_4 = {
    id: "devonian_4",
    era: "泥盆纪",
    eraEn: "DEVONIAN 382–359 Ma",
    title: "第四关 泥盆纪大逃杀",
    chapterName: "泥盆纪大逃杀",
    chapterSubtitle: "鱼类时代的十字路口",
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
        role: "寄生虫", roleId: "parasite", taxonomicGroup: "扁形动物", hp: 4, maxHp: 6,
        talent: "泥盆纪海洋寄生扁虫；初始锁定寄生棱菊石，每回合吸取宿主 0.5 血",
        attributes: ["喜湿", "r策略"], finalHostId: 3
      },
      {
        pid: 1, name: "邓氏鱼", species: "邓氏鱼", emoji: "🦈",
        role: "食肉动物", roleId: "carnivore", taxonomicGroup: "盾皮鱼纲", hp: 6, maxHp: 6,
        talent: "游弋在暗流深处的大型盾皮鱼，似乎并不急于展露全部实力",
        revealedTalent: "泥盆纪海洋顶级霸主；可直接对你发动捕食与潜行伏击，若你主动对其发动种间竞争将直接转为不可防御的捕食",
        attributes: ["耐热", "K策略"]
      },
      {
        pid: 2, name: "真掌鳍鱼", species: "真掌鳍鱼", emoji: "🐟",
        role: "食肉动物", roleId: "carnivore", taxonomicGroup: "早期肉鳍鱼", hp: 4, maxHp: 6, isSelf: true,
        talent: "晚泥盆世肉鳍鱼；继承志留纪硬骨鱼蓝图，K策略食肉每 4 回合可繁殖一次",
        attributes: ["耐热", "K策略"],
        traits: [
          { id: "primitive_spine", name: "原始脊椎", desc: "支撑身体的柔韧脊梁，让你游动更有力。" },
          { id: "lateral_line", name: "侧线", desc: "身体两侧的水流感应线，能提前察觉水流震动和猎物动向。" },
          { id: "secondary_jaw", name: "次生颌", desc: "由前颌骨、上颌骨与齿骨包覆加固的次生颌，咬合稳固而有力。" },
          { id: "teeth", name: "颌齿", desc: "长在嘴里的真正牙齿，咬穿硬壳猎物更轻松。" },
          { id: "myelin", name: "髓鞘", desc: "包在神经外面的绝缘套，让信号传得飞快，反应速度大增。" },
          { id: "paired_nostrils", name: "成对鼻孔", desc: "左右一对鼻孔，像立体声一样帮你精准闻出猎物在哪边。" },
          { id: "neck_joint", name: "颈关节雏形", desc: "头和身体之间多了一道活动缝隙，转头咬猎物更灵活。" },
          { id: "paired_fins", name: "灵活偶鳍", desc: "像船桨一样灵活的胸鳍和腹鳍，急停、转向和冲刺都更顺手。" },
          { id: "semicircular", name: "三对半规管", desc: "耳朵里的立体平衡器，让你在水里翻滚转向也不头晕。" },
          { id: "swim_bladder", name: "鱼鳔", desc: "肚子里能充气放气的气囊，让你不费力就能安静悬浮在水中。" }
        ]
      },
      {
        pid: 3, name: "棱菊石", species: "棱菊石", emoji: "🐚",
        role: "食草动物", roleId: "herbivore", taxonomicGroup: "软体动物", hp: 4, maxHp: 6,
        talent: "泥盆纪繁盛的盘卷头足类，在浅海礁盘间游弋觅食",
        attributes: ["耐热", "r策略"]
      },
      {
        pid: 4, name: "沟鳞鱼", species: "沟鳞鱼", emoji: "🐟",
        role: "食草动物", roleId: "herbivore", taxonomicGroup: "盾皮鱼纲", hp: 4, maxHp: 6,
        talent: "身披扁平箱形骨甲的底栖小型盾皮鱼，常在海底泥沙中滤食藻类",
        attributes: ["适应低氧", "r策略"]
      },
      {
        pid: 5, name: "镜眼三叶虫", species: "镜眼三叶虫", emoji: "🪲",
        role: "食草动物", roleId: "herbivore", taxonomicGroup: "节肢动物", hp: 4, maxHp: 6,
        talent: "拥有发达复眼的泥盆纪底栖三叶虫，遇到危险时会迅速蜷曲成球",
        attributes: ["耐寒", "r策略"]
      },
      {
        pid: 6, name: "海洋浮游微藻", species: "海洋浮游微藻", emoji: "🫧",
        role: "植物", roleId: "plant", taxonomicGroup: "海洋微藻", hp: 999, maxHp: 999, isInfiniteHp: true,
        talent: "泥盆纪海洋初级生产者，血量无穷大",
        attributes: ["喜湿", "r策略"]
      },
      {
        pid: 7, name: "海洋绿藻", species: "海洋绿藻", emoji: "🌿",
        role: "植物", roleId: "plant", taxonomicGroup: "真核藻类", hp: 999, maxHp: 999, isInfiniteHp: true,
        talent: "浅海广布大型绿藻，血量无穷大",
        attributes: ["喜湿", "r策略"]
      },
      {
        pid: 8, name: "早期海岸蕨类", species: "早期海岸蕨类", emoji: "🌱",
        role: "植物", roleId: "plant", taxonomicGroup: "维管植物", hp: 100, maxHp: 100, isInfiniteHp: false,
        talent: "扎根在潮湿海岸边的早期陆生蕨类先锋，血量固定为 100",
        attributes: ["喜湿", "r策略"]
      }
    ],

    // 分支与阶段替换物种数据
    stageRosters: {
      shallowsCarnivore: {
        name: "裂口鲨", species: "裂口鲨", emoji: "🦈",
        role: "食肉动物", roleId: "carnivore", taxonomicGroup: "早期软骨鱼", hp: 5, maxHp: 6,
        talent: "泥盆纪近海原始鲨类；身手敏捷，在浅滩珊瑚礁间高频巡猎",
        attributes: ["耐热", "K策略"]
      },
      estuaryStage2: {
        0: {
          name: "淡水寄生甲壳类", species: "淡水寄生甲壳类", emoji: "🪱",
          role: "寄生虫", roleId: "parasite", taxonomicGroup: "节肢动物", hp: 4, maxHp: 6,
          talent: "河口与淡水常见体表寄生者；每回合吸取终宿主 0.5 血，可用自我清洁防备",
          attributes: ["喜湿", "r策略"], finalHostId: 3
        },
        1: {
          name: "河口棘鱼", species: "河口棘鱼", emoji: "🐟",
          role: "食肉动物", roleId: "carnivore", taxonomicGroup: "棘鱼纲", hp: 4, maxHp: 6,
          talent: "栖息在咸淡水交界的中型掠食者，与你处于同级生态位",
          attributes: ["喜湿", "K策略"]
        },
        3: {
          name: "古无齿蚌", species: "古无齿蚌", emoji: "🦪",
          role: "食草动物", roleId: "herbivore", taxonomicGroup: "软体动物", hp: 4, maxHp: 6,
          talent: "泥盆纪最早的大型淡水双壳贝类，半埋于河口淤泥中滤食",
          attributes: ["喜湿", "r策略"]
        },
        4: {
          name: "沟鳞鱼", species: "沟鳞鱼", emoji: "🐟",
          role: "食草动物", roleId: "herbivore", taxonomicGroup: "盾皮鱼纲", hp: 4, maxHp: 6,
          talent: "广盐性底栖小型盾皮鱼，能够忍受浑浊的河口水体",
          attributes: ["适应低氧", "r策略"]
        },
        5: {
          name: "淡水叶肢介", species: "淡水叶肢介", emoji: "🦐",
          role: "食草动物", roleId: "herbivore", taxonomicGroup: "节肢动物", hp: 4, maxHp: 6,
          talent: "淡水浅水区常见的小型甲壳动物，繁殖迅速",
          attributes: ["喜湿", "r策略"]
        },
        6: {
          name: "淡水丝状绿藻", species: "淡水丝状绿藻", emoji: "🌿",
          role: "植物", roleId: "plant", taxonomicGroup: "真核藻类", hp: 999, maxHp: 999, isInfiniteHp: true,
          talent: "河口浅水区常见的丝状绿藻，血量无穷大",
          attributes: ["喜湿", "r策略"]
        },
        7: {
          name: "工蕨", species: "工蕨", emoji: "🌾",
          role: "植物", roleId: "plant", taxonomicGroup: "早期维管植物", hp: 100, maxHp: 100, isInfiniteHp: false,
          talent: "成片丛生于淡水河岸泥滩上的无叶维管植物，血量固定为 100",
          attributes: ["喜湿", "r策略"]
        },
        8: {
          name: "古羊齿", species: "古羊齿", emoji: "🌲",
          role: "植物", roleId: "plant", taxonomicGroup: "前裸子植物", hp: 100, maxHp: 100, isInfiniteHp: false,
          talent: "地球上最早的高大木本森林树种，深根扎入河岸岩石，血量固定为 100",
          attributes: ["喜湿", "K策略"]
        }
      },
      estuaryStage4: {
        1: {
          name: "海纳鱼", species: "海纳鱼", emoji: "🐊",
          role: "食肉动物", roleId: "carnivore", taxonomicGroup: "大型肉鳍鱼", hp: 6, maxHp: 6,
          talent: "泥盆纪浅水河道里的巨型肉鳍鱼霸主；它眼高于顶，懒得和你纠缠，却会大口吞噬本就虚弱的食草动物",
          attributes: ["适应低氧", "K策略"]
        },
        3: {
          name: "古无齿蚌", species: "古无齿蚌", emoji: "🦪",
          role: "食草动物", roleId: "herbivore", taxonomicGroup: "软体动物", hp: 1.5, maxHp: 6,
          talent: "同样刚迁入这片水域避难的新来者，元气大伤，开场便是残血",
          attributes: ["喜湿", "r策略"]
        },
        4: {
          name: "沟鳞鱼", species: "沟鳞鱼", emoji: "🐟",
          role: "食草动物", roleId: "herbivore", taxonomicGroup: "盾皮鱼纲", hp: 1, maxHp: 6,
          talent: "刚刚从外部海域逃难而来的新成员，体力濒临耗尽",
          attributes: ["适应低氧", "r策略"]
        },
        5: {
          name: "淡水叶肢介", species: "淡水叶肢介", emoji: "🦐",
          role: "食草动物", roleId: "herbivore", taxonomicGroup: "节肢动物", hp: 1.5, maxHp: 6,
          talent: "新近涌入浅水区的残血种群，在减产的藻类间艰难维生",
          attributes: ["喜湿", "r策略"]
        }
      },
      shoreArthropods: {
        3: {
          name: "肺马陆", species: "肺马陆", emoji: "🐛",
          role: "食草动物", roleId: "herbivore", taxonomicGroup: "节肢动物", hp: 4, maxHp: 6,
          talent: "比你更早踏上陆地的节肢动物先锋，如今在湿润泥岸上直面你的狩猎",
          attributes: ["喜湿", "r策略"]
        },
        4: {
          name: "泥盆纪原始蝎子", species: "泥盆纪原始蝎子", emoji: "🦂",
          role: "食草动物", roleId: "herbivore", taxonomicGroup: "节肢动物", hp: 4, maxHp: 6,
          talent: "早在泥盆纪便已登岸的陆生节肢动物，行动迟缓而毫无防备",
          attributes: ["喜湿", "r策略"]
        }
      }
    },

    // 开场两屏序幕（每页 2 段，不剧透后续地质事件与正史路线）
    introSlides: [
      {
        kicker: "泥盆纪 3.82 亿年前 鱼类时代的十字路口",
        title: "带着硬骨鱼蓝图，你驶入了喧嚣的鱼类时代",
        body: "跑赢志留纪的红皇后军备竞赛后，你带着轻盈精密的硬骨鱼构型步入了泥盆纪。这是地球海洋中脊椎动物的首个黄金盛世，各类鱼群空前繁盛，食物网也比以往庞大得多。\n如今的你是真掌鳍鱼，一支生机勃勃的早期肉鳍鱼。此前积累的十项祖传特征已固化进你的身体蓝图，你正准备在这片广阔海域大展拳脚。",
        scene: "dev_ocean",
        btnText: "环顾泥盆纪海域"
      },
      {
        kicker: "泥盆纪生存法则 动态阶段抉择",
        title: "前路没有说明书，只有接踵而至的十字路口",
        body: "泥盆纪的生态风浪远超以往。随着局势演进，你会在生存困境与环境剧变中迎来多次抉择，每一次选择都会对你产生决定性的影响，使你走上不同的生存道路。\n你仍然是K策略者，每 4 回合才能繁殖一次。现在，先稳健发育、积极捕食，在这片热闹而翻腾的海域里立足吧。",
        scene: "dev_ocean",
        btnText: "潜入泥盆纪海域"
      }
    ],

    // 4 次核心三选一抉择（彩蛋位置 B/C/A/B 打乱；排除彩蛋后正史 C/B/B/C 多数靠下；中性双面权衡、零精确数值）
    choices: {
      migration: {
        id: "dev_c1",
        kicker: "第 1 次抉择 生境迁徙",
        title: "开阔海域已难容身，你决定率族群迁往何方？",
        body: "那头重甲盾皮鱼的阴影如影随形，躲得过初一也躲不过十五。继续留在原地与它硬耗，迟早会被拖垮。\n趁它暂时转向的空隙，你必须立刻决定整支种群的迁徙方向：",
        options: [
          {
            key: "A",
            id: "migration_shallows",
            choiceKey: "shallows",
            role: "wrong",
            label: "近海珊瑚浅滩",
            bio: "阳光充足、盐度与原生海域一致的近岸珊瑚礁浅滩，大型盾皮鱼较少在此常驻。",
            gain: "无需承受盐度骤变，礁盘猎物与掩体相对充足",
            cost: "仍与外海连通，易受大洋掠食者游弋与潮汐波动影响"
          },
          {
            key: "B",
            id: "migration_vent",
            choiceKey: "vent",
            role: "egg",
            label: "海底火山热泉",
            bio: "顺着海底裂谷潜向炽热的热液喷口，借滚烫硫化物羽流劝退身后追兵。",
            gain: "寻常海洋霸主难以靠近，热液周边化学能丰富",
            cost: "水温与硫化物浓度远超脊椎鱼类生理耐受范围",
            deathTitle: "古生代原味水煮鱼",
            deathBody: "你的逆向思维令人拍案叫绝——巨型盾皮鱼确实被滚烫的热液水流劝退了，顺便在远处闻到了一股鲜美的鱼汤味。\n蛋白质瞬间变性的你，光荣地成为了泥盆纪第一锅无调料水煮鱼。",
            scienceTitle: "深海热泉假说",
            scienceBody: "深海热泉确实是地球生命史上最神秘的圣地之一。现代主流的深海碱性热液喷口假说认为，约 40 亿年前，海底碱性热泉提供了天然的质子浓度梯度、持续化学能与铁硫矿物催化微孔，可能孕育了地球最早的原始生命。但那里的原住民是嗜热古菌和化能合成管虫，绝不是常温脊椎鱼类。"
          },
          {
            key: "C",
            id: "migration_estuary",
            choiceKey: "estuary",
            role: "correct",
            label: "淡水入海河口",
            bio: "水体浑浊、地形浅窄的入海河口，高大的海生巨兽难以溯游而入。",
            gain: "浅窄浑浊河道能有效阻隔外海巨兽，竞争格局较缓和",
            cost: "盐度下降会打破体液渗透压平衡，河道空间也较局促"
          }
        ]
      },

      osmoregulation: {
        id: "dev_c2",
        kicker: "第 2 次抉择 水体与渗透压适应",
        title: "体液失衡警报拉响，你优先推进哪套调节方案？",
        body: "刚在新水域喘过一口气，水体盐度差异带来的生理负担就找上了门：水分顺着鳃丝不断渗入体内，游动时身躯发沉，体液电解质也在悄悄流失。\n面对近在眼前的内环境危机，你决定把演化资源投向哪套渗透压调节方案？",
        options: [
          {
            key: "A",
            id: "osmoreg_circulation",
            choiceKey: "circulation",
            role: "wrong",
            label: "血液保尿素与直肠腺排盐",
            bio: "在血液中主动保留高浓度尿素与氧化三甲胺来稳定体液渗透压，并特化直肠腺辅助调节盐分。",
            gain: "渗透架构紧凑省水，正面种间竞争时的耐耗能力有所提升",
            cost: "体液浓度偏高，在低盐淡水中反而容易加剧水分内渗与代谢负担"
          },
          {
            key: "B",
            id: "osmoreg_kidney",
            choiceKey: "kidney",
            role: "correct",
            label: "强化肾小球滤过与鳃部离子泵",
            bio: "扩增肾小球数量与滤过速率、持续排出大量稀尿以排水保盐，同时反转鳃部氯细胞离子泵主动吸盐。",
            gain: "化解低渗水肿危机，体液水盐平衡恢复稳固",
            cost: "肾小球与离子泵持续耗能，连续断粮时体力流失更快"
          },
          {
            key: "C",
            id: "osmoreg_salt_mud",
            choiceKey: "egg_salt_mud",
            role: "egg",
            label: "狂吞河底咸泥与贝壳碎渣补盐",
            bio: "既然水里盐分太低，干脆张大嘴把河床淤泥与矿石碎渣一股脑吞进肚子里就地补充电解质。",
            gain: "省去改造脏器的麻烦，企图直接靠底泥矿物拉高盐度",
            cost: "泥沙极易堵塞消化道，且无法阻止水分经鳃丝倒灌",
            deathTitle: "泥盆纪食土养生家",
            deathBody: "你深信“缺啥补啥”的朴素真理，一口气吞了半肚子河床淤泥与碎石，试图把体内盐度强行拉回海水水平。\n可惜泥沙里盐分没榨出几毫克，沉重的石子倒先把你的肠胃坠成了铅锤——你在低渗水肿与肠梗阻的双重夹击下，安详地沉入河底化作了化石。",
            scienceTitle: "鱼类如何维持渗透压平衡？",
            scienceBody: "淡水硬骨鱼体液浓度远高于周围淡水，水分会通过鳃与体表不断渗入体内，单靠吞食泥沙根本无法逆转渗透压差。真正可行的方案是演化出发达的肾小球排出大量稀尿，同时靠鳃上的氯细胞主动逆浓度梯度吸收钠氯离子。"
          }
        ]
      },

      oxygen: {
        id: "dev_c3",
        kicker: "第 3 次抉择 呼吸与氧气利用革新",
        title: "溶解氧跌向谷底，你如何应对缺氧黑潮？",
        body: "腐烂的藻华与枯枝落叶正一点点抽干水中的溶解氧，每一次鳃呼吸都像在吞咽发苦的浓烟。\n留给鳃腔适应的时间已经不多，你决定押注哪一条呼吸路线？",
        options: [
          {
            key: "A",
            id: "o2_hold_breath",
            choiceKey: "egg_hold_breath",
            role: "egg",
            label: "紧闭鳃盖，靠肌肉无氧酵解硬憋过黑潮",
            bio: "既然水里已无多少氧气，干脆彻底停止鳃呼吸，指望靠无氧代谢一口气憋到水质回暖。",
            gain: "隔绝发黑发臭的缺氧水进入鳃腔，表面上省去泵水耗能",
            cost: "乳酸会在短时间内急剧堆积，大型鱼类难以长久支撑",
            deathTitle: "泥盆纪憋气冠军",
            deathBody: "你深吸最后一口浑水、紧闭鳃盖，立志靠无氧酵解硬熬过这场缺氧危机——前三十秒你确实觉得自己像块沉稳的石头。\n遗憾的是，大型肉鳍鱼可不是会酿酒的北欧鲫鱼。堆积的乳酸迅速把血液酸成了柠檬汁，你连水面都没来得及冒头，便以“泥盆纪闭气纪录保持者”的身份沉入了黑页岩。",
            scienceTitle: "鱼类能靠无氧呼吸熬过长期缺氧吗？",
            scienceBody: "现代少数鱼类（如金鱼与北欧鲫鱼）确实演化出了把乳酸转化为乙醇排出体外的无氧代谢途径，能在结冰池塘里熬过数月；但泥盆纪早期肉鳍鱼不具备这套乙醇脱氢酶体系，长时间屏气只会导致致命的乳酸中毒与脑缺氧。"
          },
          {
            key: "B",
            id: "o2_lung",
            choiceKey: "lung",
            role: "correct",
            label: "特化前肠气囊为原始肺与内鼻孔",
            bio: "将体内的鱼鳔气囊高度血管化，配合内鼻孔把头探出水面，直接吞咽大气中的氧气。",
            gain: "不再受水体缺氧束缚，能在黑水中稳住呼吸节奏",
            cost: "鱼鳔改作呼吸囊后失去水下静默潜行伏击能力"
          },
          {
            key: "C",
            id: "o2_hemoglobin",
            choiceKey: "hemoglobin",
            role: "wrong",
            label: "血红蛋白高亲和力变异与鳃丝密血管网",
            bio: "提高血红蛋白对氧分子的结合亲和力，同时扩增鳃丝折叠面积与微血管密度，从稀薄水体中尽力榨取残存氧气。",
            gain: "保留鱼鳔潜行伏击能力，强化鳃部换气使低血量捕食续航更稳",
            cost: "血液在肌肉组织端卸氧效率偏低，持续缺氧时易受损耗"
          }
        ]
      },

      foodSource: {
        id: "dev_c4",
        kicker: "第 4 次抉择 寻找新的食物出路",
        title: "水下猎物所剩无几，你把赌注押在哪条出路上？",
        body: "海纳鱼几乎清扫光了水里本就残血的食草动物，藻类也在寒风与浑水中减产。更令人不安的是，岸线正隐隐向水心退缩。\n为了避免在食物链断裂中坐以待毙，你必须立刻决定种群的新出路：",
        options: [
          {
            key: "A",
            id: "food_tail_speed",
            choiceKey: "tail_speed",
            role: "wrong",
            label: "强化尾鳍推进与流线型躯干",
            bio: "加厚尾柄肌肉、收窄躯干线条，把浅水冲刺速度推上新台阶，抢在海纳鱼前奔袭拦截残存猎物。",
            gain: "浅水突袭迅捷，捕食回复效率提升且缠斗更灵活",
            cost: "偶鳍缺乏承重骨骼支撑，难以在浅泥水际线稳住身形"
          },
          {
            key: "B",
            id: "food_estivation",
            choiceKey: "estivation",
            role: "egg",
            label: "降低代谢并钻泥结茧休眠",
            bio: "既然水下食物日渐枯竭，不如大幅压低耗能、钻入河底湿泥分泌黏液裹身沉睡，熬到好年景再醒。",
            gain: "极大压缩日常能量消耗，能借泥茧扛过短期干涸",
            cost: "彻底停止觅食与扩张，与水际之外的新世界擦肩而过",
            deathTitle: "睡美鱼",
            deathBody: "水位彻底退去的那一天，你的黏液泥茧居然奇迹般地扛住了干旱！\n你安稳地睡过了泥盆纪末的动荡，甚至一路睡成了四亿年后的活化石——只是因为睡得太香，你彻底错过了离开水域的演化窗口。",
            scienceTitle: "肺鱼的夏眠之道",
            scienceBody: "肺鱼与四足形肉鳍鱼在泥盆纪是近亲。面对干旱退水，非洲肺鱼演化出了钻泥分泌黏液结茧夏眠的绝技，成为跨越数亿年的活化石；但真正拓展到陆地生态位的，是另一支主动改造偶鳍结构的肉鳍鱼。"
          },
          {
            key: "C",
            id: "food_limbs",
            choiceKey: "limbs",
            role: "correct",
            label: "强化偶鳍内骨骼与肩带骨盆",
            bio: "加粗胸鳍与腹鳍内部的骨骼支柱并加固肩带、骨盆连接，让你能在浑浊浅滩与枯木淤泥间撑稳身躯、贴近水际线觅食。",
            gain: "浅水淤泥与水际线支撑力更稳，便于向浅水边缘拓展猎场",
            cost: "偶鳍变重导致水中转向阻力增大，水下正面缠斗略显笨重"
          }
        ]
      }
    },

    // 六种核心归类演化奇迹（覆盖全部 15 种非正史通关组合，收录日志但不解锁石炭纪）
    miracles: [
      {
        id: "miracle_recifosteus",
        kicker: "泥盆纪平行支系",
        speciesName: "礁潮游龙鱼",
        latinName: "Recifosteus mirabilis",
        title: "从崩塌珊瑚礁强渡潮滩的海相登岸者",
        traitSummary: "核心偏离特征：第 1 次抉择退守近海浅滩（未溯游淡水河口）",
        summary: "没有躲进淡水河口，而是在裂口鲨盘踞、邓氏鱼不时巡弋的近海浅滩硬扛两幕灭绝，借海退潮滩逆势登岸。",
        body: "你没有像真实历史上的早期四足形鱼类那样溯游进入淡水河口，而是选择留在盐度熟悉的近海珊瑚浅滩。面对裂口鲨的纠缠、外海霸主时不时的巡弋以及礁盘白化缺氧，你硬是靠着稳健的生理革新撑到了海平面骤降，从退潮后的礁滩泥地上杀出一条血路！",
        scienceTitle: "为什么真实历史上此路不通，而你却通关了？",
        scienceBody: "晚泥盆世的凯尔瓦塞与汉根贝格事件对海相珊瑚礁打击最为惨重，近八成浅海物种消失，且开阔礁盘始终暴露在大型盾皮鱼与早期鲨类的掠食压力下，缺乏由岸上森林与淡水河道构筑的过渡避难所。\n本局你能逆势通关，是因为你在近海浅滩扛住了外海袭扰与礁盘缺氧，并及时点齐了后续生理装备；但要真正步入淡水肉鳍鱼登陆正史、解锁石炭纪，仍需从淡水河口起步。"
      },
      {
        id: "miracle_osmopleura",
        kicker: "泥盆纪平行支系",
        speciesName: "尿素逆流鱼",
        latinName: "Ureopleura tenax",
        title: "套用海洋保尿素方案硬闯淡水的河口奇葩",
        traitSummary: "核心偏离特征：第 2 次抉择选择【尿素渗透调节】（未演化高效肾脏）",
        summary: "没有改造肾小球大量排稀尿，却套用类似软骨鱼的血液保尿素方案硬顶低渗水肿，一路熬到了泥岸决战。",
        body: "面对低盐水体时，你没有选择大量排稀尿的硬骨鱼正途，而是反向操作在血液里保留尿素与氧化三甲胺、靠直肠腺调盐。虽然高渗体液在淡水里反而加剧了水分内渗，你却凭着紧凑体格在种间竞争里占尽便宜，硬生生挺过两幕大灭绝、在泥岸上送走了海纳鱼！",
        scienceTitle: "为什么真实历史上此路不通，而你却通关了？",
        scienceBody: "血液保留高浓度尿素与直肠腺排盐是软骨鱼类适应高盐海洋的经典方案，用来防止海水把体内水分抽干；可一旦进入低盐淡水，高浓度体液反而会加剧水分经鳃丝倒灌，只有少数特化淡水鳐鱼或牛鲨能靠大幅下调血尿素勉强应付，并非早期硬骨鱼进军淡水与陆地的可行道路。\n本局你能通关，是因为你在关键种间竞争中充分发挥了耐耗优势，并以精准进食节奏压住了持续的渗透压损耗。"
      },
      {
        id: "miracle_haemosteus",
        kicker: "泥盆纪平行支系",
        speciesName: "暗血汲氧鱼",
        latinName: "Haemosteus anoxicus",
        title: "带着鱼鳔潜行伏击强渡黑潮的深红猎手",
        traitSummary: "核心偏离特征：第 3 次抉择选择【高亲和血红蛋白】（未演化原始肺）",
        summary: "放弃了直接呼吸空气的原始肺，却靠保留的鱼鳔潜行伏击与高亲和血液，在凯尔瓦塞黑潮里抢先击溃对手并登岸。",
        body: "当河水发黑发臭、溶解氧跌向谷底时，你没有把鱼鳔改造成原始肺，而是选择把血红蛋白对氧气的亲和力拉到极限。虽然血液卸氧迟缓让你在黑水里步步吃紧，但保留下来的鱼鳔潜行伏击成了你的救命杀招——你抢在窒息前击溃了河口对手，竟凭着残存水洼与湿润泥岸完成了这场不可思议的突围！",
        scienceTitle: "为什么真实历史上此路不通，而你却通关了？",
        scienceBody: "根据生理学中的波尔效应，血红蛋白必须“在鳃部抓得紧、到肌肉放得开”。单纯拉高氧亲和力会让氧气死死粘在血红蛋白上难以卸载给耗氧组织；更重要的是，没有空气呼吸器官，脊椎动物在汉根贝格退水与陆地生活中根本无法脱离水体长久呼吸。\n本局你能奇迹通关，是因为你活用保留的鱼鳔潜行伏击打出高额爆发，在缺氧耗干血线前抢先锁定了胜局。"
      },
      {
        id: "miracle_saltocauda",
        kicker: "泥盆纪平行支系",
        speciesName: "跃泥疾尾鱼",
        latinName: "Saltocauda limicola",
        title: "没长四肢却靠甩尾跃泥封王的泥盆纪弹涂鱼",
        traitSummary: "核心偏离特征：第 4 次抉择选择【强力尾鳍】（未改造承重四肢）",
        summary: "没有演化出带指趾的承重四肢，却在退水泥滩上凭强力尾鳍反复弹跳扑击，硬生生捕猎了肺马陆与原始蝎子。",
        body: "面对水位退却与猎物锐减，你把赌注押在了流线型躯干与强力尾鳍上。当汉根贝格海退把河口抽成泥潭时，你没有像普通鱼类那样原地搁浅，而是像提前三亿年诞生的巨型弹涂鱼一样，靠尾柄爆发在泥浆里一次次弹射扑咬，竟真的拿下了肺马陆与原始蝎子、熬死了困在泥坑里的海纳鱼！",
        scienceTitle: "为什么真实历史上此路不通，而你却通关了？",
        scienceBody: "现代弹涂鱼确实能靠胸鳍和尾柄弹跳在潮间带泥滩上短途活动，但缺乏承重四肢与加固骨盆的鱼类始终被重力锁死在水际线附近，既无法承载更大体重，也无法向内陆森林深处辐射演化成真正的陆生四足动物。\n本局你能通关，是因为你凭借强力尾鳍的高效捕食与浅水机动稳住了血线，并在有限的几次泥滩弹跳突袭中抓住了精准落点。"
      },
      {
        id: "miracle_thalassodromus",
        kicker: "泥盆纪平行支系",
        speciesName: "潮汐潜行鱼",
        latinName: "Thalassodromus paradoxus",
        title: "双项水生保守路线拼出的晚泥盆世孤胆奇兵",
        traitSummary: "核心偏离特征：近海浅滩或保尿素+高亲和血红蛋白双项偏离组合",
        summary: "同时在生境或内环境适应上偏离了淡水登陆路线，却靠残留的水生机动与顽强续航熬过两幕大灭绝。",
        body: "无论是坚守近海礁盘又同步押错生理适应，还是在淡水河口同时放弃高效肾脏与原始肺——按理说，双重生理掣肘叠加上晚泥盆世两幕大灭绝，早已足够把这支鱼群压成黑页岩里的标本。可你偏偏靠着克制的防御、精准的繁殖节点与保留的水生突袭手段，硬是把这场逆风局打成了传奇！",
        scienceTitle: "为什么真实历史上此路不通，而你却通关了？",
        scienceBody: "演化上的重大生境跨越往往需要多套器官协同配合：低渗排水、空气呼吸与重力支撑缺一不可。当两项关键适应同时缺位，种群在海退与缺氧叠加期的生态容错率会跌到极低水平。\n你在本局中以精妙的血量管理与战斗节奏弥补了生理短板，诞生了这支只存在于平行时间线的潮汐奇鱼。"
      },
      {
        id: "miracle_devonioparadoxus",
        kicker: "泥盆纪平行支系",
        speciesName: "泥盆纪逆潮奇鱼",
        latinName: "Devonioparadoxus erraticus",
        title: "多重逆行却踏破两幕大灭绝的天选孤例",
        traitSummary: "核心偏离特征：多项演化抉择同时偏离正史（含全错路线）",
        summary: "在生境、水盐、呼吸与移动方式上多重偏离真实登陆路线，却凭微操与骰运硬扛双重灭绝逆势清场。",
        body: "从生境选择到内环境适应，从缺氧黑潮到汉根贝格海退，你几乎一路踩着与古生物史相反的节拍走来。没有高效肾脏，没有原始肺，甚至连承重四肢都没长出来——可你偏偏靠着保尿素体格、鱼鳔潜行与甩尾跃泥，在危机四伏的泥盆纪夹缝里把所有对手一个个熬下了场！",
        scienceTitle: "为什么真实历史上此路不通，而你却通关了？",
        scienceBody: "在数百万年尺度的晚泥盆世生物大灭绝中，多重生理短板叠加几乎必然导致支系在连续环境震荡中彻底断绝，无法孕育出真正迈向石炭纪内陆雨林的四足动物祖先。\n你的这场胜利是战术调度与小概率博弈共同催生的演化孤例——要想真正推开石炭纪的大门，仍需走通淡水河口、高效肾脏、原始肺与承重四肢的完整正史。"
      }
    ],

    // 各节点剧情弹窗与失败文案（每页 1–2 段精炼文案，无剧透、无夸大词）
    copy: {
      r1Hint: "第 1 回合：先稳健捕食浅海食草动物，摸清这片泥盆纪海域的局势。",
      dunkleosteusReveal: {
        scene: "dev_dunkleosteus",
        kicker: "遭遇海洋霸主 集团内捕食",
        title: "在它眼里，你不是竞争对手，而是猎物",
        body: "一道沉重的黑影骤然压下！这头体长数米、身披厚重骨甲的泥盆纪巨兽名为邓氏鱼。它没有真正的牙齿，取而代之的是两对会自行研磨锋利的巨型骨质颌板。\n在它的眼里，你和最底层的食草动物没有本质区别，并且你的出肉率和营养价值似乎更高。它可以直接对你发动捕食与潜行伏击；若你贸然对它发起种间竞争，会直接转为对方对你的一次不可防御捕食。",
        btnText: "强撑周旋，寻找退路"
      },
      dunkleosteusCompeteTrap: "你贸然向体型悬殊的邓氏鱼发起种间竞争，对方根本不屑角力，直接张开骨质颌板对你发动了不可防御的捕食！",
      shallowsEntered: {
        scene: "dev_ocean",
        kicker: "生境切换 近海珊瑚浅滩",
        title: "你退守进了阳光充足的近海礁盘",
        body: "这里珊瑚林立、盐度与原生海域相近，你暂时避开了开阔海域的贴身追猎。浅滩的新邻居是一头身手敏捷的近海原始鲨类——裂口鲨。\n趁着局势暂缓，先在浅滩稳住捕食与回血节奏，留意周遭水域的变化。",
        btnText: "在近海浅滩休整"
      },
      estuaryEntered: {
        scene: "dev_estuary",
        kicker: "生境切换 淡水入海河口",
        title: "你溯游闯入了浑浊的淡水河口",
        body: "海生盾皮鱼庞大的身躯被浅窄浑浊的河口地形拦在了外海。眼前是一片由淡水丝状绿藻、工蕨与岸上古羊齿森林构成的全新水系，竞争对手换成了同级体型的河口棘鱼。\n趁着摆脱巨兽的喘息之机，先抓紧捕食或繁殖把血量稳住，在这片新水域站稳脚跟吧。",
        btnText: "在淡水河口休整"
      },
      osmoticWarningEstuary: {
        scene: "dev_estuary",
        kicker: "生理警报 淡水低渗冲击",
        title: "浑浊的河水正在悄悄灌进你的身体",
        body: "刚游入河口不久，你就察觉到了异样：体液盐度远高于周围的淡水，水分正顺着鳃丝与体表不断向体内渗入，鳞片微微发胀，游动也比在海里沉重了几分。\n先稳住体能与血线，再决定如何从根本上化解这场水体盐度考验。",
        btnText: "稳住状态，继续求生"
      },
      osmoticWarningShallows: {
        scene: "dev_ocean",
        kicker: "环境异变 近海潮汐与径流冲刷",
        title: "岸上洪流冲入浅滩，礁盘盐度开始剧烈摇摆",
        body: "一场暴雨过后，岸上古羊齿森林冲刷下来的大量淡水径流涌入近海礁盘，让浅滩表层海水忽咸忽淡；与此同时，外海深处隐约又闪过了巨型盾皮鱼巡弋的轮廓。\n体液渗透压在摇摆的盐度中开始吃紧，你得尽快把状态稳住，做好迎接生理革新的准备。",
        btnText: "稳住状态，继续求生"
      },
      kidneySuccess: {
        scene: "dev_estuary",
        kicker: "泌尿系统革新完成 获得【高效肾脏】",
        title: "你稳住了体液渗透压，真正扎根于新水域",
        body: "你强化了肾小球滤过与排水保盐机能，并反转鳃部离子泵主动吸盐，成功化解了低渗休克！进化特征【高效肾脏】已载入你的身体构型。\n接下来继续在当前水域稳住生态位，留意水体与四周环境的动静。",
        scienceTitle: "三类鱼的肾脏差异",
        scienceBody: "海水硬骨鱼体液浓度低于海水、时刻面临失水，因此肾小球高度退化、只排极少量浓尿，靠不停喝海水并用鳃排盐维生。\n\n淡水硬骨鱼恰恰相反，体液高于淡水、水分不断涌入体内，因此演化出极其发达的肾小球，源源不断排出大量稀尿以排水保盐。\n\n而鲨鱼等软骨鱼走了第三条路——它们在血液中主动保留高浓度尿素与氧化三甲胺，让体液渗透压略高于海水，从而无需喝海水，同时拥有发达的肾小球与直肠腺排盐。",
        btnText: "继续求生"
      },
      circulationAdopted: {
        scene: "dev_estuary",
        kicker: "渗透压改造完成 获得【尿素渗透调节】",
        title: "高浓度血尿素与直肠腺为你搭起了紧凑的内环境",
        body: "你在血液中蓄积尿素并特化直肠腺辅助调盐，进化特征【尿素渗透调节】已载入构型。紧凑的体液构型让你在正面种间竞争里更耐消耗。\n不过这套偏重高盐环境的方案在低盐水域里容易引来持续水分内渗，慢性水肿损耗仍会不时作祟。继续稳住捕食节奏，留意水域风向吧。",
        scienceTitle: "为什么软骨鱼的保尿素方案不适合淡水硬骨鱼？",
        scienceBody: "鲨鱼等软骨鱼在海水中保留高浓度尿素与氧化三甲胺，是为了让体液渗透压略高于海水从而免于失水；但在低盐淡水里，体液浓度本来就远高于外界，继续保留尿素只会拉大渗透压差、让更多水分经鳃丝倒灌进体内。",
        btnText: "继续求生"
      },
      kellwasserWarningModal: {
        scene: "dev_anoxia",
        kicker: "地质事件预警 海洋与河口异变前兆",
        title: "水面泛起暗绿浮沫，腐叶气味正在蔓延",
        body: "岸上不断扩张的古羊齿森林把大量枯枝落叶和风化养分冲入水系，水面悄然浮起一层暗绿色的藻华浮沫。原本清亮的水色渐渐发沉，几只底栖食草动物开始频频浮到水面张口喘息。\n空气里弥漫着腐殖质的腥苦气味——一场席卷整片海域与河口的缺氧浪潮，正在下一回合前悄然逼近。",
        btnText: "绷紧神经，准备应对"
      },
      deepSeaHorrorModal: {
        scene: "dev_anoxia",
        kicker: "泥盆纪大灭绝 第一幕（凯尔瓦塞事件）",
        title: "你的亲戚带来了来自外海的噩耗",
        body: "几尾满身伤痕、仓皇游来的远亲闯进了你的领地，带来了令人发寒的消息：外海藻华爆发后大片死亡沉底，腐烂过程正把深海与浅海大陆架的溶解氧抽干，曾经繁盛的礁盘一片死寂。\n更糟的是，古羊齿的枯枝落叶同样铺满了浅水河床，河水迅速发黑发臭，溶解氧跌向谷底——你必须立刻做出呼吸系统的抉择。",
        btnText: "立刻革新氧气利用系统"
      },
      lungSuccess: {
        scene: "dev_estuary",
        kicker: "呼吸革新完成 获得【原始肺】",
        title: "第一口空气进入了围心腔，视野重归清明",
        body: "水体溶解氧跌入低谷之际，你将体内的【鱼鳔】高度血管化特化为【原始肺】，配合内鼻孔探出水面吞下了第一口空气！水体缺氧不再威胁你的生机，只是从此告别了水下潜行伏击。\n缺氧黑潮已让水域里的猎物大幅萎缩，有限的浅水资源根本养不活两位同级食肉动物。下一阶段目标已更新：趁着{rival}在缺氧中持续掉血，彻底将其淘汰，独霸这片水域的食物来源！",
        scienceTitle: "为什么鱼没有“胸腔”，而是围心腔？",
        scienceBody: "胸腔是哺乳动物演化出肌肉质膈肌之后才将体腔分隔出的独立空间。鱼类并没有膈肌，其心脏位于鳃部后方独立包被的围心腔内，而由前肠特化而来的原始肺与鱼鳔同源（在真实演化史上，早期硬骨鱼的原始肺甚至早于现代辐鳍鱼的静水鱼鳔出现），均紧邻围心腔后方的体腔背侧，与心脏紧密配合完成气体交换。",
        btnText: "迎战缺氧水域"
      },
      hemoglobinAdopted: {
        scene: "dev_anoxia",
        kicker: "呼吸与携氧改造完成 获得【高亲和血红蛋白】与【密网鳃丝】",
        title: "深红血液与密网鳃丝勉强榨出了黑水里的残氧",
        body: "你调整了血红蛋白构象并扩增了鳃丝微血管网，进化特征【高亲和血红蛋白】与【密网鳃丝】已载入构型。你完整保留了【鱼鳔】潜行伏击能力，残血捕食的续航也更稳，只是血液卸氧迟缓仍会在黑潮中拖累体力。\n缺氧黑潮让水域里的猎物日渐稀少，这片猎场已容不下两位同级食肉动物。下一阶段目标已更新：把握潜行伏击的爆发窗口，尽快淘汰{rival}，独霸这片水域的食物来源！",
        scienceTitle: "血红蛋白的波尔效应",
        scienceBody: "血红蛋白的精妙之处在于“该抓时抓紧、该放时松手”。在活跃耗氧的肌肉组织中，代谢产生二氧化碳与乳酸使局部偏酸，促使血红蛋白改变构象主动卸氧——这就是波尔效应。若一味拉高氧亲和力，抓取残氧的能力虽有提升，组织端却容易出现“血里有氧却卸不下来”的窘境。",
        btnText: "迎战缺氧水域"
      },
      stage4Arrival: {
        scene: "dev_estuary",
        kicker: "第四阶段 淡水巨兽降临",
        title: "旧对手落幕，新的浅水霸主悄然现身",
        body: "你刚送走上一阶段的食肉对手，水域便涌入了一批躲避外海灾变的新邻居——这些食草动物长途逃难而来，种群处于崩溃边缘；对他们来说更糟糕的是，受水质恶化影响，浅水藻类也明显减产。\n紧接着到来的是一头体长四米的巨型肉鳍鱼——海纳鱼。它不认识你，也懒得搭理你，却以惊人的胃口大口吞噬着残血食草动物。眼看水下猎物即将见底，你得尽快另谋出路。",
        btnText: "直面食物链危机"
      },
      limbsReady: {
        scene: "dev_estuary",
        kicker: "构型改造完成 获得【承重四肢】",
        title: "你的偶鳍长出了足以支撑体重的骨骼与指趾",
        body: "你将柔软的【灵活偶鳍】改造成具备肱骨、桡尺骨与指趾的【承重四肢】，并加固了骨盆与脊椎连接。虽然水中游动比从前略显沉重，你已经能沿着泥泞岸线撑起身体。\n先继续稳住捕食节奏，留意岸边水位与天气的动向。",
        btnText: "继续寻找出路"
      },
      tailSpeedReady: {
        scene: "dev_estuary",
        kicker: "构型改造完成 获得【强力尾鳍】",
        title: "加厚的尾柄为你带来了凌厉的浅水冲刺",
        body: "你强化了尾柄肌肉与流线型躯干，进化特征【强力尾鳍】已载入构型。你在浅水里冲刺抢食与闪转腾挪更加利落，捕食回复效率也有所提升。\n只是你的偶鳍依然柔软无力，难以离开水体支撑体重。趁水下还有空隙，抓紧稳住血线吧。",
        btnText: "继续寻找出路"
      },
      hangenbergWarningModal: {
        scene: "dev_anoxia",
        kicker: "地质事件预警 全球降温与海退前兆",
        title: "寒风自南半球袭来，岸线正一寸寸退去",
        body: "一阵刺骨的冷风掠过古羊齿林梢，水面肉眼可见地降下了一大截。原本淹没在水下的沙洲与泥滩大片裸露出来，残存的水洼正迅速收缩。\n南半球冈瓦纳大陆正在快速堆积巨型冰川，把海量海水锁进冰盖——一场足以改写水域格局的剧烈海退，即将在下一回合降临。",
        btnText: "做好准备，迎接退水"
      },
      hangenbergModal: {
        scene: "dev_landing",
        kicker: "全球灾变 汉根贝格事件（3.59 亿年前）",
        title: "冰川锁住沧海，浅水河道退成孤立泥潭！",
        body: "正如寒风与退潮所预示的那样，冈瓦纳冰川扩张引发了全球海平面骤降。短短数个回合间，原本宽阔的浅水水域大幅退缩成孤立的浅泥潭，水生食草动物几乎清空。\n留在水里的庞然大物瞬间失去了猎场，而潮湿泥岸上的古羊齿根系间，肺马陆与泥盆纪原始蝎子正缓缓爬过。",
        scienceTitle: "汉根贝格事件",
        scienceBody: "汉根贝格事件是泥盆纪末期（约 3.59 亿年前）的最后一次大灭绝重击。它叠加了全球降温、海退与水体缺氧，终结了称霸海洋数千万年的邓氏鱼等盾皮鱼类，也重创了大型水生掠食者——却没有摧毁陆地上的森林与早期节肢动物。",
        btnText: "直面退水后的泥岸"
      },
      shoreArrivalLimbsModal: {
        scene: "dev_landing",
        kicker: "跨出水域 踏上泥岸",
        title: "潮汐留在身后，湿润的泥岸在你脚下铺开",
        body: "河水退去的那一刻，留在水里的庞然大物陷入了绝境。而你撑起【承重四肢】缓缓爬上泥岸，第一次抬起头望见了没有水波阻隔的天空，以及在蕨类根系间爬行的肺马陆与泥盆纪原始蝎子。\n最终目标已更新：淘汰困在泥潭里的海纳鱼，并向肺马陆与泥盆纪原始蝎子各完成至少 1 次成功捕食，证明你在这片新天地的生存力。",
        btnText: "迈向泥岸决战"
      },
      shoreArrivalTailModal: {
        scene: "dev_landing",
        kicker: "绝境求生 浅泥跃击",
        title: "河道退成浅泥潭，你靠强力尾鳍在水际线搏命",
        body: "没有【承重四肢】，你无法像四足动物那样稳稳走上干岸；但凭着【强力尾鳍】与浅泥沟壑，你仍能借着爆发甩尾冲出泥洼，去扑咬靠近水际线的肺马陆与泥盆纪原始蝎子。\n不过离水扑击容易扑空且耗时耗力，泥滩失水也会持续消耗体力。淘汰困在泥潭中的海纳鱼，并成功捕食两种岸边节肢动物，拼出一线生机吧。",
        btnText: "借泥沟搏杀"
      },
      hyneriaFailHuntModal: {
        scene: "dev_landing",
        kicker: "霸主末路 食物来源断绝",
        title: "海纳鱼扑向岸边节肢动物，却重重搁浅在浅泥里！",
        body: "饥肠辘辘的海纳鱼试图甩动庞大身躯冲上泥岸捕食肺马陆，却在离岸边一步之遥的浅泥里重重搁浅，眼睁睁看着猎物爬走。\n庞大的海纳鱼已经失去了所有食物来源——既爬不上泥岸，水里又再无猎物，只能在干涸泥潭里等待饥饿吞噬。趁现在，你可以亲手加速它的落幕。",
        btnText: "继续最终决战"
      },

      deathReasons: {
        ventEgg: {
          kicker: "生境迁徙彩蛋",
          title: "古生代原味水煮鱼",
          body: "你的逆向思维令人拍案叫绝——巨型盾皮鱼确实被滚烫的热液水流劝退了，顺便在远处闻到了一股鲜美的鱼汤味。\n蛋白质瞬间变性的你，光荣地成为了泥盆纪第一锅无调料水煮鱼。",
          scienceTitle: "深海热泉假说",
          scienceBody: "深海热泉确实是地球生命史上最神秘的圣地之一。现代主流的深海碱性热液喷口假说认为，约 40 亿年前，海底碱性热泉提供了天然的质子浓度梯度、持续化学能与铁硫矿物催化微孔，可能孕育了地球最早的原始生命。但那里的原住民是嗜热古菌和化能合成管虫，绝不是常温脊椎鱼类。"
        },
        eggSaltMud: {
          kicker: "渗透压适应彩蛋",
          title: "泥盆纪食土养生家",
          body: "你深信“缺啥补啥”的朴素真理，一口气吞了半肚子河床淤泥与碎石，试图把体内盐度强行拉回海水水平。\n可惜泥沙里盐分没榨出几毫克，沉重的石子倒先把你的肠胃坠成了铅锤——你在低渗水肿与肠梗阻的双重夹击下，安详地沉入河底化作了化石。",
          scienceTitle: "鱼类如何维持渗透压平衡？",
          scienceBody: "淡水硬骨鱼体液浓度远高于周围淡水，水分会通过鳃与体表不断渗入体内，单靠吞食泥沙根本无法逆转渗透压差。真正可行的方案是演化出发达的肾小球排出大量稀尿，同时靠鳃上的氯细胞主动逆浓度梯度吸收钠氯离子。"
        },
        eggHoldBreath: {
          kicker: "呼吸革新彩蛋",
          title: "泥盆纪憋气冠军",
          body: "你深吸最后一口浑水、紧闭鳃盖，立志靠无氧酵解硬熬过这场缺氧危机——前三十秒你确实觉得自己像块沉稳的石头。\n遗憾的是，大型肉鳍鱼可不是会酿酒的北欧鲫鱼。堆积的乳酸迅速把血液酸成了柠檬汁，你连水面都没来得及冒头，便以“泥盆纪闭气纪录保持者”的身份沉入了黑页岩。",
          scienceTitle: "鱼类能靠无氧呼吸熬过长期缺氧吗？",
          scienceBody: "现代少数鱼类（如金鱼与北欧鲫鱼）确实演化出了把乳酸转化为乙醇排出体外的无氧代谢途径，能在结冰池塘里熬过数月；但泥盆纪早期肉鳍鱼不具备这套乙醇脱氢酶体系，长时间屏气只会导致致命的乳酸中毒与脑缺氧。"
        },
        wrongFoodEstivation: {
          kicker: "寻找食物出路彩蛋",
          title: "睡美鱼",
          body: "水位彻底退去的那一天，你的黏液泥茧居然奇迹般地扛住了干旱！\n你安稳地睡过了泥盆纪末的动荡，甚至一路睡成了四亿年后的活化石——只是因为睡得太香，你彻底错过了离开水域的演化窗口。",
          scienceTitle: "肺鱼的夏眠之道",
          scienceBody: "肺鱼与四足形肉鳍鱼在泥盆纪是近亲。面对干旱退水，非洲肺鱼演化出了钻泥分泌黏液结茧夏眠的绝技，成为跨越数亿年的活化石；但真正拓展到陆地生态位的，是另一支主动改造偶鳍结构的肉鳍鱼。"
        },
        shallowsCollapse: {
          kicker: "生境迁徙受挫 浅滩崩盘",
          title: "回马枪",
          body: "近海浅滩看似温暖熟悉，却始终与外海相通。在礁盘白化与缺氧的双重拖累下，偶尔巡逻路过浅滩外缘的邓氏鱼只需轻轻一口，便带走了你仅存的生机。\n或许找一处能让大型海生巨兽望而却步的浅窄水域，才更适合从容发育。",
          scienceTitle: "泥盆纪珊瑚礁大崩溃",
          scienceBody: "晚泥盆世大灭绝是地球历史上对浅海珊瑚礁打击最惨重的事件之一，由层孔虫和床板珊瑚构筑的庞大礁盘生态系统大面积瓦解，近八成浅海物种就此消失。"
        },
        wrongOsmoregCirculation: {
          kicker: "水盐失衡 慢性水肿",
          title: "水肿患者",
          body: "血液保尿素与直肠腺方案确实让你在正面缠斗里更耐消耗，可套用海生软骨鱼的高渗策略进入低盐水域，反而让更多水分经鳃丝不断涌入体内，日复一日地拖垮了体液平衡。\n在低渗环境里，只有把排水与主动吸盐的底层系统改造到位，才能真正稳住内环境。",
          scienceTitle: "淡水鱼的排水保盐难题",
          scienceBody: "淡水硬骨鱼的体液渗透压远高于环境水体，水分会经由鳃上皮持续内渗。唯有演化出发达的肾小球大量排稀尿，并反转鳃部离子泵主动吸盐，才能从根源上摆脱慢性水肿。"
        },
        wrongO2Hemoglobin: {
          kicker: "缺氧黑潮 氧卸载受阻",
          title: "无氧黑水的窒息陷阱",
          body: "高亲和血红蛋白帮你保留了鱼鳔与潜行伏击，也在稀薄水体里抓住了几缕残氧——可惜氧气抓得太紧，到了肌肉组织却迟迟不肯松手。\n在溶解氧跌入谷底的黑水里，终究还是没能熬过这场漫长的窒息消耗。",
          scienceTitle: "血红蛋白的波尔效应",
          scienceBody: "血红蛋白的精妙之处在于“该抓时抓紧、该放时松手”。在活跃耗氧的肌肉组织中，局部偏酸会促使血红蛋白主动卸氧；若一味拉高亲和力，波尔效应受阻，氧气反而难以高效供给细胞。"
        },
        wrongFoodTail: {
          kicker: "汉根贝格退水 泥滩搁浅",
          title: "在水里溺死的鱼",
          body: "强力尾鳍让你在浅水冲刺和泥洼跃击里占过不少便宜，可水位退尽后的泥滩终究不是鱼尾的主场。接连几次扑空与离水失水消耗，最终把你留在了干裂的河床上。\n想要稳稳站上泥岸，光靠甩尾冲刺终究差了一副能撑起体重的骨架。"
        },
        dunkleosteusDeath: {
          kicker: "演化支系中断 海洋霸权",
          title: "铡刀颌板下的亡魂",
          body: "在体型悬殊的邓氏鱼面前，正面硬碰只会招致沉重打击。\n面对它的捕食请务必灵活使用防御或绝地反击，先稳住血线撑到迁徙转机。"
        },
        parasiteDrainedDev: {
          kicker: "演化支系中断 寄生失血",
          title: "寄生吸虫的移动餐车",
          body: "你在前线和各路海洋霸主斗得难解难分，却忘了身上还挂着一只兢兢业业吸血的寄生虫。大风大浪没把你拍倒，反倒让这位小小房客拿了最后一击。\n被寄生虫盯上且血线偏紧时，别忘了顺手点一次自我清洁。"
        },
        rivalDuelKO: {
          kicker: "演化支系中断 领地争锋落败",
          title: "折戟浅水霸主之争",
          body: "在与裂口鲨或河口棘鱼的正面种间竞争中，终究还是你先一步耗尽了体力。\n血量偏低时不必急着硬碰硬，先借捕食或繁殖把血线拉稳，再借环境消耗顺势收割。"
        },
        hyneriaShowdownKO: {
          kicker: "演化支系中断 巨兽反扑",
          title: "和海纳鱼抢饭碗",
          body: "面对体长四米、困兽犹斗的海纳鱼，残血状态下强行发起种间竞争还是吃了体型与运气的亏。\n它搁浅后本就会持续挨饿掉血，稳住自己的血线再挑好时机收尾，胜算会稳妥得多。"
        },
        starvation: {
          kicker: "演化支系中断 能量枯竭",
          title: "挑食的肉鳍鱼",
          body: "K 策略食肉动物每 4 回合才能繁殖一次，连续 2 回合未成功捕食会触发饥饿扣血。\n请稳住每阶段的进食节奏，不要让饥饿替环境收尾。"
        },
        collapseDeath: {
          kicker: "演化支系中断 生态崩溃",
          title: "吃绝户的代价",
          body: "水生食草动物全灭后，若未能在倒计时结束前开辟出新的食物来源，食肉动物将不可避免地陷入连带灭绝。"
        },
        stageGoalFailed: {
          kicker: "阶段休整超时 演化受阻",
          title: "慢了一步的河口休整",
          body: "泥盆纪的生态窗口转瞬即逝。你进入新水域后迟迟没能把状态拉回安全线，很快被接踵而至的环境变化吞没。\n调整捕食与繁殖节奏，再试一次吧。"
        },
        timeout: {
          kicker: `演化目标未达成 第 ${MAX_ROUNDS} 回合末`,
          title: "站在岸边却忘了捕猎",
          body: `你熬到了第 ${MAX_ROUNDS} 回合，却没能及时完成泥岸决战的目标。调整一下进食、回复与收割海纳鱼的节奏，再试一次吧！`
        },
        freePlay: {
          kicker: "演化支系中断 泥盆纪大逃杀",
          title: "泥盆纪的大洗牌带走了这一支系",
          body: "在泥盆纪两幕大灭绝夹缝中求生并不容易。留意每一阶段环境释放的预警信号与自身构型短板，再试一次吧。"
        }
      },

      victory: {
        kicker: "泥盆纪正史通关 脊椎动物的登陆赞歌",
        title: "你告别了四亿年的海洋，将第一串足迹印在了大陆上！",
        body: "从被邓氏鱼逼出开阔海域的绝境突围，到在淡水河口重塑【高效肾脏】、在缺氧黑水里吞下第一口空气演化【原始肺】，再到汉根贝格海退中撑起【承重四肢】——你目送海纳鱼在干涸泥潭中落幕，并向早早登岸的肺马陆与原始蝎子宣告了脊椎动物的到来。\n身后是退去的海潮与四亿年水生岁月的背影，眼前是古羊齿森林与自由呼吸的天空。你起初只是为了活下去，却在一次次抉择里，替地球上的陆生脊椎动物亲手推开了大陆之门。",
        cleanupTitle: "特征大清洗 告别水生时代",
        cleanupRemoved: "已一次性删除全部水生专属特征：【侧线】、【灵活偶鳍】、【鱼鳔】",
        cleanupUpgraded: "已进化升级核心骨骼特征：【原始脊椎】 → 【脊椎】（脱离水体浮力后，椎骨全面骨化加固并紧密连接肋骨与骨盆，正式具备承载陆地重力的完整脊柱结构）",
        cleanupAdded: "已获得全新里程碑进化特征：【登陆】",
        cleanupNote: "保留的陆生脊椎动物通用特征：【脊椎】、【次生颌】、【颌齿】、【髓鞘】、【成对鼻孔】、【颈关节雏形】、【三对半规管】、【高效肾脏】、【原始肺】、【承重四肢】与【登陆】将随你步入下一个纪元。",
        scienceTitle: "为什么说登陆是一场外适应的奇迹？",
        scienceBody: "演化从来没有提前写好的蓝图。泥盆纪的真掌鳍鱼、提塔利克鱼与棘螈等过渡化石证明，肾脏渗透压调节、原始肺和带骨骼的肉鳍最初并不是为了上岸走路而凭空长出来的，而是肉鳍鱼祖先为了在缺氧、浅水、危机四伏的淡水河口活下去而演化出的水下生存工具（演化生物学称之为外适应）。当海平面骤降摧毁旧水系时，这套装备才顺理成章地成为了叩开石炭纪陆地大门的钥匙。",
        epilogue: "第一缕晨光照亮了泥滩上湿润的脚印。泥盆纪大逃杀落幕了，而石炭纪的巨虫雨林与新的演化分岔，已在前方静候你的脚步……"
      }
    }
  };

  if (global.I18n && typeof global.I18n.registerDict === "function") {
    global.I18n.registerDict("zh-CN", {
      "trait.spine": "脊椎",
      "trait.spine.short": "脊椎",
      "trait.efficient_kidney": "高效肾脏",
      "trait.efficient_kidney.short": "高效肾脏",
      "trait.thick_circulation": "尿素渗透调节",
      "trait.thick_circulation.short": "尿素渗透",
      "trait.dense_gills": "密网鳃丝",
      "trait.dense_gills.short": "密网鳃丝",
      "trait.primitive_lung": "原始肺",
      "trait.primitive_lung.short": "原始肺",
      "trait.high_affinity_hb": "高亲和血红蛋白",
      "trait.high_affinity_hb.short": "高亲和血红蛋白",
      "trait.weight_bearing_limbs": "承重四肢",
      "trait.weight_bearing_limbs.short": "承重四肢",
      "trait.power_tail": "强力尾鳍",
      "trait.power_tail.short": "强力尾鳍",
      "trait.landing": "登陆",
      "trait.landing.short": "登陆"
    });
    global.I18n.registerDict("en-US", {
      "trait.spine": "True Spine",
      "trait.spine.short": "Spine",
      "trait.efficient_kidney": "Efficient Kidneys",
      "trait.efficient_kidney.short": "Kidneys",
      "trait.thick_circulation": "Urea Osmoregulation",
      "trait.thick_circulation.short": "Urea Osmoreg",
      "trait.dense_gills": "Dense Gill Capillaries",
      "trait.dense_gills.short": "Dense Gills",
      "trait.primitive_lung": "Primitive Lungs",
      "trait.primitive_lung.short": "Proto-Lungs",
      "trait.high_affinity_hb": "High-Affinity Hemoglobin",
      "trait.high_affinity_hb.short": "High-Aff Hb",
      "trait.weight_bearing_limbs": "Weight-Bearing Limbs",
      "trait.weight_bearing_limbs.short": "Limbs",
      "trait.power_tail": "Power Tail Fin",
      "trait.power_tail.short": "Power Tail",
      "trait.landing": "Landfall",
      "trait.landing.short": "Landfall"
    });
  }

  global.DEVONIAN_PORTRAITS = DEVONIAN_PORTRAITS;
  global.DEVONIAN_LEVEL_4 = DEVONIAN_LEVEL_4;
})(window);
