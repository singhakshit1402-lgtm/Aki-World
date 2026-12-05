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
      : '239, 68, 68';

  const auraAlpha = isNightHorror ? 0.85 : 0.62;

  return (
    <div
      className="pointer-events-none select-none absolute -top-[62px] sm:-top-[82px] right-3 sm:right-7 z-20 w-[132px] h-[76px] sm:w-[174px] sm:h-[100px]"
      aria-hidden="true"
      style={{
        animation: 'ryukDescendPerch 1.35s cubic-bezier(0.22, 1, 0.36, 1) both',
        willChange: 'transform, opacity',
      }}
    >
      <svg
        viewBox="0 0 240 140"
        className="w-full h-full overflow-visible"
        style={{
          filter: `drop-shadow(0 0 12px rgba(${rimRgb}, ${auraAlpha})) drop-shadow(0 6px 14px rgba(0,0,0,0.9))`,
          animation: 'ryukBodyFloat 4.2s ease-in-out infinite',
        }}
      >
        <defs>
          <radialGradient id="ryukShadowAura" cx="52%" cy="46%" r="52%">
            <stop offset="0%" stopColor={`rgba(${rimRgb}, ${isNightHorror ? 0.44 : 0.28})`} />
            <stop offset="55%" stopColor="rgba(88, 28, 135, 0.16)" />
            <stop offset="100%" stopColor="rgba(0, 0, 0, 0)" />
          </radialGradient>
          <radialGradient id="ryukAppleGlow" cx="38%" cy="32%" r="65%">
            <stop offset="0%" stopColor="#fca5a5" />
            <stop offset="35%" stopColor="#ef4444" />
            <stop offset="85%" stopColor="#991b1b" />
            <stop offset="100%" stopColor="#450a0a" />
          </radialGradient>
        </defs>

        {/* Eerie Supernatural Shadow Halo Behind Perched Ryuk */}
        <ellipse cx="122" cy="70" rx="88" ry="54" fill="url(#ryukShadowAura)" />

        {/* Left Shinigami Feathered Wing */}
        <g style={{ animation: 'ryukWingFlutter 3.8s ease-in-out infinite', transformOrigin: '112px 72px' }}>
          <path
            d="M114 70 C88 46, 54 22, 14 26 C30 37, 37 44, 21 48 C40 53, 47 59, 31 66 C52 69, 64 73, 46 82 C68 83, 88 84, 108 88 Z"
            fill="#060408"
            stroke={`rgba(${rimRgb}, 0.58)`}
            strokeWidth="1.2"
          />
          <path d="M98 67 L44 37 M95 74 L48 56 M98 80 L58 75" stroke={`rgba(${rimRgb}, 0.28)`} strokeWidth="0.9" />
        </g>

        {/* Right Shinigami Feathered Wing */}
        <g style={{ animation: 'ryukWingFlutterRight 3.8s ease-in-out infinite', transformOrigin: '138px 72px' }}>
          <path
            d="M136 70 C162 42, 192 22, 226 30 C210 40, 204 47, 219 52 C201 56, 195 62, 210 69 C189 72, 178 76, 196 84 C174 84, 155 86, 138 90 Z"
            fill="#060408"
            stroke={`rgba(${rimRgb}, 0.58)`}
            strokeWidth="1.2"
          />
          <path d="M148 67 L199 40 M151 74 L196 58 M147 81 L184 76" stroke={`rgba(${rimRgb}, 0.28)`} strokeWidth="0.9" />
        </g>

        {/* Shadowy Wisps & Cloak Tails Resting Across Top Rim of Chatbox */}
        <path
          d="M90 124 C74 128, 60 132, 46 131 C64 134, 80 135, 95 131 Z"
          fill="#050307"
          stroke={`rgba(${rimRgb}, 0.4)`}
          strokeWidth="0.8"
        />
        <path
          d="M148 123 C166 127, 182 132, 196 130 C178 135, 162 135, 144 130 Z"
          fill="#050307"
          stroke={`rgba(${rimRgb}, 0.4)`}
          strokeWidth="0.8"
        />

        {/* Perched Crouching Shinigami Legs & Boots Resting on Chatbox Border */}
        <path
          d="M104 98 C91 101, 86 113, 94 126 C99 130, 108 130, 113 126 L112 111 L123 108 L131 127 C138 131, 148 130, 153 125 C154 114, 145 101, 134 97 Z"
          fill="#060409"
          stroke={`rgba(${rimRgb}, 0.65)`}
          strokeWidth="1.2"
        />

        {/* Hunched Torso, High Collar & Feather Boa Shoulders */}
        <path
          d="M104 68 C97 79, 98 96, 106 105 L136 105 C144 95, 147 78, 138 66 C133 61, 111 61, 104 68 Z"
          fill="#050308"
          stroke={`rgba(${rimRgb}, 0.68)`}
          strokeWidth="1.25"
        />
        {/* Jagged Shoulder Feathers */}
        <path
          d="M98 67 L89 60 L99 58 L95 50 L108 55 L114 48 L124 54 L132 47 L138 56 L150 51 L145 61 L153 66 C141 71, 108 71, 98 67 Z"
          fill="#07050a"
          stroke={`rgba(${rimRgb}, 0.5)`}
          strokeWidth="1"
        />

        {/* Ryuk Spiky Hair & Head Silhouette */}
        <g>
          <path
            d="M111 49 C104 42, 102 32, 107 24 L102 15 L112 20 L114 7 L121 17 L128 6 L130 18 L140 12 L136 24 L145 25 C142 35, 137 45, 129 51 C124 55, 115 54, 111 49 Z"
            fill="#040207"
            stroke={`rgba(${rimRgb}, 0.78)`}
            strokeWidth="1.25"
          />
          {/* Glowing Menacing Shinigami Eyes */}
          <g style={{ animation: 'ryukEyeGlow 4.5s ease-in-out infinite', transformOrigin: '122px 35px' }}>
            <path d="M113 34 L120 36 L114 37 Z" fill="#fde047" />
            <circle cx="116.5" cy="35.5" r="1.1" fill="#ef4444" />
            <path d="M132 34 L125 36 L131 37 Z" fill="#fde047" />
            <circle cx="128.5" cy="35.5" r="1.1" fill="#ef4444" />
          </g>
          {/* Wide Sinister Grin */}
          <path
            d="M112 43 Q122 48 133 43 Q122 45 112 43 Z"
            fill="#e2e8f0"
            opacity="0.82"
          />
        </g>

        {/* Long Clawed Arm Lifting & Eating the Glowing Crimson Apple */}
        <g style={{ animation: 'ryukAppleArmMunch 3.6s ease-in-out infinite', transformOrigin: '134px 74px' }}>
          {/* Bent Arm Silhouette */}
          <path
            d="M136 69 C150 74, 152 84, 139 87 C128 89, 120 79, 114 67 L119 63 C124 72, 131 78, 139 78 C142 78, 141 74, 133 73 Z"
            fill="#060409"
            stroke={`rgba(${rimRgb}, 0.65)`}
            strokeWidth="1.1"
          />
          {/* Glowing Red Apple in Clawed Hand (with Bite Mark Notch!) */}
          <g transform="translate(107, 50)">
            <circle cx="7" cy="7" r="9.5" fill="rgba(239,68,68,0.28)" />
            <path
              d="M7 2.2 C4.2 1.4, 1 3.6, 1 7.2 C1 11.1, 4.2 13.5, 7 12.6 C8.7 13.3, 10.6 12.4, 11.7 10.6 C9.6 9.8, 9.5 6.8, 11.6 5.6 C10.7 3.2, 8.8 1.6, 7 2.2 Z"
              fill="url(#ryukAppleGlow)"
              stroke="#fecaca"
              strokeWidth="0.6"
            />
            {/* Apple Stem & Leaf */}
            <path d="M7 2.3 Q7.5 -0.8 9.2 -1.2" stroke="#78350f" strokeWidth="1.2" fill="none" />
            <ellipse cx="9.6" cy="0.3" rx="2.3" ry="1.1" transform="rotate(-22 9.6 0.3)" fill="#22c55e" />
            {/* Specular Shine */}
            <ellipse cx="4.2" cy="5.5" rx="1.1" ry="2.2" transform="rotate(-15 4.2 5.5)" fill="#ffffff" opacity="0.55" />
          </g>
        </g>

        {/* Floating Apple Bite Sparks when Ryuk Munches */}
        <g style={{ animation: 'ryukBiteSpark 3.6s ease-in-out infinite' }}>
          <circle cx="110" cy="48" r="1.4" fill="#fca5a5" />
          <circle cx="116" cy="44" r="1.1" fill="#fde047" />
          <circle cx="105" cy="53" r="1" fill="#ef4444" />
        </g>
      </svg>
    </div>
  );
}
