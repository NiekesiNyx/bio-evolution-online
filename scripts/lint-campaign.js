#!/usr/bin/env node
/**
 * 《竞生岛：生命编年史》单机战役跨章节一致性自动体检脚本
 * 用法：node scripts/lint-campaign.js
 *
 * 检查项：
 * 1. JS 语法检查（全部 story-campaign/*.js）
 * 2. 禁用字段与未定义 CSS 类检查（parasiteHost / intermediateHosts / sc-sci-box）
 * 3. 花名册 taxonomicGroup、traits 对象格式检查
 * 4. 引擎 activePid、stealth_ambush !usedPred 守卫、_showFailureScreen body/kicker 检查
 * 5. 文案格式检查（禁止 Markdown **、裸 HTML <b>/<i>/<br>、双 🔬 图标）
 * 6. 图片资源存在性与体积检查（立绘建议 <= 105 KB）
 */

"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");
const SC_DIR = path.join(ROOT, "public/expansions/story-campaign");

const errors = [];
const warnings = [];

function err(file, msg) {
  errors.push(`[ERROR] ${file}: ${msg}`);
}
function warn(file, msg) {
  warnings.push(`[WARN]  ${file}: ${msg}`);
}

const allFiles = fs.readdirSync(SC_DIR).filter(f => f.endsWith(".js") && f !== "CHAPTER_TEMPLATE.js").sort();

