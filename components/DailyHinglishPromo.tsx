'use client';

import React, { useEffect, useState } from 'react';
import { shareDirectLink } from '@/lib/assignmentMeta';
import { showOsNotificationNow } from '@/lib/clientPush';

interface PromoItem {
  id: string;
  badge: string;
  title: string;
  body: string;
  cta: string;
  target: 'papers' | 'bunk_sgpa' | 'playlists' | 'folders' | 'chat' | 'share';
}

interface DailyPromoUserContext {
  firstName: string;
  section: string;
  academicGroup: 'electrical' | 'electronics';
  isBoss: boolean;
  likedCount: number;
  offlineSongsCount: number;
  sharedFilesCount: number;
  liveClassText?: string;
  attendancePct?: number;
  safeBunks?: number;
  needToAttend?: number;
  revisedCount?: number;
  totalPapersCount?: number;
  topArtist?: string;
  topMood?: string;
  lastVisitedWindow?: string;
}

type DailySlotId = 'morning' | 'midday' | 'afternoon' | 'evening' | 'night';

const PROMO_STORAGE_KEY = 'ika_daily_hinglish_promo_v3';
const MAX_DAILY_NOTIFS = 5;
const MIN_COOLDOWN_MS = 110 * 60 * 1000; // ~1h 50m gap so 4-5 personalized alerts feel natural across the day

interface StoredPromoState {
  day: string; // YYYY-MM-DD (IST)
  firedSlots: DailySlotId[];
  lastShownTs: number;
  mutedDay?: string;
  usedIds: string[];
}

function getIstNowParts() {
  const ist = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
  const ymd = `${ist.getFullYear()}-${String(ist.getMonth() + 1).padStart(2, '0')}-${String(ist.getDate()).padStart(2, '0')}`;
  const mins = ist.getHours() * 60 + ist.getMinutes();
  return { ymd, mins };
}

function getActiveCalmSlot(mins: number): DailySlotId | null {
  if (mins >= 450 && mins <= 675) return 'morning'; // 7:30 AM - 11:15 AM
  if (mins >= 690 && mins <= 870) return 'midday'; // 11:30 AM - 2:30 PM
  if (mins >= 885 && mins <= 1050) return 'afternoon'; // 2:45 PM - 5:30 PM
  if (mins >= 1065 && mins <= 1290) return 'evening'; // 5:45 PM - 9:30 PM
  if (mins >= 1305 || mins <= 120) return 'night'; // 9:45 PM - 2:00 AM
  return null;
}

function titleCaseWords(raw?: string): string {
  if (!raw) return '';
  return raw
    .trim()
    .split(/\s+/)
    .slice(0, 3)
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1).toLowerCase() : ''))
    .join(' ');
}

