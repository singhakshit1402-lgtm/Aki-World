import { NextRequest, NextResponse } from 'next/server';
import { isCleanNonVulgarText } from '@/lib/musicTaste';

// Pure-TypeScript DES-ECB implementation for JioSaavn CDN decryption (independent of OpenSSL 3 legacy flags)
const IP = [58,50,42,34,26,18,10,2,60,52,44,36,28,20,12,4,62,54,46,38,30,22,14,6,64,56,48,40,32,24,16,8,57,49,41,33,25,17,9,1,59,51,43,35,27,19,11,3,61,53,45,37,29,21,13,5,63,55,47,39,31,23,15,7];
const FP = [40,8,48,16,56,24,64,32,39,7,47,15,55,23,63,31,38,6,46,14,54,22,62,30,37,5,45,13,53,21,61,29,36,4,44,12,52,20,60,28,35,3,43,11,51,19,59,27,34,2,42,10,50,18,58,26,33,1,41,9,49,17,57,25];
const E_TBL = [32,1,2,3,4,5,4,5,6,7,8,9,8,9,10,11,12,13,12,13,14,15,16,17,16,17,18,19,20,21,20,21,22,23,24,25,24,25,26,27,28,29,28,29,30,31,32,1];
const P_TBL = [16,7,20,21,29,12,28,17,1,15,23,26,5,18,31,10,2,8,24,14,32,27,3,9,19,13,30,6,22,11,4,25];
const PC1 = [57,49,41,33,25,17,9,1,58,50,42,34,26,18,10,2,59,51,43,35,27,19,11,3,60,52,44,36,63,55,47,39,31,23,15,7,62,54,46,38,30,22,14,6,61,53,45,37,29,21,13,5,28,20,12,4];
const PC2 = [14,17,11,24,1,5,3,28,15,6,21,10,23,19,12,4,26,8,16,7,27,20,13,2,41,52,31,37,47,55,30,40,51,45,33,48,44,49,39,56,34,53,46,42,50,36,29,32];
const SHIFTS = [1,1,2,2,2,2,2,2,1,2,2,2,2,2,2,1];
const SBOX = [
  [14,4,13,1,2,15,11,8,3,10,6,12,5,9,0,7,0,15,7,4,14,2,13,1,10,6,12,11,9,5,3,8,4,1,14,8,13,6,2,11,15,12,9,7,3,10,5,0,15,12,8,2,4,9,1,7,5,11,3,14,10,0,6,13],
  [15,1,8,14,6,11,3,4,9,7,2,13,12,0,5,10,3,13,4,7,15,2,8,14,12,0,1,10,6,9,11,5,0,14,7,11,10,4,13,1,5,8,12,6,9,3,2,15,13,8,10,1,3,15,4,2,11,6,7,12,0,5,14,9],
  [10,0,9,14,6,3,15,5,1,13,12,7,11,4,2,8,13,7,0,9,3,4,6,10,2,8,5,14,12,11,15,1,13,6,4,9,8,15,3,0,11,1,2,12,5,10,14,7,1,10,13,0,6,9,8,7,4,15,14,3,11,5,2,12],
  [7,13,14,3,0,6,9,10,1,2,8,5,11,12,4,15,13,8,11,5,6,15,0,3,4,7,2,12,1,10,14,9,10,6,9,0,12,11,7,13,15,1,3,14,5,2,8,4,3,15,0,6,10,1,13,8,9,4,5,11,12,7,2,14],
  [2,12,4,1,7,10,11,6,8,5,3,15,13,0,14,9,14,11,2,12,4,7,13,1,5,0,15,10,3,9,8,6,4,2,1,11,10,13,7,8,15,9,12,5,6,3,0,14,11,8,12,7,1,14,2,13,6,15,0,9,10,4,5,3],
  [12,1,10,15,9,2,6,8,0,13,3,4,14,7,5,11,10,15,4,2,7,12,9,5,6,1,13,14,0,11,3,8,9,14,15,5,2,8,12,3,7,0,4,10,1,13,11,6,4,3,2,12,9,5,15,10,11,14,1,7,6,0,8,13],
  [4,11,2,14,15,0,8,13,3,12,9,7,5,10,6,1,13,0,11,7,4,9,1,10,14,3,5,12,2,15,8,6,1,4,11,13,12,3,7,14,10,15,6,8,0,5,9,2,6,11,13,8,1,4,10,7,9,5,0,15,14,2,3,12],
  [13,2,8,4,6,15,11,1,10,9,3,14,5,0,12,7,1,15,13,8,10,3,7,4,12,5,6,11,0,14,9,2,7,11,4,1,9,12,14,2,0,6,10,13,15,3,5,8,2,1,14,7,4,10,8,13,15,12,9,0,3,5,6,11]
];

