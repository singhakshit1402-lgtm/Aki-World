import { after, NextRequest, NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { sendSmtpMail } from '@/lib/smtpMailer';
import { readCloudMeta, writeCloudMeta } from '@/lib/cloudJsonStore';
import {
  CSE2_ROSTER,
  CSE8_ROSTER,
  CSE12_ROSTER,
  EXTRA_SECTION_ROSTER,
  type RosterEntry,
  type StudentSection,
  type StudentUser,
} from '@/lib/studentRosters';
import {
  AUTH_SESSION_EPOCH,
  TRUST_COOKIE_NAME,
  TRUST_MAX_AGE_SEC,
  MAX_TRUSTED_DEVICES,
  type TrustedDeviceRecord,
  getAuthSecretKey as getSecretKey,
  encodeSignedAuthToken as encodeSignedToken,
  decodeSignedAuthToken as decodeSignedToken,
  parseDeviceLabel,
  formatIstDateTime,
  getIstDayKey,
  toPublicDeviceSummary,
  findPublicDeviceById,
} from '@/lib/deviceIdentity';

export { parseDeviceLabel };

const CHALLENGE_TTL_MS = 1000 * 60 * 10; // 10 minutes
const OTP_RESEND_COOLDOWN_MS = 45 * 1000; // 45s cooldown per student
const OTP_MAX_PER_12H = 6; // protects 500/day Gmail quota
const OTP_STATS_KV_KEY = 'ika_otp_audit_stats_v1';
const COOKIE_SLIDING_REFRESH_AFTER_MS = 1000 * 60 * 60 * 24 * 7; // refresh cookie weekly on visit
const MAX_OTP_VERIFY_FAILS = 5;
const MAX_SECRET_FAILS_PER_IP = 6;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;

interface FailBucket {
  count: number;
  resetAt: number;
}

function getBossPrefix(): string {
  const configured = (process.env.BOSS_LOGIN_SECRET || '').trim().toLowerCase();
  return configured.length >= 4 ? configured : '1402';
}

function escapeHtml(raw: string): string {
  return String(raw || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function timingSafeEqualStr(a: string, b: string): boolean {
  const ha = crypto.createHash('sha256').update(a).digest();
  const hb = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(ha, hb);
}

function getClientIpKey(req: NextRequest): string {
  const fwd = (req.headers.get('x-forwarded-for') || '').split(',')[0]?.trim();
  return (fwd || req.headers.get('x-real-ip') || 'unknown').slice(0, 64);
}

interface StudentDeviceStoreRecord {
  devices: TrustedDeviceRecord[];
  otpSentWindowCount?: number;
  otpWindowResetAt?: number;
  lastOtpSentAt?: number;
  sessionEpoch?: string;
}

interface OtpAuditStats {
  totalSent: number;
  dayKey: string;
  todaySent: number;
}

const gAuthMem = globalThis as unknown as {
  __IKA_DEVICE_FALLBACK__?: Record<string, StudentDeviceStoreRecord>;
  __IKA_OTP_STATS_FALLBACK__?: OtpAuditStats;
  __IKA_AUTH_FAILS__?: Map<string, FailBucket>;
  __IKA_MAGIC_CONSUMED__?: Map<string, number>;
};
if (!gAuthMem.__IKA_DEVICE_FALLBACK__) gAuthMem.__IKA_DEVICE_FALLBACK__ = {};
if (!gAuthMem.__IKA_AUTH_FAILS__) gAuthMem.__IKA_AUTH_FAILS__ = new Map<string, FailBucket>();
if (!gAuthMem.__IKA_MAGIC_CONSUMED__) gAuthMem.__IKA_MAGIC_CONSUMED__ = new Map<string, number>();

function isAuthLockedOut(key: string, maxFails: number): number {
  const bucket = gAuthMem.__IKA_AUTH_FAILS__!.get(key);
  if (!bucket) return 0;
  if (Date.now() > bucket.resetAt) {
    gAuthMem.__IKA_AUTH_FAILS__!.delete(key);
    return 0;
  }
  return bucket.count >= maxFails ? Math.max(1, Math.ceil((bucket.resetAt - Date.now()) / 1000)) : 0;
}

function recordAuthFailure(key: string): void {
  const now = Date.now();
  const prev = gAuthMem.__IKA_AUTH_FAILS__!.get(key);
  if (!prev || now > prev.resetAt) {
    gAuthMem.__IKA_AUTH_FAILS__!.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
  } else {
    prev.count += 1;
  }
  if (gAuthMem.__IKA_AUTH_FAILS__!.size > 5000) {
    for (const [k, v] of gAuthMem.__IKA_AUTH_FAILS__!.entries()) {
      if (now > v.resetAt) gAuthMem.__IKA_AUTH_FAILS__!.delete(k);
    }
  }
}

function clearAuthFailure(key: string): void {
  gAuthMem.__IKA_AUTH_FAILS__!.delete(key);
}

async function loadStudentDeviceState(admNo: string): Promise<StudentDeviceStoreRecord> {
  const key = `ika_dev2:${admNo.toUpperCase()}`;
  const kvRec = await readCloudMeta<StudentDeviceStoreRecord>(key);
  const rawRec = kvRec || gAuthMem.__IKA_DEVICE_FALLBACK__![key] || { devices: [] };
  if (rawRec.sessionEpoch !== AUTH_SESSION_EPOCH) {
    const resetRec: StudentDeviceStoreRecord = {
      devices: [],
      otpSentWindowCount: 0,
      otpWindowResetAt: 0,
      lastOtpSentAt: 0,
      sessionEpoch: AUTH_SESSION_EPOCH,
    };
    gAuthMem.__IKA_DEVICE_FALLBACK__![key] = resetRec;
    return resetRec;
  }
  const now = Date.now();
  const maxAgeMs = TRUST_MAX_AGE_SEC * 1000;
  const activeDevices = Array.isArray(rawRec.devices)
    ? rawRec.devices
        .filter((d) => d?.deviceId && now - (d.lastLoginAt || 0) <= maxAgeMs)
        .sort((a, b) => (b.lastLoginAt || 0) - (a.lastLoginAt || 0))
        .slice(0, MAX_TRUSTED_DEVICES)
    : [];
  return {
    ...rawRec,
    devices: activeDevices,
    sessionEpoch: AUTH_SESSION_EPOCH,
  };
}

async function saveStudentDeviceState(admNo: string, state: StudentDeviceStoreRecord): Promise<void> {
  const key = `ika_dev2:${admNo.toUpperCase()}`;
  const pruned: StudentDeviceStoreRecord = {
    ...state,
    sessionEpoch: AUTH_SESSION_EPOCH,
    devices: state.devices
      .sort((a, b) => (b.lastLoginAt || 0) - (a.lastLoginAt || 0))
      .slice(0, MAX_TRUSTED_DEVICES),
  };
  gAuthMem.__IKA_DEVICE_FALLBACK__![key] = pruned;
  await writeCloudMeta(key, pruned, TRUST_MAX_AGE_SEC);
}

async function recordAndDispatchOtpAudit(params: {
  studentName: string;
  admissionNo: string;
  toEmail: string;
  deviceLabel: string;
  slotNote?: string;
  isBoss: boolean;
}): Promise<void> {
  const dayKey = getIstDayKey();
  const current =
    (await readCloudMeta<OtpAuditStats>(OTP_STATS_KV_KEY)) ||
    gAuthMem.__IKA_OTP_STATS_FALLBACK__ || {
      totalSent: 0,
      dayKey,
      todaySent: 0,
    };
  const nextStats: OtpAuditStats = {
    totalSent: (current.totalSent || 0) + 1,
    dayKey,
    todaySent: current.dayKey === dayKey ? (current.todaySent || 0) + 1 : 1,
  };
  gAuthMem.__IKA_OTP_STATS_FALLBACK__ = nextStats;
  await writeCloudMeta(OTP_STATS_KV_KEY, nextStats);

  const sentAtIst = formatIstDateTime(Date.now());
  const deviceWithSlot = params.slotNote ? `${params.deviceLabel} (${params.slotNote})` : params.deviceLabel;
  const logPayload = {
    totalSent: nextStats.totalSent,
    todaySent: nextStats.todaySent,
    admissionNo: params.admissionNo,
    studentName: params.studentName,
    toEmail: params.toEmail,
    device: params.deviceLabel,
    deviceSlot: params.slotNote || 'Slot 1',
    sentAtIst,
  };
  console.info('[OTP_OUTBOUND_LOG]', JSON.stringify(logPayload));

  const tgToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const tgChatId = process.env.TELEGRAM_CHAT_ID?.trim();
  if (tgToken && tgChatId) {
    const tgText = [
      `🔐 OTP #${nextStats.totalSent} Sent (Today: ${nextStats.todaySent})`,
      `👤 To: ${params.studentName} (${params.admissionNo})${params.isBoss ? ' [GOD]' : ''}`,
      `📧 Email: ${params.toEmail}`,
      `📱 Device: ${deviceWithSlot}`,
      `🕒 ${sentAtIst} IST`,
    ].join('\n');
    try {
      await fetch(`https://api.telegram.org/bot${tgToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: tgChatId,
          text: tgText,
          disable_web_page_preview: true,
        }),
      });
    } catch {}
  }

  const webhookUrl = process.env.OTP_WEBHOOK_URL?.trim();
  if (webhookUrl) {
    const isDiscord = /discord\.com\/api\/webhooks/i.test(webhookUrl);
    try {
      await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          isDiscord
            ? {
                content: `🔐 **OTP #${nextStats.totalSent}** (Today: ${nextStats.todaySent}) → **${params.studentName}** (\`${params.admissionNo}\`) • \`${params.toEmail}\` • 📱 ${deviceWithSlot} • ${sentAtIst}`,
              }
            : { event: 'OTP_SENT', ...logPayload }
        ),
      });
    } catch {}
  }

  const auditEmail = process.env.OTP_ADMIN_EMAIL?.trim();
  const smtpUser = (process.env.GMAIL_USER || process.env.SMTP_USER || '').trim();
  const smtpPass = (process.env.GMAIL_APP_PASSWORD || process.env.SMTP_PASS || '').trim();
  if (auditEmail && smtpUser && smtpPass && auditEmail.toLowerCase() !== params.toEmail.toLowerCase()) {
    try {
      const smtpHost = (process.env.SMTP_HOST || 'smtp.gmail.com').trim();
      const smtpPort = Number(process.env.SMTP_PORT || 465);
      await sendSmtpMail({
        host: smtpHost,
        port: smtpPort,
        secure: smtpPort === 465,
        user: smtpUser,
        pass: smtpPass,
        from: `"Campus Hub Audit" <${smtpUser}>`,
        to: auditEmail,
        subject: `OTP #${nextStats.totalSent} sent to ${params.studentName} (${params.admissionNo})`,
        text: `OTP Audit #${nextStats.totalSent} (Today: ${nextStats.todaySent})\nStudent: ${params.studentName}\nAdmission No: ${params.admissionNo}\nEmail: ${params.toEmail}\nDevice: ${deviceWithSlot}\nTime: ${sentAtIst} IST`,
      });
    } catch {}
  }
}

