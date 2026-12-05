import fs from 'fs';
import path from 'path';

export interface TileUploadItem {
  id: string;
  tile: string;
  title: string;
  description?: string;
  badge?: string;
  keywords?: string[];
  aiSummary?: string;
  extractedText?: string;
  fileName: string;
  diskFileName?: string;
  fileUrl: string;
  dataUrl?: string;
  fileType: 'image' | 'pdf' | 'doc' | 'code' | 'archive' | 'other';
  mimeType: string;
  fileSize: number;
  uploadedAt: string;
  uploadedAtMs: number;
  uploadedBy: string;
  targetSection?: 'CSE-2' | 'CSE-8' | 'both';
}

export type CloudStorageProvider =
  | 'upstash-kv'
  | 'vercel-blob'
  | 'github-branch'
  | 'local-disk'
  | 'ephemeral-tmp';

interface RemoteUploadSnapshot {
  revision: number;
  deletedIds: string[];
  uploads: TileUploadItem[];
}

const g = globalThis as unknown as {
  __SHINIGAMI_UPLOADS__?: TileUploadItem[];
  __SHINIGAMI_UPLOAD_REV__?: number;
  __SHINIGAMI_DELETED_UPLOAD_IDS__?: string[];
};
if (!g.__SHINIGAMI_UPLOADS__) g.__SHINIGAMI_UPLOADS__ = [];
if (!g.__SHINIGAMI_UPLOAD_REV__) g.__SHINIGAMI_UPLOAD_REV__ = 1;
if (!g.__SHINIGAMI_DELETED_UPLOAD_IDS__) g.__SHINIGAMI_DELETED_UPLOAD_IDS__ = [];

export const isVercelEnv = Boolean(
  process.env.VERCEL ||
  process.env.VERCEL_ENV ||
  process.env.AWS_LAMBDA_FUNCTION_NAME ||
  (process.platform !== 'win32' &&
    typeof process.cwd === 'function' &&
    (process.cwd().startsWith('/var/task') || process.cwd().startsWith('/vercel')))
);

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

const KV_KEY = 'ika_shinigami_uploads_v2';
const BLOB_MANIFEST_PATH = 'ika-cloud/uploads-manifest.json';
const GITHUB_STORAGE_BRANCH = 'uploads-store';
const GITHUB_MANIFEST_PATH = 'cloud-uploads-manifest.json';

function getKvConfig(): { url: string; token: string } | null {
  const url = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '').trim();
  const token = (process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '').trim();
  return url && token ? { url, token } : null;
}

function getVercelBlobToken(): string {
  return (process.env.BLOB_READ_WRITE_TOKEN || '').trim();
}

function getGitHubStorageConfig(): { token: string; owner: string; repo: string } | null {
  const token = (process.env.GITHUB_STORAGE_TOKEN || process.env.GITHUB_TOKEN || '').trim();
  if (!token) return null;
  const fullRepo = (
    process.env.GITHUB_STORAGE_REPO ||
    process.env.VERCEL_GIT_REPO_SLUG_FULL ||
    (process.env.VERCEL_GIT_REPO_OWNER && process.env.VERCEL_GIT_REPO_SLUG
      ? `${process.env.VERCEL_GIT_REPO_OWNER}/${process.env.VERCEL_GIT_REPO_SLUG}`
      : 'singhakshit1402-lgtm/Aki-World')
  ).trim();
  const [owner, repo] = fullRepo.split('/');
  if (!owner || !repo) return null;
  return { token, owner, repo };
}

export function detectActiveStorageProvider(): { provider: CloudStorageProvider; persistent: boolean } {
  if (getKvConfig()) return { provider: 'upstash-kv', persistent: true };
  if (getVercelBlobToken()) return { provider: 'vercel-blob', persistent: true };
  if (getGitHubStorageConfig()) return { provider: 'github-branch', persistent: true };
  if (!isVercelEnv) return { provider: 'local-disk', persistent: true };
  return { provider: 'ephemeral-tmp', persistent: false };
}