function bytesToBits(bytes: Uint8Array): Uint8Array {
  const bits = new Uint8Array(bytes.length * 8);
  for (let i = 0; i < bytes.length; i++) {
    for (let b = 0; b < 8; b++) bits[i * 8 + b] = (bytes[i] >> (7 - b)) & 1;
  }
  return bits;
}

function bitsToBytes(bits: Uint8Array): Uint8Array {
  const bytes = new Uint8Array(bits.length / 8);
  for (let i = 0; i < bytes.length; i++) {
    let v = 0;
    for (let b = 0; b < 8; b++) v = (v << 1) | bits[i * 8 + b];
    bytes[i] = v;
  }
  return bytes;
}

function permute(bits: Uint8Array, table: number[]): Uint8Array {
  const out = new Uint8Array(table.length);
  for (let i = 0; i < table.length; i++) out[i] = bits[table[i] - 1];
  return out;
}

function generateSubkeys(keyStr: string): Uint8Array[] {
  const kb = Uint8Array.from(Buffer.from(keyStr, 'utf8'));
  const k56 = permute(bytesToBits(kb), PC1);
  let C = k56.slice(0, 28);
  let D = k56.slice(28, 56);
  const subkeys: Uint8Array[] = [];
  for (let r = 0; r < 16; r++) {
    const s = SHIFTS[r];
    const nc = new Uint8Array(28);
    const nd = new Uint8Array(28);
    for (let i = 0; i < 28; i++) {
      nc[i] = C[(i + s) % 28];
      nd[i] = D[(i + s) % 28];
    }
    C = nc;
    D = nd;
    const cd = new Uint8Array(56);
    cd.set(C, 0);
    cd.set(D, 28);
    subkeys.push(permute(cd, PC2));
  }
  return subkeys;
}

const SAAVN_SUBKEYS = generateSubkeys('38346591');

function feistel(R: Uint8Array, subkey: Uint8Array): Uint8Array {
  const exp = permute(R, E_TBL);
  const sOut = new Uint8Array(32);
  for (let i = 0; i < 8; i++) {
    const x0 = exp[i * 6] ^ subkey[i * 6];
    const x1 = exp[i * 6 + 1] ^ subkey[i * 6 + 1];
    const x2 = exp[i * 6 + 2] ^ subkey[i * 6 + 2];
    const x3 = exp[i * 6 + 3] ^ subkey[i * 6 + 3];
    const x4 = exp[i * 6 + 4] ^ subkey[i * 6 + 4];
    const x5 = exp[i * 6 + 5] ^ subkey[i * 6 + 5];
    const row = (x0 << 1) | x5;
    const col = (x1 << 3) | (x2 << 2) | (x3 << 1) | x4;
    const val = SBOX[i][row * 16 + col];
    sOut[i * 4] = (val >> 3) & 1;
    sOut[i * 4 + 1] = (val >> 2) & 1;
    sOut[i * 4 + 2] = (val >> 1) & 1;
    sOut[i * 4 + 3] = val & 1;
  }
  return permute(sOut, P_TBL);
}

function decryptJioSaavnUrl(encryptedB64: string, preferLite = false): string {
  const raw = Buffer.from(encryptedB64, 'base64');
  if (raw.length === 0 || raw.length % 8 !== 0) return '';
  const data = Uint8Array.from(raw);
  const out = Buffer.alloc(data.length);
  for (let off = 0; off < data.length; off += 8) {
    const block = permute(bytesToBits(data.subarray(off, off + 8)), IP);
    let L = block.slice(0, 32);
    let R = block.slice(32, 64);
    for (let r = 15; r >= 0; r--) {
      const f = feistel(R, SAAVN_SUBKEYS[r]);
      const nextR = new Uint8Array(32);
      for (let i = 0; i < 32; i++) nextR[i] = L[i] ^ f[i];
      L = R;
      R = nextR;
    }
    const pre = new Uint8Array(64);
    pre.set(R, 0);
    pre.set(L, 32);
    out.set(bitsToBytes(permute(pre, FP)), off);
  }
  const pad = out[out.length - 1];
  const decoded = out.subarray(0, out.length - (pad > 0 && pad <= 8 ? pad : 0)).toString('utf8').replace('http://', 'https://').trim();
  return preferLite ? decoded : decoded.replace('_96.mp4', '_160.mp4');
}

