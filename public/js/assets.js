// ============================================================================
// 1. 12 物种博物学油画立绘映射 + 单包预加载/预解码 + 精密矢量图标
// ============================================================================

const SPECIES_ART_URL = {
  "苔藓": "/assets/moss.jpg",
  "蕨类植物": "/assets/fern.jpg",
  "裸子植物": "/assets/gymnosperm.jpg",
  "被子植物": "/assets/angiosperm.jpg",
  "软体动物": "/assets/mollusk.jpg",
  "环节动物": "/assets/annelid.jpg",
  "节肢动物": "/assets/arthropod.jpg",
  "两栖类": "/assets/amphibian.jpg",
  "爬行类": "/assets/reptile.jpg",
  "鸟类": "/assets/bird.jpg",
  "哺乳类": "/assets/mammal.jpg",
  "寄生虫": "/assets/parasite.jpg"
};

const _decodedPortraitCache = new Map();
let _speciesPreloadStarted = false;
let _webpSupportPromise = null;

function detectWebpSupport() {
  if (_webpSupportPromise) return _webpSupportPromise;
  _webpSupportPromise = new Promise(resolve => {
    try {
      const img = new Image();
      img.onload = () => resolve(img.width > 0 && img.height > 0);
      img.onerror = () => resolve(false);
      img.src = "data:image/webp;base64,UklGRhoAAABXRUJQVlA4TA0AAAAvAAAAEAcQERGIiP4HAA==";
    } catch (e) {
      resolve(false);
    }
  });
  return _webpSupportPromise;
}

function decodeImageUrl(url, fetchPriority = "auto") {
  if (!url || _decodedPortraitCache.has(url)) return Promise.resolve();
  return new Promise(resolve => {
    const img = new Image();
    img.decoding = "async";
    img.fetchPriority = fetchPriority;
    _decodedPortraitCache.set(url, img);
    const canDecode = typeof img.decode === "function";
    if (!canDecode) {
      img.onload = resolve;
      img.onerror = resolve;
    }
    img.src = url;
    if (canDecode) img.decode().then(resolve, resolve);
  });
}

function swapRenderedPortraits() {
  try {
    document.querySelectorAll(".species-card[data-species]").forEach(card => {
      const sp = card.dataset.species;
      const nextUrl = sp && SPECIES_ART_URL[sp];
      const img = card.querySelector(".portrait-box img");
      if (img && nextUrl && img.getAttribute("src") !== nextUrl) {
        img.src = nextUrl;
        card._renderedArt = nextUrl;
      }
    });
  } catch (e) {}
}

async function preloadSpeciesAssets() {
  if (_speciesPreloadStarted) return;
  _speciesPreloadStarted = true;

  const supportsWebp = await detectWebpSupport();
  // 预加载岛屿背景图（优先 WebP，旧内核回退 JPG）
  decodeImageUrl(supportsWebp ? "/assets/island_bg.webp" : "/assets/island_bg.jpg");

  if (supportsWebp && typeof fetch === "function" && typeof URL !== "undefined" && typeof URL.createObjectURL === "function") {
    try {
      const packVer = window.__SPECIES_PACK_VER__ ? `?v=${window.__SPECIES_PACK_VER__}` : "";
      const res = await fetch(`/assets/species-pack.bin${packVer}`, { cache: "force-cache" });
      if (res.ok) {
        const buf = await res.arrayBuffer();
        if (buf.byteLength > 4) {
          const view = new DataView(buf);
          const headerLen = view.getUint32(0, false);
          const headerBytes = new Uint8Array(buf, 4, headerLen);
          const index = JSON.parse(new TextDecoder("utf-8").decode(headerBytes));
          const bodyOffset = 4 + headerLen;
          const urls = [];
          for (const [species, pair] of Object.entries(index)) {
            if (!Array.isArray(pair) || pair.length !== 2) continue;
            const [off, len] = pair;
            const slice = new Uint8Array(buf, bodyOffset + off, len);
            const blobUrl = URL.createObjectURL(new Blob([slice], { type: "image/webp" }));
            SPECIES_ART_URL[species] = blobUrl;
            urls.push(blobUrl);
          }
          swapRenderedPortraits();
          // 分批预解码到内存，避免主线程瞬时峰值
          for (let i = 0; i < urls.length; i += 4) {
            await Promise.all(urls.slice(i, i + 4).map(decodeImageUrl));
          }
          return;
        }
      }
    } catch (e) {
      // 网络异常或旧内核不支持时静默回退到单张预加载
    }
  }

  // 回退方案：按 3 张一组预加载并解码立绘，避免阻塞关键请求
  const fallbackUrls = Object.values(SPECIES_ART_URL);
  for (let i = 0; i < fallbackUrls.length; i += 3) {
    await Promise.all(fallbackUrls.slice(i, i + 3).map(decodeImageUrl));
  }
}

