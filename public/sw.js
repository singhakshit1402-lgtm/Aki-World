// Service Worker for ikA's World — Offline App/PDF/Audio Cache + Push Notifications
const SHELL_CACHE = 'ika-shell-v2';
const DOCS_CACHE = 'ika-offline-docs-v1';
const AUDIO_CACHE = 'ika-offline-audio-v1';

const PRECACHE_URLS = [
  '/',
  '/manifest.json',
  '/icon-192.png',
  '/icon-512.png',
  '/cse2.pdf',
  '/cse8.pdf',
  '/academic_calendar.pdf',
  '/btech_syllabus.pdf',
  '/deathnote_theme.mp3',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) => Promise.allSettled(PRECACHE_URLS.map((u) => cache.add(u))))
      .finally(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  const keep = new Set([SHELL_CACHE, DOCS_CACHE, AUDIO_CACHE]);
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => !keep.has(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (!req || req.method !== 'GET') return;

  let url;
  try {
    url = new URL(req.url);
  } catch {
    return;
  }

  // 1. Offline Audio Stream Cache (same-origin /api/song-preview?mode=audio)
  if (url.origin === self.location.origin && url.pathname === '/api/song-preview' && url.searchParams.get('mode') === 'audio') {
    event.respondWith(
      caches.open(AUDIO_CACHE).then(async (cache) => {
        const cached = await cache.match(req);
        if (cached) return cached;
        const net = await fetch(req);
        if (net.ok) {
          cache.put(req, net.clone()).catch(() => {});
        }
        return net;
      })
    );
    return;
  }

  // Skip other dynamic API requests from HTML/SW cache
  if (url.origin === self.location.origin && url.pathname.startsWith('/api/')) {
    return;
  }

  // 2. Document / PDF / Uploaded Media Cache (cache-on-open + instant offline playback)
  if (/\.(pdf|png|jpe?g|webp|mp3|m4a)$/i.test(url.pathname)) {
    event.respondWith(
      caches.open(DOCS_CACHE).then(async (cache) => {
        const pathKey = url.origin === self.location.origin ? `${url.pathname}${url.search}` : req.url;
        const cached = (await cache.match(pathKey)) || (await cache.match(req)) || (await caches.match(req));
        try {
          const net = await fetch(req);
          if (net.ok) {
            cache.put(pathKey, net.clone()).catch(() => {});
          }
          return net;
        } catch {
          if (cached) return cached;
          throw new Error('Offline resource not cached');
        }
      })
    );
    return;
  }

  // 3. App Shell & Navigation: Network-first with clean offline shell fallback
  if (req.mode === 'navigate' || (url.origin === self.location.origin && url.pathname.startsWith('/_next/static/'))) {
    event.respondWith(
      caches.open(SHELL_CACHE).then(async (cache) => {
        try {
          const net = await fetch(req);
          if (net.ok) {
            cache.put(req, net.clone()).catch(() => {});
          }
          return net;
        } catch {
          const cached = await cache.match(req);
          if (cached) return cached;
          if (req.mode === 'navigate') {
            const rootFallback = await cache.match('/');
            if (rootFallback) return rootFallback;
          }
          throw new Error('Offline and no cached shell');
        }
      })
    );
  }
});

self.addEventListener('push', (event) => {
  let payload = {
    title: "🔔 Boss ikA's Sovereign Announcement",
    body: "A new announcement has been broadcast on ikA's World (Section CSE-2).",
    tag: 'ika-announcement',
    url: '/',
  };

  if (event.data) {
    try {
      const parsed = event.data.json();
      if (parsed && typeof parsed === 'object') {
        payload = {
          title: typeof parsed.title === 'string' && parsed.title.trim() ? parsed.title : payload.title,
          body: typeof parsed.body === 'string' && parsed.body.trim() ? parsed.body : payload.body,
          tag: typeof parsed.tag === 'string' && parsed.tag.trim() ? parsed.tag : payload.tag,
          url: typeof parsed.url === 'string' && parsed.url.startsWith('/') ? parsed.url : '/',
        };
      }
    } catch {
      const fallbackText = event.data.text();
      if (fallbackText) payload.body = fallbackText;
    }
  }

  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      icon: '/icon-192.png',
      badge: '/icon-192.png',
      tag: payload.tag,
      renotify: true,
      requireInteraction: true,
      vibrate: [200, 100, 200, 100, 300],
      data: { url: payload.url },
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || '/';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});
