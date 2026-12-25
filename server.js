const http = require("http");
const fs = require("fs");
const path = require("path");

const host = process.env.HOST || "127.0.0.1";
const initialPort = Number.parseInt(process.env.PORT || "4202", 10);
const rootDir = __dirname;

const mimeTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json",
  ".mp3": "audio/mpeg",
  ".map": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon"
};

function send(res, statusCode, body, contentType, headers = {}) {
  res.writeHead(statusCode, {
    "Cache-Control": "no-store",
    "Content-Type": contentType,
    ...headers
  });
  res.end(body);
}

// Media players need byte ranges to resume an MP3 at a nonzero position.
function sendAudio(req, res, data) {
  const size = data.length;
  const headers = { "Accept-Ranges": "bytes", "Content-Length": size };
  const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || "");
  if (req.method !== "GET" || !range || !(range[1] || range[2])) {
    return send(res, 200, data, mimeTypes[".mp3"], headers);
  }
  const start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
  const end = range[1] && range[2] ? Math.min(size - 1, Number(range[2])) : size - 1;
  if (start > end) {
    return send(res, 416, "", mimeTypes[".mp3"], { "Content-Range": `bytes */${size}` });
  }
  headers["Content-Range"] = `bytes ${start}-${end}/${size}`;
  headers["Content-Length"] = end - start + 1;
  send(res, 206, data.subarray(start, end + 1), mimeTypes[".mp3"], headers);
}

function resolvePath(urlPath) {
  const cleanPath = decodeURIComponent(urlPath.split("?")[0]);
  const requestedPath = cleanPath === "/" ? "/index.html" : cleanPath;
  const fullPath = path.normalize(path.join(rootDir, requestedPath));

  if (!fullPath.startsWith(rootDir + path.sep) || path.relative(rootDir, fullPath).split(path.sep).some(part => part.startsWith("."))) {
    return null;
  }

  return fullPath;
}

const server = http.createServer((req, res) => {
  res.setHeader("Content-Security-Policy", "frame-ancestors 'none'");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=(), usb=()");
  let fullPath;
  try {
    fullPath = resolvePath(req.url || "/");
  } catch {
    send(res, 400, "Bad Request", "text/plain; charset=utf-8");
    return;
  }

  if (!fullPath) {
    send(res, 403, "Forbidden", "text/plain; charset=utf-8");
    return;
  }

  fs.readFile(fullPath, (error, data) => {
    if (error) {
      if (error.code === "ENOENT") {
        send(res, 404, "Not Found", "text/plain; charset=utf-8");
        return;
      }

      send(res, 500, "Server Error", "text/plain; charset=utf-8");
      return;
    }

    const extension = path.extname(fullPath).toLowerCase();
    if (extension === ".mp3") return sendAudio(req, res, data);
    send(res, 200, data, mimeTypes[extension] || "application/octet-stream");
  });
});

function listen(preferredPort) {
  server.listen(preferredPort, host);
}

server.on("listening", () => {
  console.log(`Flying Mitchie v2 server: http://${host}:${server.address().port}`);
});

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    const nextPort = Number(server._requestedPort || initialPort) + 1;
    if (nextPort > initialPort + 20) {
      console.error("No open port found between", initialPort, "and", initialPort + 20);
      process.exit(1);
    }
    console.log(`Port ${server._requestedPort} is busy. Retrying on ${nextPort}...`);
    server._requestedPort = nextPort;
    setTimeout(() => listen(nextPort), 50);
    return;
  }

  console.error(error);
  process.exit(1);
});

server._requestedPort = initialPort;
listen(initialPort);
