// ============================================================================
// 《竞生岛》单机剧情扩展包 第七关（合弓纲线）：三叠纪 剧本与美术数据
// 路径：public/expansions/story-campaign/triassic-synapsid-level7a.js
// ============================================================================

(function (global) {
  "use strict";

  function artUrl(filename) {
    return `/expansions/story-campaign/${filename}?v=1`;
  }

  const TRIASSIC_SYNAPSID_PORTRAITS = {
    "三叠纪硬蜱": artUrl("portrait-carb-mite.webp"),
    "犬颌兽": artUrl("portrait-cynognathus.webp"),
    "波斯特鳄": artUrl("portrait-postosuchus.webp"),
    "腔骨龙": artUrl("portrait-coelophysis.webp"),
    "三尖叉齿兽": artUrl("portrait-thrinaxodon.webp"),
    "摩尔根兽": artUrl("portrait-morganucodon.webp"),
    "水龙兽": artUrl("portrait-lystrosaurus.webp"),
    "板龙幼体": artUrl("portrait-plateosaurus.webp"),
    "喙头龙": artUrl("portrait-hyperodapedon.webp"),
    "三叠纪古蟋蟀": artUrl("portrait-triassic-cricket.webp"),
    "叉叶": artUrl("portrait-dicroidium.webp"),
    "沃尔茨杉": artUrl("portrait-walchia.webp"),
    "三叠纪苏铁": artUrl("portrait-cycad.webp")
  };

  const MAX_ROUNDS = 28;

  const TRIASSIC_SYNAPSID_LEVEL = {
    id: "triassic_synapsid",
    branch: "synapsid",
    era: "三叠纪",
    eraEn: "TRIASSIC 252–201 Ma",
    copy: { deathReasons: {}, infAlgaeTip: "", parasiteLockOn: "" },
    title: "第七关 三叠纪合弓纲线：暗夜薪火",
    chapterName: "三叠纪荒原 · 合弓纲线",
    chapterSubtitle: "暗夜薪火",
    maxRounds: MAX_ROUNDS,
    playerPid: 2,
    goalShort: "在早三叠世累计捕食三次，站稳脚跟",
    art: {
      birth: artUrl("scene-tri-pangaea-day.webp"),
      day: artUrl("scene-tri-pangaea-day.webp"),
      night: artUrl("scene-tri-night.webp"),
      carnian: artUrl("fx-tri-carnian-pluvial-plate.webp"),
      winter: artUrl("fx-tri-camp-winter-plate.webp"),
      dawn: artUrl("fx-tri-coexist-dawn-plate.webp"),
      fossil: artUrl("scene-tri-fossil.webp")
    },

    roster: [
      {
        pid: 0,
        name: "三叠纪硬蜱",
        species: "三叠纪硬蜱",
        emoji: "🕷️",
        role: "寄生虫",
        roleId: "parasite",
        taxonomicGroup: "节肢动物",
        hp: 4,
        talent: "三叠纪陆生体表寄生节肢动物，长期锁定同一终宿主吸取血液",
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
        talent: "早中三叠世体格强健的肉食犬齿兽，领地意识强烈，血量充裕时会主动发起种间竞争",
        attributes: ["喜干"]
      },
      {
        pid: 2,
        name: "三尖叉齿兽",
        species: "三尖叉齿兽",
        emoji: "🦊",
        role: "食肉动物",
        roleId: "carnivore",
        taxonomicGroup: "合弓纲",
        hp: 4,
        isSelf: true,
        talent: "熬过二叠纪劫难的小型犬齿兽，完整继承原犬鳄龙的全部演化特征",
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
          { id: "synapsid_fenestra", name: "单下颞颥孔", desc: "眼眶后方的一对下颞颥孔，为更强壮的咀嚼肌留出空间。" },
          { id: "fine_heterodont", name: "分化齿列", desc: "前后牙齿分工明确，便于处理与吞咽小型猎物。" },
          { id: "secondary_palate", name: "骨质次生腭", desc: "分隔口鼻通道，进食与呼吸得以同时进行。" },
          { id: "burrow_whiskers", name: "触须与穴居", desc: "吻部生有感知触须并保留挖掘地穴的习性。" }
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
        talent: "早三叠世灾后迅速铺满大陆的二齿兽类，每两回合繁殖一次，在湿热暴雨期难以适应",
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
        talent: "以坚硬角质喙啃食低矮蕨类与苏铁的三叠纪植食爬行动物",
        attributes: ["喜干"]
      },
      {
        pid: 5,
        name: "三叠纪古蟋蟀",
        species: "三叠纪古蟋蟀",
        emoji: "🦗",
        role: "食草动物",
        roleId: "herbivore",
        taxonomicGroup: "节肢动物",
        hp: 4,
        size: "small",
        talent: "在夜幕与岩石缝隙间活跃的古老直翅目昆虫，繁殖迅速，耐受气候震荡",
        attributes: ["耐寒"]
      },
      {
        pid: 6,
        name: "叉叶",
        species: "叉叶",
        emoji: "🌿",
        role: "植物",
        roleId: "plant",
        taxonomicGroup: "种子蕨",
        hp: 8,
        maxPlantHp: 8,
        tall: false,
        talent: "三叠纪冈瓦纳大陆标志性的分叉叶种子蕨，耐受干热河谷",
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
        talent: "扎根三叠纪内陆的高大松柏类裸子植物",
        attributes: ["喜干"]
      },
      {
        pid: 8,
        name: "三叠纪苏铁",
        species: "三叠纪苏铁",
        emoji: "🌴",
        role: "植物",
        roleId: "plant",
        taxonomicGroup: "裸子植物",
        hp: 8,
        maxPlantHp: 8,
        tall: false,
        talent: "树干粗壮、羽叶坚韧的古老苏铁类植物",
        attributes: ["喜干"]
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
        talent: "中晚三叠世陆地顶级伪鳄类掠食者，白昼压迫力强盛，黑夜进入低温迟滞状态",
        attributes: ["喜干"]
      },
      coelophysis: {
        name: "腔骨龙",
        species: "腔骨龙",
        emoji: "🦖",
        role: "食肉动物",
        roleId: "carnivore",
        taxonomicGroup: "早期恐龙",
        hp: 6,
        talent: "晚三叠世轻盈矫健的双足恐龙，主宰白昼荒原，黑夜保持静息不主动夜袭",
        attributes: ["耐寒"]
      },
      plateosaurus: {
        name: "板龙幼体",
        species: "板龙幼体",
        emoji: "🦕",
        role: "食草动物",
        roleId: "herbivore",
        taxonomicGroup: "早期恐龙",
        hp: 5,
        size: "large",
        talent: "晚三叠世新兴的植食蜥脚形类恐龙，能够采食高大松柏树冠",
        attributes: ["耐寒"]
      }
    },

    introSlides: [
      {
        kicker: "三叠纪 约两亿五千万年前 盘古大陆",
        title: "灰烬散尽的盘古新纪元",
        body: "漫长的烟尘终于落定，焦土之上抽出了第一批新绿。熬过劫难的小型犬齿兽走出地穴，你以三尖叉齿兽之姿踏入早三叠世荒原。昔日的巨兽已然消逝，空旷的大陆正等待新的秩序。",
        scene: "tri_day",
        btnText: "继续"
      },
      {
        kicker: "荒原群像 旧宗同脉与新锐邻邦",
        title: "重洗后的陆地舞台",
        body: "水龙兽迅速铺满了贫瘠的河谷，同属合弓纲的犬颌兽正试图重掌陆地权柄。而在干热荒原的另一端，来自蜥形纲的主龙类也在悄然壮大。你需要尽快适应这片昼夜温差悬殊的新大陆。",
        scene: "tri_day",
        btnText: "继续"
      },
      {
        kicker: "第一阶段目标",
        title: "在早三叠世站稳脚跟",
        body: "本关初期为白昼荒原。水龙兽每两回合可繁殖一次，犬颌兽会在血量充裕时主动施压。当前阶段目标：在早三叠世荒原累计成功捕食三次，稳住血线并迎接即将到来的演化抉择。",
        scene: "tri_day",
        btnText: "进入三叠纪"
      }
    ],

    // 四道四选一选择题：选项仅描述生物学事实，选后下一页展示游戏机制
    // 正确答案：Q1 = C, Q2 = B, Q3 = C, Q4 = D
    choices: {
      q1: {
        key: "q1",
        round: 5,
        cpKey: "choice1",
        cpLabel: "回到第一次演化抉择（第 5 回合）",
        kicker: "第一次演化抉择 第 5 回合",
        title: "昼夜温差骤显：体表与体温策略",
        prompt: "盘古大陆幅员辽阔，白昼烈日炙烤红岩，日落后寒风骤起，地表温度在短时间内大幅滑落。面对如此剧烈的温度波动，你决定如何调整体表与体温策略？",
        correctKey: "C",
        options: [
          {
            key: "A",
            traitId: "syn_q1_A",
            name: "大型惯性恒温",
            bioDesc: "增大躯体与肌肉体积，降低体表面积与体积的比值，借由庞大质量的热惯性减缓体温升降速度。",
            mechTitle: "你获得了【大型惯性恒温】",
            mechBody: "你的体格显著增大，不再受限于狭小的岩缝，也因此失去了【触须与穴居】。\n\n游戏机制：在白昼回合遭遇或发起种间竞争打平时，你的扣血减少 0.5 点；但因体格增大，后续白昼回合无法执行地穴蛰伏。",
            scienceTitle: "古生物科普 惯性恒温",
            scienceBody: "三叠纪早中期的犬颌兽与许多大型爬行动物依靠庞大的体格减缓散热速度，这种仅靠体型维持体温相对稳定的策略被称为惯性恒温，在气候剧烈波动时容易受制于高食物需求。"
          },
          {
            key: "B",
            traitId: "syn_q1_B",
            name: "节律性低温蛰伏",
            bioDesc: "每当外界气温滑落时，主动调低心率与呼吸频率，令全身代谢进入低能耗的静止休眠状态，待温度回升后再恢复活动。",
            mechTitle: "你获得了【节律性低温蛰伏】",
            mechBody: "你的身体学会了在降温时主动关闭多余能耗，安静熬过寒冷时段。\n\n游戏机制：开启昼夜交替后，你在黑夜回合免受低温环境扣血，但黑夜回合将处于休眠状态，无法执行主动捕食。",
            scienceTitle: "古生物科普 低温蛰伏",
            scienceBody: "许多早期四足动物与现代两栖爬行类在面对低温时会进入代谢抑制状态以节约能量，但这也意味着它们完全放弃了黑夜与寒冷季节的活动窗口。"
          },
          {
            key: "C",
            traitId: "syn_q1_C",
            name: "致密毛发与内温恒温",
            bioDesc: "原有角质鳞片逐步转化为覆满体表的细密毛发，同时提高基础代谢率，依靠体内氧化产热自主维持稳定体温。",
            mechTitle: "你获得了【致密毛发与内温恒温】",
            mechBody: "你褪去了【角质鳞片】，披上了柔软保温的绒毛，体内的恒温炉火正式点燃。\n\n游戏机制：开启昼夜交替后，你在黑夜回合完全免受低温环境扣血，且可以在黑夜正常执行捕食与所有行动。",
            scienceTitle: "古生物科普 毛发与内温恒温",
            scienceBody: "晚三叠世的犬齿兽与早期哺乳形类逐步演化出覆体毛发与内温代谢，使它们能够脱离阳光束缚，在夜间低温环境中保持敏捷行动。"
          },
          {
            key: "D",
            traitId: "syn_q1_D",
            name: "皮下血管热交换网",
            bioDesc: "在背部与体侧皮肤下扩展致密毛细血管网，清晨迎向阳光迅速吸收热量，正午则舒张皮下血管将多余热量散发至空气中。",
            mechTitle: "你获得了【皮下血管热交换网】",
            mechBody: "你的皮肤化作高效的日光调温面，白昼状态更为充沛。\n\n游戏机制：每个白昼回合开始时，你有百分之五十的概率回复 0.5 点血量；但黑夜缺乏日照时仍会承受低温损耗。",
            scienceTitle: "古生物科普 日光热调节",
            scienceBody: "依托阳光与皮下血管扩张进行体温调节是许多外温动物的高效节能方案，但一旦遭遇漫长黑夜或遮天蔽日的火山灰云，该策略便会迅速失效。"
          }
        ]
      },
      q2: {
        key: "q2",
        round: 11,
        cpKey: "choice2",
        cpLabel: "回到第二次演化抉择（第 11 回合）",
        kicker: "第二次演化抉择 第 11 回合",
        title: "暗处觅食与预警：感官与颌骨改造",
        prompt: "波斯特鳄主导了白昼荒原，你越来越多地在幽暗林下与夜幕中活动。视线受限的环境里，你决定如何改造感官与摄食构造？",
        correctKey: "B",
        options: [
          {
            key: "A",
            traitId: "syn_q2_A",
            name: "颊齿宽面研磨",
            bioDesc: "将后部颊齿特化为带有复杂齿脊的宽大研磨面，消化道相应加长，以便直接咀嚼并消化就近可见的种子蕨与苏铁嫩枝。",
            mechTitle: "你获得了【颊齿宽面研磨】",
            mechBody: "你的后排牙齿变成了精细的植物磨盘，不再只依赖追逐活动猎物。\n\n游戏机制：主动操作栏新增啃食存活植物选项，每次自身回复 0.5 点血量并重置饥饿计数，目标植物减少 0.5 点血量。",
            scienceTitle: "古生物科普 横齿兽类",
            scienceBody: "中晚三叠世曾兴盛过一支植食性犬齿兽，即横齿兽类。它们拥有宽阔的研磨颊齿，但庞大而偏重的体型使其在晚三叠世生态剧变中未能延续至侏罗纪。"
          },
          {
            key: "B",
            traitId: "syn_q2_B",
            name: "三听小骨中耳",
            bioDesc: "下颌后部原本承担关节支撑的多余骨骼逐步退化并向后移入中耳，与镫骨共同组成精密的听骨链，同时强化鼻腔嗅觉黏膜。",
            mechTitle: "你获得了【三听小骨中耳】",
            mechBody: "你的下颌变得轻巧单一，中耳却化作捕捉空气微弱震动的精密仪器。\n\n游戏机制：黑夜捕食小型猎物连续一次未中后下次必中；且遭遇其他食肉动物的突袭或主动施压时，所受伤害减少 1 点。",
            scienceTitle: "古生物科普 下颌骨化耳",
            scienceBody: "爬行类下颌后方的关节骨与方骨在哺乳动物祖先体内逐渐脱离咀嚼功能，迁入中耳演化为锤骨与砧骨，与镫骨构成三听小骨，赋予了哺乳动物远超爬行类的高频听觉。"
          },
          {
            key: "C",
            traitId: "syn_q2_C",
            name: "顶眼感光与热感颊窝",
            bioDesc: "保留并强化颅顶中央的松果体光感器官，同时在吻部两侧演化出对微弱红外辐射敏感的颊窝，在弱光中直接锁定猎物散发的余温。",
            mechTitle: "你获得了【顶眼感光与热感颊窝】",
            mechBody: "你在暗处拥有了捕捉温度轮廓的能力，扑击更加凌厉。\n\n游戏机制：在黑夜回合主动捕食命中目标时，额外令猎物损失 0.5 点血量。",
            scienceTitle: "古生物科普 顶眼与热感器官",
            scienceBody: "早期四足动物与部分蜥蜴保留了感受明暗节律的颅顶眼，部分蛇类则演化出热感颊窝，但在夜间低温环境中面对冷血昆虫与伏击掠食者时，红外探测的覆盖面远不如全向听觉。"
          },
          {
            key: "D",
            traitId: "syn_q2_D",
            name: "粗壮裂齿与强力咬合",
            bioDesc: "进一步加粗下颌骨支与上颌犬齿，扩大颞肌附着面积以提升单次咬合剪切力，力求在短促接触内迅速制服猎物。",
            mechTitle: "你获得了【粗壮裂齿与强力咬合】",
            mechBody: "你的撕咬力大幅增强，面对防御姿态的猎物也能留下伤口。\n\n游戏机制：捕食食草动物遭遇对方防御成功时，仍可造成 0.5 点擦伤并免计一次饥饿。",
            scienceTitle: "古生物科普 肉食犬齿兽的极限",
            scienceBody: "强化下颌关节的粗壮骨骼虽然提升了咬合力，却阻碍了听小骨向中耳的迁移，也让这类犬齿兽难以突破白昼主龙类的正面压制。"
          }
        ]
      },
      q3: {
        key: "q3",
        round: 16,
        cpKey: "choice3",
        cpLabel: "回到第三次演化抉择（第 16 回合）",
        kicker: "第三次演化抉择 第 16 回合",
        title: "雨后重塑：运动与呼吸效率升级",
        prompt: "持续暴雨过后，荒原植被重塑，猎物分布愈发零散。面对高能耗的搜寻与随时出现的掠食者，你决定如何升级运动与呼吸系统？",
        correctKey: "C",
        options: [
          {
            key: "A",
            traitId: "syn_q3_A",
            name: "厚实骨壁与致密皮甲",
            bioDesc: "增加四肢长骨骨壁厚度并在真皮层沉积致密纤维结缔组织，以厚实躯干抵御外界物理冲击。",
            mechTitle: "你获得了【厚实骨壁与致密皮甲】",
            mechBody: "你的躯干防御力得到加强，更能承受正面碰撞。\n\n游戏机制：遭遇其他动物主动发起的种间竞争时，自身扣血减少 0.5 点。",
            scienceTitle: "古生物科普 装甲化的代价",
            scienceBody: "增加骨骼与真皮厚度确实能提升抗击打能力，但在高代谢需求的小型陆生动物身上，沉重骨架会大幅推高运动能耗。"
          },
          {
            key: "B",
            traitId: "syn_q3_B",
            name: "扁尾蹼足与水陆两栖",
            bioDesc: "四肢趾间生出柔软皮蹼，尾部向两侧压扁呈桨状，借助浅溪与沼泽的浮力游动并搜寻水生无脊椎动物。",
            mechTitle: "你获得了【扁尾蹼足与水陆两栖】",
            mechBody: "你拓展了浅水溪流的觅食边界，不再局限于干燥河谷。\n\n游戏机制：主动操作栏新增浅水觅食选项，每回合可执行一次，自身回复 0.5 点血量并重置饥饿计数。",
            scienceTitle: "古生物科普 半水栖尝试",
            scienceBody: "合弓纲历史上曾多次尝试重返淡水，但在三叠纪末水体剧烈酸化与结冰的冲击下，依赖浅水栖息地的支系往往首当其冲。"
          },
          {
            key: "C",
            traitId: "syn_q3_C",
            name: "肌肉膈膜与直立轻躯",
            bioDesc: "胸腔与腹腔之间演化出强韧的肌肉质横膈膜，腰椎转变为上下方向灵活屈伸，同时维持轻巧灵便的小型躯体，使奔跑与深呼吸可以同步进行。",
            mechTitle: "你获得了【肌肉膈膜与直立轻躯】",
            mechBody: "你的呼吸不再受限于四肢摆动，奔跑耐力与夜间突袭效率显著跃升。\n\n游戏机制：白昼回合执行地穴蛰伏休整后，紧接着的黑夜回合首次成功捕食额外回复 0.5 点血量。",
            scienceTitle: "古生物科普 肌肉膈膜与卡氏约束",
            scienceBody: "传统爬行动物奔跑时躯干左右扭动会轮流挤压肺部，难以边跑边深呼吸。哺乳动物祖先演化出肌肉质横膈膜与上下屈伸的腰椎，彻底打破了这一限制。"
          },
          {
            key: "D",
            traitId: "syn_q3_D",
            name: "季风迁徙与耐力步态",
            bioDesc: "强化肩带与骨盆韧带耐力，形成追随季节性降雨带进行长距离跋涉的迁徙习性，主动远离食物匮乏的区域。",
            mechTitle: "你获得了【季风迁徙与耐力步态】",
            mechBody: "你的支系学会了跨区域长途转移以寻找新猎场。\n\n游戏机制：开局抉择栏重新解锁迁徙动作，冷却两回合，发动后下回合免疫寄生虫吸取并回复 2 点血量。",
            scienceTitle: "古生物科普 跨陆迁徙",
            scienceBody: "盘古超大陆连成一片使早三叠世动物得以长途扩散，但在全球性的火山寒潮面前，单纯靠地理迁移已无处可躲。"
          }
        ]
      },
      q4: {
        key: "q4",
        round: 20,
        cpKey: "choice4",
        cpLabel: "回到第四次演化抉择（第 20 回合）",
        kicker: "第四次演化抉择 第 20 回合",
        title: "寒夜降临：繁衍与幼体存续革新",
        prompt: "晚三叠世的夜晚越来越漫长清冷，孤零零产在巢穴中的羊膜卵频频在寒潮中停止发育。为了保住下一代，你决定如何革新繁衍方式？",
        correctKey: "D",
        options: [
          {
            key: "A",
            traitId: "syn_q4_A",
            name: "高产集群硬壳卵",
            bioDesc: "将更多营养集中于单次产下更大数量的钙质硬壳卵，以庞大的幼体基数对冲自然环境的随机损耗。",
            mechTitle: "你获得了【高产集群硬壳卵】",
            mechBody: "你的繁衍节拍明显加快，能在更短间隔内补充族群血线。\n\n游戏机制：常规繁殖的冷却时间缩短为一回合。",
            scienceTitle: "古生物科普 多产策略的边界",
            scienceBody: "依靠大量产卵对冲风险在温暖稳定时期十分有效，但缺乏亲代体温与营养庇护的脆嫩幼体，极难在连续寒潮中独立觅食成活。"
          },
          {
            key: "B",
            traitId: "syn_q4_B",
            name: "腐殖土堆温暖巢",
            bioDesc: "收集湿润落叶与腐殖土筑成厚实巢堆，借助微生物分解产生的发酵热量维持卵内温度，亲代无需整日伏巢看守。",
            mechTitle: "你获得了【腐殖土堆温暖巢】",
            mechBody: "借由自然发酵热量分担了孵卵负荷，亲代恢复更为迅速。\n\n游戏机制：发动常规繁殖后，当回合立刻额外回复 0.5 点血量。",
            scienceTitle: "古生物科普 堆温孵卵",
            scienceBody: "鳄类与部分古鸟类采用腐殖土发酵孵卵，但这种策略高度依赖稳定的湿热环境，一旦遭遇严寒霜冻或酸雨浸泡，发酵产热便会中断。"
          },
          {
            key: "C",
            traitId: "syn_q4_C",
            name: "深穴胚胎滞育",
            bioDesc: "在母体产卵前后根据外界气候信号令胚胎暂停发育，待温暖湿润的季节重新降临后再恢复孵化进程。",
            mechTitle: "你获得了【深穴胚胎滞育】",
            mechBody: "你的后代学会了在不利气候中按下暂停键。\n\n游戏机制：发动常规繁殖后的下一回合，若遭遇环境扣血则减免 0.5 点伤害。",
            scienceTitle: "古生物科普 胚胎滞育",
            scienceBody: "胚胎滞育能帮助物种熬过短暂的季节性干旱，但面对跨越漫长岁月的晚三叠世火山寒潮与气候动荡，无限期的停滞反而会耗尽卵黄储备。"
          },
          {
            key: "D",
            traitId: "syn_q4_D",
            name: "泌乳育幼与亲代守巢",
            bioDesc: "腹部皮肤腺体特化为分泌富含水分与养分乳汁的乳腺，破壳而出的幼体留在温暖洞穴中由母体贴身保温并持续哺育。",
            mechTitle: "你获得了【泌乳育幼与亲代守巢】",
            mechBody: "卵生与哺乳在此刻交汇，你的血脉迈入了真正的哺乳形类门槛。\n\n游戏机制：解锁专属指令夜间育幼。仅可在黑夜回合发动，发动后若紧接着的白昼回合未受到其他动物伤害，则计为成功育成一代幼体并自身回复 1 点血量，冷却一个黑夜。",
            scienceTitle: "古生物科普 泌乳的起源",
            scienceBody: "最早的乳腺由保持羊膜卵湿润的皮肤腺体演化而来。晚三叠世的摩尔根兽虽然仍保留产卵习性，但已经能够通过泌乳哺育幼体，极大提升了幼崽在寒夜中的存活率。"
          }
        ]
      }
    },

    storyEvents: {
      dayNightIntro: {
        kicker: "气候节律开启 第 6 回合",
        title: "太阳落下之后，荒原换了另一副面孔",
        body: "从第 7 回合起，荒原将严格按单数回合白昼、双数回合黑夜交替运转。\n\n白昼时，1 号位食肉对手全盛活跃；若你保留着【触须与穴居】，白昼可执行地穴蛰伏跳过捕食，规避本回合来自 1 号位的点名竞争。\n\n黑夜时，大型变温掠食者进入低温迟滞，不会主动发起攻击或竞争；但未具备低温适应的动物会在黑夜结束时承受 1 点低温损耗。",
        scene: "tri_night",
        scienceTitle: "古生物科普 三叠纪盘古内陆气候",
        scienceBody: "三叠纪全球陆地拼接为庞大的盘古超大陆，广阔内陆远离海洋调节，形成了极为悬殊的昼夜与季节温差，也由此塑造了截然不同的白昼与黑夜生态位。",
        btnText: "步入昼夜交替"
      },
      postosuchusDebut: {
        kicker: "生态位更替 第 10 回合",
        title: "犬颌兽退场，伪鳄霸主波斯特鳄降临",
        body: "随着中三叠世荒原日趋干热，同属合弓纲的犬颌兽逐渐退出了这片领地。取而代之的是一位来自蜥形纲的庞然掠食者——身披背甲、四肢直立的波斯特鳄。\n\n它在白昼极具压迫力，正面硬拼极易吃亏；到了黑夜，它则会因降温陷入迟滞。当前阶段目标：利用昼夜错峰，在黑夜回合累计成功捕食两次。",
        scene: "tri_day",
        scienceTitle: "古生物科普 伪鳄类的黄金时代",
        scienceBody: "在中晚三叠世，陆地生态系统的真正主宰并非恐龙，而是现代鳄鱼的远古近亲伪鳄类。波斯特鳄体长可达四至五米，凭借直立步态与厚重骨甲统治了白昼荒原。",
        btnText: "迎战新格局"
      },
      carnianPluvial: {
        kicker: "两亿三千四百万年前 重大地质事件",
        title: "卡尼期洪积事件：持续百万年的暴雨",
        body: "剧烈的火山活动向大气释放了大量温室气体，原本干涸的盘古内陆被连绵不断的季风特大暴雨彻底浇透。红土河谷化作泥泞沼泽，喜干的早三叠世先锋水龙兽难以适应，悄然退出了荒原。\n\n紧随暴雨之后，身材渐长的新兴植食恐龙板龙幼体踏入了这片湿润的新林地。",
        scene: "tri_carnian",
        scienceTitle: "古生物科普 卡尼期洪积事件",
        scienceBody: "约两亿三千四百万年前，地球经历了持续约一至两百万年的全球特大降雨期，古地质学称之为卡尼期洪积事件。这场暴雨冲垮了旧的干热生态系统，催生了松柏等裸子植物繁盛，也改写了陆地脊椎动物的演化格局。",
        btnText: "穿过雨幕"
      },
      morphMorganucodon: {
        kicker: "形态定型 第 22 回合",
        title: "暗夜里的第一缕哺乳薪火：摩尔根兽",
        body: "经过四轮严酷的演化抉择，你褪去了白昼巨兽的野望，化身为身披细密绒毛、听觉敏锐、能以乳汁抚育幼体的早期哺乳形类摩尔根兽。\n\n白昼你在温暖地穴中静静守候，黑夜你凭借【致密毛发与内温恒温】、【三听小骨中耳】与【肌肉膈膜与直立轻躯】在月光下从容猎食古蟋蟀，并借【泌乳育幼与亲代守巢】稳步养育下一代。",
        scene: "tri_night",
        scienceTitle: "古生物科普 夜行瓶颈",
        scienceBody: "古生物学将哺乳动物祖先在三叠纪被迫退入黑夜的演化历程称为夜行瓶颈。正是长达上亿年的夜间生活，雕琢出了哺乳动物的恒温代谢、体毛、精密中耳与发达嗅觉。",
        btnText: "直面晚三叠世寒潮"
      },
      campWinter: {
        kicker: "约两亿零一百万年前 重大地质事件",
        title: "中大西洋岩浆省喷发与晚三叠世寒潮",
        body: "盘古大陆深处裂开绵延数千公里的岩浆裂谷，中大西洋岩浆省剧烈喷发。巨量含硫气溶胶瞬间冲上平流层遮蔽阳光，先降下刺骨的火山寒潮与霜冻，紧接着又引发剧烈的冷热震荡。\n\n失去保温结构的波斯特鳄在严寒中步履维艰，最终退出了荒原。而在清晨的薄雾里，一道轻盈的双足身影接管了白昼王座——来自蜥形纲的早期恐龙腔骨龙登场了。",
        scene: "tri_winter",
        scienceTitle: "古生物科普 三叠纪末大灭绝",
        scienceBody: "约两亿零一百万年前，盘古大陆分裂前夕爆发了中大西洋岩浆省大规模火山喷发，引发火山冬天严寒与后续极端温室效应的交替冲击，陆地大型伪鳄类与多数犬齿兽在此次劫难中退场。",
        btnText: "进入终局共存阶段"
      },
      coelophysisCameo: {
        kicker: "白昼新王登场 第 22 回合",
        title: "双足身影接管阳光：腔骨龙",
        body: "披着细密丝状原始羽毛的腔骨龙熬过了严寒，接管了白昼的盘古大陆。它与你并非死敌——白昼属于敏捷的恐龙，而黑夜属于恒温的摩尔根兽。\n\n终局目标：以摩尔根兽之姿存活至第 28 回合，且累计完成三次夜间育幼护航循环，在白昼归龙、黑夜归兽的格局中留住哺乳动物的黎明火种。",
        scene: "tri_dawn",
        btnText: "开启暗夜薪火终局"
      }
    },

    // 胜利结算（分三页，遵守长结算分页规范）
    victoryCopy: {
      kicker: "三叠纪通关 合弓纲暗夜薪火",
      title: "白昼归龙，黑夜归兽"
    },
    victoryPages: [
      {
        kicker: "三叠纪通关 1 / 3",
        title: "白昼归龙，黑夜归兽",
        body: "你没有在正午的荒原上与主龙霸主争抢王座，而是主动退入清冷而寂静的黑夜。凭借【致密毛发与内温恒温】、【三听小骨中耳】、【肌肉膈膜与直立轻躯】与【泌乳育幼与亲代守巢】，你在中大西洋岩浆省引发的寒潮中稳稳护住了三代幼体。\n\n清晨，腔骨龙在阳光下巡猎荒原；日落后，摩尔根兽从地穴探出触须。两支古老的羊膜动物血脉，在时间维度上达成了跨越亿年的错峰共存。",
        scene: "tri_dawn",
        btnText: "复盘三叠纪风云"
      },
      {
        kicker: "三叠纪通关 2 / 3",
        title: "昔日白昼霸主为何悄然谢幕",
        body: "早中三叠世盛极一时的犬颌兽与横齿兽类，为何没能跨过两亿年前的门槛？那些追求庞大体格、厚重骨颌或单纯依靠阳光升温的支系，既在白昼竞争中不敌气囊高效的伪鳄与早期恐龙，又在晚三叠世反复无常的火山寒潮中因能耗过高或失温而崩塌。\n\n真正走通未来的，反而是身材不足一掌长、懂得在黑夜中点燃体温并守护幼崽的微小生命。",
        scene: "tri_winter",
        btnText: "展望侏罗纪"
      },
      {
        kicker: "三叠纪通关 3 / 3",
        title: "迈向侏罗纪的漫长蛰伏",
        body: "三叠纪的寒雾终于散去，盘古大陆正在缓慢撕裂，恐龙的黄金时代即将席卷整个地球。在接下来长达一亿多年的中生代里，你的后代将在巨龙的阴影与月光之下，继续打磨更精密的大脑、更灵敏的感官与更完善的胎生繁衍。\n\n下一站，侏罗纪——真正的哺乳动物时代，已在暗夜中埋下伏笔。",
        scene: "tri_night",
        scienceTitle: "古生物科普 摩尔根兽与哺乳动物黎明",
        scienceBody: "生活于晚三叠世至早侏罗世的摩尔根兽体长仅约十厘米，已经具备上下颌精准咬合的臼齿、中耳听小骨雏形、体毛与泌乳行为，是古生物学公认的最早哺乳形类代表之一。",
        showLedgerBtn: true,
        btnText: "返回大厅"
      }
    ],

    // 演化日志只收录失败与彩蛋，标题防剧透且与失败结算标题 100% 一致
    archiveNotes: [
      {
        id: "syn_q1_giant",
        title: "庞大的背影",
        text: "块头确实够大，走在正午荒原上气场十足，可惜洞口太小钻不进去，成了大家最容易认出的大号邻居。",
        hint: "面对白昼强势的主龙类与剧烈昼夜温差，或许不必执着于在体型和日光下与对手正面硬拼。",
        scienceTitle: "古生物科普 体型与生态位挤压",
        scienceBody: "中晚三叠世大型肉食犬齿兽的衰落与主龙类的崛起高度同步，体型过大不仅消耗更多食物，也失去了躲入地下微环境的避难能力。"
      },
      {
        id: "syn_q1_sleep",
        title: "错过闹钟的人",
        text: "一到天黑就准时拉闸关机，确实省电又环保，就是醒来时发现夜宵全跑光了，肚子比闹钟响得还早。",
        hint: "若想在白昼强敌环伺的荒原里找到突破口，或许需要设法在降温时段依然保持行动能力。",
        scienceTitle: "古生物科普 变温蛰伏的局限",
        scienceBody: "外温动物在低温时被迫停摆，使它们在白昼被顶级掠食者压制时无法有效利用黑夜生态位。"
      },
      {
        id: "syn_q1_vascular",
        title: "追光者的黄昏",
        text: "太阳照着的时候生龙活虎，可一旦火山灰把天空遮严实，满身精致的散热升温管线瞬间成了摆设。",
        hint: "依赖外部日照调节体温在风平浪静时很省力，却难以应对漫长寒夜与遮天蔽日的气候变局。",
        scienceTitle: "古生物科普 火山冬天与外温失温",
        scienceBody: "中大西洋岩浆省喷发产生的硫酸盐气溶胶曾显著削弱地表日照，高度依赖阳光升温的陆生动物因此遭受重创。"
      },
      {
        id: "syn_q2_wrong",
        title: "失灵的雷达",
        text: "明明给感官和牙齿换了新装备，可真到了伸手不见五指的寒夜里，还是没能听见背后悄悄靠近的脚步声。",
        hint: "在光线微弱、伏击频发的环境里，能全向捕捉微弱声响与震动的感官革新往往比单纯强化咬合或换食谱更关键。",
        scienceTitle: "古生物科普 夜间听觉演化",
        scienceBody: "声音在黑暗与复杂地形中不受遮挡与温度影响，下颌骨骼演化为中耳听小骨是早期哺乳形类立足暗夜的核心突破。"
      },
      {
        id: "syn_q3_wrong",
        title: "慢了一拍",
        text: "换了身看似稳妥的行头，结果气候一变节奏全乱，每次刚喘匀气，下一波寒风就已经拍在脸上了。",
        hint: "高代谢的夜间生存既需要轻巧灵活的身躯，也需要让奔跑与深呼吸不再互相掣肘的生理构造。",
        scienceTitle: "古生物科普 奔跑与呼吸解耦",
        scienceBody: "肌肉质横膈膜让哺乳动物祖先在高速奔跑与挖掘时仍能持续高效换气，这是其维持高代谢率的重要保障。"
      },
      {
        id: "syn_q4_wrong",
        title: "冷风里的摇篮",
        text: "想尽办法把蛋藏稳、堆暖、攒多，却架不住三叠纪末连绵不绝的冷雨寒霜，新生命终究没能熬过黎明。",
        hint: "当外界气候反复无常、孤卵难以自保时，由亲代贴身供温并持续供给养分才是破局之道。",
        scienceTitle: "古生物科普 亲代抚育与存活率",
        scienceBody: "在极端波动的三叠纪末环境中，通过母体恒温守巢与分泌乳汁哺育幼崽，远比单纯增加产卵量更能稳住血脉。"
      },
      {
        id: "syn_day_clash",
        title: "不合时宜的切磋",
        text: "手里明明攥着错峰出行的好牌，偏要在太阳最毒的钟点凑上去摇骰子，勇气满分，就是血条不太答应。",
        hint: ""
      },
      {
        id: "syn_missed_nurture",
        title: "独行至黎明",
        text: "凭着一身本领稳稳熬过了漫长黑夜，抬头迎见侏罗纪晨光时才猛然想起，自己居然一路单身到了结局。",
        hint: ""
      },
      {
        id: "syn_starve",
        title: "空转的引擎",
        text: "高代谢恒温躯体跑起来确实带风，唯一的硬伤是太费油，连着两回合没吃上饭，自己先把血条烧穿了。",
        hint: ""
      },
      {
        id: "syn_eco_collapse",
        title: "静悄悄的荒原",
        text: "勤勤恳恳把荒原上最后一只会动的小猎物也清理干净，世界终于彻底安静了，安静得连晚饭都没了着落。",
        hint: ""
      }
    ]
  };

  global.TRIASSIC_SYNAPSID_PORTRAITS = TRIASSIC_SYNAPSID_PORTRAITS;
  global.TRIASSIC_SYNAPSID_LEVEL = TRIASSIC_SYNAPSID_LEVEL;
})(window);
