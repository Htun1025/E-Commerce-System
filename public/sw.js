const CACHE_NAME = 'oms-pwa-v2';
const OFFLINE_URL = '/offline';

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      const response = await fetch(OFFLINE_URL, {
        cache: 'reload',
        redirect: 'follow',
      });
      if (response.ok) {
        await cache.put(OFFLINE_URL, response);
      }
      await self.skipWaiting();
    })()
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  if (request.method !== 'GET' || url.origin !== self.location.origin) {
    return;
  }

  // API requests တွေကို cache မလုပ်ပါ (order/stock consistency)
  if (url.pathname.startsWith('/api/')) {
    return;
  }

  // Page navigation -> Network first, offline fallback
  if (request.mode === 'navigate') {
    event.respondWith(
      (async () => {
        try {
          return await fetch(request);
        } catch {
          const cache = await caches.open(CACHE_NAME);
          const cachedOffline = await cache.match(OFFLINE_URL);
          if (cachedOffline) return cachedOffline;

          return new Response(
            `<!doctype html><html lang="my"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Offline</title></head><body style="font-family:sans-serif;background:#0f172a;color:#e2e8f0;display:flex;min-height:100vh;align-items:center;justify-content:center;padding:24px;text-align:center;"><div><h2>အင်တာနက်လိုင်း မရှိပါ</h2><p>Wi-Fi သို့မဟုတ် Mobile Data ဖွင့်ပြီး ပြန်စမ်းပါ။</p><button onclick="location.reload()" style="padding:10px 18px;border-radius:10px;border:0;background:#10b981;color:#022c22;font-weight:600;">Retry</button></div></body></html>`,
            {
              status: 503,
              headers: { 'Content-Type': 'text/html; charset=utf-8' },
            }
          );
        }
      })()
    );
    return;
  }

  // Next static assets & icons -> Cache first
  if (
    url.pathname.startsWith('/_next/static/') ||
    url.pathname.startsWith('/icons/')
  ) {
    event.respondWith(
      (async () => {
        const cached = await caches.match(request);
        if (cached) return cached;

        const response = await fetch(request);
        if (response.ok) {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(request, response.clone());
        }
        return response;
      })()
    );
  }
});