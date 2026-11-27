// ============================================================================
// 《竞生岛》平台适配层（Web / Electron / Steamworks DLC · Cloud · Achievements · API Base）
// 路径：public/js/platform.js
// ============================================================================

(function (global) {
  "use strict";

  const DEV_DLC_KEY = "jingshengdao_dev_dlc_unlocks_v1";

  function readDevDlcMap() {
    try {
      const raw = global.localStorage && global.localStorage.getItem(DEV_DLC_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch (e) {
      return {};
    }
  }

  function writeDevDlcMap(map) {
    try {
      if (global.localStorage) {
        global.localStorage.setItem(DEV_DLC_KEY, JSON.stringify(map || {}));
      }
    } catch (e) {}
  }

  function getBridge() {
    return global.steamBridge || global.electronSteam || null;
  }

  const Platform = {
    get isSteam() {
      return Boolean(getBridge());
    },

    // 桌面端（Electron / Steam）可通过 window.API_BASE_URL 指定公网联机服务器，单机剧情则完全离线运行
    getApiBaseUrl() {
      const base = String(global.API_BASE_URL || "").trim();
      return base ? base.replace(/\/+$/, "") : "";
    },

    resolveApiUrl(urlPath) {
      const s = String(urlPath || "");
      if (/^https?:\/\//i.test(s)) return s;
      const base = this.getApiBaseUrl();
      if (!base) return s;
      return `${base}${s.startsWith("/") ? "" : "/"}${s}`;
    },

    // 免费章节（dlcId 为空）恒返回 true；付费 DLC 优先查询 Steamworks，Web 开发态可由本地测试开关控制
    hasDlc(dlcId) {
      if (!dlcId) return true;
      const bridge = getBridge();
      if (bridge && typeof bridge.isDlcInstalled === "function") {
        try {
          return Boolean(bridge.isDlcInstalled(dlcId));
        } catch (e) {
          return false;
        }
      }
      const devMap = readDevDlcMap();
      return Boolean(devMap[String(dlcId)]);
    },

    setDevDlcUnlocked(dlcId, unlocked = true) {
      if (!dlcId) return;
      const devMap = readDevDlcMap();
      devMap[String(dlcId)] = Boolean(unlocked);
      writeDevDlcMap(devMap);
    },

    openDlcStore(dlcId, fallbackUrl = "") {
      const bridge = getBridge();
      if (bridge && typeof bridge.openStoreOverlay === "function") {
        try {
          bridge.openStoreOverlay(dlcId);
          return true;
        } catch (e) {}
      }
      if (fallbackUrl && typeof global.open === "function") {
        global.open(fallbackUrl, "_blank", "noopener,noreferrer");
        return true;
      }
      if (typeof global.showToast === "function") {
        global.showToast("该扩展章节将在 Steam DLC 商店上线后开放解锁");
      }
      return false;
    },

    unlockAchievement(achievementId) {
      if (!achievementId) return false;
      const bridge = getBridge();
      if (bridge && typeof bridge.unlockAchievement === "function") {
        try {
          bridge.unlockAchievement(String(achievementId));
          return true;
        } catch (e) {}
      }
      return false;
    },

    // Steam Cloud 云存档钩子（Web 端静默跳过，由 localStorage 负责持久化）
    syncCloudSave(saveKey, jsonStr) {
      const bridge = getBridge();
      if (bridge && typeof bridge.writeCloudFile === "function") {
        try {
          bridge.writeCloudFile(`${saveKey}.json`, String(jsonStr || ""));
          return true;
        } catch (e) {}
      }
      return false;
    },

    readCloudSave(saveKey) {
      const bridge = getBridge();
      if (bridge && typeof bridge.readCloudFile === "function") {
        try {
          return bridge.readCloudFile(`${saveKey}.json`) || null;
        } catch (e) {}
      }
      return null;
    }
  };

  global.Platform = Platform;
})(window);
