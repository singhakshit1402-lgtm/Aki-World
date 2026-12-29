'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { closeNavLayer, useNavBackLayer } from '@/lib/navStack';
import {
  buildTasteMatchedSongs,
  buildWorldTasteSearchQueries,
  EMPTY_TASTE_PROFILE,
  isCleanSong,
  mergeWorldAndLocalTasteTracks,
  summarizeTasteProfile,
  type LoopMode,
  type MoodId,
  type MusicTasteProfile,
  type PlaylistSong,
  type QueueSong,
  type SongIndustry,
  type UserPersonalPlaylist,
} from '@/lib/musicTaste';
import {
  buildOfflineInterPlaylistQueue,
  buildTasteMixQueue,
  getAllCleanCatalogSongs,
  resolveChatSongCommand,
  shuffleTracks,
  STUDENT_MOOD_PLAYLISTS,
  type ChatSongCommandResult,
  type MoodPlaylist,
} from '@/lib/musicCatalog';
import {
  buildDeviceDownloadSongPath,
  persistSongMeta,
  toLiteCdnAudioUrl,
} from '@/lib/offlineMedia';

export {
  STUDENT_MOOD_PLAYLISTS,
  buildOfflineInterPlaylistQueue,
  buildTasteMixQueue,
  getAllCleanCatalogSongs,
  resolveChatSongCommand,
  shuffleTracks,
  type ChatSongCommandResult,
  type LoopMode,
  type MoodId,
  type MoodPlaylist,
  type MusicTasteProfile,
  type PlaylistSong,
  type QueueSong,
  type SongIndustry,
  type UserPersonalPlaylist,
};

export interface PlayingTrackInfo {
  song: QueueSong;
  previewUrl?: string;
  youtubeVideoId?: string;
  artworkUrl?: string;
  trackName: string;
  artistName: string;
  collectionName?: string;
  durationSec?: number;
  peakStartSec?: number;
  clipDurationSec?: number;
  sourceProvider?: 'jiosaavn' | 'youtube' | 'itunes';
}

function getSpotifySearchUrl(query: string): string {
  return `https://open.spotify.com/search/${encodeURIComponent(query)}`;
}

function getYouTubeSearchUrl(query: string): string {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
}

function formatClockTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const s = Math.floor(sec);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function getSpotifyGreeting(): string {
  const hr = new Date().getHours();
  if (hr < 12) return 'Good morning';
  if (hr < 17) return 'Good afternoon';
  return 'Good evening';
}

const PLAYLIST_COVER_GRADIENTS = [
  'from-rose-600 via-fuchsia-700 to-indigo-900',
  'from-emerald-500 via-teal-700 to-slate-900',
  'from-amber-500 via-orange-700 to-rose-950',
  'from-sky-500 via-blue-700 to-indigo-950',
  'from-purple-500 via-pink-600 to-rose-950',
];

interface LiveSearchResultItem {
  previewUrl?: string;
  youtubeVideoId?: string;
  artworkUrl?: string;
  trackName: string;
  artistName: string;
  collectionName?: string;
  durationSec?: number;
  peakStartSec?: number;
  clipDurationSec?: number;
  sourceProvider?: 'jiosaavn' | 'youtube' | 'itunes';
  releaseYear?: number;
}

interface LiveSearchSuggestion {
  id: string;
  label: string;
  sublabel: string;
  query: string;
  kind: 'song' | 'artist';
  artworkUrl?: string;
}

type StudioStageView =
  | { kind: 'home' }
  | { kind: 'search' }
  | { kind: 'liked' }
  | { kind: 'playlist'; playlistId: string }
  | { kind: 'mood'; moodId: MoodId };

