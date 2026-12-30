'use client';

import React, { useEffect, useRef } from 'react';
import type { SkyThemeVariant } from '@/components/CinematicSkyBackground';

interface LaptopAuroraBackgroundProps {
  active: boolean;
  themeVariant: SkyThemeVariant;
}

const THEME_PALETTES: Record<
  SkyThemeVariant,
  { base: string; glow1: string; glow2: string; glow3: string; ridge: string; star: string }
> = {
  death_note: {
    base: 'radial-gradient(ellipse at 50% 0%, #1a0b1e 0%, #090710 52%, #030308 100%)',
    glow1: 'rgba(225, 29, 72, 0.30)',
    glow2: 'rgba(99, 102, 241, 0.28)',
    glow3: 'rgba(14, 165, 233, 0.18)',
    ridge: '#07060d',
    star: 'rgba(255, 241, 242, 0.85)',
  },
  sakura_pink: {
    base: 'radial-gradient(ellipse at 50% 0%, #240f25 0%, #100816 55%, #06030a 100%)',
    glow1: 'rgba(244, 114, 182, 0.32)',
    glow2: 'rgba(167, 139, 250, 0.26)',
    glow3: 'rgba(251, 146, 60, 0.16)',
    ridge: '#0c0511',
    star: 'rgba(255, 228, 246, 0.88)',
  },
  l_sapphire: {
    base: 'radial-gradient(ellipse at 50% 0%, #081c2e 0%, #040d1b 55%, #02060d 100%)',
    glow1: 'rgba(14, 165, 233, 0.32)',
    glow2: 'rgba(99, 102, 241, 0.26)',
    glow3: 'rgba(45, 212, 191, 0.20)',
    ridge: '#030812',
    star: 'rgba(224, 242, 254, 0.88)',
  },
  kira_gold: {
    base: 'radial-gradient(ellipse at 50% 0%, #231808 0%, #100a04 55%, #060402 100%)',
    glow1: 'rgba(245, 158, 11, 0.30)',
    glow2: 'rgba(234, 88, 12, 0.22)',
    glow3: 'rgba(253, 224, 71, 0.16)',
    ridge: '#0a0703',
    star: 'rgba(254, 249, 195, 0.85)',
  },
  neon_emerald: {
    base: 'radial-gradient(ellipse at 50% 0%, #072019 0%, #03100d 55%, #020806 100%)',
    glow1: 'rgba(16, 185, 129, 0.30)',
    glow2: 'rgba(6, 182, 212, 0.26)',
    glow3: 'rgba(99, 102, 241, 0.18)',
    ridge: '#020b09',
    star: 'rgba(209, 250, 229, 0.85)',
  },
};

export default function LaptopAuroraBackground({ active, themeVariant }: LaptopAuroraBackgroundProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pal = THEME_PALETTES[themeVariant] || THEME_PALETTES.death_note;

  useEffect(() => {
    if (!active || typeof window === 'undefined') return;
    const el = containerRef.current;
    if (!el) return;
    const onMove = (e: MouseEvent) => {
      const x = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 24;
      const y = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 14;
      el.style.setProperty('--aurora-px', `${x.toFixed(1)}px`);
      el.style.setProperty('--aurora-py', `${y.toFixed(1)}px`);
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, [active]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      data-testid="laptop-aurora-bg"
      className={`fixed inset-0 z-0 pointer-events-none overflow-hidden hidden md:block transition-opacity duration-700 ${
        active ? 'opacity-100' : 'opacity-0'
      }`}
      style={{ background: pal.base }}
    >
      {/* Smooth drifting Aurora ribbons (GPU transform only — 0 CDN bytes) */}
      <div
        className="absolute -top-[18%] -left-[12%] w-[78vw] h-[68vh] rounded-full blur-[100px] animate-pulse"
        style={{
          background: `radial-gradient(circle, ${pal.glow1} 0%, transparent 70%)`,
          transform: 'translate3d(var(--aurora-px, 0px), var(--aurora-py, 0px), 0)',
          animationDuration: '11s',
        }}
      />
      <div
        className="absolute top-[8%] -right-[14%] w-[68vw] h-[64vh] rounded-full blur-[110px] animate-pulse"
        style={{
          background: `radial-gradient(circle, ${pal.glow2} 0%, transparent 70%)`,
          transform: 'translate3d(calc(var(--aurora-px, 0px) * -0.7), calc(var(--aurora-py, 0px) * 0.6), 0)',
          animationDuration: '14s',
          animationDelay: '2s',
        }}
      />
      <div
        className="absolute bottom-[12%] left-[18%] w-[58vw] h-[44vh] rounded-full blur-[105px] animate-pulse"
        style={{
          background: `radial-gradient(circle, ${pal.glow3} 0%, transparent 72%)`,
          transform: 'translate3d(calc(var(--aurora-px, 0px) * 0.45), calc(var(--aurora-py, 0px) * -0.5), 0)',
          animationDuration: '17s',
          animationDelay: '4s',
        }}
      />

      {/* Crisp minimal starfield */}
      <svg className="absolute inset-0 w-full h-full opacity-70" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
        {[
          [92, 118, 1.4], [214, 68, 1.1], [348, 184, 1.6], [492, 92, 1.2], [612, 142, 1.0],
          [740, 56, 1.5], [886, 128, 1.2], [1024, 78, 1.7], [1166, 162, 1.1], [1310, 96, 1.5],
          [148, 290, 1.1], [412, 260, 0.9], [688, 240, 1.3], [952, 272, 1.0], [1238, 286, 1.4],
          [268, 390, 0.9], [548, 340, 1.2], [818, 355, 0.9], [1110, 385, 1.1], [1372, 245, 1.2],
          [64, 198, 1.0], [1394, 140, 1.3], [790, 192, 1.1], [460, 165, 1.4], [1072, 224, 0.9],
        ].map(([cx, cy, r], i) => (
          <circle
            key={i}
            cx={cx}
            cy={cy}
            r={r}
            fill={pal.star}
            opacity={0.45 + ((i * 19) % 55) / 100}
          />
        ))}
      </svg>

      {/* Subtle architectural perspective horizon grid */}
      <div
        className="absolute inset-x-0 bottom-0 h-[42%]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)',
          backgroundSize: '64px 44px',
          maskImage: 'linear-gradient(to top, rgba(0,0,0,0.65) 0%, transparent 90%)',
          WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,0.65) 0%, transparent 90%)',
        }}
      />

      {/* Calm layered obsidian ridge silhouettes */}
      <svg
        className="absolute inset-x-0 bottom-0 w-full h-[30%] opacity-90"
        viewBox="0 0 1440 280"
        preserveAspectRatio="none"
      >
        <path
          d="M0,210 C180,140 360,185 560,130 C760,75 960,155 1180,112 C1310,88 1390,115 1440,128 L1440,280 L0,280 Z"
          fill={pal.ridge}
          opacity="0.58"
        />
        <path
          d="M0,242 C220,188 420,235 660,182 C900,130 1120,210 1440,168 L1440,280 L0,280 Z"
          fill={pal.ridge}
          opacity="0.92"
        />
      </svg>

      {/* Subtle top-down readability vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0.08) 0%, rgba(0,0,0,0.48) 100%)',
        }}
      />
    </div>
  );
}
