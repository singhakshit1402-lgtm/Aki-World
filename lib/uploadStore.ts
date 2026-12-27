import fs from 'fs';
import path from 'path';
import {
  detectActiveStorageProvider,
  isVercelEnv,
  readCloudJson,
  readCloudMeta,
  writeCloudJson,
  writeCloudMeta,
  type CloudStorageProvider,
} from '@/lib/cloudJsonStore';

export type { CloudStorageProvider };
export { detectActiveStorageProvider, isVercelEnv };

export interface TileUploadItem {
  id: string;
  tile: string;
  folder?: string;
  title: string;
  description?: string;
  badge?: string;
  keywords?: string[];
  aiSummary?: string;
  extractedText?: string;
  fileName: string;
  diskFileName?: string;
  fileUrl: string;
  blobUrl?: string;
  dataUrl?: string;
  fileType: 'image' | 'pdf' | 'doc' | 'code' | 'archive' | 'other';
  mimeType: string;
  fileSize: number;
  uploadedAt: string;
  uploadedAtMs: number;
  uploadedBy: string;
  targetSection?: 'CSE-2' | 'CSE-8' | 'CSE-12' | 'both' | 'all';
}

interface RemoteUploadSnapshot {
  revision: number;
  deletedIds: string[];
  uploads: TileUploadItem[];
}

interface UploadMetaSnapshot {
  revision: number;
  count: number;
}

const g = globalThis as unknown as {
  __SHINIGAMI_UPLOADS__?: TileUploadItem[];
  __SHINIGAMI_UPLOAD_REV__?: number;
  __SHINIGAMI_DELETED_UPLOAD_IDS__?: string[];
  __SHINIGAMI_UPLOADS_LOADED__?: boolean;
  __SHINIGAMI_UPLOAD_META_TS__?: number;
  __SHINIGAMI_UPLOAD_FULL_TS__?: number;
};
if (!g.__SHINIGAMI_UPLOADS__) g.__SHINIGAMI_UPLOADS__ = [];
if (!g.__SHINIGAMI_UPLOAD_REV__) g.__SHINIGAMI_UPLOAD_REV__ = 1;
if (!g.__SHINIGAMI_DELETED_UPLOAD_IDS__) g.__SHINIGAMI_DELETED_UPLOAD_IDS__ = [];
const UPLOAD_META_KV_KEY = 'ika_shinigami_uploads_meta_v2';
const UPLOAD_META_TTL_MS = 30_000;

const SEED_DATA_FILE = path.join(process.cwd(), 'data', 'uploads.json');
const DATA_FILE = isVercelEnv
  ? path.join('/tmp', 'uploads.json')
  : path.join(process.cwd(), 'data', 'uploads.json');
const TOMBSTONE_FILE = isVercelEnv
  ? path.join('/tmp', 'uploads_deleted.json')
  : path.join(process.cwd(), 'data', 'uploads_deleted.json');
export const UPLOADS_DIR = isVercelEnv
  ? path.join('/tmp', 'uploads')
  : path.join(process.cwd(), 'public', 'uploads');

const UPLOAD_CLOUD_OPTS = {
  kvKey: 'ika_shinigami_uploads_v2',
  blobPath: 'ika-cloud/uploads-manifest.json',
  githubPath: 'cloud-uploads-manifest.json',
};

export function ensureUploadDirectories() {
  try {
    const dataDir = path.dirname(DATA_FILE);
    if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
  } catch {}
  try {
    if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  } catch {}
}

function loadDeletedIds(): Set<string> {
  const deleted = new Set<string>(g.__SHINIGAMI_DELETED_UPLOAD_IDS__ || []);
  try {
    if (fs.existsSync(TOMBSTONE_FILE)) {
      const raw = fs.readFileSync(TOMBSTONE_FILE, 'utf8');
      const arr = JSON.parse(raw);
      if (Array.isArray(arr)) {
        arr.forEach((id) => typeof id === 'string' && deleted.add(id));
      }
    }
  } catch {}
  return deleted;
}

