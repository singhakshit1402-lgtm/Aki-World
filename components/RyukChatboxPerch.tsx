'use client';

import React from 'react';
import type { SkyThemeVariant } from '@/components/CinematicSkyBackground';

export default function RyukChatboxPerch({
  themeVariant = 'death_note',
  placement = 'overview',
}: {
  themeVariant?: SkyThemeVariant;
  isNightHorror?: boolean;
  placement?: 'overview' | 'chatbar';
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
      ? '-top-[74px] sm:-top-[92px] right-0 sm:-right-2 w-[92px] sm:w-[116px]'
      : '-top-[90px] sm:-top-[120px] md:-top-[134px] right-0 sm:-right-2 md:-right-6 w-[118px] sm:w-[154px] md:w-[172px]';

  return (
    <div
      className={`pointer-events-none select-none absolute z-20 ${posClasses}`}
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
