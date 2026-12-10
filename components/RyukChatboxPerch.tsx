'use client';

import React from 'react';
import type { SkyThemeVariant } from '@/components/CinematicSkyBackground';

export default function RyukChatboxPerch({
  themeVariant = 'death_note',
  placement = 'overview',
  hasMusicBar = false,
}: {
  themeVariant?: SkyThemeVariant;
  isNightHorror?: boolean;
  placement?: 'overview' | 'chatbar';
  hasMusicBar?: boolean;
}) {
  const rimRgb =
    themeVariant === 'sakura_pink'
      ? '244, 114, 182'
      : themeVariant === 'l_sapphire'
      ? '56, 189, 248'
      : themeVariant === 'kira_gold'
      ? '251, 191, 36'
      : '249, 115, 22';

  const posClasses =
    placement === 'chatbar'
      ? hasMusicBar
        ? '-top-[119px] sm:-top-[135px] right-1 w-[48px] sm:w-[60px]'
        : '-top-[46px] sm:-top-[58px] right-1 w-[48px] sm:w-[60px]'
      : '-top-[86px] sm:-top-[106px] md:-top-[116px] right-0 sm:-right-2 w-[108px] sm:w-[134px] md:w-[148px]';

  return (
    <div
      data-testid={placement === 'chatbar' ? 'chat-ryuk-perch' : 'overview-ryuk-perch'}
      className={`pointer-events-none select-none absolute z-20 transition-all duration-300 ${posClasses}`}
      aria-hidden="true"
      style={{
        animation: 'ryukDescendPerch 1.05s cubic-bezier(0.22, 1, 0.36, 1) both',
        willChange: 'transform, opacity',
      }}
    >
      <div
        id="ryukAppleGlow"
        className="relative w-full"
        style={{
          animation: 'ryukBodyFloat 4.6s ease-in-out infinite',
          filter: `drop-shadow(0 0 12px rgba(${rimRgb}, 0.55)) drop-shadow(0 10px 18px rgba(0, 0, 0, 0.85))`,
        }}
      >
        <img
          src="/ryuk-perch.png"
          alt=""
          draggable={false}
          className="w-full h-auto block select-none"
        />
      </div>
    </div>
  );
}
