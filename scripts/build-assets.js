"use strict";

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const ROOT = path.resolve(__dirname, "..");
const PUBLIC_DIR = path.join(ROOT, "public");

const CSS_SOURCES = [
  "css/utilities.css",
  "css/theme.css",
  "css/english.css"
];

const JS_SOURCES = [
  "js/platform.js",
  "js/game-ids.js",
  "js/i18n.js",
  "audio-engine.js",
  "js/assets.js",
  "js/fx.js",
  "js/utils.js",
  "js/network.js",
  "js/chat.js",
  "js/game-ui.js",
  "js/tutorial.js",
  "js/main.js",
  "js/english-catalog.js",
  "js/english-catalog-extra.js",
  "js/english-presentation.js"
];

function shortHash(buf) {
  return crypto.createHash("sha1").update(buf).digest("hex").slice(0, 8);
}

function concatFiles(relPaths, separator = "\n") {
  return relPaths.map(rel => {
    const fp = path.join(PUBLIC_DIR, rel);
    return fs.readFileSync(fp, "utf-8");
  }).join(separator);
}

function build() {
  const cssContent = concatFiles(CSS_SOURCES, "\n\n");
  const cssOut = path.join(PUBLIC_DIR, "css", "app.bundle.css");
  fs.writeFileSync(cssOut, cssContent, "utf-8");
  const cssHash = shortHash(Buffer.from(cssContent, "utf-8"));

  const packPath = path.join(PUBLIC_DIR, "assets", "species-pack.bin");
  const packVer = fs.existsSync(packPath) ? shortHash(fs.readFileSync(packPath)) : "";
  const packBanner = packVer ? `window.__SPECIES_PACK_VER__ = "${packVer}";\n` : "";
  const jsContent = packBanner + concatFiles(JS_SOURCES, "\n;\n");
  const jsOut = path.join(PUBLIC_DIR, "js", "app.bundle.js");
  fs.writeFileSync(jsOut, jsContent, "utf-8");
  const jsHash = shortHash(Buffer.from(jsContent, "utf-8"));

  const indexPath = path.join(PUBLIC_DIR, "index.html");
  let html = fs.readFileSync(indexPath, "utf-8");

  // 替换 CSS 为单包强缓存链接，同时预加载 WebP 背景图并延迟外部字体握手（避免阻塞国内手机端）
  const headCssBlockRe = /\s*<link rel="preconnect" href="https:\/\/fonts\.googleapis\.com">[\s\S]*?<link rel="stylesheet" href="\/css\/theme\.css" \/>/;
  const existingBundleCssRe = /\s*<!-- BUNDLE_CSS_START -->[\s\S]*?<!-- BUNDLE_CSS_END -->/;
  const newCssBlock = `
  <!-- BUNDLE_CSS_START -->
  <link rel="preload" as="image" href="/assets/island_bg.webp" type="image/webp" />
  <link rel="stylesheet" href="/css/app.bundle.css?v=${cssHash}" />
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=EB+Garamond:wght@500;600;700;800&family=Inter:wght@400;500;600;700;800&family=Noto+Serif+SC:wght@600;700;900&display=swap" rel="stylesheet" media="print" onload="this.media='all'">
  <!-- BUNDLE_CSS_END -->`;

  if (existingBundleCssRe.test(html)) {
    html = html.replace(existingBundleCssRe, newCssBlock);
  } else if (headCssBlockRe.test(html)) {
    html = html.replace(headCssBlockRe, newCssBlock);
  } else {
    throw new Error("Failed to locate CSS block in index.html");
  }

  // 替换 8 个独立 defer 脚本为 1 个合并脚本（减少移动端高 RTT 握手瀑布流）
  const origScriptsRe = /\s*<script defer src="\/audio-engine\.js"><\/script>[\s\S]*?<script defer src="\/js\/main\.js"><\/script>/;
  const existingBundleJsRe = /\s*<!-- BUNDLE_JS_START -->[\s\S]*?<!-- BUNDLE_JS_END -->/;
  const newJsBlock = `
  <!-- BUNDLE_JS_START -->
  <script defer src="/js/app.bundle.js?v=${jsHash}"></script>
  <!-- BUNDLE_JS_END -->`;

  if (existingBundleJsRe.test(html)) {
    html = html.replace(existingBundleJsRe, newJsBlock);
  } else if (origScriptsRe.test(html)) {
    html = html.replace(origScriptsRe, newJsBlock);
  } else {
    throw new Error("Failed to locate JS script block in index.html");
  }

  // 自动为所有单机剧情扩展脚本与样式刷新内容哈希，彻底杜绝 server/static.js immutable 强缓存命中旧版文件
  html = html.replace(
    /(\/expansions\/story-campaign\/[a-zA-Z0-9_.-]+\.(?:js|css))(?:\?v=[a-zA-Z0-9_-]+)?/g,
    (match, relUrl) => {
      const fp = path.join(PUBLIC_DIR, relUrl.slice(1));
      if (!fs.existsSync(fp)) return match;
      const h = shortHash(fs.readFileSync(fp));
      return `${relUrl}?v=${h}`;
    }
  );

  fs.writeFileSync(indexPath, html, "utf-8");
  console.log(`Built app.bundle.css (${(cssContent.length / 1024).toFixed(1)} KB, v=${cssHash})`);
  console.log(`Built app.bundle.js  (${(jsContent.length / 1024).toFixed(1)} KB, v=${jsHash})`);
}

build();
