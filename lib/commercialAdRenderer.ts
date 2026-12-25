export type CommercialAspect = '16:9' | '9:16' | '1:1';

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

export const COMMERCIAL_TOTAL_SEC = 20.06;

// Exact 20.06s act cadence calibrated directly to sample_ad.mp4
export const COMMERCIAL_ACTS: CommercialActSpec[] = [
  {
    id: 'hero_aurora',
    label: '01 Open',
    startSec: 0,
    endSec: 1.3,
    ctaLabel: 'Open Portal Overview →',
    ctaView: 'home',
  },
  {
    id: 'stacked_windows',
    label: '02 Stack',
    startSec: 1.3,
    endSec: 3.3,
    ctaLabel: 'Open End-Term Desk →',
    ctaView: 'papers',
  },
  {
    id: 'macro_click',
    label: '03 Click',
    startSec: 3.3,
    endSec: 5.0,
    ctaLabel: 'Open AI Chat →',
    ctaView: 'chat',
  },
  {
    id: 'ai_reply',
    label: '04 Reply',
    startSec: 5.0,
    endSec: 7.1,
    ctaLabel: 'Try Hinglish AI →',
    ctaView: 'chat',
  },
  {
    id: 'device_carousel',
    label: '05 Views',
    startSec: 7.1,
    endSec: 9.3,
    ctaLabel: 'Open Cabin Map →',
    ctaView: 'cabin',
  },
  {
    id: 'superpower_matrix',
    label: '06 Grid',
    startSec: 9.3,
    endSec: 12.7,
    ctaLabel: 'Explore Portal →',
    ctaView: 'home',
  },
  {
    id: 'prism_statement',
    label: '07 Vision',
    startSec: 12.7,
    endSec: 17.3,
    ctaLabel: 'Launch Portal →',
    ctaView: 'home',
  },
  {
    id: 'aurora_outro',
    label: '08 Finale',
    startSec: 17.3,
    endSec: 20.06,
    ctaLabel: 'Get Started →',
    ctaView: 'home',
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
  const c1 = 1.65;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

// Exact Sample Palette (Deep Emerald-Obsidian + Luminous Mint)
const PAL = {
  bgDeep: '#040a0c',
  bgMid: '#071418',
  primary: '#10b981',
  bright: '#34d399',
  neon: '#1ce89f',
  cyan: '#38bdf8',
  teal: '#0d9488',
  mintWhite: '#ecfdf5',
  slateMuted: '#94a3b8',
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

  // Subtle emerald zenith + teal wash like sample_ad.mp4
  const topGlow = ctx.createRadialGradient(
    w * 0.68,
    h * 0.22,
    w * 0.04,
    w * 0.58,
    h * 0.3,
    w * 0.72
  );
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
    // Exact U-shaped bottom aurora horizon cradle from sample_ad.mp4 finale (00:18-00:19)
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

    // Inner bright horizon rim
    ctx.filter = `blur(${Math.round(unit * 14)}px)`;
    ctx.lineWidth = unit * 24;
    ctx.strokeStyle = 'rgba(209, 250, 229, 0.35)';
    ctx.stroke();
  }

  ctx.restore();
}

function drawCrosshairTechGrid(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  alpha = 0.24
) {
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

  // Crisp glowing diamond intersection nodes like sample_ad.mp4 00:05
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

/** Crisp 3D faceted green origami 4-point sparkle star matching sample_ad.mp4 */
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

  const facetShades = [
    '#d1fae5',
    '#34d399',
    '#10b981',
    '#047857',
    '#065f46',
    '#059669',
    '#6ee7b7',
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
    ctx.fillStyle = facetShades[i];
    ctx.fill();
  }
  ctx.restore();
}

/** Crisp brand ribbon-mark next to ikA's World matching Doks.ai emblem weight */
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
  ctx.globalAlpha = 1;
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

/** Exact rounded search pill matching sample_ad.mp4 ("Search campus docs with AI..." + "[✦ Ask ikA]") */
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

  // Concentric glow halos behind right CTA pill during hover/click
  if (hoverGlow > 0.05) {
    const bx = x + pillW - unit * 64;
    ctx.strokeStyle = `rgba(52, 211, 153, ${(1 - hoverGlow) * 0.42})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(bx, cy, unit * (38 + hoverGlow * 34), 0, Math.PI * 2);
    ctx.stroke();
  }

  // Outer emerald ambient rim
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

  // Crisp vector magnifying glass (no emoji box!)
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

  // Right Ask ikA button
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

/**
 * Exact 20.06s Silk Motion Renderer modeled frame-for-frame on sample_ad.mp4.
 * Pure visual elegance — zero clutter, zero song bars, zero caption strips.
 */
export function renderCommercialFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  tSec: number,
  data: CommercialLiveData,
  images: CommercialImageMap,
  audioBars: number[] | null = null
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
  // SCENE 1 (0.0s .. 1.3s): AURORA OPEN + LOGO + BIG TITLE + PEEKING GLASS CARD
  // Matches sample_ad.mp4 @ 00:00
  // =========================================================================
  if (act.id === 'hero_aurora') {
    const p = easeOutCubic(actLocal);
    drawSweepingAuroraRibbon(ctx, w, h, safeT, unit, 'open', beatPulse);

    const logoY = h * 0.145 + (1 - p) * unit * 10;
    ctx.save();
    ctx.globalAlpha = clamp01(p * 1.8);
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

    // Lower peeking browser glass window rising from bottom (exact 00:00 composition!)
    const cardW = w * (isPortrait ? 0.9 : 0.64);
    const cardH = h * 0.62;
    const cardX = w * 0.5 - cardW * 0.5;
    const cardY = h * 0.42 + (1 - easeOutQuart(actLocal)) * unit * 45;
    drawObsidianGlass(ctx, cardX, cardY, cardW, cardH, 28, '#34d399', 0.45, 0.84);

    drawSampleSearchPill(
      ctx,
      w * 0.5,
      cardY + unit * 62,
      cardW * 0.88,
      unit * 52,
      'Search campus docs with AI...',
      unit
    );

    const qY = cardY + unit * 126;
    drawVectorUserCircle(ctx, cardX + cardW * 0.09, qY, unit * 16);
    ctx.font = `500 ${Math.round(unit * 14)}px system-ui, sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(203, 213, 225, 0.52)';
    ctx.fillText('How can I solve ABES End-Terms & 75% bunk?', cardX + cardW * 0.145, qY, cardW * 0.78);

    // Emerald faceted cursor peeking on bottom-right corner
    drawFacetedStarPrism(ctx, cardX + cardW * 0.96, h * 0.82, unit * 16, safeT * 2.5);
    ctx.restore();
  }

  // =========================================================================
  // SCENE 2 (1.3s .. 3.3s): 3D STACKED RISING TABS + SEARCH PILL + DUAL STARS
  // Matches sample_ad.mp4 @ 00:01 - 00:02
  // =========================================================================
  else if (act.id === 'stacked_windows') {
    const p = easeOutCubic(actLocal);
    drawSweepingAuroraRibbon(ctx, w, h, safeT, unit, 'open', beatPulse);

    drawSampleSearchPill(
      ctx,
      w * 0.5,
      h * 0.21 + (1 - p) * unit * 24,
      w * (isPortrait ? 0.88 : 0.6),
      unit * 50,
      'Search campus docs with AI...',
      unit
    );

    const tabs = [
      { headerColor: '#60bdf8', title: 'Exam Command Desk', darkText: true, showRefresh: true },
      { headerColor: '#05d187', title: 'AI Study Assistant', darkText: true, showHeadset: true, showRefresh: true },
      { headerColor: '#0a151a', title: 'ikA Campus Bot', darkText: false, isMain: true },
    ];

    const baseW = w * (isPortrait ? 0.88 : 0.58);
    const baseH = unit * (isPortrait ? 200 : 230);
    tabs.forEach((tab, idx) => {
      const cardReveal = easeOutBack(clamp01((actLocal - idx * 0.08) / 0.35));
      const scale = 0.88 + idx * 0.06;
      const cw = baseW * scale;
      const ch = baseH * scale;
      const cx = w * 0.5;
      const cy = h * 0.38 + idx * unit * 42 + (1 - cardReveal) * unit * 56;

      ctx.save();
      ctx.globalAlpha = clamp01((actLocal - idx * 0.05) * 4);
      drawObsidianGlass(ctx, cx - cw * 0.5, cy, cw, ch, 18, tab.isMain ? PAL.bright : tab.headerColor, tab.isMain ? 0.58 : 0.45, 0.94);

      // Colored Header Bar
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

    // Flanking dual 3D spinning green stars (exact 00:02 sample_ad detail!)
    drawFacetedStarPrism(ctx, w * 0.5 - baseW * 0.54, h * 0.76, unit * 24 * p, safeT * 2.8);
    drawFacetedStarPrism(ctx, w * 0.5 + baseW * 0.54, h * 0.7, unit * 22 * p, -safeT * 2.5);
  }

  // =========================================================================
  // SCENE 3 (3.3s .. 5.0s): MACRO ZOOM INTO PILL + CIRCULAR RIPPLE CLICK
  // Matches sample_ad.mp4 @ 00:03 - 00:04
  // =========================================================================
  else if (act.id === 'macro_click') {
    const tNorm = actLocal;
    const zoomPhase = easeInOutCubic(clamp01(tNorm / 0.45));
    const clickTime = 0.36;
    const isClicked = tNorm >= clickTime;
    const clickWave = isClicked ? clamp01((tNorm - clickTime) / 0.45) : 0;

    ctx.save();
    const camScale = 1 + zoomPhase * (isPortrait ? 0.65 : 1.05);
    const shiftX = -zoomPhase * w * (isPortrait ? 0.16 : 0.19);
    ctx.translate(w * 0.5 + shiftX, h * 0.5);
    ctx.scale(camScale, camScale);

    const hoverGlow = clamp01((tNorm - 0.12) / 0.25);
    const btnPress = isClicked ? Math.sin(clamp01((tNorm - clickTime) / 0.16) * Math.PI) : 0;
    const pillW = w * (isPortrait ? 0.85 : 0.58);
    drawSampleSearchPill(
      ctx,
      0,
      0,
      pillW,
      unit * 52,
      'Search campus docs with AI...',
      unit,
      hoverGlow,
      btnPress
    );

    const btnCenterX = pillW * 0.5 - unit * 60;
    const curProg = easeOutCubic(clamp01(tNorm / 0.34));
    const clickAnchorX = btnCenterX + unit * 38;
    const clickAnchorY = unit * 16;
    const curX = clickAnchorX + (1 - curProg) * unit * 42;
    const curY = clickAnchorY + (1 - curProg) * unit * 46;

    // Circular translucent cursor sitting cleanly on lower-right corner of the CTA pill (keeps "Ask ikA" 100% legible)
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

  // =========================================================================
  // SCENE 4 (5.0s .. 7.1s): CROSSHAIR GRID + GLOWING PROMPT -> AI RESPONSE
  // Matches sample_ad.mp4 @ 00:05 - 00:06
  // =========================================================================
  else if (act.id === 'ai_reply') {
    drawCrosshairTechGrid(ctx, w, h, 0.42);

    const cardW = w * (isPortrait ? 0.86 : 0.54);
    const cardX = w * 0.5 - cardW * 0.5;
    const morphT = easeInOutCubic(clamp01((actLocal - 0.32) / 0.25));
    const topY = h * (0.44 - morphT * 0.19);

    ctx.save();
    // User prompt pill glowing cleanly
    ctx.shadowColor = 'rgba(16, 185, 129, 0.36)';
    ctx.shadowBlur = unit * 36;
    drawObsidianGlass(ctx, cardX + unit * 42 * morphT, topY, cardW - unit * 42 * morphT, unit * 52, 12, PAL.bright, 0.52, 0.9);
    ctx.shadowBlur = 0;

    if (morphT > 0.2) {
      ctx.save();
      ctx.globalAlpha = clamp01((morphT - 0.2) * 1.4);
      drawVectorUserCircle(ctx, cardX + unit * 18, topY + unit * 26, unit * 15, PAL.bright);
      ctx.restore();
    }

    const typedFull = 'How can ikA solve Sem-1 End-Terms & 75% bunk?';
    const visibleChars = Math.max(8, Math.floor(clamp01(actLocal / 0.32) * typedFull.length));
    ctx.font = `500 ${Math.round(unit * (isPortrait ? 13 : 14.5))}px system-ui, -apple-system, sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(typedFull.slice(0, visibleChars), cardX + unit * (22 + 34 * morphT), topY + unit * 26, cardW - unit * 72);

    if (actLocal > 0.42) {
      const expand = easeOutCubic(clamp01((actLocal - 0.42) / 0.34));
      const aiY = topY + unit * 72;
      const aiH = unit * (44 + expand * 145);

      ctx.save();
      ctx.globalAlpha = clamp01((actLocal - 0.42) * 4);
      drawObsidianGlass(ctx, cardX + unit * 42, aiY, cardW - unit * 42, aiH, 14, PAL.bright, 0.45, 0.92);

      // Circular AI ring badge matching sample_ad 00:06
      ctx.strokeStyle = PAL.bright;
      ctx.fillStyle = 'rgba(16, 185, 129, 0.14)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(cardX + unit * 18, aiY + unit * 22, unit * 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawCleanText(ctx, 'AI', cardX + unit * 18, aiY + unit * 22, `700 ${Math.round(unit * 10.5)}px system-ui`, PAL.bright);

      if (expand > 0.18) {
        ctx.globalAlpha = clamp01((expand - 0.18) / 0.45);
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
    ctx.restore();
  }

  // =========================================================================
  // SCENE 5 (7.1s .. 9.3s): ANGLED PILL-BADGED PANEL SHOWCASE
  // Matches sample_ad.mp4 @ 00:07 - 00:08
  // =========================================================================
  else if (act.id === 'device_carousel') {
    const slideShift = easeInOutCubic(actLocal) * (isPortrait ? w * 1.1 : w * 0.36);

    const panels = [
      { pill: 'Exam Desk', title: 'ABES Exam Command', lineA: 'Maths, C++, Physics & BEE End-Terms', lineB: 'Offline PDF Viewer ready', img: images.paperMaths, tilt: -0.02 },
      { pill: 'Message Style', title: 'AI Study Assistant', isChat: true, tilt: -0.04 },
      { pill: 'Campus Map', title: '5-Block Cabins', lineA: 'Aryabhatta, KC, Ramanujan & Raman', lineB: 'Real doorway photos', img: images.cabinPrerna, tilt: -0.01 },
    ];

    const pw = unit * (isPortrait ? 275 : 330);
    const ph = unit * (isPortrait ? 310 : 340);
    const spacing = pw + unit * 44;
    const baseCenterX = w * 0.5 + (isPortrait ? pw * 0.35 : pw * 0.25) - slideShift;

    panels.forEach((pn, idx) => {
      const px = baseCenterX + idx * spacing;
      const py = h * 0.54;
      const dist = Math.abs(px - w * 0.5) / w;
      const sc = 1 - Math.min(0.16, dist * 0.22);

      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(pn.tilt);
      ctx.scale(sc, sc);
      ctx.globalAlpha = 1 - Math.min(0.55, dist * 0.65);

      // Pill Label Floating Above Panel (exact sample_ad "Inline Style" / "Message Style")
      drawObsidianGlass(ctx, -unit * 72, -ph * 0.5 - unit * 52, unit * 144, unit * 34, 10, '#34d399', 0.35, 0.9);
      drawCleanText(ctx, pn.pill, 0, -ph * 0.5 - unit * 35, `600 ${Math.round(unit * 14)}px system-ui, sans-serif`, '#e2e8f0');

      // Outer rounded white/silver bezel hint matching 00:08
      drawObsidianGlass(ctx, -pw * 0.5, -ph * 0.5, pw, ph, 26, '#e2e8f0', 0.52, 0.94);

      // Inner dark bezel header
      ctx.fillStyle = 'rgba(15, 25, 30, 0.96)';
      ctx.beginPath();
      ctx.roundRect(-pw * 0.48, -ph * 0.48, pw * 0.96, unit * 38, [22, 22, 6, 6]);
      ctx.fill();
      drawBrandMark(ctx, -pw * 0.38, -ph * 0.48 + unit * 19, unit * 8);
      ctx.font = `700 ${Math.round(unit * 13)}px system-ui, sans-serif`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#f8fafc';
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
  // SCENE 6 (9.3s .. 12.7s): "CONNECT EVERY TOOL" 4x2 GRID -> 3D PULLBACK
  // Matches sample_ad.mp4 @ 00:09 - 00:12
  // =========================================================================
  else if (act.id === 'superpower_matrix') {
    const pushOut = clamp01((actLocal - 0.56) / 0.44);
    const camZoom = 1 + easeInOutCubic(pushOut) * 1.1;
    const tiltRad = easeInOutCubic(pushOut) * -0.18;

    ctx.save();
    ctx.translate(w * 0.5, h * 0.53);
    ctx.rotate(tiltRad);
    ctx.scale(camZoom, camZoom);
    ctx.translate(-w * 0.5, -h * 0.53);
    ctx.globalAlpha = 1 - pushOut * 0.75;

    const headFont = `800 ${Math.round(unit * (isPortrait ? 25 : 36))}px system-ui, -apple-system, sans-serif`;
    ctx.font = headFont;
    const headTxt = 'Connect every tool';
    const tw = ctx.measureText(headTxt).width;
    drawFacetedStarPrism(ctx, w * 0.5 - tw * 0.5 - unit * 16, h * 0.145, unit * 13, safeT * 3.1);
    drawCleanText(ctx, headTxt, w * 0.5 + unit * 14, h * 0.145, headFont, '#ecfdf5');

    // Obsidian container with subtle rounded header badge ("All campus modules in one hub")
    const frameW = w * (isPortrait ? 0.86 : 0.52);
    const frameH = unit * (isPortrait ? 245 : 265);
    const fx = w * 0.5 - frameW * 0.5;
    const fy = h * 0.25;
    drawObsidianGlass(ctx, fx, fy, frameW, frameH, 24, PAL.bright, 0.45, 0.82);

    drawCleanText(
      ctx,
      'Everything campus in one place',
      w * 0.5,
      fy + unit * 26,
      `500 ${Math.round(unit * 14)}px system-ui, sans-serif`,
      '#cbd5e1'
    );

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
      drawObsidianGlass(ctx, tx, ty, cellW, cellH, 16, tile.bright ? tile.accent : '#475569', tile.bright ? 0.48 : 0.25, 0.92);
      // Clean monochrome geometric emblem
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
  // SCENE 7 (12.7s .. 17.3s): CENTER SPINNING 3D STAR + SPLIT TEXT SEQUENCE
  // Matches sample_ad.mp4 @ 00:13 - 00:17
  // =========================================================================
  else if (act.id === 'prism_statement') {
    const t = actLocal;
    const spinRad = safeT * 4.2;
    const starSize = unit * (isPortrait ? 20 : 24 + beatPulse * 3);

    // Subtle bottom teal horizon glint
    const hGlow = ctx.createLinearGradient(0, h * 0.85, 0, h);
    hGlow.addColorStop(0, 'rgba(0,0,0,0)');
    hGlow.addColorStop(1, 'rgba(16, 185, 129, 0.18)');
    ctx.fillStyle = hGlow;
    ctx.fillRect(0, h * 0.85, w, h * 0.15);

    const fontSz = Math.round(unit * (isPortrait ? 20 : 32));
    const starX = t < 0.25 ? w * 0.5 : t < 0.58 ? w * 0.68 : t < 0.78 ? w * 0.45 : w * 0.46;

    drawFacetedStarPrism(ctx, starX, h * 0.5, starSize, spinRad);

    ctx.save();
    ctx.textBaseline = 'middle';
    ctx.font = `700 ${fontSz}px system-ui, -apple-system, sans-serif`;

    if (t >= 0.22 && t < 0.58) {
      const a = easeOutCubic(clamp01((t - 0.22) / 0.15)) * (t > 0.5 ? 1 - (t - 0.5) / 0.08 : 1);
      ctx.globalAlpha = clamp01(a);
      ctx.textAlign = 'right';
      const grad = ctx.createLinearGradient(w * 0.2, h * 0.5, starX - unit * 36, h * 0.5);
      grad.addColorStop(0, '#34d399');
      grad.addColorStop(1, '#e2e8f0');
      ctx.fillStyle = grad;
      ctx.fillText('The future of your campus', starX - unit * 38, h * 0.5, w * 0.62);
    } else if (t >= 0.58 && t < 0.78) {
      const a = easeOutCubic(clamp01((t - 0.58) / 0.12));
      ctx.globalAlpha = clamp01(a);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#e2e8f0';
      ctx.fillText('is here', starX + unit * 38, h * 0.5);
    } else if (t >= 0.78) {
      const a = easeOutCubic(clamp01((t - 0.78) / 0.12));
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
  // SCENE 8 (17.3s .. 20.06s): CURVED AURORA HORIZON FINALE + CLEAN CTA
  // Matches sample_ad.mp4 @ 00:18 - 00:19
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

    const wordmarkGrad = ctx.createLinearGradient(
      textCenterX - textW * 0.5,
      h * 0.44,
      textCenterX + textW * 0.5,
      h * 0.44
    );
    wordmarkGrad.addColorStop(0, '#a7f3d0');
    wordmarkGrad.addColorStop(0.5, '#ecfdf5');
    wordmarkGrad.addColorStop(1, '#34d399');

    drawBrandMark(ctx, markCenterX, h * 0.44, markSize);
    drawCleanText(ctx, brandText, textCenterX, h * 0.44, titleFont, wordmarkGrad);

    drawCleanText(
      ctx,
      '✦  Get started',
      w * 0.5,
      h * 0.545,
      `600 ${Math.round(unit * (isPortrait ? 15 : 19))}px system-ui, -apple-system, sans-serif`,
      '#cbd5e1'
    );
    ctx.restore();
  }

  // Ultra-thin bottom edge seek indicator (1.5px, unobtrusive)
  const prog = clamp01(safeT / COMMERCIAL_TOTAL_SEC);
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.fillRect(0, h - 2, w, 2);
  ctx.fillStyle = PAL.bright;
  ctx.fillRect(0, h - 2, w * prog, 2);
}

/**
 * Exact Sample-Matched 115.38 BPM Corporate Future-Tech Soundtrack Synthesizer:
 * Modeled directly from sample_ad.mp4 acoustic telemetry:
 * - Tempo: 115.38 BPM (16th-note step = 0.130s, 3+3+2 syncopated dotted-8th groove)
 * - Harmonic Progression: Dm9 -> Cadd9 -> Fmaj7 -> Bbmaj7 -> Fmaj7 -> C/E -> Dm7 -> Bbmaj7 -> Fmaj9 Resolve
 * - Stereo Wide Detuned Saw/Triangle Plucks + Algorithmic Stereo Room Reverb + Sidechain Compressor Pump
 * - Scene Micro-SFX: Soft air risers + crisp macro glass click at 3.85s + resolving chord tail fading cleanly at 17.5s -> 20.0s
 */
export class CommercialSoundtrackEngine {
  private ctx: AudioContext | OfflineAudioContext;
  private masterGain: GainNode;
  private musicBus: GainNode;
  private reverbSend: GainNode;
  private compressor: DynamicsCompressorNode;
  private fadeOutGain: GainNode;
  private analyser: AnalyserNode | null = null;
  private freqBuf: Uint8Array<ArrayBuffer> | null = null;
  private streamDest: MediaStreamAudioDestinationNode | null = null;
  private timerId: number | null = null;
  private isRunning = false;
  private getTimeSec: () => number;
  private lastStep = -1;
  private lastClockSec = 0;
  private firedCues = new Set<string>();
  private noiseBuf: AudioBuffer;

  constructor(
    getTimeSec: () => number,
    captureAudioStream = false,
    externalOfflineCtx?: OfflineAudioContext
  ) {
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
    this.compressor.threshold.value = -9;
    this.compressor.knee.value = 12;
    this.compressor.ratio.value = 5.0;
    this.compressor.attack.value = 0.005;
    this.compressor.release.value = 0.14;

    this.fadeOutGain = this.ctx.createGain();
    this.fadeOutGain.gain.value = 1;

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.92;

    this.musicBus = this.ctx.createGain();
    this.musicBus.gain.value = 1.45;

    this.reverbSend = this.ctx.createGain();
    this.reverbSend.gain.value = 0.34;

    // Build shared 1.25s warm stereo room impulse response & shared noise buffer
    const irLen = Math.floor(this.ctx.sampleRate * 1.25);
    const irBuf = this.ctx.createBuffer(2, irLen, this.ctx.sampleRate);
    for (let chIdx = 0; chIdx < 2; chIdx++) {
      const chData = irBuf.getChannelData(chIdx);
      for (let i = 0; i < irLen; i++) {
        chData[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / irLen, 2.8);
      }
    }
    const convolver = this.ctx.createConvolver();
    convolver.buffer = irBuf;

    const nLen = Math.floor(this.ctx.sampleRate * 0.6);
    this.noiseBuf = this.ctx.createBuffer(1, nLen, this.ctx.sampleRate);
    const nData = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < nLen; i++) nData[i] = Math.random() * 2 - 1;

    // Routing: musicBus -> compressor & reverbSend -> convolver -> compressor -> master -> fadeOut -> analyser -> out
    this.musicBus.connect(this.compressor);
    this.musicBus.connect(this.reverbSend);
    this.reverbSend.connect(convolver);
    convolver.connect(this.compressor);

    this.compressor.connect(this.masterGain);
    this.masterGain.connect(this.fadeOutGain);

    if (this.analyser) {
      this.fadeOutGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
    } else {
      this.fadeOutGain.connect(this.ctx.destination);
    }

    if (
      !externalOfflineCtx &&
      captureAudioStream &&
      'createMediaStreamDestination' in this.ctx &&
      typeof this.ctx.createMediaStreamDestination === 'function'
    ) {
      this.streamDest = this.ctx.createMediaStreamDestination();
      this.fadeOutGain.connect(this.streamDest);
    }
    this.getTimeSec = getTimeSec;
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
    this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.92, this.ctx.currentTime, 0.04);
  }

  public notifySeek(sec: number) {
    this.lastClockSec = sec;
    this.lastStep = -1;
    this.firedCues.clear();
  }

  private playGlassClick(atTime: number) {
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1620, atTime);
    osc.frequency.exponentialRampToValueAtTime(640, atTime + 0.055);
    g.gain.setValueAtTime(0.45, atTime);
    g.gain.exponentialRampToValueAtTime(0.002, atTime + 0.075);
    osc.connect(g);
    g.connect(this.compressor);
    osc.start(atTime);
    osc.stop(atTime + 0.08);
  }

  private playSoftWhoosh(atTime: number) {
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(320, atTime);
    bp.frequency.exponentialRampToValueAtTime(1950, atTime + 0.36);
    bp.Q.value = 1.5;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.01, atTime);
    g.gain.linearRampToValueAtTime(0.18, atTime + 0.14);
    g.gain.exponentialRampToValueAtTime(0.002, atTime + 0.44);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.reverbSend);
    src.start(atTime);
    src.stop(atTime + 0.46);
  }

  /** Renders a deterministic step at a given Web Audio clock timestamp (used by live + offline verify). */
  public scheduleGrooveAt(step: number, tSec: number, atTime: number) {
    // 115.38 BPM -> 16th note = 0.130s; 1 bar = 16 steps = 2.080s
    const barIdx = Math.floor(step / 16);
    const stepInBar = step % 16;

    // Harmonic progression strictly matching sample_ad.mp4's measured F Major / D Minor DFT peaks:
    // Bar 0: Dm9 | Bar 1: Cadd9 | Bar 2: Fmaj7 | Bar 3: Bbmaj7 | Bar 4: Fmaj7 | Bar 5: C/E | Bar 6: Dm7 | Bar 7: Bbmaj7 | Bar 8: Fmaj9 Resolve
    const chords: Array<{ bass: number; notes: number[] }> = [
      { bass: 73.42, notes: [146.83, 174.61, 220.0, 261.63, 329.63] },
      { bass: 65.41, notes: [130.81, 164.81, 196.0, 293.66] },
      { bass: 87.31, notes: [174.61, 220.0, 261.63, 329.63, 349.23] },
      { bass: 58.27, notes: [116.54, 174.61, 220.0, 293.66] },
      { bass: 87.31, notes: [174.61, 220.0, 261.63, 349.23] },
      { bass: 82.41, notes: [130.81, 164.81, 196.0, 329.63] },
      { bass: 73.42, notes: [146.83, 174.61, 220.0, 261.63, 349.23] },
      { bass: 58.27, notes: [116.54, 174.61, 233.08, 293.66, 349.23] },
      { bass: 87.31, notes: [130.81, 174.61, 220.0, 261.63, 349.23] },
    ];
    const ch = chords[Math.min(barIdx, chords.length - 1)];

    // Beat stops cleanly at 17.55s after final Fmaj9 ring (exact match to sample_ad.mp4 17.5->18.0 cutoff)
    if (tSec >= 17.65) return;

    // 1. Syncopated Future-Tech Dotted-8th Chord Stab Pattern ([0, 3, 6, 8, 11, 14] = 0.39s, 0.39s, 0.26s)
    const isStabStep =
      stepInBar === 0 ||
      stepInBar === 3 ||
      stepInBar === 6 ||
      stepInBar === 8 ||
      stepInBar === 11 ||
      stepInBar === 14;
    const isFinalResolve = tSec >= 16.95 && tSec <= 17.25;

    if (isStabStep || isFinalResolve) {
      const dur = isFinalResolve ? 1.85 : stepInBar === 6 || stepInBar === 14 ? 0.22 : 0.31;
      const flt = this.ctx.createBiquadFilter();
      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(isFinalResolve ? 2600 : 3200, atTime);
      flt.frequency.exponentialRampToValueAtTime(isFinalResolve ? 240 : 480, atTime + dur);
      flt.Q.value = 1.1;

      const stabGain = this.ctx.createGain();
      const gainLvl = isFinalResolve ? 0.85 : stepInBar === 0 || stepInBar === 8 ? 0.68 : 0.52;
      stabGain.gain.setValueAtTime(0.002, atTime);
      stabGain.gain.linearRampToValueAtTime(gainLvl, atTime + 0.012);
      stabGain.gain.exponentialRampToValueAtTime(0.001, atTime + dur);
      flt.connect(stabGain);
      stabGain.connect(this.musicBus);

      // Warm wide stereo chord oscillators (-8c left / +8c right)
      ch.notes.forEach((freq, nIdx) => {
        [-8, 8].forEach((detune, pIdx) => {
          const osc = this.ctx.createOscillator();
          osc.type = nIdx < 2 ? 'triangle' : 'sawtooth';
          osc.frequency.setValueAtTime(freq, atTime);
          osc.detune.setValueAtTime(detune, atTime);

          const noteGain = this.ctx.createGain();
          noteGain.gain.value = 1 / (ch.notes.length * 1.15);

          if ('createStereoPanner' in this.ctx) {
            const pan = this.ctx.createStereoPanner();
            pan.pan.value = pIdx === 0 ? -0.48 : 0.48;
            osc.connect(noteGain);
            noteGain.connect(pan);
            pan.connect(flt);
          } else {
            osc.connect(noteGain);
            noteGain.connect(flt);
          }
          osc.start(atTime);
          osc.stop(atTime + dur + 0.04);
        });
      });

      // Warm sub-bass pulse synced with chord root
      const sub = this.ctx.createOscillator();
      const subG = this.ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(ch.bass, atTime);
      subG.gain.setValueAtTime(0.58, atTime);
      subG.gain.exponentialRampToValueAtTime(0.002, atTime + Math.min(0.45, dur * 1.1));
      sub.connect(subG);
      subG.connect(this.compressor);
      sub.start(atTime);
      sub.stop(atTime + Math.min(0.48, dur * 1.15));
    }

    // 2. Tight Punchy Kick on steps 0, 3, 8, 11
    if (stepInBar === 0 || stepInBar === 3 || stepInBar === 8 || stepInBar === 11) {
      const kOsc = this.ctx.createOscillator();
      const kG = this.ctx.createGain();
      kOsc.type = 'sine';
      kOsc.frequency.setValueAtTime(126, atTime);
      kOsc.frequency.exponentialRampToValueAtTime(46, atTime + 0.075);
      kG.gain.setValueAtTime(0.82, atTime);
      kG.gain.exponentialRampToValueAtTime(0.002, atTime + 0.16);
      kOsc.connect(kG);
      kG.connect(this.compressor);
      kOsc.start(atTime);
      kOsc.stop(atTime + 0.18);
    }

    // 3. Crisp Modern Electronic Snap/Clap on backbeats 4 & 12
    if (stepInBar === 4 || stepInBar === 12) {
      const nSrc = this.ctx.createBufferSource();
      nSrc.buffer = this.noiseBuf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1850;
      bp.Q.value = 0.9;
      const cG = this.ctx.createGain();
      cG.gain.setValueAtTime(0.48, atTime);
      cG.gain.exponentialRampToValueAtTime(0.002, atTime + 0.11);
      nSrc.connect(bp);
      bp.connect(cG);
      cG.connect(this.musicBus);
      nSrc.start(atTime);
      nSrc.stop(atTime + 0.13);
    }

    // 4. Crisp 16th-note airy shaker ticks (zcrHz ~ 1500Hz texture)
    if (step % 2 === 1) {
      const hSrc = this.ctx.createBufferSource();
      hSrc.buffer = this.noiseBuf;
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 7800;
      const hG = this.ctx.createGain();
      hG.gain.setValueAtTime(stepInBar % 4 === 2 ? 0.18 : 0.09, atTime);
      hG.gain.exponentialRampToValueAtTime(0.001, atTime + 0.032);
      hSrc.connect(hp);
      hp.connect(hG);
      hG.connect(this.musicBus);
      hSrc.start(atTime);
      hSrc.stop(atTime + 0.04);
    }
  }

  /** Pre-renders the entire 20.06s track cleanly into an OfflineAudioContext (for acoustic validation). */
  public renderOfflineFullTrack() {
    const stepDur = 0.13;
    const totalSteps = Math.floor(COMMERCIAL_TOTAL_SEC / stepDur);
    for (let s = 0; s < totalSteps; s++) {
      this.scheduleGrooveAt(s, s * stepDur, s * stepDur);
    }
    this.playSoftWhoosh(1.05);
    this.playGlassClick(3.85);
    this.playSoftWhoosh(9.0);
    this.playSoftWhoosh(17.15);
    this.fadeOutGain.gain.setValueAtTime(1, 17.8);
    this.fadeOutGain.gain.linearRampToValueAtTime(0.001, 19.6);
  }

  public start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.resumeOnUserGesture();

    const stepSec = 0.13; // 115.38 BPM exact 16th-note pulse
    this.timerId = window.setInterval(() => {
      if (!this.isRunning) return;
      const t = this.getTimeSec();
      if (t + 0.4 < this.lastClockSec) {
        this.firedCues.clear();
        this.lastStep = -1;
      }
      this.lastClockSec = t;

      // Exact clean fade-out matching sample_ad.mp4 @ 17.8s -> 20.0s
      const fadeTarget =
        t >= 17.8
          ? Math.max(0.001, 1 - (t - 17.8) / 1.7)
          : 1;
      this.fadeOutGain.gain.setTargetAtTime(fadeTarget, this.ctx.currentTime, 0.06);

      // Subtle authentic motion SFX synced to scene cuts
      const sfxSchedule: Array<{ id: string; sec: number; kind: 'whoosh' | 'click' }> = [
        { id: 'w1', sec: 1.05, kind: 'whoosh' },
        { id: 'clk', sec: 3.85, kind: 'click' },
        { id: 'w2', sec: 9.0, kind: 'whoosh' },
        { id: 'w3', sec: 17.15, kind: 'whoosh' },
      ];
      for (const cue of sfxSchedule) {
        if (!this.firedCues.has(cue.id) && t >= cue.sec && t - cue.sec < 0.35) {
          this.firedCues.add(cue.id);
          if (cue.kind === 'click') this.playGlassClick(this.ctx.currentTime);
          else this.playSoftWhoosh(this.ctx.currentTime);
        }
      }

      const step = Math.floor(t / stepSec);
      if (step === this.lastStep) return;
      this.lastStep = step;
      this.scheduleGrooveAt(step, t, this.ctx.currentTime);
    }, 24);
  }

  public stop() {
    this.isRunning = false;
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    if ('close' in this.ctx && this.ctx.state !== 'closed') {
      void this.ctx.close().catch(() => {});
    }
  }
}