export interface ResolvedRosterStudent {
  admissionNo: string;
  entry: RosterEntry;
  section: StudentSection;
  isBoss: boolean;
  overrideNoOtp?: boolean;
  silentSession?: boolean;
  derivedEmail: string;
  user: StudentUser;
}

function buildCollegeEmail(entry: RosterEntry, admissionNo: string): string {
  const firstToken = entry.name
    .trim()
    .split(/\s+/)[0]
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
  const shortAdm = admissionNo.toLowerCase().replace(/^20(?=\d{2}[a-z])/i, '');
  return `${firstToken}.${shortAdm}@abes.ac.in`;
}

function formatProperName(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1).toLowerCase())
    .join(' ');
}

function maskEmailAddress(email: string): string {
  const [local, domain] = email.split('@');
  if (!local || !domain) return '***@abes.ac.in';
  const dotIdx = local.indexOf('.');
  if (dotIdx > 0) {
    const first = local.slice(0, dotIdx);
    const adm = local.slice(dotIdx + 1);
    const maskedFirst = first.length <= 2 ? `${first[0] || '*'}*` : `${first.slice(0, 2)}${'*'.repeat(Math.min(5, first.length - 2))}`;
    const maskedAdm = adm.length <= 5 ? '***' : `${adm.slice(0, 3)}****${adm.slice(-3)}`;
    return `${maskedFirst}.${maskedAdm}@${domain}`;
  }
  return `${local.slice(0, 2)}***@${domain}`;
}