async function readFromKv(): Promise<RemoteUploadSnapshot | null> {
  const kv = getKvConfig();
  if (!kv) return null;
  try {
    const res = await fetch(`${kv.url}/get/${encodeURIComponent(KV_KEY)}`, {
      headers: { Authorization: `Bearer ${kv.token}` },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const body = (await res.json()) as { result?: string | RemoteUploadSnapshot | null };
    if (!body?.result) return null;
    const parsed = typeof body.result === 'string' ? JSON.parse(body.result) : body.result;
    if (parsed && Array.isArray(parsed.uploads)) return parsed as RemoteUploadSnapshot;
  } catch {}
  return null;
}

async function writeToKv(snapshot: RemoteUploadSnapshot): Promise<void> {
  const kv = getKvConfig();
  if (!kv) return;
  try {
    await fetch(`${kv.url}/set/${encodeURIComponent(KV_KEY)}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${kv.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(snapshot),
    });
  } catch {}
}

async function readFromVercelBlob(): Promise<RemoteUploadSnapshot | null> {
  const token = getVercelBlobToken();
  if (!token) return null;
  try {
    const listRes = await fetch(
      `https://blob.vercel-storage.com?prefix=${encodeURIComponent(BLOB_MANIFEST_PATH)}&limit=1`,
      {
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
      }
    );
    if (!listRes.ok) return null;
    const listData = (await listRes.json()) as { blobs?: Array<{ url?: string; pathname?: string }> };
    const blobUrl = listData?.blobs?.[0]?.url;
    if (!blobUrl) return null;
    const fileRes = await fetch(blobUrl, { cache: 'no-store' });
    if (!fileRes.ok) return null;
    const parsed = (await fileRes.json()) as RemoteUploadSnapshot;
    if (parsed && Array.isArray(parsed.uploads)) return parsed;
  } catch {}
  return null;
}

async function writeToVercelBlob(snapshot: RemoteUploadSnapshot): Promise<void> {
  const token = getVercelBlobToken();
  if (!token) return;
  try {
    await fetch(`https://blob.vercel-storage.com/${BLOB_MANIFEST_PATH}`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
        'x-api-version': '7',
        'x-content-type': 'application/json',
        'x-add-random-suffix': 'false',
        'x-cache-control-max-age': '0',
      },
      body: JSON.stringify(snapshot),
    });
  } catch {}
}

async function ensureGitHubStorageBranch(cfg: { token: string; owner: string; repo: string }): Promise<boolean> {
  const headers = {
    Authorization: `Bearer ${cfg.token}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  try {
    const refCheck = await fetch(
      `https://api.github.com/repos/${cfg.owner}/${cfg.repo}/git/ref/heads/${GITHUB_STORAGE_BRANCH}`,
      { headers, cache: 'no-store' }
    );
    if (refCheck.ok) return true;

    const repoInfoRes = await fetch(`https://api.github.com/repos/${cfg.owner}/${cfg.repo}`, {
      headers,
      cache: 'no-store',
    });
    if (!repoInfoRes.ok) return false;
    const repoInfo = (await repoInfoRes.json()) as { default_branch?: string };
    const baseBranch = repoInfo.default_branch || 'main';
    const baseRefRes = await fetch(
      `https://api.github.com/repos/${cfg.owner}/${cfg.repo}/git/ref/heads/${baseBranch}`,
      { headers, cache: 'no-store' }
    );
    if (!baseRefRes.ok) return false;
    const baseRef = (await baseRefRes.json()) as { object?: { sha?: string } };
    const baseSha = baseRef?.object?.sha;
    if (!baseSha) return false;

    const createRes = await fetch(`https://api.github.com/repos/${cfg.owner}/${cfg.repo}/git/refs`, {
      method: 'POST',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ref: `refs/heads/${GITHUB_STORAGE_BRANCH}`,
        sha: baseSha,
      }),
    });
    return createRes.ok;
  } catch {
    return false;
  }
}