/** Ultra-low-bandwidth revision check (~40 bytes) so polls never re-download megabytes from Upstash. */
export async function getUploadsMetaFastAsync(): Promise<{
  revision: number;
  count: number;
  topId: string | null;
  provider: CloudStorageProvider;
  persistentStorage: boolean;
}> {
  const { provider, persistent } = detectActiveStorageProvider();
  const now = Date.now();
  if (
    g.__SHINIGAMI_UPLOADS_LOADED__ &&
    g.__SHINIGAMI_UPLOAD_META_TS__ &&
    now - g.__SHINIGAMI_UPLOAD_META_TS__ < UPLOAD_META_TTL_MS
  ) {
    const curList = g.__SHINIGAMI_UPLOADS__ || [];
    return {
      revision: g.__SHINIGAMI_UPLOAD_REV__ || 1,
      count: curList.length,
      topId: curList[0]?.id || null,
      provider,
      persistentStorage: persistent,
    };
  }

  if (provider === 'upstash-kv') {
    const meta = await readCloudMeta<UploadMetaSnapshot>(UPLOAD_META_KV_KEY);
    if (meta && typeof meta.revision === 'number') {
      g.__SHINIGAMI_UPLOAD_META_TS__ = now;
      if (g.__SHINIGAMI_UPLOADS_LOADED__ && meta.revision === (g.__SHINIGAMI_UPLOAD_REV__ || 1)) {
        const curList = g.__SHINIGAMI_UPLOADS__ || [];
        return {
          revision: meta.revision,
          count: meta.count,
          topId: curList[0]?.id || null,
          provider,
          persistentStorage: persistent,
        };
      }
      const snap = await getStoredUploadsAsync(true);
      return {
        revision: snap.revision,
        count: snap.uploads.length,
        topId: snap.uploads[0]?.id || null,
        provider,
        persistentStorage: persistent,
      };
    }
  }

  const snap = await getStoredUploadsAsync(false);
  return {
    revision: snap.revision,
    count: snap.uploads.length,
    topId: snap.uploads[0]?.id || null,
    provider: snap.provider,
    persistentStorage: snap.persistentStorage,
  };
}

export async function getStoredUploadsAsync(forceCloud = false): Promise<{
  uploads: TileUploadItem[];
  revision: number;
  provider: CloudStorageProvider;
  persistentStorage: boolean;
}> {
  ensureUploadDirectories();
  const { provider, persistent } = detectActiveStorageProvider();
  const now = Date.now();

  if (
    !forceCloud &&
    g.__SHINIGAMI_UPLOADS_LOADED__ &&
    g.__SHINIGAMI_UPLOAD_FULL_TS__ &&
    now - g.__SHINIGAMI_UPLOAD_FULL_TS__ < UPLOAD_META_TTL_MS
  ) {
    return {
      uploads: g.__SHINIGAMI_UPLOADS__ || [],
      revision: g.__SHINIGAMI_UPLOAD_REV__ || 1,
      provider,
      persistentStorage: persistent,
    };
  }

  if (!forceCloud && provider === 'upstash-kv' && g.__SHINIGAMI_UPLOADS_LOADED__) {
    const meta = await readCloudMeta<UploadMetaSnapshot>(UPLOAD_META_KV_KEY);
    if (meta && typeof meta.revision === 'number' && meta.revision === (g.__SHINIGAMI_UPLOAD_REV__ || 1)) {
      g.__SHINIGAMI_UPLOAD_FULL_TS__ = now;
      g.__SHINIGAMI_UPLOAD_META_TS__ = now;
      return {
        uploads: g.__SHINIGAMI_UPLOADS__ || [],
        revision: g.__SHINIGAMI_UPLOAD_REV__ || 1,
        provider,
        persistentStorage: persistent,
      };
    }
  }

  const remoteSnap = await readCloudJson<RemoteUploadSnapshot>(UPLOAD_CLOUD_OPTS);
  const deleted = loadDeletedIds();
  if (remoteSnap?.deletedIds) {
    remoteSnap.deletedIds.forEach((id) => deleted.add(id));
  }

  const mergedMap = new Map<string, TileUploadItem>();

  const hasAuthoritativeRemote = Boolean(remoteSnap && Array.isArray(remoteSnap.uploads));

  try {
    if (fs.existsSync(SEED_DATA_FILE)) {
      const seedParsed = JSON.parse(fs.readFileSync(SEED_DATA_FILE, 'utf8'));
      if (Array.isArray(seedParsed)) {
        seedParsed.forEach((item: TileUploadItem) => {
          if (item?.id && !deleted.has(item.id)) mergedMap.set(item.id, item);
        });
      }
    }
  } catch {}

  if (!hasAuthoritativeRemote) {
    try {
      if (fs.existsSync(DATA_FILE) && DATA_FILE !== SEED_DATA_FILE) {
        const parsed = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
        if (Array.isArray(parsed)) {
          parsed.forEach((item: TileUploadItem) => {
            if (item?.id && !deleted.has(item.id)) mergedMap.set(item.id, item);
          });
        }
      }
    } catch {}

    if (Array.isArray(g.__SHINIGAMI_UPLOADS__)) {
      g.__SHINIGAMI_UPLOADS__.forEach((item: TileUploadItem) => {
        if (item?.id && !deleted.has(item.id)) mergedMap.set(item.id, item);
      });
    }
  }

  if (remoteSnap?.uploads) {
    remoteSnap.uploads.forEach((item: TileUploadItem) => {
      if (item?.id && !deleted.has(item.id)) mergedMap.set(item.id, item);
    });
  }

  const uploads = Array.from(mergedMap.values()).sort(
    (a, b) => (b.uploadedAtMs || 0) - (a.uploadedAtMs || 0)
  );
  const revision = hasAuthoritativeRemote && typeof remoteSnap?.revision === 'number'
    ? remoteSnap.revision
    : Math.max(g.__SHINIGAMI_UPLOAD_REV__ || 1, remoteSnap?.revision || 1);
  g.__SHINIGAMI_UPLOADS__ = uploads;
  g.__SHINIGAMI_DELETED_UPLOAD_IDS__ = Array.from(deleted);
  g.__SHINIGAMI_UPLOAD_REV__ = revision;
  g.__SHINIGAMI_UPLOADS_LOADED__ = true;
  g.__SHINIGAMI_UPLOAD_META_TS__ = now;
  g.__SHINIGAMI_UPLOAD_FULL_TS__ = now;

  return { uploads, revision, provider, persistentStorage: persistent };
}

