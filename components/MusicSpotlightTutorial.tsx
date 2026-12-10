'use client';

import React, { useEffect, useRef, useState } from 'react';

export interface MusicSpotlightStep {
  id: string;
  selector: string;
  scope: 'chatbar' | 'studio';
  badge: string;
  title: string;
  description: string;
  tip?: string;
}

interface SpotlightRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export default function MusicSpotlightTutorial({
  open,
  stepIndex,
  songTitle,
  steps,
  onStepChange,
  onClose,
}: {
  open: boolean;
  stepIndex: number;
  songTitle?: string;
  steps: MusicSpotlightStep[];
  onStepChange: (nextIndex: number) => void;
  onClose: () => void;
}) {
  const [targetRect, setTargetRect] = useState<SpotlightRect | null>(null);
  const [viewport, setViewport] = useState<{ w: number; h: number }>({ w: 1280, h: 800 });
  const [cardHeight, setCardHeight] = useState<number>(220);
  const cardRef = useRef<HTMLDivElement | null>(null);

  const safeIdx = Math.max(0, Math.min(steps.length - 1, stepIndex));
  const currentStep = steps[safeIdx];
  const nextStep = steps[safeIdx + 1];
  const isLastStep = safeIdx >= steps.length - 1;
  const isTransitionToStudio =
    currentStep?.scope === 'chatbar' && nextStep?.scope === 'studio';

  useEffect(() => {
    if (!open || !currentStep) return;

    const updateMeasure = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      setViewport({ w: vw, h: vh });
      if (cardRef.current) {
        const ch = cardRef.current.getBoundingClientRect().height;
        if (ch > 40) setCardHeight(ch);
      }

      const el = document.querySelector(currentStep.selector) as HTMLElement | null;
      if (!el) {
        setTargetRect(null);
        return;
      }
      const r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) {
        setTargetRect(null);
        return;
      }
      setTargetRect({
        left: r.left,
        top: r.top,
        width: r.width,
        height: r.height,
      });
    };

    const el = document.querySelector(currentStep.selector) as HTMLElement | null;
    if (el) {
      const r = el.getBoundingClientRect();
      // Scroll element comfortably into view if it sits off-viewport (Studio steps)
      if (r.top < 16 || r.bottom > window.innerHeight - 16) {
        try {
          el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
        } catch {}
      }
    }

    updateMeasure();
    const t1 = window.setTimeout(updateMeasure, 80);
    const t2 = window.setTimeout(updateMeasure, 240);
    const t3 = window.setTimeout(updateMeasure, 480);

    window.addEventListener('resize', updateMeasure);
    window.addEventListener('scroll', updateMeasure, true);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.removeEventListener('resize', updateMeasure);
      window.removeEventListener('scroll', updateMeasure, true);
    };
  }, [open, safeIdx, currentStep]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open || !currentStep) return null;

  const vw = viewport.w || 390;
  const vh = viewport.h || 844;
  const pad = 6;
  const cutLeft = targetRect ? Math.max(4, targetRect.left - pad) : null;
  const cutTop = targetRect ? Math.max(4, targetRect.top - pad) : null;
  const cutWidth =
    targetRect && cutLeft !== null ? Math.min(vw - cutLeft - 4, targetRect.width + pad * 2) : null;
  const cutHeight =
    targetRect && cutTop !== null ? Math.min(vh - cutTop - 4, targetRect.height + pad * 2) : null;

  const cardWidth = Math.min(350, vw - 24);
  let cardLeft = Math.max(12, Math.round((vw - cardWidth) / 2));
  let cardTop = Math.max(16, Math.round((vh - cardHeight) / 2));
  let placeAbove = true;
  let arrowLeft = Math.round(cardWidth / 2);

  if (cutLeft !== null && cutTop !== null && cutWidth !== null && cutHeight !== null) {
    const targetCenterX = cutLeft + cutWidth / 2;
    cardLeft = Math.max(12, Math.min(vw - cardWidth - 12, Math.round(targetCenterX - cardWidth / 2)));
    arrowLeft = Math.max(20, Math.min(cardWidth - 20, Math.round(targetCenterX - cardLeft)));

    const spaceAbove = cutTop - 16;
    const spaceBelow = vh - (cutTop + cutHeight) - 16;
    if (spaceAbove >= cardHeight + 14 || spaceAbove >= spaceBelow) {
      placeAbove = true;
      cardTop = Math.max(12, cutTop - cardHeight - 16);
    } else {
      placeAbove = false;
      cardTop = Math.min(vh - cardHeight - 12, cutTop + cutHeight + 16);
    }
  }

  return (
    <div
      data-testid="music-spotlight-tutorial"
      role="dialog"
      aria-modal="true"
      aria-label="Music Buttons Spotlight Tutorial"
      className="fixed inset-0 z-[120] pointer-events-none select-none"
    >
      {/* Click blocker backdrop */}
      <div
        className={`fixed inset-0 pointer-events-auto transition-colors duration-200 ${
          targetRect ? 'bg-transparent' : 'bg-black/82 backdrop-blur-[2px]'
        }`}
        onClick={(e) => e.stopPropagation()}
      />

      {/* True black-shadow cutout spotlight around active UI button */}
      {cutLeft !== null && cutTop !== null && cutWidth !== null && cutHeight !== null && (
        <div
          data-testid="music-spotlight-cutout"
          className="fixed rounded-xl border-2 border-emerald-400 pointer-events-none transition-all duration-200 ease-out"
          style={{
            left: `${cutLeft}px`,
            top: `${cutTop}px`,
            width: `${cutWidth}px`,
            height: `${cutHeight}px`,
            boxShadow:
              '0 0 0 9999px rgba(0, 0, 0, 0.84), 0 0 28px rgba(52, 211, 153, 0.72), inset 0 0 14px rgba(52, 211, 153, 0.25)',
          }}
        >
          <span className="absolute -inset-1 rounded-xl border border-emerald-300/60 animate-pulse pointer-events-none" />
        </div>
      )}

      {/* Floating Coachmark Card */}
      <div
        ref={cardRef}
        data-testid="music-spotlight-card"
        className="fixed pointer-events-auto rounded-2xl bg-[#080d19]/98 border border-emerald-400/55 shadow-[0_24px_65px_rgba(0,0,0,0.96)] p-4 text-left transition-all duration-200 ease-out"
        style={{
          left: `${cardLeft}px`,
          top: `${cardTop}px`,
          width: `${cardWidth}px`,
        }}
      >
        {targetRect && (
          <div
            className={`absolute w-3 h-3 bg-[#080d19] rotate-45 border-emerald-400/55 ${
              placeAbove ? '-bottom-1.5 border-r border-b' : '-top-1.5 border-l border-t'
            }`}
            style={{ left: `${arrowLeft - 6}px` }}
          />
        )}

        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-200 border border-emerald-400/40 font-bold">
            {currentStep.badge}
          </span>
          <button
            type="button"
            data-testid="music-tutorial-skip"
            onClick={onClose}
            className="text-[11px] font-semibold text-slate-300 hover:text-white px-2 py-0.5 rounded-lg bg-white/[0.08] hover:bg-white/[0.16] cursor-pointer"
          >
            Skip ✕
          </button>
        </div>

        {songTitle && (
          <div className="text-[10px] font-mono text-rose-200 truncate mb-1">
            🎶 Active Track: <span className="font-bold text-white">{songTitle}</span>
          </div>
        )}

        <h4 className="text-sm font-extrabold text-white leading-snug">{currentStep.title}</h4>
        <p className="text-xs text-slate-200/95 leading-relaxed mt-1">{currentStep.description}</p>
        {currentStep.tip && (
          <div className="mt-2 px-2.5 py-1.5 rounded-xl bg-white/[0.05] border border-white/10 text-[11px] text-amber-200/95">
            💡 {currentStep.tip}
          </div>
        )}

        <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-1">
            {steps.map((s, idx) => (
              <span
                key={s.id}
                className={`h-1.5 rounded-full transition-all ${
                  idx === safeIdx
                    ? 'w-4 bg-emerald-400'
                    : idx < safeIdx
                    ? 'w-1.5 bg-emerald-500/50'
                    : 'w-1.5 bg-white/20'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-1.5 ml-auto">
            {safeIdx > 0 && (
              <button
                type="button"
                data-testid="music-tutorial-prev"
                onClick={() => onStepChange(safeIdx - 1)}
                className="px-2.5 py-1.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.16] text-xs font-semibold text-slate-200 cursor-pointer"
              >
                ← Back
              </button>
            )}

            {isTransitionToStudio ? (
              <>
                <button
                  type="button"
                  data-testid="music-tutorial-done"
                  onClick={onClose}
                  className="px-2.5 py-1.5 rounded-xl bg-white/[0.10] hover:bg-white/[0.2] text-xs font-bold text-slate-100 cursor-pointer"
                >
                  Done ✓
                </button>
                <button
                  type="button"
                  data-testid="music-tutorial-open-studio"
                  onClick={() => onStepChange(safeIdx + 1)}
                  className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-300 text-black text-xs font-extrabold shadow-lg cursor-pointer"
                >
                  Tour 1/1 Studio →
                </button>
              </>
            ) : isLastStep ? (
              <button
                type="button"
                data-testid="music-tutorial-done"
                onClick={onClose}
                className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-300 text-black text-xs font-extrabold shadow-lg cursor-pointer"
              >
                Done ✓
              </button>
            ) : (
              <button
                type="button"
                data-testid="music-tutorial-next"
                onClick={() => onStepChange(safeIdx + 1)}
                className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-300 text-black text-xs font-extrabold shadow-lg cursor-pointer"
              >
                Next →
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
