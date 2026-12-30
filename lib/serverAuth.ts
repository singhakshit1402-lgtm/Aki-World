import type { NextRequest } from 'next/server';
import {
  AUTH_SESSION_EPOCH,
  TRUST_COOKIE_NAME,
  decodeSignedAuthToken,
  sanitizeDeviceIdToken,
} from '@/lib/deviceIdentity';

export interface VerifiedSession {
  adm: string;
  isBoss: boolean;
  deviceId: string;
  silent: boolean;
  exp: number;
  issuedEpoch: string;
}

/**
 * Cryptographically verifies the HttpOnly HMAC-signed `ika_trusted_device_v1` cookie.
 * Server routes MUST derive `isBoss` and caller `adm` strictly from this helper —
 * never from spoofable JSON bodies, headers (`x-ika-boss-email`), or query parameters.
 */
export function getVerifiedSession(req: NextRequest): VerifiedSession | null {
  const raw = req.cookies.get(TRUST_COOKIE_NAME)?.value;
  if (!raw) return null;

  const decoded = decodeSignedAuthToken<{
    adm?: string;
    isBoss?: boolean;
    deviceId?: string;
    silent?: boolean;
    epoch?: string;
    exp?: number;
  }>(raw);

  if (!decoded || !decoded.adm || !decoded.exp || decoded.exp < Date.now()) {
    return null;
  }
  if (decoded.epoch !== AUTH_SESSION_EPOCH) {
    return null;
  }

  return {
    adm: String(decoded.adm).toUpperCase().trim(),
    isBoss: Boolean(decoded.isBoss),
    deviceId: sanitizeDeviceIdToken(decoded.deviceId),
    silent: Boolean(decoded.silent),
    exp: Number(decoded.exp),
    issuedEpoch: String(decoded.epoch),
  };
}

/**
 * Resolves a safe single-segment filename confined to `baseDir` (blocks path traversal).
 */
export function resolveConfinedPath(baseDir: string, rawName: string | undefined | null): string | null {
  const trimmed = String(rawName || '').trim();
  if (!trimmed) return null;
  // Strip any directory segments, null bytes, or traversal patterns
  const safeBase = trimmed.replace(/\0/g, '').split(/[\\/]/).pop() || '';
  if (!safeBase || safeBase === '.' || safeBase === '..' || safeBase.includes('..')) {
    return null;
  }
  const normalizedBaseDir = baseDir.replace(/[\\/]+$/, '');
  const sep = normalizedBaseDir.includes('\\') ? '\\' : '/';
  return `${normalizedBaseDir}${sep}${safeBase}`;
}