for (const file of allFiles) {
  const fullPath = path.join(SC_DIR, file);
  const src = fs.readFileSync(fullPath, "utf8");
  const lines = src.split(/\r?\n/);

  // 1. 语法检查
  try {
    new vm.Script(src, { filename: file });
  } catch (e) {
    err(file, `语法错误: ${e.message}`);
  }

  // 2. 禁用字段与未定义 CSS 类
  if (/\bparasiteHost\b/.test(src)) {
    err(file, "发现禁用字段名 `parasiteHost`，请改用 `finalHostId`（否则卡牌无法显示终宿主标签）");
  }
  if (/\bintermediateHosts\b/.test(src)) {
    err(file, "发现禁用字段名 `intermediateHosts`，请改用 `intermediateHostIds`（否则卡牌无法显示中间宿主标签）");
  }
  if (/\bsc-sci-box\b/.test(src)) {
    err(file, "发现未定义样式类 `sc-sci-box`，请改用标准科普框 `bg-emerald-950/50 border border-emerald-400/35`");
  }

  // 3. 文案格式检查（排除 campaign-core.js 里的 UI 结构 HTML）
  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    if (trimmed.startsWith("//") || trimmed.startsWith("*")) return;
    if (/\*\*[^*\n]+\*\*/.test(line)) {
      err(file, `第 ${idx + 1} 行发现 Markdown 粗体 \`**...**\`，游戏弹窗不解析 Markdown`);
    }
    if (file.includes("level") && /<(b|strong|i|br)\b/i.test(line)) {
      err(file, `第 ${idx + 1} 行关卡文案中发现裸 HTML 标签，请改用纯文本与 \\n\\n 分段`);
    }
    if (/🔬\s*🔬/.test(line)) {
      err(file, `第 ${idx + 1} 行发现重复的 \`🔬 🔬\` 图标`);
    }
  });

  // 4. 关卡数据文件（*level*.js）专项检查
  if (file.includes("level")) {
    const roleIds = (src.match(/roleId:\s*"/g) || []).length;
    const taxGroups = (src.match(/taxonomicGroup:\s*"/g) || []).length;
    if (roleIds > 0 && taxGroups < roleIds) {
      err(file, `roster 中共有 ${roleIds} 个 roleId，但只有 ${taxGroups} 个 taxonomicGroup（缺失会导致卡牌【我】图标错位）`);
    }

    // 检查玩家 traits 是否为对象数组而非纯字符串占位（第 6 关起强制对象格式）
    const isModernChapter = /level[6789]|level\d{2}/.test(file);
    if (isModernChapter) {
      const mTraits = src.match(/traits:\s*\[([\s\S]*?)\]/);
      if (!mTraits) {
        err(file, "未找到玩家继承进化特征 `traits: [...]`");
      } else {
        const inner = mTraits[1];
        const objCount = (inner.match(/\{\s*id:\s*"/g) || []).length;
        if (objCount < 10) {
          err(file, `继承 traits 对象数量异常（仅 ${objCount} 项），请确认已完整继承前序关卡所有 { id, name, desc } 特征`);
        }
      }
    }

    // 检查 scienceTitle 不应自带 🔬
    const sciTitles = [...src.matchAll(/scienceTitle:\s*"([^"]*)"/g)].map(m => m[1]);
    sciTitles.forEach(t => {
      if (t.includes("🔬")) {
        err(file, `scienceTitle "${t}" 不应自带 🔬，请交由引擎渲染层统一拼接`);
      }
    });

    // 检查引用的本地图片是否存在
    const webpRefs = [...src.matchAll(/([a-zA-Z0-9_-]+\.webp)/g)].map(m => m[1]);
    const uniqueRefs = [...new Set(webpRefs)];
    for (const imgName of uniqueRefs) {
      const p1 = path.join(SC_DIR, imgName);
      const p2 = path.join(ROOT, "public/assets", imgName);
      if (!fs.existsSync(p1) && !fs.existsSync(p2)) {
        err(file, `引用的图片文件不存在: ${imgName}`);
      }
    }
  }

  // 5. 章节引擎文件（*-engine.js）专项检查
  if (file.endsWith("-engine.js") && file !== "campaign-engine.js") {
    const isEarlyChapter = /^(cambrian|ordovician|silurian)-engine\.js$/.test(file);

    // 必须更新 activePid
    if (!/\bactivePid\b/.test(src)) {
      err(file, "引擎从未设置 `this.game.activePid`，对战时卡牌行动高光会卡死");
    }

    // 潜行伏击必须有 !usedPred 守卫（第 4 关起）
    if (!isEarlyChapter && src.includes("stealth_ambush") && !src.includes("!usedPred")) {
      err(file, "包含 `stealth_ambush` 但缺少 `!usedPred` 守卫，玩家可先捕食再伏击绕过冷却");
    }

    // 检查 _showFailureScreen 调用不能漏传 body 或误传 text
    const failCalls = [...src.matchAll(/_showFailureScreen\s*\(\s*\{([\s\S]*?)\}/g)];
    for (const fc of failCalls) {
      const blk = fc[1];
      if (/\btext\s*:/.test(blk) && !/\bbody\s*:/.test(blk)) {
        err(file, "_showFailureScreen 传入了 `text:` 而非 `body:`，会导致死亡界面正文空白");
      }
      if (!/\bkicker\s*:/.test(blk) && !blk.trim().startsWith("...")) {
        warn(file, "_showFailureScreen 建议传入 `kicker:` 字段以保持死亡界面眉标完整");
      }
    }

    // 检查注册钩子
    if (!src.includes("readArchive")) {
      err(file, "缺少 `readArchive` 演化日志读取钩子");
    }
    if (!src.includes("getFailureView")) {
      err(file, "缺少 `getFailureView` 失败界面配置钩子");
    }
    if (file !== "cambrian-engine.js" && !src.includes("bodyClasses:")) {
      err(file, "缺少 `bodyClasses` 棋盘背景样式类（会导致对局棋盘退回寒武纪海洋背景）");
    }
  }
}

// 6. 检查 story-campaign 目录下的立绘体积（仅提示 > 105 KB 的 portrait-*.webp）
const portraits = fs.readdirSync(SC_DIR).filter(f => f.startsWith("portrait-") && f.endsWith(".webp"));
for (const pf of portraits) {
  const sizeKb = fs.statSync(path.join(SC_DIR, pf)).size / 1024;
  if (sizeKb > 105) {
    warn(pf, `立绘体积 ${sizeKb.toFixed(1)} KB 超过 105 KB，建议压缩至 100 KB 以内`);
  }
}

console.log(`=== 竞生岛单机战役一致性体检（已扫描 ${allFiles.length} 个脚本, ${portraits.length} 张立绘）===`);
if (warnings.length) {
  console.log(`\n提示 (${warnings.length}):`);
  warnings.forEach(w => console.log("  " + w));
}
if (errors.length) {
  console.log(`\n错误 (${errors.length}):`);
  errors.forEach(e => console.log("  " + e));
  process.exit(1);
} else {
  console.log("\n✅ 全部跨章节一致性检查通过（0 错误）！");
}
