"use strict";

const fs = require("fs");
const path = require("path");
const zlib = require("zlib");
const crypto = require("crypto");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
  ".mp3": "audio/mpeg",
  ".m4a": "audio/mp4",
  ".bin": "application/octet-stream"
};

const COMPRESSIBLE_EXTS = new Set([".html", ".css", ".js", ".json", ".svg", ".txt"]);
const AUDIO_EXTS = new Set([".mp3", ".m4a"]);
const ASSET_EXTS = new Set([".jpg", ".jpeg", ".png", ".webp", ".svg", ".ico", ".bin", ".json"]);
const STAT_TTL_MS = 10000;

function createStaticHandler(publicDir, rootDir) {
  const resolvedPublic = path.resolve(publicDir);
  const cache = new Map();
  const audioCache = new Map();

  function getCachedFile(filePath) {
    const now = Date.now();
    const cached = cache.get(filePath);
    if (cached && (now - cached.checkedAt) < STAT_TTL_MS) {
      return cached;
    }

    let stat;
    try {
      stat = fs.statSync(filePath);
      if (!stat.isFile()) return null;
    } catch (e) {
      cache.delete(filePath);
      return null;
    }

    if (cached && cached.mtimeMs === stat.mtimeMs && cached.size === stat.size) {
      cached.checkedAt = now;
      return cached;
    }

    const raw = fs.readFileSync(filePath);
    const ext = path.extname(filePath).toLowerCase();
    const mime = MIME_TYPES[ext] || "application/octet-stream";
    const etag = `"${crypto.createHash("sha1").update(raw).digest("hex").slice(0, 16)}"`;
    const compressible = COMPRESSIBLE_EXTS.has(ext) && raw.length >= 512;
    const gzip = compressible ? zlib.gzipSync(raw, { level: 6 }) : null;
    let brotli = null;
    if (compressible && typeof zlib.brotliCompressSync === "function") {
      try {
        brotli = zlib.brotliCompressSync(raw, {
          params: {
            [zlib.constants.BROTLI_PARAM_QUALITY]: 5
          }
        });
      } catch (e) {
        brotli = null;
      }
    }

    const entry = { mtimeMs: stat.mtimeMs, size: stat.size, raw, gzip, brotli, mime, etag, checkedAt: now };
    cache.set(filePath, entry);
    return entry;
  }

  function getCachedAudio(filePath) {
    const now = Date.now();
    const cached = audioCache.get(filePath);
    if (cached && (now - cached.checkedAt) < STAT_TTL_MS) {
      return cached;
    }

    let stat;
    try {
      stat = fs.statSync(filePath);
      if (!stat.isFile()) return null;
    } catch (e) {
      audioCache.delete(filePath);
      return null;
    }

    if (cached && cached.mtimeMs === stat.mtimeMs && cached.size === stat.size) {
      cached.checkedAt = now;
      return cached;
    }

    const ext = path.extname(filePath).toLowerCase();
    const mime = MIME_TYPES[ext] || "application/octet-stream";
    const raw = fs.readFileSync(filePath);
    const etag = `"${stat.size.toString(16)}-${Math.floor(stat.mtimeMs).toString(16)}"`;
    const entry = { mtimeMs: stat.mtimeMs, size: stat.size, raw, mime, etag, checkedAt: now };
    audioCache.set(filePath, entry);
    return entry;
  }

  function hasVersionQuery(req) {
    const rawUrl = String(req.url || "");
    const qIdx = rawUrl.indexOf("?");
    if (qIdx === -1) return false;
    return /(?:^|&)v=[a-zA-Z0-9._-]+(?:&|$)/.test(rawUrl.slice(qIdx + 1));
  }

  function sendCachedFile(req, res, filePath, cacheControl) {
    const entry = getCachedFile(filePath);
    if (!entry) return false;

    const effectiveCache = hasVersionQuery(req) && cacheControl !== "no-store"
      ? "public, max-age=31536000, immutable"
      : cacheControl;

    const headers = {
      "Content-Type": entry.mime,
      "ETag": entry.etag,
      "Cache-Control": effectiveCache,
      "Vary": "Accept-Encoding",
      "X-Content-Type-Options": "nosniff"
    };

    if (req.headers["if-none-match"] === entry.etag) {
      res.writeHead(304, headers);
      res.end();
      return true;
    }

    const acceptEncoding = String(req.headers["accept-encoding"] || "");
    let body = entry.raw;
    if (entry.brotli && /\bbr\b/i.test(acceptEncoding)) {
      headers["Content-Encoding"] = "br";
      body = entry.brotli;
    } else if (entry.gzip && /\bgzip\b/i.test(acceptEncoding)) {
      headers["Content-Encoding"] = "gzip";
      body = entry.gzip;
    }

    headers["Content-Length"] = body.length;

    res.writeHead(200, headers);
    if (req.method === "HEAD") {
      res.end();
    } else {
      res.end(body);
    }
    return true;
  }

  function serveAudioRange(req, res, relName) {
    if (!relName || relName.includes("/") || relName.includes("\\") || relName.includes("..")) {
      return false;
    }
    const ext = path.extname(relName).toLowerCase();
    if (!AUDIO_EXTS.has(ext)) {
      return false;
    }
    const fp = path.join(resolvedPublic, "assets", "audio", relName);
    const entry = getCachedAudio(fp);
    if (!entry) return false;

    const total = entry.size;
    const cacheHeader = hasVersionQuery(req)
      ? "public, max-age=31536000, immutable"
      : "public, max-age=604800";

    const range = req.headers.range;
    if (range) {
      const m = /^bytes=(\d*)-(\d*)$/.exec(range);
      if (m) {
        let start = m[1] ? parseInt(m[1], 10) : 0;
        let end = m[2] ? Math.min(total - 1, parseInt(m[2], 10)) : total - 1;
        // 开放式 Range 请求（bytes=start-）在移动端按分片返回，避免单次拉满整首 1.5MB 阻塞首播与图片并发
        if (m[1] && !m[2]) {
          const chunkCap = start === 0 ? 262144 : 524288; // 首片 256KB 秒开（含 moov + ~30s 音频），后续 512KB
          if (end - start + 1 > chunkCap) {
            end = Math.min(total - 1, start + chunkCap - 1);
          }
        }
        if (!m[1] && m[2]) {
          // suffix-byte-range-spec: bytes=-N
          const suffixLen = parseInt(m[2], 10);
          if (suffixLen <= 0) {
            res.writeHead(416, { "Content-Range": `bytes */${total}`, "X-Content-Type-Options": "nosniff" });
            res.end();
            return true;
          }
          start = Math.max(0, total - suffixLen);
          end = total - 1;
        }
        if (start <= end && start < total) {
          const slice = entry.raw.subarray(start, end + 1);
          res.writeHead(206, {
            "Content-Range": `bytes ${start}-${end}/${total}`,
            "Accept-Ranges": "bytes",
            "Content-Length": slice.length,
            "Content-Type": entry.mime,
            "ETag": entry.etag,
            "Cache-Control": cacheHeader,
            "Access-Control-Allow-Origin": "*",
            "X-Content-Type-Options": "nosniff"
          });
          if (req.method === "HEAD") {
            res.end();
          } else {
            res.end(slice);
          }
          return true;
        }
        res.writeHead(416, { "Content-Range": `bytes */${total}`, "X-Content-Type-Options": "nosniff" });
        res.end();
        return true;
      }
    }

    if (req.headers["if-none-match"] === entry.etag) {
      res.writeHead(304, { "ETag": entry.etag, "Cache-Control": cacheHeader });
      res.end();
      return true;
    }
    res.writeHead(200, {
      "Content-Type": entry.mime,
      "Content-Length": total,
      "Accept-Ranges": "bytes",
      "ETag": entry.etag,
      "Cache-Control": cacheHeader,
      "Access-Control-Allow-Origin": "*"
    });
    if (req.method === "HEAD") {
      res.end();
    } else {
      res.end(entry.raw);
    }
    return true;
  }

  function resolveSafePublicPath(relPath) {
    const fp = path.resolve(resolvedPublic, relPath);
    if (fp !== resolvedPublic && !fp.startsWith(resolvedPublic + path.sep)) return null;
    return fp;
  }

  return function handleStatic(req, res, pathname) {
    if (req.method !== "GET" && req.method !== "HEAD") return false;

    // 首页 HTML
    if (pathname === "/" || pathname === "/index.html") {
      return sendCachedFile(req, res, path.join(resolvedPublic, "index.html"), "no-cache");
    }

    // 独立扩展包静态资源 (/expansions/<pack>/[子目录/]<file>)
    if (/^\/expansions\/[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)*\/[a-zA-Z0-9_.-]+\.(css|js|json|svg|png|jpg|webp)$/.test(pathname) && !pathname.includes("..")) {
      const fp = resolveSafePublicPath(pathname.slice(1));
      if (fp) {
        const ext = path.extname(fp).toLowerCase();
        const isImg = ext === ".webp" || ext === ".png" || ext === ".jpg" || ext === ".svg";
        return sendCachedFile(req, res, fp, isImg ? "public, max-age=604800" : "no-cache");
      }
    }

    // 音频引擎与前端 CSS / JS 模块（含合并包）
    if (pathname === "/audio-engine.js" || /^\/(css|js)\/[a-zA-Z0-9_.-]+\.(css|js)$/.test(pathname)) {
      const fp = resolveSafePublicPath(pathname.slice(1));
      if (fp) return sendCachedFile(req, res, fp, "no-cache");
    }

    // 静态原创背景音乐分发 (/assets/audio/*.mp3|*.m4a，内存缓冲 + HTTP Range 零磁盘 IO 流式响应)
    if (pathname.startsWith("/assets/audio/")) {
      let relName = "";
      try { relName = decodeURIComponent(pathname.slice("/assets/audio/".length)); } catch (e) { relName = ""; }
      return serveAudioRange(req, res, relName);
    }

    // 静态美术资源分发 (/assets/*.jpg|png|webp|bin|json)
    if (/^\/assets\/[a-zA-Z0-9_.-]+$/.test(pathname)) {
      const ext = path.extname(pathname).toLowerCase();
      if (!ASSET_EXTS.has(ext)) return false;
      const fp = resolveSafePublicPath(pathname.slice(1));
      if (fp) return sendCachedFile(req, res, fp, "public, max-age=604800");
    }

    // 仅允许从 public/ 目录读取验证 TXT 文件，防止泄露项目根目录文本文件
    if (/^\/[a-zA-Z0-9_-]+\.txt$/.test(pathname)) {
      const fp = resolveSafePublicPath(pathname.slice(1));
      if (fp && sendCachedFile(req, res, fp, "no-cache")) return true;
    }

    return false;
  };
}

module.exports = { createStaticHandler };
