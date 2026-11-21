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
  ".mp3": "audio/mpeg"
};

const COMPRESSIBLE_EXTS = new Set([".html", ".css", ".js", ".json", ".svg", ".txt"]);

function createStaticHandler(publicDir, rootDir) {
  const resolvedPublic = path.resolve(publicDir);
  const cache = new Map();

  function getCachedFile(filePath) {
    let stat;
    try {
      stat = fs.statSync(filePath);
      if (!stat.isFile()) return null;
    } catch (e) {
      return null;
    }

    const cached = cache.get(filePath);
    if (cached && cached.mtimeMs === stat.mtimeMs && cached.size === stat.size) {
      return cached;
    }

    const raw = fs.readFileSync(filePath);
    const ext = path.extname(filePath).toLowerCase();
    const mime = MIME_TYPES[ext] || "application/octet-stream";
    const etag = `"${crypto.createHash("sha1").update(raw).digest("hex").slice(0, 16)}"`;
    const gzip = COMPRESSIBLE_EXTS.has(ext) && raw.length >= 512
      ? zlib.gzipSync(raw, { level: 6 })
      : null;

    const entry = { mtimeMs: stat.mtimeMs, size: stat.size, raw, gzip, mime, etag };
    cache.set(filePath, entry);
    return entry;
  }

  function sendCachedFile(req, res, filePath, cacheControl) {
    const entry = getCachedFile(filePath);
    if (!entry) return false;

    const headers = {
      "Content-Type": entry.mime,
      "ETag": entry.etag,
      "Cache-Control": cacheControl,
      "Vary": "Accept-Encoding"
    };

    if (req.headers["if-none-match"] === entry.etag) {
      res.writeHead(304, headers);
      res.end();
      return true;
    }

    const acceptEncoding = String(req.headers["accept-encoding"] || "");
    const useGzip = Boolean(entry.gzip) && /\bgzip\b/i.test(acceptEncoding);
    const body = useGzip ? entry.gzip : entry.raw;

    if (useGzip) headers["Content-Encoding"] = "gzip";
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
    if (!relName || relName.includes("/") || relName.includes("\\") || relName.includes("..") || !relName.toLowerCase().endsWith(".mp3")) {
      return false;
    }
    const fp = path.join(resolvedPublic, "assets", "audio", relName);
    let stat;
    try {
      stat = fs.statSync(fp);
      if (!stat.isFile()) return false;
    } catch (e) {
      return false;
    }

    const total = stat.size;
    const range = req.headers.range;
    if (range) {
      const m = /^bytes=(\d*)-(\d*)$/.exec(range);
      if (m) {
        const start = m[1] ? parseInt(m[1], 10) : 0;
        const end = m[2] ? Math.min(total - 1, parseInt(m[2], 10)) : total - 1;
        if (start <= end && start < total) {
          res.writeHead(206, {
            "Content-Range": `bytes ${start}-${end}/${total}`,
            "Accept-Ranges": "bytes",
            "Content-Length": end - start + 1,
            "Content-Type": "audio/mpeg",
            "Cache-Control": "public, max-age=86400",
            "Access-Control-Allow-Origin": "*"
          });
          if (req.method === "HEAD") {
            res.end();
          } else {
            const stream = fs.createReadStream(fp, { start, end });
            res.on("close", () => stream.destroy());
            stream.pipe(res);
          }
          return true;
        }
      }
    }

    const audioEtag = `"${stat.size.toString(16)}-${Math.floor(stat.mtimeMs).toString(16)}"`;
    if (req.headers["if-none-match"] === audioEtag) {
      res.writeHead(304, { "ETag": audioEtag, "Cache-Control": "public, max-age=86400" });
      res.end();
      return true;
    }
    res.writeHead(200, {
      "Content-Type": "audio/mpeg",
      "Content-Length": total,
      "Accept-Ranges": "bytes",
      "ETag": audioEtag,
      "Cache-Control": "public, max-age=86400",
      "Access-Control-Allow-Origin": "*"
    });
    if (req.method === "HEAD") {
      res.end();
    } else {
      const stream = fs.createReadStream(fp);
      res.on("close", () => stream.destroy());
      stream.pipe(res);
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

    // 音频引擎与拆分后的前端 CSS / JS 模块
    if (pathname === "/audio-engine.js" || /^\/(css|js)\/[a-zA-Z0-9_.-]+\.(css|js)$/.test(pathname)) {
      const fp = resolveSafePublicPath(pathname.slice(1));
      if (fp) return sendCachedFile(req, res, fp, "no-cache");
    }

    // 静态原创背景音乐分发 (/assets/audio/*.mp3，支持 HTTP Range 断点流式播放与循环)
    if (pathname.startsWith("/assets/audio/")) {
      let relName = "";
      try { relName = decodeURIComponent(pathname.slice("/assets/audio/".length)); } catch (e) { relName = ""; }
      return serveAudioRange(req, res, relName);
    }

    // 静态美术资源分发 (/assets/*.jpg|png|webp)
    if (/^\/assets\/[a-zA-Z0-9_.-]+$/.test(pathname)) {
      const fp = resolveSafePublicPath(pathname.slice(1));
      if (fp) return sendCachedFile(req, res, fp, "public, max-age=86400");
    }

    // 支持根目录验证 TXT 文件（如微信申诉验证文件）
    if (/^\/[a-zA-Z0-9_-]+\.txt$/.test(pathname)) {
      const fname = pathname.slice(1);
      const candidates = [path.join(resolvedPublic, fname), path.join(rootDir, fname)];
      for (const fp of candidates) {
        if (sendCachedFile(req, res, fp, "no-cache")) return true;
      }
    }

    return false;
  };
}

module.exports = { createStaticHandler };
