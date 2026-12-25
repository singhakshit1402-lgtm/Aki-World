'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import TileAttachments from '@/components/TileAttachments';
import type { TileUploadItem } from '@/app/api/upload/route';
import { openInAppDocument } from '@/lib/academicLive';
import { isSafeHrefOrSrc } from '@/lib/portalFixes';
import {
  cacheDocumentOffline,
  getOfflineCachedDocKeys,
  normalizeDocCacheKey,
} from '@/lib/offlineMedia';

export type PaperTermTab = 'all' | 'mt1' | 'mt2' | 'endterm';

export interface EndTermPaperFile {
  label: string;
  url: string;
  sizeLabel: string;
  badge?: string;
}

export interface PaperCatalogEntry {
  id: string;
  name: string;
  code: string;
  short: string;
  icon: string;
  accentHex?: string;
  mt1: string;
  mt2: string;
  endTerm?: EndTermPaperFile[];
}

interface PapersHubStudioProps {
  papers: PaperCatalogEntry[];
  selectedTerm: PaperTermTab;
  onSelectTerm: (term: PaperTermTab) => void;
  revisedPapersMap: Record<string, boolean>;
  onToggleRevised: (paperId: string) => void;
  paperSearch: string;
  onPaperSearchChange: (value: string) => void;
  tileUploads: TileUploadItem[];
  isBoss: boolean;
  userSection?: string;
  onDeleteUpload: (id: string) => void;
  onOpenUploadModal: (tileId: string) => void;
  onSendQuery: (query: string, autoSwitchToChat?: boolean) => void;
  onBack: () => void;
}

const SOLVE_CMD_MAP: Record<string, string> = {
  maths: 'Solve full Maths MT2 paper',
  physics: 'Solve full Physics MT2 paper',
  ds: 'Solve full C++ MT2 paper',
  dt: 'Solve full DT MT2 paper',
  bee: 'Solve full Electrical MT2 paper',
  electronics: 'Solve full Electronics MT2 paper',
  evs: 'Solve full EVS MT2 paper',
  softskills: 'Solve full Soft Skills MT2 paper',
  mech: 'Solve full Mechanical MT2 paper',
  ai: 'Solve full AI MT2 paper',
};

