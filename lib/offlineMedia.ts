import type { QueueSong } from '@/lib/musicTaste';

export const OFFLINE_DOC_CACHE = 'ika-offline-docs-v1';
export const OFFLINE_AUDIO_CACHE = 'ika-offline-audio-v1';
const OFFLINE_DOCS_META_KEY = 'ika_offline_docs_v1';
const OFFLINE_SONGS_META_KEY = 'ika_offline_songs_v1';

export const CORE_CAMPUS_OFFLINE_DOCS = [
  '/cse2.pdf',
  '/cse8.pdf',
  '/academic_calendar.pdf',
  '/btech_syllabus.pdf',
];

function notifyOfflineRegistryUpdated(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('ika:offline-updated'));
  }
}

export function normalizeDocCacheKey(rawUrl: string): string {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return '';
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
    localStorage.setItem(OFFLINE_DOCS_META_KEY, JSON.stringify(Array.from(set).slice(-120)));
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
    localStorage.setItem(OFFLINE_SONGS_META_KEY, JSON.stringify(Array.from(set).slice(-250)));
    notifyOfflineRegistryUpdated();
  } catch {}
}

export function buildOfflineAudioCachePath(
  song: Pick<QueueSong, 'id' | 'query' | 'title' | 'artist'>
): string {
  const params = new URLSearchParams({
    mode: 'audio',
    id: song.id,
    q: song.query || `${song.title} ${song.artist}`,
    title: song.title,
    artist: song.artist,
  });
  return `/api/song-preview?${params.toString()}`;
}

export function buildDeviceDownloadSongPath(
  song: Pick<QueueSong, 'query' | 'title' | 'artist'>
): string {
  const params = new URLSearchParams({
    mode: 'download',
    q: song.query || `${song.title} ${song.artist}`,
    title: song.title,
    artist: song.artist,
  });
  return `/api/song-preview?${params.toString()}`;
}

export async function cacheDocumentOffline(rawUrl: string): Promise<boolean> {
  if (typeof window === 'undefined' || !('caches' in window) || !rawUrl) return false;
  const key = normalizeDocCacheKey(rawUrl);
  if (!key) return false;
  try {
    const cache = await caches.open(OFFLINE_DOC_CACHE);
    const existing = await cache.match(key);
    if (existing) {
      recordOfflineDocKey(key);
      return true;
    }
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

export async function resolveOfflineDocumentSource(
  rawUrl: string
): Promise<{ displayUrl: string; isOfflineCached: boolean; isBlobUrl: boolean }> {
  const key = normalizeDocCacheKey(rawUrl);
  if (typeof window === 'undefined' || !('caches' in window) || !key) {
    return { displayUrl: rawUrl, isOfflineCached: false, isBlobUrl: false };
  }
  try {
    const cache = await caches.open(OFFLINE_DOC_CACHE);
    const matched = (await cache.match(key)) || (await cache.match(rawUrl));
    if (matched) {
      recordOfflineDocKey(key);
      if (!navigator.onLine) {
        const blob = await matched.blob();
        return { displayUrl: URL.createObjectURL(blob), isOfflineCached: true, isBlobUrl: true };
      }
      return { displayUrl: rawUrl, isOfflineCached: true, isBlobUrl: false };
    }
  } catch {}
  return { displayUrl: rawUrl, isOfflineCached: false, isBlobUrl: false };
}

export async function cacheSongAudioOffline(
  song: Pick<QueueSong, 'id' | 'query' | 'title' | 'artist'>
): Promise<boolean> {
  if (typeof window === 'undefined' || !('caches' in window)) return false;
  const audioUrl = buildOfflineAudioCachePath(song);
  try {
    const cache = await caches.open(OFFLINE_AUDIO_CACHE);
    const existing = await cache.match(audioUrl);
    if (existing) {
      recordOfflineSongId(song.id);
      return true;
    }
    if (!navigator.onLine) return false;
    const res = await fetch(audioUrl, { cache: 'force-cache' });
    if (!res.ok) return false;
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('audio') && !contentType.includes('octet-stream')) {
      return false;
    }
    await cache.put(audioUrl, res.clone());
    recordOfflineSongId(song.id);
    return true;
  } catch {
    return false;
  }
}

export async function resolveOfflineSongBlobUrl(
  song: Pick<QueueSong, 'id' | 'query' | 'title' | 'artist'>
): Promise<string | null> {
  if (typeof window === 'undefined' || !('caches' in window)) return null;
  const audioUrl = buildOfflineAudioCachePath(song);
  try {
    const cache = await caches.open(OFFLINE_AUDIO_CACHE);
    const matched = await cache.match(audioUrl);
    if (!matched) return null;
    recordOfflineSongId(song.id);
    const blob = await matched.blob();
    if (!blob || blob.size < 1024) return null;
    return URL.createObjectURL(blob);
  } catch {
    return null;
  }
}

export async function warmPreFedPlaylistsOffline(
  songs: Array<Pick<QueueSong, 'id' | 'query' | 'title' | 'artist'>>,
  onProgress?: (done: number, total: number) => void,
  shouldStop?: () => boolean
): Promise<number> {
  if (typeof window === 'undefined' || !navigator.onLine || !('caches' in window)) return 0;
  let cachedCount = 0;
  const total = songs.length;
  for (let i = 0; i < total; i++) {
    if (shouldStop?.()) break;
    const ok = await cacheSongAudioOffline(songs[i]);
    if (ok) cachedCount++;
    onProgress?.(i + 1, total);
  }
  return cachedCount;
}