const TARGET_CLIP_SEC = 131; // 2:11 minutes best-part playback window

// Curated best chorus / beat-drop start offsets (in seconds) across popular playlist tracks
const CURATED_PEAK_START_SEC: Array<[string, number]> = [
  ['ishq di baaj', 48],
  ['ishq di baaz', 48],
  ['dilruba dilnasheen', 44],
  ['jaaniye', 44],
  ['janiye', 44],
  ['paaro', 44],
  ['paro', 44],
  ['tum se hi', 54],
  ['apna bana le', 44],
  ['kesariya', 48],
  ['tera ban jaunga', 44],
  ['raataan lambiyan', 40],
  ['husn', 42],
  ['ishq', 40],
  ['heeriye', 38],
  ['maan meri jaan', 40],
  ['until i found you', 38],
  ['perfect', 56],
  ['dandelions', 44],
  ['golden hour', 50],
  ['ve kamleya', 46],
  ['zaalima', 48],
  ['shayad', 46],
  ['kun faya kun', 64],
  ['safarnama', 46],
  ['ilahi', 42],
  ['alag aasmaan', 44],
  ['channa mereya', 48],
  ['agar tum saath ho', 56],
  ['glimpse of us', 44],
  ['kar har maidaan', 50],
  ['apna time aayega', 38],
  ['zinda', 46],
  ['lakshya', 54],
  ['aarambh', 42],
  ['blinding lights', 34],
  ['die with a smile', 46],
  ['starboy', 40],
  ['believer', 36],
  ['levitating', 36],
  ['lover', 38],
  ['sweater weather', 46],
  ['sunflower', 36],
  ['tauba tauba', 34],
  ['pasoori', 46],
  ['iktara', 46],
  ['gulabi', 34],
  ['chaleya', 42],
  ['tu aake dekhle', 34],
  ['kala chashma', 42],
  ['badtameez dil', 40],
  ['shape of you', 38],
  ['night changes', 42],
  ['senorita', 44],
  ['skyfall', 58],
];

function computePeakStart(titleStr: string, durationSec: number): number {
  if (!Number.isFinite(durationSec) || durationSec <= 45) return 0;
  const maxStart = Math.max(0, durationSec - TARGET_CLIP_SEC);
  const lower = titleStr.toLowerCase();
  for (const [needle, sec] of CURATED_PEAK_START_SEC) {
    if (lower.includes(needle)) {
      return Math.min(sec, maxStart);
    }
  }
  const heuristic = Math.round(durationSec * 0.25);
  return Math.max(14, Math.min(heuristic, maxStart));
}

