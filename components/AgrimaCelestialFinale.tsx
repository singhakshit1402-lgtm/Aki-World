'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';

interface StarParticle {
  // 3D sphere coords
  sx: number;
  sy: number;
  sz: number;
  // Target 2D coords: Squad Image, Plain Name, Heart, Crowned Name
  ix: number;
  iy: number;
  iColor: string;
  nx: number;
  ny: number;
  hx: number;
  hy: number;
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

let cachedSquadImgEl: HTMLImageElement | null = null;

type RevealStage = 'sphere' | 'image' | 'name' | 'heart' | 'crowned';

export default function AgrimaCelestialFinale({
  userName = 'Student',
  isAgrimaMode = false,
  heartEnabled = true,
  onComplete,
}: {
  userName?: string;
  isAgrimaMode?: boolean;
  heartEnabled?: boolean;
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
  const exitTimerRef = useRef<number | null>(null);
  const animCompleteRef = useRef<boolean>(false);
  const lastSizeRef = useRef<{ w: number; h: number }>({ w: 0, h: 0 });

  const [stage, setStage] = useState<RevealStage>('sphere');
  const [replayNonce, setReplayNonce] = useState<number>(0);
  const [isScatteringOut, setIsScatteringOut] = useState<boolean>(false);
  const [isAnimationComplete, setIsAnimationComplete] = useState<boolean>(false);

  const completionDelaySec = isAgrimaMode ? (heartEnabled ? 12.9 : 10.2) : 7.1;

  const firstName = (userName.split(' ')[0] || (isAgrimaMode ? 'AGRIMA' : 'FRIEND')).toUpperCase();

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

    let squadImg: HTMLImageElement | null =
      cachedSquadImgEl && cachedSquadImgEl.complete && cachedSquadImgEl.naturalWidth > 0 ? cachedSquadImgEl : null;
    let squadBox = { w: 320, h: 240 };

    const sampleTextCoords = (withCrown: boolean, viewW: number, viewH: number) => {
      const off = document.createElement('canvas');
      const ow = Math.min(820, Math.max(320, viewW * 0.88));
      const oh = viewH < 640 ? 220 : 280;
      off.width = Math.floor(ow);
      off.height = Math.floor(oh);
      const octx = off.getContext('2d');
      if (!octx) return [] as Array<{ x: number; y: number }>;

      octx.clearRect(0, 0, off.width, off.height);
      const fontSize =
        viewW < 640
          ? Math.floor(off.width / Math.max(4.8, firstName.length * 0.78))
          : Math.min(132, Math.floor(off.width / Math.max(5.2, firstName.length * 0.74)));
      octx.textAlign = 'center';
      octx.textBaseline = 'middle';
      octx.fillStyle = '#ffffff';
      octx.font = `900 ${fontSize}px Georgia, "Times New Roman", serif`;
      octx.fillText(firstName, off.width * 0.5, off.height * (withCrown ? 0.60 : 0.52));

      if (withCrown) {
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
      }

      const imgData = octx.getImageData(0, 0, off.width, off.height).data;
      const step = viewW < 640 ? 4 : 5;
      const coords: Array<{ x: number; y: number }> = [];
      for (let py = 0; py < off.height; py += step) {
        for (let px = 0; px < off.width; px += step) {
          if (imgData[(py * off.width + px) * 4 + 3] > 110) {
            coords.push({ x: px - off.width * 0.5, y: py - off.height * 0.52 });
          }
        }
      }
      return coords;
    };

    const sampleSquadImageCoords = (count: number, viewW: number, viewH: number) => {
      const boxW = Math.min(viewW * 0.84, 520);
      const aspect = squadImg && squadImg.naturalWidth > 0 ? squadImg.naturalHeight / squadImg.naturalWidth : 0.75;
      const boxH = Math.min(viewH * 0.52, boxW * aspect);
      const finalW = boxH / aspect;
      squadBox = { w: finalW, h: boxH };

      if (squadImg && squadImg.complete && squadImg.naturalWidth > 0) {
        const off = document.createElement('canvas');
        const cols = viewW < 640 ? 32 : 40;
        const rows = Math.max(16, Math.round(cols * aspect));
        off.width = cols;
        off.height = rows;
        const octx = off.getContext('2d');
        if (octx) {
          octx.drawImage(squadImg, 0, 0, cols, rows);
          const data = octx.getImageData(0, 0, cols, rows).data;
          const pts: Array<{ x: number; y: number; color: string }> = [];
          for (let py = 0; py < rows; py++) {
            for (let px = 0; px < cols; px++) {
              const offset = (py * cols + px) * 4;
              const r = data[offset];
              const g = data[offset + 1];
              const b = data[offset + 2];
              pts.push({
                x: ((px + 0.5) / cols - 0.5) * finalW,
                y: ((py + 0.5) / rows - 0.5) * boxH,
                color: `${Math.min(255, r + 25)}, ${Math.min(255, g + 22)}, ${Math.min(255, b + 28)}`,
              });
            }
          }
          if (pts.length > 0) {
            return Array.from({ length: count }).map((_, i) => pts[Math.floor((i * pts.length) / count) % pts.length]);
          }
        }
      }
      return Array.from({ length: count }).map((_, i) => {
        const ang = i * 0.25;
        return {
          x: Math.cos(ang) * (finalW * 0.36 * ((i % 7) / 6)),
          y: Math.sin(ang) * (boxH * 0.36 * ((i % 5) / 4)),
          color: palette[i % palette.length],
        };
      });
    };

    const sampleAllTargets = (viewW: number, viewH: number) => {
      const plainCoords = sampleTextCoords(false, viewW, viewH);
      const crownedCoords = isAgrimaMode ? sampleTextCoords(true, viewW, viewH) : plainCoords;
      const maxPts = viewW < 640 ? 780 : 1200;
      const baseCoords = crownedCoords.length > 0 ? crownedCoords : plainCoords;
      const stride = Math.max(1, Math.ceil(baseCoords.length / maxPts));
      const pickedCrown = baseCoords.filter((_, idx) => idx % stride === 0);
      const count = Math.max(180, pickedCrown.length);
      const imgTargets = sampleSquadImageCoords(count, viewW, viewH);

      const golden = Math.PI * (3 - Math.sqrt(5));
      const cxScreen = viewW * 0.5;
      const cyScreen = viewH * 0.44;
      const heartScale = Math.min(viewW, viewH) * 0.0118;

      const prevParticles = particles;
      particles = Array.from({ length: count }).map((_, idx) => {
        const k = idx + 0.5;
        const ySph = 1 - (k / count) * 2;
        const rad = Math.sqrt(Math.max(0, 1 - ySph * ySph));
        const th = golden * k;

        const cPt = pickedCrown[idx % pickedCrown.length] || { x: 0, y: 0 };
        const nPt = plainCoords.length > 0 ? plainCoords[Math.floor((idx * plainCoords.length) / count) % plainCoords.length] : cPt;
        const iPt = imgTargets[idx % imgTargets.length];
        const prev = prevParticles[idx];

        // Heart parametric curve with concentric inner glow distribution
        const u = ((idx % Math.max(1, Math.floor(count * 0.75))) / Math.max(1, Math.floor(count * 0.75))) * Math.PI * 2;
        const shell = idx > count * 0.58 ? 0.42 + ((idx * 17) % 52) / 100 : 1.0;
        const hxRaw = 16 * Math.pow(Math.sin(u), 3);
        const hyRaw = -(13 * Math.cos(u) - 5 * Math.cos(2 * u) - 2 * Math.cos(3 * u) - Math.cos(4 * u));

        return {
          sx: Math.cos(th) * rad,
          sy: ySph,
          sz: Math.sin(th) * rad,
          ix: iPt.x,
          iy: iPt.y,
          iColor: iPt.color,
          nx: nPt.x,
          ny: nPt.y,
          hx: hxRaw * heartScale * shell,
          hy: hyRaw * heartScale * shell - 6,
          tx: cPt.x,
          ty: cPt.y,
          x: prev ? prev.x : cxScreen,
          y: prev ? prev.y : cyScreen,
          vx: prev ? prev.vx : 0,
          vy: prev ? prev.vy : 0,
          color: palette[idx % palette.length],
          size: idx % 9 === 0 ? 2.8 : 1.7 + (idx % 3) * 0.4,
          delay: Math.min(0.55, Math.abs(cPt.x) / Math.max(120, viewW * 0.36) + (idx % 11) * 0.012),
          phase: (idx * 0.37) % (Math.PI * 2),
        };
      });
    };

    const imgLoader = cachedSquadImgEl || new Image();
    cachedSquadImgEl = imgLoader;
    if (!imgLoader.src) imgLoader.src = '/squad-group.jpg';
    const applyLoadedSquadTargets = () => {
      squadImg = imgLoader;
      if (!disposed && particles.length > 0) {
        const freshTargets = sampleSquadImageCoords(particles.length, window.innerWidth, window.innerHeight);
        for (let idx = 0; idx < particles.length; idx++) {
          const iPt = freshTargets[idx % freshTargets.length];
          if (iPt) {
            particles[idx].ix = iPt.x;
            particles[idx].iy = iPt.y;
            particles[idx].iColor = iPt.color;
          }
        }
      }
    };
    if (imgLoader.complete && imgLoader.naturalWidth > 0) {
      squadImg = imgLoader;
    } else {
      imgLoader.onload = applyLoadedSquadTargets;
    }

    const handleResize = (forceInit = false) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (!forceInit && Math.abs(w - lastSizeRef.current.w) < 8 && Math.abs(h - lastSizeRef.current.h) < 16) {
        return;
      }
      lastSizeRef.current = { w, h };
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sampleAllTargets(w, h);
    };

    const onWindowResize = () => handleResize(false);
    handleResize(true);
    window.addEventListener('resize', onWindowResize);

    const startMs = performance.now();
    let prevStage: RevealStage = 'sphere';
    animCompleteRef.current = false;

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

      // Timeline:
      // Agrima (heart ON): sphere (0..2.5s) -> name (2.5..5.0s) -> image (5.0..9.1s) -> heart (9.1..11.6s) -> crowned (11.6s+)
      // Agrima (heart OFF): sphere (0..2.5s) -> name (2.5..5.1s) -> image (5.1..9.1s) -> crowned (9.1s+)
      // Everyone else: sphere (0..1.7s) -> image (1.7..5.8s) -> name (5.8s+)
      let curStage: RevealStage = 'sphere';
      if (isAgrimaMode && heartEnabled) {
        if (t < 2.5) curStage = 'sphere';
        else if (t < 5.0) curStage = 'name';
        else if (t < 9.1) curStage = 'image';
        else if (t < 11.6) curStage = 'heart';
        else curStage = 'crowned';
      } else if (isAgrimaMode) {
        if (t < 2.5) curStage = 'sphere';
        else if (t < 5.1) curStage = 'name';
        else if (t < 9.1) curStage = 'image';
        else curStage = 'crowned';
      } else {
        if (t < 1.7) curStage = 'sphere';
        else if (t < 5.8) curStage = 'image';
        else curStage = 'name';
      }
      if (curStage !== prevStage) {
        prevStage = curStage;
        setStage(curStage);
      }
      if (!animCompleteRef.current && t >= completionDelaySec) {
        animCompleteRef.current = true;
        setIsAnimationComplete(true);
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
      const spin = t * (curStage === 'sphere' ? 1.18 : 0.45);
      const cosY = Math.cos(spin);
      const sinY = Math.sin(spin);
      const cosX = Math.cos(Math.sin(t * 0.6) * 0.22);
      const sinX = Math.sin(Math.sin(t * 0.6) * 0.22);
      const focal = 520;

      // Smoothly reveal the rounded framed squad photo while particles settle into the 'image' stage
      const photoWindowAlpha = isAgrimaMode
        ? Math.max(0, Math.min(1, (t - 5.5) / 0.9)) * Math.max(0, Math.min(1, (8.9 - t) / 0.6))
        : Math.max(0, Math.min(1, (t - 2.2) / 0.9)) * Math.max(0, Math.min(1, (5.6 - t) / 0.6));

      if (photoWindowAlpha > 0.02 && squadImg && squadImg.complete && squadImg.naturalWidth > 0 && !exitState) {
        const px = cx - squadBox.w * 0.5;
        const py = cy - squadBox.h * 0.5;
        ctx.save();
        ctx.globalAlpha = photoWindowAlpha * 0.94 * (1 - exitProg);
        ctx.beginPath();
        ctx.roundRect(px, py, squadBox.w, squadBox.h, 20);
        ctx.clip();
        ctx.drawImage(squadImg, px, py, squadBox.w, squadBox.h);
        ctx.restore();

        ctx.save();
        ctx.globalAlpha = photoWindowAlpha * 0.72 * (1 - exitProg);
        ctx.strokeStyle = isAgrimaMode ? 'rgba(249, 168, 212, 0.85)' : 'rgba(125, 211, 252, 0.85)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(px, py, squadBox.w, squadBox.h, 20);
        ctx.stroke();
        ctx.restore();
      }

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

      const stageBlend = (sStart: number, dur = 1.15) => easeInOutCubic(Math.max(0, Math.min(1, (t - sStart) / dur)));
      const b1 = isAgrimaMode ? stageBlend(2.5) : stageBlend(1.7);
      const b2 = isAgrimaMode ? stageBlend(heartEnabled ? 5.0 : 5.1) : stageBlend(5.8);
      const b3 = isAgrimaMode && heartEnabled ? stageBlend(9.1) : 0;
      const b4 = isAgrimaMode ? stageBlend(heartEnabled ? 11.6 : 9.1) : 0;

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

        let targetX = sphX;
        let targetY = sphY;
        let activeColor = p.color;

        if (isAgrimaMode) {
          // sphere -> name (b1) -> image (b2) -> heart (b3) -> crowned (b4)
          const pNameX = cx + p.nx;
          const pNameY = cy + p.ny;
          const pImgX = cx + p.ix;
          const pImgY = cy + p.iy;
          const pHeartX = cx + p.hx;
          const pHeartY = cy + p.hy;
          const pCrownX = cx + p.tx;
          const pCrownY = cy + p.ty;

          const s1X = sphX + (pNameX - sphX) * b1;
          const s1Y = sphY + (pNameY - sphY) * b1;
          const s2X = s1X + (pImgX - s1X) * b2;
          const s2Y = s1Y + (pImgY - s1Y) * b2;
          const s3X = s2X + (pHeartX - s2X) * b3;
          const s3Y = s2Y + (pHeartY - s2Y) * b3;
          targetX = s3X + (pCrownX - s3X) * b4;
          targetY = s3Y + (pCrownY - s3Y) * b4;
          if (curStage === 'image') activeColor = p.iColor;
          else if (curStage === 'heart') activeColor = i % 2 === 0 ? '244, 63, 94' : '249, 168, 212';
        } else {
          // sphere -> image (b1) -> name (b2)
          const pImgX = cx + p.ix;
          const pImgY = cy + p.iy;
          const pNameX = cx + p.nx;
          const pNameY = cy + p.ny;

          const s1X = sphX + (pImgX - sphX) * b1;
          const s1Y = sphY + (pImgY - sphY) * b1;
          targetX = s1X + (pNameX - s1X) * b2;
          targetY = s1Y + (pNameY - s1Y) * b2;
          if (curStage === 'image') activeColor = p.iColor;
        }

        const beatScale = curStage === 'heart' ? 1 + Math.sin(t * 5.2) * 0.045 : 1;
        const homeX = cx + (targetX - cx) * beatScale;
        const homeY =
          cy +
          (targetY - cy) * beatScale +
          (curStage === 'name' || curStage === 'crowned' ? Math.sin(t * 2.2 + p.phase) * 1.3 : 0);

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

        p.vx += (homeX - p.x) * 0.16;
        p.vy += (homeY - p.y) * 0.16;
        p.vx *= 0.80;
        p.vy *= 0.80;
        p.x += p.vx;
        p.y += p.vy;

        const twinkle = 0.72 + 0.28 * Math.sin(t * 4.2 + p.phase);
        const depthAlpha = Math.max(0.32, Math.min(1, 0.56 + z2 * 0.44));
        const hideParticlesOverPhoto = curStage === 'image' ? Math.max(0.24, 1 - photoWindowAlpha * 0.72) : 1;
        const alpha = (curStage === 'sphere' ? depthAlpha : twinkle) * hideParticlesOverPhoto;

        ctx.fillStyle = `rgba(${activeColor}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(0.4, p.size), 0, Math.PI * 2);
        ctx.fill();
      }

      if ((curStage === 'name' || curStage === 'crowned' || curStage === 'heart') && !exitState) {
        ctx.strokeStyle = curStage === 'heart' ? 'rgba(244, 63, 94, 0.14)' : 'rgba(249, 168, 212, 0.11)';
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
      window.removeEventListener('resize', onWindowResize);
    };
  }, [firstName, isAgrimaMode, heartEnabled, replayNonce, completionDelaySec]);

  const handleEnterOverview = useCallback(
    (ox?: number, oy?: number) => {
      if (scatterExitRef.current) return;
      const burstX = ox ?? (typeof window !== 'undefined' ? window.innerWidth * 0.5 : 400);
      const burstY = oy ?? (typeof window !== 'undefined' ? window.innerHeight * 0.5 : 300);
      scatterExitRef.current = { startedAt: performance.now(), ox: burstX, oy: burstY };
      setIsScatteringOut(true);
      triggerBurst(burstX, burstY, 36);
      if (exitTimerRef.current !== null) window.clearTimeout(exitTimerRef.current);
      exitTimerRef.current = window.setTimeout(() => {
        onComplete();
      }, 540);
    },
    [onComplete, triggerBurst]
  );

  return (
    <div
      data-stage={stage}
      data-heart-enabled={String(heartEnabled)}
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

        triggerBurst(e.clientX, e.clientY, 22);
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

      {/* TOP PROTOCOL HEADER + CLEAN SMALL SKIP BUTTON */}
      <div className="relative z-10 w-full max-w-3xl px-4 sm:px-6 pt-4 sm:pt-5 flex items-center justify-between gap-2 text-[11px] font-mono">
        <span className="hidden sm:inline-block w-16" aria-hidden="true" />
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-pink-950/65 border border-pink-400/45 text-pink-200 uppercase tracking-widest">
          <span className="w-2 h-2 rounded-full bg-pink-400 animate-ping" />
          {stage === 'sphere'
            ? 'Celestial Sphere Orbit'
            : stage === 'image'
            ? 'CSE Squad Constellation'
            : stage === 'heart'
            ? 'Celestial Heartbeat'
            : stage === 'crowned'
            ? `Queen ${userName.split(' ')[0]} • Crowned`
            : `${userName.split(' ')[0]} • Stardust`}
        </span>
        <button
          type="button"
          data-testid="constellation-skip-btn"
          onClick={(e) => {
            e.stopPropagation();
            if (exitTimerRef.current !== null) {
              window.clearTimeout(exitTimerRef.current);
              exitTimerRef.current = null;
            }
            onComplete();
          }}
          className="px-3 py-1 rounded-full bg-white/10 hover:bg-pink-500/25 border border-white/20 hover:border-pink-300/60 text-pink-100 hover:text-white text-[11px] font-sans font-semibold tracking-wide transition cursor-pointer active:scale-95"
        >
          Skip →
        </button>
      </div>

      {/* BOTTOM STAGE TITLE, PRE-NAME EXPLORE TIP, INTERACTIVE RIPPLE HINT & ENTER OVERVIEW */}
      <div className="relative z-10 w-full max-w-lg px-5 pb-7 text-center space-y-3">
        {(stage === 'sphere' || (!isAgrimaMode && stage === 'image')) && (
          <div
            data-testid="celestial-explore-banner"
            className="mx-auto px-4 py-2.5 rounded-2xl bg-pink-950/70 backdrop-blur-md border border-pink-400/50 shadow-[0_0_26px_rgba(244,114,182,0.36)] animate-in fade-in duration-300"
          >
            <p className="text-[11px] sm:text-xs font-extrabold tracking-wide text-pink-100 uppercase leading-relaxed">
              ✨ Remember: You can ask ANYTHING to our website on the Chat Bar — notes, solved papers, timetables, music &amp; many other features to explore!!!
            </p>
          </div>
        )}
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-black font-serif tracking-wide bg-gradient-to-r from-pink-300 via-white to-amber-200 bg-clip-text text-transparent drop-shadow-[0_2px_16px_rgba(244,114,182,0.5)]">
            {stage === 'crowned'
              ? `Written in Stardust for ${userName.split(' ')[0]} 🌸👑`
              : stage === 'image'
              ? 'Our ABES Squad Forever 📸✨'
              : stage === 'heart'
              ? 'From the Heart in Stardust 💖✨'
              : stage === 'name' && !isAgrimaMode
              ? `Welcome to ikA's World, ${userName.split(' ')[0]} ✨`
              : `Illuminating ${userName.split(' ')[0]}'s Constellation...`}
          </h2>
          <p className="text-xs text-pink-100/85">
            {isAnimationComplete
              ? 'Constellation complete ✨ Click Enter Overview below to launch the portal!'
              : 'Tap anywhere for crystal stardust ripples while the constellation completes ✨'}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {isAnimationComplete && (
            <button
              type="button"
              data-testid="enter-overview-btn"
              onClick={(e) => handleEnterOverview(e.clientX || undefined, e.clientY || undefined)}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-pink-500 via-rose-500 to-amber-400 hover:from-pink-400 hover:to-amber-300 text-black font-extrabold text-xs sm:text-sm tracking-wide shadow-[0_0_26px_rgba(244,114,182,0.65)] cursor-pointer transition active:scale-95 animate-in fade-in zoom-in-95 duration-300 flex items-center gap-1.5"
            >
              <span>✨</span>
              <span>Enter Overview →</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              if (exitTimerRef.current !== null) {
                window.clearTimeout(exitTimerRef.current);
                exitTimerRef.current = null;
              }
              playCrystalChime();
              scatterExitRef.current = null;
              animCompleteRef.current = false;
              setIsScatteringOut(false);
              setIsAnimationComplete(false);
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
