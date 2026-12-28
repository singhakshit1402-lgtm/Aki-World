'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';

export interface SpotlightActionItem {
  id: string;
  icon: string;
  title: string;
  subtitle: string;
  category: 'Jump' | 'Music' | 'Theme' | 'Fun';
  keywords?: string;
  onSelect: () => void;
}

export default function CommandSpotlightModal({
  open,
  actions,
  onClose,
}: {
  open: boolean;
  actions: SpotlightActionItem[];
  onClose: () => void;
}) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions.slice(0, 14);
    return actions
      .filter((a) => `${a.title} ${a.subtitle} ${a.category} ${a.keywords || ''}`.toLowerCase().includes(q))
      .slice(0, 14);
  }, [actions, query]);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActiveIndex(0);
    const t = window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => window.clearTimeout(t);
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!open) return null;

  const pickItem = (item?: SpotlightActionItem) => {
    if (!item) return;
    item.onSelect();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[75] flex items-start justify-center pt-[11vh] px-3 sm:px-4 bg-black/65 backdrop-blur-md animate-in fade-in duration-150"
      onClick={onClose}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          onClose();
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          setActiveIndex((prev) => (filtered.length > 0 ? (prev + 1) % filtered.length : 0));
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          setActiveIndex((prev) => (filtered.length > 0 ? (prev - 1 + filtered.length) % filtered.length : 0));
        } else if (e.key === 'Enter' && filtered[activeIndex]) {
          e.preventDefault();
          pickItem(filtered[activeIndex]);
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Quick Portal Spotlight"
        data-testid="command-spotlight-modal"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-3xl bg-[#090d18]/95 border border-white/20 shadow-[0_24px_80px_rgba(0,0,0,0.9),0_0_40px_-10px_var(--theme-glow)] overflow-hidden"
      >
        <div className="px-4 py-3 border-b border-white/10 flex items-center gap-2.5 bg-white/[0.03]">
          <span className="text-base">⌘</span>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump anywhere: Cabins, Papers, Playlists, Bunk, Themes..."
            className="flex-1 bg-transparent text-xs sm:text-sm text-white placeholder-slate-400 outline-none"
          />
          <span className="px-2 py-0.5 rounded-md bg-white/10 border border-white/15 text-[10px] font-mono text-slate-300">
            ESC
          </span>
        </div>

        <div className="max-h-[56vh] overflow-y-auto p-2 space-y-1">
          {filtered.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400 font-mono">
              No matching portal command for &ldquo;{query}&rdquo;
            </div>
          ) : (
            filtered.map((item, idx) => {
              const selected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => pickItem(item)}
                  className={`w-full px-3 py-2.5 rounded-2xl text-left flex items-center justify-between gap-3 transition cursor-pointer ${
                    selected
                      ? 'bg-white/14 border border-white/25 text-white shadow-sm'
                      : 'border border-transparent text-slate-200 hover:bg-white/[0.07]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-8 h-8 rounded-xl bg-white/[0.08] border border-white/10 flex items-center justify-center text-base flex-shrink-0">
                      {item.icon}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs sm:text-[13px] font-bold text-white truncate">{item.title}</div>
                      <div className="text-[10px] text-slate-400 truncate">{item.subtitle}</div>
                    </div>
                  </div>
                  <span className="text-[9px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/[0.07] text-slate-300 flex-shrink-0">
                    {item.category}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="px-4 py-2 border-t border-white/10 bg-black/40 flex items-center justify-between text-[10px] font-mono text-slate-400">
          <span>↑↓ Navigate • Enter Open</span>
          <span>Ctrl+K / ⌘K Anytime</span>
        </div>
      </div>
    </div>
  );
}
