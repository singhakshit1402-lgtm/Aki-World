'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import TileAttachments from '@/components/TileAttachments';
import type { TileUploadItem } from '@/app/api/upload/route';
import {
  isSubjectInAcademicGroup,
  openInAppDocument,
  resolveAcademicGroup,
  type AcademicSubjectGroup,
} from '@/lib/academicLive';
import { isSafeHrefOrSrc } from '@/lib/portalFixes';
import {
  cacheDocumentOffline,
  getOfflineCachedDocKeys,
  normalizeDocCacheKey,
} from '@/lib/offlineMedia';
import { buildPaperShareUrl, shareDirectLink } from '@/lib/assignmentMeta';
import { getPaperFileTombstoneId } from '@/lib/collegeLibrary';
import { closeNavLayer, useNavBackLayer } from '@/lib/navStack';

export type PaperTermTab = 'all' | 'mt1' | 'mt2' | 'endterm';

export interface EndTermPaperFile {
  label: string;
  url: string;
  sizeLabel: string;
  pages?: number;
  autoCached?: boolean;
  onDemandHeavy?: boolean;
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

// Official ABES COE Tentative Datesheets (Ref 051 Make-Up: 3:00–4:15 PM | Ref 052 End-Term: 2:30–4:30 PM)
const SUBJECT_EXAM_DATES: Record<string, { makeup: string; endTerm: string; track: string }> = {
  maths: { makeup: 'Mon 04 Jan • 3:00 PM', endTerm: 'Sat 16 Jan • 2:30 PM', track: 'All 1st Yr' },
  ds: { makeup: 'Tue 05 Jan • 3:00 PM', endTerm: 'Wed 27 Jan • 2:30 PM', track: 'All 1st Yr' },
  ai: { makeup: 'Wed 06 Jan • 3:00 PM', endTerm: 'Thu 21 Jan • 2:30 PM', track: 'CSE(1-7)/AIML' },
  physics: { makeup: 'Thu 07 Jan • 3:00 PM', endTerm: 'Sat 23 Jan • 2:30 PM', track: 'CSE(1-7)/AIML' },
  evs: { makeup: 'Fri 08 Jan • 3:00 PM', endTerm: 'Mon 25 Jan • 2:30 PM', track: 'CSE(1-7)/AIML' },
  bee: { makeup: 'Sat 09 Jan • 3:00 PM', endTerm: 'Tue 19 Jan • 2:30 PM', track: 'CSE(1-7)/AIML' },
  dt: { makeup: 'Wed 06 Jan • 3:00 PM', endTerm: 'Thu 21 Jan • 2:30 PM', track: 'CSE(8-15)/ECE/ME' },
  mech: { makeup: 'Thu 07 Jan • 3:00 PM', endTerm: 'Sat 23 Jan • 2:30 PM', track: 'CSE(8-15)/ECE/ME' },
  softskills: { makeup: 'Fri 08 Jan • 3:00 PM', endTerm: 'Mon 25 Jan • 2:30 PM', track: 'CSE(8-15)/ECE/ME' },
  electronics: { makeup: 'Sat 09 Jan • 3:00 PM', endTerm: 'Tue 19 Jan • 2:30 PM', track: 'CSE(8-15)/ECE/ME' },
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
  const [activeSubjectId, setActiveSubjectId] = useState<string>(() => papers[0]?.id || 'maths');
  const [subjectModalOpen, setSubjectModalOpen] = useState<boolean>(false);
  const [layoutMode, setLayoutMode] = useState<'desk' | 'index'>('desk');
  const [directLinkCopied, setDirectLinkCopied] = useState(false);
  const [sharedPaperKey, setSharedPaperKey] = useState<string | null>(null);
  const [bossGroupFilter, setBossGroupFilter] = useState<'all' | AcademicSubjectGroup>('all');

  const activeGroupFilter: AcademicSubjectGroup | null = useMemo(() => {
    if (!isBoss) return resolveAcademicGroup(userSection);
    return bossGroupFilter === 'all' ? null : bossGroupFilter;
  }, [isBoss, userSection, bossGroupFilter]);

  const groupScopedPapers = useMemo(() => {
    if (!activeGroupFilter) return papers;
    return papers.filter((p) => isSubjectInAcademicGroup(p.id, activeGroupFilter));
  }, [papers, activeGroupFilter]);

  const closeSubjectModal = useCallback(() => {
    closeNavLayer('papers:subject', () => setSubjectModalOpen(false));
  }, []);

  useNavBackLayer(subjectModalOpen, 'papers:subject', () => setSubjectModalOpen(false), 'overlay');

  useEffect(() => {
    if (!subjectModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeSubjectModal();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
    };
  }, [subjectModalOpen, closeSubjectModal]);

  const handleSharePaper = useCallback(async (url: string, label: string, key: string) => {
    const res = await shareDirectLink({
      url: buildPaperShareUrl(url, label),
      title: label,
      text: `Open "${label}" on ABES Campus Oracle`,
    });
    if (res !== 'failed') {
      setSharedPaperKey(key);
      window.setTimeout(() => setSharedPaperKey((prev) => (prev === key ? null : prev)), 2000);
    }
  }, []);

  const confirmAndDeletePaper = useCallback(
    (url: string, label: string) => {
      if (!isBoss || !url) return;
      const tid = getPaperFileTombstoneId(url);
      const ok =
        typeof window === 'undefined'
          ? true
          : window.confirm(`Delete "${label}" everywhere for all students?`);
      if (ok) onDeleteUpload(tid);
    },
    [isBoss, onDeleteUpload]
  );

  const directLinkUrl = useMemo(() => {
    const base =
      typeof window !== 'undefined' && window.location?.origin
        ? window.location.origin
        : 'https://ki-world.vercel.app';
    const params = new URLSearchParams({ open: 'papers' });
    if (selectedTerm !== 'all') params.set('term', selectedTerm);
    return `${base}/?${params.toString()}`;
  }, [selectedTerm]);

  const handleCopyDirectPapersLink = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(directLinkUrl);
      setDirectLinkCopied(true);
    } catch {
      try {
        const ta = document.createElement('textarea');
        ta.value = directLinkUrl;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        setDirectLinkCopied(true);
      } catch {}
    }
    window.setTimeout(() => setDirectLinkCopied(false), 2600);
  }, [directLinkUrl]);

  useEffect(() => {
    const syncKeys = () => setOfflineKeys(getOfflineCachedDocKeys());
    syncKeys();
    window.addEventListener('ika:offline-updated', syncKeys);
    return () => window.removeEventListener('ika:offline-updated', syncKeys);
  }, []);

  const totalEndTermPdfs = useMemo(
    () => groupScopedPapers.reduce((acc, p) => acc + (p.endTerm?.length || 0), 0),
    [groupScopedPapers]
  );

  const endTermSubjectCount = useMemo(
    () => groupScopedPapers.filter((p) => (p.endTerm?.length || 0) > 0).length,
    [groupScopedPapers]
  );

  const revisedCount = useMemo(
    () => groupScopedPapers.filter((p) => Boolean(revisedPapersMap[p.id])).length,
    [groupScopedPapers, revisedPapersMap]
  );

  const prepPct = Math.round((revisedCount / Math.max(1, groupScopedPapers.length)) * 100);

  const openDocumentSafely = useCallback(
    (rawUrl: string, paper: PaperCatalogEntry, docTitle: string) => {
      const firstUrl = rawUrl.split(',')[0]?.trim();
      if (!firstUrl || !isSafeHrefOrSrc(firstUrl)) return;
      const isPdf = /\.pdf(\?|$)/i.test(firstUrl);
      openInAppDocument({
        url: firstUrl,
        downloadUrl: firstUrl,
        title: `${paper.name} (${paper.code}) — ${docTitle}`,
        fileName:
          firstUrl.split('/').pop() || `${paper.short}_${docTitle}.${isPdf ? 'pdf' : 'jpg'}`,
        mimeType: isPdf ? 'application/pdf' : 'image/jpeg',
        uploadId: getPaperFileTombstoneId(firstUrl),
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
    const list = groupScopedPapers.filter((p) => {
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
      return [...list].sort((a, b) => (b.endTerm?.length || 0) - (a.endTerm?.length || 0));
    }
    return list;
  }, [groupScopedPapers, paperSearch, quickFilter, revisedPapersMap, selectedTerm]);

  useEffect(() => {
    if (visiblePapers.length > 0 && !visiblePapers.some((p) => p.id === activeSubjectId)) {
      setActiveSubjectId(visiblePapers[0].id);
    }
  }, [visiblePapers, activeSubjectId]);

  const activePaper = useMemo(
    () =>
      visiblePapers.find((p) => p.id === activeSubjectId) ||
      visiblePapers[0] ||
      groupScopedPapers[0] ||
      papers[0],
    [visiblePapers, activeSubjectId, groupScopedPapers, papers]
  );

  const activeAccent =
    (activePaper && (activePaper.accentHex || SUBJECT_ACCENT_HEX[activePaper.id])) || '#38bdf8';

  const handleInspectorPointerMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    el.style.setProperty('--my', `${e.clientY - rect.top}px`);
  }, []);

  const buildSubjectChatQuery = useCallback(
    (paper: PaperCatalogEntry) => {
      const hasEnd = (paper.endTerm?.length || 0) > 0;
      if (selectedTerm === 'endterm') {
        return hasEnd
          ? `${paper.short} last year end term paper dikhao`
          : `${paper.short} MT 2 paper dikhao`;
      }
      if (selectedTerm === 'mt1') return `${paper.short} MT 1 paper dikhao`;
      if (selectedTerm === 'mt2') return `${paper.short} MT 2 paper dikhao`;
      return hasEnd
        ? `${paper.short} end term aur MT 2 paper dikhao`
        : `${paper.short} both MT 1 and MT 2 paper dikhao`;
    },
    [selectedTerm]
  );

  return (
    <div className="flex-1 overflow-y-auto p-3 sm:p-5 md:p-7 flex justify-center w-full">
      <style jsx>{`
        @keyframes deskAuroraSweep {
          0% {
            transform: translateX(-120%) skewX(-16deg);
          }
          100% {
            transform: translateX(250%) skewX(-16deg);
          }
        }
        .desk-glass {
          position: relative;
          overflow: hidden;
          backdrop-filter: blur(24px) saturate(150%);
          -webkit-backdrop-filter: blur(24px) saturate(150%);
        }
        .desk-spotlight {
          pointer-events: none;
          position: absolute;
          inset: 0;
          opacity: 0;
          transition: opacity 260ms ease;
          background: radial-gradient(
            420px circle at var(--mx, 55%) var(--my, 25%),
            var(--desk-glow, rgba(56, 189, 248, 0.16)),
            transparent 72%
          );
        }
        .desk-glass:hover .desk-spotlight {
          opacity: 1;
        }
        .desk-beam {
          animation: deskAuroraSweep 6.4s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .desk-beam {
            animation: none;
          }
        }
      `}</style>

      <div className="w-full max-w-6xl space-y-4 pb-16 animate-in fade-in duration-300">
        {/* COMPACT SLEEK PAPERS TOOLBAR */}
        <header className="desk-glass rounded-2xl border border-white/[0.14] bg-slate-950/42 px-3 py-2.5 sm:px-4 sm:py-3 shadow-lg space-y-2">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={onBack}
                className="px-2.5 py-1 rounded-lg bg-white/[0.08] hover:bg-white/[0.16] border border-white/[0.14] text-[11px] font-semibold text-white transition active:scale-95 cursor-pointer flex-shrink-0"
              >
                ← Hub
              </button>
              <h2 className="text-sm sm:text-base font-bold text-white truncate">
                Papers Hub
              </h2>
              {activeGroupFilter && (
                <span className="px-2 py-0.5 rounded-full text-[9.5px] font-semibold bg-sky-400/15 text-sky-100 border border-sky-300/30 whitespace-nowrap">
                  {activeGroupFilter === 'electrical' ? '⚡ Electrical' : '🔌 Electronics'}
                </span>
              )}
              <span className="hidden md:inline-block px-2 py-0.5 rounded-full text-[9.5px] font-mono font-bold bg-amber-400/15 text-amber-100 border border-amber-300/30">
                Make-Up 4–11 Jan • End 16–29 Jan
              </span>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              <div className="inline-flex items-center p-0.5 rounded-lg bg-black/35 border border-white/[0.12]">
                <button
                  type="button"
                  onClick={() => setLayoutMode('desk')}
                  className={`px-2 py-0.5 rounded-md text-[10.5px] font-semibold transition cursor-pointer ${
                    layoutMode === 'desk' ? 'bg-white/20 text-white' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Squares
                </button>
                <button
                  type="button"
                  onClick={() => setLayoutMode('index')}
                  className={`px-2 py-0.5 rounded-md text-[10.5px] font-semibold transition cursor-pointer ${
                    layoutMode === 'index' ? 'bg-white/20 text-white' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Table
                </button>
              </div>
              <button
                type="button"
                data-testid="papers-copy-direct-link-btn"
                onClick={handleCopyDirectPapersLink}
                title={`Copy direct link: ${directLinkUrl}`}
                className="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/35 text-[10.5px] font-bold text-emerald-100 cursor-pointer"
              >
                {directLinkCopied ? '✓ Copied' : '🔗 Link'}
              </button>
              <button
                type="button"
                onClick={() => onSendQuery('Show all last year end term question papers PDF', true)}
                className="px-2.5 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-300/35 text-[10.5px] font-bold text-cyan-100 cursor-pointer"
              >
                🤖 AI PYQs
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 flex-wrap pt-1.5 border-t border-white/[0.08]">
            <div className="flex items-center gap-2">
              <span className="text-[10.5px] font-mono text-emerald-200 whitespace-nowrap">
                {revisedCount}/{groupScopedPapers.length} Revised ({prepPct}%)
              </span>
              <div className="h-1 w-16 rounded-full bg-white/[0.1] overflow-hidden hidden sm:block">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400 transition-all duration-300"
                  style={{ width: `${Math.max(4, prepPct)}%` }}
                />
              </div>
            </div>

            <div role="tablist" aria-label="Exam Term Filter" className="inline-flex items-center gap-1 flex-wrap">
              {(
                [
                  { id: 'all', label: 'All', activeCls: 'bg-white/20 text-white border-white/30' },
                  { id: 'endterm', label: `End-Term (${totalEndTermPdfs})`, activeCls: 'bg-amber-500/30 text-amber-100 border-amber-300/45' },
                  { id: 'mt2', label: 'MT-2', activeCls: 'bg-purple-500/30 text-purple-100 border-purple-300/40' },
                  { id: 'mt1', label: 'MT-1', activeCls: 'bg-sky-500/30 text-sky-100 border-sky-300/40' },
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
                    className={`px-2.5 py-0.5 rounded-lg text-[10.5px] font-semibold border transition cursor-pointer ${
                      active ? tab.activeCls : 'border-transparent text-slate-300 hover:text-white hover:bg-white/[0.06]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </header>

        {/* COMPACT SEARCH & QUICK CHIPS */}
        <div className="flex flex-col sm:flex-row gap-1.5 items-stretch sm:items-center">
          <div className="relative flex-1">
            <span aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[11px]">
              🔍
            </span>
            <input
              type="text"
              value={paperSearch}
              onChange={(e) => onPaperSearchChange(e.target.value)}
              placeholder="Subject ya code search karo (e.g. 25CS101, Maths, BEE)..."
              className="w-full rounded-xl bg-slate-950/40 backdrop-blur-xl border border-white/[0.12] focus:border-cyan-300/45 pl-8 pr-8 py-1.5 text-xs text-white placeholder-slate-400 outline-none transition"
            />
            {paperSearch && (
              <button
                type="button"
                onClick={() => onPaperSearchChange('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-300 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            )}
          </div>

          <div className="flex items-center gap-1 flex-wrap">
            {isBoss &&
              (
                [
                  { id: 'all', label: 'All Groups' },
                  { id: 'electrical', label: '⚡ Elec' },
                  { id: 'electronics', label: '🔌 Elex' },
                ] as const
              ).map((gp) => (
                <button
                  key={`grp-${gp.id}`}
                  type="button"
                  onClick={() => setBossGroupFilter(gp.id)}
                  className={`px-2.5 py-1 rounded-xl text-[10.5px] font-semibold backdrop-blur-xl border transition cursor-pointer ${
                    bossGroupFilter === gp.id
                      ? 'bg-sky-500/25 border-sky-300/45 text-sky-100'
                      : 'bg-slate-950/35 border-white/[0.1] text-slate-300 hover:text-white'
                  }`}
                >
                  {gp.label}
                </button>
              ))}
            {(
              [
                { id: 'all', label: `All (${groupScopedPapers.length})` },
                { id: 'endterm_ready', label: `End-Term (${endTermSubjectCount})` },
                { id: 'pending', label: `Baaki (${groupScopedPapers.length - revisedCount})` },
              ] as const
            ).map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => setQuickFilter(chip.id)}
                className={`px-2.5 py-1 rounded-xl text-[10.5px] font-semibold backdrop-blur-xl border transition cursor-pointer ${
                  quickFilter === chip.id
                    ? 'bg-cyan-500/25 border-cyan-300/45 text-cyan-100'
                    : 'bg-slate-950/35 border-white/[0.1] text-slate-300 hover:text-white'
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>

        {/* MODE 1: BRAND-NEW 2-PANE TRANSLUCENT SPLIT EXAM COMMAND DESK */}
        {layoutMode === 'desk' ? (
          visiblePapers.length === 0 || !activePaper ? (
            <div className="rounded-3xl border border-white/[0.12] bg-slate-950/35 backdrop-blur-xl p-8 text-center space-y-2">
              <p className="text-sm font-semibold text-white">No subjects match your filter</p>
              <p className="text-xs text-slate-300">Clear the search box or switch back to All subjects.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* SUBJECT-WISE SQUARE TABS GRID (CLEAN PROFESSIONAL PAPERS PORTAL) */}
              <section
                aria-label="Subject Tabs"
                className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5 sm:gap-3"
              >
                {visiblePapers.map((p) => {
                  const selected = p.id === activePaper.id;
                  const accent = p.accentHex || SUBJECT_ACCENT_HEX[p.id] || '#38bdf8';
                  const endCount = p.endTerm?.length || 0;
                  const totalFiles = endCount + (p.mt1 ? 1 : 0) + (p.mt2 ? 1 : 0);
                  const isRev = Boolean(revisedPapersMap[p.id]);
                  const examDate = SUBJECT_EXAM_DATES[p.id];
                  const isCached = [...(p.endTerm?.map((e) => e.url) || []), p.mt2, p.mt1]
                    .filter(Boolean)
                    .some((u) => offlineKeys.has(normalizeDocCacheKey(u)));

                  return (
                    <button
                      key={`sq-${p.id}`}
                      type="button"
                      data-testid={`paper-index-${p.id}`}
                      onClick={() => {
                        setActiveSubjectId(p.id);
                        setSubjectModalOpen(true);
                      }}
                      style={
                        selected
                          ? {
                              backgroundColor: hexToRgba(accent, 0.2),
                              borderColor: hexToRgba(accent, 0.7),
                              boxShadow: `0 12px 28px -12px ${hexToRgba(accent, 0.55)}`,
                            }
                          : undefined
                      }
                      className={`group relative aspect-square rounded-2xl border p-3 sm:p-3.5 text-left flex flex-col justify-between transition-all duration-200 cursor-pointer active:scale-[0.97] micro-card-lift backdrop-blur-xl ${
                        selected
                          ? 'text-white ring-1 ring-white/25'
                          : 'bg-slate-950/42 border-white/[0.12] hover:bg-white/[0.08] hover:border-white/[0.24] text-slate-200'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-1.5 w-full">
                        <span
                          className="w-10 h-10 rounded-xl border flex items-center justify-center text-xl transition-transform duration-200 group-hover:scale-105"
                          style={{
                            backgroundColor: hexToRgba(accent, selected ? 0.26 : 0.14),
                            borderColor: hexToRgba(accent, selected ? 0.5 : 0.28),
                          }}
                        >
                          {p.icon}
                        </span>
                        <div className="flex items-center gap-1">
                          {isCached && (
                            <span title="Cached offline" className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_6px_#34d399]" />
                          )}
                          {isRev && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-500/25 text-emerald-200 font-bold">
                              ✓
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="space-y-1 min-w-0">
                        <div className="text-xs sm:text-[13px] font-bold text-white leading-tight line-clamp-2">
                          {p.short}
                        </div>
                        <div className="text-[10px] font-mono text-slate-300/90 truncate">
                          {p.code}
                        </div>
                        <div className="flex items-center justify-between gap-1 pt-0.5">
                          <span
                            className={`text-[9.5px] font-mono font-bold px-1.5 py-0.5 rounded-md border ${
                              endCount > 0
                                ? 'bg-amber-400/15 text-amber-100 border-amber-300/35'
                                : 'bg-white/[0.06] text-slate-300 border-white/10'
                            }`}
                          >
                            {totalFiles} Files
                          </span>
                          {examDate && (
                            <span className="text-[9px] font-mono text-slate-300/80 truncate">
                              {examDate.endTerm.split('•')[0].trim()}
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </section>

              {/* SUBJECT PAPERS MODAL (OPENS RIGHT ON CLICKING ANY SQUARE!) */}
              {subjectModalOpen && (
                <div
                  role="dialog"
                  aria-modal="true"
                  aria-label={`${activePaper.name} Papers`}
                  onClick={closeSubjectModal}
                  className="fixed inset-0 z-[150] bg-black/78 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
                >
                  <section
                    onClick={(e) => e.stopPropagation()}
                    onMouseMove={handleInspectorPointerMove}
                    style={{ '--desk-glow': hexToRgba(activeAccent, 0.2) } as React.CSSProperties}
                    className="w-full max-w-3xl max-h-[88vh] overflow-y-auto desk-glass rounded-3xl border border-white/[0.18] bg-[#0b0e17]/95 p-4 sm:p-6 space-y-4 shadow-[0_28px_80px_rgba(0,0,0,0.88)] micro-modal-pop"
                  >
                <div aria-hidden="true" className="desk-spotlight" />
                <div
                  aria-hidden="true"
                  className="pointer-events-none -top-16 -right-16 absolute w-56 h-56 rounded-full blur-3xl opacity-35"
                  style={{ background: hexToRgba(activeAccent, 0.4) }}
                />

                {/* Active Subject Header */}
                <div className="relative z-10 flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-white/[0.1]">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div
                      className="w-12 h-12 rounded-2xl border flex items-center justify-center text-2xl flex-shrink-0 backdrop-blur-xl"
                      style={{
                        backgroundColor: hexToRgba(activeAccent, 0.18),
                        borderColor: hexToRgba(activeAccent, 0.45),
                      }}
                    >
                      {activePaper.icon}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-white/10 border border-white/20 text-white">
                          {activePaper.code}
                        </span>
                        <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-200 border border-emerald-400/30">
                          ✓ Solved MT-2 Key Ready
                        </span>
                        {SUBJECT_EXAM_DATES[activePaper.id] && (
                          <>
                            <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-100 border border-amber-300/35">
                              🎓 End-Term: {SUBJECT_EXAM_DATES[activePaper.id].endTerm}
                            </span>
                            <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-sky-500/15 text-sky-100 border border-sky-300/30">
                              📝 Make-Up: {SUBJECT_EXAM_DATES[activePaper.id].makeup}
                            </span>
                          </>
                        )}
                      </div>
                      <h3 className="text-base sm:text-xl font-extrabold text-white mt-1.5 leading-snug">
                        {activePaper.name}
                      </h3>
                      <p className="text-xs text-slate-300 mt-0.5">
                        {activePaper.short} •{' '}
                        {(() => {
                          const parts: string[] = [];
                          if (activePaper.endTerm?.length) {
                            parts.push(
                              `${activePaper.endTerm.length} Verified End-Term PDF${activePaper.endTerm.length > 1 ? 's' : ''}`
                            );
                          }
                          if (activePaper.mt1) parts.push('MT-1');
                          if (activePaper.mt2) parts.push('MT-2');
                          return parts.length > 0
                            ? `${parts.join(' + ')} + AI Key`
                            : 'All files removed (AI Key available below)';
                        })()}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-start flex-shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleRevised(activePaper.id)}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer active:scale-95 ${
                        revisedPapersMap[activePaper.id]
                          ? 'bg-emerald-500/30 border-emerald-300/50 text-emerald-100'
                          : 'bg-white/[0.08] border-white/[0.15] text-slate-200 hover:bg-white/[0.16]'
                      }`}
                    >
                      {revisedPapersMap[activePaper.id] ? '✅ Revised' : '○ Revise'}
                    </button>
                    <button
                      type="button"
                      onClick={closeSubjectModal}
                      aria-label="Close papers modal"
                      className="w-8 h-8 rounded-full bg-white/10 hover:bg-rose-500/40 border border-white/20 text-white text-xs font-bold flex items-center justify-center cursor-pointer transition"
                    >
                      ✕
                    </button>
                  </div>
                </div>

                {/* STAGE 1: VERIFIED LAST-YEAR END-TERM PYQs */}
                {(selectedTerm === 'all' || selectedTerm === 'endterm') && (
                  <div className="relative z-10 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-amber-200 flex items-center gap-2">
                        <span>🎓 Stage 1 • Last-Year End-Term PYQs (PDF)</span>
                      </h4>
                      <span className="text-[11px] font-mono text-slate-400">
                        {activePaper.endTerm?.length || 0} File{(activePaper.endTerm?.length || 0) === 1 ? '' : 's'}
                      </span>
                    </div>

                    {activePaper.endTerm && activePaper.endTerm.length > 0 ? (
                      <div className="space-y-2">
                        {activePaper.endTerm.map((ef) => {
                          const cached = offlineKeys.has(normalizeDocCacheKey(ef.url));
                          const busy = cachingUrl === ef.url;
                          return (
                            <div
                              key={ef.url}
                              className="rounded-2xl bg-gradient-to-r from-amber-500/14 via-orange-500/8 to-white/[0.04] border border-amber-300/25 hover:border-amber-300/50 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition"
                            >
                              <div className="min-w-0 space-y-1">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="text-xs sm:text-sm font-bold text-white">
                                    📄 {ef.label}
                                  </span>
                                  {ef.onDemandHeavy ? (
                                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-200 border border-indigo-400/35">
                                      ☁️ On-Demand Heavy Pack
                                    </span>
                                  ) : (
                                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-200 border border-emerald-400/30">
                                      ⚡ Edge Static PDF
                                    </span>
                                  )}
                                </div>
                                <div className="text-[11px] font-mono text-amber-100/85">
                                  {ef.pages ? `${ef.pages} Pages • ` : ''}
                                  {ef.sizeLabel} • {cached ? '📴 Saved Offline Ready' : 'Click View or 💾 to cache offline'}
                                </div>
                              </div>

                              <div className="flex items-center gap-1.5 flex-shrink-0">
                                <button
                                  type="button"
                                  onClick={() => openDocumentSafely(ef.url, activePaper, ef.label)}
                                  className="px-3.5 py-2 rounded-xl bg-amber-400/25 hover:bg-amber-400/40 border border-amber-300/45 text-xs font-bold text-amber-50 transition cursor-pointer active:scale-95"
                                >
                                  👁️ Open PDF
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void handleSaveOffline(ef.url)}
                                  disabled={busy}
                                  className={`px-2.5 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                                    cached
                                      ? 'bg-emerald-500/25 border-emerald-400/45 text-emerald-100'
                                      : 'bg-white/[0.08] hover:bg-white/[0.16] border-white/[0.14] text-slate-200'
                                  }`}
                                  title={cached ? 'Already cached offline' : 'Save PDF offline without touching Origin'}
                                >
                                  {busy ? '⏳' : cached ? '📴' : '💾'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void handleSharePaper(ef.url, `${activePaper.short} — ${ef.label}`, ef.url)}
                                  className="px-2.5 py-2 rounded-xl bg-emerald-500/18 hover:bg-emerald-500/32 border border-emerald-400/35 text-xs font-semibold text-emerald-100 transition cursor-pointer"
                                  title={`Share direct link to ${ef.label}`}
                                >
                                  {sharedPaperKey === ef.url ? '✓' : '🔗'}
                                </button>
                                <a
                                  href={ef.url}
                                  download
                                  className="px-2.5 py-2 rounded-xl bg-white/[0.08] hover:bg-white/[0.16] border border-white/[0.14] text-xs font-semibold text-white transition"
                                  title={`Download ${ef.label}`}
                                >
                                  📥
                                </a>
                                {isBoss && (
                                  <button
                                    type="button"
                                    onClick={() => confirmAndDeletePaper(ef.url, `${activePaper.short} — ${ef.label}`)}
                                    className="px-2.5 py-2 rounded-xl bg-rose-500/18 hover:bg-rose-500/35 border border-rose-400/35 text-xs font-semibold text-rose-200 transition cursor-pointer"
                                    title={`Delete ${ef.label} everywhere`}
                                  >
                                    🗑️
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="rounded-2xl bg-white/[0.04] border border-white/[0.1] px-4 py-3 text-xs text-slate-300">
                        No End-Term PDF was uploaded inside the <span className="text-white font-semibold">{activePaper.short}</span> folder yet. Official <span className="text-sky-200 font-semibold">MT-1</span>, <span className="text-purple-200 font-semibold">MT-2</span>, and the full <span className="text-emerald-200 font-semibold">AI Solved Key</span> are ready below.
                      </div>
                    )}
                  </div>
                )}

                {/* STAGE 2 & 3: MID-TERM SHEET PREVIEWS (LAZY SINGLE-SUBJECT PREVIEW — ZERO PRELOAD WASTE) */}
                {(selectedTerm === 'all' || selectedTerm === 'mt1' || selectedTerm === 'mt2') && (
                  <div className="relative z-10 space-y-2.5">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                      📑 Official Mid-Term Question Sheets (Tap Sheet to Zoom / Expand)
                    </h4>
                    {(selectedTerm === 'mt1' && !activePaper.mt1) ||
                    (selectedTerm === 'mt2' && !activePaper.mt2) ||
                    (selectedTerm === 'all' && !activePaper.mt1 && !activePaper.mt2) ? (
                      <div className="rounded-2xl bg-white/[0.04] border border-white/[0.1] px-4 py-3 text-xs text-slate-300">
                        Is subject ke Mid-Term sheet(s) remove kiye ja chuke hain.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {(selectedTerm === 'all' || selectedTerm === 'mt1') && activePaper.mt1 && (
                          <div className="rounded-2xl bg-sky-500/10 border border-sky-400/25 p-3 space-y-2.5">
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                              <span className="text-xs font-bold text-sky-100">📘 Mid-Term 1 (MT-1)</span>
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => openDocumentSafely(activePaper.mt1, activePaper, 'MT-1')}
                                  className="px-2.5 py-1 rounded-lg bg-sky-500/25 hover:bg-sky-500/40 border border-sky-400/35 text-[11px] font-bold text-white cursor-pointer"
                                >
                                  👁️ View
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void handleSharePaper(activePaper.mt1, `${activePaper.short} MT-1 Paper`, `${activePaper.id}-mt1`)}
                                  className="px-2 py-1 rounded-lg bg-emerald-500/18 hover:bg-emerald-500/35 border border-emerald-400/30 text-[11px] text-emerald-100 cursor-pointer"
                                  title="Share direct link to MT-1"
                                >
                                  {sharedPaperKey === `${activePaper.id}-mt1` ? '✓' : '🔗'}
                                </button>
                                <a
                                  href={activePaper.mt1}
                                  download
                                  className="px-2 py-1 rounded-lg bg-white/[0.08] hover:bg-white/[0.18] text-[11px] text-sky-100 border border-white/10"
                                  title="Download MT-1"
                                >
                                  📥
                                </a>
                              </div>
                            </div>
                            <div className="relative rounded-xl overflow-hidden border border-white/10 bg-black/30">
                              <button
                                type="button"
                                onClick={() => openDocumentSafely(activePaper.mt1, activePaper, 'MT-1')}
                                className="w-full h-36 cursor-pointer group block"
                              >
                                <img
                                  src={activePaper.mt1}
                                  alt={`${activePaper.short} MT-1 Preview`}
                                  loading="lazy"
                                  className="w-full h-full object-cover object-top opacity-85 group-hover:opacity-100 group-hover:scale-[1.02] transition duration-300"
                                />
                              </button>
                              {isBoss && (
                                <button
                                  type="button"
                                  onClick={() => confirmAndDeletePaper(activePaper.mt1, `${activePaper.short} MT-1 Paper`)}
                                  className="absolute top-2 right-2 z-10 px-2.5 py-1 rounded-lg bg-rose-600/90 hover:bg-rose-500 border border-rose-200/50 text-[11px] font-bold text-white shadow-lg backdrop-blur-md cursor-pointer active:scale-95 transition"
                                  title="Delete MT-1 image everywhere"
                                >
                                  🗑️ Delete
                                </button>
                              )}
                            </div>
                          </div>
                        )}

                        {(selectedTerm === 'all' || selectedTerm === 'mt2') && activePaper.mt2 && (
                          <div className="rounded-2xl bg-purple-500/10 border border-purple-400/25 p-3 space-y-2.5">
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                              <span className="text-xs font-bold text-purple-100">🟣 Mid-Term 2 (MT-2)</span>
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => openDocumentSafely(activePaper.mt2, activePaper, 'MT-2')}
                                  className="px-2.5 py-1 rounded-lg bg-purple-500/25 hover:bg-purple-500/40 border border-purple-400/35 text-[11px] font-bold text-white cursor-pointer"
                                >
                                  👁️ View
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void handleSharePaper(activePaper.mt2, `${activePaper.short} MT-2 Paper`, `${activePaper.id}-mt2`)}
                                  className="px-2 py-1 rounded-lg bg-emerald-500/18 hover:bg-emerald-500/35 border border-emerald-400/30 text-[11px] text-emerald-100 cursor-pointer"
                                  title="Share direct link to MT-2"
                                >
                                  {sharedPaperKey === `${activePaper.id}-mt2` ? '✓' : '🔗'}
                                </button>
                                <a
                                  href={activePaper.mt2}
                                  download
                                  className="px-2 py-1 rounded-lg bg-white/[0.08] hover:bg-white/[0.18] text-[11px] text-purple-100 border border-white/10"
                                  title="Download MT-2"
                                >
                                  📥
                                </a>
                              </div>
                            </div>
                            <div className="relative rounded-xl overflow-hidden border border-white/10 bg-black/30">
                              <button
                                type="button"
                                onClick={() => openDocumentSafely(activePaper.mt2, activePaper, 'MT-2')}
                                className="w-full h-36 cursor-pointer group block"
                              >
                                <img
                                  src={activePaper.mt2}
                                  alt={`${activePaper.short} MT-2 Preview`}
                                  loading="lazy"
                                  className="w-full h-full object-cover object-top opacity-85 group-hover:opacity-100 group-hover:scale-[1.02] transition duration-300"
                                />
                              </button>
                              {isBoss && (
                                <button
                                  type="button"
                                  onClick={() => confirmAndDeletePaper(activePaper.mt2, `${activePaper.short} MT-2 Paper`)}
                                  className="absolute top-2 right-2 z-10 px-2.5 py-1 rounded-lg bg-rose-600/90 hover:bg-rose-500 border border-rose-200/50 text-[11px] font-bold text-white shadow-lg backdrop-blur-md cursor-pointer active:scale-95 transition"
                                  title="Delete MT-2 image everywhere"
                                >
                                  🗑️ Delete
                                </button>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* DIRECT AI LAUNCH ACTIONS */}
                <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-white/[0.1]">
                  <button
                    type="button"
                    onClick={() =>
                      onSendQuery(
                        SOLVE_CMD_MAP[activePaper.id] || `Solve full ${activePaper.short} MT2 paper`,
                        true
                      )
                    }
                    className="px-4 py-2.5 rounded-2xl bg-emerald-500/22 hover:bg-emerald-500/38 border border-emerald-400/40 text-emerald-100 hover:text-white text-xs font-bold transition cursor-pointer active:scale-95"
                  >
                    ✅ Solve Full {activePaper.short} MT-2 Key
                  </button>
                  <button
                    type="button"
                    onClick={() => onSendQuery(buildSubjectChatQuery(activePaper), true)}
                    className="px-4 py-2.5 rounded-2xl bg-white/[0.1] hover:bg-white/[0.2] border border-white/[0.2] text-white text-xs font-bold transition cursor-pointer active:scale-95 flex items-center justify-center gap-2"
                  >
                    <span>🤖</span>
                    <span>
                      {selectedTerm === 'endterm' && (activePaper.endTerm?.length || 0) > 0
                        ? `${activePaper.short} End-Term PDF Chat me`
                        : `${activePaper.short} Papers Chat me`}
                    </span>
                  </button>
                </div>
                  </section>
                </div>
              )}
            </div>
          )
        ) : (
          /* MODE 2: COMPACT ALL-SUBJECTS TABLE INDEX */
          <div className="rounded-3xl border border-white/[0.14] bg-slate-950/42 backdrop-blur-2xl overflow-hidden shadow-2xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/[0.1] text-[10px] font-mono uppercase tracking-wider text-slate-400 bg-black/25">
                    <th className="px-4 py-3">Subject</th>
                    <th className="px-4 py-3">Last-Year End-Term (PDF)</th>
                    <th className="px-4 py-3">MT-1 / MT-2</th>
                    <th className="px-4 py-3 text-right">AI &amp; Prep</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.07]">
                  {visiblePapers.map((p) => {
                    const isRev = Boolean(revisedPapersMap[p.id]);
                    return (
                      <tr key={p.id} className="hover:bg-white/[0.04] transition">
                        <td className="px-4 py-3 align-top">
                          <div className="flex items-center gap-2.5">
                            <span className="text-lg">{p.icon}</span>
                            <div>
                              <div className="text-xs font-bold text-white">{p.short}</div>
                              <div className="text-[10px] font-mono text-slate-400">{p.code}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 align-top">
                          {p.endTerm && p.endTerm.length > 0 ? (
                            <div className="flex flex-col gap-1.5">
                              {p.endTerm.map((ef) => (
                                <div key={ef.url} className="flex items-center gap-1.5 flex-wrap">
                                  <button
                                    type="button"
                                    onClick={() => openDocumentSafely(ef.url, p, ef.label)}
                                    className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/35 border border-amber-300/35 text-[11px] font-semibold text-amber-100 cursor-pointer"
                                  >
                                    📄 {ef.label} ({ef.pages ? `${ef.pages}p • ` : ''}{ef.sizeLabel})
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => void handleSharePaper(ef.url, `${p.short} — ${ef.label}`, `tbl-${ef.url}`)}
                                    className="px-2 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/35 text-[11px] text-emerald-100 cursor-pointer"
                                    title={`Share ${ef.label}`}
                                  >
                                    {sharedPaperKey === `tbl-${ef.url}` ? '✓' : '🔗'}
                                  </button>
                                  <a
                                    href={ef.url}
                                    download
                                    className="px-2 py-1 rounded-lg bg-white/[0.08] hover:bg-white/[0.18] text-[11px] text-white"
                                  >
                                    📥
                                  </a>
                                  {isBoss && (
                                    <button
                                      type="button"
                                      onClick={() => confirmAndDeletePaper(ef.url, `${p.short} — ${ef.label}`)}
                                      className="px-2 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/35 text-[11px] text-rose-200 cursor-pointer"
                                      title={`Delete ${ef.label} everywhere`}
                                    >
                                      🗑️
                                    </button>
                                  )}
                                </div>
                              ))}
                            </div>
                          ) : (
                            <span className="text-[11px] text-slate-400">
                              {p.mt1 || p.mt2 ? 'MT-1 & MT-2 Ready' : 'No files left'}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 align-top">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {p.mt1 && (
                              <span className="inline-flex items-center gap-0.5 rounded-lg bg-sky-500/20 border border-sky-400/30 overflow-hidden">
                                <button
                                  type="button"
                                  onClick={() => openDocumentSafely(p.mt1, p, 'MT-1')}
                                  className="px-2.5 py-1 hover:bg-sky-500/35 text-[11px] font-semibold text-sky-100 cursor-pointer"
                                >
                                  MT-1
                                </button>
                                {isBoss && (
                                  <button
                                    type="button"
                                    onClick={() => confirmAndDeletePaper(p.mt1, `${p.short} MT-1 Paper`)}
                                    className="px-1.5 py-1 hover:bg-rose-500/40 text-[10px] text-rose-200 border-l border-sky-400/25 cursor-pointer"
                                    title={`Delete ${p.short} MT-1 everywhere`}
                                  >
                                    🗑️
                                  </button>
                                )}
                              </span>
                            )}
                            {p.mt2 && (
                              <span className="inline-flex items-center gap-0.5 rounded-lg bg-purple-500/20 border border-purple-400/30 overflow-hidden">
                                <button
                                  type="button"
                                  onClick={() => openDocumentSafely(p.mt2, p, 'MT-2')}
                                  className="px-2.5 py-1 hover:bg-purple-500/35 text-[11px] font-semibold text-purple-100 cursor-pointer"
                                >
                                  MT-2
                                </button>
                                {isBoss && (
                                  <button
                                    type="button"
                                    onClick={() => confirmAndDeletePaper(p.mt2, `${p.short} MT-2 Paper`)}
                                    className="px-1.5 py-1 hover:bg-rose-500/40 text-[10px] text-rose-200 border-l border-purple-400/25 cursor-pointer"
                                    title={`Delete ${p.short} MT-2 everywhere`}
                                  >
                                    🗑️
                                  </button>
                                )}
                              </span>
                            )}
                            {!p.mt1 && !p.mt2 && (
                              <span className="text-[11px] text-slate-400">Removed</span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3 align-top text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onSendQuery(buildSubjectChatQuery(p), true)}
                              className="px-2.5 py-1 rounded-lg bg-white/[0.1] hover:bg-white/[0.2] text-[11px] font-semibold text-white cursor-pointer"
                            >
                              🤖 Chat
                            </button>
                            <button
                              type="button"
                              onClick={() => onToggleRevised(p.id)}
                              className={`px-2 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                                isRev
                                  ? 'bg-emerald-500/30 text-emerald-100'
                                  : 'bg-white/[0.06] text-slate-300'
                              }`}
                            >
                              {isRev ? '✓' : '○'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* SHARED CLASSROOM UPLOADS (SLIDE-OUT FOLDERS) */}
        <TileAttachments
          tileId="papers"
          tileName="Shared Papers & Uploaded Notes"
          uploads={tileUploads}
          isBoss={isBoss}
          userSection={userSection}
          onDelete={onDeleteUpload}
          onOpenUploadModal={onOpenUploadModal}
        />
      </div>
    </div>
  );
}
