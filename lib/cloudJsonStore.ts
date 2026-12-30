import { get as blobGet, list as blobList, put as blobPut } from '@vercel/blob';

export type CloudStorageProvider =
  | 'upstash-kv'
  | 'vercel-blob'
  | 'github-branch'
  | 'local-disk'
  | 'ephemeral-tmp';

type BlobAccessType = 'public' | 'private';

export const isVercelEnv = Boolean(
  process.env.VERCEL ||
  process.env.VERCEL_ENV ||
  process.env.AWS_LAMBDA_FUNCTION_NAME ||
  (process.platform !== 'win32' &&
    typeof process.cwd === 'function' &&
    (process.cwd().startsWith('/var/task') || process.cwd().startsWith('/vercel')))
);

const GITHUB_STORAGE_BRANCH = 'uploads-store';

function getKvConfig(): { url: string; token: string } | null {
  const url = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '').trim();
  const token = (process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '').trim();
  return url && token ? { url, token } : null;
}

function getVercelBlobToken(): string {
  const direct = (process.env.BLOB_READ_WRITE_TOKEN || '').trim();
  if (direct) return direct;
  for (const [key, val] of Object.entries(process.env)) {
    if (
      /READ_WRITE_TOKEN$/i.test(key) &&
      typeof val === 'string' &&
      val.trim().startsWith('vercel_blob_rw_')
    ) {
      return val.trim();
    }
  }
  return '';
}

function getVercelBlobStoreId(): string {
  const direct = (process.env.BLOB_STORE_ID || '').trim();
  if (direct) return direct;
  for (const [key, val] of Object.entries(process.env)) {
    if (/BLOB_STORE_ID$/i.test(key) && typeof val === 'string' && val.trim()) {
      return val.trim();
    }
  }
  return '';
}

function hasVercelBlobConfig(): boolean {
  if (getVercelBlobToken()) return true;
  const storeId = getVercelBlobStoreId();
  return Boolean(storeId && (isVercelEnv || (process.env.VERCEL_OIDC_TOKEN || '').trim()));
}

