'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  COMMERCIAL_ACTS,
  COMMERCIAL_SONG_PRESETS,
  COMMERCIAL_THEMES,
  COMMERCIAL_TOTAL_SEC,
  CommercialSoundtrackEngine,
  DEFAULT_AD_CONFIG,
  preloadCommercialAssets,
  renderCommercialFrame,
  type CommercialAdConfig,
  type CommercialAspect,
  type CommercialImageMap,
  type CommercialLiveData,
  type CommercialSfxMode,
  type CommercialTargetView,
  type CommercialThemeId,
  type MemeSfxId,
} from '@/lib/commercialAdRenderer';

export type AdTargetView = CommercialTargetView;

export interface WebsiteShowcaseAdProps {
  userName?: string;
  totalStudents: number;
  solvedPapersCount: number;
  catalogSongsCount: number;
  sharedFilesCount: number;
  offlineDocsCount: number;
  offlineSongsCount: number;
  liveClassText?: string;
  onClose: () => void;
  onNavigate?: (view: AdTargetView) => void;
}

interface CustomSongSearchResult {
  trackName: string;
  artistName: string;
  previewUrl?: string;
  peakStartSec?: number;
  durationSec?: number;
}

function getExportDimensions(aspect: CommercialAspect): { width: number; height: number } {
  if (aspect === '9:16') return { width: 1080, height: 1920 };
  if (aspect === '1:1') return { width: 1080, height: 1080 };
  return { width: 1920, height: 1080 };
}

function getPreviewDimensions(aspect: CommercialAspect): { width: number; height: number } {
  if (aspect === '9:16') return { width: 540, height: 960 };
  if (aspect === '1:1') return { width: 760, height: 760 };
  return { width: 1280, height: 720 };
}

function formatSecClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  return `0:${String(s).padStart(2, '0')}`;
}

