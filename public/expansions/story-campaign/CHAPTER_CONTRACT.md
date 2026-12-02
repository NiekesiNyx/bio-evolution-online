# 《竞生岛：生命编年史》单机新关卡开发硬性契约（CHAPTER_CONTRACT）

> **致协开发 AI**：本文件是从第 1–8 关实战代码提炼出的**不可违背硬性接口与一致性规范**。开发新关卡（如第 9 关白垩纪及后续章节）前必须通读本契约，以 `triassic-engine.js` / `jurassic-engine.js` 为结构骨架，**禁止另起炉灶发明新 CSS 类名或字段名**。交付前必须执行 `node scripts/build-assets.js` 与 `node scripts/lint-campaign.js` 且全部通过。

---

## 一、数据结构与卡牌字段硬契约

1. **角色花名册（`level.roster`）**
   - 每位角色必须包含完整字段：`pid`、`name`、`species`、`emoji`、`role`、`roleId`、**`taxonomicGroup`**（缺此项会导致卡牌标题栏 `【我】` 图标错位）、`hp`、`maxHp`、`attributes`、`talent`、`isSelf`。
   - 寄生虫角色必须使用 **`finalHostId`**（数字或 `null`）与 **`intermediateHostIds`**（数字数组），**严禁**使用 `parasiteHost` 或 `intermediateHosts`（否则卡牌无法显示 `终宿主/中间宿主` 状态标签）。
2. **进化特征（`traits`）继承与写入**
   - 玩家初始 `roster[playerPid].traits` 必须是完整继承自上一关通关状态的**对象数组** `[{ id, name, desc }, ...]`，**严禁**简写成 3 个字符串占位符。
   - 抉择获得新特征时必须 push 对象 `{ id: opt.traitId, name: opt.name, desc: opt.desc }`；移除旧特征（如胎盘取代羊膜卵）须同时兼容 `id` 与 `name` 匹配。
   - 本关新增的每一个 `traitId` 必须在引擎的 `*_TRAIT_ICONS` 中配置专属 SVG 图标，并通过 `registerChapter({ traitIcons })` 注册。所有特征图标必须统一采用 **`class="sc-jaw-icon" viewBox="0 0 36 22"` 的多色填色+描边徽章风格**（`#fde68a`、`#fef3c7`、`#b45309`、`#0d9488` 等），严禁使用 `24x24` `currentColor` 单色线框。

---

## 二、弹窗 HTML / CSS 与文字排版硬契约

1. **科普框统一模板（严禁使用未定义的 `sc-sci-box`）**
   ```html
   <div class="mt-3 p-2.5 rounded-xl bg-emerald-950/50 border border-emerald-400/35">
     <div class="text-xs text-emerald-300">🔬 ${escapeHtml(scienceTitle || "古生物科普")}</div>
     <p class="text-xs text-[#d6ebe2] mt-1 leading-relaxed whitespace-pre-line">${escapeHtml(scienceBody)}</p>
   </div>
   ```
   - `scienceTitle` 数据本身**不要**带 `🔬` 图标，由渲染层统一补 `🔬 ` 前缀，防止出现双 `🔬 🔬`。
2. **选择题按钮统一模板（第 3 关起全关统一）**
   - 外层容器统一用 `<div class="mt-3 grid grid-cols-1 gap-2">`，选项按钮统一用 `class="sc-milestone-option text-left"`。
   - 若某选项需要前置解锁（如 8B 鸟类线首局上锁），**只显示锁定态标题**，严禁在锁定按钮上写剧透解锁方法或暗示玩家先去死一遍。
3. **失败弹窗（`_showFailureScreen`）必传字段**
   - 调用 `this._showFailureScreen(reason, retryMode)` 时，`reason` **必须**包含 `kicker`、`title`、`body`（**严禁**传 `text` 代替 `body`，否则死亡正文空白），可选 `scienceTitle`、`scienceBody`。
   - `getFailureView` 必须返回本关专属化石台场景键（如 `jur_fossil`），并在 `registerChapter({ sceneArt })` 中注册对应 `.webp` 路径。
   - 推荐重试点必须指向**首次选错的检查点**（`firstWrongCp`），而不是固定最后一个检查点。