function getBlobAuthOptions(): { token?: string; storeId?: string } {
  const token = getVercelBlobToken();
  if (token) return { token };
  const storeId = getVercelBlobStoreId();
  return storeId ? { storeId } : {};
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

const gCloud = globalThis as unknown as {
  __UPSTASH_KV_EXHAUSTED_UNTIL__?: number;
  __BLOB_READ_CACHE__?: Record<string, { url: string; etag?: string; data?: unknown }>;
  __BLOB_LIST_CHECKED_AT__?: Record<string, number>;
  __BLOB_MISSING_UNTIL__?: Record<string, number>;
  __BLOB_LAST_PUT_AT__?: Record<string, number>;
  __BLOB_STORE_ACCESS__?: BlobAccessType;
};
if (!gCloud.__BLOB_READ_CACHE__) gCloud.__BLOB_READ_CACHE__ = {};
if (!gCloud.__BLOB_LIST_CHECKED_AT__) gCloud.__BLOB_LIST_CHECKED_AT__ = {};
if (!gCloud.__BLOB_MISSING_UNTIL__) gCloud.__BLOB_MISSING_UNTIL__ = {};
if (!gCloud.__BLOB_LAST_PUT_AT__) gCloud.__BLOB_LAST_PUT_AT__ = {};

// Guardrails to stay well under Vercel Blob's 2,000 Advanced Operations/month free limit:
// blobList() and blobPut() each cost 1 Advanced Op; blobGet() is a Simple Op (10,000/month).
const BLOB_LIST_COOLDOWN_MS = 6 * 60 * 60 * 1000; // Max 1 blobList() fallback per path per 6 hours per lambda
const BLOB_MISSING_CACHE_MS = 30 * 60 * 1000; // Cache 404 misses for 30 min (zero repeated calls for absent files)

function isBlobAccessMismatchError(err: unknown): BlobAccessType | null {
  const msg = err instanceof Error ? err.message : String(err || '');
  if (/cannot use public access on a private store|store is private/i.test(msg)) return 'private';
  if (/cannot use private access on a public store|store is public/i.test(msg)) return 'public';
  if (/access/i.test(msg) && /private/i.test(msg)) return 'private';
  if (/access/i.test(msg) && /public/i.test(msg)) return 'public';
  return null;
}

async function runBlobWithAutoAccess<T>(fn: (access: BlobAccessType) => Promise<T>): Promise<T> {
  const primary: BlobAccessType = gCloud.__BLOB_STORE_ACCESS__ || 'public';
  try {
    const out = await fn(primary);
    gCloud.__BLOB_STORE_ACCESS__ = primary;
    return out;
  } catch (err) {
    const suggested = isBlobAccessMismatchError(err);
    const secondary: BlobAccessType = suggested || (primary === 'public' ? 'private' : 'public');
    if (secondary === primary && !suggested) throw err;
    try {
      const retryOut = await fn(secondary);
      gCloud.__BLOB_STORE_ACCESS__ = secondary;
      return retryOut;
    } catch {
      throw err;
    }
  }
}

function isKvTemporarilyExhausted(): boolean {
  return Boolean(
    gCloud.__UPSTASH_KV_EXHAUSTED_UNTIL__ && Date.now() < gCloud.__UPSTASH_KV_EXHAUSTED_UNTIL__
  );
}

function markKvExhaustedIfLimitError(status: number, bodyText?: string): boolean {
  if (
    status === 429 ||
    status === 402 ||
    status === 403 ||
    /bandwidth|max.*request|limit|exceeded|quota|ratelimit/i.test(bodyText || '')
  ) {
    gCloud.__UPSTASH_KV_EXHAUSTED_UNTIL__ = Date.now() + 15 * 60 * 1000;
    return true;
  }
  return false;
}

export function detectActiveStorageProvider(): { provider: CloudStorageProvider; persistent: boolean } {
  // Prioritize Vercel Blob (supports BOTH OIDC BLOB_STORE_ID & static BLOB_READ_WRITE_TOKEN)
  if (hasVercelBlobConfig()) return { provider: 'vercel-blob', persistent: true };
  if (getKvConfig() && !isKvTemporarilyExhausted()) return { provider: 'upstash-kv', persistent: true };
  if (getGitHubStorageConfig()) return { provider: 'github-branch', persistent: true };
  if (!isVercelEnv) return { provider: 'local-disk', persistent: true };
  return { provider: 'ephemeral-tmp', persistent: false };
}

/** Uploads a binary file directly to Vercel Blob via official SDK (OIDC + static token compatible). */
export async function uploadBinaryToVercelBlob(
  blobPath: string,
  buffer: Buffer,
  contentType: string
): Promise<string | null> {
  if (!hasVercelBlobConfig()) return null;
  try {
    const authOpts = getBlobAuthOptions();
    const putRes = await runBlobWithAutoAccess((access) =>
      blobPut(blobPath, buffer, {
        access,
        addRandomSuffix: true,
        contentType: contentType || 'application/octet-stream',
        ...authOpts,
      })
    );
    return putRes?.url || null;
  } catch {
    return null;
  }
}

/** Proxies a binary file from Vercel Blob via official SDK (supports OIDC Private & Public stores cleanly). */
export async function fetchVercelBlobBinary(
  targetUrl: string
): Promise<{ buffer: Buffer; contentType: string } | null> {
  if (!targetUrl) return null;
  const isBlobUrl = targetUrl.includes('.blob.vercel-storage.com') || !targetUrl.startsWith('http');

  if (isBlobUrl && hasVercelBlobConfig()) {
    try {
      const authOpts = getBlobAuthOptions();
      const forcedAccess: BlobAccessType | undefined = targetUrl.includes('.private.blob.vercel-storage.com')
        ? 'private'
        : targetUrl.includes('.public.blob.vercel-storage.com')
        ? 'public'
        : undefined;
      const result = forcedAccess
        ? await blobGet(targetUrl, { access: forcedAccess, useCache: true, ...authOpts })
        : await runBlobWithAutoAccess((access) =>
            blobGet(targetUrl, { access, useCache: true, ...authOpts })
          );
      if (result && result.statusCode === 200 && result.stream) {
        const arr = await new Response(result.stream).arrayBuffer();
        return {
          buffer: Buffer.from(arr),
          contentType: result.blob.contentType || 'application/octet-stream',
        };
      }
    } catch {
      // Fallback to direct fetch below if public HTTPS URL
    }
  }

  if (!targetUrl.startsWith('https://')) return null;
  const blobToken = getVercelBlobToken();
  try {
    const headers: Record<string, string> = {};
    if (blobToken && !targetUrl.includes('.public.blob.vercel-storage.com')) {
      headers.Authorization = `Bearer ${blobToken}`;
    }
    const res = await fetch(targetUrl, { headers, cache: 'no-store' });
    if (!res.ok) return null;
    const arr = await res.arrayBuffer();
    return {
      buffer: Buffer.from(arr),
      contentType: res.headers.get('content-type') || 'application/octet-stream',
    };
  } catch {
    return null;
  }
}

/** Reads a small JSON/meta value from Upstash KV (~40 bytes) to avoid pulling multi-MB keys on polls. */
export async function readCloudMeta<T>(kvKey: string): Promise<T | null> {
  const kv = getKvConfig();
  if (!kv || isKvTemporarilyExhausted()) return null;
  try {
    const res = await fetch(`${kv.url}/get/${encodeURIComponent(kvKey)}`, {
      headers: { Authorization: `Bearer ${kv.token}` },
      cache: 'no-store',
    });
    if (!res.ok) {
      const errTxt = await res.text().catch(() => '');
      markKvExhaustedIfLimitError(res.status, errTxt);
      return null;
    }
    const body = (await res.json()) as { result?: string | T | null; error?: string };
    if (body?.error && markKvExhaustedIfLimitError(429, body.error)) return null;
    if (!body?.result) return null;
    return typeof body.result === 'string' ? (JSON.parse(body.result) as T) : body.result;
  } catch {
    return null;
  }
}

/** Writes a small JSON/meta value (~40 bytes) to Upstash KV. */
export async function writeCloudMeta<T>(kvKey: string, value: T, ttlSeconds?: number): Promise<void> {
  const kv = getKvConfig();
  if (!kv || isKvTemporarilyExhausted()) return;
  try {
    const endpoint =
      typeof ttlSeconds === 'number' && ttlSeconds > 0
        ? `${kv.url}/set/${encodeURIComponent(kvKey)}?EX=${Math.floor(ttlSeconds)}`
        : `${kv.url}/set/${encodeURIComponent(kvKey)}`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${kv.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(value),
    });
    if (!res.ok) {
      const errTxt = await res.text().catch(() => '');
      markKvExhaustedIfLimitError(res.status, errTxt);
    }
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

async function readGitHubJsonFile<T>(manifestPath: string): Promise<{ data: T; sha: string } | null> {
  const cfg = getGitHubStorageConfig();
  if (!cfg) return null;
  try {
    const res = await fetch(
      `https://api.github.com/repos/${cfg.owner}/${cfg.repo}/contents/${manifestPath}?ref=${GITHUB_STORAGE_BRANCH}`,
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
    if (!jsonText || !body.sha) return null;
    return { data: JSON.parse(jsonText) as T, sha: body.sha };
  } catch {
    return null;
  }
}

/** Reads a JSON snapshot cleanly with zero redundant Vercel Blob Advanced Operations (list()). */
export async function readCloudJson<T>(opts: {
  kvKey: string;
  blobPath: string;
  githubPath: string;
  preferNonBlob?: boolean;
  skipListFallback?: boolean;
}): Promise<T | null> {
  const kv = getKvConfig();
  if (opts.preferNonBlob && kv && !isKvTemporarilyExhausted()) {
    try {
      const res = await fetch(`${kv.url}/get/${encodeURIComponent(opts.kvKey)}`, {
        headers: { Authorization: `Bearer ${kv.token}` },
        cache: 'no-store',
      });
      if (!res.ok) {
        const errTxt = await res.text().catch(() => '');
        markKvExhaustedIfLimitError(res.status, errTxt);
      } else {
        const body = (await res.json()) as { result?: string | T | null; error?: string };
        if (!body?.error || !markKvExhaustedIfLimitError(429, body.error)) {
          if (body?.result) {
            return typeof body.result === 'string' ? (JSON.parse(body.result) as T) : body.result;
          }
        }
      }
    } catch {}
  }

  const { provider } = detectActiveStorageProvider();

  const missingUntil = gCloud.__BLOB_MISSING_UNTIL__?.[opts.blobPath] || 0;
  if ((provider === 'vercel-blob' || hasVercelBlobConfig()) && Date.now() >= missingUntil) {
    try {
      const authOpts = getBlobAuthOptions();
      const blobCache = gCloud.__BLOB_READ_CACHE__!;
      const cachedEntry = blobCache[opts.blobPath];

      const res = await runBlobWithAutoAccess((access) =>
        blobGet(cachedEntry?.url || opts.blobPath, {
          access,
          useCache: false,
          ifNoneMatch: cachedEntry?.etag,
          ...authOpts,
        })
      );

      if (res) {
        if (res.statusCode === 304 && cachedEntry?.data !== undefined) {
          return cachedEntry.data as T;
        }
        if (res.statusCode === 200 && res.stream) {
          const parsed = (await new Response(res.stream).json()) as T;
          blobCache[opts.blobPath] = {
            url: res.blob.url,
            etag: res.blob.etag,
            data: parsed,
          };
          delete gCloud.__BLOB_MISSING_UNTIL__![opts.blobPath];
          return parsed;
        }
      }

      // Strictly throttle blobList() fallback (1 Advanced Op each!) to at most 1x per 6h per lambda
      if (cachedEntry?.url) {
        delete blobCache[opts.blobPath];
      }
      const lastListedAt = gCloud.__BLOB_LIST_CHECKED_AT__?.[opts.blobPath] || 0;
      if (!opts.skipListFallback && Date.now() - lastListedAt >= BLOB_LIST_COOLDOWN_MS) {
        gCloud.__BLOB_LIST_CHECKED_AT__![opts.blobPath] = Date.now();
        const listed = await blobList({ prefix: opts.blobPath, limit: 1, ...authOpts });
        const found = listed?.blobs?.[0];
        if (found?.url) {
          const res2 = await runBlobWithAutoAccess((access) =>
            blobGet(found.url, { access, useCache: false, ...authOpts })
          );
          if (res2 && res2.statusCode === 200 && res2.stream) {
            const parsed = (await new Response(res2.stream).json()) as T;
            blobCache[opts.blobPath] = {
              url: res2.blob.url,
              etag: res2.blob.etag,
              data: parsed,
            };
            delete gCloud.__BLOB_MISSING_UNTIL__![opts.blobPath];
            return parsed;
          }
        } else {
          gCloud.__BLOB_MISSING_UNTIL__![opts.blobPath] = Date.now() + BLOB_MISSING_CACHE_MS;
        }
      } else if (!cachedEntry) {
        gCloud.__BLOB_MISSING_UNTIL__![opts.blobPath] = Date.now() + BLOB_MISSING_CACHE_MS;
      }
    } catch {
      // Cache transient miss briefly so we don't hammer Blob on repeated requests
      gCloud.__BLOB_MISSING_UNTIL__![opts.blobPath] = Date.now() + 5 * 60 * 1000;
    }
  }

  if (!opts.preferNonBlob && kv && !isKvTemporarilyExhausted()) {
    try {
      const res = await fetch(`${kv.url}/get/${encodeURIComponent(opts.kvKey)}`, {
        headers: { Authorization: `Bearer ${kv.token}` },
        cache: 'no-store',
      });
      if (!res.ok) {
        const errTxt = await res.text().catch(() => '');
        markKvExhaustedIfLimitError(res.status, errTxt);
      } else {
        const body = (await res.json()) as { result?: string | T | null; error?: string };
        if (body?.error && markKvExhaustedIfLimitError(429, body.error)) {
          // Fall through to GitHub backup
        } else if (body?.result) {
          return typeof body.result === 'string' ? (JSON.parse(body.result) as T) : body.result;
        }
      }
    } catch {}
  }

  if (provider === 'github-branch' || getGitHubStorageConfig()) {
    const gh = await readGitHubJsonFile<T>(opts.githubPath);
    if (gh?.data) return gh.data;
  }

  return null;
}

/** Persists a JSON snapshot cleanly, prioritizing Upstash KV for high-churn state to preserve Vercel Blob Advanced Ops. */
export async function writeCloudJson<T>(
  opts: {
    kvKey: string;
    blobPath: string;
    githubPath: string;
    commitMessage: string;
    preferNonBlob?: boolean;
    minBlobPutIntervalMs?: number;
  },
  value: T
): Promise<boolean> {
  const kv = getKvConfig();
  if (opts.preferNonBlob && kv && !isKvTemporarilyExhausted()) {
    try {
      const res = await fetch(`${kv.url}/set/${encodeURIComponent(opts.kvKey)}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${kv.token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(value),
      });
      if (res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        if (!body?.error || !markKvExhaustedIfLimitError(429, body.error)) {
          return true;
        }
      } else {
        const errTxt = await res.text().catch(() => '');
        markKvExhaustedIfLimitError(res.status, errTxt);
      }
    } catch {}
  }

  const { provider } = detectActiveStorageProvider();

  if (provider === 'vercel-blob' || hasVercelBlobConfig()) {
    const now = Date.now();
    const minInterval = opts.minBlobPutIntervalMs || 0;
    const lastPut = gCloud.__BLOB_LAST_PUT_AT__?.[opts.blobPath] || 0;
    if (minInterval > 0 && now - lastPut < minInterval) {
      // Coalesced locally in RAM (avoids burning Blob's 2,000 Advanced Ops/month quota on rapid bursts)
      return true;
    }
    try {
      const authOpts = getBlobAuthOptions();
      const putData = await runBlobWithAutoAccess((access) =>
        blobPut(opts.blobPath, JSON.stringify(value), {
          access,
          allowOverwrite: true,
          addRandomSuffix: false,
          contentType: 'application/json',
          cacheControlMaxAge: 0,
          ...authOpts,
        })
      );
      if (putData?.url && gCloud.__BLOB_READ_CACHE__) {
        gCloud.__BLOB_READ_CACHE__[opts.blobPath] = {
          url: putData.url,
          etag: putData.etag,
          data: value,
        };
        delete gCloud.__BLOB_MISSING_UNTIL__![opts.blobPath];
        gCloud.__BLOB_LAST_PUT_AT__![opts.blobPath] = Date.now();
      }
      return Boolean(putData?.url);
    } catch {
      // Fall through cleanly to KV / GitHub backup
    }
  }

  if (provider === 'upstash-kv' || (!hasVercelBlobConfig() && getKvConfig() && !isKvTemporarilyExhausted())) {
    const kv = getKvConfig();
    if (kv) {
      try {
        const res = await fetch(`${kv.url}/set/${encodeURIComponent(opts.kvKey)}`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${kv.token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(value),
        });
        if (res.ok) {
          const body = (await res.json().catch(() => ({}))) as { error?: string };
          if (!body?.error || !markKvExhaustedIfLimitError(429, body.error)) {
            return true;
          }
        } else {
          const errTxt = await res.text().catch(() => '');
          markKvExhaustedIfLimitError(res.status, errTxt);
        }
      } catch {}
    }
  }

  if (provider === 'github-branch' || getGitHubStorageConfig()) {
    const cfg = getGitHubStorageConfig();
    if (!cfg) return false;
    try {
      const ready = await ensureGitHubStorageBranch(cfg);
      if (!ready) return false;
      const existing = await readGitHubJsonFile<T>(opts.githubPath);
      const contentB64 = Buffer.from(JSON.stringify(value), 'utf8').toString('base64');
      const ghRes = await fetch(
        `https://api.github.com/repos/${cfg.owner}/${cfg.repo}/contents/${opts.githubPath}`,
        {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${cfg.token}`,
            Accept: 'application/vnd.github+json',
            'X-GitHub-Api-Version': '2022-11-28',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            message: `${opts.commitMessage} [skip ci]`,
            content: contentB64,
            branch: GITHUB_STORAGE_BRANCH,
            ...(existing?.sha ? { sha: existing.sha } : {}),
          }),
        }
      );
      return ghRes.ok;
    } catch {
      return false;
    }
  }

  return false;
}