function buildPersonalizedPromoPool(slot: DailySlotId, ctx: DailyPromoUserContext): PromoItem[] {
  const name = ctx.isBoss ? 'Boss ikA' : titleCaseWords(ctx.firstName) || 'Dost';
  const sec = ctx.section || 'CSE-2';
  const isElec = ctx.academicGroup === 'electrical';
  const groupLabel = isElec ? 'Electrical Group' : 'Electronics Group';
  const groupSubjects = isElec
    ? 'Physics, BEE, EVS, AI, Maths & C++'
    : 'Electronics, Mechanical, DT, Soft Skills, Maths & C++';
  const hasLiked = ctx.likedCount > 0;
  const hasFiles = ctx.sharedFilesCount > 0;
  const artist = titleCaseWords(ctx.topArtist);
  const mood = titleCaseWords(ctx.topMood);
  const rev = typeof ctx.revisedCount === 'number' ? ctx.revisedCount : 0;
  const totalP = typeof ctx.totalPapersCount === 'number' && ctx.totalPapersCount > 0 ? ctx.totalPapersCount : 6;
  const leftP = Math.max(0, totalP - rev);
  const attPct = typeof ctx.attendancePct === 'number' ? ctx.attendancePct : null;
  const safeBunks = typeof ctx.safeBunks === 'number' ? ctx.safeBunks : 0;
  const needAttend = typeof ctx.needToAttend === 'number' ? ctx.needToAttend : 0;

  const classLine =
    ctx.liveClassText && !/no class|free|holiday|off/i.test(ctx.liveClassText)
      ? `Abhi ${ctx.liveClassText} chal raha hai.`
      : `${sec} ka aaj ka schedule ek tap pe ready hai.`;

  const attendanceTitle =
    attPct === null
      ? `Morning ${name}! Aaj ki attendance check kar li?`
      : needAttend > 0
      ? `${name}, attendance ${attPct}% hai — risk zone!`
      : safeBunks > 0
      ? `${name}, ${attPct}% pe ${safeBunks} safe bunk available hain!`
      : `Morning ${name}! Attendance abhi ${attPct}% pe hai`;

  const attendanceBody =
    attPct === null
      ? `Bunk Master Pro me ${sec} ka exact safe margin dekh lo — ${classLine}`
      : needAttend > 0
      ? `75% touch karne ke liye next ${needAttend} class attend karni hongi — ${classLine}`
      : safeBunks > 0
      ? `Bina 75% giraye ${safeBunks} lecture skip kar sakte ho. ${classLine}`
      : `Ek bhi extra bunk mat maarna abhi — ${classLine}`;

  const musicBody = artist
    ? `Tumne ${artist} kaafi suna hai${hasLiked ? ` + ${ctx.likedCount} Liked Songs` : ''} — ads bilkul zero!`
    : mood
    ? `Tumhare ${mood} vibe ke songs${hasLiked ? ` (${ctx.likedCount} Liked)` : ''} turant bina ads bajenge!`
    : hasLiked
    ? `Tumhare ${ctx.likedCount} Liked Songs ya Golden Oldies playlist bina ads turant play karo.`
    : 'Kishore Kumar, Rafi ji & Lata ji ka Golden Oldies playlist #1 pe ready hai — zero ads!';

  const papersTitle =
    rev > 0 && leftP > 0
      ? `${name}, ${rev}/${totalP} ${groupLabel} papers done — ${leftP} baaki!`
      : leftP === 0 && rev > 0
      ? `Gazab ${name}! Saare ${totalP} ${groupLabel} papers revised!`
      : `${name}, subah-subah 1 ${groupLabel} PYQ revize ho jaye?`;

  const papersBody =
    rev > 0 && leftP > 0
      ? `${groupSubjects} me se aaj 1 aur End-Term PYQ khatam kar lein?`
      : `End-Term Papers Hub me ${groupSubjects} sab sorted ready hain.`;

  const lastTileNudge: PromoItem | null =
    ctx.lastVisitedWindow === 'folders'
      ? {
          id: `${slot}-last-folders`,
          badge: 'PICK UP WHERE YOU LEFT',
          title: `${name}, pichhli baar Folders dekhe the — notes ready hain!`,
          body: `${groupLabel} (${sec}) ke Experiments, Notes aur Papers ab clean order me sorted hain.`,
          cta: 'Folders Kholo',
          target: 'folders',
        }
      : ctx.lastVisitedWindow === 'playlists'
      ? {
          id: `${slot}-last-music`,
          badge: 'YOUR VIBE',
          title: artist ? `${name}, firse ${artist} sunna hai?` : `${name}, tumhara Music Studio ready hai!`,
          body: musicBody,
          cta: 'Play Vibe',
          target: 'playlists',
        }
      : ctx.lastVisitedWindow === 'bunk_sgpa'
      ? {
          id: `${slot}-last-bunk`,
          badge: 'ATTENDANCE CHECK',
          title: attendanceTitle,
          body: attendanceBody,
          cta: 'Bunk Master',
          target: 'bunk_sgpa',
        }
      : null;

  const bySlot: Record<DailySlotId, PromoItem[]> = {
    morning: [
      {
        id: 'm1',
        badge: needAttend > 0 ? 'ATTENDANCE ALERT' : 'GOOD MORNING',
        title: attendanceTitle,
        body: attendanceBody,
        cta: 'Check Bunk',
        target: 'bunk_sgpa',
      },
      {
        id: 'm2',
        badge: 'EXAM READY',
        title: papersTitle,
        body: papersBody,
        cta: 'Papers Kholo',
        target: 'papers',
      },
      {
        id: 'm3',
        badge: 'FAST FOLDERS',
        title: `${name}, ${groupLabel} ke notes sab sorted hain!`,
        body: hasFiles
          ? `${ctx.sharedFilesCount} files (${sec}) seedha Folders tab me ready — WhatsApp scroll band.`
          : 'Experiments, Assignments aur Notes sab clean Folders tab me milte hain.',
        cta: 'Folders Kholo',
        target: 'folders',
      },
      ...(lastTileNudge ? [lastTileNudge] : []),
    ],
    midday: [
      {
        id: 'md1',
        badge: 'BREAK VIBE',
        title: artist ? `Break time ${name}! ${artist} lagayein?` : `Break time ${name}! 10 min sukoon music?`,
        body: musicBody,
        cta: 'Gaana Bajao',
        target: 'playlists',
      },
      {
        id: 'md2',
        badge: needAttend > 0 ? 'SKIP MAT KARO' : 'SAFE BUNK',
        title:
          safeBunks > 0
            ? `${name}, ${safeBunks} safe bunk bache hain — lunch break lein?`
            : `${name}, lunch ke baad class skip karne se pehle check karo!`,
        body: attendanceBody,
        cta: 'Check Margin',
        target: 'bunk_sgpa',
      },
      {
        id: 'md3',
        badge: 'SMART AI',
        title: `${name}, lab file ya numerical me atak rahe ho?`,
        body: `${groupSubjects} ke liye photo/PDF bhejo — AI Q1 se end tak solve karta hai.`,
        cta: 'AI se Poocho',
        target: 'chat',
      },
      ...(lastTileNudge ? [lastTileNudge] : []),
    ],
    afternoon: [
      {
        id: 'af1',
        badge: 'COMPLETE SOLVER',
        title: `${name}, ${groupLabel} numericals Q1–QN solve karwao!`,
        body: 'AI bina skip kiye poori sheet ka step-by-step Hinglish answer deta hai.',
        cta: 'Solve Karo',
        target: 'chat',
      },
      {
        id: 'af2',
        badge: 'OFFLINE READY',
        title: `${name}, ${sec} papers ek baar khol ke offline save karo!`,
        body: ctx.offlineSongsCount > 0
          ? `${ctx.offlineSongsCount} songs offline saved hain — ${groupSubjects} PDFs bhi fast khulenge.`
          : `Campus network slow ho tab bhi ${groupLabel} PDFs aur Liked Songs bina net chalenge.`,
        cta: 'Papers Dekho',
        target: 'papers',
      },
      {
        id: 'af3',
        badge: 'SQUAD SHARE',
        title: `${name}, ${sec} ke dosto ko portal bheja?`,
        body: 'Ek click me ABES Campus Oracle share karo — sabko apne group ke papers & music free mil jayenge.',
        cta: 'Share Link',
        target: 'share',
      },
    ],
    evening: [
      {
        id: 'ev1',
        badge: 'EVENING CHILL',
        title: mood ? `${name}, aaj ${mood} mood lagayein?` : `Shaam ka mood set karein, ${name}?`,
        body: musicBody,
        cta: 'Music Kholo',
        target: 'playlists',
      },
      {
        id: 'ev2',
        badge: 'EXAM SPRINT',
        title: papersTitle,
        body: papersBody,
        cta: 'Papers Kholo',
        target: 'papers',
      },
      {
        id: 'ev3',
        badge: 'NEW FEATURE IDEA',
        title: `${name}, portal me kuch naya chahiye?`,
        body: 'Chat me seedha likho "bhai ye feature add karo" — message seedha Boss tak pahunch jaata hai!',
        cta: 'Chat Kholo',
        target: 'chat',
      },
      ...(lastTileNudge ? [lastTileNudge] : []),
    ],
    night: [
      {
        id: 'n1',
        badge: 'LATE-NIGHT STUDY',
        title: `Abhi jaag rahe ho ${name}? Full Q1–QN AI ready hai!`,
        body: `${groupSubjects} ka koi bhi photo ya PDF bhejo — step-by-step complete solve milega.`,
        cta: 'AI Solve Karo',
        target: 'chat',
      },
      {
        id: 'n2',
        badge: 'NIGHT VIBES',
        title: artist ? `${name}, padhai ke saath ${artist} vibes?` : `${name}, padhai ke saath calm background music?`,
        body: musicBody,
        cta: 'Play Vibe',
        target: 'playlists',
      },
      {
        id: 'n3',
        badge: 'TOMORROW PREP',
        title: leftP > 0 ? `${name}, kal se pehle ${leftP} ${groupLabel} PYQ me se 1 dekhein?` : `${name}, kal se pehle ${sec} ke PYQs ek baar dekh lo!`,
        body: papersBody,
        cta: 'Papers Dekho',
        target: 'papers',
      },
    ],
  };

  return bySlot[slot];
}

