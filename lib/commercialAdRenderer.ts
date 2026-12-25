export type CommercialAspect = '16:9' | '9:16' | '1:1';

export type CommercialThemeId =
  | 'emerald_silk'
  | 'cyan_prism'
  | 'crimson_ika'
  | 'gold_sovereign';

export type CommercialSfxMode = 'saas_glass' | 'meme_hype' | 'off';

export type MemeSfxId =
  | 'vine_boom'
  | 'record_scratch'
  | 'alert'
  | 'cash_ching'
  | 'bonk'
  | 'airhorn'
  | 'glass_click'
  | 'aurora_whoosh'
  | 'sparkle_chime'
  | 'prism_drop';

export interface CommercialThemePalette {
  id: CommercialThemeId;
  label: string;
  primary: string;
  bright: string;
  secondary: string;
  bgCore: string;
  tabA: string;
  tabB: string;
}

export const COMMERCIAL_THEMES: Record<CommercialThemeId, CommercialThemePalette> = {
  emerald_silk: {
    id: 'emerald_silk',
    label: '💚 Emerald Silk',
    primary: '#10b981',
    bright: '#34d399',
    secondary: '#06b6d4',
    bgCore: '#02090c',
    tabA: '#38bdf8',
    tabB: '#10b981',
  },
  cyan_prism: {
    id: 'cyan_prism',
    label: '💎 Ocean Cyan',
    primary: '#06b6d4',
    bright: '#22d3ee',
    secondary: '#818cf8',
    bgCore: '#020710',
    tabA: '#818cf8',
    tabB: '#06b6d4',
  },
  crimson_ika: {
    id: 'crimson_ika',
    label: '🌹 Crimson ikA',
    primary: '#f43f5e',
    bright: '#fb7185',
    secondary: '#f59e0b',
    bgCore: '#0b0306',
    tabA: '#f59e0b',
    tabB: '#f43f5e',
  },
  gold_sovereign: {
    id: 'gold_sovereign',
    label: '👑 Royal Gold',
    primary: '#f59e0b',
    bright: '#fbbf24',
    secondary: '#34d399',
    bgCore: '#0a0702',
    tabA: '#34d399',
    tabB: '#f59e0b',
  },
};

export interface CommercialAdConfig {
  themeId: CommercialThemeId;
  sfxMode: CommercialSfxMode;
  showVoiceCaptions: boolean;
  customTagline?: string;
  customSongLabel?: string;
  customSongArtist?: string;
  songStartSec?: number;
}

export const DEFAULT_AD_CONFIG: CommercialAdConfig = {
  themeId: 'emerald_silk',
  sfxMode: 'saas_glass',
  showVoiceCaptions: true,
  customTagline: 'ABES CSE Super Portal • Offline First',
  customSongLabel: 'Heeriye',
  customSongArtist: 'Jasleen Royal • Arijit Singh',
  songStartSec: 44,
};

export interface CommercialSfxCue {
  id: string;
  atSec: number;
  saasSfx: MemeSfxId;
  memeSfx: MemeSfxId;
}

export interface CommercialSongPreset {
  id: string;
  label: string;
  title: string;
  artist: string;
  query: string | null;
  defaultDropSec: number;
}

export const COMMERCIAL_SONG_PRESETS: CommercialSongPreset[] = [
  {
    id: 'heeriye',
    label: '✨ Heeriye (Chorus Drop)',
    title: 'Heeriye',
    artist: 'Jasleen Royal • Arijit Singh',
    query: 'Heeriye Jasleen Royal Arijit Singh',
    defaultDropSec: 44,
  },
  {
    id: 'ishq',
    label: '🎵 Ishq Di Bajiyaan (Anthem)',
    title: 'Ishq Di Bajiyaan',
    artist: 'Diljit Dosanjh',
    query: 'Ishq Di Bajiyaan Diljit Dosanjh',
    defaultDropSec: 52,
  },
  {
    id: 'apna',
    label: '💜 Apna Bana Le (Hook)',
    title: 'Apna Bana Le',
    artist: 'Arijit Singh • Sachin-Jigar',
    query: 'Apna Bana Le Arijit Singh',
    defaultDropSec: 48,
  },
  {
    id: 'chashma',
    label: '🕶️ Kala Chashma (Party Beat)',
    title: 'Kala Chashma',
    artist: 'Badshah • Neha Kakkar',
    query: 'Kala Chashma Badshah Neha Kakkar',
    defaultDropSec: 36,
  },
  {
    id: 'synth',
    label: '🎛️ Silk Studio Lounge Beat Only',
    title: 'Studio Lounge Pulse',
    artist: 'ikA Live Synth (120 BPM)',
    query: null,
    defaultDropSec: 0,
  },
];

export type CommercialTargetView =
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

export interface CommercialActSpec {
  id: string;
  label: string;
  startSec: number;
  endSec: number;
  ctaLabel: string;
  ctaView: CommercialTargetView;
  voiceScript: string;
  spokenPhonetic: string;
  captionLine: string;
  cues: CommercialSfxCue[];
}

export const COMMERCIAL_TOTAL_SEC = 32;

// Calibrated cleanly (3.6s - 4.4s per Act) so natural human speech finishes cleanly before scene cuts!
export const COMMERCIAL_ACTS: CommercialActSpec[] = [
  {
    id: 'hero_aurora',
    label: '01 Aurora Open',
    startSec: 0,
    endSec: 3.8,
    ctaLabel: 'Open Portal Overview →',
    ctaView: 'home',
    captionLine: "Meet ikA's World — your ABES CSE super portal, reimagined.",
    voiceScript: "Meet ikA's World, ABES CSE's campus super portal.",
    spokenPhonetic: "Meet Ee-ka's World, A B E S campus super portal.",
    cues: [{ id: 'c1', atSec: 0.2, saasSfx: 'aurora_whoosh', memeSfx: 'record_scratch' }],
  },
  {
    id: 'stacked_windows',
    label: '02 Stack 3D',
    startSec: 3.8,
    endSec: 8.2,
    ctaLabel: 'Open End-Term Desk →',
    ctaView: 'papers',
    captionLine: 'Exam Desk PDFs, custom offline music & Hinglish AI in one workspace.',
    voiceScript: 'Ten End-Term papers, offline music, and Hinglish AI unified.',
    spokenPhonetic: 'Ten end term papers, offline music, and Hinglish A I unified.',
    cues: [{ id: 'c2', atSec: 4.3, saasSfx: 'sparkle_chime', memeSfx: 'alert' }],
  },
  {
    id: 'macro_click',
    label: '03 Macro Zoom',
    startSec: 8.2,
    endSec: 11.8,
    ctaLabel: 'Open AI Chat →',
    ctaView: 'chat',
    captionLine: 'Use Case: One search resolves solved papers, bunks, or any custom song.',
    voiceScript: 'One tap finds papers, safe bunks, or your favorite song.',
    spokenPhonetic: 'One tap finds papers, safe bunks, or your favorite song.',
    cues: [
      { id: 'c3a', atSec: 9.7, saasSfx: 'glass_click', memeSfx: 'vine_boom' },
      { id: 'c3b', atSec: 10.9, saasSfx: 'prism_drop', memeSfx: 'cash_ching' },
    ],
  },
  {
    id: 'ai_reply',
    label: '04 Use Case: AI',
    startSec: 11.8,
    endSec: 16.0,
    ctaLabel: 'Try AI Solver →',
    ctaView: 'chat',
    captionLine: 'Exam Night Savior: Last-year Maths & C++ PDFs + 75% safe bunk math.',
    voiceScript: 'Exam night savior: instant End-Term PDFs plus safe bunk math.',
    spokenPhonetic: 'Exam night savior: instant end term PDFs plus safe bunk math.',
    cues: [{ id: 'c4', atSec: 13.0, saasSfx: 'sparkle_chime', memeSfx: 'cash_ching' }],
  },
  {
    id: 'device_carousel',
    label: '05 Song & Map',
    startSec: 16.0,
    endSec: 20.6,
    ctaLabel: 'Open Music Studio →',
    ctaView: 'playlists',
    captionLine: 'Customize any song chorus offline for hours, plus 5-block photo cabins.',
    voiceScript: 'Customize any song offline for hours, plus real photo cabin maps.',
    spokenPhonetic: 'Customize any song offline for hours, plus real photo cabin maps.',
    cues: [
      { id: 'c5a', atSec: 16.4, saasSfx: 'aurora_whoosh', memeSfx: 'airhorn' },
      { id: 'c5b', atSec: 18.8, saasSfx: 'glass_click', memeSfx: 'bonk' },
    ],
  },
  {
    id: 'superpower_matrix',
    label: '06 Unique Tech',
    startSec: 20.6,
    endSec: 25.0,
    ctaLabel: 'Open Bunk & Sync →',
    ctaView: 'bunk_sgpa',
    captionLine: 'Unique Tech: 6-second offline edge cache & mobile-laptop sync.',
    voiceScript: 'Unique tech: six-second offline caching and zero-origin streaming.',
    spokenPhonetic: 'Unique tech: six second offline caching and zero origin streaming.',
    cues: [{ id: 'c6', atSec: 23.0, saasSfx: 'prism_drop', memeSfx: 'vine_boom' }],
  },
  {
    id: 'prism_statement',
    label: '07 Vision',
    startSec: 25.0,
    endSec: 28.6,
    ctaLabel: 'Open Portal Overview →',
    ctaView: 'home',
    captionLine: "Everyday campus chaos solved — with ikA's World.",
    voiceScript: "Campus life reimagined, only inside ikA's World.",
    spokenPhonetic: "Campus life reimagined, only inside Ee-ka's World.",
    cues: [{ id: 'c7', atSec: 25.5, saasSfx: 'sparkle_chime', memeSfx: 'alert' }],
  },
  {
    id: 'aurora_outro',
    label: '08 Finale CTA',
    startSec: 28.6,
    endSec: 32.0,
    ctaLabel: 'Get Started Now →',
    ctaView: 'home',
    captionLine: "Get started today at ki-world.vercel.app",
    voiceScript: 'Launch ki-world right now.',
    spokenPhonetic: 'Launch key world right now.',
    cues: [{ id: 'c8', atSec: 29.0, saasSfx: 'aurora_whoosh', memeSfx: 'airhorn' }],
  },
];

