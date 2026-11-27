# 单机剧情新章节开发规范（给 AI Agent 的硬约束）

本目录已完成**彻底的插件化章节解耦**。后续开发 **泥盆纪 → 第四纪**（包括石炭/二叠纪的 **合弓纲 vs 蜥形纲** 分叉路线）时，请把以下规则直接发给负责写代码的 AI Agent：

## 1. 铁律：严禁修改核心公共文件
新增任何地质年代章节时，**禁止修改**以下 4 个核心文件：
- `public/expansions/story-campaign/campaign-shared.js`
- `public/expansions/story-campaign/campaign-core.js`
- `public/audio-engine.js`
- `public/js/main.js`

只需做两件事：
1. 参考 `CHAPTER_TEMPLATE.js`，新建本章的剧本数据与状态机文件（例如 `devonian-level4.js` + `devonian-engine.js`），并在文件末尾调用 `StoryCampaignShared.registerChapter({ ... })`。
2. 在 `public/index.html` 中，于 `campaign-core.js` 之后、`campaign-engine.js` 之前引入本章的 `<script defer>`。

## 2. 章节插件接口清单（`registerChapter`）
| 字段 / 钩子 | 作用 | 是否必填 |
| :--- | :--- | :--- |
| `id`, `level`, `start` | 章节唯一 ID、关卡配置对象、启动函数（内部直接调用 `engine._prepareChapterStart(id, { recordGenericAttempt: true })`） | 必填 |
| `dlcId`, `storeUrl` | 免费章填 `null`；付费 DLC 填 Steam DLC ID，大厅自动加锁并走 `Platform.hasDlc()` | 必填 |
| `bgmTrack` | 本章专属 BGM 轨道名（音频系统自动读取，无需改 `audio-engine.js`） | 推荐 |
| `portraits`, `sceneArt`, `specimenScenes`, `customSceneRenderers`, `traitIcons` | 本章所有立绘、场景图、标本框样式、自定义演出 HTML 与特征图标，注册时自动注入全局表 | 按需 |
| `bodyClasses`, `transientBodyClasses` | 本章激活时自动挂在 `document.body` 的样式类，退出时核心引擎自动清理 | 按需 |
| `initialGameConfig` | 初始 `currentEraBuffs` / `currentEvent` / `currentEventDesc` | 推荐 |
| `createRunState(engine)` | 返回本章专属的 `runState` 初始字段，核心引擎自动合并且存档点自动深拷贝（支持 `Set` / `Map` / 嵌套对象） | 按需 |
| `onBeginMatch(engine)` | 序幕结束后调用，负责开场日志、横幅和启动第 1 回合 | 必填 |
| `getGoalText(engine)` / `getBarTraitState(engine)` | 自定义顶栏目标与进化特征按钮（省略则使用默认通用渲染） | 可选 |
| `decorateCard(engine, p, card)` / `onTraitClick(engine, traitKey)` | 自定义卡牌特殊血条或特征交互（省略则自动渲染 `p.traits` 并弹出通用说明窗） | 可选 |
| `getFailureView(engine, reason, retryMode)` | 自定义失败化石图、试错日志与任意数量的存档点重试按钮（推荐使用 `engine.checkpoints[key]`） | 推荐 |
| `readArchive(ledger)` | 读取本章演化日志。**新章节务必使用 `Shared.getChapterLedger(ledger, CHAPTER_ID)`**，它已内置 `attempts / cleared / branch / choices / notes / flags`，自动兼容本地存档、Steam 云存档和基因码导入导出！ | 必填 |

## 3. 合弓纲 vs 蜥形纲分支存档建议
在分叉节点（如石炭纪末或二叠纪初）让玩家做出选择后，写入：
```js
const ch = Shared.getChapterLedger(engine.ledger, "carboniferous");
ch.branch = "synapsid"; // 或 "sauropsid"
Shared.saveLedger(engine.ledger);
```
后续分支章节在 `registerChapter` 中标记 `branch: "synapsid"` 或 `branch: "sauropsid"`，即可清晰区分两条演化线，且基因码 `EVO2-...` 会自动完整保存。
