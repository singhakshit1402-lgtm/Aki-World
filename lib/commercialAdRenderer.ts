export type CommercialAspect = '16:9' | '9:16' | '1:1';
export type CommercialVoiceLang = 'studio' | 'hinglish';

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
}

export interface CommercialVoiceCue {
  id: string;
  adStartSec: number;
  adEndSec: number;
  voiceOffsetSec: number;
  voiceDurSec: number;
  text: string;
  words: string[];
  chipLabel: string;
  targetView: CommercialTargetView;
}

export const COMMERCIAL_TOTAL_SEC = 20.15;

export const COMMERCIAL_ACTS: CommercialActSpec[] = [
  { id: 'hero_aurora', label: '01 Open', startSec: 0, endSec: 1.35, ctaLabel: 'Open Portal Overview →', ctaView: 'home' },
  { id: 'stacked_windows', label: '02 Stack', startSec: 1.35, endSec: 3.4, ctaLabel: 'Open End-Term Desk →', ctaView: 'papers' },
  { id: 'macro_click', label: '03 Click', startSec: 3.4, endSec: 5.2, ctaLabel: 'Open AI Chat →', ctaView: 'chat' },
  { id: 'ai_reply', label: '04 Reply', startSec: 5.2, endSec: 7.15, ctaLabel: 'Try Hinglish AI →', ctaView: 'chat' },
  { id: 'device_carousel', label: '05 Views', startSec: 7.15, endSec: 9.4, ctaLabel: 'Open Cabin Map →', ctaView: 'cabin' },
  { id: 'superpower_matrix', label: '06 Grid', startSec: 9.4, endSec: 12.65, ctaLabel: 'Check 75% Bunk →', ctaView: 'bunk_sgpa' },
  { id: 'prism_statement', label: '07 Vision', startSec: 12.65, endSec: 17.3, ctaLabel: 'Explore Portal →', ctaView: 'home' },
  { id: 'aurora_outro', label: '08 Finale', startSec: 17.3, endSec: 20.15, ctaLabel: 'Get Started →', ctaView: 'home' },
];

// Precision valley-aligned cues matched directly to /public/ad_voice_studio.wav
export const COMMERCIAL_VOICE_CUES: CommercialVoiceCue[] = [
  {
    id: 'v1',
    adStartSec: 0.12,
    adEndSec: 2.84,
    voiceOffsetSec: 0.0,
    voiceDurSec: 2.72,
    text: "Meet ikA's World — your campus super AI.",
    words: ['Meet', "ikA's", 'World', '—', 'your', 'campus', 'super', 'AI.'],
    chipLabel: 'Overview →',
    targetView: 'home',
  },
  {
    id: 'v2',
    adStartSec: 3.15,
    adEndSec: 6.08,
    voiceOffsetSec: 3.04,
    voiceDurSec: 2.93,
    text: 'Exam papers, safe bunks — one tap away.',
    words: ['Exam', 'papers,', 'safe', 'bunks', '—', 'one', 'tap', 'away.'],
    chipLabel: 'Ask ikA AI →',
    targetView: 'chat',
  },
  {
    id: 'v3',
    adStartSec: 6.22,
    adEndSec: 9.08,
    voiceOffsetSec: 6.14,
    voiceDurSec: 2.86,
    text: 'Ask once, get solved PDFs offline.',
    words: ['Ask', 'once,', 'get', 'solved', 'PDFs', 'offline.'],
    chipLabel: '10 PYQ PDFs →',
    targetView: 'papers',
  },
  {
    id: 'v4',
    adStartSec: 9.35,
    adEndSec: 12.22,
    voiceOffsetSec: 9.2,
    voiceDurSec: 2.87,
    text: 'Notes, chat, cabin maps connected.',
    words: ['Notes,', 'chat,', 'cabin', 'maps', 'connected.'],
    chipLabel: '5-Block Map →',
    targetView: 'cabin',
  },
  {
    id: 'v5',
    adStartSec: 13.3,
    adEndSec: 15.48,
    voiceOffsetSec: 12.32,
    voiceDurSec: 2.18,
    text: 'The future of your campus is here.',
    words: ['The', 'future', 'of', 'your', 'campus', 'is', 'here.'],
    chipLabel: '75% Bunk & Hub →',
    targetView: 'bunk_sgpa',
  },
  {
    id: 'v6',
    adStartSec: 16.55,
    adEndSec: 18.78,
    voiceOffsetSec: 14.52,
    voiceDurSec: 2.23,
    text: "With ikA's World — get started.",
    words: ['With', "ikA's", 'World', '—', 'get', 'started.'],
    chipLabel: 'Launch Portal →',
    targetView: 'home',
  },
];

// Natural warm Hindi-accent conversational Hinglish cues matched directly to /public/ad_voice_hinglish.wav
export const COMMERCIAL_HINGLISH_VOICE_CUES: CommercialVoiceCue[] = [
  {
    id: 'hv1',
    adStartSec: 0.12,
    adEndSec: 1.84,
    voiceOffsetSec: 0.0,
    voiceDurSec: 1.72,
    text: "Arre suno! Ye hai ABES Campus Oracle — aapka smart campus AI.",
    words: ['Arre', 'suno!', 'Ye', 'hai', 'ABES', 'Campus', 'Oracle', '—', 'aapka', 'smart', 'campus', 'AI.'],
    chipLabel: 'Overview →',
    targetView: 'home',
  },
  {
    id: 'hv2',
    adStartSec: 3.12,
    adEndSec: 4.79,
    voiceOffsetSec: 1.78,
    voiceDurSec: 1.665,
    text: 'Exam papers aur safe bunk — bas ek tap pe.',
    words: ['Exam', 'papers', 'aur', 'safe', 'bunk', '—', 'bas', 'ek', 'tap', 'pe.'],
    chipLabel: 'Ask ikA AI →',
    targetView: 'chat',
  },
  {
    id: 'hv3',
    adStartSec: 6.22,
    adEndSec: 9.08,
    voiceOffsetSec: 3.505,
    voiceDurSec: 2.86,
    text: 'Bas ek baar poocho, solved PDF seedha offline ready.',
    words: ['Bas', 'ek', 'baar', 'poocho,', 'solved', 'PDF', 'seedha', 'offline', 'ready.'],
    chipLabel: 'End-Term PYQs →',
    targetView: 'papers',
  },
  {
    id: 'hv4',
    adStartSec: 9.25,
    adEndSec: 12.25,
    voiceOffsetSec: 6.425,
    voiceDurSec: 3.0,
    text: 'Notes, folders, chat aur cabin map — sab ek hi jagah.',
    words: ['Notes,', 'folders,', 'chat', 'aur', 'cabin', 'map', '—', 'sab', 'ek', 'hi', 'jagah.'],
    chipLabel: '5-Block Map →',
    targetView: 'cabin',
  },
  {
    id: 'hv5',
    adStartSec: 13.05,
    adEndSec: 15.62,
    voiceOffsetSec: 9.485,
    voiceDurSec: 2.565,
    text: 'Ab exams aur attendance ki saari tension khatam!',
    words: ['Ab', 'exams', 'aur', 'attendance', 'ki', 'saari', 'tension', 'khatam!'],
    chipLabel: 'Bunk Master →',
    targetView: 'bunk_sgpa',
  },
  {
    id: 'hv6',
    adStartSec: 16.35,
    adEndSec: 18.2,
    voiceOffsetSec: 12.11,
    voiceDurSec: 1.845,
    text: 'ABES Campus Oracle — abhi kholo aur try karo!',
    words: ['ABES', 'Campus', 'Oracle', '—', 'abhi', 'kholo', 'aur', 'try', 'karo!'],
    chipLabel: 'Launch Portal →',
    targetView: 'home',
  },
];

