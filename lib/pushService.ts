import * as webpush from 'web-push';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { readCloudJson, writeCloudJson } from '@/lib/cloudJsonStore';

export interface StoredPushSubscription {
  endpoint: string;
  expirationTime?: number | null;
  keys: {
    p256dh: string;
    auth: string;
  };
  admissionNo?: string;
  studentName?: string;
  subscribedAt: number;
}

interface PersistedPushPayload {
  version: number;
  subscriptions: StoredPushSubscription[];
}

interface PushStore {
  subscriptions: Map<string, StoredPushSubscription>;
  vapidConfigured: boolean;
  loadedAt: number;
  loadingPromise: Promise<void> | null;
}

const PUSH_CLOUD_OPTS = {
  kvKey: 'ika_push_subs_v1',
  blobPath: 'ika_push_subs_v1.json',
  githubPath: 'push_subs_v1.json',
  commitMessage: 'chore: persist web push subscriptions',
  preferNonBlob: true,
  skipListFallback: true,
  minBlobPutIntervalMs: 30_000,
};
const PUSH_CACHE_TTL_MS = 10 * 60 * 1000; // 10 min TTL to protect Vercel Blob free quota
const MAX_PUSH_SUBSCRIPTIONS = 2500;
const DATA_DIR = join(process.cwd(), 'data');
const DATA_FILE = join(DATA_DIR, 'push_subs.json');

const g = globalThis as unknown as { __SHINIGAMI_PUSH_STORE__?: PushStore };

if (!g.__SHINIGAMI_PUSH_STORE__) {
  g.__SHINIGAMI_PUSH_STORE__ = {
    subscriptions: new Map<string, StoredPushSubscription>(),
    vapidConfigured: false,
    loadedAt: 0,
    loadingPromise: null,
  };
}

const PUSH_STORE = g.__SHINIGAMI_PUSH_STORE__;

function readDiskSubs(): StoredPushSubscription[] {
  try {
    if (existsSync(DATA_FILE)) {
      const parsed = JSON.parse(readFileSync(DATA_FILE, 'utf8')) as PersistedPushPayload;
      if (parsed && Array.isArray(parsed.subscriptions)) {
        return parsed.subscriptions;
      }
    }
  } catch {}
  return [];
}

function writeDiskSubs(subs: StoredPushSubscription[]): void {
  try {
    if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });
    writeFileSync(DATA_FILE, JSON.stringify({ version: 1, subscriptions: subs }), 'utf8');
  } catch {}
}

async function ensurePushSubscriptionsLoaded(force = false): Promise<void> {
  const now = Date.now();
  if (!force && PUSH_STORE.loadedAt > 0 && now - PUSH_STORE.loadedAt < PUSH_CACHE_TTL_MS) {
    return;
  }
  if (PUSH_STORE.loadingPromise) {
    await PUSH_STORE.loadingPromise;
    return;
  }
  PUSH_STORE.loadingPromise = (async () => {
    try {
      const cloud = await readCloudJson<PersistedPushPayload>(PUSH_CLOUD_OPTS);
      const list = Array.isArray(cloud?.subscriptions)
        ? cloud.subscriptions
        : PUSH_STORE.subscriptions.size > 0
        ? Array.from(PUSH_STORE.subscriptions.values())
        : readDiskSubs();

      const next = new Map<string, StoredPushSubscription>();
      for (const s of list) {
        if (s && isValidPushSubscription(s)) {
          next.set(s.endpoint, s);
        }
      }
      PUSH_STORE.subscriptions = next;
      PUSH_STORE.loadedAt = Date.now();
    } catch {
      if (PUSH_STORE.loadedAt === 0) {
        for (const s of readDiskSubs()) {
          if (s && isValidPushSubscription(s)) PUSH_STORE.subscriptions.set(s.endpoint, s);
        }
        PUSH_STORE.loadedAt = Date.now();
      }
    } finally {
      PUSH_STORE.loadingPromise = null;
    }
  })();
  await PUSH_STORE.loadingPromise;
}

async function persistPushSubscriptions(): Promise<void> {
  const arr = Array.from(PUSH_STORE.subscriptions.values())
    .sort((a, b) => (b.subscribedAt || 0) - (a.subscribedAt || 0))
    .slice(0, MAX_PUSH_SUBSCRIPTIONS);
  const next = new Map<string, StoredPushSubscription>();
  for (const s of arr) next.set(s.endpoint, s);
  PUSH_STORE.subscriptions = next;
  PUSH_STORE.loadedAt = Date.now();

  writeDiskSubs(arr);
  await writeCloudJson(PUSH_CLOUD_OPTS, { version: 1, subscriptions: arr }).catch(() => false);
}

export function getVapidPublicKey(): string {
  return (process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || '').trim();
}

function ensureVapidConfigured(): boolean {
  const publicKey = getVapidPublicKey();
  const privateKey = (process.env.VAPID_PRIVATE_KEY || '').trim();
  const rawEmail = (process.env.VAPID_EMAIL || 'mailto:admin@abes.ac.in').trim();
  const subject =
    rawEmail.startsWith('mailto:') || rawEmail.startsWith('https://')
      ? rawEmail
      : `mailto:${rawEmail}`;

  if (!publicKey || !privateKey) {
    return false;
  }

  if (!PUSH_STORE.vapidConfigured) {
    try {
      webpush.setVapidDetails(subject, publicKey, privateKey);
      PUSH_STORE.vapidConfigured = true;
    } catch {
      return false;
    }
  }
  return true;
}

export function isPushConfigured(): boolean {
  return Boolean(getVapidPublicKey() && (process.env.VAPID_PRIVATE_KEY || '').trim());
}

