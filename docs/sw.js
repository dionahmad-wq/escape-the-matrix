// Service Worker: macht die Seite "cross-origin isolated" (damit die KI mehrere
// Prozessorkerne nutzen darf) und speichert Modell + KI-Bibliothek für später.
const CACHE = "stimmtrenner-v1";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil((async () => {
  for (const key of await caches.keys()) if (key !== CACHE) await caches.delete(key);
  await self.clients.claim();
})()));

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith((async () => {
    const cacheable = /\/(model|ort)\//.test(new URL(req.url).pathname);
    let res = cacheable ? await caches.match(req) : undefined;
    if (!res) {
      res = await fetch(req);
      if (cacheable && res.ok) (await caches.open(CACHE)).put(req, res.clone());
    }
    if (res.status === 0) return res;
    const headers = new Headers(res.headers);
    headers.set("Cross-Origin-Opener-Policy", "same-origin");
    headers.set("Cross-Origin-Embedder-Policy", "require-corp");
    headers.set("Cross-Origin-Resource-Policy", "same-origin");
    return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
  })());
});
