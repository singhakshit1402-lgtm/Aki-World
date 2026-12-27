import crypto from 'node:crypto';

export const TRUST_COOKIE_NAME = 'ika_trusted_device_v1';
export const TRUST_MAX_AGE_SEC = 60 * 60 * 24 * 90; // 90 days
export const MAX_TRUSTED_DEVICES = 2;

export interface TrustedDeviceRecord {
  deviceId: string;
  label: string;
  lastLoginAt: number;
  registeredAt?: number;
}

export interface PublicDeviceSummary {
  deviceId: string;
  deviceNumber: number;
  totalDevices: number;
  label: string;
  lastLoginAt: number;
  lastLoginIst: string;
}

export interface TrustedCookiePayload extends Record<string, unknown> {
  admNo?: string;
  deviceId?: string;
  issuedAt?: number;
}

export function getAuthSecretKey(): Buffer {
  const raw =
    process.env.AUTH_DEVICE_SECRET ||
    process.env.VAPID_PRIVATE_KEY ||
    process.env.GEMINI_API_KEY ||
    'ika-world-abes-local-dev-secret-v1';
  return crypto.createHash('sha256').update(raw).digest();
}

function signHmac(payloadB64: string): string {
  return crypto.createHmac('sha256', getAuthSecretKey()).update(payloadB64).digest('base64url');
}

export function encodeSignedAuthToken(data: Record<string, unknown>): string {
  const payload = Buffer.from(JSON.stringify(data), 'utf8').toString('base64url');
  const sig = signHmac(payload);
  return `${payload}.${sig}`;
}

export function decodeSignedAuthToken<T extends Record<string, unknown>>(
  token: string | undefined | null
): T | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  if (!payload || !sig) return null;
  const expected = signHmac(payload);
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    return JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as T;
  } catch {
    return null;
  }
}

export function parseDeviceLabel(ua: string): string {
  const s = (ua || '').toLowerCase();
  const os = s.includes('iphone')
    ? 'iPhone'
    : s.includes('ipad')
    ? 'iPad'
    : s.includes('android')
    ? 'Android'
    : s.includes('windows')
    ? 'Windows PC'
    : s.includes('mac os') || s.includes('macintosh')
    ? 'Mac'
    : s.includes('linux')
    ? 'Linux'
    : 'Browser';
  const browser = s.includes('edg/')
    ? 'Edge'
    : s.includes('opr/') || s.includes('opera')
    ? 'Opera'
    : s.includes('chrome') && !s.includes('edg/')
    ? 'Chrome'
    : s.includes('safari') && !s.includes('chrome')
    ? 'Safari'
    : s.includes('firefox')
    ? 'Firefox'
    : 'App';
  return `${os} • ${browser}`;
}

export function formatIstDateTime(ms: number): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(new Date(ms));
  } catch {
    return new Date(ms).toISOString();
  }
}

export function getIstDayKey(): string {
  try {
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

export function sortDevicesChronological(devices: TrustedDeviceRecord[]): TrustedDeviceRecord[] {
  return [...devices].sort((a, b) => {
    const aOrd = a.registeredAt ?? a.lastLoginAt ?? 0;
    const bOrd = b.registeredAt ?? b.lastLoginAt ?? 0;
    if (aOrd !== bOrd) return aOrd - bOrd;
    return String(a.deviceId || '').localeCompare(String(b.deviceId || ''));
  });
}

export function toPublicDeviceSummary(devices: TrustedDeviceRecord[]): PublicDeviceSummary[] {
  const ordered = sortDevicesChronological(devices);
  const totalDevices = ordered.length;
  return ordered.map((d, idx) => ({
    deviceId: d.deviceId,
    deviceNumber: idx + 1,
    totalDevices,
    label: d.label,
    lastLoginAt: d.lastLoginAt,
    lastLoginIst: formatIstDateTime(d.lastLoginAt),
  }));
}

export function findPublicDeviceById(
  devices: TrustedDeviceRecord[],
  deviceId: string | undefined | null
): PublicDeviceSummary | null {
  if (!deviceId) return null;
  const list = toPublicDeviceSummary(devices);
  return list.find((d) => d.deviceId === deviceId) || null;
}

export function sanitizeDeviceIdToken(raw: string | undefined | null): string {
  const clean = String(raw || '')
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .slice(0, 32);
  return clean;
}

export function extractAdmissionFromPresenceKey(key: string): string {
  const raw = String(key || '').trim();
  const idx = raw.indexOf('::');
  return (idx >= 0 ? raw.slice(0, idx) : raw).toUpperCase().trim();
}

export function buildDevicePresenceKey(admNo: string, deviceId?: string, isBoss?: boolean): string {
  if (isBoss) return 'BOSS_IKA_1402';
  const adm = extractAdmissionFromPresenceKey(admNo);
  const dev = sanitizeDeviceIdToken(deviceId);
  return dev ? `${adm}::${dev}` : adm;
}