4. **纯文本禁令与弹窗停顿**
   - 剧情、科普、日志、死亡文案中**严禁**出现 Markdown `**粗体**`、HTML 标签 `<b>/<i>/<br>`、以及“已灭绝”字样。
   - 所有剧情/事件/抉择弹窗弹出前必须有 `420–650ms` 停顿（`await this._sleep(...)` 或 `preDelayMs`），禁止行动刚结束瞬间突兀弹窗。
   - 特殊生物规则（如昼夜体能差异、首次地面踩踏、种间体型悬殊反扑）尽量在**玩家首次触发时**弹出纯生物学解释弹窗，不要在开场写成生硬的规则说明书。

---

## 三、核心规则与对局状态硬契约

1. **当前行动高光（`this.game.activePid`）**
   - 寄生虫、竞争掠食者、玩家、食草动物每次行动前必须显式设置 `this.game.activePid = pid` 并 `_pushState(false)`，回合结束时清空为 `null`。
2. **潜行伏击（`stealth_ambush`）**
   - 可用条件必须包含 **`!usedPred`**（先捕食后禁止再点潜行伏击绕过冷却）与冷却检查。
   - 蓄力时必须写入 `me.stealthAmbushTargetId = target.pid` 与 `me.stealthAmbushRound = r + 1`（让卡牌显示 `潜行` 标签）；触发时造成 `-3` 伤害、自身 `+2` 血且无视防御与反击，结算后清空。
3. **迁徙（`migrate`）与开局按钮**
   - 按钮文案保持与联机房一致的简洁格式（`🏃 迁徙 (3回合防新寄生+X血)`），**不要**在按钮上附加剧透或额外风险标签；若本关修改了迁徙回血值（如侏罗纪 `+1.5`），在 `initialGameConfig` 设置 `migrateHealAmt`，并在开场文案自然说明。
   - 若关卡设置了阶段达标门槛（如捕食次数、血量线），顶部 `getGoalText` 在玩家提前达标后必须立刻切换为 `✅ 已达标，稳住血线迎接第 X 回合...` 提示，避免玩家误以为卡关。
4. **快速重开兼容**
   - `start: (engine, opts = {}) => ...` 必须兼容 `opts === true || (opts && opts.skipIntro)`。
5. **演化作弊手册与彩蛋指南同步**
   - 新关卡必须在引擎中挂载 `_getCheatGuideChapters` 与演化日志彩蛋解锁方法，且数值/胜率必须与最新蒙特卡洛模拟结果一致。

---

## 四、资源与验证硬契约

1. **图片规范**：所有新建 `.webp` 立绘与场景图尽量控制在 **≤100 KB**；四足动物立绘必须严格核对解剖学指/趾数（绝大多数 5/5，兽脚类/特殊类群如腔骨龙前 4 后 3、始盗龙/板龙前 5 后 4）。
2. **对抗性模拟测试（`scripts/simulate-<era>.js`）**：
   - 正路最优策略胜率目标 **80%–95%**，错选路线必须配合**极限苟活/绝食卡点机器人**实测胜率 **0.0%** 且检查 `maxRoundReached` 不超过设计死亡窗口。
3. **交付前必跑命令**：
   ```bash
   node scripts/lint-campaign.js
   node scripts/build-assets.js
   ```

---

## 附：开新关卡时可直接复制给 AI 的启动指令

> 请先阅读 `public/expansions/story-campaign/CHAPTER_CONTRACT.md` 与《游戏规则（最高解释）》。以 `triassic-engine.js` 和 `jurassic-engine.js` 为代码骨架开发第 X 关，严格遵守契约中的字段名、弹窗样式、特征继承与规则守卫。开发完成后必须运行 `node scripts/lint-campaign.js`、`node scripts/build-assets.js` 以及对应的对抗性蒙特卡洛模拟脚本，确保 0 报错后再交付。
