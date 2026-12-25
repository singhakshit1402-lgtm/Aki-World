export type CommercialAspect = '16:9' | '9:16' | '1:1';

export type MemeSfxId =
  | 'vine_boom'
  | 'record_scratch'
  | 'alert'
  | 'cash_ching'
  | 'bonk'
  | 'airhorn';

export interface CommercialMemeCue {
  id: string;
  atSec: number;
  sfx: MemeSfxId;
  popLabel: string;
}

export interface CommercialSongPreset {
  id: string;
  label: string;
  query: string | null;
}

export const COMMERCIAL_SONG_PRESETS: CommercialSongPreset[] = [
  { id: 'ishq', label: '🎵 Ishq Di Bajiyaan (Anthem)', query: 'Ishq Di Bajiyaan Diljit Dosanjh' },
  { id: 'chashma', label: '🕶️ Kala Chashma (Hype)', query: 'Kala Chashma Badshah Neha Kakkar' },
  { id: 'apna', label: '💜 Apna Bana Le (Vibe)', query: 'Apna Bana Le Arijit Singh' },
  { id: 'heeriye', label: '✨ Heeriye (Smooth)', query: 'Heeriye Jasleen Royal Arijit Singh' },
  { id: 'synth', label: '🎛️ 124 BPM Synth Only', query: null },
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
  accentHex: string;
  ctaLabel: string;
  ctaView: CommercialTargetView;
  useCaseTag: string;
  isUniqueFeature: boolean;
  memeSticker: string;
  captionLine: string;
  voiceScript: string;
  memeCues: CommercialMemeCue[];
}

export const COMMERCIAL_TOTAL_SEC = 36;

export const COMMERCIAL_ACTS: CommercialActSpec[] = [
  {
    id: 'intro',
    label: '01 Hook',
    startSec: 0,
    endSec: 4.2,
    accentHex: '#f43f5e',
    ctaLabel: 'Open Portal Overview →',
    ctaView: 'home',
    useCaseTag: '🔥 EVERYDAY + UNIQUE SUPER PORTAL',
    isUniqueFeature: false,
    memeSticker: '💀 POV: EXAM IN 8 HRS + DEAD WI-FI',
    captionLine: 'Exam panic + dead Wi-Fi + 74% attendance? Meet ABES CSE super portal!',
    voiceScript:
      "Two AM exam panic, Wi-Fi dead, and attendance stuck at seventy four percent? Meet ikA's World, ABES CSE's AI super portal!",
    memeCues: [
      { id: 'intro_scratch', atSec: 1.45, sfx: 'record_scratch', popLabel: '💿 RECORD SCRATCH!' },
      { id: 'intro_boom', atSec: 1.9, sfx: 'vine_boom', popLabel: '💥 PLOT TWIST!' },
    ],
  },
  {
    id: 'ai_papers',
    label: '02 End-Term AI',
    startSec: 4.2,
    endSec: 9.0,
    accentHex: '#38bdf8',
    ctaLabel: 'Open End-Term & Papers →',
    ctaView: 'papers',
    useCaseTag: '📘 USE CASE #1 • EXAM NIGHT SAVIOR',
    isUniqueFeature: false,
    memeSticker: '📚 +10 END-TERM PYQs! NO BACKLOG FR',
    captionLine: 'Use Case: Open 10 Last-Year End-Term PDFs, MT-2 Keys & Snap-Photo AI Solver',
    voiceScript:
      'Use case one: Exam night savior. Open all ten End-Term last year PDFs and solved keys offline, or snap any doubt for step-by-step AI answers.',
    memeCues: [
      { id: 'papers_alert', atSec: 4.45, sfx: 'alert', popLabel: '🎓 10 END-TERM PDFs!' },
      { id: 'papers_boom', atSec: 7.1, sfx: 'vine_boom', popLabel: '✅ SOLVED IN 2 SEC' },
    ],
  },
  {
    id: 'radar_bunk',
    label: '03 Bunk & Sync',
    startSec: 9.0,
    endSec: 13.5,
    accentHex: '#34d399',
    ctaLabel: 'Open Bunk & SGPA →',
    ctaView: 'bunk_sgpa',
    useCaseTag: '🛡️ USE CASE #2 • ATTENDANCE & PROFILE SYNC',
    isUniqueFeature: false,
    memeSticker: '⚖️ 75% BUNK MATH PASSED! (+1 SAFE)',
    captionLine: 'Use Case: Exact 75% Safe Bunk Math + Cross-Device Mobile↔Laptop Sync',
    voiceScript:
      'Use case two: Calculate exact safe bunks around seventy five percent, while shared notes and your profile stay synced across mobile and laptop.',
    memeCues: [
      { id: 'bunk_ching', atSec: 9.3, sfx: 'cash_ching', popLabel: '✨ 75%+ SAFE BUNK!' },
      { id: 'bunk_bonk', atSec: 11.6, sfx: 'bonk', popLabel: '🚫 NO PROXY BRO!' },
    ],
  },
  {
    id: 'cabin_nav',
    label: '04 Cabin Nav',
    startSec: 13.5,
    endSec: 18.0,
    accentHex: '#f59e0b',
    ctaLabel: 'Launch Cabin Map →',
    ctaView: 'cabin',
    useCaseTag: '🧭 USE CASE #3 • ZERO HALLWAY CONFUSION',
    isUniqueFeature: false,
    memeSticker: '📍 DIRECTLY OUTSIDE CABIN FR',
    captionLine: 'Use Case: Find Faculty Desks Across 5 Blocks with Real Doorway Photos',
    voiceScript:
      'Use case three: Stop wandering campus blocks. Find any faculty desk across all five buildings using real doorway photos in seconds.',
    memeCues: [
      { id: 'cabin_alert', atSec: 13.8, sfx: 'alert', popLabel: '📍 CABIN LOCKED IN!' },
      { id: 'cabin_bonk', atSec: 16.3, sfx: 'bonk', popLabel: '⚡ SAVED 20 MIN WALK' },
    ],
  },
  {
    id: 'music_studio',
    label: '05 Offline Music',
    startSec: 18.0,
    endSec: 23.0,
    accentHex: '#1DB954',
    ctaLabel: 'Open Music Studio →',
    ctaView: 'playlists',
    useCaseTag: '🌟 UNIQUE USE CASE #1 • ZERO-ORIGIN SPOTIFY',
    isUniqueFeature: true,
    memeSticker: '🎧 BASEMENT NO-SIGNAL VIBING 100%',
    captionLine: 'Unique: Original Hindi/English Search, Chorus Jump & 89 Offline Songs (0 Origin Cost)',
    voiceScript:
      'Unique superpower one: Search original songs ad-free with smart Hindi and English taste mixes, and play eighty nine songs offline in zero-signal basements.',
    memeCues: [
      { id: 'music_horn', atSec: 18.35, sfx: 'airhorn', popLabel: '🔊 CHORUS PEAK DROP!' },
    ],
  },
  {
    id: 'campus_life',
    label: '06 Campus Life',
    startSec: 23.0,
    endSec: 27.8,
    accentHex: '#d946ef',
    ctaLabel: 'Explore Canteen & Market →',
    ctaView: 'canteen',
    useCaseTag: '🌟 UNIQUE USE CASE #2 • CAMPUS UNIVERSE',
    isUniqueFeature: true,
    memeSticker: '💸 ₹750 CALC • 🎴 NUISANCE DEGREE',
    captionLine: 'Unique: Canteen Menus, P2P Market, Nuisance Certificates & 4 Dynamic Sky Themes',
    voiceScript:
      'Unique campus universe: Compare hostel and college canteens, buy senior gear on the peer market, plus Nuisance Certificates and four live sky themes.',
    memeCues: [
      { id: 'life_ching', atSec: 23.3, sfx: 'cash_ching', popLabel: '💸 ₹750 SENIOR STEAL' },
      { id: 'life_boom', atSec: 25.8, sfx: 'vine_boom', popLabel: '👑 BOSS RADAR ACTIVE' },
    ],
  },
  {
    id: 'offline_speed',
    label: '07 6s Edge Cache',
    startSec: 27.8,
    endSec: 32.2,
    accentHex: '#22d3ee',
    ctaLabel: 'Open Timetable →',
    ctaView: 'timetable',
    useCaseTag: '🌟 UNIQUE USE CASE #3 • 6-SEC EDGE CDN PWA',
    isUniqueFeature: true,
    memeSticker: '🚀 FASTER THAN HOSTEL WI-FI',
    captionLine: 'Unique: Priority Shared Docs Cache Offline in ~6s via Zero-Origin Edge CDN',
    voiceScript:
      'Unique architecture: Uploaded class notes and exam PDFs cache offline in six seconds straight from Edge CDN with near-zero origin transfer.',
    memeCues: [
      { id: 'speed_ching', atSec: 28.1, sfx: 'cash_ching', popLabel: '⚡ 0 ORIGIN AUDIO' },
      { id: 'speed_alert', atSec: 30.3, sfx: 'alert', popLabel: '📴 INSTANT OFFLINE!' },
    ],
  },
  {
    id: 'finale_cta',
    label: '08 Finale CTA',
    startSec: 32.2,
    endSec: 36.0,
    accentHex: '#fbbf24',
    ctaLabel: 'Launch Live Portal →',
    ctaView: 'home',
    useCaseTag: '🏆 BUILT BY BOSS ikA • ABES CSE',
    isUniqueFeature: true,
    memeSticker: '🔥 CERTIFIED W WEBSITE • NO CAP',
    captionLine: 'Everyday Exam Saves + Unique Campus Magic — Open ki-world.vercel.app',
    voiceScript:
      "Everyday exam saves plus unforgettable campus magic. Open ikA's World right now!",
    memeCues: [
      { id: 'finale_horn', atSec: 32.5, sfx: 'airhorn', popLabel: '🏆 MISSION PASSED!' },
    ],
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

// Easing & math helpers
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const easeOutCubic = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
const easeOutBack = (x: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  const t = clamp01(x);
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};
const easeInOutCubic = (x: number) => {
  const t = clamp01(x);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | undefined,
  x: number,
  y: number,
  w: number,
  h: number,
  radius = 16,
  zoom = 1
) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.clip();
  if (img && img.complete && img.naturalWidth > 0) {
    const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight) * zoom;
    const dw = img.naturalWidth * scale;
    const dh = img.naturalHeight * scale;
    ctx.drawImage(img, x + (w - dw) * 0.5, y + (h - dh) * 0.5, dw, dh);
  } else {
    const g = ctx.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, '#1e293b');
    g.addColorStop(1, '#0f172a');
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
  }
  ctx.restore();
}

