'use client';

import React from 'react';
import type { SkyThemeVariant } from '@/components/CinematicSkyBackground';

export default function RyukChatboxPerch({
  themeVariant = 'death_note',
  isNightHorror = true,
}: {
  themeVariant?: SkyThemeVariant;
  isNightHorror?: boolean;
}) {
  const rimRgb =
    themeVariant === 'sakura_pink'
      ? '244, 114, 182'
      : themeVariant === 'l_sapphire'
      ? '56, 189, 248'
      : themeVariant === 'kira_gold'
      ? '251, 191, 36'
      : '249, 115, 22';

  const auraAlpha = isNightHorror ? 0.72 : 0.48;

  return (
    <div
      className="pointer-events-none select-none absolute -top-[92px] sm:-top-[126px] right-1 sm:right-4 z-20 w-[118px] sm:w-[162px]"
      aria-hidden="true"
      style={{
        animation: 'ryukDescendPerch 1.1s cubic-bezier(0.22, 1, 0.36, 1) both',
        willChange: 'transform, opacity',
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/ryuk-perch.png"
        alt=""
        draggable={false}
        className="w-full h-auto block object-contain"
        style={{
          filter: `drop-shadow(0 0 12px rgba(${rimRgb}, ${auraAlpha})) drop-shadow(0 8px 14px rgba(0,0,0,0.85))`,
          animation: 'ryukBodyFloat 4.4s ease-in-out infinite',
        }}
      />
    </div>
  );
}