export interface CommercialLiveData {
  totalStudents: number;
  solvedPapersCount: number;
  catalogSongsCount: number;
  sharedFilesCount: number;
  offlineDocsCount: number;
  offlineSongsCount: number;
  liveClassText: string;
  userName: string;
}

export const COMMERCIAL_ASSET_PATHS = {
  squad: '/squad-group.jpg',
  icon: '/icon-512.png',
  ryuk: '/ryuk-perch.png',
  paperMaths: '/papers/sem1/maths_mt2.jpg',
  paperAi: '/papers/sem1/ai_mt2.jpg',
  paperDs: '/papers/sem1/ds_mt2.jpg',
  cabinPrerna: '/cabins/aryabhatta-3f-prerna-desk.jpg',
  cabinShreya: '/cabins/kc-ground-shreya-webd.jpg',
  cabinRahul: '/cabins/aryabhatta-1f-rahul-desk.jpg',
  facPrerna: '/prerna1.jpeg',
  facDivyanshi: '/divyanshi1.jpeg',
  facVimal: '/vimal1.jpeg',
  facRahul: '/rahul_singh.jpeg',
  facShailja: '/shailja1.jpeg',
  canteenTea: "/tea men's cafe.jpeg",
  canteenHostel: '/boys hostel canteen.jpeg',
} as const;

export type CommercialImageMap = Partial<Record<keyof typeof COMMERCIAL_ASSET_PATHS, HTMLImageElement>>;

export function preloadCommercialAssets(): Promise<CommercialImageMap> {
  if (typeof window === 'undefined') return Promise.resolve({});
  const map: CommercialImageMap = {};
  const entries = Object.entries(COMMERCIAL_ASSET_PATHS) as Array<[keyof typeof COMMERCIAL_ASSET_PATHS, string]>;
  return Promise.all(
    entries.map(
      ([key, src]) =>
        new Promise<void>((resolve) => {
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.onload = () => {
            map[key] = img;
            resolve();
          };
          img.onerror = () => resolve();
          img.src = src;
        })
    )
  ).then(() => map);
}

// ---------- EASING HELPERS ----------
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeOutCubic = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
const easeOutQuart = (x: number) => 1 - Math.pow(1 - clamp01(x), 4);
const easeInOutCubic = (x: number) => {
  const t = clamp01(x);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};
const easeOutBack = (x: number) => {
  const t = clamp01(x);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const c = hex.replace('#', '');
  if (c.length !== 6) return { r: 16, g: 185, b: 129 };
  return {
    r: parseInt(c.slice(0, 2), 16),
    g: parseInt(c.slice(2, 4), 16),
    b: parseInt(c.slice(4, 6), 16),
  };
}

