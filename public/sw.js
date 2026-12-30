// Service Worker for ikA's World — Full Offline App Shell, PDFs, Pre-Fed Music (Range 206) & Web Push
const SHELL_CACHE = 'ika-shell-v5';
const DOCS_CACHE = 'ika-offline-docs-v1';
const AUDIO_CACHE = 'ika-offline-audio-v1';

const PRECACHE_SHELL_URLS = [
  '/',
  '/manifest.json',
  '/icon-192.png',
  '/icon-512.png',
  '/pdf.worker.min.mjs',
  '/ryuk-perch.png',
  '/squad-group.jpg',
];

const PRECACHE_DOC_URLS = [
  '/cse2.pdf',
  '/cse8.pdf',
  '/academic_calendar.pdf',
  '/btech_syllabus.pdf',
  '/Assignment_Unit-2_EE.pdf',
  '/cpp_assignment_2.pdf',
  '/cpp_assignment_3.pdf',
  '/ee_assignment_2_solutions.pdf',
  '/deathnote_theme.mp3',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    Promise.allSettled([
      caches.open(SHELL_CACHE).then((cache) => Promise.allSettled(PRECACHE_SHELL_URLS.map((u) => cache.add(u)))),
      caches.open(DOCS_CACHE).then((cache) => Promise.allSettled(PRECACHE_DOC_URLS.map((u) => cache.add(u)))),
    ]).finally(() => self.skipWaiting())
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

// Client posts active runtime JS/CSS chunks + document URLs so first-visit offline reload always hydrates cleanly
self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || data.type !== 'IKA_CACHE_URLS') return;
  const shellUrls = Array.isArray(data.shellUrls) ? data.shellUrls : [];
  const docUrls = Array.isArray(data.docUrls) ? data.docUrls : [];

  event.waitUntil(
    Promise.allSettled([
      shellUrls.length > 0
        ? caches.open(SHELL_CACHE).then((cache) =>
            Promise.allSettled(
              shellUrls.map(async (u) => {
                if (!(await cache.match(u))) {
                  const res = await fetch(u, { cache: 'default' });
                  if (res.ok) await cache.put(u, res.clone());
                }
              })
            )
          )
        : Promise.resolve(),
      docUrls.length > 0
        ? caches.open(DOCS_CACHE).then((cache) =>
            Promise.allSettled(
              docUrls.map(async (u) => {
                if (!(await cache.match(u))) {
                  const res = await fetch(u, { cache: 'default' });
                  if (res.ok) await cache.put(u, res.clone());
                }
              })
            )
          )
        : Promise.resolve(),
    ])
  );
});