function sanitizeQueryWords(raw: string): string {
  return raw
    .replace(/\b(official|lyrical|lyrics|audio|video|full song|full|hd|4k)\b/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function decodeHtmlEntities(s: string): string {
  return s
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

interface ResolvedTrackPayload {
  previewUrl?: string;
  youtubeVideoId?: string;
  artworkUrl: string;
  trackName: string;
  artistName: string;
  collectionName: string;
  itunesUrl: string;
  durationSec: number;
  peakStartSec: number;
  clipDurationSec: number;
  sourceProvider: 'jiosaavn' | 'youtube' | 'itunes';
  playCount?: number;
}

const previewCache = new Map<string, ResolvedTrackPayload>();

const BROWSER_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
  Accept: 'application/json, text/plain, */*',
  'Accept-Language': 'en-IN,en;q=0.9',
};

function hasRemakeOrVariantMarker(text: string, userQuery = ''): boolean {
  const lower = text.toLowerCase();
  const qLower = userQuery.toLowerCase();
  const variantMarkers = [
    'remix', 'lofi', 'lo-fi', 'slowed', 'reverb', 'karaoke', 'instrumental',
    'cover', '8d', 'mashup', 'unplugged', 'ringtone', 'status', 'bgm', 'dj mix',
    'reaction', 'reprise', 'recreated', 'recreation', 'remake', 'female version',
    'male version', 'sad version', 'acoustic', 'mixtape', 'medley', 'bootleg',
    'tribute', 'sped up', 'speed up', 'nightcore', 'club mix', 'originally performed by',
    'party mix', 'reimagined', 'redux', 'jhankar', '2.0', 'reloaded', 'returns',
  ];
  if (variantMarkers.some((m) => lower.includes(m) && !qLower.includes(m))) {
    return true;
  }
  if (/\bnu\b/.test(lower) && !/\bnu\b/.test(qLower)) return true;
  return false;
}

function scoreNameMatch(rawTitle: string, rawSub: string, rawAlbum: string, desiredTitle: string, desiredArtist: string): number {
  const norm = (s: string) => s.toLowerCase().replace(/paaro/g, 'paro').replace(/jaaniye/g, 'janiye');
  const t = norm(rawTitle);
  const a = norm(rawSub);
  const col = norm(rawAlbum);
  const combinedHay = `${t} ${a} ${col}`;
  const wantT = norm(desiredTitle).trim();
  const wantA = norm(desiredArtist).trim();

  let score = 0;
  if (wantT) {
    if (t === wantT) score += 90;
    else if (t.startsWith(wantT) || t.includes(wantT)) score += 58;
    else {
      const words = wantT.split(/\s+/).filter((w) => w.length > 2);
      const matchedInTitle = words.filter((w) => t.includes(w)).length;
      const matchedAnywhere = words.filter((w) => combinedHay.includes(w)).length;
      if (words.length > 0 && matchedAnywhere === 0) score -= 55;
      else if (words.length > 0 && matchedInTitle === 0) score -= 20;
      else {
        score += matchedInTitle * 24 + (matchedAnywhere - matchedInTitle) * 14;
        if (matchedAnywhere === words.length) score += 18;
      }
    }
  }

  if (wantA) {
    const artistTokens = wantA.split(/[\s,&ft.]+/).filter((w) => w.length > 2);
    const matchedArtist = artistTokens.filter((w) => a.includes(w) || t.includes(w)).length;
    if (artistTokens.length > 0 && matchedArtist === 0) {
      score -= 48;
    } else {
      score += matchedArtist * 28;
      if (matchedArtist === artistTokens.length) score += 15;
    }
  }

  // Strongly prioritize Authentic Original tracks FIRST, then remakes/recreations below
  if (hasRemakeOrVariantMarker(`${t} ${col}`, `${wantT} ${wantA}`)) {
    score -= 65;
  } else {
    score += 35;
  }
  return score;
}

interface JioSaavnSongRaw {
  title?: string;
  subtitle?: string;
  image?: string;
  perma_url?: string;
  play_count?: string | number;
  more_info?: {
    duration?: string | number;
    encrypted_media_url?: string;
    album?: string;
    artistMap?: { primary_artists?: Array<{ name?: string }> };
  };
}

async function queryJioSaavnList(
  term: string,
  desiredTitle: string,
  desiredArtist: string,
  limit = 10,
  preferLite = false,
  allowUserRequested = false
): Promise<ResolvedTrackPayload[]> {
  if (!term) return [];
  try {
    const url = `https://www.jiosaavn.com/api.php?__call=search.getResults&_format=json&_marker=0&api_version=4&ctx=web6dot0&q=${encodeURIComponent(term)}&n=${limit}`;
    const res = await fetch(url, {
      headers: { ...BROWSER_HEADERS, Referer: 'https://www.jiosaavn.com/' },
      cache: 'no-store',
    });
    if (!res.ok) return [];
    const data = (await res.json()) as { results?: JioSaavnSongRaw[] };
    const candidates = Array.isArray(data?.results) ? data.results : [];

    const scored = candidates
      .map((item, candIdx) => {
        const enc = item.more_info?.encrypted_media_url || '';
        const streamUrl = enc ? decryptJioSaavnUrl(enc, preferLite) : '';
        if (!streamUrl.startsWith('https://')) return null;
        const tName = decodeHtmlEntities(item.title || desiredTitle || term);
        const primaryArtists = item.more_info?.artistMap?.primary_artists?.map((p) => p.name).filter(Boolean).join(', ');
        const aName = decodeHtmlEntities(primaryArtists || item.subtitle || desiredArtist || 'Unknown Artist');
        const colName = decodeHtmlEntities(item.more_info?.album || '');
        if (!allowUserRequested && !isCleanNonVulgarText(`${tName} ${aName} ${colName}`)) return null;
        const durationSec = Number(item.more_info?.duration || 0) || 180;
        if (durationSec < 45) return null;
        const playCountNum = Number(item.play_count || 0) || 0;
        const isRemake = hasRemakeOrVariantMarker(`${tName} ${colName}`, `${desiredTitle || term} ${desiredArtist}`);
        const streamPopularityBonus = !isRemake && playCountNum > 100 ? Math.min(75, Math.round(Math.log10(playCountNum) * 9)) : 0;
        const popularityRankBonus = isRemake ? 0 : Math.max(0, (candidates.length - candIdx) * 2);
        const score =
          scoreNameMatch(tName, aName, colName, desiredTitle || term, desiredArtist) +
          (durationSec >= 131 ? 15 : 0) +
          streamPopularityBonus +
          popularityRankBonus;
        const artworkRaw = item.image || '';
        const artworkUrl = artworkRaw
          ? artworkRaw.replace('150x150', '500x500').replace('50x50', '500x500').replace('http://', 'https://')
          : '';
        const peakStartSec = computePeakStart(tName || desiredTitle || term, durationSec);
        const clipDurationSec = Math.min(TARGET_CLIP_SEC, Math.max(45, durationSec - peakStartSec));
        return {
          score,
          payload: {
            previewUrl: streamUrl,
            artworkUrl,
            trackName: tName,
            artistName: aName,
            collectionName: colName,
            itunesUrl: item.perma_url || '',
            durationSec,
            peakStartSec,
            clipDurationSec,
            sourceProvider: 'jiosaavn' as const,
            playCount: playCountNum,
          },
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x))
      .sort((a, b) => b.score - a.score);

    return scored.map((s) => s.payload);
  } catch {
    return [];
  }
}

async function queryJioSaavnOnce(
  term: string,
  desiredTitle: string,
  desiredArtist: string,
  preferLite = false,
  allowUserRequested = false
): Promise<ResolvedTrackPayload | null> {
  const list = await queryJioSaavnList(term, desiredTitle, desiredArtist, 10, preferLite, allowUserRequested);
  if (list.length === 0) return null;
  const best = list[0];
  const bestScore = scoreNameMatch(
    best.trackName,
    best.artistName,
    best.collectionName,
    desiredTitle || term,
    desiredArtist
  ) + (best.durationSec >= 131 ? 15 : 0);
  if (bestScore < 12) return null;
  return best;
}

function parseClockDuration(text: string): number {
  const parts = text.trim().split(':').map((p) => Number(p));
  if (parts.some((n) => !Number.isFinite(n))) return 0;
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return 0;
}

function extractYouTubeDurationFromHtml(html: string, vid: string): number {
  const idx = html.indexOf(`"videoId":"${vid}"`);
  if (idx === -1) return 220;
  const slice = html.slice(idx, Math.min(html.length, idx + 4500));
  const lengthMatch = slice.match(/"lengthText":\{"accessibility":\{[^}]*\},"simpleText":"([0-9:]+)"\}/) ||
    slice.match(/"lengthText":\{"simpleText":"([0-9:]+)"\}/);
  if (lengthMatch?.[1]) {
    const sec = parseClockDuration(lengthMatch[1]);
    if (sec >= 45 && sec <= 1200) return sec;
  }
  return 220;
}

async function searchYouTubeAudioTrack(term: string, title: string, artist: string, allowUserRequested = false): Promise<ResolvedTrackPayload | null> {
  try {
    const cleanQ = sanitizeQueryWords(`${title} ${artist}`.trim() || term);
    const searchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(`${cleanQ} official audio song`)}`;
    const res = await fetch(searchUrl, { headers: BROWSER_HEADERS, cache: 'no-store' });
    if (!res.ok) return null;
    const html = await res.text();
    const ids = [...new Set([...html.matchAll(/"videoId":"([a-zA-Z0-9_-]{11})"/g)].map((m) => m[1]))].slice(0, 6);

    const candidatePayloads: Array<{ score: number; vid: string; oj: { title?: string; thumbnail_url?: string; author_name?: string }; duration: number }> = [];
    for (const vid of ids) {
      const oe = await fetch(`https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${vid}&format=json`);
      if (!oe.ok) continue;
      const oj = (await oe.json()) as { title?: string; thumbnail_url?: string; author_name?: string };
      const vidTitle = (oj.title || '').toLowerCase();
      if (vidTitle.includes('#shorts') || vidTitle.includes('teaser') || vidTitle.includes('trailer') || vidTitle.includes('reaction')) continue;
      if (!allowUserRequested && !isCleanNonVulgarText(`${oj.title || ''} ${oj.author_name || ''}`)) continue;

      const parsedDuration = extractYouTubeDurationFromHtml(html, vid);
      if (parsedDuration < 45) continue;
      const matchScore =
        scoreNameMatch(oj.title || '', oj.author_name || '', '', title || cleanQ, artist) +
        (vidTitle.includes('official') || vidTitle.includes('audio') ? 10 : 0);
      candidatePayloads.push({ score: matchScore, vid, oj, duration: parsedDuration });
    }

    candidatePayloads.sort((a, b) => b.score - a.score);
    const best = candidatePayloads[0];
    if (!best || best.score < 5) return null;

    const peakStartSec = computePeakStart(title || cleanQ, best.duration);
    return {
      youtubeVideoId: best.vid,
      artworkUrl: best.oj.thumbnail_url || `https://i.ytimg.com/vi/${best.vid}/hqdefault.jpg`,
      trackName: title || best.oj.title || cleanQ,
      artistName: artist || best.oj.author_name || 'Verified Audio',
      collectionName: 'Full Audio Stream',
      itunesUrl: `https://www.youtube.com/watch?v=${best.vid}`,
      durationSec: best.duration,
      peakStartSec,
      clipDurationSec: Math.min(TARGET_CLIP_SEC, Math.max(45, best.duration - peakStartSec)),
      sourceProvider: 'youtube',
    };
  } catch {
    return null;
  }
}

