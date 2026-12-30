import type { QueueSong } from '@/lib/musicTaste';

export const OFFLINE_SHELL_CACHE = 'ika-shell-v3';
export const OFFLINE_DOC_CACHE = 'ika-offline-docs-v1';
export const OFFLINE_AUDIO_CACHE = 'ika-offline-audio-v1';
const OFFLINE_DOCS_META_KEY = 'ika_offline_docs_v1';
const OFFLINE_SONGS_META_KEY = 'ika_offline_songs_v1';
const PERSISTED_SONG_LOOKUP_KEY = 'ika_song_cdn_meta_v1';
const SONG_LOOKUP_TTL_MS = 6 * 24 * 60 * 60 * 1000;

export interface PersistedSongLookupMeta {
  previewUrl?: string;
  youtubeVideoId?: string;
  artworkUrl?: string;
  trackName: string;
  artistName: string;
  collectionName?: string;
  durationSec?: number;
  peakStartSec?: number;
  clipDurationSec?: number;
  sourceProvider?: 'jiosaavn' | 'youtube' | 'itunes';
  savedAtMs: number;
}

export function toLiteCdnAudioUrl(rawUrl?: string): string | undefined {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return undefined;
  if (/(^|\.)saavncdn\.com/i.test(trimmed) || /_(320|160|96)\.mp4(\?|$)/i.test(trimmed)) {
    return trimmed.replace(/_(320|160|96)\.mp4/i, '_48.mp4');
  }
  return trimmed;
}

export function getPersistedSongMeta(songId: string): PersistedSongLookupMeta | null {
  if (typeof window === 'undefined' || !songId) return null;
  try {
    const raw = localStorage.getItem(PERSISTED_SONG_LOOKUP_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw) as Record<string, PersistedSongLookupMeta>;
    const entry = map?.[songId];
    if (!entry || typeof entry.savedAtMs !== 'number') return null;
    if (Date.now() - entry.savedAtMs > SONG_LOOKUP_TTL_MS) return null;
    if (!entry.previewUrl && !entry.youtubeVideoId) return null;
    return entry;
  } catch {
    return null;
  }
}

export function persistSongMeta(
  songId: string,
  meta: Omit<PersistedSongLookupMeta, 'savedAtMs'>
): void {
  if (typeof window === 'undefined' || !songId) return;
  if (!meta.previewUrl && !meta.youtubeVideoId) return;
  try {
    const raw = localStorage.getItem(PERSISTED_SONG_LOOKUP_KEY);
    const map: Record<string, PersistedSongLookupMeta> =
      raw && typeof JSON.parse(raw) === 'object' ? JSON.parse(raw) : {};
    map[songId] = {
      ...meta,
      previewUrl: toLiteCdnAudioUrl(meta.previewUrl),
      savedAtMs: Date.now(),
    };
    const entries = Object.entries(map);
    if (entries.length > 260) {
      entries.sort((a, b) => (b[1]?.savedAtMs || 0) - (a[1]?.savedAtMs || 0));
      localStorage.setItem(PERSISTED_SONG_LOOKUP_KEY, JSON.stringify(Object.fromEntries(entries.slice(0, 260))));
    } else {
      localStorage.setItem(PERSISTED_SONG_LOOKUP_KEY, JSON.stringify(map));
    }
  } catch {}
}