async function buildRangeAudioResponse(cachedResponse, rangeHeader) {
  if (!rangeHeader) return cachedResponse;
  try {
    const buf = await cachedResponse.arrayBuffer();
    const total = buf.byteLength;
    const match = /bytes=(\d+)-(\d*)/.exec(rangeHeader);
    if (!match) return cachedResponse;
    const start = Math.min(Number(match[1]) || 0, Math.max(0, total - 1));
    const end = match[2] ? Math.min(Number(match[2]), total - 1) : total - 1;
    const chunk = buf.slice(start, end + 1);
    const headers = new Headers(cachedResponse.headers);
    headers.set('Content-Range', `bytes ${start}-${end}/${total}`);
    headers.set('Content-Length', String(chunk.byteLength));
    headers.set('Accept-Ranges', 'bytes');
    return new Response(chunk, { status: 206, statusText: 'Partial Content', headers });
  } catch {
    return cachedResponse;
  }
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (!req || req.method !== 'GET') return;

  let url;
  try {
    url = new URL(req.url);
  } catch {
    return;
  }

  // 1. Offline Pre-Fed Audio Stream Cache with iOS/Android HTTP 206 Range Support
  if (url.origin === self.location.origin && url.pathname === '/api/song-preview' && url.searchParams.get('mode') === 'audio') {
    const skipAudioCache = url.searchParams.get('nocache') === '1';
    const canonicalPath = `${url.pathname}${url.search}`;
    const altPath = canonicalPath.includes('&lite=1') ? canonicalPath.replace('&lite=1', '') : `${canonicalPath}&lite=1`;
    if (skipAudioCache) {
      // Never cache random world autoplay songs offline!
      event.respondWith(fetch(req));
      return;
    }
    event.respondWith(
      caches.open(AUDIO_CACHE).then(async (cache) => {
        const cached = (await cache.match(canonicalPath)) || (await cache.match(altPath)) || (await cache.match(req.url));
        if (cached) {
          return buildRangeAudioResponse(cached.clone(), req.headers.get('range'));
        }
        const net = await fetch(req);
        if (net.ok) {
          cache.put(canonicalPath, net.clone()).catch(() => {});
        }
        return net;
      })
    );
    return;
  }

  // 1B. Immutable Uploaded Binary Files (/api/upload?fileId=...) Cache-First for fast instant repeat open & offline
  if (
    url.origin === self.location.origin &&
    url.pathname === '/api/upload' &&
    url.searchParams.has('fileId') &&
    !url.searchParams.has('download')
  ) {
    const fileKey = `${url.pathname}?fileId=${encodeURIComponent(url.searchParams.get('fileId') || '')}`;
    event.respondWith(
      caches.open(DOCS_CACHE).then(async (cache) => {
        const cached =
          (await cache.match(fileKey)) ||
          (await cache.match(req.url)) ||
          (await cache.match(req, { ignoreVary: true }));
        if (cached) {
          return cached;
        }
        try {
          const net = await fetch(req);
          if (net.ok) {
            cache.put(fileKey, net.clone()).catch(() => {});
          }
          return net;
        } catch {
          throw new Error('Offline uploaded file uncached');
        }
      })
    );
    return;
  }

  // Never serve stale dynamic data API responses from HTML cache
  if (url.origin === self.location.origin && url.pathname.startsWith('/api/')) {
    return;
  }

  // 2. Document / PDF / Uploaded Media / MP3 / WAV Cache-First Offline Support
  if (/\.(pdf|png|jpe?g|webp|svg|mp3|m4a|wav|mjs)$/i.test(url.pathname)) {
    const pathKey = url.origin === self.location.origin ? `${url.pathname}${url.search}` : req.url;
    const isMediaRange = Boolean(req.headers.get('range')) && /\.(mp3|m4a|mp4)$/i.test(url.pathname);
    event.respondWith(
      caches.open(DOCS_CACHE).then(async (cache) => {
        const cached =
          (await cache.match(pathKey)) ||
          (await cache.match(req, { ignoreVary: true })) ||
          (await caches.match(pathKey));
        // Cache-first for already-cached docs, PDFs, papers, photos & audio (0 Vercel CDN bytes on repeat opens!)
        if (cached) {
          return isMediaRange ? buildRangeAudioResponse(cached.clone(), req.headers.get('range')) : cached;
        }
        try {
          const net = await fetch(req);
          if (net.ok) {
            cache.put(pathKey, net.clone()).catch(() => {});
          }
          return net;
        } catch {
          if (cached) {
            return isMediaRange ? buildRangeAudioResponse(cached.clone(), req.headers.get('range')) : cached;
          }
          throw new Error('Offline asset missing');
        }
      })
    );
    return;
  }

  // 3. App Shell, Next.js Static Chunks, CSS, and Navigation
  if (
    req.mode === 'navigate' ||
    (url.origin === self.location.origin && (url.pathname.startsWith('/_next/static/') || url.pathname === '/manifest.json'))
  ) {
    event.respondWith(
      caches.open(SHELL_CACHE).then(async (cache) => {
        const cachedExact = await cache.match(req, { ignoreVary: true });
        // Static Next.js assets are content-hashed: serve immediately from cache for instant offline load!
        if (cachedExact && url.pathname.startsWith('/_next/static/')) {
          return cachedExact;
        }
        try {
          const net = await fetch(req);
          if (net.ok) {
            cache.put(req, net.clone()).catch(() => {});
          }
          return net;
        } catch {
          if (cachedExact) return cachedExact;
          if (req.mode === 'navigate') {
            const rootShell = (await cache.match('/')) || (await caches.match('/'));
            if (rootShell) return rootShell;
          }
          throw new Error('Offline and shell uncached');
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
          if (targetUrl && targetUrl !== '/' && 'navigate' in client) {
            try {
              void client.navigate(targetUrl);
            } catch {}
          }
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});
