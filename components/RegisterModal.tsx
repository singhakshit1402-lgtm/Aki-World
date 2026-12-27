'use client';

import React, { useState, useEffect, useRef } from 'react';
import { subscribeDeviceForAnnouncements } from '@/lib/clientPush';
import {
  CSE2_ROSTER,
  CSE8_ROSTER,
  CSE12_ROSTER,
  type StudentUser,
} from '@/lib/studentRosters';

export { CSE2_ROSTER, CSE8_ROSTER, CSE12_ROSTER, type StudentUser };

interface DeviceSummaryItem {
  deviceId: string;
  deviceNumber?: number;
  totalDevices?: number;
  label: string;
  lastLoginAt: number;
  lastLoginIst: string;
}

function persistClientDeviceInfo(info?: DeviceSummaryItem | null, silentSession = false) {
  if (typeof window === 'undefined' || silentSession || !info?.deviceId) return;
  try {
    localStorage.setItem('ika_radar_device_id_v1', info.deviceId);
    localStorage.setItem('ika_active_device_info_v1', JSON.stringify(info));
  } catch {}
}

interface OtpChallengeState {
  admissionNo: string;
  studentName: string;
  maskedEmail: string;
  challengeToken: string;
  attemptId: string;
  crossDevicePollEnabled: boolean;
  activeDevices: DeviceSummaryItem[];
  devPreviewOtp?: string;
  devMagicToken?: string;
}

interface DeviceLimitState {
  admissionNo: string;
  studentName: string;
  maskedEmail: string;
  maxDevices: number;
  currentDeviceLabel: string;
  activeDevices: DeviceSummaryItem[];
}

