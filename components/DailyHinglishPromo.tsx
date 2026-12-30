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

const DAILY_HINGLISH_PROMOS: PromoItem[] = [
  {
    id: 'p1',
    badge: 'EXAM HACK',
    title: 'End-Term PYQs ek click pe ready hain!',
    body: 'Maths, C++, Physics, BEE — sab subject-wise squares me compress karke rakhe hain, data bhi bachta hai.',
    cta: 'Papers Kholo',
    target: 'papers',
  },
  {
    id: 'p2',
    badge: 'SAFE BUNK',
    title: 'Kal class chhodne ka mann hai? Pehle check kar lo!',
    body: 'Bunk Master Pro roz apne aap +8 class jodta hai aur batata hai kitni chhod sakte ho bina 75% toote.',
    cta: 'Check Bunk',
    target: 'bunk_sgpa',
  },
  {
    id: 'p3',
    badge: 'ZERO ADS',
    title: 'Spotify ke ads se pak gaye ho?',
    body: 'Music Studio kholo — original singer search, unlimited playlists, aur mood-to-mood shuffle bilkul free!',
    cta: 'Gaana Bajao',
    target: 'playlists',
  },
  {
    id: 'p4',
    badge: 'SMART AI',
    title: 'Koi question atak raha hai?',
    body: 'Seedha photo kheench ke AI me daalo — step-by-step Hinglish me full solution turant mil jayega.',
    cta: 'AI se Poocho',
    target: 'chat',
  },
  {
    id: 'p5',
    badge: 'SQUAD SHARE',
    title: 'Dost ko abhi tak portal ka nahi pata?',
    body: 'Ek click me ABES Campus Oracle ka link group pe bhej do — notes, papers aur timetable sab ek jagah!',
    cta: 'Link Share Karo',
    target: 'share',
  },
  {
    id: 'p6',
    badge: 'FAST FOLDERS',
    title: 'Exp, Notes ya Assignment dhoondhna easy hai!',
    body: 'Naye Folders section me sab subject ke hisaab se seedha sorted milta hai — WhatsApp scroll karna band!',
    cta: 'Folders Kholo',
    target: 'folders',
  },
  {
    id: 'p7',
    badge: 'OFFLINE READY',
    title: 'Campus me net slow ho tab bhi tension nahi!',
    body: 'Apne Liked Songs, playlists aur papers ek baar khol lo — bina internet bhi mast chalenge.',
    cta: 'Papers Dekho',
    target: 'papers',
  },
  {
    id: 'p8',
    badge: 'NEW FEATURE',
    title: 'Portal pe koi naya feature chahiye?',
    body: 'Bas chat me likh do "bhai ye add karo" — seedha Boss ke paas request pahunch jaati hai!',
    cta: 'Chat Kholo',
    target: 'chat',
  },
  {
    id: 'p9',
    badge: 'RANGE SEARCH',
    title: 'Ab combined PDF ke andar ka exp bhi milta hai!',
    body: 'Seedha "html experiment 8 dena" likho — portal khud 6–10 wali PDF dhoondh kar de dega.',
    cta: 'Try Karo',
    target: 'chat',
  },
  {
    id: 'p10',
    badge: 'WORLD RADIO',
    title: 'Ek gaana khatam? Next vibe apne aap bajegi!',
    body: 'Search se koi bhi gaana chalao — khatam hote hi duniya bhar ka fresh random track auto-play hota hai.',
    cta: 'Music Kholo',
    target: 'playlists',
  },
  {
    id: 'p11',
    badge: 'QUICK TIPS',
    title: 'Maths, Physics ya BEE numerical atak raha hai?',
    body: 'Seedha sawaal ya saaf photo bhejo — Given, Formula aur step-by-step Hinglish answer ready!',
    cta: 'Solve Karo',
    target: 'chat',
  },
  {
    id: 'p12',
    badge: 'EXAM READY',
    title: 'End-Term papers revise mark karna shuru kiya?',
    body: 'Har subject square ke andar tick lagao — progress meter dikhata hai kitna syllabus ready hai.',
    cta: 'Papers Dekho',
    target: 'papers',
  },
  {
    id: 'p13',
    badge: 'NO SCROLL',
    title: 'WhatsApp groups me notes dhoondhna band karo!',
    body: 'Experiments, Assignments aur Notes sab alag clean Folders me auto-sorted milte hain.',
    cta: 'Folders Kholo',
    target: 'folders',
  },
  {
    id: 'p14',
    badge: 'ATTENDANCE',
    title: '75% ke aas-paas ho? Exact margin jaan lo!',
    body: 'Bas ek baar total & attended classes daalo — Bunk Master roz khud calendar ke hisaab se update rakhta hai.',
    cta: 'Open Bunk Master',
    target: 'bunk_sgpa',
  },
  {
    id: 'p15',
    badge: 'GOLDEN OLDIES',
    title: 'Kishore Kumar, Rafi & Lata ji ka naya playlist live!',
    body: 'Music Studio kholo aur Golden Oldies & Retro Legends playlist me timeless classics bina ads suno.',
    cta: 'Retro Bajao',
    target: 'playlists',
  },
];

