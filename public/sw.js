// 版本號隨發版遞增；activate 會清除所有與本快取名稱不同的舊快取。
const CACHE_VERSION = 'v16.9';
const CACHE_NAME = `haunt-tycoon-${CACHE_VERSION}-assets`;
const PRECACHE_URLS = ['/', '/index.html', '/manifest.webmanifest', '/icon.svg'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS)).catch(() => {}),
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))),
      ),
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  // 僅處理同源 http(s)，略過 chrome-extension、data: 等非網頁協定。
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;
  if (url.pathname.startsWith('/api/')) return;

  // 導航請求採 network-first：先取最新 index.html，失敗才退回快取，
  // 避免舊快取引用已過期的 hash JS 資產而白屏。離線時再兜底到快取的首頁。
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then((resp) => {
          if (resp && resp.status === 200) {
            const clone = resp.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return resp;
        })
        .catch(() =>
          caches.match(event.request).then((cached) => cached || caches.match('/')),
        ),
    );
    return;
  }

  // 其餘同源靜態資產維持 cache-first；跨來源（如字體）不寫入本快取。
  event.respondWith(
    caches.match(event.request).then(
      (cached) =>
        cached ||
        fetch(event.request)
          .then((resp) => {
            if (resp && resp.status === 200 && url.origin === self.location.origin) {
              const clone = resp.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
            }
            return resp;
          })
          .catch(() => cached),
    ),
  );
});
