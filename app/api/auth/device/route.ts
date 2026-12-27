import { NextRequest, NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { sendSmtpMail } from '@/lib/smtpMailer';
import { CSE2_ROSTER, CSE8_ROSTER, type RosterEntry, type StudentUser } from '@/lib/studentRosters';

const TRUST_COOKIE_NAME = 'ika_trusted_device_v1';
const TRUST_MAX_AGE_SEC = 60 * 60 * 24 * 90; // 90 days
const CHALLENGE_TTL_MS = 1000 * 60 * 10; // 10 minutes

function getSecretKey(): Buffer {
  const raw =
    process.env.AUTH_DEVICE_SECRET ||
    process.env.VAPID_PRIVATE_KEY ||
    process.env.GEMINI_API_KEY ||
    'ika-world-abes-local-dev-secret-v1';
  return crypto.createHash('sha256').update(raw).digest();
}

function signHmac(payloadB64: string): string {
  return crypto.createHmac('sha256', getSecretKey()).update(payloadB64).digest('base64url');
}

function encodeSignedToken(data: Record<string, unknown>): string {
  const payload = Buffer.from(JSON.stringify(data), 'utf8').toString('base64url');
  const sig = signHmac(payload);
  return `${payload}.${sig}`;
}

function decodeSignedToken<T extends Record<string, unknown>>(token: string | undefined | null): T | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  if (!payload || !sig) return null;
  const expected = signHmac(payload);
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    return JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as T;
  } catch {
    return null;
  }
}

export interface ResolvedRosterStudent {
  admissionNo: string;
  entry: RosterEntry;
  section: 'CSE-2' | 'CSE-8';
  isBoss: boolean;
  derivedEmail: string;
  user: StudentUser;
}