export const CORE_CAMPUS_OFFLINE_DOCS = [
  '/cse2.pdf',
  '/cse8.pdf',
  '/academic_calendar.pdf',
  '/btech_syllabus.pdf',
  '/Assignment_Unit-2_EE.pdf',
  '/cpp_assignment_2.pdf',
  '/cpp_assignment_3.pdf',
  '/ee_assignment_2_solutions.pdf',
  '/papers/sem1/maths_mt1.jpg',
  '/papers/sem1/maths_mt2.jpg',
  '/papers/sem1/physics_mt1.jpg',
  '/papers/sem1/physics_mt2.jpg',
  '/papers/sem1/ds_mt1.jpg',
  '/papers/sem1/ds_mt2.jpg',
  '/papers/sem1/electrical_mt1.jpg',
  '/papers/sem1/electrical_mt2.jpg',
  '/papers/sem1/electronics_mt1.jpg',
  '/papers/sem1/electronics_mt2.jpg',
  '/papers/sem1/evs_mt1.jpg',
  '/papers/sem1/evs_mt2.jpg',
  '/papers/sem1/dt_mt1.jpg',
  '/papers/sem1/dt_mt2.jpg',
  '/papers/sem1/mechanical_mt1.jpg',
  '/papers/sem1/mechanical_mt2.jpg',
  '/papers/sem1/softskills_mt1.jpg',
  '/papers/sem1/softskills_mt2.jpg',
  '/papers/sem1/ai_mt1.jpg',
  '/papers/sem1/ai_mt2.jpg',
  // Lightweight End-Term PYQs (0.45–1.60 MB static Edge CDN) pre-cached offline; heavy 7–9 MB bundles cache on open
  '/papers/endterm/maths_end.pdf',
  '/papers/endterm/physics_end.pdf',
  '/papers/endterm/cpp_end.pdf',
  '/papers/endterm/bee_end.pdf',
  '/papers/endterm/electronics_end.pdf',
  '/papers/endterm/evs_end.pdf',
  '/papers/endterm/mechanical_end.pdf',
  '/papers/endterm/ai_end.pdf',
  '/cabins/kc3-physics-front.jpg',
  '/cabins/kc-ground-seep.jpg',
  '/cabins/aryabhatta-1f-door.jpg',
  '/cabins/aryabhatta-1f-rahul-desk.jpg',
  '/cabins/aryabhatta-3f-eee-door.jpg',
  '/cabins/aryabhatta-3f-prerna-desk.jpg',
  '/cabins/kc-ground-shreya-webd.jpg',
];

// Synchronous in-memory cache of Blob URLs & Docs for instant, zero-latency repeat opens
const MEMORY_OFFLINE_AUDIO_BLOBS = new Map<string, string>();
const MEMORY_OFFLINE_DOC_BYTES = new Map<string, { bytes: Uint8Array; mime: string }>();
const IN_FLIGHT_UPLOAD_WARMS = new Set<string>();
let activeWarmPromise: Promise<number> | null = null;

export function getUploadDocumentUrls(
  uploads: Array<{ id?: string; dataUrl?: string; fileUrl?: string; blobUrl?: string }>
): string[] {
  const urls: string[] = [];
  const seen = new Set<string>();
  for (const u of uploads) {
    if (!u) continue;
    let target = '';
    if (
      u.fileUrl &&
      !u.fileUrl.startsWith('data:') &&
      !u.fileUrl.includes('.private.blob.vercel-storage.com')
    ) {
      target = normalizeDocCacheKey(u.fileUrl);
    } else if (
      u.blobUrl &&
      !u.blobUrl.startsWith('data:') &&
      !u.blobUrl.includes('.private.blob.vercel-storage.com')
    ) {
      target = normalizeDocCacheKey(u.blobUrl);
    } else if (u.id) {
      target = `/api/upload?fileId=${encodeURIComponent(u.id)}`;
    }
    if (target && !seen.has(target)) {
      seen.add(target);
      urls.push(target);
    }
  }
  return urls;
}

function rememberDocBytesInMemory(key: string, bytes: Uint8Array, mime: string): void {
  if (!key || bytes.byteLength === 0) return;
  if (MEMORY_OFFLINE_DOC_BYTES.has(key)) {
    MEMORY_OFFLINE_DOC_BYTES.delete(key);
  }
  if (MEMORY_OFFLINE_DOC_BYTES.size >= 24) {
    const oldestKey = MEMORY_OFFLINE_DOC_BYTES.keys().next().value;
    if (oldestKey) MEMORY_OFFLINE_DOC_BYTES.delete(oldestKey);
  }
  MEMORY_OFFLINE_DOC_BYTES.set(key, { bytes, mime });
}

