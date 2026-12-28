'use client';

import React, { useEffect, useMemo, useState } from 'react';
import TileAttachments from '@/components/TileAttachments';
import type { TileUploadItem } from '@/app/api/upload/route';
import { OFFICIAL_ACADEMIC_HOLIDAYS } from '@/lib/academicLive';

const BUNK_STORAGE_KEY = 'ika_bunk_master_v2';
const CLASSES_PER_DAY = 8; // Fixed ABES daily class count (Mon-Fri)

interface StoredBunkState {
  targetPct: number;
  lastSyncedDate: string; // YYYY-MM-DD (IST)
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
  const [lastSyncedDate, setLastSyncedDate] = useState<string>(todayYmd);
  const [bossHolidayDate, setBossHolidayDate] = useState<string>(todayYmd);
  const [simBunks, setSimBunks] = useState<number>(0);
  const [autoAddedNote, setAutoAddedNote] = useState<string>('');
  const [hydrated, setHydrated] = useState(false);

  // Auto-add 8 classes per elapsed working day (skipping weekends, official & Boss-declared holidays ONLY)
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(BUNK_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<StoredBunkState>;
        if (typeof parsed.targetPct === 'number') {
          setTargetPct(Math.max(1, Math.min(99, parsed.targetPct)));
        }
        const prevSync = typeof parsed.lastSyncedDate === 'string' ? parsed.lastSyncedDate : todayYmd;
        setLastSyncedDate(prevSync);

        if (prevSync < todayYmd && totalClasses > 0) {
          const hols = new Set<string>(officialHolidaySet);
          campusHolidays.forEach((d) => hols.add(d));
          const daysElapsed = countElapsedWorkingDays(prevSync, todayYmd, hols);
          if (daysElapsed > 0) {
            const addClasses = daysElapsed * CLASSES_PER_DAY;
            onChangeTotal(totalClasses + addClasses);
            setLastSyncedDate(todayYmd);
            setAutoAddedNote(
              `Calendar ke hisaab se +${addClasses} classes jud gayi (${daysElapsed} din × 8 class/din, chhutti chhod kar)!`
            );
          } else {
            setLastSyncedDate(todayYmd);
          }
        }
      }
    } catch {}
    setHydrated(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const payload: StoredBunkState = {
      targetPct,
      lastSyncedDate,
    };
    try {
      window.localStorage.setItem(BUNK_STORAGE_KEY, JSON.stringify(payload));
    } catch {}
  }, [hydrated, targetPct, lastSyncedDate]);

  const safeTotal = Math.max(0, totalClasses);
  const safeAttended = Math.max(0, Math.min(safeTotal, attendedClasses));
  const targetRatio = Math.max(0.01, Math.min(0.99, targetPct / 100));

  const currentPct = safeTotal > 0 ? (safeAttended / safeTotal) * 100 : 100;
  const maxSafeBunks =
    safeTotal > 0 ? Math.max(0, Math.floor(safeAttended / targetRatio - safeTotal)) : 0;
  const classesNeededForTarget =
    safeTotal > 0 && currentPct < targetPct
      ? Math.max(0, Math.ceil((targetRatio * safeTotal - safeAttended) / Math.max(0.01, 1 - targetRatio)))
      : 0;
  const isMeetingTarget = currentPct >= targetPct;

  useEffect(() => {
    if (simBunks > maxSafeBunks) setSimBunks(maxSafeBunks);
  }, [maxSafeBunks, simBunks]);

  // Simulation ONLY for NOT attending ("agar X class chhodi toh kitni % hogi?")
  const clampedBunks = Math.max(0, Math.min(maxSafeBunks, simBunks));
  const simTotal = safeTotal + clampedBunks;
  const simPct = simTotal > 0 ? (safeAttended / simTotal) * 100 : 100;
  const simDelta = simPct - currentPct;

  // SVG Circular Gauge
  const ringRadius = 58;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const displayPctForRing = clampedBunks > 0 ? simPct : currentPct;
  const ringOffset = ringCircumference * (1 - Math.max(0, Math.min(100, displayPctForRing)) / 100);
  const ringStroke =
    displayPctForRing >= targetPct
      ? '#34d399'
      : displayPctForRing >= targetPct - 5
      ? '#fbbf24'
      : '#fb7185';

  return (
    <div
      data-testid="bunk-master-view"
      className="flex-1 overflow-y-auto px-3 sm:px-6 py-3 sm:py-5 flex justify-center w-full"
    >
      <div className="w-full max-w-3xl space-y-4 pb-16 live-stagger-1">
        {/* Compact Header */}
        <header className="modern-glass rounded-2xl px-4 py-3 flex items-center justify-between gap-3 border border-white/[0.14]">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="px-3 py-1 rounded-full bg-white/[0.08] hover:bg-white/[0.15] border border-white/15 text-xs font-semibold text-white cursor-pointer active:scale-95 transition flex-shrink-0"
            >
              ← Hub
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold tracking-[-0.02em] text-white truncate">
                Bunk Master Pro
              </h1>
              <p className="text-[11px] text-slate-300/85 truncate">
                Auto +8 class/din (chhutti chhod kar)
              </p>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-sky-500/15 border border-sky-400/30 text-[10px] font-mono font-bold text-sky-200 flex-shrink-0">
            8 Class / Din
          </span>
        </header>

        {autoAddedNote && (
          <div className="rounded-2xl bg-sky-500/15 border border-sky-400/35 px-3.5 py-2 flex items-center justify-between gap-2 text-xs text-sky-100 micro-modal-pop">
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

        {/* HERO: GAUGE + INPUTS + TARGET */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
          {/* Circular Gauge */}
          <div className="md:col-span-5 modern-glass rounded-3xl p-4 flex flex-col items-center justify-center text-center gap-2.5 border border-white/[0.14]">
            <div className="relative w-36 h-36 flex items-center justify-center">
              <svg className="w-36 h-36 -rotate-90" viewBox="0 0 140 140" aria-hidden="true">
                <circle cx="70" cy="70" r={ringRadius} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="11" />
                <circle
                  cx="70"
                  cy="70"
                  r={ringRadius}
                  fill="none"
                  stroke={ringStroke}
                  strokeWidth="11"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  style={{ transition: 'stroke-dashoffset 400ms cubic-bezier(0.22,1,0.36,1), stroke 250ms ease' }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-[10px] font-mono text-slate-400">
                  {clampedBunks > 0 ? `${clampedBunks} chhodne par` : 'Abhi'}
                </span>
                <span className="text-2xl font-extrabold font-mono text-white tabular-nums">
                  {displayPctForRing.toFixed(1)}%
                </span>
                <span className={`text-[10.5px] font-semibold ${displayPctForRing >= targetPct ? 'text-emerald-300' : 'text-rose-300'}`}>
                  Goal {targetPct}%
                </span>
              </div>
            </div>

            {clampedBunks > 0 && (
              <div className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/35 text-amber-200">
                {currentPct.toFixed(1)}% → {simPct.toFixed(1)}% ({simDelta.toFixed(1)}%)
              </div>
            )}

            <div className="grid grid-cols-2 gap-2 w-full">
              <div className="rounded-xl bg-black/35 border border-white/10 p-2">
                <div className="text-[9.5px] uppercase text-slate-400 font-semibold">Safe Bunks</div>
                <div className="text-lg font-mono font-bold text-emerald-300 tabular-nums">{maxSafeBunks}</div>
              </div>
              <div className="rounded-xl bg-black/35 border border-white/10 p-2">
                <div className="text-[9.5px] uppercase text-slate-400 font-semibold">Attend Karni Hogi</div>
                <div className="text-lg font-mono font-bold text-rose-300 tabular-nums">{classesNeededForTarget}</div>
              </div>
            </div>
          </div>

          {/* Right Panel: Total/Attended + Target % + Clear Verdict */}
          <div className="md:col-span-7 modern-glass rounded-3xl p-4 space-y-3.5 border border-white/[0.14]">
            {/* Inputs */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-300">Total Classes</label>
                <input
                  type="number"
                  min={0}
                  value={totalClasses}
                  onChange={(e) => {
                    onChangeTotal(Math.max(0, parseInt(e.target.value, 10) || 0));
                    setSimBunks(0);
                    setLastSyncedDate(todayYmd);
                  }}
                  className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-sm font-mono font-bold text-white outline-none focus:border-sky-400"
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
                    setSimBunks(0);
                    setLastSyncedDate(todayYmd);
                  }}
                  className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-sm font-mono font-bold text-white outline-none focus:border-emerald-400"
                />
              </div>
            </div>

            {/* Target % */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <label className="text-[11px] font-semibold text-slate-300">Kitna % chahiye? (Target)</label>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min={1}
                    max={99}
                    value={targetPct}
                    onChange={(e) => setTargetPct(Math.max(1, Math.min(99, parseInt(e.target.value, 10) || 75)))}
                    aria-label="Custom target percentage"
                    className="w-14 rounded-lg bg-black/50 border border-white/20 px-2 py-0.5 text-xs font-mono font-bold text-white text-center outline-none focus:border-cyan-400"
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
                    className={`px-3 py-1 rounded-full text-xs font-mono font-bold border transition cursor-pointer active:scale-95 ${
                      targetPct === pct
                        ? 'bg-white text-slate-950 border-white'
                        : 'bg-white/[0.06] text-slate-300 border-white/12 hover:bg-white/[0.12]'
                    }`}
                  >
                    {pct}%
                  </button>
                ))}
              </div>
            </div>

            {/* Verdict */}
            <div
              className={`rounded-2xl border p-3.5 space-y-1 ${
                isMeetingTarget
                  ? 'bg-emerald-950/40 border-emerald-400/40 text-emerald-100'
                  : 'bg-rose-950/40 border-rose-400/40 text-rose-100'
              }`}
            >
              <div className="text-sm font-bold leading-snug">
                {safeTotal === 0
                  ? 'Total aur Attended classes daalo — turant hisaab milega!'
                  : isMeetingTarget
                  ? maxSafeBunks > 0
                    ? `Safe ho! ${targetPct}% rakh kar ${maxSafeBunks} class aur chhod sakte ho 🎉`
                    : `Bilkul ${targetPct}% edge par ho — abhi koi class mat chhodo!`
                  : `${targetPct}% karne ke liye lagatar ${classesNeededForTarget} class attend karni hogi!`}
              </div>
              {safeTotal > 0 && (
                <div className="text-[11px] opacity-80">
                  Ab tak chhooti: {Math.max(0, safeTotal - safeAttended)} class • Last sync: {lastSyncedDate}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ONLY SKIP / BUNK SIMULATOR (capped strictly at maxSafeBunks, editable numeric input + slider) */}
        <section className="modern-glass rounded-3xl p-4 space-y-3 border border-white/[0.14]">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div>
              <h2 className="text-sm font-bold text-white">
                🎛️ Agar Class Chhodi Toh Kitni % Hogi?
              </h2>
              <p className="text-[11px] text-slate-400">
                {maxSafeBunks > 0
                  ? `Max safe bunk: ${maxSafeBunks} — number likho ya slider hilaao`
                  : `Abhi 0 safe bunks hain — pehle ${classesNeededForTarget} class attend karni hongi`}
              </p>
            </div>
            {maxSafeBunks > 0 && (
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  min={0}
                  max={maxSafeBunks}
                  value={clampedBunks}
                  onChange={(e) => {
                    const n = parseInt(e.target.value, 10);
                    setSimBunks(Number.isNaN(n) ? 0 : Math.max(0, Math.min(maxSafeBunks, n)));
                  }}
                  aria-label="Kitni class chhodni hai"
                  className="w-16 rounded-xl bg-black/55 border border-cyan-400/40 px-2.5 py-1 text-sm font-mono font-bold text-white text-center outline-none"
                />
                <span className="text-[11px] text-slate-300 font-mono">/ {maxSafeBunks}</span>
              </div>
            )}
          </div>

          {maxSafeBunks > 0 && (
            <>
              <input
                type="range"
                min={0}
                max={maxSafeBunks}
                value={clampedBunks}
                onChange={(e) => setSimBunks(parseInt(e.target.value, 10) || 0)}
                className="w-full accent-cyan-400 cursor-pointer h-2 rounded-lg"
              />
              <div className="rounded-xl bg-emerald-950/30 border border-emerald-400/30 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs sm:text-sm text-emerald-100">
                <span>
                  {clampedBunks === 0
                    ? `Abhi: ${safeAttended}/${safeTotal} = ${currentPct.toFixed(2)}%`
                    : `Agar ${clampedBunks} class chhodi toh ${safeAttended}/${simTotal} = ${simPct.toFixed(2)}% hogi`}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/25 text-emerald-200 font-mono text-[10.5px] font-bold flex-shrink-0">
                  ≥ {targetPct}% SAFE
                </span>
              </div>
            </>
          )}
        </section>

        {/* HOLIDAYS (Read-only for students; ONLY Boss can declare/remove holidays) */}
        {(isBoss || campusHolidays.length > 0) && (
          <section className="modern-glass rounded-2xl p-4 space-y-2.5 border border-white/[0.12]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="text-xs font-semibold text-white">
                🏖️ Boss-Declared Chhutti Din {isBoss ? '(Sirf Aap Control Karte Ho)' : '(Auto-Skip)'}
              </div>
              {isBoss && onToggleBossHoliday && (
                <div className="flex items-center gap-2 flex-wrap">
                  <input
                    type="date"
                    value={bossHolidayDate}
                    onChange={(e) => setBossHolidayDate(e.target.value)}
                    className="rounded-xl bg-black/50 border border-white/15 px-2.5 py-1 text-xs text-white outline-none [color-scheme:dark]"
                  />
                  <button
                    type="button"
                    onClick={() => onToggleBossHoliday(bossHolidayDate)}
                    className="px-3 py-1 rounded-xl bg-amber-500/25 hover:bg-amber-500/40 border border-amber-400/40 text-xs font-bold text-amber-100 cursor-pointer transition"
                  >
                    {campusHolidays.includes(bossHolidayDate) ? 'Chhutti Hatao' : '👑 Chhutti Declare Karo'}
                  </button>
                </div>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {campusHolidays.map((d) => (
                <span
                  key={`boss-${d}`}
                  className="px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/35 text-[11px] font-mono text-amber-200 inline-flex items-center gap-1"
                >
                  <span>👑 {d}</span>
                  {isBoss && onToggleBossHoliday && (
                    <button type="button" onClick={() => onToggleBossHoliday(d)} className="ml-0.5 hover:text-white cursor-pointer">
                      ✕
                    </button>
                  )}
                </span>
              ))}
            </div>
          </section>
        )}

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