function matchRosterByInput(rawInput: string): {
  admissionNo: string;
  entry: RosterEntry;
  section: StudentSection;
} | null {
  const raw = rawInput.trim().toLowerCase();
  if (!raw) return null;

  const core = raw.split('@')[0];
  const candidateAdm = core.includes('.') ? core.split('.').pop() || core : core;
  const cleanAdm = candidateAdm.replace(/[^0-9a-z]/gi, '').toLowerCase();
  if (cleanAdm.length < 4) return null;

  const digitsList = cleanAdm.match(/\d{4,}/g) || [];
  const digits = digitsList.sort((a, b) => b.length - a.length)[0] || cleanAdm;

  let foundAdmNo = '';
  let foundEntry: RosterEntry | null = null;
  let detectedSection: StudentSection = 'CSE-2';

  const scanRoster = (
    roster: Record<string, RosterEntry & { section?: StudentSection }>,
    defaultSection: StudentSection
  ) => {
    for (const [admNo, entry] of Object.entries(roster)) {
      const fullLower = admNo.toLowerCase();
      const shortLower = fullLower.replace(/^20(?=\d{2}[a-z])/i, '');
      if (cleanAdm === fullLower || cleanAdm === shortLower) {
        foundAdmNo = admNo;
        foundEntry = entry;
        detectedSection = entry.section || defaultSection;
        return true;
      }
    }
    for (const [admNo, entry] of Object.entries(roster)) {
      const fullLower = admNo.toLowerCase();
      if (fullLower.endsWith(cleanAdm) || (digits.length >= 4 && fullLower.endsWith(digits))) {
        foundAdmNo = admNo;
        foundEntry = entry;
        detectedSection = entry.section || defaultSection;
        return true;
      }
    }
    return false;
  };

  if (!scanRoster(CSE2_ROSTER, 'CSE-2')) {
    if (!scanRoster(CSE8_ROSTER, 'CSE-8')) {
      if (!scanRoster(CSE12_ROSTER, 'CSE-12')) {
        scanRoster(EXTRA_SECTION_ROSTER, 'CSE-4');
      }
    }
  }

  if (!foundEntry || !foundAdmNo) return null;
  return {
    admissionNo: foundAdmNo,
    entry: foundEntry,
    section: detectedSection,
  };
}

function resolveStudentByAdmissionInput(rawInput: string): ResolvedRosterStudent | null {
  const raw = rawInput.trim().toLowerCase();
  if (!raw) return null;

  const buildBossResolved = (): ResolvedRosterStudent => {
    const admNo = '2026B01010274';
    const entry = CSE2_ROSTER[admNo] || {
      rollNo: 53,
      name: 'AKSHIT SINGH',
      group: 'G2',
      gender: 'M',
      residency: 'Day Scholar',
    };
    const derivedEmail = buildCollegeEmail(entry, admNo);
    const loginEmail = raw.endsWith('@abes.ac.in') ? raw : `1402akshit.26b01010274@abes.ac.in`;
    return {
      admissionNo: admNo,
      entry,
      section: 'CSE-2',
      isBoss: true,
      overrideNoOtp: true,
      silentSession: false,
      derivedEmail,
      user: {
        name: formatProperName(entry.name),
        email: loginEmail,
        admissionNo: admNo,
        rollNo: entry.rollNo,
        section: 'CSE-2',
        group: entry.group,
        gender: entry.gender,
        residency: entry.residency,
      },
    };
  };

  const bossPrefix = getBossPrefix();
  const compactRaw = raw.replace(/[^0-9a-z@._]/gi, '');
  const isBossSecret =
    timingSafeEqualStr(compactRaw, `${bossPrefix}2026b01010274`) ||
    timingSafeEqualStr(compactRaw, `${bossPrefix}26b01010274`) ||
    timingSafeEqualStr(compactRaw, `${bossPrefix}@274`) ||
    (compactRaw.startsWith(`${bossPrefix}akshit`) && (compactRaw.length <= `${bossPrefix}akshit`.length + 4 || compactRaw.includes('26b01010274')));
  if (isBossSecret) {
    return buildBossResolved();
  }

  // Secret prefix check: prefixing bossPrefix before any student's admission no. resolves their session directly
  const escapedPrefix = bossPrefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const adminPrefixMatch = raw.match(new RegExp(`^${escapedPrefix}[\\s\\-_:/.]*(.+)$`));
  if (adminPrefixMatch && adminPrefixMatch[1]) {
    const targetMatched = matchRosterByInput(adminPrefixMatch[1]);
    if (targetMatched) {
      if (targetMatched.admissionNo === '2026B01010274') {
        return buildBossResolved();
      }
      const derivedEmail = buildCollegeEmail(targetMatched.entry, targetMatched.admissionNo);
      return {
        admissionNo: targetMatched.admissionNo,
        entry: targetMatched.entry,
        section: targetMatched.section,
        isBoss: false,
        overrideNoOtp: true,
        silentSession: true,
        derivedEmail,
        user: {
          name: formatProperName(targetMatched.entry.name),
          email: derivedEmail,
          admissionNo: targetMatched.admissionNo,
          rollNo: targetMatched.entry.rollNo,
          section: targetMatched.section,
          group: targetMatched.entry.group,
          gender: targetMatched.entry.gender,
          residency: targetMatched.entry.residency,
        },
      };
    }
  }

  const matched = matchRosterByInput(rawInput);
  if (!matched) return null;
  const derivedEmail = buildCollegeEmail(matched.entry, matched.admissionNo);
  return {
    admissionNo: matched.admissionNo,
    entry: matched.entry,
    section: matched.section,
    isBoss: false,
    overrideNoOtp: false,
    silentSession: false,
    derivedEmail,
    user: {
      name: formatProperName(matched.entry.name),
      email: derivedEmail,
      admissionNo: matched.admissionNo,
      rollNo: matched.entry.rollNo,
      section: matched.section,
      group: matched.entry.group,
      gender: matched.entry.gender,
      residency: matched.entry.residency,
    },
  };
}

