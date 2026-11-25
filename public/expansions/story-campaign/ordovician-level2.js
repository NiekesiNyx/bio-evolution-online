// ============================================================================
// 《竞生岛》单机剧情扩展包 · 第二关：奥陶纪（冈瓦纳浅海）剧本与美术数据
// 路径：public/expansions/story-campaign/ordovician-level2.js
// ============================================================================

(function (global) {
  "use strict";

  function artUrl(filename) {
    const version = filename.startsWith("scene-") ? 6 : 5;
    return `/expansions/story-campaign/${filename}?v=${version}`;
  }

  const ORDOVICIAN_PORTRAITS = {
    "萨卡班甲鱼": artUrl("portrait-sacabambaspis.webp"),
    "房角石": artUrl("portrait-cameroceras.webp"),
    "五桨翼鲎": artUrl("portrait-pentecopterus.webp"),
    "正形贝": artUrl("portrait-orthis.webp"),
    "海百合": artUrl("portrait-crinoid.webp"),
    "钻孔海稚虫": artUrl("portrait-spionid.webp"),
    "浮游微藻": artUrl("portrait-acritarch.webp"),
    "绿藻": artUrl("portrait-green-algae.webp"),
    "原始苔藓": artUrl("portrait-primitive-moss.webp")
  };

  const ORDOVICIAN_LEVEL_2 = {
    id: "ordovician_2",
    era: "奥陶纪",
    eraEn: "ORDOVICIAN · 460–444 Ma",
    title: "第二关 · 奥陶纪浅海：甲胄与冰潮",
    chapterName: "奥陶纪浅海",
    chapterSubtitle: "甲胄与冰潮",
    maxRounds: 12,
    playerPid: 5,
    infinityHpValue: 999,
    goalShort: "让房角石永不再对你构成威胁",
    art: {
      birth: artUrl("scene-ord-birth.webp"),
      radiation: artUrl("scene-ord-radiation.webp"),
      raid: artUrl("scene-ord-raid.webp"),
      iceage: artUrl("scene-ord-iceage.webp"),
      habitat: artUrl("scene-ord-radiation.webp"),
      fossil: artUrl("scene-ord-fossil.webp"),
      cutaway: artUrl("cameroceras-cutaway.svg")
    },

    // 9 角色初始配置（与本体固定行动顺位一致：寄生虫 → 食肉 → 食草 → 植物）
    roster: [
      {
        pid: 0, name: "钻孔海稚虫", species: "钻孔海稚虫", emoji: "🪱",
        role: "寄生虫", taxonomicGroup: "环节动物", hp: 4,
        talent: "奥陶纪壳栖钻孔寄生多毛类；初始锁定寄生正形贝，每回合吸取 -0.5 血",
        attributes: ["喜湿", "r策略"], finalHostId: 3
      },
      {
        pid: 1, name: "房角石", species: "房角石", emoji: "🦑",
        role: "食肉动物", taxonomicGroup: "软体动物", hp: 5,
        talent: "奥陶纪巨型直壳头足类霸主；气室壳赋予潜艇般机动性，但极度依赖温暖浅海与充足猎物",
        attributes: ["耐热", "K策略"]
      },
      {
        pid: 2, name: "五桨翼鲎", species: "五桨翼鲎", emoji: "🦂",
        role: "食肉动物", taxonomicGroup: "节肢动物", hp: 4,
        talent: "奥陶纪巨型板足鲎（海蝎）；带刺捕食附肢与桨状尾足兼备的浅海巡猎者",
        attributes: ["喜湿", "K策略"]
      },
      {
        pid: 3, name: "正形贝", species: "正形贝", emoji: "🐚",
        role: "食草动物", taxonomicGroup: "腕足动物", hp: 4,
        talent: "奥陶纪繁盛底栖双壳滤食者；固着于海床，难以逃离环境剧变",
        attributes: ["喜湿", "r策略"]
      },
      {
        pid: 4, name: "海百合", species: "海百合", emoji: "🌺",
        role: "食草动物", taxonomicGroup: "棘皮动物", hp: 4,
        talent: "奥陶纪固着高位滤食棘皮动物；以羽腕滤食浮游微藻，晚奥陶世灭绝中损失惨重",
        attributes: ["耐寒", "r策略"]
      },
      {
        pid: 5, name: "萨卡班甲鱼", species: "萨卡班甲鱼", emoji: "🐟",
        role: "食草动物", taxonomicGroup: "早期脊椎动物", hp: 4, isSelf: true,
        talent: "奥陶纪披甲无颌鱼；开局自带【原始脊椎】与【骨质甲胄】，厚重头甲助你在危机中稳健防御",
        attributes: ["耐寒", "适应低氧"],
        traits: [
          {
            id: "primitive_spine",
            name: "原始脊椎",
            desc: "由寒武纪【脊索】进化继承而来的软骨脊椎基底。本关全程常驻作为内骨骼支撑，无需主动激活。"
          },
          {
            id: "bony_armor",
            name: "骨质甲胄",
            desc: "覆盖头部与躯干前段的厚重骨质护甲。让你在遭到捕食时能够发动【防御】抗衡掠食者，并在第 4 回合危机中硬扛撕咬。"
          }
        ]
      },
      {
        pid: 6, name: "浮游微藻", species: "浮游微藻", emoji: "🫧",
        role: "植物", taxonomicGroup: "海洋微藻（疑源类）", hp: 999, isInfiniteHp: true,
        talent: "奥陶纪海洋浮游生物革命的初级生产者；血量无穷大，但大冰期后减产（捕食仅 +0.5 血）",
        attributes: ["耐寒", "r策略"]
      },
      {
        pid: 7, name: "绿藻", species: "绿藻", emoji: "🌿",
        role: "植物", taxonomicGroup: "真核藻类", hp: 999, isInfiniteHp: true,
        talent: "奥陶纪浅海广布大型藻类；血量无穷大，但大冰期后减产（捕食仅 +0.5 血）",
        attributes: ["喜湿", "r策略"]
      },
      {
        pid: 8, name: "原始苔藓", species: "原始苔藓", emoji: "🌱",
        role: "植物", taxonomicGroup: "非维管陆生植物", hp: 2, isMossTwist: true,
        talent: "悄悄登上潮湿陆地的原始植物先锋；看似在海洋里极易被吃光，却在岸上酝酿着改写地球气候的巨变",
        attributes: ["喜湿", "r策略"]
      }
    ],

    introSlides: [
      {
        kicker: "奥陶纪 · 约 4.6 亿年前 · 冈瓦纳浅海",
        title: "披上铠甲，迎接新的演化考题",
        body: "寒武纪里，昆明鱼靠脊索冲出浊流。来到奥陶纪，你将扮演一条披着骨质头盾的无颌鱼：萨卡班甲鱼。你的头盾能在遇袭时保护要害。",
        scene: "ord_birth",
        traitUnlock: {
          name: "骨质甲胄 + 原始脊椎",
          subtitle: "原始脊椎常驻。受到捕食时可以用骨甲防御。"
        }
      },
      {
        kicker: "奥陶纪生物大辐射",
        title: "熟悉的浅海，陌生的邻居",
        body: "腕足动物、海百合和珊瑚挤满海床。更多物种占据了不同的生活空间，织成更复杂的食物网。巨型直壳头足类已成为浅海里不可忽视的掠食者。",
        scene: "ord_radiation"
      },
      {
        kicker: "陆地的第一缕绿意",
        title: "海岸上有一抹绿",
        body: "海里的浮游微藻与绿藻依旧繁盛。潮湿的岸边也出现了类似苔藓的原始植物。你眼下还能在浅海边缘啃到它们。",
        scene: "ord_birth"
      },
      {
        kicker: "房角石 · 直壳纵剖",
        scene: "cameroceras_sub",
        pages: [
          {
            detail: "body",
            title: "01 · 住室",
            body: "房角石是已灭绝的直壳头足类。宽阔的壳口连着住室，收纳柔软的身体。图中展示的是依据现生与化石头足类构造绘制的复原示意。"
          },
          {
            detail: "chambers",
            title: "02 · 隔壁与气室",
            body: "住室后方，一道道矿化隔壁把壳分成独立的小室。室内的气体和液体影响整副壳的浮力，帮助动物托起沉重的外壳。"
          },
          {
            detail: "siphuncle",
            title: "03 · 贯穿气室的体管",
            body: "体管穿过各道隔壁，参与调节气室内的液体，维持浮力平衡。现生鹦鹉螺也有这套构造。喷水推进则由另一处器官——漏斗完成。"
          }
        ]
      },
      {
        kicker: "浅海食物网",
        title: "盯住房角石的猎物",
        body: "食肉动物：房角石、五桨翼鲎。\n食草邻居：正形贝、海百合。\n寄生者：钻孔海稚虫。\n可摄食植物：浮游微藻、绿藻、原始苔藓。",
        scene: "ord_radiation"
      },
      {
        kicker: "本关目标",
        title: "活下来，终结房角石的威胁",
        body: "先靠摄食与繁殖稳住种群，遇袭记得防御。等礁盘上的局势松动，再用竞争切断房角石的猎物。\n\n繁殖在下一回合开始时生效，也会占用本回合。连续两轮没吃到东西会挨饿，安排繁殖时记得给进食留出回合。",
        scene: "ord_raid",
        btnText: "潜入奥陶纪浅海"
      }
    ],

    copy: {
      infAlgaeTip: "海洋藻类是奥陶纪食物网的初级生产者，血量为无穷大（∞）；但受后期大冰期影响，捕食回复量可能发生剧变。",
      mossZeroNote: "🌿 原始苔藓在浅海中的血量已降至 0——奇怪的是，它既没有变灰也没有宣告灭绝，只是从海域中悄然隐去了踪迹……",
      r1Hint: "第 1 回合：先繁殖或摄食藻类稳住血线。礁盘尚未松动，过早竞争容易吃亏。",
      r2Hint: "第 2 回合：留意房角石。有骨甲就用【防御】，并记得在自己的回合进食。",
      r2NoDefenseHit: {
        scene: "ord_raid",
        kicker: "第 2 回合 · 放弃防御，遭到重创！",
        title: "你没有点击【防御】，被房角石迎面重创（-3.5 血）",
        body: "俯冲而来的房角石重创了没及时收拢头盾的你。血量骤降，五桨翼鲎也正朝你逼近。",
        btnText: "强撑残躯，继续求生"
      },
      r3FoodWebTip: "正形贝与海百合仍在礁盘，房角石就能找它们补充能量。",
      r4RaidIntro: {
        kicker: "第 4 回合 · 浅海危机突袭",
        title: "巨型房角石与五桨翼鲎封锁了浅海礁盘！",
        body: "水流骤然紊乱。房角石从上方俯冲下来，五桨翼鲎沿着礁石封住侧翼。它们离你已近在咫尺。",
        encounters: [
          { species: "房角石", result: "锁定中", body: "它从礁盘上方逼近，触手已伸向你的头顶。" },
          { species: "正形贝 & 海百合", result: "近在咫尺", body: "两位固着在礁石上的食草邻居无处可逃，就挤在你身旁不远处的泥沙与岩面上。" }
        ],
        choiceLead: "头顶和侧翼都被封住了。此刻，你还能依靠什么？"
      },
      r4Choices: [
        {
          key: "A",
          label: "全力摆尾冲向海面逃跑",
          sub: "试图凭速度甩开海底的包围网",
          outcome: "death",
          deathTitle: "你一头撞进了房角石的怀里",
          deathBody: "你忘了头顶正悬停着一艘气室潜艇。当你奋力冲出礁盘掩体时，早就在上层水域守株待兔的房角石只需轻轻张开触手，就顺理成章地收下了这份自己送上门的午餐。"
        },
        {
          key: "B",
          label: "收拢身体，让骨质头盾迎击",
          sub: "护住要害，让它咬在最硬的地方",
          outcome: "awaken"
        },
        {
          key: "C",
          label: "藏进一边的珊瑚里",
          sub: "借着茂密的珊瑚礁丛隐蔽身形",
          outcome: "death",
          deathTitle: "你藏得很认真，但房角石绝不是瞎子",
          deathBody: "你缩进珊瑚缝里，房角石的触手却探进了缝隙，把你拖了出来。化石很难告诉我们房角石究竟看得多清楚。要理解头足类和脊椎动物的眼睛，可以看看它们的视网膜。",
          scienceTitle: "脊椎动物视网膜的生理盲点",
          scienceBody: "在典型的脊椎动物眼中，感光细胞朝向眼底。神经纤维沿视网膜内侧汇集，从视神经盘穿出眼球。视神经盘没有感光细胞，它在视野里对应一小块生理盲点。\n\n章鱼和乌贼的神经纤维从感光层背面引出，不必从感光层中央穿出，因此没有这种由视神经盘造成的盲点。"
        },
        {
          key: "D",
          label: "转过身，用正前方那对清澈的大眼睛死死瞪住它",
          sub: "发动萨卡班甲鱼的精神威慑",
          outcome: "death",
          deathTitle: "眼神很清澈，肉质也很鲜美",
          deathBody: "你那双挤在鼻尖上方、像车头灯一样的呆萌大眼确实让掠食者愣了足足一秒——然后它迅速得出结论：这么蠢萌的猎物肯定很好抓。4.6 亿年后，赫尔辛基博物馆失去了一位顶流明星。"
        }
      ],
      r4AwakenPrompt: {
        kicker: "以静制动 · 甲胄共鸣！",
        title: "把这一击交给头盾",
        body: "房角石的喙已抵住你的头盾。现在点亮【骨质甲胄】，让最坚硬的一侧承受冲击。",
        btnLabel: "点亮【骨质甲胄】· 硬扛这一口"
      },
      r4AfterBlock: {
        scene: "ord_raid",
        kicker: "骨质甲胄立功！",
        title: "头盾扛住了房角石的撕咬",
        body: "咔的一声，头盾扛住了重咬。冲击让你失去 1 点生命。房角石松口转向，和五桨翼鲎一起袭击近旁的正形贝与海百合（各 −1.5 血）。\n\n受伤的邻居是房角石最容易捕到的猎物。现在可以边摄食边发动【种间竞争】，优先淘汰血量最低的邻居。挨打后，也有机会发动【似然竞争】。\n\n你重新游起时，沉重的头甲让身体微微下沉。眼下它救了你，未来这份重量也可能成为负担。",
        btnText: "开始第 4 回合行动"
      },
      r7CoolingWarning: {
        scene: "ord_iceage",
        kicker: "第 7 回合末 · 气候异变预警",
        title: "海水骤然变冷，海洋藻类开始减产！",
        body: "海水变冷，海平面开始后退。从第 8 回合起，所有食草动物捕食浮游微藻或绿藻只回复 0.5 血。\n\n正形贝和海百合也更难恢复。如果它们已经受伤，现在是切断房角石粮道的好时机。",
        btnText: "迎接第 8 回合"
      },
      r8IceAgeTwist: {
        scene: "ord_iceage",
        kicker: "第 8 回合 · 晚奥陶世大冰期爆发！",
        title: "它没有灭绝——它只是占领了陆地",
        body: "曾在浅海消失的原始苔藓，已经在潮湿的陆地上扩张。游戏中，它的种群值升到 10000。与此同时，海平面下降，大片浅海开始消失。\n\n【古生物科普】晚奥陶世，冈瓦纳大陆上发展出大型冰盖。研究者也在探讨早期陆生植物促进岩石风化、影响二氧化碳水平的可能性。\n\n冰期使海水退去，沿岸栖息地缩小。随后的气候回暖和海洋缺氧又对许多生物构成压力。这场危机是显生宙五大生物大灭绝中的第一场。\n\n【本关变化】五桨翼鲎撤入深水，房角石受寒 −2 血，食藻仅回复 0.5。冰期里，房角石每回合没吃到猎物就 −2.5 血。你及时防御时，即使受伤，它也吃不到你。",
        btnText: "在冰海中展开决战"
      },
      camerocerasExtinct: {
        scene: "ord_iceage",
        kicker: "历史节点 · 旧时代霸主落幕",
        title: "房角石耗尽了最后的储备",
        body: "正形贝和海百合相继消失。房角石再也找不到容易捕到的猎物，最终在饥荒中沉向海床。",
        btnText: "迎接演化结算"
      },
      camerocerasColdDeath: {
        scene: "ord_iceage",
        kicker: "奥陶纪 · 旧时代霸主落幕",
        title: "房角石没能熬过降温",
        body: "海水骤冷，已经虚弱的房角石没能活过这轮降温。这片浅海终于摆脱了它的威胁。",
        btnText: "迎接演化结算"
      },
      deathReasons: {
        noArmorMock: {
          kicker: "演化支系中断 · 甲胄白长了",
          title: "不懂得利用自己好不容易进化出的铠甲！",
          body: "第 2 回合，房角石的俯冲打伤了没及时防御的你。五桨翼鲎紧接着追了上来。\n\n再次受到捕食时，记得收拢身体，用骨质头盾挡住要害。"
        },
        camerocerasSurvived: {
          kicker: "演化目标未达成 · 第 12 回合末",
          title: "你熬过了冰期，但房角石也活了下来",
          body: "虽然你的种群坚持到了第 12 回合，但房角石依然在冰海里虎视眈眈——你没能趁第 4 回合重创邻居、以及第 8 回合大冰期与藻类减产的窗口切断它的食物链。\n\n无颌鱼赢不了正面硬拼：中期主动用【种间竞争】和【似然竞争】淘汰正形贝与海百合，后期靠【防御】逼房角石断粮饥饿，才能让它永不再对你构成威胁！"
        },
        starvation: {
          kicker: "演化支系中断 · 食物耗尽",
          title: "连续两回合未能摄食，种群在饥荒中消亡",
          body: "你连续两回合没有进食，开始因饥饿每回合损失 1 点生命。即使冰期食藻只回复 0.5 血，也能重置饥饿计数。"
        },
        freePlay: {
          kicker: "演化支系中断",
          title: "奥陶纪浅海带走了这支披甲血脉",
          body: "先靠摄食与繁殖稳住血线，遇袭时用骨甲防御。第 4 回合礁盘危机过后，再找机会淘汰正形贝和海百合。\n\n进了冰期，如果房角石找不到猎物，可以用防御让它每次扑击都空手而归。"
        }
      },
      victory: {
        kicker: "奥陶纪通关 · 霸主更迭",
        title: "祝贺！你让房角石永不再对你构成威胁",
        body: "你用骨质甲胄在礁盘上守住了种群，也终于摆脱了房角石的威胁。这条披甲血脉可以继续游向下一个时代。",
        upgradeFrom: "骨质甲胄 + 原始脊椎",
        upgradeTo: "初生颌",
        upgradeNote: "头甲帮你扛住了袭击，下一幕将带来新的取食方式。属于志留纪剧情的进化特征【初生颌】已解锁。",
        survivalLesson: "演化从不存在一成不变的万能公式：寒武纪的弱者靠忍让与繁殖活命，而奥陶纪的披甲者必须学会以甲御敌、借环境剧变淘汰竞争对手并切断霸主的粮道。",
        scienceTitle: "古生物科普 · 为什么“颌”的出现改写了脊椎动物的命运？",
        scienceBody: "萨卡班甲鱼是一种披甲无颌鱼。颌的出现，让一部分脊椎动物可以主动抓握、撕咬和处理食物，进而利用更多食物来源。\n\n颌与咽弓的演化密切相关。无颌鱼与有颌鱼属于演化树上的不同支系，游戏借换角串起了这些特征。"
      }
    }
  };

  global.ORDOVICIAN_PORTRAITS = ORDOVICIAN_PORTRAITS;
  global.ORDOVICIAN_LEVEL_2 = ORDOVICIAN_LEVEL_2;
})(window);
