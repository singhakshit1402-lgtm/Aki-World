export type SongIndustry = 'Bollywood' | 'Hindi Singles' | 'English Famous';

export type MoodId =
  | 'romantic'
  | 'motivation'
  | 'focus'
  | 'heartbreak'
  | 'party'
  | 'calm'
  | 'beast'
  | 'nostalgia'
  | 'retro';

export type LoopMode = 'off' | 'all' | 'one';

export interface PlaylistSong {
  id: string;
  title: string;
  artist: string;
  sourceInfo: string;
  industry: SongIndustry;
  tag?: string;
  featured?: boolean;
  query: string;
  moodId?: MoodId;
}

export type QueueSong = PlaylistSong & {
  moodName?: string;
  moodIcon?: string;
  artworkUrl?: string;
  durationSec?: number;
};

export interface UserPersonalPlaylist {
  id: string;
  name: string;
  description?: string;
  songs: QueueSong[];
  updatedAt?: string;
}

export interface TastePlayEvent {
  id: string;
  title: string;
  artist: string;
  industry?: SongIndustry | string;
  moodId?: MoodId | string;
  query?: string;
  weight: number; // +3 liked/playlisted, +2 played/requested, -1 early skip
  ts: number;
}

export interface MusicTasteProfile {
  events: TastePlayEvent[];
  moodScores: Partial<Record<MoodId, number>>;
  industryScores: Partial<Record<SongIndustry, number>>;
  artistScores: Record<string, number>;
  updatedAt?: string;
}

export const EMPTY_TASTE_PROFILE: MusicTasteProfile = {
  events: [],
  moodScores: {},
  industryScores: {},
  artistScores: {},
};

/**
 * Strict family-safe / non-vulgar blocklist applied to every search result,
 * random track pick, AI chat song recommendation, and taste queue.
 */
export const NON_VULGAR_BLOCKLIST_RX =
  /\b(bhojpuri|explicit|18\+|adult|vulgar|uncensored|nsfw|item\s*song|pawan\s*singh|khesari|nirahua|ritesh\s*pandey|pramod\s*premi|antara\s*singh|shilpi\s*raj|akshara\s*singh|lollipop\s*lagelu|vol\.?\s*1\b|choot|gand|lund|bhosd|madarchod|behenchod|fuck|shit|bitch|whore|slut|cock|pussy|dick|munni\s*badnaam|sheila\s*ki\s*jawani|fevicol\s*se|choli\s*ke\s*peeche|kundi\s*mat\s*khapkao|aashiq\s*banaya|sunny\s*leone|sex|sexy|nude|strip|porn)\b/i;

export function isCleanNonVulgarText(raw: string): boolean {
  if (!raw) return true;
  return !NON_VULGAR_BLOCKLIST_RX.test(raw.toLowerCase());
}

export function isCleanSong(song: {
  title?: string;
  artist?: string;
  sourceInfo?: string;
  industry?: string;
  query?: string;
}): boolean {
  const hay = [
    song.title || '',
    song.artist || '',
    song.sourceInfo || '',
    song.industry || '',
    song.query || '',
  ].join(' ');
  return isCleanNonVulgarText(hay);
}