function notifyOfflineRegistryUpdated(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('ika:offline-updated'));
  }
}

export function normalizeDocCacheKey(rawUrl: string): string {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('blob:') || trimmed.startsWith('data:')) return trimmed;
  if (typeof window === 'undefined') return trimmed;
  try {
    const parsed = new URL(trimmed, window.location.origin);
    if (parsed.origin === window.location.origin) {
      return `${parsed.pathname}${parsed.search}`;
    }
    return parsed.toString();
  } catch {
    return trimmed;
  }
}

export function getOfflineCachedDocKeys(): Set<string> {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = localStorage.getItem(OFFLINE_DOCS_META_KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? new Set(arr.filter((x) => typeof x === 'string')) : new Set();
  } catch {
    return new Set();
  }
}

function recordOfflineDocKey(key: string): void {
  if (typeof window === 'undefined' || !key) return;
  try {
    const set = getOfflineCachedDocKeys();
    if (set.has(key)) return;
    set.add(key);
    localStorage.setItem(OFFLINE_DOCS_META_KEY, JSON.stringify(Array.from(set).slice(-200)));
    notifyOfflineRegistryUpdated();
  } catch {}
}

export function getOfflineCachedSongIds(): Set<string> {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = localStorage.getItem(OFFLINE_SONGS_META_KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? new Set(arr.filter((x) => typeof x === 'string')) : new Set();
  } catch {
    return new Set();
  }
}

function recordOfflineSongId(songId: string): void {
  if (typeof window === 'undefined' || !songId) return;
  try {
    const set = getOfflineCachedSongIds();
    if (set.has(songId)) return;
    set.add(songId);
    localStorage.setItem(OFFLINE_SONGS_META_KEY, JSON.stringify(Array.from(set).slice(-300)));
    notifyOfflineRegistryUpdated();
  } catch {}
}

export function getMemoryOfflineAudioUrl(songId: string): string | null {
  return MEMORY_OFFLINE_AUDIO_BLOBS.get(songId) || null;
}

export function buildOfflineAudioCachePath(
  song: Pick<QueueSong, 'id' | 'query' | 'title' | 'artist'>
): string {
  const params = new URLSearchParams({
    mode: 'audio',
    lite: '1',
    id: song.id,
    q: song.query || `${song.title} ${song.artist}`,
    title: song.title,
    artist: song.artist,
  });
  return `/api/song-preview?${params.toString()}`;
}

export async function ensurePersistentOfflineStorage(): Promise<boolean> {
  if (typeof navigator === 'undefined' || !navigator.storage?.persist) return false;
  try {
    const already = await navigator.storage.persisted?.();
    if (already) return true;
    return await navigator.storage.persist();
  } catch {
    return false;
  }
}

export function buildDeviceDownloadSongPath(
  song: Pick<QueueSong, 'query' | 'title' | 'artist'>,
  userRequested = true
): string {
  const params = new URLSearchParams({
    mode: 'download',
    q: song.query || `${song.title} ${song.artist}`,
    title: song.title,
    artist: song.artist,
    ...(userRequested ? { userRequested: '1' } : {}),
  });
  return `/api/song-preview?${params.toString()}`;
}

/**
 * Interleaves songs round-robin across moods/playlists so background offline caching
 * makes EVERY playlist playable offline within the first few seconds online.
 */
export function interleaveSongsAcrossMoods<
  T extends Pick<QueueSong, 'id' | 'query' | 'title' | 'artist'> & { moodId?: string; moodName?: string }
