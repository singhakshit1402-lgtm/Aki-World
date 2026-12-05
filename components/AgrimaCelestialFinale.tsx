'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';

interface StarParticle {
  // 3D sphere coords
  sx: number;
  sy: number;
  sz: number;
  // Target 2D typography coords
  tx: number;
  ty: number;
  // Spring physics coords & momentum
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  delay: number;
  phase: number;
}

interface RippleWave {
  x: number;
  y: number;
  born: number;
}

interface Petal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vRot: number;
  tone: string;
}

export default function AgrimaCelestialFinale({
  userName = 'Agrima',
  onComplete,
}: {
  userName?: string;
  onComplete: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const pointerRef = useRef({ x: 0, y: 0, screenX: 0, screenY: 0, active: false });
  const ripplesRef = useRef<RippleWave[]>([]);
  const sparklesRef = useRef<
    Array<{ x: number; y: number; vx: number; vy: number; life: number; size: number; color: string }>
  >([]);
  const scatterExitRef = useRef<{ startedAt: number; ox: number; oy: number } | null>(null);
  const lastTapRef = useRef<{ time: number; x: number; y: number }>({ time: 0, x: 0, y: 0 });
  const exitTimerRef = useRef<number | null>(null);

  const [stage, setStage] = useState<'sphere' | 'forming' | 'crowned'>('sphere');
  const [replayNonce, setReplayNonce] = useState<number>(0);
  const [isScatteringOut, setIsScatteringOut] = useState<boolean>(false);

  const firstName = (userName.split(' ')[0] || 'AGRIMA').toUpperCase();

  const playCrystalChime = useCallback(() => {
    try {
      if (typeof window === 'undefined') return;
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
      const notes = [523.25, 659.25, 783.99, 987.77, 1174.66];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        const t0 = ctx.currentTime + idx * 0.07;
        osc.frequency.setValueAtTime(freq, t0);
        gain.gain.setValueAtTime(0.001, t0);
        gain.gain.exponentialRampToValueAtTime(0.045, t0 + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0005, t0 + 0.7);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t0);
        osc.stop(t0 + 0.72);
      });
    } catch {}
  }, []);

  const triggerBurst = useCallback(
    (clientX: number, clientY: number, burstCount = 20) => {
      ripplesRef.current.push({ x: clientX, y: clientY, born: performance.now() });
      if (ripplesRef.current.length > 8) ripplesRef.current.shift();

      const palette = ['255, 255, 255', '249, 168, 212', '244, 114, 182', '251, 191, 36', '244, 63, 94'];
      for (let i = 0; i < burstCount; i++) {
        const angle = (Math.PI * 2 * i) / burstCount + Math.random() * 0.35;
        const speed = 1.6 + Math.random() * 4.2;
        sparklesRef.current.push({
          x: clientX,
          y: clientY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          size: 1.6 + Math.random() * 2.2,
          color: palette[i % palette.length],
        });
      }
      if (sparklesRef.current.length > 180) {
        sparklesRef.current = sparklesRef.current.slice(-150);
      }
      playCrystalChime();
    },
    [playCrystalChime]
  );

  useEffect(() => {
    return () => {
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let disposed = false;
    let particles: StarParticle[] = [];

    const petals: Petal[] = Array.from({ length: 28 }).map((_, i) => ({
      x: Math.random() * 1400,
      y: Math.random() * 900,
      vx: -0.35 + Math.random() * 0.85,
      vy: 0.45 + Math.random() * 0.85,
      size: 4 + Math.random() * 6,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.03,
      tone: i % 3 === 0 ? 'rgba(251, 207, 232, 0.72)' : 'rgba(244, 114, 182, 0.68)',
    }));

    const palette = [
      '255, 255, 255',
      '249, 168, 212',
      '244, 114, 182',
      '251, 191, 36',
      '244, 63, 94',
    ];

    const sampleNameConstellation = (viewW: number, viewH: number) => {
      const off = document.createElement('canvas');
      const ow = Math.min(820, Math.max(320, viewW * 0.88));
      const oh = viewW < 640 ? 220 : 280;
      off.width = Math.floor(ow);
      off.height = Math.floor(oh);
      const octx = off.getContext('2d');
      if (!octx) return;

      octx.clearRect(0, 0, off.width, off.height);
      const fontSize =
        viewW < 640
          ? Math.floor(off.width / Math.max(4.8, firstName.length * 0.75))
          : Math.min(138, Math.floor(off.width / Math.max(5.2, firstName.length * 0.72)));
      octx.textAlign = 'center';
      octx.textBaseline = 'middle';
      octx.fillStyle = '#ffffff';
      octx.font = `900 ${fontSize}px Georgia, "Times New Roman", serif`;
      octx.fillText(firstName, off.width * 0.5, off.height * 0.58);

      const cy = off.height * 0.24;
      const cx = off.width * 0.5;
      octx.beginPath();
      octx.moveTo(cx - 28, cy + 12);
      octx.lineTo(cx - 32, cy - 8);
      octx.lineTo(cx - 12, cy + 2);
      octx.lineTo(cx, cy - 16);
      octx.lineTo(cx + 12, cy + 2);
      octx.lineTo(cx + 32, cy - 8);
      octx.lineTo(cx + 28, cy + 12);
      octx.closePath();
      octx.lineWidth = 4;
      octx.strokeStyle = '#ffffff';
      octx.stroke();
      octx.fill();

      const imgData = octx.getImageData(0, 0, off.width, off.height).data;
      const step = viewW < 640 ? 4 : 5;
      const coords: Array<{ x: number; y: number }> = [];

      for (let py = 0; py < off.height; py += step) {
        for (let px = 0; px < off.width; px += step) {
          const alpha = imgData[(py * off.width + px) * 4 + 3];
          if (alpha > 110) {
            coords.push({
              x: px - off.width * 0.5,
              y: py - off.height * 0.52,
            });
          }
        }
      }

      const maxPts = viewW < 640 ? 1100 : 1650;
      const stride = Math.max(1, Math.ceil(coords.length / maxPts));
      const picked = coords.filter((_, idx) => idx % stride === 0);

      const golden = Math.PI * (3 - Math.sqrt(5));
      const cxScreen = viewW * 0.5;
      const cyScreen = viewH * 0.44;

      particles = picked.map((pt, idx) => {
        const k = idx + 0.5;
        const ySph = 1 - (k / picked.length) * 2;
        const rad = Math.sqrt(Math.max(0, 1 - ySph * ySph));
        const th = golden * k;
        return {
          sx: Math.cos(th) * rad,
          sy: ySph,
          sz: Math.sin(th) * rad,
          tx: pt.x,
          ty: pt.y,
          x: cxScreen,
          y: cyScreen,
          vx: 0,
          vy: 0,
          color: palette[idx % palette.length],
          size: idx % 9 === 0 ? 2.8 : 1.7 + (idx % 3) * 0.4,
          delay: Math.min(0.65, Math.abs(pt.x) / (off.width * 0.72) + (idx % 11) * 0.015),
          phase: (idx * 0.37) % (Math.PI * 2),
        };
      });
    };

    const handleResize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sampleNameConstellation(w, h);
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    const startMs = performance.now();
    let prevStage: 'sphere' | 'forming' | 'crowned' = 'sphere';
    const SPHERE_PHASE = 1.9;
    const MORPH_PHASE = 2.7;

    const easeInOutCubic = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

    const renderFrame = (nowMs: number) => {
      if (disposed) return;
      const t = Math.max(0, (nowMs - startMs) * 0.001);
      const w = window.innerWidth;
      const h = window.innerHeight;
      const cx = w * 0.5;
      const cy = h * 0.44;

      const exitState = scatterExitRef.current;
      const exitProg = exitState ? Math.max(0, Math.min(1, (nowMs - exitState.startedAt) / 540)) : 0;

      const curStage: 'sphere' | 'forming' | 'crowned' =
        t < SPHERE_PHASE ? 'sphere' : t < SPHERE_PHASE + MORPH_PHASE ? 'forming' : 'crowned';
      if (curStage !== prevStage) {
        prevStage = curStage;
        setStage(curStage);
      }

      const grad = ctx.createRadialGradient(cx, cy, 15, cx, cy, Math.max(w, h) * 0.75);
      grad.addColorStop(0, `rgba(190, 24, 93, ${0.24 * (1 - exitProg)})`);
      grad.addColorStop(0.42, `rgba(55, 6, 23, ${0.46 * (1 - exitProg)})`);
      grad.addColorStop(1, `rgba(4, 1, 6, ${0.98 * (1 - exitProg)})`);
      ctx.fillStyle = grad;
      ctx.clearRect(0, 0, w, h);
      ctx.fillRect(0, 0, w, h);

      // Pure Procedural Sacred Sakura Mandala
      const mandalaRadius = Math.max(12, Math.min(w, h) * 0.30);
      const mandalaFade = Math.max(0, Math.min(1, t / 1.5) * (1 - exitProg));
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(t * 0.09);
      ctx.strokeStyle = `rgba(244, 114, 182, ${0.14 * mandalaFade})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let a = 0; a <= Math.PI * 2 + 0.02; a += 0.02) {
        const rCurve = mandalaRadius * (0.62 + 0.38 * Math.cos(6 * a + Math.sin(t * 0.8) * 0.4));
        const mx = Math.cos(a) * rCurve;
        const my = Math.sin(a) * rCurve;
        if (a === 0) ctx.moveTo(mx, my);
        else ctx.lineTo(mx, my);
      }
      ctx.stroke();

      ctx.strokeStyle = `rgba(251, 191, 36, ${0.09 * mandalaFade})`;
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(0.5, mandalaRadius * 1.06), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Update & draw 3D Sakura Petals
      for (let i = 0; i < petals.length; i++) {
        const pt = petals[i];
        if (exitState) {
          const dx = pt.x - exitState.ox;
          const dy = pt.y - exitState.oy;
          const d = Math.max(1, Math.hypot(dx, dy));
          pt.x += (dx / d) * 10;
          pt.y += (dy / d) * 10;
        } else {
          pt.x += pt.vx + Math.sin(t + i) * 0.35;
          pt.y += pt.vy;
        }
        pt.rot += pt.vRot;
        if (!exitState) {
          if (pt.y > h + 20) {
            pt.y = -20;
            pt.x = Math.random() * w;
          }
          if (pt.x > w + 20) pt.x = -20;
          if (pt.x < -20) pt.x = w + 20;
        }

        ctx.save();
        ctx.translate(pt.x, pt.y);
        ctx.rotate(pt.rot);
        ctx.globalAlpha = 1 - exitProg;
        ctx.fillStyle = pt.tone;
        ctx.beginPath();
        ctx.ellipse(0, 0, pt.size, pt.size * 0.52, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      const sphereR = Math.min(w, h) * 0.22;
      const morphT = Math.max(0, Math.min(1, (t - SPHERE_PHASE) / MORPH_PHASE));
      const spin = t * (morphT < 0.8 ? 1.15 - morphT * 0.8 : 0.25);
      const cosY = Math.cos(spin);
      const sinY = Math.sin(spin);
      const cosX = Math.cos(Math.sin(t * 0.6) * 0.22);
      const sinX = Math.sin(Math.sin(t * 0.6) * 0.22);
      const focal = 520;

      if (pointerRef.current.active && !exitState && Math.random() > 0.25) {
        sparklesRef.current.push({
          x: pointerRef.current.screenX + (Math.random() - 0.5) * 14,
          y: pointerRef.current.screenY + (Math.random() - 0.5) * 14,
          vx: (Math.random() - 0.5) * 1.6,
          vy: -0.6 - Math.random() * 1.3,
          life: 1,
          size: 1.8,
          color: palette[Math.floor(Math.random() * palette.length)],
        });
      }
      sparklesRef.current = sparklesRef.current.filter((s) => s.life > 0.04);
      for (let i = 0; i < sparklesRef.current.length; i++) {
        const sp = sparklesRef.current[i];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.life *= 0.94;
        ctx.fillStyle = `rgba(${sp.color}, ${Math.max(0, sp.life * 0.9 * (1 - exitProg))})`;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, Math.max(0.25, sp.size * sp.life), 0, Math.PI * 2);
        ctx.fill();
      }

      ripplesRef.current = ripplesRef.current.filter((rp) => nowMs - rp.born < 1400);
      for (let rIdx = 0; rIdx < ripplesRef.current.length; rIdx++) {
        const rp = ripplesRef.current[rIdx];
        const age = Math.max(0, Math.min(1, (nowMs - rp.born) / 1400));
        const rr = Math.max(0.5, age * (exitState ? 480 : 280));
        ctx.strokeStyle = `rgba(244, 114, 182, ${(1 - age) * 0.72})`;
        ctx.lineWidth = Math.max(0.5, 2.4 * (1 - age * 0.5));
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rr, 0, Math.PI * 2);
        ctx.stroke();

        if (age > 0.08) {
          ctx.strokeStyle = `rgba(251, 191, 36, ${(1 - age) * 0.45})`;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(rp.x, rp.y, Math.max(0.5, rr * 0.68), 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      const pointerScreenX = pointerRef.current.screenX;
      const pointerScreenY = pointerRef.current.screenY;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (exitState) {
          // Explosive outward stardust scatter on rapid double-tap -> Overview
          const dx = p.x - exitState.ox;
          const dy = p.y - exitState.oy;
          const dist = Math.max(1, Math.hypot(dx, dy));
          p.vx += (dx / dist) * 2.8 + Math.cos(p.phase) * 0.9;
          p.vy += (dy / dist) * 2.8 + Math.sin(p.phase) * 0.9;
          p.x += p.vx;
          p.y += p.vy;

          ctx.fillStyle = `rgba(${p.color}, ${Math.max(0, (1 - exitProg) * 0.95)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, Math.max(0.4, p.size * (1 + exitProg * 0.8)), 0, Math.PI * 2);
          ctx.fill();
          continue;
        }

        const x1 = p.sx * cosY - p.sz * sinY;
        const z1 = p.sx * sinY + p.sz * cosY;
        const y2 = p.sy * cosX - z1 * sinX;
        const z2 = p.sy * sinX + z1 * cosX;

        const persp = focal / (focal - z2 * sphereR * 0.72);
        const sphX = cx + x1 * sphereR * persp;
        const sphY = cy + y2 * sphereR * persp;

        const localProg = Math.max(0, Math.min(1, (morphT * 1.65 - p.delay) / 0.82));
        const eased = easeInOutCubic(localProg);

        const swirlAmp = Math.sin(eased * Math.PI) * 52;
        const swirlX = Math.cos(p.phase + t * 3.8) * swirlAmp;
        const swirlY = Math.sin(p.phase + t * 3.8) * swirlAmp;

        const homeX = sphX + (cx + p.tx - sphX) * eased + swirlX;
        const homeY =
          sphY +
          (cy + p.ty - sphY) * eased +
          swirlY +
          (eased > 0.9 ? Math.sin(t * 2.2 + p.phase) * 1.4 : 0);

        if (pointerRef.current.active) {
          const dx = p.x - pointerScreenX;
          const dy = p.y - pointerScreenY;
          const dist = Math.hypot(dx, dy);
          if (dist < 85 && dist > 1) {
            const push = ((85 - dist) / 85) * 2.4;
            p.vx += (dx / dist) * push;
            p.vy += (dy / dist) * push;
          }
        }

        for (let rIdx = 0; rIdx < ripplesRef.current.length; rIdx++) {
          const rp = ripplesRef.current[rIdx];
          const age = Math.max(0, Math.min(1, (nowMs - rp.born) / 1400));
          const waveR = age * 280;
          const dx = p.x - rp.x;
          const dy = p.y - rp.y;
          const d = Math.hypot(dx, dy);
          if (Math.abs(d - waveR) < 38 && d > 1) {
            const impulse = (1 - age) * 3.4;
            p.vx += (dx / d) * impulse;
            p.vy += (dy / d) * impulse;
          }
        }

        p.vx += (homeX - p.x) * 0.14;
        p.vy += (homeY - p.y) * 0.14;
        p.vx *= 0.82;
        p.vy *= 0.82;
        p.x += p.vx;
        p.y += p.vy;

        const twinkle = 0.7 + 0.3 * Math.sin(t * 4.2 + p.phase);
        const depthAlpha = Math.max(0.32, Math.min(1, 0.56 + z2 * 0.44));
        const alpha = depthAlpha + (twinkle - depthAlpha) * eased;

        ctx.fillStyle = `rgba(${p.color}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(0.4, p.size * (morphT < 1 ? 0.85 + 0.3 * eased : 1)), 0, Math.PI * 2);
        ctx.fill();
      }

      if (morphT > 0.82 && !exitState) {
        const lineAlpha = (morphT - 0.82) * 0.65;
        ctx.strokeStyle = `rgba(249, 168, 212, ${lineAlpha * 0.16})`;
        ctx.lineWidth = 0.7;
        for (let i = 0; i < particles.length - 1; i += 4) {
          const a = particles[i];
          const b = particles[i + 1];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 22) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, [firstName, replayNonce]);

  return (
    <div
      className={`fixed inset-0 z-[950] flex flex-col items-center justify-between overflow-hidden select-none cursor-crosshair touch-none transition-opacity duration-500 ${
        isScatteringOut ? 'bg-transparent opacity-0' : 'bg-[#040106] opacity-100'
      }`}
      style={{ touchAction: 'none' }}
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest('button')) return;
        if (scatterExitRef.current) return;

        pointerRef.current = {
          x: (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1,
          y: (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1,
          screenX: e.clientX,
          screenY: e.clientY,
          active: true,
        };

        const now = performance.now();
        const prev = lastTapRef.current;
        const dt = now - prev.time;
        const dist = Math.hypot(e.clientX - prev.x, e.clientY - prev.y);

        if (dt > 25 && dt < 420 && dist < 120) {
          lastTapRef.current = { time: 0, x: 0, y: 0 };
          scatterExitRef.current = { startedAt: now, ox: e.clientX, oy: e.clientY };
          setIsScatteringOut(true);
          triggerBurst(e.clientX, e.clientY, 36);
          if (exitTimerRef.current !== null) window.clearTimeout(exitTimerRef.current);
          exitTimerRef.current = window.setTimeout(() => {
            onComplete();
          }, 540);
        } else {
          lastTapRef.current = { time: now, x: e.clientX, y: e.clientY };
          triggerBurst(e.clientX, e.clientY, 20);
        }
      }}
      onPointerMove={(e) => {
        pointerRef.current = {
          x: (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1,
          y: (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1,
          screenX: e.clientX,
          screenY: e.clientY,
          active: e.pointerType === 'mouse' || e.buttons > 0,
        };
      }}
      onPointerUp={() => {
        pointerRef.current.active = false;
      }}
      onPointerCancel={() => {
        pointerRef.current.active = false;
      }}
      onPointerLeave={() => {
        pointerRef.current.active = false;
      }}
    >
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block" />

      {/* TOP PROTOCOL HEADER (CLEAN, NO EXIT/SKIP BUTTONS) */}
      <div className="relative z-10 w-full max-w-2xl px-5 pt-5 flex items-center justify-center text-[11px] font-mono">
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-pink-950/65 border border-pink-400/45 text-pink-200 uppercase tracking-widest">
          <span className="w-2 h-2 rounded-full bg-pink-400 animate-ping" />
          {stage === 'sphere'
            ? 'Celestial Sphere Orbit'
            : stage === 'forming'
            ? 'Stardust Constellation'
            : `Queen ${userName.split(' ')[0]} • Crowned`}
        </span>
      </div>

      {/* BOTTOM INTERACTIVE HINT & REPLAY (DOUBLE-TAP SCATTERS INTO OVERVIEW) */}
      <div className="relative z-10 w-full max-w-lg px-5 pb-7 text-center space-y-3">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-black font-serif tracking-wide bg-gradient-to-r from-pink-300 via-white to-amber-200 bg-clip-text text-transparent drop-shadow-[0_2px_16px_rgba(244,114,182,0.5)]">
            {stage === 'crowned'
              ? `Written in Stardust for ${userName.split(' ')[0]} 🌸👑`
              : `Illuminating ${userName.split(' ')[0]}'s Constellation...`}
          </h2>
          <p className="text-xs text-pink-100/85">
            Tap once for crystal stardust ripples • Tap twice rapidly to scatter into Overview ✨
          </p>
        </div>

        <div className="flex items-center justify-center">
          <button
            type="button"
            onClick={() => {
              playCrystalChime();
              scatterExitRef.current = null;
              setIsScatteringOut(false);
              setStage('sphere');
              setReplayNonce((n) => n + 1);
            }}
            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold text-white cursor-pointer transition active:scale-95"
          >
            ↻ Replay Constellation
          </button>
        </div>
      </div>
    </div>
  );
}