/**
 * Validates that a push subscription endpoint is a legitimate HTTPS Web Push URL
 * (prevents SSRF, localhost/LAN probes, or malformed keys).
 */
export function isValidPushSubscription(sub: unknown): sub is {
  endpoint: string;
  expirationTime?: number | null;
  keys: { p256dh: string; auth: string };
} {
  if (!sub || typeof sub !== 'object') return false;
  const s = sub as Record<string, unknown>;
  if (typeof s.endpoint !== 'string' || !s.endpoint.startsWith('https://') || s.endpoint.length > 2048) {
    return false;
  }
  try {
    const parsed = new URL(s.endpoint);
    if (parsed.protocol !== 'https:') return false;
    if (parsed.port && parsed.port !== '443') return false;
    const host = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, '');
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '0.0.0.0' ||
      host === '::1' ||
      host === '::' ||
      host.startsWith('10.') ||
      host.startsWith('127.') ||
      host.startsWith('192.168.') ||
      host.startsWith('169.254.') ||
      host.startsWith('fc') ||
      host.startsWith('fd') ||
      host.startsWith('fe80:') ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(host) ||
      !host.includes('.')
    ) {
      return false;
    }
  } catch {
    return false;
  }
  const keys = s.keys as Record<string, unknown> | undefined;
  if (!keys || typeof keys.p256dh !== 'string' || typeof keys.auth !== 'string') return false;
  if (keys.p256dh.length < 16 || keys.p256dh.length > 256 || !/^[A-Za-z0-9\-_+/=]+$/.test(keys.p256dh)) {
    return false;
  }
  if (keys.auth.length < 8 || keys.auth.length > 128 || !/^[A-Za-z0-9\-_+/=]+$/.test(keys.auth)) {
    return false;
  }
  return true;
}

export function getPushSubscriberCount(): number {
  return PUSH_STORE.subscriptions.size;
}

export async function getPushSubscriberCountAsync(): Promise<number> {
  await ensurePushSubscriptionsLoaded(false);
  return PUSH_STORE.subscriptions.size;
}

export async function savePushSubscriptionAsync(
  sub: { endpoint: string; expirationTime?: number | null; keys: { p256dh: string; auth: string } },
  meta?: { admissionNo?: string; studentName?: string }
): Promise<number> {
  await ensurePushSubscriptionsLoaded(false);
  const existing = PUSH_STORE.subscriptions.get(sub.endpoint);
  const nextAdm = meta?.admissionNo?.toUpperCase().trim();
  const nextName = meta?.studentName?.trim();
  const unchanged =
    existing &&
    existing.keys.p256dh === sub.keys.p256dh &&
    existing.keys.auth === sub.keys.auth &&
    (existing.admissionNo || '') === (nextAdm || '') &&
    Date.now() - (existing.subscribedAt || 0) < 24 * 60 * 60 * 1000;
  if (unchanged) {
    return PUSH_STORE.subscriptions.size;
  }

  PUSH_STORE.subscriptions.set(sub.endpoint, {
    endpoint: sub.endpoint,
    expirationTime: sub.expirationTime ?? null,
    keys: {
      p256dh: sub.keys.p256dh,
      auth: sub.keys.auth,
    },
    admissionNo: nextAdm,
    studentName: nextName,
    subscribedAt: Date.now(),
  });
  await persistPushSubscriptions();
  return PUSH_STORE.subscriptions.size;
}

export async function removePushSubscriptionAsync(endpoint: string): Promise<number> {
  await ensurePushSubscriptionsLoaded(false);
  const existed = PUSH_STORE.subscriptions.delete(endpoint);
  if (existed) {
    await persistPushSubscriptions();
  }
  return PUSH_STORE.subscriptions.size;
}

export async function sendAnnouncementPushToAllDevices(
  announcementText: string,
  broadcastId: number,
  opts?: { title?: string; url?: string; tag?: string }
): Promise<{ sent: number; failed: number; total: number; configured: boolean }> {
  await ensurePushSubscriptionsLoaded(true);
  const cleanText = announcementText.trim().slice(0, 500);
  const subs = Array.from(PUSH_STORE.subscriptions.values());
  const configured = ensureVapidConfigured();

  if (!cleanText || !configured || subs.length === 0) {
    return { sent: 0, failed: 0, total: subs.length, configured };
  }

  const safeUrl = opts?.url && opts.url.startsWith('/') ? opts.url : '/';
  const payload = JSON.stringify({
    title: opts?.title || "ABES Campus Oracle 🔔",
    body: cleanText,
    tag: opts?.tag || `ika-broadcast-${broadcastId}`,
    url: safeUrl,
  });

  let sent = 0;
  let failed = 0;
  let prunedAny = false;

  await Promise.allSettled(
    subs.map(async (sub) => {
      try {
        await webpush.sendNotification(
          {
            endpoint: sub.endpoint,
            expirationTime: sub.expirationTime ?? null,
            keys: sub.keys,
          },
          payload,
          { TTL: 86400, urgency: 'high' }
        );
        sent++;
      } catch (err: unknown) {
        failed++;
        const statusCode =
          err && typeof err === 'object' && 'statusCode' in err
            ? Number((err as { statusCode?: number }).statusCode)
            : 0;
        // Automatically prune expired / unsubscribed endpoints
        if (statusCode === 404 || statusCode === 410) {
          PUSH_STORE.subscriptions.delete(sub.endpoint);
          prunedAny = true;
        }
      }
    })
  );

  if (prunedAny) {
    await persistPushSubscriptions();
  }

  return { sent, failed, total: PUSH_STORE.subscriptions.size, configured };
}
