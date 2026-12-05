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

  const auraAlpha = isNightHorror ? 0.86 : 0.65;

  return (
    <div
      className="pointer-events-none select-none absolute -top-[88px] sm:-top-[118px] right-1 sm:right-3 md:-right-2 z-20 w-[132px] h-[108px] sm:w-[176px] sm:h-[144px]"
      aria-hidden="true"
      style={{
        animation: 'ryukDescendPerch 1.25s cubic-bezier(0.22, 1, 0.36, 1) both',
        willChange: 'transform, opacity',
      }}
    >
      <svg
        viewBox="0 0 240 200"
        className="w-full h-full overflow-visible"
        style={{
          filter: `drop-shadow(0 0 11px rgba(${rimRgb}, ${auraAlpha})) drop-shadow(0 8px 16px rgba(0,0,0,0.92))`,
          animation: 'ryukBodyFloat 4.4s ease-in-out infinite',
        }}
      >
        <defs>
          <radialGradient id="ryukShadowAura" cx="54%" cy="56%" r="50%">
            <stop offset="0%" stopColor={`rgba(${rimRgb}, ${isNightHorror ? 0.42 : 0.28})`} />
            <stop offset="65%" stopColor="rgba(127, 29, 29, 0.14)" />
            <stop offset="100%" stopColor="rgba(0, 0, 0, 0)" />
          </radialGradient>
          <radialGradient id="ryukAppleGlow" cx="38%" cy="32%" r="65%">
            <stop offset="0%" stopColor="#fca5a5" />
            <stop offset="35%" stopColor="#ef4444" />
            <stop offset="85%" stopColor="#991b1b" />
            <stop offset="100%" stopColor="#450a0a" />
          </radialGradient>
        </defs>

        {/* Eerie Backlit Halo Behind Perched Side-Pose Ryuk */}
        <ellipse cx="132" cy="112" rx="88" ry="62" fill="url(#ryukShadowAura)" />

        {/* HUGE TOWERING SWEPT-UP SHINIGAMI FEATHERED WINGS (Reference Pose #2) */}
        <g style={{ animation: 'ryukWingFlutterRight 4.0s ease-in-out infinite', transformOrigin: '144px 110px' }}>
          {/* Primary tall swept wing sweeping up-right */}
          <path
            d="M142 114 C148 76, 166 36, 198 6 C192 26, 189 40, 208 26 C198 46, 196 58, 214 48 C202 68, 196 80, 215 76 C199 91, 191 102, 209 102 C192 112, 184 120, 198 126 C178 131, 162 132, 146 130 Z"
            fill="#07080e"
            stroke={`rgba(${rimRgb}, 0.62)`}
            strokeWidth="1.25"
          />
          {/* Inner feather texture streaks */}
          <path
            d="M150 112 L192 28 M153 116 L202 52 M154 121 L204 82 M153 126 L196 108"
            stroke="#1e293b"
            strokeWidth="1.3"
          />
          {/* Secondary fanned upper wing layer */}
          <path
            d="M136 106 C138 78, 152 46, 178 22 C173 42, 174 56, 188 46 C179 66, 175 82, 186 88 C168 100, 154 110, 136 106 Z"
            fill="#0c0e17"
            stroke={`rgba(${rimRgb}, 0.42)`}
            strokeWidth="1"
          />
        </g>

        {/* Belt Buckle, Skull Charm & Dangling Side Chain (Reference Pose #1 & #2) */}
        <path
          d="M126 142 Q150 156 168 172"
          stroke="#cbd5e1"
          strokeWidth="1.6"
          strokeDasharray="3 3"
          fill="none"
          opacity="0.72"
        />
        <ellipse cx="144" cy="143" rx="6" ry="4" fill="#94a3b8" stroke="#0f172a" strokeWidth="1" />

        {/* HUNCHED CROUCHED SIDE TORSO & PULLED-UP KNEES SITTING ON CHATBOX LEDGE */}
        {/* Rear leg bent on ledge */}
        <path
          d="M132 146 C116 146, 102 156, 106 167 L138 171 C146 171, 154 168, 158 162 C161 151, 148 145, 132 146 Z"
          fill="#06070c"
          stroke="#1e293b"
          strokeWidth="1.2"
        />
        {/* Front crouching raised knee + shin + pointed black leather boot resting firmly on chatbox edge */}
        <path
          d="M134 114 C112 114, 92 122, 92 138 C92 152, 114 166, 128 172 L156 172 C164 172, 168 167, 162 162 L144 156 C135 148, 126 136, 116 134 C122 126, 134 128, 145 124 Z"
          fill="#05060b"
          stroke={`rgba(${rimRgb}, 0.58)`}
          strokeWidth="1.3"
        />
        {/* Leather boot fold highlights */}
        <path d="M116 167 L154 171 L148 164 L124 162 Z" fill="#0f172a" />

        {/* Hunched Black Torso */}
        <path
          d="M120 90 C134 90, 155 104, 158 128 C160 142, 152 154, 136 154 C124 154, 118 136, 114 112 C112 100, 114 91, 120 90 Z"
          fill="#05060b"
          stroke={`rgba(${rimRgb}, 0.62)`}
          strokeWidth="1.25"
        />

        {/* JAGGED FEATHERY SHOULDER RUFF / COLLAR (Reference Pose #1 & #2) */}
        <path
          d="M104 98 L93 92 L106 89 L99 80 L114 84 L117 75 L127 83 L138 74 L142 86 L156 80 L150 93 L164 95 L151 102 L159 109 L142 106 L133 114 L126 104 L114 108 L113 99 Z"
          fill="#07080f"
          stroke={`rgba(${rimRgb}, 0.62)`}
          strokeWidth="1.15"
        />
        {/* Pale grey fur collar fringe around neck */}
        <path
          d="M108 88 Q121 96 135 88 L131 94 L123 91 L117 95 L112 91 Z"
          fill="#cbd5e1"
          opacity="0.72"
        />

        {/* RYUK SIDE-PROFILE PALE FACE, SPIKY SWEPT HAIR, EARRING & GLOWING EYES (Pose #2) */}
        <g>
          {/* Swept spiky dark-blue/black hair */}
          <path
            d="M112 66 C110 56, 118 47, 127 49 L136 37 L135 50 L147 41 L142 54 L154 50 L145 61 L153 64 C149 74, 141 80, 130 82 Z"
            fill="#070a14"
            stroke={`rgba(${rimRgb}, 0.72)`}
            strokeWidth="1.2"
          />
          <path d="M126 52 L139 44 M133 56 L146 53" stroke="#1e3a5f" strokeWidth="1.2" opacity="0.75" />

          {/* Pale angular Shinigami face facing left + upturned mischievous chin */}
          <path
            d="M106 72 L101 67 L107 64 C109 58, 117 55, 125 57 C132 59, 136 67, 133 76 C129 84, 117 87, 108 82 L103 78 Z"
            fill="#dbe2ea"
            stroke="#0f172a"
            strokeWidth="1.2"
          />
          {/* Deep dark eye socket & fiery glowing golden-orange eye */}
          <ellipse cx="113.5" cy="65.5" rx="4.6" ry="3.2" fill="#090b10" />
          <g style={{ animation: 'ryukEyeGlow 4.2s ease-in-out infinite', transformOrigin: '113.5px 65.5px' }}>
            <circle cx="113.2" cy="65.5" r="2.3" fill="#facc15" />
            <circle cx="113.0" cy="65.5" r="1.0" fill="#dc2626" />
          </g>
          {/* Sinister toothy sideways grin */}
          <path
            d="M104 75 Q113 78 122 73 Q115 80 105 78 Z"
            fill="#090b10"
          />
          <path d="M107 75 L109 77 L111 75 L113 77 L115 74.5 L117 76.5 L119 74" stroke="#f8fafc" strokeWidth="0.9" fill="none" />
          {/* Silver heart earring */}
          <path d="M126 68 Q128 73 126 76 Q124 73 126 68 Z" fill="#e2e8f0" />
        </g>

        {/* LONG GAUNT CLAWED ARMS HANGING OVER CHATBOX EDGE + GLOWING RED APPLE (Pose #1 & #2) */}
        <g style={{ animation: 'ryukAppleArmMunch 4.2s ease-in-out infinite', transformOrigin: '118px 104px' }}>
          {/* Forearm draped down past knee over the chatbox side border */}
          <path
            d="M122 101 C111 116, 100 138, 94 162 L101 164 C109 144, 120 124, 130 108 Z"
            fill="#05060c"
            stroke={`rgba(${rimRgb}, 0.58)`}
            strokeWidth="1.1"
          />
          {/* Wrist skull cuff */}
          <ellipse cx="97.5" cy="160" rx="4.5" ry="2.5" fill="#94a3b8" stroke="#0f172a" strokeWidth="0.9" />
          {/* Long tapered clawed hand dangling past edge holding glowing crimson apple */}
          <path
            d="M93 162 L85 174 L89 175 L92 167 L91 180 L94 180 L96 168 L97 181 L100 180 L101 165 Z"
            fill="#05060b"
            stroke={`rgba(${rimRgb}, 0.45)`}
            strokeWidth="0.8"
          />
          {/* Glowing Shinigami Red Apple cradled near fingertips */}
          <g transform="translate(88, 165)">
            <circle cx="6.5" cy="6.5" r="9" fill="rgba(239,68,68,0.28)" />
            <path
              d="M6.5 2.0 C3.8 1.2, 1 3.5, 1 6.8 C1 10.6, 3.8 12.8, 6.5 11.9 C9.2 12.8, 12 10.6, 12 6.8 C12 3.5, 9.2 1.2, 6.5 2.0 Z"
              fill="url(#ryukAppleGlow)"
              stroke="#fecaca"
              strokeWidth="0.6"
            />
            <path d="M6.5 2.1 Q7 -0.6 8.5 -1" stroke="#78350f" strokeWidth="1.1" fill="none" />
            <ellipse cx="4" cy="5.2" rx="1.0" ry="1.9" transform="rotate(-15 4 5.2)" fill="#ffffff" opacity="0.55" />
          </g>
        </g>
      </svg>
    </div>
  );
}
