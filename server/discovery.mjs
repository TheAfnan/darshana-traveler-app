// Local-only bridge. Vercel routes /api/discover directly to api/discover.go.
const endpoint = new URL(
  "/api/discover",
  process.env.DISCOVERY_URL || "http://127.0.0.1:7070",
);
export async function discovery(req, res, next) {
  const [path] = req.url.split("?", 1);
  if (path !== endpoint.pathname) return next();
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    res.writeHead(405).end(JSON.stringify({ error: "Use GET" }));
    return;
  }
  const url = new URL(endpoint);
  url.search = req.url.slice(path.length);
  try {
    // Only pass the query string. Keep cookies and other client headers in Node.
    const reply = await fetch(url, {
      redirect: "error",
      signal: AbortSignal.timeout(2400),
    });
    const payload = await reply.json();
    res.writeHead(reply.status).end(JSON.stringify(payload));
  } catch {
    res
      .writeHead(503)
      .end(JSON.stringify({ error: "Discovery temporarily unavailable" }));
  }
}
