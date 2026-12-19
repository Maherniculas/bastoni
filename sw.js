// بستوني: يشتغل بدون إنترنت، ودايمًا بيجيب آخر نسخة لما يكون في نت
const CACHE = "bastoni-v47";
const FILES = ["./", "./index.html", "./manifest.json", "./apple-touch-icon.png", "./icon-192.png", "./icon-512.png", "./manaf.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin){
    // الخطوط: من الكاش إذا موجودة
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => { const c = res.clone(); caches.open(CACHE).then(cc => cc.put(e.request, c)); return res; }).catch(() => r)));
    return;
  }
  // ملفاتنا: من النت أولًا (لتوصل التحديثات فورًا)، وإذا ما في نت من الكاش
  e.respondWith(fetch(e.request, { cache: "no-store" }).then(res => {
    const c = res.clone(); caches.open(CACHE).then(cc => cc.put(e.request, c)); return res;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match("./index.html"))));
});