const MOOD_HINT_RULES: Array<{ moodId: MoodId; rx: RegExp }> = [
  { moodId: 'romantic', rx: /\b(romantic|romance|love|ishq|dil|pyaar|pyar|mohabbat|arijit|jubin|mohit|diljit|stephen\s*sanchez|ed\s*sheeran|jvke|ruth)\b/i },
  { moodId: 'focus', rx: /\b(focus|study|coding|lofi|lo-fi|piano|instrumental|einaudi|anuv\s*jain|prateek\s*kuhad|ar\s*rahman|kun\s*faya|death\s*note|anime)\b/i },
  { moodId: 'motivation', rx: /\b(motivat|grind|zinda|lakshya|fateh|hall\s*of\s*fame|believer|unstoppable|eminem|lose\s*yourself|divine|inspirat)\b/i },
  { moodId: 'heartbreak', rx: /\b(sad|heartbreak|breakup|channa\s*mereya|agar\s*tum\s*saath|jo\s*tum\s*mere|glimpse\s*of\s*us|lewis\s*capaldi|aditya\s*rikhari|aur)\b/i },
  { moodId: 'party', rx: /\b(party|dance|badtameez|tauba|ghungroo|kala\s*chashma|karan\s*aujla|ap\s*dhillon|weeknd|dua\s*lipa|bruno\s*mars)\b/i },
  { moodId: 'calm', rx: /\b(calm|peace|sukoon|chill|relax|iktara|khaabon|sham|papon|lucky\s*ali|coldplay|yellow|fix\s*you)\b/i },
  { moodId: 'beast', rx: /\b(gym|workout|beast|brothers|sultan|malhari|shubh|kanye|imagine\s*dragons|bones|till\s*i\s*collapse)\b/i },
  { moodId: 'nostalgia', rx: /\b(dosti|yaar|yaaron|pal|kk|sunshine|3\s*idiots|counting\s*stars|see\s*you\s*again|onerepublic)\b/i },
  { moodId: 'retro', rx: /\b(kishore|rafi|lata|asha\s*bhosle|mukesh|jagjit|hemant|burman|retro|vintage|old\s*classic|purane|evergreen|melody|90s|80s|70s|kumar\s*sanu|udit\s*narayan|lag\s*ja\s*gale|sapnon\s*ki\s*rani|pal\s*pal\s*dil)\b/i },
];

export function inferSongMoodAndIndustry(song: {
  title?: string;
  artist?: string;
  sourceInfo?: string;
  industry?: string;
  moodId?: MoodId;
  query?: string;
}): { moodId?: MoodId; industry?: SongIndustry } {
  const text = `${song.title || ''} ${song.artist || ''} ${song.sourceInfo || ''} ${song.query || ''}`.toLowerCase();
  let moodId: MoodId | undefined = song.moodId;
  if (!moodId) {
    const found = MOOD_HINT_RULES.find((r) => r.rx.test(text));
    if (found) moodId = found.moodId;
  }

  let industry: SongIndustry | undefined;
  if (song.industry === 'Bollywood' || song.industry === 'Hindi Singles' || song.industry === 'English Famous') {
    industry = song.industry;
  } else if (
    /\b(ed\s*sheeran|coldplay|weeknd|eminem|imagine\s*dragons|dua\s*lipa|kanye|joji|jvke|post\s*malone|einaudi|onerepublic|bruno\s*mars|passenger|lewis\s*capaldi)\b/i.test(text)
  ) {
    industry = 'English Famous';
  } else if (/\b(bollywood|tamasha|sanju|rockstar|shershaah|brahmastra|war|3\s*idiots|kabir\s*singh|soorma)\b/i.test(text)) {
    industry = 'Bollywood';
  } else if (text.trim().length > 0) {
    industry = 'Hindi Singles';
  }
  return { moodId, industry };
}

/** Records a user song interaction (play, request, like, or early skip) into their persistent Taste Profile. */
export function recordTasteSignal(
  prev: MusicTasteProfile,
  song: {
    id: string;
    title: string;
    artist: string;
    sourceInfo?: string;
    industry?: string;
    moodId?: MoodId;
    query?: string;
  },
  weight = 2
): MusicTasteProfile {
  if (!song?.title || !isCleanSong(song)) return prev;

  const { moodId, industry } = inferSongMoodAndIndustry(song);
  const nextEvent: TastePlayEvent = {
    id: song.id,
    title: song.title,
    artist: song.artist || 'Unknown Artist',
    industry,
    moodId,
    query: song.query,
    weight,
    ts: Date.now(),
  };

  const events = [nextEvent, ...(prev.events || [])].slice(0, 80);
  const moodScores: Partial<Record<MoodId, number>> = {};
  const industryScores: Partial<Record<SongIndustry, number>> = {};
  const artistScores: Record<string, number> = {};

  events.forEach((ev, idx) => {
    // Recency decay so recent taste preferences guide upcoming suggestions strongly
    const decay = Math.max(0.35, 1 - idx * 0.025);
    const delta = ev.weight * decay;
    if (ev.moodId) {
      const m = ev.moodId as MoodId;
      moodScores[m] = (moodScores[m] || 0) + delta;
    }
    if (ev.industry === 'Bollywood' || ev.industry === 'Hindi Singles' || ev.industry === 'English Famous') {
      industryScores[ev.industry] = (industryScores[ev.industry] || 0) + delta;
    }
    const cleanArtists = (ev.artist || '')
      .split(/[,&]|ft\.|feat\./i)
      .map((a) => a.trim())
      .filter((a) => a.length >= 2 && !/unknown|web stream|live search|verified audio/i.test(a));
    cleanArtists.forEach((a) => {
      artistScores[a] = (artistScores[a] || 0) + delta;
    });
  });

  return {
    events,
    moodScores,
    industryScores,
    artistScores,
    updatedAt: new Date().toISOString(),
  };
}

