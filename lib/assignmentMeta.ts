/**
 * Shared client-side helpers for:
 * 1. Extracting assignment submission due dates from explicit Boss-set dueDate OR embedded file metadata text
 * 2. Computing human-friendly urgency chips ("Due Today!", "Due in 2d", "Overdue 1d")
 * 3. Persisting per-student assignment completion locally (0 server writes)
 * 4. Building direct shareable file/paper URLs (`/?openFile=<id>` or `/?openPaper=<url>`)
 */

export interface DueDateCandidate {
  dueDate?: string;
  title?: string;
  description?: string;
  aiSummary?: string;
  extractedText?: string;
  fileName?: string;
}

export interface DueStatusInfo {
  isoDate: string; // YYYY-MM-DD
  label: string; // e.g. "Due 05 Jan"
  chipText: string; // e.g. "Due in 2d"
  daysLeft: number; // negative if overdue
  urgency: 'overdue' | 'today' | 'soon' | 'upcoming';
  badgeClass: string;
}

const MONTH_MAP: Record<string, number> = {
  jan: 0, january: 0,
  feb: 1, february: 1,
  mar: 2, march: 2,
  apr: 3, april: 3,
  may: 4,
  jun: 5, june: 5,
  jul: 6, july: 6,
  aug: 7, august: 7,
  sep: 8, sept: 8, september: 8,
  oct: 9, october: 9,
  nov: 10, november: 10,
  dec: 11, december: 11,
};