export function getVoiceCuesForLang(voiceLang: CommercialVoiceLang = 'hinglish'): CommercialVoiceCue[] {
  return voiceLang === 'studio' ? COMMERCIAL_VOICE_CUES : COMMERCIAL_HINGLISH_VOICE_CUES;
}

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
  icon: '/icon-512.png',
  cabinPrerna: '/cabins/aryabhatta-3f-prerna-desk.jpg',
  paperMaths: '/papers/sem1/maths_mt2.jpg',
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
  const c1 = 1.45;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

const PAL = {
  bgDeep: '#040a0c',
  primary: '#10b981',
  bright: '#34d399',
  neon: '#14e89b',
  cyan: '#5cb8ff',
};

function drawAuroraCanvasBg(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  tSec: number,
  intensity = 1,
  beatPulse = 0
) {
  ctx.fillStyle = PAL.bgDeep;
  ctx.fillRect(0, 0, w, h);

  const topGlow = ctx.createRadialGradient(w * 0.68, h * 0.22, w * 0.04, w * 0.58, h * 0.3, w * 0.72);
  topGlow.addColorStop(0, `rgba(16, 185, 129, ${(0.18 + beatPulse * 0.06) * intensity})`);
  topGlow.addColorStop(0.55, `rgba(13, 148, 136, ${0.09 * intensity})`);
  topGlow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = topGlow;
  ctx.fillRect(0, 0, w, h);

  const leftGlow = ctx.createRadialGradient(
    w * (0.24 + Math.sin(tSec * 0.7) * 0.04),
    h * 0.68,
    w * 0.05,
    w * 0.28,
    h * 0.68,
    w * 0.68
  );
  leftGlow.addColorStop(0, `rgba(52, 211, 153, ${(0.28 + beatPulse * 0.08) * intensity})`);
  leftGlow.addColorStop(0.48, `rgba(16, 185, 129, ${0.14 * intensity})`);
  leftGlow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = leftGlow;
  ctx.fillRect(0, 0, w, h);
}

function drawSweepingAuroraRibbon(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  tSec: number,
  unit: number,
  mode: 'open' | 'cradle',
  beatPulse: number
) {
  ctx.save();
  ctx.filter = `blur(${Math.round(unit * 34)}px)`;

  if (mode === 'open') {
    const wave = Math.sin(tSec * 1.4) * unit * 16;
    ctx.beginPath();
    ctx.moveTo(-w * 0.08, h * 0.94);
    ctx.bezierCurveTo(
      w * 0.14,
      h * 0.34 + wave - beatPulse * unit * 12,
      w * 0.44,
      h * 0.32 - wave,
      w * 0.68,
      h * 0.65
    );
    ctx.bezierCurveTo(w * 0.85, h * 0.88, w * 0.96, h * 0.62, w * 1.12, h * 0.46);
    ctx.lineWidth = unit * 95;
    const g = ctx.createLinearGradient(0, h, w, h * 0.35);
    g.addColorStop(0, 'rgba(52, 211, 153, 0.52)');
    g.addColorStop(0.5, 'rgba(16, 185, 129, 0.42)');
    g.addColorStop(1, 'rgba(6, 182, 212, 0.28)');
    ctx.strokeStyle = g;
    ctx.stroke();
  } else {
    const lift = beatPulse * unit * 10;
    ctx.beginPath();
    ctx.moveTo(-w * 0.05, h * 0.42);
    ctx.bezierCurveTo(w * 0.18, h * 0.98 - lift, w * 0.82, h * 0.98 - lift, w * 1.05, h * 0.42);
    ctx.lineWidth = unit * 125;
    const g = ctx.createLinearGradient(0, h * 0.4, w, h * 0.95);
    g.addColorStop(0, 'rgba(110, 231, 183, 0.58)');
    g.addColorStop(0.5, 'rgba(16, 185, 129, 0.42)');
    g.addColorStop(1, 'rgba(45, 212, 191, 0.52)');
    ctx.strokeStyle = g;
    ctx.stroke();

    ctx.filter = `blur(${Math.round(unit * 14)}px)`;
    ctx.lineWidth = unit * 24;
    ctx.strokeStyle = 'rgba(209, 250, 229, 0.35)';
    ctx.stroke();
  }
  ctx.restore();
}

function drawCrosshairTechGrid(ctx: CanvasRenderingContext2D, w: number, h: number, alpha = 0.24) {
  ctx.save();
  ctx.globalAlpha = alpha;
  const step = Math.round(Math.min(w, h) * 0.11);
  ctx.strokeStyle = 'rgba(52, 211, 153, 0.16)';
  ctx.lineWidth = 1;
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

  ctx.fillStyle = 'rgba(110, 231, 183, 0.55)';
  for (let x = step; x < w; x += step) {
    for (let y = step; y < h; y += step) {
      if ((Math.round(x / step) + Math.round(y / step)) % 2 === 0) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.PI / 4);
        ctx.fillRect(-2.5, -2.5, 5, 5);
        ctx.restore();
      }
    }
  }
  ctx.restore();
}

function drawFacetedStarPrism(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  spinRad: number
) {
  ctx.save();
  ctx.translate(cx, cy);
  const scaleX = 0.52 + 0.48 * Math.abs(Math.cos(spinRad));
  ctx.scale(scaleX, 1);

  const halo = ctx.createRadialGradient(0, 0, size * 0.08, 0, 0, size * 1.45);
  halo.addColorStop(0, 'rgba(52, 211, 153, 0.55)');
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, size * 1.45, 0, Math.PI * 2);
  ctx.fill();

  const inner = size * 0.31;
  const pts: Array<[number, number]> = [
    [0, -size],
    [inner, -inner],
    [size, 0],
    [inner, inner],
    [0, size],
    [-inner, inner],
    [-size, 0],
    [-inner, -inner],
  ];
  const facetShades = ['#d1fae5', '#34d399', '#10b981', '#047857', '#065f46', '#059669', '#6ee7b7', '#ffffff'];

  for (let i = 0; i < 8; i++) {
    const p1 = pts[i];
    const p2 = pts[(i + 1) % 8];
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(p1[0], p1[1]);
    ctx.lineTo(p2[0], p2[1]);
    ctx.closePath();
    ctx.fillStyle = facetShades[i];
    ctx.fill();
  }
  ctx.restore();
}

function drawBrandMark(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = PAL.bright;
  ctx.lineWidth = Math.max(2, size * 0.22);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, -size * 0.24, size * 0.32, Math.PI * 0.2, Math.PI * 1.9);
  ctx.stroke();
  ctx.strokeStyle = '#6ee7b7';
  ctx.beginPath();
  ctx.arc(0, size * 0.24, size * 0.44, -Math.PI * 0.85, Math.PI * 0.85);
  ctx.stroke();
  ctx.restore();
}

function drawObsidianGlass(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  borderColor = '#34d399',
  borderAlpha = 0.38,
  topAlpha = 0.86
) {
  ctx.save();
  const bg = ctx.createLinearGradient(x, y, x, y + h);
  bg.addColorStop(0, `rgba(11, 22, 26, ${topAlpha})`);
  bg.addColorStop(1, `rgba(5, 11, 14, ${Math.min(0.96, topAlpha + 0.08)})`);
  ctx.fillStyle = bg;
  ctx.strokeStyle = borderColor;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();

  ctx.save();
  ctx.globalAlpha = borderAlpha;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
  ctx.restore();
}