function rgba(hex: string, alpha: number): string {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r},${g},${b},${alpha})`;
}

// ---------- CINEMATIC DRAWING PRIMITIVES (SILK MOTION + SONG REACTIVITY) ----------
function drawStudioBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  tSec: number,
  pal: CommercialThemePalette,
  unit: number,
  beatPulse: number
) {
  ctx.fillStyle = pal.bgCore;
  ctx.fillRect(0, 0, w, h);

  const g1 = ctx.createRadialGradient(
    w * (0.28 + Math.sin(tSec * 0.45) * 0.08),
    h * 0.72,
    unit * (10 + beatPulse * 14),
    w * 0.3,
    h * 0.75,
    w * (0.72 + beatPulse * 0.08)
  );
  g1.addColorStop(0, rgba(pal.primary, 0.25 + beatPulse * 0.1));
  g1.addColorStop(0.5, rgba(pal.secondary, 0.08));
  g1.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, w, h);

  const g2 = ctx.createRadialGradient(
    w * (0.72 - Math.cos(tSec * 0.35) * 0.08),
    h * 0.25,
    unit * 10,
    w * 0.7,
    h * 0.25,
    w * 0.55
  );
  g2.addColorStop(0, rgba(pal.bright, 0.14 + beatPulse * 0.06));
  g2.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g2;
  ctx.fillRect(0, 0, w, h);
}

function drawSubtleDotMatrixGrid(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  pal: CommercialThemePalette,
  alpha = 0.25
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = rgba(pal.primary, 0.18);
  ctx.lineWidth = 1;
  const step = Math.round(Math.min(w, h) * 0.09);
  for (let x = step; x < w; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = step; y < h; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  ctx.fillStyle = rgba(pal.bright, 0.38);
  for (let x = step; x < w; x += step) {
    for (let y = step; y < h; y += step) {
      if ((Math.round(x / step) + Math.round(y / step)) % 2 === 0) {
        ctx.beginPath();
        ctx.arc(x, y, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  ctx.restore();
}

function drawAuroraWaveArc(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  tSec: number,
  pal: CommercialThemePalette,
  unit: number,
  mode: 'open' | 'close',
  beatPulse: number
) {
  ctx.save();
  const phase = mode === 'open' ? Math.sin(tSec * 1.1) * 18 : Math.cos(tSec * 0.9) * 14;
  ctx.beginPath();
  if (mode === 'open') {
    ctx.moveTo(-w * 0.1, h * 0.95);
    ctx.bezierCurveTo(
      w * 0.25,
      h * 0.58 + phase - beatPulse * 14,
      w * 0.62,
      h * 0.36 - phase,
      w * 1.15,
      h * 0.72
    );
    ctx.lineTo(w * 1.15, h * 1.15);
    ctx.lineTo(-w * 0.1, h * 1.15);
  } else {
    ctx.moveTo(-w * 0.1, h * 0.68);
    ctx.bezierCurveTo(
      w * 0.3,
      h * 0.94 + phase - beatPulse * 10,
      w * 0.7,
      h * 0.94 - phase,
      w * 1.1,
      h * 0.68
    );
    ctx.lineTo(w * 1.1, h * 1.15);
    ctx.lineTo(-w * 0.1, h * 1.15);
  }
  ctx.closePath();

  const grd = ctx.createLinearGradient(0, h * 0.45, w, h);
  grd.addColorStop(0, rgba(pal.bright, 0.48 + beatPulse * 0.14));
  grd.addColorStop(0.5, rgba(pal.primary, 0.34));
  grd.addColorStop(1, rgba(pal.secondary, 0.12));
  ctx.filter = `blur(${Math.round(unit * 26)}px)`;
  ctx.fillStyle = grd;
  ctx.fill();
  ctx.restore();
}

function drawSpinningSparklePrism(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  spinRad: number,
  pal: CommercialThemePalette
) {
  ctx.save();
  ctx.translate(cx, cy);
  const scaleX = 0.45 + 0.55 * Math.abs(Math.cos(spinRad));
  ctx.scale(scaleX, 1);

  const halo = ctx.createRadialGradient(0, 0, size * 0.1, 0, 0, size * 1.4);
  halo.addColorStop(0, rgba(pal.bright, 0.65));
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, size * 1.4, 0, Math.PI * 2);
  ctx.fill();

  const pts: Array<[number, number]> = [
    [0, -size],
    [size * 0.28, -size * 0.28],
    [size, 0],
    [size * 0.28, size * 0.28],
    [0, size],
    [-size * 0.28, size * 0.28],
    [-size, 0],
    [-size * 0.28, -size * 0.28],
  ];

  const facetColors = [
    '#ecfdf5',
    pal.bright,
    pal.primary,
    pal.secondary,
    rgba(pal.primary, 0.72),
    pal.secondary,
    pal.bright,
    '#ffffff',
  ];

  for (let i = 0; i < 8; i++) {
    const p1 = pts[i];
    const p2 = pts[(i + 1) % 8];
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(p1[0], p1[1]);
    ctx.lineTo(p2[0], p2[1]);
    ctx.closePath();
    ctx.fillStyle = facetColors[i];
    ctx.fill();
  }
  ctx.restore();
}

function drawObsidianGlassFrame(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  borderColor: string,
  borderAlpha = 0.42,
  bgAlpha = 0.84
) {
  ctx.save();
  const bg = ctx.createLinearGradient(x, y, x, y + h);
  bg.addColorStop(0, `rgba(10, 20, 26, ${bgAlpha})`);
  bg.addColorStop(1, `rgba(4, 9, 13, ${Math.min(0.96, bgAlpha + 0.08)})`);
  ctx.fillStyle = bg;
  ctx.strokeStyle = rgba(borderColor, borderAlpha);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | undefined,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  zoom = 1
) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.clip();
  if (img && img.complete && img.naturalWidth > 0) {
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const scale = Math.max(w / iw, h / ih) * zoom;
    const dw = iw * scale;
    const dh = ih * scale;
    ctx.drawImage(img, x + (w - dw) * 0.5, y + (h - dh) * 0.5, dw, dh);
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fillRect(x, y, w, h);
  }
  ctx.restore();
}

function drawCenteredText(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  font: string,
  color: string | CanvasGradient,
  maxWidth?: number
) {
  ctx.save();
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(text, cx, cy, maxWidth);
  ctx.restore();
}

function drawSearchPillBar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  pillW: number,
  pillH: number,
  queryText: string,
  pal: CommercialThemePalette,
  unit: number,
  buttonHoverGlow = 0,
  buttonPressed = 0
) {
  const x = cx - pillW * 0.5;

  ctx.save();
  if (buttonHoverGlow > 0.05) {
    const bx = x + pillW - unit * 68;
    const rad = unit * (42 + buttonHoverGlow * 36);
    ctx.strokeStyle = rgba(pal.bright, (1 - buttonHoverGlow) * 0.45);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(bx, cy, rad, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(6, 15, 20, 0.88)';
  ctx.strokeStyle = rgba(pal.bright, 0.36);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x, cy - pillH * 0.5, pillW, pillH, 999);
  ctx.fill();
  ctx.stroke();

  ctx.font = `600 ${Math.round(unit * 14.5)}px system-ui, -apple-system, sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = rgba(pal.bright, 0.85);
  ctx.fillText('🔍', x + unit * 18, cy);

  ctx.fillStyle = '#cbd5e1';
  ctx.fillText(queryText, x + unit * 44, cy, pillW - unit * 182);

  const btnW = unit * 116;
  const btnH = pillH - unit * 12;
  const btnX = x + pillW - btnW - unit * 7;
  const pressScale = 1 - buttonPressed * 0.08;

  ctx.save();
  ctx.translate(btnX + btnW * 0.5, cy);
  ctx.scale(pressScale, pressScale);
  const gBtn = ctx.createLinearGradient(-btnW * 0.5, 0, btnW * 0.5, 0);
  gBtn.addColorStop(0, pal.bright);
  gBtn.addColorStop(1, pal.primary);
  ctx.fillStyle = buttonHoverGlow > 0.2 ? gBtn : 'rgba(12, 26, 32, 0.96)';
  ctx.strokeStyle = rgba(pal.bright, 0.72);
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(-btnW * 0.5, -btnH * 0.5, btnW, btnH, 999);
  ctx.fill();
  ctx.stroke();

  drawCenteredText(
    ctx,
    '✦ Ask ikA',
    0,
    0,
    `800 ${Math.round(unit * 13)}px system-ui, sans-serif`,
    buttonHoverGlow > 0.2 ? '#04120e' : '#f0fdf4'
  );
  ctx.restore();
  ctx.restore();
}

export function getCurrentCommercialAct(tSec: number): CommercialActSpec {
  return (
    COMMERCIAL_ACTS.find((a) => tSec >= a.startSec && tSec < a.endSec) ||
    COMMERCIAL_ACTS[COMMERCIAL_ACTS.length - 1]
  );
}

/**
 * Renders an exact frame (0..32s) of the Doks.ai-inspired Silk SaaS Commercial
 * reacting live to configured song FFT beat energy + customizable palette/tagline/song.
 */
