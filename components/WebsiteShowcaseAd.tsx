'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

export type AdTargetView =
  | 'home'
  | 'chat'
  | 'papers'
  | 'bunk_sgpa'
  | 'cabin'
  | 'playlists'
  | 'timetable'
  | 'assignments'
  | 'faculty'
  | 'canteen'
  | 'placement'
  | 'marketplace'
  | 'card_studio'
  | 'nuisance_cert';

export interface WebsiteShowcaseAdProps {
  userName?: string;
  totalStudents: number;
  solvedPapersCount: number;
  catalogSongsCount: number;
  sharedFilesCount: number;
  offlineDocsCount: number;
  offlineSongsCount: number;
  liveClassText?: string;
  onClose: () => void;
  onNavigate?: (view: AdTargetView) => void;
}

interface AdSceneSpec {
  id: string;
  badge: string;
  headline: string;
  subheadline: string;
  accentFrom: string;
  accentTo: string;
  glowHex: string;
  durationMs: number;
  highlights: Array<{ icon: string; title: string; detail: string }>;
  ctaLabel?: string;
  ctaView?: AdTargetView;
}

export default function WebsiteShowcaseAd({
  userName = 'Student',
  totalStudents,
  solvedPapersCount,
  catalogSongsCount,
  sharedFilesCount,
  offlineDocsCount,
  offlineSongsCount,
  liveClassText = 'Live Timetable & Class Radar Active',
  onClose,
  onNavigate,
}: WebsiteShowcaseAdProps) {
  const firstName = (userName.split(' ')[0] || 'Friend').trim();

  const scenes: AdSceneSpec[] = useMemo(
    () => [
      {
        id: 'hook',
        badge: '01 • THE ALL-IN-ONE SUPER PORTAL',
        headline: "WELCOME TO ikA's WORLD",
        subheadline: `Built for ${totalStudents} CSE-2 & CSE-8 classmates — academics, AI, music, campus map & offline mode inside one zero-ad portal.`,
        accentFrom: 'from-rose-500',
        accentTo: 'to-amber-400',
        glowHex: '#f43f5e',
        durationMs: 3800,
        highlights: [
          { icon: '⚡', title: `${totalStudents}+ Students Connected`, detail: 'Synced live across mobile & laptop' },
          { icon: '🚫', title: '100% Zero Ads Forever', detail: 'Instant PWA speed with custom sky themes' },
          { icon: '📴', title: 'True Offline Engine', detail: 'PDFs, notes & music even without internet' },
        ],
        ctaLabel: 'Explore Overview →',
        ctaView: 'home',
      },
      {
        id: 'academics-ai',
        badge: '02 • EXAM WEAPONRY & AI BRAIN',
        headline: `${solvedPapersCount} SOLVED PAPERS + AI SOLVER`,
        subheadline: 'Snap any handwritten note or tough numerical, upload a PDF, or ask in Hinglish—get step-by-step Gemini answers fast.',
        accentFrom: 'from-sky-400',
        accentTo: 'to-indigo-500',
        glowHex: '#38bdf8',
        durationMs: 4200,
        highlights: [
          { icon: '📄', title: `All ${solvedPapersCount} Subjects MT-1 & MT-2`, detail: 'Full solved keys, Maths derivations & AI solutions' },
          { icon: '🤖', title: 'Gemini Photo & PDF Solver', detail: 'Camera snap → Hinglish breakdown in seconds' },
          { icon: '📝', title: 'Assignments & Unit Solutions', detail: 'C++, BEE & lab prep one tap away' },
        ],
        ctaLabel: 'Open Solved Papers →',
        ctaView: 'papers',
      },
      {
        id: 'survival-vault',
        badge: '03 • SMART ATTENDANCE & VAULT',
        headline: 'BUNK SMART. TRACE EVERY CLASS.',
        subheadline: `${liveClassText} — plus 75% safe bunk math, SGPA predictor, 7 faculty dossiers, and priority-cached Shared Files.`,
        accentFrom: 'from-emerald-400',
        accentTo: 'to-teal-500',
        glowHex: '#34d399',
        durationMs: 4200,
        highlights: [
          { icon: '🛡️', title: '75% Safe Bunk + SGPA Lab', detail: 'Know exact bunks left & grade targets live' },
          { icon: '📂', title: `${sharedFilesCount > 0 ? `${sharedFilesCount} Shared` : `${offlineDocsCount}+ Core`} Files First`, detail: 'Uploaded files cached priority #1 for instant open' },
          { icon: '👩‍🏫', title: '7 Faculty Dossiers', detail: 'Profiles, teaching styles & survival guides' },
        ],
        ctaLabel: 'Open Bunk & SGPA →',
        ctaView: 'bunk_sgpa',
      },
      {
        id: 'cabin-nav',
        badge: '04 • 5-BLOCK INTERACTIVE MAP',
        headline: 'FIND ANY CABIN IN SECONDS',
        subheadline: 'Real-life 5-block campus layout (Aryabhatta, Bhabha, Raman, Kalpana Chawla, Ramanujan) + 6 real cabin photos.',
        accentFrom: 'from-amber-400',
        accentTo: 'to-orange-500',
        glowHex: '#fbbf24',
        durationMs: 4200,
        highlights: [
          { icon: '🧭', title: '4 Teacher Cabins Mapped', detail: 'Dr. Prerana, Shreya Sahini (WebD), Rahul Sir & Hub' },
          { icon: '📸', title: '6 Real Door & Desk Photos', detail: 'Zero guessing floors or corridors' },
          { icon: '🗺️', title: 'Tap Any Campus Block', detail: 'Exact floor, wing & nearby landmark directions' },
        ],
        ctaLabel: 'Open Cabin Navigator →',
        ctaView: 'cabin',
      },
      {
        id: 'spotify-studio',
        badge: '05 • AD-FREE GLOBAL MUSIC STUDIO',
        headline: 'WORLD HINDI + ENGLISH MIX',
        subheadline: 'Spotify-style player with zero ads: original-first search, smart typeahead, personalized Taste Mix & full offline caching.',
        accentFrom: 'from-[#1DB954]',
        accentTo: 'to-cyan-400',
        glowHex: '#1DB954',
        durationMs: 4400,
        highlights: [
          { icon: '🎧', title: 'Original Singer Ranked #1', detail: 'Pawan Singh / classics first, remakes below + Coke Studio' },
          { icon: '🌍', title: 'Global Hindi & English Taste Mix', detail: 'Learns your vibe from ANY clean world song' },
          { icon: '🔥', title: `${offlineSongsCount}/${catalogSongsCount} Tracks Offline`, detail: 'Peak chorus jump, sleep timer & unlimited playlists' },
        ],
        ctaLabel: 'Open Music Studio →',
        ctaView: 'playlists',
      },
      {
        id: 'campus-community',
        badge: '06 • CAMPUS LIFE, THEMES & MORE',
        headline: 'BUILT FOR EVERY MOOD & NEED',
        subheadline: 'From hostel & upper canteen menus to placements, P2P marketplace, Wish Box, Nuisance Degree & dynamic live sky themes.',
        accentFrom: 'from-fuchsia-500',
        accentTo: 'to-purple-500',
        glowHex: '#d946ef',
        durationMs: 4200,
        highlights: [
          { icon: '🍔', title: 'Canteen • Placements • P2P', detail: 'Tea Men menus, package stats, calculators & books' },
          { icon: '🎴', title: 'ikA World Card + Nuisance Degree', detail: 'Custom digital pass & playful batch archetypes' },
          { icon: '🌌', title: '4 Live Sky Themes + Wish Box', detail: 'Death Note, Sakura Pink, L Sapphire & Kira Gold' },
        ],
        ctaLabel: 'Explore All Features →',
        ctaView: 'chat',
      },
      {
        id: 'finale',
        badge: '07 • READY IN ~6s DOCS • ~22s FULL OFFLINE',
        headline: `TRY IT NOW, ${firstName.toUpperCase()}!`,
        subheadline: 'ki-world.vercel.app — Fast, cross-device synced across mobile & laptop, and ready even when campus Wi-Fi drops.',
        accentFrom: 'from-pink-500',
        accentTo: 'to-amber-300',
        glowHex: '#f472b6',
        durationMs: 4000,
        highlights: [
          { icon: '🚀', title: 'Docs & Notes Offline in ~6s', detail: 'Shared uploads & 35 core files first in queue' },
          { icon: '🎶', title: `All ${catalogSongsCount} Songs Offline in ~22s`, detail: 'Music playlists ready anywhere on Wi-Fi' },
          { icon: '🔗', title: 'Shareable Video Ad Included', detail: 'Export .webm clip or copy WhatsApp pitch below' },
        ],
        ctaLabel: 'Launch Portal →',
        ctaView: 'home',
      },
    ],
    [
      totalStudents,
      solvedPapersCount,
      liveClassText,
      sharedFilesCount,
      offlineDocsCount,
      offlineSongsCount,
      catalogSongsCount,
      firstName,
    ]
  );

  const [sceneIdx, setSceneIdx] = useState<number>(0);
  const [sceneProgress, setSceneProgress] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [aspectMode, setAspectMode] = useState<'cinema' | 'reel'>('cinema');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const [copyToast, setCopyToast] = useState<string>('');
  const [exportState, setExportState] = useState<{ active: boolean; pct: number; note: string }>({
    active: false,
    pct: 0,
    note: '',
  });

  const audioCtxRef = useRef<AudioContext | null>(null);
  const lastChimedSceneRef = useRef<number>(-1);
  const progressStartRef = useRef<number>(0);
  const savedProgressRef = useRef<number>(0);

  const curScene = scenes[sceneIdx] || scenes[0];

  const playSceneChord = useCallback(
    (idx: number) => {
      if (!soundEnabled || typeof window === 'undefined') return;
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
          audioCtxRef.current = new AudioCtx();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === 'suspended') {
          void ctx.resume().catch(() => {});
        }
        const roots = [261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 523.25];
        const root = roots[idx % roots.length];
        [root, root * 1.25, root * 1.5].forEach((freq, n) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = n === 0 ? 'triangle' : 'sine';
          const t0 = ctx.currentTime + n * 0.055;
          osc.frequency.setValueAtTime(freq, t0);
          gain.gain.setValueAtTime(0.001, t0);
          gain.gain.exponentialRampToValueAtTime(0.032, t0 + 0.03);
          gain.gain.exponentialRampToValueAtTime(0.0004, t0 + 0.55);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(t0);
          osc.stop(t0 + 0.58);
        });
      } catch {}
    },
    [soundEnabled]
  );

  // Clean 60fps story timeline playback
  useEffect(() => {
    if (!isPlaying || exportState.active) return;

    const dur = curScene.durationMs;
    progressStartRef.current = performance.now() - savedProgressRef.current * dur;

    if (lastChimedSceneRef.current !== sceneIdx) {
      lastChimedSceneRef.current = sceneIdx;
      playSceneChord(sceneIdx);
    }

    let rafId = 0;
    const tick = (now: number) => {
      const elapsed = now - progressStartRef.current;
      const pct = Math.min(1, Math.max(0, elapsed / dur));
      savedProgressRef.current = pct;
      setSceneProgress(pct);
      if (pct >= 1) {
        savedProgressRef.current = 0;
        setSceneProgress(0);
        setSceneIdx((prev) => (prev + 1) % scenes.length);
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isPlaying, sceneIdx, curScene.durationMs, scenes.length, exportState.active, playSceneChord]);

  useEffect(() => {
    return () => {
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        void audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const jumpToScene = (idx: number) => {
    const safeIdx = ((idx % scenes.length) + scenes.length) % scenes.length;
    savedProgressRef.current = 0;
    setSceneProgress(0);
    lastChimedSceneRef.current = -1;
    setSceneIdx(safeIdx);
  };

  const handleCopySharePitch = async () => {
    const pitch = [
      `✨ Check out *ikA's World* — ABES CSE All-In-One Portal!`,
      `🤖 Gemini AI Photo/PDF Solver (Hinglish explanations)`,
      `📄 All ${solvedPapersCount} Solved MT-1 & MT-2 Papers + Keys`,
      `🛡️ 75% Safe Bunk Tracker, Live Timetable & SGPA Predictor`,
      `🧭 Interactive 5-Block Campus Map + Real Teacher Cabin Photos`,
      `🎧 Ad-Free Spotify-Style Hindi & English Music Studio (${catalogSongsCount} songs offline + Global Taste Mix)`,
      `📂 Shared Vault, Canteen Menus, Placements, P2P Market & Full Offline PWA!`,
      `🔗 Open now: https://ki-world.vercel.app`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(pitch);
      setCopyToast('✓ Ad Pitch Copied!');
    } catch {
      setCopyToast('ki-world.vercel.app ready to share!');
    }
    window.setTimeout(() => setCopyToast(''), 2600);
  };

  // Dynamic Client-Side Canvas -> WebM Video Ad Renderer
  const handleExportVideoAd = async () => {
    if (exportState.active || typeof document === 'undefined') return;
    const w = aspectMode === 'reel' ? 720 : 1280;
    const h = aspectMode === 'reel' ? 1280 : 720;

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');

    if (!ctx || typeof canvas.captureStream !== 'function' || typeof MediaRecorder === 'undefined') {
      setExportState({
        active: false,
        pct: 0,
        note: 'Video recording unavailable in this browser — use Copy Ad Pitch or screen share!',
      });
      window.setTimeout(() => setExportState({ active: false, pct: 0, note: '' }), 3500);
      return;
    }

    const mimeCandidates = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
    const chosenMime = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || '';
    if (!chosenMime) {
      setExportState({
        active: false,
        pct: 0,
        note: 'WebM MediaRecorder codec unsupported here — use screen capture or live showcase!',
      });
      window.setTimeout(() => setExportState({ active: false, pct: 0, note: '' }), 3500);
      return;
    }

    setExportState({ active: true, pct: 0, note: `Rendering ${aspectMode === 'reel' ? '9:16 Reel' : '16:9'} Video Ad...` });

    const stream = canvas.captureStream(30);
    const chunks: BlobPart[] = [];
    const recorder = new MediaRecorder(stream, { mimeType: chosenMime, videoBitsPerSecond: 2_800_000 });
    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };

    const donePromise = new Promise<void>((resolve) => {
      recorder.onstop = () => resolve();
    });

    const wrapText = (text: string, maxWidth: number, font: string): string[] => {
      ctx.font = font;
      const words = text.split(/\s+/);
      const lines: string[] = [];
      let cur = '';
      for (const word of words) {
        const next = cur ? `${cur} ${word}` : word;
        if (ctx.measureText(next).width <= maxWidth) {
          cur = next;
        } else {
          if (cur) lines.push(cur);
          cur = word;
        }
      }
      if (cur) lines.push(cur);
      return lines;
    };

    recorder.start(120);
    const perSceneMs = 2000;
    const totalMs = scenes.length * perSceneMs;
    const startTs = performance.now();

    const particles = Array.from({ length: 44 }).map((_, idx) => ({
      x: (idx * 97) % w,
      y: (idx * 173) % h,
      r: 1.5 + (idx % 4),
      sp: 0.4 + (idx % 5) * 0.25,
    }));

    await new Promise<void>((resolveRender) => {
      const renderTick = (now: number) => {
        const elapsed = now - startTs;
        const totalFrac = Math.min(1, elapsed / totalMs);
        const sIdx = Math.min(scenes.length - 1, Math.floor(elapsed / perSceneMs));
        const localFrac = Math.min(1, (elapsed - sIdx * perSceneMs) / perSceneMs);
        const sc = scenes[sIdx];

        // Dark cosmic backdrop + scene accent aura
        const grad = ctx.createRadialGradient(w * 0.5, h * 0.35, 30, w * 0.5, h * 0.5, Math.max(w, h) * 0.85);
        grad.addColorStop(0, `${sc.glowHex}36`);
        grad.addColorStop(0.55, '#090714');
        grad.addColorStop(1, '#020206');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        // Animated ambient stardust particles
        particles.forEach((p, idx) => {
          const py = (p.y - (elapsed * 0.045 * p.sp)) % h;
          const drawY = py < 0 ? py + h : py;
          ctx.fillStyle = idx % 3 === 0 ? `${sc.glowHex}aa` : 'rgba(255,255,255,0.45)';
          ctx.beginPath();
          ctx.arc(p.x, drawY, p.r, 0, Math.PI * 2);
          ctx.fill();
        });

        // Top story bars
        const barPad = w * 0.06;
        const gap = 8;
        const barW = (w - barPad * 2 - gap * (scenes.length - 1)) / scenes.length;
        for (let b = 0; b < scenes.length; b++) {
          const bx = barPad + b * (barW + gap);
          ctx.fillStyle = 'rgba(255,255,255,0.18)';
          ctx.fillRect(bx, 28, barW, 5);
          ctx.fillStyle = b < sIdx ? '#ffffff' : b === sIdx ? sc.glowHex : 'transparent';
          const fillW = b < sIdx ? barW : b === sIdx ? barW * localFrac : 0;
          if (fillW > 0) ctx.fillRect(bx, 28, fillW, 5);
        }

        const fadeIn = Math.min(1, localFrac / 0.22);
        ctx.globalAlpha = fadeIn;

        // Brand tag + Scene badge
        ctx.fillStyle = sc.glowHex;
        ctx.font = `700 ${aspectMode === 'reel' ? 20 : 18}px monospace`;
        ctx.fillText(`ikA's WORLD  •  ${sc.badge}`, barPad, aspectMode === 'reel' ? 110 : 88);

        // Headline
        const headFont = `900 ${aspectMode === 'reel' ? 46 : 44}px system-ui, -apple-system, sans-serif`;
        const hLines = wrapText(sc.headline, w - barPad * 2, headFont);
        ctx.fillStyle = '#ffffff';
        let cursorY = aspectMode === 'reel' ? 185 : 155;
        hLines.forEach((ln) => {
          ctx.font = headFont;
          ctx.fillText(ln, barPad, cursorY);
          cursorY += aspectMode === 'reel' ? 56 : 52;
        });

        // Subheadline
        const subFont = `500 ${aspectMode === 'reel' ? 24 : 21}px system-ui, -apple-system, sans-serif`;
        const sLines = wrapText(sc.subheadline, w - barPad * 2, subFont);
        ctx.fillStyle = 'rgba(226,232,240,0.9)';
        cursorY += 12;
        sLines.forEach((ln) => {
          ctx.font = subFont;
          ctx.fillText(ln, barPad, cursorY);
          cursorY += 32;
        });

        // Highlight Feature Cards
        cursorY += 28;
        const cardH = aspectMode === 'reel' ? 148 : 96;
        sc.highlights.forEach((hl, hIdx) => {
          const cy = cursorY + hIdx * (cardH + 16);
          ctx.fillStyle = 'rgba(255,255,255,0.07)';
          ctx.strokeStyle = `${sc.glowHex}88`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(barPad, cy, w - barPad * 2, cardH, 18);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#ffffff';
          ctx.font = `800 ${aspectMode === 'reel' ? 26 : 22}px system-ui, sans-serif`;
          ctx.fillText(`${hl.icon}  ${hl.title}`, barPad + 22, cy + (aspectMode === 'reel' ? 56 : 40));

          ctx.fillStyle = 'rgba(203,213,225,0.9)';
          ctx.font = `500 ${aspectMode === 'reel' ? 21 : 17}px system-ui, sans-serif`;
          ctx.fillText(hl.detail, barPad + 22, cy + (aspectMode === 'reel' ? 98 : 72));
        });

        // Footer watermark
        ctx.fillStyle = 'rgba(248,250,252,0.85)';
        ctx.font = '700 20px monospace';
        ctx.fillText('ki-world.vercel.app  •  ZERO ADS  •  OFFLINE FIRST', barPad, h - 42);
        ctx.globalAlpha = 1;

        setExportState({
          active: true,
          pct: Math.round(totalFrac * 100),
          note: `Rendering Short Ad Video... ${Math.round(totalFrac * 100)}%`,
        });

        if (elapsed < totalMs) {
          window.requestAnimationFrame(renderTick);
        } else {
          resolveRender();
        }
      };
      window.requestAnimationFrame(renderTick);
    });

    recorder.stop();
    await donePromise;

    const blob = new Blob(chunks, { type: 'video/webm' });
    const dlUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = dlUrl;
    a.download = `ikA-World-Short-Ad-${aspectMode}.webm`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(dlUrl), 15000);

    setExportState({ active: false, pct: 100, note: '✓ Downloaded ikA-World Short Ad Video (.webm)!' });
    window.setTimeout(() => setExportState({ active: false, pct: 0, note: '' }), 4000);
  };

  return (
    <div
      data-testid="website-showcase-ad"
      data-scene-index={sceneIdx}
      data-scene-id={curScene.id}
      className="fixed inset-0 z-[920] bg-black/90 backdrop-blur-xl flex flex-col items-center justify-center p-2.5 sm:p-5 select-none animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-label="ikA World Dynamic Short Promo Ad"
    >
      {/* OUTER AD PLAYER STAGE */}
      <div
        className={`relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/20 shadow-[0_0_80px_rgba(0,0,0,0.9)] transition-all duration-300 bg-[#05030b] ${
          aspectMode === 'reel'
            ? 'w-full max-w-[410px] h-[min(88vh,740px)]'
            : 'w-full max-w-4xl min-h-[min(82vh,580px)] max-h-[92vh]'
        }`}
      >
        {/* ANIMATED DYNAMIC AURA BACKGROUND */}
        <div
          className="pointer-events-none absolute inset-0 transition-all duration-700"
          style={{
            background: `radial-gradient(circle at 25% 20%, ${curScene.glowHex}38 0%, transparent 55%), radial-gradient(circle at 80% 85%, ${curScene.glowHex}26 0%, transparent 50%), linear-gradient(155deg, #080412 0%, #030207 100%)`,
          }}
        />
        <div
          className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full blur-3xl opacity-30 animate-pulse"
          style={{ backgroundColor: curScene.glowHex }}
        />

        {/* TOP STORY SEGMENTS + TOOLBAR */}
        <div className="relative z-10 px-4 sm:px-6 pt-3.5 sm:pt-5 space-y-3">
          <div className="grid grid-cols-7 gap-1.5">
            {scenes.map((sc, idx) => (
              <button
                key={sc.id}
                type="button"
                aria-label={`Jump to scene ${idx + 1}: ${sc.headline}`}
                onClick={() => jumpToScene(idx)}
                className="h-1.5 rounded-full bg-white/20 overflow-hidden cursor-pointer hover:h-2 transition-all"
              >
                <div
                  className="h-full rounded-full transition-[width] duration-75"
                  style={{
                    width: idx < sceneIdx ? '100%' : idx === sceneIdx ? `${Math.round(sceneProgress * 100)}%` : '0%',
                    backgroundColor: curScene.glowHex,
                  }}
                />
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-md bg-gradient-to-r from-rose-600 to-amber-500 text-black font-black text-[10px] tracking-wider uppercase">
                ikA AD REEL
              </span>
              <span
                className="text-[10px] sm:text-[11px] font-mono font-bold tracking-wider uppercase truncate max-w-[230px] sm:max-w-none"
                style={{ color: curScene.glowHex }}
              >
                {curScene.badge}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                data-testid="ad-aspect-toggle"
                onClick={() => setAspectMode((m) => (m === 'cinema' ? 'reel' : 'cinema'))}
                className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-[10px] font-bold text-white cursor-pointer transition"
                title="Switch between Widescreen 16:9 and Reels 9:16"
              >
                {aspectMode === 'cinema' ? '📱 9:16 Reel' : '🖥️ 16:9 Wide'}
              </button>
              <button
                type="button"
                onClick={() => setSoundEnabled((s) => !s)}
                className={`px-2.5 py-1 rounded-lg border text-[10px] font-bold cursor-pointer transition ${
                  soundEnabled
                    ? 'bg-emerald-500/25 border-emerald-400/50 text-emerald-100'
                    : 'bg-white/10 border-white/15 text-slate-300 hover:text-white'
                }`}
                title="Toggle dynamic synth chime soundtrack"
              >
                {soundEnabled ? '🔊 Sound ON' : '🔇 Muted'}
              </button>
              <button
                type="button"
                data-testid="ad-close-btn"
                onClick={onClose}
                className="w-7 h-7 rounded-lg bg-white/10 hover:bg-rose-500/40 border border-white/15 text-xs font-bold text-white flex items-center justify-center cursor-pointer transition"
                aria-label="Close website short ad"
              >
                ✕
              </button>
            </div>
          </div>
        </div>

        {/* CENTER DYNAMIC SCENE CONTENT */}
        <div
          key={curScene.id}
          className="relative z-10 flex-1 overflow-y-auto px-4 sm:px-7 py-4 flex flex-col justify-center space-y-4 sm:space-y-5 animate-in fade-in slide-in-from-right-4 duration-300"
        >
          <div className="space-y-2">
            <h2
              className={`font-black tracking-tight leading-tight bg-gradient-to-r ${curScene.accentFrom} via-white ${curScene.accentTo} bg-clip-text text-transparent ${
                aspectMode === 'reel' ? 'text-2xl sm:text-3xl' : 'text-2xl sm:text-4xl'
              }`}
            >
              {curScene.headline}
            </h2>
            <p className="text-xs sm:text-sm text-slate-200/90 leading-relaxed max-w-2xl">
              {curScene.subheadline}
            </p>
          </div>

          {/* KINETIC FEATURE HIGHLIGHTS */}
          <div className={`grid gap-2.5 ${aspectMode === 'reel' ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-3'}`}>
            {curScene.highlights.map((hl, idx) => (
              <div
                key={`${curScene.id}-${idx}`}
                className="rounded-2xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/15 p-3.5 space-y-1.5 backdrop-blur-md transition-transform duration-300"
                style={{
                  boxShadow: `0 8px 24px -12px ${curScene.glowHex}55`,
                  animationDelay: `${idx * 70}ms`,
                }}
              >
                <div className="flex items-center gap-2">
                  <span className="text-lg">{hl.icon}</span>
                  <h3 className="text-xs sm:text-sm font-extrabold text-white">{hl.title}</h3>
                </div>
                <p className="text-[11px] text-slate-300 leading-snug">{hl.detail}</p>
              </div>
            ))}
          </div>

          {/* LIVE VISUAL MINI-STAGE SPECIFIC TO CURRENT SCENE */}
          {curScene.id === 'cabin-nav' && (
            <div className="rounded-2xl bg-black/50 border border-amber-400/35 p-3 flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <span className="font-bold text-amber-200">🏛️ 5-Block Campus Radar:</span>
              <div className="flex flex-wrap gap-1.5">
                {['Aryabhatta', 'Bhabha', 'Raman', 'Kalpana Chawla (KC)', 'Ramanujan'].map((b) => (
                  <span key={b} className="px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-300/35 text-amber-100 font-semibold">
                    {b}
                  </span>
                ))}
              </div>
            </div>
          )}

          {curScene.id === 'spotify-studio' && (
            <div className="rounded-2xl bg-black/50 border border-[#1DB954]/45 p-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex items-end gap-0.5 h-5">
                  {[0.55, 0.95, 0.7, 1, 0.6].map((hScale, barIdx) => (
                    <span
                      key={barIdx}
                      className="w-1 rounded-full bg-[#1DB954] animate-pulse"
                      style={{ height: `${Math.round(hScale * 100)}%`, animationDelay: `${barIdx * 120}ms` }}
                    />
                  ))}
                </div>
                <span className="text-xs font-bold text-emerald-100 truncate">
                  World Hindi + English Mix • Clean &amp; Ad-Free
                </span>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#1DB954]/25 text-emerald-200 flex-shrink-0">
                {offlineSongsCount}/{catalogSongsCount} OFFLINE
              </span>
            </div>
          )}

          {/* PER-SCENE DIRECT CTA */}
          {curScene.ctaLabel && curScene.ctaView && onNavigate && (
            <div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate(curScene.ctaView!);
                }}
                className={`px-4 py-2 rounded-xl bg-gradient-to-r ${curScene.accentFrom} ${curScene.accentTo} text-black font-black text-xs shadow-lg hover:brightness-110 cursor-pointer transition active:scale-95`}
              >
                {curScene.ctaLabel}
              </button>
            </div>
          )}
        </div>

        {/* BOTTOM PLAYBACK + EXPORT / SHARE CONTROLS */}
        <div className="relative z-10 px-4 sm:px-6 pb-4 pt-3 border-t border-white/10 bg-black/60 backdrop-blur-md space-y-2.5">
          {exportState.note && (
            <div className="text-[11px] font-mono text-cyan-200 px-3 py-1 rounded-lg bg-cyan-500/15 border border-cyan-400/35">
              {exportState.note}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => jumpToScene(sceneIdx - 1)}
                className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white cursor-pointer"
                title="Previous scene"
              >
                ⏮ Prev
              </button>
              <button
                type="button"
                data-testid="ad-play-pause-btn"
                onClick={() => setIsPlaying((p) => !p)}
                className="px-3.5 py-1.5 rounded-xl bg-white text-black hover:bg-slate-200 text-xs font-black cursor-pointer"
              >
                {isPlaying ? '⏸ Pause' : '▶ Play'}
              </button>
              <button
                type="button"
                onClick={() => jumpToScene(sceneIdx + 1)}
                className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white cursor-pointer"
                title="Next scene"
              >
                Next ⏭
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                data-testid="ad-copy-caption-btn"
                onClick={() => void handleCopySharePitch()}
                className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-[11px] font-bold text-white cursor-pointer transition"
              >
                {copyToast || '📋 Copy Ad Pitch'}
              </button>
              <button
                type="button"
                data-testid="ad-export-video-btn"
                disabled={exportState.active}
                onClick={() => void handleExportVideoAd()}
                className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 hover:brightness-110 disabled:opacity-60 text-black text-[11px] font-black cursor-pointer transition shadow"
              >
                {exportState.active ? `⏳ ${exportState.pct}%` : '📹 Export Video Ad'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