const SUBJECT_ACCENT_HEX: Record<string, string> = {
  maths: '#38bdf8',
  physics: '#a855f7',
  ds: '#10b981',
  dt: '#f59e0b',
  bee: '#eab308',
  electronics: '#ec4899',
  evs: '#22c55e',
  softskills: '#14b8a6',
  mech: '#f97316',
  ai: '#818cf8',
};

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return `rgba(56, 189, 248, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export default function PapersHubStudio({
  papers,
  selectedTerm,
  onSelectTerm,
  revisedPapersMap,
  onToggleRevised,
  paperSearch,
  onPaperSearchChange,
  tileUploads,
  isBoss,
  userSection,
  onDeleteUpload,
  onOpenUploadModal,
  onSendQuery,
  onBack,
}: PapersHubStudioProps) {
  const [offlineKeys, setOfflineKeys] = useState<Set<string>>(() => new Set());
  const [cachingUrl, setCachingUrl] = useState<string | null>(null);
  const [quickFilter, setQuickFilter] = useState<'all' | 'endterm_ready' | 'pending'>('all');

  useEffect(() => {
    const syncKeys = () => {
      setOfflineKeys(getOfflineCachedDocKeys());
    };
    syncKeys();
    window.addEventListener('ika:offline-updated', syncKeys);
    return () => window.removeEventListener('ika:offline-updated', syncKeys);
  }, []);

  const totalEndTermPdfs = useMemo(
    () => papers.reduce((acc, p) => acc + (p.endTerm?.length || 0), 0),
    [papers]
  );

  const revisedCount = useMemo(
    () => papers.filter((p) => Boolean(revisedPapersMap[p.id])).length,
    [papers, revisedPapersMap]
  );

  const prepPct = Math.round((revisedCount / Math.max(1, papers.length)) * 100);

  const openDocumentSafely = useCallback(
    (rawUrl: string, paper: PaperCatalogEntry, docTitle: string) => {
      const firstUrl = rawUrl.split(',')[0]?.trim();
      if (!firstUrl || !isSafeHrefOrSrc(firstUrl)) return;
      const isPdf = /\.pdf(\?|$)/i.test(firstUrl);
      openInAppDocument({
        url: firstUrl,
        downloadUrl: firstUrl,
        title: `${paper.name} — ${docTitle}`,
        fileName:
          firstUrl.split('/').pop() || `${paper.short}_${docTitle}.${isPdf ? 'pdf' : 'jpg'}`,
        mimeType: isPdf ? 'application/pdf' : 'image/jpeg',
      });
    },
    []
  );

  const handleSaveOffline = useCallback(async (url: string) => {
    if (!url || !isSafeHrefOrSrc(url)) return;
    setCachingUrl(url);
    try {
      await cacheDocumentOffline(url);
      setOfflineKeys(getOfflineCachedDocKeys());
    } finally {
      setCachingUrl((prev) => (prev === url ? null : prev));
    }
  }, []);

  const visiblePapers = useMemo(() => {
    const q = paperSearch.trim().toLowerCase();
    const list = papers.filter((p) => {
      const matchSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        p.short.toLowerCase().includes(q) ||
        (p.endTerm || []).some((ef) => ef.label.toLowerCase().includes(q));
      if (!matchSearch) return false;
      if (quickFilter === 'endterm_ready') return Boolean(p.endTerm && p.endTerm.length > 0);
      if (quickFilter === 'pending') return !revisedPapersMap[p.id];
      return true;
    });

    if (selectedTerm === 'endterm') {
      return [...list].sort(
        (a, b) => (b.endTerm?.length || 0) - (a.endTerm?.length || 0)
      );
    }
    return list;
  }, [papers, paperSearch, quickFilter, revisedPapersMap, selectedTerm]);

  const handleCardPointerMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    el.style.setProperty('--my', `${e.clientY - rect.top}px`);
  }, []);

  return (
    <div className="flex-1 overflow-y-auto p-3.5 sm:p-6 md:p-8 flex justify-center w-full">
      <style jsx>{`
        @keyframes paperBeamSweep {
          0% {
            transform: translateX(-110%) skewX(-18deg);
          }
          100% {
            transform: translateX(240%) skewX(-18deg);
          }
        }
        @keyframes paperAuroraPulse {
          0%,
          100% {
            opacity: 0.45;
            transform: scale(1);
          }
          50% {
            opacity: 0.85;
            transform: scale(1.06);
          }
        }
        .paper-glass-card {
          position: relative;
          overflow: hidden;
          backdrop-filter: blur(22px) saturate(155%);
          -webkit-backdrop-filter: blur(22px) saturate(155%);
          transition:
            transform 260ms cubic-bezier(0.22, 1, 0.36, 1),
            border-color 240ms ease,
            box-shadow 260ms ease,
            background-color 240ms ease;
        }
        .paper-glass-card:hover {
          transform: translateY(-3px);
        }
        .paper-spotlight {
          pointer-events: none;
          position: absolute;
          inset: 0;
          opacity: 0;
          transition: opacity 280ms ease;
          background: radial-gradient(
            320px circle at var(--mx, 50%) var(--my, 20%),
            var(--spotlight-color, rgba(56, 189, 248, 0.18)),
            transparent 70%
          );
        }
        .paper-glass-card:hover .paper-spotlight {
          opacity: 1;
        }
        .paper-beam {
          animation: paperBeamSweep 5.8s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }
        .paper-aurora {
          animation: paperAuroraPulse 6.5s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .paper-beam,
          .paper-aurora {
            animation: none;
          }
          .paper-glass-card:hover {
            transform: none;
          }
        }
      `}</style>

      <div className="w-full max-w-5xl space-y-5 pb-14 animate-in fade-in duration-300">
        {/* FUTURISTIC TRANSLUCENT HEADER CONSOLE */}
        <section className="relative overflow-hidden rounded-3xl border border-white/[0.16] bg-slate-950/40 backdrop-blur-2xl shadow-[0_24px_70px_-20px_rgba(0,0,0,0.75)] p-4 sm:p-6">
          {/* Ambient translucent aura + diagonal light beam */}
          <div
            aria-hidden="true"
            className="paper-aurora pointer-events-none absolute -top-24 -right-16 w-72 h-72 rounded-full bg-gradient-to-br from-cyan-400/20 via-indigo-500/15 to-fuchsia-500/20 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="paper-aurora pointer-events-none absolute -bottom-24 -left-16 w-64 h-64 rounded-full bg-gradient-to-tr from-emerald-400/15 via-sky-500/15 to-purple-500/15 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="paper-beam pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/[0.06] to-transparent"
          />

          <div className="relative z-10 flex flex-col gap-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3.5">
              <div className="flex items-start gap-3">
                <button
                  type="button"
                  onClick={onBack}
                  className="mt-0.5 px-3 py-1.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.16] border border-white/[0.15] text-xs font-semibold text-slate-100 backdrop-blur-md transition active:scale-95 cursor-pointer flex-shrink-0"
                >
                  ← Hub
                </button>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-lg sm:text-2xl font-extrabold tracking-tight bg-gradient-to-r from-white via-cyan-100 to-indigo-200 bg-clip-text text-transparent">
                      Papers Vault &amp; Last-Year End-Term PYQs
                    </h2>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-cyan-400/15 text-cyan-200 border border-cyan-300/30 backdrop-blur-md">
                      {totalEndTermPdfs} End-Term PDFs + MT-1/2
                    </span>
                  </div>
                  <p className="text-xs text-slate-300/90 mt-1">
                    Translucent Instant Viewer • 89+ Offline Ready Docs &amp; Papers • One-Tap AI Key Solver
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  onSendQuery('Show all last year end term question papers PDF', true)
                }
                className="self-start md:self-auto px-3.5 py-2 rounded-2xl bg-gradient-to-r from-cyan-500/25 via-indigo-500/25 to-fuchsia-500/25 hover:from-cyan-500/40 hover:to-fuchsia-500/40 border border-cyan-300/35 text-xs font-bold text-white shadow-lg shadow-cyan-950/30 backdrop-blur-xl transition active:scale-95 cursor-pointer flex items-center gap-2"
              >
                <span>🤖</span>
                <span>Ask AI: All End-Term PYQs</span>
              </button>
            </div>

            {/* Prep Telemetry + Dynamic Segmented Term Bar */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-2 border-t border-white/[0.1]">
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className="flex items-center gap-2 text-[11px] font-semibold text-emerald-200 whitespace-nowrap">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
                  <span>
                    Prep: {revisedCount}/{papers.length} ({prepPct}%)
                  </span>
                </div>
                <div className="h-2 flex-1 max-w-xs rounded-full bg-white/[0.08] border border-white/[0.08] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-cyan-400 to-indigo-400 transition-all duration-500"
                    style={{ width: `${Math.max(4, prepPct)}%` }}
                  />
                </div>
              </div>

              {/* Clean Segmented Tabs */}
              <div
                role="tablist"
                aria-label="Exam Term Filter"
                className="inline-flex flex-wrap items-center gap-1 p-1 rounded-2xl bg-black/30 border border-white/[0.12] backdrop-blur-xl"
              >
                {(
                  [
                    { id: 'all', label: '✨ All Terms', activeCls: 'bg-white/20 text-white border-white/30 shadow-sm' },
                    { id: 'endterm', label: `🎓 End-Term PYQs (${totalEndTermPdfs})`, activeCls: 'bg-gradient-to-r from-amber-500/35 to-orange-500/30 text-amber-100 border-amber-300/45 shadow-[0_0_18px_rgba(245,158,11,0.25)]' },
                    { id: 'mt1', label: '📘 MT-1', activeCls: 'bg-sky-500/30 text-sky-100 border-sky-300/40' },
                    { id: 'mt2', label: '🟣 MT-2', activeCls: 'bg-purple-500/30 text-purple-100 border-purple-300/40' },
                  ] as const
                ).map((tab) => {
                  const active = selectedTerm === tab.id;
                  return (
                    <button
                      key={tab.id}
                      role="tab"
                      aria-selected={active}
                      type="button"
                      onClick={() => onSelectTerm(tab.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all duration-200 cursor-pointer active:scale-95 ${
                        active
                          ? tab.activeCls
                          : 'border-transparent text-slate-300 hover:text-white hover:bg-white/[0.06]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* SHARED CLASSROOM UPLOADS (SLIDES OUT CLEANLY) */}
        <TileAttachments
          tileId="papers"
          tileName="Sample Papers & End-Term PYQs"
          uploads={tileUploads}
          isBoss={isBoss}
          userSection={userSection}
          onDelete={onDeleteUpload}
          onOpenUploadModal={onOpenUploadModal}
        />

        {/* FROSTED SEARCH + INSTANT CHIPS */}
        <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center">
          <div className="relative flex-1">
            <span
              aria-hidden="true"
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-300 text-xs"
            >
              🔍
            </span>
            <input
              type="text"
              value={paperSearch}
              onChange={(e) => onPaperSearchChange(e.target.value)}
              placeholder="Search subject, code (25CS101), C++, Maths, End-Term PYQ..."
              className="w-full rounded-2xl bg-slate-950/38 backdrop-blur-xl border border-white/[0.15] focus:border-cyan-300/50 pl-9 pr-9 py-2.5 text-xs text-white placeholder-slate-400 outline-none shadow-inner transition"
            />
            {paperSearch && (
              <button
                type="button"
                onClick={() => onPaperSearchChange('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-300 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {(
              [
                { id: 'all', label: 'All (10)' },
                { id: 'endterm_ready', label: '🎓 Has End-Term (8)' },
                { id: 'pending', label: `⏳ Unrevised (${papers.length - revisedCount})` },
              ] as const
            ).map((chip) => {
              const active = quickFilter === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setQuickFilter(chip.id)}
                  className={`px-3 py-2 rounded-2xl text-[11px] font-semibold backdrop-blur-xl border transition cursor-pointer ${
                    active
                      ? 'bg-cyan-500/25 border-cyan-300/45 text-cyan-100'
                      : 'bg-slate-950/35 border-white/[0.12] text-slate-300 hover:text-white hover:bg-white/[0.08]'
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* TRANSLUCENT DYNAMIC SUBJECT CARDS GRID */}
        {visiblePapers.length === 0 ? (
          <div className="rounded-3xl border border-white/[0.12] bg-slate-950/35 backdrop-blur-xl p-8 text-center space-y-2">
            <p className="text-sm font-semibold text-white">No matching subjects found</p>
            <p className="text-xs text-slate-300">
              Try clearing the filter or search by code like 25AS102 or 25CS101.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {visiblePapers.map((paper, idx) => {
              const accentHex =
                paper.accentHex || SUBJECT_ACCENT_HEX[paper.id] || '#38bdf8';
              const isRevised = Boolean(revisedPapersMap[paper.id]);
              const endTerms = paper.endTerm || [];
              const showEndTermSection =
                selectedTerm === 'all' || selectedTerm === 'endterm';
              const showMtStrip =
                selectedTerm === 'all' ||
                selectedTerm === 'mt1' ||
                selectedTerm === 'mt2';

              const chatPrompt =
                selectedTerm === 'endterm'
                  ? endTerms.length > 0
                    ? `${paper.short} last year end term paper dikhao`
                    : `${paper.short} MT 2 paper dikhao`
                  : selectedTerm === 'mt1'
                  ? `${paper.short} MT 1 paper dikhao`
                  : selectedTerm === 'mt2'
                  ? `${paper.short} MT 2 paper dikhao`
                  : endTerms.length > 0
                  ? `${paper.short} end term aur MT 2 paper dikhao`
                  : `${paper.short} both MT 1 and MT 2 paper dikhao`;

              const primaryFileForOffline =
                endTerms[0]?.url || paper.mt2 || paper.mt1;
              const hasAnyOffline = [
                ...(endTerms.map((e) => e.url)),
                paper.mt2,
                paper.mt1,
              ].some((u) => offlineKeys.has(normalizeDocCacheKey(u)));

              return (
                <div
                  key={paper.id}
                  onMouseMove={handleCardPointerMove}
                  style={
                    {
                      '--spotlight-color': hexToRgba(accentHex, 0.2),
                      animationDelay: `${Math.min(idx * 45, 320)}ms`,
                    } as React.CSSProperties
                  }
                  className={`paper-glass-card group rounded-3xl border p-4 sm:p-5 flex flex-col justify-between gap-3.5 animate-in fade-in slide-in-from-bottom-2 duration-300 ${
                    isRevised
                      ? 'bg-emerald-950/28 border-emerald-400/45 shadow-[0_14px_40px_-14px_rgba(16,185,129,0.28)]'
                      : 'bg-slate-950/38 border-white/[0.13] hover:border-white/30 shadow-[0_14px_42px_-16px_rgba(0,0,0,0.65)]'
                  }`}
                >
                  {/* Dynamic Pointer Radial Spotlight */}
                  <div aria-hidden="true" className="paper-spotlight" />

                  {/* Subtle top-right translucent orb + watermark */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-10 -right-10 w-32 h-32 rounded-full blur-2xl opacity-35 group-hover:opacity-65 transition-opacity duration-300"
                    style={{ background: hexToRgba(accentHex, 0.35) }}
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-4 top-10 text-5xl opacity-[0.07] group-hover:opacity-[0.14] group-hover:scale-110 transition-all duration-300 select-none"
                  >
                    {paper.icon}
                  </span>

                  {/* Card Header */}
                  <div className="relative z-10 space-y-2">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span
                          className="text-[10px] font-mono font-semibold px-2.5 py-0.5 rounded-full border backdrop-blur-md"
                          style={{
                            backgroundColor: hexToRgba(accentHex, 0.16),
                            borderColor: hexToRgba(accentHex, 0.38),
                            color: '#f8fafc',
                          }}
                        >
                          {paper.code}
                        </span>
                        {endTerms.length > 0 && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-400/18 text-amber-100 border border-amber-300/35">
                            🎓 {endTerms.length} End-Term PYQ{endTerms.length > 1 ? 's' : ''}
                          </span>
                        )}
                        {hasAnyOffline && (
                          <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-emerald-500/18 text-emerald-200 border border-emerald-400/35">
                            📴 Cached
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onToggleRevised(paper.id)}
                          className={`text-[10px] font-bold px-2.5 py-1 rounded-full border backdrop-blur-md cursor-pointer transition active:scale-95 ${
                            isRevised
                              ? 'bg-emerald-500/30 text-emerald-100 border-emerald-300/50'
                              : 'bg-white/[0.07] text-slate-300 border-white/[0.14] hover:text-white hover:bg-white/[0.14]'
                          }`}
                        >
                          {isRevised ? '✅ Revised' : '○ Mark Done'}
                        </button>
                        <span className="text-xl leading-none">{paper.icon}</span>
                      </div>
                    </div>

                    <div>
                      <h3 className="font-bold text-sm sm:text-base text-white leading-snug tracking-tight">
                        {paper.name}
                      </h3>
                      <p className="text-[11px] text-slate-300/80 mt-0.5">
                        {paper.short} • {endTerms.length > 0 ? 'End-Term PDF + MT-1 & MT-2 Ready' : 'MT-1 & MT-2 Official Papers'}
                      </p>
                    </div>
                  </div>

                  {/* Card Body: End-Term PYQs + MT-1/MT-2 */}
                  <div className="relative z-10 space-y-2.5 pt-2.5 border-t border-white/[0.09]">
                    {/* LAST YEAR END-TERM PYQ PDFS */}
                    {showEndTermSection && (
                      endTerms.length > 0 ? (
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-amber-200/90 px-0.5">
                            <span>🎓 Last Year End-Term (PDF)</span>
                            <span>{endTerms.length} File{endTerms.length > 1 ? 's' : ''}</span>
                          </div>
                          {endTerms.map((ef) => {
                            const key = normalizeDocCacheKey(ef.url);
                            const isCached = offlineKeys.has(key);
                            const isCaching = cachingUrl === ef.url;
                            return (
                              <div
                                key={ef.url}
                                className="flex items-center gap-1.5 rounded-2xl bg-gradient-to-r from-amber-500/14 via-orange-500/10 to-white/[0.04] border border-amber-300/25 hover:border-amber-300/50 p-1.5 transition"
                              >
                                <button
                                  type="button"
                                  onClick={() => openDocumentSafely(ef.url, paper, ef.label)}
                                  className="flex-1 flex items-center justify-between gap-2 text-left px-2.5 py-1.5 rounded-xl hover:bg-white/[0.08] transition cursor-pointer min-w-0"
                                >
                                  <span className="text-xs font-semibold text-amber-50 truncate">
                                    📄 {ef.label}
                                  </span>
                                  <span className="text-[10px] font-mono text-amber-200/90 flex-shrink-0">
                                    {ef.sizeLabel}
                                  </span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void handleSaveOffline(ef.url)}
                                  disabled={isCaching}
                                  title={
                                    isCached
                                      ? 'Cached for instant offline open'
                                      : 'Save PDF into browser offline cache'
                                  }
                                  className={`px-2 py-1.5 rounded-xl text-[11px] font-semibold border transition cursor-pointer flex-shrink-0 ${
                                    isCached
                                      ? 'bg-emerald-500/20 border-emerald-400/35 text-emerald-100'
                                      : 'bg-white/[0.07] hover:bg-white/[0.15] border-white/[0.12] text-slate-200'
                                  }`}
                                >
                                  {isCaching ? '⏳' : isCached ? '📴' : '💾'}
                                </button>
                                <a
                                  href={ef.url}
                                  download
                                  title={`Download ${ef.label}`}
                                  className="px-2.5 py-1.5 rounded-xl bg-white/[0.07] hover:bg-white/[0.16] border border-white/[0.12] text-amber-100 text-xs font-medium transition flex-shrink-0"
                                >
                                  📥
                                </a>
                              </div>
                            );
                          })}
                        </div>
                      ) : selectedTerm === 'endterm' ? (
                        <div className="rounded-2xl bg-white/[0.04] border border-white/[0.09] px-3 py-2 text-[11px] text-slate-300 flex items-center justify-between gap-2">
                          <span>MT-1 &amp; MT-2 ready • End-Term PYQ pending upload</span>
                          <button
                            type="button"
                            onClick={() => openDocumentSafely(paper.mt2, paper, 'MT-2')}
                            className="text-purple-200 hover:text-white font-semibold underline cursor-pointer flex-shrink-0"
                          >
                            View MT-2
                          </button>
                        </div>
                      ) : null
                    )}

                    {/* MT-1 & MT-2 CHIPS */}
                    {showMtStrip && (
                      <div className="grid grid-cols-2 gap-2">
                        {(selectedTerm === 'all' || selectedTerm === 'mt1') && (
                          <div
                            className={`${
                              selectedTerm === 'mt1' ? 'col-span-2' : 'col-span-1'
                            } flex items-center gap-1`}
                          >
                            <button
                              type="button"
                              onClick={() => openDocumentSafely(paper.mt1, paper, 'MT-1')}
                              className="flex-1 py-2 px-2.5 rounded-2xl bg-sky-500/15 hover:bg-sky-500/28 border border-sky-400/28 text-sky-100 text-xs font-semibold transition cursor-pointer active:scale-95"
                            >
                              👁️ MT-1
                            </button>
                            <a
                              href={paper.mt1.split(',')[0]?.trim()}
                              download
                              title="Download MT-1"
                              className="px-2.5 py-2 rounded-2xl bg-white/[0.06] hover:bg-white/[0.15] border border-white/[0.1] text-sky-200 text-xs transition"
                            >
                              📥
                            </a>
                          </div>
                        )}
                        {(selectedTerm === 'all' || selectedTerm === 'mt2') && (
                          <div
                            className={`${
                              selectedTerm === 'mt2' ? 'col-span-2' : 'col-span-1'
                            } flex items-center gap-1`}
                          >
                            <button
                              type="button"
                              onClick={() => openDocumentSafely(paper.mt2, paper, 'MT-2')}
                              className="flex-1 py-2 px-2.5 rounded-2xl bg-purple-500/15 hover:bg-purple-500/28 border border-purple-400/28 text-purple-100 text-xs font-semibold transition cursor-pointer active:scale-95"
                            >
                              👁️ MT-2
                            </button>
                            <a
                              href={paper.mt2.split(',')[0]?.trim()}
                              download
                              title="Download MT-2"
                              className="px-2.5 py-2 rounded-2xl bg-white/[0.06] hover:bg-white/[0.15] border border-white/[0.1] text-purple-200 text-xs transition"
                            >
                              📥
                            </a>
                          </div>
                        )}
                      </div>
                    )}

                    {/* PRIMARY AI ACTIONS */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-0.5">
                      <button
                        type="button"
                        onClick={() =>
                          onSendQuery(
                            SOLVE_CMD_MAP[paper.id] || `Solve full ${paper.short} MT2 paper`,
                            true
                          )
                        }
                        className="px-3 py-2 rounded-2xl bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/35 text-emerald-100 hover:text-white text-xs font-semibold transition cursor-pointer active:scale-95"
                      >
                        ✅ Solved MT-2 Key
                      </button>
                      <button
                        type="button"
                        onClick={() => onSendQuery(chatPrompt, true)}
                        className="px-3 py-2 rounded-2xl bg-white/[0.09] hover:bg-white/[0.18] border border-white/[0.18] text-slate-100 text-xs font-semibold transition cursor-pointer active:scale-95 flex items-center justify-center gap-1.5"
                      >
                        <span>🤖</span>
                        <span>
                          {selectedTerm === 'endterm' && endTerms.length > 0
                            ? 'End-Term in AI Chat'
                            : selectedTerm === 'mt1'
                            ? 'MT-1 in AI Chat'
                            : selectedTerm === 'mt2'
                            ? 'MT-2 in AI Chat'
                            : 'Open Papers in AI Chat'}
                        </span>
                      </button>
                    </div>

                    {!endTerms.length && !hasAnyOffline && primaryFileForOffline && (
                      <div className="hidden" aria-hidden="true" />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
