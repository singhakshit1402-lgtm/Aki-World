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
];

const PROMO_STORAGE_KEY = 'ika_daily_hinglish_promo_v1';

interface StoredPromoState {
  lastShownDay: string; // YYYY-MM-DD (IST)
  scheduledMin: number; // minutes since midnight IST
  usedIds: string[];
}

function getIstNowParts() {
  const ist = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
  const ymd = `${ist.getFullYear()}-${String(ist.getMonth() + 1).padStart(2, '0')}-${String(ist.getDate()).padStart(2, '0')}`;
  const mins = ist.getHours() * 60 + ist.getMinutes();
  const isWeekend = ist.getDay() === 0 || ist.getDay() === 6;
  return { ymd, mins, isWeekend };
}

function pickRandomFreeMinute(isWeekend: boolean): number {
  if (isWeekend) {
    // 10:00 AM to 8:30 PM IST
    return 600 + Math.floor(Math.random() * 630);
  }
  // 35% lunch break (12:30–13:05), 65% evening free time (16:40–21:30)
  if (Math.random() < 0.35) {
    return 750 + Math.floor(Math.random() * 35);
  }
  return 1000 + Math.floor(Math.random() * 290);
}

interface DailyHinglishPromoProps {
  active: boolean; // logged in & NOT actively reading PDF/papers/assignments/timetable
  onNavigate: (target: Exclude<PromoItem['target'], 'share'>) => void;
}

export default function DailyHinglishPromo({ active, onNavigate }: DailyHinglishPromoProps) {
  const [visiblePromo, setVisiblePromo] = useState<PromoItem | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);

  useEffect(() => {
    if (!active || typeof window === 'undefined') return;

    const checkAndMaybeShow = () => {
      try {
        const { ymd, mins, isWeekend } = getIstNowParts();
        const raw = window.localStorage.getItem(PROMO_STORAGE_KEY);
        let state: StoredPromoState = raw
          ? (JSON.parse(raw) as StoredPromoState)
          : { lastShownDay: '', scheduledMin: pickRandomFreeMinute(isWeekend), usedIds: [] };

        if (state.lastShownDay === ymd) return;

        // Pick a fresh random free-time slot if not yet set for today (only wait if still earlier than slot)
        if (!state.scheduledMin || state.scheduledMin < 600 || state.scheduledMin > 1320) {
          state = { ...state, scheduledMin: pickRandomFreeMinute(isWeekend) };
          window.localStorage.setItem(PROMO_STORAGE_KEY, JSON.stringify(state));
        }

        const inFreeWindow = isWeekend
          ? mins >= 600 && mins <= 1320
          : (mins >= 750 && mins <= 790) || (mins >= 1000 && mins <= 1350);

        // Trigger once user reaches today's random free time (or evening free window if opened later)
        if (!inFreeWindow || mins < state.scheduledMin) return;

        const used = Array.isArray(state.usedIds) ? state.usedIds : [];
        let pool = DAILY_HINGLISH_PROMOS.filter((p) => !used.includes(p.id));
        if (pool.length === 0) {
          pool = [...DAILY_HINGLISH_PROMOS];
        }
        const chosen = pool[Math.floor(Math.random() * pool.length)];
        const nextState: StoredPromoState = {
          lastShownDay: ymd,
          scheduledMin: state.scheduledMin,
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
                      tag: `ika-daily-${ymd}`,
                    });
                  }
                  new Notification(`✨ ${chosen.title}`, {
                    body: chosen.body,
                    icon: '/icon-192.png',
                    tag: `ika-daily-${ymd}`,
                  });
                })
                .catch(() => {});
            } else {
              new Notification(`✨ ${chosen.title}`, {
                body: chosen.body,
                icon: '/icon-192.png',
                tag: `ika-daily-${ymd}`,
              });
            }
          } catch {}
        }
      } catch {}
    };

    const initTimer = window.setTimeout(checkAndMaybeShow, 2500);
    // Low-frequency local check every 15 mins (0 server calls!)
    const poll = window.setInterval(checkAndMaybeShow, 15 * 60 * 1000);
    return () => {
      window.clearTimeout(initTimer);
      window.clearInterval(poll);
    };
  }, [active]);

  if (!visiblePromo) return null;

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
