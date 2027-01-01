const store = new Map();
const busy = new Set();
const PORT = 5000;
const PATHS = ["/", "/category", "/featured"];

function refresh(url) {
  if (busy.has(url)) return;
  busy.add(url);
  fetch(`http://127.0.0.1:${PORT}${url}`, { headers: { "x-refresh": "1" } })
    .then((r) => r.arrayBuffer())
    .catch((e) => console.log("CACHE ERROR:", e.message))
    .finally(() => busy.delete(url));
}

module.exports = (req, res, next) => {
  if (req.method !== "GET") {
    res.on("finish", () => store.forEach((v) => (v.time = 0)));
    return next();
  }
  if (!PATHS.includes(req.path)) return next();

  const key = req.originalUrl;
  const hit = store.get(key);
  if (hit && !req.headers["x-refresh"]) {
    if (Date.now() - hit.time > 60000) refresh(key);
    return res.json(hit.body);
  }

  const send = res.json.bind(res);
  res.json = (body) => {
    if (res.statusCode === 200 && (store.has(key) || store.size < 50)) {
      store.set(key, { body, time: Date.now() });
    }
    return send(body);
  };
  next();
};

setTimeout(() => ["/api/news", "/api/news/featured"].forEach(refresh), 5000);