function getUpstashRestConfig(): { url: string; token: string } | null {
  const url = (process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || '').trim().replace(/\/+$/, '');
  const token = (process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || '').trim();
  return url && token ? { url, token } : null;
}

async function kvSetMagicConfirmed(attemptId: string): Promise<void> {
  const cfg = getUpstashRestConfig();
  if (!cfg || !attemptId) return;
  try {
    await fetch(`${cfg.url}/set/${encodeURIComponent(`ika_magic_ok:${attemptId}`)}/1/EX/180`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${cfg.token}` },
    });
  } catch {}
}

async function kvCheckMagicConfirmed(attemptId: string): Promise<boolean> {
  const cfg = getUpstashRestConfig();
  if (!cfg || !attemptId) return false;
  try {
    const res = await fetch(`${cfg.url}/get/${encodeURIComponent(`ika_magic_ok:${attemptId}`)}`, {
      headers: { Authorization: `Bearer ${cfg.token}` },
      cache: 'no-store',
    });
    if (!res.ok) return false;
    const data = (await res.json()) as { result?: string | null };
    return data?.result === '1';
  } catch {
    return false;
  }
}

async function markMagicTokenConsumed(attemptId: string): Promise<boolean> {
  if (!attemptId) return true;
  const now = Date.now();
  const memPrev = gAuthMem.__IKA_MAGIC_CONSUMED__!.get(attemptId);
  if (memPrev && now < memPrev) return false;

  const cfg = getUpstashRestConfig();
  if (cfg) {
    try {
      const checkRes = await fetch(
        `${cfg.url}/set/${encodeURIComponent(`ika_magic_used:${attemptId}`)}/1/EX/600/NX`,
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${cfg.token}` },
        }
      );
      if (checkRes.ok) {
        const data = (await checkRes.json()) as { result?: string | null };
        if (data?.result !== 'OK') {
          gAuthMem.__IKA_MAGIC_CONSUMED__!.set(attemptId, now + 600_000);
          return false;
        }
      }
    } catch {}
  }

  gAuthMem.__IKA_MAGIC_CONSUMED__!.set(attemptId, now + 600_000);
  if (gAuthMem.__IKA_MAGIC_CONSUMED__!.size > 5000) {
    for (const [k, exp] of gAuthMem.__IKA_MAGIC_CONSUMED__!.entries()) {
      if (now > exp) gAuthMem.__IKA_MAGIC_CONSUMED__!.delete(k);
    }
  }
  return true;
}

function isMailProviderConfigured(): boolean {
  if (process.env.BREVO_API_KEY?.trim()) return true;
  if (process.env.RESEND_API_KEY?.trim()) return true;
  const user = (process.env.GMAIL_USER || process.env.SMTP_USER || '').trim();
  const pass = (process.env.GMAIL_APP_PASSWORD || process.env.SMTP_PASS || '').trim();
  return Boolean(user && pass);
}

async function sendVerificationEmail(params: {
  toEmail: string;
  studentName: string;
  admissionNo: string;
  otpCode: string;
  magicUrl: string;
}): Promise<{ ok: boolean; provider: string; error?: string }> {
  const firstName = params.studentName.split(' ')[0] || 'Student';
  const includeMagicUrl = process.env.ENABLE_EMAIL_MAGIC_LINK === 'true';
  const subject = `${params.otpCode} is your Campus Hub code`;
  const text = includeMagicUrl
    ? `${params.otpCode} is your Campus Hub verification code for ${firstName} (${params.admissionNo}).\n\nOr tap link:\n${params.magicUrl}\n\nValid 10 min.`
    : `${params.otpCode} is your Campus Hub verification code for ${firstName} (${params.admissionNo}).\n\nValid for 10 minutes.`;
  const html = includeMagicUrl
    ? `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; background-color: #f8fafc; padding: 24px 12px; color: #0f172a;">
      <div style="max-width: 480px; margin: 0 auto; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 28px;">
        <p style="margin: 0 0 12px; font-size: 12px; font-weight: 700; letter-spacing: 0.06em; color: #475569; text-transform: uppercase;">Campus Hub</p>
        <h2 style="margin: 0 0 10px; font-size: 19px; font-weight: 700; color: #0f172a;">Hi ${escapeHtml(firstName)}, your login code</h2>
        <div style="background-color: #f1f5f9; border: 1px solid #cbd5e1; border-radius: 10px; padding: 14px; text-align: center; margin: 0 0 20px;">
          <span style="font-size: 28px; font-weight: 800; letter-spacing: 6px; color: #0f172a; font-family: Consolas, Monaco, monospace;">${escapeHtml(params.otpCode)}</span>
        </div>
        <p style="margin: 0 0 20px;">
          <a href="${escapeHtml(params.magicUrl)}" style="display: inline-block; background-color: #0f172a; color: #ffffff; text-decoration: none; font-weight: 600; font-size: 14px; padding: 11px 22px; border-radius: 8px;">Continue to Portal</a>
        </p>
        <p style="margin: 0; font-size: 12px; color: #64748b;">Valid for 10 minutes.</p>
      </div>
    </div>
  `
    : undefined;

  const brevoKey = process.env.BREVO_API_KEY?.trim();
  if (brevoKey) {
    try {
      const senderEmail = (process.env.BREVO_SENDER_EMAIL || process.env.GMAIL_USER || 'ika.campus.hub@gmail.com').trim();
      const res = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          'api-key': brevoKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sender: { name: 'Campus Hub', email: senderEmail },
          to: [{ email: params.toEmail, name: params.studentName }],
          subject,
          ...(html ? { htmlContent: html } : {}),
          textContent: text,
        }),
      });
      if (res.ok) return { ok: true, provider: 'brevo' };
      const errTxt = await res.text();
      return { ok: false, provider: 'brevo', error: `Brevo error (${res.status}): ${errTxt.slice(0, 140)}` };
    } catch (e) {
      return { ok: false, provider: 'brevo', error: e instanceof Error ? e.message : 'Brevo send failed' };
    }
  }

  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (resendKey) {
    try {
      const fromEmail = (process.env.RESEND_FROM_EMAIL || 'Campus Hub <onboarding@resend.dev>').trim();
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [params.toEmail],
          subject,
          ...(html ? { html } : {}),
          text,
        }),
      });
      if (res.ok) return { ok: true, provider: 'resend' };
      const errTxt = await res.text();
      return { ok: false, provider: 'resend', error: `Resend error (${res.status}): ${errTxt.slice(0, 140)}` };
    } catch (e) {
      return { ok: false, provider: 'resend', error: e instanceof Error ? e.message : 'Resend send failed' };
    }
  }

  const smtpUser = (process.env.GMAIL_USER || process.env.SMTP_USER || '').trim();
  const smtpPass = (process.env.GMAIL_APP_PASSWORD || process.env.SMTP_PASS || '').trim();
  if (smtpUser && smtpPass) {
    try {
      const smtpHost = (process.env.SMTP_HOST || 'smtp.gmail.com').trim();
      const smtpPort = Number(process.env.SMTP_PORT || 465);
      const fromName = (process.env.SMTP_FROM_NAME || 'Campus Hub').trim();
      await sendSmtpMail({
        host: smtpHost,
        port: smtpPort,
        secure: smtpPort === 465,
        user: smtpUser,
        pass: smtpPass,
        from: `"${fromName}" <${smtpUser}>`,
        to: params.toEmail,
        subject,
        ...(html ? { html } : {}),
        text,
      });
      return { ok: true, provider: 'smtp' };
    } catch (e) {
      return { ok: false, provider: 'smtp', error: e instanceof Error ? e.message : 'SMTP send failed' };
    }
  }

  return { ok: false, provider: 'none', error: 'No email transport configured' };
}

