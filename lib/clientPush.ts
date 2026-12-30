'use client';

export type NotificationStatus = 'unsupported' | 'default' | 'granted' | 'denied';

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const buffer = new ArrayBuffer(rawData.length);
  const outputArray = new Uint8Array(buffer);
  for (let i = 0; i < rawData.length; i++) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export function getBrowserNotificationStatus(): NotificationStatus {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission as NotificationStatus;
}

export async function registerAnnouncementServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return null;
  }
  try {
    const registration = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
    return registration;
  } catch {
    return null;
  }
}

export async function subscribeDeviceForAnnouncements(user?: {
  admissionNo?: string;
  name?: string;
} | null): Promise<{
  ok: boolean;
  permission: NotificationStatus;
  pushSubscribed: boolean;
  message: string;
}> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return {
      ok: false,
      permission: 'unsupported',
      pushSubscribed: false,
      message: 'This browser does not support device notifications.',
    };
  }

  let permission: NotificationPermission = Notification.permission;
  if (permission === 'default') {
    permission = await Notification.requestPermission();
  }

  if (permission !== 'granted') {
    return {
      ok: false,
      permission: permission as NotificationStatus,
      pushSubscribed: false,
      message:
        permission === 'denied'
          ? 'Notifications are blocked in browser settings. Enable notifications for this site to receive Boss ikA announcements.'
          : 'Notification permission was dismissed.',
    };
  }

  let pushSubscribed = false;

  try {
    const registration = await registerAnnouncementServiceWorker();
    if (registration && 'pushManager' in registration) {
      let vapidPublicKey = (process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || '').trim();
      if (!vapidPublicKey) {
        const res = await fetch('/api/push', { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          vapidPublicKey = (data.publicKey || '').trim();
        }
      }

      if (vapidPublicKey) {
        let subscription = await registration.pushManager.getSubscription();
        if (!subscription) {
          subscription = await registration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
          });
        }

        const subRes = await fetch('/api/push', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'SUBSCRIBE',
            subscription: subscription.toJSON(),
            user: user ? { admissionNo: user.admissionNo, name: user.name } : undefined,
          }),
        });
        pushSubscribed = subRes.ok;
      }
    }
  } catch {
    // Even if Web Push subscription fails (e.g. non-HTTPS local preview), OS Notification API still works!
  }

  return {
    ok: true,
    permission: 'granted',
    pushSubscribed,
    message: pushSubscribed
      ? 'Device Push Notifications active! Announcements will ring on your device even in the background.'
      : 'Device Alerts enabled! Announcements will appear as system notifications on your device.',
  };
}

const PUSH_SYNC_KEY = 'ika_push_synced_at_v1';
const PUSH_SYNC_INTERVAL_MS = 12 * 60 * 60 * 1000; // Re-sync once per 12h (saves Vercel/KV calls)

export async function syncExistingPushSubscription(user?: {
  admissionNo?: string;
  name?: string;
} | null): Promise<boolean> {
  if (typeof window === 'undefined' || !('Notification' in window) || Notification.permission !== 'granted') {
    return false;
  }
  try {
    const raw = window.localStorage.getItem(PUSH_SYNC_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { at?: number; adm?: string };
      const curAdm = (user?.admissionNo || '').toUpperCase().trim();
      if (parsed?.at && Date.now() - parsed.at < PUSH_SYNC_INTERVAL_MS && (!curAdm || parsed.adm === curAdm)) {
        return true;
      }
    }
  } catch {}
  const result = await subscribeDeviceForAnnouncements(user);
  if (result.ok && result.pushSubscribed) {
    try {
      window.localStorage.setItem(
        PUSH_SYNC_KEY,
        JSON.stringify({ at: Date.now(), adm: (user?.admissionNo || '').toUpperCase().trim() })
      );
    } catch {}
  }
  return result.ok;
}

export async function unsubscribeDeviceFromAnnouncements(): Promise<void> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
  try {
    const registration = await navigator.serviceWorker.getRegistration('/sw.js');
    const subscription = await registration?.pushManager.getSubscription();
    if (subscription) {
      const endpoint = subscription.endpoint;
      await subscription.unsubscribe();
      await fetch('/api/push', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'UNSUBSCRIBE', endpoint }),
      }).catch(() => {});
    }
  } catch {
    // Ignore cleanup errors
  }
}

