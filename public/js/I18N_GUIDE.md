# 《竞生岛》中英双语开发规范（给后续 AI Agent 的硬约束）

项目已完成**英文规范 ID（Canonical IDs）+ 双粒度多语言引擎（`I18n`）**基础设施改造。后续开发新章节或补全英文剧本时，请遵守以下 4 条铁律：

## 1. 严禁用中文显示文案做程序判断
- ❌ 禁止：`p.role === "植物"`、`target.species === "环节动物"`、`actor.taxonomicGroup === "无脊椎动物"`
- ✅ 必须使用 `public/js/game-ids.js`（浏览器为 `window.GameIds`，服务端为 `require("../public/js/game-ids")`）：
  ```js
  GameIds.isPlant(p)
  GameIds.isHerbivore(p)
  GameIds.isCarnivore(p)
  GameIds.isParasite(p)
  GameIds.isAnimal(p)
  GameIds.isSpecies(target, GameIds.SPECIES.ANNELID)
  GameIds.isTaxon(actor, GameIds.TAXON.INVERTEBRATE)
  GameIds.hasAttr(p, GameIds.ATTR.K_STRATEGY)
  ```
- 所有新数据对象建议同时携带规范 ID（如 `roleId / speciesId / eraId`），`GameIds.normalize*` 会自动兼容旧数据中的中文键名。

## 2. 技能与进化特征一律采用 `full` + `short` 双词条
英文平均比中文长 1.5–2 倍，为了防止按钮和卡面胶囊爆框：
- 字典中为长词条同时注册全称与短名（短名严格控制在 10–14 字符内）：
  ```js
  I18n.registerDict("en-US", {
    "trait.lobe_fin": "Proto-Lobe Fins",
    "trait.lobe_fin.short": "Lobe Fins"
  });
  ```
- 按钮/卡面胶囊调用 `I18n.tShort(key)` 或 `I18n.trait(id, { short: true })`；详情弹窗与图鉴调用 `I18n.t(key)`。

## 3. 新章节自带双语字典注册（零侵入）
每个新章节（如泥盆纪 `devonian-level4.js`）在文件内直接调用：
```js
if (window.I18n) {
  I18n.registerDict("zh-CN", { "dev.title": "第四关 · 泥盆纪", ... });
  I18n.registerDict("en-US", { "dev.title": "Ch. 4 · Devonian", ... });
}
```
无需去修改 `public/js/i18n.js` 公共文件！

## 4. 静态 HTML 与语言态 CSS
- 静态文字统一加 `data-i18n="key"`，输入框占位符加 `data-i18n-placeholder="key"`。
- 切换语言时 `<html>` 自动挂上 `data-lang="en-US"`，需要针对英文微调字号/截断时，直接写 `:root[data-lang="en-US"] .your-class { ... }` 即可。
