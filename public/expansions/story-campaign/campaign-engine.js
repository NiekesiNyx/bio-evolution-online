// ============================================================================
// 《竞生岛》单机剧情战役 · 启动入口（模块装配完成后的统一挂载）
// 路径：public/expansions/story-campaign/campaign-engine.js
// 模块加载顺序：
//   1. 关卡剧本数据：cambrian-level1.js / ordovician-level2.js / silurian-level3.js / ...
//   2. 引擎公共层：engine/campaign-shared.js → engine/campaign-core.js
//   3. 各关卡状态机：engine/cambrian-engine.js / engine/ordovician-engine.js / engine/silurian-engine.js / ...
//   4. 启动入口：campaign-engine.js（本文件）
// ============================================================================

(function (global) {
  "use strict";

  function boot() {
    if (global.StoryCampaign && typeof global.StoryCampaign.install === "function") {
      global.StoryCampaign.install();
    }
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", boot);
    } else {
      boot();
    }
  }
})(window);