function buildCollegeEmail(entry: RosterEntry, admissionNo: string): string {
  const firstToken = entry.name
    .trim()
    .split(/\s+/)[0]
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
  // ABES email format: firstname.<shortAdmNo>@abes.ac.in (e.g. 2026B01010274 -> 26b01010274)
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

function resolveStudentByAdmissionInput(rawInput: string): ResolvedRosterStudent | null {
  const raw = rawInput.trim().toLowerCase();
  if (!raw) return null;

  // Secret Boss shortcut prefix stays private while verifying against Akshit's official mail when SMTP is active
  const isBossSecret = raw.startsWith('1402akshit') || raw === '1402@274';
  if (isBossSecret) {
    const admNo = '2026B01010274';
    const entry = CSE2_ROSTER[admNo] || {
      rollNo: 56,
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
  }

  // Strip optional @abes.ac.in or accidental whitespace/dashes if user typed only digits or full adm no
  const core = raw.split('@')[0];
  const candidateAdm = core.includes('.') ? core.split('.').pop() || core : core;
  const cleanAdm = candidateAdm.replace(/[^0-9a-z]/gi, '').toLowerCase();
  if (cleanAdm.length < 4) return null;

  const digitsList = cleanAdm.match(/\d{4,}/g) || [];
  const digits = digitsList.sort((a, b) => b.length - a.length)[0] || cleanAdm;

  let foundAdmNo = '';
  let foundEntry: RosterEntry | null = null;
  let detectedSection: 'CSE-2' | 'CSE-8' = 'CSE-2';

  const scanRoster = (roster: Record<string, RosterEntry>, section: 'CSE-2' | 'CSE-8') => {
    // 1. Exact / leading-20 normalized match first
    for (const [admNo, entry] of Object.entries(roster)) {
      const fullLower = admNo.toLowerCase();
      const shortLower = fullLower.replace(/^20(?=\d{2}[a-z])/i, '');
      if (cleanAdm === fullLower || cleanAdm === shortLower) {
        foundAdmNo = admNo;
        foundEntry = entry;
        detectedSection = section;
        return true;
      }
    }
    // 2. Suffix / unique digits match
    for (const [admNo, entry] of Object.entries(roster)) {
      const fullLower = admNo.toLowerCase();
      if (fullLower.endsWith(cleanAdm) || (digits.length >= 4 && fullLower.endsWith(digits))) {
        foundAdmNo = admNo;
        foundEntry = entry;
        detectedSection = section;
        return true;
      }
    }
    return false;
  };

  if (!scanRoster(CSE2_ROSTER, 'CSE-2')) {
    scanRoster(CSE8_ROSTER, 'CSE-8');
  }

  if (!foundEntry || !foundAdmNo) return null;
  const derivedEmail = buildCollegeEmail(foundEntry, foundAdmNo);
  const entry = foundEntry as RosterEntry;
  return {
    admissionNo: foundAdmNo,
    entry,
    section: detectedSection,
    isBoss: false,
    derivedEmail,
    user: {
      name: formatProperName(entry.name),
      email: derivedEmail,
      admissionNo: foundAdmNo,
      rollNo: entry.rollNo,
      section: detectedSection,
      group: entry.group,
      gender: entry.gender,
      residency: entry.residency,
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
  const subject = `Your verification code: ${params.otpCode} (ABES Campus Hub)`;
  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; background-color: #f8fafc; padding: 24px 12px; color: #0f172a;">
      <div style="max-width: 480px; margin: 0 auto; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 28px;">
        <p style="margin: 0 0 12px; font-size: 12px; font-weight: 700; letter-spacing: 0.06em; color: #475569; text-transform: uppercase;">ABES Campus Hub</p>
        <h2 style="margin: 0 0 10px; font-size: 19px; font-weight: 700; color: #0f172a;">Hi ${firstName}, verify your login</h2>
        <p style="margin: 0 0 18px; font-size: 14px; color: #334155; line-height: 1.55;">
          Enter the 6-digit verification code below for Admission No. <strong>${params.admissionNo}</strong>:
        </p>
        <div style="background-color: #f1f5f9; border: 1px solid #cbd5e1; border-radius: 10px; padding: 14px; text-align: center; margin: 0 0 20px;">
          <span style="font-size: 28px; font-weight: 800; letter-spacing: 6px; color: #0f172a; font-family: Consolas, Monaco, monospace;">${params.otpCode}</span>
        </div>
        <p style="margin: 0 0 16px; font-size: 14px; color: #334155; line-height: 1.55;">
          Or sign in directly from this link if you opened this email on your device:
        </p>
        <p style="margin: 0 0 22px;">
          <a href="${params.magicUrl}" style="display: inline-block; background-color: #0f172a; color: #ffffff; text-decoration: none; font-weight: 600; font-size: 14px; padding: 11px 22px; border-radius: 8px;">Sign in to Campus Hub</a>
        </p>
        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 18px 0;" />
        <p style="margin: 0; font-size: 12px; color: #64748b; line-height: 1.5;">
          This verification code is valid for 10 minutes. Once verified, this browser is remembered as a trusted device. If you did not request this code, you can safely ignore this message.
        </p>
      </div>
    </div>
  `;
  const text = `Hi ${firstName},\n\nYour ABES Campus Hub verification code for Admission No. ${params.admissionNo} is: ${params.otpCode}\n\nOr sign in directly using this link:\n${params.magicUrl}\n\nValid for 10 minutes. Once verified, your device stays remembered.`;

  // 1. Brevo HTTP API (300/day free)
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
          sender: { name: 'ABES Campus Hub', email: senderEmail },
          to: [{ email: params.toEmail, name: params.studentName }],
          subject,
          htmlContent: html,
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

  // 2. Resend HTTP API (100/day free)
  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (resendKey) {
    try {
      const fromEmail = (process.env.RESEND_FROM_EMAIL || 'ikA Campus Hub <onboarding@resend.dev>').trim();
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
          html,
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

  // 3. Zero-Dependency TLS SMTP (Gmail App Password ~500/day free or custom SMTP)
  const smtpUser = (process.env.GMAIL_USER || process.env.SMTP_USER || '').trim();
  const smtpPass = (process.env.GMAIL_APP_PASSWORD || process.env.SMTP_PASS || '').trim();
  if (smtpUser && smtpPass) {
    try {
      const smtpHost = (process.env.SMTP_HOST || 'smtp.gmail.com').trim();
      const smtpPort = Number(process.env.SMTP_PORT || 465);
      await sendSmtpMail({
        host: smtpHost,
        port: smtpPort,
        secure: smtpPort === 465,
        user: smtpUser,
        pass: smtpPass,
        from: `"ABES Campus Hub" <${smtpUser}>`,
        to: params.toEmail,
        subject,
        html,
        text,
      });
      return { ok: true, provider: 'smtp' };
    } catch (e) {
      return { ok: false, provider: 'smtp', error: e instanceof Error ? e.message : 'SMTP send failed' };
    }
  }

  return { ok: false, provider: 'none', error: 'No email transport configured' };
}

function attachTrustedCookie(res: NextResponse, admissionNo: string, isBoss: boolean): NextResponse {
  const token = encodeSignedToken({
    adm: admissionNo,
    isBoss,
    exp: Date.now() + TRUST_MAX_AGE_SEC * 1000,
  });
  res.cookies.set(TRUST_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: TRUST_MAX_AGE_SEC,
  });
  return res;
}

function readTrustedCookie(req: NextRequest): { adm: string; isBoss: boolean; exp: number } | null {
  const raw = req.cookies.get(TRUST_COOKIE_NAME)?.value;
  const decoded = decodeSignedToken<{ adm?: string; isBoss?: boolean; exp?: number }>(raw);
  if (!decoded || !decoded.adm || !decoded.exp || decoded.exp < Date.now()) return null;
  return {
    adm: String(decoded.adm).toUpperCase().trim(),
    isBoss: Boolean(decoded.isBoss),
    exp: decoded.exp,
  };
}

export async function GET(req: NextRequest) {
  const trusted = readTrustedCookie(req);
  if (!trusted) {
    return NextResponse.json({
      trusted: false,
      mailConfigured: isMailProviderConfigured(),
    });
  }
  const resolved = resolveStudentByAdmissionInput(trusted.isBoss ? '1402akshit' : trusted.adm);
  if (!resolved) {
    return NextResponse.json({ trusted: false, mailConfigured: isMailProviderConfigured() });
  }
  return NextResponse.json({
    trusted: true,
    mailConfigured: isMailProviderConfigured(),
    user: resolved.user,
    isBoss: resolved.isBoss,
  });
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
      forceVerifyNew?: boolean;
      rememberDevice?: boolean;
    };
    const action = String(body?.action || '').toUpperCase();

    if (action === 'FORGET_DEVICE') {
      const res = NextResponse.json({ ok: true });
      res.cookies.delete(TRUST_COOKIE_NAME);
      return res;
    }

    if (action === 'START_LOGIN') {
      const resolved = resolveStudentByAdmissionInput(String(body.admissionInput || ''));
      if (!resolved) {
        return NextResponse.json(
          {
            ok: false,
            error:
              'Admission number official roster (CSE-2 / CSE-8) mein nahi mila! Sahi Admission No. daalein (e.g. 2026B01010*** ya 26B01010***).',
          },
          { status: 400 }
        );
      }

      // Check if this browser ALREADY holds a signed Trusted-Device cookie for this exact student
      const trusted = readTrustedCookie(req);
      if (
        !body.forceVerifyNew &&
        trusted &&
        trusted.adm === resolved.admissionNo.toUpperCase() &&
        trusted.isBoss === resolved.isBoss
      ) {
        const res = NextResponse.json({
          ok: true,
          status: 'trusted_auto_login',
          user: resolved.user,
          isBoss: resolved.isBoss,
        });
        // Slide cookie expiry forward smoothly
        if (body.rememberDevice !== false) {
          attachTrustedCookie(res, resolved.admissionNo, resolved.isBoss);
        }
        return res;
      }

      const mailConfigured = isMailProviderConfigured();
      // Keep Boss secret override usable if mail credentials haven't been added to Vercel yet
      if (!mailConfigured && resolved.isBoss) {
        const res = NextResponse.json({
          ok: true,
          status: 'trusted_auto_login',
          setupNotice: 'SMTP/Mail key not configured yet — Boss secret override allowed.',
          user: resolved.user,
          isBoss: true,
        });
        if (body.rememberDevice !== false) attachTrustedCookie(res, resolved.admissionNo, true);
        return res;
      }

      const otpCode = String(crypto.randomInt(100000, 999999));
      const attemptId = crypto.randomBytes(12).toString('hex');
      const exp = Date.now() + CHALLENGE_TTL_MS;
      const otpHash = crypto
        .createHmac('sha256', getSecretKey())
        .update(`${resolved.admissionNo}:${otpCode}:${attemptId}:${exp}`)
        .digest('hex');

      const challengeToken = encodeSignedToken({
        adm: resolved.admissionNo,
        isBoss: resolved.isBoss,
        attemptId,
        otpHash,
        exp,
      });
      const magicToken = encodeSignedToken({
        kind: 'magic',
        adm: resolved.admissionNo,
        isBoss: resolved.isBoss,
        attemptId,
        exp,
      });

      const origin = req.nextUrl.origin || 'https://ki-world.vercel.app';
      const magicUrl = `${origin}/?authMagic=${encodeURIComponent(magicToken)}`;

      if (!mailConfigured) {
        // In local dev without mail secrets, allow testing OTP + Magic flow directly via dev preview
        if (process.env.NODE_ENV !== 'production') {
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
              `College email (${maskEmailAddress(resolved.derivedEmail)}) par OTP bhejne ke liye server env mein GMAIL_USER + GMAIL_APP_PASSWORD ya BREVO_API_KEY set nahi hai. Admin se email sender configure karne ko bolein.`,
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

      return NextResponse.json({
        ok: true,
        status: 'otp_sent',
        mailConfigured: true,
        maskedEmail: maskEmailAddress(resolved.derivedEmail),
        admissionNo: resolved.admissionNo,
        studentName: resolved.user.name,
        challengeToken,
        attemptId,
        crossDevicePollEnabled: Boolean(getUpstashRestConfig()),
      });
    }

    if (action === 'VERIFY_OTP') {
      const challenge = decodeSignedToken<{
        adm?: string;
        isBoss?: boolean;
        attemptId?: string;
        otpHash?: string;
        exp?: number;
      }>(body.challengeToken);

      if (!challenge || !challenge.adm || !challenge.otpHash || !challenge.exp) {
        return NextResponse.json({ ok: false, error: 'Verification session invalid hai. Dubara code mangwayein.' }, { status: 400 });
      }
      if (Date.now() > challenge.exp) {
        return NextResponse.json({ ok: false, error: 'Code expire ho gaya hai (10 min limit). Dubara Send Code karein.' }, { status: 400 });
      }
      const submittedOtp = String(body.otp || '').replace(/\s+/g, '');
      if (!/^\d{6}$/.test(submittedOtp)) {
        return NextResponse.json({ ok: false, error: 'Valid 6-digit numeric code daalein.' }, { status: 400 });
      }

      const expectedHash = crypto
        .createHmac('sha256', getSecretKey())
        .update(`${challenge.adm}:${submittedOtp}:${challenge.attemptId}:${challenge.exp}`)
        .digest('hex');

      const a = Buffer.from(expectedHash, 'hex');
      const b = Buffer.from(challenge.otpHash, 'hex');
      if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
        return NextResponse.json({ ok: false, error: 'Galat 6-digit code! Apna college email check karke sahi OTP daalein.' }, { status: 401 });
      }

      const resolved = resolveStudentByAdmissionInput(challenge.isBoss ? '1402akshit' : challenge.adm);
      if (!resolved) {
        return NextResponse.json({ ok: false, error: 'Student roster entry nahi mili.' }, { status: 404 });
      }

      const res = NextResponse.json({
        ok: true,
        status: 'verified',
        user: resolved.user,
        isBoss: resolved.isBoss,
      });
      if (body.rememberDevice !== false) {
        attachTrustedCookie(res, resolved.admissionNo, resolved.isBoss);
      }
      return res;
    }

    if (action === 'VERIFY_MAGIC') {
      const magic = decodeSignedToken<{
        kind?: string;
        adm?: string;
        isBoss?: boolean;
        attemptId?: string;
        exp?: number;
      }>(body.magicToken);

      if (!magic || magic.kind !== 'magic' || !magic.adm || !magic.exp) {
        return NextResponse.json({ ok: false, error: 'Ye login link invalid hai. Portal par OTP se verify karein.' }, { status: 400 });
      }
      if (Date.now() > magic.exp) {
        return NextResponse.json({ ok: false, error: 'Ye Magic Link expire ho chuka hai (10 min limit). Portal par naya code bhejein.' }, { status: 400 });
      }

      const resolved = resolveStudentByAdmissionInput(magic.isBoss ? '1402akshit' : magic.adm);
      if (!resolved) {
        return NextResponse.json({ ok: false, error: 'Student roster record nahi mila.' }, { status: 404 });
      }

      if (magic.attemptId) {
        await kvSetMagicConfirmed(magic.attemptId);
      }

      const res = NextResponse.json({
        ok: true,
        status: 'verified',
        user: resolved.user,
        isBoss: resolved.isBoss,
      });
      if (body.rememberDevice !== false) {
        attachTrustedCookie(res, resolved.admissionNo, resolved.isBoss);
      }
      return res;
    }

    if (action === 'CHECK_MAGIC') {
      const challenge = decodeSignedToken<{
        adm?: string;
        isBoss?: boolean;
        attemptId?: string;
        exp?: number;
      }>(body.challengeToken);
      if (!challenge || !challenge.adm || !challenge.attemptId || !challenge.exp || Date.now() > challenge.exp) {
        return NextResponse.json({ ok: false, verified: false });
      }
      const confirmed = await kvCheckMagicConfirmed(challenge.attemptId);
      if (!confirmed) {
        return NextResponse.json({ ok: true, verified: false });
      }
      const resolved = resolveStudentByAdmissionInput(challenge.isBoss ? '1402akshit' : challenge.adm);
      if (!resolved) {
        return NextResponse.json({ ok: false, verified: false });
      }
      const res = NextResponse.json({
        ok: true,
        verified: true,
        user: resolved.user,
        isBoss: resolved.isBoss,
      });
      if (body.rememberDevice !== false) {
        attachTrustedCookie(res, resolved.admissionNo, resolved.isBoss);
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
