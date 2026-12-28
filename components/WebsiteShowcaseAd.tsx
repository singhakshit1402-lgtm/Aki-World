'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  COMMERCIAL_ACTS,
  COMMERCIAL_TOTAL_SEC,
  CommercialSoundtrackEngine,
  getActiveVoiceCue,
  getVoiceCuesForLang,
  preloadCommercialAssets,
  renderCommercialFrame,
  type CommercialAspect,
  type CommercialImageMap,
  type CommercialLiveData,
  type CommercialTargetView,
  type CommercialVoiceLang,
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
  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(true);
  const [voiceLang, setVoiceLang] = useState<CommercialVoiceLang>('hinglish');
  const [captionsEnabled, setCaptionsEnabled] = useState<boolean>(true);
  const [displayTimeSec, setDisplayTimeSec] = useState<number>(0);
  const [assetsReady, setAssetsReady] = useState<boolean>(false);
  const [copyToast, setCopyToast] = useState<string>('');
  const [exportState, setExportState] = useState<{
    active: boolean;
    pct: number;
    note: string;
  }>({ active: false, pct: 0, note: '' });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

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
  const activeVoiceInfo = useMemo(() => getActiveVoiceCue(displayTimeSec, voiceLang), [displayTimeSec, voiceLang]);
  const currentLangCues = useMemo(() => getVoiceCuesForLang(voiceLang), [voiceLang]);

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

  // Dual-Stem Audio Engine (/ad_bg_exact.mp3 + /ad_voice_studio.wav)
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
      engine.setVoiceLang(voiceLang);
      engine.setVoiceEnabled(voiceEnabled);
      void engine.start();
      audioRef.current = engine;
    } catch {}

    return () => {
      if (audioRef.current) {
        audioRef.current.stop();
        audioRef.current = null;
      }
    };
  }, [isPlaying, soundEnabled, exportState.active]);

  useEffect(() => {
    audioRef.current?.setVoiceEnabled(voiceEnabled);
  }, [voiceEnabled]);

  useEffect(() => {
    audioRef.current?.setVoiceLang(voiceLang);
  }, [voiceLang]);

  // 60fps Canvas Motion Loop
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
        bars,
        captionsEnabled,
        voiceLang
      );

      if (now - lastUiSync > 70) {
        lastUiSync = now;
        setDisplayTimeSec(timeSecRef.current);
      }

      rafId = window.requestAnimationFrame(renderLoop);
    };

    rafId = window.requestAnimationFrame(renderLoop);
    return () => window.cancelAnimationFrame(rafId);
  }, [aspect, isPlaying, liveData, assetsReady, exportState.active, captionsEnabled, voiceLang]);

  const seekToTime = useCallback(
    (targetSec: number) => {
      const clamped = Math.max(0, Math.min(COMMERCIAL_TOTAL_SEC - 0.05, targetSec));
      timeSecRef.current = clamped;
      audioRef.current?.resumeOnUserGesture();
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
            null,
            captionsEnabled,
            voiceLang
          );
        }
      }
    },
    [liveData, captionsEnabled, voiceLang]
  );

  const cycleAspect = () => {
    setAspect((cur) => (cur === '16:9' ? '9:16' : cur === '9:16' ? '1:1' : '16:9'));
  };

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText('https://ki-world.vercel.app');
      setCopyToast('✓ Link Copied!');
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
        note: 'Direct browser video export unsupported here — use Screen Recording on this device!',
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
      exportAudio.setVoiceLang(voiceLang);
      exportAudio.setVoiceEnabled(voiceEnabled);
      await exportAudio.preloadAudioBuffers();
      const aStream = exportAudio.getAudioStream();
      if (aStream) {
        aStream.getAudioTracks().forEach((tr) => combinedStream.addTrack(tr));
      }
    } catch {}

    const recorder = new MediaRecorder(combinedStream, {
      mimeType: picked.mime,
      videoBitsPerSecond: 8_500_000,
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
      note: `Exporting ${w}x${h} ${picked.ext.toUpperCase()}...`,
    });

    recorder.start(250);
    await exportAudio?.start();

    const startWall = performance.now();
    await new Promise<void>((resolveRender) => {
      const stepFrame = () => {
        exportElapsed = (performance.now() - startWall) / 1000;
        const clampedT = Math.min(exportDurationSec - 0.01, exportElapsed);
        const bars = exportAudio?.getFrequencyBars(18) || null;
        renderCommercialFrame(octx, w, h, clampedT, liveData, assetsRef.current, bars, captionsEnabled, voiceLang);

        const prevCanvas = canvasRef.current;
        const pctx = prevCanvas?.getContext('2d');
        if (prevCanvas && pctx) {
          pctx.drawImage(offCanvas, 0, 0, prevCanvas.width, prevCanvas.height);
        }

        const pct = Math.min(99, Math.round((exportElapsed / exportDurationSec) * 100));
        setExportState({
          active: true,
          pct,
          note: `Rendering ${w}x${h} ${picked.ext.toUpperCase()}... ${pct}%`,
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
    a.download = `ikA-World-Showcase-${aspect.replace(':', 'x')}${voiceEnabled && voiceLang === 'hinglish' ? '-Hinglish' : ''}.${picked.ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 20000);

    setExportState({
      active: false,
      pct: 100,
      note: `✓ Ready! Exported 20s ${picked.ext.toUpperCase()} (${(blob.size / (1024 * 1024)).toFixed(2)} MB)!`,
    });
    window.setTimeout(() => setExportState({ active: false, pct: 0, note: '' }), 5000);
  };

  return (
    <div
      data-testid="website-showcase-ad"
      data-scene-index={currentActIdx}
      data-scene-id={currentAct.id}
      data-aspect={aspect}
      onClick={() => audioRef.current?.resumeOnUserGesture()}
      className="fixed inset-0 z-[920] bg-black/95 backdrop-blur-2xl flex flex-col items-center justify-center p-2 sm:p-4 select-none animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-label="ikA World 20s Interactive Showcase Ad"
    >
      <div className="w-full max-w-5xl flex flex-col gap-2 max-h-[98vh]">
        {/* STUDIO HEADER BAR */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/45 text-emerald-200 font-bold text-[11px] tracking-wide flex items-center gap-1.5">
              <span>✦</span>
              <span>ikA&apos;s World • 20s</span>
            </span>
            <span className="text-xs font-mono text-slate-400 hidden sm:inline">
              {currentAct.label}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              data-testid="ad-aspect-toggle"
              onClick={cycleAspect}
              className="px-2.5 py-1 rounded-xl bg-white/[0.08] hover:bg-white/[0.16] border border-white/15 text-[11px] font-bold text-white cursor-pointer transition"
            >
              {aspect === '16:9' ? '📺 16:9' : aspect === '9:16' ? '📱 9:16' : '🟦 1:1'}
            </button>

            <div className="inline-flex items-center rounded-xl border border-white/15 bg-white/[0.06] p-0.5 text-[11px] font-bold">
              <button
                type="button"
                data-testid="ad-voice-toggle"
                onClick={() => {
                  audioRef.current?.resumeOnUserGesture();
                  setVoiceLang('studio');
                  setVoiceEnabled(true);
                }}
                className={`px-2 py-0.5 rounded-lg cursor-pointer transition ${
                  voiceEnabled && soundEnabled && voiceLang === 'studio'
                    ? 'bg-cyan-500/30 text-cyan-100 border border-cyan-400/50'
                    : 'text-slate-300 hover:text-white border border-transparent'
                }`}
                title="Natural Studio English Voiceover"
              >
                🎙️ English
              </button>
              <button
                type="button"
                data-testid="ad-voice-hinglish"
                onClick={() => {
                  audioRef.current?.resumeOnUserGesture();
                  setVoiceLang('hinglish');
                  setVoiceEnabled(true);
                }}
                className={`px-2 py-0.5 rounded-lg cursor-pointer transition ${
                  voiceEnabled && soundEnabled && voiceLang === 'hinglish'
                    ? 'bg-amber-500/30 text-amber-100 border border-amber-400/50'
                    : 'text-slate-300 hover:text-white border border-transparent'
                }`}
                title="Natural Relatable Hinglish Voiceover"
              >
                🇮🇳 Hinglish
              </button>
              <button
                type="button"
                data-testid="ad-voice-off"
                onClick={() => setVoiceEnabled(false)}
                className={`px-2 py-0.5 rounded-lg cursor-pointer transition ${
                  !voiceEnabled || !soundEnabled
                    ? 'bg-white/15 text-white border border-white/25'
                    : 'text-slate-400 hover:text-white border border-transparent'
                }`}
                title="Mute Voiceover (BGM Only)"
              >
                Off
              </button>
            </div>

            <button
              type="button"
              data-testid="ad-captions-toggle"
              onClick={() => setCaptionsEnabled((c) => !c)}
              className={`px-2.5 py-1 rounded-xl border text-[11px] font-bold cursor-pointer transition ${
                captionsEnabled
                  ? 'bg-emerald-500/20 border-emerald-400/45 text-emerald-100'
                  : 'bg-white/[0.08] border-white/15 text-slate-300 hover:text-white'
              }`}
              title="Toggle Interactive Kinetic Captions"
            >
              {captionsEnabled ? '💬 Captions ON' : '💬 Captions Off'}
            </button>

            <button
              type="button"
              data-testid="ad-audio-toggle"
              onClick={() => setSoundEnabled((s) => !s)}
              className={`px-2.5 py-1 rounded-xl border text-[11px] font-bold cursor-pointer transition ${
                soundEnabled
                  ? 'bg-emerald-500/25 border-emerald-400/50 text-emerald-100'
                  : 'bg-white/[0.08] border-white/15 text-slate-300 hover:text-white'
              }`}
            >
              {soundEnabled ? '🔊 Sound' : '🔇 Muted'}
            </button>

            <button
              type="button"
              data-testid="ad-export-video-btn"
              disabled={exportState.active}
              onClick={handleExportVideoAd}
              className="px-2.5 py-1 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-60 border border-emerald-300/40 text-[11px] font-bold text-white cursor-pointer transition"
            >
              {exportState.active ? `Exporting ${exportState.pct}%` : '⬇️ Export MP4'}
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close Video Ad"
              className="w-7 h-7 rounded-xl bg-white/[0.08] hover:bg-red-500/30 border border-white/15 text-xs font-bold text-slate-200 hover:text-white cursor-pointer transition flex items-center justify-center"
            >
              ✕
            </button>
          </div>
        </div>

        {/* STAGE MONITOR */}
        <div
          className={`relative mx-auto rounded-2xl overflow-hidden border border-emerald-400/30 bg-[#03090b] shadow-[0_20px_70px_rgba(16,185,129,0.2)] flex items-center justify-center ${
            aspect === '9:16'
              ? 'h-[58vh] sm:h-[64vh] aspect-[9/16]'
              : aspect === '1:1'
              ? 'h-[55vh] sm:h-[61vh] aspect-square'
              : 'w-full aspect-video max-h-[63vh]'
          }`}
        >
          <canvas
            ref={canvasRef}
            onClick={() => setIsPlaying((p) => !p)}
            className="w-full h-full object-contain cursor-pointer"
          />

          {onNavigate && !exportState.active && (
            <button
              type="button"
              onClick={() => onNavigate(currentAct.ctaView)}
              className="absolute bottom-3 right-3 px-3 py-1.5 rounded-full bg-black/70 hover:bg-emerald-600 border border-emerald-400/45 text-[11px] font-bold text-emerald-50 backdrop-blur-md transition shadow-lg cursor-pointer"
            >
              {currentAct.ctaLabel}
            </button>
          )}
        </div>

        {/* INTERACTIVE LIVE KINETIC CAPTION BAR (TAP WORDS OR ACTION CHIP TO JUMP STRAIGHT TO PORTAL MODULE!) */}
        {captionsEnabled && (
          <div
            data-testid="ad-interactive-caption-bar"
            className="rounded-xl bg-emerald-950/35 border border-emerald-400/30 px-3 py-2 flex flex-wrap items-center justify-between gap-2"
          >
            <div className="flex flex-wrap items-center gap-1.5 flex-1 min-w-0">
              <span className="text-[10px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                🎙️ Live Cue
              </span>
              {activeVoiceInfo ? (
                <div className="flex flex-wrap items-center gap-1 text-xs font-semibold">
                  {activeVoiceInfo.cue.words.map((word, wIdx) => {
                    const litIdx = Math.floor(activeVoiceInfo.progress * activeVoiceInfo.cue.words.length);
                    return (
                      <button
                        key={`${activeVoiceInfo.cue.id}-${wIdx}`}
                        type="button"
                        onClick={() => {
                          const wRatio = wIdx / Math.max(1, activeVoiceInfo.cue.words.length);
                          const span = activeVoiceInfo.cue.adEndSec - activeVoiceInfo.cue.adStartSec;
                          seekToTime(activeVoiceInfo.cue.adStartSec + wRatio * span);
                        }}
                        className={`cursor-pointer transition-colors ${
                          wIdx < litIdx
                            ? 'text-emerald-300'
                            : wIdx === litIdx
                            ? 'text-white underline decoration-emerald-400 decoration-2 underline-offset-4'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {word}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-1 text-[11px] text-slate-400">
                  {currentLangCues.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => seekToTime(c.adStartSec + 0.05)}
                      className="px-2 py-0.5 rounded-lg bg-white/[0.05] hover:bg-emerald-500/25 border border-white/10 hover:border-emerald-400/40 text-slate-300 hover:text-white transition cursor-pointer"
                    >
                      {c.chipLabel}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {activeVoiceInfo && onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate(activeVoiceInfo.cue.targetView)}
                className="px-2.5 py-1 rounded-lg bg-emerald-500/25 hover:bg-emerald-500/45 border border-emerald-400/45 text-[11px] font-bold text-emerald-100 cursor-pointer transition shrink-0"
              >
                {activeVoiceInfo.cue.chipLabel}
              </button>
            )}
          </div>
        )}

        {exportState.note && (
          <div className="px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-xs text-emerald-100 text-center font-medium">
            {exportState.note}
          </div>
        )}

        {/* TRANSPORT + TIMELINE CHAPTER PILLS */}
        <div className="rounded-2xl bg-white/[0.04] border border-white/10 px-3 py-2 flex flex-col gap-1.5">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              data-testid="ad-play-pause-btn"
              onClick={() => {
                audioRef.current?.resumeOnUserGesture();
                setIsPlaying((p) => !p);
              }}
              className="px-3 py-1 rounded-xl bg-white/[0.12] hover:bg-white/[0.2] text-xs font-bold text-white cursor-pointer transition"
            >
              {isPlaying ? '⏸ Pause' : '▶ Play'}
            </button>
            <button
              type="button"
              onClick={() => {
                seekToTime(0);
                setIsPlaying(true);
              }}
              className="px-2.5 py-1 rounded-xl bg-white/[0.08] hover:bg-white/[0.15] text-xs font-semibold text-slate-200 cursor-pointer transition"
            >
              ↺ Replay
            </button>

            <input
              type="range"
              min={0}
              max={COMMERCIAL_TOTAL_SEC - 0.1}
              step={0.05}
              value={displayTimeSec}
              onChange={(e) => seekToTime(Number(e.target.value))}
              aria-label="Seek Video Ad Timeline"
              className="flex-1 accent-emerald-400 cursor-pointer"
            />

            <span className="text-[11px] font-mono text-slate-300 tabular-nums">
              {formatSecClock(displayTimeSec)} / 0:20
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <div className="flex flex-wrap gap-1">
              {COMMERCIAL_ACTS.map((act, idx) => (
                <button
                  key={act.id}
                  type="button"
                  onClick={() => seekToTime(act.startSec + 0.3)}
                  className={`px-2 py-0.5 rounded-lg text-[10px] font-mono cursor-pointer ${
                    idx === currentActIdx
                      ? 'bg-emerald-500/30 border border-emerald-400/60 text-emerald-100 font-bold'
                      : 'bg-white/[0.04] hover:bg-white/[0.12] border border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  {act.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleCopyShareLink}
              className="px-2.5 py-1 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-[10px] font-bold text-emerald-100 cursor-pointer transition"
            >
              {copyToast || '📤 Copy Link'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
