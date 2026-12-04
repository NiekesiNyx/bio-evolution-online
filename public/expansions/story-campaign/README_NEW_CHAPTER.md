# 单机剧情新章节开发规范（2.0 演化博弈版）

本目录采用**插件化章节解耦架构**，并内置**演化奇迹、可折叠科普框、已固化进化特征（泥盆纪起）与纪元解锁控制**。开发新章节或重构旧章节时，请同步阅读 `CHAPTER_CONTRACT.md` 与根目录 `ai_chapter_dev_guide.md`。

## 1. 核心玩法红线（必须遵守）
1. **三选一 + 随机位置即死彩蛋**：每道演化/危机题含 1 正史、1 合理错选（有真实增益与代价，继续对局）、1 离谱即死彩蛋（位置打乱，不固定在末尾）。
2. **胜率区间与双面权衡**：单题错选胜率 `20%–40%`，多题错选胜率 `> 15%`（严禁 0%）；正错选项均须有真实增益与代价，语气保持中性。
3. **演化奇迹与解锁控制**：非正史通关调用 `engine._showMiracleVictoryScreen(miracle, opts)` 诞生平行新物种（归类为约 6 种核心奇迹（轻量关 3–4 种）），收录演化日志但不解锁下一关；仅正史全对通关设置 `cleared = true` 解锁下一关。
4. **先威胁后选择 + 地质事件必预警**：禁止开场白送本关进化特征；每个地质事件或大灭绝前至少提前 1 回合给出预警。
5. **折叠科普与已固化特征**：科普框统一使用 `StoryCampaignShared.buildScienceBoxHtml(title, body)`；泥盆纪及以后核心引擎自动将前序继承特征折叠入“已固化的进化特征”。

## 2. 章节插件接口清单（`registerChapter`）
| 字段 / 钩子 | 作用 | 是否必填 |
| :--- | :--- | :--- |
| `id`, `level`, `start` | 章节唯一 ID、关卡配置、启动函数（兼容 `skipIntro`） | 必填 |
| `dlcId`, `storeUrl` | 免费章填 `null`；付费 DLC 填 Steam DLC ID | 必填 |
| `bgmTrack` | 本章专属 BGM 轨道名 | 推荐 |
| `portraits`, `sceneArt`, `specimenScenes`, `customSceneRenderers`, `traitIcons` | 本章立绘、场景图、标本框样式、自定义演出与多色特征 SVG 图标 | 按需 |
| `bodyClasses`, `transientBodyClasses` | 本章激活时挂在 `document.body` 的样式类 | 按需 |
| `initialGameConfig` | 初始 `currentEraBuffs` / `currentEvent` / `currentEventDesc` | 推荐 |
| `createRunState(engine)` | 本章专属 `runState` 初始字段（含 `firstWrongCp` 与抉择记录） | 必填 |
| `onBeginMatch(engine)` | 序幕结束后调用，负责开场日志、横幅和启动第 1 回合 | 必填 |
| `getGoalText(engine)` / `getBarTraitState(engine)` | 顶栏目标与进化特征按钮 | 可选 |
| `decorateCard(engine, p, card)` / `onTraitClick(engine, traitKey)` | 卡牌定制（泥盆纪起自动支持已固化特征折叠） | 可选 |
| `getFailureView(engine, reason, retryMode)` | 失败化石图与全死因检查点回溯（有错选推荐 `firstWrongCp`，无错选不推荐） | 推荐 |
| `readArchive(ledger)` | 返回 `attempts / cleared / allChoices / notes / miracles / traits`，存档统一经 `Shared.getChapterLedger(ledger, id)` 持久化并自动兼容基因码 `EVO2-...` | 必填 |
