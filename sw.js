// Service Worker — أرشيف الفواتير
// index.html: network-first حتى تصل التحديثات فورًا، مع fallback للكاش عند غياب النت.
// الأصول الثابتة: cache-first مع تخزين الاستجابات الصالحة فقط (HTTP 2xx, basic).
// طلبات الجسر (POST) والطلبات الخارجية (cross-origin) لا تُعترض أبدًا.
const CACHE = 'invoice-archive-v16-20261229-camscanner';
const CORE = ['./index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];

function isCacheable(res) {
  return Boolean(res && res.ok && res.type === 'basic');
}

function getScopePath() {
  try {
    if (self.registration && self.registration.scope) {
      const p = new URL(self.registration.scope).pathname;
      return p.endsWith('/') ? p : p + '/';
    }
  } catch (_) {}
  return '/';
}

function isAppRootPath(pathname) {
  const scope = getScopePath();
  return pathname === scope || pathname === scope + 'index.html';
}

function saveToCache(event, key, res) {
  if (!isCacheable(res)) return;
  const copy = res.clone();
  const job = caches.open(CACHE)
    .then(cache => cache.put(key, copy))
    .catch(err => console.warn('[SW] cache.put failed:', err));
  event.waitUntil(job);
}

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => Promise.allSettled(
        CORE.map(async asset => {
          const res = await fetch(asset, { cache: 'reload' });
          if (!isCacheable(res)) {
            console.warn('[SW] precache skipped (uncacheable):', asset, res && res.status, res && res.type);
            return;
          }
          await cache.put(asset, res);
        })
      ))
      .then(results => {
        for (let i = 0; i < results.length; i++) {
          if (results[i].status === 'rejected') {
            console.warn('[SW] precache failed:', CORE[i], results[i].reason);
          }
        }
        return self.skipWaiting();
      })
      .catch(err => {
        console.warn('[SW] install error:', err);
        return self.skipWaiting();
      })
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
      .catch(err => console.warn('[SW] activate error:', err))
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return; // طلبات الجسر POST تمر مباشرة
  const url = new URL(req.url);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;
  if (url.origin !== self.location.origin) return; // مصادر خارجية: بلا اعتراض
  if (url.pathname.endsWith('/version.json') || url.pathname === '/version.json') return; // فحص التحديثات يتجاوز الكاش دائمًا

  const isRoot = isAppRootPath(url.pathname);
  const isPage = req.mode === 'navigate' || isRoot;
  if (isPage) {
    event.respondWith(
      fetch(req, { cache: 'no-store' })
        .then(res => {
          if (isRoot) saveToCache(event, './index.html', res);
          return res;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then(hit => hit || fetch(req).then(res => {
      saveToCache(event, req, res);
      return res;
    }))
  );
});
