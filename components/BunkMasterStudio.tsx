'use client';

import React, { useEffect, useMemo, useState } from 'react';
import TileAttachments from '@/components/TileAttachments';
import type { TileUploadItem } from '@/app/api/upload/route';
import { OFFICIAL_ACADEMIC_HOLIDAYS } from '@/lib/academicLive';

const BUNK_STORAGE_KEY = 'ika_bunk_master_v1';

interface BunkHistoryEntry {
  label: string;
  prevTotal: number;
  prevAttended: number;
}

interface StoredBunkState {
  targetPct: number;
  classesPerDay: number;
  lastSyncedDate: string; // YYYY-MM-DD (IST)
  autoIncrementEnabled: boolean;
  personalHolidays: string[]; // YYYY-MM-DD
}

interface BunkMasterStudioProps {
  totalClasses: number;
  attendedClasses: number;
  onChangeTotal: (val: number) => void;
  onChangeAttended: (val: number) => void;
  campusHolidays?: string[];
  isBoss: boolean;
  bossEmail?: string;
  onToggleBossHoliday?: (ymd: string) => void;
  tileUploads: TileUploadItem[];
  userSection?: string;
  onDeleteUpload: (id: string) => void;
  onOpenUploadModal: (tileId: string) => void;
  onBack: () => void;
}

const TARGET_PRESETS = [75, 80, 85, 89, 90];