const shownNotificationTags = new Set<string>();

/**
 * Resolves an active ServiceWorkerRegistration reliably across Android Chrome, Desktop, and iOS PWA.
 * Android Chrome blocks `new Notification()` and requires `reg.showNotification()`.
 */
export async function getActiveSwRegistration(): Promise<ServiceWorkerRegistration | null> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return null;
  try {
    let reg = await navigator.serviceWorker.getRegistration('/');
    if (!reg) {
      reg = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
    }
    if (reg.active) return reg;
    const ready = await Promise.race<ServiceWorkerRegistration | null>([
      navigator.serviceWorker.ready,
      new Promise<null>((resolve) => window.setTimeout(() => resolve(null), 3500)),
    ]);
    return ready || reg;
  } catch {
    return null;
  }
}

export async function showOsNotificationNow(params: {
  title: string;
  body: string;
  tag: string;
  url?: string;
  requireInteraction?: boolean;
  vibrate?: number[];
}): Promise<boolean> {
  if (typeof window === 'undefined' || !('Notification' in window)) return false;
  if (Notification.permission !== 'granted') return false;

  const options: NotificationOptions & { vibrate?: number[]; renotify?: boolean } = {
    body: params.body,
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    tag: params.tag,
    renotify: true,
    requireInteraction: Boolean(params.requireInteraction),
    vibrate: params.vibrate || [200, 100, 200],
    data: { url: params.url || '/' },
  };

  try {
    const reg = await getActiveSwRegistration();
    if (reg?.showNotification) {
      await reg.showNotification(params.title, options);
      return true;
    }
  } catch {}

  try {
    const notif = new Notification(params.title, options);
    notif.onclick = () => {
      window.focus();
      notif.close();
    };
    return true;
  } catch {
    return false;
  }
}

/**
 * Displays a native OS/device notification immediately when an announcement arrives.
 * Deduplicated via `tag` so Service Worker Push + Sync Polling never duplicate alerts.
 */
export async function showDeviceAnnouncementNotification(
  announcementText: string,
  broadcastId?: number
): Promise<boolean> {
  if (typeof window === 'undefined' || !('Notification' in window)) return false;
  if (Notification.permission !== 'granted') return false;

  const cleanBody = announcementText.trim();
  if (!cleanBody) return false;

  const tag = broadcastId ? `ika-broadcast-${broadcastId}` : `ika-broadcast-${cleanBody.slice(0, 48)}`;
  if (shownNotificationTags.has(tag)) return false;
  shownNotificationTags.add(tag);
  if (shownNotificationTags.size > 50) {
    const firstKey = shownNotificationTags.values().next().value;
    if (firstKey) shownNotificationTags.delete(firstKey);
  }

  return showOsNotificationNow({
    title: 'ABES Campus Oracle 🔔',
    body: cleanBody,
    tag,
    url: '/',
    requireInteraction: true,
    vibrate: [220, 110, 220, 110, 320],
  });
}

const shownClassBellTags = new Set<string>();

/**
 * Fires a device notification (with mobile vibration pattern) for scheduled class bells
 * (10 min before 1st class, 10 min before after-lunch lecture, and 04:30 PM class over).
 */
export async function showClassScheduleNotification(params: {
  title: string;
  body: string;
  tag: string;
  vibrate?: number[];
}): Promise<boolean> {
  if (typeof window === 'undefined' || !('Notification' in window)) return false;
  if (Notification.permission !== 'granted') return false;

  const cleanTag = params.tag.trim();
  if (!cleanTag || shownClassBellTags.has(cleanTag)) return false;
  shownClassBellTags.add(cleanTag);
  if (shownClassBellTags.size > 40) {
    const first = shownClassBellTags.values().next().value;
    if (first) shownClassBellTags.delete(first);
  }

  return showOsNotificationNow({
    title: params.title,
    body: params.body,
    tag: cleanTag,
    url: '/',
    vibrate: params.vibrate || [220, 110, 220, 110, 320],
  });
}
