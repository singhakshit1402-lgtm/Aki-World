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

export interface LearnedKnowledgeEntry {
  id: string;
  sourceType: 'upload' | 'chat' | 'admin' | 'site';
  sourceId?: string;
  title: string;
  fact: string;
  category: string;
  keywords: string[];
  privateBossOnly?: boolean;
  createdAt: string;
  updatedAt: string;
}

interface LearnedKnowledgeSnapshot {
  revision: number;
  deletedIds?: string[];
  entries: LearnedKnowledgeEntry[];
}

const g = globalThis as unknown as {
  __SHINIGAMI_LEARNED_KNOWLEDGE__?: LearnedKnowledgeEntry[];
  __SHINIGAMI_LEARNED_REV__?: number;
  __SHINIGAMI_DELETED_LEARNED_IDS__?: string[];
  __SHINIGAMI_LEARNED_LOADED__?: boolean;
  __SHINIGAMI_LEARNED_LAST_SYNC_MS__?: number;
};

if (!g.__SHINIGAMI_LEARNED_KNOWLEDGE__) g.__SHINIGAMI_LEARNED_KNOWLEDGE__ = [];
if (!g.__SHINIGAMI_LEARNED_REV__) g.__SHINIGAMI_LEARNED_REV__ = 1;
if (!g.__SHINIGAMI_DELETED_LEARNED_IDS__) g.__SHINIGAMI_DELETED_LEARNED_IDS__ = [];
const LEARNED_META_KV_KEY = 'ika_shinigami_learned_meta_v1';
const LEARNED_CACHE_TTL_MS = 300_000;

const SEED_LEARNED_FILE = path.join(process.cwd(), 'data', 'learned_knowledge.json');
const LEARNED_FILE = isVercelEnv
  ? path.join('/tmp', 'learned_knowledge.json')
  : path.join(process.cwd(), 'data', 'learned_knowledge.json');

const CLOUD_OPTS = {
  kvKey: 'ika_shinigami_learned_knowledge_v1',
  blobPath: 'ika-cloud/learned-knowledge.json',
  githubPath: 'cloud-learned-knowledge.json',
  preferNonBlob: true,
  skipListFallback: true,
  minBlobPutIntervalMs: 30_000,
};