export async function saveStoredUploadsAsync(
  items: TileUploadItem[],
  newlyDeletedIds: string[] = []
): Promise<{ revision: number; provider: CloudStorageProvider; persistentStorage: boolean }> {
  const deleted = loadDeletedIds();
  newlyDeletedIds.forEach((id) => deleted.add(id));
  const cleanItems = items
    .filter((item) => item?.id && !deleted.has(item.id))
    .map((item) =>
      item.fileUrl && item.dataUrl && item.fileUrl === item.dataUrl
        ? { ...item, fileUrl: `/api/upload?fileId=${encodeURIComponent(item.id)}` }
        : item
    );

  const nextRev = Math.max(Date.now(), (g.__SHINIGAMI_UPLOAD_REV__ || 1) + 1);
  g.__SHINIGAMI_UPLOADS__ = cleanItems;
  g.__SHINIGAMI_DELETED_UPLOAD_IDS__ = Array.from(deleted);
  g.__SHINIGAMI_UPLOAD_REV__ = nextRev;
  g.__SHINIGAMI_UPLOADS_LOADED__ = true;
  g.__SHINIGAMI_UPLOAD_META_TS__ = Date.now();
  g.__SHINIGAMI_UPLOAD_FULL_TS__ = Date.now();

  ensureUploadDirectories();
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(cleanItems, null, 2), 'utf8');
  } catch {}
  try {
    fs.writeFileSync(TOMBSTONE_FILE, JSON.stringify(Array.from(deleted), null, 2), 'utf8');
  } catch {}

  const snapshot: RemoteUploadSnapshot = {
    revision: nextRev,
    deletedIds: Array.from(deleted),
    uploads: cleanItems,
  };

  const { provider, persistent } = detectActiveStorageProvider();
  const cloudSaved = await writeCloudJson(
    {
      ...UPLOAD_CLOUD_OPTS,
      commitMessage: `chore(storage): sync ${cleanItems.length} campus upload(s)`,
    },
    snapshot
  );
  if (provider === 'upstash-kv') {
    await writeCloudMeta<UploadMetaSnapshot>(UPLOAD_META_KV_KEY, {
      revision: nextRev,
      count: cleanItems.length,
    });
  }

  return {
    revision: nextRev,
    provider,
    persistentStorage: cloudSaved || (!isVercelEnv && provider === 'local-disk' ? persistent : false),
  };
}

