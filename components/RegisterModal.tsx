'use client';

import React, { useState, useEffect, useRef } from 'react';
import { subscribeDeviceForAnnouncements } from '@/lib/clientPush';
import {
  CSE2_ROSTER,
  CSE8_ROSTER,
  type RosterEntry,
  type StudentUser,
} from '@/lib/studentRosters';

export { CSE2_ROSTER, CSE8_ROSTER, type StudentUser };

function doesEmailNameMatchRosterName(emailNameStr: string, rosterNameStr: string): boolean {
  const emailTokens = emailNameStr.toLowerCase().split(/[^a-z]+/).filter((t) => t.length >= 2);
  const rosterTokens = rosterNameStr.toLowerCase().split(/[^a-z]+/).filter((t) => t.length >= 2);

  if (emailTokens.length === 0 || rosterTokens.length === 0) return false;

  const primaryEmailName = emailTokens[0];
  const primaryRosterFirst = rosterTokens[0];

  const firstNameMatches =
    primaryEmailName === primaryRosterFirst ||
    (primaryEmailName.length >= 3 && primaryRosterFirst.startsWith(primaryEmailName)) ||
    (primaryRosterFirst.length >= 3 && primaryEmailName.startsWith(primaryRosterFirst));

  const allTokensBelong = emailTokens.every((eToken) =>
    rosterTokens.some(
      (rToken) =>
        rToken === eToken ||
        (eToken.length >= 3 && rToken.startsWith(eToken)) ||
        (rToken.length >= 3 && eToken.startsWith(rToken))
    )
  );

  return firstNameMatches && allTokensBelong;
}

function parseEmailParts(cleanEmail: string): { isBoss: boolean; namePart: string; admPart: string } {
  if (cleanEmail.startsWith('1402akshit')) {
    return { isBoss: true, namePart: 'akshit', admPart: '2026b01010274' };
  }
  const prefix = cleanEmail.split('@')[0];

  // Pattern: name.admNo or name.mid.admNo
  const dotSplit = prefix.split('.');
  if (dotSplit.length >= 2) {
    const lastPart = dotSplit[dotSplit.length - 1];
    if (/\d{4,}/.test(lastPart)) {
      const namePart = dotSplit.slice(0, -1).join('.');
      return { isBoss: false, namePart, admPart: lastPart };
    }
  }

  // Fallback regex: name followed by admission number
  const match = prefix.match(/^([a-z\s._-]+?)[._-]?((?:20)?26[a-z]?\d{6,8}|\d{7,8})$/i);
  if (match) {
    return { isBoss: false, namePart: match[1], admPart: match[2] };
  }

  return { isBoss: false, namePart: '', admPart: '' };
}