function getFxSvgGlyph(symbol, size = 24) {
  const s = `aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"`;
  if (symbol === "sword") return `<svg ${s}><path d="M14.5 17.5L3 6V3h3l11.5 11.5"/><path d="M13 19l6-6"/><path d="M16 16l4 4"/><path d="M19 21l2-2"/></svg>`;
  if (symbol === "shield") return `<svg ${s}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" fill="rgba(56,189,248,0.22)"/></svg>`;
  if (symbol === "cross") return `<svg ${s}><path d="M12 5v14M5 12h14" stroke-width="3.2"/></svg>`;
  if (symbol === "dice") return `<svg ${s}><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.2" fill="currentColor"/><circle cx="15.5" cy="8.5" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/><circle cx="8.5" cy="15.5" r="1.2" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.2" fill="currentColor"/></svg>`;
  if (symbol === "bond") return `<svg ${s}><circle cx="9" cy="12" r="5"/><circle cx="15" cy="12" r="5"/></svg>`;
  if (symbol === "toxin") return `<svg ${s}><path d="M9 3h6M10 3v5l-5 9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-9V3"/><path d="M7.5 15h9"/></svg>`;
  if (symbol === "parasite") return `<svg ${s}><circle cx="12" cy="12" r="5" fill="rgba(168,85,247,0.25)"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4M4.9 4.9l2.8 2.8M16.3 16.3l2.8 2.8M19.1 4.9l-2.8 2.8M7.7 16.3l-2.8 2.8"/></svg>`;
  if (symbol === "claw") return `<svg ${s}><path d="M8 5Q7 11 2.5 17M14 3Q13 11 6 20M20 4Q19 13 12 21"/></svg>`;
  if (symbol === "sprout") return `<svg ${s}><path d="M12 21v-9m0 4c0-6 3-9 9-9-1 6-4 9-9 9Zm0 0C6 16 3 13 3 7c6 0 9 3 9 9Z"/></svg>`;
  if (symbol === "egg") return `<svg ${s}><path d="M19 14c0 4-3 7-7 7s-7-3-7-7S8 3 12 3s7 7 7 11Z"/><path d="m7 13 4 2 2-3 4 2"/></svg>`;
  if (symbol === "clean") return `<svg ${s}><path d="M12 3c1.4 3.1 4 6 4 8.6a4 4 0 0 1-8 0C8 9 10.6 6.1 12 3Z"/><path d="M4.4 13.8C2.9 14.5 2 15.4 2 16.3 2 18.4 6.5 20 12 20s10-1.6 10-3.7c0-.9-.9-1.8-2.4-2.5"/></svg>`;
  if (symbol === "wave") return `<svg ${s}><path d="M3 12h1m3 0h1a4 4 0 1 1 8 0h1m3 0h1M4 17c4 3 12 3 16 0M4 7c4-3 12-3 16 0"/></svg>`;
  if (symbol === "ambush") return `<svg ${s}><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2v2M12 20v2"/></svg>`;
  if (symbol === "feather") return `<svg ${s}><path d="M3 21 17 7M6 17c-1-6 3-13 15-14-1 9-5 16-13 15m4-5V8m2 3h4"/></svg>`;
  if (symbol === "sun") return `<svg ${s}><circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2"/></svg>`;
  if (symbol === "archive") return `<svg ${s}><path d="M5 3h12a2 2 0 0 1 2 2v16H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm3 5h7m-7 4h7m-7 5h5"/></svg>`;
  if (symbol === "end") return `<svg ${s}><path d="m5 12 5 5 9-10"/></svg>`;
  return `<svg ${s}><circle cx="12" cy="12" r="6"/></svg>`;
}

// 去除后端按钮文字前自带的 emoji，让按钮呈现统一的博物学精致质感
function stripLeadingEmoji(str) {
  return String(str || "").replace(/^[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F\s]+/u, "").trim() || str;
}