function attachTrustedCookie(
  res: NextResponse,
  admissionNo: string,
  isBoss: boolean,
  deviceId: string,
  silent = false
): NextResponse {
  const isEphemeralInspect = Boolean(silent && !isBoss);
  const ttlMs = isEphemeralInspect ? 1000 * 60 * 60 * 4 : TRUST_MAX_AGE_SEC * 1000;
  const token = encodeSignedToken({
    adm: admissionNo,
    isBoss,
    deviceId,
    silent,
    epoch: AUTH_SESSION_EPOCH,
    exp: Date.now() + ttlMs,
  });
  res.cookies.set(TRUST_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    ...(isEphemeralInspect ? {} : { maxAge: TRUST_MAX_AGE_SEC }),
  });
  return res;
}

function readTrustedCookie(
  req: NextRequest
): { adm: string; isBoss: boolean; deviceId: string; silent: boolean; exp: number } | null {
  const raw = req.cookies.get(TRUST_COOKIE_NAME)?.value;
  const decoded = decodeSignedToken<{
    adm?: string;
    isBoss?: boolean;
    deviceId?: string;
    silent?: boolean;
    epoch?: string;
    exp?: number;
  }>(raw);
  if (!decoded || !decoded.adm || !decoded.exp || decoded.exp < Date.now()) return null;
  if (decoded.epoch !== AUTH_SESSION_EPOCH) return null;
  return {
    adm: String(decoded.adm).toUpperCase().trim(),
    isBoss: Boolean(decoded.isBoss),
    deviceId: String(decoded.deviceId || ''),
    silent: Boolean(decoded.silent),
    exp: decoded.exp,
  };
}

async function registerVerifiedDeviceSlot(params: {
  admissionNo: string;
  ua: string;
  replaceDeviceId?: string;
}): Promise<{
  deviceId: string;
  activeDevices: ReturnType<typeof toPublicDeviceSummary>;
  activeDeviceInfo: ReturnType<typeof findPublicDeviceById>;
}> {
  const state = await loadStudentDeviceState(params.admissionNo);
  const now = Date.now();
  const label = parseDeviceLabel(params.ua);
  let devices = state.devices.map((d) => ({
    ...d,
    registeredAt: d.registeredAt ?? d.lastLoginAt,
  }));

  if (devices.length >= MAX_TRUSTED_DEVICES) {
    if (params.replaceDeviceId) {
      devices = devices.filter((d) => d.deviceId !== params.replaceDeviceId);
    }
    if (devices.length >= MAX_TRUSTED_DEVICES) {
      // Drop oldest device if limit still reached
      devices = devices
        .sort((a, b) => (b.lastLoginAt || 0) - (a.lastLoginAt || 0))
        .slice(0, MAX_TRUSTED_DEVICES - 1);
    }
  }

  const newDeviceId = crypto.randomBytes(8).toString('hex');
  devices.unshift({
    deviceId: newDeviceId,
    label,
    lastLoginAt: now,
    registeredAt: now,
  });
  await saveStudentDeviceState(params.admissionNo, {
    ...state,
    devices,
    // Reset unverified resend cooldown once user completes verification, while preserving 12h OTP quota count
    lastOtpSentAt: 0,
  });
  return {
    deviceId: newDeviceId,
    activeDevices: toPublicDeviceSummary(devices),
    activeDeviceInfo: findPublicDeviceById(devices, newDeviceId),
  };
}

