// Local test server: serves the built site (dist/) and routes /api/* to the real Netlify Function
// handlers with an in-memory store. Used by the UI smoke test; no Netlify account needed.
// Usage: npm run build && node scripts/local-server.mjs [port]
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

process.env.CRM_MEMORY_STORE = "1";
const WEB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const fn = async (name) => (await import(`../netlify/functions/${name}.mjs`)).default;
const routes = [
  [/^\/api\/leads$/, await fn("leads"), () => ({})],
  [/^\/api\/leads\/([^/]+)$/, await fn("lead"), (m) => ({ id: m[1] })],
  [/^\/api\/leads\/([^/]+)\/activities(?:\/([^/]+))?$/, await fn("activities"), (m) => ({ id: m[1], activityId: m[2] })],
  [/^\/api\/import$/, await fn("import"), () => ({})],
  [/^\/api\/demo$/, await fn("demo"), () => ({})],
  [/^\/api\/health$/, await fn("health"), () => ({})],
];
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml" };

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  if (url.pathname.startsWith("/api/")) {
    const hit = routes.map(([re, h, p]) => [url.pathname.match(re), h, p]).find(([m]) => m);
    if (!hit) return res.writeHead(404, { "content-type": "application/json" }).end('{"error":"Not found"}');
    const chunks = [];
    for await (const c of req) chunks.push(c);
    const body = ["GET", "HEAD"].includes(req.method) ? undefined : Buffer.concat(chunks);
    const r = await hit[1](new Request(url, { method: req.method, headers: req.headers, body }), { params: hit[2](hit[0]) });
    res.writeHead(r.status, Object.fromEntries(r.headers));
    return res.end(Buffer.from(await r.arrayBuffer()));
  }
  let file = path.join(WEB, "dist", url.pathname === "/" ? "index.html" : url.pathname);
  if (!file.startsWith(path.join(WEB, "dist")) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(WEB, "dist", "index.html");
  res.writeHead(200, { "content-type": TYPES[path.extname(file)] || "application/octet-stream" }).end(fs.readFileSync(file));
});
const port = Number(process.argv[2] || 8888);
server.listen(port, () => console.log(`CRM running at http://localhost:${port}`));
