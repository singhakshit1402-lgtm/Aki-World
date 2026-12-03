import { NextRequest, NextResponse } from 'next/server';

interface ITunesResult {
  trackId?: number;
  trackName?: string;
  artistName?: string;
  collectionName?: string;
  previewUrl?: string;
  artworkUrl100?: string;
  artworkUrl60?: string;
  trackViewUrl?: string;
}

const previewCache = new Map<
  string,
  {
    previewUrl: string;
    artworkUrl: string;
    trackName: string;
    artistName: string;
    collectionName: string;
    itunesUrl: string;
  }
>();

function scoreTrack(item: ITunesResult, desiredTitle: string, desiredArtist: string): number {
  const t = (item.trackName || '').toLowerCase();
  const a = (item.artistName || '').toLowerCase();
  const col = (item.collectionName || '').toLowerCase();
  const wantT = desiredTitle.toLowerCase();
  const wantA = desiredArtist.toLowerCase();

  let score = 0;
  if (!item.previewUrl) return -999;

  if (wantT && t === wantT) score += 60;
  else if (wantT && t.includes(wantT)) score += 35;
  else if (wantT) {
    const words = wantT.split(/\s+/).filter((w) => w.length > 2);
    const matched = words.filter((w) => t.includes(w)).length;
    score += matched * 10;
  }

  if (wantA) {
    const artistTokens = wantA.split(/[\s,&ft.]+/).filter((w) => w.length > 2);
    const matchedArtist = artistTokens.filter((w) => a.includes(w)).length;
    score += matchedArtist * 14;
  }

  // Prefer original releases over remixes / lofi / slowed / karaoke covers unless requested
  const penalizedVariants = ['remix', 'lofi', 'lo-fi', 'slowed', 'reverb', 'karaoke', 'instrumental', 'cover', '8d audio'];
  for (const bad of penalizedVariants) {
    if ((t.includes(bad) || col.includes(bad)) && !wantT.includes(bad)) {
      score -= 28;
    }
  }

  if (col.includes('original motion picture') || col.includes('deluxe')) {
    score += 8;
  }

  return score;
}

async function queryITunes(term: string, country: string): Promise<ITunesResult[]> {
  const url = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&country=${country}&media=music&entity=song&limit=8`;
  const res = await fetch(url, { next: { revalidate: 86400 } });
  if (!res.ok) return [];
  const data = (await res.json()) as { results?: ITunesResult[] };
  return Array.isArray(data?.results) ? data.results : [];
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get('q') || '').trim();
  const title = (searchParams.get('title') || '').trim();
  const artist = (searchParams.get('artist') || '').trim();

  const searchTerm = q || `${title} ${artist}`.trim();
  if (!searchTerm) {
    return NextResponse.json({ ok: false, error: 'Missing query parameter' }, { status: 400 });
  }

  const cacheKey = `${searchTerm.toLowerCase()}::${title.toLowerCase()}`;
  const cached = previewCache.get(cacheKey);
  if (cached) {
    return NextResponse.json(
      { ok: true, ...cached, cached: true },
      { headers: { 'Cache-Control': 'public, max-age=86400' } }
    );
  }

  try {
    let candidates = await queryITunes(searchTerm, 'IN');
    if (candidates.length === 0) {
      candidates = await queryITunes(searchTerm, 'US');
    }
    if (candidates.length === 0 && title) {
      candidates = await queryITunes(title, 'IN');
    }

    const playable = candidates
      .filter((c) => Boolean(c.previewUrl))
      .sort((a, b) => scoreTrack(b, title, artist) - scoreTrack(a, title, artist));

    const best = playable[0];
    if (!best || !best.previewUrl) {
      return NextResponse.json({ ok: false, error: 'No audio stream matched' }, { status: 404 });
    }

    const artworkRaw = best.artworkUrl100 || best.artworkUrl60 || '';
    const artworkUrl = artworkRaw ? artworkRaw.replace(/\d+x\d+bb/, '300x300bb') : '';

    const payload = {
      previewUrl: best.previewUrl,
      artworkUrl,
      trackName: best.trackName || title || searchTerm,
      artistName: best.artistName || artist || 'Unknown Artist',
      collectionName: best.collectionName || '',
      itunesUrl: best.trackViewUrl || '',
    };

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
