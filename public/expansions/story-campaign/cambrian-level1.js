// ============================================================================
// 《竞生岛》单机剧情扩展包 · 第一关：寒武纪（澄江浅海）剧本与美术数据
// 路径：public/expansions/story-campaign/cambrian-level1.js
// ============================================================================

(function (global) {
  "use strict";

  function artUrl(filename) {
    return `/expansions/story-campaign/${filename}?v=2`;
  }

  const CAMBRIAN_PORTRAITS = {
    "昆明鱼": artUrl("portrait-myllokunmingia.webp"),
    "奇虾": artUrl("portrait-anomalocaris.webp"),
    "全齿虫": artUrl("portrait-omnidens.webp"),
    "太阳女神螺": artUrl("portrait-helcionella.webp"),
    "三叶虫": artUrl("portrait-trilobite.webp"),
    "原始寄生蠕虫": artUrl("portrait-tubeworm.webp"),
    "绿藻": artUrl("portrait-green-algae.webp"),
    "红藻": artUrl("portrait-red-algae.webp"),
    "蓝细菌": artUrl("portrait-cyanobacteria.webp")
  };

  const CAMBRIAN_LEVEL_1 = {
    id: "cambrian_1",
    era: "寒武纪",
    eraEn: "CAMBRIAN · 518 Ma",
    title: "第一关 · 寒武纪浅海：脊椎初生",
    chapterName: "寒武纪浅海",
    chapterSubtitle: "脊椎初生",
    maxRounds: 10,
    playerPid: 5,
    infinityHpValue: 999,
    art: {
      birth: artUrl("scene-birth-panorama.webp"),
      predators: artUrl("scene-predators.webp"),
      habitat: artUrl("scene-habitat.webp"),
      turbidity: artUrl("scene-turbidity-panorama.webp"),
      fossil: artUrl("scene-fossil.webp"),
      fish: artUrl("fish-sprite.webp")
    },

    // 9 角色初始配置（与本体固定行动顺位一致：寄生虫 → 食肉 → 食草 → 植物）
    roster: [
      {
        pid: 0, name: "原始寄生蠕虫", species: "原始寄生蠕虫", emoji: "🪱",
        role: "寄生虫", taxonomicGroup: "蠕虫", hp: 4,
        talent: "寒武纪早期寄生管虫；本关锁定寄生于非玩家宿主（三叶虫）",
        attributes: ["喜湿", "r策略"], finalHostId: 4
      },
      {
        pid: 1, name: "奇虾", species: "奇虾", emoji: "🦐",
        role: "食肉动物", taxonomicGroup: "节肢动物", hp: 4,
        talent: "寒武纪海洋霸主；擅长【潜行伏击】，对无硬壳目标具压倒性杀伤",
        attributes: ["耐热", "K策略"]
      },
      {
        pid: 2, name: "全齿虫", species: "全齿虫", emoji: "🐛",
        role: "食肉动物", taxonomicGroup: "泛节肢动物", hp: 4,
        talent: "巨型泛节肢掠食者；高频主动捕食浅海动物",
        attributes: ["喜湿", "K策略"]
      },
      {
        pid: 3, name: "太阳女神螺", species: "太阳女神螺", emoji: "🐚",
        role: "食草动物", taxonomicGroup: "软体动物", hp: 4,
        talent: "早期软体动物；未受伤时造贝壳抵御一次伤害，硬壳免疫海底浊流",
        attributes: ["喜湿", "r策略"]
      },
      {
        pid: 4, name: "三叶虫", species: "三叶虫", emoji: "🪲",
        role: "食草动物", taxonomicGroup: "节肢动物", hp: 4,
        talent: "寒武纪繁盛节肢动物；寒武纪每回合 +1，紧贴海床，依靠底栖习性与外骨骼抵御海底浊流",
        attributes: ["耐寒", "r策略"]
      },
      {
        pid: 5, name: "昆明鱼", species: "昆明鱼", emoji: "🐟",
        role: "食草动物", taxonomicGroup: "早期脊椎动物", hp: 4, isSelf: true,
        talent: "早期脊索动物；体长不足 3cm，无硬壳防御，依靠进化特征【脊索】求生",
        attributes: ["适应高氧", "r策略"],
        traits: [
          {
            id: "notochord",
            name: "脊索",
            desc: "体内柔韧的弹性支撑轴。第 4 回合浊流危机中可点亮冲出泥流；此后你学会了在危机降临时激活它以保命，面对潜行伏击的捕食者时受到的伤害会更小（降至 -2 血），通关后将直接进化升级为【原始脊椎】。"
          }
        ]
      },
      {
        pid: 6, name: "绿藻", species: "绿藻", emoji: "🌿",
        role: "植物", taxonomicGroup: "真核藻类", hp: 999, isInfiniteHp: true,
        talent: "永恒的海洋初级生产者；血量无穷大，永远无法被灭绝",
        attributes: ["喜湿", "r策略"]
      },
      {
        pid: 7, name: "红藻", species: "红藻", emoji: "🪸",
        role: "植物", taxonomicGroup: "真核藻类", hp: 999, isInfiniteHp: true,
        talent: "深浅海广布藻类；血量无穷大，永远无法被灭绝",
        attributes: ["耐寒", "r策略"]
      },
      {
        pid: 8, name: "蓝细菌", species: "蓝细菌", emoji: "🦠",
        role: "植物", taxonomicGroup: "原核藻类", hp: 999, isInfiniteHp: true,
        talent: "存在逾 30 亿年的地球生命基石；血量无穷大，永远无法被灭绝",
        attributes: ["适应高氧", "r策略"]
      }
    ],

    // 开场三屏故事动画台词
    introSlides: [
      {
        kicker: "单机剧情模式 · 难度提示",
        title: "先熟悉规则，再迎接真正的演化挑战",
        body: "提示：寒武纪与奥陶纪剧本较为简单，并且在这两关里，进化特征是直接赋予的而不是玩家亲自选择的，因此无需操心选错进化特征带来的后果；可让您快速熟悉单机模式的玩法；到了志留纪，难度会明显提升。",
        scene: "birth",
        btnText: "开启寒武纪旅程"
      },
      {
        kicker: "寒武纪 · 5.18 亿年前 · 澄江浅海",
        title: "你在寒武纪生命大爆发中诞生",
        body: "你的身份是一条身长不足 3 厘米的【昆明鱼】。虽然你没有利爪、没有硬壳，甚至还没有真正的脊椎，但作为澄江生物群的代表生命之一，你却是现代所有脊椎动物的祖先之一。",
        scene: "birth",
        btnText: "继续"
      },
      {
        kicker: "弱肉强食的澄江海洋",
        title: "强敌环伺，亦步亦趋",
        body: "此时你还非常弱小，面对奇虾、全齿虫等寒武纪巨型掠食者时，你毫无反抗能力。",
        scene: "predators",
        btnText: "继续"
      },
      {
        kicker: "弱肉强食的澄江海洋",
        title: "机会，还是陷阱？",
        body: "不要以为其他食草动物是你的伙伴，它们会想尽各种办法与你争夺生存资源；幸运的是，你确实有办法在竞争中削弱甚至淘汰它们——这可能是机会，也可能是陷阱。",
        scene: "predators",
        btnText: "唤醒底牌"
      },
      {
        kicker: "进化特征觉醒",
        title: "然而，演化史最终选择了你",
        body: "你要利用好身上最重要的进化特征——【脊索】，在自然之力和凶猛捕食的连环冲击下，存活满 10 个回合。",
        scene: "notochord_unlock",
        traitUnlock: { name: "脊索", subtitle: "已加入【进化特征】栏（与天赋、属性并列显示）" },
        btnText: "继续"
      },
      {
        kicker: "寒武纪生存规则",
        title: "浅海法则与行动边界",
        body: "请记住：菌藻类是世界上最简单却最顽强的生命之一，你永远无法使它们真正灭绝，它们的血量是无穷大（∞）。此外，因实力弱小且生命原始，你无法发动防御、绝地反击与心理战，仅能使用捕食、繁殖、种间竞争、兼性互利共生与似然竞争。",
        scene: "notochord_unlock",
        btnText: "潜入寒武纪浅海"
      }
    ],

    // 关键剧情与提示文案
    copy: {
      infAlgaeTip: "菌藻类是地球上最简单、却最顽强的生命基石。你永远无法使它们真正灭绝，因此它们的生命值是无穷大（∞）。",
      earlySymbiosisRefuse: "寒武纪浅海的资源争夺极为残酷，其他食草动物绝不会与竞争对手结盟——对方警惕地游开了。",
      earlySymbiosisModal: {
        scene: "habitat",
        kicker: "寒武纪生态提示",
        title: "寒武纪物种尚无结盟倾向",
        body: "在 5.18 亿年前的澄江浅海，菌藻类尚未演化出复杂的互利共生机制，而同生态位的食草邻居彼此间只有赤裸裸的资源争夺，绝不会与你结盟。\n\n请不必再向植物或食草动物反复发送共生申请——把宝贵的行动次数留给捕食菌藻与稳健繁殖吧（至于向食肉动物提议共生，那只会变成上门送餐）。",
        btnText: "明白了"
      },
      parasiteLockOn: "⚠ 【寄生锁定】你的种群持续繁盛（连续保持高血量），吸引了原始寄生蠕虫的注意！它执行宿主转换寄生到了你身上，此后每回合都将吸取你的生机（-0.5 血）！",
      r1Hint: "第 1 回合（自由选择）：点击「繁殖」或跳过进入主动操作（捕食菌藻 / 种间竞争 / 兼性互利共生）。",
      r2AmbushHit: {
        scene: "ambush",
        kicker: "第 2 回合 · 奇虾潜行伏击命中！",
        title: "无甲之躯遭到降维打击（-4 血）",
        body: "暗处骤然扑出的奇虾以巨型前肢将你重创！你的身体剧烈震颤，本回合已无力繁殖——快趁机吞食菌藻稳住生机，或借「似然竞争」将压力引向邻居！",
        btnText: "强忍剧痛，继续求生"
      },
      r2ShellNote: "全齿虫扑向太阳女神螺，却被对方坚硬的碳酸钙贝壳硬生生弹回！没有硬壳的你显得格外脆弱。",
      r3CrisisWarning: {
        scene: "crisis",
        kicker: "第 3 回合末 · 演化危机警告",
        title: "你的种群已滑落至崩溃边缘！",
        body: "经过奇虾的重创与太阳女神螺的竞争挤压，你的血量已岌岌可危。请注意保持自己的血量——如果这支微小而珍贵的脊索血脉在此断绝，地球的演化史也会由此改写。",
        btnText: "进入第 4 回合"
      },
      r4TurbidityIntro: {
        kicker: "第 4 回合 · 突发自然灾变",
        title: "海底浊流倾泻而下！",
        body: "风暴掀起的泥沙沿海床倾泻而下。你在浊流边缘看见了截然不同的命运：",
        encounters: [
          { species: "太阳女神螺", result: "幸免", body: "它贴住岩面，把柔软的身体缩进贝壳下，让裹挟砂砾的泥流从壳面滑过。" },
          { species: "三叶虫", result: "幸免", body: "它伏在海床的凹处，稳住身体；坚硬的外骨骼挡住了砂砾的擦撞。" },
          { species: "加拿大奇虾", result: "−3 血", body: "它在水中被急流卷翻，外骨骼挡住了一部分砂砾，但游泳叶和伸出的捕食附肢仍在翻滚中受创。" },
          { species: "全齿虫", result: "−3 血", body: "它试图抓住海床，却被冲离落脚处，裹在泥沙中撞上岩脊。" }
        ],
        choiceLead: "泥流已近在眼前。如果你的支系就此断绝，鱼类、两栖类、爬行类、哺乳类、乃至人类，或许都将不复存在；即使它们依然出现，也不再携带着你的血脉！\n\n危急关头，你决定："
      },
      r4Choices: [
        {
          key: "A",
          label: "把自己埋在沙子里",
          sub: "躲进海底泥沙，等待浊流过去",
          outcome: "death",
          deathTitle: "你被沙子淹没在演化的长河中",
          deathBody: "你以为钻进沙子就能避开风浪，却只是提前为自己选好了墓碑。滚滚浊流瞬间将海底封死——5 亿年后，古生物学家在澄江页岩里发现了保存完好的你，但脊椎动物的故事也在此戛然而止。"
        },
        {
          key: "B",
          label: "为避免受伤而放松下来，顺着水流漂流",
          sub: "节省体力，随波逐流",
          outcome: "death",
          deathTitle: "你被狂暴的暗流彻底吞没",
          deathBody: "面对高密度海底浊流，放弃抵抗等于交出命运。你松弛的身体瞬间被混乱的暗流扯入深海泥潭，连一丝挣扎的波纹都没能留下。"
        },
        {
          key: "C",
          label: "奋力游泳，强硬对抗暗流",
          sub: "以不到 3 厘米的身躯正面迎击泥流",
          outcome: "awaken"
        },
        {
          key: "D",
          label: "浊流？听起来很有营养",
          sub: "张开嘴，准备大快朵颐",
          outcome: "death",
          deathTitle: "你自己变成了海里的营养",
          deathBody: "你的好奇心与好胃口令人敬佩，只可惜这次被『消化』的是你。滚滚泥沙裹挟着你沉入黑暗海底，经由分解者之手，你光荣地变成了寒武纪海洋的营养。"
        }
      ],
      r4AwakenPrompt: {
        kicker: "绝境逆转 · 脊索响应！",
        title: "区区 3 厘米，竟敢直面海底浊流？",
        body: "就在泥沙合拢的刹那，你体内那根独一无二的柔韧骨轴骤然亮起！\n请立刻点击下方（或顶部栏）发光的【脊索】图标，激发肌节高速摆尾！",
        btnLabel: "点亮【脊索】· 高速摆尾冲出浊流"
      },
      r4AfterDodge: {
        scene: "recovery",
        kicker: "脊索闪避成功！",
        title: "你在泥沙合拢前撕开了生路",
        body: "脊索像一张拉满的弹性长弓骤然回弹，带动全身肌节爆发出远超同代生物的冲刺推力，让你安然冲出浊流边缘！\n\n你第一次认识到背后的这根脊索蕴藏着巨大潜力，并且学会了在危机降临时激活它以保命。你的爆发力在同时代生物中处于前列，因此，在接下来的第 5–10 回合里，当你面对潜行伏击的捕食者时，你受到的伤害会更小（仅 -2 血，而非 -3 或 -4 血）。\n\n遭到重创的奇虾与全齿虫被迫停止追击，本回合双双选择了【繁殖】休整。趁现在喘一口气，准备迎接自由生存博弈吧！",
        btnText: "开始第 4 回合行动"
      },
      r5AmbushGrowth: {
        scene: "notochord_unlock",
        kicker: "脊索爆发 · 潜力触顶",
        title: "你扛住了霸主的偷袭，却也触到了脊索的上限",
        body: "面对奇虾再度袭来的潜行伏击，你不再像第 2 回合那样束手无策——背后的脊索瞬间绷紧回弹，硬生生为你卸去了致命冲击！\n\n从初生时的险些折戟，到如今能在顶级掠食者的偷袭下稳住生机，你已经将这根柔韧脊索的潜力发掘到了上限。但它终究只是一根尚未骨化的支撑轴：面对越来越凶险的海洋演替，你仍然需要更强、更坚固的进化特征，才能在未来的竞争中真正取得优势。",
        btnText: "咬牙撑到最后"
      },
      r5FreePlayBanner: "第 5 回合 · 自由生存开启！你已学会借【脊索】爆发卸力，面对潜行伏击时仅受 -2 血伤害。稳健繁殖与摄食菌藻，撑完第 10 回合即获胜！",
      deathReasons: {
        r2Trap: {
          kicker: "演化支系中断 · 第 2 回合",
          title: "开场就说过——那可能是陷阱，你还真踩了！",
          body: "身长不到 3 厘米、浑身上下连块像样的硬壳都没有，开局第一回合就敢冲上去找带壳邻居单挑，这份勇气连奇虾都忍不住为你鼓掌——然后顺手一巴掌把你拍进了澄江页岩。\n\n自然选择向来专治各种不服：弱小者开局先吃菌藻、搞繁殖稳住血线，活下来才有资格谈竞争！"
        },
        r2Default: {
          kicker: "演化支系中断 · 第 2 回合",
          title: "顶级掠食者的突袭终结了这一支系",
          body: "没有硬壳保护的昆明鱼无法硬扛奇虾的潜行伏击。记住：菌藻是无穷尽的能量来源，开局先通过捕食菌藻或繁殖拉高种群韧性，才能熬过第一波致命冲击。"
        },
        r3Trap: {
          kicker: "演化支系中断 · 第 3 回合",
          title: "刚挨完奇虾一顿毒打，居然还敢找邻居约架？",
          body: "第 2 回合刚被奇虾拍得七荤八素，转头就顶着残血冲去跟邻居拼刺刀——暗流里的奇虾都看呆了，只好贴心地再补上一记致命追击，送你提前入驻古生物博物馆。\n\n记住：在寒武纪，先干饭和繁殖保命，比逞一时之勇管用得多！"
        },
        predatorSymbiosis: {
          kicker: "演化支系中断 · 跨物种外交翻车",
          title: "它们同意了——然后顺手把你当成了加餐",
          body: "为顶级捕食者清理碎屑以换取不被捕食的特权？抱歉，寒武纪的掠食者没有那么高的智力，却有相当好的胃口。\n\n它们热情地招呼你游近谈「兼性互利共生」，只是想把你骗过去直接吃掉。恭喜你用不到 3 厘米的身躯，完成了地球历史上最早的一次上门送餐服务。"
        },
        r3Competition: {
          kicker: "演化支系中断 · 第 3 回合",
          title: "重创之后未及时止血，种群彻底溃散",
          body: "第 2 回合遭遇伏击重创后，如果你没有第一时间吞食菌藻稳住血线，就会在邻居的生态位挤压中黯然退场。活下来，才有资格谈竞争！"
        },
        starvation: {
          kicker: "演化支系中断 · 能量枯竭",
          title: "连续两回合未能摄食，种群在饥饿中消亡",
          body: "在竞争激烈的寒武纪浅海，无论是食肉动物还是食草动物，连续 2 个回合未能成功捕食都会因能量枯竭损失 1 点生命。\n\n海洋里遍布无穷无尽的菌藻，别让饥饿替掠食者收尾——保持摄食与繁殖的稳定节奏，再试一次！"
        },
        freePlay: {
          kicker: "演化支系中断",
          title: "寒武纪的浪潮带走了这一支系",
          body: "寒武纪海洋里，绝大多数早期演化实验都悄无声息地落幕了。记住：你不是靠蛮力赢下这片海洋的——合理利用无穷尽的菌藻补给与繁殖节奏，并用似然竞争分担火力，再试一次！"
        }
      },
      victory: {
        kicker: "寒武纪通关 · 浅海存续",
        title: "祝贺！你挺过了自然灾变与超级捕食者的联合冲击",
        body: "在奇虾、全齿虫的围猎与海底浊流的双重考验下，你以不到 3 厘米的身躯守住了生命的火种，让脊椎动物的血脉成功延续。",
        upgradeFrom: "脊索",
        upgradeTo: "原始脊椎",
        upgradeNote: "历经数百万年的自然选择，你背部的软骨结构开始逐步包裹脊索与脆弱的神经索，【脊索】正式进化升级为【原始脊椎】！从此，你成为了真正的早期脊椎动物。",
        survivalLesson: "身为r策略者的你，终于意识到了一条属于弱者的生存法则：频繁进行种间竞争、与强大的掠食者硬碰硬会使你快速走向灭亡，而积极繁殖、多多捕食海洋里无穷无尽的菌藻才是繁衍生息之道。",
        scienceTitle: "古生物科普 · 为什么「脊椎」改变了地球的命运？",
        scienceBody: "相比节肢动物受限于蜕壳与重量的外骨骼，内生骨骼（从柔韧的脊索演化为分节的脊椎）既严密保护了中枢神经系统，又为强健的肌肉提供了更高效的杠杆支点，使动物能够突破体型天花板、实现高速游动与敏捷转向。正是这根小小的骨轴，在未来五亿年里撑起了鱼类冲出海洋、爬行动物征服大陆、鸟类飞向蓝天，以及人类直立行走的壮阔史诗。"
      }
    }
  };

  global.CAMBRIAN_PORTRAITS = CAMBRIAN_PORTRAITS;
  global.CAMBRIAN_LEVEL_1 = CAMBRIAN_LEVEL_1;
})(window);