export async function GET(req: NextRequest) {
  const rawCookie = req.cookies.get(TRUST_COOKIE_NAME)?.value;
  const trusted = readTrustedCookie(req);
  if (!trusted) {
    const res = NextResponse.json({
      trusted: false,
      sessionResetRequired: Boolean(rawCookie),
      mailConfigured: isMailProviderConfigured(),
    });
    if (rawCookie) res.cookies.delete(TRUST_COOKIE_NAME);
    return res;
  }
  const bossLookupInput = `${getBossPrefix()}2026b01010274`;
  const resolved = resolveStudentByAdmissionInput(trusted.isBoss ? bossLookupInput : trusted.adm);
  if (!resolved) {
    return NextResponse.json({ trusted: false, mailConfigured: isMailProviderConfigured() });
  }

  if (trusted.silent) {
    return NextResponse.json({
      trusted: true,
      mailConfigured: isMailProviderConfigured(),
      user: resolved.user,
      isBoss: resolved.isBoss,
      silentSession: !resolved.isBoss,
      activeDevices: [],
      activeDeviceInfo: null,
    });
  }

  const state = await loadStudentDeviceState(resolved.admissionNo);
  // If student already has tracked devices and this cookie's deviceId was evicted by a 3rd-device replacement, revoke trust
  if (state.devices.length > 0 && (!trusted.deviceId || !state.devices.some((d) => d.deviceId === trusted.deviceId))) {
    const res = NextResponse.json({
      trusted: false,
      revokedByNewLogin: true,
      activeDevices: toPublicDeviceSummary(state.devices),
      mailConfigured: isMailProviderConfigured(),
    });
    res.cookies.delete(TRUST_COOKIE_NAME);
    return res;
  }

  const res = NextResponse.json({
    trusted: true,
    mailConfigured: isMailProviderConfigured(),
    user: resolved.user,
    isBoss: resolved.isBoss,
    activeDevices: toPublicDeviceSummary(state.devices),
    activeDeviceInfo: findPublicDeviceById(state.devices, trusted.deviceId),
  });
  // Sliding 180-day cookie renewal: refresh once cookie is >7 days old so students never re-OTP mid-semester
  const remainingMs = trusted.exp - Date.now();
  if (remainingMs < TRUST_MAX_AGE_SEC * 1000 - COOKIE_SLIDING_REFRESH_AFTER_MS) {
    attachTrustedCookie(res, resolved.admissionNo, resolved.isBoss, trusted.deviceId || 'boss_primary', trusted.silent);
  }
  return res;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      action?: string;
      admissionInput?: string;
      otp?: string;
      challengeToken?: string;
      magicToken?: string;
      attemptId?: string;
      replaceDeviceId?: string;
      forceVerifyNew?: boolean;
      rememberDevice?: boolean;
    };
    const action = String(body?.action || '').toUpperCase();
    const ua = req.headers.get('user-agent') || '';
    const modelHint = req.headers.get('sec-ch-ua-model') || '';
    const deviceLabel = parseDeviceLabel(ua, modelHint);

    if (action === 'FORGET_DEVICE') {
      const trusted = readTrustedCookie(req);
      if (trusted?.deviceId && !trusted.silent) {
        const state = await loadStudentDeviceState(trusted.adm);
        const filtered = state.devices.filter((d) => d.deviceId !== trusted.deviceId);
        await saveStudentDeviceState(trusted.adm, { ...state, devices: filtered });
      }
      const res = NextResponse.json({ ok: true });
      res.cookies.delete(TRUST_COOKIE_NAME);
      return res;
    }

    if (action === 'START_LOGIN') {
      const ipKey = `start_fail:${getClientIpKey(req)}`;
      const lockedSec = isAuthLockedOut(ipKey, MAX_SECRET_FAILS_PER_IP);
      if (lockedSec > 0) {
        return NextResponse.json(
          { ok: false, error: `Bahut zyada invalid attempts! Kripya ${lockedSec}s baad dubara try karein.` },
          { status: 429 }
        );
      }
      const rawLoginInput = String(body.admissionInput || '');
      const resolved = resolveStudentByAdmissionInput(rawLoginInput);
      if (!resolved) {
        recordAuthFailure(ipKey);
        return NextResponse.json(
          {
            ok: false,
            error:
              'Admission number official student roster mein nahi mila! Sahi Admission No. daalein (e.g. 2026B01010*** ya 26B01010***).',
          },
          { status: 400 }
        );
      }
      clearAuthFailure(ipKey);

      if (resolved.overrideNoOtp) {
        const res = NextResponse.json({
          ok: true,
          status: 'trusted_auto_login',
          user: resolved.user,
          isBoss: resolved.isBoss,
          silentSession: Boolean(resolved.silentSession),
          activeDevices: [],
        });
        if (body.rememberDevice !== false) {
          attachTrustedCookie(
            res,
            resolved.admissionNo,
            resolved.isBoss,
            resolved.silentSession ? 'session_inspect' : 'boss_primary',
            true
          );
        }
        return res;
      }

      const state = await loadStudentDeviceState(resolved.admissionNo);
      const activeDevicesSummary = toPublicDeviceSummary(state.devices);
      const trusted = readTrustedCookie(req);
      const now = Date.now();

      // Verify if this browser holds an active (un-evicted) Trusted-Device cookie for this student
      if (
        !body.forceVerifyNew &&
        !body.replaceDeviceId &&
        trusted &&
        trusted.adm === resolved.admissionNo.toUpperCase() &&
        trusted.isBoss === resolved.isBoss
      ) {
        const matchedSlot = trusted.deviceId
          ? state.devices.find((d) => d.deviceId === trusted.deviceId)
          : undefined;

        if (matchedSlot) {
          // Refresh lastLoginAt at most every 10 mins to save KV writes
          if (now - matchedSlot.lastLoginAt > 10 * 60 * 1000) {
            matchedSlot.lastLoginAt = now;
            await saveStudentDeviceState(resolved.admissionNo, state);
          }
          const res = NextResponse.json({
            ok: true,
            status: 'trusted_auto_login',
            user: resolved.user,
            isBoss: resolved.isBoss,
            activeDevices: toPublicDeviceSummary(state.devices),
            activeDeviceInfo: findPublicDeviceById(state.devices, matchedSlot.deviceId),
          });
          if (body.rememberDevice !== false) {
            attachTrustedCookie(res, resolved.admissionNo, resolved.isBoss, matchedSlot.deviceId);
          }
          return res;
        }

        // Legacy cookie (pre-deviceId) upgrade if under 2-device limit
        if (!trusted.deviceId && state.devices.length < MAX_TRUSTED_DEVICES) {
          const reg = await registerVerifiedDeviceSlot({ admissionNo: resolved.admissionNo, ua });
          const res = NextResponse.json({
            ok: true,
            status: 'trusted_auto_login',
            user: resolved.user,
            isBoss: resolved.isBoss,
            activeDevices: reg.activeDevices,
            activeDeviceInfo: reg.activeDeviceInfo,
          });
          if (body.rememberDevice !== false) {
            attachTrustedCookie(res, resolved.admissionNo, resolved.isBoss, reg.deviceId);
          }
          return res;
        }
      }

      // Check 2-device cap BEFORE dispatching an OTP email (saves Gmail quota & reminds user of last logins!)
      if (state.devices.length >= MAX_TRUSTED_DEVICES && !body.replaceDeviceId) {
        return NextResponse.json({
          ok: true,
          status: 'device_limit_reached',
          maxDevices: MAX_TRUSTED_DEVICES,
          admissionNo: resolved.admissionNo,
          studentName: resolved.user.name,
          maskedEmail: maskEmailAddress(resolved.derivedEmail),
          activeDevices: activeDevicesSummary,
          currentDeviceLabel: deviceLabel,
        });
      }

      const replaceId = body.replaceDeviceId ? String(body.replaceDeviceId) : undefined;
      if (replaceId && !state.devices.some((d) => d.deviceId === replaceId)) {
        return NextResponse.json(
          {
            ok: false,
            error: 'Selected device list refresh ho chuki hai. Dubara device choose karein.',
            status: 'device_limit_reached',
            activeDevices: activeDevicesSummary,
          },
          { status: 400 }
        );
      }

      const mailConfigured = isMailProviderConfigured();

      // Protect Gmail 500/day free limit with per-student cooldown & 12h cap
      if (state.lastOtpSentAt && now - state.lastOtpSentAt < OTP_RESEND_COOLDOWN_MS) {
        const waitSec = Math.ceil((OTP_RESEND_COOLDOWN_MS - (now - state.lastOtpSentAt)) / 1000);
        return NextResponse.json(
          { ok: false, error: `Kripya ${waitSec}s wait karke dubara OTP mangwayein.` },
          { status: 429 }
        );
      }
      const winResetAt = state.otpWindowResetAt && now < state.otpWindowResetAt ? state.otpWindowResetAt : now + 12 * 60 * 60 * 1000;
      const winCount = state.otpWindowResetAt && now < state.otpWindowResetAt ? (state.otpSentWindowCount || 0) : 0;
      if (winCount >= OTP_MAX_PER_12H) {
        return NextResponse.json(
          {
            ok: false,
            error: 'Is admission no. par aaj ki OTP request limit poori ho chuki hai. Thodi der baad try karein.',
          },
          { status: 429 }
        );
      }

      const otpCode = String(crypto.randomInt(100000, 999999));
      const attemptId = crypto.randomBytes(12).toString('hex');
      const exp = now + CHALLENGE_TTL_MS;
      const otpHash = crypto
        .createHmac('sha256', getSecretKey())
        .update(`${resolved.admissionNo}:${otpCode}:${attemptId}:${exp}:${replaceId || ''}`)
        .digest('hex');

      const challengeToken = encodeSignedToken({
        adm: resolved.admissionNo,
        isBoss: resolved.isBoss,
        attemptId,
        replaceDeviceId: replaceId || '',
        otpHash,
        exp,
      });
      const magicToken = encodeSignedToken({
        kind: 'magic',
        adm: resolved.admissionNo,
        isBoss: resolved.isBoss,
        attemptId,
        replaceDeviceId: replaceId || '',
        exp,
      });

      const origin = req.nextUrl.origin || 'https://ki-world.vercel.app';
      const magicUrl = `${origin}/?authMagic=${encodeURIComponent(magicToken)}`;

      if (!mailConfigured) {
        if (process.env.NODE_ENV !== 'production') {
          await saveStudentDeviceState(resolved.admissionNo, {
            ...state,
            lastOtpSentAt: now,
            otpWindowResetAt: winResetAt,
            otpSentWindowCount: winCount + 1,
          });
          return NextResponse.json({
            ok: true,
            status: 'otp_sent',
            mailConfigured: false,
            maskedEmail: maskEmailAddress(resolved.derivedEmail),
            derivedEmail: resolved.derivedEmail,
            admissionNo: resolved.admissionNo,
            studentName: resolved.user.name,
            challengeToken,
            attemptId,
            activeDevices: activeDevicesSummary,
            maxDevices: MAX_TRUSTED_DEVICES,
            crossDevicePollEnabled: Boolean(getUpstashRestConfig()),
            devPreviewOtp: otpCode,
            devMagicToken: magicToken,
          });
        }
        return NextResponse.json(
          {
            ok: false,
            status: 'mail_not_configured',
            mailConfigured: false,
            maskedEmail: maskEmailAddress(resolved.derivedEmail),
            error:
              `College email (${maskEmailAddress(resolved.derivedEmail)}) par OTP bhejne ke liye server env mein GMAIL_USER + GMAIL_APP_PASSWORD ya BREVO_API_KEY set nahi hai.`,
          },
          { status: 503 }
        );
      }

      const sent = await sendVerificationEmail({
        toEmail: resolved.derivedEmail,
        studentName: resolved.user.name,
        admissionNo: resolved.admissionNo,
        otpCode,
        magicUrl,
      });

      if (!sent.ok) {
        return NextResponse.json(
          {
            ok: false,
            error: `Verification email send nahi ho paayi (${sent.error || sent.provider}). Thodi der baad retry karein.`,
          },
          { status: 502 }
        );
      }

      const replacedTarget = replaceId
        ? activeDevicesSummary.find((d) => d.deviceId === replaceId)
        : undefined;
      const otpSlotNote = replacedTarget
        ? `Replacing Device ${replacedTarget.deviceNumber}: ${replacedTarget.label}`
        : `Slot ${Math.min(MAX_TRUSTED_DEVICES, activeDevicesSummary.length + 1)} of ${MAX_TRUSTED_DEVICES}`;

      await saveStudentDeviceState(resolved.admissionNo, {
        ...state,
        lastOtpSentAt: now,
        otpWindowResetAt: winResetAt,
        otpSentWindowCount: winCount + 1,
      });

      after(async () => {
        await recordAndDispatchOtpAudit({
          studentName: resolved.user.name,
          admissionNo: resolved.admissionNo,
          toEmail: resolved.derivedEmail,
          deviceLabel,
          slotNote: otpSlotNote,
          isBoss: resolved.isBoss,
        });
      });

      return NextResponse.json({
        ok: true,
        status: 'otp_sent',
        mailConfigured: true,
        maskedEmail: maskEmailAddress(resolved.derivedEmail),
        admissionNo: resolved.admissionNo,
        studentName: resolved.user.name,
        challengeToken,
        attemptId,
        activeDevices: activeDevicesSummary,
        maxDevices: MAX_TRUSTED_DEVICES,
        crossDevicePollEnabled: Boolean(getUpstashRestConfig()),
      });
    }

    if (action === 'VERIFY_OTP') {
      const challenge = decodeSignedToken<{
        adm?: string;
        isBoss?: boolean;
        attemptId?: string;
        replaceDeviceId?: string;
        otpHash?: string;
        exp?: number;
      }>(body.challengeToken);

      if (!challenge || !challenge.adm || !challenge.otpHash || !challenge.exp) {
        return NextResponse.json({ ok: false, error: 'Verification session invalid hai. Dubara code mangwayein.' }, { status: 400 });
      }
      if (Date.now() > challenge.exp) {
        return NextResponse.json({ ok: false, error: 'Code expire ho gaya hai (10 min limit). Dubara Send Code karein.' }, { status: 400 });
      }
      const otpFailKey = `otp_fail:${challenge.attemptId || challenge.adm}`;
      const otpLockSec = isAuthLockedOut(otpFailKey, MAX_OTP_VERIFY_FAILS);
      if (otpLockSec > 0) {
        return NextResponse.json(
          { ok: false, error: 'Bahut zyada galat OTP attempts! Kripya naya verification code mangwayein.' },
          { status: 429 }
        );
      }
      const submittedOtp = String(body.otp || '').replace(/\s+/g, '');
      if (!/^\d{6}$/.test(submittedOtp)) {
        return NextResponse.json({ ok: false, error: 'Valid 6-digit numeric code daalein.' }, { status: 400 });
      }

      const expectedHash = crypto
        .createHmac('sha256', getSecretKey())
        .update(`${challenge.adm}:${submittedOtp}:${challenge.attemptId}:${challenge.exp}:${challenge.replaceDeviceId || ''}`)
        .digest('hex');

      const a = Buffer.from(expectedHash, 'hex');
      const b = Buffer.from(challenge.otpHash, 'hex');
      if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
        recordAuthFailure(otpFailKey);
        return NextResponse.json({ ok: false, error: 'Galat 6-digit code! Apna college email check karke sahi OTP daalein.' }, { status: 401 });
      }
      clearAuthFailure(otpFailKey);

      const resolved = resolveStudentByAdmissionInput(challenge.isBoss ? `${getBossPrefix()}2026b01010274` : challenge.adm);
      if (!resolved) {
        return NextResponse.json({ ok: false, error: 'Student roster entry nahi mili.' }, { status: 404 });
      }

      const reg = await registerVerifiedDeviceSlot({
        admissionNo: resolved.admissionNo,
        ua,
        replaceDeviceId: challenge.replaceDeviceId || undefined,
      });

      const res = NextResponse.json({
        ok: true,
        status: 'verified',
        user: resolved.user,
        isBoss: resolved.isBoss,
        activeDevices: reg.activeDevices,
        activeDeviceInfo: reg.activeDeviceInfo,
      });
      if (body.rememberDevice !== false) {
        attachTrustedCookie(res, resolved.admissionNo, resolved.isBoss, reg.deviceId);
      }
      return res;
    }

    if (action === 'VERIFY_MAGIC') {
      const magic = decodeSignedToken<{
        kind?: string;
        adm?: string;
        isBoss?: boolean;
        attemptId?: string;
        replaceDeviceId?: string;
        exp?: number;
      }>(body.magicToken);

      if (!magic || magic.kind !== 'magic' || !magic.adm || !magic.exp) {
        return NextResponse.json({ ok: false, error: 'Ye login link invalid hai. Portal par OTP se verify karein.' }, { status: 400 });
      }
      if (Date.now() > magic.exp) {
        return NextResponse.json({ ok: false, error: 'Ye login link expire ho chuka hai (10 min limit). Portal par naya code bhejein.' }, { status: 400 });
      }

      const resolved = resolveStudentByAdmissionInput(magic.isBoss ? `${getBossPrefix()}2026b01010274` : magic.adm);
      if (!resolved) {
        return NextResponse.json({ ok: false, error: 'Student roster record nahi mila.' }, { status: 404 });
      }

      // Single-use magic link replay guard
      const consumedOk = magic.attemptId ? await markMagicTokenConsumed(magic.attemptId) : true;
      if (!consumedOk) {
        return NextResponse.json(
          { ok: false, error: 'Yeh verification link pehle hi use ho chuka hai. Naya code mangwayein.' },
          { status: 409 }
        );
      }

      if (magic.attemptId) {
        await kvSetMagicConfirmed(magic.attemptId);
      }
      const reg = await registerVerifiedDeviceSlot({
        admissionNo: resolved.admissionNo,
        ua,
        replaceDeviceId: magic.replaceDeviceId || undefined,
      });

      const res = NextResponse.json({
        ok: true,
        status: 'verified',
        user: resolved.user,
        isBoss: resolved.isBoss,
        activeDevices: reg.activeDevices,
        activeDeviceInfo: reg.activeDeviceInfo,
      });
      if (body.rememberDevice !== false) {
        attachTrustedCookie(res, resolved.admissionNo, resolved.isBoss, reg.deviceId);
      }
      return res;
    }

    if (action === 'CHECK_MAGIC') {
      const challenge = decodeSignedToken<{
        adm?: string;
        isBoss?: boolean;
        attemptId?: string;
        replaceDeviceId?: string;
        exp?: number;
      }>(body.challengeToken);
      if (!challenge || !challenge.adm || !challenge.attemptId || !challenge.exp || Date.now() > challenge.exp) {
        return NextResponse.json({ ok: false, verified: false });
      }
      const confirmed = await kvCheckMagicConfirmed(challenge.attemptId);
      if (!confirmed) {
        return NextResponse.json({ ok: true, verified: false });
      }
      const resolved = resolveStudentByAdmissionInput(challenge.isBoss ? `${getBossPrefix()}2026b01010274` : challenge.adm);
      if (!resolved) {
        return NextResponse.json({ ok: false, verified: false });
      }
      const reg = await registerVerifiedDeviceSlot({
        admissionNo: resolved.admissionNo,
        ua,
        replaceDeviceId: challenge.replaceDeviceId || undefined,
      });
      const res = NextResponse.json({
        ok: true,
        verified: true,
        user: resolved.user,
        isBoss: resolved.isBoss,
        activeDevices: reg.activeDevices,
        activeDeviceInfo: reg.activeDeviceInfo,
      });
      if (body.rememberDevice !== false) {
        attachTrustedCookie(res, resolved.admissionNo, resolved.isBoss, reg.deviceId);
      }
      return res;
    }

    return NextResponse.json({ ok: false, error: 'Unknown auth action' }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Auth service error' },
      { status: 500 }
    );
  }
}
