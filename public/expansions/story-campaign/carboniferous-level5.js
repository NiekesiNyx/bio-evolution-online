// ============================================================================
// 《竞生岛》单机剧情扩展包 第五关：石炭纪 剧本与美术数据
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
    "大型离片椎两栖霸主": artUrl("portrait-temnospondyl.webp"),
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
        taxonomicGroup: "节肢动物",
        hp: 4,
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
        taxonomicGroup: "节肢动物",
        hp: 5,
        talent: "高氧时代催生的巨型陆生蝎类；免疫地质事件伤害，高氧期外骨骼厚重，不接受与两栖类结盟",
        attributes: ["适应高氧", "喜湿"]
      },
      {
        pid: 2,
        name: "西洛锡安螈",
        species: "西洛锡安螈",
        emoji: "🦎",
        role: "食肉动物",
        taxonomicGroup: "两栖动物",
        hp: 4,
        isSelf: true,
        talent: "早石炭世最原始的有尾两栖类；先天适应高氧、喜湿，r/K 策略不典型，每 2 回合可繁殖一次",
        attributes: ["适应高氧", "喜湿"],
        traits: [
          { id: "spine", name: "脊椎", desc: "继承自泥盆纪的骨化脊柱结构，脱离水体浮力独立承载陆地重力。" },
          { id: "primitive_jaw", name: "初生颌", desc: "继承自志留纪的上下颌结构，赋予主动捕猎能力。" },
          { id: "teeth", name: "颌齿", desc: "锐利的有颌类真齿，提升撕咬穿透力。" },
          { id: "myelin", name: "髓鞘", desc: "神经轴突脂质绝缘层，保证神经信号高速跳跃传导。" },
          { id: "paired_nostrils", name: "成对鼻孔", desc: "双侧立体嗅觉定位器官。" },
          { id: "neck_joint", name: "颈关节雏形", desc: "头骨与肩带间的活动裂隙雏形，提供初步转向能力。" },
          { id: "semicircular", name: "三对半规管", desc: "内耳三维空间平衡系统。" },
          { id: "efficient_kidney", name: "高效肾脏", desc: "继承自泥盆纪淡水的肾小球排泄与体液调节结构。" },
          { id: "primitive_lung", name: "原始肺", desc: "由鱼鳔血管化特化而来的空气呼吸囊，支持在陆地呼吸空气。" },
          { id: "weight_bearing_limbs", name: "承重四肢", desc: "由偶鳍改造而来的带指趾骨骼四肢，支撑躯干在陆地爬行。" },
          { id: "landing", name: "登陆", desc: "告别四亿年水生演化阶段，踏上陆地新世界的里程碑。" }
        ]
      },
      {
        pid: 3,
        name: "节胸蜈蚣",
        species: "节胸蜈蚣",
        emoji: "🐛",
        role: "食草动物",
        taxonomicGroup: "节肢动物",
        hp: 4,
        talent: "石炭纪高氧煤林的巨型植食多足类；免疫地质事件伤害，偏好啃食高大湿生煤林植物",
        attributes: ["适应高氧", "喜湿"]
      },
      {
        pid: 4,
        name: "古蟑螂",
        species: "古蟑螂",
        emoji: "🪳",
        role: "食草动物",
        taxonomicGroup: "节肢动物",
        hp: 4,
        talent: "石炭纪繁盛的原始蜚蠊类昆虫；免疫地质事件伤害，繁殖迅速，偏好啃食林下嫩枝与孢子",
        attributes: ["适应高氧", "喜湿"]
      },
      {
        pid: 5,
        name: "古网翅目昆虫",
        species: "古网翅目昆虫",
        emoji: "🦋",
        role: "食草动物",
        taxonomicGroup: "节肢动物",
        hp: 4,
        talent: "石炭纪特有的原始六翅植食昆虫；免疫地质事件伤害，常栖息于鳞木与芦木枝干上吸食汁液",
        attributes: ["适应高氧", "喜湿"]
      },
      {
        pid: 6,
        name: "鳞木",
        species: "鳞木",
        emoji: "🌳",
        role: "植物",
        taxonomicGroup: "蕨类植物 石松纲",
        hp: 10,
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
        taxonomicGroup: "蕨类植物 楔叶纲",
        hp: 10,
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
        taxonomicGroup: "蕨类植物 种子蕨纲",
        hp: 10,
        isInfiniteHp: false,
        talent: "扎根于干燥高地边缘的原始种子植物；耐旱性强，但树冠稀疏低矮，无法提供浓密湿荫",
        attributes: ["喜干"]
      }
    ],

    // 阶段替补物种配置
    stageRosters: {
      temnospondylBoss: {
        name: "大型离片椎两栖霸主",
        species: "大型离片椎两栖霸主",
        emoji: "🐊",
        role: "食肉动物",
        taxonomicGroup: "两栖动物",
        hp: 5,
        talent: "石炭纪中晚期的巨型离片椎掠食者；死守残存泥塘，会主动抢食并向你发起种间竞争",
        attributes: ["喜湿"]
      },
      aridHerbivore3: {
        name: "原始直翅目",
        species: "原始直翅目",
        emoji: "🦗",
        role: "食草动物",
        taxonomicGroup: "节肢动物",
        hp: 4,
        talent: "石炭纪晚期适应较干旱林地的原始直翅目昆虫，行动敏捷",
        attributes: ["喜干"]
      },
      aridHerbivore5: {
        name: "原始甲虫",
        species: "原始甲虫",
        emoji: "🪲",
        role: "食草动物",
        taxonomicGroup: "节肢动物",
        hp: 4,
        talent: "前翅开始革质化的早期甲虫祖先，能耐受干旱荒原气候",
        attributes: ["喜干"]
      },
      cordaitesPlant: {
        name: "科达树",
        species: "科达树",
        emoji: "🌲",
        role: "植物",
        taxonomicGroup: "裸子植物",
        hp: 10,
        isInfiniteHp: false,
        talent: "取代崩塌煤林的高大早期裸子植物，深根耐旱",
        attributes: ["喜干"]
      },
      walchiaPlant: {
        name: "早期针叶树",
        species: "早期针叶树",
        emoji: "🌲",
        role: "植物",
        taxonomicGroup: "裸子植物",
        hp: 10,
        isInfiniteHp: false,
        talent: "石炭纪晚期在干旱高地扩张的原始针叶树，叶片缩成鳞片状减少蒸腾",
        attributes: ["喜干"]
      }
    },

    // 开场三屏序幕（新增第 2 屏介绍有尾两栖类身份，第 1 与第 3 屏严格采用用户定稿）
    introSlides: [
      {
        kicker: "石炭纪 3.59 亿年前 盟约、兴衰、分道扬镳",
        title: "初登煤林：高氧巨兽与无边的沼泽",
        body: "告别泥盆纪干涸的河口后，你沿着潮湿的泥岸一路深入大陆，成为了早石炭世第一批真正活跃在陆地上的两栖动物。眼前是一片由数十米高的鳞木与芦木织成的无边煤林沼泽，空气中弥漫着高达 35% 的浓烈氧气，这极大加强了节肢动物的代谢率，从而催生出各种数米长的史前巨虫；而你，这个刚刚登陆不久的晚辈，也已经适应了高浓度的氧气。本关你的先天属性是：适应高氧、喜湿。\n\n尽管两栖动物在生活史上总体偏向 r 策略，但你的 r/K 策略属性尚不典型，因此在本关，你每两回合可以繁殖一次。",
        scene: "carb_coalforest",
        btnText: "继续"
      },
      {
        kicker: "你的身份 最原始的有尾两栖类",
        title: "西洛锡安螈：刚刚踏上泥岸的陆地晚辈",
        body: "此刻的你是西洛锡安螈，属于最早踏上陆地的有尾两栖类，也是所有陆生四足动物中最原始的那一类。你的身躯修长，身后拖着一条类似蝾螈的长尾，四肢向躯干两侧伸展贴地爬行。\n\n你保留着许多从鱼类祖先沿袭下来的原始构造，动作尚显笨拙，既没有坚固的外壳，也没有庞大的体型。面对这片陌生而险峻的新大陆，每一步适应都关乎生死。",
        scene: "carb_coalforest",
        btnText: "继续"
      },
      {
        kicker: "陆地生存法则",
        title: "裸露之躯，无法独自承受大陆的干燥",
        body: "虽然你已经带着【承重四肢】【原始肺】与【高效肾脏】踏上了陆地，但你依然披着一层湿润透水的两栖皮肤。离开水体暴露在陆地空气中，体表水分会以惊人的速度流失，如果不采取措施，将会对你造成生命危险；拖得越久，你受到的伤害就越严重。\n\n唯有找到合适的陆地伙伴，你才可能在这片新大陆站稳脚跟。",
        scene: "carb_coalforest",
        btnText: "踏入石炭纪煤林"
      }
    ],

    // 4 次核心选择题（金色标题精简至一行内，1x4 布局，无剧透无【】提示）
    choices: {
      digestion: {
        kicker: "第 1 次抉择 消化系统改造",
        title: "捕食屡屡受挫，你决定如何改造消化系统？",
        body: "前几个回合里，干燥带刺的陆生节肢动物一次次卡在干涩的咽喉里，让你空有猎物却难以下咽。面对陆地摄食的燃眉之急，你必须立刻选定一项消化系统改造方向：",
        options: [
          {
            key: "grinding_teeth",
            label: "A. 演化厚重碾碎齿板",
            sub: "将颌齿全面加宽磨平，先用厚实齿板把节肢动物外骨骼压碎磨细，再尝试吞咽"
          },
          {
            key: "saliva_tongue",
            label: "B. 演化口腔黏液腺与肌肉舌",
            sub: "让口腔持续分泌湿润黏液包裹干燥食物，同时强化底舌骨骼与肌肉推送食团入喉"
          },
          {
            key: "thick_esophagus",
            label: "C. 加粗食道肌肉强力挤压",
            sub: "省去口腔处理步骤，大幅加粗食道环状平滑肌，靠强力蠕动把整只猎物硬挤进胃部"
          },
          {
            key: "soak_in_pond",
            label: "D. 抓到虫子叼回水塘泡软",
            sub: "既然水里吸食又顺手又省力，不如把陆地昆虫叼回泥塘泡透了再一口吸进去"
          }
        ]
      },

      integument: {
        kicker: "第 2 次抉择 皮肤系统改造",
        title: "林冠化作枯木，你如何应对干燥季风？",
        body: "随着盟友在雨林崩溃中倒下，头顶最后的阴湿遮蔽彻底消失。干燥的热风直接刮在你薄而透水的两栖皮肤上，水分流失骤然失控。你必须立刻做出抉择：",
        options: [
          {
            key: "keratin_scales",
            label: "A. 表皮角质化形成致密鳞片",
            sub: "推动表皮角蛋白角质化并嵌入疏水脂质层，从物理与化学双层面封死水分蒸发通道"
          },
          {
            key: "mucus_coat",
            label: "B. 分泌高黏度多糖锁水膜",
            sub: "扩增真皮黏液腺，用持续分泌的致密湿润黏液包裹全身以减缓体表蒸发"
          },
          {
            key: "sweat_glands",
            label: "C. 演化皮下汗腺与散热网",
            sub: "通过主动调节体表排液与局部蒸发降温，抵消干燥酷热带来的表皮灼伤"
          },
          {
            key: "camel_water",
            label: "D. 把大量的水提前囤积在体内",
            sub: "趁着泥沼尚未彻底蒸发，拼命在皮下与体腔深处储备海量水分，靠吃老本硬熬旱季"
          }
        ]
      },

      circulation: {
        kicker: "第 3 次抉择 循环系统改造",
        title: "离开水体浮力后，血液输送全面告急",
        body: "上一回合长距离追猎后的剧烈眩晕让你警铃大作。脱离水体浮力后，血液对抗重力回流并泵向大脑的阻力成倍飙升；在开阔旱原上反复奔跑与周旋又大幅拉高了全身耗氧负荷，你的心脏已不堪重负。你必须立刻升级血液输送方案：",
        options: [
          {
            key: "capillary_expansion",
            label: "A. 扩增全身毛细血管网密度",
            sub: "在肌肉、皮肤与大脑深处成倍铺设细密毛细血管网，大幅缩短氧气扩散距离以缓解组织缺氧"
          },
          {
            key: "double_circulation",
            label: "B. 演化心室隔膜与双循环分流",
            sub: "在心室内构建肌性隔膜，保持低压保护脆弱肺血管，同时单独拉高泵向全身的动脉血压"
          },
          {
            key: "distributed_hearts",
            label: "C. 动脉串联多座辅助肌泵",
            sub: "在躯干与四肢动脉中演化分布式微型肌泵与瓣膜接力推送血液，逐段克服陆地重力阻力"
          },
          {
            key: "pause_heart",
            label: "D. 平时心脏停跳以极致省电",
            sub: "既然陆地供血如此耗能，不如平时静止停跳降低消耗，等猎物爬到嘴边再一键重启"
          }
        ]
      },

      reproduction: {
        kicker: "第 4 次抉择 生殖系统改造",
        title: "即使你已不再害怕干旱，你仍然无法离开水产卵",
        body: "你终于能在干旱的内陆稳住自己的性命，可方圆数十里内最后一片沼泽也已干裂成硬土。你产下的无壳胶质卵一离开水便迅速干瘪，种群的繁殖已被彻底锁死。面对最后一道生殖壁垒，你决定：",
        options: [
          {
            key: "parental_care",
            label: "A. 加强亲代抚育与持续护卵",
            sub: "亲代轮流用湿润体表严密包裹卵群，并频繁往返寻找微弱露水与潮湿腐殖质润湿卵囊"
          },
          {
            key: "premature_viviparity",
            label: "B. 转为体内滞留发育与胎生",
            sub: "彻底放弃体外产卵，直接将受精卵滞留在湿润安全的母体输卵管内直至幼体成形"
          },
          {
            key: "burrow_eggs",
            label: "C. 改为地下深穴产卵与穴居",
            sub: "深挖地下避光土穴并在深层泥土中产卵，借地下土层隔绝烈日与干燥季风"
          },
          {
            key: "amniotic_egg",
            label: "D. 演化多层胚胎膜与透气保护壳",
            sub: "在卵内构筑独立液囊、营养卵黄、储废囊腔与换气薄膜，外覆坚韧透气外壳供旱地独立发育"
          }
        ]
      }
    },

    // 植物同意/拒绝共生的全屏图文页面文案（采用原生 sc-cinema-stage 全屏布局）
    plantSymbiosisModals: {
      lepidodendronAccept: {
        scene: "carb_lepidodendron_ally",
        kicker: "林冠之约 互利共生达成",
        title: "鳞木接受了你的结盟",
        body: "高耸入云的鳞木低垂下密布菱形叶痕的枝干，为你撑起一片终年阴湿的巨伞。\n\n“我的嫩枝与孢子囊正饱受节肢动物的疯狂啃食，而你那身湿润的两栖皮肤离不开我浓密树冠的遮荫。藏进我的林荫里吧，我替你挡住干燥的阳光，你替我清除树下的虫害！”\n\n机制说明：结盟后，你受到的陆地干燥伤害将显著降低，而互利共生又会带来每回合 0.5 血量的增益。但请注意：植物加入互利共生后将放弃光合作用，请务必主动清除啃食鳞木的食草节肢动物，保护你的盟友！",
        btnText: "携手扎根煤林"
      },
      calamitesAccept: {
        scene: "carb_calamites_ally",
        kicker: "泽畔盟约 互利共生达成",
        title: "芦木接受了你的结盟",
        body: "沼泽边缘成片摇曳的巨型芦木发出沙沙低语，宽阔的轮生叶片将湿润水汽牢牢锁在林下。\n\n“啃食茎叶的古虫源源不断，光靠我自己根本防不胜防。躲进我潮湿的茎丛阴影下吧，只要你替我猎杀这些虫害，这片湿润的林荫就永远向你敞开！”\n\n机制说明：结盟后，你受到的陆地干燥伤害将显著降低，而互利共生又会带来每回合 0.5 血量的增益。但请注意：植物加入互利共生后将放弃光合作用，请务必主动清除啃食芦木的食草节肢动物，保护你的盟友！",
        btnText: "携手扎根水岸"
      },
      seedfernReject: {
        scene: "carb_seedfern_reject",
        kicker: "道不同不相为谋",
        title: "早期种子蕨拒绝了你的结盟",
        body: "阳光毫无遮拦地洒在干裂的红褐色高地上，矮壮的早期种子蕨在热风中纹丝不动。\n\n“我扎根在干燥的高地边缘，树冠低矮稀疏，根本给不了你两栖皮肤渴望的浓荫与湿气；沼泽里的虫害也离我很远。我们现在并非彼此的答案，去低洼潮湿处找鳞木或芦木碰碰运气吧。”",
        btnText: "返回煤林另寻盟友"
      }
    },

    // 各节点剧情弹窗、首次吞咽受挫弹窗与失败文案
    copy: {
      r1Hint: "第 1 回合：干燥的陆地空气正在迅速抽走你湿润皮肤的水分。请尽快在操作面板中寻找合适的陆地伙伴建立互利共生，同时稳健捕食。",
      animalRejectToast: {
        pulmonoscorpius: "普莫诺蝎冷哼一声挥舞巨螯：它只把湿滑无甲的你当成竞争对手与潜在猎物，拒绝了互利共生。",
        temnospondyl: "大型离片椎两栖霸主死守着残存猎物，视你为生死死敌，拒绝了互利共生。",
        herbivore: "面对两栖掠食者，食草节肢动物根本不敢与天敌结盟，果断拒绝了互利共生。"
      },

      // 首次触发“捕食成功但不加血”的无选项科普提示页
      firstDrySwallowModal: {
        scene: "carb_coalforest",
        kicker: "陆地摄食受挫",
        title: "离开水流之后，连吞下一口食物都成了难题",
        body: "你明明精准咬中了猎物，却没能顺利咽下回血！在水中时，鱼类只要猛然张口就能靠水流负压把猎物直接吸进喉咙；可空气密度只有水的八百分之一，负压吸食彻底失灵。粗糙带刺的干燥虫壳死死卡在干涩的咽喉里，让你一时难以下咽。\n\n在尚未完成消化系统改造前，陆地捕食将有一定概率出现捕食成功但未能回血的情况。",
        btnText: "继续求生"
      },

      salivaSuccess: {
        scene: "carb_coalforest",
        kicker: "消化系统革新完成 获得【唾液腺与肌肉舌】",
        title: "陆地捕猎豁然开朗，两栖类天赋正式启动",
        body: "口腔腺体源源不断分泌出湿润黏液，配合灵活伸展的肌肉舌，干硬带刺的陆生节肢动物终于不再卡喉！进化特征【唾液腺与肌肉舌】已载入你的身体构型，捕食不再出现卡喉不回血。\n\n重要提示：你的两栖类天赋现已正式启动！从此你捕食无脊椎动物时将额外造成 +1 点伤害（目标多扣 1 血），你自身的回血保持不变（仍为 +1）。趁着这份锋芒，替你的植物盟友清除林下虫害吧！",
        scienceTitle: "消化系统科普 为什么鱼没有口水，登陆后却必须长出唾液腺与舌头？",
        scienceBody: "水生鱼类靠水流负压就能把猎物直接吸进食道，水本身就是现成的润滑剂，因此鱼类既没有真正的唾液腺，也没有灵活的肌肉舌。踏上陆地后，空气既吸不动食物、也无法润湿干硬的猎物，脊椎动物才首次演化出真正意义上的唾液腺与可动肌肉舌，专门负责粘捕、润湿并将干燥食团推送入喉。",
        btnText: "继续守护煤林"
      },

      crcCollapseModal: {
        scene: "carb_arid_island",
        kicker: "地质事件：石炭纪雨林崩溃事件",
        title: "煤林轰然倒塌，你的植物盟友彻底崩溃",
        body: "连绵数千万年的热带煤林沼泽终于在干冷气候中彻底瓦解！鳞木与芦木大片倒伏成未来的煤层，头顶最后一片阴湿林冠随之消散。你承受了兼性互利共生伙伴崩溃带来的 -2 血重创，彻底失去了林冠遮蔽。\n\n更严峻的是，周遭水塘已全面干涸，你那层无壳胶质卵无法在陆地孵化，种群的繁殖已被锁死！你必须挺过眼前的干旱绝境。",
        scienceTitle: "古生物科普 石炭纪雨林崩溃事件",
        scienceBody: "约 3.05 亿年前的晚石炭世，冰期降温与大陆拼合导致赤道热带煤林骤然萎缩并碎裂成孤立的绿洲岛屿。高度依赖湿润沼泽的巨型石松与巨型两栖类遭受重创，而耐旱的早期裸子植物与摆脱了水体束缚的羊膜动物则由此崛起，彻底改写了陆地生态格局。",
        btnText: "直面干旱荒原"
      },

      keratinSuccess: {
        scene: "carb_arid_island",
        kicker: "皮肤系统革新完成 获得【角质鳞片】",
        title: "防水鳞甲锁住生机，你告别了体表失水",
        body: "表皮外层角蛋白与疏水脂质屏障密密实实封住了水分蒸发通道！进化特征【角质鳞片】已载入你的身体构型，你从此不再惧怕陆地的干燥，同时也失去了喜湿的属性。\n\n接下来请稳健捕食并善用潜行伏击续航，准备迎战闯入荒原的新对手。",
        scienceTitle: "皮肤系统科普 皮肤锁水的真正功臣不只是鳞片",
        scienceBody: "单纯的角蛋白层其实仍会缓慢透水。陆生脊椎动物真正的防水核心是填充在角质层细胞间隙中的中性脂质与神经酰胺层，它们像砖墙缝隙里的防水水泥一样把体表水分蒸发率压低了数十倍，这一底层结构至今仍保留在鸟类与人类的皮肤里。",
        btnText: "继续荒原求生"
      },

      circulationSuccess: {
        scene: "carb_arid_island",
        kicker: "循环系统革新完成 获得【双循环心脏】",
        title: "体肺分流就位，你的耐力与爆发力全面跃升",
        body: "心室隔膜成功把低压肺循环与高压体循环分流开来，富含氧气的鲜红动脉血源源不断冲上大脑与四肢！进化特征【双循环心脏】已载入你的身体构型，你彻底克服了陆地重力下的供血负荷。\n\n然而最后一口泥塘也在不断萎缩，种群依然无法繁殖。请继续稳住局势，寻找打破生殖枷锁的契机。",
        scienceTitle: "循环系统科普 为什么陆地动物不能只靠一颗鱼心？",
        scienceBody: "鱼类是一心房一心室的单循环，血液流经细密的鳃毛细血管后血压骤降，全靠水体浮力勉强流回全身。登陆后对抗重力必须把体循环血压拉高，但同样的高压会直接冲破娇嫩的肺毛细血管；因此陆生脊椎动物必须演化出体循环高压、肺循环低压的双循环心脏。",
        btnText: "坚守荒原"
      },

      amnioteSuccess: {
        scene: "carb_arid_island",
        kicker: "生殖系统革命完成 获得【羊膜卵】",
        title: "随身携带私人小池塘，你成为了最早的羊膜动物！",
        body: "你在壳内构筑出羊膜、尿囊、绒毛膜与卵黄囊的精妙结构，彻底剪断了拴在水塘边的最后一根脐带！进化特征【羊膜卵】已载入你的身体构型，你正式晋升为基部羊膜动物。\n\n重大质变：\n1. 你的先天属性已转为喜干，从此彻底免疫石炭纪雨林崩溃事件伤害。\n2. 陆地繁殖锁定已全面解除（恢复每 2 回合可繁殖一次）。\n3. 爬行类专属被动技孵化已激活：当你的血量降至 2 及以下时，可随时发动孵化羊膜卵，瞬间回复 +3 血（全场限一次）！\n\n最终目标已公布：在无植物结盟的干旱荒原中独立完成 2 次陆地繁殖，并彻底淘汰死守残存泥塘的大型离片椎两栖霸主！",
        scienceTitle: "生殖系统科普 羊膜卵为何是征服大陆的终极通行证？",
        scienceBody: "羊膜囊在蛋壳内为胚胎包住了一汪自备的羊水池塘，卵黄囊备齐发育全程的营养干粮，尿囊专门安全囤放代谢废物，绒毛膜紧贴多孔蛋壳负责呼吸换气。从此脊椎动物再也不必为了产卵而回到水边，真正开启了征服大陆腹地的时代。",
        btnText: "开启最终决战"
      },

      // 选错题后的渐进恶化提示（非最终结算，不剧透答案、不给提示）
      wrongChoiceMidModals: {
        grinding_teeth: {
          scene: "carb_coalforest",
          kicker: "消化改造已生效 隐患浮现",
          title: "你的颌齿宽厚如磨盘，但口腔干涩无比",
          body: "宽大的齿板确实把节肢动物的外骨骼碾成了细碎的粉末。然而没有液体润湿，干燥的几丁质碎粉像细沙一样糊在你的咽喉深处，吞咽愈发困难，呛咳与窒息正在步步逼近……",
          btnText: "继续求生"
        },
        thick_esophagus: {
          scene: "carb_coalforest",
          kicker: "消化改造已生效 隐患浮现",
          title: "食道肌肉强力挤压，却划开了脆弱内壁",
          body: "你省去了口腔润湿，全靠粗壮的食道平滑肌硬生生把带刺的干燥虫壳往下挤。尖锐的几丁质芒刺瞬间划破了干涩的食道壁，内出血正在一点点耗尽你的体力……",
          btnText: "继续求生"
        },
        mucus_coat: {
          scene: "carb_arid_island",
          kicker: "皮肤改造已生效 隐患浮现",
          title: "厚重黏液裹满全身，却粘上了漫天干尘",
          body: "浓稠的多糖黏液刚分泌到体表，便在干热沙风里迅速粘满枯叶碎屑与干裂泥尘，在你全身糊成了一层闷热的泥壳。水分与生机仍在一点点流失……",
          btnText: "咬牙硬撑"
        },
        sweat_glands: {
          scene: "carb_arid_island",
          kicker: "皮肤改造已生效 隐患浮现",
          title: "皮下汗腺全力运转，体液却在加速流失",
          body: "面对干热荒原的炙烤，新演化出的皮下腺体拼命往体表排液降温。然而四周根本没有水源补充，你的皮肤正以肉眼可见的速度干瘪下去……",
          btnText: "咬牙硬撑"
        },
        camel_water: {
          scene: "carb_arid_island",
          kicker: "体液储水已生效 隐患浮现",
          title: "你喝得圆滚滚的，可裸露皮肤依然在疯狂漏水",
          body: "你在最后一口泥潭边拼命把肚皮灌得胀鼓鼓的，试图靠提前囤水熬过旱季。可踏上干燥荒原没走几步，没有锁水屏障的两栖皮肤便像漏底的木桶一样疯狂蒸腾，囤下的水正在一回合回合迅速漏光……",
          btnText: "咬牙硬撑"
        },
        single_high_pressure: {
          scene: "carb_arid_island",
          kicker: "循环改造已生效 隐患浮现",
          title: "超强单心室全速泵血，肺部却传出撕裂剧痛",
          body: "增厚三倍的心肌把体循环血压拉到了前所未有的高度，但同样直面超高压的娇嫩肺毛细血管瞬间渗水破裂，你每迈出一步都在咳出血沫……",
          btnText: "勉强支撑"
        },
        distributed_hearts: {
          scene: "carb_arid_island",
          kicker: "循环改造已生效 隐患浮现",
          title: "分散肌泵各自为战，混血顽疾毫无缓解",
          body: "遍布躯干与四肢的辅助肌泵缺乏中枢统一节律，奔跑时彼此逆流内耗；富氧血与缺氧血依旧在单心室里混作一团，全身组织正在严重缺氧中迅速衰竭……",
          btnText: "勉强支撑"
        },
        parental_care: {
          scene: "carb_arid_island",
          kicker: "生殖策略已生效 隐患浮现",
          title: "你日夜盘绕护卵，却挡不住漫天干风",
          body: "你拼尽全力用身体护住卵群，四处寻找微弱湿气润湿卵囊。然而在连年极旱的荒原上，裸露的胶质卵依旧迅速干瘪，你在旱地上的繁殖屡屡落空……",
          btnText: "面对现实"
        },
        burrow_eggs: {
          scene: "carb_arid_island",
          kicker: "生殖策略已生效 隐患浮现",
          title: "你把胶质卵埋进了干裂的地下土穴",
          body: "你试着避开烈日在地下深挖土穴产卵，但连年极旱让深层土壤同样干裂如砖。干燥土粒通过毛细作用迅速抽干了胶质卵里的水分，每一次繁殖尝试都悄无声息地化作泡影……",
          btnText: "面对现实"
        },
        premature_viviparity: {
          scene: "carb_arid_island",
          kicker: "生殖改造已生效 隐患浮现",
          title: "无膜胶质卵滞留体内，母体开始发热衰竭",
          body: "你强行把受精卵留在了湿润的输卵管内。然而在没有绒毛膜、尿囊与胎盘提供氧气交换和免疫隔离的情况下，滞留体内的胚胎很快缺氧坏死，致命感染正在侵蚀母体……",
          btnText: "苦苦支撑"
        }
      },

      // 失败与彩蛋结算文案（均以对象形式传入 _showFailureScreen）
      deathReasons: {
        noAllianceDry: {
          kicker: "演化支系中断 陆地干涸",
          title: "晒成石炭纪风干标本",
          body: "裸露湿润的两栖皮肤在开阔陆地上根本扛不住持续蒸腾，单靠进食与繁殖根本补不回越来越快的失水。提示：本关初期的大方向是寻找合适的陆地伙伴建立互利共生，借助其微生境撑过初登期。",
          scienceTitle: "生理生态科普 两栖类皮肤的透水宿命",
          scienceBody: "早期两栖类缺乏致密的角质防水屏障，皮肤既薄又湿润，在干燥空气中的水分蒸发速率几乎等同于一滩敞口清水，因此必须依托高湿荫蔽微生境才能在陆地活动。"
        },
        obligateCollapse: {
          kicker: "演化支系中断 同生共死",
          title: "与巨型石松同葬煤层",
          body: "你与煤林植物缔结了不可分割的专性互利共生。当石炭纪雨林崩溃事件摧毁了你的植物伙伴，按照自然法则，你也随之在同一瞬间彻底崩溃。提示：在剧变将至的时代，请慎重权衡结盟关系的绑定深度。",
          scienceTitle: "古生态科普 特化者的崩溃陷阱",
          scienceBody: "演化史上，高度专性特化于单一稳定生境的物种往往在黄金时代如鱼得水，却在气候突变、基础生产者崩盘时连带消失；保留一定生态弹性的类群才更有机会熬过危机。"
        },
        allyEatenEarly: {
          kicker: "演化支系中断 林冠早夭",
          title: "放任虫害啃塌了你的庇护所",
          body: "植物加入互利共生后会放弃光合作用，只能依赖共生回血勉强维生。你未能及时清除围啃盟友的食草节肢动物，导致林冠提前崩溃，失去了唯一遮蔽的你很快被干燥吞噬。提示：结盟后请积极扮演护林者角色。",
          scienceTitle: "生态学科普 互利共生不是单方面索取",
          scienceBody: "自然界中许多植物与捕食性动物的互利关系建立在庇护与除虫的双向交换上。如果捕食者无法压制植食性害虫，宿主植物便会衰亡，庇护关系也随之瓦解。"
        },
        wrongDigestGrind: {
          kicker: "消化改造失误 咽喉堵塞",
          title: "石炭纪干噎挑战冠军",
          body: "宽大的齿板把虫壳磨成了干燥细粉，却因缺乏湿润与推送机制糊死了咽喉与气管入口，你在饥饿与窒息中耗尽了生机。提示：陆地进食的核心难题不只是把食物咬碎，更在于如何把干燥食物顺利送进食道。"
        },
        wrongDigestEsophagus: {
          kicker: "消化改造失误 内壁穿孔",
          title: "硬核吞咽，物理破防",
          body: "缺少口腔润湿与灵活引导，强行靠食道平滑肌挤压带刺的干燥虫壳导致严重内出血。提示：想在空气中安全吞下干硬猎物，必须先解决口腔内的润湿与推送问题。"
        },
        wrongDigestSoakEgg: {
          kicker: "陆地摄食彩蛋 选项 D",
          title: "石炭纪浣熊的悲剧",
          body: "你的思路非常环保，每次抓到肥美的古蟑螂都吭哧吭哧叼回水塘泡软再吸。可惜半路上总会被蹲守在灌木里的普莫诺蝎连虫带人一起截胡；好不容易冲进水塘，松口一泡，猎物又顺着水流漂得无影无踪。",
          scienceTitle: "行为生态科普 浣熊真的在洗食物吗？",
          scienceBody: "现代浣熊常把食物放进水里搓揉，看起来像在泡软或讲卫生，其实是因为它们前爪布满高密度触觉神经，沾水能让角质层变软、触觉灵敏度暴增，方便检查食物里有没有硬刺或异物。"
        },
        wrongIntegMucus: {
          kicker: "皮肤改造失误 泥壳闷闭",
          title: "石炭纪原味叫花蜥",
          body: "厚重黏液在干热沙风里粘满枯叶与煤尘，在你体表糊成了一层密不透风的硬泥壳，你亲手把自己闷烤在了荒原上。提示：面对长期干旱，靠体表持续渗液保湿只会适得其反。"
        },
        wrongIntegSweat: {
          kicker: "皮肤改造失误 加速脱水",
          title: "越降温越干瘪的加湿器",
          body: "在滴水难求的石炭纪旱原上主动往体表排液散热，反而把你体内最后一点水分彻底抽干。提示：在干旱荒原上，皮肤改造的首要大方向是彻底锁水而非主动排液。",
          scienceTitle: "皮肤生理科普 汗腺的演化前提",
          scienceBody: "汗腺属于后期恒温哺乳动物的衍征，必须建立在已有防水角质层与相对充足水源的基础上；早期陆生羊膜动物的皮肤几乎完全缺乏皮肤腺，靠的就是极致减少水分流失。"
        },
        wrongIntegCamelEgg: {
          kicker: "皮肤适应彩蛋 选项 D",
          title: "骆驼式的生存智慧",
          body: "你把肚皮灌得像水袋一样圆滚滚的，雄赳赳气昂昂踏上了干旱荒原。可惜短短两三个回合，裸露透水的两栖皮肤就把你辛苦囤下的水蒸腾得一干二净，你最终还是在一步步脱水中干涸倒下。提示：先堵住漏水的桶壁，储水才有意义。",
          scienceTitle: "生理学科普 沙漠动物耐旱的真正底牌",
          scienceBody: "骆驼之所以能在沙漠里长时间不喝水，一方面驼峰中储存的脂肪在体内氧化代谢时确实能产生大量代谢水（脂肪代谢产生水），另一方面更离不开极低蒸发率的防水表皮、鼻腔冷凝回水结构与极致浓缩尿液的节水肾脏。如果没有防水皮肤兜底，单靠囤水或代谢产水都会迅速蒸腾殆尽。"
        },
        wrongCircCapillary: {
          kicker: "循环改造失误 血压崩盘",
          title: "管网越密，血流越慢",
          body: "你在肌肉与大脑里铺满了密密麻麻的毛细血管网，总横截面积瞬间暴增。然而在心泵推动力不足的前提下，过度扩张的毛细血管床让全身血压瞬间断崖式暴跌，大脑在失压与休克中迅速熄灭。",
          scienceTitle: "循环生理科普 毛细血管网与总外周阻力",
          scienceBody: "血管床总容量大幅增加时，若没有足够的动脉压与心输出量支撑，血液会大量滞留在微循环中导致回心血量骤减、有效循环血量不足，反而引发致命的低血压休克。"
        },
        wrongCircDistributed: {
          kicker: "循环改造失误 节律崩盘",
          title: "管线太多，同步崩溃",
          body: "分散在躯干与四肢的辅助肌泵缺乏中枢统一节律，奔跑时彼此逆流内耗，血流在动脉里彻底紊乱停滞，你在荒原追逐中骤然倒下。"
        },
        wrongCircPauseEgg: {
          kicker: "循环改造彩蛋 选项 D",
          title: "永久关机的省电大师",
          body: "脊椎动物大脑神经细胞对缺氧的忍耐力只有短短几分钟。你满怀信心地按下了心脏暂停键，然后就再也没有然后了。",
          scienceTitle: "生理学科普 休眠能降速，不能断电",
          scienceBody: "冬眠动物或潜水龟类确实能把心率压低到每分钟一两次以极致节能，但绝不会在常温活跃期彻底停跳，否则脑组织会立刻不可逆坏死。"
        },
        wrongReproParental: {
          kicker: "生殖策略失误 护卵难敌极旱",
          title: "寸步不离也守不住干瘪的卵",
          body: "亲代耗尽体力盘绕护卵、四处寻水润湿，仍敌不过荒原连绵不断的干热季风。未能打破卵本身对外部水体的依赖，你的支系在无声断代中落幕。提示：单纯依靠亲代行为难以拯救裸露的胶质卵。"
        },
        wrongReproBurrow: {
          kicker: "生殖策略失误 种群断代",
          title: "地下室里的绝望奶爸",
          body: "连年极旱把地下土层抽干成了硬砖，埋在土穴里的胶质卵无一存活。未能彻底打破对外部水体的依赖，你的支系最终在干旱荒原中无声断代。提示：仅靠外部遮挡无法挽救裸露的胶质卵，卵本身必须发生革命性变化。"
        },
        wrongReproVivipary: {
          kicker: "生殖改造失误 肠道孕育",
          title: "在肠子里孕育胎儿",
          body: "你急着搞体内胎生，却忘了自己连子宫和胎盘的基础都还没有——受精卵无处安放，只好被迫塞进肠道里碰运气！缺乏绒毛膜、尿囊与免疫隔离的胚胎很快在消化道里缺氧腐败，致命感染带走了母体。提示：演化的台阶需要循序渐进，胎生建立在更基础的陆生卵膜结构之上。",
          scienceTitle: "发育生物学科普 胎盘来自何方？",
          scienceBody: "哺乳动物与部分胎生爬行动物的胎盘，恰恰是由羊膜卵中的绒毛膜与尿囊特化改造而来的；而专门容纳胚胎的子宫也需要输卵管特化演化。没有这些基础结构打底就强行胎生，反而会触发致命危机。"
        },
        starvation: {
          kicker: "演化支系中断 能量枯竭",
          title: "连续两回合未能进食，支系在饥饿中崩溃",
          body: "连续两回合未成功捕食会触发饥饿扣血。在繁殖被锁死或高强度对抗的阶段，请务必规划好捕食与潜行伏击的节奏，不要让饥饿替环境收尾。"
        },
        collapseDeath: {
          kicker: "演化支系中断 生态崩溃",
          title: "食草猎物清空，食物链断裂导致连带淘汰",
          body: "食草动物全部退场满三回合后，食肉动物将不可避免地陷入连带淘汰。在替植物盟友清虫时，也请留住食物网的底线。"
        },
        crcBurstDeath: {
          kicker: "演化支系中断 雨林崩溃重击",
          title: "未能扛住雨林崩溃与盟友倒下的连环重创",
          body: "石炭纪雨林崩溃事件叠加兼性互利共生伙伴崩溃的连带扣血，会在短短两回合内造成沉重打击。提示：察觉气候异变预警后，请提前拉满血量并清理寄生威胁再迎接崩盘。"
        },
        timeout: {
          kicker: `演化目标未达成 第 ${MAX_ROUNDS} 回合末`,
          title: "功亏一篑，未能在荒原上确立新秩序",
          body: `你熬到了第 ${MAX_ROUNDS} 回合，却没能同时完成两次旱地独立繁殖并淘汰大型离片椎两栖霸主。提示：请趁雨林崩溃窗口主动种间竞争压血，并善用孵化逆转战局。`
        },
        freePlay: {
          kicker: "演化支系中断 石炭纪洗牌",
          title: "你的支系止步于石炭纪荒原",
          body: "从高氧煤林到干旱孤岛的跨越危机四伏。留意每一阶段的生态信号，合理运用共生、潜行伏击、种间竞争与孵化，再试一次！"
        }
      },

      // 终局基部类群科普与双线分叉（无对错、永久存档点）
      branching: {
        kicker: "石炭纪通关 基部羊膜动物分叉节点",
        title: "欢迎来到陆地演化的伟大十字路口",
        body: "你终于彻底摆脱了水体的束缚，淘汰了固守旧泥塘的离片椎霸主，在干旱荒原上独立繁衍出了新一代羊膜动物。雨林崩溃将连绵的大陆切割成了一座座彼此隔离的生态孤岛，站在这片荒原上的你，正处于羊膜动物演化树的基部类群。",
        scienceTitle: "演化生物学科普 什么是基部类群？",
        scienceBody: "基部类群指的是两个或多个姊妹支系在演化树上分道扬镳之前的早期共同类群。它绝不意味着低等或落后，恰恰相反，它代表着一套已经高度成熟的祖先核心蓝图（拥有【羊膜卵】【角质鳞片】【双循环心脏】与【唾液腺与肌肉舌】），只是尚未朝某一个极端方向高度特化，因此手里握着通往不同未来的钥匙。",
        branchPageTitle: "演化十字路口：两条平行的伟大征途",
        branchPageKicker: "石炭纪终局 永久分叉存档点",
        fairnessNote: "重要说明：接下来的两个选择没有任何对错与高低之分，只是两条平行的演化路线。它们通往完全不同的后续纪元剧情与单机最终成就，且两条路线彼此不互通。\n\n系统已在此为你设立永久分叉存档点：无论你现在选择哪一条路线，之后都可以随时返回石炭纪的这个节点体验另一条线，两条线的进度与最终成就都会各自独立保存。",
        options: [
          {
            key: "synapsid",
            label: "路线 A：合弓纲（单孔类之路）",
            traitName: "单下颞颥孔",
            sub: "头骨眼眶后方演化出一对下颞颥孔，为更强壮的咀嚼肌留出空间，走尿素排泄与异型齿演化潜能路线。代表早期先驱为古窗龙，未来将走向二叠纪兽孔目与哺乳动物时代。"
          },
          {
            key: "sauropsid",
            label: "路线 B：蜥形纲（双孔类之路）",
            traitName: "双颞颥孔",
            sub: "头骨眼眶后方演化出上下两对颞颥孔，头骨轻盈灵活，走极致节水的尿酸排泄路线。代表早期先驱为林蜥与油页岩蜥，未来将走向爬行类、恐龙与鸟类时代。"
          }
        ]
      },

      victoryConfirmed: {
        synapsid: {
          kicker: "石炭纪通关 已锁定合弓纲路线",
          title: "单下颞颥孔开启，你踏上了通往哺乳类的漫长史诗",
          body: "你的头骨眼眶后方打开了第一扇下颞颥孔，强健的咬肌与更精细的颌部力学正在重塑你的面容。特征【单下颞颥孔】已记入你的演化档案。\n\n石炭纪的煤林已化作深埋地下的黑金，前方的二叠纪超级大陆正等待合弓纲的率先崛起。你随时可以通过石炭纪的永久分叉存档点返回，另开一条蜥形纲平行路线。"
        },
        sauropsid: {
          kicker: "石炭纪通关 已锁定蜥形纲路线",
          title: "双颞颥孔开启，你踏上了通往恐龙与飞鸟的壮阔征途",
          body: "你的头骨眼眶后方打开了上下两对颞颥孔，轻盈敏捷的体态与极致节水的代谢让你在干旱大陆游刃有余。特征【双颞颥孔】已记入你的演化档案。\n\n石炭纪的煤林已化作深埋地下的黑金，前方的二叠纪荒原与中生代天空正静候蜥形纲的降临。你随时可以通过石炭纪的永久分叉存档点返回，另开一条合弓纲平行路线。"
        }
      }
    }
  };

  if (global.I18n && typeof global.I18n.registerDict === "function") {
    global.I18n.registerDict("zh-CN", {
      "carb.title": "第五关 石炭纪",
      "trait.saliva_tongue": "唾液腺与肌肉舌",
      "trait.saliva_tongue.short": "唾液肌肉舌",
      "trait.keratin_scales": "角质鳞片",
      "trait.keratin_scales.short": "角质鳞片",
      "trait.double_circulation": "双循环心脏",
      "trait.double_circulation.short": "双循环心脏",
      "trait.amniotic_egg": "羊膜卵",
      "trait.amniotic_egg.short": "羊膜卵",
      "trait.synapsid_fenestra": "单下颞颥孔",
      "trait.synapsid_fenestra.short": "单下颞颥孔",
      "trait.diapsid_fenestra": "双颞颥孔",
      "trait.diapsid_fenestra.short": "双颞颥孔"
    });
    global.I18n.registerDict("en-US", {
      "carb.title": "Ch. 5 Carboniferous",
      "trait.saliva_tongue": "Salivary Glands & Muscular Tongue",
      "trait.saliva_tongue.short": "Muscular Tongue",
      "trait.keratin_scales": "Keratinized Scales",
      "trait.keratin_scales.short": "Keratin Scales",
      "trait.double_circulation": "Double-Circuit Heart",
      "trait.double_circulation.short": "Dual Heart",
      "trait.amniotic_egg": "Amniotic Egg",
      "trait.amniotic_egg.short": "Amniotic Egg",
      "trait.synapsid_fenestra": "Synapsid Fenestra",
      "trait.synapsid_fenestra.short": "Synapsid Skull",
      "trait.diapsid_fenestra": "Diapsid Fenestrae",
      "trait.diapsid_fenestra.short": "Diapsid Skull"
    });
  }

  global.CARBONIFEROUS_PORTRAITS = CARBONIFEROUS_PORTRAITS;
  global.CARBONIFEROUS_LEVEL_5 = CARBONIFEROUS_LEVEL_5;
})(window);
