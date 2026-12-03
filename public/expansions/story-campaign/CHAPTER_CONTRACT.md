# 《竞生岛：生命编年史》单机新关卡开发硬性契约（CHAPTER_CONTRACT 2.0）

> **致协开发 AI**：本文件是单机剧情战役**不可违背的硬性接口与玩法设计契约**。所有章节重构与新纪元开发前必须通读本契约。交付前必须执行 `node scripts/lint-campaign.js`、`node scripts/build-assets.js` 及全路线蒙特卡洛模拟脚本并全部通过。

---

## 一、玩法与数值硬契约（去考试化 + 演化奇迹）

1. **三选一结构与彩蛋随机分布**
   - 所有演化/危机选择题必须为**三选一**：`1` 个正史正确选项 + `1` 个合理错选（含真实增益与代价，继续对局） + `1` 个离谱即死彩蛋选项。
   - **严禁将彩蛋固定在最后一个选项**，同一关卡多题须打乱正史 / 错选 / 彩蛋的位置（A / B / C）。
2. **胜率红线与双向权衡（取代旧版“错选必死 0%”）**
   - **正史最优路线**：胜率 `80%–99%`。
   - **任意单题错选**：胜率 **`25%–40%`**（不得为 0%）。
   - **多题错选叠加**：胜率严格 **`> 15%`**（不得为 0%）。
   - **双面中性文案**：正史与错选均必须同时写明真实增益与真实代价，禁止从语气上剧透对错；严禁暗改种间竞争骰子或设置隐形必杀。
3. **演化奇迹与解锁红线**
   - 非正史答案通关必须调用 `this._showMiracleVictoryScreen(miracle, opts)` 进入独立**「演化奇迹」胜利页**，诞生专属新物种（含 `speciesName`、`latinName`、`scienceTitle`、`scienceBody` 解释“历史上为何此路不通 + 玩家为何通关”），收录至演化日志「✨ 演化奇迹」栏目，且**绝不设置 `cleared = true` 或解锁下一关**。
   - 按偏离正史的最核心特征，将所有错选通关路径归类为约 **3–4 种演化奇迹**。
   - 仅正史全对通关可标记 `cleared = true` 并解锁下一纪元。
4. **实战威胁驱动 + 地质事件前置预警**
   - 所有进化特征必须在玩家于实战中实际受损、遭遇强敌或观察到特殊事件后再弹出抉择，严禁开场直接白送本关核心特征。
   - 每个地质事件或大灭绝发生前，必须至少提前 1 回合向玩家呈现环境预警（场上变化或独立预警文案页）。

---

## 二、数据结构与卡牌字段硬契约

1. **角色花名册（`level.roster`）**
   - 每位角色必须包含完整字段：`pid`、`name`、`species`、`emoji`、`role`、`roleId`、`taxonomicGroup`、`hp`、`maxHp`、`attributes`、`talent`、`isSelf`。
   - 寄生虫角色必须使用 `finalHostId` 与 `intermediateHostIds`，严禁使用 `parasiteHost` 或 `intermediateHosts`。
2. **进化特征（`traits`）与“已固化的进化特征”**
   - 玩家初始 `traits` 仅包含真正从上一关继承的特征对象数组 `[{ id, name, desc }, ...]`（寒武纪初始为 `[]`，奥陶纪初始仅含 `primitive_spine`）。
   - **泥盆纪及以后**：核心引擎自动将初始继承特征折叠入玩家卡牌的**「🧬 已固化(N)」**按钮，主特征栏仅显示本关新增特征。
   - 每个新增 `traitId` 必须在 `traitIcons` 中注册 `viewBox="0 0 36 22"` 多色填色+描边徽章 SVG。

---

## 三、弹窗 HTML / CSS、折叠科普与状态硬契约

1. **可折叠科普框统一接口**
   - 统一调用 `StoryCampaignShared.buildScienceBoxHtml(title, body, false)` 渲染 `<details class="sc-science-details">`；`scienceTitle` 本身不带 `🔬`，由渲染层统一补齐。
2. **选择题与失败弹窗**
   - 选项容器统一用 `<div class="mt-3 grid grid-cols-1 gap-2">`，按钮用 `class="sc-milestone-option text-left"`。
   - `_showFailureScreen(reason, retryMode)` 必传 `kicker`、`title`、`body`（严禁传 `text` 代替 `body`）；推荐重试点必须指向**首次选错的检查点（`firstWrongCp`）**。
   - 严禁出现 Markdown `**粗体**`、裸 HTML `<b>/<i>/<br>`。弹窗前须保留 `420–650ms` 停顿。
3. **核心规则与日志/作弊同步**
   - 每次 NPC 与玩家行动前必须设置 `this.game.activePid = pid` 并 `_pushState(false)`。
   - 潜行伏击必须包含 `!usedPred` 守卫；`start(engine, opts)` 必须兼容 `skipIntro`。
   - `readArchive(ledger)` 必须返回 `miracles` 数组以驱动演化日志「✨ 演化奇迹」栏目；`_getCheatGuideChapters` 必须同步提供 `simRate` 与 `miracleSimRate`。

---

## 四、交付前必跑命令

```bash
node scripts/lint-campaign.js
node scripts/build-assets.js
node scripts/simulate-<era>.js 1000
```
