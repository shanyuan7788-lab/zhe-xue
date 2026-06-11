const fs = require("fs");
const http = require("http");
const path = require("path");

const rootDir = path.resolve(__dirname, "..");
const preferredPort = Number(process.env.PORT || 5174);

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
};

function resolveRequestPath(urlPath) {
  const cleanPath = decodeURIComponent((urlPath || "/").split("?")[0]);
  let relativePath = cleanPath === "/" ? "index.html" : cleanPath.replace(/^\/+/, "");

  // Preserve the previous local URL while serving this repository as its own root.
  if (relativePath === "哲学" || relativePath === "哲学/") {
    relativePath = "index.html";
  } else if (relativePath.startsWith("哲学/")) {
    relativePath = relativePath.slice("哲学/".length);
  }

  const filePath = path.resolve(rootDir, relativePath);
  return filePath.startsWith(rootDir) ? filePath : null;
}

function createServer() {
  return http.createServer((req, res) => {
    const filePath = resolveRequestPath(req.url);

    if (!filePath) {
      res.writeHead(403);
      res.end("Forbidden");
      return;
    }

    fs.readFile(filePath, (error, content) => {
      if (error) {
        res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
        res.end("Not found");
        return;
      }

      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { "Content-Type": mimeTypes[ext] || "application/octet-stream" });
      res.end(content);
    });
  });
}

function listen(port) {
  const server = createServer();

  server.on("error", (error) => {
    if (error.code === "EADDRINUSE" && port < preferredPort + 20) {
      listen(port + 1);
      return;
    }

    throw error;
  });

  server.listen(port, "127.0.0.1", () => {
    console.log(`本地页面已启动：http://127.0.0.1:${port}/`);
  });
}

listen(preferredPort);