function toIstYmd(date = new Date()): string {
  const ist = new Date(date.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
  const y = ist.getFullYear();
  const m = String(ist.getMonth() + 1).padStart(2, '0');
  const d = String(ist.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function buildIso(year: number, monthIdx: number, day: number): string | null {
  if (monthIdx < 0 || monthIdx > 11 || day < 1 || day > 31) return null;
  const check = new Date(Date.UTC(year, monthIdx, day));
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== monthIdx ||
    check.getUTCDate() !== day
  ) {
    return null;
  }
  return `${year}-${String(monthIdx + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

/** Extracts an ISO YYYY-MM-DD submission date from `item.dueDate` or text clues near submit/due/deadline. */
export function extractAssignmentDueDate(item: DueDateCandidate): string | null {
  if (item.dueDate && /^\d{4}-\d{2}-\d{2}$/.test(item.dueDate.trim())) {
    return item.dueDate.trim();
  }
  const haystack = [item.title, item.description, item.aiSummary, item.extractedText, item.fileName]
    .filter(Boolean)
    .join(' ')
    .slice(0, 2400);
  if (!haystack) return null;

  const nowIst = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
  const defaultYear = nowIst.getFullYear();

  const ctxPattern =
    /(?:submit(?:ted|sion)?|due(?:\s*date)?|deadline|last\s*date|on\s*or\s*before)[^.\n]{0,36}?(\d{1,2})\s*[\/\-\s]\s*(\d{1,2}|[a-z]{3,9})\s*(?:[\/\-\s,]\s*(\d{2,4}))?/i;
  const match = haystack.match(ctxPattern);
  if (match) {
    const day = parseInt(match[1], 10);
    const mid = match[2].toLowerCase();
    const rawYear = match[3] ? parseInt(match[3], 10) : NaN;
    const year = Number.isNaN(rawYear)
      ? defaultYear
      : rawYear < 100
      ? 2000 + rawYear
      : rawYear;
    const monthIdx = MONTH_MAP[mid] !== undefined ? MONTH_MAP[mid] : parseInt(mid, 10) - 1;
    if (!Number.isNaN(monthIdx)) {
      const candidate = buildIso(year, monthIdx, day);
      if (candidate) {
        if (Number.isNaN(rawYear) && monthIdx < nowIst.getMonth() - 6) {
          return buildIso(year + 1, monthIdx, day);
        }
        return candidate;
      }
    }
  }

  // Fallback: explicit DD Mon YYYY near "date"
  const monthRegex =
    /(?:due|submit|deadline|last\s*date)[^.\n]{0,32}?([a-z]{3,9})\s+(\d{1,2})(?:st|nd|rd|th)?(?:\s*,?\s*(\d{4}))?/i;
  const m2 = haystack.match(monthRegex);
  if (m2) {
    const monthIdx = MONTH_MAP[m2[1].toLowerCase()];
    const day = parseInt(m2[2], 10);
    const year = m2[3] ? parseInt(m2[3], 10) : defaultYear;
    if (monthIdx !== undefined) {
      const candidate = buildIso(year, monthIdx, day);
      if (candidate) {
        if (!m2[3] && monthIdx < nowIst.getMonth() - 6) {
          return buildIso(year + 1, monthIdx, day);
        }
        return candidate;
      }
    }
  }

  return null;
}

export function getDueStatusInfo(isoDate: string | null | undefined, now = new Date()): DueStatusInfo | null {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return null;
  const todayIso = toIstYmd(now);
  const targetMs = new Date(`${isoDate}T00:00:00+05:30`).getTime();
  const todayMs = new Date(`${todayIso}T00:00:00+05:30`).getTime();
  if (!Number.isFinite(targetMs) || !Number.isFinite(todayMs)) return null;

  const daysLeft = Math.round((targetMs - todayMs) / (1000 * 60 * 60 * 24));
  const pretty = new Date(`${isoDate}T12:00:00+05:30`).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
  });

  if (daysLeft < 0) {
    return {
      isoDate,
      label: `Last Date: ${pretty}`,
      chipText: `Overdue ${Math.abs(daysLeft)} din`,
      daysLeft,
      urgency: 'overdue',
      badgeClass: 'bg-rose-500/20 text-rose-200 border-rose-400/40',
    };
  }
  if (daysLeft === 0) {
    return {
      isoDate,
      label: `Last Date: ${pretty}`,
      chipText: 'Aaj Last Date!',
      daysLeft,
      urgency: 'today',
      badgeClass: 'bg-amber-500/25 text-amber-100 border-amber-300/50 animate-pulse',
    };
  }
  if (daysLeft <= 2) {
    return {
      isoDate,
      label: `Last Date: ${pretty}`,
      chipText: daysLeft === 1 ? 'Kal Last Date hai' : `${daysLeft} din baaki`,
      daysLeft,
      urgency: 'soon',
      badgeClass: 'bg-amber-500/20 text-amber-200 border-amber-400/35',
    };
  }
  return {
    isoDate,
    label: `Last Date: ${pretty}`,
    chipText: `Last Date: ${pretty} (${daysLeft} din)`,
    daysLeft,
    urgency: 'upcoming',
    badgeClass: 'bg-sky-500/15 text-sky-200 border-sky-400/30',
  };
}

export const COMPLETED_ASSIGNMENTS_KEY = 'ika_completed_assignments_v1';

export function loadCompletedAssignments(): Record<string, boolean> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(COMPLETED_ASSIGNMENTS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

export function saveCompletedAssignments(map: Record<string, boolean>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(COMPLETED_ASSIGNMENTS_KEY, JSON.stringify(map));
    window.dispatchEvent(new CustomEvent('ika:assignments-updated', { detail: map }));
  } catch {}
}

export function buildFileShareUrl(id: string): string {
  const origin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'https://ki-world.vercel.app';
  return `${origin}/?openFile=${encodeURIComponent(id)}`;
}

export function buildPaperShareUrl(paperUrl: string, title?: string): string {
  const origin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'https://ki-world.vercel.app';
  const params = new URLSearchParams({ openPaper: paperUrl });
  if (title) params.set('paperTitle', title.slice(0, 80));
  return `${origin}/?${params.toString()}`;
}

export async function shareDirectLink(params: {
  url: string;
  title: string;
  text?: string;
}): Promise<'shared' | 'copied' | 'failed'> {
  if (typeof window === 'undefined') return 'failed';
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({
        title: params.title,
        text: params.text || params.title,
        url: params.url,
      });
      return 'shared';
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return 'failed';
      }
    }
  }
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(params.url);
      return 'copied';
    }
  } catch {}
  try {
    const ta = document.createElement('textarea');
    ta.value = params.url;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    return 'copied';
  } catch {
    return 'failed';
  }
}

export const REMINDER_COOLDOWN_KEY = 'ika_assignment_reminded_day_v1';

/**
 * Only assignments uploaded strictly after 2027-01-02T13:40:00+05:30 get Mark Done / Done badges,
 * close-time "aapka pura hogya ???" prompts, and due-soon reminders.
 * All built-in `col-*` archive files and previously uploaded assignments stay clean without marks.
 */
export const ASSIGNMENT_TRACKING_CUTOFF_MS = 1798877400000;

export function isTrackableAssignment(item: { id?: string; uploadedAtMs?: number }): boolean {
  if (!item?.id || item.id.startsWith('col-')) return false;
  return typeof item.uploadedAtMs === 'number' && item.uploadedAtMs > ASSIGNMENT_TRACKING_CUTOFF_MS;
}

export function shouldNotifyAssignmentToday(id: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const today = toIstYmd();
    const raw = window.localStorage.getItem(REMINDER_COOLDOWN_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, string>) : {};
    return map[id] !== today;
  } catch {
    return false;
  }
}

export function markAssignmentNotifiedToday(id: string): void {
  if (typeof window === 'undefined') return;
  try {
    const today = toIstYmd();
    const raw = window.localStorage.getItem(REMINDER_COOLDOWN_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, string>) : {};
    map[id] = today;
    window.localStorage.setItem(REMINDER_COOLDOWN_KEY, JSON.stringify(map));
  } catch {}
}
