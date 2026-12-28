import {
  EMPTY_TASTE_PROFILE,
  isCleanSong,
  type LoopMode,
  type MusicTasteProfile,
  type QueueSong,
  type UserPersonalPlaylist,
} from '@/lib/musicTaste';

export interface SyncedBunkSgpa {
  totalClasses: number;
  attendedClasses: number;
  mt1Score: number;
  mt2Score: number;
  taScore: number;
  endSemScore: number;
}

export type SyncedThemeMode = 'auto' | 'death_note' | 'sakura_pink' | 'l_sapphire' | 'kira_gold' | 'neon_emerald';

export interface SyncedChatMessageSummary {
  role: 'user' | 'assistant';
  content: string;
  attachmentLabel?: string;
}

export interface SyncedChatSessionSummary {
  id: string;
  title: string;
  createdAt: string;
  messages: SyncedChatMessageSummary[];
}

export interface StudentPrefsTimestamps {
  playlists: number;
  liked: number;
  taste: number;
  settings: number;
  papers: number;
  bunk: number;
  theme: number;
  chat: number;
}

export interface StudentSyncedPrefs {
  userPlaylists: UserPersonalPlaylist[];
  deletedPlaylistIds: string[];
  likedSongs: QueueSong[];
  tasteProfile: MusicTasteProfile;
  loopMode: LoopMode;
  isShuffleOn: boolean;
  playPeakMode: boolean;
  upNextQueue: QueueSong[];
  userThemeMode: SyncedThemeMode;
  revisedPapersMap: Record<string, boolean>;
  bunkSgpa: SyncedBunkSgpa;
  chatSessions: SyncedChatSessionSummary[];
  musicSpotlightSeen: boolean;
  sectionTimestamps: StudentPrefsTimestamps;
  updatedAtMs: number;
}

export const DEFAULT_SYNCED_BUNK_SGPA: SyncedBunkSgpa = {
  totalClasses: 40,
  attendedClasses: 32,
  mt1Score: 12,
  mt2Score: 12,
  taScore: 26,
  endSemScore: 30,
};

export function createEmptyStudentPrefs(): StudentSyncedPrefs {
  return {
    userPlaylists: [],
    deletedPlaylistIds: [],
    likedSongs: [],
    tasteProfile: { ...EMPTY_TASTE_PROFILE },
    loopMode: 'off',
    isShuffleOn: false,
    playPeakMode: false,
    upNextQueue: [],
    userThemeMode: 'auto',
    revisedPapersMap: {},
    bunkSgpa: { ...DEFAULT_SYNCED_BUNK_SGPA },
    chatSessions: [],
    musicSpotlightSeen: false,
    sectionTimestamps: {
      playlists: 0,
      liked: 0,
      taste: 0,
      settings: 0,
      papers: 0,
      bunk: 0,
      theme: 0,
      chat: 0,
    },
    updatedAtMs: 0,
  };
}

export function normalizeSyncAdmissionNo(raw?: string | null): string {
  const cleaned = String(raw || '')
    .toUpperCase()
    .trim()
    .replace(/[^A-Z0-9_-]/g, '');
  if (!cleaned || cleaned === 'GUEST' || cleaned.length < 4 || cleaned.length > 32) {
    return '';
  }
  return cleaned;
}

function compactQueueSong(s: QueueSong): QueueSong {
  return {
    id: String(s.id || '').slice(0, 80),
    ...(s.moodId ? { moodId: s.moodId } : {}),
    ...(s.moodName ? { moodName: String(s.moodName).slice(0, 48) } : {}),
    ...(s.moodIcon ? { moodIcon: String(s.moodIcon).slice(0, 8) } : {}),
    title: String(s.title || '').slice(0, 120),
    artist: String(s.artist || '').slice(0, 120),
    sourceInfo: String(s.sourceInfo || '').slice(0, 120),
    industry: s.industry === 'Bollywood' || s.industry === 'Hindi Singles' || s.industry === 'English Famous'
      ? s.industry
      : 'Hindi Singles',
    ...(s.tag ? { tag: String(s.tag).slice(0, 32) } : {}),
    query: String(s.query || `${s.title || ''} ${s.artist || ''}`).slice(0, 160),
    ...(s.artworkUrl ? { artworkUrl: String(s.artworkUrl).slice(0, 320) } : {}),
    ...(typeof s.durationSec === 'number' && Number.isFinite(s.durationSec) ? { durationSec: s.durationSec } : {}),
  };
}