export default function WebsiteShowcaseAd({
  userName = 'Student',
  totalStudents,
  solvedPapersCount,
  catalogSongsCount,
  sharedFilesCount,
  offlineDocsCount,
  offlineSongsCount,
  liveClassText = 'Live Timetable & Class Radar Active',
  onClose,
  onNavigate,
}: WebsiteShowcaseAdProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const assetsRef = useRef<CommercialImageMap>({});
  const audioRef = useRef<CommercialSoundtrackEngine | null>(null);
  const timeSecRef = useRef<number>(0);

  const [aspect, setAspect] = useState<CommercialAspect>('16:9');
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(true);

  const [songPresetId, setSongPresetId] = useState<string>('heeriye');
  const [resolvedSongUrl, setResolvedSongUrl] = useState<string | null>(null);
  const [songStartSec, setSongStartSec] = useState<number>(44);

  // True Custom Song Search + Upload
  const [customSongQuery, setCustomSongQuery] = useState<string>('');
  const [isSearchingSong, setIsSearchingSong] = useState<boolean>(false);
  const [customSongMatches, setCustomSongMatches] = useState<CustomSongSearchResult[]>([]);
  const songFileInputRef = useRef<HTMLInputElement | null>(null);
  const localSongObjectUrlRef = useRef<string | null>(null);

  // Custom Human Voiceover (Mic Recording OR Upload) so real voice exports right inside MP4!
  const [customVoiceUrl, setCustomVoiceUrl] = useState<string | null>(null);
  const [customVoiceName, setCustomVoiceName] = useState<string>('');
  const [isRecordingVoice, setIsRecordingVoice] = useState<boolean>(false);
  const micRecorderRef = useRef<MediaRecorder | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const voiceFileInputRef = useRef<HTMLInputElement | null>(null);
  const localVoiceObjectUrlRef = useRef<string | null>(null);

  const [adConfig, setAdConfig] = useState<CommercialAdConfig>(DEFAULT_AD_CONFIG);
  const [showConfigurator, setShowConfigurator] = useState<boolean>(false);

  const [displayTimeSec, setDisplayTimeSec] = useState<number>(0);
  const [assetsReady, setAssetsReady] = useState<boolean>(false);
  const [copyToast, setCopyToast] = useState<string>('');
  const [exportState, setExportState] = useState<{
    active: boolean;
    pct: number;
    note: string;
  }>({ active: false, pct: 0, note: '' });
  const lastSpokenActRef = useRef<string>('');
  const speechStartedAtRef = useRef<number>(0);
  const songResolveCacheRef = useRef<Record<string, { url: string | null; dropSec: number }>>({});

  const liveData: CommercialLiveData = useMemo(
    () => ({
      userName,
      totalStudents,
      solvedPapersCount,
      catalogSongsCount,
      sharedFilesCount,
      offlineDocsCount,
      offlineSongsCount,
      liveClassText,
    }),
    [
      userName,
      totalStudents,
      solvedPapersCount,
      catalogSongsCount,
      sharedFilesCount,
      offlineDocsCount,
      offlineSongsCount,
      liveClassText,
    ]
  );

  const currentActIdx = useMemo(() => {
    const idx = COMMERCIAL_ACTS.findIndex(
      (a) => displayTimeSec >= a.startSec && displayTimeSec < a.endSec
    );
    return idx >= 0 ? idx : COMMERCIAL_ACTS.length - 1;
  }, [displayTimeSec]);

  const currentAct = COMMERCIAL_ACTS[currentActIdx];

  useEffect(() => {
    let cancelled = false;
    void preloadCommercialAssets().then((imgs) => {
      if (!cancelled) {
        assetsRef.current = imgs;
        setAssetsReady(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Cleanup any created Object URLs & mic on unmount
  useEffect(() => {
    return () => {
      if (localSongObjectUrlRef.current) URL.revokeObjectURL(localSongObjectUrlRef.current);
      if (localVoiceObjectUrlRef.current) URL.revokeObjectURL(localVoiceObjectUrlRef.current);
      micStreamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  // Resolve Preset Direct-CDN song stream + default chorus drop second
  useEffect(() => {
    if (songPresetId === 'custom_search' || songPresetId === 'custom_file') return;
    const preset = COMMERCIAL_SONG_PRESETS.find((p) => p.id === songPresetId);
    if (!preset) return;

    setAdConfig((prev) => ({
      ...prev,
      customSongLabel: preset.title,
      customSongArtist: preset.artist,
      songStartSec: preset.defaultDropSec,
    }));
    setSongStartSec(preset.defaultDropSec);

    if (!preset.query) {
      setResolvedSongUrl(null);
      return;
    }

    const cached = songResolveCacheRef.current[songPresetId];
    if (cached) {
      setResolvedSongUrl(cached.url);
      setSongStartSec(cached.dropSec);
      return;
    }

    let cancelled = false;
    void fetch(`/api/song-preview?mode=audio&lite=1&direct=json&q=${encodeURIComponent(preset.query)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled) {
          const url =
            data && typeof data.cdnUrl === 'string' && data.cdnUrl.startsWith('https://')
              ? data.cdnUrl
              : null;
          const dropSec =
            data && typeof data.peakStartSec === 'number' && data.peakStartSec > 0
              ? Math.round(data.peakStartSec)
              : preset.defaultDropSec;
          songResolveCacheRef.current[songPresetId] = { url, dropSec };
          setResolvedSongUrl(url);
          setSongStartSec(dropSec);
        }
      })
      .catch(() => {
        if (!cancelled) setResolvedSongUrl(null);
      });
    return () => {
      cancelled = true;
    };
  }, [songPresetId]);

  // Search ANY custom Hindi/English/regional song via existing /api/song-preview
  const handleSearchCustomSong = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const q = customSongQuery.trim();
    if (!q || isSearchingSong) return;
    setIsSearchingSong(true);
    try {
      const res = await fetch(
        `/api/song-preview?mode=search&userRequested=1&q=${encodeURIComponent(q)}`
      );
      if (res.ok) {
        const data = (await res.json()) as {
          results?: CustomSongSearchResult[];
        };
        setCustomSongMatches((data.results || []).slice(0, 5));
      }
    } catch {
    } finally {
      setIsSearchingSong(false);
    }
  };

  const applyCustomSongMatch = (item: CustomSongSearchResult) => {
    if (!item.previewUrl) return;
    const dropSec =
      typeof item.peakStartSec === 'number' && item.peakStartSec > 0
        ? Math.round(item.peakStartSec)
        : 38;
    setSongPresetId('custom_search');
    setResolvedSongUrl(item.previewUrl);
    setSongStartSec(dropSec);
    setAdConfig((prev) => ({
      ...prev,
      customSongLabel: item.trackName,
      customSongArtist: item.artistName,
      songStartSec: dropSec,
    }));
    setCustomSongMatches([]);
  };

  const handleUploadCustomSong = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (localSongObjectUrlRef.current) URL.revokeObjectURL(localSongObjectUrlRef.current);
    const url = URL.createObjectURL(f);
    localSongObjectUrlRef.current = url;
    const cleanName = f.name.replace(/\.[^.]+$/, '').slice(0, 32);
    setSongPresetId('custom_file');
    setResolvedSongUrl(url);
    setSongStartSec(0);
    setAdConfig((prev) => ({
      ...prev,
      customSongLabel: cleanName,
      customSongArtist: 'Custom Uploaded Audio',
      songStartSec: 0,
    }));
  };

  const handleUploadCustomVoice = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (localVoiceObjectUrlRef.current) URL.revokeObjectURL(localVoiceObjectUrlRef.current);
    const url = URL.createObjectURL(f);
    localVoiceObjectUrlRef.current = url;
    setCustomVoiceUrl(url);
    setCustomVoiceName(f.name.slice(0, 28));
    setVoiceEnabled(true);
  };

  const toggleMicVoiceRecording = async () => {
    if (isRecordingVoice) {
      micRecorderRef.current?.stop();
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;
      const chunks: BlobPart[] = [];
      const rec = new MediaRecorder(stream);
      micRecorderRef.current = rec;
      rec.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        micStreamRef.current = null;
        setIsRecordingVoice(false);
        const blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' });
        if (blob.size > 500) {
          if (localVoiceObjectUrlRef.current) URL.revokeObjectURL(localVoiceObjectUrlRef.current);
          const url = URL.createObjectURL(blob);
          localVoiceObjectUrlRef.current = url;
          setCustomVoiceUrl(url);
          setCustomVoiceName('My Mic Recording');
          setVoiceEnabled(true);
          timeSecRef.current = 0;
          setDisplayTimeSec(0);
        }
      };
      // Reset playback to 0:00 and lower speaker TTS so user can narrate smoothly!
      try {
        window.speechSynthesis?.cancel();
      } catch {}
      timeSecRef.current = 0;
      setDisplayTimeSec(0);
      setIsPlaying(true);
      setIsRecordingVoice(true);
      rec.start(250);
    } catch {}
  };

  // Start / Sync Audio Engine (Direct-CDN Song @ songStartSec + Custom Voice + SFX)
  useEffect(() => {
    if (exportState.active || !isPlaying || !soundEnabled) {
      if (audioRef.current) {
        audioRef.current.stop();
        audioRef.current = null;
      }
      return;
    }

    try {
      const engine = new CommercialSoundtrackEngine(() => timeSecRef.current, false);
      engine.setMuted(false);
      engine.setSfxMode(adConfig.sfxMode);
      engine.attachSongCdnUrl(resolvedSongUrl, songStartSec);
      engine.attachCustomVoiceUrl(voiceEnabled ? customVoiceUrl : null);
      engine.start();
      audioRef.current = engine;
    } catch {}

    return () => {
      if (audioRef.current) {
        audioRef.current.stop();
        audioRef.current = null;
      }
    };
  }, [
    isPlaying,
    soundEnabled,
    exportState.active,
    resolvedSongUrl,
    songStartSec,
    customVoiceUrl,
    voiceEnabled,
    adConfig.sfxMode,
  ]);

  // Calibrated Natural SpeechSynthesis Narrator (ONLY active when customVoiceUrl is NOT set)
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const synth = window.speechSynthesis;

    if (
      exportState.active ||
      !isPlaying ||
      !soundEnabled ||
      !voiceEnabled ||
      Boolean(customVoiceUrl) ||
      isRecordingVoice
    ) {
      try {
        synth.cancel();
      } catch {}
      audioRef.current?.setVoiceDucking(false);
      lastSpokenActRef.current = '';
      return;
    }

    // Wait 180ms into playback at act boundaries & skip choppy interruption mid-utterance
    if (lastSpokenActRef.current === currentAct.id) return;
    const actElapsed = displayTimeSec - currentAct.startSec;
    if (actElapsed < 0.14) return;
    if (synth.speaking && Date.now() - speechStartedAtRef.current < 3600) return;

    lastSpokenActRef.current = currentAct.id;
    speechStartedAtRef.current = Date.now();

    try {
      const utt = new SpeechSynthesisUtterance(currentAct.spokenPhonetic);
      utt.rate = 0.98;
      utt.pitch = 1.0;
      utt.volume = 0.94;
      const voices = synth.getVoices?.() || [];
      const pickedVoice =
        voices.find(
          (v) =>
            /en[-_](in|gb|us)/i.test(v.lang) &&
            /natural|neerja|heera|aria|jenny|google/i.test(v.name)
        ) ||
        voices.find((v) => /en[-_]in/i.test(v.lang)) ||
        voices.find((v) => /^en/i.test(v.lang));
      if (pickedVoice) utt.voice = pickedVoice;
      utt.onstart = () => audioRef.current?.setVoiceDucking(true);
      utt.onend = () => audioRef.current?.setVoiceDucking(false);
      utt.onerror = () => audioRef.current?.setVoiceDucking(false);
      synth.speak(utt);
    } catch {
      audioRef.current?.setVoiceDucking(false);
    }
  }, [
    currentAct.id,
    currentAct.spokenPhonetic,
    currentAct.startSec,
    displayTimeSec,
    isPlaying,
    soundEnabled,
    voiceEnabled,
    customVoiceUrl,
    isRecordingVoice,
    exportState.active,
  ]);

  useEffect(() => {
    return () => {
      try {
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
          window.speechSynthesis.cancel();
        }
      } catch {}
    };
  }, []);

  // 60fps Audio-Reactive Silk Canvas Render Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dims = getPreviewDimensions(aspect);
    canvas.width = dims.width;
    canvas.height = dims.height;

    let rafId = 0;
    let lastPerf = performance.now();
    let lastUiSync = 0;

    const renderLoop = (now: number) => {
      const dt = Math.min(0.1, (now - lastPerf) / 1000);
      lastPerf = now;

      if (isPlaying && !exportState.active) {
        timeSecRef.current = (timeSecRef.current + dt) % COMMERCIAL_TOTAL_SEC;
      }

      const bars = audioRef.current?.getFrequencyBars(18) || null;
      renderCommercialFrame(
        ctx,
        dims.width,
        dims.height,
        timeSecRef.current,
        liveData,
        assetsRef.current,
        adConfig,
        bars
      );

      if (now - lastUiSync > 90) {
        lastUiSync = now;
        setDisplayTimeSec(timeSecRef.current);
      }

      rafId = window.requestAnimationFrame(renderLoop);
    };

    rafId = window.requestAnimationFrame(renderLoop);
    return () => window.cancelAnimationFrame(rafId);
  }, [aspect, isPlaying, liveData, assetsReady, exportState.active, adConfig]);

  const seekToTime = useCallback(
    (targetSec: number) => {
      const clamped = Math.max(0, Math.min(COMMERCIAL_TOTAL_SEC - 0.05, targetSec));
      timeSecRef.current = clamped;
      lastSpokenActRef.current = '';
      try {
        window.speechSynthesis?.cancel();
      } catch {}
      audioRef.current?.notifySeek(clamped);
      setDisplayTimeSec(clamped);
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          renderCommercialFrame(
            ctx,
            canvas.width,
            canvas.height,
            clamped,
            liveData,
            assetsRef.current,
            adConfig
          );
        }
      }
    },
    [liveData, adConfig]
  );

  const handleTriggerSfx = useCallback(
    (sfx: MemeSfxId) => {
      if (!soundEnabled) setSoundEnabled(true);
      if (audioRef.current) {
        audioRef.current.triggerMemeSfx(sfx);
      } else {
        try {
          const oneShot = new CommercialSoundtrackEngine(() => timeSecRef.current, false);
          oneShot.setSfxMode(adConfig.sfxMode === 'off' ? 'saas_glass' : adConfig.sfxMode);
          oneShot.triggerMemeSfx(sfx);
          window.setTimeout(() => oneShot.stop(), 800);
        } catch {}
      }
    },
    [soundEnabled, adConfig.sfxMode]
  );

  const cycleAspect = () => {
    setAspect((cur) => (cur === '16:9' ? '9:16' : cur === '9:16' ? '1:1' : '16:9'));
  };

  const handleCopySharePitch = async () => {
    const pitch = [
      `✦ *ikA's WORLD — Official ABES CSE Campus Super Portal*`,
      `📄 Split Exam Command Desk (${solvedPapersCount} Subjects + 10 End-Term PYQ PDFs)`,
      `🤖 Gemini Hinglish Photo/PDF Doubt Solver + 75% Bunk Calculator`,
      `🎧 Custom Offline Music (${catalogSongsCount} songs • 0 Origin Waste)`,
      `🧭 Interactive 5-Block Map + Real Photo Cabins`,
      `🔗 Launch: https://ki-world.vercel.app`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(pitch);
      setCopyToast('✓ Caption Copied!');
    } catch {
      setCopyToast('https://ki-world.vercel.app');
    }
    window.setTimeout(() => setCopyToast(''), 2500);
  };

  const handleExportVideoAd = async () => {
    if (exportState.active || typeof document === 'undefined') return;

    const { width: w, height: h } = getExportDimensions(aspect);
    const offCanvas = document.createElement('canvas');
    offCanvas.width = w;
    offCanvas.height = h;
    const octx = offCanvas.getContext('2d');

    if (!octx || typeof offCanvas.captureStream !== 'function' || typeof MediaRecorder === 'undefined') {
      setExportState({
        active: false,
        pct: 0,
        note: 'Direct browser video export unsupported here — use Screen Recording in Fullscreen!',
      });
      window.setTimeout(() => setExportState({ active: false, pct: 0, note: '' }), 4000);
      return;
    }

    const mimeOptions = [
      { mime: 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', ext: 'mp4' },
      { mime: 'video/mp4', ext: 'mp4' },
      { mime: 'video/webm;codecs=vp9,opus', ext: 'webm' },
      { mime: 'video/webm;codecs=vp8,opus', ext: 'webm' },
      { mime: 'video/webm', ext: 'webm' },
    ];
    const picked = mimeOptions.find((m) => MediaRecorder.isTypeSupported(m.mime));
    if (!picked) {
      setExportState({ active: false, pct: 0, note: 'No supported MP4/WebM encoder found.' });
      window.setTimeout(() => setExportState({ active: false, pct: 0, note: '' }), 4000);
      return;
    }

    if (audioRef.current) {
      audioRef.current.stop();
      audioRef.current = null;
    }
    try {
      window.speechSynthesis?.cancel();
    } catch {}

    const exportDurationSec = COMMERCIAL_TOTAL_SEC;
    let exportElapsed = 0;
    let exportAudio: CommercialSoundtrackEngine | null = null;
    const combinedStream = new MediaStream();
    const videoStream = offCanvas.captureStream(30);
    videoStream.getVideoTracks().forEach((tr) => combinedStream.addTrack(tr));

    try {
      exportAudio = new CommercialSoundtrackEngine(() => exportElapsed, true);
      exportAudio.setMuted(false);
      exportAudio.setSfxMode(adConfig.sfxMode);
      exportAudio.attachSongCdnUrl(resolvedSongUrl, songStartSec);
      if (voiceEnabled && customVoiceUrl) {
        exportAudio.attachCustomVoiceUrl(customVoiceUrl);
      }
      const aStream = exportAudio.getAudioStream();
      if (aStream) {
        aStream.getAudioTracks().forEach((tr) => combinedStream.addTrack(tr));
      }
    } catch {}

    const recorder = new MediaRecorder(combinedStream, {
      mimeType: picked.mime,
      videoBitsPerSecond: 8_000_000,
    });
    const chunks: BlobPart[] = [];
    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };
    const donePromise = new Promise<void>((resolve) => {
      recorder.onstop = () => resolve();
    });

    setExportState({
      active: true,
      pct: 0,
      note: `Rendering ${w}x${h} ${picked.ext.toUpperCase()} (${adConfig.customSongLabel || 'Custom Mix'})...`,
    });

    recorder.start(250);
    exportAudio?.start();

    const startWall = performance.now();
    await new Promise<void>((resolveRender) => {
      const stepFrame = () => {
        exportElapsed = (performance.now() - startWall) / 1000;
        const clampedT = Math.min(exportDurationSec - 0.01, exportElapsed);
        const bars = exportAudio?.getFrequencyBars(18) || null;
        renderCommercialFrame(octx, w, h, clampedT, liveData, assetsRef.current, adConfig, bars);

        const prevCanvas = canvasRef.current;
        const pctx = prevCanvas?.getContext('2d');
        if (prevCanvas && pctx) {
          pctx.drawImage(offCanvas, 0, 0, prevCanvas.width, prevCanvas.height);
        }

        const pct = Math.min(99, Math.round((exportElapsed / exportDurationSec) * 100));
        setExportState({
          active: true,
          pct,
          note: `Rendering ${w}x${h} ${picked.ext.toUpperCase()}... ${pct}% (${Math.floor(clampedT)}s / ${exportDurationSec}s)`,
        });

        if (exportElapsed < exportDurationSec) {
          window.requestAnimationFrame(stepFrame);
        } else {
          resolveRender();
        }
      };
      window.requestAnimationFrame(stepFrame);
    });

    exportAudio?.stop();
    recorder.stop();
    await donePromise;

    const blob = new Blob(chunks, { type: picked.mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ikA-World-TV-Commercial-${aspect.replace(':', 'x')}.${picked.ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 20000);

    setExportState({
      active: false,
      pct: 100,
      note: `✓ Ready! Exported ${picked.ext.toUpperCase()} (${(blob.size / (1024 * 1024)).toFixed(2)} MB) with Song @ ${songStartSec}s${customVoiceUrl ? ' + Your Voiceover' : ''}!`,
    });
    window.setTimeout(() => setExportState({ active: false, pct: 0, note: '' }), 5500);
  };

  return (
    <div
      data-testid="website-showcase-ad"
      data-scene-index={currentActIdx}
      data-scene-id={currentAct.id}
      data-aspect={aspect}
      className="fixed inset-0 z-[920] bg-black/94 backdrop-blur-2xl flex flex-col items-center justify-center p-2 sm:p-4 select-none animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-label="ikA World Silk Motion Studio & Custom Ad Player"
    >
      <div className="w-full max-w-5xl flex flex-col gap-2 max-h-[98vh]">
        {/* STUDIO TOP HEADER */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/45 text-emerald-200 font-bold text-[11px] tracking-wide flex items-center gap-1.5">
              <span>✦</span>
              <span>ikA CUSTOM SILK AD • {COMMERCIAL_TOTAL_SEC}s</span>
            </span>
            <span className="text-xs font-mono text-slate-400 hidden sm:inline">
              {currentAct.label}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <select
              aria-label="Choose Ad Song"
              data-testid="ad-song-select"
              value={songPresetId}
              onChange={(e) => setSongPresetId(e.target.value)}
              className="px-2.5 py-1 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] border border-white/15 text-[11px] font-semibold text-white outline-none cursor-pointer max-w-[190px]"
              title="Pick preset song or customize any song inside Configure"
            >
              {COMMERCIAL_SONG_PRESETS.map((p) => (
                <option key={p.id} value={p.id} className="bg-slate-950 text-white">
                  {p.label}
                </option>
              ))}
              {songPresetId === 'custom_search' && (
                <option value="custom_search" className="bg-slate-950 text-emerald-300">
                  🎵 {adConfig.customSongLabel}
                </option>
              )}
              {songPresetId === 'custom_file' && (
                <option value="custom_file" className="bg-slate-950 text-amber-300">
                  📁 {adConfig.customSongLabel}
                </option>
              )}
            </select>

            <button
              type="button"
              data-testid="ad-customize-toggle"
              onClick={() => setShowConfigurator((s) => !s)}
              className={`px-2.5 py-1 rounded-xl border text-[11px] font-bold cursor-pointer transition ${
                showConfigurator
                  ? 'bg-emerald-500/25 border-emerald-400/50 text-emerald-100'
                  : 'bg-white/[0.08] border-white/15 text-slate-200 hover:text-white'
              }`}
            >
              🎨 Customize Song &amp; Voice
            </button>

            <button
              type="button"
              data-testid="ad-aspect-toggle"
              onClick={cycleAspect}
              className="px-2.5 py-1 rounded-xl bg-white/[0.08] hover:bg-white/[0.16] border border-white/15 text-[11px] font-bold text-white cursor-pointer transition"
            >
              {aspect === '16:9' ? '📺 16:9' : aspect === '9:16' ? '📱 9:16' : '🟦 1:1'}
            </button>

            <button
              type="button"
              data-testid="ad-voice-toggle"
              onClick={() => setVoiceEnabled((v) => !v)}
              className={`px-2.5 py-1 rounded-xl border text-[11px] font-bold cursor-pointer transition ${
                voiceEnabled && soundEnabled
                  ? 'bg-cyan-500/25 border-cyan-400/50 text-cyan-100'
                  : 'bg-white/[0.08] border-white/15 text-slate-300 hover:text-white'
              }`}
              title="Toggle Voiceover Narration"
            >
              {voiceEnabled && soundEnabled
                ? customVoiceUrl
                  ? '🎙️ My Voice ON'
                  : '🎙️ AI Voice ON'
                : '🎙️ Voice Off'}
            </button>

            <button
              type="button"
              onClick={() => setSoundEnabled((s) => !s)}
              className={`px-2.5 py-1 rounded-xl border text-[11px] font-bold cursor-pointer transition ${
                soundEnabled
                  ? 'bg-emerald-500/25 border-emerald-400/50 text-emerald-100'
                  : 'bg-white/[0.08] border-white/15 text-slate-300 hover:text-white'
              }`}
            >
              {soundEnabled ? '🔊 Audio' : '🔇 Muted'}
            </button>

            <button
              type="button"
              data-testid="ad-close-btn"
              onClick={onClose}
              className="w-7 h-7 rounded-xl bg-white/[0.08] hover:bg-rose-500/40 border border-white/15 text-xs font-bold text-white flex items-center justify-center cursor-pointer transition"
              aria-label="Close website commercial studio"
            >
              ✕
            </button>
          </div>
        </div>

        {/* FULL SONG + VOICE + VISUAL CONFIGURATOR DRAWER */}
        {showConfigurator && (
          <div className="rounded-2xl bg-slate-950/95 border border-emerald-400/35 p-3 space-y-2.5 text-xs overflow-y-auto max-h-[34vh]">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {/* CUSTOM SONG SEARCH & CHORUS OFFSET */}
              <div className="space-y-1.5 rounded-xl bg-white/[0.04] border border-white/10 p-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase text-emerald-300 font-bold">
                    🎵 Custom Ad Song &amp; Chorus Drop
                  </span>
                  <button
                    type="button"
                    onClick={() => songFileInputRef.current?.click()}
                    className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[10px] text-white cursor-pointer"
                  >
                    📁 Upload MP3
                  </button>
                  <input
                    ref={songFileInputRef}
                    type="file"
                    accept="audio/*"
                    onChange={handleUploadCustomSong}
                    className="hidden"
                  />
                </div>

                <form onSubmit={(e) => void handleSearchCustomSong(e)} className="flex gap-1.5">
                  <input
                    type="text"
                    data-testid="ad-custom-song-input"
                    value={customSongQuery}
                    onChange={(e) => setCustomSongQuery(e.target.value)}
                    placeholder="Search ANY Hindi/English song (e.g. Lollipop Lagelu, Tum Se Hi)..."
                    className="flex-1 px-2.5 py-1 rounded-lg bg-black/50 border border-white/15 text-[11px] text-white outline-none focus:border-emerald-400/60"
                  />
                  <button
                    type="submit"
                    data-testid="ad-custom-song-search-btn"
                    disabled={isSearchingSong}
                    className="px-2.5 py-1 rounded-lg bg-emerald-500 text-black font-bold text-[11px] cursor-pointer disabled:opacity-50"
                  >
                    {isSearchingSong ? '...' : 'Search'}
                  </button>
                </form>

                {customSongMatches.length > 0 && (
                  <div className="space-y-1 max-h-24 overflow-y-auto pt-1">
                    {customSongMatches.map((m, idx) => (
                      <button
                        key={`${m.trackName}-${idx}`}
                        type="button"
                        onClick={() => applyCustomSongMatch(m)}
                        className="w-full text-left px-2 py-1 rounded-lg bg-white/[0.06] hover:bg-emerald-500/25 border border-white/10 text-[11px] text-white flex items-center justify-between cursor-pointer"
                      >
                        <span className="truncate">
                          🎵 {m.trackName} — <span className="text-slate-400">{m.artistName}</span>
                        </span>
                        <span className="text-[10px] font-mono text-emerald-300 flex-shrink-0 ml-2">
                          Use Song
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                <div className="flex items-center gap-2 pt-0.5">
                  <span className="text-[10px] font-mono text-slate-300 whitespace-nowrap">
                    Chorus Offset: {songStartSec}s
                  </span>
                  <input
                    type="range"
                    data-testid="ad-song-offset-slider"
                    min={0}
                    max={150}
                    value={songStartSec}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setSongStartSec(val);
                      setAdConfig((prev) => ({ ...prev, songStartSec: val }));
                    }}
                    className="flex-1 accent-emerald-400 cursor-pointer"
                  />
                </div>
              </div>

              {/* CUSTOM VOICEOVER RECORDER / UPLOAD + STYLE CONTROLS */}
              <div className="space-y-2 rounded-xl bg-white/[0.04] border border-white/10 p-2.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-[10px] font-mono uppercase text-cyan-300 font-bold">
                    🎙️ Voiceover Track (Baked into Exported MP4!)
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => void toggleMicVoiceRecording()}
                      className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer ${
                        isRecordingVoice
                          ? 'bg-rose-500 text-white animate-pulse'
                          : 'bg-cyan-500/20 border border-cyan-400/40 text-cyan-100'
                      }`}
                    >
                      {isRecordingVoice ? '⏹ Stop Mic' : '🔴 Record Voice'}
                    </button>
                    <button
                      type="button"
                      onClick={() => voiceFileInputRef.current?.click()}
                      className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[10px] text-white cursor-pointer"
                    >
                      📁 Voice File
                    </button>
                    {customVoiceUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          setCustomVoiceUrl(null);
                          setCustomVoiceName('');
                        }}
                        className="px-1.5 py-0.5 rounded bg-rose-500/25 text-[10px] text-rose-200 cursor-pointer"
                      >
                        ✕
                      </button>
                    )}
                    <input
                      ref={voiceFileInputRef}
                      type="file"
                      accept="audio/*"
                      onChange={handleUploadCustomVoice}
                      className="hidden"
                    />
                  </div>
                </div>
                <div className="text-[10px] text-slate-300 truncate">
                  {customVoiceUrl
                    ? `Active Voice Track: ${customVoiceName} (Auto-ducks music & exports in MP4)`
                    : 'Mode: Synced Built-In AI Narrator + Teleprompter (Record mic or upload audio to bake voice into MP4!)'}
                </div>

                <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-white/10">
                  {(Object.keys(COMMERCIAL_THEMES) as CommercialThemeId[]).map((tid) => (
                    <button
                      key={tid}
                      type="button"
                      data-testid={`ad-theme-${tid}`}
                      onClick={() => setAdConfig((prev) => ({ ...prev, themeId: tid }))}
                      className={`px-2 py-0.5 rounded-lg text-[10px] font-bold border cursor-pointer ${
                        adConfig.themeId === tid
                          ? 'bg-white text-black border-white'
                          : 'bg-white/[0.06] text-slate-200 border-white/15'
                      }`}
                    >
                      {COMMERCIAL_THEMES[tid].label}
                    </button>
                  ))}
                  {(
                    [
                      { id: 'saas_glass', label: '💎 Silk SFX' },
                      { id: 'meme_hype', label: '💥 Meme SFX' },
                      { id: 'off', label: '🔇 No SFX' },
                    ] as Array<{ id: CommercialSfxMode; label: string }>
                  ).map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      data-testid={`ad-sfxmode-${mode.id}`}
                      onClick={() => setAdConfig((prev) => ({ ...prev, sfxMode: mode.id }))}
                      className={`px-2 py-0.5 rounded-lg text-[10px] font-bold border cursor-pointer ${
                        adConfig.sfxMode === mode.id
                          ? 'bg-emerald-400 text-black border-emerald-300'
                          : 'bg-white/[0.06] text-slate-200 border-white/15'
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      setAdConfig((prev) => ({
                        ...prev,
                        showVoiceCaptions: !prev.showVoiceCaptions,
                      }))
                    }
                    className={`px-2 py-0.5 rounded-lg text-[10px] font-bold border cursor-pointer ${
                      adConfig.showVoiceCaptions
                        ? 'bg-cyan-400 text-black border-cyan-300'
                        : 'bg-white/[0.06] text-slate-200 border-white/15'
                    }`}
                  >
                    {adConfig.showVoiceCaptions ? '💬 Captions ON' : '💬 Off'}
                  </button>
                </div>

                <input
                  type="text"
                  value={adConfig.customTagline || ''}
                  onChange={(e) => setAdConfig((prev) => ({ ...prev, customTagline: e.target.value }))}
                  placeholder="Custom opening tagline..."
                  className="w-full px-2.5 py-1 rounded-lg bg-black/45 border border-white/15 text-[11px] text-white outline-none focus:border-emerald-400/50"
                />
              </div>
            </div>
          </div>
        )}

        {/* MAIN 60FPS VIDEO CANVAS */}
        <div className="relative flex-1 min-h-0 flex items-center justify-center bg-[#02080c] rounded-3xl border border-white/15 shadow-[0_0_80px_rgba(16,185,129,0.12)] overflow-hidden p-2">
          <canvas
            ref={canvasRef}
            onClick={() => setIsPlaying((p) => !p)}
            className={`max-h-[58vh] w-auto max-w-full rounded-2xl shadow-2xl cursor-pointer transition-all duration-300 ${
              aspect === '9:16'
                ? 'aspect-[9/16]'
                : aspect === '1:1'
                ? 'aspect-square'
                : 'aspect-video'
            }`}
          />

          {onNavigate && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigate(currentAct.ctaView);
              }}
              className="absolute bottom-4 right-4 px-3.5 py-1.5 rounded-full bg-emerald-400/95 hover:bg-emerald-300 text-black font-black text-[11px] shadow-xl cursor-pointer transition active:scale-95"
            >
              {currentAct.ctaLabel}
            </button>
          )}
        </div>

        {/* CHAPTER TIMELINE + LIVE TELEPROMPTER + EXPORT */}
        <div className="rounded-2xl bg-black/75 border border-white/15 p-3 space-y-2 backdrop-blur-md">
          {exportState.note && (
            <div className="text-[11px] font-mono text-emerald-100 px-3 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-400/35">
              {exportState.note}
            </div>
          )}

          {/* Crisp Live Script Teleprompter Bar */}
          <div className="flex items-center justify-between gap-2 px-2.5 py-1 rounded-xl bg-white/[0.04] border border-white/[0.08] text-[11px]">
            <span className="text-slate-200 truncate">
              <span className="text-cyan-300 font-bold mr-1.5">🎙️ Script:</span>
              &ldquo;{currentAct.voiceScript}&rdquo;
            </span>
            <button
              type="button"
              data-testid="meme-sfx-vine_boom"
              onClick={() =>
                handleTriggerSfx(
                  adConfig.sfxMode === 'meme_hype' ? 'vine_boom' : 'sparkle_chime'
                )
              }
              className="px-2 py-0.5 rounded bg-amber-400/20 border border-amber-300/35 text-[10px] font-bold text-amber-100 flex-shrink-0 cursor-pointer"
            >
              {adConfig.sfxMode === 'meme_hype' ? '💥 Boom' : '✨ Chime'}
            </button>
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-8 gap-1">
            {COMMERCIAL_ACTS.map((actItem, idx) => {
              const active = idx === currentActIdx;
              return (
                <button
                  key={actItem.id}
                  type="button"
                  onClick={() =>
                    seekToTime(
                      actItem.startSec +
                        Math.min(0.75, (actItem.endSec - actItem.startSec) * 0.28)
                    )
                  }
                  className={`px-1.5 py-1 rounded-lg text-[10px] font-bold truncate cursor-pointer border transition ${
                    active
                      ? 'bg-emerald-400 text-black border-emerald-300 shadow'
                      : 'bg-white/[0.05] text-slate-300 hover:bg-white/[0.12] border-white/10'
                  }`}
                >
                  {actItem.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  const target =
                    COMMERCIAL_ACTS[
                      (currentActIdx - 1 + COMMERCIAL_ACTS.length) % COMMERCIAL_ACTS.length
                    ];
                  seekToTime(
                    target.startSec + Math.min(0.75, (target.endSec - target.startSec) * 0.28)
                  );
                }}
                className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white cursor-pointer"
              >
                ⏮ Prev
              </button>
              <button
                type="button"
                data-testid="ad-play-pause-btn"
                onClick={() => setIsPlaying((p) => !p)}
                className="px-3.5 py-1.5 rounded-xl bg-white text-black hover:bg-emerald-100 text-xs font-black cursor-pointer"
              >
                {isPlaying ? '⏸ Pause' : '▶ Play'}
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = COMMERCIAL_ACTS[(currentActIdx + 1) % COMMERCIAL_ACTS.length];
                  seekToTime(
                    target.startSec + Math.min(0.75, (target.endSec - target.startSec) * 0.28)
                  );
                }}
                className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white cursor-pointer"
              >
                Next ⏭
              </button>
              <span className="text-[11px] font-mono text-slate-300 ml-1">
                {formatSecClock(displayTimeSec)} / {formatSecClock(COMMERCIAL_TOTAL_SEC)}
              </span>
              <span className="hidden md:inline text-[10px] font-mono text-emerald-300/85 ml-2">
                • 🎵 {adConfig.customSongLabel} {resolvedSongUrl ? `@ ${songStartSec}s (Direct CDN)` : '(Synth)'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                data-testid="ad-copy-caption-btn"
                onClick={() => void handleCopySharePitch()}
                className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-[11px] font-bold text-white cursor-pointer transition"
              >
                {copyToast || '📋 Copy Caption'}
              </button>
              <button
                type="button"
                data-testid="ad-export-video-btn"
                disabled={exportState.active}
                onClick={() => void handleExportVideoAd()}
                className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 hover:brightness-110 disabled:opacity-60 text-black text-[11px] font-black cursor-pointer transition shadow"
              >
                {exportState.active
                  ? `⏳ Exporting ${exportState.pct}%`
                  : `📹 Export ${aspect === '16:9' ? '1080p HD' : aspect} Video Ad`}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
