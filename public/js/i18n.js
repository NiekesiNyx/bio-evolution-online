// ============================================================================
// 《竞生岛》完整中英双语国际化引擎（支持 short/full 双粒度、实体翻译与语言态 CSS）
// 路径：public/js/i18n.js
// ============================================================================

(function (global) {
  "use strict";

  const LANG_STORAGE_KEY = "jingshengdao_lang_v1";
  const SUPPORTED_LANGS = ["zh-CN", "en-US"];

  const DICTS = {
    "zh-CN": {
      // ---------- 通用与顶栏 ----------
      "app.title": "竞生岛",
      "app.full_title": "竞生岛：生命编年史",
      "app.subtitle": "单机演化剧情 · 1–9 人联机桌游",
      "nav.toggle_action_collapse": "收起操作栏",
      "nav.toggle_action_expand": "展开操作栏",
      "nav.fullscreen_enter": "全屏模式",
      "nav.fullscreen_exit": "退出全屏",
      "nav.drawer_log_chat": "日志/聊天",
      "nav.drawer_eco_log": "生态日志",
      "nav.bgm_on": "音乐: 开",
      "nav.bgm_off": "音乐: 关",
      "nav.sfx_on": "音效: 开",
      "nav.sfx_off": "音效: 关",
      "nav.audio_studio": "调音试听",
      "nav.campaign": "单机剧情模式",
      "nav.tutorial": "新手导引",
      "nav.rules": "规则速查",
      "nav.leave_room": "退出房间",
      "nav.lang_switch": "EN",

      // ---------- 大厅与等待区 ----------
      "lobby.story_kicker": "演化闯关模式",
      "lobby.story_title": "生命编年史",
      "lobby.story_desc": "从寒武纪到第四纪 · 从早期脊椎动物到天空主宰或人类始祖",
      "lobby.ledger_btn": "演化日志",
      "lobby.online_title": "经典 9 人局（单人 / 联机）",
      "lobby.nickname_placeholder": "输入昵称（例如：达尔文）",
      "lobby.create_room": "创建房间（1人也可对战 8 AI）",
      "lobby.room_code_placeholder": "输入房间号（如 A7K3P9）",
      "lobby.join_room": "加入房间",
      "lobby.tutorial_basic": "开始基础教程",
      "lobby.tutorial_adv": "直达进阶教程",
      "wait.copy_link": "复制邀请链接",
      "wait.start_game": "开始演化对局",
      "wait.joined_summary": "已加入 {count} / 9 位真人",
      "wait.ai_summary": "剩余 {count} 个席位将由 AI 自动补位",
      "wait.seat_label": "席位 #{num}",
      "wait.ai_fill": "AI 补位",

      // ---------- 对局界面 ----------
      "game.round_badge": "第 {round} 回合",
      "game.waiting_sync": "等待服务器同步...",
      "game.waiting": "等待中",
      "game.collapse": "收起",
      "game.turn_vote": "残局投票",
      "game.turn_yours": "轮到你行动",
      "game.turn_other": "{name} 行动中",
      "game.turn_env": "环境演化中",
      "game.wait_response": "等待你响应",
      "game.modal_prompt_hint": "请在弹出的窗口中做出选择...",
      "game.target_prompt_default": "请点击岛屿上高亮的物种卡牌选择目标",
      "game.cancel_target": "取消选择",
      "game.era_waiting": "等待开局",
      "game.era_buffs": "受惠(+1)：{list}",
      "game.event_waiting": "等待刷新地质事件",
      "game.plague_active": "{group}瘟疫",
      "game.plague_none": "无瘟疫(R{round})",
      "game.eco_intact": "食物链完整",
      "game.prosperity_off": "生态繁荣：失效",
      "game.prosperity_progress": "生态繁荣：{cur}/3",
      "game.my_identity": "我的身份：#{num} {species}({role}) 隐藏属性：{attrs}",
      "game.my_talent": "天赋：{talent}",
      "game.status_extinct": "已灭绝",
      "game.status_withdrawn": "已撤离",
      "game.shore_north": "北岸 寄生虫",
      "game.shore_west": "西岸 食肉动物",
      "game.shore_east": "东岸 食草动物",
      "game.shore_south": "南岸 植物",

      // ---------- DLC ----------
      "dlc.badge": "DLC 扩展",
      "dlc.locked_status": "🔒 DLC",
      "dlc.modal_kicker": "扩展剧情章节 STEAM DLC",
      "dlc.modal_title": "解锁扩展章节：{name}",
      "dlc.modal_body": "寒武纪、奥陶纪与志留纪为免费本体章节；泥盆纪及后续全新地质年代剧情将作为付费 DLC 推出。购买并安装对应 DLC 后即可立即游玩。",
      "dlc.btn_store": "前往 Steam 商店查看",
      "dlc.btn_close": "暂不解锁",

      // ---------- 阵营与分类群 ----------
      "role.parasite": "寄生虫",
      "role.carnivore": "食肉动物",
      "role.herbivore": "食草动物",
      "role.plant": "植物",
      "taxon.parasite": "寄生虫",
      "taxon.plant": "植物",
      "taxon.invertebrate": "无脊椎动物",
      "taxon.vertebrate": "脊椎动物",

      // ---------- 12 种本体物种与天赋 ----------
      "species.moss": "苔藓",
      "species.fern": "蕨类植物",
      "species.gymnosperm": "裸子植物",
      "species.angiosperm": "被子植物",
      "species.mollusk": "软体动物",
      "species.annelid": "环节动物",
      "species.arthropod": "节肢动物",
      "species.amphibian": "两栖类",
      "species.reptile": "爬行类",
      "species.bird": "鸟类",
      "species.mammal": "哺乳类",
      "species.parasite": "寄生虫",
      "species.talent.moss": "免疫除西伯利亚火山外地质伤害；有其他植物时每回合-0.5；火山血量降至25%向上取整",
      "species.talent.fern": "志留/泥盆/石炭纪+1；免疫植物瘟疫",
      "species.talent.gymnosperm": "二叠/三叠纪+1；免疫休伦冰河期与卡尼期洪积",
      "species.talent.angiosperm": "种间竞争伤害翻倍；被捕食25%免伤；瘟疫伤害翻倍",
      "species.talent.mollusk": "奥陶纪+1；本回合未受伤则造贝壳抵御下回合一次伤害（无法抵御潜行伏击，贝壳保留）",
      "species.talent.annelid": "志留纪+1；被无脊椎动物捕食50%免伤（被潜行伏击时不触发）",
      "species.talent.arthropod": "寒武纪+1；免疫所有地质事件伤害",
      "species.talent.amphibian": "泥盆纪+1；捕食无脊椎动物伤害+1",
      "species.talent.reptile": "二叠纪+1；濒死(≤2)可孵化羊膜卵+3血(限1次)",
      "species.talent.bird": "侏罗纪+1；被捕食50%飞行免伤（被潜行伏击时不触发）",
      "species.talent.mammal": "白垩纪+1；捕食脊椎动物伤害+1",
      "species.talent.parasite": "每3回合可宿主转换；终宿主+0.5/-0.5，中间宿主+0.5/-1；全部宿主死则淘汰",

      // ---------- 8 项隐藏属性 ----------
      "attr.heat_tolerant": "耐热",
      "attr.cold_tolerant": "耐寒",
      "attr.hygrophilic": "喜湿",
      "attr.xerophilic": "喜干",
      "attr.high_oxygen": "适应高氧",
      "attr.low_oxygen": "适应低氧",
      "attr.r_strategy": "r策略",
      "attr.k_strategy": "K策略",

      // ---------- 9 个地质年代 ----------
      "era.cambrian": "寒武纪",
      "era.ordovician": "奥陶纪",
      "era.silurian": "志留纪",
      "era.devonian": "泥盆纪",
      "era.carboniferous": "石炭纪",
      "era.permian": "二叠纪",
      "era.triassic": "三叠纪",
      "era.jurassic": "侏罗纪",
      "era.cretaceous": "白垩纪",

      // ---------- 17 项地质事件 ----------
      "event.purple_earth": "紫色地球事件",
      "event.huronian_glaciation": "休伦冰河期",
      "event.petm": "古新世始新世极热事件",
      "event.cambrian_explosion": "寒武纪生命大爆发",
      "event.carnian_pluvial": "卡尼期洪积事件",
      "event.carboniferous_collapse": "石炭纪雨林崩溃事件",
      "event.great_oxidation": "大氧化事件",
      "event.devonian_eutrophication": "泥盆纪海洋富营养化事件",
      "event.siberian_traps": "西伯利亚火山大爆发",
      "event.asteroid_impact": "小行星坠落",
      "event.kp_extinction": "白垩纪末大灭绝",
      "event.pangaea_breakup": "盘古大陆分裂",
      "event.permian_extinction": "二叠纪末大灭绝",
      "event.ediacaran": "埃迪卡拉纪",
      "event.silurian_biodiversity": "志留纪生物多样性事件",
      "event.early_triassic_recovery": "早三叠世生物复苏事件",
      "event.gobe": "大奥陶纪生物辐射事件",

      // ---------- 进化特征（full + short） ----------
      "trait.notochord": "脊索",
      "trait.primitive_spine": "原始脊椎",
      "trait.bony_armor": "骨质甲胄",
      "trait.lateral_line": "侧线",
      "trait.primitive_jaw": "初生颌",
      "trait.secondary_jaw": "次生颌",
      "trait.secondary_jaw.short": "次生颌",
      "trait.teeth": "颌齿",
      "trait.fin_spine": "粗大前鳍棘",
      "trait.thick_armor": "骨甲再加固",
      "trait.heavy_jaw_plate": "厚重颌板",
      "trait.myelin": "髓鞘",
      "trait.nostrils": "成对鼻孔",
      "trait.electro": "电感受器",
      "trait.brain_lobe": "强化脑叶",
      "trait.paired_fins": "灵活偶鳍",
      "trait.swim_bladder": "鱼鳔",
      "trait.semicircular": "三对半规管",
      "trait.neck_joint": "颈关节雏形",
      "trait.primitive_lung": "原始肺",
      "trait.lobe_fin": "肌质肉鳍雏形",
      "trait.choana": "内鼻孔雏形",
      "trait.shoulder": "强化肩带",
      "trait.cartilage": "全身软骨化",
      "trait.tail_fin": "宽大尾鳍",
      "trait.placoid": "楯鳞",
      "trait.multi_teeth": "多排替换齿",
      "trait.spine": "脊椎",
      "trait.landing": "登陆",
      "trait.weight_bearing_limbs": "承重四肢",
      "trait.double_circulation": "双循环心脏",
      "trait.saliva_tongue": "唾液腺与肌肉舌",
      "trait.amniotic_egg": "羊膜卵",
      "trait.efficient_kidney": "高效肾脏",
      "trait.keratin_scales": "角质鳞片",
      "trait.synapsid_fenestra": "单下颞颥孔",
      "trait.diapsid_fenestra": "双颞颥孔",
      "trait.fine_heterodont": "分化齿列",
      "trait.secondary_palate": "骨质次生腭",
      "trait.burrow_whiskers": "触须与穴居",
      "trait.uric_acid_excretion": "尿酸排泄",
      "trait.proto_air_sacs": "单向气囊呼吸",
      "trait.proto_erect_gait": "轻颅直立步态",
      "trait.neural_sail": "血管背帆",
      "trait.saber_giant": "长刃犬齿",
      "trait.bony_boss": "厚颅骨盾",
      "trait.heavy_osteoderms": "皮内骨甲",
      "trait.aquatic_flippers": "划水桨肢",
      "trait.gliding_ribs": "体侧翼膜"
    },

    "en-US": {
      // ---------- Common & Header ----------
      "app.title": "Isle of Selection",
      "app.full_title": "Isle of Selection: Chronicle of Life",
      "app.subtitle": "History of Life · 1–9 Player Strategy",
      "nav.toggle_action_collapse": "Hide Actions",
      "nav.toggle_action_expand": "Actions",
      "nav.fullscreen_enter": "Fullscreen",
      "nav.fullscreen_exit": "Exit FS",
      "nav.drawer_log_chat": "Log / Chat",
      "nav.drawer_eco_log": "Eco Log",
      "nav.bgm_on": "BGM: On",
      "nav.bgm_off": "BGM: Off",
      "nav.sfx_on": "SFX: On",
      "nav.sfx_off": "SFX: Off",
      "nav.audio_studio": "Audio",
      "nav.campaign": "Story Mode",
      "nav.tutorial": "Tutorial",
      "nav.rules": "Field Guide",
      "nav.leave_room": "Leave",
      "nav.lang_switch": "中文",

      // ---------- Lobby & Waiting ----------
      "lobby.story_kicker": "EVOLUTION CAMPAIGN",
      "lobby.story_title": "Chronicle of Life",
      "lobby.story_desc": "Cambrian to Quaternary · From Early Vertebrates to Rulers of the Sky or Human Ancestors",
      "lobby.ledger_btn": "Evo Ledger",
      "lobby.online_title": "Classic 9-Player (Solo / Online)",
      "lobby.nickname_placeholder": "Enter nickname (e.g. Darwin)",
      "lobby.create_room": "Create Room (Solo vs 8 AI Ready)",
      "lobby.room_code_placeholder": "Room code (e.g. A7K3P9)",
      "lobby.join_room": "Join Room",
      "lobby.tutorial_basic": "Basic Tutorial",
      "lobby.tutorial_adv": "Advanced Tactics",
      "wait.copy_link": "Copy Invite Link",
      "wait.start_game": "Start Evolution Match",
      "wait.joined_summary": "{count} / 9 Human Players Joined",
      "wait.ai_summary": "{count} open seat(s) will be filled by AI",
      "wait.seat_label": "Seat #{num}",
      "wait.ai_fill": "AI Seat",

      // ---------- Game Board ----------
      "game.round_badge": "Round {round}",
      "game.waiting_sync": "Syncing with server...",
      "game.waiting": "Waiting",
      "game.collapse": "Hide",
      "game.turn_vote": "Endgame Vote",
      "game.turn_yours": "Your Turn",
      "game.turn_other": "{name}'s Turn",
      "game.turn_env": "Era Shift",
      "game.wait_response": "Action Needed",
      "game.modal_prompt_hint": "Choose an option in the dialog...",
      "game.target_prompt_default": "Tap a highlighted species card on the island",
      "game.cancel_target": "Cancel",
      "game.era_waiting": "Awaiting Start",
      "game.era_buffs": "Buff (+1): {list}",
      "game.event_waiting": "Awaiting Geological Event",
      "game.plague_active": "{group} Plague",
      "game.plague_none": "No Plague (R{round})",
      "game.eco_intact": "Food Web Intact",
      "game.prosperity_off": "Prosperity: Off",
      "game.prosperity_progress": "Prosperity: {cur}/3",
      "game.my_identity": "You: #{num} {species} ({role}) · Traits: {attrs}",
      "game.my_talent": "Talent: {talent}",
      "game.status_extinct": "Extinct",
      "game.status_withdrawn": "Withdrawn",
      "game.shore_north": "North · Parasite",
      "game.shore_west": "West · Carnivores",
      "game.shore_east": "East · Herbivores",
      "game.shore_south": "South · Plants",

      // ---------- DLC ----------
      "dlc.badge": "DLC Expansion",
      "dlc.locked_status": "🔒 DLC",
      "dlc.modal_kicker": "EXPANSION CHAPTER · STEAM DLC",
      "dlc.modal_title": "Unlock Expansion Chapter: {name}",
      "dlc.modal_body": "Cambrian, Ordovician, and Silurian chapters are included free in the base game. Devonian and later geological eras are available as DLC expansions on Steam.",
      "dlc.btn_store": "View on Steam Store",
      "dlc.btn_close": "Maybe Later",

      // ---------- Roles & Taxa ----------
      "role.parasite": "Parasite",
      "role.carnivore": "Carnivore",
      "role.herbivore": "Herbivore",
      "role.plant": "Plant",
      "taxon.parasite": "Parasite",
      "taxon.plant": "Plant",
      "taxon.invertebrate": "Invertebrate",
      "taxon.vertebrate": "Vertebrate",

      // ---------- 12 Base Species & Talents ----------
      "species.moss": "Moss",
      "species.fern": "Fern",
      "species.gymnosperm": "Gymnosperm",
      "species.angiosperm": "Angiosperm",
      "species.mollusk": "Mollusk",
      "species.annelid": "Annelid",
      "species.arthropod": "Arthropod",
      "species.amphibian": "Amphibian",
      "species.reptile": "Reptile",
      "species.bird": "Bird",
      "species.mammal": "Mammal",
      "species.parasite": "Parasite",
      "species.talent.moss": "Immune to geological damage except Siberian Traps; -0.5 HP/round if other plants live; Traps drops HP to 25% (rounded up).",
      "species.talent.fern": "+1 HP in Silurian/Devonian/Carboniferous; immune to Plant Plague.",
      "species.talent.gymnosperm": "+1 HP in Permian/Triassic; immune to Huronian Glaciation & Carnian Pluvial.",
      "species.talent.angiosperm": "2x competition damage; 25% dodge vs predation; 2x plague damage.",
      "species.talent.mollusk": "+1 HP in Ordovician; if unharmed this round, grows a shell blocking next hit (not Ambush).",
      "species.talent.annelid": "+1 HP in Silurian; 50% dodge vs Invertebrate predation (not Ambush).",
      "species.talent.arthropod": "+1 HP in Cambrian; immune to all geological event damage.",
      "species.talent.amphibian": "+1 HP in Devonian; +1 predation damage vs Invertebrates.",
      "species.talent.reptile": "+1 HP in Permian; at ≤2 HP, hatches Amniotic Egg for +3 HP (once).",
      "species.talent.bird": "+1 HP in Jurassic; 50% flight dodge vs predation (not Ambush).",
      "species.talent.mammal": "+1 HP in Cretaceous; +1 predation damage vs Vertebrates.",
      "species.talent.parasite": "Switches host every 3 rounds; +0.5/-0.5 definitive host, +0.5/-1 intermediate; dies if all hosts perish.",

      // ---------- 8 Attributes (short & readable) ----------
      "attr.heat_tolerant": "Heat-Tol.",
      "attr.cold_tolerant": "Cold-Tol.",
      "attr.hygrophilic": "Wet-Adapt",
      "attr.xerophilic": "Arid-Adapt",
      "attr.high_oxygen": "High-O₂",
      "attr.low_oxygen": "Low-O₂",
      "attr.r_strategy": "r-Strategy",
      "attr.k_strategy": "K-Strategy",

      // ---------- 9 Geological Eras ----------
      "era.cambrian": "Cambrian",
      "era.ordovician": "Ordovician",
      "era.silurian": "Silurian",
      "era.devonian": "Devonian",
      "era.carboniferous": "Carboniferous",
      "era.permian": "Permian",
      "era.triassic": "Triassic",
      "era.jurassic": "Jurassic",
      "era.cretaceous": "Cretaceous",

      // ---------- 17 Geological Events ----------
      "event.purple_earth": "Purple Earth",
      "event.huronian_glaciation": "Huronian Ice Age",
      "event.petm": "PETM Thermal Max",
      "event.cambrian_explosion": "Cambrian Explosion",
      "event.carnian_pluvial": "Carnian Pluvial",
      "event.carboniferous_collapse": "Rainforest Collapse",
      "event.great_oxidation": "Great Oxidation",
      "event.devonian_eutrophication": "Devonian Anoxia",
      "event.siberian_traps": "Siberian Traps",
      "event.asteroid_impact": "Asteroid Impact",
      "event.kp_extinction": "K-Pg Extinction",
      "event.pangaea_breakup": "Pangaea Breakup",
      "event.permian_extinction": "Great Dying",
      "event.ediacaran": "Ediacaran Bloom",
      "event.silurian_biodiversity": "Silurian Flora Boom",
      "event.early_triassic_recovery": "Triassic Recovery",
      "event.gobe": "Ordovician Radiation",

      // ---------- Evolutionary Traits (full + compact .short for pills/buttons!) ----------
      "trait.notochord": "Notochord",
      "trait.notochord.short": "Notochord",
      "trait.primitive_spine": "Primitive Spine",
      "trait.primitive_spine.short": "Proto-Spine",
      "trait.bony_armor": "Bony Armor",
      "trait.bony_armor.short": "Bony Armor",
      "trait.lateral_line": "Lateral Line",
      "trait.lateral_line.short": "Lateral Line",
      "trait.primitive_jaw": "Primitive Jaw",
      "trait.primitive_jaw.short": "Proto-Jaw",
      "trait.secondary_jaw": "Secondary Jaw",
      "trait.secondary_jaw.short": "Sec. Jaw",
      "trait.teeth": "Jaw Teeth",
      "trait.teeth.short": "Jaw Teeth",
      "trait.fin_spine": "Fin Spines",
      "trait.fin_spine.short": "Fin Spines",
      "trait.thick_armor": "Reinforced Armor",
      "trait.thick_armor.short": "Heavy Armor",
      "trait.heavy_jaw_plate": "Heavy Jaw Plate",
      "trait.heavy_jaw_plate.short": "Jaw Plate",
      "trait.myelin": "Myelin Sheath",
      "trait.myelin.short": "Myelin",
      "trait.nostrils": "Paired Nostrils",
      "trait.nostrils.short": "Nostrils",
      "trait.electro": "Electroreceptors",
      "trait.electro.short": "Electro-Sense",
      "trait.brain_lobe": "Enlarged Brain Lobes",
      "trait.brain_lobe.short": "Brain Lobes",
      "trait.paired_fins": "Flexible Paired Fins",
      "trait.paired_fins.short": "Paired Fins",
      "trait.swim_bladder": "Swim Bladder",
      "trait.swim_bladder.short": "Swim Bladder",
      "trait.semicircular": "Three Semicircular Canals",
      "trait.semicircular.short": "Inner Ear",
      "trait.neck_joint": "Proto-Neck Joint",
      "trait.neck_joint.short": "Proto-Neck",
      "trait.primitive_lung": "Primitive Lung",
      "trait.primitive_lung.short": "Proto-Lung",
      "trait.lobe_fin": "Proto-Lobe Fins",
      "trait.lobe_fin.short": "Lobe Fins",
      "trait.choana": "Proto-Choanae",
      "trait.choana.short": "Choanae",
      "trait.shoulder": "Reinforced Shoulder Girdle",
      "trait.shoulder.short": "Shoulder",
      "trait.cartilage": "Cartilaginous Skeleton",
      "trait.cartilage.short": "Cartilage",
      "trait.tail_fin": "Broad Caudal Fin",
      "trait.tail_fin.short": "Tail Fin",
      "trait.placoid": "Placoid Scales",
      "trait.placoid.short": "Placoid",
      "trait.multi_teeth": "Multi-Row Replacement Teeth",
      "trait.multi_teeth.short": "Multi-Teeth",
      "trait.spine": "True Spine",
      "trait.spine.short": "True Spine",
      "trait.landing": "Landfall",
      "trait.landing.short": "Landfall",
      "trait.weight_bearing_limbs": "Weight-Bearing Limbs",
      "trait.weight_bearing_limbs.short": "Sturdy Limbs",
      "trait.double_circulation": "Double-Circuit Heart",
      "trait.double_circulation.short": "Dual Heart",
      "trait.saliva_tongue": "Salivary Glands & Muscular Tongue",
      "trait.saliva_tongue.short": "Muscular Tongue",
      "trait.amniotic_egg": "Amniotic Egg",
      "trait.amniotic_egg.short": "Amniotic Egg",
      "trait.efficient_kidney": "Efficient Kidneys",
      "trait.efficient_kidney.short": "Kidneys",
      "trait.keratin_scales": "Keratinous Scales",
      "trait.keratin_scales.short": "Keratin Scales",
      "trait.synapsid_fenestra": "Synapsid Fenestra",
      "trait.synapsid_fenestra.short": "Synapsid",
      "trait.diapsid_fenestra": "Diapsid Fenestrae",
      "trait.diapsid_fenestra.short": "Diapsid",
      "trait.fine_heterodont": "Heterodont Dentition",
      "trait.fine_heterodont.short": "Heterodont",
      "trait.secondary_palate": "Bony Secondary Palate",
      "trait.secondary_palate.short": "Sec. Palate",
      "trait.burrow_whiskers": "Whiskers & Burrowing",
      "trait.burrow_whiskers.short": "Burrowing",
      "trait.uric_acid_excretion": "Uric Acid Excretion",
      "trait.uric_acid_excretion.short": "Uric Acid",
      "trait.proto_air_sacs": "Unidirectional Air Sacs",
      "trait.proto_air_sacs.short": "Air Sacs",
      "trait.proto_erect_gait": "Light Skull & Erect Gait",
      "trait.proto_erect_gait.short": "Erect Gait",
      "trait.neural_sail": "Vascularized Dorsal Sail",
      "trait.neural_sail.short": "Dorsal Sail",
      "trait.saber_giant": "Saber Canines",
      "trait.saber_giant.short": "Saber Teeth",
      "trait.bony_boss": "Pachyostotic Skull Shield",
      "trait.bony_boss.short": "Skull Shield",
      "trait.heavy_osteoderms": "Dermal Osteoderms",
      "trait.heavy_osteoderms.short": "Osteoderms",
      "trait.aquatic_flippers": "Aquatic Paddle Limbs",
      "trait.aquatic_flippers.short": "Paddle Limbs",
      "trait.gliding_ribs": "Lateral Gliding Membranes",
      "trait.gliding_ribs.short": "Glide Wings"
    }
  };

  function detectInitialLang() {
    try {
      const saved = global.localStorage && global.localStorage.getItem(LANG_STORAGE_KEY);
      if (saved && SUPPORTED_LANGS.includes(saved)) return saved;
    } catch (e) {}
    return "zh-CN";
  }

  let currentLang = detectInitialLang();
  const listeners = new Set();

  function syncHtmlLang() {
    if (typeof document !== "undefined" && document.documentElement) {
      document.documentElement.lang = currentLang;
      document.documentElement.dataset.lang = currentLang;
    }
  }

  const I18n = {
    SUPPORTED_LANGS,

    getLang() {
      return currentLang;
    },

    isEnglish() {
      return currentLang === "en-US";
    },

    setLang(lang) {
      const next = SUPPORTED_LANGS.includes(lang) ? lang : "zh-CN";
      const changed = next !== currentLang;
      currentLang = next;
      try {
        if (global.localStorage) global.localStorage.setItem(LANG_STORAGE_KEY, currentLang);
      } catch (e) {}
      syncHtmlLang();
      this.applyDom();
      if (changed) {
        listeners.forEach(fn => {
          try { fn(currentLang); } catch (e) {}
        });
      }
      return currentLang;
    },

    toggleLang() {
      return this.setLang(currentLang === "zh-CN" ? "en-US" : "zh-CN");
    },

    registerDict(lang, entries) {
      if (!lang || !entries || typeof entries !== "object") return;
      if (!DICTS[lang]) DICTS[lang] = {};
      Object.assign(DICTS[lang], entries);
    },

    hasKey(key, lang = currentLang) {
      const dict = DICTS[lang];
      return Boolean(dict && Object.prototype.hasOwnProperty.call(dict, key));
    },

    t(key, vars = null) {
      const dict = DICTS[currentLang] || DICTS["zh-CN"];
      let str = (dict && Object.prototype.hasOwnProperty.call(dict, key))
        ? dict[key]
        : (DICTS["zh-CN"][key] !== undefined ? DICTS["zh-CN"][key] : String(key));
      if (vars && typeof vars === "object") {
        str = str.replace(/\{([a-zA-Z0-9_]+)\}/g, (_, k) => (vars[k] !== undefined ? String(vars[k]) : `{${k}}`));
      }
      return str;
    },

    // 双粒度查询：按钮/胶囊/移动端优先取 `${key}.short`，防止英文过长爆框
    tShort(key, vars = null) {
      const shortKey = `${key}.short`;
      if (this.hasKey(shortKey, currentLang)) return this.t(shortKey, vars);
      return this.t(key, vars);
    },

    // 实体语义翻译辅助（自动兼容英文规范 ID 与旧版中文键名）
    role(val) {
      const id = global.GameIds ? global.GameIds.normalizeRoleId(val) : String(val || "");
      const key = `role.${id}`;
      return this.hasKey(key, currentLang) ? this.t(key) : String(val || "");
    },

    taxon(val) {
      const id = global.GameIds ? global.GameIds.normalizeTaxonId(val) : String(val || "");
      const key = `taxon.${id}`;
      return this.hasKey(key, currentLang) ? this.t(key) : String(val || "");
    },

    species(val) {
      const id = global.GameIds ? global.GameIds.normalizeSpeciesId(val) : String(val || "");
      const key = `species.${id}`;
      return this.hasKey(key, currentLang) ? this.t(key) : String(val || "");
    },

    talent(speciesVal, fallback = "") {
      const id = global.GameIds ? global.GameIds.normalizeSpeciesId(speciesVal) : String(speciesVal || "");
      const key = `species.talent.${id}`;
      return this.hasKey(key, currentLang) ? this.t(key) : String(fallback || "");
    },

    attr(val) {
      const id = global.GameIds ? global.GameIds.normalizeAttrId(val) : String(val || "");
      const key = `attr.${id}`;
      return this.hasKey(key, currentLang) ? this.t(key) : String(val || "");
    },

    era(val) {
      const id = global.GameIds ? global.GameIds.normalizeEraId(val) : String(val || "");
      const key = `era.${id}`;
      return this.hasKey(key, currentLang) ? this.t(key) : String(val || "");
    },

    event(val) {
      const id = global.GameIds ? global.GameIds.normalizeEventId(val) : String(val || "");
      const key = `event.${id}`;
      return this.hasKey(key, currentLang) ? this.t(key) : String(val || "");
    },

    plague(val) {
      const id = global.GameIds ? global.GameIds.normalizeTaxonId(val) : String(val || "");
      const key = `taxon.${id}`;
      return this.hasKey(key, currentLang) ? this.t(key) : String(val || "");
    },

    trait(idOrName, opts = null) {
      const raw = String(idOrName || "");
      const key = `trait.${raw}`;
      if (opts && opts.short) {
        return this.hasKey(`${key}.short`, currentLang)
          ? this.t(`${key}.short`)
          : (this.hasKey(key, currentLang) ? this.t(key) : raw);
      }
      return this.hasKey(key, currentLang) ? this.t(key) : raw;
    },

    applyDom(root = typeof document !== "undefined" ? document : null) {
      syncHtmlLang();
      if (typeof document !== "undefined" && this.hasKey("app.full_title")) {
        document.title = this.t("app.full_title");
      }
      if (!root || typeof root.querySelectorAll !== "function") return;
      root.querySelectorAll("[data-i18n]").forEach(el => {
        const key = el.getAttribute("data-i18n");
        if (key) el.textContent = this.t(key);
      });
      root.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
        const key = el.getAttribute("data-i18n-placeholder");
        if (key) el.setAttribute("placeholder", this.t(key));
      });
      root.querySelectorAll("[data-i18n-title]").forEach(el => {
        const key = el.getAttribute("data-i18n-title");
        if (key) el.setAttribute("title", this.t(key));
      });
      root.querySelectorAll("[data-i18n-aria]").forEach(el => {
        const key = el.getAttribute("data-i18n-aria");
        if (key) el.setAttribute("aria-label", this.t(key));
      });
    },

    onChange(fn) {
      if (typeof fn === "function") listeners.add(fn);
      return () => listeners.delete(fn);
    }
  };

  syncHtmlLang();
  global.I18n = I18n;
})(window);