export default function RegisterModal({
  onSuccess,
  initialError = '',
}: {
  onSuccess: (user: StudentUser, opts?: { silentSession?: boolean }) => void;
  initialError?: string;
}) {
  const [admissionInput, setAdmissionInput] = useState('');
  const [rememberDevice, setRememberDevice] = useState(true);
  const [step, setStep] = useState<'admission' | 'device_limit' | 'otp'>('admission');
  const [otpInput, setOtpInput] = useState('');
  const [challenge, setChallenge] = useState<OtpChallengeState | null>(null);
  const [limitInfo, setLimitInfo] = useState<DeviceLimitState | null>(null);
  const [selectedReplaceId, setSelectedReplaceId] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAutoTypingOtp, setIsAutoTypingOtp] = useState(false);
  const [error, setError] = useState(initialError);
  const [infoNotice, setInfoNotice] = useState('');
  const [animationType, setAnimationType] = useState<'none' | 'popper' | 'boss'>('none');
  const [matchedUser, setMatchedUser] = useState<StudentUser | null>(null);
  const loginTimerRef = useRef<number | null>(null);
  const autoTypeTimerRef = useRef<number | null>(null);
  const lastRejectedClipOtpRef = useRef<string>('');

  useEffect(() => {
    if (initialError) setError(initialError);
  }, [initialError]);

  useEffect(() => {
    return () => {
      if (loginTimerRef.current !== null) {
        window.clearTimeout(loginTimerRef.current);
      }
      if (autoTypeTimerRef.current !== null) {
        window.clearTimeout(autoTypeTimerRef.current);
      }
    };
  }, []);

  const triggerVerifiedEntry = (
    detectedUser: StudentUser,
    isBossFlag: boolean,
    silentSession = false,
    activeDeviceInfo?: DeviceSummaryItem | null
  ) => {
    persistClientDeviceInfo(activeDeviceInfo, silentSession);
    setMatchedUser(detectedUser);
    if (!silentSession) {
      void subscribeDeviceForAnnouncements(detectedUser);
    }
    setAnimationType(isBossFlag ? 'boss' : 'popper');
    if (loginTimerRef.current !== null) window.clearTimeout(loginTimerRef.current);
    loginTimerRef.current = window.setTimeout(() => {
      try {
        sessionStorage.setItem('campus_tab_user', JSON.stringify(detectedUser));
        if (silentSession) {
          sessionStorage.setItem('ika_silent_session', '1');
          localStorage.removeItem('campus_user');
        } else {
          sessionStorage.removeItem('ika_silent_session');
          localStorage.setItem('campus_user', JSON.stringify(detectedUser));
        }
        localStorage.removeItem('ika_manual_logout');
      } catch {}
      onSuccess(detectedUser, { silentSession });
    }, 3400);
  };

  // Same-device instant verification sync (BroadcastChannel + storage + permission-safe clipboard auto-type + fast CHECK_MAGIC)
  const verifyingOtpRef = useRef<boolean>(false);

  const submitOtpCode = React.useCallback(
    async (rawCode: string) => {
      if (!challenge || animationType !== 'none' || isSubmitting || verifyingOtpRef.current) return;
      const cleanOtp = rawCode.replace(/\D/g, '').slice(0, 6);
      if (cleanOtp.length !== 6) {
        setError('Email me aaya poora 6-digit OTP code daalein.');
        return;
      }

      verifyingOtpRef.current = true;
      setError('');
      setIsSubmitting(true);
      try {
        const res = await fetch('/api/auth/device', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'VERIFY_OTP',
            otp: cleanOtp,
            challengeToken: challenge.challengeToken,
            rememberDevice,
          }),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          user?: StudentUser;
          isBoss?: boolean;
          activeDeviceInfo?: DeviceSummaryItem | null;
          error?: string;
        };
        if (!res.ok || !data.ok || !data.user) {
          lastRejectedClipOtpRef.current = cleanOtp;
          setError(data.error || 'Galat code! Dobara check karke daalein.');
          return;
        }
        lastRejectedClipOtpRef.current = '';
        triggerVerifiedEntry(data.user, Boolean(data.isBoss), false, data.activeDeviceInfo || null);
      } catch {
        setError('Verify karte waqt network error aaya.');
      } finally {
        verifyingOtpRef.current = false;
        setIsSubmitting(false);
      }
    },
    [challenge, animationType, isSubmitting, rememberDevice]
  );

  const animateAutoTypeOtp = React.useCallback(
    (rawDigits: string) => {
      const cleanDigits = rawDigits.replace(/\D/g, '').slice(0, 6);
      if (cleanDigits.length !== 6 || !challenge || animationType !== 'none' || verifyingOtpRef.current) {
        return;
      }
      if (autoTypeTimerRef.current !== null) {
        window.clearTimeout(autoTypeTimerRef.current);
      }
      setError('');
      setInfoNotice('⚡ Code detected — Auto-typing OTP...');
      setIsAutoTypingOtp(true);
      let idx = 1;
      const stepType = () => {
        setOtpInput(cleanDigits.slice(0, idx));
        if (idx < 6) {
          idx += 1;
          autoTypeTimerRef.current = window.setTimeout(stepType, 32);
        } else {
          autoTypeTimerRef.current = window.setTimeout(() => {
            setIsAutoTypingOtp(false);
            void submitOtpCode(cleanDigits);
          }, 90);
        }
      };
      stepType();
    },
    [challenge, animationType, submitOtpCode]
  );

  const tryClipboardAutoOtp = React.useCallback(
    async (fromUserTap: boolean) => {
      if (step !== 'otp' || !challenge || animationType !== 'none' || verifyingOtpRef.current) return;
      if (typeof navigator === 'undefined' || !navigator.clipboard?.readText) return;
      try {
        if (!fromUserTap && navigator.permissions?.query) {
          const perm = await navigator.permissions.query({ name: 'clipboard-read' as PermissionName });
          if (perm.state !== 'granted') return;
        } else if (!fromUserTap) {
          return;
        }
        const clipText = (await navigator.clipboard.readText()).trim();
        const m = clipText.match(/(?:^|\D)(\d{6})(?:\D|$)/);
        if (m?.[1]) {
          if (!fromUserTap && m[1] === lastRejectedClipOtpRef.current) {
            return;
          }
          animateAutoTypeOtp(m[1]);
        } else if (fromUserTap) {
          setError('Clipboard me 6-digit OTP code nahi mila — mail me se code copy karke tap karein.');
        }
      } catch {
        if (fromUserTap) {
          setError('Browser ne clipboard read allow nahi kiya — mail me se code copy karke seedha Ctrl+V / paste karein.');
        }
      }
    },
    [step, challenge, animationType, animateAutoTypeOtp]
  );

  useEffect(() => {
    if (step !== 'otp' || !challenge || animationType !== 'none') return;
    let active = true;

    const onReturnFocus = () => {
      if (!document.hidden) {
        void tryClipboardAutoOtp(false);
      }
    };
    const onGlobalPaste = (e: ClipboardEvent) => {
      const pasted = e.clipboardData?.getData('text') || '';
      const m = pasted.match(/(?:^|\D)(\d{6})(?:\D|$)/);
      if (m?.[1]) {
        e.preventDefault();
        animateAutoTypeOtp(m[1]);
      }
    };
    window.addEventListener('focus', onReturnFocus);
    window.addEventListener('paste', onGlobalPaste);
    document.addEventListener('visibilitychange', onReturnFocus);

    let bc: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        bc = new BroadcastChannel('ika_auth_channel_v1');
        bc.onmessage = (ev) => {
          const msg = ev.data as {
            type?: string;
            user?: StudentUser;
            isBoss?: boolean;
            activeDeviceInfo?: DeviceSummaryItem | null;
          } | null;
          if (active && msg?.type === 'AUTH_MAGIC_OK' && msg.user) {
            setInfoNotice('Verified! Logging you in...');
            triggerVerifiedEntry(msg.user, Boolean(msg.isBoss), false, msg.activeDeviceInfo || null);
          }
        };
      } catch {}
    }

    let interval: number | null = null;
    if (challenge.crossDevicePollEnabled) {
      const pollStartedAt = Date.now();
      interval = window.setInterval(async () => {
        if (!active || Date.now() - pollStartedAt > 120000) {
          if (interval !== null) window.clearInterval(interval);
          return;
        }
        try {
          const res = await fetch('/api/auth/device', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              action: 'CHECK_MAGIC',
              challengeToken: challenge.challengeToken,
              rememberDevice,
            }),
          });
          if (!res.ok) return;
          const data = (await res.json()) as {
            verified?: boolean;
            user?: StudentUser;
            isBoss?: boolean;
            activeDeviceInfo?: DeviceSummaryItem | null;
          };
          if (active && data.verified && data.user) {
            if (interval !== null) window.clearInterval(interval);
            setInfoNotice('Verified! Logging you in...');
            triggerVerifiedEntry(data.user, Boolean(data.isBoss), false, data.activeDeviceInfo || null);
          }
        } catch {}
      }, 2000);
    }

    return () => {
      active = false;
      window.removeEventListener('focus', onReturnFocus);
      window.removeEventListener('paste', onGlobalPaste);
      document.removeEventListener('visibilitychange', onReturnFocus);
      if (bc) bc.close();
      if (interval !== null) window.clearInterval(interval);
    };
  }, [step, challenge, animationType, rememberDevice, tryClipboardAutoOtp, animateAutoTypeOtp]);

  const handleStartLogin = async (
    e?: React.FormEvent,
    opts?: { forceOtp?: boolean; replaceDeviceId?: string }
  ) => {
    if (e) e.preventDefault();
    if (animationType !== 'none' || isSubmitting) return;
    const trimmed = admissionInput.trim();
    if (!trimmed) {
      setError('Apna Admission No. daalein (e.g. 2026B01010*** ya 26B01010***).');
      return;
    }

    setError('');
    setInfoNotice('');
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/auth/device', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'START_LOGIN',
          admissionInput: trimmed,
          forceVerifyNew: Boolean(opts?.forceOtp),
          replaceDeviceId: opts?.replaceDeviceId || undefined,
          rememberDevice,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        status?: string;
        error?: string;
        user?: StudentUser;
        isBoss?: boolean;
        silentSession?: boolean;
        maskedEmail?: string;
        admissionNo?: string;
        studentName?: string;
        challengeToken?: string;
        attemptId?: string;
        maxDevices?: number;
        currentDeviceLabel?: string;
        activeDevices?: DeviceSummaryItem[];
        activeDeviceInfo?: DeviceSummaryItem | null;
        crossDevicePollEnabled?: boolean;
        devPreviewOtp?: string;
        devMagicToken?: string;
      };

      if (data.status === 'device_limit_reached' && Array.isArray(data.activeDevices)) {
        const sortedOldestLast = [...data.activeDevices];
        setLimitInfo({
          admissionNo: data.admissionNo || trimmed,
          studentName: data.studentName || 'Student',
          maskedEmail: data.maskedEmail || '***@abes.ac.in',
          maxDevices: data.maxDevices || 2,
          currentDeviceLabel: data.currentDeviceLabel || 'This Device',
          activeDevices: sortedOldestLast,
        });
        setSelectedReplaceId(
          sortedOldestLast[sortedOldestLast.length - 1]?.deviceId || sortedOldestLast[0]?.deviceId || ''
        );
        setStep('device_limit');
        if (data.error) setError(data.error);
        return;
      }

      if (!res.ok || !data.ok) {
        setError(data.error || 'Verification start nahi ho paaya. Dubara try karein.');
        return;
      }

      if (data.status === 'trusted_auto_login' && data.user) {
        setInfoNotice('Device verified!');
        triggerVerifiedEntry(
          data.user,
          Boolean(data.isBoss),
          Boolean(data.silentSession),
          data.activeDeviceInfo || null
        );
        return;
      }

      if (data.status === 'otp_sent' && data.challengeToken && data.admissionNo) {
        lastRejectedClipOtpRef.current = '';
        setIsAutoTypingOtp(false);
        setChallenge({
          admissionNo: data.admissionNo,
          studentName: data.studentName || 'Student',
          maskedEmail: data.maskedEmail || '***@abes.ac.in',
          challengeToken: data.challengeToken,
          attemptId: data.attemptId || '',
          crossDevicePollEnabled: Boolean(data.crossDevicePollEnabled),
          activeDevices: Array.isArray(data.activeDevices) ? data.activeDevices : [],
          devPreviewOtp: data.devPreviewOtp,
          devMagicToken: data.devMagicToken,
        });
        setOtpInput('');
        setStep('otp');
        setInfoNotice(`Verification code bheja gaya: ${data.maskedEmail}`);
        return;
      }

      setError(data.error || 'Unexpected login response.');
    } catch {
      setError('Network error — internet connection check karke dubara try karein.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitOtpCode(otpInput);
  };

  const handleDevMagicClick = async () => {
    if (!challenge?.devMagicToken || isSubmitting) return;
    setError('');
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/auth/device', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'VERIFY_MAGIC',
          magicToken: challenge.devMagicToken,
          rememberDevice,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        user?: StudentUser;
        isBoss?: boolean;
        activeDeviceInfo?: DeviceSummaryItem | null;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.user) {
        setError(data.error || 'Verification failed');
        return;
      }
      triggerVerifiedEntry(data.user, Boolean(data.isBoss), false, data.activeDeviceInfo || null);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 overflow-hidden select-none">

      {/* 👑 SUPREME ARCHITECT BOSS ikA AWAKENING */}
      {animationType === 'boss' && matchedUser && (
        <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden flex items-center justify-center bg-black/95">
          {Array.from({ length: 42 }).map((_, i) => (
            <div
              key={i}
              className="absolute text-2xl md:text-4xl animate-pulse"
              style={{
                top: `${(i * 17) % 92}%`,
                left: `${(i * 23) % 96}%`,
                animationDuration: `${0.9 + (i % 4) * 0.3}s`,
                opacity: 0.9,
              }}
            >
              {['👑', '⚡', '🩸', '🍎', '🔥', '💀', '🕸️'][i % 7]}
            </div>
          ))}
          <div className="relative z-10 p-8 md:p-10 rounded-3xl bg-gradient-to-br from-black via-zinc-950 to-red-950 border-2 border-red-600 shadow-[0_0_90px_rgba(220,38,38,0.75)] text-center space-y-4 max-w-md mx-4 animate-in zoom-in-75 duration-300">
            <div className="w-20 h-20 mx-auto rounded-2xl bg-black border-2 border-red-600 flex items-center justify-center text-3xl font-black text-red-500 shadow-[0_0_30px_rgba(220,38,38,0.8)]">
              ikA
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-600/20 border border-red-500/50 text-red-300 text-xs font-bold uppercase tracking-widest">
              Sovereign Override • Supreme Creator
            </div>
            <h3 className="text-2xl md:text-3xl font-black text-white leading-tight">
              ALL HAIL BOSS ikA! 👑⚡
            </h3>
            <p className="text-sm text-red-200 font-medium leading-relaxed">
              Pranaam <strong className="text-white">Supreme Boss ikA</strong>! Every neural circuit and database of this realm bows to your command. Welcome home, Supreme Architect! 🍎🔥
            </p>
          </div>
        </div>
      )}

      {/* 🎉 PARTY POPPER FOR STUDENTS */}
      {animationType === 'popper' && matchedUser && (
        <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden flex items-center justify-center">
          {Array.from({ length: 40 }).map((_, i) => (
            <div
              key={i}
              className="absolute text-2xl md:text-4xl animate-bounce"
              style={{
                top: `${(i * 13) % 92}%`,
                left: `${(i * 19) % 96}%`,
                animationDuration: `${0.8 + (i % 4) * 0.3}s`,
                opacity: 0.9,
              }}
            >
              {['🎉', '🎊', '🥳', '✨', '⚡', '👑', '🔥'][i % 7]}
            </div>
          ))}
          <div className="relative z-10 p-8 md:p-10 rounded-3xl bg-gradient-to-br from-zinc-950 via-red-950/90 to-black border-2 border-red-500/50 shadow-[0_0_80px_rgba(220,38,38,0.5)] text-center space-y-4 max-w-md mx-4 animate-in zoom-in-75 duration-300">
            <div className="text-6xl animate-bounce">🎉👑🎊</div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/20 border border-red-400/40 text-red-300 text-xs font-bold uppercase tracking-widest">
              Verified {matchedUser.section || 'Student'} • {matchedUser.group}
            </div>
            <h3 className="text-2xl md:text-3xl font-black bg-gradient-to-r from-red-400 via-white to-red-300 bg-clip-text text-transparent">
              Our Boss invites you! 🥳🚀
            </h3>
            <p className="text-sm text-gray-200 font-medium leading-relaxed">
              Swagat hai <strong className="text-white">{matchedUser.name}</strong> ({matchedUser.admissionNo})! Boss <strong className="text-red-500">ikA</strong> welcomes you! ⚡
            </p>
          </div>
        </div>
      )}

      {/* CLEAN LOGIN BOX (ADMISSION NO -> MAX 2 DEVICES -> 6-DIGIT OTP) */}
      {animationType === 'none' && (
        <div className="glossy-panel relative w-full max-w-[min(100%,26rem)] p-6 sm:p-8 rounded-3xl border border-white/15 shadow-[0_24px_70px_rgba(0,0,0,0.8)] space-y-5 animate-in fade-in zoom-in-95 duration-200">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-zinc-900 via-black to-red-950 border border-red-500/45 flex items-center justify-center text-xl font-black text-red-400 shadow-lg">
              ikA
            </div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/[0.06] border border-white/10 text-[10px] font-semibold text-slate-300 uppercase tracking-widest">
              ABES Campus Hub • Student Access
            </div>
            <h2 className="text-2xl font-bold text-white tracking-tight">
              {step === 'admission'
                ? 'Sign in with Admission No.'
                : step === 'device_limit'
                ? '2 / 2 Devices Active'
                : 'Verify Your Device'}
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              {step === 'admission' ? (
                <>
                  Sirf apna <strong className="text-white">Admission No.</strong> daalein!
                </>
              ) : step === 'device_limit' ? (
                <>
                  Aapka account pehle se <strong className="text-amber-300">2 devices</strong> par login hai. Yahan login karne ke liye ek purana device replace karein:
                </>
              ) : (
                <>
                  Code bheja gaya hai <strong className="text-emerald-300 font-mono">{challenge?.maskedEmail}</strong> par — mail me aaya 6-digit code daalein.
                </>
              )}
            </p>
          </div>

          {step === 'admission' && (
            <form onSubmit={(e) => void handleStartLogin(e)} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="abes-admission-input" className="text-xs font-semibold text-slate-200 flex items-center justify-between">
                  <span>Admission Number</span>
                </label>
                <input
                  id="abes-admission-input"
                  data-testid="admission-login-input"
                  type="text"
                  required
                  autoComplete="username"
                  value={admissionInput}
                  onChange={(e) => setAdmissionInput(e.target.value)}
                  placeholder="2026B01010*** ya 26B01010***"
                  className="w-full bg-black/50 border border-white/15 rounded-2xl px-4 py-3 text-white placeholder-slate-500 outline-none focus:border-white/40 transition shadow-inner font-mono text-sm tracking-wide uppercase"
                />
              </div>

              <div className="flex flex-col gap-1.5 px-1 text-[11px] text-slate-300">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberDevice}
                    onChange={(e) => setRememberDevice(e.target.checked)}
                    className="accent-emerald-400 rounded cursor-pointer"
                  />
                  <span>Remember this device</span>
                </label>
              </div>

              {infoNotice && (
                <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-200 text-xs">
                  ✓ {infoNotice}
                </div>
              )}

              {error && (
                <div className="p-3.5 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs leading-relaxed">
                  ⚠️ {error}
                </div>
              )}

              <button
                type="submit"
                data-testid="admission-login-submit"
                disabled={isSubmitting}
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-red-700 to-rose-600 hover:from-red-600 hover:to-rose-500 disabled:opacity-60 text-white border border-red-400/30 font-bold text-sm shadow-lg transition transform active:scale-[0.99] cursor-pointer"
              >
                {isSubmitting ? 'Checking Device & Sending Mail...' : 'Continue to Portal →'}
              </button>
            </form>
          )}

          {step === 'device_limit' && limitInfo && (
            <div className="space-y-3.5">
              <div className="p-3 rounded-2xl bg-amber-950/35 border border-amber-400/35 text-[11px] text-amber-100 space-y-2">
                <div className="flex items-center justify-between font-bold">
                  <span>🔐 {limitInfo.studentName}</span>
                  <span className="font-mono text-[10px] text-amber-300">Max {limitInfo.maxDevices} Devices</span>
                </div>
                <p className="text-slate-300 leading-snug">
                  Yaad karein aapka pichhla login in devices par tha — jise sign out karke <strong className="text-white">{limitInfo.currentDeviceLabel}</strong> par aana hai uspe tap karein:
                </p>
                <div className="space-y-1.5 pt-0.5">
                  {limitInfo.activeDevices.map((dev, idx) => {
                    const picked = selectedReplaceId === dev.deviceId;
                    return (
                      <button
                        key={dev.deviceId}
                        type="button"
                        data-testid={`replace-device-option-${idx}`}
                        onClick={() => setSelectedReplaceId(dev.deviceId)}
                        className={`w-full text-left px-3 py-2.5 rounded-xl border transition cursor-pointer flex items-center justify-between gap-2 ${
                          picked
                            ? 'bg-red-950/55 border-red-400 text-white shadow'
                            : 'bg-black/45 border-white/10 text-slate-300 hover:border-white/25'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold truncate flex items-center gap-1.5">
                            <span className="px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/35 text-[9px] font-mono text-amber-200 shrink-0">
                              Device {dev.deviceNumber ?? idx + 1}/{dev.totalDevices ?? limitInfo.maxDevices}
                            </span>
                            <span className="truncate">{dev.label}</span>
                          </div>
                          <div className="text-[10px] font-mono text-amber-200/90 mt-0.5">
                            Last login: {dev.lastLoginIst}
                          </div>
                        </div>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                          picked ? 'bg-red-500 text-white' : 'bg-white/10 text-slate-400'
                        }`}>
                          {picked ? 'Replace ✓' : 'Select'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {error && (
                <div className="p-3 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs leading-relaxed">
                  ⚠️ {error}
                </div>
              )}

              <button
                type="button"
                data-testid="confirm-replace-device-btn"
                disabled={isSubmitting || !selectedReplaceId}
                onClick={() =>
                  void handleStartLogin(undefined, { replaceDeviceId: selectedReplaceId, forceOtp: true })
                }
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-600 to-rose-600 hover:from-amber-500 hover:to-rose-500 disabled:opacity-50 text-white font-bold text-sm shadow-lg transition cursor-pointer"
              >
                {isSubmitting ? 'Sending Verification OTP...' : 'Replace Selected Device & Send OTP →'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setStep('admission');
                  setLimitInfo(null);
                  setError('');
                }}
                className="w-full text-center text-[11px] text-slate-400 hover:text-white cursor-pointer"
              >
                ← Back
              </button>
            </div>
          )}

          {step === 'otp' && (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="p-3 rounded-2xl bg-emerald-950/35 border border-emerald-400/30 text-[11px] text-emerald-100 space-y-1.5">
                <div className="font-bold flex items-center justify-between gap-2">
                  <span>📩 {challenge?.studentName}</span>
                  <span className="font-mono text-[10px] text-emerald-300">{challenge?.admissionNo}</span>
                </div>
                <p className="text-slate-300 leading-snug">
                  Apni <span className="font-mono text-white">{challenge?.maskedEmail}</span> mail par aaya{' '}
                  <strong className="text-emerald-300">6-digit code</strong> neeche daalo:
                </p>
                {challenge && challenge.activeDevices.length > 0 && (
                  <div className="pt-1.5 border-t border-emerald-400/20 text-[10px] text-slate-300 space-y-0.5">
                    <div className="text-amber-300 font-semibold">🕒 Last Login History (Max 2 Devices):</div>
                    {challenge.activeDevices.map((d, dIdx) => (
                      <div key={d.deviceId} className="font-mono text-slate-200 truncate">
                        • Device {d.deviceNumber ?? dIdx + 1}: {d.label} ({d.lastLoginIst})
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {challenge?.devPreviewOtp && (
                <div className="p-2.5 rounded-xl bg-amber-950/40 border border-amber-400/40 text-[11px] font-mono text-amber-200 flex items-center justify-between gap-2">
                  <span>DEV OTP: <strong className="text-white">{challenge.devPreviewOtp}</strong></span>
                  {challenge.devMagicToken && (
                    <button
                      type="button"
                      onClick={() => void handleDevMagicClick()}
                      className="px-2 py-0.5 rounded bg-amber-400 text-black font-bold text-[10px] cursor-pointer"
                    >
                      Simulate Link Tap
                    </button>
                  )}
                </div>
              )}

              <div className="space-y-2">
                <label htmlFor="abes-otp-input" className="text-xs font-semibold text-slate-200 flex items-center justify-between gap-2">
                  <span>6-Digit Verification Code</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      data-testid="otp-paste-btn"
                      onClick={() => void tryClipboardAutoOtp(true)}
                      className="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/40 text-[10px] font-mono font-bold text-emerald-200 cursor-pointer transition shadow-sm"
                    >
                      ⚡ Auto-Type from Clipboard
                    </button>
                    <span className="text-[10px] text-slate-400 font-mono">10m</span>
                  </div>
                </label>

                <div className="grid grid-cols-6 gap-1.5 px-1" aria-hidden="true">
                  {Array.from({ length: 6 }).map((_, slotIdx) => {
                    const ch = otpInput[slotIdx] || '';
                    const isActiveSlot = otpInput.length === slotIdx || (otpInput.length === 6 && slotIdx === 5);
                    return (
                      <div
                        key={slotIdx}
                        className={`h-9 rounded-xl border flex items-center justify-center font-mono text-base font-extrabold transition-all duration-150 ${
                          ch
                            ? isAutoTypingOtp
                              ? 'bg-emerald-500/30 border-emerald-300 text-white scale-105 shadow-[0_0_12px_rgba(16,185,129,0.45)]'
                              : 'bg-emerald-500/20 border-emerald-400/60 text-emerald-100'
                            : isActiveSlot
                            ? 'bg-black/60 border-white/35 text-slate-500'
                            : 'bg-black/40 border-white/15 text-slate-600'
                        }`}
                      >
                        {ch || '•'}
                      </div>
                    );
                  })}
                </div>

                <input
                  id="abes-otp-input"
                  name="otp"
                  data-testid="otp-code-input"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  autoFocus
                  maxLength={6}
                  required
                  value={otpInput}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, '').slice(0, 6);
                    setIsAutoTypingOtp(false);
                    setOtpInput(digits);
                    if (digits.length === 6) {
                      void submitOtpCode(digits);
                    }
                  }}
                  placeholder="Type ya Ctrl+V paste 6-digit OTP"
                  className="w-full bg-black/55 border border-white/20 rounded-2xl px-4 py-2.5 text-center text-white placeholder-slate-500 outline-none focus:border-emerald-400/60 transition shadow-inner font-mono text-base font-bold tracking-[0.25em]"
                />
                <p className="text-[10px] text-slate-400 text-center leading-tight">
                  Mail copy karke yahan wapas aayein ya <strong className="text-emerald-300">Auto-Type</strong> tap karein — OS Autofill & same-device link auto-verify ON hai.
                </p>
              </div>

              {error && (
                <div className="p-3 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs leading-relaxed">
                  ⚠️ {error}
                </div>
              )}

              <button
                type="submit"
                data-testid="otp-verify-submit"
                disabled={isSubmitting || otpInput.length !== 6}
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-50 text-white border border-emerald-400/30 font-bold text-sm shadow-lg transition cursor-pointer"
              >
                {isSubmitting ? 'Verifying Code...' : 'Verify & Enter Portal →'}
              </button>

              <div className="flex items-center justify-between gap-2 text-[11px]">
                <button
                  type="button"
                  onClick={() => {
                    setStep('admission');
                    setChallenge(null);
                    setError('');
                    setInfoNotice('');
                  }}
                  className="text-slate-400 hover:text-white cursor-pointer"
                >
                  ← Change Admission No.
                </button>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => void handleStartLogin(undefined, { forceOtp: true, replaceDeviceId: selectedReplaceId || undefined })}
                  className="text-emerald-300 hover:text-emerald-200 font-semibold cursor-pointer disabled:opacity-50"
                >
                  Resend Code
                </button>
              </div>
            </form>
          )}

          <div className="text-center pt-2 border-t border-white/[0.08] flex items-center justify-center text-[10px] text-slate-400 font-mono">
            <span>ABES ENGINEERING COLLEGE • CAMPUS PORTAL</span>
          </div>
        </div>
      )}
    </div>
  );
}
