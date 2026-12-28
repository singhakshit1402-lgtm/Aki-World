'use client';

import React, { useEffect, useState } from 'react';
import { IconClose } from './MobileIcons';

export interface AppDownloadCampaignProps {
  hasNativePrompt: boolean;
  isIosDevice: boolean;
  showHelpSheet: boolean;
  onCloseHelpSheet: () => void;
  onInstallClick: () => void;
  onSnooze24h: () => void;
}

const CAMPAIGN_SLIDES = [
  { id: 'offline', label: 'Offline papers & notes ready' },
  { id: 'music', label: 'Ad-free background music studio' },
  { id: 'speed', label: 'Instant 1-tap home screen launch' },
  { id: 'alerts', label: 'Live exam & shared file alerts' },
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

  useEffect(() => {
    if (showHelpSheet) return;
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % CAMPAIGN_SLIDES.length);
    }, 3800);
    return () => window.clearInterval(timer);
  }, [showHelpSheet]);

  const active = CAMPAIGN_SLIDES[slideIdx % CAMPAIGN_SLIDES.length];

  return (
    <div
      data-testid="install-pwa-banner"
      className="modern-glass w-full max-w-md mx-auto rounded-2xl px-3.5 py-2.5 space-y-2 transition-all"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src="/icon-192.png"
            alt="ikA Hub"
            className="w-8 h-8 rounded-xl border border-white/15 object-cover flex-shrink-0"
          />
          <div className="min-w-0 text-left">
            <div className="text-[12px] font-semibold text-white leading-tight truncate">
              Install Campus AI
            </div>
            <div
              key={active.id}
              className="live-ticker-swap text-[11px] text-slate-400 leading-tight truncate mt-0.5"
            >
              {active.label}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 flex-shrink-0">
          <button
            type="button"
            data-testid="install-pwa-btn"
            onClick={onInstallClick}
            className="px-3 py-1.5 rounded-full bg-white text-slate-950 hover:bg-slate-100 text-[11px] font-semibold cursor-pointer transition active:scale-95"
          >
            {hasNativePrompt ? 'Install' : 'Get App'}
          </button>
          <button
            type="button"
            data-testid="install-pwa-dismiss"
            aria-label="Snooze install campaign for 24h"
            title="Remind me after 24h"
            onClick={onSnooze24h}
            className="w-7 h-7 rounded-full text-slate-400 hover:text-white hover:bg-white/[0.08] flex items-center justify-center cursor-pointer transition"
          >
            <IconClose className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {showHelpSheet && (
        <div
          data-testid="install-pwa-help-sheet"
          className="text-left rounded-xl bg-black/45 border border-white/10 px-3 py-2 text-[11px] text-slate-200 flex items-center justify-between gap-2 animate-in fade-in slide-in-from-top-1 duration-200"
        >
          <div className="leading-snug">
            {isIosDevice
              ? 'Safari Share → "Add to Home Screen"'
              : 'Browser menu (⋮) → "Install app"'}
          </div>
          <button
            type="button"
            onClick={onCloseHelpSheet}
            className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-[10px] font-semibold text-white cursor-pointer flex-shrink-0"
          >
            Got it
          </button>
        </div>
      )}
    </div>
  );
}