export interface TasteSummaryInfo {
  hasLearnedTaste: boolean;
  topMoods: MoodId[];
  topIndustries: SongIndustry[];
  topArtists: string[];
  label: string;
}

const MOOD_FRIENDLY_NAME: Record<MoodId, string> = {
  romantic: 'Romantic',
  motivation: 'Motivation',
  focus: 'Deep Focus',
  heartbreak: 'Soulful / Sad',
  party: 'Party / Hype',
  calm: 'Calm & Acoustic',
  beast: 'Beast / Gym',
  nostalgia: 'Campus / Nostalgia',
  retro: 'Golden Oldies',
};

export function summarizeTasteProfile(profile: MusicTasteProfile): TasteSummaryInfo {
  const positiveEvents = (profile.events || []).filter((e) => e.weight > 0);
  const distinctPositiveIds = new Set(positiveEvents.map((e) => e.id).filter(Boolean));
  const topMoods = (Object.entries(profile.moodScores || {}) as Array<[MoodId, number]>)
    .filter(([, score]) => score > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([m]) => m);

  const topIndustries = (Object.entries(profile.industryScores || {}) as Array<[SongIndustry, number]>)
    .filter(([, score]) => score > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([ind]) => ind);

  const topArtists = Object.entries(profile.artistScores || {})
    .filter(([, score]) => score > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([a]) => a);

  // Require at least 2 distinct listened/liked tracks before unlocking personalized taste playlist
  if (distinctPositiveIds.size < 2 || (topMoods.length === 0 && topArtists.length === 0)) {
    const firstSongTitle = positiveEvents[0]?.title;
    return {
      hasLearnedTaste: false,
      topMoods: [],
      topIndustries: [],
      topArtists: [],
      label:
        distinctPositiveIds.size === 1 && firstSongTitle
          ? `1/2 songs heard (${firstSongTitle}) — listen to 1 more song to unlock your personal playlist!`
          : 'Listen to 1–2 songs completely — ikA will unlock a personal playlist matching your vibe',
    };
  }

  const parts: string[] = [];
  if (topMoods.length > 0) parts.push(topMoods.slice(0, 2).map((m) => MOOD_FRIENDLY_NAME[m]).join(' & '));
  if (topIndustries.length > 0) parts.push(topIndustries[0]);
  if (topArtists.length > 0) parts.push(topArtists.slice(0, 2).join(', '));

  return {
    hasLearnedTaste: true,
    topMoods,
    topIndustries,
    topArtists,
    label: parts.join(' • '),
  };
}

/**
 * Ranks all clean songs strictly according to what THIS user actually likes/plays,
 * excluding vulgar content and penalizing songs they already skipped.
 */
