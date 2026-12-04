'use client';

import React, { useEffect, useRef, useState } from 'react';

interface PixelParticle {
  // 3D Fibonacci sphere coordinates
  sx: number;
  sy: number;
  sz: number;
  // Target portrait 2D offset relative to canvas center
  tx: number;
  ty: number;
  // Color & stagger
  r: number;
  g: number;
  b: number;
  delay: number;
  spiralAngle: number;
  pixelSize: number;
  edgeMask: number;
}

export default function PixelSpherePortrait({
  userName = 'Agrima',
  imageSrc = '/agrima-portrait.jpg',
  onComplete,
}: {
  userName?: string;
  imageSrc?: string;
  onComplete: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({ x: 0, y: 0, active: false });
  const [phaseLabel, setPhaseLabel] = useState<'sphere' | 'morph' | 'revealed'>('sphere');
  const [replayNonce, setReplayNonce] = useState<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let isDisposed = false;
    let imgLoaded = false;
    const loadedImg = new Image();
    loadedImg.crossOrigin = 'anonymous';

    let particles: PixelParticle[] = [];
    let portraitSize = 280;
    let cellStep = 4;

    const buildParticlesFromImage = (img: HTMLImageElement, viewW: number, viewH: number) => {
      const minDim = Math.min(viewW, viewH);
      portraitSize = Math.max(210, Math.min(340, Math.floor(minDim * 0.62)));
      const gridCols = viewW < 640 ? 54 : 68;
      cellStep = portraitSize / gridCols;

      const off = document.createElement('canvas');
      off.width = gridCols;
      off.height = gridCols;
      const octx = off.getContext('2d');
      if (!octx) return;

      // Center-crop square cover draw
      const srcMin = Math.min(img.width || 400, img.height || 400);
      const sx0 = ((img.width || 400) - srcMin) * 0.5;
      const sy0 = ((img.height || 400) - srcMin) * 0.42;
      octx.drawImage(img, sx0, sy0, srcMin, srcMin, 0, 0, gridCols, gridCols);
      const pxData = octx.getImageData(0, 0, gridCols, gridCols).data;

      const totalCount = gridCols * gridCols;
      const goldenAngle = Math.PI * (3 - Math.sqrt(5));
      const newParticles: PixelParticle[] = [];

      let idx = 0;
      for (let row = 0; row < gridCols; row++) {
        for (let col = 0; col < gridCols; col++) {
          const offset = (row * gridCols + col) * 4;
          const r = pxData[offset];
          const g = pxData[offset + 1];
          const b = pxData[offset + 2];

          const nx = (col / (gridCols - 1)) * 2 - 1;
          const ny = (row / (gridCols - 1)) * 2 - 1;
          const radial = Math.hypot(nx, ny);
          // Skip outer corners softly to form an artistic rounded badge portrait
          if (radial > 1.16) {
            idx++;
            continue;
          }

          // Fibonacci sphere point distribution
          const k = idx + 0.5;
          const ySphere = 1 - (k / totalCount) * 2;
          const radiusAtY = Math.sqrt(Math.max(0, 1 - ySphere * ySphere));
          const theta = goldenAngle * k;
          const sx = Math.cos(theta) * radiusAtY;
          const sz = Math.sin(theta) * radiusAtY;

          const tx = nx * (portraitSize * 0.5);
          const ty = ny * (portraitSize * 0.5);
          const lum = (r * 0.299 + g * 0.587 + b * 0.114) / 255;

          // Center face forms slightly earlier, rim sparkles lock right after
          const delay = Math.min(0.82, radial * 0.52 + (1 - lum) * 0.18 + ((idx % 17) / 17) * 0.12);

          newParticles.push({
            sx,
            sy: ySphere,
            sz,
            tx,
            ty,
            r,
            g,
            b,
            delay,
            spiralAngle: (Math.atan2(ny, nx) + Math.PI) * 1.5,
            pixelSize: cellStep * 1.06,
            edgeMask: radial > 0.94 ? Math.max(0.2, 1 - (radial - 0.94) / 0.24) : 1,
          });
          idx++;
        }
      }
      particles = newParticles;
    };

    const resizeAndRebuild = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (imgLoaded) {
        buildParticlesFromImage(loadedImg, w, h);
      }
    };

    loadedImg.onload = () => {
      if (isDisposed) return;
      imgLoaded = true;
      resizeAndRebuild();
    };
    loadedImg.src = imageSrc;

    window.addEventListener('resize', resizeAndRebuild);

    const startTime = performance.now();
    let lastStage: 'sphere' | 'morph' | 'revealed' = 'sphere';

    const SPHERE_HOLD_SEC = 2.2;
    const MORPH_DUR_SEC = 3.1;

    const easeInOutCubic = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

    const renderFrame = (nowMs: number) => {
      if (isDisposed) return;
      const elapsed = (nowMs - startTime) * 0.001;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const cx = w * 0.5;
      const cy = h * 0.45;

      // Update phase badge cleanly without excessive state updates
      const nextStage: 'sphere' | 'morph' | 'revealed' =
        elapsed < SPHERE_HOLD_SEC
          ? 'sphere'
          : elapsed < SPHERE_HOLD_SEC + MORPH_DUR_SEC
          ? 'morph'
          : 'revealed';
      if (nextStage !== lastStage) {
        lastStage = nextStage;
        setPhaseLabel(nextStage);
      }

      // Death Note Sakura & Crimson backdrop
      ctx.clearRect(0, 0, w, h);
      const bg = ctx.createRadialGradient(cx, cy, 24, cx, cy, Math.max(w, h) * 0.72);
      bg.addColorStop(0, 'rgba(190, 24, 93, 0.24)');
      bg.addColorStop(0.45, 'rgba(69, 10, 28, 0.42)');
      bg.addColorStop(1, 'rgba(4, 2, 8, 0.96)');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      if (particles.length > 0) {
        const sphereRadius = Math.min(w, h) * 0.23;
        const globalMorph = Math.max(0, Math.min(1, (elapsed - SPHERE_HOLD_SEC) / MORPH_DUR_SEC));
        const spinSpeed = elapsed < SPHERE_HOLD_SEC ? 1.05 : Math.max(0.15, 1.05 * (1 - globalMorph));
        const rotY = elapsed * spinSpeed + (pointerRef.current.active ? pointerRef.current.x * 0.4 : 0);
        const rotX = Math.sin(elapsed * 0.7) * 0.24 + (pointerRef.current.active ? pointerRef.current.y * 0.25 : 0);

        const cosY = Math.cos(rotY);
        const sinY = Math.sin(rotY);
        const cosX = Math.cos(rotX);
        const sinX = Math.sin(rotX);
        const focal = 520;

        // Sort back-to-front only while sphere has significant 3D depth
        const renderList: Array<{
          px: number;
          py: number;
          zDepth: number;
          size: number;
          r: number;
          g: number;
          b: number;
          alpha: number;
        }> = [];

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];

          // Rotate 3D sphere coordinates
          const x1 = p.sx * cosY - p.sz * sinY;
          const z1 = p.sx * sinY + p.sz * cosY;
          const y2 = p.sy * cosX - z1 * sinX;
          const z2 = p.sy * sinX + z1 * cosX;

          const persp = focal / (focal - z2 * sphereRadius * 0.75);
          const sphereScreenX = cx + x1 * sphereRadius * persp;
          const sphereScreenY = cy + y2 * sphereRadius * persp;

          // Individual pixel morph progress staggered smoothly across particles
          const localProgress = Math.max(0, Math.min(1, (globalMorph * 1.78 - p.delay) / 0.85));
          const eased = easeInOutCubic(localProgress);

          // Swirling arc during mid-flight
          const arcAmp = Math.sin(eased * Math.PI) * 58;
          const arcX = Math.cos(p.spiralAngle + elapsed * 3.5) * arcAmp;
          const arcY = Math.sin(p.spiralAngle + elapsed * 3.5) * arcAmp;

          let drawX = sphereScreenX + (cx + p.tx - sphereScreenX) * eased + arcX;
          let drawY = sphereScreenY + (cy + p.ty - sphereScreenY) * eased + arcY;

          // Interactive cursor ripple once assembled
          if (pointerRef.current.active && eased > 0.85) {
            const mx = (pointerRef.current.x * 0.5 + 0.5) * w;
            const my = (pointerRef.current.y * 0.5 + 0.5) * h;
            const dx = drawX - mx;
            const dy = drawY - my;
            const dist = Math.hypot(dx, dy);
            if (dist < 68 && dist > 1) {
              const push = ((68 - dist) / 68) * 14 * eased;
              drawX += (dx / dist) * push;
              drawY += (dy / dist) * push;
            }
          }

          const spherePxSize = Math.max(2.1, cellStep * 0.78 * persp);
          const finalSize = spherePxSize + (p.pixelSize - spherePxSize) * eased;
          const depthAlpha = Math.max(0.28, Math.min(1, 0.55 + z2 * 0.45));
          const alpha = (depthAlpha + (p.edgeMask - depthAlpha) * eased);

          renderList.push({
            px: drawX,
            py: drawY,
            zDepth: z2 * (1 - eased),
            size: finalSize,
            r: p.r,
            g: p.g,
            b: p.b,
            alpha,
          });
        }

        if (globalMorph < 0.92) {
          renderList.sort((a, b) => a.zDepth - b.zDepth);
        }

        // Glow ring around assembling frame
        if (globalMorph > 0.35) {
          const haloAlpha = Math.min(0.65, (globalMorph - 0.35) * 0.9);
          ctx.save();
          ctx.beginPath();
          ctx.arc(cx, cy, portraitSize * 0.53, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(244, 114, 182, ${haloAlpha})`;
          ctx.lineWidth = 2.5;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(cx, cy, portraitSize * 0.56, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(220, 38, 38, ${haloAlpha * 0.55})`;
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.restore();
        }

        for (let i = 0; i < renderList.length; i++) {
          const item = renderList[i];
          ctx.fillStyle = `rgba(${item.r}, ${item.g}, ${item.b}, ${item.alpha})`;
          ctx.fillRect(item.px - item.size * 0.5, item.py - item.size * 0.5, item.size, item.size);
        }

        // Crisp high-res portrait polish blend after pixels finish landing
        if (elapsed > SPHERE_HOLD_SEC + MORPH_DUR_SEC * 0.9) {
          const revealBlend = Math.min(
            0.94,
            (elapsed - (SPHERE_HOLD_SEC + MORPH_DUR_SEC * 0.9)) / 1.1
          );
          if (revealBlend > 0.01 && imgLoaded) {
            ctx.save();
            ctx.globalAlpha = revealBlend;
            ctx.beginPath();
            ctx.arc(cx, cy, portraitSize * 0.5, 0, Math.PI * 2);
            ctx.clip();
            const srcMin = Math.min(loadedImg.width || 400, loadedImg.height || 400);
            const sx0 = ((loadedImg.width || 400) - srcMin) * 0.5;
            const sy0 = ((loadedImg.height || 400) - srcMin) * 0.42;
            ctx.drawImage(
              loadedImg,
              sx0,
              sy0,
              srcMin,
              srcMin,
              cx - portraitSize * 0.5,
              cy - portraitSize * 0.5,
              portraitSize,
              portraitSize
            );
            ctx.restore();
          }
        }
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      isDisposed = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resizeAndRebuild);
    };
  }, [imageSrc, replayNonce]);

  const firstName = userName.split(' ')[0] || 'Agrima';

  return (
    <div
      className="fixed inset-0 z-[950] bg-[#040208] flex flex-col items-center justify-between overflow-hidden select-none"
      onPointerMove={(e) => {
        pointerRef.current = {
          x: (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1,
          y: (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1,
          active: true,
        };
      }}
      onPointerLeave={() => {
        pointerRef.current.active = false;
      }}
    >
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block" />

      {/* TOP PROTOCOL HEADER */}
      <div className="relative z-10 w-full max-w-2xl px-5 pt-5 flex items-center justify-between text-[11px] font-mono">
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-pink-950/60 border border-pink-400/40 text-pink-200 uppercase tracking-widest">
          <span className="w-2 h-2 rounded-full bg-pink-400 animate-ping" />
          {phaseLabel === 'sphere'
            ? 'Orbital Pixel Sphere'
            : phaseLabel === 'morph'
            ? 'Pixel-by-Pixel Formation'
            : `${firstName} • Crowned in ikA's World`}
        </span>
        <button
          type="button"
          onClick={onComplete}
          className="px-3 py-1 rounded-full bg-white/10 hover:bg-pink-500/25 border border-white/15 hover:border-pink-400/50 text-slate-200 hover:text-white cursor-pointer transition"
        >
          Skip →
        </button>
      </div>

      {/* BOTTOM REVEAL CARD & CONTROLS */}
      <div className="relative z-10 w-full max-w-lg px-5 pb-7 text-center space-y-3">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-black font-serif tracking-wide bg-gradient-to-r from-pink-300 via-white to-rose-300 bg-clip-text text-transparent drop-shadow-[0_2px_16px_rgba(244,114,182,0.5)]">
            {phaseLabel === 'revealed'
              ? `Welcome to ikA's World, ${firstName} 🌸✨`
              : `Synchronizing ${firstName}'s Pixels...`}
          </h2>
          <p className="text-xs text-pink-100/80">
            {phaseLabel === 'sphere'
              ? 'Gathering every pixel into a rotating 3D sphere...'
              : phaseLabel === 'morph'
              ? 'Transforming 3D sphere particles pixel-by-pixel into portrait...'
              : 'Hover or tap around your glowing pixel halo, or enter the portal below!'}
          </p>
        </div>

        <div className="flex items-center justify-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={() => {
              setPhaseLabel('sphere');
              setReplayNonce((n) => n + 1);
            }}
            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold text-white cursor-pointer transition active:scale-95"
          >
            ↻ Replay Sphere Morph
          </button>
          <button
            type="button"
            onClick={onComplete}
            className="px-5 py-2 rounded-xl bg-gradient-to-r from-pink-500 via-rose-500 to-red-500 hover:from-pink-400 hover:to-red-400 text-white text-xs font-bold shadow-[0_0_24px_rgba(236,72,153,0.5)] cursor-pointer transition active:scale-95"
          >
            ✨ Enter Overview →
          </button>
        </div>
      </div>
    </div>
  );
}