export default function RegisterModal({ onSuccess }: { onSuccess: (user: StudentUser) => void }) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [animationType, setAnimationType] = useState<'none' | 'popper' | 'boss'>('none');
  const [matchedUser, setMatchedUser] = useState<StudentUser | null>(null);
  const loginTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (loginTimerRef.current !== null) {
        window.clearTimeout(loginTimerRef.current);
      }
    };
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (animationType !== 'none') return;
    setError('');

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail.endsWith('@abes.ac.in')) {
      setError('Please apna official college email ID daalo (e.g. firstname.26b01010***@abes.ac.in)!');
      return;
    }

    const { isBoss, namePart, admPart } = parseEmailParts(cleanEmail);

    let foundAdmNo = '';
    let foundEntry: RosterEntry | null = null;
    let detectedSection: 'CSE-2' | 'CSE-8' = 'CSE-2';

    if (isBoss) {
      foundAdmNo = '2026B01010274';
      foundEntry = CSE2_ROSTER[foundAdmNo] || { rollNo: 7, name: 'AKSHIT SINGH', group: 'G1', gender: 'M', residency: 'Day Scholar' };
      detectedSection = 'CSE-2';
    } else {
      if (!namePart || !admPart) {
        setError('Email format invalid! Format must be: firstname.admissionNo@abes.ac.in (e.g. akshit.26b01010274@abes.ac.in)');
        return;
      }

      const cleanAdm = admPart.replace(/[^0-9a-z]/gi, '').toLowerCase();
      const digitsList = cleanAdm.match(/\d{4,}/g) || [];
      const digits = digitsList.sort((a, b) => b.length - a.length)[0] || cleanAdm;

      // 1. Search Section CSE-2
      for (const [admNo, entry] of Object.entries(CSE2_ROSTER)) {
        const kClean = admNo.toLowerCase();
        if (kClean.includes(cleanAdm) || kClean.endsWith(cleanAdm) || (digits.length >= 4 && (kClean.endsWith(digits) || kClean.includes(digits)))) {
          foundAdmNo = admNo;
          foundEntry = entry;
          detectedSection = 'CSE-2';
          break;
        }
      }

      // 2. Search Section CSE-8
      if (!foundEntry) {
        for (const [admNo, entry] of Object.entries(CSE8_ROSTER)) {
          const kClean = admNo.toLowerCase();
          if (kClean.includes(cleanAdm) || kClean.endsWith(cleanAdm) || (digits.length >= 4 && (kClean.endsWith(digits) || kClean.includes(digits)))) {
            foundAdmNo = admNo;
            foundEntry = entry;
            detectedSection = 'CSE-8';
            break;
          }
        }
      }

      if (!foundEntry || !foundAdmNo) {
        setError(`Admission number "${admPart}" kisi bhi official student roster me nahi mila! Kripya admission number check karein.`);
        return;
      }

      // STRICT DUAL VERIFICATION: Check that the name in the email matches the student registered with this admission number!
      const nameMatches = doesEmailNameMatchRosterName(namePart, foundEntry.name);
      if (!nameMatches) {
        setError(`Invalid Credentials! Email me diya gaya name "${namePart}" iss admission number (${foundAdmNo}) ke registered student (${foundEntry.name}) se match nahi karta.`);
        return;
      }
    }

    const formattedName = foundEntry.name
      .split(' ')
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
      .join(' ');

    const detectedUser: StudentUser = {
      name: formattedName,
      email: cleanEmail,
      admissionNo: foundAdmNo,
      rollNo: foundEntry.rollNo,
      section: detectedSection,
      group: foundEntry.group,
      gender: foundEntry.gender,
      residency: foundEntry.residency,
    };

    setMatchedUser(detectedUser);

    // Use the Login button click gesture to request device notification permission & subscribe to Web Push
    void subscribeDeviceForAnnouncements(detectedUser);

    if (foundAdmNo === '2026B01010274') {
      setAnimationType('boss');
    } else {
      setAnimationType('popper');
    }

    loginTimerRef.current = window.setTimeout(() => {
      localStorage.setItem('campus_user', JSON.stringify(detectedUser));
      onSuccess(detectedUser);
    }, 3400);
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
              Pranaam <strong className="text-white">Boss Akshit Singh</strong>! Every neural circuit and database of this realm bows to your command. Welcome home, Supreme Architect! 🍎🔥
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

      {/* EMAIL-ONLY LOGIN BOX WITH CLEAN ikA EMBLEM */}
      {animationType === 'none' && (
        <div className="glossy-panel relative w-full max-w-[min(100%,26rem)] p-6 sm:p-8 rounded-3xl border border-white/15 shadow-[0_24px_70px_rgba(0,0,0,0.8)] space-y-6 animate-in fade-in zoom-in-95 duration-200">
          <div className="text-center space-y-2.5">
            {/* SLEEK ikA LOGO */}
            <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-zinc-900 via-black to-red-950 border border-red-500/45 flex items-center justify-center text-xl font-black text-red-400 shadow-lg">
              ikA
            </div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/[0.06] border border-white/10 text-[10px] font-semibold text-slate-300 uppercase tracking-widest">
              CSE-2 &amp; CSE-8 • Auto Login
            </div>
            <h2 className="text-2xl font-bold text-white tracking-tight">Sign in to Campus Hub</h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              Enter your official <strong className="text-white">@abes.ac.in</strong> email ID — your Section, Name &amp; Lab Group load automatically.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="abes-email-input" className="text-xs font-semibold text-slate-200 flex items-center justify-between">
                <span>College Email ID</span>
                <span className="text-[10px] text-slate-400 font-mono">@abes.ac.in</span>
              </label>
              <input
                id="abes-email-input"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="firstname.26b01010***@abes.ac.in"
                className="w-full bg-black/50 border border-white/15 rounded-2xl px-4 py-3 text-white placeholder-slate-500 outline-none focus:border-white/40 transition shadow-inner font-mono text-xs"
              />
              <p className="text-[10px] text-slate-400 pl-1">
                Example: <span className="text-slate-300 font-mono">firstname.26b01010***@abes.ac.in</span>
              </p>
            </div>

            {error && (
              <div className="p-3.5 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs leading-relaxed">
                ⚠️ {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-red-700 to-rose-600 hover:from-red-600 hover:to-rose-500 text-white border border-red-400/30 font-bold text-sm shadow-lg transition transform active:scale-[0.99] cursor-pointer"
            >
              Continue to Portal →
            </button>
          </form>

          <div className="text-center pt-2 border-t border-white/[0.08] flex items-center justify-between text-[10px] text-slate-400 font-mono">
            <span>ABES ENGINEERING COLLEGE</span>
            <span>CSE-2 • CSE-8</span>
          </div>
        </div>
      )}
    </div>
  );
}