export function sanitizeStudentPrefs(raw: unknown): StudentSyncedPrefs {
  const base = createEmptyStudentPrefs();
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Record<string, unknown>;

  const playlists: UserPersonalPlaylist[] = Array.isArray(obj.userPlaylists)
    ? obj.userPlaylists
        .slice(0, 30)
        .filter((p): p is UserPersonalPlaylist => Boolean(p && typeof p === 'object' && typeof (p as UserPersonalPlaylist).id === 'string'))
        .map((p) => ({
          id: String(p.id).slice(0, 64),
          name: String(p.name || 'My Playlist').trim().slice(0, 64) || 'My Playlist',
          songs: Array.isArray(p.songs) ? p.songs.filter(isCleanSong).slice(0, 80).map(compactQueueSong) : [],
          ...(p.updatedAt ? { updatedAt: String(p.updatedAt).slice(0, 40) } : {}),
        }))
    : [];

  const deletedPlaylistIds = Array.isArray(obj.deletedPlaylistIds)
    ? Array.from(new Set(obj.deletedPlaylistIds.map((x) => String(x || '').slice(0, 64)).filter(Boolean))).slice(-40)
    : [];

  const likedSongs: QueueSong[] = Array.isArray(obj.likedSongs)
    ? obj.likedSongs.filter(isCleanSong).slice(0, 120).map(compactQueueSong)
    : [];

  const upNextQueue: QueueSong[] = Array.isArray(obj.upNextQueue)
    ? obj.upNextQueue.filter(isCleanSong).slice(0, 20).map(compactQueueSong)
    : [];

  const rawTaste = obj.tasteProfile as Partial<MusicTasteProfile> | undefined;
  const tasteProfile: MusicTasteProfile = rawTaste && Array.isArray(rawTaste.events)
    ? {
        events: rawTaste.events
          .filter((ev) => ev && typeof ev.title === 'string' && isCleanSong(ev))
          .slice(0, 40)
          .map((ev) => ({
            id: String(ev.id || '').slice(0, 80),
            title: String(ev.title || '').slice(0, 100),
            artist: String(ev.artist || '').slice(0, 100),
            ...(ev.industry ? { industry: ev.industry } : {}),
            ...(ev.moodId ? { moodId: ev.moodId } : {}),
            ...(ev.query ? { query: String(ev.query).slice(0, 140) } : {}),
            weight: Number(ev.weight) || 1,
            ts: Number(ev.ts) || Date.now(),
          })),
        moodScores: rawTaste.moodScores && typeof rawTaste.moodScores === 'object' ? rawTaste.moodScores : {},
        industryScores: rawTaste.industryScores && typeof rawTaste.industryScores === 'object' ? rawTaste.industryScores : {},
        artistScores: rawTaste.artistScores && typeof rawTaste.artistScores === 'object' ? rawTaste.artistScores : {},
        updatedAt: typeof rawTaste.updatedAt === 'string' ? rawTaste.updatedAt.slice(0, 40) : undefined,
      }
    : { ...EMPTY_TASTE_PROFILE };

  const loopMode: LoopMode = obj.loopMode === 'all' || obj.loopMode === 'one' || obj.loopMode === 'off' ? obj.loopMode : 'off';
  const isShuffleOn = Boolean(obj.isShuffleOn);
  const playPeakMode = Boolean(obj.playPeakMode);
  const userThemeMode: SyncedThemeMode =
    obj.userThemeMode === 'death_note' ||
    obj.userThemeMode === 'sakura_pink' ||
    obj.userThemeMode === 'l_sapphire' ||
    obj.userThemeMode === 'kira_gold' ||
    obj.userThemeMode === 'neon_emerald'
      ? obj.userThemeMode
      : 'auto';

  const revisedPapersMap: Record<string, boolean> = {};
  if (obj.revisedPapersMap && typeof obj.revisedPapersMap === 'object') {
    for (const [k, v] of Object.entries(obj.revisedPapersMap as Record<string, unknown>).slice(0, 40)) {
      if (typeof v === 'boolean' && v) revisedPapersMap[k.slice(0, 48)] = true;
    }
  }

  const rawBunk = obj.bunkSgpa as Partial<SyncedBunkSgpa> | undefined;
  const num = (val: unknown, fallback: number, min: number, max: number) =>
    typeof val === 'number' && Number.isFinite(val) ? Math.min(max, Math.max(min, val)) : fallback;
  const bunkSgpa: SyncedBunkSgpa = {
    totalClasses: num(rawBunk?.totalClasses, DEFAULT_SYNCED_BUNK_SGPA.totalClasses, 0, 500),
    attendedClasses: num(rawBunk?.attendedClasses, DEFAULT_SYNCED_BUNK_SGPA.attendedClasses, 0, 500),
    mt1Score: num(rawBunk?.mt1Score, DEFAULT_SYNCED_BUNK_SGPA.mt1Score, 0, 30),
    mt2Score: num(rawBunk?.mt2Score, DEFAULT_SYNCED_BUNK_SGPA.mt2Score, 0, 30),
    taScore: num(rawBunk?.taScore, DEFAULT_SYNCED_BUNK_SGPA.taScore, 0, 50),
    endSemScore: num(rawBunk?.endSemScore, DEFAULT_SYNCED_BUNK_SGPA.endSemScore, 0, 70),
  };

  const chatSessions: SyncedChatSessionSummary[] = Array.isArray(obj.chatSessions)
    ? obj.chatSessions
        .slice(0, 4)
        .filter((s): s is SyncedChatSessionSummary => Boolean(s && typeof s === 'object' && typeof (s as SyncedChatSessionSummary).id === 'string'))
        .map((s) => ({
          id: String(s.id).slice(0, 64),
          title: String(s.title || 'Chat').slice(0, 48),
          createdAt: String(s.createdAt || 'Today').slice(0, 32),
          messages: Array.isArray(s.messages)
            ? s.messages
                .slice(-14)
                .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
                .map((m) => ({
                  role: m.role,
                  content: String(m.content).slice(0, 700),
                  ...(m.attachmentLabel ? { attachmentLabel: String(m.attachmentLabel).slice(0, 80) } : {}),
                }))
            : [],
        }))
    : [];

  const rawTs = (obj.sectionTimestamps || {}) as Partial<StudentPrefsTimestamps>;
  const tsVal = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) && x > 0 ? x : 0);
  const sectionTimestamps: StudentPrefsTimestamps = {
    playlists: tsVal(rawTs.playlists),
    liked: tsVal(rawTs.liked),
    taste: tsVal(rawTs.taste),
    settings: tsVal(rawTs.settings),
    papers: tsVal(rawTs.papers),
    bunk: tsVal(rawTs.bunk),
    theme: tsVal(rawTs.theme),
    chat: tsVal(rawTs.chat),
  };

  return {
    userPlaylists: playlists,
    deletedPlaylistIds,
    likedSongs,
    tasteProfile,
    loopMode,
    isShuffleOn,
    playPeakMode,
    upNextQueue,
    userThemeMode,
    revisedPapersMap,
    bunkSgpa,
    chatSessions,
    musicSpotlightSeen: Boolean(obj.musicSpotlightSeen),
    sectionTimestamps,
    updatedAtMs: tsVal(obj.updatedAtMs) || Math.max(...Object.values(sectionTimestamps), 0),
  };
}