export function extractPlainTextSnippet(buffer: Buffer, fileName: string, mime: string): string {
  const ext = path.extname(fileName).toLowerCase();
  const isTextLike =
    mime.startsWith('text/') ||
    mime.includes('json') ||
    mime.includes('xml') ||
    ['.txt', '.md', '.csv', '.json', '.c', '.cpp', '.py', '.js', '.ts', '.tsx', '.html', '.css', '.sql', '.java'].includes(ext);

  if (isTextLike) {
    return buffer.toString('utf8').slice(0, 6000);
  }

  if (ext === '.pdf' || mime === 'application/pdf') {
    const latin = buffer.toString('latin1').replace(/stream[\s\S]*?endstream/g, ' ');
    const chunks: string[] = [];
    const litMatches = latin.matchAll(/\(([^()\\]{4,100})\)/g);
    for (const m of litMatches) {
      const cleaned = m[1].replace(/[^\x20-\x7E]/g, ' ').replace(/\s+/g, ' ').trim();
      if (
        cleaned.length >= 4 &&
        /[a-zA-Z]{3,}/.test(cleaned) &&
        !/^(?:Chromium|Skia\/PDF|Identity-H|Font|Catalog|Pages|ProcSet|Google\s*Docs)/i.test(cleaned) &&
        cleaned.replace(/[a-zA-Z0-9\s.,:;?!'()-]/g, '').length <= Math.max(1, Math.floor(cleaned.length * 0.12))
      ) {
        chunks.push(cleaned);
      }
      if (chunks.join(' ').length > 3500) break;
    }
    return chunks.join(' ').slice(0, 4000);
  }

  return '';
}

const SEARCH_STOP_WORDS = new Set([
  'the', 'is', 'are', 'was', 'were', 'for', 'and', 'can', 'you', 'give', 'me', 'show',
  'find', 'search', 'get', 'tell', 'about', 'what', 'which', 'where', 'when', 'why', 'who',
  'how', 'does', 'did', 'please', 'plz', 'pls', 'dikhao', 'batao', 'do', 'kya', 'hai', 'ka', 'ki',
  'ke', 'se', 'ko', 'mein', 'me', 'on', 'in', 'at', 'of', 'to', 'by', 'as', 'an', 'be',
  'or', 'my', 'we', 'us', 'it', 'with', 'from', 'this', 'that', 'these', 'those', 'all',
  'uploaded', 'upload', 'uploads', 'files', 'file', 'document', 'documents', 'doc', 'docs',
  'pdf', 'pdfs', 'image', 'photo', 'boss', 'ika', 'room', 'rate', 'price', 'today', 'time', 'both',
  'notes', 'explain', 'example', 'examples', 'meaning', 'define', 'definition', 'solve', 'solved',
  'question', 'questions', 'answer', 'answers', 'hindi', 'hinglish', 'english', 'simple', 'step',
  'steps', 'topic', 'concept', 'concepts', 'difference', 'between', 'help', 'samjhao',
  'bataiye', 'likho', 'theorem', 'numerical', 'numericals', 'formula', 'formulas',
  'unit', 'chapter', 'discuss', 'discussion', 'kaise', 'kyon', 'wala', 'wali', 'waale', 'waali', 'wale',
  'mam', 'maam', 'madam', 'sir', 'prof', 'professor', 'teacher', 'faculty', 'bhai', 'yaar', 'dost',
  'bhejo', 'send', 'share', 'chahiye', 'chaiye', 'dedo', 'de', 'karo', 'kardo', 'krdo', 'open', 'link',
  'download', 'sheet', 'sheets', 'material', 'kaunsi', 'konsi', 'konsa', 'kaun',
]);

const SHORT_ALLOWED_TOKENS = new Set(['ai', 'ml', 'os', 'db', 'cn', 'c#', 'js', 'py', 'go', 'c+', 'ee', 'ds', 'dt']);

const TOKEN_SYNONYM_MAP: Record<string, string[]> = {
  cpp: ['c++', '25cs101', 'ds'],
  '25cs101': ['cpp', 'c++', 'ds'],
  electrical: ['bee', 'ee', '25el101'],
  bee: ['electrical', 'ee', '25el101'],
  ee: ['electrical', 'bee', '25el101'],
  '25el101': ['electrical', 'bee', 'ee'],
  physics: ['25as101', 'phy'],
  maths: ['math', 'mathematics', 'flas', '25as102'],
  math: ['maths', 'mathematics', 'flas', '25as102'],
  electronics: ['ece', 'bec', '25ec101'],
  evs: ['environment', 'sustainability', '25as103'],
  mechanical: ['mech', '25me101'],
  mech: ['mechanical', '25me101'],
  soft: ['softskills', '25hu101'],
  softskills: ['soft', 'communication', '25hu101'],
  dt: ['design', 'thinking', '25hu102'],
  design: ['dt', '25hu102'],
  ai: ['artificial', 'intelligence', '25ai101'],
  assignment: ['assign', 'asignment'],
  assign: ['assignment'],
  asignment: ['assignment'],
  timetable: ['schedule', 'datesheet', 'time'],
  schedule: ['timetable', 'datesheet'],
  syllabus: ['units', 'curriculum'],
};

function extractSearchTokens(qLower: string): { base: string[]; unitRefs: string[] } {
  const normalized = qLower
    .replace(/\bc\+\+/g, 'cpp ')
    .replace(/\bma['’`]?am\b/g, ' ')
    .replace(/[^a-z0-9\s+#.-]/g, ' ');
  const baseSet = new Set<string>();
  for (const rawWord of normalized.split(/\s+/)) {
    const w = rawWord.trim();
    if (!w || SEARCH_STOP_WORDS.has(w)) continue;
    if (w.length >= 3 || SHORT_ALLOWED_TOKENS.has(w)) {
      baseSet.add(w);
    }
  }

  const unitRefs: string[] = [];
  for (const m of qLower.matchAll(/\b(?:unit|assignment|assign|module|ch|chapter|no\.?)\s*[-#:]?\s*(\d{1,2})\b/gi)) {
    const n = m[1];
    unitRefs.push(n, `unit-${n}`, `unit ${n}`, `assignment ${n}`, `assignment-${n}`);
    baseSet.delete(n);
  }
  return { base: Array.from(baseSet), unitRefs: Array.from(new Set(unitRefs)) };
}

function tokenMatchesText(text: string, tok: string): boolean {
  if (!text || !tok) return false;
  const variants = [tok, ...(TOKEN_SYNONYM_MAP[tok] || [])];
  return variants.some((v) => {
    if (v.length <= 3) {
      const escaped = v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i').test(text);
    }
    return text.includes(v);
  });
}

export function matchUploadedFiles<
  T extends Pick<
    TileUploadItem,
    'id' | 'tile' | 'title' | 'description' | 'badge' | 'keywords' | 'aiSummary' | 'extractedText' | 'fileName' | 'targetSection'
  >
>(query: string, items: T[], userSection?: string, isBoss = false): T[] {
  const qLower = query.toLowerCase().trim();
  const visible = items.filter((u) => {
    if (isBoss) return true;
    if (!u.targetSection || u.targetSection === 'both' || u.targetSection === 'all') return true;
    return !userSection || u.targetSection === userSection;
  });

  if (visible.length === 0) return [];

  const isListAllFilesIntent =
    /\b(all uploaded|uploaded files|all files|shared files|boss.*upload|kya upload|recent upload|show uploads|list uploads)\b/i.test(
      qLower
    );

  const { base: queryTokens, unitRefs } = extractSearchTokens(qLower);

  if (isListAllFilesIntent && queryTokens.length === 0 && unitRefs.length === 0) {
    return visible.slice(0, 6);
  }

  if (queryTokens.length === 0 && unitRefs.length === 0) return [];

  const scored = visible
    .map((item) => {
      const titleL = (item.title || '').toLowerCase();
      const fileL = (item.fileName || '').toLowerCase();
      const descL = (item.description || '').toLowerCase();
      const sumL = (item.aiSummary || '').toLowerCase();
      const kwL = (item.keywords || []).join(' ').toLowerCase();
      const badgeL = `${item.badge || ''} ${item.tile || ''}`.toLowerCase();
      const textL = (item.extractedText || '').toLowerCase();

      let score = 0;
      let matchedTokens = 0;
      for (const tok of queryTokens) {
        let matchedThisTok = false;
        if (tokenMatchesText(titleL, tok)) { score += 35; matchedThisTok = true; }
        if (tokenMatchesText(kwL, tok)) { score += 26; matchedThisTok = true; }
        if (tokenMatchesText(sumL, tok)) { score += 22; matchedThisTok = true; }
        if (tokenMatchesText(descL, tok)) { score += 18; matchedThisTok = true; }
        if (tokenMatchesText(fileL, tok)) { score += 18; matchedThisTok = true; }
        if (tokenMatchesText(badgeL, tok)) { score += 14; matchedThisTok = true; }
        if (tokenMatchesText(textL, tok)) { score += 12; matchedThisTok = true; }
        if (matchedThisTok) matchedTokens += 1;
      }

      if (unitRefs.length > 0 && unitRefs.some((uTok) => tokenMatchesText(`${titleL} ${fileL} ${kwL} ${sumL} ${descL}`, uTok))) {
        score += 24;
        matchedTokens += 1;
      }
      return { item, score, matchedTokens };
    })
    .filter((x) => {
      if (x.score < 34) return false;
      if (queryTokens.length >= 3 && x.matchedTokens < 2 && x.score < 48) return false;
      return true;
    })
    .sort((a, b) => b.score - a.score);

  if (scored.length === 0 && isListAllFilesIntent) {
    return visible.slice(0, 6);
  }
  if (scored.length === 0) return [];
  const topScore = scored[0].score;
  const topMatched = scored[0].matchedTokens;
  return scored
    .filter((x) => x.score >= Math.max(34, Math.floor(topScore * 0.65)) && x.matchedTokens >= Math.max(1, topMatched - 1))
    .slice(0, 5)
    .map((x) => x.item);
}