function getIstYmd(date = new Date()): string {
  const ist = new Date(date.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
  return `${ist.getFullYear()}-${String(ist.getMonth() + 1).padStart(2, '0')}-${String(ist.getDate()).padStart(2, '0')}`;
}

function getOfficialHolidaySet(): Set<string> {
  const set = new Set<string>();
  for (const h of OFFICIAL_ACADEMIC_HOLIDAYS) {
    for (let d = h.startDay; d <= h.endDay; d++) {
      set.add(`${h.year}-${String(h.month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`);
    }
  }
  return set;
}

function countElapsedWorkingDays(
  fromYmd: string,
  toYmd: string,
  holidaySet: Set<string>
): number {
  if (!fromYmd || !toYmd || fromYmd >= toYmd) return 0;
  let count = 0;
  const cursor = new Date(`${fromYmd}T12:00:00+05:30`);
  const endMs = new Date(`${toYmd}T12:00:00+05:30`).getTime();
  // Advance strictly past fromYmd up to and including toYmd (capped at 60 days safety guard)
  for (let i = 0; i < 60; i++) {
    cursor.setDate(cursor.getDate() + 1);
    if (cursor.getTime() > endMs) break;
    const dow = cursor.getDay();
    if (dow === 0 || dow === 6) continue;
    const ymd = getIstYmd(cursor);
    if (holidaySet.has(ymd)) continue;
    count++;
  }
  return count;
}

export default function BunkMasterStudio({
  totalClasses,
  attendedClasses,
  onChangeTotal,
  onChangeAttended,
  campusHolidays = [],
  isBoss,
  bossEmail,
  onToggleBossHoliday,
  tileUploads,
  userSection,
  onDeleteUpload,
  onOpenUploadModal,
  onBack,
}: BunkMasterStudioProps) {
  const todayYmd = useMemo(() => getIstYmd(), []);
  const officialHolidaySet = useMemo(() => getOfficialHolidaySet(), []);

  const [targetPct, setTargetPct] = useState<number>(75);
  const [classesPerDay, setClassesPerDay] = useState<number>(5);
  const [autoIncrementEnabled, setAutoIncrementEnabled] = useState<boolean>(true);
  const [personalHolidays, setPersonalHolidays] = useState<string[]>([]);
  const [lastSyncedDate, setLastSyncedDate] = useState<string>(todayYmd);
  const [newHolidayDate, setNewHolidayDate] = useState<string>(todayYmd);
  const [simMode, setSimMode] = useState<'bunk' | 'attend'>('bunk');
  const [simCount, setSimCount] = useState<number>(0);
  const [autoAddedNote, setAutoAddedNote] = useState<string>('');
  const [history, setHistory] = useState<BunkHistoryEntry[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const combinedHolidaySet = useMemo(() => {
    const merged = new Set<string>(officialHolidaySet);
    campusHolidays.forEach((d) => merged.add(d));
    personalHolidays.forEach((d) => merged.add(d));
    return merged;
  }, [officialHolidaySet, campusHolidays, personalHolidays]);

  // Load persisted Bunk Master preferences & auto-increment elapsed weekday classes (skipping holidays)
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(BUNK_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<StoredBunkState>;
        if (typeof parsed.targetPct === 'number') setTargetPct(Math.max(1, Math.min(99, parsed.targetPct)));
        if (typeof parsed.classesPerDay === 'number') setClassesPerDay(Math.max(1, Math.min(12, parsed.classesPerDay)));
        if (typeof parsed.autoIncrementEnabled === 'boolean') setAutoIncrementEnabled(parsed.autoIncrementEnabled);
        if (Array.isArray(parsed.personalHolidays)) setPersonalHolidays(parsed.personalHolidays);

        const prevSync = typeof parsed.lastSyncedDate === 'string' ? parsed.lastSyncedDate : todayYmd;
        setLastSyncedDate(prevSync);

        if (parsed.autoIncrementEnabled !== false && prevSync < todayYmd && totalClasses > 0) {
          const hols = new Set<string>(officialHolidaySet);
          campusHolidays.forEach((d) => hols.add(d));
          (parsed.personalHolidays || []).forEach((d) => hols.add(d));
          const daysElapsed = countElapsedWorkingDays(prevSync, todayYmd, hols);
          const perDay = Math.max(1, Math.min(12, parsed.classesPerDay || 5));
          if (daysElapsed > 0) {
            const addClasses = daysElapsed * perDay;
            onChangeTotal(totalClasses + addClasses);
            setLastSyncedDate(todayYmd);
            setAutoAddedNote(`Auto-added +${addClasses} scheduled classes (${daysElapsed} working day${daysElapsed > 1 ? 's' : ''}) — adjust if a class was off!`);
          } else {
            setLastSyncedDate(todayYmd);
          }
        }
      }
    } catch {}
    setHydrated(true);
    // Intentionally run once on mount to avoid looping increments
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const payload: StoredBunkState = {
      targetPct,
      classesPerDay,
      lastSyncedDate,
      autoIncrementEnabled,
      personalHolidays,
    };
    try {
      window.localStorage.setItem(BUNK_STORAGE_KEY, JSON.stringify(payload));
    } catch {}
  }, [hydrated, targetPct, classesPerDay, lastSyncedDate, autoIncrementEnabled, personalHolidays]);

  const safeTotal = Math.max(0, totalClasses);
  const safeAttended = Math.max(0, Math.min(safeTotal, attendedClasses));
  const targetRatio = Math.max(0.01, Math.min(0.99, targetPct / 100));

  const currentPct = safeTotal > 0 ? (safeAttended / safeTotal) * 100 : 100;
  const safeBunksLeft = safeTotal > 0 ? Math.max(0, Math.floor(safeAttended / targetRatio - safeTotal)) : 0;
  const classesNeededForTarget =
    safeTotal > 0 && currentPct < targetPct
      ? Math.max(0, Math.ceil((targetRatio * safeTotal - safeAttended) / Math.max(0.01, 1 - targetRatio)))
      : 0;
  const isMeetingTarget = currentPct >= targetPct;

  const sliderMax = useMemo(() => {
    if (simMode === 'bunk') return Math.max(25, safeBunksLeft + 10);
    return Math.max(25, classesNeededForTarget + 12);
  }, [simMode, safeBunksLeft, classesNeededForTarget]);

  useEffect(() => {
    if (simCount > sliderMax) setSimCount(sliderMax);
  }, [sliderMax, simCount]);

  // Simulated values for "agar 7 maari toh kitni %?"
  const simTotal = safeTotal + simCount;
  const simAttended = simMode === 'attend' ? safeAttended + simCount : safeAttended;
  const simPct = simTotal > 0 ? (simAttended / simTotal) * 100 : 100;
  const simSafe = simPct >= targetPct;
  const simDelta = simPct - currentPct;

  // SVG Circular Gauge
  const ringRadius = 62;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const displayPctForRing = simCount > 0 ? simPct : currentPct;
  const ringOffset = ringCircumference * (1 - Math.max(0, Math.min(100, displayPctForRing)) / 100);
  const ringStroke =
    displayPctForRing >= targetPct
      ? '#34d399'
      : displayPctForRing >= targetPct - 5
      ? '#fbbf24'
      : '#fb7185';

  const applyQuickAction = (label: string, nextTotal: number, nextAttended: number) => {
    setHistory((prev) => [{ label, prevTotal: safeTotal, prevAttended: safeAttended }, ...prev.slice(0, 8)]);
    onChangeTotal(Math.max(0, nextTotal));
    onChangeAttended(Math.max(0, Math.min(Math.max(0, nextTotal), nextAttended)));
    setLastSyncedDate(todayYmd);
  };

  const handleUndo = () => {
    const last = history[0];
    if (!last) return;
    onChangeTotal(last.prevTotal);
    onChangeAttended(last.prevAttended);
    setHistory((prev) => prev.slice(1));
  };

  const handleMarkClassOffDate = (ymd: string) => {
    if (!ymd) return;
    setPersonalHolidays((prev) => (prev.includes(ymd) ? prev.filter((d) => d !== ymd) : [...prev, ymd].sort()));
  };

  const todayIsOff = combinedHolidaySet.has(todayYmd);

  return (
    <div
      data-testid="bunk-master-view"
      className="flex-1 overflow-y-auto px-3 sm:px-6 py-4 sm:py-6 flex justify-center w-full"
    >
      <div className="w-full max-w-4xl space-y-5 pb-16 live-stagger-1">
        {/* Hero Header */}
        <header className="modern-glass rounded-[28px] p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-white/[0.14]">
          <div className="flex items-start gap-3 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="mt-0.5 px-3 py-1.5 rounded-full bg-white/[0.08] hover:bg-white/[0.15] border border-white/15 text-xs font-semibold text-white cursor-pointer active:scale-95 transition flex-shrink-0"
            >
              ← Hub
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-bold tracking-[-0.025em] text-white">
                  Bunk Master Pro
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/35 text-[10px] font-mono font-bold text-emerald-200 uppercase">
                  Smart Target Engine
                </span>
              </div>
              <p className="text-xs text-slate-300/90 mt-0.5">
                Auto-tracks daily classes, skips holidays, simulates &ldquo;agar K bunks maari toh %?&rdquo; &amp; calculates any goal like 75% / 89%.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setAutoIncrementEnabled((v) => !v)}
            className={`self-start sm:self-center px-3 py-1.5 rounded-full text-[11px] font-semibold border transition cursor-pointer flex items-center gap-1.5 ${
              autoIncrementEnabled
                ? 'bg-sky-500/20 border-sky-400/40 text-sky-100'
                : 'bg-white/[0.05] border-white/15 text-slate-300'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${autoIncrementEnabled ? 'bg-sky-300 animate-pulse' : 'bg-slate-500'}`} />
            <span>Auto-Sync: {autoIncrementEnabled ? 'ON' : 'OFF'}</span>
          </button>
        </header>

        {autoAddedNote && (
          <div className="rounded-2xl bg-sky-500/15 border border-sky-400/35 px-4 py-2.5 flex items-center justify-between gap-2 text-xs text-sky-100 animate-in fade-in">
            <span>📅 {autoAddedNote}</span>
            <button
              type="button"
              onClick={() => setAutoAddedNote('')}
              className="text-sky-200 hover:text-white font-bold cursor-pointer px-1"
            >
              ✕
            </button>
          </div>
        )}

        {/* HERO DASHBOARD: GAUGE + EXACT TARGET MATH */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-4">
          {/* Circular Animated Gauge */}
          <div className="md:col-span-5 modern-glass rounded-[28px] p-5 flex flex-col items-center justify-center text-center gap-3 border border-white/[0.14]">
            <div className="relative w-40 h-40 flex items-center justify-center">
              <svg className="w-40 h-40 -rotate-90" viewBox="0 0 150 150" aria-hidden="true">
                <circle
                  cx="75"
                  cy="75"
                  r={ringRadius}
                  fill="none"
                  stroke="rgba(255,255,255,0.08)"
                  strokeWidth="12"
                />
                <circle
                  cx="75"
                  cy="75"
                  r={ringRadius}
                  fill="none"
                  stroke={ringStroke}
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  style={{ transition: 'stroke-dashoffset 450ms cubic-bezier(0.22,1,0.36,1), stroke 300ms ease' }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                  {simCount > 0 ? `After ${simCount} ${simMode === 'bunk' ? 'bunks' : 'attend'}` : 'Current'}
                </span>
                <span className="text-3xl font-extrabold font-mono text-white tabular-nums">
                  {displayPctForRing.toFixed(1)}%
                </span>
                <span
                  className={`text-[11px] font-semibold mt-0.5 ${
                    displayPctForRing >= targetPct ? 'text-emerald-300' : 'text-rose-300'
                  }`}
                >
                  Goal {targetPct}%
                </span>
              </div>
            </div>

            {simCount > 0 && (
              <div className={`text-xs font-semibold px-3 py-1 rounded-full border ${
                simDelta >= 0
                  ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-200'
                  : 'bg-amber-500/15 border-amber-400/35 text-amber-200'
              }`}>
                {currentPct.toFixed(1)}% → {simPct.toFixed(1)}% ({simDelta >= 0 ? '+' : ''}{simDelta.toFixed(1)}%)
              </div>
            )}

            <div className="grid grid-cols-2 gap-2.5 w-full pt-1">
              <div className="rounded-2xl bg-black/35 border border-white/10 p-2.5">
                <div className="text-[10px] uppercase text-slate-400 font-semibold">Safe Bunks</div>
                <div className="text-xl font-mono font-bold text-emerald-300 tabular-nums">{safeBunksLeft}</div>
              </div>
              <div className="rounded-2xl bg-black/35 border border-white/10 p-2.5">
                <div className="text-[10px] uppercase text-slate-400 font-semibold">Need Attend</div>
                <div className="text-xl font-mono font-bold text-rose-300 tabular-nums">{classesNeededForTarget}</div>
              </div>
            </div>
          </div>

          {/* Right Panel: Target Selector + Inputs + Verdict */}
          <div className="md:col-span-7 modern-glass rounded-[28px] p-5 space-y-4 border border-white/[0.14]">
            {/* Target % Goal Chips */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Target Attendance Goal (%)
                </label>
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] text-slate-400">Custom:</span>
                  <input
                    type="number"
                    min={1}
                    max={99}
                    value={targetPct}
                    onChange={(e) => setTargetPct(Math.max(1, Math.min(99, parseInt(e.target.value, 10) || 75)))}
                    aria-label="Custom target percentage"
                    className="w-16 rounded-xl bg-black/50 border border-white/20 px-2.5 py-1 text-xs font-mono font-bold text-white text-center outline-none focus:border-cyan-400"
                  />
                  <span className="text-xs text-slate-400">%</span>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {TARGET_PRESETS.map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => setTargetPct(pct)}
                    className={`px-3 py-1.5 rounded-full text-xs font-mono font-bold border transition cursor-pointer active:scale-95 ${
                      targetPct === pct
                        ? 'bg-white text-slate-950 border-white shadow-sm'
                        : 'bg-white/[0.06] text-slate-300 border-white/12 hover:bg-white/[0.12] hover:text-white'
                    }`}
                  >
                    {pct}%
                  </button>
                ))}
              </div>
            </div>

            {/* Total & Attended Inputs (Remembers Automatically!) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-300">Total Classes</label>
                <input
                  type="number"
                  min={0}
                  value={totalClasses}
                  onChange={(e) => {
                    onChangeTotal(Math.max(0, parseInt(e.target.value, 10) || 0));
                    setLastSyncedDate(todayYmd);
                  }}
                  className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2.5 text-sm font-mono font-bold text-white outline-none focus:border-sky-400"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-300">Attended Classes</label>
                <input
                  type="number"
                  min={0}
                  value={attendedClasses}
                  onChange={(e) => {
                    onChangeAttended(Math.max(0, parseInt(e.target.value, 10) || 0));
                    setLastSyncedDate(todayYmd);
                  }}
                  className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2.5 text-sm font-mono font-bold text-white outline-none focus:border-emerald-400"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-300">Classes / Day</label>
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={classesPerDay}
                  onChange={(e) => setClassesPerDay(Math.max(1, Math.min(12, parseInt(e.target.value, 10) || 5)))}
                  className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2.5 text-sm font-mono font-bold text-white outline-none focus:border-amber-400"
                />
              </div>
            </div>

            {/* Clear Hinglish Target Verdict */}
            <div
              className={`rounded-2xl border p-4 space-y-1 ${
                isMeetingTarget
                  ? 'bg-emerald-950/40 border-emerald-400/40 text-emerald-100'
                  : 'bg-rose-950/40 border-rose-400/40 text-rose-100'
              }`}
            >
              <div className="text-sm font-bold">
                {safeTotal === 0
                  ? 'Apni Total & Attended classes enter karo — live calculation ready hai!'
                  : isMeetingTarget
                  ? safeBunksLeft > 0
                    ? `Safe! ${targetPct}% target maintain karke ${safeBunksLeft} class aur chodh sakte ho 🎉`
                    : `Bilkul edge par ho (${targetPct}%) — abhi agli class bunk mat karna!`
                  : `Alert! ${targetPct}% ke liye lagatar ${classesNeededForTarget} class attend karni padegi!`}
              </div>
              <div className="text-[11px] opacity-85">
                {safeTotal > 0 && `Missed so far: ${Math.max(0, safeTotal - safeAttended)} classes • Last synced: ${lastSyncedDate}`}
              </div>
            </div>

            {/* Quick Daily Log Actions */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => applyQuickAction('+1 Attended', safeTotal + 1, safeAttended + 1)}
                className="px-3.5 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/40 text-xs font-bold text-emerald-100 cursor-pointer active:scale-95 transition"
              >
                +1 Attended
              </button>
              <button
                type="button"
                onClick={() => applyQuickAction('+1 Bunked', safeTotal + 1, safeAttended)}
                className="px-3.5 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/40 text-xs font-bold text-rose-100 cursor-pointer active:scale-95 transition"
              >
                +1 Bunked
              </button>
              <button
                type="button"
                onClick={() => handleMarkClassOffDate(todayYmd)}
                className={`px-3.5 py-2 rounded-xl border text-xs font-bold cursor-pointer active:scale-95 transition ${
                  todayIsOff
                    ? 'bg-amber-500/30 border-amber-300/50 text-amber-100'
                    : 'bg-white/[0.08] hover:bg-white/[0.14] border-white/15 text-slate-200'
                }`}
              >
                {todayIsOff ? '✓ Today Marked Off' : '🏖️ Today Class Off'}
              </button>
              {history.length > 0 && (
                <button
                  type="button"
                  onClick={handleUndo}
                  className="px-3 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/12 text-xs text-slate-300 cursor-pointer transition"
                >
                  ↩ Undo
                </button>
              )}
            </div>
          </div>
        </section>

        {/* HERO FEATURE: WHAT-IF BUNK SIMULATOR SLIDER */}
        <section className="modern-glass rounded-[28px] p-5 space-y-4 border border-white/[0.14]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <span>🎛️</span>
                <span>What-If Simulator: Agar K Class {simMode === 'bunk' ? 'Maari' : 'Attend Ki'} Toh Kitni %?</span>
              </h2>
              <p className="text-xs text-slate-400">
                {safeBunksLeft > 0
                  ? `Abhi ${safeBunksLeft} safe bunks hain — slide karke dekho exact drop/gain!`
                  : `Slide karke check karo kitni classes attend karne se ${targetPct}% hit hoga!`}
              </p>
            </div>
            <div className="inline-flex rounded-xl p-0.5 bg-black/40 border border-white/12 self-start">
              <button
                type="button"
                onClick={() => {
                  setSimMode('bunk');
                  setSimCount(Math.min(7, sliderMax));
                }}
                className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer transition ${
                  simMode === 'bunk' ? 'bg-rose-500/35 text-rose-100' : 'text-slate-400 hover:text-white'
                }`}
              >
                Skip / Bunk
              </button>
              <button
                type="button"
                onClick={() => {
                  setSimMode('attend');
                  setSimCount(Math.min(Math.max(5, classesNeededForTarget), sliderMax));
                }}
                className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer transition ${
                  simMode === 'attend' ? 'bg-emerald-500/35 text-emerald-100' : 'text-slate-400 hover:text-white'
                }`}
              >
                Attend Next
              </button>
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-slate-300">
                {simMode === 'bunk' ? 'Bunks to simulate:' : 'Consecutive classes to attend:'}{' '}
                <strong className="text-white text-base">{simCount}</strong>
              </span>
              <span className="text-slate-400">0 – {sliderMax}</span>
            </div>
            <input
              type="range"
              min={0}
              max={sliderMax}
              value={simCount}
              onChange={(e) => setSimCount(parseInt(e.target.value, 10) || 0)}
              className="w-full accent-cyan-400 cursor-pointer h-2 rounded-lg"
            />
            <div className="flex flex-wrap gap-1.5">
              {[0, 3, 5, 7, 10, 15].filter((v) => v <= sliderMax).map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setSimCount(val)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-mono border cursor-pointer transition ${
                    simCount === val
                      ? 'bg-cyan-500/30 border-cyan-300/50 text-cyan-100 font-bold'
                      : 'bg-white/[0.05] border-white/10 text-slate-300 hover:bg-white/[0.1]'
                  }`}
                >
                  {val === 0 ? 'Reset' : `${simMode === 'bunk' ? '-' : '+'}${val}`}
                </button>
              ))}
            </div>
          </div>

          <div className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
            simSafe
              ? 'bg-emerald-950/30 border-emerald-400/30 text-emerald-100'
              : 'bg-amber-950/30 border-amber-400/35 text-amber-100'
          }`}>
            <span className="text-sm font-medium">
              {simCount === 0
                ? `Current: ${safeAttended}/${safeTotal} = ${currentPct.toFixed(2)}%`
                : simMode === 'bunk'
                ? `Agar ${simCount} class bunk maari toh attendance ${simAttended}/${simTotal} = ${simPct.toFixed(2)}% hogi`
                : `Agar lagatar ${simCount} class attend ki toh attendance ${simAttended}/${simTotal} = ${simPct.toFixed(2)}% hogi`}
            </span>
            <span className={`px-3 py-1 rounded-full text-xs font-mono font-bold self-start sm:self-center ${
              simSafe ? 'bg-emerald-500/25 text-emerald-200' : 'bg-rose-500/25 text-rose-200'
            }`}>
              {simSafe ? `≥ ${targetPct}% SAFE` : `< ${targetPct}% SHORT`}
            </span>
          </div>
        </section>

        {/* HOLIDAYS & UNKNOWN CLASS-OFF TRACKER */}
        <section className="modern-glass rounded-[28px] p-5 space-y-3 border border-white/[0.14]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-white">🗓️ Holidays &amp; Class-Off Days</h2>
              <p className="text-[11px] text-slate-400">
                Auto-sync automatically skips weekends, official ABES holidays, Boss-declared class-offs, and your marked dates.
              </p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <input
                type="date"
                value={newHolidayDate}
                onChange={(e) => setNewHolidayDate(e.target.value)}
                className="rounded-xl bg-black/50 border border-white/15 px-2.5 py-1.5 text-xs text-white outline-none [color-scheme:dark]"
              />
              <button
                type="button"
                onClick={() => handleMarkClassOffDate(newHolidayDate)}
                className="px-3 py-1.5 rounded-xl bg-white/[0.1] hover:bg-white/[0.18] border border-white/15 text-xs font-semibold text-white cursor-pointer transition"
              >
                + My Off Day
              </button>
              {isBoss && onToggleBossHoliday && (
                <button
                  type="button"
                  onClick={() => onToggleBossHoliday(newHolidayDate)}
                  className="px-3 py-1.5 rounded-xl bg-amber-500/25 hover:bg-amber-500/40 border border-amber-400/40 text-xs font-bold text-amber-100 cursor-pointer transition"
                >
                  {campusHolidays.includes(newHolidayDate) ? 'Remove Campus Holiday' : '👑 Declare Campus Holiday'}
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {campusHolidays.map((d) => (
              <span
                key={`boss-${d}`}
                className="px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-400/35 text-[11px] font-mono text-amber-200 inline-flex items-center gap-1"
              >
                <span>👑 {d}</span>
                {isBoss && onToggleBossHoliday && (
                  <button
                    type="button"
                    onClick={() => onToggleBossHoliday(d)}
                    className="ml-0.5 hover:text-white cursor-pointer"
                  >
                    ✕
                  </button>
                )}
              </span>
            ))}
            {personalHolidays.map((d) => (
              <span
                key={`me-${d}`}
                className="px-2.5 py-1 rounded-full bg-sky-500/15 border border-sky-400/35 text-[11px] font-mono text-sky-200 inline-flex items-center gap-1"
              >
                <span>🏖️ {d}</span>
                <button
                  type="button"
                  onClick={() => handleMarkClassOffDate(d)}
                  className="ml-0.5 hover:text-white cursor-pointer"
                >
                  ✕
                </button>
              </span>
            ))}
            {campusHolidays.length === 0 && personalHolidays.length === 0 && (
              <span className="text-[11px] text-slate-400">
                No custom off days added yet. Official calendar holidays (like 01 Jan &amp; 26 Jan) are auto-skipped!
              </span>
            )}
          </div>
        </section>

        <TileAttachments
          tileId="bunk_sgpa"
          tileName="Attendance & Bunk Files"
          uploads={tileUploads}
          isBoss={isBoss}
          bossEmail={bossEmail}
          userSection={userSection}
          onDelete={onDeleteUpload}
          onOpenUploadModal={onOpenUploadModal}
        />
      </div>
    </div>
  );
}