const PROMO_STORAGE_KEY = 'ika_daily_hinglish_promo_v2';
const MAX_DAILY_NOTIFS = 3;
const MIN_COOLDOWN_MS = 210 * 60 * 1000; // 3.5 hours minimum gap so it never feels spammy

interface StoredPromoState {
  day: string; // YYYY-MM-DD (IST)
  firedSlots: string[]; // e.g. ['morning', 'afternoon', 'evening']
  lastShownTs: number; // epoch ms
  mutedDay?: string; // user clicked "Aaj band karo"
  usedIds: string[];
}

function getIstNowParts() {
  const ist = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
  const ymd = `${ist.getFullYear()}-${String(ist.getMonth() + 1).padStart(2, '0')}-${String(ist.getDate()).padStart(2, '0')}`;
  const mins = ist.getHours() * 60 + ist.getMinutes();
  const isWeekend = ist.getDay() === 0 || ist.getDay() === 6;
  return { ymd, mins, isWeekend };
}

function getActiveCalmSlot(mins: number, isWeekend: boolean): string | null {
  if (isWeekend) {
    if (mins >= 600 && mins <= 750) return 'morning'; // 10:00 AM - 12:30 PM
    if (mins >= 810 && mins <= 990) return 'afternoon'; // 1:30 PM - 4:30 PM
    if (mins >= 1050 && mins <= 1425) return 'evening'; // 5:30 PM - 11:45 PM
    return null;
  }
  if (mins >= 480 && mins <= 675) return 'morning'; // 8:00 AM - 11:15 AM
  if (mins >= 745 && mins <= 885) return 'afternoon'; // 12:25 PM - 2:45 PM
  if (mins >= 1010 && mins <= 1425) return 'evening'; // 4:50 PM - 11:45 PM
  return null;
}

interface DailyHinglishPromoProps {
  active: boolean; // logged in & NOT actively reading PDF/papers/assignments/timetable
  onNavigate: (target: Exclude<PromoItem['target'], 'share'>) => void;
}

export default function DailyHinglishPromo({ active, onNavigate }: DailyHinglishPromoProps) {
  const [visiblePromo, setVisiblePromo] = useState<PromoItem | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);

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
        const { ymd, mins, isWeekend } = getIstNowParts();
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

        const slot = getActiveCalmSlot(mins, isWeekend);
        if (!slot || firedSlots.includes(slot)) return;

        // Enforce minimum 3.5h cooldown so notifications feel natural & never annoying
        if (state.lastShownTs && Date.now() - state.lastShownTs < MIN_COOLDOWN_MS) return;

        const used = Array.isArray(state.usedIds) ? state.usedIds : [];
        let pool = DAILY_HINGLISH_PROMOS.filter((p) => !used.includes(p.id));
        if (pool.length === 0) {
          pool = [...DAILY_HINGLISH_PROMOS];
        }
        const chosen = pool[Math.floor(Math.random() * pool.length)];
        const nextState: StoredPromoState = {
          day: ymd,
          firedSlots: [...firedSlots, slot],
          lastShownTs: Date.now(),
          mutedDay: state.mutedDay,
          usedIds: pool.length === DAILY_HINGLISH_PROMOS.length ? [chosen.id] : [...used, chosen.id],
        };
        window.localStorage.setItem(PROMO_STORAGE_KEY, JSON.stringify(nextState));
        setVisiblePromo(chosen);

        if ('Notification' in window && Notification.permission === 'granted') {
          try {
            if ('serviceWorker' in navigator) {
              navigator.serviceWorker
                .getRegistration('/sw.js')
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

    const initTimer = window.setTimeout(checkAndMaybeShow, 1500);
    // Low-frequency local check every 12 mins (0 server calls!)
    const poll = window.setInterval(checkAndMaybeShow, 12 * 60 * 1000);
    return () => {
      window.clearTimeout(initTimer);
      window.clearInterval(poll);
    };
  }, [active]);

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