>(songs: T[]): T[] {
  const buckets = new Map<string, T[]>();
  for (const s of songs) {
    const key = s.moodId || s.moodName || 'misc';
    const list = buckets.get(key) || [];
    list.push(s);
    buckets.set(key, list);
  }
  const queues = Array.from(buckets.values());
  const out: T[] = [];
  const seen = new Set<string>();
  let idx = 0;
  let added = true;
  while (added) {
    added = false;
    for (const q of queues) {
      if (idx < q.length) {
        const item = q[idx];
        if (!seen.has(item.id)) {
          seen.add(item.id);
          out.push(item);
        }
        added = true;
      }
    }
    idx++;
  }
  return out;
}

export async function cacheDocumentOffline(rawUrl: string): Promise<boolean> {
  if (typeof window === 'undefined' || !('caches' in window) || !rawUrl) return false;
  if (rawUrl.startsWith('data:')) {
    return true;
  }
  const key = normalizeDocCacheKey(rawUrl);
  if (!key) return false;
  try {
    const cache = await caches.open(OFFLINE_DOC_CACHE);
    const existing = (await cache.match(key)) || (await cache.match(rawUrl));
    if (existing) {
      recordOfflineDocKey(key);
      return true;
    }
    if (!navigator.onLine) return false;
    const reqUrl = key.startsWith('/') ? `${window.location.origin}${key}` : key;
    const res = await fetch(reqUrl, { cache: 'default' });
    if (!res.ok) return false;
    await cache.put(key, res.clone());
    recordOfflineDocKey(key);
    return true;
  } catch {
    return false;
  }
}

export async function readDocumentBytesOfflineOrNetwork(
  rawUrl: string
): Promise<{ bytes: Uint8Array | null; displayUrl: string; isOfflineCached: boolean; isBlobUrl: boolean }> {
  if (!rawUrl || typeof window === 'undefined') {
    return { bytes: null, displayUrl: rawUrl, isOfflineCached: false, isBlobUrl: false };
  }
  if (rawUrl.startsWith('data:') || rawUrl.startsWith('blob:')) {
    try {
      const resp = await fetch(rawUrl);
      const buf = new Uint8Array(await resp.arrayBuffer());
      return { bytes: buf, displayUrl: rawUrl, isOfflineCached: true, isBlobUrl: false };
    } catch {
      return { bytes: null, displayUrl: rawUrl, isOfflineCached: true, isBlobUrl: false };
    }
  }

  const key = normalizeDocCacheKey(rawUrl);
  const memHit = MEMORY_OFFLINE_DOC_BYTES.get(key);
  if (memHit && memHit.bytes.byteLength > 0) {
    const copy = new Uint8Array(memHit.bytes.byteLength);
    copy.set(memHit.bytes);
    return {
      bytes: memHit.bytes,
      displayUrl: URL.createObjectURL(new Blob([copy.buffer], { type: memHit.mime || 'application/octet-stream' })),
      isOfflineCached: true,
      isBlobUrl: true,
    };
  }

  if ('caches' in window) {
    try {
      const cache = await caches.open(OFFLINE_DOC_CACHE);
      const matched = (await cache.match(key)) || (await cache.match(rawUrl)) || (await caches.match(key));
      if (matched) {
        recordOfflineDocKey(key);
        const blob = await matched.blob();
        const bytes = new Uint8Array(await blob.arrayBuffer());
        rememberDocBytesInMemory(key, bytes, blob.type || matched.headers.get('content-type') || 'application/octet-stream');
        return {
          bytes,
          displayUrl: URL.createObjectURL(blob),
          isOfflineCached: true,
          isBlobUrl: true,
        };
      }
    } catch {}
  }

  if (navigator.onLine) {
    try {
      const reqUrl = key.startsWith('/') ? `${window.location.origin}${key}` : key;
      const net = await fetch(reqUrl, { cache: 'default' });
      if (net.ok) {
        const clone = net.clone();
        const blob = await net.blob();
        const bytes = new Uint8Array(await blob.arrayBuffer());
        rememberDocBytesInMemory(key, bytes, blob.type || net.headers.get('content-type') || 'application/octet-stream');
        if ('caches' in window) {
          caches.open(OFFLINE_DOC_CACHE).then((c) => c.put(key, clone)).catch(() => {});
          recordOfflineDocKey(key);
        }
        return {
          bytes,
          displayUrl: URL.createObjectURL(blob),
          isOfflineCached: true,
          isBlobUrl: true,
        };
      }
    } catch {}
  }

  return { bytes: null, displayUrl: rawUrl, isOfflineCached: false, isBlobUrl: false };
}