function getPlaylistTs(pl: UserPersonalPlaylist, fallbackTs: number): number {
  const parsed = pl.updatedAt ? Date.parse(pl.updatedAt) : NaN;
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallbackTs;
}

function isUntouchedDefaultPlaylist(pl: UserPersonalPlaylist): boolean {
  return (
    pl.id === 'pl-default' &&
    pl.songs.length === 0 &&
    !pl.updatedAt &&
    (pl.name === 'My Playlist' || pl.name.endsWith("'s Favorites"))
  );
}

/** Merges local & remote student preferences cleanly per playlist ID & activity domain across Phone & Laptop. */
export function mergeStudentPrefs(localRaw: StudentSyncedPrefs, remoteRaw: StudentSyncedPrefs): StudentSyncedPrefs {
  const local = sanitizeStudentPrefs(localRaw);
  const remote = sanitizeStudentPrefs(remoteRaw);

  const lTs = local.sectionTimestamps;
  const rTs = remote.sectionTimestamps;

  const deletedSet = new Set([...local.deletedPlaylistIds, ...remote.deletedPlaylistIds]);
  const playlistById = new Map<string, { pl: UserPersonalPlaylist; ts: number }>();

  const considerPlaylist = (pl: UserPersonalPlaylist, fallbackTs: number) => {
    if (deletedSet.has(pl.id)) return;
    const plTs = getPlaylistTs(pl, fallbackTs);
    const existing = playlistById.get(pl.id);
    if (!existing) {
      playlistById.set(pl.id, { pl, ts: plTs });
      return;
    }
    if (isUntouchedDefaultPlaylist(existing.pl) && !isUntouchedDefaultPlaylist(pl)) {
      playlistById.set(pl.id, { pl, ts: plTs });
      return;
    }
    if (!isUntouchedDefaultPlaylist(existing.pl) && isUntouchedDefaultPlaylist(pl)) {
      return;
    }
    if (plTs > existing.ts || (plTs === existing.ts && pl.songs.length > existing.pl.songs.length)) {
      playlistById.set(pl.id, { pl, ts: plTs });
    }
  };

  if (lTs.playlists >= rTs.playlists) {
    local.userPlaylists.forEach((pl) => considerPlaylist(pl, lTs.playlists));
    remote.userPlaylists.forEach((pl) => considerPlaylist(pl, rTs.playlists));
  } else {
    remote.userPlaylists.forEach((pl) => considerPlaylist(pl, rTs.playlists));
    local.userPlaylists.forEach((pl) => considerPlaylist(pl, lTs.playlists));
  }
  const userPlaylists = Array.from(playlistById.values()).map((x) => x.pl).slice(0, 30);

  const likedSongs =
    lTs.liked > rTs.liked
      ? local.likedSongs
      : rTs.liked > lTs.liked
      ? remote.likedSongs
      : (() => {
          const m = new Map<string, QueueSong>();
          [...remote.likedSongs, ...local.likedSongs].forEach((s) => m.set(s.id, s));
          return Array.from(m.values()).slice(0, 120);
        })();

  const useLocalTaste =
    lTs.taste > rTs.taste ||
    (lTs.taste === rTs.taste && local.tasteProfile.events.length >= remote.tasteProfile.events.length);
  const tasteProfile = useLocalTaste ? local.tasteProfile : remote.tasteProfile;

  const useLocalSettings = lTs.settings >= rTs.settings;
  const loopMode = useLocalSettings ? local.loopMode : remote.loopMode;
  const isShuffleOn = useLocalSettings ? local.isShuffleOn : remote.isShuffleOn;
  const playPeakMode = useLocalSettings ? local.playPeakMode : remote.playPeakMode;
  const upNextQueue = useLocalSettings ? local.upNextQueue : remote.upNextQueue;
  const musicSpotlightSeen = Boolean(local.musicSpotlightSeen || remote.musicSpotlightSeen);

  const userThemeMode = lTs.theme >= rTs.theme ? local.userThemeMode : remote.userThemeMode;
  const revisedPapersMap = lTs.papers >= rTs.papers ? local.revisedPapersMap : remote.revisedPapersMap;
  const bunkSgpa = lTs.bunk >= rTs.bunk ? local.bunkSgpa : remote.bunkSgpa;

  // Merge recent AI chat sessions keeping fresher/richer conversations across devices
  const chatMap = new Map<string, SyncedChatSessionSummary>();
  const orderedChats =
    lTs.chat >= rTs.chat
      ? [...local.chatSessions, ...remote.chatSessions]
      : [...remote.chatSessions, ...local.chatSessions];
  for (const s of orderedChats) {
    const prev = chatMap.get(s.id);
    if (!prev || s.messages.length > prev.messages.length) {
      chatMap.set(s.id, s);
    }
  }
  const chatSessions = Array.from(chatMap.values()).slice(0, 4);

  const sectionTimestamps: StudentPrefsTimestamps = {
    playlists: Math.max(lTs.playlists, rTs.playlists),
    liked: Math.max(lTs.liked, rTs.liked),
    taste: Math.max(lTs.taste, rTs.taste),
    settings: Math.max(lTs.settings, rTs.settings),
    papers: Math.max(lTs.papers, rTs.papers),
    bunk: Math.max(lTs.bunk, rTs.bunk),
    theme: Math.max(lTs.theme, rTs.theme),
    chat: Math.max(lTs.chat, rTs.chat),
  };

  return {
    userPlaylists,
    deletedPlaylistIds: Array.from(deletedSet).slice(-40),
    likedSongs,
    tasteProfile,
    loopMode,
    isShuffleOn,
    playPeakMode,
    upNextQueue,
    userThemeMode,
    revisedPapersMap,
    bunkSgpa,
    chatSessions,
    musicSpotlightSeen,
    sectionTimestamps,
    updatedAtMs: Math.max(local.updatedAtMs, remote.updatedAtMs, ...Object.values(sectionTimestamps)),
  };
}
