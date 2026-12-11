import http from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { resolve, sep, extname } from "node:path";
const root = resolve(fileURLToPath(new URL("../dist/", import.meta.url)));
const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
};
const server = http.createServer(async (req, res) => {
  try {
    const path = resolve(
      root,
      "." + decodeURIComponent(new URL(req.url, "http://localhost").pathname),
    );
    if (
      path !== root &&
      !path.startsWith(root.endsWith(sep) ? root : root + sep)
    ) {
      res.writeHead(403);
      res.end();
      return;
    }
    const file =
      path === root || req.url === "/" ? resolve(root, "index.html") : path;
    const bytes = await readFile(file);
    res.writeHead(200, {
      "Content-Type": mime[extname(file)] ?? "application/octet-stream",
    });
    res.end(bytes);
  } catch {
    res.writeHead(404);
    res.end("Not found");
  }
});
server.listen(Number(process.env.PORT) || 5173, "127.0.0.1", () =>
  console.log(
    "ugee Marker: http://127.0.0.1:" +
      server.address().port +
      " (Ctrl+C to stop)",
  ),
);
server.on("error", (e) => {
  console.error(
    e.code === "EADDRINUSE"
      ? "端口已被占用，可设置 PORT=5174 后重试。"
      : e.message,
  );
  process.exitCode = 1;
});