async function fetchAudioDirectFromCdn(cdnUrl: string): Promise<{ blob: Blob; contentType: string } | null> {
  const candidates = [cdnUrl];
  if (cdnUrl.includes('_48.mp4')) {
    candidates.push(cdnUrl.replace('_48.mp4', '_96.mp4'));
    candidates.push(cdnUrl.replace('_48.mp4', '_160.mp4'));
  }
  for (const url of candidates) {
    try {
      const res = await fetch(url, { mode: 'cors', cache: 'force-cache' });
      if (!res.ok) continue;
      const ct = res.headers.get('content-type') || 'audio/mp4';
      const blob = await res.blob();
      if (blob && blob.size >= 1024) {
        return { blob, contentType: ct.includes('audio') || ct.includes('mp4') ? ct : 'audio/mp4' };
      }
    } catch {}
  }
  return null;
}

export async function cacheSongAudioOffline(
  song: Pick<QueueSong, 'id' | 'query' | 'title' | 'artist'>,
  directPreviewUrl?: string,
  allowOriginProxyFallback = false
): Promise<boolean> {
  if (typeof window === 'undefined' || !('caches' in window)) return false;
  const audioUrl = buildOfflineAudioCachePath(song);
  try {
    const cache = await caches.open(OFFLINE_AUDIO_CACHE);
    const existing = (await cache.match(audioUrl)) || (await cache.match(audioUrl.replace('&lite=1', '')));
    if (existing) {
      recordOfflineSongId(song.id);
      if (!MEMORY_OFFLINE_AUDIO_BLOBS.has(song.id)) {
        try {
          const blob = await existing.clone().blob();
          if (blob.size >= 1024) {
            MEMORY_OFFLINE_AUDIO_BLOBS.set(song.id, URL.createObjectURL(blob));
          }
        } catch {}
      }
      return true;
    }
    if (!navigator.onLine) return false;

    // 1. Zero-Origin-Transfer Path: check localStorage CDN URL first, else tiny Edge-cached JSON, then download straight from CDN
    let resolvedCdnUrl = toLiteCdnAudioUrl(directPreviewUrl) || toLiteCdnAudioUrl(getPersistedSongMeta(song.id)?.previewUrl) || '';
    if (!resolvedCdnUrl || !/^https:\/\//i.test(resolvedCdnUrl)) {
      try {
        const metaRes = await fetch(`${audioUrl}&direct=json`, { cache: 'force-cache' });
        if (metaRes.ok) {
          const metaJson = (await metaRes.json()) as {
            ok?: boolean;
            cdnUrl?: string;
            trackName?: string;
            artistName?: string;
            durationSec?: number;
            peakStartSec?: number;
            sourceProvider?: 'jiosaavn' | 'youtube' | 'itunes';
          };
          if (metaJson?.ok && metaJson.cdnUrl && /^https:\/\//i.test(metaJson.cdnUrl)) {
            resolvedCdnUrl = toLiteCdnAudioUrl(metaJson.cdnUrl) || metaJson.cdnUrl;
            persistSongMeta(song.id, {
              previewUrl: resolvedCdnUrl,
              trackName: metaJson.trackName || song.title,
              artistName: metaJson.artistName || song.artist,
              durationSec: metaJson.durationSec,
              peakStartSec: metaJson.peakStartSec,
              sourceProvider: metaJson.sourceProvider || 'jiosaavn',
            });
          }
        }
      } catch {}
    }

    if (resolvedCdnUrl && /^https:\/\//i.test(resolvedCdnUrl)) {
      const directHit = await fetchAudioDirectFromCdn(resolvedCdnUrl);
      if (directHit) {
        const cacheResp = new Response(directHit.blob, {
          status: 200,
          headers: {
            'Content-Type': directHit.contentType,
            'Content-Length': String(directHit.blob.size),
          },
        });
        await cache.put(audioUrl, cacheResp);
        recordOfflineSongId(song.id);
        if (!MEMORY_OFFLINE_AUDIO_BLOBS.has(song.id)) {
          MEMORY_OFFLINE_AUDIO_BLOBS.set(song.id, URL.createObjectURL(directHit.blob));
        }
        return true;
      }
    }

    if (!allowOriginProxyFallback) {
      return false;
    }

    // 2. Resilient Fallback Proxy ONLY when explicitly requested if CDN CORS failed
    const res = await fetch(audioUrl, { cache: 'force-cache' });
    if (!res.ok) return false;
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('audio') && !contentType.includes('octet-stream')) {
      return false;
    }
    const clone = res.clone();
    await cache.put(audioUrl, res);
    recordOfflineSongId(song.id);
    if (!MEMORY_OFFLINE_AUDIO_BLOBS.has(song.id)) {
      try {
        const blob = await clone.blob();
        if (blob.size >= 1024) {
          MEMORY_OFFLINE_AUDIO_BLOBS.set(song.id, URL.createObjectURL(blob));
        }
      } catch {}
    }
    return true;
  } catch {
    return false;
  }
}