interface DailyHinglishPromoProps {
  active: boolean; // logged in & NOT actively reading PDF/papers/assignments/timetable
  currentWindow?: string;
  userName?: string;
  userSection?: string;
  academicGroup?: 'electrical' | 'electronics';
  isBoss?: boolean;
  likedCount?: number;
  offlineSongsCount?: number;
  sharedFilesCount?: number;
  liveClassText?: string;
  attendancePct?: number;
  safeBunks?: number;
  needToAttend?: number;
  revisedCount?: number;
  totalPapersCount?: number;
  topArtist?: string;
  topMood?: string;
  lastVisitedWindow?: string;
  onNavigate: (target: Exclude<PromoItem['target'], 'share'>) => void;
}

export default function DailyHinglishPromo({
  active,
  currentWindow,
  userName = '',
  userSection = 'CSE-2',
  academicGroup = 'electrical',
  isBoss = false,
  likedCount = 0,
  offlineSongsCount = 0,
  sharedFilesCount = 0,
  liveClassText,
  attendancePct,
  safeBunks,
  needToAttend,
  revisedCount,
  totalPapersCount,
  topArtist,
  topMood,
  lastVisitedWindow,
  onNavigate,
}: DailyHinglishPromoProps) {
  const [visiblePromo, setVisiblePromo] = useState<PromoItem | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);

  const firstName = userName.trim().split(/\s+/)[0] || 'Dost';

  useEffect(() => {
    if (!currentWindow || typeof window === 'undefined') return;
    if (['papers', 'folders', 'playlists', 'bunk_sgpa', 'chat'].includes(currentWindow)) {
      try {
        window.localStorage.setItem('ika_last_visited_tile_v1', currentWindow);
      } catch {}
    }
  }, [currentWindow]);

  const muteForToday = () => {
    try {
      const { ymd } = getIstNowParts();
      const raw = window.localStorage.getItem(PROMO_STORAGE_KEY);
      const prev: StoredPromoState = raw
        ? (JSON.parse(raw) as StoredPromoState)
        : { day: ymd, firedSlots: [], lastShownTs: 0, usedIds: [] };
      window.localStorage.setItem(
        PROMO_STORAGE_KEY,
        JSON.stringify({ ...prev, day: ymd, mutedDay: ymd })
      );
    } catch {}
    setVisiblePromo(null);
  };

  useEffect(() => {
    if (!active || typeof window === 'undefined') return;

    const checkAndMaybeShow = () => {
      try {
        const { ymd, mins } = getIstNowParts();
        const raw = window.localStorage.getItem(PROMO_STORAGE_KEY);
        const parsed = raw ? (JSON.parse(raw) as StoredPromoState) : null;
        const state: StoredPromoState =
          parsed && parsed.day === ymd
            ? parsed
            : {
                day: ymd,
                firedSlots: [],
                lastShownTs: parsed?.lastShownTs || 0,
                mutedDay: parsed?.mutedDay,
                usedIds: Array.isArray(parsed?.usedIds) ? parsed.usedIds : [],
              };

        if (state.mutedDay === ymd) return;

        const firedSlots = Array.isArray(state.firedSlots) ? state.firedSlots : [];
        if (firedSlots.length >= MAX_DAILY_NOTIFS) return;

        const slot = getActiveCalmSlot(mins);
        if (!slot || firedSlots.includes(slot)) return;

        // Enforce ~1h 50m cooldown between consecutive slots (4-5 natural personalized alerts/day)
        if (firedSlots.length > 0 && state.lastShownTs && Date.now() - state.lastShownTs < MIN_COOLDOWN_MS) {
          return;
        }

        const storedLastTile =
          lastVisitedWindow || window.localStorage.getItem('ika_last_visited_tile_v1') || undefined;
        const slotPool = buildPersonalizedPromoPool(slot, {
          firstName,
          section: userSection,
          academicGroup,
          isBoss,
          likedCount,
          offlineSongsCount,
          sharedFilesCount,
          liveClassText,
          attendancePct,
          safeBunks,
          needToAttend,
          revisedCount,
          totalPapersCount,
          topArtist,
          topMood,
          lastVisitedWindow: storedLastTile,
        });
        const used = Array.isArray(state.usedIds) ? state.usedIds : [];
        let candidates = slotPool.filter((p) => !used.includes(p.id));
        if (candidates.length === 0) candidates = slotPool;
        const chosen = candidates[Math.floor(Math.random() * candidates.length)];

        const nextState: StoredPromoState = {
          day: ymd,
          firedSlots: [...firedSlots, slot],
          lastShownTs: Date.now(),
          mutedDay: state.mutedDay,
          usedIds: [...used.filter((u) => u !== chosen.id), chosen.id].slice(-18),
        };
        window.localStorage.setItem(PROMO_STORAGE_KEY, JSON.stringify(nextState));
        setVisiblePromo(chosen);

        void showOsNotificationNow({
          title: `✨ ${chosen.title}`,
          body: chosen.body,
          tag: `ika-daily-${ymd}-${slot}`,
          url: chosen.target === 'share' ? '/' : `/?open=${chosen.target}`,
        });
      } catch {}
    };

    const initTimer = window.setTimeout(checkAndMaybeShow, 1800);
    // Low-frequency local check every 10 mins (0 server calls!)
    const poll = window.setInterval(checkAndMaybeShow, 10 * 60 * 1000);
    return () => {
      window.clearTimeout(initTimer);
      window.clearInterval(poll);
    };
  }, [
    active,
    firstName,
    userSection,
    academicGroup,
    isBoss,
    likedCount,
    offlineSongsCount,
    sharedFilesCount,
    liveClassText,
    attendancePct,
    safeBunks,
    needToAttend,
    revisedCount,
    totalPapersCount,
    topArtist,
    topMood,
    lastVisitedWindow,
  ]);

  if (!active || !visiblePromo) return null;

  return (
    <div
      data-testid="daily-hinglish-promo"
      className="fixed bottom-24 sm:bottom-6 left-3 sm:left-5 z-[9935] max-w-xs w-[calc(100vw-24px)] rounded-2xl bg-zinc-950/92 backdrop-blur-xl border border-cyan-400/40 p-3.5 shadow-[0_18px_50px_rgba(0,0,0,0.8)] micro-modal-pop flex items-start justify-between gap-2.5"
    >
      <div className="space-y-1.5 min-w-0">
        <span className="inline-block text-[9.5px] font-mono font-bold px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-200 border border-cyan-400/35">
          {visiblePromo.badge}
        </span>
        <p className="text-xs font-bold text-white leading-snug">{visiblePromo.title}</p>
        <p className="text-[11px] text-slate-300 leading-relaxed">{visiblePromo.body}</p>
        <div className="flex items-center gap-2 pt-0.5">
          <button
            type="button"
            onClick={async () => {
              if (visiblePromo.target === 'share') {
                const res = await shareDirectLink({
                  url: typeof window !== 'undefined' ? window.location.origin : 'https://ki-world.vercel.app',
                  title: 'ABES Campus Oracle',
                  text: 'ABES ke papers, Bunk Master, notes aur zero-ad music ek jagah!',
                });
                if (res !== 'failed') {
                  setCopiedShare(true);
                  window.setTimeout(() => {
                    setCopiedShare(false);
                    setVisiblePromo(null);
                  }, 1200);
                }
              } else {
                const t = visiblePromo.target;
                setVisiblePromo(null);
                onNavigate(t);
              }
            }}
            className="px-3 py-1 rounded-full bg-white text-slate-950 text-[11px] font-bold cursor-pointer active:scale-95 transition"
          >
            {copiedShare ? '✓ Link Copy Hua!' : visiblePromo.cta}
          </button>
          <button
            type="button"
            onClick={() => setVisiblePromo(null)}
            className="text-[11px] text-slate-400 hover:text-white cursor-pointer"
          >
            Baad mein
          </button>
          <button
            type="button"
            onClick={muteForToday}
            className="text-[10px] text-slate-500 hover:text-slate-300 cursor-pointer"
          >
            Aaj band karo
          </button>
        </div>
      </div>
      <button
        type="button"
        onClick={() => setVisiblePromo(null)}
        aria-label="Close message"
        className="text-slate-400 hover:text-white text-xs font-bold cursor-pointer px-1"
      >
        ✕
      </button>
    </div>
  );
}