export function renderCommercialFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  tSec: number,
  data: CommercialLiveData,
  images: CommercialImageMap,
  config: CommercialAdConfig = DEFAULT_AD_CONFIG,
  audioBars: number[] | null = null
): void {
  const safeT = ((tSec % COMMERCIAL_TOTAL_SEC) + COMMERCIAL_TOTAL_SEC) % COMMERCIAL_TOTAL_SEC;
  const pal = COMMERCIAL_THEMES[config.themeId] || COMMERCIAL_THEMES.emerald_silk;
  const act = getCurrentCommercialAct(safeT);
  const actDur = Math.max(0.5, act.endSec - act.startSec);
  const actLocal = clamp01((safeT - act.startSec) / actDur);
  const isPortrait = h > w * 1.15;
  const unit = Math.min(w, h) / (isPortrait ? 520 : 600);

  const beatPulse =
    audioBars && audioBars.length >= 4
      ? clamp01((audioBars[0] + audioBars[1] + audioBars[2]) / 3)
      : Math.max(0, Math.sin(safeT * Math.PI * 4) * 0.28);

  ctx.clearRect(0, 0, w, h);
  drawStudioBackdrop(ctx, w, h, safeT, pal, unit, beatPulse);

  // =========================================================================
  // SCENE 1: EMERALD AURORA SWEEP + BIG HERO TITLE (0.0s .. 3.8s)
  // =========================================================================
  if (act.id === 'hero_aurora') {
    const p = easeOutCubic(actLocal);
    drawAuroraWaveArc(ctx, w, h, safeT, pal, unit, 'open', beatPulse);

    const iconY = h * 0.34 - (1 - p) * 20;
    ctx.save();
    ctx.globalAlpha = easeOutCubic(actLocal * 1.6);
    drawSpinningSparklePrism(
      ctx,
      w * 0.5 - unit * 68,
      iconY,
      unit * (15 + beatPulse * 3),
      safeT * 3.1,
      pal
    );
    drawCenteredText(
      ctx,
      "ikA's WORLD",
      w * 0.5 + unit * 12,
      iconY,
      `800 ${Math.round(unit * 22)}px system-ui, -apple-system, sans-serif`,
      '#e2e8f0'
    );

    const gTitle = ctx.createLinearGradient(w * 0.25, h * 0.44, w * 0.75, h * 0.54);
    gTitle.addColorStop(0, '#ecfdf5');
    gTitle.addColorStop(0.5, pal.bright);
    gTitle.addColorStop(1, pal.secondary);
    const titleScale = 0.9 + easeOutQuart(actLocal) * 0.1;
    ctx.save();
    ctx.translate(w * 0.5, h * 0.49);
    ctx.scale(titleScale, titleScale);
    drawCenteredText(
      ctx,
      'Campus Super-AI',
      0,
      0,
      `900 ${Math.round(unit * (isPortrait ? 46 : 74))}px system-ui, -apple-system, sans-serif`,
      gTitle,
      w * 0.9
    );
    ctx.restore();

    ctx.globalAlpha = easeOutCubic((actLocal - 0.22) / 0.5);
    drawCenteredText(
      ctx,
      config.customTagline?.trim() || `${data.totalStudents} ABES CSE Students • 0 Origin Waste • Offline Ready`,
      w * 0.5,
      h * 0.61,
      `600 ${Math.round(unit * (isPortrait ? 14.5 : 17.5))}px system-ui, sans-serif`,
      '#cbd5e1',
      w * 0.88
    );
    ctx.restore();
  }

  // =========================================================================
  // SCENE 2: 3D LAYERED GLASS WINDOWS + SEARCH BAR (3.8s .. 8.2s)
  // =========================================================================
  else if (act.id === 'stacked_windows') {
    const p = easeOutCubic(actLocal);
    drawAuroraWaveArc(ctx, w, h, safeT, pal, unit, 'open', beatPulse);

    const pillY = h * 0.15 + (1 - p) * -22;
    ctx.save();
    ctx.globalAlpha = clamp01(actLocal * 2.8);
    drawSearchPillBar(
      ctx,
      w * 0.5,
      pillY,
      w * (isPortrait ? 0.88 : 0.62),
      unit * 48,
      'Search Maths End-Term, 75% Bunk, Songs...',
      pal,
      unit
    );
    ctx.restore();

    const cards = [
      { headerBg: pal.tabA, title: '📄 Exam Command Desk • 10 End-Term PDFs', sub: '2p–6p verified papers • Instant In-App Viewer & AI Keys' },
      { headerBg: pal.tabB, title: `🎧 Custom Music • ${config.customSongLabel || '89 Offline Songs'}`, sub: 'Play playlists for hours with 0 Vercel Origin transfer' },
      { headerBg: '#0b141a', title: '✦ ikA Hinglish Oracle — Live Portal AI', sub: 'How do I get CSE-2 Maths End-Term & safe bunk @ 74%?', isMain: true },
    ];

    const baseW = w * (isPortrait ? 0.86 : 0.58);
    const baseH = unit * (isPortrait ? 185 : 218);
    cards.forEach((c, idx) => {
      const pop = easeOutBack(clamp01((actLocal - idx * 0.06) / 0.25));
      const scale = 0.88 + idx * 0.06;
      const cw = baseW * scale;
      const ch = baseH * scale;
      const cx = w * 0.5;
      const cy = h * 0.29 + idx * unit * 36 + (1 - pop) * unit * 42;

      ctx.save();
      ctx.globalAlpha = clamp01((actLocal - idx * 0.05) * 3.8);
      drawObsidianGlassFrame(ctx, cx - cw * 0.5, cy, cw, ch, 18, c.isMain ? pal.bright : c.headerBg, c.isMain ? 0.62 : 0.48, 0.94);

      ctx.fillStyle = c.isMain ? 'rgba(16, 185, 129, 0.2)' : c.headerBg;
      ctx.beginPath();
      ctx.roundRect(cx - cw * 0.5 + 1.5, cy + 1.5, cw - 3, unit * 34, [17, 17, 0, 0]);
      ctx.fill();

      ctx.font = `700 ${Math.round(unit * 13)}px system-ui, sans-serif`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = c.isMain ? '#ecfdf5' : '#031216';
      ctx.fillText(c.title, cx - cw * 0.5 + unit * 16, cy + unit * 18.5, cw - unit * 40);

      if (c.isMain) {
        drawObsidianGlassFrame(ctx, cx - cw * 0.44, cy + unit * 48, cw * 0.88, unit * 42, 12, pal.primary, 0.38, 0.72);
        ctx.font = `600 ${Math.round(unit * 13)}px system-ui, sans-serif`;
        ctx.fillStyle = '#f8fafc';
        ctx.fillText(`"${c.sub}"`, cx - cw * 0.4, cy + unit * 69, cw * 0.8);

        ctx.font = `600 ${Math.round(unit * 12.5)}px system-ui, sans-serif`;
        ctx.fillStyle = pal.bright;
        ctx.fillText('✓ Maths Set-1 PYQ (3p • 744 KB PDF) attached', cx - cw * 0.44, cy + unit * 116, cw * 0.88);
        ctx.fillStyle = '#e2e8f0';
        ctx.fillText('✓ Attend next 2 lectures cleanly → 75.8% SAFE', cx - cw * 0.44, cy + unit * 144, cw * 0.88);
        ctx.fillStyle = '#94a3b8';
        ctx.font = `600 ${Math.round(unit * 10.5)}px ui-monospace, monospace`;
        ctx.fillText('SOLVED KEY READY  •  OFFLINE CACHED', cx - cw * 0.44, cy + unit * 176);
      }
      ctx.restore();
    });

    drawSpinningSparklePrism(ctx, w * 0.5 - baseW * 0.54, h * 0.62, unit * 22 * p, safeT * 2.8, pal);
    drawSpinningSparklePrism(ctx, w * 0.5 + baseW * 0.54, h * 0.5, unit * 20 * p, -safeT * 2.4, pal);
  }

  // =========================================================================
  // SCENE 3: MACRO ZOOM INTO GLOWING PILL + CURSOR CLICK RIPPLE (8.2s .. 11.8s)
  // =========================================================================
  else if (act.id === 'macro_click') {
    drawSubtleDotMatrixGrid(ctx, w, h, pal, 0.25);

    const tNorm = actLocal;
    const zoomPhase = easeInOutCubic(clamp01(tNorm / 0.55));
    const clickTime = 0.46;
    const isClicked = tNorm >= clickTime;
    const clickWave = isClicked ? clamp01((tNorm - clickTime) / 0.35) : 0;
    const barMorph = clamp01((tNorm - 0.72) / 0.25);

    ctx.save();
    if (barMorph < 0.99) {
      const camScale = 1 + zoomPhase * (isPortrait ? 0.62 : 0.95);
      const shiftX = -zoomPhase * w * (isPortrait ? 0.16 : 0.18);
      ctx.translate(w * 0.5 + shiftX, h * 0.5);
      ctx.scale(camScale, camScale);
      ctx.globalAlpha = 1 - barMorph;

      const hoverGlow = clamp01((tNorm - 0.2) / 0.28);
      const btnPress = isClicked ? Math.sin(clamp01((tNorm - clickTime) / 0.14) * Math.PI) : 0;
      drawSearchPillBar(
        ctx,
        0,
        0,
        w * (isPortrait ? 0.85 : 0.58),
        unit * 52,
        'Maths End-Term + Safe Bunk',
        pal,
        unit,
        hoverGlow,
        btnPress
      );

      const pillW = w * (isPortrait ? 0.85 : 0.58);
      const targetX = pillW * 0.5 - unit * 64;
      const curProgress = easeOutCubic(clamp01(tNorm / 0.42));
      const curX = targetX + (1 - curProgress) * unit * 45;
      const curY = (1 - curProgress) * unit * 52 + unit * 6;
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.fillStyle = isClicked ? rgba(pal.bright, 0.35) : 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(curX, curY, unit * (isClicked ? 11 : 14), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      if (isClicked) {
        [0, 1].forEach((ring) => {
          const wP = clamp01(clickWave - ring * 0.16);
          if (wP > 0 && wP < 1) {
            ctx.strokeStyle = rgba(pal.bright, (1 - wP) * 0.65);
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(targetX, 0, unit * (24 + wP * 110), 0, Math.PI * 2);
            ctx.stroke();
          }
        });
      }
    }
    ctx.restore();

    if (barMorph > 0.01) {
      const m = easeOutQuart(barMorph);
      const bw = unit * (isPortrait ? 260 : 320) * (0.7 + m * 0.3);
      const bh = unit * 68;
      ctx.save();
      ctx.globalAlpha = m;
      const barGrad = ctx.createLinearGradient(w * 0.5 - bw * 0.5, 0, w * 0.5 + bw * 0.5, 0);
      barGrad.addColorStop(0, pal.bright);
      barGrad.addColorStop(0.5, pal.secondary);
      barGrad.addColorStop(1, pal.primary);
      ctx.shadowColor = pal.bright;
      ctx.shadowBlur = unit * 34;
      ctx.fillStyle = barGrad;
      ctx.beginPath();
      ctx.roundRect(w * 0.5 - bw * 0.5, h * 0.5 - bh * 0.5, bw, bh, 10);
      ctx.fill();
      ctx.shadowBlur = 0;
      drawSpinningSparklePrism(ctx, w * 0.5 - bw * 0.5 - unit * 32, h * 0.5, unit * 16, safeT * 4, pal);
      ctx.restore();
    }
  }

  // =========================================================================
  // SCENE 4: CLEAN AI CONVERSATION + PAPER/BUNK ANSWER (11.8s .. 16.0s)
  // =========================================================================
  else if (act.id === 'ai_reply') {
    drawSubtleDotMatrixGrid(ctx, w, h, pal, 0.36);

    const cardW = w * (isPortrait ? 0.86 : 0.54);
    const cardX = w * 0.5 - cardW * 0.5;
    const topY = h * 0.25;

    ctx.save();
    ctx.globalAlpha = easeOutCubic(actLocal * 3);
    drawObsidianGlassFrame(ctx, cardX + unit * 42, topY, cardW - unit * 42, unit * 52, 14, pal.bright, 0.45, 0.88);
    ctx.fillStyle = pal.bright;
    ctx.beginPath();
    ctx.arc(cardX + unit * 18, topY + unit * 26, unit * 16, 0, Math.PI * 2);
    ctx.fill();
    drawCenteredText(ctx, '👤', cardX + unit * 18, topY + unit * 26, `700 ${Math.round(unit * 15)}px system-ui`, '#03120e');

    ctx.font = `600 ${Math.round(unit * (isPortrait ? 13.5 : 15))}px system-ui, sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#f8fafc';
    ctx.fillText('Maths End-Term PYQ + safe bunk @ 74%?', cardX + unit * 60, topY + unit * 26, cardW - unit * 80);

    const aiY = topY + unit * 70;
    const expand = easeOutCubic(clamp01((actLocal - 0.22) / 0.32));
    const aiH = unit * (48 + expand * 145);

    drawObsidianGlassFrame(ctx, cardX + unit * 42, aiY, cardW - unit * 42, aiH, 16, pal.bright, 0.5, 0.9);
    ctx.fillStyle = 'rgba(16, 185, 129, 0.2)';
    ctx.strokeStyle = pal.bright;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(cardX + unit * 18, aiY + unit * 24, unit * 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawCenteredText(ctx, '✦', cardX + unit * 18, aiY + unit * 24, `900 ${Math.round(unit * 15)}px system-ui`, pal.bright);

    if (expand < 0.15) {
      for (let d = 0; d < 3; d++) {
        const bounce = Math.sin(safeT * 10 - d * 1.1) * 0.5 + 0.5;
        ctx.fillStyle = rgba(pal.bright, 0.4 + bounce * 0.6);
        ctx.beginPath();
        ctx.arc(cardX + unit * (66 + d * 14), aiY + unit * 24 - bounce * 3, unit * 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      ctx.globalAlpha = clamp01((expand - 0.2) / 0.5);
      const ax = cardX + unit * 60;
      const lines = [
        { t: '✓ Attached: Maths Set-1 PYQ (25AS102 • 3p • 744 KB PDF)', c: pal.bright },
        { t: '⚖️ Attendance Recovery: Attend 2 lectures → 75.8% SAFE', c: '#f8fafc' },
        { t: '⚡ Offline Ready in CacheStorage • 0 Origin Bytes', c: '#94a3b8' },
      ];
      lines.forEach((ln, idx) => {
        ctx.font = `${idx === 0 ? 700 : 600} ${Math.round(unit * (isPortrait ? 12.5 : 14))}px system-ui, sans-serif`;
        ctx.fillStyle = ln.c;
        ctx.fillText(ln.t, ax, aiY + unit * (34 + idx * 36), cardW - unit * 85);
      });

      drawObsidianGlassFrame(ctx, ax, aiY + unit * 136, unit * 180, unit * 32, 8, pal.secondary, 0.55, 0.7);
      drawCenteredText(
        ctx,
        '👁️ Open PDF Inside App',
        ax + unit * 90,
        aiY + unit * 152,
        `700 ${Math.round(unit * 12)}px ui-monospace, monospace`,
        '#e0f2fe'
      );
    }
    ctx.restore();
  }

  // =========================================================================
  // SCENE 5: ANGLED HORIZONTAL CAROUSEL WITH LIVE SONG REACTIVITY (16.0s .. 20.6s)
  // =========================================================================
  else if (act.id === 'device_carousel') {
    drawAuroraWaveArc(ctx, w, h, safeT, pal, unit, 'open', beatPulse);
    const slideShift = easeInOutCubic(actLocal) * (isPortrait ? w * 1.15 : w * 0.42);

    const panels = [
      { pill: 'Split Exam Desk', title: '10 End-Term PYQs', sub: '8/10 Subjects Verified • Instant PDF', img: images.paperMaths, col: pal.tabA },
      {
        pill: 'Custom Song Studio',
        title: config.customSongLabel || 'Custom Offline Mix',
        sub: `${config.customSongArtist || 'Direct CDN'} • 0 Origin`,
        img: images.paperAi,
        col: pal.bright,
        isMusic: true,
      },
      { pill: '5-Block Cabins', title: 'Real Doorway Map', sub: 'Aryabhatta, KC, Ramanujan, BH & VB', img: images.cabinPrerna, col: pal.secondary },
    ];

    const pw = unit * (isPortrait ? 270 : 320);
    const ph = unit * (isPortrait ? 305 : 332);
    const spacing = pw + unit * 42;
    const baseCenterX = w * 0.5 + (isPortrait ? pw * 0.35 : pw * 0.3) - slideShift;

    panels.forEach((pn, idx) => {
      const px = baseCenterX + idx * spacing;
      const py = h * 0.51;
      const dist = Math.abs(px - w * 0.5) / w;
      const sc = 1 - Math.min(0.18, dist * 0.25);

      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(-0.045);
      ctx.scale(sc, sc);
      ctx.globalAlpha = 1 - Math.min(0.5, dist * 0.65);

      drawObsidianGlassFrame(ctx, -unit * 95, -ph * 0.5 - unit * 48, unit * 190, unit * 34, 999, pn.col, 0.5, 0.9);
      drawCenteredText(
        ctx,
        pn.pill,
        0,
        -ph * 0.5 - unit * 31,
        `700 ${Math.round(unit * 13.5)}px system-ui, sans-serif`,
        '#f8fafc'
      );

      drawObsidianGlassFrame(ctx, -pw * 0.5, -ph * 0.5, pw, ph, 22, pn.col, 0.52, 0.92);
      ctx.fillStyle = pn.col;
      ctx.beginPath();
      ctx.roundRect(-pw * 0.5 + 1.5, -ph * 0.5 + 1.5, pw - 3, unit * 38, [20, 20, 0, 0]);
      ctx.fill();
      drawCenteredText(
        ctx,
        pn.title,
        0,
        -ph * 0.5 + unit * 20,
        `800 ${Math.round(unit * 14)}px system-ui, sans-serif`,
        '#031014',
        pw - 24
      );

      if (pn.isMusic) {
        const barCount = 18;
        for (let b = 0; b < barCount; b++) {
          const liveAmp =
            audioBars && audioBars.length > b
              ? audioBars[b]
              : 0.22 + 0.72 * Math.abs(Math.sin(safeT * 5.2 + b * 0.55));
          const bh = unit * (18 + liveAmp * 95);
          const bx = -pw * 0.36 + b * (pw * 0.042);
          ctx.fillStyle = pal.bright;
          ctx.beginPath();
          ctx.roundRect(bx, unit * 10 - bh * 0.5, unit * 6.5, bh, 4);
          ctx.fill();
        }
        drawCenteredText(ctx, `🎵 ${pn.sub}`, 0, ph * 0.32, `700 ${Math.round(unit * 11.5)}px ui-monospace, monospace`, '#a7f3d0', pw - 24);
      } else {
        drawCoverImage(ctx, pn.img, -pw * 0.44, -ph * 0.5 + unit * 52, pw * 0.88, ph * 0.62, 14, 1.05);
        drawCenteredText(ctx, pn.sub, 0, ph * 0.36, `600 ${Math.round(unit * 12.5)}px system-ui, sans-serif`, '#cbd5e1', pw - 24);
      }
      ctx.restore();
    });
  }

  // =========================================================================
  // SCENE 6: "CONNECT EVERY FEATURE" MATRIX + 3D SKEW PUSH (20.6s .. 25.0s)
  // =========================================================================
  else if (act.id === 'superpower_matrix') {
    const pushOut = clamp01((actLocal - 0.62) / 0.38);
    const camZoom = 1 + easeInOutCubic(pushOut) * 1.15;
    const tiltRad = easeInOutCubic(pushOut) * -0.18;

    ctx.save();
    ctx.translate(w * 0.5, h * 0.53);
    ctx.rotate(tiltRad);
    ctx.scale(camZoom, camZoom);
    ctx.translate(-w * 0.5, -h * 0.53);

    ctx.globalAlpha = 1 - pushOut * 0.7;
    const headFont = `800 ${Math.round(unit * (isPortrait ? 25 : 35))}px system-ui, -apple-system, sans-serif`;
    ctx.font = headFont;
    const headTxt = 'Connect Every Feature';
    const headWidth = ctx.measureText(headTxt).width;
    drawSpinningSparklePrism(ctx, w * 0.5 - headWidth * 0.5 - unit * 12, h * 0.15, unit * 13, safeT * 3, pal);
    drawCenteredText(ctx, headTxt, w * 0.5 + unit * 14, h * 0.15, headFont, '#f8fafc');
    drawCenteredText(
      ctx,
      'Zero wasted origin limits • Fast on any network',
      w * 0.5,
      h * 0.23,
      `600 ${Math.round(unit * 15)}px system-ui, sans-serif`,
      pal.bright
    );

    const frameW = w * (isPortrait ? 0.88 : 0.56);
    const frameH = unit * (isPortrait ? 255 : 275);
    const fx = w * 0.5 - frameW * 0.5;
    const fy = h * 0.29;
    drawObsidianGlassFrame(ctx, fx, fy, frameW, frameH, 24, pal.primary, 0.4, 0.82);

    const tiles = [
      { ico: '📄', t: '10 PYQ PDFs', c: '#fbbf24' },
      { ico: '🤖', t: 'Hinglish AI', c: pal.bright },
      { ico: '🎧', t: `${data.catalogSongsCount} Songs`, c: '#22c55e' },
      { ico: '🧭', t: '5-Block Map', c: '#38bdf8' },
      { ico: '⚖️', t: '75% Bunk', c: '#f43f5e' },
      { ico: '⚡', t: '6s Offline', c: '#22d3ee' },
      { ico: '🍱', t: 'Canteen/P2P', c: '#d946ef' },
      { ico: '🎨', t: '4 Sky Themes', c: '#a78bfa' },
    ];

    const cols = isPortrait ? 2 : 4;
    const gap = unit * 14;
    const cellW = (frameW - gap * (cols + 1)) / cols;
    const cellH = (frameH - gap * ((tiles.length / cols) + 1)) / (tiles.length / cols);

    tiles.forEach((item, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const tx = fx + gap + col * (cellW + gap);
      const ty = fy + gap + row * (cellH + gap);
      const reveal = easeOutBack(clamp01((actLocal - idx * 0.022) / 0.14));
      const isLit = Math.floor(actLocal * 10) % tiles.length === idx;

      ctx.save();
      ctx.globalAlpha *= reveal;
      drawObsidianGlassFrame(ctx, tx, ty, cellW, cellH, 16, isLit ? pal.bright : item.c, isLit ? 0.85 : 0.35, 0.9);
      drawCenteredText(ctx, item.ico, tx + cellW * 0.5, ty + cellH * 0.4, `700 ${Math.round(unit * 26)}px system-ui`, '#ffffff');
      drawCenteredText(ctx, item.t, tx + cellW * 0.5, ty + cellH * 0.76, `700 ${Math.round(unit * 12)}px system-ui, sans-serif`, '#e2e8f0', cellW - 10);
      ctx.restore();
    });
    ctx.restore();
  }

  // =========================================================================
  // SCENE 7: SPINNING 3D PRISM + SPLIT SENTENCE REVEAL (25.0s .. 28.6s)
  // =========================================================================
  else if (act.id === 'prism_statement') {
    const isSecondLine = actLocal >= 0.52;
    const localLine = isSecondLine ? (actLocal - 0.52) / 0.48 : actLocal / 0.52;
    const p = easeOutCubic(localLine);
    const fadeOut = isSecondLine ? 1 : localLine > 0.84 ? 1 - (localLine - 0.84) / 0.16 : 1;

    ctx.save();
    ctx.globalAlpha = fadeOut;

    const gapOffset = unit * (isPortrait ? 52 : 76) * (0.65 + p * 0.35);
    drawSpinningSparklePrism(
      ctx,
      w * 0.5,
      h * 0.5,
      unit * (isPortrait ? 22 : 28 + beatPulse * 4),
      safeT * 4.2,
      pal
    );

    ctx.textBaseline = 'middle';
    const fontSz = Math.round(unit * (isPortrait ? 22 : 34));
    ctx.font = `700 ${fontSz}px system-ui, -apple-system, sans-serif`;

    if (!isSecondLine) {
      ctx.textAlign = 'right';
      ctx.fillStyle = pal.bright;
      ctx.fillText('Campus life', w * 0.5 - gapOffset, h * 0.5);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#f8fafc';
      ctx.fillText('reimagined', w * 0.5 + gapOffset, h * 0.5);
    } else {
      ctx.textAlign = 'right';
      ctx.fillStyle = '#94a3b8';
      ctx.fillText('with', w * 0.5 - gapOffset * 0.8, h * 0.5);
      ctx.textAlign = 'left';
      ctx.fillStyle = pal.bright;
      ctx.font = `900 ${Math.round(fontSz * 1.1)}px system-ui, -apple-system, sans-serif`;
      ctx.fillText("ikA's World", w * 0.5 + gapOffset * 0.8, h * 0.5);
    }
    ctx.restore();
  }

  // =========================================================================
  // SCENE 8: CURVED AURORA HORIZON FINALE + CLEAN CTA (28.6s .. 32.0s)
  // =========================================================================
  else {
    const p = easeOutCubic(actLocal);
    drawAuroraWaveArc(ctx, w, h, safeT, pal, unit, 'close', beatPulse);

    ctx.save();
    ctx.globalAlpha = clamp01(p * 1.4);

    if (images.icon) {
      const sz = unit * 44;
      drawCoverImage(ctx, images.icon, w * 0.5 - sz * 0.5, h * 0.28, sz, sz, 12);
    }

    drawCenteredText(
      ctx,
      "ikA's World",
      w * 0.5,
      h * 0.45,
      `900 ${Math.round(unit * (isPortrait ? 44 : 64))}px system-ui, -apple-system, sans-serif`,
      pal.bright
    );

    drawCenteredText(
      ctx,
      '✦ Launch  •  ki-world.vercel.app',
      w * 0.5,
      h * 0.56,
      `700 ${Math.round(unit * (isPortrait ? 15 : 20))}px ui-monospace, monospace`,
      '#cbd5e1'
    );
    ctx.restore();
  }

  // Sleek translucent voiceover caption bar at lower center (fits cleanly above CTA button)
  if (config.showVoiceCaptions) {
    ctx.save();
    ctx.font = `600 ${Math.round(unit * (isPortrait ? 11 : 12))}px system-ui, sans-serif`;
    const cw = Math.min(w * (isPortrait ? 0.86 : 0.62), ctx.measureText(act.captionLine).width + unit * 36);
    const cy = h - unit * (isPortrait ? 52 : 34);
    drawObsidianGlassFrame(ctx, w * 0.5 - cw * 0.5, cy - unit * 15, cw, unit * 30, 999, pal.bright, 0.3, 0.72);
    drawCenteredText(
      ctx,
      act.captionLine,
      w * 0.5,
      cy,
      `600 ${Math.round(unit * (isPortrait ? 11 : 12))}px system-ui, sans-serif`,
      '#f1f5f9',
      cw - 24
    );
    ctx.restore();
  }

  const prog = clamp01(safeT / COMMERCIAL_TOTAL_SEC);
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fillRect(0, h - 3, w, 3);
  ctx.fillStyle = pal.bright;
  ctx.fillRect(0, h - 3, w * prog, 3);
}

/**
 * Dynamic Commercial Soundtrack + Custom Song Chorus Seeker + Custom Voiceover Mixer:
 * - Resolves Direct-CDN song stream (or custom local audio file) starting directly at Chorus/Drop (`songStartSec`)
 * - Live Web Audio FFT AnalyserNode (`getAudioReactivity()`) drives pulsing graphics at 60fps
 * - Optional Custom Recorded/Uploaded Voiceover track mixed cleanly alongside song (and baked into exported MP4!)
 * - Sidechain ducking (`setVoiceDucking(true)`) so music automatically lowers softly whenever voiceover speaks
 * - Clean 1.8s outro fade-out at the end of the 32s commercial
 */
export class CommercialSoundtrackEngine {
  private ctx: AudioContext;
  private masterGain: GainNode;
  private fadeOutGain: GainNode;
  private musicDuckGain: GainNode;
  private synthMixGain: GainNode;
  private sfxGain: GainNode;
  private voiceTrackGain: GainNode;
  private analyser: AnalyserNode;
  private freqBuf: Uint8Array<ArrayBuffer>;
  private streamDest: MediaStreamAudioDestinationNode | null = null;
  private timerId: number | null = null;
  private isRunning = false;
  private getTimeSec: () => number;
  private lastStep = -1;
  private lastClockSec = 0;
  private firedCues = new Set<string>();
  private sfxMode: CommercialSfxMode = 'saas_glass';
  private songEl: HTMLAudioElement | null = null;
  private songStartSec = 0;
  private songReady = false;
  private customVoiceEl: HTMLAudioElement | null = null;
  private customVoiceReady = false;

  constructor(getTimeSec: () => number, captureAudioStream = false) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new AudioCtx();

    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 64;
    this.freqBuf = new Uint8Array(new ArrayBuffer(this.analyser.frequencyBinCount));

    this.fadeOutGain = this.ctx.createGain();
    this.fadeOutGain.gain.value = 1;
    this.fadeOutGain.connect(this.analyser);
    this.analyser.connect(this.ctx.destination);

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.44;
    this.masterGain.connect(this.fadeOutGain);

    this.musicDuckGain = this.ctx.createGain();
    this.musicDuckGain.gain.value = 1;
    this.musicDuckGain.connect(this.masterGain);

    this.synthMixGain = this.ctx.createGain();
    this.synthMixGain.gain.value = 0.45;
    this.synthMixGain.connect(this.musicDuckGain);

    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = 0.78;
    this.sfxGain.connect(this.masterGain);

    this.voiceTrackGain = this.ctx.createGain();
    this.voiceTrackGain.gain.value = 1.05;
    this.voiceTrackGain.connect(this.masterGain);

    if (captureAudioStream && typeof this.ctx.createMediaStreamDestination === 'function') {
      this.streamDest = this.ctx.createMediaStreamDestination();
      this.fadeOutGain.connect(this.streamDest);
    }
    this.getTimeSec = getTimeSec;
  }

  public getFrequencyBars(count = 18): number[] | null {
    if (!this.isRunning) return null;
    try {
      this.analyser.getByteFrequencyData(this.freqBuf);
      const out: number[] = [];
      const len = this.freqBuf.length;
      for (let i = 0; i < count; i++) {
        const idx = Math.min(len - 1, Math.floor((i / count) * len * 0.85));
        out.push(this.freqBuf[idx] / 255);
      }
      return out;
    } catch {
      return null;
    }
  }

  public getAudioStream(): MediaStream | null {
    return this.streamDest ? this.streamDest.stream : null;
  }

  public setMuted(muted: boolean) {
    this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.44, this.ctx.currentTime, 0.04);
    if (this.songEl) this.songEl.muted = muted;
    if (this.customVoiceEl) this.customVoiceEl.muted = muted;
  }

  public setSfxMode(mode: CommercialSfxMode) {
    this.sfxMode = mode;
  }

  public setVoiceDucking(speaking: boolean) {
    this.musicDuckGain.gain.setTargetAtTime(speaking ? 0.3 : 1.0, this.ctx.currentTime, 0.08);
  }

  public notifySeek(sec: number) {
    this.lastClockSec = sec;
    this.firedCues.clear();
    if (this.songEl && this.songReady) {
      try {
        const dur = this.songEl.duration || 180;
        const target = Math.min(Math.max(0, dur - 5), this.songStartSec + sec);
        this.songEl.currentTime = target;
      } catch {}
    }
    if (this.customVoiceEl && this.customVoiceReady) {
      try {
        this.customVoiceEl.currentTime = Math.max(0, Math.min(this.customVoiceEl.duration || sec, sec));
      } catch {}
    }
  }

  public attachSongCdnUrl(cdnUrl: string | null, startOffsetSec = 0) {
    if (this.songEl) {
      try {
        this.songEl.pause();
        this.songEl.src = '';
      } catch {}
      this.songEl = null;
      this.songReady = false;
    }
    this.songStartSec = Math.max(0, startOffsetSec || 0);
    if (!cdnUrl || typeof Audio === 'undefined') {
      this.synthMixGain.gain.setTargetAtTime(0.45, this.ctx.currentTime, 0.08);
      return;
    }

    try {
      const el = new Audio();
      el.crossOrigin = 'anonymous';
      el.loop = true;
      el.preload = 'auto';
      el.src = cdnUrl;
      const node = this.ctx.createMediaElementSource(el);
      const songGain = this.ctx.createGain();
      songGain.gain.value = 0.78;
      node.connect(songGain);
      songGain.connect(this.musicDuckGain);
      el.addEventListener(
        'canplay',
        () => {
          if (this.songEl !== el) return;
          this.songReady = true;
          try {
            const dur = el.duration || 180;
            el.currentTime = Math.min(Math.max(0, dur - 8), this.songStartSec + (this.getTimeSec() % 20));
          } catch {}
          this.synthMixGain.gain.setTargetAtTime(0.1, this.ctx.currentTime, 0.16);
          if (this.isRunning) {
            void el.play().catch(() => {});
          }
        },
        { once: true }
      );
      this.songEl = el;
      if (this.isRunning) {
        void el.play().catch(() => {});
      }
    } catch {
      this.synthMixGain.gain.setTargetAtTime(0.45, this.ctx.currentTime, 0.08);
    }
  }

  public attachCustomVoiceUrl(voiceUrl: string | null) {
    if (this.customVoiceEl) {
      try {
        this.customVoiceEl.pause();
        this.customVoiceEl.src = '';
      } catch {}
      this.customVoiceEl = null;
      this.customVoiceReady = false;
    }
    if (!voiceUrl || typeof Audio === 'undefined') {
      this.setVoiceDucking(false);
      return;
    }

    try {
      const el = new Audio();
      el.crossOrigin = 'anonymous';
      el.preload = 'auto';
      el.src = voiceUrl;
      const node = this.ctx.createMediaElementSource(el);
      node.connect(this.voiceTrackGain);
      el.onplay = () => this.setVoiceDucking(true);
      el.onended = () => this.setVoiceDucking(false);
      el.onpause = () => this.setVoiceDucking(false);
      el.addEventListener(
        'canplay',
        () => {
          if (this.customVoiceEl !== el) return;
          this.customVoiceReady = true;
          try {
            el.currentTime = this.getTimeSec();
          } catch {}
          if (this.isRunning) {
            void el.play().catch(() => {});
          }
        },
        { once: true }
      );
      this.customVoiceEl = el;
      if (this.isRunning) {
        void el.play().catch(() => {});
      }
    } catch {}
  }

  public triggerMemeSfx(sfx: MemeSfxId) {
    if (this.sfxMode === 'off' || this.ctx.state === 'closed') return;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    const now = this.ctx.currentTime;

    if (sfx === 'glass_click') {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1450, now);
      osc.frequency.exponentialRampToValueAtTime(620, now + 0.06);
      g.gain.setValueAtTime(0.55, now);
      g.gain.exponentialRampToValueAtTime(0.002, now + 0.07);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.08);
      return;
    }

    if (sfx === 'aurora_whoosh') {
      const len = Math.floor(this.ctx.sampleRate * 0.48);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        ch[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(280, now);
      bp.frequency.exponentialRampToValueAtTime(1650, now + 0.35);
      bp.Q.value = 1.6;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.32, now);
      g.gain.exponentialRampToValueAtTime(0.004, now + 0.48);
      src.connect(bp);
      bp.connect(g);
      g.connect(this.sfxGain);
      src.start(now);
      return;
    }

    if (sfx === 'sparkle_chime') {
      [880, 1174.66, 1567.98].forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        const st = now + i * 0.055;
        osc.frequency.setValueAtTime(freq, st);
        g.gain.setValueAtTime(0.24, st);
        g.gain.exponentialRampToValueAtTime(0.001, st + 0.45);
        osc.connect(g);
        g.connect(this.sfxGain);
        osc.start(st);
        osc.stop(st + 0.48);
      });
      return;
    }

    if (sfx === 'prism_drop') {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(48, now + 0.32);
      g.gain.setValueAtTime(0.65, now);
      g.gain.exponentialRampToValueAtTime(0.002, now + 0.42);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.45);
      return;
    }

    if (sfx === 'vine_boom') {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(118, now);
      osc.frequency.exponentialRampToValueAtTime(34, now + 0.36);
      g.gain.setValueAtTime(0.88, now);
      g.gain.exponentialRampToValueAtTime(0.002, now + 0.52);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.55);
      return;
    }

    if (sfx === 'record_scratch') {
      const len = Math.floor(this.ctx.sampleRate * 0.22);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1500, now);
      bp.frequency.exponentialRampToValueAtTime(450, now + 0.11);
      bp.frequency.exponentialRampToValueAtTime(2100, now + 0.2);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.45, now);
      g.gain.exponentialRampToValueAtTime(0.004, now + 0.22);
      src.connect(bp);
      bp.connect(g);
      g.connect(this.sfxGain);
      src.start(now);
      return;
    }

    if (sfx === 'alert' || sfx === 'cash_ching') {
      const notes = sfx === 'alert' ? [987.77, 1396.91] : [1567.98, 2093.0];
      notes.forEach((f, idx) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        const st = now + idx * 0.075;
        osc.frequency.setValueAtTime(f, st);
        g.gain.setValueAtTime(0.32, st);
        g.gain.exponentialRampToValueAtTime(0.002, st + 0.25);
        osc.connect(g);
        g.connect(this.sfxGain);
        osc.start(st);
        osc.stop(st + 0.28);
      });
      return;
    }

    if (sfx === 'bonk') {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(480, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.13);
      g.gain.setValueAtTime(0.55, now);
      g.gain.exponentialRampToValueAtTime(0.002, now + 0.15);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.16);
      return;
    }

    [349.23, 440.0, 523.25].forEach((freq) => {
      const osc = this.ctx.createOscillator();
      const flt = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(2200, now);
      g.gain.setValueAtTime(0.18, now);
      g.gain.exponentialRampToValueAtTime(0.002, now + 0.32);
      osc.connect(flt);
      flt.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.35);
    });
  }

  public start() {
    if (this.isRunning) return;
    this.isRunning = true;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    if (this.songEl && this.songReady) {
      void this.songEl.play().catch(() => {});
    }
    if (this.customVoiceEl && this.customVoiceReady) {
      void this.customVoiceEl.play().catch(() => {});
    }
    const eighthSec = 60 / 120 / 2;
    this.timerId = window.setInterval(() => {
      if (!this.isRunning) return;
      const t = this.getTimeSec();
      if (t + 0.5 < this.lastClockSec) {
        this.firedCues.clear();
        if (this.customVoiceEl && this.customVoiceReady) {
          try {
            this.customVoiceEl.currentTime = 0;
            void this.customVoiceEl.play().catch(() => {});
          } catch {}
        }
      }
      this.lastClockSec = t;

      const fadeTarget =
        t >= COMMERCIAL_TOTAL_SEC - 2.0
          ? Math.max(0.03, 1 - (t - (COMMERCIAL_TOTAL_SEC - 2.0)) / 1.8)
          : 1;
      this.fadeOutGain.gain.setTargetAtTime(fadeTarget, this.ctx.currentTime, 0.08);

      if (this.sfxMode !== 'off') {
        const act = getCurrentCommercialAct(t);
        for (const cue of act.cues) {
          if (!this.firedCues.has(cue.id) && t >= cue.atSec && t - cue.atSec < 0.45) {
            this.firedCues.add(cue.id);
            this.triggerMemeSfx(this.sfxMode === 'meme_hype' ? cue.memeSfx : cue.saasSfx);
          }
        }
      }

      const step = Math.floor(t / eighthSec);
      if (step === this.lastStep) return;
      this.lastStep = step;
      this.triggerStep(step, t);
    }, 35);
  }

  private triggerStep(step: number, tSec: number) {
    const now = this.ctx.currentTime;
    const isDrop = tSec >= 0.8 && tSec < COMMERCIAL_TOTAL_SEC - 1.5;

    if (isDrop && step % 2 === 0) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(108, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);
      g.gain.setValueAtTime(0.45, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(g);
      g.connect(this.synthMixGain);
      osc.start(now);
      osc.stop(now + 0.19);
    }

    if (isDrop && step % 2 === 1) {
      const len = Math.floor(this.ctx.sampleRate * 0.035);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.35));
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 7200;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.08, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
      src.connect(hp);
      hp.connect(g);
      g.connect(this.synthMixGain);
      src.start(now);
    }

    const progression = [
      [82.41, 164.81, 246.94, 329.63, 369.99],
      [65.41, 130.81, 261.63, 329.63, 392.0],
      [98.0, 196.0, 293.66, 392.0, 440.0],
      [73.42, 146.83, 293.66, 369.99, 440.0],
    ];
    const chord = progression[Math.floor(step / 8) % progression.length];

    if (step % 4 === 0) {
      const osc = this.ctx.createOscillator();
      const flt = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(chord[0], now);
      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(420, now);
      g.gain.setValueAtTime(0.3, now);
      g.gain.exponentialRampToValueAtTime(0.002, now + 0.55);
      osc.connect(flt);
      flt.connect(g);
      g.connect(this.synthMixGain);
      osc.start(now);
      osc.stop(now + 0.58);
    }

    const noteFreq = chord[1 + (step % 4)];
    const arp = this.ctx.createOscillator();
    const arpG = this.ctx.createGain();
    arp.type = 'sine';
    arp.frequency.setValueAtTime(noteFreq, now);
    arpG.gain.setValueAtTime(0.09, now);
    arpG.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    arp.connect(arpG);
    arpG.connect(this.synthMixGain);
    arp.start(now);
    arp.stop(now + 0.26);
  }

  public stop() {
    this.isRunning = false;
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    if (this.songEl) {
      try {
        this.songEl.pause();
        this.songEl.src = '';
      } catch {}
      this.songEl = null;
    }
    if (this.customVoiceEl) {
      try {
        this.customVoiceEl.pause();
        this.customVoiceEl.src = '';
      } catch {}
      this.customVoiceEl = null;
    }
    if (this.ctx.state !== 'closed') {
      void this.ctx.close().catch(() => {});
    }
  }
}
