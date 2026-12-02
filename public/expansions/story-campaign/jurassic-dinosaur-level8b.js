// ============================================================================
// 《竞生岛》单机剧情扩展包 第八关 恐龙线《双轨天际》（侏罗纪河谷与林缘）
// 路径：public/expansions/story-campaign/jurassic-dinosaur-level8b.js
// ============================================================================

(function (global) {
  "use strict";

  const IMG_BASE = "/expansions/story-campaign/";
  const V = "?v=1";

  const JURASSIC_DINOSAUR_PORTRAITS = {
    "侏罗纪吸虫": `${IMG_BASE}portrait-jurassic-trematode.webp${V}`,
    "双脊龙": `${IMG_BASE}portrait-dilophosaurus.webp${V}`,
    "异特龙": `${IMG_BASE}portrait-allosaurus.webp${V}`,
    "腔骨龙": `${IMG_BASE}portrait-coelophysis.webp?v=5`,
    "赫氏近鸟龙": `${IMG_BASE}portrait-anchiornis.webp${V}`,
    "始祖鸟": `${IMG_BASE}portrait-archaeopteryx.webp${V}`,
    "角鼻龙": `${IMG_BASE}portrait-ceratosaurus.webp${V}`,
    "弯龙": `${IMG_BASE}portrait-camptosaurus.webp${V}`,
    "早期剑龙": `${IMG_BASE}portrait-stegosaurus.webp${V}`,
    "中华侏罗兽": `${IMG_BASE}portrait-juramaia.webp${V}`,
    "喙嘴龙": `${IMG_BASE}portrait-rhamphorhynchus.webp${V}`,
    "松柏": `${IMG_BASE}portrait-walchia.webp?v=1`,
    "本内苏铁": `${IMG_BASE}portrait-cycad.webp?v=5`,
    "真蕨": `${IMG_BASE}portrait-triassic-fern.webp?v=5`
  };

  const JURASSIC_DINOSAUR_LEVEL = {
    id: "jurassic_dinosaur",
    branch: "dinosaur",
    chapterNum: 8,
    chapterName: "侏罗纪森林 · 恐龙线",
    chapterSubtitle: "双轨天际",
    era: "侏罗纪（约 201–145 Ma）",
    eraEn: "JURASSIC 201–145 Ma",
    goalShort: "寻得真正破局赛道，称雄晚侏罗世新天地",
    maxRounds: 20,
    playerPid: 2,

    art: {
      valley: `${IMG_BASE}scene-jur-valley.webp${V}`,
      fossil: `${IMG_BASE}scene-jur-fossil.webp${V}`,
      allosaurus: `${IMG_BASE}fx-jur-allosaurus.webp${V}`,
      firstFlight: `${IMG_BASE}fx-jur-first-flight.webp${V}`
    },

    introSlides: [
      {
        scene: "jur_valley",
        kicker: "两亿零一百万年前 至 一亿五千万年前",
        title: "三叠纪冠军迈入恐龙盛世",
        btnText: "继续",
        body: "披覆丝状羽的腔骨龙在三叠纪末逼退了波斯特鳄，率先踏入气候湿润、植被繁茂的侏罗纪河谷。昔日的干热河床扩成辽阔泛滥平原，松柏、本内苏铁与真蕨连绵不绝，恐龙家族的军备竞赛正全面升温。"
      },
      {
        scene: "jur_valley",
        kicker: "莫里森河谷生态切片",
        title: "十字路口的两种可能",
        btnText: "继续",
        body: "河谷中既有敏捷的双脊龙与你争夺猎物，也有身披剑板尾刺的早期剑龙、群居奔跑的弯龙，以及活跃于林缘枝头的中华侏罗兽。与此同时，0 号位侏罗纪吸虫也在暗中切换终宿主与中间宿主，不断搅动着场上猎物的血线。"
      },
      {
        scene: "jur_valley",
        kicker: "莫里森河谷的序幕",
        title: "借势猎食，抢占河谷先机",
        btnText: "踏入侏罗纪森林",
        body: "在大型肉食恐龙与高大植食恐龙共存的河谷里，盲目硬拼只会白白消耗体力。敏锐的猎手懂得趁着吸虫削弱草食群落的时机捕食弯龙与中华侏罗兽，同时避开尾部带着四枚长刺的早期剑龙。先在河谷中积蓄力量，准备迎接属于你的第一次演化分岔。"
      }
    ],

    roster: [
      {
        pid: 0,
        name: "侏罗纪吸虫",
        species: "侏罗纪吸虫",
        emoji: "🪱",
        role: "寄生虫",
        roleId: "parasite",
        taxonomicGroup: "扁形动物",
        hp: 4.5,
        maxHp: 6,
        attributes: ["喜湿", "r策略"],
        talent: "隐蔽摄取体液的多宿主寄生虫，盘踞大型恐龙体内时克制索取，持续削弱地面草食群落。",
        isSelf: false
      },
      {
        pid: 1,
        name: "双脊龙",
        species: "双脊龙",
        emoji: "🦖",
        role: "食肉动物",
        roleId: "carnivore",
        taxonomicGroup: "蜥形纲",
        hp: 5,
        maxHp: 6,
        attributes: ["耐热", "r策略"],
        talent: "早中侏罗世敏捷中型兽脚类：头顶双冠嵴，擅长河谷巡猎与同生态位竞争。",
        isSelf: false
      },
      {
        pid: 2,
        name: "腔骨龙",
        species: "腔骨龙",
        emoji: "🦖",
        role: "食肉动物",
        roleId: "carnivore",
        taxonomicGroup: "蜥形纲",
        hp: 4.5,
        maxHp: 6,
        attributes: ["耐寒", "r策略"],
        talent: "三叠纪双足新王：携中空含气骨骼与原始丝状羽步入侏罗纪，站在体型演化的十字路口。",
        isSelf: true,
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
          { id: "amniotic_egg", name: "羊膜卵", desc: "血量降至 2 点及以下时可发动 1 次孵化回复 3 点血量。" },
          { id: "diapsid_fenestra", name: "双颞颥孔", desc: "眼眶后方上下两对颞颥孔，令头骨轻盈而灵活。" },
          { id: "uric_acid_excretion", name: "尿酸排泄", desc: "以半固态尿酸排出含氮废物，显著节约体内水分。" },
          { id: "proto_erect_gait", name: "轻颅直立步态", desc: "优化后肢踝关节受力角度，提升奔跑与转向效率。" },
          { id: "proto_air_sacs", name: "单向气囊呼吸", desc: "肺部末端分化出辅助气囊，实现单向高效换气。" },
          { id: "sau_q1_C", name: "穿孔髋臼与双足直立", desc: "双足垂直支撑躯干，释放前肢抓握潜能。" },
          { id: "sau_q2_D", name: "杂食齿列与弹性食谱", desc: "兼顾肉食与耐饥弹性，平稳度过河谷动荡。" },
          { id: "sau_q3_C", name: "中空含气骨骼", desc: "气囊侵入骨骼减重，大幅提升高速奔袭续航。" },
          { id: "sau_q4_B", name: "原始丝状羽与高速奔袭", desc: "体表披覆原始丝状羽保温，抢占晚三叠世爆发身位。" }
        ]
      },
      {
        pid: 3,
        name: "弯龙",
        species: "弯龙",
        emoji: "🦕",
        role: "食草动物",
        roleId: "herbivore",
        taxonomicGroup: "蜥形纲",
        hp: 5,
        maxHp: 6,
        attributes: ["耐热", "r策略"],
        talent: "河谷主流植食恐龙：奔跑迅捷，是陆地肉食恐龙最常争夺的主力猎物。",
        isSelf: false
      },
      {
        pid: 4,
        name: "早期剑龙",
        species: "早期剑龙",
        emoji: "🦕",
        role: "食草动物",
        roleId: "herbivore",
        taxonomicGroup: "蜥形纲",
        hp: 5.5,
        maxHp: 6,
        attributes: ["耐热", "K策略"],
        talent: "背生骨板、尾端长有四枚尖刺：防御力极高，强攻极易遭到尾刺反击。",
        isSelf: false
      },
      {
        pid: 5,
        name: "中华侏罗兽",
        species: "中华侏罗兽",
        emoji: "🐭",
        role: "食草动物",
        roleId: "herbivore",
        taxonomicGroup: "合弓纲",
        hp: 4.5,
        maxHp: 6,
        attributes: ["耐寒", "K策略"],
        talent: "林缘与树冠间的敏捷小兽，身姿灵巧，是小型掠食者眼中的优质口粮。",
        isSelf: false
      },
      {
        pid: 6,
        name: "松柏",
        species: "松柏",
        emoji: "🌲",
        role: "植物",
        roleId: "plant",
        taxonomicGroup: "裸子植物",
        hp: 6,
        maxPlantHp: 9,
        attributes: ["耐寒", "K策略"],
        talent: "高耸常绿针叶乔木，勾勒出侏罗纪河谷与海岸林缘的天际线。",
        isSelf: false
      },
      {
        pid: 7,
        name: "本内苏铁",
        species: "本内苏铁",
        emoji: "🌴",
        role: "植物",
        roleId: "plant",
        taxonomicGroup: "裸子植物",
        hp: 5.5,
        maxPlantHp: 9,
        attributes: ["耐热", "K策略"],
        talent: "中生代标志性裸子植物，簇生羽叶为弯龙与早期剑龙提供丰沛草料。",
        isSelf: false
      },
      {
        pid: 8,
        name: "真蕨",
        species: "真蕨",
        emoji: "🌿",
        role: "植物",
        roleId: "plant",
        taxonomicGroup: "蕨类植物",
        hp: 5.5,
        maxPlantHp: 9,
        attributes: ["喜湿", "r策略"],
        talent: "遍布湿润河岸的蕨类草原，支撑着整个侏罗纪河谷的底层生态。",
        isSelf: false
      }
    ],

    choices: {
      q1: {
        round: 5,
        checkpointKey: "choice1",
        checkpointLabel: "返回第 1 次抉择（第 5 回合）",
        era: "早中侏罗世 河谷分叉",
        title: "体型的十字路口",
        prompt: "河谷中的植食恐龙愈发高大厚重，同场肉食竞争者也日益凶悍。面对白热化的河谷争夺，你决定向哪个方向重塑体型与骨骼？",
        correctKey: "C",
        options: [
          {
            key: "A",
            traitId: "jur_d_q1_A",
            name: "背侧密集骨板",
            desc: "在背部与体侧生出密集皮下骨板，牺牲奔跑速度换取贴身防护。",
            resultTitle: "沉壳难行",
            resultBody: "厚重的皮下骨板拖垮了你引以为傲的双足冲刺与含气骨骼优势。捕食时屡屡追不上敏捷的弯龙，在双脊龙的持续施压下越来越被动。",
            scienceTitle: "生物力学科普 兽脚类的速度法则",
            scienceBody: "肉食性兽脚类恐龙依赖高速追击与爆发咬合立足，披挂沉重防御骨板会严重削弱捕猎效率与耐力。"
          },
          {
            key: "B",
            traitId: "jur_d_q1_B",
            name: "强壮颌骨与体型增重",
            desc: "整体增大体型与肌肉横截面积，加厚颅骨并强化颌部咬合。",
            resultTitle: "重颌崛起",
            resultBody: "你的体格迅速膨胀，厚实颅骨配以锋利锯齿，正式演进为陆地强悍掠食者角鼻龙！从此捕食弯龙等中型猎物如探囊取物，正面与双脊龙交锋也占据上风，只是厚重的身躯已让你彻底告别枝头与天空。",
            scienceTitle: "古生物科普 角鼻龙的陆地强权",
            scienceBody: "角鼻龙是晚侏罗世体长可达 6 米以上的中大型兽脚类，宽深颅骨与长刃上颌齿令它在莫里森生态的中型猎物面前颇具威慑力。"
          },
          {
            key: "C",
            traitId: "jur_d_q1_C",
            name: "轻量化长前肢",
            desc: "进一步缩减体型并轻量化骨骼，同时显著拉长前肢与手指比例。",
            resultTitle: "轻骨长臂",
            resultBody: "你反其道而行之，主动缩减体格、拉长双臂，演进为轻巧敏捷的赫氏近鸟龙！你退出了河谷正中的重装内卷，转向林缘与枝头灵活捕食，大型陆地肉食恐龙对你也少了大半兴趣。",
            scienceTitle: "古生物科普 兽脚类的持续小型化",
            scienceBody: "通往鸟类的手盗龙类经历了一条在恐龙中极为罕见的持续小型化演化路径，中空轻骨与拉长前肢是迈向树栖滑翔的先决条件。"
          },
          {
            key: "D",
            traitId: "jur_d_q1_D",
            name: "深水桨尾转向",
            desc: "拉长尾部并压扁成桨状，将活动重心转向深水河道伏击水生猎物。",
            resultTitle: "浅滩搁浅",
            resultBody: "侧扁长尾让你在丰水期偶有收获，可中晚侏罗世河谷旱季水位骤降，退化后的陆地奔跑能力让你既守不住浅滩又抢不到陆地猎物。",
            scienceTitle: "地质与气候科普 季节性河谷的水位波动",
            scienceBody: "晚侏罗世莫里森河谷存在显著的干湿季交替，过度特化于深水伏击的陆生爬行动物极易在旱季断流期陷入困局。"
          }
        ]
      },

      // 正路第 2 题（赫氏近鸟龙）
      q2: {
        round: 10,
        checkpointKey: "choice2",
        checkpointLabel: "返回第 2 次抉择（第 10 回合）",
        era: "中侏罗世 林冠初探",
        title: "羽片结构的革新",
        prompt: "原本蓬松保暖的丝状绒羽已不足以支撑你在林冠枝桠间快速起跳与腾跃，地面双脊龙的步步紧逼更让你需要新的脱身手段。你决定如何改造体表羽毛？",
        correctKey: "D",
        options: [
          {
            key: "A",
            traitId: "jur_d_q2_A",
            name: "颈尾炫彩长鬃羽",
            desc: "让丝状羽在颈部与尾部呈鲜艳鬃毛状垂落，主要用于视觉展示。",
            resultTitle: "华而不实",
            resultBody: "华丽的丝状鬃羽在阳光下十分醒目，却产生不了半点空气升力。没法借林冠滑翔脱身，反倒更容易引来地面掠食者的注意。",
            scienceTitle: "生物力学科普 羽毛从展示到气动",
            scienceBody: "早期恐龙的丝状羽虽能承担保温与求偶展示功能，但松散的绒丝无法在气流中形成连续受力面，面对掠食者时无法提供滑翔所需的空气动力学升力。"
          },
          {
            key: "B",
            traitId: "jur_d_q2_B",
            name: "核心保温光肢",
            desc: "脱去四肢上的羽毛，仅在躯干核心保留厚密保温绒层。",
            resultTitle: "折枝失势",
            resultBody: "裸露的四肢虽然利落，却彻底断送了借风滑降的可能。在林冠间起跳时频频失衡坠落，只得重新落回危机四伏的地面。",
            scienceTitle: "生物力学科普 四肢羽衣的气动意义",
            scienceBody: "中晚侏罗世的近鸟龙等近鸟类不仅前肢生羽，后肢同样覆盖宽大羽片，构成辅助滑翔的空气动力学平面。"
          },
          {
            key: "C",
            traitId: "jur_d_q2_C",
            name: "背尾硬化羽棘",
            desc: "将丝状羽硬化为中空尖刺，覆盖在背部与尾侧抵御偷袭。",
            resultTitle: "刺羽难飞",
            resultBody: "硬邦邦的羽棘挡不住大型肉食恐龙的咬合，反而增加了飞行阻力，让你被死死锁在低矮灌木丛里。",
            scienceTitle: "古生物科普 防御与轻盈的取舍",
            scienceBody: "向天空演进的小型恐龙必须将每一克体重都投入气动与机动，僵硬的体表防御结构只会成为升空的累赘。"
          },
          {
            key: "D",
            traitId: "jur_d_q2_D",
            name: "片状正羽滑翔",
            desc: "演化出带有中央羽轴与紧密钩连羽小枝的片状正羽，密布前肢与后肢外侧。",
            resultTitle: "四翼初张",
            resultBody: "整齐排列的黑白片状正羽在枝头骤然舒展！从此你可以在松柏林冠间平稳滑翔，大幅削弱地面双脊龙的扑击与竞争锁定，并能居高临下捕捉林缘猎物与吸虫削弱后的残血目标。",
            scienceTitle: "古生物科普 赫氏近鸟龙的四翼构型",
            scienceBody: "产自中国燕辽生物群的赫氏近鸟龙保存了清晰的黑白色带状正羽，其前肢与后肢均具宽大羽片，展示了从树栖滑翔迈向飞行的关键过渡形态。"
          }
        ]
      },

      // 正路第 3 题（迈向始祖鸟）
      q3: {
        round: 15,
        checkpointKey: "choice3",
        checkpointLabel: "返回第 3 次抉择（第 15 回合）",
        era: "晚侏罗世前夕 升力之门",
        title: "不对称飞羽与叉骨突破",
        prompt: "短距滑翔让你暂时避开了地面厮杀，但一旦遭遇河谷侧风或需要紧急转向，左右对称的羽片便容易翻折失速。你决定如何进一步改造前肢与羽翼？",
        correctKey: "B",
        options: [
          {
            key: "A",
            traitId: "jur_d_q3_A",
            name: "宽幅对称飘羽",
            desc: "将前肢羽片继续对称加宽，依靠被动迎风飘荡拉长滞空时间。",
            resultTitle: "逆风翻折",
            resultBody: "宽大却对称的羽片在强风中频频向上弯折，根本产生不了向前的推进升力。面对即将到来的晚侏罗世巨变，你只能眼睁睁看着自己被迫降回地面。",
            scienceTitle: "生物力学科普 羽片对称与不对称的空气动力学差异",
            scienceBody: "左右完全对称的羽片在被动降落时勉强可用，但在强风或主动下扑中极易因气动中心偏移而扭转失速，无法维持稳定升力。"
          },
          {
            key: "B",
            traitId: "jur_d_q3_B",
            name: "不对称飞羽与弹性叉骨",
            desc: "让飞羽外侧羽片窄而挺括、内侧宽而柔韧，同时强化锁骨愈合而成的叉骨结构。",
            resultTitle: "不对称之翼",
            resultBody: "窄挺的外羽片如刀锋般破开气流，弹性叉骨在每次振翅间蓄力回弹——你正式演进为始祖鸟！你已掌握真正的气动升力与空中转向能力，即便地面即将迎来史上最恐怖的陆地霸主，你的翅膀也已为你叩开了天空之门。",
            scienceTitle: "生物力学科普 始祖鸟与动力飞行起源",
            scienceBody: "距今约 1.5 亿年的始祖鸟兼具爬行动物的牙齿、翼爪与长骨尾，以及现代鸟类的不对称飞羽与愈合叉骨，是恐龙向鸟类跨越的里程碑式过渡化石。"
          },
          {
            key: "C",
            traitId: "jur_d_q3_C",
            name: "弯钩倒挂伏击爪",
            desc: "缩减前肢羽毛并将趾爪弯钩加厚，彻底转为倒挂树枝的静止伏击者。",
            resultTitle: "困于枝桠",
            resultBody: "你放弃了羽翼换来一副沉重弯钩，只能守株待兔般挂在树干上。既抢不到空中猎物，又躲不开空域竞争者的驱逐，生存空间急剧萎缩。",
            scienceTitle: "生物力学科普 主动飞行的生态红利",
            scienceBody: "静态树栖守猎极易受限于单一树冠资源，唯有主动升空才能跨越林地与潟湖，开拓前所未有的立体捕食版图。"
          },
          {
            key: "D",
            traitId: "jur_d_q3_D",
            name: "细鞭光秃尾",
            desc: "将尾羽退化为光秃细鞭，以减轻尾部迎风面积。",
            resultTitle: "失舵偏航",
            resultBody: "没了尾羽构成的稳定尾舵，你在空中一遇乱流便打转失控，始终无法完成稳定的空中扑翼转向。",
            scienceTitle: "生物力学科普 长羽尾的空中配平",
            scienceBody: "始祖鸟的长骨尾两侧排列着整齐尾羽，宛如飞行器的水平尾翼，在早期飞行阶段对保持俯仰与航向稳定至关重要。"
          }
        ]
      },

      // 正路第 4 题（始祖鸟终局决胜）
      q4: {
        round: 19,
        checkpointKey: "choice4",
        checkpointLabel: "返回第 4 次抉择（第 19 回合）",
        era: "晚侏罗世 空域争霸",
        title: "林冠扑翼的终局跃迁",
        prompt: "地面已彻底沦为异特龙主宰的重创修罗场，而林冠与滨海上空则盘踞着翼展宽阔的喙嘴龙。为了在密林枝桠与开阔空域中击败这位老牌天空守门员，你决定如何完善飞行构造？",
        correctKey: "C",
        options: [
          {
            key: "A",
            traitId: "jur_d_q4_A",
            name: "单指宽幅皮膜翼",
            desc: "继续拉长单根指骨撑开大面积皮质翼膜，模仿滑翔翼龙的迎风面积。",
            resultTitle: "脆膜难支",
            resultBody: "裸露的皮质翼膜在密林松针与枝桠间极易划破受损，正面比拼开阔滑翔又远不如演化了数千万年的喙嘴龙，空域争夺节节败退。",
            scienceTitle: "解剖与演化科普 羽翼与皮膜翼的差异",
            scienceBody: "翼龙式的皮膜翼依赖单根超长指骨绷紧一整张皮肤，在枝桠密布的森林树冠中一旦被划破便会严重丧失升力，抗损容错率很低。"
          },
          {
            key: "B",
            traitId: "jur_d_q4_B",
            name: "致密重骨俯冲翼",
            desc: "增加前肢骨骼密度以提升俯冲撞击力度。",
            resultTitle: "沉翼坠空",
            resultBody: "增重的骨骼让你刚一扑翼便气喘吁吁，还没追上灵活盘旋的喙嘴龙，自己先因升力不足被迫降落，白白撞进地面险境。",
            scienceTitle: "生物力学科普 飞行翼载极限",
            scienceBody: "动力飞行对翼载与骨骼轻量化要求极严，盲目增加骨骼密度会直接破坏起飞与持续爬升能力。"
          },
          {
            key: "C",
            traitId: "jur_d_q4_C",
            name: "林冠扑翼机动",
            desc: "强化轻质胸骨附着面与尾羽扇面协调，使双翼可在林间高频扑动并急停转向。",
            resultTitle: "振翅破云",
            resultBody: "轻质胸骨牵动双翼高频振翅，尾羽扇面在林冠枝桠间画出凌厉急转弧线！从此你彻底免疫地面异特龙的重创竞争拉扯，并在与喙嘴龙的空域争夺中享有灵活转向优势（竞争投骰点数 +1 且防反更稳）。主动发起空域竞争，将喙嘴龙彻底驱逐出这片天空吧！",
            scienceTitle: "生态学科普 早期鸟类的林冠机动优势",
            scienceBody: "凭借可独立微调的飞羽与灵活尾扇，早期鸟类在密林与林缘空域中展现出了超越早期长尾翼龙的急停转向与起降能力，逐步接管了中小型空中生态位。"
          },
          {
            key: "D",
            traitId: "jur_d_q4_D",
            name: "后肢弹跳短滑降",
            desc: "彻底放弃前肢推进，仅保留后肢弹跳配合短翼滑降。",
            resultTitle: "仰望蓝天",
            resultBody: "缺乏主动扑翼推进，你只能永远停留在高枝滑降的边缘地带，始终无力挑战盘踞上空的喙嘴龙。",
            scienceTitle: "生物力学科普 从滑翔到主动飞行的分水岭",
            scienceBody: "单纯依靠宽翼面从高处向下滑翔只能不断消耗重力势能，一旦失去高度优势便被迫落回地面，难以在空域对抗中占据主动。"
          }
        ]
      },

      // 角鼻龙长线陷阱专属第 2 题（R10）
      cer_q2: {
        round: 10,
        checkpointKey: "choice2",
        checkpointLabel: "返回第 2 次抉择（第 10 回合）",
        era: "中侏罗世 河谷称雄",
        title: "陆地利齿的锋芒",
        prompt: "壮硕的角鼻龙之躯让你在河谷中步步生风，弯龙在你面前节节败退，双脊龙也屡屡避让。为了进一步巩固陆地掠食者的统治力，你决定如何升级捕猎武器？",
        correctKey: "B",
        options: [
          {
            key: "A",
            traitId: "jur_c_q2_A",
            name: "短吻钝齿碎骨颌",
            desc: "缩短吻部并加厚下颌骨，转为专咬龟壳与骨髓的碎骨咬合。",
            resultTitle: "钝口失速",
            resultBody: "过于笨重的短吻让你在追击敏捷弯龙时咬合落空，反倒给了双脊龙趁虚而入的机会。",
            scienceTitle: "解剖与演化科普 肉食恐龙的咬合分工",
            scienceBody: "中大型兽脚类多以侧扁锯齿刀刃切割放血为主，盲目特化碎骨会大幅牺牲对奔跑猎物的咬捕成功率。"
          },
          {
            key: "B",
            traitId: "jur_c_q2_B",
            name: "锯齿放血长刃齿",
            desc: "拉长上颌犬齿状锯齿利齿，并加宽颈部肌肉以增强撕扯放血效率。",
            resultTitle: "刃齿裂风",
            resultBody: "如匕首般细长锋利的上颌刃齿配合强健颈肌，让你在捕食弯龙时威力倍增，与双脊龙正面竞争更是占尽上风！河谷陆地王座仿佛已触手可及。",
            scienceTitle: "解剖与演化科普 角鼻龙的长刃齿列",
            scienceBody: "角鼻龙的上颌牙齿相对于颅骨长度而言格外修长锋利，非常适合对中型植食恐龙造成深层切割伤。"
          },
          {
            key: "C",
            traitId: "jur_c_q2_C",
            name: "两指极简短前肢",
            desc: "前肢进一步退化至仅剩两指，彻底将重心压在头颈。",
            resultTitle: "失衡前倾",
            resultBody: "尚未形成霸王龙级颅骨体格便过早放弃前肢抓握，你在近身搏斗中失去了稳住猎物的支点，频频吃亏。",
            scienceTitle: "解剖与演化科普 角鼻龙的四指前肢",
            scienceBody: "与晚白垩世暴龙不同，侏罗纪角鼻龙仍保留着短小但具四指的前肢结构。"
          },
          {
            key: "D",
            traitId: "jur_c_q2_D",
            name: "半匍匐低伏步态",
            desc: "四肢转为半匍匐外展姿态，靠贴地潜伏等待猎物靠近。",
            resultTitle: "步履滞重",
            resultBody: "放弃直立双足奔跑让你在开阔河谷彻底失去追击能力，猎物轻轻松松就能甩开你的伏击范围。",
            scienceTitle: "生物力学科普 双足直立步态优势",
            scienceBody: "直立双足步态是兽脚类恐龙称雄中生代陆地的高效引擎，倒退回半匍匐姿态无异于自断双腿。"
          }
        ]
      },

      // 角鼻龙长线陷阱专属第 3 题（R15）
      cer_q3: {
        round: 15,
        checkpointKey: "choice3",
        checkpointLabel: "返回第 3 次抉择（第 15 回合）",
        era: "晚侏罗世前夕 霸主前夜",
        title: "陆地威慑与冲刺",
        prompt: "河谷远方已传来更沉重低沉的咆哮，新的大型竞争者正在逼近。为了守住你亲手打下的河谷领地，你决定如何打磨陆地决战配置？",
        correctKey: "C",
        options: [
          {
            key: "A",
            traitId: "jur_c_q3_A",
            name: "重装背甲慢行",
            desc: "大幅增厚背部鳞甲，以慢速重装硬扛猎物反击。",
            resultTitle: "重甲自缚",
            resultBody: "沉重鳞甲拖慢了你的冲刺与闪避，在越来越激烈的河谷争夺中成了活靶子。",
            scienceTitle: "生态学科普 机动与防御的平衡",
            scienceBody: "陆地大型掠食者若过度堆砌防御重量，会在同生态位的高速搏杀中丧失先手。"
          },
          {
            key: "B",
            traitId: "jur_c_q3_B",
            name: "僵直短尾直线冲",
            desc: "将尾椎完全僵直并缩短，牺牲转向换取直线冲锋。",
            resultTitle: "转身迟钝",
            resultBody: "丧失尾部动态配重后，你在急转追猎与领地周旋中破绽百出，很快被对手抓住侧翼。",
            scienceTitle: "生物力学科普 长尾配平机制",
            scienceBody: "兽脚类恐龙依靠肌肉发达的柔性长尾维持高速急转平衡，缩短僵直尾部会大幅削弱缠斗能力。"
          },
          {
            key: "C",
            traitId: "jur_c_q3_C",
            name: "鼻角威慑与爆发追击",
            desc: "鼻骨上方隆起骨质鼻角，同时加长后肢胫骨提升短距爆发追击。",
            resultTitle: "独角争锋",
            resultBody: "吻部高耸的刃状鼻角在河谷阳光下寒光凛凛，强健后肢让你短距冲刺如风！此刻你已是这片河谷数一数二的陆地强者，正昂首准备迎接晚侏罗世最强者的到来。",
            scienceTitle: "解剖与演化科普 角鼻龙的标志性鼻角",
            scienceBody: "角鼻龙最显著的特征便是吻部上方单枚侧扁骨质鼻角，可能用于种内展示与领地威慑。"
          },
          {
            key: "D",
            traitId: "jur_c_q3_D",
            name: "纯食腐低耗转向",
            desc: "转为完全食腐习性，放弃主动追捕活体猎物。",
            resultTitle: "拾人牙慧",
            resultBody: "放弃主动狩猎后，你连残羹冷炙都抢不过更庞大的后来者，血线在饥饿中迅速滑落。",
            scienceTitle: "生态学科普 大型掠食者的生态位挤压",
            scienceBody: "在顶级掠食者垄断尸体的生态网中，纯靠食腐的中大型肉食动物极难维持稳定能量供给。"
          }
        ]
      },

      // 角鼻龙长线陷阱专属第 4 题（R19，终局血战前最后一次加码）
      cer_q4: {
        round: 19,
        checkpointKey: "choice4",
        checkpointLabel: "返回第 4 次抉择（第 19 回合）",
        era: "晚侏罗世 陆地血战",
        title: "背水一战的陆地博弈",
        prompt: "九米长的异特龙已携重创骰子踏入河谷，每轮交锋都血肉横飞。身躯厚重的你已不可能飞离地面，面对这尊陆地天花板，你决定如何倾尽最后一搏？",
        correctKey: "C",
        options: [
          {
            key: "A",
            traitId: "jur_c_q4_A",
            name: "退守浅滩避战",
            desc: "主动缩减活动范围至干涸河滩，减少正面接触频率。",
            resultTitle: "无处可退",
            resultBody: "旱季河滩寸草不生，躲避正面冲突只换来了猎物断绝与异特龙的步步紧逼。",
            scienceTitle: "生态学科普 生态位压缩效应",
            scienceBody: "当强势顶级掠食者占据核心富饶河谷时，被迫退居贫瘠边缘的次强者往往很快陷入资源枯竭。"
          },
          {
            key: "B",
            traitId: "jur_c_q4_B",
            name: "孤注一掷强攻硬甲",
            desc: "放弃与异特龙争夺弯龙，转而专门硬啃身披尾刺的早期剑龙。",
            resultTitle: "棘刺难咽",
            resultBody: "早期剑龙的四枚尾刺毫不留情，你还没从异特龙的压制中缓过气，先被硬甲猎物反伤拖垮。",
            scienceTitle: "解剖与演化科普 剑龙尾刺的致命防御",
            scienceBody: "化石记录显示，晚侏罗世大型肉食恐龙曾多次留下被剑龙尾刺刺穿骨骼的致命伤痕。"
          },
          {
            key: "C",
            traitId: "jur_c_q4_C",
            name: "深裂颌肌与耐力冲撞",
            desc: "进一步强化颞颥咬肌与躯干耐力，在正面近身缠斗中咬紧牙关死拼到底。",
            resultTitle: "孤勇血战",
            resultBody: "你把角鼻龙的陆地战力推到了极致，咬紧牙关迎向异特龙的铁爪与巨口！接下来的每一回合都是拳拳到肉的重创硬碰，且看陆地次强者究竟能否撼动侏罗纪真正的地面霸主。",
            scienceTitle: "生态学科普 莫里森组的掠食者梯度",
            scienceBody: "在北美晚侏罗世莫里森组中，角鼻龙与异特龙化石共生，但异特龙的数量与体型均占压倒性优势，角鼻龙长期处于激烈的竞争劣势之中。"
          },
          {
            key: "D",
            traitId: "jur_c_q4_D",
            name: "减食降耗熬时",
            desc: "压缩每日进食次数，试图以极低进食频率硬熬过晚侏罗世。",
            resultTitle: "油尽灯枯",
            resultBody: "高耗能的大型肉食躯体根本经不起断食，异特龙还没全力出击，饥饿先一步击穿了你的血线。",
            scienceTitle: "生理学科普 大型肉食动物的能量底线",
            scienceBody: "体型越大的活跃掠食者，维持基础代谢所需的猎物摄入量越高，在顶级竞争中根本没有“节食硬熬”的退路。"
          }
        ]
      }
    },

    storyEvents: {
      allosaurusDebutMain: {
        scene: "jur_allosaurus",
        badge: "晚侏罗世巨变",
        title: "异特龙降临地面，喙嘴龙盘踞长空",
        body: "双脊龙在更激烈的领地洗牌中退场，九米长的侏罗纪陆地霸主异特龙踏入河谷！如此庞大的体格与宽幅劈砍颅骨带来了悬殊的量级差，一旦在地面被它拖入正面对撞，每一次交锋的创伤都将远超从前。与此同时，长尾翼龙喙嘴龙接管了林冠上空。\n\n本阶段目标：切勿落地与地面巨兽硬拼，向高空发起突破并将喙嘴龙驱逐出林冠空域！",
        scienceTitle: "古生物科普 异特龙与索伦霍芬空域",
        scienceBody: "晚侏罗世陆地由异特龙等大型肉食恐龙主宰，而低空与滨海空域则由喙嘴龙等长尾翼龙统治。早期鸟类始祖鸟正是在这两大强者的夹缝间开辟出了全新的林冠飞行生态位。"
      },
      allosaurusDebutCerato: {
        scene: "jur_allosaurus",
        badge: "晚侏罗世霸主入场",
        title: "异特龙踏入河谷，重创竞争全面打响",
        body: "双脊龙黯然退场，体格远胜于你的晚侏罗世顶级霸主异特龙轰然降临！两头巨型掠食者的正面碰撞再无轻伤试探，每一次角力都意味着筋骨撕裂般的重创。与此同时，吸虫也将终宿主切向了更加强盛的异特龙。\n\n本阶段目标：在晚侏罗世的地面领地争夺中与异特龙一较高下，守住属于陆地掠食者的王座。",
        scienceTitle: "古生物科普 晚侏罗世顶级掠食者内卷",
        scienceBody: "异特龙拥有宽阔颅骨、强劲前肢三爪与 8 至 9 米级体型，在晚侏罗世陆地生态系统中占据绝对统治地位，对体型略小的角鼻龙构成了全方位的生态位压制。"
      },
      stage2BirdGoal: {
        scene: "jur_valley",
        badge: "林缘新途 第 6 回合",
        title: "轻装避锋，积蓄羽翼蜕变",
        body: "轻量化骨骼与加长前肢让你得以远离地面巨兽的正面领地摩擦，转向林缘与低枝间灵活觅食。\n\n本阶段目标：避开双脊龙的正面争锋，稳步捕食与休整，以不低于 4 点的血量状态迎接第 15 回合的羽翼蜕变。"
      },
      stage2CeratoGoal: {
        scene: "jur_valley",
        badge: "重颌立威 第 6 回合",
        title: "正面压制，争夺河谷主权",
        body: "强壮的颌骨与厚实肌肉让你在面对中型猎物与同生态位竞争者时底气十足。\n\n本阶段目标：主动向双脊龙发起至少 1 次种间竞争确立优势，并在第 15 回合结束前保持血量不低于 4 点。"
      },
      stegoTailSpike: {
        scene: "jur_valley",
        badge: "生态观察 尾刺反击",
        title: "剑龙尾锤与四枚骨刺的威慑",
        body: "当你扑向这头看似笨重的早期剑龙时，它猛然甩动肌肉发达的长尾，尾端四枚尖锐的骨质长刺呼啸扫过，不仅瞬间化解了你的扑击，还结结实实地反伤了你 1.5 点血量。盲目硬啃武装到尾尖的剑龙，代价远超寻常猎物。",
        scienceTitle: "解剖与演化科普 剑龙类的尾刺防御（Thagomizer）",
        scienceBody: "剑龙类尾部末端生长着两对长达数十厘米的实心骨质长刺，配合强健的尾椎肌群可进行高速横向挥击。莫里森组中已发现多件被剑龙尾刺刺穿骨骼的肉食恐龙化石，证实这是晚侏罗世最致命的被动防御武器之一。"
      },
      featherVsAlloShock: {
        scene: "jur_valley",
        badge: "生态观察 量级悬殊",
        title: "轻骨羽翼难撼陆地巨兽",
        body: "体态轻盈、骨骼中空的你收起飞羽落回地面，竟向九米长的顶级掠食者异特龙正面发起挑衅。在数吨重的体型与巨口利爪的绝对碾压面前，单次正面碰撞便让你承受了高达 4 点血量的毁灭性重创。",
        scienceTitle: "生物力学科普 体型量级与轻量化骨骼的权衡",
        scienceBody: "通往飞行的手盗龙类为了减重大幅薄化了骨壁并拉长前肢，这赋予了它们卓越的空中与林冠机动性，但也彻底放弃了与大型兽脚类恐龙正面抗衡的骨骼抗冲击强度。"
      },
      ceratoDrySqueeze: {
        scene: "jur_valley",
        badge: "河谷旱季收紧",
        title: "猎物紧缩，异特龙发起全面清场",
        body: "第 21 回合，晚侏罗世旱季席卷河谷，大型猎物日渐紧俏。受吸虫保护、血线充沛的异特龙不再留情，开始每回合高频将无法飞离地面的你拉入重创骰子死斗！",
        scienceTitle: "生态学科普 生态位重叠的残酷淘汰",
        scienceBody: "竞争排斥原理指出，生态位高度重叠的两个物种在资源紧缩期无法长期共存，体型与种群占优的一方往往会将次强者彻底挤出核心生境。"
      },
      wrongExplainers: {
        jur_d_q1_A: {
          scene: "jur_valley",
          badge: "演化困境",
          title: "沉重骨板拖垮了捕猎节奏",
          body: "当年选择的【背侧密集骨板】让你失去了双足冲刺优势，河谷猎物屡屡脱逃，双脊龙的步步紧逼让血线难以维系。"
        },
        jur_d_q1_D: {
          scene: "jur_valley",
          badge: "演化困境",
          title: "旱季浅滩断绝了生路",
          body: "当年选择的【深水桨尾转向】在河谷水位下降后彻底失灵，陆地奔跑能力退化让你进退两难。"
        },
        jur_d_q2_A: {
          scene: "jur_valley",
          badge: "演化困境",
          title: "炫彩丝羽换不来半寸升力",
          body: "当年选择的【颈尾炫彩长鬃羽】毫无气动滑翔能力，你只能滞留地面硬吃掠食者施压。"
        },
        jur_d_q2_B: {
          scene: "jur_valley",
          badge: "演化困境",
          title: "光秃四肢无法滑翔脱身",
          body: "当年选择的【核心保温光肢】断送了林冠滑翔之路，让你在地面竞争中孤立无援。"
        },
        jur_d_q2_C: {
          scene: "jur_valley",
          badge: "演化困境",
          title: "硬棘羽毛挡不住巨兽獠牙",
          body: "当年选择的【背尾硬化羽棘】既飞不起来又扛不住正面猛攻，局面已彻底失控。"
        },
        jur_d_q3_A: {
          scene: "jur_valley",
          badge: "演化困境",
          title: "对称羽片在强风中失速",
          body: "当年选择的【宽幅对称飘羽】无法提供向前扑翼升力，晚侏罗世双霸主入场后你无力升空破局。"
        },
        jur_d_q3_C: {
          scene: "jur_valley",
          badge: "演化困境",
          title: "倒挂守株难敌空域强敌",
          body: "当年选择的【弯钩倒挂伏击爪】让你放弃了主动飞行，既打不过地面霸主又上不去天空。"
        },
        jur_d_q3_D: {
          scene: "jur_valley",
          badge: "演化困境",
          title: "缺少尾羽舵面频频失衡",
          body: "当年选择的【细鞭光秃尾】让你在空中难以配平转向，始终跨不过动力飞行的门槛。"
        },
        jur_d_q4_A: {
          scene: "jur_valley",
          badge: "演化困境",
          title: "皮膜翼在密林中屡屡受创",
          body: "当年选择的【单指宽幅皮膜翼】在复杂林冠中极易受损，空域争夺完全不是喙嘴龙的对手。"
        },
        jur_d_q4_B: {
          scene: "jur_valley",
          badge: "演化困境",
          title: "重骨双翼难以持续爬升",
          body: "当年选择的【致密重骨俯冲翼】让飞行翼载严重超标，在空域拉锯中频频失速坠落。"
        },
        jur_d_q4_D: {
          scene: "jur_valley",
          badge: "演化困境",
          title: "被动滑降夺不回天空",
          body: "当年选择的【后肢弹跳短滑降】缺乏主动扑翼推进，只能眼睁睁看着喙嘴龙霸占上空。"
        }
      }
    },

    victory: {
      scene: "jur_first_flight",
      era: "一亿五千万年前 蓝天首航",
      title: "换道称王，羽翼破云",
      body: "随着喙嘴龙在林冠空域的频频受挫与黯然撤离，始祖鸟迎着金色晨光振翅高飞，掠过连绵的松柏林海与闪亮潟湖。遥远的地平线下，异特龙依旧统治着陆地河谷，但那场永无止境的体型内卷已与你无关——你亲手为恐龙谱系推开了天空之门，鸟类的漫长纪元就此启航。",
      scienceTitle: "生态学科普 始祖鸟与天空生态位开拓",
      scienceBody: "在陆地大型肉食恐龙竞争趋于饱和的晚侏罗世，小型手盗龙类反其道而行之，通过轻量化骨骼、不对称飞羽与扑翼机动成功跃升至空中生态位，最终演化为繁盛至今的鸟类。"
    },

    archiveNotes: [
      {
        id: "jd_cerato_runnerup",
        title: "王座的亚军",
        text: "从长出强壮颌骨到顶起寒光凛凛的骨质鼻角，你一路把陆地掠食者做到了极致，却在晚侏罗世最后几回合的重创骰子血战里，终究倒在了九米长异特龙的铁爪与巨口之下。不是你不够强，而是陆地顶级赛道早已卷到天花板，此路不通。",
        hint: "当陆地大型掠食者赛道已经内卷饱和、成为次强者仍难逃淘汰时，不妨回到第 1 次抉择，尝试反其道而行之的轻量化与天空之路。",
        scienceTitle: "生态学科普 角鼻龙与异特龙的生态位挤压",
        scienceBody: "晚侏罗世莫里森组中，角鼻龙虽是 6 米级凶猛掠食者，但长期在生态位重叠中被更大更繁盛的异特龙压制；反倒是走向小型化与飞行的支系另辟蹊径，开启了长达一亿五千万年的鸟类盛世。"
      },
      {
        id: "jd_cerato_margin",
        title: "退居边缘",
        text: "凭着顽强韧性硬生生在异特龙眼皮底下熬到了第 20 回合，却始终没能撼动陆地霸主的王座，最终只能带着一身重伤黯然退居贫瘠河滩。",
        hint: "陆地巨兽赛道早已有真正的天花板坐镇，想要真正破局，必须回到最初的体型分叉口另寻全新维度。",
        scienceTitle: "生态学科普 竞争排斥与次强者宿命",
        scienceBody: "在资源有限的同一陆地生态位中，次强者即便勉强存活，也往往会被顶级掠食者永久挤压到边缘生境。"
      },
      {
        id: "jd_cerato_mid",
        title: "折戟中盘",
        text: "明明走上了陆地强权之路，却在关键的武器或威慑抉择里走了偏锋，还没等到晚侏罗世的真正霸主登场，就先在河谷中盘倒下了。",
        hint: "陆地体型竞争容错极低，而更根本的破局或许在于最初就跳出地面内卷。",
        scienceTitle: "生态学科普 兽脚类的形态特化风险",
        scienceBody: "大型肉食恐龙一旦偏离高效的刃齿切割与直立奔跑配平，很快就会在同生态位竞争中落败。"
      },
      {
        id: "jd_q1_other",
        title: "沉壳难行",
        text: "堂堂轻捷敏捷的腔骨龙，偏要给自己披上沉甸甸的骨质装甲，或是把宝押在旱季说干就干的浅滩水洼里——跑又跑不动，躲又躲不进水，在中盘的河谷角逐里硬生生把自己拖成了活靶子。",
        hint: "",
        scienceTitle: "生物力学科普 体型特化的双向代价",
        scienceBody: "原本依靠轻捷奔跑立足的小型兽脚类，若贸然堆砌沉重外甲或押注季节性干涸的浅滩，会迅速失去自身最核心的机动优势。"
      },
      {
        id: "jd_q2_wrong",
        title: "落叶归尘",
        text: "羽毛要么只剩花架子，要么硬得像针刺，始终没能撑起滑翔的气动平面，终究被地面掠食者的阴影吞没。",
        hint: "",
        scienceTitle: "解剖与演化科普 非气动体羽的局限",
        scienceBody: "缺乏连续气动平面的展示绒羽或僵硬棘刺无法产生有效升力，使小型带羽恐龙在面对地面大型掠食者时始终缺乏立体脱身手段。"
      },
      {
        id: "jd_q3_wrong",
        title: "逆风失速",
        text: "离真正的蓝天只差临门一脚，却在羽片气动结构与尾舵配平上失了分寸，狂风一吹便失速坠落，无力迎接晚侏罗世的空域决战。",
        hint: "",
        scienceTitle: "生物力学科普 早期滑翔结构的失速困境",
        scienceBody: "对称羽片、缺乏尾舵或过度依赖倒挂潜伏，在阵风与长距离穿越林冠时都极易失衡失速，难以真正掌控低空领域。"
      },
      {
        id: "jd_q4_wrong",
        title: "空域折翼",
        text: "好不容易顶着地面巨兽的威压飞上了枝头，却在最后的飞行构造上走偏，在林冠空域的激烈周旋中败给了老牌天空守门员喙嘴龙。",
        hint: "",
        scienceTitle: "生物力学科普 复杂林冠中的翼面容错率",
        scienceBody: "在枝条交错的森林空域里，脆弱皮膜、过重骨骼或只能单向消耗高度的被动滑降都会大幅削弱机动与续航，在空域争夺中迅速落入下风。"
      },
      {
        id: "jd_feather_vs_allo",
        title: "轻羽撼山",
        text: "手里握着一双珍贵的始祖鸟飞羽，偏要收起翅膀落回地面，找九米长的异特龙摇重创骰子谈理想，结果一回合就被教明白了什么叫量级差距。",
        hint: ""
      },
      {
        id: "jd_no_drive_ptero",
        title: "望空兴叹",
        text: "四轮演化全对、飞羽扑翼俱全，安安稳稳活到了第 20 回合结束，却始终没能把盘踞上空的喙嘴龙驱逐出去，白白错过了天空加冕的契机。",
        hint: ""
      },
      {
        id: "jd_stego_spike",
        title: "尾刺教训",
        text: "河谷里软柿子明明不少，你却偏偏盯上了浑身骨板、尾端四根大尖刺的早期剑龙反复硬啃，最终被人家一尾巴送回了岩层里。",
        hint: ""
      },
      {
        id: "jd_stage1_fail",
        title: "起跑失利",
        text: "早中侏罗世的河谷竞争瞬息万变，你未能在第 5 回合前打出足够威慑伤害并稳住血线，早早被甩在了演化起跑线外。",
        hint: ""
      },
      {
        id: "jd_starve",
        title: "高飞忘食",
        text: "满脑子都在盘算着称雄河谷与天空，却硬是连续两回合颗粒未进，活生生被高代谢饥饿抽干了血条。",
        hint: ""
      }
    ]
  };

  global.JURASSIC_DINOSAUR_PORTRAITS = JURASSIC_DINOSAUR_PORTRAITS;
  global.JURASSIC_DINOSAUR_LEVEL = JURASSIC_DINOSAUR_LEVEL;
})(window);
