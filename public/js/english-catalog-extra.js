/* Extra English catalog: Triassic (7a/7b), Jurassic (8a/8b), and full-game gap fixes. */
(() => {
  "use strict";
  const ep = window.EnglishPresentation;
  if (!ep) return;
  const EXTRA = {
  "words": {
    "三尖叉齿兽": "Thrinaxodon",
    "犬颌兽": "Cynognathus",
    "水龙兽": "Lystrosaurus",
    "摩尔根兽": "Morganucodon",
    "波斯特鳄": "Postosuchus",
    "派克鳄": "Euparkeria",
    "始盗龙": "Eoraptor",
    "腔骨龙": "Coelophysis",
    "板龙": "Plateosaurus",
    "喙头龙": "Hyperodapedon",
    "三叠纪蟋蟀": "Triassic Cricket",
    "原直翅目蟋蟀": "Triassic Cricket",
    "叉叶": "Dicroidium",
    "本内苏铁": "Bennettitales",
    "苏铁": "Cycad",
    "三叠纪真蕨": "Triassic Fern",
    "真蕨": "True Fern",
    "松柏": "Conifer",
    "侏罗纪吸虫": "Jurassic Fluke",
    "永川龙": "Yangchuanosaurus",
    "蜀龙": "Shunosaurus",
    "狸尾兽": "Castorocauda",
    "中华侏罗兽": "Juramaia",
    "侏罗纪古蝉": "Jurassic Cicada",
    "古蝉": "Jurassic Cicada",
    "银杏": "Ginkgo",
    "双脊龙": "Dilophosaurus",
    "异特龙": "Allosaurus",
    "角鼻龙": "Ceratosaurus",
    "赫氏近鸟龙": "Anchiornis",
    "始祖鸟": "Archaeopteryx",
    "弯龙": "Camptosaurus",
    "早期剑龙": "Early Stegosaurus",
    "剑龙": "Stegosaurus",
    "喙嘴龙": "Rhamphorhynchus",
    "哺乳形类": "Mammaliaformes",
    "真兽类": "Eutheria",
    "伪鳄类": "Pseudosuchia",
    "兽脚类": "Theropoda",
    "手盗龙类": "Maniraptora",
    "退场": "Exited",
    "已退场": "Exited",
    "已驱逐": "Driven Off",
    "崩溃": "Collapsed",
    "演化作弊": "Evo Cheats",
    "演化作弊手册": "Evo Cheat Guide",
    "错误选项图鉴": "Wrong-Choice Compendium",
    "已解锁错误选项": "Unlocked Wrong Choices",
    "隐藏彩蛋": "Hidden Endings",
    "三叠纪古螨": "Triassic Mite",
    "三叠纪古蟋蟀": "Triassic Cricket",
    "三叠纪苏铁": "Triassic Cycad",
    "三叠纪硬蜱": "Triassic Hard Tick",
    "主龙形类": "Archosauriformes",
    "种子蕨": "Seed Fern",
    "霍瓦蜥": "Hovasaurus",
    "魏格替蜥": "Weigeltisaurus",
    "埃尔金龙": "Elginia",
    "雷塞兽": "Rubidgea",
    "冠鳄兽": "Estemmenosuchus",
    "赛氏龙": "Secodontosaurus",
    "演化奇迹": "Evolutionary Miracle",
    "已固化": "Fixed",
    "磨楔齿": "Tribosphenic Molars",
    "囊蚴": "Metacercariae",
    "尾蚴": "Cercariae"
  },
  "compact": {},
  "exact": [
    [
      "退场",
      "Exited"
    ],
    [
      "三叠纪剧情战役",
      "Triassic Story Campaign"
    ],
    [
      "侏罗纪剧情战役",
      "Jurassic Story Campaign"
    ],
    [
      "关闭演化作弊手册",
      "Close Evolution Cheat Guide"
    ],
    [
      "按地质年代排列的作弊章节目录",
      "Cheat Guide Chapters by Geological Period"
    ],
    [
      "生理学科普 早二叠世盘龙类的温控探索",
      "Physiology: Early Permian Pelycosaur Thermoregulation"
    ],
    [
      "解剖与演化科普 次生腭与咀嚼呼吸同步",
      "Anatomy & Evolution: The Secondary Palate"
    ],
    [
      "生殖生物学科普 生存武装与生殖投入的生活史权衡",
      "Reproductive Biology: Survival Armor vs. Reproductive Investment"
    ],
    [
      "解剖与演化科普 恐头兽类的厚颅特征",
      "Anatomy & Evolution: Dinocephalian Pachyostosis"
    ],
    [
      "生态学科普 小人国效应与犬齿兽幸存",
      "Ecology: The Lilliput Effect & Cynodont Survival"
    ],
    [
      "地质与气候科普 西伯利亚暗色岩的直接破坏",
      "Geology & Climate: Siberian Traps Devastation"
    ],
    [
      "生态学科普 盛世特化者的灭绝陷阱",
      "Ecology: The Specialist's Extinction Trap"
    ],
    [
      "生理学科普 尿酸排泄为何极度节水？",
      "Physiology: Why Uric Acid Conserves Water"
    ],
    [
      "生物力学科普 地球最早的脊椎动物滑翔者",
      "Biomechanics: Earth's Earliest Gliding Vertebrates"
    ],
    [
      "解剖与演化科普 盾甲龙的皮内骨甲",
      "Anatomy & Evolution: Pareiasaur Dermal Armor"
    ],
    [
      "地质与气候科普 见证大陆漂移的中龙",
      "Geology & Climate: Mesosaurus & Continental Drift"
    ],
    [
      "生物力学科普 依赖林冠的滑翔生态",
      "Biomechanics: Canopy-Dependent Gliding"
    ],
    [
      "地质与气候科普 西伯利亚暗色岩与森林空白期",
      "Geology & Climate: The Siberian Traps & Coal Gap"
    ],
    [
      "生态学科普 为什么泛化者能跨过灭绝门槛？",
      "Ecology: Why Generalists Survive Mass Extinctions"
    ],
    [
      "需对方同意：每回合双方各+0.5血；一方死亡另一方-2血；互攻即立刻破裂。植物共生期间回合末触发【光合产物分流】（光合+1后分流-1）并暂停寄生特化，解除后恢复。",
      "Requires consent: both gain +0.5 HP/round; if one dies, the other loses 2 HP; mutual attack breaks it immediately. While partnered, plants trigger Photosynthate Sharing (+1 photosynthesis, -1 shared) and pause parasite specialization until the bond ends."
    ],
    [
      "需对方同意：每回合双方各+0.5血；不可互攻；同生共死；一方获胜或仅剩双方时共赢（≥2对同时达标须待仅剩唯一一对时结算）。植物共生期间回合末触发【光合产物分流】（光合+1后分流-1）并暂停寄生特化，解除后恢复。",
      "Requires consent: both gain +0.5 HP/round; cannot attack each other; share life and death; co-win if either wins or only the pair remains (if 2+ pairs qualify, wait until one pair remains). While partnered, plants trigger Photosynthate Sharing (+1 photosynthesis, -1 shared) and pause parasite specialization until the bond ends."
    ],
    [
      "结束当前玩家回合；植物若本回合未发动食肉者捕食将自动光合作用+1血（处于互利共生时随后触发【光合产物分流】-1血）。",
      "End your turn; plants that did not use carnivorous predation automatically photosynthesize +1 HP (followed by -1 HP Photosynthate Sharing if in mutualism)."
    ],
    [
      "专性互利共生：每回合各+0.5血，不可互攻，同生共死，一方获胜另一方连带获胜（≥2对同时达标须待仅剩唯一一对时结算）。植物共生期间回合末触发【光合产物分流】（光合+1后分流-1）并暂停寄生特化，解除后恢复。",
      "Obligate Mutualism: +0.5 HP each/round, no mutual attacks, shared life and death, co-victory (if 2+ pairs qualify, wait until one pair remains). Plants trigger Photosynthate Sharing (+1 photosynthesis, -1 shared) and pause parasite specialization while partnered."
    ],
    [
      "兼性互利共生：每回合各+0.5血，一方死亡另一方-2血，互攻即破裂。植物共生期间回合末触发【光合产物分流】（光合+1后分流-1）并暂停寄生特化，解除后恢复。",
      "Facultative Mutualism: +0.5 HP each/round; if one dies, the other loses 2 HP; mutual attack breaks the bond. Plants trigger Photosynthate Sharing (+1 photosynthesis, -1 shared) and pause parasite specialization while partnered."
    ],
    [
      "三叠纪硬蜱",
      "Triassic Hard Tick"
    ],
    [
      "犬颌兽",
      "Cynognathus"
    ],
    [
      "波斯特鳄",
      "Postosuchus"
    ],
    [
      "腔骨龙",
      "Coelophysis"
    ],
    [
      "三尖叉齿兽",
      "Thrinaxodon"
    ],
    [
      "摩尔根兽",
      "Morganucodon"
    ],
    [
      "水龙兽",
      "Lystrosaurus"
    ],
    [
      "早期板龙",
      "Early Plateosaurus"
    ],
    [
      "喙头龙",
      "Hyperodapedon"
    ],
    [
      "三叠纪古蟋蟀",
      "Triassic Cricket"
    ],
    [
      "叉叶",
      "Dicroidium"
    ],
    [
      "三叠纪苏铁",
      "Triassic Cycad"
    ],
    [
      "第七关 三叠纪合弓纲线：暗夜薪火",
      "Stage 7 · Triassic Synapsida Line: Ember in the Dark"
    ],
    [
      "三叠纪河谷 · 合弓纲线",
      "Triassic River Valley · Synapsida Line"
    ],
    [
      "暗夜薪火",
      "Ember in the Dark"
    ],
    [
      "三叠纪陆生体表寄生节肢动物，长期锁定同一终宿主吸取血液",
      "A terrestrial ectoparasitic arthropod of the Triassic that locks onto a single definitive host long-term to feed on blood"
    ],
    [
      "熬过二叠纪劫难的小型犬齿兽，完整继承原犬鳄龙的全部演化特征",
      "A small cynodont that survived the Permian catastrophe, fully inheriting all evolved traits of Procynosuchus"
    ],
    [
      "前后牙齿分工明确，便于处理与吞咽小型猎物。",
      "Differentiated front and back teeth make it easier to process and swallow small prey."
    ],
    [
      "分隔口鼻通道，进食与呼吸得以同时进行。",
      "Separates the oral and nasal passages, allowing feeding and breathing at the same time."
    ],
    [
      "吻部生有感知触须并保留挖掘地穴的习性。",
      "Sensory whiskers line the snout, while retaining the habit of digging burrows."
    ],
    [
      "早三叠世灾后迅速铺满大陆的二齿兽类，每 2 回合繁殖 1 次，在湿热暴雨期难以适应",
      "A dicynodont that rapidly blanketed the continents after the Early Triassic catastrophe; reproduces every 2 turns, but struggles to adapt during hot, wet monsoon deluges"
    ],
    [
      "以坚硬角质喙啃食低矮蕨类与苏铁的三叠纪植食爬行动物",
      "A Triassic herbivorous reptile that crops low-growing ferns and cycads with its tough horny beak"
    ],
    [
      "在夜幕与岩石缝隙间活跃的古老直翅目昆虫，繁殖迅速，耐受气候震荡",
      "An ancient orthopteran insect active under cover of night and among rock crevices; breeds rapidly and tolerates climate swings"
    ],
    [
      "种子蕨",
      "Seed Fern"
    ],
    [
      "三叠纪冈瓦纳大陆标志性的分叉叶种子蕨，耐受干热河谷",
      "An iconic fork-leaved seed fern of Triassic Gondwana, well adapted to hot, arid river valleys"
    ],
    [
      "扎根三叠纪内陆的高大松柏类裸子植物",
      "A tall conifer gymnosperm rooted across the Triassic interior"
    ],
    [
      "树干粗壮、羽叶坚韧的古老苏铁类植物",
      "An ancient cycad with a stout trunk and tough, pinnate fronds"
    ],
    [
      "伪鳄类",
      "Pseudosuchia"
    ],
    [
      "早期恐龙",
      "Early Dinosaur"
    ],
    [
      "晚三叠世新兴的植食蜥脚形类恐龙，能够采食高大松柏树冠",
      "An emerging herbivorous sauropodomorph dinosaur of the Late Triassic capable of browsing tall conifer canopies"
    ],
    [
      "承接二叠纪终章 约两亿五千万年前",
      "Following the Permian Finale · ~250 Million Years Ago"
    ],
    [
      "走出灰烬的合弓纲火种",
      "The Synapsid Spark Emerging from the Ashes"
    ],
    [
      "早三叠世河谷 旧脉余晖与新锐暗涌",
      "Early Triassic Valley · Fading Old Guard, Rising Contenders"
    ],
    [
      "空悬王座下的河谷初醒",
      "An Awakening Valley Beneath an Empty Throne"
    ],
    [
      "踏入三叠纪河谷",
      "Step into the Triassic Valley"
    ],
    [
      "回到第一次演化抉择（第 5 回合）",
      "Return to Evolution Choice 1 (Turn 5)"
    ],
    [
      "第一次演化抉择 第 5 回合",
      "Evolution Choice 1 · Turn 5"
    ],
    [
      "大型惯性恒温",
      "Large Inertial Homeothermy"
    ],
    [
      "生理学科普 惯性恒温",
      "Physiology Note: Inertial Homeothermy"
    ],
    [
      "绒毛初生，体内恒温炉火点燃",
      "First Fur Sprouts: The Internal Furnace Ignites"
    ],
    [
      "生理学科普 毛发与内温恒温",
      "Physiology Note: Fur & Endothermy"
    ],
    [
      "回到第二次演化抉择（第 11 回合）",
      "Return to Evolution Choice 2 (Turn 11)"
    ],
    [
      "第二次演化抉择 第 11 回合",
      "Evolution Choice 2 · Turn 11"
    ],
    [
      "三听小骨中耳",
      "Three-Ossicle Middle Ear"
    ],
    [
      "解剖与演化科普 下颌骨化耳",
      "Anatomy & Evolution Note: From Jaw Bones to Ear Ossicles"
    ],
    [
      "回到第三次演化抉择（第 16 回合）",
      "Return to Evolution Choice 3 (Turn 16)"
    ],
    [
      "第三次演化抉择 第 16 回合",
      "Evolution Choice 3 · Turn 16"
    ],
    [
      "扁尾蹼足与水陆两栖",
      "Flat Tail, Webbed Feet & Amphibious Life"
    ],
    [
      "蹼足扁尾，重返河谷浅溪寻觅生机",
      "Webbed Feet & Paddle Tail: Seeking Refuge in Valley Streams"
    ],
    [
      "古生物科普 半水栖尝试",
      "Paleontology Note: Semiaquatic Experiments"
    ],
    [
      "肌肉膈膜与直立轻躯",
      "Muscular Diaphragm & Agile Upright Frame"
    ],
    [
      "横膈膜成型，奔跑与深呼吸终得解耦",
      "Diaphragm Formed: Decoupling Running from Breathing"
    ],
    [
      "解剖与演化科普 肌肉膈膜与卡氏约束",
      "Anatomy & Evolution Note: The Muscular Diaphragm & Carrier's Constraint"
    ],
    [
      "回到第四次演化抉择（第 20 回合）",
      "Return to Evolution Choice 4 (Turn 20)"
    ],
    [
      "第四次演化抉择 第 20 回合",
      "Evolution Choice 4 · Turn 20"
    ],
    [
      "腐殖土堆温暖巢",
      "Humus Mound Incubator Nest"
    ],
    [
      "腐叶筑巢，借发酵余温守护卵壳",
      "Leaf-Litter Mound: Guarding Eggs with Fermentation Warmth"
    ],
    [
      "生殖生物学科普 堆温孵卵",
      "Reproductive Biology Note: Mound Incubation"
    ],
    [
      "泌乳育幼与亲代守巢",
      "Lactation & Parental Nest Guarding"
    ],
    [
      "母乳温巢，开启哺乳形类的亲代守望",
      "Warm Nest & Mother's Milk: The Dawn of Mammaliaform Care"
    ],
    [
      "生殖生物学科普 生殖力",
      "Reproductive Biology Note: Reproductive Success"
    ],
    [
      "气候节律开启 第 6 回合",
      "Climate Rhythm Begins · Turn 6"
    ],
    [
      "太阳落下之后，河谷换了另一副面孔",
      "Once the Sun Sets, the Valley Wears Another Face"
    ],
    [
      "地质与气候科普 三叠纪盘古内陆气候",
      "Geology & Climate Note: Inland Climate of Triassic Pangaea"
    ],
    [
      "步入昼夜交替",
      "Enter the Day-Night Cycle"
    ],
    [
      "育幼受挫 残酷的生存现实",
      "Brooding Setback · Harsh Reality of Survival"
    ],
    [
      "生殖生物学科普 早期哺乳类的育幼风险",
      "Reproductive Biology Note: Brooding Risks in Early Mammals"
    ],
    [
      "继续坚守",
      "Keep Holding On"
    ],
    [
      "生态位更替 第 10 回合",
      "Niche Turnover · Turn 10"
    ],
    [
      "犬颌兽退场，伪鳄霸主波斯特鳄降临",
      "Cynognathus Departs, Pseudosuchian Overlord Postosuchus Arrives"
    ],
    [
      "古生物科普 伪鳄类的黄金时代",
      "Paleontology Note: The Golden Age of Pseudosuchia"
    ],
    [
      "在中晚三叠世，陆地生态系统的真正主宰并非恐龙，而是现代鳄鱼的远古近亲伪鳄类。波斯特鳄体长可达四至五米，凭借直立步态与厚重骨甲统治了白昼河谷。",
      "In the Middle and Late Triassic, the true rulers of terrestrial ecosystems were not dinosaurs, but Pseudosuchia—ancient relatives of modern crocodiles. Reaching four to five meters in length, Postosuchus ruled the sunlit valleys with its upright gait and heavy bony armor."
    ],
    [
      "迎战新格局",
      "Face the New Order"
    ],
    [
      "两亿三千四百万年前 重大地质事件",
      "234 Million Years Ago · Major Geological Event"
    ],
    [
      "卡尼期洪积事件：持续百万年的暴雨",
      "Carnian Pluvial Episode: A Million-Year Deluge"
    ],
    [
      "剧烈的火山活动向大气释放了大量温室气体，原本干涸的盘古内陆被连绵不断的季风特大暴雨彻底浇透。红土河谷化作泥泞沼泽，喜干的早三叠世先锋水龙兽难以适应，悄然退出了河谷。\n\n紧随暴雨之后，身材渐长的新兴植食恐龙早期板龙踏入了这片湿润的新林地。",
      "Intense volcanism poured vast greenhouse gases into the atmosphere, drenching the once-parched interior of Pangaea in relentless monsoon megastorms. Red-earth valleys turned into sodden marshes; the drought-loving Early Triassic pioneer Lystrosaurus could not adapt and quietly vanished from the valley.\n\nClose on the heels of the rains, an emerging herbivorous dinosaur—growing ever taller—steps into these lush new woodlands: Early Plateosaurus."
    ],
    [
      "地质与气候科普 卡尼期洪积事件",
      "Geology & Climate Note: Carnian Pluvial Episode"
    ],
    [
      "约两亿三千四百万年前，地球经历了持续约一至两百万年的全球特大降雨期，古地质学称之为卡尼期洪积事件。这场暴雨冲垮了旧的干热生态系统，催生了松柏等裸子植物繁盛，也改写了陆地脊椎动物的演化格局。",
      "About 234 million years ago, Earth experienced a global megamonsoon lasting roughly one to two million years, known to geologists as the Carnian Pluvial Episode. These deluges swept away old arid ecosystems, spurred the rise of conifers and other gymnosperms, and rewrote the evolutionary trajectory of land vertebrates."
    ],
    [
      "穿过雨幕",
      "Press Through the Rain"
    ],
    [
      "形态定型 第 22 回合",
      "Form Crystallized · Turn 22"
    ],
    [
      "暗夜里的第一缕哺乳薪火：摩尔根兽",
      "First Mammalian Ember in the Dark: Morganucodon"
    ],
    [
      "生态学科普 夜行瓶颈",
      "Ecology Note: The Nocturnal Bottleneck"
    ],
    [
      "古生物学将哺乳动物祖先在三叠纪被迫退入黑夜的演化历程称为夜行瓶颈。正是长达上亿年的夜间生活，雕琢出了哺乳动物的恒温代谢、体毛、精密中耳与发达嗅觉。",
      "Paleontologists call the evolutionary phase in which mammalian ancestors were forced into the night during the Triassic the Nocturnal Bottleneck. It was over a hundred million years of nocturnal life that sculpted mammalian endothermy, fur, precision middle ears, and acute smell."
    ],
    [
      "直面晚三叠世寒潮",
      "Confront the Late Triassic Cold Snap"
    ],
    [
      "约两亿零一百万年前 重大地质事件",
      "~201 Million Years Ago · Major Geological Event"
    ],
    [
      "中大西洋岩浆省喷发与晚三叠世寒潮",
      "CAMP (Central Atlantic Magmatic Province) Eruption & Late Triassic Freeze"
    ],
    [
      "古生物科普 三叠纪末大灭绝",
      "Paleontology Note: End-Triassic Mass Extinction"
    ],
    [
      "进入终局共存阶段",
      "Enter the Endgame Coexistence"
    ],
    [
      "白昼新王登场 第 22 回合",
      "A New Daytime Sovereign Arrives · Turn 22"
    ],
    [
      "双足身影接管阳光：腔骨龙",
      "A Bipedal Silhouette Claims the Sun: Coelophysis"
    ],
    [
      "开启暗夜薪火终局",
      "Begin the Ember in the Dark Finale"
    ],
    [
      "三叠纪通关 合弓纲暗夜薪火",
      "Triassic Cleared · Synapsida: Ember in the Dark"
    ],
    [
      "白昼归龙，黑夜归兽",
      "Day to the Dinosaurs, Night to the Mammals"
    ],
    [
      "三叠纪通关 1 / 3",
      "Triassic Cleared · 1 / 3"
    ],
    [
      "复盘三叠纪风云",
      "Review the Triassic Upheaval"
    ],
    [
      "三叠纪通关 2 / 3",
      "Triassic Cleared · 2 / 3"
    ],
    [
      "昔日白昼霸主为何悄然谢幕",
      "Why Yesterday's Daytime Rulers Quietly Exited the Stage"
    ],
    [
      "展望侏罗纪",
      "Look Ahead to the Jurassic"
    ],
    [
      "三叠纪通关 3 / 3",
      "Triassic Cleared · 3 / 3"
    ],
    [
      "迈向侏罗纪的漫长蛰伏",
      "The Long Vigil Toward the Jurassic"
    ],
    [
      "古生物科普 摩尔根兽与哺乳动物黎明",
      "Paleontology Note: Morganucodon & the Dawn of Mammals"
    ],
    [
      "生活于晚三叠世至早侏罗世的摩尔根兽体长仅约十厘米，已经具备上下颌精准咬合的臼齿、中耳听小骨雏形、体毛与泌乳行为，是古生物学公认的最早哺乳形类代表之一。",
      "Living from the Late Triassic to Early Jurassic, Morganucodon measured only about ten centimeters long yet already possessed precisely occluding molars, nascent middle-ear ossicles, fur, and lactation—making it one of the earliest universally recognized representatives of Mammaliaformes."
    ],
    [
      "慢了一拍",
      "Half a Beat Too Slow"
    ],
    [
      "不合时宜的切磋",
      "An Ill-Timed Spar"
    ],
    [
      "独行至黎明",
      "Solo to Dawn"
    ],
    [
      "空转的引擎",
      "Idling Engine"
    ],
    [
      "静悄悄的河谷",
      "A Quiet Valley"
    ],
    [
      "河谷过客",
      "Passing Visitor"
    ],
    [
      "节奏失衡",
      "Out of Rhythm"
    ],
    [
      "三叠纪古螨",
      "Triassic Paleomite"
    ],
    [
      "派克鳄",
      "Euparkeria"
    ],
    [
      "始盗龙",
      "Eoraptor"
    ],
    [
      "板龙",
      "Plateosaurus"
    ],
    [
      "本内苏铁",
      "Bennettitales"
    ],
    [
      "三叠纪真蕨",
      "Triassic True Fern"
    ],
    [
      "第七关 三叠纪蜥形纲线：双足黎明",
      "Stage 7: Triassic Sauropsida Line — Dawn of the Bipeds"
    ],
    [
      "三叠纪河谷 · 蜥形纲线",
      "Triassic Valley · Sauropsida Line"
    ],
    [
      "双足黎明",
      "Dawn of the Bipeds"
    ],
    [
      "累计捕食 4 次或击败犬颌兽，在早三叠世站稳脚跟",
      "Hunt successfully 4 times in total or defeat Cynognathus to establish a foothold in the Early Triassic"
    ],
    [
      "三叠纪陆生寄生螨类，长期锁定同一终宿主吸取体液",
      "A terrestrial Triassic parasitic mite that latches onto a single host long-term to siphon bodily fluids"
    ],
    [
      "早三叠世残存的大型肉食合弓纲，正试图夺回盘古大陆的主导权",
      "A large carnivorous synapsid surviving into the Early Triassic, attempting to reclaim dominance over Pangaea"
    ],
    [
      "主龙形类",
      "Archosauriformes"
    ],
    [
      "由古鳄演化而来的敏捷主龙形类，完整继承二叠纪留存的全部特征",
      "An agile archosauriform evolved from Proterosuchus, inheriting all surviving traits from the Permian"
    ],
    [
      "以半固态尿酸排出含氮废物，显著节约体内水分。",
      "Excretes nitrogenous waste as semi-solid uric acid, dramatically conserving body water."
    ],
    [
      "优化后肢踝关节受力角度，提升奔跑与转向效率。",
      "Optimizes the load-bearing angle of the hindlimb ankle joint, improving running speed and turning agility."
    ],
    [
      "肺部末端分化出辅助气囊，实现单向高效换气。",
      "Differentiates auxiliary air sacs at the ends of the lungs for highly efficient unidirectional airflow."
    ],
    [
      "早三叠世繁盛的灾后二齿兽类，每 2 回合可繁殖 1 次",
      "A post-extinction dicynodont thriving in the Early Triassic; can reproduce once every 2 turns"
    ],
    [
      "拥有弯钩状角质喙的三叠纪植食爬行动物",
      "A Triassic herbivorous reptile armed with a hooked keratinous beak"
    ],
    [
      "三叠纪内陆高大繁盛的松柏类裸子植物",
      "A tall, flourishing conifer gymnosperm of the Triassic interior"
    ],
    [
      "枝叶丰茂的古老苏铁类裸子植物",
      "An ancient cycad gymnosperm with lush, spreading fronds"
    ],
    [
      "沿河谷湿润岩缝生长的三叠纪真蕨植物",
      "A Triassic True Fern growing along damp, rocky crevices in the valley"
    ],
    [
      "中晚三叠世陆地霸主，身披骨甲且纯肉食压迫力强盛；晚三叠世寒流下回血受限但仍盘踞内陆",
      "Apex land predator of the Mid-to-Late Triassic, clad in osteoderms with overwhelming carnivorous pressure; its healing is hampered during the Late Triassic cold snap, yet it still dominates the interior"
    ],
    [
      "晚三叠世兴起的植食蜥脚形类恐龙，代表你的支系向高大植食生态位辐射",
      "A herbivorous sauropodomorph dinosaur emerging in the Late Triassic, marking your lineage's radiation into tall-browsing herbivore niches"
    ],
    [
      "哺乳形类",
      "Mammaliaformes"
    ],
    [
      "焦土余烬后的主龙黎明",
      "Archosaur Dawn After the Scorched Embers"
    ],
    [
      "在二叠纪末的烈焰与毒海中，你主动卸下了皮甲、桨肢与林冠翼膜，以轻盈克制的早期主龙形类古鳄之躯挺过劫难，并在焦土上顺利繁衍出新的火种。\n\n烟尘散去，松柏与真蕨重新沿着河岸铺开。凭借【尿酸排泄】、【轻颅直立步态】与【单向气囊呼吸】，你的后代演化为更加矫健的派克鳄，踏入了生机重燃的早三叠世河谷。",
      "Amid the firestorms and toxic seas of the end-Permian, you willingly shed dermal armor, paddles, and gliding membranes, surviving the cataclysm in the lean, restrained form of the early archosauriform Proterosuchus and kindling a new spark on the scorched earth.\n\nAs the ash clears, Conifers and True Ferns spread back along the riverbanks. Armed with [Uric Acid Excretion], [Light Skull & Upright Gait], and [Unidirectional Air-Sac Breathing], your descendants have evolved into the swifter Euparkeria, stepping into a revitalized Early Triassic valley."
    ],
    [
      "早三叠世河谷 群雄并起",
      "Early Triassic Valley: Contenders Rise"
    ],
    [
      "同宗分流与石缝微影",
      "Diverging Kin and Shadows in the Cracks"
    ],
    [
      "残存的合弓纲犬颌兽正试图夺回昔日王座，岩缝洞口间还藏着警觉灵敏的小型犬齿兽三尖叉齿兽；而在你同属主龙的亲族之中，一支身披重甲的庞大力量也在河谷远端悄然蓄势。\n\n请先在早三叠世河谷站稳脚跟——累计成功捕食 4 次，或击败早期对手犬颌兽，为你的支系争得一席之地。",
      "The holdout synapsid Cynognathus is trying to reclaim its former throne, while the alert, nimble little cynodont Thrinaxodon lurks in rocky burrows; meanwhile, among your fellow archosaurs, a heavily armored titan is quietly gathering strength at the far end of the valley.\n\nFirst, establish a foothold in the Early Triassic valley—hunt successfully 4 times in total, or defeat your early rival Cynognathus to carve out a place for your lineage."
    ],
    [
      "强敌压境：步态与骨盆重塑",
      "A Formidable Foe Arrives: Reshaping Gait and Pelvis"
    ],
    [
      "柱状直立四足",
      "Pillar-Erect Quadruped"
    ],
    [
      "柱状四足落地，下盘稳固如磐石",
      "Pillar-Erect Stance Locked In—Solid as Bedrock"
    ],
    [
      "生物力学科普 柱状直立步态",
      "Biomechanics Note · Pillar-Erect Gait"
    ],
    [
      "穿孔髋臼与双足直立",
      "Perforate Acetabulum & Upright Bipedalism"
    ],
    [
      "穿孔髋臼贯通，双足奔袭就此启程",
      "Perforate Acetabulum Unlocked—The Bipedal Sprint Begins"
    ],
    [
      "解剖与演化科普 恐龙的解剖学钥匙",
      "Anatomy & Evolution Note · The Anatomical Key to Dinosaurs"
    ],
    [
      "贯通开放的穿孔髋臼是恐龙区别于其他主龙类的核心解剖特征，赋予了早期恐龙敏捷的双足奔跑能力与前肢抓握空间。",
      "An open Perforate Acetabulum is the defining anatomical trait that separates dinosaurs from other archosaurs, granting early dinosaurs agile bipedal locomotion and forelimbs free for grasping."
    ],
    [
      "回到第二次演化抉择（第 10 回合）",
      "Return to Evolutionary Choice 2 (Turn 10)"
    ],
    [
      "第二次演化抉择 第 10 回合",
      "Evolutionary Choice 2 · Turn 10"
    ],
    [
      "暴雨洗牌：齿列与摄食策略",
      "Deluge Reshuffle: Dentition and Feeding Strategy"
    ],
    [
      "细密锯齿裂肉齿",
      "Finely Serrated Blade-Like Teeth"
    ],
    [
      "锯齿刃寒光闪动，专注猎杀脊椎猎物",
      "Serrated Blades Gleam—Focused on Vertebrate Prey"
    ],
    [
      "生态学科普 纯肉食特化的风险",
      "Ecology Note · Risks of Strict Carnivory"
    ],
    [
      "杂食齿列与弹性食谱",
      "Omnivorous Dentition & Flexible Diet"
    ],
    [
      "口腔前部保留锋利弯曲的撕肉锯齿，后部则长出边缘带齿的叶状颊齿，使同一张嘴既能猎食小动物，又能采食嫩枝与种子。",
      "Retain sharp, recurved serrated teeth at the front of the jaw while growing leaf-shaped, serrated cheek teeth in the back—letting one mouth hunt small animals and crop tender shoots and seeds alike."
    ],
    [
      "始盗龙降世，荤素兼收的弹性食谱",
      "Eoraptor Emerges—A Flexible Omnivorous Diet"
    ],
    [
      "解剖与演化科普 始盗龙的异型齿",
      "Anatomy & Evolution Note · Eoraptor's Heterodonty"
    ],
    [
      "生活于约两亿三千万年前的始盗龙是已知最早的恐龙之一。它口中同时拥有肉食锯齿与植食叶状齿，这种弹性杂食能力为早期恐龙熬过生态动荡提供了关键缓冲。",
      "Living roughly 230 million years ago, Eoraptor is one of the earliest known dinosaurs. Its jaws held both carnivorous serrated teeth and herbivorous leaf-shaped teeth—a flexible omnivory that gave early dinosaurs a vital buffer through ecological turmoil."
    ],
    [
      "回到第三次演化抉择（第 15 回合）",
      "Return to Evolutionary Choice 3 (Turn 15)"
    ],
    [
      "第三次演化抉择 第 15 回合",
      "Evolutionary Choice 3 · Turn 15"
    ],
    [
      "季风重返：骨骼与耐力进阶",
      "Monsoons Return: Skeletal and Stamina Upgrades"
    ],
    [
      "厚重皮内骨甲",
      "Heavy Dermal Osteoderms"
    ],
    [
      "真皮层沿背部与颈侧骨化出连片坚硬鳞甲，为躯干和要害部位提供厚实的物理护盾。",
      "Ossify interlocking rows of tough bony scutes within the dermis along your back and neck, forming thick physical armor over your torso and vitals."
    ],
    [
      "皮内骨甲连片，为躯干披上硬壳护盾",
      "Dermal Osteoderms Interlocked—Clad in Bony Plate"
    ],
    [
      "古生物科普 坚蜥类与重甲化",
      "Paleontology Note · Aetosaurs and Heavy Armor"
    ],
    [
      "中空含气骨骼",
      "Pneumatic Hollow Bones"
    ],
    [
      "骨骼中空含气，轻盈躯体迎来耐力跃升",
      "Bones Hollowed and Pneumatic—A Leap in Stamina"
    ],
    [
      "解剖与演化科普 骨骼气腔化",
      "Anatomy & Evolution Note · Skeletal Pneumaticity"
    ],
    [
      "中空含气骨骼是兽脚类恐龙与现代鸟类一脉相承的标志性结构，它不仅减轻体重，还把呼吸气囊延伸进骨骼深处，支撑起持久的高代谢耐力。",
      "Pneumatic Hollow Bones are a hallmark shared by theropod dinosaurs and modern birds—not only lightening the skeleton, but extending respiratory air sacs deep into the bone to power sustained, high-metabolism endurance."
    ],
    [
      "回到第四次演化抉择（血线反超节点）",
      "Return to Evolutionary Choice 4 (HP Lead Milestone)"
    ],
    [
      "第四次演化抉择 血线反超解锁",
      "Evolutionary Choice 4 · Unlocked by HP Lead"
    ],
    [
      "致密颅骨与强力颌肌",
      "Dense Skull & Powerful Jaw Musculature"
    ],
    [
      "加厚颅顶骨壁与下颌骨密度，强化正面撕咬与领地冲撞时的瞬间爆发力。",
      "Thicken the skull roof and mandible density to amplify raw bite force and burst power in head-on territorial clashes."
    ],
    [
      "颅骨致密如铁，正面冲撞爆发力倍增",
      "Iron-Dense Skull—Explosive Force in Head-On Clashes"
    ],
    [
      "古生物科普 寒潮中的无羽困境",
      "Paleontology Note · The Unfeathered Plight in a Cold Snap"
    ],
    [
      "原始丝状羽与高速奔袭",
      "Proto-feathers & High-Speed Pursuit"
    ],
    [
      "腔骨龙披羽，双足直面盘古霜雪",
      "Coelophysis Feathered—Facing Pangaea's Frost on Two Legs"
    ],
    [
      "生物力学科普 羽毛先于飞行与火山冬天",
      "Biomechanics Note · Feathers Before Flight & Volcanic Winter"
    ],
    [
      "强敌降临 第 6 回合",
      "Formidable Foe Arrives · Turn 6"
    ],
    [
      "犬颌兽退场，伪鳄霸主波斯特鳄登场",
      "Cynognathus Exits—Pseudosuchian Overlord Postosuchus Enters"
    ],
    [
      "古生物科普 主龙类的双雄分流",
      "Paleontology Note · The Twin Archosaur Lineages"
    ],
    [
      "进入三叠纪后，主龙类分化为两大支系：一支是伪鳄类，衍生出波斯特鳄与现代鳄鱼；另一支则是鸟颈类主龙，孕育出翼龙、恐龙与现代鸟类。",
      "Entering the Triassic, archosaurs split into two great branches: Pseudosuchia, giving rise to Postosuchus and modern crocodilians; and Avemetatarsalia, which bore pterosaurs, dinosaurs, and modern birds."
    ],
    [
      "卡尼期洪积事件：河谷化作雨林泥泽",
      "Carnian Pluvial Episode: The Valley Turns to Mire"
    ],
    [
      "地质与气候科普 卡尼期暴雨与恐龙崛起",
      "Geology & Climate Note · The Carnian Deluge and Dinosaur Rise"
    ],
    [
      "直面雨季洗牌",
      "Brave the Deluge Reshuffle"
    ],
    [
      "第三阶段目标 第 14 回合",
      "Phase 3 Objective · Turn 14"
    ],
    [
      "雨歇风凉，蓄势反超波斯特鳄",
      "Rains Clear, Cool Winds Blow—Prepare to Surpass Postosuchus"
    ],
    [
      "连绵暴雨终于退去，高大的植食恐龙板龙步入河谷，石缝间的三尖叉齿兽也悄然演化为更加警觉的摩尔根兽。干凉季风之下，纯肉食的波斯特鳄状态开始起伏，不再像早中三叠世那样不可撼动。\n\n若你能证明你的族群比波斯特鳄更繁荣，河谷的掌控权便会易手。请在第 21 回合结束前，达成连续 3 回合结束时自身血量严格高于波斯特鳄。",
      "At last the endless rains subside. The tall herbivorous dinosaur Plateosaurus strides into the valley, while Thrinaxodon in the rocky crevices quietly evolves into the even warier Morganucodon. Under cool, dry monsoons, strictly carnivorous Postosuchus begins to falter, no longer as untouchable as it once was.\n\nProve your lineage is thriving more robustly than Postosuchus, and control of the valley will change hands. Before the end of Turn 21, finish 3 consecutive turns with your HP strictly higher than Postosuchus's."
    ],
    [
      "开始血线反超",
      "Begin the HP Push"
    ],
    [
      "约两亿零一百万年前 终局决战",
      "~201 Million Years Ago · Final Showdown"
    ],
    [
      "中大西洋岩浆省寒潮降临，主动逼退波斯特鳄",
      "CAMP Cold Snap Strikes—Drive Postosuchus Back"
    ],
    [
      "生态学科普 生态替代与伪鳄退守",
      "Ecology Note · Ecological Replacement & Pseudosuchian Retreat"
    ],
    [
      "三叠纪末的火山冬天重创了陆生大型伪鳄类，但它们并未彻底灭绝——部分小型水栖鳄形类退守河湖湿地存活了下来，最终演化为今天的鳄鱼；而广袤陆地从此由恐龙全面接管。",
      "The end-Triassic volcanic winter devastated large terrestrial pseudosuchians, yet they did not vanish entirely—smaller aquatic crocodylomorphs retreated to rivers and wetlands and evolved into modern crocodilians, while dinosaurs claimed the vast landmasses."
    ],
    [
      "吹响反攻号角",
      "Sound the Counterattack"
    ],
    [
      "三叠纪通关 蜥形纲双足黎明",
      "Triassic Cleared · Sauropsida: Dawn of the Bipeds"
    ],
    [
      "伪鳄退水岸，恐龙启新元",
      "Pseudosuchians Retreat to the Waterside—Dinosaurs Begin a New Era"
    ],
    [
      "复盘主龙争霸",
      "Review the Archosaur Rivalry"
    ],
    [
      "一场没有彻底灭绝的王座更替",
      "A Changing of the Guard Without Total Extinction"
    ],
    [
      "你并没有把伪鳄类赶尽杀绝——退守河湖湿地的远亲将凭借低耗伏击习性在水中绵延两亿年，成为现代鳄鱼的祖先。而在干燥广阔的陆地舞台上，依靠弹性杂食熬过暴雨、依靠中空骨骼赢得耐力、依靠原始羽毛扛过火山冬天的早期恐龙，赢得了无可争议的统治权。",
      "You did not wipe out Pseudosuchia—retreating to river wetlands, your distant cousins will endure for 200 million years through low-energy ambushes as the ancestors of modern crocodilians. Meanwhile, across the vast dry lands, early dinosaurs—buffered through the deluge by omnivory, powered by hollow bones, and warmed through volcanic winter by proto-feathers—have won undisputed dominion."
    ],
    [
      "推开侏罗纪的壮阔大门",
      "Open the Grand Gates of the Jurassic"
    ],
    [
      "冰冷的火山灰渐渐散去，松柏与苏铁森林重新铺满大地。板龙等植食亲族正在向更庞大的身躯迈进，而石缝暗影里，那只小小的摩尔根兽也悄悄活到了新的纪元。\n\n下一站，侏罗纪——属于恐龙与飞鸟祖先的传奇时代，正式拉开帷幕。",
      "Frigid volcanic ash slowly settles as Conifer and Cycad forests blanket the land anew. Herbivorous kin like Plateosaurus are already growing toward colossal proportions, while in the shadows of the rocks, tiny Morganucodon slips quietly into the new epoch.\n\nNext stop: the Jurassic—the legendary age of dinosaurs and the ancestors of birds has officially begun."
    ],
    [
      "古生物科普 腔骨龙与恐龙时代揭幕",
      "Paleontology Note · Coelophysis and the Dawn of the Dinosaur Age"
    ],
    [
      "生物力学科普 羽毛先于飞行",
      "Biomechanics Note · Feathers Before Flight"
    ],
    [
      "一步之遥",
      "One Step Short"
    ],
    [
      "骰运欠佳",
      "Cursed Dice"
    ],
    [
      "【倒刺口器】",
      "[Barbed Mouthparts]"
    ],
    [
      "【革质背盾】",
      "[Leathery Dorsal Shield]"
    ],
    [
      "【螯肢刺吸】",
      "[Piercing Chelicerae]"
    ],
    [
      "【耐旱角质膜】",
      "[Drought-Proof Cuticle]"
    ],
    [
      "【宽厚颧弓】",
      "[Broad Zygomatic Arch]"
    ],
    [
      "【高冠裂齿】",
      "[High-Crowned Sectorial Teeth]"
    ],
    [
      "【双排背甲】",
      "[Double-Row Dorsal Armor]"
    ],
    [
      "【柱状直立肢】",
      "[Pillar-Erect Limbs]"
    ],
    [
      "【细长尾平衡】",
      "[Slender Balancing Tail]"
    ],
    [
      "【三指抓握爪】",
      "[Three-Fingered Grasping Claws]"
    ],
    [
      "【腰肋退化】",
      "[Reduced Lumbar Ribs]"
    ],
    [
      "【敏锐鼻甲骨】",
      "[Acute Turbinals]"
    ],
    [
      "【精准臼齿咬合】",
      "[Precise Molar Occlusion]"
    ],
    [
      "【细密绒毛】",
      "[Fine Downy Fur]"
    ],
    [
      "【细长胫骨】",
      "[Slender Tibia]"
    ],
    [
      "【微脊背鳞】",
      "[Micro-Keeled Dorsal Scales]"
    ],
    [
      "【异型双功能齿】",
      "[Heterodont Dual-Purpose Teeth]"
    ],
    [
      "【轻巧五指前肢】",
      "[Light Five-Fingered Forelimbs]"
    ],
    [
      "【双獠牙掘根】",
      "[Twin Root-Digging Tusks]"
    ],
    [
      "【桶状深胸腔】",
      "[Deep Barrel Chest]"
    ],
    [
      "【弯钩角质喙】",
      "[Hooked Keratinous Beak]"
    ],
    [
      "【宽板研磨齿】",
      "[Broad Grinding Tooth Plates]"
    ],
    [
      "【强壮拇指爪】",
      "[Powerful Thumb Claw]"
    ],
    [
      "【高位长颈】",
      "[High-Browsing Long Neck]"
    ],
    [
      "【轻捷奔跑后肢】",
      "[Agile Cursorial Hindlimbs]"
    ],
    [
      "【叶状锯齿颊齿】",
      "[Leaf-Shaped Serrated Cheek Teeth]"
    ],
    [
      "【长丝触角】",
      "[Long Filamentous Antennae]"
    ],
    [
      "【锯齿跳跃后足】",
      "[Serrated Jumping Hindlegs]"
    ],
    [
      "【二叉分枝叶轴】",
      "[Forked Frond Rachis]"
    ],
    [
      "【厚蜡质叶表】",
      "[Thick Waxy Cuticle]"
    ],
    [
      "【螺旋短针叶】",
      "[Spiral Short Needles]"
    ],
    [
      "【木质松果鳞片】",
      "[Woody Cone Scales]"
    ],
    [
      "【鳞铠粗壮树干】",
      "[Scale-Armored Stout Trunk]"
    ],
    [
      "【羽状革质叶冠】",
      "[Pinnate Leathery Crown]"
    ],
    [
      "【簇生羽状硬叶】",
      "[Clustered Stiff Pinnate Fronds]"
    ],
    [
      "【木质球果苞片】",
      "[Woody Cone Bracts]"
    ],
    [
      "【卷曲嫩叶芽】",
      "[Coiled Fiddlehead Shoots]"
    ],
    [
      "【羽裂孢子叶】",
      "[Pinnatifid Sporophylls]"
    ],
    [
      "你（玩家）",
      "You (Player)"
    ],
    [
      "河谷居民",
      "Valley Denizen"
    ],
    [
      "【三叠纪演化构型】",
      "[Triassic Evolutionary Build]"
    ],
    [
      "【河谷生境适应】",
      "[Valley Habitat Adaptation]"
    ],
    [
      "连续 2 回合未成功进食，在回合末因饥饿扣血致死。",
      "Go 2 consecutive turns without eating and die from end-of-turn starvation damage."
    ],
    [
      "场上全部食草动物连续 3 回合归零，触发食物链崩溃淘汰。",
      "Let all herbivores on the board remain at zero for 3 consecutive turns, triggering food-chain collapse."
    ],
    [
      "截至第 6 回合结束，早三叠世累计成功捕食次数不足 3 次。",
      "Finish Turn 6 with fewer than 3 successful Early Triassic hunts."
    ],
    [
      "第 13 回合卡尼期暴雨结束时，自身血量低于 4 点。",
      "Finish Turn 13 with less than 4 HP when the Carnian deluge clears."
    ],
    [
      "🌙 黑夜回合",
      "🌙 Night Turn"
    ],
    [
      "☀️ 白昼回合",
      "☀️ Day Turn"
    ],
    [
      "白昼霸主全盛活跃；保留【触须与穴居】可执行地穴蛰伏避开捕食与竞争",
      "Daytime overlords are at peak activity; keeping [Whiskers & Burrowing] lets you use Burrow Dormancy to evade predation and competition"
    ],
    [
      "古生物科普",
      "Paleontology Note"
    ],
    [
      "演化跃迁",
      "Evolutionary Leap"
    ],
    [
      "你演化为始盗龙",
      "You Evolved into Eoraptor"
    ],
    [
      "最早的杂食恐龙步入雨后林地",
      "The earliest omnivorous dinosaur steps into the rain-washed woods"
    ],
    [
      "终局跃迁",
      "Endgame Transformation"
    ],
    [
      "你演化为腔骨龙",
      "You Evolved into Coelophysis"
    ],
    [
      "身披原始丝状羽，双足迎战寒潮",
      "Clad in Proto-feathers, facing the cold snap on two legs"
    ],
    [
      "特征机制说明",
      "Trait Mechanics"
    ],
    [
      "濒死自救：是否孵化【羊膜卵】？",
      "Last-Ditch Rescue: Hatch [Amniotic Egg]?"
    ],
    [
      "孵化羊膜卵（回复 3 点血量，限一次）",
      "Hatch Amniotic Egg (Restore 3 HP, once per stage)"
    ],
    [
      "立刻回复 3 点血量（不超过上限 6 点），本关仅可发动一次。",
      "Immediately restore 3 HP (up to the 6 HP cap). Can only be used once this stage."
    ],
    [
      "保留羊膜卵留待更危急的时刻。",
      "Save the Amniotic Egg for an even more desperate moment."
    ],
    [
      "三叠纪合弓纲线 演化终结",
      "Triassic Synapsida Line · Evolutionary End"
    ],
    [
      "三叠纪蜥形纲线 演化终结",
      "Triassic Sauropsida Line · Evolutionary End"
    ],
    [
      "两支古老血脉在白昼与黑夜达成错峰共存",
      "Two ancient bloodlines achieve day-night coexistence"
    ],
    [
      "波斯特鳄退守水岸，恐龙正式接管盘古内陆",
      "Postosuchus retreats to the waterside as dinosaurs claim the Pangaean interior"
    ],
    [
      "⚠️ 上个白昼遭遇惊扰，本次夜间育幼未能顺利完成。",
      "⚠️ Disturbed during the previous Day turn, your Nocturnal Rearing failed to complete."
    ],
    [
      "盘古气候节律",
      "Pangaean Climate Rhythm"
    ],
    [
      "昼夜交替即将开启",
      "Day-Night Cycle About to Begin"
    ],
    [
      "白昼酷热主龙活跃，黑夜骤冷万物寂静",
      "Scorching days bring active archosaurs; frigid nights hush the valley"
    ],
    [
      "🐊 犬颌兽退场，伪鳄霸主波斯特鳄接管 1 号位！",
      "🐊 Cynognathus exits—pseudosuchian overlord Postosuchus claims Slot 1!"
    ],
    [
      "新入场霸主",
      "New Overlord Enters"
    ],
    [
      "两亿三千四百万年前",
      "234 Million Years Ago"
    ],
    [
      "持续百万年的全球暴雨席卷盘古大陆",
      "A million-year global deluge sweeps across Pangaea"
    ],
    [
      "🦕 水龙兽难以适应暴雨撤离，新兴植食恐龙早期板龙补位 3 号位。",
      "🦕 Unable to cope with the deluge, Lystrosaurus withdraws; the emerging herbivorous dinosaur early Plateosaurus takes Slot 3."
    ],
    [
      "新入场物种",
      "New Species Enters"
    ],
    [
      "形态定型",
      "Final Form Achieved"
    ],
    [
      "你演化为摩尔根兽",
      "You Evolved into Morganucodon"
    ],
    [
      "暗夜中的早期哺乳形类正式诞生",
      "An early mammaliaform of the night is officially born"
    ],
    [
      "两亿零一百万年前",
      "201 Million Years Ago"
    ],
    [
      "中大西洋岩浆省与晚三叠世寒潮",
      "CAMP & the Late Triassic Cold Snap"
    ],
    [
      "火山气溶胶遮天蔽日，剧烈寒潮席卷盘古大陆",
      "Volcanic aerosols blot out the sun as a severe cold snap grips Pangaea"
    ],
    [
      "🦖 波斯特鳄在寒潮中退场，早期恐龙腔骨龙接管 1 号位白昼王座！",
      "🦖 Postosuchus bows out in the cold snap—early dinosaur Coelophysis claims the Slot 1 daytime throne!"
    ],
    [
      "白昼新王入场",
      "New Daytime King Enters"
    ],
    [
      "🐊 犬颌兽退场，伪鳄霸主波斯特鳄强势登场 1 号位！",
      "🐊 Cynognathus exits—pseudosuchian overlord Postosuchus storms into Slot 1!"
    ],
    [
      "特大暴雨席卷河谷，旧食草动物迅速衰退，松柏苏铁繁盛",
      "Torrential rains sweep the valley; old herbivores fade rapidly while Conifers and Cycads flourish"
    ],
    [
      "持续百万年的暴雨重塑盘古生态",
      "A million-year deluge reshapes Pangaean ecosystems"
    ],
    [
      "🍂 晚三叠世干凉季风",
      "🍂 Late Triassic Cool Dry Monsoon"
    ],
    [
      "目标：第 21 回合前达成连续 3 回合血量严格高于波斯特鳄",
      "Objective: Hold strictly higher HP than Postosuchus for 3 consecutive turns before Turn 21"
    ],
    [
      "🦕 雨季退去，植食恐龙亲族板龙登场 3 号位！",
      "🦕 As the rains recede, your herbivorous dinosaur kin Plateosaurus enters Slot 3!"
    ],
    [
      "🐭 石缝间的三尖叉齿兽悄然演化为警觉的摩尔根兽。",
      "🐭 In the rocky crevices, Thrinaxodon quietly evolves into the alert Morganucodon."
    ],
    [
      "演化更替",
      "Evolutionary Turnover"
    ],
    [
      "防御失败受到重创",
      "Defense failed—heavy hit taken"
    ],
    [
      "防御未能完全挡住",
      "Defense could not fully block the strike"
    ],
    [
      "在黑夜洞穴中哺育幼体；若紧接着的白昼未受其他动物伤害，则育成一代幼体并自身回复 1 点血量。",
      "Nurse your young inside a nocturnal burrow; if you take no damage from other animals on the immediately following Day turn, you raise one generation of young and restore 1 HP."
    ],
    [
      "冷却1回合",
      "1-Turn Cooldown"
    ],
    [
      "冷却2回合",
      "2-Turn Cooldown"
    ],
    [
      "放弃本回合其他主动操作，下回合开始时血量回复 2 点。",
      "Forgo other active actions this turn to restore 2 HP at the start of the next turn."
    ],
    [
      "跳过开局特殊动作，进入本回合主动操作。",
      "Skip special opening actions and proceed to your active turn."
    ],
    [
      "黑夜",
      "Night"
    ],
    [
      "白昼",
      "Day"
    ],
    [
      "开局抉择",
      "Opening Choice"
    ],
    [
      "夜间育幼",
      "Nocturnal Rearing"
    ],
    [
      "🍼 你在温暖的地穴中发动了夜间育幼！请在紧接着的白昼保持安稳护住幼体。",
      "🍼 You started Nocturnal Rearing inside your warm burrow! Stay safe through the following Day turn to protect your young."
    ],
    [
      "地穴蛰伏",
      "Burrow Dormancy"
    ],
    [
      "🐣 你选择了繁殖，下回合开始时将回复血量。",
      "🐣 You chose to Reproduce; your HP will be restored at the start of next turn."
    ],
    [
      "指定一名食草动物进行标准捕食结算（成功回血 +1）。",
      "Target a herbivore for a standard predation roll (heals +1 HP on success)."
    ],
    [
      "啃食植物",
      "Browse Plants"
    ],
    [
      "浅水觅食",
      "Shallow-Water Foraging"
    ],
    [
      "凭借【扁尾蹼足与水陆两栖】在溪流觅食，回复 0.5 点血量并重置饥饿。",
      "Use [Flattened Tail & Webbed Amphibious Limbs] to forage in streams, restoring 0.5 HP and resetting hunger."
    ],
    [
      "种间竞争（逼退波斯特鳄）",
      "Interspecific Competition (Drive Back Postosuchus)"
    ],
    [
      "🧼 你执行了自我清洁，下回合免疫寄生虫吸取。",
      "🧼 You performed Self-Grooming and are immune to parasite siphoning next turn."
    ],
    [
      "猎物",
      "Prey"
    ],
    [
      "浅水觅食 +0.5",
      "Shallow Foraging +0.5"
    ],
    [
      "💨 【中空含气骨骼】助力高效代谢，额外回复 0.5 点血量。",
      "💨 [Pneumatic Hollow Bones] boosts metabolic efficiency, restoring an extra 0.5 HP."
    ],
    [
      "擦伤 -0.5",
      "Graze -0.5"
    ],
    [
      "钻穴避伤",
      "Burrow Dodge"
    ],
    [
      "生态观察 昼夜体能差异",
      "Ecology Note · Day-Night Stamina Gap"
    ],
    [
      "🦖 波斯特鳄负伤无力再战，缓缓退守远方河岸湿地！",
      "🦖 Wounded and spent, Postosuchus retreats slowly toward the distant river wetlands!"
    ],
    [
      "🍼 夜间育幼期间进入低耗护巢状态，本回合不计入连续饥饿。",
      "🍼 Entering low-energy nest-guarding mode during Nocturnal Rearing—this turn does not count toward consecutive hunger."
    ],
    [
      "生理观察 亲代守巢节能",
      "Physiology Note · Energy-Saving Parental Nest Guarding"
    ],
    [
      "守巢育幼时的代谢节律切换",
      "Metabolic Rhythm Shift While Guarding the Nest"
    ],
    [
      "火山寒潮席卷内陆，王座决战正式打响",
      "Volcanic cold sweeps the interior—the final battle for the throne begins"
    ],
    [
      "三叠纪河谷",
      "Triassic Valley"
    ],
    [
      "早三叠世河谷",
      "Early Triassic Valley"
    ],
    [
      "（羊膜卵已耗尽）",
      "(Amniotic Egg Depleted)"
    ],
    [
      "三叠纪合弓纲演化观察笔记",
      "Triassic Synapsida Evolutionary Field Notes"
    ],
    [
      "三叠纪蜥形纲演化观察笔记",
      "Triassic Sauropsida Evolutionary Field Notes"
    ],
    [
      "三叠纪分支尚未解锁",
      "Triassic Branch Not Yet Unlocked"
    ],
    [
      "侏罗纪吸虫",
      "Jurassic Fluke"
    ],
    [
      "永川龙",
      "Yangchuanosaurus"
    ],
    [
      "中华侏罗兽",
      "Juramaia"
    ],
    [
      "蜀龙",
      "Shunosaurus"
    ],
    [
      "狸尾兽",
      "Castorocauda"
    ],
    [
      "侏罗纪古蝉",
      "Jurassic Cicada"
    ],
    [
      "银杏",
      "Ginkgo"
    ],
    [
      "苏铁",
      "Cycad"
    ],
    [
      "松柏",
      "Conifer"
    ],
    [
      "树冠真兽",
      "Canopy Eutherian"
    ],
    [
      "侏罗纪（约 201–145 Ma）",
      "Jurassic (c. 201–145 Ma)"
    ],
    [
      "两亿零一百万年前 至 一亿六千万年前",
      "201 Million to 160 Million Years Ago"
    ],
    [
      "林下革质羽叶灌木，支撑着地面植食动物的基础口粮。",
      "A leathery, feather-leafed understory shrub that forms the staple forage for ground-dwelling herbivores."
    ],
    [
      "返回第 1 次抉择（第 4 回合）",
      "Return to Choice 1 (Turn 4)"
    ],
    [
      "潮湿林下的空间突围",
      "Breaking Out of the Damp Understory"
    ],
    [
      "半水生蹼爪泳尾",
      "Semi-Aquatic Webbed Feet & Paddle Tail"
    ],
    [
      "溪涧潜影",
      "Stream Shadow"
    ],
    [
      "树栖抓握与平衡尾",
      "Arboreal Grasping Hands & Balancing Tail"
    ],
    [
      "枝头新路",
      "New Path in the Branches"
    ],
    [
      "返回第 2 次抉择（第 9 回合）",
      "Return to Choice 2 (Turn 9)"
    ],
    [
      "低温低耗休眠",
      "Low-Temperature Torpor"
    ],
    [
      "节能休眠",
      "Energy-Saving Torpor"
    ],
    [
      "高效适应性免疫",
      "High-Efficiency Adaptive Immunity"
    ],
    [
      "返回第 3 次抉择（第 12 回合）",
      "Return to Choice 3 (Turn 12)"
    ],
    [
      "颊齿与食谱的跨越",
      "A Leap in Cheek Teeth & Diet"
    ],
    [
      "单一尖锐食虫齿",
      "Single-Purpose Piercing Insectivore Teeth"
    ],
    [
      "破甲尖齿",
      "Armor-Piercing Fangs"
    ],
    [
      "磨楔齿",
      "Tribosphenic Molars"
    ],
    [
      "荤素双刃",
      "Dual-Purpose Dentition"
    ],
    [
      "早期胎盘与体内孕育",
      "Early Placenta & Viviparity"
    ],
    [
      "随行摇篮",
      "Mobile Cradle"
    ],
    [
      "厚草树洞守巢",
      "Thick-Grass Tree-Hollow Nesting"
    ],
    [
      "厚草暖窝",
      "Warm Grass Hollow"
    ],
    [
      "吸虫切换终宿主，你沦为中间宿主",
      "The Fluke Shifts Definitive Hosts—Leaving You as Intermediate Host"
    ],
    [
      "生态观察 微生境喘息",
      "Ecological Observation · Microhabitat Respite"
    ],
    [
      "换境避虫的有限喘息",
      "Limited Breathing Room from Switching Habitats"
    ],
    [
      "寄生生物学科普 体内寄生与微生境转移",
      "Parasitology Note: Endoparasitism & Microhabitat Shifts"
    ],
    [
      "霸主凝视 第一人称警告",
      "Apex Gaze · First-Person Warning"
    ],
    [
      "「脚边的小毛球，你是认真的吗？」",
      "\"Little furball at my feet—are you serious?\""
    ],
    [
      "生态学科普 集团内捕食与体型悬殊",
      "Ecology Note: Intraguild Predation & Extreme Size Disparity"
    ],
    [
      "当体型相差悬殊的肉食动物在同一生境中发生正面冲突时，弱势一方的所谓“竞争”在顶级掠食者眼中往往直接等同于送上门的猎物（集团内捕食，Intraguild Predation）。",
      "When carnivores of vastly different sizes clash in the same habitat, what the smaller party treats as \"competition\" is often treated by the apex predator as an easy snack (Intraguild Predation)."
    ],
    [
      "霸主震怒 死斗锁定",
      "Apex Fury · Fight to the Death"
    ],
    [
      "「行，你成功把我看烦了。」",
      "\"Fine. You've officially annoyed me.\""
    ],
    [
      "一次不够，还敢再来第二次？我本来懒得为了几口塞牙缝的小肉浪费力气，偏偏你要一而再、再而三地往我嘴边撞。\n\n从现在起，这林子里的蜀龙先放一边——不管你躲去哪儿，往后每回合我都会亲自把你翻出来咬碎，直到你彻底化进这片岩层里为止。",
      "Once wasn't enough—you actually came back for seconds? I had no interest in wasting energy on a morsel barely big enough to stick between my teeth, yet you keep throwing yourself straight into my jaws.\n\nForget the Shunosaurus for now—no matter where you hide, I'm hunting you down and crunching you every single turn until you're pressed flat into the bedrock."
    ],
    [
      "生态学科普 顶级掠食者的领地清场",
      "Ecology Note: Territorial Clearing by Apex Predators"
    ],
    [
      "大型兽脚类恐龙虽然常规猎物是大中型植食恐龙，但面对持续骚扰领地的竞争者时，会不惜耗费额外能量将其彻底清除，以维护核心领地秩序。",
      "Although large theropods normally hunt medium-to-large herbivores, they will spend extra energy to eradicate persistent territorial nuisances and maintain control of their core range."
    ],
    [
      "地面穿行的隐形震荡",
      "Unseen Shockwaves Along the Forest Floor"
    ],
    [
      "季节更替 湿热雨季",
      "Seasonal Shift · Warm Monsoon Rains"
    ],
    [
      "连绵季风雨笼罩燕辽森林",
      "Relentless Monsoon Rains Blanket the Yanliao Forest"
    ],
    [
      "生态异变 经口感染",
      "Ecological Anomaly · Oral Infection"
    ],
    [
      "古生物科普 燕辽生物群的哺乳类分化",
      "Paleontology Note: Mammalian Diversification in the Yanliao Biota"
    ],
    [
      "终局阶段",
      "Final Phase"
    ],
    [
      "一亿六千万年前 燕辽晨光",
      "160 Million Years Ago · Dawn Over Yanliao"
    ],
    [
      "古生物科普 中华侏罗兽与真兽类黎明",
      "Paleontology Note: Juramaia & the Dawn of Eutherians"
    ],
    [
      "双脊龙",
      "Dilophosaurus"
    ],
    [
      "异特龙",
      "Allosaurus"
    ],
    [
      "赫氏近鸟龙",
      "Anchiornis"
    ],
    [
      "始祖鸟",
      "Archaeopteryx"
    ],
    [
      "角鼻龙",
      "Ceratosaurus"
    ],
    [
      "弯龙",
      "Camptosaurus"
    ],
    [
      "早期剑龙",
      "Early Stegosaurus"
    ],
    [
      "喙嘴龙",
      "Rhamphorhynchus"
    ],
    [
      "真蕨",
      "True Fern"
    ],
    [
      "双轨天际",
      "Twin Horizons"
    ],
    [
      "两亿零一百万年前 至 一亿五千万年前",
      "201 to 150 Million Years Ago"
    ],
    [
      "莫里森河谷的序幕",
      "Prelude to the Morrison Valley"
    ],
    [
      "早中侏罗世敏捷中型兽脚类：头顶双冠嵴，擅长河谷巡猎与同生态位竞争。",
      "An agile Early-to-Middle Jurassic medium theropod with twin head crests, adept at valley patrols and same-niche competition."
    ],
    [
      "双足垂直支撑躯干，释放前肢抓握潜能。",
      "Upright bipedal stance supports the torso and frees the forelimbs for grasping."
    ],
    [
      "兼顾肉食与耐饥弹性，平稳度过河谷动荡。",
      "Balances carnivory with fasting resilience to weather valley upheavals."
    ],
    [
      "高耸常绿针叶乔木，勾勒出侏罗纪河谷与海岸林缘的天际线。",
      "Towering evergreen conifers that trace the skyline of Jurassic river valleys and coastal forests."
    ],
    [
      "遍布湿润河岸的蕨类草原，支撑着整个侏罗纪河谷的底层生态。",
      "Lush fern prairies carpeting damp riverbanks, sustaining the foundational tier of the Jurassic valley ecosystem."
    ],
    [
      "早中侏罗世 河谷分叉",
      "Early–Middle Jurassic · Valley Fork"
    ],
    [
      "体型的十字路口",
      "Crossroads of Body Size"
    ],
    [
      "背侧密集骨板",
      "Dense Dorsal Osteoderms"
    ],
    [
      "骨甲加身",
      "Clad in Bone Armor"
    ],
    [
      "坚硬的皮下骨板沿背脊与侧腹排布开来，为你筑起了一层厚实的物理护盾。面对河谷中大型掠食者的扑咬与碰撞时，你的躯干抗击打能力明显增强。",
      "Hard dermal bone plates line up along your spine and flanks, forging a thick physical shield. Your torso now absorbs bites and impacts from large valley predators far better."
    ],
    [
      "解剖学科普 主龙类的真皮骨板权衡",
      "Anatomy Note · Archosaur Dermal Armor Trade-Offs"
    ],
    [
      "强壮颌骨与体型增重",
      "Powerful Jaws & Increased Body Mass"
    ],
    [
      "重颌崛起",
      "Rise of the Heavy Jaws"
    ],
    [
      "轻量化长前肢",
      "Lightweight Long Forelimbs"
    ],
    [
      "轻骨长臂",
      "Light Bones, Long Arms"
    ],
    [
      "古生物科普 兽脚类的持续小型化",
      "Paleontology Note · Sustained Miniaturization in Theropods"
    ],
    [
      "古生态科普 莫里森河谷的季节性水系",
      "Paleoecology Note · Seasonal Waterways of the Morrison Valley"
    ],
    [
      "中侏罗世 林冠初探",
      "Middle Jurassic · First Venture into the Canopy"
    ],
    [
      "羽片结构的革新",
      "Revolution in Feather Structure"
    ],
    [
      "轻捷裸肢攀援",
      "Agile Bare-Limb Climbing"
    ],
    [
      "轻爪攀援",
      "Bare-Claw Climber"
    ],
    [
      "生物力学科普 树栖攀援与四翼气动面",
      "Biomechanics Note · Arboreal Climbing vs. Four-Wing Aerodynamics"
    ],
    [
      "背尾硬化羽棘",
      "Hardened Back-and-Tail Quill Spines"
    ],
    [
      "片状正羽滑翔",
      "Pennaceous Feather Gliding"
    ],
    [
      "四翼初张",
      "Four Wings Unfurled"
    ],
    [
      "古生物科普 赫氏近鸟龙的四翼构型",
      "Paleontology Note · The Four-Winged Architecture of Anchiornis"
    ],
    [
      "宽幅对称羽衣",
      "Broad Symmetric Plumage"
    ],
    [
      "宽翼滑降",
      "Broad-Winged Glide"
    ],
    [
      "不对称飞羽与弹性叉骨",
      "Asymmetric Flight Feathers & Elastic Furcula"
    ],
    [
      "不对称之翼",
      "Wings of Asymmetry"
    ],
    [
      "极简短尾减重",
      "Minimalist Short-Tail Weight Reduction"
    ],
    [
      "返回第 4 次抉择（第 19 回合）",
      "Return to Choice 4 (Turn 19)"
    ],
    [
      "晚侏罗世 空域争霸",
      "Late Jurassic · Mastery of the Skies"
    ],
    [
      "林冠扑翼的终局跃迁",
      "Endgame Leap to Canopy Flapping"
    ],
    [
      "单指宽幅皮膜翼",
      "Single-Finger Broad Membrane Wing"
    ],
    [
      "长指皮翼",
      "Long-Fingered Membrane Wing"
    ],
    [
      "林冠扑翼机动",
      "Canopy Flapping Maneuverability"
    ],
    [
      "振翅破云",
      "Wings Piercing the Clouds"
    ],
    [
      "生态学科普 早期鸟类的林冠机动优势",
      "Ecology Note · Early Birds' Canopy Agility Advantage"
    ],
    [
      "中侏罗世 河谷称雄",
      "Middle Jurassic · Reign Over the Valley"
    ],
    [
      "锯齿放血长刃齿",
      "Serrated Slashing Blade Teeth"
    ],
    [
      "极简双指前肢",
      "Minimalist Two-Fingered Forelimbs"
    ],
    [
      "陆地威慑与冲刺",
      "Terrestrial Intimidation & Sprint"
    ],
    [
      "重装背甲护躯",
      "Heavy Dorsal Armor Plating"
    ],
    [
      "鳞甲披挂",
      "Armored in Scales"
    ],
    [
      "鼻角威慑与爆发追击",
      "Nasal Horn Display & Burst Pursuit"
    ],
    [
      "独角争锋",
      "Horned Contender"
    ],
    [
      "解剖与演化科普 角鼻龙的标志性鼻角",
      "Anatomy & Evolution Note · Ceratosaurus's Signature Nasal Horn"
    ],
    [
      "晚侏罗世 陆地血战",
      "Late Jurassic · Bloodbath on Land"
    ],
    [
      "河滩迂回游走",
      "Riverbank Flanking Skirmish"
    ],
    [
      "边缘游走",
      "Skirting the Margins"
    ],
    [
      "古病理学 莫里森组的剑龙尾刺伤痕",
      "Paleopathology · Stegosaurus Thagomizer Wounds in the Morrison Formation"
    ],
    [
      "深裂颌肌与耐力冲撞",
      "Deep Jaw Muscles & Endurance Charge"
    ],
    [
      "孤勇血战",
      "Lone Last Stand"
    ],
    [
      "生态学科普 莫里森组的掠食者梯度",
      "Ecology Note · Predator Hierarchy of the Morrison Formation"
    ],
    [
      "晚侏罗世巨变",
      "Late Jurassic Upheaval"
    ],
    [
      "古生物科普 异特龙与索伦霍芬空域",
      "Paleontology Note · Allosaurus & the Solnhofen Skies"
    ],
    [
      "晚侏罗世陆地由异特龙等大型肉食恐龙主宰，而低空与滨海空域则由喙嘴龙等长尾翼龙统治。早期鸟类始祖鸟正是在这两大强者的夹缝间开辟出了全新的林冠飞行生态位。",
      "In the Late Jurassic, large carnivorous dinosaurs like Allosaurus ruled the land while long-tailed pterosaurs like Rhamphorhynchus commanded the coastal and low-altitude skies. Between these two titans, the early bird Archaeopteryx carved out a brand-new canopy flight niche."
    ],
    [
      "晚侏罗世霸主入场",
      "Arrival of the Late Jurassic Apex"
    ],
    [
      "生态观察 尾刺反击",
      "Field Note · Tail Spikes (Thagomizer) Counterstrike"
    ],
    [
      "解剖与演化科普 剑龙类的尾刺防御",
      "Anatomy & Evolution Note · Stegosaurid Tail Spikes (Thagomizer) Defense"
    ],
    [
      "生态观察 量级悬殊",
      "Field Note · Weight-Class Mismatch"
    ],
    [
      "轻骨羽翼难撼陆地巨兽",
      "Light Bones & Feathers Cannot Shake a Ground Titan"
    ],
    [
      "一亿五千万年前 蓝天首航",
      "150 Million Years Ago · Maiden Flight into Blue Skies"
    ],
    [
      "换道称王，羽翼破云",
      "Switch Lanes to Rule—Wings Break the Clouds"
    ],
    [
      "生态学科普 始祖鸟与天空生态位开拓",
      "Ecology Note · Archaeopteryx & the Dawn of the Aerial Niche"
    ],
    [
      "在陆地大型肉食恐龙竞争趋于饱和的晚侏罗世，小型手盗龙类反其道而行之，通过轻量化骨骼、不对称飞羽与扑翼机动成功跃升至空中生态位，最终演化为繁盛至今的鸟类。",
      "As competition among large terrestrial carnivores reached saturation in the Late Jurassic, small Maniraptora went the opposite way—combining lightweight bones, Asymmetric Flight Feathers, and flapping agility to ascend into the skies and give rise to today's thriving birds."
    ],
    [
      "古生物科普 莫里森组的巨头阴影",
      "Paleontology Note · Living in the Shadow of Morrison Giants"
    ],
    [
      "生态学科普 竞争排斥与次强者的边缘宿命",
      "Ecology Note · Competitive Exclusion & the Runner-Up's Fate"
    ],
    [
      "生物力学科普 早期鸟类的长羽尾配平",
      "Biomechanics Note · Long Feathered Tail Trim in Early Birds"
    ],
    [
      "【口腹双吸盘】",
      "[Oral & Ventral Suckers]"
    ],
    [
      "【多宿主复杂生活史】",
      "[Complex Multi-Host Life Cycle]"
    ],
    [
      "【颌部锯齿刀刃】",
      "[Serrated Jaw Blades]"
    ],
    [
      "【领地巡游步态】",
      "[Territorial Patrol Gait]"
    ],
    [
      "【三听小骨中耳】",
      "[Three-Ossicle Middle Ear]"
    ],
    [
      "【夜间恒温代谢】",
      "[Nocturnal Endothermic Metabolism]"
    ],
    [
      "【树栖对握前肢】",
      "[Arboreal Grasping Forelimbs]"
    ],
    [
      "【灵巧夜视感官】",
      "[Acute Night-Vision Senses]"
    ],
    [
      "【尾锤防御骨结】",
      "[Defensive Tail Club]"
    ],
    [
      "【高冠匙形食叶齿】",
      "[High-Crowned Spoon-Shaped Browsing Teeth]"
    ],
    [
      "【扁平鳞状泳尾】",
      "[Flattened Scaly Swimming Tail]"
    ],
    [
      "【防水针毛护层】",
      "[Waterproof Guard-Hair Coat]"
    ],
    [
      "【刺吸式韧性口器】",
      "[Tough Piercing-Sucking Mouthparts]"
    ],
    [
      "【季节性若虫蛰伏】",
      "[Seasonal Nymph Dormancy]"
    ],
    [
      "【扇形二裂叶脉】",
      "[Fan-Shaped Bilobed Venation]"
    ],
    [
      "【厚肉质种皮球果】",
      "[Fleshy-Coated Seed Cones]"
    ],
    [
      "【羽状革质硬叶】",
      "[Leathery Pinnate Fronds]"
    ],
    [
      "【顶生大孢子叶球】",
      "[Terminal Megasporophyll Cones]"
    ],
    [
      "【针状抗蒸腾叶】",
      "[Transpiration-Resistant Needle Leaves]"
    ],
    [
      "【木质鳞片球果】",
      "[Woody Scaled Cones]"
    ],
    [
      "【双冠头嵴】",
      "[Twin Head Crests]"
    ],
    [
      "【窄长抓握吻部】",
      "[Slender Grasping Snout]"
    ],
    [
      "【强壮三指猎爪】",
      "[Powerful Three-Clawed Forelimbs]"
    ],
    [
      "【中空含气骨骼】",
      "[Hollow Pneumatic Bones]"
    ],
    [
      "【原始丝状体羽】",
      "[Primitive Filamentous Plumage]"
    ],
    [
      "【黑白带状正羽】",
      "[Banded Black-and-White Pennaceous Feathers]"
    ],
    [
      "【轻巧四翼滑翔】",
      "[Light Four-Wing Gliding]"
    ],
    [
      "【不对称飞羽】",
      "[Asymmetric Flight Feathers]"
    ],
    [
      "【弹性愈合叉骨】",
      "[Elastic Fused Furcula]"
    ],
    [
      "【骨质刃状鼻角】",
      "[Bony Blade-Like Nasal Horn]"
    ],
    [
      "【弹性肌腱后肢】",
      "[Elastic-Tendon Hindlimbs]"
    ],
    [
      "【集群警觉奔跑】",
      "[Alert Herd Running]"
    ],
    [
      "【背部骨质剑板】",
      "[Dorsal Bony Plates]"
    ],
    [
      "【四枚尾部骨刺】",
      "[Four Tail Spikes (Thagomizer)]"
    ],
    [
      "【加长第四指翼膜】",
      "[Elongated Fourth-Finger Wing Membrane]"
    ],
    [
      "【长尾菱形舵叶】",
      "[Long-Tail Diamond Vane]"
    ],
    [
      "林间居民",
      "Forest Dweller"
    ],
    [
      "【侏罗纪演化构型】",
      "[Jurassic Evolutionary Build]"
    ],
    [
      "【林间生境适应】",
      "[Forest Habitat Adaptation]"
    ],
    [
      "病从口入",
      "Infection by Mouth"
    ],
    [
      "第 1 次抉择（第 5 回合）",
      "Choice 1 (Turn 5)"
    ],
    [
      "第 2 次抉择（第 11 回合）",
      "Choice 2 (Turn 11)"
    ],
    [
      "第 3 次抉择（第 15 回合）",
      "Choice 3 (Turn 15)"
    ],
    [
      "第 4 次抉择（第 19 回合）",
      "Choice 4 (Turn 19)"
    ],
    [
      "第 2 次抉择（第 10 回合）",
      "Choice 2 (Turn 10)"
    ],
    [
      "已退场",
      "Exited"
    ],
    [
      "中侏罗世四翼带羽小兽脚类：身轻臂长，退出河谷重装内卷，转向林缘与枝头敏捷捕食。",
      "Middle Jurassic four-winged feathered small theropod: light-bodied and long-armed, stepping out of the valley's heavy-armor rat race to hunt nimbly along forest edges and branches."
    ],
    [
      "晚侏罗世早期鸟类：身披不对称飞羽与弹性叉骨，已叩开天空生态位的大门。",
      "Late Jurassic early bird: clad in Asymmetric Flight Feathers and an elastic Furcula, knocking on the gateway to the aerial niche."
    ],
    [
      "湿热雨季",
      "Hot Rainy Season"
    ],
    [
      "双霸主时代",
      "Age of Twin Apex Rulers"
    ],
    [
      "侏罗纪河谷与林缘",
      "Jurassic River Valley & Forest Edge"
    ],
    [
      "演化中断",
      "Evolution Halted"
    ],
    [
      "你在侏罗纪的演化之路戛然而止。",
      "Your evolutionary journey in the Jurassic came to an abrupt end."
    ],
    [
      "演化中断 · 侏罗纪",
      "Evolution Halted · Jurassic"
    ],
    [
      "终宿主转换",
      "Definitive Host Switched"
    ],
    [
      "大型掠食者",
      "Large Predator"
    ],
    [
      "免疫清除",
      "Immune Purge"
    ],
    [
      "吸虫轻咬-0.5",
      "Fluke Nibble -0.5"
    ],
    [
      "震怒追咬-2",
      "Furious Pursuit Bite -2"
    ],
    [
      "林下震荡-0.5",
      "Understory Tremor -0.5"
    ],
    [
      "繁殖（下回合 +2 血）",
      "Reproduce (+2 HP next turn)"
    ],
    [
      "进入本回合行动",
      "Proceed to Turn Actions"
    ],
    [
      "迁徙避虫",
      "Migrated to Evade Fluke"
    ],
    [
      "当前为干季，古蝉潜藏地下无法捕食。",
      "It is currently the dry season—Jurassic Cicadas have burrowed underground and cannot be hunted."
    ],
    [
      "啃食洁净球果（磨楔齿）",
      "Eat Clean Cones (Tribosphenic Molars)"
    ],
    [
      "松柏树冠捕虫",
      "Canopy Insect-Hunting"
    ],
    [
      "种间竞争 / 空域驱逐",
      "Interspecific Competition / Airspace Expulsion"
    ],
    [
      "尾刺反击-1.5",
      "Thagomizer Counterstrike -1.5"
    ],
    [
      "🦕 早期剑龙猛甩尾端四枚尖刺，不仅化解捕食还反伤你 -1.5 血！",
      "🦕 Early Stegosaurus whips its four Tail Spikes (Thagomizer) around, deflecting your attack and dealing -1.5 HP counter-damage!"
    ],
    [
      "不可防御捕食-2",
      "Unblockable Predation -2"
    ],
    [
      "已驱逐",
      "Expelled"
    ],
    [
      "一亿五千万年前 晚侏罗世",
      "150 Million Years Ago · Late Jurassic"
    ],
    [
      "异特龙降临河谷",
      "Allosaurus Enters the Valley"
    ],
    [
      "新霸主入场",
      "New Apex Arrives"
    ],
    [
      "空域对手入场",
      "Aerial Rival Arrives"
    ],
    [
      "一亿五千万年前 晚侏罗世 · 新物种定型",
      "150 Million Years Ago · Late Jurassic · New Species Established"
    ],
    [
      "演进为：始祖鸟",
      "Evolved into: Archaeopteryx"
    ],
    [
      "不对称飞羽与弹性叉骨已成，动力飞行新形态正式定型",
      "Asymmetric Flight Feathers and elastic Furcula complete—a new powered-flight form is formally established"
    ],
    [
      "迁徙状态 生态层转移",
      "Migrating · Ecological Layer Shift"
    ],
    [
      "迁徙状态 栖息地转移",
      "Migrating · Habitat Shift"
    ],
    [
      "侏罗纪哺乳线演化观察笔记",
      "Jurassic Mammal Line · Evolutionary Field Notes"
    ],
    [
      "侏罗纪恐龙线演化观察笔记",
      "Jurassic Dinosaur Line · Evolutionary Field Notes"
    ],
    [
      "侏罗纪分支尚未解锁",
      "Jurassic Branch Not Yet Unlocked"
    ],
    [
      "这里收录了本关全部观察笔记与隐藏彩蛋的触发条件。亲自试错、探索不同演化分支也是乐趣之一，请确认是否继续查看。",
      "This archive lists the trigger conditions for every field note and hidden Easter egg in this stage. Discovering branches through trial and error is part of the fun—confirm if you wish to view spoilers."
    ],
    [
      "返回对局",
      "Return to Match"
    ],
    [
      "返回战役大厅",
      "Return to Campaign Lobby"
    ],
    [
      "异特龙发动【羊膜卵】休整回血",
      "Allosaurus Hatches Its Amniotic Egg"
    ],
    [
      "古生物科普 异特龙的族群补充优势",
      "Paleontology: Allosaurus Population Dominance"
    ],
    [
      "第 1 次抉择（第 4 回合末）",
      "Choice 1 (End of Round 4)"
    ],
    [
      "第 2 次抉择（第 8 回合末）",
      "Choice 2 (End of Round 8)"
    ],
    [
      "第 4 次抉择（第 15 回合末）",
      "Choice 4 (End of Round 15)"
    ],
    [
      "差一点就能喊老板让座",
      "One Inch Short of the Throne"
    ],
    [
      "客气到把王座让给前辈",
      "Too Polite to Evict the Landlord"
    ],
    [
      "非酋的尊严之战",
      "Defeated by the Dice Gods"
    ],
    [
      "辟谷练到走火入魔",
      "Fasting Taken Way Too Seriously"
    ],
    [
      "把自助餐厅吃倒闭了",
      "Ate the Buffet Out of Business"
    ],
    [
      "发令枪响了还在系鞋带",
      "Still Tying Shoelaces After the Gun"
    ],
    [
      "别人洗桑拿，我差点泡发",
      "Waterlogged in the Monsoon"
    ],
    [
      "主动下锅给房客加餐",
      "Walked Straight Into the Parasite Soup"
    ],
    [
      "保安集体请了年假",
      "All Security Guards Took PTO"
    ],
    [
      "对着满桌硬菜下不去嘴",
      "Staring at a Feast With No Opener"
    ],
    [
      "走着走着天黑了",
      "Why Did the Sky Just Turn Into a Foot?"
    ],
    [
      "移动无偿献血车",
      "Walking Blood Bank"
    ],
    [
      "路边摊吃出了永久房客",
      "Street Food With a Permanent Roommate"
    ],
    [
      "光顾着躲猫猫，忘了干饭",
      "Too Busy Hiding to Remember Lunch"
    ],
    [
      "明明考了98分，同桌考了100",
      "Scored 98, Desk Mate Scored 100"
    ],
    [
      "熬成了河谷钉子户，但地契归别人",
      "Survived the Lease, Lost the Deed"
    ],
    [
      "退潮了才发现没穿泳裤",
      "The Tide Went Out Way Too Early"
    ],
    [
      "cosplay 豪猪失败",
      "Failed Porcupine Cosplay"
    ],
    [
      "起飞挺帅，就是忘了装方向盘",
      "Great Takeoff, Forgot the Steering Wheel"
    ],
    [
      "铅球试图参加跳高比赛",
      "A Bowling Ball Entering the High Jump"
    ],
    [
      "抄暴龙作业抄早了八千万年",
      "Copied T. rex's Homework 80 Million Years Early"
    ],
    [
      "自带移动桑拿房",
      "Brought a Portable Sauna to a Sprint"
    ],
    [
      "主动搬去郊区喝西北风",
      "Self-Exiled to the Empty Suburbs"
    ],
    [
      "非要和带刺仙人掌碰一碰",
      "Insisted on Headbutting a Giant Cactus"
    ],
    [
      "羽量级选手硬闯重量级擂台",
      "Featherweight Crashed the Heavyweight Ring"
    ],
    [
      "拿了飞行驾照，全程没敢上高速",
      "Got a Pilot's License, Never Left the Driveway"
    ],
    [
      "摸了一下不该摸的尾巴",
      "Touched the One Tail You Shouldn't Touch"
    ],
    [
      "还没进正片就领了盒饭",
      "Eliminated During the Opening Credits"
    ],
    [
      "忙着仰望星空，忘了低头找饭",
      "Too Busy Stargazing to Eat Dinner"
    ],
    [
      "在早三叠世河谷累计捕食 3 次，站稳脚跟",
      "Hunt successfully 3 times in the Early Triassic valley to establish a foothold"
    ],
    [
      "早中三叠世体格强健的肉食犬齿兽，领地意识鲜明，血量充裕时会主动发起种间竞争",
      "A robustly built carnivorous cynodont of the Early to Middle Triassic, fiercely territorial and quick to initiate Interspecific Competition when healthy"
    ],
    [
      "中晚三叠世陆地大型伪鳄类掠食者，白昼会发起种间竞争或捕食，入夜后则陷入低温迟滞",
      "A large terrestrial pseudosuchian apex predator of the Middle to Late Triassic that initiates Interspecific Competition or predation by day, then turns sluggish in the nighttime chill"
    ],
    [
      "晚三叠世轻盈矫健的双足恐龙，白昼可能发起捕食或种间竞争，黑夜则保持静息",
      "A lithe, fleet-footed bipedal dinosaur of the Late Triassic that may hunt or initiate Interspecific Competition by day while resting through the night"
    ],
    [
      "你亲手褪去了昔日称霸二叠纪的背帆、长犬齿与厚重骨盾，以不起眼的原犬鳄龙之躯熬过了西伯利亚火山与全球低氧的漫长黑夜，在焦土上为合弓纲留住了火种。\n\n数百万年光阴流转，蔽日烟尘终于散开。你的后代沿着干涸复涌的河道走出地下深穴，以三尖叉齿兽之姿踏入了苏醒中的早三叠世河谷。",
      "You shed the dorsal sails, saber-like canines, and heavy cranial shields that once ruled the Permian, enduring the Siberian Traps eruptions and the long, oxygen-starved night in the unassuming body of Procynosuchus—keeping the synapsid spark alive across the scorched earth.\n\nMillions of years pass, and the sun-blotting ash finally clears. Following reviving riverbeds out of deep underground burrows, your descendants step into an awakening Early Triassic valley in the form of Thrinaxodon."
    ],
    [
      "劫后余生的河谷寂静而空旷，水龙兽成群沿着泥滩繁衍生息，体格强健的犬颌兽正试图为合弓纲重夺陆地权柄；而在红岩河岸的另一侧，来自蜥形纲的主龙血脉也在悄然蛰伏。\n\n先在这片新生的河谷里稳稳立足吧——趁着早三叠世的短暂空窗，累计成功捕食 3 次，守住你来之不易的生机。",
      "The post-extinction valley lies hushed and wide open. Herds of Lystrosaurus multiply along the mudflats while sturdy Cynognathus seek to reclaim terrestrial dominion for Synapsida; yet across the red-rock riverbank, an archosaur lineage of Sauropsida is already biding its time.\n\nFirst, secure your footing in this reborn valley—make use of the brief Early Triassic window to hunt successfully 3 times and safeguard your hard-won survival."
    ],
    [
      "暮风骤冷：体表与体温策略",
      "Sudden Evening Chill: Integument & Thermoregulation"
    ],
    [
      "刚才那阵穿谷而过的暮风像冰雪一样刮在鳞片上，让你真切尝到了盘古内陆骤冷的滋味。午后红岩滚烫、入夜寒意刺骨，你决定如何调整体表与体温策略？",
      "That dusk wind sweeping down the valley cut across your scales like ice, giving you a sharp taste of Pangaea's inland temperature plunges. With red sandstone baking by afternoon and freezing by night, how will you reshape your integument and thermoregulation?"
    ],
    [
      "增大躯体与肌肉体积，借助庞大质量的热惯性减缓体温升降，同时增强正面体格分量。",
      "Expand your torso and muscle mass so sheer thermal inertia buffers temperature swings while adding physical weight to head-on clashes."
    ],
    [
      "正面种间竞争更耐打且反击更有力，普通寒夜失温减缓",
      "Tougher and harder-hitting in head-on Competition; slows routine cold-night heat loss"
    ],
    [
      "身躯变大失去【触须与穴居】，白昼难再钻洞且寒夜仍有损耗",
      "Larger bulk loses [Whiskers & Burrowing]; no daytime burrowing and cold nights still drain you"
    ],
    [
      "体格倍增，以厚重身板硬扛河谷风霜",
      "Doubled bulk to weather the valley's harsh winds head-on"
    ],
    [
      "你的躯干与肌肉成倍增厚，庞大的体格不仅借由热惯性放缓了寒夜里的体温流失，也让昔日居高临下的掠食者不敢轻易拿你当猎物；即便正面爆发领地摩擦，厚实的身板也能替你分担不少冲击，并在反扑中给对手留下更深的创伤。\n\n只是这副块头再也钻不进狭小的岩缝，你随之告别了【触须与穴居】，从此白昼只能直面河谷上的日照与强邻，寒夜里依然会缓慢消耗体力。",
      "Your trunk and musculature double in thickness. This heavy frame uses thermal inertia to slow heat loss through cold nights and makes predators that once looked down on you think twice before treating you as prey; even in head-on territorial clashes, your solid bulk absorbs part of the blow and lets your counterstrike cut deeper.\n\nYet a body this size can no longer slip into narrow rock crevices. You part ways with [Whiskers & Burrowing], leaving you exposed to daytime glare and formidable neighbors, while freezing nights still slowly sap your strength."
    ],
    [
      "依靠庞大体格减缓常规寒夜失温，正面种间竞争抗击打与反击更有分量；但失去【触须与穴居】，白昼无法钻洞避战，持续严寒中仍会失温。",
      "Rely on massive bulk to slow routine cold-night heat loss and boost durability and counterstrikes in head-on Competition; loses [Whiskers & Burrowing], preventing daytime burrow evasion, and prolonged freezes still cause heat loss."
    ],
    [
      "三叠纪早中期的犬颌兽与许多大型爬行动物依靠庞大的体格减缓散热速度，这种策略被称为惯性恒温。它在温和气候下省能有效，但庞大的身躯也意味着失去地下微环境庇护与更高的食物开销。",
      "Early-to-Middle Triassic Cynognathus and many large reptiles slowed heat loss through sheer body size, a strategy known as inertial homeothermy. Efficient in mild climates, such bulk comes at the cost of losing subterranean shelter and demanding far more food."
    ],
    [
      "迁去火山温泉边躺平过冬",
      "Move beside a volcanic hot spring and lounge through winter"
    ],
    [
      "既然盘古内陆一入夜就冷得发抖，不如干脆找一汪冒热气的地热温泉眼，整晚泡在暖水里取暖。",
      "If the Pangaean interior turns bone-chilling every night, why not claim a steaming geothermal spring and soak in warm water until dawn?"
    ],
    [
      "无需改造体表或代谢，随时享用大自然的天然暖气",
      "Enjoy nature's built-in heating without remodeling skin or metabolism"
    ],
    [
      "火山温泉富含硫磺与重金属，且水温随时可能骤升沸腾",
      "Volcanic springs are laced with sulfur and heavy metals—and can surge to a boil without warning"
    ],
    [
      "你心满意足地找了一汪白雾缭绕的地热暖泉趴了进去，正感慨演化原来还能如此安逸，脚底板忽然传来一阵咕嘟咕嘟的沸腾声。\n\n滚烫泉水与高浓度硫化氢很快替你完成了低温慢煮，成了早三叠世河谷里香气扑鼻的一道硬菜。",
      "You settle contentedly into a mist-wreathed geothermal pool, marveling at how effortless evolution can be—until an ominous bubbling rumbles right beneath your paws.\n\nScalding water and concentrated hydrogen sulfide promptly finish slow-cooking you, turning you into the Early Triassic valley's most aromatic delicacy."
    ],
    [
      "生理学科普 陆生四足动物为何不能靠温泉恒温？",
      "Physiology Note: Why Can't Land Tetrapods Thermoregulate in Hot Springs?"
    ],
    [
      "绝大多数脊椎动物体内的蛋白质与酶在 45 摄氏度以上便会迅速变性失活，而火山温泉不仅水温剧烈波动，还富含硫化氢与强酸矿物质，仅有少数嗜热微生物能够长期耐受。",
      "In almost all vertebrates, proteins and enzymes rapidly denature above 45 degrees Celsius. Volcanic hot springs not only fluctuate violently in temperature but also teem with hydrogen sulfide and acidic minerals that only a handful of thermophilic microbes can tolerate long-term."
    ],
    [
      "原有角质鳞片逐步转化为覆满体表的细密毛发，同时提高基础代谢率，依靠体内氧化产热维持体温。",
      "Gradually convert your keratinized scales into a dense coat of fine fur while raising your basal metabolic rate to generate heat from within."
    ],
    [
      "抵御黑夜与寒潮低温损耗，能在夜色中保持敏捷行动",
      "Resists nighttime and cold-snap heat loss; stays agile after dark"
    ],
    [
      "褪去【角质鳞片】且基础能耗升高，连续断粮时饥饿更重",
      "Sheds [Keratinized Scales] and raises energy demand; consecutive missed meals hurt more"
    ],
    [
      "你褪去了旧日的【角质鳞片】，披上柔软保温的细密绒毛，体内的氧化炉火就此点燃。从此寒夜与霜风再也冻不僵你的四肢，你得以在万籁俱寂的夜色里保持充沛体温、自如穿梭觅食。\n\n只是体内这座时刻运转的小火炉颇为耗粮——一旦连续断顿，高代谢躯体承受的饥饿消耗也会比从前更加沉重。",
      "You shed your old [Keratinized Scales] for a soft, insulating coat of fine fur, igniting an internal metabolic furnace. Frosty winds and bitter nights can no longer stiffen your limbs, letting you stay warm and roam freely through the hushed darkness.\n\nStill, an ever-burning inner stove is hungry work—go without food for consecutive turns, and your high-metabolism body pays a steeper starvation toll than before."
    ],
    [
      "褪去【角质鳞片】，免疫黑夜与寒潮低温损耗；但高代谢使连续断粮时的饥饿消耗加重。",
      "Sheds [Keratinized Scales] and grants immunity to nighttime and cold-snap heat loss, but high metabolism worsens starvation penalties during consecutive missed meals."
    ],
    [
      "晚三叠世的犬齿兽与早期哺乳形类逐步演化出覆体毛发与内温代谢，使它们能够脱离阳光束缚，在夜间低温环境中保持敏捷行动，代价则是日常食物需求高于变温爬行类。",
      "Late Triassic cynodonts and early mammaliaforms gradually evolved insulating fur and endothermy, freeing them from reliance on sunlight so they could stay agile in cold nocturnal environments—at the price of higher daily food needs than ectothermic reptiles."
    ],
    [
      "强邻压境：暗夜感官改造",
      "Formidable Neighbors: Nocturnal Sensory Overhaul"
    ],
    [
      "刚踏入河谷的波斯特鳄气势逼人，白昼的红岩河岸已不再安宁，你越来越多地在幽暗林下与夜幕中活动。面对光线微弱的新环境，你决定如何改造自己的夜间感官？",
      "With Postosuchus striding into the valley, the sunlit red-rock banks are no longer safe, pushing more of your activity into deep undergrowth and darkness. Facing a dim new world, how will you upgrade your nocturnal senses?"
    ],
    [
      "吻部粘满发光苔藓夜间照明",
      "Coat your snout in glowing moss as a nighttime headlamp"
    ],
    [
      "既然暗处看不清猎物又怕撞上强敌，干脆在吻部与额头敷满荧光菌丝，走到哪儿照亮到哪儿。",
      "If darkness hides prey and predators alike, simply plaster luminescent fungal filaments across your snout and brow to light up wherever you go."
    ],
    [
      "黑夜视野清晰敞亮，省去改造听觉与视觉的发育开销",
      "Bright night vision with zero developmental cost to ears or eyes"
    ],
    [
      "化身河谷里最醒目的移动灯塔，容易引来所有掠食者注视",
      "Turns you into the valley's most conspicuous beacon, drawing every predator's gaze"
    ],
    [
      "顶着一脑门幽幽绿光出门觅食确实拉风，三叠纪古蟋蟀还没来得及被你照晕，方圆几百米内半梦半醒的掠食者先被这盏移动夜灯晃醒了。\n\n你以过高的辨识度结束了自己短暂而耀眼的夜行生涯。",
      "Strutting out to forage with an eerie green glow on your forehead certainly makes a statement. Before a single Triassic Cricket can be dazzled, half-asleep predators for hundreds of meters around snap awake at the sight of a strolling nightlight.\n\nYour brief, luminous nocturnal career ends thanks to sheer over-visibility."
    ],
    [
      "生态学科普 陆地夜行动物为何少见生物发光？",
      "Ecology Note: Why Is Bioluminescence Rare Among Nocturnal Land Animals?"
    ],
    [
      "生物发光在漆黑的深海十分常见，但在陆地生态系统中，主动发光的脊椎动物几乎绝迹——醒目的光源会直接暴露行踪，反而让小型动物成为掠食者的活靶子。",
      "Bioluminescence thrives in the pitch-black deep sea, yet actively glowing terrestrial vertebrates are virtually nonexistent—an eye-catching light source gives away your position immediately, turning small animals into easy targets for predators."
    ],
    [
      "夜视大眼与热感颊窝",
      "Night-Vision Eyes & Heat-Sensing Pits"
    ],
    [
      "扩大眼眶并密集排布夜视视杆细胞，同时在吻部两侧演化出感知微弱红外热辐射的颊窝，借微光与温差锁定四周动静。",
      "Enlarge your eye sockets packed with light-sensitive rod cells and evolve infrared-sensing facial pits along your snout, tracking movement through starlight and thermal contrast."
    ],
    [
      "暗夜扑击准头与杀伤更犀利，光线充足时也有机会提前察觉强敌",
      "Sharper, deadlier nocturnal strikes; a chance to spot daytime threats early"
    ],
    [
      "高度依赖微光与明显温差，遭遇浓雾遮蔽或冷血小虫时易现盲区",
      "Relies on dim light and clear thermal contrast; blind spots in thick fog or against cold-blooded bugs"
    ],
    [
      "热瞳凝视，在微光与余温间锁定猎物",
      "Thermal gaze locking onto prey between starlight and body heat"
    ],
    [
      "扩大的双瞳像两枚微光透镜，吻部两侧的热感颊窝则能隐约勾勒出活物散发的余温。在星月尚可辨物的夜色里，你的扑击更加精准凌厉，猎物往往要承受更深的伤势；白昼遭遇强敌逼近时，敏锐的视觉偶尔也能帮你抢先半步避开要害。\n\n不过视觉与红外探测终究受限于光线与温差——面对体温几乎与岩石融为一体的冷血古蟋蟀，或是浓重灰雾笼罩的暗夜，这套感官便容易显露出盲区。",
      "Your enlarged eyes act like twin low-light lenses while heat-sensing pits along your snout trace the faint warmth of living creatures. On starlit nights, your pounces strike truer and inflict deeper wounds; in daylight, keen eyesight occasionally buys you half a step to dodge a lethal blow from an approaching titan.\n\nYet vision and infrared sensing remain bound by light and temperature contrast—against cold-blooded Triassic Crickets whose body temperature matches the stone, or on nights blanketed in thick ash fog, your senses develop glaring blind spots."
    ],
    [
      "黑夜捕食命中造成额外创伤，白昼遇袭时有一定机会凭敏锐视力减轻损伤；但在灰雾暗夜与面对冷血小虫时存在感官盲区。",
      "Nocturnal hunts inflict extra damage on hit, and sharp daytime eyesight grants a chance to reduce incoming damage; suffers sensory blind spots in ash-choked nights and against cold-blooded insects."
    ],
    [
      "生理学科普 视觉、热感与听觉的暗夜权衡",
      "Physiology Note: Vision, Heat Sensing, and Hearing in the Dark"
    ],
    [
      "许多夜行爬行动物与蛇类演化出了大眼眶夜视或红外热感颊窝，但在遮蔽严密的林下枯叶层、漫天灰雾以及面对冷血昆虫时，依赖光线与温差的探测远不如全向高频听觉可靠。",
      "Many nocturnal reptiles and snakes evolved enlarged night-vision eyes or infrared-sensing facial pits, yet beneath dense leaf litter, amid choking ash fog, or when hunting ectothermic insects, light- and heat-dependent senses prove far less reliable than omnidirectional high-frequency hearing."
    ],
    [
      "下颌后部原本承担关节支撑的多余骨骼退化并迁入中耳，与镫骨共同组成精密的听骨链，配合嗅觉黏膜全向监听暗处动静。",
      "Detach the spare jaw-joint bones at the rear of your lower jaw and migrate them into the middle ear alongside the stapes to form a precision ossicular chain, paired with olfactory mucosa for omnidirectional listening in the dark."
    ],
    [
      "暗夜追猎小虫更稳，也能提前听见暗处动静、趁敌人尚未锁定前抽身",
      "Steadier nocturnal insect hunting; hears unseen dangers early to slip away"
    ],
    [
      "下颌轻量化削弱正面硬咬，白昼开阔地面对大型强敌时提前听见也难脱身",
      "Lighter jaw weakens head-on biting; early warning cannot outrun giants in open daylight"
    ],
    [
      "颌骨迁耳，三听小骨唤醒暗夜听觉",
      "Jawbones to ear bones—three ossicles awaken nocturnal hearing"
    ],
    [
      "下颌后方原本承担关节支撑的几块小骨悄然退离咀嚼岗位，迁入耳腔化作精密的听骨链，令中耳获得了捕捉高频细碎声响的能力。在伸手不见五指的黑夜里，这双耳朵不仅能听清古蟋蟀在石缝间的振翅与爬行、失手后迅速重新锁定，还能在暗处危险尚未发现你之前提早察觉动静、从容抽身避险。\n\n不过到了烈日当空的白昼河谷，波斯特鳄与腔骨龙靠的是敏锐视力与大步幅冲刺——在开阔地上就算提前听见脚步声，娇小的你也很难抢在对方锁定前逃脱；再加上轻巧下颌削弱了正面硬咬的威慑，白昼贸然出洞依旧凶险万分。",
      "Several small bones that once braced the back of your jaw quietly retire from chewing and migrate into the ear cavity, forming a delicate ossicular chain tuned to faint, high-frequency sounds. In pitch-black darkness, your ears catch every rustle and wingbeat of a Triassic Cricket among stone crevices—re-locking swiftly after a miss—and alert you to lurking danger in time to slip away unseen.\n\nUnder the blazing midday sun, however, Postosuchus and Coelophysis hunt with keen eyes and long-striding speed. Out in the open, even hearing their footsteps early will not save a small body from being run down—and with a lighter jaw sapping your head-on bite, venturing out by day remains deadly."
    ],
    [
      "黑夜追踪小型猎物更稳妥，可在暗夜提前察觉危险抽身避险；但白昼开阔地面对大型主龙无法靠听觉减伤，且轻量化下颌削弱主动竞争爆发。",
      "More reliable nocturnal tracking of small prey and early threat detection to evade danger at night; cannot reduce damage from large archosaurs in open daylight, and a lighter jaw weakens proactive Competition bursts."
    ],
    [
      "爬行类下颌后方的关节骨与方骨在哺乳动物祖先体内逐渐脱离咀嚼功能，迁入中耳演化为锤骨与砧骨，与镫骨构成三听小骨，赋予了哺乳动物敏锐的高频听觉。",
      "In mammalian ancestors, the articular and quadrate bones at the rear of the reptilian jaw gradually divorced from chewing and migrated into the middle ear as the malleus and incus, joining the stapes to form the three-ossicle middle ear and unlocking keen high-frequency hearing."
    ],
    [
      "泥泞重塑：运动与呼吸效率升级",
      "Reshaped by Mud: Locomotion & Respiratory Upgrade"
    ],
    [
      "连绵暴雨刚在河谷留下深深的泥泞与积水，奔波寻食时你明显感到胸腔发紧、气喘吁吁。面对重塑后的河谷地貌，你决定如何升级运动与呼吸系统？",
      "Relentless downpours have churned the valley into deep mud and standing pools, leaving your chest tight and breathless as you scramble for food. Facing this sodden new terrain, how will you upgrade your locomotion and breathing?"
    ],
    [
      "胸腔与腹腔间演化出肌肉质横膈膜，腰椎转为上下灵活屈伸并保持轻巧体态，使奔跑与深呼吸可以同步进行。",
      "Evolve a muscular diaphragm between chest and abdomen with a vertically flexing lumbar spine and lightweight frame, allowing running and deep breathing simultaneously."
    ],
    [
      "白昼蛰伏休整后，紧接着的夜间成功捕食回复更充沛",
      "Richer recovery on your first nocturnal hunt after resting safely in a burrow by day"
    ],
    [
      "轻量化骨架在正面硬扛重击时更显脆弱，需要谨慎避锋",
      "Lighter skeleton is more fragile against heavy head-on blows; avoid direct clashes"
    ],
    [
      "胸腹之间的肌肉膈膜开始有节律地拉动肺叶，让你的呼吸摆脱了四肢摆动的掣肘。每当你在白昼安稳蛰伏养足精神，入夜后首次成功捕食时，顺畅高效的换气与代谢会为你带来更加充沛的体力恢复。\n\n同时，为换取轻盈灵便的身躯，你的躯干骨壁也随之变薄——若在白昼直面强敌时不幸落败挨重击，承受的震荡也会更加吃重。",
      "A muscular diaphragm now draws air rhythmically into your lungs, freeing your breathing from the side-to-side sway of your stride. Whenever you rest safely in a burrow through the day, your smooth ventilation and brisk metabolism reward your first successful nocturnal hunt with fuller recovery.\n\nYet the price of a nimble, lightweight frame is thinner bone walls—should you lose a daytime clash and take a direct hit from a giant, the shock lands far harder."
    ],
    [
      "白昼蛰伏后紧接的夜间首次成功捕食回复更充沛；但轻量化骨架在白昼正面对抗落败时抗冲击较弱。",
      "Grants richer recovery on your first successful nocturnal hunt after daytime burrowing, but a lighter skeleton absorbs less impact if defeated in a daytime head-on clash."
    ],
    [
      "传统爬行动物奔跑时躯干左右扭动会轮流挤压肺部，难以边跑边深呼吸。哺乳动物祖先演化出肌肉质横膈膜与上下屈伸的腰椎，打破了这一力学束缚。",
      "When traditional reptiles run, lateral flexing of the trunk alternately compresses each lung, making it difficult to sprint and breathe deeply at once. Mammalian ancestors broke this mechanical constraint by evolving a muscular diaphragm and a vertically flexing lumbar spine."
    ],
    [
      "四肢趾间生出柔软皮蹼，尾部向两侧压扁呈桨状，借助雨后浅溪与沼泽的浮力游动并搜寻水生无脊椎动物。",
      "Grow supple webbing between your toes and flatten your tail into a lateral paddle, riding the buoyancy of rain-fed streams and marshes to forage for aquatic invertebrates."
    ],
    [
      "拓展浅水溪流觅食途径，随时稳定寻食并缓解饥饿",
      "Opens steady shallow-stream foraging anytime to ease hunger"
    ],
    [
      "半水栖体态依赖温暖浅水，气候骤冷时易受寒湿侵蚀",
      "Semi-aquatic build depends on warm shallows and suffers chill when climates turn frigid"
    ],
    [
      "趾间生出的柔软皮蹼与桨状扁尾为你打开了河谷浅溪的觅食新天地——不必总是看陆地猎物的脸色，你可以随时潜入水草间捞取水生小虫，稳稳垫垫肚子、恢复些许元气。\n\n只是半水栖体态没有横膈膜带来的夜间爆发续航；一旦河谷气温骤降、浅溪变得冰冷酸化，常年沾水的蹼足反而会让你屡屡受寒湿消耗。",
      "Supple webbing between your toes and a paddle-like tail open a fresh foraging ground in the valley's shallow streams. No longer wholly at the mercy of terrestrial prey, you can slip into the weeds at will to scoop up aquatic invertebrates, keeping hunger at bay and restoring a measure of vitality.\n\nStill, a semi-aquatic build lacks the diaphragm's nocturnal recovery surge—and when valley temperatures plunge and the streams turn icy and acidic, constantly wet webbed feet expose you to recurring cold-damp drain."
    ],
    [
      "可潜入浅水溪流稳定觅食回血并解饥；但无蛰伏夜间额外恢复，后期冰冷酸化溪水会带来间歇寒湿消耗。",
      "Allows steady shallow-stream foraging to restore HP and stave off hunger; lacks post-burrow nocturnal recovery bonuses, and frigid, acidified late-stage streams inflict intermittent cold-damp drain."
    ],
    [
      "合弓纲与早期哺乳形类历史上曾多次尝试重返淡水，但在三叠纪末水体剧烈酸化与结冰的冲击下，高度依赖浅水栖息地的支系往往首当其冲。",
      "Synapsids and early mammaliaforms repeatedly tested a return to freshwater, yet when end-Triassic waters turned sharply acidic and icy, lineages tightly bound to shallow aquatic habitats were often the first to suffer."
    ],
    [
      "全身充气浮空随风漂流",
      "Inflate your whole body and drift above the mud on the wind"
    ],
    [
      "既然雨后泥滩又滑又费腿，不如把肺部与皮下气囊吹成圆球，顺着河谷季风贴地飘移寻找猎物。",
      "If rain-slick mudflats tire out your legs, why not puff your lungs and subcutaneous air sacs into a buoyant sphere and skim across the valley on the monsoon breeze?"
    ],
    [
      "绕开泥泞地面阻力，顺风赶路几乎不费腿力",
      "Bypasses muddy ground drag; downwind travel takes almost no legwork"
    ],
    [
      "缺乏翼面与方向控制，一阵山谷横风就会把你吹向未知高空",
      "With no wings or steering, a single crosswind will sweep you into the unknown sky"
    ],
    [
      "你深吸一口气把自己鼓成了毛茸茸的圆球，刚离地半米便赶上一阵强劲的卡尼期山谷横风。\n\n在河谷众邻困惑的目光中，你一路旋转着飞越了松柏树冠，最终精准降落在了隔壁河谷波斯特鳄张开的嘴边。",
      "You draw a deep breath and swell into a fuzzy sphere—only for a fierce Carnian valley crosswind to catch you half a meter off the ground.\n\nUnder the baffled stares of your valley neighbors, you spin right over the conifer canopy and touch down squarely inside the open jaws of a Postosuchus in the next valley over."
    ],
    [
      "生物力学科普 陆生动物的漂移与飞行门槛",
      "Biomechanics Note: Thresholds for Drifting and Flight in Land Animals"
    ],
    [
      "自然界中只有体型微小的蜘蛛幼体或植物孢子能借气流被动漂移；脊椎动物质量太大，缺乏主动翼面与推进肌群的浮空只会导致失控。",
      "In nature, only tiny spiderlings or plant spores are light enough to disperse passively on air currents. Vertebrates carry far too much mass—taking to the air without active wings and propulsion muscles only invites an uncontrolled crash."
    ],
    [
      "寒霜初现：繁衍与幼体存续革新",
      "First Frost: Reproductive & Offspring Survival Innovation"
    ],
    [
      "刚才那阵夹着灰尘的寒风冻裂了河谷边不少孤零零的羊膜卵，夜晚正变得越来越漫长清冷。为了守住下一代血脉，你决定如何革新繁衍方式？",
      "That ash-laden cold gust just cracked several unattended amniotic eggs along the valley edge, and the nights are growing longer and sharper. To preserve the next generation, how will you innovate your reproductive strategy?"
    ],
    [
      "收集湿润落叶与腐殖土筑成厚实巢堆，借助微生物发酵产生的热量维持卵内温度，亲代无需整夜伏巢。",
      "Gather damp leaf litter and humus into a thick nesting mound, letting microbial fermentation warm the eggs so parents need not brood all night."
    ],
    [
      "缩短繁殖间隔并借暖巢余温即刻舒缓体况，可借持续繁殖累积后代",
      "Shortens breeding cooldown and offers modest immediate relief via nest warmth for steady generational buildup"
    ],
    [
      "霜冻会压低发酵温度，强敌惊扰或寒潮都可能令窝卵夭折",
      "Frost dampens fermentation heat; predator raids or cold snaps can doom the clutch"
    ],
    [
      "湿润落叶与腐殖土在微生物分解下缓缓散发出暖意，常规繁殖由此升级为休整间隔更短的【暖巢繁殖】，筑巢当回合就能借发酵余温舒缓些许体况。在接下来直到第 30 回合的晚三叠世寒潮里，你的目标是借助【暖巢繁殖】累计成功育成 3 代后代，守住合弓纲血脉。\n\n只是腐叶暖巢终究要看天意——若孵卵期间遭遇强敌惊扰受伤，或是骤降的严寒霜冻浇灭了腐殖土的发酵余温，本窝幼卵便会半途夭折；天明破晓时尽量退回地穴蛰伏避开强敌，并抓紧每次休整间隙多筑几窝，才更稳妥。",
      "Microbial decay in your damp leaf-and-humus mound radiates a gentle glow, upgrading routine breeding into faster-cycling [Warm-Nest Breeding] whose lingering warmth soothes your condition on the very turn you build it. Through the Late Triassic cold snaps leading up to Turn 30, your goal is to raise 3 generations via [Warm-Nest Breeding] to keep the synapsid line alive.\n\nYet a compost nest remains at the mercy of the elements—if a predator wounds you during incubation, or a sudden freeze snuffs out the humus fermentation, the clutch fails midway. Retreat into your burrow at dawn to dodge daytime hunters, and build new mounds at every opportunity to play it safe."
    ],
    [
      "常规繁殖间隔缩短且发动时即刻略微恢复体况，后期可借暖巢繁殖累积三代后代；但强敌惊扰或严寒霜冻都可能导致窝卵孵化失败。",
      "Shortens breeding cooldown with slight immediate recovery upon nesting, allowing 3 generations to be raised via warm-nest breeding; however, predator disturbance or severe frost can cause a clutch to fail."
    ],
    [
      "鳄类与部分古鸟类采用腐殖土发酵孵卵，这种策略在温暖湿润时期省心省力，但在连续霜冻与酸雨冲击下，微生物产热很容易中断。",
      "Crocodilians and certain birds incubate eggs using heat from decaying humus—an effortless strategy in warm, humid eras, yet prolonged frost and acid rain can easily stall microbial heat production."
    ],
    [
      "腹部皮肤腺体特化为分泌富含水分与养分乳汁的乳腺，破壳幼体留在温暖洞穴中由母体贴身保温并持续哺育。",
      "Specialize abdominal skin glands into mammary glands secreting moisture- and nutrient-rich milk, sheltering hatchlings inside a warm burrow for close-contact warmth and sustained nursing."
    ],
    [
      "可在黑夜地穴中贴身哺育幼体，次日白昼平安即可稳步育成后代并恢复元气",
      "Nurse young closely in your nocturnal burrow; survive the next day safely to raise a generation and restore vitality"
    ],
    [
      "育幼期亲代投入沉重，若次日白昼遭强敌惊扰受伤则当胎夭折",
      "Heavy parental investment during brooding; taking damage from predators the next day forfeits the litter"
    ],
    [
      "腹部腺体泌出的温热乳汁，让你得以在每个黑夜回合的开局抉择中发动【夜间育幼】，在温暖地穴里贴身哺育新生幼崽（守巢当晚转入低耗静养，不必为觅食奔波）。只要紧接着的白昼没有遭到其他动物的惊扰与伤害，这一胎便能顺利长大并为你恢复元气；可一旦白昼受了伤，脆弱的幼崽就会中途夭折。\n\n在接下来直到第 30 回合的晚三叠世里，你的目标是熬过严寒并成功护住 3 代幼体长大。天明破晓时记得及时退回地穴蛰伏、屏息避开白昼强敌，才能给下一代最安稳的庇护。",
      "Warm milk secreted by your abdominal glands unlocks [Nocturnal Brood Care] at the start of each night turn, letting you nurse newborn young inside a cozy burrow (entering low-energy rest for the night without having to forage). If you make it through the following day unharmed by other animals, the litter matures and restores your vitality; take a wound by day, however, and the fragile young perish.\n\nThrough the Late Triassic up to Turn 30, your goal is to endure the freeze and raise 3 generations to maturity. Remember to slip back into your burrow at dawn and keep clear of daytime predators to give your young the safest shelter."
    ],
    [
      "黑夜可发动贴身育幼（守巢当晚免计饥饿），次日白昼未受动物伤害则育成一代并回复元气；若次日受惊扰受伤则当胎夭折。",
      "Enables close-contact nocturnal nursing (no hunger penalty on the brooding night); staying unharmed by animals the next day raises one generation and restores vitality, while taking damage forfeits the litter."
    ],
    [
      "生殖生物学科普 生殖力与泌乳",
      "Reproductive Biology Note: Reproductive Success and Lactation"
    ],
    [
      "在演化生物学中，生殖力不仅取决于产下多少枚卵，更取决于有多少后代能活到成年。晚三叠世的摩尔根兽虽仍保留产卵习性，但已通过乳腺分泌与亲代守巢显著抬高了幼崽成活率。",
      "In evolutionary biology, reproductive fitness is measured not by how many eggs are laid, but by how many offspring survive to adulthood. Though Late Triassic Morganucodon still laid eggs, mammary secretions and parental nest guarding dramatically boosted juvenile survival."
    ],
    [
      "把卵塞进波斯特鳄巢里蹭暖气",
      "Slip your eggs into a Postosuchus nest for free heating"
    ],
    [
      "既然大型伪鳄筑的巢堆既厚实又安全，不如趁夜色悄悄把自家羊膜卵塞进波斯特鳄窝里请对方顺手代孵。",
      "If a giant pseudosuchian's nest mound is thick and heavily guarded, why not sneak your amniotic eggs into a Postosuchus nest after dark for free babysitting?"
    ],
    [
      "零成本享受顶级掠食者的全天候巢穴安保与保温服务",
      "Zero-cost round-the-clock security and insulation from an apex predator"
    ],
    [
      "幼崽破壳第一眼看见的是刚睡醒且饥肠辘辘的四米巨鳄",
      "The first sight greeting your hatchlings is a freshly awakened, ravenous four-meter giant"
    ],
    [
      "你连夜把一窝圆滚滚的小蛋塞进了波斯特鳄的巢堆，还贴心地替对方盖好了枯叶。\n\n天亮后波斯特鳄低头清点家产，惊喜地发现今天早饭居然自己送货上门了，顺着脚印把躲在洞口的你也一并打包带走。",
      "Under cover of darkness, you tuck a tidy clutch of little eggs into the Postosuchus mound and even pat the leaf litter neatly back on top.\n\nAt daybreak, Postosuchus takes stock of its nest, delighted to find breakfast delivering itself straight to the door—then follows your tracks to pack you up as a side dish from your burrow entrance."
    ],
    [
      "行为生态科普 巢寄生为什么需要严格门槛？",
      "Behavioral Ecology Note: Why Brood Parasitism Demands Strict Conditions"
    ],
    [
      "现代杜鹃之所以能成功巢寄生，依赖与宿主高度相似的卵色、更短的孵化期以及宿主本能的育雏喂食行为；把卵塞进肉食巨鳄巢里只会变成加餐。",
      "Modern cuckoos pull off brood parasitism only through close egg mimicry, shorter incubation times, and hosts hardwired to feed gaping chicks; slipping eggs into a carnivorous giant's nest merely provides a snack."
    ],
    [
      "从第 7 回合起，河谷将按白昼与黑夜交替运转。阳光洒满红岩时，犬颌兽及随后主宰河谷的大型掠食者最为活跃，随时可能向你发起领地压迫甚至直接捕食；若你还保留着【触须与穴居】，每逢破晓天明，你都可以选择退入地穴深处静静蛰伏，让白昼强敌的脚步从洞口擦肩而过。\n\n待夜幕垂落，变温的大型对手会在低温中陷入迟滞不再外出巡猎；但缺乏保温与产热能力的躯体，同样会在寒夜里不断流失元气。",
      "Starting on Turn 7, the valley shifts into an alternating day-and-night cycle. When sunlight floods the red rocks, Cynognathus—and the larger predators that soon claim the valley—are at their most active, ready to press you in territorial Competition or hunt you outright. As long as you keep [Whiskers & Burrowing], you may retreat deep underground at dawn to wait out the day while heavy footsteps pass right over your burrow.\n\nWhen night falls, ectothermic giants grow sluggish in the chill and cease their patrols—yet an uninsulated body without internal heat will also bleed vitality into the freezing dark."
    ],
    [
      "三叠纪全球陆地拼接为庞大的盘古超大陆，广阔内陆远离海洋调节，形成了悬殊的昼夜与季节温差，也由此塑造了截然不同的白昼与黑夜生态位。",
      "During the Triassic, Earth's landmasses merged into the vast supercontinent Pangaea. Far from oceanic moderation, its sprawling interior experienced extreme day-night and seasonal temperature swings, carving out starkly different diurnal and nocturnal niches."
    ],
    [
      "巢穴惊扰，这一胎未能平安熬过风波",
      "Nest disturbed—this brood did not survive the turmoil"
    ],
    [
      "你刚刚为下一代费心护巢育幼，却在紧接着的河谷风波里遭到了强敌惊扰与伤害，脆弱的幼崽与窝卵终究没能平安留存下来。\n\n这正是三叠纪哺乳动物祖先最真实的生存处境：在庞大主龙统御白昼的阴影下，下一代能否平安长大本就几分看天意。若想稳住下一胎的生机，记得在破晓天明时退回地穴蛰伏、避开强敌的巡猎锋芒。",
      "No sooner had you poured your energy into guarding and nursing your young than a predator's strike shattered the peace, costing you the fragile litter or clutch.\n\nThis was the harsh reality of Triassic mammalian ancestors: beneath the daytime shadow of towering archosaurs, raising young always walked a razor's edge. To protect the next brood, slip back into your burrow at dawn and stay clear of patrolling giants."
    ],
    [
      "晚三叠世的小型哺乳形类体型微弱，无论贴身哺乳还是筑巢护卵，亲代一旦在育幼期遭遇捕食者惊扰或受伤，整窝幼体往往随之夭折。",
      "Late Triassic mammaliaforms were tiny and vulnerable; whether nursing closely or guarding a nest, any injury or disturbance to the parent during brooding often doomed the entire litter."
    ],
    [
      "巢温骤降 发酵中断",
      "Nest Chill · Fermentation Stalled"
    ],
    [
      "霜雪压低了腐叶余温，这窝卵没能孵出来",
      "Frost snuffed out the leaf-litter warmth—this clutch failed to hatch"
    ],
    [
      "你细心堆起的腐殖土暖巢被连夜降下的火山霜冻透了表层，原本靠微生物分解维持的暖意悄然熄灭，巢里的羊膜卵在冰冷泥土中停止了发育。\n\n依靠外界发酵产热在温暖河谷里或许省心，可面对反复无常的晚三叠世寒潮，暖巢的孵化成败难免多添了几分听天由命的变数——唯有抓紧机会多筑几窝，才能赌出延续血脉的生机。",
      "Overnight volcanic frost froze the crust of your carefully piled humus nest, extinguishing the gentle heat of microbial decay and halting the embryos inside the chilled soil.\n\nRelying on external fermentation may save effort in a balmy valley, but amid the fickle Late Triassic freezes, incubation becomes a gamble against the weather—only building mound after mound at every chance can beat the odds."
    ],
    [
      "生殖生物学科普 堆温孵卵的低温瓶颈",
      "Reproductive Biology Note: The Cold Bottleneck of Mound Incubation"
    ],
    [
      "腐殖土发酵产热依赖活跃的分解微生物，一旦地表气温跌破阈值或遭遇酸雨浸透，发酵链条便会中断，胚胎极易因失温停育。",
      "Heat generation in decaying humus depends on active decomposer microbes; once surface temperatures drop below a critical threshold or acid rain saturates the mound, fermentation stalls and embryos quickly fail from chilling."
    ],
    [
      "重整巢堆",
      "Rebuild the Nest"
    ],
    [
      "随着中三叠世河谷日趋干热，同属合弓纲的犬颌兽退出了这片领地。取而代之的是来自蜥形纲的顶级掠食者——身披双排背甲、四肢直立的波斯特鳄。\n\n体形悬殊之下，它在白昼不仅会用种间竞争压迫你，还可能直接把小型合弓纲视作猎物；唯有夜色降临时，它才会在寒风中陷入迟滞。请在昼夜交替的新节奏下，于黑夜中累计捕食 3 次。",
      "As the Middle Triassic valley turns hotter and drier, fellow synapsid Cynognathus withdraws from these grounds. Stepping into its place is a sauropsid apex predator: Postosuchus, armored with twin rows of dorsal osteoderms and striding on upright limbs.\n\nTowering over you, it will not only bully you in daytime Competition but may treat a small synapsid as prey—only nighttime cold slows its stride. Under this new day-night rhythm, hunt successfully 3 times under cover of darkness."
    ],
    [
      "气候异象预警 第 12 回合",
      "Climate Anomaly Alert · Turn 12"
    ],
    [
      "黑云压谷，干热红岩迎来异样闷湿",
      "Dark clouds press down as dry red rock turns eerily muggy"
    ],
    [
      "一连两日，盘古大陆深处的天际堆起了铅灰色的厚重积雨云，原本干爽的河谷空气变得闷热粘稠。远山传来低沉的闷雷，零星热雨拍打在干裂的红砂岩上，激起阵阵土腥味。\n\n泥滩边的水龙兽显得躁动不安，河谷水位正在悄然上涨——一场改变河谷面貌的漫长雨季似乎就在眼前。",
      "For two days straight, lead-gray storm clouds have stacked across the Pangaean horizon, turning the once-parched valley air thick and clammy. Low thunder rumbles off distant peaks while warm raindrops slap against cracked red sandstone, raising the sharp tang of wet dust.\n\nLystrosaurus along the mudflats grow restless as river levels quietly climb—a prolonged deluge poised to remake the valley seems moments away."
    ],
    [
      "留意天色变化",
      "Watch the Skies"
    ],
    [
      "地质异象预警 第 21 回合",
      "Geological Anomaly Alert · Turn 21"
    ],
    [
      "地脉震颤，铅灰火山霾遮蔽天际",
      "Tremors roll underfoot as leaden volcanic haze blots the sky"
    ],
    [
      "远方的盘古大陆腹地传来沉闷的撕裂声，一道暗红霞光在地平线尽头闪烁。空气中弥漫开呛鼻的硫磺味，细密的灰烬随北风飘落，正午的阳光也蒙上了一层浑浊的昏黄。\n\n气温正以惊人的速度向下滑落，连平日里威风凛凛的波斯特鳄都缩起了肩颈——一场波及整片大陆的严酷寒潮即将降临，请提前稳住体况。",
      "A muffled tearing roar echoes from deep within Pangaea as a dull crimson glow flickers along the horizon. Choking sulfur taints the air, fine ash drifts in on the north wind, and even the midday sun fades to a murky amber.\n\nTemperatures are plummeting at an alarming clip—even imperious Postosuchus hunches its shoulders against the bite. A continent-wide freeze is bearing down; steady your condition while you can."
    ],
    [
      "做好迎寒准备",
      "Brace for the Freeze"
    ],
    [
      "经过四轮严酷的演化抉择，你褪去了白昼巨兽的野望，化身为身披细密绒毛、听觉敏锐、能以乳汁抚育幼体的早期哺乳形类摩尔根兽。\n\n白昼你在温暖地穴中静静守候，黑夜你凭借【致密毛发与内温】、【三听小骨中耳】与【肌肉膈膜与直立轻躯】在月光下从容猎食，并借【泌乳育幼与亲代守巢】稳步养育下一代。",
      "Through four unforgiving evolutionary crossroads, you let go of daytime giant ambitions and emerged as Morganucodon—a fur-clad, keen-eared early mammaliaform able to nourish its young with milk.\n\nBy day you wait quietly inside a warm burrow; by night you hunt calmly under the moon with [Dense Fur & Endothermy], [Three-Ossicle Middle Ear], and [Muscular Diaphragm & Agile Upright Frame], steadily raising the next generation through [Lactation & Parental Nest Guarding]."
    ],
    [
      "盘古大陆深处裂开绵延数千公里的岩浆裂谷，中大西洋岩浆省剧烈喷发。巨量含硫气溶胶冲上平流层遮蔽阳光，先降下刺骨的火山寒潮与霜冻，紧接着又引发剧烈的冷热震荡。\n\n失去保温结构的波斯特鳄在严寒中步履维艰，最终退出了河谷。而在清晨的薄雾里，一道轻盈的双足身影接管了白昼王座——来自蜥形纲的早期恐龙腔骨龙登场了。",
      "Magma rifts thousands of kilometers long tear open across Pangaea as the Central Atlantic Magmatic Province erupts in fury. Vast plumes of sulfur aerosols surge into the stratosphere to blot out sunlight, unleashing biting volcanic winters and frost before plunging the globe into violent thermal whiplash.\n\nLacking insulation, Postosuchus falters in the bitter cold and finally exits the valley. Out of the morning mist steps a lithe bipedal figure to claim the daytime throne: the early sauropsid dinosaur Coelophysis has arrived."
    ],
    [
      "约两亿零一百万年前，盘古大陆分裂前夕爆发了中大西洋岩浆省大规模火山喷发，引发火山冬天严寒与后续温室效应的交替冲击，陆地大型伪鳄类与多数犬齿兽在此次劫难中退场。",
      "Around 201 million years ago, massive volcanic eruptions of the Central Atlantic Magmatic Province heralded the breakup of Pangaea, triggering alternating volcanic winters and intense greenhouse warming that drove large terrestrial pseudosuchians and most cynodonts from the stage."
    ],
    [
      "披着细密丝状原始羽毛的腔骨龙熬过了严寒，接管了白昼的盘古大陆。白昼属于敏捷的恐龙，而黑夜属于暗影中的合弓纲血脉。\n\n终局目标：在严寒与新王巡猎并存的晚三叠世坚持至第 30 回合，并成功育成 3 代幼体，在白昼归龙、黑夜归兽的格局中留住血脉火种。",
      "Clad in fine filamentous protofeathers, Coelophysis weathers the freeze and claims sunlit Pangaea. The day belongs to fleet-footed dinosaurs; the night belongs to the synapsid line moving in the shadows.\n\nFinal Goal: Survive the bitter cold and the new daytime ruler through Turn 30 while raising 3 generations of young, keeping your lineage's flame alive in a world divided between dinosaurs by day and mammals by night."
    ],
    [
      "你没有在正午的河谷上与主龙霸主争抢王座，而是主动退入清冷而寂静的黑夜。凭借【致密毛发与内温】、【三听小骨中耳】、【肌肉膈膜与直立轻躯】与【泌乳育幼与亲代守巢】，你在中大西洋岩浆省引发的寒潮中稳稳护住了三代幼体。\n\n清晨，腔骨龙在阳光下巡猎河谷；日落后，摩尔根兽从地穴探出触须。两支古老的羊膜动物血脉，在时间维度上达成了跨越亿年的错峰共存。",
      "Rather than contesting the sunlit valley with archosaur titans, you stepped willingly into the cool hush of night. Armed with [Dense Fur & Endothermy], [Three-Ossicle Middle Ear], [Muscular Diaphragm & Agile Upright Frame], and [Lactation & Parental Nest Guarding], you sheltered three generations safely through the Central Atlantic Magmatic Province freeze.\n\nAt dawn, Coelophysis patrols the sunlit valley; after dusk, Morganucodon pokes its whiskers from the burrow. Two ancient amniote lineages have struck a time-sharing truce that will span a hundred million years."
    ],
    [
      "早中三叠世盛极一时的犬颌兽与大型犬齿兽，为何没能跨过两亿年前的门槛？那些追求庞大体格、依赖光线温差或缺少亲代恒温守巢的支系，既在白昼竞争中不敌气囊高效的伪鳄与早期恐龙，又在晚三叠世反复无常的火山寒潮中因能耗过高或失温而衰退。\n\n真正走通未来的，反而是身材不足一掌长、懂得在黑夜中点燃体温并守护幼崽的微小生命。",
      "Why did Cynognathus and the giant cynodonts that thrived in the Early and Middle Triassic fail to cross the 200-million-year threshold? Lineages that chased sheer bulk, relied on light and thermal contrast, or lacked warm parental nest care were outmatched by air-sac-powered pseudosuchians and early dinosaurs by day—then undone by high energy costs or hypothermia in the fickle Late Triassic volcanic freezes.\n\nIn the end, the future belonged to tiny creatures shorter than a handspan, able to kindle their own warmth in the dark and guard their young."
    ],
    [
      "三叠纪的寒雾终于散去，盘古大陆正在缓慢撕裂，恐龙的黄金时代即将席卷整个地球。在接下来长达一亿多年的中生代里，你的后代将在巨龙的阴影与月光之下，继续打磨更精密的大脑、更灵敏的感官与更完善的繁衍方式。\n\n下一站，侏罗纪——真正的哺乳动物时代，已在暗夜中埋下伏笔。",
      "The Triassic frost haze finally lifts, Pangaea slowly splits apart, and the golden age of dinosaurs is about to sweep the globe. Across the next hundred million years and more of the Mesozoic, your descendants will keep refining sharper brains, keener senses, and fuller care for their young beneath the shadow of giants and the light of the moon.\n\nNext stop, the Jurassic—the true age of mammals has already been seeded in the dark."
    ],
    [
      "巨躯寒兽",
      "Frost-Braving Colossus"
    ],
    [
      "拒钻地洞、靠厚重体格硬扛寒潮的末代巨犬齿兽",
      "A holdout giant cynodont that spurned burrows and weathered the freeze on sheer bulk"
    ],
    [
      "核心偏离特征：第 1 次抉择演化【大型惯性恒温】（未演化致密毛发与内温）",
      "Key Divergence: Chose [Large-Bodied Inertial Homeothermy] at Crossroads 1 (instead of Dense Fur & Endothermy)"
    ],
    [
      "没有缩小身躯披上绒毛，却凭厚重体格硬扛白昼霸主与霜雪，奇迹般在晚三叠世延续了大型犬齿兽血脉。",
      "Without shrinking down or growing fur, you stood up to daytime giants and frost on sheer heavy-bodied grit, miraculously carrying a giant cynodont lineage through the Late Triassic."
    ],
    [
      "面对盘古内陆的骤冷暮风，你没有选择缩小体型披上绒毛，而是把身板撑成了厚重的惯性恒温巨兽。虽然失去了钻入地穴避战的退路，夜风也在一寸寸抽走体温，你却靠着过硬的正面抗衡与后三轮演化补强，在腔骨龙环伺的火山冬天里硬生生护住了三代幼体！",
      "Facing Pangaea's icy evening winds, you refused to shrink into a fur-coated burrower, bulking up instead into a massive inertial homeotherm. Though you gave up subterranean refuge and felt the night wind bleed away your warmth inch by inch, stout head-on resilience and your next three adaptations let you raise three generations right through a volcanic winter haunted by Coelophysis!"
    ],
    [
      "真实历史中，依靠庞大质量维持热惯性的大型犬齿兽在遮天蔽日的火山冬天里一旦失温便难以自行回暖，同时庞大的食量与缺乏地穴庇护使其在三叠纪末大灭绝中全线衰落。\n本局你能通关，是因为你充分利用厚重体格在正面冲突中减少战损，并配合精准的繁殖与回血节奏熬过了寒潮；但要解锁侏罗纪哺乳线，仍需走通致密毛发与内温的夜行正史。",
      "In real history, large cynodonts relying on mass-driven thermal inertia struggled to rewarm once chilled in sun-blotted volcanic winters, and their heavy food needs and lack of burrows doomed them in the end-Triassic extinction.\nYou cleared this run by using your heavy frame to curb combat losses and timing breeding and healing with precision—yet unlocking the Jurassic mammal branch still requires walking the true nocturnal path of Dense Fur & Endothermy."
    ],
    [
      "热瞳夜猎兽",
      "Heat-Eyed Night Stalker"
    ],
    [
      "没走听骨迁耳、凭夜视大眼与热感颊窝杀穿暗夜的奇行者",
      "An unconventional night hunter that skipped middle-ear ossicles for oversized eyes and heat-sensing pits"
    ],
    [
      "核心偏离特征：第 2 次抉择演化【夜视大眼与热感颊窝】（未演化三听小骨中耳）",
      "Key Divergence: Chose [Night-Vision Eyes & Heat-Sensing Pits] at Crossroads 2 (instead of Three-Ossicle Middle Ear)"
    ],
    [
      "没有把下颌骨改造成三听小骨中耳，却凭微光夜视与热感颊窝在火山灰雾的缝隙里硬撑过晚三叠世。",
      "Without converting jawbones into a three-ossicle middle ear, you muscled through the Late Triassic on low-light vision and heat-sensing pits between rifts in the volcanic haze."
    ],
    [
      "面对幽暗河谷，你没有舍弃下颌后骨去换取高频听觉，而是把双眼与吻部打磨成了捕捉微光与余温的夜行猎具。尽管火山灰雾与冷血小虫屡屡让你的红外视野陷入盲区，你却凭着凌厉的夜间扑击与破晓入穴的谨慎节拍，在寒潮里硬生生护住了三代幼崽！",
      "Facing the shadowed valley, you kept your rear jawbones intact instead of trading them for high-frequency hearing, honing your eyes and snout into low-light, heat-seeking hunting tools. Though volcanic ash fog and cold-blooded insects repeatedly clouded your thermal vision, fierce nocturnal pounces and disciplined dawn burrowing carried three generations safely through the freeze!"
    ],
    [
      "视觉与热感颊窝高度依赖微光与目标温差，在浓密枯叶层、火山灰雾以及面对体温贴近环境的冷血昆虫时极易失效；真实演化中，不受遮挡与温度影响的三听小骨高频听觉才是早期哺乳形类立足暗夜的关键。\n本局你能逆势通关，是因为你善用夜视热感的额外夜间杀伤与破晓蛰伏规避白昼强敌，稳稳撑过了灰雾寒潮。",
      "Vision and heat-sensing pits rely heavily on ambient light and thermal contrast, faltering amid dense leaf litter, volcanic ash fog, or cold-blooded insect prey; in real evolution, unobstructed high-frequency hearing from three middle-ear ossicles anchored early mammaliaforms in the dark.\nYou defied the odds here by leveraging extra nocturnal strike power and dawn burrowing to dodge daytime giants through the ash-choked freeze."
    ],
    [
      "冰溪蹼兽",
      "Ice-Stream Webfoot"
    ],
    [
      "顶着寒湿冰溪、凭蹼足觅食熬过霜雪的水岸奇兵",
      "A riverbank maverick that braved icy creeks and frost through webbed-foot foraging"
    ],
    [
      "核心偏离特征：第 3 次抉择演化【扁尾蹼足与水陆两栖】（未演化肌肉膈膜与直立轻躯）",
      "Key Divergence: Chose [Paddle Tail & Amphibious Webbed Feet] at Crossroads 3 (instead of Muscular Diaphragm & Agile Upright Frame)"
    ],
    [
      "没有演化出解耦奔跑与呼吸的横膈膜，却凭扁尾蹼足在冰冷溪流里稳步觅食，跨过了晚三叠世寒潮。",
      "Without evolving a diaphragm to decouple running and breathing, you foraged steadily through freezing streams on webbed feet and crossed the Late Triassic cold snap."
    ],
    [
      "卡尼期暴雨退去后，你没有转向轻巧陆跑与肌肉膈膜，而是生出蹼足扁尾扎进了河谷浅溪。当晚三叠世寒潮让溪水变得冰冷刺骨时，寒湿消耗一次次拉低你的体况；可你偏偏靠着浅水稳定补给与精妙的育幼节奏，在冰封河岸间守住了三代薪火！",
      "After the Carnian rains subsided, you passed up a light terrestrial stride and muscular diaphragm to dive into the valley's shallow creeks with webbed feet and a paddle tail. When Late Triassic freezes chilled the water to the bone, cold-damp drain dragged down your strength turn after turn—yet steady aquatic meals and sharp brooding rhythm kept three generations alive along the icy banks!"
    ],
    [
      "三叠纪末中大西洋岩浆省喷发伴随强烈酸雨与降温，浅水溪流生态系统最先遭受重创，缺乏横膈膜高效换气的半水栖犬齿兽难以在陆水两头同时立足。\n本局你能通关，是因为你善用浅水觅食的稳定补给避免断粮，并配合毛发内温与夜间育幼稳住了大局。",
      "End-Triassic Central Atlantic Magmatic Province eruptions brought intense acid rain and cooling that hit shallow freshwater ecosystems first, leaving semi-aquatic cynodonts without diaphragm-powered ventilation hard-pressed on both land and water.\nYou pulled through by using reliable stream foraging to avoid starvation, pairing it with fur-insulated endothermy and nocturnal brooding to hold the line."
    ],
    [
      "暖巢掘兽",
      "Warm-Mound Nestbuilder"
    ],
    [
      "不用哺乳、靠腐叶发酵暖巢扛过火山冬的筑巢大师",
      "A master mound-builder that skipped lactation and outlasted volcanic winter on decaying-leaf warmth"
    ],
    [
      "核心偏离特征：第 4 次抉择演化【腐殖土堆温暖巢】（未演化泌乳育幼与亲代守巢）",
      "Key Divergence: Chose [Compost-Mound Warm Nest] at Crossroads 4 (instead of Lactation & Parental Nest Guarding)"
    ],
    [
      "没有演化出泌乳育幼，却在火山寒潮里不停翻筑腐殖土暖巢，硬靠发酵余温孵出了三代后代。",
      "Without evolving lactation, you kept piling up humus warm nests through the volcanic freeze, coaxing three generations to hatch on sheer fermentation heat."
    ],
    [
      "寒夜降临时，你没有把腹部腺体改造为乳腺，而是执着地收集落叶与腐殖土，在背风岩脚堆起了一座座冒着微热气息的发酵暖巢。尽管霜雪几次冻熄了表层腐叶的余温，你却凭着短间隔高频筑巢与出色的生存韧性，硬生生在严寒里凑齐了三代新生命！",
      "When bitter nights closed in, you left your abdominal glands unchanged and doggedly gathered damp leaves and humus, heaping steaming compost mounds beneath sheltered rock ledges. Though frost snuffed out the surface warmth more than once, rapid repeat nesting and sheer staying power saw three new generations into the freezing world!"
    ],
    [
      "腐殖土发酵产热高度依赖稳定的温暖湿润微生物环境，在跨越数年的火山冬天与酸雨冲刷中易失效；早期哺乳形类必须靠母体恒温贴身守巢与乳汁供能，才能把脆弱幼体的成活率提上新台阶。\n本局你能逆势通关，是因为你顶住了暖巢受冻失败的风险，借高频繁殖和前三轮正史打底硬把血脉续到了第 30 回合。",
      "Compost fermentation relies on stable, warm, humid microbial activity that easily collapses during multi-year volcanic winters and acid rain; early mammaliaforms needed warm maternal nest guarding and milk to lift juvenile survival to a new level.\nYou beat the odds by absorbing frozen-clutch setbacks with frequent nesting, backed by three canonical traits to carry your line all the way to Turn 30."
    ],
    [
      "热目巨步兽",
      "Heat-Eyed Strider"
    ],
    [
      "偏离暗夜听觉与轻躯正轨、凭强韧操作硬闯中生代的孤勇支系",
      "A bold offshoot that strayed from nocturnal hearing and a light frame, muscling toward the Mesozoic on pure grit"
    ],
    [
      "核心偏离特征：两项核心构造偏离夜行轻躯主线，走出另类对抗之路",
      "Key Divergence: Two core traits diverged from the light nocturnal main line onto an unorthodox path"
    ],
    [
      "同时偏离了两项哺乳形类核心革新，却硬靠强健体格、夜视捕猎或暖巢高产熬过了晚三叠世洗牌。",
      "Diverging from two core mammaliaform innovations at once, you still weathered the Late Triassic shake-up through sturdy bulk, thermal hunting, or rapid mound-nesting."
    ],
    [
      "你没有循规蹈矩地走上标准夜行小兽之路。顶着两项偏离正史的异构装备，你在白昼强敌的夹缝、寒夜的霜风与火山灰雾里一路见招拆招，竟然在第 30 回合钟声敲响时依然稳稳守住三代血脉，为合弓纲写下了一段截然不同的狂想。",
      "You never walked the textbook path of a small nocturnal beast. Carrying two unorthodox adaptations, you parried daytime giants, bitter frost winds, and volcanic haze step for step—still guarding three generations when the Turn 30 bell tolled, penning a wild alternate chapter for Synapsida."
    ],
    [
      "真实演化中，晚三叠世合弓纲同时承受了主龙类白昼竞争与火山寒潮的双重夹击，多项偏科构型叠加会让能量与感官短板迅速放大。\n本局你能奇迹通关，靠的是你在每一次危机节点精准把控进食、蛰伏、繁殖与羊膜卵孵化时机，用出色操作弥补了构造短板。",
      "In real evolution, Late Triassic synapsids faced a vice of diurnal archosaur competition and volcanic freezes, where multiple mismatched traits quickly magnified energy and sensory flaws.\nYou pulled off this miraculous clear by timing every meal, burrow rest, breeding cycle, and amniotic-egg fallback with razor precision, making up for anatomical gaps through sheer skill."
    ],
    [
      "逆流混元兽",
      "Against-the-Tide Chimera"
    ],
    [
      "几乎每一步都反着教科书走，却偏偏活到侏罗纪门前的演化奇观",
      "An evolutionary marvel that defied the textbook at nearly every turn yet reached the Jurassic doorstep"
    ],
    [
      "舍弃了绝大多数早期哺乳形类的经典装备，却靠着精妙的实战算计把一副冷门拼装躯体带过了大灭绝。",
      "Casting aside most classic early mammaliaform gear, you guided an unlikely patchwork body past mass extinction through sharp tactical play."
    ],
    [
      "翻开古生物图鉴，几乎没人能认出你此刻的模样——体格、感官、运动与繁衍几乎每一项都走在了真实历史的岔路上。可演化场从不按剧本发牌，你硬是凭着冷静的血线经营与绝境里的几分好运，带着这具不可思议的拼装之躯熬到了三叠纪终章！",
      "Flip through any paleontology field guide and scarcely anyone would recognize what you have become—frame, senses, locomotion, and reproduction all branched off real history's track. Yet evolution never deals strictly from a script: with cool-headed HP management and a dash of desperate luck, you hauled this improbable patchwork build to the Triassic finale!"
    ],
    [
      "多重非协同演化特征在真实自然界中往往彼此掣肘——高能耗与感官盲区叠加、寒湿损耗与脆弱暖巢并存，难以熬过百万年尺度的气候洗牌。\n本局你能创下这一演化奇迹，说明你在短周期对局中将每一项冷门增益与应急手段都发挥到了高水平；若想解锁侏罗纪哺乳线，还请重整路线走通真正的夜行薪火。",
      "Multiple uncoordinated adaptations usually work against one another in nature—compounding high energy costs, sensory blind spots, cold-damp drain, and fragile nests that rarely survive million-year climate upheavals.\nPulling off this Evolutionary Miracle proves you squeezed peak value out of every offbeat perk and emergency tool; to unlock the Jurassic mammal line, however, chart a fresh run down the true nocturnal path."
    ],
    [
      "想靠地热暖泉白嫖恒温，正惬意地把肚皮泡进白雾缭绕的暖水里，脚底板忽然传来一阵咕嘟咕嘟的沸腾声。\n\n滚烫泉水与高浓度硫化氢替你完成了精准的低温慢煮，让你提前成为了早三叠世河谷里香气扑鼻的一道硬菜。",
      "Hoping to freeload free thermoregulation from a geothermal pool, you settled your belly blissfully into the mist-wreathed warm water—right before an ominous bubbling rumbled beneath your paws.\n\nScalding water and concentrated hydrogen sulfide delivered a textbook slow-cook, turning you prematurely into the Early Triassic valley's most fragrant dish."
    ],
    [
      "顶着一脑门发光苔藓高调夜行，确实照亮了脚下的红砂岩，顺便也给方圆几百米内半梦半醒的掠食者发去了精准夜宵定位。\n\n三叠纪古蟋蟀还没来得及被你晃晕，你先凭着过高的辨识度结束了短暂而耀眼的夜行生涯。",
      "Strutting through the dark with glowing moss plastered across your brow certainly lit up the red sandstone—and simultaneously broadcast a pinpoint midnight-snack beacon to half-asleep predators for hundreds of meters around.\n\nBefore a single Triassic Cricket could be dazzled, sheer over-visibility cut short your brief, dazzling nocturnal career."
    ],
    [
      "深吸一口气把自己吹成圆球，本打算顺风优雅飘过雨后泥滩，偏偏刚离地半米便撞上一阵强劲的卡尼期山谷横风。\n\n在河谷众邻困惑的注视下，你一路旋转着飞越松柏树冠，最终精准空投进了隔壁波斯特鳄张开的嘴里。",
      "Drawing a deep breath to puff yourself into a buoyant ball, you meant to glide gracefully across the rain-slick mudflats—only to catch a fierce Carnian valley crosswind half a meter off the ground.\n\nUnder the baffled gaze of your valley neighbors, you cartwheeled above the conifer canopy and parachuted straight into the waiting jaws of a Postosuchus next door."
    ],
    [
      "趁着夜色连夜把自家羊膜卵塞进波斯特鳄的巢堆蹭暖气，临走前还贴心地替对方盖好了枯叶。\n\n天亮后波斯特鳄低头清点家产，惊喜地发现早饭居然学会了送货上门，顺着脚印把躲在洞口的你也一并打包带走。",
      "Under cover of darkness, you tucked your amniotic eggs into a Postosuchus nest mound for free heat and even smoothed the dead leaves neatly back over them.\n\nAt daybreak, Postosuchus inspected its nest, thrilled to discover breakfast now came with doorstep delivery—and followed your tracks straight to your burrow to grab you to go."
    ],
    [
      "整天忙着提防天上的火山灰霾与地上的大型主龙，却偏偏忘了给背上那只三叠纪硬蜱做一次自我清洁。\n\n这位沉默而执着的房客一回合接一回合地稳步进账，终于在你最虚弱的瞬间礼貌地吸干了最后一滴血。",
      "So busy watching the skies for volcanic ash and the valley for towering archosaurs, you completely forgot to groom away that Triassic Hard Tick clinging to your back.\n\nTurn after turn, your quiet, persistent tenant steadily collected rent—until, at your weakest moment, it politely drained your final drop of blood."
    ],
    [
      "盘古超大陆腹地的夜晚从不讲客气，太阳刚一落山，白昼滚烫的红砂岩便迅速冷成了冰砖。\n\n缺少自主产热与细密绒毛的你，在夜复一夜的刺骨暮风中动作越来越僵硬，终究在天亮前化作了石滩边一道冰凉的剪影。",
      "Nights deep inside supercontinent Pangaea show no mercy: the moment the sun dips below the rim, red sandstone that baked all afternoon turns cold as an ice slab.\n\nLacking internal heat and insulating fur, your limbs grew stiffer under night after night of biting dusk wind, until dawn found only a frozen silhouette along the rocky shore."
    ],
    [
      "面对昼夜悬殊的温差，靠体内恒温与体表保温或许比单纯撑大体格更稳妥。",
      "Against extreme day-night temperature swings, internal endothermy and insulating fur often prove far safer than relying on sheer bulk alone."
    ],
    [
      "中大西洋岩浆省扬起的厚重灰霾遮蔽了日光，刺骨霜雪、冰冷溪水与暗夜迷雾接连向你压来。\n\n构型里的生理短板在连绵严寒中被一点点放大，你的体温与体力在风雪交加的晚三叠世里耗尽了最后一丝余温。",
      "Thick haze thrown up by the Central Atlantic Magmatic Province blotted out the sun, hurling bitter frost, icy streams, and choking nocturnal fog your way in relentless waves.\n\nEach physiological weak point in your build widened under the prolonged freeze, until the wind-lashed Late Triassic drained away your last trace of warmth."
    ],
    [
      "面对席卷大陆的严寒与灰雾，轻盈内温、全向听觉与陆地洞穴的协同构型往往更抗冻。",
      "Against continent-wide freezes and ash fog, a coordinated build of nimble endothermy, omnidirectional hearing, and terrestrial burrowing weathers the cold best."
    ],
    [
      "明明破晓时分可以安稳退回温暖地穴，你偏偏迎着正午烈日大摇大摆走上了主龙巡猎的河岸。\n\n就算耳朵再灵、提前听见了沉重的脚步声，在毫无遮挡的白昼河谷里也根本跑不过四肢直立的波斯特鳄或腔骨龙，直接成了对方眼皮底下一顿走动的午饭。",
      "When you could have retreated safely into a warm burrow at dawn, you instead strolled boldly out onto the archosaur-patrolled riverbank beneath the midday sun.\n\nNo matter how sharp your ears or how early you heard the heavy footsteps, nothing on an open sunlit flat lets you outrun an upright Postosuchus or Coelophysis—you became a walking lunch right under their noses."
    ],
    [
      "白昼属于大型主龙，保留地穴蛰伏习惯并在破晓时避其锋芒，才能守住夜行优势。",
      "Daylight belongs to giant archosaurs; keep your burrowing habit and retreat at dawn to preserve your nocturnal edge."
    ],
    [
      "手里明明攥着昼伏夜出、错峰求生的好牌，你却偏要在太阳最毒的钟点凑到大型掠食者面前摇骰子切磋。\n\n这份直面巨兽的勇气确实令人肃然起敬，可惜河谷上的血条并不吃热血这一套。",
      "Holding a winning hand built for lying low by day and hunting by night, you still marched right up to an apex predator at high noon to roll the dice in a brawl.\n\nSuch fearless bravado is genuinely admirable—pity the valley's HP bar has no appreciation for heroic spirit."
    ],
    [
      "凭着一身过硬本领，你稳稳熬过了卡尼期暴雨，也扛住了中大西洋岩浆省的刺骨寒潮，昂首站到了第 30 回合的晨光里。\n\n只是回头清点家谱时才猛然发现，自己一路光顾着独自求生，竟没能凑齐三代幼体，血脉火种终究断在了黎明前。",
      "Through sheer grit, you weathered the Carnian rains and outlasted the biting freeze of the Central Atlantic Magmatic Province, standing tall in the morning light of Turn 30.\n\nOnly when glancing back at your family tree did it sink in: so absorbed in solo survival, you failed to raise three generations of young—and your bloodline's spark went out just before dawn."
    ],
    [
      "为了在三叠纪河谷里保持敏捷与体温，你的身体就像一台昼夜不歇的小型引擎，跑起来带风，唯一的硬伤是太费油。\n\n一连两回合没能按时吃上热乎饭，引擎很快烧穿了最后的储备，把你饿晕在了满是虫鸣的河岸边。",
      "To stay warm and nimble in the Triassic valley, your body runs like a tiny engine that never idles—fleet as the wind, with the lone drawback of burning fuel fast.\n\nTwo turns in a row without a proper meal burned straight through your last reserves, leaving you collapsed from hunger beside a cricket-filled riverbank."
    ],
    [
      "你勤勤恳恳、兢兢业业地把河谷上最后一只会动的食草邻居也清理得干干净净。\n\n整个三叠纪河谷终于彻底安静了下来——安静得连你明天的晚饭都没了着落，生态链崩溃很快将你一并带走。",
      "With admirable diligence and thoroughness, you cleared out the very last moving herbivorous neighbor in the entire valley.\n\nAt last, total silence settled over the Triassic valley—so quiet that tomorrow's dinner had vanished too, and ecosystem collapse swiftly took you with it."
    ],
    [
      "早三叠世劫后余生的河谷里遍地都是重新铺开的机会，水龙兽与古蟋蟀就在脚边晃悠。\n\n可直到第 6 回合落幕，你依然没能凑齐三顿扎实饱饭，只能作为一名匆匆路过的无名过客消失在红岩沙尘里。",
      "Fresh opportunities lay scattered across the recovering Early Triassic valley, with Lystrosaurus and Triassic Crickets meandering right past your paws.\n\nYet when Turn 6 closed, you still hadn't managed three solid meals, fading into the red-rock dust as just another unnamed passerby."
    ],
    [
      "昼夜交替已经轮转了十余个回合，白昼与黑夜的分工早已写在了河谷的风声里。\n\n可你迟迟没能在黑夜中凑齐三次成功捕食，在风雨欲来的晚三叠世大幕拉开之前，遗憾地掉出了演化的第一梯队。",
      "Day and night had cycled past for over a dozen turns, etching the division between sunlit giants and nocturnal hunters into the valley wind.\n\nYet you failed to complete three successful nocturnal hunts in time, slipping out of evolution's front ranks before the gathering storms of the Late Triassic broke."
    ],
    [
      "三叠纪温泉煮兽",
      "Triassic Hot-Spring Stew"
    ],
    [
      "第 1 次演化抉择（第 5 回合）选择即死彩蛋【B. 迁去火山温泉边躺平过冬】。",
      "In Evolution Choice 1 (Turn 5), picked the instant-death Easter egg [B. Lounge by a Volcanic Hot Spring for the Winter]."
    ],
    [
      "暗夜里的移动灯牌",
      "Neon Sign in the Dark"
    ],
    [
      "第 2 次演化抉择（第 11 回合）选择即死彩蛋【A. 吻部粘满发光苔藓夜间照明】。",
      "In Evolution Choice 2 (Turn 11), picked the instant-death Easter egg [A. Coat the Snout in Glowing Moss for Night Lighting]."
    ],
    [
      "三叠纪热气球",
      "Triassic Hot-Air Balloon"
    ],
    [
      "第 3 次演化抉择（第 16 回合）选择即死彩蛋【C. 全身充气浮空随风漂流】。",
      "In Evolution Choice 3 (Turn 16), picked the instant-death Easter egg [C. Inflate the Body and Drift on the Wind]."
    ],
    [
      "三叠纪杜鹃的惨痛教训",
      "The Triassic Cuckoo's Bitter Lesson"
    ],
    [
      "第 4 次演化抉择（第 20 回合）选择即死彩蛋【C. 把卵塞进波斯特鳄巢里蹭暖气】。",
      "In Evolution Choice 4 (Turn 20), picked the instant-death Easter egg [C. Slip Eggs into a Postosuchus Nest for Free Heat]."
    ],
    [
      "硬蜱的长期移动血包",
      "Walking Blood Bank for Ticks"
    ],
    [
      "被三叠纪硬蜱锁定吸血后未及时执行「自我清洁」，最终被吸血拿走最后一击。",
      "Latched onto by a Triassic Hard Tick without using Self-Grooming in time, and bled out to the final drop."
    ],
    [
      "寒夜里的冰凉剪影",
      "A Cold Silhouette in the Night"
    ],
    [
      "第 1 次抉择选择【A. 大型惯性恒温】后，在常规黑夜低温损耗中血量归零。",
      "After choosing [A. Large-Bodied Inertial Homeothermy] in Choice 1, HP dropped to 0 from routine nighttime cold drain."
    ],
    [
      "火山寒潮下的失温标本",
      "Frozen Specimen of the Volcanic Cold Snap"
    ],
    [
      "在第 22 回合及以后的中大西洋岩浆省寒潮或冰冷溪水损耗中血量归零。",
      "HP dropped to 0 on Turn 22 or later from the Central Atlantic Magmatic Province cold snap or icy stream drain."
    ],
    [
      "正午阴影下的猎物",
      "Prey Under the Midday Shadow"
    ],
    [
      "白昼回合未处于地穴蛰伏状态，遭波斯特鳄或腔骨龙直接捕食致死。",
      "Caught outside burrow torpor during a daytime turn and killed directly by Postosuchus or Coelophysis."
    ],
    [
      "在白昼回合与犬颌兽、波斯特鳄或腔骨龙的种间竞争中血量归零。",
      "HP dropped to 0 in daytime Interspecific Competition against Cynognathus, Postosuchus, or Coelophysis."
    ],
    [
      "存活至第 30 回合结束，但未能完成 3 次夜间育幼（或暖巢繁殖未凑齐 3 代）。",
      "Survived to the end of Turn 30, but failed to complete 3 nighttime brooding cycles (or raise 3 generations via Warm-Nest Breeding)."
    ],
    [
      "截至第 19 回合结束，黑夜累计捕食次数不足 3 次。",
      "By the end of Turn 19, failed to reach 3 cumulative nighttime hunts."
    ],
    [
      "滚烫红岩上的铁板烧",
      "Sizzling on the Red Sandstone"
    ],
    [
      "第 1 次演化抉择（第 7 回合）选择即死彩蛋【C. 彻底退化四肢改走蛇形贴地滑行】。",
      "In Evolution Choice 1 (Turn 7), picked the instant-death Easter egg [C. Shed All Four Limbs for Serpentine Slithering]."
    ],
    [
      "硬核吃土选手",
      "Hardcore Rock Eater"
    ],
    [
      "第 2 次演化抉择（第 10 回合）选择即死彩蛋【A. 大口吞咽河滩鹅卵石充饥】。",
      "In Evolution Choice 2 (Turn 10), picked the instant-death Easter egg [A. Gulp Down River Pebbles to Fill the Stomach]."
    ],
    [
      "自带化石属性的活体雕像",
      "Living Statue, Pre-Fossilized"
    ],
    [
      "第 3 次演化抉择（第 15 回合）选择即死彩蛋【B. 全身骨骼彻底钙化为实心石柱】。",
      "In Evolution Choice 3 (Turn 15), picked the instant-death Easter egg [B. Calcify the Entire Skeleton into Solid Stone Pillars]."
    ],
    [
      "三叠纪烤肉派对",
      "Triassic Barbecue Party"
    ],
    [
      "第 4 次演化抉择（血线反超后）选择即死彩蛋【B. 迁去火山裂谷边缘烤火取暖】。",
      "In Evolution Choice 4 (after overtaking HP), picked the instant-death Easter egg [B. Move to a Volcanic Rift Edge to Warm Up by the Lava]."
    ],
    [
      "古螨的移动血站",
      "Mobile Blood Station for Mites"
    ],
    [
      "被三叠纪古螨锁定吸血后未及时执行「自我清洁」，最终被吸血拿走最后一击。",
      "Latched onto by a Triassic Mite without using Self-Grooming in time, and bled out to the final drop."
    ],
    [
      "没穿羽衣硬扛火山冬",
      "Braving the Volcanic Winter Without Feathers"
    ],
    [
      "在晚三叠世火山寒潮或重型构型寒凉消耗中血量归零。",
      "HP dropped to 0 during the Late Triassic volcanic cold snap or from cold-weather exhaustion in a heavy build."
    ],
    [
      "截至第 21 回合结束，未能达成连续 3 回合血量严格高于波斯特鳄的目标。",
      "By the end of Turn 21, failed to maintain strictly higher HP than Postosuchus for 3 consecutive turns."
    ],
    [
      "存活至第 28 回合结束，但未能迫使波斯特鳄耗尽羊膜卵并将其压至 3 血及以下。",
      "Survived to the end of Turn 28, but failed to force Postosuchus to expend its Amniotic Egg and drive it to 3 HP or below."
    ],
    [
      "第 6 回合及以后在与波斯特鳄的种间竞争交锋中血量归零。",
      "HP dropped to 0 in Interspecific Competition against Postosuchus on Turn 6 or later."
    ],
    [
      "截至第 8 回合结束，既未击败犬颌兽，累计捕食次数又不足 4 次。",
      "By the end of Turn 8, neither defeated Cynognathus nor reached 4 cumulative hunts."
    ],
    [
      "开局就找前辈单挑",
      "Picking a Fight with a Veteran at Turn One"
    ],
    [
      "第 1 至 5 回合与犬颌兽种间竞争并因此血量归零。",
      "HP dropped to 0 in Interspecific Competition against Cynognathus during Turns 1 to 5."
    ],
    [
      "大型变温掠食者进入低温迟滞；未具内温保温者回合末受寒损",
      "Large ectothermic predators grow sluggish in the cold; species without endothermic insulation take cold damage at turn end"
    ],
    [
      "第七关：三叠纪河谷 · 合弓纲线",
      "Stage 7: Triassic River Valley · Synapsida Line"
    ],
    [
      "第 1 次抉择（第 5 回合）· 体表与体温策略",
      "Choice 1 (Turn 5) · Coat & Thermoregulation Strategy"
    ],
    [
      "正史选【C. 致密毛发与内温】（B 为即死彩蛋）。",
      "Historical choice: [C. Dense Fur & Endothermy] (B is an instant-death Easter egg)."
    ],
    [
      "第 2 次抉择（第 11 回合）· 感官与颌骨改造",
      "Choice 2 (Turn 11) · Sensory & Jaw Remodeling"
    ],
    [
      "正史选【C. 三听小骨中耳】（A 为即死彩蛋）。",
      "Historical choice: [C. Three-Ossicle Middle Ear] (A is an instant-death Easter egg)."
    ],
    [
      "第 3 次抉择（第 16 回合）· 运动与呼吸升级",
      "Choice 3 (Turn 16) · Locomotion & Respiration Upgrade"
    ],
    [
      "正史选【A. 肌肉膈膜与直立轻躯】（C 为即死彩蛋）。",
      "Historical choice: [A. Muscular Diaphragm & Light Erect Frame] (C is an instant-death Easter egg)."
    ],
    [
      "第 4 次抉择（第 20 回合）· 繁衍与幼体革新",
      "Choice 4 (Turn 20) · Reproduction & Offspring Innovation"
    ],
    [
      "正史选【B. 泌乳育幼与亲代守巢】（C 为即死彩蛋）。",
      "Historical choice: [B. Lactation & Parental Nest Guarding] (C is an instant-death Easter egg)."
    ],
    [
      "前期（R1–R6）：稳步捕食 3 次立足河谷，注意及时自我清洁避开硬蜱持续吸血。\n中期（R7–R19）：开启昼夜交替后，每逢破晓天明可选择地穴蛰伏直接避开今日波斯特鳄的白昼巡猎，黑夜捕食三叠纪古蟋蟀累计 3 次并适时繁殖。\n后期（R20–R30）：在黑夜窗口中完成 3 次夜间育幼（次日破晓选择地穴蛰伏即可护住幼体），熬过中大西洋岩浆省寒潮至第 30 回合即可与腔骨龙达成错峰共存并解锁第八关哺乳线。",
      "Early Game (R1–R6): Steadily complete 3 hunts to establish a foothold in the valley, and use Self-Grooming promptly to stop Triassic Hard Ticks from draining your blood.\nMid Game (R7–R19): Once the day-night cycle begins, choose Burrow Torpor at each dawn to sidestep Postosuchus's daytime patrols, hunt Triassic Crickets at night until you reach 3 cumulative nighttime hunts, and breed when safe.\nLate Game (R20–R30): Complete 3 nighttime brooding cycles during night windows (choosing Burrow Torpor the following dawn protects the young), endure the Central Atlantic Magmatic Province cold snap through Turn 30 to achieve niche-partitioned coexistence with Coelophysis, and unlock Stage 8's Mammal Line."
    ],
    [
      "正史路线（C内温 + C三听小骨 + A膈膜 + B泌乳）配合破晓入穴蛰伏与夜间育幼护航，1,000 局模拟胜率约 92.4%（全程不用羊膜卵约 79.3%）；白昼不蛰伏将遭 100% 巡猎锁定，任意即死彩蛋选项胜率为 0%。",
      "Historical path (C Endothermy + C Three-Ossicle Ear + A Diaphragm + B Lactation) paired with dawn burrow torpor and protected nighttime brooding yields ~92.4% win rate across 1,000 simulations (~79.3% without using Amniotic Egg); skipping daytime torpor triggers 100% patrol lock-on, and any instant-death Easter egg has a 0% win rate."
    ],
    [
      "单错路线：Q1=A【巨躯寒兽】约 23.6%、Q2=B【热瞳夜猎兽】约 30.7%、Q3=B【冰溪蹼兽】约 30.8%、Q4=A【暖巢掘兽】约 37.3%；多错路线：双错【热目巨步兽】约 22.6%–25.4%、三错及全错【逆流混元兽】约 27.1%–33.1%（均触发演化奇迹并收录日志，不解锁侏罗纪）。",
      "Single-deviation paths: Q1=A [Giant Frostbeast] ~23.6%, Q2=B [Heat-Eyed Nightstalker] ~30.7%, Q3=B [Ice-Stream Webfoot] ~30.8%, Q4=A [Warm-Nest Burrower] ~37.3%; Multi-deviation paths: 2 deviations [Heat-Eyed Strider] ~22.6%–25.4%, 3+ deviations [Countercurrent Chimera] ~27.1%–33.1% (all trigger an Evolutionary Miracle and are recorded in the Evo Ledger, but do not unlock the Jurassic)."
    ],
    [
      "第七关：三叠纪河谷 · 蜥形纲线",
      "Stage 7: Triassic River Valley · Sauropsida Line"
    ],
    [
      "第 1 次抉择（第 7 回合）· 步态与骨盆重塑",
      "Choice 1 (Turn 7) · Gait & Pelvic Remodeling"
    ],
    [
      "正史选【B. 穿孔髋臼与双足直立】（C 为即死彩蛋）。",
      "Historical choice: [B. Perforate Acetabulum & Upright Bipedalism] (C is an instant-death Easter egg)."
    ],
    [
      "第 2 次抉择（第 10 回合）· 齿列与摄食策略",
      "Choice 2 (Turn 10) · Dentition & Feeding Strategy"
    ],
    [
      "正史选【C. 杂食齿列与弹性食谱】（A 为即死彩蛋）。",
      "Historical choice: [C. Omnivorous Dentition & Flexible Diet] (A is an instant-death Easter egg)."
    ],
    [
      "第 3 次抉择（第 15 回合）· 骨骼与耐力进阶",
      "Choice 3 (Turn 15) · Skeletal & Endurance Advancement"
    ],
    [
      "正史选【A. 中空含气骨骼】（B 为即死彩蛋）。",
      "Historical choice: [A. Hollow Pneumatic Bones] (B is an instant-death Easter egg)."
    ],
    [
      "第 4 次抉择（血线反超后）· 体表与机动定型",
      "Choice 4 (After HP Overtake) · Integument & Mobility Specialization"
    ],
    [
      "正史选【C. 原始丝状羽与高速奔袭】（B 为即死彩蛋）。",
      "Historical choice: [C. Filamentous Protofeathers & High-Speed Pursuit] (B is an instant-death Easter egg)."
    ],
    [
      "前期（R1–R8）：稳步捕食 4 次站稳脚跟，避免过早与犬颌兽或刚登场的波斯特鳄硬拼。\n中期（R9–R20）：卡尼期暴雨期间活用始盗龙的啃食植物功能，在第 13 回合雨歇时保持血量 ≥ 4 点；进入干凉季风后波斯特鳄每隔 2 回合会主动竞争压制你的血线，单靠被动回血较难反超，需趁血量充裕时主动竞争压血以达成连续 3 回合反超。\n后期（R20–R28）：演化为腔骨龙抵御寒潮并借进食高代谢续航，以标准六面骰主动向波斯特鳄发起种间竞争，逼迫其耗尽全局唯一一次羊膜卵并将其压至 3 血及以下，即可逼退波斯特鳄通关并解锁第八关恐龙线。",
      "Early Game (R1–R8): Steadily complete 4 hunts to secure your footing, avoiding premature brawls with Cynognathus or the newly arrived Postosuchus.\nMid Game (R9–R20): During the Carnian rains, make good use of Eoraptor's plant-browsing ability so your HP stays ≥ 4 when the rains subside on Turn 13; once the dry, cool monsoon returns, Postosuchus initiates competition every 2 turns to suppress your HP—passive healing alone rarely overtakes it, so initiate competition yourself when healthy to chip it down and stay ahead for 3 consecutive turns.\nLate Game (R20–R28): Evolve into Coelophysis to withstand the cold snap and sustain yourself via high-metabolism feeding, initiate standard d6 Interspecific Competition against Postosuchus to force out its sole Amniotic Egg of the run and push it to 3 HP or below, driving it off to clear the stage and unlock Stage 8's Dinosaur Line."
    ],
    [
      "正史路线（B双足 + C杂食 + A含气骨 + C丝状羽）结合中期主动竞争压血反超与终局逼退，1,000 局模拟胜率约 80.5%（不用羊膜卵约 76.0%；若中期消极无脑回血不竞争则降至约 61.8%）；任意即死彩蛋选项胜率为 0%。",
      "Historical path (B Bipedalism + C Omnivory + A Pneumatic Bones + C Protofeathers) combined with proactive mid-game competition and endgame pushback yields ~80.5% win rate across 1,000 simulations (~76.0% without Amniotic Egg; dropping to ~61.8% if playing passively with healing only in mid-game); any instant-death Easter egg has a 0% win rate."
    ],
    [
      "单错路线：Q1=A【重步直立龙】约 37.0%、Q2=B【锯齿暴盗龙】约 39.5%、Q3=C【重甲奔袭龙】约 41.0%、Q4=A【铁颅霜龙】约 39.4%；多错路线：双错【铁甲重颌龙】约 27.4%–41.0%、三错及全错【逆潮异骨龙】约 29.6%–31.8%（均触发演化奇迹并收录日志，不解锁侏罗纪）。",
      "Single-deviation paths: Q1=A [Pillar-Stride Archosaur] ~37.0%, Q2=B [Serrated Ripper] ~39.5%, Q3=C [Armored Sprinter] ~41.0%, Q4=A [Iron-Skull Frostdrake] ~39.4%; Multi-deviation paths: 2 deviations [Ironclad Heavyjaw] ~27.4%–41.0%, 3+ deviations [Tidebreaker Maverick] ~29.6%–31.8% (all trigger an Evolutionary Miracle and are recorded in the Evo Ledger, but do not unlock the Jurassic)."
    ],
    [
      "三叠纪合弓纲线 演化彩蛋",
      "Triassic Synapsida Line · Evolutionary Easter Egg"
    ],
    [
      "三叠纪蜥形纲线 演化彩蛋",
      "Triassic Sauropsida Line · Evolutionary Easter Egg"
    ],
    [
      "重温三叠纪（挑战正史）",
      "Replay the Triassic (Challenge Historical Path)"
    ],
    [
      "☁️ 河谷远方的天际聚拢起厚重积雨云，干燥的空气渐渐变得闷热潮湿。",
      "☁️ Towering thunderheads gather on the valley's distant horizon as the dry air turns heavy and stiflingly humid."
    ],
    [
      "缺乏保暖绒毛在霜雪中持续失温",
      "Without insulating fur, body heat keeps bleeding away in the frost and snow"
    ],
    [
      "火山灰雾遮蔽微光与温差，热瞳陷入盲区遭暗处惊扰",
      "Volcanic ash-mist obscures faint light and thermal contrast, blinding heat-sensing eyes to ambush in the dark"
    ],
    [
      "冰冷酸化溪水带来持续寒湿损耗",
      "Icy, acidified streams inflict relentless cold-and-damp drain"
    ],
    [
      "裸露鳞片在火山寒潮中流失体温",
      "Bare scales lose body heat rapidly in the volcanic cold snap"
    ],
    [
      "沉重四足在霜雪拉锯中体能透支",
      "Heavy quadrupedal limbs burn through stamina in the snowbound war of attrition"
    ],
    [
      "厚重皮内骨甲加重严寒呼吸负担",
      "Thick dermal armor weighs down your breathing in the bitter cold"
    ],
    [
      "纯肉食在严寒波动期能量补给吃紧",
      "Strict carnivory strains your energy supply during cold-snap fluctuations"
    ],
    [
      "白昼掠食者",
      "Daytime Predator"
    ],
    [
      "地穴蛰伏（避开今日白昼巡猎）",
      "Burrow Torpor (Avoid today's daytime patrol)"
    ],
    [
      "走出洞穴（直面今日白昼）",
      "Leave the Burrow (Face the daylight)"
    ],
    [
      "破晓入穴",
      "Dawn Burrow Retreat"
    ],
    [
      "🕳️ 破晓天明，你悄悄退回温暖的地下洞穴蛰伏休整。",
      "🕳️ As dawn breaks, you slip back into your warm underground burrow to rest in torpor."
    ],
    [
      "冷却1回合·即时+0.5",
      "1-turn CD · +0.5 now"
    ],
    [
      "依托腐殖土暖巢繁殖：当回合立刻回复 0.5 点血量，下回合再回复 2 点血量，并在后期尝试育成新一代后代。",
      "Breed in a warm humus mound: immediately recover 0.5 HP this turn, recover another 2 HP next turn, and attempt to raise a new generation in the late game."
    ],
    [
      "🕳️ 你留在温暖的地下洞穴休整，避开了下个白昼的正面冲突。",
      "🕳️ You remain inside your warm underground burrow to rest, sidestepping tomorrow's daytime confrontation."
    ],
    [
      "暖巢繁殖",
      "Warm-Nest Breeding"
    ],
    [
      "啃食存活的陆生植物回复 0.5 点血量并重置饥饿计数。",
      "Browse on living land plants to recover 0.5 HP and reset your hunger counter."
    ],
    [
      "放弃本回合捕食并锁定目标，下回合对其捕食造成 3 点不可防御伤害且自身回血 +2（冷却 1 回合）。",
      "Forgo hunting this turn to lock onto a target; next turn's strike deals 3 unblockable damage and heals you +2 HP (1-turn cooldown)."
    ],
    [
      "对手",
      "Rival"
    ],
    [
      "生态观察 体型与咬合力差异",
      "Ecological Note · Size & Bite-Force Gap"
    ],
    [
      "犬颌兽的颌肌爆发与领地反扑",
      "Cynognathus's Jaw-Muscle Burst & Territorial Counterstrike"
    ],
    [
      "正午日照下的大型主龙压迫",
      "Midday Dominance of Large Archosaurs"
    ],
    [
      "在夜间哺乳守巢期间，小型哺乳形类会将活动收缩至温暖的地穴巢室内，心率与非必要肌肉消耗同步下调，转而调动体内储备维持母体与幼崽的基础代谢，从而免去了当晚外出觅食的即时饥饿压力。",
      "During nighttime nursing and nest-guarding, small mammaliaforms restrict their activity to warm underground burrows, lowering heart rate and non-essential muscle output while drawing on body reserves to sustain mother and young—sparing them the immediate hunger penalty of skipping a night's foraging."
    ],
    [
      "🌟 你已连续 3 回合血量压过波斯特鳄！河谷的掌控权天平已开始倾斜。",
      "🌟 You have outmatched Postosuchus in HP for 3 consecutive turns! Control of the valley is tipping in your favor."
    ],
    [
      "完成三叠纪合弓纲正史暗夜共存通关可永久记录哺乳形类奠基特征。",
      "Clear the Triassic Synapsida historical nocturnal-coexistence path to permanently record founding mammaliaform traits."
    ],
    [
      "完成三叠纪蜥形纲正史逼退波斯特鳄通关可永久记录早期恐龙奠基特征。",
      "Clear the Triassic Sauropsida historical Postosuchus-pushback path to permanently record founding early-dinosaur traits."
    ],
    [
      "警觉的穴居小型犬齿兽，遭遇捕食时容易迅速钻穴避伤",
      "An alert burrowing small cynodont that darts quickly into holes to evade attacks"
    ],
    [
      "演化出绒毛与穴居习性的夜间小兽，警觉灵活且能稳健熬过暴雨与寒潮",
      "A nocturnal little beast with fur and burrowing habits—alert, agile, and able to weather both downpours and cold snaps"
    ],
    [
      "回到第一次演化抉择（第 7 回合）",
      "Return to Evolution Choice 1 (Turn 7)"
    ],
    [
      "第一次演化抉择 第 7 回合",
      "Evolution Choice 1 · Turn 7"
    ],
    [
      "刚踏入河谷的波斯特鳄已经让你领教了重装步态的压迫力，传统贴地爬行的姿态在抢食与周旋中捉襟见肘。你决定如何改造四肢与骨盆构型？",
      "The newly arrived Postosuchus has already given you a taste of its heavy-armored stride, and a traditional sprawling posture leaves you outmatched in every scramble for food and turf. How will you reshape your limbs and pelvis?"
    ],
    [
      "髋臼向下偏转覆盖股骨头，将四肢垂直收拢至躯干下方并加粗腿骨，形成厚重稳固的四足支撑架。",
      "Angle the hip socket downward over the femoral head, pulling all four legs straight beneath the torso and thickening the limb bones into a heavy, stable quadrupedal frame."
    ],
    [
      "下盘稳重，遭遇波斯特鳄领地压迫时战损更轻",
      "Low, steady stance softens losses when Postosuchus presses for territory"
    ],
    [
      "沉重四足缺少双足追猎的灵巧节奏，后期长途拉锯能耗偏高",
      "Heavy four-legged gait lacks bipedal agility and burns more stamina in late-game attrition"
    ],
    [
      "垂直收拢于躯干下方的粗壮四足，让你在面对波斯特鳄主动挑起的领地摩擦时站得更稳，能够顺势卸去一部分正面冲击。\n\n但厚重的四足步态终究不如双足轻巧灵动，追猎失手后难以迅速变向补追；一旦后期气候转冷，这套与波斯特鳄趋同的重型构型也会在持续拉锯中显露出体能负担。",
      "Stout legs tucked vertically beneath your torso let you stand your ground when Postosuchus initiates territorial clashes, absorbing part of the frontal shock.\n\nYet a heavy quadrupedal stride can never match the nimble snap of bipedal pursuit: once a lunge misses, pivoting for a follow-up strike is slow. And when the late-stage chill sets in, this heavyweight build—converging right onto Postosuchus's own design—begins to show its stamina cost."
    ],
    [
      "遭遇强敌主动竞争时可减轻损伤；但缺少双足追猎的连贯补中能力，后期寒凉环境中容易出现体能透支。",
      "Reduces damage taken when strong rivals initiate competition, but lacks bipedal follow-up accuracy and suffers stamina drain in late-game cold."
    ],
    [
      "以波斯特鳄为代表的劳氏鳄类演化出了独特的柱状直立四足步态，在中晚三叠世占据优势，但与顶级霸主路线完全重叠的支系在晚三叠世面临同一套淘汰压力。",
      "Rauisuchians such as Postosuchus evolved a distinctive pillar-erect quadrupedal stance that dominated the Middle and Late Triassic, but lineages overlapping head-on with the apex ruler faced the very same extinction pressures at the period's end."
    ],
    [
      "骨盆髋臼演化为贯通孔洞，股骨头向内折曲并垂直嵌入其中，解放前肢并转为以长尾平衡的双足奔跑。",
      "Open the hip socket into a perforate acetabulum, turn the femoral head inward to lock vertically inside it, free the forelimbs, and shift to tail-balanced bipedal running."
    ],
    [
      "步伐灵活可减轻竞争战损，河谷追猎失手后更易迅速补中",
      "Nimble footwork softens competition losses and makes follow-up strikes easier after a missed hunt"
    ],
    [
      "双足轻躯重心偏高，中前期主动硬拼若掷骰落败反震更明显",
      "High-centered bipedal frame takes heavier recoil if an early or mid-game competition roll goes badly"
    ],
    [
      "贯通开放的穿孔髋臼与向内折曲的股骨头彻底解放了你的前肢与步幅。面对波斯特鳄的领地施压，轻捷的闪避步伐能替你化去一部分冲击；在河谷追猎食草动物时，即便一时扑空，顺畅的加速步态也能让你在紧接着的追击里稳稳咬住目标。\n\n作为权衡，重心偏高的双足轻躯在尚未完全成型前并不适合硬碰硬——若你在中前期主动挑起正面冲突却落于下风，承受的反震也会格外吃重。",
      "An open, perforate acetabulum paired with an in-turned femoral head liberates your forelimbs and opens your stride. When Postosuchus presses its territorial claim, agile sidesteps bleed off part of the blow; when chasing herbivores across the valley, even a missed lunge flows smoothly into a rapid follow-up bite.\n\nAs a trade-off, a light, high-centered bipedal frame is not yet built for slugfests—if you provoke a head-on clash in the early or mid game and lose the roll, the recoil hits noticeably harder."
    ],
    [
      "遭遇竞争时可减轻损伤，追猎失手后更易迅速补中；但中前期主动竞争落败时会承受更重的反震。",
      "Reduces competition damage and improves follow-up hits after missed hunts, but suffers heavier recoil when losing self-initiated competition in the early and mid game."
    ],
    [
      "彻底退化四肢改走蛇形贴地滑行",
      "Shed All Four Limbs for Serpentine Slithering"
    ],
    [
      "既然四足太笨重、双足又费关节，不如干脆把四条腿全退化掉，贴着红砂岩地面扭动前行。",
      "If four legs are too clunky and two legs are hard on the joints, why not ditch all four limbs altogether and wriggle across the red sandstone on your belly?"
    ],
    [
      "省去四肢骨骼与关节发育能耗，身形低矮贴近地表",
      "Saves energy on limb bones and joints, keeping your profile flat to the ground"
    ],
    [
      "失去四肢后在滚烫开阔的红岩河谷里既追不上猎物又难脱身",
      "Without legs, you can neither catch prey nor escape across the baking open red-rock valley"
    ],
    [
      "你果断舍弃了辛苦演化上亿年的四肢，像一根细长绳索贴着盘古大陆的红砂岩扭动出发。\n\n正午炙热的砂岩迅速把你的肚皮烫得滋滋作响，还没来得及扭进阴凉灌木丛，路过的波斯特鳄便顺口把你当成了一根会动的辣条。",
      "You boldly discard limbs a hundred million years in the making and set off wriggling like a slender rope across Pangaea's red sandstone.\n\nThe midday rock sizzles your belly in seconds, and before you can squirm into the shade of a shrub, a passing Postosuchus casually snaps you up like a wriggling spicy noodle."
    ],
    [
      "古生物科普 无肢化演化需要什么前提？",
      "Paleontology Note · What Does Limblessness Require?"
    ],
    [
      "蛇类与无足蜥蜴之所以能演化出无肢体态，大多起步于长期穴居或茂密草丛中的隐蔽生活，并伴随高度特化的腹鳞抓地与毒液或绞杀机制，而非在开阔炽热的河谷里裸奔。",
      "Snakes and legless lizards evolved limbless bodies largely through long periods of burrowing or sheltering in dense undergrowth, paired with specialized belly scales for traction and venom or constriction—not by streaking across sun-baked open valleys."
    ],
    [
      "持续暴雨刚冲垮了干热河谷，水龙兽与喙头龙在泥泽里接连衰退，猎物分布急剧洗牌。面对动荡的食物网，你决定如何调整自己的齿列与摄食方式？",
      "Relentless downpours have swamped the parched valley; Lystrosaurus and Hyperodapedon are faltering in the mire, and prey distribution has been upended. Facing a shaken food web, how will you adapt your teeth and diet?"
    ],
    [
      "大口吞咽河滩鹅卵石充饥",
      "Gulp Down River Pebbles to Fill the Stomach"
    ],
    [
      "既然暴雨冲走了那么多猎物，干脆趴在河滩上吞一肚子光滑圆润的鹅卵石把胃填满，先骗过饥饿感再说。",
      "Since the rains washed away so much prey, why not lie on the gravel bar and swallow a bellyful of smooth river pebbles to fool your hunger for now?"
    ],
    [
      "河滩鹅卵石随处可见，能立刻消除胃部空虚感",
      "River pebbles are everywhere and silence an empty stomach on the spot"
    ],
    [
      "岩石不含任何可消化养分，沉重胃石还会坠垮你的行动能力",
      "Rock holds zero digestible nutrients, and a gutful of stones anchors you in place"
    ],
    [
      "暴雨里抓不到猎物，你索性趴在河滩上咔哧咔哧吞了一肚子圆润的鹅卵石，摸着沉甸甸的肚皮倍感踏实。\n\n可惜石头不仅一点热量都没有，还把你坠得一步也迈不动，很快便在营养彻底断绝中化作了自带胃石的完整标本。",
      "Unable to catch prey in the storm, you stretch out on the riverbank and crunch down a bellyful of smooth pebbles, patting your heavy gut with deep satisfaction.\n\nSadly, stones contain not a single calorie—and they weigh you down so badly you can't take another step, starving into a remarkably complete specimen complete with its own gastroliths."
    ],
    [
      "古生物科普 恐龙真的会吞石头吗？",
      "Paleontology Note · Did Dinosaurs Really Swallow Stones?"
    ],
    [
      "部分植食恐龙和现代鸟类确实会吞咽少量胃石帮助在肌胃中研磨坚硬植物纤维，但胃石只是研磨工具，本身不提供任何能量，绝不能当饭吃。",
      "Some herbivorous dinosaurs and modern birds do swallow small numbers of gastroliths to grind tough plant fibers in the gizzard, but those stones are strictly grinding tools—they provide zero energy and can never replace food."
    ],
    [
      "将全口牙齿打磨为向后弯曲的扁平锯齿刃，强化单次撕咬切割肌肉的效率，专注猎杀活动脊椎动物。",
      "Hone every tooth into a recurved, flattened serrated blade, maximizing flesh-shearing power to focus exclusively on active vertebrate prey."
    ],
    [
      "捕食食草动物命中伤害提升，残血搏杀时爆发回复更足",
      "Higher damage when hunting herbivores, plus stronger burst healing when striking at low HP"
    ],
    [
      "纯肉食特化无法啃食植物，暴雨与猎物波动期缺少食源缓冲",
      "Strict carnivory cannot browse plants, leaving no dietary buffer during storms and prey shortages"
    ],
    [
      "满口向后弯曲的扁平锯齿刃把你的撕咬打磨得愈发凌厉——每次成功扑住食草动物都能撕开更深的伤口；每当你体况低迷、孤注一掷捕猎得手时，高蛋白肉食带来的元气回补也格外充沛。\n\n只是纯肉食齿列彻底放弃了消化植物的可能，在暴雨冲垮食草族群的荒年里，一旦猎物稀缺便少了退路，必须精打细算守住河谷上的每一份活食。",
      "A full jaw of recurved, flattened serrated blades sharpens your bite to lethal efficiency—every successful lunge tears deeper into herbivores, and whenever you fight back from low HP and land a kill, the protein-rich meal restores an extra surge of vitality.\n\nYet pure flesh-shearing teeth close the door on plant food. In lean seasons when downpours decimate herbivore herds, you have no fallback and must ration every living target in the valley with care."
    ],
    [
      "捕食命中造成更重创伤，低体况下成功捕食回血更足；但无法采食植物缓冲猎物荒年。",
      "Hunts deal heavier damage and heal more when at low HP, but you cannot browse plants to buffer prey shortages."
    ],
    [
      "完全依赖肉食的掠食者在猎物充沛时效率出众，但在卡尼期暴雨等生态动荡期，猎物一旦断档便会立刻陷入与大型对手正面抢食的困境。",
      "Obligate carnivores excel when prey is abundant, but during ecological upheavals like the Carnian rains, any gap in herbivore numbers forces them straight into head-on food fights with larger rivals."
    ],
    [
      "拓展采食植物的弹性食源，猎物稀缺时可随时啃叶解饥",
      "Unlocks plant browsing as a flexible food source, letting you nip leaves whenever prey runs scarce"
    ],
    [
      "齿列兼顾两头缺少纯肉食额外爆发，采食植物单次回血较温和",
      "Split-purpose dentition lacks a pure carnivore's burst damage, and plant browsing heals modestly"
    ],
    [
      "你跨出了早期恐龙辐射的关键一步，以始盗龙之姿步入雨后林地。前排锯齿让你依旧能灵活追猎食草动物，后排新生的叶状颊齿则赋予了你啃食松柏、苏铁与真蕨嫩叶的能力——纵使暴雨冲散了猎物，满谷疯长的植被也能随时替你垫肚回气。\n\n作为权衡，兼顾荤素的齿列少了纯裂肉齿那般凌厉的撕咬加成，单靠啃食植物换来的体力回复也相对温和。",
      "You take a defining step in early dinosaur radiation, stepping into the rain-soaked woodlands as Eoraptor. Serrated front teeth still let you chase down herbivores, while newly evolved leaf-shaped cheek teeth let you browse tender shoots of conifers, cycads, and true ferns—so even when storms scatter your prey, the lush valley canopy keeps you fed.\n\nThe trade-off is gentler bite power than pure flesh-shearing teeth, and a more modest recovery from plant meals alone."
    ],
    [
      "演化为始盗龙，可采食河谷存活植物稳步恢复体况并缓解饥饿；无纯肉食额外杀伤加成。",
      "Evolve into Eoraptor, able to browse living valley plants to recover steadily and ease hunger; lacks pure-carnivore bonus damage."
    ],
    [
      "卡尼期暴雨退去，干凉季风重回大陆，方才与波斯特鳄的河谷摩擦让你切身感到耐力吃紧。为了在接下来的长期角逐中蓄积优势，你决定如何改造骨骼？",
      "The Carnian rains retreat and dry, cool monsoons reclaim the continent. Your recent clashes with Postosuchus have exposed how quickly your stamina runs thin. To build an edge for the long contest ahead, how will you remodel your skeleton?"
    ],
    [
      "四肢长骨与脊椎内部演化出蜂窝状中空气腔，直接与肺部气囊系统相连，在减轻骨架重量的同时提升氧气输送与耐力。",
      "Hollow out honeycomb air chambers inside your long bones and vertebrae, linking them directly to pulmonary air sacs to cut skeletal weight while boosting oxygen delivery and endurance."
    ],
    [
      "进食后体况偏低时有机会借助高效代谢获得额外恢复",
      "Feeding while low on HP can trigger extra recovery through high-efficiency metabolism"
    ],
    [
      "轻量化中空骨骼在正面冲突惨败挨重击时抗冲击略弱",
      "Lightweight hollow bones absorb heavy blows poorly if you suffer a lopsided defeat in head-on competition"
    ],
    [
      "连通肺部气囊的蜂窝状中空气腔大幅卸去了骨架自重，让你的每一次呼吸都更加通透高效。每当你体况不算充裕却顺利进食后，旺盛顺畅的有氧代谢常能顺势多补上一口元气。\n\n但轻薄的管状骨壁也意味着你更怕悬殊惨败——若在正面领地冲突中被对手以悬殊气势压倒，撞击留下的暗伤也会更加明显。",
      "Honeycomb air cavities linked to your lung air sacs shed dead weight from your frame and make every breath cleaner and deeper. Whenever you eat while worn down, your brisk aerobic metabolism often sparks an extra burst of recovery.\n\nThin-walled tubular bones do have one vulnerability: if a rival crushes you by a wide margin in a head-on territorial clash, the blunt trauma cuts deeper."
    ],
    [
      "体况偏低时进食有机会借高效代谢获得额外恢复；但正面竞争悬殊落败时会承受额外撞击伤。",
      "Feeding at low HP can grant extra metabolic recovery, but lopsided defeats in head-on competition inflict extra impact damage."
    ],
    [
      "全身骨骼彻底钙化为实心石柱",
      "Calcify the Entire Skeleton into Solid Stone Pillars"
    ],
    [
      "既然正面竞争容易受伤，不如把全身长骨与脊椎全部填成毫无空隙的实心致密岩柱，追求绝对抗压硬度。",
      "If head-on fights hurt so much, why not pack every long bone and vertebra solid with zero hollow space—pure dense rock for absolute crush resistance?"
    ],
    [
      "骨架硬度大幅提升，仿佛在体内铸造了一副岩石铠甲",
      "Skeletal hardness skyrockets, like forging a suit of stone armor inside your own body"
    ],
    [
      "体重瞬间暴增数倍，四肢肌肉根本无力抬起这具沉重身躯",
      "Body weight multiplies overnight; your leg muscles cannot even lift your own bulk"
    ],
    [
      "你一咬牙把全身骨骼长成了实心致密的大理石质感，安全感瞬间拉满——直到你试图迈出第一步，才发现双腿完全被自己的体重钉死在了原地。\n\n你甚至不用等两亿年成岩作用，当场就提前完成了化石化进程。",
      "Gritting your teeth, you turn every bone in your body into solid, dense marble. You feel invincible—right up until you try to take a single step and discover your own weight has bolted you to the ground.\n\nWhy wait 200 million years for lithification when you can fossilize on the spot?"
    ],
    [
      "生物力学科普 骨骼越重越结实吗？",
      "Biomechanics Note · Are Heavier Bones Stronger?"
    ],
    [
      "工程力学与动物解剖学都表明，同等质量下中空管状结构比实心柱更能抵抗弯曲与扭转应力；早期兽脚类恐龙与鸟类正是靠中空含气骨实现轻量化与高强度的统一。",
      "Both structural engineering and animal anatomy show that, for the same mass, a hollow tube resists bending and torsion far better than a solid rod. Early theropods and birds achieved both lightness and strength through hollow pneumatic bones."
    ],
    [
      "受到捕食或种间竞争伤害时有机会减轻战损",
      "Grants a chance to reduce damage taken from predation or Interspecific Competition"
    ],
    [
      "沉重装甲增加行动与换气负担，缺少轻骨进食续航",
      "Heavy armor burdens movement and breathing, and lacks hollow-bone feeding sustain"
    ],
    [
      "真皮层沿脊背骨化出连片坚硬鳞甲，替你护住了最易受创的躯干要害——今后每当卷入种间竞争或外敌摩擦，这副硬壳常能替你挡下不少锋芒。\n\n只是披挂重甲也就告别了中空轻骨的高效有氧续航，在后期气候骤冷的长期拉锯里，沉重装甲还会不断加重你的呼吸与体力负担。",
      "Plates of bone ossify along your back inside the dermis, shielding your most vulnerable vitals—whenever you clash with rivals or fend off attacks, this rigid shell frequently turns aside the worst of the blow.\n\nWearing heavy armor means giving up the aerobic stamina of hollow bones, however, and as the late-game freeze sets in, every breath and stride under all that weight grows more taxing."
    ],
    [
      "受竞争或外敌攻击时有机会减伤；但无轻骨进食额外恢复，后期严寒拉锯中会承受负重消耗。",
      "Chance to reduce damage from competition or attacks, but lacks hollow-bone bonus recovery and suffers weight-induced drain in the late-game freeze."
    ],
    [
      "三叠纪的坚蜥类与部分伪鳄类通过全身骨甲强化防御，但沉重的装甲拖慢了长距离奔袭速度，也增加了骨骼维护与呼吸能耗。",
      "Triassic aetosaurs and some pseudosuchians relied on full-body osteoderms for defense, but heavy armor slowed long-range pursuit and raised the metabolic cost of both bone maintenance and breathing."
    ],
    [
      "灰霾初降：定型你的晚三叠世支系",
      "First Ashfall: Define Your Late Triassic Lineage"
    ],
    [
      "你的血量终于压过了波斯特鳄，河谷的天平开始倾斜；可就在此时，远方飘来的火山灰霾已经带来一阵刺骨寒意。面对即将到来的正面决战，你决定以哪项演化定型支系？",
      "Your HP has finally overtaken Postosuchus, tilting the balance of the valley—yet volcanic ash-haze drifting from afar already brings a bone-deep chill. With the final showdown looming, which trait will seal your lineage?"
    ],
    [
      "主动发起种间竞争占得上风时，能对对手造成更重创伤",
      "When you win a self-initiated Interspecific Competition roll, you inflict heavier damage on your rival"
    ],
    [
      "体表缺少保温覆盖物，火山寒潮中会持续承受低温损耗",
      "With no insulating coat, you suffer steady cold drain throughout the volcanic cold snap"
    ],
    [
      "增厚的颅顶骨壁与鼓胀的颌肌赋予了你凶悍的正面压迫力——今后主动向波斯特鳄发起领地冲击时，只要气势压过对方、打出漂亮攻势，就能把这头旧霸主撞得格外吃痛。\n\n但裸露的角质鳞片挡不住火山冬天的漫天霜雪，刺骨寒潮会持续带走你的体温与生机，逼迫你必须速战速决。",
      "Thickened skull roofs and bulging jaw muscles give you ferocious frontal presence—whenever you press a territorial charge against Postosuchus and seize the upper hand, your strike leaves the old monarch reeling.\n\nYet bare keratin scales cannot hold back the snows of a volcanic winter. Relentless cold bleeds away your warmth and vigor turn by turn, forcing you to end the fight fast."
    ],
    [
      "主动竞争掷出高点时对对手造成额外伤害；但无体表保温，终局火山寒潮期间持续承受低温损耗。",
      "Rolling high in self-initiated competition deals extra damage, but with no insulation you take ongoing cold drain throughout the endgame volcanic winter."
    ],
    [
      "缺乏体表隔热层的陆生掠食者在火山寒潮中会持续流失体温，单纯强化颅骨爆发力虽然在短促交锋中凶悍，却在持久严寒拉锯战里步步受制。",
      "Land predators lacking an insulating coat hemorrhage body heat during a volcanic winter; raw skull power is vicious in brief clashes, yet falters in a drawn-out freezing war of attrition."
    ],
    [
      "迁去火山裂谷边缘烤火取暖",
      "Move to a Volcanic Rift Edge to Warm Up by the Lava"
    ],
    [
      "既然飘着火山灰的天空越来越冷，不如干脆带着族群迁到正在冒红光的岩浆裂谷边搭窝，靠熔岩余温抵御寒潮。",
      "If ash-choked skies keep getting colder, why not march the whole pack to the glowing rim of an active magma rift and nest beside the lava for free heat?"
    ],
    [
      "无需改变体表结构，借助天然熔岩热源彻底告别寒冷",
      "No need to alter your skin—natural molten lava banishes the cold for good"
    ],
    [
      "裂谷边缘随时涌出有毒火山气体与炽热碎屑流",
      "The rift edge erupts unpredictably with toxic volcanic gas and searing pyroclastic flows"
    ],
    [
      "你带着族群浩浩荡荡迁到了中大西洋裂谷的熔岩岸边，正烤得暖意融融，脚下岩层突然裂开一道新缝。\n\n滚烫的火山碎屑流与高浓度二氧化硫瞬间吞没了整片营地，你以极具仪式感的方式温暖地告别了三叠纪。",
      "You lead your pack in grand procession to the glowing lava shore of the Central Atlantic rift. Just as everyone settles in to toast nicely, a fresh fissure splits open right beneath your feet.\n\nA roaring pyroclastic surge and choking sulfur dioxide swallow the camp in an instant, giving you a truly ceremonial—and very warm—farewell to the Triassic."
    ],
    [
      "地质学科普 中大西洋岩浆省有多致命？",
      "Geology Note · How Deadly Was the Central Atlantic Magmatic Province?"
    ],
    [
      "三叠纪末中大西洋岩浆省（CAMP）喷发面积超过一千万平方公里，不仅喷出巨量玄武岩熔岩，更释放了海量二氧化硫与二氧化碳，火山裂谷周边是彻底的生命禁区。",
      "At the end of the Triassic, the Central Atlantic Magmatic Province (CAMP) erupted across more than 10 million square kilometers, pouring out vast basalt floods alongside colossal volumes of sulfur dioxide and carbon dioxide—making the rift margins an absolute dead zone."
    ],
    [
      "体表角质鳞片分化出细密蓬松的原始丝状羽毛，在体表锁住温暖空气层，使你在严寒中依然维持轻盈双足奔袭。",
      "Differentiate keratin scales into dense, fluffy filamentous protofeathers that trap a warm layer of air against your skin, keeping your bipedal sprint light even in bitter cold."
    ],
    [
      "褪去【角质鳞片】并抵御寒潮，进食时获得稳定额外续航",
      "Sheds [Keratin Scales], resists the cold snap, and grants steady bonus sustain when feeding"
    ],
    [
      "高体温代谢开销上升，连续断粮时的饥饿扣血更重",
      "Higher metabolic upkeep makes consecutive turns without food drain more HP"
    ],
    [
      "你褪去了冰凉的【角质鳞片】，披上一层蓬松锁温的原始丝状羽衣，正式演化为敏捷的腔骨龙。凛冽的火山寒潮再也冻不僵你的脚步；在充沛体温与活跃代谢的支撑下，体况尚未满盈时，每一次进食都能带来更加稳健扎实的体力回复，助你在持久角逐中拖垮旧霸主。\n\n只是温暖活跃的羽衣躯体同样更依赖稳定进食——一旦连续断粮，饥饿带来的体力滑坡也会更加沉重。",
      "You shed your cold [Keratin Scales] and don a fluffy, heat-trapping coat of filamentous protofeathers, evolving into the agile Coelophysis. The biting volcanic cold can no longer stiffen your stride; backed by warm blood and an active metabolism, every meal eaten below full HP delivers steadier, heartier recovery to outlast the old ruler.\n\nThat warm, feathered engine does demand regular fuel—skip meals back-to-back, and starvation will pull your condition down faster."
    ],
    [
      "演化为腔骨龙，褪去【角质鳞片】并免疫火山寒潮，体况偏低时进食获得稳定额外恢复；但高代谢使连续断粮时饥饿更重。",
      "Evolve into Coelophysis: sheds [Keratin Scales], ignores the volcanic cold snap, and gains steady bonus healing when eating at low HP, but higher metabolism worsens consecutive hunger."
    ],
    [
      "古生物学研究指出，原始丝状羽毛早在三叠纪恐龙祖先体内便已出现，最初功能并非飞行而是保温。正是这层隔热羽衣，帮助早期恐龙扛过了三叠纪末的火山冬天。",
      "Paleontological research indicates that filamentous protofeathers first arose in Triassic dinosaur ancestors not for flight, but for insulation—an adaptive down coat that helped early dinosaurs survive the end-Triassic volcanic winter."
    ],
    [
      "早三叠世的犬颌兽已退出河谷，你同属主龙的庞大远亲波斯特鳄迈着稳健的直立四足踏入领地。它身披厚重骨甲，在早中三叠世拥有强盛的正面竞争压迫力。\n\n请先稳住阵脚、不要被它击倒，再决定你的下一步演化方向。",
      "The Early Triassic's Cynognathus has left the valley, and your massive fellow archosaur Postosuchus now strides into the territory on sturdy pillar-erect legs. Clad in heavy osteoderms, it wields formidable frontal pressure throughout the Early and Middle Triassic.\n\nSteady your footing first—survive its arrival before choosing your next evolutionary step."
    ],
    [
      "直面新霸主",
      "Face the New Ruler"
    ],
    [
      "气候异象预警 第 8 回合",
      "Climate Anomaly Warning · Turn 8"
    ],
    [
      "闷雷滚滚，干热河谷酝酿异常暴雨",
      "Low Thunder Rolls as Freak Rains Brew Over the Dry Valley"
    ],
    [
      "河谷上空聚起低垂的墨色云团，平日干燥滚烫的风忽然变得湿热黏腻。几阵急雨打湿了红砂岩，泥滩上的水龙兽焦躁地四处挪动，河道水位正在悄然攀升。\n\n一场席卷盘古内陆的大雨即将落下，请提前留意体况与周边食草动物的变化。",
      "Low, ink-dark clouds crowd the valley sky, turning the usual baking wind muggy and clammy. Sudden squalls darken the red sandstone; Lystrosaurus shifts uneasily across the mudflats as river levels quietly climb.\n\nA continent-spanning deluge is about to break over inland Pangaea—keep a close eye on your HP and nearby herbivores."
    ],
    [
      "留意天色",
      "Watch the Skies"
    ],
    [
      "天幕低垂，倾盆暴雨连绵不绝。干热河谷被迅速淹没，依赖干旱河谷的水龙兽与喙头龙状态急转直下，猎物愈发稀缺；唯有沃尔茨杉、本内苏铁与真蕨在雨幕中拔节疯长。\n\n雨季阶段目标：在猎物骤减的特大暴雨中稳住生机，于第 13 回合暴雨退去时保持充沛体况（血量不低于 4 点）。",
      "Beneath a lowering sky, torrential rain pours without end. The dry valley floods fast; arid-adapted Lystrosaurus and Hyperodapedon decline sharply, leaving prey scarce, while Walchia, Bennettitales, and true ferns shoot up wildly in the curtain of rain.\n\nRainy-Phase Goal: Hold your ground through the deluge as prey dwindles, and keep strong condition (at least 4 HP) when the rains clear on Turn 13."
    ],
    [
      "卡尼期洪积事件是一次全球性的湿润气候剧变。化石记录显示，正是在这场持续百万年的暴雨之后，早期恐龙的多样性与种群数量迎来了第一次明显跃升。",
      "The Carnian Pluvial Episode was a global shift to intense humid climates. The fossil record shows that right after this million-year-scale rainy spell, early dinosaurs experienced their first dramatic surge in diversity and abundance."
    ],
    [
      "地质异象预警 第 19 回合",
      "Geological Anomaly Warning · Turn 19"
    ],
    [
      "裂谷低鸣，火山灰霾染暗天光",
      "Rifts Rumble as Volcanic Ash-Haze Dims the Sun"
    ],
    [
      "盘古大陆腹地传来隐约的地壳震动，远方天际飘来灰白色的硫磺霾雾，将白昼阳光滤成一层清冷的暗黄。刺骨的北风拂过红砂岩山脊，草叶上凝出了薄霜。\n\n一场改写晚三叠世格局的严酷寒潮正步步逼近，请趁机稳固体况、做好决战准备。",
      "A faint tremor hums from Pangaea's interior as pale gray sulfur haze drifts across the horizon, filtering daylight into a cold, jaundiced glow. A biting north wind sweeps the red-sandstone ridges, riming grass blades with frost.\n\nA brutal cold snap that will remake the Late Triassic is closing in—shore up your condition and brace for the final contest."
    ],
    [
      "严阵以待",
      "Brace for Battle"
    ],
    [
      "盘古大陆深处的火山裂谷剧烈喷发，遮天蔽日的气溶胶带来凛冽寒潮。刺骨寒风席卷红砂岩山脊，缺乏保温层的波斯特鳄动作明显迟滞，却仍死守盘古内陆不肯退让。\n\n最终胜利条件：主动向波斯特鳄发起种间竞争，逼迫其耗尽最后的羊膜卵护佑，并将其血量压至 3 点及以下，将其彻底逼退至水岸湿地！",
      "Deep within Pangaea, volcanic rifts erupt in fury, choking the sky with aerosols and unleashing a bitter freeze. Freezing gales scour the red-sandstone ridges; lacking insulation, Postosuchus grows visibly sluggish yet refuses to surrender inland Pangaea.\n\nFinal Victory Condition: Proactively initiate Interspecific Competition against Postosuchus, force it to exhaust its last Amniotic Egg protection, and drive its HP to 3 or below to push it back to the river wetlands!"
    ],
    [
      "寒风卷过红砂岩山脊，你主动发起的连番种间竞争终于瓦解了波斯特鳄对盘古内陆的统治。负伤的伪鳄霸主不再恋战，缓缓退下山坡、撤向远方雾气弥漫的河岸湿地。\n\n凭借【穿孔髋臼与双足直立】、【杂食齿列与弹性食谱】、【中空含气骨骼】与【原始丝状羽与高速奔袭】，你以腔骨龙之姿站上了三叠纪末的巅峰。",
      "Freezing winds sweep the red-sandstone ridges as your relentless challenges finally break Postosuchus's grip on inland Pangaea. Wounded and unwilling to risk more, the pseudosuchian monarch turns down the slope and withdraws toward the mist-shrouded wetlands.\n\nArmed with [Perforate Acetabulum & Upright Bipedalism], [Omnivorous Dentition & Flexible Diet], [Hollow Pneumatic Bones], and [Filamentous Protofeathers & High-Speed Pursuit], you stand atop the Late Triassic world as Coelophysis."
    ],
    [
      "腔骨龙是晚三叠世最具代表性的早期兽脚类恐龙之一，体长约三米却仅重约二十公斤，凭借轻盈的中空骨骼与敏捷双足在三叠纪末生态洗牌后迅速辐射全球。",
      "Coelophysis is one of the Late Triassic's most iconic early theropod dinosaurs: around three meters long yet weighing only about twenty kilograms, its light hollow bones and agile bipedal stride propelled it into a rapid global radiation after the end-Triassic turnover."
    ],
    [
      "三叠纪平行支系",
      "Triassic Parallel Lineage"
    ],
    [
      "重步直立龙",
      "Pillar-Stride Archosaur"
    ],
    [
      "四足踏雪、凭同源重步把波斯特鳄请出内陆的硬派亲族",
      "A hard-nosed cousin that marched through snow on four pillar legs and shoved Postosuchus out of the interior"
    ],
    [
      "核心偏离特征：第 1 次抉择演化【柱状直立四足】（未演化穿孔髋臼与双足直立）",
      "Core Divergence: Evolved [Pillar-Erect Quadrupedalism] in Choice 1 (instead of Perforate Acetabulum & Upright Bipedalism)"
    ],
    [
      "没有走上双足奔袭之路，却凭稳固的柱状四足配齐弹性食谱、中空骨与羽衣，硬把波斯特鳄逼退水岸。",
      "Skipped bipedal running altogether, yet paired sturdy pillar legs with a flexible diet, hollow bones, and protofeathers to force Postosuchus back to the wetlands."
    ],
    [
      "面对波斯特鳄的威压，你没有解放前肢转为双足奔跑，而是也踏出了沉稳厚重的柱状直立四足。尽管少了双足追猎的灵巧节奏，后期寒风也令四足躯干屡屡吃力，你却凭着过硬的竞争减伤与后三轮演化补强，硬生生在正面较量中把这位老亲戚请出了盘古内陆！",
      "Faced with Postosuchus's dominance, you never freed your forelimbs for bipedal running—instead, you planted yourself on matching pillar-erect legs. Even without a biped's nimble chase, and even as late-game gales taxed your heavy frame, your steady competition defense and three later adaptations let you muscle your old cousin right out of inland Pangaea!"
    ],
    [
      "真实历史中，采用柱状直立四足的劳氏鳄类与鸟鳄类在生态位上彼此高度重叠，且缺少鸟颈类双足的高速机动与前肢抓握潜能，在三叠纪末几乎全线退场。\n本局你能通关，是因为你充分利用柱状四足的竞争减伤守住血线，并靠杂食、含气骨与丝状羽在寒潮中撑起续航；但要解锁侏罗纪恐龙线，仍需走通穿孔髋臼与双足直立的正史。",
      "In real history, pillar-erect rauisuchians and ornithosuchians overlapped heavily in ecological niche and lacked the high-speed agility and grasping forelimbs of bipedal ornithodirans, vanishing almost entirely at the end of the Triassic.\nYou cleared this run by leaning on pillar-erect damage reduction to hold your HP line while omnivory, pneumatic bones, and protofeathers carried you through the freeze; to unlock the Jurassic Dinosaur Line, however, you must still walk the historical path of the perforate acetabulum and upright bipedalism."
    ],
    [
      "锯齿暴盗龙",
      "Serrated Ripper"
    ],
    [
      "暴雨中寸草不沾、纯靠裂肉锯齿杀穿三叠纪的铁血猎手",
      "An iron-willed hunter that never touched a single leaf in the deluge and tore through the Triassic on pure serrated blades"
    ],
    [
      "核心偏离特征：第 2 次抉择演化【细密锯齿裂肉齿】（未演化杂食齿列与弹性食谱）",
      "Core Divergence: Evolved [Fine-Serrated Flesh-Shearing Teeth] in Choice 2 (instead of Omnivorous Dentition & Flexible Diet)"
    ],
    [
      "卡尼期暴雨里坚决不肯吃一口菜，凭凌厉的裂肉锯齿与残血爆发硬生生熬过荒年并逼退霸主。",
      "Refused to eat a single bite of greens during the Carnian rains, surviving the lean years on razor-sharp teeth and low-HP bursts to drive off the monarch."
    ],
    [
      "卡尼期特大暴雨冲垮泥滩时，你没有转向荤素兼收的弹性食谱，而是把满口尖牙打磨成了纯粹的裂肉锯齿。即便雨季里猎物骤减、险象环生，你依然靠着精准伏击与高额残血回血挺过雨幕，并在披上丝状羽后一举将波斯特鳄赶回了河岸湿地！",
      "When the Carnian downpours swamped the mudflats, you ignored the flexible omnivorous diet and honed every tooth into a pure flesh-shearing blade. Even as prey vanished in the rain and danger closed in, sharp ambushes and clutch low-HP heals carried you through—and once your protofeathers grew in, you chased Postosuchus straight back to the wetlands!"
    ],
    [
      "化石证据显示，最早期的恐龙如始盗龙大多保留了兼具切肉与采食植物的杂食齿列，正是这种食谱弹性帮助它们在卡尼期暴雨导致的食草动物洗牌中免于断粮。\n本局你能逆势通关，是因为你精打细算守住了有限猎物，借助锯齿裂肉齿的残血回复与后期羽衣续航完成了反杀。",
      "Fossil evidence shows that the earliest dinosaurs such as Eoraptor retained omnivorous teeth suited to both meat and plants—dietary flexibility that kept them fed when the Carnian rains reshuffled herbivore populations.\nYou won against the odds by carefully rationing scarce prey, pairing flesh-shearing low-HP recovery with late-game feathered sustain to turn the tables."
    ],
    [
      "重甲奔袭龙",
      "Armored Sprinter"
    ],
    [
      "披着皮内骨甲双足冲锋、硬耗退波斯特鳄的装甲先锋",
      "An armored vanguard that charged on two legs in bony plates and ground Postosuchus out of the interior"
    ],
    [
      "核心偏离特征：第 3 次抉择演化【厚重皮内骨甲】（未演化中空含气骨骼）",
      "Core Divergence: Evolved [Heavy Dermal Armor] in Choice 3 (instead of Hollow Pneumatic Bones)"
    ],
    [
      "没有换装中空含气骨骼，却靠连片皮内骨甲在正面骰子对抗中屡屡减伤，硬把霸主磨出了内陆。",
      "Forewent hollow pneumatic bones, yet relied on interlocking osteoderms to shrug off hits in head-on dice clashes until the monarch gave way."
    ],
    [
      "干凉季风吹回河谷时，你没有选择轻盈透气的中空骨骼，而是沿着背脊骨化出一层厚实的皮内骨甲。尽管沉重铠甲在火山寒潮里平添了不少体能消耗，它却在你与波斯特鳄的正面六面骰交锋中屡屡挡下致命战损，助你奇迹般夺下了陆地王座！",
      "When dry, cool monsoons returned to the valley, you passed over light hollow bones and grew thick osteoderms down your spine. Though the heavy plating drained extra stamina in the volcanic freeze, it repeatedly blunted lethal blows in your d6 showdowns with Postosuchus—letting you seize the terrestrial throne against all expectations!"
    ],
    [
      "三叠纪身披重甲的坚蜥类与部分伪鳄类在三叠纪末大灭绝中全线消失——沉重的骨甲既推高了低氧环境下的运动耗氧，也妨碍了早期兽脚类向高速轻盈掠食者辐射。\n本局你能通关，是因为你善用骨甲的减伤效果降低了正面竞争风险，并用杂食补给与羽毛保温兜住了血线。",
      "Heavily armored Triassic aetosaurs and osteoderm-clad pseudosuchians vanished in the end-Triassic extinction—thick bone plates raised oxygen demand in low-oxygen air and held back the light, swift radiation of early theropods.\nYou cleared this run by using dermal armor's damage reduction to curb competition risk while omnivorous feeding and insulating feathers protected your HP."
    ],
    [
      "铁颅霜龙",
      "Iron-Skull Frostdrake"
    ],
    [
      "没穿羽衣、靠一记记铁颅重击在霜雪里速胜霸主的狠角色",
      "A bare-scaled bruiser that braved the snow without feathers and blitzed the monarch down with crushing skull blows"
    ],
    [
      "核心偏离特征：第 4 次抉择演化【致密颅骨与强力颌肌】（未演化原始丝状羽与高速奔袭）",
      "Core Divergence: Evolved [Dense Skull & Heavy Jaw Musculature] in Choice 4 (instead of Filamentous Protofeathers & High-Speed Pursuit)"
    ],
    [
      "放弃了抵御火山冬天的原始丝状羽，顶着寒潮持续失温，硬靠铁颅重击速战速决逼退波斯特鳄。",
      "Gave up insulating protofeathers for the volcanic winter, enduring steady heat loss while smashing Postosuchus back in a frantic blitz."
    ],
    [
      "火山灰霾遮天蔽日之际，你没有为自己披上保暖的原始丝状羽，而是加厚颅骨与颌肌，选择了最孤注一掷的正面猛攻。寒风一回合接一回合啃噬着你的体况，可你硬是在冻僵之前凭借连续铁颅重击砸破了波斯特鳄的羊膜卵护佑，把它一口气赶下了山坡！",
      "As volcanic ash blotted out the sky, you skipped warming protofeathers and thickened your skull and jaw muscles for an all-or-nothing frontal assault. Freezing gales chewed at your HP turn after turn, yet before the cold could claim you, back-to-back iron-skull blows cracked Postosuchus's Amniotic Egg shield and drove it down the ridge!"
    ],
    [
      "三叠纪末的火山冬天持续数年乃至更久，缺乏体表隔热羽毛的大型陆生主龙难以在持续低温下维持高强度活动；真实演化中，正是原始丝状羽让早期恐龙赢得了低温窗口期。\n本局你能逆势通关，是因为你凭借前三轮正史积累与精准的爆发节奏在失温前迅速终结了决战。",
      "The end-Triassic volcanic winter lasted years or longer, leaving large uninsulated terrestrial archosaurs unable to sustain intense activity in prolonged cold; in real evolution, filamentous protofeathers gave early dinosaurs the cold-weather edge.\nYou beat the odds by combining three historical adaptations with pinpoint burst timing to finish the duel before hypothermia set in."
    ],
    [
      "铁甲重颌龙",
      "Ironclad Heavyjaw"
    ],
    [
      "以重甲硬颌正面对撞、用对手最擅长的方式击败对手的霸主",
      "A heavyweight monarch that met armor with armor and beat its rival at its own game"
    ],
    [
      "核心偏离特征：多项结构偏向重装与强咬合，走出截然不同的重型主龙路线",
      "Core Divergence: Multiple heavy-armor and crushing-bite traits forged a radically different heavyweight archosaur path"
    ],
    [
      "同时偏离了轻盈双足、杂食或轻骨中的两项，却凭厚重防线与凶悍撕咬硬把波斯特鳄打退水岸。",
      "Diverged from two of the nimble bipedal, omnivorous, or hollow-boned pillars, yet outlasted Postosuchus with thick defense and brutal jaws."
    ],
    [
      "你没有走轻盈灵动的鸟颈类常规路线，而是把骨甲、重步或铁颅叠成了一座移动堡垒。面对同样走重装路线的波斯特鳄，你在霜雪与低氧的夹击中硬是打赢了一场惨烈的重量级拉锯战，用对手最引以为傲的方式接管了盘古内陆！",
      "Leaving the lithe ornithodiran playbook behind, you stacked dermal armor, pillar legs, or an iron skull into a walking fortress. Facing the equally heavy Postosuchus amid snow and thin air, you won a brutal heavyweight slugfest and claimed inland Pangaea using the rival's own proudest weapons!"
    ],
    [
      "在三叠纪末气候剧变与资源紧缩期，重型化与纯肉食叠加会让种群在长期生态洗牌中不堪重负，难以像轻骨带羽的早期兽脚类那样迅速辐射全球。\n本局你能创下奇迹，全凭你在关键回合精准运营血线、把控繁殖与孵化节奏，在消耗战中抢先击垮了对手。",
      "During the end-Triassic climate upheaval and resource crunch, stacking heavy builds with strict carnivory left populations overtaxed in long ecological turnovers, unable to radiate globally like light-boned, feathered early theropods.\nYour miracle victory came down to razor-sharp HP management, breeding timing, and egg-hatching windows that broke your rival first in a war of attrition."
    ],
    [
      "逆潮异骨龙",
      "Tidebreaker Maverick"
    ],
    [
      "几乎集齐所有冷门偏科构造，却硬生生抢下内陆王座的奇迹支系",
      "A miracle lineage that collected nearly every off-meta quirk and still stole the inland throne"
    ],
    [
      "核心偏离特征：三项及以上关键抉择偏离正史，以多重冷门组合逆势逼退波斯特鳄",
      "Core Divergence: Diverged from the historical path on three or more key choices, yet forced Postosuchus back with an unconventional build"
    ],
    [
      "既缺双足轻骨又缺弹性杂食与保暖羽衣，却在绝境里靠果断操作与几分好手气完成了三叠纪大逆转。",
      "Lacked bipedal lightness, flexible omnivory, and warming feathers alike, yet pulled off a stunning Triassic upset through decisive play and a streak of luck."
    ],
    [
      "如果把你的骨架放进三叠纪化石馆，古生物学家恐怕要挠破头皮——几乎每一项演化节点你都避开了早期恐龙的标准路线。可正是在这漫天霜雪里，你顶着层层短板一路杀过暴雨、反超血线并正面击退了波斯特鳄，亲手刻下了一段不可思议的平行传奇！",
      "Put your skeleton in a Triassic fossil hall and paleontologists would scratch their heads raw—you dodged the standard early-dinosaur blueprint at nearly every turn. Yet through blinding snow and every self-inflicted handicap, you survived the deluge, overtook the monarch's HP, and drove Postosuchus off the ridge, carving a wildly improbable parallel legend!"
    ],
    [
      "缺少穿孔髋臼、杂食缓冲、含气轻骨与丝状羽衣中的绝大多数，意味着在真实百万年尺度的三叠纪末大灭绝里几乎没有容错空间。\n本局你能奇迹通关，靠的是短周期实战里对每一点血量、每一次伏击与骰子窗口的精准拿捏；若想解锁侏罗纪恐龙线，还请重整路线走通真正的双足黎明。",
      "Missing most of the perforate acetabulum, omnivorous buffer, pneumatic bones, and filamentous protofeathers would leave almost zero margin for error across the million-year scale of the end-Triassic extinction.\nYour miracle clear came from crisp short-term tactics—squeezing every point of HP, ambush, and dice window—but to unlock the Jurassic Dinosaur Line, regroup and walk the true bipedal dawn."
    ],
    [
      "一咬牙退化掉辛苦演化上亿年的四条腿，像一根细长绳索贴着盘古大陆的红砂岩扭动出发。\n\n正午炙热的砂岩迅速把肚皮烫得滋滋冒烟，还没来得及扭进灌木丛，路过的波斯特鳄便顺口把你当成了会动的辣条。",
      "You gritted your teeth and ditched four legs a hundred million years in the making, setting off across Pangaea's red sandstone like a wriggling rope.\n\nMidday rock quickly left your belly sizzling with smoke, and before you could squirm into the scrub, a passing Postosuchus casually gulped you down like a moving spicy noodle."
    ],
    [
      "暴雨里抓不到猎物，你干脆趴在河滩上咔哧咔哧吞了一肚子圆润光滑的鹅卵石，摸着沉甸甸的肚皮倍感踏实。\n\n可惜石头不仅半点热量都没有，还把你坠得一步也迈不动，成功提前在胃里完成了化石化准备。",
      "Unable to catch a meal in the downpour, you stretched out on the gravel bar and crunched down a bellyful of smooth pebbles, patting your heavy gut with satisfaction.\n\nUnfortunately, stones carry zero calories and weighed you down so completely you couldn't budge—giving your stomach a head start on fossilization."
    ],
    [
      "为了在正面竞争中追求绝对硬度，你把全身骨头长成了毫无空隙的实心大理石柱，安全感瞬间拉满。\n\n直到试图迈出第一步才发现双腿早已被自己的体重钉死在原地，连两亿年成岩作用都省了。",
      "Chasing absolute hardness for head-on fights, you packed every bone into a solid, poreless marble pillar and felt completely invincible.\n\nThen you tried to take your first step, realized your own weight had bolted you in place, and skipped 200 million years of lithification on the spot."
    ],
    [
      "嫌火山灰霾遮天蔽日太冷，你干脆举族迁到了中大西洋熔岩裂谷岸边烤火取暖。\n\n刚烤得暖意融融，脚下岩层忽然裂开一道新缝，滚烫的火山碎屑流让你以颇具仪式感的方式温暖地告别了三叠纪。",
      "Fed up with the freezing ash-choked sky, you marched your whole pack to the glowing rim of the Central Atlantic lava rift to warm up.\n\nJust as everyone got toasty, a fresh fissure tore open underfoot, and a roaring pyroclastic flow gave you a warm, ceremonial send-off from the Triassic."
    ],
    [
      "你满脑子都在盘算着怎么抢走波斯特鳄的内陆王座，却偏偏忘了给背上那只三叠纪古螨做一次自我清洁。\n\n这只不起眼的小房客默默吸血积少成多，终究在你最紧要的关头笑纳了最后一点生机。",
      "So busy scheming to steal Postosuchus's inland throne, you completely forgot to use Self-Grooming on that lone Triassic Mite riding your back.\n\nDrop by quiet drop, your unassuming little tenant drained you down until it happily collected your very last speck of vitality."
    ],
    [
      "刺骨的火山寒风成了三叠纪最严苛的考官，中大西洋岩浆省的霜雪一寸寸带走了裸露鳞片下的温度。\n\n缺少隔热羽衣与轻骨耐力支撑的躯体终究在漫天风雪中耗尽了生机，没能等到侏罗纪的清晨。",
      "Biting volcanic gales proved the Triassic's harshest examiner, as snows from the Central Atlantic Magmatic Province stripped warmth inch by inch from beneath your bare scales.\n\nWithout insulating protofeathers or light-boned endurance, your body ran out of strength in the blizzard and never saw the Jurassic dawn."
    ],
    [
      "面对火山冬天与终局拉锯战，兼具保温与轻盈耐力的体表及骨骼革新往往更抗冻。",
      "Against a volcanic winter and an endgame war of attrition, insulating coats and light-boned endurance hold up far better in the freeze."
    ],
    [
      "卡尼期暴雨退去后，波斯特鳄的状态已不再如日中天，你眼看就要把它的血线稳稳比下去。\n\n偏偏在最关键的几个回合里总是差了半口气，没能达成连续三回合反超，遗憾止步于终局决战的门前。",
      "After the Carnian rains withdrew, Postosuchus was no longer at its peak, and you were within a hair's breadth of pulling steadily ahead in HP.\n\nYet in the decisive turns you always fell half a step short of three straight turns on top, stopping just outside the door of the final showdown."
    ],
    [
      "装备齐全、体况看着也挺稳，偏偏面对盘踞山脊的波斯特鳄始终客客气气，迟迟不肯主动发起决战。\n\n直到第 28 回合钟声敲响，你才眼睁睁目送这位老前辈体面下班，顺手把盘古内陆的钥匙揣回了兜里。",
      "Fully kitted out and sitting on healthy HP, you somehow stayed endlessly polite to the Postosuchus squatting on the ridge, never pulling the trigger on the final clash.\n\nWhen the Turn 28 bell rang, you could only watch the old veteran clock out in dignity—and pocket the keys to inland Pangaea on its way out."
    ],
    [
      "正面角逐的号角已经吹响，你昂首迈向波斯特鳄，准备用标准六面骰一决雌雄。\n\n偏偏在最关键的几轮对决里接连掷出小点，纵有满腔雄心，也只能含泪把内陆门票再押后一局。",
      "The horn for the head-on showdown sounded, and you strode proudly toward Postosuchus to settle things with standard six-sided dice.\n\nYet in the crucial rolls your dice came up stubbornly low; for all your ambition, you'll have to book your ticket to the inland throne on the next run."
    ],
    [
      "三叠纪河谷上跑的水龙兽、蹿的叉齿兽、长得比人还高的松柏真蕨应有尽有。\n\n你却愣是一连两回合一口没动，凭惊人的意志力把辟谷练到了走火入魔，活活把自己饿出了局。",
      "The Triassic valley teemed with darting Lystrosaurus, scurrying Thrinaxodon, and conifers and true ferns taller than a person.\n\nYet you somehow went two straight turns without a single bite, taking fasting to such a transcendent extreme that you starved yourself right out of the game."
    ],
    [
      "你的胃口与追猎效率实在太出色，不知不觉把河谷上最后一只食草动物也吃得干干净净。\n\n成功清场之后才猛然醒悟：连带着自己的长期饭票也一并清零了，生态链崩溃很快将你一同带走。",
      "Your appetite and hunting prowess were so unstoppable that, before you knew it, you had eaten the very last herbivore in the valley clean off the map.\n\nOnly after sweeping the board did it dawn on you that you'd wiped out your own meal ticket—and ecological collapse quickly swept you away too."
    ],
    [
      "早中三叠世河谷的风云已经翻涌起来，各路主龙亲族都在抢占灾后留下的生态空位。\n\n可直到第 8 回合落幕，你既没放倒犬颌兽，又没凑齐四次捕食，在起跑线上便被甩在了身后。",
      "The Early to Middle Triassic valley was already stirring as rival archosaur cousins scrambled for post-extinction niches.\n\nYet by the close of Turn 8, you had neither toppled Cynognathus nor logged four hunts, falling behind right at the starting line."
    ],
    [
      "卡尼期特大暴雨席卷河谷的那几个回合里，原本熟悉的水龙兽与喙头龙接连衰退。\n\n雨过天晴时你的体况依然低于安全线，泡得元气大伤，已无力加入晚三叠世的霸主角逐。",
      "Through the turns when the Carnian deluge lashed the valley, familiar Lystrosaurus and Hyperodapedon faded one after another.\n\nWhen the skies finally cleared, your waterlogged condition still sat below the safety line, leaving you too depleted to join the Late Triassic contest for the crown."
    ],
    [
      "刚踏进三叠纪河谷还没热身，你就盯上了体格强健的犬颌兽，非要在起跑线上分个高低。\n\n这位合弓纲老前辈的粗壮颌肌可不跟你客气，三两回合便把你的一身血线全留在了开局的意气之争上。",
      "Barely in the Triassic valley and not even warmed up, you locked eyes on the burly Cynognathus and insisted on settling scores at the starting line.\n\nThat veteran synapsid's massive jaw muscles showed zero mercy, leaving your entire HP bar scattered across an impulsive opening brawl."
    ],
    [
      "侏罗纪林海 · 哺乳线",
      "Jurassic Forest Canopy · Mammal Line"
    ],
    [
      "枝影微光",
      "Glimmer in the Branches"
    ],
    [
      "在地面巨兽、空中翼龙与体内吸虫的夹缝中站稳脚跟，延续真兽血脉",
      "Hold your ground between ground giants, skyborne pterosaurs, and internal flukes to carry on the eutherian bloodline"
    ],
    [
      "走出寒夜，步入巨兽阴影下的林海",
      "Out of the Frozen Night, into the Giants' Forest"
    ],
    [
      "三叠纪末的火山寒潮散去后，摩尔根兽凭借致密毛发与夜间守巢守住了血脉。随着盘古大陆裂解、暖湿气流涌入内陆，昔日干热的红砂岩河谷化作水汽氤氲的燕辽温带森林，高大的银杏、松柏与苏铁撑起了层层叠叠的绿色穹顶。\n\n然而这片郁郁葱葱的林海绝非世外桃源：林下回荡着八米永川龙与蜀龙的沉重脚步，暮色树梢间游弋着长尾翼龙的掠影，而几十克重的你体内那台恒温小锅炉昼夜不停，少吃两顿便会陷入能量亏空。",
      "After the volcanic cold snap of the end-Triassic subsided, Morganucodon preserved its lineage through dense fur and nocturnal nest-guarding. As Pangaea rifted apart and warm, moist air swept inland, the once-parched red sandstone valleys transformed into the mist-veiled Yanliao temperate forests, where towering ginkgoes, conifers, and cycads raised layered domes of green.\n\nYet this lush sea of trees is no sanctuary. The forest floor trembles beneath the heavy strides of eight-meter Yangchuanosaurus and Shunosaurus, long-tailed pterosaurs glide in silhouette across the twilight treetops, and the tiny warm-blooded furnace inside your few-dozen-gram body burns day and night—skip just two meals, and you face an energy crash."
    ],
    [
      "燕辽生物群 · 生存突围",
      "Yanliao Biota · Fighting for a Foothold"
    ],
    [
      "地面、长空与体内的三重考验",
      "Three Fronts: Earth, Sky, and Within"
    ],
    [
      "踏入侏罗纪林海",
      "Enter the Jurassic Forest"
    ],
    [
      "为了躲开白昼称雄的恐龙，早期哺乳形类被迫挤进幽暗的林下与暮色里讨生活——同门狸尾兽选择了潜入溪流，而潮湿泥土与水洼里还潜伏着专钻脏器的侏罗纪吸虫。\n\n先抓准活跃在灌丛间的侏罗纪古蝉稳住体力，在地面巨兽、高空天敌与体内吸虫的三明治夹击中，替早期真兽类闯出一条活路吧。",
      "Driven from the sunlit world by ruling dinosaurs, early mammaliaforms were squeezed into the dim understory and twilight hours. Your cousin Castorocauda took to the streams, while damp soil and puddles harbor Jurassic Flukes eager to burrow into internal organs.\n\nStart by hunting Jurassic Cicadas active in the undergrowth to steady your stamina, and carve out a path to survival for early eutherians caught in a vise between ground giants, aerial predators, and internal flukes."
    ],
    [
      "钻入脏器与血液的多宿主寄生虫：在小型中间宿主与大型终宿主之间轮换寄生，持续制造体内消耗。",
      "A multi-host parasite that invades organs and bloodstreams, cycling between small intermediate hosts and large definitive hosts while inflicting relentless internal drain."
    ],
    [
      "林下巡游的八米大型兽脚类恐龙：专猎蜀龙，沉重步伐常掀起地面震荡，切忌主动挑衅。",
      "An eight-meter theropod patrolling the forest floor. It hunts Shunosaurus and sends shockwaves through the earth with every stride—never provoke it."
    ],
    [
      "三叠纪暗夜幸存者：携致密毛发与三听小骨踏入侏罗纪林海，直面地面、天空与体内的立体夹击。",
      "A survivor of the Triassic night, stepping into the Jurassic forest with dense fur and three middle-ear ossicles to face a three-dimensional siege from earth, sky, and within."
    ],
    [
      "眼眶后方的一对下颞颥孔，为咀嚼肌留出空间。",
      "A pair of lower temporal fenestrae behind the eye sockets makes room for stronger jaw muscles."
    ],
    [
      "前后牙齿分工明确，便于处理小型猎物。",
      "Specialized front and back teeth make quick work of small prey."
    ],
    [
      "绒毛保温与内温代谢，赋予暗夜持续活动能力。",
      "Insulating fur and endothermic metabolism sustain continuous activity through the night."
    ],
    [
      "下颌关节骨转入中耳，敏锐捕捉微弱声波。",
      "Former jaw-joint bones repurposed into the middle ear detect the faintest sound waves."
    ],
    [
      "胸腹膈膜提升肺通气效率，支撑轻盈穿梭。",
      "A muscular diaphragm boosts lung ventilation, fueling nimble dashes through the foliage."
    ],
    [
      "夜间守巢泌乳哺育幼崽，守护脆弱后代。",
      "Guarding the nest by night and nursing the young protects fragile offspring."
    ],
    [
      "挥舞骨质尾锤的蜥脚类恐龙，永川龙的主要猎物，步伐沉重。",
      "A heavy-footed sauropod armed with a bony tail club and the primary prey of Yangchuanosaurus."
    ],
    [
      "半水生哺乳形类同门：尝试潜入溪流躲避陆地恐龙，却常年承受水媒吸虫与水位波动压力。",
      "A semi-aquatic mammaliaform cousin that dived into streams to evade land dinosaurs, only to face relentless waterborne flukes and shifting water levels."
    ],
    [
      "栖息于树冠与枝叶间的古老直翅目近亲，随干湿季气候节律起伏。",
      "An ancient orthopteran relative dwelling among the canopy and foliage, rising and falling with the wet-dry seasonal cycle."
    ],
    [
      "高大乔木，枝头结有富含油脂的裸露种子与球果，远离地面水洼。",
      "A towering tree bearing oil-rich naked seeds and cones high above the ground puddles."
    ],
    [
      "高耸常绿针叶乔木，浓密松针既结球果，也是躲避高空掠食者的遮蔽层。",
      "A tall evergreen conifer whose dense needles bear cones and offer cover from aerial predators."
    ],
    [
      "早中侏罗世 湿润林海",
      "Early–Middle Jurassic · Humid Forest Sea"
    ],
    [
      "永川龙与蜀龙奔袭掀起的地面震荡还在耳边回响，体内的吸虫又刚把你锁成了中间宿主。开阔林地步步惊心、泥水处处藏险，你决定向哪个方向改造四肢与栖息空间？",
      "Tremors from charging Yangchuanosaurus and Shunosaurus still ring in your ears, and flukes inside your body have just locked onto you as their intermediate host. With open ground perilous at every step and puddles hiding danger everywhere, how will you reshape your limbs and claim a new niche?"
    ],
    [
      "抱紧永川龙脚趾蹭电梯",
      "Hitch a Ride on a Yangchuanosaurus Toe"
    ],
    [
      "既然林下既积水又怕被踩，不如直接爬上永川龙的脚踝搭顺风车，顺便借霸主的威风吓跑林间小麻烦。",
      "If the forest floor is flooded and full of stomping feet, why not climb onto a Yangchuanosaurus ankle for a free ride—and borrow the apex predator's aura to scare off lesser nuisances?"
    ],
    [
      "省去自行迁徙的体力开销，还能随时离地俯瞰森林",
      "Saves energy on travel and grants an elevated view of the forest"
    ],
    [
      "八米巨兽抬脚落步毫无预兆，脚趾缝里的容错空间堪忧",
      "An eight-meter giant lifts and drops its feet without warning; toe-gap safety margins are grim"
    ],
    [
      "你顺着鳞片敏捷地攀上了永川龙的脚踝，正为自己的搭便车创意暗自得意，头顶那尊庞然大物忽然加速追向了前方的蜀龙。\n\n随着一阵地动山摇的冲刺，这趟免费电梯在半秒内把你甩进了泥坑，顺脚又替你盖好了松软的侏罗纪原生泥膜。",
      "You scamper nimbly up the scales of a Yangchuanosaurus ankle, quietly admiring your hitchhiking genius, when the colossus overhead suddenly sprints after a Shunosaurus ahead.\n\nIn half a second of earth-shaking acceleration, your free elevator flings you straight into a mud pit—and the next footfall helpfully tucks you under a plush mask of authentic Jurassic mud."
    ],
    [
      "生态学科普 体型悬殊为何难以形成搭便车共生？",
      "Ecology Note: Why Extreme Size Gaps Prevent Hitchhiking Commensalism"
    ],
    [
      "自然界中的共栖关系建立在双方活动节律与冲击承受力相容的基础上。体重仅数十克的小型哺乳动物与数吨重的陆地兽脚类之间存在十万倍量级差，连步态震动与泥土飞溅都足以构成物理威胁。",
      "Commensalism in nature relies on compatible activity rhythms and impact tolerances. Between a small mammal weighing a few dozen grams and a multi-ton terrestrial theropod lies a hundred-thousand-fold mass gap—even footsteps and flying mud become lethal physical hazards."
    ],
    [
      "像同门狸尾兽那样在趾间生出连蹼、压扁尾骨成桨，披上防水针毛转入林间溪流与浅滩活动。",
      "Grow webbed toes, flatten your tail into a paddle, and don waterproof guard hairs like your cousin Castorocauda to slip into forest streams and shallows."
    ],
    [
      "借助溪水避开地面踩踏与高空视野，且干季也能在浅溪捕捞水生小虫不易断粮",
      "Use stream cover to evade trampling and aerial eyes, with aquatic insects keeping you fed even in the dry season"
    ],
    [
      "淡水水体是吸虫尾蚴密集区，迁徙避虫窗口较短且雨季涉水容易再次染虫",
      "Freshwater teems with fluke cercariae, shortening parasite-evasion windows and raising reinfection risk in the wet season"
    ],
    [
      "你演化出密实防水的针毛与带蹼四肢，像隔壁狸尾兽一样灵活潜入了林间溪流。从此水路穿行既远离了地面巨兽的沉重步伐，连树冠上空的掠食者也难把你从水草阴影里揪出来，浅滩石缝里的水生小虫更让你多了一份稳定口粮。\n\n不过林间静水里飘荡着密集的吸虫尾蚴，泡在水里讨生活，意味着体内寄生支线的拉锯会格外吃紧。",
      "You evolve dense, waterproof guard hairs and webbed limbs, slipping nimbly into the forest streams just like Castorocauda. Traveling by water keeps you clear of heavy dinosaur strides, shadows beneath the waterweeds hide you from skyborne hunters, and aquatic insects tucked between streambed stones offer a steady fallback meal.\n\nYet still forest waters teem with fluke cercariae—making a living in the creek means a grueling tug-of-war against internal parasites."
    ],
    [
      "解锁水路迁徙（免疫地面踩踏，1 回合防新寄生，被寄生时喘息 +1 血）与浅溪捕虫（干季稳回 +1 血，雨季有 50% 水媒染虫风险），并降低高空翼龙锁定率；但水中吸虫尾蚴密集更易复染。",
      "Unlocks Waterway Migration (immune to trampling, 1-turn shield against new infection, +1 HP respite while infected) and Creek Foraging (+1 HP reliably in dry season, 50% waterborne infection risk in wet season), while lowering pterosaur lock-on; however, dense cercariae raise reinfection risk."
    ],
    [
      "古生物科普 燕辽生物群的半水生尝试",
      "Paleontology Note: Semi-Aquatic Experiments of the Yanliao Biota"
    ],
    [
      "距今约 1.64 亿年的狸尾兽演化出了宽扁鳞状泳尾与蹼爪，是已知最早探索半水生生态位的哺乳形类之一；但淡水水体同时也是水媒寄生虫扩散的核心媒介，并深受季节水位波动影响。",
      "Dating back roughly 164 million years, Castorocauda evolved a broad, scaly swimming tail and webbed paws, making it one of the earliest mammaliaforms to probe a semi-aquatic niche. Yet freshwater habitats are also prime vectors for waterborne parasites and are highly vulnerable to seasonal water-level swings."
    ],
    [
      "拉长掌骨与指节形成对握结构，配以细长平衡尾，离开潮湿地面转向银杏与松柏树冠。",
      "Elongate your metacarpals and phalanges into grasping hands, add a slender balancing tail, and leave the damp floor for the ginkgo and conifer canopy."
    ],
    [
      "迁徙沿浓密树冠穿行可避开地面踩踏，脱离水洼后避虫喘息更从容",
      "Canopy travel avoids ground trampling, and leaving puddles behind gives longer relief from flukes"
    ],
    [
      "告别林下溪流后缺乏水生备选食源，且高枝之上仍要面对来自天空的新威胁",
      "Leaving the streams cuts off aquatic fallback food, and high branches bring new threats from the sky"
    ],
    [
      "修长灵活的五指稳稳扣住银杏与松柏的粗枝，细长尾巴在跳跃间精准配重。从此你发动迁徙将沿高空树冠穿行，地面巨兽的沉重脚步再也震不到你，脱离林下积水洼后避虫喘息也更从容。\n\n只是高枝之上视野开阔，躲开了脚底的八米恐龙，并不意味着头顶的暮色天际一片安宁。",
      "Slender, nimble digits wrap securely around thick ginkgo and conifer boughs while your long tail counterbalances every leap. From now on, migration carries you across the high canopy—far from earth-shaking dinosaur feet—and leaving the forest puddles behind grants calmer breathing room from flukes.\n\nYet the upper branches are exposed. Escaping the eight-meter dinosaurs below does not mean the twilight sky overhead is safe."
    ],
    [
      "解锁树冠迁徙（免疫地面踩踏，2 回合防新寄生，被寄生时下回合免啃食并喘息 +1.5 血）；高枝虽离地避水，但须应对树冠上空的暮色翼龙与虫群季节波动。",
      "Unlocks Canopy Migration (immune to trampling, 2-turn shield against new infection, skips fluke drain next turn and restores +1.5 HP while infected). High branches keep you off the wet floor, but you must still contend with dusk-hunting pterosaurs and seasonal insect swings."
    ],
    [
      "古生物科普 中华侏罗兽的树栖抓握适应",
      "Paleontology Note: Arboreal Grasping Adaptations of Juramaia"
    ],
    [
      "产自中国辽宁燕辽生物群的早期真兽类化石保存了修长的掌骨与指骨比例，显示它们已能熟练攀爬乔木枝干。向立体树冠层拓展，既避开了地面大型恐龙，也降低了与林下积水寄生媒介的接触频率。",
      "Early eutherian fossils from the Yanliao Biota of Liaoning, China preserve elongated metacarpal and phalangeal proportions, showing skilled climbing along tree trunks and branches. Expanding into the three-dimensional canopy avoided large ground dinosaurs while reducing contact with waterborne parasite vectors below."
    ],
    [
      "中侏罗世 立体夹击",
      "Middle Jurassic · Three-Dimensional Siege"
    ],
    [
      "高体温警备与体内防线",
      "High-Temperature Vigilance and Internal Defense"
    ],
    [
      "上树后才发现头顶盘旋着暮色俯冲的喙嘴龙，血管里又有吸虫趁着迁徙空档反复啃食。在“上防翼龙、内抗吸虫”的双重消耗下，你决定如何调整内部体温与应激机能？",
      "No sooner have you reached the treetops than dusk-diving Rhamphorhynchus wheel overhead, while flukes inside your bloodstream gnaw away whenever migration lapses. Under the twin drain of aerial pterosaurs and internal parasites, how will you tune your body temperature and stress response?"
    ],
    [
      "在间隙主动压低心率与基础体温，以节律蛰伏省下宝贵热量并提高休整效率。",
      "Deliberately lower heart rate and basal temperature during lulls, using rhythmic torpor to save precious calories and boost recovery."
    ],
    [
      "耐饥门槛放宽，且休整繁殖时的体力恢复幅度更可观",
      "Extends fasting tolerance and yields stronger HP recovery when resting and breeding"
    ],
    [
      "低体温会同时拖慢免疫清虫速度与夜间听觉闪避反应，面对翼龙俯冲更吃亏",
      "Lower body temperature slows both immune clearance and nocturnal auditory reflexes against diving pterosaurs"
    ],
    [
      "节能蛰伏",
      "Energy-Saving Torpor"
    ],
    [
      "你学会了在枝头缝隙里放缓心跳、压低体温，把高耗能的小身板调成细水长流的省电模式。从此即便接连断顿也能多扛一阵子，休整繁殖时的体力恢复也更扎实。\n\n代价则是体温偏低让神经反射与免疫哨兵一同慢了半拍——无论是体内赖着不走的吸虫，还是头顶突然掠下的喙嘴龙，躲起来都更费周折。",
      "Tucked into bark crevices, you learn to slow your pulse and drop your core temperature, shifting your high-burn body into a frugal power-saving mode. Now you can weather consecutive missed meals longer and bounce back more solidly when resting to breed.\n\nThe trade-off is a half-beat lag in both nerve reflexes and immune sentinels—whether shaking off stubborn flukes inside or dodging a sudden Rhamphorhynchus swoop overhead, everything takes a little more effort."
    ],
    [
      "耐饥放宽至连续 3 回合不进食才扣血，繁殖回复提升至 +2.5 血；但低温放缓免疫清除（40%）且夜间闪避喙嘴龙俯冲反应偏慢。",
      "Fasting tolerance expands to 3 consecutive turns without food before HP loss, and breeding recovery rises to +2.5 HP; however, lower temperature slows immune clearance (40%) and dulls nocturnal evasion against Rhamphorhynchus dives."
    ],
    [
      "生理学科普 体温节律与夜行敏捷的权衡",
      "Physiology Note: Thermoregulation vs. Nocturnal Agility"
    ],
    [
      "小型哺乳动物进入低温蛰伏虽能显著节约能量，但肌肉收缩速度、听觉神经传导与淋巴细胞免疫应答都会随体温下降而变慢，在天敌与寄生虫并存的森林里存在明显窗口风险。",
      "Entering low-temperature torpor saves small mammals substantial energy, but muscle contraction speed, auditory nerve conduction, and lymphocyte immune responses all slow as temperature drops—creating dangerous windows of vulnerability in forests stalked by predators and parasites alike."
    ],
    [
      "维持稳定高体温驱动淋巴免疫记忆应答，同时让三听小骨与肌肉在暗夜保持全时警觉。",
      "Maintain a steady high body temperature to drive lymphocyte immune memory while keeping your three middle-ear ossicles and muscles on full alert through the night."
    ],
    [
      "免疫清虫效率显著提升，且敏锐的高温听觉反射能更从容地闪避喙嘴龙暮色俯冲",
      "Sharpens fluke-clearing immunity and fuels quick nocturnal auditory reflexes to dodge Rhamphorhynchus dives"
    ],
    [
      "全天候维持高体温与免疫警备消耗不菲，断粮耐受与休整回血没有额外宽余",
      "Running a constant high-temperature defense burns steep calories, leaving no extra cushion for fasting or recovery"
    ],
    [
      "恒温警备",
      "Endothermic Vigilance"
    ],
    [
      "稳定运转的高体温同时点燃了体内两道防线：血管里的免疫哨兵迅速记住了吸虫的特征，清虫效率大增；而全时警觉的肌肉配合三听小骨中耳，让你在暮色里一听见翼膜破风声就能抢先钻进浓密松针，大幅化解喙嘴龙的俯冲威胁。\n\n只是这台全天候高功率引擎并不省粮，一旦断顿，高代谢账单依旧会准时敲门。",
      "A steady high core temperature ignites two defenses at once: immune sentinels in your bloodstream quickly memorize the fluke's signature and clear infections far more effectively, while hair-trigger muscles paired with three middle-ear ossicles let you hear wing membranes slicing the dusk air and dive into dense conifer needles before Rhamphorhynchus strikes.\n\nStill, an around-the-clock high-output engine is never cheap to fuel—miss your meals, and the metabolic bill comes due right on schedule."
    ],
    [
      "立即习得并强化【免疫抗性】（清除吸虫概率 75%），且凭借高体温敏捷听觉反射大幅提高闪避喙嘴龙俯冲的概率；无额外耐饥或繁殖加成。",
      "Immediately gains and upgrades [Immune Resistance] (75% fluke clearance chance) and sharply boosts evasion against Rhamphorhynchus dives via rapid warm-bodied auditory reflexes; no extra fasting or breeding bonus."
    ],
    [
      "生理与免疫科普 恒温引擎的双重红利",
      "Physiology & Immunity Note: The Dual Dividend of Endothermy"
    ],
    [
      "稳定的高体温既是哺乳动物适应性免疫高效运转的热力学前提，也是在“夜行瓶颈”中保持高灵敏听觉反射与瞬间逃逸爆发力的基础，代价则是必须维持高频稳定的能量摄入。",
      "A steady high body temperature is both the thermodynamic foundation for efficient mammalian adaptive immunity and the key to acute auditory reflexes and explosive escape bursts during the \"nocturnal bottleneck\"—at the cost of frequent, reliable calorie intake."
    ],
    [
      "猛吞松脂给内脏刷漆",
      "Gulp Conifer Resin to Varnish Your Guts"
    ],
    [
      "既然吸虫爱钻肠壁与血管，干脆大口咽下黏稠的松柏树脂，给内脏涂上一层纯天然防虫保护漆。",
      "Since flukes love burrowing into gut walls and blood vessels, why not swallow mouthfuls of sticky conifer resin to give your organs an all-natural anti-parasite clear coat?"
    ],
    [
      "原料遍布松柏树干随手可得，听起来滴水不漏",
      "Free material oozes from every conifer trunk—sounds completely airtight"
    ],
    [
      "树脂遇冷迅速凝固成硬块，对消化道来说颇具挑战",
      "Resin hardens rapidly into solid clumps, posing a stiff challenge to the digestive tract"
    ],
    [
      "你抱着松柏树干痛饮了一顿金黄黏稠的新鲜树脂，确实成功把体内的吸虫粘得动弹不得——顺便也把自己的胃肠和食道粘成了无缝整体。\n\n一亿六千万年后，古生物学家敲开一块燕辽地层的琥珀标本，面对里面表情安详的你与一只同步定格的吸虫，陷入了长久的学术沉思。",
      "Hugging a conifer trunk, you chug a hearty draft of golden, syrupy resin. It does indeed glue the flukes inside you completely motionless—along with sealing your esophagus, stomach, and intestines into a seamless solid cast.\n\nOne hundred and sixty million years later, paleontologists crack open a piece of Yanliao amber, gaze at your serene expression alongside a simultaneously frozen fluke, and fall into deep scholarly contemplation."
    ],
    [
      "地质与古生物科普 树脂如何形成琥珀？",
      "Geology & Paleontology Note: How Does Resin Become Amber?"
    ],
    [
      "松柏等裸子植物分泌的树脂富含萜类化合物，暴露在空气中会迅速氧化聚合硬化，既无法被脊椎动物消化酶分解，也会堵塞消化道，在漫长地质埋藏后才会石化为琥珀。",
      "Resin secreted by conifers and other gymnosperms is rich in terpenoid compounds that rapidly oxidize, polymerize, and harden in air. Indigestible by vertebrate enzymes and prone to blocking the gut, it fossilizes into amber only after millions of years of geological burial."
    ],
    [
      "返回第 3 次抉择（第 13 回合）",
      "Return to Choice 3 (Turn 13)"
    ],
    [
      "中晚侏罗世 季风交替",
      "Middle–Late Jurassic · Shifting Monsoons"
    ],
    [
      "连绵不绝的湿热季风雨把林间古蝉泡得满身囊蚴，高代谢的小身板却禁不起一味挨饿。面对潮湿雨季与变幻莫测的林间食源，你决定如何改造自己的颊齿？",
      "Relentless, muggy monsoon rains have soaked the forest's cicadas in fluke metacercariae, yet your high-metabolism body cannot afford to simply starve. Facing wet-season hazards and fickle forest food supplies, how will you reshape your cheek teeth?"
    ],
    [
      "将颊齿进一步特化为纤长锋利的刺状尖齿，专精精准咬穿并剔食硬壳昆虫。",
      "Specialize your cheek teeth into slender, razor-sharp piercing cusps built to puncture and pick clean hard-shelled insects."
    ],
    [
      "捕食古蝉时必中且回血格外丰厚，精细剔食也能避开相当一部分雨季囊蚴",
      "Guaranteed hits on cicadas with generous HP recovery, plus delicate picking that avoids many wet-season metacercariae"
    ],
    [
      "咬不开银杏与松柏的坚硬球果，遇到虫群潜藏时缺乏树冠替代口粮",
      "Cannot crack hard ginkgo or conifer cones, leaving no canopy backup when insects burrow underground"
    ],
    [
      "纤长锋利的食虫尖齿让你咬穿古蝉几丁质外壳干脆利落，每一次出击不仅稳稳得手，还能挑拣出最富营养的肌群大快朵颐，甚至在雨季也能剔开不少藏着囊蚴的内脏部位。\n\n只是面对枝头沉甸甸的银杏与松柏球果，这口尖牙依然无从下口——要是林间虫群哪天钻土潜藏，你就得另想办法扛过去了。",
      "Slender, needle-sharp insectivorous cusps punch cleanly through cicada chitin. Every strike lands true, letting you strip out the richest muscle tissue and even pick around many metacercaria-laden innards during the monsoon.\n\nYet those delicate spikes are useless against the heavy ginkgo and conifer cones hanging from the branches—if the forest insects ever burrow away, you will need another way to pull through."
    ],
    [
      "捕食古蝉 100% 命中且回复 +2 血，雨季捕食古蝉有 55% 概率精细剔食避开囊蚴；但无法啃食银杏与松柏球果，干季古蝉蛰伏时缺少树冠替代食源。",
      "100% hit rate and +2 HP when hunting Jurassic Cicadas, with a 55% chance in the wet season to pick clean and avoid metacercariae; cannot eat ginkgo or conifer cones, leaving no canopy fallback when cicadas go dormant in the dry season."
    ],
    [
      "生态学科普 食性特化的收益与季节风险",
      "Ecology Note: Rewards and Seasonal Risks of Dietary Specialization"
    ],
    [
      "高度特化的食虫齿列在昆虫繁盛期能带来更高的捕食与处理效率，但一旦遭遇季节性干旱或虫群蛰伏，缺乏杂食弹性的物种就容易陷入能量缺口。",
      "Highly specialized insectivorous dentition delivers superior capture and processing efficiency during insect booms, but when seasonal drought or insect dormancy hits, species lacking omnivorous flexibility quickly plunge into an energy deficit."
    ],
    [
      "无齿角质吸管嘴",
      "Toothless Keratin Straw Snout"
    ],
    [
      "嫌嚼虫壳和松果太费牙，干脆把上下颌牙齿全退化成细长吸管，专门去吸永川龙打盹时流出的口水。",
      "Tired of wearing your teeth down on bug shells and pinecones? Ditch every tooth for a slender keratin straw and sip drool from napping Yangchuanosaurus."
    ],
    [
      "彻底省去长牙与换牙的钙质开销，进食姿势轻盈优雅",
      "Eliminates all calcium costs of growing and replacing teeth, with an effortless dining posture"
    ],
    [
      "从八米肉食恐龙牙缝里取材，对对方睡眠质量要求偏高",
      "Harvesting from an eight-meter carnivore's teeth demands heavy, uninterrupted sleep on its part"
    ],
    [
      "你踮着脚尖凑到打盹的永川龙嘴角，刚刚把崭新的角质吸管探进去吸了一口，那尊大块头恰好翻身打了个哈欠。\n\n下一秒上下颌自然合拢，你甚至来不及评价一下这口侏罗纪原味饮品的咸淡，就被当成餐后剔牙小零食打包带走了。",
      "You tiptoe up to the corner of a dozing Yangchuanosaurus's mouth and dip your brand-new keratin straw inside for a sip—just as the giant rolls over with a big yawn.\n\nA split second later its jaws snap naturally shut. Before you can even judge the salinity of that vintage Jurassic refreshment, you are packed away as a post-meal toothpick snack."
    ],
    [
      "解剖学科普 哺乳动物异型齿的能量价值",
      "Anatomy Note: The Energetic Payoff of Mammalian Heterodonty"
    ],
    [
      "小型恒温哺乳动物单位体重的代谢率远高于冷血爬行动物，精密咬合的分化颊齿能够快速切碎并研磨高能量食物，是维持高代谢引擎的关键解剖基础。",
      "Small warm-blooded mammals burn far more energy per gram than cold-blooded reptiles. Precisely occluding, differentiated cheek teeth rapidly slice and grind calorie-dense food, forming a crucial anatomical pillar for their high-metabolism engines."
    ],
    [
      "演化出兼具剪切齿尖与研磨盆状面的复合颊齿，可同时咬碎虫壳与磨碎裸子植物种子。",
      "Evolve multi-purpose cheek teeth combining shearing cusps with grinding basins to both slice insect shells and crush gymnosperm seeds."
    ],
    [
      "可直接啃食银杏与松柏的高能洁净球果，彻底摆脱虫群蛰伏与雨季病蝉困扰",
      "Unlocks clean, energy-rich ginkgo and conifer cones, freeing you from insect dormancy and infected wet-season cicadas"
    ],
    [
      "齿冠结构复杂且磨碎硬壳球果耗费时间，捕食活虫时没有特化尖齿的高额爆发回血",
      "Complex crowns and seed-grinding take time, lacking the burst HP recovery of specialized insectivore spikes"
    ],
    [
      "一套上下精准咬合的复合颊齿为你推开了树冠粮仓的大门。从此你既能在晴朗时节猎食古蝉，也能随时啃食银杏与松柏枝头富含油脂的洁净球果，既不断粮也不沾雨季囊蚴。\n\n当然，全能颊齿在生擒活虫时少了特化尖齿那份凌厉回血，稳扎稳打才是你的立身之本。",
      "A set of finely occluding compound cheek teeth unlocks the pantry of the canopy. Now you can hunt cicadas in fair weather and gnaw oil-rich, clean cones from ginkgo and conifer boughs whenever you please—never starving, never swallowing wet-season metacercariae.\n\nTrue, these all-rounder molars lack the surgical burst recovery of pure insectivore cusps, but steady resilience is your greatest strength."
    ],
    [
      "解锁啃食 6 号银杏与 8 号松柏洁净球果（稳回 +1 血且不染吸虫），无惧干季潜藏与雨季囊蚴；捕食活虫维持常规命中与回血。",
      "Unlocks eating clean cones from Ginkgo #6 and Conifer #8 (steady +1 HP with zero fluke risk), neutralizing dry-season dormancy and wet-season metacercariae; hunting live insects keeps standard hit rate and recovery."
    ],
    [
      "古生物科普 磨楔齿与早期真兽类食性跨越",
      "Paleontology Note: Tribosphenic Molars and the Early Eutherian Dietary Leap"
    ],
    [
      "磨楔齿将剪切三角座与研磨跟座整合在同一颗臼齿上，使早期真兽类既能剪碎昆虫几丁质外壳，又能磨开高能量的植物种子，大幅增强了应对气候与食物波动的韧性。",
      "Tribosphenic molars unite a shearing trigonid and a grinding talonid basin on a single tooth, enabling early eutherians to slice chitinous insect exoskeletons and crush energy-rich plant seeds alike—dramatically boosting resilience against shifting climates and food supplies."
    ],
    [
      "晚侏罗世 破巢之抉",
      "Late Jurassic · Breaking Free of the Nest"
    ],
    [
      "随行摇篮与固定树巢",
      "Portable Cradle or Fixed Tree Nest"
    ],
    [
      "下水讨生活的同门狸尾兽已撤离林海，你正式演进为中华侏罗兽。可眼下固定在树洞里的旧卵窝既会散发气味引来空中喙嘴龙与地面掠食者盯梢，又容易在潮湿天气滋生吸虫。为了把血脉稳稳传下去，你决定如何革新繁衍方式？",
      "Your water-dwelling cousin Castorocauda has abandoned the forest, and you have evolved into Juramaia. Yet your old egg nest fixed inside a tree hollow leaks scent that draws circling Rhamphorhynchus and ground predators, while damp weather breeds flukes inside it. To carry your bloodline safely forward, how will you reinvent reproduction?"
    ],
    [
      "把卵藏进永川龙的午睡窝",
      "Hide Your Eggs in Yangchuanosaurus's Nap Pit"
    ],
    [
      "与其在树洞里提心吊胆防翼龙和吸虫，不如趁永川龙外出时把卵塞进它温暖干燥的沙坑巢里蹭体温兼蹭安保。",
      "Why fret over pterosaurs and flukes in a tree hollow when you can slip your eggs into a Yangchuanosaurus's warm, dry sand pit while it is out—scoring free heating and top-tier security?"
    ],
    [
      "既省下筑巢工夫，又能借顶级掠食者震慑一切宵小",
      "Saves nest-building labor and borrows an apex predator to deter every prowler"
    ],
    [
      "安保大哥本人偶尔也会在醒来后顺手清点窝里的零嘴",
      "Your head of security occasionally wakes up and snacks on anything left in the pit"
    ],
    [
      "你挑了个风和日丽的午后把一窝蛋悄悄埋进永川龙的沙坑暖窝，还贴心地替对方铺平了沙土。傍晚巡林归来的永川龙一屁股坐下，听见身下传来几声清脆的咔嚓声。\n\n它好奇地低头嗅了嗅，很快顺着气味摸到树根下，把正在暗中观察育儿效果的你也一并请进了晚餐菜单。",
      "On a sunny afternoon, you quietly tuck your clutch into Yangchuanosaurus's warm sand pit and thoughtfully smooth over the sand. Returning from patrol at dusk, the giant plops down—and hears several crisp crunches beneath its backside.\n\nCurious, it sniffs the ground, follows the fresh mammal scent straight to the tree roots, and adds you—peeking out to inspect your parenting scheme—right onto the dinner menu."
    ],
    [
      "生态学科普 巢寄生为何要求体型与习性相近？",
      "Ecology Note: Why Brood Parasitism Requires Matched Size and Habits"
    ],
    [
      "自然界中的巢寄生（如杜鹃）通常发生在体型相近、食性与孵化条件兼容的物种之间。把小型哺乳形类的卵托付给大型肉食恐龙，既无法匹配孵化方式，也会直接暴露在顶级掠食者面前。",
      "Brood parasitism in nature—such as in cuckoos—typically succeeds only between species of comparable size, diet, and incubation needs. Entrusting small mammaliaform eggs to a giant carnivorous dinosaur matches none of those conditions and hands your lineage straight to an apex predator."
    ],
    [
      "延长受精卵在母体内的发育周期，借早期胎盘向胚胎输送养分与免疫屏障，把摇篮随身携带。",
      "Extend embryonic development inside the mother's body, using an early placenta to deliver nutrients and immune protection—turning yourself into a portable cradle."
    ],
    [
      "解锁【体内孕育】稳步育成后代，告别固定卵窝不怕喙嘴龙掏巢与潮湿生虫",
      "Unlocks [Internal Gestation] to raise offspring steadily without a fixed nest for Rhamphorhynchus to raid or dampness to foul"
    ],
    [
      "正式褪去【羊膜卵】濒危孵化自救底牌，母体随行孕育期间必须亲自守住血线",
      "Sheds the [Amniotic Egg] emergency last-stand safety net; the mother must guard her own HP while carrying her young"
    ],
    [
      "你正式褪去了爬行时代遗留的【羊膜卵】，告别了困守固定树洞提心吊胆的旧时代！新生命在母体恒温与免疫屏障的庇护下随行成长，无论喙嘴龙在头顶如何盘旋、林下如何湿滑，都再也找不到一处供它们偷袭的固定卵窝。\n\n失去【羊膜卵】的最后保命底牌后，你必须靠稳健的血线经营，在终局破晓前稳稳护住两代新生真兽！",
      "You shed the reptilian [Amniotic Egg] for good, leaving behind the anxious age of guarding a stationary tree hollow! New life now grows safely on the move, shielded by maternal warmth and immune defenses—no matter how Rhamphorhynchus circles above or how damp the forest turns below, there is no fixed nest left to raid.\n\nWithout [Amniotic Egg] as a last-ditch failsafe, steady HP management is everything as you shepherd two new eutherian generations to dawn!"
    ],
    [
      "褪去【羊膜卵】，解锁【体内孕育】（回复 +1 血并稳稳育成 1 代后代，1 回合冷却，免疫翼龙掏巢与巢穴霉变）；终局须育成 2 代幼体并存活至第 24 回合。",
      "Loses [Amniotic Egg] and unlocks [Internal Gestation] (+1 HP and reliably raises 1 generation, 1-turn cooldown, immune to pterosaur nest raids and nest mold). Raise 2 generations and survive through Turn 24."
    ],
    [
      "生殖生物学科普 真兽类胎生与“随行摇篮”",
      "Reproductive Biology Note: Eutherian Viviparity and the \"Portable Cradle\""
    ],
    [
      "中华侏罗兽代表了已知最早的真兽类祖先谱系。延长体内孕育并借助早期胎盘传递养分与免疫因子，让亲代不再被锁死在气味外泄、易遭天敌掏窝与寄生虫滋生的固定卵巢旁，为有胎盘哺乳动物的崛起奠定了根基。",
      "Juramaia represents the earliest known ancestral lineage of eutherians. Extending internal gestation and passing nutrients and immune factors through an early placenta freed parents from scent-leaking fixed nests vulnerable to predators and parasites—laying the foundation for the rise of placental mammals."
    ],
    [
      "保留【羊膜卵】并在高枝树洞编织厚实干草保温巢，借巢穴屏障守卵并加快繁殖休整。",
      "Retain [Amniotic Egg] and weave a thick, insulated dry-grass nest in a high tree hollow to guard eggs and speed up breeding recovery."
    ],
    [
      "完整保留【羊膜卵】濒危自救底牌，且树洞繁殖回血快、冷却更短",
      "Keeps the [Amniotic Egg] emergency safety net intact, with faster hollow-nest recovery and shorter cooldown"
    ],
    [
      "固定草巢在守巢育幼时容易招来喙嘴龙突袭掏窝或潮湿吸虫回潮，育幼存在失手风险",
      "A stationary grass nest invites Rhamphorhynchus raids and damp fluke flare-ups during brood care, risking failed rearing"
    ],
    [
      "你在高枝树洞里编织出厚实蓬松的干草暖窝，既守住了【羊膜卵】这张危急自救的底牌，也让繁殖休整的周转快了一拍。\n\n不过固守树洞难免暴露行踪与沾染湿气——每次守巢育幼时，都得提防头顶盘旋的喙嘴龙突袭掏窝，以及顺着潮湿草垫钻回来的吸虫。",
      "High inside a tree hollow, you weave a plush, insulated nest of dry grass, preserving your [Amniotic Egg] failsafe while speeding up recovery between broods.\n\nYet staying anchored to a hollow leaks your whereabouts and traps moisture—every stint of nest care carries the risk of a swooping Rhamphorhynchus raid or flukes creeping back through the damp bedding."
    ],
    [
      "保留【羊膜卵】，繁殖冷却缩短至 2 回合且可顺带尝试育幼；但固定草巢易招喙嘴龙俯冲袭扰与吸虫回潮，每次树洞育幼有失手风险。须育成 2 代幼体并存活至第 24 回合。",
      "Retains [Amniotic Egg], cuts breeding cooldown to 2 turns, and allows rearing attempts; however, a fixed grass nest attracts Rhamphorhynchus raids and fluke flare-ups, risking failed broods. Raise 2 generations and survive through Turn 24."
    ],
    [
      "生殖生物学科普 固定卵巢在立体天敌下的两难",
      "Reproductive Biology Note: The Dilemma of Fixed Nests Under Multi-Layered Predation"
    ],
    [
      "厚实的干草树洞巢能保温防风，也有利于亲代短暂休整；但在空中翼龙、地面恐龙与潮湿寄生虫立体夹击的中生代森林中，固定不动的卵窝往往成为最容易暴露的软肋。",
      "A thick dry-grass hollow nest insulates against wind and cold and gives parents brief respite, but in Mesozoic forests squeezed from all sides by skyborne pterosaurs, ground dinosaurs, and damp-loving parasites, an immobile egg nest often became an animal's most exposed weak spot."
    ],
    [
      "底层威胁 巨兽足迹",
      "Ground-Level Threat · Footprints of Giants"
    ],
    [
      "数吨重的永川龙与蜀龙从灌丛间大步穿行而过。这些庞然大物甚至没往草缝里瞧上一眼，可沉重脚掌砸落泥地掀起的泥块与剧烈震荡，还是结结实实波及到了林下活动的小小身躯。\n\n只要还贴在开阔地面上奔走，类似的巨兽脚步与泥泞积水就随时可能把你卷入无妄之灾。",
      "Multi-ton Yangchuanosaurus and Shunosaurus stride straight through the brush. The giants do not spare a glance for the grass blades, yet the flying clods of mud and bone-rattling tremors from their footfalls still wallop your tiny frame in the understory.\n\nAs long as you scurry across open ground, giant footsteps and muddy puddles can sweep you into collateral disaster at any moment."
    ],
    [
      "生态学科普 侏罗纪森林里的体型悬殊",
      "Ecology Note: Extreme Size Disparities in the Jurassic Forest"
    ],
    [
      "燕辽森林中早期哺乳形动物体重多在数十克级别，与数吨重的兽脚类、蜥脚类恐龙相差十万倍以上。即便大型恐龙并不以它们为食，林下活动依然充满被踩踏与泥水扰动的风险。",
      "Early mammaliaforms in the Yanliao forests typically weighed only a few dozen grams—over a hundred thousand times lighter than multi-ton theropods and sauropods. Even when giant dinosaurs never hunted them, life on the forest floor meant constant danger from trampling and churning mud."
    ],
    [
      "体内暗流 宿主转换",
      "Internal Undertow · Host Switching"
    ],
    [
      "林间水汽把吸虫幼虫带进了更广阔的食物网。侏罗纪吸虫已将八米长的永川龙锁定为终宿主，而你则沦为了供养其幼虫发育的中间宿主，体内失血骤然加剧。\n\n寻常皮毛梳理够不到血管与脏器深处，脚下有巨兽震荡、体内有吸虫放血，看来很快得在栖息空间上寻找出路了。",
      "Forest humidity has carried fluke larvae deep into the food web. Jurassic Flukes have locked onto the eight-meter Yangchuanosaurus as their definitive host, demoting you to an intermediate host nursing their larvae—and internal blood loss spikes sharply.\n\nNo amount of fur-grooming reaches deep inside blood vessels and organs. With giants shaking the earth below and flukes draining you within, you will soon need a new place to live."
    ],
    [
      "寄生生物学科普 为什么中间宿主往往受损更重？",
      "Parasitology Note: Why Intermediate Hosts Often Suffer Worse Damage"
    ],
    [
      "许多复殖吸虫需要先后经历小型中间宿主与大型终宿主才能完成繁殖。在中间宿主体内，寄生虫往往更积极地消耗宿主精力，以便终宿主更容易捕食并延续寄生循环。",
      "Many digenean flukes must pass through a small intermediate host before reaching a large definitive host to reproduce. Inside the intermediate host, parasites often drain vitality more aggressively—making the host easier for the definitive host to catch and completing the transmission cycle."
    ],
    [
      "高空预警 暮色翼影",
      "Aerial Warning · Wings at Dusk"
    ],
    [
      "树梢之上的长尾黑影",
      "Long-Tailed Shadows Above the Treetops"
    ],
    [
      "刚离开危机四伏的开阔地面稍作喘息，暮色笼罩的银杏树冠上空却忽然掠过几道修长的黑影——展开皮膜翼、尾端带着菱形舵叶的长尾翼龙正在林梢间低空盘旋，尖锐的鸣叫惊散了枝头的虫群。\n\n躲开了脚下的八米巨兽，并不意味着高枝就是世外桃源：很快，头顶这群暮色猎手就要把树冠划入它们的猎场了。",
      "No sooner have you caught your breath away from the perilous forest floor than slender dark silhouettes skim over the twilight ginkgo canopy—long-tailed pterosaurs with stretched wing membranes and diamond-shaped tail vanes circling low across the treetops, their shrill cries scattering insects from the boughs.\n\nEscaping the eight-meter giants below does not make the high branches a haven. Soon, these twilight hunters will claim the canopy as their hunting ground."
    ],
    [
      "古生物科普 侏罗纪林冠层的天空掠食者",
      "Paleontology Note: Aerial Predators of the Jurassic Canopy"
    ],
    [
      "中晚侏罗世的燕辽与索伦霍芬森林上空活跃着喙嘴龙、蛙嘴龙等长尾与短尾翼龙。它们在黄昏与黎明间沿林冠边缘低空巡航，对在枝头活动的小型脊椎动物与大型昆虫构成直接威胁。",
      "Above the Middle–Late Jurassic forests of Yanliao and Solnhofen flew both long-tailed and short-tailed pterosaurs such as Rhamphorhynchus and Anurognathus. Cruising low along the canopy edge at dusk and dawn, they posed a direct threat to small vertebrates and large insects foraging in the branches."
    ],
    [
      "顶层夹击 翼龙巡空",
      "Overhead Siege · Pterosaurs on Patrol"
    ],
    [
      "喙嘴龙接管暮色树冠，立体夹击成形",
      "Rhamphorhynchus Claims the Dusk Canopy—The Siege Closes In"
    ],
    [
      "翼展宽阔的喙嘴龙正式把这片银杏与松柏林冠划入了暮色猎场！它居高临下俯冲掠过树梢，尖利长喙险些擦过你的背脊——脚下有永川龙巡林，头顶有喙嘴龙俯冲，血管里还有吸虫伺机放血，真正的“三明治立体夹击”已经全面合拢。\n\n在这片暗影重重的林海里，单靠躲避远远不够，你必须同时打磨体内的防线与暗夜里的敏锐反应。",
      "Broad-winged Rhamphorhynchus has officially claimed this ginkgo and conifer canopy as its twilight hunting ground! Diving from above, its needle-sharp beak nearly grazes your spine. With Yangchuanosaurus patrolling below, Rhamphorhynchus swooping above, and flukes waiting to bleed you from within, the three-way siege has snapped shut.\n\nIn this shadow-drenched forest, hiding alone will no longer suffice—you must sharpen both your internal defenses and your nocturnal reflexes."
    ],
    [
      "古生物科普 哺乳动物的“夜行瓶颈”",
      "Paleontology Note: The Mammalian \"Nocturnal Bottleneck\""
    ],
    [
      "古生物学将中生代哺乳动物在恐龙与翼龙双重压迫下被迫全面转向夜行与隐蔽生态位的漫长时期称为“夜行瓶颈”。正是这种高压夹击，倒逼出了早期哺乳类高度发达的听觉、嗅觉、高体温与灵敏应激能力。",
      "Paleontologists call the long era when Mesozoic mammals were forced into nocturnal, secretive niches under pressure from dinosaurs and pterosaurs the \"nocturnal bottleneck.\" That relentless squeeze forged early mammals' acute hearing, keen smell, high body temperature, and rapid stress responses."
    ],
    [
      "你迅速迁往另一处微生境，暂时甩开了周围环境中不断补给的新尾蚴，也打乱了体内吸虫的摄食节律，让它暂失啃食的力气。\n\n不过已经钻入脏器深处的成虫依然跟着你一起移动，迁徙窗口一过，林间湿气里的吸虫仍会伺机卷土重来。",
      "You dart to a fresh microhabitat, briefly shaking off the steady stream of new cercariae outside and disrupting the feeding rhythm of the flukes inside so they momentarily lose their grip.\n\nYet adult worms already buried deep in your organs travel right along with you—once the migration window closes, parasites thriving in the forest damp will be back for more."
    ],
    [
      "与附着在体表的体外寄生虫不同，钻入脏器与循环系统的体内吸虫不会随宿主迁徙而脱落；空间转移能争取宝贵的喘息与免疫窗口，但彻底清除仍需依靠宿主自身的免疫应答。",
      "Unlike ectoparasites clinging to fur or skin, endoparasitic flukes buried in organs and bloodstreams do not drop off when a host relocates. Shifting habitats buys precious breathing room and an immune window, but true clearance still depends on the host's own immune response."
    ],
    [
      "气候预警 季风将至",
      "Climate Warning · Monsoon Approaching"
    ],
    [
      "低沉云层压向燕辽林海",
      "Heavy Clouds Bear Down on the Yanliao Forest"
    ],
    [
      "远方海面吹来的暖湿气流在银杏林冠上空聚成铅灰色厚云，空气闷热潮湿得几乎能拧出水来，林下水洼开始泛起细密的水泡与虫鸣。\n\n看这架势，一场连绵数日的湿热季风雨很快就要倾盆而下，林间水体与古蝉多半会随之起变化。",
      "Warm, moisture-laden air off the distant sea gathers into lead-gray clouds over the ginkgo canopy. The air turns thick enough to wring out, and puddles below ripple with tiny bubbles and insect calls.\n\nBy the look of it, days of steamy monsoon rain are about to pour down—and both forest waters and cicadas are bound to change with it."
    ],
    [
      "地质与气候科普 侏罗纪季风的前兆",
      "Geology & Climate Note: Harbingers of the Jurassic Monsoon"
    ],
    [
      "盘古大陆裂解使中侏罗世东亚沿海呈现出鲜明的季风节律。暖湿水汽登陆前常伴随持续高湿与低气压，加速地表水膜形成与水媒寄生虫幼虫的活跃。",
      "The breakup of Pangaea gave Middle Jurassic coastal East Asia a pronounced monsoon cycle. Before warm, wet marine air makes landfall, persistent humidity and low pressure accelerate surface water films and stir waterborne parasite larvae into activity."
    ],
    [
      "温暖湿润的季风雨终于倾盆而下，树冠滴水不止，林下积水洼连成一片。湿气弥漫的雨林里，附着在水膜上的吸虫尾蚴随雨水四处扩散，连活跃在枝叶间的古蝉也难免沾染囊蚴。\n\n雨季里觅食得留个心眼，大口吞食湿润林间的古蝉很可能会惹来不小的腹痛与体内麻烦。",
      "Warm monsoon rain finally pours down, dripping endlessly from the canopy and merging forest puddles into sheets of water. Through the mist-soaked woods, fluke cercariae ride surface films everywhere, infecting even the cicadas active among the leaves with metacercariae.\n\nForage with caution during the wet season—gulping down damp-forest cicadas now can bring sharp gut pain and serious internal trouble."
    ],
    [
      "寄生生物学科普 湿度与虫媒囊蚴传播",
      "Parasitology Note: Humidity and Insect-Borne Metacercariae"
    ],
    [
      "许多复殖吸虫会在昆虫体内形成耐受性强的囊蚴。雨季高湿度环境下，自由游动的尾蚴更容易侵入昆虫体内，使捕食者在经口进食时面临更高的再感染风险。",
      "Many digenean flukes encyst inside insects as hardy metacercariae. In the high humidity of the wet season, free-swimming cercariae penetrate insect hosts far more easily, exposing insect-eating predators to much higher risk of oral reinfection."
    ],
    [
      "病从口入：囊蚴破壳扎根脏腑",
      "Swallowed Trouble: Metacercariae Hatch Inside Your Organs"
    ],
    [
      "你刚咽下这只雨季古蝉，腹腔深处便猛地一阵绞痛——潮湿雨林里的古蝉体内早已藏满吸虫囊蚴，它们顺着食道滑入胃肠后立刻破囊钻壁，不仅当场让你受创失血，还把体内吸虫的吸血势头推高了一截。\n\n这些钻进脏器深处的成虫既甩不掉也难一口气清干净，看来雨季里单靠吃古蝉风险不小，得尽快寻一条更洁净的觅食出路。",
      "The moment you swallow that wet-season cicada, a violent cramp twists deep inside your belly. Soaked-forest cicadas are packed with fluke metacercariae; sliding down into your gut, they burst from their cysts and burrow straight through the intestinal wall—dealing immediate blood loss and ramping up the internal drain.\n\nOnce buried deep in your organs, these worms can neither be shaken off nor cleared in a single sweep. Relying on cicadas alone in the rains is a gamble—you need a cleaner way to eat."
    ],
    [
      "寄生生物学科普 经口囊蚴感染为何更难缠？",
      "Parasitology Note: Why Oral Metacercarial Infections Hit Harder"
    ],
    [
      "复殖吸虫在昆虫体内形成的囊蚴拥有耐胃酸的厚壁，一旦被捕食者吞下便在肠道脱囊并经门静脉迁入肝胆深处，不仅造成急性黏膜损伤，在免疫系统完成记忆清理前还会持续加重宿主消耗。",
      "Digenean metacercariae encysted inside insects have thick, acid-resistant walls. Once swallowed by a predator, they excyst in the intestine and migrate via the portal vein deep into the liver and bile ducts—causing acute mucosal injury and compounding host drain until adaptive immunity clears them."
    ],
    [
      "气候预警 雨歇转干",
      "Climate Warning · Rains Retreat, Dryness Looms"
    ],
    [
      "季风雨散尽，内陆干风悄然逼近",
      "Monsoon Skies Clear as Dry Inland Winds Creep Closer"
    ],
    [
      "连绵数日的季风雨终于停歇，阳光重新穿透银杏与松柏枝叶，新生羽化的洁净古蝉再次爬上枝头鸣叫，此刻捕食古蝉已不再有雨季囊蚴之忧。\n\n不过西面山谷吹来的风已带上几分干凉气息，树梢叶片开始微微卷曲——看这势头，一场干燥少雨的旱季很快就要来临，林间虫群怕是要钻土躲藏了。",
      "Days of monsoon rain finally break, sunlight filters once more through ginkgo and conifer needles, and freshly emerged, clean cicadas climb back onto the branches to sing—safe to hunt without fear of wet-season metacercariae.\n\nYet the breeze from the western valleys already carries a dry, cool edge, curling the topmost leaves. A parched dry season is closing in fast, and the forest insects will soon retreat underground."
    ],
    [
      "古气候科普 中晚侏罗世的干湿季交替",
      "Paleoclimate Note: Wet-Dry Cycles of the Middle–Late Jurassic"
    ],
    [
      "中晚侏罗世燕辽地区虽整体温润，但仍存在明显的季节性干湿波动。季风退去后内陆干凉气流南下，往往会触发林间节肢动物的周期性蛰伏与溪流水位回落。",
      "Although the Middle–Late Jurassic Yanliao region was broadly temperate and moist, it still experienced marked wet-dry swings. When the monsoon retreated and cool, dry inland air pushed south, forest arthropods routinely entered dormancy while stream levels fell."
    ],
    [
      "季节更替 干季虫荒",
      "Seasonal Shift · Dry-Season Insect Dearth"
    ],
    [
      "干季来临，古蝉连续潜藏地下",
      "Dry Season Arrives—Cicadas Vanish Underground"
    ],
    [
      "干凉气流掠过整片森林，侏罗纪古蝉成片钻入树根与深层腐殖土蛰伏，枝头骤然安静下来；下方溪流水位也随之骤降，同门狸尾兽的身影愈发焦躁。\n\n恒温小兽若接连断粮很快就会面临能量亏空，此刻正是检验食谱弹性或耐饥储备的关头。",
      "Cool, dry air sweeps across the forest. Jurassic Cicadas burrow en masse into tree roots and deep humus to wait out the drought, plunging the canopy into silence, while stream levels drop below and your cousin Castorocauda grows visibly restless.\n\nA warm-blooded miniature mammal faces an energy crash after just a few missed meals—now is the true test of your dietary flexibility or fasting reserves."
    ],
    [
      "生态学科普 昆虫蛰伏对食虫哺乳类的考验",
      "Ecology Note: How Insect Dormancy Tests Insectivorous Mammals"
    ],
    [
      "当季节性干旱导致昆虫丰度骤降时，早期哺乳动物要么依靠啃食植物种子、水生小虫等替代食源渡过难关，要么通过降低代谢与休整来熬过断粮窗口。",
      "When seasonal drought causes insect abundance to plummet, early mammals had to either pivot to fallback foods like plant seeds and aquatic insects, or lower their metabolism and rest through the lean stretch."
    ],
    [
      "同门落幕 生态分流",
      "A Cousin's Exit · Ecological Divergence"
    ],
    [
      "狸尾兽撤离水岸，燕辽同门的岔口",
      "Castorocauda Leaves the Creek—A Fork in the Yanliao Lineage"
    ],
    [
      "干季退去，健康的古蝉重新爬上枝头鸣叫。可下方溪畔的半水生同门狸尾兽，终究没能扛过水媒吸虫反复消耗与干季枯水期的双重夹击，拖着疲惫身躯悄然撤离了这片森林。\n\n同样是在恐龙与翼龙的阴影下求生，下水避险的支系已经掉队；而挺过雨季与虫荒的你，即将迎来最后一次蜕变。",
      "The dry season lifts, and healthy cicadas climb back onto the branches to sing. Yet down by the creek, your semi-aquatic cousin Castorocauda could not withstand the twin grind of waterborne flukes and dry-season low water, dragging its weary frame quietly out of the forest.\n\nBoth lineages fought to survive beneath dinosaurs and pterosaurs, yet the waterbound branch has fallen behind—while you, having weathered rains and famine, stand on the brink of one final transformation."
    ],
    [
      "燕辽生物群同时保存了半水生的狸尾兽、滑翔的远古翔兽与树栖真兽类中华侏罗兽。面对中生代恐龙与翼龙的立体压迫，不同哺乳形类尝试了截然不同的突围路径，最终树栖杂食真兽类走通了演化主干。",
      "The Yanliao Biota preserves semi-aquatic Castorocauda, gliding Volaticotherium, and arboreal eutherian Juramaia side by side. Under the three-dimensional pressure of Mesozoic dinosaurs and pterosaurs, different mammaliaforms tried starkly different escape routes—and it was the arboreal, omnivorous eutherians who broke through onto the main evolutionary highway."
    ],
    [
      "物种演进 终局前夜",
      "Evolutionary Milestone · Eve of the Endgame"
    ],
    [
      "演进为中华侏罗兽：固定树巢的隐患",
      "Evolving into Juramaia: The Peril of a Fixed Nest"
    ],
    [
      "历经林下震荡、暮色翼龙与干湿季交替的洗礼，你正式演进为早期真兽类代表——中华侏罗兽。可眼看育幼季节临近，留在树洞里的旧卵窝却成了最大的破绽：卵窝散发的温热气味既引来了高空喙嘴龙反复低飞盯梢，潮湿苔藓又在暗中滋生吸虫。\n\n在地面恐龙、空中翼龙与体内吸虫的三重夹击下，如何把新一代幼崽稳稳护到黎明，就在眼前的最后一次抉择。",
      "Forged by ground tremors, twilight pterosaurs, and swinging seasons, you officially evolve into an early eutherian pioneer—Juramaia. Yet as breeding season approaches, your old egg nest inside the tree hollow becomes your glaring weak point: its warm scent draws Rhamphorhynchus into repeated low passes, while damp moss quietly breeds flukes.\n\nCaught between ground dinosaurs, skyborne pterosaurs, and internal flukes, how you carry a new generation safely to dawn hinges on the final choice before you."
    ],
    [
      "古生物科普 中华侏罗兽的化石发现",
      "Paleontology Note: The Fossil Discovery of Juramaia"
    ],
    [
      "2011 年命名的中华侏罗兽发现于中国辽宁建昌髫髻山组，距今约 1.6 亿年，是目前已知最早的真兽类（有胎盘哺乳动物祖先）化石之一。",
      "Named in 2011 from the Tiaojishan Formation in Jianchang, Liaoning, China, Juramaia dates to roughly 160 million years ago and ranks among the earliest known fossils of Eutheria—the ancestral lineage of placental mammals."
    ],
    [
      "终局阶段 薪火延续",
      "Final Stage · Carrying the Torch"
    ],
    [
      "三明治夹缝中的黎明守望",
      "Vigil for Dawn Inside the Three-Way Vise"
    ],
    [
      "终局的生存大考正式打响！永川龙仍在林下巡游，暮色里的喙嘴龙虎视眈眈盘旋树冠，体内的侏罗纪吸虫也随时准备趁虚而入。\n\n稳住血线、妥善应付体内吸虫与空中俯冲，并在林海破晓前成功育成两代新生幼体，为早期真兽类点燃跨越亿年的生命火种吧！",
      "The final survival exam begins! Yangchuanosaurus still patrols the forest floor, Rhamphorhynchus circles the dusk canopy with predatory focus, and Jurassic Flukes wait inside to exploit any lapse.\n\nHold your HP steady, weather both internal parasites and aerial dives, and raise two new generations before dawn breaks over the forest—lighting an eutherian flame that will burn across hundreds of millions of years!"
    ],
    [
      "演化科普 为什么繁衍革新比单打独斗更关键？",
      "Evolution Note: Why Reproductive Innovation Matters More Than Brute Strength"
    ],
    [
      "在中生代巨兽林立的森林中，体长仅十余厘米的早期真兽类不可能靠蛮力击败恐龙或翼龙。真正让它们笑到最后的，是更高的幼体成活率、杂食韧性与在夹缝中稳定延续种群的能力。",
      "In Mesozoic forests crowded with giants, early eutherians measuring barely a dozen centimeters could never overpower dinosaurs or pterosaurs by force. What let them outlast the giants was higher juvenile survival, omnivorous flexibility, and the ability to keep their populations thriving in the margins."
    ],
    [
      "我是永川龙——这片燕辽森林八米长的绝对主宰。平时林下巡游，连正眼我都懒得往草缝里瞧上一眼。可刚才你这几十克重的小东西，居然敢迈着小短腿冲我龇牙谈地盘？\n\n这算不上什么竞争，我不过是低头顺嘴咬了你一口。权当给你个记性：滚回你的灌丛或高枝去，别再拿这种可笑的挑衅来消磨我的耐心。",
      "I am Yangchuanosaurus—eight meters of undisputed ruler over this Yanliao forest. On patrol I barely bother glancing down into the grass. Yet just now, a few-dozen-gram morsel like you actually scurried up on stubby legs and bared its teeth to talk territory?\n\nHardly a contest—I simply dipped my snout and gave you a casual nip. Consider it a lesson: scuttle back to your bushes or high branches, and stop testing my patience with comical theatrics."
    ],
    [
      "枝影微光，真兽黎明",
      "Glimmer in the Branches, Dawn of Eutheria"
    ],
    [
      "破晓的金色晨光穿透银杏与松柏的层层针叶，洒在林海之上。脚下依旧回荡着永川龙与蜀龙低沉的脚步，高空仍有喙嘴龙掠过云际，潮湿苔藓里的吸虫也未曾从地球消失——但身怀树栖抓握、高体温免疫、磨楔齿与早期胎盘的中华侏罗兽，已在这片立体夹缝中稳稳护住了两代新生幼体。\n\n无需与巨兽争锋，亦不向天空低头。借由“随行摇篮”走出固定卵巢的早期真兽类，就此掀开了有胎盘哺乳动物漫长史诗的第一页。",
      "Golden morning light pierces layered ginkgo and conifer needles, washing over the forest sea. Below, the heavy footsteps of Yangchuanosaurus and Shunosaurus still boom; overhead, Rhamphorhynchus still slices across the clouds; in the damp moss, flukes have hardly vanished from Earth—yet armed with grasping hands, warm-blooded immunity, tribosphenic molars, and an early placenta, Juramaia has safely carried two new generations through the three-dimensional vise.\n\nNever matching giants in strength, never bowing to the sky, early eutherians stepped free of the fixed nest with their \"portable cradle\"—and turned the opening page of the grand epic of placental mammals."
    ],
    [
      "距今约 1.6 亿年的中华侏罗兽代表了有胎盘哺乳动物（真兽类）的演化起点。它在恐龙与翼龙立体统治的侏罗纪森林里，依靠树栖攀爬、磨楔齿杂食与体内孕育优势站稳脚跟，最终成为包括人类在内绝大多数现生哺乳动物的远古先驱。",
      "Living roughly 160 million years ago, Juramaia marks the evolutionary starting point of placental mammals (Eutheria). In Jurassic forests ruled from floor to sky by dinosaurs and pterosaurs, its arboreal climbing, tribosphenic omnivory, and internal gestation secured a foothold—making it an ancient forerunner to the vast majority of living mammals, humans included."
    ],
    [
      "溪影水兽",
      "Creek-Shadow Swimmer"
    ],
    [
      "顶着满溪吸虫尾蚴，硬把两代幼崽拉扯大的水岸奇兵",
      "A waterside maverick that braved cercaria-packed streams to raise two generations"
    ],
    [
      "核心偏离特征：第 1 次抉择演化【半水生蹼爪泳尾】（未上树冠）",
      "Key Divergence: Evolved [Semi-Aquatic Webbed Paws & Paddle Tail] at Choice 1 (never took to the canopy)"
    ],
    [
      "没有爬上银杏与松柏高枝，却凭蹼爪泳尾借水影避开喙嘴龙，硬靠浅溪捕虫与胎生护住了两代幼体。",
      "Skipped the ginkgo and conifer canopy, using webbed paws, stream shadows, creek foraging, and live gestation to evade Rhamphorhynchus and raise two generations."
    ],
    [
      "面对地面恐龙与高空翼龙，你没有往树冠上爬，而是像同门狸尾兽一样长出蹼爪扁尾扎进了林间溪流。尽管溪水里密集的吸虫尾蚴一次次把你拉回寄生泥潭，你却凭着水影隐蔽躲开喙嘴龙俯冲、浅溪不断粮稳住体能，硬是在破晓前把两代幼崽带出了水岸！",
      "Faced with ground dinosaurs and aerial pterosaurs, you skipped the canopy and plunged into the forest streams with webbed paws and a flat tail like Castorocauda. Even as dense cercariae dragged you back into parasitic mire time and again, stream-shadow cover dodged Rhamphorhynchus dives and steady creek foraging kept your strength up—guiding two generations safely past dawn!"
    ],
    [
      "真实历史中，以狸尾兽为代表的半水生哺乳形类虽能借水体躲开部分陆地与空中天敌，却长期暴露在水媒寄生虫与季节枯水的双重压力下，最终未能成为真兽类的主干。\n本局你能逆势通关，是因为你善用浅溪捕虫化解干季虫荒，并配合高效免疫与体内孕育扛住了水媒寄生消耗；但要解锁下一纪元，仍需走通树栖真兽正史。",
      "In real history, semi-aquatic mammaliaforms like Castorocauda used water to evade some terrestrial and aerial predators, but chronic exposure to waterborne parasites and seasonal low water kept them off the main eutherian trunk.\nYou pulled off this upset by leveraging creek foraging through the dry-season dearth and pairing strong immunity with internal gestation to survive waterborne drain; to unlock the next era, however, you must still complete the canonical arboreal eutherian path."
    ],
    [
      "蛰寒小兽",
      "Chill-Torpor Survivor"
    ],
    [
      "靠节能休眠和好胃口扛过翼龙与吸虫的佛系真兽",
      "A laid-back eutherian that outlasted pterosaurs and flukes on power-saving naps and hearty recovery"
    ],
    [
      "核心偏离特征：第 2 次抉择演化【低温低耗休眠】（未强化高体温警备免疫）",
      "Key Divergence: Evolved [Low-Temp Energy-Saving Torpor] at Choice 2 (did not upgrade high-temp vigilance and immunity)"
    ],
    [
      "没有把高体温免疫与警觉拉满，却靠压低代谢、延长耐饥与高效率繁殖休整，在立体夹击下护住两代幼崽。",
      "Passed on peak warm-blooded immunity and vigilance, yet protected two generations through the three-way siege via lowered metabolism, extended fasting, and potent recovery."
    ],
    [
      "面对头顶俯冲的喙嘴龙与体内的吸虫，你没有硬烧热量去堆高体温警备，而是干脆压低心率当起了一只精打细算的节能小兽。尽管慢半拍的神经反射与免疫应答让你挨了不少惊险擦伤，你却凭着更宽裕的耐饥底线与扎实的繁殖回血，硬撑到黎明护住了两代血脉！",
      "Facing diving Rhamphorhynchus overhead and flukes within, you refused to burn calories on high-temperature vigilance, dialing down your pulse instead to live as a thrifty, energy-saving survivor. Though sluggish reflexes and slower immunity cost you plenty of close scrapes, wider fasting margins and hearty breeding recovery carried two generations all the way to dawn!"
    ],
    [
      "真实演化中，频繁压低体温进入蛰伏会同步削弱淋巴免疫与夜间逃逸反应，在翼龙俯冲与体内寄生虫夹击的侏罗纪树冠里容易陷入慢性失血。\n本局你能通关，是因为你借助树冠迁徙的喘息窗口、磨楔齿洁净球果与早期胎盘稳住了血线，把省电续航的优势发挥到了充分。",
      "In real evolution, frequent low-temperature torpor dampens lymphocyte immunity and nocturnal escape reflexes alike, leaving canopy dwellers prone to chronic blood loss under pterosaur dives and internal parasites.\nYou cleared this run by pairing canopy migration respites, clean cones via tribosphenic molars, and an early placenta to stabilize HP—squeezing every ounce of endurance out of power-saving mode."
    ],
    [
      "裂甲尖齿兽",
      "Chitin-Cracker Fang"
    ],
    [
      "拒啃松果、凭一口尖牙硬闯干湿季的纯食虫传奇",
      "A pure-insectivore legend that refused pinecones and pierced its way through wet and dry seasons on razor cusps alone"
    ],
    [
      "核心偏离特征：第 3 次抉择演化【单一尖锐食虫齿】（未演化磨楔齿）",
      "Key Divergence: Evolved [Pure Piercing Insectivore Cusps] at Choice 3 (never evolved tribosphenic molars)"
    ],
    [
      "坚持纯食虫路线不碰球果，却靠着精准破甲高额回血与干季休整节拍，奇迹般护住了两代幼体。",
      "Stuck to pure insectivory without touching a single cone, yet miraculously raised two generations on high-recovery armor-piercing strikes and sharp dry-season pacing."
    ],
    [
      "银杏与松柏的球果挂满枝头，你却看都不看一眼，把满口牙齿磨成了专克古蝉硬壳的锋利尖锥。雨季里你挑拣洁净虫肉小心避险，干季古蝉钻土后你又靠提前攒满血线与繁殖喘息硬扛虫荒，竟然一口素食没吃就顶着翼龙与吸虫走到了黎明！",
      "Ginkgo and conifer cones hung heavy on every bough, yet you never spared them a glance—honing your teeth into piercing spikes built solely to crack cicada shells. You picked clean meat through the wet season and rode out the dry-season insect dearth on banked HP and timed breeding breaks, reaching dawn under pterosaurs and flukes without taking a single vegetarian bite!"
    ],
    [
      "纯食虫齿列在虫群繁盛期捕猎效率亮眼，但在中晚侏罗世显著的季节性干旱与虫媒寄生高峰面前缺乏备选食源，容易因周期性断粮而种群锐减；磨楔齿带来的杂食弹性才是真兽类脱颖而出的核心。\n本局你能逆势通关，靠的是你在干季前把控好血线与繁殖节奏，并用破甲尖齿的高额回血扛住了立体消耗。",
      "Pure insectivore dentition shines during insect booms, but facing Middle–Late Jurassic seasonal droughts and insect-borne parasite spikes without fallback foods leaves populations vulnerable to periodic crashes; the omnivorous versatility of tribosphenic molars was what set eutherians apart.\nYou beat the odds by banking HP and timing breeding ahead of the dry season, using your piercing cusps' heavy recovery to soak up the three-way drain."
    ],
    [
      "高巢卵兽",
      "High-Nest Egg-Keeper"
    ],
    [
      "守着羊膜卵与厚草树洞扛住翼龙掏窝的守旧大师",
      "A traditionalist master who clung to amniotic eggs and a thick grass hollow, defying pterosaur raids"
    ],
    [
      "核心偏离特征：第 4 次抉择演化【厚草树洞守巢】（未演化早期胎盘）",
      "Key Divergence: Evolved [Thick Grass Hollow Nesting] at Choice 4 (never evolved an early placenta)"
    ],
    [
      "没有褪去羊膜卵走上胎生之路，却凭高枝干草巢的快节奏休整与濒危孵化，硬是在翼龙眼皮底下孵出了两代后代。",
      "Never shed amniotic eggs for live birth, yet hatched two generations right under pterosaurs' noses through brisk hollow-nest recovery and emergency hatching."
    ],
    [
      "直到晚侏罗世终局前夜，你依然舍不得告别祖传的【羊膜卵】，在高枝树洞里织起了一座厚实暖和的干草巢。尽管头顶的喙嘴龙几次俯冲骚扰、潮湿草垫也招来了吸虫回潮，你却借着快节奏繁殖与手里捏紧的羊膜卵底牌，硬是在破晓前把两代幼崽拉扯成人！",
      "Right up to the Late Jurassic finale, you refused to part with your ancestral [Amniotic Egg], weaving a thick, warm dry-grass nest high inside a tree hollow. Even as Rhamphorhynchus swooped in to harass you and damp bedding invited fluke flare-ups, brisk breeding cycles and your tightly held [Amniotic Egg] failsafe saw two generations grown before dawn!"
    ],
    [
      "在空中翼龙巡猎、潮湿寄生虫活跃的中生代森林里，固定树洞草巢既容易暴露气味招来掏窝，又易吸潮生虫；早期真兽类正是通过胎生与胎盘“随行摇篮”才彻底甩开了这份束缚。\n本局你能奇迹通关，是因为前三轮树栖、免疫与磨楔齿构筑了扎实底盘，加上你顶住掏窝风险靠快节奏繁殖凑齐了两代血脉。",
      "In Mesozoic forests patrolled by pterosaurs and plagued by damp-loving parasites, a fixed grass hollow both leaked scent to nest raiders and bred parasites; only viviparity and the placental \"portable cradle\" broke early eutherians free of that bind.\nYou pulled off this miracle because arboreal climbing, strong immunity, and tribosphenic molars built a rock-solid foundation—letting you brave raid risks and fast-cycle two generations to safety."
    ],
    [
      "潜溪奇齿兽",
      "Creek-Bound Oddfang"
    ],
    [
      "两项核心构造偏离正轨，却靠实战算计打穿三明治夹击的奇行支系",
      "An offbeat lineage that broke from canon on two core traits yet outsmarted the three-way siege"
    ],
    [
      "核心偏离特征：两项关键抉择偏离树冠真兽正轨，走出另类生存组合",
      "Key Divergence: Departed from the canonical arboreal eutherian path on two key choices, forging an unconventional survival combo"
    ],
    [
      "同时偏离了两项早期真兽类核心革新，却凭着水岸觅食、休眠续航或高巢保底的互补配合护住了两代血脉。",
      "Strayed from two core early-eutherian innovations at once, yet protected two generations by balancing waterside foraging, torpor endurance, or hollow-nest insurance."
    ],
    [
      "你没有按教科书上的标准蓝图拼装自己。顶着两项偏离正史的冷门特征，你在地面恐龙、高空喙嘴龙、干湿交替与体内吸虫的多重夹击里见招拆招，愣是把看似互相掣肘的构型打出了奇效，在林海晨光里护住了两代新生！",
      "You never followed the textbook blueprint. Carrying two off-meta traits against the historical grain, you parried ground dinosaurs, diving Rhamphorhynchus, swinging seasons, and internal flukes turn by turn—coaxing surprising synergy from a seemingly mismatched build to guide two new generations into the morning light!"
    ],
    [
      "真实演化中，两项非协同特征叠加往往会放大代谢、躲避与寄生短板——例如水栖高染虫叠加低体温弱免疫，或纯食虫叠加脆弱固定草巢，在百万年尺度上很难维持稳定种群。\n本局你能创下这一奇迹，靠的是你在每一次危机节点精准调度迁徙、繁殖与觅食节奏，用出色的临场博弈弥补了构造短板。",
      "In real evolution, stacking two uncoordinated traits tends to compound metabolic, evasion, and parasite weaknesses—such as aquatic infection risk paired with sluggish torpor immunity, or pure insectivory paired with a vulnerable fixed nest—making populations unsustainable over millions of years.\nYou achieved this miracle through razor-sharp tactical timing of migration, breeding, and foraging at every crisis, compensating for anatomical flaws with deft improvisation."
    ],
    [
      "逆林混元兽",
      "Canopy-Defying Chimera"
    ],
    [
      "一路反着演化史走，偏偏在巨兽与翼龙夹缝里活到黎明的燕辽奇观",
      "A Yanliao marvel that ran opposite to evolutionary history at every turn—yet survived between giants and pterosaurs until dawn"
    ],
    [
      "核心偏离特征：三项及以上关键抉择偏离正史，以多重异构组合逆势通关",
      "Key Divergence: Departed from canon on three or more key choices, winning against the odds with an unorthodox hybrid build"
    ],
    [
      "几乎舍弃了早期真兽类的全部经典装备，却靠滴水不漏的血线经营把一副冷门拼装躯体带到了黎明。",
      "Abandoned nearly every classic early-eutherian adaptation, yet steered an improvised off-meta body to dawn through airtight HP management."
    ],
    [
      "翻遍整个燕辽生物群的化石图录，也找不到与你此刻模样相仿的标本——栖息地、体温、齿列与繁衍几乎步步走在了真实历史的岔路上。可自然选择从不只认一份标准答案，你硬是靠着冷静的节奏把控与几分绝境好运，把两代血脉带过了三明治立体夹击！",
      "Flip through the entire fossil atlas of the Yanliao Biota and you will not find a single specimen resembling what you have become—habitat, thermoregulation, dentition, and reproduction nearly all diverged from history. Yet natural selection never grades on a single answer key; through cool-headed pacing and a dash of desperate luck, you carried two generations straight through the three-way siege!"
    ],
    [
      "多重冷门特征叠加在真实自然界中往往彼此拆台：水媒高感染、低体温慢反应、窄食谱与脆弱固定巢同时存在时，族群几乎不可能挺过漫长的生态洗牌。\n本局你能触发这一演化奇迹，证明你在短周期对局里把每一项冷门增益与应急手段都榨出了最大价值；若想解锁下一纪元，还请重整路线走通真正的树冠真兽之路。",
      "In nature, stacking multiple off-beat traits usually sabotages itself: high waterborne infection, sluggish low-temp reflexes, a narrow diet, and a fragile fixed nest would almost certainly doom a lineage across long ecological turnovers.\nTriggering this Evolutionary Miracle proves you wrung every drop of value from niche bonuses and emergency tactics over a tight run; to unlock the next era, chart a fresh course down the true arboreal eutherian path."
    ],
    [
      "你突发奇想，打算顺着鳞片爬上永川龙的脚踝蹭一趟免费的离地电梯——既不沾林下泥水，又能借八米霸主的威风吓退一切宵小。刚在人家脚趾缝里找好舒服的坐姿，头顶那尊庞然大物忽然锁定了前方的蜀龙，猛地迈步加速冲刺。\n\n随着一阵堪比小型地震的颠簸，你像一颗脱手的松果般被甩进泥坑，还顺脚被后续跟上的大脚掌替你压实了一层松软的侏罗纪原生泥膜，提前完成了化石封存工序。",
      "On a sudden whim, you decide to scale a Yangchuanosaurus ankle for a free elevated ride—staying clear of forest mud while borrowing an eight-meter tyrant's aura to intimidate lesser foes. Just as you settle cozily between its toes, the colossus overhead locks onto a Shunosaurus ahead and bolts into a sprint.\n\nA mini-earthquake later, you are flung into a mud pit like a dropped pinecone, where the trailing foot kindly tamps you beneath a soft mask of authentic Jurassic mud—completing your fossilization well ahead of schedule."
    ],
    [
      "为了彻底治一治爱钻内脏的侏罗纪吸虫，你抱着松柏树干痛饮了一顿金黄黏稠的新鲜树脂，盘算着给肠胃和血管里里外外刷上一层纯天然防虫漆。效果立竿见影——不到半分钟，体内的吸虫确实被粘得动弹不得，顺便把你的食道、胃袋和肺叶也浇筑成了无缝一体成型件。\n\n一亿六千万年后，古生物学家敲开燕辽地层里一块罕见的双生物琥珀，对着里面表情安详的你与一只同步定格的吸虫陷入了长久沉思：这大概是古生物学史上最硬核的同归于尽。",
      "Determined to cure your organ-burrowing Jurassic Flukes once and for all, you hug a conifer trunk and guzzle golden, syrupy fresh resin, planning an all-natural anti-parasite lacquer for your gut and vessels. Results arrive immediately: within thirty seconds, every fluke inside is glued dead in its tracks—right along with your esophagus, stomach, and lungs cast into a single seamless sculpture.\n\nOne hundred and sixty million years later, paleontologists split open a rare double-inclusion Yanliao amber, gaze at your peaceful expression beside a synchronized frozen fluke, and ponder what may be the most hardcore mutual takedown in fossil history."
    ],
    [
      "嫌啃虫壳和咬松果太费牙，你干脆把祖传的异型颊齿全退化成一根细长角质吸管，踮着脚尖溜到午睡的永川龙嘴边，打算品尝一口森林霸主现产的免费电解质饮品。\n\n吸管刚探进牙缝吸了第一口，永川龙恰好翻身打了个舒坦的哈欠，上下颌顺势轻轻一合——你连给这口侏罗纪原味冷饮打个五星差评的机会都没捞着，就被当成餐后剔牙小零食打包带走了。",
      "Deciding that crunching bug shells and pinecones is too hard on enamel, you trade your ancestral heterodont cheek teeth for a slender keratin straw and tiptoe up to a napping Yangchuanosaurus, eager to sample the forest tyrant's complimentary electrolyte beverage.\n\nThe instant your straw dips between its teeth for a first sip, the giant rolls over with a contented yawn and lets its jaws close gently shut—packing you away as an after-dinner toothpick snack before you can even leave a one-star review on that vintage Jurassic drink."
    ],
    [
      "眼看树洞旧巢既招翼龙又易发霉，你灵机一动，趁着永川龙外出巡林的空当，把自家一窝羊膜卵悄悄埋进了人家温暖干燥的沙坑暖窝里，临走前还贴心地替霸主抹平了脚印，心想这下既有恒温暖气又有八米免费保安。\n\n傍晚归来的永川龙一屁股坐下，听见身下传来几声清脆的咔嚓响。它好奇地低头嗅了嗅，很快顺着熟悉的哺乳类气味摸到树根下，把正在暗中观察育儿效果的你也一并请进了今日份加餐。",
      "Seeing your old tree-hollow nest plagued by pterosaurs and mold, you hatch a bright idea: while Yangchuanosaurus is out patrolling, you quietly bury your clutch of amniotic eggs in its warm, dry sand pit and even sweep away your tracks—picturing free central heating and an eight-meter bodyguard.\n\nReturning at dusk, Yangchuanosaurus plops down and hears several crisp crunches beneath it. Curious, it sniffs the sand, follows the familiar mammal scent straight to the tree roots, and invites you—peeking out to monitor your childcare scheme—right into tonight's extra course."
    ],
    [
      "体重数吨、身长八米的永川龙平时林下巡游，连正眼都懒得往草缝里几十克重的你身上扫一下。偏偏你鼓足勇气迈着小短腿冲到人家脚边龇牙谈领地，第一回被对方顺嘴咬了一口当作善意提醒，你居然还敢迎难而上再踹人家脚面。\n\n森林霸主终于放下了嘴边的蜀龙，专心致志地把你从灌丛翻到了树根，用一连串毫不留情的追咬教会了你中生代森林的第一条物业公约：别找八米房东催租。",
      "On routine patrol, a multi-ton, eight-meter Yangchuanosaurus scarcely spares a glance for a few-dozen-gram speck hidden in the grass. Yet you march right up to its toes on stubby legs and bare your teeth over territory; after taking a casual nip as a polite warning, you actually double down and kick its foot.\n\nAt last, the forest tyrant sets aside its Shunosaurus, flushes you from brush to tree roots, and delivers a relentless string of snaps to teach you Rule One of Mesozoic forest tenancy: never pick a fight with an eight-meter landlord."
    ],
    [
      "在燕辽森林的泥泞林下，永川龙与蜀龙动辄数吨重的步伐就是行走的地质灾害。这些庞然大物压根没打算与你为敌，甚至到最后都不知道脚底下的落叶层里曾经住过一只勤恳觅食的小兽。\n\n偏偏你在地面奔走时一头撞进了巨兽追猎掀起的沉重步点里，飞溅的泥块与剧烈地动结结实实带走了你的最后一丝生机——还没来得及抬头看清天空，头顶的光亮就先一步被巨足遮了个严实。",
      "Across the muddy floor of the Yanliao forest, the multi-ton strides of Yangchuanosaurus and Shunosaurus are walking geological hazards. The giants never meant you harm—in fact, they never even knew an earnest little forager lived in the leaf litter beneath their soles.\n\nDarting across open ground, you blundered straight into the pounding trail of a dinosaur chase. Flying clods and violent tremors snuffed out your last spark of life, a colossal foot blotting out the light overhead before you could even look up."
    ],
    [
      "你好不容易躲开了地面八米长的永川龙，却低估了头顶暮色里悄无声息滑翔而来的喙嘴龙。宽阔皮膜翼卷起的乱流瞬间吹散了松针遮蔽，一对尖利长喙精准锁定了枝头反应慢半拍的你。\n\n在“地面恐龙+空中翼龙”的三明治夹击里，你被老牌天空猎手当成了傍晚加餐顺手拎上了云端。",
      "You managed to escape the eight-meter Yangchuanosaurus below, only to underestimate the Rhamphorhynchus gliding silently through the dusk overhead. Wash from its broad wing membranes parted your conifer-needle cover in an instant, and a needle-sharp beak locked onto you a half-beat too slow on the branch.\n\nCaught in the vise of ground dinosaurs and aerial pterosaurs, you were hoisted into the clouds as an evening snack by a seasoned hunter of the sky."
    ],
    [
      "高枝树洞里的厚草暖窝既能挡风又能保住祖传的【羊膜卵】底牌，怎么看都是居家过日子的稳妥之选。偏偏固定不动的卵窝气味四散，很快引来了暮色里盘旋的喙嘴龙与顺着湿草钻回来的吸虫。\n\n在你守巢护卵进退两难的瞬间，头顶一声尖啸扑面而来，终究把你和那座精心编织的草窝一并留在了晚侏罗世的夜色里。",
      "A thick grass nest tucked in a high tree hollow blocked the wind and preserved your ancestral [Amniotic Egg] failsafe—it looked like the sensible homebody's choice. Yet an immobile nest leaked scent far and wide, drawing circling dusk Rhamphorhynchus and flukes creeping back through damp straw.\n\nTrapped between guarding your eggs and fleeing, you heard a shriek tear down from above—leaving both you and your carefully woven nest behind in the Late Jurassic night."
    ],
    [
      "湿热季风雨把整片森林泡成了水雾桑拿，挂在湿树干上的古蝉看着肥美多汁，你实在没忍住大口吞了下去。谁料这些雨季古蝉肚子里早已装满了耐胃酸的吸虫囊蚴，刚进胃肠就纷纷破壳钻入脏器深处安家落户。\n\n急性腹痛叠加成倍增长的体内吸血很快击穿了你的防线，让你在湿漉漉的雨林夜色里深刻领悟到：雨季林间的路边摊，真不是随便就能炫的。",
      "Steamy monsoon rains turned the entire forest into a misty sauna. Clinging to a wet trunk, a plump, juicy cicada proved too tempting to resist—you gulped it straight down. Too late, you learned wet-season cicadas are packed with acid-proof fluke metacercariae, which burst open in your gut and burrowed deep into your organs to set up house.\n\nSharp belly cramps paired with multiplied internal blood loss quickly shattered your defenses, leaving you with one sobering lesson in the drenched rainforest night: never gorge blindly on wet-season street food."
    ],
    [
      "长出一身漂亮防水针毛与宽扁泳蹼潜入林间溪流后，你确实彻底甩开了林下巨兽的沉重脚步，水影掩护也让头顶的喙嘴龙少了大半兴致。\n\n唯一的硬伤在于，淡水溪流恰好是侏罗纪吸虫尾蚴密度最高的天然游乐场——你每次下水扑腾都等于主动给房客敞开大门，终究在溪畔持续不断的寄生消耗里耗干了最后一滴血。",
      "Growing sleek waterproof guard hairs and broad webbed paddles to dive into forest streams truly freed you from stomping giants, and dappled water shadows took most of the sting out of overhead Rhamphorhynchus.\n\nThe fatal catch was that freshwater creeks are also the densest natural playground for Jurassic Fluke cercariae—every splash invited fresh tenants right through the front door, until relentless creekside parasitism drained your very last drop of blood."
    ],
    [
      "主动压低心率与体温确实把高耗能的小身板调成了省电模式，接连断顿也能多扛一阵子，休整回血更是扎实得令人安心。\n\n可惜你忘了给体内的免疫哨兵留一笔加班费——体温一降，淋巴细胞与听觉反射全跟着一起进入了慢动作休眠，血管深处的吸虫趁机大快朵颐，终于在你还没来得及重新升温前把血槽吸了个见底。",
      "Dialing down your pulse and body temperature truly shifted your high-burn frame into power-saving mode, stretching fasting margins and delivering reassuringly solid recovery.\n\nUnfortunately, you forgot to budget overtime pay for your internal immune sentinels—the moment your temperature fell, lymphocytes and auditory reflexes slipped into slow-motion standby, letting deep-vessel flukes feast unchecked until they drained your HP dry before you could warm back up."
    ],
    [
      "内陆干凉风一吹，林间古蝉齐刷刷钻进深层腐殖土里闭门谢客。银杏与松柏枝头明明挂满了富含油脂的洁净球果，香气飘得满树冠都是，可你那口专精刺穿虫壳的纤细尖齿啃上去只崩得牙根发酸。\n\n守着满树高能硬菜却硬是找不到下嘴的法子，连熬两夜之后，恒温小兽全速空转的高代谢引擎先一步烧穿了你的最后一格体力。",
      "As cool, dry inland winds swept through, the forest's cicadas burrowed into deep humus and hung up the closed sign. Oil-rich, clean ginkgo and conifer cones dangled from every branch, filling the canopy with their scent, yet your slender insect-piercing cusps only ached and skidded off the hard shells.\n\nSurrounded by a treetop feast you could not crack, you endured two hungry nights before your miniature warm-blooded engine—idling at full throttle—burned through your final bar of HP."
    ],
    [
      "面对钻入血管与脏器深处的复杂生活史吸虫，你一路既没抓准迁徙喘息的空档，又没能及时靠免疫应答把这位不速之客清出门外。\n\n日复一日的放血消耗下，你硬生生把自己养成了燕辽森林里最讲信用的移动献血车，直到最后一滴体力被吸虫礼貌签收，才轰然倒在湿润的苔藓丛中。",
      "Against complex-life-cycle flukes buried deep in your vessels and organs, you neither caught the right migration respites nor marshaled an immune response in time to evict your uninvited guests.\n\nDay after day of steady bloodletting turned you into the most reliable mobile blood bank in the Yanliao forest—until the flukes politely signed for your very last drop of HP and you collapsed into the damp moss."
    ],
    [
      "体重仅有数十克的恒温哺乳形类就像一台全天候高速运转的迷你发动机，保温绒毛和灵敏听觉固然让你在林间来去自如，代价则是油箱见底的速度同样惊人。\n\n一连几夜光顾着盘算避虫与躲翼龙却忘了按时进食，还没等外头的天敌动手，高代谢账单已经先一步把你的血条烧了个干净。",
      "A warm-blooded mammaliaform weighing only a few dozen grams runs like a miniature high-rev engine around the clock. Insulating fur and acute hearing let you weave deftly through the forest, yet they drain the fuel tank at an astonishing clip.\n\nSpend a few nights preoccupied with dodging flukes and pterosaurs while forgetting to eat, and your metabolic bill burns your HP bar to ash before any outside predator ever lays a claw on you."
    ],
    [
      "从林下震荡到暮色喙嘴龙，从雨季病蝉到干季虫荒，你一路见招拆招稳稳活到了林海破晓的金色晨光里，连溪畔的狸尾兽都没你熬得久。\n\n可回头清点家谱时才猛然发现，自己一路光顾着独自保命，终局前竟没能成功育成两代新生幼体——个体活到了天亮，早期真兽类的血脉薪火却遗憾断在了黎明前。",
      "From ground-shaking footsteps to twilight Rhamphorhynchus, from infected wet-season cicadas to dry-season insect dearths, you parried every peril and survived into the golden dawn over the forest—outlasting even creekside Castorocauda.\n\nYet glancing back at your family tree, realization strikes: so focused were you on staying alive alone that you failed to raise two new generations before the finale. You made it to sunrise, but the flame of early eutherian life went out just before dawn."
    ],
    [
      "侏罗纪河谷 · 恐龙线",
      "Jurassic Valley · Dinosaur Line"
    ],
    [
      "在群龙竞逐的河谷中立稳脚跟，闯出属于自己的赛道",
      "Hold your ground in a valley ruled by rival dinosaurs and carve out a lane of your own"
    ],
    [
      "三叠纪新锐步入恐龙盛世",
      "A Triassic Upstart Enters the Age of Dinosaurs"
    ],
    [
      "披覆丝状羽的腔骨龙在三叠纪末逼退了波斯特鳄，率先踏入气候湿润、植被繁茂的侏罗纪河谷。昔日的干热河床扩成辽阔的莫里森泛滥平原，松柏、本内苏铁与真蕨连绵不绝，恐龙家族的军备竞赛正全面升温。\n\n河谷里既有头顶双冠的双脊龙与你争夺猎物，也有奔跑迅捷的弯龙、尾端带四枚尖刺的早期剑龙，以及活跃于林缘枝头的中华侏罗兽。",
      "Clad in filamentous feathers, Coelophysis drove back Postosuchus at the close of the Triassic and was first to step into the lush, humid Jurassic valley. The parched riverbeds of old have widened into the sweeping Morrison floodplain, blanketed by conifers, Bennettitales, and true ferns, while the dinosaur arms race shifts into high gear.\n\nIn this valley, the double-crested Dilophosaurus vies with you for prey, swift-footed Camptosaurus darts across the flats, Early Stegosaurus brandishes four tail spikes, and agile Juramaia flits through the forest-edge canopy."
    ],
    [
      "先在河谷站稳，再看风云去向",
      "Gain a foothold in the valley first, then see which way the wind blows"
    ],
    [
      "踏入侏罗纪河谷",
      "Enter the Jurassic Valley"
    ],
    [
      "在大型肉食恐龙与武装植食恐龙共存的河谷里，盲目硬拼只会白白耗损体力。敏锐的猎手懂得挑准好啃的猎物稳住血线，对挥舞尾刺的家伙也得多留一分心眼。\n\n先在河谷中捕猎蓄力，摸清这片新天地的脾气吧。",
      "In a valley shared by giant carnivores and heavily armed herbivores, reckless brawling only bleeds your stamina dry. A sharp hunter picks manageable prey to keep HP steady—and thinks twice before tangling with anything swinging tail spikes.\n\nHunt to build your strength first, and take the measure of this new world."
    ],
    [
      "隐蔽摄取体液的多宿主寄生虫，盘踞大型恐龙体内时克制索取，持续削弱地面小体型猎物。",
      "A stealthy multi-host parasite that siphons bodily fluids—exercising restraint inside large dinosaurs while steadily draining small ground-dwelling prey."
    ],
    [
      "三叠纪双足新锐：携中空含气骨骼与原始丝状羽步入侏罗纪，正站在体型演化的十字路口。",
      "A bipedal Triassic upstart stepping into the Jurassic with hollow pneumatic bones and protofeathers, now standing at an evolutionary crossroads of body size."
    ],
    [
      "包裹神经的绝缘层，提升反应速度。",
      "An insulating sheath around nerves that sharpens reaction speed."
    ],
    [
      "辨别气味与猎物方位。",
      "Detects scents and pinpoints the direction of prey."
    ],
    [
      "过滤水分与盐分，维持体液平衡。",
      "Filters water and salts to maintain fluid balance."
    ],
    [
      "迈入陆地生态系统的新篇章。",
      "Opens a new chapter in terrestrial ecosystems."
    ],
    [
      "体肺分流，维持陆地供血。",
      "Separates systemic and pulmonary circuits to sustain blood flow on land."
    ],
    [
      "血量降至低谷时可发动一次孵化自救，迅速恢复生机。",
      "When HP drops to a critical low, triggers a one-time emergency hatching to rapidly restore vitality."
    ],
    [
      "以半固态尿酸排出含氮废物，节约体内水分。",
      "Excretes nitrogenous waste as semi-solid uric acid, conserving precious body water."
    ],
    [
      "肺部末端分化出辅助气囊，实现单向换气。",
      "Auxiliary air sacs branch from the ends of the lungs, enabling unidirectional airflow."
    ],
    [
      "气囊侵入骨骼减重，提升高速奔袭续航。",
      "Air sacs invade the skeleton to shed weight, boosting stamina during high-speed pursuits."
    ],
    [
      "体表披覆原始丝状羽保温，保持敏捷身手。",
      "Primitive filamentous feathers insulate the body while preserving agility."
    ],
    [
      "河谷主流植食恐龙：奔跑迅捷，是陆地肉食恐龙最常争夺的猎物。",
      "The valley's staple herbivorous dinosaur: fleet-footed and the most hotly contested prey among terrestrial carnivores."
    ],
    [
      "背生骨板、尾端长有四枚尖刺：防御厚实，强攻容易遭到尾刺反击。",
      "Armed with dorsal plates and four tail spikes: heavily defended, and reckless frontal assaults invite a spiked counterstrike."
    ],
    [
      "林缘与树冠间的敏捷小兽，身姿灵巧，是中小型掠食者眼中的优质口粮。",
      "A nimble little mammal of the forest edge and canopy—quick on its feet, and prime fare for small-to-medium predators."
    ],
    [
      "中生代标志性裸子植物，簇生羽叶为弯龙与早期剑龙提供草料。",
      "An iconic Mesozoic gymnosperm whose clustered pinnate fronds feed Camptosaurus and Early Stegosaurus."
    ],
    [
      "刚才双脊龙在河谷里公然向你示威逼近，而植食恐龙也在越长越大、越披越厚。面对愈发激烈的河谷角逐，你决定向哪个方向重塑体型与骨骼？",
      "Dilophosaurus just strutted into the valley to challenge you openly, while the local herbivores grow larger and more heavily armored by the generation. As competition heats up, which way will you reshape your frame and skeleton?"
    ],
    [
      "在背部与体侧生出密集真皮骨板，以增强躯干抗击打能力换取近身容错。",
      "Grow dense dermal osteoderms along your back and flanks, trading speed for torso durability and close-quarters resilience."
    ],
    [
      "正面竞争与遭袭时能显著缓冲所受创伤，陆地抗压底盘更稳",
      "Significantly cushions damage in head-on competition and ambushes, giving you a sturdier terrestrial frame"
    ],
    [
      "骨板自重拖累起步与爆发冲刺，捕猎更容易被敏捷弯龙闪避",
      "The dead weight of armor plates slows acceleration and burst sprints, making agile Camptosaurus harder to catch"
    ],
    [
      "坚硬的皮下骨板沿背脊与侧腹排布开来，为你筑起了一层厚实的物理护盾。面对河谷中大型掠食者的扑咬与碰撞时，你的躯干抗击打能力明显增强。\n\n只是焊在骨骼外侧的一排骨板也让你沉重了不少，起步追猎弯龙时得多费一份力气，往后仍须留在陆地河谷直面更庞大的对手。",
      "Hard subcutaneous osteoderms tile across your spine and flanks, forging a thick physical shield. When large valley predators lunge and collide with you, your torso absorbs the punishment far better.\n\nYet those bony plates welded to your sides come with serious heft. Launching after Camptosaurus takes extra effort, and you remain bound to the valley floor to face even larger rivals ahead."
    ],
    [
      "陆地重甲分支：遭遇种间竞争或敌方扑击时受伤减少 0.5 血（最低 0.5）；但自重增加使捕食更容易被猎物闪避，须在陆地直面晚侏罗世霸主。",
      "Heavy terrestrial armor branch: reduces damage taken in Interspecific Competition or enemy lunges by 0.5 HP (min 0.5); however, added weight makes prey more likely to evade you, and you must face the Late Jurassic apex predator on land."
    ],
    [
      "真皮成骨作用常用来构筑背部骨板以抵御侧后方咬合；但成排骨板显著增加了躯干转动惯量与体表散热负荷，对依赖轻盈冲刺的小型兽脚类而言是一笔不轻的负重交易。",
      "Dermal ossification is often co-opted to build dorsal armor against flank and rear bites; however, rows of bony plates sharply increase rotational inertia and heat-dissipation load—a steep weight penalty for a small theropod built for nimble sprints."
    ],
    [
      "深水桨尾潜艇梦",
      "Deep-Water Paddle-Tail Submarine Dream"
    ],
    [
      "听说河水里没有陆地大恐龙抢地盘，干脆把尾巴压扁成船桨，一头扎进河谷浅滩当全职伏击潜艇。",
      "Rumor has it no giant land dinosaurs fight over riverbeds—so flatten your tail into an oar, dive into the valley shallows, and become a full-time aquatic ambush submarine."
    ],
    [
      "躲开陆地正面内卷，听起来清凉又惬意",
      "Sidestepping the cutthroat land race sounds cool, refreshing, and stress-free"
    ],
    [
      "莫里森河谷的季节性浅滩水位并不稳定，退潮后陆地行动不便",
      "The Morrison valley's seasonal shallows fluctuate wildly, leaving you clumsy on dry ground once the water recedes"
    ],
    [
      "你兴冲冲地甩着崭新的宽大桨尾潜进了河谷浅滩，还没等来一条肥鱼，旱季的热风先一步把半米深的河道晒成了龟裂泥巴地。\n\n顶着一条又沉又长的肉桨在干岸上艰难挪步时，路过的双脊龙满脸困惑地停下脚步，把你当成了河谷特供的陆地大闸蟹。",
      "Eagerly swishing your brand-new paddle tail, you slip into the valley shallows—only for dry-season hot winds to bake the half-meter stream into cracked mud before a single plump fish swims by.\n\nAs you haul your heavy, meaty oar clumsily across the parched bank, a passing Dilophosaurus halts in utter bewilderment, sizing you up as the valley's own special-edition land crab."
    ],
    [
      "晚侏罗世莫里森组沉积记录显示，当时内陆泛滥平原存在鲜明的干湿季交替。棘龙类等半水生兽脚类依赖常年深水大河；在容易干涸的季节性河滩上，侧扁重尾反而会成为致命累赘。",
      "Sedimentary records from the Late Jurassic Morrison Formation reveal stark wet-dry seasonality across its inland floodplains. Semi-aquatic theropods like spinosaurids depended on deep, perennial rivers; on seasonal flats prone to drying out, a heavy laterally flattened tail becomes a fatal liability."
    ],
    [
      "整体增大体型与肌肉横截面积，加厚颅骨并同步演化出长刃锯齿，正面夺取河谷陆地霸权。",
      "Scale up your overall bulk and muscle cross-section, thicken your skull, and evolve long serrated blade-teeth to seize terrestrial dominance head-on."
    ],
    [
      "演进为角鼻龙并直接具备【锯齿放血长刃齿】，捕猎弯龙与压制双脊龙威力大增",
      "Evolve into Ceratosaurus and gain [Serrated Bleeding Blade-Teeth], dramatically boosting hunts against Camptosaurus and dominance over Dilophosaurus"
    ],
    [
      "厚重身躯彻底告别林冠与高空，未来必须在地面直面更大体型的陆地竞争者",
      "A heavy frame closes the door on canopy and sky forever—you must face even larger terrestrial rivals on the ground"
    ],
    [
      "重颌崛起，刃齿出鞘",
      "Heavy Jaws Rise, Blade-Teeth Drawn"
    ],
    [
      "你的体格迅速膨胀，厚实颅骨配以如匕首般修长的锯齿上颌齿，正式演进为六米级陆地悍将——角鼻龙！随着【锯齿放血长刃齿】同步成型，河谷里的弯龙在你口中如探囊取物，昔日耀武扬威的双脊龙正面撞上你也要吃大亏。\n\n尽情享受作为大型肉食恐龙纵横河谷的痛快吧——只是沉重的身躯已把你牢牢拴在地面，往后河谷里的一切风浪，都得靠硬碰硬去扛。",
      "Your frame surges in size, crowned by a deep, sturdy skull lined with dagger-long serrated maxillary teeth—you have evolved into a six-meter terrestrial bruiser: Ceratosaurus! With [Serrated Bleeding Blade-Teeth] online, Camptosaurus falls easily to your jaws, and even the once-swaggering Dilophosaurus pays dearly for crossing your path.\n\nSavor the thrill of striding across the valley as a large carnivore—just remember that your bulk anchors you to the earth. Whatever storms roll into the valley next, you will have to meet them head-on."
    ],
    [
      "演进为角鼻龙并直接获得【锯齿放血长刃齿】：捕食弯龙与小兽命中大增且回复 +1.5 血，与双脊龙竞争时伤害 +0.5 且受伤 -0.5；但无法上树或升空。",
      "Evolve into Ceratosaurus and immediately gain [Serrated Bleeding Blade-Teeth]: greatly increases hit rate on Camptosaurus and small mammals with +1.5 HP recovery, and grants +0.5 damage dealt / -0.5 damage taken vs. Dilophosaurus; cannot climb trees or take flight."
    ],
    [
      "古生物科普 角鼻龙的陆地锋芒",
      "Paleontology Note: The Terrestrial Edge of Ceratosaurus"
    ],
    [
      "角鼻龙是中晚侏罗世体长可达六米的中大型兽脚类，宽深颅骨配以相对于头长格外修长的锯齿上颌齿，令它在面对中型植食恐龙与同级肉食竞争者时具备十足的威慑力。",
      "Ceratosaurus was a medium-to-large Middle-to-Late Jurassic theropod reaching six meters in length. Its deep, robust skull and remarkably long, serrated maxillary teeth relative to skull size gave it formidable deterrence against mid-sized herbivores and rival carnivores alike."
    ],
    [
      "反其道而行之，进一步缩减体型并轻量化骨骼，同时显著拉长前肢与手指比例，转向林缘与枝头。",
      "Go the opposite way: shrink your body further, lighten your bones, and dramatically elongate your forelimbs and digits to claim the forest edge and treetops."
    ],
    [
      "演进为赫氏近鸟龙，避开地面重装内卷并可掠过松柏树冠捕虫续航",
      "Evolve into Anchiornis, escaping the ground-level armor race and skimming conifer canopies to forage insects for steady recovery"
    ],
    [
      "骨骼薄化后正面抗击打能力骤降，落地硬拼大型肉食恐龙将承受重创",
      "Thin-walled bones drastically lower blunt-force resilience—dropping to the ground to brawl with giant carnivores invites devastating injury"
    ],
    [
      "你主动退出地面巨兽的体型军备竞赛，缩减体格、拉长双臂，演进为轻巧敏捷的赫氏近鸟龙！松柏高枝为你敞开了林冠捕虫的新天地，地面大型肉食恐龙也少了大半盯上你的兴趣。\n\n只是薄如蛋壳的中空轻骨再也经不起陆地巨兽的一巴掌，切记不要轻易落回地面与庞然大物硬碰硬。",
      "You opt out of the ground-level size arms race altogether, trimming your frame and lengthening your arms to evolve into the nimble Anchiornis! High conifer boughs open a fresh realm of canopy insect hunting, and the hulking carnivores below lose most of their interest in chasing you.\n\nJust keep in mind that hollow, eggshell-thin bones can no longer survive a swat from a terrestrial giant—do not drop back down to trade blows with titans."
    ],
    [
      "演进为赫氏近鸟龙：解锁 6 号松柏树冠捕虫（稳回 +1 血），避开地面常规抢食摩擦；但骨骼轻脆，落地主动挑衅大型霸主会承受重创。",
      "Evolve into Anchiornis: unlocks conifer canopy insect foraging at Zone 6 (reliable +1 HP recovery) and avoids routine ground-level feeding clashes; however, fragile bones mean provoking large apex predators on land inflicts heavy damage."
    ],
    [
      "通往鸟类的手盗龙类经历了一条在恐龙中罕见的持续小型化演化路径。中空轻骨与拉长前肢牺牲了陆地硬拼能力，却为树栖滑翔与动力飞行铺平了道路。",
      "The maniraptoran lineage leading to birds underwent a sustained miniaturization rare among dinosaurs. Hollow lightweight bones and elongated forelimbs sacrificed terrestrial brawling power, but paved the way for arboreal gliding and powered flight."
    ],
    [
      "返回第 2 次抉择（第 8 回合）",
      "Return to Choice 2 (Turn 8)"
    ],
    [
      "原本蓬松保暖的丝状绒羽兜不住林间气流，地面双脊龙在树下的游弋又时刻提醒着你离地逃生的重要性。你决定如何改造体表羽毛？",
      "Your fluffy insulating protofeathers cannot catch forest airflow, and Dilophosaurus prowling beneath the trees is a constant reminder of why escaping the ground matters. How will you remodel your plumage?"
    ],
    [
      "脱去四肢上的羽毛仅留躯干保温绒层，强化指爪以便沿松柏树干快速垂直攀爬。",
      "Shed feathers from your limbs while keeping a warm downy torso, reinforcing your claws for rapid vertical climbs up conifer trunks."
    ],
    [
      "树干攀爬与树皮缝隙捕虫更利索，松柏树冠觅食的体力恢复更丰厚",
      "Faster trunk climbing and bark-crevice foraging yield richer stamina recovery in the conifer canopy"
    ],
    [
      "缺少四肢气动翼面，跨树跃出时难借气流缓冲，空域缠斗机动偏弱",
      "Without aerodynamic limb surfaces, leaping between trees lacks air cushioning and aerial dogfighting agility stays weak"
    ],
    [
      "脱去多余绒毛的四肢指爪抓握树皮干脆利落，你在松柏粗干上上下穿梭如履平地，从树皮缝隙里掏虫子的效率也高了一截。\n\n不过光秃的四肢兜不住气流，一旦需要脱离树干跃向远方或在枝头空域急转周旋，就会显得有些力不从心。",
      "Stripped of excess fluff, your clawed digits grip rough conifer bark cleanly. You dart up and down massive trunks as if on flat ground, prying insects from bark crevices with newfound efficiency.\n\nBare limbs cannot hold the air, however. Whenever you must leap away from a trunk or twist sharply in the canopy airspace, you find yourself short on control."
    ],
    [
      "松柏树冠捕虫回复提升至 +1.5 血；但缺少四肢滑翔翼面，地面袭扰防护较弱且后续空域竞争受损略增。",
      "Conifer canopy insect foraging recovery increases to +1.5 HP; however, lacking four-winged gliding surfaces weakens defense against ground harassment and slightly increases damage taken in later aerial competition."
    ],
    [
      "现生树栖动物多以裸露指爪垂直攀爬，但在脱离树干跃向邻近枝桠时，缺少前肢与后肢延伸翼面会导致下坠偏快，难以借林间气流扩大机动半径。",
      "Most modern arboreal animals climb vertically with bare claws, yet when leaping from a trunk toward neighboring branches, the absence of aerodynamic surfaces on the forelimbs and hindlimbs causes rapid descent and limits gliding reach."
    ],
    [
      "把一身轻飘飘的丝状羽全硬化成豪猪般的角质长刺，指望靠浑身扎人把地面肉食恐龙劝退。",
      "Harden your light filamentous feathers into porcupine-like keratin quills, hoping a prickly silhouette will deter ground-dwelling carnivores."
    ],
    [
      "造型威武霸气，看着就不好下嘴",
      "Looks fierce and intimidating—hardly an appetizing mouthful"
    ],
    [
      "羽毛彻底失去柔韧与升力，且几根角质细刺挡不住大型兽脚类巨口",
      "Feathers lose all flexibility and lift, and a handful of slender keratin spikes will not stop a large theropod's jaws"
    ],
    [
      "你顶着一背梆硬的角质羽刺在林缘昂首阔步，满心以为自己已是莫里森河谷最扎嘴的硬茬。迎面走来的双脊龙打量了你两秒，一脚把你按在地上从肚皮方向下了口。\n\n事实证明，在没有装甲底盘的小身板上硬装豪猪皮肤，既飞不起来，也防不住真懂解剖学的同行。",
      "Sporting a back full of rigid keratin quills, you strut along the forest edge convinced you are the spikiest customer in Morrison Valley. An approaching Dilophosaurus sizes you up for two seconds, pins you down with one foot, and bites straight into your unprotected belly.\n\nAs it turns out, slapping a porcupine skin onto a tiny, unarmored frame neither gets you airborne nor fools a colleague who knows basic anatomy."
    ],
    [
      "演化生物学科普 角蛋白的两种特化方向",
      "Evolutionary Biology Note: Two Specializations of Keratin"
    ],
    [
      "表皮角蛋白既能硬化成棘刺，也能分化为轻韧羽枝。但对体型娇小的手盗龙类而言，硬刺难以阻挡体型大出数倍的掠食者，反而断送了借羽片升空的机会。",
      "Epidermal keratin can harden into defensive spines or differentiate into light, resilient feather barbs. For a small maniraptoran, however, stiff quills cannot deter predators many times its size—and they throw away the chance to take wing."
    ],
    [
      "演化出带中央羽轴与紧密钩连羽小枝的片状正羽，整齐排布于前肢与后肢外侧。",
      "Evolve flat pennaceous feathers with a central rachis and interlocking barbules, arrayed neatly along the outer edges of both forelimbs and hindlimbs."
    ],
    [
      "可在松柏林冠间平稳滑翔，大幅避开地面肉食恐龙的扑击与压制",
      "Glide smoothly between conifer crowns, largely escaping lunges and pressure from terrestrial carnivores"
    ],
    [
      "宽大羽片需要频繁理羽维护，树干缝隙窄处捕虫没有裸爪那般额外收益",
      "Broad feather vanes require frequent preening and lack the extra bark-crevice foraging yield of bare claws"
    ],
    [
      "整齐排列的黑白片状正羽在枝头骤然舒展！从此你可以在松柏林冠间平稳滑翔，地面掠食者的扑击与游弋很难再对你构成直接威胁。\n\n当然，四翼羽衣在树皮缝隙里略显宽大，日常觅食得靠稳健节拍一步步积攒体力。",
      "Crisp black-and-white pennaceous feathers snap open along the branches! Now you glide effortlessly from conifer to conifer, placing yourself well beyond the direct lunges and patrols of ground-bound predators.\n\nThat four-winged plumage is a bit bulky in tight bark crevices, of course, so day-to-day foraging calls for a steady, patient rhythm."
    ],
    [
      "四翼片状正羽成型：可滑翔避开地面双脊龙压制，并为空中转向打下气动基础；树冠捕虫维持常规 +1 血。",
      "Four-winged pennaceous plumage complete: glide clear of ground-level Dilophosaurus pressure and lay the aerodynamic foundation for aerial turning; canopy insect foraging remains at the standard +1 HP."
    ],
    [
      "产自中国燕辽生物群的赫氏近鸟龙保存了清晰的黑白带状正羽，其前肢与后肢均具宽大羽片，展示了从树栖滑翔迈向主动飞行的关键过渡形态。",
      "Anchiornis from China's Yanliao Biota preserves distinct black-and-white banded pennaceous feathers along both forelimbs and hindlimbs, capturing a pivotal transitional stage from arboreal gliding toward active flight."
    ],
    [
      "晚侏罗世 升力之门",
      "Late Jurassic: The Gate of Lift"
    ],
    [
      "侧风中的羽翼抉择",
      "Wing Choices in a Crosswind"
    ],
    [
      "九米长的异特龙已经接管了地面，而喙嘴龙正盘踞在林冠上空频频俯冲掠过。短距滑翔在河谷侧风里屡屡晃动失速，你决定如何进一步改造双翼与胸骨？",
      "Nine-meter Allosaurus has taken over the valley floor, while Rhamphorhynchus patrols above the canopy in relentless swoops. Short-range glides wobble and stall in the valley crosswinds—how will you further refine your wings and sternum?"
    ],
    [
      "嫌二十多节长骨尾太占分量，干脆把尾羽全退化成一根光秃细鞭，追求零配重轻装起飞。",
      "Decide that a twenty-plus-vertebra bony tail is dead weight and strip every tail feather down to a bare whip for zero-ballast liftoff."
    ],
    [
      "起跳瞬间身轻如燕，尾部几乎没有迎风阻力",
      "Feather-light at takeoff with virtually zero tail drag"
    ],
    [
      "尚未演化出短尾综骨便提前拆掉尾舵，空中一转弯就容易失控打转",
      "Ditching your tail rudder before evolving a short pygostyle sends you spinning out of control on the first turn"
    ],
    [
      "你甩掉沉重尾羽纵身跃出松柏枝头，起飞姿态堪称晚侏罗世教科书级别——直到一阵河谷侧风迎面吹来。\n\n没有尾羽配平的你在半空中表演了三圈半自由落体螺旋，稳稳降落在了正抬头看热闹的异特龙脚边。",
      "Shedding your heavy tail feathers, you launch off a high conifer bough in textbook Late Jurassic style—right up until a valley crosswind hits you head-on.\n\nWith no tail plumage to trim your pitch, you perform three and a half free-fall barrel rolls and touch down squarely at the feet of an amused Allosaurus."
    ],
    [
      "在演化出类似现生鸟类的短尾综骨与高速神经反射之前，早期鸟类必须依靠长骨尾两侧成对排列的宽大尾羽充当水平尾舵与俯仰配平器，才能在林冠气流中稳住航向。",
      "Before evolving the short pygostyle and split-second flight reflexes of modern birds, early birds relied on broad paired tail feathers along their long bony tails as horizontal rudders and pitch stabilizers to hold course in canopy airflow."
    ],
    [
      "将前肢羽片继续对称加宽，依靠宽大翼面在林间顺风长距滑降以节省体力。",
      "Widen your symmetrical forelimb feather vanes further, riding broad wings for effortless downwind glides to conserve energy."
    ],
    [
      "静风滑降省力持久，休整繁殖的冷却缩短且续航更轻松",
      "Effortless glides in calm air shorten rest-and-reproduction cooldowns and ease long-term stamina management"
    ],
    [
      "对称羽片在逆风振翅与急转时前缘易翻折，空域竞争落败时受损更重",
      "Symmetrical vanes buckle along the leading edge during upwind flaps and tight turns, worsening damage when losing aerial clashes"
    ],
    [
      "宽阔对称的羽衣铺展开来，让你在松柏枝头间顺风滑降时格外省力，日常休整繁殖的节奏也轻快了一拍。\n\n不过面对河谷强侧风与喙嘴龙的空中逼迫，缺少不对称抗扭结构的羽片偶尔会在急转时微微打颤，空战交锋得多留几分后手。",
      "Broad, symmetrical plumage unfurls, letting you coast downwind between conifer crowns with minimal effort and quickening your rest-and-reproduction cycle.\n\nYet against fierce valley crosswinds and Rhamphorhynchus's aerial pressure, vanes lacking torsion-resistant asymmetry flutter on tight turns—keep a backup plan ready for dogfights."
    ],
    [
      "繁殖冷却缩短至 2 回合，可升空与喙嘴龙周旋；但对称羽片抗扭较弱，空域竞争落败时多受 0.5 血伤害。",
      "Reproduction cooldown drops to 2 turns and you can rise to contest Rhamphorhynchus; however, weaker torsional stability in symmetrical vanes causes +0.5 extra HP damage when losing aerial competition."
    ],
    [
      "空气动力学 对称羽片与不对称飞羽的差异",
      "Aerodynamics: Symmetrical vs. Asymmetrical Flight Feathers"
    ],
    [
      "对称飞羽的羽轴位于正中，下扑时前后缘承受的气动扭矩接近，强气流下容易向上翻折失速；现代飞行鸟类的初级飞羽普遍前窄后宽，能在振翅中稳稳切开气流。",
      "With a centered rachis, symmetrical feathers experience nearly equal aerodynamic torque across leading and trailing edges on the downstroke, causing them to flip upward and stall in strong airflow. Modern flying birds have narrow leading vanes and wider trailing vanes on their primaries to slice cleanly through the air."
    ],
    [
      "让飞羽外侧羽片窄而挺括、内侧宽而柔韧，同时强化锁骨愈合而成的弹性叉骨。",
      "Shape your flight feathers with narrow, stiff outer vanes and broad, flexible inner vanes, while reinforcing the fused clavicles into an elastic furcula."
    ],
    [
      "掌握主动气动升力与空中转向，不再受地面巨兽被动袭扰",
      "Master active aerodynamic lift and aerial turning, freeing yourself from passive harassment by terrestrial giants"
    ],
    [
      "胸肌与叉骨重塑耗能大，日常休整繁殖的间隔比宽翼滑降更长",
      "Remodeling flight muscles and the furcula demands heavy energy, making rest-and-reproduction intervals longer than with broad-wing gliding"
    ],
    [
      "窄挺的外羽片如刀锋般破开气流，弹性叉骨在每次振翅间蓄力回弹——你正式演进为始祖鸟！双翼终于能主动切开侧风、在林冠上空灵活拉升转向，彻底告别了地面异特龙的被动袭扰。\n\n只是主动拍翼耗能不菲，接下来与喙嘴龙争夺天际时，别忘了抽空在松柏枝头补足体力。",
      "Stiff outer vanes slice the wind like blades as your elastic furcula stores and snaps back energy with every beat—you have evolved into Archaeopteryx! Your wings now cut actively through crosswinds, banking and climbing above the canopy to leave ground-bound Allosaurus's passive harassment behind for good.\n\nPowered flapping burns real fuel, though—as you contest the skies with Rhamphorhynchus, remember to refuel among the conifer boughs."
    ],
    [
      "演进为始祖鸟：彻底脱离地面异特龙被动袭扰，空中转向稳健，为终局空域争霸奠定动力飞行基础。",
      "Evolve into Archaeopteryx: completely escape passive harassment from ground-bound Allosaurus, gain crisp aerial turning, and establish the powered-flight foundation for the final sky showdown."
    ],
    [
      "古生物科普 始祖鸟的过渡形态",
      "Paleontology Note: The Transitional Form of Archaeopteryx"
    ],
    [
      "距今约 1.5 亿年的始祖鸟既保留了牙齿、翼爪与长骨尾等恐龙特征，又具备不对称飞羽与愈合叉骨，是恐龙迈向动力飞行与现代鸟类的关键里程碑。",
      "Dating to roughly 150 million years ago, Archaeopteryx retained dinosaurian teeth, wing claws, and a long bony tail alongside asymmetrical flight feathers and a fused furcula—marking a watershed milestone on the road from dinosaurs to powered flight and modern birds."
    ],
    [
      "返回第 4 次抉择（第 15 回合）",
      "Return to Choice 4 (Turn 15)"
    ],
    [
      "几次高空试探下来，翼展宽阔的喙嘴龙仗着开阔空域的滑翔老本丝毫不肯退让。为了在松柏枝桠与潟湖上空压制这位老牌守门员，你决定如何打磨最后的飞行构造？",
      "After several high-altitude probes, wide-winged Rhamphorhynchus refuses to yield an inch of its open-sky gliding domain. To outmaneuver this veteran gatekeeper over conifer boughs and lagoons, how will you hone your final flight anatomy?"
    ],
    [
      "拉长单根指骨撑起大面积皮质翼膜，以宽阔迎风面在开阔空域与翼龙硬碰俯冲。",
      "Elongate a single finger to stretch a broad leathery wing membrane, trading dive-for-dive with pterosaurs in open air."
    ],
    [
      "开阔气流中俯冲冲撞力道强劲，空域竞争掷骰胜出时可造成更高创伤",
      "Open-air dives pack tremendous impact, dealing heavier damage when winning aerial competition rolls"
    ],
    [
      "连片皮膜在密林松针间容错偏低，竞争平局或落败时更容易被划伤失血",
      "A continuous skin membrane has poor tear tolerance among dense conifer needles, bleeding heavier damage on ties or losses"
    ],
    [
      "延长的指骨撑开了一张宽阔光滑的皮膜翼，顺风俯冲时的冲击力让喙嘴龙也不得不暂避锋芒——只要抢占先手，单次冲撞就能把对方压得节节后退。\n\n只是连片皮膜最怕松柏尖锐的枝桠与对手利喙的刮擦，一旦缠斗落入下风，修补翼膜的代价可不小。",
      "Your elongated digit stretches a sleek, broad membrane wing whose downwind dive forces even Rhamphorhynchus to give way—seize the initiative, and a single strike drives your rival reeling back.\n\nYet a continuous skin sheet dreads sharp conifer twigs and a pterosaur's pointed beak. Fall behind in a tangle, and mending torn membrane exacts a steep price."
    ],
    [
      "空域竞争胜出时对喙嘴龙造成 2 血重创（己方 -0.5）；但平局（己方 -1.5 / 对方 -1）与落败（己方 -2 / 对方 -0.5）时承受额外撕裂伤。",
      "Winning aerial competition deals 2 HP heavy damage to Rhamphorhynchus (self -0.5); however, ties (self -1.5 / foe -1) and losses (self -2 / foe -0.5) inflict extra tearing damage."
    ],
    [
      "古生物科普 奇翼龙的膜翼演化实验",
      "Paleontology Note: The Membrane-Wing Experiment of Yi qi"
    ],
    [
      "产自中国河北侏罗纪地层的奇翼龙曾尝试用腕部棒状骨撑起类似蝙蝠的皮膜翼。膜翼在开阔气流中升阻比颇佳，但整张皮膜一旦在密林穿行中被划破，容错率低于由数十枚独立飞羽拼合的羽翼。",
      "Yi qi, discovered in Jurassic strata of Hebei, China, experimented with a rod-like wrist bone supporting a bat-like skin membrane. Membrane wings offer solid lift-to-drag ratios in open air, but a single rip among dense branches is far less forgiving than a wing assembled from dozens of independent flight feathers."
    ],
    [
      "强化轻质胸骨附着面与尾羽扇面协调，使独立飞羽可在密林枝桠间高频扑动、急停转向。",
      "Reinforce the lightweight sternal attachment surface and tail-fan coordination so independent flight feathers can beat rapidly and snap-turn through dense boughs."
    ],
    [
      "林冠急转容错高，与喙嘴龙空域竞争时攻守更稳、战损更低",
      "High turning resilience in the canopy delivers steadier offense, sturdier defense, and lower attrition against Rhamphorhynchus"
    ],
    [
      "高频扑翼持续消耗胸肌体力，若连续断粮或血线偏低仍易陷入被动",
      "High-frequency flapping drains flight-muscle stamina—running hungry or low on HP still leaves you vulnerable"
    ],
    [
      "轻质胸骨牵动双翼高频振翅，尾羽扇面在松柏枝桠间画出凌厉的急转弧线！凭借独立飞羽的高容错与灵巧转向，你在林冠空域的缠斗中终于占得上风。\n\n主动向喙嘴龙发起空域竞争，把这位老牌长尾翼龙请出这片林海天际吧。",
      "A lightweight sternum drives rapid wingbeats while your tail fan carves razor-sharp turns between conifer branches! Backed by the fault tolerance and agility of independent flight feathers, you finally gain the upper hand in canopy dogfights.\n\nTake the fight to Rhamphorhynchus and escort this veteran long-tailed pterosaur out of your forest skies."
    ],
    [
      "林冠空域机动成型：与喙嘴龙竞争胜出（己 -0.5 / 对 -2）、平局（己 -0.5 / 对 -1.5）、落败（己 -1 / 对 -1），攻守占优。",
      "Canopy aerial agility complete: vs. Rhamphorhynchus, win (self -0.5 / foe -2), tie (self -0.5 / foe -1.5), and loss (self -1 / foe -1)—dominating both offense and defense."
    ],
    [
      "凭借可独立微调的叠瓦状飞羽与灵活尾扇，早期鸟类在密林与林缘复杂空域中展现出了优于早期长尾翼龙的急停转向与起降能力，逐步接管了中小型空中生态位。",
      "With overlapping, individually adjustable flight feathers and a nimble tail fan, early birds outperformed early long-tailed pterosaurs at rapid braking, tight turns, and takeoffs in cluttered forest airspace—gradually taking over small-to-medium aerial niches."
    ],
    [
      "灌铅重骨俯冲撞击",
      "Lead-Filled Heavy-Bone Dive-Bomb"
    ],
    [
      "为了在空战里一头撞晕喙嘴龙，干脆把中空含气骨骼重新填实加厚，化身晚侏罗世人肉炮弹。",
      "To knock Rhamphorhynchus out cold in midair, pack your hollow pneumatic bones solid and thick again, transforming into a Late Jurassic living cannonball."
    ],
    [
      "单次自由落体冲击力惊人，骨头硬得像块实心鹅卵石",
      "Astonishing free-fall impact—bones dense as solid river cobbles"
    ],
    [
      "翼载瞬间超标，从树梢跳下去后可能再也爬不回半空",
      "Wing loading skyrockets past the redline; once you jump from the treetops, you may never climb back into the air"
    ],
    [
      "你满怀豪情地给全身骨骼做了一次实心加厚升级，展开双翼从三十米高的松柏树冠纵身跃下，准备给喙嘴龙来一记从天而降的掌法。\n\n喙嘴龙只是优雅地侧身让开半米，顺便欣赏了一块标准抛物线轨迹的晚侏罗世铅球精准砸进红砂岩坑。",
      "Brimming with confidence after refilling your entire skeleton with solid bone, you spread your wings atop a thirty-meter conifer and leap out to deliver a sky-splitting slam onto Rhamphorhynchus.\n\nRhamphorhynchus merely banks half a meter aside with effortless grace, watching a textbook parabolic Late Jurassic shot-put crater straight into the red sandstone."
    ],
    [
      "生物力学科普 翼载红线与中空骨骼",
      "Biomechanics Note: Wing-Loading Limits and Hollow Bones"
    ],
    [
      "飞行器的翼载等于总体重除以翼面积。鸟类之所以演化出薄壁中空的含气骨骼，正是为了把翼载压到最低——骨骼过重会让持续爬升所需的功率呈指数上升，直接丧失飞行能力。",
      "Wing loading equals total body mass divided by wing area. Birds evolved thin-walled, hollow pneumatic bones specifically to keep wing loading minimal—excess skeletal weight drives the power needed for sustained climbing up exponentially, grounding a flyer outright."
    ],
    [
      "陆地威慑与冲刺升级",
      "Terrestrial Deterrence & Sprint Upgrade"
    ],
    [
      "凭着厚重颌骨与【锯齿放血长刃齿】，你在早中侏罗世的河谷里打得双脊龙节节避让、弯龙闻风丧胆。可河谷远方隐约传来更沉重的动静，为了进一步打磨陆地战力，你决定如何强化自己？",
      "Armed with heavy jaws and [Serrated Bleeding Blade-Teeth], you have kept Dilophosaurus on the back foot and Camptosaurus terrified across the Early-to-Middle Jurassic valley. Yet heavier tremors rumble on the horizon—how will you sharpen your ground game next?"
    ],
    [
      "沿颈背与躯干大幅增厚真皮骨质鳞甲，以沉重护盾硬扛强敌撕咬与猎物反击。",
      "Massively thicken dermal bony armor along your neck, back, and torso to soak up rival bites and prey counterstrikes with a heavy shield."
    ],
    [
      "正面硬碰硬时更能扛揍，种间竞争所受创伤有所缓冲",
      "Far tougher in head-on brawls, softening wounds taken during Interspecific Competition"
    ],
    [
      "数百公斤死重拖慢起跑并阻断散热，追击猎物的成功率与续航下降",
      "Hundreds of kilograms of dead weight sluggishly slow acceleration and trap heat, cutting hunt success and stamina"
    ],
    [
      "厚重的真皮骨甲沿背脊铺展，让你在河谷近身碰撞里底气十足，寻常爪击撕咬很难再伤及筋骨。\n\n不过在湿热河谷里披挂重甲就像背着一口移动蒸笼，冲刺起步慢了半拍，往后捕猎可得更精打细算。",
      "Thick dermal armor spreads across your spine, filling you with steel-plated confidence in close-quarters clashes—ordinary claws and teeth struggle to bite deep.\n\nWearing heavy plate in a steamy valley, though, feels like hauling a portable sauna. Your burst start slows half a beat, forcing you to ration every hunt with care."
    ],
    [
      "与肉食恐龙竞争时受伤减少 0.5 血（最低 0.5）；但负重散热受阻，捕食猎物更容易被闪避且回血降回 +1 血。",
      "Reduces damage taken when competing against carnivores by 0.5 HP (min 0.5); however, excess weight and poor heat dissipation make prey easier to miss and drop hunting recovery back to +1 HP."
    ],
    [
      "生态生理学 大型活跃掠食者的负重红线",
      "Ecophysiology: The Weight Redline of Active Apex Predators"
    ],
    [
      "角鼻龙背部中线虽生有一排小巧皮内骨结节，但活跃追击型兽脚类对起跑加速度与散热效率要求颇高；若全身过度披挂厚重骨甲，往往会陷入追不上猎物的代谢困局。",
      "While Ceratosaurus did carry a modest midline row of small osteoderms along its back, active pursuit theropods demand sharp acceleration and efficient cooling. Over-armoring the entire body traps a predator in a metabolic bind where it can no longer catch its meals."
    ],
    [
      "听说八千万年后的陆地王者只有两根迷你小短手，不如现在就提前把四指前肢缩成装饰挂件。",
      "Heard that the terrestrial king eighty million years from now gets by with two tiny stubby arms—why not shrink your four-fingered forelimbs into decorative charms right now?"
    ],
    [
      "省下前肢发育开销，造型颇具未来巨兽范儿",
      "Saves forelimb development costs and nails that futuristic mega-predator aesthetic"
    ],
    [
      "颅骨尚未进化成一米五碎骨机，近身扑猎失去按压支点",
      "Your skull is no 1.5-meter bone-crusher yet—losing your forelimbs strips away your grip in close-quarters hunts"
    ],
    [
      "你果断把原本好用的四指前肢缩成了两根小巧挂件，信心满满地扑向河谷里的弯龙。可你的长刃齿擅长切割而非碎骨，没了前肢利爪按住挣扎的猎物，弯龙一蹬后腿把你踹了个仰面朝天。\n\n连着三次扑空又在泥地里翻不了身后，你深刻领悟到：别人家的满分作业，真不能跳着抄。",
      "You promptly shrink your perfectly serviceable four-fingered arms into a dainty pair of chest ornaments and charge eagerly at a valley Camptosaurus. Trouble is, your blade-teeth are built for slicing, not crushing bone—without clawed forelimbs to pin struggling prey, Camptosaurus kicks you flat onto your back.\n\nAfter three straight whiffs and failing to roll upright in the mud, a hard truth sinks in: you cannot skip steps when copying someone else's top-scoring exam."
    ],
    [
      "古生物科普 兽脚类前肢缩减的前提",
      "Paleontology Note: Prerequisites for Theropod Forelimb Reduction"
    ],
    [
      "晚白垩世暴龙科能将前肢缩减至仅剩两指，是因为它们演化出了长达一点五米、足以独立制伏猎物的巨型碎骨颅骨；而莫里森组的角鼻龙仍保留着四指前肢，捕猎时依然依赖前爪辅助控制。",
      "Late Cretaceous tyrannosaurids could reduce their forelimbs to two tiny digits only because they evolved massive 1.5-meter bone-crushing skulls capable of subduing prey unaided. Morrison Formation Ceratosaurus still retained four-fingered forelimbs and relied on them to grapple prey."
    ],
    [
      "鼻骨上方隆起刃状骨质鼻角，同时强化后肢胫骨肌群以提升短距爆发冲刺。",
      "Raise a blade-like bony nasal horn atop your snout while supercharging your hindlimb tibial muscles for explosive short-range sprints."
    ],
    [
      "短距追猎更加凶猛利落，种间竞争胜出时对强敌的杀伤更上一层",
      "Fiercer, cleaner short-range pursuits and even deadlier damage when winning Interspecific Competition"
    ],
    [
      "高爆发肌群代谢开销偏大，连续断粮时的饥饿消耗不可掉以轻心",
      "High-burst musculature burns extra fuel—do not take consecutive fasting turns lightly"
    ],
    [
      "吻部高耸的刃状骨角在河谷阳光下寒光凛凛，强健后肢让你短距冲刺如风！此刻你已是这片中侏罗世河谷当之无愧的陆地强豪，连双脊龙见了你都得绕道三步。\n\n河谷的掌声与猎物都已在脚下，且看晚侏罗世还会迎来怎样的对手。",
      "A tall, blade-shaped nasal horn gleams in the valley sun, while powerful hindlimbs rocket you through short bursts like a gale! You are now the undisputed terrestrial powerhouse of this Middle Jurassic valley—even Dilophosaurus gives you a wide berth.\n\nThe valley's applause and prey are yours for now; let us see what challengers the Late Jurassic brings."
    ],
    [
      "短距冲刺与正面威慑强化：捕食弯龙与小兽近乎稳中，竞争胜出时额外多造成 0.5 血伤害。",
      "Short-range sprint and frontal deterrence enhanced: hunts on Camptosaurus and small mammals almost never miss, and winning competition deals +0.5 extra HP damage."
    ],
    [
      "角鼻龙最醒目的标志是吻部上方单枚侧扁骨质鼻角，可能用于同类展示与领地威慑，配合修长锯齿与灵活后肢，构成了中晚侏罗世独树一帜的捕猎风格。",
      "Ceratosaurus's most unmistakable hallmark was the single laterally compressed bony horn atop its snout—likely used for display and territorial deterrence—paired with long serrated teeth and agile hindlimbs for a signature Middle-to-Late Jurassic hunting style."
    ],
    [
      "返回第 3 次抉择（第 14 回合）",
      "Return to Choice 3 (Turn 14)"
    ],
    [
      "巨兽阴影下的最后博弈",
      "Final Gambit in the Shadow of a Titan"
    ],
    [
      "九米长的异特龙已经踏入河谷，几次正面交锋让你真切尝到了体型量级差带来的沉重压迫。无法飞离地面的你，面对这尊陆地天花板决定如何破局？",
      "Nine-meter Allosaurus has entered the valley, and a few head-on clashes have taught you the crushing reality of a size-class gap. Grounded with no escape to the sky, how will you break this terrestrial ceiling?"
    ],
    [
      "破甲重颚硬啃剑龙",
      "Armor-Cracking Jaws: Bite Down on Stegosaurus"
    ],
    [
      "既然异特龙盯着弯龙不放，干脆改行专啃背长骨板、尾挂四根大骨刺的早期剑龙，展示一下什么叫头铁。",
      "Since Allosaurus has its eyes glued to Camptosaurus, switch targets to plate-backed, four-spiked Early Stegosaurus and show everyone what sheer stubbornness looks like."
    ],
    [
      "避开与异特龙抢同一批弯龙，肉量看着十分丰厚",
      "Avoids fighting Allosaurus over the same Camptosaurus herds, and promises a mountain of meat"
    ],
    [
      "早期剑龙的实心尾刺连九米巨兽都吃过暗亏",
      "Early Stegosaurus's solid tail spikes have taught even nine-meter giants a painful lesson"
    ],
    [
      "你绕开异特龙，昂首扑向了河岸边悠闲吃蕨的早期剑龙。那头植食巨兽连头都懒得回，只是肌肉紧绷地甩出长尾——四枚半米长的实心骨刺呼啸扫过，精准给你做了一次免费胸腔穿刺。\n\n倒地前你忽然想起，河谷里凡是能站着吃草不跑的家伙，多少都有点真功夫。",
      "Skirting past Allosaurus, you stride boldly toward an Early Stegosaurus browsing peacefully on ferns by the riverbank. The armored herbivore does not even bother turning its head—it simply snaps its muscular tail sideways. Four half-meter solid bone spikes whistle through the air and deliver a complimentary thoracic puncture.\n\nAs you hit the dirt, one last realization flickers through your mind: anything in this valley that eats grass standing still without running has serious tricks up its tail."
    ],
    [
      "古生物学家在莫里森组发掘的一件异特龙尾椎标本上，发现了与剑龙尾刺截面吻合的圆锥形穿孔及严重感染痕迹。连九米霸主招惹剑龙都会付出血的代价，体型更小的掠食者硬啃更是凶多吉少。",
      "Paleontologists uncovered an Allosaurus tail vertebra from the Morrison Formation bearing a conical puncture matching a Stegosaurus tail spike, complete with signs of severe infection. When even a nine-meter apex predator pays in blood for provoking Stegosaurus, a smaller carnivore stands little chance."
    ],
    [
      "进一步强化颞颥咬肌与躯干耐力，在近身缠斗中咬紧牙关与霸主正面硬拼到底。",
      "Reinforce your temporal jaw muscles and torso stamina even further, clenching down to slug it out toe-to-toe with the apex titan."
    ],
    [
      "正面与异特龙交锋时反扑杀伤更深，有一搏掀翻霸主的锋芒",
      "Deeper counterstrike damage in head-on clashes with Allosaurus—giving you a real shot at toppling the throne"
    ],
    [
      "寸土不让的贴身肉搏战损沉重，一旦骰运欠佳血线便会迅速告急",
      "Unforgiving, inch-for-inch brawling inflicts brutal attrition; one cold streak on the dice can send your HP plummeting"
    ],
    [
      "你把角鼻龙的陆地战力推到了充分，深裂的颌肌绷如铁索，迎着九米长的异特龙丝毫不退！接下来的每一回合都是拳拳到肉的领地血战。\n\n体型差距摆在眼前，但只要咬准空隙、抓牢每一次喘息与孵化时机，陆地次强者未必没有掀翻王座的一线生机。",
      "You push Ceratosaurus's terrestrial combat prowess to its absolute peak, jaw muscles taut as iron cables, refusing to yield an inch before nine-meter Allosaurus! Every turn from here on is a bone-rattling territorial bloodbath.\n\nThe size gap is undeniable—yet if you seize every opening, every breather, and every hatching window, the valley's runner-up might just pull off an upset for the ages."
    ],
    [
      "陆地决战强化：与异特龙正面竞争时，己方造成的伤害额外 +0.5 血；但无法回避异特龙主动发起的领地冲突。",
      "Terrestrial showdown upgrade: deals +0.5 extra HP damage in head-on competition against Allosaurus; however, you cannot avoid territorial clashes initiated by Allosaurus."
    ],
    [
      "在北美晚侏罗世莫里森组地层中，角鼻龙与异特龙化石共生，但异特龙在体型与种群数量上占据明显优势，角鼻龙长期处于激烈的同生态位竞争压力下。",
      "In North America's Late Jurassic Morrison Formation, Ceratosaurus and Allosaurus fossils co-occur, yet Allosaurus held a decisive edge in body size and population numbers, keeping Ceratosaurus under relentless same-niche competitive pressure."
    ],
    [
      "边缘河滩迂回游走",
      "Skirt the Marginal River Flats"
    ],
    [
      "主动让出河谷中心地带，退守外围河滩与林缘迂回游走，减少与霸主迎头撞上的频率。",
      "Yield the rich valley core and fall back to outer sandbars and forest margins, cutting down head-on collisions with the apex titan."
    ],
    [
      "避开核心锋芒，异特龙主动找上门来竞争的概率明显降低",
      "Staying clear of the core sharply reduces the chance of Allosaurus hunting you down for competition"
    ],
    [
      "外围河滩猎物稀疏，捕食命中与休整回血节奏变慢，且仍需设法打破僵局",
      "Prey is sparse on the outer flats—hunting accuracy and recovery slow down, and you still must find a way to break the stalemate"
    ],
    [
      "你暂时收起锋芒，沿着宽阔的河滩外缘隐蔽游走，确实避开了不少与异特龙正面对撞的硬仗。\n\n只是贫瘠河滩上的猎物远不如河谷中心丰沛，想要靠游走把这尊九米巨兽熬走或反杀，注定是一场步步惊心的消耗战。",
      "Sheathing your pride for now, you patrol stealthily along the wide outer riverbanks, dodging many bloody head-on collisions with Allosaurus.\n\nYet game is far scarcer on these lean sandbars than in the lush valley heart. Trying to outlast or ambush a nine-meter titan from the margins is guaranteed to be a nerve-racking war of attrition."
    ],
    [
      "异特龙主动向你发起竞争的概率大幅降低；但外围猎物稀疏，捕食回血降回 +1 血且更容易扑空。",
      "Greatly reduces the probability of Allosaurus initiating competition against you; however, sparse marginal prey lowers hunting recovery back to +1 HP and increases miss rates."
    ],
    [
      "生态学科普 竞争排斥与边缘生境",
      "Ecology Note: Competitive Exclusion and Marginal Habitats"
    ],
    [
      "当次级掠食者被挤压出核心富饶栖息地后，退守边缘生境虽能降低正面冲突死亡率，但较低的猎物密度往往难以支撑大型肉食动物的长期高代谢需求。",
      "When a subordinate predator is pushed out of prime, resource-rich territory, retreating to marginal habitats lowers direct combat mortality—but low prey density rarely sustains the high metabolic demands of a large carnivore over the long term."
    ],
    [
      "河谷交锋 领地摩擦",
      "Valley Clash: Territorial Friction"
    ],
    [
      "双脊龙的示威与河谷升温",
      "Dilophosaurus's Challenge and a Heating Valley"
    ],
    [
      "头顶双冠的双脊龙迈着大步截住了河岸猎道，冲着你发出低沉嘶吼。它比早三叠世的对手更加高大敏捷，稍一擦肩就让你切身感受到了侏罗纪河谷的竞争烈度。\n\n河谷里的植食恐龙越来越厚重，同场肉食竞争者也越来越凶悍——继续守着三叠纪的旧身板，很快就会在这场军备竞赛里落伍。",
      "Double-crested Dilophosaurus strides onto the riverbank trail, cutting off your path with a low, rumbling hiss. Taller and faster than any Early Triassic rival, a single brush with it drives home the ferocity of Jurassic competition.\n\nThe valley's herbivores are growing heavier and rival carnivores fiercer—clinging to your old Triassic build will soon leave you behind in this arms race."
    ],
    [
      "古生物科普 早侏罗世兽脚类的体型分化",
      "Paleontology Note: Early Jurassic Theropod Size Diversification"
    ],
    [
      "三叠纪末大灭绝空出大量陆地生态位后，以双脊龙为代表的早侏罗世兽脚类迅速向大型化扩张，拉开了中生代恐龙体型军备竞赛的序幕。",
      "After the end-Triassic mass extinction emptied vast terrestrial niches, Early Jurassic theropods such as Dilophosaurus rapidly expanded toward larger body sizes, kicking off the Mesozoic dinosaur size arms race."
    ],
    [
      "生态预警 巨兽逼近",
      "Ecological Alert: A Titan Approaches"
    ],
    [
      "泛滥平原的沉重足印",
      "Heavy Footprints on the Floodplain"
    ],
    [
      "河谷上游的泥滩上，忽然多出一串大得惊人的三趾深印，连往日嚣张的双脊龙闻到风里的气味后都夹着尾巴悄然远遁。\n\n远方红砂岩高坡后传来低沉如闷雷的咆哮，一尊体格远超以往的晚侏罗世陆地霸主正在逼近——下回合起，这片河谷的陆地王座将迎来真正的大考。",
      "On the mudflats upriver, a trail of staggeringly huge three-toed footprints suddenly appears. Catching the scent on the wind, even the usually swaggering Dilophosaurus tucks its tail and slips quietly away.\n\nBeyond the red sandstone bluffs rolls a thunderous roar—a Late Jurassic terrestrial titan far larger than anything before is closing in. Starting next turn, the valley's land throne faces its true reckoning."
    ],
    [
      "古生物科普 晚侏罗世莫里森河谷的掠食者更替",
      "Paleontology Note: Predator Turnover in the Late Jurassic Morrison Valley"
    ],
    [
      "随着早中侏罗世的双脊龙等中型兽脚类逐渐退出核心河谷，晚侏罗世北美莫里森组迎来了体长九米级的大型肉食恐龙异特龙，陆地顶级生态位的竞争烈度随之跃升。",
      "As Early-to-Middle Jurassic medium theropods like Dilophosaurus gave way across core valleys, North America's Late Jurassic Morrison Formation ushered in nine-meter apex carnivores like Allosaurus, ratcheting terrestrial top-niche competition to a new extreme."
    ],
    [
      "生态预警 巨影与翼影",
      "Ecological Alert: Giant Shadows and Winged Silhouettes"
    ],
    [
      "泛滥平原的沉重足印与长空掠影",
      "Heavy Footprints Below, Sweeping Wings Above"
    ],
    [
      "河谷上游的泥滩上，忽然多出一串大得惊人的三趾深印，双脊龙闻风远遁，一尊体格庞大的陆地新霸主正踏入平原。\n\n与此同时，几道修长带菱形尾舵的翼影掠过松柏树梢，在潟湖上空盘旋鸣叫——下回合起，地面与林冠上空都将迎来全新的主宰。",
      "On the mudflats upriver, a trail of staggeringly huge three-toed footprints appears—Dilophosaurus flees at the first whiff, and a colossal new terrestrial sovereign strides onto the floodplain.\n\nAt the same moment, sleek winged silhouettes tipped with diamond-shaped tail vanes skim the conifer crowns, shrieking over the lagoon. Starting next turn, both ground and canopy skies answer to new masters."
    ],
    [
      "古生物科普 晚侏罗世的立体生态格局",
      "Paleontology Note: The Multi-Layered Late Jurassic Ecosystem"
    ],
    [
      "晚侏罗世陆地由异特龙等大型肉食恐龙主导，而滨海与林冠上空则由喙嘴龙等长尾翼龙把持。两套截然不同的强权体系同时成形，重塑了整个中生代的食物网。",
      "Late Jurassic land belonged to giant carnivores like Allosaurus, while coastal and canopy skies were ruled by long-tailed pterosaurs like Rhamphorhynchus. Two distinct power hierarchies took shape side by side, reshaping the entire Mesozoic food web."
    ],
    [
      "异特龙接管地面，喙嘴龙盘踞长空",
      "Allosaurus Claims the Ground, Rhamphorhynchus Rules the Sky"
    ],
    [
      "双脊龙在更激烈的洗牌中撤离河谷，九米长的晚侏罗世陆地霸主异特龙轰然踏入平原！凭借庞大体格，它在地面近身冲突中具备明显的【九米体型压制】，同时手握一次濒危【羊膜卵】补员底牌。\n\n而在松柏树冠之上，长尾翼龙喙嘴龙正式接管了林冠空域。切勿轻率落地与地面巨兽硬拼，设法在天空站稳脚跟、将喙嘴龙逐出这片空域吧。",
      "Driven out by the escalating shake-up, Dilophosaurus abandons the valley as the nine-meter Late Jurassic apex predator Allosaurus thunders onto the floodplain! Its massive bulk grants unmistakable [Nine-Meter Size Dominance] in close-quarters ground clashes, backed by a one-time emergency [Amniotic Egg] clutch recovery.\n\nAbove the conifer crowns, the long-tailed pterosaur Rhamphorhynchus seizes control of the canopy airspace. Do not foolishly drop to trade blows with the terrestrial titan—claim your footing in the sky and drive Rhamphorhynchus from these airwaves."
    ],
    [
      "异特龙踏入河谷，陆地王座之战打响",
      "Allosaurus Enters the Valley: Battle for the Land Throne"
    ],
    [
      "双脊龙闻风退场，九米长的晚侏罗世顶级霸主异特龙正式踏入莫里森河谷！与你相比，它不仅体格大上一圈、在陆地竞争中带有显性的【九米体型压制】（每轮正面交锋都会给你带来额外冲撞创伤），而且同样手握一次濒危【羊膜卵】休整回血。\n\n两代陆地肉食悍将狭路相逢——守住血线、在正面竞争中设法击倒异特龙，看看六米角鼻龙究竟能否撼动九米霸主！",
      "Dilophosaurus bows out at the first hint of trouble as the nine-meter Late Jurassic apex titan Allosaurus strides into Morrison Valley! Outsizing you by a full class, it brings overt [Nine-Meter Size Dominance] to terrestrial competition (inflicting extra collision damage every head-on round) alongside a one-time emergency [Amniotic Egg] recovery.\n\nTwo generations of terrestrial carnivores meet on a narrow road—guard your HP, bring Allosaurus down in head-on competition, and see whether a six-meter Ceratosaurus can truly shake a nine-meter sovereign!"
    ],
    [
      "古生物科普 莫里森组的巨头相遇",
      "Paleontology Note: Clash of Titans in the Morrison Formation"
    ],
    [
      "北美晚侏罗世莫里森组保存了大量异特龙与少量角鼻龙的共生化石。异特龙凭更大的体型与庞大的族群数量主宰核心泛滥平原，角鼻龙则不得不在强邻环伺下谋求生机。",
      "North America's Late Jurassic Morrison Formation preserves abundant Allosaurus fossils alongside far rarer Ceratosaurus remains. Backed by superior size and sheer numbers, Allosaurus dominated the prime floodplains while Ceratosaurus fought to survive under a towering neighbor's shadow."
    ],
    [
      "剑龙尾端四枚骨刺的威慑",
      "Deterrence of Four Stegosaurus Tail Spikes"
    ],
    [
      "当你扑向这头看似行动迟缓的早期剑龙时，它猛然甩动肌肉发达的长尾，尾端四枚尖锐的实心骨刺呼啸扫过，不仅瞬间化解了你的扑击，还结结实实反伤了你。\n\n盲目硬啃武装到尾尖的剑龙代价惨重，河谷里还有更容易得手的猎物。",
      "As you lunge at the seemingly sluggish Early Stegosaurus, it whips its heavily muscled tail in a blur—four razor-sharp solid bone spikes slash across your path, shattering your attack and gashing you in return.\n\nBiting recklessly at a herbivore armed to the tail tip carries a brutal toll; easier prey roams the valley."
    ],
    [
      "剑龙类尾部末端生长着两对长达数十厘米的实心骨质长刺，配合强健尾肌可进行高速横向挥击，是晚侏罗世最令肉食恐龙忌惮的被动防御武器之一。",
      "Stegosaurs bore two pairs of solid bony spikes tens of centimeters long at the tip of the tail. Driven by powerful caudal muscles in high-speed lateral sweeps, this thagomizer ranked among the Late Jurassic's most dreaded passive-defense weapons."
    ],
    [
      "体态轻盈、骨骼中空的你收起双翼落回地面，竟向九米长的顶级掠食者异特龙正面叫阵。在数吨重的体格与三指利爪面前，单次正面碰撞便让你承受了沉重创伤。\n\n你的优势在枝头与长空，而不是替陆地霸主检验牙口。",
      "Light-framed and hollow-boned, you fold your wings, drop to the valley floor, and challenge nine-meter apex predator Allosaurus face-to-face. Against multi-ton bulk and three-clawed forelimbs, a single head-on collision leaves you reeling in agony.\n\nYour edge lies in the treetops and open sky—not in testing a terrestrial sovereign's bite force."
    ],
    [
      "生物力学科普 轻量化骨骼的抗冲击权衡",
      "Biomechanics Note: The Impact Trade-Off of Lightweight Bones"
    ],
    [
      "通往飞行的手盗龙类为了减重大幅薄化了骨壁并拉长前肢，换来空中机动性的同时，也彻底放弃了与大型陆地兽脚类正面硬碰硬的物理抗冲击强度。",
      "Flight-bound maniraptorans drastically thinned their bone walls and elongated their forelimbs to shed mass—buying aerial agility at the permanent cost of blunt-force durability against large terrestrial theropods."
    ],
    [
      "生态观察 羊膜卵续命",
      "Ecological Observation: Amniotic Egg Lifeline"
    ],
    [
      "眼看异特龙血线落入低谷，这尊同属羊膜动物的顶级恐龙同样触发了一次【羊膜卵】族群补员与休整，迅速恢复了充沛战力。\n\n想要真正击败晚侏罗世陆地霸主，绝非一两回合的侥幸就能做到。",
      "Just as Allosaurus's HP plunges into the red, this fellow amniote apex predator triggers its own [Amniotic Egg] clutch replenishment and recovery, surging back to peak fighting trim.\n\nToppling a Late Jurassic terrestrial sovereign will never come down to a lucky turn or two."
    ],
    [
      "在莫里森组地层中，异特龙化石数量占据大型肉食恐龙的绝大多数。庞大的族群基数让异特龙即便遭遇局部损耗，也能迅速恢复巅峰统治力。",
      "In Morrison Formation strata, Allosaurus accounts for the overwhelming majority of large carnivore fossils. Such a massive population base meant that even after local setbacks, Allosaurus swiftly bounced back to peak dominance."
    ],
    [
      "空域交锋 翼龙俯冲",
      "Aerial Clash: Pterosaur Dive"
    ],
    [
      "喙嘴龙的林冠威慑",
      "Rhamphorhynchus's Canopy Deterrence"
    ],
    [
      "长尾翼龙喙嘴龙展开宽阔的皮膜翼掠过松柏枝头，尖锐的鸣叫与俯冲掀起的乱流瞬间打乱了你的落脚节奏。\n\n这片林冠上空并非无主之地，想要在晚侏罗世天际立足，必须进一步打磨飞行与空中机动构造。",
      "Spreading broad leathery wings, the long-tailed pterosaur Rhamphorhynchus skims the conifer crowns—its shrill cries and the turbulent wake of its dive knock your landing completely off balance.\n\nThe canopy skies are no unclaimed frontier. To stake your place in the Late Jurassic air, you must refine your flight and aerial-maneuvering anatomy even further."
    ],
    [
      "生态学科普 晚侏罗世的空中原住民",
      "Ecology Note: Native Rulers of the Late Jurassic Sky"
    ],
    [
      "在早期鸟类出现之前，以喙嘴龙为代表的翼龙已经统治天空数千万年。后来者要在林冠与滨海上空撕开生态位缺口，必须在机动性与容错率上拿出真本事。",
      "Long before early birds appeared, pterosaurs like Rhamphorhynchus had ruled the skies for tens of millions of years. Any newcomer hoping to carve an ecological foothold above the canopy and coast had to earn it through superior maneuverability and fault tolerance."
    ],
    [
      "随着喙嘴龙在林冠急转角逐中节节败退、黯然撤离，始祖鸟迎着金色晨光振翅高飞，掠过连绵的松柏林海与闪亮潟湖。\n\n遥远的地平线下，异特龙依旧统治着陆地河谷，但那场永无止境的体型内卷已与你无关——你亲手为恐龙谱系推开了天空之门，鸟类的漫长纪元就此启航。",
      "As Rhamphorhynchus yields turn after turn in the canopy dogfights and retreats in defeat, Archaeopteryx beats its wings into the golden dawn, soaring above endless conifer forests and gleaming lagoons.\n\nFar below on the distant horizon, Allosaurus still rules the valley floor, yet that endless terrestrial size race no longer concerns you—by your own wings, you have pushed open the gates of the sky for the dinosaur lineage, launching the long age of birds."
    ],
    [
      "侏罗纪平行支系 · 陆地逆袭",
      "Jurassic Parallel Branch · Terrestrial Upset"
    ],
    [
      "霸谷巨角龙",
      "Valley-Tyrant Megaceratosaur"
    ],
    [
      "六米次强者掀翻九米霸主，硬生生改写莫里森河谷王座",
      "A six-meter runner-up topples a nine-meter titan, rewriting the throne of Morrison Valley by sheer force"
    ],
    [
      "核心偏离特征：第 1 次抉择坚守陆地重颌路线（演进为角鼻龙并正面击倒异特龙）",
      "Key Divergence: Stuck to the heavy-jawed terrestrial path at Choice 1 (evolved into Ceratosaurus and defeated Allosaurus head-on)"
    ],
    [
      "顶着九米体型压制与羊膜卵补员，你硬靠刃齿、鼻角与过人骰运正面击倒了异特龙，创下陆地逆袭奇迹！",
      "Defying Nine-Meter Size Dominance and an Amniotic Egg recovery, you brought Allosaurus down with blade-teeth, nasal horn, and uncanny dice—forging a terrestrial upset miracle!"
    ],
    [
      "整个莫里森河谷都不敢相信眼前的一幕——九米长的异特龙轰然倒在了泛滥平原上，而昂首立于红砂岩高坡的，竟是原本注定沦为次强者的六米角鼻龙！\n\n你以惊人的搏杀节奏与几分天命骰运硬生生掀翻了陆地天花板，为角鼻龙家族写下了一段荡气回肠的平行史诗。不过真正的演化破局还在另一片维度——点击下方按钮，即可直接开启全新的始祖鸟天空之路！",
      "All of Morrison Valley freezes in disbelief—nine-meter Allosaurus crashes to the floodplain, while atop the red sandstone bluff stands the six-meter Ceratosaurus once fated to live as runner-up!\n\nThrough relentless combat rhythm and a dash of fated dice, you shattered the terrestrial ceiling and penned a stirring alternate epic for the ceratosaur clan. Yet the true evolutionary breakthrough lies in another dimension—click the button below to launch straight onto the brand-new Archaeopteryx sky path!"
    ],
    [
      "真实历史中，晚侏罗世莫里森组的异特龙在体型、咬力与种群密度上均远胜角鼻龙，角鼻龙化石数量不足异特龙的十分之一，长期被压制在次级与边缘生态位，也未能推开通往鸟类的天空大门。\n本局你能奇迹般击倒异特龙，靠的是你在中盘建立起充沛血线、精准把握捕猎回血与羊膜卵时机，并在公平的六面骰对决里接连打出漂亮压制！第 1 次抉择的全新选项【D. 轻量化长前肢】现已永久解锁，欢迎直达始祖鸟线完成真正通关。",
      "In real history, Late Jurassic Morrison Formation Allosaurus outmatched Ceratosaurus in body size, bite force, and population density—Ceratosaurus fossils number less than a tenth of Allosaurus's, keeping it pinned in subordinate and marginal niches and never opening the avian gateway to the sky.\nYou pulled off this miraculous upset by building a deep HP cushion mid-game, timing hunts and Amniotic Egg recoveries to perfection, and stringing together decisive rolls on fair six-sided dice! The new Choice 1 option [D. Lightweight Long Forelimbs] is now permanently unlocked—jump straight into the Archaeopteryx line for the true clear."
    ],
    [
      "重甲霸谷龙",
      "Ironclad Valley-Tyrant"
    ],
    [
      "披着满背真皮骨板硬生生耗倒九米异特龙的铁甲奇兵",
      "An armored wildcard clad in dermal osteoderms that ground down nine-meter Allosaurus through sheer grit"
    ],
    [
      "核心偏离特征：第 1 次抉择演化【背侧密集骨板】并在陆地正面击倒异特龙",
      "Key Divergence: Evolved [Dense Dorsal Osteoderms] at Choice 1 and defeated Allosaurus head-on on land"
    ],
    [
      "没有走重颌长牙路线，也没跃上枝头，却凭满背骨板硬吃异特龙重扑，奇迹般在陆地耗倒了霸主。",
      "Neither heavy-jawed nor tree-bound, you tanked Allosaurus's crushing lunges with a back of bony plates and miraculously ground the titan down on land."
    ],
    [
      "所有人都以为焊满真皮骨板的中小型肉食恐龙只会在莫里森河谷里沦为笨重活靶子。可你硬是顶着九米异特龙一波又一波的沉重冲撞，靠着骨甲减伤与精准反扑把这位陆地霸主生生磨进了红砂岩！\n\n不过真正的演化破局还在天空维度——第 1 次抉择【D. 轻量化长前肢】现已永久解锁，点击下方按钮即可直达始祖鸟线！",
      "Everyone assumed a medium carnivore welded into dermal osteoderms would end up a lumbering target in Morrison Valley. Instead, you weathered wave after wave of nine-meter Allosaurus slams, riding armor mitigation and crisp counterstrikes to wear the land sovereign down into the red sandstone!\n\nStill, the true evolutionary breakthrough awaits in the sky—[D. Lightweight Long Forelimbs] is now permanently unlocked at Choice 1. Click below to head straight for the Archaeopteryx line!"
    ],
    [
      "真实演化中，中大型活跃掠食者对冲刺加速度与散热效率要求很高，过度披挂真皮骨板会拖垮追猎效率，因此陆地顶级肉食恐龙普遍放弃重甲而转向高速追袭。\n本局你能奇迹般耗倒异特龙，靠的是骨板在高频碰撞中的稳定减伤与精准的捕猎回血节奏；点击下方按钮即可直达始祖鸟线完成真正通关。",
      "In real evolution, active medium-to-large predators depend heavily on sprint acceleration and heat dissipation; excessive dermal armor ruins hunting efficiency, which is why apex land carnivores abandoned heavy plating in favor of speed.\nYou achieved this miracle by pairing reliable armor reduction across frequent collisions with disciplined hunting recovery; click the button below to enter the Archaeopteryx line for the true clear."
    ],
    [
      "侏罗纪平行支系",
      "Jurassic Parallel Branch"
    ],
    [
      "攀冠爪鸟",
      "Canopy-Claw Climber"
    ],
    [
      "跳过四翼滑翔、靠裸爪爬树直冲空战的硬核先驱",
      "A hardcore pioneer that skipped four-winged gliding and leaped straight from bare-clawed tree climbing into aerial dogfights"
    ],
    [
      "核心偏离特征：第 2 次抉择演化【轻捷裸肢攀援】（未演化片状正羽滑翔）",
      "Key Divergence: Evolved [Agile Bare-Limb Climbing] at Choice 2 (without four-winged pennaceous gliding)"
    ],
    [
      "脱去了四肢羽毛专攻树干攀爬，却凭树冠高效捕虫续航与后期飞羽跃迁，硬是在空域击败了喙嘴龙。",
      "Shedding limb feathers to specialize in trunk climbing, you rode superior canopy insect recovery and late-stage flight feathers to defeat Rhamphorhynchus in the air."
    ],
    [
      "你在中侏罗世没有铺开四翼滑翔羽，而是留着一双利索的裸爪在松柏树干上飞檐走壁。尽管少了四翼过渡让中后期空战多了几分颠簸，你却靠着树皮缝隙里源源不断的高效捕虫稳住血线，凭始祖鸟双翼把喙嘴龙逐出了林冠！",
      "You skipped four-winged gliding plumage in the Middle Jurassic, keeping bare, nimble claws to dart up and down conifer trunks. Though missing that four-winged bridge made mid-to-late aerial clashes choppier, endless high-yield insect foraging from bark crevices kept your HP full until Archaeopteryx's wings drove Rhamphorhynchus from the canopy!"
    ],
    [
      "缺乏前肢与后肢延伸翼面的纯攀援小兽脚类，在跨树跃出与躲避掠食者时容错率远不如四翼滑翔型，难以平稳过渡到成熟动力飞行。\n本局你能奇迹通关，是因为你善用裸爪攀援在松柏树冠的高额捕虫回血优势，用充沛血量硬撑过了空战磨合期。",
      "Purely climbing small theropods lacking extended wing surfaces on forelimbs and hindlimbs suffer far lower safety margins when leaping between trees or evading predators, making a smooth transition to mature powered flight unlikely.\nYou pulled off this miraculous clear by leveraging bare-claw climbing's high canopy recovery to soak up the rough aerial learning curve."
    ],
    [
      "宽翼滑降鸟",
      "Broadwing Glider"
    ],
    [
      "顶着对称羽片在侧风里硬刚喙嘴龙的滑翔大师",
      "A gliding virtuoso who stared down Rhamphorhynchus in stiff crosswinds on symmetrical feather vanes"
    ],
    [
      "核心偏离特征：第 3 次抉择演化【宽幅对称羽衣】（未演化不对称飞羽与叉骨）",
      "Key Divergence: Evolved [Broad Symmetrical Plumage] at Choice 3 (without asymmetrical flight feathers and furcula)"
    ],
    [
      "没有演化出不对称抗扭飞羽，却借着省力宽翼的高频休整与林冠机动，把喙嘴龙熬出了天空。",
      "Without torsion-resistant asymmetrical feathers, you leaned on low-effort gliding's rapid recovery and canopy agility to outlast Rhamphorhynchus in the sky."
    ],
    [
      "河谷侧风一次次把你对称的宽大羽片吹得微微翻卷，可你偏偏靠着滑降省力换来的快节奏休整，加上终局打磨出的林冠扑翼协调，硬是顶着失速风险跟喙嘴龙打完了空域拉锯，亲手夺下了林冠天际！",
      "Valley crosswinds curled the leading edges of your broad symmetrical vanes again and again—yet you paired the brisk rest cycle of low-effort gliding with finely honed late-game canopy flapping, riding out every stall risk to outlast Rhamphorhynchus and claim the treetop sky!"
    ],
    [
      "对称羽片在主动下扑和强侧风下容易发生气动扭转失速，无法支撑长距离主动爬升；现生飞行鸟类的不对称飞羽才是跨越动力飞行门槛的关键。\n本局你能逆势通关，靠的是宽幅羽衣缩短繁殖冷却带来的持久续航，加上精准抓准林冠反击节奏稳住了血线。",
      "Symmetrical feather vanes are prone to aerodynamic torsion and stalling during active downstrokes and strong crosswinds, unable to sustain long-distance climbing; the asymmetrical flight feathers of modern birds were the true key past the powered-flight threshold.\nYou overcame the odds by exploiting broad plumage's shortened reproduction cooldown for relentless sustain, paired with razor-sharp canopy counterstrikes."
    ],
    [
      "奇翼膜龙",
      "Strangewing Membrane-Dragon"
    ],
    [
      "以长指皮膜翼正面掀翻翼龙的另类天空之主",
      "An unorthodox sky sovereign that unseated pterosaurs with elongated-finger membrane wings"
    ],
    [
      "核心偏离特征：第 4 次抉择演化【单指宽幅皮膜翼】（未演化林冠扑翼机动）",
      "Key Divergence: Evolved [Single-Finger Membrane Wing] at Choice 4 (without canopy flapping agility)"
    ],
    [
      "效仿奇翼龙撑起皮质膜翼，虽在密林枝桠间屡遭刮伤，却凭凶猛的俯冲爆发正面击退了喙嘴龙。",
      "Emulating Yi qi with leathery membrane wings, you endured repeated branch tears in the woods yet drove Rhamphorhynchus back through ferocious diving bursts."
    ],
    [
      "你没有选择用独立飞羽在密林里精雕细琢，而是像燕辽地层里神秘的奇翼龙一样，拉长指骨撑起一张宽阔皮膜直冲高空！尽管几次缠斗失手差点把翼膜划开大口子，你还是凭着几记凌厉的顺风俯冲把喙嘴龙彻底撞出了领空！",
      "Instead of fine-tuning independent flight feathers for tight woodland turns, you took a page from the Yanliao beds' enigmatic Yi qi—stretching an elongated finger into a broad skin membrane and charging skyward! Though several close tangles nearly shredded your wing sheet, a string of blistering downwind dives slammed Rhamphorhynchus clean out of the airspace!"
    ],
    [
      "真实演化中，奇翼龙、长臂浑元龙等皮膜翼恐龙只在中晚侏罗世短暂闪耀便悄然退场——整张皮膜在密林环境中一旦撕裂便难以维持升力，容错率远逊于叠瓦状飞羽。\n本局你能创下奇翼膜龙奇迹，是因为你用前三轮扎实底盘撑住了撕裂伤，并借膜翼俯冲的高爆发接连打出决定性重创。",
      "In real evolution, membrane-winged dinosaurs such as Yi qi and Ambopteryx longibrachium flashed briefly in the Middle-to-Late Jurassic before vanishing—once a continuous skin wing tears in dense forest, maintaining lift becomes nearly impossible compared to overlapping flight feathers.\nYou forged this Strangewing Membrane-Dragon miracle by leaning on a rock-solid foundation from the first three choices to absorb tearing damage while landing decisive high-burst dives."
    ],
    [
      "逆风异羽龙",
      "Headwind Odd-Plume"
    ],
    [
      "拼装一身冷门羽骨配置，却偏偏把喙嘴龙逐出长空的奇观",
      "A mismatched patchwork of off-meta bones and feathers that somehow chased Rhamphorhynchus out of the sky"
    ],
    [
      "核心偏离特征：两项及以上关键抉择偏离始祖鸟正史，以异构组合逆势制空",
      "Key Divergence: Diverged from canonical Archaeopteryx on two or more key choices, claiming air superiority with a hybrid build"
    ],
    [
      "带着多重偏科的骨骼与羽翼构造闯进晚侏罗世空域，靠滴水不漏的血线经营创下了天空奇迹。",
      "Venturing into Late Jurassic skies with an eccentric mix of skeletal and wing traits, you achieved an aerial miracle through airtight HP management."
    ],
    [
      "如果索伦霍芬的古生物学家挖出你这副骨架，大概会怀疑自己是不是把三块不同物种的化石拼到了一起——骨甲、裸爪、对称羽或皮膜翼层层叠叠。可你偏偏靠着过硬的实战节拍，把这副冷门拼装躯体送上了晚侏罗世的天空王座！",
      "If paleontologists at Solnhofen ever unearthed your skeleton, they would swear someone had glued three different species together—osteoderms, bare claws, symmetrical vanes, or membrane wings piled atop one another. Yet through ironclad tactical rhythm, you flew this offbeat patchwork straight onto the Late Jurassic aerial throne!"
    ],
    [
      "多重非协同特征叠加会同时推高翼载、削弱抗扭稳定性并增加空战容错风险，在真实演化的漫长筛选中很难与高度特化的翼龙长期抗衡。\n本局你能触发这一演化奇迹，全赖你把每一项冷门增益、树冠补血与羊膜卵时机用到了充分；若想解锁下一纪元，还请重整路线走通真正的始祖鸟正史。",
      "Stacking multiple non-synergistic traits simultaneously drives up wing loading, undermines torsional stability, and heightens aerial combat risk—a combination unlikely to withstand specialized pterosaurs over deep evolutionary time.\nYou triggered this Evolutionary Miracle by squeezing every last drop from off-meta bonuses, canopy recovery, and Amniotic Egg timing; to unlock the next era, chart a fresh run along the canonical Archaeopteryx path."
    ],
    [
      "听说河水里没有大型肉食恐龙抢地盘，你兴冲冲地把尾巴拍扁成一把宽大船桨，一头扎进莫里森河谷的清凉浅滩，准备改行当一条优雅的水下伏击潜艇。\n\n还没等来一条肥鱼，晚侏罗世旱季的热风先一步把半米深的河道晒成了龟裂泥巴地。顶着一条又沉又长的肉桨在干岸上艰难挪步时，路过的双脊龙满脸困惑地停下脚步，把你当成了河谷特供的陆地大闸蟹。",
      "Hearing no big land carnivores patrol the river, you cheerfully flatten your tail into a broad paddle and plunge into the cool Morrison Valley shallows, ready to reinvent yourself as a sleek underwater ambush submarine.\n\nBefore a single plump fish swims past, Late Jurassic dry-season winds bake the half-meter stream into cracked mud. Hauling a heavy, meaty oar clumsily across the dry bank, you earn a baffled stare from a passing Dilophosaurus—which promptly treats you as the valley's own special-edition land crab."
    ],
    [
      "为了在林缘吓退所有打你主意的肉食邻居，你把原本轻飘飘的丝状羽全硬化成了一背梆硬的角质长刺，昂首阔步地走出灌丛，满心以为自己已是莫里森河谷最扎嘴的硬茬。\n\n迎面走来的双脊龙围着你绕了两圈，礼貌地一脚按住你的背脊，顺手从毫无防护的柔软肚皮方向下了口——用生动实践证明了没装甲底盘就别硬装豪猪。",
      "Determined to scare off every carnivorous neighbor along the forest edge, you harden your airy protofeathers into a back bristling with rigid keratin quills and swagger out of the brush, convinced you are Morrison Valley's toughest mouthful.\n\nAn approaching Dilophosaurus circles you twice, politely pins your back under one foot, and bites straight into your completely unarmored belly—delivering a lively demonstration of why you never play porcupine without an armored chassis."
    ],
    [
      "嫌二十多节长骨尾太占分量，你果断甩掉全部尾羽、把尾巴缩成一根光秃细鞭，迎着晚侏罗世的晨风从松柏高枝纵身跃出——起跳瞬间的轻盈姿态堪称早期鸟类教科书级别。\n\n直到一阵河谷侧风迎面吹来，没有尾舵配平的你在半空中连着表演了三圈半自由落体大回环，精准降落在了正抬头看热闹的异特龙脚边，赢得了地面霸主的掌声与胃口。",
      "Deciding your twenty-plus-vertebra bony tail is needless baggage, you strip away every tail feather to leave a bare whip and leap from a high conifer into the Late Jurassic breeze—your takeoff form pure early-bird textbook perfection.\n\nThen a valley crosswind hits. With no tail rudder to hold pitch, you execute three and a half free-fall loops and land squarely at the feet of an upturned Allosaurus, winning both the ground sovereign's applause and its appetite."
    ],
    [
      "为了在林冠空战里一头把喙嘴龙撞晕，你一咬牙把祖传的中空含气骨骼重新填实加厚，怀揣着化身晚侏罗世人肉炮弹的豪情，从三十米高的松柏树冠振翅跃下。\n\n翼展宽阔的喙嘴龙甚至懒得跟你对撞，只是优雅地侧身让开半米，顺便在半空中静静欣赏了一块标准抛物线轨迹的实心铅球精准砸进红砂岩坑。",
      "Resolved to knock Rhamphorhynchus senseless in a canopy dogfight, you grit your teeth and pack your ancestral hollow pneumatic bones solid again, leaping from a thirty-meter conifer crown with dreams of becoming a Late Jurassic living cannonball.\n\nWide-winged Rhamphorhynchus does not even bother colliding with you—it simply banks half a meter aside in graceful silence, admiring a textbook parabolic solid shot-put slamming straight into a red sandstone crater."
    ],
    [
      "听说八千万年后的白垩纪陆地王者只有两根迷你小短手，你立刻照葫芦画瓢把原本好用的四指前肢缩成了胸前一对精致挂件，昂首阔步地扑向河谷里肥美的弯龙。\n\n可惜你的颅骨还没长成暴龙科那副一米五长的碎骨机器，没了前爪按压固定，挣扎的弯龙一蹬后腿就把你踹了个仰面朝天。连着扑空三次后，你终于深刻领悟到：别人家的满分作业，真不能跳着抄。",
      "Hearing that the Cretaceous land king eighty million years ahead makes do with two tiny stubby arms, you immediately copy the look—shrinking your handy four-fingered forelimbs into dainty chest ornaments before striding out to tackle a plump valley Camptosaurus.\n\nSadly, your skull is nowhere near a 1.5-meter tyrannosaurid bone-crusher. Without front claws to pin struggling prey, Camptosaurus delivers a hindleg kick that flips you flat on your back. After three whiffs in a row, the lesson hits home: never skip steps when copying someone else's top-scoring exam."
    ],
    [
      "眼看异特龙死盯着河谷里的弯龙不放，你干脆调转方向，昂首扑向河岸边悠闲吃蕨的早期剑龙，心想这么笨重的肉山怎么着也能啃下几大口。\n\n那头背生骨板的植食巨兽连头都懒得回，只是肌肉紧绷地甩出长尾——四枚半米长的实心骨刺呼啸扫过，当场给你做了一次免费的晚侏罗世胸腔穿刺，让你提前躺进了莫里森岩层。",
      "With Allosaurus locked onto the valley's Camptosaurus herds, you pivot boldly toward an Early Stegosaurus munching ferns by the river, figuring a lumbering mountain of meat has to offer a few easy bites.\n\nThe plate-backed herbivore does not even glance over its shoulder—it simply whips its muscular tail sideways. Four half-meter solid bone spikes whistle home, handing you a complimentary Late Jurassic chest puncture and an early booking into the Morrison strata."
    ],
    [
      "从长出厚实颌骨与匕首般的锯齿长刃，到顶起寒光凛凛的骨质鼻角，你一路把六米级陆地掠食者的威风做到了十足，连早中侏罗世不可一世的双脊龙都曾被你压得抬不起头。\n\n然而当九米长的异特龙踏入莫里森河谷，一切瞬间改写——在绝对的体型压制与深厚族群底蕴面前，你终究没能扛过这场硬碰硬的陆地血战。不是你不够凶猛，而是陆地顶级赛道早已卷到了天花板。",
      "From thick jaws and dagger-like serrated blade-teeth to a gleaming bony nasal horn, you embodied everything formidable about a six-meter terrestrial predator—even forcing once-arrogant Early-to-Middle Jurassic Dilophosaurus to bow its head.\n\nYet the moment nine-meter Allosaurus stepped into Morrison Valley, everything changed. Against sheer size dominance and deep population reserves, you could not weather the brutal terrestrial slugfest. You were never weak—the top land lane was simply pushed past its ceiling."
    ],
    [
      "陆地巨兽赛道已卷到极限，不妨回到第 1 次抉择，试试刚刚解锁的【D. 轻量化长前肢】开启天空之路。",
      "The giant-carnivore land lane has hit its ceiling—head back to Choice 1 and try the newly unlocked [D. Lightweight Long Forelimbs] to open the path to the sky."
    ],
    [
      "在北美晚侏罗世莫里森组的岩层里，角鼻龙化石的数量还不到异特龙的十分之一。体长六米、手握匕首长牙与威风鼻角的角鼻龙并非不够强，而是隔壁九米长的异特龙把同一条陆地赛道卷成了地狱难度。",
      "In North America's Late Jurassic Morrison Formation, Ceratosaurus fossils account for less than a tenth of Allosaurus's count. Six meters long with dagger teeth and a proud nasal horn, Ceratosaurus was hardly weak—its nine-meter Allosaurus neighbor simply turned the same terrestrial lane into nightmare difficulty."
    ],
    [
      "凭着惊人的韧性与一次次险象环生的周旋，你硬生生在九米长的异特龙眼皮底下熬到了第 22 回合终局落幕，连河谷里的弯龙都对你佩服得五体投地。\n\n可你始终没能掀翻这位陆地霸主的王座，水草丰美的河谷中心早已被异特龙族群牢牢把持，伤痕累累的你最终只能退守猎物稀少的河滩边缘，眼睁睁看着时代的主角光环从头顶移开。",
      "Through grit and hair-raising brinkmanship, you survived right under nine-meter Allosaurus's nose all the way to the final curtain of Turn 22—earning grudging awe from every Camptosaurus in the valley.\n\nYet you never toppled the terrestrial sovereign's throne. Allosaurus packs remain firmly entrenched in the lush valley heart, leaving you battered on the lean outer flats to watch the spotlight of the era pass overhead."
    ],
    [
      "想要真正破局称雄，不妨回到第 1 次抉择，尝试刚刚解锁的【D. 轻量化长前肢】。",
      "To truly break the deadlock and claim supremacy, return to Choice 1 and try the newly unlocked [D. Lightweight Long Forelimbs]."
    ],
    [
      "竞争排斥原理指出，两个生态位高度重叠的物种在资源有限的环境中很难平分秋色。晚侏罗世莫里森河谷的化石分布显示，每当异特龙占据核心泛滥平原时，次级掠食者往往被挤压到边缘生境。",
      "The competitive exclusion principle holds that two species with heavily overlapping niches rarely share limited resources equally. Morrison Formation fossil distributions show that wherever Allosaurus held the prime floodplains, subordinate predators were squeezed into marginal habitats."
    ],
    [
      "沿颈背披上一身厚重真皮骨甲后，你在河谷正面碰撞里确实更耐揍了，连异特龙的利爪都要多费几分力气才能划开你的皮肉。\n\n可数百公斤死重不仅拖慢了追猎弯龙的起跑加速度，还把湿热河谷里的体表散热堵了个严实。在追不上猎物、又像背着一口移动蒸笼般持续透支体力的拉锯里，你的血线终究一步步滑向了谷底。",
      "Draped in heavy dermal osteoderms down your neck and back, you certainly soaked up valley blows better—even Allosaurus's claws had to work harder to draw blood.\n\nYet hundreds of kilograms of dead weight dulled your sprint acceleration after Camptosaurus and choked off cooling in the steamy valley. Caught in a draining grind where you could neither catch prey nor shed heat inside your walking sauna, your HP ebbed steadily to zero."
    ],
    [
      "面对九米长异特龙步步紧逼的威压，你识时务地让出河谷中心，退守外围干涸贫瘠的砂岩河滩迂回游走，确实避开了不少正面见血的硬碰硬。\n\n可惜边缘河滩的猎物密度远不如核心泛滥平原，六米肉食恐龙的高代谢胃口却一点没打折。在屡屡扑空与霸主偶尔巡边驱赶的双重消耗下，你终究饿着肚子倒在了晚侏罗世的河滩上。",
      "Faced with the relentless pressure of nine-meter Allosaurus, you prudently yielded the valley core and retreated to patrol the parched, barren outer sandstone flats—sparing yourself many bloody head-on brawls.\n\nUnfortunately, marginal sandbars hold a fraction of the floodplain's game, while a six-meter carnivore's high-metabolism appetite refuses any discount. Ground down by missed hunts and the sovereign's occasional border patrols, you finally collapsed hungry on the Late Jurassic flats."
    ],
    [
      "你明明已经演化出轻盈的中空骨骼与满身飞羽，本该在松柏枝头与金色长空之间自在穿梭，却偏偏收起双翼落回地面，径直走到九米长的顶级掠食者异特龙面前叫阵。\n\n数吨重的巨口与三指利爪压根没把这副轻飘飘的小身板当成同级别对手，短短一记重击便让你彻底明白了什么叫跨量级对决的残酷。",
      "Already blessed with hollow lightweight bones and a full suit of flight feathers meant for conifer crowns and golden skies, you chose instead to fold your wings, drop to the dirt, and challenge nine-meter apex predator Allosaurus head-on.\n\nMulti-ton jaws and three-clawed hands never treated your featherweight frame as a peer—a single crushing blow delivered a stark lesson in the brutality of fighting out of your weight class."
    ],
    [
      "河谷里奔跑的弯龙与林缘小兽明明触手可及，你却偏偏盯上了那头背脊立着双排骨板、尾巴末端挂着四枚森森骨刺的早期剑龙反复硬啃。\n\n看似行动慢悠悠的植食巨兽猛地一记甩尾横扫，锋利骨刺结结实实抽在了你的肋侧，直接把你送进了晚侏罗世的化石博物馆，顺便给后世古病理学添了一件经典教材。",
      "Fleet Camptosaurus and forest-edge mammals were right within reach, yet you kept lunging back at the Early Stegosaurus bristling with twin rows of dorsal plates and four lethal tail spikes.\n\nWith one sudden sideways lash, the seemingly unhurried herbivore drove its razor-sharp spikes straight into your ribs—punching your ticket to a Late Jurassic fossil bed and gifting future paleopathologists a textbook specimen."
    ],
    [
      "折翼索伦霍芬上空",
      "Broken Wings Over Solnhofen"
    ],
    [
      "在松柏树冠与闪亮潟湖上空的激烈争夺里，统治天空数千万年的老牌长尾翼龙喙嘴龙抓住你的飞行破绽接连俯冲反压。无论是重甲拖累、对称羽片失速还是膜翼被枝桠划伤，都在一次次高空交锋里被迅速放大。\n\n伴随几枚缓缓飘落的飞羽，你终究没能顶住这位天空守门员的最后一次俯冲，遗憾跌落回危机四伏的林下。",
      "In fierce clashes above the conifer canopy and glittering lagoons, veteran long-tailed pterosaur Rhamphorhynchus—ruler of the skies for tens of millions of years—exploited every flaw in your flight with punishing dive counters. Whether weighed down by armor, stalled by symmetrical vanes, or slowed by branch-torn membranes, every weakness magnified with each high-altitude pass.\n\nTrailing a few drifting flight feathers, you finally gave way to the sky gatekeeper's last dive and plunged back into the perilous forest floor."
    ],
    [
      "没来得及起飞的地面留级生",
      "Grounded Before Takeoff"
    ],
    [
      "晚侏罗世的河谷地面已经彻底沦为九米长异特龙的绝对猎场，偏偏你的双翼还没能练出彻底脱离地面、扶摇直上的真本领。\n\n在林缘低枝间反复躲闪周旋数回合后，异特龙还是精准抓住了你落回地面的空档，一记沉重扑击终结了这场本就不在同一个维度的较量。",
      "The Late Jurassic valley floor had become nine-meter Allosaurus's undisputed hunting ground, yet your wings still lacked the power to break cleanly free of the earth and climb skyward.\n\nAfter turns of dodging through low forest-edge boughs, Allosaurus finally timed your descent to the ground—ending an uneven duel with one crushing lunge."
    ],
    [
      "河谷中盘折戟",
      "Cut Short in the Mid-Valley"
    ],
    [
      "早中侏罗世的莫里森河谷从来不是温柔乡，头顶双冠、身手敏捷的双脊龙一直虎视眈眈盯着河岸边的每一寸猎场。\n\n在几次高烈度的领地摩擦与追猎消耗后，没能及时稳住血线的你先一步倒在了双脊龙的利齿之下，没能亲眼见识晚侏罗世更加波澜壮阔的天地。",
      "The Early-to-Middle Jurassic Morrison Valley was never forgiving ground, and double-crested, nimble Dilophosaurus kept hungry eyes locked on every stretch of riverbank.\n\nAfter a string of fierce territorial clashes and exhausting chases, you failed to stabilize your HP in time and fell beneath Dilophosaurus's fangs—never living to see the grander stage of the Late Jurassic."
    ],
    [
      "羽翼丰满、体能充沛，你一路稳稳当当地活到了第 22 回合终局落幕，连地面九米长的异特龙都拿你毫无办法。\n\n可从头到尾你都只顾着躲在松柏树冠缝隙里抓虫自保，始终没能把盘踞上空的喙嘴龙彻底驱逐出局。历史的窗口悄然合上，长尾翼龙依旧稳坐天空之主，你白白错过了在晚侏罗世长空加冕的黄金契机。",
      "Full-feathered and bursting with vitality, you coasted safely all the way to the close of Turn 22—completely untouchable by nine-meter Allosaurus below.\n\nYet from start to finish you stayed tucked inside conifer crevices catching insects, never driving Rhamphorhynchus from the skies overhead. The window of history quietly shut, leaving long-tailed pterosaurs unchallenged atop the heavens while you let your golden moment to claim the Late Jurassic sky slip by."
    ],
    [
      "满脑子都在盘算着如何称雄河谷与抢占蓝天，却硬是接连两回合颗粒未进，把肚皮饿得咕咕直响。\n\n拥有中空含气骨骼与高代谢引擎的活跃肉食恐龙根本耗不起空转，还没等异特龙、双脊龙或喙嘴龙对你动手，剧烈的能量赤字已经先一步把你的血条烧穿了。",
      "So busy scheming to conquer the valley and seize the blue sky, you somehow went two straight turns without a single bite, stomach growling hollow.\n\nAn active carnivore running a high-metabolism engine on hollow pneumatic bones simply cannot idle on empty—before Allosaurus, Dilophosaurus, or Rhamphorhynchus could even lay a claw on you, a steep energy deficit burned your HP clean through."
    ],
    [
      "早中侏罗世的莫里森河谷瞬息万变，你在最关键的起步阶段既没能摸清猎物脾气建立稳健捕猎节奏，也没能守住最基本的血线底线。\n\n还没等到双轨演化的真正大幕拉开，便早早被河谷里更加敏捷凶狠的邻居甩在了起跑线外。",
      "The Early-to-Middle Jurassic Morrison Valley shifted too fast for hesitation. In the critical opening stretch, you neither read your prey's habits to build a reliable hunting rhythm nor held your basic HP floor.\n\nBefore the curtain even rose on the dual-track evolutionary saga, swifter and fiercer valley neighbors left you stranded at the starting line."
    ],
    [
      "轻颅直立步态",
      "Light Skull & Erect Gait"
    ],
    [
      "单向气囊呼吸",
      "Unidirectional Air-Sac Breathing"
    ],
    [
      "【九米体型压制】",
      "[Nine-Meter Size Dominance]"
    ],
    [
      "【锯齿放血长刃齿】",
      "[Serrated Slashing Blade Teeth]"
    ],
    [
      "给八米巨兽当挂件",
      "Keychain to an Eight-Meter Giant"
    ],
    [
      "第 1 次抉择选择彩蛋项【A. 抱紧永川龙脚趾蹭电梯】。",
      "Choose the hidden ending option [A. Cling to Yangchuanosaurus's Toes for a Free Ride] at Choice 1."
    ],
    [
      "亲手把自己做成琥珀",
      "DIY Amber Specimen"
    ],
    [
      "第 2 次抉择选择彩蛋项【C. 猛吞松脂给内脏刷漆】。",
      "Choose the hidden ending option [C. Gulp Pine Resin to Varnish Your Organs] at Choice 2."
    ],
    [
      "在霸主嘴边嘬冷饮",
      "Sipping a Smoothie Under an Apex's Nose"
    ],
    [
      "第 3 次抉择选择彩蛋项【B. 无齿角质吸管嘴】。",
      "Choose the hidden ending option [B. Toothless Keratinous Straw-Snout] at Choice 3."
    ],
    [
      "请八米保安代孵蛋",
      "Hiring an Eight-Meter Bodyguard to Brood"
    ],
    [
      "第 4 次抉择选择彩蛋项【A. 把卵藏进永川龙的午睡窝】。",
      "Choose the hidden ending option [A. Stash Your Eggs in Yangchuanosaurus's Nap Nest] at Choice 4."
    ],
    [
      "给八米房东上门催租",
      "Knocking on an Eight-Meter Landlord's Door"
    ],
    [
      "主动多次挑衅 1 号位永川龙，遭其震怒追咬致死。",
      "Repeatedly provoke Slot 1 Yangchuanosaurus until it snaps and chases you down."
    ],
    [
      "在林下受永川龙与蜀龙奔袭踩踏震荡致死。",
      "Perish in the forest undergrowth from the trampling tremors of charging Yangchuanosaurus and Shunosaurus."
    ],
    [
      "暮色枝头的空中外卖",
      "Dusk Takeout on a High Branch"
    ],
    [
      "第 6 回合起在树冠层遭巡空喙嘴龙暮色俯冲致死。",
      "From Round 6 onward, get killed in the canopy by a patrolling Rhamphorhynchus's dusk dive."
    ],
    [
      "树洞暖窝遭了贼",
      "Burglary in the Cozy Tree Hollow"
    ],
    [
      "第 4 次抉择选【C. 厚草树洞守巢】后在终局遭喙嘴龙突袭掏窝致死。",
      "Pick [C. Grass-Lined Tree-Hollow Nesting] at Choice 4, then die to a Rhamphorhynchus nest raid in the endgame."
    ],
    [
      "在湿热雨季贪吃携带囊蚴的古蝉后，被体内吸虫持续吸食致死。",
      "Feast on metacercaria-infected Jurassic Cicadas during the wet monsoon season, then get drained to death by internal flukes."
    ],
    [
      "第 1 次抉择选【B. 半水生蹼爪泳尾】后在溪流中被水媒吸虫拖垮致死。",
      "Pick [B. Semiaquatic Webbed Paws & Paddle Tail] at Choice 1, then succumb to waterborne flukes in the streams."
    ],
    [
      "第 2 次抉择选【A. 低温低耗休眠】后因免疫迟缓被吸虫吸干致死。",
      "Pick [A. Low-Energy Cold Torpor] at Choice 2, then get drained dry by flukes due to sluggish immunity."
    ],
    [
      "第 3 次抉择选【A. 单一尖锐食虫齿】后在干季古蝉蛰伏期饿死。",
      "Pick [A. Sharp Insectivorous Unicuspid Teeth] at Choice 3, then starve during the dry-season cicada dormancy."
    ],
    [
      "未能及时迁徙喘息或清虫，被侏罗纪吸虫持续吸食致死。",
      "Fail to migrate for relief or clear the infection in time, getting drained to death by the Jurassic Fluke."
    ],
    [
      "连续断粮在回合末因高代谢饥饿扣血致死。",
      "Go hungry across consecutive turns and die at turn end from high-metabolism starvation."
    ],
    [
      "独行至林海晨光",
      "Alone at Forest Dawn"
    ],
    [
      "存活至第 24 回合结束，但未能成功育成 2 代新生幼体。",
      "Survive to the end of Round 24 without successfully raising 2 generations of offspring."
    ],
    [
      "第 1 次抉择选择彩蛋项【B. 深水桨尾潜艇梦】。",
      "Choose the hidden ending option [B. Deep-Water Paddle-Tail Submarine Dream] at Choice 1."
    ],
    [
      "赫氏近鸟龙线第 2 次抉择选择彩蛋项【B. 背尾硬化羽棘】。",
      "On the Anchiornis route, choose the hidden ending option [B. Hardened Dorsal & Tail Feather Quills] at Choice 2."
    ],
    [
      "赫氏近鸟龙线第 3 次抉择选择彩蛋项【A. 极简短尾减重】。",
      "On the Anchiornis route, choose the hidden ending option [A. Ultra-Short Tail Weight Cut] at Choice 3."
    ],
    [
      "始祖鸟线第 4 次抉择选择彩蛋项【C. 灌铅重骨俯冲撞击】。",
      "On the Archaeopteryx route, choose the hidden ending option [C. Lead-Heavy Dive-Bombing Bones] at Choice 4."
    ],
    [
      "角鼻龙线第 2 次抉择选择彩蛋项【B. 极简双指前肢】。",
      "On the Ceratosaurus route, choose the hidden ending option [B. Minimalist Two-Fingered Forelimbs] at Choice 2."
    ],
    [
      "角鼻龙线第 3 次抉择选择彩蛋项【A. 破甲重颚硬啃剑龙】。",
      "On the Ceratosaurus route, choose the hidden ending option [A. Armor-Crushing Jaws vs. Stegosaurus] at Choice 3."
    ],
    [
      "第 1 次抉择选【C. 强壮颌骨与体型增重】演进为角鼻龙，在晚侏罗世与异特龙的正面交锋中力竭战死。",
      "Pick [C. Heavy Jaws & Larger Build] at Choice 1 to evolve into Ceratosaurus, then fall in a head-on Late Jurassic clash with Allosaurus."
    ],
    [
      "角鼻龙路线硬撑至第 22 回合结束，但未能击倒异特龙。",
      "Hold out to the end of Round 22 on the Ceratosaurus route without bringing down Allosaurus."
    ],
    [
      "角鼻龙线第 2 次抉择选【A. 重装背甲护躯】后在中后期战败。",
      "On the Ceratosaurus route, pick [A. Heavy Dorsal Armor] at Choice 2 and fall in the mid-to-late game."
    ],
    [
      "角鼻龙线第 3 次抉择选【C. 边缘河滩迂回游走】后在后期消耗致死。",
      "On the Ceratosaurus route, pick [C. Skirting the Marginal Sandbars] at Choice 3 and succumb to late-game attrition."
    ],
    [
      "走轻量化鸟类路线时，在第 11 回合后主动向地面异特龙发起竞争并战死。",
      "While on the lightweight avian route, initiate competition against the terrestrial Allosaurus after Round 11 and get killed."
    ],
    [
      "反复捕食 4 号早期剑龙，被其尾部四枚骨刺反伤带走。",
      "Repeatedly hunt Slot 4 Early Stegosaurus and get finished off by its four tail spikes."
    ],
    [
      "与 5 号位喙嘴龙的林冠空域竞争中落败战死。",
      "Lose the canopy airspace contest against Slot 5 Rhamphorhynchus and perish."
    ],
    [
      "未能演化不对称飞羽彻底离地，被地面异特龙扑击致死。",
      "Fail to evolve asymmetric flight feathers to leave the ground for good, and get ambushed by Allosaurus."
    ],
    [
      "早中侏罗世与 1 号位双脊龙的竞争摩擦中战死。",
      "Perish in an Early-to-Middle Jurassic territorial clash with Slot 1 Dilophosaurus."
    ],
    [
      "存活至第 22 回合结束，但未能将 5 号位喙嘴龙驱逐出局。",
      "Survive to the end of Round 22 without driving Slot 5 Rhamphorhynchus out of the sky."
    ],
    [
      "早中侏罗世起步阶段即提前出局。",
      "Eliminated early during the opening Early-to-Middle Jurassic phase."
    ],
    [
      "第八关：侏罗纪林海 · 哺乳线",
      "Stage 8: Jurassic Forest Sea · Mammal Line"
    ],
    [
      "第 1 次抉择（第 4 回合末）· 潮湿林下的空间突围",
      "Choice 1 (End of Round 4) · Breaking Out of the Damp Undergrowth"
    ],
    [
      "正史选【C. 树栖抓握与平衡尾】（B 半水生可触发演化奇迹；A 为即死彩蛋）。",
      "Historical route: [C. Arboreal Grasping & Balancing Tail] (B Semiaquatic can trigger an Evolutionary Miracle; A is an instant-death ending)."
    ],
    [
      "第 2 次抉择（第 9 回合末）· 高体温警备与体内防线",
      "Choice 2 (End of Round 9) · Warm-Blooded Vigilance & Internal Defenses"
    ],
    [
      "正史选【B. 高效适应性免疫】（A 低温休眠可触发演化奇迹；C 为即死彩蛋）。",
      "Historical route: [B. Efficient Adaptive Immunity] (A Cold Torpor can trigger an Evolutionary Miracle; C is an instant-death ending)."
    ],
    [
      "第 3 次抉择（第 13 回合末）· 颊齿与食谱的跨越",
      "Choice 3 (End of Round 13) · A Leap in Cheek Teeth & Diet"
    ],
    [
      "正史选【C. 磨楔齿】（A 单一尖齿可触发演化奇迹；B 为即死彩蛋）。",
      "Historical route: [C. Tribosphenic Molars] (A Unicuspid Teeth can trigger an Evolutionary Miracle; B is an instant-death ending)."
    ],
    [
      "第 4 次抉择（第 19 回合末）· 随行摇篮与固定树巢",
      "Choice 4 (End of Round 19) · Mobile Cradle vs. Fixed Tree Nest"
    ],
    [
      "正史选【B. 早期胎盘与体内孕育】（C 厚草树洞可触发演化奇迹；A 为即死彩蛋）。",
      "Historical route: [B. Early Placenta & Internal Gestation] (C Tree-Hollow Nesting can trigger an Evolutionary Miracle; A is an instant-death ending)."
    ],
    [
      "前期（R1–R4）：稳步捕食 5 号古蝉维持血线，切忌招惹 1 号永川龙；R2 地面震荡、R3 吸虫转换宿主后迎来第一次抉择。\n中期（R5–R19）：R6 起暮色喙嘴龙巡空树冠，形成“地面恐龙+空中翼龙+体内吸虫”三明治夹击；R9 取得【高效适应性免疫】可同时提升清虫与夜间闪避翼龙俯冲；R10–R13 雨季古蝉带囊蚴、R15–R17 干季古蝉蛰伏，R13 取得【磨楔齿】后可直接啃食 6 号银杏与 8 号松柏洁净球果。\n终局（R20–R24）：R18 狸尾兽退场、R19 演进为中华侏罗兽并取得【早期胎盘与体内孕育】，在最后五回合内发动 2 次【体内孕育】育成 2 代幼体并存活至第 24 回合黎明即可通关。",
      "Early Game (R1–R4): Hunt Slot 5 Jurassic Cicadas steadily to maintain HP and never provoke Slot 1 Yangchuanosaurus; after the R2 ground tremors and R3 fluke host switch, Choice 1 arrives.\nMid Game (R5–R19): From R6, dusk-patrolling Rhamphorhynchus sweeps the canopy, creating a three-way squeeze of ground dinosaurs, aerial pterosaurs, and internal flukes. Taking [Efficient Adaptive Immunity] at R9 boosts both fluke clearance and dusk dive evasion. From R10–R13 monsoon cicadas carry metacercariae, and from R15–R17 dry-season cicadas lie dormant; taking [Tribosphenic Molars] at R13 lets you feed directly on clean cones from Slot 6 Ginkgo and Slot 8 Conifer.\nEndgame (R20–R24): Castorocauda exits at R18, and at R19 you evolve into Juramaia with [Early Placenta & Internal Gestation]. Use [Internal Gestation] twice over the final five rounds to raise 2 generations and survive to dawn on Round 24."
    ],
    [
      "1,000 局模拟数据：正史路线（C树栖抓握 + B适应性免疫 + C磨楔齿 + B早期胎盘）胜率约 81.0%（不用羊膜卵约 40.8%）。",
      "1,000-run simulation: Historical route (C Arboreal Grasping + B Adaptive Immunity + C Tribosphenic Molars + B Early Placenta) wins ~81.0% (~40.8% without Amniotic Egg)."
    ],
    [
      "1,000 局模拟数据（6 种奇迹）：溪影水兽（单错Q1=B）约 37.1%；蛰寒小兽（单错Q2=A）约 32.2%；裂甲尖齿兽（单错Q3=A）约 37.3%；高巢卵兽（单错Q4=C）约 37.0%；潜溪奇齿兽（双错组合）约 15.9%–45.8%；逆林混元兽（三错及全错）约 16.3%–48.2%（均触发演化奇迹并收录日志，不解锁下一关）。",
      "1,000-run simulation (6 Miracles): Fluviotherium (single miss Q1=B) ~37.1%; Cryomorganucodon (Q2=A) ~32.2%; Aculeodon (Q3=A) ~37.3%; Nidotherium (Q4=C) ~37.0%; Ripariotherium (2 misses) ~15.9%–45.8%; Miraculumotherium (3–4 misses) ~16.3%–48.2% (all record an Evolutionary Miracle without unlocking the next stage)."
    ],
    [
      "第八关：侏罗纪河谷 · 恐龙线",
      "Stage 8: Jurassic River Valley · Dinosaur Line"
    ],
    [
      "第 1 次抉择（第 4 回合末）· 体型的十字路口（四选一）",
      "Choice 1 (End of Round 4) · Crossroads of Body Size (4 Options)"
    ],
    [
      "首周目选【C. 强壮颌骨与体型增重】体验角鼻龙线（直赠【锯齿放血长刃齿】），战败于异特龙或奇迹击败异特龙后永久解锁【D. 轻量化长前肢】开启始祖鸟正史（A 骨板可触发奇迹；B 为即死彩蛋）。",
      "On your first run, pick [C. Heavy Jaws & Larger Build] to play the Ceratosaurus line (grants [Serrated Slashing Blade Teeth]); losing to or miraculously defeating Allosaurus permanently unlocks [D. Lightweight Elongated Forelimbs] for the historical Archaeopteryx route (A Osteoderms can trigger a Miracle; B is an instant-death ending)."
    ],
    [
      "第 2 次抉择（第 8 回合末）· 羽片结构革新 / 角鼻龙冲刺升级",
      "Choice 2 (End of Round 8) · Feather Vane Innovation / Ceratosaurus Rush Upgrade"
    ],
    [
      "始祖鸟正史选【C. 片状正羽滑翔】（A 裸肢攀援触发奇迹；B 为即死彩蛋）；角鼻龙线选【C. 鼻角威慑与爆发追击】（A 重甲护躯；B 彩蛋）。",
      "Archaeopteryx historical route: [C. Pennaceous Feather Gliding] (A Bare-Limb Climbing triggers a Miracle; B is instant death). Ceratosaurus route: [C. Nasal Horn Intimidation & Burst Pursuit] (A Heavy Armor; B instant death)."
    ],
    [
      "第 3 次抉择（第 12/14 回合末）· 升力之门 / 角鼻龙血战",
      "Choice 3 (End of Round 12/14) · Gateway to Lift / Ceratosaurus Last Stand"
    ],
    [
      "始祖鸟正史选【C. 不对称飞羽与弹性叉骨】（B 对称羽衣触发奇迹；A 为即死彩蛋）；角鼻龙线 R14 选【B. 深裂颌肌与耐力冲撞】（C 河滩游走；A 彩蛋）。",
      "Archaeopteryx historical route: [C. Asymmetric Flight Feathers & Elastic Furcula] (B Symmetric Plumage triggers a Miracle; A is instant death). Ceratosaurus route at R14: [B. Deep Jaw Musculature & Endurance Charge] (C Marginal Sandbars; A instant death)."
    ],
    [
      "第 4 次抉择（第 15 回合末）· 空域争霸",
      "Choice 4 (End of Round 15) · Contest for the Sky"
    ],
    [
      "始祖鸟正史选【B. 林冠扑翼机动】（A 单指皮膜翼触发奇迹；C 为即死彩蛋）。",
      "Archaeopteryx historical route: [B. Canopy Flapping Maneuverability] (A Single-Digit Membrane Wing triggers a Miracle; C is an instant-death ending)."
    ],
    [
      "角鼻龙体验（首周目）：选 C 演进角鼻龙后直赠【锯齿放血长刃齿】，R5–R10 尽情猎杀弯龙并压制双脊龙；R11 异特龙携【九米体型压制】与【羊膜卵】入场后硬拼决战，大概率战败解锁始祖鸟线，若奇迹击倒异特龙则触发【霸谷巨角龙】奇迹并可直达始祖鸟线。\n始祖鸟正史：第 1 题选 D 后优先在 6 号松柏树冠捕虫稳血，避开 4 号剑龙与地面异特龙；R15 取得【林冠扑翼机动】后主动与 5 号喙嘴龙展开空域竞争，将其击退即可通关。",
      "Ceratosaurus Trial (First Run): Pick C to evolve into Ceratosaurus with free [Serrated Slashing Blade Teeth]. Hunt Camptosaurus and dominate Dilophosaurus through R5–R10. At R11, Allosaurus enters with [Nine-Meter Size Dominance] and [Amniotic Egg]—clash head-on to unlock the Archaeopteryx route upon defeat, or miraculously fell Allosaurus for the [Ceratosaurus imperator] Miracle and direct access to the Archaeopteryx line.\nArchaeopteryx Historical Route: Pick D at Choice 1, forage insects in Slot 6 Conifer canopy to steady HP, and avoid Slot 4 Stegosaurus and ground-bound Allosaurus. After gaining [Canopy Flapping Maneuverability] at R15, challenge Slot 5 Rhamphorhynchus for airspace and drive it off to win."
    ],
    [
      "1,000 局模拟数据：始祖鸟正史路线（D长前肢 + C片状正羽 + C不对称飞羽 + B扑翼机动）胜率约 97.2%（不用羊膜卵约 97.0%）。",
      "1,000-run simulation: Archaeopteryx historical route (D Elongated Forelimbs + C Pennaceous Feathers + C Asymmetric Flight Feathers + B Flapping Maneuverability) wins ~97.2% (~97.0% without Amniotic Egg)."
    ],
    [
      "1,000 局分线模拟（6 种奇迹，均不解锁下一关）：【前置陆地恐龙线】霸谷巨角龙（角鼻龙正面击倒异特龙）约 17.2%（其余 82.8% 败于异特龙解锁始祖鸟）、重甲霸谷龙（Q1=A 骨甲龙击倒异特龙）约 14.1%；【始祖鸟天空线】攀冠爪鸟（单错Q2=A）约 28.9%、宽翼滑降鸟（单错Q3=B）约 25.0%、奇翼膜龙（单错Q4=A）约 35.8%、逆风异羽龙（多错及全错）约 28.4%–46.2%。",
      "1,000-run per-branch simulation (6 Miracles, none unlock the next stage): [Terrestrial Dinosaur Line] Ceratosaurus imperator (defeating Allosaurus as Ceratosaurus) ~17.2% (remaining 82.8% lose to Allosaurus and unlock Archaeopteryx), Osteoceratosaurus rex (Q1=A defeating Allosaurus) ~14.1%; [Archaeopteryx Sky Line] Scansoriopteryx (Q2=A) ~28.9%, Symmetropteryx (Q3=B) ~25.0%, Yi paradoxus (Q4=A) ~35.8%, Paradoxornis (2+ misses) ~28.4%–46.2%."
    ],
    [
      "完成角鼻龙陆地试炼后解锁",
      "Unlocks after completing the Ceratosaurus terrestrial trial"
    ],
    [
      "🌳 你演化出【树栖抓握与平衡尾】，迁徙沿树冠穿行，免疫地面踩踏并获得 2 回合避虫窗口！",
      "🌳 You evolved [Arboreal Grasping & Balancing Tail]—migrate through the canopy, stay immune to ground trampling, and gain a 2-round fluke-free window!"
    ],
    [
      "🌊 你演化出【半水生蹼爪泳尾】，解锁浅溪捕虫与水路迁徙，但淡水中尾蚴活跃度更高。",
      "🌊 You evolved [Semiaquatic Webbed Paws & Paddle Tail]—unlocking stream foraging and water migration, though freshwater cercariae are far more active."
    ],
    [
      "🛡️ 你演化出【高效适应性免疫】，立即习得免疫抗性且每次遭啃食清除吸虫概率提升至 75%！",
      "🛡️ You evolved [Efficient Adaptive Immunity]—immediately gaining Immune Resistance and boosting fluke clearance to 75% each time you are bitten!"
    ],
    [
      "🌙 你演化出【低温低耗休眠】，耐饥放宽至 3 回合且繁殖回复 +2.5 血，但免疫清除节奏放缓。",
      "🌙 You evolved [Low-Energy Cold Torpor]—extending starvation tolerance to 3 rounds and boosting Reproduction to +2.5 HP, at the cost of slower immune clearance."
    ],
    [
      "🌿 你演化出【磨楔齿】，可直接啃食 6 号银杏与 8 号松柏洁净球果，远离干季断粮与雨季囊蚴！",
      "🌿 You evolved [Tribosphenic Molars]—allowing you to feed directly on clean cones from Slot 6 Ginkgo and Slot 8 Conifer, dodging dry-season famine and monsoon metacercariae!"
    ],
    [
      "🦷 你演化出【单一尖锐食虫齿】，捕食古蝉 100% 命中且回复 +1.5 血，但咬不开球果。",
      "🦷 You evolved [Sharp Insectivorous Unicuspid Teeth]—guaranteeing 100% hit rate and +1.5 HP when hunting Jurassic Cicadas, though you cannot crack cones."
    ],
    [
      "✨ 你演化出【早期胎盘与体内孕育】并褪去【羊膜卵】，解锁【体内孕育】随行护幼，彻底告别固定树巢隐患！",
      "✨ You evolved [Early Placenta & Internal Gestation] and shed [Amniotic Egg]—unlocking mobile [Internal Gestation] and leaving fixed tree-nest hazards behind!"
    ],
    [
      "🪺 你演化出【厚草树洞守巢】，保留【羊膜卵】并缩短繁殖冷却，但固守树洞育幼存在遭翼龙掏窝与吸虫回潮风险。",
      "🪺 You evolved [Grass-Lined Tree-Hollow Nesting]—keeping [Amniotic Egg] and shortening Reproduction cooldown, though fixed tree nests risk pterosaur raids and fluke reinfection."
    ],
    [
      "🪶 你演进为【赫氏近鸟龙】，转向轻量化与树冠捕虫新赛道！",
      "🪶 You evolved into [Anchiornis], pivoting to a lightweight build and canopy insect foraging!"
    ],
    [
      "中晚侏罗世六米级陆地悍将：厚重颅骨配【锯齿放血长刃齿】，纵横河谷极具锋芒。",
      "A six-meter Middle-to-Late Jurassic terrestrial bruiser: heavy skull paired with [Serrated Slashing Blade Teeth], commanding the river valley."
    ],
    [
      "修长锋利的上颌刃齿：捕食弯龙与小兽更稳且回复 +1.5 血，与双脊龙竞争时伤害 +0.5 且受伤 -0.5。",
      "Long, razor-edged maxillary blades: steadier hunts on Camptosaurus and small prey with +1.5 HP recovery, plus +0.5 damage dealt and -0.5 damage taken in competition against Dilophosaurus."
    ],
    [
      "🦖 你演进为【角鼻龙】并同步获得【锯齿放血长刃齿】，捕猎弯龙与压制双脊龙威力大增！",
      "🦖 You evolved into [Ceratosaurus] and gained [Serrated Slashing Blade Teeth]—dramatically boosting your hunts on Camptosaurus and pressure on Dilophosaurus!"
    ],
    [
      "🛡️ 你演化出【背侧密集骨板】，遭遇竞争与扑击时受伤减少 0.5 血，但自重增加略拖慢机动。",
      "🛡️ You evolved [Dense Dorsal Osteoderms]—reducing damage taken in competition and ambushes by 0.5 HP, though added weight slightly slows agility."
    ],
    [
      "🪶 【片状正羽滑翔】成型，可在松柏枝头滑翔避开地面双脊龙压制！",
      "🪶 [Pennaceous Feather Gliding] is complete—glide between conifer boughs to evade ground pressure from Dilophosaurus!"
    ],
    [
      "🧗 【轻捷裸肢攀援】成型，松柏树冠捕虫回复提升至 +1.5 血，但缺少四翼滑翔面。",
      "🧗 [Nimble Bare-Limb Climbing] is complete—conifer canopy foraging now restores +1.5 HP, though you lack four-winged gliding surfaces."
    ],
    [
      "🦅 你正式演进为【始祖鸟】，掌握气动升力与空中转向！",
      "🦅 You have evolved into [Archaeopteryx], mastering aerodynamic lift and midair turns!"
    ],
    [
      "🪁 【宽幅对称羽衣】成型，繁殖冷却缩短至 2 回合，但空域急转抗扭偏弱。",
      "🪁 [Broad Symmetric Plumage] is complete—Reproduction cooldown drops to 2 rounds, but tight aerial turns suffer weak torsional resistance."
    ],
    [
      "🌤️ 【林冠扑翼机动】成型，与喙嘴龙空域竞争攻守占优，主动将其逐出长空吧！",
      "🌤️ [Canopy Flapping Maneuverability] is complete—giving you the upper hand on offense and defense against Rhamphorhynchus. Drive it from the skies!"
    ],
    [
      "🦇 【单指宽幅皮膜翼】成型，空域竞争胜出可造成 2 血重创，但平局与落败更易撕裂失血。",
      "🦇 [Single-Digit Membrane Wing] is complete—winning airspace clashes deals a massive 2 HP blow, but ties and losses risk membrane tears and extra HP loss."
    ],
    [
      "🦏 【鼻角威慑与爆发追击】成型，竞争胜出额外 +0.5 血伤害且捕猎更稳！",
      "🦏 [Nasal Horn Intimidation & Burst Pursuit] is complete—competition wins deal +0.5 extra HP damage and hunts grow more reliable!"
    ],
    [
      "🛡️ 【重装背甲护躯】成型，竞争受伤减少 0.5 血，但负重令捕猎回血略降。",
      "🛡️ [Heavy Dorsal Armor] is complete—competition damage taken drops by 0.5 HP, though the extra bulk slightly lowers hunting recovery."
    ],
    [
      "🔥 【深裂颌肌与耐力冲撞】成型，正面与异特龙交锋时额外 +0.5 血伤害！",
      "🔥 [Deep Jaw Musculature & Endurance Charge] is complete—dealing +0.5 extra HP damage in head-on clashes with Allosaurus!"
    ],
    [
      "🏞️ 【边缘河滩迂回游走】成型，异特龙主动发起冲突的频率降低，但边缘猎物稀疏。",
      "🏞️ [Skirting the Marginal Sandbars] is complete—Allosaurus initiates clashes less often, though prey along the margins is sparse."
    ],
    [
      "干季虫荒",
      "Dry-Season Insect Famine"
    ],
    [
      "古蝉潜藏地下不可捕食，须靠球果、浅溪或休整渡过",
      "Jurassic Cicadas burrow underground and cannot be hunted; rely on cones, streams, or rest to pull through"
    ],
    [
      "终局雨夜夹击",
      "Endgame Rainy-Night Squeeze"
    ],
    [
      "湿热季风雨",
      "Hot, Wet Monsoon Rains"
    ],
    [
      "林间湿热多雨，古蝉易带囊蚴，暮色喙嘴龙仍在树冠巡航",
      "The forest is hot and rain-soaked; cicadas often carry metacercariae while dusk Rhamphorhynchus still patrols the canopy"
    ],
    [
      "随行摇篮终局",
      "Mobile Cradle Endgame"
    ],
    [
      "在永川龙、喙嘴龙与吸虫夹击下育成 2 代幼体并活至第 24 回合",
      "Raise 2 generations and survive to Round 24 amid Yangchuanosaurus, Rhamphorhynchus, and fluke pressure"
    ],
    [
      "暮色立体林海",
      "Dusk Multi-Tiered Forest"
    ],
    [
      "侏罗纪温带林海",
      "Jurassic Temperate Forest Sea"
    ],
    [
      "陆地王座之战",
      "Battle for the Terrestrial Throne"
    ],
    [
      "避开地面异特龙，与 5 号位喙嘴龙争夺林冠空域",
      "Avoid ground-bound Allosaurus and contest canopy airspace with Slot 5 Rhamphorhynchus"
    ],
    [
      "异特龙携【九米体型压制】入场，展开公平六面骰陆地对决",
      "Allosaurus enters with [Nine-Meter Size Dominance] for a fair six-sided-die terrestrial showdown"
    ],
    [
      "✨ 你已亲身领教晚侏罗世陆地赛道的极限内卷！第 1 次抉择全新选项【D. 轻量化长前肢】现已永久解锁，返回第 1 次抉择即可直接开启始祖鸟天空之路。",
      "✨ You've experienced the brutal terrestrial arms race of the Late Jurassic firsthand! Choice 1 option [D. Lightweight Elongated Forelimbs] is now permanently unlocked—return to Choice 1 to begin the Archaeopteryx sky route."
    ],
    [
      "🦅 直达始祖鸟线（回到第 1 次抉择）",
      "🦅 Jump to Archaeopteryx Route (Return to Choice 1)"
    ],
    [
      "🔒 此胜利属于角鼻龙平行「演化奇迹」，已永久收录至演化日志，且第 1 次抉择【D. 轻量化长前肢】已解锁！点击下方绿色按钮即可直达始祖鸟线完成真正通关。",
      "🔒 This victory is a parallel Ceratosaurus \"Evolutionary Miracle\"—permanently recorded in your Evo Ledger, and Choice 1 [D. Lightweight Elongated Forelimbs] is now unlocked! Click the green button below to jump straight to the Archaeopteryx route for a true clear."
    ],
    [
      "🪱 侏罗纪吸虫发动【宿主转换】，将 1 号位永川龙锁定为终宿主，你沦为中间宿主！",
      "🪱 Jurassic Fluke uses [Host Switching], locking onto Slot 1 Yangchuanosaurus as its definitive host and turning you into its intermediate host!"
    ],
    [
      "🌊 迁徙避虫窗口已过，溪流中密集的吸虫尾蚴再度将你锁定为中间宿主！",
      "🌊 Your migration shield has expired—dense fluke cercariae in the stream lock onto you as an intermediate host once more!"
    ],
    [
      "🪺 树洞厚草巢回潮，潜伏的吸虫幼虫顺巢再次将你锁定为中间宿主！",
      "🪺 Your grass-lined tree hollow grows damp, and lurking fluke larvae re-establish you as an intermediate host!"
    ],
    [
      "🪱 迁徙避虫窗口已过，侏罗纪吸虫借林间湿气再次将你锁定为中间宿主！",
      "🪱 Your migration shield has expired—carried by forest humidity, the Jurassic Fluke locks onto you as an intermediate host again!"
    ],
    [
      "（经口囊蚴定居使消耗加重）",
      "(ingested metacercariae worsen the drain)"
    ],
    [
      "🛡️ 累计承受吸虫伤害达到 2 点，你习得了本体【免疫抗性】！",
      "🛡️ After taking 2 cumulative HP of fluke damage, you developed innate [Immune Resistance]!"
    ],
    [
      "✨ 【免疫抗性】生效！你成功将体内的侏罗纪吸虫清除出体外！",
      "✨ [Immune Resistance] triggered! You successfully purged the Jurassic Fluke from your body!"
    ],
    [
      "🦖 被激怒的永川龙无视其余猎物，对你发动追咬（你 -2 血，永川龙 +1 血）！",
      "🦖 Enraged, Yangchuanosaurus ignores all other prey and snaps at you (you -2 HP, Yangchuanosaurus +1 HP)!"
    ],
    [
      "🦖 永川龙突袭 3 号位蜀龙，被蜀龙挥动尾锤挡下。",
      "🦖 Yangchuanosaurus lunges at Slot 3 Shunosaurus, only to be fended off by its tail club."
    ],
    [
      "💥 永川龙与蜀龙在林下奔袭掀起剧烈震荡与飞溅泥块，你受创 -0.5 血！",
      "💥 Yangchuanosaurus and Shunosaurus thunder through the undergrowth, sending tremors and flying mud that wound you for -0.5 HP!"
    ],
    [
      "领地示威-0.5",
      "Territorial Threat -0.5"
    ],
    [
      "🦖 双脊龙冲你发起领地示威擦伤 -0.5 血，河谷竞争骤然升温！",
      "🦖 Dilophosaurus charges in a territorial threat, grazing you for -0.5 HP as valley rivalry heats up!"
    ],
    [
      "平局",
      "Tie"
    ],
    [
      "角鼻龙占优",
      "Ceratosaurus Advantage"
    ],
    [
      "异特龙占优",
      "Allosaurus Advantage"
    ],
    [
      "🌟 不可思议！你以六米角鼻龙之躯正面击倒了九米霸主异特龙！",
      "🌟 Unbelievable! As a six-meter Ceratosaurus, you brought down the nine-meter apex Allosaurus head-on!"
    ],
    [
      "喙嘴龙掠袭-0.5",
      "Rhamphorhynchus Swoop -0.5"
    ],
    [
      "🦅 暮色中喙嘴龙展开宽阔翼膜低空掠过松柏树梢，尖喙擦伤你 -0.5 血！",
      "🦅 At dusk, Rhamphorhynchus skims the conifer crowns on broad wing membranes, grazing you with its sharp beak for -0.5 HP!"
    ],
    [
      "🦕 新一群弯龙沿泛滥平原迁入河谷，补充了草食群落。",
      "🦕 A fresh herd of Camptosaurus migrates along the floodplain into the valley, replenishing the herbivore guild."
    ],
    [
      "空域俯冲-0.5",
      "Aerial Dive -0.5"
    ],
    [
      "🦅 喙嘴龙掠过松柏树梢俯冲示威，掀起的乱流擦伤你 -0.5 血！",
      "🦅 Rhamphorhynchus buzzes the conifer tops in a warning dive, its wake scraping you for -0.5 HP!"
    ],
    [
      "🦅 喙嘴龙掠过潟湖水面捕鱼，恢复 +1.5 血。",
      "🦅 Rhamphorhynchus skims the lagoon for fish, restoring +1.5 HP."
    ],
    [
      "🦅 喙嘴龙掠过潟湖水面捕鱼，恢复 +1 血。",
      "🦅 Rhamphorhynchus skims the lagoon for fish, restoring +1 HP."
    ],
    [
      "借助【早期胎盘与体内孕育】在移动中安全育成 1 代新生幼体并回复 +1 血（1 回合冷却，免疫翼龙掏窝）。",
      "Use [Early Placenta & Internal Gestation] to safely raise 1 generation on the move and restore +1 HP (1-round cooldown; immune to pterosaur nest raids)."
    ],
    [
      "不执行繁殖或迁徙，进入本回合主动操作。",
      "Skip Reproduction and Migration to proceed to your active turn."
    ],
    [
      "仅避外源",
      "External Only"
    ],
    [
      "指定一名存活猎物进行捕食结算。",
      "Choose a living prey species to hunt."
    ],
    [
      "凭借【磨楔齿】取食 6 号银杏或 8 号松柏洁净球果，稳回 1 血且不染吸虫。",
      "Use [Tribosphenic Molars] to eat clean cones from Slot 6 Ginkgo or Slot 8 Conifer for a steady +1 HP with zero fluke risk."
    ],
    [
      "浅溪捕食水虫（蹼爪泳尾）",
      "Stream Insect Foraging (Webbed Paws)"
    ],
    [
      "潜入林间浅溪捕捞水生小虫，无视干季稳定回复 1 血。",
      "Dive into forest streams for aquatic insects, steadily restoring 1 HP even in the dry season."
    ],
    [
      "锁定一名动物猎物进入伏击状态，下次对其捕食无法防御并造成更高伤害。",
      "Lock onto an animal prey for Stealth Ambush—your next strike cannot be defended and deals higher damage."
    ],
    [
      "向 1 号位永川龙发起种间竞争（体型悬殊）。",
      "Initiate Interspecific Competition against Slot 1 Yangchuanosaurus (massive size mismatch)."
    ],
    [
      "使用标准六面骰发起种间竞争；请优先与 5 号位喙嘴龙争夺空域。",
      "Initiate standard 6-sided-die Interspecific Competition; prioritize contesting airspace with Slot 5 Rhamphorhynchus."
    ],
    [
      "向 1 号位异特龙发起标准六面骰陆地种间竞争。",
      "Initiate standard 6-sided-die terrestrial Interspecific Competition against Slot 1 Allosaurus."
    ],
    [
      "向 1 号位双脊龙发起标准六面骰种间竞争。",
      "Initiate standard 6-sided-die Interspecific Competition against Slot 1 Dilophosaurus."
    ],
    [
      "浅溪捕虫+1",
      "Stream Forage +1"
    ],
    [
      "🌊 你潜入林间浅溪捕捞水生小虫，恢复 +1 血。",
      "🌊 You dive into a forest stream to catch aquatic insects, restoring +1 HP."
    ],
    [
      "🪱 雨季溪水泛涨，涉水捕虫时活跃的水媒吸虫尾蚴趁机钻入了你的体内！",
      "🪱 Monsoon runoff swells the streams—as you wade for insects, active waterborne fluke cercariae burrow into your body!"
    ],
    [
      "🦷 凭借【单一尖锐食虫齿】精细剔食，你避开了这只雨季古蝉体内的吸虫囊蚴。",
      "🦷 Picking cleanly with [Sharp Insectivorous Unicuspid Teeth], you avoid the fluke metacercariae inside this monsoon cicada."
    ],
    [
      "🪱 腹腔剧痛（-0.5 血）！雨季古蝉体内的吸虫囊蚴在你消化道内破壳钻壁并扎根脏器，体内寄生骤然加重！",
      "🪱 Sharp abdominal pain (-0.5 HP)! Fluke metacercariae from the monsoon cicada excyst in your gut, bore through the wall, and lodge in your organs—severely worsening your infection!"
    ],
    [
      "🦖 你贸然向体型悬殊的永川龙发起种间竞争，对方直接转为不可防御的捕食（你 -2 血，永川龙 +1 血）！",
      "🦖 You recklessly challenge the colossal Yangchuanosaurus—it turns the clash into an undefendable predation strike (You -2 HP, Yangchuanosaurus +1 HP)!"
    ],
    [
      "🦅 喙嘴龙在林冠角逐中节节败退，彻底撤离了这片空域！",
      "🦅 Outmatched in the canopy skirmishes, Rhamphorhynchus retreats from this airspace for good!"
    ],
    [
      "🦅 树洞草巢气味引来喙嘴龙突袭掏窝，本轮育幼功亏一篑且受创 -1 血！",
      "🦅 The scent of your grass-lined hollow draws a Rhamphorhynchus raid—this brood is lost and you take -1 HP!"
    ],
    [
      "🌤️ 季风雨停歇，林间古蝉重归洁净，但内陆干凉风正悄然逼近。",
      "🌤️ The monsoon rains subside and forest cicadas are clean once more, though dry, cool inland winds are creeping closer."
    ],
    [
      "晚侏罗世早期真兽类代表：在地面恐龙、高空翼龙与体内吸虫夹缝中延续血脉。",
      "An early Late Jurassic eutherian mammal preserving its lineage between ground dinosaurs, patrolling pterosaurs, and internal flukes."
    ],
    [
      "晚侏罗世九米级陆地霸主：【九米体型压制】（陆地竞争额外 +0.5 伤害）与 1 次【羊膜卵】补员。",
      "Nine-meter Late Jurassic terrestrial apex: [Nine-Meter Size Dominance] (+0.5 extra damage in land competition) and 1 [Amniotic Egg] recovery."
    ],
    [
      "晚侏罗世林冠空域守门员：长尾翼龙，占据松柏林冠上空的空中生态位。",
      "Late Jurassic canopy gatekeeper: a long-tailed pterosaur commanding the aerial niche above the conifer crowns."
    ],
    [
      "九米级陆地霸主踏入莫里森泛滥平原",
      "A Nine-Meter Apex Steps onto the Morrison Floodplain"
    ],
    [
      "已探索分支选项",
      "Explored Branch Choices"
    ],
    [
      "完成侏罗纪哺乳线正史黎明通关可永久记录早期真兽类奠基特征。",
      "Clear the Jurassic Mammal Line on the historical route to permanently record foundational early eutherian traits."
    ],
    [
      "完成侏罗纪恐龙线始祖鸟正史驱逐喙嘴龙通关可永久记录早期鸟类奠基特征。",
      "Clear the Jurassic Dinosaur Line as Archaeopteryx by driving off Rhamphorhynchus to permanently record foundational early avian traits."
    ],
    [
      "致密毛发与内温",
      "Dense Fur & Endothermy"
    ],
    [
      "彩蛋解锁指南",
      "Hidden Ending Guide"
    ],
    [
      "本关无失去的进化特征",
      "No Evolutionary Traits Lost This Stage"
    ],
    [
      "失去的进化特征",
      "Lost Evolutionary Traits"
    ],
    [
      "🥚 彩蛋解锁方法",
      "🥚 Hidden Ending Unlocks"
    ]
  ],
  "patterns": []
};
  Object.assign(ep.words, EXTRA.words);
  ep.compact = Object.assign(ep.compact || {}, EXTRA.compact);
  const exactSet = new Set(ep.exact.map(x => x[0]));
  for (const pair of EXTRA.exact) if (!exactSet.has(pair[0])) ep.exact.push(pair);
  const patSet = new Set(ep.patterns.map(x => x[0]));
  for (const pair of EXTRA.patterns) if (!patSet.has(pair[0])) ep.patterns.push(pair);
})();
