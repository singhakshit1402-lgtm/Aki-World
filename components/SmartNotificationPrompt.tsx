'use client';

import React, { useEffect, useState } from 'react';
import {
  getBrowserNotificationStatus,
  subscribeDeviceForAnnouncements,
  syncExistingPushSubscription,
  type NotificationStatus,
} from '@/lib/clientPush';

const SNOOZE_KEY = 'ika_notif_prompt_snooze_until_v1';
const SESSION_SHOWN_KEY = 'ika_notif_prompt_shown_session_v1';
const SNOOZE_MS = 3 * 24 * 60 * 60 * 1000; // 3 days

interface NotificationUser {
  admissionNo?: string;
  name?: string;
}

export function SubtleNotificationBell({
  user,
  onStatusChange,
}: {
  user: NotificationUser | null;
  onStatusChange?: (status: NotificationStatus) => void;
}) {
  const [status, setStatus] = useState<NotificationStatus>('unsupported');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const s = getBrowserNotificationStatus();
    setStatus(s);
    onStatusChange?.(s);
    if (s === 'granted' && user) {
      void syncExistingPushSubscription(user);
    }
  }, [user, onStatusChange]);

  if (!user || status === 'unsupported' || status === 'denied') return null;

  const handleClick = async () => {
    if (busy || status === 'granted') return;
    setBusy(true);
    try {
      const res = await subscribeDeviceForAnnouncements(user);
      setStatus(res.permission);
      onStatusChange?.(res.permission);
      if (res.permission === 'granted') {
        try {
          const reg = await navigator.serviceWorker?.getRegistration?.('/sw.js');
          if (reg?.showNotification) {
            await reg.showNotification('ABES Campus Oracle Ready 🔔', {
              body: 'Naye notes, exam updates aur assignment reminders ab seedha phone par milenge!',
              icon: '/icon-192.png',
              badge: '/icon-192.png',
              tag: 'ika-welcome-notif',
            });
          }
        } catch {}
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      data-testid="subtle-notif-bell-btn"
      onClick={() => void handleClick()}
      title={
        status === 'granted'
          ? 'Device notifications active'
          : 'Enable exam dates, notes & deadline alerts'
      }
      aria-label={status === 'granted' ? 'Notifications active' : 'Enable notifications'}
      className={`relative w-7 h-7 rounded-full border flex items-center justify-center text-[11px] transition cursor-pointer flex-shrink-0 ${
        status === 'granted'
          ? 'bg-emerald-500/12 border-emerald-400/25 text-emerald-200 opacity-75'
          : 'bg-white/[0.06] hover:bg-white/[0.14] border-white/15 text-slate-200'
      }`}
    >
      <span aria-hidden="true">{busy ? '⏳' : '🔔'}</span>
      {status === 'granted' ? (
        <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-400" aria-hidden="true" />
      ) : (
        <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-sky-400/90 animate-pulse" aria-hidden="true" />
      )}
    </button>
  );
}

export default function SmartNotificationPrompt({
  user,
  currentWindow,
  isBlockedByOverlay,
}: {
  user: NotificationUser | null;
  currentWindow: string;
  isBlockedByOverlay: boolean;
}) {
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!user || typeof window === 'undefined') return;
    const status = getBrowserNotificationStatus();
    if (status === 'granted') {
      void syncExistingPushSubscription(user);
      setVisible(false);
      return;
    }
    if (status !== 'default' || isBlockedByOverlay) {
      setVisible(false);
      return;
    }
    try {
      if (window.sessionStorage.getItem(SESSION_SHOWN_KEY) === '1') return;
      const snoozeUntil = Number(window.localStorage.getItem(SNOOZE_KEY) || 0);
      if (snoozeUntil > Date.now()) return;
    } catch {}

    const isHighValueMoment = ['papers', 'assignments', 'bunk_sgpa', 'folders'].includes(currentWindow);
    const delayMs = isHighValueMoment ? 2800 : currentWindow === 'home' ? 16000 : 0;
    if (!delayMs) return;

    const timer = window.setTimeout(() => {
      if (getBrowserNotificationStatus() !== 'default') return;
      try {
        window.sessionStorage.setItem(SESSION_SHOWN_KEY, '1');
      } catch {}
      setVisible(true);
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [user, currentWindow, isBlockedByOverlay]);

  if (!visible || !user) return null;

  const isExamMoment = currentWindow === 'papers' || currentWindow === 'assignments';
  const isBunkMoment = currentWindow === 'bunk_sgpa';
  const copy = isExamMoment
    ? {
        title: 'Deadline & exam updates miss na hon?',
        body: 'Naye papers, assignment last dates aur important notices seedha device par paao — spam bilkul nahi.',
      }
    : isBunkMoment
    ? {
        title: 'Chhutti & attendance updates chahiye?',
        body: 'Holiday announce hote hi aur safe-bunk tips seedha phone par milenge.',
      }
    : {
        title: 'Campus updates seedha phone par?',
        body: 'Naye uploaded notes, exam datesheets aur roz ek useful Hinglish tip — bilkul calm & ad-free.',
      };

  const snooze = () => {
    try {
      window.localStorage.setItem(SNOOZE_KEY, String(Date.now() + SNOOZE_MS));
    } catch {}
    setVisible(false);
  };

  const enable = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const res = await subscribeDeviceForAnnouncements(user);
      if (res.permission === 'granted') {
        if (res.pushSubscribed) {
          try {
            window.localStorage.setItem(
              'ika_push_synced_at_v1',
              JSON.stringify({ at: Date.now(), adm: (user?.admissionNo || '').toUpperCase().trim() })
            );
          } catch {}
        }
        try {
          const reg = await navigator.serviceWorker?.getRegistration?.('/sw.js');
          if (reg?.showNotification) {
            await reg.showNotification('Alerts ON ho gaye! 🔔', {
              body: 'ABES Campus Oracle ke naye notes, deadlines aur campus updates ab time par milenge.',
              icon: '/icon-192.png',
              badge: '/icon-192.png',
              tag: 'ika-welcome-notif',
            });
          }
        } catch {}
      }
      setVisible(false);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-label="Enable campus alerts"
      data-testid="smart-notif-prompt"
      className="fixed bottom-24 md:bottom-20 right-3 sm:right-5 z-[9938] max-w-xs w-[calc(100vw-24px)] rounded-2xl bg-zinc-950/92 backdrop-blur-xl border border-sky-400/35 p-3.5 shadow-[0_18px_50px_rgba(0,0,0,0.82)] micro-modal-pop flex flex-col gap-2.5"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-7 h-7 rounded-xl bg-sky-500/20 border border-sky-400/35 flex items-center justify-center text-sm flex-shrink-0">
            🔔
          </span>
          <p className="text-xs font-bold text-white leading-snug">{copy.title}</p>
        </div>
        <button
          type="button"
          onClick={snooze}
          aria-label="Dismiss"
          className="text-slate-400 hover:text-white text-xs font-bold px-1 cursor-pointer"
        >
          ✕
        </button>
      </div>
      <p className="text-[11px] text-slate-300 leading-relaxed">{copy.body}</p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          data-testid="smart-notif-allow-btn"
          disabled={busy}
          onClick={() => void enable()}
          className="flex-1 py-1.5 px-3 rounded-full bg-white text-slate-950 text-[11px] font-extrabold cursor-pointer active:scale-95 transition"
        >
          {busy ? 'Turning ON...' : 'ON karo 🔔'}
        </button>
        <button
          type="button"
          onClick={snooze}
          className="px-2.5 py-1.5 text-[11px] text-slate-400 hover:text-white cursor-pointer"
        >
          Baad mein
        </button>
      </div>
    </div>
  );
}
