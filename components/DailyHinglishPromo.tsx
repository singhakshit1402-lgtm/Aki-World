'use client';

import React, { useEffect, useState } from 'react';
import { shareDirectLink } from '@/lib/assignmentMeta';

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
  isBoss: boolean;
  likedCount: number;
  offlineSongsCount: number;
  sharedFilesCount: number;
  liveClassText?: string;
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

function buildPersonalizedPromoPool(slot: DailySlotId, ctx: DailyPromoUserContext): PromoItem[] {
  const name = ctx.isBoss ? 'Boss ikA' : ctx.firstName || 'Dost';
  const sec = ctx.section || 'CSE-2';
  const hasLiked = ctx.likedCount > 0;
  const hasFiles = ctx.sharedFilesCount > 0;
  const classLine =
    ctx.liveClassText && !/no class|free|holiday|off/i.test(ctx.liveClassText)
      ? `Abhi ${ctx.liveClassText} chal raha hai.`
      : `${sec} ka aaj ka schedule ek tap pe ready hai.`;

  const bySlot: Record<DailySlotId, PromoItem[]> = {
    morning: [
      {
        id: 'm1',
        badge: 'GOOD MORNING',
        title: `Morning ${name}! Aaj ki attendance check kar li?`,
        body: `Bunk Master Pro me ${sec} ka exact safe margin dekh lo — ${classLine}`,
        cta: 'Check Bunk',
        target: 'bunk_sgpa',
      },
      {
        id: 'm2',
        badge: 'EXAM READY',
        title: `${name}, subah-subah 1 PYQ revize ho jaye?`,
        body: `End-Term Papers Hub me Maths, Physics, C++ aur BEE sab subject-wise squares me ready hain.`,
        cta: 'Papers Kholo',
        target: 'papers',
      },
      {
        id: 'm3',
        badge: 'FAST FOLDERS',
        title: `${name}, ${sec} ke notes sab sorted hain!`,
        body: hasFiles
          ? `${ctx.sharedFilesCount} shared files seedha Folders tab me ready — WhatsApp scroll karna band.`
          : 'Experiments, Assignments aur Notes sab clean Folders tab me sorted milte hain.',
        cta: 'Folders Kholo',
        target: 'folders',
      },
    ],
    midday: [
      {
        id: 'md1',
        badge: 'BREAK VIBE',
        title: `Break time ${name}! 10 min sukoon music?`,
        body: hasLiked
          ? `Tumhare ${ctx.likedCount} Liked Songs ya Golden Oldies playlist bina ads turant play karo.`
          : 'Kishore Kumar, Rafi ji & Lata ji ka Golden Oldies playlist #1 pe ready hai — zero ads!',
        cta: 'Gaana Bajao',
        target: 'playlists',
      },
      {
        id: 'md2',
        badge: 'SAFE BUNK',
        title: `${name}, lunch ke baad class skip karne ka plan?`,
        body: `Pehle 75% margin check kar lo — Bunk Master roz khud +8 class jodta hai.`,
        cta: 'Check Margin',
        target: 'bunk_sgpa',
      },
      {
        id: 'md3',
        badge: 'SMART AI',
        title: `${name}, lab file ya code me atak rahe ho?`,
        body: 'Seedha "html experiment 8 dena" likho ya photo bhejo — AI saare questions Q1 se end tak solve karta hai.',
        cta: 'AI se Poocho',
        target: 'chat',
      },
    ],
    afternoon: [
      {
        id: 'af1',
        badge: 'COMPLETE SOLVER',
        title: `${name}, assignment Q1 se last tak solve karwao!`,
        body: 'Ab AI Q1–Q2 skip nahi karta — poori sheet photo/PDF bhejo aur step-by-step Hinglish answer lo.',
        cta: 'Solve Karo',
        target: 'chat',
      },
      {
        id: 'af2',
        badge: 'OFFLINE READY',
        title: `${name}, ${sec} notes ek baar khol ke offline save karo!`,
        body: ctx.offlineSongsCount > 0
          ? `${ctx.offlineSongsCount} songs pehle se offline saved hain — papers bhi ek click pe fast khulenge.`
          : 'Campus network slow ho tab bhi papers, syllabus aur Liked Songs bina net chalenge.',
        cta: 'Papers Dekho',
        target: 'papers',
      },
      {
        id: 'af3',
        badge: 'SQUAD SHARE',
        title: `${name}, ${sec} ke dosto ko portal bheja?`,
        body: 'Ek click me ABES Campus Oracle share karo — sabko papers, notes aur zero-ad music ek jagah mil jayega.',
        cta: 'Share Link',
        target: 'share',
      },
    ],
    evening: [
      {
        id: 'ev1',
        badge: 'EVENING CHILL',
        title: `Shaam ka mood set karein, ${name}?`,
        body: hasLiked
          ? `Apne ${ctx.likedCount} Liked Songs ya World Radio autoplay chala lo — ads bilkul zero.`
          : 'Music Studio me original singer search, mood shuffle aur Golden Oldies live hain!',
        cta: 'Music Kholo',
        target: 'playlists',
      },
      {
        id: 'ev2',
        badge: 'EXAM SPRINT',
        title: `${name}, aaj 1 End-Term paper done mark karein?`,
        body: 'Papers Hub me revision tick lagate hi progress meter update hota rehta hai.',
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
    ],
    night: [
      {
        id: 'n1',
        badge: 'LATE-NIGHT STUDY',
        title: `Abhi jaag rahe ho ${name}? Full Q1–QN AI ready hai!`,
        body: `${sec} ke Maths, Physics ya BEE numericals ka photo ya PDF bhejo — ab Q1, Q2 bina skip kiye poora solve milega.`,
        cta: 'AI Solve Karo',
        target: 'chat',
      },
      {
        id: 'n2',
        badge: 'NIGHT VIBES',
        title: `${name}, padhai ke saath calm background music?`,
        body: hasLiked
          ? `Tumhare ${ctx.likedCount} Liked Songs + Late Night Chill & Golden Oldies ek tap pe ready hain.`
          : 'Late Night Chill & Study ya Kishore Kumar classics lagao — bilkul ad-free aur smooth!',
        cta: 'Play Vibe',
        target: 'playlists',
      },
      {
        id: 'n3',
        badge: 'TOMORROW PREP',
        title: `${name}, kal se pehle ${sec} ke PYQs dekh lo!`,
        body: 'Papers Hub me End-Term aur MT-1/MT-2 papers ready hain — 2 min me quick revision ho jayega.',
        cta: 'Papers Dekho',
        target: 'papers',
      },
    ],
  };

  return bySlot[slot];
}

interface DailyHinglishPromoProps {
  active: boolean; // logged in & NOT actively reading PDF/papers/assignments/timetable
  userName?: string;
  userSection?: string;
  isBoss?: boolean;
  likedCount?: number;
  offlineSongsCount?: number;
  sharedFilesCount?: number;
  liveClassText?: string;
  onNavigate: (target: Exclude<PromoItem['target'], 'share'>) => void;
}

export default function DailyHinglishPromo({
  active,
  userName = '',
  userSection = 'CSE-2',
  isBoss = false,
  likedCount = 0,
  offlineSongsCount = 0,
  sharedFilesCount = 0,
  liveClassText,
  onNavigate,
}: DailyHinglishPromoProps) {
  const [visiblePromo, setVisiblePromo] = useState<PromoItem | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);

  const firstName = userName.trim().split(/\s+/)[0] || 'Dost';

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

        const slotPool = buildPersonalizedPromoPool(slot, {
          firstName,
          section: userSection,
          isBoss,
          likedCount,
          offlineSongsCount,
          sharedFilesCount,
          liveClassText,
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

        if ('Notification' in window && Notification.permission === 'granted') {
          try {
            if ('serviceWorker' in navigator) {
              navigator.serviceWorker
                .getRegistration('/')
                .then((reg) => {
                  if (reg?.showNotification) {
                    return reg.showNotification(`✨ ${chosen.title}`, {
                      body: chosen.body,
                      icon: '/icon-192.png',
                      badge: '/icon-192.png',
                      tag: `ika-daily-${ymd}-${slot}`,
                    });
                  }
                  new Notification(`✨ ${chosen.title}`, {
                    body: chosen.body,
                    icon: '/icon-192.png',
                    tag: `ika-daily-${ymd}-${slot}`,
                  });
                })
                .catch(() => {});
            } else {
              new Notification(`✨ ${chosen.title}`, {
                body: chosen.body,
                icon: '/icon-192.png',
                tag: `ika-daily-${ymd}-${slot}`,
              });
            }
          } catch {}
        }
      } catch {}
    };

    const initTimer = window.setTimeout(checkAndMaybeShow, 1800);
    // Low-frequency local check every 10 mins (0 server calls!)
    const poll = window.setInterval(checkAndMaybeShow, 10 * 60 * 1000);
    return () => {
      window.clearTimeout(initTimer);
      window.clearInterval(poll);
    };
  }, [active, firstName, userSection, isBoss, likedCount, offlineSongsCount, sharedFilesCount, liveClassText]);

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
