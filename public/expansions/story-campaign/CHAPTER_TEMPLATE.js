// ============================================================================
// 《竞生岛》单机剧情战役 · 新章节标准模板（泥盆纪 → 第四纪 / 合弓纲 & 蜥形纲分支）
// 使用说明：
//   1. 复制本文件为 <era>-levelN.js（或拆为 data + engine 两个文件）
//   2. 在 public/index.html 的 campaign-core.js 之后、campaign-engine.js 之前引入
//   3. 完全不需要修改 campaign-shared.js、campaign-core.js、audio-engine.js 或 main.js！
// ============================================================================

(function (global) {
  "use strict";

  const Shared = global.StoryCampaignShared;
  const StoryCampaign = global.StoryCampaign;
  if (!Shared || !StoryCampaign) return;

  const {
    saveLedger,
    getChapterLedger,
    copyRunState,
    clampHp,
    safeSound,
    warmArt,
    JAW_ICON,
    buildSceneHtml
  } = Shared;

  // 1. 本章唯一 ID 与元数据（示例：泥盆纪）
  const CHAPTER_ID = "devonian"; // 建议用英文年代名；分叉路线可用 "permian_synapsid" / "permian_sauropsid"
  const LEVEL_DATA = {
    id: "devonian_4",
    era: "泥盆纪",
    eraEn: "DEVONIAN · 419–359 Ma",
    title: "第四关 · 泥盆纪：鱼类时代与登陆前夜",
    chapterName: "泥盆纪浅海",
    chapterSubtitle: "鱼类时代与登陆前夜",
    maxRounds: 16,
    playerPid: 2,
    infinityHpValue: 999,
    goalShort: "演化出肉鳍与原始肺，在泥盆纪末大灭绝前成功登陆",
    // 本章立绘与场景图路径
    art: {
      prologue: "/expansions/story-campaign/scene-dev-prologue.webp",
      fossil: "/expansions/story-campaign/scene-dev-fossil.webp"
    },
    roster: [
      // 9 个席位（pid 0 寄生虫 → 1,2 食肉 → 3,4,5 食草 → 6,7,8 植物）
      // 玩家席位标记 isSelf: true，初始进化特征放入 traits: [{ name, desc }]
    ],
    introSlides: [
      // 开场序幕幻灯片
    ],
    copy: {
      infAlgaeTip: "基础生产者血量无穷大",
      deathReasons: {
        starvation: { kicker: "演化中断", title: "饥荒灭绝", body: "连续未成功捕食，种群消亡。" },
        freePlay: { kicker: "演化中断", title: "止步于泥盆纪", body: "你的支系未能熬过泥盆纪的生态洗牌。" }
      }
    }
  };

  // 本章物种立绘字典（会自动合并进全局 SPECIES_ART_URL，无需改核心代码）
  const PORTRAITS = {
    // "提塔利克鱼": "/expansions/story-campaign/portrait-tiktaalik.webp"
  };

  // 2. 本章私有状态机方法（可挂载到 StoryCampaign 或封装为局部函数）
  async function runDevonianRound(engine, roundNum) {
    if (!engine.active || engine.level !== LEVEL_DATA) return;
    engine.game.roundNum = roundNum;
    // TODO: 编写本章回合流程（可使用 engine._waitPrompt / engine._showNarrativeModal / engine._showFailureScreen）
  }

  // 3. 向核心引擎注册本章插件（核心引擎与音频/存档/大厅会自动接管其余全部流程）
  Shared.registerChapter({
    id: CHAPTER_ID,
    dlcId: "devonian_pack",         // null 表示免费本体章节；填 DLC ID 则自动启用 Steam DLC 鉴权锁
    storeUrl: "",                   // 可选：Web 端跳转 Steam 商店页 URL
    branch: null,                   // 可选：主线为 null；后续分叉可填 "synapsid"（合弓纲）或 "sauropsid"（蜥形纲）
    bgmTrack: "silurian",           // 直接复用已有曲目名，或在 audio-engine.js 新增曲目后填新名称
    bodyClasses: ["sc-campaign-ordovician"], // 本章激活时自动挂到 body 的样式类，退出时自动清理
    transientBodyClasses: [],       // 关卡中临时添加的样式类（如冰期特效），退出时一并自动清理
    parasiteHighHpLock: false,      // 是否开启“玩家连续高血量触发寄生虫宿主转换”
    competitiveRelease: false,      // 是否开启“同阵营退场触发竞争释放”
    isExtinctBoss: (p) => false,    // 可选：哪些 NPC 退场显示“已灭绝”而非“已撤离”
    level: LEVEL_DATA,
    portraits: PORTRAITS,
    sceneArt: {
      dev_prologue: LEVEL_DATA.art.prologue,
      dev_fossil: LEVEL_DATA.art.fossil
    },
    specimenScenes: ["dev_fossil"], // 需要使用“标本画框”样式的场景键名
    // customSceneRenderers: { ... }, // 可选：需要特殊 HTML 动画演出时在此注册
    // traitIcons: { ... },           // 可选：本章新增的进化特征 SVG 图标
    initialGameConfig: {
      currentEraBuffs: [],
      currentEvent: "泥盆纪鱼类时代",
      currentEventDesc: LEVEL_DATA.goalShort
    },

    // 本章专属运行时状态（会在每次开局自动与通用 runState 合并，存档点也会自动深拷贝）
    createRunState: () => ({
      // 示例：checkpointKey: null, chosenBranch: null
    }),

    // 启动入口：一行复用核心前置准备逻辑
    start: (engine, skipIntro = false) => {
      engine._prepareChapterStart(CHAPTER_ID, { recordGenericAttempt: true });
      if (skipIntro) {
        engine._beginMatch();
      } else {
        engine._playIntroSlide(0);
      }
    },

    // 开场序幕结束、正式进入第 1 回合时触发
    onBeginMatch: (engine) => {
      engine._addLog(`=== ${LEVEL_DATA.era} · ${LEVEL_DATA.chapterSubtitle} ===`, "round");
      engine._emitBanner("era", LEVEL_DATA.chapterName, LEVEL_DATA.chapterSubtitle, LEVEL_DATA.goalShort);
      engine._pushState(true);
      runDevonianRound(engine, 1);
    },

    // 顶栏目标文案（可选；不写则自动使用 LEVEL_DATA.goalShort + 回合数）
    getGoalText: (engine) => `目标：${LEVEL_DATA.goalShort}（R${engine.game.roundNum}/${LEVEL_DATA.maxRounds}）`,

    // 顶栏进化特征按钮状态（可选；不写则自动统计玩家 p.traits 数量）
    getBarTraitState: (engine) => {
      const me = engine.game.players[LEVEL_DATA.playerPid];
      const count = (me?.traits || []).length;
      return {
        iconKey: `${CHAPTER_ID}_${count}`,
        iconHtml: JAW_ICON,
        text: `进化特征(${count}) · 点击查看`,
        urgent: false
      };
    },

    // 可选：自定义卡牌渲染（返回 false 或省略则自动使用核心的通用 p.traits 渲染）
    // decorateCard: (engine, p, card) => false,

    // 可选：点击进化特征时的交互（省略则自动弹出通用进化特征说明弹窗）
    // onTraitClick: (engine, traitKey) => engine._showStandardTraitsModal(traitKey),

    // 失败界面配置（场景图、演化日志文案、自定义存档点重试按钮）
    getFailureView: (engine, reason, retryMode) => {
      const chLedger = getChapterLedger(engine.ledger, CHAPTER_ID);
      const retryButtons = [];
      // 示例：若在关卡中保存了 engine.checkpoints.mid = { game, runState }，可在此一键回档：
      if (engine.checkpoints.mid) {
        retryButtons.push({
          label: "回到关键节点重试",
          primary: true,
          onClick: () => {
            chLedger.attempts += 1;
            saveLedger(engine.ledger);
            engine.game = JSON.parse(JSON.stringify(engine.checkpoints.mid.game));
            engine.runState = copyRunState(engine.checkpoints.mid.runState);
            engine._pushState(true);
            runDevonianRound(engine, engine.game.roundNum);
          }
        });
      }
      return {
        scene: "dev_fossil",
        logSummary: `📜 演化日志已记录：第 ${chLedger.attempts} 次${LEVEL_DATA.era}试错`,
        retryButtons
      };
    },

    // 演化日志手账读取（所有新章节直接读写 getChapterLedger(ledger, CHAPTER_ID)，自动支持本地存档、Steam 云存档与基因码！）
    readArchive: (ledger) => {
      const ch = getChapterLedger(ledger, CHAPTER_ID);
      return {
        attempts: ch.attempts,
        cleared: ch.cleared,
        allChoices: [],
        collected: [],
        totalChoices: 0,
        choiceTitle: `${LEVEL_DATA.era} · 分支图鉴`,
        choiceCountLabel: "已探索分支",
        notesTitle: `${LEVEL_DATA.era}隐藏记录`,
        notes: [],
        traitHint: "通关后收藏本章进化特征。",
        traits: ch.cleared ? ledger.unlocked_traits : []
      };
    }
  });
})(window);