export async function hydrateMemoryOfflineAudioBlobs(
  songs: Array<Pick<QueueSong, 'id' | 'query' | 'title' | 'artist'>>
): Promise<void> {
  if (typeof window === 'undefined' || !('caches' in window)) return;
  try {
    const cache = await caches.open(OFFLINE_AUDIO_CACHE);
    const cachedKeySet = new Set(
      (await cache.keys()).map((req) => {
        try {
          const u = new URL(req.url);
          return `${u.pathname}${u.search}`;
        } catch {
          return req.url;
        }
      })
    );
    const candidates = songs.filter((song) => {
      const liteUrl = buildOfflineAudioCachePath(song);
      const legacyUrl = liteUrl.replace('&lite=1', '');
      return cachedKeySet.has(liteUrl) || cachedKeySet.has(legacyUrl);
    });
    const batchSize = 8;
    for (let i = 0; i < candidates.length; i += batchSize) {
      await Promise.allSettled(
        candidates.slice(i, i + batchSize).map(async (song) => {
          const audioUrl = buildOfflineAudioCachePath(song);
          const matched = (await cache.match(audioUrl)) || (await cache.match(audioUrl.replace('&lite=1', '')));
          if (!matched) return;
          recordOfflineSongId(song.id);
          if (!MEMORY_OFFLINE_AUDIO_BLOBS.has(song.id)) {
            try {
              const blob = await matched.blob();
              if (blob.size >= 1024) {
                MEMORY_OFFLINE_AUDIO_BLOBS.set(song.id, URL.createObjectURL(blob));
              }
            } catch {}
          }
        })
      );
    }
  } catch {}
}

export async function resolveOfflineSongBlobUrl(
  song: Pick<QueueSong, 'id' | 'query' | 'title' | 'artist'>
): Promise<string | null> {
  const mem = MEMORY_OFFLINE_AUDIO_BLOBS.get(song.id);
  if (mem) return mem;
  if (typeof window === 'undefined' || !('caches' in window)) return null;
  const audioUrl = buildOfflineAudioCachePath(song);
  try {
    const cache = await caches.open(OFFLINE_AUDIO_CACHE);
    const matched = (await cache.match(audioUrl)) || (await cache.match(audioUrl.replace('&lite=1', '')));
    if (!matched) return null;
    recordOfflineSongId(song.id);
    const blob = await matched.blob();
    if (!blob || blob.size < 1024) return null;
    const url = URL.createObjectURL(blob);
    MEMORY_OFFLINE_AUDIO_BLOBS.set(song.id, url);
    return url;
  } catch {
    return null;
  }
}

