/**
 * Client- and server-safe helper to format OS, Browser, and Android Brand/Model
 * from User-Agent + optional Chromium Client Hints (`model`).
 */
export const AUTH_SESSION_EPOCH = 'v2026_12_28_r1';
export const CLIENT_AUTH_EPOCH_KEY = 'ika_auth_epoch_v1';

export function formatAndroidModelToBrand(rawModel: string): string {
  const m = String(rawModel || '')
    .replace(/^"+|"+$/g, '')
    .trim();
  if (!m || m.toUpperCase() === 'K' || m.length < 2) return '';
  const up = m.toUpperCase();

  // Already contains a recognizable brand name
  const knownBrands: Array<[RegExp, string]> = [
    [/\bSAMSUNG\b/, 'Samsung'],
    [/\bPIXEL\b/, 'Google'],
    [/\bONEPLUS\b/, 'OnePlus'],
    [/\bREDMI\b/, 'Redmi'],
    [/\bPOCO\b/, 'POCO'],
    [/\bXIAOMI\b/, 'Xiaomi'],
    [/\bREALME\b/, 'Realme'],
    [/\bVIVO\b/, 'Vivo'],
    [/\bIQOO\b/, 'iQOO'],
    [/\bOPPO\b/, 'OPPO'],
    [/\bNOTHING\b/, 'Nothing'],
    [/\bMOTOROLA\b|\bMOTO\b/, 'Motorola'],
    [/\bINFINIX\b/, 'Infinix'],
    [/\bTECNO\b/, 'Tecno'],
    [/\bLAVA\b/, 'Lava'],
    [/\bASUS\b|\bROG\b/, 'ASUS'],
  ];
  for (const [rx, brand] of knownBrands) {
    if (rx.test(up)) {
      return up.startsWith(brand.toUpperCase()) ? m : `${brand} ${m}`;
    }
  }

  // Model-prefix mapping for common Android OEMs (India / global)
  if (/^(SM-|GT-|SCH-|SCV|SGH-)/.test(up)) return `Samsung ${m}`;
  if (/^(LE21|IN20|KB20|NE22|DN21|GM19|HD19|BE20|AC20|PJZ|PJD|CPH2447|CPH2449|CPH2573|CPH2585|CPH2609|CPH2611|ONEPLUS)/.test(up)) {
    return `OnePlus ${m}`;
  }
  if (/^RMX/.test(up)) return `Realme ${m}`;
  if (/^CPH/.test(up)) return `OPPO ${m}`;
  if (/^(V2\d{3}|V1\d{3}|PD\d{4}|VIVO)/.test(up)) return `Vivo ${m}`;
  if (/^(I2\d{3}|IQOO)/.test(up)) return `iQOO ${m}`;
  if (/^(M20\d{2}|M21\d{2}|210\d|220\d|221\d|230\d|231\d|240\d|241\d|250\d|MI\s)/.test(up)) {
    return `Xiaomi/Redmi ${m}`;
  }
  if (/^(A063|A065|A059|A142|A015)/.test(up)) return `Nothing ${m}`;
  if (/^XT\d{4}/.test(up)) return `Motorola ${m}`;
  if (/^X6\d{2,3}/.test(up)) return `Infinix ${m}`;

  return m;
}

export function extractAndroidModelFromUa(ua: string): string {
  // Legacy non-frozen Android UAs look like: "Linux; Android 13; SM-A546E Build/..."
  const m = String(ua || '').match(/Android\s+[^;)]+;\s*([^;)]+?)(?:\s+Build\/|[;)])/i);
  if (!m?.[1]) return '';
  const candidate = m[1].trim();
  if (!candidate || candidate.toUpperCase() === 'K' || /^(wv|en-|mobile)/i.test(candidate)) {
    return '';
  }
  return formatAndroidModelToBrand(candidate);
}

export function parseDeviceLabelWithModel(ua: string, modelHint?: string): string {
  const s = (ua || '').toLowerCase();
  const isAndroid = s.includes('android');
  const os = s.includes('iphone')
    ? 'Apple iPhone'
    : s.includes('ipad')
    ? 'Apple iPad'
    : isAndroid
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

  if (isAndroid) {
    const cleanBrandModel =
      formatAndroidModelToBrand(modelHint || '') || extractAndroidModelFromUa(ua);
    if (cleanBrandModel) {
      return `Android (${cleanBrandModel}) • ${browser}`;
    }
  }
  return `${os} • ${browser}`;
}