async function readFromGitHubBranch(): Promise<{ snapshot: RemoteUploadSnapshot; sha: string } | null> {
  const cfg = getGitHubStorageConfig();
  if (!cfg) return null;
  try {
    const res = await fetch(
      `https://api.github.com/repos/${cfg.owner}/${cfg.repo}/contents/${GITHUB_MANIFEST_PATH}?ref=${GITHUB_STORAGE_BRANCH}`,
      {
        headers: {
          Authorization: `Bearer ${cfg.token}`,
          Accept: 'application/vnd.github+json',
          'X-GitHub-Api-Version': '2022-11-28',
        },
        cache: 'no-store',
      }
    );
    if (!res.ok) return null;
    const body = (await res.json()) as { content?: string; sha?: string; download_url?: string };
    let jsonText = '';
    if (body.content) {
      jsonText = Buffer.from(body.content.replace(/\n/g, ''), 'base64').toString('utf8');
    } else if (body.download_url) {
      const rawRes = await fetch(body.download_url, { cache: 'no-store' });
      if (rawRes.ok) jsonText = await rawRes.text();
    }
    if (!jsonText) return null;
    const parsed = JSON.parse(jsonText) as RemoteUploadSnapshot;
    if (parsed && Array.isArray(parsed.uploads) && body.sha) {
      return { snapshot: parsed, sha: body.sha };
    }
  } catch {}
  return null;
}

