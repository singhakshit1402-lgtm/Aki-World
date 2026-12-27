'use client';

import React, { useEffect, useState } from 'react';

export interface AppDownloadCampaignProps {
  hasNativePrompt: boolean;
  isIosDevice: boolean;
  showHelpSheet: boolean;
  onCloseHelpSheet: () => void;
  onInstallClick: () => void;
  onSnooze24h: () => void;
}

const CAMPAIGN_SLIDES = [
  {
    id: 'offline',
    icon: '🎓',
    badge: 'OFFLINE VAULT',
    title: 'Zero Wi-Fi? End-Sem Papers & Notes Still Open!',
    desc: 'Saved PYQs, solved sheets & Shared Files launch instantaneously inside the exam corridor.',
    previewMetric: '0.1s Load • Offline Ready',
    accent: 'from-amber-500/30 via-rose-500/20 to-emerald-500/25',
  },
  {
    id: 'music',
    icon: '🎧',
    badge: 'ZERO-AD STUDIO',
    title: 'Lockscreen & Background Music Mode',
    desc: 'Continuous playlists, liked songs sync & zero ad interruptions while solving assignments.',
    previewMetric: 'Lossless Play • Screen Off OK',
    accent: 'from-emerald-500/30 via-teal-500/20 to-sky-500/25',
  },
  {
    id: 'speed',
    icon: '⚡',
    badge: '1-TAP LAUNCH',
    title: 'One Home-Screen Icon — Zero Browser Clutter',
    desc: 'Skips tabs & URL typing with trusted device verification remembered safely.',
    previewMetric: 'Full-Screen App Experience',
    accent: 'from-rose-500/30 via-pink-500/20 to-amber-500/25',
  },
  {
    id: 'alerts',
    icon: '🔔',
    badge: 'LIVE CAMPUS RADAR',
    title: 'Instant Exam Notices & New File Alerts',
    desc: 'Get newly shared notes, COE exam dates & urgent updates the second they drop.',
    previewMetric: 'Real-Time Sync • Low Data',
    accent: 'from-sky-500/30 via-indigo-500/20 to-rose-500/25',
  },
] as const;

export default function AppDownloadCampaign({
  hasNativePrompt,
  isIosDevice,
  showHelpSheet,
  onCloseHelpSheet,
  onInstallClick,
  onSnooze24h,
}: AppDownloadCampaignProps) {
  const [slideIdx, setSlideIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused || showHelpSheet) return;
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % CAMPAIGN_SLIDES.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [isPaused, showHelpSheet]);

  const active = CAMPAIGN_SLIDES[slideIdx % CAMPAIGN_SLIDES.length];

  return (
    <div
      data-testid="install-pwa-banner"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative overflow-hidden w-full max-w-xl rounded-2xl bg-gradient-to-br from-[#120810]/90 via-black/80 to-[#161006]/90 backdrop-blur-xl border border-amber-400/40 px-3.5 py-3 shadow-[0_14px_38px_rgba(0,0,0,0.68)] space-y-2.5 transition-all"
    >
      <div
        aria-hidden="true"
        className="pwa-sheen-bar pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-amber-200/12 to-transparent"
      />

      {/* Interactive animated showcase row */}
      <div className="relative z-10 flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative flex-shrink-0">
            <img
              src="/icon-192.png"
              alt="ikA Hub"
              className="pwa-icon-float w-11 h-11 rounded-xl border border-amber-300/65 object-cover"
            />
            <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-emerald-400 border-2 border-black animate-ping" />
            <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-emerald-400 border-2 border-black" />
          </div>

          <div className="min-w-0 text-left">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[9px] font-mono font-extrabold px-1.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/50 text-amber-200 uppercase tracking-wider">
                {active.icon} {active.badge}
              </span>
              <span className="text-[9.5px] font-mono text-emerald-300/95 hidden sm:inline">
                • {active.previewMetric}
              </span>
            </div>
            <div className="text-xs font-extrabold bg-gradient-to-r from-white via-amber-100 to-rose-200 bg-clip-text text-transparent truncate mt-0.5">
              {active.title}
            </div>
            <div className="text-[10.5px] text-slate-300 truncate">{active.desc}</div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-shrink-0">
          <button
            type="button"
            data-testid="install-pwa-btn"
            onClick={onInstallClick}
            className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-rose-500 via-amber-400 to-emerald-400 hover:brightness-110 text-black text-[11px] font-black cursor-pointer transition shadow-[0_0_18px_-4px_rgba(251,191,36,0.75)] active:scale-95"
          >
            📲 {hasNativePrompt ? 'Install App' : 'Get App'}
          </button>
          <button
            type="button"
            data-testid="install-pwa-dismiss"
            aria-label="Snooze install campaign for 24h"
            title="Remind me after 24h"
            onClick={onSnooze24h}
            className="px-2 py-1.5 rounded-xl bg-white/[0.07] hover:bg-white/[0.15] text-slate-300 hover:text-white text-[10px] font-semibold cursor-pointer transition"
          >
            Later
          </button>
        </div>
      </div>

      {/* Live interactive campaign highlight strip */}
      <div
        className={`relative z-10 rounded-xl bg-gradient-to-r ${active.accent} border border-white/10 px-2.5 py-2 flex items-center justify-between gap-2 overflow-hidden`}
      >
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {CAMPAIGN_SLIDES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setSlideIdx(idx);
                setIsPaused(true);
              }}
              className={`px-2 py-0.5 rounded-full text-[10px] font-mono border cursor-pointer transition whitespace-nowrap ${
                slideIdx === idx
                  ? 'bg-black/65 border-amber-300/75 text-amber-100 font-bold shadow'
                  : 'bg-black/30 border-white/10 text-slate-300 hover:text-white'
              }`}
            >
              {s.icon} {s.badge}
            </button>
          ))}
        </div>

        {/* Animated equalizer/pulse accent */}
        <div className="hidden sm:flex items-end gap-0.5 h-3.5 px-1 flex-shrink-0" aria-hidden="true">
          <span className="w-1 h-2 bg-amber-300/85 rounded-full animate-pulse" />
          <span className="w-1 h-3.5 bg-emerald-300/85 rounded-full animate-bounce" />
          <span className="w-1 h-2.5 bg-rose-300/85 rounded-full animate-pulse" />
        </div>
      </div>

      {showHelpSheet && (
        <div
          data-testid="install-pwa-help-sheet"
          className="relative z-10 text-left rounded-xl bg-black/75 border border-amber-400/35 px-3 py-2.5 text-[11px] text-slate-100 flex items-center justify-between gap-2 flex-wrap animate-in fade-in slide-in-from-top-1 duration-200"
        >
          <div className="space-y-0.5">
            <div className="font-bold text-amber-200">
              {isIosDevice ? '2-Tap iPhone App Install:' : '2-Tap Quick App Install:'}
            </div>
            <div className="text-slate-200">
              {isIosDevice
                ? '1) Tap Share (□↑) at Safari bottom → 2) Tap "Add to Home Screen" → Instant App! ✨'
                : '1) Tap browser menu (⋮ / ⋯) → 2) Tap "Install app" or "Add to Home screen" → Instant App! 🚀'}
            </div>
          </div>
          <button
            type="button"
            onClick={onCloseHelpSheet}
            className="px-2.5 py-1 rounded-lg bg-amber-400/20 border border-amber-300/40 text-[10px] font-bold text-amber-200 cursor-pointer hover:bg-amber-400/30"
          >
            Got it ✓
          </button>
        </div>
      )}
    </div>
  );
}