function drawCleanText(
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

function drawSampleSearchPill(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  pillW: number,
  pillH: number,
  queryText: string,
  unit: number,
  hoverGlow = 0,
  pressAmt = 0
) {
  const x = cx - pillW * 0.5;
  ctx.save();

  if (hoverGlow > 0.05) {
    const bx = x + pillW - unit * 64;
    ctx.strokeStyle = `rgba(52, 211, 153, ${(1 - hoverGlow) * 0.42})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(bx, cy, unit * (38 + hoverGlow * 34), 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.shadowColor = 'rgba(16, 185, 129, 0.25)';
  ctx.shadowBlur = unit * 22;
  ctx.fillStyle = 'rgba(7, 16, 20, 0.9)';
  ctx.strokeStyle = 'rgba(52, 211, 153, 0.35)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(x, cy - pillH * 0.5, pillW, pillH, 999);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.stroke();

  const mx = x + unit * 26;
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = Math.max(1.5, unit * 1.8);
  ctx.beginPath();
  ctx.arc(mx, cy - unit * 1.2, unit * 6.2, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(mx + unit * 4.5, cy + unit * 3.3);
  ctx.lineTo(mx + unit * 8.5, cy + unit * 7.2);
  ctx.stroke();

  ctx.font = `500 ${Math.round(unit * 14)}px system-ui, -apple-system, sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#cbd5e1';
  ctx.fillText(queryText, x + unit * 46, cy, pillW - unit * 170);

  const btnW = unit * 106;
  const btnH = pillH - unit * 12;
  const btnX = x + pillW - btnW - unit * 7;
  const pressScale = 1 - pressAmt * 0.08;

  ctx.save();
  ctx.translate(btnX + btnW * 0.5, cy);
  ctx.scale(pressScale, pressScale);

  const gBtn = ctx.createLinearGradient(-btnW * 0.5, 0, btnW * 0.5, 0);
  gBtn.addColorStop(0, '#34d399');
  gBtn.addColorStop(1, '#10b981');

  if (hoverGlow > 0.15) {
    ctx.shadowColor = 'rgba(52, 211, 153, 0.72)';
    ctx.shadowBlur = unit * (14 + hoverGlow * 14);
  }
  ctx.fillStyle = hoverGlow > 0.18 ? gBtn : 'rgba(13, 27, 32, 0.96)';
  ctx.strokeStyle = 'rgba(52, 211, 153, 0.7)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(-btnW * 0.5, -btnH * 0.5, btnW, btnH, 999);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.stroke();

  drawCleanText(
    ctx,
    '✦ Ask ikA',
    0,
    0,
    `700 ${Math.round(unit * 12.5)}px system-ui, -apple-system, sans-serif`,
    hoverGlow > 0.18 ? '#02120d' : '#ecfdf5'
  );
  ctx.restore();
  ctx.restore();
}

function drawVectorUserCircle(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, stroke = '#6ee7b7') {
  ctx.save();
  ctx.strokeStyle = stroke;
  ctx.fillStyle = 'rgba(16, 185, 129, 0.14)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy - r * 0.18, r * 0.28, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy + r * 0.52, r * 0.48, Math.PI * 1.15, Math.PI * 1.85);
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
  r: number
) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.clip();
  if (img && img.complete && img.naturalWidth > 0) {
    const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    const dw = img.naturalWidth * scale;
    const dh = img.naturalHeight * scale;
    ctx.drawImage(img, x + (w - dw) * 0.5, y + (h - dh) * 0.5, dw, dh);
  } else {
    ctx.fillStyle = 'rgba(16, 185, 129, 0.08)';
    ctx.fillRect(x, y, w, h);
  }
  ctx.restore();
}

export function getCurrentCommercialAct(tSec: number): CommercialActSpec {
  return (
    COMMERCIAL_ACTS.find((a) => tSec >= a.startSec && tSec < a.endSec) ||
    COMMERCIAL_ACTS[COMMERCIAL_ACTS.length - 1]
  );
}

export function getActiveVoiceCue(
  tSec: number,
  voiceLang: CommercialVoiceLang = 'hinglish'
): { cue: CommercialVoiceCue; progress: number } | null {
  const cues = getVoiceCuesForLang(voiceLang);
  const cue = cues.find((c) => tSec >= c.adStartSec && tSec <= c.adEndSec);
  if (!cue) return null;
  const dur = Math.max(0.2, cue.adEndSec - cue.adStartSec);
  return { cue, progress: clamp01((tSec - cue.adStartSec) / dur) };
}

/**
 * Exact 20.15s Silk Motion Frame Renderer Modeled on Every Intermediate Transition of sample_ad.mp4,
 * with Optional Interactive Karaoke Word-by-Word Floating Caption Strip.
 */
export function renderCommercialFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  tSec: number,
  data: CommercialLiveData,
  images: CommercialImageMap,
  audioBars: number[] | null = null,
  showCanvasCaptions = true,
  voiceLang: CommercialVoiceLang = 'hinglish'
): void {
  const safeT = ((tSec % COMMERCIAL_TOTAL_SEC) + COMMERCIAL_TOTAL_SEC) % COMMERCIAL_TOTAL_SEC;
  const act = getCurrentCommercialAct(safeT);
  const actDur = Math.max(0.4, act.endSec - act.startSec);
  const actLocal = clamp01((safeT - act.startSec) / actDur);
  const isPortrait = h > w * 1.15;
  const unit = Math.min(w, h) / (isPortrait ? 520 : 600);

  const beatPulse =
    audioBars && audioBars.length >= 4
      ? clamp01((audioBars[0] + audioBars[1] + audioBars[2]) / 3)
      : Math.max(0, Math.sin(safeT * Math.PI * 3.84) * 0.22);

  ctx.clearRect(0, 0, w, h);
  drawAuroraCanvasBg(ctx, w, h, safeT, act.id === 'prism_statement' ? 0.25 : 1, beatPulse);

  // =========================================================================
  // SCENE 1 (0.0s .. 1.35s): AURORA OPEN + 3D PERSPECTIVE TILT GLASS CARD
  // Matches sample_ad.mp4 @ 0.2s -> 0.9s
  // =========================================================================
  if (act.id === 'hero_aurora') {
    const p = easeOutCubic(actLocal);
    const outFade = actLocal > 0.72 ? 1 - (actLocal - 0.72) / 0.28 : 1;
    drawSweepingAuroraRibbon(ctx, w, h, safeT, unit, 'open', beatPulse);

    const logoY = h * (0.15 - (1 - outFade) * 0.05) + (1 - p) * unit * 10;
    ctx.save();
    ctx.globalAlpha = clamp01(p * 1.8) * outFade;
    drawBrandMark(ctx, w * 0.5 - unit * 62, logoY, unit * 13);
    drawCleanText(
      ctx,
      "ikA's World",
      w * 0.5 + unit * 8,
      logoY,
      `700 ${Math.round(unit * 22)}px system-ui, -apple-system, sans-serif`,
      '#e2e8f0'
    );

    const titleY = h * 0.265;
    const titleGrad = ctx.createLinearGradient(w * 0.28, titleY, w * 0.72, titleY);
    titleGrad.addColorStop(0, '#ecfdf5');
    titleGrad.addColorStop(0.5, '#6ee7b7');
    titleGrad.addColorStop(1, '#34d399');
    ctx.save();
    ctx.translate(w * 0.5, titleY);
    const sc = 0.94 + easeOutQuart(actLocal) * 0.06;
    ctx.scale(sc, sc);
    drawCleanText(
      ctx,
      'Campus Super-AI',
      0,
      0,
      `900 ${Math.round(unit * (isPortrait ? 44 : 68))}px system-ui, -apple-system, sans-serif`,
      titleGrad,
      w * 0.9
    );
    ctx.restore();
    ctx.restore();

    // 3D perspective tilting glass window rising cleanly from bottom shoulder (t=0.2s -> t=0.9s)
    const rise = easeOutCubic(clamp01((actLocal - 0.12) / 0.85));
    const cardW = w * (isPortrait ? 0.88 : 0.64);
    const cardH = h * 0.62;
    const cardY = h * (0.86 - rise * 0.44);
    const perspScale = 0.86 + rise * 0.14;

    ctx.save();
    ctx.translate(w * 0.5, cardY + cardH * 0.5);
    ctx.scale(perspScale, perspScale * (0.78 + rise * 0.22));
    drawObsidianGlass(ctx, -cardW * 0.5, -cardH * 0.5, cardW, cardH, 28, '#34d399', 0.48, 0.88);

    if (rise > 0.18) {
      ctx.globalAlpha = clamp01((rise - 0.18) * 1.6);
      drawSampleSearchPill(
        ctx,
        0,
        -cardH * 0.5 + unit * 60,
        cardW * 0.88,
        unit * 50,
        'Search campus docs with AI...',
        unit
      );

      const qY = -cardH * 0.5 + unit * 124;
      drawVectorUserCircle(ctx, -cardW * 0.41, qY, unit * 15);
      ctx.font = `500 ${Math.round(unit * 13.5)}px system-ui, sans-serif`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(203, 213, 225, 0.6)';
      ctx.fillText('How can I solve ABES End-Terms & 75% bunk?', -cardW * 0.355, qY, cardW * 0.78);

      // Subtle dashed skeleton rows matching t=0.9s of sample_ad.mp4
      for (let row = 0; row < 3; row++) {
        ctx.fillStyle = `rgba(52, 211, 153, ${0.14 - row * 0.03})`;
        ctx.beginPath();
        ctx.roundRect(-cardW * 0.355, qY + unit * (38 + row * 24), cardW * (0.62 - row * 0.12), unit * 8, 4);
        ctx.fill();
      }
    }
    ctx.restore();

    if (rise > 0.35) {
      drawFacetedStarPrism(ctx, w * 0.5 - cardW * 0.48, h * (0.9 - rise * 0.16), unit * 18, safeT * 2.5);
      drawFacetedStarPrism(ctx, w * 0.5 + cardW * 0.5, h * (0.85 - rise * 0.12), unit * 15, -safeT * 2.2);
    }
  }

  // =========================================================================
  // SCENE 2 (1.35s .. 3.40s): 3D CASCADING TABS + DUAL FLOATING STARS + RING CURSOR
  // Matches sample_ad.mp4 @ 1.5s -> 3.0s
  // =========================================================================
  else if (act.id === 'stacked_windows') {
    const p = easeOutCubic(actLocal);
    drawSweepingAuroraRibbon(ctx, w, h, safeT, unit, 'open', beatPulse);

    drawSampleSearchPill(
      ctx,
      w * 0.5,
      h * 0.2 + (1 - p) * unit * 26,
      w * (isPortrait ? 0.88 : 0.6),
      unit * 50,
      'Search campus docs with AI...',
      unit
    );

    const tabs = [
      { headerColor: '#5cb8ff', title: 'Exam Command Desk', darkText: true },
      { headerColor: '#05d187', title: 'AI Study Assistant', darkText: true },
      { headerColor: '#0a151a', title: 'ikA Campus Bot', darkText: false, isMain: true },
    ];

    const baseW = w * (isPortrait ? 0.88 : 0.58);
    const baseH = unit * (isPortrait ? 200 : 230);
    tabs.forEach((tab, idx) => {
      const cardReveal = easeOutBack(clamp01((actLocal - idx * 0.11) / 0.32));
      const scale = 0.88 + idx * 0.06;
      const cw = baseW * scale;
      const ch = baseH * scale;
      const cx = w * 0.5;
      const cy = h * 0.37 + idx * unit * 42 + (1 - cardReveal) * unit * 64;

      ctx.save();
      ctx.globalAlpha = clamp01((actLocal - idx * 0.08) * 4.5);
      drawObsidianGlass(ctx, cx - cw * 0.5, cy, cw, ch, 18, tab.isMain ? PAL.bright : tab.headerColor, tab.isMain ? 0.6 : 0.45, 0.94);

      ctx.fillStyle = tab.isMain ? 'rgba(13, 30, 35, 0.95)' : tab.headerColor;
      ctx.beginPath();
      ctx.roundRect(cx - cw * 0.5 + 1.5, cy + 1.5, cw - 3, unit * 38, [16, 16, 0, 0]);
      ctx.fill();

      drawBrandMark(ctx, cx - cw * 0.5 + unit * 24, cy + unit * 20, unit * 9);
      ctx.font = `700 ${Math.round(unit * 13.5)}px system-ui, -apple-system, sans-serif`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = tab.darkText ? '#031214' : '#ecfdf5';
      ctx.fillText(tab.title, cx - cw * 0.5 + unit * 44, cy + unit * 20.5);

      if (tab.isMain) {
        drawObsidianGlass(ctx, cx - cw * 0.45, cy + unit * 52, cw * 0.9, unit * 44, 12, PAL.primary, 0.35, 0.75);
        drawVectorUserCircle(ctx, cx - cw * 0.41, cy + unit * 74, unit * 11, '#94a3b8');
        ctx.font = `500 ${Math.round(unit * 12.5)}px system-ui, sans-serif`;
        ctx.fillStyle = '#e2e8f0';
        ctx.fillText('How can ikA help ace ABES Sem-1 exams?', cx - cw * 0.35, cy + unit * 74, cw * 0.74);

        const divGrad = ctx.createLinearGradient(cx - cw * 0.44, 0, cx + cw * 0.44, 0);
        divGrad.addColorStop(0, '#38bdf8');
        divGrad.addColorStop(1, '#10b981');
        ctx.strokeStyle = divGrad;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(cx - cw * 0.44, cy + unit * 108);
        ctx.lineTo(cx + cw * 0.44, cy + unit * 108);
        ctx.stroke();

        drawCleanText(
          ctx,
          'ikA Campus AI helps Sem-1 students in real time:',
          cx - cw * 0.04,
          cy + unit * 128,
          `700 ${Math.round(unit * 12.5)}px system-ui, sans-serif`,
          '#6ee7b7'
        );
        ctx.font = `500 ${Math.round(unit * 11.5)}px system-ui, sans-serif`;
        ctx.fillStyle = '#cbd5e1';
        ctx.fillText('• Instant 10 End-Term PYQ PDFs, 75% safe bunk math & real cabins', cx - cw * 0.43, cy + unit * 155, cw * 0.86);
      }
      ctx.restore();
    });

    const starPop = easeOutBack(clamp01((actLocal - 0.32) / 0.38));
    if (starPop > 0.02) {
      drawFacetedStarPrism(ctx, w * 0.5 - baseW * 0.55, h * 0.74, unit * 25 * starPop, safeT * 2.9);
      drawFacetedStarPrism(ctx, w * 0.5 + baseW * 0.56, h * 0.7, unit * 23 * starPop, -safeT * 2.6);
    }
  }

  // =========================================================================
  // SCENE 3 (3.40s .. 5.20s): MACRO ZOOM -> RIPPLE CLICK -> GLOWING EMERALD BAR MORPH
  // Matches sample_ad.mp4 @ 3.5s -> 4.6s -> 5.2s
  // =========================================================================
  else if (act.id === 'macro_click') {
    const tNorm = actLocal;
    const zoomPhase = easeInOutCubic(clamp01(tNorm / 0.36));
    const clickTime = 0.28;
    const isClicked = tNorm >= clickTime;
    const clickWave = isClicked ? clamp01((tNorm - clickTime) / 0.32) : 0;
    const morphPhase = easeInOutCubic(clamp01((tNorm - 0.58) / 0.36));

    // Fade crosshair grid smoothly in during morph
    if (morphPhase > 0.05) {
      drawCrosshairTechGrid(ctx, w, h, 0.42 * morphPhase);
    }

    if (morphPhase < 0.98) {
      ctx.save();
      ctx.globalAlpha = 1 - morphPhase;
      const camScale = 1 + zoomPhase * (isPortrait ? 0.65 : 1.08);
      const shiftX = -zoomPhase * w * (isPortrait ? 0.16 : 0.19);
      ctx.translate(w * 0.5 + shiftX, h * 0.5);
      ctx.scale(camScale, camScale);

      const hoverGlow = clamp01((tNorm - 0.08) / 0.2);
      const btnPress = isClicked ? Math.sin(clamp01((tNorm - clickTime) / 0.14) * Math.PI) : 0;
      const pillW = w * (isPortrait ? 0.85 : 0.58);
      drawSampleSearchPill(ctx, 0, 0, pillW, unit * 52, 'Search campus docs with AI...', unit, hoverGlow, btnPress);

      const btnCenterX = pillW * 0.5 - unit * 60;
      const curProg = easeOutCubic(clamp01(tNorm / 0.26));
      const clickAnchorX = btnCenterX + unit * 38;
      const clickAnchorY = unit * 16;
      const curX = clickAnchorX + (1 - curProg) * unit * 42;
      const curY = clickAnchorY + (1 - curProg) * unit * 46;

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.fillStyle = isClicked ? 'rgba(52, 211, 153, 0.32)' : 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(curX, curY, unit * (isClicked ? 10 : 12.5), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      if (isClicked) {
        [0, 1, 2].forEach((ring) => {
          const rp = clamp01(clickWave - ring * 0.14);
          if (rp > 0 && rp < 1) {
            ctx.strokeStyle = `rgba(52, 211, 153, ${(1 - rp) * 0.58})`;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(btnCenterX, 0, unit * (24 + rp * 110), 0, Math.PI * 2);
            ctx.stroke();
          }
        });
      }
      ctx.restore();
    }

    // Glowing emerald horizontal box transition matching sample_ad.mp4 @ 4.6s -> 5.2s
    if (morphPhase > 0.02) {
      ctx.save();
      ctx.globalAlpha = morphPhase;
      const gw = unit * (isPortrait ? 260 : 320) * (0.85 + morphPhase * 0.18);
      const gh = unit * 64;
      const rectGrad = ctx.createLinearGradient(w * 0.5 - gw * 0.5, 0, w * 0.5 + gw * 0.5, 0);
      rectGrad.addColorStop(0, '#6ee7b7');
      rectGrad.addColorStop(0.5, '#34d399');
      rectGrad.addColorStop(1, '#10b981');
      ctx.shadowColor = 'rgba(52, 211, 153, 0.78)';
      ctx.shadowBlur = unit * 40;
      ctx.fillStyle = rectGrad;
      ctx.beginPath();
      ctx.roundRect(w * 0.5 - gw * 0.5, h * 0.5 - gh * 0.5, gw, gh, 10);
      ctx.fill();
      ctx.shadowBlur = 0;

      if (morphPhase > 0.45) {
        const starIn = easeOutCubic((morphPhase - 0.45) / 0.55);
        drawFacetedStarPrism(ctx, w * 0.5 - gw * 0.5 - unit * 34, h * 0.5, unit * 15 * starIn, safeT * 3.2);
      }
      ctx.restore();
    }
  }

  // =========================================================================
  // SCENE 4 (5.20s .. 7.15s): CROSSHAIR GRID -> TYPING DOTS -> AI REPLY CARD
  // Matches sample_ad.mp4 @ 6.0s -> 6.8s
  // =========================================================================
  else if (act.id === 'ai_reply') {
    drawCrosshairTechGrid(ctx, w, h, 0.42);

    const cardW = w * (isPortrait ? 0.86 : 0.54);
    const cardX = w * 0.5 - cardW * 0.5;
    const shiftUp = easeInOutCubic(clamp01(actLocal / 0.28));
    const topY = h * (0.44 - shiftUp * 0.19);

    ctx.save();
    ctx.shadowColor = 'rgba(16, 185, 129, 0.36)';
    ctx.shadowBlur = unit * 36;
    drawObsidianGlass(ctx, cardX + unit * 42, topY, cardW - unit * 42, unit * 52, 12, PAL.bright, 0.52, 0.9);
    ctx.shadowBlur = 0;
    drawVectorUserCircle(ctx, cardX + unit * 18, topY + unit * 26, unit * 15, PAL.bright);

    ctx.font = `500 ${Math.round(unit * (isPortrait ? 13 : 14.5))}px system-ui, -apple-system, sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#f8fafc';
    ctx.fillText('How can ikA solve ABES Sem-1 exams?', cardX + unit * 58, topY + unit * 26, cardW - unit * 72);

    const aiY = topY + unit * 72;
    const expandT = easeOutQuart(clamp01((actLocal - 0.36) / 0.34));
    const aiH = unit * (46 + expandT * 145);

    drawObsidianGlass(ctx, cardX + unit * 42, aiY, cardW - unit * 42, aiH, 14, PAL.bright, 0.45, 0.92);

    ctx.strokeStyle = PAL.bright;
    ctx.fillStyle = 'rgba(16, 185, 129, 0.14)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(cardX + unit * 18, aiY + unit * 23, unit * 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawCleanText(ctx, 'AI', cardX + unit * 18, aiY + unit * 23, `700 ${Math.round(unit * 10.5)}px system-ui`, PAL.bright);

    // 3 bouncing typing dots before card expands (t=6.0s in sample_ad.mp4!)
    if (expandT < 0.25) {
      ctx.save();
      ctx.globalAlpha = 1 - expandT * 4;
      for (let d = 0; d < 3; d++) {
        const bounce = Math.sin(safeT * 11 - d * 1.1) * 0.5 + 0.5;
        ctx.fillStyle = `rgba(110, 231, 183, ${0.4 + bounce * 0.6})`;
        ctx.beginPath();
        ctx.arc(cardX + unit * (66 + d * 14), aiY + unit * 23 - bounce * 3, unit * 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else {
      ctx.globalAlpha = clamp01((expandT - 0.25) / 0.45);
      const ax = cardX + unit * 62;
      ctx.font = `600 ${Math.round(unit * (isPortrait ? 13 : 14.5))}px system-ui, sans-serif`;
      ctx.fillStyle = '#ecfdf5';
      ctx.fillText("Steps ready inside ikA's World:", ax, aiY + unit * 34, cardW - unit * 90);

      ctx.font = `500 ${Math.round(unit * (isPortrait ? 12 : 13.5))}px system-ui, sans-serif`;
      ctx.fillStyle = '#cbd5e1';
      ctx.fillText('1. Open all 10 ABES End-Term PYQ PDFs offline', ax, aiY + unit * 72, cardW - unit * 90);
      ctx.fillText('2. Check 75% safe bunk math & 5-block cabin map', ax, aiY + unit * 104, cardW - unit * 90);

      drawObsidianGlass(ctx, ax, aiY + unit * 130, unit * 215, unit * 34, 8, PAL.bright, 0.42, 0.65);
      ctx.font = `600 ${Math.round(unit * 12)}px ui-monospace, monospace`;
      ctx.fillStyle = '#6ee7b7';
      ctx.fillText('10 PYQs  •  Offline Cached', ax + unit * 14, aiY + unit * 147);
    }
    ctx.restore();
  }

  // =========================================================================
  // SCENE 5 (7.15s .. 9.40s): CURVED 3D GALLERY SHOWCASE (FLAT -> DUAL TILTED SWEEP)
  // Matches sample_ad.mp4 @ 7.5s -> 8.3s
  // =========================================================================
  else if (act.id === 'device_carousel') {
    const glide = easeInOutCubic(actLocal);

    const panels = [
      {
        pill: 'Message Style',
        title: 'AI Study Assistant',
        headerBg: '#5cb8ff',
        isChat: true,
        baseX: -w * 0.25 + glide * w * 0.44,
        tilt: -0.14 * glide,
      },
      {
        pill: 'Exam Desk',
        title: 'ABES Exam Command',
        headerBg: '#0b141a',
        lineA: 'Maths, C++, Physics & BEE End-Terms',
        lineB: 'Offline PDF Viewer ready',
        img: images.paperMaths,
        baseX: w * 0.5 + glide * w * 0.24,
        tilt: 0.13 * glide,
      },
    ];

    const pw = unit * (isPortrait ? 265 : 325);
    const ph = unit * (isPortrait ? 305 : 335);

    panels.forEach((pn) => {
      const px = pn.baseX;
      const py = h * (0.55 + Math.abs(pn.tilt) * 0.12);
      const dist = Math.abs(px - w * 0.5) / w;
      const sc = 1 - Math.min(0.14, dist * 0.2);

      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(pn.tilt);
      ctx.scale(sc, sc);
      ctx.globalAlpha = 1 - Math.min(0.42, dist * 0.55);

      drawObsidianGlass(ctx, -unit * 72, -ph * 0.5 - unit * 52, unit * 144, unit * 34, 10, '#34d399', 0.38, 0.9);
      drawCleanText(ctx, pn.pill, 0, -ph * 0.5 - unit * 35, `600 ${Math.round(unit * 14)}px system-ui, sans-serif`, '#e2e8f0');

      drawObsidianGlass(ctx, -pw * 0.5, -ph * 0.5, pw, ph, 26, '#e2e8f0', 0.56, 0.94);

      ctx.fillStyle = pn.isChat ? pn.headerBg : 'rgba(15, 25, 30, 0.96)';
      ctx.beginPath();
      ctx.roundRect(-pw * 0.48, -ph * 0.48, pw * 0.96, unit * 38, [22, 22, 6, 6]);
      ctx.fill();

      drawBrandMark(ctx, -pw * 0.38, -ph * 0.48 + unit * 19, unit * 8);
      ctx.font = `700 ${Math.round(unit * 13)}px system-ui, sans-serif`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = pn.isChat ? '#031214' : '#f8fafc';
      ctx.fillText(pn.title, -pw * 0.31, -ph * 0.48 + unit * 19.5);

      if (pn.isChat) {
        drawObsidianGlass(ctx, -pw * 0.42, -ph * 0.3, pw * 0.72, unit * 44, 12, PAL.bright, 0.42, 0.85);
        ctx.font = `500 ${Math.round(unit * 12)}px system-ui, sans-serif`;
        ctx.fillStyle = '#e2e8f0';
        ctx.fillText('Hi 👋 How can I assist you?', -pw * 0.36, -ph * 0.3 + unit * 22);

        drawObsidianGlass(ctx, -pw * 0.08, -ph * 0.1, pw * 0.5, unit * 38, 12, '#38bdf8', 0.6, 0.25);
        ctx.fillStyle = '#e0f2fe';
        ctx.fillText('What is my safe bunk?', -pw * 0.02, -ph * 0.1 + unit * 19);

        drawObsidianGlass(ctx, -pw * 0.42, ph * 0.08, pw * 0.84, ph * 0.3, 14, PAL.bright, 0.38, 0.84);
        ctx.fillStyle = '#a7f3d0';
        ctx.fillText('75% Safe Bunk + End-Term PDFs ready!', -pw * 0.36, ph * 0.17, pw * 0.72);
        ctx.fillStyle = '#cbd5e1';
        ctx.font = `500 ${Math.round(unit * 11.5)}px system-ui, sans-serif`;
        ctx.fillText('Works offline across every ABES block.', -pw * 0.36, ph * 0.27, pw * 0.72);
      } else {
        drawCoverImage(ctx, pn.img, -pw * 0.44, -ph * 0.32, pw * 0.88, ph * 0.56, 14);
        drawCleanText(ctx, pn.lineA || '', 0, ph * 0.31, `600 ${Math.round(unit * 12)}px system-ui, sans-serif`, '#e2e8f0', pw * 0.88);
        drawCleanText(ctx, pn.lineB || '', 0, ph * 0.4, `500 ${Math.round(unit * 11)}px system-ui, sans-serif`, '#6ee7b7', pw * 0.88);
      }
      ctx.restore();
    });
  }

  // =========================================================================
  // SCENE 6 (9.40s .. 12.65s): "CONNECT EVERY TOOL" + DRAMATIC 3D ZOOM SWOOP
  // Matches sample_ad.mp4 @ 9.2s -> 10.5s -> 11.8s
  // =========================================================================
  else if (act.id === 'superpower_matrix') {
    const swoop = easeInOutCubic(clamp01((actLocal - 0.54) / 0.46));
    const camZoom = 1 + swoop * 1.18;
    const tiltRad = swoop * -0.21;

    ctx.save();
    ctx.translate(w * 0.5, h * 0.53);
    ctx.rotate(tiltRad);
    ctx.scale(camZoom, camZoom);
    ctx.translate(-w * 0.5, -h * 0.53);
    ctx.globalAlpha = 1 - Math.max(0, (swoop - 0.7) / 0.3);

    const headFont = `800 ${Math.round(unit * (isPortrait ? 25 : 36))}px system-ui, -apple-system, sans-serif`;
    ctx.font = headFont;
    const headTxt = 'Connect every tool';
    const tw = ctx.measureText(headTxt).width;
    const headShiftX = (1 - easeOutCubic(clamp01(actLocal / 0.25))) * -w * 0.14;

    drawFacetedStarPrism(ctx, w * 0.5 + headShiftX - tw * 0.5 - unit * 16, h * 0.145, unit * 13, safeT * 3.1);
    drawCleanText(ctx, headTxt, w * 0.5 + headShiftX + unit * 14, h * 0.145, headFont, '#ecfdf5');

    const frameW = w * (isPortrait ? 0.86 : 0.52);
    const frameH = unit * (isPortrait ? 245 : 265);
    const fx = w * 0.5 - frameW * 0.5;
    const fy = h * 0.25;
    drawObsidianGlass(ctx, fx, fy, frameW, frameH, 24, PAL.bright, 0.45, 0.82);

    drawCleanText(ctx, 'Everything campus in one place', w * 0.5, fy + unit * 26, `500 ${Math.round(unit * 14)}px system-ui, sans-serif`, '#cbd5e1');

    const gridTiles = [
      { label: 'PYQ', bright: true, accent: '#34d399' },
      { label: 'AI', bright: true, accent: '#38bdf8' },
      { label: 'MAP', bright: true, accent: '#22c55e' },
      { label: '75%', bright: true, accent: '#10b981' },
      { label: 'SYNC', bright: false, accent: '#64748b' },
      { label: 'TIME', bright: false, accent: '#64748b' },
      { label: 'PDF', bright: false, accent: '#64748b' },
      { label: 'HUB', bright: false, accent: '#64748b' },
    ];

    const cols = 4;
    const gap = unit * 16;
    const padX = unit * 26;
    const innerTop = fy + unit * 48;
    const cellW = (frameW - padX * 2 - gap * (cols - 1)) / cols;
    const cellH = (frameH - unit * 68 - gap) / 2;

    gridTiles.forEach((tile, idx) => {
      const c = idx % cols;
      const r = Math.floor(idx / cols);
      const tx = fx + padX + c * (cellW + gap);
      const ty = innerTop + r * (cellH + gap);
      const reveal = easeOutBack(clamp01((actLocal - idx * 0.025) / 0.16));

      ctx.save();
      ctx.globalAlpha *= (tile.bright ? 1 : 0.36) * reveal;
      drawObsidianGlass(ctx, tx, ty, cellW, cellH, 16, tile.bright ? tile.accent : '#475569', tile.bright ? 0.55 : 0.25, 0.92);
      drawCleanText(
        ctx,
        tile.label,
        tx + cellW * 0.5,
        ty + cellH * 0.5,
        `800 ${Math.round(unit * 17)}px system-ui, -apple-system, sans-serif`,
        tile.bright ? '#ecfdf5' : '#94a3b8'
      );
      ctx.restore();
    });
    ctx.restore();
  }

  // =========================================================================
  // SCENE 7 (12.65s .. 17.30s): SPINNING 3D STAR + SPLIT TEXT CHOREOGRAPHY
  // Matches sample_ad.mp4 @ 12.8s -> 14.3s -> 16.5s
  // =========================================================================
  else if (act.id === 'prism_statement') {
    const t = actLocal;
    const spinRad = safeT * 4.2;
    const bloom = t < 0.24 ? easeOutBack(t / 0.24) : 1;
    const starSize = unit * (isPortrait ? 20 : 25 + beatPulse * 3) * bloom;

    const hGlow = ctx.createLinearGradient(0, h * 0.85, 0, h);
    hGlow.addColorStop(0, 'rgba(0,0,0,0)');
    hGlow.addColorStop(1, 'rgba(16, 185, 129, 0.18)');
    ctx.fillStyle = hGlow;
    ctx.fillRect(0, h * 0.85, w, h * 0.15);

    const fontSz = Math.round(unit * (isPortrait ? 20 : 32));
    const starX = t < 0.24 ? w * 0.5 : t < 0.56 ? w * 0.68 : t < 0.78 ? w * 0.44 : w * 0.46;

    drawFacetedStarPrism(ctx, starX, h * 0.5, starSize, spinRad);

    ctx.save();
    ctx.textBaseline = 'middle';
    ctx.font = `700 ${fontSz}px system-ui, -apple-system, sans-serif`;

    if (t >= 0.22 && t < 0.56) {
      const a = easeOutCubic(clamp01((t - 0.22) / 0.14)) * (t > 0.48 ? 1 - (t - 0.48) / 0.08 : 1);
      ctx.globalAlpha = clamp01(a);
      ctx.textAlign = 'right';
      const grad = ctx.createLinearGradient(w * 0.2, h * 0.5, starX - unit * 36, h * 0.5);
      grad.addColorStop(0, '#34d399');
      grad.addColorStop(1, '#e2e8f0');
      ctx.fillStyle = grad;
      ctx.fillText('The future of your campus', starX - unit * 38, h * 0.5, w * 0.62);
    } else if (t >= 0.56 && t < 0.78) {
      const a = easeOutCubic(clamp01((t - 0.56) / 0.12)) * (t > 0.7 ? 1 - (t - 0.7) / 0.08 : 1);
      ctx.globalAlpha = clamp01(a);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#e2e8f0';
      ctx.fillText('is here', starX + unit * 38, h * 0.5);
    } else if (t >= 0.78) {
      const a = easeOutCubic(clamp01((t - 0.78) / 0.14));
      ctx.globalAlpha = clamp01(a);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#cbd5e1';
      ctx.fillText('with', starX - unit * 34, h * 0.5);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#ffffff';
      ctx.font = `800 ${Math.round(fontSz * 1.04)}px system-ui, -apple-system, sans-serif`;
      ctx.fillText("ikA's World", starX + unit * 34, h * 0.5);
    }
    ctx.restore();
  }

  // =========================================================================
  // SCENE 8 (17.30s .. 20.15s): SYMMETRICAL U-AURORA FINALE + CLEAN CTA
  // Matches sample_ad.mp4 @ 18.8s
  // =========================================================================
  else {
    const p = easeOutCubic(actLocal);
    drawSweepingAuroraRibbon(ctx, w, h, safeT, unit, 'cradle', beatPulse);

    ctx.save();
    ctx.globalAlpha = clamp01(p * 1.6);
    const titleFont = `900 ${Math.round(unit * (isPortrait ? 44 : 64))}px system-ui, -apple-system, sans-serif`;
    ctx.font = titleFont;
    const brandText = "ikA's World";
    const textW = ctx.measureText(brandText).width;
    const markSize = unit * (isPortrait ? 18 : 22);
    const totalGroupW = markSize * 2 + unit * 16 + textW;
    const groupLeft = w * 0.5 - totalGroupW * 0.5;
    const markCenterX = groupLeft + markSize;
    const textCenterX = groupLeft + markSize * 2 + unit * 16 + textW * 0.5;

    const wordmarkGrad = ctx.createLinearGradient(textCenterX - textW * 0.5, h * 0.44, textCenterX + textW * 0.5, h * 0.44);
    wordmarkGrad.addColorStop(0, '#a7f3d0');
    wordmarkGrad.addColorStop(0.5, '#ecfdf5');
    wordmarkGrad.addColorStop(1, '#34d399');

    drawBrandMark(ctx, markCenterX, h * 0.44, markSize);
    drawCleanText(ctx, brandText, textCenterX, h * 0.44, titleFont, wordmarkGrad);
    drawCleanText(ctx, '✦  Get started', w * 0.5, h * 0.545, `600 ${Math.round(unit * (isPortrait ? 15 : 19))}px system-ui, -apple-system, sans-serif`, '#cbd5e1');
    ctx.restore();
  }

  // Optional clean kinetic karaoke caption strip rendered inside video when Captions ON (baked cleanly into export too!)
  if (showCanvasCaptions) {
    const active = getActiveVoiceCue(safeT, voiceLang);
    if (active) {
      const { cue, progress } = active;
      const capFont = `700 ${Math.round(unit * (isPortrait ? 14 : 15))}px system-ui, -apple-system, sans-serif`;
      ctx.save();
      ctx.font = capFont;
      const totalStrW = ctx.measureText(cue.text).width;
      const pillW = Math.min(w * 0.88, totalStrW + unit * 42);
      const pillH = unit * 34;
      const pillY = h - unit * (isPortrait ? 50 : 34);
      drawObsidianGlass(ctx, w * 0.5 - pillW * 0.5, pillY - pillH * 0.5, pillW, pillH, 999, PAL.bright, 0.45, 0.78);

      // Word-by-word luminous progress reveal across the active spoken line!
      const spaceW = ctx.measureText(' ').width;
      const words = cue.words;
      let startX = w * 0.5 - totalStrW * 0.5;
      const litIdx = Math.floor(progress * words.length);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      words.forEach((word, idx) => {
        ctx.fillStyle = idx < litIdx ? '#34d399' : idx === litIdx ? '#ffffff' : 'rgba(203, 213, 225, 0.65)';
        ctx.fillText(word, startX, pillY);
        startX += ctx.measureText(word).width + spaceW;
      });
      ctx.restore();
    }
  }

  const prog = clamp01(safeT / COMMERCIAL_TOTAL_SEC);
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.fillRect(0, h - 2, w, 2);
  ctx.fillStyle = PAL.bright;
  ctx.fillRect(0, h - 2, w * prog, 2);
}

/**
 * Exact Dual-Stem Audio Engine:
 * - Plays the user's exact BG audio (/ad_bg_exact.mp3, 20.15s) sample-locked via AudioBufferSourceNode
 * - Plays the warm studio non-robotic voiceover (/ad_voice_studio.wav) across 6 timed scene windows
 * - Smoothly sidechain-ducks BG music during each voice window so both live preview and exported MP4 stay crisp!
 */
export class CommercialSoundtrackEngine {
  private ctx: AudioContext | OfflineAudioContext;
  private masterGain: GainNode;
  private bgGain: GainNode;
  private voiceGain: GainNode;
  private compressor: DynamicsCompressorNode;
  private analyser: AnalyserNode | null = null;
  private freqBuf: Uint8Array<ArrayBuffer> | null = null;
  private streamDest: MediaStreamAudioDestinationNode | null = null;

  private bgBuffer: AudioBuffer | null = null;
  private voiceBuffer: AudioBuffer | null = null;
  private voiceBuffers: Partial<Record<CommercialVoiceLang, AudioBuffer | null>> = {};
  private activeBgSource: AudioBufferSourceNode | null = null;
  private activeVoiceSource: AudioBufferSourceNode | null = null;

  private captureMode = false;
  private timerId: number | null = null;
  private isRunning = false;
  private isMuted = false;
  private voiceEnabled = true;
  private voiceLang: CommercialVoiceLang = 'hinglish';
  private getTimeSec: () => number;
  private lastClockSec = 0;
  private firedVoiceCues = new Set<string>();
  private loadPromise: Promise<void> | null = null;

  constructor(getTimeSec: () => number, captureAudioStream = false, externalOfflineCtx?: OfflineAudioContext) {
    this.captureMode = captureAudioStream;
    if (externalOfflineCtx) {
      this.ctx = externalOfflineCtx;
    } else {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }

    if (!externalOfflineCtx && 'createAnalyser' in this.ctx) {
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 64;
      this.freqBuf = new Uint8Array(new ArrayBuffer(this.analyser.frequencyBinCount));
    }

    this.compressor = this.ctx.createDynamicsCompressor();
    this.compressor.threshold.value = -10;
    this.compressor.knee.value = 12;
    this.compressor.ratio.value = 4.0;
    this.compressor.attack.value = 0.006;
    this.compressor.release.value = 0.14;

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.96;

    this.bgGain = this.ctx.createGain();
    this.bgGain.gain.value = 0.95;

    this.voiceGain = this.ctx.createGain();
    this.voiceGain.gain.value = 1.05;

    this.bgGain.connect(this.compressor);
    this.voiceGain.connect(this.compressor);
    this.compressor.connect(this.masterGain);

    if (this.analyser) {
      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
    } else {
      this.masterGain.connect(this.ctx.destination);
    }

    if (
      !externalOfflineCtx &&
      captureAudioStream &&
      'createMediaStreamDestination' in this.ctx &&
      typeof this.ctx.createMediaStreamDestination === 'function'
    ) {
      this.streamDest = this.ctx.createMediaStreamDestination();
      this.masterGain.connect(this.streamDest);
    }

    this.getTimeSec = getTimeSec;
  }

  public preloadAudioBuffers(): Promise<void> {
    if (this.loadPromise) return this.loadPromise;
    if (typeof window === 'undefined') return Promise.resolve();
    const fetchDecode = async (url: string): Promise<AudioBuffer | null> => {
      try {
        const res = await fetch(url, { cache: 'force-cache' });
        if (!res.ok) return null;
        const arr = await res.arrayBuffer();
        return await this.ctx.decodeAudioData(arr);
      } catch {
        return null;
      }
    };
    this.loadPromise = Promise.all([
      fetchDecode('/ad_bg_exact.mp3'),
      fetchDecode('/ad_voice_studio.wav'),
      fetchDecode('/ad_voice_hinglish.wav'),
    ]).then(([bg, studioVoice, hinglishVoice]) => {
      if (this.ctx.state === 'closed') return;
      this.bgBuffer = bg;
      this.voiceBuffers = {
        studio: studioVoice,
        hinglish: hinglishVoice,
      };
      this.voiceBuffer = this.voiceBuffers[this.voiceLang] || hinglishVoice || studioVoice;
      if (this.isRunning) {
        this.restartBgAt(this.getTimeSec());
      }
    });
    return this.loadPromise;
  }

  public resumeOnUserGesture() {
    if ('resume' in this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
  }

  public getFrequencyBars(count = 18): number[] | null {
    if (!this.isRunning || !this.analyser || !this.freqBuf) return null;
    try {
      this.analyser.getByteFrequencyData(this.freqBuf);
      const out: number[] = [];
      const len = this.freqBuf.length;
      for (let i = 0; i < count; i++) {
        const idx = Math.min(len - 1, Math.floor((i / count) * len * 0.8));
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
    this.isMuted = muted;
    this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.96, this.ctx.currentTime, 0.04);
  }

  public setVoiceEnabled(enabled: boolean) {
    this.voiceEnabled = enabled;
    if (!enabled) {
      if (this.activeVoiceSource) {
        try {
          this.activeVoiceSource.stop();
        } catch {}
        this.activeVoiceSource = null;
      }
      this.bgGain.gain.setTargetAtTime(0.95, this.ctx.currentTime, 0.08);
    }
  }

  public setVoiceLang(lang: CommercialVoiceLang) {
    if (this.voiceLang === lang) return;
    this.voiceLang = lang;
    this.voiceBuffer = this.voiceBuffers[lang] || this.voiceBuffers.hinglish || this.voiceBuffers.studio || null;
    this.firedVoiceCues.clear();
    if (this.activeVoiceSource) {
      try {
        this.activeVoiceSource.stop();
      } catch {}
      this.activeVoiceSource = null;
    }
    this.bgGain.gain.setTargetAtTime(0.95, this.ctx.currentTime, 0.08);
  }

  private restartBgAt(sec: number) {
    if (this.activeBgSource) {
      try {
        this.activeBgSource.stop();
      } catch {}
      this.activeBgSource = null;
    }
    if (!this.bgBuffer || !this.isRunning || this.ctx.state === 'closed') return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.bgBuffer;
    src.loop = !this.captureMode;
    src.connect(this.bgGain);
    const clampedOffset = Math.max(0, sec % Math.max(1, this.bgBuffer.duration - 0.05));
    try {
      src.start(this.ctx.currentTime, clampedOffset);
      this.activeBgSource = src;
    } catch {}
  }

  private playVoiceSegment(cue: CommercialVoiceCue, alreadyElapsed = 0) {
    if (!this.voiceEnabled || !this.voiceBuffer || this.ctx.state === 'closed') return;
    if (this.activeVoiceSource) {
      try {
        this.activeVoiceSource.stop();
      } catch {}
      this.activeVoiceSource = null;
    }
    const remDur = cue.voiceDurSec - alreadyElapsed;
    if (remDur <= 0.1) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.voiceBuffer;
    src.connect(this.voiceGain);
    try {
      src.start(this.ctx.currentTime, cue.voiceOffsetSec + alreadyElapsed, remDur);
      this.activeVoiceSource = src;
      src.onended = () => {
        if (this.activeVoiceSource === src) this.activeVoiceSource = null;
      };
    } catch {}
  }

  public notifySeek(sec: number) {
    this.lastClockSec = sec;
    this.firedVoiceCues.clear();
    if (this.activeVoiceSource) {
      try {
        this.activeVoiceSource.stop();
      } catch {}
      this.activeVoiceSource = null;
    }
    if (this.isRunning) {
      this.restartBgAt(sec);
    }
  }

  public async start(): Promise<void> {
    if (this.isRunning) return;
    this.isRunning = true;
    this.resumeOnUserGesture();
    this.setMuted(this.isMuted);
    await this.preloadAudioBuffers();
    if (!this.isRunning) return;

    this.restartBgAt(this.getTimeSec());
    this.timerId = window.setInterval(() => {
      if (!this.isRunning || this.ctx.state === 'closed') return;
      const t = this.getTimeSec();
      if (t + 0.5 < this.lastClockSec) {
        this.firedVoiceCues.clear();
        this.restartBgAt(t);
      }
      this.lastClockSec = t;

      const active = this.voiceEnabled ? getActiveVoiceCue(t, this.voiceLang) : null;
      this.bgGain.gain.setTargetAtTime(active ? 0.44 : 0.95, this.ctx.currentTime, 0.09);

      if (this.captureMode && t >= COMMERCIAL_TOTAL_SEC - 0.5) {
        const rem = Math.max(0.001, (COMMERCIAL_TOTAL_SEC - t) / 0.5);
        this.masterGain.gain.setTargetAtTime(0.96 * rem, this.ctx.currentTime, 0.05);
      }

      if (active && !this.firedVoiceCues.has(active.cue.id)) {
        const elapsedIntoCue = Math.max(0, t - active.cue.adStartSec);
        if (elapsedIntoCue < 0.65) {
          this.firedVoiceCues.add(active.cue.id);
          this.playVoiceSegment(active.cue, elapsedIntoCue);
        }
      }
    }, 30);
  }

  public stop() {
    this.isRunning = false;
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    if (this.activeBgSource) {
      try {
        this.activeBgSource.stop();
      } catch {}
      this.activeBgSource = null;
    }
    if (this.activeVoiceSource) {
      try {
        this.activeVoiceSource.stop();
      } catch {}
      this.activeVoiceSource = null;
    }
    if ('close' in this.ctx && this.ctx.state !== 'closed') {
      void this.ctx.close().catch(() => {});
    }
  }
}
