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
  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(false);
  const [songPresetId, setSongPresetId] = useState<string>('heeriye');
  const [resolvedSongUrl, setResolvedSongUrl] = useState<string | null>(null);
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
  const songResolveCacheRef = useRef<Record<string, string | null>>({});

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

  // Resolve Direct-CDN song stream cleanly (cached per preset -> 0 Origin audio bytes!)
  useEffect(() => {
    const preset = COMMERCIAL_SONG_PRESETS.find((p) => p.id === songPresetId);
    if (!preset?.query) {
      setResolvedSongUrl(null);
      return;
    }
    if (songPresetId in songResolveCacheRef.current) {
      setResolvedSongUrl(songResolveCacheRef.current[songPresetId]);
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
              : data && typeof data.audioUrl === 'string' && data.audioUrl.startsWith('https://')
              ? data.audioUrl
              : null;
          songResolveCacheRef.current[songPresetId] = url;
          setResolvedSongUrl(url);
        }
      })
      .catch(() => {
        if (!cancelled) setResolvedSongUrl(null);
      });
    return () => {
      cancelled = true;
    };
  }, [songPresetId]);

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
      engine.attachSongCdnUrl(resolvedSongUrl);
      engine.start();
      audioRef.current = engine;
    } catch {}

    return () => {
      if (audioRef.current) {
        audioRef.current.stop();
        audioRef.current = null;
      }
    };
  }, [isPlaying, soundEnabled, exportState.active, resolvedSongUrl, adConfig.sfxMode]);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const synth = window.speechSynthesis;

    if (exportState.active || !isPlaying || !soundEnabled || !voiceEnabled) {
      try {
        synth.cancel();
      } catch {}
      audioRef.current?.setVoiceDucking(false);
      lastSpokenActRef.current = '';
      return;
    }

    if (lastSpokenActRef.current === currentAct.id) return;
    lastSpokenActRef.current = currentAct.id;

    try {
      synth.cancel();
      const utt = new SpeechSynthesisUtterance(currentAct.voiceScript);
      utt.rate = 1.08;
      utt.pitch = 1.02;
      utt.volume = 0.92;
      const voices = synth.getVoices?.() || [];
      const pickedVoice =
        voices.find((v) => /en[-_](in|gb|us)/i.test(v.lang) && /natural|google|aria|zira/i.test(v.name)) ||
        voices.find((v) => /^en/i.test(v.lang));
      if (pickedVoice) utt.voice = pickedVoice;
      utt.onstart = () => audioRef.current?.setVoiceDucking(true);
      utt.onend = () => audioRef.current?.setVoiceDucking(false);
      utt.onerror = () => audioRef.current?.setVoiceDucking(false);
      synth.speak(utt);
    } catch {
      audioRef.current?.setVoiceDucking(false);
    }
  }, [currentAct.id, currentAct.voiceScript, isPlaying, soundEnabled, voiceEnabled, exportState.active]);

  useEffect(() => {
    return () => {
      try {
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
          window.speechSynthesis.cancel();
        }
      } catch {}
    };
  }, []);

  // 60fps Silk Canvas Loop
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

      renderCommercialFrame(
        ctx,
        dims.width,
        dims.height,
        timeSecRef.current,
        liveData,
        assetsRef.current,
        adConfig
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
      `✦ *ikA's WORLD — Campus Super-AI Showcase*`,
      `📄 Split Exam Command Desk (${solvedPapersCount} Subjects + 10 End-Term PYQ PDFs)`,
      `🤖 Gemini Hinglish Photo/PDF Doubt Solver`,
      `🎧 Direct-CDN Offline Music (${catalogSongsCount} songs • Zero Origin Waste)`,
      `🧭 Interactive 5-Block Map + Real Photo Cabins`,
      `🔗 Launch: https://ki-world.vercel.app`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(pitch);
      setCopyToast('✓ Share Caption Copied!');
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
        note: 'Direct browser video export unsupported here — record in Fullscreen!',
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
      exportAudio.attachSongCdnUrl(resolvedSongUrl);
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
      note: `Rendering ${w}x${h} ${picked.ext.toUpperCase()} Silk Showcase Spot...`,
    });

    recorder.start(250);
    exportAudio?.start();

    const startWall = performance.now();
    await new Promise<void>((resolveRender) => {
      const stepFrame = () => {
        exportElapsed = (performance.now() - startWall) / 1000;
        const clampedT = Math.min(exportDurationSec - 0.01, exportElapsed);
        renderCommercialFrame(octx, w, h, clampedT, liveData, assetsRef.current, adConfig);

        const prevCanvas = canvasRef.current;
        const pctx = prevCanvas?.getContext('2d');
        if (prevCanvas && pctx) {
          pctx.drawImage(offCanvas, 0, 0, prevCanvas.width, prevCanvas.height);
        }

        const pct = Math.min(99, Math.round((exportElapsed / exportDurationSec) * 100));
        setExportState({
          active: true,
          pct,
          note: `Rendering ${w}x${h} ${picked.ext.toUpperCase()} Spot... ${pct}% (${Math.floor(clampedT)}s / ${exportDurationSec}s)`,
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
      note: `✓ Ready! Exported ${picked.ext.toUpperCase()} (${(blob.size / (1024 * 1024)).toFixed(2)} MB) with Audio & Configured Style!`,
    });
    window.setTimeout(() => setExportState({ active: false, pct: 0, note: '' }), 5000);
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
      aria-label="ikA World Silk Motion Studio & Ad Player"
    >
      <div className="w-full max-w-5xl flex flex-col gap-2.5 max-h-[97vh]">
        {/* STUDIO TOP HEADER */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/45 text-emerald-200 font-bold text-[11px] tracking-wide flex items-center gap-1.5">
              <span>✦</span>
              <span>ikA SILK MOTION SPOT • {COMMERCIAL_TOTAL_SEC}s</span>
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
              className="px-2.5 py-1 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] border border-white/15 text-[11px] font-semibold text-white outline-none cursor-pointer"
              title="Choose Direct-CDN Website Song or Studio Beat"
            >
              {COMMERCIAL_SONG_PRESETS.map((p) => (
                <option key={p.id} value={p.id} className="bg-slate-950 text-white">
                  {p.label}
                </option>
              ))}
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
              🎨 Configure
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
              {voiceEnabled && soundEnabled ? '🎙️ Voice ON' : '🎙️ Voice'}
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

        {/* EXPANDABLE CUSTOMIZE CONFIGURATOR BAR (THEME, SFX MODE, CAPTIONS, CUSTOM TAGLINE) */}
        {showConfigurator && (
          <div className="rounded-2xl bg-slate-950/90 border border-emerald-400/30 p-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
            <div className="space-y-1">
              <div className="text-[10px] font-mono uppercase text-slate-400">Theme Palette</div>
              <div className="flex flex-wrap gap-1">
                {(Object.keys(COMMERCIAL_THEMES) as CommercialThemeId[]).map((tid) => (
                  <button
                    key={tid}
                    type="button"
                    data-testid={`ad-theme-${tid}`}
                    onClick={() => setAdConfig((prev) => ({ ...prev, themeId: tid }))}
                    className={`px-2 py-1 rounded-lg text-[10px] font-bold border cursor-pointer transition ${
                      adConfig.themeId === tid
                        ? 'bg-white text-black border-white'
                        : 'bg-white/[0.06] text-slate-200 border-white/15'
                    }`}
                  >
                    {COMMERCIAL_THEMES[tid].label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <div className="text-[10px] font-mono uppercase text-slate-400">SFX Audio Style</div>
              <div className="flex flex-wrap gap-1">
                {(
                  [
                    { id: 'saas_glass', label: '💎 Silk SaaS' },
                    { id: 'meme_hype', label: '💥 Meme Hype' },
                    { id: 'off', label: '🔇 Off' },
                  ] as Array<{ id: CommercialSfxMode; label: string }>
                ).map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    data-testid={`ad-sfxmode-${mode.id}`}
                    onClick={() => setAdConfig((prev) => ({ ...prev, sfxMode: mode.id }))}
                    className={`px-2 py-1 rounded-lg text-[10px] font-bold border cursor-pointer transition ${
                      adConfig.sfxMode === mode.id
                        ? 'bg-emerald-400 text-black border-emerald-300'
                        : 'bg-white/[0.06] text-slate-200 border-white/15'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <div className="text-[10px] font-mono uppercase text-slate-400">Custom Hero Tagline</div>
              <input
                type="text"
                value={adConfig.customTagline || ''}
                onChange={(e) => setAdConfig((prev) => ({ ...prev, customTagline: e.target.value }))}
                placeholder="Your custom opening line..."
                className="w-full px-2.5 py-1 rounded-lg bg-white/[0.08] border border-white/15 text-[11px] text-white outline-none focus:border-emerald-400/50"
              />
            </div>

            <div className="space-y-1">
              <div className="text-[10px] font-mono uppercase text-slate-400">Visual Captions &amp; SFX Test</div>
              <div className="flex flex-wrap gap-1">
                <button
                  type="button"
                  onClick={() => setAdConfig((prev) => ({ ...prev, showVoiceCaptions: !prev.showVoiceCaptions }))}
                  className={`px-2 py-1 rounded-lg text-[10px] font-bold border cursor-pointer ${
                    adConfig.showVoiceCaptions
                      ? 'bg-cyan-400 text-black border-cyan-300'
                      : 'bg-white/[0.06] text-slate-200 border-white/15'
                  }`}
                >
                  {adConfig.showVoiceCaptions ? '💬 Captions ON' : '💬 Captions Off'}
                </button>
                <button
                  type="button"
                  data-testid="meme-sfx-vine_boom"
                  onClick={() => handleTriggerSfx(adConfig.sfxMode === 'meme_hype' ? 'vine_boom' : 'sparkle_chime')}
                  className="px-2 py-1 rounded-lg bg-amber-400/20 border border-amber-300/40 text-[10px] font-bold text-amber-100 cursor-pointer"
                >
                  🔊 Test SFX
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MAIN 60FPS VIDEO CANVAS */}
        <div className="relative flex-1 min-h-0 flex items-center justify-center bg-[#02080c] rounded-3xl border border-white/15 shadow-[0_0_80px_rgba(16,185,129,0.12)] overflow-hidden p-2">
          <canvas
            ref={canvasRef}
            onClick={() => setIsPlaying((p) => !p)}
            className={`max-h-[60vh] w-auto max-w-full rounded-2xl shadow-2xl cursor-pointer transition-all duration-300 ${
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

        {/* CHAPTER TIMELINE + EXPORT DECK */}
        <div className="rounded-2xl bg-black/75 border border-white/15 p-3 space-y-2 backdrop-blur-md">
          {exportState.note && (
            <div className="text-[11px] font-mono text-emerald-100 px-3 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-400/35">
              {exportState.note}
            </div>
          )}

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
              <span className="hidden md:inline text-[10px] font-mono text-emerald-300/80 ml-2">
                {resolvedSongUrl ? '• 🎵 CDN Song Synced (0 Origin)' : '• 🎹 120 BPM Silk Lounge Mix'}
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
