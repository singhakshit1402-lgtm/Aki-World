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
}

export const DEFAULT_AD_CONFIG: CommercialAdConfig = {
  themeId: 'emerald_silk',
  sfxMode: 'saas_glass',
  showVoiceCaptions: false,
  customTagline: 'ABES CSE Super Portal • Offline First',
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
  query: string | null;
}

export const COMMERCIAL_SONG_PRESETS: CommercialSongPreset[] = [
  { id: 'heeriye', label: '✨ Heeriye (Silk Remix Fit)', query: 'Heeriye Jasleen Royal Arijit Singh' },
  { id: 'ishq', label: '🎵 Ishq Di Bajiyaan (Anthem)', query: 'Ishq Di Bajiyaan Diljit Dosanjh' },
  { id: 'apna', label: '💜 Apna Bana Le (Chill)', query: 'Apna Bana Le Arijit Singh' },
  { id: 'chashma', label: '🕶️ Kala Chashma (Hype)', query: 'Kala Chashma Badshah Neha Kakkar' },
  { id: 'synth', label: '🎛️ Silk Studio Lounge Beat Only', query: null },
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
  captionLine: string;
  cues: CommercialSfxCue[];
}

export const COMMERCIAL_TOTAL_SEC = 26;

export const COMMERCIAL_ACTS: CommercialActSpec[] = [
  {
    id: 'hero_aurora',
    label: '01 Aurora Open',
    startSec: 0,
    endSec: 2.6,
    ctaLabel: 'Open Portal Overview →',
    ctaView: 'home',
    captionLine: "Meet ikA's World — ABES CSE's AI-first campus super portal.",
    voiceScript: "Meet ikA's World — your campus super A.I., built for zero limits.",
    cues: [{ id: 'c1', atSec: 0.15, saasSfx: 'aurora_whoosh', memeSfx: 'record_scratch' }],
  },
  {
    id: 'stacked_windows',
    label: '02 Stack 3D',
    startSec: 2.6,
    endSec: 6.4,
    ctaLabel: 'Open End-Term Desk →',
    ctaView: 'papers',
    captionLine: 'Exam Command Desk, Offline Spotify & Hinglish Oracle unified in one place.',
    voiceScript: 'Ten last-year End-Term papers, offline global music, and Hinglish intelligence in one workspace.',
    cues: [{ id: 'c2', atSec: 3.1, saasSfx: 'sparkle_chime', memeSfx: 'alert' }],
  },
  {
    id: 'macro_click',
    label: '03 Macro Zoom',
    startSec: 6.4,
    endSec: 9.4,
    ctaLabel: 'Open AI Chat →',
    ctaView: 'chat',
    captionLine: 'One tap on Ask ikA triggers instant exam PDFs, answers & calculations.',
    voiceScript: 'Just type what you need, tap Ask ikA, and watch everything resolve instantly.',
    cues: [
      { id: 'c3a', atSec: 7.75, saasSfx: 'glass_click', memeSfx: 'vine_boom' },
      { id: 'c3b', atSec: 8.75, saasSfx: 'prism_drop', memeSfx: 'cash_ching' },
    ],
  },
  {
    id: 'ai_reply',
    label: '04 AI Response',
    startSec: 9.4,
    endSec: 12.8,
    ctaLabel: 'Try AI Solver →',
    ctaView: 'chat',
    captionLine: 'Returns verified Maths & C++ End-Term PDFs + exact 75% safe bunk math.',
    voiceScript: 'Get verified End-Term P.Y.Q. PDFs and exact seventy five percent bunk math right inside chat.',
    cues: [{ id: 'c4', atSec: 10.45, saasSfx: 'sparkle_chime', memeSfx: 'cash_ching' }],
  },
  {
    id: 'device_carousel',
    label: '05 Showcase',
    startSec: 12.8,
    endSec: 16.6,
    ctaLabel: 'Explore Cabin Map →',
    ctaView: 'cabin',
    captionLine: 'Split Exam Desk, Direct-CDN Offline Spotify & 5-Block Photo Cabin Map.',
    voiceScript: 'Explore the Split Exam Desk, zero-origin offline Spotify, and real doorway photo cabin maps.',
    cues: [
      { id: 'c5a', atSec: 13.0, saasSfx: 'aurora_whoosh', memeSfx: 'airhorn' },
      { id: 'c5b', atSec: 15.1, saasSfx: 'glass_click', memeSfx: 'bonk' },
    ],
  },
  {
    id: 'superpower_matrix',
    label: '06 Ecosystem',
    startSec: 16.6,
    endSec: 20.6,
    ctaLabel: 'Open Bunk & Sync →',
    ctaView: 'bunk_sgpa',
    captionLine: 'Every student tool synced mobile to laptop with ultra-minimal server usage.',
    voiceScript: 'Every campus essential synced effortlessly between mobile and laptop, engineered to sip zero wasted bandwidth.',
    cues: [{ id: 'c6', atSec: 18.85, saasSfx: 'prism_drop', memeSfx: 'vine_boom' }],
  },
  {
    id: 'prism_statement',
    label: '07 Vision',
    startSec: 20.6,
    endSec: 23.6,
    ctaLabel: 'Open Portal Overview →',
    ctaView: 'home',
    captionLine: "Campus life, reimagined — with ikA's World.",
    voiceScript: "The future of your campus is already here — with ikA's World.",
    cues: [{ id: 'c7', atSec: 21.1, saasSfx: 'sparkle_chime', memeSfx: 'alert' }],
  },
  {
    id: 'aurora_outro',
    label: '08 Finale CTA',
    startSec: 23.6,
    endSec: 26.0,
    ctaLabel: 'Get Started Now →',
    ctaView: 'home',
    captionLine: "ikA's World — Get started at ki-world.vercel.app",
    voiceScript: "Get started today on ikA's World.",
    cues: [{ id: 'c8', atSec: 23.9, saasSfx: 'aurora_whoosh', memeSfx: 'airhorn' }],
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

// ---------- CINEMATIC DRAWING PRIMITIVES (INSPIRED BY DOKS.AI) ----------
function drawStudioBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  tSec: number,
  pal: CommercialThemePalette,
  unit: number
) {
  ctx.fillStyle = pal.bgCore;
  ctx.fillRect(0, 0, w, h);

  // Subtle volumetric aurora glow pools
  const g1 = ctx.createRadialGradient(
    w * (0.28 + Math.sin(tSec * 0.45) * 0.08),
    h * 0.72,
    unit * 10,
    w * 0.3,
    h * 0.75,
    w * 0.72
  );
  g1.addColorStop(0, rgba(pal.primary, 0.28));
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
  g2.addColorStop(0, rgba(pal.bright, 0.16));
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
  mode: 'open' | 'close'
) {
  ctx.save();
  const phase = mode === 'open' ? Math.sin(tSec * 1.1) * 18 : Math.cos(tSec * 0.9) * 14;
  ctx.beginPath();
  if (mode === 'open') {
    ctx.moveTo(-w * 0.1, h * 0.95);
    ctx.bezierCurveTo(w * 0.25, h * 0.58 + phase, w * 0.62, h * 0.36 - phase, w * 1.15, h * 0.72);
    ctx.lineTo(w * 1.15, h * 1.15);
    ctx.lineTo(-w * 0.1, h * 1.15);
  } else {
    ctx.moveTo(-w * 0.1, h * 0.68);
    ctx.bezierCurveTo(w * 0.3, h * 0.94 + phase, w * 0.7, h * 0.94 - phase, w * 1.1, h * 0.68);
    ctx.lineTo(w * 1.1, h * 1.15);
    ctx.lineTo(-w * 0.1, h * 1.15);
  }
  ctx.closePath();

  const grd = ctx.createLinearGradient(0, h * 0.45, w, h);
  grd.addColorStop(0, rgba(pal.bright, 0.52));
  grd.addColorStop(0.5, rgba(pal.primary, 0.34));
  grd.addColorStop(1, rgba(pal.secondary, 0.12));
  ctx.filter = `blur(${Math.round(unit * 26)}px)`;
  ctx.fillStyle = grd;
  ctx.fill();
  ctx.restore();
}

/** Signature rotating 3D faceted 4-point star prism (✦) */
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

  // Outer aura bloom
  const halo = ctx.createRadialGradient(0, 0, size * 0.1, 0, 0, size * 1.35);
  halo.addColorStop(0, rgba(pal.bright, 0.65));
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, size * 1.35, 0, Math.PI * 2);
  ctx.fill();

  // Four shaded triangular facets for crisp 3D gem depth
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

  // Top-left bright facet, bottom-right deep facet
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
  const y = cy - pillH * 0.5;

  ctx.save();
  // Outer faint concentric ring behind button when hovered/clicked
  if (buttonHoverGlow > 0.05) {
    const bx = x + pillW - unit * 68;
    const by = cy;
    const rad = unit * (42 + buttonHoverGlow * 36);
    ctx.strokeStyle = rgba(pal.bright, (1 - buttonHoverGlow) * 0.45);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(bx, by, rad, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(6, 15, 20, 0.88)';
  ctx.strokeStyle = rgba(pal.bright, 0.36);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x, y, pillW, pillH, 999);
  ctx.fill();
  ctx.stroke();

  // Search icon + Query text
  ctx.font = `600 ${Math.round(unit * 14.5)}px system-ui, -apple-system, sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = rgba(pal.bright, 0.85);
  ctx.fillText('🔍', x + unit * 18, cy);

  ctx.fillStyle = '#cbd5e1';
  ctx.fillText(queryText, x + unit * 44, cy, pillW - unit * 182);

  // Right luminous Ask ikA button
  const btnW = unit * 116;
  const btnH = pillH - unit * 12;
  const btnX = x + pillW - btnW - unit * 7;
  const btnY = cy - btnH * 0.5;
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

function getCurrentAct(tSec: number): CommercialActSpec {
  return (
    COMMERCIAL_ACTS.find((a) => tSec >= a.startSec && tSec < a.endSec) ||
    COMMERCIAL_ACTS[COMMERCIAL_ACTS.length - 1]
  );
}

/**
 * Renders an exact frame (0..26s) of the Doks.ai-inspired Silk SaaS Commercial
 * with custom ikA's World personality, configurable theme palettes, real UI screens, and 60fps 3D motion.
 */
export function renderCommercialFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  tSec: number,
  data: CommercialLiveData,
  images: CommercialImageMap,
  config: CommercialAdConfig = DEFAULT_AD_CONFIG
): void {
  const safeT = ((tSec % COMMERCIAL_TOTAL_SEC) + COMMERCIAL_TOTAL_SEC) % COMMERCIAL_TOTAL_SEC;
  const pal = COMMERCIAL_THEMES[config.themeId] || COMMERCIAL_THEMES.emerald_silk;
  const act = getCurrentAct(safeT);
  const actDur = Math.max(0.5, act.endSec - act.startSec);
  const actLocal = clamp01((safeT - act.startSec) / actDur);
  const isPortrait = h > w * 1.15;
  const unit = Math.min(w, h) / (isPortrait ? 520 : 600);

  ctx.clearRect(0, 0, w, h);
  drawStudioBackdrop(ctx, w, h, safeT, pal, unit);

  // =========================================================================
  // SCENE 1: EMERALD AURORA SWEEP + BIG HERO TITLE (0.0s .. 2.6s)
  // =========================================================================
  if (act.id === 'hero_aurora') {
    const p = easeOutCubic(actLocal);
    drawAuroraWaveArc(ctx, w, h, safeT, pal, unit, 'open');

    // Subtle crest pill + spinning prism above huge hero headline
    const iconY = h * 0.34 - (1 - p) * 20;
    ctx.save();
    ctx.globalAlpha = easeOutCubic(actLocal * 1.6);
    drawSpinningSparklePrism(ctx, w * 0.5 - unit * 68, iconY, unit * 15, safeT * 3.1, pal);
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

    ctx.globalAlpha = easeOutCubic((actLocal - 0.25) / 0.55);
    drawCenteredText(
      ctx,
      config.customTagline?.trim() || `${data.totalStudents} ABES CSE Students • 0 Origin Waste • Offline Ready`,
      w * 0.5,
      h * 0.61,
      `600 ${Math.round(unit * (isPortrait ? 14.5 : 17.5))}px system-ui, sans-serif`,
      '#94a3b8',
      w * 0.88
    );
    ctx.restore();
  }

  // =========================================================================
  // SCENE 2: 3D TILTED STACKED GLASS WINDOWS + SEARCH BAR (2.6s .. 6.4s)
  // =========================================================================
  else if (act.id === 'stacked_windows') {
    const p = easeOutCubic(actLocal);
    drawAuroraWaveArc(ctx, w, h, safeT, pal, unit, 'open');

    // Floating Ask Pill descending cleanly near top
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

    // 3 Layered Glass UI Windows cascading smoothly with colored header tabs
    const cards = [
      { headerBg: pal.tabA, title: '📄 Exam Command Desk • 10 End-Term PDFs', sub: '2p–6p verified papers • Instant In-App Viewer & AI Keys' },
      { headerBg: pal.tabB, title: '🎧 Direct-CDN Music • 89 Offline Songs', sub: 'Play playlists for hours with 0 Vercel Origin audio transfer' },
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

      // Sleek Colored Header Tab (signature Doks.ai layered look!)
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
  // SCENE 3: MACRO ZOOM INTO GLOWING PILL + CURSOR CLICK RIPPLE (6.4s .. 9.4s)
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
      // Smooth camera pan + zoom right toward the Ask ikA button on the pill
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

      // Sleek circular translucent cursor ring gliding onto button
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

      // Concentric click sonar ripples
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

    // Morph into glowing horizontal cyan/emerald energy bar (5.2s shot in sample_ad)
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
  // SCENE 4: CLEAN AI CONVERSATION + PAPER/BUNK ANSWER (9.4s .. 12.8s)
  // =========================================================================
  else if (act.id === 'ai_reply') {
    drawSubtleDotMatrixGrid(ctx, w, h, pal, 0.36);

    const cardW = w * (isPortrait ? 0.86 : 0.54);
    const cardX = w * 0.5 - cardW * 0.5;
    const topY = h * 0.28;

    // 1. User query bubble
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

    // 2. AI Typing dots -> Expanded Crisp Result Box
    const aiY = topY + unit * 70;
    const expand = easeOutCubic(clamp01((actLocal - 0.24) / 0.35));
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
      // Three animated dots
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

      // Interactive action pill inside reply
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
  // SCENE 5: ANGLED HORIZONTAL DEVICE/FEATURE CAROUSEL (12.8s .. 16.6s)
  // =========================================================================
  else if (act.id === 'device_carousel') {
    drawAuroraWaveArc(ctx, w, h, safeT, pal, unit, 'open');
    const slideShift = easeInOutCubic(actLocal) * (isPortrait ? w * 1.15 : w * 0.42);

    const panels = [
      { pill: 'Split Exam Desk', title: '10 End-Term PYQs', sub: '8/10 Subjects Verified • Instant PDF', img: images.paperMaths, col: pal.tabA },
      { pill: 'Zero-Origin Spotify', title: 'Hours of Music', sub: 'Direct CDN • Persistent Metadata Cache', img: images.paperAi, col: pal.bright, isMusic: true },
      { pill: '5-Block Cabins', title: 'Real Doorway Map', sub: 'Aryabhatta, KC, Ramanujan, BH & VB', img: images.cabinPrerna, col: pal.secondary },
    ];

    const pw = unit * (isPortrait ? 270 : 320);
    const ph = unit * (isPortrait ? 310 : 340);
    const spacing = pw + unit * 42;
    const baseCenterX = w * 0.5 + (isPortrait ? pw * 0.35 : pw * 0.3) - slideShift;

    panels.forEach((pn, idx) => {
      const px = baseCenterX + idx * spacing;
      const py = h * 0.53;
      const dist = Math.abs(px - w * 0.5) / w;
      const sc = 1 - Math.min(0.18, dist * 0.25);

      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(-0.045);
      ctx.scale(sc, sc);
      ctx.globalAlpha = 1 - Math.min(0.5, dist * 0.65);

      // Clean floating label pill directly above card (7.8s/8.7s style from sample_ad!)
      drawObsidianGlassFrame(ctx, -unit * 95, -ph * 0.5 - unit * 48, unit * 190, unit * 34, 999, pn.col, 0.5, 0.9);
      drawCenteredText(
        ctx,
        pn.pill,
        0,
        -ph * 0.5 - unit * 31,
        `700 ${Math.round(unit * 13.5)}px system-ui, sans-serif`,
        '#f8fafc'
      );

      // Main card body
      drawObsidianGlassFrame(ctx, -pw * 0.5, -ph * 0.5, pw, ph, 22, pn.col, 0.52, 0.92);
      // Top accent bar inside panel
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
        '#031014'
      );

      if (pn.isMusic) {
        // Sleek emerald equalizer + offline playlist pill
        for (let b = 0; b < 18; b++) {
          const bh = unit * (24 + Math.abs(Math.sin(safeT * 5 + b * 0.55)) * 75);
          const bx = -pw * 0.36 + b * (pw * 0.042);
          ctx.fillStyle = pal.bright;
          ctx.beginPath();
          ctx.roundRect(bx, unit * 15 - bh * 0.5, unit * 6.5, bh, 4);
          ctx.fill();
        }
        drawCenteredText(ctx, '🎵 89 Songs Offline • 0 Origin Transfer', 0, ph * 0.32, `700 ${Math.round(unit * 12)}px ui-monospace, monospace`, '#a7f3d0', pw - 24);
      } else {
        drawCoverImage(ctx, pn.img, -pw * 0.44, -ph * 0.5 + unit * 52, pw * 0.88, ph * 0.62, 14, 1.05);
        drawCenteredText(ctx, pn.sub, 0, ph * 0.36, `600 ${Math.round(unit * 12.5)}px system-ui, sans-serif`, '#cbd5e1', pw - 24);
      }
      ctx.restore();
    });
  }

  // =========================================================================
  // SCENE 6: "EVERY CAMPUS SUPERPOWER" MATRIX + 3D SKEW PUSH (16.6s .. 20.6s)
  // =========================================================================
  else if (act.id === 'superpower_matrix') {
    const pushOut = clamp01((actLocal - 0.58) / 0.42);
    const camZoom = 1 + easeInOutCubic(pushOut) * 1.15;
    const tiltRad = easeInOutCubic(pushOut) * -0.18;

    ctx.save();
    ctx.translate(w * 0.5, h * 0.55);
    ctx.rotate(tiltRad);
    ctx.scale(camZoom, camZoom);
    ctx.translate(-w * 0.5, -h * 0.55);

    // Header above Matrix (measured dynamically so spinning prism sits cleanly left of title)
    ctx.globalAlpha = 1 - pushOut * 0.7;
    const headFont = `800 ${Math.round(unit * (isPortrait ? 25 : 35))}px system-ui, -apple-system, sans-serif`;
    ctx.font = headFont;
    const headTxt = 'Connect Every Feature';
    const headWidth = ctx.measureText(headTxt).width;
    drawSpinningSparklePrism(ctx, w * 0.5 - headWidth * 0.5 - unit * 12, h * 0.16, unit * 13, safeT * 3, pal);
    drawCenteredText(
      ctx,
      headTxt,
      w * 0.5 + unit * 14,
      h * 0.16,
      headFont,
      '#f8fafc'
    );
    drawCenteredText(
      ctx,
      'Zero wasted origin limits • Fast on any network',
      w * 0.5,
      h * 0.24,
      `600 ${Math.round(unit * 15)}px system-ui, sans-serif`,
      pal.bright
    );

    const frameW = w * (isPortrait ? 0.88 : 0.56);
    const frameH = unit * (isPortrait ? 260 : 285);
    const fx = w * 0.5 - frameW * 0.5;
    const fy = h * 0.31;
    drawObsidianGlassFrame(ctx, fx, fy, frameW, frameH, 24, pal.primary, 0.4, 0.82);

    const tiles = [
      { ico: '📄', t: '10 PYQ PDFs', c: '#fbbf24' },
      { ico: '🤖', t: 'Hinglish AI', c: pal.bright },
      { ico: '🎧', t: `${data.catalogSongsCount} Songs`, c: '#22c55e' },
      { ico: '🧭', t: '5-Block Map', c: '#38bdf8' },
      { ico: '⚖️', t: '75% Bunk', c: '#f43f5e' },
      { ico: '⚡', t: 'Delta Sync', c: '#22d3ee' },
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
  // SCENE 7: SPINNING 3D PRISM + SPLIT SENTENCE REVEAL (20.6s .. 23.6s)
  // =========================================================================
  else if (act.id === 'prism_statement') {
    const isSecondLine = actLocal >= 0.52;
    const localLine = isSecondLine ? (actLocal - 0.52) / 0.48 : actLocal / 0.52;
    const p = easeOutCubic(localLine);
    const fadeOut = isSecondLine ? 1 : localLine > 0.84 ? 1 - (localLine - 0.84) / 0.16 : 1;

    ctx.save();
    ctx.globalAlpha = fadeOut;

    const gapOffset = unit * (isPortrait ? 52 : 76) * (0.65 + p * 0.35);
    drawSpinningSparklePrism(ctx, w * 0.5, h * 0.5, unit * (isPortrait ? 22 : 28), safeT * 4.2, pal);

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
  // SCENE 8: CURVED AURORA HORIZON FINALE + CLEAN CTA (23.6s .. 26.0s)
  // =========================================================================
  else {
    const p = easeOutCubic(actLocal);
    drawAuroraWaveArc(ctx, w, h, safeT, pal, unit, 'close');

    ctx.save();
    ctx.globalAlpha = clamp01(p * 1.4);

    // Subtle crest emblem above brand title
    if (images.icon) {
      const sz = unit * 44;
      drawCoverImage(ctx, images.icon, w * 0.5 - sz * 0.5, h * 0.28, sz, sz, 12);
    }

    drawCenteredText(
      ctx,
      "ikA's World",
      w * 0.5,
      h * 0.46,
      `900 ${Math.round(unit * (isPortrait ? 44 : 64))}px system-ui, -apple-system, sans-serif`,
      pal.bright
    );

    drawCenteredText(
      ctx,
      '✦ Launch  •  ki-world.vercel.app',
      w * 0.5,
      h * 0.57,
      `700 ${Math.round(unit * (isPortrait ? 15 : 20))}px ui-monospace, monospace`,
      '#cbd5e1'
    );
    ctx.restore();
  }

  // Subtle clean voice caption strip ONLY when enabled by configurator
  if (config.showVoiceCaptions) {
    ctx.save();
    ctx.font = `600 ${Math.round(unit * 12)}px system-ui, sans-serif`;
    const cw = Math.min(w * 0.72, ctx.measureText(act.captionLine).width + unit * 36);
    const cy = h - unit * 34;
    drawObsidianGlassFrame(ctx, w * 0.5 - cw * 0.5, cy - unit * 15, cw, unit * 30, 999, pal.bright, 0.35, 0.78);
    drawCenteredText(ctx, act.captionLine, w * 0.5, cy, `600 ${Math.round(unit * 12)}px system-ui, sans-serif`, '#e2e8f0', cw - 20);
    ctx.restore();
  }

  // Razor-thin minimalist bottom progress hairline
  const prog = clamp01(safeT / COMMERCIAL_TOTAL_SEC);
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fillRect(0, h - 3, w, 3);
  ctx.fillStyle = pal.bright;
  ctx.fillRect(0, h - 3, w * prog, 3);
}

/**
 * Dynamic Commercial Soundtrack Mixer:
 * - Warm 120 BPM Electronic SaaS Lounge Groove (matching Doks.ai ad energy)
 * - Direct-to-CDN Real Song Mixer (0 Origin bytes) with voiceover ducking
 * - Sleek UI Glass SFX ('glass_click', 'aurora_whoosh', 'sparkle_chime', 'prism_drop') + Meme SFX Mode
 * - Automatic clean 1.8s end-of-spot audio fade-out (24.2s .. 26.0s)
 */
export class CommercialSoundtrackEngine {
  private ctx: AudioContext;
  private masterGain: GainNode;
  private fadeOutGain: GainNode;
  private musicDuckGain: GainNode;
  private synthMixGain: GainNode;
  private sfxGain: GainNode;
  private streamDest: MediaStreamAudioDestinationNode | null = null;
  private timerId: number | null = null;
  private isRunning = false;
  private getTimeSec: () => number;
  private lastStep = -1;
  private lastClockSec = 0;
  private firedCues = new Set<string>();
  private sfxMode: CommercialSfxMode = 'saas_glass';
  private songEl: HTMLAudioElement | null = null;
  private songReady = false;

  constructor(getTimeSec: () => number, captureAudioStream = false) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new AudioCtx();

    this.fadeOutGain = this.ctx.createGain();
    this.fadeOutGain.gain.value = 1;
    this.fadeOutGain.connect(this.ctx.destination);

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.42;
    this.masterGain.connect(this.fadeOutGain);

    this.musicDuckGain = this.ctx.createGain();
    this.musicDuckGain.gain.value = 1;
    this.musicDuckGain.connect(this.masterGain);

    this.synthMixGain = this.ctx.createGain();
    this.synthMixGain.gain.value = 0.48;
    this.synthMixGain.connect(this.musicDuckGain);

    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = 0.78;
    this.sfxGain.connect(this.masterGain);

    if (captureAudioStream && typeof this.ctx.createMediaStreamDestination === 'function') {
      this.streamDest = this.ctx.createMediaStreamDestination();
      this.fadeOutGain.connect(this.streamDest);
    }
    this.getTimeSec = getTimeSec;
  }

  public getAudioStream(): MediaStream | null {
    return this.streamDest ? this.streamDest.stream : null;
  }

  public setMuted(muted: boolean) {
    this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.42, this.ctx.currentTime, 0.04);
    if (this.songEl) this.songEl.muted = muted;
  }

  public setSfxMode(mode: CommercialSfxMode) {
    this.sfxMode = mode;
  }

  public setMemeSfxEnabled(enabled: boolean) {
    this.sfxMode = enabled ? 'saas_glass' : 'off';
  }

  public setVoiceDucking(speaking: boolean) {
    this.musicDuckGain.gain.setTargetAtTime(speaking ? 0.36 : 1.0, this.ctx.currentTime, 0.09);
  }

  public notifySeek(sec: number) {
    this.lastClockSec = sec;
    this.firedCues.clear();
  }

  public attachSongCdnUrl(cdnUrl: string | null) {
    if (this.songEl) {
      try {
        this.songEl.pause();
        this.songEl.src = '';
      } catch {}
      this.songEl = null;
      this.songReady = false;
    }
    if (!cdnUrl || typeof Audio === 'undefined') {
      this.synthMixGain.gain.setTargetAtTime(0.48, this.ctx.currentTime, 0.08);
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
      songGain.gain.value = 0.72;
      node.connect(songGain);
      songGain.connect(this.musicDuckGain);
      el.addEventListener(
        'canplay',
        () => {
          if (this.songEl !== el) return;
          this.songReady = true;
          this.synthMixGain.gain.setTargetAtTime(0.12, this.ctx.currentTime, 0.18);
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
      this.synthMixGain.gain.setTargetAtTime(0.48, this.ctx.currentTime, 0.08);
    }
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
        const env = Math.sin((i / len) * Math.PI);
        ch[i] = (Math.random() * 2 - 1) * env;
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
    const eighthSec = 60 / 120 / 2; // Silky 120 BPM electronic SaaS promo groove
    this.timerId = window.setInterval(() => {
      if (!this.isRunning) return;
      const t = this.getTimeSec();
      if (t + 0.5 < this.lastClockSec) {
        this.firedCues.clear();
      }
      this.lastClockSec = t;

      // Mirror sample_ad.mp4 clean end fade-out (24.0s .. 26.0s)
      const fadeTarget = t >= COMMERCIAL_TOTAL_SEC - 2.0
        ? Math.max(0.04, 1 - (t - (COMMERCIAL_TOTAL_SEC - 2.0)) / 1.9)
        : 1;
      this.fadeOutGain.gain.setTargetAtTime(fadeTarget, this.ctx.currentTime, 0.08);

      if (this.sfxMode !== 'off') {
        const act = getCurrentAct(t);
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

    // 1. Warm mellow electronic kick
    if (isDrop && step % 2 === 0) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(108, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);
      g.gain.setValueAtTime(0.48, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(g);
      g.connect(this.synthMixGain);
      osc.start(now);
      osc.stop(now + 0.19);
    }

    // 2. Soft crisp shaker hi-hat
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
      g.gain.setValueAtTime(0.09, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
      src.connect(hp);
      hp.connect(g);
      g.connect(this.synthMixGain);
      src.start(now);
    }

    // 3. Modern Apple/Doks-style Dream-Tech Chord Progression (Em9 -> Cmaj7 -> G6 -> Dadd9)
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
      g.gain.setValueAtTime(0.32, now);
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
    arpG.gain.setValueAtTime(0.1, now);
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
    if (this.ctx.state !== 'closed') {
      void this.ctx.close().catch(() => {});
    }
  }
}