export function buildTasteMatchedSongs<T extends QueueSong>(
  profile: MusicTasteProfile,
  catalog: T[],
  excludeIds: Set<string> = new Set(),
  limit = 16
): T[] {
  const cleanCatalog = catalog.filter((s) => isCleanSong(s) && !excludeIds.has(s.id));
  const summary = summarizeTasteProfile(profile);
  if (!summary.hasLearnedTaste) {
    return [];
  }

  const skipPenaltyIds = new Set(
    (profile.events || []).filter((e) => e.weight < 0).map((e) => e.id)
  );
  const recentIds = new Set(
    (profile.events || []).slice(0, 3).map((e) => e.id)
  );

  const scored = cleanCatalog.map((song) => {
    let score = 0;
    const { moodId, industry } = inferSongMoodAndIndustry(song);
    if (moodId && profile.moodScores[moodId]) {
      score += (profile.moodScores[moodId] || 0) * 3.2;
    }
    if (industry && profile.industryScores[industry]) {
      score += (profile.industryScores[industry] || 0) * 1.6;
    }
    const artistLower = (song.artist || '').toLowerCase();
    for (const [art, aScore] of Object.entries(profile.artistScores || {})) {
      if (artistLower.includes(art.toLowerCase())) {
        score += aScore * 4;
      }
    }
    if (skipPenaltyIds.has(song.id)) score -= 25;
    if (recentIds.has(song.id)) score -= 3;
    // Slight deterministic jitter so recommendations stay fresh on repeat opens
    score += Math.random() * 1.5;
    return { song, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.filter((s) => s.score > 0).slice(0, limit).map((s) => s.song);
}

const WORLD_MOOD_QUERIES: Record<MoodId, { hindi: string[]; english: string[] }> = {
  romantic: {
    hindi: ['best hindi romantic songs', 'bollywood soulful love hits'],
    english: ['best english romantic love songs', 'english acoustic love songs'],
  },
  focus: {
    hindi: ['hindi lofi acoustic chill', 'hindi peaceful instrumental songs'],
    english: ['english acoustic study chill songs', 'english piano ambient songs'],
  },
  motivation: {
    hindi: ['hindi motivational workout songs', 'inspirational bollywood songs'],
    english: ['english motivational pop rock hits', 'english uplifting workout songs'],
  },
  heartbreak: {
    hindi: ['best hindi soulful sad songs', 'hindi emotional acoustic songs'],
    english: ['best english emotional ballad songs', 'english heartfelt pop songs'],
  },
  party: {
    hindi: ['hindi bollywood dance party hits', 'upbeat hindi punjabi pop songs'],
    english: ['english upbeat pop dance hits', 'english feel good party pop'],
  },
  calm: {
    hindi: ['hindi soothing acoustic sukoon songs', 'hindi indie chill songs'],
    english: ['english calm indie acoustic songs', 'english relaxing chill pop'],
  },
  beast: {
    hindi: ['hindi energy gym workout songs', 'hindi high energy anthem songs'],
    english: ['english workout energy rock pop', 'english intense gym anthem hits'],
  },
  nostalgia: {
    hindi: ['classic hindi evergreen nostalgia songs', 'hindi 2000s melodious hits'],
    english: ['classic english evergreen pop hits', 'english 2000s feel good pop'],
  },
  retro: {
    hindi: ['kishore kumar evergreen hits', 'mohammed rafi lata mangeshkar golden classics'],
    english: ['classic 70s 80s golden oldies hits', 'timeless retro english love songs'],
  },
};

const KNOWN_ENGLISH_ARTIST_RX =
  /\b(ed\s*sheeran|coldplay|weeknd|eminem|imagine\s*dragons|dua\s*lipa|kanye|joji|jvke|post\s*malone|einaudi|onerepublic|bruno\s*mars|passenger|lewis\s*capaldi|stephen\s*sanchez|ruth\s*b|taylor\s*swift|shawn\s*mendes|charlie\s*puth|billie\s*eilish|adele|maroon\s*5|linkin\s*park|the\s*chainsmokers|alan\s*walker|justin\s*bieber|ariana\s*grande|selena\s*gomez|harry\s*styles|one\s*direction|lauv|alec\s*benjamin)\b/i;

export interface WorldTasteQuerySpec {
  query: string;
  lang: 'Hindi' | 'English';
  label: string;
}

/**
 * Builds diversified clean Hindi + English global search queries based on the user's
 * learned moods and favorite artists (including any artist searched globally).
 */
export function buildWorldTasteSearchQueries(
  profile: MusicTasteProfile,
  variant = 0
): WorldTasteQuerySpec[] {
  const summary = summarizeTasteProfile(profile);
  const topMood: MoodId = summary.topMoods[0] || 'romantic';
  const secondaryMood: MoodId = summary.topMoods[1] || topMood;
  const moodSpecPrimary = WORLD_MOOD_QUERIES[topMood] || WORLD_MOOD_QUERIES.romantic;
  const moodSpecSecondary = WORLD_MOOD_QUERIES[secondaryMood] || WORLD_MOOD_QUERIES.calm;

  const hIdx = variant % moodSpecPrimary.hindi.length;
  const eIdx = variant % moodSpecSecondary.english.length;

  const specs: WorldTasteQuerySpec[] = [];
  const cleanTopArtists = summary.topArtists.filter((a) => isCleanNonVulgarText(a));
  const englishArtist = cleanTopArtists.find((a) => KNOWN_ENGLISH_ARTIST_RX.test(a));
  const hindiArtist = cleanTopArtists.find((a) => !KNOWN_ENGLISH_ARTIST_RX.test(a));

  if (variant > 0 && cleanTopArtists.length > 0) {
    specs.push({
      query: hindiArtist ? `${hindiArtist} hit songs` : moodSpecPrimary.hindi[(hIdx + 1) % moodSpecPrimary.hindi.length],
      lang: 'Hindi',
      label: hindiArtist || 'Hindi World Mix',
    });
    specs.push({
      query: englishArtist ? `${englishArtist} top songs` : moodSpecSecondary.english[(eIdx + 1) % moodSpecSecondary.english.length],
      lang: 'English',
      label: englishArtist || 'English World Mix',
    });
  } else {
    specs.push({
      query: hindiArtist && topMood === 'romantic' && variant === 0
        ? `${hindiArtist} romantic hindi songs`
        : moodSpecPrimary.hindi[hIdx],
      lang: 'Hindi',
      label: hindiArtist || 'Hindi Global Mix',
    });
    specs.push({
      query: englishArtist
        ? `${englishArtist} best songs`
        : moodSpecSecondary.english[eIdx],
      lang: 'English',
      label: englishArtist || 'English Global Mix',
    });
    if (cleanTopArtists[0] && specs.every((s) => !s.query.toLowerCase().includes(cleanTopArtists[0].toLowerCase()))) {
      const firstIsEn = KNOWN_ENGLISH_ARTIST_RX.test(cleanTopArtists[0]);
      specs.push({
        query: `${cleanTopArtists[0]} best songs`,
        lang: firstIsEn ? 'English' : 'Hindi',
        label: cleanTopArtists[0],
      });
    }
  }

  return specs;
}

/**
 * Interleaves clean global Hindi & English search hits with learned world history and
 * local fallback tracks so the Taste Mix plays any global clean Hindi/English song.
 */
export function mergeWorldAndLocalTasteTracks(
  hindiTracks: QueueSong[],
  englishTracks: QueueSong[],
  localFallback: QueueSong[],
  profile: MusicTasteProfile,
  limit = 12
): QueueSong[] {
  const skipPenaltyIds = new Set(
    (profile.events || []).filter((e) => e.weight < 0).map((e) => e.id)
  );
  const recentKeys = new Set(
    (profile.events || [])
      .slice(0, 2)
      .map((e) => `${(e.title || '').toLowerCase().replace(/[^a-z0-9]+/g, '')}`)
  );

  const seenTitleArtist = new Set<string>();
  const out: QueueSong[] = [];

  const tryPush = (song: QueueSong | undefined): boolean => {
    if (!song || !song.title || !isCleanSong(song) || skipPenaltyIds.has(song.id)) return false;
    const normTitle = song.title
      .toLowerCase()
      .replace(/\([^)]*\)|\[[^\]]*\]/g, ' ')
      .split(/\s[-–—|]\s/)[0]
      .replace(/[^a-z0-9]+/g, '');
    const normArtist = (song.artist || '').toLowerCase().split(/[,&]/)[0].replace(/[^a-z0-9]+/g, '');
    const key = normTitle.length >= 4 ? normTitle : `${normTitle}::${normArtist}`;
    if (!normTitle || seenTitleArtist.has(key)) return false;
    seenTitleArtist.add(key);
    out.push(song);
    return true;
  };

  const cleanHindi = hindiTracks.filter(
    (s) => isCleanSong(s) && !recentKeys.has(s.title.toLowerCase().replace(/[^a-z0-9]+/g, ''))
  );
  const cleanEnglish = englishTracks.filter(
    (s) => isCleanSong(s) && !recentKeys.has(s.title.toLowerCase().replace(/[^a-z0-9]+/g, ''))
  );

  // Balance global Hindi & English songs cleanly up front (H1, E1, H2, E2, ...)
  const maxPairs = Math.max(cleanHindi.length, cleanEnglish.length);
  for (let i = 0; i < maxPairs && out.length < limit; i++) {
    if (cleanHindi[i]) tryPush(cleanHindi[i]);
    if (out.length < limit && cleanEnglish[i]) tryPush(cleanEnglish[i]);
  }

  // Fill any remainder cleanly with hindi/english overflow, then local taste matches
  [...hindiTracks, ...englishTracks, ...localFallback].forEach((s) => {
    if (out.length < limit) tryPush(s);
  });

  return out.slice(0, limit);
}
