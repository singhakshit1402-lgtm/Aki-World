'use client';

import React, { useState, useEffect, useRef } from 'react';
import { subscribeDeviceForAnnouncements } from '@/lib/clientPush';
import {
  CSE2_ROSTER,
  CSE8_ROSTER,
  type StudentUser,
} from '@/lib/studentRosters';

export { CSE2_ROSTER, CSE8_ROSTER, type StudentUser };

interface OtpChallengeState {
  admissionNo: string;
  studentName: string;
  maskedEmail: string;
  challengeToken: string;
  attemptId: string;
  crossDevicePollEnabled: boolean;
  devPreviewOtp?: string;
  devMagicToken?: string;
}

export default function RegisterModal({
  onSuccess,
  initialError = '',
}: {
  onSuccess: (user: StudentUser) => void;
  initialError?: string;
}) {
  const [admissionInput, setAdmissionInput] = useState('');
  const [rememberDevice, setRememberDevice] = useState(true);
  const [forceVerifyNew, setForceVerifyNew] = useState(false);
  const [step, setStep] = useState<'admission' | 'otp'>('admission');
  const [otpInput, setOtpInput] = useState('');
  const [challenge, setChallenge] = useState<OtpChallengeState | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(initialError);
  const [infoNotice, setInfoNotice] = useState('');
  const [animationType, setAnimationType] = useState<'none' | 'popper' | 'boss'>('none');
  const [matchedUser, setMatchedUser] = useState<StudentUser | null>(null);
  const loginTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (initialError) setError(initialError);
  }, [initialError]);

  useEffect(() => {
    return () => {
      if (loginTimerRef.current !== null) {
        window.clearTimeout(loginTimerRef.current);
      }
    };
  }, []);

  const triggerVerifiedEntry = (detectedUser: StudentUser, isBossFlag: boolean) => {
    setMatchedUser(detectedUser);
    void subscribeDeviceForAnnouncements(detectedUser);
    setAnimationType(isBossFlag ? 'boss' : 'popper');
    if (loginTimerRef.current !== null) window.clearTimeout(loginTimerRef.current);
    loginTimerRef.current = window.setTimeout(() => {
      localStorage.setItem('campus_user', JSON.stringify(detectedUser));
      localStorage.removeItem('ika_manual_logout');
      onSuccess(detectedUser);
    }, 3400);
  };

  // Auto-complete login on this device if the user tapped the 1-Tap Magic Link in their college email (same or another device)
  useEffect(() => {
    if (step !== 'otp' || !challenge?.crossDevicePollEnabled || animationType !== 'none') return;
    let active = true;
    const pollStartedAt = Date.now();
    const interval = window.setInterval(async () => {
      if (!active || Date.now() - pollStartedAt > 120000) {
        window.clearInterval(interval);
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
        const data = (await res.json()) as { verified?: boolean; user?: StudentUser; isBoss?: boolean };
        if (active && data.verified && data.user) {
          window.clearInterval(interval);
          setInfoNotice('Email link verified! Logging you in...');
          triggerVerifiedEntry(data.user, Boolean(data.isBoss));
        }
      } catch {}
    }, 3000);

    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [step, challenge, animationType, rememberDevice]);

  const handleStartLogin = async (e?: React.FormEvent, overrideForceOtp?: boolean) => {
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
          forceVerifyNew: overrideForceOtp ?? forceVerifyNew,
          rememberDevice,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        status?: string;
        error?: string;
        user?: StudentUser;
        isBoss?: boolean;
        maskedEmail?: string;
        admissionNo?: string;
        studentName?: string;
        challengeToken?: string;
        attemptId?: string;
        crossDevicePollEnabled?: boolean;
        devPreviewOtp?: string;
        devMagicToken?: string;
      };

      if (!res.ok || !data.ok) {
        setError(data.error || 'Verification start nahi ho paaya. Dubara try karein.');
        return;
      }

      if (data.status === 'trusted_auto_login' && data.user) {
        setInfoNotice('Trusted device verified!');
        triggerVerifiedEntry(data.user, Boolean(data.isBoss));
        return;
      }

      if (data.status === 'otp_sent' && data.challengeToken && data.admissionNo) {
        setChallenge({
          admissionNo: data.admissionNo,
          studentName: data.studentName || 'Student',
          maskedEmail: data.maskedEmail || '***@abes.ac.in',
          challengeToken: data.challengeToken,
          attemptId: data.attemptId || '',
          crossDevicePollEnabled: Boolean(data.crossDevicePollEnabled),
          devPreviewOtp: data.devPreviewOtp,
          devMagicToken: data.devMagicToken,
        });
        setOtpInput('');
        setStep('otp');
        setInfoNotice(`Verification mail bhej di gayi hai: ${data.maskedEmail}`);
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
    if (!challenge || animationType !== 'none' || isSubmitting) return;
    const cleanOtp = otpInput.replace(/\D/g, '');
    if (cleanOtp.length !== 6) {
      setError('Email me aaya poora 6-digit OTP code daalein.');
      return;
    }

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
        error?: string;
      };
      if (!res.ok || !data.ok || !data.user) {
        setError(data.error || 'Galat code! Dobara check karke daalein.');
        return;
      }
      triggerVerifiedEntry(data.user, Boolean(data.isBoss));
    } catch {
      setError('Verify karte waqt network error aaya.');
    } finally {
      setIsSubmitting(false);
    }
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
      const data = (await res.json()) as { ok?: boolean; user?: StudentUser; isBoss?: boolean; error?: string };
      if (!res.ok || !data.ok || !data.user) {
        setError(data.error || 'Magic link verify failed');
        return;
      }
      triggerVerifiedEntry(data.user, Boolean(data.isBoss));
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
              Verified {matchedUser.section || 'CSE-2'} • {matchedUser.group} {matchedUser.section === 'CSE-8' ? '• Cyber Analysis' : '• Data Analytics'}
            </div>
            <h3 className="text-2xl md:text-3xl font-black bg-gradient-to-r from-red-400 via-white to-red-300 bg-clip-text text-transparent">
              Our Boss invites you! 🥳🚀
            </h3>
            <p className="text-sm text-gray-200 font-medium leading-relaxed">
              Swagat hai <strong className="text-white">{matchedUser.name}</strong> ({matchedUser.admissionNo})! Boss <strong className="text-red-500">ikA</strong> welcomes you to the official Section {matchedUser.section || 'CSE-2'} realm! ⚡
            </p>
          </div>
        </div>
      )}

      {/* ADMISSION-NO-ONLY TRUSTED DEVICE LOGIN BOX */}
      {animationType === 'none' && (
        <div className="glossy-panel relative w-full max-w-[min(100%,26rem)] p-6 sm:p-8 rounded-3xl border border-white/15 shadow-[0_24px_70px_rgba(0,0,0,0.8)] space-y-5 animate-in fade-in zoom-in-95 duration-200">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-zinc-900 via-black to-red-950 border border-red-500/45 flex items-center justify-center text-xl font-black text-red-400 shadow-lg">
              ikA
            </div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/[0.06] border border-white/10 text-[10px] font-semibold text-slate-300 uppercase tracking-widest">
              CSE-2 &amp; CSE-8 • Trusted Device Auth
            </div>
            <h2 className="text-2xl font-bold text-white tracking-tight">
              {step === 'admission' ? 'Sign in with Admission No.' : 'Verify Your Device'}
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              {step === 'admission' ? (
                <>
                  Poori email type karne ki zarurat nahi — sirf apna <strong className="text-white">Admission No.</strong> daalein!
                </>
              ) : (
                <>
                  Email bhej di gayi hai <strong className="text-emerald-300 font-mono">{challenge?.maskedEmail}</strong> par — link tap karein ya 6-digit code daalein.
                </>
              )}
            </p>
          </div>

          {step === 'admission' ? (
            <form onSubmit={(e) => void handleStartLogin(e)} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="abes-admission-input" className="text-xs font-semibold text-slate-200 flex items-center justify-between">
                  <span>Admission Number</span>
                  <span className="text-[10px] text-emerald-300/90 font-mono">Auto-Mail Verify</span>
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
                <p className="text-[10px] text-slate-400 pl-1">
                  Auto verifies via <span className="text-slate-300 font-mono">firstname.adm_no@abes.ac.in</span> • Trusted devices skip OTP next time
                </p>
              </div>

              <div className="flex flex-col gap-1.5 px-1 text-[11px] text-slate-300">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberDevice}
                    onChange={(e) => setRememberDevice(e.target.checked)}
                    className="accent-emerald-400 rounded cursor-pointer"
                  />
                  <span>Remember this device (dobara OTP na maange)</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer text-slate-400">
                  <input
                    type="checkbox"
                    checked={forceVerifyNew}
                    onChange={(e) => setForceVerifyNew(e.target.checked)}
                    className="accent-amber-400 rounded cursor-pointer"
                  />
                  <span>Force new email verification code on this device</span>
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
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="p-3 rounded-2xl bg-emerald-950/35 border border-emerald-400/30 text-[11px] text-emerald-100 space-y-1">
                <div className="font-bold flex items-center justify-between gap-2">
                  <span>📩 {challenge?.studentName}</span>
                  <span className="font-mono text-[10px] text-emerald-300">{challenge?.admissionNo}</span>
                </div>
                <p className="text-slate-300 leading-snug">
                  Apni <span className="font-mono text-white">{challenge?.maskedEmail}</span> mail par aaye{' '}
                  <strong className="text-white">Magic Link</strong> par tap karo ya neeche{' '}
                  <strong className="text-emerald-300">6-digit code</strong> daalo:
                </p>
                {challenge?.crossDevicePollEnabled && (
                  <p className="text-[10px] font-mono text-cyan-300 flex items-center gap-1.5 pt-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
                    Auto-waiting for email Magic Link tap...
                  </p>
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

              <div className="space-y-1.5">
                <label htmlFor="abes-otp-input" className="text-xs font-semibold text-slate-200 flex items-center justify-between">
                  <span>6-Digit Verification Code</span>
                  <span className="text-[10px] text-slate-400 font-mono">Valid 10 min</span>
                </label>
                <input
                  id="abes-otp-input"
                  data-testid="otp-code-input"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  required
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="• • • • • •"
                  className="w-full bg-black/55 border border-white/20 rounded-2xl px-4 py-3 text-center text-white placeholder-slate-500 outline-none focus:border-emerald-400/60 transition shadow-inner font-mono text-xl font-bold tracking-[0.35em]"
                />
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
                  onClick={() => void handleStartLogin(undefined, true)}
                  className="text-emerald-300 hover:text-emerald-200 font-semibold cursor-pointer disabled:opacity-50"
                >
                  Resend Link / Code
                </button>
              </div>
            </form>
          )}

          <div className="text-center pt-2 border-t border-white/[0.08] flex items-center justify-between text-[10px] text-slate-400 font-mono">
            <span>ABES ENGINEERING COLLEGE</span>
            <span>CSE-2 • CSE-8</span>
          </div>
        </div>
      )}
    </div>
  );
}
