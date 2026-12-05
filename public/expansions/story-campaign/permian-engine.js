// ============================================================================
// 《竞生岛》单机剧情战役 第六关（双分支）：二叠纪 状态机与大厅/日志/作弊插件
// 路径：public/expansions/story-campaign/permian-engine.js
// ============================================================================

(function (global) {
  "use strict";

  const Shared = global.StoryCampaignShared;
  const StoryCampaign = global.StoryCampaign;
  const synLevel = global.PERMIAN_SYNAPSID_LEVEL;
  const sauLevel = global.PERMIAN_SAUROPSID_LEVEL;
  if (!Shared || !StoryCampaign || !synLevel || !sauLevel) return;

  const {
    AI_CARNIVORE_MS,
    AI_PARASITE_RESULT_MS,
    saveLedger,
    getChapterLedger,
    copyRunState,
    safeSound,
    warmArt,
    buildSceneHtml,
    buildScienceBoxHtml
  } = Shared;

  const CP_ORDER = ["cp_discard1", "cp_discard2", "cp_discard3"];
  const CP_LABELS = {
    cp_discard1: "回到第一次演化权衡",
    cp_discard2: "回到第二次演化权衡",
    cp_discard3: "回到第三次演化权衡"
  };

  // 全战役各关卡“失去的进化特征”映射表（供演化日志在“继承的进化特征”下方展示）
  const CHAPTER_LOST_TRAITS = {
    cambrian: [],
    ordovician: ["脊索"],
    silurian: ["骨质甲胄", "粗大前鳍棘"],
    devonian: ["侧线", "灵活偶鳍", "鱼鳔"],
    carboniferous: [],
    permian_synapsid: ["血管背帆", "长刃犬齿", "厚颅骨盾"],
    permian_sauropsid: ["皮内骨甲", "划水桨肢", "体侧翼膜"]
  };
  // 全战役七个章节的观察笔记与彩蛋解锁指南（逐条对应各关演化日志）
  const CHAPTER_EGG_GUIDES = {
    cambrian: [
      { title: "初生小鱼不怕虾", how: "第 1 回合主动向食草邻居发起种间竞争消耗血线，导致第 2 回合被奇虾偷袭出局。" },
      { title: "上门送餐服务", how: "主动向奇虾/全齿虫提议共生，或在第 9 回合接受全齿虫的兼性互利共生邀请。" },
      { title: "浊流中的泥塑标本", how: "第 4 回合海底浊流来袭时血量过低（或未及时冲出泥流），被浊流直接冲击至死。" },
      { title: "被蠕虫吸干的胖小鱼", how: "种群繁盛吸引原始寄生蠕虫转换宿主锁定你后，长期不做「自我清洁」最终被吸血至死。" },
      { title: "滑得过小咬，滑不过伏击", how: "第 2 回合末选择【增厚胶质外膜】，在后续奇虾或全齿虫捕食突袭中血量归零。" },
      { title: "地盘没抢过三叶虫", how: "第 5 回合末选择【底栖钻沙习性】或与底栖邻居竞争摩擦耗损，最终血量归零。" }
    ],
    ordovician: [
      { title: "激进的战争狂魔", how: "在前 3 回合（第 4 回合礁盘突袭前）提前对其他食草动物发起种间竞争，最终率先出局。" },
      { title: "站着挨打的鱼", how: "第 2 回合房角石向你扑击时，故意不点击防御硬吃伤害。" },
      { title: "帮霸主渡过难关", how: "存活到第 13 回合结束，但未能清空其他食草动物并饿死房角石。" },
      { title: "冰海里的鱼干标本", how: "第 8 回合晚奥陶世大冰期降临瞬间血量不足，被首波寒潮冲击带走。" },
      { title: "钻孔海稚虫的长期饭票", how: "被钻孔海稚虫锁定寄生后未能及时做「自我清洁」，最终被吸血至死。" },
      { title: "玉石俱焚，先碎的是自己", how: "残血状态下遭到捕食时强行选择「绝地反击」，被反震扣血直接带走。" },
      { title: "背棘虽尖，终究怕锤", how: "第 2 回合末选择【棘刺软骨棘突】，在第 4 回合礁盘硬扛或后续正面重击中血量归零。" },
      { title: "看得见微藻，看不见背后", how: "第 5 回合末选择【大眼眶弱光视觉】（无侧线预警），在后续掠食者突袭中血量归零。" }
    ],
    silurian: [
      { title: "远视主义进化路线", how: "第 10 回合末终极三选一中，选择即死彩蛋【C. 原始肺+肌质肉鳍雏形】。" },
      { title: "高速巡航却难熬饥荒", how: "第 10 回合末终极三选一中，选择【A. 全身软骨化+多排替换齿】分支后最终出局。" },
      { title: "脑子够用，就是手慢半拍", how: "第 7 回合末神经与感官跃迁中，选择【B. 电感受器与强化脑叶】（未选【髓鞘】）后最终出局。" },
      { title: "路径依赖的代价", how: "第 10 回合末断舍离时舍不得放弃【骨质甲胄】或【粗大前鳍棘】，最终出局。" },
      { title: "寻衅滋事犯", how: "前 10 回合未加固骨甲时，连续三次主动向海洋霸主发起「种间竞争」，激怒对方被持续反击致死。" },
      { title: "神技在手，到死不用", how: "第 10 回合末成功觉醒【潜行伏击】后，直到死亡都一次没有使用过【潜行伏击】。" },
      { title: "K策略掠食者的饥荒", how: "在 4 回合繁殖冷却期间连续两回合未能成功捕食，最终因饥饿掉血致死。" },
      { title: "平庸地活着", how: "撑满 22 回合存活，但未同时完成「淘汰食肉竞争对手」和「击穿 2 种不同超级食草动物防线」。" },
      { title: "重甲坦克的黄昏", how: "第 4 回合末第一次演化抉择中，选择【A. 骨甲再加固与厚重颌板】（即使最终出局也会记录）。" },
      { title: "自废武功：扔掉吃饭家伙", how: "第 10 回合末断舍离时，面对“逆天而行”警告仍选择「头铁到底」舍弃【初生颌】或【颌齿】。" },
      { title: "抽掉自己的主心骨", how: "第 10 回合末断舍离时，面对“逆天而行”警告仍选择「头铁到底」舍弃【原始脊椎】。" },
      { title: "刚装上的光纤说剪就剪", how: "第 10 回合末断舍离时，舍弃【髓鞘】或（头铁到底）舍弃【侧线】。" },
      { title: "背着沉重鱼刺去潜行", how: "第 10 回合末断舍离时舍弃了【骨质甲胄】，但留下【粗大前鳍棘】没有舍弃。" },
      { title: "又想穿重甲，又想当鲨鱼", how: "第 4 回合选择【骨甲再加固】，第 10 回合又选择【全身软骨化】，最终在构型冲突中出局。" },
      { title: "光有下巴没长牙", how: "第 4 回合选【骨甲再加固】、第 7 回合选【电感受器】（无颌齿），最终在后期出局。" },
      { title: "角管虫的移动血包", how: "被角管虫锁定寄生后未做「自我清洁」，最终被吸血至死。" },
      { title: "倒在长吻麒麟鱼的铁蹄下", how: "第 9 回合长吻麒麟鱼登场后，在与它的种间竞争交锋中血量归零。" }
    ],
    devonian: [
      { title: "古生代原味水煮鱼", how: "第 1 次生境迁徙三选一中，选择即死彩蛋【B. 海底火山热泉】。" },
      { title: "泥盆纪食土养生家", how: "第 2 次水体与渗透压适应三选一中，选择即死彩蛋【C. 狂吞河底咸泥与贝壳碎渣补盐】。" },
      { title: "泥盆纪憋气冠军", how: "第 3 次呼吸与氧气利用三选一中，选择即死彩蛋【A. 紧闭鳃盖，靠肌肉无氧酵解硬憋过黑潮】。" },
      { title: "睡美鱼", how: "第 4 次寻找食物出路三选一中，选择即死彩蛋【B. 降低代谢并钻泥结茧休眠】。" },
      { title: "回马枪", how: "第 1 次抉择选择【A. 近海珊瑚浅滩】后，在后续外海邓氏鱼礁盘外缘袭扰中血量归零。" },
      { title: "水肿患者", how: "第 2 次抉择选择【A. 血液保尿素与直肠腺排盐】（未选【高效肾脏】）后，因慢性低渗水肿消耗致死。" },
      { title: "无氧黑水的窒息陷阱", how: "第 3 次抉择选择【C. 血红蛋白高亲和力变异与鳃丝密血管网】（未选【原始肺】）后，在凯尔瓦塞缺氧黑潮中耗尽血量。" },
      { title: "在水里溺死的鱼", how: "第 4 次抉择选择【A. 强化尾鳍推进与流线型躯干】（未选强化偶鳍）后，在汉根贝格退水泥滩上扑空或失水致死。" },
      { title: "以卵击石", how: "第一阶段海洋中，主动向盾皮鱼霸主邓氏鱼发起「种间竞争」。" },
      { title: "铡刀颌板下的亡魂", how: "第一阶段海洋中未能稳住血线或防住邓氏鱼的捕食与潜行伏击，血量归零。" },
      { title: "寄生吸虫的移动餐车", how: "被泥盆纪寄生吸虫或淡水寄生甲壳类锁定寄生后未能及时做「自我清洁」，最终被吸血致死。" },
      { title: "折戟浅水霸主之争", how: "在近海浅滩或淡水河口与裂口鲨、河口棘鱼的正面「种间竞争」交锋中血量归零。" },
      { title: "和海纳鱼抢饭碗", how: "向巨型肉鳍鱼霸主海纳鱼发起「种间竞争」并在角力中落败（或触发交锋记录）。" },
      { title: "慢了一步的河口休整", how: "进入新水域后连续 5 回合仍未能把血量稳住至安全线以上，错失休整窗口。" },
      { title: "吃绝户的代价", how: "场上所有食草动物被清空且持续 3 回合未能恢复，触发食物链崩溃连带出局。" },
      { title: "挑食的肉鳍鱼", how: "连续两回合未能成功捕食，最终因饥饿扣血致死。" },
      { title: "站在岸边却忘了捕猎", how: "拖到第 28 回合上限仍未完成淘汰海纳鱼与捕食两种陆生节肢动物的终局目标。" }
    ],
    carboniferous: [
      { title: "石炭纪浣熊", how: "第 1 次消化系统三选一中，选择即死彩蛋【B. 抓到虫子叼回水塘泡软】。" },
      { title: "骆驼式的生存智慧", how: "第 2 次皮肤系统三选一中，选择即死彩蛋【C. 把大量的水提前囤积在体内】。" },
      { title: "省电关机", how: "第 3 次循环系统三选一中，选择即死彩蛋【A. 平时心脏停跳以省电节能】。" },
      { title: "在肠子里孕育胎儿", how: "第 4 次生殖系统三选一中，选择即死彩蛋【B. 跳过蛋壳，直接在体内孕育幼崽】。" },
      { title: "风干标本", how: "前期煤林阶段拒绝与任何植物建立互利共生，独自承受持续蒸腾干涸致死。" },
      { title: "煤层葬礼", how: "与【鳞木】或【芦木】建立「专性互利共生」（而非兼性），在第 11 回合雨林崩溃时连带出局。" },
      { title: "牢不可破的联盟", how: "与植物结盟后未能及时清除节肢动物，导致盟友植物在雨林崩溃前提前被吃光倒下。" },
      { title: "雨林重击", how: "第 9 回合收到气候异象预警后未及时拉高血线，被第 10–11 回合雨林崩溃与盟友倒下连环带走。" },
      { title: "石炭纪干噎冠军", how: "第 1 次消化系统抉择选择【A. 演化厚重碾碎齿板】后，在后续捕食干粉呛咳扣血中血量归零。" },
      { title: "原味叫花蜥", how: "第 2 次皮肤系统抉择选择【B. 分泌高黏度多糖锁水膜】后，在旱原沙风结尘失水或干旱冲击中血量归零。" },
      { title: "同步崩溃", how: "第 3 次循环系统抉择选择【B. 动脉串联多座辅助肌泵】后，在血流节律内耗中血量归零。" },
      { title: "守不住的胶质卵", how: "第 4 次生殖系统抉择选择【A. 改为地下深穴潮泥产卵与穴居】后，拖至第 28 回合未能完成两次成功繁殖。" },
      { title: "寄生螨的移动血包", how: "被石炭纪寄生螨锁定吸血后未能及时做「自我清洁」，最终被吸血拿走最后一击。" },
      { title: "倒在泥塘霸主的宽颌下", how: "在与普莫诺蝎或大型离片椎类的正面「种间竞争」交锋中耗尽血线出局。" },
      { title: "熬不过旱原季风", how: "撑过煤林倒塌后，在第 12 回合起的石炭纪雨林崩溃干旱冲击中血量归零。" },
      { title: "荒原饿殍", how: "连续两回合未能成功捕食，最终因饥饿扣血致死。" },
      { title: "吃绝户的代价", how: "场上所有食草动物被清空且持续 3 回合未能恢复，触发食物链崩溃连带淘汰。" },
      { title: "慢了一步的旱原决战", how: "熬到第 28 回合上限仍未同时完成两次旱地繁殖与淘汰大型离片椎类。" }
    ],
    permian_synapsid: [
      { title: "剑齿帅不过三秒", how: "在三次演化权衡后仍保留【长刃犬齿】，演化为狼蜥兽并在二叠纪末大灭绝中耗尽血量。" },
      { title: "自带太阳能板", how: "放弃【长刃犬齿】但保留【血管背帆】，演化为异齿龙并在二叠纪末大灭绝中耗尽血量。" },
      { title: "重甲剑齿的黄昏", how: "同时保留【长刃犬齿】与【厚颅骨盾】演化为雷塞兽，并在二叠纪末大灭绝中耗尽血量。" },
      { title: "骨冠折于焦土", how: "同时保留【血管背帆】与【厚颅骨盾】演化为冠鳄兽，并在二叠纪末大灭绝中耗尽血量。" },
      { title: "长吻帆影消散", how: "保留【血管背帆】与【长刃犬齿】（或三强全留）演化为赛氏龙，并在二叠纪末大灭绝中耗尽血量。" },
      { title: "头铁是真的铁", how: "放弃【血管背帆】与【长刃犬齿】但保留【厚颅骨盾】，演化为安蒂欧兽并在二叠纪末大灭绝中耗尽血量。" },
      { title: "差点就差那么一点", how: "在第 10 回合前未凑齐全部 6 项特征（或未完成全部三次演化权衡）便在第 18 回合及以后耗尽血量。" },
      { title: "贪多嚼不烂", how: "在第 10、14 或 19 回合的构型过载（代谢透支、热应激或繁衍储备枯竭）扣血中血量归零或被压至 1 点及以下。" },
      { title: "硬碰硬的教训", how: "在 1 号位对手（尤其是第 11 回合登场的狼蜥兽）的种间竞争中被打至血量归零。" },
      { title: "饿到怀疑人生", how: "连续两回合未能成功进食，触发饥饿扣血（或因饥饿血量归零）。" },
      { title: "竭泽而渔的代价", how: "将场上所有食草动物清空并持续满 3 回合，触发食物链崩溃连带淘汰。" },
      { title: "光顾着活忘了生娃", how: "以原犬鳄龙形态存活至第 28 回合结束，但未在第 21 至 28 回合完成 2 次繁殖（或食草已全灭）。" },
      { title: "头铁非要单挑大哥", how: "主动向 1 号位食肉对手发起「种间竞争」并因此损血，且在该局最终以任意方式死亡。" },
      { title: "荒原减肥冠军", how: "推进至第 10 回合时，既未淘汰 1 号位对手，累计成功捕食次数也少于 4 次。" },
      { title: "倒在黎明前的灰烬里", how: "已正确演化为原犬鳄龙，但在第 21 至 28 回合的西伯利亚暗色岩与大灭绝持续损耗中血量归零。" }
    ],
    permian_sauropsid: [
      { title: "行走的滚烫铁锅", how: "放弃【划水桨肢】但保留【皮内骨甲】，演化为盾甲龙并在二叠纪末大灭绝中耗尽血量。" },
      { title: "下水一时爽", how: "在三次演化权衡后仍保留【划水桨肢】，演化为中龙并在二叠纪末大灭绝中耗尽血量。" },
      { title: "沉入毒湖的压载石", how: "同时保留【皮内骨甲】与【划水桨肢】演化为霍瓦蜥，并在二叠纪末大灭绝中耗尽血量。" },
      { title: "林冠尽毁无枝可依", how: "同时保留【皮内骨甲】与【体侧翼膜】演化为魏格替蜥，并在二叠纪末大灭绝中耗尽血量。" },
      { title: "武装过载的刺角坦克", how: "保留【划水桨肢】与【体侧翼膜】（或三强全留）演化为埃尔金龙，并在二叠纪末大灭绝中耗尽血量。" },
      { title: "风太大我飞不动", how: "放弃【皮内骨甲】与【划水桨肢】但保留【体侧翼膜】，演化为空尾蜥并在二叠纪末大灭绝中耗尽血量。" },
      { title: "差点就差那么一点", how: "在第 10 回合前未凑齐全部 6 项特征（或未完成全部三次演化权衡）便在第 18 回合及以后耗尽血量。" },
      { title: "贪多嚼不烂", how: "在第 10、14 或 19 回合的构型过载（代谢透支、热应激或繁衍储备枯竭）扣血中血量归零或被压至 1 点及以下。" },
      { title: "硬碰硬的教训", how: "在 1 号位对手（尤其是第 11 回合登场的狼蜥兽）的种间竞争中被打至血量归零。" },
      { title: "饿到怀疑人生", how: "连续两回合未能成功进食，触发饥饿扣血（或因饥饿血量归零）。" },
      { title: "竭泽而渔的代价", how: "将场上所有食草动物清空并持续满 3 回合，触发食物链崩溃连带淘汰。" },
      { title: "光顾着活忘了生娃", how: "以古鳄形态存活至第 28 回合结束，但未在第 21 至 28 回合完成 2 次繁殖（或食草已全灭）。" },
      { title: "头铁非要单挑大哥", how: "主动向 1 号位食肉对手发起「种间竞争」并因此损血，且在该局最终以任意方式死亡。" },
      { title: "荒原减肥冠军", how: "推进至第 10 回合时，既未淘汰 1 号位对手，累计成功捕食次数也少于 4 次。" },
      { title: "倒在黎明前的灰烬里", how: "已正确演化为古鳄，但在第 21 至 28 回合的西伯利亚暗色岩与大灭绝持续损耗中血量归零。" }
    ]
  };

  // 12 项二叠纪新增进化特征专属独立 SVG 图标
  const ICON_SAIL = `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M5 18 Q18 1 31 18 Z" fill="#b45309" stroke="#fde68a" stroke-width="1.2"/><path d="M12 17V9M18 17V5M24 17V9" stroke="#fef3c7" stroke-width="1.1"/></svg>`;
  const ICON_HETERODONT = `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M5 10h26" stroke="#fde68a" stroke-width="1.5"/><path d="M8 10l2 5 2-5M15 10l2 7 2-7M22 10l3 4 3-4" fill="#fef3c7" stroke="#92400e" stroke-width="0.9"/></svg>`;
  const ICON_SABER = `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M9 4c1 6 3 11 5 15 1-5 1-10 0-15zM21 4c1 6 3 11 5 15 1-5 1-10 0-15z" fill="#fef9c3" stroke="#b45309" stroke-width="1.1"/></svg>`;
  const ICON_PALATE = `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M5 12h26" stroke="#fde68a" stroke-width="2.2" stroke-linecap="round"/><path d="M8 7c6-2 14-2 20 0" fill="none" stroke="#7dd3fc" stroke-width="1.4" stroke-dasharray="3 2"/><path d="M9 16c5 2 13 2 18 0" fill="none" stroke="#fca5a5" stroke-width="1.4"/></svg>`;
  const ICON_SHIELD = `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M18 3l11 4v6c0 4-5 6.5-11 8-6-1.5-11-4-11-8V7z" fill="#78716c" stroke="#fde68a" stroke-width="1.3"/><path d="M18 5v14" stroke="#d6d3d1" stroke-width="1"/></svg>`;
  const ICON_BURROW = `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M4 18c4-9 10-13 14-13s10 4 14 13" fill="#44403c" stroke="#d6d3d1" stroke-width="1.2"/><path d="M12 18c1-5 4-7 6-7s5 2 6 7" fill="#0c0a09"/><path d="M6 11l5 1M6 14l5 0M30 11l-5 1M30 14l-5 0" stroke="#fde68a" stroke-width="1"/></svg>`;
  const ICON_OSTEODERM = `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><polygon points="10,6 16,11 10,16 4,11" fill="#a8a29e" stroke="#fde68a" stroke-width="1"/><polygon points="20,4 27,11 20,18 13,11" fill="#78716c" stroke="#fde68a" stroke-width="1"/><polygon points="29,7 34,11 29,15 24,11" fill="#a8a29e" stroke="#fde68a" stroke-width="1"/></svg>`;
  const ICON_URIC = `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><polygon points="18,3 24,11 18,19 12,11" fill="#fef3c7" stroke="#f59e0b" stroke-width="1.2"/><circle cx="9" cy="14" r="2.2" fill="#fde68a"/><circle cx="27" cy="14" r="2.2" fill="#fde68a"/></svg>`;
  const ICON_FLIPPER = `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M5 14c7-8 18-9 26-2-6 5-16 6-26 2z" fill="#0d9488" stroke="#99f6e4" stroke-width="1.2"/><path d="M14 11l10-1M13 14l11 0" stroke="#ccfbf1" stroke-width="1"/></svg>`;
  const ICON_GAIT = `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M11 4l4 8-3 7M21 4l4 8-3 7" fill="none" stroke="#fde68a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 19h8M18 19h8" stroke="#f59e0b" stroke-width="1.4" stroke-linecap="round"/></svg>`;
  const ICON_GLIDE = `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M18 5L4 15c5 1 10 0 14-3 4 3 9 4 14 3L18 5z" fill="#d97706" fill-opacity="0.8" stroke="#fef3c7" stroke-width="1.2"/><path d="M18 5v12" stroke="#fef3c7" stroke-width="1.3"/></svg>`;
  const ICON_AIRSAC = `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><circle cx="13" cy="11" r="5" fill="#0284c7" fill-opacity="0.55" stroke="#7dd3fc" stroke-width="1.2"/><circle cx="23" cy="11" r="5" fill="#0284c7" fill-opacity="0.55" stroke="#7dd3fc" stroke-width="1.2"/><path d="M10 11h16m-3-3l3 3-3 3" fill="none" stroke="#e0f2fe" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  const SYN_TRAIT_ICONS = {
    "血管背帆": ICON_SAIL, neural_sail: ICON_SAIL,
    "分化齿列": ICON_HETERODONT, fine_heterodont: ICON_HETERODONT,
    "长刃犬齿": ICON_SABER, saber_giant: ICON_SABER,
    "骨质次生腭": ICON_PALATE, secondary_palate: ICON_PALATE,
    "厚颅骨盾": ICON_SHIELD, bony_boss: ICON_SHIELD,
    "触须与穴居": ICON_BURROW, burrow_whiskers: ICON_BURROW
  };
  const SAU_TRAIT_ICONS = {
    "皮内骨甲": ICON_OSTEODERM, heavy_osteoderms: ICON_OSTEODERM,
    "尿酸排泄": ICON_URIC, uric_acid_excretion: ICON_URIC,
    "划水桨肢": ICON_FLIPPER, aquatic_flippers: ICON_FLIPPER,
    "轻颅直立步态": ICON_GAIT, proto_erect_gait: ICON_GAIT,
    "体侧翼膜": ICON_GLIDE, gliding_ribs: ICON_GLIDE,
    "单向气囊呼吸": ICON_AIRSAC, proto_air_sacs: ICON_AIRSAC
  };

  // 二叠纪全物种开场与入场介绍专属进化特征（各两项）
  const PERM_CALLOUT_TRAITS = {
    "二叠纪硬蜱": ["倒钩刺吸口器", "革质抗旱背盾"],
    "二叠纪古螨": ["螯肢刺吸口器", "四对攀附钩足"],
    "蛇齿龙": ["深窄长颌骨", "均质尖锐锥齿"],
    "古窗龙": ["单下颞颥孔", "羊膜卵生殖"],
    "狼蜥兽": ["弧形长刃犬齿", "半直立强健四肢"],
    "异齿龙": ["神经棘血管背帆", "异型分化尖齿"],
    "安蒂欧兽": ["厚实骨质颅顶", "粗壮承重躯干"],
    "原犬鳄龙": ["骨质次生腭", "吻部触须与微毛"],
    "基龙": ["横突植食背帆", "宽大桶状消化腔"],
    "二齿兽": ["角质啃咬喙", "一对下弯上犬齿"],
    "原始直翅目": ["强健跳跃后足", "咀嚼式口器"],
    "二叠纪荒原甲虫": ["厚实革质鞘翅", "节水封闭气门"],
    "舌羊齿": ["舌状网脉叶片", "耐旱木质枝干"],
    "沃尔茨杉": ["蜡质鳞片针叶", "抗旱球果结构"],
    "低矮耐旱灌丛": ["深扎耐旱根系", "贴地低耗株型"],
    "杨氏蜥": ["上下双颞颥孔", "轻盈敏捷骨骼"],
    "盾甲龙": ["全身皮内骨甲", "宽阔骨质颊突"],
    "中龙": ["细长滤食长吻", "划水桨状四肢"],
    "空尾蜥": ["体侧骨棒翼膜", "林冠攀爬利爪"],
    "古鳄": ["槽生锋利尖齿", "轻量化直立潜能"]
  };

  const PERM_BAR_ICONS = {
    synapsid: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M5 15c1-4 4-8 10-9.5 4.5-1 10-1 14 1.5 2 1.3 2.8 4 2.5 7-.3 2.2-2.2 3-5.5 3H9.5c-2.8 0-4.8-.6-4.5-2z" fill="#e7d7b8" stroke="#92400e" stroke-width="1.2"/><circle cx="14.2" cy="10.2" r="2.6" fill="#1c1917"/><ellipse cx="24.2" cy="12.6" rx="3.4" ry="2.2" fill="#1c1917" stroke="#f59e0b" stroke-width="1"/></svg>`,
    sauropsid: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M5 15c1-4 4-8 10-9.5 4.5-1 10-1 14 1.5 2 1.3 2.8 4 2.5 7-.3 2.2-2.2 3-5.5 3H9.5c-2.8 0-4.8-.6-4.5-2z" fill="#e7d7b8" stroke="#92400e" stroke-width="1.2"/><circle cx="14.2" cy="10.4" r="2.5" fill="#1c1917"/><ellipse cx="23.8" cy="7.8" rx="2.9" ry="1.35" fill="#1c1917"/><ellipse cx="24.4" cy="13.3" rx="3.1" ry="1.65" fill="#1c1917"/></svg>`,
    volcano: `<svg class="sc-jaw-icon" viewBox="0 0 36 22" aria-hidden="true"><path d="M4 19l9-12h10l9 12z" fill="#57534e" stroke="#f97316" stroke-width="1.2"/><path d="M14 7c1-3 3-4 4-4s3 1 4 4" fill="none" stroke="#fb923c" stroke-width="1.6" stroke-linecap="round"/></svg>`
  };

  function isPlant(p) {
    return global.GameIds ? global.GameIds.isPlant(p) : p?.roleId === "plant";
  }
  function isHerbivore(p) {
    return global.GameIds ? global.GameIds.isHerbivore(p) : p?.roleId === "herbivore";
  }

  function permOrderBadge(p) {
    if (p.isSelf) return "第 2 顺位 你（玩家）";
    if (global.GameIds ? global.GameIds.isParasite(p) : p.roleId === "parasite") return "第 1 顺位 寄生虫";
    if (global.GameIds ? global.GameIds.isCarnivore(p) : p.roleId === "carnivore") return "第 2 顺位 食肉动物";
    if (global.GameIds ? global.GameIds.isHerbivore(p) : p.roleId === "herbivore") return "第 3 顺位 食草动物";
    return "第 4 顺位 植物";
  }

  function permHydrateRosterFields(game, level) {
    if (!game || !Array.isArray(game.players) || !level || !Array.isArray(level.roster)) return;
    level.roster.forEach((spec, idx) => {
      const p = game.players[idx];
      if (!p) return;
      if (spec.roleId) p.roleId = spec.roleId;
      if (spec.size) p.size = spec.size;
      if (spec.tall !== undefined) p.tall = spec.tall;
      if (spec.maxPlantHp) p.maxPlantHp = spec.maxPlantHp;
      if (spec.finalHostId !== undefined && p.finalHostId == null) p.finalHostId = spec.finalHostId;
    });
  }

  function shuffleArray(arr) {
    const out = [...arr];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  function clampVal(v, lo, hi) {
    return Math.max(lo, Math.min(hi, Math.round(v * 10) / 10));
  }

  function getLevelByChapterId(chapterId) {
    return chapterId === "permian_sauropsid" ? sauLevel : synLevel;
  }

  function ensurePermBgm() {
    if (global.Sound && typeof global.Sound.setBgmTrack === "function" && global.Sound.currentTrackKey !== "permian") {
      global.Sound.setBgmTrack("permian", { fromGesture: true });
    }
  }

  function warmPermAssets(level, portraits) {
    if (typeof warmArt !== "function") return;
    if (level && level.art) {
      Object.values(level.art).forEach(url => {
        if (typeof url === "string" && url) warmArt(url);
      });
    }
    if (portraits) {
      Object.values(portraits).forEach(url => {
        if (typeof url === "string" && url) warmArt(url);
      });
    }
    if (global.Sound && typeof global.Sound.preloadBgm === "function") {
      global.Sound.preloadBgm("permian");
    }
  }

  function isBranchUnlocked(ledger, branchKey) {
    const carbCh = getChapterLedger(ledger, "carboniferous");
    if (!carbCh) return false;
    const choices = Array.isArray(carbCh.choices) ? carbCh.choices : [];
    if (carbCh.branch === branchKey) return true;
    if (choices.includes(`branch:${branchKey}`)) return true;
    return false;
  }

  function injectPermStyleOnce() {
    if (typeof document === "undefined" || !document.head || document.getElementById("sc-perm-style")) return;
    const style = document.createElement("style");
    style.id = "sc-perm-style";
    style.textContent = `
      .sc-perm-branch-row { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; list-style: none; padding: 0; margin: 0; }
      @media (max-width: 520px) { .sc-perm-branch-row { grid-template-columns: 1fr; } }
      .sc-perm-branch-row > .sc-perm-branch-cell { min-width: 0; }
      .sc-perm-branch-row .sc-lobby-chapter { height: 100%; padding: 10px 12px; }
      .sc-lobby-chapter--branch-locked { opacity: 0.62; filter: grayscale(0.35); border-style: dashed !important; }
      .sc-collection-lost-traits { margin-top: 10px; padding-top: 10px; border-top: 1px dashed rgba(255, 255, 255, 0.12); }
      .sc-lost-trait-pill { opacity: 0.78; border-color: rgba(244, 63, 94, 0.35) !important; background: rgba(136, 19, 55, 0.25) !important; color: #fecdd3 !important; }
      .sc-perm-oil-volcano .sc-oil-fx-glint { background: linear-gradient(120deg, transparent 15%, rgba(239, 68, 68, 0.36) 50%, transparent 85%); }
      .sc-perm-oil-dying .sc-oil-fx-glint { background: linear-gradient(120deg, transparent 15%, rgba(161, 98, 7, 0.34) 50%, transparent 85%); }
      .sc-perm-oil-dawn .sc-oil-fx-glint { background: linear-gradient(120deg, transparent 15%, rgba(251, 191, 36, 0.38) 50%, transparent 85%); }
      .sc-perm-oil-morph .sc-oil-fx-glint { background: linear-gradient(120deg, transparent 15%, rgba(217, 119, 6, 0.32) 50%, transparent 85%); }
      .sc-perm-body-crisis { filter: sepia(0.14) contrast(1.03); }
      .sc-perm-hurt-flash { position: fixed; inset: 0; pointer-events: none; z-index: 98; background: radial-gradient(circle at center, rgba(220,38,38,0.08), rgba(185,28,28,0.42)); animation: scPermHurtFlash 0.85s ease-out forwards; }
      @keyframes scPermHurtFlash { 0% { opacity: 0; } 22% { opacity: 1; } 100% { opacity: 0; } }
      .sc-ledger-notes-heading { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; }
      .sc-egg-guide-btn { margin-left: auto; padding: 3px 9px; border-radius: 8px; border: 1px solid rgba(251, 191, 36, 0.42); background: rgba(120, 53, 15, 0.28); color: #fde68a; font-size: 11px; font-weight: 600; cursor: pointer; transition: background 0.16s, border-color 0.16s; }
      .sc-egg-guide-btn:hover { background: rgba(180, 83, 9, 0.42); border-color: rgba(251, 191, 36, 0.72); }
      .sc-egg-guide-modal { max-width: 620px; width: min(92vw, 620px); max-height: 82vh; display: flex; flex-direction: column; }
      .sc-egg-guide-list { overflow-y: auto; margin-top: 12px; display: flex; flex-direction: column; gap: 8px; padding-right: 4px; }
      .sc-egg-guide-item { padding: 9px 11px; border-radius: 10px; border: 1px solid rgba(255, 255, 255, 0.1); background: rgba(15, 23, 42, 0.55); }
      .sc-egg-guide-item.is-unlocked { border-color: rgba(52, 211, 153, 0.35); background: rgba(6, 78, 59, 0.24); }
      .sc-egg-guide-item-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 13px; color: #fef3c7; font-weight: 600; }
      .sc-egg-guide-badge { font-size: 11px; padding: 1px 7px; border-radius: 999px; font-weight: 500; }
      .sc-egg-guide-badge.is-done { background: rgba(16, 185, 129, 0.22); color: #6ee7b7; }
      .sc-egg-guide-badge.is-todo { background: rgba(148, 163, 184, 0.18); color: #cbd5e1; }
      .sc-egg-guide-how { margin-top: 4px; font-size: 12px; color: #d6e4e1; line-height: 1.55; }
      #sc-cinema-overlay .sc-cinema-stage { max-height: 100vh; max-height: 100dvh; }
    `;
    document.head.appendChild(style);
  }

  function clearPermFxOverlays() {
    if (typeof document === "undefined" || !document.querySelectorAll) return;
    document.querySelectorAll(".sc-perm-oil-fx").forEach(el => el.remove());
  }

  function setPermBodyTone(toneClass) {
    if (typeof document === "undefined" || !document.body) return;
    ["sc-perm-body-arid", "sc-perm-body-crisis"].forEach(c => document.body.classList.remove(c));
    if (toneClass) document.body.classList.add(toneClass);
  }

  function recordPermNote(engine, chapterId, noteId) {
    const ch = getChapterLedger(engine.ledger, chapterId);
    if (!ch.notes.includes(noteId)) {
      ch.notes.push(noteId);
      saveLedger(engine.ledger);
    }
  }

  function recordPermChoice(engine, chapterId, choiceId) {
    const ch = getChapterLedger(engine.ledger, chapterId);
    if (!ch.choices.includes(choiceId)) {
      ch.choices.push(choiceId);
      saveLedger(engine.ledger);
    }
  }

  function savePermCheckpoint(engine, key, roundNum, label) {
    if (!engine.checkpoints) engine.checkpoints = {};
    engine.checkpoints[key] = {
      key,
      roundNum,
      label,
      game: JSON.parse(JSON.stringify(engine.game)),
      runState: copyRunState(engine.runState)
    };
  }

  function pruneLaterCheckpoints(engine, key) {
    if (!engine.checkpoints) return;
    const idx = CP_ORDER.indexOf(key);
    if (idx < 0) return;
    for (let i = idx + 1; i < CP_ORDER.length; i++) {
      delete engine.checkpoints[CP_ORDER[i]];
    }
  }

  function cloneSlotSpec(slotPlayer, spec) {
    slotPlayer.name = spec.name;
    slotPlayer.species = spec.species;
    slotPlayer.emoji = spec.emoji || slotPlayer.emoji;
    slotPlayer.role = spec.role || slotPlayer.role;
    slotPlayer.roleId = spec.roleId || slotPlayer.roleId;
    slotPlayer.taxonomicGroup = spec.taxonomicGroup || slotPlayer.taxonomicGroup;
    slotPlayer.hp = spec.hp;
    if (spec.maxPlantHp) slotPlayer.maxPlantHp = spec.maxPlantHp;
    if (spec.size) slotPlayer.size = spec.size;
    if (spec.tall !== undefined) slotPlayer.tall = spec.tall;
    slotPlayer.alive = true;
    slotPlayer.deathRound = null;
    slotPlayer.exitLabel = null;
    slotPlayer.talent = spec.talent || "";
    slotPlayer.attributes = spec.attributes ? [...spec.attributes] : [];
    slotPlayer.fedThisRound = false;
    slotPlayer.roundsSinceFed = 0;
  }

  // --------------------------------------------------------------------------
  // 零侵入增强 1：大厅二叠纪双分支锁定检查 + 双列并排显示
  // --------------------------------------------------------------------------
  if (!StoryCampaign._permLobbyPatched && typeof StoryCampaign._refreshLobbyChapters === "function") {
    const origRefresh = StoryCampaign._refreshLobbyChapters;
    StoryCampaign._permLobbyPatched = true;
    StoryCampaign._refreshLobbyChapters = function () {
      origRefresh.call(this);
      if (typeof document === "undefined") return;
      injectPermStyleOnce();
      const list = document.getElementById("sc-lobby-chapters");
      if (!list) return;

      const synBtn = document.getElementById("btn-start-permian_synapsid-story");
      const sauBtn = document.getElementById("btn-start-permian_sauropsid-story");
      if (!synBtn || !sauBtn) return;

      const synLi = synBtn.closest("li");
      const sauLi = sauBtn.closest("li");
      if (!synLi || !sauLi) return;

      const synUnlocked = isBranchUnlocked(this.ledger, "synapsid");
      const sauUnlocked = isBranchUnlocked(this.ledger, "sauropsid");

      const applyLock = (btn, unlocked, branchName) => {
        if (unlocked) {
          btn.classList.remove("sc-lobby-chapter--branch-locked");
          return;
        }
        btn.classList.add("sc-lobby-chapter--branch-locked");
        const statusEl = btn.querySelector(".sc-lobby-chapter-status");
        if (statusEl) statusEl.textContent = "🔒 待解锁";
        const clone = btn.cloneNode(true);
        btn.parentNode.replaceChild(clone, btn);
        clone.addEventListener("click", () => {
          safeSound("click");
          this._ensureDomScaffold();
          this._showCinemaHtml(`
            <div class="sc-cinema-stage">
              ${buildSceneHtml("perm_pangaea")}
              <div class="sc-cinema-body">
                <div class="text-[11px] tracking-[0.14em] text-amber-300">分支剧情尚未解锁</div>
                <h2 class="text-lg sm:text-xl text-[#fff5dd] font-serif-title mt-1">需先在石炭纪选择${escapeHtml(branchName)}</h2>
                <p class="mt-2.5 text-xs sm:text-sm text-[#e6f0ed] leading-relaxed">通关第五关石炭纪并在终局永久分叉存档点选择${escapeHtml(branchName)}后，本分支将自动解锁。你可以随时通过石炭纪分叉点体验两条平行演化路线。</p>
              </div>
              <div class="sc-cinema-footer flex items-center justify-end">
                <button type="button" id="sc-perm-lock-ok" class="sc-lobby-btn-primary px-5 py-2 rounded-xl text-sm">知道了</button>
              </div>
            </div>
          `);
          const ok = document.getElementById("sc-perm-lock-ok");
          if (ok) ok.onclick = () => { safeSound("click"); this._hideCinema(); };
        });
      };

      applyLock(synBtn, synUnlocked, "合弓纲路线");
      applyLock(sauBtn, sauUnlocked, "蜥形纲路线");

      const rowLi = document.createElement("li");
      rowLi.className = "sc-perm-branch-row";
      const cellA = document.createElement("div");
      cellA.className = "sc-perm-branch-cell";
      const cellB = document.createElement("div");
      cellB.className = "sc-perm-branch-cell";
      cellA.appendChild(synLi.firstElementChild);
      cellB.appendChild(sauLi.firstElementChild);
      rowLi.appendChild(cellA);
      rowLi.appendChild(cellB);
      synLi.parentNode.insertBefore(rowLi, synLi);
      synLi.remove();
      sauLi.remove();
    };
  }

  // --------------------------------------------------------------------------
  // 零侵入增强 2：演化作弊手册追加二叠纪双分支攻略与模拟胜率
  // --------------------------------------------------------------------------
  if (!StoryCampaign._permCheatPatched && typeof StoryCampaign._getCheatGuideChapters === "function") {
    const origCheat = StoryCampaign._getCheatGuideChapters;
    StoryCampaign._permCheatPatched = true;
    StoryCampaign._getCheatGuideChapters = function () {
      const baseList = origCheat.call(this) || [];
      if (baseList.some(c => c.id === "permian_synapsid")) return baseList;
      return [
        ...baseList,
        {
          id: "permian_synapsid",
          era: "二叠纪 · 299–252 Ma",
          title: "第六关：二叠纪荒原 · 合弓纲线",
          choices: [
            { q: "三次演化权衡（第 10、15、20 回合）", a: "在三次强制放弃中，依次放弃【血管背帆】、【长刃犬齿】与【厚颅骨盾】（顺序不限），最终只保留【分化齿列】、【骨质次生腭】与【触须与穴居】，演化定型为小型犬齿兽原犬鳄龙。" }
          ],
          strategy: "前期（第 1 至 9 回合）：以常规捕食与繁殖稳住血线即可，累计捕食或淘汰早二叠世对手以解锁三档结构；潜行伏击可作为可选续航手段，并非必需。\n中期（第 10 至 20 回合）：遭遇负荷过载与狼蜥兽施压时，果断放弃三项特化构型，留住三项底层特征。\n后期（第 21 至 28 回合）：大灭绝每回合持续掉血，交替使用繁殖（加两血）与常规捕食即可稳步维生（必要时配合潜行伏击或【羊膜卵】孵化），切勿将最后一只荒原甲虫吃绝种，完成两次灾变期繁殖即可通关。",
          simRate: "模拟引擎胜率参考：精准舍弃三项特化特征 + 稳健捕食繁殖并活用【羊膜卵】孵化，通关胜率约 90%；全程不使用潜行伏击与孵化也能达到约 75% 的胜率；保留任意特化特征胜率均为 0%。"
        },
        {
          id: "permian_sauropsid",
          era: "二叠纪 · 299–252 Ma",
          title: "第六关：二叠纪荒原 · 蜥形纲线",
          choices: [
            { q: "三次演化权衡（第 10、15、20 回合）", a: "在三次强制放弃中，依次放弃【皮内骨甲】、【划水桨肢】与【体侧翼膜】（顺序不限），最终只保留【尿酸排泄】、【轻颅直立步态】与【单向气囊呼吸】，演化定型为早期主龙形类古鳄。" }
          ],
          strategy: "前期（第 1 至 9 回合）：以常规捕食与繁殖稳步发育即可解锁全部三档结构，潜行伏击并非必需。\n中期（第 10 至 20 回合）：在三次负荷过载后依次舍弃绑定于重甲、水域与林冠的三项特化构型，留住应对低氧与极旱的三项底层特征。\n后期（第 21 至 28 回合）：大灭绝期交替使用繁殖与常规捕食即可稳健续航，保住最后一只荒原甲虫不断链，完成两次灾变期繁殖并在危急时活用【羊膜卵】孵化即可通关。",
          simRate: "模拟引擎胜率参考：精准舍弃三项特化特征 + 稳健捕食繁殖并活用【羊膜卵】孵化，通关胜率约 90%–95%；全程不使用潜行伏击与孵化也能达到约 80% 的胜率；保留任意特化特征胜率均为 0%。"
        }
      ];
    };
  }

  // --------------------------------------------------------------------------
  // 零侵入增强 3：演化日志“继承的进化特征”下方追加“失去的进化特征”
  // --------------------------------------------------------------------------
  if (!StoryCampaign._permLedgerPatched && typeof StoryCampaign._renderLedger === "function") {
    const origRenderLedger = StoryCampaign._renderLedger;
    StoryCampaign._permLedgerPatched = true;
    StoryCampaign._renderLedger = function (chapterId, status, toolsOpen) {
      origRenderLedger.call(this, chapterId, status, toolsOpen);
      if (typeof document === "undefined") return;
      injectPermStyleOnce();
      const recordEl = document.getElementById("sc-collection-record");
      if (!recordEl) return;
      const traitsBox = recordEl.querySelector(".sc-collection-traits");
      if (!traitsBox || recordEl.querySelector(".sc-collection-lost-traits")) return;

      const ch = Shared.getChapter(chapterId) || Shared.getChapter("cambrian");
      const cid = ch ? ch.id : chapterId;
      const archive = ch && typeof ch.readArchive === "function" ? ch.readArchive(this.ledger) : {};
      const cleared = Boolean(archive.cleared);
      const attempts = Number(archive.attempts || 0);
      const lostList = CHAPTER_LOST_TRAITS[cid] || [];

      const lostDiv = document.createElement("div");
      lostDiv.className = "sc-collection-traits sc-collection-lost-traits";
      let pillsHtml = "";
      if (cleared) {
        pillsHtml = lostList.length
          ? lostList.map(name => `<span class="sc-card-trait-pill sc-lost-trait-pill">${escapeHtml(name)}</span>`).join(" ")
          : `<span class="text-xs text-slate-400">本关无失去的进化特征</span>`;
      } else if (attempts > 0) {
        pillsHtml = `<span class="sc-card-trait-pill sc-trait-locked" aria-label="未解锁">🔒</span>`;
      } else {
        pillsHtml = "";
      }
      lostDiv.innerHTML = `<h4>失去的进化特征</h4>${pillsHtml}`;
      traitsBox.insertAdjacentElement("afterend", lostDiv);

      // 在每个“XXX观察笔记”标题旁追加彩蛋解锁方法小框（点击后 3 秒倒计时方可继续）
      const notesHeading = recordEl.querySelector(".sc-ledger-notes-heading");
      const guideItems = CHAPTER_EGG_GUIDES[cid] || [];
      if (notesHeading && guideItems.length && !notesHeading.querySelector(".sc-egg-guide-btn")) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "sc-egg-guide-btn";
        btn.textContent = "🥚 彩蛋解锁方法";
        btn.title = "查看本关全部彩蛋与观察笔记的解锁方式";
        const chapterTitle = (ch && ch.level && ch.level.chapterName) ? ch.level.chapterName : "本关";
        const unlockedTitles = new Set((archive.notes || []).filter(n => n.unlocked).map(n => n.title));
        btn.onclick = () => {
          safeSound("click");
          openEggGuideWarning(chapterTitle, guideItems, unlockedTitles);
        };
        notesHeading.appendChild(btn);
      }
    };
  }

  function openEggGuideWarning(chapterTitle, guideItems, unlockedTitles) {
    const existing = document.getElementById("sc-egg-warn-backdrop");
    if (existing) existing.remove();
    const wrap = document.createElement("div");
    wrap.id = "sc-egg-warn-backdrop";
    wrap.className = "sc-mini-notice-backdrop";
    wrap.innerHTML = `
      <div class="sc-mini-notice-card" role="dialog" aria-modal="true" aria-labelledby="sc-egg-warn-title">
        <div class="text-[11px] tracking-[0.12em] text-amber-300">彩蛋解锁指南</div>
        <h3 id="sc-egg-warn-title" class="text-base text-[#fbf4e4] font-serif-title mt-1">查看「${escapeHtml(chapterTitle)}」彩蛋解锁方法前请稍候</h3>
        <p class="mt-2.5 text-xs sm:text-sm text-[#dfe9e6] leading-relaxed">这里收录了本关全部观察笔记与隐藏彩蛋的触发条件。亲自试错、意外撞出意料之外的死法也是探索演化史的乐趣之一，请确认是否继续查看。</p>
        <div class="mt-4 flex items-center justify-end gap-2">
          <button type="button" id="sc-egg-warn-cancel" class="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 text-xs sm:text-sm transition">暂不查看</button>
          <button type="button" id="sc-egg-warn-ok" disabled class="sc-lobby-btn-primary px-4 py-1.5 rounded-xl text-xs sm:text-sm opacity-45 cursor-not-allowed">下一步（3s）</button>
        </div>
      </div>
    `;
    document.body.appendChild(wrap);
    let left = 3;
    const okBtn = document.getElementById("sc-egg-warn-ok");
    const timer = setInterval(() => {
      left -= 1;
      if (left > 0) {
        if (okBtn) okBtn.textContent = `下一步（${left}s）`;
      } else {
        clearInterval(timer);
        if (okBtn) {
          okBtn.disabled = false;
          okBtn.classList.remove("opacity-45", "cursor-not-allowed");
          okBtn.textContent = "下一步";
        }
      }
    }, 1000);
    const cleanup = () => { clearInterval(timer); wrap.remove(); };
    document.getElementById("sc-egg-warn-cancel").onclick = () => { safeSound("click"); cleanup(); };
    wrap.onclick = (e) => { if (e.target === wrap) { safeSound("click"); cleanup(); } };
    okBtn.onclick = () => {
      if (okBtn.disabled) return;
      safeSound("click");
      cleanup();
      openEggGuideListModal(chapterTitle, guideItems, unlockedTitles);
    };
  }

  function openEggGuideListModal(chapterTitle, guideItems, unlockedTitles) {
    const existing = document.getElementById("sc-egg-list-backdrop");
    if (existing) existing.remove();
    const wrap = document.createElement("div");
    wrap.id = "sc-egg-list-backdrop";
    wrap.className = "sc-mini-notice-backdrop";
    wrap.innerHTML = `
      <div class="sc-mini-notice-card sc-egg-guide-modal" role="dialog" aria-modal="true" aria-labelledby="sc-egg-list-title">
        <div class="flex items-start justify-between gap-3">
          <div>
            <div class="text-[11px] tracking-[0.12em] text-amber-300">彩蛋解锁指南</div>
            <h3 id="sc-egg-list-title" class="text-base sm:text-lg text-[#fbf4e4] font-serif-title mt-0.5">${escapeHtml(chapterTitle)} 全部彩蛋解锁方法（共 ${guideItems.length} 项）</h3>
          </div>
          <button type="button" id="sc-egg-list-close-x" class="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 text-xs transition" aria-label="关闭">✕</button>
        </div>
        <div class="sc-egg-guide-list">
          ${guideItems.map((item, idx) => {
            const done = unlockedTitles.has(item.title);
            return `
              <div class="sc-egg-guide-item ${done ? "is-unlocked" : ""}">
                <div class="sc-egg-guide-item-head">
                  <span>${idx + 1}. ${escapeHtml(item.title)}</span>
                  <span class="sc-egg-guide-badge ${done ? "is-done" : "is-todo"}">${done ? "已解锁" : "未解锁"}</span>
                </div>
                <div class="sc-egg-guide-how">解锁方法：${escapeHtml(item.how)}</div>
              </div>
            `;
          }).join("")}
        </div>
        <div class="mt-4 flex items-center justify-end">
          <button type="button" id="sc-egg-list-close" class="sc-lobby-btn-primary px-5 py-1.5 rounded-xl text-xs sm:text-sm">关闭</button>
        </div>
      </div>
    `;
    document.body.appendChild(wrap);
    const close = () => { safeSound("click"); wrap.remove(); };
    document.getElementById("sc-egg-list-close").onclick = close;
    document.getElementById("sc-egg-list-close-x").onclick = close;
    wrap.onclick = (e) => { if (e.target === wrap) close(); };
  }

  // --------------------------------------------------------------------------
  // 挂载二叠纪双分支共用状态机方法到 StoryCampaign
  // --------------------------------------------------------------------------
  Object.assign(StoryCampaign, {
    _permGetChapterId() {
      return (this.activeChapter && this.activeChapter.id) || this.chapterId || "permian_synapsid";
    },

    // 严格遵守《游戏规则》：所有非植物角色血量上限始终为 6
    _permApplyHp(p, delta) {
      if (!p || !p.alive) return;
      if (isPlant(p)) {
        const cap = p.maxPlantHp || 9;
        p.hp = clampVal(p.hp + delta, 0, cap);
        return;
      }
      p.hp = clampVal(p.hp + delta, 0, 6);
    },

    _permRemoveTarget(target, exitLabel = "已淘汰") {
      if (!target || !target.alive) return;
      target.alive = false;
      target.hp = 0;
      target.deathRound = this.game.roundNum;
      target.exitLabel = exitLabel;
    },

    async _permPlayFx(styleClass, imgUrl, kicker, title, sub, durationMs = 2300) {
      if (typeof document === "undefined" || !document.body || !document.createElement) return;
      injectPermStyleOnce();
      clearPermFxOverlays();
      safeSound(styleClass.includes("volcano") || styleClass.includes("dying") ? "event" : "heal");
      if (styleClass.includes("volcano") || styleClass.includes("dying")) this._shakeBoard();
      const fx = document.createElement("div");
      fx.className = `sc-oil-fx-layer sc-perm-oil-fx ${styleClass}`;
      fx.setAttribute("aria-hidden", "true");
      fx.innerHTML = `
        <div class="sc-oil-fx-backdrop"></div>
        <div class="sc-oil-fx-frame">
          <img class="sc-oil-fx-img sc-oil-fx-zoom-impact" src="${imgUrl}" alt="" decoding="async">
          <div class="sc-oil-fx-glint"></div>
          <div class="sc-oil-fx-vignette"></div>
        </div>
        <div class="sc-oil-fx-plaque">
          <div class="sc-oil-fx-kicker">${escapeHtml(kicker)}</div>
          <div class="sc-oil-fx-title">${escapeHtml(title)}</div>
          <div class="sc-oil-fx-sub">${escapeHtml(sub)}</div>
        </div>
      `;
      (document.getElementById("landscape-shell") || document.body).appendChild(fx);
      await this._sleep(durationMs);
      fx.remove();
    },

    _permShowScienceModal(cfg) {
      return new Promise(resolve => {
        if (typeof document === "undefined" || !document.getElementById) {
          resolve();
          return;
        }
        safeSound("event");
        this._showCinemaHtml(`
          <div class="sc-cinema-stage">
            ${buildSceneHtml(cfg.scene || "perm_pangaea")}
            <div class="sc-cinema-body">
              <div class="text-[11px] tracking-[0.14em] text-amber-300">${escapeHtml(cfg.kicker || "")}</div>
              <h2 class="text-lg sm:text-xl text-[#fff5dd] font-serif-title mt-1">${escapeHtml(cfg.title || "")}</h2>
              <p class="mt-2 text-xs sm:text-sm text-[#e6f0ed] leading-relaxed whitespace-pre-line">${escapeHtml(cfg.body || "")}</p>
              ${cfg.scienceBody ? `
                <div class="mt-3 p-2.5 rounded-xl bg-emerald-950/50 border border-emerald-400/35">
                  <div class="text-xs text-emerald-300">🔬 ${escapeHtml(cfg.scienceTitle || "生物学背景")}</div>
                  <p class="text-xs text-[#d6ebe2] mt-1 leading-relaxed whitespace-pre-line">${escapeHtml(cfg.scienceBody)}</p>
                </div>
              ` : ""}
            </div>
            <div class="sc-cinema-footer flex items-center justify-end gap-2 flex-wrap">
              ${cfg.showLedgerBtn ? `<button type="button" id="sc-perm-sci-ledger" class="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sky-100 text-xs sm:text-sm transition">查看演化日志</button>` : ""}
              <button type="button" id="sc-perm-sci-ok" class="sc-lobby-btn-primary px-5 py-2 rounded-xl text-sm">${escapeHtml(cfg.btnText || "继续")}</button>
            </div>
          </div>
        `);
        const ledgerBtn = document.getElementById("sc-perm-sci-ledger");
        if (ledgerBtn) {
          ledgerBtn.onclick = () => {
            safeSound("click");
            this._hideCinema();
            resolve("ledger");
          };
        }
        const btn = document.getElementById("sc-perm-sci-ok");
        if (btn) {
          btn.onclick = () => {
            safeSound("click");
            this._hideCinema();
            resolve("ok");
          };
        } else {
          resolve("ok");
        }
      });
    },

    _permShowDiscardModal(cfg, traitKeys, level) {
      return new Promise(resolve => {
        const shuffled = shuffleArray(traitKeys);
        safeSound("event");
        this._showCinemaHtml(`
          <div class="sc-cinema-stage">
            ${buildSceneHtml("perm_pangaea")}
            <div class="sc-cinema-body">
              <div class="text-[11px] tracking-[0.14em] text-amber-300">${escapeHtml(cfg.kicker || "")}</div>
              <h2 class="text-lg sm:text-xl text-[#fff5dd] font-serif-title mt-1">${escapeHtml(cfg.title || "")}</h2>
              <p class="mt-2 text-xs sm:text-sm text-[#e6f0ed] leading-relaxed whitespace-pre-line">${escapeHtml(cfg.body || "")}</p>
              <div class="mt-3 grid grid-cols-1 gap-2">
                ${shuffled.map(k => {
                  const opt = level.discardOptionCopy[k];
                  return `
                    <button type="button" class="sc-milestone-option text-left" data-perm-discard="${escapeHtml(k)}">
                      <div class="sc-choice-title-gold">${escapeHtml(opt.label)}</div>
                      <div class="text-[11px] text-slate-300 mt-0.5 leading-snug">${escapeHtml(opt.sub)}</div>
                    </button>
                  `;
                }).join("")}
              </div>
            </div>
          </div>
        `);
        document.querySelectorAll("[data-perm-discard]").forEach(btn => {
          btn.onclick = () => {
            safeSound("click");
            this._hideCinema();
            resolve(btn.dataset.permDiscard);
          };
        });
      });
    },

    _permSyncPlayerTraits(level) {
      const me = this.game.players[level.playerPid];
      const rs = this.runState;
      const baseTraits = level.roster[level.playerPid].traits || [];
      const gifted = [];
      for (const key of ["S1", "B1", "S2", "B2", "S3", "B3"]) {
        if (rs.permTraits.has(key)) {
          const def = level.giftTraits[key];
          gifted.push({ id: def.id, name: def.name, desc: def.desc });
        }
      }
      me.traits = [...baseTraits, ...gifted];
    },

    async _permMaybeHatch(level) {
      const me = this.game.players[level.playerPid];
      const rs = this.runState;
      if (!me || !me.alive || rs.permHatchUsed || me.hp <= 0 || me.hp > 2) return;
      const choice = await this._waitPrompt({
        pid: me.pid,
        kind: "modal",
        title: "触发【羊膜卵】濒死孵化",
        desc: "你的血量已降至两点及以下，是否立刻发动【羊膜卵】孵化回复三点血量（全场限一次）？",
        options: [
          { value: "hatch_yes", label: "发动孵化（血量加三）", primary: true },
          { value: "hatch_no", label: "暂不发动" }
        ]
      });
      this.game.myPrompt = null;
      if (!this.active) return;
      const pick = choice && typeof choice === "object" ? (choice.value || choice.actionType || choice.type) : choice;
      if (pick === "hatch_yes") {
        rs.permHatchUsed = true;
        this._permApplyHp(me, 3);
        if (typeof this._emitAction === "function") this._emitAction(me.pid, me.pid, "heal", "cross", "孵化 +3", "hatch");
        this._addLog(`🥚 你发动了【羊膜卵】孵化，血量回复至 ${fmtHp(me.hp)}！`, "heal");
        this._pushState(false);
      }
    },

    async _permPlayOverloadHit(level, dmg, badgeText, logText, failTag) {
      const me = this.game.players[level.playerPid];
      if (!me || !me.alive || dmg <= 0) return;
      if (typeof document !== "undefined" && document.body && document.createElement) {
        injectPermStyleOnce();
        const flash = document.createElement("div");
        flash.className = "sc-perm-hurt-flash";
        flash.setAttribute("aria-hidden", "true");
        document.body.appendChild(flash);
        setTimeout(() => { if (flash.parentNode) flash.remove(); }, 900);
      }
      if (typeof this._shakeBoard === "function") this._shakeBoard();
      if (typeof this._emitAction === "function") this._emitAction(me.pid, me.pid, "attack", "dmg", badgeText, "predation");
      await this._permHurtPlayer(level, dmg, logText, failTag);
      if (failTag && me.hp <= 1) {
        this.runState.permLastFailTag = failTag;
        recordPermNote(this, this._permGetChapterId(), failTag);
      }
      this._pushState(false);
      await this._sleep(1250);
    },

    async _permHurtPlayer(level, dmg, logText, failTag = null) {
      const me = this.game.players[level.playerPid];
      if (!me || !me.alive || dmg <= 0) return;
      this._permApplyHp(me, -dmg);
      if (logText) this._addLog(logText, "danger");
      this._pushState(false);
      if (me.hp <= 0) {
        me.alive = false;
        me.deathRound = this.game.roundNum;
        me.exitLabel = "已崩溃";
        if (failTag) { this.runState.permLastFailTag = failTag; recordPermNote(this, this._permGetChapterId(), failTag); }
        return;
      }
      await this._permMaybeHatch(level);
    },

    _permTriggerFailure(level, failureType) {
      if (!this.active) return;
      const rs = this.runState;
      const chId = this._permGetChapterId();
      const noteTitle = (id, fallback) => {
        const hit = (level.archiveNotes || []).find(n => n.id === id);
        return hit ? hit.title : fallback;
      };
      if (rs.permCompetedRivalHurt) recordPermNote(this, chId, "obsessed_rival_death");
      // 一局结束后，将该局中误弃的底层特征（B1/B2/B3）记入演化记录（0~3/3，无固定顺序）
      if (rs.permDiscardHistory) {
        Object.values(rs.permDiscardHistory).forEach(k => {
          if (["B1", "B2", "B3"].includes(k)) recordPermChoice(this, chId, `wrong_${k}`);
        });
      }

      if (failureType === "ecologicalCollapse") {
        recordPermNote(this, chId, "eco_collapse");
        this._showFailureScreen({ ...level.deathReasons.ecologicalCollapse, title: noteTitle("eco_collapse", level.deathReasons.ecologicalCollapse.title) }, { permDiscardLevel: rs.permDiscardsDone });
        return;
      }
      if (failureType === "missedFireGoal") {
        recordPermNote(this, chId, "missed_fire_goal");
        this._showFailureScreen({ ...level.deathReasons.missedFireGoal, title: noteTitle("missed_fire_goal", level.deathReasons.missedFireGoal.title) }, { permDiscardLevel: rs.permDiscardsDone });
        return;
      }
      if (failureType === "earlyCombatDeath" && this.game.roundNum < 18) {
        const primaryNote = rs.permLastFailTag || (rs.permCompetedRivalHurt ? "obsessed_rival_death" : "starve_hit");
        recordPermNote(this, chId, primaryNote);
        this._showFailureScreen({ ...level.deathReasons.earlyCombatDeath, title: noteTitle(primaryNote, level.deathReasons.earlyCombatDeath.title) }, { permDiscardLevel: rs.permDiscardsDone });
        return;
      }

      const ext = level.sharedExtinction;
      const formId = rs.permFormId || (chId === "permian_synapsid" ? "archaeothyris" : "youngina");
      const epitaph = ext.epitaphs[formId] || ext.epitaphs[chId === "permian_synapsid" ? "incomplete_therapsid" : "incomplete_diapsid"];
      let finalNoteId = "form_incomplete";
      if (rs.permIsFireKeeper) finalNoteId = "siberian_fail";
      else if (!rs.permM3 || (rs.permDiscardsDone || 0) < 3) finalNoteId = "form_incomplete";
      else if (formId === "inostrancevia") finalNoteId = "form_inostrancevia";
      else if (formId === "dimetrodon") finalNoteId = "form_dimetrodon";
      else if (formId === "anteosaurus") finalNoteId = "form_anteosaurus";
      else if (formId === "rubidgea") finalNoteId = "form_rubidgea";
      else if (formId === "estemmenosuchus") finalNoteId = "form_estemmenosuchus";
      else if (formId === "secodontosaurus") finalNoteId = "form_secodontosaurus";
      else if (formId === "scutosaurus") finalNoteId = "form_scutosaurus";
      else if (formId === "mesosaurus") finalNoteId = "form_mesosaurus";
      else if (formId === "coelurosauravus") finalNoteId = "form_coelurosauravus";
      else if (formId === "hovasaurus") finalNoteId = "form_hovasaurus";
      else if (formId === "weigeltisaurus") finalNoteId = "form_weigeltisaurus";
      else if (formId === "elginia") finalNoteId = "form_elginia";
      recordPermNote(this, chId, finalNoteId);

      const isWrongTraitDeath = !rs.permIsFireKeeper;
      this._showFailureScreen({
        kicker: ext.kicker,
        title: noteTitle(finalNoteId, ext.title),
        body: isWrongTraitDeath ? `${ext.bodyPrefix}\n${epitaph}\n${ext.directionHint}` : `${ext.bodyPrefix}\n${epitaph}`,
        scienceTitle: ext.scienceTitle,
        scienceBody: ext.scienceBody
      }, { permDiscardLevel: rs.permDiscardsDone });
    },

    // 严格错峰赠技：最早 R3 / R6 / R9，且每回合最多触发 1 档，绝不连弹
    async _permCheckMilestones(level, roundNum) {
      const rs = this.runState;
      const me = this.game.players[level.playerPid];
      if (!me || !me.alive || roundNum > 10) return;

      if (!rs.permM1 && roundNum >= 3 && (rs.permTotalFeeds >= 2 || rs.permKills >= 1)) {
        rs.permM1 = true;
        rs.permTraits.add("S1");
        rs.permTraits.add("B1");
        this._permSyncPlayerTraits(level);
        this._addLog(`✨ 生态优势初显！获得【${level.giftTraits.S1.name}】与【${level.giftTraits.B1.name}】。`, "heal");
        this._pushState(true);
        await this._sleep(950);
        if (!this.active) return;
        await this._permShowScienceModal({ ...level.milestones.m1, scene: "perm_pangaea" });
        return;
      }
      if (!rs.permM2 && rs.permM1 && roundNum >= 6 && (rs.permTotalFeeds >= 3 || rs.permKills >= 1)) {
        rs.permM2 = true;
        rs.permTraits.add("S2");
        rs.permTraits.add("B2");
        this._permSyncPlayerTraits(level);
        this._addLog(`✨ 捕猎优势确立！获得【${level.giftTraits.S2.name}】与【${level.giftTraits.B2.name}】。`, "heal");
        this._pushState(true);
        await this._sleep(950);
        if (!this.active) return;
        await this._permShowScienceModal({ ...level.milestones.m2, scene: "perm_pangaea" });
        return;
      }
      if (!rs.permM3 && rs.permM2 && roundNum >= 8 && (rs.permKills >= 1 || rs.permTotalFeeds >= 4)) {
        rs.permM3 = true;
        rs.permTraits.add("S3");
        rs.permTraits.add("B3");
        this._permSyncPlayerTraits(level);
        this._addLog(`✨ 主导优势确立！获得【${level.giftTraits.S3.name}】与【${level.giftTraits.B3.name}】。`, "heal");
        this._pushState(true);
        await this._sleep(950);
        if (!this.active) return;
        await this._permShowScienceModal({ ...level.milestones.m3, scene: "perm_pangaea" });
      }
    },

    async _permApplyFormMorph(level, isFinalStage) {
      const rs = this.runState;
      const chId = this._permGetChapterId();
      const me = this.game.players[level.playerPid];
      const isSyn = chId === "permian_synapsid";
      const hasS1 = rs.permTraits.has("S1");
      const hasS2 = rs.permTraits.has("S2");
      const hasS3 = rs.permTraits.has("S3");
      const hasAllB = rs.permTraits.has("B1") && rs.permTraits.has("B2") && rs.permTraits.has("B3");

      let nextForm = rs.permFormId;
      let nextName = me.name;

      if (isFinalStage && !hasS1 && !hasS2 && !hasS3 && hasAllB) {
        rs.permIsFireKeeper = true;
        nextForm = isSyn ? "procynosuchus" : "archosaurus";
        nextName = isSyn ? "原犬鳄龙" : "古鳄";
      } else if (isSyn) {
        if (hasS1 && hasS2) { nextForm = "secodontosaurus"; nextName = "赛氏龙"; }
        else if (hasS2 && hasS3) { nextForm = "rubidgea"; nextName = "雷塞兽"; }
        else if (hasS1 && hasS3) { nextForm = "estemmenosuchus"; nextName = "冠鳄兽"; }
        else if (hasS2) { nextForm = "inostrancevia"; nextName = "狼蜥兽"; }
        else if (hasS1) { nextForm = "dimetrodon"; nextName = "异齿龙"; }
        else if (hasS3) { nextForm = "anteosaurus"; nextName = "安蒂欧兽"; }
        else if (isFinalStage) { nextForm = "incomplete_therapsid"; }
      } else {
        if (hasS2 && hasS3) { nextForm = "elginia"; nextName = "埃尔金龙"; }
        else if (hasS1 && hasS2) { nextForm = "hovasaurus"; nextName = "霍瓦蜥"; }
        else if (hasS1 && hasS3) { nextForm = "weigeltisaurus"; nextName = "魏格替蜥"; }
        else if (hasS2) { nextForm = "mesosaurus"; nextName = "中龙"; }
        else if (hasS1) { nextForm = "scutosaurus"; nextName = "盾甲龙"; }
        else if (hasS3) { nextForm = "coelurosauravus"; nextName = "空尾蜥"; }
        else if (isFinalStage) { nextForm = "incomplete_diapsid"; }
      }

      if (nextForm !== rs.permFormId) {
        rs.permFormId = nextForm;
        me.name = nextName;
        me.species = nextName;
        this._pushState(true);

        const trans = level.formTransitions[nextForm];
        if (trans) {
          const portraits = isSyn ? global.PERMIAN_SYNAPSID_PORTRAITS : global.PERMIAN_SAUROPSID_PORTRAITS;
          const imgUrl = (portraits && portraits[nextName]) || level.art.pangaea;
          await this._permPlayFx("sc-perm-oil-morph", imgUrl, trans.kicker, trans.title, "新的演化形态已经定型", 2000);
          if (!this.active) return;
          await this._sleep(480);
          if (!this.active) return;
          await this._permShowScienceModal({ ...trans, scene: "perm_pangaea" });
          if (!this.active) return;
        }
      }
    },

    async _permRunDiscard(level, discardIdx, roundNum) {
      const rs = this.runState;
      const chId = this._permGetChapterId();
      const cpKey = `cp_discard${discardIdx}`;
      savePermCheckpoint(this, cpKey, roundNum, CP_LABELS[cpKey]);

      if (rs.permTraits.size > 3) {
        await this._sleep(650);
        if (!this.active) return;
        const cfg = level.discardModals[`d${discardIdx}`];
        const picked = await this._permShowDiscardModal(cfg, [...rs.permTraits], level);
        if (!this.active) return;
        rs.permTraits.delete(picked);
        rs.permDiscardsDone = Math.max(rs.permDiscardsDone, discardIdx);
        if (!rs.permDiscardHistory) rs.permDiscardHistory = {};
        rs.permDiscardHistory[cpKey] = picked;
        rs.permFirstWrongCp = CP_ORDER.find(k => ["B1", "B2", "B3"].includes(rs.permDiscardHistory[k])) || null;
        this._permSyncPlayerTraits(level);
        this._addLog(`🧬 你在演化权衡中放弃了【${level.giftTraits[picked].name}】，解除了本阶段的负荷损耗。`, "info");
        this._pushState(true);
      }

      if (discardIdx === 2) await this._permApplyFormMorph(level, false);
      if (discardIdx === 3) await this._permApplyFormMorph(level, true);
    },

    async _permRunRound(roundNum) {
      if (!this.active) return;
      ensurePermBgm();
      const chId = this._permGetChapterId();
      const level = getLevelByChapterId(chId);
      const rs = this.runState;
      const isSyn = chId === "permian_synapsid";
      const me = this.game.players[level.playerPid];

      this.game.roundNum = roundNum;
      this.game.currentEraBuffs = [];
      permHydrateRosterFields(this.game, level);

      // 第 1 回合开场：依次展示全部 9 个角色的简单介绍窗口（含两项专属进化特征）
      if (roundNum === 1 && !rs.permIntroCalloutsDone) {
        rs.permIntroCalloutsDone = true;
        this._pushState(true);
        await this._sleep(400);
        if (typeof this._showCardCalloutQueue === "function") {
          const introQueue = this.game.players.map(p => ({
            pid: p.pid,
            name: p.name,
            emoji: p.emoji,
            badge: permOrderBadge(p),
            traits: PERM_CALLOUT_TRAITS[p.species] || [],
            desc: p.talent
          }));
          await this._showCardCalloutQueue(introQueue);
          if (!this.active) return;
        }
      }

      // 结算上回合繁殖回血（规则：下回合血量+2）
      if (rs.permPendingRepro && me.alive) {
        rs.permPendingRepro = false;
        this._permApplyHp(me, 2);
        if (typeof this._emitAction === "function") this._emitAction(me.pid, me.pid, "heal", "cross", "繁殖生效 +2", "reproduce");
        this._addLog(`🐣 繁殖生效，你的血量回复至 ${fmtHp(me.hp)}！`, "heal");
        if (roundNum >= 21) {
          rs.permPostCrisisRepro += 1;
          this._addLog(`🔥 灾变期火种繁殖进度：${rs.permPostCrisisRepro}/2`, "heal");
        }
      }

      // 早中二叠世繁盛期（R1-R16）：食草席位被淘汰后自然补位并弹出新角色介绍
      if (roundNum <= 16) {
        for (const pid of [3, 4, 5]) {
          if (!this.game.players[pid].alive) {
            const spec = pid === 5 ? level.roster[5] : level.stageRosters.largeHerbivoreRefill;
            cloneSlotSpec(this.game.players[pid], spec);
            if (pid === 5) this.game.players[pid].hp = 4.5;
            this._addLog(`🌿 盘古荒原迎来了新的 ${this.game.players[pid].name} 填补生态空缺。`, "info");
            if (!rs.permSeenRefillSpecies.has(spec.species) && typeof this._showCardCalloutQueue === "function") {
              rs.permSeenRefillSpecies.add(spec.species);
              this._pushState(true);
              const np = this.game.players[pid];
              await this._showCardCalloutQueue([{
                pid: np.pid,
                name: np.name,
                emoji: np.emoji,
                badge: "新角色入场 第 3 顺位 食草动物",
                traits: PERM_CALLOUT_TRAITS[np.species] || [],
                desc: np.talent
              }]);
              if (!this.active) return;
            }
          }
        }
      }

      // 生态崩溃检查（食草全灭满3回合，食肉连带淘汰）
      const aliveHerbsStart = this.game.players.filter(p => isHerbivore(p) && p.alive);
      if (aliveHerbsStart.length === 0) {
        if (rs.permHerbExtinctRound === null) rs.permHerbExtinctRound = roundNum;
        if (roundNum - rs.permHerbExtinctRound >= 3) {
          this._permRemoveTarget(me, "已淘汰");
          this._pushState(true);
          this._permTriggerFailure(level, "ecologicalCollapse");
          return;
        }
      } else {
        rs.permHerbExtinctRound = null;
      }

      // ==================== 重大节点与可见视觉冲击驱动的演化权衡 ====================
      // R10：检查是否漏做第一阶段目标（彩蛋吐槽）+ 代谢透支视觉重击 + 第一次强制放弃（与 R15 拉开 5 回合间距！）
      if (roundNum === 10 && !rs.permMissedFourChecked) {
        rs.permMissedFourChecked = true;
        if ((rs.permTotalFeeds || 0) < 4 && (rs.permKills || 0) < 1) {
          recordPermNote(this, chId, "missed_four_feeds");
          await this._sleep(750);
          if (!this.active) return;
          await this._permShowScienceModal(level.missedFourFeedsModal);
          if (!this.active) return;
        }
      }
      if (roundNum === 10 && !rs.permPeakModalDone && rs.permTraits.size >= 6 && level.dominancePeakModal) {
        rs.permPeakModalDone = true;
        await this._sleep(750);
        if (!this.active) return;
        await this._permShowScienceModal(level.dominancePeakModal);
        if (!this.active) return;
      }
      if (roundNum === 10 && !rs.permO1Done && rs.permTraits.size > 3) {
        rs.permO1Done = true;
        await this._sleep(600);
        if (!this.active) return;
        await this._permPlayOverloadHit(level, 1, "代谢透支 -1", "⚠️ 代谢负荷过载：同时维持过多身体结构令你损失 1 点血量！", "overload_fail");
        if (!this.active) return;
        if (!me.alive) { this._permTriggerFailure(level, "earlyCombatDeath"); return; }
        await this._permShowScienceModal(level.overloadModals.o1);
        if (!this.active) return;
      }
      if (roundNum === 10 && !rs.permD1Done) {
        rs.permD1Done = true;
        await this._permRunDiscard(level, 1, roundNum);
        if (!this.active) return;
      }

      // R11：狼蜥兽入场剧情征兆 + 新角色介绍（本回合与 R12 连发压迫竞争！）
      if (roundNum === 11 && !rs.permBossArrived) {
        rs.permBossArrived = true;
        await this._sleep(750);
        if (!this.active) return;
        await this._permShowScienceModal(level.midBossArrivalModal);
        if (!this.active) return;
        cloneSlotSpec(this.game.players[1], level.stageRosters.midBoss);
        if (this.game.players[0] && this.game.players[0].finalHostId === 1) {
          const altHost = this.game.players.find(p => p.alive && p.pid !== 0 && p.pid !== 1);
          if (altHost) this.game.players[0].finalHostId = altHost.pid;
        }
        this.game.currentEvent = "中二叠世生态更替";
        this.game.currentEventDesc = "兽孔目霸主狼蜥兽统领荒原，竞争压力骤增。";
        this._addLog(`⚠️ ${this.game.players[1].name} 正式踏入荒原接管 1 号位！`, "warn");
        this._pushState(true);
        if (typeof this._showCardCalloutQueue === "function") {
          const boss = this.game.players[1];
          await this._showCardCalloutQueue([{
            pid: boss.pid,
            name: boss.name,
            emoji: boss.emoji,
            badge: "新角色入场 第 2 顺位 食肉动物",
            traits: PERM_CALLOUT_TRAITS[boss.species] || [],
            desc: boss.talent
          }]);
          if (!this.active) return;
        }
      }

      // R14：第二次放弃前的干热季风热应激视觉重击（红闪+震屏+扣1血+本回合操作限1次）
      if (roundNum === 14 && !rs.permO2Done && rs.permTraits.size > 3) {
        rs.permO2Done = true;
        await this._sleep(600);
        if (!this.active) return;
        await this._permPlayOverloadHit(level, 1, "热应激 -1", "🔥 干热季风引发热应激，你损失 1 点血量且本回合主动操作降至 1 次！", "overload_fail");
        if (!this.active) return;
        if (!me.alive) { this._permTriggerFailure(level, "earlyCombatDeath"); return; }
        await this._permShowScienceModal(level.overloadModals.o2);
        if (!this.active) return;
      }

      // R15：第二次强制放弃 + 首次猛兽形态定型
      if (roundNum === 15 && !rs.permD2Done) {
        rs.permD2Done = true;
        await this._permRunDiscard(level, 2, roundNum);
        if (!this.active) return;
      }

      // R16-R20：渐进气候恶化（场上高大乔木与大型食草缓慢损耗，绝不突然暴毙）
      if (roundNum >= 16 && roundNum <= 20) {
        this.game.currentEvent = "晚二叠世前奏 干热与低氧加剧";
        this.game.currentEventDesc = "高大乔木与大型物种开始持续失血，荒原步入动荡。";
        this.game.players.forEach(p => {
          if (!p.alive || p.isSelf) return;
          if (isPlant(p) && p.tall) this._permApplyHp(p, -0.5);
          else if (isHerbivore(p) && p.size === "large") this._permApplyHp(p, -0.5);
          if (p.hp <= 0) this._permRemoveTarget(p, "已崩溃");
        });
        let earlyPen = 0;
        if (isSyn) {
          if (rs.permTraits.has("S1") && roundNum >= 17) earlyPen += 0.5;
          if (rs.permTraits.has("S3") && roundNum >= 17) earlyPen += 0.5;
        } else {
          if (!rs.permTraits.has("B1") && roundNum >= 17) earlyPen += 0.5;
          if (rs.permTraits.has("S1") && roundNum >= 17) earlyPen += 0.5;
        }
        if (earlyPen > 0.5) earlyPen = 0.5;
        if (earlyPen > 0) {
          await this._permHurtPlayer(level, earlyPen, `🔥 干热空气令你保留的身体构型出现不适（-${fmtHp(earlyPen)} 血）。`);
          if (!this.active) return;
          if (!me.alive) { this._permTriggerFailure(level, "sharedExtinction"); return; }
        }
      }

      // R19：第三次放弃前的繁衍储备枯竭视觉重击（红闪+震屏+扣1血+本回合繁殖受阻）
      if (roundNum === 19 && !rs.permO3Done && rs.permTraits.size > 3) {
        rs.permO3Done = true;
        await this._sleep(600);
        if (!this.active) return;
        await this._permPlayOverloadHit(level, 1, "繁衍储备受阻 -1", "🥚 沉重成体构型抽干了卵黄与钙质储备，你损失 1 点血量且本回合无法繁殖！", "overload_fail");
        if (!this.active) return;
        if (!me.alive) { this._permTriggerFailure(level, "sharedExtinction"); return; }
        await this._permShowScienceModal(level.overloadModals.o3);
        if (!this.active) return;
      }

      // R20：第三次强制放弃 + 最终形态定型
      if (roundNum === 20 && !rs.permD3Done) {
        rs.permD3Done = true;
        await this._permRunDiscard(level, 3, roundNum);
        if (!this.active) return;
      }

      // R21：两幕不重叠的重大地质事件动画（西伯利亚暗色岩 → 二叠纪末大灭绝）+ 场上血量影响说明页
      if (roundNum === 21 && !rs.permCrisisIntroDone) {
        rs.permCrisisIntroDone = true;
        cloneSlotSpec(this.game.players[8], level.roster[8]);
        if (rs.permHerbExtinctRound === null && !this.game.players[5].alive) {
          cloneSlotSpec(this.game.players[5], level.roster[5]);
        }
        this.game.currentEvent = "西伯利亚暗色岩与二叠纪末大灭绝";
        this.game.currentEventDesc = "火山酸雨、酷热与低氧全面降临，场上生物持续掉血。";
        setPermBodyTone("sc-perm-body-crisis");
        this._pushState(true);
        await this._sleep(500);
        if (!this.active) return;
        await this._permPlayFx("sc-perm-oil-volcano", level.art.siberianTraps, "两亿五千二百万年前 第一幕", "西伯利亚暗色岩火山喷发", "玄武岩浆撕裂大地，酸雨与毒雾笼罩林冠", 2400);
        if (!this.active) return;
        await this._sleep(420);
        if (!this.active) return;
        await this._permShowScienceModal(level.siberianTrapsModal);
        if (!this.active) return;
        await this._sleep(360);
        if (!this.active) return;
        await this._permPlayFx("sc-perm-oil-dying", level.art.greatDying, "两亿五千二百万年前 第二幕", "二叠纪末大灭绝", "海洋缺氧毒化，大气含氧量骤降，全球生态级联崩盘", 2400);
        if (!this.active) return;
        await this._sleep(420);
        if (!this.active) return;
        await this._permShowScienceModal(level.greatDyingModal);
        if (!this.active) return;
        await this._sleep(320);
        if (!this.active) return;
        await this._permShowScienceModal(level.crisisImpactModal);
        if (!this.active) return;
      }

      // R21–R28：高张力大灭绝持续损耗（与说明页完全一致！）
      if (roundNum >= 21) {
        this.game.players.forEach(p => {
          if (!p.alive || p.isSelf) return;
          if (isPlant(p) && p.tall) this._permApplyHp(p, -1.5);
          else if (isHerbivore(p) && p.size === "large") this._permApplyHp(p, -1.0);
          else if (p.pid === 1) this._permApplyHp(p, -1.0);
          if (p.hp <= 0) this._permRemoveTarget(p, isPlant(p) ? "已崩溃" : "已撤离");
        });

        let crisisDmg = (roundNum >= 24 && roundNum <= 26) ? 1.5 : (roundNum === 28 ? 0.5 : 1.0);
        const sCount = (rs.permTraits.has("S1") ? 1 : 0) + (rs.permTraits.has("S2") ? 1 : 0) + (rs.permTraits.has("S3") ? 1 : 0);
        const missingB = (!rs.permTraits.has("B1") ? 1 : 0) + (!rs.permTraits.has("B2") ? 1 : 0) + (!rs.permTraits.has("B3") ? 1 : 0);
        const deviation = Math.max(sCount, missingB);
        if (!rs.permIsFireKeeper && deviation > 0) {
          // 非正史特化构型在灭绝期承受额外生理负荷（严格 0.5 步长，单错目标 25–38%，多错目标 18–28%）
          const isSynSmallNerf = isSyn && (rs.permTraits.has("S2") || !rs.permTraits.has("B1"));
          let extraChance;
          let heavyChance;
          if (deviation === 1) {
            extraChance = isSynSmallNerf ? 0.70 : 0.90;
            heavyChance = isSynSmallNerf ? 0.45 : 0.76;
          } else {
            extraChance = isSynSmallNerf ? 0.82 : 0.94;
            heavyChance = isSynSmallNerf ? 0.62 : 0.84;
          }
          if (Math.random() < extraChance) {
            const peakWindow = isSyn ? (roundNum >= 23 && roundNum <= 26) : (roundNum >= 22 && roundNum <= 26);
            crisisDmg += (peakWindow && Math.random() < heavyChance) ? 1.0 : 0.5;
          }
        }
        await this._permHurtPlayer(level, crisisDmg, `🌋 二叠纪末大灭绝持续炙烤荒原，你本回合承受 -${fmtHp(crisisDmg)} 血损耗（→ ${fmtHp(Math.max(0, me.hp - crisisDmg))}）。`);
        if (!this.active) return;
        if (!me.alive) { this._permTriggerFailure(level, "sharedExtinction"); return; }
      }

      this._pushState(true);

      // ==================== 1. 寄生虫行动（绝不主动每3回合换宿主！） ====================
      const para = this.game.players[0];
      if (para && para.alive) {
        this.game.activePid = para.pid;
        this._pushState(false);
        await this._sleep(260);
        if (!this.active) return;
        if (roundNum >= 21) {
          this._permApplyHp(para, -0.5);
          if (para.hp <= 0) this._permRemoveTarget(para, "已崩溃");
        }
      }
      if (para && para.alive) {
        let host = this.game.players[para.finalHostId];
        // 仅在原宿主已离开/淘汰时才按规则重新锁定新目标
        if (!host || !host.alive) {
          host = this.game.players.find(p => p.alive && p.pid !== 0 && p.pid !== 1 && !(roundNum >= 21 && p.pid === 5));
          if (!host) host = this.game.players.find(p => p.alive && p.pid !== 0 && p.pid !== 1);
          if (!host) host = this.game.players.find(p => p.alive && p.pid !== 0);
          if (host) para.finalHostId = host.pid;
          else this._permRemoveTarget(para, "已淘汰");
        }
        if (para.alive && host && host.alive) {
          if (host.pid === me.pid) {
            if (me.selfCleanImmuneRound !== roundNum) {
              this._permApplyHp(para, 0.5);
              if (typeof this._emitPredation === "function") this._emitPredation(para.pid, me.pid, "寄生 -0.5", "attack");
              await this._permHurtPlayer(level, 0.5, `🕷️ ${para.name} 吸取了你 0.5 点血量（→ ${fmtHp(Math.max(0, me.hp - 0.5))}）。`);
              if (!this.active) return;
              if (!me.alive) { this._permTriggerFailure(level, roundNum >= 18 ? "sharedExtinction" : "earlyCombatDeath"); return; }
            }
          } else if (!(roundNum >= 21 && host.pid === 5 && host.hp <= 2)) {
            this._permApplyHp(host, -0.5);
            this._permApplyHp(para, 0.5);
            if (typeof this._emitPredation === "function") this._emitPredation(para.pid, host.pid, "寄生 -0.5", "attack");
            this._addLog(`🕷️ ${para.name} 吸取了 ${host.name} 0.5 点血量（${host.name} → ${fmtHp(host.hp)}，${para.name} → ${fmtHp(para.hp)}）。`, "info");
            if (host.hp <= 0) this._permRemoveTarget(host, "已淘汰");
          }
        }
        this._pushState(false);
        await this._sleep(AI_PARASITE_RESULT_MS || 320);
        if (!this.active) return;
      }

      // ==================== 2. AI 食肉动物行动（1号位） ====================
      const aiCarn = this.game.players[1];
      if (aiCarn && aiCarn.alive) {
        this.game.activePid = aiCarn.pid;
        this._pushState(false);
        await this._sleep(240);
        if (!this.active) return;

        // 狼蜥兽登场首回合（R11）必然发动压制性竞争且玩家必输，后续只要血量充沛就会多次主动施压
        const isBossDebutStrike = roundNum === 11 && rs.permBossArrived;
        const bossHpFloor = 3.5;
        const shouldCompete = isBossDebutStrike
          || (roundNum === 12 && aiCarn.hp >= bossHpFloor)
          || (roundNum === 13 && aiCarn.hp >= 3.5)
          || (roundNum === 15 && aiCarn.hp >= bossHpFloor)
          || (roundNum === 17 && aiCarn.hp >= bossHpFloor)
          || (roundNum === 20 && aiCarn.hp >= bossHpFloor)
          || (roundNum >= 5 && roundNum <= 9 && roundNum % 3 === 0 && aiCarn.hp >= 4);
        if (shouldCompete) {
          const aiRoll = Math.floor(Math.random() * 6) + 1;
          const myRoll = Math.floor(Math.random() * 6) + 1;
          let myDmg = 0;
          let aiDmg = 0;
          if (aiRoll === myRoll) {
            myDmg = (isSyn && rs.permTraits.has("S2") && roundNum <= 20) ? 0.5 : 1;
            aiDmg = 1;
          } else if (aiRoll > myRoll) {
            myDmg = 1.5;
            aiDmg = 0.5;
          } else {
            myDmg = 0.5;
            aiDmg = 1.5;
          }
          if (!isSyn && rs.permTraits.has("S2") && roundNum <= 18) myDmg = 0;
          else if (!isSyn && rs.permTraits.has("S3") && roundNum <= 18 && Math.random() < 0.5) myDmg = 0;
          else if ((!isSyn && rs.permTraits.has("S1") && roundNum <= 18) || (isSyn && rs.permTraits.has("S3") && roundNum <= 20)) myDmg = Math.max(0, myDmg - 0.5);

          if (typeof this._emitCompetition === "function") this._emitCompetition(aiCarn.pid, me.pid, `种间竞争 ${aiRoll}:${myRoll}`, aiRoll, myRoll);
          this._permApplyHp(aiCarn, -aiDmg);
          if (aiCarn.hp <= 0) {
            this._permRemoveTarget(aiCarn, "已淘汰");
            rs.permKills += 1;
          }
          await this._permHurtPlayer(level, myDmg, `🎲 ${aiCarn.name} 向你发起种间竞争（对手 ${aiRoll} vs 你 ${myRoll}）：你 -${fmtHp(myDmg)} 血，对手 -${fmtHp(aiDmg)} 血。`, "boss_compete_fail");
          if (!this.active) return;
          if (!me.alive) { this._permTriggerFailure(level, roundNum >= 18 ? "sharedExtinction" : "earlyCombatDeath"); return; }
        }

        const herbs = this.game.players.filter(p => isHerbivore(p) && p.alive && (roundNum < 21 || p.size === "large"));
        if (aiCarn.alive && herbs.length) {
          herbs.sort((a, b) => b.hp - a.hp);
          const target = herbs[0];
          const r = Math.random();
          const missRate = rs.permBossArrived ? 0.1 : 0.25;
          if (r < missRate) {
            aiCarn.roundsSinceFed += 1;
            this._addLog(`💨 ${aiCarn.name} 捕食 ${target.name} 未果。`, "info");
          } else {
            const dmg = r < 0.75 ? 1 : 2;
            this._permApplyHp(target, -dmg);
            this._permApplyHp(aiCarn, 1);
            aiCarn.roundsSinceFed = 0;
            if (typeof this._emitPredation === "function") this._emitPredation(aiCarn.pid, target.pid, `捕食 -${dmg}`, "attack");
            this._addLog(`${aiCarn.emoji} ${aiCarn.name} 捕食了 ${target.name}（-${dmg} → ${fmtHp(target.hp)}，${aiCarn.name} +1 → ${fmtHp(aiCarn.hp)}）。`, "info");
            if (target.hp <= 0) this._permRemoveTarget(target, "已淘汰");
          }
        } else if (aiCarn.alive) {
          aiCarn.roundsSinceFed += 1;
        }
        if (aiCarn.alive && aiCarn.roundsSinceFed >= 2) {
          this._permApplyHp(aiCarn, -1);
          if (aiCarn.hp <= 0) this._permRemoveTarget(aiCarn, "已撤离");
        }
        this._pushState(false);
        await this._sleep(AI_CARNIVORE_MS || 280);
        if (!this.active) return;
      }

      // ==================== 3. 玩家回合（2号位，删除迁徙；繁殖冷却时不显示） ====================
      this.game.activePid = me.pid;
      if (rs.permReproCd > 0) rs.permReproCd -= 1;
      if (!rs.permAmbushArmed || rs.permAmbushArmed.activeRound < roundNum) {
        me.stealthAmbushTargetId = null;
        me.stealthAmbushRound = null;
      }

      let fedThisTurn = false;
      let skipMainActions = false;

      const reproLocked = false;
      const canRepro = rs.permReproCd === 0 && !rs.permPendingRepro && !(roundNum === 19 && rs.permO3Done);
      if (canRepro) {
        const startRes = await this._waitPrompt({
          pid: me.pid,
          kind: "opening",
          title: `第 ${roundNum} 回合 ${me.name}（开局抉择）`,
          options: [
            {
              value: "reproduce",
              label: reproLocked ? "繁殖（已锁定：繁衍储备枯竭）" : "繁殖 (+2血/下回合 冷却2回合)",
              color: reproLocked ? "dark" : "emerald",
              disabled: reproLocked,
              tip: reproLocked
                ? "极端低氧与荒原匮乏已压榨殆尽当前构型的卵黄与钙质储备，当前无法繁殖。"
                : "放弃本回合主动操作，下回合开始时血量加二（每两回合可执行一次）。"
            },
            {
              value: "skip",
              label: "进入主动操作",
              color: "default",
              tip: "跳过繁殖，进入本回合主动操作。"
            }
          ]
        });
        this.game.myPrompt = null;
        if (!this.active) return;
        const startPick = startRes && typeof startRes === "object" ? (startRes.value || startRes.actionType || startRes.type) : startRes;
        if (startPick === "reproduce" && !reproLocked) {
          rs.permPendingRepro = true;
          rs.permReproCd = 2;
          skipMainActions = true;
          if (typeof this._emitAction === "function") this._emitAction(me.pid, me.pid, "heal", "cross", "繁殖 (下回合+2)", "reproduce");
          this._addLog("🐣 你选择了繁殖（冷却 2 回合），下回合开始时血量加二。", "heal");
          this._pushState(false);
          await this._sleep(320);
        }
      }

      if (!skipMainActions) {
        let actionsLeft = (roundNum === 14 && rs.permO2Done) ? 1 : 3;
        if (actionsLeft === 1) this._addLog("🥵 热应激发作！你本回合的主动操作上限骤降至 1 次。", "warn");
        let usedPred = false;
        let usedComp = false;
        let usedClean = false;

        while (actionsLeft > 0 && this.active && me.alive) {
          const herbPids = this.game.players.filter(p => isHerbivore(p) && p.alive).map(p => p.pid);
          const tallPlantPids = this.game.players.filter(p => isPlant(p) && p.alive && p.tall && p.hp >= 2).map(p => p.pid);
          const rivalAlive = this.game.players[1] && this.game.players[1].alive;
          const ambushReady = Boolean(rs.permAmbushArmed && rs.permAmbushArmed.activeRound === roundNum);
          const armedName = ambushReady && this.game.players[rs.permAmbushArmed.targetId]
            ? this.game.players[rs.permAmbushArmed.targetId].name
            : "";
          const canAmbush = !usedPred && !ambushReady && herbPids.length > 0 && (roundNum - (rs.permLastAmbushRound || -9)) >= 2;
          const canPlantFeed = isSyn && rs.permTraits.has("S3") && roundNum <= 20 && !usedPred && tallPlantPids.length > 0;
          const canAquaFeed = !isSyn && rs.permTraits.has("S2") && roundNum <= 18 && !usedPred;

          const options = [
            {
              type: "animal_prey",
              label: ambushReady ? (armedName ? `捕食 (伏击${armedName}就绪)` : "捕食（触发潜行伏击）") : "捕食",
              tip: ambushReady ? "对锁定目标发动不可防御的潜行伏击（造成三点伤害，自身回血加二）。" : "指定一名食草动物进行标准捕食结算（成功回血加一）。",
              color: "emerald",
              needsTarget: true,
              validTargets: usedPred ? [] : herbPids,
              enabled: !usedPred && herbPids.length > 0
            },
            ...(canAquaFeed ? [{
              type: "aquatic_forage",
              label: "浅海觅食",
              tip: "凭借【划水桨肢】潜入水域觅食，回复一点血量。",
              color: "emerald",
              needsTarget: false,
              enabled: true
            }] : []),
            ...(canPlantFeed ? [{
              type: "plant_browse",
              label: "啃食高大植物",
              tip: "凭借【厚颅骨盾】啃食存活的高大裸子植物，回复一点血量。",
              color: "emerald",
              needsTarget: true,
              validTargets: tallPlantPids,
              enabled: true
            }] : []),
            {
              type: "stealth_ambush",
              label: "潜行伏击",
              tip: "放弃本回合捕食并锁定目标，下回合对其捕食造成三点不可防御伤害且自身回血加二（冷却一回合）。",
              color: "purple",
              needsTarget: true,
              validTargets: canAmbush ? herbPids : [],
              enabled: canAmbush
            },
            {
              type: "compete",
              label: "种间竞争",
              tip: "向另一名食肉动物发起六面骰对决（平局各减一；大者减零点五，小者减一点五）。",
              color: "danger",
              needsTarget: true,
              validTargets: (!usedComp && rivalAlive) ? [1] : [],
              enabled: Boolean(!usedComp && rivalAlive)
            },
            {
              type: "self_clean",
              label: "自我清洁",
              tip: "发动后下一回合可避开寄生虫的吸食。",
              color: "default",
              needsTarget: false,
              enabled: Boolean(!usedClean && para && para.alive)
            },
            {
              type: "end_turn",
              label: "结束本回合",
              tip: "结束本回合行动。",
              color: "dark",
              needsTarget: false,
              enabled: true
            }
          ];

          const res = await this._waitPrompt({
            pid: me.pid,
            kind: "action",
            title: `第 ${roundNum} 回合 你的回合（${me.name}）`,
            actionsLeft,
            options
          });
          this.game.myPrompt = null;
          if (!this.active) return;

          const actType = res && typeof res === "object" ? (res.actionType || res.type || res.value) : res;
          const targetId = res && typeof res === "object" && res.targetId != null ? Number(res.targetId) : null;
          if (actType === "end_turn" || !actType) break;

          if (actType === "self_clean") {
            usedClean = true;
            actionsLeft -= 1;
            me.selfCleanImmuneRound = roundNum + 1;
            if (typeof this._emitAction === "function") this._emitAction(me.pid, me.pid, "heal", "shield", "自我清洁", "self_clean");
            this._addLog("🧼 你执行了自我清洁，下回合免受寄生捕食。", "heal");
            this._pushState(false);
            continue;
          }

          if (actType === "aquatic_forage" && canAquaFeed) {
            usedPred = true;
            actionsLeft -= 1;
            fedThisTurn = true;
            rs.permTotalFeeds += 1;
            this._permApplyHp(me, 1);
            if (typeof this._emitAction === "function") this._emitAction(me.pid, me.pid, "heal", "cross", "浅海觅食 +1", "predation");
            this._addLog(`🌊 你潜入浅海顺利觅食，血量回复至 ${fmtHp(me.hp)}。`, "heal");
            this._pushState(false);
            continue;
          }

          if (actType === "plant_browse" && canPlantFeed) {
            const pl = this.game.players[targetId];
            if (!pl || !pl.alive) continue;
            usedPred = true;
            actionsLeft -= 1;
            fedThisTurn = true;
            this._permApplyHp(pl, -1);
            this._permApplyHp(me, 1);
            if (typeof this._emitPredation === "function") this._emitPredation(me.pid, pl.pid, "啃食 -1", "attack");
            if (pl.hp <= 0) this._permRemoveTarget(pl, "已崩溃");
            this._addLog(`🌿 你啃食了 ${pl.name}，血量回复至 ${fmtHp(me.hp)}。`, "heal");
            this._pushState(false);
            continue;
          }

          if (actType === "stealth_ambush") {
            if (!canAmbush) continue;
            const target = this.game.players[targetId];
            if (!target || !target.alive || !isHerbivore(target)) continue;
            usedPred = true;
            actionsLeft -= 1;
            rs.permLastAmbushRound = roundNum;
            rs.permAmbushArmed = { targetId: target.pid, activeRound: roundNum + 1 };
            me.stealthAmbushTargetId = target.pid;
            me.stealthAmbushRound = roundNum + 1;
            if (typeof this._emitAction === "function") this._emitAction(me.pid, target.pid, "buff", "ambush", "潜行伏击蓄势", "stealth_ambush");
            this._addLog(`🥷 你隐蔽锁定了 ${target.name}，下回合捕食将发动不可防御的潜行伏击（-3 血，回 +2 血）。`, "info");
            this._pushState(false);
            continue;
          }

          if (actType === "animal_prey") {
            const target = this.game.players[targetId];
            if (!target || !target.alive || !isHerbivore(target)) continue;
            usedPred = true;
            actionsLeft -= 1;

            const isAmbushHit = rs.permAmbushArmed && rs.permAmbushArmed.activeRound === roundNum && rs.permAmbushArmed.targetId === target.pid;
            if (isAmbushHit) {
              rs.permAmbushArmed = null;
              me.stealthAmbushTargetId = null;
              me.stealthAmbushRound = null;
              const dmg = 3;
              const healVal = (isSyn && roundNum >= 21 && target.size === "small" && (rs.permTraits.has("S2") || !rs.permTraits.has("B1"))) ? 1 : 2;
              this._permApplyHp(target, -dmg);
              this._permApplyHp(me, healVal);
              fedThisTurn = true;
              rs.permTotalFeeds += 1;
              if (typeof this._emitPredation === "function") this._emitPredation(me.pid, target.pid, `潜行伏击 -${fmtHp(dmg)}`, "attack");
              if (target.hp <= 0) { this._permRemoveTarget(target, "已淘汰"); rs.permKills += 1; }
              this._addLog(`⚡ 潜行伏击命中 ${target.name}（-${fmtHp(dmg)} → ${fmtHp(target.hp)}），你回复 +${fmtHp(healVal)} 血（→ ${fmtHp(me.hp)}）！`, "heal");
              this._pushState(false);
              await this._sleep(420);
              if (!this.active) return;
              continue;
            }

            // 严格遵守《游戏规则》防御概率（连续被防御 2 次后触发防极端非酋保底命中）
            const roll = (rs.permConsecutivePreyMiss >= 2) ? (0.25 + Math.random() * 0.75) : Math.random();
            if (roll < 0.25) {
              rs.permConsecutivePreyMiss = (rs.permConsecutivePreyMiss || 0) + 1;
              if (isSyn && rs.permTraits.has("S1") && roundNum <= 18) {
                this._permApplyHp(target, -0.5);
                fedThisTurn = true;
                if (typeof this._emitPredation === "function") this._emitPredation(me.pid, target.pid, "背帆擦伤 -0.5", "attack");
                if (target.hp <= 0) { this._permRemoveTarget(target, "已淘汰"); rs.permKills += 1; }
                this._addLog(`💨 ${target.name} 防御成功挡住正面扑击，但你凭【血管背帆】晨间先手擦伤对方 0.5 血（免计本次饥饿）。`, "info");
              } else {
                if (typeof this._emitAction === "function") this._emitAction(target.pid, me.pid, "defense", "shield", "防御成功", "defend");
                this._addLog(`💨 ${target.name} 防御成功，本次捕食未造成伤害。`, "warn");
              }
            } else {
              rs.permConsecutivePreyMiss = 0;
              const dmg = roll < 0.75 ? 1 : 2;
              let healVal = 1;
              if (isSyn && roundNum >= 21 && target.size === "small" && (rs.permTraits.has("S2") || !rs.permTraits.has("B1"))) {
                healVal = 0.5;
              }
              this._permApplyHp(target, -dmg);
              this._permApplyHp(me, healVal);
              fedThisTurn = true;
              rs.permTotalFeeds += 1;
              if (typeof this._emitPredation === "function") this._emitPredation(me.pid, target.pid, `捕食 -${dmg}`, "attack");
              if (target.hp <= 0) { this._permRemoveTarget(target, "已淘汰"); rs.permKills += 1; }
              const defDesc = dmg >= 2 ? "对方防御失败受到重创" : "对方防御未能完全挡住";
              this._addLog(`🍖 捕食 ${target.name} 成功（${defDesc}，-${dmg} → ${fmtHp(target.hp)}），你回复 +${fmtHp(healVal)} 血（→ ${fmtHp(me.hp)}）。`, "heal");
            }
            this._pushState(false);
            await this._sleep(420);
            if (!this.active) return;
            continue;
          }

          if (actType === "compete") {
            const rival = this.game.players[1];
            if (!rival || !rival.alive) continue;
            usedComp = true;
            actionsLeft -= 1;
            // 狼蜥兽登场后具备顶级兽孔目掠食者掷骰压制（+2 修正，上限 6），伤害维持标准 0.5/1.5 与 1/1
            const myRoll = Math.floor(Math.random() * 6) + 1;
            const aiRoll = Math.floor(Math.random() * 6) + 1;
            let myDmg = 0;
            let aiDmg = 0;
            if (myRoll === aiRoll) {
              myDmg = (isSyn && rs.permTraits.has("S2") && roundNum <= 20) ? 0.5 : 1;
              aiDmg = 1;
            } else if (myRoll > aiRoll) {
              myDmg = 0.5;
              aiDmg = 1.5;
            } else {
              myDmg = 1.5;
              aiDmg = 0.5;
            }
            if (typeof this._emitCompetition === "function") this._emitCompetition(me.pid, rival.pid, `种间竞争 ${myRoll}:${aiRoll}`, myRoll, aiRoll);
            this._permApplyHp(rival, -aiDmg);
            if (rival.hp <= 0) { this._permRemoveTarget(rival, "已淘汰"); rs.permKills += 1; }
            if (myDmg > 0) rs.permCompetedRivalHurt = true;
            await this._permHurtPlayer(level, myDmg, `🎲 你向 ${rival.name} 发起种间竞争（你 ${myRoll} vs 对手 ${aiRoll}）：对手 -${fmtHp(aiDmg)}（→ ${fmtHp(rival.hp)}），你 -${fmtHp(myDmg)}（→ ${fmtHp(Math.max(0, me.hp - myDmg))}）。`, "boss_compete_fail");
            if (!this.active) return;
            if (!me.alive) { this._permTriggerFailure(level, roundNum >= 18 ? "sharedExtinction" : "earlyCombatDeath"); return; }
          }
        }
      }

      // 饥饿结算
      if (fedThisTurn) me.roundsSinceFed = 0;
      else me.roundsSinceFed += 1;

      if (me.alive) {
        if (me.roundsSinceFed >= 2) {
          rs.permLastFailTag = "starve_hit"; recordPermNote(this, chId, "starve_hit");
          await this._permHurtPlayer(level, 1, "🩸 连续两回合未成功进食，饥饿令你损失 1 点血量。");
        }
        if (!this.active) return;
        if (!me.alive) { this._permTriggerFailure(level, roundNum >= 18 ? "sharedExtinction" : "earlyCombatDeath"); return; }
      }

      // ==================== 4. 食草动物行动 ====================
      for (const h of this.game.players) {
        if (!isHerbivore(h) || !h.alive) continue;
        this.game.activePid = h.pid;
        const edible = this.game.players.filter(p => isPlant(p) && p.alive && !(roundNum >= 21 && h.size === "large" && !p.tall));
        if (edible.length) {
          edible.sort((a, b) => b.hp - a.hp);
          const pl = edible[0];
          this._permApplyHp(pl, -1);
          this._permApplyHp(h, 1);
          h.roundsSinceFed = 0;
          if (pl.hp <= 0) this._permRemoveTarget(pl, "已崩溃");
        } else {
          h.roundsSinceFed += 1;
          if (h.roundsSinceFed >= 2) {
            this._permApplyHp(h, -1);
            if (h.hp <= 0) this._permRemoveTarget(h, "已撤离");
          }
        }
      }

      // ==================== 5. 植物光合作用 ====================
      for (const pl of this.game.players) {
        if (!isPlant(pl) || !pl.alive) continue;
        this.game.activePid = pl.pid;
        this._permApplyHp(pl, 1);
      }

      // 检查错峰统治力里程碑（R3 / R6 / R9）
      await this._permCheckMilestones(level, roundNum);
      if (!this.active) return;

      this._pushState(true);

      // 终局第 28 回合结算（正史火种解锁三叠纪；非正史真实物种触发演化奇迹，收录日志但不解锁三叠纪）
      if (roundNum >= level.maxRounds) {
        const herbAlive = this.game.players.some(p => isHerbivore(p) && p.alive);
        if (me.alive && herbAlive && rs.permPostCrisisRepro >= 2 && !rs.permIsFireKeeper) {
          const miracle = (level.miracles || []).find(m => m.formId === rs.permFormId) || (level.miracles || [])[0];
          if (miracle) {
            this._addLog(`✨ 触发二叠纪演化奇迹：你以「${miracle.speciesName}」身份逆势跨过大灭绝！（不解锁三叠纪）`, "heal");
            this._pushState(false);
            await this._sleep(500);
            if (!this.active) return;
            this._showMiracleVictoryScreen(miracle, {
              chapterId: chId,
              scene: "perm_pangaea",
              replayLabel: "重温二叠纪（挑战正史）",
              onReplay: () => this.startChapter(chId, true)
            });
            return;
          }
        }
        if (me.alive && rs.permIsFireKeeper && herbAlive && rs.permPostCrisisRepro >= 2) {
          const ch = getChapterLedger(this.ledger, chId);
          ch.cleared = true;
          saveLedger(this.ledger);
          this._refreshLobbyChapters();
          await this._sleep(500);
          if (!this.active) return;
          await this._permPlayFx("sc-perm-oil-dawn", level.art.firekeeper, "早三叠世黎明", level.victoryCopy.title, "大灭绝后的火种得以延续", 2400);
          if (!this.active) return;
          await this._sleep(450);
          if (!this.active) return;
          const pages = Array.isArray(level.victoryPages) && level.victoryPages.length
            ? level.victoryPages
            : [{ ...level.victoryCopy, btnText: "返回大厅" }];
          let lastAction = "ok";
          for (let i = 0; i < pages.length; i++) {
            const isLast = i === pages.length - 1;
            lastAction = await this._permShowScienceModal({
              ...pages[i],
              showLedgerBtn: isLast,
              btnText: isLast ? "返回大厅" : (pages[i].btnText || "继续")
            });
            if (!this.active) return;
            if (!isLast) {
              await this._sleep(260);
              if (!this.active) return;
            }
          }
          if (lastAction === "ledger") {
            this.exit();
            if (typeof this.openLedger === "function") this.openLedger();
          } else {
            this.exit();
          }
          return;
        }
        this._permTriggerFailure(level, rs.permIsFireKeeper ? "missedFireGoal" : "sharedExtinction");
        return;
      }

      await this._sleep(360);
      if (!this.active) return;
      this._permRunRound(roundNum + 1);
    }
  });

  function resumePermCheckpoint(engine, key) {
    const cp = engine.checkpoints && engine.checkpoints[key];
    if (!cp) return;
    engine._clearTimers();
    ensurePermBgm();
    clearPermFxOverlays();
    pruneLaterCheckpoints(engine, key);
    engine.game = JSON.parse(JSON.stringify(cp.game));
    engine.runState = copyRunState(cp.runState);
    engine._addLog(`⏪ 已回溯至检查点：${cp.label}。`, "round");
    engine._pushState(true);
    const idx = key === "cp_discard1" ? 1 : (key === "cp_discard2" ? 2 : 3);
    if (!engine.runState.permDiscardHistory) engine.runState.permDiscardHistory = {};
    for (let i = idx - 1; i < CP_ORDER.length; i++) delete engine.runState.permDiscardHistory[CP_ORDER[i]];
    engine.runState.permFirstWrongCp = CP_ORDER.find(k => ["B1", "B2", "B3"].includes(engine.runState.permDiscardHistory[k])) || null;
    if (idx <= 1) { engine.runState.permD1Done = false; engine.runState.permO2Done = false; engine.runState.permD2Done = false; engine.runState.permO3Done = false; engine.runState.permD3Done = false; }
    if (idx === 2) { engine.runState.permD2Done = false; engine.runState.permO3Done = false; engine.runState.permD3Done = false; }
    if (idx === 3) { engine.runState.permD3Done = false; }
    engine._permRunRound(cp.roundNum);
  }

  function createChapterPlugin(chapterId, level, portraits) {
    const isSyn = chapterId === "permian_synapsid";
    return {
      id: chapterId,
      dlcId: null,
      storeUrl: "",
      branch: level.branch,
      bgmTrack: "permian",
      bodyClasses: ["sc-campaign-permian"],
      transientBodyClasses: ["sc-perm-body-arid", "sc-perm-body-crisis"],
      level,
      portraits: portraits || {},
      sceneArt: {
        perm_pangaea: level.art.pangaea,
        perm_siberian_traps: level.art.siberianTraps,
        perm_great_dying: level.art.greatDying,
        [isSyn ? "perm_a_fossil" : "perm_b_fossil"]: level.art.fossil,
        perm_firekeeper: level.art.firekeeper
      },
      traitIcons: isSyn ? SYN_TRAIT_ICONS : SAU_TRAIT_ICONS,
      initialGameConfig: {
        currentEraBuffs: [],
        currentEvent: "二叠纪 盘古超大陆",
        currentEventDesc: "干热辽阔的新大陆，生态角逐刚刚开始。"
      },
      createRunState: () => ({
        permIntroCalloutsDone: false,
        permSeenRefillSpecies: new Set(),
        permTraits: new Set(),
        permM1: false,
        permM2: false,
        permM3: false,
        permPeakModalDone: false,
        permO1Done: false,
        permO2Done: false,
        permO3Done: false,
        permD1Done: false,
        permD2Done: false,
        permD3Done: false,
        permBossArrived: false,
        permCrisisIntroDone: false,
        permDiscardsDone: 0,
        permFirstWrongCp: null,
        permDiscardHistory: {},
        permConsecutivePreyMiss: 0,
        permCompetedRivalHurt: false,
        permMissedFourChecked: false,
        permTotalFeeds: 0,
        permKills: 0,
        permHatchUsed: false,
        permFormId: isSyn ? "archaeothyris" : "youngina",
        permIsFireKeeper: false,
        permPostCrisisRepro: 0,
        permPendingRepro: false,
        permReproCd: 0,
        permHerbExtinctRound: null,
        permLastAmbushRound: -9,
        permAmbushArmed: null
      }),
      start: (engine, skipIntro = false) => {
        if (!isBranchUnlocked(engine.ledger, level.branch)) return;
        warmPermAssets(level, portraits);
        engine._prepareChapterStart(chapterId, { recordGenericAttempt: true });
        engine.chapterId = chapterId;
        ensurePermBgm();
        if (skipIntro) {
          engine._beginMatch();
        } else {
          engine._playIntroSlide(0);
        }
      },
      onBeginMatch: (engine) => {
        permHydrateRosterFields(engine.game, level);
        warmPermAssets(level, portraits);
        ensurePermBgm();
        setPermBodyTone("sc-perm-body-arid");
        engine._addLog(`🌍 ${level.title} 正式开始！`, "round");
        engine._emitBanner("era", level.chapterName, level.chapterSubtitle, level.goalShort);
        engine._pushState(true);
        engine._permRunRound(1);
      },
      getGoalText: (engine) => {
        const r = engine.game?.roundNum || 1;
        const rs = engine.runState || {};
        const tag = `（第${r}/${level.maxRounds}回合）`;
        if (r <= 9) return `目标：淘汰1号位对手或累计捕食四次（${Math.min(4, rs.permTotalFeeds || 0)}/4），确立主导权${tag}`;
        if (r <= 15) return `目标：解除构型过载损耗并在狼蜥兽压迫下守住血线${tag}`;
        if (r <= 20) return `目标：顶住干热损耗与狼蜥兽的压迫${tag}`;
        return `目标：熬过第28回合 + 保住食草 + 灾变繁殖 ${rs.permPostCrisisRepro || 0}/2${tag}`;
      },
      getBarTraitState: (engine) => {
        const me = engine.game.players[level.playerPid];
        const split = typeof engine._splitSolidifiedTraits === "function"
          ? engine._splitSolidifiedTraits(me)
          : { currentTraits: me?.traits || [], solidifiedTraits: [] };
        const r = engine.game?.roundNum || 1;
        return {
          iconKey: r >= 21 ? "perm_volcano" : (isSyn ? "perm_syn" : "perm_sau"),
          iconHtml: r >= 21 ? PERM_BAR_ICONS.volcano : (isSyn ? PERM_BAR_ICONS.synapsid : PERM_BAR_ICONS.sauropsid),
          text: `本关特征(${split.currentTraits.length}) · 已固化(${split.solidifiedTraits.length})`,
          urgent: false
        };
      },
      decorateCard: (engine, p, card) => {
        if (!p.alive && !p.isSelf && card._parts) {
          const label = p.exitLabel || "已淘汰";
          if (card._parts.hpNumber) card._parts.hpNumber.textContent = label;
          if (card._parts.fossilSlot) {
            card._parts.fossilSlot.innerHTML = `<span class="fossil-stamp" aria-hidden="true">${escapeHtml(label)}</span>`;
          }
        }
        if (isPlant(p) && p.alive && card._parts) {
          const cap = p.maxPlantHp || 9;
          if (card._parts.hpNumber) card._parts.hpNumber.textContent = `${fmtHp(p.hp)}`;
          if (card._parts.hpBar) card._parts.hpBar.style.width = `${Math.min(100, Math.max(0, (p.hp / cap) * 100))}%`;
        }
        if (p.isSelf && card._parts && card._parts.attrs && typeof engine._renderIconOnlyTraitRow === "function") {
          engine._renderIconOnlyTraitRow(p, card);
          return true;
        }
        return false;
      },
      getFailureView: (engine, reason, retryMode) => {
        const ch = getChapterLedger(engine.ledger, chapterId);
        const maxLevel = (retryMode && typeof retryMode === "object" && typeof retryMode.permDiscardLevel === "number")
          ? retryMode.permDiscardLevel
          : (engine.runState.permDiscardsDone || 0);
        const eligible = CP_ORDER.filter(key => engine.checkpoints && engine.checkpoints[key]);
        const rs = engine.runState || {};
        const hist = rs.permDiscardHistory || {};
        const computedFirstWrong = CP_ORDER.find(k => ["B1", "B2", "B3"].includes(hist[k])) || rs.permFirstWrongCp || null;
        const isChoiceFail = Boolean(computedFirstWrong && !rs.permIsFireKeeper);
        const recommended = (isChoiceFail && eligible.includes(computedFirstWrong)) ? computedFirstWrong : null;
        const customRetryHtml = eligible.map(key => {
          const label = CP_LABELS[key] || key;
          if (key === recommended) {
            return `<button type="button" data-perm-cp="${escapeHtml(key)}" class="sc-lobby-btn-primary px-4 py-2 rounded-xl text-xs sm:text-sm">${escapeHtml(label)}（推荐）</button>`;
          }
          return `<button type="button" data-perm-cp="${escapeHtml(key)}" class="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sky-100 text-xs transition">${escapeHtml(label)}</button>`;
        }).join("");
        return {
          scene: isSyn ? "perm_a_fossil" : "perm_b_fossil",
          logSummary: `📜 演化日志已记录：第 ${ch.attempts} 次二叠纪试错，已解锁记录 ${ch.notes.length} 项`,
          restartLabel: "快速重开（跳过开场）",
          customRetryHtml,
          bindCustomEvents: (eng) => {
            document.querySelectorAll("[data-perm-cp]").forEach(btn => {
              btn.onclick = () => {
                safeSound("click");
                eng._hideCinema();
                resumePermCheckpoint(eng, btn.dataset.permCp);
              };
            });
          }
        };
      },
      onExit: (engine) => {
        engine.checkpoints = {};
        clearPermFxOverlays();
        setPermBodyTone("");
      },
      readArchive: (ledger) => {
        const ch = getChapterLedger(ledger, chapterId);
        const savedChoices = Array.isArray(ch.choices) ? ch.choices : [];
        const wrongChoiceDefs = isSyn
          ? [
              { id: "wrong_B1", traitKey: "B1", key: "误弃", label: "放弃【分化齿列】", deathTitle: "失去精细咀嚼分工，末日微小型猎物难以消化吸收" },
              { id: "wrong_B2", traitKey: "B2", key: "误弃", label: "放弃【骨质次生腭】", deathTitle: "口鼻通道未能分隔，低氧焦土中进食与换气顾此失彼" },
              { id: "wrong_B3", traitKey: "B3", key: "误弃", label: "放弃【触须与穴居】", deathTitle: "失去钻穴避难能力，酷热酸雨降临时无处藏身" }
            ]
          : [
              { id: "wrong_B1", traitKey: "B1", key: "误弃", label: "放弃【尿酸排泄】", deathTitle: "失去极度节水的排泄通路，在干热内陆加速脱水" },
              { id: "wrong_B2", traitKey: "B2", key: "误弃", label: "放弃【轻颅直立步态】", deathTitle: "失去轻盈敏捷的奔袭步态，在稀薄空气中寸步难行" },
              { id: "wrong_B3", traitKey: "B3", key: "误弃", label: "放弃【单向气囊呼吸】", deathTitle: "停留在低效双向潮汐呼吸，难以熬过二叠纪末低氧大气" }
            ];
        const allChoices = wrongChoiceDefs.map(item => ({
          ...item,
          unlocked: savedChoices.some(c => c === item.id || c.endsWith(`_${item.traitKey}`))
        }));
        const collected = allChoices.filter(c => c.unlocked);
        const miracles = (level.miracles || []).map(m => ({
          ...m,
          unlocked: (ch.miracles || []).includes(m.id)
        }));
        return {
          attempts: ch.attempts,
          cleared: ch.cleared,
          allChoices,
          collected,
          totalChoices: allChoices.length,
          choiceTitle: isSyn ? "二叠纪 · 合弓纲线 错误选项图鉴" : "二叠纪 · 蜥形纲线 错误选项图鉴",
          miracles,
          choiceCountLabel: "已解锁错误选项",
          notesTitle: isSyn ? "二叠纪合弓纲演化观察笔记" : "二叠纪蜥形纲演化观察笔记",
          notes: (level.archiveNotes || []).map(item => ({
            title: item.title,
            unlocked: (ch.notes || []).includes(item.id),
            text: item.text
          })),
          traitHint: "完成本分支二叠纪火种留存可永久记录对应支系演化特征。",
          traits: ch.cleared
            ? [
                "脊椎", "次生颌", "颌齿", "髓鞘", "成对鼻孔", "颈关节雏形",
                "三对半规管", "高效肾脏", "原始肺", "承重四肢", "登陆",
                "唾液腺与肌肉舌", "角质鳞片", "双循环心脏", "羊膜卵",
                isSyn ? "单下颞颥孔" : "双颞颥孔",
                ...(isSyn ? ["分化齿列", "骨质次生腭", "触须与穴居"] : ["尿酸排泄", "轻颅直立步态", "单向气囊呼吸"])
              ]
            : []
        };
      }
    };
  }

  Shared.registerChapter(createChapterPlugin("permian_synapsid", synLevel, global.PERMIAN_SYNAPSID_PORTRAITS));
  Shared.registerChapter(createChapterPlugin("permian_sauropsid", sauLevel, global.PERMIAN_SAUROPSID_PORTRAITS));
})(window);