async function writeToGitHubBranch(snapshot: RemoteUploadSnapshot): Promise<void> {
  const cfg = getGitHubStorageConfig();
  if (!cfg) return;
  try {
    const ready = await ensureGitHubStorageBranch(cfg);
    if (!ready) return;
    const existing = await readFromGitHubBranch();
    const contentB64 = Buffer.from(JSON.stringify(snapshot), 'utf8').toString('base64');
    await fetch(
      `https://api.github.com/repos/${cfg.owner}/${cfg.repo}/contents/${GITHUB_MANIFEST_PATH}`,
      {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${cfg.token}`,
          Accept: 'application/vnd.github+json',
          'X-GitHub-Api-Version': '2022-11-28',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: `chore(storage): sync ${snapshot.uploads.length} campus upload(s) [skip ci]`,
          content: contentB64,
          branch: GITHUB_STORAGE_BRANCH,
          ...(existing?.sha ? { sha: existing.sha } : {}),
        }),
      }
    );
  } catch {}
}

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

export async function getStoredUploadsAsync(): Promise<{
  uploads: TileUploadItem[];
  revision: number;
  provider: CloudStorageProvider;
  persistentStorage: boolean;
}> {
  ensureUploadDirectories();
  const { provider, persistent } = detectActiveStorageProvider();

  let remoteSnap: RemoteUploadSnapshot | null = null;
  if (provider === 'upstash-kv') remoteSnap = await readFromKv();
  else if (provider === 'vercel-blob') remoteSnap = await readFromVercelBlob();
  else if (provider === 'github-branch') remoteSnap = (await readFromGitHubBranch())?.snapshot || null;

  const deleted = loadDeletedIds();
  if (remoteSnap?.deletedIds) {
    remoteSnap.deletedIds.forEach((id) => deleted.add(id));
  }

  const mergedMap = new Map<string, TileUploadItem>();

  // 1. Seed file (non-deleted)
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

  // 2. Runtime disk file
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

  // 3. In-memory global uploads
  if (Array.isArray(g.__SHINIGAMI_UPLOADS__)) {
    g.__SHINIGAMI_UPLOADS__.forEach((item: TileUploadItem) => {
      if (item?.id && !deleted.has(item.id)) mergedMap.set(item.id, item);
    });
  }

  // 4. Shared Cloud Snapshot (Upstash KV / Vercel Blob / GitHub uploads-store branch)
  if (remoteSnap?.uploads) {
    remoteSnap.uploads.forEach((item: TileUploadItem) => {
      if (item?.id && !deleted.has(item.id)) mergedMap.set(item.id, item);
    });
  }

  const uploads = Array.from(mergedMap.values()).sort(
    (a, b) => (b.uploadedAtMs || 0) - (a.uploadedAtMs || 0)
  );
  const revision = Math.max(g.__SHINIGAMI_UPLOAD_REV__ || 1, remoteSnap?.revision || 1);
  g.__SHINIGAMI_UPLOADS__ = uploads;
  g.__SHINIGAMI_DELETED_UPLOAD_IDS__ = Array.from(deleted);
  g.__SHINIGAMI_UPLOAD_REV__ = revision;

  return { uploads, revision, provider, persistentStorage: persistent };
}

export async function saveStoredUploadsAsync(
  items: TileUploadItem[],
  newlyDeletedIds: string[] = []
): Promise<{ revision: number; provider: CloudStorageProvider; persistentStorage: boolean }> {
  const deleted = loadDeletedIds();
  newlyDeletedIds.forEach((id) => deleted.add(id));
  const cleanItems = items.filter((item) => item?.id && !deleted.has(item.id));

  const nextRev = Math.max(g.__SHINIGAMI_UPLOAD_REV__ || 1, 1) + 1;
  g.__SHINIGAMI_UPLOADS__ = cleanItems;
  g.__SHINIGAMI_DELETED_UPLOAD_IDS__ = Array.from(deleted);
  g.__SHINIGAMI_UPLOAD_REV__ = nextRev;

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
  if (provider === 'upstash-kv') await writeToKv(snapshot);
  else if (provider === 'vercel-blob') await writeToVercelBlob(snapshot);
  else if (provider === 'github-branch') await writeToGitHubBranch(snapshot);

  return { revision: nextRev, provider, persistentStorage: persistent };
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

  // Lightweight ASCII string extraction for PDF documents (catches titles/headings inside non-compressed PDFs cleanly)
  if (ext === '.pdf' || mime === 'application/pdf') {
    const latin = buffer.toString('latin1');
    const chunks: string[] = [];
    const litMatches = latin.matchAll(/\(([^()\\]{3,80})\)/g);
    for (const m of litMatches) {
      const cleaned = m[1].replace(/[^\x20-\x7E]/g, ' ').replace(/\s+/g, ' ').trim();
      if (cleaned.length >= 3 && /[a-zA-Z]{2,}/.test(cleaned)) {
        chunks.push(cleaned);
      }
      if (chunks.join(' ').length > 3500) break;
    }
    return chunks.join(' ').slice(0, 4000);
  }

  return '';
}

const SEARCH_STOP_WORDS = new Set([
  'the', 'is', 'are', 'was', 'for', 'and', 'can', 'you', 'give', 'me', 'show',
  'find', 'search', 'get', 'tell', 'about', 'what', 'which', 'where', 'please',
  'plz', 'dikhao', 'batao', 'do', 'kya', 'hai', 'ka', 'ki', 'ke', 'se', 'ko',
  'mein', 'me', 'uploaded', 'upload', 'files', 'file', 'document', 'documents',
  'pdf', 'image', 'photo', 'boss', 'ika',
]);

export function matchUploadedFiles<
  T extends Pick<
    TileUploadItem,
    'id' | 'tile' | 'title' | 'description' | 'badge' | 'keywords' | 'aiSummary' | 'extractedText' | 'fileName' | 'targetSection'
  >
>(query: string, items: T[], userSection?: string, isBoss = false): T[] {
  const qLower = query.toLowerCase().trim();
  const visible = items.filter((u) => {
    if (isBoss) return true;
    if (!u.targetSection || u.targetSection === 'both') return true;
    return !userSection || u.targetSection === userSection;
  });

  if (visible.length === 0) return [];

  const isListAllFilesIntent =
    /\b(all uploaded|uploaded files|all files|shared files|boss.*upload|kya upload|recent upload|show uploads|list uploads)\b/i.test(
      qLower
    );

  const queryTokens = qLower
    .replace(/[^a-z0-9\s+#.-]/g, ' ')
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length >= 2 && !SEARCH_STOP_WORDS.has(w));

  if (isListAllFilesIntent && queryTokens.length === 0) {
    return visible.slice(0, 6);
  }

  if (queryTokens.length === 0) return [];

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
      for (const tok of queryTokens) {
        if (titleL.includes(tok)) score += 35;
        if (kwL.includes(tok)) score += 26;
        if (sumL.includes(tok)) score += 22;
        if (descL.includes(tok)) score += 18;
        if (fileL.includes(tok)) score += 18;
        if (badgeL.includes(tok)) score += 14;
        if (textL.includes(tok)) score += 12;
      }
      return { item, score };
    })
    .filter((x) => x.score >= 18)
    .sort((a, b) => b.score - a.score);

  if (scored.length === 0 && isListAllFilesIntent) {
    return visible.slice(0, 6);
  }
  return scored.slice(0, 5).map((x) => x.item);
}