export async function warmPreFedPlaylistsOffline(
  songs: Array<Pick<QueueSong, 'id' | 'query' | 'title' | 'artist'> & { moodId?: string; moodName?: string }>,
  onProgress?: (done: number, total: number) => void,
  shouldStop?: () => boolean,
  concurrency = 8
): Promise<number> {
  if (typeof window === 'undefined' || !('caches' in window)) return 0;
  const interleaved = interleaveSongsAcrossMoods(songs);
  await hydrateMemoryOfflineAudioBlobs(interleaved);
  if (!navigator.onLine) return 0;

  let nextIdx = 0;
  let cachedCount = getOfflineCachedSongIds().size;
  let completed = 0;
  const total = interleaved.length;

  const worker = async () => {
    while (nextIdx < total) {
      if (shouldStop?.() || !navigator.onLine) break;
      const myIdx = nextIdx++;
      const ok = await cacheSongAudioOffline(interleaved[myIdx]);
      if (ok) cachedCount = Math.max(cachedCount, getOfflineCachedSongIds().size);
      completed++;
      onProgress?.(completed, total);
    }
  };

  await Promise.all(Array.from({ length: Math.min(concurrency, Math.max(1, total)) }, () => worker()));
  return cachedCount;
}

/**
 * Priority-ordered background warmup:
 * 1) Uploaded files (ALL shared/course uploads — awaited FIRST so they open instantaneously next time)
 * 2) Core campus PDFs & solved paper images
 * 3) User's own playlists + Liked Songs (awaited before mood catalog)
 * 4) Remaining pre-fed mood catalog tracks (interleaved across moods)
 */
export async function cacheDocListWithConcurrency(urls: string[], concurrency = 4): Promise<void> {
  if (typeof window === 'undefined' || !('caches' in window) || !navigator.onLine) return;
  const clean = Array.from(new Set(urls.map(normalizeDocCacheKey).filter(Boolean)));
  let idx = 0;
  const worker = async () => {
    while (idx < clean.length) {
      if (!navigator.onLine) break;
      const cur = clean[idx++];
      if (IN_FLIGHT_UPLOAD_WARMS.has(cur)) continue;
      IN_FLIGHT_UPLOAD_WARMS.add(cur);
      try {
        await cacheDocumentOffline(cur);
      } finally {
        IN_FLIGHT_UPLOAD_WARMS.delete(cur);
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(concurrency, Math.max(1, clean.length)) }, () => worker()));
}

