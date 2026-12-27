import { discovery } from "./discovery.mjs";
import { createServer } from "node:http";
import { createReadStream, statSync } from "node:fs";
import { extname, resolve, sep } from "node:path";
import { reservations } from "./reservations.mjs";
const root = resolve("dist");
const mime = {
  ".js": "text/javascript",
  ".html": "text/html",
  ".css": "text/css",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".png": "image/png",
  ".woff2": "font/woff2",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".txt": "text/plain; charset=utf-8",
};
if (!statSync(resolve(root, "index.html"), { throwIfNoEntry: false }))
  throw Error("Run npm run build before starting");
createServer((req, res) =>
  discovery(req, res, () =>
    reservations(req, res, () => {
      res.setHeader("X-Content-Type-Options", "nosniff");
      if (!["GET", "HEAD"].includes(req.method)) {
        res.writeHead(405).end();
        return;
      }
      const path = req.url.split("?")[0];
      const file = resolve(root, "." + (path === "/" ? "/index.html" : path));
      if (
        !file.startsWith(root + sep) ||
        !statSync(file, { throwIfNoEntry: false })?.isFile()
      ) {
        res.writeHead(404).end();
        return;
      }
      res.setHeader(
        "Content-Type",
        mime[extname(file)] || "application/octet-stream",
      );
      if (path.startsWith("/assets/"))
        res.setHeader("Cache-Control", "public,max-age=31536000,immutable");
      createReadStream(file)
        .on("error", () => res.destroy())
        .pipe(res);
    }),
  ),
).listen(Number(process.env.PORT || 3000), "0.0.0.0", () =>
  console.log("Darshana running on port " + (process.env.PORT || 3000)),
);