function ensureDir() {
  try {
    const dir = path.dirname(LEARNED_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  } catch {}
}

/** Loads persistently learned facts with 35s RAM cache + 35-byte Redis revision check. */
export async function getLearnedKnowledgeAsync(forceCloud = false): Promise<{
  entries: LearnedKnowledgeEntry[];
  revision: number;
  provider?: CloudStorageProvider;
}> {
  ensureDir();
  const { provider } = detectActiveStorageProvider();
  const now = Date.now();
  if (
    !forceCloud &&
    g.__SHINIGAMI_LEARNED_LOADED__ &&
    g.__SHINIGAMI_LEARNED_LAST_SYNC_MS__ &&
    now - g.__SHINIGAMI_LEARNED_LAST_SYNC_MS__ < LEARNED_CACHE_TTL_MS
  ) {
    return {
      entries: g.__SHINIGAMI_LEARNED_KNOWLEDGE__ || [],
      revision: g.__SHINIGAMI_LEARNED_REV__ || 1,
      provider,
    };
  }

  if (!forceCloud && provider === 'upstash-kv' && g.__SHINIGAMI_LEARNED_LOADED__) {
    const meta = await readCloudMeta<{ revision: number }>(LEARNED_META_KV_KEY);
    if (meta && typeof meta.revision === 'number' && meta.revision === (g.__SHINIGAMI_LEARNED_REV__ || 1)) {
      g.__SHINIGAMI_LEARNED_LAST_SYNC_MS__ = now;
      return {
        entries: g.__SHINIGAMI_LEARNED_KNOWLEDGE__ || [],
        revision: g.__SHINIGAMI_LEARNED_REV__ || 1,
        provider,
      };
    }
  }

  const cloudSnap = await readCloudJson<LearnedKnowledgeSnapshot>(CLOUD_OPTS);
  const deleted = new Set<string>(g.__SHINIGAMI_DELETED_LEARNED_IDS__ || []);
  if (cloudSnap?.deletedIds) {
    cloudSnap.deletedIds.forEach((id) => deleted.add(id));
  }

  const map = new Map<string, LearnedKnowledgeEntry>();

  const loadJsonArray = (filePath: string) => {
    try {
      if (fs.existsSync(filePath)) {
        const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        if (Array.isArray(parsed?.deletedIds)) {
          parsed.deletedIds.forEach((id: string) => typeof id === 'string' && deleted.add(id));
        }
        const arr = Array.isArray(parsed) ? parsed : parsed?.entries;
        if (Array.isArray(arr)) {
          arr.forEach((e: LearnedKnowledgeEntry) => {
            if (e?.id && e?.fact && !deleted.has(e.id)) map.set(e.id, e);
          });
        }
      }
    } catch {}
  };

  loadJsonArray(SEED_LEARNED_FILE);
  if (LEARNED_FILE !== SEED_LEARNED_FILE) {
    loadJsonArray(LEARNED_FILE);
  }

  (g.__SHINIGAMI_LEARNED_KNOWLEDGE__ || []).forEach((e) => {
    if (e?.id && e?.fact && !deleted.has(e.id)) map.set(e.id, e);
  });

  if (cloudSnap && Array.isArray(cloudSnap.entries)) {
    cloudSnap.entries.forEach((e) => {
      if (e?.id && e?.fact && !deleted.has(e.id)) map.set(e.id, e);
    });
  }

  const sorted = Array.from(map.values()).sort((a, b) =>
    b.updatedAt.localeCompare(a.updatedAt)
  );
  g.__SHINIGAMI_LEARNED_KNOWLEDGE__ = sorted;
  g.__SHINIGAMI_DELETED_LEARNED_IDS__ = Array.from(deleted);
  g.__SHINIGAMI_LEARNED_REV__ = Math.max(g.__SHINIGAMI_LEARNED_REV__ || 1, cloudSnap?.revision || 1);
  g.__SHINIGAMI_LEARNED_LOADED__ = true;
  g.__SHINIGAMI_LEARNED_LAST_SYNC_MS__ = now;
  return { entries: sorted, revision: g.__SHINIGAMI_LEARNED_REV__ || 1 };
}

/** Persists normalized learned facts (deduplicating similar statements cleanly). */
export async function saveLearnedFactsAsync(
  newFacts: Array<{
    sourceType: LearnedKnowledgeEntry['sourceType'];
    sourceId?: string;
    title: string;
    fact: string;
    category?: string;
    keywords?: string[];
    privateBossOnly?: boolean;
  }>
): Promise<{ entries: LearnedKnowledgeEntry[]; addedCount: number; revision: number }> {
  if (!newFacts || newFacts.length === 0) {
    const existing = await getLearnedKnowledgeAsync();
    return { entries: existing.entries, addedCount: 0, revision: existing.revision };
  }

  ensureDir();
  const { entries, revision } = await getLearnedKnowledgeAsync();
  const list = [...entries];
  const now = new Date().toISOString();
  let addedCount = 0;

  for (const raw of newFacts) {
    const cleanFact = raw.fact.replace(/\s+/g, ' ').trim();
    const cleanTitle = raw.title.replace(/\s+/g, ' ').trim() || 'Extracted Insight';
    if (cleanFact.length < 12) continue;

    const norm = cleanFact.toLowerCase();
    const existingIdx = list.findIndex(
      (item) =>
        item.fact.toLowerCase() === norm ||
        (raw.sourceId && item.sourceId === raw.sourceId && item.title.toLowerCase() === cleanTitle.toLowerCase())
    );

    const kws = Array.from(
      new Set([
        ...(raw.keywords || []).map((k) => k.toLowerCase().trim()),
        ...cleanTitle.toLowerCase().split(/\s+/),
        ...cleanFact
          .toLowerCase()
          .replace(/[^a-z0-9\s+#.-]/g, ' ')
          .split(/\s+/)
          .filter((w) => w.length >= 3),
      ])
    )
      .filter(Boolean)
      .slice(0, 14);

    const autoPrivate = Boolean(
      raw.privateBossOnly ||
      /agrima\s*gupta|2026b01010219/i.test(`${cleanTitle} ${cleanFact}`)
    );

    if (existingIdx >= 0) {
      list[existingIdx] = {
        ...list[existingIdx],
        title: cleanTitle,
        fact: cleanFact,
        category: raw.category || list[existingIdx].category || 'General',
        keywords: kws,
        privateBossOnly: autoPrivate || list[existingIdx].privateBossOnly,
        updatedAt: now,
      };
    } else {
      list.unshift({
        id: `lrn-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        sourceType: raw.sourceType,
        sourceId: raw.sourceId,
        title: cleanTitle,
        fact: cleanFact,
        category: raw.category || 'Campus & Study',
        keywords: kws,
        privateBossOnly: autoPrivate || undefined,
        createdAt: now,
        updatedAt: now,
      });
      addedCount += 1;
    }
  }

  const trimmed = list.slice(0, 250);
  const nextRev = Math.max(Date.now(), revision + 1);
  g.__SHINIGAMI_LEARNED_KNOWLEDGE__ = trimmed;
  g.__SHINIGAMI_LEARNED_REV__ = nextRev;
  g.__SHINIGAMI_LEARNED_LOADED__ = true;
  g.__SHINIGAMI_LEARNED_LAST_SYNC_MS__ = Date.now();

  const deletedIds = g.__SHINIGAMI_DELETED_LEARNED_IDS__ || [];
  const snap: LearnedKnowledgeSnapshot = { revision: nextRev, deletedIds, entries: trimmed };
  try {
    fs.writeFileSync(LEARNED_FILE, JSON.stringify(snap, null, 2));
  } catch {}
  await writeCloudJson(
    {
      ...CLOUD_OPTS,
      commitMessage: `chore(ai-memory): sync ${trimmed.length} learned fact(s)`,
    },
    snap
  );
  if (detectActiveStorageProvider().provider === 'upstash-kv') {
    await writeCloudMeta(LEARNED_META_KV_KEY, { revision: nextRev });
  }

  return { entries: trimmed, addedCount, revision: nextRev };
}

/** Deletes a single learned knowledge entry or all entries for a deleted upload ID. */
export async function deleteLearnedFactsAsync(opts: {
  id?: string;
  sourceId?: string;
}): Promise<LearnedKnowledgeEntry[]> {
  ensureDir();
  const { entries, revision } = await getLearnedKnowledgeAsync();
  const deletedSet = new Set<string>(g.__SHINIGAMI_DELETED_LEARNED_IDS__ || []);
  const remaining = entries.filter((e) => {
    if (opts.id && e.id === opts.id) {
      deletedSet.add(e.id);
      return false;
    }
    if (opts.sourceId && e.sourceId === opts.sourceId) {
      deletedSet.add(e.id);
      return false;
    }
    return true;
  });
  if (remaining.length === entries.length) return entries;

  const nextRev = Math.max(Date.now(), revision + 1);
  g.__SHINIGAMI_LEARNED_KNOWLEDGE__ = remaining;
  g.__SHINIGAMI_DELETED_LEARNED_IDS__ = Array.from(deletedSet);
  g.__SHINIGAMI_LEARNED_REV__ = nextRev;
  g.__SHINIGAMI_LEARNED_LOADED__ = true;
  g.__SHINIGAMI_LEARNED_LAST_SYNC_MS__ = Date.now();
  const snap: LearnedKnowledgeSnapshot = {
    revision: nextRev,
    deletedIds: g.__SHINIGAMI_DELETED_LEARNED_IDS__,
    entries: remaining,
  };
  try {
    fs.writeFileSync(LEARNED_FILE, JSON.stringify(snap, null, 2));
  } catch {}
  await writeCloudJson(
    {
      ...CLOUD_OPTS,
      commitMessage: `chore(ai-memory): prune learned facts (${remaining.length} left)`,
    },
    snap
  );
  if (detectActiveStorageProvider().provider === 'upstash-kv') {
    await writeCloudMeta(LEARNED_META_KV_KEY, { revision: nextRev });
  }
  return remaining;
}

/** Filters out Boss-private entries (e.g. Agrima Gupta) when serving non-Boss users. */
export function filterLearnedKnowledgeForRole(
  entries: LearnedKnowledgeEntry[],
  isBoss = false
): LearnedKnowledgeEntry[] {
  if (isBoss) return entries;
  return entries.filter(
    (e) =>
      !e.privateBossOnly &&
      !/agrima\s*gupta|2026b01010219/i.test(`${e.title} ${e.fact} ${e.keywords.join(' ')}`)
  );
}

/** Ranks learned knowledge entries matching a user query or returns recent context facts. */
export function matchLearnedKnowledge(
  query: string,
  entries: LearnedKnowledgeEntry[],
  limit = 12,
  isBoss = false
): LearnedKnowledgeEntry[] {
  const safeEntries = filterLearnedKnowledgeForRole(entries, isBoss);
  if (!safeEntries.length) return [];
  const qLower = query.toLowerCase().trim();
  const tokens = qLower
    .replace(/[^a-z0-9\s.+_-]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 2);

  if (!tokens.length) return safeEntries.slice(0, limit);

  const scored = safeEntries.map((e) => {
    const titleL = e.title.toLowerCase();
    const factL = e.fact.toLowerCase();
    const catL = e.category.toLowerCase();
    const kws = e.keywords.join(' ').toLowerCase();
    let score = 0;
    if (qLower.includes(titleL)) score += 30;
    for (const tok of tokens) {
      if (titleL.includes(tok)) score += 12;
      if (kws.includes(tok)) score += 9;
      if (factL.includes(tok)) score += 7;
      if (catL.includes(tok)) score += 4;
    }
    return { entry: e, score };
  });

  const hits = scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((s) => s.entry);

  return hits.length > 0 ? hits : safeEntries.slice(0, Math.min(6, limit));
}