export default function StudentMoodPlaylists({
  userName,
  onBackToOverview,
  playingTrack,
  isTrackPlaying,
  isTrackLoading,
  trackError,
  trackCurrentTime = 0,
  trackDuration = 220,
  trackVolume = 0.85,
  playPeakMode = false,
  loopMode = 'off',
  isShuffleOn = false,
  sleepTimerLabel,
  onCycleLoopMode,
  onToggleShuffle,
  onSetSleepTimer,
  onTogglePeakMode,
  onJumpToPeak,
  onPlaySongOnSite,
  onToggleTrackPlayPause,
  onNextTrack,
  onPrevTrack,
  onSeekTrack,
  onVolumeChange,
  userPlaylists = [],
  likedSongs = [],
  tasteProfile = EMPTY_TASTE_PROFILE,
  onCreatePlaylist,
  onRenamePlaylist,
  onDeletePlaylist,
  onToggleSongInPlaylist,
  onMovePlaylistSong,
  onClearPlaylist,
  onToggleLikeSong,
  onResetTasteProfile,
  upNextQueue = [],
  playingQueue = [],
  onEnqueueSong,
  onRemoveQueuedSong,
  onMoveQueuedSong,
  onClearUpNextQueue,
  onPlayQueuedItemNow,
  musicActionToast,
  attachmentsSlot,
  offlineCachedSongIds,
  onSyncMoodsOffline,
  offlineSyncStatus,
  onPlayOfflineInterMix,
}: {
  userName?: string;
  onBackToOverview?: () => void;
  playingTrack?: PlayingTrackInfo | null;
  isTrackPlaying?: boolean;
  isTrackLoading?: boolean;
  trackError?: string;
  trackCurrentTime?: number;
  trackDuration?: number;
  trackVolume?: number;
  playPeakMode?: boolean;
  loopMode?: LoopMode;
  isShuffleOn?: boolean;
  sleepTimerLabel?: string | null;
  onCycleLoopMode?: () => void;
  onToggleShuffle?: () => void;
  onSetSleepTimer?: (minutes: number | 'track_end' | 0) => void;
  onTogglePeakMode?: () => void;
  onJumpToPeak?: () => void;
  onPlaySongOnSite?: (
    song: QueueSong,
    queue?: QueueSong[],
    opts?: {
      allowExplicitUserRequest?: boolean;
      lockQueue?: boolean;
      queueLabel?: string;
      skipOfflineCache?: boolean;
      sourceOrigin?: 'search' | 'collection';
    }
  ) => void;
  onToggleTrackPlayPause?: () => void;
  onNextTrack?: () => void;
  onPrevTrack?: () => void;
  onSeekTrack?: (sec: number) => void;
  onVolumeChange?: (vol: number) => void;
  userPlaylists?: UserPersonalPlaylist[];
  likedSongs?: QueueSong[];
  tasteProfile?: MusicTasteProfile;
  onCreatePlaylist?: (name: string) => UserPersonalPlaylist | null;
  onRenamePlaylist?: (playlistId: string, name: string) => void;
  onDeletePlaylist?: (playlistId: string) => void;
  onToggleSongInPlaylist?: (playlistId: string, song: QueueSong) => void;
  onMovePlaylistSong?: (playlistId: string, index: number, dir: 'up' | 'down') => void;
  onClearPlaylist?: (playlistId: string) => void;
  onToggleLikeSong?: (song: QueueSong) => void;
  onResetTasteProfile?: () => void;
  upNextQueue?: QueueSong[];
  playingQueue?: QueueSong[];
  onEnqueueSong?: (song: QueueSong, position?: 'next' | 'last') => void;
  onRemoveQueuedSong?: (index: number) => void;
  onMoveQueuedSong?: (index: number, dir: 'up' | 'down') => void;
  onClearUpNextQueue?: () => void;
  onPlayQueuedItemNow?: (index: number) => void;
  musicActionToast?: string;
  attachmentsSlot?: React.ReactNode;
  offlineCachedSongIds?: Set<string>;
  onSyncMoodsOffline?: (songs?: QueueSong[]) => void;
  offlineSyncStatus?: string;
  onPlayOfflineInterMix?: () => void;
}) {
  const [stage, setStage] = useState<StudioStageView>({ kind: 'home' });
  const [libraryFilter, setLibraryFilter] = useState<'all' | 'playlists' | 'moods'>('all');
  const [isCreatingPlaylist, setIsCreatingPlaylist] = useState<boolean>(false);
  const [newPlaylistName, setNewPlaylistName] = useState<string>('');
  const [isRenamingPlaylist, setIsRenamingPlaylist] = useState<boolean>(false);
  const [renameDraft, setRenameDraft] = useState<string>('');
  const [playlistFilterText, setPlaylistFilterText] = useState<string>('');
  const [industryFilter, setIndustryFilter] = useState<'ALL' | SongIndustry>('ALL');
  const [liveWebQuery, setLiveWebQuery] = useState<string>('');
  const [liveWebResults, setLiveWebResults] = useState<QueueSong[]>([]);
  const [liveSuggestions, setLiveSuggestions] = useState<LiveSearchSuggestion[]>([]);
  const [isSearchingWeb, setIsSearchingWeb] = useState<boolean>(false);
  const [isSuggesting, setIsSuggesting] = useState<boolean>(false);
  const [liveWebError, setLiveWebError] = useState<string>('');
  const searchAbortRef = useRef<AbortController | null>(null);
  const suggestAbortRef = useRef<AbortController | null>(null);
  const suppressNextSuggestRef = useRef<boolean>(false);

  const [showQueuePanel, setShowQueuePanel] = useState<boolean>(false);
  const [showSleepMenu, setShowSleepMenu] = useState<boolean>(false);
  const [playlistPickerSongId, setPlaylistPickerSongId] = useState<string | null>(null);

  const returnToMusicHome = useCallback(() => {
    closeNavLayer('music:stage', () => setStage({ kind: 'home' }));
  }, []);

  const closeQueuePanel = useCallback(() => {
    closeNavLayer('music:queue', () => setShowQueuePanel(false));
  }, []);

  const closeSleepMenu = useCallback(() => {
    closeNavLayer('music:sleep', () => setShowSleepMenu(false));
  }, []);

  const closePlaylistPicker = useCallback(() => {
    closeNavLayer('music:playlist-picker', () => setPlaylistPickerSongId(null));
  }, []);

  // Step-by-step Back: close popovers/sheets first, then sub-stage -> Music Home -> Portal Home
  useNavBackLayer(stage.kind !== 'home', 'music:stage', () => setStage({ kind: 'home' }), 'subview');
  useNavBackLayer(showQueuePanel, 'music:queue', () => setShowQueuePanel(false), 'overlay');
  useNavBackLayer(showSleepMenu, 'music:sleep', () => setShowSleepMenu(false), 'overlay');
  useNavBackLayer(Boolean(playlistPickerSongId), 'music:playlist-picker', () => setPlaylistPickerSongId(null), 'overlay');
  const [worldTasteSongs, setWorldTasteSongs] = useState<QueueSong[]>([]);
  const [isLoadingWorldTaste, setIsLoadingWorldTaste] = useState<boolean>(false);
  const [worldTasteNonce, setWorldTasteNonce] = useState<number>(0);
  const worldTasteCacheRef = useRef<Record<string, QueueSong[]>>({});
  const worldTasteAbortRef = useRef<AbortController | null>(null);
  const tasteProfileRef = useRef(tasteProfile);
  tasteProfileRef.current = tasteProfile;
  const searchResultsCacheRef = useRef<Record<string, QueueSong[]>>({});
  const suggestResultsCacheRef = useRef<Record<string, LiveSearchSuggestion[]>>({});

  const triggerDeviceSongDownload = (song: QueueSong) => {
    if (typeof document === 'undefined') return;
    const dlUrl = buildDeviceDownloadSongPath(song);
    const a = document.createElement('a');
    a.href = dlUrl;
    a.download = `${song.title} - ${song.artist}.m4a`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const firstName = userName?.split(' ')[0] || 'Guest';
  const likedIdsSet = useMemo(() => new Set(likedSongs.map((s) => s.id)), [likedSongs]);
  const allCleanCatalog = useMemo(() => getAllCleanCatalogSongs(), []);
  const tasteSummary = useMemo(() => summarizeTasteProfile(tasteProfile), [tasteProfile]);
  const localTasteRecommended = useMemo(
    () => buildTasteMatchedSongs(tasteProfile, allCleanCatalog, new Set(), 12),
    [tasteProfile, allCleanCatalog]
  );

  const tasteSignature = useMemo(() => {
    if (!tasteSummary.hasLearnedTaste) return 'locked';
    return `${tasteSummary.topMoods.slice(0, 3).join(',')}::${tasteSummary.topArtists.slice(0, 3).join(',')}`;
  }, [tasteSummary.hasLearnedTaste, tasteSummary.topMoods, tasteSummary.topArtists]);

  useEffect(() => {
    if (!tasteSummary.hasLearnedTaste) {
      setWorldTasteSongs([]);
      setIsLoadingWorldTaste(false);
      return;
    }

    const cacheKey = `${tasteSignature}::v${worldTasteNonce}`;
    if (worldTasteCacheRef.current[cacheKey]?.length) {
      setWorldTasteSongs(worldTasteCacheRef.current[cacheKey]);
      return;
    }

    if (worldTasteNonce === 0 && typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('ika_world_taste_cache_v1');
        if (saved) {
          const parsed = JSON.parse(saved) as { signature?: string; savedAtMs?: number; songs?: QueueSong[] };
          const fresh = !parsed.savedAtMs || Date.now() - parsed.savedAtMs < 12 * 60 * 60 * 1000;
          if (fresh && parsed?.signature === tasteSignature && Array.isArray(parsed.songs) && parsed.songs.length > 0) {
            const cleanCached = parsed.songs.filter((s) => isCleanSong(s));
            if (cleanCached.length > 0) {
              worldTasteCacheRef.current[cacheKey] = cleanCached;
              setWorldTasteSongs(cleanCached);
              return;
            }
          }
        }
      } catch {}
    }

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      return;
    }

    if (worldTasteAbortRef.current) worldTasteAbortRef.current.abort();
    const controller = new AbortController();
    worldTasteAbortRef.current = controller;

    const activeProfile = tasteProfileRef.current;
    const specs = buildWorldTasteSearchQueries(activeProfile, worldTasteNonce);
    setIsLoadingWorldTaste(true);

    void (async () => {
      try {
        const responses = await Promise.allSettled(
          specs.map(async (spec) => {
            // Strictly omit userRequested=1 so only 100% clean, non-vulgar Hindi/English world tracks are returned
            const res = await fetch(`/api/song-preview?mode=search&q=${encodeURIComponent(spec.query)}`, {
              signal: controller.signal,
            });
            const data = (await res.json()) as { ok?: boolean; results?: LiveSearchResultItem[] };
            if (!res.ok || !Array.isArray(data.results)) return { spec, items: [] as QueueSong[] };
            const items: QueueSong[] = data.results
              .map((r, idx): QueueSong => {
                const trackName = (r.trackName || '').trim();
                const artistName = (r.artistName || 'World Stream').trim();
                const slug = trackName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 22) || `track-${idx}`;
                const songId = `world-${spec.lang.toLowerCase()}-${slug}-${artistName.toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 8)}`;
                if (r.previewUrl || r.youtubeVideoId) {
                  persistSongMeta(songId, {
                    previewUrl: toLiteCdnAudioUrl(r.previewUrl),
                    youtubeVideoId: r.youtubeVideoId,
                    artworkUrl: r.artworkUrl,
                    trackName,
                    artistName,
                    collectionName: r.collectionName,
                    durationSec: r.durationSec,
                    peakStartSec: r.peakStartSec,
                    clipDurationSec: r.clipDurationSec,
                    sourceProvider: r.sourceProvider || 'jiosaavn',
                  });
                }
                return {
                  id: songId,
                  title: trackName,
                  artist: artistName,
                  sourceInfo: [r.releaseYear ? String(r.releaseYear) : '', r.collectionName || `${spec.lang} Global Mix`].filter(Boolean).join(' • '),
                  industry: spec.lang === 'English' ? 'English Famous' : 'Hindi Singles',
                  tag: `${spec.lang} World`,
                  query: `${trackName} ${artistName}`.trim(),
                  artworkUrl: r.artworkUrl,
                  durationSec: r.durationSec,
                  moodName: `${spec.lang} World Mix`,
                  moodIcon: '🌍',
                };
              })
              .filter((s) => Boolean(s.title) && isCleanSong(s));
            return { spec, items };
          })
        );

        if (controller.signal.aborted) return;

        const hindiBucket: QueueSong[] = [];
        const englishBucket: QueueSong[] = [];
        responses.forEach((r) => {
          if (r.status === 'fulfilled') {
            if (r.value.spec.lang === 'English') englishBucket.push(...r.value.items);
            else hindiBucket.push(...r.value.items);
          }
        });

        // Include any clean non-catalog global tracks the user previously searched/played in taste history
        const historyGlobalClean: QueueSong[] = (tasteProfile.events || [])
          .filter((ev) => ev.weight > 0 && ev.id && !allCleanCatalog.some((c) => c.id === ev.id))
          .map((ev) => ({
            id: ev.id,
            title: ev.title,
            artist: ev.artist,
            sourceInfo: 'Your Listening History • Global Mix',
            industry: (ev.industry === 'English Famous' || ev.industry === 'Bollywood' || ev.industry === 'Hindi Singles'
              ? ev.industry
              : 'Hindi Singles') as SongIndustry,
            tag: 'Replay',
            query: ev.query || `${ev.title} ${ev.artist}`.trim(),
            moodName: 'Your Vibe History',
            moodIcon: '✨',
          }))
          .filter((s) => isCleanSong(s));

        const merged = mergeWorldAndLocalTasteTracks(
          hindiBucket,
          englishBucket,
          [...historyGlobalClean, ...localTasteRecommended],
          tasteProfileRef.current,
          12
        );

        if (merged.length > 0) {
          worldTasteCacheRef.current[cacheKey] = merged;
          setWorldTasteSongs(merged);
          try {
            localStorage.setItem(
              'ika_world_taste_cache_v1',
              JSON.stringify({ signature: tasteSignature, savedAtMs: Date.now(), songs: merged })
            );
          } catch {}
        }
      } catch {
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingWorldTaste(false);
        }
      }
    })();

    return () => {
      controller.abort();
    };
  }, [tasteSignature, worldTasteNonce, tasteSummary.hasLearnedTaste, localTasteRecommended, allCleanCatalog]);

  const tasteRecommended = useMemo(() => {
    if (!tasteSummary.hasLearnedTaste) return [];
    if (worldTasteSongs.length > 0) return worldTasteSongs;
    return localTasteRecommended;
  }, [tasteSummary.hasLearnedTaste, worldTasteSongs, localTasteRecommended]);

  const activeUserPlaylist = useMemo(() => {
    if (stage.kind !== 'playlist') return null;
    return userPlaylists.find((p) => p.id === stage.playlistId) || null;
  }, [stage, userPlaylists]);

  const activeMood = useMemo(() => {
    if (stage.kind !== 'mood') return null;
    return STUDENT_MOOD_PLAYLISTS.find((m) => m.id === stage.moodId) || STUDENT_MOOD_PLAYLISTS[0];
  }, [stage]);

  // Built-in clean catalog matches during search
  const localSearchMatches = useMemo(() => {
    const q = liveWebQuery.trim().toLowerCase();
    if (!q) return [];
    return allCleanCatalog
      .filter(
        (s) =>
          s.title.toLowerCase().includes(q) ||
          s.artist.toLowerCase().includes(q) ||
          s.sourceInfo.toLowerCase().includes(q) ||
          (s.moodName || '').toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [liveWebQuery, allCleanCatalog]);

  const currentCollectionSongs = useMemo<QueueSong[]>(() => {
    const q = playlistFilterText.trim().toLowerCase();
    let list: QueueSong[] = [];
    if (stage.kind === 'liked') {
      list = likedSongs;
    } else if (stage.kind === 'playlist' && activeUserPlaylist) {
      list = activeUserPlaylist.songs;
    } else if (stage.kind === 'mood' && activeMood) {
      list = activeMood.songs
        .filter(isCleanSong)
        .map((s) => ({ ...s, moodId: activeMood.id, moodName: activeMood.name, moodIcon: activeMood.icon }));
    }

    return list.filter((s) => {
      if (stage.kind === 'mood' && industryFilter !== 'ALL' && s.industry !== industryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        s.artist.toLowerCase().includes(q) ||
        (s.sourceInfo || '').toLowerCase().includes(q)
      );
    });
  }, [stage, likedSongs, activeUserPlaylist, activeMood, playlistFilterText, industryFilter]);

  const runLiveWebSearch = async (queryOverride?: string, options?: { background?: boolean }) => {
    const clean = (queryOverride ?? liveWebQuery).trim();
    if (!clean) return;
    const cacheKey = clean.toLowerCase();
    if (searchResultsCacheRef.current[cacheKey]?.length) {
      setLiveWebResults(searchResultsCacheRef.current[cacheKey]);
      setLiveWebError('');
      return;
    }
    if (searchAbortRef.current) searchAbortRef.current.abort();
    const controller = new AbortController();
    searchAbortRef.current = controller;
    setIsSearchingWeb(true);
    setLiveWebError('');
    try {
      // Explicit user search honors requested song name while keeping website auto-picks/recommendations 100% clean
      const res = await fetch(`/api/song-preview?mode=search&userRequested=1&q=${encodeURIComponent(clean)}`, {
        signal: controller.signal,
      });
      const data = (await res.json()) as { ok?: boolean; error?: string; results?: LiveSearchResultItem[] };
      if (controller.signal.aborted) return;
      if (!res.ok || !Array.isArray(data.results) || data.results.length === 0) {
        if (!options?.background) {
          setLiveWebResults([]);
          setLiveWebError(data.error || `No playable stream matched "${clean}" — try exact song + artist name!`);
        }
        return;
      }
      const mapped: QueueSong[] = data.results.map((r, i) => {
        const songId = `web-${clean.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 18)}-${i}-${(r.trackName || '').toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 10)}`;
        if (r.previewUrl || r.youtubeVideoId) {
          persistSongMeta(songId, {
            previewUrl: toLiteCdnAudioUrl(r.previewUrl),
            youtubeVideoId: r.youtubeVideoId,
            artworkUrl: r.artworkUrl,
            trackName: r.trackName || clean,
            artistName: r.artistName || 'Web Stream',
            collectionName: r.collectionName,
            durationSec: r.durationSec,
            peakStartSec: r.peakStartSec,
            clipDurationSec: r.clipDurationSec,
            sourceProvider: r.sourceProvider || 'jiosaavn',
          });
        }
        return {
          id: songId,
          title: r.trackName || clean,
          artist: r.artistName || 'Web Stream',
          sourceInfo: [r.releaseYear ? String(r.releaseYear) : '', r.collectionName || 'Live Search • Zero Ads'].filter(Boolean).join(' • '),
          industry: 'Hindi Singles' as SongIndustry,
          tag: 'Live',
          query: `${r.trackName} ${r.artistName}`.trim(),
          artworkUrl: r.artworkUrl,
          durationSec: r.durationSec,
          moodName: 'Web Search',
          moodIcon: '🔍',
        };
      });
      searchResultsCacheRef.current[cacheKey] = mapped;
      setLiveWebResults(mapped);
    } catch (err) {
      if ((err as { name?: string })?.name === 'AbortError') return;
      if (!options?.background) {
        setLiveWebResults([]);
        setLiveWebError('Network error while searching live songs.');
      }
    } finally {
      if (!controller.signal.aborted) {
        setIsSearchingWeb(false);
      }
    }
  };

  // Spotify-style search-as-you-type autocomplete suggestions & auto live results (debounced + cached)
  useEffect(() => {
    const clean = liveWebQuery.trim();
    if (suggestAbortRef.current) suggestAbortRef.current.abort();
    if (suppressNextSuggestRef.current) {
      suppressNextSuggestRef.current = false;
      setLiveSuggestions([]);
      setIsSuggesting(false);
      return;
    }
    if (clean.length < 3) {
      if (searchAbortRef.current) searchAbortRef.current.abort();
      setLiveSuggestions([]);
      if (clean.length < 2) {
        setLiveWebResults([]);
        setLiveWebError('');
      }
      setIsSuggesting(false);
      return;
    }

    const suggestKey = clean.toLowerCase();
    const suggestTimer = window.setTimeout(async () => {
      if (suggestResultsCacheRef.current[suggestKey]) {
        setLiveSuggestions(suggestResultsCacheRef.current[suggestKey]);
        return;
      }
      const controller = new AbortController();
      suggestAbortRef.current = controller;
      setIsSuggesting(true);
      try {
        const res = await fetch(`/api/song-preview?mode=suggest&userRequested=1&q=${encodeURIComponent(clean)}`, {
          signal: controller.signal,
        });
        const data = (await res.json()) as { ok?: boolean; suggestions?: LiveSearchSuggestion[] };
        if (!controller.signal.aborted && data.ok && Array.isArray(data.suggestions)) {
          suggestResultsCacheRef.current[suggestKey] = data.suggestions;
          setLiveSuggestions(data.suggestions);
        }
      } catch {
      } finally {
        if (!controller.signal.aborted) setIsSuggesting(false);
      }
    }, 420);

    const searchTimer =
      stage.kind === 'search'
        ? window.setTimeout(() => {
            void runLiveWebSearch(clean, { background: true });
          }, 560)
        : undefined;

    return () => {
      window.clearTimeout(suggestTimer);
      if (searchTimer !== undefined) window.clearTimeout(searchTimer);
    };
  }, [liveWebQuery, stage.kind]);

  const triggerPlayOnSite = (
    song: QueueSong,
    customQueue?: QueueSong[],
    allowExplicitUserRequest = false,
    lockQueue = false,
    queueLabel?: string
  ) => {
    if (playingTrack?.song.id === song.id && onToggleTrackPlayPause) {
      onToggleTrackPlayPause();
      return;
    }
    const cleanRelated = tasteRecommended.filter((t) => t.id !== song.id && isCleanSong(t));
    const fallbackQueue = allowExplicitUserRequest
      ? [song, ...cleanRelated]
      : customQueue && customQueue.length > 0
      ? customQueue
      : cleanRelated.length > 0
      ? [song, ...cleanRelated]
      : [song];
    onPlaySongOnSite?.(
      song,
      fallbackQueue,
      {
        ...(allowExplicitUserRequest ? { allowExplicitUserRequest: true } : {}),
        ...(lockQueue ? { lockQueue: true } : {}),
        ...(queueLabel ? { queueLabel } : {}),
        sourceOrigin: allowExplicitUserRequest || stage.kind === 'search' ? 'search' : 'collection',
      }
    );
  };

  const handlePlayCollectionHero = (
    songs: QueueSong[],
    shuffleStart = false,
    queueLabel?: string,
    lockQueue = true
  ) => {
    if (songs.length === 0) return;
    const isOffline = typeof navigator !== 'undefined' && !navigator.onLine;
    const cachedSet = offlineCachedSongIds;
    const playableList =
      isOffline && cachedSet && cachedSet.size > 0
        ? songs.filter((s) => cachedSet.has(s.id))
        : songs;
    if (isOffline && playableList.length === 0 && onPlayOfflineInterMix) {
      onPlayOfflineInterMix();
      return;
    }
    const effective = playableList.length > 0 ? playableList : songs;
    const isPlayingFromThisCollection =
      playingTrack && effective.some((s) => s.id === playingTrack.song.id);
    if (!shuffleStart && isPlayingFromThisCollection && onToggleTrackPlayPause) {
      onToggleTrackPlayPause();
      return;
    }
    const queue = shuffleStart || isShuffleOn || isOffline ? shuffleTracks(effective) : effective;
    onPlaySongOnSite?.(queue[0], queue, { lockQueue, queueLabel });
  };

  const handleCreatePlaylistSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const label = newPlaylistName.trim() || `Playlist #${userPlaylists.length + 1}`;
    const created = onCreatePlaylist?.(label);
    setNewPlaylistName('');
    setIsCreatingPlaylist(false);
    if (created) {
      setStage({ kind: 'playlist', playlistId: created.id });
    }
  };

  const remainingPlaylistQueue = useMemo(() => {
    if (!playingTrack || playingQueue.length === 0) return playingQueue.slice(0, 8);
    const idx = playingQueue.findIndex((s) => s.id === playingTrack.song.id);
    if (idx < 0) return playingQueue.slice(0, 8);
    return playingQueue.slice(idx + 1, idx + 9);
  }, [playingTrack, playingQueue]);

  const repeatLabel =
    loopMode === 'one' ? '🔂 Repeat 1' : loopMode === 'all' ? '🔁 Repeat All' : '🔁 Repeat Off';

  // Renders the clean Spotify track table row for any list (Search results, Liked, Playlists, Moods, Taste Match)
  const renderSpotifyTrackRow = (
    song: QueueSong,
    idx: number,
    queueContext: QueueSong[],
    options?: { allowReorderPlaylistId?: string; allowExplicitUserRequest?: boolean }
  ) => {
    const isThisActive = playingTrack?.song.id === song.id;
    const isThisPlaying = isThisActive && Boolean(isTrackPlaying);
    const isThisLoading = isThisActive && Boolean(isTrackLoading);
    const isLiked = likedIdsSet.has(song.id);
    const isPickerOpen = playlistPickerSongId === song.id;

    return (
      <div
        key={`${song.id}-${idx}`}
        data-testid={idx === 0 ? 'first-song-actions' : undefined}
        onClick={() =>
          triggerPlayOnSite(
            song,
            queueContext,
            Boolean(options?.allowExplicitUserRequest),
            // Liked Songs & custom user playlists stay strictly inside themselves; Mood playlists can inter-mood shuffle!
            !options?.allowExplicitUserRequest && (stage.kind === 'liked' || stage.kind === 'playlist'),
            stage.kind === 'liked' ? 'Liked Songs' : stage.kind === 'playlist' ? activeUserPlaylist?.name : stage.kind === 'mood' ? activeMood?.name : undefined
          )
        }
        className={`group relative rounded-xl px-3 py-2.5 flex items-center justify-between gap-2.5 cursor-pointer transition border ${
          isThisActive
            ? 'bg-emerald-500/15 border-emerald-400/45 shadow-[0_0_20px_-6px_rgba(29,185,84,0.45)]'
            : 'bg-[#181818]/75 hover:bg-[#282828]/90 border-white/[0.06] hover:border-white/15'
        }`}
      >
        {/* Left: Track index/Equalizer + Art + Title/Artist */}
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div className="w-5 text-center flex-shrink-0">
            {isThisLoading ? (
              <span className="text-xs">⏳</span>
            ) : isThisPlaying ? (
              <span className="inline-flex items-end gap-0.5 h-3.5 justify-center">
                <span className="w-0.5 h-full bg-[#1DB954] rounded-full eq-bar-1" />
                <span className="w-0.5 h-full bg-[#1DB954] rounded-full eq-bar-2" />
                <span className="w-0.5 h-full bg-[#1DB954] rounded-full eq-bar-3" />
              </span>
            ) : (
              <>
                <span className="text-xs font-mono text-slate-400 group-hover:hidden">
                  {idx + 1}
                </span>
                <span className="text-xs text-white hidden group-hover:inline">▶</span>
              </>
            )}
          </div>

          <div
            className="w-10 h-10 rounded-lg bg-gradient-to-br from-zinc-800 to-zinc-900 border border-white/10 bg-cover bg-center flex items-center justify-center flex-shrink-0"
            style={song.artworkUrl ? { backgroundImage: `url(${song.artworkUrl})` } : undefined}
          >
            {!song.artworkUrl && <span className="text-sm">{song.moodIcon || '🎵'}</span>}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span
                className={`text-xs sm:text-sm font-bold truncate ${
                  isThisActive ? 'text-[#1DB954]' : 'text-white group-hover:text-emerald-200'
                }`}
              >
                {song.title}
              </span>
              {song.tag && (
                <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-white/10 text-slate-200 border border-white/10">
                  {song.tag}
                </span>
              )}
              {offlineCachedSongIds?.has(song.id) && (
                <span
                  title="Playable offline"
                  className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-200 border border-emerald-400/35"
                >
                  📴 Offline
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-400 truncate">
              {song.artist} {song.sourceInfo ? `• ${song.sourceInfo}` : ''}
            </p>
          </div>
        </div>

        {/* Right: Quick Spotify Actions (Heart, Queue, + Add to Unlimited Playlists, Reorder, External) */}
        <div
          className="flex items-center gap-1 flex-shrink-0"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => onToggleLikeSong?.(song)}
            title={isLiked ? 'Remove from Liked Songs' : 'Save to Liked Songs'}
            className={`w-7 h-7 rounded-full flex items-center justify-center text-xs transition cursor-pointer ${
              isLiked
                ? 'text-[#1DB954] bg-emerald-500/15 hover:bg-emerald-500/25'
                : 'text-slate-400 hover:text-white hover:bg-white/10'
            }`}
          >
            {isLiked ? '💚' : '🤍'}
          </button>

          <button
            type="button"
            onClick={() => onEnqueueSong?.(song, 'last')}
            title="Add to Up-Next Queue"
            className="px-2 py-1 rounded-lg bg-white/[0.06] hover:bg-sky-500/30 border border-white/10 text-[10px] font-bold text-slate-200 hover:text-white cursor-pointer transition"
          >
            +Q
          </button>

          {/* Add to ANY Playlist Popover */}
          <div className="relative">
            <button
              type="button"
              data-testid={`add-to-playlist-btn-${song.id}`}
              onClick={() => (isPickerOpen ? closePlaylistPicker() : setPlaylistPickerSongId(song.id))}
              title="Add to any playlist (or create new)"
              className={`px-2 py-1 rounded-lg border text-[10px] font-bold cursor-pointer transition ${
                isPickerOpen
                  ? 'bg-emerald-500 text-black border-emerald-400'
                  : 'bg-white/[0.06] hover:bg-white/15 border-white/10 text-slate-200'
              }`}
            >
              + List
            </button>

            {isPickerOpen && (
              <div
                data-testid="playlist-picker-popover"
                className="absolute right-0 bottom-full mb-1.5 w-56 rounded-xl bg-[#202024] border border-white/20 shadow-2xl p-2 z-50 space-y-1 text-left"
              >
                <div className="flex items-center justify-between px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <span>Add to Playlist</span>
                  <button
                    type="button"
                    onClick={closePlaylistPicker}
                    className="text-slate-300 hover:text-white cursor-pointer"
                  >
                    ✕
                  </button>
                </div>
                <div className="max-h-36 overflow-y-auto space-y-0.5">
                  {userPlaylists.map((pl) => {
                    const inPl = pl.songs.some((x) => x.id === song.id);
                    return (
                      <button
                        key={pl.id}
                        type="button"
                        onClick={() => {
                          onToggleSongInPlaylist?.(pl.id, song);
                        }}
                        className="w-full px-2 py-1.5 rounded-lg hover:bg-white/10 text-xs text-white flex items-center justify-between gap-2 cursor-pointer"
                      >
                        <span className="truncate">{pl.name}</span>
                        <span className={inPl ? 'text-[#1DB954] font-bold' : 'text-slate-400'}>
                          {inPl ? '✓' : '＋'}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const plName = `Mix ${userPlaylists.length + 1}: ${song.title.slice(0, 14)}`;
                    const created = onCreatePlaylist?.(plName);
                    if (created) {
                      onToggleSongInPlaylist?.(created.id, song);
                    }
                    closePlaylistPicker();
                  }}
                  className="w-full px-2 py-1.5 rounded-lg bg-[#1DB954]/20 hover:bg-[#1DB954]/35 text-emerald-200 text-[11px] font-bold text-left cursor-pointer border border-emerald-400/30"
                >
                  ＋ New Playlist &amp; Add
                </button>
              </div>
            )}
          </div>

          {options?.allowReorderPlaylistId && !playlistFilterText.trim() && (
            <div className="hidden sm:flex items-center gap-0.5">
              <button
                type="button"
                onClick={() => onMovePlaylistSong?.(options.allowReorderPlaylistId!, idx, 'up')}
                disabled={idx === 0}
                className="w-5 h-6 rounded bg-white/[0.06] disabled:opacity-30 text-[10px] text-white cursor-pointer"
                title="Move up"
              >
                ↑
              </button>
              <button
                type="button"
                onClick={() => onMovePlaylistSong?.(options.allowReorderPlaylistId!, idx, 'down')}
                disabled={idx === queueContext.length - 1}
                className="w-5 h-6 rounded bg-white/[0.06] disabled:opacity-30 text-[10px] text-white cursor-pointer"
                title="Move down"
              >
                ↓
              </button>
              <button
                type="button"
                onClick={() => onToggleSongInPlaylist?.(options.allowReorderPlaylistId!, song)}
                className="w-5 h-6 rounded bg-rose-500/20 hover:bg-rose-500 text-rose-200 hover:text-white text-[10px] cursor-pointer"
                title="Remove from playlist"
              >
                ✕
              </button>
            </div>
          )}

          <button
            type="button"
            data-testid={`studio-download-btn-${song.id}`}
            onClick={() => triggerDeviceSongDownload(song)}
            title="Download song to device"
            className="w-7 h-7 rounded-lg bg-white/[0.06] hover:bg-emerald-500 text-slate-200 hover:text-black border border-white/10 flex items-center justify-center text-xs cursor-pointer transition"
          >
            ⬇️
          </button>

          <a
            href={getSpotifySearchUrl(song.query)}
            target="_blank"
            rel="noopener noreferrer"
            title="Open in official Spotify"
            className="hidden md:flex w-6 h-6 rounded-lg bg-emerald-500/15 hover:bg-emerald-500 text-emerald-200 hover:text-black items-center justify-center text-[10px]"
          >
            🟢
          </a>
        </div>
      </div>
    );
  };

  return (
    <div className="flex-1 overflow-y-auto p-2 sm:p-4 md:p-6 flex flex-col items-center w-full">
      <div className="w-full max-w-6xl space-y-3 pb-6 flex-1 flex flex-col">
        {/* MOBILE TOP SPOTIFY NAV BAR (VISIBLE < lg) */}
        <div className="lg:hidden flex items-center justify-between gap-2 bg-[#121212]/95 border border-white/10 rounded-2xl p-2">
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {onBackToOverview && (
              <button
                type="button"
                onClick={onBackToOverview}
                className="px-2 py-1.5 rounded-xl bg-white/10 text-[11px] font-bold text-white cursor-pointer whitespace-nowrap"
              >
                ← Hub
              </button>
            )}
            <button
              type="button"
              onClick={returnToMusicHome}
              className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer whitespace-nowrap ${
                stage.kind === 'home' ? 'bg-[#1DB954] text-black' : 'bg-white/[0.06] text-slate-200'
              }`}
            >
              🏠 Home
            </button>
            <button
              type="button"
              onClick={() => setStage({ kind: 'search' })}
              className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer whitespace-nowrap ${
                stage.kind === 'search' ? 'bg-[#1DB954] text-black' : 'bg-white/[0.06] text-slate-200'
              }`}
            >
              🔍 Search
            </button>
            <button
              type="button"
              data-testid="mobile-liked-tab"
              onClick={() => setStage({ kind: 'liked' })}
              className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer whitespace-nowrap ${
                stage.kind === 'liked' ? 'bg-indigo-500 text-white' : 'bg-white/[0.06] text-slate-200'
              }`}
            >
              💚 {likedSongs.length}
            </button>
          </div>
          <button
            type="button"
            data-testid="mobile-new-playlist-btn"
            onClick={() => setIsCreatingPlaylist((p) => !p)}
            className="px-2.5 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-[11px] font-bold cursor-pointer whitespace-nowrap flex-shrink-0"
          >
            ＋ List
          </button>
        </div>

        {/* MOBILE INLINE NEW PLAYLIST + QUICK PLAYLIST STRIP */}
        <div className="lg:hidden space-y-2">
          {isCreatingPlaylist && (
            <form onSubmit={handleCreatePlaylistSubmit} className="flex gap-2 bg-[#181818] p-2.5 rounded-xl border border-emerald-400/40">
              <input
                type="text"
                value={newPlaylistName}
                onChange={(e) => setNewPlaylistName(e.target.value)}
                placeholder="New playlist name..."
                maxLength={42}
                className="flex-1 bg-black/60 border border-white/15 rounded-lg px-3 py-1.5 text-xs text-white outline-none"
              />
              <button type="submit" className="px-3 py-1.5 rounded-lg bg-[#1DB954] text-black text-xs font-extrabold cursor-pointer">
                Create
              </button>
            </form>
          )}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {userPlaylists.map((pl) => (
              <button
                key={`mob-pl-${pl.id}`}
                type="button"
                onClick={() => setStage({ kind: 'playlist', playlistId: pl.id })}
                className={`px-3 py-1.5 rounded-full text-xs font-bold border whitespace-nowrap cursor-pointer ${
                  stage.kind === 'playlist' && stage.playlistId === pl.id
                    ? 'bg-emerald-500/25 border-emerald-400 text-emerald-100'
                    : 'bg-[#181818]/90 border-white/10 text-slate-200'
                }`}
              >
                🎵 {pl.name} ({pl.songs.length})
              </button>
            ))}
          </div>
        </div>

        {/* TOAST FEEDBACK */}
        {musicActionToast && (
          <div
            data-testid="music-action-toast"
            className="px-3.5 py-2 rounded-xl bg-emerald-950/95 border border-emerald-400/50 text-xs font-semibold text-emerald-100 flex items-center justify-between"
          >
            <span>{musicActionToast}</span>
          </div>
        )}

        {/* SPOTIFY SPLIT DESKTOP WORKSPACE: LEFT LIBRARY + RIGHT MAIN STAGE */}
        <div className="flex flex-col lg:flex-row gap-3 flex-1 min-h-0">
          {/* LEFT SPOTIFY LIBRARY RAIL (DESKTOP lg+) */}
          <aside className="hidden lg:flex lg:w-[270px] flex-col gap-3 flex-shrink-0">
            {/* Nav Box */}
            <div className="rounded-2xl bg-[#121212]/94 backdrop-blur-xl border border-white/10 p-3 space-y-1">
              {onBackToOverview && (
                <button
                  type="button"
                  onClick={onBackToOverview}
                  className="w-full px-3 py-2 rounded-xl text-left text-xs font-bold text-slate-300 hover:text-white hover:bg-white/[0.06] cursor-pointer flex items-center gap-2.5 transition"
                >
                  <span>←</span>
                  <span>Back to ikA Hub</span>
                </button>
              )}
              <button
                type="button"
                data-testid="spotify-nav-home"
                onClick={returnToMusicHome}
                className={`w-full px-3 py-2.5 rounded-xl text-left text-sm font-bold cursor-pointer flex items-center gap-3 transition ${
                  stage.kind === 'home' ? 'bg-white/12 text-white' : 'text-slate-300 hover:text-white hover:bg-white/[0.05]'
                }`}
              >
                <span>🏠</span>
                <span>Home</span>
              </button>
              <button
                type="button"
                data-testid="spotify-nav-search"
                onClick={() => setStage({ kind: 'search' })}
                className={`w-full px-3 py-2.5 rounded-xl text-left text-sm font-bold cursor-pointer flex items-center gap-3 transition ${
                  stage.kind === 'search' ? 'bg-white/12 text-white' : 'text-slate-300 hover:text-white hover:bg-white/[0.05]'
                }`}
              >
                <span>🔍</span>
                <span>Search</span>
              </button>
            </div>

            {/* Your Library Box (Unlimited Playlists + Liked Songs + Clean Moods) */}
            <div className="rounded-2xl bg-[#121212]/94 backdrop-blur-xl border border-white/10 p-3 flex-1 flex flex-col gap-3 min-h-[380px]">
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-2 text-slate-200 font-bold text-sm">
                  <span>📚</span>
                  <span>Your Library</span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-200">
                    ∞
                  </span>
                </div>
                <button
                  type="button"
                  data-testid="create-playlist-btn"
                  onClick={() => setIsCreatingPlaylist((p) => !p)}
                  title="Create unlimited custom playlist"
                  className="w-7 h-7 rounded-full bg-white/[0.08] hover:bg-[#1DB954] text-slate-200 hover:text-black font-black text-base flex items-center justify-center cursor-pointer transition"
                >
                  ＋
                </button>
              </div>

              {isCreatingPlaylist && (
                <form onSubmit={handleCreatePlaylistSubmit} className="space-y-1.5 bg-black/50 p-2 rounded-xl border border-emerald-400/40">
                  <input
                    type="text"
                    data-testid="new-playlist-name-input"
                    value={newPlaylistName}
                    onChange={(e) => setNewPlaylistName(e.target.value)}
                    placeholder="My New Playlist..."
                    maxLength={42}
                    autoFocus
                    className="w-full bg-[#181818] border border-white/15 focus:border-[#1DB954] rounded-lg px-2.5 py-1.5 text-xs text-white outline-none"
                  />
                  <div className="flex gap-1.5">
                    <button
                      type="submit"
                      data-testid="confirm-create-playlist-btn"
                      className="flex-1 py-1 rounded-lg bg-[#1DB954] text-black text-[11px] font-extrabold cursor-pointer"
                    >
                      Create
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsCreatingPlaylist(false)}
                      className="px-2.5 py-1 rounded-lg bg-white/10 text-[11px] text-white cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              {/* Library Filter Chips */}
              <div className="flex items-center gap-1.5 text-[11px] font-semibold">
                {(['all', 'playlists', 'moods'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setLibraryFilter(tab)}
                    className={`px-2.5 py-1 rounded-full cursor-pointer transition ${
                      libraryFilter === tab
                        ? 'bg-white text-black'
                        : 'bg-[#232323] text-slate-200 hover:bg-[#2a2a2a]'
                    }`}
                  >
                    {tab === 'all' ? 'All' : tab === 'playlists' ? 'Playlists' : 'Vibe Mixes'}
                  </button>
                ))}
              </div>

              {/* Scrollable Library Items */}
              <div className="space-y-1 overflow-y-auto pr-1 flex-1 max-h-[420px]">
                {libraryFilter !== 'moods' && (
                  <>
                    {/* Liked Songs */}
                    <button
                      type="button"
                      data-testid="library-liked-btn"
                      onClick={() => setStage({ kind: 'liked' })}
                      className={`w-full p-2 rounded-xl flex items-center gap-2.5 text-left cursor-pointer transition ${
                        stage.kind === 'liked' ? 'bg-white/15' : 'hover:bg-white/[0.07]'
                      }`}
                    >
                      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-indigo-600 via-purple-600 to-teal-300 flex items-center justify-center text-base flex-shrink-0 shadow">
                        💚
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white truncate">Liked Songs</div>
                        <div className="text-[10px] text-slate-400">Playlist • {likedSongs.length} songs</div>
                      </div>
                    </button>

                    {/* Unlimited User Playlists */}
                    {userPlaylists.map((pl, idx) => {
                      const grad = PLAYLIST_COVER_GRADIENTS[idx % PLAYLIST_COVER_GRADIENTS.length];
                      const active = stage.kind === 'playlist' && stage.playlistId === pl.id;
                      return (
                        <button
                          key={pl.id}
                          type="button"
                          data-testid={`my-personal-playlist-tab-${idx}`}
                          onClick={() => {
                            setPlaylistFilterText('');
                            setStage({ kind: 'playlist', playlistId: pl.id });
                          }}
                          className={`w-full p-2 rounded-xl flex items-center gap-2.5 text-left cursor-pointer transition ${
                            active ? 'bg-white/15' : 'hover:bg-white/[0.07]'
                          }`}
                        >
                          <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${grad} flex items-center justify-center text-sm flex-shrink-0 shadow`}>
                            🎵
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className={`text-xs font-bold truncate ${active ? 'text-[#1DB954]' : 'text-white'}`}>
                              {pl.name}
                            </div>
                            <div className="text-[10px] text-slate-400">Playlist • {pl.songs.length} songs</div>
                          </div>
                        </button>
                      );
                    })}
                  </>
                )}

                {libraryFilter !== 'playlists' && (
                  <div className="pt-2 border-t border-white/[0.07] space-y-1">
                    <div className="px-2 text-[10px] font-mono uppercase tracking-wider text-slate-400">
                      Clean Vibe Mixes
                    </div>
                    {STUDENT_MOOD_PLAYLISTS.map((mood) => {
                      const active = stage.kind === 'mood' && stage.moodId === mood.id;
                      return (
                        <button
                          key={mood.id}
                          type="button"
                          onClick={() => {
                            setPlaylistFilterText('');
                            setStage({ kind: 'mood', moodId: mood.id });
                          }}
                          className={`w-full p-2 rounded-xl flex items-center gap-2.5 text-left cursor-pointer transition ${
                            active ? 'bg-white/15' : 'hover:bg-white/[0.07]'
                          }`}
                        >
                          <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${mood.accentGradient} border border-white/15 flex items-center justify-center text-base flex-shrink-0`}>
                            {mood.icon}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className={`text-xs font-bold truncate ${active ? 'text-[#1DB954]' : 'text-white'}`}>
                              {mood.name}
                            </div>
                            <div className="text-[10px] text-slate-400 truncate">{mood.songs.length} clean tracks</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </aside>

          {/* RIGHT MAIN SPOTIFY CANVAS */}
          <section className="flex-1 min-w-0 rounded-2xl bg-gradient-to-b from-[#1f131b]/95 via-[#121212]/96 to-[#0b0b0f]/98 backdrop-blur-xl border border-white/12 p-4 sm:p-5 space-y-5 shadow-2xl">
            {/* STAGE 1: SPOTIFY HOME */}
            {stage.kind === 'home' && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                        {getSpotifyGreeting()}, {firstName}
                      </h2>
                      <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-[#1DB954]/20 text-[#1DB954] border border-[#1DB954]/45">
                        ikA SPOTIFY • ZERO ADS • ∞ PLAYLISTS
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 mt-0.5">
                      No forced 10-song starter mix — play what YOU love &amp; create unlimited playlists.
                    </p>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      data-testid="home-search-shortcut"
                      onClick={() => setStage({ kind: 'search' })}
                      className="px-3.5 py-1.5 rounded-full bg-white text-black hover:bg-slate-200 text-xs font-extrabold cursor-pointer transition flex items-center gap-1.5"
                    >
                      <span>🔍</span>
                      <span>Search Song</span>
                    </button>
                    <button
                      type="button"
                      data-testid="my-personal-playlist-tab"
                      onClick={() => {
                        if (userPlaylists.length > 0) {
                          setStage({ kind: 'playlist', playlistId: userPlaylists[0].id });
                        } else {
                          setIsCreatingPlaylist(true);
                        }
                      }}
                      className="px-3.5 py-1.5 rounded-full bg-[#1DB954]/20 hover:bg-[#1DB954]/35 border border-[#1DB954]/50 text-xs font-bold text-emerald-100 cursor-pointer transition"
                    >
                      ＋ {userPlaylists.length > 0 ? `Playlists (${userPlaylists.length})` : 'New Playlist'}
                    </button>
                    {onPlayOfflineInterMix && (offlineCachedSongIds?.size || 0) > 0 && (
                      <button
                        type="button"
                        data-testid="play-offline-cross-playlist"
                        onClick={() => onPlayOfflineInterMix()}
                        title="Shuffle and play cached songs across all playlists & moods (never a fixed order)"
                        className="px-3.5 py-1.5 rounded-full bg-indigo-500/25 hover:bg-indigo-500/40 border border-indigo-400/50 text-xs font-bold text-indigo-100 cursor-pointer transition flex items-center gap-1"
                      >
                        <span>🎲</span>
                        <span>Offline Mix ({offlineCachedSongIds?.size || 0})</span>
                      </button>
                    )}
                    {onSyncMoodsOffline && (
                      <button
                        type="button"
                        data-testid="sync-offline-playlists-btn"
                        onClick={() => onSyncMoodsOffline()}
                        title="Download/cache pre-fed playlists into offline PWA storage so they play even without internet"
                        className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-[11px] font-bold text-sky-100 cursor-pointer transition flex items-center gap-1"
                      >
                        <span>📴</span>
                        <span>
                          {offlineSyncStatus || `Offline Ready (${offlineCachedSongIds?.size || 0}) • Sync`}
                        </span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Quick Spotify 2x3 Tile Bar */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => setStage({ kind: 'liked' })}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setStage({ kind: 'liked' }); }}
                    className="group rounded-xl bg-white/[0.07] hover:bg-white/[0.14] border border-white/10 overflow-hidden flex items-center justify-between gap-2.5 pr-3 cursor-pointer transition"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-12 h-12 bg-gradient-to-br from-indigo-600 via-purple-600 to-teal-300 flex items-center justify-center text-lg flex-shrink-0">
                        💚
                      </div>
                      <span className="text-xs font-bold text-white truncate">Liked Songs ({likedSongs.length})</span>
                    </div>
                    {likedSongs.length > 0 && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePlayCollectionHero(likedSongs, false, 'Liked Songs');
                        }}
                        className="w-8 h-8 rounded-full bg-[#1DB954] text-black text-xs font-black flex items-center justify-center opacity-90 sm:opacity-0 group-hover:opacity-100 shadow-lg cursor-pointer transition"
                      >
                        ▶
                      </button>
                    )}
                  </div>

                  {userPlaylists.slice(0, 3).map((pl, idx) => (
                    <div
                      key={`quick-pl-${pl.id}`}
                      role="button"
                      tabIndex={0}
                      onClick={() => setStage({ kind: 'playlist', playlistId: pl.id })}
                      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setStage({ kind: 'playlist', playlistId: pl.id }); }}
                      className="group rounded-xl bg-white/[0.07] hover:bg-white/[0.14] border border-white/10 overflow-hidden flex items-center justify-between gap-2.5 pr-3 cursor-pointer transition"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`w-12 h-12 bg-gradient-to-br ${PLAYLIST_COVER_GRADIENTS[idx % PLAYLIST_COVER_GRADIENTS.length]} flex items-center justify-center text-lg flex-shrink-0`}>
                          🎵
                        </div>
                        <span className="text-xs font-bold text-white truncate">{pl.name} ({pl.songs.length})</span>
                      </div>
                      {pl.songs.length > 0 && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handlePlayCollectionHero(pl.songs, false, pl.name);
                          }}
                          className="w-8 h-8 rounded-full bg-[#1DB954] text-black text-xs font-black flex items-center justify-center opacity-90 sm:opacity-0 group-hover:opacity-100 shadow-lg cursor-pointer transition"
                        >
                          ▶
                        </button>
                      )}
                    </div>
                  ))}

                  {STUDENT_MOOD_PLAYLISTS.slice(0, Math.max(2, 5 - Math.min(3, userPlaylists.length))).map((mood) => (
                    <div
                      key={`quick-mood-${mood.id}`}
                      role="button"
                      tabIndex={0}
                      onClick={() => setStage({ kind: 'mood', moodId: mood.id })}
                      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setStage({ kind: 'mood', moodId: mood.id }); }}
                      className="group rounded-xl bg-white/[0.07] hover:bg-white/[0.14] border border-white/10 overflow-hidden flex items-center justify-between gap-2.5 pr-3 cursor-pointer transition"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`w-12 h-12 bg-gradient-to-br ${mood.accentGradient} flex items-center justify-center text-lg flex-shrink-0`}>
                          {mood.icon}
                        </div>
                        <span className="text-xs font-bold text-white truncate">{mood.name}</span>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePlayCollectionHero(mood.songs.map((s) => ({ ...s, moodId: mood.id, moodName: mood.name, moodIcon: mood.icon })), true, mood.name, false);
                        }}
                        className="w-8 h-8 rounded-full bg-[#1DB954] text-black text-xs font-black flex items-center justify-center opacity-90 sm:opacity-0 group-hover:opacity-100 shadow-lg cursor-pointer transition"
                      >
                        ▶
                      </button>
                    </div>
                  ))}
                </div>

                {/* ADAPTIVE TASTE PROFILE SECTION */}
                <div
                  data-testid="taste-profile-card"
                  className="rounded-2xl bg-gradient-to-r from-[#18221e]/95 via-[#18181b]/95 to-[#1f131b]/95 border border-emerald-400/30 p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-black text-white">
                          🧠 {tasteSummary.hasLearnedTaste ? `Made For ${firstName} (Your Taste)` : 'Your Music Taste Engine'}
                        </span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-200 border border-emerald-400/35">
                          100% CLEAN • NON-VULGAR ONLY
                        </span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-100 border border-cyan-400/35">
                          🌍 WORLD HINDI + ENGLISH MIX
                        </span>
                      </div>
                      <p className="text-xs text-slate-300">{tasteSummary.label}</p>
                    </div>

                    {tasteSummary.hasLearnedTaste && (
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handlePlayCollectionHero(tasteRecommended, false)}
                          className="px-4 py-1.5 rounded-full bg-[#1DB954] hover:bg-[#1ed760] text-black text-xs font-extrabold cursor-pointer shadow transition"
                        >
                          ▶ Play Taste Mix
                        </button>
                        <button
                          type="button"
                          data-testid="refresh-world-taste-btn"
                          disabled={isLoadingWorldTaste}
                          onClick={() => setWorldTasteNonce((n) => n + 1)}
                          title="Fetch a fresh global Hindi & English mix tuned to your taste"
                          className="px-3 py-1.5 rounded-full bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/40 text-[11px] font-bold text-cyan-100 disabled:opacity-50 cursor-pointer transition"
                        >
                          {isLoadingWorldTaste ? '⏳ Mixing...' : '🌍 New World Mix'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            try { localStorage.removeItem('ika_world_taste_cache_v1'); } catch {}
                            setWorldTasteSongs([]);
                            onResetTasteProfile?.();
                          }}
                          className="px-2.5 py-1.5 rounded-full bg-white/10 hover:bg-rose-500/30 text-[11px] text-slate-200 cursor-pointer"
                        >
                          Reset
                        </button>
                      </div>
                    )}
                  </div>

                  {!tasteSummary.hasLearnedTaste ? (
                    <div className="space-y-2">
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (!liveWebQuery.trim()) return;
                          setStage({ kind: 'search' });
                          void runLiveWebSearch();
                        }}
                        className="flex flex-col sm:flex-row gap-2"
                      >
                        <input
                          type="text"
                          value={liveWebQuery}
                          onChange={(e) => setLiveWebQuery(e.target.value)}
                          placeholder="Type any song or artist you like (e.g. Arijit Singh, Anuv Jain, Coldplay, Believer)..."
                          className="flex-1 bg-black/60 border border-white/15 focus:border-[#1DB954] rounded-full px-4 py-2 text-xs text-white placeholder-slate-400 outline-none"
                        />
                        <button
                          type="submit"
                          className="px-4 py-2 rounded-full bg-[#1DB954] hover:bg-[#1ed760] text-black text-xs font-extrabold cursor-pointer whitespace-nowrap"
                        >
                          🔍 Find &amp; Learn My Vibe
                        </button>
                      </form>
                      {liveWebQuery.trim().length >= 2 && liveSuggestions.length > 0 && (
                        <div data-testid="home-search-suggestions" className="flex flex-wrap gap-1.5 pt-0.5">
                          {liveSuggestions.slice(0, 6).map((sug) => (
                            <button
                              key={`home-sug-${sug.id}`}
                              type="button"
                              onClick={() => {
                                suppressNextSuggestRef.current = true;
                                setLiveSuggestions([]);
                                setIsSuggesting(false);
                                setLiveWebQuery(sug.query);
                                setStage({ kind: 'search' });
                                void runLiveWebSearch(sug.query);
                              }}
                              className="px-3 py-1 rounded-full bg-white/[0.08] hover:bg-[#1DB954]/25 border border-white/10 hover:border-[#1DB954]/60 text-[11px] text-slate-100 flex items-center gap-1.5 cursor-pointer transition"
                            >
                              <span>{sug.kind === 'artist' ? '🎤' : '🎵'}</span>
                              <span className="font-semibold truncate max-w-[180px]">{sug.label}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-2" data-testid="taste-world-mix-grid">
                      {isLoadingWorldTaste && worldTasteSongs.length === 0 && (
                        <div className="text-[11px] text-cyan-200/90 px-3 py-1.5 rounded-lg bg-cyan-500/10 border border-cyan-400/25 inline-flex items-center gap-2">
                          <span className="animate-spin">⏳</span>
                          <span>Discovering global Hindi &amp; English songs matching your vibe...</span>
                        </div>
                      )}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {tasteRecommended.slice(0, 8).map((song, idx) =>
                          renderSpotifyTrackRow(song, idx, tasteRecommended)
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* CLEAN MOOD & STUDY COLLECTIONS SHELF */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-extrabold text-white">Clean Mood &amp; Study Mixes</h3>
                    <span className="text-[11px] text-slate-400">Curated • Zero Explicit Songs</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                    {STUDENT_MOOD_PLAYLISTS.map((mood) => (
                      <div
                        key={`shelf-${mood.id}`}
                        role="button"
                        tabIndex={0}
                        onClick={() => setStage({ kind: 'mood', moodId: mood.id })}
                        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setStage({ kind: 'mood', moodId: mood.id }); }}
                        className="group rounded-2xl bg-[#181818]/90 hover:bg-[#262626] border border-white/[0.08] p-3 space-y-2.5 cursor-pointer transition relative"
                      >
                        <div className={`w-full aspect-square rounded-xl bg-gradient-to-br ${mood.accentGradient} border border-white/15 flex items-center justify-center text-4xl relative shadow-lg`}>
                          <span>{mood.icon}</span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              const cleanSongs = mood.songs.map((s) => ({ ...s, moodId: mood.id, moodName: mood.name, moodIcon: mood.icon }));
                              handlePlayCollectionHero(cleanSongs, false, mood.name, false);
                            }}
                            aria-label={`Play ${mood.name}`}
                            className="absolute bottom-2 right-2 w-10 h-10 rounded-full bg-[#1DB954] hover:scale-105 text-black font-black text-sm flex items-center justify-center shadow-xl opacity-90 sm:opacity-0 group-hover:opacity-100 translate-y-1 group-hover:translate-y-0 transition-all cursor-pointer"
                          >
                            ▶
                          </button>
                        </div>
                        <div>
                          <div className="text-xs font-bold text-white truncate">{mood.name}</div>
                          <p className="text-[10px] text-slate-400 line-clamp-2 mt-0.5">{mood.tagline}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* STAGE 2: SPOTIFY GLOBAL SEARCH */}
            {stage.kind === 'search' && (
              <div className="space-y-4">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    suppressNextSuggestRef.current = true;
                    setLiveSuggestions([]);
                    setIsSuggesting(false);
                    void runLiveWebSearch();
                  }}
                  className="flex flex-col sm:flex-row gap-2"
                >
                  <div className="relative flex-1">
                    <input
                      type="text"
                      data-testid="live-web-song-search"
                      value={liveWebQuery}
                      onChange={(e) => setLiveWebQuery(e.target.value)}
                      placeholder="What do you want to listen to? Search any song, singer, movie or vibe..."
                      className="w-full bg-[#242424] focus:bg-[#2a2a2a] border border-white/15 focus:border-white rounded-full px-4 pr-9 py-2.5 text-xs sm:text-sm text-white placeholder-slate-400 outline-none"
                    />
                    {liveWebQuery && (
                      <button
                        type="button"
                        aria-label="Clear search"
                        onClick={() => {
                          setLiveWebQuery('');
                          setLiveSuggestions([]);
                          setLiveWebResults([]);
                          setLiveWebError('');
                        }}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-white cursor-pointer"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                  <button
                    type="submit"
                    disabled={isSearchingWeb || !liveWebQuery.trim()}
                    className="px-5 py-2.5 rounded-full bg-[#1DB954] hover:bg-[#1ed760] disabled:opacity-50 text-black text-xs font-extrabold cursor-pointer whitespace-nowrap"
                  >
                    {isSearchingWeb ? '⏳ Searching...' : '🔍 Search Web Catalog'}
                  </button>
                </form>

                {/* Spotify-Style Live Search-As-You-Type Suggestions */}
                {liveWebQuery.trim().length >= 2 && (liveSuggestions.length > 0 || isSuggesting) && (
                  <div
                    data-testid="live-search-suggestions"
                    className="rounded-2xl bg-[#181818]/90 border border-white/10 p-3 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                        {isSuggesting && liveSuggestions.length === 0 ? 'Finding similar searches...' : 'Similar Searches (Typeahead)'}
                      </span>
                      <span className="text-[10px] text-slate-400">Originals Ranked First</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {liveSuggestions.map((sug) => (
                        <button
                          key={`sug-${sug.id}`}
                          data-testid="live-search-suggestion-item"
                          type="button"
                          onClick={() => {
                            suppressNextSuggestRef.current = true;
                            setLiveSuggestions([]);
                            setIsSuggesting(false);
                            setLiveWebQuery(sug.query);
                            void runLiveWebSearch(sug.query);
                          }}
                          className="w-full text-left px-3 py-2 rounded-xl bg-white/[0.04] hover:bg-[#1DB954]/20 border border-white/[0.06] hover:border-[#1DB954]/50 flex items-center gap-2.5 cursor-pointer transition"
                        >
                          {sug.artworkUrl ? (
                            <img src={sug.artworkUrl} alt="" className="w-8 h-8 rounded-md object-cover flex-shrink-0" />
                          ) : (
                            <span className="w-8 h-8 rounded-md bg-white/10 flex items-center justify-center text-sm flex-shrink-0">
                              {sug.kind === 'artist' ? '🎤' : '🎵'}
                            </span>
                          )}
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-bold text-white truncate">{sug.label}</div>
                            <div className="text-[10px] text-slate-400 truncate">{sug.sublabel}</div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {liveWebError && (
                  <div className="px-3.5 py-2.5 rounded-xl bg-amber-950/60 border border-amber-400/40 text-xs text-amber-200">
                    {liveWebError}
                  </div>
                )}

                {liveWebResults.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-sm font-extrabold text-white">Top Live Web Results ({liveWebResults.length})</h3>
                    <div className="space-y-1.5">
                      {liveWebResults.map((s, idx) => renderSpotifyTrackRow(s, idx, liveWebResults, { allowExplicitUserRequest: true }))}
                    </div>
                  </div>
                )}

                {localSearchMatches.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-sm font-extrabold text-white">From Clean Catalog ({localSearchMatches.length})</h3>
                    <div className="space-y-1.5">
                      {localSearchMatches.map((s, idx) => renderSpotifyTrackRow(s, idx, localSearchMatches))}
                    </div>
                  </div>
                )}

                {!liveWebQuery.trim() && liveWebResults.length === 0 && (
                  <div className="space-y-3">
                    <h3 className="text-sm font-extrabold text-white">Browse Clean Categories</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {STUDENT_MOOD_PLAYLISTS.map((mood) => (
                        <button
                          key={`browse-${mood.id}`}
                          type="button"
                          onClick={() => setStage({ kind: 'mood', moodId: mood.id })}
                          className={`text-left p-4 rounded-2xl bg-gradient-to-br ${mood.accentGradient} border ${mood.borderAccent} cursor-pointer hover:scale-[1.02] transition space-y-2`}
                        >
                          <span className="text-2xl block">{mood.icon}</span>
                          <div className="text-xs font-extrabold text-white">{mood.name}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* STAGE 3: PLAYLIST / LIKED / MOOD DETAIL VIEW */}
            {(stage.kind === 'liked' || stage.kind === 'playlist' || stage.kind === 'mood') && (
              <div className="space-y-4">
                {/* Classic Spotify Hero Header */}
                {(() => {
                  const isLikedView = stage.kind === 'liked';
                  const isCustomPl = stage.kind === 'playlist' && Boolean(activeUserPlaylist);
                  const plIdx = isCustomPl
                    ? userPlaylists.findIndex((p) => p.id === activeUserPlaylist!.id)
                    : 0;
                  const heroGrad = isLikedView
                    ? 'from-indigo-700/75 via-purple-800/50 to-[#121212]'
                    : isCustomPl
                    ? `${PLAYLIST_COVER_GRADIENTS[Math.max(0, plIdx) % PLAYLIST_COVER_GRADIENTS.length]}`
                    : activeMood?.accentGradient || 'from-rose-950/75 to-black';
                  const heroTitle = isLikedView
                    ? 'Liked Songs'
                    : isCustomPl
                    ? activeUserPlaylist!.name
                    : activeMood?.name || 'Playlist';
                  const heroSubtitle = isLikedView
                    ? `${firstName}'s favorites • Used to analyze & personalize your vibe`
                    : isCustomPl
                    ? `${firstName}'s custom playlist • Unlimited playlists supported • ${currentCollectionSongs.length} songs`
                    : activeMood?.tagline || '';

                  return (
                    <div className={`rounded-2xl bg-gradient-to-br ${heroGrad} p-4 sm:p-6 border border-white/15 space-y-4`}>
                      <div className="flex flex-col sm:flex-row sm:items-end gap-4">
                        <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-2xl bg-black/40 border border-white/25 shadow-2xl flex items-center justify-center text-4xl sm:text-5xl flex-shrink-0">
                          {isLikedView ? '💚' : isCustomPl ? '🎵' : activeMood?.icon || '🎧'}
                        </div>

                        <div className="min-w-0 flex-1 space-y-1.5">
                          <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-white/80">
                            {isLikedView ? 'COLLECTION' : isCustomPl ? 'PERSONAL PLAYLIST (UNLIMITED)' : 'CLEAN MOOD MIX'}
                          </span>

                          {isCustomPl && isRenamingPlaylist ? (
                            <form
                              onSubmit={(e) => {
                                e.preventDefault();
                                onRenamePlaylist?.(activeUserPlaylist!.id, renameDraft);
                                setIsRenamingPlaylist(false);
                              }}
                              className="flex items-center gap-2 flex-wrap"
                            >
                              <input
                                type="text"
                                value={renameDraft}
                                onChange={(e) => setRenameDraft(e.target.value)}
                                maxLength={42}
                                className="bg-black/60 border border-white/40 rounded-xl px-3 py-1.5 text-base font-black text-white outline-none"
                              />
                              <button type="submit" className="px-3 py-1.5 rounded-xl bg-[#1DB954] text-black text-xs font-extrabold cursor-pointer">
                                Save
                              </button>
                              <button type="button" onClick={() => setIsRenamingPlaylist(false)} className="px-2.5 py-1.5 rounded-xl bg-white/15 text-xs text-white cursor-pointer">
                                Cancel
                              </button>
                            </form>
                          ) : (
                            <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight truncate">
                              {heroTitle}
                            </h2>
                          )}
                          <p className="text-xs text-slate-100/90">{heroSubtitle}</p>
                        </div>
                      </div>

                      {/* Spotify Hero Play + Shuffle + Edit Toolbar */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/15">
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <button
                            type="button"
                            onClick={() => handlePlayCollectionHero(currentCollectionSongs, false, heroTitle, stage.kind === 'liked' || stage.kind === 'playlist')}
                            disabled={currentCollectionSongs.length === 0}
                            className="w-11 h-11 rounded-full bg-[#1DB954] hover:bg-[#1ed760] hover:scale-105 disabled:opacity-40 text-black text-base font-black flex items-center justify-center shadow-lg cursor-pointer transition"
                            title="Play all"
                          >
                            {playingTrack && currentCollectionSongs.some((s) => s.id === playingTrack.song.id) && isTrackPlaying
                              ? '⏸'
                              : '▶'}
                          </button>

                          <button
                            type="button"
                            onClick={() => handlePlayCollectionHero(currentCollectionSongs, true, heroTitle, stage.kind === 'liked' || stage.kind === 'playlist')}
                            disabled={currentCollectionSongs.length === 0}
                            className="px-3.5 py-2 rounded-full bg-white/15 hover:bg-white/25 disabled:opacity-40 text-white text-xs font-bold cursor-pointer transition"
                          >
                            🔀 Shuffle Play
                          </button>

                          {isCustomPl && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setRenameDraft(activeUserPlaylist!.name);
                                  setIsRenamingPlaylist(true);
                                }}
                                className="px-3 py-1.5 rounded-full bg-black/45 hover:bg-black/65 border border-white/20 text-xs font-bold text-white cursor-pointer"
                              >
                                ✏️ Rename
                              </button>
                              <button
                                type="button"
                                onClick={() => onClearPlaylist?.(activeUserPlaylist!.id)}
                                className="px-3 py-1.5 rounded-full bg-black/45 hover:bg-rose-500/40 border border-white/20 text-xs font-bold text-slate-200 cursor-pointer"
                              >
                                Clear
                              </button>
                              {userPlaylists.length > 1 && (
                                <button
                                  type="button"
                                  data-testid="delete-playlist-btn"
                                  onClick={() => {
                                    const idToDelete = activeUserPlaylist!.id;
                                    returnToMusicHome();
                                    onDeletePlaylist?.(idToDelete);
                                  }}
                                  className="px-3 py-1.5 rounded-full bg-rose-600/35 hover:bg-rose-600 border border-rose-400/50 text-xs font-bold text-white cursor-pointer"
                                >
                                  🗑 Delete Playlist
                                </button>
                              )}
                            </>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={playlistFilterText}
                            onChange={(e) => setPlaylistFilterText(e.target.value)}
                            placeholder="Filter in playlist..."
                            className="bg-black/50 border border-white/20 rounded-full px-3 py-1.5 text-xs text-white placeholder-slate-400 outline-none w-44"
                          />
                          <button
                            type="button"
                            onClick={() => setStage({ kind: 'search' })}
                            className="px-3 py-1.5 rounded-full bg-white text-black text-xs font-extrabold cursor-pointer"
                          >
                            ＋ Add Songs
                          </button>
                        </div>
                      </div>

                      {stage.kind === 'mood' && (
                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          {(['ALL', 'Bollywood', 'Hindi Singles', 'English Famous'] as const).map((ind) => (
                            <button
                              key={ind}
                              type="button"
                              onClick={() => setIndustryFilter(ind)}
                              className={`px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer transition ${
                                industryFilter === ind
                                  ? 'bg-white text-black'
                                  : 'bg-black/45 text-slate-200 hover:bg-white/15'
                              }`}
                            >
                              {ind === 'ALL' ? 'All Languages' : ind}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* Track List */}
                {currentCollectionSongs.length === 0 ? (
                  <div className="rounded-2xl bg-[#181818]/90 border border-white/10 p-8 text-center space-y-3">
                    <div className="text-3xl">🎵</div>
                    <p className="text-sm font-bold text-white">This playlist has no tracks yet</p>
                    <p className="text-xs text-slate-400 max-w-md mx-auto">
                      Search any song on the web or browse Clean Vibe Mixes and tap <strong className="text-white">+ List</strong> to add songs here.
                    </p>
                    <button
                      type="button"
                      onClick={() => setStage({ kind: 'search' })}
                      className="px-4 py-2 rounded-full bg-[#1DB954] text-black text-xs font-extrabold cursor-pointer"
                    >
                      🔍 Search &amp; Add Songs
                    </button>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {currentCollectionSongs.map((s, idx) =>
                      renderSpotifyTrackRow(s, idx, currentCollectionSongs, {
                        allowReorderPlaylistId:
                          stage.kind === 'playlist' && activeUserPlaylist ? activeUserPlaylist.id : undefined,
                      })
                    )}
                  </div>
                )}
              </div>
            )}
          </section>
        </div>

        {/* SPOTIFY BOTTOM NOW-PLAYING BAR INSIDE STUDIO */}
        <div className="sticky bottom-0 z-30 rounded-2xl bg-[#09090b]/96 backdrop-blur-xl border border-white/15 px-3 sm:px-5 py-3 shadow-[0_-10px_40px_rgba(0,0,0,0.8)] space-y-2.5">
          {/* Up-Next Queue Drawer Popover */}
          {showQueuePanel && (
            <div
              data-testid="music-queue-panel"
              className="pb-3 mb-2 border-b border-white/15 space-y-2.5 animate-in fade-in duration-150"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-bold text-white">
                  📋 Up-Next Queue ({upNextQueue.length}) • {repeatLabel}
                </div>
                <div className="flex items-center gap-2">
                  {upNextQueue.length > 0 && (
                    <button
                      type="button"
                      onClick={() => onClearUpNextQueue?.()}
                      className="px-2.5 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/40 text-[10px] font-bold text-rose-100 cursor-pointer"
                    >
                      Clear Queue
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={closeQueuePanel}
                    className="text-xs text-slate-300 hover:text-white cursor-pointer px-1.5"
                  >
                    ✕
                  </button>
                </div>
              </div>

              {upNextQueue.length === 0 ? (
                <p className="text-[11px] text-slate-400">
                  Your priority queue is empty — tap <strong className="text-white">+Q</strong> on any track!
                </p>
              ) : (
                <div className="space-y-1 max-h-40 overflow-y-auto pr-1">
                  {upNextQueue.map((qSong, idx) => (
                    <div
                      key={`studio-q-${qSong.id}-${idx}`}
                      className="rounded-xl bg-white/[0.05] px-2.5 py-1.5 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-white truncate">{qSong.title}</div>
                        <div className="text-[10px] text-slate-400 truncate">{qSong.artist}</div>
                      </div>
                      <div className="flex items-center gap-1">
                        <button type="button" onClick={() => onPlayQueuedItemNow?.(idx)} className="px-2 py-0.5 rounded bg-[#1DB954] text-black text-[10px] font-bold cursor-pointer">
                          ▶
                        </button>
                        <button type="button" onClick={() => onMoveQueuedSong?.(idx, 'up')} disabled={idx === 0} className="w-5 h-5 rounded bg-white/10 disabled:opacity-30 text-[10px] text-white cursor-pointer">↑</button>
                        <button type="button" onClick={() => onMoveQueuedSong?.(idx, 'down')} disabled={idx === upNextQueue.length - 1} className="w-5 h-5 rounded bg-white/10 disabled:opacity-30 text-[10px] text-white cursor-pointer">↓</button>
                        <button type="button" onClick={() => onRemoveQueuedSong?.(idx)} className="w-5 h-5 rounded bg-rose-500/25 text-rose-200 text-[10px] cursor-pointer">✕</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {remainingPlaylistQueue.length > 0 && (
                <div className="text-[10px] text-slate-400 truncate">
                  Next from mix: {remainingPlaylistQueue.slice(0, 3).map((s) => s.title).join(' • ')}
                </div>
              )}
            </div>
          )}

          {/* Spotify 3-Zone Bottom Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            {/* Left: Now Playing Info + Like */}
            <div className="flex items-center gap-3 min-w-0 md:w-[28%]">
              <div
                className="w-11 h-11 rounded-lg bg-gradient-to-br from-rose-600/60 to-zinc-800 border border-white/15 bg-cover bg-center flex items-center justify-center flex-shrink-0"
                style={playingTrack?.artworkUrl ? { backgroundImage: `url(${playingTrack.artworkUrl})` } : undefined}
              >
                {!playingTrack?.artworkUrl && <span className="text-lg">🎧</span>}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-white truncate">
                  {isTrackLoading && !playingTrack
                    ? 'Loading audio stream...'
                    : playingTrack?.song.title || playingTrack?.trackName || 'Pick any song to start'}
                </div>
                <div className="text-[11px] text-slate-400 truncate">
                  {playingTrack?.song.artist || playingTrack?.artistName || 'Spotify-Style Zero-Ad Player'}
                </div>
              </div>
              {playingTrack && (
                <div className="flex items-center gap-1 flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleLikeSong?.(playingTrack.song)}
                    className="w-7 h-7 rounded-full hover:bg-white/10 flex items-center justify-center text-xs cursor-pointer"
                    title="Like current song"
                  >
                    {likedIdsSet.has(playingTrack.song.id) ? '💚' : '🤍'}
                  </button>
                  <button
                    type="button"
                    data-testid="studio-nowplaying-download-btn"
                    onClick={() => triggerDeviceSongDownload(playingTrack.song)}
                    className="w-7 h-7 rounded-full bg-white/[0.08] hover:bg-[#1DB954] text-slate-200 hover:text-black flex items-center justify-center text-xs cursor-pointer transition"
                    title="Download playing song to device"
                  >
                    ⬇️
                  </button>
                </div>
              )}
            </div>

            {/* Center: Spotify Playback Controls + Progress Scrubber */}
            <div className="flex flex-col items-center gap-1.5 flex-1 max-w-xl">
              <div className="flex items-center justify-center gap-2 sm:gap-3">
                <button
                  type="button"
                  data-testid="spotify-shuffle-btn"
                  onClick={() => onToggleShuffle?.()}
                  title={isShuffleOn ? 'Shuffle On' : 'Shuffle Off'}
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs cursor-pointer transition ${
                    isShuffleOn ? 'text-[#1DB954] bg-emerald-500/15' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  🔀
                </button>
                <button
                  type="button"
                  onClick={() => onPrevTrack?.()}
                  className="w-8 h-8 rounded-full text-slate-200 hover:text-white text-sm flex items-center justify-center cursor-pointer transition"
                  title="Previous track"
                >
                  ⏮
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (playingTrack) {
                      onToggleTrackPlayPause?.();
                    } else if (typeof navigator !== 'undefined' && !navigator.onLine && onPlayOfflineInterMix) {
                      onPlayOfflineInterMix();
                    } else if (tasteRecommended.length > 0) {
                      triggerPlayOnSite(tasteRecommended[0], tasteRecommended);
                    } else if (likedSongs.length > 0) {
                      triggerPlayOnSite(likedSongs[0], likedSongs);
                    } else if (onPlayOfflineInterMix && (offlineCachedSongIds?.size || 0) > 0) {
                      onPlayOfflineInterMix();
                    } else {
                      setStage({ kind: 'search' });
                    }
                  }}
                  disabled={isTrackLoading}
                  className="w-9 h-9 rounded-full bg-white hover:scale-105 text-black font-black text-sm flex items-center justify-center cursor-pointer transition shadow-md"
                  title={isTrackPlaying ? 'Pause' : 'Play'}
                >
                  {isTrackLoading ? '⏳' : isTrackPlaying ? '⏸' : '▶'}
                </button>
                <button
                  type="button"
                  onClick={() => onNextTrack?.()}
                  className="w-8 h-8 rounded-full text-slate-200 hover:text-white text-sm flex items-center justify-center cursor-pointer transition"
                  title="Next track"
                >
                  ⏭
                </button>
                <button
                  type="button"
                  data-testid="music-loop-btn"
                  onClick={() => onCycleLoopMode?.()}
                  className={`px-2 h-7 rounded-full border text-[10px] font-bold cursor-pointer transition flex items-center gap-1 ${
                    loopMode === 'one'
                      ? 'bg-[#1DB954]/25 border-[#1DB954] text-[#1DB954]'
                      : loopMode === 'all'
                      ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                      : 'bg-white/[0.06] border-white/15 text-slate-300 hover:text-white'
                  }`}
                  title="Repeat: Off (default) -> Repeat All -> Repeat 1"
                >
                  <span>{loopMode === 'one' ? '🔂 1' : loopMode === 'all' ? '🔁 All' : '🔁 Off'}</span>
                </button>
                {playingTrack && (playingTrack.durationSec || trackDuration) > 45 && (
                  <button
                    type="button"
                    onClick={() => onTogglePeakMode?.()}
                    className={`px-2 h-7 rounded-full border text-[10px] font-bold cursor-pointer transition ${
                      playPeakMode
                        ? 'bg-rose-500/25 border-rose-400 text-rose-100'
                        : 'bg-white/[0.06] border-white/15 text-slate-300 hover:text-white'
                    }`}
                    title="Switch between Full Song & 2:11 Chorus Drop"
                  >
                    {playPeakMode ? '🔥 Peak' : '🎵 Full'}
                  </button>
                )}
              </div>

              {(() => {
                const isPeakActive = Boolean(
                  playPeakMode && playingTrack && (playingTrack.durationSec || trackDuration) > 45
                );
                const startSec = isPeakActive ? playingTrack?.peakStartSec || 0 : 0;
                const clipLen = isPeakActive
                  ? playingTrack?.clipDurationSec || 131
                  : Math.max(1, Math.floor(trackDuration || playingTrack?.durationSec || 180));
                const elapsedDisplay = isPeakActive
                  ? Math.max(0, Math.min(clipLen, trackCurrentTime - startSec))
                  : Math.min(clipLen, trackCurrentTime);

                return (
                  <div className={`${playingTrack ? 'flex' : 'hidden md:flex'} w-full items-center gap-2 text-[10px] font-mono text-slate-400`}>
                    <span className="w-8 text-right">{formatClockTime(elapsedDisplay)}</span>
                    <input
                      type="range"
                      min={0}
                      max={Math.max(1, Math.floor(clipLen))}
                      step={0.25}
                      value={playingTrack ? Math.min(clipLen, elapsedDisplay) : 0}
                      disabled={!playingTrack}
                      onChange={(e) => onSeekTrack?.(startSec + parseFloat(e.target.value))}
                      aria-label="Seek song position"
                      className="flex-1 accent-[#1DB954] cursor-pointer h-1"
                    />
                    <span className="w-8">{formatClockTime(clipLen)}</span>
                  </div>
                );
              })()}
            </div>

            {/* Right: Peak Jump + Sleep Timer + Queue + Volume */}
            <div className="flex items-center justify-end gap-1.5 md:w-[28%] flex-wrap">
              {playingTrack && (playingTrack.peakStartSec || 0) > 0 && (
                <button
                  type="button"
                  onClick={() => onJumpToPeak?.()}
                  className="px-2 h-7 rounded-lg bg-amber-500/20 hover:bg-amber-500 text-amber-200 hover:text-black border border-amber-400/35 text-[10px] font-bold cursor-pointer"
                  title="Jump straight to chorus drop"
                >
                  🔥 Peak
                </button>
              )}

              <div className="relative">
                <button
                  type="button"
                  onClick={() => (showSleepMenu ? closeSleepMenu() : setShowSleepMenu(true))}
                  className={`px-2 h-7 rounded-lg border text-[10px] font-bold cursor-pointer ${
                    sleepTimerLabel
                      ? 'bg-indigo-500/30 border-indigo-400 text-indigo-100'
                      : 'bg-white/[0.06] border-white/15 text-slate-300 hover:text-white'
                  }`}
                  title="Sleep Timer"
                >
                  {sleepTimerLabel ? `😴 ${sleepTimerLabel}` : '😴 Timer'}
                </button>
                {showSleepMenu && (
                  <div className="absolute right-0 bottom-full mb-2 w-40 rounded-xl bg-[#202024] border border-white/20 p-1.5 shadow-2xl space-y-1 z-50 text-xs">
                    {[
                      { label: 'Off', val: 0 as const },
                      { label: '15 Minutes', val: 15 as const },
                      { label: '30 Minutes', val: 30 as const },
                      { label: '45 Minutes', val: 45 as const },
                    ].map((opt) => (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => {
                          onSetSleepTimer?.(opt.val);
                          closeSleepMenu();
                        }}
                        className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-white/10 text-white cursor-pointer"
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="button"
                data-testid="music-queue-toggle"
                onClick={() => (showQueuePanel ? closeQueuePanel() : setShowQueuePanel(true))}
                className={`px-2.5 h-7 rounded-lg border text-[10px] font-bold cursor-pointer ${
                  showQueuePanel || upNextQueue.length > 0
                    ? 'bg-sky-500/25 border-sky-400/50 text-sky-100'
                    : 'bg-white/[0.06] border-white/15 text-slate-200'
                }`}
              >
                📋 {upNextQueue.length}
              </button>

              <div className="hidden sm:flex items-center gap-1 pl-1">
                <span className="text-xs">🔊</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={trackVolume}
                  onChange={(e) => onVolumeChange?.(parseFloat(e.target.value))}
                  aria-label="Song volume"
                  className="w-16 accent-[#1DB954] cursor-pointer h-1"
                />
              </div>
            </div>
          </div>

          {trackError && <p className="text-[11px] text-amber-300">{trackError}</p>}
        </div>

        {attachmentsSlot}
      </div>
    </div>
  );
}
