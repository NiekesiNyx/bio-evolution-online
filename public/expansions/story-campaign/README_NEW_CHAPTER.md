# 单机剧情新章节开发规范（v3.0 演化博弈版）

本目录采用**插件化章节解耦架构**，内置**演化奇迹、可折叠科普框、已固化进化特征、公平六面骰博弈与立体生态叙事**。开发白垩纪及后续新纪元章节时，请以 `CHAPTER_CONTRACT.md` 为最高设计契约，并按本规范接入插件。

## 1. 核心玩法与工程红线

1. **三选一 + 随机位置即死彩蛋**：每道演化抉择含 1 正史、1 合理错选（有真实增益与代价，继续对局）、1 离谱即死彩蛋（位置打乱，选中立即置 `hp = 0`、`alive = false`、`active = false` 停机结算）。排除彩蛋后正史选项多数靠下。
2. **胜率区间与绝对公平**：正史 `80%–99%`，单题错选 `20%–40%`，多题错选 `> 15%`（严禁 `0%`）。严禁假骰子、暗改概率、AI 锁血、连败保底与超过 `6` 的非植物血量上限；最小血量单位为 `0.5`。
3. **演化奇迹与解锁控制**：非正史通关调用 `engine._showMiracleVictoryScreen(miracle, opts)` 诞生平行新物种（归类为 5–6 种核心奇迹），收录演化日志但不解锁下一关；仅正史全对通关设置 `cleared = true` 解锁下一关。
4. **立体生态 + 威胁前置 + 地质预警**：避免单一寄生虫反复绕圈，推荐构建“地面 + 空中/水域 + 体内寄生”立体夹击；禁止开场白送核心特征，先受实战威胁再出抉择；所有地质/气候/霸主事件至少提前 1 回合预警。
5. **自然纪录片文风与双栏金色选项**：使用 `Shared.buildChoiceOptionHtml` 与 `Shared.buildScienceBoxHtml(..., false)`；剧情与结算文案禁用“第 X 回合”“下回合起”“血量 -X”等机制播报及重程度词，精确数值仅放在特征 `desc` 与作弊手册中。
6. **协程防抢跑与分线隔离**：引擎循环绑定 `_runSeq` 令牌并及时清空 `myPrompt`、置 `phase = "ai"`；双阶段解锁型支线（参考 `jurassic-engine.js`）必须用显性路径标记彻底隔离两套分支的事件、目标与技能文案，并按分线独立跑 1,000 局蒙特卡洛模拟。

## 2. 章节插件接口清单（`registerChapter`）

| 字段 / 钩子 | 作用 | 是否必填 |
| :--- | :--- | :--- |
| `id`, `level`, `start` | 章节唯一 ID、关卡配置、启动函数（兼容 `skipIntro`） | 必填 |
| `dlcId`, `storeUrl` | 免费章填 `null`；付费 DLC 填 Steam DLC ID | 必填 |
| `bgmTrack` | 本章专属 BGM 轨道名（配合 `Sound.preloadBgm`） | 推荐 |
| `portraits`, `sceneArt`, `specimenScenes`, `customSceneRenderers`, `traitIcons` | 本章立绘、场景图（带 `?v=` 并启用 `warmArt`）、标本框样式、自定义演出与多色特征 SVG 图标 | 按需 |
| `bodyClasses`, `transientBodyClasses` | 本章激活时挂在 `document.body` 的样式类 | 按需 |
| `initialGameConfig` | 初始 `currentEraBuffs` / `currentEvent` / `currentEventDesc` | 推荐 |
| `createRunState(engine)` | 本章专属 `runState` 初始字段（含 `firstWrongCp`、`eggCp` 与抉择记录） | 必填 |
| `onBeginMatch(engine)` | 序幕结束后调用，负责重置 `_runSeq`、开场横幅和启动第 1 回合 | 必填 |
| `getGoalText(engine)` / `getBarTraitState(engine)` | 顶栏目标与进化特征按钮（自动展示本关特征与已固化特征数） | 可选 |
| `decorateCard(engine, p, card)` / `onTraitClick(engine, traitKey)` | 卡牌定制（前序继承特征自动折叠入「🧬 已固化」） | 可选 |
| `getFailureView(engine, reason, retryMode)` | 失败化石图与全死因检查点回溯（有错选推荐 `firstWrongCp`，无错选不推荐） | 推荐 |
| `readArchive(ledger)` | 返回 `attempts / cleared / allChoices / notes / miracles / traits`，存档统一经 `Shared.getChapterLedger(ledger, id)` 持久化并自动兼容基因码 `EVO2-...` | 必填 |