function drawGlassCard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
  borderHex: string,
  fillAlpha = 0.08
) {
  ctx.save();
  ctx.fillStyle = `rgba(12, 14, 26, ${Math.min(0.92, fillAlpha + 0.55)})`;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fill();

  const grad = ctx.createLinearGradient(x, y, x + w, y + h);
  grad.addColorStop(0, `${borderHex}66`);
  grad.addColorStop(0.5, 'rgba(255,255,255,0.22)');
  grad.addColorStop(1, `${borderHex}33`);
  ctx.strokeStyle = grad;
  ctx.lineWidth = Math.max(1.5, w * 0.004);
  ctx.stroke();
  ctx.restore();
}

function drawCenteredText(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  y: number,
  font: string,
  fill: string | CanvasGradient,
  maxWidth?: number
) {
  ctx.save();
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = fill;
  ctx.fillText(text, cx, y, maxWidth);
  ctx.restore();
}

function drawKineticHeadline(
  ctx: CanvasRenderingContext2D,
  lines: string[],
  cx: number,
  startY: number,
  fontSize: number,
  lineHeight: number,
  prog: number,
  accentHex: string,
  align: CanvasTextAlign = 'center',
  maxWidth?: number
) {
  lines.forEach((ln, idx) => {
    const p = easeOutCubic((prog - idx * 0.08) / 0.36);
    const offsetY = (1 - p) * fontSize * 0.45;
    ctx.save();
    ctx.globalAlpha *= p;
    ctx.font = `900 ${fontSize}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.shadowColor = `${accentHex}55`;
    ctx.shadowBlur = fontSize * 0.35;

    const grad = ctx.createLinearGradient(cx - 260, 0, cx + 260, 0);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.65, '#f8fafc');
    grad.addColorStop(1, accentHex);
    ctx.fillStyle = grad;
    ctx.fillText(ln, cx, startY + idx * lineHeight + offsetY, maxWidth);
    ctx.restore();
  });
}

function drawMemeAndVoiceOverlay(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  tSec: number,
  act: CommercialActSpec,
  unit: number,
  isPortrait: boolean
) {
  const padX = w * 0.045;
  ctx.save();

  // 1. TOP-LEFT USE-CASE / UNIQUE SUPERPOWER PILL
  ctx.font = `800 ${Math.round(unit * 10.5)}px ui-monospace, SFMono-Regular, monospace`;
  const tagText = act.useCaseTag;
  const tagW = Math.min(w * 0.48, ctx.measureText(tagText).width + unit * 24);
  const tagH = unit * 25;
  ctx.fillStyle = act.isUniqueFeature ? 'rgba(88, 28, 135, 0.72)' : 'rgba(15, 23, 42, 0.74)';
  ctx.strokeStyle = act.isUniqueFeature ? 'rgba(216, 180, 254, 0.65)' : `${act.accentHex}99`;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(padX, unit * 16, tagW, tagH, 999);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = act.isUniqueFeature ? '#f3e8ff' : '#e0f2fe';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(tagText, padX + unit * 12, unit * 16 + tagH * 0.5, tagW - unit * 20);

  // 2. TOP-RIGHT DYNAMIC BOUNCING MEME STAMP / ACTIVE CUE POP
  const recentCue = [...act.memeCues]
    .reverse()
    .find((c) => tSec >= c.atSec && tSec - c.atSec < 2.0);
  const memeText = recentCue ? recentCue.popLabel : act.memeSticker;
  const cueAge = recentCue ? tSec - recentCue.atSec : 0.6;
  const popScale = recentCue ? 1 + Math.max(0, 1 - cueAge / 0.35) * 0.16 : 1;

  ctx.font = `900 ${Math.round(unit * (isPortrait ? 10 : 11))}px system-ui, sans-serif`;
  const memeW = Math.min(w * 0.44, ctx.measureText(memeText).width + unit * 26);
  const memeH = unit * 27;
  const memeCx = w - padX - memeW * 0.5;
  const memeCy = unit * 16 + memeH * 0.5;

  ctx.save();
  ctx.translate(memeCx, memeCy);
  ctx.rotate(recentCue ? Math.sin(cueAge * 24) * 0.045 : -0.025);
  ctx.scale(popScale, popScale);
  ctx.fillStyle = recentCue ? 'rgba(245, 158, 11, 0.92)' : 'rgba(15, 23, 42, 0.8)';
  ctx.strokeStyle = recentCue ? '#fef08a' : 'rgba(251, 191, 36, 0.65)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(-memeW * 0.5, -memeH * 0.5, memeW, memeH, 10);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = recentCue ? '#09090b' : '#fef3c7';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  ctx.fillText(memeText, 0, 0, memeW - unit * 16);
  ctx.restore();

  // 3. VOICEOVER USE-CASE SUBTITLE BAR (CLEANLY NEXT TO BRAND PILL IN LANDSCAPE, LEAVING RIGHT CTA BREATHING ROOM)
  const voiceBarY = isPortrait ? h - unit * 82 : h - unit * 44;
  ctx.font = `700 ${Math.round(unit * (isPortrait ? 11 : 11.5))}px system-ui, sans-serif`;
  const capText = `🎙️ ${act.captionLine}`;
  const capW = isPortrait ? w - padX * 2 : w - padX * 2 - unit * 348 - unit * 185;
  const capX = isPortrait ? padX : padX + unit * 348;

  if (capW > unit * 180) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.68)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(capX, voiceBarY - unit * 16, capW, unit * 30, unit * 15);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f1f5f9';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillText(capText, capX + unit * 14, voiceBarY, capW - unit * 28);
  }

  ctx.restore();
}

function drawLowerBroadcastBar(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  tSec: number,
  act: CommercialActSpec,
  unit: number
) {
  const padX = w * 0.045;
  const barY = h - unit * 44;

  // Broadcast live corner pill
  ctx.save();
  ctx.font = `800 ${Math.round(unit * 12)}px ui-monospace, SFMono-Regular, monospace`;
  const pillLabel = `ikA'S WORLD  •  KI-WORLD.VERCEL.APP`;
  const pillW = Math.max(unit * 336, ctx.measureText(pillLabel).width + unit * 52);
  ctx.fillStyle = 'rgba(0,0,0,0.72)';
  ctx.strokeStyle = `${act.accentHex}88`;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(padX, barY - unit * 16, pillW, unit * 30, unit * 15);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = act.accentHex;
  ctx.beginPath();
  ctx.arc(padX + unit * 16, barY - unit * 1, unit * 5 * (0.85 + Math.sin(tSec * 8) * 0.2), 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f8fafc';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(pillLabel, padX + unit * 28, barY);

  // Thin full-width broadcast progress bar along bottom edge
  const totalFrac = clamp01(tSec / COMMERCIAL_TOTAL_SEC);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(0, h - 5, w, 5);
  const g = ctx.createLinearGradient(0, 0, w, 0);
  g.addColorStop(0, '#f43f5e');
  g.addColorStop(0.35, '#38bdf8');
  g.addColorStop(0.68, '#1DB954');
  g.addColorStop(1, '#fbbf24');
  ctx.fillStyle = g;
  ctx.fillRect(0, h - 5, w * totalFrac, 5);
  ctx.restore();
}

function getCurrentAct(tSec: number): CommercialActSpec {
  return (
    COMMERCIAL_ACTS.find((a) => tSec >= a.startSec && tSec < a.endSec) ||
    COMMERCIAL_ACTS[COMMERCIAL_ACTS.length - 1]
  );
}

/**
 * Renders an exact frame (0..32s) of the Broadcast TV Commercial at any target canvas resolution
 * and aspect ratio (`16:9` TV/YouTube, `9:16` Shorts/Reels, `1:1` Square).
 */
export function renderCommercialFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  tSec: number,
  data: CommercialLiveData,
  images: CommercialImageMap
): void {
  const safeT = ((tSec % COMMERCIAL_TOTAL_SEC) + COMMERCIAL_TOTAL_SEC) % COMMERCIAL_TOTAL_SEC;
  const act = getCurrentAct(safeT);
  const actDur = Math.max(0.5, act.endSec - act.startSec);
  const actLocal = clamp01((safeT - act.startSec) / actDur);
  const isPortrait = h > w * 1.15;
  const unit = Math.min(w, h) / (isPortrait ? 540 : 620);

  // 1. CINEMATIC VOLUMETRIC SPACE / STUDIO BACKGROUND
  ctx.clearRect(0, 0, w, h);
  const bg = ctx.createRadialGradient(
    w * (0.5 + Math.sin(safeT * 0.6) * 0.14),
    h * (0.35 + Math.cos(safeT * 0.45) * 0.1),
    unit * 20,
    w * 0.5,
    h * 0.5,
    Math.max(w, h) * 0.9
  );
  bg.addColorStop(0, `${act.accentHex}38`);
  bg.addColorStop(0.45, '#090716');
  bg.addColorStop(1, '#020206');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle moving broadcast perspective grid on lower third
  ctx.save();
  ctx.strokeStyle = `${act.accentHex}1e`;
  ctx.lineWidth = 1;
  const horizonY = h * 0.62;
  const gridShift = (safeT * 36) % 48;
  for (let i = -8; i <= 8; i++) {
    ctx.beginPath();
    ctx.moveTo(w * 0.5 + i * w * 0.045, horizonY);
    ctx.lineTo(w * 0.5 + i * w * 0.22, h);
    ctx.stroke();
  }
  for (let r = 0; r < 8; r++) {
    const ry = horizonY + Math.pow((r * 48 + gridShift) / 384, 1.75) * (h - horizonY);
    ctx.beginPath();
    ctx.moveTo(0, ry);
    ctx.lineTo(w, ry);
    ctx.stroke();
  }
  ctx.restore();

  // 3D Starfield & lens bokeh particles
  ctx.save();
  for (let i = 0; i < 64; i++) {
    const px = ((Math.sin(i * 19.3 + safeT * (0.18 + (i % 4) * 0.06)) * 0.5 + 0.5) * w);
    const py = (((i * 97 - safeT * (28 + (i % 5) * 14)) % h) + h) % h;
    const rad = unit * (1.1 + (i % 4) * 0.9);
    ctx.fillStyle = i % 3 === 0 ? `${act.accentHex}aa` : 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.arc(px, py, rad, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // White/accent optical flash sweep right on major scene cut transitions
  const cutFlash = actLocal < 0.09 ? (1 - actLocal / 0.09) * 0.28 : 0;

  // =========================================================================
  // ACT 1: COLD OPEN + 3D ORBITING RING -> BRAND REVEAL (0.0s .. 3.5s)
  // =========================================================================
  if (act.id === 'intro') {
    const phaseHook = clamp01(safeT / 1.45);
    const phaseLogo = clamp01((safeT - 1.45) / 1.65);

    if (safeT < 1.55) {
      // High-impact hook teaser ("COLLEGE PORTALS USED TO BE BORING.")
      const alphaOut = safeT > 1.25 ? 1 - (safeT - 1.25) / 0.3 : 1;
      ctx.save();
      ctx.globalAlpha = alphaOut;
      drawCenteredText(
        ctx,
        'COLLEGE LIFE HAS TOO MANY TABS.',
        w * 0.5,
        h * 0.41,
        `900 ${Math.round(unit * (isPortrait ? 34 : 46))}px system-ui, sans-serif`,
        '#e2e8f0',
        w * 0.88
      );
      const scaleSub = easeOutBack((phaseHook - 0.35) / 0.45);
      ctx.globalAlpha *= clamp01((phaseHook - 0.35) / 0.25);
      drawCenteredText(
        ctx,
        'NOTES • TIMETABLE • CABINS • MUSIC • AI',
        w * 0.5,
        h * 0.49 + (1 - scaleSub) * 14,
        `800 ${Math.round(unit * (isPortrait ? 19 : 24))}px ui-monospace, monospace`,
        '#fb7185',
        w * 0.88
      );
      ctx.restore();
    } else {
      // Explosive sonic ring + 3D orbiting rings + Crest + Title
      const ringR = unit * (40 + easeOutCubic(phaseLogo) * 320);
      ctx.save();
      ctx.strokeStyle = `rgba(244, 63, 94, ${Math.max(0, (1 - phaseLogo) * 0.9)})`;
      ctx.lineWidth = unit * 6;
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.43, ringR, 0, Math.PI * 2);
      ctx.stroke();

      // Rotating orbital wireframe halo
      const haloR = unit * (isPortrait ? 115 : 138);
      for (let orb = 0; orb < 3; orb++) {
        ctx.save();
        ctx.translate(w * 0.5, h * 0.39);
        ctx.rotate(safeT * (0.7 + orb * 0.45) + orb * 1.05);
        ctx.scale(1, 0.36);
        ctx.strokeStyle = orb === 0 ? 'rgba(244,63,94,0.55)' : orb === 1 ? 'rgba(251,191,36,0.45)' : 'rgba(56,189,248,0.4)';
        ctx.lineWidth = unit * 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, haloR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      const crestSize = unit * 88 * easeOutBack(phaseLogo * 1.25);
      if (images.icon) {
        drawCoverImage(ctx, images.icon, w * 0.5 - crestSize * 0.5, h * 0.39 - crestSize * 0.5, crestSize, crestSize, crestSize * 0.24);
      }

      drawKineticHeadline(
        ctx,
        ["MEET ikA's WORLD"],
        w * 0.5,
        h * 0.56,
        Math.round(unit * (isPortrait ? 44 : 64)),
        unit * 68,
        phaseLogo,
        '#fb7185',
        'center',
        w * 0.9
      );

      ctx.globalAlpha = easeOutCubic((phaseLogo - 0.25) / 0.5);
      drawCenteredText(
        ctx,
        `${data.totalStudents} ABES CSE STUDENTS  •  1 SUPER PORTAL  •  ZERO ADS`,
        w * 0.5,
        h * 0.65,
        `800 ${Math.round(unit * (isPortrait ? 16 : 21))}px ui-monospace, monospace`,
        '#fde68a',
        w * 0.9
      );
      ctx.restore();
    }
  }

  // =========================================================================
  // ACT 2: GEMINI AI PHOTO SOLVER + 10 SOLVED PAPERS FAN-OUT (3.5s .. 8.0s)
  // =========================================================================
  else if (act.id === 'ai_papers') {
    const p = easeOutCubic(actLocal);
    const padX = w * 0.06;

    drawKineticHeadline(
      ctx,
      isPortrait ? ['10 END-TERM PYQs +', 'SOLVED KEYS + AI'] : ['END-TERM PYQs + SOLVED KEYS + AI'],
      isPortrait ? w * 0.5 : padX,
      h * (isPortrait ? 0.13 : 0.16),
      Math.round(unit * (isPortrait ? 32 : 40)),
      unit * 40,
      actLocal * 1.4,
      '#38bdf8',
      isPortrait ? 'center' : 'left',
      w * 0.88
    );

    ctx.save();
    ctx.font = `600 ${Math.round(unit * (isPortrait ? 15.5 : 18.5))}px system-ui, sans-serif`;
    ctx.textAlign = isPortrait ? 'center' : 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText(
      'Last-year End-Term PDFs, MT-1/2 keys & snap-photo AI solver inside chat.',
      isPortrait ? w * 0.5 : padX,
      h * (isPortrait ? 0.23 : 0.24),
      w * 0.88
    );
    ctx.restore();

    // Floating fanned Solved Papers using REAL sem1 solved paper images
    const paperImgs: Array<{ img: HTMLImageElement | undefined; label: string }> = [
      { img: images.paperMaths, label: 'MATHS END-TERM' },
      { img: images.paperDs, label: 'C++ PYQ PACK' },
      { img: images.paperAi, label: 'AI / PYTHON KEY' },
    ];
    const cardW = unit * (isPortrait ? 175 : 205);
    const cardH = cardW * 1.24;
    const fanBaseX = isPortrait ? w * 0.5 : w * 0.7;
    const fanBaseY = h * (isPortrait ? 0.47 : 0.55);

    paperImgs.forEach((item, idx) => {
      const cardPop = easeOutCubic((actLocal - idx * 0.04) / 0.18);
      const fanOffset = (idx - 1) * (unit * (isPortrait ? 85 : 108)) * cardPop;
      const rot = (idx - 1) * 0.13 * cardPop + Math.sin(safeT * 1.5 + idx) * 0.025;
      ctx.save();
      ctx.translate(fanBaseX + fanOffset, fanBaseY + Math.abs(idx - 1) * unit * 14);
      ctx.rotate(rot);
      ctx.globalAlpha = cardPop;
      drawGlassCard(ctx, -cardW * 0.5, -cardH * 0.5, cardW, cardH, 18, '#38bdf8', 0.35);
      drawCoverImage(ctx, item.img, -cardW * 0.46, -cardH * 0.46, cardW * 0.92, cardH * 0.76, 12, 1.05 + actLocal * 0.06);
      drawCenteredText(
        ctx,
        `✓ ${item.label} KEY`,
        0,
        cardH * 0.39,
        `800 ${Math.round(unit * 14)}px ui-monospace, monospace`,
        '#7dd3fc',
        cardW * 0.9
      );
      ctx.restore();
    });

    // Live Typing Gemini Hinglish Chat Device Overlay
    const chatW = w * (isPortrait ? 0.86 : 0.4);
    const chatH = unit * (isPortrait ? 128 : 195);
    const chatX = isPortrait ? w * 0.07 : padX;
    const chatY = h * (isPortrait ? 0.69 : 0.37) + (1 - p) * 28;
    ctx.save();
    ctx.globalAlpha = p;
    drawGlassCard(ctx, chatX, chatY, chatW, chatH, 22, '#38bdf8', 0.4);
    const bubbleText = '🤖 "Solve Kirchhoff law numerical & explain in Hinglish!"';
    const typedLen = Math.floor(clamp01((actLocal - 0.12) / 0.45) * bubbleText.length);
    ctx.font = `700 ${Math.round(unit * 16)}px system-ui, sans-serif`;
    ctx.fillStyle = '#38bdf8';
    ctx.fillText('LIVE GEMINI AI SOLVER', chatX + unit * 22, chatY + unit * 34);
    ctx.font = `600 ${Math.round(unit * (isPortrait ? 15 : 17))}px system-ui, sans-serif`;
    ctx.fillStyle = '#ffffff';
    ctx.fillText(bubbleText.slice(0, typedLen) + (Math.floor(safeT * 4) % 2 ? '▌' : ''), chatX + unit * 22, chatY + unit * 68, chatW - unit * 44);
    if (actLocal > 0.45) {
      ctx.fillStyle = '#34d399';
      ctx.font = `700 ${Math.round(unit * 15)}px system-ui, sans-serif`;
      ctx.fillText('✓ Solved with clean step-by-step formulas & viva prep!', chatX + unit * 22, chatY + unit * 106, chatW - unit * 44);
    }
    ctx.restore();
  }

  // =========================================================================
  // ACT 3: SAFE BUNK, LIVE RADAR, FACULTY & SHARED FILES (8.0s .. 12.0s)
  // =========================================================================
  else if (act.id === 'radar_bunk') {
    const p = easeOutCubic(actLocal);
    drawKineticHeadline(
      ctx,
      ['BUNK SMART. TRACE EVERY CLASS.'],
      w * 0.5,
      h * 0.13,
      Math.round(unit * (isPortrait ? 32 : 44)),
      unit * 42,
      actLocal * 1.4,
      '#34d399',
      'center',
      w * 0.9
    );

    // Animated Circular Safe-Bunk Attendance Arc (sweeps 64% -> 81%)
    const gaugeCx = isPortrait ? w * 0.5 : w * 0.28;
    const gaugeCy = h * (isPortrait ? 0.37 : 0.49);
    const gaugeR = unit * (isPortrait ? 84 : 108);
    const pctVal = 64 + Math.round(easeInOutCubic(actLocal * 1.2) * 17);

    ctx.save();
    drawGlassCard(ctx, gaugeCx - gaugeR * 1.45, gaugeCy - gaugeR * 1.32, gaugeR * 2.9, gaugeR * 2.65, 24, '#34d399', 0.3);
    ctx.lineWidth = unit * 15;
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.beginPath();
    ctx.arc(gaugeCx, gaugeCy, gaugeR, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineCap = 'round';
    ctx.strokeStyle = pctVal >= 75 ? '#34d399' : '#fbbf24';
    ctx.beginPath();
    ctx.arc(gaugeCx, gaugeCy, gaugeR, -Math.PI * 0.5, -Math.PI * 0.5 + (Math.PI * 2 * pctVal) / 100);
    ctx.stroke();

    drawCenteredText(ctx, `${pctVal}%`, gaugeCx, gaugeCy - unit * 6, `900 ${Math.round(unit * 40)}px system-ui, sans-serif`, '#ffffff');
    drawCenteredText(ctx, 'SAFE BUNK + SGPA', gaugeCx, gaugeCy + unit * 28, `800 ${Math.round(unit * 13)}px ui-monospace, monospace`, '#6ee7b7');
    drawCenteredText(ctx, `🟢 ${data.liveClassText}`, gaugeCx, gaugeCy + gaugeR * 1.15, `700 ${Math.round(unit * 13)}px system-ui, sans-serif`, '#d1fae5', gaugeR * 2.6);
    ctx.restore();

    // Right side: Faculty Portrait Carousel + Priority Shared Files Card
    const rightX = isPortrait ? w * 0.08 : w * 0.51;
    const rightY = isPortrait ? h * 0.58 : h * 0.27;
    const rightW = isPortrait ? w * 0.84 : w * 0.42;
    const rightH = unit * (isPortrait ? 205 : 265);

    ctx.save();
    ctx.globalAlpha = p;
    drawGlassCard(ctx, rightX, rightY, rightW, rightH, 24, '#34d399', 0.3);
    ctx.font = `800 ${Math.round(unit * 17)}px ui-monospace, monospace`;
    ctx.fillStyle = '#6ee7b7';
    ctx.fillText('7 FACULTY DOSSIERS + SHARED VAULT', rightX + unit * 24, rightY + unit * 36);

    const portraits = [images.facPrerna, images.facDivyanshi, images.facVimal, images.facRahul, images.facShailja];
    const pSize = unit * (isPortrait ? 52 : 66);
    portraits.forEach((pImg, i) => {
      const px = rightX + unit * 24 + i * (pSize + unit * 10);
      const py = rightY + unit * 62 + Math.sin(safeT * 4 + i) * 4;
      drawCoverImage(ctx, pImg, px, py, pSize, pSize, pSize * 0.5, 1.05);
    });

    const docsShown = Math.max(data.offlineDocsCount, 35);
    ctx.font = `700 ${Math.round(unit * 18)}px system-ui, sans-serif`;
    ctx.fillStyle = '#ffffff';
    ctx.fillText(`📂 ${data.sharedFilesCount > 0 ? data.sharedFilesCount : docsShown}+ Priority-Cached Shared Files`, rightX + unit * 24, rightY + unit * (isPortrait ? 148 : 175), rightW - unit * 48);
    ctx.font = `500 ${Math.round(unit * 15)}px system-ui, sans-serif`;
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText('Uploads sync across mobile & laptop and open instantly offline.', rightX + unit * 24, rightY + unit * (isPortrait ? 178 : 210), rightW - unit * 48);
    ctx.restore();
  }

  // =========================================================================
  // ACT 4: 5-BLOCK & REAL-PHOTO CABIN NAVIGATOR (12.0s .. 16.5s)
  // =========================================================================
  else if (act.id === 'cabin_nav') {
    const p = easeOutCubic(actLocal);
    drawKineticHeadline(
      ctx,
      ['5-BLOCK CAMPUS &', 'REAL-PHOTO CABIN NAVIGATOR'],
      w * 0.5,
      h * 0.11,
      Math.round(unit * (isPortrait ? 30 : 40)),
      unit * 38,
      actLocal * 1.4,
      '#f59e0b',
      'center',
      w * 0.9
    );

    // Interactive 5-Block Campus Blueprint Layout
    const mapCx = isPortrait ? w * 0.5 : w * 0.31;
    const mapCy = h * (isPortrait ? 0.38 : 0.53);
    const mapW = isPortrait ? w * 0.86 : w * 0.44;
    const mapH = unit * (isPortrait ? 180 : 250);
    drawGlassCard(ctx, mapCx - mapW * 0.5, mapCy - mapH * 0.5, mapW, mapH, 22, '#f59e0b', 0.28);

    const blocks = [
      { name: 'ARYABHATTA', rx: -0.22, ry: -0.24, active: Math.floor(safeT * 2) % 3 === 0 },
      { name: 'BHABHA', rx: 0.22, ry: -0.24, active: false },
      { name: 'RAMAN', rx: -0.32, ry: 0.18, active: false },
      { name: 'KALPANA CHAWLA', rx: 0, ry: 0.18, active: Math.floor(safeT * 2) % 3 === 1 },
      { name: 'RAMANUJAN', rx: 0.32, ry: 0.18, active: Math.floor(safeT * 2) % 3 === 2 },
    ];

    // Glowing GPS route paths connecting blocks
    ctx.save();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = unit * 2.5;
    ctx.setLineDash([8, 6]);
    ctx.lineDashOffset = -safeT * 40;
    ctx.beginPath();
    ctx.moveTo(mapCx - mapW * 0.22, mapCy - mapH * 0.24);
    ctx.lineTo(mapCx, mapCy + mapH * 0.18);
    ctx.lineTo(mapCx + mapW * 0.32, mapCy + mapH * 0.18);
    ctx.stroke();
    ctx.restore();

    blocks.forEach((b) => {
      const bx = mapCx + b.rx * mapW;
      const by = mapCy + b.ry * mapH;
      const bw = unit * (isPortrait ? 108 : 132);
      const bh = unit * 42;
      drawGlassCard(ctx, bx - bw * 0.5, by - bh * 0.5, bw, bh, 12, b.active ? '#fde047' : '#f59e0b', b.active ? 0.55 : 0.15);
      drawCenteredText(
        ctx,
        b.active ? `📍 ${b.name}` : b.name,
        bx,
        by,
        `800 ${Math.round(unit * (isPortrait ? 10.5 : 12))}px ui-monospace, monospace`,
        b.active ? '#fef08a' : '#f8fafc',
        bw - 8
      );
    });

    // Real Cabin Photos Showcase (Polaroids floating with depth!)
    const cabinShots = [
      { img: images.cabinPrerna, title: 'Dr. Prerana • Aryabhatta 3F' },
      { img: images.cabinShreya, title: 'Shreya Sahini (WebD) • KC GF' },
      { img: images.cabinRahul, title: 'Rahul Sir • Aryabhatta 1F' },
    ];
    const shotW = unit * (isPortrait ? 142 : 168);
    const shotH = shotW * 0.85;
    const baseShotX = isPortrait ? w * 0.5 : w * 0.74;
    const baseShotY = h * (isPortrait ? 0.69 : 0.53);

    cabinShots.forEach((shot, i) => {
      const offX = isPortrait ? (i - 1) * (shotW * 0.88) : ((i % 2) - 0.5) * (shotW * 0.92);
      const offY = isPortrait ? Math.abs(i - 1) * 14 : (i - 1) * (shotH * 0.62);
      const sway = Math.sin(safeT * 2 + i) * 6;
      const sx = baseShotX + offX - shotW * 0.5;
      const sy = baseShotY + offY - shotH * 0.5 + sway;
      ctx.save();
      ctx.globalAlpha = easeOutCubic((actLocal - i * 0.04) / 0.16);
      drawGlassCard(ctx, sx, sy, shotW, shotH + unit * 24, 14, '#fbbf24', 0.45);
      drawCoverImage(ctx, shot.img, sx + 6, sy + 6, shotW - 12, shotH - 8, 10, 1.04);
      drawCenteredText(
        ctx,
        shot.title,
        sx + shotW * 0.5,
        sy + shotH + unit * 9,
        `700 ${Math.round(unit * 11)}px system-ui, sans-serif`,
        '#fef3c7',
        shotW - 12
      );
      ctx.restore();
    });
  }

  // =========================================================================
  // ACT 5: SPOTIFY-STYLE GLOBAL HINDI + ENGLISH MUSIC STUDIO (16.5s .. 21.5s)
  // =========================================================================
  else if (act.id === 'music_studio') {
    const p = easeOutCubic(actLocal);
    drawKineticHeadline(
      ctx,
      ['SPOTIFY-STYLE GLOBAL MUSIC', 'ZERO ADS • OFFLINE READY'],
      w * 0.5,
      h * 0.12,
      Math.round(unit * (isPortrait ? 31 : 44)),
      unit * 42,
      actLocal * 1.4,
      '#1DB954',
      'center',
      w * 0.9
    );

    // 32-Band Spectrum Equalizer bouncing with tempo (124 BPM = ~2.067 Hz)
    const bars = 32;
    const eqW = w * 0.86;
    const eqBaseY = h * (isPortrait ? 0.48 : 0.6);
    const barW = eqW / bars - 4;
    ctx.save();
    for (let b = 0; b < bars; b++) {
      const beatWave = Math.abs(Math.sin(safeT * 6.5 + b * 0.38)) * Math.cos(b * 0.19 - safeT * 3.1);
      const barH = Math.max(unit * 14, Math.abs(beatWave) * unit * (isPortrait ? 120 : 165));
      const bx = w * 0.07 + b * (eqW / bars);
      const gBar = ctx.createLinearGradient(0, eqBaseY - barH, 0, eqBaseY);
      gBar.addColorStop(0, '#22d3ee');
      gBar.addColorStop(0.55, '#1DB954');
      gBar.addColorStop(1, '#065f46');
      ctx.fillStyle = gBar;
      ctx.beginPath();
      ctx.roundRect(bx, eqBaseY - barH, Math.max(3, barW), barH, 4);
      ctx.fill();
    }
    ctx.restore();

    // Music Feature Pills Grid
    const pills = [
      { icon: '🎤', t: 'Original Singer #1 Search', s: 'Pawan Singh & classics first + Coke Studio' },
      { icon: '🌍', t: 'World Hindi + English Taste', s: 'Custom personalized mix from any song' },
      { icon: '🔥', t: `${data.offlineSongsCount}/${data.catalogSongsCount} Songs Cached`, s: 'Peak chorus jump + unlimited playlists' },
    ];
    pills.forEach((pl, idx) => {
      const pw = isPortrait ? w * 0.86 : w * 0.275;
      const ph = unit * (isPortrait ? 78 : 112);
      const px = isPortrait ? w * 0.07 : w * 0.065 + idx * (pw + w * 0.022);
      const py = isPortrait ? h * 0.54 + idx * (ph + unit * 12) : h * 0.66;
      ctx.save();
      ctx.globalAlpha = easeOutCubic((actLocal - idx * 0.04) / 0.16);
      drawGlassCard(ctx, px, py, pw, ph, 18, '#1DB954', 0.42);
      ctx.font = `800 ${Math.round(unit * (isPortrait ? 17 : 18))}px system-ui, sans-serif`;
      ctx.fillStyle = '#ffffff';
      ctx.fillText(`${pl.icon}  ${pl.t}`, px + unit * 16, py + unit * (isPortrait ? 30 : 40), pw - unit * 30);
      ctx.font = `500 ${Math.round(unit * (isPortrait ? 13.5 : 14.5))}px system-ui, sans-serif`;
      ctx.fillStyle = '#a7f3d0';
      ctx.fillText(pl.s, px + unit * 16, py + unit * (isPortrait ? 56 : 74), pw - unit * 30);
      ctx.restore();
    });
  }

  // =========================================================================
  // ACT 6: CANTEEN, PLACEMENTS, MARKETPLACE, THEMES & MORE (21.5s .. 25.5s)
  // =========================================================================
  else if (act.id === 'campus_life') {
    const p = easeOutCubic(actLocal);
    drawKineticHeadline(
      ctx,
      ['CANTEEN • P2P MARKET •', 'PLACEMENTS • 4 SKY THEMES'],
      w * 0.5,
      h * 0.12,
      Math.round(unit * (isPortrait ? 30 : 41)),
      unit * 38,
      actLocal * 1.4,
      '#d946ef',
      'center',
      w * 0.9
    );

    // Dual real canteen board photos + Feature Cards
    const cW = unit * (isPortrait ? 185 : 220);
    const cH = unit * (isPortrait ? 128 : 155);
    const leftCx = isPortrait ? w * 0.3 : w * 0.24;
    const rightCx = isPortrait ? w * 0.7 : w * 0.76;
    const cyPhoto = h * (isPortrait ? 0.36 : 0.44);

    ctx.save();
    ctx.globalAlpha = p;
    drawGlassCard(ctx, leftCx - cW * 0.5, cyPhoto - cH * 0.5, cW, cH + 26, 16, '#d946ef', 0.38);
    drawCoverImage(ctx, images.canteenTea, leftCx - cW * 0.46, cyPhoto - cH * 0.46, cW * 0.92, cH * 0.88, 12, 1.08);
    drawCenteredText(ctx, "Tea Men's Cafe Live Menu", leftCx, cyPhoto + cH * 0.5 + 10, `700 ${Math.round(unit * 12)}px system-ui, sans-serif`, '#f5d0fe', cW);

    drawGlassCard(ctx, rightCx - cW * 0.5, cyPhoto - cH * 0.5, cW, cH + 26, 16, '#f472b6', 0.38);
    drawCoverImage(ctx, images.canteenHostel, rightCx - cW * 0.46, cyPhoto - cH * 0.46, cW * 0.92, cH * 0.88, 12, 1.08);
    drawCenteredText(ctx, 'Hostel Canteen & Treats', rightCx, cyPhoto + cH * 0.5 + 10, `700 ${Math.round(unit * 12)}px system-ui, sans-serif`, '#f5d0fe', cW);
    ctx.restore();

    const extras = [
      '🎯 Placements & Packages',
      '🛒 Senior P2P Market',
      '🎴 ikA Card + Nuisance Degree',
      '⛩️ Live Wish & Request Box',
    ];
    extras.forEach((txt, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const bxW = isPortrait ? w * 0.42 : w * 0.42;
      const bxH = unit * 60;
      const bxX = w * 0.065 + col * (bxW + w * 0.03);
      const bxY = h * (isPortrait ? 0.56 : 0.64) + row * (bxH + unit * 12);
      drawGlassCard(ctx, bxX, bxY, bxW, bxH, 16, i % 2 === 0 ? '#d946ef' : '#fb7185', 0.34);
      drawCenteredText(ctx, txt, bxX + bxW * 0.5, bxY + bxH * 0.5, `800 ${Math.round(unit * (isPortrait ? 13 : 16))}px system-ui, sans-serif`, '#ffffff', bxW - 14);
    });
  }

  // =========================================================================
  // ACT 7: APPLE-STYLE TRUE OFFLINE PWA TELEMETRY PROOF (25.5s .. 29.0s)
  // =========================================================================
  else if (act.id === 'offline_speed') {
    const p = easeOutCubic(actLocal);
    drawKineticHeadline(
      ctx,
      ['NO WI-FI? NO PROBLEM.', 'FULL OFFLINE PWA READY.'],
      w * 0.5,
      h * 0.16,
      Math.round(unit * (isPortrait ? 34 : 48)),
      unit * 48,
      actLocal * 1.4,
      '#22d3ee',
      'center',
      w * 0.9
    );

    const metrics = [
      { num: '~6 SEC', title: 'ALL PDFs, PAPERS & UPLOADS', desc: '35+ core files & shared class notes cached Priority #1', col: '#22d3ee' },
      { num: `~22 SEC`, title: `ALL ${data.catalogSongsCount} SONGS CACHED OFFLINE`, desc: 'Mobile + Laptop cross-device profile & playlists always in sync', col: '#34d399' },
    ];
    metrics.forEach((m, i) => {
      const mw = isPortrait ? w * 0.86 : w * 0.42;
      const mh = unit * (isPortrait ? 175 : 225);
      const mx = isPortrait ? w * 0.07 : w * 0.065 + i * (mw + w * 0.03);
      const my = isPortrait ? h * 0.34 + i * (mh + unit * 16) : h * 0.36;
      ctx.save();
      ctx.globalAlpha = easeOutCubic((actLocal - i * 0.05) / 0.18);
      drawGlassCard(ctx, mx, my, mw, mh, 24, m.col, 0.35);
      drawCenteredText(ctx, m.num, mx + mw * 0.5, my + unit * 58, `900 ${Math.round(unit * (isPortrait ? 48 : 58))}px system-ui, sans-serif`, m.col);
      drawCenteredText(ctx, m.title, mx + mw * 0.5, my + unit * (isPortrait ? 108 : 122), `800 ${Math.round(unit * 15)}px ui-monospace, monospace`, '#ffffff', mw - 24);
      drawCenteredText(ctx, m.desc, mx + mw * 0.5, my + unit * (isPortrait ? 142 : 162), `500 ${Math.round(unit * 13.5)}px system-ui, sans-serif`, '#cbd5e1', mw - 28);
      ctx.restore();
    });
  }

  // =========================================================================
  // ACT 8: GRAND FINALE & BROADCAST URL CALL TO ACTION (29.0s .. 32.0s)
  // =========================================================================
  else {
    const p = easeOutCubic(actLocal);
    // Faint framed squad tribute in backdrop
    ctx.save();
    ctx.globalAlpha = p * 0.24;
    drawCoverImage(ctx, images.squad, w * 0.08, h * 0.1, w * 0.84, h * 0.72, 28, 1 + actLocal * 0.05);
    ctx.restore();

    drawKineticHeadline(
      ctx,
      ["ONE PORTAL. ZERO LIMITS.", "ikA's WORLD"],
      w * 0.5,
      h * 0.34,
      Math.round(unit * (isPortrait ? 38 : 58)),
      unit * (isPortrait ? 52 : 68),
      actLocal * 1.6,
      '#fbbf24',
      'center',
      w * 0.9
    );

    const pillW = unit * (isPortrait ? 350 : 480);
    const pillH = unit * 64;
    const pillX = w * 0.5 - pillW * 0.5;
    const pillY = h * 0.58;
    ctx.save();
    ctx.globalAlpha = easeOutBack((actLocal - 0.15) / 0.45);
    const gBtn = ctx.createLinearGradient(pillX, pillY, pillX + pillW, pillY);
    gBtn.addColorStop(0, '#f43f5e');
    gBtn.addColorStop(0.5, '#f59e0b');
    gBtn.addColorStop(1, '#10b981');
    ctx.fillStyle = gBtn;
    ctx.beginPath();
    ctx.roundRect(pillX, pillY, pillW, pillH, 999);
    ctx.fill();

    drawCenteredText(
      ctx,
      'OPEN NOW  •  ki-world.vercel.app',
      w * 0.5,
      pillY + pillH * 0.5,
      `900 ${Math.round(unit * (isPortrait ? 19 : 24))}px ui-monospace, monospace`,
      '#050507',
      pillW - 24
    );

    drawCenteredText(
      ctx,
      `BUILT BY BOSS ikA  •  READY FOR ${data.userName.split(' ')[0].toUpperCase()} & ALL ${data.totalStudents} CLASSMATES`,
      w * 0.5,
      h * 0.74,
      `700 ${Math.round(unit * (isPortrait ? 12.5 : 16))}px ui-monospace, monospace`,
      '#fde68a',
      w * 0.9
    );
    ctx.restore();
  }

  // Cut transition lens flash
  if (cutFlash > 0.005) {
    ctx.save();
    ctx.fillStyle = `rgba(255,255,255,${cutFlash})`;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  drawLowerBroadcastBar(ctx, w, h, safeT, act, unit);
  drawMemeAndVoiceOverlay(ctx, w, h, safeT, act, unit, isPortrait);
}

/**
 * Dynamic Commercial Soundtrack + Direct-CDN Website Song Mixer + Meme SFX Synthesizer.
 * Plays either a real upbeat Hindi/English song streamed directly from JioSaavn CDN (0 Origin bytes)
 * or fallback 124 BPM synth, layered with synthesized Web Audio Meme SFX into speakers & MediaStream.
 */
export class CommercialSoundtrackEngine {
  private ctx: AudioContext;
  private masterGain: GainNode;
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
  private memeSfxEnabled = true;
  private songEl: HTMLAudioElement | null = null;
  private songReady = false;

  constructor(getTimeSec: () => number, captureAudioStream = false) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.42;

    this.musicDuckGain = this.ctx.createGain();
    this.musicDuckGain.gain.value = 1;
    this.musicDuckGain.connect(this.masterGain);

    this.synthMixGain = this.ctx.createGain();
    this.synthMixGain.gain.value = 0.52;
    this.synthMixGain.connect(this.musicDuckGain);

    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = 0.85;
    this.sfxGain.connect(this.masterGain);

    this.masterGain.connect(this.ctx.destination);
    if (captureAudioStream && typeof this.ctx.createMediaStreamDestination === 'function') {
      this.streamDest = this.ctx.createMediaStreamDestination();
      this.masterGain.connect(this.streamDest);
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

  public setMemeSfxEnabled(enabled: boolean) {
    this.memeSfxEnabled = enabled;
  }

  public setVoiceDucking(speaking: boolean) {
    this.musicDuckGain.gain.setTargetAtTime(speaking ? 0.38 : 1.0, this.ctx.currentTime, 0.09);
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
      this.synthMixGain.gain.setTargetAtTime(0.52, this.ctx.currentTime, 0.08);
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
      songGain.gain.value = 0.68;
      node.connect(songGain);
      songGain.connect(this.musicDuckGain);
      el.addEventListener(
        'canplay',
        () => {
          if (this.songEl !== el) return;
          this.songReady = true;
          this.synthMixGain.gain.setTargetAtTime(0.14, this.ctx.currentTime, 0.15);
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
      this.synthMixGain.gain.setTargetAtTime(0.52, this.ctx.currentTime, 0.08);
    }
  }

  public triggerMemeSfx(sfx: MemeSfxId) {
    if (!this.memeSfxEnabled || this.ctx.state === 'closed') return;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    const now = this.ctx.currentTime;

    if (sfx === 'vine_boom') {
      // Deep punchy cinema sub-drop
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(118, now);
      osc.frequency.exponentialRampToValueAtTime(34, now + 0.36);
      g.gain.setValueAtTime(0.95, now);
      g.gain.exponentialRampToValueAtTime(0.002, now + 0.55);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.58);
      return;
    }

    if (sfx === 'record_scratch') {
      // Vinyl rewind pitch chirp + white noise scratch
      const len = Math.floor(this.ctx.sampleRate * 0.24);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1600, now);
      bp.frequency.exponentialRampToValueAtTime(420, now + 0.12);
      bp.frequency.exponentialRampToValueAtTime(2200, now + 0.22);
      bp.Q.value = 3.5;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.55, now);
      g.gain.exponentialRampToValueAtTime(0.005, now + 0.24);
      src.connect(bp);
      bp.connect(g);
      g.connect(this.sfxGain);
      src.start(now);
      return;
    }

    if (sfx === 'alert') {
      // Crisp MGS / Radar (!) two-note chime
      [987.77, 1396.91].forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        const st = now + idx * 0.085;
        osc.frequency.setValueAtTime(freq, st);
        g.gain.setValueAtTime(0.45, st);
        g.gain.exponentialRampToValueAtTime(0.002, st + 0.18);
        osc.connect(g);
        g.connect(this.sfxGain);
        osc.start(st);
        osc.stop(st + 0.2);
      });
      return;
    }

    if (sfx === 'cash_ching') {
      // Bright coin shimmer chord
      [1567.98, 2093.0, 2637.02].forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        const st = now + idx * 0.045;
        osc.frequency.setValueAtTime(freq, st);
        g.gain.setValueAtTime(0.28, st);
        g.gain.exponentialRampToValueAtTime(0.002, st + 0.34);
        osc.connect(g);
        g.connect(this.sfxGain);
        osc.start(st);
        osc.stop(st + 0.36);
      });
      return;
    }

    if (sfx === 'bonk') {
      // Comic hollow wooden bonk
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(480, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.13);
      g.gain.setValueAtTime(0.68, now);
      g.gain.exponentialRampToValueAtTime(0.002, now + 0.16);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.18);
      return;
    }

    // 'airhorn': Hype broadcast brass chord blast
    [349.23, 440.0, 523.25].forEach((freq) => {
      const osc = this.ctx.createOscillator();
      const flt = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq * 0.96, now);
      osc.frequency.exponentialRampToValueAtTime(freq, now + 0.04);
      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(2400, now);
      g.gain.setValueAtTime(0.22, now);
      g.gain.exponentialRampToValueAtTime(0.002, now + 0.38);
      osc.connect(flt);
      flt.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.4);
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
    const eighthSec = 60 / 124 / 2;
    this.timerId = window.setInterval(() => {
      if (!this.isRunning) return;
      const t = this.getTimeSec();
      if (t + 0.5 < this.lastClockSec) {
        this.firedCues.clear();
      }
      this.lastClockSec = t;

      // Fire choreographed meme SFX cues on time
      if (this.memeSfxEnabled) {
        const act = getCurrentAct(t);
        for (const cue of act.memeCues) {
          if (!this.firedCues.has(cue.id) && t >= cue.atSec && t - cue.atSec < 0.45) {
            this.firedCues.add(cue.id);
            this.triggerMemeSfx(cue.sfx);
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
    const isDropSection = tSec >= 1.5;

    // 1. Punchy 4-on-the-floor kick on even 8th notes after 1.5s intro build
    if (isDropSection && step % 2 === 0) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(128, now);
      osc.frequency.exponentialRampToValueAtTime(38, now + 0.14);
      g.gain.setValueAtTime(0.65, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
      osc.connect(g);
      g.connect(this.synthMixGain);
      osc.start(now);
      osc.stop(now + 0.18);
    }

    // 2. Crisp off-beat hi-hat shimmer
    if (isDropSection && step % 2 === 1) {
      const len = Math.floor(this.ctx.sampleRate * 0.04);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.35));
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 6500;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.14, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
      src.connect(hp);
      hp.connect(g);
      g.connect(this.synthMixGain);
      src.start(now);
    }

    // 3. Driving Commercial Synth Arpeggio + Chord Roots
    const progression = [
      [130.81, 261.63, 329.63, 392.0],
      [110.0, 220.0, 261.63, 329.63],
      [87.31, 174.61, 220.0, 261.63],
      [98.0, 196.0, 246.94, 293.66],
    ];
    const chord = progression[Math.floor(step / 8) % progression.length];

    if (step % 4 === 0) {
      const osc = this.ctx.createOscillator();
      const flt = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(chord[0], now);
      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(620, now);
      g.gain.setValueAtTime(0.28, now);
      g.gain.exponentialRampToValueAtTime(0.002, now + 0.42);
      osc.connect(flt);
      flt.connect(g);
      g.connect(this.synthMixGain);
      osc.start(now);
      osc.stop(now + 0.45);
    }

    const noteFreq = chord[1 + (step % 3)];
    const arp = this.ctx.createOscillator();
    const arpG = this.ctx.createGain();
    arp.type = 'triangle';
    arp.frequency.setValueAtTime(noteFreq, now);
    arpG.gain.setValueAtTime(0.11, now);
    arpG.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    arp.connect(arpG);
    arpG.connect(this.synthMixGain);
    arp.start(now);
    arp.stop(now + 0.22);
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