export async function captureAndWarmFullOfflineExperience(
  allSongs: Array<Pick<QueueSong, 'id' | 'query' | 'title' | 'artist'> & { moodId?: string; moodName?: string }>,
  uploadDocUrls: string[] = [],
  onProgress?: (done: number, total: number) => void,
  priorityUserSongs: Array<Pick<QueueSong, 'id' | 'query' | 'title' | 'artist'> & { moodId?: string; moodName?: string }> = []
): Promise<void> {
  if (typeof window === 'undefined' || !('caches' in window)) return;

  void ensurePersistentOfflineStorage();

  const combinedSongsMap = new Map<string, Pick<QueueSong, 'id' | 'query' | 'title' | 'artist'> & { moodId?: string; moodName?: string }>();
  for (const s of [...priorityUserSongs, ...interleaveSongsAcrossMoods(allSongs)]) {
    if (s?.id && !combinedSongsMap.has(s.id)) combinedSongsMap.set(s.id, s);
  }
  const orderedSongs = Array.from(combinedSongsMap.values());

  await hydrateMemoryOfflineAudioBlobs(orderedSongs);
  if (!navigator.onLine) return;

  // Ensure PDF.js chunk is loaded while online so its _next/static chunk gets captured below
  try {
    const pdfjs = await import('pdfjs-dist');
    if (pdfjs?.GlobalWorkerOptions) {
      pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
    }
  } catch {}

  try {
    const shellUrls = new Set<string>(['/', '/manifest.json', '/icon-192.png', '/icon-512.png', '/pdf.worker.min.mjs']);
    document.querySelectorAll('script[src]').forEach((el) => {
      const s = el.getAttribute('src');
      if (s && (s.startsWith('/') || s.startsWith(window.location.origin))) shellUrls.add(normalizeDocCacheKey(s));
    });
    document.querySelectorAll('link[rel="stylesheet"][href], link[rel="preload"][href]').forEach((el) => {
      const h = el.getAttribute('href');
      if (h && (h.startsWith('/') || h.startsWith(window.location.origin))) shellUrls.add(normalizeDocCacheKey(h));
    });
    if (typeof performance !== 'undefined' && performance.getEntriesByType) {
      performance.getEntriesByType('resource').forEach((entry) => {
        if (entry.name.startsWith(window.location.origin)) {
          const key = normalizeDocCacheKey(entry.name);
          if (key.startsWith('/_next/static/')) shellUrls.add(key);
        }
      });
    }

    const cleanUploads = Array.from(new Set(uploadDocUrls.map(normalizeDocCacheKey).filter(Boolean)));
    const cleanCore = CORE_CAMPUS_OFFLINE_DOCS.filter((d) => !cleanUploads.includes(d));
    const docUrls = Array.from(new Set([...cleanUploads, ...cleanCore]));

    const shellCache = await caches.open(OFFLINE_SHELL_CACHE);
    await Promise.allSettled(
      Array.from(shellUrls).map(async (u) => {
        if (!(await shellCache.match(u))) {
          const r = await fetch(u, { cache: 'default' });
          if (r.ok) await shellCache.put(u, r);
        }
      })
    );

    if ('serviceWorker' in navigator) {
      const ctrl = navigator.serviceWorker.controller || (await navigator.serviceWorker.ready).active;
      ctrl?.postMessage({
        type: 'IKA_CACHE_URLS',
        shellUrls: Array.from(shellUrls),
        docUrls,
      });
    }

    // PRIORITY 1: ALL uploaded files FIRST at high concurrency so repeat opens & offline access are instant
    if (cleanUploads.length > 0) {
      await cacheDocListWithConcurrency(cleanUploads, 6);
    }

    // PRIORITY 2: Warm official campus docs & past papers concurrently right while songs begin downloading
    const priorityCore = CORE_CAMPUS_OFFLINE_DOCS.slice(0, 8);
    void cacheDocListWithConcurrency([...priorityCore, ...cleanCore], 5);
  } catch {}

  // PRIORITY 3 & 4: User's Liked Songs & Own Playlists FIRST, then interleaved pre-fed mood catalog at fast concurrency
  if (!activeWarmPromise) {
    activeWarmPromise = (async () => {
      let cached = getOfflineCachedSongIds().size;
      const total = orderedSongs.length;
      if (orderedSongs.length > 0) {
        let nextIdx = 0;
        const worker = async () => {
          while (nextIdx < total) {
            if (!navigator.onLine) break;
            const myIdx = nextIdx++;
            const ok = await cacheSongAudioOffline(orderedSongs[myIdx]);
            if (ok) cached = Math.max(cached, getOfflineCachedSongIds().size);
            onProgress?.(myIdx + 1, total);
          }
        };
        await Promise.all(Array.from({ length: Math.min(8, Math.max(1, total)) }, () => worker()));
      }
      return cached;
    })().finally(() => {
      activeWarmPromise = null;
    });
  }
  await activeWarmPromise;
}
