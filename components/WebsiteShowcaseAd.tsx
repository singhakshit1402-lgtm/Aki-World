'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  COMMERCIAL_ACTS,
  COMMERCIAL_TOTAL_SEC,
  CommercialSoundtrackEngine,
  preloadCommercialAssets,
  renderCommercialFrame,
  type CommercialAspect,
  type CommercialImageMap,
  type CommercialLiveData,
  type CommercialTargetView,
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
  const [displayTimeSec, setDisplayTimeSec] = useState<number>(0);
  const [assetsReady, setAssetsReady] = useState<boolean>(false);
  const [copyToast, setCopyToast] = useState<string>('');
  const [exportState, setExportState] = useState<{
    active: boolean;
    pct: number;
    note: string;
  }>({ active: false, pct: 0, note: '' });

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

  // Preload campus imagery (papers, cabin photos, faculty portraits, canteen, squad) once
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

  // Manage live procedural 124 BPM Broadcast Soundtrack synchronized to playback clock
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
      engine.start();
      audioRef.current = engine;
    } catch {}

    return () => {
      if (audioRef.current) {
        audioRef.current.stop();
        audioRef.current = null;
      }
    };
  }, [isPlaying, soundEnabled, exportState.active]);

  // 60fps Canvas Broadcast Playback Loop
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

      renderCommercialFrame(ctx, dims.width, dims.height, timeSecRef.current, liveData, assetsRef.current);

      if (now - lastUiSync > 90) {
        lastUiSync = now;
        setDisplayTimeSec(timeSecRef.current);
      }

      rafId = window.requestAnimationFrame(renderLoop);
    };

    rafId = window.requestAnimationFrame(renderLoop);
    return () => window.cancelAnimationFrame(rafId);
  }, [aspect, isPlaying, liveData, assetsReady, exportState.active]);

  const seekToTime = useCallback((targetSec: number) => {
    const clamped = Math.max(0, Math.min(COMMERCIAL_TOTAL_SEC - 0.05, targetSec));
    timeSecRef.current = clamped;
    setDisplayTimeSec(clamped);
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) renderCommercialFrame(ctx, canvas.width, canvas.height, clamped, liveData, assetsRef.current);
    }
  }, [liveData]);

  const cycleAspect = () => {
    setAspect((cur) => (cur === '16:9' ? '9:16' : cur === '9:16' ? '1:1' : '16:9'));
  };

  const handleCopySharePitch = async () => {
    const pitch = [
      `📺 *ikA's WORLD — Official ABES CSE Super Portal Commercial*`,
      `🤖 Gemini Hinglish Photo/PDF Doubt Solver`,
      `📄 All ${solvedPapersCount} Solved MT-1 & MT-2 Papers + Keys`,
      `🛡️ Live Class Radar, 75% Safe Bunk & SGPA Predictor`,
      `🧭 Interactive 5-Block Map & Real-Photo Teacher Cabin Navigator`,
      `🎧 Ad-Free Global Hindi + English Music Studio (${catalogSongsCount} songs offline)`,
      `📴 Fast Offline PWA (~6s docs, ~22s full song pack)`,
      `🔗 Launch now: https://ki-world.vercel.app`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(pitch);
      setCopyToast('✓ Ad Pitch Copied!');
    } catch {
      setCopyToast('https://ki-world.vercel.app');
    }
    window.setTimeout(() => setCopyToast(''), 2600);
  };

  // Exports a Full HD (1080p) Broadcast Commercial Video WITH synced stereo audio track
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
        note: 'Direct browser video export unsupported on this device — use Fullscreen + Screen Recorder!',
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
      setExportState({ active: false, pct: 0, note: 'No supported MP4/WebM encoder in this browser.' });
      window.setTimeout(() => setExportState({ active: false, pct: 0, note: '' }), 4000);
      return;
    }

    // Stop live speaker soundtrack during clean capture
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
      const aStream = exportAudio.getAudioStream();
      if (aStream) {
        aStream.getAudioTracks().forEach((tr) => combinedStream.addTrack(tr));
      }
    } catch {}

    const recorder = new MediaRecorder(combinedStream, {
      mimeType: picked.mime,
      videoBitsPerSecond: 7_500_000,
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
      note: `Recording ${w}x${h} ${picked.ext.toUpperCase()} TV Commercial with Audio...`,
    });

    recorder.start(250);
    exportAudio?.start();

    const startWall = performance.now();
    await new Promise<void>((resolveRender) => {
      const stepFrame = () => {
        exportElapsed = (performance.now() - startWall) / 1000;
        const clampedT = Math.min(exportDurationSec - 0.01, exportElapsed);
        renderCommercialFrame(octx, w, h, clampedT, liveData, assetsRef.current);

        // Mirror rendered progress onto preview canvas too
        const prevCanvas = canvasRef.current;
        const pctx = prevCanvas?.getContext('2d');
        if (prevCanvas && pctx) {
          pctx.drawImage(offCanvas, 0, 0, prevCanvas.width, prevCanvas.height);
        }

        const pct = Math.min(99, Math.round((exportElapsed / exportDurationSec) * 100));
        setExportState({
          active: true,
          pct,
          note: `Rendering ${w}x${h} ${picked.ext.toUpperCase()} TV Commercial... ${pct}% (${Math.floor(clampedT)}s / ${exportDurationSec}s)`,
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
      note: `✓ Ready! Saved Full HD ${picked.ext.toUpperCase()} Video Ad (${(blob.size / (1024 * 1024)).toFixed(1)} MB) with Audio!`,
    });
    window.setTimeout(() => setExportState({ active: false, pct: 0, note: '' }), 5000);
  };

  return (
    <div
      data-testid="website-showcase-ad"
      data-scene-index={currentActIdx}
      data-scene-id={currentAct.id}
      data-aspect={aspect}
      className="fixed inset-0 z-[920] bg-black/92 backdrop-blur-xl flex flex-col items-center justify-center p-2 sm:p-4 select-none animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-label="ikA World Broadcast TV Commercial Player"
    >
      <div className="w-full max-w-5xl flex flex-col gap-2.5 max-h-[96vh]">
        {/* TOP BROADCAST STUDIO HEADER */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-2">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-rose-500 via-amber-400 to-emerald-400 text-black font-black text-[10px] sm:text-xs tracking-wider uppercase shadow">
              🎬 BROADCAST TV COMMERCIAL • 32s SPOT
            </span>
            <span className="text-xs font-mono text-slate-300 hidden sm:inline">
              {currentAct.label}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              data-testid="ad-aspect-toggle"
              onClick={cycleAspect}
              className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-[11px] font-bold text-white cursor-pointer transition"
              title="Switch broadcast format: 16:9 TV HD, 9:16 Reels/Shorts, 1:1 Square"
            >
              {aspect === '16:9' ? '📺 16:9 TV HD' : aspect === '9:16' ? '📱 9:16 Shorts/Reels' : '🟦 1:1 Square'}
            </button>
            <button
              type="button"
              onClick={() => setSoundEnabled((s) => !s)}
              className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer transition ${
                soundEnabled
                  ? 'bg-emerald-500/25 border-emerald-400/50 text-emerald-100'
                  : 'bg-white/10 border-white/15 text-slate-300 hover:text-white'
              }`}
              title="Toggle synthesized commercial soundtrack"
            >
              {soundEnabled ? '🔊 Soundtrack ON' : '🔇 Muted'}
            </button>
            <button
              type="button"
              data-testid="ad-close-btn"
              onClick={onClose}
              className="w-7 h-7 rounded-lg bg-white/10 hover:bg-rose-500/40 border border-white/15 text-xs font-bold text-white flex items-center justify-center cursor-pointer transition"
              aria-label="Close website TV commercial"
            >
              ✕
            </button>
          </div>
        </div>

        {/* MAIN 60FPS VIDEO CANVAS THEATER FRAME */}
        <div className="relative flex-1 min-h-0 flex items-center justify-center bg-[#030207] rounded-3xl border border-white/15 shadow-[0_0_80px_rgba(0,0,0,0.95)] overflow-hidden p-2">
          <canvas
            ref={canvasRef}
            onClick={() => setIsPlaying((p) => !p)}
            className={`max-h-[64vh] w-auto max-w-full rounded-2xl shadow-2xl cursor-pointer transition-all duration-300 ${
              aspect === '9:16'
                ? 'aspect-[9/16]'
                : aspect === '1:1'
                ? 'aspect-square'
                : 'aspect-video'
            }`}
          />

          {/* Floating Feature Quick-Jump CTA matching active Commercial Act */}
          {onNavigate && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigate(currentAct.ctaView);
              }}
              className="absolute bottom-4 right-4 px-3.5 py-1.5 rounded-full bg-white/90 hover:bg-white text-black font-black text-[11px] shadow-xl cursor-pointer transition active:scale-95"
            >
              {currentAct.ctaLabel}
            </button>
          )}
        </div>

        {/* CHAPTER ACTS & EXPORT CONTROLS BAR */}
        <div className="rounded-2xl bg-black/75 border border-white/15 p-3 space-y-2.5 backdrop-blur-md">
          {exportState.note && (
            <div className="text-[11px] font-mono text-cyan-100 px-3 py-1.5 rounded-lg bg-cyan-500/15 border border-cyan-400/35">
              {exportState.note}
            </div>
          )}

          {/* Clickable 8-Act Chapter Timeline */}
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-1">
            {COMMERCIAL_ACTS.map((actItem, idx) => {
              const active = idx === currentActIdx;
              return (
                <button
                  key={actItem.id}
                  type="button"
                  onClick={() => seekToTime(actItem.startSec + 0.05)}
                  className={`px-1.5 py-1 rounded-lg text-[10px] font-bold truncate cursor-pointer border transition ${
                    active
                      ? 'bg-white text-black border-white shadow'
                      : 'bg-white/[0.06] text-slate-300 hover:bg-white/[0.14] border-white/10'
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
                onClick={() =>
                  seekToTime(COMMERCIAL_ACTS[(currentActIdx - 1 + COMMERCIAL_ACTS.length) % COMMERCIAL_ACTS.length].startSec + 0.05)
                }
                className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white cursor-pointer"
              >
                ⏮ Prev
              </button>
              <button
                type="button"
                data-testid="ad-play-pause-btn"
                onClick={() => setIsPlaying((p) => !p)}
                className="px-3.5 py-1.5 rounded-xl bg-white text-black hover:bg-slate-200 text-xs font-black cursor-pointer"
              >
                {isPlaying ? '⏸ Pause' : '▶ Play'}
              </button>
              <button
                type="button"
                onClick={() =>
                  seekToTime(COMMERCIAL_ACTS[(currentActIdx + 1) % COMMERCIAL_ACTS.length].startSec + 0.05)
                }
                className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white cursor-pointer"
              >
                Next ⏭
              </button>
              <span className="text-[11px] font-mono text-slate-300 ml-1">
                {formatSecClock(displayTimeSec)} / {formatSecClock(COMMERCIAL_TOTAL_SEC)}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                data-testid="ad-copy-caption-btn"
                onClick={() => void handleCopySharePitch()}
                className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-[11px] font-bold text-white cursor-pointer transition"
              >
                {copyToast || '📋 Copy Ad Caption'}
              </button>
              <button
                type="button"
                data-testid="ad-export-video-btn"
                disabled={exportState.active}
                onClick={() => void handleExportVideoAd()}
                className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-cyan-400 via-sky-400 to-indigo-400 hover:brightness-110 disabled:opacity-60 text-black text-[11px] font-black cursor-pointer transition shadow"
              >
                {exportState.active ? `⏳ Exporting ${exportState.pct}%` : `📹 Export ${aspect === '16:9' ? '1080p TV' : aspect} Video Ad`}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
