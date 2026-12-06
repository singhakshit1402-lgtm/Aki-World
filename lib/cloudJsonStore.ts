export type CloudStorageProvider =
  | 'upstash-kv'
  | 'vercel-blob'
  | 'github-branch'
  | 'local-disk'
  | 'ephemeral-tmp';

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

const gCloud = globalThis as unknown as {
  __UPSTASH_KV_EXHAUSTED_UNTIL__?: number;
  __BLOB_READ_CACHE__?: Record<string, { url: string; etag?: string; data?: unknown }>;
};
if (!gCloud.__BLOB_READ_CACHE__) gCloud.__BLOB_READ_CACHE__ = {};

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
  if (getKvConfig() && !isKvTemporarilyExhausted()) return { provider: 'upstash-kv', persistent: true };
  if (getVercelBlobToken()) return { provider: 'vercel-blob', persistent: true };
  if (getGitHubStorageConfig()) return { provider: 'github-branch', persistent: true };
  if (!isVercelEnv) return { provider: 'local-disk', persistent: true };
  return { provider: 'ephemeral-tmp', persistent: false };
}

/** Uploads a binary file directly to Vercel Blob when BLOB_READ_WRITE_TOKEN is available, keeping Redis tiny. */
export async function uploadBinaryToVercelBlob(
  blobPath: string,
  buffer: Buffer,
  contentType: string
): Promise<string | null> {
  const token = getVercelBlobToken();
  if (!token) return null;
  try {
    const res = await fetch(`https://blob.vercel-storage.com/${blobPath}`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
        'x-api-version': '7',
        'x-content-type': contentType || 'application/octet-stream',
        'x-add-random-suffix': 'true',
      },
      body: new Uint8Array(buffer),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { url?: string };
    return data?.url || null;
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
export async function writeCloudMeta<T>(kvKey: string, value: T): Promise<void> {
  const kv = getKvConfig();
  if (!kv || isKvTemporarilyExhausted()) return;
  try {
    const res = await fetch(`${kv.url}/set/${encodeURIComponent(kvKey)}`, {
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

/** Reads a JSON snapshot cleanly with automatic failover from Upstash KV -> Vercel Blob -> GitHub branch. */
export async function readCloudJson<T>(opts: {
  kvKey: string;
  blobPath: string;
  githubPath: string;
}): Promise<T | null> {
  const { provider } = detectActiveStorageProvider();

  if (provider === 'upstash-kv') {
    const kv = getKvConfig();
    if (kv) {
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
            // Fall through to Blob / GitHub backup automatically
          } else if (body?.result) {
            return typeof body.result === 'string' ? (JSON.parse(body.result) as T) : body.result;
          } else {
            return null;
          }
        }
      } catch {}
    }
  }

  const blobToken = getVercelBlobToken();
  if (provider === 'vercel-blob' || blobToken) {
    if (blobToken) {
      try {
        const blobCache = gCloud.__BLOB_READ_CACHE__!;
        const cachedEntry = blobCache[opts.blobPath];

        // Avoid expensive Blob `list` (Advanced Op) by hitting the cached public URL with ETag conditional GET
        if (cachedEntry?.url) {
          const condHeaders: Record<string, string> = {};
          if (cachedEntry.etag) condHeaders['If-None-Match'] = cachedEntry.etag;
          const cachedRes = await fetch(cachedEntry.url, { headers: condHeaders, cache: 'no-store' });
          if (cachedRes.status === 304 && cachedEntry.data !== undefined) {
            return cachedEntry.data as T;
          }
          if (cachedRes.ok) {
            const parsed = (await cachedRes.json()) as T;
            const nextEtag = cachedRes.headers.get('etag') || cachedEntry.etag;
            blobCache[opts.blobPath] = { url: cachedEntry.url, etag: nextEtag, data: parsed };
            return parsed;
          }
          if (cachedRes.status === 404) {
            delete blobCache[opts.blobPath];
          }
        }

        const listRes = await fetch(
          `https://blob.vercel-storage.com?prefix=${encodeURIComponent(opts.blobPath)}&limit=1`,
          {
            headers: { Authorization: `Bearer ${blobToken}` },
            cache: 'no-store',
          }
        );
        if (listRes.ok) {
          const listData = (await listRes.json()) as { blobs?: Array<{ url?: string }> };
          const blobUrl = listData?.blobs?.[0]?.url;
          if (blobUrl) {
            const fileRes = await fetch(blobUrl, { cache: 'no-store' });
            if (fileRes.ok) {
              const parsed = (await fileRes.json()) as T;
              blobCache[opts.blobPath] = {
                url: blobUrl,
                etag: fileRes.headers.get('etag') || undefined,
                data: parsed,
              };
              return parsed;
            }
          }
        }
      } catch {}
    }
  }

  if (provider === 'github-branch' || getGitHubStorageConfig()) {
    const gh = await readGitHubJsonFile<T>(opts.githubPath);
    if (gh?.data) return gh.data;
  }

  return null;
}

/** Persists a JSON snapshot cleanly with automatic failover if Upstash hits free monthly bandwidth limit. */
export async function writeCloudJson<T>(
  opts: {
    kvKey: string;
    blobPath: string;
    githubPath: string;
    commitMessage: string;
  },
  value: T
): Promise<void> {
  const { provider } = detectActiveStorageProvider();

  if (provider === 'upstash-kv') {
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
            return;
          }
        } else {
          const errTxt = await res.text().catch(() => '');
          markKvExhaustedIfLimitError(res.status, errTxt);
        }
      } catch {}
    }
  }

  const blobToken = getVercelBlobToken();
  if (provider === 'vercel-blob' || blobToken) {
    if (blobToken) {
      try {
        const res = await fetch(`https://blob.vercel-storage.com/${opts.blobPath}`, {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${blobToken}`,
            'x-api-version': '7',
            'x-content-type': 'application/json',
            'x-add-random-suffix': 'false',
            'x-cache-control-max-age': '0',
          },
          body: JSON.stringify(value),
        });
        if (res.ok) {
          const putData = (await res.json().catch(() => null)) as { url?: string } | null;
          if (putData?.url && gCloud.__BLOB_READ_CACHE__) {
            gCloud.__BLOB_READ_CACHE__[opts.blobPath] = { url: putData.url, data: value };
          }
          return;
        }
      } catch {}
    }
  }

  if (provider === 'github-branch' || getGitHubStorageConfig()) {
    const cfg = getGitHubStorageConfig();
    if (!cfg) return;
    try {
      const ready = await ensureGitHubStorageBranch(cfg);
      if (!ready) return;
      const existing = await readGitHubJsonFile<T>(opts.githubPath);
      const contentB64 = Buffer.from(JSON.stringify(value), 'utf8').toString('base64');
      await fetch(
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
    } catch {}
  }
}
