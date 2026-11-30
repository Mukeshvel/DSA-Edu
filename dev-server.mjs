import { createServer } from "node:http";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import handler from "./api/problem-submissions.js";

const root = dirname(fileURLToPath(import.meta.url));
const envFile = join(root, ".env");
if (existsSync(envFile) && typeof process.loadEnvFile === "function") process.loadEnvFile(envFile);
const files = new Map([
  ["/", ["index.html", "text/html; charset=utf-8"]],
  ["/index.html", ["index.html", "text/html; charset=utf-8"]],
  ["/strings.html", ["strings.html", "text/html; charset=utf-8"]],
  ["/hash-maps.html", ["hash-maps.html", "text/html; charset=utf-8"]],
  ["/styles.css", ["styles.css", "text/css; charset=utf-8"]],
  ["/lesson-experience.css", ["lesson-experience.css", "text/css; charset=utf-8"]],
  ["/array-story.css", ["array-story.css", "text/css; charset=utf-8"]],
  ["/app.js", ["app.js", "text/javascript; charset=utf-8"]],
  ["/array-lesson.js", ["array-lesson.js", "text/javascript; charset=utf-8"]],
  ["/array-lesson.mjs", ["array-lesson.mjs", "text/javascript; charset=utf-8"]],
  ["/array-trace.mjs", ["array-trace.mjs", "text/javascript; charset=utf-8"]],
  ["/strings.js", ["strings.js", "text/javascript; charset=utf-8"]],
  ["/string-trace.mjs", ["string-trace.mjs", "text/javascript; charset=utf-8"]],
  ["/practice-library.mjs", ["practice-library.mjs", "text/javascript; charset=utf-8"]],
  ["/hash-maps.js", ["hash-maps.js", "text/javascript; charset=utf-8"]],
  ["/hash-map-trace.mjs", ["hash-map-trace.mjs", "text/javascript; charset=utf-8"]]
]);

const server = createServer((req, res) => {
  const pathname = new URL(req.url, "http://localhost").pathname;
  if (pathname === "/api/problem-submissions") {
    handler(req, res).catch(error => {
      console.error("Local API error:", error);
      if (!res.headersSent) { res.statusCode = 500; res.end("Internal server error"); }
    });
    return;
  }
  if (req.method !== "GET" && req.method !== "HEAD") { res.statusCode = 405; res.end("Method not allowed"); return; }
  const file = files.get(pathname);
  if (!file) { res.statusCode = 404; res.end("Not found"); return; }
  res.setHeader("Content-Type", file[1]);
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (req.method === "HEAD") { res.end(); return; }
  res.end(readFileSync(join(root, file[0])));
});

// Published visual lesson assets, kept separate from unfinished topic routes.
files.set("/sliding-window.html", ["sliding-window.html", "text/html; charset=utf-8"]);
files.set("/sliding-window.css", ["sliding-window.css", "text/css; charset=utf-8"]);
files.set("/sliding-window.js", ["sliding-window.js", "text/javascript; charset=utf-8"]);
files.set("/sliding-window.mjs", ["sliding-window.mjs", "text/javascript; charset=utf-8"]);

const port = Number(process.env.PORT || 3000);
server.listen(port, "127.0.0.1", () => console.log(`Algo Lab is ready at http://127.0.0.1:${port}`));
