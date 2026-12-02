// ============================================================================
// 《竞生岛》单机剧情扩展包 第七关（蜥形纲线）：三叠纪 剧本与美术数据
// 路径：public/expansions/story-campaign/triassic-sauropsid-level7b.js
// ============================================================================

(function (global) {
  "use strict";

  function artUrl(filename) {
    return `/expansions/story-campaign/${filename}?v=1`;
  }

  const TRIASSIC_SAUROPSID_PORTRAITS = {
    "三叠纪古螨": artUrl("portrait-carb-mite.webp"),
    "犬颌兽": artUrl("portrait-cynognathus.webp"),
    "波斯特鳄": artUrl("portrait-postosuchus.webp"),
    "派克鳄": artUrl("portrait-euparkeria.webp"),
    "始盗龙": artUrl("portrait-eoraptor.webp"),
    "腔骨龙": artUrl("portrait-coelophysis.webp"),
    "水龙兽": artUrl("portrait-lystrosaurus.webp"),
    "板龙": artUrl("portrait-plateosaurus.webp"),
    "喙头龙": artUrl("portrait-hyperodapedon.webp"),
    "三尖叉齿兽": artUrl("portrait-thrinaxodon.webp"),
    "摩尔根兽": artUrl("portrait-morganucodon.webp"),
    "沃尔茨杉": artUrl("portrait-walchia.webp"),
    "本内苏铁": artUrl("portrait-cycad.webp"),
    "三叠纪真蕨": artUrl("portrait-triassic-fern.webp")
  };

  const MAX_ROUNDS = 28;

  const TRIASSIC_SAUROPSID_LEVEL = {
    id: "triassic_sauropsid",
    branch: "sauropsid",
    era: "三叠纪",
    eraEn: "TRIASSIC 252–201 Ma",
    copy: { deathReasons: {}, infAlgaeTip: "", parasiteLockOn: "" },
    title: "第七关 三叠纪蜥形纲线：双足黎明",
    chapterName: "三叠纪荒原 · 蜥形纲线",
    chapterSubtitle: "双足黎明",
    maxRounds: MAX_ROUNDS,
    playerPid: 2,
    goalShort: "累计捕食三次或击败犬颌兽，在早三叠世站稳脚跟",
    art: {
      birth: artUrl("scene-tri-pangaea-day.webp"),
      day: artUrl("scene-tri-pangaea-day.webp"),
      night: artUrl("scene-tri-night.webp"),
      carnian: artUrl("fx-tri-carnian-pluvial-plate.webp"),
      winter: artUrl("fx-tri-camp-winter-plate.webp"),
      dawn: artUrl("fx-tri-bipedal-dawn-plate.webp"),
      fossil: artUrl("scene-tri-fossil.webp")
    },

    roster: [
      {
        pid: 0,
        name: "三叠纪古螨",
        species: "三叠纪古螨",
        emoji: "🕷️",
        role: "寄生虫",
        roleId: "parasite",
        taxonomicGroup: "节肢动物",
        hp: 4,
        talent: "三叠纪陆生寄生螨类，长期锁定同一终宿主吸取体液",
        attributes: ["喜干"],
        finalHostId: 3
      },
      {
        pid: 1,
        name: "犬颌兽",
        species: "犬颌兽",
        emoji: "🐺",
        role: "食肉动物",
        roleId: "carnivore",
        taxonomicGroup: "合弓纲",
        hp: 5,
        talent: "早三叠世残存的大型肉食合弓纲，正试图夺回盘古大陆的主导权",
        attributes: ["喜干"]
      },
      {
        pid: 2,
        name: "派克鳄",
        species: "派克鳄",
        emoji: "🦎",
        role: "食肉动物",
        roleId: "carnivore",
        taxonomicGroup: "主龙形类",
        hp: 4,
        isSelf: true,
        talent: "由古鳄演化而来的敏捷主龙形类，完整继承二叠纪留存的全部特征",
        attributes: ["喜干"],
        traits: [
          { id: "spine", name: "脊椎", desc: "结实的骨质脊柱，支撑陆地躯体活动。" },
          { id: "primitive_jaw", name: "初生颌", desc: "可张合的上下颌结构，支持主动捕食。" },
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
          { id: "diapsid_fenestra", name: "双颞颥孔", desc: "眼眶后方上下两对颞颥孔，令头骨轻盈而灵活。" },
          { id: "uric_acid_excretion", name: "尿酸排泄", desc: "以半固态尿酸排出含氮废物，显著节约体内水分。" },
          { id: "proto_erect_gait", name: "轻颅直立步态", desc: "优化后肢踝关节受力角度，提升奔跑与转向效率。" },
          { id: "proto_air_sacs", name: "单向气囊呼吸", desc: "肺部末端分化出辅助气囊，实现单向高效换气。" }
        ]
      },
      {
        pid: 3,
        name: "水龙兽",
        species: "水龙兽",
        emoji: "🐗",
        role: "食草动物",
        roleId: "herbivore",
        taxonomicGroup: "合弓纲",
        hp: 4.5,
        size: "large",
        talent: "早三叠世繁盛的灾后二齿兽类，每两回合可繁殖一次",
        attributes: ["喜干"]
      },
      {
        pid: 4,
        name: "喙头龙",
        species: "喙头龙",
        emoji: "🦎",
        role: "食草动物",
        roleId: "herbivore",
        taxonomicGroup: "蜥形纲",
        hp: 4.5,
        size: "large",
        talent: "拥有弯钩状角质喙的三叠纪植食爬行动物",
        attributes: ["喜干"]
      },
      {
        pid: 5,
        name: "三尖叉齿兽",
        species: "三尖叉齿兽",
        emoji: "🦊",
        role: "食草动物",
        roleId: "herbivore",
        taxonomicGroup: "合弓纲",
        hp: 4,
        size: "small",
        burrowEvade: true,
        talent: "警觉的穴居小型犬齿兽，遭遇捕食时有额外四分之一概率迅速钻穴避伤",
        attributes: ["耐寒"]
      },
      {
        pid: 6,
        name: "沃尔茨杉",
        species: "沃尔茨杉",
        emoji: "🌲",
        role: "植物",
        roleId: "plant",
        taxonomicGroup: "裸子植物",
        hp: 9,
        maxPlantHp: 9,
        tall: true,
        talent: "三叠纪内陆高大繁盛的松柏类裸子植物",
        attributes: ["喜干"]
      },
      {
        pid: 7,
        name: "本内苏铁",
        species: "本内苏铁",
        emoji: "🌴",
        role: "植物",
        roleId: "plant",
        taxonomicGroup: "裸子植物",
        hp: 8,
        maxPlantHp: 8,
        tall: false,
        talent: "枝叶丰茂的古老苏铁类裸子植物",
        attributes: ["喜干"]
      },
      {
        pid: 8,
        name: "三叠纪真蕨",
        species: "三叠纪真蕨",
        emoji: "🌿",
        role: "植物",
        roleId: "plant",
        taxonomicGroup: "蕨类植物",
        hp: 8,
        maxPlantHp: 8,
        tall: false,
        talent: "沿河谷湿润岩缝生长的三叠纪真蕨植物",
        attributes: ["喜湿"]
      }
    ],

    replacements: {
      postosuchus: {
        name: "波斯特鳄",
        species: "波斯特鳄",
        emoji: "🐊",
        role: "食肉动物",
        roleId: "carnivore",
        taxonomicGroup: "伪鳄类",
        hp: 6,
        talent: "中晚三叠世陆地霸主，身披骨甲且纯肉食压迫力强盛；晚三叠世寒流下回血受限但仍盘踞内陆",
        attributes: ["喜干"]
      },
      plateosaurus: {
        name: "板龙",
        species: "板龙",
        emoji: "🦕",
        role: "食草动物",
        roleId: "herbivore",
        taxonomicGroup: "早期恐龙",
        hp: 5,
        size: "large",
        talent: "晚三叠世兴起的植食蜥脚形类恐龙，代表你的支系向高大植食生态位辐射",
        attributes: ["耐寒"]
      },
      morganucodon: {
        name: "摩尔根兽",
        species: "摩尔根兽",
        emoji: "🐭",
        role: "食草动物",
        roleId: "herbivore",
        taxonomicGroup: "哺乳形类",
        hp: 4.5,
        size: "small",
        burrowEvade: true,
        talent: "演化出绒毛与穴居习性的夜间小兽，极度警觉且能稳健熬过暴雨与寒潮",
        attributes: ["耐寒"]
      }
    },

    introSlides: [
      {
        kicker: "三叠纪 约两亿五千万年前 盘古大陆",
        title: "主龙形类的起跑线",
        body: "焦土之上生机重燃，你从熬过灾变的古鳄演化为轻盈敏捷的派克鳄。空荡的早三叠世荒原看似触手可及，但真正决定未来亿年陆地归属的角逐才刚刚鸣枪。",
        scene: "tri_day",
        btnText: "继续"
      },
      {
        kicker: "群雄并起 盘古内陆",
        title: "同宗分流与石缝微影",
        body: "残存的合弓纲犬颌兽正试图夺回昔日王座，石缝间还藏着警觉穴居的三尖叉齿兽；而在你同属主龙的亲族之中，一支身披重甲的力量也在悄然蓄势。",
        scene: "tri_day",
        btnText: "继续"
      },
      {
        kicker: "第一阶段目标",
        title: "在早中三叠世站稳脚跟",
        body: "当前阶段目标：累计成功捕食三次，或击败早三叠世对手犬颌兽，为你的支系争得一席之地。注意石缝间的三尖叉齿兽格外警觉，被捕食时有额外四分之一概率迅速钻穴避伤。",
        scene: "tri_day",
        btnText: "开启三叠纪征程"
      }
    ],

    // 四道四选一选择题：选项仅描述生物学事实，选后下一页展示游戏机制
    // 正确答案：Q1 = C, Q2 = D, Q3 = C, Q4 = B
    choices: {
      q1: {
        key: "q1",
        round: 6,
        cpKey: "choice1",
        cpLabel: "回到第一次演化抉择（第 6 回合）",
        kicker: "第一次演化抉择 第 6 回合",
        title: "强敌压境：步态与骨盆重塑",
        prompt: "体格强壮的波斯特鳄接管了这片荒原，传统贴地爬行的步态让你在抢食与周旋中捉襟见肘。你决定如何改造四肢与骨盆构型？",
        correctKey: "C",
        options: [
          {
            key: "A",
            traitId: "sau_q1_A",
            name: "柱状直立四足",
            bioDesc: "髋臼向下偏转覆盖股骨头，将四肢垂直收拢至躯干下方并加粗腿骨，形成稳固厚重的四足支撑架。",
            mechTitle: "你获得了【柱状直立四足】",
            mechBody: "你的四足支撑力大幅增强，正面冲撞更为稳固。\n\n游戏机制：遭遇其他食肉动物主动发起的种间竞争时，自身扣血减少 0.5 点。",
            scienceTitle: "古生物科普 柱状直立步态",
            scienceBody: "以波斯特鳄为代表的劳氏鳄类演化出了独特的柱状直立四足步态，在中晚三叠世占据绝对优势，但与波斯特鳄路线完全重叠的支系在晚三叠世面临同一套淘汰压力。"
          },
          {
            key: "B",
            traitId: "sau_q1_B",
            name: "侧扁桨尾与长吻",
            bioDesc: "拉长吻部并布满锥形尖齿，同时将尾椎改造为侧扁桨状，转向河湖浅滩以高速游动与水岸突袭为主。",
            mechTitle: "你获得了【侧扁桨尾与长吻】",
            mechBody: "你成为河岸浅滩的伏击好手，捕猎容错率提升。\n\n游戏机制：捕食食草动物遭遇对方防御成功时，仍可擦伤 0.5 点血量并免计一次饥饿。",
            scienceTitle: "古生物科普 植龙类",
            scienceBody: "晚三叠世的植龙类虽然长相酷似现代鳄鱼，却是独立演化出水栖习性的主龙支系，在三叠纪末的水体剧变中未能延续至侏罗纪。"
          },
          {
            key: "C",
            traitId: "sau_q1_C",
            name: "穿孔髋臼与双足直立",
            bioDesc: "骨盆髋臼演化为贯通的孔洞，股骨头向内折曲并垂直嵌入其中，彻底解放前肢并转为以长尾平衡的双足奔跑姿态。",
            mechTitle: "你获得了【穿孔髋臼与双足直立】",
            mechBody: "你的行动步态迎来跨越式突破，灵活度与追猎稳定性大幅提高。\n\n游戏机制：面对波斯特鳄压迫性突袭时受伤减少 0.5 点，且连续两次捕食未中后第三次必中。",
            scienceTitle: "古生物科普 恐龙的解剖学钥匙",
            scienceBody: "贯通开放的穿孔髋臼是恐龙区别于其他主龙类的核心解剖特征，赋予了早期恐龙敏捷的双足奔跑能力与前肢抓握空间。"
          },
          {
            key: "D",
            traitId: "sau_q1_D",
            name: "肋骨延展滑翔膜",
            bioDesc: "躯干两侧肋骨向外延展撑起轻薄皮膜，借助岩壁与高大松柏树干进行短距离滑翔以避开地面追逐。",
            mechTitle: "你获得了【肋骨延展滑翔膜】",
            mechBody: "你在高地与林冠间拥有了立体脱身通道。\n\n游戏机制：遭遇其他食肉动物主动追击或种间竞争时，有百分之二十五的概率直接脱离免受伤害。",
            scienceTitle: "古生物科普 三叠纪滑翔爬虫",
            scienceBody: "三叠纪曾出现过孔耐蜥与长鳞龙等滑翔爬行动物，但在林冠与气候剧烈震荡的晚三叠世，这类特化构型难以撑起陆地生态位扩张。"
          }
        ]
      },
      q2: {
        key: "q2",
        round: 10,
        cpKey: "choice2",
        cpLabel: "回到第二次演化抉择（第 10 回合）",
        kicker: "第二次演化抉择 第 10 回合",
        title: "暴雨洗牌：齿列与摄食策略",
        prompt: "连绵暴雨冲垮了干热荒原，原本遍地的水龙兽与喙头龙迅速减少，四周唯有松柏、苏铁与真蕨欣欣向荣。面对猎物紧缺，你决定如何调整齿列与摄食方式？",
        correctKey: "D",
        options: [
          {
            key: "A",
            traitId: "sau_q2_A",
            name: "宽扁角质喙与植食磨面",
            bioDesc: "吻部前段演化出坚硬弯曲的角质喙，后排牙齿排列成密集研磨板，专门剪断并咀嚼蕨类与低矮苏铁。",
            mechTitle: "你获得了【宽扁角质喙与植食磨面】",
            mechBody: "你转向以丰茂的陆生植物为稳定食源。\n\n游戏机制：主动操作栏新增啃食植物选项，每次回复 1 点血量并重置饥饿，目标植物减少 1 点血量；同时不再能发动潜行伏击。",
            scienceTitle: "古生物科普 喙头龙的兴衰",
            scienceBody: "喙头龙类曾凭借坚硬的角质喙在中晚三叠世繁盛一时，但单一的植物食谱与缺乏竞争威慑力的体型使其在晚三叠世末期迅速退场。"
          },
          {
            key: "B",
            traitId: "sau_q2_B",
            name: "细密锯齿裂肉齿",
            bioDesc: "将全口牙齿打磨为向后弯曲的扁平锯齿刃，强化单次撕咬切割肌肉的效率，专注于猎杀活动脊椎动物。",
            mechTitle: "你获得了【细密锯齿裂肉齿】",
            mechBody: "你的肉食杀伤力进一步提升，每一次命中都更具威胁。\n\n游戏机制：捕食食草动物成功命中时，额外令目标损失 0.5 点血量。",
            scienceTitle: "古生物科普 纯肉食特化的风险",
            scienceBody: "完全依赖肉食的掠食者在猎物充沛时效率出众，但在卡尼期暴雨等生态动荡期，猎物一旦断档便会立刻陷入与顶级霸主正面抢食的困境。"
          },
          {
            key: "C",
            traitId: "sau_q2_C",
            name: "低耗静候与长周期耐饥",
            bioDesc: "大幅压低日常基础代谢率与心率，在灌丛间长时间静止埋伏，将单次进食后的能量维持周期明显拉长。",
            mechTitle: "你获得了【低耗静候与长周期耐饥】",
            mechBody: "你变得极其耐饿，能从容等待难得的捕猎机会。\n\n游戏机制：饥饿扣血门槛由连续两回合未进食放宽至连续三回合未进食。",
            scienceTitle: "古生物科普 伏击耐饥策略",
            scienceBody: "低代谢耐饥是现代鳄鱼延续至今的法宝，但它决定了动物只能守在有限的水岸伏击位，难以在陆地高能耗竞争中压倒对手。"
          },
          {
            key: "D",
            traitId: "sau_q2_D",
            name: "杂食齿列与弹性食谱",
            bioDesc: "口腔前部保留锋利弯曲的撕肉锯齿，后部则长出边缘带齿的叶状颊齿，使同一张嘴既能猎食小动物，又能采食嫩枝与种子。",
            mechTitle: "你演化为始盗龙，获得【杂食齿列与弹性食谱】",
            mechBody: "你跨出了恐龙辐射的关键一步，以始盗龙之姿在暴雨后的林地间游刃有余。\n\n游戏机制：除常规捕食食草动物外，主动操作栏新增啃食存活植物选项，每次自身回复 0.5 点血量并重置饥饿计数，目标植物减少 0.5 点血量。",
            scienceTitle: "古生物科普 始盗龙的异型齿",
            scienceBody: "生活于约两亿三千万年前的始盗龙是已知最早的恐龙之一。它口中同时拥有肉食锯齿与植食叶状齿，这种弹性杂食能力为早期恐龙熬过生态动荡提供了关键缓冲。"
          }
        ]
      },
      q3: {
        key: "q3",
        round: 15,
        cpKey: "choice3",
        cpLabel: "回到第三次演化抉择（第 15 回合）",
        kicker: "第三次演化抉择 第 15 回合",
        title: "季风重返：骨骼与耐力进阶",
        prompt: "卡尼期暴雨退去，干凉季风重回大陆，体格渐大的板龙成为荒原新客。为了在接下来的长期角逐中蓄积优势，你决定如何进一步改造骨骼与体能？",
        correctKey: "C",
        options: [
          {
            key: "A",
            traitId: "sau_q3_A",
            name: "厚重皮内骨甲",
            bioDesc: "真皮层沿背部与颈侧骨化出连片坚硬鳞甲，为躯干和要害部位提供厚实的物理护盾。",
            mechTitle: "你获得了【厚重皮内骨甲】",
            mechBody: "你的体表覆上了坚固护甲，抗击打能力明显增强。\n\n游戏机制：受到任意动物捕食或种间竞争伤害时，有百分之五十的概率减伤 0.5 点。",
            scienceTitle: "古生物科普 坚蜥类与重甲化",
            scienceBody: "三叠纪的坚蜥类与部分伪鳄类通过全身骨甲强化防御，但沉重的装甲拖慢了长距离奔袭速度，也增加了骨骼维护能耗。"
          },
          {
            key: "B",
            traitId: "sau_q3_B",
            name: "修长颈椎与高位采食",
            bioDesc: "颈部椎骨逐节拉长并搭配轻盈小头，便于轻松够及高大松柏树冠嫩叶并扩大四周警戒视野。",
            mechTitle: "你获得了【修长颈椎与高位采食】",
            mechBody: "你能从容采食高大裸子植物的丰富嫩枝。\n\n游戏机制：啃食高大裸子植物沃尔茨杉时，自身回复量提升至 1 点血量。",
            scienceTitle: "古生物科普 蜥脚形类分流",
            scienceBody: "早期恐龙在晚三叠世迅速分化出长颈植食的蜥脚形类与轻捷捕猎的兽脚类；专注高位采食虽能稳健发育，却缺少正面击退顶级掠食者的攻击构造。"
          },
          {
            key: "C",
            traitId: "sau_q3_C",
            name: "中空含气骨骼",
            bioDesc: "四肢长骨与脊椎内部演化出蜂窝状中空气腔，直接与肺部气囊系统相连，在减轻骨架重量的同时大幅提升氧气输送与长途耐力。",
            mechTitle: "你获得了【中空含气骨骼】",
            mechBody: "你的骨骼既轻巧又充满韧性，持续奔袭与恢复效率跃上新台阶。\n\n游戏机制：每次成功捕食食草动物或啃食存活植物后，若当前血量不超过 4 点，有百分之五十的概率额外回复 0.5 点血量。",
            scienceTitle: "古生物科普 骨骼气腔化",
            scienceBody: "中空含气骨骼是兽脚类恐龙与现代鸟类一脉相承的标志性结构，它不仅减轻体重，还把呼吸气囊延伸进骨骼深处，支撑起持久的高代谢耐力。"
          },
          {
            key: "D",
            traitId: "sau_q3_D",
            name: "皮下储能脂肪层",
            bioDesc: "加快躯体增重并在皮下与尾根囤积厚实脂肪层，以充沛的能量储备平稳度过季节性食物波动。",
            mechTitle: "你获得了【皮下储能脂肪层】",
            mechBody: "你的能量缓冲更为厚实，休养生息的效率更高。\n\n游戏机制：发动繁殖后，下回合开始时的血量回复量额外增加 0.5 点。",
            scienceTitle: "古生物科普 脂肪储能的权衡",
            scienceBody: "单纯依赖脂肪囤积虽能缓冲短暂饥荒，却会增加陆地追逐负担，在面对高频对抗时难以兼顾灵活机动。"
          }
        ]
      },
      q4: {
        key: "q4",
        round: 21,
        cpKey: "choice4",
        cpLabel: "回到第四次演化抉择（血线反超节点）",
        kicker: "第四次演化抉择 血线反超解锁",
        title: "寒风骤起：终局决战的最后一块拼图",
        prompt: "你的血量终于压过了不可一世的波斯特鳄。与此同时，荒原上骤然刮起刺骨寒风，决定盘古内陆归属的正面角逐近在眼前。你决定以哪项最终演化迎接对抗？",
        correctKey: "B",
        options: [
          {
            key: "A",
            traitId: "sau_q4_A",
            name: "致密颅骨与强力颌肌",
            bioDesc: "加厚颅顶骨壁与下颌骨密度，强化正面撕咬与领地冲撞时的瞬间爆发力。",
            mechTitle: "你获得了【致密颅骨与强力颌肌】",
            mechBody: "你的正面爆发力进一步加强。\n\n游戏机制：主动发起种间竞争若掷出 5 或 6 点，额外令对手减少 0.5 点血量。",
            scienceTitle: "古生物科普 寒潮中的无羽困境",
            scienceBody: "缺乏体表隔热层的陆生掠食者在火山寒潮中会持续流失体温，单纯强化颅骨爆发力难以支撑连续多回合的严寒拉锯战。"
          },
          {
            key: "B",
            traitId: "sau_q4_B",
            name: "原始丝状羽与高速奔袭",
            bioDesc: "体表角质鳞片分化出细密蓬松的原始丝状羽毛，在体表锁住温暖空气层，使你在严寒中依然维持轻盈双足的高速奔袭与充沛体温。",
            mechTitle: "你演化为腔骨龙，获得【原始丝状羽与高速奔袭】",
            mechBody: "你褪去了旧的【角质鳞片】，披上了抵御霜雪的原始丝状羽，攻守之势就此逆转。\n\n游戏机制：完全免疫晚三叠世寒潮扣血；且你主动向波斯特鳄发起种间竞争时，无论胜平负，自身战损均减少 0.5 点（胜免伤、平减 0.5、负减 1.0）。",
            scienceTitle: "古生物科普 羽毛先于飞行与火山冬天",
            scienceBody: "近年古生物学研究指出，原始丝状羽毛早在三叠纪恐龙祖先体内便已出现，最初功能并非飞行而是保温。正是这层隔热羽衣，帮助早期恐龙扛过了三叠纪末的火山冬天并接管地球。"
          },
          {
            key: "C",
            traitId: "sau_q4_C",
            name: "背风岩穴集群冬眠",
            bioDesc: "每逢强寒流降临便退往背风岩穴紧靠取暖并进入深度休眠，最大限度压低能耗保存族群元气。",
            mechTitle: "你获得了【背风岩穴集群冬眠】",
            mechBody: "你掌握了在寒潮中静卧避险的本领。\n\n游戏机制：寒潮阶段若选择直接结束本回合不进行主动攻击，可免受本回合寒潮扣血并回复 0.5 点血量。",
            scienceTitle: "古生物科普 避寒与领地让渡",
            scienceBody: "面对严寒选择蛰伏休眠虽然能保住部分个体，却意味着在关键的生态位争夺期主动退出舞台。"
          },
          {
            key: "D",
            traitId: "sau_q4_D",
            name: "大眼眶晨昏微光视觉",
            bioDesc: "扩大眼眶与视网膜感光细胞密度，将活动高峰调整至光线微弱的清晨与黄昏，以错开正午与大型对手的正面摩擦。",
            mechTitle: "你获得了【大眼眶晨昏微光视觉】",
            mechBody: "你在微光时段行动更为敏锐，善于避开正面冲突。\n\n游戏机制：遭遇其他食肉动物主动发起的种间竞争时，有百分之五十的概率直接避开不受伤害。",
            scienceTitle: "古生物科普 晨昏避战策略",
            scienceBody: "错开活动时段可以减少被压制的风险，但无法将盘踞内陆的伪鳄霸主赶出领地，也难以开启恐龙对白昼陆地的全面接管。"
          }
        ]
      }
    },

    storyEvents: {
      postosuchusDebut: {
        kicker: "强敌降临 第 6 回合",
        title: "犬颌兽退场，伪鳄霸主波斯特鳄登场",
        body: "早三叠世的犬颌兽已退出荒原，你同属主龙的庞大远亲波斯特鳄迈着稳健的直立四足踏入领地。它身披厚重骨甲，在早中三叠世拥有极强的正面竞争压迫力。\n\n请先稳健发育、审慎选择演化方向，切莫在时机未到前盲目硬拼。",
        scene: "tri_day",
        scienceTitle: "古生物科普 主龙类的双雄分流",
        scienceBody: "进入三叠纪后，主龙类分化为两大支系：一支是伪鳄类，衍生出波斯特鳄与现代鳄鱼；另一支则是鸟颈类主龙，孕育出翼龙、恐龙与现代鸟类。",
        btnText: "迎接第一次抉择"
      },
      carnianPluvial: {
        kicker: "两亿三千四百万年前 重大地质事件",
        title: "卡尼期洪积事件：荒原化作雨林泥泽",
        body: "天幕低垂，倾盆暴雨连绵不绝。干热荒原被迅速淹没，依赖干旱河谷的水龙兽与喙头龙状态急转直下，猎物愈发稀缺；唯有沃尔茨杉、本内苏铁与真蕨在雨幕中拔节疯长。\n\n雨季阶段目标：稳住血线熬过暴雨，并借助新的摄食策略度过猎物断档。",
        scene: "tri_carnian",
        scienceTitle: "古生物科普 卡尼期暴雨与恐龙崛起",
        scienceBody: "卡尼期洪积事件是一次全球性的湿润气候剧变。化石记录显示，正是在这场持续百万年的暴雨之后，早期恐龙的多样性与种群数量迎来了第一次爆发式跃升。",
        btnText: "直面雨季洗牌"
      },
      lateTriassicSurpass: {
        kicker: "第三阶段目标 第 14 回合",
        title: "雨歇风凉，蓄势反超波斯特鳄",
        body: "连绵暴雨终于退去，高大的植食恐龙板龙步入荒原，石缝间的三尖叉齿兽也悄然演化为更加警觉的摩尔根兽。干凉季风之下，纯肉食的波斯特鳄状态开始起伏，不再像早中三叠世那样不可撼动。\n\n当前阶段目标：在第 21 回合结束前，达成连续两回合结束时自身血量严格高于波斯特鳄。一旦达成，你将解锁三叠纪最终演化突破！",
        scene: "tri_day",
        btnText: "开始血线反超"
      },
      campWinterDriveOff: {
        kicker: "约两亿零一百万年前 终局决战",
        title: "中大西洋岩浆省寒潮降临，主动逼退波斯特鳄",
        body: "盘古大陆深处的火山裂谷剧烈喷发，遮天蔽日的气溶胶带来凛冽寒潮。身披原始丝状羽的腔骨龙在寒风中依然行动如飞，而缺乏保温层的波斯特鳄动作明显迟滞，却仍死守盘古内陆不肯退让。\n\n最终胜利条件：主动向波斯特鳄发起至少两次种间竞争，并将其血量压至两点及以下，将其彻底逼退至水岸湿地！",
        scene: "tri_winter",
        scienceTitle: "古生物科普 生态替代与伪鳄退守",
        scienceBody: "三叠纪末的火山冬天重创了陆生大型伪鳄类，但它们并未彻底灭绝——部分小型水栖鳄形类退守河湖湿地存活了下来，最终演化为今天的鳄鱼；而广袤陆地从此由恐龙全面接管。",
        btnText: "吹响反攻号角"
      }
    },

    victoryCopy: {
      kicker: "三叠纪通关 蜥形纲双足黎明",
      title: "伪鳄退水岸，恐龙启新元"
    },
    victoryPages: [
      {
        kicker: "三叠纪通关 1 / 3",
        title: "伪鳄退水岸，恐龙启新元",
        body: "寒风卷过红砂岩山脊，你主动发起的连番种间竞争终于彻底瓦解了波斯特鳄对盘古内陆的统治。负伤的伪鳄霸主不再恋战，缓缓退下山坡、撤向远方雾气弥漫的河岸湿地。\n\n凭借【穿孔髋臼与双足直立】、【杂食齿列与弹性食谱】、【中空含气骨骼】与【原始丝状羽与高速奔袭】，你以腔骨龙之姿站上了三叠纪末的巅峰。",
        scene: "tri_dawn",
        btnText: "复盘主龙争霸"
      },
      {
        kicker: "三叠纪通关 2 / 3",
        title: "一场没有彻底灭绝的王座更替",
        body: "你并没有把伪鳄类赶尽杀绝——退守河湖湿地的远亲将凭借低耗伏击习性在水中绵延两亿年，成为现代鳄鱼的祖先。而在干燥广阔的陆地舞台上，依靠弹性杂食熬过暴雨、依靠中空骨骼赢得耐力、依靠原始羽毛扛过火山冬天的早期恐龙，赢得了无可争议的统治权。",
        scene: "tri_winter",
        btnText: "展望侏罗纪"
      },
      {
        kicker: "三叠纪通关 3 / 3",
        title: "推开侏罗纪的壮阔大门",
        body: "冰冷的火山灰渐渐散去，松柏与苏铁森林重新铺满大地。板龙等植食亲族正在向更庞大的身躯迈进，而石缝暗影里，那只小小的摩尔根兽也悄悄活到了新的纪元。\n\n下一站，侏罗纪——属于恐龙与飞鸟祖先的传奇时代，正式拉开帷幕。",
        scene: "tri_day",
        scienceTitle: "古生物科普 腔骨龙与恐龙时代揭幕",
        scienceBody: "腔骨龙是晚三叠世最具代表性的早期兽脚类恐龙之一，体长约三米却仅重约二十公斤，凭借极轻的中空骨骼与敏捷双足在三叠纪末生态洗牌后迅速辐射全球。",
        showLedgerBtn: true,
        btnText: "返回大厅"
      }
    ],

    // 演化日志只收录失败与彩蛋，标题完全防剧透且与失败结算标题 100% 一致
    archiveNotes: [
      {
        id: "sau_q1_pillar",
        title: "镜子里的对手",
        text: "照着荒原霸主的模样给自己量身定做了一套同款构型，结果真碰面时才发现，原版不仅块头更大，还早一步占了山头。",
        hint: "与其复制对手的步态与定位，不如寻找一条更轻巧灵活、能彻底解放前肢的全新运动路线。",
        scienceTitle: "古生物科普 生态位重叠竞争",
        scienceBody: "生态学中的竞争排斥原理指出，两个生态位高度重叠的物种难以长期共存，后发者往往需要通过结构创新开辟新赛道。"
      },
      {
        id: "sau_q1_branch",
        title: "岔路上的风景",
        text: "水岸伏击够优雅，林间滑翔够潇洒，只可惜三叠纪末的气候剧变没给偏科生留出太多回旋余地。",
        hint: "想要正面接管盘古内陆，陆地双足机动的核心骨架改造比退居水岸或林冠更关键。",
        scienceTitle: "古生物科普 偏科特化的风险",
        scienceBody: "三叠纪的植龙类与滑翔爬虫虽然一时风光，但高度绑定于单一微生境，在气候大洗牌中难以转型。"
      },
      {
        id: "sau_q2_wrong",
        title: "失衡的餐桌",
        text: "要么守着一桌绿叶却丢了锋芒，要么盯着肉食不放却等不来猎物，餐桌一旦失去弹性，风浪一来便先掀了盘子。",
        hint: "当暴雨冲垮旧猎物而植物依然繁盛时，兼顾荤素的弹性食谱或许是最稳妥的过渡桥梁。",
        scienceTitle: "古生物科普 杂食缓冲效应",
        scienceBody: "在生态系统剧烈波动期，能够灵活切换食物来源的广谱杂食者往往比高度专一的纯肉食或纯植食动物拥有更高的存活率。"
      },
      {
        id: "sau_q3_wrong",
        title: "喘息之间",
        text: "看似给自己添了厚实家当，可真到了争分夺秒的长途拉锯战里，还是差了那一口最轻盈顺畅的长气。",
        hint: "已经拥有单向气囊呼吸的你，若能让骨骼本身也变得轻巧透气，耐力与恢复效率将会截然不同。",
        scienceTitle: "古生物科普 气囊与中空骨骼协同",
        scienceBody: "鸟颈类主龙将单向气囊与中空骨骼结合，大幅降低了奔跑与高代谢活动的氧气及体重负担。"
      },
      {
        id: "sau_q4_wrong",
        title: "凛冬未尽",
        text: "刺骨寒风成了三叠纪最后的考官，没能同时守住体温与锋芒的竞争者，终究没能把对手请出内陆王座。",
        hint: "面对突如其来的严寒与终局正面角逐，唯有既能保暖又不牺牲双足敏捷的体表革新才能笑到最后。",
        scienceTitle: "古生物科普 原始丝状羽的保暖意义",
        scienceBody: "三叠纪末的火山冬天让无隔热覆盖物的陆生大型伪鳄类举步维艰，而披覆原始丝状羽的早期恐龙借此占据了决定性先机。"
      },
      {
        id: "sau_missed_surpass",
        title: "一步之遥",
        text: "眼看就要把波斯特鳄的血条比下去了，却总在关键回合差了半口气，没能叩开终局跃迁的大门。",
        hint: ""
      },
      {
        id: "sau_no_drive_off",
        title: "礼让三分",
        text: "羽毛气囊全副武装，血量高得晃眼，结果一路客客气气熬到了第 28 回合，白白目送波斯特鳄体面下班。",
        hint: ""
      },
      {
        id: "sau_compete_loss",
        title: "骰运欠佳",
        text: "明明已经占尽演化优势，偏偏在最关键的几轮六面骰里接连掷出小点，只能含泪把内陆门票再押后一局。",
        hint: ""
      },
      {
        id: "sau_starve",
        title: "自律过头",
        text: "荒原上跑的长的应有尽有，你却愣是连续两回合一口没动，堪称三叠纪意志力最惊人的节食先锋。",
        hint: ""
      },
      {
        id: "sau_eco_collapse",
        title: "最后的晚餐",
        text: "把荒原上最后一只食草动物也吃得干干净净，成功清场之后才发现，连带着自己的长期饭票也一起清零了。",
        hint: ""
      }
    ]
  };

  global.TRIASSIC_SAUROPSID_PORTRAITS = TRIASSIC_SAUROPSID_PORTRAITS;
  global.TRIASSIC_SAUROPSID_LEVEL = TRIASSIC_SAUROPSID_LEVEL;
})(window);
