import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
export function serve(port = 0) {
  return createServer(async (req, res) => {
    try {
      const path = decodeURIComponent(
        new URL(req.url, "http://localhost").pathname,
      );
      const file = resolve("out", "." + (path === "/" ? "/index.html" : path));
      if (!file.startsWith(resolve("out") + sep)) throw Error();
      const data = await readFile(file);
      res.setHeader(
        "Content-Type",
        {
          ".js": "text/javascript",
          ".css": "text/css",
          ".html": "text/html; charset=utf-8",
          ".json": "application/json",
          ".svg": "image/svg+xml",
          ".png": "image/png",
        }[extname(file)] || "text/plain",
      );
      res.end(data);
    } catch {
      res.writeHead(404);
      res.end();
    }
  }).listen(port, "127.0.0.1");
}
if (import.meta.main) serve(Number(process.env.PORT || 3000));
