// ============================================================================
// 《竞生岛》轻量中英双语国际化框架（i18n Foundation）
// 路径：public/js/i18n.js
// ============================================================================

(function (global) {
  "use strict";

  const LANG_STORAGE_KEY = "jingshengdao_lang_v1";
  const SUPPORTED_LANGS = ["zh-CN", "en-US"];

  const DICTS = {
    "zh-CN": {
      // 通用与 DLC
      "dlc.badge": "DLC 扩展",
      "dlc.locked_status": "🔒 DLC",
      "dlc.modal_kicker": "扩展剧情章节 · STEAM DLC",
      "dlc.modal_title": "解锁扩展章节：{name}",
      "dlc.modal_body": "寒武纪、奥陶纪与志留纪为免费本体章节；泥盆纪及后续全新地质年代剧情将作为付费 DLC 推出。购买并安装对应 DLC 后即可立即游玩。",
      "dlc.btn_store": "前往 Steam 商店查看",
      "dlc.btn_close": "暂不解锁",
      // 阵营与角色
      "role.parasite": "寄生虫",
      "role.carnivore": "食肉动物",
      "role.herbivore": "食草动物",
      "role.plant": "植物",
      // 进化特征（以英文稳定 traitId 为键）
      "trait.notochord": "脊索",
      "trait.primitive_spine": "原始脊椎",
      "trait.bony_armor": "骨质甲胄",
      "trait.lateral_line": "侧线",
      "trait.primitive_jaw": "初生颌",
      "trait.teeth": "颌齿",
      "trait.fin_spine": "粗大前鳍棘",
      "trait.thick_armor": "骨甲再加固",
      "trait.heavy_jaw_plate": "厚重颌板",
      "trait.myelin": "髓鞘",
      "trait.nostrils": "成对鼻孔",
      "trait.electro": "电感受器",
      "trait.brain_lobe": "强化脑叶",
      "trait.paired_fins": "灵活偶鳍",
      "trait.swim_bladder": "鱼鳔",
      "trait.semicircular": "三对半规管",
      "trait.neck_joint": "颈关节雏形",
      "trait.primitive_lung": "原始肺",
      "trait.lobe_fin": "肌质肉鳍雏形",
      "trait.choana": "内鼻孔雏形",
      "trait.shoulder": "强化肩带",
      "trait.cartilage": "全身软骨化",
      "trait.tail_fin": "宽大尾鳍",
      "trait.placoid": "楯鳞",
      "trait.multi_teeth": "多排替换齿"
    },
    "en-US": {
      // Common & DLC
      "dlc.badge": "DLC Expansion",
      "dlc.locked_status": "🔒 DLC",
      "dlc.modal_kicker": "EXPANSION CHAPTER · STEAM DLC",
      "dlc.modal_title": "Unlock Expansion Chapter: {name}",
      "dlc.modal_body": "Cambrian, Ordovician, and Silurian chapters are included free in the base game. Devonian and later geological eras are available as DLC expansions on Steam.",
      "dlc.btn_store": "View on Steam Store",
      "dlc.btn_close": "Maybe Later",
      // Roles
      "role.parasite": "Parasite",
      "role.carnivore": "Carnivore",
      "role.herbivore": "Herbivore",
      "role.plant": "Plant",
      // Evolutionary Traits (keyed by canonical traitId)
      "trait.notochord": "Notochord",
      "trait.primitive_spine": "Primitive Spine",
      "trait.bony_armor": "Bony Armor",
      "trait.lateral_line": "Lateral Line",
      "trait.primitive_jaw": "Primitive Jaw",
      "trait.teeth": "Jaw Teeth",
      "trait.fin_spine": "Fin Spines",
      "trait.thick_armor": "Reinforced Armor",
      "trait.heavy_jaw_plate": "Heavy Jaw Plate",
      "trait.myelin": "Myelin Sheath",
      "trait.nostrils": "Paired Nostrils",
      "trait.electro": "Electroreceptors",
      "trait.brain_lobe": "Enlarged Brain Lobes",
      "trait.paired_fins": "Flexible Paired Fins",
      "trait.swim_bladder": "Swim Bladder",
      "trait.semicircular": "Three Semicircular Canals",
      "trait.neck_joint": "Proto-Neck Joint",
      "trait.primitive_lung": "Primitive Lung",
      "trait.lobe_fin": "Proto-Lobe Fins",
      "trait.choana": "Proto-Choanae",
      "trait.shoulder": "Reinforced Shoulder Girdle",
      "trait.cartilage": "Cartilaginous Skeleton",
      "trait.tail_fin": "Broad Caudal Fin",
      "trait.placoid": "Placoid Scales",
      "trait.multi_teeth": "Multi-Row Replacement Teeth"
    }
  };

  function detectInitialLang() {
    try {
      const saved = global.localStorage && global.localStorage.getItem(LANG_STORAGE_KEY);
      if (saved && SUPPORTED_LANGS.includes(saved)) return saved;
    } catch (e) {}
    return "zh-CN";
  }

  let currentLang = detectInitialLang();
  const listeners = new Set();

  const I18n = {
    SUPPORTED_LANGS,

    getLang() {
      return currentLang;
    },

    setLang(lang) {
      const next = SUPPORTED_LANGS.includes(lang) ? lang : "zh-CN";
      if (next === currentLang) return currentLang;
      currentLang = next;
      try {
        if (global.localStorage) global.localStorage.setItem(LANG_STORAGE_KEY, currentLang);
      } catch (e) {}
      if (typeof document !== "undefined" && document.documentElement) {
        document.documentElement.lang = currentLang;
      }
      this.applyDom();
      listeners.forEach(fn => {
        try { fn(currentLang); } catch (e) {}
      });
      return currentLang;
    },

    registerDict(lang, entries) {
      if (!lang || !entries || typeof entries !== "object") return;
      if (!DICTS[lang]) DICTS[lang] = {};
      Object.assign(DICTS[lang], entries);
    },

    t(key, vars = null) {
      const dict = DICTS[currentLang] || DICTS["zh-CN"];
      let str = (dict && Object.prototype.hasOwnProperty.call(dict, key))
        ? dict[key]
        : (DICTS["zh-CN"][key] !== undefined ? DICTS["zh-CN"][key] : String(key));
      if (vars && typeof vars === "object") {
        str = str.replace(/\{([a-zA-Z0-9_]+)\}/g, (_, k) => (vars[k] !== undefined ? String(vars[k]) : `{${k}}`));
      }
      return str;
    },

    applyDom(root = typeof document !== "undefined" ? document : null) {
      if (!root || typeof root.querySelectorAll !== "function") return;
      root.querySelectorAll("[data-i18n]").forEach(el => {
        const key = el.getAttribute("data-i18n");
        if (key) el.textContent = this.t(key);
      });
      root.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
        const key = el.getAttribute("data-i18n-placeholder");
        if (key) el.setAttribute("placeholder", this.t(key));
      });
    },

    onChange(fn) {
      if (typeof fn === "function") listeners.add(fn);
      return () => listeners.delete(fn);
    }
  };

  global.I18n = I18n;
})(window);
