// ============================================================================
// 《竞生岛》单机剧情扩展包 第五关：石炭纪 剧本与美术数据（2.0 演化博弈版）
// 路径：public/expansions/story-campaign/carboniferous-level5.js
// ============================================================================

(function (global) {
  "use strict";

  function artUrl(filename) {
    return `/expansions/story-campaign/${filename}?v=2`;
  }

  const CARBONIFEROUS_PORTRAITS = {
    "石炭纪寄生螨": artUrl("portrait-carb-mite.webp"),
    "普莫诺蝎": artUrl("portrait-pulmonoscorpius.webp"),
    "大型离片椎类": artUrl("portrait-temnospondyl.webp"),
    "西洛锡安螈": artUrl("portrait-westlothiana.webp"),
    "基部羊膜动物": artUrl("portrait-hylonomus.webp"),
    "节胸蜈蚣": artUrl("portrait-arthropleura.webp"),
    "古蟑螂": artUrl("portrait-blattoid.webp"),
    "古网翅目昆虫": artUrl("portrait-palaeodictyoptera.webp"),
    "原始直翅目": artUrl("portrait-protorthoptera.webp"),
    "原始甲虫": artUrl("portrait-protobeetle.webp"),
    "鳞木": artUrl("portrait-lepidodendron.webp"),
    "芦木": artUrl("portrait-calamites.webp"),
    "早期种子蕨": artUrl("portrait-medullosa.webp"),
    "科达树": artUrl("portrait-cordaites.webp"),
    "早期针叶树": artUrl("portrait-walchia.webp")
  };

  const MAX_ROUNDS = 28;

  const CARBONIFEROUS_LEVEL_5 = {
    id: "carboniferous_5",
    era: "石炭纪",
    eraEn: "CARBONIFEROUS 359–299 Ma",
    title: "第五关 石炭纪：盟约、兴衰、分道扬镳",
    chapterName: "石炭纪煤林",
    chapterSubtitle: "盟约、兴衰、分道扬镳",
    maxRounds: MAX_ROUNDS,
    playerPid: 2,
    infinityHpValue: 999,
    goalShort: "在干燥耗尽生机前找到陆地盟友，站稳脚跟",
    art: {
      birth: artUrl("scene-carb-coalforest.webp"),
      coalforest: artUrl("scene-carb-coalforest.webp"),
      lepidodendronAlly: artUrl("scene-carb-lepidodendron-ally.webp"),
      calamitesAlly: artUrl("scene-carb-calamites-ally.webp"),
      seedfernReject: artUrl("scene-carb-seedfern-reject.webp"),
      crcFx: artUrl("fx-carb-crc-plate.webp"),
      amnioteEggFx: artUrl("fx-carb-amniote-egg-plate.webp"),
      aridIsland: artUrl("scene-carb-arid-island.webp"),
      branching: artUrl("scene-carb-branching.webp"),
      dinoBirdFx: artUrl("fx-carb-dino-bird-plate.webp"),
      fossil: artUrl("scene-carb-fossil.webp")
    },

    // 9 角色初始配置（0 寄生虫 → 1,2 食肉 → 3,4,5 食草 → 6,7,8 植物）
    roster: [
      {
        pid: 0,
        name: "石炭纪寄生螨",
        species: "石炭纪寄生螨",
        emoji: "🕷️",
        role: "寄生虫",
        roleId: "parasite",
        taxonomicGroup: "节肢动物",
        hp: 4,
        maxHp: 6,
        talent: "早石炭世陆生体表寄生螨；仅锁定一名终宿主（无中间宿主），每回合吸取 0.5 血，每 3 回合按规则转换终宿主",
        attributes: ["适应高氧", "喜湿"],
        finalHostId: 3
      },
      {
        pid: 1,
        name: "普莫诺蝎",
        species: "普莫诺蝎",
        emoji: "🦂",
        role: "食肉动物",
        roleId: "carnivore",
        taxonomicGroup: "节肢动物",
        hp: 5,
        maxHp: 6,
        talent: "高氧时代催生的巨型陆生蝎类；免疫地质事件伤害，高氧期外骨骼厚重，不接受与两栖类结盟",
        attributes: ["适应高氧", "喜湿"]
      },
      {
        pid: 2,
        name: "西洛锡安螈",
        species: "西洛锡安螈",
        emoji: "🦎",
        role: "食肉动物",
        roleId: "carnivore",
        taxonomicGroup: "两栖动物",
        hp: 4,
        maxHp: 6,
        isSelf: true,
        talent: "早石炭世早期陆生爬行形类四足动物；先天适应高氧、喜湿，r/K 策略不典型，每 2 回合可繁殖一次",
        attributes: ["适应高氧", "喜湿"],
        traits: [
          { id: "spine", name: "脊椎", desc: "结实的骨质脊柱，离开水也能稳稳撑起体重。" },
          { id: "secondary_jaw", name: "次生颌", desc: "由前颌骨、上颌骨与齿骨包覆加固的次生颌，咬合稳固而有力。" },
          { id: "teeth", name: "颌齿", desc: "长在嘴里的真正牙齿，咬穿猎物更轻松。" },
          { id: "myelin", name: "髓鞘", desc: "包在神经外面的绝缘套，让信号传得飞快，反应速度大增。" },
          { id: "paired_nostrils", name: "成对鼻孔", desc: "左右一对鼻孔，帮你精准闻出猎物在哪边。" },
          { id: "neck_joint", name: "颈关节雏形", desc: "头和身体之间多了一道活动缝隙，转头更灵活。" },
          { id: "semicircular", name: "三对半规管", desc: "耳朵里的立体平衡器，让你行动时稳稳保持平衡。" },
          { id: "efficient_kidney", name: "高效肾脏", desc: "高效过滤水分和盐分的肾脏，维持体内水分平衡。" },
          { id: "primitive_lung", name: "原始肺", desc: "由早期咽部气囊演化而来的简易肺，让你能在陆地上直接呼吸空气。" },
          { id: "weight_bearing_limbs", name: "承重四肢", desc: "由鱼鳍变成的带脚趾四肢，支撑身体在陆地上爬行。" },
          { id: "landing", name: "登陆", desc: "告别四亿年的水下生活，正式踏上陆地新世界。" }
        ]
      },
      {
        pid: 3,
        name: "节胸蜈蚣",
        species: "节胸蜈蚣",
        emoji: "🐛",
        role: "食草动物",
        roleId: "herbivore",
        taxonomicGroup: "节肢动物",
        hp: 4,
        maxHp: 6,
        talent: "石炭纪高氧煤林的巨型植食多足类；免疫地质事件伤害，背甲厚重，偏好啃食高大湿生煤林植物",
        attributes: ["适应高氧", "喜湿"]
      },
      {
        pid: 4,
        name: "古蟑螂",
        species: "古蟑螂",
        emoji: "🪳",
        role: "食草动物",
        roleId: "herbivore",
        taxonomicGroup: "节肢动物",
        hp: 4,
        maxHp: 6,
        talent: "石炭纪繁盛的原始蜚蠊类昆虫；免疫地质事件伤害，繁殖迅速，偏好啃食林下嫩枝与孢子",
        attributes: ["适应高氧", "喜湿"]
      },
      {
        pid: 5,
        name: "古网翅目昆虫",
        species: "古网翅目昆虫",
        emoji: "🦋",
        role: "食草动物",
        roleId: "herbivore",
        taxonomicGroup: "节肢动物",
        hp: 4,
        maxHp: 6,
        talent: "石炭纪特有的原始六翅植食昆虫；免疫地质事件伤害，常栖息于鳞木与芦木枝干上吸食汁液",
        attributes: ["适应高氧", "喜湿"]
      },
      {
        pid: 6,
        name: "鳞木",
        species: "鳞木",
        emoji: "🌳",
        role: "植物",
        roleId: "plant",
        taxonomicGroup: "蕨类植物 石松纲",
        hp: 10,
        maxHp: 10,
        isInfiniteHp: false,
        talent: "高达数十米的石炭纪巨型石松乔木；浓密树冠可为湿生两栖类提供阴湿遮蔽，饱受节肢动物啃食",
        attributes: ["适应高氧", "喜湿"]
      },
      {
        pid: 7,
        name: "芦木",
        species: "芦木",
        emoji: "🎋",
        role: "植物",
        roleId: "plant",
        taxonomicGroup: "蕨类植物 楔叶纲",
        hp: 10,
        maxHp: 10,
        isInfiniteHp: false,
        talent: "成片生长于煤林水岸的巨型节状木贼；高湿林荫适合两栖类藏身，同样亟需驱除啃叶虫害",
        attributes: ["适应高氧", "喜湿"]
      },
      {
        pid: 8,
        name: "早期种子蕨",
        species: "早期种子蕨",
        emoji: "🌴",
        role: "植物",
        roleId: "plant",
        taxonomicGroup: "蕨类植物 种子蕨纲",
        hp: 10,
        maxHp: 10,
        isInfiniteHp: false,
        talent: "扎根于干燥高地边缘的原始种子植物；耐旱性强，但树冠稀疏低矮，无法提供浓密湿荫",
        attributes: ["喜干"]
      }
    ],

    // 阶段替补物种配置
    stageRosters: {
      temnospondylBoss: {
        name: "大型离片椎类",
        species: "大型离片椎类",
        emoji: "🐊",
        role: "食肉动物",
        roleId: "carnivore",
        taxonomicGroup: "两栖动物",
        hp: 5,
        maxHp: 6,
        talent: "石炭纪中晚期的巨型离片椎掠食者；死守残存泥塘，会主动抢食并向你发起种间竞争",
        attributes: ["喜湿"]
      },
      aridHerbivore3: {
        name: "原始直翅目",
        species: "原始直翅目",
        emoji: "🦗",
        role: "食草动物",
        roleId: "herbivore",
        taxonomicGroup: "节肢动物",
        hp: 4,
        maxHp: 6,
        talent: "石炭纪晚期适应较干旱林地的原始直翅目昆虫，行动敏捷",
        attributes: ["喜干"]
      },
      aridHerbivore5: {
        name: "原始甲虫",
        species: "原始甲虫",
        emoji: "🪲",
        role: "食草动物",
        roleId: "herbivore",
        taxonomicGroup: "节肢动物",
        hp: 4,
        maxHp: 6,
        talent: "前翅开始革质化的早期甲虫祖先，能耐受干旱荒原气候",
        attributes: ["喜干"]
      },
      cordaitesPlant: {
        name: "科达树",
        species: "科达树",
        emoji: "🌲",
        role: "植物",
        roleId: "plant",
        taxonomicGroup: "裸子植物",
        hp: 10,
        maxHp: 10,
        isInfiniteHp: false,
        talent: "取代崩塌煤林的高大早期裸子植物，深根耐旱",
        attributes: ["喜干"]
      },
      walchiaPlant: {
        name: "早期针叶树",
        species: "早期针叶树",
        emoji: "🌲",
        role: "植物",
        roleId: "plant",
        taxonomicGroup: "裸子植物",
        hp: 10,
        maxHp: 10,
        isInfiniteHp: false,
        talent: "石炭纪晚期在干旱高地扩张的原始针叶树，叶片缩成鳞片状减少蒸腾",
        attributes: ["喜干"]
      }
    },

    // 开场序幕（每页 2 段，保留定稿风味并控制字数节奏）
    introSlides: [
      {
        kicker: "演化分叉预告 两条平行的未来",
        title: "石炭纪终局，你将亲手选择未来的演化道路",
        body: "在本关走通正史后，你将站上陆生脊椎动物演化史上重要的十字路口，并自行决定未来的进化路线：你可以走向通往恐龙与鸟类的蜥形纲之路，也可以走向通往现代哺乳类的合弓纲之路。\n系统会在本关终局为你设立永久分叉存档点，无论先走哪一条路线，之后都可以随时返回体验另一条平行支系。",
        scene: "carb_branching",
        btnText: "知晓，踏入石炭纪"
      },
      {
        kicker: "石炭纪 3.59 亿年前 盟约、兴衰、分道扬镳",
        title: "初登煤林：高氧巨兽与无边的沼泽",
        body: "告别泥盆纪干涸的河口后，你沿着潮湿的泥岸深入大陆，成为了早石炭世第一批活跃在陆地上的两栖动物。眼前是一片由数十米高的鳞木与芦木织成的无边煤林沼泽，空气中弥漫着高达 35% 的浓烈氧气，催生出各种数米长的史前巨虫；而你这个刚登陆不久的晚辈，先天属性也是适应高氧、喜湿。\n尽管两栖动物在生活史上总体偏向 r 策略，但你的 r/K 策略属性尚不典型，因此在本关，你每两回合可以繁殖一次。",
        scene: "carb_coalforest",
        btnText: "继续"
      },
      {
        kicker: "你的身份 早期陆生四足动物",
        title: "西洛锡安螈：刚刚踏上泥岸的陆地晚辈",
        body: "此刻的你是西洛锡安螈，属于最早踏上陆地的原始爬行形类四足动物之一。你的身躯修长，身后拖着一条类似蝾螈的长尾，四肢向躯干两侧伸展贴地爬行，前序纪元积累的 11 项特征已收入「已固化」清单。\n你保留着不少从鱼类祖先沿袭下来的原始构造，动作尚显笨拙，既没有坚固的外壳，也没有庞大的体型。面对这片陌生的新大陆，每一步适应都关乎生死。",
        scene: "carb_coalforest",
        btnText: "继续"
      },
      {
        kicker: "陆地生存法则",
        title: "裸露之躯，无法独自承受大陆的干燥",
        body: "虽然你已经带着【承重四肢】【原始肺】与【高效肾脏】踏上了陆地，但你依然披着一层湿润透水的两栖皮肤。离开水体暴露在陆地空气中，体表水分会迅速流失；拖得越久，失水带来的伤害就越沉重。\n唯有尽快找到合适的陆地伙伴，你才可能在这片新大陆站稳脚跟。",
        scene: "carb_coalforest",
        btnText: "踏入石炭纪煤林"
      }
    ],

    // 4 次核心三选一抉择（彩蛋位置 B/C/A/B 打乱；排除彩蛋后正史 C/B/C/C 均在靠下位置；中性双面权衡、零精确数值）
    choices: {
      digestion: {
        id: "carb_c1",
        kicker: "第 1 次抉择 消化系统改造",
        title: "捕食受挫，你决定如何改造消化系统？",
        body: "干燥带刺的陆生节肢动物卡在干涩的咽喉里，让你空有猎物却难以下咽。\n面对陆地摄食的燃眉之急，你必须选定一项消化系统改造方向：",
        options: [
          {
            key: "A",
            id: "digest_grind",
            choiceKey: "grinding_teeth",
            role: "wrong",
            label: "演化厚重碾碎齿板",
            bio: "将颌齿全面加宽磨平，先用厚实齿板把节肢动物外骨骼压碎成渣，再尝试吞咽。",
            gain: "无视硬壳节肢动物的背甲防御，正面种间竞争咬合更稳",
            cost: "口腔依旧干涩缺乏润滑，捕食时容易卡喉呛咳损血"
          },
          {
            key: "B",
            id: "digest_soak",
            choiceKey: "soak_in_pond",
            role: "egg",
            label: "抓到虫子叼回水塘泡软",
            bio: "既然水里负压吸食又顺手又省力，不如把陆地昆虫叼回泥塘泡透了再一口吸进去。",
            gain: "省去改造口腔结构的开销，沿用祖传水下吸食手艺",
            cost: "往返水岸耗时耗力，半路容易遭掠食者截胡或猎物漂走",
            deathTitle: "石炭纪浣熊",
            deathBody: "你的思路颇为环保，每次抓到肥美的古蟑螂都吭哧吭哧叼回水塘泡软再吸。\n可惜半路上总会被蹲守在灌木里的普莫诺蝎连虫带人一起截胡；好不容易冲进水塘，松口一泡，猎物又顺着水流漂得无影无踪。",
            scienceTitle: "行为生态科普 浣熊真的在洗食物吗？",
            scienceBody: "现代浣熊常把食物放进水里搓揉，看起来像在泡软或讲卫生，其实是因为它们前爪布满高密度触觉神经，沾水能让角质层变软、触觉灵敏度提升，方便检查食物里有没有硬刺或异物。"
          },
          {
            key: "C",
            id: "digest_saliva",
            choiceKey: "saliva_tongue",
            role: "correct",
            label: "演化口腔黏液腺与肌肉舌",
            bio: "让口腔持续分泌湿润黏液包裹干燥食物，同时强化底舌骨骼与肌肉推送食团入喉。",
            gain: "告别捕食卡喉，并开启两栖类捕食无脊椎额外伤害天赋",
            cost: "持续分泌口腔黏液增加体液开销，连续断粮时饥饿更重"
          }
        ]
      },

      integument: {
        id: "carb_c2",
        kicker: "第 2 次抉择 皮肤系统改造",
        title: "林冠化作枯木，你如何应对干燥季风？",
        body: "随着盟友在雨林崩溃中倒下，头顶的阴湿遮蔽不复存在。干燥的热风直接刮在薄而透水的两栖皮肤上，水分流失骤然加剧。\n面对迎面扑来的旱风，你决定推进哪套皮肤适应方案？",
        options: [
          {
            key: "A",
            id: "integ_mucus",
            choiceKey: "mucus_coat",
            role: "wrong",
            label: "分泌高黏度多糖锁水膜",
            bio: "扩增真皮黏液腺，用持续分泌的致密湿润黏液包裹全身以减缓体表蒸发。",
            gain: "保留表皮辅助气体交换，残血捕食时的续航回复更稳",
            cost: "保留喜湿特性易受干旱冲击，沙风中黏液结尘仍会耗血"
          },
          {
            key: "B",
            id: "integ_keratin",
            choiceKey: "keratin_scales",
            role: "correct",
            label: "表皮角质化形成致密鳞片",
            bio: "推动表皮角蛋白角质化并嵌入疏水脂质层，从物理与化学双层面封死水分蒸发通道。",
            gain: "阻断陆地体表干燥失水，告别喜湿脆弱状态",
            cost: "失去表皮辅助换气，硬质鳞甲令正面缠斗初期略显笨重"
          },
          {
            key: "C",
            id: "integ_camel",
            choiceKey: "camel_water",
            role: "egg",
            label: "把大量的水提前囤积在体内",
            bio: "趁着泥沼尚未干涸，拼命在皮下与体腔深处储备海量水分，靠吃老本硬熬旱季。",
            gain: "无需改动原有表皮结构，账面上能攒下一肚子应急水源",
            cost: "透水表皮无法堵住蒸发，沉重水囊反而拖垮行动能力",
            deathTitle: "骆驼式的生存智慧",
            deathBody: "你在最后一口泥潭边把肚皮灌得像水袋一样圆滚滚的，雄赳赳气昂昂踏上了干旱荒原。\n可惜没走多远，裸露透水的两栖皮肤便像漏底的木桶一样把辛苦囤下的水蒸腾得一干二净，你很快在脱水中干涸倒下。",
            scienceTitle: "生理学科普 沙漠动物耐旱的真正底牌",
            scienceBody: "骆驼之所以能在沙漠里长时间不喝水，一方面驼峰中储存的脂肪在体内氧化代谢时确实能产生大量代谢水，另一方面更离不开低蒸发率的防水表皮、鼻腔冷凝回水结构与浓缩尿液的节水肾脏。如果没有防水皮肤兜底，单靠囤水或代谢产水都会迅速蒸腾殆尽。"
          }
        ]
      },

      circulation: {
        id: "carb_c3",
        kicker: "第 3 次抉择 循环系统改造",
        title: "离开水体浮力后，血液输送全面告急",
        body: "上一回合长距离追猎后的眩晕让你警铃大作。脱离水体浮力后，血液对抗重力回流并泵向大脑的阻力明显上升，在开阔旱原反复周旋又拉高了全身耗氧负荷。\n面对不堪重负的循环系统，你决定升级哪套供血方案？",
        options: [
          {
            key: "A",
            id: "circ_pause",
            choiceKey: "pause_heart",
            role: "egg",
            label: "平时心脏停跳以省电节能",
            bio: "既然陆地供血如此耗能，不如平时静止停跳降低消耗，等猎物爬到嘴边再一键重启。",
            gain: "理论上把日常循环耗能压到最低，避免在旱原空耗体力",
            cost: "脊椎动物大脑对缺氧耐受极短，停跳瞬间即触发休克",
            deathTitle: "省电关机",
            deathBody: "脊椎动物大脑神经细胞对缺氧的忍耐力只有短短几分钟。\n你满怀信心地按下了心脏暂停键，然后就再也没有然后了。",
            scienceTitle: "生理学科普 休眠能降速，不能断电",
            scienceBody: "冬眠动物或潜水龟类确实能把心率压低到每分钟一两次以节能，但绝不会在常温活跃期停止跳动，否则脑组织会立刻不可逆坏死。"
          },
          {
            key: "B",
            id: "circ_distributed",
            choiceKey: "distributed_hearts",
            role: "wrong",
            label: "动脉串联多座辅助肌泵",
            bio: "在躯干与四肢动脉中演化分布式微型肌泵与瓣膜接力推送血液，逐段克服陆地重力阻力。",
            gain: "四肢局部瞬时爆发增强，潜行伏击续航与正面冲撞更有力",
            cost: "缺乏中枢统一节律，持续奔跑或缠斗后易出现血流内耗"
          },
          {
            key: "C",
            id: "circ_double",
            choiceKey: "double_circulation",
            role: "correct",
            label: "演化心室隔膜与双循环分流",
            bio: "在心室内构建肌性隔膜，保持低压保护脆弱肺血管，同时单独拉高泵向全身的动脉血压。",
            gain: "解决陆地重力供血与追猎眩晕难题，耐力与缠斗更稳健",
            cost: "高压体循环维持能耗上升，连续断粮时体力下滑更快"
          }
        ]
      },

      reproduction: {
        id: "carb_c4",
        kicker: "第 4 次抉择 生殖系统改造",
        title: "即使你已能在旱原立足，产卵却仍被锁死",
        body: "方圆数十里内最后一片泥塘也正干裂成硬土。你产下的无壳胶质卵一离开水便迅速干瘪，种群的繁殖已被锁死许久。\n面对这最后一道生殖壁垒，你决定押注哪条出路？",
        options: [
          {
            key: "A",
            id: "repro_burrow",
            choiceKey: "burrow_eggs",
            role: "wrong",
            label: "改为地下深穴潮泥产卵与穴居",
            bio: "深挖地下避光土穴寻找残存渗水层产卵并就近护卵，借厚重土层隔绝烈日与干燥季风。",
            gain: "地下穴居可缓冲地面干旱冲击，并可尝试旱地繁殖",
            cost: "干裂土层仍会抽干部分胶质卵，繁殖成功率不稳定"
          },
          {
            key: "B",
            id: "repro_vivipary",
            choiceKey: "premature_viviparity",
            role: "egg",
            label: "跳过蛋壳，直接在体内孕育幼崽",
            bio: "既然陆地产卵太容易干瘪，干脆一步到位把无壳受精卵留在体内发育直至生出活幼崽。",
            gain: "表面上绕开体外产卵失水难题，直奔高等动物胎生路线",
            cost: "此时连子宫与胎盘基础都尚未演化，胚胎在体内无处安放",
            deathTitle: "在肠子里孕育胎儿",
            deathBody: "你急着搞体内胎生，却忘了自己连子宫和胎盘的基础都还没有——受精卵无处安放，只好被迫塞进肠道里碰运气！\n缺乏绒毛膜、尿囊与免疫隔离的胚胎很快在消化道里缺氧腐败，致命感染带走了母体。",
            scienceTitle: "发育生物学科普 胎盘来自何方？",
            scienceBody: "哺乳动物与部分胎生爬行动物的胎盘，恰恰是由羊膜卵中的绒毛膜与尿囊特化改造而来的；而专门容纳胚胎的子宫也需要输卵管特化演化。没有这些基础结构打底就强行胎生，反而会触发致命危机。"
          },
          {
            key: "C",
            id: "repro_amniotic",
            choiceKey: "amniotic_egg",
            role: "correct",
            label: "演化多层胚胎膜与透气保护壳",
            bio: "在卵内构筑独立液囊、营养卵黄、储废囊腔与换气薄膜，外覆坚韧透气外壳供旱地独立发育。",
            gain: "摆脱产卵对水的依赖，转为喜干并激活濒死应急孵化",
            cost: "高营养卵黄与蛋壳投入较大，每次产卵会先消耗少量体力"
          }
        ]
      }
    },

    // 六种核心归类演化奇迹（覆盖全部 15 种非正史通关组合，收录日志但不解锁二叠纪与分叉存档点）
    miracles: [
      {
        id: "miracle_molardont",
        kicker: "石炭纪平行支系",
        speciesName: "磨颌石炭螈",
        latinName: "Molardontosaurus siccus",
        title: "靠宽厚齿板硬嚼巨虫杀出荒原的干咽奇兵",
        traitSummary: "核心偏离特征：第 1 次抉择演化【厚重碾碎齿板】（未演化唾液腺与肌肉舌）",
        summary: "没有演化出湿润的唾液腺与灵活肌肉舌，却靠厚重磨盘齿板破防碾碎巨虫，带着角质鳞片与羊膜卵杀出石炭纪荒原。",
        body: "面对干燥带刺的陆生节肢动物，你没有演化出唾液腺与肌肉舌，而是把牙齿磨成了厚实的碾碎齿板。虽然干粉状的虫壳碎屑屡屡让你呛咳损血，你却凭着破甲硬咬与稳健护林熬过煤林岁月，并点齐角质鳞片、双循环心脏与羊膜卵，在旱原上正面击溃了大型离片椎类！",
        scienceTitle: "为什么真实历史上此路不通，而你却通关了？",
        scienceBody: "脱离水流负压后，缺乏唾液润湿与肌肉舌推送的四足动物极易被干碎食团呛入气管，既拖慢摄食效率又伴随持续窒息风险，无法支撑陆生脊椎动物向小型高频捕食者辐射。\n本局你能通关，是因为你借厚重齿板无视节胸蜈蚣防御并在种间竞争中占得先机，且后续皮肤、循环与生殖革新全部就位；但要解锁二叠纪与双线分叉，仍需走通唾液腺与肌肉舌的正史路线。"
      },
      {
        id: "miracle_mucoderms",
        kicker: "石炭纪平行支系",
        speciesName: "润膜泥壳螈",
        latinName: "Mucoderma aridicola",
        title: "披着多糖黏液膜强渡干旱孤岛的湿皮异类",
        traitSummary: "核心偏离特征：第 2 次抉择演化【多糖锁水膜】（未演化角质鳞片）",
        summary: "没有披上角质防水鳞片，却凭多糖黏液膜保留的表皮辅助呼吸与残血续航，硬扛雨林崩溃并凭羊膜卵完成繁衍。",
        body: "当鳞木与芦木轰然倒下，你没有选择干爽的角质鳞片，而是往体表分泌了厚厚一层多糖锁水膜。干热沙风一次次把你的黏液糊成硬尘壳，喜湿体质也在干旱季风里步步吃紧；可你偏偏靠着表皮换气带来的残血捕食续航，配合双循环心脏与羊膜卵孵化，硬是在旱原上熬死了离片椎霸主！",
        scienceTitle: "为什么真实历史上此路不通，而你却通关了？",
        scienceBody: "多糖黏液膜在持续低湿度的干旱陆地上不仅蒸发损耗高，还会粘附尘土堵塞体表呼吸与分泌孔道；真实演化中，陆生羊膜动物必须依靠角蛋白角质层与胞间疏水脂质把水分蒸发率压低数十倍。\n本局你能逆势通关，是因为你充分利用残血高额捕食回复稳住血线，并借羊膜卵的濒死孵化化解了干旱连击。"
      },
      {
        id: "miracle_polypulsus",
        kicker: "石炭纪平行支系",
        speciesName: "多泵疾行螈",
        latinName: "Polypulsus erraticus",
        title: "靠四肢辅助肌泵爆发突袭封王的脉冲猎手",
        traitSummary: "核心偏离特征：第 3 次抉择演化【分布式辅助肌泵】（未演化双循环心脏）",
        summary: "放弃了心室隔膜双循环分流，却靠四肢动脉的分布式辅助肌泵打出凌厉伏击与近身冲撞，抢先淘汰了离片椎霸主。",
        body: "在陆地重力与缺氧眩晕的逼迫下，你没有在心脏里搭起心室隔膜，而是在躯干与四肢动脉里串联起了一排分布式微型肌泵。尽管缺乏中枢统一节律让你的血管不时发生逆流内耗，但四肢局部瞬时爆发力却格外凶猛——你借着强化伏击与猛烈冲撞，抢在循环崩盘前放倒了大型离片椎类！",
        scienceTitle: "为什么真实历史上此路不通，而你却通关了？",
        scienceBody: "多座缺乏中枢节律同步的分布式动脉肌泵在高速运动时极易产生压力波对冲，且无法解决肺循环与体循环的动静脉混血难题，难以支撑高代谢陆生脊椎动物长期演进。\n本局你能通关，是因为你把握了局部爆发带来的伏击回血与种间竞争额外伤害，在节律内耗拖垮自己前迅速结束了决战。"
      },
      {
        id: "miracle_fossorbatrachus",
        kicker: "石炭纪平行支系",
        speciesName: "深穴育卵螈",
        latinName: "Fossorbatrachus tenax",
        title: "未演羊膜卵却靠深穴潮泥搏出后代的掘土先驱",
        traitSummary: "核心偏离特征：第 4 次抉择选择【深穴潮泥产卵】（未演化羊膜卵）",
        summary: "点齐了唾液舌、角质鳞片与双循环心脏，唯独没有演化出羊膜卵，却靠深挖地下潮泥土穴硬生生孵出两代幼崽。",
        body: "你披上了角质鳞片、长出了双循环心脏，却在最后一道生殖关卡选择了深挖地下土穴寻找渗水层产卵。干裂的土层一次次抽干无壳胶质卵，更没有羊膜卵的濒死孵化兜底；但你借地下穴居缓冲了干旱冲击，在反复掘穴育卵中搏出了两次成功繁衍，并正面送走了盘踞泥塘的大型离片椎类！",
        scienceTitle: "为什么真实历史上此路不通，而你却通关了？",
        scienceBody: "现代部分两栖动物确实会借地下湿穴产卵避旱，但无壳胶质卵依然高度依赖局部土壤含水率，一旦气候步入二叠纪盘古大陆内陆的长期干旱，这类支系便会迅速受限于狭小微生境，无法像羊膜动物那样辐射占领整个陆地。\n本局你能通关，是因为你凭借扎实的体表防水与双循环底子扛住了繁殖失败的空窗期，最终在有限回合内搏出了两次成功孵化。"
      },
      {
        id: "miracle_amphibiosuchus",
        kicker: "石炭纪平行支系",
        speciesName: "泥泽顽固螈",
        latinName: "Amphibiosuchus relictus",
        title: "双项生理偏离却踏破煤林崩塌的孤岛异客",
        traitSummary: "核心偏离特征：两项陆地生理革新同时偏离正史（双项偏离组合）",
        summary: "在消化、皮肤、循环或生殖上同时走了两条非正史岔路，却靠兼性护林与精准战术节奏在石炭纪孤岛站稳脚跟。",
        body: "从湿润煤林跨越到干旱孤岛，本就需要消化、皮肤、循环与生殖四套系统环环相扣。你同时在两个关键环节偏离了羊膜动物正途，既要面对额外的生理摩擦，又要顶住干旱季风与离片椎霸主的双重围剿——可你硬是把两项非正史特征的局部增益揉出了奇效，在绝境里拼出了这场难以复刻的胜利！",
        scienceTitle: "为什么真实历史上此路不通，而你却通关了？",
        scienceBody: "在晚石炭世雨林崩溃与大陆干旱化的双重筛选下，同时存在两处生理短板的支系在百万年尺度上容错率偏低，很难在干旱内陆与结构完备的早期羊膜动物长期竞争。\n你在本局中以稳健的血量规划、护林时机与伏击节奏弥补了构造上的牵制，诞生了这支只存在于平行时间线的孤岛奇螈。"
      },
      {
        id: "miracle_carboniparadoxus",
        kicker: "石炭纪平行支系",
        speciesName: "石炭逆潮奇螈",
        latinName: "Carboniparadoxus mirabilis",
        title: "多重逆行却熬过煤林崩塌与旱原决战的天选孤例",
        traitSummary: "核心偏离特征：三项及以上演化抉择同时偏离正史（含四题全错路线）",
        summary: "几乎一路踩着与早期羊膜动物相反的节拍前行，却凭微操与骰运硬扛干旱孤岛、完成繁衍并淘汰了离片椎霸主。",
        body: "没有湿润的唾液舌，没有干爽的角质鳞片，甚至连双循环心脏或羊膜卵都缺席大半——按古生物史的剧本，这样一身互相拉扯的构造早在雨林崩溃后的第一场旱风里就该化作煤层化石。可你偏偏靠着破甲齿板、湿皮续航、脉冲伏击与掘穴躲旱，在危机四伏的石炭纪荒原里一路闯过了终点！",
        scienceTitle: "为什么真实历史上此路不通，而你却通关了？",
        scienceBody: "多重生理短板叠加会让种群在气候骤变期同时承受摄食受阻、体表失水、供血失衡与繁殖断代，真实历史上不可能凭这套拼装构型孕育出合弓纲与蜥形纲两大支系。\n你的这场胜利是战术调度与小概率博弈共同催生的演化孤例——要真正解锁永久分叉存档点、迈向二叠纪，仍需走通四项正史革新。"
      }
    ],

    // 植物同意/拒绝共生的全屏图文页面文案（2 段精炼故事，无冗长说明书）
    plantSymbiosisModals: {
      lepidodendronAccept: {
        scene: "carb_lepidodendron_ally",
        kicker: "林冠之约 互利共生达成",
        title: "鳞木接受了你的结盟",
        body: "高耸的鳞木低垂下密布菱形叶痕的枝干，为你撑起一片阴湿的绿伞：“我的嫩枝与孢子囊正饱受节肢动物啃食，而你那身两栖皮肤离不开浓密树冠的遮荫。藏进我的林荫里吧，我替你挡住干燥阳光，你替我清除树下虫害！”\n林冠遮蔽缓和了你的体表失水，但鳞木维持这片阴湿林冠与共生关系会分流掉全部光合收益，你必须积极驱赶啃食它的节肢动物，守住这位盟友。",
        btnText: "携手扎根煤林"
      },
      calamitesAccept: {
        scene: "carb_calamites_ally",
        kicker: "泽畔盟约 互利共生达成",
        title: "芦木接受了你的结盟",
        body: "沼泽边缘成片摇曳的巨型芦木发出沙沙低语，轮生叶片将湿润水汽锁在林下：“啃食茎叶的古虫源源不断，光靠我自己防不胜防。躲进我潮湿的茎丛阴影里吧，只要你替我猎杀这些虫害，这片林荫就向你敞开！”\n湿润茎丛缓和了你的体表失水，但芦木维持共生会分流掉全部光合收益，你必须积极驱赶啃食它的节肢动物，守住这位盟友。",
        btnText: "携手扎根水岸"
      },
      seedfernReject: {
        scene: "carb_seedfern_reject",
        kicker: "道不同不相为谋",
        title: "早期种子蕨拒绝了你的结盟",
        body: "阳光毫无遮拦地洒在干裂的红褐色高地上，矮壮的早期种子蕨在热风中纹丝不动。\n“我扎根在干燥的高地边缘，树冠低矮稀疏，给不了你两栖皮肤渴望的浓荫与湿气；沼泽里的虫害也离我很远。去低洼潮湿处找鳞木或芦木碰碰运气吧。”",
        btnText: "返回煤林另寻盟友"
      }
    },

    // 各节点剧情弹窗、地质预警与失败文案（每页严格 1–2 段，中性无剧透）
    copy: {
      r1Hint: "第 1 回合：干燥的陆地空气正在抽走你湿润皮肤的水分。请尽快在操作面板中寻找合适的陆地伙伴建立互利共生，同时稳健捕食。",
      animalRejectToast: {
        pulmonoscorpius: "普莫诺蝎冷哼一声挥舞巨螯：它只把湿滑无甲的你当成竞争对手与潜在猎物，拒绝了互利共生。",
        temnospondyl: "大型离片椎类死守着残存猎物，视你为生死死敌，拒绝了互利共生。",
        herbivore: "面对两栖掠食者，食草节肢动物根本不敢与天敌结盟，果断拒绝了互利共生。"
      },

      // 首次触发“捕食成功但不加血”的无选项提示页
      firstDrySwallowModal: {
        scene: "carb_coalforest",
        kicker: "陆地摄食受挫",
        title: "离开水流之后，连吞下一口食物都成了难题",
        body: "你明明精准咬中了猎物，却没能顺利咽下回血。在水中时，鱼类只要张口就能靠水流负压把猎物吸进喉咙；可空气密度只有水的八百分之一，负压吸食失灵了，粗糙带刺的虫壳卡在干涩咽喉里让你难以下咽。\n在完成消化系统改造前，陆地捕食将有一定概率出现咬中却未能顺利回血的情况。",
        btnText: "继续求生"
      },

      salivaSuccess: {
        scene: "carb_coalforest",
        kicker: "消化系统改造完成 获得【唾液腺与肌肉舌】",
        title: "润湿食团入喉，两栖类捕食天赋正式启动",
        body: "口腔腺体源源不断分泌出湿润黏液，配合灵活伸展的肌肉舌，干硬带刺的陆生节肢动物不再卡喉！进化特征【唾液腺与肌肉舌】已载入构型，你的两栖类捕食天赋同步激活，捕食无脊椎动物时会造成额外伤害。\n不过持续分泌黏液也会略微增加体液代谢消耗，记得保持稳定进食，同时替你的植物盟友清除林下虫害。",
        scienceTitle: "消化系统科普 为什么鱼没有口水，登陆后却长出唾液腺与舌头？",
        scienceBody: "水生鱼类靠水流负压就能把猎物直接吸进食道，水本身就是现成的润滑剂，因此鱼类既没有真正的唾液腺，也没有灵活的肌肉舌。踏上陆地后，空气既吸不动食物、也无法润湿干硬的猎物，脊椎动物才首次演化出真正意义上的唾液腺与可动肌肉舌，专门负责粘捕、润湿并将干燥食团推送入喉。",
        btnText: "继续守护煤林"
      },

      grindingAdopted: {
        scene: "carb_coalforest",
        kicker: "消化系统改造完成 获得【厚重碾碎齿板】",
        title: "厚实齿板咬穿硬壳，干粉却仍让咽喉发紧",
        body: "你的颌齿加宽磨平成厚重的碾碎齿板，进化特征【厚重碾碎齿板】已载入构型。面对节胸蜈蚣这类厚甲猎物你可以直接咬穿防御，在正面种间竞争里也更能稳住咬合。\n只是缺乏口腔湿润与推送机制，干燥的虫壳碎粉在吞咽时仍不时引发呛咳损血。先稳住血线，继续照看林下的植物盟友吧。",
        scienceTitle: "消化系统科普 光靠咬碎就能吞下干燥食物吗？",
        scienceBody: "把坚硬食物磨碎确实能减轻胃部负担，但在空气环境中，干燥细粉反而更容易粘附在咽喉黏膜上引发呛咳。陆生四足动物最终普遍依托唾液腺与肌肉舌把食物裹成湿润食团，才能安全高效地完成吞咽。",
        btnText: "继续守护煤林"
      },

      // R9 地质事件前置预警页（在 R10 石炭纪雨林崩溃前至少提前 1 回合呈现！）
      crcWarningModal: {
        scene: "carb_coalforest",
        kicker: "地质事件预警 气候异变前兆",
        title: "干冷季风掠过树冠，煤林梢头大片发黄",
        body: "原本终年闷热潮湿的赤道煤林，今天忽然刮起一阵带着凉意的干风。抬头望去，高耸的鳞木与芦木树冠边缘正成片发黄卷曲，脚下泥沼的水面也悄然浅了一截。\n南半球冰川扩张带来的气候剧变正在逼近，下一回合起煤林将迎来沉重动荡——趁着林冠尚存，抓紧把状态与血线稳住。",
        btnText: "绷紧神经，迎接剧变"
      },

      crcCollapseModal: {
        scene: "carb_arid_island",
        kicker: "地质事件：石炭纪雨林崩溃事件",
        title: "煤林轰然倒塌，你的植物盟友相继崩溃",
        body: "连绵数千万年的热带煤林沼泽在干冷气候中瓦解，鳞木与芦木大片倒伏成未来的煤层，头顶最后一片阴湿林冠随之消散。你承受了兼性互利共生伙伴崩溃带来的连带重创，失去了林冠遮蔽。\n周遭水塘也已干涸，无壳胶质卵无法在陆地孵化，种群的繁殖暂时被锁死。先稳住脚步，直面眼前的干旱荒原。",
        scienceTitle: "古生物科普 石炭纪雨林崩溃事件",
        scienceBody: "约 3.05 亿年前的晚石炭世，冰期降温与大陆拼合导致赤道热带煤林萎缩并碎裂成孤立的绿洲岛屿。高度依赖湿润沼泽的巨型石松与巨型两栖类遭受重创，耐旱的早期裸子植物与摆脱了水体束缚的羊膜动物由此崛起，改写了陆地生态格局。",
        btnText: "直面干旱荒原"
      },

      // R12 末 / R13 前生态洗牌预警
      aridShiftWarningModal: {
        scene: "carb_arid_island",
        kicker: "生态异变预警 高氧退潮与新猎手逼近",
        title: "空气变得稀薄干热，泥塘深处传来低沉嘶吼",
        body: "随着大片煤林化作枯木，大气含氧量开始从 35% 向下回落。依赖高氧维生的普莫诺蝎与巨型节肢动物显得步履迟缓，正在陆续撤离这片干热荒原。\n与此同时，远处残存的泥塘方向传来一阵沉重的水声——更耐周旋的新对手，以及适应干旱林地的新一批昆虫，很快就要踏入这片领地。",
        btnText: "做好迎战准备"
      },

      keratinSuccess: {
        scene: "carb_arid_island",
        kicker: "皮肤系统改造完成 获得【角质鳞片】",
        title: "防水鳞甲锁住生机，你告别了体表失水",
        body: "表皮外层角蛋白与疏水脂质屏障封住了水分蒸发通道！进化特征【角质鳞片】已载入构型，你不再受裸皮干燥失水困扰，同时也失去了喜湿属性。\n不过硬质鳞甲在循环系统尚未升级前会让正面缠斗略显笨重。接下来稳健捕食并善用潜行伏击续航，留意荒原上的新动静。",
        scienceTitle: "皮肤系统科普 皮肤锁水的真正功臣不只是鳞片",
        scienceBody: "单纯的角蛋白层其实仍会缓慢透水。陆生脊椎动物真正的防水核心是填充在角质层细胞间隙中的中性脂质与神经酰胺层，它们像砖墙缝隙里的防水水泥一样把体表水分蒸发率压低了数十倍，这一底层结构至今仍保留在鸟类与人类的皮肤里。",
        btnText: "继续荒原求生"
      },

      mucusAdopted: {
        scene: "carb_arid_island",
        kicker: "皮肤系统改造完成 获得【多糖锁水膜】",
        title: "厚重黏液护住表皮换气，沙风却带来新麻烦",
        body: "你扩增了真皮黏液腺，用致密多糖黏液裹住全身，进化特征【多糖锁水膜】已载入构型。保留下来的表皮辅助换气让你在残血捕食时回复更稳，也缓和了裸皮急剧蒸腾。\n但黏液在干热沙风里容易粘尘结壳耗血，且你依然保留着喜湿属性，面对干旱气候冲击时仍需格外谨慎。",
        scienceTitle: "皮肤生理科普 为什么两栖类黏液难以替代角质层？",
        scienceBody: "两栖类皮肤分泌的多糖黏液能在林下湿润环境中减缓失水并维持表皮气体交换，但在风沙与低湿荒原中会迅速失水板结。想要长久驻留干旱内陆，陆生脊椎动物最终还是演化出了低透水性的角质脂质屏障。",
        btnText: "继续荒原求生"
      },

      circulationSuccess: {
        scene: "carb_arid_island",
        kicker: "循环系统改造完成 获得【双循环心脏】",
        title: "体肺分流就位，你的耐力与爆发稳步跃升",
        body: "心室隔膜成功把低压肺循环与高压体循环分流开来，富含氧气的动脉血顺畅冲上大脑与四肢！进化特征【双循环心脏】已载入构型，你克服了陆地重力下的供血负荷，也消除了厚重鳞甲带来的缠斗迟滞。\n只是高压体循环需要稳定供能，切忌连续断粮；而四周最后几处泥塘也在不断萎缩，种群依然无法繁殖。",
        scienceTitle: "循环系统科普 为什么陆地动物不能只靠一颗鱼心？",
        scienceBody: "鱼类是一心房一心室的单循环，血液流经细密的鳃毛细血管后血压骤降，全靠水体浮力勉强流回全身。登陆后对抗重力必须把体循环血压拉高，但同样的高压会直接冲破娇嫩的肺毛细血管；因此陆生脊椎动物必须演化出体循环高压、肺循环低压的双循环心脏。",
        btnText: "坚守荒原"
      },

      distributedAdopted: {
        scene: "carb_arid_island",
        kicker: "循环系统改造完成 获得【分布式辅助肌泵】",
        title: "四肢动脉接力泵血，爆发凌厉却偶有内耗",
        body: "你在躯干与四肢动脉中演化出多座微型肌泵接力推送血液，进化特征【分布式辅助肌泵】已载入构型。四肢局部瞬时供血增强，让你的潜行伏击续航与种间竞争冲撞都更有力。\n不过分散肌泵缺乏中枢统一节律，高强度周旋后偶尔会出现血流紊乱损耗。继续稳住捕食节奏，寻找打破繁殖僵局的契机。",
        scienceTitle: "循环生理科普 为什么脊椎动物没有演化出多颗心脏？",
        scienceBody: "头足类（如章鱼）确实演化出了两颗鳃心与一颗体心的多泵架构，但其血压与代谢节律远低于高活跃陆生脊椎动物。在需要高频奔跑的陆地环境中，分散肌泵容易出现压力波失步与混血内耗，由单一强健心室分流体肺循环才是更稳健的方案。",
        btnText: "坚守荒原"
      },

      // R19 泥塘干裂预警（在 R20 生殖抉择前提前 1 回合预警）
      dryPondWarningModal: {
        scene: "carb_arid_island",
        kicker: "环境警报 最后泥塘濒临干涸",
        title: "残存泥塘裂开龟纹，生殖枷锁已到临界点",
        body: "荒原上最后一洼浑浊泥水也在烈日下缩成了巴掌大小，连盘踞在那里的大型离片椎类都开始焦躁地来回踱步。原本指望雨季回暖就能产卵的幻想落空了。\n如果再不改变产卵方式，哪怕你能在这片旱原活下来，这一支系也将无声断代。",
        btnText: "准备迎接生殖抉择"
      },

      amnioteSuccess: {
        scene: "carb_arid_island",
        kicker: "生殖系统改造完成 获得【羊膜卵】",
        title: "随身携带私人小池塘，你成为了最早的羊膜动物",
        body: "你在壳内构筑出羊膜、尿囊、绒毛膜与卵黄囊的精妙结构，进化特征【羊膜卵】已载入构型，你正式晋升为基部羊膜动物。你的先天属性转为喜干、免疫干旱冲击，陆地繁殖锁定全面解除，并激活了濒死应急孵化能力。\n虽然产出厚壳高营养蛋会先耗费少量体力，但你终于迎来了决战时刻：完成 2 次旱地繁殖，并淘汰死守残存泥塘的大型离片椎类！",
        scienceTitle: "生殖系统科普 羊膜卵为何是征服大陆的通行证？",
        scienceBody: "羊膜囊在蛋壳内为胚胎包住了一汪自备的羊水池塘，卵黄囊备齐发育全程的营养干粮，尿囊专门安全囤放代谢废物，绒毛膜紧贴多孔蛋壳负责呼吸换气。从此脊椎动物再也不必为了产卵而回到水边，真正开启了征服大陆腹地的时代。",
        btnText: "开启最终决战"
      },

      burrowAdopted: {
        scene: "carb_arid_island",
        kicker: "生殖策略改造完成 获得【深穴潮泥产卵】",
        title: "掘地寻湿避开烈日，你在土穴中重启繁衍",
        body: "你在龟裂的荒原深处掘出避光土穴，借助深层渗水潮泥重启了陆地繁殖，进化特征【深穴潮泥产卵】已载入构型。深穴藏身替你缓冲了一部分地面干旱冲击，繁殖锁定也随之解除。\n不过无壳胶质卵在干土里仍有不小的失水失败风险。现在放手一搏：完成 2 次成功的旱地繁殖，并淘汰盘踞泥塘的大型离片椎类！",
        scienceTitle: "发育生态科普 穴居护卵能替代羊膜卵吗？",
        scienceBody: "部分现代两栖动物（如蚓螈与某些雨蛙）确实通过地下潮湿土穴产卵来摆脱开放水体，但这种方案严重依赖局部土壤湿度，卵囊一旦遇到连年干旱仍会迅速干瘪，无法像带壳羊膜卵那样支撑族群向广袤内陆扩张。",
        btnText: "开启最终决战"
      },

      // 失败与彩蛋结算文案（全部细化具体死因，避免笼统兜底）
      deathReasons: {
        noAllianceDry: {
          kicker: "演化支系中断 陆地干涸",
          title: "风干标本",
          body: "裸露湿润的两栖皮肤在开阔陆地上扛不住持续蒸腾，单靠进食与繁殖补不回越来越快的失水。",
          scienceTitle: "生理生态科普 两栖类皮肤的透水宿命",
          scienceBody: "早期两栖类缺乏致密的角质防水屏障，皮肤既薄又湿润，在干燥空气中的水分蒸发速率接近一滩敞口清水，因此必须依托高湿荫蔽微生境才能在陆地活动。"
        },
        obligateCollapse: {
          kicker: "演化支系中断 同生共死",
          title: "煤层葬礼",
          body: "你与煤林植物缔结了不可分割的专性互利共生。当石炭纪雨林崩溃事件摧毁了你的植物伙伴，按照自然法则，你也随之在同一瞬间退场。",
          scienceTitle: "古生态科普 特化者的崩溃陷阱",
          scienceBody: "演化史上，高度专性特化于单一稳定生境的物种往往在黄金时代如鱼得水，却在气候突变、基础生产者崩盘时连带消失；保留一定生态弹性的类群才更有机会熬过危机。"
        },
        allyEatenEarly: {
          kicker: "演化支系中断 林冠早夭",
          title: "牢不可破的联盟",
          body: "植物加入互利共生后会因维持林冠而分流光合产物，只能依靠共生回血维生。你未能及时清除围啃盟友的食草节肢动物，导致林冠提前崩溃，失去遮蔽的你很快被干燥吞噬。",
          scienceTitle: "生态学科普 互利共生不是单方面索取",
          scienceBody: "自然界中许多植物与捕食性动物的互利关系建立在庇护与除虫的双向交换上。如果捕食者无法压制植食性害虫，宿主植物便会衰亡，庇护关系也随之瓦解。"
        },
        wrongDigestGrind: {
          kicker: "消化改造失误 咽喉呛咳",
          title: "石炭纪干噎冠军",
          body: "厚重齿板把虫壳磨成了干燥细粉，却因缺乏湿润与推送机制频频呛咳损血，你在反复干噎中耗尽了生机。"
        },
        wrongDigestSoakEgg: {
          kicker: "陆地摄食彩蛋 选项 B",
          title: "石炭纪浣熊",
          body: "你的思路颇为环保，每次抓到肥美的古蟑螂都吭哧吭哧叼回水塘泡软再吸。可惜半路上总会被蹲守在灌木里的普莫诺蝎连虫带人一起截胡；好不容易冲进水塘，松口一泡，猎物又顺着水流漂得无影无踪。",
          scienceTitle: "行为生态科普 浣熊真的在洗食物吗？",
          scienceBody: "现代浣熊常把食物放进水里搓揉，看起来像在泡软或讲卫生，其实是因为它们前爪布满高密度触觉神经，沾水能让角质层变软、触觉灵敏度提升，方便检查食物里有没有硬刺或异物。"
        },
        wrongIntegMucus: {
          kicker: "皮肤改造失误 泥壳失水",
          title: "原味叫花蜥",
          body: "厚重多糖黏液在干热沙风里粘满枯叶与煤尘，在你体表糊成了一层硬泥壳，加上喜湿体质难以招架干旱季风，你最终倒在了荒原上。"
        },
        wrongIntegCamelEgg: {
          kicker: "皮肤适应彩蛋 选项 C",
          title: "骆驼式的生存智慧",
          body: "你把肚皮灌得像水袋一样圆滚滚的，雄赳赳气昂昂踏上了干旱荒原。可惜裸露透水的两栖皮肤很快就把辛苦囤下的水蒸腾得一干二净，你在脱水中干涸倒下。",
          scienceTitle: "生理学科普 沙漠动物耐旱的真正底牌",
          scienceBody: "骆驼之所以能在沙漠里长时间不喝水，一方面驼峰中储存的脂肪在体内氧化代谢时确实能产生大量代谢水，另一方面更离不开低蒸发率的防水表皮、鼻腔冷凝回水结构与浓缩尿液的节水肾脏。如果没有防水皮肤兜底，单靠囤水或代谢产水都会迅速蒸腾殆尽。"
        },
        wrongCircDistributed: {
          kicker: "循环改造失误 节律内耗",
          title: "同步崩溃",
          body: "分散在躯干与四肢的辅助肌泵缺乏中枢统一节律，高强度追逐与缠斗中彼此逆流内耗，你在血流紊乱中倒在了荒原上。"
        },
        wrongCircPauseEgg: {
          kicker: "循环改造彩蛋 选项 A",
          title: "省电关机",
          body: "脊椎动物大脑神经细胞对缺氧的忍耐力只有短短几分钟。你满怀信心地按下了心脏暂停键，然后就再也没有然后了。",
          scienceTitle: "生理学科普 休眠能降速，不能断电",
          scienceBody: "冬眠动物或潜水龟类确实能把心率压低到每分钟一两次以节能，但绝不会在常温活跃期停止跳动，否则脑组织会立刻不可逆坏死。"
        },
        wrongReproBurrow: {
          kicker: "生殖策略失误 胶质卵干瘪",
          title: "守不住的胶质卵",
          body: "连年干旱把地下土层抽干成了硬砖，埋在土穴里的无壳胶质卵屡屡干瘪失败，加上缺少濒死孵化兜底，你的支系最终在干旱荒原中无声断代。"
        },
        wrongReproVivipary: {
          kicker: "生殖改造彩蛋 选项 B",
          title: "在肠子里孕育胎儿",
          body: "你急着搞体内胎生，却忘了自己连子宫和胎盘的基础都还没有——受精卵无处安放，只好被迫塞进肠道里碰运气！缺乏绒毛膜、尿囊与免疫隔离的胚胎很快在消化道里缺氧腐败，致命感染带走了母体。",
          scienceTitle: "发育生物学科普 胎盘来自何方？",
          scienceBody: "哺乳动物与部分胎生爬行动物的胎盘，恰恰是由羊膜卵中的绒毛膜与尿囊特化改造而来的；而专门容纳胚胎的子宫也需要输卵管特化演化。没有这些基础结构打底就强行胎生，反而会触发致命危机。"
        },
        parasiteDrainedCarb: {
          kicker: "演化支系中断 寄生失血",
          title: "寄生螨的移动血包",
          body: "石炭纪寄生螨悄无声息地攀上你的体表持续吸血。你在忙于护林与荒原周旋时忘了做自我清洁，最终被这位不起眼的小房客抽走了最后一口气。"
        },
        bossDuelKO: {
          kicker: "演化支系中断 霸主角力落败",
          title: "倒在泥塘霸主的宽颌下",
          body: "在与大型离片椎类或普莫诺蝎的正面种间竞争中，你在骰点与体能的拉锯里耗尽了血线，遗憾止步于石炭纪荒原。"
        },
        aridCrcExhaustion: {
          kicker: "演化支系中断 旱原气候损耗",
          title: "熬不过旱原季风",
          body: "雨林崩溃后的连绵干旱一次次冲击着尚未转为喜干的身躯。你撑过了煤林倒塌，却还是在旷日持久的旱原季风里耗干了生机。"
        },
        starvation: {
          kicker: "演化支系中断 能量枯竭",
          title: "荒原饿殍",
          body: "连续两回合未成功捕食会触发饥饿扣血。你在荒原的断粮消耗中耗尽了最后的生机。"
        },
        collapseDeath: {
          kicker: "演化支系中断 生态崩溃",
          title: "吃绝户的代价",
          body: "场上食草动物全部退场满三回合后，食肉动物将不可避免地陷入连带淘汰。失去猎物基础的捕食者终究无法独自存活。"
        },
        crcBurstDeath: {
          kicker: "演化支系中断 雨林崩溃重击",
          title: "雨林重击",
          body: "石炭纪雨林崩溃事件叠加兼性互利共生伙伴倒下的连带扣血，在短短两回合内带来了沉重打击。下次记得在气候预警响起时提前拉高血线。"
        },
        timeout: {
          kicker: `演化目标未达成 第 ${MAX_ROUNDS} 回合末`,
          title: "慢了一步的旱原决战",
          body: `你熬到了第 ${MAX_ROUNDS} 回合，却没能同时完成两次成功的旱地繁殖并淘汰大型离片椎类。`
        },
        freePlay: {
          kicker: "演化支系中断 石炭纪洗牌",
          title: "你的支系止步于石炭纪荒原",
          body: "从高氧煤林到干旱孤岛的跨越危机四伏。你的支系未能挺过石炭纪的生态巨变。"
        }
      },

      // 终局基部类群科普与双线分叉（无对错、永久存档点）
      branching: {
        kicker: "石炭纪通关 基部羊膜动物分叉节点",
        title: "欢迎来到陆地演化的伟大十字路口",
        body: "你终于摆脱了水体的束缚，淘汰了固守旧泥塘的大型离片椎类，在干旱荒原上独立繁衍出了新一代羊膜动物。雨林崩溃将连绵的大陆切割成了一座座彼此隔离的生态孤岛，站在这片荒原上的你，正处于羊膜动物演化树的基部类群。",
        scienceTitle: "演化生物学科普 什么是基部类群？",
        scienceBody: "基部类群指的是两个或多个姊妹支系在演化树上分道扬镳之前的早期共同类群。它绝不意味着低等或落后，恰恰相反，它代表着一套已经成熟的祖先核心蓝图（拥有【羊膜卵】【角质鳞片】【双循环心脏】与【唾液腺与肌肉舌】），只是尚未朝某一个方向高度特化，因此手里握着通往不同未来的钥匙。",
        branchPageTitle: "演化十字路口：两条平行的伟大征途",
        branchPageKicker: "石炭纪终局 永久分叉存档点",
        fairnessNote: "接下来的两个选择没有任何对错与高低之分，只是两条平行的演化路线。它们通往不同的后续纪元剧情与单机最终成就，且两条路线彼此独立。\n系统已在此为你设立永久分叉存档点：无论你现在选择哪一条路线，之后都可以随时返回石炭纪的这个节点体验另一条线，两条线的进度与最终成就都会各自保存。",
        options: [
          {
            key: "synapsid",
            label: "路线 A：合弓纲（单弓类之路）",
            traitName: "单下颞颥孔",
            sub: "头骨眼眶后方演化出一对下颞颥孔，为更强壮的咀嚼肌留出空间，走尿素排泄与异型齿演化潜能路线。代表早期先驱为古窗龙，未来将走向二叠纪兽孔目与哺乳动物时代。"
          },
          {
            key: "sauropsid",
            label: "路线 B：蜥形纲（双孔类之路）",
            traitName: "双颞颥孔",
            sub: "头骨眼眶后方演化出上下两对颞颥孔，头骨轻盈灵活，走节水的尿酸排泄路线。代表早期先驱为林蜥与油页岩蜥，未来将走向爬行类、恐龙与鸟类时代。"
          }
        ]
      },

      victoryConfirmed: {
        synapsid: {
          kicker: "石炭纪通关 已锁定合弓纲路线",
          title: "单下颞颥孔开启，你踏上了通往哺乳类的漫长史诗",
          body: "你的头骨眼眶后方打开了第一扇下颞颥孔，强健的咬肌与更精细的颌部力学正在重塑你的面容。特征【单下颞颥孔】已记入你的演化档案。\n石炭纪的煤林已化作深埋地下的黑金，前方的二叠纪超级大陆正等待合弓纲的率先崛起。你随时可以通过石炭纪的永久分叉存档点返回，另开一条蜥形纲平行路线。"
        },
        sauropsid: {
          kicker: "石炭纪通关 已锁定蜥形纲路线",
          title: "双颞颥孔开启，你踏上了通往恐龙与飞鸟的壮阔征途",
          body: "你的头骨眼眶后方打开了上下两对颞颥孔，轻盈敏捷的体态与节水的代谢让你在干旱大陆游刃有余。特征【双颞颥孔】已记入你的演化档案。\n石炭纪的煤林已化作深埋地下的黑金，前方的二叠纪荒原与中生代天空正静候蜥形纲的降临。你随时可以通过石炭纪的永久分叉存档点返回，另开一条合弓纲平行路线。"
        }
      }
    }
  };

  if (global.I18n && typeof global.I18n.registerDict === "function") {
    global.I18n.registerDict("zh-CN", {
      "carb.title": "第五关 石炭纪",
      "trait.saliva_tongue": "唾液腺与肌肉舌",
      "trait.saliva_tongue.short": "唾液肌肉舌",
      "trait.grinding_teeth": "厚重碾碎齿板",
      "trait.grinding_teeth.short": "碾碎齿板",
      "trait.keratin_scales": "角质鳞片",
      "trait.keratin_scales.short": "角质鳞片",
      "trait.mucus_coat": "多糖锁水膜",
      "trait.mucus_coat.short": "多糖锁水膜",
      "trait.double_circulation": "双循环心脏",
      "trait.double_circulation.short": "双循环心脏",
      "trait.distributed_hearts": "分布式辅助肌泵",
      "trait.distributed_hearts.short": "辅助肌泵",
      "trait.amniotic_egg": "羊膜卵",
      "trait.amniotic_egg.short": "羊膜卵",
      "trait.burrow_eggs": "深穴潮泥产卵",
      "trait.burrow_eggs.short": "深穴产卵",
      "trait.synapsid_fenestra": "单下颞颥孔",
      "trait.synapsid_fenestra.short": "单下颞颥孔",
      "trait.diapsid_fenestra": "双颞颥孔",
      "trait.diapsid_fenestra.short": "双颞颥孔"
    });
    global.I18n.registerDict("en-US", {
      "carb.title": "Ch. 5 Carboniferous",
      "trait.saliva_tongue": "Salivary Glands & Muscular Tongue",
      "trait.saliva_tongue.short": "Muscular Tongue",
      "trait.grinding_teeth": "Heavy Grinding Tooth Plates",
      "trait.grinding_teeth.short": "Grinding Plates",
      "trait.keratin_scales": "Keratinized Scales",
      "trait.keratin_scales.short": "Keratin Scales",
      "trait.mucus_coat": "Polysaccharide Mucus Coat",
      "trait.mucus_coat.short": "Mucus Coat",
      "trait.double_circulation": "Double-Circuit Heart",
      "trait.double_circulation.short": "Dual Heart",
      "trait.distributed_hearts": "Distributed Arterial Pumps",
      "trait.distributed_hearts.short": "Arterial Pumps",
      "trait.amniotic_egg": "Amniotic Egg",
      "trait.amniotic_egg.short": "Amniotic Egg",
      "trait.burrow_eggs": "Moist-Burrow Egg Laying",
      "trait.burrow_eggs.short": "Burrow Eggs",
      "trait.synapsid_fenestra": "Synapsid Fenestra",
      "trait.synapsid_fenestra.short": "Synapsid Skull",
      "trait.diapsid_fenestra": "Diapsid Fenestrae",
      "trait.diapsid_fenestra.short": "Diapsid Skull"
    });
  }

  global.CARBONIFEROUS_PORTRAITS = CARBONIFEROUS_PORTRAITS;
  global.CARBONIFEROUS_LEVEL_5 = CARBONIFEROUS_LEVEL_5;
})(window);