interface ITunesResult {
  trackName?: string;
  artistName?: string;
  collectionName?: string;
  previewUrl?: string;
  artworkUrl100?: string;
  artworkUrl60?: string;
  trackViewUrl?: string;
}

async function queryITunes(term: string, country: string): Promise<ITunesResult[]> {
  const url = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&country=${country}&media=music&entity=song&limit=6`;
  const res = await fetch(url, { next: { revalidate: 86400 } });
  if (!res.ok) return [];
  const data = (await res.json()) as { results?: ITunesResult[] };
  return Array.isArray(data?.results) ? data.results : [];
}

function isAllowedAudioStreamUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return (
      parsed.protocol === 'https:' &&
      /(^|\.)(saavncdn\.com|itunes\.apple\.com|mzstatic\.com)$/i.test(parsed.hostname)
    );
  } catch {
    return false;
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const mode = (searchParams.get('mode') || '').trim().toLowerCase();
  const q = (searchParams.get('q') || '').trim();
  const title = (searchParams.get('title') || '').trim();
  const artist = (searchParams.get('artist') || '').trim();
  // Explicit user request ONLY: website never auto-plays/recommends vulgar songs on its own,
  // but honors direct user search/play requests for a specific named track.
  const allowUserRequested = searchParams.get('userRequested') === '1';

  const searchTerm = q || `${title} ${artist}`.trim();
  if (!searchTerm) {
    return NextResponse.json({ ok: false, error: 'Missing query parameter' }, { status: 400 });
  }
  if (!allowUserRequested && !isCleanNonVulgarText(searchTerm)) {
    return NextResponse.json({ ok: false, error: 'Clean songs only — explicit/vulgar queries are blocked on ikA Hub.' }, { status: 400 });
  }

  if (mode === 'audio' || mode === 'download') {
    try {
      const isLite = mode === 'audio';
      const cleanTitleArtist = sanitizeQueryWords(`${title} ${artist}`);
      const cleanQ = sanitizeQueryWords(searchTerm);
      let directPayload: ResolvedTrackPayload | null = null;
      if (cleanTitleArtist) {
        directPayload = await queryJioSaavnOnce(cleanTitleArtist, title, artist, isLite, allowUserRequested);
      }
      if (!directPayload && cleanQ && cleanQ !== cleanTitleArtist) {
        directPayload = await queryJioSaavnOnce(cleanQ, title, artist, isLite, allowUserRequested);
      }
      if (!directPayload && title) {
        directPayload = await queryJioSaavnOnce(title, title, artist, isLite, allowUserRequested);
      }
      if (!directPayload?.previewUrl) {
        let candidates = await queryITunes(cleanTitleArtist || cleanQ, 'IN');
        if (candidates.length === 0) candidates = await queryITunes(cleanTitleArtist || cleanQ, 'US');
        if (candidates.length === 0 && title) candidates = await queryITunes(title, 'IN');
        const best = candidates.find(
          (c) =>
            Boolean(c.previewUrl) &&
            (allowUserRequested || isCleanNonVulgarText(`${c.trackName || ''} ${c.artistName || ''} ${c.collectionName || ''}`))
        );
        if (best?.previewUrl) {
          directPayload = {
            previewUrl: best.previewUrl,
            artworkUrl: (best.artworkUrl100 || best.artworkUrl60 || '').replace(/\d+x\d+bb/, '300x300bb'),
            trackName: best.trackName || title || searchTerm,
            artistName: best.artistName || artist || 'ikA Studio',
            collectionName: best.collectionName || '',
            itunesUrl: best.trackViewUrl || '',
            durationSec: 30,
            peakStartSec: 0,
            clipDurationSec: 30,
            sourceProvider: 'itunes',
          };
        }
      }

      if (!directPayload?.previewUrl || !isAllowedAudioStreamUrl(directPayload.previewUrl)) {
        return NextResponse.json({ ok: false, error: 'Direct downloadable audio stream unavailable for this track' }, { status: 404 });
      }
      if (!allowUserRequested && !isCleanNonVulgarText(`${directPayload.trackName} ${directPayload.artistName}`)) {
        return NextResponse.json({ ok: false, error: 'Track blocked by clean policy' }, { status: 400 });
      }

      let upstream = await fetch(directPayload.previewUrl, { cache: 'force-cache' });
      let usedUrl = directPayload.previewUrl;
      if (!upstream.ok && usedUrl.includes('_96.mp4')) {
        usedUrl = usedUrl.replace('_96.mp4', '_160.mp4');
        upstream = await fetch(usedUrl, { cache: 'force-cache' });
      }
      if (!upstream.ok) {
        return NextResponse.json({ ok: false, error: 'Upstream audio fetch failed' }, { status: 502 });
      }

      const audioBuffer = await upstream.arrayBuffer();
      const rawTitle = (directPayload.trackName || title || 'ikA-Track').replace(/[^a-zA-Z0-9 _.-]/g, '').trim() || 'ikA-Track';
      const rawArtist = (directPayload.artistName || artist || '').replace(/[^a-zA-Z0-9 _.-]/g, '').trim();
      const safeFilename = `${rawTitle}${rawArtist ? ` - ${rawArtist}` : ''}`.slice(0, 80);
      const ext = /\.mp3(\?|$)/i.test(usedUrl) ? 'mp3' : 'm4a';
      const contentType = upstream.headers.get('content-type') || (ext === 'mp3' ? 'audio/mpeg' : 'audio/mp4');
      const headers: Record<string, string> = {
        'Content-Type': contentType,
        'Content-Length': String(audioBuffer.byteLength),
        'Accept-Ranges': 'bytes',
        'Cache-Control': 'public, max-age=604800',
        'X-Track-Title': encodeURIComponent(directPayload.trackName),
      };
      if (mode === 'download') {
        headers['Content-Disposition'] = `attachment; filename="${safeFilename}.${ext}"`;
      } else {
        headers['Content-Disposition'] = 'inline';
      }
      return new NextResponse(audioBuffer, { status: 200, headers });
    } catch {
      return NextResponse.json({ ok: false, error: 'Audio stream error' }, { status: 502 });
    }
  }

  if (mode === 'search') {
    try {
      const cleanQ = sanitizeQueryWords(searchTerm);
      let results = await queryJioSaavnList(cleanQ || searchTerm, searchTerm, artist, 16, false, allowUserRequested);
      if (results.length === 0) {
        const yt = await searchYouTubeAudioTrack(searchTerm, title || searchTerm, artist, allowUserRequested);
        if (yt) results = [yt];
      }
      if (results.length < 4) {
        const itunes = await queryITunes(cleanQ || searchTerm, 'IN');
        const extraItunes = itunes
          .filter(
            (c) =>
              Boolean(c.previewUrl) &&
              (allowUserRequested || isCleanNonVulgarText(`${c.trackName || ''} ${c.artistName || ''} ${c.collectionName || ''}`))
          )
          .slice(0, 6)
          .map((c) => ({
            previewUrl: c.previewUrl!,
            artworkUrl: (c.artworkUrl100 || c.artworkUrl60 || '').replace(/\d+x\d+bb/, '300x300bb'),
            trackName: c.trackName || searchTerm,
            artistName: c.artistName || 'Unknown Artist',
            collectionName: c.collectionName || '',
            itunesUrl: c.trackViewUrl || '',
            durationSec: 30,
            peakStartSec: 0,
            clipDurationSec: 30,
            sourceProvider: 'itunes' as const,
          }));
        const seen = new Set(results.map((r) => `${r.trackName.toLowerCase()}::${r.artistName.toLowerCase()}`));
        for (const item of extraItunes) {
          const k = `${item.trackName.toLowerCase()}::${item.artistName.toLowerCase()}`;
          if (!seen.has(k)) {
            seen.add(k);
            results.push(item);
          }
        }
      }
      // Strictly rank Original versions first, then remakes/covers/lofi
      const rankedResults = [...results]
        .map((item, idx) => {
          const isRemake = hasRemakeOrVariantMarker(
            `${item.trackName} ${item.collectionName || ''}`,
            `${title || cleanQ || searchTerm} ${artist}`
          );
          const streamBonus =
            !isRemake && (item.playCount || 0) > 100 ? Math.min(75, Math.round(Math.log10(item.playCount!) * 9)) : 0;
          return {
            item,
            score:
              scoreNameMatch(item.trackName, item.artistName, item.collectionName || '', title || cleanQ || searchTerm, artist) +
              (item.sourceProvider === 'jiosaavn' ? 12 : 0) +
              ((item.durationSec || 0) >= 150 ? 10 : 0) +
              streamBonus +
              (isRemake ? 0 : Math.max(0, (results.length - idx) * 2)),
          };
        })
        .sort((a, b) => b.score - a.score)
        .map((x) => x.item);
      return NextResponse.json(
        { ok: true, results: rankedResults.slice(0, 8) },
        { headers: { 'Cache-Control': 'public, max-age=1800' } }
      );
    } catch {
      return NextResponse.json({ ok: false, results: [] }, { status: 502 });
    }
  }

  const cacheKey = `${allowUserRequested ? 'u1' : 'c0'}::${searchTerm.toLowerCase()}::${title.toLowerCase()}::${artist.toLowerCase()}`;
  const cached = previewCache.get(cacheKey);
  if (cached) {
    return NextResponse.json(
      { ok: true, ...cached, cached: true },
      { headers: { 'Cache-Control': 'public, max-age=86400' } }
    );
  }

  try {
    // 1. Primary: Full-Length JioSaavn Audio Stream (clean title+artist first, then cleaned q, then title)
    const cleanTitleArtist = sanitizeQueryWords(`${title} ${artist}`);
    const cleanQ = sanitizeQueryWords(searchTerm);

    let payload: ResolvedTrackPayload | null = null;
    if (cleanTitleArtist) {
      payload = await queryJioSaavnOnce(cleanTitleArtist, title, artist, false, allowUserRequested);
    }
    if (!payload && cleanQ && cleanQ !== cleanTitleArtist) {
      payload = await queryJioSaavnOnce(cleanQ, title, artist, false, allowUserRequested);
    }
    if (!payload && title) {
      payload = await queryJioSaavnOnce(title, title, artist, false, allowUserRequested);
    }

    // 2. Secondary Global Full-Length Engine: Verified Embeddable YouTube Track (plays full 2:11 peak drop globally, even if JioSaavn geo-blocks!)
    if (!payload) {
      payload = await searchYouTubeAudioTrack(searchTerm, title, artist, allowUserRequested);
    }

    // 3. Last-resort iTunes Fallback (only if both full-length sources are unreachable)
    if (!payload) {
      let candidates = await queryITunes(cleanTitleArtist || cleanQ, 'IN');
      if (candidates.length === 0) candidates = await queryITunes(cleanTitleArtist || cleanQ, 'US');
      if (candidates.length === 0 && title) candidates = await queryITunes(title, 'IN');

      const playable = candidates
        .filter(
          (c) =>
            Boolean(c.previewUrl) &&
            (allowUserRequested || isCleanNonVulgarText(`${c.trackName || ''} ${c.artistName || ''} ${c.collectionName || ''}`))
        )
        .sort(
          (a, b) =>
            scoreNameMatch(b.trackName || '', b.artistName || '', b.collectionName || '', title, artist) -
            scoreNameMatch(a.trackName || '', a.artistName || '', a.collectionName || '', title, artist)
        );

      const best = playable[0];
      if (!best || !best.previewUrl) {
        return NextResponse.json({ ok: false, error: 'No audio stream matched' }, { status: 404 });
      }

      const artworkRaw = best.artworkUrl100 || best.artworkUrl60 || '';
      const artworkUrl = artworkRaw ? artworkRaw.replace(/\d+x\d+bb/, '300x300bb') : '';
      payload = {
        previewUrl: best.previewUrl,
        artworkUrl,
        trackName: best.trackName || title || searchTerm,
        artistName: best.artistName || artist || 'Unknown Artist',
        collectionName: best.collectionName || '',
        itunesUrl: best.trackViewUrl || '',
        durationSec: 30,
        peakStartSec: 0,
        clipDurationSec: 30,
        sourceProvider: 'itunes',
      };
    }

    previewCache.set(cacheKey, payload);
    return NextResponse.json(
      { ok: true, ...payload },
      { headers: { 'Cache-Control': 'public, max-age=86400' } }
    );
  } catch (err) {
    console.error('Song preview lookup error:', err);
    return NextResponse.json({ ok: false, error: 'Upstream song lookup failed' }, { status: 502 });
  }
}
