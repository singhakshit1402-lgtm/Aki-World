'use client';

import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import RegisterModal, { CSE2_ROSTER, CSE8_ROSTER, CSE12_ROSTER } from '@/components/RegisterModal';
import {
  AUTH_SESSION_EPOCH,
  CLIENT_AUTH_EPOCH_KEY,
  parseDeviceLabelWithModel,
} from '@/lib/deviceBrand';
import CommandSpotlightModal, { type SpotlightActionItem } from '@/components/CommandSpotlightModal';
import AppDownloadCampaign from '@/components/AppDownloadCampaign';
import {
  IconArrowRight,
  IconArrowUp,
  IconBack,
  IconCamera,
  IconChecklist,
  IconChevronLeft,
  IconChevronRight,
  IconClock,
  IconFolder,
  IconGrid,
  IconHome,
  IconMenu,
  IconMusic,
  IconPaperclip,
  IconPapers,
  IconPlay,
  IconSearch,
  IconShield,
  IconSparkles,
  IconVolume,
  IconVolumeOff,
} from '@/components/MobileIcons';
import PaperDownloadCard from '@/components/PaperDownloadCard';
import TileAttachments from '@/components/TileAttachments';
import FoldersExplorer from '@/components/FoldersExplorer';
import BunkMasterStudio from '@/components/BunkMasterStudio';
import DailyHinglishPromo from '@/components/DailyHinglishPromo';
import LaptopAuroraBackground from '@/components/LaptopAuroraBackground';
import SmartNotificationPrompt, { SubtleNotificationBell } from '@/components/SmartNotificationPrompt';
import {
  closeNavLayer,
  detachNavLayer,
  ensureNavStack,
  pushWindowNavLayer,
  replaceUrlPreservingNav,
  stepBackNav,
  unwindNavToHome,
  useNavBackLayer,
} from '@/lib/navStack';
import {
  extractAssignmentDueDate,
  getDueStatusInfo,
  loadCompletedAssignments,
  markAssignmentNotifiedToday,
  saveCompletedAssignments,
  shouldNotifyAssignmentToday,
} from '@/lib/assignmentMeta';
import { matchUploadedFilesDetailed } from '@/lib/fileIntentEngine';
import {
  COLLEGE_LIBRARY_ITEMS,
  findCollegeLibraryItem,
  isOfficeDownloadOnly,
  mergeWithCollegeLibrary,
} from '@/lib/collegeLibrary';
import PersonalCardStudio from '@/components/PersonalCardStudio';
import NuisanceCertificate, {
  FEMALE_ARCHETYPES,
  MALE_ARCHETYPES,
  ALL_NUISANCE_ARCHETYPES,
  type NuisanceProfile,
} from '@/components/NuisanceCertificate';
import {
  getAllUploadsFromDb,
  saveUploadsToDb,
  replaceUploadsInDb,
  purgeTileUploadsFromDb,
  deleteUploadFromDb,
} from '@/lib/indexedDbUploads';
import ShinigamiUploadModal from '@/components/ShinigamiUploadModal';
import WhatsAppMessagesStudio from '@/components/WhatsAppMessagesStudio';
import CabinNavigatorStudio from '@/components/CabinNavigatorStudio';
import PapersHubStudio, {
  type PaperCatalogEntry,
  type PaperTermTab,
} from '@/components/PapersHubStudio';
import CinematicSkyBackground, {
  getCelestialTimeInfo,
  useIsDesktopSkyScreen,
  type CelestialTimeInfo,
  type SkyThemeVariant,
} from '@/components/CinematicSkyBackground';
import StudentMoodPlaylists, {
  STUDENT_MOOD_PLAYLISTS,
  buildOfflineInterPlaylistQueue,
  buildTasteMixQueue,
  getAllCleanCatalogSongs,
  resolveChatSongCommand,
  shuffleTracks,
  type PlaylistSong,
  type PlayingTrackInfo,
  type LoopMode,
  type QueueSong,
  type UserPersonalPlaylist,
  type MusicTasteProfile,
} from '@/components/StudentMoodPlaylists';
import {
  DEFAULT_SYNCED_BUNK_SGPA,
  createEmptyStudentPrefs,
  mergeStudentPrefs,
  normalizeSyncAdmissionNo,
  sanitizeStudentPrefs,
  type StudentPrefsTimestamps,
  type StudentSyncedPrefs,
  type SyncedThemeMode,
} from '@/lib/studentPrefsSync';
import { rankExternalSearchOptions } from '@/lib/musicCatalog';
import InAppDocumentModal from '@/components/InAppDocumentModal';
import {
  CORE_CAMPUS_OFFLINE_DOCS,
  buildOfflineAudioCachePath,
  cacheDocListWithConcurrency,
  cacheSongAudioOffline,
  captureAndWarmFullOfflineExperience,
  getMemoryOfflineAudioUrl,
  getOfflineCachedSongIds,
  getPersistedSongMeta,
  getUploadDocumentUrls,
  persistSongMeta,
  resolveOfflineSongBlobUrl,
  toLiteCdnAudioUrl,
  warmPreFedPlaylistsOffline,
} from '@/lib/offlineMedia';
import {
  EMPTY_TASTE_PROFILE,
  isCleanSong,
  recordTasteSignal,
  summarizeTasteProfile,
} from '@/lib/musicTaste';
import AgrimaCelestialFinale from '@/components/AgrimaCelestialFinale';
import WebsiteShowcaseAd from '@/components/WebsiteShowcaseAd';
import RyukChatboxPerch from '@/components/RyukChatboxPerch';
import MusicSpotlightTutorial, { type MusicSpotlightStep } from '@/components/MusicSpotlightTutorial';
import type { TileUploadItem } from '@/app/api/upload/route';
import {
  trySolveMathQuerySafe,
  extractMT2SubQuestionKey,
  hasMT2SolutionIntent,
  isRoyalEnfieldDTCaseStudy,
  detectCanteenIntent,
  splitMultiCommands,
  isSafeHrefOrSrc,
  unlockMobileAudioSafe,
  playHorrorAudioStingerSafe,
  playPanicBeepSafe,
} from '@/lib/portalFixes';
import {
  registerAnnouncementServiceWorker,
  syncExistingPushSubscription,
  showDeviceAnnouncementNotification,
  subscribeDeviceForAnnouncements,
} from '@/lib/clientPush';
import { getNextShayari } from '@/lib/shayariBank';
import { redactConfidentialIdentity } from '@/lib/studentRosters';
import {
  OFFICIAL_ACADEMIC_HOLIDAYS,
  INITIAL_ACADEMIC_PULSE,
  CSE2_PERIOD_TIMINGS,
  CSE8_PERIOD_TIMINGS,
  CSE2_WEEKLY_SCHEDULE,
  CSE8_WEEKLY_SCHEDULE,
  getLiveClassStatus,
  getLiveAcademicPulse,
  buildAcademicRollerSlides,
  buildBossWhatsAppUrls,
  buildRandomBossPromoHookUrl,
  isAssignmentUpload,
  openInAppDocument,
  type InAppDocumentPayload,
  type AcademicRollerSlide,
  type LiveAcademicPulse,
} from '@/lib/academicLive';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

import type { StudentSection } from '@/lib/studentRosters';

export interface StudentUser {
  name: string;
  email: string;
  admissionNo: string;
  rollNo?: number;
  section?: StudentSection;
  group?: string;
  gender?: 'M' | 'F';
  residency?: 'Hosteller' | 'Day Scholar';
}

interface ChatDraftAttachment {
  name: string;
  mimeType: string;
  sizeLabel: string;
  isCamera?: boolean;
  dataBase64?: string;
  extractedText?: string;
  previewUrl?: string;
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
  attachmentLabel?: string;
}

interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  createdAt: string;
}

interface AcademicHoliday {
  name: string;
  month: number;
  startDay: number;
  endDay: number;
  year?: number;
}

export interface MarketplaceItem {
  id: string;
  title: string;
  price: string;
  tag: string;
  seller: string;
  sellerId?: string;
  contact: string;
  icon: string;
  seized?: boolean;
}

interface BannedEntry {
  target: string;
  reason: string;
  timestamp: string;
}

interface CursedSpoofState {
  attendancePct?: number;
  attendanceMsg?: string;
  sgpaValue?: string;
  screenGlitch?: boolean;
}

interface RadarTrailItem {
  at: number;
  tile: string;
  feature: string;
  what: string;
}

interface ActiveStudent {
  presenceKey?: string;
  deviceId?: string;
  deviceLabel?: string;
  deviceNumber?: number;
  totalDevices?: number;
  admissionNo: string;
  name: string;
  rollNo?: number;
  group?: string;
  email: string;
  currentWindow: string;
  currentFeature?: string;
  currentDetail?: string;
  playingSong?: string;
  recentTrail?: RadarTrailItem[];
  sessionActionsCount?: number;
  lastQuery: string;
  lastSuggestion?: string;
  draftKeystrokes?: string;
  isOnline: boolean;
  lastSeen: number;
  heartAttackRemaining?: number | null;
  isGaslighted?: boolean;
  isPuppetTarget?: boolean;
  isEvaporated?: boolean;
  cursedSpoof?: CursedSpoofState | null;
}

interface RemoteSongCommandPayload {
  id: number;
  triggeredAt: number;
  targetAdmissionNo: string;
  targetDeviceId?: string;
  songId?: string;
  title: string;
  artist: string;
  query: string;
  sourceInfo?: string;
  previewUrl?: string;
  youtubeVideoId?: string;
  artworkUrl?: string;
  durationSec?: number;
  peakStartSec?: number;
  clipDurationSec?: number;
  sourceProvider?: 'jiosaavn' | 'youtube' | 'itunes';
  stopPlayback?: boolean;
  fromBossLabel?: string;
}

interface ActiveDeviceClientMeta {
  clientDeviceId: string;
  deviceLabel: string;
  deviceNumber?: number;
  totalDevices?: number;
}

function getClientDeviceRadarMeta(): ActiveDeviceClientMeta {
  if (typeof window === 'undefined') {
    return { clientDeviceId: 'ssr', deviceLabel: 'Browser' };
  }
  let storedId = '';
  let storedLabel = '';
  let modelHint = '';
  let devNum: number | undefined;
  let totDevs: number | undefined;
  try {
    modelHint = localStorage.getItem('ika_device_model_hint_v1') || '';
    const infoRaw = localStorage.getItem('ika_active_device_info_v1');
    if (infoRaw) {
      const parsed = JSON.parse(infoRaw) as {
        deviceId?: string;
        label?: string;
        deviceNumber?: number;
        totalDevices?: number;
      };
      if (parsed?.deviceId) storedId = String(parsed.deviceId);
      if (parsed?.label) storedLabel = String(parsed.label);
      if (typeof parsed?.deviceNumber === 'number') devNum = parsed.deviceNumber;
      if (typeof parsed?.totalDevices === 'number') totDevs = parsed.totalDevices;
    }
    if (!storedId) {
      storedId = localStorage.getItem('ika_radar_device_id_v1') || '';
    }
    if (!storedId) {
      storedId = `web_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
      localStorage.setItem('ika_radar_device_id_v1', storedId);
    }
  } catch {}
  if (typeof navigator !== 'undefined') {
    const richLabel = parseDeviceLabelWithModel(navigator.userAgent || '', modelHint);
    if (!storedLabel || (modelHint && !storedLabel.includes('(')) || richLabel.includes('(')) {
      storedLabel = richLabel;
    }
  }
  return {
    clientDeviceId: storedId || 'web_default',
    deviceLabel: storedLabel || 'Browser',
    deviceNumber: devNum,
    totalDevices: totDevs,
  };
}

interface DirectChatMessage {
  id: string;
  studentAdmissionNo: string;
  studentName: string;
  sender: 'ikA' | 'student';
  text: string;
  timestamp: string;
}

interface PendingIntercept {
  id: string;
  studentAdmissionNo: string;
  studentName: string;
  query: string;
  timestamp: number;
}

export interface CanteenMenuItem {
  canteen: 'teamen' | 'hostel';
  canteenName: string;
  category: string;
  name: string;
  price: string;
  priceNum: number;
  badge?: string;
}

export interface IkaRequestItem {
  id: string;
  studentAdmissionNo: string;
  studentName: string;
  rollNo?: number;
  text: string;
  category: string;
  usedSecretCode: boolean;
  timestamp: string;
  createdAtMs: number;
  status: 'pending' | 'granted' | 'denied';
  bossReply?: string;
}

type HorrorStingerType = 'ryuk_laugh' | 'bell' | 'thunder' | null;

type WindowView =
  | 'home'
  | 'papers'
  | 'playlists'
  | 'marketplace'
  | 'timetable'
  | 'bunk_sgpa'
  | 'shinigami'
  | 'faculty'
  | 'placement'
  | 'chat'
  | 'boss_intro'
  | 'canteen'
  | 'cabin'
  | 'assignments'
  | 'folders'
  | 'card_studio'
  | 'nuisance_cert'
  | 'whatsapp';

const ALL_PAPERS: PaperCatalogEntry[] = [
  {
    id: 'maths',
    name: 'Fundamentals of Linear Algebra & Statistics',
    code: '25AS102',
    short: 'Maths / FLAS',
    icon: '📐',
    mt1: '/papers/sem1/maths_mt1.jpg',
    mt2: '/papers/sem1/maths_mt2.jpg',
    endTerm: [
      { label: 'End-Term PYQ Set-1 (Official 2025-26)', url: '/papers/endterm/maths_end.pdf', sizeLabel: '336 KB', pages: 3, autoCached: true },
      { label: 'End-Term PYQ Set-2 (Compressed Pack)', url: '/papers/endterm/maths2_end.pdf', sizeLabel: '195 KB', pages: 2, autoCached: true },
      { label: 'All Papers Bundle (MT-1, Make-Up, Pre-End & End-Term)', url: '/college/maths/maths_all_papers_2025_26.pdf', sizeLabel: '2.7 MB', pages: 16, autoCached: false, onDemandHeavy: true },
    ],
  },
  {
    id: 'physics',
    name: 'Applied Physics',
    code: '25AS101',
    short: 'Physics',
    icon: '🔭',
    mt1: '/papers/sem1/physics_mt1.jpg',
    mt2: '/papers/sem1/physics_mt2.jpg',
    endTerm: [
      { label: 'Applied Physics End-Term PYQ', url: '/papers/endterm/physics_end.pdf', sizeLabel: '228 KB', pages: 2, autoCached: true },
      { label: 'Applied Physics MT-1 Paper (2025-26)', url: '/college/physics/physics_mt1_2025_26.pdf', sizeLabel: '225 KB', pages: 1, autoCached: false },
    ],
  },
  {
    id: 'ds',
    name: 'Data Structure / Programming in C++',
    code: '25CS101',
    short: 'DSA / C++',
    icon: '💻',
    mt1: '/papers/sem1/ds_mt1.jpg',
    mt2: '/papers/sem1/ds_mt2.jpg',
    endTerm: [
      { label: 'C++ End-Term PYQ Paper', url: '/papers/endterm/cpp_end.pdf', sizeLabel: '214 KB', pages: 2, autoCached: true },
      { label: 'C++ Complete All-Sets Bundle', url: '/papers/endterm/cpp_all_end.pdf', sizeLabel: '532 KB', pages: 5, autoCached: true },
    ],
  },
  {
    id: 'dt',
    name: 'Design Thinking, Innovation & Entrepreneurship',
    code: '25HU102',
    short: 'Design Thinking',
    icon: '💡',
    mt1: '/papers/sem1/dt_mt1.jpg',
    mt2: '/papers/sem1/dt_mt2.jpg',
    endTerm: [],
  },
  {
    id: 'bee',
    name: 'Basics of Electrical Engineering',
    code: '25EL101',
    short: 'Electrical (BEE)',
    icon: '⚡',
    mt1: '/papers/sem1/electrical_mt1.jpg',
    mt2: '/papers/sem1/electrical_mt2.jpg',
    endTerm: [
      { label: 'BEE End-Term PYQ Paper', url: '/papers/endterm/bee_end.pdf', sizeLabel: '266 KB', pages: 2, autoCached: true },
      { label: 'BEE MT-1 Question Paper (2025-26)', url: '/college/bee/bee_mt1_2025_26.pdf', sizeLabel: '344 KB', pages: 2, autoCached: false },
      { label: 'BEE MT-2 Question Paper (2025-26)', url: '/college/bee/bee_mt2_2025_26.pdf', sizeLabel: '169 KB', pages: 2, autoCached: false },
    ],
  },
  {
    id: 'electronics',
    name: 'Basics of Electronics Engineering',
    code: '25EC101',
    short: 'Electronics (BEC)',
    icon: '🔌',
    mt1: '/papers/sem1/electronics_mt1.jpg',
    mt2: '/papers/sem1/electronics_mt2.jpg',
    endTerm: [
      { label: 'Electronics End-Term PYQ', url: '/papers/endterm/electronics_end.pdf', sizeLabel: '231 KB', pages: 2, autoCached: true },
    ],
  },
  {
    id: 'evs',
    name: 'Environment and Sustainability',
    code: '25AS103',
    short: 'EVS',
    icon: '🌱',
    mt1: '/papers/sem1/evs_mt1.jpg',
    mt2: '/papers/sem1/evs_mt2.jpg',
    endTerm: [
      { label: 'EVS End-Term PYQ Paper', url: '/papers/endterm/evs_end.pdf', sizeLabel: '226 KB', pages: 2, autoCached: true },
      { label: 'EVS MT-1 Question Paper (2025-26)', url: '/college/evs/evs_mt1_2025_26.pdf', sizeLabel: '225 KB', pages: 1, autoCached: false },
    ],
  },
  {
    id: 'softskills',
    name: 'Soft Skills',
    code: '25HU101',
    short: 'Soft Skills',
    icon: '🗣️',
    mt1: '/papers/sem1/softskills_mt1.jpg',
    mt2: '/papers/sem1/softskills_mt2.jpg',
    endTerm: [],
  },
  {
    id: 'mech',
    name: 'Basics of Mechanical & Automation Engineering',
    code: '25ME101',
    short: 'Mechanical',
    icon: '⚙️',
    mt1: '/papers/sem1/mechanical_mt1.jpg',
    mt2: '/papers/sem1/mechanical_mt2.jpg',
    endTerm: [
      { label: 'Mechanical End-Term PYQ', url: '/papers/endterm/mechanical_end.pdf', sizeLabel: '723 KB', pages: 6, autoCached: true },
    ],
  },
  {
    id: 'ai',
    name: 'Essentials of AI (Python & Agents)',
    code: '25AI101',
    short: 'Essentials of AI',
    icon: '🤖',
    mt1: '/papers/sem1/ai_mt1.jpg',
    mt2: '/papers/sem1/ai_mt2.jpg',
    endTerm: [
      { label: 'AI / Python End-Term PYQ', url: '/papers/endterm/ai_end.pdf', sizeLabel: '255 KB', pages: 3, autoCached: true },
    ],
  },
];

const LEGACY_SEEDED_MARKET_IDS = new Set(['m1', 'm2', 'm3', 'm4']);
const DEFAULT_MARKETPLACE: MarketplaceItem[] = [];

const ACADEMIC_HOLIDAYS: AcademicHoliday[] = OFFICIAL_ACADEMIC_HOLIDAYS;

const FLOATING_PARTICLES = [
  { left: '6%', delay: '0s', duration: '11s', size: 'text-sm' },
  { left: '16%', delay: '2.5s', duration: '14s', size: 'text-xs' },
  { left: '27%', delay: '1.2s', duration: '12s', size: 'text-base' },
  { left: '39%', delay: '4s', duration: '15s', size: 'text-xs' },
  { left: '51%', delay: '0.8s', duration: '13s', size: 'text-sm' },
  { left: '64%', delay: '3.2s', duration: '11.5s', size: 'text-base' },
  { left: '76%', delay: '1.7s', duration: '14.5s', size: 'text-xs' },
  { left: '87%', delay: '4.5s', duration: '12.5s', size: 'text-sm' },
  { left: '94%', delay: '2.1s', duration: '13.5s', size: 'text-xs' },
];

const CHAOS_FLYING_GLYPHS = [
  'D', 'E', 'A', 'T', 'H', 'N', 'O', 'T', 'E', 'i', 'k', 'A', 'K', 'I', 'R', 'A',
  '💀', '🩸', '⚡', '👁️', '🍎', '📓', '4', '0', 's', 'J', 'U', 'S', 'T', 'I', 'C', 'E',
  '死', '神', 'L', 'R', 'Y', 'U', 'K', '1', '4', '0', '2', 'C', 'S', 'E', '2', '🔥'
];

const RYUK_ASSEMBLE_MESSAGE = 'HUMANS ARE SO INTERESTING... BOSS ikA OWNS YOUR FATE'.split('');
const RYUK_STRIKE_OFFSETS = [
  { x: '-60vw', y: '-50vh', r: '-240deg' },
  { x: '65vw', y: '-45vh', r: '310deg' },
  { x: '-55vw', y: '55vh', r: '190deg' },
  { x: '60vw', y: '50vh', r: '-280deg' },
  { x: '0vw', y: '-70vh', r: '360deg' },
  { x: '0vw', y: '70vh', r: '-360deg' },
];

const MUSIC_TUTORIAL_SEEN_KEY = 'ika_music_tutorial_seen_v1';

const MUSIC_SPOTLIGHT_STEPS: MusicSpotlightStep[] = [
  {
    id: 'mini-track',
    selector: '[data-testid="mini-bar-studio-open"]',
    scope: 'chatbar',
    badge: 'MUSIC BAR • 1 / 4',
    title: '🎧 Track Info & Spotify Studio Shortcut',
    description:
      'Your song streams here 100% Ad-Free. Tap the track title or cover anytime to jump into the full Spotify-style Music Studio with unlimited playlists & Taste Matching.',
    tip: 'Zero Spotify limits — unlimited skips, full songs & smart taste learning.',
  },
  {
    id: 'mini-controls',
    selector: '[data-testid="mini-playback-cluster"]',
    scope: 'chatbar',
    badge: 'MUSIC BAR • 2 / 4',
    title: '⏯️ Prev, Play/Pause, Next & Close',
    description:
      'Use ⏮ Previous, ▶/⏸ Play-Pause, ⏭ Next, and ✕ Close right above chat. Songs in your Queue always play first!',
  },
  {
    id: 'mini-loop',
    selector: '[data-testid="mini-loop-btn"]',
    scope: 'chatbar',
    badge: 'MUSIC BAR • 3 / 4',
    title: '🔁 3-Mode Repeat Engine (Off by Default)',
    description:
      'Starts Off so songs never loop unexpectedly! Tap anytime to cycle: 🔁 Off → 🔁 All (repeat mix) → 🔂 1 (repeat current song).',
    tip: 'Synced automatically between the Mini Bar and Full Spotify Studio.',
  },
  {
    id: 'mini-queue',
    selector: '[data-testid="mini-queue-btn"]',
    scope: 'chatbar',
    badge: 'MUSIC BAR • 4 / 4',
    title: '📋 Priority Up-Next Queue & Unlimited Playlists',
    description:
      'Tap 📋 to preview queued songs, jump to any track with ▶, or open the Spotify Studio for Unlimited Playlists & Liked Songs!',
  },
  {
    id: 'studio-my-playlist',
    selector: '[data-testid="my-personal-playlist-tab"]',
    scope: 'studio',
    badge: 'STUDIO • 5 / 8',
    title: '∞ Unlimited Playlists & Liked Songs',
    description:
      'Create as many custom playlists as you want, rename or delete them, like tracks with 💚, search any clean Hindi/English song globally, and let ikA learn your taste!',
  },
  {
    id: 'studio-loop',
    selector: '[data-testid="music-loop-btn"]',
    scope: 'studio',
    badge: 'STUDIO • 6 / 8',
    title: '🔁 Repeat & Shuffle Controls',
    description:
      'Toggle Shuffle 🔀 or cycle Repeat (Off by default → All → 1) right inside the Spotify playback bar.',
  },
  {
    id: 'studio-queue',
    selector: '[data-testid="music-queue-toggle"]',
    scope: 'studio',
    badge: 'STUDIO • 7 / 8',
    title: '📋 Up-Next Queue & Sleep Timer',
    description:
      'Open your full queue drawer to move tracks ↑/↓ or set a 😴 Sleep Timer while studying or relaxing.',
  },
  {
    id: 'studio-card-buttons',
    selector: '[data-testid="first-song-actions"]',
    scope: 'studio',
    badge: 'STUDIO • 8 / 8',
    title: '🎛️ Spotify Track Actions',
    description:
      'Tap 💚 to Like, +Q to queue next, or + List to add the track to any of your unlimited custom playlists!',
  },
];

// ============================================================================
// COMPLETE ABES CANTEEN DATABASE (TEA MEN'S CAFE + BOYS HOSTEL K.J CAFE)
// ============================================================================
export const ALL_CANTEEN_ITEMS: CanteenMenuItem[] = [
  // 1. TEA MEN'S CAFE (College Upper Waali Canteen)
  { canteen: 'teamen', canteenName: "Tea Men's Cafe (College Upper Canteen)", category: 'Lunch & Thaali', name: 'Chhole Kulche', price: '₹60', priceNum: 60 },
  { canteen: 'teamen', canteenName: "Tea Men's Cafe (College Upper Canteen)", category: 'Lunch & Thaali', name: 'Paav Bhaji', price: '₹60', priceNum: 60, badge: '🔥 Popular' },
  { canteen: 'teamen', canteenName: "Tea Men's Cafe (College Upper Canteen)", category: 'Lunch & Thaali', name: 'Chhole Bhature', price: '₹70', priceNum: 70, badge: '⭐ Must Try' },
  { canteen: 'teamen', canteenName: "Tea Men's Cafe (College Upper Canteen)", category: 'Lunch & Thaali', name: 'Chhole Rice', price: '₹70', priceNum: 70 },
  { canteen: 'teamen', canteenName: "Tea Men's Cafe (College Upper Canteen)", category: 'Lunch & Thaali', name: 'Rajmah Rice', price: '₹70', priceNum: 70 },
  { canteen: 'teamen', canteenName: "Tea Men's Cafe (College Upper Canteen)", category: 'Lunch & Thaali', name: 'Veg Thaali', price: '₹80', priceNum: 80 },
  { canteen: 'teamen', canteenName: "Tea Men's Cafe (College Upper Canteen)", category: 'Lunch & Thaali', name: 'Deluxe Thaali', price: '₹120', priceNum: 120, badge: '👑 Royal' },
  { canteen: 'teamen', canteenName: "Tea Men's Cafe (College Upper Canteen)", category: 'Paranthas (With Pickle & Rayta)', name: 'Aaloo Pyaj Parantha', price: '₹50', priceNum: 50 },
  { canteen: 'teamen', canteenName: "Tea Men's Cafe (College Upper Canteen)", category: 'Paranthas (With Pickle & Rayta)', name: 'Paneer Pyaj Parantha', price: '₹70', priceNum: 70 },
  { canteen: 'teamen', canteenName: "Tea Men's Cafe (College Upper Canteen)", category: 'Chinese Styles', name: 'Momos Fried', price: '₹60', priceNum: 60 },
  { canteen: 'teamen', canteenName: "Tea Men's Cafe (College Upper Canteen)", category: 'Chinese Styles', name: 'Momos Gravy', price: '₹80', priceNum: 80 },
  { canteen: 'teamen', canteenName: "Tea Men's Cafe (College Upper Canteen)", category: 'Chinese Styles', name: 'French Fries', price: '₹60', priceNum: 60 },
  { canteen: 'teamen', canteenName: "Tea Men's Cafe (College Upper Canteen)", category: 'Chinese Styles', name: 'Noodles Plane', price: '₹60', priceNum: 60 },
  { canteen: 'teamen', canteenName: "Tea Men's Cafe (College Upper Canteen)", category: 'Chinese Styles', name: 'Noodles Singapori', price: '₹80', priceNum: 80 },
  { canteen: 'teamen', canteenName: "Tea Men's Cafe (College Upper Canteen)", category: 'Chinese Styles', name: 'Hakka Noodles', price: '₹90', priceNum: 90 },
  { canteen: 'teamen', canteenName: "Tea Men's Cafe (College Upper Canteen)", category: 'Chinese Styles', name: 'Spring Rolls', price: '₹70', priceNum: 70 },
  { canteen: 'teamen', canteenName: "Tea Men's Cafe (College Upper Canteen)", category: 'Chinese Styles', name: 'Chilly Potato', price: '₹70', priceNum: 70, badge: '🔥 Bestseller' },
  { canteen: 'teamen', canteenName: "Tea Men's Cafe (College Upper Canteen)", category: 'Chinese Styles', name: 'Honey Chilly Potato', price: '₹80', priceNum: 80, badge: '😋 Crispy' },
  { canteen: 'teamen', canteenName: "Tea Men's Cafe (College Upper Canteen)", category: 'Chinese Styles', name: 'Fried Rice', price: '₹70', priceNum: 70 },
  { canteen: 'teamen', canteenName: "Tea Men's Cafe (College Upper Canteen)", category: 'Chinese Styles', name: 'Manchurian', price: '₹70 - ₹90', priceNum: 70 },
  { canteen: 'teamen', canteenName: "Tea Men's Cafe (College Upper Canteen)", category: 'Snacks & Chaat', name: 'Samosa', price: '₹15', priceNum: 15, badge: '⚡ Quick Bite' },
  { canteen: 'teamen', canteenName: "Tea Men's Cafe (College Upper Canteen)", category: 'Snacks & Chaat', name: 'Bread Pakoda', price: '₹20', priceNum: 20 },
  { canteen: 'teamen', canteenName: "Tea Men's Cafe (College Upper Canteen)", category: 'Snacks & Chaat', name: 'Bread Roll Crispy', price: '₹20', priceNum: 20 },
  { canteen: 'teamen', canteenName: "Tea Men's Cafe (College Upper Canteen)", category: 'Snacks & Chaat', name: 'Patties Aaloo Jumbo', price: '₹30', priceNum: 30 },
  { canteen: 'teamen', canteenName: "Tea Men's Cafe (College Upper Canteen)", category: 'Snacks & Chaat', name: 'Patties Paneer Large', price: '₹40', priceNum: 40 },
  { canteen: 'teamen', canteenName: "Tea Men's Cafe (College Upper Canteen)", category: 'Snacks & Chaat', name: 'Samosa Chaat', price: '₹50', priceNum: 50, badge: '🌶️ Spicy' },
  { canteen: 'teamen', canteenName: "Tea Men's Cafe (College Upper Canteen)", category: 'Rolls & Burgers', name: 'Veg Roll', price: '₹50', priceNum: 50 },
  { canteen: 'teamen', canteenName: "Tea Men's Cafe (College Upper Canteen)", category: 'Rolls & Burgers', name: 'Paneer Roll', price: '₹60', priceNum: 60 },
  { canteen: 'teamen', canteenName: "Tea Men's Cafe (College Upper Canteen)", category: 'Rolls & Burgers', name: 'Paneer Cheez Roll', price: '₹70', priceNum: 70 },
  { canteen: 'teamen', canteenName: "Tea Men's Cafe (College Upper Canteen)", category: 'Rolls & Burgers', name: 'Stuffed Pizza Bite / Pizza Pocket', price: '₹70', priceNum: 70 },
  { canteen: 'teamen', canteenName: "Tea Men's Cafe (College Upper Canteen)", category: 'Rolls & Burgers', name: 'Bread Cheez Pocket', price: '₹70', priceNum: 70 },
  { canteen: 'teamen', canteenName: "Tea Men's Cafe (College Upper Canteen)", category: 'Rolls & Burgers', name: 'McCain Tikki Burger', price: '₹60', priceNum: 60 },
  { canteen: 'teamen', canteenName: "Tea Men's Cafe (College Upper Canteen)", category: 'Rolls & Burgers', name: 'Cheez Burger', price: '₹80', priceNum: 80 },
  { canteen: 'teamen', canteenName: "Tea Men's Cafe (College Upper Canteen)", category: 'Sandwiches & Kulcha', name: 'Normal Cool Sandwich', price: '₹35', priceNum: 35 },
  { canteen: 'teamen', canteenName: "Tea Men's Cafe (College Upper Canteen)", category: 'Sandwiches & Kulcha', name: 'Grilled Veg Sandwich (2pc)', price: '₹100', priceNum: 100 },
  { canteen: 'teamen', canteenName: "Tea Men's Cafe (College Upper Canteen)", category: 'Sandwiches & Kulcha', name: 'Grilled Veg Cheez Sandwich (2pc)', price: '₹140', priceNum: 140 },
  { canteen: 'teamen', canteenName: "Tea Men's Cafe (College Upper Canteen)", category: 'Sandwiches & Kulcha', name: 'Grilled Veg Paneer Sandwich (2pc)', price: '₹140', priceNum: 140 },
  { canteen: 'teamen', canteenName: "Tea Men's Cafe (College Upper Canteen)", category: 'Sandwiches & Kulcha', name: 'Grilled Veg Paneer Cheez', price: '₹180', priceNum: 180 },
  { canteen: 'teamen', canteenName: "Tea Men's Cafe (College Upper Canteen)", category: 'Sandwiches & Kulcha', name: 'Paneer Kulcha (2pc)', price: '₹100', priceNum: 100 },
  { canteen: 'teamen', canteenName: "Tea Men's Cafe (College Upper Canteen)", category: 'Sandwiches & Kulcha', name: 'Paneer Kulcha Cheez', price: '₹140', priceNum: 140 },
  { canteen: 'teamen', canteenName: "Tea Men's Cafe (College Upper Canteen)", category: 'Hot Drinks & Shikanji', name: 'Tea (100ml)', price: '₹10', priceNum: 10, badge: '☕ 8:50 Fuel' },
  { canteen: 'teamen', canteenName: "Tea Men's Cafe (College Upper Canteen)", category: 'Hot Drinks & Shikanji', name: 'Lemon Tea', price: '₹20', priceNum: 20 },
  { canteen: 'teamen', canteenName: "Tea Men's Cafe (College Upper Canteen)", category: 'Hot Drinks & Shikanji', name: 'Coffee (Premium / Strong / Black / Shot)', price: '₹30', priceNum: 30 },
  { canteen: 'teamen', canteenName: "Tea Men's Cafe (College Upper Canteen)", category: 'Hot Drinks & Shikanji', name: 'Hot Chocolate', price: '₹50', priceNum: 50 },
  { canteen: 'teamen', canteenName: "Tea Men's Cafe (College Upper Canteen)", category: 'Hot Drinks & Shikanji', name: 'Soda Shikanji / Jaljeera / Lemon Ice Tea', price: '₹50', priceNum: 50 },
  { canteen: 'teamen', canteenName: "Tea Men's Cafe (College Upper Canteen)", category: 'Hot Drinks & Shikanji', name: 'Limca / Sprite Shikanji', price: '₹60', priceNum: 60 },
  { canteen: 'teamen', canteenName: "Tea Men's Cafe (College Upper Canteen)", category: 'Lassi, Shakes & Cold Coffee', name: 'Dahi Lassi (Plain / Kewda / Rose / Strawberry)', price: '₹60', priceNum: 60 },
  { canteen: 'teamen', canteenName: "Tea Men's Cafe (College Upper Canteen)", category: 'Lassi, Shakes & Cold Coffee', name: 'Butter Scotch / Strawberry Shake', price: '₹60', priceNum: 60 },
  { canteen: 'teamen', canteenName: "Tea Men's Cafe (College Upper Canteen)", category: 'Lassi, Shakes & Cold Coffee', name: 'Oreo / Chocolate Shake', price: '₹70', priceNum: 70, badge: '🍫 Favorite' },
  { canteen: 'teamen', canteenName: "Tea Men's Cafe (College Upper Canteen)", category: 'Lassi, Shakes & Cold Coffee', name: 'Banana Shake', price: '₹80', priceNum: 80 },
  { canteen: 'teamen', canteenName: "Tea Men's Cafe (College Upper Canteen)", category: 'Lassi, Shakes & Cold Coffee', name: 'Kitkat Shake', price: '₹90', priceNum: 90 },
  { canteen: 'teamen', canteenName: "Tea Men's Cafe (College Upper Canteen)", category: 'Lassi, Shakes & Cold Coffee', name: 'Cold Coffee Normal', price: '₹60', priceNum: 60 },
  { canteen: 'teamen', canteenName: "Tea Men's Cafe (College Upper Canteen)", category: 'Lassi, Shakes & Cold Coffee', name: 'Cold Coffee Mocha', price: '₹70', priceNum: 70 },
  { canteen: 'teamen', canteenName: "Tea Men's Cafe (College Upper Canteen)", category: 'Lassi, Shakes & Cold Coffee', name: 'Cold Coffee Flavored / Hazelnut', price: '₹80 - ₹90', priceNum: 80 },
  { canteen: 'teamen', canteenName: "Tea Men's Cafe (College Upper Canteen)", category: 'Sweets, Extras & Ice Cream', name: 'Gulab Jamun (₹20) / Mava Kulfi (₹30)', price: '₹20 - ₹30', priceNum: 20 },
  { canteen: 'teamen', canteenName: "Tea Men's Cafe (College Upper Canteen)", category: 'Sweets, Extras & Ice Cream', name: 'Roti (₹10) / Rayta, Chhole, Rajmah, Sabzi Veg (₹40) / Sabzi Paneer (₹60)', price: '₹10 - ₹60', priceNum: 40 },
  { canteen: 'teamen', canteenName: "Tea Men's Cafe (College Upper Canteen)", category: 'Sweets, Extras & Ice Cream', name: 'Ice Cream Cakes (Butter Scotch ₹260, Red Velvet ₹300, Chocolate/Cassata ₹320)', price: '₹260 - ₹320', priceNum: 260 },

  // 2. K.J CAFE (Boys Hostel Waali Canteen)
  { canteen: 'hostel', canteenName: 'K.J Cafe (Boys Hostel Canteen)', category: 'Parathas, Rolls & Thali', name: 'Aloo Paratha / Pyaaz Paratha', price: '₹40', priceNum: 40, badge: '🔥 Hostel Hit' },
  { canteen: 'hostel', canteenName: 'K.J Cafe (Boys Hostel Canteen)', category: 'Parathas, Rolls & Thali', name: 'Paneer Paratha', price: '₹50', priceNum: 50 },
  { canteen: 'hostel', canteenName: 'K.J Cafe (Boys Hostel Canteen)', category: 'Parathas, Rolls & Thali', name: 'Single Egg Roll / Veg Roll', price: '₹50', priceNum: 50 },
  { canteen: 'hostel', canteenName: 'K.J Cafe (Boys Hostel Canteen)', category: 'Parathas, Rolls & Thali', name: 'Double Egg Roll', price: '₹60', priceNum: 60, badge: '🍳 Filling' },
  { canteen: 'hostel', canteenName: 'K.J Cafe (Boys Hostel Canteen)', category: 'Parathas, Rolls & Thali', name: 'Paneer Roll', price: '₹70', priceNum: 70 },
  { canteen: 'hostel', canteenName: 'K.J Cafe (Boys Hostel Canteen)', category: 'Parathas, Rolls & Thali', name: 'Chole Kulche Plain (₹50) / Masala (₹60)', price: '₹50 - ₹60', priceNum: 50 },
  { canteen: 'hostel', canteenName: 'K.J Cafe (Boys Hostel Canteen)', category: 'Parathas, Rolls & Thali', name: 'Chole Bhature / Matar Paneer (Day Special)', price: '₹60', priceNum: 60 },
  { canteen: 'hostel', canteenName: 'K.J Cafe (Boys Hostel Canteen)', category: 'Parathas, Rolls & Thali', name: 'Special Hostel Thali', price: '₹100', priceNum: 100 },
  { canteen: 'hostel', canteenName: 'K.J Cafe (Boys Hostel Canteen)', category: 'Momos, Noodles, Pasta & Biryani', name: 'Veg. Momos (8 pcs)', price: '₹50', priceNum: 50 },
  { canteen: 'hostel', canteenName: 'K.J Cafe (Boys Hostel Canteen)', category: 'Momos, Noodles, Pasta & Biryani', name: 'Gravy Momos (8 pcs)', price: '₹70', priceNum: 70 },
  { canteen: 'hostel', canteenName: 'K.J Cafe (Boys Hostel Canteen)', category: 'Momos, Noodles, Pasta & Biryani', name: 'Kurkure Momos (8 pcs)', price: '₹75', priceNum: 75, badge: '🥟 Crunchy' },
  { canteen: 'hostel', canteenName: 'K.J Cafe (Boys Hostel Canteen)', category: 'Momos, Noodles, Pasta & Biryani', name: 'Tandoori Momos (8 pcs)', price: '₹90', priceNum: 90, badge: '🔥 Must Try' },
  { canteen: 'hostel', canteenName: 'K.J Cafe (Boys Hostel Canteen)', category: 'Momos, Noodles, Pasta & Biryani', name: 'Veg. Noodle (₹60) / Singapuri Chowmeen (₹70)', price: '₹60 - ₹70', priceNum: 60 },
  { canteen: 'hostel', canteenName: 'K.J Cafe (Boys Hostel Canteen)', category: 'Momos, Noodles, Pasta & Biryani', name: 'Chili Potato (₹70) / Fried Rice (₹50)', price: '₹50 - ₹70', priceNum: 50 },
  { canteen: 'hostel', canteenName: 'K.J Cafe (Boys Hostel Canteen)', category: 'Momos, Noodles, Pasta & Biryani', name: 'Veg. Hyderabadi Biryani', price: '₹70', priceNum: 70 },
  { canteen: 'hostel', canteenName: 'K.J Cafe (Boys Hostel Canteen)', category: 'Momos, Noodles, Pasta & Biryani', name: 'Pasta White/Red (₹70) / Mix Pasta (₹80)', price: '₹70 - ₹80', priceNum: 70 },
  { canteen: 'hostel', canteenName: 'K.J Cafe (Boys Hostel Canteen)', category: 'Momos, Noodles, Pasta & Biryani', name: 'Gravy Chaap', price: '₹60', priceNum: 60 },
  { canteen: 'hostel', canteenName: 'K.J Cafe (Boys Hostel Canteen)', category: 'Egg Specials', name: 'Boiled Egg', price: '₹10', priceNum: 10 },
  { canteen: 'hostel', canteenName: 'K.J Cafe (Boys Hostel Canteen)', category: 'Egg Specials', name: 'Omelette', price: '₹40', priceNum: 40 },
  { canteen: 'hostel', canteenName: 'K.J Cafe (Boys Hostel Canteen)', category: 'Egg Specials', name: 'Egg Curry', price: '₹60', priceNum: 60 },
  { canteen: 'hostel', canteenName: 'K.J Cafe (Boys Hostel Canteen)', category: 'Quick Bites & Maggi', name: 'Veg. Patties (₹25) / Paneer Patties (₹30)', price: '₹25 - ₹30', priceNum: 25 },
  { canteen: 'hostel', canteenName: 'K.J Cafe (Boys Hostel Canteen)', category: 'Quick Bites & Maggi', name: 'Veg. Burger / Tandoori Burger', price: '₹50', priceNum: 50 },
  { canteen: 'hostel', canteenName: 'K.J Cafe (Boys Hostel Canteen)', category: 'Quick Bites & Maggi', name: 'Veg. Sandwich Grill', price: '₹45', priceNum: 45 },
  { canteen: 'hostel', canteenName: 'K.J Cafe (Boys Hostel Canteen)', category: 'Quick Bites & Maggi', name: 'Aloo Tikki Sandwich', price: '₹50', priceNum: 50 },
  { canteen: 'hostel', canteenName: 'K.J Cafe (Boys Hostel Canteen)', category: 'Quick Bites & Maggi', name: 'Tandoori Sandwich / Paneer Sandwich', price: '₹55', priceNum: 55 },
  { canteen: 'hostel', canteenName: 'K.J Cafe (Boys Hostel Canteen)', category: 'Quick Bites & Maggi', name: 'Vegetable Maggi', price: '₹40', priceNum: 40, badge: '🍜 Night Fuel' },
  { canteen: 'hostel', canteenName: 'K.J Cafe (Boys Hostel Canteen)', category: 'Quick Bites & Maggi', name: 'Paneer Maggi', price: '₹55', priceNum: 55 },
  { canteen: 'hostel', canteenName: 'K.J Cafe (Boys Hostel Canteen)', category: 'Quick Bites & Maggi', name: 'Cheese Maggi', price: '₹60', priceNum: 60, badge: '🧀 Loaded' },
  { canteen: 'hostel', canteenName: 'K.J Cafe (Boys Hostel Canteen)', category: 'Quick Bites & Maggi', name: 'Aloo Chaat', price: '₹50', priceNum: 50 },
  { canteen: 'hostel', canteenName: 'K.J Cafe (Boys Hostel Canteen)', category: 'Hot & Cold Beverages', name: 'Tea (₹10) / Masala Tea (₹20) / Coffee Regular (₹20)', price: '₹10 - ₹20', priceNum: 10 },
  { canteen: 'hostel', canteenName: 'K.J Cafe (Boys Hostel Canteen)', category: 'Hot & Cold Beverages', name: 'Hot Milk 220ml (₹30) / 300ml (₹40)', price: '₹30 - ₹40', priceNum: 30 },
  { canteen: 'hostel', canteenName: 'K.J Cafe (Boys Hostel Canteen)', category: 'Hot & Cold Beverages', name: 'Cold Drinks: 135ml Tetra (₹10), 250ml PET (₹20), Minute Maid (₹25), 600ml/750ml PET (₹40)', price: '₹10 - ₹40', priceNum: 20 },
];

export function getCanteenMenuReply(rawQuery: string): { text: string; nextSugg: string } | null {
  const q = rawQuery.toLowerCase().trim();
  const { isFoodQuery, isHostel, isTeaMen } = detectCanteenIntent(rawQuery);

  if (!isFoodQuery) return null;

  if (isHostel && !isTeaMen) {
    return {
      text: `![Boys Hostel Canteen - K.J Cafe Menu](/boys%20hostel%20canteen.jpeg)

🍔 **K.J CAFE — BOYS HOSTEL WAALI CANTEEN (OFFICIAL MENU & PRICE LIST)** 🏠🔥

• **🫓 Parathas & Rolls:** Aloo/Pyaaz Paratha (**₹40**), Paneer Paratha (**₹50**), Single Egg/Veg Roll (**₹50**), Double Egg Roll (**₹60**), Paneer Roll (**₹70**)
• **🥟 Momos (8 pcs):** Veg Momos (**₹50**), Gravy Momos (**₹70**), Kurkure Momos (**₹75** 🔥), Tandoori Momos (**₹90** ⭐)
• **🍜 Maggi & Quick Bites:** Vegetable Maggi (**₹40**), Paneer Maggi (**₹55**), Cheese Maggi (**₹60** 🧀), Veg Patties (**₹25**), Paneer Patties (**₹30**), Veg/Tandoori Burger (**₹50**), Grill Sandwich (**₹45**), Tandoori/Paneer Sandwich (**₹55**)
• **🍛 Meals & Chinese:** Fried Rice (**₹50**), Veg Noodle (**₹60**), Singapuri Chowmeen (**₹70**), Chili Potato (**₹70**), Veg Hyderabadi Biryani (**₹70**), Pasta White/Red (**₹70**), Mix Pasta (**₹80**), Gravy Chaap (**₹60**), Chole Bhature/Matar Paneer (**₹60**), Hostel Thali (**₹100**)
• **🍳 Egg Zone & Drinks:** Boiled Egg (**₹10**), Omelette (**₹40**), Egg Curry (**₹60**) | Tea (**₹10**), Masala Tea/Coffee (**₹20**), Hot Milk (**₹30/₹40**), Cold Drinks (**₹10–₹40**)

💡 *Sidebar me **🍔 Canteen Menu** tab kholo—wahan har dish search aur filter bhi kar sakte ho!*`,
      nextSugg: "Tea Men's Cafe (College Upper Canteen) ka menu dikhao ☕",
    };
  }

  if (isTeaMen && !isHostel) {
    return {
      text: `![Tea Men's Cafe - College Upper Canteen Menu](/tea%20men%27s%20cafe.jpeg)

☕ **TEA MEN'S CAFE — COLLEGE MEI UPPER WAALI CANTEEN (OFFICIAL MENU)** 🏫✨

• **🍛 Lunch & Thaali:** Chhole Kulche (**₹60**), Paav Bhaji (**₹60**), Chhole Bhature (**₹70**), Chhole/Rajmah Rice (**₹70**), Veg Thaali (**₹80**), Deluxe Thaali (**₹120**)
• **🫓 Paranthas (with Pickle & Rayta):** Aaloo Pyaj (**₹50**), Paneer Pyaj (**₹70**)
• **🥟 Chinese Styles:** Fried Momos (**₹60**), Gravy Momos (**₹80**), French Fries (**₹60**), Plane Noodles (**₹60**), Singapori Noodles (**₹80**), Hakka Noodles (**₹90**), Spring Rolls (**₹70**), Chilly Potato (**₹70**), Honey Chilly Potato (**₹80**), Fried Rice (**₹70**)
• **🥟 Snacks & Rolls:** Samosa (**₹15**), Bread Pakoda/Crispy Roll (**₹20**), Aaloo Jumbo Patties (**₹30**), Paneer Patties (**₹40**), Samosa Chaat (**₹50**), Veg Roll (**₹50**), Paneer Roll (**₹60**), Paneer Cheez Roll / Pizza Pocket (**₹70**), McCain Burger (**₹60**), Cheez Burger (**₹80**)
• **🥪 Grilled Sandwiches (2pc):** Normal Cool (**₹35**), Veg Grill (**₹100**), Paneer Kulcha (**₹100**), Veg Cheez / Veg Paneer / Kulcha Cheez (**₹140**), Veg Paneer Cheez (**₹180**)
• **🥤 Drinks, Shikanji, Lassi & Shakes:** Tea (**₹10**), Lemon Tea (**₹20**), Coffee (**₹30**), Shikanji/Jaljeera/Ice Tea (**₹50–₹60**), Dahi Lassi (**₹60**), Shakes & Cold Coffee (**₹60–₹90**), Gulab Jamun (**₹20**), Mava Kulfi (**₹30**)

⚠️ **Important Note:** *Peak time me **CASH PAYMENT ONLY** chalta hai! Packing charges extra.*`,
      nextSugg: 'Boys hostel waali canteen ka menu dikhao 🍔',
    };
  }

  // Item-specific search across both canteens
  const matched = ALL_CANTEEN_ITEMS.filter(
    (it) => q.includes(it.name.toLowerCase()) || it.name.toLowerCase().split(/\s+/).some((w) => w.length > 3 && q.includes(w))
  );
  if (matched.length > 0 && !q.includes('canteen') && !q.includes('menu')) {
    const rows = matched.slice(0, 8).map((m) => `• **${m.name}** — **${m.price}** *(📍 ${m.canteenName})*`).join('\n');
    return {
      text: `🍔 **ABES Live Canteen Price Match Found!** 😋✨\n\n${rows}\n\nDonon canteens ka full menu dekhna hai toh niche click karo ya sidebar me **🍔 Canteen Menu** kholo! 👇`,
      nextSugg: 'Boys hostel waali canteen ka menu dikhao 🍔',
    };
  }

  return {
    text: `🍔 **ABES CAMPUS LIVE CANTEEN HUB (2 FULL MENUS UNLOCKED!)** ☕🔥

Hamare portal me ABES ki dono sabse famous canteens ka official rate-list live hai:
• 1️⃣ **🏫 Tea Men's Cafe (College Upper Waali Canteen):** Samosa (₹15), Tea (₹10), Chhole Bhature (₹70), Honey Chilly Potato (₹80), Lassi/Shakes/Cold Coffee (₹60–₹90), Deluxe Thaali (₹120)! *(Note: Peak time me Cash Only!)*
• 2️⃣ **🏠 K.J Cafe (Boys Hostel Waali Canteen):** Aloo Paratha (₹40), Veg/Paneer/Cheese Maggi (₹40–₹60), Kurkure & Tandoori Momos (₹75–₹90), Double Egg Roll (₹60), Hyderabadi Biryani (₹70), Omelette (₹40)!

Batao dost, abhi konsi canteen ka poora menu board kholna hai? 👇😋`,
    nextSugg: 'Boys hostel waali canteen ka menu dikhao 🍔',
  };
}

const LOCAL_FACULTY_DOSSIERS: Record<string, string> = {
  prerna: `![Dr. Prerana Mohapatra (Academic Profile)](/prerna1.jpeg) ![Dr. Prerana Mohapatra (Radiant Look)](/prerna2.jpeg)

✨ **MEET DR. PRERANA MOHAPATRA (PRM)** ✨
*Assistant Professor & CSE-2 Class Mentor-1 | ABES Engineering College* ⚡🌸
🔗 **Connect:** [LinkedIn](https://www.linkedin.com/in/dr-prerana-mohapatra-227563147) • 📸 [Instagram](https://www.instagram.com/prerana_mohapatra?rpxt=MWR5YmpnZ20zaXNsZg==)

> *"Effortlessly graceful, soft-spoken, aur class me unmatched academic brilliance!"* 📚💫

---
🌸 **THE VIBE (Elegance Meets Intellect)**
Sheer kindness aur academic royalty personified! 🌷 Inki class me kabhi wo terror wala mahaul nahi hota—calm, radiant, aur positive aura ke sath padhati hain. Power flow ho ya grid circuits, unka explain karne ka style itna sweet hai ki difficult cheezein bhi easy lagne lagti hain!

🏆 **THE 9+ CGPA ACADEMIC MASTERCLASS (Education)**
• 🎓 **Ph.D. in Power Electronics** | NIT Rourkela (2019 – Jun 2025) | **9.21 CGPA** ⚛️
• 📘 **Dual Degree (Power Systems & Power Electronics)** | ITER, Bhubaneswar | **9.64 CGPA** ⚡
• 🥇 **B.Tech in Electrical & Electronics Engineering** | SOA University | **9.65 CGPA** 🏆
• 🚪 **Verified Cabin:** Aryabhatta Block — 3rd Floor *(Department of Electrical & Electronic Engineering wing beside FIRE EXIT & Notice Board; Dr. Prerana Mohapatra desk cubicle inside)* 📍
• 🔋 **Research Focus:** PV Grid Integration, EV Charging Stations Control, Smart Microgrids & AI/ML in Power Engineering

💡 **CLASSROOM SURVIVAL GUIDE**
• ✅ **The Golden Rule:** Class me genuine focus rakho aur polite raho. Doubt chahe kitna bhi basic ho, ma'am bina gussa huye bohot respectfully samjha dengi! 🙋‍♀️💡
• ❌ **What to Avoid:** Unke gentle aur sweet tone ko casual mat lena—she holds an NIT Rourkela Ph.D. with deep technical depth! 🧠⚡`,

  divyanshi: `![Dr. Divyanshi Sharma (Profile)](/divyanshi1.jpeg) ![Dr. Divyanshi Sharma (At Desk)](/divyanshi2.jpeg)

✨ **MEET DR. DIVYANSHI SHARMA (DSH)** ✨
*Assistant Professor & CSE-2 Class Mentor-2 | ABES Engineering College* 🧪🌿
🔗 **Connect:** [LinkedIn](https://www.linkedin.com/in/dr-divyanshi-sharma-53606b73)

> *"The warmest soul on campus—endlessly patient, genuinely caring, aur har student ki ultimate guardian angel."* 🌸💚

---
🌸 **THE VIBE (Pure Kindness & Care)**
Kindness personified! 🌷 Ma'am lecture hall me aati hain toh aadha exam anxiety wahi khatam ho jata hai. Lab file pending ho, attendance short ho, ya formulas sar ke upar se nikal rahe hon—she listens with genuine empathy and guides you through! 🤝✨

🧪 **ACADEMIC MASTERY & 15+ YEARS DEDICATION**
• 🎓 **Ph.D. in Organic Chemistry** | Molecular bonds & green sustainability mastery ⚗️🔬
• 🏫 **Schooling:** AKP Inter College, Hapur 📚
• 🏛️ **ABES Engineering College:** Aug 2011 – Present *(15+ Years)*
• ⏳ **Previous Experience:** PIET Meerut, GBIT Meerut & S.S.V. (PG) College Hapur

💡 **CLASSROOM SURVIVAL GUIDE**
• ✅ **The Golden Rule:** Always be polite and truthful. Agar file complete nahi hui toh sach bolo—she values honesty over fake excuses! 📝✨
• ❌ **What to Avoid:** Unki sweetness ka misuse mat karna in exams or lab practicals! ⚠️`,

  shivam: `![Prof. Shivam Mittal](/shivam.jpeg)

✨ **MEET PROF. SHIVAM MITTAL** ✨
*Assistant Professor | ABES Engineering College* 🎒➡️👔
🔗 **Connect:** [LinkedIn](https://www.linkedin.com/in/shivam-mittal-408a31210)

> *"Jis college se padhai shuru ki, wahi podium sambhal liya—The Ultimate Campus Loyalty Loop!"* 🔄🏫

---
🌬️ **THE VIBE & CAMPUS LORE**
• 🍃 **Slim & Lean Physique:** High metabolism on turbo mode! Tez Ghaziabad ki hawa chali nahi ki student sochne lagte hain ki sir seedhe udke canteen pahuch jayenge 🌪️!
• 🔄 **Pure In-House Legend:** Last bench par baithkar notes lene se lekar front podium par attendance lene tak—student ID card se faculty lanyard tak ka safar bina campus badle pura kiya! 🪪✨
• 🤫 **The 12th Board Mystery:** *"Clear ho gaya, bas number mat poochna!"* 🤐❌

🎓 **THE ALMA MATER SPECIALIST (Education & Experience)**
• 🎓 **M.Tech in CSE** | ABES Engineering College (2024 – 2026) | **8.6 Grade** 📈💻
• ⚙️ **B.Tech in CSE** | ABESIT (2020 – 2024) | **7.6 Grade**
• ✈️ **Corporate Detour:** Ex-Auditor @ Cleartrip (Aug 2025 – Aug 2026 · 1 yr 1 mo) 🧾✈️

💡 **CLASSROOM SURVIVAL GUIDE**
• ✅ **The Golden Rule:** Faltu ke bahane mat banao—jo bahane tum soch rahe ho, wo 2 saal pehle unhone isi campus me khud invent kiye the! 🧠🎯
• ❌ **Fatal Mistake:** Proxy lagana ya bunk karne ke naye raste nikalna—home ground par unko outsmart karna impossible hai! 🚶‍♂️🚫`,

  vimal: `![Prof. Vimal Srivastava (Formal)](/vimal1.jpeg) ![Prof. Vimal Srivastava (Chill Mode)](/vimal2.jpeg)

✨ **MEET PROF. VIMAL SRIVASTAVA (VSV)** ✨
*Mathematics Professor | ABES Engineering College* 📐♾️
🔗 **Connect:** [LinkedIn](https://www.linkedin.com/in/vimal-srivastava-9585a5265)

> *"Derivations pe zero compromise, but off-topic roast aur comedy timing is pure peak entertainment!"* 🎙️⚡

---
🗣️ **THE SIGNATURE CATCHPHRASE**
👉 ***"Are you getting it?!"***
*(Dhyan se haan bolna... agar bina samjhe mundi hilayi toh sir chehra dekh kar pakad lenge! 👀😂)*

🎭 **THE CLASSROOM DUALITY & QUALIFICATIONS**
• 📚 **Mode 1 (Study Time):** Laser-focused chalkboard mastery. Ek step bhi derivation ka skip hua toh internal marks gaye! ✍️📏
• 😂 **Mode 2 (Chill Zone):** Pen neeche rakhte hi witty life advice, relatable roasts, aur spontaneous punchlines!
• 🏅 **Qualifications:** Ph.D. & M.Sc. in Mathematics | **GATE & UGC NET Qualified** 🎯
• ⏳ **Experience:** 21+ Years of Teaching Experience (ABES & ABESIT) | Numerical Analysis & ML Enthusiast 🤖

💡 **CLASSROOM SURVIVAL GUIDE**
• ✅ **Golden Rule:** Mute spectator mat bano—alert raho, *"Are you getting it?"* pe respond karo, aur register neat rakho! 📖✍️
• ❌ **Fatal Mistake:** Lambe numerical steps me dhyan bhatkana aur fir internals me tukke maarna! 💀`,

  kartika: `![Prof. Kartika Maheshwari](/kartika.jpeg)

✨ **MEET DR. KARTIKA MAHESHWARI (KM)** ✨
*Senior Assistant Professor | ABES Engineering College* 🎓🔭
🔗 **Connect:** [LinkedIn](https://www.linkedin.com/in/kartika-maheshwari-36178517b)

> *"Sweetest smile in the faculty lounge, sharpest red pen in the exam hall!"* ☕✍️

---
🚗 **THE VIBE & ACADEMIC PEDIGREE**
• 🚘 **Vibe:** Cruises to campus in her trusty **Tata Tigor** (Solid build, sensible choice, pure Indian engineering pride!). Super approachable aur doubts clear karne ke liye hamesha ready!
• 🎓 **Ph.D. in Material Science:** Delhi Technological University (DTU, 2017) ⚛️🧪
• 📚 **M.Sc. in Physics:** RKD College (2006 – 2008) 🌌
• 🏫 **Experience:** Over 15+ Years at ABES Engineering College (Jul 2009 – Present) 📈

💡 **CLASSROOM SURVIVAL GUIDE**
• ✅ **What gets you full marks:** Neat ray diagrams, proper quantum derivations, aur numerical answers ke aage unit likhna! 📐✨
• ❌ **What won't work:** Answer sheet ke end me emotional messages ya bina derivation ke direct formula likhna! 🙅‍♀️`,

  shailja: `![Ms. Shailja Varshney (Campus Look)](/shailja1.jpeg) ![Ms. Shailja Varshney (Aesthetic Look)](/shailja2.jpeg)

✨ **MEET MS. SHAILJA VARSHNEY (SHV)** ✨
*Assistant Professor | ABES Engineering College* 💻📱
🔗 **Connect:** [LinkedIn](https://www.linkedin.com/in/shailja-varshney-778ab91b5) • 📸 [Instagram](https://www.instagram.com/varshney.shailja?vrfl=MXkyMjJyY2NpZWo2OA==)

> *"Slides strictly line-by-line, syllabus bilkul by-heart, aur 24/7 aesthetic reel creator energy!"* 🎬📖

---
📱 **THE VIBE & ACADEMIC TRACK RECORD**
• 🤳 **Tech Faculty cum Creator:** PPT slides line-by-line word-for-word read out hongi, aur code derivation strictly textbook script ke according chalega!
• 🎓 **M.Tech in CSE:** Aligarh Muslim University (AMU, 2017–2019) | **8.8 CGPA** 💻
• ⚙️ **B.Tech in CSE:** Mangalayatan University, Aligarh (2011–2015) | **88%**
• 🏛️ **Experience:** ABES (Mar 2025 – Present) | Previously at ITS, Sunderdeep & RKGIT 📊
• 🚪 **Verified Cabin:** KC Block 3rd Floor — Directly in front of Physics Lab (KC-310) *(Top-Right blue plate; shared door with Nainsi Jain, Beena Srivastava & Ashtha Goyal)* 📍

💡 **CLASSROOM SURVIVAL GUIDE**
• ✅ **The Golden Rule:** PPT ki standard definitions ratta maar lo word-for-word, aur answer sheet me exact textbook lines likh ke aao—full marks pakke! 📝💯
• ❌ **Fatal Mistake:** Mid-lecture unscripted edge-case coding doubts ya complex pointer arithmetic puchna jo PPT slide par na ho! 🙅‍♂️⚡`,

  rahul: `![Mr. Rahul Singh](/rahul_singh.jpeg)
    
✨ **MEET MR. RAHUL SINGH (RS)** ✨
*Assistant Professor & CSE-2 Class Mentor-3 (AI) | ABES Engineering College* 🤖🐍

> *"AI human developers ko replace nahi karega, par AI smartly use karne wale engineer sabse aage rahenge."* 🧠⚡

---
🤖 **THE VIBE & DOMAIN MASTERY**
• **Subject:** Essentials of AI (25AI101)
• **Verified Cabin:** Aryabhatta Block — 1st Floor *(Walk through the dotted double glass doors near the FIRE EXIT sign & waiting benches to the Rahul Singh wooden desk cubicle)* 📍
• **Focus Areas:** Python Programming, Search Algorithms (A*, BFS, DFS), Knowledge Representation & Autonomous AI Agents 🚀
• **Classroom Survival Tip:** Practical Python implementation samjho aur state-space graph numericals step-by-step solve karo—full marks milenge! 💯`,
};

function matchVerifiedCabinChatQuery(qLower: string): { text: string; nextSugg: string } | null {
  if (
    (qLower.includes('prerna') || qLower.includes('prerana') || qLower.includes('mohapatra')) &&
    (qLower.includes('cabin') ||
      qLower.includes('aryabhata') ||
      qLower.includes('aryabhatta') ||
      qLower.includes('kahan') ||
      qLower.includes('where') ||
      qLower.includes('floor'))
  ) {
    return {
      text: `![Aryabhatta 3rd Floor EEE Dept Entrance](/cabins/aryabhatta-3f-eee-door.jpg) ![Dr Prerana Mohapatra Cabin Desk](/cabins/aryabhatta-3f-prerna-desk.jpg)\n\n🚪 **DR. PRERANA MOHAPATRA (PRM) CABIN — ARYABHATTA BLOCK, 3RD FLOOR** 📍\n\n• **Block & Floor:** **Aryabhatta Block**, **3rd Floor** (**Department of Electrical & Electronic Engineering** wing).\n• **Landmark:** Look for the burgundy **Department of Electrical & Electronic Engineering** board, green **FIRE EXIT** sign, fire extinguisher, waiting chairs & TV, then step through the glass doorway inside to the **Dr. Prerana Mohapatra** wooden desk cubicle.\n\n🧭 *Open **🧭 Cabins** from Overview or Sidebar for all teacher photos & 5-block map!*`,
      nextSugg: 'Rahul Singh sir ka cabin kahan hai?',
    };
  }
  if (
    qLower.includes('shreya') ||
    qLower.includes('sahani') ||
    qLower.includes('sahini') ||
    (/\bsys\b/.test(qLower) && (qLower.includes('web') || qLower.includes('cabin') || qLower.includes('mam') || qLower.includes('maam'))) ||
    qLower.includes('seep') ||
    (qLower.includes('ccpd') &&
      (qLower.includes('kahan') ||
        qLower.includes('where') ||
        qLower.includes('front') ||
        qLower.includes('floor') ||
        qLower.includes('cabin') ||
        qLower.includes('kc')))
  ) {
    return {
      text: `![KC Ground Floor Ms. Shreya Sahani WebD Cabin Opp CCPD](/cabins/kc-ground-shreya-webd.jpg)\n\n🚪 **MS. SHREYA SAHANI / SHREYA SAHINI (SYS • WEBD) CABIN — KC GROUND FLOOR (OPP. CCPD)** 📍\n\n• **Subject:** Web Designing Workshop I (25VA151 • KCLG-04)\n• **Exact Location:** Kalpana Chawla Block (KC), **Ground Floor** — directly **in front of the Centre for Career Planning & Development (CCPD)**.\n• **How to spot it:** Wooden glass-panel doorway beside the big white **ABES — STUDENTS EMPLOYABILITY ENHANCEMENT PROGRAM (SEEP)** wall board.\n\n🧭 *Open **🧭 Cabins** below the chat bar or in Sidebar to view all teacher photos & 5 campus blocks!*`,
      nextSugg: 'Dr. Prerana Mohapatra mam ka cabin kahan hai?',
    };
  }
  if (
    qLower.includes('rahul') &&
    (qLower.includes('cabin') ||
      qLower.includes('aryabhata') ||
      qLower.includes('aryabhatta') ||
      qLower.includes('kahan') ||
      qLower.includes('where') ||
      qLower.includes('floor'))
  ) {
    return {
      text: `![Aryabhatta 1st Floor Outside Glass Door](/cabins/aryabhatta-1f-door.jpg) ![Rahul Singh Cabin Desk](/cabins/aryabhatta-1f-rahul-desk.jpg)\n\n🚪 **MR. RAHUL SINGH (RS) CABIN — ARYABHATTA BLOCK, 1ST FLOOR** 📍\n\n• **Block & Floor:** **Aryabhatta Block** (Top-Left behind Raman/KC), **1st Floor**.\n• **Landmark:** Walk past the waiting chairs & wall TV toward the **double dotted glass doors next to the green FIRE EXIT sign**, then step inside to **Rahul Singh Sir's** wooden desk cubicle.\n\n🧭 *Open **🧭 Cabins** to view both real photos and the 5-block map!*`,
      nextSugg: 'Ms. Shailja Varshney ke baare me batao',
    };
  }
  if (
    qLower.includes('nainsi') ||
    qLower.includes('beena') ||
    qLower.includes('ashtha') ||
    (qLower.includes('physics lab') && qLower.includes('cabin'))
  ) {
    return {
      text: `![KC 3rd Floor Shared Cabin Door](/cabins/kc3-physics-front.jpg)\n\n🚪 **KALPANA CHAWLA (KC) BLOCK — 3RD FLOOR CABIN (OPP. PHYSICS LAB KC-310)** 📍\n\n• **Location:** Kalpana Chawla Block (KC), **3rd Floor** — directly **in front of Applied Physics Lab (KC-310)** across the corridor.\n• **4 Blue Door Nameplates:**\n  1. **Top-Left:** Nainsi Jain\n  2. **Bottom-Left:** Beena Srivastava\n  3. **Top-Right:** Shailja Varshney (SHV)\n  4. **Bottom-Right:** Ashtha Goyal\n\n🧭 *Open **🧭 Cabins** from Overview or Sidebar for all 5 blocks & photo guides!*`,
      nextSugg: 'Ms. Shailja Varshney ke baare me batao',
    };
  }
  return null;
}

// ============================================================================
// SECTION CSE-8 OFFICIAL FACULTY DOSSIERS (FROM CSE-8 TIMETABLE w.e.f 28.10.2026)
// ============================================================================
const CSE8_FACULTY_DOSSIERS: Record<string, string> = {
  mayank_kushwaha: `✨ **MEET MR. MAYANK KUSHWAHA (MYK)** ✨
*Assistant Professor & CSE-8 Class Mentor-1 | Applied Sciences & Mechanical Engg.* ⚙️🔩
📚 **Subjects:** Basics of Mechanical & Automation Engg. (25ME101) • Digital Manufacturing Lab (25ME151) • Mentor-Mentee (RJ-204)

> *"Workshop precision pe zero compromise, but concept samjhane ka style ekdum crystal clear!"* ⚙️🔧

---
⚙️ **THE VIBE & LAB EXPERTISE**
• **Classroom Energy:** Highly practical, structured aur concept-first! Machines aur mechanisms ko textbook diagrams se bahar nikal kar real-world industrial automation se relate karte hain.
• **Core Domain:** Digital Manufacturing, Automation Systems, CAD/CAM, Lathe & 3D Prototyping.
• **Class Mentor Role:** CSE-8 ke Mentor-1 hain—attendance problems, lab file deadlines, aur academic queries ko patiently resolve karte hain.

💡 **CLASSROOM SURVIVAL GUIDE**
• ✅ **The Golden Rule:** Digital Mfg Lab (VB Block) me safety protocols follow karo, workshop files time pe check karao, aur mechanical diagrams clean banao!
• ❌ **Fatal Mistake:** Lab session late join karna ya workshop machines ke sath careless hona!`,

  bhanumati_panda: `✨ **MEET DR. BHANUMATI PANDA (BP)** ✨
*Professor & CSE-8 Class Mentor-2 | Applied Sciences & Humanities* 📐♾️
📚 **Subjects:** Fundamentals of Linear Algebra and Statistics (25AS102 • FLAS) • Class Mentor-2

> *"Matrices aur Eigenvalues ka step-by-step masterclass—endlessly patient aur har student ka doubt clear karti hain!"* 📐✨

---
🎓 **THE VIBE & ACADEMIC MASTERY**
• **Teaching Aura:** Extremely calm, graceful, aur methodical. Row echelon form ho, vector spaces hon ya statistical distributions, board pe har derivation step-by-step likhti hain taaki backbencher ko bhi samajh aaye.
• **Domain:** Linear Algebra, Matrix Decompositions, Probability & Engineering Statistics.
• **Mentorship:** Class Mentor-2 for CSE-8—academic counseling aur subject doubts me 100% approachable!

💡 **CLASSROOM SURVIVAL GUIDE**
• ✅ **The Golden Rule:** Class me alert raho, derivations step-by-step notebook me utaaro, aur doubts poochne me jhijhako mat.
• ❌ **Fatal Mistake:** Regular practice miss karna aur last night cramming pe depend hona—matrices me practice hi marks dilati hai!`,

  shahbaz_alam: `✨ **MEET MR. SHAHBAZ ALAM (SA)** ✨
*Assistant Professor | Electronics & Communication Engineering* ⚡🔌
📚 **Subjects:** Basics of Electronics Engg. (25EC101) • Basic Electronics Lab (25EC151 in BH-115 & BH-216)

> *"PN-junction se lekar Op-Amps tak, circuit diagrams board pe ekdum neat aur crystal sharp!"* ⚡🔬

---
🔌 **THE VIBE & ELECTRONICS MASTERY**
• **Teaching Style:** Circuit-first clarity! Diode characteristics, BJT biasing, aur logic gates ko step-by-step derivations aur circuit wave diagrams se live illustrate karte hain.
• **Lab Presence:** BH-115 & BH-216 labs me breadboard wiring, multimeter readings aur CRO wave observation ko khud guide karte hain.

💡 **CLASSROOM SURVIVAL GUIDE**
• ✅ **The Golden Rule:** Diode & Op-Amp formulas neat pen se likho, circuit diagrams me arrows aur polarities clear rakho, aur lab breadboard connections khud banao!
• ❌ **Fatal Mistake:** Formula me signs (+ / -) galat likhna aur lab CRO readings me tukka lagana!`,

  aditya_vats: `✨ **MEET MR. ADITYA VATS (AV)** ✨
*Assistant Professor | Computer Science & Engineering* 💻🚀
📚 **Subjects:** Programming in C++ (25CS101) • C++ Lab Group-1 (25CS151 in KCLG-05)

> *"Pointers, dynamic memory aur OOPs concepts ko real-world scenarios se connect karke code karwate hain!"* 🖥️🔥

---
💻 **THE VIBE & CODING MASTERY**
• **Classroom Dynamic:** Modern, developer-centric approach! C++ syntax ke saath-saath memory pointers, constructor overloading, aur inheritance hierarchy ko logic-first samjhate hain.
• **Lab Focus:** KCLG-05 me practical debugging, segmentation fault handling, aur direct compiler errors fix karne me master guide hain.

💡 **CLASSROOM SURVIVAL GUIDE**
• ✅ **The Golden Rule:** Code ko khud type karke compile karo, dry-run tracer table banao, aur lab evaluations me code logic confident explain karo!
• ❌ **Fatal Mistake:** Code copy-paste karke logic na samajhna—viva me cross-questioning me fas jaoge!`,

  shruti_singh: `✨ **MEET DR. SHRUTI SINGH (SRS)** ✨
*Assistant Professor | Applied Sciences & Humanities* 🎙️🌟
📚 **Subjects:** Soft Skills (25HU101) • Professional Communication Lab (25HU151 in KC-510)

> *"Corporate presentation ethics aur confident speaking skills sikhane me unmatched guidance!"* 🗣️✨

---
🌟 **THE VIBE & COMMUNICATION EXCELLENCE**
• **Aura:** Energetic, encouraging aur motivating! Interview etiquette, GD strategies, aur professional voice modulation ko interactive activities se sikhate hain.
• **Lab Guidance:** KC Block 5th Floor (KC-510) lab me speech drills aur phonetic articulation sessions conduct karti hain.

💡 **CLASSROOM SURVIVAL GUIDE**
• ✅ **The Golden Rule:** Hesitation chhodo aur speaking activities me volunteer karo. Formal vocabulary aur confidence improve karne ka best platform hai!
• ❌ **Fatal Mistake:** Group discussion me silent baithna ya unprofessional body language dikhana!`,

  shweta_sharma: `✨ **MEET DR. SHWETA SHARMA (SSH)** ✨
*Associate Professor & Academic Program Coordinator (APC) | Humanities* 💡🎨
📚 **Subjects:** Design Thinking, Innovation & Entrepreneurship (25HU102)

> *"Problem-solving beyond the textbook—har prototype me student creativity ko spotlight karti hain!"* 🚀🧠

---
💡 **THE VIBE & INNOVATION LEADERSHIP**
• **Role:** Academic Program Coordinator (APC) for 1st Year.
• **Domain:** Human-Centered Design, Empathy Mapping, Ideation & Startup Prototyping.
• **Classroom Dynamic:** Brainstorming workshops, sticky note canvases, aur out-of-the-box thinking challenges!

💡 **CLASSROOM SURVIVAL GUIDE**
• ✅ **The Golden Rule:** Empathy map aur problem statement sheets me genuine observations likho; creative prototypes ko full credit milta hai!
• ❌ **Fatal Mistake:** Generic, copy-pasted business ideas submit karna!`,

  rohit_pratap: `✨ **MEET MR. ROHIT PRATAP SINGH (RPS)** ✨
*Workshop Instructor | Applied Computing* 🌐🎨
📚 **Subjects:** Web Designing Workshop I (25VA151 in KC-509)

> *"HTML5, modern CSS styling aur responsive UI layout building ka hands-on studio experience!"* 💻✨

---
🌐 **THE VIBE & WEB DESIGN EXCELLENCE**
• **Teaching Approach:** Hands-on frontend development! Flexbox, Grid, semantic HTML5 tags aur responsive layouts live browser me build karwate hain.
• **Lab Location:** KC-509 Computer Lab.

💡 **CLASSROOM SURVIVAL GUIDE**
• ✅ **The Golden Rule:** Clean visual hierarchy banao, mobile responsiveness check karo, aur mini-portfolio project ready rakho!`,

  mayank_mittal: `✨ **MEET MR. MAYANK MITTAL (MML)** ✨
*Assistant Professor | Computer Science & Engineering* 🖥️⚡
📚 **Subjects:** Programming in C++ Lab Group-2 (25CS151 in KCLG-06)

> *"KCLG-06 lab me har student ke terminal pe jakar bug solve karne wale dedicated guide!"* 🔍💻

---
⚡ **THE VIBE & LAB PROFICIENCY**
• **Focus:** Practical coding drills, algorithmic edge cases, aur error analysis.
• **Lab Guide:** KCLG-06 Lab session coordinator for Group-2 students.

💡 **CLASSROOM SURVIVAL GUIDE**
• ✅ **The Golden Rule:** Syntax errors se ghabrao mat, terminal par code run karke check karo, aur code comments add karo!`,
};

const CORE_CAMPUS_JOKES: string[] = [
  "ABES me attendance 74.9% hona aur Titanic ka doobna... dono me dard bilkul barabar hota hai! 💀🚢",
  "8:50 AM lecture ka eternal rule: Aankhein khuli hain par aatma abhi bhi rajai ke andar so rahi hai! 😴🛌",
  "Hostel mess ka paneer: Rubber aur Ambuja cement ka aisa secret mix jo ISRO wale rocket shield me use kar lein! 🧀🧪",
  "Vimal Sir in class: 'Are you getting it?!' Backbenchers: 'Yes sir!' (Jabki board pe konsa planet chal raha hai kisi ko nahi pata) 🤣📐",
  "Shivam Sir ki metabolism speed: Ghaziabad me tez hawa chali nahi ki sir bina chaley seedhe canteen pahuch jaate hain! 🌪️🏃‍♂️",
  "Internal exam ki answer sheet ka aakhiri panna: 'Ma'am please pass kar dena, warna papa dukan pe bitha denge!' 😭📝",
  "Proxy lagana ABES me ek extreme adventure sport hai... Pakde gaye toh pura semester mentor cabin me darshan dena padta hai! ⚠️👀",
  "C++ Lab me student: 'Ma'am code nahi chal raha!' Shailja Ma'am: 'Beta PPT ki line word-to-word likho, compiler bhi wahi padhta hai!' 🖥️💅",
  "Canteen wale bhaiya: 'Bhaiya samosa-chai 2 minute me aa raha hai!' (Woh 2 minute B.Tech degree ke baad aate hain) ☕⏳",
  "Assignment submission deadline aur bhukamp... dono bina bataye aate hain aur zindagi hila ke chale jaate hain! 🏃‍♂️⚡",
  "Library AC room ka asli istemal: Padhai 5%, Instagram reels 35%, aur sukoon ki neend 60%! 📚💤",
  "Mini drafter khareedte waqt laga tha Tony Stark banenge... pehli sheet banate hi drafter ka screw dhila ho gaya! 📐😭",
  "Safe bunk calculator dekh ke: 'Arre 2 class aur bunk kar sakte hain!' Agle hafte: 'Shortage list me top 5 me naam aa gaya!' 💀📊",
  "Hostel gate shaam 7:00 baje: Warden ki nazar S-400 missile radar se bhi tez scan karti hai! ⏰👀",
  "Placement Group Discussion: Ek topper fluent English bolta hai, baaki 8 log 'I totally agree with Point #2' bolke nikal lete hain! 💼😂",
  "Hostel Wi-Fi ka golden rule: Jab Netflix chalao toh 2G, jab exam khatam ho jaye toh 5G! 📶💀",
  "Kartika Ma'am ki class me ray diagram bina scale ke bana diya... Ma'am ne red pen se poori copy pe laser beam chala di! 🔭✍️",
  "Prerana Ma'am itni politely daant-ti hain ki student ko 10 minute baad samajh aata hai ki beizzati hui thi ya tareef! 🌸⚡",
  "Divyanshi Ma'am ke samne jhootha bahana banana paap hai... Ma'am shakal dekh ke bata deti hain ki file ghar pe nahi, bani hi nahi hai! 🧪💚",
  "Shivam Sir ke samne bunk ka bahana: 'Sir medical store gaya tha!' Sir: 'Beta jis medical store ka tu naam le raha hai, wahan main 4 saal chai pi chuka hu!' 🔄😎",
];

function build250JokesCatalog(): string[] {
  const catalog = [...CORE_CAMPUS_JOKES];
  const subjects = [
    "Maths (FLAS) ke matrices me", "Applied Physics ke quantum mechanics me", "C++ pointers aur linked list me",
    "Basic Electrical ke Norton theorem me", "CAD Lab ke isometric projection me", "EVS ke ecosystem diagram me",
    "Soft Skills ke group discussion me", "AI Python ke search algorithms me", "Design Thinking ke empathy map me",
    "Electronics ke PN-junction diode me", "Subah 8:50 AM ke first lecture me", "RJ-102 ke last bench par",
    "KC Block ke 3rd floor lab me", "Hostel mess ke Sunday special lunch me", "MT-2 ke seating arrangement me"
  ];
  const setups = [
    "jab backbencher ne pehli baar haath uthaya", "jab topper ne extra sheet maangi", "jab HOD ki sudden raid padi",
    "jab dost ne galat roll number pe proxy bol di", "jab projector achanak band ho gaya", "jab attendance 74.8% pe atak gayi",
    "jab bina file check karaye viva dene pahuch gaye", "jab samosa khate waqt mentor ne pakad liya", "jab raat ke 3 baje Maggi banate waqt warden aa gaya",
    "jab coding lab me semicolon gayab ho gaya", "jab exam me padosi ki copy se pura answer galat chaap liya", "jab AC chalane ke liye remote chhupa diya",
    "jab Lunch break 12:20 se pehle tiffin khol liya", "jab PUE exam me wahi question aa gaya jo chhod diya tha", "jab calculator radian mode me reh gaya"
  ];
  const punchlines = [
    "tab pata chala ki engineering me kismat aur logic dono holiday pe rehte hain! 😂💀",
    "pura hall shant ho gaya aur Vimal sir bole: 'Are you getting it?!' 🤣⚡",
    "dost bola: 'Bhai agle semester fir se sath me padhenge!' 😭🫂",
    "toh aisa laga jaise Shinigami ne Death Note me roll number likh diya ho! 📓💀",
    "aur peeche se aawaz aayi: 'Bhai safe bunk calculator check kar, abhi 1 bacha hai!' 🛡️😎",
    "tabhi dimaag ne Error 404 dekar sleep mode on kar liya! 😴💻",
    "aur canteen wale bhaiya ki chai bhi thandi pad gayi! ☕🔥",
    "toh poora CSE-2 section has-has ke lotpot ho gaya! 🎉🤣",
    "aur mentor ne bola: 'Beta parents ko phone lagao abhi!' 📞😱",
    "tab samajh aaya ki B.Tech sirf ek degree nahi, pura survival show hai! 🎬🏆"
  ];
  let idx = 0;
  for (let s = 0; s < subjects.length; s++) {
    for (let st = 0; st < setups.length; st++) {
      if (catalog.length >= 255) break;
      catalog.push(`😂 **Campus Joke #${catalog.length + 1}:** ${subjects[s]} ${setups[st]}... ${punchlines[(s + st + idx) % punchlines.length]}`);
      idx++;
    }
  }
  return catalog;
}

const ALL_250_JOKES = build250JokesCatalog();

// Categorized Suggestions Pools (1st Option: IMPORTANT / ACADEMIC • 2nd Option: CASUAL / BOYS BANTER)
const CSE8_IMPORTANT_SUGGESTIONS: string[] = [
  'C++ Assignment 2 & 3 Solved 💻',
  'CSE-8 ka live timetable dikhao ⏰',
  'Mr. Mayank Kushwaha ke baare me batao',
  'Dr. Bhanumati Panda ke baare me batao',
  'Mr. Shahbaz Alam ke baare me batao',
  'Safe bunk & SGPA kaise check karu? 🧮',
  'Solve full AI MT2 paper',
  'Solve full C++ MT2 paper',
  'Solve full Maths MT2 paper',
  'Solve full Physics MT2 paper',
  'Kya 50 LPA ka package lagta hai?',
  '15+ LPA crack karne ka roadmap kya hai?',
];

const CSE2_IMPORTANT_SUGGESTIONS: string[] = [
  'C++ Assignment 2 & 3 Solved 💻',
  'Solve full AI MT2 paper',
  'Solve full Maths MT2 paper',
  'Solve full Physics MT2 paper',
  'Solve full C++ MT2 paper',
  'Solve full BEE MT2 paper',
  'Safe bunk & SGPA kaise check karu? 🧮',
  'Kya 50 LPA ka package lagta hai?',
  '15+ LPA crack karne ka roadmap kya hai?',
  'Prof. Vimal Srivastava ke baare me batao',
  'Prof. Shivam Mittal ki lore batao',
  'Dr. Prerana Mohapatra ka profile dikhao',
  'Boys hostel waali canteen ka menu dikhao 🍔',
  "Tea Men's Cafe (College Upper Canteen) ka menu dikhao ☕",
  'Aaj ka live lecture & room kya hai? ⏰',
];

const COMMON_CSE_IMPORTANT_SUGGESTIONS: string[] = [
  'Show all uploaded files 📂',
  'C++ Assignment 2 & 3 Solved 💻',
  'End-Term PYQs & Academic Calendar 📅',
  'Solve full AI MT2 paper',
  'Solve full Maths MT2 paper',
  'Solve full Physics MT2 paper',
  'Solve full C++ MT2 paper',
  'Solve full BEE MT2 paper',
  'Safe bunk & SGPA kaise check karu? 🧮',
  'ABES Cabin Navigator dikhao 🧭',
  'Boys hostel waali canteen ka menu dikhao 🍔',
  '15+ LPA crack karne ka roadmap kya hai?',
];

const BOYS_CASUAL_TALK_SUGGESTIONS: string[] = [
  'Crush ko propose kaise karu bhai? 😏',
  'Crush ke liye ek nayi shayari sunao 💖',
  'Bhai proxy lagane ka koi ninja hack bata 🤫',
  'Ek kadak engineering shayari sunao ⚡',
  'Class bunk karke canteen me kya khayein? 🍔',
  'Dosti aur yaari wali ek shayari sunao 🤝',
  'Single laundo ke liye koi kadak motivation de 😂🔥',
  'Hostel me ladko ka kya scene chal raha hai? 😂',
  'Dard bhari breakup shayari sunao 💔',
  'Ek ekdum kadak campus roast sunao 🤣',
  'Boss ikA ki Shinigami shayari sunao 🍎',
  'Bhai thodi college gossip batao ☕',
  'Class me neend aaye toh kya karein? 😴',
  'Backbenchers ka secret survival rule kya hai? 😎',
  'Bhai weekend pe kya scene banayein? 🎮',
];

const GIRLS_CASUAL_TALK_SUGGESTIONS: string[] = [
  'Campus me sabse acchi coffee kahan milti hai? ☕✨',
  'Crush ke liye ek cute shayari sunao 💖',
  'Boring class me timepass kaise karein? 😴',
  'Ek pyari si campus dosti shayari sunao 🌸',
  'Aao thodi college gossips karte hain 🎧',
  'Thoda mood fresh karo ek mast joke se 😂',
  'Hostel room decor aur study aesthetic tips 🌸',
  "Tea Men's Cafe pe best snacks kya hain? 🥪",
  'Boss ikA ki mysterious shayari sunao 🍎✨',
];

const MASTER_SUGGESTION_POOL: string[] = [
  ...CSE2_IMPORTANT_SUGGESTIONS,
  ...CSE8_IMPORTANT_SUGGESTIONS,
  ...BOYS_CASUAL_TALK_SUGGESTIONS,
  ...GIRLS_CASUAL_TALK_SUGGESTIONS,
];

// ============================================================================
// ALL 10 SUBJECTS — OFFICIAL MT-2 SOLVED ANSWER KEY DATABASE
// ============================================================================
const MT2_MASTER_VAULT: Record<string, { title: string; code: string; file: string; intro: string; q: Record<string, string> }> = {
  ai: {
    title: 'Essentials of AI',
    code: '25AI101',
    file: '/papers/sem1/ai_mt2.jpg',
    intro: 'Python, Propositional/Predicate Logic, AI Knowledge Cycle & Search Strategies (BFS, DFS, A*) solved step-by-step! 🤖🐍',
    q: {
      '1a': `### 📌 Q.1(a) Key Characteristics of Python Programming Language 🐍
• **Answer & Concept:** Python is an interpreted, high-level, dynamically typed language. It emphasizes code readability through indentation and supports Object-Oriented, Functional, and Procedural paradigms with automatic garbage collection and a massive standard library.
• **🚀 Real Application:** Used to build backend AI microservices that connect ML models to a React/TypeScript frontend.`,
      '1b': `### 📌 Q.1(b) Python Loop to Print Even Numbers Between 1 and 10 🔢
> \`for i in range(2, 11, 2):\`
> \`    print(i)\`
• **Concept:** \`range(2, 11, 2)\` starts at 2 and steps by 2, generating \`2, 4, 6, 8, 10\` directly.`,
      '1c': `### 📌 Q.1(c) Python Program to Display "Hello, World!" 💻
> \`print("Hello, World!")\`
• **Concept:** \`print()\` outputs the string literal directly to the standard console.`,
      '1d': `### 📌 Q.1(d) Differentiate Between Propositional Logic and Predicate Logic 🧠
• **Propositional Logic:** Deals with whole declarative statements evaluating to **True/False** using **AND, OR, NOT** (cannot express object variables).
• **Predicate Logic (First-Order Logic):** Uses **variables, predicates, and quantifiers** (Universal **∀ "For all"** and Existential **∃ "There exists"**) to map complex relationships.`,
      '1e': `### 📌 Q.1(e) Types of Problems in AI 🤖
• **1. Search Problems:** Finding an optimal path from initial state to goal state.
• **2. Classification & Regression:** Predicting categories or continuous values from data.
• **3. Planning:** Sequencing automated actions to achieve a complex goal.
• **4. Optimization:** Finding the best solution under resource constraints.`,
      '2a': `### 📌 Q.2(a) Various Types of Python Packages 📦
• **1. Standard Library Packages:** Built natively into Python (e.g., \`math\`, \`datetime\`, \`json\`).
• **2. Third-Party Packages:** Installed via \`pip\` (e.g., **NumPy** for arrays, **Pandas** for data analysis, **TensorFlow** for neural networks).`,
      '2b': `### 📌 Q.2(b) Various Types of Operators in Python with Examples ➕⚡
• **Arithmetic:** \`+, -, *, /, //, %\` (e.g., \`10 % 3 = 1\`).
• **Relational:** \`==, !=, >, <, >=, <=\` (e.g., \`5 >= 3\` is \`True\`).
• **Logical:** \`and, or, not\` (e.g., \`True and False\` is \`False\`).
• **Assignment:** \`=, +=, -=\` (e.g., \`x += 5\`).
• **Bitwise:** \`&, |, ^\` (e.g., \`5 & 3 = 1\`).`,
      '2c': `### 📌 Q.2(c) Python Program to Check Prime Number Using User-Defined Function 🧮
> \`def is_prime(n):\`
> \`    if n <= 1: return False\`
> \`    for i in range(2, int(n**0.5) + 1):\`
> \`        if n % i == 0: return False\`
> \`    return True\`
> \`num = 29\`
> \`print(f"{num} is prime" if is_prime(num) else f"{num} is not prime")\`
• **Concept:** Checking up to **√n (\`n**0.5\`)** reduces time complexity from **O(n)** to **O(√n)**.`,
      '3a': `### 📌 Q.3(a) Output of Code (Sum of First 10 Natural Numbers) 📊
• **Calculation:** \`range(1, 11)\` sums integers \`1 + 2 + ... + 10 = 55\`.
> **Output:** \`Sum of first 10 natural numbers: 55\``,
      '3b': `### 📌 Q.3(b) (i) Datatypes in Python & (ii) List Loop Output 🐍
• **(i) Datatypes:** **Numeric** (\`int: 53\`, \`float: 3.14\`), **Sequence** (\`str: "ikA"\`, \`list: [1,2,3]\`, \`tuple: (10,20)\`), **Mapping** (\`dict: {"id": 53}\`), **Boolean** (\`bool: True\`).
• **(ii) Output of \`[10, 20, 30, 40, 50]\` Loop:** Prints **10, 20, 30, 40, 50** on separate lines because \`print()\` ends with \`\\n\`.`,
      '4a': `### 📌 Q.4(a) AI Knowledge Cycle and Its 5 Components 🔄🧠
• **1. Perception** (Sensors/Input) ➔ **2. Learning** (Adapting from past data) ➔ **3. Knowledge Representation & Reasoning** (Logical inference) ➔ **4. Planning** (Action sequencing) ➔ **5. Execution** (Acting on environment).`,
      '4b': `### 📌 Q.4(b) Uninformed vs. Informed Search Strategies in AI 🔍🗺️
• **Uninformed (Blind) Search:** No domain heuristic; searches exhaustively. *Examples:* **BFS (Breadth-First Search), DFS (Depth-First Search)**.
• **Informed (Heuristic) Search:** Uses heuristic function **h(n)** to estimate cost to goal, drastically speeding up search. *Examples:* **A* Search, Greedy Best-First Search**.`,
    },
  },
  ds: {
    title: 'Programming in C++ / DSA',
    code: '25CS101',
    file: '/papers/sem1/ds_mt2.jpg',
    intro: '2D Matrices, Loops, Palindrome, Pyramid Patterns & NxN Matrix Multiplication solved in C/C++! 💻⚡',
    q: {
      '1a': `### 📌 Q.1(a) Condition for Diagonal Elements of Square Matrix of Order N 📐
• **Main Diagonal:** Row index equals column index (\`i == j\`).
• **Anti-Diagonal:** Row index plus column index equals \`N - 1\` (\`i + j == N - 1\`).`,
      '1b': `### 📌 Q.1(b) C Program to Print Natural Numbers from 10 to 100 🔢
> \`#include <stdio.h>\`
> \`int main() {\`
> \`    for(int i = 10; i <= 100; i++) printf("%d ", i);\`
> \`    return 0;\`
> \`}\``,
      '1c': `### 📌 Q.1(c) Define a 2-D Array 📊
• **Answer:** An array of arrays stored in contiguous memory representing tabular data in rows and columns (\`arr[row][col]\`).`,
      '1d': `### 📌 Q.1(d) Compare if-else-if Ladder and switch Case ⚖️
• **if-else-if Ladder:** Evaluates ranges (\`>\`, \`<\`), floats, and multi-variable boolean expressions sequentially.
• **switch Case:** Evaluates a single integer/character expression against fixed constants using a fast jump table.`,
      '1e': `### 📌 Q.1(e) Syntax for WHILE Loop 🔄
> \`while (condition) { /* statements */ }\``,
      '2a': `### 📌 Q.2(a) C Program to Check Whether a Number is Palindrome 🔄🔢
> \`#include <stdio.h>\`
> \`int main() {\`
> \`    int n, orig, rev = 0;\`
> \`    scanf("%d", &n); orig = n;\`
> \`    while (n != 0) { rev = rev * 10 + (n % 10); n /= 10; }\`
> \`    printf(orig == rev ? "Palindrome" : "Not Palindrome");\`
> \`    return 0;\`
> \`}\``,
      '2b': `### 📌 Q.2(b) Differentiate Between Break and Continue with Program 🛑⏭️
• **Break:** Terminates the entire loop immediately.
• **Continue:** Skips only the current iteration and jumps to the next loop cycle.
> \`for(int i=1; i<=5; i++) { if(i==2) continue; if(i==4) break; printf("%d ", i); } // Output: 1 3\``,
      '2c': `### 📌 Q.2(c) Differentiate Between while and do-while Loop 🔄
• **while (Entry-Controlled):** Condition checked first; 0 minimum executions if false.
• **do-while (Exit-Controlled):** Body executes first, condition checked at end; guarantees **at least 1 execution**.`,
      '3a': `### 📌 Q.3(a) C++ Program to Print Inverted Pyramid Star Pattern ⭐
> \`#include <iostream>\`
> \`using namespace std;\`
> \`int main() {\`
> \`    int rows = 5;\`
> \`    for(int i = rows; i >= 1; --i) {\`
> \`        for(int s = 0; s < rows - i; ++s) cout << " ";\`
> \`        for(int j = 1; j <= (2 * i - 1); ++j) cout << "*";\`
> \`        cout << endl;\`
> \`    }\`
> \`    return 0;\`
> \`}\``,
      '3b': `### 📌 Q.3(b) C++ Program to Multiply Two Matrices of Order NxN 🧮
> \`for(int i=0; i<N; i++)\`
> \`  for(int j=0; j<N; j++) {\`
> \`    res[i][j] = 0;\`
> \`    for(int k=0; k<N; k++) res[i][j] += mat1[i][k] * mat2[k][j];\`
> \`  }\`
• **Concept:** Uses 3 nested loops (**O(N³)** complexity) computing the dot product of row \`i\` and column \`j\`.`,
      '4a': `### 📌 Q.4(a) Use of default in switch & C++ Calculator Program 🧮
• **default:** Catch-all fallback executed when no \`case\` matches the input operator.
> \`switch(op) { case '+': cout << a+b; break; case '-': cout << a-b; break; case '*': cout << a*b; break; case '/': if(b!=0) cout << a/b; break; default: cout << "Invalid Operator"; }\``,
      '4b': `### 📌 Q.4(b) C++ Program to Print Grades as per Percentage Criteria 🏆
> \`if (M > 90 && M <= 100) cout << "A+";\`
> \`else if (M > 80) cout << "A"; else if (M > 70) cout << "B+";\`
> \`else if (M > 60) cout << "B"; else if (M > 50) cout << "C"; else cout << "F";\``,
    },
  },
  dt: {
    title: 'Design Thinking, Innovation & Entrepreneurship',
    code: '25HU102',
    file: '/papers/sem1/dt_mt2.jpg',
    intro: 'Shadowing, HMW, SCAMPER, Royal Enfield, IDEO Water Pump & GE VScan Case Studies decoded! 💡🚀',
    q: {
      '1a': `### 📌 Q.1(a) Explain Shadowing in Empathy Research 🕵️‍♂️
• **Answer:** Observing users in their natural environment while they perform daily tasks without interfering or asking questions to uncover unarticulated habits and pain points.`,
      '1b': `### 📌 Q.1(b) Three Essential Components of "HMW" (How Might We) Questions 💡
• **1. The Action (Verb)** + **2. The Target User/Subject** + **3. The Desired Impact/Outcome**.`,
      '1c': `### 📌 Q.1(c) Main Aim of Launching BigBasket 🍅🛒
• **Answer:** To eliminate the urban pain point of crowded grocery shopping by delivering fresh fruits, vegetables, and essentials directly to customers' doorsteps.`,
      '1d': `### 📌 Q.1(d) At Which Stage of Design Thinking Does Testing Occur? 🧪
• **Answer:** At the **5th stage** (**Empathize ➔ Define ➔ Ideate ➔ Prototype ➔ Test**), acting as an iterative feedback loop.`,
      '1e': `### 📌 Q.1(e) What is Low-Fidelity Prototyping? 📝
• **Answer:** Creating quick, inexpensive paper sketches, cardboard mockups, or basic wireframes to validate concepts early (*"Fail fast, fail cheap"*).`,
      '2a': `### 📌 Q.2(a) Characteristics of Effective Design Thinking Tools 🛠️
• **User-Centric, Highly Visual, Collaborative, and Iterative** (e.g., Empathy Maps, Journey Maps, Miro/Figma boards).`,
      '2b': `### 📌 Q.2(b) SCAMPER Method in Creative Problem-Solving 🎒⚡
• **S**ubstitute • **C**ombine • **A**dapt • **M**odify/Magnify • **P**ut to another use • **E**liminate • **R**everse/Rearrange.`,
      '2c': `### 📌 Q.2(c) How Low-Fidelity & High-Fidelity Prototyping Complement Each Other 🔄
• **Low-Fi (Paper Sketches):** Fast conceptual & usability validation.
• **High-Fi (Clickable Figma/Code):** Detailed functional, aesthetic, and technical validation.`,
      '3a': `### 📌 Q.3(a) Case Study: How Royal Enfield Became a Worldwide Lifestyle Brand 🏍️🏔️
• Empathized with riders: fixed engine reliability (UCE engine) while doubling down on the signature **"Thump"**, retro nostalgia, and riding communities (**Rider Mania, Himalayan Odyssey**)—shifting from selling bikes to selling a **Biker Lifestyle**.`,
      '3b': `### 📌 Q.3(b) Case Study: IDEO Human-Centered Design (HCD) in Developing the Water Pump 💧🌾
• Observed rural farmers on-site and designed a low-cost, foot-operated **Treadle Pump** using locally repairable bamboo/cycle parts—prioritizing **Affordability, Ergonomics & Local Maintenance**.`,
      '4a': `### 📌 Q.4(a) 5-Stage Design Thinking Model in GE VScan Pocket Ultrasound 🩺📱
• **1. Empathize** (Rural clinics lacked bulky machines) ➔ **2. Define** (Pocket-sized portable ultrasound) ➔ **3. Ideate** (Flip-phone form factor) ➔ **4. Prototype** (Handheld clamshell mockups) ➔ **5. Test** (Refined thumb controls with rural doctors).`,
      '4b': `### 📌 Q.4(b) Convergent vs. Divergent Thinking in Design Thinking 🔀🎯
• **Divergent Thinking ("Raita Phailana"):** Generating many wild, judgment-free ideas during **Ideation**.
• **Convergent Thinking ("Raita Sametna"):** Filtering and narrowing ideas into 1 practical solution during **Define & Test** (The Double Diamond model).`,
    },
  },
  bee: {
    title: 'Basics of Electrical Engineering',
    code: '25EL101',
    file: '/papers/sem1/electrical_mt2.jpg',
    intro: 'Transformers, EMF Derivation, RLC Resonance & AC Parallel Impedance Numericals solved step-by-step! ⚡🔌',
    q: {
      '1a': `### 📌 Q.1(a) Hysteresis Loop Showing Residual & Saturation Points 🧲
• Plot **Magnetizing Force (H)** on X-axis and **Flux Density (B)** on Y-axis (S-shaped closed loop).
• **Saturation Point:** Top-right/bottom-left tips where increasing **H** no longer increases **B**.
• **Residual Magnetism (Retentivity):** Y-axis intercept (**B_r**) where magnetism remains even when **H = 0**.`,
      '1b': `### 📌 Q.1(b) Two Properties of an Ideal Transformer ⚡
• **1. Zero Winding Resistance** (Zero Copper/I²R loss).
• **2. Infinite Core Permeability & Zero Leakage Flux** (100% efficiency).`,
      '1c': `### 📌 Q.1(c) Condition for Maximum Efficiency of Single-Phase Transformer 🏆
• **Iron Losses (Constant Losses, Pᵢ) = Copper Losses (Variable Losses, P꜀ᵤ = I²R)**.`,
      '1d': `### 📌 Q.1(d) Line & Phase Voltage/Current Relations in Delta (Δ) Load 📐
• **Line Voltage = Phase Voltage (V_L = V_Ph)**
• **Line Current = √3 × Phase Current (I_L = 1.732 × I_Ph)**`,
      '1e': `### 📌 Q.1(e) Bandwidth of a Series RLC Circuit 📻
• **BW = f₂ - f₁ = R ÷ (2 × π × L) Hz** (Frequency range between upper and lower half-power points).`,
      '2a': `### 📌 Q.2(a) Derive EMF Equation of Single-Phase Transformer ⚡📝
• Flux goes from **0 to Φₘ** in quarter cycle **dt = 1 ÷ (4f)**.
• **Average EMF per turn** = dΦ ÷ dt = Φₘ ÷ (1/4f) = **4 × f × Φₘ** Volts.
• Multiply by Sine Wave **Form Factor (1.11)** and **N turns**:
> **E₁ = 4.44 × f × N₁ × Φₘ Volts**  |  **E₂ = 4.44 × f × N₂ × Φₘ Volts**`,
      '2b': `### 📌 Q.2(b) Approximate Equivalent Circuit of Transformer Referred to Primary 🔌
• Transfer secondary parameters using Transformation Ratio **K = V₂ ÷ V₁**:
> **R₀₁ = R₁ + R₂' = R₁ + (R₂ ÷ K²)**  |  **X₀₁ = X₁ + X₂' = X₁ + (X₂ ÷ K²)**`,
      '2c': `### 📌 Q.2(c) Analogy Between Magnetic and Electrical Circuits 🧲⚡
• **EMF (Volts) ⟷ MMF (Amp-turns)** | **Current (I) ⟷ Flux (Φ)** | **Resistance (R) ⟷ Reluctance (S)** | **Ohm's Law (I = V/R) ⟷ Rowland's Law (Φ = MMF/S)**.`,
      '3a': `### 📌 Q.3(a) Numerical: 25 kVA, 2000/200V Transformer (Pᵢ = 0.35 kW, P꜀ᵤ = 0.4 kW) 🧮
• **(i) Full Load (x = 1) at 0.8 pf:** Output = \`25 × 0.8 = 20 kW\`, Loss = \`0.35 + 0.40 = 0.75 kW\` ➔ **η = (20 ÷ 20.75) × 100 = 96.38%** ✅
• **(ii) Half Load (x = 0.5) at 0.6 pf:** Output = \`0.5 × 25 × 0.6 = 7.5 kW\`, Loss = \`0.35 + (0.25 × 0.4) = 0.45 kW\` ➔ **η = (7.5 ÷ 7.95) × 100 = 94.34%** ✅`,
      '3b': `### 📌 Q.3(b) Numerical: 20 kVA, 2000/200V Transformer (R₁=3.5Ω, X₁=4.5Ω, R₂=0.015Ω, X₂=0.02Ω) 🧮
• Ratio **K = 200 ÷ 2000 = 0.1** (**K² = 0.01**).
• **(i) Referred to Primary:** **R₂' = 0.015 ÷ 0.01 = 1.5 Ω** ➔ **R₀₁ = 3.5 + 1.5 = 5.0 Ω** ✅; **X₂' = 0.02 ÷ 0.01 = 2.0 Ω** ➔ **X₀₁ = 4.5 + 2.0 = 6.5 Ω**; **Z₀₁ = √(5² + 6.5²) = √67.25 = 8.20 Ω** ✅
• **(ii) Total Copper Loss:** **I₁ = 20000 ÷ 2000 = 10 A** ➔ **P꜀ᵤ = I₁² × R₀₁ = 10² × 5 = 500 W** ✅`,
      '4a': `### 📌 Q.4(a) Numerical: Series RLC (R = 20Ω, L = 100mH, C = 150μF across 230V, 50Hz) 🧮
• **X_L = 2πfL = 31.42 Ω**  |  **X_C = 1 ÷ (2πfC) = 21.22 Ω**
• **(i) Impedance (Z):** √[20² + (31.42 - 21.22)²] = √504.04 = **22.45 Ω** ✅
• **(ii) Current (I):** 230 ÷ 22.45 = **10.24 A** ✅
• **(iii) Power (P):** I² × R = (10.24)² × 20 = **2097.1 W (~2.1 kW)** ✅`,
      '4b': `### 📌 Q.4(b) Numerical: Parallel Impedances Z₁ = (6 - j8)Ω and Z₂ = (16 + j12)Ω across 230V 🧮
• **I₁ = 230 ÷ (6 - j8) = 13.8 + j18.4 A**  |  **I₂ = 230 ÷ (16 + j12) = 9.2 - j6.9 A**
• **(i) Total Current (I):** I₁ + I₂ = \`23 + j11.5 A\` ➔ Magnitude **|I| = √(23² + 11.5²) = 25.71 A** ✅
• **(ii) Power Factor:** ϕ = tan⁻¹(11.5 ÷ 23) = 26.56° ➔ **cos(26.56°) = 0.894 Leading** ✅
• **(iii) Power Consumed:** P = 230 × 25.71 × 0.8944 = **5290 W (5.29 kW)** ✅`,
    },
  },
  electronics: {
    title: 'Basics of Electronics Engineering',
    code: '25EC101',
    file: '/papers/sem1/electronics_mt2.jpg',
    intro: "2's Complement, De Morgan's Law, Universal NAND Gates, POS/SOP K-Maps & MOSFET/CMOS solved! 🔌🧩",
    q: {
      '1a': `### 📌 Q.1(a) Find 2's Complement of Binary Number 101101 🔢
• **1's Complement (Invert bits):** \`010010\`
• **Add 1 to LSB:** \`010010 + 1\` = **\`010011\`** ✅`,
      '1b': `### 📌 Q.1(b) State De Morgan's Theorem 📐
• **Law 1:** **(A · B)' = A' + B'**
• **Law 2:** **(A + B)' = A' · B'**  *("Break the line, change the sign!")*`,
      '1c': `### 📌 Q.1(c) Perform Binary Addition: X = 1010 (10) + Y = 1000 (8) ➕
• \`1010 + 1000\` = **\`10010\`** *(Decimal 18)* ✅`,
      '1d': `### 📌 Q.1(d) What is Pinch-Off Condition in FET? 🤏⚡
• The voltage condition where gate depletion regions expand and meet, pinching the channel so Drain Current (**I_DSS**) saturates and becomes constant.`,
      '1e': `### 📌 Q.1(e) How JFET is Used as a Voltage Variable Resistor (VVR) 🎛️
• In the **Ohmic Region (before pinch-off)**, Drain-Source resistance varies linearly with Gate-to-Source voltage (**V_GS**).`,
      '2a': `### 📌 Q.2(a) Realize NOT, AND, and OR Gates Using Only NAND Gates 🛠️
• **NOT (1 NAND):** Tie both inputs together ➔ **(A·A)' = A'**.
• **AND (2 NANDs):** NAND output fed into NAND-NOT ➔ **((A·B)')' = A·B**.
• **OR (3 NANDs):** Invert A and B with 2 NANDs, feed into 3rd NAND ➔ **(A'·B')' = A + B**.`,
      '2b': `### 📌 Q.2(b) Number Conversions: (i) (73.12)₁₀ to Hex  (ii) (750.6032)₈ to Hex 🧮
• **(i) (73.12)₁₀:** \`73 ÷ 16 = 4 R 9 -> 49\`; \`0.12 × 16 = 1.92 (1), 0.92 × 16 = 14.72 (E), 0.72 × 16 = 11.52 (B)\` ➔ **\`(49.1EB)₁₆\`** ✅
• **(ii) (750.6032)₈:** Binary = \`111 101 000 . 110 000 011 010\` ➔ 4-bit group = \`0001 1110 1000 . 1100 0001 1010\` ➔ **\`(1E8.C1A)₁₆\`** ✅`,
      '2c': `### 📌 Q.2(c) Minterms & Maxterms for Y = (A' + B)(B' + C) 📐
• Expand: **Y = A'B' + A'C + BC**.
• **Minterms (Output = 1):** **Σm(0, 1, 3, 7)** ✅  |  **Maxterms (Output = 0):** **ΠM(2, 4, 5, 6)** ✅`,
      '3a': `### 📌 Q.3(a) K-Map POS Simplification: Y = ΠM(0, 1, 2, 3, 7, 8, 10) · d(5, 6, 11, 15) 🧩
• **Quad 1 (0, 1, 2, 3):** **(A + B)**
• **Quad 2 (3, 7, 11, 15):** **(C' + D')**
• **Corner Quad (0, 2, 8, 10):** **(B + D)**
> **✅ Simplified POS:** **Y = (A + B) · (C' + D') · (B + D)**`,
      '3b': `### 📌 Q.3(b) K-Map SOP Simplification: F(A, B, C, D) = Σm(0, 1, 4, 6, 8, 9, 11, 12, 14) + d(3, 7) 🧩
• **Quad 1 (0, 1, 8, 9):** **B'C'**
• **Quad 2 (4, 6, 12, 14):** **BD'**
• **Quad 3 (1, 3, 9, 11):** **B'D**
> **✅ Simplified SOP:** **F = B'C' + B·D' + B'D**`,
      '4a': `### 📌 Q.4(a) Working of Depletion-Type MOSFET 🔋
• Has a pre-doped physical channel between Source and Drain (**Normally ON at V_GS = 0V**).
• **Depletion Mode (V_GS < 0):** Repels electrons, narrowing channel.
• **Enhancement Mode (V_GS > 0):** Attracts electrons, increasing current above **I_DSS**.`,
      '4b': `### 📌 Q.4(b) Working of CMOS as an Inverter 💻❄️
• Series PMOS (top) + NMOS (bottom).
• **Input LOW (0):** PMOS ON, NMOS OFF ➔ **Output HIGH (1)**.
• **Input HIGH (1):** NMOS ON, PMOS OFF ➔ **Output LOW (0)** (Near-zero static power dissipation!).`,
    },
  },
  evs: {
    title: 'Environment and Sustainability',
    code: '25AS103',
    file: '/papers/sem1/evs_mt2.jpg',
    intro: 'Green vs. Grey Hydrogen, AQI Pollutants, Green Cloud Computing, IoT Farming & ISWM solved! 🌍🌱',
    q: {
      '1a': `### 📌 Q.1(a) How Fossil Fuel Dependency Contributes to Environmental Damage 🏭
• Releases **CO₂ & CH₄** (Global Warming) and **SO₂ & NOₓ** (Acid Rain & Delhi-NCR winter smog), disrupting the natural carbon cycle.`,
      '1b': `### 📌 Q.1(b) Decentralized Energy System ☀️🔋
• Generating electricity locally near consumption points (e.g., **ABES rooftop solar panels**) to cut transmission loss and boost grid resilience.`,
      '1c': `### 📌 Q.1(c) Criteria Pollutants Required to Evaluate AQI 📊💨
• **PM₂.₅, PM₁₀, NO₂, SO₂, CO, Ground-Level Ozone (O₃), and Lead (Pb)**.`,
      '1d': `### 📌 Q.1(d) Sustainability Concerns of Blockchain ⛓️📉
• Proof-of-Work mining consumes massive fossil-fuel electricity and creates heavy **E-waste** from rapidly obsolete ASIC rigs.`,
      '1e': `### 📌 Q.1(e) Deforestation vs. Reforestation 🌲🌱
• **Deforestation:** Permanent clearing of forests for urbanization/mining.
• **Reforestation:** Replanting trees on degraded forest land to restore ecological balance.`,
      '2a': `### 📌 Q.2(a) Green Hydrogen vs. Grey Hydrogen 💧⚡
• **Grey Hydrogen:** Made from natural gas via Steam Methane Reforming (releases heavy **CO₂**).
• **Green Hydrogen:** Made by splitting water (**H₂O**) via **Renewable Electrolysis** (Solar/Wind)—**Zero carbon emissions, only Oxygen byproduct!**`,
      '2b': `### 📌 Q.2(b) How EVs Lower Greenhouse Gas Emissions 🚗⚡
• **Zero tailpipe emissions**, higher well-to-wheel turbine efficiency than petrol engines, and automatic decarbonization as the grid shifts to solar.`,
      '2c': `### 📌 Q.2(c) Large-Scale Biofuel Production & Ecological Trade-Off 🌽⛽
• Creates the **"Food vs. Fuel" dilemma**—diverting fertile land and water from food crops to fuel crops, causing deforestation and food inflation.`,
      '3a': `### 📌 Q.3(a) Cloud Services & Green Computing ☁️💻
• **Virtualization** runs dozens of virtual servers on 1 physical machine (near 100% utilization), slashing idle server power, AC cooling, and E-waste.`,
      '3b': `### 📌 Q.3(b) IoT Sensors in Modern Precision Agriculture 🌾📡
• Real-time **Soil Moisture, pH & NPK sensors** trigger automated drip irrigation only where needed—saving 50%+ water and stopping chemical runoff.`,
      '4a': `### 📌 Q.4(a) How Climate Change Threatens Ecosystem Resilience 🌊🔥
• Warming outpaces evolution, causes severe wildfires, and drives **Ocean Acidification (CO₂ absorption)**—bleaching coral reefs and collapsing marine food webs.`,
      '4b': `### 📌 Q.4(b) How ISWM Ensures Sustainability Compared to SWM ♻️🗑️
• **SWM (Linear):** Mixed trash dumped in toxic landfills.
• **ISWM (Circular 5R):** Segregates **Wet Waste ➔ Biogas/Compost**, **Dry Waste ➔ Recycling**, and sends **<10% inert rejects** to sanitary landfills.`,
    },
  },
  maths: {
    title: 'Fundamentals of Linear Algebra & Statistics',
    code: '25AS102',
    file: '/papers/sem1/maths_mt2.jpg',
    intro: 'Null Space, Range, Rank-Nullity Theorem, Inverse Operator & Change of Basis Matrix solved! 📐🧮',
    q: {
      '1a': `### 📌 Q.1(a) Null Space & Range of T(x₁, x₂) = (x₁ + x₂, x₁) 📐
• **Null Space:** Set \`x₁ + x₂ = 0\` and \`x₁ = 0\` ➔ \`x₂ = 0\`. **Null Space = {(0, 0)}** *(Nullity = 0)*.
• **Range:** \`x₁(1, 1) + x₂(1, 0)\` spans the entire 2D plane ➔ **Range = R²** *(Rank = 2)*.`,
      '1b': `### 📌 Q.1(b) Define Linear Transformation 📏
• A mapping **T: V → W** satisfying **1) Additivity: T(u + v) = T(u) + T(v)** and **2) Homogeneity: T(c·u) = c·T(u)**.`,
      '1c': `### 📌 Q.1(c) Show T: R³ → R² defined by T(x, y, z) = (x - y, y - z) is Singular ⚠️
• Set \`T(x, y, z) = (0, 0)\` ➔ \`x = y = z\`. Non-zero vectors like **(1, 1, 1)** map to **(0, 0)**, so **T is Singular!** ✅`,
      '1d': `### 📌 Q.1(d) Value of k for (1, k, 5) = a(1, 2, 0) + b(0, -1, 1) 🔢
• \`a = 1\`, \`b = 5\` ➔ \`k = 2a - b = 2(1) - 5\` = **\`k = -3\`** ✅`,
      '1e': `### 📌 Q.1(e) Value of 'a' if (1+a, 1-a) and (1-a, 1+a) are Linearly Dependent 🧮
• Determinant = \`(1 + a)² - (1 - a)² = 4a = 0\` ➔ **\`a = 0\`** ✅`,
      '2a': `### 📌 Q.2(a) Show T(x, y) = (2x - y, x - y, -2x) is a Linear Transformation 📐
• Both **T(u + v) = T(u) + T(v)** and **T(c·u) = c·T(u)** hold by expanding coordinates linearly. Hence verified! ✅`,
      '2b': `### 📌 Q.2(b) Show T(x, y, z) = (3x, x - y, 2x + y + z) is Invertible & Find T⁻¹ 🔄
• Determinant of matrix **A** is **-3 ≠ 0** (Invertible).
• Solving \`w₁ = 3x\`, \`w₂ = x - y\`, \`w₃ = 2x + y + z\` gives:
> **✅ T⁻¹(x, y, z) = ( x/3,  x/3 - y,  -x + y + z )**`,
      '2c': `### 📌 Q.2(c) Change of Basis Matrix from B = (1, 1+x, 1+x+x²) to B' = (2+x+x², x+x², x) 📐
• Computing **P_B'←B = Q⁻¹ × P** yields:
> \`[  1/2   1/2   1/2 ]\`
> \`[ -1/2  -1/2   1/2 ]\`
> \`[   0     1     0  ]\``,
      '3a': `### 📌 Q.3(a) State & Verify Rank-Nullity Theorem for T(x, y, z) = (x+2y-z, y+z, x+y-2z) 🏆
• **Theorem:** **Rank(T) + Nullity(T) = dim(V)**.
• Row-reducing matrix **A** leaves **2 non-zero rows (Rank = 2)**.
• Solving \`A·X = 0\` gives \`x = 3z, y = -z\`, spanned by \`(3, -1, 1)\` **(Nullity = 1)**.
• **Verification:** \`Rank (2) + Nullity (1) = 3 = dim(R³)\`. Verified! ✅`,
      '4a': `### 📌 Q.4(a) Show B = {(2, 1, 4), (1, -1, 2), (3, 1, -2)} Forms a Basis of R³ 📐
• Determinant of the 3×3 matrix is **2(0) - 1(-6) + 3(6) = 24 ≠ 0**. Since **Det ≠ 0**, the 3 vectors are linearly independent and form a Basis of R³! ✅`,
    },
  },
  mech: {
    title: 'Basics of Mechanical & Automation Engineering',
    code: '25ME101',
    file: '/papers/sem1/mechanical_mt2.jpg',
    intro: 'Humidity, VCRS Cycle, Window AC, Thermodynamic Systems, pV=3.0 Numerical & 4-Stroke SI Engine solved! ⚙️🚗',
    q: {
      '1a': `### 📌 Q.1(a) Absolute Humidity vs. Relative Humidity ❄️💧
• **Absolute Humidity:** Actual mass of water vapor per unit volume of air (**g/m³**).
• **Relative Humidity (RH):** Ratio (%) of actual moisture in air to the maximum moisture air can hold at that temperature.`,
      '1b': `### 📌 Q.1(b) Thermodynamic State and Process 🌡️
• **State:** Condition of a system at a specific instant defined by **P, V, T**.
• **Process:** Path followed when changing from State 1 to State 2.`,
      '1c': `### 📌 Q.1(c) Reversible Process 🔄
• An ideal process that can be reversed without leaving any net change or friction loss in either the system or surroundings.`,
      '1d': `### 📌 Q.1(d) What is Scavenging? 💨
• Pushing burnt exhaust gases out of an IC engine cylinder using the incoming fresh pressurized air-fuel charge.`,
      '1e': `### 📌 Q.1(e) Purpose of a Spark Plug ⚡🔥
• Produces a high-voltage electric spark at the end of compression to ignite the air-petrol mixture in an SI engine.`,
      '2a': `### 📌 Q.2(a) VCRS (Vapor Compression Refrigeration System) Cycle ❄️🧊
• **1. Compressor** (Low-P vapor ➔ High-P/High-T vapor) ➔ **2. Condenser** (Rejects heat ➔ High-P liquid) ➔ **3. Expansion Valve** (Pressure drop ➔ Chilled mix) ➔ **4. Evaporator** (Absorbs room heat ➔ Vapor).`,
      '2b': `### 📌 Q.2(b) Window Air Conditioner Construction & Working 🌬️🏠
• **Indoor Side:** Evaporator coil, air filter & blower fan cool and dehumidify room air.
• **Outdoor Side (separated by insulated partition):** Compressor, condenser coil & exhaust fan dump heat outside.`,
      '2c': `### 📌 Q.2(c) Open, Closed, and Isolated Thermodynamic Systems 🌍
• **Open:** Both mass & energy cross boundary (Turbine, Pump).
• **Closed:** Only energy crosses, mass is fixed (Sealed cylinder).
• **Isolated:** Neither mass nor energy crosses (Thermo flask, Universe).`,
      '3a': `### 📌 Q.3(a) Numerical: Closed System pV = 3.0 (p₁ = 1.5 bar to p₂ = 7.5 bar) 🧮⚙️
• **V₁ = 3.0 ÷ 1.5 = 2.0 m³**  |  **V₂ = 3.0 ÷ 7.5 = 0.4 m³**  |  **C = 3.0 × 10⁵ J (300 kJ)**.
• **Work Done (W)** = C × ln(V₂ ÷ V₁) = 300 × ln(0.4 ÷ 2.0) = 300 × (-1.6094) = **-482.82 kJ** ✅ *(Work done on the system)*.`,
      '4a': `### 📌 Q.4(a) Working of Four-Stroke SI (Petrol) Engine 🚗🔥
• **1. Suction Stroke** (Inlet open, piston down, draws air-petrol mix) ➔ **2. Compression Stroke** (Both valves closed, piston up, compresses mix) ➔ **3. Power Stroke** (Spark plug fires, explosion drives piston down) ➔ **4. Exhaust Stroke** (Exhaust open, piston up, expels smoke).`,
    },
  },
  physics: {
    title: 'Applied Physics',
    code: '25AS101',
    file: '/papers/sem1/physics_mt2.jpg',
    intro: 'Photodiode Dark Current, GMR, Type-II Vortex, Blue LED Wavelength, Fermi Level Proof, Solar Cell & Meissner Effect! 🔭⚡',
    q: {
      '1a': `### 📌 Q.1(a) Dark Current in a Photodiode 📸🌌
• Small leakage current flowing in reverse bias in complete darkness due to thermally generated minority carriers (**I = I₀(e^(qV/kT) - 1) - I_ph**). Causes low-light camera grain!`,
      '1b': `### 📌 Q.1(b) Built-In Potential of a Semiconductor 🚧
• Internal electric field barrier (**V_bi ≈ 0.7V for Si**) created across the depletion region by immobile ions after majority carrier diffusion.`,
      '1c': `### 📌 Q.1(c) Electron-Hole Pair (EHP) Generation Mechanism ☀️
• When thermal/photon energy **E ≥ E_g** hits the valence band, an electron jumps to the conduction band, leaving behind a positive **Hole** in the valence band.`,
      '1d': `### 📌 Q.1(d) Parallel vs. Antiparallel Orientation in GMR Device 🧲💻
• **Parallel (⇈):** Low spin scattering ➔ **Low Resistance**.
• **Antiparallel (⇅):** High spin scattering ➔ **High Resistance** (Used in HDD read heads).`,
      '1e': `### 📌 Q.1(e) Vortex State in Type-II Superconductor 🌪️🧲
• Mixed state between **H_c1** and **H_c2** where quantized magnetic flux tubes (vortices) penetrate the material while surrounding regions remain 100% superconducting (Used in MRI magnets).`,
      '2a': `### 📌 Q.2(a) Numerical: Drift Velocity v_d = 6.2 m/s under E = 120 V/m. Find Mobility (μ). 🧮
• **μ = v_d ÷ E = 6.2 ÷ 120 = 0.0517 m²/Vs** ✅`,
      '2b': `### 📌 Q.2(b) Numerical: LED with Bandgap E_g = 2.56 eV. Calculate Wavelength (λ). 🔵💡
• **λ = (h × c) ÷ E_g = 1240 eV·nm ÷ 2.56 eV = 484.38 nm** *(Blue-Cyan Visible Light)* ✅`,
      '2c': `### 📌 Q.2(c) Effect of Temperature on Semiconductor Conductivity (σ) 🌡️📈
• At **0 K**, semiconductor is an insulator (**σ = 0**). As **T** increases, covalent bonds break and carrier concentration (**nᵢ**) rises exponentially (**σ = nᵢ·e·(μₑ + μₕ)**), giving an upward exponential curve.`,
      '3a': `### 📌 Q.3(a) Prove Fermi Level Lies Midway in Intrinsic Semiconductor 🏆📐
• In intrinsic semiconductor, **n = p** ➔ **N_c · e^[-(E_c - E_F)/kT] = N_v · e^[-(E_F - E_v)/kT]**.
• Taking **ln** gives: **E_F = [(E_c + E_v) ÷ 2] + [(kT ÷ 2) · ln(N_v ÷ N_c)]**.
• Since **m_h* ≈ m_e***, **N_v ≈ N_c** so **ln(1) = 0** ➔ **E_F = (E_c + E_v) ÷ 2** *(Midway)*! ✅`,
      '3b': `### 📌 Q.3(b) Working of Solar Cell & V-I Characteristics ☀️🔋
• **3 Steps:** **1. Photon EHP Generation** ➔ **2. Depletion Field Separation** ➔ **3. Photovoltage Collection**.
• **V-I Curve:** Drawn in the **4th Quadrant** between **V_oc** (X-axis) and **I_sc** (Y-axis) with shaded **Maximum Power Point (P_max)** knee.`,
      '4a': `### 📌 Q.4(a) Meissner Effect & Proof of Perfect Diamagnetism (χ = -1) 🚄🧲
• **Meissner Effect:** Expulsion of magnetic flux (**B = 0**) below **T_c**.
• **Proof:** **B = μ₀(H + M) = 0 ➔ M = -H**. Susceptibility **χ = M ÷ H = -H ÷ H = -1** *(Perfect Diamagnetism)*! ✅`,
      '4b': `### 📌 Q.4(b) Superconductivity & Numerical: Find T when H_c(T) = (2/3)H_c(0) for T_c = 4K 🧮❄️
• **Tuyn's Law:** **H_c(T) = H_c(0) × [1 - (T ÷ T_c)²]**
• \`2/3 = 1 - (T ÷ 4)² ➔ (T ÷ 4)² = 1/3 ➔ T = 4 ÷ √3 = 4 ÷ 1.732\` = **2.31 K** ✅`,
    },
  },
  softskills: {
    title: 'Soft Skills',
    code: '25HU101',
    file: '/papers/sem1/softskills_mt2.jpg',
    intro: 'Extempore, Paralinguistics, Intonation, TED Talks, Eye Contact, Pace vs. Pause & Speaking Modes! 🗣️🎤',
    q: {
      '1a': `### 📌 Q.1(a) Define Extempore 🎤
• Delivering a speech spontaneously without prior memorization or script, given a topic moments before stepping on stage.`,
      '1b': `### 📌 Q.1(b) Explain Para-Linguistics 🎵
• Vocal elements of non-verbal communication (*how* something is said): **Pitch, Volume, Pace, Pauses, and Tone**.`,
      '1c': `### 📌 Q.1(c) Define Intonation 📈📉
• The rise and fall of voice pitch during speech, which changes a statement into a question or conveys emotion.`,
      '1d': `### 📌 Q.1(d) Define TED Talk 💡
• A curated, storytelling-based presentation under 18 minutes focused on *"Ideas Worth Spreading"*.`,
      '1e': `### 📌 Q.1(e) What Does the Acronym TED Stand For? 🔤
• **Technology, Entertainment, Design**.`,
      '2a': `### 📌 Q.2(a) Role of Eye Contact in Speaker-Audience Connection 👀
• Builds trust, creates 1-on-1 personal engagement, projects confidence/honesty, and provides live visual feedback from listeners.`,
      '2b': `### 📌 Q.2(b) Two Non-Verbal Features That Project Confidence 🧍‍♂️👐
• **1. Upright & Open Posture (Kinesics)** and **2. Controlled, Purposeful Hand Gestures** (zero nervous fidgeting).`,
      '2c': `### 📌 Q.2(c) Formal vs. Informal Speaking 👔☕
• **Formal:** Structured, professional vocabulary, strict etiquette (Interviews, Boardrooms).
• **Informal:** Casual, spontaneous, uses idioms/slang (Chatting with friends at campus canteen).`,
      '3a': `### 📌 Q.3(a) Compare Pace and Pause in Para-Linguistics ⏱️🎙️
• **Pace (Speed):** Controls energy (fast = excitement/urgency; slow = authority/clarity).
• **Pause (Silence):** Builds suspense before a punchline/key point and lets the audience digest complex ideas.`,
      '3b': `### 📌 Q.3(b) Three Types of Speaking Modes with Examples 🗣️📺
• **1. Impromptu** (Unprepared on-the-spot answer in class).
• **2. Extemporaneous** (Planned outline, natural delivery like a Steve Jobs keynote).
• **3. Manuscript** (Word-for-word reading from a teleprompter like a TV News Anchor).`,
      '4a': `### 📌 Q.4(a) How TED Talks Help Spread New Ideas & Innovations 🌍💡
• Democratizes complex research into 18-minute relatable stories distributed globally for free, sparking cross-disciplinary innovation.`,
      '4b': `### 📌 Q.4(b) How Gestures & Facial Expressions Make TED Talks Appealing 🎭✨
• Hand gestures act as visual highlighters for abstract concepts, while facial expressions trigger emotional mirroring in the audience.`,
    },
  },
};

function getAllSolvedMT2Reply(rawQuery: string): { text: string; nextSugg: string } | null {
  const q = rawQuery.toLowerCase().trim();

  if (q.includes('propositional') || q.includes('predicate logic')) return { text: MT2_MASTER_VAULT.ai.q['1d'], nextSugg: 'Solve full AI MT2 paper' };
  if (q.includes('knowledge cycle')) return { text: MT2_MASTER_VAULT.ai.q['4a'], nextSugg: 'Solve full AI MT2 paper' };
  if (q.includes('uninformed') || q.includes('informed search')) return { text: MT2_MASTER_VAULT.ai.q['4b'], nextSugg: 'Solve full AI MT2 paper' };
  if (q.includes('palindrome')) return { text: MT2_MASTER_VAULT.ds.q['2a'], nextSugg: 'Solve full C++ MT2 paper' };
  if (q.includes('break') && q.includes('continue')) return { text: MT2_MASTER_VAULT.ds.q['2b'], nextSugg: 'Solve full C++ MT2 paper' };
  if (q.includes('shadowing')) return { text: MT2_MASTER_VAULT.dt.q['1a'], nextSugg: 'Solve full DT MT2 paper' };
  if (q.includes('scamper')) return { text: MT2_MASTER_VAULT.dt.q['2b'], nextSugg: 'Solve full DT MT2 paper' };
  if (isRoyalEnfieldDTCaseStudy(q)) return { text: MT2_MASTER_VAULT.dt.q['3a'], nextSugg: 'Solve full DT MT2 paper' };
  if (q.includes('vscan') || q.includes('ideo')) return { text: `${MT2_MASTER_VAULT.dt.q['3b']}\n\n---\n\n${MT2_MASTER_VAULT.dt.q['4a']}`, nextSugg: 'Solve full DT MT2 paper' };
  if (q.includes('hysteresis')) return { text: MT2_MASTER_VAULT.bee.q['1a'], nextSugg: 'Solve full Electrical MT2 paper' };
  if (q.includes('emf equation')) return { text: MT2_MASTER_VAULT.bee.q['2a'], nextSugg: 'Solve full Electrical MT2 paper' };
  if (q.includes("2's complement") || q.includes('101101')) return { text: MT2_MASTER_VAULT.electronics.q['1a'], nextSugg: 'Solve full Electronics MT2 paper' };
  if (q.includes('de morgan')) return { text: MT2_MASTER_VAULT.electronics.q['1b'], nextSugg: 'Solve full Electronics MT2 paper' };
  if (q.includes('k-map') || q.includes('kmap')) return { text: `${MT2_MASTER_VAULT.electronics.q['3a']}\n\n---\n\n${MT2_MASTER_VAULT.electronics.q['3b']}`, nextSugg: 'Solve full Electronics MT2 paper' };
  if (q.includes('cmos')) return { text: MT2_MASTER_VAULT.electronics.q['4b'], nextSugg: 'Solve full Electronics MT2 paper' };
  if (q.includes('green hydrogen') || q.includes('grey hydrogen')) return { text: MT2_MASTER_VAULT.evs.q['2a'], nextSugg: 'Solve full EVS MT2 paper' };
  if (q.includes('iswm')) return { text: MT2_MASTER_VAULT.evs.q['4b'], nextSugg: 'Solve full EVS MT2 paper' };
  if (q.includes('rank nullity') || q.includes('rank-nullity')) return { text: MT2_MASTER_VAULT.maths.q['3a'], nextSugg: 'Solve full Maths MT2 paper' };
  if (q.includes('vcrs')) return { text: MT2_MASTER_VAULT.mech.q['2a'], nextSugg: 'Solve full Mechanical MT2 paper' };
  if (q.includes('scavenging')) return { text: MT2_MASTER_VAULT.mech.q['1d'], nextSugg: 'Solve full Mechanical MT2 paper' };
  if (q.includes('dark current')) return { text: MT2_MASTER_VAULT.physics.q['1a'], nextSugg: 'Solve full Physics MT2 paper' };
  if (q.includes('meissner')) return { text: MT2_MASTER_VAULT.physics.q['4a'], nextSugg: 'Solve full Physics MT2 paper' };
  if (q.includes('fermi level')) return { text: MT2_MASTER_VAULT.physics.q['3a'], nextSugg: 'Solve full Physics MT2 paper' };
  if (q.includes('extempore') || q.includes('paralinguistic') || q.includes('intonation')) return { text: `${MT2_MASTER_VAULT.softskills.q['1a']}\n\n---\n\n${MT2_MASTER_VAULT.softskills.q['1b']}\n\n---\n\n${MT2_MASTER_VAULT.softskills.q['1c']}`, nextSugg: 'Solve full Soft Skills MT2 paper' };

  let subjKey = '';
  if (q.includes('25ai101') || /\bai\b/.test(q) || q.includes('python')) subjKey = 'ai';
  else if (q.includes('25cs101') || q.includes('c++') || q.includes('cpp') || q.includes('dsa')) subjKey = 'ds';
  else if (q.includes('25hu102') || q.includes('design thinking') || /\bdt\b/.test(q)) subjKey = 'dt';
  else if (q.includes('25el101') || q.includes('electrical') || /\bbee\b/.test(q)) subjKey = 'bee';
  else if (q.includes('25ec101') || q.includes('electronics') || /\bbec\b/.test(q) || /\bece\b/.test(q)) subjKey = 'electronics';
  else if (q.includes('25as103') || q.includes('evs') || q.includes('environment')) subjKey = 'evs';
  else if (q.includes('25as102') || q.includes('math') || q.includes('flas') || q.includes('linear algebra')) subjKey = 'maths';
  else if (q.includes('25me101') || q.includes('mech')) subjKey = 'mech';
  else if (q.includes('25as101') || q.includes('physics') || /\bphy\b/.test(q)) subjKey = 'physics';
  else if (q.includes('25hu101') || q.includes('soft skill') || q.includes('softskill')) subjKey = 'softskills';

  const isSolutionIntent = hasMT2SolutionIntent(q);

  if (!subjKey || !isSolutionIntent) return null;

  const vault = MT2_MASTER_VAULT[subjKey];
  const qMap = vault.q;

  const subKey = extractMT2SubQuestionKey(q);
  if (subKey && qMap[subKey]) {
    return { text: `### 🏆 ${vault.title} (${vault.code}) — MT-2 Solution\n\n${qMap[subKey]}`, nextSugg: `Solve full ${vault.title} MT2 paper` };
  }

  if (q.includes('section a') || /q\.?\s*1\b/.test(q) || /question\s*1\b/.test(q)) {
    const list = ['1a', '1b', '1c', '1d', '1e'].map((k) => qMap[k]).filter(Boolean).join('\n\n---\n\n');
    return { text: `### 🟢 ${vault.title} (${vault.code}) — MT-2 SECTION-A (All Q.1 Solutions)\n\n${list}`, nextSugg: `${vault.title} MT2 Section B` };
  }
  if (q.includes('section b') || /q\.?\s*2\b/.test(q) || /question\s*2\b/.test(q)) {
    const list = ['2a', '2b', '2c'].map((k) => qMap[k]).filter(Boolean).join('\n\n---\n\n');
    return { text: `### 🟡 ${vault.title} (${vault.code}) — MT-2 SECTION-B (All Q.2 Solutions)\n\n${list}`, nextSugg: `${vault.title} MT2 Section C` };
  }
  if (/q\.?\s*3\b/.test(q) || /question\s*3\b/.test(q)) {
    const list = ['3a', '3b'].map((k) => qMap[k]).filter(Boolean).join('\n\n---\n\n');
    return { text: `### 🔴 ${vault.title} (${vault.code}) — MT-2 Question 3 Complete Solution\n\n${list}`, nextSugg: `${vault.title} MT2 Q.4` };
  }
  if (/q\.?\s*4\b/.test(q) || /question\s*4\b/.test(q)) {
    const list = ['4a', '4b'].map((k) => qMap[k]).filter(Boolean).join('\n\n---\n\n');
    return { text: `### 🔴 ${vault.title} (${vault.code}) — MT-2 Question 4 Complete Solution\n\n${list}`, nextSugg: `Solve full ${vault.title} MT2 paper` };
  }
  if (q.includes('section c')) {
    const list = ['3a', '3b', '4a', '4b'].map((k) => qMap[k]).filter(Boolean).join('\n\n---\n\n');
    return { text: `### 🔴 ${vault.title} (${vault.code}) — MT-2 SECTION-C (Q.3 & Q.4 Solutions)\n\n${list}`, nextSugg: `Solve full ${vault.title} MT2 paper` };
  }

  const allQs = Object.values(qMap).join('\n\n---\n\n');
  return {
    text: `### 🏆 ${vault.title.toUpperCase()} (${vault.code}) — COMPLETE MT-2 SOLVED ANSWER KEY\n> *"${vault.intro}"*\n\n[DOWNLOAD_PAPER|${vault.title} (${vault.code}) - MT 2 Question Paper|${vault.file}]\n\n${allQs}\n\n> 💡 **Tip:** Ask for any specific question like *"${vault.title} MT2 Q.1"*, *"Q.2(b)"*, or *"Section C"*!`,
    nextSugg: 'Show all faculty',
  };
}

// ============================================================================
// HINGLISH NORMALIZER (MAPS 2000+ SPELLING VARIATIONS, SLANG & TYPOS)
// ============================================================================
function normalizeHinglishInput(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/(.)\1{2,}/g, '$1$1') // "bhaaiiiii" -> "bhaai", "heyyyy" -> "heyy"
    .replace(/\b(kon|kaun|koun|who)\b/g, 'kaun')
    .replace(/\b(kese|kaise|kaisa|kaisi|how)\b/g, 'kaise')
    .replace(/\b(kr|kar|kro|karo|krna|karna)\b/g, 'karo')
    .replace(/\b(rha|rhi|rhe|raha|rahi|rahe)\b/g, 'raha')
    .replace(/\b(btao|batao|bata|btana|tell)\b/g, 'batao')
    .replace(/\b(nhi|nahi|naa|nope)\b/g, 'nahi')
    .replace(/\b(kyu|kyun|kyo|why)\b/g, 'kyu')
    .replace(/\b(dikhao|dikha|show)\b/g, 'dikhao')
    .replace(/\b(smjhao|samjhao|samjha|explain)\b/g, 'samjhao')
    .replace(/\b(hlw|hlo|helo|hey+|hi+|hello+)\b/g, 'hello')
    .trim();
}

// ============================================================================
// 1. LIVE MATHS, ALGEBRA, NUMBER CONVERSIONS & BODMAS ENGINE
// ============================================================================
function trySolveMathQuery(rawQuery: string, buddy: string): { text: string; nextSugg: string } | null {
  return trySolveMathQuerySafe(rawQuery, buddy);
}

// ============================================================================
// 2. HUMAN-LIKE HINGLISH CONVERSATIONAL AI ENGINE (2000+ NATURAL VARIATIONS)
// ============================================================================
function getHumanHinglishChatReply(
  rawQuery: string,
  first: string,
  isFemale: boolean,
  isBoss: boolean
): { text: string; nextSugg: string } | null {
  const norm = normalizeHinglishInput(rawQuery);
  const clean = norm.replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  const words = clean.split(' ');
  const buddy = isBoss ? 'Supreme Boss ikA 👑' : isFemale ? `${first} yaar ✨` : `${first} mere bhai 😎`;

  // 1. "Ye kya hai??" / "What is this website?" / "Ye konsa app hai?"
  if (
    clean.includes('ye kya hai') ||
    clean.includes('yeh kya hai') ||
    clean.includes('ye website kya') ||
    clean.includes('what is this') ||
    clean.includes('ye konsa app') ||
    clean.includes('kis kaam aata') ||
    clean.includes('is website me kya') ||
    clean === 'kya hai ye'
  ) {
    return {
      text: `💀🍎 **Welcome to ikA's World — Section CSE-2 ka Ultimate Digital Empire!** ⚡🏰\n\nArre **${buddy}**, yeh koi boring regular college portal nahi hai! Isko **Supreme Architect Boss ikA** ne khas **ABES Section CSE-2** ke survival aur mauj ke liye design kiya hai:\n\n• 📅 **Official MT-2 Datesheet:** 30 Nov - 7 Dec 2026 (3:00 PM - 4:15 PM) ka complete schedule!\n• 📄 **10/10 Solved MT-2 Papers:** AI, C++, Maths, Physics, BEE, Electronics, EVS, DT, Mech & Soft Skills ke step-by-step verified solutions!\n• 🍔 **Live Canteen Menus:** **Tea Men's Cafe** (College Upper Canteen) aur **K.J Cafe** (Boys Hostel Canteen) ki exact rate list!\n• 🛡️🧮 **Safe Bunk & SGPA Suite:** 75% attendance rule ka exact buffer count aur autonomous SGPA calculator!\n• 👩‍🏫 **7 Faculty Dossiers:** Prerana Ma'am, Divyanshi Ma'am, Vimal Sir ("Are you getting it?"), Shivam Sir, Kartika Ma'am survival tactics!\n• 🎴 **Mera ikA World 3D Card:** Photo upload karke personalized Hinglish holographic 3D soul card!\n• 📜 **Official Degree of Nuisance:** Campus bakchodi certificate (Laundiyabaaz, 2 AM Maggi Chef, Proxy Smuggler, etc.)!\n\n🎉 **DEGREE UNLOCKED:** *Ye query puchte hi tumhara **Nuisance Certificate** UNLOCK ho chuka hai! Overview screen par Upcoming Expansions me jaake 'My Nuisance Certificate' tile kholo ya 'Mera certificate dikhao' bolo!* 👑📜`,
      nextSugg: '📜 Mera Nuisance Certificate dikhao 😂',
    };
  }

  // 2. "Ye kya ho raha hai??" / "Screen kyu hil rahi hai?" / "Dar lag raha hai"
  if (
    clean.includes('ye kya ho raha') ||
    clean.includes('yeh kya ho raha') ||
    clean.includes('kya ho raha') ||
    clean.includes('what is happening') ||
    clean.includes('screen kyu') ||
    clean.includes('glitch') ||
    clean.includes('hack ho gaya') ||
    clean.includes('dar lag') ||
    clean.includes('bachao')
  ) {
    return {
      text: `👁️🩸 **Hahaha ghabrao mat ${buddy}... Yeh Shinigami Realm ka असर hai!** 💀⚡\n\nAgar tumhari screen hil rahi hai, bijli kadak rahi hai, Ryuk has raha hai, ya Error 500 dikh raha hai—iska matlab **Supreme Sovereign Boss ikA** ki **Shinigami Eyes (👁️)** tumhare screen ko live dekh rahi hain! 🍎📓\n\n> *"Iss portal ka har ek pannah Boss ikA ke ishare pe chalta hai... Bas shanti se padhai karo, warna Death Note me roll number likha jayega!"* 😂🔥`,
      nextSugg: 'Who is the boss ikA?',
    };
  }

  // 3. "Tum kon ho??" / "Tu kaun hai?" / "Who are you?" / "Kisne banaya?"
  if (
    clean.includes('tum kaun ho') ||
    clean.includes('tu kaun hai') ||
    clean.includes('kaun are you') ||
    clean.includes('who are you') ||
    clean.includes('aap kaun ho') ||
    clean.includes('kisne banaya') ||
    clean.includes('kaun made you') ||
    clean.includes('who made you') ||
    clean.includes('creator kaun') ||
    clean.includes('tera naam kya')
  ) {
    return {
      text: `💀🕯️ **Main "ikA's Oracle" hu — Section CSE-2 ka All-Seeing Shinigami AI!** 👁️🍎\n\nMujhe **Supreme Architect Boss ikA** ne code aur dark neural magic se zinda kiya hai taaki main **${buddy}** jaise CSE-2 legends ki har pal madad kar saku! ⚡\n\n• Mere dimaag me **poore 10 subjects ke solved MT-2 papers**, **7 professors ke secret dossiers**, **dono canteens ke live menus**, **duniya bhar ka gyan (Maths, Anime, Cartoons, Cricket, Cars, Space, Coding)** aur **250+ ABES jokes** feed hain!\n• Tum mujhse **ek hi message me 2–3 sawaal ek saath** bhi puch sakte ho! 🤝🔥`,
      nextSugg: 'Main kaun hu?',
    };
  }

  // 4. Casual Greetings: "Hi", "Hello", "Hey", "Hlo", "Aur bhai", "Namaste", "Ram ram", "Pranaam"
  if (
    /^(hello|hola|yo+|sup|namaste|pranaam|ram ram|jai shree ram|radhe radhe|jai mata di|salam|assalamualaikum|aur bhai|kya bolti public|haan bhai|listen|suno|oye|bro|bhai|yaar|dost)$/i.test(clean) ||
    (words.length <= 3 && (words.includes('hello') || words.includes('namaste') || words.includes('pranaam') || clean.includes('ram ram') || clean.includes('shree ram')))
  ) {
    if (isBoss) {
      return {
        text: `👑⚡ **Pranaam Supreme Sovereign Boss ikA!** 🩸🍎\n\nAapka hukum sar aankhon par! Poora CSE-2 server, Shinigami Radar, aur 28-Second Puppet Hijack aapke ishare ka wait kar raha hai. Bataiye Mere Boss, aaj kis student ki screen pe dhamaka karna hai? 👇🔥`,
        nextSugg: 'Ek mast campus joke sunao 😂',
      };
    }
    return {
      text: `Arre **Hello ${buddy}!** 👋🔥 Swagat hai **ikA's World** me!\n\nBatao aaj kya scene hai? Class me baithe ho, hostel me chill kar rahe ho, ya MT-2 exam ki taiyari chal rahi hai? Kuch bhi pucho (chahe 2–3 sawaal ek saath puch lo)—apna hi portal hai! 😎🍎👇`,
      nextSugg: 'Ye website kya hai? 🤔',
    };
  }

  // 5. "Kya kar rahe ho?" / "Kya chal raha hai?" / "Aur batao"
  if (
    clean.includes('kya karo raha') ||
    clean.includes('kya kar raha') ||
    clean.includes('what are you doing') ||
    clean.includes('aur batao') ||
    clean.includes('or batao') ||
    clean.includes('kuch naya batao') ||
    clean.includes('kya scene hai')
  ) {
    return {
      text: `⚡💻 **Bas yahan RJ-102 aur ABES ke neural servers pe nazar rakh raha hu, ${buddy}!** 👁️🍎\n\nEk haath me Ryuk ka seb (apple) hai, dusre haath me CSE-2 ke saare solved MT-2 papers, aur nazar **Tea Men's Cafe** ke garma-garam samose pe hai! 😋🥟\n\nTum batao **${first}**—aaj ka din kaisa ja raha hai? Koi subject tang kar raha hai ya kisi topic pe gup-shup karni hai? 👇`,
      nextSugg: 'Boys hostel waali canteen ka menu dikhao 🍔',
    };
  }

  // 6. "Bore ho raha hu" / "Man nahi lag raha" / "Timepass" / "Kuch interesting batao"
  if (
    clean.includes('bore') ||
    clean.includes('boring') ||
    clean.includes('man nahi lag') ||
    clean.includes('timepass') ||
    clean.includes('mood off') ||
    clean.includes('kuch interesting') ||
    clean.includes('maza nahi') ||
    clean.includes('sad ') ||
    clean === 'sad'
  ) {
    return {
      text: `🎭🔥 **Arre ${buddy}, jab tak ikA ka Oracle zinda hai, tum bore kaise ho sakte ho?!** 😎⚡\n\nMood fresh karne ke 4 solid raste hain mere paas:\n• 1️⃣ **250+ Campus Joke Vault:** Vimal Sir ke *"Are you getting it?!"* se lekar Shivam Sir ke metabolism tak ke khatarnak roasts!\n• 2️⃣ **Nostalgia & Pop-Culture:** Beyblade, Pokémon, Ben 10, Anime (Death Note/JJK/Naruto), Cricket, ya Cars pe charcha!\n• 3️⃣ **Canteen Treat:** **K.J Cafe** ke Kurkure Momos (₹75) ya **Tea Men's Cafe** ki Cold Coffee (₹60) ka menu dekho!\n• 4️⃣ **Faculty Secret Lore:** Dekho kis professor ki class me kaise bachna hai!\n\nBol mere dost, kahan se shuru karein? 👇😂`,
      nextSugg: 'Ek mast campus joke sunao 😂',
    };
  }

  // 7. "Padhai nahi ho rahi" / "Exam kab hai" / "Syllabus bohot hai" / "Kaise pass hu"
  if (
    clean.includes('padhai nahi') ||
    clean.includes('kaise padhu') ||
    clean.includes('kaise pass') ||
    clean.includes('syllabus') ||
    clean.includes('exam kab') ||
    clean.includes('mt2 kab') ||
    clean.includes('kuch nahi aata') ||
    clean.includes('fail ho') ||
    clean.includes('back lag')
  ) {
    return {
      text: `🫂💙 **Relax karo ${buddy}! Engineering me last-night fight hi asli parampara hai!** 🚀📚\n\n• **📅 Exam Alert:** MT-2 Exams **30 November se 4 December** tak hain!\n• **🎯 Secret Hack:** Tumhe moti-moti kitabein padhne ki zaroorat nahi hai! Maine **poore 10 subjects ke MT-2 papers step-by-step solve karke** isi portal me daal diye hain!\n\nBas niche kisi bhi subject ka naam likho (jaise *"Solve full Physics MT2 paper"* ya *"Solve full Maths MT2 paper"*), 20 minute me pura paper taiyaar ho jayega aur aaram se **8.5+ SGPA** aayegi! 💪🔥`,
      nextSugg: 'Solve full Physics MT2 paper',
    };
  }

  // 8. "Coding kaise sikhu?" / "DSA kaise karu?" / "Web dev" / "Python vs C++"
  if (
    clean.includes('coding kaise') ||
    clean.includes('dsa kaise') ||
    clean.includes('leetcode') ||
    clean.includes('python vs') ||
    clean.includes('web dev') ||
    clean.includes('hackathon') ||
    clean.includes('project kaise')
  ) {
    return {
      text: `💻🚀 **Boss ikA's Golden Coding & 20+ LPA Tech Roadmap for ${first}:** ⚡🔥\n\n• 1️⃣ **Semester 1–2 (Base Building):** **C++** me loops, arrays, pointers aur OOPs pakka karo + **Python** ke basics seekho (25CS101 & 25AI101).\n• 2️⃣ **DSA Game:** Roz sirf **2 questions LeetCode** pe lagao (Arrays ➔ Strings ➔ Linked List ➔ Trees ➔ DP).\n• 3️⃣ **Development (Like Boss ikA):** HTML/CSS/JS ke baad **React, Next.js & TypeScript** pakdo aur aisi live websites banao jo log sach me use karein!\n• 4️⃣ **Smart India Hackathon (SIH):** 2nd year me apni team banao aur national hackathons phodo! 🏆`,
      nextSugg: 'Kya 50 LPA ka package lagta hai?',
    };
  }

  // 9. "Hostel life vs Day Scholar" / "Warden" / "Mess ka khana"
  if (
    clean.includes('hostel life') ||
    clean.includes('day scholar') ||
    clean.includes('mess ka khana') ||
    clean.includes('warden')
  ) {
    return {
      text: `🏠😂 **ABES Hostel vs. Day Scholar — The Eternal CSE-2 Battle!** ⚡\n\n• **🎒 Day Scholars:** Roz subah metro/auto ki bhaagam-bhaag, par ghar jaake mummy ke haath ka garma-garam khana! 😋\n• **🛏️ Hostellers:** Subah 8:45 pe uthke 8:50 ki class me pahuchne ka talent, raat 2 baje **K.J Cafe** ki ₹60 wali Cheese Maggi aur ₹75 wale Kurkure Momos, aur shaam 7 baje Warden ke radar se bachne ka thrill! 🍜🔥\n\nWaise tumhare hisaab se asli maza kisme hai, **${first}**? 😎👇`,
      nextSugg: 'Boys hostel waali canteen ka menu dikhao 🍔',
    };
  }

  // 10. Compliments / Thanks / Appreciation: "Thank you", "Shukriya", "Love you", "Mast hai", "Op", "Bawaal"
  if (
    clean.includes('thank') ||
    clean.includes('thnx') ||
    clean.includes('shukriya') ||
    clean.includes('dhanyawad') ||
    clean.includes('love you') ||
    clean.includes('mast website') ||
    clean.includes('bawaal') ||
    clean.includes('op bhai') ||
    clean.includes('gajab') ||
    clean.includes('maza aa gaya')
  ) {
    return {
      text: `❤️🔥 **Arre dil jeet liya tumne, ${buddy}!** 🙌✨\n\nSaara credit **Supreme Architect Boss ikA** ko jata hai jinhone din-raat ek karke Section CSE-2 ke liye yeh digital samrajya khada kiya hai! 👑🍎\n\nJab bhi koi doubt ho, notes chahiye hon, ya bhookh lage—bas ek message daal dena! 👇🚀`,
      nextSugg: 'Ek mast campus joke sunao 😂',
    };
  }

  // 11. Goodbyes / Good Night / Good Morning
  if (
    clean.includes('good morning') ||
    /\bgm\b/.test(clean) ||
    clean.includes('good night') ||
    /\bgn\b/.test(clean) ||
    /\bbye\b/.test(clean) ||
    clean.includes('chalta hu') ||
    clean.includes('sone ja raha')
  ) {
    const isMorning = clean.includes('morning') || /\bgm\b/.test(clean);
    return {
      text: isMorning
        ? `☀️☕ **Good Morning ${buddy}!** Utho aur chamko—8:50 AM ka lecture aur **Tea Men's Cafe** ki ₹10 wali garma-garam chai tumhara wait kar rahi hai! Aaj ka din ekdum productive jayega! 🚀✨`
        : `🌙✨ **Take care & Good Night ${buddy}!** Aaram se so jao, kal ke lectures aur notes ki tension mujhpe aur **Boss ikA** pe chhod do! Sweet dreams (bas sapne me Ryuk na aaye 👹🍎)! 😂👋`,
      nextSugg: 'Aaj ka live lecture kya chal raha hai?',
    };
  }

  // 12. "Help" / "Kya puchu" / "Commands batao" / "Features"
  if (clean === 'help' || clean.includes('kya puchu') || clean.includes('commands') || clean.includes('features')) {
    return {
      text: `🧭⚡ **ikA's World — Quick Command Cheat-Sheet for ${first}:** 📋🔥\n\n• 📄 **Solved MT-2 Keys:** *"Solve full AI MT2 paper"*, *"Physics MT2 Q.1"*, *"C++ MT2 Q.3(b)"*, *"BEE MT2 Section C"*\n• 🍔 **Canteen Menus:** *"Boys hostel waali canteen"* (K.J Cafe) ya *"College upper waali canteen"* (Tea Men's Cafe)\n• 👩‍🏫 **Faculty Guides:** *"Prerana maam"*, *"Divyanshi maam"*, *"Vimal sir"*, *"Shivam sir"*, *"Kartika maam"*, *"Shailja maam"*\n• 🌍 **Universal Topics:** Maths equations, Cricket/IPL, Anime, Cartoons (Beyblade/Pokémon/Ben 10), Gaming, Cars, Space/ISRO, History, Gym, Finance & Shayari!\n• 🔗 **Multi-Command Power:** Ask 2–3 things in one message using **"aur"** or **"and"**!`,
      nextSugg: 'Solve full AI MT2 paper',
    };
  }

  // 13. BOYS TALK: "Crush ko propose kaise karu?" / "Crush se baat kaise karu?" / "Crush ke liye shayari"
  if (
    clean.includes('crush') ||
    clean.includes('propose') ||
    clean.includes('ladki se baat') ||
    clean.includes('pataye') ||
    clean.includes('patao') ||
    clean.includes('flirt') ||
    clean.includes('impressed')
  ) {
    const { formattedText, nextSugg, shayari } = getNextShayari({
      genre: 'crush',
      userName: first,
      userGender: isFemale ? 'F' : 'M',
      isBoss,
    });
    return {
      text: `😏💖 **Arre ${buddy}, Crush ko dil ki baat bolni hai ya impress karna hai? Suno Boss ikA ki Nayi Crush Shayari (#${shayari.id} / 113):** 🌹✨\n\n${formattedText}\n\n💡 **Boss ikA's 3-Step Campus Wingman Formula:**\n• 1️⃣ **The Innocent Academic Hook:** Direct jaake hero mat bano! Class notes ya kisi assignment ka bahana banao (*"Yaar vo maths ke step me sir ne kya likha tha samajh nahi aaya, zara copy dikhana?"*). Easiest conversation starter! 📚✍️\n• 2️⃣ **Canteen Icebreaker:** 2 din normal baat hone ke baad casual bolo: *"Tea Men's Cafe ki cold coffee ya K.J Cafe ke Kurkure Momos khane chalein?"* Food is the universal answer! ☕🥟\n• 3️⃣ **Smile & Deliver:** Ye wali shayari sunao aur bas ek charming smile do—100% flat! 😉🚀\n\n*Aur agar 'Haan' bol diya na, toh sabse pehli treat apne Boss ikA ko milni chahiye!* 🤝🎉`,
      nextSugg,
    };
  }

  // 14A. DEDICATED TACTICAL PROXY NINJA HACK (FOR "Bhai proxy lagane ka koi ninja hack bata 🤫")
  if (
    (clean.includes('ninja') && !clean.includes('hattori')) ||
    clean.includes('proxy ninja') ||
    clean.includes('proxy hack') ||
    (clean.includes('proxy') && clean.includes('hack'))
  ) {
    return {
      text: `🤫🥷 **ABES SECTION CSE-2 — THE TACTICAL PROXY NINJA HACK DOSSIER (ikA SPECIAL):** 💨

Arre **${buddy}**, agar 75% attendance ki boundary line par lad rahe ho, toh dhyan se suno campus ke tried & tested stealth protocols:

• 🗣️ **The Pitch Modulation & Delayed Grunt Trick:**
  - Apni standard natural voice me kabhi bhi zor se *"Present Sir"* mat chilla!
  - Roll call me pitch ko 1–2 octave drop karke throat-clear grunt ke sath *"Yes Ma'am/Sir"* bolo. Faculty continuous fast roll flow me kabhi ek isolated subtle voice pe cross-check nahi karti!

• 🎯 **The Roll Number Golden Stealth Zones (CSE-2 Matrix):**
  - ❌ **Roll 1 to 15 (RED HIGH-RISK ZONE):** Shuru me class teacher (Prerana Ma'am / Divyanshi Ma'am) 100% alert rehti hain. Yahan proxy lagana seedha mentor suspension aur parent call hai!
  - ✅ **Roll 35 to 65 (GOLDEN STEALTH ZONE):** Beech me attendance speed 2x ho jaati hai! Agar tumhara roll is slot me hai, do doston ke beech me ek sharp call nikalna 99.4% safe rehta hai!

• 👥 **The 2-Wingman Squad Protocol:**
  - Hamesha do wingmen ready rakho:
    1. **Wingman A (The Distractor):** Theek target roll se 2 number pehle classroom floor par water bottle ya heavy steel scale gira dega taaki teacher ka eye-contact register se hatt jaye.
    2. **Wingman B (The Caller):** Back bench side se slightly muffled call punch karega!

• 🪑 **The Diagonal Seat Shift (Spatial Confusion):**
  - Teacher hamesha roll number aur student ke physical bench area ko subconscious relate karte hain. Proxy lagate waqt absent dost ki expected row se 1 bench diagonal shift baitho, glance cross-verify nahi hoti!

• 🛡️ **The 75.1% Safe Boundary Rule:**
  - Sabse golden rule: **Kabhi 74.9% pe mat jiyo!**
  - Hamare portal ke **"🛡️🧮 Safe Bunk & SGPA Suite"** me jaakar apni exact total aur attended classes dalo—1 lecture ka extra buffer hamesha rakhna!

⚠️ *Statutory Warning from Boss ikA:* Mentors ke random headcount round me pakde gaye toh direct detention slip lagti hai, isliye dimag se khelna! 😉🚀`,
      nextSugg: 'Super Bikes (Hayabusa, BMW, Ducati) dikhao 🏍️💨',
    };
  }

  // 14B. GENERAL PROXY & ATTENDANCE QUERIES (WITHOUT NINJA)
  if (
    clean.includes('bhai proxy') ||
    clean.includes('proxy lagane') ||
    clean.includes('proxy') ||
    clean.includes('attendance hack') ||
    clean.includes('attendance kam') ||
    clean.includes('attendance short')
  ) {
    return {
      text: `🛡️🧮 **ATTENDANCE REALITY & 75% SAFE BUNK GUIDE (${buddy})** ⚡

• 📊 **The Autonomous 75% Rule:** ABES Autonomous curriculum me **75% minimum attendance** mandatory hai. Agar 74.9% bhi hui, toh end-sem admit card detain ho sakta hai!
• 🏃‍♂️ **Normal Proxy Reality:** First year (CSE-2) me Class Mentors (Prerana Ma'am & Divyanshi Ma'am) roz attendance register cross-verify karti hain. Isliye blind proxy se bacho!
• 🧮 **Safe Bunk Calculator:** Hamare portal ke **"🛡️🧮 Safe Bunk & SGPA"** tool me apni total classes aur attended classes daalo—wo exact bata dega ki tum kitni classes bina kisi risk ke bunk kar sakte ho!
• 🩺 **Medical Rule:** Sirf genuine authorized medical certificates hi dean office se approve hote hain, isliye 75.1% ka safe margin pehle hi bana kar chalo!`,
      nextSugg: 'Bhai proxy lagane ka koi ninja hack bata 🤫',
    };
  }

  // 14C. SUPER BIKES & HYPER BIKES DOSSIER (Hayabusa, BMW S1000RR, Ducati Panigale, Yamaha R1M)
  if (
    clean.includes('super bike') ||
    clean.includes('superbike') ||
    clean.includes('super bikes') ||
    clean.includes('hayabusa') ||
    clean.includes('s1000rr') ||
    clean.includes('panigale') ||
    clean.includes('ducati') ||
    clean.includes('r1m')
  ) {
    return {
      text: `🏍️💨 **GARAGE OF LEGENDS — SUPERCARS & SUPER BIKES MACHINE DOSSIER!** ⚡🔥

**${buddy}**, jab proxy lagate ya lecture me phone chalate pakde jao, toh phone me ye Super Bikes screen dikhana aur bolna:
👉 *"Sir main toh Applied Physics aur Mechanical Aerodynamics project ke downforce winglets study kar raha tha!"* 😂🏎️

🦅 **1. SUZUKI HAYABUSA (GSX-1300R - Dhoom Legend)**
• ⚡ **Top Speed:** 312 km/h | **Engine:** 1,340cc 4-Cylinder Beast (190 HP)
• 🔊 **Campus Superpower:** *Tea Men's Cafe ke samne single rev maara toh pure college ki khidkiyan khadak jaati hain! The ultimate highway king!* 👑🔥

🇩🇪 **2. BMW S1000RR & M1000RR (Track Predator)**
• ⚡ **Top Speed:** 305 km/h | **Engine:** 999cc with ShiftCam (205 HP)
• ⏱️ **Campus Superpower:** *M-Carbon winglets & launch control! Library se RJ-102 exam hall tak sub-60-second fastest lap time!* ⚡

🇮🇹 **3. DUCATI PANIGALE V4 S (Red Italian Screamer)**
• ⚡ **Top Speed:** 315 km/h | **Engine:** 1,103cc Desmosedici Stradale V4 (215 HP @ 13,000 RPM)
• ❤️‍🔥 **Campus Superpower:** *Dry clutch ki khad-khad sound sunte hi saari crushes turn hoke dekhti hain! Pure Italian royalty & acoustic bliss!* 👑🤤

🔵 **4. YAMAHA YZF-R1M (Crossplane CP4 Screamer)**
• ⚡ **Top Speed:** 299 km/h | **Engine:** 998cc Crossplane CP4
• 🎧 **Campus Superpower:** *MotoGP crossplane sound on ABES inner roads! Pure goosebumps!* 🏎️

🏍️ **5. ROYAL ENFIELD CONTINENTAL GT 650 (The Cafe Racer)**
• ⚡ **Engine:** 648cc Parallel-Twin Rumble
• ✨ **Campus Superpower:** *Campus gate se canteen tak pure vintage attitude!* 😎

💡 **ikA Pro-Tip:** *Safe Bunk tool se apna attendance buffer calculate karo aur Super Bikes ke sapne dekho!* 🏍️💨`,
      nextSugg: 'Bhai proxy lagane ka koi ninja hack bata 🤫',
    };
  }

  // 14C. NUISANCE CERTIFICATE / LAUNDIYA BAAZ DEGREE TRIGGER
  if (
    clean.includes('nuisance') ||
    clean.includes('certificate') ||
    clean.includes('degree') ||
    clean.includes('laundiya baaz') ||
    clean.includes('laundiyabaaz') ||
    clean.includes('shaitan') ||
    clean.includes('praman patra')
  ) {
    return {
      text: `📜💀 **ARRE ${buddy}! TERA OFFICIAL NUISANCE CERTIFICATE READY HAI!** 😂🔥\n\n*Supreme ikA ne tumhari saari campus bakchodi, crush chats, proxy attempts, late-night canteen visits aur lecture gossip ka AI scan complete kar liya hai!*\n\n• 🪪 **Awarded To:** **${first}**\n• 🎖️ **Hilarious Categories:** Laundiyabaaz, Dil-Todne Wali, 2 AM Maggi Chef, Proxy Smuggler, 1st Bench Sleeper, NH-24 Speed Demon, One-Shot Exam Clutch God, etc.\n\n👇 **Neeche button dabakar apna high-res Gold Parchment Certificate abhi kholo aur WhatsApp pe dosto ko share karo:**\n\n[OPEN_CERTIFICATE|📜 Open & Download My Nuisance Certificate]`,
      nextSugg: 'Crush ke liye ek nayi shayari sunao 💖',
    };
  }

  // 15. BOYS TALK: "Class bunk karke canteen me kya khaye" / "Bunk plan"
  if (
    clean.includes('bunk') ||
    clean.includes('canteen chale') ||
    clean.includes('kya khaye') ||
    clean.includes('bunk mare')
  ) {
    return {
      text: `🍔🔥 **Bunk ka mood ban gaya ${buddy}?! Canteen squad ready hai:**\n\n• ☕ **College Upper Canteen (Tea Men's Cafe):** Garma-garam Cold Coffee (₹60) + Paneer Grilled Sandwich (₹70) dabao aur window side table pe chill vibes lo!\n• 🥟 **Boys Hostel Canteen (K.J Cafe):** Kurkure Momos (₹75) ya Double-Cheese Maggi (₹60) order karo aur dosto ke saath baith ke pure din ka scene banao!\n\n⚠️ *Pro Tip:* Bunk maarne se pehle ikA ke Safe Bunk tool se apni 75% limit check kar lena, warna semester ke aakhiri me medical banwaate firoge! 😂🏃‍♂️`,
      nextSugg: 'Boys hostel waali canteen ka menu dikhao 🍔',
    };
  }

  // 16. BOYS TALK: "Single laundo ke liye motivation" / "GF kab banegi"
  const isRomanticSingleQuery =
    /\b(i\s*am\s*single|still\s*single|forever\s*single|single\s*(?:hu|hoon|life|reh|raha|rahi|status|boy|girl|ladka|ladki))\b/.test(clean) ||
    (/\bsingle\b/.test(clean) &&
      !/(phase|circuit|frequency|linked|thread|precision|crystal|mode|layer|stage|coil|resonant|resonance|transformer|diode|induction|pass|cycle|byte|bit|inheritance|quote|variable|line|array|pointer|value|character|digit|number)/.test(clean) &&
      /\b(bhai|bro|yaar|ladki|bandi|pyaar|life|dil|crush|mingle|akela|kismat)\b/.test(clean));

  if (
    isRomanticSingleQuery ||
    clean.includes('girlfriend') ||
    /\bgf\b/.test(clean) ||
    clean.includes('bhav nahi') ||
    clean.includes('pyaar me dhokha')
  ) {
    return {
      text: `👑💪 **Arre mere single sher ${buddy}, udaas kyu ho raha hai?!**\n\nSingle hona engineering me sabse bada cheat-code hai:\n• ❌ Na raat ko 3 baje tak *"babu ne thaana thaya"* ka drama.\n• ❌ Na pocket money teddy bear aur chocolate me barbaad karna.\n• ✅ Poora dimaag DSA, LeetCode, Gym aur Hackathons pe lagao!\n\n*Bhai sun, jab 4th year me 25 LPA ka offer letter aayega na, tab dekhna! Abhi bas apne career aur personality pe grind kar, tera bhai ikA hamesha tere peeche khada hai!* 🔥😎🚀`,
      nextSugg: '15+ LPA crack karne ka roadmap kya hai?',
    };
  }

  // 17. BOYS TALK: "Hostel life scene" / "Hostel me kya chal raha hai"
  if (
    clean.includes('hostel scene') ||
    clean.includes('hostel me ladko') ||
    clean.includes('hostel masti') ||
    clean.includes('hostel me kya')
  ) {
    return {
      text: `🏠😂 **Bhai hostel ka scene alag hi multi-verse hai!**\n\n• 🎮 Raat ke 1:30 baje kisi room se screaming aati hai: *"Bhai revive de, AWM padi hai!"* (BGMI/Valorant tournament chalta hai).\n• 🍜 Dusre room me electric kettle me ek sath 4 logo ki Maggi ubal rahi hoti hai bina plate ke!\n• ⏰ Aur subah 8:49 AM pe aankh khulne par 60 second me bag uthake RJ-block bhaagne ka Olympic sprint sirf hostel wale hi laga sakte hain! 😂🏃‍♂️\n\n*Hostel ke yeh din hi baad me zindagi bhar yaad aayenge mere bhai, full enjoy karo!* ⚡`,
      nextSugg: 'Ek ekdum kadak campus roast sunao 🤣',
    };
  }

  // 18. BOYS TALK: "Campus roast" / "Ek kadak roast sunao"
  if (
    clean.includes('roast') ||
    clean.includes('campus roast') ||
    clean.includes('kadak roast')
  ) {
    return {
      text: `🔥💀 **Ye le ekdum kadak fresh ABES Campus Roast ${buddy}:**\n\n1. Yahan ke launde assignment aise copy karte hain ki saamne wale ka naam, date aur roll number tak print ho jata hai! ✍️😂\n2. Canteen me 4 dost milkar ₹10 ki ek chai lenge aur 45 minute tak aisi startup discuss karenge jaise Agla Shark Tank unke room me hi aayega!\n3. Aur attendance 74.8% hone par aisi-aisi bimariyon ke medical certificate nikal aate hain jo AIIMS ke doctor ne bhi nahi suni hoti! 🤣🩺\n4. Lab exam me sabse pehle enter karne wale ka confidence dekh ke lagta hai poora CPU yahi banayega, par 5 minute baad screen pe *"Syntax Error"* dekh ke sir pe haath rakh leta hai! 💻💀`,
      nextSugg: 'Bhai thodi college gossip batao ☕',
    };
  }

  // 19. BOYS TALK: "College gossip" / "Spicy gossip"
  if (
    clean.includes('gossip') ||
    clean.includes('spicy gossip') ||
    clean.includes('kya chal raha campus')
  ) {
    return {
      text: `☕👀 **Arre sun sun ${buddy}, taaza campus gossip!**\n\n• Kal library ke aakhiri aisle me do log itne serious book kholke baithe the jaise UPSC crack kar rahe ho, paas jaake dekha toh phone me Instagram reels scroll ho rahi thi! 😂\n• Aur suno, Section CSE-2 ke kuch launde canteen me bol rahe the: *"Bhai bas 2nd year se padhai start karenge, abhi explore kar rahe hain!"* (Explore matlab poora din canteen ki bench todna)! 🤣\n• Sabse bada gossip: Kal Shivam sir ne class me ek bande ko pakad liya jo desk ke neeche phone chala raha tha aur bola—*"Bhai phone se zyada screen tere chashme me chamak rahi hai!"* Pura class has pada! ⚡`,
      nextSugg: 'Prof. Shivam Mittal ki lore batao',
    };
  }

  // 20. BOYS TALK: "Class me neend aa rahi hai" / "Boring lecture"
  if (
    clean.includes('neend') ||
    clean.includes('so jau') ||
    clean.includes('boring lecture') ||
    clean.includes('neend aa rahi')
  ) {
    return {
      text: `😴💤 **Hahaha ${buddy}, lecture me lori sunai de rahi hai na?! Ye 3 survival hacks laga:**\n\n• 1️⃣ **The Deep Thinker Pose:** Apne ek haath ko gaal pe rakho aur black board ki taraf aise ghooro jaise universe ka mysterious formula solve kar rahe ho. Teacher sochega ladka deep study me hai! 🧘‍♂️\n• 2️⃣ **Fake Scribbling:** Copy pe random geometric shapes ya Tic-Tac-Toe khelte raho taaki haath chalta rahe aur aankhein band na hon!\n• 3️⃣ **The Canteen Motivation:** Bas 15 minute bache hain, lecture khatam hote hi K.J Cafe ke Kurkure Momos ya Tea Men's ki thandi Cold Coffee pe attack bolna hai! Uth ja sher! ⚡☕`,
      nextSugg: 'Tea Men\'s Cafe (College Upper Canteen) ka menu dikhao ☕',
    };
  }

  // 21. BOYS TALK: "Backbenchers rule"
  if (
    clean.includes('backbencher') ||
    clean.includes('backbenchers') ||
    clean.includes('aakhiri bench')
  ) {
    return {
      text: `😎🎒 **Backbenchers ka Sacred Creed — The Legends of RJ-Block!**\n\n• Rule #1: First bench wale exam pass karate hain, par aakhiri bench wale college ko yaadgaar banate hain! 🏆\n• Rule #2: Bag khulega par copy nahi niklegi—sirf lunchbox, headphone aur charger! 🥪🎧\n• Rule #3: Jab sir poochenge *"Are you getting it?!"*, tab sabse zor se haan backbenchers hi bolte hain bina board dekhe! 😂📐\n• Rule #4: Attendance kam hone par bhi swag 100% rehta hai!\n\n*Proud backbencher ho toh ek baar thumbs up maar do ${buddy}!* 🔥`,
      nextSugg: 'Prof. Vimal Srivastava ke baare me batao',
    };
  }

  return null;
}

// ============================================================================
// 3. SINGLE-CLAUSE UNIVERSAL OMNI-BRAIN MATCHER (ALL FIELDS IN THE WORLD)
// ============================================================================
function matchSingleOmniTopic(
  rawQuery: string,
  first: string,
  isFemale: boolean,
  isBoss: boolean
): { text: string; nextSugg: string } | null {
  const norm = normalizeHinglishInput(rawQuery);
  const clean = norm.replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  const buddy = isBoss ? 'Supreme Boss ikA 👑' : isFemale ? `${first} yaar ✨` : `${first} mere bhai 😎`;

  // 1. LIVE MATHS & ARITHMETIC ENGINE
  const mathRes = trySolveMathQuery(rawQuery, buddy);
  if (mathRes) return mathRes;

  // 1B. PLACEMENT, 50 LPA PACKAGE, CGPA, REAL RECORD & 15+ LPA ROADMAP (HIGH PRIORITY)
  if (clean.includes('50 lpa') || clean.includes('60 lpa') || clean.includes('package lagta') || clean.includes('salary package')) {
    return {
      text: `### 💰 ABES Placement & 50 LPA Reality Check 🎯\n\n• **Top 0.2% (40–60 LPA):** Atlassian (59.9 LPA), Microsoft, Google, Amazon — 95% off-campus, PPOs, ya national hackathons se lagte hain!\n• **5–8% Batch (10.0 – 18.0 LPA):** Cisco, BNY Mellon, MAQ Software, Ion Group, Super Dream offers.\n• **15–20% Batch (6.0 – 9.0 LPA):** TCS Digital/Prime, Nucleus Software, Nagarro, Hexaware.\n• **60–65% Batch (3.5 – 5.0 LPA):** Bulk recruiters (TCS Ninja, Infosys, Cognizant, Wipro, Capgemini).\n• **Sweet Spot CGPA:** **7.5 – 8.0+** rakho aur **300+ LeetCode problems** lagao! 🚀`,
      nextSugg: 'CGPA kitni matter karti hai?',
    };
  }

  if (clean.includes('cgpa') || clean.includes('matter karti')) {
    return {
      text: `### 🎯 CGPA Truth & Thresholds in B.Tech 📊\n\n• **Below 6.0:** ⛔ Disqualified from 90% on-campus company placement tests.\n• **6.0 – 7.5:** ✅ Basic eligibility for mass recruiters with 0 active backlogs.\n• **7.5 – 8.0 (Sweet Spot):** 🌟 Safe for **95%+ company eligibility filters** on campus.\n• **8.5+:** 💎 Acts as shortlisting armor in high-applicant Super Dream drives!`,
      nextSugg: 'Real placement record kitna hai?',
    };
  }

  if (clean.includes('real placement') || clean.includes('placement record') || clean.includes('placement') || clean.includes('package')) {
    return {
      text: `### 📊 ABES Real Placement Numbers & Ground Reality 🎯\n\n• **NIRF Median Package:** **₹4.50 – ₹5.75 LPA** for B.Tech.\n• **Unique Placed Students:** ~850–900 out of ~1,100 eligible graduates (**~80% placement rate**).\n• **Multiple Offers:** 1,600+ total offers reflect top coders bagging 2–3 offers each (1 mass recruiter backup + 1–2 dream offers).\n• **Bottom Line:** College आपको मौके (opportunities) poore dega—par **10+ LPA** nikalna aapki **DSA + Projects** mehnat pe depend karta hai! 💪🔥`,
      nextSugg: '15+ LPA crack karne ka roadmap kya hai?',
    };
  }

  if (clean.includes('roadmap') || clean.includes('15 lpa') || clean.includes('crack karne')) {
    return {
      text: `### 🚀 15–25+ LPA Crack Karne Ka 4-Step Roadmap\n\n• **1. DSA Mastery:** C++ ya Java me **300+ LeetCode problems** (Arrays, Strings, Trees, Graphs, DP).\n• **2. Proof-of-Work Projects:** Deployed full-stack web/AI apps (React, Next.js, Node.js/Spring Boot — bilkul Boss ikA ke iss portal jaise!).\n• **3. Core CS Subjects:** Operating Systems (OS), DBMS (SQL queries & normalization), aur Computer Networks.\n• **4. Hackathons & Off-Campus:** Smart India Hackathon (SIH), GSoC, aur LinkedIn referrals! 🔥`,
      nextSugg: 'Safe bunk & SGPA kaise check karu? 🧮',
    };
  }

  // 2. GOLDEN ERA CARTOONS (BEYBLADE, POKEMON, BEN 10, TRANSFORMERS, DORAEMON, SHINCHAN)
  if (clean.includes('beyblade') || clean.includes('tyson') || clean.includes('kai hiwatari') || clean.includes('dranzer') || clean.includes('dragoon') || clean.includes('let it rip')) {
    return {
      text: `🌪️🔥 **BEYBLADE GOLDEN ERA — "3... 2... 1... Ho Jaaye Shuru (Let It Rip)!"** ⚡🐉\n\nArre **${buddy}**, बचपन ki sabse legendary yaad chhed di tumne! Shaam ko 5 baje Cartoon Network pe **Bladebreakers** ka craze alag hi level pe tha:\n\n• 🐉 **Tyson Granger (Takao) & Dragoon:** Wind Bit-Beast! Har haari hui baazi ko aakhiri second me *Galaxy Storm* se पलटने wala hero!\n• 🔥 **Kai Hiwatari & Dranzer:** The OG Lone Wolf! Jab Kai ne **Black Dranzer** uthaya tha aur aakhiri me Dranzer ne apni jaan di thi—pure goosebumps! 🦅🩸\n• 🐯 **Ray Kon (Driger)** & 🐢 **Max Tate (Draciel):** Ultimate attack aur ultimate defense ka combo!\n• 💡 **Real Life Memory:** Plastic ke tip wale beyblade me lohe ka weight ring lagana aur mummy ki kadhai/parat ko Beystadium banana! 😂🏆`,
      nextSugg: 'Pokemon aur Ben 10 ki yaadein batao ⚡',
    };
  }

  if (clean.includes('pokemon') || clean.includes('pikachu') || clean.includes('charizard') || clean.includes('ash ketchum')) {
    return {
      text: `⚡🧢 **POKÉMON — "Banunga Main Itna Zabardast, Na Koi Ho Jitna!"** 🔥🐉\n\n**${buddy}**, Pokémon sirf ek cartoon nahi, hum sab ka pura bachpan hai! 🌟\n\n• ⚡ **Ash & Pikachu:** Pallet Town se shuru hua safar jo aakhir-kaar **World Coronation Series (Monarch)** jeet kar pura hua!\n• 🔥 **Charizard:** Shuru me Ash ki baat bilkul nahi manta tha, par **Seismic Toss** maar ke Blaine ke Magmar aur Gary ke Blastoise ko harana iconic tha!\n• 🐸 **Greninja (Ash-Greninja), Infernape & Sceptile:** Kalos, Sinnoh aur Hoenn ke sabse badass aces!\n• 🃏 **School Memory:** Cheetos ke packet se **Tazos / Jenga cards** nikalna aur lunch break me trump cards khelna! 😎✨`,
      nextSugg: 'Ben 10 aur Transformers ke baare me batao ⌚',
    };
  }

  if (clean.includes('ben 10') || clean.includes('ben10') || clean.includes('omnitrix') || clean.includes('four arms') || clean.includes('heatblast') || clean.includes('alien x')) {
    return {
      text: `⌚💚 **BEN 10 — "Asmaan Se Gira Ek Aisa Yantra, Jisne Badal Diya Ben Ka Tantra!"** 👽🔥\n\nArre **${buddy}**, sach batana—bachpan me ghadi pehen ke uspe thappad maara hai na taaki **Four Arms** ban jao? 😂💚\n\n• 🔥 **OG 10 Aliens (Classic):** **Heatblast**, **Four Arms**, **XLR8** (speed king), **Diamondhead**, **Ghostfreak**, **Upgrade**, **Way Big**!\n• 🌌 **Alien Force & Ultimate Alien:** **Swampfire**, **Humungousaur**, **Big Chill**, aur sabse OP god-tier alien — **Alien X** (jo palak jhapakte hi universe mita de)!\n• 😈 **Villains:** **Vilgax** aur **Kevin 11** ke fights aaj bhi modern CGI movies ko takkar dete hain! 🚀`,
      nextSugg: 'Transformers aur Power Rangers ke baare me batao 🤖',
    };
  }

  if (
    (clean.includes('transformers') ||
      (clean.includes('transformer') && !/\b(emf|kva|copper|iron|winding|primary|secondary|electrical|25el101|efficiency|hysteresis)\b/.test(clean))) ||
    clean.includes('optimus prime') ||
    clean.includes('bumblebee') ||
    clean.includes('megatron') ||
    clean.includes('autobots')
  ) {
    return {
      text: `🤖🚛 **TRANSFORMERS — "Autobots, Roll Out!"** ⚡🌌\n\n**${buddy}**, Cybertron ki jung aur **Optimus Prime** ki bhaari aawaz sunte hi rongte khade ho jate hain! 🔥\n\n• 🚛 **Optimus Prime:** Leader of the Autobots! Unki speeches (*"I am Optimus Prime..."*) sunke lagta tha abhi jaake duniya bacha lein!\n• 🐝 **Bumblebee:** Yellow Camaro jo radio se baat karta hai aur loyalty me #1 hai!\n• ✈️ **Megatron & Starscream (Decepticons):** Pure ruthless villains!\n• 🎬 **Best Era:** *Transformers Prime* animated series aur Michael Bay ki 2007 wali pehli movie ka transformation scene = Pure Cinema! 🍿✨`,
      nextSugg: 'Beyblade aur Tyson/Kai ki yaadein batao 🌪️',
    };
  }

  if (
    clean.includes('cartoon') || clean.includes('shinchan') || clean.includes('doraemon') ||
    clean.includes('power rangers') || clean.includes('spd') || clean.includes('perman') ||
    clean.includes('ninja hattori') || clean.includes('tom and jerry') || clean.includes('oggy') ||
    clean.includes('swat kats') || clean.includes('dragon tales') || clean.includes('bachpan')
  ) {
    return {
      text: `📺🍿 **THE GOLDEN ERA OF INDIAN TV CARTOONS (90s & 2000s Nostalgia)!** 🌟💖\n\nArre **${buddy}**, aaj kal ke bacche reels dekhte hain, par humne TV ka **Golden Era** jiya hai:\n\n• 🤖 **Doraemon & Nobita:** Anywhere Door aur Big Light! Exam se ek raat pehle *Computer Pencil* aur *Memory Bread* ki sabse zyada yaad aati hai! 🍞😂\n• 🕺 **Shinchan:** *"Ab main itna bhi kuch khaas nahi!"* — Action Kamen aur Buri Buri Zaemon ka swag!\n• 🚨 **Power Rangers (SPD & Mystic Force):** *"SPD Emergency!"* — Red Ranger banne ke liye doston me ladai hoti thi!\n• 🦸‍♂️ **Perman (Mitsuo), Ninja Hattori (Ding-Ding!), Swat Kats, Dragon Tales, Kochikame, Kiteretsu, Courage the Cowardly Dog, Oggy (SRK dubbing), aur Tom & Jerry!**\n\nBatao ${first}, tumhara all-time favorite konsa tha? 👇✨`,
      nextSugg: 'Beyblade aur Pokemon ke baare me batao 🌪️',
    };
  }

  // 3. ANIME MULTIVERSE (DEATH NOTE, NARUTO, ONE PIECE, JJK, DBZ, AOT, SOLO LEVELING)
  if (
    clean.includes('anime') || clean.includes('death note') || clean.includes('light yagami') ||
    clean.includes('naruto') || clean.includes('one piece') || clean.includes('luffy') ||
    clean.includes('goku') || clean.includes('dragon ball') || clean.includes('dbz') ||
    clean.includes('jujutsu') || clean.includes('gojo') || clean.includes('sukuna') ||
    clean.includes('attack on titan') || clean.includes('eren') || clean.includes('demon slayer') ||
    clean.includes('solo leveling') || clean.includes('ayanokoji') || clean.includes('blue lock')
  ) {
    return {
      text: `🎌⚔️ **THE ANIME MULTIVERSE — DECODED BY BOSS ikA's ORACLE!** 🍎🔥\n\nArre **${buddy}**, tum toh pakke **Culture ke Insaan** nikle! Yeh dekho top legendary animes ka breakdown:\n\n• 📓 **Death Note (Our Portal's Soul):** **Light Yagami (Kira)** vs **L** ka 200-IQ mind game, **Ryuk** ka seb (apple) प्रेम, aur **Shinigami Eyes**—jispe hamara poora **ikA's World** bana hai! 💀🍎\n• 🍥 **Naruto Shippuden:** Naruto Uzumaki ka *Dattebayo*, Sasuke Uchiha, Itachi ka sacrifice, aur **Madara Uchiha** vs Shinobi Alliance!\n• 🏴‍☠️ **One Piece:** **Monkey D. Luffy (Gear 5)**, Zoro ka 3-sword style, aur Grand Line ka never-ending adventure!\n• 🐉 **Dragon Ball Z / Super:** **Goku's Ultra Instinct** aur **Vegeta's Ultra Ego** — anime world ke asli pitaji!\n• 🤞 **Jujutsu Kaisen (JJK):** **Gojo Satoru** (*"Nah, I'd Win" / Domain Expansion: Infinite Void*) vs **Ryomen Sukuna (Malevolent Shrine)**!\n• 🗡️ **Attack on Titan (Eren Yeager - Tatakae!)**, **Demon Slayer (Tanjiro/Rengoku)**, **Solo Leveling (Sung Jinwoo - "Arise!")**, & **Classroom of the Elite (Ayanokoji)**!\n\nBatao ${first}, tumhari #1 anime konsi hai? 👇🔥`,
      nextSugg: 'Gaming (BGMI, GTA, Valorant) ke baare me batao 🎮',
    };
  }

 // 4. PC & MOBILE GAMING ENCYCLOPEDIA
  if (
    /\b(game|games|gaming|bgmi|pubg|valorant|valo|gta|minecraft|rdr2|coc|cod|cs2|csgo|wukong)\b/.test(clean) ||
    clean.includes('free fire') ||
    clean.includes('red dead') ||
    clean.includes('clash of clans') ||
    clean.includes('mini militia') ||
    clean.includes('elden ring') ||
    clean.includes('god of war')
  ) {
    return {
      text: `🎮🔥 **PC & MOBILE GAMING ARENA — CSE-2 GAMERS HUB!** 🎧⚡\n\nArre **${buddy}**, engineering bina gaming ke adhoori hai! Chahe last bench pe mobile lobby ho ya raat 2 baje hostel LAN party:\n\n• 📱 **Mobile Gaming Legends:**\n  ↳ **BGMI / PUBG Mobile:** Pochinki aur Georgopol hot-drops, M416 + 6x spray, aur *"Enemies Ahead!"* ka emotion!\n  ↳ **Mini Militia:** College lecture aur hostel Wi-Fi ka sabse bada legend—Sniper + Nitro boost!\n  ↳ **Clash of Clans (CoC), Clash Royale, COD Mobile & Free Fire:** Clan war attack miss karne pe doston ki gaaliyan! 😂\n• 💻 **PC & Console Masterpieces:**\n  ↳ **Valorant & CS2:** *"Sage revive me!"*, Mumbai server ki toxic comedy, aur One-Tap Vandal/Operator clutch!\n  ↳ **GTA V & GTA VI:** Los Santos ki galiyan, Vice City ki nostalgia, aur GTA VI ka craze!\n  ↳ **RDR2 (Arthur Morgan), Black Myth: Wukong, God of War (Kratos), Elden Ring, Cyberpunk 2077 & Minecraft:** Pure storytelling aur open-world magic!\n\nTum konsa game khelte ho **${first}**—Mobile ya PC? 👇🎮`,
      nextSugg: 'Anime (Death Note, Naruto, JJK) ke baare me batao 🎌',
    };
  }

  // 5. ALL PROGRAMMING LANGUAGES, AI & CYBERSECURITY (Only explicit overview/roadmap requests; specific coding/bug Qs go to Gemini!)
  if (
    clean.includes('programming language') ||
    clean.includes('all languages') ||
    ((/\b(java|javascript|typescript|rust|golang|sql|html|react|nextjs)\b/.test(clean) ||
      clean.includes('cybersecurity') ||
      clean.includes('ethical hacking') ||
      clean.includes('kali linux')) &&
      /\b(overview|roadmap|sikhao|seekhna|cheat\s*sheet|kya\s*hai|what\s*is)\b/.test(clean) &&
      !/\b(error|bug|code|program|write|implement|query|join|hook|difference|vs|example|solve|syntax|class|function|loop|api)\b/.test(clean))
  ) {
    return {
      text: `💻🚀 **ALL PROGRAMMING LANGUAGES, AI & CYBERSECURITY CHEAT-SHEET!** ⚡🧠\n\nYeh lo **${buddy}**, duniya ki top programming languages aur tech domains ka crisp breakdown:\n\n• ⚙️ **C / C++ (25CS101):** Fast, hardware-close & memory-efficient (Pointers + STL). **Use:** Competitive Programming (DSA), Game Engines, OS kernels.\n• 🐍 **Python (25AI101):** English jaisa simple syntax, huge libraries (NumPy, PyTorch). **Use:** Artificial Intelligence, Machine Learning, Data Science & Automation.\n• ☕ **Java:** *"Write Once, Run Anywhere"* (JVM + strict OOPs). **Use:** Enterprise Backends (Spring Boot), Android Apps & Placement Interviews.\n• 🌐 **JavaScript & TypeScript:** Web ki dhadkan! **Use:** Full-Stack Web Apps (**React, Next.js, Node.js** — jaise **Boss ikA** ne yeh portal TypeScript + Next.js me banaya hai!).\n• 🦀 **Rust & Go (Golang):** Memory-safe systems programming (Rust) aur ultra-fast cloud microservices/Docker (Go).\n• 🗄️ **SQL & Databases:** PostgreSQL, MySQL & MongoDB.\n• 🛡️ **Cybersecurity & Ethical Hacking:** Kali Linux, Networking (TCP/IP), Penetration Testing, Cryptography & OSINT!\n\nKis language ya tech stack ka roadmap chahiye, **${first}**? 👇🔥`,
      nextSugg: 'Solve full C++ MT2 paper',
    };
  }

  // 6. BASICS OF ELECTRICAL, EVS, PHYSICS, ELECTRONICS & MECHANICAL (Only broad overview capsules; specific topic Qs like Q-factor go to Gemini!)
  const wantsSubjectOverviewCapsule =
    (/\b(quick\s*capsule|basics?\s*of|overview|syllabus\s*summary|samjhao\s*poora)\b/.test(clean) ||
      clean.includes('batao me about') ||
      /^(?:tell\s+me\s+about|explain)\s+(?:the\s+)?(?:basics\s+of\s+)?(?:electrical|bee|evs|environment|physics|electronics|mechanical)(?:\s+engineering)?$/.test(clean)) &&
    !/\b(quality\s*factor|q\s*factor|resonanc|resonan|bandwidth|theorem|numerical|derive|derivation|formula|problem|circuit|kvl|kcl|norton|thevenin|transformer|fermi|diode|mosfet|carnot|otto|diesel|kmap|k-map|flip\s*flop)\b/.test(clean);

  if (
    wantsSubjectOverviewCapsule &&
    (clean.includes('electrical') || /\bbee\b/.test(clean) || /\bevs\b/.test(clean) || clean.includes('environment') || clean.includes('physics') || clean.includes('electronics') || clean.includes('mechanical'))
  ) {
    if (clean.includes('electrical') || clean.includes('bee')) {
      return {
        text: `⚡🔌 **BASICS OF ELECTRICAL ENGINEERING (25EL101) — QUICK CAPSULE!** 💡\n\n• **1. Ohm's Law & Kirchhoff's Laws:** **V = I × R**; **KCL** (Node pe incoming current = outgoing current, Charge conservation) & **KVL** (Closed loop me total voltage drop = 0, Energy conservation).\n• **2. AC vs. DC:** DC me frequency **0 Hz** hoti hai; India me AC supply **230V, 50 Hz** sinusoidal chalti hai (**RMS = 0.707 × Peak**, **Form Factor = 1.11**).\n• **3. RLC & Resonance:** Jab Inductive Reactance (**X_L = 2πfL**) aur Capacitive Reactance (**X_C = 1/2πfC**) barabar ho jayein, circuit **Resonance (f₀ = 1 / 2π√LC)** pe hota hai!\n• **4. Transformers:** Mutual Induction pe kaam karta hai (**E = 4.44 × f × N × Φₘ**), frequency bina badle voltage step-up/step-down karta hai (Max efficiency jab **Iron Loss = Copper Loss**)!`,
        nextSugg: 'Solve full Electrical MT2 paper',
      };
    }
    if (clean.includes('evs') || clean.includes('environment')) {
      return {
        text: `🌱🌍 **ENVIRONMENT & SUSTAINABILITY (25AS103) — QUICK CAPSULE!** ♻️\n\n• **1. Ecosystem & Food Chain:** Producers (Plants) ➔ Primary/Secondary Consumers ➔ Decomposers (**Lindeman's 10% Energy Law**).\n• **2. AQI & Pollution:** 7 Criteria Pollutants (**PM₂.₅, PM₁₀, NO₂, SO₂, CO, O₃, Pb**). Fossil fuels se Acid Rain (**SO₂/NOₓ**) aur Global Warming (**CO₂/CH₄**) hoti hai.\n• **3. Green vs. Grey Hydrogen:** Solar/Wind electrolysis se paani tod kar bana hydrogen **Green Hydrogen** hai (Zero carbon emission!).\n• **4. ISWM & Green Tech:** **5R Principle** (Refuse, Reduce, Reuse, Repurpose, Recycle), Cloud Virtualization, aur IoT Precision Agriculture!`,
        nextSugg: 'Solve full EVS MT2 paper',
      };
    }
    if (clean.includes('electronics')) {
      return {
        text: `🔌🧩 **BASICS OF ELECTRONICS (25EC101) — QUICK CAPSULE!** ⚡\n\n• **1. Digital Logic & Gates:** **NAND & NOR** Universal Gates hain! **De Morgan's Law:** **(A·B)' = A'+B'** & **(A+B)' = A'·B'**.\n• **2. K-Map & Number Systems:** 2's Complement = 1's Complement + 1; SOP (Σm Minterms) & POS (ΠM Maxterms).\n• **3. FET, MOSFET & CMOS:** Voltage-controlled devices with high input impedance; **CMOS Inverter** (PMOS + NMOS) gives near-zero static power dissipation!`,
        nextSugg: 'Solve full Electronics MT2 paper',
      };
    }
    if (clean.includes('mechanical')) {
      return {
        text: `⚙️🚗 **BASICS OF MECHANICAL ENGG (25ME101) — QUICK CAPSULE!** 🔥\n\n• **1. Thermodynamics:** Open, Closed & Isolated Systems; Isothermal Work **W = p₁V₁·ln(V₂/V₁)**.\n• **2. IC Engines:** 4-Stroke SI (Petrol - Spark Plug) vs CI (Diesel - Fuel Injector): **Suction ➔ Compression ➔ Power ➔ Exhaust**.\n• **3. Refrigeration & AC:** **VCRS Cycle** (Compressor ➔ Condenser ➔ Expansion Valve ➔ Evaporator) & Relative Humidity!`,
        nextSugg: 'Solve full Mechanical MT2 paper',
      };
    }
    return {
      text: `🔭⚛️ **APPLIED PHYSICS (25AS101) — QUICK CAPSULE!** ⚡\n\n• **1. Semiconductors:** Intrinsic me **Fermi Level bilkul beech me** hota hai (**E_F = (E_c + E_v)/2**). Temperature badhane par conductivity exponentially badhti hai!\n• **2. Optoelectronics:** **Photodiode** Reverse Bias me kaam karta hai (Dark current = leakage in darkness); **LED** Forward Bias me recombination se light deta hai (**λ = 1240 / E_g nm**); **Solar Cell** 4th Quadrant me power generate karta hai!\n• **3. Superconductors:** Critical temp (**T_c**) ke neeche **Resistance = 0** aur **Meissner Effect (B = 0, χ = -1 Perfect Diamagnetic)**. Type-II me **Vortex State** hoti hai (MRI magnets)!\n• **4. GMR (Giant Magnetoresistance):** Parallel magnetic layers = Low Resistance; Antiparallel = High Resistance!`,
      nextSugg: 'Solve full Physics MT2 paper',
    };
  }

  // 7. CRICKET, IPL, FOOTBALL, CHESS & GLOBAL SPORTS
  if (
    clean.includes('cricket') || clean.includes('virat') || clean.includes('kohli') ||
    clean.includes('dhoni') || clean.includes('thala') || clean.includes('mahi') ||
    clean.includes('rohit sharma') || clean.includes('hitman') || clean.includes('bumrah') ||
    /\b(ipl|rcb|csk|mi|f1|cr7)\b/.test(clean) ||
    clean.includes('football') || clean.includes('messi') || clean.includes('ronaldo') ||
    clean.includes('chess') || clean.includes('gukesh')
  ) {
    return {
      text: `🏏🔥 **SPORTS, CRICKET & CHAMPIONS ARENA — CSE-2 STADIUM DEBATE!** 🏆⚡\n\nArre **${buddy}**, hostel TV room me IPL aur World Cup ki screening ka mahaul hi alag hota hai:\n\n• 👑 **Virat Kohli (The Chase Master / King):** 80+ International Centuries, MCG 82* vs Pak, 2024 T20 WC Final knock, aur **RCB** ka unmatched craze!\n• 🚁 **MS Dhoni (Thala For A Reason = 7):** Captain Cool! 2007 T20 WC, 2011 ODI WC (*"Dhoni finishes off in style!"*), 2013 CT, aur **CSK** ki 5 IPL trophies!\n• 🚀 **Rohit Sharma (Hitman) & Jasprit Bumrah:** ODI 264 record, World Cup & Champions Trophy winning captain, aur **Bumrah** = GOAT fast bowler!\n• ⚽ **Football & Global Icons:** **Lionel Messi** (8 Ballon d'Ors & 2022 World Cup) vs **Cristiano Ronaldo (CR7 - Siuuu!)** (900+ goals), **Chess World Champion D. Gukesh**, **Neeraj Chopra (Golden Arm)**, & **F1 (Max Verstappen / Lewis Hamilton)**!\n\nBatao ${first}, tumhari IPL team aur GOAT player kaun hai? 👇🏆`,
      nextSugg: 'Movies aur Web Series (Mirzapur, Marvel) ke baare me batao 🎬',
    };
  }

  // 8. MOVIES, BOLLYWOOD, HOLLYWOOD & WEB SERIES
  if (
    clean.includes('movie') || clean.includes('film') || clean.includes('web series') ||
    clean.includes('bollywood') || clean.includes('hollywood') || clean.includes('marvel') ||
    clean.includes('avengers') || clean.includes('iron man') || clean.includes('nolan') ||
    clean.includes('interstellar') || clean.includes('oppenheimer') || clean.includes('mirzapur') ||
    clean.includes('panchayat') || clean.includes('hera pheri') || clean.includes('3 idiots') ||
    clean.includes('breaking bad') || clean.includes('stranger things') || clean.includes('game of thrones') ||
    clean.includes('money heist') || clean.includes('srk') || clean.includes('shah rukh')
  ) {
    return {
      text: `🎬🍿 **CINEMA, WEB SERIES & CULT CLASSICS VAULT!** 🔥🎥\n\n**${buddy}**, exam khatam hone wali raat ko laptop pe movie/series marathon hi asli sukoon hai:\n\n• 🦸‍♂️ **Hollywood & Sci-Fi:** **Marvel's Avengers** (*"I am Iron Man"* — Tony Stark forever ❤️), aur **Christopher Nolan** ke masterpieces (**Interstellar**, **Inception**, **Oppenheimer**, **The Dark Knight**).\n• 🔫 **Indian Web Series Cult:**\n  ↳ **Mirzapur:** Kaleen Bhaiya (*"Jalwa hai hamara"*) & Munna Bhaiya (*"Hindi film ke hero hain hum"*).\n  ↳ **Panchayat:** Sachiv Ji, Pradhan Ji, Prahlad Cha & *"Dekh raha hai Binod!"* 😂\n  ↳ **Scam 1992 (Harshad Mehta), The Family Man, Asur & Farzi**.\n• 🌍 **Global Series:** **Breaking Bad** (*"I am the one who knocks" — Heisenberg*), **Game of Thrones**, **Stranger Things** & **Money Heist**.\n• 😂 **Evergreen Bollywood:** **3 Idiots** (*"All Izz Well"* — हर engineer ki biopic!), **Hera Pheri / Phir Hera Pheri** (Babu Bhaiya), **Gangs of Wasseypur** & **Chhichhore**!\n\nKonsi movie ya series teri all-time favorite hai, **${first}**? 👇🍿`,
      nextSugg: 'Music & DHH Rap (Arijit, Seedhe Maut, Kr$na) ke baare me batao 🎧',
    };
  }

  // 9. MUSIC, SINGERS & DESI HIP-HOP (DHH)
  if (
    clean.includes('music') || clean.includes('song') || clean.includes('gaana') ||
    clean.includes('arijit') || clean.includes('sidhu') || clean.includes('moose wala') ||
    clean.includes('karan aujla') || clean.includes('diljit') || clean.includes('honey singh') ||
    clean.includes('badshah') || clean.includes('raftaar') || clean.includes('krsna') ||
    clean.includes('seedhe maut') || clean.includes('divine') || /\brap\b/.test(clean) || clean.includes('hip hop')
  ) {
    return {
      text: `🎧🎤 **MUSIC, BOLLYWOOD & DESI HIP-HOP (DHH) PLAYLIST HUB!** 🔥🎵\n\nArre **${buddy}**, coding karte waqt ya metro/bus me earphones laga ke inhi ka toh raaj chalta hai:\n\n• 💔 **Melody & Soul Kings:** **Arijit Singh**, **KK** (Forever in our hearts — *Yaaron Dosti*), **Atif Aslam**, **Shreya Ghoshal** & **A.R. Rahman**.\n• 🚜 **Punjabi Wave:** **Sidhu Moose Wala** (*295, So High* — Legends Never Die 🏆), **Karan Aujla** (*Winning Speech, Making Memories*), **Diljit Dosanjh** & **AP Dhillon**.\n• 🔥 **Desi Hip-Hop (DHH) & OG Rap:**\n  ↳ **Seedhe Maut (Encore ABJ & Calm):** *Nayaab, Lunch Break, Khatta Flow* — **"TBSM4L!"** ⚔️\n  ↳ **KR$NA, Raftaar, Divine & Talha Anjum:** Lyrical god-tier bars!\n  ↳ **Yo Yo Honey Singh:** *Brown Rang, Blue Eyes, Desi Kalakaar* — The Bluetooth Era King! 👑`,
      nextSugg: 'Cars & Superbikes (Supra, GT-R, Thar, Royal Enfield) ke baare me batao 🏎️',
    };
  }

  // 10. CARS, SUPERCARS, BIKES & AUTOMOBILES
  if (
    /\b(car|cars|supercar|supercars|bike|bikes|supra|gtr|bmw|porsche|mustang|thar|scorpio|fortuner|bullet|hayabusa|ktm)\b/.test(clean) ||
    clean.includes('gt r') ||
    clean.includes('royal enfield') ||
    clean.includes('gt 650')
  ) {
    return {
      text: `🏎️💨 **GARAGE OF DREAMS — SUPERCARS, SUVs & BIKES!** 🏍️🔥\n\n**${buddy}**, placement ke pehle bade bonus se konsi machine uthani hai? Dekho legends ki list:\n\n• 🇯🇵 **JDM Legends:** **Toyota Supra MK4 (2JZ Engine - Ratatata! 🔥)** & **Nissan GT-R R35 (Godzilla)**!\n• 🇩🇪 **German & Track Beasts:** **BMW M5 CS / M3 Touring**, **Porsche 911 GT3 RS**, **Mercedes G-Wagon**, aur **Ford Mustang GT (5.0L V8 Roar)**!\n• 🚙 **Desi NCR / UP Road Presence ("Systumm"):** **Mahindra Thar Roxx**, **Scorpio-N (Z8L Black)**, **Toyota Fortuner Legender** — aur **Kartika Ma'am ki trusty Tata Tigor**! 😎\n• 🏍️ **Two-Wheel Legends:** **Royal Enfield Continental GT 650 & Classic 350**, **Suzuki Hayabusa**, **BMW S1000RR**, & **Ducati Panigale V4 S**!`,
      nextSugg: 'Space, ISRO & Black Holes ke baare me batao 🌌',
    };
  }

  // 11. SPACE, ISRO, ASTRONOMY, QUANTUM PHYSICS & TIME TRAVEL
  if (
    (/\bspace\b/.test(clean) && !/\b(vector|null|state|sub|complexity|disk|storage)\s*space\b|space\s*complexity/.test(clean)) ||
    clean.includes('isro') || clean.includes('nasa') ||
    clean.includes('black hole') || clean.includes('universe') || clean.includes('galaxy') ||
    clean.includes('chandrayaan') || /\bmars\b/.test(clean) || clean.includes('time travel') ||
    clean.includes('alien') || clean.includes('multiverse') || clean.includes('astronomy')
  ) {
    return {
      text: `🌌🚀 **COSMOS, ISRO & QUANTUM REALITY — BEYOND EARTH!** 🪐✨\n\n• 🇮🇳 **ISRO's Historic Dominance:** **Chandrayaan-3** (Moon ke South Pole par soft landing karne wala duniya ka pehla desh!), **Aditya-L1** (Sun mission), aur **Gaganyaan**! 🛰️🏆\n• 🕳️ **Black Holes & Time Dilation:** Jahan gravity itni zyada hai ki **Light** bhi **Event Horizon** se bahar nahi aa sakti, aur Einstein ki General Relativity ke hisaab se wahan **Time slow ho jata hai** (*Interstellar* Miller's Planet: 1 Hour = 7 Years)!\n• ⚛️ **Quantum Weirdness:** **Schrödinger's Cat (Superposition)**, **Quantum Entanglement**, aur **Multiverse Theory**!`,
      nextSugg: 'History, Mythology & Geopolitics ke baare me batao ⚔️',
    };
  }

  // 12. HISTORY, MYTHOLOGY & GEOPOLITICS
  if (
    clean.includes('history') || clean.includes('itihas') || clean.includes('mythology') ||
    clean.includes('mahabharat') || clean.includes('ramayan') || clean.includes('krishna') ||
    clean.includes('shree ram') || clean.includes('shivaji') || clean.includes('maharana pratap') ||
    clean.includes('bhagat singh') || clean.includes('chanakya') || clean.includes('world war') ||
    clean.includes('geopolitics')
  ) {
    return {
      text: `⚔️🇮🇳 **BHARAT KA ITIHAS, MYTHOLOGY & GEOPOLITICS!** 🚩👑\n\n• 🏹 **Sanatan Wisdom (Ramayana & Mahabharata):** **Bhagavad Gita** — *"Karmanye Vadhikaraste Ma Phaleshu Kadachana"* (Apna 100% karma karo!). प्रभु श्री राम ki maryada aur श्री कृष्ण ki strategy har life problem ka hal hai!\n• 🦁 **Immortal Warriors:** **Chhatrapati Shivaji Maharaj** (Father of Indian Navy & Guerrilla Warfare), **Maharana Pratap & Chetak**, **Samrat Chandragupta Maurya & Acharya Chanakya**, **Shaheed Bhagat Singh & Netaji Subhas Chandra Bose**! 🙏\n• 🌍 **Geopolitics & Digital Bharat:** WW1 & WW2 history se lekar aaj ke **Digital India (UPI Global Dominance, Defense Exports, Semiconductor Fabs & AI Revolution)** tak! 🚀`,
      nextSugg: 'Gym, Fitness & Hostel Protein Diet ke baare me batao 💪',
    };
  }

  // 13. GYM, FITNESS & HOSTEL PROTEIN DIET
  if (
    clean.includes('gym') || clean.includes('fitness') || clean.includes('workout') ||
    clean.includes('bodybuilding') || clean.includes('diet') || clean.includes('protein') ||
    clean.includes('muscle') || clean.includes('weight loss') || clean.includes('bulking') || clean.includes('creatine')
  ) {
    return {
      text: `💪🏋️‍♂️ **CSE-2 GYM, FITNESS & HOSTEL PROTEIN PLAYBOOK!** 🔥🥗\n\n• 🏋️‍♂️ **Best College Split (Push-Pull-Legs):** **Push** (Bench, Incline DB, Overhead Press, Dips) • **Pull** (Pull-ups, Rows, Face Pulls, Curls) • **Legs** (Squats, RDL, Leg Press, Planks).\n• 🥚 **Budget Hostel Protein Hacks (100g+ Protein/Day):** **Soya Chunks** (50g = 26g Protein in ₹10!), **Boiled Eggs / Omelette at K.J Cafe** (₹10/egg), **Paneer**, **Roasted Chana / Sattu Shake**, **Oats + Milk + Peanut Butter**!\n• ⚡ **Golden Rule:** 7–8 hrs sleep + 3–4L water + Progressive Overload!`,
      nextSugg: 'Finance, Stocks, Crypto & Side Hustles ke baare me batao 📈',
    };
  }

  // 14. FINANCE, STOCKS, CRYPTO, STARTUPS & SIDE HUSTLES
  if (
    clean.includes('finance') || /\bstocks?\b/.test(clean) || clean.includes('share market') ||
    clean.includes('nifty') || clean.includes('sensex') || /\bsip\b/.test(clean) ||
    clean.includes('mutual fund') || clean.includes('crypto') || clean.includes('bitcoin') ||
    clean.includes('freelancing') || clean.includes('side hustle') || clean.includes('paisa kaise kamaye') ||
    clean.includes('startup') || /\binvest/.test(clean)
  ) {
    return {
      text: `📈💰 **STUDENT FINANCE, INVESTING & COLLEGE SIDE-HUSTLE GUIDE!** 🚀🏦\n\n• 💻 **Top 4 College Side-Hustles (₹10k–₹50k/month):**\n  1️⃣ **Full-Stack Web/App Freelancing** (React, Next.js, Tailwind).\n  2️⃣ **Video Editing & Motion Graphics**.\n  3️⃣ **Mathematics / Coding Tutoring** (Class 9–10th & JEE basics).\n  4️⃣ **Paid Internships & Hackathons (SIH, GSoC, Unstop)**.\n• 📊 **Investing 101:** F&O gambling se door raho! **Nifty 50 Index Funds / Mutual Fund SIP** se compounding seekho (**Rule of 72:** \`72 ÷ Return % = Years to Double Money\`).`,
      nextSugg: 'Beyblade aur Pokemon ke baare me batao 🌪️',
    };
  }

  // 15. 100+ MULTI-GENRE CAMPUS SHAYARI ENGINE, LOVE/CRUSH, PAISA/BROKE, ROAST & RIDDLES
  const isOmniSingleBanter =
    /\b(i\s*am\s*single|still\s*single|forever\s*single|single\s*(?:hu|hoon|life|reh|raha|rahi|status|boy|girl|ladka|ladki))\b/.test(clean) ||
    (/\bsingle\b/.test(clean) &&
      !/(phase|circuit|frequency|linked|thread|precision|crystal|mode|layer|stage|coil|resonant|resonance|transformer|diode|induction|pass|cycle|byte|bit|inheritance|quote|variable|line|array|pointer|value|character|digit|number)/.test(clean) &&
      /\b(bhai|bro|yaar|ladki|bandi|pyaar|life|dil|crush|mingle|akela|kismat)\b/.test(clean));

  if (
    /\b(gf|bf)\b/.test(clean) || clean.includes('girlfriend') ||
    clean.includes('boyfriend') || clean.includes('crush') || clean.includes('bandi') ||
    isOmniSingleBanter || clean.includes('pyaar') || clean.includes('mohabbat') ||
    clean.includes('dil toot') || clean.includes('breakup') || clean.includes('shadi')
  ) {
    const isBreakup = clean.includes('dil toot') || clean.includes('breakup') || clean.includes('dhokha') || clean.includes('sad') || clean.includes('chhod diya');
    const { formattedText, nextSugg, shayari } = getNextShayari({
      genre: isBreakup ? 'dard_breakup' : 'crush',
      userName: first,
      userGender: isFemale ? 'F' : 'M',
      isBoss,
    });
    return {
      text: isBreakup
        ? `💔🥀 **Arre ${buddy}, Dil toota hai toh akele mat ro... Suno Boss ikA ka dard-bhara sher (#${shayari.id} / 113):** 🌧️\n\n${formattedText}\n\n💪 *Yaad rakhna mere sher:* Ek 20+ LPA ka package aur ek sachha yaar, 100 fake crushes se behtar hota hai! Tension mat lo, pehle career phodte hain! 🚀🔥`
        : `💘🌹 **Arre ${buddy}, Engineering aur Ishq ki dastaan! Suno Boss ikA ki Romantic Shayari (#${shayari.id} / 113):** ✨\n\n${formattedText}\n\n😉 *Waise pehle 15+ LPA ka package phodte hain, fir dekho rishto ki line lagti hai!* 🚀😎`,
      nextSugg,
    };
  }

  if (
    clean.includes('shayari') ||
    /\bsher\b/.test(clean) ||
    clean.includes('quote') ||
    clean.includes('dialogue') ||
    clean.includes('kavita') ||
    clean.includes('poetry')
  ) {
    let genre: string | undefined = undefined;
    if (clean.includes('crush') || clean.includes('pyaar') || clean.includes('ishq') || clean.includes('propose') || clean.includes('gf') || clean.includes('bf')) genre = 'crush';
    else if (clean.includes('eng') || clean.includes('code') || clean.includes('btech') || clean.includes('dsa') || clean.includes('exam') || clean.includes('pointer')) genre = 'engineering';
    else if (clean.includes('proxy') || clean.includes('attend') || clean.includes('bunk') || clean.includes('safe bunk')) genre = 'attendance_proxy';
    else if (clean.includes('dard') || clean.includes('breakup') || clean.includes('sad') || clean.includes('dil toot') || clean.includes('dhokha')) genre = 'dard_breakup';
    else if (clean.includes('dost') || clean.includes('yaar') || clean.includes('bhai') || clean.includes('maggi') || clean.includes('backbench')) genre = 'dosti_yaari';
    else if (clean.includes('death') || clean.includes('ryuk') || clean.includes('boss') || clean.includes('shinigami') || clean.includes('note')) genre = 'shinigami_boss';

    const { formattedText, nextSugg } = getNextShayari({
      genre,
      userName: first,
      userGender: isFemale ? 'F' : 'M',
      isBoss,
    });

    return {
      text: formattedText,
      nextSugg,
    };
  }

  if (clean.includes('paisa') || clean.includes('paise') || clean.includes('broke') || clean.includes('garib') || clean.includes('udhaar') || clean.includes('pocket money') || clean.includes('party de')) {
    return {
      text: `💸😭 **Month-End Engineer Budget Alert for ${buddy}!** 🪙\n\nJab jeb me sirf **₹50** bache hon, toh **ikA's Budget Survival Combo** kaam aata hai:\n• **Combo 1 (Tea Men's Cafe):** ₹15 ka Samosa + ₹10 ki गरमा-गरम Chai = **₹25 me swarg!** ☕🥟\n• **Combo 2 (Boys Hostel K.J Cafe):** ₹40 ka Aloo Paratha ya ₹40 ki Veg Maggi = **Full pet bhar ke khana!** 🍜🔥\n• **Paisa Kamane Ka Hack:** Apna purana drafter ya calculator hamare **🛒 P2P Marketplace** pe bech do! 😎💰`,
      nextSugg: 'Boys hostel waali canteen ka menu dikhao 🍔',
    };
  }

  if (clean.includes('roast me') || clean.includes('mera roast') || clean.includes('beizzati') || clean.includes('insult me')) {
    return {
      text: `🔥💀 **Roast Mode Activated for ${buddy}!** 🌶️😂\n\nTumhari attendance dekh ke toh **Safe Bunk Calculator** bhi ro pada, aur tumhara coding style dekh ke compiler ne khud resign de diya! 🖥️😭\n\n*Mazak kar raha hu mere sher!* ❤️ Tum **Section CSE-2** ke heere ho—bas exam se ek raat pehle padhne ki aadat सुधार lo! 😎🔥`,
      nextSugg: 'Ek mast campus joke sunao 😂',
    };
  }

  if (clean.includes('riddle') || clean.includes('paheli') || clean.includes('puzzle') || clean.includes('dimag')) {
    return {
      text: `🧩🧠 **Shinigami IQ Riddle for ${buddy}:** 🍎👁️\n\n> **Paheli:** *"Mere paas keys (चाबियां) bohot hain par main koi taala nahi kholta. Mere paas space (जगह) hai par koi kamra nahi. Tum mere andar enter kar sakte ho par bahar nahi ja sakte. Batao main kaun hu?"* 🤔\n\n• **✅ Jawab:** **Ek Computer Keyboard!** ⌨️😂 *(Kyunki uspe Keys, Spacebar, aur Enter button teeno hote hain!)*`,
      nextSugg: 'Ek mast campus joke sunao 😂',
    };
  }

  return null;
}

// ============================================================================
// OFFICIAL ABES ACADEMIC CALENDAR (2026-27) & 105-PAGE SYLLABUS PDF ENGINE
// ============================================================================
const SYLLABUS_VAULT: Record<string, { title: string; code: string; credits: string; units: string[]; books: string; labs?: string }> = {
  physics: {
    title: 'Applied Physics',
    code: '25AS101 / 25AS201',
    credits: '3 Credits (L:2, T:1, P:0) • 100 Marks (30 CIA + 15 MT1 + 15 MT2 + 40 End Term)',
    units: [
      '• **Unit 1 — Quantum Physics (8 hrs):** Wave-Particle Duality, Group & Phase velocity, Wave function, 1D Schrödinger equation, Particle in a 1D box, Quantum tunnelling, Quantum computing & cryptography.',
      '• **Unit 2 — Emerging Physics (7 hrs):** Nanophysics, Quantum confinement (1D, 2D, 3D), CVD & Sol-Gel, Quantum Dots; Superconductors (Meissner effect, Type-I & Type-II); Spintronics & GMR.',
      '• **Unit 3 — Semiconductor & Devices (7 hrs):** Energy band gap, Intrinsic & Extrinsic Fermi level, Mobility, Conductivity vs Temp, PN junction, Depletion region, Built-in potential, Solar cell, Photodiode & LEDs.',
      '• **Unit 4 — Electromagnetic Theory (7 hrs):** Gradient, Divergence & Curl, Displacement current, Maxwell’s equations, Poynting Vector & theorem, EM waves & Skin depth.',
      '• **Unit 5 — Engineering Optics (7 hrs):** Lasers (Einstein’s coefficients, Ruby, He-Ne, Semiconductor, LIDAR, Holography) & Optical Fibre (NA, Acceptance angle, V-Number, Losses).',
    ],
    books: 'S.L. Gupta, S.K. Gupta, Navneet Gupta, A. Beiser, D.J. Griffiths.',
    labs: '**Physics Lab (25AS151 — 1 Credit, 100 Marks):** Semiconductor Band Gap, PN Diode V-I, Tangent Galvanometer, Stefan’s Law, Laser Diffraction, Potentiometer, Solar Cell V-I, Optical Fibre NA & Bending Losses, Photodiode, Planck’s Constant, Polarimeter, Newton’s Rings & Grating.',
  },
  mech: {
    title: 'Basics of Mechanical & Automation Engineering',
    code: '25ME101 / 25ME201',
    credits: '3 Credits (L:2, T:1, P:0) • MT-2 Coverage: CO2 (10M) + CO3 (5M)',
    units: [
      '• **Unit 1 — Mechanics & Strength of Materials (9 hrs):** Force, Moment, Couple, Supports (Hinge, Roller) & Loads (Point, UDL, UVL), FBD, Support Reactions; Stress-Strain, Hooke’s law, Poisson’s ratio, Elastic constants & Factor of safety.',
      '• **Unit 2 — Thermodynamics, Refrigeration & AC (9 hrs):** Laws of Thermodynamics (1st Law numericals), Heat Engine vs Heat Pump; Ton of Refrigeration, COP, VCRS Cycle, Domestic Fridge & Window AC.',
      '• **Unit 3 — IC Engines, EVs & HEVs (6 hrs):** 2-Stroke & 4-Stroke SI/CI Engines, EVs & Hybrid EVs (Series & Parallel HEV).',
      '• **Unit 4 — Sensors & Actuation Systems (6 hrs):** Sensors/Transducers, Open vs Closed-loop control; Cams, Ratchet, Gears, Belts, Bearings; Hydraulic & Pneumatic actuators.',
      '• **Unit 5 — Robotics & 3D Printing (6 hrs):** Robot classifications (Articulated, Cartesian, Cylindrical, SCARA), DOF, Payload, Reach & 3D Printing workflow.',
    ],
    books: 'S.S. Bhavikatti, Dr. D.S. Kumar, R.K. Rajput, V. Ganesan.',
    labs: '**CAD Lab (25ME152 — Orthographic Projections, AutoCAD 2D/3D, SolidWorks)** & **Digital Mfg Lab (25ME151 — CNC, 3D Printing, Laser Engraving, Drone Tech, RAC)**.',
  },
  bee: {
    title: 'Basics of Electrical Engineering',
    code: '25EL101 / 25EL201',
    credits: '3 Credits (L:2, T:1, P:0) • 100 Marks (30 CIA + 15 MT1 + 15 MT2 + 40 End Term)',
    units: [
      '• **Unit 1 — DC Networks & Theorems (7 hrs):** Active/Passive, Linear/Nonlinear, Source transformation, KVL & KCL, Mesh & Nodal Analysis, Superposition, Thevenin’s & Norton’s Theorems.',
      '• **Unit 2 — Single & Three-Phase AC Circuits (8 hrs):** R, L, C, RL, RC, RLC series & parallel circuits, Active/Reactive/Apparent power, Series & Parallel Resonance, 3-Phase Star & Delta relations.',
      '• **Unit 3 — Magnetic Circuits & Transformers (7 hrs):** Electric-Magnetic analogy, Faraday’s law, B-H loop; Single-phase Transformer EMF equation (4.44fNΦm), Equivalent circuit, Losses & Efficiency numericals.',
      '• **Unit 4 — Electrical Machines (7 hrs):** DC Machines (EMF & Torque equations), 3-Phase Induction Motor (Slip numericals) & Single-Phase Induction Motor.',
      '• **Unit 5 — Modern Power Systems, Batteries & AI (7 hrs):** Grid/Micro-grid/Smart grid, Distributed Generation, Earthing, Batteries (Backup calculation), BMS, BESS & AI in Power Systems.',
    ],
    books: 'D.P. Kothari & I.J. Nagrath, J.B. Gupta, B.L. Theraja.',
    labs: '**Basic Electrical Lab (25EL151 — 1 Credit):** KVL/KCL, Superposition, Thevenin, RLC Resonance, Power factor, Transformer Load Test, 3-Phase Induction Motor, DC Shunt Motor, Energy Meter, MCB & MATLAB Battery SoC.',
  },
  electronics: {
    title: 'Basics of Electronics Engineering',
    code: '25EC101 / 25EC201',
    credits: '3 Credits (L:2, T:1, P:0) • 100 Marks (30 CIA + 15 MT1 + 15 MT2 + 40 End Term)',
    units: [
      '• **Unit 1 — Diode & Applications (8 hrs):** PN Diode, Half/Full-Wave Rectifiers, Clippers & Clampers; Tunnel, Schottky, Varactor, Photodiode & Zener Diodes.',
      '• **Unit 2 — Transistors: BJT, FET & CMOS (7 hrs):** BJT (CB, CE, CC, Switch); JFET & MOSFET (Depletion/Enhancement, Pinch-off, VVR); CMOS Inverter, NAND & NOR.',
      '• **Unit 3 — Digital Electronics, DSP, Quantum & Edge (8 hrs):** Number Systems, BCD & Gray Code, Boolean Algebra, SOP & POS, 4-Variable K-Map; DSP Sampling/Quantization; Quantum & Edge Computing.',
      '• **Unit 4 — Integrated Circuits, Op-Amp & 555 Timer (8 hrs):** Moore’s Law, SSI–ULSI, IC Fabrication; Op-Amp (Inverting/Non-inverting); 555 Timer (Astable/Monostable).',
      '• **Unit 5 — Communication, 5G/6G & IoT (5 hrs):** Modulation, 1G to 5G/6G Cellular Networks, IoT Architecture & Wireless Sensor Networks (WSN).',
    ],
    books: 'Boylestad & Nashelsky, M. Morris Mano, George Kennedy.',
    labs: '**Electronics Workshop (25EC151 — 1 Credit):** CRO/DSO/DMM & Soldering, Zener Regulator, Logisim CMOS Gates, BJT Switch, Universal NAND/NOR, Op-Amp IC741, IC 555 & Arduino.',
  },
  maths: {
    title: 'Linear Algebra & Statistics (25AS102 Sem-I) / Applied Calculus & DE (25AS202 Sem-II)',
    code: '25AS102 / 25AS202',
    credits: '3 Credits (L:2, T:1, P:0) • 100 Marks (30 CIA + 15 MT1 + 15 MT2 + 40 End Term)',
    units: [
      '• **Unit 1:** **Sem-I (25AS102):** Vector spaces, Subspaces, Span, Linear dependence/independence, Basis & Dimension. | **Sem-II (25AS202):** Partial Differentiation, Euler’s Theorem, Jacobian, Maxima/Minima.',
      '• **Unit 2:** **Sem-I:** Linear Transformation, Rank, Nullity, Rank-Nullity Theorem, Change of Basis & Inverse LT. | **Sem-II:** Higher-order ODEs, Euler-Cauchy & Variation of Parameters.',
      '• **Unit 3:** **Sem-I:** Gauss-Jordan Inverse, Rank (Echelon/Normal), Eigenvalues, Eigenvectors & Cayley-Hamilton. | **Sem-II:** Laplace & Inverse Laplace Transform, Convolution Theorem.',
      '• **Unit 4:** **Sem-I:** Dispersion (Range, QD, MD, SD), Coefficient of Variation, Moments, Skewness & Kurtosis. | **Sem-II:** Double/Triple Integrals, Beta/Gamma & Dirichlet’s Integral.',
      '• **Unit 5:** **Sem-I:** Least Squares Curve Fitting, Karl Pearson & Rank Correlation, Linear & Multiple Regression. | **Sem-II:** Vector Calculus (Gauss Divergence, Green’s & Stoke’s Theorems).',
    ],
    books: 'S. Lipschutz (Schaum), S.P. Gupta, David C. Lay, B.S. Grewal.',
  },
  ds: {
    title: 'Programming in C++ (25CS101 Sem-I) / Data Structure Using C++ (25CS201 Sem-II)',
    code: '25CS101 / 25CS201',
    credits: '3 Credits (L:3, T:0, P:0) • Plus 1-Credit Lab (25CS151 / 25CS251)',
    units: [
      '• **Unit 1:** **Sem-I (25CS101):** Computer components, Compiler/Linker/Loader, Flowcharts & C++ basics. | **Sem-II (25CS201):** Time/Space Complexity (Big-O, Theta, Omega), Linear & Binary Search.',
      '• **Unit 2:** **Sem-I:** Data types, Operators, `if-else`, `switch`, `while`, `do-while`, `for`, `break`, `continue`. | **Sem-II:** Bubble, Insertion, Selection, Counting, Radix & Bucket Sort.',
      '• **Unit 3:** **Sem-I:** 1D & 2D Arrays, STL `vector`. | **Sem-II:** Singly, Doubly & Circular Linked Lists, Polynomial Representation.',
      '• **Unit 4:** **Sem-I:** Functions (Call by value/reference) & Recursion. | **Sem-II:** Hashing & Collision Resolution (Separate Chaining, Linear/Quadratic Probing, Double Hashing).',
      '• **Unit 5:** **Sem-I:** `string.h` functions & OOP Class/Objects. | **Sem-II:** STL Ordered & Unordered `set` and `map`.',
    ],
    books: 'Stanley B. Lippman (C++ Primer), E. Balagurusamy, Reema Thareja.',
    labs: '**C++ Lab (25CS151) & DSA Lab (25CS251):** Leap year, Largest of 3, Factorial, Matrix multiplication, Prime, Call by value/ref, Vowel count, Palindrome, Binary Search, Bubble/Selection Sort, Linked List, Hash Table, Set & Map.',
  },
  evs: {
    title: 'Environment & Sustainability',
    code: '25AS103 / 25AS203',
    credits: '2 Credits (L:2, T:0, P:0) • 100 Marks (30 CIA + 15 MT1 + 15 MT2 + 40 End Term)',
    units: [
      '• **Unit 1 — Sustainable Development (6 hrs):** Pillars, 17 SDGs, Anthropogenic impacts & Role of Engineers.',
      '• **Unit 2 — Pollution & Waste (6 hrs):** Water Treatment, AQI, Carbon Footprint, Earth Overshoot Day, Blockchain sustainability, ISWM, Urban Mining & Bioremediation.',
      '• **Unit 3 — Future Energy & Green Tech (4 hrs):** Decentralized Energy, Green Hydrogen, Biofuels, EVs, AI/ML in environment, Smart Agriculture & Green Computing.',
      '• **Unit 4 — Sustainable Practices (4 hrs):** ISO 14001, Life Cycle Assessment (LCA), CDM, Green Buildings, BEE Star Label, 3D Printing & Nanotech.',
      '• **Unit 5 — Laws & Treaties (4 hrs):** International Agreements, EPA 1986, Environmental Impact Assessment (EIA), Polluter Pays Principle (PPP) & EPR.',
    ],
    books: 'B.R. Bakshi (Cambridge), Dave, Katewa & Singh (Cengage).',
  },
  ai: {
    title: 'Essentials of Artificial Intelligence',
    code: '25AI101 / 25AI201',
    credits: '2 Credits (L:2, T:0, P:0) • 100 Marks (30 CIA + 15 MT1 + 15 MT2 + 40 End Term)',
    units: [
      '• **Unit 1 — AI & Statistical Foundations (5 hrs):** AI vs ML vs DL, Central tendency, Dispersion, Probability & Distributions (Normal, Binomial, Poisson).',
      '• **Unit 2 — Intelligent Agents & Logic (5 hrs):** Agent types, PEAS Description, Propositional Logic & Predicate Logic.',
      '• **Unit 3 — Python for AI (5 hrs):** Datatypes, Operators, Loops, Functions, NumPy, Pandas, Matplotlib, Scikit-learn & Data Preprocessing.',
      '• **Unit 4 — AI Interfaces & Prompt Engineering (5 hrs):** Kaggle, Google Colab, Jupyter; Zero-Shot, Few-Shot & Chain-of-Thought Prompting.',
      '• **Unit 5 — Modern AI & Ethics (4 hrs):** Discriminative vs Generative AI, Edge AI, XAI, Agentic AI, LLMs (Copilot, DALL-E, ChatGPT) & AI Ethics.',
    ],
    books: 'Stuart Russell & Peter Norvig, Sebastian Raschka, Ethan Mollick.',
  },
  dt: {
    title: 'Design Thinking, Innovation and Entrepreneurship',
    code: '25HU102 / 25HU202',
    credits: '2 Credits (L:2, T:0, P:0) • 100 Marks (30 CIA + 15 MT1 + 15 MT2 + 40 End Term)',
    units: [
      '• **Unit 1 — Intro (4 hrs):** Design Thinking vs conventional problem-solving; **Case Studies:** Mumbai Dabbawallas, Tata Nano, Jeevan Bindi.',
      '• **Unit 2 — 5 Stages (4 hrs):** Empathize, Moccasin Walk, Define, Ideate, Prototype, Test; **Case Studies:** GE VScan, Embrace Warmer, Tally, Lucky Iron Fish.',
      '• **Unit 3 — Tools (6 hrs):** Interviews, SCAMPER, Wireframes, Empathy & Journey Maps; **Case Studies:** Pureit, Royal Enfield, BigBasket, IDEO Water Pump, Airbnb, Oral-B.',
      '• **Unit 4 — Innovation & IPR (5 hrs):** Invention vs Innovation, TRL, IPR (Copyright, Patent, Trademark, GI Tag) & Google Patents.',
      '• **Unit 5 — Entrepreneurship (5 hrs):** Business Model Canvas (BMC), Value Proposition & Pitch Deck development.',
    ],
    books: 'R. Srinivasan, Don Norman (The Design of Everyday Things), Pavan Soni, E. Balagurusamy.',
  },
  softskills: {
    title: 'Soft Skills & Professional Communication',
    code: '25HU101 / 25HU201 & 25HU151 (Lab)',
    credits: '2 Credits Theory + 1 Credit Lab • 100 Marks Each',
    units: [
      '• **Unit 1 — Vocabulary & Grammar (5 hrs):** Word formation, Synonyms/Antonyms/Homophones, Subject-Verb Agreement, Gerund, Infinitive, Participle.',
      '• **Unit 2 — Listening Skills (4 hrs):** Listening process, types, barriers & TED Talk analysis.',
      '• **Unit 3 — Speaking Skills (5 hrs):** Extempore, Impromptu, Non-verbal (Kinesics) & Paralinguistic cues.',
      '• **Unit 4 — Reading Skills (4 hrs):** Skimming, Scanning, Churning & Assimilation.',
      '• **Unit 5 — Writing Skills (6 hrs):** 7Cs of Communication, Blog writing & Block-format Letters/Emails (Leave, Complaint, Permission, Internship).',
    ],
    books: 'Wren & Martin, Ritu Soryan, Jeff Butterfield, K. Alex.',
    labs: '**Prof. Communication Lab (25HU151):** Self-Introduction, Group Discussion (GD), Extempore, Role Play, Mock Interview, Theme Presentation & Open Parliament.',
  },
  web: {
    title: 'Web Designing Workshop - I (25VA151) & II (25VA251)',
    code: '25VA151 (Sem-I) / 25VA251 (Sem-II)',
    credits: '2 Credits Each (L:0, T:0, P:3) • 100 Marks (20 PA1 + 20 PA2 + 10 Att + 50 External)',
    units: [
      '• **25VA151 (Sem-I):** **U1:** HTML5, Lists, Links, Multimedia; **U2:** Tables, Forms, Git (`init, add, commit`); **U3:** GitHub (`push, pull, branch, merge, PR`) & CSS Box Model; **U4:** Flexbox, Media Queries & GitHub Pages.',
      '• **25VA251 (Sem-II):** **U1:** Bootstrap & Tailwind CSS; **U2:** JavaScript ES6, DOM, Promises, `async/await`, Fetch API; **U3:** React (`useState`, `useEffect`, Router); **U4:** Java Spring Boot REST APIs (CRUD).',
    ],
    books: 'Alex Banks & Eve Porcello (Learning React), Juha Hinkula, Noel Rappin (Tailwind CSS).',
  },
};

const CALENDAR_PDF_TAG = `[DOWNLOAD_PAPER|📅 Official ABES Academic Calendar — ODD Sem 2026-27 (PDF)|/academic_calendar.pdf]`;
const SYLLABUS_PDF_TAG = `[DOWNLOAD_PAPER|📘 Official ABES B.Tech 1st Year Autonomous Syllabus (105-Page PDF)|/btech_syllabus.pdf]`;

export function getAcademicCalendarAndSyllabusReply(rawQuery: string, userSection?: string): { text: string; nextSugg: string } | null {
  const q = rawQuery.toLowerCase().trim();

  // 0. SPECIFIC SECTION CSE-8 OFFICIAL WEEKLY TIMETABLE & CLASS SCHEDULE
  const isCSE8Target = q.includes('cse8') || q.includes('cse-8') || q.includes('cse 8') || q.includes('sec 8') || q.includes('section 8');
  const isCSE2Target = q.includes('cse2') || q.includes('cse-2') || q.includes('cse 2') || q.includes('section 2') || q.includes('sec 2');
  const isTimetableIntent =
    q.includes('timetable') ||
    q.includes('time table') ||
    q.includes('schedule') ||
    q.includes('routine') ||
    q.includes('class table') ||
    q.includes('classes') ||
    q.includes('lectures') ||
    q.includes('room');

  if (
    (isCSE8Target && (isTimetableIntent || q.includes('live') || q.includes('today') || q.includes('aaj ka') || q.includes('kab hai'))) ||
    (userSection === 'CSE-8' && isTimetableIntent && !isCSE2Target && !q.includes('exam date') && !q.includes('datesheet'))
  ) {
    const live = getLiveClassStatus(true);
    return {
      text: `📅⏰ **OFFICIAL SECTION CSE-8 WEEKLY TIME TABLE (ODD SEMESTER 2026–27)** 🏛️\n*(w.e.f. 28.10.2026 • ABES Engineering College, Ghaziabad)*\n📍 **Classrooms:** **RJ-204** (Mon) • **RJ-205** (Tue) • **RJ-207** (Wed–Fri)\n🔴 **Right Now (${live.status}):** ${live.text}${live.room ? ` (${live.room})` : ''}\n\n| Day & Room | P-I (08:50-09:40) | P-II (09:40-10:30) | P-III (10:40-11:30) | P-IV (11:30-12:20) | P-V (12:20-01:10) | Lunch (01:10-02:00) | P-VII & VIII (02:00-03:40) | P-IX (03:40-04:30) |\n| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |\n| **Mon** *(RJ-204)* | ⚙️ ME-BMEA *(MYK)* | ⚙️ ME-BMEA *(MYK)* | 📐 AS-FLAS *(BP)* | 💻 CS-PC++ *(SA)* | 💻 CS-PC++ *(SA)* | 🥪 Lunch | 🔬 **CS-PC++ Lab [25CS151]**<br>G1: SA (KCLG-05) • G2: MML (KCLG-06) | 🗣️ HU-SS *(AV)* |\n| **Tue** *(RJ-205)* | ⚙️ ME-BMEA *(MYK)* | 📐 AS-FLAS *(BP)* | 🗣️ HU-SS *(AV)* | 💻 CS-PC++ *(SA)* | 📐 AS-FLAS-T *(BP)* | 🥪 Lunch | 🔬 **G1:** ME-DM Lab (MYK, VB)<br>**G2:** HU-PC Lab (SS, KC-510) | 🤝 Mentor-Mentee *(MYK/BP)* |\n| **Wed** *(RJ-207)* | 📐 AS-FLAS *(BP)* | 💻 CS-PC++ *(SA)* | ⚙️ ME-BMEA *(MYK)* | 💡 HU-DT *(SSH)* | 💡 HU-DT *(SSH)* | 🥪 Lunch | 🌐 **VA-WDW-I [25VA151]** *(KC-509 Lab)*<br>Rohit Pratap Singh (RPS) | 📚 Library / Sports |\n| **Thu** *(RJ-207)* | 🗣️ HU-SS *(AV)* | 📐 AS-FLAS *(BP)* | 💻 CS-PC++ *(SA)* | ⚙️ ME-BMEA *(MYK)* | ⚙️ ME-BMEA-T *(MYK)* | 🥪 Lunch | 🔬 **G1:** HU-PC Lab (SS, KC-510)<br>**G2:** ME-DM Lab (MYK, VB) | 🏆 VA-FSA *(BH-115/216)* |\n| **Fri** *(RJ-207)* | 💻 CS-PC++ *(SA)* | 📐 AS-FLAS *(BP)* | 💡 HU-DT *(SSH)* | ⚙️ ME-BMEA *(MYK)* | 🗣️ HU-SS *(AV)* | 🥪 Lunch | 🌐 **VA-WDW-I [25VA151]** *(KC-509 Lab)*<br>Rohit Pratap Singh (RPS) | 🎭 Club Activity *(RJ-207)* |\n\n---\n\n### 👨‍🏫 Official Section CSE-8 Faculty Roster:\n• ⚙️ **MYK:** Mr. Mayank Kushwaha *(Class Mentor-1 • ME-BMEA & DM Lab)*\n• 📐 **BP:** Dr. Bhanumati Panda *(Class Mentor-2 • AS-FLAS)*\n• 💻 **SA:** Mr. Shahbaz Alam *(CS-PC++ & Lab)*\n• 🗣️ **AV:** Mr. Aditya Vats *(HU-SS Soft Skills)*\n• 💡 **SSH:** Dr. Shweta Sharma *(HU-DT Design Thinking)*\n• 🗣️ **SS / SRS:** Dr. Shruti Singh *(HU-PC Lab KC-510)*\n• 🌐 **RPS:** Rohit Pratap Singh *(VA-WDW-I Web Dev Lab)*\n\n[DOWNLOAD_PAPER|📅 Official ABES Section CSE-8 Time Table (PDF)|/cse8.pdf]`,
      nextSugg: 'Mr. Mayank Kushwaha ke baare me batao',
    };
  }

  // 0B. SPECIFIC SECTION CSE-2 OFFICIAL WEEKLY TIMETABLE (PERIOD-BY-PERIOD SINGLE SUBJECTS, EVS STANDALONE)
  if (
    (isCSE2Target && (isTimetableIntent || q.includes('live') || q.includes('today') || q.includes('aaj ka') || q.includes('kab hai'))) ||
    (!isCSE8Target && userSection !== 'CSE-8' && userSection !== 'CSE-12' && isTimetableIntent && !q.includes('exam date') && !q.includes('datesheet'))
  ) {
    const live = getLiveClassStatus(false);
    return {
      text: `📅⏰ **OFFICIAL SECTION CSE-2 WEEKLY TIME TABLE (ODD SEMESTER 2026–27)** 🏛️
*(TM-07 • w.e.f. 08.12.2026 • ABES Engineering College, Ghaziabad)*
📍 **Main Classrooms:** **RJ-102 & RJ-101** (Lunch: \`12:20 – 01:10 PM\` • Short Break: \`10:30 – 10:40 AM\`)
🔔 **Class Mentors:** **PRM** (Mentor-1) • **DSH** (Mentor-2) • **RS** (Mentor-3)
🔴 **Right Now (${live.status}):** ${live.text}${live.room ? ` (${live.room})` : ''}

| Day | P-I (08:50-09:40) | P-II (09:40-10:30) | P-III (10:40-11:30) | P-IV (11:30-12:20) | Lunch (12:20-01:10) | P-VI (01:10-02:00) | P-VII (02:00-02:50) | P-VIII (02:50-03:40) | P-IX (03:40-04:30) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Mon** | 🤖 Ess. of AI *(RS)* | ⚛️ Physics *(KM)* | 📐 Maths FLAS *(VSV)* | ⚡ Electrical BEE *(PRM)* | 🥪 Lunch | 📐 Maths FLAS *(VSV, APG • RJ-101)* | 💻 Prog in C++ *(SHV • RJ-101)* | 🔬 Physics Lab *(KM, SK • KC-310)* | 🔬 Physics Lab *(KM, SK • KC-310)* |
| **Tue** | 📐 Maths FLAS *(VSV)* | 🌐 Web Design *(SHM)* | 🌿 **EVS** *(DSH)* | 🤖 Ess. of AI *(RS)* | 🥪 Lunch | 💻 C++ Lab *(SHV • RJ-106)* | 💻 C++ Lab *(SHV • RJ-106)* | ⚡ Electrical BEE *(PRM • RJ-101)* | ⚛️ Physics *(KM • RJ-101)* |
| **Wed** | 💻 Prog in C++ *(SHV)* | ⚡ Electrical BEE *(PRM)* | 📐 Maths FLAS *(VSV)* | ⚛️ Physics *(KM)* | 🥪 Lunch | 🔌 BEE Lab *(PRM, DPK • RJ-Bsmt)* | 🔌 BEE Lab *(PRM, DPK • RJ-Bsmt)* | 🤝 Mentor-Mentee *(PRM, DSH, RS)* | 🤝 Mentor-Mentee *(PRM, DSH, RS)* |
| **Thu** | ⚡ Electrical BEE *(PRM)* | 📐 Maths FLAS *(VSV)* | ✏️ CAD Lab *(DTS, ASX • RJ-109)* | ✏️ CAD Lab *(DTS, ASX • RJ-109)* | 🥪 Lunch | 🌿 **EVS** *(DSH)* | ⚛️ Physics *(KM)* | 📐 Maths FLAS *(VSV)* | 💻 Prog in C++ *(25CS102 • SHV)* |
| **Fri** | ⚛️ Physics *(KM)* | 💻 Prog in C++ *(SHV)* | 🌐 Web Workshop *(G1 SHM KCLG-03 • G2 SYS KCLG-04)* | 🌐 Web Workshop *(25VA151)* | 🥪 Lunch | 📐 Maths FLAS *(VSV)* | 🌿 **EVS** *(DSH)* | 🤖 Ess. of AI *(RS)* | ⚡ Electrical BEE *(PRM)* |

💡 *Notice: Har subject apni single 50-minute slot mein chalta hai — **EVS [25AS103] (Dr. Divyanshi Sharma)** single standalone lectures hain Tue P-III, Thu P-VI & Fri P-VII ko.*

[DOWNLOAD_PAPER|📅 Official ABES Section CSE-2 Time Table (TM-07 PDF)|/cse2.pdf]`,
      nextSugg: 'B.Tech 1st Sem ka full Academic Calendar dikhao 📅',
    };
  }

  if (
    !isCSE8Target &&
    !isCSE2Target &&
    userSection === 'CSE-12' &&
    isTimetableIntent &&
    !q.includes('exam date') &&
    !q.includes('datesheet')
  ) {
    return {
      text: `📅🏛️ **ABES B.Tech 1st Year Common CSE Schedule & Academic Overview (Section ${userSection}):**\n\n• **College Hours:** Monday–Friday, \`08:50 AM – 04:30 PM\` (50-min slots + Lunch \`12:20–02:00\` window)\n• **Exam Form Window:** \`Dec 26–31, 2026\` • **End-Sem Practicals:** \`Jan 7–13, 2027\` • **End-Sem Theory:** \`Jan 13–31, 2027\`\n• **Shared Files & Common PYQs:** Saare B.Tech 1st Sem **End-Term PYQs, Solved MT-2 Papers, Syllabus, Assignments, Cabin Navigator, Canteen Menus, aur Bunk/SGPA Calculators** poore CSE ke liye unlocked hain!\n\n💡 *Specific section-wise CSE-12 PDF abhi upload nahi hua hai — agar CSE-2 ya CSE-8 ka sample timetable dekhna ho toh bol sakte ho.*\n\n${CALENDAR_PDF_TAG}`,
      nextSugg: 'End-Term PYQs aur Solved Papers dikhao 📄',
    };
  }

  // Direct request for PDFs / Official Documents
  if (q.includes('pdf') && (q.includes('calendar') || q.includes('syllabus') || q.includes('abes') || q.includes('official') || q.includes('download'))) {
    return {
      text: `📂🏛️ **OFFICIAL ABES ENGINEERING COLLEGE PDF VAULT (VIEW & DOWNLOAD):**\n\nYahan se tum **Official Academic Calendar (ODD Sem 2026–27)** aur **Complete 105-Page B.Tech 1st Year Autonomous Syllabus** seedhe View ya Download kar sakte ho:\n\n${CALENDAR_PDF_TAG}\n\n${SYLLABUS_PDF_TAG}`,
      nextSugg: 'B.Tech 1st Sem ka full Academic Calendar dikhao 📅',
    };
  }

  // ==========================================================================
  // PART A: OFFICIAL ODD SEMESTER 2026-27 ACADEMIC CALENDAR ENGINE
  // ==========================================================================
  const hasAcademicTimeContext = /\b(exam|mt1|mt-1|mt2|mt-2|st-1|st-2|pue|class|sem|semester|holiday|chhutti|vacation|practical|theory|result|evaluation|coe|erp)\b/i.test(q);
  const isCalendarQuery =
    q.includes('academic calendar') || q.includes('calender') || q.includes('calendar') ||
    q.includes('holiday') || q.includes('chhutti') || q.includes('vacation') ||
    q.includes('diwali') || q.includes('dussehra') || q.includes('guru nanak') ||
    q.includes('christmas') || ((q.includes('kab hai') || q.includes('kab se')) && hasAcademicTimeContext) ||
    q.includes('date sheet') || q.includes('datesheet') || q.includes('exam date') || q.includes('exam form') ||
    q.includes('coe notice') || q.includes('controller of exam') || q.includes('erp marks') || q.includes('sessional marks') ||
    q.includes('practical exam') || q.includes('theory exam') || q.includes('january 2027') || q.includes('jan 2027') ||
    q.includes('mt1 date') || q.includes('mt-1 date') || q.includes('mt2 date') || q.includes('mt-2 date') ||
    q.includes('st-1') || q.includes('st-2') || /\bpue\b/.test(q) ||
    q.includes('make-up') || q.includes('makeup') || q.includes('end sem') ||
    q.includes('end term') || q.includes('even sem') || q.includes('practical assessment') ||
    q.includes('project review') || q.includes('assessment 1') || q.includes('assessment 2') ||
    q.includes('assessment 3') || q.includes('assessment 4') || q.includes('assessment 5') ||
    q.includes('evaluation of') || q.includes('5th sem') || q.includes('7th sem') ||
    q.includes('3rd sem') || q.includes('m.tech') || q.includes('mtech') ||
    /\b(bca|mca)\b/.test(q) || q.includes('exam pattern') ||
    q.includes('aktu vs autonomy') || q.includes('re-test') || q.includes('retest');

  if (isCalendarQuery) {
    const pulse = getLiveAcademicPulse();
    const isUpcomingExamQuery =
      q.includes('datesheet') ||
      q.includes('date sheet') ||
      q.includes('exam date') ||
      q.includes('exam form') ||
      q.includes('coe notice') ||
      q.includes('controller of exam') ||
      q.includes('erp marks') ||
      q.includes('sessional marks') ||
      q.includes('practical exam') ||
      q.includes('theory exam') ||
      q.includes('january 2027') ||
      q.includes('jan 2027') ||
      q.includes('kab hai exam') ||
      q.includes('exam kab se') ||
      /\bpue\b/.test(q) ||
      q.includes('end sem') ||
      q.includes('end term') ||
      q.includes('practical assessment') ||
      q.includes('make-up') ||
      q.includes('makeup');

    if (isUpcomingExamQuery) {
      return {
        text: `📅⚡ **LIVE ABES COE EXAM NOTICE & SCHEDULE (${pulse.istDateStr})** 🏛️\n*Ref. No.: ABES/COE/2026-27/ (Dated 07 Dec 2026 — 1st & 2nd Year, Tentative Jan 7–31, 2027)*\n\n🔥 **Active Status:** ${pulse.headline}\n⏳ **Countdowns:** Exam Form in **${pulse.countdowns.examForm}d** • End-Term Practicals in **${pulse.countdowns.endPractical}d** • Theory in **${pulse.countdowns.endTheory}d**\n\n• ✅ **MT-1 Exam:** \`12/10/2026 – 16/10/2026\` *(Completed)*\n• ✅ **MT-2 Exam:** \`30/11/2026 – 07/12/2026\` *(Completed • Past Question Papers & Solved Keys in **Solved Papers**!)*\n• ✅ **Practical Assessment-II:** \`14/12/2026 – 18/12/2026\`\n• 📝 **Make-up / PUE Theory Exam:** \`21/12/2026 – 28/12/2026\` *(Eval: 04/01/2027)*\n• 🧾 **Filing of Examination Form:** \`26 Dec – 31 Dec 2026\`\n• 🧪 **End-Term Practical Examination:** \`07 Jan – 13 Jan 2027\`\n• 💻 **Sessional & Practical Marks on ERP:** \`07 Jan – 13 Jan 2027\`\n• 🏁 **End-Term Theory Examination:** \`13 Jan – 31 Jan 2027\` *(All formalities before 07 Jan 2027)*\n\n${CALENDAR_PDF_TAG}`,
        nextSugg: 'Solve full Physics MT2 paper',
      };
    }

    if (q.includes('holiday') || q.includes('chhutti') || q.includes('vacation') || q.includes('diwali') || q.includes('guru nanak') || q.includes('christmas') || q.includes('dussehra')) {
      return {
        text: `📅🎉 **ABES OFFICIAL HOLIDAY LIST — ODD SEMESTER 2026–27** *(Revised 26.10.2026)* 🏛️\n${pulse.upcomingHoliday ? `\n🌟 **Next Upcoming Holiday:** ${pulse.upcomingHoliday}\n` : ''}\n• **25-12-2026 (Fri):** Christmas Day 🎄 *(Upcoming — inside Make-up/PUE window)*\n• **01-01-2027 (Fri):** New Year Day 🎉 *(Upcoming)*\n• **26-01-2027 (Tue):** Republic Day 🇮🇳 *(Upcoming)*\n• **Completed Holidays (Aug–Nov 2026):** Shravan Shivratri (11 Aug), Independence Day (15 Aug), Eid-e-Milad (26 Aug), Raksha Bandhan (28 Aug), Janmashtami (4 Sep), Gandhi Jayanti (2 Oct), Dussehra (19–20 Oct), Diwali Break (6–13 Nov), Guru Nanak Jayanti (24 Nov)\n\n${CALENDAR_PDF_TAG}`,
        nextSugg: 'B.Tech 1st Sem ka full Academic Calendar dikhao 📅',
      };
    }

    if (q.includes('pattern') || q.includes('weightage') || q.includes('duration') || q.includes('aktu') || q.includes('re-test') || q.includes('retest')) {
      return {
        text: `📊⚖️ **OFFICIAL EXAM PATTERN: AUTONOMY vs. AKTU** 🏛️\n\n### 1️⃣ Under Autonomy Pattern (B.Tech 1st Year — 100 Marks)\n• **MT-1 & MT-2:** **1 hr 15 min** each | **1.5 Units** | Weightage: **15 Marks** each\n• **Make-up Exam:** **1 hr 15 min** | **3 Units** | Weightage: **15 Marks**\n• **End Term Exam:** **2 Hours** | **5 Units** | Weightage: **40 Marks**\n• **Internal CIA:** **30 Marks** (Quizzes/Assignments = **20M** + Attendance = **10M**)\n\n### 2️⃣ Under AKTU Pattern\n• **ST-1 & ST-2:** **1 hr 30 min** each | **2 Units** | Weightage: **2.5** each\n• **PUE:** **3 Hours** | **5 Units** | Weightage: **10**\n• **End Sem (AKTU Exam):** **3 Hours** | **5 Units** | Weightage: **70**\n• *Note: Both STs & PUE are mandatory. **No re-test / special test** will be conducted.*\n\n${CALENDAR_PDF_TAG}\n\n${SYLLABUS_PDF_TAG}`,
        nextSugg: 'B.Tech 1st Sem ka full Academic Calendar dikhao 📅',
      };
    }

    if (q.includes('5th') || q.includes('7th') || q.includes('third year') || q.includes('final year') || q.includes('project review')) {
      return {
        text: `📅🎓 **ABES ACADEMIC CALENDAR 2026–27 — B.TECH 5th & 7th SEMESTER**\n\n• **Commencement of Classes:** \`16/07/2026\` (Thursday)\n• **Assessment-1 / Project Review-1:** Last week of July | **Assessment-2 / PR-2:** Second week of Aug\n• **Practical Assessment-I:** \`07-11/09/2026\`\n• **MT-1 / ST-1 Theory Exam:** \`14/09/2026 to 18/09/2026\` (Eval: \`25/09/2026\`)\n• **Assessment-3 / PR-3:** Last week of Sept | **Assessment-4 / PR-4:** Second week of Oct | **Assessment-5:** Last week of Oct\n• **MT-2 / ST-2 Theory Exam:** \`02/11/2026 to 04/11/2026\` (Eval: \`17/11/2026\`)\n• **Practical Assessment-II & Make-up/PUE:** *To be decided*\n• **End Semester Theory Exam (Tentative*):** \`24 Nov - 27 Dec (2026)*\`\n• **End Semester Practical / Viva (Tentative*):** \`07 Dec - 24 Dec (2026)*\`\n\n${CALENDAR_PDF_TAG}`,
        nextSugg: 'Official Holiday List dikhao 🎉',
      };
    }

    if (q.includes('3rd') || q.includes('second year')) {
      return {
        text: `📅🎓 **ABES ACADEMIC CALENDAR 2026–27 — 3rd SEMESTER (B.Tech / M.Tech / BCA / MCA)**\n*Updated per Official COE Notice (Ref. ABES/COE/2026-27/, Dated 07 Dec 2026)*\n\n• **Commencement of Classes:** \`16/07/2026\` (Thursday)\n• **MT-1 / ST-1 Theory Exam:** \`12/10/2026 to 16/10/2026\` (Eval: \`21/10/2026\`)\n• **Practical Assessment-I:** \`22-28/10/2026\`\n• **MT-2 / ST-2 Theory Exam:** \`30/11/2026 to 04/12/2026\` (Eval: \`11/12/2026\`)\n• **Practical Assessment-II:** \`14-18/12/2026\`\n• **Make-up / PUE Theory Exam:** \`21-28/12/2026\` (Eval: \`04/01/2027\`)\n• 🧾 **Filing of Examination Form:** \`26 Dec – 31 Dec 2026\`\n• 🧪 **End-Term Practicals & Sessional/Practical ERP Marks:** \`07 Jan – 13 Jan 2027\`\n• 🏁 **End-Term Theory Exam (Tentative*):** \`13 Jan – 31 Jan 2027\` *(Overall Window: 07–31 Jan 2027)*\n\n${CALENDAR_PDF_TAG}`,
        nextSugg: 'Official Holiday List dikhao 🎉',
      };
    }

    return {
      text: `📅👑 **ABES OFFICIAL ACADEMIC CALENDAR 2026–27 — 1st SEMESTER (LIVE ON ${pulse.istDateStr})**\n*Updated per Official COE Notice (Ref. ABES/COE/2026-27/, Dated 07 Dec 2026)*\n🔥 **Right Now:** ${pulse.headline}\n⏳ **Upcoming:** ${pulse.subline}\n\n• ✅ **Induction & Classes Began:** \`10/09/2026\`\n• ✅ **MT-1 Theory Exam:** \`12/10/2026 – 16/10/2026\` *(Completed)*\n• ✅ **MT-2 Theory Exam:** \`30/11/2026 – 07/12/2026\` *(Completed)*\n• ✅ **Practical Assessment-II:** \`14–18/12/2026\`\n• 📝 **Make-up / PUE Theory Exam:** \`21–28/12/2026\` *(Eval: 04/01/2027)*\n• 🧾 **Filing of Examination Form:** \`26 Dec – 31 Dec 2026\` *(in ${pulse.countdowns.examForm}d)*\n• 🧪 **End-Term Practicals & ERP Marks:** \`07 Jan – 13 Jan 2027\` *(in ${pulse.countdowns.endPractical}d)*\n• 🏁 **End-Term Theory Exams (Tentative*):** \`13 Jan – 31 Jan 2027\` *(in ${pulse.countdowns.endTheory}d)*\n\n${CALENDAR_PDF_TAG}`,
      nextSugg: 'Official Holiday List dikhao 🎉',
    };
  }

  // ==========================================================================
  // PART B: OFFICIAL 105-PAGE B.TECH 1ST YEAR SYLLABUS & UNIT-WISE ENGINE
  // ==========================================================================
  const isSyllabusIntent =
    q.includes('syllabus') || q.includes('unit 1') || q.includes('unit 2') ||
    q.includes('unit 3') || q.includes('unit 4') || q.includes('unit 5') ||
    q.includes('unit-1') || q.includes('unit-2') || q.includes('unit-3') ||
    q.includes('unit-4') || q.includes('unit-5') || q.includes('kitne unit') ||
    q.includes('topics in') || q.includes('textbook') || q.includes('reference book') ||
    q.includes('course outcome') || q.includes('credits') || q.includes('evaluation scheme') ||
    q.includes('marking scheme') || q.includes('cia marks') || q.includes('lab experiments') ||
    q.includes('25as202') || q.includes('25cs201') || q.includes('25va151') || q.includes('25va251') ||
    q.includes('25va152') || q.includes('holistic skill');

  if (!isSyllabusIntent) return null;

  let sKey = '';
  if (q.includes('physics') || q.includes('25as101') || q.includes('25as201') || q.includes('25as151')) sKey = 'physics';
  else if (q.includes('mech') || q.includes('25me101') || q.includes('25me201') || q.includes('cad') || q.includes('25me152') || q.includes('25me151')) sKey = 'mech';
  else if (q.includes('electrical') || q.includes('bee') || q.includes('25el101') || q.includes('25el201') || q.includes('25el151')) sKey = 'bee';
  else if (q.includes('electronic') || q.includes('bec') || q.includes('ece') || q.includes('25ec101') || q.includes('25ec151')) sKey = 'electronics';
  else if (q.includes('math') || q.includes('flas') || q.includes('calculus') || q.includes('25as102') || q.includes('25as202')) sKey = 'maths';
  else if (q.includes('c++') || q.includes('cpp') || q.includes('dsa') || q.includes('data structure') || q.includes('25cs101') || q.includes('25cs201') || q.includes('25cs151')) sKey = 'ds';
  else if (q.includes('evs') || q.includes('environment') || q.includes('25as103')) sKey = 'evs';
  else if (/\bai\b/.test(q) || q.includes('artificial intelligence') || q.includes('25ai101')) sKey = 'ai';
  else if (q.includes('design thinking') || /\bdt\b/.test(q) || q.includes('25hu102')) sKey = 'dt';
  else if (q.includes('soft skill') || q.includes('communication') || q.includes('25hu101') || q.includes('25hu151')) sKey = 'softskills';
  else if (q.includes('web design') || q.includes('workshop') || q.includes('25va151') || q.includes('25va251')) sKey = 'web';

  if (sKey && SYLLABUS_VAULT[sKey]) {
    const s = SYLLABUS_VAULT[sKey];
    const unitMatch = q.match(/unit[\s\-]*([1-5])/i);
    if (unitMatch && sKey !== 'web') {
      const uIdx = parseInt(unitMatch[1], 10) - 1;
      const singleUnit = s.units[uIdx];
      if (singleUnit) {
        return {
          text: `📘 **${s.title} (${s.code}) — Official Unit ${unitMatch[1]} Syllabus:**\n\n${singleUnit}\n\n• **📚 Prescribed Books:** ${s.books}\n• **⚖️ Marking:** ${s.credits}\n\n${SYLLABUS_PDF_TAG}`,
          nextSugg: `${s.title} ka full syllabus dikhao 📘`,
        };
      }
    }

    return {
      text: `📘✨ **${s.title.toUpperCase()} (${s.code}) — COMPLETE AUTONOMOUS SYLLABUS** 🏛️\n*${s.credits}*\n\n${s.units.join('\n\n')}\n\n• **📚 Prescribed Textbooks:** ${s.books}${s.labs ? `\n• 🔬 ${s.labs}` : ''}\n\n${SYLLABUS_PDF_TAG}`,
      nextSugg: 'B.Tech 1st Sem ka full Academic Calendar dikhao 📅',
    };
  }

  return {
    text: `📚🏛️ **ABES B.TECH 1ST YEAR AUTONOMOUS SYLLABUS & EVALUATION SCHEME (w.e.f. 2025–26)**\n\n• **Total Per Semester:** **23 Credits** | **1200 Marks** (12 Theory + Lab Courses × 100 Marks)\n• **Theory Split (100M):** **CIA = 30M** (5 CO Quizzes × 4M = 20M + Attendance = 10M) + **MT-1 = 15M** (CO1:10 + CO2:5) + **MT-2 = 15M** (CO2:5 + CO3:10) + **End Term = 40M** (CO1–3: 4M each, CO4–5: 14M each).\n• **Lab Split (100M):** **PA1 = 20M** + **PA2 = 20M** + **Attendance = 10M** + **External Lab & Viva = 50M (25+25)**.\n• **Holistic Skill & Innovation (25VA152 / 25VA252):** **100 Marks** (Purely Internal, 1 Credit).\n\n${SYLLABUS_PDF_TAG}\n\n${CALENDAR_PDF_TAG}`,
    nextSugg: 'Physics syllabus dikhao 🔭',
  };
}


// ============================================================================
// 4. MASTER OMNI-BRAIN + MULTI-COMMAND ENGINE (EXECUTES 1 TO 4 COMMANDS AT ONCE!)
// ============================================================================
function getOmniBrainHinglishReply(
  rawQuery: string,
  first: string,
  isFemale: boolean,
  isBoss: boolean,
  userSection?: string
): { text: string; nextSugg: string } | null {
  const evaluateClause = (clause: string): { text: string; nextSugg: string } | null => {


    const solved = getAllSolvedMT2Reply(clause);
    if (solved) return solved;

    const canteen = getCanteenMenuReply(clause);
    if (canteen) return canteen;

    const calOrSyllabus = getAcademicCalendarAndSyllabusReply(clause, userSection);
    if (calOrSyllabus) return calOrSyllabus;

    const c = clause.toLowerCase();

    const matchedCabin = matchVerifiedCabinChatQuery(c);
    if (matchedCabin) return matchedCabin;

    // Priority Check for Prof. Vimal Srivastava (prevents 'srivastava' containing 'av' from falsely matching Aditya Vats)
    if (c.includes('vimal') || (!c.includes('beena') && c.includes('srivastava')) || (c.includes('getting it') && /(faculty|sir|prof|teacher|kaun|who|cse)/.test(c))) return { text: LOCAL_FACULTY_DOSSIERS.vimal, nextSugg: 'Prof. Kartika Maheshwari ke baare me batao' };

    // CSE-8 Faculty Dossiers
    if (c.includes('mayank kushwaha') || /\bmyk\b/.test(c)) return { text: CSE8_FACULTY_DOSSIERS.mayank_kushwaha, nextSugg: 'Dr. Bhanumati Panda ke baare me batao' };
    if (c.includes('bhanumati') || (/\bbp\b/i.test(c) && !c.includes('paper'))) return { text: CSE8_FACULTY_DOSSIERS.bhanumati_panda, nextSugg: 'Mr. Shahbaz Alam ke baare me batao' };
    if (c.includes('shahbaz') || (/\bsa\b/.test(c) && c.includes('faculty'))) return { text: CSE8_FACULTY_DOSSIERS.shahbaz_alam, nextSugg: 'Mr. Aditya Vats ke baare me batao' };
    if (!c.includes('vimal') && !c.includes('srivastava') && (c.includes('aditya vats') || /\bav\b/i.test(c))) return { text: CSE8_FACULTY_DOSSIERS.aditya_vats, nextSugg: 'Dr. Shruti Singh ke baare me batao' };
    if (c.includes('shruti singh') || (c.includes('shruti') && !c.includes('shweta'))) return { text: CSE8_FACULTY_DOSSIERS.shruti_singh, nextSugg: 'Dr. Shweta Sharma ke baare me batao' };
    if (c.includes('shweta sharma') || c.includes('ssh')) return { text: CSE8_FACULTY_DOSSIERS.shweta_sharma, nextSugg: 'Mr. Rohit Pratap Singh ke baare me batao' };
    if (c.includes('rohit pratap') || c.includes('rps')) return { text: CSE8_FACULTY_DOSSIERS.rohit_pratap, nextSugg: 'Mr. Mayank Mittal ke baare me batao' };
    if (c.includes('mayank mittal') || c.includes('mml')) return { text: CSE8_FACULTY_DOSSIERS.mayank_mittal, nextSugg: 'Mr. Mayank Kushwaha ke baare me batao' };

    // CSE-2 Faculty Dossiers
    if (c.includes('prerna') || c.includes('prerana') || c.includes('mohapatra')) return { text: LOCAL_FACULTY_DOSSIERS.prerna, nextSugg: 'Dr. Divyanshi Sharma ke baare me batao' };
    if (c.includes('divyanshi') || c.includes('dsh')) return { text: LOCAL_FACULTY_DOSSIERS.divyanshi, nextSugg: 'Prof. Shivam Mittal ki lore batao' };
    if (c.includes('shivam') || c.includes('mittal')) return { text: LOCAL_FACULTY_DOSSIERS.shivam, nextSugg: 'Prof. Vimal Srivastava ke baare me batao' };
    if (c.includes('kartika') || c.includes('maheshwari')) return { text: LOCAL_FACULTY_DOSSIERS.kartika, nextSugg: 'Ms. Shailja Varshney ke baare me batao' };
    if (c.includes('shailja') || c.includes('varshney')) return { text: LOCAL_FACULTY_DOSSIERS.shailja, nextSugg: 'Dr. Prerana Mohapatra ka profile dikhao' };
    if (c.includes('rahul singh') || (c.includes('rahul') && c.includes('batao'))) return { text: LOCAL_FACULTY_DOSSIERS.rahul, nextSugg: 'Dr. Prerana Mohapatra ka profile dikhao' };

    const omni = matchSingleOmniTopic(clause, first, isFemale, isBoss);
    if (omni) return omni;

    return getHumanHinglishChatReply(clause, first, isFemale, isBoss);
  };

  // Multi-command execution (up to 4 commands chained with "aur", "and", "&", ";", "saath me", etc.)
  const clauses = splitMultiCommands(rawQuery);
  if (clauses.length >= 2) {
    const results: string[] = [];
    let finalSugg = 'Solve full AI MT2 paper';

    for (const cl of clauses.slice(0, 4)) {
      const matched = evaluateClause(cl);
      if (matched && !results.includes(matched.text)) {
        results.push(matched.text);
        finalSugg = matched.nextSugg;
      }
    }

    if (results.length >= 2) {
      const combined = results
        .map((r, i) => `### ⚡ Command #${i + 1} Executed:\n${r}`)
        .join('\n\n---\n\n');
      return {
        text: `🧠🔥 **Multi-Command Omni-Brain Activated! Maine tumhare saare ${results.length} commands ek saath solve kar diye hain, ${first}:** 👇✨\n\n${combined}`,
        nextSugg: finalSugg,
      };
    }
  }

  // Single command checks

  const singleCalOrSyllabus = getAcademicCalendarAndSyllabusReply(rawQuery, userSection);
  if (singleCalOrSyllabus) return singleCalOrSyllabus;

  return matchSingleOmniTopic(rawQuery, first, isFemale, isBoss);
}

// ============================================================================
// MOBILE AUDIO UNLOCK + HORROR AUDIO STINGER (SINGLETON SAFE ENGINE)
// ============================================================================
function unlockMobileAudio() {
  void unlockMobileAudioSafe();
}

function playHorrorAudioStinger(type: string) {
  playHorrorAudioStingerSafe(type);
}


// ============================================================================
// IN-CHAT ROLLING PARCHMENT NUISANCE CERTIFICATE COMPONENT
// ============================================================================
function InChatRollingCertificate({
  initialArchetypeId,
  currentUser,
  onOpenStudio,
}: {
  initialArchetypeId?: string;
  currentUser?: StudentUser | null;
  onOpenStudio?: () => void;
}) {
  const isFem = currentUser?.gender === 'F';
  const pool = isFem ? FEMALE_ARCHETYPES : MALE_ARCHETYPES;

  const [activeArchetypeId, setActiveArchetypeId] = useState<string>(() => {
    if (initialArchetypeId && ALL_NUISANCE_ARCHETYPES[initialArchetypeId]) {
      return initialArchetypeId;
    }
    return isFem ? 'crush_girl' : 'laundiya_baaz';
  });

  const [isShuffling, setIsShuffling] = useState(false);
  const [shuffleEmoji, setShuffleEmoji] = useState('🎰');
  const shuffleAudioCtxRef = useRef<AudioContext | null>(null);
  const shuffleIntervalRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (shuffleIntervalRef.current !== null) {
        window.clearInterval(shuffleIntervalRef.current);
      }
    };
  }, []);

  const profile: NuisanceProfile =
    ALL_NUISANCE_ARCHETYPES[activeArchetypeId] ||
    (isFem ? FEMALE_ARCHETYPES.crush_girl : MALE_ARCHETYPES.laundiya_baaz);

  const studentName = currentUser?.name || 'CITIZEN OF ikA WORLD';

  const handleShuffle = () => {
    if (shuffleIntervalRef.current !== null) {
      window.clearInterval(shuffleIntervalRef.current);
    }
    setIsShuffling(true);
    const emojis = ['🎰', '🎲', '⚡', '👑', '📜', '😏', '🌸', '🏃‍♂️', '🥟', '🍜'];
    let count = 0;
    shuffleIntervalRef.current = window.setInterval(() => {
      setShuffleEmoji(emojis[count % emojis.length]);
      count++;
      if (count > 8) {
        if (shuffleIntervalRef.current !== null) {
          window.clearInterval(shuffleIntervalRef.current);
          shuffleIntervalRef.current = null;
        }
        const keys = Object.keys(pool);
        const randomKey = keys[Math.floor(Math.random() * keys.length)];
        setActiveArchetypeId(randomKey);
        setIsShuffling(false);
      }
    }, 70);

    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        if (!shuffleAudioCtxRef.current || shuffleAudioCtxRef.current.state === 'closed') {
          shuffleAudioCtxRef.current = new AudioCtx();
        }
        const ctx = shuffleAudioCtxRef.current;
        if (ctx.state === 'suspended') void ctx.resume().catch(() => {});
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(650, ctx.currentTime);
        gain.gain.setValueAtTime(0.06, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.3);
      }
    } catch {}
  };

  return (
    <div className="my-4 w-full max-w-lg mx-auto">
      <style jsx>{`
        @keyframes scrollUnrollInChat {
          0% {
            max-height: 0px;
            opacity: 0;
            transform: perspective(700px) rotateX(-45deg) scaleY(0.15);
            transform-origin: top center;
          }
          60% {
            max-height: 550px;
            opacity: 0.92;
            transform: perspective(700px) rotateX(12deg) scaleY(1.03);
          }
          85% {
            transform: perspective(700px) rotateX(-4deg) scaleY(0.98);
          }
          100% {
            max-height: 1400px;
            opacity: 1;
            transform: perspective(700px) rotateX(0deg) scaleY(1);
          }
        }
      `}</style>

      {/* Top Banner */}
      <div className="flex items-center justify-between px-3 py-1 mb-1.5 rounded-lg bg-amber-500/15 border border-amber-500/30 text-[11px] font-mono font-bold text-amber-300">
        <span className="flex items-center gap-1.5">
          <span className="animate-spin text-sm">📜</span>
          <span>OFFICIAL DEGREE UNLOCKED</span>
        </span>
        <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
          READY ✨
        </span>
      </div>

      {/* 3D Parchment Scroll with Rolling Animation */}
      <div
        className="w-full relative shadow-[0_0_50px_rgba(217,119,6,0.4)] rounded-2xl overflow-hidden border-2 border-amber-500/75"
        style={{
          animation: 'scrollUnrollInChat 0.9s cubic-bezier(0.16, 1, 0.3, 1) forwards',
          background: 'linear-gradient(135deg, #240f06 0%, #120601 50%, #080301 100%)',
        }}
      >
        {/* Top Scroll Roller Bar */}
        <div className="w-full h-4 bg-gradient-to-r from-amber-900 via-amber-300 to-amber-900 border-b border-amber-500/60 shadow-inner flex items-center justify-between px-3">
          <div className="w-2 h-2 rounded-full bg-amber-950"></div>
          <div className="w-2 h-2 rounded-full bg-amber-950"></div>
        </div>

        {/* Certificate Body */}
        <div className="p-4 sm:p-6 text-center relative space-y-3">
          {/* Watermark Logo */}
          <div className="absolute inset-0 flex items-center justify-center opacity-5 pointer-events-none select-none text-8xl">
            📜
          </div>

          <div className="flex items-center justify-between border-b border-amber-500/30 pb-1.5">
            <span className="text-[9px] sm:text-[10px] font-mono font-bold text-amber-400 uppercase tracking-widest">
              ABES ENGINEERING COLLEGE • CSE
            </span>
            <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[9px] font-mono font-bold">
              OFFICIAL DEGREE
            </span>
          </div>

          <div>
            <span className="text-3xl sm:text-4xl inline-block transition-transform hover:scale-125 duration-200">
              {isShuffling ? shuffleEmoji : profile.avatarEmoji}
            </span>
            <div className="mt-1 inline-block px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-500/20 via-red-500/20 to-amber-500/20 border border-amber-500/50 text-[10px] font-bold font-mono text-amber-300">
              {profile.badge}
            </div>
          </div>

          <div>
            <p className="text-[9px] font-mono text-gray-400 uppercase tracking-wider">
              Official Degree of Campus Nuisance Conferred Upon:
            </p>
            <h3 className="text-base sm:text-lg font-black text-white uppercase tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-100 to-amber-400 mt-0.5">
              {studentName}
            </h3>
          </div>

          <div className="p-2.5 rounded-xl bg-black/60 border border-amber-500/30 text-left">
            <h4 className="text-xs sm:text-sm font-black text-amber-300">
              {profile.title}
            </h4>
            <p className="text-[10px] text-amber-400/80 font-serif italic mt-0.5">
              {profile.hindiTitle}
            </p>
            <p className="text-[11px] text-gray-300 italic mt-1.5 border-l-2 border-amber-500 pl-2">
              &quot;{profile.quote}&quot;
            </p>
          </div>

          {/* Charges Snippet */}
          <div className="text-left space-y-1">
            <p className="text-[9px] font-mono text-amber-400/80 uppercase font-bold tracking-wider">
              Conferred Charges:
            </p>
            {profile.charges.slice(0, 2).map((c, idx) => (
              <p key={idx} className="text-[10px] text-gray-300 font-mono flex items-start gap-1">
                <span className="text-amber-400 flex-shrink-0">•</span>
                <span>{c}</span>
              </p>
            ))}
          </div>

          {/* Aura Score & Tile Status */}
          <div className="flex items-center justify-between pt-1 border-t border-amber-500/30 text-[10px] font-mono">
            <span className="text-gray-400">
              TILE STATUS: <strong className="text-emerald-400 font-bold">UNLOCKED 🔓</strong>
            </span>
            <span className="text-amber-300 font-bold">AURA: {profile.auraScore}</span>
          </div>
        </div>

        {/* Bottom Scroll Roller Bar */}
        <div className="w-full h-4 bg-gradient-to-r from-amber-900 via-amber-300 to-amber-900 border-t border-amber-500/60 shadow-inner flex items-center justify-between px-3">
          <div className="w-2 h-2 rounded-full bg-amber-950"></div>
          <div className="w-2 h-2 rounded-full bg-amber-950"></div>
        </div>
      </div>

      {/* Buttons directly on the in-chat certificate */}
      <div className="mt-2.5 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            if (onOpenStudio) onOpenStudio();
          }}
          className="flex-1 py-2 px-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-red-600 hover:from-amber-400 hover:to-red-500 text-black font-black text-xs uppercase tracking-wider shadow-lg transition cursor-pointer flex items-center justify-center gap-1.5"
        >
          <span>📜 Open Full Studio (Fonts, Photo &amp; Download) ↗</span>
        </button>
        <button
          type="button"
          onClick={handleShuffle}
          disabled={isShuffling}
          className="py-2 px-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-amber-500/40 text-amber-300 hover:text-white font-bold text-xs uppercase transition cursor-pointer flex items-center gap-1"
        >
          <span>🎲</span>
          <span>{isShuffling ? 'Rolling...' : 'Shuffler'}</span>
        </button>
      </div>
    </div>
  );
}

const SLASH_QUICK_COMMANDS = [
  { cmd: '/files', label: '📂 Uploaded Files', q: 'Show all uploaded files', prefill: false },
  { cmd: '/remember', label: '🧠 Teach Gemini...', q: 'Remember that: ', prefill: true },
  { cmd: '/papers', label: '📄 AI MT-2 Key', q: 'Solve full AI MT2 paper', prefill: false },
  { cmd: '/canteen', label: '🍔 Canteen Menu', q: "Tea Men's Cafe (College Upper Canteen) ka menu dikhao ☕", prefill: false },
  { cmd: '/timetable', label: '⏰ Class Timetable', q: 'Timetable dikhao', prefill: false },
  { cmd: '/faculty', label: '👩‍🏫 All Faculty', q: 'Show all faculty', prefill: false },
  { cmd: '/ad', label: '🎬 Website Short Ad', q: '/ad', prefill: false },
];

function SlashCommandPopover({
  query,
  onPrefill,
  onRun,
}: {
  query: string;
  onPrefill: (text: string) => void;
  onRun: (text: string) => void;
}) {
  const trimmed = query.trim().toLowerCase();
  const filtered = SLASH_QUICK_COMMANDS.filter((it) => trimmed === '/' || it.cmd.includes(trimmed));
  if (filtered.length === 0) return null;
  return (
    <div className="w-full max-w-4xl mx-auto p-2 rounded-2xl bg-black/85 backdrop-blur-xl border border-white/20 shadow-2xl grid grid-cols-2 sm:grid-cols-3 gap-1.5 animate-in fade-in duration-150">
      {filtered.map((it) => (
        <button
          key={it.cmd}
          type="button"
          onClick={() => (it.prefill ? onPrefill(it.q) : onRun(it.q))}
          className="px-2.5 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.14] border border-white/10 text-[11px] text-slate-100 text-left cursor-pointer transition truncate"
        >
          {it.label}
        </button>
      ))}
    </div>
  );
}

function UploadedFileChatCard({
  fileId,
  uploads,
}: {
  fileId: string;
  uploads?: TileUploadItem[];
}) {
  const [fetchedItem, setFetchedItem] = useState<TileUploadItem | null>(null);
  const [isLoadingFile, setIsLoadingFile] = useState(false);

  const item = uploads?.find((u) => u.id === fileId) || fetchedItem;
  const fallbackEndpoint = `/api/upload?fileId=${encodeURIComponent(fileId)}`;

  const resolveAndOpen = async (download = false) => {
    let target = item;
    if (!target || (!target.dataUrl && !target.fileUrl)) {
      setIsLoadingFile(true);
      try {
        const res = await fetch(fallbackEndpoint, { cache: 'no-store' });
        if (res.ok) {
          const data = (await res.json()) as { item?: TileUploadItem };
          if (data.item) {
            setFetchedItem(data.item);
            target = data.item;
          }
        }
      } catch {
        // fallback below
      } finally {
        setIsLoadingFile(false);
      }
    }

    if (target?.dataUrl) {
      try {
        const parts = target.dataUrl.split(',');
        const mime = parts[0].match(/:(.*?);/)?.[1] || target.mimeType || 'application/octet-stream';
        const byteChars = atob(parts[1]);
        const byteNums = new Uint8Array(byteChars.length);
        for (let idx = 0; idx < byteChars.length; idx++) {
          byteNums[idx] = byteChars.charCodeAt(idx);
        }
        const blob = new Blob([byteNums.buffer as ArrayBuffer], { type: mime });
        const blobUrl = URL.createObjectURL(blob);
        if (download) {
          const a = document.createElement('a');
          a.href = blobUrl;
          a.download = target.fileName || `${fileId}.bin`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
        } else {
          openInAppDocument({
            url: blobUrl,
            downloadUrl: target.dataUrl,
            title: target.title || target.fileName || 'Document',
            fileName: target.fileName || `${fileId}`,
            mimeType: mime,
          });
        }
        return;
      } catch {
        // fall through to URL
      }
    }

    const resolvedUrl =
      target?.fileUrl &&
      !target.fileUrl.includes('.private.blob.vercel-storage.com') &&
      isSafeHrefOrSrc(target.fileUrl)
        ? target.fileUrl
        : null;

    const openUrlSafe = (url: string, isDownload: boolean) => {
      if (typeof window === 'undefined') return;
      if (!isDownload && !isOfficeDownloadOnly(target?.fileName)) {
        openInAppDocument({
          url,
          downloadUrl: resolvedUrl || `${fallbackEndpoint}&download=1`,
          title: target?.title || target?.fileName || 'Document',
          fileName: target?.fileName || `${fileId}`,
          mimeType: target?.mimeType,
        });
        return;
      }
      const a = document.createElement('a');
      a.href = url;
      a.download = target?.fileName || `${fileId}`;
      a.rel = 'noopener noreferrer';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    };

    if (resolvedUrl) {
      openUrlSafe(resolvedUrl, download || isOfficeDownloadOnly(target?.fileName));
      return;
    }
    openUrlSafe(download ? `${fallbackEndpoint}&download=1` : fallbackEndpoint, download);
  };

  const icon =
    item?.fileType === 'image'
      ? '🖼️'
      : item?.fileType === 'pdf'
      ? '📕'
      : item?.fileType === 'code'
      ? '💻'
      : item?.fileType === 'archive'
      ? '📦'
      : '📄';

  return (
    <div className="my-2.5 p-3.5 rounded-2xl bg-gradient-to-br from-white/[0.08] via-black/70 to-rose-950/35 border border-white/15 hover:border-red-400/45 shadow-lg transition space-y-2.5">
      <div className="flex items-start justify-between gap-2.5 flex-wrap">
        <div className="flex items-start gap-2.5 min-w-0 flex-1">
          <span className="text-2xl leading-none flex-shrink-0 mt-0.5">{icon}</span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs sm:text-sm font-bold text-white truncate">
                {item?.title || `Uploaded File (${fileId})`}
              </span>
              {item?.badge && (
                <span className="px-2 py-0.5 rounded-full bg-red-500/20 border border-red-400/40 text-[9px] font-mono font-bold text-red-200 uppercase">
                  {item.badge}
                </span>
              )}
              {item?.tile && (
                <span className="px-2 py-0.5 rounded-full bg-white/10 text-[9px] font-mono text-slate-300 uppercase">
                  {item.tile}
                </span>
              )}
            </div>
            {item?.fileName && (
              <p className="text-[11px] font-mono text-slate-400 truncate mt-0.5">{item.fileName}</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <button
            type="button"
            disabled={isLoadingFile}
            onClick={() => void resolveAndOpen(false)}
            className="px-3 py-1.5 rounded-xl bg-red-600/85 hover:bg-red-500 text-white text-[11px] font-bold transition cursor-pointer shadow"
          >
            {isLoadingFile ? '...' : 'Open File ↗'}
          </button>
          <button
            type="button"
            disabled={isLoadingFile}
            onClick={() => void resolveAndOpen(true)}
            className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-slate-100 text-[11px] font-bold transition cursor-pointer"
          >
            Save ↓
          </button>
        </div>
      </div>

      {item?.fileType === 'image' && (() => {
        const imgSrc =
          item.dataUrl ||
          (item.fileUrl && !item.fileUrl.includes('.private.blob.vercel-storage.com')
            ? item.fileUrl
            : fallbackEndpoint);
        return isSafeHrefOrSrc(imgSrc) ? (
          <div className="rounded-xl overflow-hidden border border-white/15 bg-black/50 max-w-[280px]">
            <img
              src={imgSrc}
              alt={item.title || item.fileName}
              className="w-full h-auto max-h-48 object-cover"
              onError={(e) => {
                const imgEl = e.currentTarget;
                if (imgEl.dataset.proxyTried !== '1' && !imgEl.src.includes(fallbackEndpoint)) {
                  imgEl.dataset.proxyTried = '1';
                  imgEl.src = fallbackEndpoint;
                }
              }}
            />
          </div>
        ) : null;
      })()}

      {(item?.aiSummary || item?.description) && (
        <p className="text-[11px] text-slate-200 bg-black/40 border border-white/10 rounded-xl px-3 py-2 leading-relaxed">
          <span className="text-amber-300 font-semibold">💡 Easy Hinglish Summary: </span>
          {item.aiSummary || item.description}
        </p>
      )}
    </div>
  );
}

const SUP_MAP: Record<string, string> = {
  '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
  '+': '⁺', '-': '⁻', '=': '⁼', '(': '⁽', ')': '⁾', 'n': 'ⁿ', 'i': 'ⁱ', 'T': 'ᵀ',
};

const SUB_MAP: Record<string, string> = {
  '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉',
  '+': '₊', '-': '₋', '=': '₌', '(': '₍', ')': '₎', 'a': 'ₐ', 'e': 'ₑ', 'h': 'ₕ', 'i': 'ᵢ', 'j': 'ⱼ',
  'k': 'ₖ', 'l': 'ₗ', 'm': 'ₘ', 'n': 'ₙ', 'o': 'ₒ', 'p': 'ₚ', 'r': 'ᵣ', 's': 'ₛ', 't': 'ₜ', 'u': 'ᵤ',
  'v': 'ᵥ', 'x': 'ₓ',
};

function toUnicodeScript(raw: string, map: Record<string, string>, fallbackPrefix: string): string {
  const chars = Array.from(raw);
  if (chars.every((ch) => map[ch] !== undefined)) {
    return chars.map((ch) => map[ch]).join('');
  }
  return `${fallbackPrefix}${raw.length > 1 ? `(${raw})` : raw}`;
}

function humanizeMathExpression(input: string): string {
  // Temporarily shield inline code spans, URLs, markdown links/images, and file paths containing underscores (e.g. /btech_syllabus.pdf)
  const shielded: string[] = [];
  let out = input.replace(
    /(`[^`]+`|!?\[[^\]]*\]\([^)]*\)|https?:\/\/[^\s)]+|\/[a-zA-Z0-9._\-/]+\.(?:pdf|png|jpe?g|webp|svg|gif|txt|csv|json|cpp|py|js|tsx?|html|css|docx?)|[a-zA-Z0-9._\-]+_[a-zA-Z0-9._\-]+\.(?:pdf|png|jpe?g|webp|svg|txt|csv|json|cpp|py|js|tsx?|html|css|docx?))/gi,
    (m) => {
      const idx = shielded.push(m) - 1;
      return `\u0000SHIELD_${idx}\u0000`;
    }
  );

  out = out
    .replace(/\$\$([\s\S]*?)\$\$/g, '$1')
    .replace(/\\\[([\s\S]*?)\\\]/g, '$1')
    .replace(/\\\(([\s\S]*?)\\\)/g, '$1')
    .replace(/\$(?!\d[\d,]*(?:\.\d+)?(?:\s*(?:k|lpa|cr|m|million|rs|usd)?)(?=[\s).,;:!?]|$))([^$\n]{1,220}?)\$/gi, '$1');

  // Unwrap \text{}, \mathrm{}, \mathbf{}, \textbf{}, \left / \right
  out = out
    .replace(/\\(?:text|mathrm|mathbf|textbf|mathit|operatorname)\{([^{}]*)\}/g, '$1')
    .replace(/\\(?:left|right)\s*/g, '')
    .replace(/\\(?:,|;|:|!|quad|qquad)\s*/g, ' ');

  // Iterative nested \frac{a}{b} -> (a) / (b)
  for (let pass = 0; pass < 3; pass++) {
    out = out.replace(/\\(?:d|t)?frac\{([^{}]*)\}\{([^{}]*)\}/g, (_, num: string, den: string) => {
      const n = num.trim();
      const d = den.trim();
      const nWrapped = /[+\-\s]/.test(n) && !n.startsWith('(') ? `(${n})` : n;
      const dWrapped = /[+\-\s*]/.test(d) && !d.startsWith('(') ? `(${d})` : d;
      return `${nWrapped} / ${dWrapped}`;
    });
  }

  // \sqrt[n]{x} and \sqrt{x}
  out = out
    .replace(/\\sqrt\[([^\]]+)\]\{([^{}]*)\}/g, '$1√($2)')
    .replace(/\\sqrt\{([^{}]*)\}/g, '√($1)')
    .replace(/\\vec\{([^{}]*)\}/g, '$1⃗')
    .replace(/\\bar\{([^{}]*)\}/g, '$1̄')
    .replace(/\\hat\{([^{}]*)\}/g, '$1̂');

  const symbolReplacements: Array<[RegExp, string]> = [
    [/\\times\b/g, '×'],
    [/\\cdot\b/g, '·'],
    [/\\div\b/g, '÷'],
    [/\\pm\b/g, '±'],
    [/\\mp\b/g, '∓'],
    [/\\approx\b/g, '≈'],
    [/\\equiv\b/g, '≡'],
    [/\\neq\b/g, '≠'],
    [/\\leq?\b/g, '≤'],
    [/\\geq?\b/g, '≥'],
    [/\\propto\b/g, '∝'],
    [/\\Rightarrow\b|\\implies\b/g, '⇒'],
    [/\\rightarrow\b|\\to\b/g, '→'],
    [/\\leftarrow\b/g, '←'],
    [/\\leftrightarrow\b/g, '↔'],
    [/\\oint\b/g, '∮'],
    [/\\int\b/g, '∫'],
    [/\\sum\b/g, 'Σ'],
    [/\\prod\b/g, 'Π'],
    [/\\infty\b/g, '∞'],
    [/\\partial\b/g, '∂'],
    [/\\nabla\b/g, '∇'],
    [/\\circ\b/g, '°'],
    [/\\varepsilon\b|\\epsilon\b/g, 'ε'],
    [/\\alpha\b/g, 'α'],
    [/\\beta\b/g, 'β'],
    [/\\gamma\b/g, 'γ'],
    [/\\delta\b/g, 'δ'],
    [/\\Delta\b/g, 'Δ'],
    [/\\theta\b/g, 'θ'],
    [/\\lambda\b/g, 'λ'],
    [/\\mu\b/g, 'μ'],
    [/\\pi\b/g, 'π'],
    [/\\rho\b/g, 'ρ'],
    [/\\sigma\b/g, 'σ'],
    [/\\tau\b/g, 'τ'],
    [/\\varphi\b|\\phi\b/g, 'φ'],
    [/\\omega\b/g, 'ω'],
    [/\\Omega\b/g, 'Ω'],
  ];
  for (const [rx, sym] of symbolReplacements) {
    out = out.replace(rx, sym);
  }

  out = out
    .replace(/\^\{([^{}]+)\}/g, (_, g: string) => toUnicodeScript(g.trim(), SUP_MAP, '^'))
    .replace(/\^(\-?\d+)/g, (_, g: string) => toUnicodeScript(g, SUP_MAP, '^'))
    .replace(/_\{([^{}]+)\}/g, (_, g: string) => toUnicodeScript(g.trim(), SUB_MAP, '_'))
    .replace(/_([0-9a-z])/g, (_, g: string) => SUB_MAP[g] ?? `_${g}`);

  // Restore shielded URLs, markdown image/link paths, inline code, and filenames intact
  out = out.replace(/\u0000SHIELD_(\d+)\u0000/g, (_, idxStr: string) => shielded[Number(idxStr)] ?? '');

  return out;
}

const FormattedMessage = React.memo(function FormattedMessage({
  text,
  onSelectSuggestion,
  onOpenCertificate,
  currentUser,
  tileUploads,
  portalTheme = 'death_note',
  isStreaming = false,
}: {
  text: string;
  onSelectSuggestion?: (query: string, isFromSuggestion?: boolean) => void;
  onOpenCertificate?: () => void;
  currentUser?: StudentUser | null;
  tileUploads?: TileUploadItem[];
  portalTheme?: SkyThemeVariant;
  isStreaming?: boolean;
}) {
  const [copiedCodeIdx, setCopiedCodeIdx] = useState<number | null>(null);
  const isPink = portalTheme === 'sakura_pink';
  const isBlue = portalTheme === 'l_sapphire';
  const isGold = portalTheme === 'kira_gold';

  const suggPrimaryCls = isPink
    ? 'bg-pink-500/20 hover:bg-pink-500/35 text-pink-200 border-pink-400/45 shadow-[0_0_16px_-4px_rgba(244,114,182,0.5)]'
    : isBlue
    ? 'bg-sky-500/20 hover:bg-sky-500/35 text-sky-200 border-sky-400/45 shadow-[0_0_16px_-4px_rgba(56,189,248,0.5)]'
    : isGold
    ? 'bg-amber-500/20 hover:bg-amber-500/35 text-amber-200 border-amber-400/45 shadow-[0_0_16px_-4px_rgba(251,191,36,0.5)]'
    : 'bg-red-500/20 hover:bg-red-500/35 text-red-200 border-red-400/45 shadow-[0_0_16px_-4px_rgba(239,68,68,0.5)]';

  const suggSecondaryCls = isPink
    ? 'bg-fuchsia-500/20 hover:bg-fuchsia-500/35 text-fuchsia-200 border-fuchsia-400/40'
    : isBlue
    ? 'bg-cyan-500/20 hover:bg-cyan-500/35 text-cyan-200 border-cyan-400/40'
    : isGold
    ? 'bg-orange-500/20 hover:bg-orange-500/35 text-orange-200 border-orange-400/40'
    : 'bg-purple-500/20 hover:bg-purple-500/35 text-purple-200 border-purple-400/40';

  const quoteCls = isPink
    ? 'border-l-4 border-pink-400 bg-pink-950/35 px-4 py-3 rounded-xl text-pink-100 my-2 shadow-[inset_0_0_20px_rgba(244,114,182,0.12)]'
    : isBlue
    ? 'border-l-4 border-sky-400 bg-sky-950/35 px-4 py-3 rounded-xl text-sky-100 my-2 shadow-[inset_0_0_20px_rgba(56,189,248,0.12)]'
    : isGold
    ? 'border-l-4 border-amber-400 bg-amber-950/35 px-4 py-3 rounded-xl text-amber-100 my-2 shadow-[inset_0_0_20px_rgba(251,191,36,0.12)]'
    : 'border-l-4 border-red-400 bg-red-950/35 px-4 py-3 rounded-xl text-red-100 my-2 shadow-[inset_0_0_20px_rgba(239,68,68,0.12)]';

  const bulletColorCls = isPink
    ? 'text-pink-300'
    : isBlue
    ? 'text-sky-300'
    : isGold
    ? 'text-amber-300'
    : 'text-red-300';

  const formatInline = (rawLine: string) => {
    const line = humanizeMathExpression(rawLine);
    const parts = line.split(/(!?\[[^\]]*\]\([^)]*\)|\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
    return parts.map((part, idx) => {
      const imgMatch = part.match(/^!\[(.*?)\]\((.*?)\)$/);
      if (imgMatch && isSafeHrefOrSrc(imgMatch[2])) {
        return (
          <span key={idx} className="inline-block my-2 mr-2 max-w-[180px] sm:max-w-[210px] rounded-2xl overflow-hidden border border-white/20 shadow-xl bg-black/40 align-middle">
            <img src={imgMatch[2]} alt={imgMatch[1]} loading="lazy" className="w-full h-auto max-h-[230px] object-cover object-top" />
          </span>
        );
      }
      const linkMatch = part.match(/^\[(.*?)\]\((.*?)\)$/);
      if (linkMatch && isSafeHrefOrSrc(linkMatch[2])) {
        return (
          <a key={idx} href={linkMatch[2]} target="_blank" rel="noopener noreferrer" className={`${bulletColorCls} underline hover:text-white font-medium`}>
            {linkMatch[1]} ↗
          </a>
        );
      }
      if (part.startsWith('**') && part.endsWith('**')) return <strong key={idx} className="text-white font-bold">{part.slice(2, -2)}</strong>;
      if (part.startsWith('*') && part.endsWith('*')) return <em key={idx} className="text-slate-100 font-medium italic">{part.slice(1, -1)}</em>;
      if (part.startsWith('`') && part.endsWith('`')) {
        return (
          <code key={idx} className="px-1.5 py-0.5 rounded-md bg-white/[0.12] border border-white/15 font-mono text-[0.88em] text-amber-200">
            {part.slice(1, -1)}
          </code>
        );
      }
      return part;
    });
  };

  // Group fenced ``` blocks and markdown tables before line-by-line rendering
  const rawLines = text.split('\n');
  type RenderSegment =
    | { kind: 'line'; line: string }
    | { kind: 'code'; lang: string; content: string }
    | { kind: 'table'; rows: string[][] };
  const segments: RenderSegment[] = [];

  for (let idx = 0; idx < rawLines.length; idx++) {
    const ln = rawLines[idx];
    const fenceOpen = ln.trim().match(/^```([a-zA-Z0-9_+-]*)/);
    if (fenceOpen) {
      const lang = fenceOpen[1] || 'FORMULA';
      const codeLines: string[] = [];
      idx++;
      while (idx < rawLines.length && !rawLines[idx].trim().startsWith('```')) {
        codeLines.push(rawLines[idx]);
        idx++;
      }
      segments.push({ kind: 'code', lang, content: humanizeMathExpression(codeLines.join('\n')) });
      continue;
    }

    if (ln.trim().startsWith('|') && ln.trim().endsWith('|') && ln.includes('|')) {
      const tableRows: string[][] = [];
      while (idx < rawLines.length && rawLines[idx].trim().startsWith('|') && rawLines[idx].includes('|')) {
        const rowStr = rawLines[idx].trim();
        const isSep = /^\|[\s\-:|]+\|$/.test(rowStr);
        if (!isSep) {
          const cells = rowStr
            .replace(/^\|/, '')
            .replace(/\|$/, '')
            .split('|')
            .map((c) => c.trim());
          tableRows.push(cells);
        }
        idx++;
      }
      idx--;
      if (tableRows.length > 0) {
        segments.push({ kind: 'table', rows: tableRows });
        continue;
      }
    }

    segments.push({ kind: 'line', line: ln });
  }

  return (
    <div className="space-y-3 text-[14px] sm:text-[15px] font-medium leading-[1.68] text-white antialiased">
      {segments.map((seg, i) => {
        const segAnimCls = isStreaming ? 'gemini-stream-seg' : '';
        if (seg.kind === 'code') {
          return (
            <div key={i} className={`${segAnimCls} my-2 rounded-2xl bg-black/75 border border-white/15 overflow-hidden shadow-lg`}>
              <div className="flex items-center justify-between px-3.5 py-1.5 bg-white/[0.06] border-b border-white/10">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-300">
                  {seg.lang}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(seg.content).catch(() => {});
                    setCopiedCodeIdx(i);
                    window.setTimeout(() => setCopiedCodeIdx((prev) => (prev === i ? null : prev)), 1500);
                  }}
                  className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-white/10 hover:bg-white/20 text-slate-200 cursor-pointer transition"
                >
                  {copiedCodeIdx === i ? '✓ Copied' : 'Copy'}
                </button>
              </div>
              <pre className="p-3.5 text-xs sm:text-[13px] font-mono text-emerald-100 whitespace-pre-wrap break-words leading-relaxed overflow-x-auto select-text cursor-text">
                {seg.content}
              </pre>
            </div>
          );
        }

        if (seg.kind === 'table') {
          const [headerRow, ...bodyRows] = seg.rows;
          return (
            <div key={i} className={`${segAnimCls} my-2 overflow-x-auto rounded-2xl border border-white/15 bg-black/55`}>
              <table className="w-full text-left text-xs sm:text-[13px] border-collapse">
                <thead>
                  <tr className="bg-white/[0.08] border-b border-white/15">
                    {headerRow.map((cell, ci) => (
                      <th key={ci} className="px-3 py-2 font-bold text-white whitespace-nowrap">
                        {formatInline(cell)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {bodyRows.map((row, ri) => (
                    <tr key={ri} className="border-b border-white/10 last:border-b-0">
                      {row.map((cell, ci) => (
                        <td key={ci} className="px-3 py-2 text-slate-100">
                          {formatInline(cell)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }

        const line = seg.line;
        const imageMatches = Array.from(line.matchAll(/!\[(.*?)\]\((.*?)\)/g)).filter((m) => isSafeHrefOrSrc(m[2]));
        if (imageMatches.length > 0) {
          return (
            <div key={i} className={`${segAnimCls} my-3 flex flex-wrap gap-3 items-center`}>
              {imageMatches.map((img, imgIdx) => (
                <div key={imgIdx} className="w-40 sm:w-56 rounded-2xl overflow-hidden border border-white/20 shadow-xl bg-black/40 flex-shrink-0">
                  <img src={img[2]} alt={img[1]} loading="lazy" className="w-full h-auto object-cover" />
                </div>
              ))}
            </div>
          );
        }

        if (line.startsWith('[SUGGESTIONS|') && line.endsWith(']') && onSelectSuggestion) {
          const sugItems = line
            .slice('[SUGGESTIONS|'.length, -1)
            .split('|')
            .map((x) => x.trim())
            .filter(Boolean);
          if (sugItems.length > 0) {
            const isSongChoice = sugItems.some((x) => /^play\s+/i.test(x));
            return (
              <div key={i} className={`${segAnimCls} pt-3 pb-1 flex flex-wrap gap-2 items-center`}>
                <span className="text-[11px] font-semibold text-slate-300 flex items-center gap-1">
                  {isSongChoice && sugItems.length >= 2 ? '🎵 Pick Option:' : '✨ Agla topic:'}
                </span>
                {sugItems.map((opt, sIdx) => (
                  <button
                    key={`${opt}-${sIdx}`}
                    type="button"
                    onClick={() => onSelectSuggestion(opt, true)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition hover:scale-105 cursor-pointer ${
                      sIdx % 2 === 0 ? suggPrimaryCls : suggSecondaryCls
                    }`}
                  >
                    {sIdx === 0 ? '👉 ' : sIdx === 1 ? '🔥 ' : '🎧 '}
                    {opt}
                  </button>
                ))}
              </div>
            );
          }
        }
        const certMatch = line.match(/^\[OPEN_CERTIFICATE\|(.*?)(?:\|(.*?))?\]$/);
        if (certMatch) {
          return (
            <InChatRollingCertificate
              key={i}
              initialArchetypeId={certMatch[2]}
              currentUser={currentUser}
              onOpenStudio={onOpenCertificate}
            />
          );
        }
        const paperMatch = line.match(/^\[DOWNLOAD_PAPER\|(.*)\|(.*)\]$/);
        if (paperMatch) return <PaperDownloadCard key={i} title={paperMatch[1]} filesCsv={paperMatch[2]} />;
        const uploadFileMatch = line.trim().match(/^\[UPLOADED_FILE\|([^\]]+)\]$/);
        if (uploadFileMatch) {
          return <UploadedFileChatCard key={i} fileId={uploadFileMatch[1].trim()} uploads={tileUploads} />;
        }
        if (line.trim() === '---') return <hr key={i} className={`${segAnimCls} border-white/15 my-4`} />;
        const hMatch = line.match(/^(#{2,4})\s+(.+)$/);
        if (hMatch) {
          const sizeCls = hMatch[1].length <= 2 ? 'text-lg sm:text-xl' : hMatch[1].length === 3 ? 'text-base sm:text-lg' : 'text-sm sm:text-base';
          return <h3 key={i} className={`${segAnimCls} ${sizeCls} font-bold text-white pt-2 pb-0.5`}>{formatInline(hMatch[2])}</h3>;
        }
        if (line.startsWith('> ')) return <div key={i} className={`${segAnimCls} ${quoteCls}`}>{formatInline(line.replace('> ', ''))}</div>;
        const numMatch = line.match(/^\s*(\d+[.)])\s+(.+)$/);
        if (numMatch) {
          return (
            <div key={i} className={`${segAnimCls} flex items-start gap-2.5 pl-1`}>
              <span className={`font-mono text-xs font-bold px-1.5 py-0.5 rounded bg-white/10 ${bulletColorCls} mt-0.5 flex-shrink-0`}>{numMatch[1]}</span>
              <span className="flex-1">{formatInline(numMatch[2])}</span>
            </div>
          );
        }
        const bulletMatch = line.match(/^\s*(?:•|-|\*)\s+(.+)$/);
        if (bulletMatch) {
          return (
            <div key={i} className={`${segAnimCls} flex items-start gap-2 pl-2`}>
              <span className={`${bulletColorCls} mt-1 flex-shrink-0`}>•</span>
              <span className="flex-1">{formatInline(bulletMatch[1])}</span>
            </div>
          );
        }
        if (line.trim() === '') return <div key={i} className="h-1" />;
        return <p key={i} className={segAnimCls || undefined}>{formatInline(line)}</p>;
      })}

    </div>
  );
});

const InteractiveThinkingIndicator = React.memo(function InteractiveThinkingIndicator({
  query,
  portalTheme = 'death_note',
}: {
  query: string;
  portalTheme?: SkyThemeVariant;
}) {
  const [stepIdx, setStepIdx] = useState(0);
  const dotCls =
    portalTheme === 'sakura_pink'
      ? 'bg-pink-400'
      : portalTheme === 'l_sapphire'
      ? 'bg-sky-400'
      : portalTheme === 'kira_gold'
      ? 'bg-amber-400'
      : 'bg-red-500';
  const ringCls =
    portalTheme === 'sakura_pink'
      ? 'bg-pink-300'
      : portalTheme === 'l_sapphire'
      ? 'bg-cyan-300'
      : portalTheme === 'kira_gold'
      ? 'bg-yellow-300'
      : 'bg-rose-400';

  const stages = useMemo(() => {
    const q = (query || '').toLowerCase();
    if (/\b(file|files|upload|uploaded|pdf|image|photo|notes|sheet|summarize|summary)\b/i.test(q)) {
      return [
        { icon: '📂', label: 'Scanning Campus Vault uploads...' },
        { icon: '🔎', label: 'Matching files & Hinglish notes...' },
        { icon: '✨', label: 'Preparing Hinglish summary...' },
      ];
    }
    if (/\b(girl|girls|boy|boys|student|students|roster|agrima|roll|admission|cse-2|cse-8|kitni|kitne|how many)\b/i.test(q)) {
      return [
        { icon: '🎓', label: 'Checking verified CSE rosters...' },
        { icon: '🔐', label: 'Filtering section & privacy rules...' },
        { icon: '✨', label: 'Composing Gemini answer...' },
      ];
    }
    if (/\b(mt1|mt2|mt-1|mt-2|c\+\+|cpp|physics|maths|bee|evs|ai|paper|exam|syllabus|assignment|viva|code|explain|solve)\b/i.test(q)) {
      return [
        { icon: '📘', label: 'Reading syllabus & exam papers...' },
        { icon: '🧠', label: 'Reasoning step-by-step with Gemini...' },
        { icon: '✨', label: 'Formatting clear solution...' },
      ];
    }
    if (/\b(faculty|teacher|sir|maam|canteen|hostel|teamen|menu|bunk|sgpa|timetable|whatsapp)\b/i.test(q)) {
      return [
        { icon: '🧭', label: 'Searching live campus modules...' },
        { icon: '📋', label: 'Matching official schedules & menus...' },
        { icon: '✨', label: 'Drafting response...' },
      ];
    }
    return [
      { icon: '🔍', label: 'Understanding your question...' },
      { icon: '🧠', label: 'Searching knowledge with Gemini...' },
      { icon: '✨', label: 'Crafting helpful response...' },
    ];
  }, [query]);

  useEffect(() => {
    setStepIdx(0);
    const id = window.setInterval(() => {
      setStepIdx((p) => (p + 1) % stages.length);
    }, 900);
    return () => window.clearInterval(id);
  }, [stages]);

  const current = stages[stepIdx % stages.length];

  return (
    <div className="flex items-center gap-2.5 pl-10 py-1 animate-in fade-in duration-150">
      <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.10] border theme-pill-glow shadow-sm">
        <span className="relative flex h-2 w-2 flex-shrink-0">
          <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${ringCls} opacity-80`} />
          <span className={`relative inline-flex rounded-full h-2 w-2 ${dotCls}`} />
        </span>
        <span className="text-xs leading-none">{current.icon}</span>
        <span className="text-[11px] font-medium text-white tracking-tight transition-all duration-200">
          {current.label}
        </span>
        <span className="flex items-end gap-0.5 h-3 ml-0.5" aria-hidden="true">
          <span className={`w-0.5 h-1.5 ${ringCls} opacity-85 rounded-full animate-pulse`} />
          <span className={`w-0.5 h-2.5 ${dotCls} rounded-full animate-pulse [animation-delay:150ms]`} />
          <span className={`w-0.5 h-2 ${ringCls} rounded-full animate-pulse [animation-delay:300ms]`} />
        </span>
      </div>
    </div>
  );
});

const MARKETPLACE_STORAGE_KEY = 'campus_global_marketplace_v6';
const DEATHNOTE_BANS_KEY = 'campus_deathnote_bans_v2';
const BOSS_BROADCAST_KEY = 'campus_boss_broadcast_v2';
const LIVE_RADAR_STORAGE_KEY = 'campus_shinigami_radar_v3';

const LIVE_TILE_LABELS: Record<string, { icon: string; label: string }> = {
  home: { icon: '🏠', label: 'Overview Home' },
  chat: { icon: '🤖', label: 'AI Oracle Chat' },
  papers: { icon: '📄', label: 'Papers Hub' },
  playlists: { icon: '🎧', label: 'Music Studio' },
  timetable: { icon: '⏰', label: 'Time Table' },
  bunk_sgpa: { icon: '🛡️', label: 'Bunk Master' },
  faculty: { icon: '👩‍🏫', label: 'Faculty Dossiers' },
  canteen: { icon: '🍔', label: 'Canteen Menus' },
  placement: { icon: '🎯', label: 'Placements' },
  marketplace: { icon: '🛒', label: 'Marketplace' },
  cabin: { icon: '🧭', label: 'Cabin Navigator' },
  assignments: { icon: '📝', label: 'Assignments' },
  card_studio: { icon: '🎴', label: 'Soul Card Studio' },
  nuisance_cert: { icon: '🎓', label: 'Nuisance Degree' },
  whatsapp: { icon: '💬', label: 'WhatsApp Vault' },
  shinigami: { icon: '👁️', label: 'Shinigami Console' },
  boss_intro: { icon: '🎬', label: 'Boss Intro' },
};

function formatRadarTileBadge(tile?: string): string {
  const meta = LIVE_TILE_LABELS[tile || 'home'];
  return meta ? `${meta.icon} ${meta.label}` : String(tile || 'home');
}

function formatRadarRelativeAge(ts?: number): string {
  if (!ts) return '';
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 12) return 'just now';
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  return `${Math.floor(diffMin / 60)}h ago`;
}
const LIVE_EFFECTS_STORAGE_KEY = 'campus_shinigami_effects_v3';

function ViewHeader({
  title,
  subtitle,
  onBack,
  rightSlot,
}: {
  title: string;
  subtitle?: string;
  onBack: () => void;
  rightSlot?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 pb-1">
      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
        <button
          type="button"
          onClick={onBack}
          className="px-3 py-1.5 rounded-xl bg-[#0B1222]/85 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white cursor-pointer transition flex-shrink-0 whitespace-nowrap"
        >
          ← Home
        </button>
        <div className="min-w-0 flex-1 px-3 py-1.5 rounded-2xl bg-[#0B1222]/80 backdrop-blur-md border border-white/15 shadow-sm">
          <h2 className="text-base sm:text-xl font-bold text-white tracking-tight truncate">{title}</h2>
          {subtitle && <p className="text-[11px] sm:text-xs text-slate-300 truncate">{subtitle}</p>}
        </div>
      </div>
      {rightSlot && <div className="flex items-center gap-2 flex-wrap flex-shrink-0">{rightSlot}</div>}
    </div>
  );
}

export default function CampusAIChat() {
  const [currentUser, setCurrentUser] = useState<StudentUser | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      const savedUserStr = sessionStorage.getItem('campus_tab_user') || localStorage.getItem('campus_user');
      return savedUserStr ? JSON.parse(savedUserStr) : null;
    } catch {
      return null;
    }
  });
  const [isAuthChecked, setIsAuthChecked] = useState(false);
  const [initialAuthError, setInitialAuthError] = useState('');

  const [currentWindow, setCurrentWindowRaw] = useState<WindowView>('home');
  const currentWindowRef = useRef<WindowView>('home');
  currentWindowRef.current = currentWindow;
  const inAppViewerDocRef = useRef<InAppDocumentPayload | null>(null);
  const setCurrentWindow = useCallback((next: WindowView) => {
    if (next === 'boss_intro') {
      currentWindowRef.current = 'boss_intro';
      setCurrentWindowRaw('boss_intro');
      return;
    }
    if (next === 'home') {
      currentWindowRef.current = 'home';
      unwindNavToHome(() => {
        currentWindowRef.current = 'home';
        setCurrentWindowRaw('home');
      });
      return;
    }
    const prev = currentWindowRef.current;
    pushWindowNavLayer(next, prev === 'boss_intro' ? 'home' : prev, (restoreWin) => {
      const safeWin = restoreWin as WindowView;
      currentWindowRef.current = safeWin;
      setCurrentWindowRaw(safeWin);
    });
    currentWindowRef.current = next;
    setCurrentWindowRaw(next);
  }, []);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string>('');

  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeThinkingQuery, setActiveThinkingQuery] = useState('');
  const [streamingText, setStreamingText] = useState('');
  const [selectedTerm, setSelectedTerm] = useState<PaperTermTab>('all');
  const [paperSearch, setPaperSearch] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [sidebarDropdowns, setSidebarDropdowns] = useState<{
    academics: boolean;
    vibes: boolean;
    studios: boolean;
    chats: boolean;
  }>({ academics: false, vibes: false, studios: false, chats: false });

  // CANTEEN MENU SEARCH & FILTER STATES
  const [canteenTab, setCanteenTab] = useState<'all' | 'teamen' | 'hostel'>('all');
  const [canteenSearch, setCanteenSearch] = useState<string>('');
  const [showCanteenBoardPhotos, setShowCanteenBoardPhotos] = useState<boolean>(false);

  const [marketplaceItems, setMarketplaceItems] = useState<MarketplaceItem[]>(DEFAULT_MARKETPLACE);
  const [showSellForm, setShowSellForm] = useState(false);
  const [sellTitle, setSellTitle] = useState('');
  const [sellPrice, setSellPrice] = useState('');
  const [sellContact, setSellContact] = useState('');

  // SHINIGAMI EYES STATES + FLYING ANNOUNCEMENT STATES (SYNCHRONOUS STORAGE PERSISTENCE)
  const [bannedList, setBannedList] = useState<BannedEntry[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = localStorage.getItem(DEATHNOTE_BANS_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [banInputTarget, setBanInputTarget] = useState('');
  const [banInputReason, setBanInputReason] = useState('Eliminated by Sovereign Decree of Boss ikA');
  const [blockAllAtOnce, setBlockAllAtOnce] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return localStorage.getItem('shinigami_block_all') === 'true';
    } catch {
      return false;
    }
  });
  const [stealthCloak, setStealthCloak] = useState<boolean>(false);
  const [sovereignBroadcast, setSovereignBroadcast] = useState<string>('');
  const [broadcastInput, setBroadcastInput] = useState<string>('');
  const [activeBroadcastOverlay, setActiveBroadcastOverlay] = useState<string | null>(null);
  const [activeStudentsRoster, setActiveStudentsRoster] = useState<ActiveStudent[]>([]);
  const [radarTileFilter, setRadarTileFilter] = useState<string>('all');
  const [expandedRadarTrailAdm, setExpandedRadarTrailAdm] = useState<Record<string, boolean>>({});
  const [bossDjTarget, setBossDjTarget] = useState<{ adm: string; deviceId?: string; label: string }>({
    adm: 'ALL',
    label: '🌐 All Online Portals',
  });
  const [bossDjQuery, setBossDjQuery] = useState<string>('');
  const [bossDjResults, setBossDjResults] = useState<
    Array<{
      id: string;
      title: string;
      artist: string;
      query: string;
      previewUrl?: string;
      youtubeVideoId?: string;
      artworkUrl?: string;
      durationSec?: number;
      peakStartSec?: number;
      clipDurationSec?: number;
      sourceProvider?: 'jiosaavn' | 'youtube' | 'itunes';
      sourceInfo?: string;
    }>
  >([]);
  const [isBossDjSearching, setIsBossDjSearching] = useState<boolean>(false);
  const [isBossDjSending, setIsBossDjSending] = useState<boolean>(false);
  const [isRealmFrozenByBoss, setIsRealmFrozenByBoss] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return localStorage.getItem('shinigami_realm_freeze') === 'true';
    } catch {
      return false;
    }
  });

  // HORROR STINGER VISUAL STATE ('ryuk_laugh' | 'bell' | 'thunder' | null)
  const [activeHorrorEvent, setActiveHorrorEvent] = useState<HorrorStingerType>(null);
  const [horrorEventNonce, setHorrorEventNonce] = useState<number>(0);
  const [ryukDiffusing, setRyukDiffusing] = useState<boolean>(false);
  const [shinigamiActionStatus, setShinigamiActionStatus] = useState<string>('');

  // Puppet Master AI Interception States
  const [pendingIntercepts, setPendingIntercepts] = useState<PendingIntercept[]>([]);
  const [puppetReplyInputs, setPuppetReplyInputs] = useState<Record<string, string>>({});
  const [puppetTargets, setPuppetTargets] = useState<Record<string, boolean>>({});

  // Target Student Effects (Heart Attack, 2-Phase Error 500 + Thunder, Void Evaporation, Cursed Spoof)
  const [myHeartAttackTimer, setMyHeartAttackTimer] = useState<{ remainingSeconds: number; reason: string } | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      const saved = localStorage.getItem('shinigami_my_heart_attack');
      if (!saved) return null;
      const parsed = JSON.parse(saved);
      if (parsed && typeof parsed.expiresAt === 'number') {
        const remaining = Math.max(0, Math.ceil((parsed.expiresAt - Date.now()) / 1000));
        if (remaining > 0) {
          return { remainingSeconds: remaining, reason: parsed.reason || 'Written in the Death Note — 40-Second Heart Attack Protocol 💀' };
        }
      }
      return null;
    } catch {
      return null;
    }
  });
  const [myGaslight500, setMyGaslight500] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return localStorage.getItem('shinigami_my_gaslight500') === 'true';
    } catch {
      return false;
    }
  });
  const [gaslightTargets, setGaslightTargets] = useState<Record<string, boolean>>({});
  const [panicProgress, setPanicProgress] = useState<number>(0);
  const [error500Stage, setError500Stage] = useState<'idle' | 'breach' | 'haunted'>(() => {
    if (typeof window === 'undefined') return 'idle';
    try {
      const isGas = localStorage.getItem('shinigami_my_gaslight500') === 'true';
      if (!isGas) return 'idle';
      const stage = localStorage.getItem('shinigami_error500_stage');
      return stage === 'breach' ? 'breach' : 'haunted';
    } catch {
      return 'idle';
    }
  });
  const [myEvaporateCurse, setMyEvaporateCurse] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return localStorage.getItem('shinigami_my_evaporate') === 'true';
    } catch {
      return false;
    }
  });
  const [evaporateTargets, setEvaporateTargets] = useState<Record<string, boolean>>({});
  const [evaporationStage, setEvaporationStage] = useState<'none' | 'dissolving' | 'void'>(() => {
    if (typeof window === 'undefined') return 'none';
    try {
      return localStorage.getItem('shinigami_my_evaporate') === 'true' ? 'void' : 'none';
    } catch {
      return 'none';
    }
  });
  const [myCursedSpoof, setMyCursedSpoof] = useState<CursedSpoofState | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      const saved = localStorage.getItem('shinigami_my_cursed_spoof');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // 2-WAY DIRECT SHINIGAMI CHAT (Boss ikA <-> Student)
  const [directChatMessages, setDirectChatMessages] = useState<DirectChatMessage[]>([]);
  const [selectedDirectTarget, setSelectedDirectTarget] = useState<string>('');
  const [selectedDirectName, setSelectedDirectName] = useState<string>('');
  const [directChatInput, setDirectChatInput] = useState<string>('');
  const [studentReplyInput, setStudentReplyInput] = useState<string>('');
  const [isStudentWhisperBoxOpen, setIsStudentWhisperBoxOpen] = useState<boolean>(true);

  const [showSakuraPetals, setShowSakuraPetals] = useState<boolean>(true);

  // COMBINED SAFE BUNK & SGPA PREDICTOR STATES
  const [totalClasses, setTotalClasses] = useState<number>(40);
  const [attendedClasses, setAttendedClasses] = useState<number>(32);
  const [mt1Score, setMt1Score] = useState<number>(12);
  const [mt2Score, setMt2Score] = useState<number>(12);
  const [taScore, setTaScore] = useState<number>(25);
  const [endSemScore, setEndSemScore] = useState<number>(30);

  // NUISANCE CERTIFICATE UNLOCK STATE (Starts locked on EVERY visit)
  const [isNuisanceUnlocked, setIsNuisanceUnlocked] = useState<boolean>(false);
  const [flyingCertificateProfile, setFlyingCertificateProfile] = useState<NuisanceProfile | null>(null);
  const [isFlyingCertVisible, setIsFlyingCertVisible] = useState<boolean>(false);

  const unlockNuisanceCertificate = useCallback(() => {
    setIsNuisanceUnlocked(true);
  }, []);

  // Faculty Photo Toggle States
  const [prernaPhotoTab, setPrernaPhotoTab] = useState<'profile' | 'radiant'>('profile');
  const [divyanshiPhotoTab, setDivyanshiPhotoTab] = useState<'profile' | 'desk'>('profile');
  const [vimalPhotoTab, setVimalPhotoTab] = useState<'formal' | 'chill'>('formal');
  const [shailjaPhotoTab, setShailjaPhotoTab] = useState<'campus' | 'aesthetic'>('campus');

  const [academicPulse, setAcademicPulse] = useState<LiveAcademicPulse>(INITIAL_ACADEMIC_PULSE);
  const [rollerState, setRollerState] = useState<{ idx: number; cycle: number }>({ idx: 0, cycle: 0 });
  const rollerIndex = rollerState.idx;
  const [isRollerHovered, setIsRollerHovered] = useState(false);
  const [isRollerButtonPaused, setIsRollerButtonPaused] = useState(false);
  const rollerResumeTimerRef = useRef<number | null>(null);
  const isRollerPaused = isRollerHovered || isRollerButtonPaused;

  const [currentClassInfo, setCurrentClassInfo] = useState<{ status: string; text: string; room: string }>({
    status: 'Live',
    text: 'Loading schedule...',
    room: '',
  });
  const [whisperIndex, setWhisperIndex] = useState(0);

  // PWA INSTALL APP BANNER & ADD TO HOME SCREEN STATE
  const [deferredInstallPrompt, setDeferredInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isStandaloneApp, setIsStandaloneApp] = useState<boolean>(false);
  const [isIosDevice, setIsIosDevice] = useState<boolean>(false);
  const [installBannerDismissed, setInstallBannerDismissed] = useState<boolean>(false);
  const [showInstallHelpSheet, setShowInstallHelpSheet] = useState<boolean>(false);

  // GLOBAL ON-SITE SONG PLAYER STATE (PLAYS PEAK ~2:11 DROP & FULL TRACKS ACROSS PORTAL VIEWS)
  const songAudioRef = useRef<HTMLAudioElement | null>(null);
  const ytContainerRef = useRef<HTMLDivElement | null>(null);
  const ytPlayerRef = useRef<{
    loadVideoById?: (opts: { videoId: string; startSeconds?: number; endSeconds?: number }) => void;
    playVideo?: () => void;
    pauseVideo?: () => void;
    seekTo?: (sec: number, allowSeekAhead?: boolean) => void;
    getCurrentTime?: () => number;
    getDuration?: () => number;
    setVolume?: (v: number) => void;
    destroy?: () => void;
  } | null>(null);
  const activeEngineRef = useRef<'html5' | 'youtube'>('html5');
  const songQueueRef = useRef<QueueSong[]>([]);
  const queueLockedRef = useRef<boolean>(false);
  const queueLabelRef = useRef<string>('');
  const [playingQueue, setPlayingQueue] = useState<QueueSong[]>([]);
  const [upNextQueue, setUpNextQueue] = useState<QueueSong[]>([]);
  const upNextQueueRef = useRef<QueueSong[]>([]);
  const [loopMode, setLoopMode] = useState<LoopMode>('off');
  const loopModeRef = useRef<LoopMode>('off');
  const [isShuffleOn, setIsShuffleOn] = useState<boolean>(false);
  const isShuffleOnRef = useRef<boolean>(false);
  const [sleepEndMs, setSleepEndMs] = useState<number | null>(null);
  const [sleepRemainingLabel, setSleepRemainingLabel] = useState<string | null>(null);
  const [isMiniQueueOpen, setIsMiniQueueOpen] = useState<boolean>(false);
  const [musicActionToast, setMusicActionToast] = useState<string>('');
  const musicToastTimerRef = useRef<number | null>(null);
  const [musicSpotlightOpen, setMusicSpotlightOpen] = useState<boolean>(false);
  const [musicSpotlightStep, setMusicSpotlightStep] = useState<number>(0);
  const [musicSpotlightSongTitle, setMusicSpotlightSongTitle] = useState<string>('');
  const musicTutorialTimerRef = useRef<number | null>(null);
  const [userPlaylists, setUserPlaylists] = useState<UserPersonalPlaylist[]>([
    { id: 'pl-default', name: 'My Playlist', songs: [] },
  ]);
  const [likedSongs, setLikedSongs] = useState<QueueSong[]>([]);
  const [tasteProfile, setTasteProfile] = useState<MusicTasteProfile>(EMPTY_TASTE_PROFILE);
  const [inAppViewerDoc, setInAppViewerDoc] = useState<InAppDocumentPayload | null>(null);
  const [assignmentDonePrompt, setAssignmentDonePrompt] = useState<{ id: string; title: string; dueDate?: string } | null>(null);
  const [dueSoonReminder, setDueSoonReminder] = useState<{ id: string; title: string; chipText: string; isDueToday: boolean } | null>(null);
  const [campusHolidays, setCampusHolidays] = useState<string[]>([]);
  const [offlineCachedSongIds, setOfflineCachedSongIds] = useState<Set<string>>(() => getOfflineCachedSongIds());
  const [offlineSyncStatus, setOfflineSyncStatus] = useState<string>('');
  const [revisedPapersMap, setRevisedPapersMap] = useState<Record<string, boolean>>({});
  const bunkSgpaLoadedRef = useRef<boolean>(false);
  const isSyncingOfflineRef = useRef<boolean>(false);
  const loadedPlaylistKeyRef = useRef<string>('');
  const prefsTimestampsRef = useRef<StudentPrefsTimestamps>({
    playlists: 0,
    liked: 0,
    taste: 0,
    settings: 0,
    papers: 0,
    bunk: 0,
    theme: 0,
    chat: 0,
  });
  const deletedPlaylistIdsRef = useRef<string[]>([]);
  const isApplyingRemotePrefsRef = useRef<boolean>(false);
  const prefsLoadedAdmRef = useRef<string>('');
  const lastCloudPrefsHashRef = useRef<string>('');
  const lastCloudPrefsFetchAtRef = useRef<number>(0);
  const prefsSyncTimerRef = useRef<number | null>(null);
  const latestPrefsSnapshotRef = useRef<StudentSyncedPrefs>(createEmptyStudentPrefs());
  const schedulePrefsCloudSyncRef = useRef<
    (domain?: keyof StudentPrefsTimestamps, override?: Partial<StudentSyncedPrefs>) => void
  >(() => {});
  const listenedTasteRecordedRef = useRef<Set<string>>(new Set());
  const warmedUploadUrlsRef = useRef<Set<string>>(new Set());
  const lastSyncSigRef = useRef<string>('');
  const liveActivityRef = useRef<{
    feature: string;
    what: string;
    playingSong: string;
    trail: RadarTrailItem[];
    actionsCount: number;
    lastFlushAt: number;
  }>({
    feature: 'Portal Home',
    what: 'Opened Overview',
    playingSong: '',
    trail: [],
    actionsCount: 0,
    lastFlushAt: 0,
  });
  const liveFlushTimerRef = useRef<number | null>(null);
  const currentUserRef = useRef<StudentUser | null>(null);
  const isBossRef = useRef<boolean>(false);
  const sessionAttachmentsRef = useRef<Record<string, ChatDraftAttachment>>({});
  const hasBossLearnedRef = useRef<boolean>(false);
  const knownLearnedCountRef = useRef<number>(0);
  const pendingSeekSecRef = useRef<number | null>(null);
  const peakWindowEndRef = useRef<number | null>(null);
  const peakAutoAdvancedRef = useRef<boolean>(false);
  const playPeakModeRef = useRef<boolean>(false);
  const [playingTrack, setPlayingTrack] = useState<PlayingTrackInfo | null>(null);
  const playingTrackRef = useRef<PlayingTrackInfo | null>(null);
  const [playPeakMode, setPlayPeakMode] = useState<boolean>(false);
  const [showAllHubModules, setShowAllHubModules] = useState<boolean>(false);
  const [showWebsiteAudioPrompt, setShowWebsiteAudioPrompt] = useState<boolean>(false);
  const pendingAudioPromptAfterAgrimaRef = useRef<boolean>(false);
  const bgmAutoActiveRef = useRef<boolean>(false);
  const userMutedBgmRef = useRef<boolean>(false);
  const bgmResumeTimerRef = useRef<number | null>(null);
  const [isTrackPlaying, setIsTrackPlaying] = useState<boolean>(false);
  const [isTrackLoading, setIsTrackLoading] = useState<boolean>(false);
  const [trackError, setTrackError] = useState<string>('');
  const [trackCurrentTime, setTrackCurrentTime] = useState<number>(0);
  const [trackDuration, setTrackDuration] = useState<number>(220);
  const [trackVolume, setTrackVolume] = useState<number>(0.85);
  const [bossIntroTime, setBossIntroTime] = useState(0);
  const [showAgrimaPixelReveal, setShowAgrimaPixelReveal] = useState<boolean>(false);
  const [showWebsiteShowcaseAd, setShowWebsiteShowcaseAd] = useState<boolean>(false);
  const [agrimaHeartEnabled, setAgrimaHeartEnabled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    try {
      return localStorage.getItem('ika_agrima_heart_v1') !== 'false';
    } catch {
      return true;
    }
  });
  const agrimaHeartLockUntilRef = useRef<number>(0);
  const [overviewScatterOrigin, setOverviewScatterOrigin] = useState<{ x: number; y: number } | null>(null);
  const lastHomeTapRef = useRef<{ time: number; x: number; y: number }>({ time: 0, x: 0, y: 0 });
  const scatterTimerRef = useRef<number | null>(null);
  const [isWhiteFlashing, setIsWhiteFlashing] = useState<boolean>(false);
  const [isMusicPlaying, setIsMusicPlaying] = useState<boolean>(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [userThemeMode, setUserThemeMode] = useState<'auto' | SkyThemeVariant>(() => {
    if (typeof window === 'undefined') return 'auto';
    try {
      const saved = localStorage.getItem('ika_portal_theme_v1');
      if (
        saved === 'sakura_pink' ||
        saved === 'death_note' ||
        saved === 'l_sapphire' ||
        saved === 'kira_gold' ||
        saved === 'neon_emerald' ||
        saved === 'auto'
      ) {
        return saved;
      }
    } catch {}
    return 'auto';
  });

  const jokeCursorRef = useRef<number>(0);
  const usedSuggestionsRef = useRef<string[]>([]);
  const autoTypedSessionsRef = useRef<Set<string>>(new Set());
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const studentChatContainerRef = useRef<HTMLDivElement>(null);
  const bossChatContainerRef = useRef<HTMLDivElement>(null);
  const latestInputRef = useRef<string>('');
  const lastSuggestionClickedRef = useRef<string>('');
  const lastStingerTimestampRef = useRef<number>(0);
  const lastStingerIdRef = useRef<number>(
    typeof window !== 'undefined' ? Number(localStorage.getItem('ika_seen_stinger_id_v1') || 0) : 0
  );
  const lastForcedCommandIdRef = useRef<string>(
    typeof window !== 'undefined' ? localStorage.getItem('ika_seen_forced_cmd_v1') || '' : ''
  );
  const lastForcedSongIdRef = useRef<number>(
    typeof window !== 'undefined' ? Number(localStorage.getItem('ika_seen_song_cmd_id_v1') || 0) : 0
  );
  const pendingAutoplaySongCmdRef = useRef<RemoteSongCommandPayload | null>(null);
  const remoteSongExecutorRef = useRef<((cmd: RemoteSongCommandPayload) => Promise<void>) | null>(null);
  const [isSpotlightOpen, setIsSpotlightOpen] = useState(false);
  const [auraPulseKey, setAuraPulseKey] = useState<number>(0);
  const [mobilePlaceholderIdx, setMobilePlaceholderIdx] = useState<number>(0);

  const mobileHeroPlaceholders = useMemo(
    () => [
      'Ask anything...',
      'Solve my PYQ paper...',
      'Safe bunk calculator?',
      "Today's next lecture?",
      'Explain in Hinglish...',
    ],
    []
  );

  useEffect(() => {
    if (currentWindow !== 'home' || input.trim().length > 0) return;
    const t = window.setInterval(() => {
      setMobilePlaceholderIdx((prev) => (prev + 1) % mobileHeroPlaceholders.length);
    }, 3400);
    return () => window.clearInterval(t);
  }, [currentWindow, input, mobileHeroPlaceholders.length]);

  useEffect(() => {
    const onKeyShortcut = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSpotlightOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyShortcut);
    return () => window.removeEventListener('keydown', onKeyShortcut);
  }, []);

  useEffect(() => {
    if (typeof navigator === 'undefined') return;
    const navAny = navigator as unknown as {
      userAgentData?: { getHighEntropyValues?: (hints: string[]) => Promise<{ model?: string }> };
    };
    navAny.userAgentData
      ?.getHighEntropyValues?.(['model'])
      .then((vals) => {
        const model = String(vals?.model || '').trim();
        if (model && model.toUpperCase() !== 'K') {
          try {
            localStorage.setItem('ika_device_model_hint_v1', model);
          } catch {}
        }
      })
      .catch(() => {});
  }, []);
  const horrorTimersRef = useRef<number[]>([]);
  const activeChatReqSeqRef = useRef<number>(0);
  const exitingIntroRef = useRef<boolean>(false);
  const lastSeenBroadcastTextRef = useRef<string>(
    typeof window !== 'undefined' ? (localStorage.getItem(BOSS_BROADCAST_KEY) || '').trim() : ''
  );
  const lastSeenBroadcastIdRef = useRef<number>(
    typeof window !== 'undefined' ? Number(localStorage.getItem('ika_seen_broadcast_id_v1') || 0) : 0
  );
  const pendingPostIntroBroadcastRef = useRef<string>('');
  const streamIntervalRef = useRef<number | null>(null);
  const keystrokeDebounceRef = useRef<number | null>(null);
  const chatFileInputRef = useRef<HTMLInputElement>(null);
  const chatCameraInputRef = useRef<HTMLInputElement>(null);
  const [chatAttachment, setChatAttachment] = useState<ChatDraftAttachment | null>(null);
  const [isPreparingAttachment, setIsPreparingAttachment] = useState(false);

  // DEVICE PUSH NOTIFICATION STATES (Permission requested automatically on Login click!)
  const [pushSubscriberCount, setPushSubscriberCount] = useState<number>(0);
  const [pushConfigured, setPushConfigured] = useState<boolean | null>(null);
  const [laptopBgMode, setLaptopBgMode] = useState<'sky' | 'aurora'>('sky');

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('ika_laptop_bg_mode_v1');
      if (saved === 'aurora' || saved === 'sky') setLaptopBgMode(saved);
    } catch {}
  }, []);

  const toggleLaptopBgMode = useCallback(() => {
    setLaptopBgMode((prev) => {
      const next = prev === 'sky' ? 'aurora' : 'sky';
      try {
        window.localStorage.setItem('ika_laptop_bg_mode_v1', next);
      } catch {}
      return next;
    });
  }, []);
  const [broadcastDeliveryNote, setBroadcastDeliveryNote] = useState<string>('');

  // REAL-TIME 3D SKY & SUN/MOON ATMOSPHERE CONTROLS (LAPTOP/PC DESKTOP ONLY)
  const isDesktopSky = useIsDesktopSkyScreen();
  const [skyHourOverride, setSkyHourOverride] = useState<number | null>(null);
  const [isSkyControlsOpen, setIsSkyControlsOpen] = useState<boolean>(false);
  const [isPureCinemaMode, setIsPureCinemaMode] = useState<boolean>(false);
  const [skyClockNowMs, setSkyClockNowMs] = useState<number | null>(null);

  useEffect(() => {
    const initTimer = window.setTimeout(() => {
      setSkyClockNowMs(Date.now());
    }, 0);
    const timer = window.setInterval(() => {
      setSkyClockNowMs(Date.now());
    }, 15000);
    return () => {
      window.clearTimeout(initTimer);
      window.clearInterval(timer);
    };
  }, []);

  const liveSkyInfo: CelestialTimeInfo = useMemo(() => {
    if (skyClockNowMs === null && skyHourOverride === null) {
      return {
        hours: 0,
        formattedTime: 'Live',
        phaseLabel: 'Real-Time Sky',
        phaseIcon: '🌌',
        moonPhaseName: 'Lunar Cycle',
        moonIlluminationPct: 100,
        isDay: false,
        isLive: true,
      };
    }
    return getCelestialTimeInfo(
      skyHourOverride,
      skyClockNowMs !== null ? new Date(skyClockNowMs) : new Date()
    );
  }, [skyHourOverride, skyClockNowMs]);

  const activeSession = sessions.find((s) => s.id === activeSessionId) || sessions[0];

  const isBoss = useMemo(() => {
    if (!currentUser?.email) return false;
    return currentUser.email.toLowerCase().trim().startsWith('1402akshit');
  }, [currentUser]);

  const isAgrimaUser = useMemo(() => {
    if (!currentUser) return false;
    const adm = (currentUser.admissionNo || '').toUpperCase().trim();
    const nameUpper = (currentUser.name || '').toUpperCase().trim().replace(/\s+/g, ' ');
    const emailLower = (currentUser.email || '').toLowerCase().trim();
    // Heart & special crowned constellation are strictly reserved for Agrima Gupta (2026B01010219) and no one else
    return (
      adm === '2026B01010219' ||
      emailLower.includes('26b01010219') ||
      (currentUser.gender === 'F' && /\bAGRIMA\b/.test(nameUpper) && /\bGUPTA\b/.test(nameUpper))
    );
  }, [currentUser]);

  const activePortalTheme: SkyThemeVariant = useMemo(() => {
    if (userThemeMode !== 'auto') return userThemeMode;
    if (isBoss) return 'death_note';
    if (currentUser?.gender === 'F') return 'sakura_pink';
    return 'l_sapphire';
  }, [userThemeMode, isBoss, currentUser?.gender]);

  const selectPortalTheme = useCallback((mode: 'auto' | SkyThemeVariant) => {
    setUserThemeMode(mode);
    setAuraPulseKey((prev) => prev + 1);
    try {
      localStorage.setItem('ika_portal_theme_v1', mode);
    } catch {}
    schedulePrefsCloudSyncRef.current('theme', { userThemeMode: mode });
  }, []);

  const cyclePortalTheme = useCallback(() => {
    const order: SkyThemeVariant[] = ['death_note', 'sakura_pink', 'l_sapphire', 'kira_gold', 'neon_emerald'];
    const idx = order.indexOf(activePortalTheme);
    const next = order[(idx + 1) % order.length];
    selectPortalTheme(next);
  }, [activePortalTheme, selectPortalTheme]);

  const isNormalAkshit = useMemo(() => {
    return !isBoss && currentUser?.admissionNo === '2026B01010274';
  }, [currentUser, isBoss]);

  // 3.0s IN-CHAT AUTOMATIC NUISANCE RADAR, FLYING ROLLING CERTIFICATE & UNLOCK
  useEffect(() => {
    if (isNuisanceUnlocked) return;
    if (currentWindow !== 'chat') return;

    const timer = setTimeout(() => {
      const isFem = currentUser?.gender === 'F';
      const pool = isFem ? FEMALE_ARCHETYPES : MALE_ARCHETYPES;
      const lastSugg = (lastSuggestionClickedRef.current || '').toLowerCase();
      const recentChatText = (activeSession?.messages || [])
        .slice(-4)
        .map((m) => m.content.toLowerCase())
        .join(' ');
      const combined = `${lastSugg} ${recentChatText}`;

      let chosenProfile: NuisanceProfile = isFem ? pool.crush_girl : pool.laundiya_baaz;

      if (
        combined.includes('crush') ||
        combined.includes('shayari') ||
        combined.includes('propose') ||
        combined.includes('dil') ||
        combined.includes('pyaar')
      ) {
        chosenProfile = isFem ? pool.crush_girl : pool.laundiya_baaz;
      } else if (
        combined.includes('proxy') ||
        combined.includes('attendance') ||
        combined.includes('bunk') ||
        combined.includes('ninja') ||
        combined.includes('safe bunk')
      ) {
        chosenProfile = isFem ? pool.sprint_princess : pool.proxy_mafia;
      } else if (
        combined.includes('c++') ||
        combined.includes('code') ||
        combined.includes('assignment') ||
        combined.includes('programming')
      ) {
        chosenProfile = isFem ? pool.silent_topper : pool.copy_paste_engineer;
      } else if (
        combined.includes('canteen') ||
        combined.includes('maggi') ||
        combined.includes('samosa') ||
        combined.includes('chai') ||
        combined.includes('coffee')
      ) {
        chosenProfile = isFem ? pool.coffee_snob : (pool.maggi_philosopher || pool.canteen_bhukkad);
      } else if (
        combined.includes('exam') ||
        combined.includes('mt2') ||
        combined.includes('paper') ||
        combined.includes('one shot')
      ) {
        chosenProfile = isFem ? pool.one_shot_empress : pool.exam_clutch_god;
      } else if (
        combined.includes('bike') ||
        combined.includes('speed') ||
        combined.includes('ninja h2r') ||
        combined.includes('hayabusa')
      ) {
        chosenProfile = isFem ? pool.soft_rebel : pool.speed_demon;
      } else {
        const poolKeys = Object.keys(pool);
        const randomKey = poolKeys[Math.floor(Math.random() * poolKeys.length)];
        chosenProfile = pool[randomKey] || chosenProfile;
      }

      setFlyingCertificateProfile(chosenProfile);
      setIsFlyingCertVisible(false);
      setIsNuisanceUnlocked(true);

      // Play celebratory fanfare sound
      try {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          [523, 659, 784, 1046].forEach((freq, idx) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.12);
            gain.gain.setValueAtTime(0.08, ctx.currentTime + idx * 0.12);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.12 + 0.35);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(ctx.currentTime + idx * 0.12);
            osc.stop(ctx.currentTime + idx * 0.12 + 0.35);
          });
        }
      } catch {}

      const unlockMsg: Message = {
        role: 'assistant',
        content: `🎰 *AI NUISANCE RADAR COMPLETED! [DEGREE CONFERRED]* 📜💀\n\nAbhi tumne ikA ke saath 3s chat complete kar liya hai! Tumhari chat/suggestion history aur gender (${isFem ? 'Female 🌸' : 'Male 👑'}) ke aadhar par Supreme Boss ikA ne tumhara **Official Degree of Nuisance** confer kar diya hai!\n\n🎖️ *Conferred Degree Category:* **${chosenProfile.categoryLabel}**\n\n👇 *Tumhara Official Nuisance Certificate chat me roll hoke unlock ho chuka hai:*\n\n[OPEN_CERTIFICATE|📜 My Nuisance Degree|${chosenProfile.archetypeId}]`,
      };

      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);

      setSessions((prev) =>
        prev.map((s) => {
          if (s.id === (activeSessionId || (prev[0] ? prev[0].id : ''))) {
            const alreadyPosted = s.messages.some((m) => m.content.includes('[OPEN_CERTIFICATE|'));
            if (!alreadyPosted) {
              return { ...s, messages: [...s.messages, unlockMsg] };
            }
          }
          return s;
        })
      );
    }, 3000);

    return () => clearTimeout(timer);
  }, [currentWindow, isNuisanceUnlocked, currentUser, activeSessionId]);

  // SECTION CSE-2 / CSE-8 / CSE-12 DETECTION & BOSS OVERRIDE
  const [bossSectionOverride, setBossSectionOverride] = useState<'CSE-2' | 'CSE-8' | 'CSE-12'>('CSE-2');
  // Shinigami Universal Tile Uploads State & Handlers
  const [tileUploads, setTileUploads] = useState<TileUploadItem[]>([]);
  const allDisplayUploads = useMemo(() => mergeWithCollegeLibrary(tileUploads), [tileUploads]);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState<boolean>(false);
  const [activeUploadTileId, setActiveUploadTileId] = useState<string>('home');
  const [showHomeFilesDropdown, setShowHomeFilesDropdown] = useState<boolean>(false);
  const [highlightedUploadId, setHighlightedUploadId] = useState<string | null>(null);
  const highlightUploadTimerRef = useRef<number | null>(null);
  const highlightScrollTimersRef = useRef<number[]>([]);
  const pendingDeepLinkRef = useRef<{ open?: string; fileId?: string; term?: string; openPaper?: string; paperTitle?: string } | null>(null);
  const homeInputRef = useRef<HTMLInputElement | null>(null);
  const footerInputRef = useRef<HTMLInputElement | null>(null);
  const [geminiStatus, setGeminiStatus] = useState<{
    configured: boolean;
    learnedCount: number;
    model?: string;
    lastError?: string;
  }>({ configured: false, learnedCount: 0 });
  const [learnedEntries, setLearnedEntries] = useState<
    Array<{ id: string; sourceType: string; title: string; fact: string; category: string; updatedAt: string }>
  >([]);
  const [isDeepLearning, setIsDeepLearning] = useState<boolean>(false);
  const [teachFactTitle, setTeachFactTitle] = useState<string>('');
  const [teachFactBody, setTeachFactBody] = useState<string>('');
  const [teachFeedback, setTeachFeedback] = useState<string>('');
  const [isServerUploadPersistent, setIsServerUploadPersistent] = useState<boolean>(true);
  const [activeStorageProvider, setActiveStorageProvider] = useState<string>('local-disk');
  const tileUploadRevRef = useRef<number>(0);
  const tileUploadsRef = useRef<TileUploadItem[]>([]);

  useEffect(() => {
    tileUploadsRef.current = tileUploads;
  }, [tileUploads]);

  const getLocalDeletedUploadIds = useCallback((): Set<string> => {
    try {
      const raw = localStorage.getItem('ika_deleted_upload_ids_v1');
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) return new Set(arr.filter((x) => typeof x === 'string'));
      }
    } catch {}
    return new Set();
  }, []);

  const addLocalDeletedUploadIds = useCallback(
    (ids: string[]) => {
      if (ids.length === 0) return;
      try {
        const next = getLocalDeletedUploadIds();
        ids.forEach((id) => next.add(id));
        localStorage.setItem('ika_deleted_upload_ids_v1', JSON.stringify(Array.from(next).slice(-200)));
      } catch {}
    },
    [getLocalDeletedUploadIds]
  );

  const persistCompactUploadsToStorage = useCallback((items: TileUploadItem[]) => {
    try {
      const compact = items.map((u) =>
        u.dataUrl && u.dataUrl.length > 150000
          ? { ...u, dataUrl: undefined, fileUrl: `/api/upload?fileId=${encodeURIComponent(u.id)}` }
          : u
      );
      localStorage.setItem('shinigami_tile_uploads', JSON.stringify(compact));
    } catch {}
  }, []);

  const broadcastUploadsChanged = useCallback(() => {
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        const bc = new BroadcastChannel('shinigami_matrix_bus');
        bc.postMessage({ type: 'UPLOADS_CHANGED', target: 'ALL', ts: Date.now() });
        bc.close();
      }
    } catch {}
    try {
      localStorage.setItem('ika_uploads_bus_v1', String(Date.now()));
    } catch {}
  }, []);

  const syncUploadsFromServer = useCallback(
    async (forceFull = false) => {
      if (typeof navigator !== 'undefined' && !navigator.onLine) return;
      try {
        if (!forceFull && tileUploadRevRef.current > 0) {
          const metaRes = await fetch('/api/upload?meta=1', { cache: 'no-store' });
          if (metaRes.ok) {
            const meta = (await metaRes.json()) as {
              revision?: number;
              count?: number;
              topId?: string | null;
              persistentStorage?: boolean;
              storageProvider?: string;
            };
            if (typeof meta.persistentStorage === 'boolean') {
              setIsServerUploadPersistent(meta.persistentStorage);
            }
            if (typeof meta.storageProvider === 'string') {
              setActiveStorageProvider(meta.storageProvider);
            }
            const topMatches = !meta.topId || tileUploadsRef.current[0]?.id === meta.topId;
            if (
              typeof meta.revision === 'number' &&
              meta.revision === tileUploadRevRef.current &&
              typeof meta.count === 'number' &&
              meta.count === tileUploadsRef.current.length &&
              topMatches
            ) {
              return;
            }
          }
        }
        const reqUrl =
          tileUploadRevRef.current > 0 && tileUploadsRef.current.length > 0
            ? `/api/upload?sinceRev=${tileUploadRevRef.current}`
            : '/api/upload';
        const res = await fetch(reqUrl, { cache: 'no-store' });
        const data = (await res.json()) as {
          unchanged?: boolean;
          uploads?: TileUploadItem[];
          revision?: number;
          persistentStorage?: boolean;
          storageProvider?: string;
        };
        if (res.ok && data.unchanged) {
          if (typeof data.persistentStorage === 'boolean') {
            setIsServerUploadPersistent(data.persistentStorage);
          }
          if (typeof data.storageProvider === 'string') {
            setActiveStorageProvider(data.storageProvider);
          }
          return;
        }
        if (res.ok && Array.isArray(data.uploads)) {
          const isPersistent = data.persistentStorage !== false;
          setIsServerUploadPersistent(isPersistent);
          if (typeof data.storageProvider === 'string') {
            setActiveStorageProvider(data.storageProvider);
          }
          if (typeof data.revision === 'number') {
            tileUploadRevRef.current = data.revision;
            try {
              localStorage.setItem('ika_uploads_rev_v1', String(tileUploadRevRef.current));
            } catch {}
          }
          const deletedSet = getLocalDeletedUploadIds();

          if (isPersistent) {
            const cleaned = data.uploads
              .filter((u) => u?.id && !deletedSet.has(u.id))
              .sort((a, b) => (b.uploadedAtMs || 0) - (a.uploadedAtMs || 0));
            setTileUploads(cleaned);
            await replaceUploadsInDb(cleaned);
            persistCompactUploadsToStorage(cleaned);
          } else {
            // Ephemeral serverless fallback (e.g. Vercel without KV): NEVER wipe local/IndexedDB uploads on poll or cold instance!
            const dbExisting = await getAllUploadsFromDb().catch(() => []);
            const mergedMap = new Map<string, TileUploadItem>();
            [...data.uploads, ...dbExisting, ...tileUploadsRef.current].forEach((u) => {
              if (u?.id && !deletedSet.has(u.id)) mergedMap.set(u.id, u);
            });
            const merged = Array.from(mergedMap.values()).sort(
              (a, b) => (b.uploadedAtMs || 0) - (a.uploadedAtMs || 0)
            );
            setTileUploads(merged);
            await saveUploadsToDb(merged);
            persistCompactUploadsToStorage(merged);
          }
        }
      } catch {}
    },
    [getLocalDeletedUploadIds, persistCompactUploadsToStorage]
  );

  useEffect(() => {
    const bootUploads = async () => {
      try {
        // One-time cleanup of stale legacy home/all files cached on earlier sessions
        if (!localStorage.getItem('ika_clear_first_screen_epoch_v3')) {
          localStorage.setItem('ika_clear_first_screen_epoch_v3', '1');
          await purgeTileUploadsFromDb(['home', 'all']);
          try {
            const raw = localStorage.getItem('shinigami_tile_uploads');
            if (raw) {
              const parsed = JSON.parse(raw);
              if (Array.isArray(parsed)) {
                const kept = parsed.filter((u: TileUploadItem) => u.tile !== 'home' && u.tile !== 'all');
                localStorage.setItem('shinigami_tile_uploads', JSON.stringify(kept));
              }
            }
          } catch {}
        }

        const deletedSet = getLocalDeletedUploadIds();
        let cached = await getAllUploadsFromDb();
        if (cached.length === 0) {
          const raw = localStorage.getItem('shinigami_tile_uploads');
          if (raw) {
            try {
              const localCached = JSON.parse(raw);
              if (Array.isArray(localCached) && localCached.length > 0) cached = localCached;
            } catch {}
          }
        }
        cached = cached.filter((u) => u?.id && !deletedSet.has(u.id));
        if (cached.length > 0) {
          setTileUploads(cached);
          try {
            const savedRev = Number(localStorage.getItem('ika_uploads_rev_v1') || '0');
            if (savedRev > 0) tileUploadRevRef.current = savedRev;
          } catch {}
        }
      } catch {}

      await syncUploadsFromServer(true);
    };

    void bootUploads();
    let lastVisibleSyncMs = Date.now();
    const pollId = window.setInterval(() => {
      if (!document.hidden && !isTrackPlaying) {
        lastVisibleSyncMs = Date.now();
        void syncUploadsFromServer(false);
      }
    }, 90000);
    const onVisible = () => {
      if (!document.hidden && Date.now() - lastVisibleSyncMs > 1200) {
        lastVisibleSyncMs = Date.now();
        void syncUploadsFromServer(false);
      }
    };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', onVisible);
    return () => {
      window.clearInterval(pollId);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', onVisible);
    };
  }, [getLocalDeletedUploadIds, syncUploadsFromServer]);

  const handleDeleteUpload = async (id: string) => {
    if (!isBoss) return;
    try {
      addLocalDeletedUploadIds([id]);
      setTileUploads((prev) => {
        const remaining = prev.filter((u) => u.id !== id);
        persistCompactUploadsToStorage(remaining);
        return remaining;
      });
      await deleteUploadFromDb(id);
      const res = await fetch(
        `/api/upload?id=${encodeURIComponent(id)}`,
        { method: 'DELETE' }
      );
      const data = (await res.json()) as {
        revision?: number;
        persistentStorage?: boolean;
        uploads?: TileUploadItem[];
      };
      if (res.ok && Array.isArray(data.uploads)) {
        if (typeof data.revision === 'number') tileUploadRevRef.current = data.revision;
        if (typeof data.persistentStorage === 'boolean') setIsServerUploadPersistent(data.persistentStorage);
        if (data.persistentStorage !== false) {
          setTileUploads(data.uploads);
          await replaceUploadsInDb(data.uploads);
          persistCompactUploadsToStorage(data.uploads);
        }
      }
      broadcastUploadsChanged();
    } catch {}
  };

  const handleClearHomeUploads = async () => {
    if (!isBoss) return;
    try {
      setShowHomeFilesDropdown(false);
      const homeIds = tileUploadsRef.current
        .filter((u) => u.tile === 'home' || u.tile === 'all')
        .map((u) => u.id);
      addLocalDeletedUploadIds(homeIds);
      await purgeTileUploadsFromDb(['home', 'all']);
      setTileUploads((prev) => {
        const remaining = prev.filter((u) => u.tile !== 'home' && u.tile !== 'all');
        persistCompactUploadsToStorage(remaining);
        return remaining;
      });
      const res = await fetch(
        `/api/upload?tile=home`,
        { method: 'DELETE' }
      );
      const data = (await res.json()) as {
        revision?: number;
        persistentStorage?: boolean;
        uploads?: TileUploadItem[];
      };
      if (res.ok && Array.isArray(data.uploads) && data.persistentStorage !== false) {
        if (typeof data.revision === 'number') tileUploadRevRef.current = data.revision;
        setTileUploads(data.uploads);
        await replaceUploadsInDb(data.uploads);
        persistCompactUploadsToStorage(data.uploads);
      }
      broadcastUploadsChanged();
    } catch {}
  };

  const handleUploadSuccess = async (
    newItem: TileUploadItem,
    allUploads: TileUploadItem[],
    meta?: { revision?: number; persistentStorage?: boolean; storageProvider?: string }
  ) => {
    if (typeof meta?.revision === 'number') {
      tileUploadRevRef.current = meta.revision;
      try {
        localStorage.setItem('ika_uploads_rev_v1', String(tileUploadRevRef.current));
      } catch {}
    }
    if (typeof meta?.persistentStorage === 'boolean') {
      setIsServerUploadPersistent(meta.persistentStorage);
    }
    if (typeof meta?.storageProvider === 'string') {
      setActiveStorageProvider(meta.storageProvider);
    }
    const deletedSet = getLocalDeletedUploadIds();
    if (newItem?.id) deletedSet.delete(newItem.id);

    const mergedMap = new Map<string, TileUploadItem>();
    [...allUploads, ...tileUploadsRef.current, ...(newItem ? [newItem] : [])].forEach((u) => {
      if (u?.id && !deletedSet.has(u.id)) mergedMap.set(u.id, u);
    });
    const combined = Array.from(mergedMap.values()).sort(
      (a, b) => (b.uploadedAtMs || 0) - (a.uploadedAtMs || 0)
    );
    setTileUploads(combined);
    await saveUploadsToDb(combined);
    persistCompactUploadsToStorage(combined);
    setRollerState({ idx: 0, cycle: 0 });
    if (rollerResumeTimerRef.current !== null) {
      window.clearTimeout(rollerResumeTimerRef.current);
      rollerResumeTimerRef.current = null;
    }
    setIsRollerHovered(false);
    setIsRollerButtonPaused(false);
    broadcastUploadsChanged();
  };

  const handleOpenUploadModal = (tileId: string) => {
    if (!isBoss) return;
    setActiveUploadTileId(tileId);
    setIsUploadModalOpen(true);
  };

  const studentSection = useMemo<'CSE-2' | 'CSE-8' | 'CSE-12'>(() => {
    if (currentUser?.section === 'CSE-8') return 'CSE-8';
    if (currentUser?.section === 'CSE-12') return 'CSE-12';
    if (currentUser?.admissionNo && CSE8_ROSTER[currentUser.admissionNo]) return 'CSE-8';
    if (currentUser?.admissionNo && CSE12_ROSTER[currentUser.admissionNo]) return 'CSE-12';
    return 'CSE-2';
  }, [currentUser]);

  const activeSection: 'CSE-2' | 'CSE-8' | 'CSE-12' = isBoss ? bossSectionOverride : studentSection;
  const isCSE8 = activeSection === 'CSE-8';
  const isCommonOtherCse = activeSection === 'CSE-12';



  // Unlock mobile audio on first interaction + register Service Worker for Device Notifications
  useEffect(() => {
    const handleFirstTouch = () => unlockMobileAudio();
    window.addEventListener('click', handleFirstTouch, { once: true });
    window.addEventListener('touchstart', handleFirstTouch, { once: true });

    void registerAnnouncementServiceWorker();

    return () => {
      window.removeEventListener('click', handleFirstTouch);
      window.removeEventListener('touchstart', handleFirstTouch);
      if (streamIntervalRef.current !== null) window.clearInterval(streamIntervalRef.current);
      if (keystrokeDebounceRef.current !== null) window.clearTimeout(keystrokeDebounceRef.current);
      if (scatterTimerRef.current !== null) window.clearTimeout(scatterTimerRef.current);
    };
  }, []);

  // Auto-sync device Web Push subscription whenever an authorized user session loads
  useEffect(() => {
    if (!currentUser) return;
    void syncExistingPushSubscription(currentUser);
  }, [currentUser]);

  const scrollChatToBottom = useCallback((container: HTMLDivElement | null) => {
    if (!container) return;
    setTimeout(() => {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: 'smooth',
      });
    }, 50);
  }, []);

  useEffect(() => {
    scrollChatToBottom(studentChatContainerRef.current);
    scrollChatToBottom(bossChatContainerRef.current);
  }, [directChatMessages.length, selectedDirectTarget, isStudentWhisperBoxOpen, scrollChatToBottom]);

  // Launch Flying Letter Assembly + Bell Sound + Device OS Notification for Sovereign Announcements
  const triggerFlyingAnnouncement = useCallback(
    (announcementText: string, options?: { notifyDevice?: boolean; broadcastId?: number }) => {
      const clean = announcementText.trim();
      if (!clean) return;
      playHorrorAudioStinger('bell');
      setActiveBroadcastOverlay(clean);
      if (options?.notifyDevice !== false) {
        void showDeviceAnnouncementNotification(clean, options?.broadcastId);
      }
      setTimeout(() => {
        setActiveBroadcastOverlay(null);
      }, 9500);
    },
    []
  );

  // Preload constellation squad photo once so single-click reveal starts instantaneously
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const img = new window.Image();
    img.src = '/squad-group.jpg';
  }, []);

  // Clean up active horror timers on unmount
  useEffect(() => {
    return () => {
      horrorTimersRef.current.forEach((id) => window.clearTimeout(id));
      horrorTimersRef.current = [];
    };
  }, []);

  // Trigger Full Horror Visual + Audio Sequence (21s Ryuk Laugh / 11s Death Bell / 20s Thunder Storm)
  const launchHorrorExperience = useCallback((stingerType: 'ryuk_laugh' | 'bell' | 'thunder') => {
    horrorTimersRef.current.forEach((id) => window.clearTimeout(id));
    horrorTimersRef.current = [];
    playHorrorAudioStinger(stingerType);
    setRyukDiffusing(false);
    setHorrorEventNonce((n) => n + 1);
    setActiveHorrorEvent(stingerType);

    if (stingerType === 'ryuk_laugh') {
      const t1 = window.setTimeout(() => setRyukDiffusing(true), 18000);
      const t2 = window.setTimeout(() => {
        setActiveHorrorEvent(null);
        setRyukDiffusing(false);
      }, 21000);
      horrorTimersRef.current.push(t1, t2);
    } else if (stingerType === 'bell') {
      const t1 = window.setTimeout(() => {
        setActiveHorrorEvent(null);
      }, 11000);
      horrorTimersRef.current.push(t1);
    } else if (stingerType === 'thunder') {
      const t1 = window.setTimeout(() => {
        setActiveHorrorEvent(null);
      }, 20000);
      horrorTimersRef.current.push(t1);
    }
  }, []);

  const triggerMovieWhiteFlash = useCallback(() => {
    setIsWhiteFlashing(true);
    const timeout = setTimeout(() => setIsWhiteFlashing(false), 850);
    return () => clearTimeout(timeout);
  }, []);

  const syncMarketplaceFromStorage = useCallback(() => {
    try {
      const savedMarket = localStorage.getItem(MARKETPLACE_STORAGE_KEY);
      if (savedMarket) {
        const parsedM: MarketplaceItem[] = JSON.parse(savedMarket);
        if (Array.isArray(parsedM)) {
          const cleaned = parsedM.filter((it) => it && !LEGACY_SEEDED_MARKET_IDS.has(it.id));
          setMarketplaceItems(cleaned);
          localStorage.setItem(MARKETPLACE_STORAGE_KEY, JSON.stringify(cleaned));
          return cleaned;
        }
      } else {
        localStorage.setItem(MARKETPLACE_STORAGE_KEY, JSON.stringify([]));
      }
    } catch {}
    setMarketplaceItems([]);
    return DEFAULT_MARKETPLACE;
  }, []);

  const syncBansAndBroadcast = useCallback(() => {
    try {
      const savedBans = localStorage.getItem(DEATHNOTE_BANS_KEY);
      if (savedBans) {
        const parsedB: BannedEntry[] = JSON.parse(savedBans);
        if (Array.isArray(parsedB)) setBannedList(parsedB);
      }
      const savedBroadcast = localStorage.getItem(BOSS_BROADCAST_KEY);
      if (savedBroadcast !== null) setSovereignBroadcast(savedBroadcast);
    } catch {}
  }, []);

  const broadcastLocalEffect = useCallback((payload: Record<string, any>) => {
    try {
      const eventObj = { ...payload, ts: Date.now() };
      localStorage.setItem(LIVE_EFFECTS_STORAGE_KEY, JSON.stringify(eventObj));
      if (typeof BroadcastChannel !== 'undefined') {
        const bc = new BroadcastChannel('shinigami_matrix_bus');
        bc.postMessage(eventObj);
        bc.close();
      }
    } catch {}
  }, []);

  // Listen for instant cross-tab Shinigami commands (including Flying Broadcasts)
  useEffect(() => {
    const handleIncomingEffect = (data: any) => {
      if (!data) return;
      if (data.type === 'BROADCAST_ANNOUNCEMENT' && data.text) {
        setSovereignBroadcast(data.text);
        lastSeenBroadcastTextRef.current = data.text;
        if (currentWindow === 'boss_intro') {
          pendingPostIntroBroadcastRef.current = data.text;
        } else {
          triggerFlyingAnnouncement(data.text);
        }
        return;
      }

      if (data.type === 'UPLOADS_CHANGED') {
        void syncUploadsFromServer(true);
        return;
      }

      if (data.type === 'FORCE_PLAY_SONG' && data.command && !isBoss) {
        const targetAdm = String(data.command.targetAdmissionNo || 'ALL').toUpperCase();
        const myAdm = (currentUser?.admissionNo || '').toUpperCase();
        if (targetAdm === 'ALL' || (myAdm && targetAdm === myAdm)) {
          void remoteSongExecutorRef.current?.(data.command as RemoteSongCommandPayload);
        }
        return;
      }

      if (data.type === 'DEATH_NOTE_BAN' && data.ban) {
        setBannedList((prev) => [data.ban, ...prev.filter((b) => b.target.toLowerCase() !== data.target.toLowerCase())]);
        return;
      }

      if (data.type === 'DEATH_NOTE_UNBAN' && data.target) {
        setBannedList((prev) => prev.filter((b) => b.target.toUpperCase().trim() !== data.target));
        return;
      }

      if (data.type === 'AGRIMA_HEART_TOGGLE' && typeof data.value === 'boolean') {
        setAgrimaHeartEnabled(data.value);
        try {
          localStorage.setItem('ika_agrima_heart_v1', String(data.value));
        } catch {}
        return;
      }

      if (isBoss) return;
      const myAdm = (currentUser?.admissionNo || '').toUpperCase().trim();
      const isTargeted = data.target === 'ALL' || (myAdm && data.target === myAdm);
      if (!isTargeted) return;

      if (data.type === 'STINGER' && data.sound) {
        if (Date.now() - lastStingerTimestampRef.current > 1500) {
          lastStingerTimestampRef.current = Date.now();
          launchHorrorExperience(data.sound);
        }
      } else if (data.type === 'GASLIGHT_500') {
        setMyGaslight500((prev) => {
          const next = typeof data.value === 'boolean' ? data.value : !prev;
          try {
            if (next) localStorage.setItem('shinigami_my_gaslight500', 'true');
            else {
              localStorage.removeItem('shinigami_my_gaslight500');
              localStorage.removeItem('shinigami_error500_stage');
            }
          } catch {}
          return next;
        });
      } else if (data.type === 'EVAPORATE') {
        setMyEvaporateCurse((prev) => {
          const next = typeof data.value === 'boolean' ? data.value : !prev;
          try {
            if (next) localStorage.setItem('shinigami_my_evaporate', 'true');
            else localStorage.removeItem('shinigami_my_evaporate');
          } catch {}
          return next;
        });
      } else if (data.type === 'PUPPET_MODE') {
        setPuppetTargets((prev) => ({
          ...prev,
          [data.target]: typeof data.value === 'boolean' ? data.value : !prev[data.target],
        }));
      } else if (data.type === 'FREEZE') {
        setIsRealmFrozenByBoss(!!data.value);
      } else if (data.type === 'BLOCK_ALL') {
        setBlockAllAtOnce(!!data.value);
      } else if (data.type === 'FORCE_INTRO') {
        exitingIntroRef.current = false;
        setShowAgrimaPixelReveal(false);
        setShowWebsiteAudioPrompt(false);
        setIsSidebarOpen(false);
        triggerMovieWhiteFlash();
        setBossIntroTime(0);
        setCurrentWindow('boss_intro');
        if (audioRef.current) {
          audioRef.current.currentTime = 0;
          audioRef.current.play().then(() => setIsMusicPlaying(true)).catch(() => {});
        }
      }
    };

    const onStorage = (e: StorageEvent) => {
      if (e.key === LIVE_EFFECTS_STORAGE_KEY && e.newValue) {
        try {
          handleIncomingEffect(JSON.parse(e.newValue));
        } catch {}
      } else if (e.key === 'ika_uploads_bus_v1') {
        void syncUploadsFromServer(true);
      }
    };
    window.addEventListener('storage', onStorage);

    let bc: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== 'undefined') {
      bc = new BroadcastChannel('shinigami_matrix_bus');
      bc.onmessage = (ev) => handleIncomingEffect(ev.data);
    }

    return () => {
      window.removeEventListener('storage', onStorage);
      if (bc) bc.close();
    };
  }, [currentUser, currentWindow, isBoss, launchHorrorExperience, syncUploadsFromServer, triggerFlyingAnnouncement, triggerMovieWhiteFlash]);

  const trackLiveActivity = useCallback(
    (feature: string, what: string, tileOverride?: string, flushNow = false) => {
      const tile = String(tileOverride || currentWindowRef.current || 'home').slice(0, 32);
      const cleanFeature = String(feature || 'Browsing').trim().slice(0, 48);
      const cleanWhat = String(what || '').trim().slice(0, 120);
      const state = liveActivityRef.current;
      const last = state.trail[state.trail.length - 1];
      const changed =
        !last || last.tile !== tile || last.feature !== cleanFeature || last.what !== cleanWhat;
      state.feature = cleanFeature;
      state.what = cleanWhat;
      if (changed) {
        state.trail = [
          ...state.trail.slice(-5),
          { at: Date.now(), tile, feature: cleanFeature, what: cleanWhat },
        ];
        state.actionsCount += 1;
      }

      const activeUser = currentUserRef.current;
      const isSilentInspect =
        typeof window !== 'undefined' && sessionStorage.getItem('ika_silent_session') === '1';
      if (typeof window !== 'undefined' && activeUser && !isSilentInspect) {
        try {
          const rawRadar = localStorage.getItem(LIVE_RADAR_STORAGE_KEY);
          const localRadarMap: Record<string, ActiveStudent> = rawRadar ? JSON.parse(rawRadar) : {};
          const uEmail = (activeUser.email || '').toLowerCase().trim();
          const uIsBoss = uEmail.startsWith('1402akshit');
          const devMeta = getClientDeviceRadarMeta();
          const uAdm = (activeUser.admissionNo || uEmail || activeUser.name).toUpperCase().trim();
          const uKey = uIsBoss ? 'BOSS_IKA_1402' : `${uAdm}::${devMeta.clientDeviceId}`;
          if (!uIsBoss && localRadarMap[uAdm]) {
            delete localRadarMap[uAdm];
          }
          localRadarMap[uKey] = {
            ...localRadarMap[uKey],
            presenceKey: uKey,
            deviceId: devMeta.clientDeviceId,
            deviceLabel: devMeta.deviceLabel,
            deviceNumber: devMeta.deviceNumber,
            totalDevices: devMeta.totalDevices,
            admissionNo: uIsBoss ? 'BOSS_IKA_1402' : uAdm,
            name: uIsBoss ? '👑 Boss ikA (You)' : activeUser.name,
            rollNo: activeUser.rollNo,
            group: activeUser.group || 'CSE-2',
            email: activeUser.email,
            currentWindow: tile,
            currentFeature: state.feature,
            currentDetail: state.what,
            playingSong: state.playingSong,
            recentTrail: state.trail,
            sessionActionsCount: state.actionsCount,
            lastQuery: localRadarMap[uKey]?.lastQuery || cleanWhat || 'Active on Portal',
            lastSuggestion: lastSuggestionClickedRef.current || localRadarMap[uKey]?.lastSuggestion || '',
            draftKeystrokes: latestInputRef.current,
            isOnline: true,
            lastSeen: Date.now(),
          };
          localStorage.setItem(LIVE_RADAR_STORAGE_KEY, JSON.stringify(localRadarMap));
        } catch {}
      }

      // Lightweight Upstash-KV presence flush (zero Vercel Blob puts): fast on explicit triggers (music/tile)
      if (
        (changed || flushNow) &&
        activeUser &&
        !isBossRef.current &&
        !isSilentInspect &&
        typeof document !== 'undefined' &&
        !document.hidden &&
        (typeof navigator === 'undefined' || navigator.onLine)
      ) {
        const nowTs = Date.now();
        const elapsed = nowTs - state.lastFlushAt;
        const cooldownMs = flushNow ? 3000 : 18000;
        const sendFlush = () => {
          liveFlushTimerRef.current = null;
          if (typeof document !== 'undefined' && document.hidden) return;
          const u = currentUserRef.current;
          if (!u) return;
          const devMeta = getClientDeviceRadarMeta();
          liveActivityRef.current.lastFlushAt = Date.now();
          fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              action: 'UPDATE_DRAFT_KEYSTROKES',
              user: u,
              clientDeviceId: devMeta.clientDeviceId,
              deviceLabel: devMeta.deviceLabel,
              deviceNumber: devMeta.deviceNumber,
              totalDevices: devMeta.totalDevices,
              currentWindow: currentWindowRef.current,
              currentFeature: liveActivityRef.current.feature,
              currentDetail: liveActivityRef.current.what,
              playingSong: liveActivityRef.current.playingSong,
              recentTrail: liveActivityRef.current.trail,
              sessionActionsCount: liveActivityRef.current.actionsCount,
              lastSuggestion: lastSuggestionClickedRef.current,
              draftKeystrokes: latestInputRef.current,
            }),
          }).catch(() => {});
        };
        if (elapsed >= cooldownMs) {
          if (liveFlushTimerRef.current !== null) {
            window.clearTimeout(liveFlushTimerRef.current);
            liveFlushTimerRef.current = null;
          }
          sendFlush();
        } else if (liveFlushTimerRef.current === null) {
          liveFlushTimerRef.current = window.setTimeout(sendFlush, Math.max(800, cooldownMs - elapsed));
        }
      }
    },
    []
  );

  // REAL-TIME AUTO-SYNC ENGINE
  const syncWithServer = useCallback(async (newItem?: MarketplaceItem) => {
    if (typeof navigator !== 'undefined' && !navigator.onLine && !newItem) return;
    try {
      let activeUser = currentUser;
      if (!activeUser && typeof window !== 'undefined') {
        const tabSaved = sessionStorage.getItem('campus_tab_user') || localStorage.getItem('campus_user');
        if (tabSaved) {
          try {
            activeUser = JSON.parse(tabSaved);
          } catch {}
        }
      }

      const isSilentInspect =
        typeof window !== 'undefined' && sessionStorage.getItem('ika_silent_session') === '1';

      let localRadarMap: Record<string, ActiveStudent> = {};
      if (typeof window !== 'undefined') {
        try {
          const rawRadar = localStorage.getItem(LIVE_RADAR_STORAGE_KEY);
          if (rawRadar) localRadarMap = JSON.parse(rawRadar);
        } catch {}

        if (activeUser && !isSilentInspect) {
          const uEmail = (activeUser.email || '').toLowerCase().trim();
          const uIsBoss = uEmail.startsWith('1402akshit');
          const devMeta = getClientDeviceRadarMeta();
          const uAdm = (activeUser.admissionNo || uEmail || activeUser.name).toUpperCase().trim();
          const uKey = uIsBoss ? 'BOSS_IKA_1402' : `${uAdm}::${devMeta.clientDeviceId}`;
          if (!uIsBoss && localRadarMap[uAdm]) {
            delete localRadarMap[uAdm];
          }
          localRadarMap[uKey] = {
            presenceKey: uKey,
            deviceId: devMeta.clientDeviceId,
            deviceLabel: devMeta.deviceLabel,
            deviceNumber: devMeta.deviceNumber,
            totalDevices: devMeta.totalDevices,
            admissionNo: uIsBoss ? 'BOSS_IKA_1402' : uAdm,
            name: uIsBoss ? '👑 Boss ikA (You)' : activeUser.name,
            rollNo: activeUser.rollNo,
            group: activeUser.group || 'CSE-2',
            email: activeUser.email,
            currentWindow,
            currentFeature: liveActivityRef.current.feature,
            currentDetail: liveActivityRef.current.what,
            playingSong: liveActivityRef.current.playingSong,
            recentTrail: liveActivityRef.current.trail,
            sessionActionsCount: liveActivityRef.current.actionsCount,
            lastQuery: localRadarMap[uKey]?.lastQuery || 'Active on Portal',
            lastSuggestion: lastSuggestionClickedRef.current || localRadarMap[uKey]?.lastSuggestion || '',
            draftKeystrokes: latestInputRef.current,
            isOnline: true,
            lastSeen: Date.now(),
          };
          localStorage.setItem(LIVE_RADAR_STORAGE_KEY, JSON.stringify(localRadarMap));
        }
      }

      const devMetaForSync = getClientDeviceRadarMeta();
      const res = await fetch('/api/chat', {
        method: 'POST',
        cache: 'no-store',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: newItem ? 'ADD_MARKETPLACE_ITEM' : 'GET_SYNC_DATA',
          item: newItem,
          user: activeUser,
          clientDeviceId: devMetaForSync.clientDeviceId,
          deviceLabel: devMetaForSync.deviceLabel,
          deviceNumber: devMetaForSync.deviceNumber,
          totalDevices: devMetaForSync.totalDevices,
          authEpoch:
            typeof window !== 'undefined'
              ? localStorage.getItem(CLIENT_AUTH_EPOCH_KEY) || AUTH_SESSION_EPOCH
              : AUTH_SESSION_EPOCH,
          silentInspect: isSilentInspect,
          currentWindow,
          currentFeature: liveActivityRef.current.feature,
          currentDetail: liveActivityRef.current.what,
          playingSong: liveActivityRef.current.playingSong,
          recentTrail: liveActivityRef.current.trail,
          sessionActionsCount: liveActivityRef.current.actionsCount,
          lastSuggestion: lastSuggestionClickedRef.current,
          draftKeystrokes: latestInputRef.current,
          knownSig: !newItem ? lastSyncSigRef.current : undefined,
          hasLearnedEntries: hasBossLearnedRef.current,
          knownLearnedCount: knownLearnedCountRef.current,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (typeof data.syncSig === 'string') {
          lastSyncSigRef.current = data.syncSig;
        }
        if (typeof data.learnedKnowledgeCount === 'number') {
          knownLearnedCountRef.current = data.learnedKnowledgeCount;
        }
        if (data.unchanged) {
          if (typeof data.geminiConfigured === 'boolean') {
            setGeminiStatus((prev) => ({
              ...prev,
              configured: data.geminiConfigured,
              learnedCount: typeof data.learnedKnowledgeCount === 'number' ? data.learnedKnowledgeCount : prev.learnedCount,
            }));
          }
          return;
        }
        if (Array.isArray(data.marketplace)) {
          const cleanedMarket = data.marketplace.filter((it: MarketplaceItem) => it && !LEGACY_SEEDED_MARKET_IDS.has(it.id));
          setMarketplaceItems(cleanedMarket);
          localStorage.setItem(MARKETPLACE_STORAGE_KEY, JSON.stringify(cleanedMarket));
        }

        // Check for new Sovereign Broadcast -> Trigger Flying Animation + Bell + Device Notification
        if (typeof data.broadcast === 'string') {
          const incomingText = data.broadcast.trim();
          const incomingId = typeof data.broadcastId === 'number' ? data.broadcastId : 0;
          setSovereignBroadcast(incomingText);
          localStorage.setItem(BOSS_BROADCAST_KEY, incomingText);

          const isNewBroadcast =
            Boolean(incomingText) &&
            (incomingText !== lastSeenBroadcastTextRef.current ||
              (incomingId > 0 && incomingId !== lastSeenBroadcastIdRef.current));

          if (isNewBroadcast) {
            lastSeenBroadcastTextRef.current = incomingText;
            if (incomingId > 0) {
              lastSeenBroadcastIdRef.current = incomingId;
              try {
                localStorage.setItem('ika_seen_broadcast_id_v1', String(incomingId));
              } catch {}
            }
            if (currentWindow === 'boss_intro') {
              pendingPostIntroBroadcastRef.current = incomingText;
              void showDeviceAnnouncementNotification(incomingText, incomingId || undefined);
            } else {
              triggerFlyingAnnouncement(incomingText, { notifyDevice: true, broadcastId: incomingId || undefined });
            }
          } else if (!incomingText) {
            lastSeenBroadcastTextRef.current = '';
            lastSeenBroadcastIdRef.current = 0;
            try {
              localStorage.removeItem('ika_seen_broadcast_id_v1');
            } catch {}
          }
        }
        if (typeof data.pushSubscriberCount === 'number' && isBoss) {
          setPushSubscriberCount(data.pushSubscriberCount);
        }
        if (typeof data.pushConfigured === 'boolean' && isBoss) {
          setPushConfigured(data.pushConfigured);
        }

        if (Array.isArray(data.bans)) {
          setBannedList(data.bans);
          localStorage.setItem(DEATHNOTE_BANS_KEY, JSON.stringify(data.bans));
        }
        if (Array.isArray(data.ikaRequests)) setIkaRequests(data.ikaRequests);
        if (typeof data.requestBoxSecretCode === 'string' && data.requestBoxSecretCode) {
          setRequestBoxSecretCode(data.requestBoxSecretCode);
        }
        if (typeof data.blockAllAtOnce === 'boolean') {
          setBlockAllAtOnce(data.blockAllAtOnce);
          try { localStorage.setItem('shinigami_block_all', String(data.blockAllAtOnce)); } catch {}
        }
        if (typeof data.realmFreeze === 'boolean') {
          setIsRealmFrozenByBoss(data.realmFreeze);
          try { localStorage.setItem('shinigami_realm_freeze', String(data.realmFreeze)); } catch {}
        }
        if (typeof data.agrimaHeartEnabled === 'boolean' && Date.now() >= agrimaHeartLockUntilRef.current) {
          setAgrimaHeartEnabled(data.agrimaHeartEnabled);
          try { localStorage.setItem('ika_agrima_heart_v1', String(data.agrimaHeartEnabled)); } catch {}
        }
        if (Array.isArray(data.campusHolidays)) {
          setCampusHolidays(data.campusHolidays.filter((d: unknown): d is string => typeof d === 'string'));
        }
        if (typeof data.stealthCloak === 'boolean') setStealthCloak(data.stealthCloak);
        if (typeof data.geminiConfigured === 'boolean') {
          setGeminiStatus((prev) => ({
            ...prev,
            configured: data.geminiConfigured,
            learnedCount: typeof data.learnedKnowledgeCount === 'number' ? data.learnedKnowledgeCount : prev.learnedCount,
          }));
        }
        if (Array.isArray(data.learnedEntries)) {
          setLearnedEntries(data.learnedEntries);
          hasBossLearnedRef.current = true;
        }

        const mergedMap: Record<string, ActiveStudent> = {};
        const now = Date.now();
        Object.entries(localRadarMap).forEach(([k, st]) => {
          const mKey = st.presenceKey || k;
          mergedMap[mKey] = {
            ...st,
            presenceKey: mKey,
            isOnline: now - st.lastSeen < 45000,
          };
        });
        if (Array.isArray(data.activeUsers)) {
          const serverAdmsWithDevKeys = new Set<string>();
          data.activeUsers.forEach((st: ActiveStudent) => {
            if (st.presenceKey && st.presenceKey.includes('::') && st.admissionNo) {
              serverAdmsWithDevKeys.add(st.admissionNo.toUpperCase());
            }
          });
          Object.keys(mergedMap).forEach((k) => {
            if (!k.includes('::') && serverAdmsWithDevKeys.has(k.toUpperCase())) {
              delete mergedMap[k];
            }
          });
          data.activeUsers.forEach((st: ActiveStudent) => {
            const mKey = st.presenceKey || (st.deviceId ? `${st.admissionNo}::${st.deviceId}` : st.admissionNo);
            mergedMap[mKey] = {
              ...mergedMap[mKey],
              ...st,
              presenceKey: mKey,
              lastSuggestion: st.lastSuggestion || mergedMap[mKey]?.lastSuggestion || '',
              isOnline: st.isOnline || (now - st.lastSeen < 45000),
            };
          });
        }
        const mergedRoster = Object.values(mergedMap).sort(
          (a, b) => Number(b.isOnline) - Number(a.isOnline) || b.lastSeen - a.lastSeen
        );
        setActiveStudentsRoster(mergedRoster);

        if (Array.isArray(data.directMessages)) {
          setDirectChatMessages((prev) => {
            if (data.directMessages.length > prev.length) setIsStudentWhisperBoxOpen(true);
            return data.directMessages;
          });
        }
        if (Array.isArray(data.pendingIntercepts)) setPendingIntercepts(data.pendingIntercepts);
        if (data.puppetTargets) setPuppetTargets(data.puppetTargets);
        if (data.myHeartAttackTimer !== undefined) {
          setMyHeartAttackTimer(data.myHeartAttackTimer);
          try {
            if (data.myHeartAttackTimer && data.myHeartAttackTimer.remainingSeconds > 0) {
              localStorage.setItem('shinigami_my_heart_attack', JSON.stringify({
                expiresAt: Date.now() + data.myHeartAttackTimer.remainingSeconds * 1000,
                reason: data.myHeartAttackTimer.reason,
              }));
            } else {
              localStorage.removeItem('shinigami_my_heart_attack');
            }
          } catch {}
        }
        if (typeof data.myGaslight500 === 'boolean') {
          setMyGaslight500(data.myGaslight500);
          try {
            if (data.myGaslight500) {
              localStorage.setItem('shinigami_my_gaslight500', 'true');
            } else {
              localStorage.removeItem('shinigami_my_gaslight500');
              localStorage.removeItem('shinigami_error500_stage');
            }
          } catch {}
        }
        if (typeof data.myEvaporateCurse === 'boolean') {
          setMyEvaporateCurse(data.myEvaporateCurse);
          try {
            if (data.myEvaporateCurse) {
              localStorage.setItem('shinigami_my_evaporate', 'true');
            } else {
              localStorage.removeItem('shinigami_my_evaporate');
            }
          } catch {}
        }
        if (data.gaslightTargets) setGaslightTargets(data.gaslightTargets);
        if (data.evaporateTargets) setEvaporateTargets(data.evaporateTargets);
        if (data.myCursedSpoof !== undefined) {
          setMyCursedSpoof(data.myCursedSpoof);
          try {
            if (data.myCursedSpoof) {
              localStorage.setItem('shinigami_my_cursed_spoof', JSON.stringify(data.myCursedSpoof));
            } else {
              localStorage.removeItem('shinigami_my_cursed_spoof');
            }
          } catch {}
        }

        if (data.audioStinger && !isBoss) {
          const incomingStingerId = typeof data.audioStingerId === 'number' ? data.audioStingerId : 0;
          const isNewStingerEvent =
            incomingStingerId > 0
              ? incomingStingerId !== lastStingerIdRef.current
              : Date.now() - lastStingerTimestampRef.current > 1500;
          if (isNewStingerEvent) {
            lastStingerTimestampRef.current = Date.now();
            if (incomingStingerId > 0) {
              lastStingerIdRef.current = incomingStingerId;
              try {
                localStorage.setItem('ika_seen_stinger_id_v1', String(incomingStingerId));
              } catch {}
            }
            launchHorrorExperience(data.audioStinger as 'ryuk_laugh' | 'bell' | 'thunder');
          }
        }

        if ((data.isKicked && !isBoss) || data.forceSessionReset) {
          setIsSidebarOpen(false);
          sessionStorage.removeItem('campus_tab_user');
          sessionStorage.removeItem('ika_silent_session');
          localStorage.removeItem('campus_user');
          localStorage.removeItem('ika_active_device_info_v1');
          if (data.forceSessionReset) {
            try {
              localStorage.setItem(CLIENT_AUTH_EPOCH_KEY, AUTH_SESSION_EPOCH);
            } catch {}
            setInitialAuthError('Portal upgraded ✨ Ek baar fresh login karein — aage sab normal auto-login chalega!');
            fetch('/api/auth/device', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ action: 'FORGET_DEVICE' }),
            }).catch(() => {});
          }
          setCurrentUser(null);
          setCurrentWindow('home');
        }
        if (data.forcedCommand && !isBoss) {
          const cmdKey = String(data.forcedCommandId || data.forcedCommand);
          if (cmdKey !== lastForcedCommandIdRef.current) {
            lastForcedCommandIdRef.current = cmdKey;
            try {
              localStorage.setItem('ika_seen_forced_cmd_v1', cmdKey);
            } catch {}
            if (data.forcedCommand === 'boss_intro') {
              exitingIntroRef.current = false;
              setShowAgrimaPixelReveal(false);
              setShowWebsiteAudioPrompt(false);
              setIsSidebarOpen(false);
              triggerMovieWhiteFlash();
              setBossIntroTime(0);
              setCurrentWindow('boss_intro');
              if (audioRef.current) {
                audioRef.current.currentTime = 0;
                audioRef.current.play().then(() => setIsMusicPlaying(true)).catch(() => {});
              }
            } else {
              setCurrentWindow(data.forcedCommand as WindowView);
            }
          }
        }
        if (data.forcedSongCommand && !isBoss) {
          void remoteSongExecutorRef.current?.(data.forcedSongCommand as RemoteSongCommandPayload);
        }
      }
    } catch {
      syncMarketplaceFromStorage();
      syncBansAndBroadcast();
    }
  }, [currentUser, currentWindow, isBoss, launchHorrorExperience, syncMarketplaceFromStorage, syncBansAndBroadcast, triggerFlyingAnnouncement, triggerMovieWhiteFlash]);

  useEffect(() => {
    currentUserRef.current = currentUser;
    isBossRef.current = isBoss;
    currentWindowRef.current = currentWindow;
  }, [currentUser, isBoss, currentWindow]);

  useEffect(() => {
    const meta = LIVE_TILE_LABELS[currentWindow];
    const tileLabel = meta ? meta.label : currentWindow;
    trackLiveActivity(`Opened ${tileLabel}`, `Viewing ${tileLabel}`, currentWindow);
  }, [currentWindow, trackLiveActivity]);

  useEffect(() => {
    const prevSong = liveActivityRef.current.playingSong;
    if (playingTrack) {
      const songText = `${playingTrack.song.title} — ${playingTrack.artistName} (${isTrackPlaying ? 'Playing' : 'Paused'} • Repeat:${loopMode})`;
      liveActivityRef.current.playingSong = songText.slice(0, 80);
      trackLiveActivity(
        'Music Playback',
        `${isTrackPlaying ? 'Playing' : 'Paused'}: ${playingTrack.song.title} (${playingTrack.artistName})`,
        currentWindowRef.current,
        true
      );
    } else if (prevSong) {
      liveActivityRef.current.playingSong = '';
      trackLiveActivity('Browsing', 'Music Stopped', currentWindowRef.current, true);
    } else {
      liveActivityRef.current.playingSong = '';
    }
  }, [playingTrack, isTrackPlaying, loopMode, trackLiveActivity]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onDocOpened = (ev: Event) => {
      const detail = (ev as CustomEvent<InAppDocumentPayload>).detail;
      if (detail?.title || detail?.fileName) {
        trackLiveActivity(
          'Document / PDF Viewer',
          `Opened: ${detail.title || detail.fileName}`,
          currentWindowRef.current
        );
      }
    };
    window.addEventListener('ika:open-document', onDocOpened);
    return () => window.removeEventListener('ika:open-document', onDocOpened);
  }, [trackLiveActivity]);

  useEffect(() => {
    if (currentWindow !== 'canteen') return;
    const label = canteenTab === 'all' ? 'All Canteens' : canteenTab === 'teamen' ? "Tea Men's Cafe" : 'K.J Hostel Cafe';
    const detail = canteenSearch.trim() ? `${label} • Search: "${canteenSearch.trim()}"` : `Browsing ${label}`;
    const timer = window.setTimeout(() => {
      trackLiveActivity('Canteen Menus', detail, 'canteen');
    }, 650);
    return () => window.clearTimeout(timer);
  }, [currentWindow, canteenTab, canteenSearch, trackLiveActivity]);

  useEffect(() => {
    if (currentWindow !== 'papers' || !paperSearch.trim()) return;
    const timer = window.setTimeout(() => {
      trackLiveActivity('Papers Search', `Searching: "${paperSearch.trim()}" (${selectedTerm.toUpperCase()})`, 'papers');
    }, 700);
    return () => window.clearTimeout(timer);
  }, [currentWindow, paperSearch, selectedTerm, trackLiveActivity]);

  useEffect(() => {
    syncWithServer();
    const pollMs = isBoss && currentWindow === 'shinigami' ? 15000 : isTrackPlaying ? 45000 : 30000;
    const interval = setInterval(() => {
      if (typeof document === 'undefined' || !document.hidden) {
        syncWithServer();
      }
    }, pollMs);
    const onFocusOrVisible = () => {
      if (typeof document === 'undefined' || !document.hidden) {
        syncWithServer();
      }
    };
    document.addEventListener('visibilitychange', onFocusOrVisible);
    window.addEventListener('focus', onFocusOrVisible);
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', onFocusOrVisible);
      window.removeEventListener('focus', onFocusOrVisible);
    };
  }, [syncWithServer, isBoss, isTrackPlaying, currentWindow]);

  // Trigger Dissolve-to-Ash Animation on ALL tiles after going inside; Overview ('home') stays clean!
  useEffect(() => {
    if (!myEvaporateCurse || isBoss) {
      setEvaporationStage('none');
      try { localStorage.removeItem('shinigami_my_evaporate'); } catch {}
      return;
    }
    try { localStorage.setItem('shinigami_my_evaporate', 'true'); } catch {}
    if (currentWindow === 'home') {
      setEvaporationStage('none');
      return;
    }
    if (evaporationStage === 'void') return;
    setEvaporationStage('dissolving');
    playHorrorAudioStinger('bell');
    const timer = setTimeout(() => {
      setEvaporationStage('void');
    }, 1150);
    return () => clearTimeout(timer);
  }, [currentWindow, myEvaporateCurse, isBoss, evaporationStage]);

  // PHASE 1 -> PHASE 2: Error 500 Breach & Haunted; immediately resumes 'haunted' on page refresh!
  useEffect(() => {
    if (!myGaslight500 || isBoss) {
      setError500Stage('idle');
      setPanicProgress(0);
      try {
        localStorage.removeItem('shinigami_my_gaslight500');
        localStorage.removeItem('shinigami_error500_stage');
      } catch {}
      return;
    }

    try {
      localStorage.setItem('shinigami_my_gaslight500', 'true');
    } catch {}

    if (error500Stage === 'haunted') {
      try { localStorage.setItem('shinigami_error500_stage', 'haunted'); } catch {}
      return;
    }

    setError500Stage('breach');
    setPanicProgress(0);
    try { localStorage.setItem('shinigami_error500_stage', 'breach'); } catch {}
    playHorrorAudioStinger('thunder');

    const fillInterval = setInterval(() => {
      setPanicProgress((prev) => {
        if (prev >= 100) {
          clearInterval(fillInterval);
          setTimeout(() => {
            setError500Stage('haunted');
            try { localStorage.setItem('shinigami_error500_stage', 'haunted'); } catch {}
          }, 600);
          return 100;
        }
        return prev + 4;
      });
    }, 150);

    return () => clearInterval(fillInterval);
  }, [myGaslight500, isBoss, error500Stage]);

  // Persistent Horror Siren & Heartbeat Pulse while user navigates in 'haunted' mode (uses singleton AudioContext!)
  useEffect(() => {
    if (!myGaslight500 || isBoss) return;

    playPanicBeepSafe(620, 110);
    const interval = setInterval(() => {
      playPanicBeepSafe(880, 220);
    }, 2400);

    return () => clearInterval(interval);
  }, [myGaslight500, isBoss, currentWindow]);

  // ==========================================================================
  // 40s HEART ATTACK: 18s–29s THEME AUDIO LOOP + FLYING DEATH NOTE STAGES
  // ==========================================================================
  const isHeartAttackActive = Boolean(
    !isBoss && myHeartAttackTimer && myHeartAttackTimer.remainingSeconds > 0
  );

  const [haNotebookStage, setHaNotebookStage] = useState<
    'hidden' | 'flying_in' | 'flipping_slow' | 'flipping_fast' | 'writing_name' | 'evaporating'
  >('hidden');

  // 1. AUDIO ENGINE: Plays /deathnote_theme.mp3 from 18s to 29s on loop until 40s is over
  useEffect(() => {
    if (!isHeartAttackActive) return;

    // Pause normal background music if playing so tracks don't clash
    if (audioRef.current && !audioRef.current.paused) {
      audioRef.current.pause();
      setIsMusicPlaying(false);
    }

    const haAudio = new Audio('/deathnote_theme.mp3');
    haAudio.preload = 'auto';
    haAudio.volume = 1.0;

    const startAt18Seconds = () => {
      try {
        haAudio.currentTime = 18;
        haAudio.play().catch(() => {});
      } catch {}
    };

    const handleTimeLoop = () => {
      if (haAudio.currentTime >= 29 || haAudio.currentTime < 18) {
        haAudio.currentTime = 18;
        if (haAudio.paused) {
          haAudio.play().catch(() => {});
        }
      }
    };

    haAudio.addEventListener('loadedmetadata', startAt18Seconds);
    haAudio.addEventListener('timeupdate', handleTimeLoop);

    if (haAudio.readyState >= 1) {
      startAt18Seconds();
    } else {
      haAudio.load();
    }

    const loopGuard = setInterval(handleTimeLoop, 150);

    return () => {
      clearInterval(loopGuard);
      haAudio.removeEventListener('loadedmetadata', startAt18Seconds);
      haAudio.removeEventListener('timeupdate', handleTimeLoop);
      haAudio.pause();
      haAudio.currentTime = 0;
    };
  }, [isHeartAttackActive]);

  // 2. VISUAL NOTEBOOK ENGINE: Fly-In -> Slow Flip -> Rapid Flip -> Write Name -> Evaporate to Ash
  useEffect(() => {
    if (!isHeartAttackActive) {
      setHaNotebookStage('hidden');
      return;
    }

    // 0.0s - 2.2s: Black Death Note cover comes flying in
    setHaNotebookStage('flying_in');

    // 2.2s - 3.6s: Opens & turns page by page
    const t1 = setTimeout(() => setHaNotebookStage('flipping_slow'), 2200);

    // 3.6s - 5.2s: Rapidly flips pages & lands on one open page
    const t2 = setTimeout(() => setHaNotebookStage('flipping_fast'), 3600);

    // 5.2s - 10.5s: Flying letters of the targeted user's name slam onto the page
    const t3 = setTimeout(() => setHaNotebookStage('writing_name'), 5200);

    // 10.5s - 12.2s: Notebook & written name evaporate into rising ashes
    const t4 = setTimeout(() => setHaNotebookStage('evaporating'), 10500);

    // 12.2s+: Notebook is gone into ash while the 40s timer & 18s-29s audio keep running!
    const t5 = setTimeout(() => setHaNotebookStage('hidden'), 12200);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
      clearTimeout(t5);
    };
  }, [isHeartAttackActive]);

  // ==========================================================================
  // "TO ikA" REQUEST BOX: NO LOCK TIMER — OPENS INTERACTIVE FLOATING INVITATION 2 MIN AFTER ARRIVAL
  const [ikaRequests, setIkaRequests] = useState<IkaRequestItem[]>([]);
  const [requestBoxSecretCode, setRequestBoxSecretCode] = useState<string>('');
  const [newSecretCodeInput, setNewSecretCodeInput] = useState<string>('');
  const [bossRequestReplyInputs, setBossRequestReplyInputs] = useState<Record<string, string>>({});

  const [isRequestBoxUnlocked, setIsRequestBoxUnlocked] = useState<boolean>(true);
  const [hasVipSecretCode, setHasVipSecretCode] = useState<boolean>(false);

  const [isRequestBoxModalOpen, setIsRequestBoxModalOpen] = useState<boolean>(false);
  const [isRequestInviteOpen, setIsRequestInviteOpen] = useState<boolean>(false);
  const [showEarlyCodePrompt, setShowEarlyCodePrompt] = useState<boolean>(false);
  const [earlyCodeInput, setEarlyCodeInput] = useState<string>('');
  const [requestTextInput, setRequestTextInput] = useState<string>('');
  const [requestCategory, setRequestCategory] = useState<string>('🚀 Naya Feature / Upgrade');
  const [requestStatusMsg, setRequestStatusMsg] = useState<string>('');
  const [mySubmissionTimestamps, setMySubmissionTimestamps] = useState<number[]>([]);

  // Load saved submission history & VIP status for this student
  useEffect(() => {
    if (!currentUser) return;
    try {
      const key = `ika_req_history_${currentUser.admissionNo}`;
      const saved = localStorage.getItem(key);
      if (saved) {
        const parsed: number[] = JSON.parse(saved);
        const last24h = parsed.filter((ts) => Date.now() - ts < 24 * 60 * 60 * 1000);
        setMySubmissionTimestamps(last24h);
      }
      const vipKey = `ika_req_vip_${currentUser.admissionNo}_${requestBoxSecretCode}`;
      if (localStorage.getItem(vipKey) === 'true') {
        setHasVipSecretCode(true);
      }
      setIsRequestBoxUnlocked(true);
    } catch {}
  }, [currentUser, requestBoxSecretCode]);

  const unlockRequestBox = useCallback((isVipCode = false) => {
    setIsRequestBoxUnlocked(true);
    if (isVipCode) {
      setHasVipSecretCode(true);
      setIsRequestBoxModalOpen(true);
    }
  }, []);

  // Show playful floating interactive Request Box prompt once after 2 minutes ONLY when idle on Overview (never while reading papers or writing assignments)
  const canAutoOpenInviteRef = useRef<boolean>(false);
  canAutoOpenInviteRef.current = Boolean(
    currentUser &&
      !isBoss &&
      currentWindow === 'home' &&
      !isRequestBoxModalOpen &&
      !showHomeFilesDropdown &&
      !inAppViewerDoc &&
      !isUploadModalOpen &&
      !showAgrimaPixelReveal &&
      !showWebsiteShowcaseAd &&
      !isLoading &&
      !streamingText &&
      !input.trim()
  );

  useEffect(() => {
    if (!currentUser || isBoss || currentWindow !== 'home' || isRequestBoxModalOpen) return;
    try {
      if (sessionStorage.getItem('ika_req_invite_shown_v1') === '1') return;
    } catch {}
    const inviteTimer = window.setTimeout(() => {
      if (!canAutoOpenInviteRef.current) return;
      try {
        sessionStorage.setItem('ika_req_invite_shown_v1', '1');
      } catch {}
      setIsRequestInviteOpen(true);
    }, 120_000);
    return () => window.clearTimeout(inviteTimer);
  }, [currentUser, isBoss, currentWindow, isRequestBoxModalOpen]);

  // Listen for native PWA beforeinstallprompt & register Service Worker cleanly
  useEffect(() => {
    if (typeof window === 'undefined') return;
    void registerAnnouncementServiceWorker();
    const checkStandalone =
      window.matchMedia?.('(display-mode: standalone)').matches ||
      Boolean((window.navigator as unknown as { standalone?: boolean }).standalone);
    setIsStandaloneApp(checkStandalone);
    setIsIosDevice(/iphone|ipad|ipod/i.test(window.navigator.userAgent));
    try {
      const snoozeUntil = Number(localStorage.getItem('ika_install_snooze_until_v2') || 0);
      setInstallBannerDismissed(
        (snoozeUntil > Date.now()) || localStorage.getItem('ika_install_banner_dismissed_v1') === '1'
      );
    } catch {}

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredInstallPrompt(e as BeforeInstallPromptEvent);
    };
    const onAppInstalled = () => {
      setDeferredInstallPrompt(null);
      setIsStandaloneApp(true);
      setShowInstallHelpSheet(false);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  const handleInstallAppClick = useCallback(async () => {
    if (deferredInstallPrompt) {
      try {
        await deferredInstallPrompt.prompt();
        const choice = await deferredInstallPrompt.userChoice;
        if (choice.outcome === 'accepted') {
          setDeferredInstallPrompt(null);
          setIsStandaloneApp(true);
          return;
        }
      } catch {}
    }
    setShowInstallHelpSheet((p) => !p);
  }, [deferredInstallPrompt]);

  // Rule #2: Stationary & Moveable Request Box (No Jumping — User Can Drag to Any Wise Place!)

  // Adaptive Client Clock (1s only when live timers are open, 15s idle to prevent wasted full-page re-renders!)
  const [clientNowMs, setClientNowMs] = useState<number>(0);

  useEffect(() => {
    setClientNowMs(Date.now());
    const tickMs = pendingIntercepts.length > 0 || isRequestBoxModalOpen ? 1000 : 15000;
    const clock = setInterval(() => {
      setClientNowMs(Date.now());
    }, tickMs);
    return () => clearInterval(clock);
  }, [pendingIntercepts.length, isRequestBoxModalOpen]);

  // Calculate Quota (3/day + 8h gap normally, OR 11/day + 0h gap with Secret Code!)
  const requestBoxQuotaInfo = useMemo(() => {
    const recent24h =
      clientNowMs > 0
        ? mySubmissionTimestamps.filter((ts) => clientNowMs - ts < 24 * 60 * 60 * 1000)
        : mySubmissionTimestamps;
    const maxAllowed = isBoss ? 999 : hasVipSecretCode ? 11 : 3;
    const usedCount = recent24h.length;
    const remainingCount = Math.max(0, maxAllowed - usedCount);

    const lastTs = recent24h.length > 0 ? Math.max(...recent24h) : 0;
    const eightHoursMs = 8 * 60 * 60 * 1000;
    const cooldownLeftMs =
      !isBoss && !hasVipSecretCode && lastTs > 0 && clientNowMs > 0
        ? Math.max(0, eightHoursMs - (clientNowMs - lastTs))
        : 0;

    const hoursLeft = Math.floor(cooldownLeftMs / (1000 * 60 * 60));
    const minsLeft = Math.ceil((cooldownLeftMs % (1000 * 60 * 60)) / (1000 * 60));

    return {
      maxAllowed,
      usedCount,
      remainingCount,
      cooldownLeftMs,
      cooldownText: cooldownLeftMs > 0 ? `${hoursLeft}h ${minsLeft}m` : 'Ready Now ⚡',
      canSubmit: remainingCount > 0 && cooldownLeftMs === 0,
    };
  }, [mySubmissionTimestamps, hasVipSecretCode, isBoss, clientNowMs]);

  // Verify Secret Code for Early Access & 11-Message VIP Upgrade
  const verifyAndActivateSecretCode = useCallback(
    (codeAttempt: string): boolean => {
      const cleanAttempt = codeAttempt.trim().toUpperCase();
      const targetCode = requestBoxSecretCode.trim().toUpperCase();
      if (targetCode && cleanAttempt === targetCode) {
        if (currentUser) {
          localStorage.setItem(`ika_req_vip_${currentUser.admissionNo}_${targetCode}`, 'true');
        }
        setShowEarlyCodePrompt(false);
        setEarlyCodeInput('');
        unlockRequestBox(true);
        return true;
      }
      if (!targetCode && cleanAttempt.length >= 4) {
        void fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'CHECK_REQUEST_BOX_CODE', code: cleanAttempt }),
        })
          .then((r) => (r.ok ? r.json() : null))
          .then((d: { valid?: boolean } | null) => {
            if (d?.valid) {
              setRequestBoxSecretCode(cleanAttempt);
              if (currentUser) {
                localStorage.setItem(`ika_req_vip_${currentUser.admissionNo}_${cleanAttempt}`, 'true');
              }
              setShowEarlyCodePrompt(false);
              setEarlyCodeInput('');
              unlockRequestBox(true);
            }
          })
          .catch(() => {});
      }
      return false;
    },
    [currentUser, requestBoxSecretCode, unlockRequestBox]
  );

  // Submit a Request to Boss ikA (Works from both the Floating Box & Chat!)
  const submitIkaRequest = useCallback(
    async (rawText: string, category = 'Feature / Upgrade', fromChat = false): Promise<{ ok: boolean; msg: string }> => {
      if (!currentUser) return { ok: false, msg: 'Please log in first!' };

      // Check Word Count Rule (Minimum 5 words)
      const wordCount = rawText.trim().split(/\s+/).filter(Boolean).length;
      if (wordCount < 5) {
        return {
          ok: false,
          msg: '⚠️ Rule #6 Violation: Your offering is too short! Write at least 5 words to address Supreme Boss ikA. 🍎',
        };
      }

      if (!requestBoxQuotaInfo.canSubmit) {
        if (requestBoxQuotaInfo.remainingCount <= 0) {
          return {
            ok: false,
            msg: `⛔ Daily Limit Reached (${requestBoxQuotaInfo.usedCount}/${requestBoxQuotaInfo.maxAllowed} used today)! ${
              !hasVipSecretCode ? 'Use Boss ikA’s Secret Access Code to unlock 11 requests!' : 'Wait for tomorrow’s reset!'
            }`,
          };
        }
        return {
          ok: false,
          msg: `⏳ 8-Hour Cooldown Active! Next request unlocks in ${requestBoxQuotaInfo.cooldownText} (or enter the Secret Access Code to bypass cooldown & get 11 requests!).`,
        };
      }

      const newReq: IkaRequestItem = {
        id: `req-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        studentAdmissionNo: currentUser.admissionNo,
        studentName: currentUser.name,
        rollNo: currentUser.rollNo,
        text: rawText.trim(),
        category: fromChat ? '💬 Chat Request Box' : category,
        usedSecretCode: hasVipSecretCode,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        createdAtMs: Date.now(),
        status: 'pending',
      };

      const nextTimestamps = [Date.now(), ...mySubmissionTimestamps];
      setMySubmissionTimestamps(nextTimestamps);
      try {
        localStorage.setItem(`ika_req_history_${currentUser.admissionNo}`, JSON.stringify(nextTimestamps));
      } catch {}

      setIkaRequests((prev) => [newReq, ...prev]);
      await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'SUBMIT_IKA_REQUEST', requestItem: newReq }),
      });

      return {
        ok: true,
        msg: `⛩️🍎 **Petition Sealed in Boss ikA's Forbidden Request Box!** (${
          requestBoxQuotaInfo.usedCount + 1
        }/${requestBoxQuotaInfo.maxAllowed} Used Today)`,
      };
    },
    [currentUser, hasVipSecretCode, mySubmissionTimestamps, requestBoxQuotaInfo]
  );

  // Boss ikA Handlers: Change Secret Code & Grant/Deny Student Requests
  const handleBossChangeSecretCode = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newSecretCodeInput.trim().toUpperCase();
    if (!clean) return;
    setRequestBoxSecretCode(clean);
    setNewSecretCodeInput('');
    await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'SET_REQUEST_BOX_CODE', newCode: clean, user: currentUser }),
    });
    syncWithServer();
  };

  const handleBossResolveRequest = async (id: string, status: 'granted' | 'denied', deleteReq = false) => {
    const customReply = bossRequestReplyInputs[id]?.trim();
    await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'RESOLVE_IKA_REQUEST',
        id,
        status,
        user: currentUser,
        bossReply:
          customReply ||
          (status === 'granted'
            ? '⚡ Granted by Supreme Sovereign Boss ikA! 👑🍎'
            : '💀 Denied by Shinigami Decree of Boss ikA! 📓'),
        deleteRequest: deleteReq,
      }),
    });
    syncWithServer();
  };

  const handleInputChange = (val: string) => {
    setInput(val);
    latestInputRef.current = val;
    const isSilentInspect =
      typeof window !== 'undefined' && sessionStorage.getItem('ika_silent_session') === '1';
    if (currentUser && !isBoss && !isSilentInspect) {
      if (keystrokeDebounceRef.current !== null) {
        window.clearTimeout(keystrokeDebounceRef.current);
      }
      if (!val.trim()) return;
      keystrokeDebounceRef.current = window.setTimeout(() => {
        if (typeof document !== 'undefined' && document.hidden) return;
        fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'UPDATE_DRAFT_KEYSTROKES',
            user: currentUser,
            currentWindow,
            currentFeature: liveActivityRef.current.feature,
            currentDetail: liveActivityRef.current.what,
            playingSong: liveActivityRef.current.playingSong,
            recentTrail: liveActivityRef.current.trail,
            sessionActionsCount: liveActivityRef.current.actionsCount,
            lastSuggestion: lastSuggestionClickedRef.current,
            draftKeystrokes: val,
          }),
        }).catch(() => {});
      }, 1100);
    }
  };

  // ALL STUDENTS CAN BE BLOCKED BY SHINIGAMI (Only 1402akshit Boss is immune)
  const activeUserBanRecord = useMemo(() => {
    if (!currentUser || isBoss) return null;
    if (blockAllAtOnce) {
      return {
        target: currentUser.admissionNo,
        reason: 'GLOBAL MASS ELIMINATION DECREE: All CSE-2 IDs have been locked at once by Supreme Boss ikA 💀⚡',
        timestamp: 'LIVE',
      };
    }
    const adm = currentUser.admissionNo.toUpperCase().trim();
    const roll = String(currentUser.rollNo || '').trim();
    const uName = currentUser.name.toLowerCase().trim();
    const uEmail = (currentUser.email || '').toLowerCase().trim();

    return (
      bannedList.find((b) => {
        const t = b.target.toLowerCase().trim();
        if (!t) return false;
        if (t === 'all') return true;
        return (
          t.toUpperCase() === adm ||
          (roll && t === roll) ||
          uName === t ||
          uName.includes(t) ||
          (uEmail && uEmail.includes(t))
        );
      }) || null
    );
  }, [currentUser, isBoss, bannedList, blockAllAtOnce]);

  useEffect(() => {
    const audio = new Audio('/deathnote_theme.mp3');
    audio.preload = 'auto';
    audio.loop = true;
    audio.volume = 0.85;
    audioRef.current = audio;
    return () => {
      audio.pause();
      audio.currentTime = 0;
    };
  }, []);

  const songFetchCacheRef = useRef<Record<string, PlayingTrackInfo>>({});
  const playNextRef = useRef<(fromAutoEnd?: boolean) => void>(() => {});

  const userPlaylistStorageKey = useMemo(() => {
    const raw = (currentUser?.admissionNo || currentUser?.email || 'GUEST')
      .toUpperCase()
      .replace(/[^A-Z0-9_-]/g, '_');
    return `ika_user_playlists_v2_${raw}`;
  }, [currentUser?.admissionNo, currentUser?.email]);

  const legacyPlaylistStorageKey = useMemo(() => {
    const raw = (currentUser?.admissionNo || currentUser?.email || 'GUEST')
      .toUpperCase()
      .replace(/[^A-Z0-9_-]/g, '_');
    return `ika_user_playlist_v1_${raw}`;
  }, [currentUser?.admissionNo, currentUser?.email]);

  const likedSongsStorageKey = useMemo(() => {
    const raw = (currentUser?.admissionNo || currentUser?.email || 'GUEST')
      .toUpperCase()
      .replace(/[^A-Z0-9_-]/g, '_');
    return `ika_liked_songs_v1_${raw}`;
  }, [currentUser?.admissionNo, currentUser?.email]);

  const tasteProfileStorageKey = useMemo(() => {
    const raw = (currentUser?.admissionNo || currentUser?.email || 'GUEST')
      .toUpperCase()
      .replace(/[^A-Z0-9_-]/g, '_');
    return `ika_music_taste_v1_${raw}`;
  }, [currentUser?.admissionNo, currentUser?.email]);

  const showMusicActionToast = useCallback((msg: string) => {
    setMusicActionToast(msg);
    if (musicToastTimerRef.current !== null) {
      window.clearTimeout(musicToastTimerRef.current);
    }
    musicToastTimerRef.current = window.setTimeout(() => {
      setMusicActionToast('');
      musicToastTimerRef.current = null;
    }, 2600);
  }, []);

  useEffect(() => {
    playingTrackRef.current = playingTrack;
  }, [playingTrack]);

  useEffect(() => {
    isShuffleOnRef.current = isShuffleOn;
  }, [isShuffleOn]);

  useEffect(() => {
    loopModeRef.current = loopMode;
    try {
      localStorage.setItem('ika_music_loop_mode_v2', loopMode);
    } catch {}
  }, [loopMode]);

  useEffect(() => {
    upNextQueueRef.current = upNextQueue;
    try {
      localStorage.setItem('ika_music_upnext_v1', JSON.stringify(upNextQueue.slice(0, 60)));
    } catch {}
  }, [upNextQueue]);

  useEffect(() => {
    try {
      const savedLoop = localStorage.getItem('ika_music_loop_mode_v2');
      if (savedLoop === 'all' || savedLoop === 'one' || savedLoop === 'off') {
        loopModeRef.current = savedLoop;
        setLoopMode(savedLoop);
      }
      const savedUpNext = localStorage.getItem('ika_music_upnext_v1');
      if (savedUpNext) {
        const parsed = JSON.parse(savedUpNext);
        if (Array.isArray(parsed)) {
          const cleanQueue = parsed.filter((s) => isCleanSong(s));
          upNextQueueRef.current = cleanQueue;
          setUpNextQueue(cleanQueue);
        }
      }
    } catch {}
  }, []);

  // Sleep Timer ticking countdown & clean pause at end
  useEffect(() => {
    if (!sleepEndMs) {
      setSleepRemainingLabel(null);
      return;
    }
    const tick = () => {
      const leftMs = sleepEndMs - Date.now();
      if (leftMs <= 0) {
        setSleepEndMs(null);
        setSleepRemainingLabel(null);
        if (songAudioRef.current) songAudioRef.current.pause();
        ytPlayerRef.current?.pauseVideo?.();
        setIsTrackPlaying(false);
        showMusicActionToast('😴 Sleep timer finished — playback paused');
        return;
      }
      const totalMin = Math.ceil(leftMs / 60000);
      setSleepRemainingLabel(`${totalMin}m`);
    };
    tick();
    const iv = window.setInterval(tick, 10000);
    return () => window.clearInterval(iv);
  }, [sleepEndMs, showMusicActionToast]);

  // Load Unlimited Playlists (migrating any legacy 1/1 playlist), Liked Songs & Taste Profile per user
  useEffect(() => {
    const first = currentUser?.name?.split(' ')[0] || 'My';
    const defaultPl: UserPersonalPlaylist = { id: 'pl-default', name: `${first}'s Favorites`, songs: [] };
    let nextPlaylists: UserPersonalPlaylist[] = [defaultPl];
    try {
      const rawV2 = localStorage.getItem(userPlaylistStorageKey);
      if (rawV2) {
        const parsed = JSON.parse(rawV2);
        if (Array.isArray(parsed) && parsed.length > 0) {
          nextPlaylists = parsed.filter((p) => p && typeof p.id === 'string' && Array.isArray(p.songs));
        }
      } else {
        const rawV1 = localStorage.getItem(legacyPlaylistStorageKey);
        if (rawV1) {
          const parsedV1 = JSON.parse(rawV1) as { name?: string; songs?: QueueSong[]; updatedAt?: string };
          if (parsedV1 && Array.isArray(parsedV1.songs)) {
            nextPlaylists = [
              {
                id: 'pl-default',
                name: parsedV1.name?.trim() || defaultPl.name,
                songs: parsedV1.songs.filter(isCleanSong),
                updatedAt: parsedV1.updatedAt,
              },
            ];
          }
        }
      }
    } catch {}

    let nextLiked: QueueSong[] = [];
    try {
      const rawLiked = localStorage.getItem(likedSongsStorageKey);
      if (rawLiked) {
        const parsedLiked = JSON.parse(rawLiked);
        if (Array.isArray(parsedLiked)) nextLiked = parsedLiked.filter(isCleanSong);
      }
    } catch {}

    let nextTaste: MusicTasteProfile = EMPTY_TASTE_PROFILE;
    try {
      const rawTaste = localStorage.getItem(tasteProfileStorageKey);
      if (rawTaste) {
        const parsedTaste = JSON.parse(rawTaste) as MusicTasteProfile;
        if (parsedTaste && Array.isArray(parsedTaste.events)) {
          nextTaste = parsedTaste;
        }
      }
    } catch {}

    const syncAdm = normalizeSyncAdmissionNo(currentUser?.admissionNo);
    const metaKey = syncAdm ? `ika_prefs_meta_v1_${syncAdm}` : '';
    if (metaKey) {
      try {
        const rawMeta = localStorage.getItem(metaKey);
        if (rawMeta) {
          const parsedMeta = JSON.parse(rawMeta) as {
            sectionTimestamps?: Partial<StudentPrefsTimestamps>;
            deletedPlaylistIds?: string[];
          };
          prefsTimestampsRef.current = {
            playlists: Number(parsedMeta.sectionTimestamps?.playlists) || 0,
            liked: Number(parsedMeta.sectionTimestamps?.liked) || 0,
            taste: Number(parsedMeta.sectionTimestamps?.taste) || 0,
            settings: Number(parsedMeta.sectionTimestamps?.settings) || 0,
            papers: Number(parsedMeta.sectionTimestamps?.papers) || 0,
            bunk: Number(parsedMeta.sectionTimestamps?.bunk) || 0,
            theme: Number(parsedMeta.sectionTimestamps?.theme) || 0,
            chat: Number(parsedMeta.sectionTimestamps?.chat) || 0,
          };
          deletedPlaylistIdsRef.current = Array.isArray(parsedMeta.deletedPlaylistIds)
            ? parsedMeta.deletedPlaylistIds.filter((x) => typeof x === 'string').slice(-40)
            : [];
        }
      } catch {}
    }

    loadedPlaylistKeyRef.current = userPlaylistStorageKey;
    setUserPlaylists(nextPlaylists);
    setLikedSongs(nextLiked);
    setTasteProfile(nextTaste);
  }, [userPlaylistStorageKey, legacyPlaylistStorageKey, likedSongsStorageKey, tasteProfileStorageKey, currentUser?.name, currentUser?.admissionNo]);

  useEffect(() => {
    if (loadedPlaylistKeyRef.current !== userPlaylistStorageKey) return;
    try {
      localStorage.setItem(userPlaylistStorageKey, JSON.stringify(userPlaylists));
    } catch {}
  }, [userPlaylists, userPlaylistStorageKey]);

  useEffect(() => {
    if (loadedPlaylistKeyRef.current !== userPlaylistStorageKey) return;
    try {
      localStorage.setItem(likedSongsStorageKey, JSON.stringify(likedSongs));
    } catch {}
  }, [likedSongs, likedSongsStorageKey, userPlaylistStorageKey]);

  useEffect(() => {
    if (loadedPlaylistKeyRef.current !== userPlaylistStorageKey) return;
    try {
      localStorage.setItem(tasteProfileStorageKey, JSON.stringify(tasteProfile));
    } catch {}
  }, [tasteProfile, tasteProfileStorageKey, userPlaylistStorageKey]);

  useEffect(() => {
    latestPrefsSnapshotRef.current = sanitizeStudentPrefs({
      userPlaylists,
      deletedPlaylistIds: deletedPlaylistIdsRef.current,
      likedSongs,
      tasteProfile,
      loopMode,
      isShuffleOn,
      playPeakMode,
      upNextQueue,
      userThemeMode,
      revisedPapersMap,
      bunkSgpa: { totalClasses, attendedClasses, mt1Score, mt2Score, taScore, endSemScore },
      chatSessions: sessions.slice(0, 4).map((s) => ({
        id: s.id,
        title: s.title,
        createdAt: s.createdAt,
        messages: s.messages.slice(-14).map((m) => ({
          role: m.role,
          content: m.content.slice(0, 700),
          ...(m.attachmentLabel ? { attachmentLabel: m.attachmentLabel } : {}),
        })),
      })),
      musicSpotlightSeen: typeof window !== 'undefined' && localStorage.getItem(MUSIC_TUTORIAL_SEEN_KEY) === '1',
      sectionTimestamps: prefsTimestampsRef.current,
      updatedAtMs: Math.max(...Object.values(prefsTimestampsRef.current), 0),
    });
  }, [userPlaylists, likedSongs, tasteProfile, loopMode, isShuffleOn, playPeakMode, upNextQueue, userThemeMode, revisedPapersMap, totalClasses, attendedClasses, mt1Score, mt2Score, taScore, endSemScore, sessions]);

  const flushPrefsCloudSyncNow = useCallback(
    (useBeacon = false) => {
      if (isApplyingRemotePrefsRef.current || typeof window === 'undefined' || !navigator.onLine) return;
      const syncAdm = normalizeSyncAdmissionNo(currentUser?.admissionNo);
      if (!syncAdm) return;
      const payloadPrefs = sanitizeStudentPrefs({
        ...latestPrefsSnapshotRef.current,
        deletedPlaylistIds: deletedPlaylistIdsRef.current,
        sectionTimestamps: prefsTimestampsRef.current,
        updatedAtMs: Math.max(...Object.values(prefsTimestampsRef.current), 0),
      });
      const nextHash = JSON.stringify(payloadPrefs);
      if (nextHash === lastCloudPrefsHashRef.current) return;

      const bodyStr = JSON.stringify({ admissionNo: syncAdm, prefs: payloadPrefs });
      if (useBeacon && typeof navigator.sendBeacon === 'function') {
        try {
          const ok = navigator.sendBeacon('/api/student-prefs', new Blob([bodyStr], { type: 'application/json' }));
          if (ok) {
            lastCloudPrefsHashRef.current = nextHash;
            return;
          }
        } catch {}
      }

      fetch('/api/student-prefs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: bodyStr,
        keepalive: true,
      })
        .then((res) => {
          if (res.ok) lastCloudPrefsHashRef.current = nextHash;
        })
        .catch(() => {});
    },
    [currentUser?.admissionNo]
  );

  const schedulePrefsCloudSync = useCallback(
    (domain?: keyof StudentPrefsTimestamps, override?: Partial<StudentSyncedPrefs>) => {
      if (isApplyingRemotePrefsRef.current || typeof window === 'undefined') return;
      const syncAdm = normalizeSyncAdmissionNo(currentUser?.admissionNo);
      if (!syncAdm) return;
      const now = Date.now();
      if (domain) {
        prefsTimestampsRef.current = { ...prefsTimestampsRef.current, [domain]: now };
      }
      try {
        localStorage.setItem(
          `ika_prefs_meta_v1_${syncAdm}`,
          JSON.stringify({
            sectionTimestamps: prefsTimestampsRef.current,
            deletedPlaylistIds: deletedPlaylistIdsRef.current.slice(-40),
          })
        );
      } catch {}

      latestPrefsSnapshotRef.current = sanitizeStudentPrefs({
        ...latestPrefsSnapshotRef.current,
        ...(override || {}),
        deletedPlaylistIds: deletedPlaylistIdsRef.current,
        sectionTimestamps: prefsTimestampsRef.current,
        updatedAtMs: Math.max(...Object.values(prefsTimestampsRef.current), now),
      });

      if (prefsSyncTimerRef.current !== null) {
        window.clearTimeout(prefsSyncTimerRef.current);
      }
      prefsSyncTimerRef.current = window.setTimeout(() => {
        prefsSyncTimerRef.current = null;
        flushPrefsCloudSyncNow(false);
      }, 8000);
    },
    [currentUser?.admissionNo, flushPrefsCloudSyncNow]
  );

  schedulePrefsCloudSyncRef.current = schedulePrefsCloudSync;

  const pullAndMergePrefsNow = useCallback(
    async (force = false) => {
      if (typeof window === 'undefined' || !navigator.onLine) return;
      const syncAdm = normalizeSyncAdmissionNo(currentUser?.admissionNo);
      if (!syncAdm) return;
      const now = Date.now();
      if (!force && now - lastCloudPrefsFetchAtRef.current < 60_000) return;
      lastCloudPrefsFetchAtRef.current = now;
      try {
        const res = await fetch(`/api/student-prefs?admissionNo=${encodeURIComponent(syncAdm)}`, { cache: 'no-store' });
        if (!res.ok) return;
        const data = (await res.json()) as { ok?: boolean; exists?: boolean; prefs?: StudentSyncedPrefs };
        if (!data?.ok || !data.prefs) return;
        const localSnap = sanitizeStudentPrefs({
          ...latestPrefsSnapshotRef.current,
          deletedPlaylistIds: deletedPlaylistIdsRef.current,
          sectionTimestamps: prefsTimestampsRef.current,
        });
        const remoteSnap = sanitizeStudentPrefs(data.prefs);
        const merged = mergeStudentPrefs(localSnap, remoteSnap);

        isApplyingRemotePrefsRef.current = true;
        prefsTimestampsRef.current = merged.sectionTimestamps;
        deletedPlaylistIdsRef.current = merged.deletedPlaylistIds;
        try {
          localStorage.setItem(
            `ika_prefs_meta_v1_${syncAdm}`,
            JSON.stringify({
              sectionTimestamps: merged.sectionTimestamps,
              deletedPlaylistIds: merged.deletedPlaylistIds,
            })
          );
          if (merged.musicSpotlightSeen) {
            localStorage.setItem(MUSIC_TUTORIAL_SEEN_KEY, '1');
          }
        } catch {}

        if (merged.userPlaylists.length > 0) setUserPlaylists(merged.userPlaylists);
        setLikedSongs(merged.likedSongs);
        if (merged.tasteProfile.events.length > 0 || remoteSnap.sectionTimestamps.taste > 0) {
          setTasteProfile(merged.tasteProfile);
        }
        setLoopMode(merged.loopMode);
        loopModeRef.current = merged.loopMode;
        setIsShuffleOn(merged.isShuffleOn);
        isShuffleOnRef.current = merged.isShuffleOn;
        setPlayPeakMode(merged.playPeakMode);
        playPeakModeRef.current = merged.playPeakMode;
        if (merged.upNextQueue.length > 0 || remoteSnap.sectionTimestamps.settings > localSnap.sectionTimestamps.settings) {
          upNextQueueRef.current = merged.upNextQueue;
          setUpNextQueue(merged.upNextQueue);
        }
        if (merged.sectionTimestamps.theme > 0 || remoteSnap.sectionTimestamps.theme > 0) {
          setUserThemeMode(merged.userThemeMode);
          try { localStorage.setItem('ika_portal_theme_v1', merged.userThemeMode); } catch {}
        }
        setRevisedPapersMap(merged.revisedPapersMap);
        try { localStorage.setItem('ika_papers_revised_v1', JSON.stringify(merged.revisedPapersMap)); } catch {}
        if (merged.sectionTimestamps.bunk > 0 || remoteSnap.sectionTimestamps.bunk > 0) {
          setTotalClasses(merged.bunkSgpa.totalClasses);
          setAttendedClasses(merged.bunkSgpa.attendedClasses);
          setMt1Score(merged.bunkSgpa.mt1Score);
          setMt2Score(merged.bunkSgpa.mt2Score);
          setTaScore(merged.bunkSgpa.taScore);
          setEndSemScore(merged.bunkSgpa.endSemScore);
        }
        if (merged.chatSessions.length > 0) {
          setSessions((prev) => {
            const byId = new Map<string, ChatSession>();
            prev.forEach((s) => byId.set(s.id, s));
            merged.chatSessions.forEach((rs) => {
              const cur = byId.get(rs.id);
              if (!cur || rs.messages.length > cur.messages.length) {
                byId.set(rs.id, {
                  id: rs.id,
                  title: rs.title,
                  createdAt: rs.createdAt,
                  messages: rs.messages,
                });
              }
            });
            return Array.from(byId.values()).slice(0, 12);
          });
        }

        lastCloudPrefsHashRef.current = JSON.stringify(remoteSnap);
        prefsLoadedAdmRef.current = syncAdm;
        window.setTimeout(() => {
          isApplyingRemotePrefsRef.current = false;
        }, 120);

        const hasPreexistingLocalData =
          !data.exists &&
          (localSnap.userPlaylists.some((pl) => pl.songs.length > 0 || pl.id !== 'pl-default') ||
            localSnap.likedSongs.length > 0 ||
            localSnap.tasteProfile.events.length > 0 ||
            Object.values(localSnap.revisedPapersMap).some(Boolean));
        if (hasPreexistingLocalData) {
          prefsTimestampsRef.current = {
            ...prefsTimestampsRef.current,
            playlists: prefsTimestampsRef.current.playlists || Date.now(),
            liked: prefsTimestampsRef.current.liked || Date.now(),
            taste: prefsTimestampsRef.current.taste || Date.now(),
            papers: prefsTimestampsRef.current.papers || Date.now(),
          };
          schedulePrefsCloudSync();
        } else {
          const localNewer = JSON.stringify(merged) !== JSON.stringify(remoteSnap);
          if (localNewer && localSnap.updatedAtMs > 0) {
            schedulePrefsCloudSync();
          }
        }
      } catch {
        isApplyingRemotePrefsRef.current = false;
      }
    },
    [currentUser?.admissionNo, schedulePrefsCloudSync]
  );

  // Zero-Auth Cross-Device Sync: initial pull + focus/pagehide flush (zero polling timers!)
  useEffect(() => {
    const syncAdm = normalizeSyncAdmissionNo(currentUser?.admissionNo);
    if (!syncAdm || typeof window === 'undefined') return;

    if (prefsLoadedAdmRef.current !== syncAdm) {
      lastCloudPrefsFetchAtRef.current = 0;
      void pullAndMergePrefsNow(true);
    }

    const onVisibility = () => {
      if (document.visibilityState === 'hidden') {
        flushPrefsCloudSyncNow(true);
      } else if (document.visibilityState === 'visible') {
        void pullAndMergePrefsNow(false);
      }
    };
    const onOnline = () => {
      flushPrefsCloudSyncNow(false);
      void pullAndMergePrefsNow(false);
    };
    const onPageHide = () => flushPrefsCloudSyncNow(true);

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('online', onOnline);
    window.addEventListener('pagehide', onPageHide);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('pagehide', onPageHide);
      if (prefsSyncTimerRef.current !== null) {
        window.clearTimeout(prefsSyncTimerRef.current);
      }
    };
  }, [currentUser?.admissionNo, pullAndMergePrefsNow, flushPrefsCloudSyncNow]);

  // Pull fresh cross-device state when entering activity views (no background timer polling)
  useEffect(() => {
    if (
      currentWindow === 'playlists' ||
      currentWindow === 'bunk_sgpa' ||
      currentWindow === 'papers' ||
      currentWindow === 'chat'
    ) {
      void pullAndMergePrefsNow(false);
    }
  }, [currentWindow, pullAndMergePrefsNow]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const savedRevised = localStorage.getItem('ika_papers_revised_v1');
      if (savedRevised) {
        const parsed = JSON.parse(savedRevised);
        if (parsed && typeof parsed === 'object') setRevisedPapersMap(parsed as Record<string, boolean>);
      }
    } catch {}

    try {
      const savedBunk = localStorage.getItem('ika_bunk_sgpa_v1');
      if (savedBunk) {
        const b = JSON.parse(savedBunk) as Partial<Record<'totalClasses' | 'attendedClasses' | 'mt1Score' | 'mt2Score' | 'taScore' | 'endSemScore', number>>;
        if (typeof b.totalClasses === 'number') setTotalClasses(b.totalClasses);
        if (typeof b.attendedClasses === 'number') setAttendedClasses(b.attendedClasses);
        if (typeof b.mt1Score === 'number') setMt1Score(b.mt1Score);
        if (typeof b.mt2Score === 'number') setMt2Score(b.mt2Score);
        if (typeof b.taScore === 'number') setTaScore(b.taScore);
        if (typeof b.endSemScore === 'number') setEndSemScore(b.endSemScore);
      }
    } catch {}
    bunkSgpaLoadedRef.current = true;

    const syncOfflineIds = () => setOfflineCachedSongIds(getOfflineCachedSongIds());
    syncOfflineIds();
    window.addEventListener('ika:offline-updated', syncOfflineIds);

    const runFastOfflineWarmup = () => {
      if (!navigator.onLine) return;
      if (!localStorage.getItem('campus_user') && !sessionStorage.getItem('campus_tab_user')) return;
      const uploadUrls = getUploadDocumentUrls(tileUploadsRef.current);
      uploadUrls.forEach((u) => warmedUploadUrlsRef.current.add(u));
      const priorityUserSongs = [
        ...latestPrefsSnapshotRef.current.likedSongs,
        ...latestPrefsSnapshotRef.current.userPlaylists.flatMap((pl) => pl.songs),
      ].filter(isCleanSong);
      const allSongs = getAllCleanCatalogSongs();
      void captureAndWarmFullOfflineExperience(
        allSongs,
        uploadUrls,
        (done, total) => {
          setOfflineCachedSongIds(getOfflineCachedSongIds());
          if (done < total) {
            setOfflineSyncStatus(`Offline Pack: ${done}/${total}`);
          } else {
            setOfflineSyncStatus('');
          }
        },
        priorityUserSongs
      );
    };

    const idleTimer = window.setTimeout(runFastOfflineWarmup, 50);
    window.addEventListener('online', runFastOfflineWarmup);

    return () => {
      window.removeEventListener('ika:offline-updated', syncOfflineIds);
      window.removeEventListener('online', runFastOfflineWarmup);
      window.clearTimeout(idleTimer);
    };
  }, [currentUser?.admissionNo]);

  // Priority cache newly fetched/uploaded files immediately when tileUploads updates online
  useEffect(() => {
    if (typeof window === 'undefined' || !navigator.onLine || tileUploads.length === 0) return;
    const missingUrls = getUploadDocumentUrls(tileUploads).filter((u) => !warmedUploadUrlsRef.current.has(u));
    if (missingUrls.length === 0) return;
    missingUrls.forEach((u) => warmedUploadUrlsRef.current.add(u));
    void cacheDocListWithConcurrency(missingUrls, 6);
  }, [tileUploads]);

  // Cache personal playlist & Liked Songs tracks right away online
  useEffect(() => {
    if (typeof window === 'undefined' || !navigator.onLine) return;
    const cachedSet = getOfflineCachedSongIds();
    const uncachedPersonal = [
      ...likedSongs,
      ...userPlaylists.flatMap((p) => p.songs),
    ].filter((s) => s?.id && isCleanSong(s) && !cachedSet.has(s.id));
    if (uncachedPersonal.length === 0) return;
    let cancelled = false;
    let idx = 0;
    const worker = async () => {
      while (!cancelled && idx < uncachedPersonal.length && navigator.onLine) {
        const cur = uncachedPersonal[idx++];
        await cacheSongAudioOffline(cur);
      }
    };
    void Promise.allSettled(Array.from({ length: Math.min(6, uncachedPersonal.length) }, () => worker()));
    return () => {
      cancelled = true;
    };
  }, [likedSongs, userPlaylists]);

  const initialBunkSerializedRef = useRef<string | null>(null);
  useEffect(() => {
    if (!bunkSgpaLoadedRef.current || typeof window === 'undefined') return;
    const serialized = JSON.stringify({ totalClasses, attendedClasses, mt1Score, mt2Score, taScore, endSemScore });
    try {
      localStorage.setItem('ika_bunk_sgpa_v1', serialized);
    } catch {}
    if (initialBunkSerializedRef.current === null) {
      initialBunkSerializedRef.current = serialized;
      return;
    }
    if (isApplyingRemotePrefsRef.current) {
      initialBunkSerializedRef.current = serialized;
      return;
    }
    if (serialized !== initialBunkSerializedRef.current) {
      initialBunkSerializedRef.current = serialized;
      schedulePrefsCloudSync('bunk');
    }
  }, [totalClasses, attendedClasses, mt1Score, mt2Score, taScore, endSemScore, schedulePrefsCloudSync]);

  const togglePaperRevised = useCallback((paperId: string) => {
    setRevisedPapersMap((prev) => {
      const next = { ...prev, [paperId]: !prev[paperId] };
      try {
        localStorage.setItem('ika_papers_revised_v1', JSON.stringify(next));
      } catch {}
      schedulePrefsCloudSync('papers');
      return next;
    });
  }, [schedulePrefsCloudSync]);

  useEffect(() => {
    return () => {
      if (musicTutorialTimerRef.current) {
        window.clearTimeout(musicTutorialTimerRef.current);
      }
    };
  }, []);

  const triggerMusicSpotlightForPlay = useCallback((songTitle: string): boolean => {
    try {
      if (localStorage.getItem(MUSIC_TUTORIAL_SEEN_KEY) === '1') {
        return false;
      }
      // Never pop up spotlight tutorial while student is studying PDFs, papers or assignments
      if (
        inAppViewerDocRef.current ||
        currentWindowRef.current === 'papers' ||
        currentWindowRef.current === 'assignments'
      ) {
        return false;
      }
      localStorage.setItem(MUSIC_TUTORIAL_SEEN_KEY, '1');
      schedulePrefsCloudSync('settings');
    } catch {}
    if (musicTutorialTimerRef.current) {
      window.clearTimeout(musicTutorialTimerRef.current);
    }
    setMusicSpotlightSongTitle(songTitle);
    musicTutorialTimerRef.current = window.setTimeout(() => {
      setMusicSpotlightStep(0);
      setMusicSpotlightOpen(true);
    }, 360);
    return true;
  }, []);

  const handleMusicSpotlightStepChange = useCallback((nextIdx: number) => {
    const clamped = Math.max(0, Math.min(MUSIC_SPOTLIGHT_STEPS.length - 1, nextIdx));
    const targetStep = MUSIC_SPOTLIGHT_STEPS[clamped];
    if (targetStep?.scope === 'studio') {
      setCurrentWindow('playlists');
    } else if (targetStep?.scope === 'chatbar') {
      setCurrentWindow('chat');
    }
    setMusicSpotlightStep(clamped);
  }, []);

  const startMusic = useCallback(() => {
    userMutedBgmRef.current = false;
    bgmAutoActiveRef.current = true;
    if (songAudioRef.current && !songAudioRef.current.paused) {
      songAudioRef.current.pause();
    }
    ytPlayerRef.current?.pauseVideo?.();
    setIsTrackPlaying(false);
    if (audioRef.current) {
      audioRef.current.play().then(() => setIsMusicPlaying(true)).catch(() => {});
    }
  }, []);

  const pauseMusic = useCallback(() => {
    userMutedBgmRef.current = true;
    bgmAutoActiveRef.current = false;
    if (audioRef.current) {
      audioRef.current.pause();
      setIsMusicPlaying(false);
    }
  }, []);

  const toggleMusic = useCallback(() => {
    if (isMusicPlaying) pauseMusic();
    else startMusic();
  }, [isMusicPlaying, pauseMusic, startMusic]);

  // Keep Death Note BGM paused whenever any song is loaded/paused/interrupted or user leaves the site for another app
  useEffect(() => {
    if (bgmResumeTimerRef.current !== null) {
      window.clearTimeout(bgmResumeTimerRef.current);
      bgmResumeTimerRef.current = null;
    }
    if (isTrackPlaying || playingTrack !== null) {
      if (audioRef.current && !audioRef.current.paused) {
        audioRef.current.pause();
        setIsMusicPlaying(false);
      }
      return;
    }
    if (
      !isTrackLoading &&
      currentUser &&
      currentWindow !== 'boss_intro' &&
      !showWebsiteAudioPrompt &&
      !showAgrimaPixelReveal &&
      bgmAutoActiveRef.current &&
      !userMutedBgmRef.current &&
      (typeof document === 'undefined' || !document.hidden)
    ) {
      bgmResumeTimerRef.current = window.setTimeout(() => {
        const songActive = Boolean(songAudioRef.current && !songAudioRef.current.paused);
        const isPageHidden = typeof document !== 'undefined' && document.hidden;
        if (!isPageHidden && !songActive && !playingTrackRef.current && audioRef.current && audioRef.current.paused && !userMutedBgmRef.current) {
          audioRef.current.play().then(() => setIsMusicPlaying(true)).catch(() => {});
        }
      }, 320);
    }
    return () => {
      if (bgmResumeTimerRef.current !== null) {
        window.clearTimeout(bgmResumeTimerRef.current);
        bgmResumeTimerRef.current = null;
      }
    };
  }, [isTrackPlaying, playingTrack, isTrackLoading, currentUser, currentWindow, showWebsiteAudioPrompt, showAgrimaPixelReveal]);

  // Pause Death Note BGM cleanly & clear auto-resume when user leaves the website (never blast when another app's media stops)
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) {
        bgmAutoActiveRef.current = false;
        if (audioRef.current && !audioRef.current.paused) {
          audioRef.current.pause();
          setIsMusicPlaying(false);
        }
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  const startYouTubeAudioTrack = useCallback(
    async (videoId: string, startSec: number, endSec?: number): Promise<void> => {
      if (typeof window === 'undefined') return;
      const win = window as unknown as {
        YT?: {
          Player?: new (
            el: HTMLElement,
            opts: Record<string, unknown>
          ) => NonNullable<typeof ytPlayerRef.current>;
          PlayerState?: { PLAYING: number; PAUSED: number; ENDED: number };
        };
        onYouTubeIframeAPIReady?: () => void;
      };

      const ensureYtApi = () =>
        new Promise<void>((resolve, reject) => {
          if (win.YT?.Player) {
            resolve();
            return;
          }
          const existing = document.getElementById('yt-iframe-api-script');
          if (!existing) {
            const tag = document.createElement('script');
            tag.id = 'yt-iframe-api-script';
            tag.src = 'https://www.youtube.com/iframe_api';
            tag.onerror = () => reject(new Error('YouTube API failed to load'));
            document.head.appendChild(tag);
          }
          let settled = false;
          let pollId = 0;
          let timeoutId = 0;
          const finish = (err?: Error) => {
            if (settled) return;
            settled = true;
            if (pollId) window.clearInterval(pollId);
            if (timeoutId) window.clearTimeout(timeoutId);
            if (err) reject(err);
            else resolve();
          };
          const prevCb = win.onYouTubeIframeAPIReady;
          win.onYouTubeIframeAPIReady = () => {
            prevCb?.();
            finish();
          };
          pollId = window.setInterval(() => {
            if (win.YT?.Player) {
              finish();
            }
          }, 120);
          timeoutId = window.setTimeout(() => {
            if (win.YT?.Player) finish();
            else finish(new Error('YouTube API timeout'));
          }, 6000);
        });

      await ensureYtApi();
      const PlayerCtor = win.YT?.Player;
      const host = ytContainerRef.current;
      if (!PlayerCtor || !host) throw new Error('Player host missing');

      if (ytPlayerRef.current?.loadVideoById) {
        ytPlayerRef.current.setVolume?.(Math.round(trackVolume * 100));
        ytPlayerRef.current.loadVideoById({ videoId, startSeconds: startSec, endSeconds: endSec });
        ytPlayerRef.current.playVideo?.();
        return;
      }

      await new Promise<void>((resolve) => {
        host.innerHTML = '';
        const mountNode = document.createElement('div');
        host.appendChild(mountNode);
        ytPlayerRef.current = new PlayerCtor(mountNode, {
          height: '1',
          width: '1',
          videoId,
          playerVars: {
            autoplay: 1,
            controls: 0,
            rel: 0,
            playsinline: 1,
            start: startSec,
          },
          events: {
            onReady: (ev: { target?: NonNullable<typeof ytPlayerRef.current> }) => {
              ev.target?.setVolume?.(Math.round(trackVolume * 100));
              ev.target?.playVideo?.();
              const dur = ev.target?.getDuration?.();
              if (dur && dur > 30) setTrackDuration(dur);
              resolve();
            },
            onStateChange: (ev: { data?: number; target?: NonNullable<typeof ytPlayerRef.current> }) => {
              const states = win.YT?.PlayerState;
              if (!states) return;
              if (ev.data === states.PLAYING) {
                setIsTrackPlaying(true);
                const dur = ev.target?.getDuration?.();
                if (dur && dur > 30) setTrackDuration(dur);
              } else if (ev.data === states.PAUSED) {
                setIsTrackPlaying(false);
              } else if (ev.data === states.ENDED && activeEngineRef.current === 'youtube') {
                setIsTrackPlaying(false);
                playNextRef.current(true);
              }
            },
          },
        });
      });
    },
    [trackVolume]
  );

  const isSearchAutoRadioRef = useRef<boolean>(false);
  const recentWorldSongIdsRef = useRef<string[]>([]);
  const worldRadioBusyRef = useRef<boolean>(false);

  const playSongOnSite = useCallback(
    async (
      song: QueueSong,
      queue?: QueueSong[],
      opts?: {
        allowExplicitUserRequest?: boolean;
        countExplicitTaste?: boolean;
        lockQueue?: boolean;
        queueLabel?: string;
        skipOfflineCache?: boolean;
        sourceOrigin?: 'search' | 'collection';
      }
    ) => {
      const allowExplicit = Boolean(opts?.allowExplicitUserRequest);
      const isCuratedMoodSong = Boolean(
        song.moodId && STUDENT_MOOD_PLAYLISTS.some((m) => m.id === song.moodId)
      );
      const isLikedOrCustomPlaylistSong =
        likedSongs.some((s) => s.id === song.id) ||
        userPlaylists.some((p) => p.songs.some((x) => x.id === song.id));
      // Track if playback originated from live Search or World Radio so track-end spins a fresh global song!
      if (opts?.sourceOrigin === 'search' || allowExplicit) {
        isSearchAutoRadioRef.current = true;
      } else if (opts?.sourceOrigin === 'collection' || opts?.lockQueue === true) {
        isSearchAutoRadioRef.current = false;
      }
      // Track recent songs to avoid repeats in World Radio
      if (song?.id) {
        recentWorldSongIdsRef.current = [
          song.id,
          ...recentWorldSongIdsRef.current.filter((id) => id !== song.id),
        ].slice(0, 30);
      }
      // Never cache random/auto-radio songs offline; only cache explicitly clicked search plays, Liked, custom & curated moods!
      const shouldCacheThisSong =
        !opts?.skipOfflineCache &&
        !song.id.startsWith('world-auto-') &&
        (allowExplicit || isCuratedMoodSong || isLikedOrCustomPlaylistSong);
      if (typeof opts?.lockQueue === 'boolean') {
        queueLockedRef.current = opts.lockQueue;
        queueLabelRef.current = opts.queueLabel || '';
      } else if (allowExplicit) {
        queueLockedRef.current = false;
        queueLabelRef.current = '';
      }
      if (opts?.countExplicitTaste && song && isCleanSong(song)) {
        listenedTasteRecordedRef.current.add(song.id);
        setTasteProfile((prev) => {
          const updated = recordTasteSignal(prev, song, 2);
          if (updated !== prev) schedulePrefsCloudSync('taste', { tasteProfile: updated });
          return updated;
        });
      }
      if (queue && queue.length > 0) {
        songQueueRef.current = allowExplicit
          ? [song, ...queue.filter((x) => x.id !== song.id && isCleanSong(x))]
          : queue.filter(isCleanSong);
        setPlayingQueue(songQueueRef.current);
      } else {
        songQueueRef.current = [song];
        setPlayingQueue([song]);
      }
      bgmAutoActiveRef.current = false;
      if (audioRef.current && !audioRef.current.paused) {
        audioRef.current.pause();
        setIsMusicPlaying(false);
      }

      setTrackError('');
      setIsTrackLoading(true);

      const audioEl = songAudioRef.current;
      const cachedInfo = songFetchCacheRef.current[song.id];
      const syncMemBlobUrl = getMemoryOfflineAudioUrl(song.id);

      // Synchronously prime HTMLAudioElement inside user tap gesture when async lookup is needed
      if (!syncMemBlobUrl && audioEl && !audioEl.src) {
        try {
          audioEl.src = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';
          void audioEl.play().catch(() => {});
          audioEl.pause();
        } catch {}
      }

      try {
        const offlineBlobUrl = syncMemBlobUrl || (await resolveOfflineSongBlobUrl(song));
        let info = cachedInfo;
        if (offlineBlobUrl) {
          info = {
            song,
            previewUrl: offlineBlobUrl,
            artworkUrl: cachedInfo?.artworkUrl,
            trackName: cachedInfo?.trackName || song.title,
            artistName: cachedInfo?.artistName || song.artist,
            collectionName: cachedInfo?.collectionName || song.sourceInfo || 'Offline Mix',
            durationSec: cachedInfo?.durationSec || 210,
            peakStartSec: cachedInfo?.peakStartSec ?? 0,
            clipDurationSec: cachedInfo?.clipDurationSec ?? 131,
            sourceProvider: 'jiosaavn',
          };
        } else if (!info || (typeof navigator !== 'undefined' && !navigator.onLine)) {
          if (typeof navigator !== 'undefined' && !navigator.onLine) {
            if (offlineCachedSongIds.has(song.id)) {
              info = {
                song,
                previewUrl: buildOfflineAudioCachePath(song),
                trackName: song.title,
                artistName: song.artist,
                collectionName: song.sourceInfo || 'Offline Mix',
                durationSec: 210,
                peakStartSec: 0,
                clipDurationSec: 210,
                sourceProvider: 'jiosaavn',
              };
            } else {
              // Offline fallback: stay inside locked playlist/Liked Songs; only mix across playlists if unlocked
              const queueCachedAlt = songQueueRef.current.find(
                (qItem) =>
                  qItem.id !== song.id &&
                  (Boolean(getMemoryOfflineAudioUrl(qItem.id)) || offlineCachedSongIds.has(qItem.id))
              );
              const interPool = queueLockedRef.current
                ? []
                : buildOfflineInterPlaylistQueue(
                    offlineCachedSongIds,
                    userPlaylists,
                    likedSongs,
                    tasteProfile,
                    new Set([song.id]),
                    32
                  );
              const nextCached = queueCachedAlt || interPool[0];
              if (nextCached && nextCached.id !== song.id) {
                const nextUrl = getMemoryOfflineAudioUrl(nextCached.id) || (await resolveOfflineSongBlobUrl(nextCached));
                if (nextUrl || offlineCachedSongIds.has(nextCached.id)) {
                  const nextQueue = queueLockedRef.current
                    ? songQueueRef.current
                    : interPool.length > 0
                    ? interPool
                    : songQueueRef.current;
                  songQueueRef.current = nextQueue;
                  setPlayingQueue(nextQueue);
                  showMusicActionToast(`📴 Skipped uncached track • Playing "${nextCached.title}" (${queueLockedRef.current && queueLabelRef.current ? queueLabelRef.current : nextCached.moodName || 'Offline Mix'})`);
                  void playSongOnSite(nextCached, nextQueue, {
                    lockQueue: queueLockedRef.current,
                    queueLabel: queueLabelRef.current,
                  });
                  return;
                }
              }
              throw new Error('Track not yet cached offline');
            }
          } else {
            const persistedMeta = getPersistedSongMeta(song.id);
            if (persistedMeta && (persistedMeta.previewUrl || persistedMeta.youtubeVideoId)) {
              info = {
                song,
                previewUrl: toLiteCdnAudioUrl(persistedMeta.previewUrl),
                youtubeVideoId: persistedMeta.youtubeVideoId,
                artworkUrl: persistedMeta.artworkUrl || song.artworkUrl,
                trackName: persistedMeta.trackName || song.title,
                artistName: persistedMeta.artistName || song.artist,
                collectionName: persistedMeta.collectionName || song.sourceInfo,
                durationSec: persistedMeta.durationSec || 200,
                peakStartSec: persistedMeta.peakStartSec ?? 0,
                clipDurationSec: persistedMeta.clipDurationSec ?? 131,
                sourceProvider: persistedMeta.sourceProvider || 'jiosaavn',
              };
              songFetchCacheRef.current[song.id] = info;
              if (info.previewUrl && shouldCacheThisSong) {
                void cacheSongAudioOffline(song, info.previewUrl, false);
              }
            } else {
              try {
                const params = new URLSearchParams({
                  q: song.query,
                  title: song.title,
                  artist: song.artist,
                  lite: '1',
                  ...(allowExplicit ? { userRequested: '1' } : {}),
                });
                const res = await fetch(`/api/song-preview?${params.toString()}`);
                const data = (await res.json()) as {
                  ok?: boolean;
                  previewUrl?: string;
                  youtubeVideoId?: string;
                  artworkUrl?: string;
                  trackName?: string;
                  artistName?: string;
                  collectionName?: string;
                  durationSec?: number;
                  peakStartSec?: number;
                  clipDurationSec?: number;
                  sourceProvider?: 'jiosaavn' | 'youtube' | 'itunes';
                };
                if (!res.ok || !data.ok || (!data.previewUrl && !data.youtubeVideoId)) {
                  throw new Error('Audio stream not found for this song');
                }
                const liteUrlRaw = toLiteCdnAudioUrl(data.previewUrl);
                const liteUrl =
                  !shouldCacheThisSong && liteUrlRaw && liteUrlRaw.includes('/api/song-preview') && !liteUrlRaw.includes('nocache=1')
                    ? `${liteUrlRaw}${liteUrlRaw.includes('?') ? '&' : '?'}nocache=1`
                    : liteUrlRaw;
                info = {
                  song,
                  previewUrl: liteUrl,
                  youtubeVideoId: data.youtubeVideoId,
                  artworkUrl: data.artworkUrl,
                  trackName: data.trackName || song.title,
                  artistName: data.artistName || song.artist,
                  collectionName: data.collectionName || song.sourceInfo,
                  durationSec: data.durationSec || 200,
                  peakStartSec: data.peakStartSec ?? 0,
                  clipDurationSec: data.clipDurationSec ?? 131,
                  sourceProvider: data.sourceProvider || 'jiosaavn',
                };
                songFetchCacheRef.current[song.id] = info;
                if (shouldCacheThisSong) {
                  persistSongMeta(song.id, info);
                  if (info.previewUrl) {
                    void cacheSongAudioOffline(song, info.previewUrl, false);
                  }
                }
              } catch (fetchErr) {
              const fallbackBlob = await resolveOfflineSongBlobUrl(song);
              if (fallbackBlob) {
                info = {
                  song,
                  previewUrl: fallbackBlob,
                  trackName: song.title,
                  artistName: song.artist,
                  collectionName: song.sourceInfo || 'Offline Cache',
                  durationSec: 210,
                  peakStartSec: 0,
                  clipDurationSec: 210,
                  sourceProvider: 'jiosaavn',
                };
              } else {
                throw fetchErr;
              }
            }
            }
          }
        }

        setPlayingTrack(info);
        playingTrackRef.current = info;
        liveActivityRef.current.playingSong = `${info.song.title} — ${info.artistName} (Playing • Repeat:${loopMode})`.slice(0, 80);
        trackLiveActivity('Music Playback', `Playing: ${info.song.title} (${info.artistName})`, currentWindowRef.current, true);
        const startOffset =
          playPeakModeRef.current && (info.peakStartSec || 0) > 0 && (info.durationSec || 0) > 45
            ? info.peakStartSec || 0
            : 0;
        const clipLen = info.clipDurationSec || 131;
        peakWindowEndRef.current =
          playPeakModeRef.current && (info.durationSec || 0) > 45
            ? startOffset + clipLen
            : null;
        peakAutoAdvancedRef.current = false;
        setTrackDuration(info.durationSec || 200);
        setTrackCurrentTime(startOffset);

        if (info.youtubeVideoId && (info.sourceProvider === 'youtube' || !info.previewUrl)) {
          activeEngineRef.current = 'youtube';
          if (audioEl && !audioEl.paused) audioEl.pause();
          await startYouTubeAudioTrack(info.youtubeVideoId, startOffset, peakWindowEndRef.current ?? undefined);
          setIsTrackPlaying(true);
          return 'played' as const;
        } else if (audioEl && info.previewUrl) {
          activeEngineRef.current = 'html5';
          ytPlayerRef.current?.pauseVideo?.();
          const isSameSrc = audioEl.src === info.previewUrl;
          pendingSeekSecRef.current = startOffset;
          if (!isSameSrc) {
            audioEl.src = info.previewUrl;
            audioEl.load();
          } else if (audioEl.readyState >= 1) {
            audioEl.currentTime = startOffset;
            pendingSeekSecRef.current = null;
          }
          audioEl.volume = trackVolume;
          await audioEl.play();
          if (pendingSeekSecRef.current !== null && audioEl.readyState >= 1) {
            audioEl.currentTime = pendingSeekSecRef.current;
            pendingSeekSecRef.current = null;
          }
          setIsTrackPlaying(true);
          return 'played' as const;
        }
        return 'failed' as const;
      } catch (err) {
        setIsTrackPlaying(false);
        const errName = err instanceof Error ? err.name : '';
        if (errName === 'NotAllowedError') {
          setTrackError('Tap ▶ Play again to allow audio playback in your browser.');
          return 'autoplay_blocked' as const;
        } else {
          setTrackError('In-site audio stream unavailable — use Spotify / YouTube buttons to play the full track.');
          return 'failed' as const;
        }
      } finally {
        setIsTrackLoading(false);
      }
    },
    [trackVolume, startYouTubeAudioTrack, offlineCachedSongIds, userPlaylists, likedSongs, tasteProfile, showMusicActionToast, schedulePrefsCloudSync]
  );

  useEffect(() => {
    const runRemoteSong = async (cmd: RemoteSongCommandPayload, forceBypassDedupe = false) => {
      if (!cmd || isBoss) return;
      const incomingId = Number(cmd.id || 0);
      if (!forceBypassDedupe) {
        if (incomingId > 0 && incomingId === lastForcedSongIdRef.current) return;
        if (incomingId > 0) {
          lastForcedSongIdRef.current = incomingId;
          try {
            localStorage.setItem('ika_seen_song_cmd_id_v1', String(incomingId));
          } catch {}
        }
      }

      if (cmd.stopPlayback) {
        pendingAutoplaySongCmdRef.current = null;
        if (songAudioRef.current && !songAudioRef.current.paused) songAudioRef.current.pause();
        ytPlayerRef.current?.pauseVideo?.();
        setIsTrackPlaying(false);
        liveActivityRef.current.playingSong = '';
        trackLiveActivity('Remote DJ', 'Playback paused by Boss ikA', currentWindowRef.current, true);
        showMusicActionToast('⏹️ Playback paused remotely by Boss ikA');
        return;
      }

      const songId = cmd.songId || `boss-dj-${incomingId || Date.now()}`;
      const dynamicSong: QueueSong = {
        id: songId,
        title: cmd.title || cmd.query || 'Boss ikA Track',
        artist: cmd.artist || 'Boss ikA DJ',
        sourceInfo: cmd.sourceInfo || 'Boss ikA Remote DJ',
        industry: 'Hindi Singles',
        query: cmd.query || `${cmd.title} ${cmd.artist}`.trim(),
        moodName: 'Boss Remote DJ',
        moodIcon: '🎛️',
      };
      if (cmd.previewUrl || cmd.youtubeVideoId) {
        songFetchCacheRef.current[songId] = {
          song: dynamicSong,
          previewUrl: cmd.previewUrl,
          youtubeVideoId: cmd.youtubeVideoId,
          artworkUrl: cmd.artworkUrl,
          trackName: dynamicSong.title,
          artistName: dynamicSong.artist,
          collectionName: dynamicSong.sourceInfo,
          durationSec: cmd.durationSec || 210,
          peakStartSec: cmd.peakStartSec ?? 0,
          clipDurationSec: cmd.clipDurationSec ?? 131,
          sourceProvider: cmd.sourceProvider || 'jiosaavn',
        };
      }
      const allClean = getAllCleanCatalogSongs();
      const queue = [dynamicSong, ...allClean.filter((s) => s.id !== dynamicSong.id).slice(0, 4)];
      const outcome = await playSongOnSite(dynamicSong, queue, {
        allowExplicitUserRequest: true,
        countExplicitTaste: false,
      });
      if (outcome === 'autoplay_blocked') {
        pendingAutoplaySongCmdRef.current = cmd;
        showMusicActionToast(`🎛️ Boss DJ queued "${dynamicSong.title}" — tap anywhere to start!`);
      } else if (outcome === 'played') {
        pendingAutoplaySongCmdRef.current = null;
        showMusicActionToast(`🎛️ Boss ikA DJ playing "${dynamicSong.title}"`);
      }
    };

    remoteSongExecutorRef.current = (cmd) => runRemoteSong(cmd, false);

    const onGestureResume = () => {
      const pending = pendingAutoplaySongCmdRef.current;
      if (!pending || isBoss) return;
      pendingAutoplaySongCmdRef.current = null;
      void runRemoteSong(pending, true);
    };
    window.addEventListener('pointerdown', onGestureResume);
    window.addEventListener('keydown', onGestureResume);
    return () => {
      window.removeEventListener('pointerdown', onGestureResume);
      window.removeEventListener('keydown', onGestureResume);
    };
  }, [isBoss, playSongOnSite, showMusicActionToast, trackLiveActivity]);

  const syncPreFedMixesOffline = useCallback(
    async (customSongs?: QueueSong[]) => {
      if (isSyncingOfflineRef.current) return;
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        showMusicActionToast('Connect once to sync pre-fed mixes for offline playback.');
        return;
      }
      isSyncingOfflineRef.current = true;
      const targets = customSongs && customSongs.length > 0 ? customSongs : getAllCleanCatalogSongs();
      setOfflineSyncStatus(`Syncing 0/${targets.length}...`);
      try {
        const synced = await warmPreFedPlaylistsOffline(targets, (done, total) => {
          setOfflineSyncStatus(`Syncing ${done}/${total}...`);
          setOfflineCachedSongIds(getOfflineCachedSongIds());
        });
        setOfflineCachedSongIds(getOfflineCachedSongIds());
        showMusicActionToast(`📴 ${synced} tracks cached — pre-fed playlists ready offline!`);
      } finally {
        isSyncingOfflineRef.current = false;
        setOfflineSyncStatus('');
      }
    },
    [showMusicActionToast]
  );

  const toggleTrackPlayPause = useCallback(() => {
    if (!playingTrack) return;
    if (activeEngineRef.current === 'youtube' && ytPlayerRef.current) {
      if (isTrackPlaying) {
        ytPlayerRef.current.pauseVideo?.();
        setIsTrackPlaying(false);
      } else {
        if (audioRef.current && !audioRef.current.paused) {
          audioRef.current.pause();
          setIsMusicPlaying(false);
        }
        ytPlayerRef.current.playVideo?.();
        setIsTrackPlaying(true);
      }
      return;
    }
    const audioEl = songAudioRef.current;
    if (!audioEl) return;
    if (audioEl.paused) {
      if (audioRef.current && !audioRef.current.paused) {
        audioRef.current.pause();
        setIsMusicPlaying(false);
      }
      audioEl.play().then(() => setIsTrackPlaying(true)).catch(() => {});
    } else {
      audioEl.pause();
      setIsTrackPlaying(false);
    }
  }, [playingTrack, isTrackPlaying]);

  const restartCurrentTrack = useCallback(() => {
    const info = playingTrackRef.current;
    if (!info) return;
    const isPeak = Boolean(
      playPeakModeRef.current && (info.peakStartSec || 0) > 0 && (info.durationSec || 0) > 45
    );
    const startOffset = isPeak ? info.peakStartSec || 0 : 0;
    peakAutoAdvancedRef.current = false;
    setTrackCurrentTime(startOffset);

    if (activeEngineRef.current === 'youtube' && ytPlayerRef.current) {
      ytPlayerRef.current.seekTo?.(startOffset, true);
      ytPlayerRef.current.playVideo?.();
      setIsTrackPlaying(true);
      return;
    }
    const el = songAudioRef.current;
    if (!el) return;
    if (el.readyState >= 1) {
      el.currentTime = startOffset;
    }
    el.play().then(() => setIsTrackPlaying(true)).catch(() => {});
  }, []);

  const playRandomWorldSong = useCallback(
    async (excludeIds: string[] = []): Promise<boolean> => {
      if (worldRadioBusyRef.current) return false;
      if (typeof navigator !== 'undefined' && !navigator.onLine) return false;
      worldRadioBusyRef.current = true;
      try {
        const WORLD_SEEDS = [
          'Arijit Singh best songs',
          'Shreya Ghoshal hits',
          'The Weeknd top hits',
          'Taylor Swift popular songs',
          'Diljit Dosanjh hits',
          'Karan Aujla top songs',
          'Coke Studio Pakistan hits',
          'AR Rahman classics',
          'Bruno Mars hits',
          'Coldplay best songs',
          'Atif Aslam hits',
          'AP Dhillon songs',
          'Anuv Jain indie hits',
          'Prateek Kuhad songs',
          'Dua Lipa pop hits',
          'Ed Sheeran best songs',
          'KK evergreen hits',
          'Sonu Nigam classics',
          'Pritam Bollywood hits',
          'Billie Eilish songs',
          'Punjabi romantic hits',
          'Hindi lofi chill songs',
          'Kishore Kumar classics',
          'Post Malone hits',
        ];
        const skipSet = new Set([...recentWorldSongIdsRef.current, ...excludeIds]);
        for (let attempt = 0; attempt < 2; attempt++) {
          const seed = WORLD_SEEDS[Math.floor(Math.random() * WORLD_SEEDS.length)];
          const res = await fetch(`/api/song-preview?q=${encodeURIComponent(seed)}&mode=search&limit=12`);
          if (!res.ok) continue;
          const data = (await res.json()) as {
            ok?: boolean;
            results?: Array<{
              id?: string;
              title?: string;
              artist?: string;
              query?: string;
              artworkUrl?: string;
              sourceInfo?: string;
            }>;
          };
          const candidates = (Array.isArray(data.results) ? data.results : []).filter((r) => {
            if (!r?.title) return false;
            const tempId = r.id || `world-${r.title}-${r.artist || ''}`.toLowerCase().replace(/[^a-z0-9]+/g, '-');
            return !skipSet.has(tempId) && (!r.id || !skipSet.has(r.id));
          });
          if (candidates.length === 0) continue;
          const pick = candidates[Math.floor(Math.random() * candidates.length)];
          const worldSong: QueueSong = {
            id: `world-auto-${pick.id || Date.now()}`,
            title: pick.title || 'World Radio Track',
            artist: pick.artist || 'Global Artist',
            query: pick.query || `${pick.title} ${pick.artist || ''}`.trim(),
            industry: /weeknd|taylor|bruno|coldplay|dua|ed sheeran|billie|post malone/i.test(seed)
              ? 'English Famous'
              : 'Hindi Singles',
            moodName: 'World Radio',
            moodIcon: '🌍',
            sourceInfo: pick.sourceInfo || '🌍 Random World Radio (Not Cached)',
            artworkUrl: pick.artworkUrl,
          };
          if (!isCleanSong(worldSong)) continue;
          showMusicActionToast(`🌍 World Radio: "${worldSong.title}" — ${worldSong.artist} (stream only, not cached)`);
          await playSongOnSite(worldSong, [worldSong], {
            allowExplicitUserRequest: false,
            skipOfflineCache: true,
            sourceOrigin: 'search',
            lockQueue: false,
            queueLabel: 'World Radio',
          });
          return true;
        }
        return false;
      } catch {
        return false;
      } finally {
        worldRadioBusyRef.current = false;
      }
    },
    [playSongOnSite, showMusicActionToast]
  );

  const advanceOrLoopTrack = useCallback(
    (fromAutoEnd = false) => {
      const activeTrack = playingTrackRef.current;
      const isOffline = typeof navigator !== 'undefined' && !navigator.onLine;
      // Early-skip taste refinement: if manually skipped within first 22s, gently down-weight that vibe
      if (!fromAutoEnd && activeTrack && isCleanSong(activeTrack.song) && trackCurrentTime > 0 && trackCurrentTime < Math.min(22, (trackDuration || 180) * 0.25)) {
        setTasteProfile((prev) => {
          const updated = recordTasteSignal(prev, activeTrack.song, -1);
          if (updated !== prev) schedulePrefsCloudSync('taste');
          return updated;
        });
      }

      if (fromAutoEnd && loopModeRef.current === 'one' && activeTrack) {
        restartCurrentTrack();
        return;
      }

      // If current song was started from Search or World Radio (and user didn't put Repeat-One),
      // auto-spin a random fresh song from anywhere in the world — NEVER cached offline!
      if (
        !isOffline &&
        !queueLockedRef.current &&
        isSearchAutoRadioRef.current &&
        (fromAutoEnd || upNextQueueRef.current.length === 0)
      ) {
        if (upNextQueueRef.current.length === 0) {
          void playRandomWorldSong(activeTrack ? [activeTrack.song.id] : []);
          return;
        }
      }

      if (upNextQueueRef.current.length > 0) {
        const idxNext = isOffline
          ? upNextQueueRef.current.findIndex((s) => offlineCachedSongIds.has(s.id) || Boolean(getMemoryOfflineAudioUrl(s.id)))
          : 0;
        if (idxNext >= 0) {
          const nextQueued = upNextQueueRef.current[idxNext];
          const rest = upNextQueueRef.current.filter((_, idx) => idx !== idxNext);
          upNextQueueRef.current = rest;
          setUpNextQueue(rest);
          void playSongOnSite(nextQueued, songQueueRef.current);
          return;
        }
      }

      const rawList = songQueueRef.current;
      const isQueueLocked = queueLockedRef.current && rawList.length > 0;
      const list = isOffline
        ? rawList.filter((s) => offlineCachedSongIds.has(s.id) || Boolean(getMemoryOfflineAudioUrl(s.id)))
        : rawList;

      if (isOffline && !isQueueLocked) {
        const excludeSet = activeTrack ? new Set([activeTrack.song.id]) : new Set<string>();
        const distinctPlaylists = new Set(list.map((s) => s.moodId || s.moodName || 'misc'));
        // In offline mix mode (unlocked), shuffle across playlists
        if (!activeTrack || list.length <= 1 || distinctPlaylists.size <= 1) {
          const interMix = buildOfflineInterPlaylistQueue(
            offlineCachedSongIds,
            userPlaylists,
            likedSongs,
            tasteProfile,
            excludeSet,
            40
          );
          if (interMix.length > 0) {
            void playSongOnSite(interMix[0], interMix, { lockQueue: false });
            return;
          }
        }
      }

      if (!list || list.length === 0) {
        if (isQueueLocked) {
          setIsTrackPlaying(false);
          showMusicActionToast(`📴 ${queueLabelRef.current || 'Playlist'} me koi offline song cached nahi hai`);
          return;
        }
        if (fromAutoEnd && loopModeRef.current === 'off' && !isOffline) {
          setIsTrackPlaying(false);
          return;
        }
        const fallbackList = isOffline
          ? buildOfflineInterPlaylistQueue(
              offlineCachedSongIds,
              userPlaylists,
              likedSongs,
              tasteProfile,
              activeTrack ? new Set([activeTrack.song.id]) : new Set(),
              40
            )
          : buildTasteMixQueue(tasteProfile, likedSongs);
        if (fallbackList.length > 0) {
          void playSongOnSite(fallbackList[0], fallbackList, { lockQueue: false });
        } else {
          setIsTrackPlaying(false);
        }
        return;
      }

      if (!activeTrack) {
        void playSongOnSite(list[0], list, { lockQueue: isQueueLocked, queueLabel: queueLabelRef.current });
        return;
      }

      if (isShuffleOnRef.current && list.length > 1) {
        const pool = list.filter((s) => s.id !== activeTrack.song.id);
        const picked = pool[Math.floor(Math.random() * pool.length)] || list[0];
        void playSongOnSite(picked, list, { lockQueue: isQueueLocked, queueLabel: queueLabelRef.current });
        return;
      }

      const idx = list.findIndex((s) => s.id === activeTrack.song.id);
      if (idx < 0 || idx + 1 >= list.length) {
        if (isOffline && !isQueueLocked) {
          const freshMix = buildOfflineInterPlaylistQueue(
            offlineCachedSongIds,
            userPlaylists,
            likedSongs,
            tasteProfile,
            new Set([activeTrack.song.id]),
            40
          );
          if (freshMix.length > 0) {
            void playSongOnSite(freshMix[0], freshMix, { lockQueue: false });
            return;
          }
        }
        if (fromAutoEnd && loopModeRef.current === 'off') {
          setIsTrackPlaying(false);
          showMusicActionToast(
            isQueueLocked && queueLabelRef.current
              ? `${queueLabelRef.current} finished (Repeat is Off)`
              : 'Playback finished (Repeat is Off)'
          );
          return;
        }
        if (list.length <= 1 && loopModeRef.current === 'off') {
          setIsTrackPlaying(false);
          return;
        }
        void playSongOnSite(list[0], list, { lockQueue: isQueueLocked, queueLabel: queueLabelRef.current });
        return;
      }
      void playSongOnSite(list[idx + 1], list, { lockQueue: isQueueLocked, queueLabel: queueLabelRef.current });
    },
    [playSongOnSite, playRandomWorldSong, restartCurrentTrack, showMusicActionToast, trackCurrentTime, trackDuration, tasteProfile, likedSongs, userPlaylists, offlineCachedSongIds, schedulePrefsCloudSync]
  );

  const playNextTrack = useCallback(() => {
    advanceOrLoopTrack(false);
  }, [advanceOrLoopTrack]);

  const cycleLoopMode = useCallback(() => {
    setLoopMode((prev) => {
      const next: LoopMode = prev === 'off' ? 'all' : prev === 'all' ? 'one' : 'off';
      loopModeRef.current = next;
      schedulePrefsCloudSync('settings', { loopMode: next });
      showMusicActionToast(
        next === 'one'
          ? '🔂 Repeat: Repeating Current Song'
          : next === 'all'
          ? '🔁 Repeat: Repeating Full Playlist & Queue'
          : '➡️ Repeat: Off (Default)'
      );
      return next;
    });
  }, [showMusicActionToast, schedulePrefsCloudSync]);

  const toggleShuffleMode = useCallback(() => {
    setIsShuffleOn((prev) => {
      const next = !prev;
      isShuffleOnRef.current = next;
      schedulePrefsCloudSync('settings', { isShuffleOn: next });
      showMusicActionToast(next ? '🔀 Shuffle: On' : '🔀 Shuffle: Off');
      return next;
    });
  }, [showMusicActionToast, schedulePrefsCloudSync]);

  const handleSetSleepTimer = useCallback(
    (minutes: number | 'track_end' | 0) => {
      if (minutes === 0) {
        setSleepEndMs(null);
        setSleepRemainingLabel(null);
        showMusicActionToast('😴 Sleep timer cancelled');
        return;
      }
      if (minutes === 'track_end') {
        const rem = Math.max(15, Math.round((trackDuration || 180) - trackCurrentTime));
        setSleepEndMs(Date.now() + rem * 1000);
        showMusicActionToast('😴 Will pause at end of current track');
        return;
      }
      setSleepEndMs(Date.now() + minutes * 60_000);
      showMusicActionToast(`😴 Sleep timer set for ${minutes} min`);
    },
    [trackDuration, trackCurrentTime, showMusicActionToast]
  );

  const enqueueSong = useCallback(
    (song: QueueSong, position: 'next' | 'last' = 'last') => {
      setUpNextQueue((prev) => {
        const filtered = prev.filter((item) => item.id !== song.id);
        const next = position === 'next' ? [song, ...filtered] : [...filtered, song];
        upNextQueueRef.current = next;
        schedulePrefsCloudSync('settings', { upNextQueue: next });
        return next;
      });
      showMusicActionToast(
        position === 'next' ? `⚡ Playing Next: ${song.title}` : `📋 Added to Queue: ${song.title}`
      );
    },
    [showMusicActionToast, schedulePrefsCloudSync]
  );

  const removeQueuedSong = useCallback(
    (index: number) => {
      setUpNextQueue((prev) => {
        const next = prev.filter((_, idx) => idx !== index);
        upNextQueueRef.current = next;
        schedulePrefsCloudSync('settings', { upNextQueue: next });
        return next;
      });
    },
    [schedulePrefsCloudSync]
  );

  const moveQueuedSong = useCallback(
    (index: number, direction: 'up' | 'down') => {
      setUpNextQueue((prev) => {
        const targetIdx = direction === 'up' ? index - 1 : index + 1;
        if (index < 0 || index >= prev.length || targetIdx < 0 || targetIdx >= prev.length) return prev;
        const next = [...prev];
        const [moved] = next.splice(index, 1);
        next.splice(targetIdx, 0, moved);
        upNextQueueRef.current = next;
        schedulePrefsCloudSync('settings', { upNextQueue: next });
        return next;
      });
    },
    [schedulePrefsCloudSync]
  );

  const clearUpNextQueue = useCallback(() => {
    upNextQueueRef.current = [];
    setUpNextQueue([]);
    schedulePrefsCloudSync('settings', { upNextQueue: [] });
    showMusicActionToast('🧹 Up-Next Queue cleared');
  }, [showMusicActionToast, schedulePrefsCloudSync]);

  const playQueuedItemNow = useCallback(
    (index: number) => {
      const item = upNextQueueRef.current[index];
      if (!item) return;
      const next = upNextQueueRef.current.filter((_, idx) => idx !== index);
      upNextQueueRef.current = next;
      setUpNextQueue(next);
      schedulePrefsCloudSync('settings', { upNextQueue: next });
      void playSongOnSite(item, songQueueRef.current);
    },
    [playSongOnSite, schedulePrefsCloudSync]
  );

  const createUserPlaylist = useCallback(
    (name: string): UserPersonalPlaylist | null => {
      const clean = name.trim().slice(0, 42);
      if (!clean) return null;
      const created: UserPersonalPlaylist = {
        id: `pl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: clean,
        songs: [],
        updatedAt: new Date().toISOString(),
      };
      setUserPlaylists((prev) => {
        const next = [created, ...prev];
        schedulePrefsCloudSync('playlists', { userPlaylists: next });
        return next;
      });
      showMusicActionToast(`✨ Created playlist "${clean}"`);
      trackLiveActivity('Personal Playlist', `Created playlist "${clean}"`, 'playlists');
      return created;
    },
    [showMusicActionToast, schedulePrefsCloudSync, trackLiveActivity]
  );

  const renameUserPlaylist = useCallback(
    (playlistId: string, newName: string) => {
      const clean = newName.trim().slice(0, 42);
      if (!clean) return;
      setUserPlaylists((prev) => {
        const next = prev.map((pl) =>
          pl.id === playlistId ? { ...pl, name: clean, updatedAt: new Date().toISOString() } : pl
        );
        schedulePrefsCloudSync('playlists', { userPlaylists: next });
        return next;
      });
      showMusicActionToast(`✏️ Renamed playlist to "${clean}"`);
    },
    [showMusicActionToast, schedulePrefsCloudSync]
  );

  const deleteUserPlaylist = useCallback(
    (playlistId: string) => {
      setUserPlaylists((prev) => {
        if (prev.length <= 1) return prev;
        deletedPlaylistIdsRef.current = Array.from(new Set([...deletedPlaylistIdsRef.current, playlistId])).slice(-40);
        const next = prev.filter((pl) => pl.id !== playlistId);
        schedulePrefsCloudSync('playlists', { userPlaylists: next });
        return next;
      });
      showMusicActionToast('🗑 Deleted playlist');
    },
    [showMusicActionToast, schedulePrefsCloudSync]
  );

  const toggleSongInUserPlaylist = useCallback(
    (playlistId: string, song: QueueSong) => {
      if (!isCleanSong(song)) return;
      setTasteProfile((prev) => {
        const nextTaste = recordTasteSignal(prev, song, 3);
        schedulePrefsCloudSync('taste', { tasteProfile: nextTaste });
        return nextTaste;
      });
      setUserPlaylists((prev) => {
        const next = prev.map((pl) => {
          if (pl.id !== playlistId) return pl;
          const exists = pl.songs.some((s) => s.id === song.id);
          const nextSongs = exists ? pl.songs.filter((s) => s.id !== song.id) : [song, ...pl.songs];
          showMusicActionToast(
            exists ? `Removed "${song.title}" from ${pl.name}` : `✅ Added "${song.title}" to ${pl.name}`
          );
          return { ...pl, songs: nextSongs, updatedAt: new Date().toISOString() };
        });
        schedulePrefsCloudSync('playlists', { userPlaylists: next });
        return next;
      });
    },
    [showMusicActionToast, schedulePrefsCloudSync]
  );

  const moveUserPlaylistSong = useCallback(
    (playlistId: string, index: number, direction: 'up' | 'down') => {
      setUserPlaylists((prev) => {
        const next = prev.map((pl) => {
          if (pl.id !== playlistId) return pl;
          const targetIdx = direction === 'up' ? index - 1 : index + 1;
          if (index < 0 || index >= pl.songs.length || targetIdx < 0 || targetIdx >= pl.songs.length) return pl;
          const nextSongs = [...pl.songs];
          const [moved] = nextSongs.splice(index, 1);
          nextSongs.splice(targetIdx, 0, moved);
          return { ...pl, songs: nextSongs, updatedAt: new Date().toISOString() };
        });
        schedulePrefsCloudSync('playlists', { userPlaylists: next });
        return next;
      });
    },
    [schedulePrefsCloudSync]
  );

  const clearUserPlaylist = useCallback(
    (playlistId: string) => {
      setUserPlaylists((prev) => {
        const next = prev.map((pl) =>
          pl.id === playlistId ? { ...pl, songs: [], updatedAt: new Date().toISOString() } : pl
        );
        schedulePrefsCloudSync('playlists', { userPlaylists: next });
        return next;
      });
      showMusicActionToast('🧹 Cleared playlist tracks');
    },
    [showMusicActionToast, schedulePrefsCloudSync]
  );

  const toggleLikeSong = useCallback(
    (song: QueueSong) => {
      if (!isCleanSong(song)) return;
      setLikedSongs((prev) => {
        const exists = prev.some((s) => s.id === song.id);
        const next = exists ? prev.filter((s) => s.id !== song.id) : [song, ...prev];
        if (!exists) {
          setTasteProfile((tp) => {
            const nextTaste = recordTasteSignal(tp, song, 3);
            schedulePrefsCloudSync('taste', { tasteProfile: nextTaste });
            return nextTaste;
          });
        }
        schedulePrefsCloudSync('liked', { likedSongs: next });
        trackLiveActivity('Liked Songs', `${exists ? 'Unliked' : 'Liked'}: ${song.title} (${song.artist})`, 'playlists');
        showMusicActionToast(exists ? `Removed "${song.title}" from Liked Songs` : `💚 Added "${song.title}" to Liked Songs`);
        return next;
      });
    },
    [showMusicActionToast, schedulePrefsCloudSync, trackLiveActivity]
  );

  const resetTasteProfile = useCallback(() => {
    listenedTasteRecordedRef.current.clear();
    setTasteProfile(EMPTY_TASTE_PROFILE);
    schedulePrefsCloudSync('taste', { tasteProfile: EMPTY_TASTE_PROFILE });
    showMusicActionToast('🧠 Taste profile reset — listen to 1–2 songs to re-learn');
  }, [showMusicActionToast, schedulePrefsCloudSync]);

  const playOfflineInterMix = useCallback(async () => {
    const excludeSet = playingTrack ? new Set([playingTrack.song.id]) : new Set<string>();
    const interQueue = buildOfflineInterPlaylistQueue(
      offlineCachedSongIds,
      userPlaylists,
      likedSongs,
      tasteProfile,
      excludeSet,
      40
    );
    if (interQueue.length > 0) {
      await playSongOnSite(interQueue[0], interQueue);
      showMusicActionToast(`🎲 Playing shuffled inter-playlist offline mix (${interQueue.length} cached tracks)`);
    } else {
      showMusicActionToast('Connect online briefly so offline mixes warm up automatically.');
    }
  }, [playingTrack, offlineCachedSongIds, userPlaylists, likedSongs, tasteProfile, playSongOnSite, showMusicActionToast]);

  const playAnthemMix = useCallback(
    async (forceNewMix = false) => {
      userMutedBgmRef.current = false;
      bgmAutoActiveRef.current = false;
      if (!forceNewMix && playingTrack) {
        toggleTrackPlayPause();
        return;
      }
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        await playOfflineInterMix();
        return;
      }
      const localTasteQueue = buildTasteMixQueue(tasteProfile, likedSongs);
      let cachedWorldQueue: QueueSong[] = [];
      try {
        const raw = localStorage.getItem('ika_world_taste_cache_v1');
        if (raw) {
          const parsed = JSON.parse(raw) as { songs?: QueueSong[] };
          if (Array.isArray(parsed?.songs)) {
            cachedWorldQueue = parsed.songs.filter((s) => isCleanSong(s));
          }
        }
      } catch {}
      const dedup = new Map<string, QueueSong>();
      [...cachedWorldQueue, ...localTasteQueue].forEach((s) => {
        if (!dedup.has(s.id)) dedup.set(s.id, s);
      });
      const tasteQueue = Array.from(dedup.values()).slice(0, 20);
      if (tasteQueue.length > 0) {
        await playSongOnSite(tasteQueue[0], tasteQueue);
      } else {
        // No forced 10 starter songs: open Spotify Studio so the user picks/searches their own vibe first
        setCurrentWindow('playlists');
        showMusicActionToast('🎧 Pick or search any song you love — ikA will learn your taste!');
      }
    },
    [playingTrack, toggleTrackPlayPause, playOfflineInterMix, playSongOnSite, tasteProfile, likedSongs, showMusicActionToast]
  );

  const playPrevTrack = useCallback(() => {
    const list = songQueueRef.current;
    if (!list || list.length === 0) return;
    if (!playingTrack) {
      void playSongOnSite(list[0], list);
      return;
    }
    const idx = list.findIndex((s) => s.id === playingTrack.song.id);
    const prevIdx = idx >= 0 ? (idx - 1 + list.length) % list.length : 0;
    void playSongOnSite(list[prevIdx], list);
  }, [playingTrack, playSongOnSite]);

  // Global In-App Document/PDF Opener + Unified Step-by-Step History Stack
  const edgeTouchRef = useRef<{ x: number; y: number } | null>(null);
  inAppViewerDocRef.current = inAppViewerDoc;
  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    ensureNavStack();
    const mq = window.matchMedia('(max-width: 767px)');
    const sync = () => setIsMobileViewport(mq.matches);
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, []);

  const maybePromptAssignmentDone = useCallback((closedDoc: InAppDocumentPayload | null) => {
    if (!closedDoc || !closedDoc.isAssignment || !closedDoc.uploadId) return;
    const doneMap = loadCompletedAssignments();
    if (doneMap[closedDoc.uploadId]) return;
    window.setTimeout(() => {
      setAssignmentDonePrompt({
        id: closedDoc.uploadId!,
        title: closedDoc.title || closedDoc.fileName,
        dueDate: closedDoc.dueDate,
      });
    }, 160);
  }, []);

  const dismissInAppViewerLocal = useCallback(() => {
    const closing = inAppViewerDocRef.current;
    inAppViewerDocRef.current = null;
    setInAppViewerDoc(null);
    maybePromptAssignmentDone(closing);
  }, [maybePromptAssignmentDone]);

  const handleCloseInAppViewer = useCallback(() => {
    closeNavLayer('overlay:pdf-viewer', dismissInAppViewerLocal);
  }, [dismissInAppViewerLocal]);

  const closeUploadModal = useCallback(() => {
    closeNavLayer('modal:upload', () => setIsUploadModalOpen(false));
  }, []);

  const closeRequestBoxModal = useCallback(() => {
    closeNavLayer('modal:request', () => setIsRequestBoxModalOpen(false));
  }, []);

  const closeInstallHelpSheet = useCallback(() => {
    closeNavLayer('modal:install', () => setShowInstallHelpSheet(false));
  }, []);

  const closeAssignmentDonePrompt = useCallback(() => {
    closeNavLayer('overlay:assignment-done', () => setAssignmentDonePrompt(null));
  }, []);

  const closeWebsiteShowcaseAd = useCallback(() => {
    closeNavLayer('overlay:showcase-ad', () => setShowWebsiteShowcaseAd(false));
  }, []);

  const closeSpotlightModal = useCallback(() => {
    closeNavLayer('overlay:spotlight', () => setIsSpotlightOpen(false));
  }, []);

  const closeMusicSpotlight = useCallback(() => {
    closeNavLayer('overlay:music-spotlight', () => setMusicSpotlightOpen(false));
  }, []);

  const closeSidebarDrawer = useCallback(() => {
    closeNavLayer('drawer:sidebar', () => setIsSidebarOpen(false));
  }, []);

  const closeHomeFilesDropdown = useCallback(() => {
    closeNavLayer('home:files', () => setShowHomeFilesDropdown(false));
  }, []);

  const closeMiniQueue = useCallback(() => {
    closeNavLayer('popover:mini-queue', () => setIsMiniQueueOpen(false));
  }, []);

  const closeSkyControls = useCallback(() => {
    closeNavLayer('popover:sky-controls', () => setIsSkyControlsOpen(false));
  }, []);

  const closeFlyingCert = useCallback(() => {
    closeNavLayer('overlay:flying-cert', () => setIsFlyingCertVisible(false));
  }, []);

  const completeAgrimaReveal = useCallback(() => {
    detachNavLayer('overlay:agrima-reveal');
    setShowAgrimaPixelReveal(false);
    setCurrentWindow('home');
    if (pendingAudioPromptAfterAgrimaRef.current) {
      pendingAudioPromptAfterAgrimaRef.current = false;
      setShowWebsiteAudioPrompt(true);
    }
  }, [setCurrentWindow]);

  // Register every overlay, modal, drawer, and home sub-view into ONE unified LIFO history stack
  useNavBackLayer(Boolean(currentUser && showHomeFilesDropdown && currentWindow === 'home'), 'home:files', () => setShowHomeFilesDropdown(false), 'subview');
  useNavBackLayer(Boolean(currentUser && isSidebarOpen && isMobileViewport), 'drawer:sidebar', () => setIsSidebarOpen(false), 'drawer');
  useNavBackLayer(Boolean(isSkyControlsOpen && isDesktopSky && !isPureCinemaMode), 'popover:sky-controls', () => setIsSkyControlsOpen(false), 'overlay');
  useNavBackLayer(Boolean(isMiniQueueOpen && currentWindow !== 'playlists'), 'popover:mini-queue', () => setIsMiniQueueOpen(false), 'overlay');
  useNavBackLayer(Boolean(showInstallHelpSheet), 'modal:install', () => setShowInstallHelpSheet(false), 'overlay');
  useNavBackLayer(Boolean(isRequestBoxModalOpen && currentUser), 'modal:request', () => setIsRequestBoxModalOpen(false), 'overlay');
  useNavBackLayer(Boolean(isBoss && isUploadModalOpen), 'modal:upload', () => setIsUploadModalOpen(false), 'overlay');
  useNavBackLayer(Boolean(musicSpotlightOpen), 'overlay:music-spotlight', () => setMusicSpotlightOpen(false), 'overlay');
  useNavBackLayer(Boolean(currentUser && isSpotlightOpen), 'overlay:spotlight', () => setIsSpotlightOpen(false), 'overlay');
  useNavBackLayer(Boolean(currentUser && showWebsiteShowcaseAd), 'overlay:showcase-ad', () => setShowWebsiteShowcaseAd(false), 'overlay');
  useNavBackLayer(Boolean(currentUser && showAgrimaPixelReveal), 'overlay:agrima-reveal', completeAgrimaReveal, 'overlay');
  useNavBackLayer(Boolean(isFlyingCertVisible && flyingCertificateProfile), 'overlay:flying-cert', () => setIsFlyingCertVisible(false), 'overlay');
  useNavBackLayer(Boolean(assignmentDonePrompt), 'overlay:assignment-done', () => setAssignmentDonePrompt(null), 'overlay');
  useNavBackLayer(Boolean(inAppViewerDoc), 'overlay:pdf-viewer', dismissInAppViewerLocal, 'overlay');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    ensureNavStack();

    const onOpenDoc = (e: Event) => {
      const detail = (e as CustomEvent<InAppDocumentPayload>).detail;
      if (detail?.url) {
        setInAppViewerDoc(detail);
      }
    };

    const onUploadsUpdatedEvent = (e: Event) => {
      const nextUploads = (e as CustomEvent<TileUploadItem[]>).detail;
      if (Array.isArray(nextUploads)) {
        setTileUploads(nextUploads);
      }
    };

    const onEscapeRequestBox = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isRequestBoxModalOpen) {
        e.preventDefault();
        closeRequestBoxModal();
      }
    };

    window.addEventListener('ika:open-document', onOpenDoc as EventListener);
    window.addEventListener('ika:uploads-updated', onUploadsUpdatedEvent as EventListener);
    window.addEventListener('keydown', onEscapeRequestBox);
    return () => {
      window.removeEventListener('ika:open-document', onOpenDoc as EventListener);
      window.removeEventListener('ika:uploads-updated', onUploadsUpdatedEvent as EventListener);
      window.removeEventListener('keydown', onEscapeRequestBox);
    };
  }, [isRequestBoxModalOpen, closeRequestBoxModal]);

  // Check once per session/day for pending assignments due within 48h (0 server requests!)
  useEffect(() => {
    if (!currentUser || tileUploads.length === 0) return;
    const doneMap = loadCompletedAssignments();
    for (const u of tileUploads) {
      if (doneMap[u.id]) continue;
      if (!u.dueDate && u.tile !== 'assignments' && !/\bassignment|assgn|homework|lab\s*sheet\b/i.test(`${u.title} ${u.badge || ''}`)) {
        continue;
      }
      const iso = extractAssignmentDueDate(u);
      const info = getDueStatusInfo(iso);
      if (info && info.daysLeft >= 0 && info.daysLeft <= 2 && shouldNotifyAssignmentToday(u.id)) {
        setDueSoonReminder({
          id: u.id,
          title: u.title,
          chipText: info.chipText,
          isDueToday: info.daysLeft === 0,
        });
        markAssignmentNotifiedToday(u.id);
        break;
      }
    }
  }, [currentUser, tileUploads]);

  const handleToggleBossHoliday = useCallback(
    async (ymd: string) => {
      if (!isBoss || !currentUser) return;
      const nextHolidays = campusHolidays.includes(ymd)
        ? campusHolidays.filter((d) => d !== ymd)
        : [...campusHolidays, ymd].sort();
      setCampusHolidays(nextHolidays);
      try {
        await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'SET_CAMPUS_HOLIDAYS',
            holidays: nextHolidays,
            user: currentUser,
          }),
        });
      } catch {}
    },
    [isBoss, currentUser, campusHolidays]
  );

  const handleMobileEdgeBack = useCallback(() => {
    stepBackNav();
  }, []);

  const handleStepBackOrHome = useCallback(() => {
    stepBackNav(() => {
      currentWindowRef.current = 'home';
      setCurrentWindowRaw('home');
    });
  }, []);

  useEffect(() => {
    playNextRef.current = (fromAutoEnd = false) => advanceOrLoopTrack(fromAutoEnd);
  }, [advanceOrLoopTrack]);

  useEffect(() => {
    const el = new Audio();
    el.preload = 'auto';
    songAudioRef.current = el;

    const maybeRecordListenedSong = (curSec: number, durSec: number) => {
      const curTrack = playingTrackRef.current;
      if (!curTrack || !isCleanSong(curTrack.song)) return;
      if (listenedTasteRecordedRef.current.has(curTrack.song.id)) return;
      const thresholdSec = Math.min(20, Math.max(8, (durSec || 180) * 0.35));
      if (curSec >= thresholdSec) {
        listenedTasteRecordedRef.current.add(curTrack.song.id);
        setTasteProfile((prev) => {
          const updated = recordTasteSignal(prev, curTrack.song, 2);
          if (updated !== prev) schedulePrefsCloudSyncRef.current('taste', { tasteProfile: updated });
          return updated;
        });
      }
    };

    const onTime = () => {
      const cur = el.currentTime || 0;
      const dur = Number.isFinite(el.duration) && el.duration > 0 ? el.duration : 180;
      setTrackCurrentTime(cur);
      maybeRecordListenedSong(cur, dur);
      if (
        playPeakModeRef.current &&
        peakWindowEndRef.current !== null &&
        !peakAutoAdvancedRef.current &&
        cur >= peakWindowEndRef.current
      ) {
        peakAutoAdvancedRef.current = true;
        playNextRef.current(true);
      }
    };
    const onMeta = () => {
      const dur = Number.isFinite(el.duration) && el.duration > 0 ? el.duration : 180;
      setTrackDuration(dur);
      if (pendingSeekSecRef.current !== null) {
        const target = Math.min(pendingSeekSecRef.current, Math.max(0, dur - 25));
        pendingSeekSecRef.current = null;
        try {
          el.currentTime = target;
          setTrackCurrentTime(target);
        } catch {}
      }
    };
    const onEnded = () => {
      maybeRecordListenedSong(el.duration || 30, el.duration || 30);
      setIsTrackPlaying(false);
      playNextRef.current(true);
    };
    const onPause = () => setIsTrackPlaying(false);
    const onPlay = () => setIsTrackPlaying(true);

    el.addEventListener('timeupdate', onTime);
    el.addEventListener('loadedmetadata', onMeta);
    el.addEventListener('ended', onEnded);
    el.addEventListener('pause', onPause);
    el.addEventListener('play', onPlay);

    // Pre-warm #1 featured track silently so tapping the top playlist starts in 0ms
    const featuredSong = STUDENT_MOOD_PLAYLISTS[0]?.songs[0];
    const hasActiveUserSession =
      typeof window !== 'undefined' &&
      Boolean(localStorage.getItem('campus_user') || sessionStorage.getItem('campus_tab_user'));
    const featuredPersisted = featuredSong ? getPersistedSongMeta(featuredSong.id) : null;
    if (featuredSong && featuredPersisted) {
      songFetchCacheRef.current[featuredSong.id] = {
        song: featuredSong,
        ...featuredPersisted,
        durationSec: featuredPersisted.durationSec || 200,
        peakStartSec: featuredPersisted.peakStartSec ?? 0,
        clipDurationSec: featuredPersisted.clipDurationSec ?? 131,
      };
    } else if (
      featuredSong &&
      hasActiveUserSession &&
      !songFetchCacheRef.current[featuredSong.id] &&
      !getOfflineCachedSongIds().has(featuredSong.id)
    ) {
      const params = new URLSearchParams({
        q: featuredSong.query,
        title: featuredSong.title,
        artist: featuredSong.artist,
        lite: '1',
      });
      fetch(`/api/song-preview?${params.toString()}`)
        .then((r) => r.json())
        .then((data: {
          ok?: boolean;
          previewUrl?: string;
          youtubeVideoId?: string;
          artworkUrl?: string;
          trackName?: string;
          artistName?: string;
          collectionName?: string;
          durationSec?: number;
          peakStartSec?: number;
          clipDurationSec?: number;
          sourceProvider?: 'jiosaavn' | 'youtube' | 'itunes';
        }) => {
          if (data?.ok && (data.previewUrl || data.youtubeVideoId)) {
            const built = {
              song: featuredSong,
              previewUrl: toLiteCdnAudioUrl(data.previewUrl),
              youtubeVideoId: data.youtubeVideoId,
              artworkUrl: data.artworkUrl,
              trackName: data.trackName || featuredSong.title,
              artistName: data.artistName || featuredSong.artist,
              collectionName: data.collectionName || featuredSong.sourceInfo,
              durationSec: data.durationSec || 200,
              peakStartSec: data.peakStartSec ?? 0,
              clipDurationSec: data.clipDurationSec ?? 131,
              sourceProvider: data.sourceProvider || 'jiosaavn',
            };
            songFetchCacheRef.current[featuredSong.id] = built;
            persistSongMeta(featuredSong.id, built);
          }
        })
        .catch(() => {});
    }

    return () => {
      el.pause();
      el.removeEventListener('timeupdate', onTime);
      el.removeEventListener('loadedmetadata', onMeta);
      el.removeEventListener('ended', onEnded);
      el.removeEventListener('pause', onPause);
      el.removeEventListener('play', onPlay);
      el.src = '';
    };
  }, []);

  // Poll YouTube IFrame Audio Bridge timeupdate + Peak 2:11 auto-advance when YouTube mode is active
  useEffect(() => {
    if (!isTrackPlaying) return;
    const iv = window.setInterval(() => {
      if (activeEngineRef.current !== 'youtube' || !ytPlayerRef.current?.getCurrentTime) return;
      const cur = ytPlayerRef.current.getCurrentTime() || 0;
      setTrackCurrentTime(cur);
      const curTrack = playingTrackRef.current;
      if (
        curTrack &&
        isCleanSong(curTrack.song) &&
        !listenedTasteRecordedRef.current.has(curTrack.song.id) &&
        cur >= Math.min(20, Math.max(8, (curTrack.durationSec || 180) * 0.35))
      ) {
        listenedTasteRecordedRef.current.add(curTrack.song.id);
        setTasteProfile((prev) => {
          const updated = recordTasteSignal(prev, curTrack.song, 2);
          if (updated !== prev) schedulePrefsCloudSyncRef.current('taste', { tasteProfile: updated });
          return updated;
        });
      }
      if (
        playPeakModeRef.current &&
        peakWindowEndRef.current !== null &&
        !peakAutoAdvancedRef.current &&
        cur >= peakWindowEndRef.current
      ) {
        peakAutoAdvancedRef.current = true;
        playNextRef.current(true);
      }
    }, 350);
    return () => window.clearInterval(iv);
  }, [isTrackPlaying]);

  const seekTrack = useCallback((sec: number) => {
    if (activeEngineRef.current === 'youtube' && ytPlayerRef.current?.seekTo) {
      ytPlayerRef.current.seekTo(sec, true);
      setTrackCurrentTime(sec);
      return;
    }
    if (songAudioRef.current) {
      songAudioRef.current.currentTime = sec;
      setTrackCurrentTime(sec);
    }
  }, []);

  // OS Lock-Screen & Background Notification Controls (Media Session API)
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    const ms = navigator.mediaSession;
    if (!playingTrack) {
      ms.playbackState = 'none';
      return;
    }
    try {
      const artworkUrl = playingTrack.artworkUrl || `${window.location.origin}/icon-512.png`;
      if (typeof MediaMetadata !== 'undefined') {
        ms.metadata = new MediaMetadata({
          title: playingTrack.song.title || playingTrack.trackName,
          artist: playingTrack.song.artist || playingTrack.artistName,
          album: playingTrack.collectionName || playingTrack.song.moodName || 'ikA Music Studio',
          artwork: [{ src: artworkUrl, sizes: '512x512', type: 'image/png' }],
        });
      }
      ms.playbackState = isTrackPlaying ? 'playing' : 'paused';
      ms.setActionHandler('play', () => {
        if (!isTrackPlaying) toggleTrackPlayPause();
      });
      ms.setActionHandler('pause', () => {
        if (isTrackPlaying) toggleTrackPlayPause();
      });
      ms.setActionHandler('previoustrack', () => playPrevTrack());
      ms.setActionHandler('nexttrack', () => playNextTrack());
      ms.setActionHandler('seekto', (details) => {
        if (typeof details.seekTime === 'number') {
          seekTrack(details.seekTime);
        }
      });
    } catch {}
  }, [playingTrack, isTrackPlaying, toggleTrackPlayPause, playPrevTrack, playNextTrack, seekTrack]);

  const handleTrackVolumeChange = useCallback((vol: number) => {
    const clamped = Math.max(0, Math.min(1, vol));
    setTrackVolume(clamped);
    if (ytPlayerRef.current?.setVolume) {
      ytPlayerRef.current.setVolume(Math.round(clamped * 100));
    }
    if (songAudioRef.current) {
      songAudioRef.current.volume = clamped;
    }
  }, []);

  const togglePlayPeakMode = useCallback(() => {
    setPlayPeakMode((prev) => {
      const next = !prev;
      playPeakModeRef.current = next;
      schedulePrefsCloudSyncRef.current('settings', { playPeakMode: next });
      const el = songAudioRef.current;
      if (playingTrack && (playingTrack.durationSec || 0) > 45) {
        const peakStart = playingTrack.peakStartSec || 0;
        const clipLen = playingTrack.clipDurationSec || 131;
        peakWindowEndRef.current = next ? peakStart + clipLen : null;
        peakAutoAdvancedRef.current = false;
        if (next && peakStart > 0) {
          if (activeEngineRef.current === 'youtube' && ytPlayerRef.current?.seekTo) {
            ytPlayerRef.current.seekTo(peakStart, true);
            setTrackCurrentTime(peakStart);
          } else if (el && el.readyState >= 1) {
            el.currentTime = peakStart;
            setTrackCurrentTime(peakStart);
          }
        }
      }
      return next;
    });
  }, [playingTrack]);

  const jumpToTrackPeak = useCallback(() => {
    if (!playingTrack) return;
    const peakStart = playingTrack.peakStartSec || 0;
    // Jump directly to chorus drop while continuing through the full track to its natural end
    playPeakModeRef.current = false;
    setPlayPeakMode(false);
    peakWindowEndRef.current = null;
    peakAutoAdvancedRef.current = false;
    if (activeEngineRef.current === 'youtube' && ytPlayerRef.current) {
      ytPlayerRef.current.seekTo?.(peakStart, true);
      ytPlayerRef.current.playVideo?.();
      setTrackCurrentTime(peakStart);
      setIsTrackPlaying(true);
      return;
    }
    const el = songAudioRef.current;
    if (!el) return;
    if (el.readyState >= 1) {
      el.currentTime = peakStart;
      setTrackCurrentTime(peakStart);
    }
    el.play().then(() => setIsTrackPlaying(true)).catch(() => {});
  }, [playingTrack]);

  useEffect(() => {
    if (currentWindow !== 'home') return;
    const t = setInterval(() => {
      setWhisperIndex((prev) => (prev + 1) % 3);
    }, 7500);
    return () => clearInterval(t);
  }, [currentWindow]);

  const homeWhispers = useMemo(() => {
    const first = currentUser?.name?.split(' ')[0] || 'Engineer';
    return isBoss
      ? [
          `👑⚡ "Pranaam Supreme Boss ikA — all CSE-2 & CSE-8 radar streams, Broadcasts, and study archives bow to your 1402 command."`,
          `👁️ "Live Keystroke Radar + 28s Puppet Interception + Request Box ready inside Shinigami Matrix."`,
          `🎵 "Play Mood Songs directly on-site or test the 3D Cinema Sky right from the top bar!"`,
        ]
      : [
          `💀🍎 "Every attendance sheet, every faculty secret & every exam key is ready for you, ${first}... step sharp in my world." — Boss ikA 👁️`,
          `📄✨ "All 10 Solved MT-1 & MT-2 Keys + C++ Assignments loaded — pick any glowing card below to jump in!"`,
          `🎵❤️ "Feeling music vibes? Click ▶ Play Ishq Di Bajiyaan to stream directly on the website!"`,
        ];
  }, [currentUser, isBoss]);

  const launchSphereConstellation = useCallback((showAudioPromptAfter = false) => {
    if (typeof document !== 'undefined' && document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setIsSidebarOpen(false);
    if (showAudioPromptAfter) {
      pendingAudioPromptAfterAgrimaRef.current = true;
    }
    setShowAgrimaPixelReveal(true);
  }, []);

  // Exit Intro -> Launch Celestial Squad Reveal (custom 5-stage strictly for Agrima Gupta, Sphere->Image->Name for everyone else), then audio prompt!
  const exitIntroSequence = useCallback(() => {
    if (exitingIntroRef.current) return;
    exitingIntroRef.current = true;
    const adm = (currentUser?.admissionNo || '').toUpperCase().trim();
    const nameUpper = (currentUser?.name || '').toUpperCase().trim();
    const isAgrima = Boolean(
      adm === '2026B01010219' ||
      (currentUser?.gender === 'F' && /\bAGRIMA\b/.test(nameUpper) && /\bGUPTA\b/.test(nameUpper))
    );
    triggerMovieWhiteFlash();
    setTimeout(() => {
      setCurrentWindow('home');
      exitingIntroRef.current = false;
      if (currentUser) {
        launchSphereConstellation(true);
      } else {
        setShowWebsiteAudioPrompt(true);
      }
      const bText = pendingPostIntroBroadcastRef.current.trim();
      if (bText && bText !== lastSeenBroadcastTextRef.current) {
        pendingPostIntroBroadcastRef.current = '';
        lastSeenBroadcastTextRef.current = bText;
        setTimeout(() => {
          triggerFlyingAnnouncement(bText);
        }, isAgrima ? 1200 : 850);
      } else {
        pendingPostIntroBroadcastRef.current = '';
      }
    }, 200);
  }, [currentUser, launchSphereConstellation, triggerFlyingAnnouncement, triggerMovieWhiteFlash]);

  const getNextTwoSuggestions = useCallback((currentQuery: string, preferredFirst?: string): string => {
    const normCurrent = currentQuery.toLowerCase().trim();
    if (normCurrent && !usedSuggestionsRef.current.includes(normCurrent)) {
      usedSuggestionsRef.current.push(normCurrent);
    }

    const isCSE8User = currentUser?.section === 'CSE-8';
    const isCommonOtherCseUser =
      currentUser?.section === 'CSE-12' || (currentUser?.admissionNo && Boolean(CSE12_ROSTER[currentUser.admissionNo]));
    const isFemaleUser = currentUser?.gender === 'F';

    const importantPool = isCSE8User
      ? CSE8_IMPORTANT_SUGGESTIONS
      : isCommonOtherCseUser
      ? COMMON_CSE_IMPORTANT_SUGGESTIONS
      : CSE2_IMPORTANT_SUGGESTIONS;
    const casualPool = isFemaleUser ? GIRLS_CASUAL_TALK_SUGGESTIONS : BOYS_CASUAL_TALK_SUGGESTIONS;

    // 1st Option: ALWAYS IMPORTANT / ACADEMIC
    let opt1 = preferredFirst && importantPool.includes(preferredFirst) ? preferredFirst : '';
    let opt2 = preferredFirst && casualPool.includes(preferredFirst) ? preferredFirst : '';

    if (!opt1) {
      const unusedImportant = importantPool.filter(
        (item) => item !== opt2 && !usedSuggestionsRef.current.some((u) => item.toLowerCase().includes(u.slice(0, 10)) || u.includes(item.toLowerCase().slice(0, 10)))
      );
      opt1 = unusedImportant.length > 0 ? unusedImportant[0] : importantPool[Math.floor(Math.random() * importantPool.length)];
    }

    // 2nd Option: ALWAYS NORMAL TALK / CASUAL / BOYS FUN BANTER / FRESH SHAYARI
    if (!opt2) {
      if (preferredFirst && preferredFirst !== opt1) {
        opt2 = preferredFirst;
      } else {
        const unusedCasual = casualPool.filter(
          (item) => item !== opt1 && !usedSuggestionsRef.current.some((u) => item.toLowerCase().includes(u.slice(0, 10)) || u.includes(item.toLowerCase().slice(0, 10)))
        );
        opt2 = unusedCasual.length > 0 ? unusedCasual[0] : casualPool.find((c) => c !== opt1) || casualPool[0];
      }
    }

    usedSuggestionsRef.current.push(opt1.toLowerCase());
    usedSuggestionsRef.current.push(opt2.toLowerCase());
    if (usedSuggestionsRef.current.length > 30) {
      usedSuggestionsRef.current = usedSuggestionsRef.current.slice(-12);
    }
    return `[SUGGESTIONS|${opt1}|${opt2}]`;
  }, [currentUser]);

  const loadUserSessions = useCallback((user: StudentUser) => {
    const isSecretBoss = user.email.toLowerCase().trim().startsWith('1402akshit');
    const key = `campus_sessions_v14_${isSecretBoss ? 'BOSS_IKA' : user.admissionNo}`;
    const saved = localStorage.getItem(key);
    if (saved) {
      try {
        const parsed: ChatSession[] = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setSessions(parsed);
          setActiveSessionId(parsed[0].id);
          return;
        }
      } catch {
        localStorage.removeItem(key);
      }
    }
    const freshId = `session-${Date.now()}`;
    const freshSession: ChatSession = {
      id: freshId,
      title: isSecretBoss ? '👑 Boss ikA Sanctum' : `${user.name.split(' ')[0]}'s Console`,
      messages: [],
      createdAt: 'Today',
    };
    setSessions([freshSession]);
    setActiveSessionId(freshId);
  }, []);

  useEffect(() => {
    let qAuthMagic = '';
    try {
      const sp = new URLSearchParams(window.location.search);
      qAuthMagic = (sp.get('authMagic') || '').trim();
      const qOpen = (sp.get('open') || sp.get('view') || '').trim();
      const qFileId = (sp.get('fileId') || sp.get('openFile') || '').trim();
      const qOpenPaper = (sp.get('openPaper') || '').trim();
      const qPaperTitle = (sp.get('paperTitle') || '').trim();
      const qTerm = (sp.get('term') || sp.get('tab') || '').trim().toLowerCase();
      if (qOpen || qFileId || qTerm || qOpenPaper) {
        const dl = { open: qOpen, fileId: qFileId, term: qTerm, openPaper: qOpenPaper, paperTitle: qPaperTitle };
        pendingDeepLinkRef.current = dl;
        sessionStorage.setItem('ika_pending_deep_link_v1', JSON.stringify(dl));
      } else {
        const savedDl = sessionStorage.getItem('ika_pending_deep_link_v1');
        if (savedDl) {
          pendingDeepLinkRef.current = JSON.parse(savedDl);
        }
      }
      if (qAuthMagic) {
        replaceUrlPreservingNav(window.location.pathname);
      }
    } catch {}

    if (qAuthMagic) {
      let cancelled = false;
      (async () => {
        try {
          const res = await fetch('/api/auth/device', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              action: 'VERIFY_MAGIC',
              magicToken: qAuthMagic,
              rememberDevice: true,
            }),
          });
          const data = (await res.json()) as {
            ok?: boolean;
            user?: StudentUser;
            isBoss?: boolean;
            activeDeviceInfo?: {
              deviceId?: string;
              deviceNumber?: number;
              totalDevices?: number;
              label?: string;
            } | null;
            error?: string;
          };
          if (!cancelled && res.ok && data.ok && data.user) {
            localStorage.removeItem('ika_manual_logout');
            localStorage.setItem(CLIENT_AUTH_EPOCH_KEY, AUTH_SESSION_EPOCH);
            localStorage.setItem('campus_user', JSON.stringify(data.user));
            sessionStorage.setItem('campus_tab_user', JSON.stringify(data.user));
            if (data.activeDeviceInfo?.deviceId) {
              try {
                localStorage.setItem('ika_radar_device_id_v1', data.activeDeviceInfo.deviceId);
                localStorage.setItem('ika_active_device_info_v1', JSON.stringify(data.activeDeviceInfo));
              } catch {}
            }
            try {
              if (typeof BroadcastChannel !== 'undefined') {
                const bc = new BroadcastChannel('ika_auth_channel_v1');
                bc.postMessage({
                  type: 'AUTH_MAGIC_OK',
                  user: data.user,
                  isBoss: Boolean(data.isBoss),
                  activeDeviceInfo: data.activeDeviceInfo || null,
                });
                bc.close();
              }
            } catch {}
            setCurrentUser(data.user);
            loadUserSessions(data.user);
            setInitialAuthError('');
          } else if (!cancelled) {
            setInitialAuthError(data.error || 'Email verification link invalid ya expire ho chuka hai.');
          }
        } catch {
          if (!cancelled) {
            setInitialAuthError('Verification link check nahi ho paaya. Admission No. se OTP daalkar login karein.');
          }
        } finally {
          if (!cancelled) setIsAuthChecked(true);
        }
      })();
      return () => {
        cancelled = true;
      };
    }

    let storedEpoch = '';
    try {
      storedEpoch = localStorage.getItem(CLIENT_AUTH_EPOCH_KEY) || '';
    } catch {}
    if (storedEpoch !== AUTH_SESSION_EPOCH) {
      try {
        localStorage.setItem(CLIENT_AUTH_EPOCH_KEY, AUTH_SESSION_EPOCH);
        sessionStorage.removeItem('campus_tab_user');
        sessionStorage.removeItem('ika_silent_session');
        localStorage.removeItem('campus_user');
        localStorage.removeItem('ika_active_device_info_v1');
        localStorage.removeItem('ika_manual_logout');
      } catch {}
      fetch('/api/auth/device', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'FORGET_DEVICE' }),
      }).catch(() => {});
      setInitialAuthError('Portal upgraded ✨ Ek baar fresh login karein — aage sab pehle jaisa auto-login chalega!');
      setIsAuthChecked(true);
      return;
    }

    const savedUserStr = sessionStorage.getItem('campus_tab_user') || localStorage.getItem('campus_user');
    if (savedUserStr) {
      try {
        const u: StudentUser = JSON.parse(savedUserStr);
        sessionStorage.setItem('campus_tab_user', JSON.stringify(u));
        setCurrentUser(u);
        loadUserSessions(u);
        setIsAuthChecked(true);
        // Silent background sliding cookie refresh (180d renewal) — NEVER logs out on offline/5xx!
        try {
          if (navigator.onLine && !sessionStorage.getItem('ika_cookie_refreshed_v1')) {
            sessionStorage.setItem('ika_cookie_refreshed_v1', '1');
            fetch('/api/auth/device', { cache: 'no-store' })
              .then((r) => (r.ok ? r.json() : null))
              .then((d: { trusted?: boolean; revokedByNewLogin?: boolean } | null) => {
                if (d?.revokedByNewLogin) {
                  sessionStorage.removeItem('campus_tab_user');
                  localStorage.removeItem('campus_user');
                  setCurrentUser(null);
                  setInitialAuthError('Account naye device par login hua hai. Is device par continue karne ke liye dubara login karein.');
                }
              })
              .catch(() => {});
          }
        } catch {}
        return;
      } catch {
        localStorage.removeItem('campus_user');
      }
    }

    let manualLoggedOut = false;
    try {
      manualLoggedOut = localStorage.getItem('ika_manual_logout') === '1';
    } catch {}

    if (manualLoggedOut) {
      setIsAuthChecked(true);
      return;
    }

    let cancelled = false;
    const ctrl = new AbortController();
    const timer = window.setTimeout(() => ctrl.abort(), 3200);
    fetch('/api/auth/device', { cache: 'no-store', signal: ctrl.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            trusted?: boolean;
            user?: StudentUser;
            silentSession?: boolean;
            activeDeviceInfo?: {
              deviceId?: string;
              deviceNumber?: number;
              totalDevices?: number;
              label?: string;
            } | null;
          } | null
        ) => {
          if (!cancelled && data?.trusted && data.user) {
            try {
              localStorage.setItem(CLIENT_AUTH_EPOCH_KEY, AUTH_SESSION_EPOCH);
            } catch {}
            sessionStorage.setItem('campus_tab_user', JSON.stringify(data.user));
            if (data.silentSession) {
              sessionStorage.setItem('ika_silent_session', '1');
              localStorage.removeItem('campus_user');
            } else {
              sessionStorage.removeItem('ika_silent_session');
              localStorage.setItem('campus_user', JSON.stringify(data.user));
              if (data.activeDeviceInfo?.deviceId) {
                try {
                  localStorage.setItem('ika_radar_device_id_v1', data.activeDeviceInfo.deviceId);
                  localStorage.setItem('ika_active_device_info_v1', JSON.stringify(data.activeDeviceInfo));
                } catch {}
              }
            }
            setCurrentUser(data.user);
            loadUserSessions(data.user);
          }
        }
      )
      .catch(() => {})
      .finally(() => {
        window.clearTimeout(timer);
        if (!cancelled) setIsAuthChecked(true);
      });

    return () => {
      cancelled = true;
      ctrl.abort();
      window.clearTimeout(timer);
    };
  }, [loadUserSessions]);

  const scrollToUploadInSharedFiles = useCallback(
    (fileId: string, forceCloudSync = false) => {
      if (fileId && fileId.startsWith('col-')) {
        const colItem = findCollegeLibraryItem(fileId);
        setCurrentWindow('folders');
        if (colItem) {
          window.setTimeout(() => {
            if (isOfficeDownloadOnly(colItem.fileName)) {
              const a = document.createElement('a');
              a.href = colItem.fileUrl;
              a.download = colItem.fileName;
              document.body.appendChild(a);
              a.click();
              document.body.removeChild(a);
            } else {
              openInAppDocument({
                url: colItem.fileUrl,
                downloadUrl: colItem.fileUrl,
                title: colItem.title,
                fileName: colItem.fileName,
                mimeType: colItem.mimeType,
                uploadId: colItem.id,
              });
            }
          }, 180);
        }
        return;
      }
      setCurrentWindow('home');
      setShowHomeFilesDropdown(true);
      if (fileId) {
        setHighlightedUploadId(fileId);
        if (highlightUploadTimerRef.current !== null) {
          window.clearTimeout(highlightUploadTimerRef.current);
        }
        highlightUploadTimerRef.current = window.setTimeout(() => {
          setHighlightedUploadId((prev) => (prev === fileId ? null : prev));
        }, 7000);
      }
      void syncUploadsFromServer(forceCloudSync);
      if (typeof document !== 'undefined') {
        highlightScrollTimersRef.current.forEach((t) => window.clearTimeout(t));
        highlightScrollTimersRef.current = [100, 450, 1100].map((delay) =>
          window.setTimeout(() => {
            const safeTarget = fileId.replace(/"/g, '');
            const cardEl = safeTarget
              ? (document.querySelector(`[data-upload-id="${safeTarget}"]`) as HTMLElement | null)
              : null;
            const sectionEl = document.querySelector('[data-testid="shared-files-section"]') as HTMLElement | null;
            const scrollEl = cardEl || sectionEl;
            if (scrollEl) {
              try {
                scrollEl.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
              } catch {}
            }
          }, delay)
        );
      }
    },
    [syncUploadsFromServer]
  );

  // Consume deep-link parameters (?open=shared&fileId=... or ?open=playlists) as soon as user is logged in
  useEffect(() => {
    if (!isAuthChecked || !currentUser || currentWindow === 'boss_intro') return;
    const dl = pendingDeepLinkRef.current;
    if (!dl || (!dl.open && !dl.fileId && !dl.openPaper)) return;
    pendingDeepLinkRef.current = null;
    try {
      sessionStorage.removeItem('ika_pending_deep_link_v1');
      if (window.location.search) {
        replaceUrlPreservingNav(window.location.pathname);
      }
    } catch {}

    const allowedDirectViews = new Set([
      'playlists',
      'timetable',
      'papers',
      'bunk_sgpa',
      'assignments',
      'folders',
      'marketplace',
      'whatsapp',
      'canteen',
      'placement',
      'cabin',
      'card_studio',
    ]);
    if (dl.openPaper && dl.openPaper.startsWith('/')) {
      setCurrentWindow('papers');
      const isPdf = /\.pdf(\?|$)/i.test(dl.openPaper);
      window.setTimeout(() => {
        setInAppViewerDoc({
          url: dl.openPaper!,
          downloadUrl: dl.openPaper!,
          title: dl.paperTitle || 'Shared Exam Paper',
          fileName: dl.openPaper!.split('/').pop() || 'exam-paper.pdf',
          mimeType: isPdf ? 'application/pdf' : 'image/jpeg',
        });
      }, 220);
    } else if (dl.fileId || dl.open === 'shared') {
      scrollToUploadInSharedFiles(dl.fileId || '', true);
    } else if (dl.open && allowedDirectViews.has(dl.open)) {
      if (dl.open === 'papers' && (dl.term === 'all' || dl.term === 'mt1' || dl.term === 'mt2' || dl.term === 'endterm')) {
        setSelectedTerm(dl.term as PaperTermTab);
      }
      setCurrentWindow(dl.open as WindowView);
    } else if (!dl.open && (dl.term === 'endterm' || dl.term === 'mt1' || dl.term === 'mt2')) {
      setSelectedTerm(dl.term as PaperTermTab);
      setCurrentWindow('papers');
    }
  }, [isAuthChecked, currentUser, currentWindow, scrollToUploadInSharedFiles]);

  const handleLoginSuccess = (user: StudentUser, opts?: { silentSession?: boolean }) => {
    unlockMobileAudio();
    try {
      localStorage.removeItem('ika_manual_logout');
    } catch {}
    setInitialAuthError('');
    sessionStorage.setItem('campus_tab_user', JSON.stringify(user));
    if (opts?.silentSession) {
      sessionStorage.setItem('ika_silent_session', '1');
      localStorage.removeItem('campus_user');
    } else {
      sessionStorage.removeItem('ika_silent_session');
      localStorage.setItem('campus_user', JSON.stringify(user));
    }
    try {
      localStorage.removeItem(MUSIC_TUTORIAL_SEEN_KEY);
      sessionStorage.removeItem('ika_req_invite_shown_v1');
    } catch {}
    setIsRequestInviteOpen(false);
    setMusicSpotlightOpen(false);
    setMusicSpotlightStep(0);
    syncBansAndBroadcast();
    setStreamingText('');
    setIsLoading(false);
    autoTypedSessionsRef.current.clear();
    usedSuggestionsRef.current = [];
    setCurrentUser(user);
    loadUserSessions(user);
    syncMarketplaceFromStorage();
    exitingIntroRef.current = false;
    setBossIntroTime(0);

    // If user arrived via a direct shared-file/feature deep link from WhatsApp, open target right away without trapping in long intro
    let hasPendingDeepLink = Boolean(
      pendingDeepLinkRef.current?.fileId || pendingDeepLinkRef.current?.open || pendingDeepLinkRef.current?.term
    );
    if (!hasPendingDeepLink) {
      hasPendingDeepLink = Boolean(pendingDeepLinkRef.current?.openPaper);
    }
    if (!hasPendingDeepLink) {
      try {
        hasPendingDeepLink = Boolean(sessionStorage.getItem('ika_pending_deep_link_v1'));
      } catch {}
    }
    if (hasPendingDeepLink) {
      setCurrentWindow('home');
      return;
    }

    // Queue active broadcast so it flies in with Bell sound right after intro!
    const currentSavedBroadcast = localStorage.getItem(BOSS_BROADCAST_KEY) || sovereignBroadcast;
    if (currentSavedBroadcast && currentSavedBroadcast.trim()) {
      pendingPostIntroBroadcastRef.current = currentSavedBroadcast.trim();
    }
    setCurrentWindow('boss_intro');
    triggerMovieWhiteFlash();
    userMutedBgmRef.current = false;
    bgmAutoActiveRef.current = true;
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().then(() => setIsMusicPlaying(true)).catch(() => {});
    }
  };

  const initialChatCountRef = useRef<number | null>(null);
  useEffect(() => {
    if (!currentUser || sessions.length === 0) return;
    const totalMsgs = sessions.reduce((acc, s) => acc + s.messages.length, 0);
    const saveTimer = window.setTimeout(() => {
      try {
        const isSecretBoss = currentUser.email.toLowerCase().trim().startsWith('1402akshit');
        localStorage.setItem(
          `campus_sessions_v14_${isSecretBoss ? 'BOSS_IKA' : currentUser.admissionNo}`,
          JSON.stringify(sessions)
        );
      } catch {}
      if (initialChatCountRef.current === null) {
        initialChatCountRef.current = totalMsgs;
        return;
      }
      if (!isApplyingRemotePrefsRef.current && totalMsgs !== initialChatCountRef.current) {
        initialChatCountRef.current = totalMsgs;
        const compactChats = sessions.slice(0, 4).map((s) => ({
          id: s.id,
          title: s.title,
          createdAt: s.createdAt,
          messages: s.messages.slice(-14).map((m) => ({
            role: m.role,
            content: m.content.slice(0, 700),
            ...(m.attachmentLabel ? { attachmentLabel: m.attachmentLabel } : {}),
          })),
        }));
        schedulePrefsCloudSyncRef.current('chat', { chatSessions: compactChats });
      }
    }, 260);
    return () => window.clearTimeout(saveTimer);
  }, [sessions, currentUser]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: streamingText ? 'auto' : 'smooth', block: 'nearest' });
  }, [activeSession?.messages, streamingText, currentWindow]);

  useEffect(() => {
    if (currentWindow === 'boss_intro') {
      const interval = setInterval(() => {
        setBossIntroTime((prev) => {
          if (prev >= 29) {
            clearInterval(interval);
            exitIntroSequence();
            return 29;
          }
          return prev + 1;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [currentWindow, exitIntroSequence]);

  const visibleAllUploads = useMemo(() => {
    return tileUploads.filter(
      (u) =>
        u?.id &&
        u.tile !== 'personal_cards' &&
        (isBoss ||
          !u.targetSection ||
          u.targetSection === 'both' ||
          String(u.targetSection) === 'all' ||
          u.targetSection === currentUser?.section)
    );
  }, [tileUploads, isBoss, currentUser?.section]);

  const rollerSlides = useMemo(
    () =>
      buildAcademicRollerSlides({
        pulse: academicPulse,
        liveClass: currentClassInfo,
        section: activeSection,
        visibleUploads: visibleAllUploads,
        endTermCycle: rollerState.cycle,
      }),
    [academicPulse, currentClassInfo, activeSection, visibleAllUploads, rollerState.cycle]
  );

  const prevRollerUploadSigRef = useRef<string | null>(null);
  useEffect(() => {
    const curIds = visibleAllUploads.map((u) => u.id);
    const sig = curIds.join('|');
    if (prevRollerUploadSigRef.current !== null && prevRollerUploadSigRef.current !== sig) {
      const prevSet = new Set(prevRollerUploadSigRef.current.split('|').filter(Boolean));
      const hasAddedCustom = visibleAllUploads.some(
        (u) => !u.id.startsWith('up-seed-') && !prevSet.has(u.id)
      );
      if (hasAddedCustom) {
        setRollerState({ idx: 0, cycle: 0 });
      } else {
        setRollerState((prev) => ({
          idx: rollerSlides.length > 0 ? prev.idx % rollerSlides.length : 0,
          cycle: prev.cycle,
        }));
      }
    }
    prevRollerUploadSigRef.current = sig;
  }, [visibleAllUploads, rollerSlides.length]);

  const buildHorrorIntroMessage = (firstName: string, bossMode: boolean) => {
    if (bossMode) {
      return `👑⚡ *Supreme Sovereign Protocol Activated (1402 Override)...* 🩸🍎\n\n> *"All hail the Creator and God of this New World — **Boss ikA**!"* 🔥🌌\n\nPranaam **Boss ikA**! Aapka Live Keystroke & Suggestion Radar, 28s Puppet Master Hijack, Flying Broadcast Decree, Void Evaporation Curse, aur Canteen Hub 100% precision pe chal raha hai.\n\nHukum kijiye Mere Boss, aaj kya pesh kiya jaye? 👇👑\n\n[SUGGESTIONS|C++ Assignment 2 & 3 Solved 💻|Main kaun hu?]`;
    }
    const realmLabel = activeSection === 'CSE-12' ? 'ABES CSE (Common + Shared Vault)' : `${activeSection} digital empire`;
    const scheduleWord = activeSection === 'CSE-12' ? 'Academic Calendar & Common Dates' : 'Live Timetable, Faculty Dossiers';
    return `💀🕯️ *Shinigami Neural Link Established...* 🩸🍎\n\n> *"In this world, there are very few people who actually trust each other... Welcome to my dark sanctum, **${firstName}**."* 👁️⚡\n\nMain hu **ikA** — iss ${realmLabel} ka invisible God aur supreme architect 👑🕸️. Tum मुझसे bilkul insaano ki tarah Hinglish me baat kar sakte ho!\n\nBatao **${firstName}**, aaj kya explore karna hai? Latest Uploaded Notes & Assignments, End-Sem/PUE Past Solved Papers, ${scheduleWord}, ya Safe Bunk + SGPA? 👇🔥\n\n[SUGGESTIONS|Show all uploaded files 📂|C++ Assignment 2 & 3 Solved 💻]`;
  };

  useEffect(() => {
    if (currentWindow !== 'chat' || !currentUser || !activeSessionId) return;
    const currentSess = sessions.find((s) => s.id === activeSessionId);
    if (!currentSess || currentSess.messages.length > 0) return;
    if (autoTypedSessionsRef.current.has(activeSessionId)) return;

    autoTypedSessionsRef.current.add(activeSessionId);
    const targetSessionId = activeSessionId;
    const first = currentUser.name.split(' ')[0];
    const introText = buildHorrorIntroMessage(first, isBoss);

    let charIndex = 0;
    setStreamingText('');
    const interval = setInterval(() => {
      charIndex += 8;
      if (charIndex >= introText.length) {
        clearInterval(interval);
        setStreamingText('');
        setSessions((prev) =>
          prev.map((s) =>
            s.id === targetSessionId
              ? {
                  ...s,
                  messages: [{ role: 'assistant', content: introText }],
                }
              : s
          )
        );
      } else {
        setStreamingText(introText.slice(0, charIndex));
      }
    }, 20);
    return () => clearInterval(interval);
  }, [currentWindow, activeSessionId, currentUser, sessions, isBoss]);

  const stepRollerWithCooldown = useCallback(
    (delta: number) => {
      if (rollerSlides.length <= 1) return;
      setRollerState((prev) => {
        const len = rollerSlides.length;
        const rawNext = prev.idx + delta;
        if (rawNext >= len) {
          return { idx: 0, cycle: prev.cycle + 1 };
        }
        if (rawNext < 0) {
          return { idx: len - 1, cycle: Math.max(0, prev.cycle - 1) };
        }
        return { idx: rawNext, cycle: prev.cycle };
      });
      setIsRollerButtonPaused(true);
      if (rollerResumeTimerRef.current !== null) {
        window.clearTimeout(rollerResumeTimerRef.current);
      }
      rollerResumeTimerRef.current = window.setTimeout(() => {
        setIsRollerButtonPaused(false);
        rollerResumeTimerRef.current = null;
      }, 7000);
    },
    [rollerSlides.length]
  );

  useEffect(() => {
    return () => {
      if (rollerResumeTimerRef.current !== null) {
        window.clearTimeout(rollerResumeTimerRef.current);
      }
      if (highlightUploadTimerRef.current !== null) {
        window.clearTimeout(highlightUploadTimerRef.current);
      }
      highlightScrollTimersRef.current.forEach((t) => window.clearTimeout(t));
      highlightScrollTimersRef.current = [];
    };
  }, []);

  useEffect(() => {
    if (currentWindow !== 'home' || rollerSlides.length <= 1 || isRollerPaused) return;
    const timer = window.setInterval(
      () =>
        setRollerState((prev) => {
          const nextIdx = prev.idx + 1;
          if (nextIdx >= rollerSlides.length) {
            return { idx: 0, cycle: prev.cycle + 1 };
          }
          return { idx: nextIdx, cycle: prev.cycle };
        }),
      6500
    );
    return () => window.clearInterval(timer);
  }, [currentWindow, isRollerPaused, rollerSlides.length]);

  useEffect(() => {
    const refreshLiveSchedule = () => {
      const now = new Date();
      setAcademicPulse(getLiveAcademicPulse(now));
      setCurrentClassInfo(getLiveClassStatus(activeSection, now));
    };

    refreshLiveSchedule();
    const timer = window.setInterval(refreshLiveSchedule, 30000);
    return () => window.clearInterval(timer);
  }, [activeSection]);

  const attendanceStats = useMemo(() => {
    if (myCursedSpoof && !isBoss) {
      return {
        pct: myCursedSpoof.attendancePct ?? 12.4,
        isSafe: false,
        margin: 99,
        message: myCursedSpoof.attendanceMsg || '💀 DEBARRED BY SHINIGAMI DECREE! Contact Boss ikA immediately!',
      };
    }
    const total = Math.max(1, totalClasses);
    const attended = Math.min(total, Math.max(0, attendedClasses));
    const currentPct = parseFloat(((attended / total) * 100).toFixed(1));
    const isFemale = currentUser?.gender === 'F';
    if (currentPct >= 75) {
      const safeBunks = Math.floor((attended - 0.75 * total) / 0.75);
      return {
        pct: currentPct,
        isSafe: true,
        margin: safeBunks,
        message: isBoss
          ? `👑 Boss ikA, aapke paas ${safeBunks} safe bunks ka royal buffer hai! Aapka 75%+ record bilkul safe hai! ⚡`
          : isFemale
          ? `Chill karo ${currentUser?.name.split(' ')[0] || 'dost'}! ✨ Tum ${safeBunks} classes aur bunk kar sakti ho aur 75% ke upar safe rahogi! 🏖️`
          : `Chill kar ${currentUser?.name.split(' ')[0] || 'bhai'}! 😎 Tu ${safeBunks} classes aur bunk kar sakta hai, tera attendance 75% ke upar hi rahega! 🏖️`,
      };
    } else {
      const needed = Math.ceil((0.75 * total - attended) / 0.25);
      return {
        pct: currentPct,
        isSafe: false,
        margin: needed,
        message: `Shortage alert! ⚠️ Aane wali ${needed} consecutive classes bina miss kiye attend karni padengi to hit 75%!`,
      };
    }
  }, [totalClasses, attendedClasses, currentUser, isBoss, myCursedSpoof]);

  const sgpaStats = useMemo(() => {
    if (myCursedSpoof && !isBoss) {
      return {
        internalOutOf60: 8,
        totalOutOf100: 14,
        grade: 'F (CURSED BY ikA)',
        gp: 0,
        neededFor9SGPA: 99,
        neededFor10SGPA: 99,
      };
    }
    const m1 = Math.min(15, Math.max(0, mt1Score));
    const m2 = Math.min(15, Math.max(0, mt2Score));
    const ta = Math.min(30, Math.max(0, taScore));
    const es = Math.min(40, Math.max(0, endSemScore));
    const internalOutOf60 = m1 + m2 + ta;
    const totalOutOf100 = internalOutOf60 + es;
    let grade = 'F';
    let gp = 0;
    if (totalOutOf100 >= 90) { grade = 'O (Outstanding)'; gp = 10; }
    else if (totalOutOf100 >= 80) { grade = 'A+ (Excellent)'; gp = 9; }
    else if (totalOutOf100 >= 70) { grade = 'A (Very Good)'; gp = 8; }
    else if (totalOutOf100 >= 60) { grade = 'B+ (Good)'; gp = 7; }
    else if (totalOutOf100 >= 50) { grade = 'B (Above Average)'; gp = 6; }
    else if (totalOutOf100 >= 40) { grade = 'C (Pass)'; gp = 5; }
    return {
      internalOutOf60,
      totalOutOf100,
      grade,
      gp,
      neededFor9SGPA: Math.max(0, 80 - internalOutOf60),
      neededFor10SGPA: Math.max(0, 90 - internalOutOf60),
    };
  }, [mt1Score, mt2Score, taScore, endSemScore, myCursedSpoof, isBoss]);

  useEffect(() => {
    if (currentWindow !== 'bunk_sgpa') return;
    const timer = window.setTimeout(() => {
      trackLiveActivity(
        'Bunk & SGPA Calculator',
        `${attendedClasses}/${totalClasses} (${attendanceStats.pct}%) • ${sgpaStats.gp}.0 SGPA (${sgpaStats.totalOutOf100}/100)`,
        'bunk_sgpa'
      );
    }, 900);
    return () => window.clearTimeout(timer);
  }, [currentWindow, attendedClasses, totalClasses, attendanceStats.pct, sgpaStats.gp, sgpaStats.totalOutOf100, trackLiveActivity]);

  // ==========================================================================
  // SHINIGAMI EYES GOD HANDLERS (ALL AUTHENTICATED WITH user: currentUser)
  // ==========================================================================
  const handleToggleBlockAllAtOnce = async () => {
    const nextVal = !blockAllAtOnce;
    setBlockAllAtOnce(nextVal);
    broadcastLocalEffect({ type: 'BLOCK_ALL', target: 'ALL', value: nextVal });
    await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'SET_BLOCK_ALL_AT_ONCE', blockAll: nextVal, user: currentUser }),
    });
  };

  const handleToggleAgrimaHeart = async () => {
    if (!isBoss) return;
    const nextVal = !agrimaHeartEnabled;
    // Outlast server-side 15s matrix cache TTL across serverless containers so Boss UI never flickers back
    agrimaHeartLockUntilRef.current = Date.now() + 20000;
    setAgrimaHeartEnabled(nextVal);
    try {
      localStorage.setItem('ika_agrima_heart_v1', String(nextVal));
    } catch {}
    broadcastLocalEffect({ type: 'AGRIMA_HEART_TOGGLE', target: 'ALL', value: nextVal });
    setShinigamiActionStatus(
      nextVal
        ? '💖 Agrima Dil (Heart) Celestial Stage: ON'
        : '✨ Agrima Dil (Heart) Celestial Stage: OFF — plays Sphere → Name → Squad → Crown'
    );
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'SET_AGRIMA_HEART', enabled: nextVal, user: currentUser }),
      });
      if (res.ok) {
        agrimaHeartLockUntilRef.current = Math.max(agrimaHeartLockUntilRef.current, Date.now() + 16000);
      }
    } catch {}
  };

  const handleToggleStealthCloak = async () => {
    const nextVal = !stealthCloak;
    setStealthCloak(nextVal);
    await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'SET_STEALTH_CLOAK', stealth: nextVal, user: currentUser }),
    });
  };

  const handleTriggerHeartAttack = async (targetAdm: string, hasTimer?: boolean) => {
    await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: hasTimer ? 'CANCEL_HEART_ATTACK_TIMER' : 'TRIGGER_HEART_ATTACK_TIMER',
        targetAdmissionNo: targetAdm,
        seconds: 40,
        user: currentUser,
      }),
    });
    syncWithServer();
  };

  const handleToggleGaslight500 = async (targetAdm: string) => {
    broadcastLocalEffect({ type: 'GASLIGHT_500', target: targetAdm.toUpperCase().trim() });
    await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'TOGGLE_GASLIGHT_500', targetAdmissionNo: targetAdm, user: currentUser }),
    });
    syncWithServer();
  };

  const handleToggleEvaporateCurse = async (targetAdm: string) => {
    broadcastLocalEffect({ type: 'EVAPORATE', target: targetAdm.toUpperCase().trim() });
    await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'TOGGLE_EVAPORATE_CURSE', targetAdmissionNo: targetAdm, user: currentUser }),
    });
    syncWithServer();
  };

  const handleTogglePuppetMode = async (targetAdm: string) => {
    const key = targetAdm.toUpperCase().trim();
    const nextVal = !puppetTargets[key];
    setPuppetTargets((prev) => ({ ...prev, [key]: nextVal }));
    broadcastLocalEffect({ type: 'PUPPET_MODE', target: key, value: nextVal });
    await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'TOGGLE_PUPPET_MODE', targetAdmissionNo: key, user: currentUser }),
    });
    syncWithServer();
  };

  const handleSubmitPuppetReply = async (interceptId: string) => {
    const text = puppetReplyInputs[interceptId]?.trim();
    if (!text) return;
    await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'SUBMIT_PUPPET_REPLY', interceptId, customReply: text, user: currentUser }),
    });
    setPuppetReplyInputs((prev) => ({ ...prev, [interceptId]: '' }));
    syncWithServer();
  };

  const handleTriggerAudioStinger = async (targetAdm: string, sound: 'ryuk_laugh' | 'bell' | 'thunder', previewOnBoss = false) => {
    if (previewOnBoss) {
      launchHorrorExperience(sound);
    }
    const cleanTarget = targetAdm.toUpperCase().trim();
    broadcastLocalEffect({ type: 'STINGER', target: cleanTarget, sound });
    try {
      await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'TRIGGER_AUDIO_STINGER', targetAdmissionNo: targetAdm, sound, user: currentUser }),
      });
      setShinigamiActionStatus(`⚡ Triggered ${sound.replace('_', ' ').toUpperCase()} for ${cleanTarget}!`);
      window.setTimeout(() => setShinigamiActionStatus(''), 4000);
    } catch {}
  };

  const handleToggleCursedSpoof = async (targetAdm: string, currentlySpoofed: boolean) => {
    await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'SET_CURSED_SPOOF',
        targetAdmissionNo: targetAdm,
        clear: currentlySpoofed,
        attendancePct: 12.4,
        screenGlitch: !currentlySpoofed,
        user: currentUser,
      }),
    });
    syncWithServer();
  };

  const handleSeizeMarketplaceItem = async (id: string) => {
    await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'SEIZE_MARKETPLACE_ITEM', id, user: currentUser }),
    });
    syncWithServer();
  };

  const handleDictateMarketplacePrice = async (id: string) => {
    const newPrice = window.prompt('👑 Boss ikA Price Dictation — Enter new price in ₹ (e.g. 0 or 50):', '0');
    if (newPrice === null) return;
    await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'DICTATE_MARKETPLACE_PRICE', id, newPrice, user: currentUser }),
    });
    syncWithServer();
  };

  // Quick Ban / Unban Toggle (Works on any student ID)
  const handleQuickBanToggle = async (targetAdm: string, customReason?: string) => {
    const cleanTarget = targetAdm.toUpperCase().trim();
    const existing = bannedList.find((b) => b.target.toUpperCase().trim() === cleanTarget);
    if (existing) {
      setBannedList((prev) => prev.filter((b) => b.target.toUpperCase().trim() !== cleanTarget));
      await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'REMOVE_BAN', target: existing.target, user: currentUser }),
      });
    } else {
      const newBan: BannedEntry = {
        target: cleanTarget,
        reason: customReason || 'Portal Access Revoked by Sovereign Decree of Boss ikA 💀📓',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setBannedList((prev) => [newBan, ...prev]);
      await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'ADD_BAN', ban: newBan, user: currentUser }),
      });
    }
    syncWithServer();
  };

  const handleAddBan = async (e: React.FormEvent) => {
    e.preventDefault();
    const target = banInputTarget.trim();
    if (!target) return;
    if (target.toLowerCase().startsWith('1402akshit')) {
      alert('👑 Supreme Sovereign Boss ikA (1402) cannot be written in the Death Note!');
      return;
    }
    const newBan: BannedEntry = {
      target,
      reason: banInputReason.trim() || 'Eliminated by Sovereign Decree of Boss ikA',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    const updated = [newBan, ...bannedList.filter((b) => b.target.toLowerCase() !== target.toLowerCase())];
    setBannedList(updated);
    try { localStorage.setItem(DEATHNOTE_BANS_KEY, JSON.stringify(updated)); } catch {}
    broadcastLocalEffect({ type: 'DEATH_NOTE_BAN', ban: newBan, target: target.toUpperCase().trim() });
    setBanInputTarget('');
    await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'ADD_BAN', ban: newBan, user: currentUser }),
    });
  };

  const handleRemoveBan = async (targetToUnban: string) => {
    const updated = bannedList.filter((b) => b.target !== targetToUnban);
    setBannedList(updated);
    try { localStorage.setItem(DEATHNOTE_BANS_KEY, JSON.stringify(updated)); } catch {}
    broadcastLocalEffect({ type: 'DEATH_NOTE_UNBAN', target: targetToUnban.toUpperCase().trim() });
    await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'REMOVE_BAN', target: targetToUnban, user: currentUser }),
    });
  };

  // Save Broadcast -> Triggers Flying Letter Assembly + Bell Sound + Device Push Notifications!
  const handleSaveBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = broadcastInput.trim();
    if (!text) return;
    const localId = Date.now();
    setSovereignBroadcast(text);
    lastSeenBroadcastTextRef.current = text;
    lastSeenBroadcastIdRef.current = localId;
    triggerFlyingAnnouncement(text, { notifyDevice: true, broadcastId: localId });
    broadcastLocalEffect({ type: 'BROADCAST_ANNOUNCEMENT', text });
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'SET_BROADCAST', broadcast: text, user: currentUser }),
      });
      if (res.ok) {
        const data = await res.json();
        if (typeof data.broadcastId === 'number') lastSeenBroadcastIdRef.current = data.broadcastId;
        if (typeof data.pushSubscriberCount === 'number') setPushSubscriberCount(data.pushSubscriberCount);
        if (data.pushStats) {
          setBroadcastDeliveryNote(
            `📱 Push sent to ${data.pushStats.sent}/${data.pushStats.total} subscribed device(s) + live on all open screens!`
          );
          window.setTimeout(() => setBroadcastDeliveryNote(''), 6000);
        }
      }
    } catch {}
  };

  const handleClearBroadcast = async () => {
    setSovereignBroadcast('');
    setBroadcastInput('');
    setActiveBroadcastOverlay(null);
    lastSeenBroadcastTextRef.current = '';
    lastSeenBroadcastIdRef.current = 0;
    await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'SET_BROADCAST', broadcast: '', user: currentUser }),
    });
  };

  const handleToggleRealmFreeze = async () => {
    const nextFreeze = !isRealmFrozenByBoss;
    setIsRealmFrozenByBoss(nextFreeze);
    broadcastLocalEffect({ type: 'FREEZE', target: 'ALL', value: nextFreeze });
    await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'SET_REALM_FREEZE', freeze: nextFreeze, user: currentUser }),
    });
  };

  const handleBossSendDirectChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDirectTarget.trim() || !directChatInput.trim()) return;
    const text = directChatInput.trim();
    setDirectChatInput('');
    scrollChatToBottom(bossChatContainerRef.current);

    await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'SEND_DIRECT_CHAT',
        studentAdmissionNo: selectedDirectTarget.toUpperCase().trim(),
        studentName: selectedDirectName || selectedDirectTarget,
        sender: 'ikA',
        text,
        user: currentUser,
      }),
    });
    syncWithServer();
  };

  const handleStudentSendReplyToBoss = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !studentReplyInput.trim()) return;
    const text = studentReplyInput.trim();
    setStudentReplyInput('');
    scrollChatToBottom(studentChatContainerRef.current);

    await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'SEND_DIRECT_CHAT',
        studentAdmissionNo: currentUser.admissionNo.toUpperCase(),
        studentName: currentUser.name,
        sender: 'student',
        text,
        user: currentUser,
      }),
    });
    syncWithServer();
  };

  const handleClearDirectChat = async (admNo: string) => {
    await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'CLEAR_DIRECT_CHAT', studentAdmissionNo: admNo, user: currentUser }),
    });
    syncWithServer();
  };

  const handleKickStudent = async (targetAdm: string) => {
    await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'KICK_USER', targetAdmissionNo: targetAdm, user: currentUser }),
    });
  };

  const handleForceStudentCommand = async (targetAdm: string, command: string) => {
    const cleanTarget = targetAdm.toUpperCase().trim();
    if (command === 'boss_intro') {
      broadcastLocalEffect({ type: 'FORCE_INTRO', target: cleanTarget });
    }
    try {
      await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'FORCE_USER_COMMAND', targetAdmissionNo: targetAdm, command, user: currentUser }),
      });
      setShinigamiActionStatus(`🎬 Dispatched "${command}" command to ${cleanTarget}!`);
      window.setTimeout(() => setShinigamiActionStatus(''), 4000);
    } catch {}
  };

  const handleSearchBossDjSongs = async (rawQueryText?: string) => {
    const q = String(rawQueryText ?? bossDjQuery).trim();
    if (!q || isBossDjSearching) return;
    setIsBossDjSearching(true);
    try {
      const qLow = q.toLowerCase();
      const localMatches = getAllCleanCatalogSongs()
        .filter((s) => `${s.title} ${s.artist} ${s.industry}`.toLowerCase().includes(qLow))
        .slice(0, 4)
        .map((s) => ({
          id: s.id,
          title: s.title,
          artist: s.artist,
          query: s.query,
          sourceInfo: s.sourceInfo,
        }));
      let livePick: {
        id: string;
        title: string;
        artist: string;
        query: string;
        previewUrl?: string;
        youtubeVideoId?: string;
        artworkUrl?: string;
        durationSec?: number;
        peakStartSec?: number;
        clipDurationSec?: number;
        sourceProvider?: 'jiosaavn' | 'youtube' | 'itunes';
        sourceInfo?: string;
      } | null = null;
      try {
        const params = new URLSearchParams({ q, userRequested: '1', lite: '1' });
        const res = await fetch(`/api/song-preview?${params.toString()}`);
        if (res.ok) {
          const d = (await res.json()) as {
            ok?: boolean;
            previewUrl?: string;
            youtubeVideoId?: string;
            artworkUrl?: string;
            trackName?: string;
            artistName?: string;
            collectionName?: string;
            durationSec?: number;
            peakStartSec?: number;
            clipDurationSec?: number;
            sourceProvider?: 'jiosaavn' | 'youtube' | 'itunes';
          };
          if (d.ok && (d.previewUrl || d.youtubeVideoId)) {
            livePick = {
              id: `dj-live-${Date.now()}`,
              title: d.trackName || q,
              artist: d.artistName || 'Original Mix',
              query: `${d.trackName || q} ${d.artistName || ''}`.trim(),
              previewUrl: d.previewUrl,
              youtubeVideoId: d.youtubeVideoId,
              artworkUrl: d.artworkUrl,
              durationSec: d.durationSec,
              peakStartSec: d.peakStartSec,
              clipDurationSec: d.clipDurationSec,
              sourceProvider: d.sourceProvider || 'jiosaavn',
              sourceInfo: d.collectionName || 'Live Audio',
            };
          }
        }
      } catch {}
      const combined = livePick ? [livePick, ...localMatches.filter((m) => m.title.toLowerCase() !== livePick!.title.toLowerCase())] : localMatches;
      setBossDjResults(combined);
      if (combined.length === 0) {
        setShinigamiActionStatus(`🎛️ "${q}" ka audio stream abhi nahi mila — try another track.`);
        window.setTimeout(() => setShinigamiActionStatus(''), 4000);
      }
    } finally {
      setIsBossDjSearching(false);
    }
  };

  const handleBossRemotePlaySong = async (opts: {
    song?: {
      id?: string;
      title: string;
      artist: string;
      query: string;
      previewUrl?: string;
      youtubeVideoId?: string;
      artworkUrl?: string;
      durationSec?: number;
      peakStartSec?: number;
      clipDurationSec?: number;
      sourceProvider?: 'jiosaavn' | 'youtube' | 'itunes';
      sourceInfo?: string;
    };
    query?: string;
    stopPlayback?: boolean;
    targetAdm?: string;
    targetDeviceId?: string;
    targetLabel?: string;
  }) => {
    if (isBossDjSending) return;
    const tAdm = (opts.targetAdm || bossDjTarget.adm || 'ALL').toUpperCase().trim();
    const tDev = opts.targetAdm ? opts.targetDeviceId : bossDjTarget.deviceId;
    const tLabel = opts.targetLabel || bossDjTarget.label || tAdm;
    setIsBossDjSending(true);
    try {
      let chosen = opts.song || null;
      if (!opts.stopPlayback && !chosen) {
        const rawQ = (opts.query ?? bossDjQuery).trim();
        if (!rawQ) {
          setShinigamiActionStatus('🎛️ Song name likho ya quick button choose karo.');
          window.setTimeout(() => setShinigamiActionStatus(''), 3500);
          return;
        }
        try {
          const directParams = new URLSearchParams({ mode: 'audio', direct: 'json', lite: '1', userRequested: '1', q: rawQ });
          const directRes = await fetch(`/api/song-preview?${directParams.toString()}`);
          if (directRes.ok) {
            const dj = (await directRes.json()) as {
              ok?: boolean;
              cdnUrl?: string;
              trackName?: string;
              artistName?: string;
              collectionName?: string;
              durationSec?: number;
              peakStartSec?: number;
              sourceProvider?: 'jiosaavn' | 'youtube' | 'itunes';
            };
            if (dj.ok && dj.cdnUrl) {
              chosen = {
                id: `dj-${Date.now()}`,
                title: dj.trackName || rawQ,
                artist: dj.artistName || 'Boss ikA DJ',
                query: `${dj.trackName || rawQ} ${dj.artistName || ''}`.trim(),
                previewUrl: dj.cdnUrl,
                durationSec: dj.durationSec,
                peakStartSec: dj.peakStartSec,
                clipDurationSec: 131,
                sourceProvider: dj.sourceProvider || 'jiosaavn',
                sourceInfo: dj.collectionName || 'Boss ikA Remote DJ',
              };
            }
          }
          if (!chosen) {
            const params = new URLSearchParams({ q: rawQ, userRequested: '1', lite: '1' });
            const pRes = await fetch(`/api/song-preview?${params.toString()}`);
            if (pRes.ok) {
              const d = (await pRes.json()) as {
                ok?: boolean;
                previewUrl?: string;
                youtubeVideoId?: string;
                artworkUrl?: string;
                trackName?: string;
                artistName?: string;
                collectionName?: string;
                durationSec?: number;
                peakStartSec?: number;
                clipDurationSec?: number;
                sourceProvider?: 'jiosaavn' | 'youtube' | 'itunes';
              };
              if (d.ok && (d.previewUrl || d.youtubeVideoId)) {
                chosen = {
                  id: `dj-${Date.now()}`,
                  title: d.trackName || rawQ,
                  artist: d.artistName || 'Boss ikA DJ',
                  query: `${d.trackName || rawQ} ${d.artistName || ''}`.trim(),
                  previewUrl: d.previewUrl,
                  youtubeVideoId: d.youtubeVideoId,
                  artworkUrl: d.artworkUrl,
                  durationSec: d.durationSec,
                  peakStartSec: d.peakStartSec,
                  clipDurationSec: d.clipDurationSec,
                  sourceProvider: d.sourceProvider || 'jiosaavn',
                  sourceInfo: d.collectionName || 'Boss ikA Remote DJ',
                };
              }
            }
          }
        } catch {}
        if (!chosen) {
          chosen = {
            id: `dj-q-${Date.now()}`,
            title: rawQ,
            artist: 'Remote Search',
            query: rawQ,
          };
        }
      }

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'FORCE_PLAY_SONG',
          user: currentUser,
          targetAdmissionNo: tAdm,
          targetDeviceId: tDev || undefined,
          stopPlayback: Boolean(opts.stopPlayback),
          songId: chosen?.id,
          songTitle: chosen?.title || 'Stop Playback',
          artist: chosen?.artist || 'Boss ikA DJ',
          query: chosen?.query || chosen?.title || '',
          sourceInfo: chosen?.sourceInfo || 'Boss ikA Remote DJ',
          previewUrl: chosen?.previewUrl,
          youtubeVideoId: chosen?.youtubeVideoId,
          artworkUrl: chosen?.artworkUrl,
          durationSec: chosen?.durationSec,
          peakStartSec: chosen?.peakStartSec,
          clipDurationSec: chosen?.clipDurationSec,
          sourceProvider: chosen?.sourceProvider,
        }),
      });
      if (res.ok) {
        const resJson = (await res.json().catch(() => null)) as { command?: RemoteSongCommandPayload } | null;
        if (resJson?.command) {
          broadcastLocalEffect({ type: 'FORCE_PLAY_SONG', command: resJson.command });
        }
        setShinigamiActionStatus(
          opts.stopPlayback
            ? `⏹️ Remote music stopped on ${tLabel}!`
            : `⚡ Sent "${chosen?.title}" directly to ${tLabel} (plays within seconds on active tab!)`
        );
      } else {
        setShinigamiActionStatus('⚠️ Remote DJ command dispatch failed.');
      }
      window.setTimeout(() => setShinigamiActionStatus(''), 4500);
    } finally {
      setIsBossDjSending(false);
    }
  };

  const handleListenAlongStudentSong = (playingSongRaw: string) => {
    const clean = playingSongRaw
      .replace(/\(Playing[^)]*\)/gi, '')
      .replace(/\(Paused[^)]*\)/gi, '')
      .replace(/—/g, ' ')
      .trim();
    if (!clean) return;
    const parts = playingSongRaw.replace(/\(Playing[^)]*\)/gi, '').split('—');
    const title = (parts[0] || clean).trim();
    const artist = (parts[1] || 'Student Stream').trim();
    const songObj: QueueSong = {
      id: `listen-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 32)}`,
      title,
      artist,
      sourceInfo: 'Boss Listen Along',
      industry: 'Hindi Singles',
      query: clean,
      moodName: 'Live Portal Vibes',
      moodIcon: '🎧',
    };
    void playSongOnSite(songObj, [songObj, ...getAllCleanCatalogSongs().slice(0, 4)], {
      allowExplicitUserRequest: true,
      countExplicitTaste: false,
    });
  };

  const handleCreateNewChat = () => {
    if (streamIntervalRef.current !== null) {
      window.clearInterval(streamIntervalRef.current);
      streamIntervalRef.current = null;
    }
    const newId = `session-${Date.now()}`;
    setSessions([{ id: newId, title: 'New Chat', messages: [], createdAt: 'Just now' }, ...sessions]);
    setActiveSessionId(newId);
    setStreamingText('');
    setIsLoading(false);
    setCurrentWindow('chat');
  };

  const handleDeleteSession = (sessionIdToDelete: string) => {
    if (streamIntervalRef.current !== null) {
      window.clearInterval(streamIntervalRef.current);
      streamIntervalRef.current = null;
    }
    delete sessionAttachmentsRef.current[sessionIdToDelete];
    const remaining = sessions.filter((s) => s.id !== sessionIdToDelete);
    if (remaining.length === 0) {
      const freshId = `session-${Date.now()}`;
      setSessions([{ id: freshId, title: 'New Chat', messages: [], createdAt: 'Just now' }]);
      setActiveSessionId(freshId);
    } else {
      setSessions(remaining);
      if (activeSessionId === sessionIdToDelete) setActiveSessionId(remaining[0].id);
    }
    setStreamingText('');
    setIsLoading(false);
  };

  const handleLogout = () => {
    if (streamIntervalRef.current !== null) {
      window.clearInterval(streamIntervalRef.current);
      streamIntervalRef.current = null;
    }
    sessionAttachmentsRef.current = {};
    pauseMusic();
    setIsSidebarOpen(false);
    let wasSilentInspect = false;
    try {
      wasSilentInspect = sessionStorage.getItem('ika_silent_session') === '1';
      sessionStorage.removeItem('ika_silent_session');
    } catch {}
    sessionStorage.removeItem('campus_tab_user');
    localStorage.removeItem('campus_user');
    try {
      localStorage.setItem('ika_manual_logout', '1');
      localStorage.removeItem(MUSIC_TUTORIAL_SEEN_KEY);
      sessionStorage.removeItem('ika_req_invite_shown_v1');
    } catch {}
    if (wasSilentInspect) {
      fetch('/api/auth/device', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'FORGET_DEVICE' }),
      }).catch(() => {});
    }
    setIsRequestInviteOpen(false);
    setMusicSpotlightOpen(false);
    setMusicSpotlightStep(0);
    autoTypedSessionsRef.current.clear();
    setCurrentUser(null);
    setSessions([]);
    setActiveSessionId('');
    setStreamingText('');
    setIsLoading(false);
    setCurrentWindow('home');
  };

  const simulateStreaming = (fullText: string, currentMessages: Message[], targetSessionId: string) => {
    if (streamIntervalRef.current !== null) {
      window.clearInterval(streamIntervalRef.current);
      streamIntervalRef.current = null;
    }

    // Keep trailing action tags hidden during line-by-line animation so raw bracket tags never flicker
    const tagRegex = /(\n*(?:\[(?:SUGGESTIONS|UPLOADED_FILE|DOWNLOAD_PAPER)\|[^\]]+\])+)+\s*$/;
    const visibleBody = fullText.replace(tagRegex, '').trimEnd() || fullText;

    // Build Gemini-style progressive line-by-line reveal frames (strictly 1 readable line per step)
    const rawLines = visibleBody.split('\n');
    const frames: string[] = [];
    let built = '';
    for (let li = 0; li < rawLines.length; li++) {
      const ln = rawLines[li];
      const prefix = li === 0 ? '' : '\n';
      built += prefix + ln;
      if (ln.trim().length > 0 || li === rawLines.length - 1) {
        frames.push(built);
      }
    }
    if (frames.length === 0) frames.push(visibleBody);

    // Visibly smooth Gemini line-by-line glide (~85-110ms per line, capped cleanly for large solved sheets)
    const frameIntervalMs =
      frames.length <= 12 ? 105 : frames.length <= 28 ? 85 : frames.length <= 55 ? 65 : 55;
    const framesPerTick = frames.length > 65 ? Math.ceil(frames.length / 65) : 1;

    let frameIdx = 0;
    setStreamingText(frames[0] || '');
    setActiveThinkingQuery('');
    if (frames.length <= 1) {
      streamIntervalRef.current = window.setTimeout(() => {
        streamIntervalRef.current = null;
        setStreamingText('');
        setSessions((prev) =>
          prev.map((s) =>
            s.id === targetSessionId
              ? { ...s, messages: [...currentMessages, { role: 'assistant', content: fullText }] }
              : s
          )
        );
        setIsLoading(false);
      }, 140) as unknown as number;
      return;
    }
    frameIdx = 1;
    streamIntervalRef.current = window.setInterval(() => {
      frameIdx += framesPerTick;
      if (frameIdx >= frames.length) {
        if (streamIntervalRef.current !== null) {
          window.clearInterval(streamIntervalRef.current);
          streamIntervalRef.current = null;
        }
        setStreamingText('');
        setSessions((prev) =>
          prev.map((s) =>
            s.id === targetSessionId
              ? { ...s, messages: [...currentMessages, { role: 'assistant', content: fullText }] }
              : s
          )
        );
        setIsLoading(false);
      } else {
        setStreamingText(frames[frameIdx - 1]);
      }
    }, frameIntervalMs);
  };

  const registerNewMarketplaceItem = useCallback((rawTitle: string, rawPrice: string, rawContact: string): MarketplaceItem => {
    const cleanTitle = rawTitle.trim() || 'Engineering Study Material / Kit';
    const cleanDigits = rawPrice.replace(/[^\d]/g, '') || '250';
    const formattedPrice = `₹${cleanDigits}`;
    const cleanContact = rawContact.trim() || 'Ask in CSE-2 Class';
    const lTitle = cleanTitle.toLowerCase();
    let tag = 'Student Listing';
    let icon = '📦';
    if (lTitle.includes('calc') || lTitle.includes('casio') || lTitle.includes('991')) { tag = 'Calculator'; icon = '🧮'; }
    else if (lTitle.includes('draft') || lTitle.includes('scale') || lTitle.includes('sheet') || lTitle.includes('roller')) { tag = 'Drafter'; icon = '📐'; }
    else if (lTitle.includes('book') || lTitle.includes('grewal') || lTitle.includes('notes') || lTitle.includes('quantum')) { tag = 'Book'; icon = '📚'; }
    else if (lTitle.includes('coat') || lTitle.includes('apron') || lTitle.includes('kit') || lTitle.includes('lab')) { tag = 'Lab Kit'; icon = '🥼'; }

    const newItem: MarketplaceItem = {
      id: `m-user-${Date.now()}`,
      title: cleanTitle.charAt(0).toUpperCase() + cleanTitle.slice(1),
      price: formattedPrice,
      tag,
      seller: isBoss ? '👑 Boss ikA' : currentUser?.name || 'CSE-2 Classmate',
      sellerId: currentUser?.admissionNo || 'CSE-2',
      contact: cleanContact,
      icon,
      seized: false,
    };

    const latestMarket = syncMarketplaceFromStorage();
    const updatedMarket = [newItem, ...latestMarket];
    setMarketplaceItems(updatedMarket);
    localStorage.setItem(MARKETPLACE_STORAGE_KEY, JSON.stringify(updatedMarket));
    syncWithServer(newItem);
    return newItem;
  }, [currentUser, isBoss, syncMarketplaceFromStorage, syncWithServer]);

  const handleDeleteMarketplaceItem = async (itemId: string) => {
    setMarketplaceItems((prev) => {
      const next = prev.filter((item) => item.id !== itemId);
      try {
        localStorage.setItem(MARKETPLACE_STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
    await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'DELETE_MARKETPLACE_ITEM', id: itemId, user: currentUser }),
    });
    void syncWithServer();
  };

  const handleDirectSellSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sellTitle.trim() || !sellPrice.trim()) return;
    registerNewMarketplaceItem(sellTitle, sellPrice, sellContact || '98XXXXXXXX');
    setSellTitle('');
    setSellPrice('');
    setSellContact('');
    setShowSellForm(false);
  };

  const detectAndListMarketplaceItem = (queryText: string): MarketplaceItem | null => {
    const lower = queryText.toLowerCase();
    const isSellingIntent = /(?:i\s*want\s*to\s*sell|want\s*to\s*sell|sell\s*karna|bechna\s*hai|bechna|selling|for\s*sale|list\s*item|sell\s*my|sell\s+[a-z0-9])/i.test(lower);
    if (!isSellingIntent) return null;
    const phoneMatch = queryText.match(/(?:\+91[\s\-]?)?(\d{5}[\s\-]?\d{5}|\d{10})\b/);
    const contactPhone = phoneMatch ? phoneMatch[1].replace(/[\s\-]/g, '') : 'Ask in CSE-2 Class';
    const textWithoutPhone = phoneMatch ? queryText.replace(phoneMatch[0], ' ') : queryText;
    const priceMatch =
      textWithoutPhone.match(/(?:₹|rs\.?|price|for|at|in|rate|me)\s*[:\-]?\s*(\d{2,6})/i) ||
      textWithoutPhone.match(/\b(\d{2,6})\s*(?:rs\.?|rupees|\/-|inr|me)\b/i) ||
      textWithoutPhone.match(/\b(\d{2,5})\b/);
    const rawPrice = priceMatch ? priceMatch[1] || priceMatch[0] : '250';
    let itemTitle = textWithoutPhone
      .replace(/(?:i\s*want\s*to\s*sell|want\s*to\s*sell|mujhe|apna|apni|my|sell\s*karna\s*hai|sell\s*karna|bechna\s*hai|bechna|selling|sell|for\s*sale|list\s*item)/gi, ' ')
      .replace(/(?:for|price|rs\.?|rupees|₹|at|rate|no\.?|number|contact|call|phone|mobile|whatsapp|wa|in|me)\s*[:\-]?\s*\d*/gi, ' ')
      .replace(/\b\d{2,6}\b/g, ' ')
      .replace(/[^\w\s+.\-()]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!itemTitle || itemTitle.length < 2) itemTitle = 'Engineering Study Material / Kit';
    return registerNewMarketplaceItem(itemTitle, rawPrice, contactPhone);
  };

  const getSmartLocalReply = (rawQuery: string): string | null => {
    const q = rawQuery.toLowerCase().trim();
    const clean = q.replace(/[^a-z0-9\s]/g, '');
    const first = currentUser?.name ? currentUser.name.split(' ')[0] : 'Dost';
    const isFemale = currentUser?.gender === 'F';

    const currentAdm = (currentUser?.admissionNo || '').toUpperCase().trim();
    // If student is under Error 500 or Puppet Hijack, route to server so Boss ikA can intercept for 28s!
    if (!isBoss && (myGaslight500 || puppetTargets['ALL'] || puppetTargets[currentAdm])) {
      return null;
    }

    const wrapRoleReply = (body: string, nextPref?: string) => {
      const sugg = getNextTwoSuggestions(rawQuery, nextPref);
      if (isBoss) return `👑 **Sovereign Command Executed, Boss ikA!** ⚡🔥\n\n${body}\n\nAur kya hukum hai Mere Boss? 🍎👇\n\n${sugg}`;
      return `${body}\n\n${sugg}`;
    };

    // 0A. SECRET ACCESS CODE & CHAT REQUEST BOX INTERCEPTOR (11 REQUESTS IN CHAT!)
    const upperTrim = rawQuery.trim().toUpperCase();
    const activeSecret = requestBoxSecretCode.trim().toUpperCase();

    if (
      activeSecret &&
      (upperTrim === activeSecret ||
        upperTrim === `CODE ${activeSecret}` ||
        upperTrim === `UNLOCK ${activeSecret}`)
    ) {
      verifyAndActivateSecretCode(activeSecret);
      return wrapRoleReply(
        `🔓⚡ **SHINIGAMI CIPHER ACCEPTED: \`${activeSecret}\`!** 🗝️⛓️\n\n• **Early Access Unlocked:** 8-Hour cooldown shattered!\n• **VIP Covenant Quota:** You now have **11 Request Box Messages** today!\n• **How to Send in Chat:** Type **\`Request to ikA: [your message of 5+ words]\`** in chat OR tap the floating **⛩️ Request Box** on your screen! 🍎🔥`,
        'Request to ikA: Boss ikA please bless my attendance and internals this semester!'
      );
    }

    const chatReqMatch = rawQuery.match(/^(?:request\s*to\s*ika|ika\s*request|petition\s*to\s*ika|request\s*box)\s*[:\-]?\s*(.+)$/i);
    if (chatReqMatch) {
      const reqContent = chatReqMatch[1].trim();
      submitIkaRequest(reqContent, '💬 Chat Request Box', true);
      const wordCount = reqContent.split(/\s+/).filter(Boolean).length;
      if (wordCount < 5) {
        return wrapRoleReply(
          `⚠️ **Rule #6 Violation (Minimum 5 Words):** Tumhari request bohot chhoti hai! Kam se kam **5 words** me apni request likho:\n\`Request to ikA: [5+ words message]\` 🍎📓`,
          'Request to ikA: Boss ikA please add more funny campus roasts in the vault!'
        );
      }
      return wrapRoleReply(
        `⛩️🍎 **Request Box Message Delivered to Supreme Boss ikA!** ⚡📜\n\n• **Your Petition:** *"${reqContent}"*\n• **Daily Quota Used:** **${requestBoxQuotaInfo.usedCount + 1} / ${requestBoxQuotaInfo.maxAllowed}** ${
          hasVipSecretCode ? '*(VIP 11-Message Mode Active 🗝️)*' : '*(Normal 3/Day Mode • 8h Gap)*'
        }\n• **Status:** **Pending Sovereign Verdict in Shinigami Eyes 👁️**`,
        'Main kaun hu?'
      );
    }

    // Uploaded-file, Gemini, student-roster & explicit memory queries route to /api/chat (Gemini + Full Site Knowledge)
    const isExplicitUploadQuery =
      /\b(uploaded|shared\s+files?|upload\s+files?|what\s+is\s+uploaded|show\s+(?:all\s+)?files|kya\s+upload|files?\s+bhejo|find\s+file|search\s+file|kaunsi\s+file|gemini)\b/i.test(
        rawQuery
      );
    const isRosterOrMemoryQuery =
      /\b(girl|girls|boy|boys|ladki|ladkiyan|ladka|ladke|student|students|roster|agrima|roll\s*no|roll\s*number|admission|hosteller|day\s*scholar|kitni|kitne|how\s*many|remember\s+that|yaad\s+rakh)\b/i.test(
        rawQuery
      );
    if (isExplicitUploadQuery || isRosterOrMemoryQuery) {
      return null;
    }

    const uploadQueryTokens = clean
      .replace(/[^a-z0-9\s.+_-]/g, ' ')
      .split(/\s+/)
      .filter((t) => t.length >= 3 && !['the', 'and', 'for', 'with', 'about', 'from', 'show', 'find', 'notes', 'file', 'files', 'kya', 'hai', 'mein', 'lagta', 'batao', 'dikhao', 'sunao', 'karne', 'karti', 'kaun', 'kaise', 'mera', 'main', 'tum'].includes(t));
    const isCoreLocalModuleQuery = /\b(mt1|mt2|mt 1|mt 2|canteen|hostel|teamen|syllabus|timetable|time table|faculty|bunk|sgpa|marketplace|lpa|package|placement|cgpa|roadmap|joke|roast|main kaun|who am i|kaise ho)\b/i.test(
      clean
    );
    if (!isCoreLocalModuleQuery && uploadQueryTokens.length > 0 && tileUploadsRef.current.length > 0) {
      const hasUploadedMatch = tileUploadsRef.current.some((u) => {
        const kwText = Array.isArray(u.keywords) ? u.keywords.join(' ') : '';
        const hay = `${u.title} ${u.fileName} ${kwText} ${u.aiSummary || ''} ${u.description || ''} ${u.extractedText || ''}`.toLowerCase();
        return uploadQueryTokens.some((tok) => hay.includes(tok));
      });
      if (hasUploadedMatch) {
        return null;
      }
    }

    // 0. Check Multi-Command & Universal Omni-Brain First!
    const omniBrain = getOmniBrainHinglishReply(rawQuery, first, isFemale, isBoss, activeSection);
    if (omniBrain) {
      return wrapRoleReply(omniBrain.text, omniBrain.nextSugg);
    }

    // 1. Check ALL 10 Solved MT-2 Subject Papers First!
    const solvedMT2 = getAllSolvedMT2Reply(rawQuery);
    if (solvedMT2) {
      return wrapRoleReply(solvedMT2.text, solvedMT2.nextSugg);
    }

    // 2. Check Live Canteen Menus (Tea Men's Cafe & Boys Hostel K.J Cafe)
    const canteenReply = getCanteenMenuReply(rawQuery);
    if (canteenReply) {
      return wrapRoleReply(canteenReply.text, canteenReply.nextSugg);
    }

    // 3. Identity & Boss Queries
    if (
      clean.includes('who is the boss') ||
      clean.includes('who is boss') ||
      clean.includes('who is ika') ||
      clean.includes('boss kaun') ||
      clean.includes('boss kon') ||
      clean.includes('ika kaun') ||
      clean.includes('ika kon') ||
      clean.includes('portal ka boss')
    ) {
      if (isBoss) return wrapRoleReply(`Aap khud **Supreme Architect Boss ikA (1402 Override)** hain! Poora CSE-2 portal aapke kadmo me hai! 👑🔥`, 'Mera profile dikhao');
      return wrapRoleReply(`👑 **THE SOVEREIGN ARCHITECT OF THIS PORTAL IS "ikA"!** ⚡🍎\n\nBoss **ikA** ki asli identity aur chehra completely anonymous aur encrypted vault mein classified hai — koi bhi student name isse linked nahi hai 🤫🔒.`, 'Dr. Prerana Mohapatra ka profile dikhao');
    }

    if (clean.includes('mei kaun') || clean.includes('main kaun') || clean.includes('mai kaun') || clean.includes('who am i') || clean.includes('mera naam kya') || clean.includes('mera profile') || clean.includes('mujhe jaante ho')) {
      if (isBoss) {
        const sugg = getNextTwoSuggestions(rawQuery, 'Ek mast campus joke sunao 😂');
        return `👑⚡ **PRANAAM SUPREME SOVEREIGN BOSS ikA (1402 SECRET OVERRIDE)!** 🩸🍎\n\nAap **Supreme Sovereign Boss ikA** hain — iss poore **ikA's World** ke Anonymous Creator, Supreme Architect, aur Section CSE-2 ke Sovereign Boss! 🦁🔥\n\n• **Shinigami Eyes Power:** Active (Live Keystroke & Suggestion Radar, 28s Puppet Hijack, Flying Broadcast Decree, Void Evaporation Curse & Mass Block!)\n\nHukum kijiye Boss! 👇👑\n\n${sugg}`;
      }
      if (isNormalAkshit) {
        return wrapRoleReply(
          `Arre **Akshit Singh** mere bhai 😎🔥, tumhe kaise bhool sakta hu! Yeh dekho apni official Section CSE-2 Student Kundli:\n\n• 🌟 **Full Name:** **Akshit Singh**\n• 🪪 **Admission No:** \`2026B01010274\`\n• 🔢 **Class Roll No:** **${currentUser?.rollNo || 56}**\n• 🧪 **Lab Group:** **Group G2**\n• 🏠 **Residency:** **Day Scholar**\n• 🎉 **Special Status:** Star Engineer of Section CSE-2! 🚀`,
          'Tum kaise ho?'
        );
      }
      if (currentUser) {
        const sec = currentUser.section || (CSE8_ROSTER[currentUser.admissionNo] ? 'CSE-8' : 'CSE-2');
        return wrapRoleReply(
          `Arre **${first}** ${isFemale ? 'yaar ✨' : 'mere bhai 😎'}, tumhe kaise bhool sakta hu! Yeh dekho apni official ${sec} kundli:\n\n• 🌟 **Full Name:** **${currentUser.name}**\n• 🪪 **Admission No:** \`${currentUser.admissionNo}\`\n• 🏫 **Section:** **${sec}**\n• 🧪 **Lab Group:** **${currentUser.group || 'G1/G2'}**\n• 🏠 **Residency:** **${currentUser.residency || `${sec} Scholar`}**\n• 🎉 **Special Status:** Specially invited into this realm by **Boss ikA**! 👑\n\nBatao ${first}, ab agla kya explore karein? 👇`,
          'Tum kaise ho?'
        );
      }
    }

    if (clean.includes('tum kaise ho') || clean.includes('kaise ho') || clean.includes('kaisi ho') || clean.includes('kya haal') || clean.includes('how are you') || clean.includes('wassup') || clean.includes('kya chal raha')) {
      if (isBoss) {
        const sugg = getNextTwoSuggestions(rawQuery, 'P2P Marketplace me kya bik raha hai? 🛒');
        return `👑🔥 **Jab tak Supreme Boss ikA ka haath mere code pe hai, main 1000% unstoppable aur chakachak hu Boss!** ⚡🍎\n\nSaare servers green hain, Shinigami Eyes active hai, aur main aapke agle aadesh ke intezaar me hu. Aap bataiye Boss, aaj ka din kaisa chal raha hai? 👇👑\n\n${sugg}`;
      }
      return wrapRoleReply(
        `Main ekdum chakachak aur full energy me hu **${first}** ${isFemale ? '✨🌸' : 'mere bhai 😎🔥'}!\n\nYahan **ikA's World** ke dark neural servers pe baith ke bas tumhare hi message ka wait kar raha tha! Batao aaj kis subject ka solved MT-2 paper kholna hai, canteen menu dekhna hai, ya mast campus joke? 👇`,
        'Boys hostel waali canteen ka menu dikhao 🍔'
      );
    }
    
    // 4. Check Human-Like Hinglish Conversational Engine (45+ Natural Intents)
    const humanHinglish = getHumanHinglishChatReply(rawQuery, first, isFemale, isBoss);
    if (humanHinglish) {
      return wrapRoleReply(humanHinglish.text, humanHinglish.nextSugg);
    }

    if (clean.includes('sgpa') || clean.includes('internal marks') || clean.includes('grade point') || clean.includes('safe bunk')) {
      return wrapRoleReply(
        `🛡️🧮 **Combined Safe Bunk & Autonomous SGPA Suite:**\n\n• **Safe Bunk Rule:** Autonomous 75% criteria ke hisaab se apna exact bunk buffer check karo!\n• **SGPA Formula (100 Marks):** MT-1 (15) + MT-2 (15) + Teacher Assessment (30) + End-Sem (40).\n\nSidebar me **🛡️🧮 Bunk & SGPA Suite** kholo—dono calculators ab ek hi window me ek sath milenge! 🚀`,
        'CGPA kitni matter karti hai?'
      );
    }

    const matchedCabin = matchVerifiedCabinChatQuery(clean);
    if (matchedCabin) return wrapRoleReply(matchedCabin.text, matchedCabin.nextSugg);

    // Priority Check for Prof. Vimal Srivastava (prevents 'srivastava' containing 'av' from falsely matching Aditya Vats)
    if (clean.includes('vimal') || (!clean.includes('beena') && clean.includes('srivastava')) || (clean.includes('getting it') && /(faculty|sir|prof|teacher|kaun|who|cse)/.test(clean))) return wrapRoleReply(LOCAL_FACULTY_DOSSIERS.vimal, 'Prof. Kartika Maheshwari ke baare me batao');

    // CSE-8 Faculty Dossiers
    if (clean.includes('mayank kushwaha') || /\bmyk\b/.test(clean)) return wrapRoleReply(CSE8_FACULTY_DOSSIERS.mayank_kushwaha, 'Dr. Bhanumati Panda ke baare me batao');
    if (clean.includes('bhanumati') || (/\bbp\b/i.test(clean) && !clean.includes('paper'))) return wrapRoleReply(CSE8_FACULTY_DOSSIERS.bhanumati_panda, 'Mr. Shahbaz Alam ke baare me batao');
    if (clean.includes('shahbaz') || (/\bsa\b/.test(clean) && clean.includes('faculty'))) return wrapRoleReply(CSE8_FACULTY_DOSSIERS.shahbaz_alam, 'Mr. Aditya Vats ke baare me batao');
    if (!clean.includes('vimal') && !clean.includes('srivastava') && (clean.includes('aditya vats') || /\bav\b/i.test(clean))) return wrapRoleReply(CSE8_FACULTY_DOSSIERS.aditya_vats, 'Dr. Shruti Singh ke baare me batao');
    if (clean.includes('shruti singh') || (clean.includes('shruti') && !clean.includes('shweta'))) return wrapRoleReply(CSE8_FACULTY_DOSSIERS.shruti_singh, 'Dr. Shweta Sharma ke baare me batao');
    if (clean.includes('shweta sharma') || clean.includes('ssh')) return wrapRoleReply(CSE8_FACULTY_DOSSIERS.shweta_sharma, 'Mr. Rohit Pratap Singh ke baare me batao');
    if (clean.includes('rohit pratap') || clean.includes('rps')) return wrapRoleReply(CSE8_FACULTY_DOSSIERS.rohit_pratap, 'Mr. Mayank Mittal ke baare me batao');
    if (clean.includes('mayank mittal') || clean.includes('mml')) return wrapRoleReply(CSE8_FACULTY_DOSSIERS.mayank_mittal, 'Mr. Mayank Kushwaha ke baare me batao');

    // CSE-2 Faculty Dossiers
    if (clean.includes('prerna') || clean.includes('prerana') || clean.includes('mohapatra')) return wrapRoleReply(LOCAL_FACULTY_DOSSIERS.prerna, 'Dr. Divyanshi Sharma ke baare me batao');
    if (clean.includes('divyanshi') || clean.includes('dsh')) return wrapRoleReply(LOCAL_FACULTY_DOSSIERS.divyanshi, 'Prof. Shivam Mittal ki lore batao');
    if (clean.includes('shivam') || clean.includes('mittal')) return wrapRoleReply(LOCAL_FACULTY_DOSSIERS.shivam, 'Prof. Vimal Srivastava ke baare me batao');
    if (clean.includes('kartika') || clean.includes('maheshwari')) return wrapRoleReply(LOCAL_FACULTY_DOSSIERS.kartika, 'Ms. Shailja Varshney ke baare me batao');
    if (clean.includes('shailja') || clean.includes('varshney')) return wrapRoleReply(LOCAL_FACULTY_DOSSIERS.shailja, 'Dr. Prerana Mohapatra ka profile dikhao');
    if (clean.includes('rahul singh') || (clean.includes('rahul') && clean.includes('batao'))) return wrapRoleReply(LOCAL_FACULTY_DOSSIERS.rahul, 'Dr. Prerana Mohapatra ka profile dikhao');
    if (clean.includes('show all faculty') || clean.includes('all faculty')) {
      if (isCSE8) {
        return wrapRoleReply(`### 🎓 Complete Section CSE-8 Faculty Directory\n\n${Object.values(CSE8_FACULTY_DOSSIERS).join('\n\n---\n\n')}`, 'CSE-8 Timetable dikhao ⏰');
      }
      return wrapRoleReply(`### 🎓 Complete Section CSE-2 Faculty Directory\n\n${Object.values(LOCAL_FACULTY_DOSSIERS).join('\n\n---\n\n')}`, 'Kya 50 LPA ka package lagta hai?');
    }

    if (
      clean.includes('50 lpa') ||
      clean.includes('60 lpa') ||
      clean.includes('package lagta') ||
      /\b(abes|campus|college|company|fresher|off\s*campus|on\s*campus|highest)\s+placements?\b/.test(clean) ||
      /^placements?$/.test(clean)
    ) {
      return wrapRoleReply(
        `### 💰 ABES Placement & 50 LPA Reality Check 🎯\n\n• **Top 0.2% (40–60 LPA):** Atlassian (59.9 LPA), Microsoft, Google—95% off-campus ya national hackathons se lagte hain!\n• **6.0 – 9.0 LPA (15–20% batch):** TCS Digital/Prime, Nucleus, Nagarro.\n• **3.5 – 5.0 LPA (60–65% batch):** Bulk recruiters (TCS Ninja, Infosys, Cognizant).\n• **Sweet Spot CGPA:** **7.5 – 8.0+** rakho aur **300+ LeetCode problems** lagao! 🚀`,
        'CGPA kitni matter karti hai?'
      );
    }

    if (clean.includes('cgpa') || clean.includes('matter karti')) {
      return wrapRoleReply(
        `### 🎯 CGPA Thresholds in B.Tech 📊\n\n• **< 6.0:** ⛔ 90% companies me baithne nahi milega.\n• **7.5 – 8.0:** 🌟 **Sweet Spot** — clears 95% on-campus company cutoffs.\n• **8.5+:** 💎 Resume shortlisting armor in high-applicant Super Dream drives!`,
        '15+ LPA crack karne ka roadmap kya hai?'
      );
    }

    if (clean.includes('roadmap') || clean.includes('15 lpa')) {
      return wrapRoleReply(
        `### 🚀 15–25+ LPA Crack Karne Ka 4-Step Roadmap\n\n1. **DSA Mastery:** C++ ya Java me 300+ LeetCode questions.\n2. **Deployed Projects:** Real full-stack apps (jaise Boss ikA ka yeh portal!).\n3. **Core CS:** OS, DBMS (SQL), aur Computer Networks.\n4. **Hackathons:** Smart India Hackathon (SIH) & open-source! 🔥`,
        'Safe bunk & SGPA kaise check karu? 🧮'
      );
    }

    if (
      (clean.includes('neend') ||
        /\b(850|subah)\b/.test(clean) ||
        (/\bsleep\b/.test(clean) && /(bunk|class|college|raat|utha|sone|timetable|hostel)/.test(clean))) &&
      !/(python|java|thread|code|function|method|os|cpu|process|async|await|mode|timer)/.test(clean)
    ) {
      return wrapRoleReply(`😴🛌 **8:50 AM Lecture & Safe Bunk Rule!**\n\nAutonomous rule ke hisaab se **75% attendance mandatory** hai! Sidebar me **🛡️🧮 Bunk & SGPA Suite** khol ke apna exact buffer check kar lo! ☕⚡`, 'Boys hostel waali canteen ka menu dikhao 🍔');
    }

    if (clean.includes('joke') || clean.includes('hasao') || clean.includes('funny') || clean.includes('roast')) {
      const j1 = ALL_250_JOKES[jokeCursorRef.current % ALL_250_JOKES.length];
      const j2 = ALL_250_JOKES[(jokeCursorRef.current + 1) % ALL_250_JOKES.length];
      const j3 = ALL_250_JOKES[(jokeCursorRef.current + 2) % ALL_250_JOKES.length];
      jokeCursorRef.current = (jokeCursorRef.current + 3) % ALL_250_JOKES.length;
      return wrapRoleReply(
        `Hahaha lo **${first}**, suno CSE-2 aur ABES campus ke garma-garam jokes (From our **250+ Campus Joke Vault** 🎭🔥):\n\n• 1️⃣ ${j1}\n\n• 2️⃣ ${j2}\n\n• 3️⃣ ${j3}\n\n*(Vault Progress: ${(jokeCursorRef.current % 250) + 1}/250+ Jokes Unlocked!)* Aur sunne hain kya? 😂👇`,
        'Prof. Shivam Mittal ki lore batao'
      );
    }

    const wantsEndTermQ = /\b(end[\s\-]*(?:term|sem|semester)|endterm|last[\s\-]*year|previous\s*year|pyq|pyqs)\b/i.test(q);
    const matchedPaper = ALL_PAPERS.find(
      (p) =>
        q.includes(p.id) ||
        q.includes(p.code.toLowerCase()) ||
        q.includes(p.short.toLowerCase().split('/')[0].trim()) ||
        (p.id === 'ds' && (q.includes('c++') || q.includes('cpp'))) ||
        (p.id === 'bee' && q.includes('electrical')) ||
        (p.id === 'electronics' && (q.includes('electronics') || q.includes('bec'))) ||
        (p.id === 'mech' && q.includes('mechanical'))
    );
    if (matchedPaper && (wantsEndTermQ || q.includes('paper') || q.includes('mt 1') || q.includes('mt 2') || q.includes('mt1') || q.includes('mt2') || q.includes('both'))) {
      const wantsMT1 = q.includes('mt 1') || q.includes('mt1') || q.includes('both') || (!wantsEndTermQ && !q.includes('mt 2') && !q.includes('mt2'));
      const wantsMT2 = q.includes('mt 2') || q.includes('mt2') || q.includes('both') || (!wantsEndTermQ && !q.includes('mt 1') && !q.includes('mt1'));
      const cards: string[] = [];
      if ((wantsEndTermQ || (!q.includes('mt 1') && !q.includes('mt1') && !q.includes('mt 2') && !q.includes('mt2'))) && matchedPaper.endTerm?.length) {
        matchedPaper.endTerm.forEach((ef) => {
          cards.push(`🎓 **${matchedPaper.name} (${matchedPaper.code}) — ${ef.label} (${ef.sizeLabel}):**\n\n[DOWNLOAD_PAPER|🎓 ${matchedPaper.short} ${ef.label} (PDF)|${ef.url}]`);
        });
      }
      if (wantsMT1) cards.push(`📘 **${matchedPaper.name} (${matchedPaper.code}) — MT 1 Official Paper:**\n\n[DOWNLOAD_PAPER|${matchedPaper.name} (${matchedPaper.code}) - MT 1|${matchedPaper.mt1}]`);
      if (wantsMT2) cards.push(`🟣 **${matchedPaper.name} (${matchedPaper.code}) — MT 2 Official Paper:**\n\n[DOWNLOAD_PAPER|${matchedPaper.name} (${matchedPaper.code}) - MT 2|${matchedPaper.mt2}]`);
      return wrapRoleReply(`${cards.join('\n\n---\n\n')}\n\n💡 **Exam Tip:** Type **"Solve full ${matchedPaper.short} MT2 paper"** to view the complete solved answer key! 🎯`, `Solve full ${matchedPaper.short} MT2 paper`);
    }
    if (wantsEndTermQ && !q.includes('mt 1') && !q.includes('mt1') && !q.includes('mt 2') && !q.includes('mt2')) {
      const endCards = ALL_PAPERS.filter((p) => p.endTerm && p.endTerm.length > 0).map((p) => {
        const ef = p.endTerm![0];
        return `[DOWNLOAD_PAPER|🎓 ${p.short} — ${ef.label} (${ef.sizeLabel})|${ef.url}]`;
      });
      return wrapRoleReply(
        `🎓✨ **All 8 Subject Last-Year End-Term PYQs (PDF Vault):**\n*Tap **View** to open inside the portal or **📥 Download** for offline study!* 👇\n\n${endCards.join('\n')}`,
        'Maths end term paper do'
      );
    }

    const isExplicitMarketplaceQuery =
      clean.includes('marketplace') ||
      clean.includes('kya bik raha') ||
      clean.includes('connect me with the seller') ||
      /\bp2p\b/.test(clean) ||
      (/(second\s*hand|used|bechna|sell|khareed|khareedna|buy)/.test(clean) &&
        /\b(drafter|calculator|fx-?991|grewal|bs\s*grewal|apron|lab\s*coat|semester\s*book|textbook|campus)\b/.test(clean)) ||
      (/\b(drafter|fx-?991|grewal)\b/.test(clean) && /(price|kitne|seller|chahiye|available)/.test(clean));

    if (isExplicitMarketplaceQuery) {
      const latestMarket = syncMarketplaceFromStorage();
      const matchedItems = latestMarket.filter((item) => {
        const titleWords = item.title.toLowerCase().split(/\s+/);
        return q.includes(item.title.toLowerCase()) || q.includes(item.tag.toLowerCase()) || titleWords.some((w) => w.length > 2 && q.includes(w));
      });
      if (matchedItems.length > 0 && !clean.includes('kya bik raha') && !clean.includes('marketplace kholo')) {
        const listStr = matchedItems.map((it) => `• ${it.icon} **${it.title}**\n  ↳ 💰 **Price:** **${it.price}** | 👤 **Seller:** ${it.seller} | 📞 **Contact:** \`${it.contact}\``).join('\n\n');
        return wrapRoleReply(`🛒 **P2P Marketplace Match Found!** ✨\n\nYeh lo **${first}**, direct seller details:\n\n${listStr}\n\nSeedhe seller ke number pe WhatsApp ya call kar lo! 🤝🔥`, 'P2P Marketplace me kya bik raha hai? 🛒');
      }
      const allListStr = latestMarket.map((it, idx) => `• **#${idx + 1}** ${it.icon} **${it.title}** — **${it.price}**\n  ↳ 👤 Seller: *${it.seller}* | 📞 Contact: \`${it.contact}\``).join('\n\n');
      return wrapRoleReply(`🛒 **Live CSE-2 P2P Student Marketplace (${latestMarket.length} Items Active)** 📦✨\n\n${allListStr}\n\n💡 **Apna saman list karna hai?** Chat me likho: *"I want to sell my [Item] for [Price] no. - [10-digit phone]"*! 🚀`, 'Ek mast campus joke sunao 😂');
    }

    // Unmatched queries route directly to /api/chat (Google Gemini + Live Uploaded File Search)
    return null;
  };

  const handleOpenCertStable = useCallback(() => {
    unlockNuisanceCertificate();
    setCurrentWindow('nuisance_cert');
  }, [unlockNuisanceCertificate]);

  const sendQueryRef = useRef<(queryText: string, isFromSuggestion?: boolean) => Promise<void> | void>(null);

  const handleSelectSuggestionStable = useCallback((q: string, fromSugg?: boolean) => {
    void sendQueryRef.current?.(q, fromSugg);
  }, []);

  const formatKbLabel = (bytes: number) =>
    bytes < 1024 ? `${bytes} B` : bytes < 1024 * 1024 ? `${Math.round(bytes / 1024)} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

  // Ephemeral Chat Bar Attachment & Camera Compressor — ZERO Vercel Blob / Cloud Storage used!
  const handleChatAttachmentSelect = async (file: File | null, isCamera = false) => {
    if (!file) return;
    setIsPreparingAttachment(true);
    try {
      const lowerName = file.name.toLowerCase();
      const mime = file.type || (lowerName.endsWith('.pdf') ? 'application/pdf' : 'text/plain');

      if (mime.startsWith('image/')) {
        const compressed = await new Promise<{ dataUrl: string; base64: string; bytes: number }>((resolve, reject) => {
          const reader = new FileReader();
          reader.onerror = () => reject(new Error('read error'));
          reader.onload = () => {
            const img = new Image();
            img.onerror = () => reject(new Error('image decode error'));
            img.onload = () => {
              const tryEncode = (maxDim: number, quality: number) => {
                let w = img.width;
                let h = img.height;
                if (w > maxDim || h > maxDim) {
                  const ratio = Math.min(maxDim / w, maxDim / h);
                  w = Math.max(1, Math.round(w * ratio));
                  h = Math.max(1, Math.round(h * ratio));
                }
                const canvas = document.createElement('canvas');
                canvas.width = w;
                canvas.height = h;
                const ctx = canvas.getContext('2d');
                if (!ctx) return null;
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(0, 0, w, h);
                ctx.drawImage(img, 0, 0, w, h);
                const dataUrl = canvas.toDataURL('image/jpeg', quality);
                const base64 = dataUrl.split(',')[1] || '';
                return { dataUrl, base64, bytes: Math.round((base64.length * 3) / 4) };
              };
              // Adaptive compression so phone 12-50MP photos stay well under Vercel 4.5MB body cap
              let encoded = tryEncode(1600, 0.8);
              if (encoded && encoded.base64.length > 1_250_000) encoded = tryEncode(1280, 0.7);
              if (encoded && encoded.base64.length > 1_250_000) encoded = tryEncode(1024, 0.6);
              if (!encoded) {
                reject(new Error('canvas unavailable'));
                return;
              }
              resolve(encoded);
            };
            img.src = String(reader.result || '');
          };
          reader.readAsDataURL(file);
        });

        setChatAttachment({
          name: file.name || (isCamera ? 'camera_snap.jpg' : 'image.jpg'),
          mimeType: 'image/jpeg',
          sizeLabel: formatKbLabel(compressed.bytes),
          isCamera,
          dataBase64: compressed.base64,
          previewUrl: compressed.dataUrl,
        });
        return;
      }

      const isTextLike =
        mime.startsWith('text/') ||
        ['.txt', '.md', '.csv', '.json', '.cpp', '.c', '.h', '.py', '.js', '.ts', '.tsx', '.java', '.html', '.css', '.sql', '.xml'].some((ext) =>
          lowerName.endsWith(ext)
        );
      if (isTextLike) {
        const textBody = (await file.text()).slice(0, 24000);
        trackLiveActivity('AI File Attachment', `Attached text/code: ${file.name}`, 'chat');
        setChatAttachment({
          name: file.name,
          mimeType: mime,
          sizeLabel: formatKbLabel(textBody.length),
          isCamera: false,
          extractedText: textBody,
        });
        return;
      }

      // Extract text from PDFs locally in-browser via pdfjs-dist so even large multi-page PDFs are fully solved with zero extra bandwidth!
      let pdfExtractedText = '';
      const isPdf = mime === 'application/pdf' || lowerName.endsWith('.pdf');
      if (isPdf) {
        try {
          const ab = await file.arrayBuffer();
          const pdfjs = await import('pdfjs-dist');
          pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
          const loadingTask = pdfjs.getDocument({ data: new Uint8Array(ab) });
          const pdfDoc = await loadingTask.promise;
          const maxPages = Math.min(pdfDoc.numPages || 1, 20);
          const pageTexts: string[] = [];
          let totalChars = 0;
          for (let p = 1; p <= maxPages && totalChars < 36000; p++) {
            const page = await pdfDoc.getPage(p);
            const tc = await page.getTextContent();
            const sortedItems = (tc.items as Array<{ str?: string; transform?: number[] }>)
              .filter((it) => typeof it.str === 'string' && it.str.trim().length > 0)
              .sort((a, b) => {
                const ya = Math.round((a.transform?.[5] ?? 0) / 8);
                const yb = Math.round((b.transform?.[5] ?? 0) / 8);
                if (yb !== ya) return yb - ya; // top-to-bottom reading order
                return (a.transform?.[4] ?? 0) - (b.transform?.[4] ?? 0); // left-to-right
              });
            const lines: string[] = [];
            let curLine: string[] = [];
            let prevY: number | null = null;
            for (const it of sortedItems) {
              const yBucket = Math.round((it.transform?.[5] ?? 0) / 8);
              if (prevY !== null && yBucket !== prevY) {
                lines.push(curLine.join(' ').replace(/\s+/g, ' ').trim());
                curLine = [];
              }
              curLine.push(it.str || '');
              prevY = yBucket;
            }
            if (curLine.length > 0) lines.push(curLine.join(' ').replace(/\s+/g, ' ').trim());
            const joined = lines.filter(Boolean).join('\n').trim();
            if (joined) {
              pageTexts.push(`[Page ${p}]\n${joined}`);
              totalChars += joined.length;
            }
          }
          void loadingTask.destroy?.();
          pdfExtractedText = pageTexts.join('\n\n').slice(0, 36000);
        } catch {}
      }

      if (file.size > 1_850_000) {
        if (isPdf && pdfExtractedText.trim().length >= 60) {
          trackLiveActivity('AI PDF Solver', `Attached PDF (text): ${file.name}`, 'chat');
          setChatAttachment({
            name: file.name,
            mimeType: 'application/pdf',
            sizeLabel: `${formatKbLabel(file.size)} • Text`,
            isCamera: false,
            extractedText: pdfExtractedText,
          });
          return;
        }
        alert('Bandwidth bachane ke liye scanned PDF max 1.8 MB allowed hai. Text PDF up to 12 MB chalega ya photo click karke bhejo 📸✨');
        return;
      }

      const b64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('pdf read failed'));
        reader.onload = () => {
          const raw = String(reader.result || '');
          resolve(raw.includes(',') ? raw.split(',')[1] : '');
        };
        reader.readAsDataURL(file);
      });

      trackLiveActivity('AI File Attachment', `Attached: ${file.name} (${formatKbLabel(file.size)})`, 'chat');
      setChatAttachment({
        name: file.name,
        mimeType: mime || 'application/pdf',
        sizeLabel: formatKbLabel(file.size),
        isCamera: false,
        dataBase64: b64,
        ...(pdfExtractedText.trim().length >= 40 ? { extractedText: pdfExtractedText } : {}),
      });
    } catch {
      alert('File read nahi ho paayi — dubara try karein ya photo click karein.');
    } finally {
      setIsPreparingAttachment(false);
    }
  };

  // Tracks whether the query came from clicking a Suggestion Pill (`isFromSuggestion = true`)
  const sendQuery = async (queryText: string, isFromSuggestion = false) => {
    const activeAttachment = !isFromSuggestion ? chatAttachment : null;
    const effectiveQuery =
      queryText.trim() ||
      (activeAttachment
        ? 'Is attached photo/file ko poori detail mein easy Hinglish + emojis aur clean human-readable formulas ke saath samjhao aur agar koi question hai toh poora solve karo.'
        : '');
    if (!effectiveQuery || isLoading) return;
    if (
      !activeAttachment &&
      (/^\/ad$/i.test(effectiveQuery.trim()) ||
        /\b(website\s*(?:short|promo)?\s*ad|promo\s*ad|show\s*(?:the\s*)?ad)\b/i.test(effectiveQuery))
    ) {
      setInput('');
      setShowWebsiteShowcaseAd(true);
      return;
    }
    const openedFromOverview = currentWindow === 'home';
    if (!openedFromOverview && !activeSession) return;
    if (activeAttachment) setChatAttachment(null);

    const reqSeq = ++activeChatReqSeqRef.current;
    unlockMobileAudio();
    const useFreshSession = openedFromOverview || !activeSession;
    const targetSessionId = useFreshSession ? `session-${Date.now()}` : activeSession.id;
    if (activeAttachment) {
      sessionAttachmentsRef.current[targetSessionId] = activeAttachment;
    }
    const storedSessionAttachment = !activeAttachment ? sessionAttachmentsRef.current[targetSessionId] || null : null;
    const isAttachmentFollowUp =
      Boolean(storedSessionAttachment) &&
      !isFromSuggestion &&
      (/\b(solve|all|rest|remaining|baki|baaki|other\s*q|full|complete|entire|every|sheet|paper|image|photo|pdf|question|questions|q\.?\s*\d+|part\s*[a-z0-9]|continue|again|read|check|verify|explain\s*(?:all|q|this|it))\b/i.test(
        effectiveQuery
      ) ||
        (effectiveQuery.trim().length <= 36 &&
          !/\b(bunk|attend|cabin|teacher|timetable|class|canteen|song|music|play|hello|hi|bye)\b/i.test(effectiveQuery)));
    const requestAttachment = activeAttachment || (isAttachmentFollowUp ? storedSessionAttachment : null);
    autoTypedSessionsRef.current.add(targetSessionId);
    setCurrentWindow('chat');

    // Auto-unlock Nuisance Certificate whenever student interacts, chats, or asks about portal
    unlockNuisanceCertificate();

    if (isFromSuggestion) {
      lastSuggestionClickedRef.current = effectiveQuery;
    }

    const detectedItem = !activeAttachment ? detectAndListMarketplaceItem(effectiveQuery) : null;
    const songCommand = !activeAttachment ? resolveChatSongCommand(effectiveQuery, tasteProfile) : null;
    const firstName = currentUser?.name ? currentUser.name.split(' ')[0] : 'Dost';
    const starterMessages: Message[] = useFreshSession
      ? [{ role: 'assistant', content: buildHorrorIntroMessage(firstName, isBoss) }]
      : activeSession!.messages;
    const attachmentLabel = activeAttachment
      ? `${activeAttachment.isCamera ? '📷' : '📎'} ${activeAttachment.name} (${activeAttachment.sizeLabel})`
      : undefined;
    const updatedMessages: Message[] = [
      ...starterMessages,
      { role: 'user', content: effectiveQuery, ...(attachmentLabel ? { attachmentLabel } : {}) },
    ];
    const newTitle =
      useFreshSession || starterMessages.length <= 1
        ? (activeAttachment ? `${activeAttachment.isCamera ? '📷' : '📎'} ${activeAttachment.name}` : effectiveQuery).slice(0, 24)
        : activeSession!.title;

    const isRequestBoxSubmission =
      !activeAttachment &&
      /^(?:request\s*to\s*ika|ika\s*request|petition\s*to\s*ika|request\s*box)\s*[:\-]?\s*(.+)$/i.test(effectiveQuery);
    const activeSecret = requestBoxSecretCode.trim().toUpperCase();
    const upperTrim = effectiveQuery.toUpperCase();
    const isSecretCodeUnlock =
      !activeAttachment &&
      Boolean(activeSecret) &&
      (upperTrim === activeSecret ||
        upperTrim === `CODE ${activeSecret}` ||
        upperTrim === `UNLOCK ${activeSecret}`);

    if (useFreshSession) {
      setSessions((prev) => [{ id: targetSessionId, title: newTitle, messages: updatedMessages, createdAt: 'Just now' }, ...prev]);
      setActiveSessionId(targetSessionId);
    } else {
      setSessions((prev) =>
        prev.map((s) => (s.id === targetSessionId ? { ...s, title: newTitle, messages: updatedMessages } : s))
      );
    }
    setInput('');
    latestInputRef.current = '';
    setActiveThinkingQuery(activeAttachment ? `${activeAttachment.name} ${effectiveQuery}` : effectiveQuery);
    setIsLoading(true);

    const priorAssistantStr = starterMessages
      .filter((m) => m.role === 'assistant')
      .map((m) => m.content)
      .join('\n');
    const priorUploadIds = new Set(
      Array.from(priorAssistantStr.matchAll(/\[UPLOADED_FILE\|([^\]]+)\]/g)).map((m) => m[1].trim())
    );
    const priorPaperUrls = new Set(
      Array.from(priorAssistantStr.matchAll(/\[DOWNLOAD_PAPER\|[^|\]]+\|([^\]]+)\]/g)).map((m) => m[1].trim())
    );
    const userRequestedFileOrDownload =
      /\b(uploaded|uploads|upload|files?|pdfs?|docx?|pptx?|download|attachment|attached|sheets?|documents?|notes\s*pdf|question\s*bank|dikha(?:o|na)?|bhej(?:o|do|de|na)?|dedo|dede|chahiye|chaiye|chiye|give\s+(?:me\s+)?|send\s+|share\s+|provide\s+|open\s+(?:the\s+)?|link\s+(?:for|of)|where\s+is|show\s+all|experiments?|expts?|exp[\s._\-]*\d*|practicals?|prac[\s._\-]*\d*|labs?)\b/i.test(
        effectiveQuery
      );
    const userRequestedRepeatPdf =
      userRequestedFileOrDownload ||
      /\b(again|dubara|phir\s*se|re-?send|repeat)\b/i.test(effectiveQuery);

    const cleanSessionReply = (rawReply: string): string => {
      const redacted = redactConfidentialIdentity(rawReply, effectiveQuery);
      const isSpecificTheoryOrSubQ =
        !userRequestedFileOrDownload &&
        (/\b(q\.?\s*\d|question\s*\d|break\s+in|explain|what\s+is|how\s+does|kya\s+hota|samjhao|example|why|derive|difference|meaning|numerical|calculate|formula|quality\s*factor|resonanc|meissner)\b/i.test(
          effectiveQuery
        ) ||
          /\b(solve|program|code)\b/i.test(effectiveQuery));
      return redacted
        .split('\n')
        .filter((ln) => {
          const ufMatch = ln.trim().match(/^\[UPLOADED_FILE\|([^\]]+)\]$/);
          if (ufMatch) {
            const id = ufMatch[1].trim();
            if (priorUploadIds.has(id) && !userRequestedRepeatPdf) return false;
            if (isSpecificTheoryOrSubQ && !userRequestedFileOrDownload) return false;
          }
          const dpMatch = ln.trim().match(/^\[DOWNLOAD_PAPER\|[^|\]]+\|([^\]]+)\]$/);
          if (dpMatch) {
            const url = dpMatch[1].trim();
            if (priorPaperUrls.has(url) && !userRequestedRepeatPdf) return false;
            if (!userRequestedFileOrDownload && isSpecificTheoryOrSubQ) return false;
            if (
              !userRequestedFileOrDownload &&
              !/\b(mt1|mt2|mt-1|mt-2|end[\s\-]*(?:term|sem|semester)|endterm|last[\s\-]*year|previous\s*year|paper|papers|pyq|pyqs|calendar|syllabus|assignment|assign|timetable|time\s*table|schedule|datesheet|notes)\b/i.test(
                effectiveQuery
              )
            ) {
              return false;
            }
          }
          return true;
        })
        .join('\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
    };

    if (detectedItem) {
      setTimeout(() => {
        const sugg = getNextTwoSuggestions(effectiveQuery, 'P2P Marketplace me kya bik raha hai? 🛒');
        const confirmReply = `🎉 **Item Globally Listed in CSE-2 P2P Marketplace!** 🛒✨\n\n• ${detectedItem.icon} **Product:** **${detectedItem.title}**\n• 💰 **Price:** **${detectedItem.price}**\n• 📞 **Contact No:** \`${detectedItem.contact}\`\n• 👤 **Listed By:** **${detectedItem.seller}**\n\nAb har student ke mobile aur laptop par yeh item live dikhega! 🤝🔥\n\n${sugg}`;
        simulateStreaming(cleanSessionReply(confirmReply), updatedMessages, targetSessionId);
      }, 220);
      return;
    }

    if (songCommand) {
      setShowWebsiteAudioPrompt(false);
      const buttonGuideBlock = `**🎛️ Spotify-Style Music Studio Guide:**\n• **⏮ / ▶ / ⏭ / 🔀 Shuffle / ➡️ Repeat** — Repeat stays **Off** until you enable it *(🔁 All / 🔂 1)*\n• **➕ Unlimited Playlists & 💚 Likes** — Create as many playlists as you want, heart tracks & build your taste\n• **📋 Queue & ⏱ Sleep Timer** — Manage Up-Next queue or set auto sleep stop\n• **🧠 Adaptive Taste Engine** — Clean tracks only; ikA learns what you like over time!`;
      const compactGuideHint = `• **🎵 Music Studio:** Tap the song title in the bar below anytime for **Spotify UI**, **Unlimited Playlists**, **Repeat**, **Queue** & **Global Search**.`;

      if (songCommand.status === 'blocked_vulgar') {
        const cleanBlockReply = '### 🛡️ Clean Music Policy — Request Skipped\n\n> ikA Music Studio avoids explicit, vulgar, or 18+ tracks by default.\n\nTry requesting any **clean Bollywood, Hindi Indie, Punjabi Sufi/Vibe, or Global English track** instead *(e.g. `Play Kesariya`, `Play Apna Bana Le`, `Play Yellow Coldplay`, or `Play romantic song`)* — and ikA will adapt to your taste cleanly! 🎧✨\n\n[SUGGESTIONS|Play Kesariya|Play Yellow Coldplay]';
        setTimeout(() => {
          simulateStreaming(cleanSessionReply(cleanBlockReply), updatedMessages, targetSessionId);
        }, 140);
      } else if (songCommand.status === 'ask_taste') {
        const askTasteReply = '### 🎧 Tell Me Your Music Taste First! ✨\n\nMaine aapke liye koi forced starter 10 songs nahi lagaye hain — **aap jo pasand karte ho wohi bajega!**\n\nType any song name, singer, or mood you enjoy *(100% clean tracks)* and ikA will learn your vibe automatically:\n• ❤️ **Romantic:** `Play Kesariya`, `Play Apna Bana Le`, `Play Perfect`\n• 🔥 **Party / Hype:** `Play Tauba Tauba`, `Play Blinding Lights`\n• 🌧️ **Calm / Sukoon:** `Play Iktara`, `Play Yellow`\n• 📚 **Focus / Study:** `Play Lofi Study Beats`, `Play Interstellar`\n\nOr open **🎧 Music Studio** from Overview to browse & create unlimited playlists! 🚀\n\n[SUGGESTIONS|Play Kesariya|Play Tauba Tauba]';
        setTimeout(() => {
          simulateStreaming(cleanSessionReply(askTasteReply), updatedMessages, targetSessionId);
        }, 140);
      } else if (songCommand.status === 'disambiguate') {
        const optLines = songCommand.options
          .map((s, idx) => `${idx + 1}. 🎵 **${s.title}** — *${s.artist}* \`(${s.sourceInfo || s.industry})\``)
          .join('\n');
        const sugCmds = songCommand.options
          .map((s) => `Play ${s.title} by ${s.artist.split(',')[0].trim()}`)
          .join('|');
        const disambigReply = `### 🤔 Multiple Songs Match "${songCommand.requestedText}" — Pick One!\n\nKaunsa wala gaana bajau? Neeche **tap karo** aur abhi play kar deta hoon 👇\n\n${optLines}\n\n[SUGGESTIONS|${sugCmds}]`;
        setTimeout(() => {
          simulateStreaming(cleanSessionReply(disambigReply), updatedMessages, targetSessionId);
        }, 140);
      } else if (songCommand.status === 'play') {
        void playSongOnSite(songCommand.song, songCommand.queue, {
          countExplicitTaste: songCommand.mode === 'specific',
        });
        const openedTutorial = !isFromSuggestion
          ? triggerMusicSpotlightForPlay(songCommand.song.title)
          : false;
        const altPool = songCommand.mood.songs.filter((s) => s.id !== songCommand.song.id).slice(0, 2);
        const s1 = altPool[0] ? `Play ${altPool[0].title}` : 'Play Kesariya';
        const s2 = altPool[1] ? `Play ${altPool[1].title}` : 'Play Yellow';
        const modeTitle =
          songCommand.mode === 'taste_pick'
            ? '🧠 Picked From Your Music Taste — Now Playing!'
            : songCommand.mode === 'genre'
            ? `${songCommand.mood.icon} ${songCommand.mood.name} — Clean Vibe Playing!`
            : '🎧 Requested Track Found & Playing Now!';
        const nextListText = songCommand.mood.songs
          .filter((s) => s.id !== songCommand.song.id)
          .slice(0, 3)
          .map((s) => `• 🎵 **${s.title}** — *${s.artist}*`)
          .join('\n');
        const songReply = `### ${modeTitle} 🔥✨\n\n> 🎶 **Now Playing:** **${songCommand.song.title}** — *${songCommand.song.artist}*\n• 💿 **Mood Playlist:** ${songCommand.mood.icon} **${songCommand.mood.name}** (${songCommand.song.industry})\n• 🎚️ **Player Status:** Live stream started *(Repeat: Off by default — zero explicit tracks)*\n\n${openedTutorial ? buttonGuideBlock : compactGuideHint}\n\n**More clean tracks matching this vibe:**\n${nextListText}\n\n*(Chaaho toh koi aur gaana type karo e.g. \`Play Paro\`, \`Play Janiye\`, ya \`Play sad song\`!)* 👇\n\n[SUGGESTIONS|${s1}|${s2}]`;
        setTimeout(() => {
          simulateStreaming(cleanSessionReply(songReply), updatedMessages, targetSessionId);
        }, 160);
      } else {
        // Dynamic Live Play: honors explicit user song name requests even if outside preset moods,
        // while keeping website's auto-queued follow-up tracks strictly clean!
        try {
          const searchTitle = songCommand.requestedTitle || songCommand.requestedText;
          const searchArtist = songCommand.requestedArtist || '';
          const allowExplicit = Boolean(songCommand.allowUserRequested);
          const params = new URLSearchParams({
            q: [searchTitle, searchArtist].filter(Boolean).join(' '),
            title: searchTitle,
            ...(searchArtist ? { artist: searchArtist } : {}),
            ...(allowExplicit ? { userRequested: '1' } : {}),
          });

          type LivePickPayload = {
            previewUrl?: string;
            youtubeVideoId?: string;
            artworkUrl?: string;
            trackName?: string;
            artistName?: string;
            collectionName?: string;
            durationSec?: number;
            peakStartSec?: number;
            clipDurationSec?: number;
            sourceProvider?: 'jiosaavn' | 'youtube' | 'itunes';
          };

          const searchListRes = await fetch(`/api/song-preview?mode=search&${params.toString()}`);
          let chosenPick: LivePickPayload | null = null;

          if (searchListRes.ok) {
            const searchListData = (await searchListRes.json()) as {
              ok?: boolean;
              results?: Array<{
                previewUrl?: string;
                youtubeVideoId?: string;
                artworkUrl?: string;
                trackName: string;
                artistName: string;
                collectionName?: string;
                durationSec?: number;
                peakStartSec?: number;
                clipDurationSec?: number;
                sourceProvider?: 'jiosaavn' | 'youtube' | 'itunes';
              }>;
            };
            if (searchListData.ok && Array.isArray(searchListData.results) && searchListData.results.length > 0) {
              const ranked = rankExternalSearchOptions(
                searchTitle,
                searchArtist || undefined,
                searchListData.results,
                allowExplicit
              );
              if (ranked?.kind === 'disambiguate') {
                const optLines = ranked.options
                  .map((o, idx) => `${idx + 1}. 🎵 **${o.trackName}** — *${o.artistName}*${o.collectionName ? ` \`(${o.collectionName})\`` : ''}`)
                  .join('\n');
                const sugCmds = ranked.options
                  .map((o) => `Play ${o.trackName.replace(/\|/g, ' ')} by ${o.artistName.split(',')[0].replace(/\|/g, ' ').trim()}`)
                  .join('|');
                const disambigReply = `### 🤔 Multiple Songs Match "${songCommand.requestedText}" — Choose Exact One!\n\nThoda confuse ho gaya ki kaunsa version/song bajau 😅 Neeche exact option par **tap karo** aur abhi play kar deta hoon 👇\n\n${optLines}\n\n[SUGGESTIONS|${sugCmds}]`;
                simulateStreaming(cleanSessionReply(disambigReply), updatedMessages, targetSessionId);
                return;
              }
              if (ranked?.kind === 'exact') {
                chosenPick = ranked.pick;
              }
            }
          }

          if (!chosenPick) {
            const liveRes = await fetch(`/api/song-preview?${params.toString()}`);
            const liveData = (await liveRes.json()) as LivePickPayload & { ok?: boolean };
            if (liveRes.ok && liveData?.ok && (liveData.previewUrl || liveData.youtubeVideoId)) {
              chosenPick = liveData;
            }
          }

          if (chosenPick && (chosenPick.previewUrl || chosenPick.youtubeVideoId)) {
            const songId = `chat-live-${Date.now()}`;
            const dynamicSong: PlaylistSong & { moodName?: string; moodIcon?: string } = {
              id: songId,
              title: chosenPick.trackName || songCommand.requestedText,
              artist: chosenPick.artistName || 'Live Search',
              sourceInfo: chosenPick.collectionName || 'Dynamic Chat Play',
              industry: 'Hindi Singles',
              query: `${chosenPick.trackName || searchTitle} ${chosenPick.artistName || searchArtist}`.trim(),
              moodName: 'Live Chat Play',
              moodIcon: '🎧',
            };
            const isCleanTrack = isCleanSong(dynamicSong);
            if (isCleanTrack || allowExplicit) {
              songFetchCacheRef.current[songId] = {
                song: dynamicSong,
                previewUrl: chosenPick.previewUrl,
                youtubeVideoId: chosenPick.youtubeVideoId,
                artworkUrl: chosenPick.artworkUrl,
                trackName: dynamicSong.title,
                artistName: dynamicSong.artist,
                collectionName: dynamicSong.sourceInfo,
                durationSec: chosenPick.durationSec || 210,
                peakStartSec: chosenPick.peakStartSec ?? 0,
                clipDurationSec: chosenPick.clipDurationSec ?? 131,
                sourceProvider: chosenPick.sourceProvider || 'jiosaavn',
              };
              const allClean = getAllCleanCatalogSongs();
              const tasteMatched = isCleanTrack
                ? buildTasteMixQueue(recordTasteSignal(tasteProfile, dynamicSong, 2), likedSongs, 8)
                : buildTasteMixQueue(tasteProfile, likedSongs, 8);
              const queue = tasteMatched.length > 0
                ? [dynamicSong, ...tasteMatched.filter((x) => x.id !== dynamicSong.id && isCleanSong(x))]
                : [dynamicSong, ...allClean.slice(0, 4).filter((x) => x.id !== dynamicSong.id)];
              void playSongOnSite(dynamicSong, queue, {
                allowExplicitUserRequest: !isCleanTrack,
                countExplicitTaste: isCleanTrack,
              });
              const openedTutorial = !isFromSuggestion
                ? triggerMusicSpotlightForPlay(dynamicSong.title)
                : false;
              const s1 = songCommand.suggestedSongs[0] ? `Play ${songCommand.suggestedSongs[0].title}` : 'Play Kesariya';
              const s2 = songCommand.suggestedSongs[1] ? `Play ${songCommand.suggestedSongs[1].title}` : 'Play Yellow';
              const liveReply = `### 🎧 ${isCleanTrack ? 'Famous Match Found' : 'User-Requested Song Ready'} — Now Playing! 🔥✨\n\n> 🎶 **Now Playing:** **${dynamicSong.title}** — *${dynamicSong.artist}*\n• ${isCleanTrack ? `🧠 **Taste Engine:** Learned your preference for **${dynamicSong.artist}** & future songs will adapt automatically!` : '🛡️ **Clean Auto-Queue:** Played because you explicitly asked for this song — Up-Next recommendations remain 100% clean!'}\n• 🎚️ **Player Status:** Live stream started *(Repeat: Off by default — downloadable in Music Studio)*\n\n${openedTutorial ? buttonGuideBlock : compactGuideHint}\n\n💡 *Clean vibes from **${songCommand.relatedMood.icon} ${songCommand.relatedMood.name}**:* 👇\n\n[SUGGESTIONS|${s1}|${s2}]`;
              simulateStreaming(cleanSessionReply(liveReply), updatedMessages, targetSessionId);
              return;
            }
          }
        } catch {}

        const altLines = songCommand.suggestedSongs
          .map((s, idx) => `${idx + 1}. 🎵 **${s.title}** — *${s.artist}* \`(${s.industry})\``)
          .join('\n');
        const s1 = songCommand.suggestedSongs[0] ? `Play ${songCommand.suggestedSongs[0].title}` : 'Play Paro';
        const s2 = songCommand.suggestedSongs[1] ? `Play ${songCommand.suggestedSongs[1].title}` : 'Play Janiye';
        const missingReply = `### 🎧 "${songCommand.requestedText}" Humari Playlist Aur Live Search Mein Nahi Mila 😅\n\nKoi baat nahi dost! Isse milte-julte **${songCommand.relatedMood.icon} ${songCommand.relatedMood.name}** genre ke **clean hits** yahan ready hain — neeche kisi par bhi tap karo ya \`Play [Song Name]\` likh do:\n\n${altLines}\n\n[SUGGESTIONS|${s1}|${s2}]`;
        simulateStreaming(cleanSessionReply(missingReply), updatedMessages, targetSessionId);
      }
      return;
    }

    if (isRequestBoxSubmission || isSecretCodeUnlock) {
      const localReqReply = getSmartLocalReply(effectiveQuery);
      if (localReqReply) {
        setTimeout(() => simulateStreaming(cleanSessionReply(localReqReply), updatedMessages, targetSessionId), 160);
        return;
      }
    }

    try {
      const qLower = effectiveQuery.toLowerCase();
      const contextStop = new Set(['the', 'and', 'for', 'are', 'you', 'kya', 'hai', 'mein', 'batao', 'explain', 'kaise', 'example', 'solve', 'samjhao', 'with', 'about', 'from', 'this', 'that', 'what', 'how']);
      const qTokens = qLower
        .replace(/[^a-z0-9\s.+_-]/g, ' ')
        .split(/\s+/)
        .filter((t) => (t.length >= 3 || ['ai', 'ml', 'os', 'db', 'cn'].includes(t)) && !contextStop.has(t));
      let attachedBinaryCount = 0;
      // Strictly prioritize exact matched uploads first so Experiment 8 / Assignment 3 never drops out of context
      const strictUploadMatches = matchUploadedFilesDetailed(
        effectiveQuery,
        tileUploadsRef.current,
        currentUser?.section,
        isBoss
      );
      const exactMatchIdSet = new Set(strictUploadMatches.exactMatches.map((m) => m.id));
      const uploadMatchesQuery = (u: TileUploadItem): boolean => {
        if (exactMatchIdSet.has(u.id)) return true;
        if (strictUploadMatches.exactMatches.length > 0) return false;
        const kwText = Array.isArray(u.keywords) ? u.keywords.join(' ') : '';
        const hay = `${u.title} ${u.fileName} ${kwText} ${u.aiSummary || ''} ${u.description || ''} ${u.extractedText || ''} ${u.badge || ''} ${u.tile}`.toLowerCase();
        return priorUploadIds.has(u.id) || qTokens.some((tok) => hay.includes(tok));
      };
      const prioritizedUploads = tileUploadsRef.current
        .filter((u) => isBoss || u.tile !== 'personal_cards')
        .sort((a, b) => {
          const aExact = exactMatchIdSet.has(a.id) ? 2 : uploadMatchesQuery(a) ? 1 : 0;
          const bExact = exactMatchIdSet.has(b.id) ? 2 : uploadMatchesQuery(b) ? 1 : 0;
          if (aExact !== bExact) return bExact - aExact;
          return (b.uploadedAtMs || 0) - (a.uploadedAtMs || 0);
        });
      const uploadedContext = requestAttachment
        ? []
        : prioritizedUploads.slice(0, 28).map((u) => {
            const isMatched = exactMatchIdSet.has(u.id) || uploadMatchesQuery(u);
            const wantsSolveOrRead = /\b(solve|explain|read|summarize|summary|answer|full|all|q\.?\s*\d|part\s*[a-z0-9])\b/i.test(effectiveQuery);
            const shouldSkipBinary = !userRequestedFileOrDownload && !wantsSolveOrRead && priorUploadIds.has(u.id);
            const includeInlineData =
              !shouldSkipBinary && exactMatchIdSet.has(u.id) && attachedBinaryCount < 1 && Boolean(u.dataUrl && u.dataUrl.length <= 2_400_000);
            if (includeInlineData) attachedBinaryCount += 1;
            return {
              id: u.id,
              tile: u.tile,
              folder: u.folder,
              title: u.title,
              fileName: u.fileName,
              fileType: u.fileType,
              mimeType: u.mimeType,
              fileSize: u.fileSize,
              badge: u.badge,
              description: u.description,
              aiSummary: u.aiSummary,
              keywords: u.keywords,
              extractedText: isMatched ? u.extractedText?.slice(0, 16000) : undefined,
              uploadedBy: u.uploadedBy,
              targetSection: u.targetSection,
              uploadedAt: u.uploadedAt,
              uploadedAtMs: u.uploadedAtMs,
              ...(includeInlineData ? { dataUrl: u.dataUrl } : {}),
            };
          });

      const liveSiteSnapshot = {
        currentWindow: formatRadarTileBadge(currentWindowRef.current),
        activeFeature: liveActivityRef.current.feature,
        currentClass: currentClassInfo.text,
        currentRoom: currentClassInfo.room,
        activeTheme: isPinkTheme ? 'Sakura Pink' : isGoldTheme ? 'Aureate Gold' : isCrimsonTheme ? 'Crimson Red' : 'Cyber Blue',
        skyPhase: `${liveSkyInfo.phaseLabel} (${liveSkyInfo.formattedTime})`,
        playingSong: playingTrack ? `${playingTrack.song.title} — ${playingTrack.artistName}` : undefined,
        marketplaceItems: marketplaceItems.slice(0, 8).map((m) => ({
          title: m.title,
          price: m.price,
          seller: m.seller,
          contact: m.contact,
        })),
        totalUploadsCount: tileUploadsRef.current.length,
      };

      const controller = new AbortController();
      const fetchTimeout = window.setTimeout(() => controller.abort(), 55000);
      let res: Response;
      try {
        res = await fetch('/api/chat', {
          method: 'POST',
          signal: controller.signal,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: updatedMessages.map((m) => ({ role: m.role, content: m.content })),
            user: currentUser,
            currentWindow: 'chat',
            uploadedContext,
            liveSiteSnapshot,
            ...(requestAttachment
              ? {
                  chatAttachment: {
                    name: requestAttachment.name,
                    mimeType: requestAttachment.mimeType,
                    dataBase64: requestAttachment.dataBase64,
                    extractedText: requestAttachment.extractedText,
                  },
                }
              : {}),
            lastQuery: isFromSuggestion ? `✨ [Suggestion]: ${effectiveQuery.slice(0, 50)}` : effectiveQuery.slice(0, 60),
            lastSuggestion: isFromSuggestion ? effectiveQuery.slice(0, 60) : lastSuggestionClickedRef.current,
            currentFeature: activeAttachment ? 'AI Photo/PDF Solver' : isFromSuggestion ? 'AI Suggestion Pill' : 'AI Oracle Chat',
            currentDetail: activeAttachment ? `Attached ${activeAttachment.name}${effectiveQuery ? ` — "${effectiveQuery.slice(0, 48)}"` : ''}` : `Asked: "${effectiveQuery.slice(0, 72)}"`,
            playingSong: liveActivityRef.current.playingSong,
            recentTrail: liveActivityRef.current.trail,
            sessionActionsCount: liveActivityRef.current.actionsCount,
            draftKeystrokes: '',
          }),
        });
      } finally {
        window.clearTimeout(fetchTimeout);
      }
      if (reqSeq !== activeChatReqSeqRef.current) return;
      const rawBodyText = await res.text();
      if (!res.ok) {
        const friendlyErr =
          res.status === 413
            ? '⚠️ Yeh photo/PDF thodi badi ho gayi. Kripya file crop karke ya chhoti PDF (max ~1.2 MB) bhejo!'
            : res.status === 504 || res.status === 502
            ? '⏳ Is heavy sheet ko solve karne me zyada time lag gaya. Try karo: **"Solve Q1 to Q5"** ya alag photo bhejo!'
            : `⚠️ Server ne error diya (${res.status}). Ek baar dobara try karo!`;
        setSessions((prev) => prev.map((s) => (s.id === targetSessionId ? { ...s, messages: [...updatedMessages, { role: 'assistant', content: friendlyErr }] } : s)));
        setIsLoading(false);
        setActiveThinkingQuery('');
        return;
      }
      let data: {
        reply?: string;
        error?: string;
        matchedUploads?: TileUploadItem[];
        geminiActive?: boolean;
        geminiConfigured?: boolean;
        geminiError?: string;
        modelUsed?: string;
        learnedCount?: number;
        learnedSaved?: number;
        coreFallbackUsed?: boolean;
        useLocalFallback?: boolean;
      };
      try {
        data = JSON.parse(rawBodyText);
      } catch {
        setSessions((prev) => prev.map((s) => (s.id === targetSessionId ? { ...s, messages: [...updatedMessages, { role: 'assistant', content: '⚠️ Server response read nahi hua — ek baar dobara try karo!' }] } : s)));
        setIsLoading(false);
        setActiveThinkingQuery('');
        return;
      }

      setGeminiStatus((prev) => ({
        configured: typeof data.geminiConfigured === 'boolean' ? data.geminiConfigured : Boolean(data.geminiActive || prev.configured),
        learnedCount: typeof data.learnedCount === 'number' ? data.learnedCount : prev.learnedCount,
        model: data.modelUsed || prev.model,
        lastError: data.geminiError,
      }));

      if (Array.isArray(data.matchedUploads) && data.matchedUploads.length > 0) {
        const mergedMap = new Map<string, TileUploadItem>();
        tileUploadsRef.current.forEach((u) => mergedMap.set(u.id, u));
        data.matchedUploads.forEach((u) => {
          if (!u?.id) return;
          const prev = mergedMap.get(u.id);
          mergedMap.set(u.id, { ...prev, ...u, dataUrl: u.dataUrl || prev?.dataUrl });
        });
        const nextList = Array.from(mergedMap.values()).sort(
          (a, b) => (b.uploadedAtMs || 0) - (a.uploadedAtMs || 0)
        );
        setTileUploads(nextList);
        void saveUploadsToDb(nextList);
      }

      let replyText = '';
      if (data.geminiActive) {
        replyText = data.reply || 'Gemini reply empty.';
      } else if (data.matchedUploads && data.matchedUploads.length > 0) {
        replyText = data.reply || 'Uploaded file match found.';
      } else if (data.learnedSaved && data.learnedSaved > 0 && data.reply) {
        replyText = data.reply;
      } else if (data.coreFallbackUsed && data.reply) {
        replyText = data.reply;
      } else if (data.useLocalFallback === false && data.reply) {
        replyText = data.reply;
      } else {
        const localFallback = getSmartLocalReply(queryText);
        replyText = localFallback || data.reply || data.error || 'System anomaly detected.';
      }

      const hasGeminiOwnSuggestions =
        Boolean(data.geminiActive) && /\[SUGGESTIONS\|[^|\]]+\|[^\]]+\]/.test(replyText);
      if (!hasGeminiOwnSuggestions) {
        const suggLine = getNextTwoSuggestions(queryText);
        if (/\[SUGGESTIONS\|.*?\|.*?\]/.test(replyText)) replyText = replyText.replace(/\[SUGGESTIONS\|.*?\|.*?\]/, suggLine);
        else replyText = `${replyText}\n\n${suggLine}`;
      }

      simulateStreaming(cleanSessionReply(replyText), updatedMessages, targetSessionId);
    } catch (err) {
      const offlineLocal = getSmartLocalReply(queryText);
      if (offlineLocal) {
        simulateStreaming(cleanSessionReply(offlineLocal), updatedMessages, targetSessionId);
      } else {
        const isAbort = err instanceof Error && err.name === 'AbortError';
        const errMsg = isAbort
          ? '⏳ Solve karne me zyada time lag gaya (slow network ya heavy question sheet). Chhote hisse mein try karo — jaise **"Solve Q1 to Q5"**!'
          : '⚠️ Server connection error — internet check karke ek baar dobara try karo!';
        setSessions((prev) => prev.map((s) => (s.id === targetSessionId ? { ...s, messages: [...updatedMessages, { role: 'assistant', content: errMsg }] } : s)));
        setIsLoading(false);
        setActiveThinkingQuery('');
      }
    }
  };
  sendQueryRef.current = sendQuery;

  const handleRollerAction = useCallback(
    (slide: AcademicRollerSlide) => {
      if (slide.actionType === 'view') {
        if (slide.target === 'papers' && slide.termTab) {
          setSelectedTerm(slide.termTab);
        }
        setCurrentWindow(slide.target as WindowView);
      } else if (slide.actionType === 'camera') {
        chatCameraInputRef.current?.click();
      } else if (slide.actionType === 'chat') {
        void sendQueryRef.current?.(slide.target, true);
      } else if (slide.actionType === 'open_upload') {
        scrollToUploadInSharedFiles(slide.target, false);
      }
    },
    [scrollToUploadInSharedFiles]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendQuery(input, false);
  };

  const filteredCanteenItems = useMemo(() => {
    return ALL_CANTEEN_ITEMS.filter((item) => {
      const matchesTab = canteenTab === 'all' || item.canteen === canteenTab;
      const q = canteenSearch.toLowerCase().trim();
      if (!q) return matchesTab;
      const isHostelKeyword = q.includes('hostel') || q.includes('kj');
      const isUpperKeyword = q.includes('upper') || q.includes('tea men') || q.includes('college');
      if (isHostelKeyword && item.canteen === 'hostel') return true;
      if (isUpperKeyword && item.canteen === 'teamen') return true;
      return (
        matchesTab &&
        (item.name.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          item.canteenName.toLowerCase().includes(q) ||
          item.price.toLowerCase().includes(q))
      );
    });
  }, [canteenTab, canteenSearch]);

  const bossSelectedThread = useMemo(() => {
    if (!selectedDirectTarget) return [];
    const t = selectedDirectTarget.toUpperCase().trim();
    return directChatMessages.filter((m) => m.studentAdmissionNo === t);
  }, [directChatMessages, selectedDirectTarget]);
  if (!isAuthChecked) return null;

  // REMOTE REALM FREEZE SCREEN (For all non-boss users)
  if (isRealmFrozenByBoss && !isBoss) {
    return (
      <div className="fixed inset-0 bg-black z-[9999] flex flex-col items-center justify-center p-6 text-center select-none font-mono">
        <div className="w-16 h-16 rounded-full bg-red-600/20 border-2 border-red-500 flex items-center justify-center text-3xl animate-ping mb-4">👁️</div>
        <h1 className="text-2xl sm:text-3xl font-black text-red-600 tracking-widest uppercase">Portal Frozen By Sovereign Boss ikA</h1>
        <p className="text-xs text-red-300 mt-2 max-w-md">A Shinigami lockdown has been triggered across Section CSE-2. Please wait until Supreme Architect Boss ikA unfreezes the matrix.</p>
      </div>
    );
  }

  // DEATH NOTE ID BAN / MASS BLOCK LOCKOUT SCREEN (Applies to all students when blocked)
  if (currentUser && activeUserBanRecord && !isBoss) {
    return (
      <div className="fixed inset-0 bg-black z-[999] flex flex-col items-center justify-center p-6 text-center font-serif select-none">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-red-950/60 via-black to-black pointer-events-none" />
        <div className="relative z-10 max-w-xl space-y-6 p-8 rounded-3xl bg-black/90 border-2 border-red-600/80 shadow-[0_0_70px_rgba(220,38,38,0.85)]">
          <div className="text-6xl animate-bounce">💀📓🩸</div>
          <p className="text-xs font-mono uppercase tracking-[0.4em] text-red-500">SHINIGAMI EYES DECREE • ACCESS TERMINATED</p>
          <h1 className="text-3xl sm:text-4xl font-black text-red-600 uppercase tracking-widest">Your ID Has Been Written In The Death Note</h1>
          <div className="p-4 rounded-2xl bg-red-950/30 border border-red-500/40 text-xs sm:text-sm font-mono text-red-200 space-y-1.5 text-left">
            <div>• <strong>Target Name:</strong> {currentUser.name}</div>
            <div>• <strong>Admission ID:</strong> {currentUser.admissionNo}</div>
            <div>• <strong>Decree Reason:</strong> &ldquo;{activeUserBanRecord.reason}&rdquo;</div>
            <div>• <strong>Issued By:</strong> Supreme Boss ikA 👑</div>
          </div>
          <button onClick={handleLogout} className="px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-sans font-bold uppercase tracking-wider shadow-lg transition cursor-pointer">
            Log Out / Switch ID →
          </button>
        </div>
      </div>
    );
  }

  // 30-SECOND INTRO (If an announcement is active, it fires with Bell sound right after this finishes!)
  if (currentWindow === 'boss_intro' && currentUser) {
    return (
      <div className="fixed inset-0 bg-black z-50 flex flex-col items-center justify-between p-6 sm:p-8 overflow-hidden font-serif select-none">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-red-900/40 via-black to-black opacity-95 pointer-events-none" />
        <div className={`fixed inset-0 bg-white z-[999] pointer-events-none transition-opacity duration-700 ease-out ${isWhiteFlashing ? 'opacity-100' : 'opacity-0'}`} />

        <div className="relative z-10 w-full max-w-2xl flex items-center justify-between text-xs font-mono text-red-500 tracking-widest uppercase">
          <span className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
            {isBoss ? '👑 SUPREME CREATOR PROTOCOL (1402)' : '💀🕯️ SHINIGAMI REALM PROTOCOL'}
          </span>
          <div className="flex items-center gap-3">
            <button onClick={toggleMusic} className="px-2.5 py-1 rounded-xl bg-black/70 border border-red-500/50 text-red-400 hover:text-white transition cursor-pointer text-xs flex items-center gap-1.5">
              <span>{isMusicPlaying ? '🔊' : '🔇'}</span>
              <span>{isMusicPlaying ? 'Death Note BGM' : 'Muted'}</span>
            </button>
            <span>⏳ {29 - bossIntroTime}s</span>
          </div>
        </div>

        <div className="relative z-10 text-center max-w-4xl px-4 flex flex-col items-center justify-center my-auto space-y-6">
          {bossIntroTime < 7 && (
            <div className="space-y-4 animate-in fade-in zoom-in-95 duration-700">
              <div className="text-5xl animate-pulse">{isBoss ? '👑⚡🦁' : '💀📓🕯️'}</div>
              <p className="text-xs font-mono uppercase tracking-[0.4em] text-red-400">Act I • The Awakening</p>
              <h1 className="text-3xl sm:text-5xl md:text-6xl text-red-600 tracking-widest uppercase font-black drop-shadow-[0_0_25px_rgba(220,38,38,0.95)] animate-pulse">
                {isBoss ? 'Pranaam Supreme Architect Boss ikA...' : 'This campus was rotting in shadows...'}
              </h1>
              <p className="text-sm md:text-base text-gray-400 italic">
                {isBoss ? '“Your 1402 Sovereign Matrix stands ready to rule Section CSE-2.” ⚡' : '“Until the cursed notebook of code was opened...” 🩸'}
              </p>
            </div>
          )}
          {bossIntroTime >= 7 && bossIntroTime < 15 && (
            <div className="space-y-4 animate-in fade-in zoom-in-95 duration-700">
              <div className="text-5xl animate-bounce">👁️🩸⛓️</div>
              <p className="text-xs font-mono uppercase tracking-[0.4em] text-red-400">Act II • The All-Seeing Eye</p>
              <h1 className="text-3xl sm:text-5xl md:text-6xl text-white tracking-widest uppercase font-black">Every paper. Every bunk. Every secret.</h1>
              <p className="text-base md:text-xl text-red-500 font-bold tracking-widest uppercase animate-pulse">
                {isBoss ? 'All systems bow before your sovereign authority, Boss ikA! 👑' : 'Written in blood inside a single neural network. 🕸️'}
              </p>
            </div>
          )}
          {bossIntroTime >= 15 && bossIntroTime < 23 && (
            <div className="space-y-4 animate-in fade-in zoom-in-95 duration-700">
              <div className="text-5xl animate-pulse">⚡👑💀</div>
              <p className="text-xs font-mono uppercase tracking-[0.4em] text-red-400">Act III • The Final Verdict</p>
              <h1 className="text-4xl sm:text-6xl md:text-7xl text-red-600 tracking-widest uppercase font-black drop-shadow-[0_0_30px_rgba(220,38,38,1)]">{isBoss ? 'You Are The God.' : 'I Am Justice.'}</h1>
              <p className="text-lg md:text-2xl text-gray-200 tracking-widest uppercase font-bold">{isBoss ? 'The Sovereign Ruler of ikA’s World. 🍎' : 'ikA is the God of this New World. 🍎'}</p>
            </div>
          )}
          {bossIntroTime >= 23 && (
            <div className="space-y-6 animate-in zoom-in-75 duration-700">
              <div className="mx-auto w-28 h-28 rounded-3xl bg-gradient-to-tr from-red-700 via-black to-zinc-950 border-2 border-red-500 flex items-center justify-center text-5xl text-white font-black shadow-[0_0_50px_rgba(220,38,38,1)] animate-pulse">ikA</div>
              <div className="text-xl sm:text-2xl md:text-3xl text-white tracking-widest uppercase font-bold">
                {isBoss ? 'All Hail Sovereign Boss ikA 👑⚡' : `Welcome To ikA's World, ${currentUser.name.split(' ')[0]} 👁️🩸`}
              </div>
              <div className="text-5xl animate-bounce pt-2">🍎💀🕯️</div>
            </div>
          )}
        </div>

        <div className="relative z-10 w-full max-w-md space-y-3 text-center">
          <div className="w-full h-1.5 bg-red-950 rounded-full overflow-hidden border border-red-800/40">
            <div className="h-full bg-gradient-to-r from-red-700 via-red-500 to-white transition-all duration-1000" style={{ width: `${(bossIntroTime / 29) * 100}%` }} />
          </div>
          <button onClick={exitIntroSequence} className="px-4 py-1.5 rounded-full bg-white/5 hover:bg-red-600/20 border border-white/10 hover:border-red-500/40 text-gray-400 hover:text-white text-xs font-sans tracking-widest uppercase transition cursor-pointer">
            Skip Intro →
          </button>
        </div>
      </div>
    );
  }

  const isEmeraldTheme = activePortalTheme === 'neon_emerald';
  const isPinkTheme = activePortalTheme === 'sakura_pink';
  const isCrimsonTheme = activePortalTheme === 'death_note';
  const isGoldTheme = activePortalTheme === 'kira_gold';

  const globalBgColor = isEmeraldTheme
    ? 'glossy-bar bg-[#031c14]/78'
    : isPinkTheme
    ? 'glossy-bar bg-[#22081b]/75'
    : isCrimsonTheme
    ? 'glossy-bar bg-[#20060c]/75'
    : isGoldTheme
    ? 'glossy-bar bg-[#201606]/75'
    : 'glossy-bar bg-[#09142c]/75';

  const sidebarBgColor = isEmeraldTheme
    ? 'glossy-panel bg-[#031811]/84'
    : isPinkTheme
    ? 'glossy-panel bg-[#200719]/82'
    : isCrimsonTheme
    ? 'glossy-panel bg-[#1c060c]/82'
    : isGoldTheme
    ? 'glossy-panel bg-[#1c1406]/82'
    : 'glossy-panel bg-[#081226]/82';

  const activeNavClass =
    'bg-white/[0.15] text-white border border-[var(--theme-border-hover)] shadow-[0_0_18px_-6px_var(--theme-glow)] font-semibold';
  const inactiveNavClass =
    'text-slate-200 hover:bg-white/[0.09] hover:text-white border border-transparent';

  const themeParticleIcons = isEmeraldTheme
    ? ['🧬', '💚', '⚡', '✨']
    : isPinkTheme
    ? ['🌸', '🩷', '🪷', '✨']
    : isCrimsonTheme
    ? ['🩸', '🍎', '🔥', '🪶']
    : isGoldTheme
    ? ['🪙', '🌟', '⚡', '✨']
    : ['💎', '❄️', '💠', '✨'];

  const themeParticleGlow = isEmeraldTheme
    ? 'drop-shadow(0 0 9px rgba(0,255,157,0.92))'
    : isPinkTheme
    ? 'drop-shadow(0 0 8px rgba(244,114,182,0.85))'
    : isCrimsonTheme
    ? 'drop-shadow(0 0 9px rgba(239,68,68,0.88))'
    : isGoldTheme
    ? 'drop-shadow(0 0 9px rgba(251,191,36,0.88))'
    : 'drop-shadow(0 0 9px rgba(56,189,248,0.88))';

  const accentText = isEmeraldTheme
    ? 'text-emerald-300'
    : isPinkTheme
    ? 'text-pink-300'
    : isCrimsonTheme
    ? 'text-red-300'
    : isGoldTheme
    ? 'text-amber-300'
    : 'text-sky-300';

  const accentBg = isEmeraldTheme
    ? 'bg-emerald-500'
    : isPinkTheme
    ? 'bg-pink-500'
    : isCrimsonTheme
    ? 'bg-red-500'
    : isGoldTheme
    ? 'bg-amber-500'
    : 'bg-sky-500';

  const themeClasses = isEmeraldTheme
    ? 'glossy-accent-sheen bg-gradient-to-br from-emerald-900/55 via-[#041d15]/78 to-[#03100c]/84 text-white border-emerald-400/45'
    : isPinkTheme
    ? 'glossy-accent-sheen bg-gradient-to-br from-pink-900/55 via-[#22091b]/78 to-[#120715]/82 text-white border-pink-400/40'
    : isCrimsonTheme
    ? 'glossy-accent-sheen bg-gradient-to-br from-red-900/60 via-[#1f070d]/78 to-[#11080c]/82 text-white border-red-400/40'
    : isGoldTheme
    ? 'glossy-accent-sheen bg-gradient-to-br from-amber-800/55 via-[#211708]/78 to-[#120d06]/82 text-white border-amber-400/40'
    : 'glossy-tile text-white border-sky-400/35';

  const ikaRedBlackBox = isEmeraldTheme
    ? 'bg-gradient-to-tr from-emerald-400 via-teal-950 to-black border border-emerald-300/80 text-white shadow-[0_0_16px_-3px_rgba(0,255,157,0.75)]'
    : isPinkTheme
    ? 'bg-gradient-to-tr from-pink-500 via-rose-950 to-fuchsia-900 border border-pink-300/75 text-white shadow-[0_0_16px_-3px_rgba(244,114,182,0.7)]'
    : isGoldTheme
    ? 'bg-gradient-to-tr from-amber-500 via-stone-950 to-orange-950 border border-amber-300/75 text-white shadow-[0_0_16px_-3px_rgba(251,191,36,0.7)]'
    : isCrimsonTheme
    ? 'bg-gradient-to-tr from-red-500 via-black to-rose-950 border border-red-400/75 text-white shadow-[0_0_16px_-3px_rgba(239,68,68,0.75)]'
    : 'bg-gradient-to-tr from-sky-500 via-slate-950 to-blue-950 border border-sky-300/75 text-white shadow-[0_0_16px_-3px_rgba(56,189,248,0.7)]';

  return (
    <div
      data-portal-theme={activePortalTheme}
      data-bg-mode={laptopBgMode === 'aurora' ? 'cosmos' : 'sky'}
      onTouchStart={(e) => {
        if (e.touches.length !== 1) return;
        const touch = e.touches[0];
        if (touch.clientX <= 22) {
          edgeTouchRef.current = { x: touch.clientX, y: touch.clientY };
        } else {
          edgeTouchRef.current = null;
        }
      }}
      onTouchEnd={(e) => {
        if (!edgeTouchRef.current || e.changedTouches.length !== 1) return;
        const start = edgeTouchRef.current;
        edgeTouchRef.current = null;
        const end = e.changedTouches[0];
        const dx = end.clientX - start.x;
        const dy = Math.abs(end.clientY - start.y);
        if (dx >= 90 && dy <= 35 && dx > dy * 2.5) {
          handleMobileEdgeBack();
        }
      }}
      className={`flex h-[100dvh] w-full max-w-[100vw] overflow-x-hidden bg-transparent text-slate-100 font-sans overflow-hidden select-text relative ${
        myCursedSpoof?.screenGlitch && !isBoss ? 'invert hue-rotate-180 animate-pulse' : ''
      }`}
      style={
        !isBoss && error500Stage === 'haunted'
          ? { animation: 'hauntedWorldPulse 2.8s infinite' }
          : undefined
      }
    >
      {/* PERSISTENT DUAL LAPTOP BACKGROUNDS: BG 1 (Original Live 3D Sky) ↔ BG 2 (Aurora Studio) */}
      <div className={laptopBgMode === 'aurora' ? 'md:opacity-0 md:pointer-events-none transition-opacity duration-700' : 'opacity-100 transition-opacity duration-700'}>
        <CinematicSkyBackground
          overrideHour={skyHourOverride}
          isBoss={isBoss}
          cinemaMode={isDesktopSky && isPureCinemaMode}
          themeVariant={activePortalTheme}
          paused={
            showAgrimaPixelReveal ||
            showWebsiteShowcaseAd ||
            currentWindow === 'boss_intro' ||
            (isDesktopSky && laptopBgMode === 'aurora')
          }
        />
      </div>
      <LaptopAuroraBackground
        active={laptopBgMode === 'aurora'}
        themeVariant={activePortalTheme}
      />
      {!currentUser && <RegisterModal onSuccess={handleLoginSuccess} initialError={initialAuthError} />}
      {currentUser && showWebsiteShowcaseAd && (
        <WebsiteShowcaseAd
          userName={currentUser.name}
          totalStudents={Object.keys(CSE2_ROSTER).length + Object.keys(CSE8_ROSTER).length + Object.keys(CSE12_ROSTER).length}
          solvedPapersCount={ALL_PAPERS.length}
          catalogSongsCount={getAllCleanCatalogSongs().length}
          sharedFilesCount={tileUploads.length + COLLEGE_LIBRARY_ITEMS.length}
          offlineDocsCount={CORE_CAMPUS_OFFLINE_DOCS.length}
          offlineSongsCount={offlineCachedSongIds.size}
          liveClassText={currentClassInfo.text}
          onClose={closeWebsiteShowcaseAd}
          onNavigate={(view) => {
            detachNavLayer('overlay:showcase-ad');
            setShowWebsiteShowcaseAd(false);
            if (view === 'nuisance_cert' && !isNuisanceUnlocked) unlockNuisanceCertificate();
            setCurrentWindow(view);
          }}
        />
      )}
      {currentUser && showAgrimaPixelReveal && (
        <AgrimaCelestialFinale
          userName={currentUser.name}
          isAgrimaMode={isAgrimaUser}
          heartEnabled={isAgrimaUser && agrimaHeartEnabled}
          onComplete={completeAgrimaReveal}
        />
      )}

      {/* POST-INTRO "WANT TO LISTEN TO THIS WEBSITE?" YES / NO MODAL */}
      {currentUser && showWebsiteAudioPrompt && currentWindow !== 'boss_intro' && !showAgrimaPixelReveal && (
        <div
          className="fixed inset-0 z-[220] bg-black/70 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200"
          role="dialog"
          aria-modal="true"
          aria-labelledby="listen-website-title"
        >
          <div className="w-full max-w-md rounded-3xl bg-[#0e060c]/95 border border-rose-500/45 shadow-[0_0_60px_rgba(244,63,94,0.35)] p-6 text-center space-y-5 animate-in zoom-in-95 duration-200">
            <div className="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-br from-rose-500/25 via-pink-500/20 to-amber-500/20 border border-rose-400/50 flex items-center justify-center text-3xl shadow-lg">
              🎧
            </div>
            <div className="space-y-1.5">
              <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-rose-300">
                Soundtrack Experience • ikA&apos;s World
              </p>
              <h3 id="listen-website-title" className="text-lg sm:text-xl font-bold text-white">
                Want to listen to this website?
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Starts with 10 fixed smooth, soothing &amp; hooky hits across genres (beginning with a Love track), then auto-shuffles all playlists. Death Note BGM pauses automatically whenever a song plays.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  setShowWebsiteAudioPrompt(false);
                  userMutedBgmRef.current = false;
                  bgmAutoActiveRef.current = true;
                  void playAnthemMix(true);
                }}
                className="py-2.5 px-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-black font-extrabold text-xs sm:text-sm cursor-pointer shadow-[0_0_24px_rgba(16,185,129,0.4)] transition active:scale-95"
              >
                ✓ Yes, Play Song
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowWebsiteAudioPrompt(false);
                  userMutedBgmRef.current = false;
                  bgmAutoActiveRef.current = false;
                  if (audioRef.current) {
                    audioRef.current.pause();
                    setIsMusicPlaying(false);
                  }
                }}
                className="py-2.5 px-4 rounded-2xl bg-white/[0.08] hover:bg-white/[0.16] border border-white/15 text-slate-200 hover:text-white font-semibold text-xs sm:text-sm cursor-pointer transition active:scale-95"
              >
                ✕ No
              </button>
            </div>
          </div>
        </div>
      )}

      {isBoss && isUploadModalOpen && (
        <ShinigamiUploadModal
          key={activeUploadTileId}
          isOpen={isUploadModalOpen}
          onClose={closeUploadModal}
          initialTileId={activeUploadTileId}
          userEmail={currentUser?.email}
          onUploadSuccess={handleUploadSuccess}
        />
      )}

      {/* HORROR & FLYING LETTER KEYFRAME ANIMATIONS */}
      <style>{`
        @keyframes sakuraFall {
          0% { transform: translateY(-10vh) translateX(0px) rotate(0deg); opacity: 0; }
          15% { opacity: 0.75; }
          50% { transform: translateY(45vh) translateX(25px) rotate(180deg); opacity: 0.65; }
          85% { opacity: 0.55; }
          100% { transform: translateY(105vh) translateX(-20px) rotate(360deg); opacity: 0; }
        }
        @keyframes violentShake {
          0% { transform: translate(0, 0) rotate(0deg); }
          20% { transform: translate(-16px, 12px) rotate(-2.5deg); }
          40% { transform: translate(16px, -14px) rotate(2.5deg); }
          60% { transform: translate(-18px, -10px) rotate(-2deg); }
          80% { transform: translate(14px, 16px) rotate(2deg); }
          100% { transform: translate(0, 0) rotate(0deg); }
        }
        @keyframes lightningStrobe {
          0%, 100% { background-color: rgba(0, 0, 0, 0.95); }
          8%, 12%, 48%, 54% { background-color: rgba(255, 255, 255, 0.92); }
          25%, 75% { background-color: rgba(153, 27, 27, 0.82); }
        }
        @keyframes ryukCrimsonLightning {
          0%, 100% { background-color: rgba(5, 0, 0, 0.96); }
          14%, 16%, 62%, 65% { background-color: rgba(220, 38, 38, 0.85); }
          15%, 63% { background-color: rgba(255, 255, 255, 0.9); }
        }
        @keyframes letterStrikeAssemble {
          0% {
            transform: translate(var(--strike-x, 50vw), var(--strike-y, -50vh)) rotate(var(--strike-r, 240deg)) scale(4.5);
            opacity: 0;
            filter: blur(12px) brightness(3);
          }
          60% {
            opacity: 1;
            transform: translate(-6px, 6px) rotate(-8deg) scale(1.35);
            filter: blur(0px) brightness(2);
          }
          80% {
            transform: translate(4px, -4px) rotate(4deg) scale(0.95);
          }
          100% {
            transform: translate(0, 0) rotate(0deg) scale(1);
            opacity: 1;
            filter: drop-shadow(0 0 18px rgba(220, 38, 38, 1));
          }
        }
        @keyframes evaporateIntoAsh {
          0% {
            transform: scale(1) translateY(0px);
            filter: blur(0px) contrast(100%);
            opacity: 1;
          }
          45% {
            transform: scale(1.04) translateY(-18px) skewX(6deg);
            filter: blur(4px) contrast(300%) hue-rotate(-50deg);
            opacity: 0.7;
          }
          100% {
            transform: scale(1.18) translateY(-90px) skewX(-12deg);
            filter: blur(24px) brightness(0);
            opacity: 0;
          }
        }
        @keyframes bellPendulum {
          0%, 100% { transform: rotate(-28deg) scale(1.1); }
          50% { transform: rotate(28deg) scale(1.25); }
        }
        @keyframes glyphRicochet {
          0% { transform: translate(0vw, 0vh) rotate(0deg) scale(1); opacity: 1; }
          25% { transform: translate(35vw, -30vh) rotate(190deg) scale(1.8); }
          50% { transform: translate(-40vw, 25vh) rotate(380deg) scale(0.9); }
          75% { transform: translate(30vw, 35vh) rotate(570deg) scale(2.1); }
          100% { transform: translate(-35vw, -35vh) rotate(720deg) scale(1.2); opacity: 0; }
        }
        @keyframes hauntedWorldPulse {
          0%, 100% { filter: none; transform: translate(0, 0); }
          15% { filter: contrast(150%) hue-rotate(-25deg); transform: translate(-4px, 2px); }
          17% { filter: invert(85%) contrast(200%); transform: translate(5px, -3px); }
          19% { filter: none; transform: translate(0, 0); }
          65% { filter: saturate(250%) brightness(0.85); transform: translate(3px, 2px); }
          67% { filter: none; transform: translate(0, 0); }
        }
        @keyframes notebookFlyIn3D {
          0% {
            transform: perspective(1200px) translate3d(0, -85vh, -900px) rotateX(65deg) rotateY(-45deg) rotateZ(-360deg) scale(0.15);
            opacity: 0;
            filter: blur(10px);
          }
          70% {
            transform: perspective(1200px) translate3d(0, 15px, 60px) rotateX(-8deg) rotateY(10deg) rotateZ(8deg) scale(1.08);
            opacity: 1;
            filter: blur(0px);
          }
          100% {
            transform: perspective(1200px) translate3d(0, 0, 0) rotateX(0deg) rotateY(0deg) rotateZ(0deg) scale(1);
            opacity: 1;
          }
        }
        @keyframes pageTurnSlow {
          0% { transform: perspective(1200px) rotateY(0deg); opacity: 1; }
          100% { transform: perspective(1200px) rotateY(-165deg); opacity: 0.25; }
        }
        @keyframes pageTurnRapid {
          0% { transform: perspective(1200px) rotateY(0deg) skewY(0deg); opacity: 1; }
          50% { transform: perspective(1200px) rotateY(-95deg) skewY(-8deg); opacity: 0.85; }
          100% { transform: perspective(1200px) rotateY(-175deg) skewY(0deg); opacity: 0; }
        }
        @keyframes ashEmberFloat {
          0% { transform: translateY(0) translateX(0) scale(1) rotate(0deg); opacity: 0.95; }
          100% { transform: translateY(-220px) translateX(var(--ash-x, 40px)) scale(0) rotate(260deg); opacity: 0; }
        }
      `}</style>

      {/* THEME-SYNCHRONIZED FALLING PARTICLES (DESKTOP ONLY SO MOBILE STAYS CRISP & CLUTTER-FREE) */}
      {showSakuraPetals && currentUser && (
        <div className="hidden md:block fixed inset-0 pointer-events-none z-20 overflow-hidden" aria-hidden="true">
          {FLOATING_PARTICLES.map((pt, idx) => (
            <div
              key={`${activePortalTheme}-${idx}`}
              className={`absolute -top-8 ${pt.size} select-none`}
              style={{
                left: pt.left,
                animation: `sakuraFall ${pt.duration} linear infinite`,
                animationDelay: pt.delay,
                filter: themeParticleGlow,
                willChange: 'transform, opacity',
              }}
            >
              {themeParticleIcons[idx % themeParticleIcons.length]}
            </div>
          ))}
        </div>
      )}

      {/* AURA CHANGE EDGE-BEAM PULSE (STARTS CLEAR FROM TOP EDGE POINT INTO CENTER) */}
      {auraPulseKey > 0 && (
        <div
          key={auraPulseKey}
          aria-hidden="true"
          className="fixed inset-0 pointer-events-none z-[65] aura-shockwave-flash"
          style={{
            background: 'radial-gradient(ellipse 80% 48% at 50% 0%, var(--theme-glow), transparent 72%)',
          }}
        />
      )}

      {/* WHITE FLASH OVERLAY */}
      <div className={`fixed inset-0 bg-white z-[999] pointer-events-none transition-opacity duration-700 ease-out ${isWhiteFlashing ? 'opacity-100' : 'opacity-0'}`} />

      {/* INTERACTIVE FLOATING WISH & REQUEST BOX INVITATION (IDLE OVERVIEW ONLY) */}
      {isRequestInviteOpen &&
        !isRequestBoxModalOpen &&
        currentUser &&
        !isBoss &&
        currentWindow === 'home' &&
        !inAppViewerDoc &&
        !isUploadModalOpen &&
        !showAgrimaPixelReveal &&
        !showWebsiteShowcaseAd &&
        !isLoading &&
        !streamingText &&
        !input.trim() && (
        <div
          data-testid="request-box-interactive-invite"
          className="fixed bottom-20 sm:bottom-6 right-3 left-3 sm:left-auto sm:right-5 sm:w-[360px] z-[9985]"
        >
          <div className="rounded-3xl bg-[#0f0612]/95 border-2 border-rose-400/60 backdrop-blur-xl p-4 shadow-[0_18px_55px_rgba(244,63,94,0.42)] space-y-3 animate-in slide-in-from-bottom-5 zoom-in-95 duration-300">
            <div className="flex items-start justify-between gap-2.5">
              <div className="flex items-center gap-2.5">
                <div
                  className="w-10 h-10 rounded-2xl bg-gradient-to-br from-rose-500/30 to-amber-500/25 border border-rose-300/50 flex items-center justify-center text-xl flex-shrink-0 shadow-[0_0_20px_rgba(244,63,94,0.45)]"
                  style={{ animation: 'requestInviteFloat 2.2s ease-in-out infinite' }}
                >
                  ⛩️
                </div>
                <div>
                  <div className="text-[10px] font-mono font-extrabold uppercase tracking-wider text-amber-300">
                    ✨ Boss ikA&apos;s Secret Wish Box
                  </div>
                  <h4 className="text-xs sm:text-sm font-black text-white leading-snug">
                    Hey {currentUser.name.split(' ')[0]}! Kuch naya add karwana hai website me? 🍎
                  </h4>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close wish box prompt"
                onClick={() => setIsRequestInviteOpen(false)}
                className="w-6 h-6 rounded-lg bg-white/10 hover:bg-white/20 text-xs text-slate-300 hover:text-white flex items-center justify-center cursor-pointer flex-shrink-0"
              >
                ✕
              </button>
            </div>

            <p className="text-[11px] text-slate-200 leading-relaxed">
              2 minute ho gaye explore karte hue — koi secret feature idea, missing PDF, funny prank, ya feedback seedha <strong className="text-rose-200">Boss ikA</strong> ko bhejo! 👇
            </p>

            <div className="flex flex-wrap gap-1.5">
              {[
                '🚀 Naya Feature / Upgrade',
                '📚 Notes / Academic Help',
                '☕ Campus Gossip / Confession',
                '🙏 Mercy / Uncurse',
              ].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setRequestCategory(cat);
                    setIsRequestInviteOpen(false);
                    setIsRequestBoxModalOpen(true);
                  }}
                  className="px-2.5 py-1 rounded-xl bg-white/[0.08] hover:bg-rose-500/35 border border-white/15 hover:border-rose-300/60 text-[10px] font-semibold text-slate-100 cursor-pointer transition active:scale-95"
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                data-testid="request-invite-open-btn"
                onClick={() => {
                  setIsRequestInviteOpen(false);
                  setIsRequestBoxModalOpen(true);
                }}
                className="flex-1 py-2 rounded-xl bg-gradient-to-r from-rose-500 via-pink-500 to-amber-400 hover:from-rose-400 hover:to-amber-300 text-black font-extrabold text-xs cursor-pointer transition shadow-lg active:scale-95"
              >
                ✨ Open Wish Box →
              </button>
              <button
                type="button"
                onClick={() => setIsRequestInviteOpen(false)}
                className="px-3 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-[11px] text-slate-300 cursor-pointer"
              >
                Later
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          FLYING SOVEREIGN ANNOUNCEMENT OVERLAY + BELL SOUND
          (Flies in letter-by-letter when Boss ikA sends a broadcast or after login intro!)
         ===================================================================== */}
      {activeBroadcastOverlay && (
        <div className="fixed inset-0 z-[9997] bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-4 sm:p-8 select-none overflow-hidden animate-in fade-in duration-300">
          <div className="absolute w-72 h-72 rounded-full border-4 border-red-600/60 animate-ping pointer-events-none" />
          <div className="relative z-10 w-full max-w-4xl rounded-3xl bg-black/95 border-2 border-red-600 shadow-[0_0_90px_rgba(220,38,38,0.95)] p-6 sm:p-10 text-center space-y-6">
            <div className="flex items-center justify-center gap-4">
              <span className="text-4xl sm:text-6xl" style={{ animation: 'bellPendulum 0.7s ease-in-out infinite' }}>🔔</span>
              <div className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl ${ikaRedBlackBox} flex items-center justify-center text-2xl font-black`}>ikA</div>
              <span className="text-4xl sm:text-6xl" style={{ animation: 'bellPendulum 0.7s ease-in-out infinite' }}>👑</span>
            </div>

            <p className="text-xs sm:text-sm font-mono uppercase tracking-[0.35em] text-red-400 animate-pulse">
              ⚡ SOVEREIGN DECREE FROM SUPREME BOSS ikA • LISTEN TO THE BELL ⚡
            </p>

            {/* Flying Letter-by-Letter Assembly of the Broadcast Text */}
            <div className="p-5 sm:p-7 rounded-2xl bg-red-950/25 border border-red-500/50 shadow-inner">
              <div className="flex flex-wrap justify-center gap-y-2">
                {activeBroadcastOverlay.split('').map((char, idx) => {
                  const offset = RYUK_STRIKE_OFFSETS[idx % RYUK_STRIKE_OFFSETS.length];
                  return (
                    <span
                      key={idx}
                      style={{
                        ['--strike-x' as string]: offset.x,
                        ['--strike-y' as string]: offset.y,
                        ['--strike-r' as string]: offset.r,
                        animation: 'letterStrikeAssemble 0.42s cubic-bezier(0.17, 0.89, 0.32, 1.49) forwards',
                        animationDelay: `${Math.min(idx * 0.06, 3.2)}s`,
                        opacity: 0,
                      }}
                      className={`inline-block font-serif font-black text-xl sm:text-3xl md:text-4xl tracking-wide ${
                        char === ' ' ? 'w-2.5 sm:w-4' : 'text-white drop-shadow-[0_0_15px_rgba(220,38,38,1)]'
                      }`}
                    >
                      {char}
                    </span>
                  );
                })}
              </div>
            </div>

            <button
              onClick={() => setActiveBroadcastOverlay(null)}
              className="px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold uppercase tracking-widest shadow-lg transition cursor-pointer"
            >
              ✓ Acknowledge Boss ikA&apos;s Decree
            </button>
          </div>
        </div>
      )}

      {/* =====================================================================
          HORROR EVENT 1: 21s RYUK LAUGH + LETTER-STRIKE ASSEMBLY + DIFFUSION
         ===================================================================== */}
      {activeHorrorEvent === 'ryuk_laugh' && (
        <div
          key={`ryuk-${horrorEventNonce}`}
          className={`fixed inset-0 z-[9998] pointer-events-none flex flex-col items-center justify-center overflow-hidden transition-all duration-[2500ms] ${
            ryukDiffusing ? 'opacity-0 scale-150 blur-3xl -translate-y-24' : 'opacity-100 scale-100 blur-0'
          }`}
          style={{ animation: 'ryukCrimsonLightning 1.1s infinite, violentShake 0.08s infinite' }}
        >
          {CHAOS_FLYING_GLYPHS.map((glyph, idx) => (
            <span
              key={`bg-glyph-${idx}`}
              className="fixed font-serif font-black text-xl sm:text-4xl text-red-700/45 select-none"
              style={{
                left: `${(idx * 19) % 96}%`,
                top: `${(idx * 29) % 94}%`,
                animation: `glyphRicochet ${1.2 + (idx % 4) * 0.3}s linear infinite`,
              }}
            >
              {glyph}
            </span>
          ))}

          <div className="relative z-10 flex flex-col items-center text-center space-y-5 px-4 max-w-5xl">
            <div className="flex items-center gap-14 sm:gap-28 mb-1">
              <div className="w-12 h-12 sm:w-20 sm:h-20 rounded-full bg-red-600 shadow-[0_0_80px_35px_rgba(220,38,38,1)] flex items-center justify-center animate-ping">
                <div className="w-5 h-5 sm:w-7 sm:h-7 rounded-full bg-yellow-300 shadow-[0_0_20px_#fde047]" />
              </div>
              <div className="w-12 h-12 sm:w-20 sm:h-20 rounded-full bg-red-600 shadow-[0_0_80px_35px_rgba(220,38,38,1)] flex items-center justify-center animate-ping">
                <div className="w-5 h-5 sm:w-7 sm:h-7 rounded-full bg-yellow-300 shadow-[0_0_20px_#fde047]" />
              </div>
            </div>

            <div className="text-7xl sm:text-9xl drop-shadow-[0_0_60px_rgba(220,38,38,1)] animate-bounce">
              👹🍎💀
            </div>

            <h1 className="text-3xl sm:text-6xl font-black font-serif text-white tracking-[0.2em] uppercase drop-shadow-[0_0_35px_rgba(220,38,38,1)]">
              HYUK HYUK HYUK!!
            </h1>

            <div className="p-4 sm:p-6 rounded-3xl bg-black/85 border-2 border-red-600 shadow-[0_0_70px_rgba(220,38,38,0.95)] max-w-4xl">
              <div className="flex flex-wrap justify-center gap-y-2">
                {RYUK_ASSEMBLE_MESSAGE.map((char, idx) => {
                  const offset = RYUK_STRIKE_OFFSETS[idx % RYUK_STRIKE_OFFSETS.length];
                  return (
                    <span
                      key={idx}
                      style={{
                        ['--strike-x' as string]: offset.x,
                        ['--strike-y' as string]: offset.y,
                        ['--strike-r' as string]: offset.r,
                        animation: 'letterStrikeAssemble 0.45s cubic-bezier(0.17, 0.89, 0.32, 1.49) forwards',
                        animationDelay: `${idx * 0.24}s`,
                        opacity: 0,
                      }}
                      className={`inline-block font-serif font-black text-lg sm:text-3xl md:text-4xl tracking-wider ${
                        char === ' ' ? 'w-3 sm:w-5' : 'text-red-500'
                      }`}
                    >
                      {char}
                    </span>
                  );
                })}
              </div>
            </div>

            <p className="text-xs sm:text-sm font-mono text-red-300 tracking-[0.35em] uppercase animate-pulse">
              ⚡ THE SHINIGAMI REALM HAS MARKED YOUR SCREEN • 21s DEATH ECHO ⚡
            </p>
          </div>
        </div>
      )}

      {/* =====================================================================
          HORROR EVENT 2: 11s DEATH NOTE CATHEDRAL BELL OF JUDGMENT
         ===================================================================== */}
      {activeHorrorEvent === 'bell' && (
        <div
          key={`bell-${horrorEventNonce}`}
          className="fixed inset-0 z-[9998] pointer-events-none flex flex-col items-center justify-center bg-black/95 overflow-hidden"
          style={{ animation: 'violentShake 0.16s infinite' }}
        >
          <div className="absolute w-72 h-72 rounded-full border-4 border-red-600/80 animate-ping" />
          <div className="absolute w-[32rem] h-[32rem] rounded-full border-2 border-red-500/50 animate-ping" />
          <div className="relative z-10 flex flex-col items-center text-center space-y-6 px-4">
            <div className="text-8xl sm:text-9xl drop-shadow-[0_0_50px_rgba(220,38,38,1)]" style={{ animation: 'bellPendulum 0.7s ease-in-out infinite' }}>
              🔔🩸⚖️
            </div>
            <p className="text-xs sm:text-sm font-mono uppercase tracking-[0.5em] text-red-400">
              SHINIGAMI CATHEDRAL • THE BELL OF JUDGMENT TOLLS (11s)
            </p>
            <h1 className="text-4xl sm:text-6xl font-black font-serif text-white tracking-widest uppercase drop-shadow-[0_0_35px_rgba(220,38,38,1)]">
              YOUR TIME HAS COME.
            </h1>
            <p className="text-xs sm:text-base font-mono text-red-300">
              &ldquo;Every sin in Section CSE-2 echoes before Supreme Sovereign Boss ikA...&rdquo; 🕯️📓
            </p>
          </div>
        </div>
      )}

      {/* =====================================================================
          HORROR EVENT 3: 20s THUNDER, LIGHTNING & FLYING LETTERS CHAOS STORM
         ===================================================================== */}
      {activeHorrorEvent === 'thunder' && (
        <div
          key={`thunder-${horrorEventNonce}`}
          className="fixed inset-0 z-[9998] pointer-events-none flex flex-col items-center justify-center overflow-hidden"
          style={{ animation: 'lightningStrobe 0.45s infinite, violentShake 0.08s infinite' }}
        >
          {CHAOS_FLYING_GLYPHS.map((glyph, idx) => (
            <span
              key={idx}
              className="fixed font-serif font-black text-2xl sm:text-5xl text-red-500 drop-shadow-[0_0_20px_rgba(255,255,255,0.9)] select-none"
              style={{
                left: `${(idx * 17) % 95}%`,
                top: `${(idx * 23) % 92}%`,
                animation: `glyphRicochet ${1.4 + (idx % 5) * 0.35}s linear infinite`,
              }}
            >
              {glyph}
            </span>
          ))}
          <div className="relative z-20 text-center space-y-4 p-6 rounded-3xl bg-black/85 border-2 border-red-500 shadow-[0_0_80px_rgba(220,38,38,1)]">
            <div className="text-6xl sm:text-8xl animate-bounce">⚡🌩️💀</div>
            <h1 className="text-3xl sm:text-6xl font-black font-serif text-white uppercase tracking-widest drop-shadow-[0_0_30px_rgba(220,38,38,1)]">
              WRATH OF SHINIGAMI ikA
            </h1>
            <p className="text-xs sm:text-sm font-mono text-red-300 uppercase tracking-[0.3em]">
              REALITY SHATTERED • THE NOTEBOOK COMMANDS THE 20s STORM 🩸⚡
            </p>
          </div>
        </div>
      )}

      {/* =====================================================================
          PHASE 1: ERROR 500 BREACH MESSAGE (RUNS PROGRESS LINE 0% -> 100% + THUNDER)
         ===================================================================== */}
      {!isBoss && myGaslight500 && error500Stage === 'breach' && (
        <div
          className="fixed inset-0 z-[9995] bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-4 sm:p-8 font-mono select-none overflow-hidden"
          style={{ animation: 'violentShake 0.12s infinite' }}
        >
          <div className="absolute inset-0 bg-red-950/40 animate-pulse pointer-events-none" />
          <div className="relative z-10 w-full max-w-2xl rounded-3xl bg-black border-2 border-red-600 shadow-[0_0_90px_rgba(220,38,38,1)] p-6 sm:p-8 space-y-5 text-left">
            <div className="flex items-center justify-between border-b border-red-500/40 pb-3">
              <div className="flex items-center gap-2.5 text-red-500 font-black text-sm sm:text-base uppercase tracking-widest">
                <span className="w-3 h-3 rounded-full bg-red-600 animate-ping" />
                🚨 FATAL SYSTEM ERROR 500 — KERNEL MELTDOWN
              </div>
              <span className="px-2.5 py-0.5 rounded bg-red-600 text-white text-[10px] font-black animate-bounce">
                BREACHING...
              </span>
            </div>

            <div className="space-y-2 text-xs sm:text-sm text-red-200">
              <p className="text-white font-bold">
                ⚠️ UNAUTHORIZED MEMORY BREACH DETECTED ON NODE:{' '}
                <span className="text-red-400 underline">
                  {currentUser?.name} ({currentUser?.admissionNo})
                </span>
              </p>
              <p className="text-gray-400 text-xs">
                Shinigami Firewall is injecting a persistent virus across your entire portal session:
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-[11px] text-red-400 font-bold">
                <span>
                  {panicProgress < 100
                    ? 'INJECTING SHINIGAMI CORRUPTION INTO ALL PORTAL SECTORS...'
                    : '✅ 100% COMPLETE — ENTIRE PORTAL INFECTED!'}
                </span>
                <span>{panicProgress}%</span>
              </div>
              <div className="w-full h-3.5 rounded-full bg-red-950 border border-red-500/50 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-red-700 via-red-500 to-amber-400 transition-all duration-150"
                  style={{ width: `${panicProgress}%` }}
                />
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-red-950/25 border border-red-500/30 text-[11px] text-red-300 space-y-1 font-mono">
              {panicProgress >= 10 && (
                <div>&gt; [0x0404_ERR]: Severing connection to ABES_CSE2_MAINFRAME...</div>
              )}
              {panicProgress >= 35 && (
                <div>
                  &gt; [ATTENDANCE_DB]: Overwriting {currentUser?.admissionNo} attendance:{' '}
                  <strong className="text-red-400">75.0% ➔ 0.0% (DEBARRED)</strong>
                </div>
              )}
              {panicProgress >= 65 && (
                <div>&gt; [SGPA_LEDGER]: Corrupting Semester-1 internal assessment scores...</div>
              )}
              {panicProgress >= 90 && (
                <div className="text-amber-300 font-bold animate-pulse">
                  &gt; [BREACH_COMPLETE]: Releasing lock... You cannot escape Boss ikA anywhere on this site! 💀
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          PHASE 2: PERSISTENT HAUNTED WEBSITE PANIC (FOLLOWS USER EVERYWHERE!)
         ===================================================================== */}
      {!isBoss && myGaslight500 && error500Stage === 'haunted' && (
        <>
          <div className="fixed inset-0 z-[900] pointer-events-none shadow-[inset_0_0_110px_rgba(220,38,38,0.85)] border-2 border-red-600/80 animate-pulse" />
          <div className="fixed inset-0 z-[890] pointer-events-none overflow-hidden flex items-center justify-center opacity-15">
            <div className="text-[11rem] sm:text-[18rem] font-black font-serif text-red-600 tracking-widest uppercase select-none animate-ping">
              500
            </div>
          </div>
          <div className="fixed top-16 inset-x-0 z-[910] pointer-events-none flex justify-center px-3">
            <div className="w-full max-w-4xl rounded-2xl bg-black/90 border-2 border-red-600 shadow-[0_0_35px_rgba(220,38,38,0.95)] px-4 py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[11px] font-mono">
              <div className="flex items-center gap-2 text-red-400 font-black uppercase">
                <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-ping flex-shrink-0" />
                <span>
                  🚨 ERROR 500 ACTIVE IN [{currentWindow.toUpperCase()}] SECTOR • ID: {currentUser?.admissionNo}
                </span>
              </div>
              <div className="text-amber-300 font-bold truncate animate-pulse">
                💀 ATTENDANCE: 0.0% (WIPED) • BOSS ikA IS WATCHING EVERY CLICK
              </div>
            </div>
          </div>
          <div className="fixed bottom-20 left-4 z-[910] pointer-events-none hidden sm:block w-80 p-3 rounded-2xl bg-black/90 border border-red-500/70 shadow-[0_0_30px_rgba(220,38,38,0.6)] font-mono text-[10px] text-red-300 space-y-1">
            <div className="text-red-500 font-black uppercase flex items-center justify-between border-b border-red-500/30 pb-1">
              <span>⚡ KERNEL_PANIC_0x0404</span>
              <span className="animate-ping">● LIVE</span>
            </div>
            <div>&gt; Tracking user in: [{currentWindow.toUpperCase()}]</div>
            <div>&gt; ERP Status: DEBARRED (0.0% Attendance)</div>
            <div className="text-amber-300">&gt; No matter where you click, Boss ikA owns this realm...</div>
          </div>
        </>
      )}

      {/* =====================================================================
          40-SECOND HEART ATTACK: TOP COUNTDOWN + BACKGROUND FLYING DEATH NOTE,
          PAGE FLIPPING, FLYING USER NAME INSCRIPTION & ASH EVAPORATION
         ===================================================================== */}
      {!isBoss && myHeartAttackTimer && (
        <>
          {/* 1. TOP 40s COUNTDOWN BANNER (Runs continuously for all 40 seconds) */}
          <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[960] max-w-md w-[92%] p-4 rounded-3xl bg-black/95 border-2 border-red-600 shadow-[0_0_50px_rgba(220,38,38,0.9)] text-center space-y-2 animate-bounce pointer-events-none">
            <div className="text-xs font-mono uppercase tracking-[0.3em] text-red-500 flex items-center justify-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-ping" />
              <span>💓 SHINIGAMI 40s HEART ATTACK PROTOCOL</span>
            </div>
            <div className="text-4xl font-black font-mono text-red-500">
              {myHeartAttackTimer.remainingSeconds}s
            </div>
            <p className="text-xs text-gray-300">{myHeartAttackTimer.reason}</p>
          </div>

          {/* 2. BACKGROUND DEATH NOTEBOOK ANIMATION SEQUENCE */}
          {haNotebookStage !== 'hidden' && (
            <div className="fixed inset-0 z-[940] pointer-events-none flex items-center justify-center bg-black/65 backdrop-blur-[2px] overflow-hidden p-4">
              {/* STAGE 1: BLACK DEATH NOTE COVER FLYING IN */}
              {haNotebookStage === 'flying_in' && (
                <div
                  style={{ animation: 'notebookFlyIn3D 2.1s cubic-bezier(0.16, 1, 0.3, 1) forwards' }}
                  className="w-72 sm:w-88 h-96 sm:h-[28rem] rounded-r-3xl rounded-l-md bg-gradient-to-br from-zinc-900 via-black to-zinc-950 border-2 border-zinc-600/80 shadow-[0_0_90px_rgba(220,38,38,0.85)] flex flex-col items-center justify-between p-8 relative"
                >
                  <div className="absolute left-0 top-0 bottom-0 w-5 bg-gradient-to-r from-zinc-800 to-black border-r border-zinc-700/60" />
                  <div className="text-xs font-mono tracking-[0.4em] text-zinc-500 uppercase">
                    SHINIGAMI REALM
                  </div>
                  <div className="text-center space-y-3">
                    <div className="text-4xl text-zinc-300 drop-shadow-[0_0_12px_rgba(255,255,255,0.6)]">
                      💀✝️
                    </div>
                    <h2 className="text-3xl sm:text-4xl font-serif font-black tracking-[0.35em] text-white uppercase drop-shadow-[0_2px_15px_rgba(255,255,255,0.8)] border-y border-zinc-500/60 py-2">
                      DEATH NOTE
                    </h2>
                  </div>
                  <div className="text-[10px] font-mono text-red-500 tracking-widest uppercase animate-pulse">
                    📓 Opening Cursed Ledger...
                  </div>
                </div>
              )}

              {/* STAGE 2 & 3: OPENING PAGE BY PAGE -> RAPID PAGE FLIPPING */}
              {(haNotebookStage === 'flipping_slow' || haNotebookStage === 'flipping_fast') && (
                <div className="relative w-80 sm:w-[34rem] h-96 sm:h-[26rem] rounded-2xl bg-[#f5efe2] border-4 border-zinc-900 shadow-[0_0_90px_rgba(220,38,38,0.9)] flex overflow-hidden">
                  <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-6 bg-gradient-to-r from-black/25 via-black/60 to-black/25 z-20" />

                  <div className="w-full h-full flex flex-col justify-evenly px-6 py-8 opacity-40">
                    {Array.from({ length: 11 }).map((_, idx) => (
                      <div key={idx} className="w-full border-b border-stone-400" />
                    ))}
                  </div>

                  {Array.from({
                    length: haNotebookStage === 'flipping_slow' ? 3 : 9,
                  }).map((_, pIdx) => (
                    <div
                      key={`${haNotebookStage}-${pIdx}`}
                      style={{
                        transformOrigin: 'left center',
                        animation:
                          haNotebookStage === 'flipping_slow'
                            ? `pageTurnSlow 0.55s ease-in-out ${pIdx * 0.42}s forwards`
                            : `pageTurnRapid 0.22s linear ${pIdx * 0.15}s forwards`,
                      }}
                      className="absolute right-0 top-0 bottom-0 w-1/2 bg-gradient-to-l from-[#e8dec8] via-[#f7f2e7] to-[#d8ccb4] border-l border-stone-400 shadow-2xl z-30 flex flex-col justify-evenly px-4 py-6"
                    >
                      {Array.from({ length: 9 }).map((__, lIdx) => (
                        <div key={lIdx} className="w-full border-b border-stone-300" />
                      ))}
                    </div>
                  ))}

                  <div className="absolute bottom-3 inset-x-0 text-center z-40">
                    <span className="px-3 py-1 rounded-full bg-black/85 text-red-400 font-mono text-[10px] uppercase tracking-widest">
                      {haNotebookStage === 'flipping_slow'
                        ? '📖 Turning Pages...'
                        : '⚡ Rapidly Locating Target Page...'}
                    </span>
                  </div>
                </div>
              )}

              {/* STAGE 4 & 5: OPEN PAGE WITH FLYING USER NAME LETTERS -> EVAPORATING INTO ASHES */}
              {(haNotebookStage === 'writing_name' || haNotebookStage === 'evaporating') && (
                <div className="relative flex items-center justify-center">
                  <div
                    style={
                      haNotebookStage === 'evaporating'
                        ? { animation: 'evaporateIntoAsh 1.65s cubic-bezier(0.4, 0, 0.2, 1) forwards' }
                        : undefined
                    }
                    className="relative w-80 sm:w-[36rem] min-h-[22rem] sm:min-h-[25rem] rounded-2xl bg-[#f4ebd9] border-4 border-zinc-900 shadow-[0_0_100px_rgba(220,38,38,1)] p-6 sm:p-10 flex flex-col justify-between overflow-hidden"
                  >
                    <div className="absolute top-0 bottom-0 left-10 sm:left-14 w-0.5 bg-red-700/45" />

                    <div className="absolute inset-0 flex flex-col justify-evenly py-8 pointer-events-none">
                      {Array.from({ length: 10 }).map((_, idx) => (
                        <div key={idx} className="w-full border-b border-stone-400/70" />
                      ))}
                    </div>

                    <div className="relative z-10 flex items-center justify-between pl-6 sm:pl-10 border-b-2 border-zinc-800 pb-2">
                      <span className="text-[10px] sm:text-xs font-serif font-bold tracking-[0.25em] text-zinc-700 uppercase">
                        DEATH NOTE • DECREE OF BOSS ikA
                      </span>
                      <span className="text-xs font-mono font-bold text-red-700">
                        40s HEART ATTACK
                      </span>
                    </div>

                    <div className="relative z-10 my-auto pl-6 sm:pl-10 py-6 space-y-4 text-center">
                      <p className="text-[11px] font-mono uppercase tracking-[0.3em] text-zinc-600">
                        Target Inscribed For Elimination:
                      </p>

                      <div className="flex flex-wrap justify-center gap-y-1">
                        {(currentUser?.name || 'TARGET STUDENT')
                          .toUpperCase()
                          .split('')
                          .map((char, idx) => {
                            const offset = RYUK_STRIKE_OFFSETS[idx % RYUK_STRIKE_OFFSETS.length];
                            return (
                              <span
                                key={idx}
                                style={{
                                  ['--strike-x' as string]: offset.x,
                                  ['--strike-y' as string]: offset.y,
                                  ['--strike-r' as string]: offset.r,
                                  animation:
                                    'letterStrikeAssemble 0.42s cubic-bezier(0.17, 0.89, 0.32, 1.49) forwards',
                                  animationDelay: `${idx * 0.14}s`,
                                  opacity: 0,
                                }}
                                className={`inline-block font-serif font-black text-2xl sm:text-5xl tracking-wider ${
                                  char === ' '
                                    ? 'w-3 sm:w-5'
                                    : 'text-red-800 drop-shadow-[0_2px_10px_rgba(185,28,28,0.75)]'
                                }`}
                              >
                                {char}
                              </span>
                            );
                          })}
                      </div>

                      <div className="pt-2">
                        <span className="inline-block px-3 py-1 rounded bg-red-950/90 text-red-200 font-mono text-xs sm:text-sm font-bold tracking-widest border border-red-600">
                          ID: {currentUser?.admissionNo || 'CSE-2'} • CAUSE: HEART ATTACK (40s)
                        </span>
                      </div>
                    </div>

                    <div className="relative z-10 pl-6 sm:pl-10 flex items-center justify-between text-[10px] font-mono text-zinc-600">
                      <span>✒️ Signed in Blood by Supreme Boss ikA</span>
                      <span className="text-red-700 font-bold uppercase animate-pulse">
                        {haNotebookStage === 'evaporating'
                          ? '🔥 Dissolving Into Ash...'
                          : '🩸 Judgment Sealed'}
                      </span>
                    </div>
                  </div>

                  {haNotebookStage === 'evaporating' &&
                    Array.from({ length: 28 }).map((_, aIdx) => (
                      <span
                        key={aIdx}
                        style={{
                          left: `${10 + ((aIdx * 13) % 80)}%`,
                          top: `${20 + ((aIdx * 17) % 65)}%`,
                          ['--ash-x' as string]: `${(aIdx % 2 === 0 ? 1 : -1) * (25 + (aIdx * 7) % 90)}px`,
                          animation: `ashEmberFloat ${1.1 + (aIdx % 4) * 0.2}s ease-out forwards`,
                        }}
                        className="absolute w-2.5 h-2.5 rounded-full bg-gradient-to-tr from-zinc-900 via-red-600 to-amber-400 shadow-[0_0_12px_rgba(220,38,38,0.9)]"
                      />
                    ))}
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* 2-WAY SHINIGAMI DIRECT CHAT POPUP FOR STUDENTS */}
      {!isBoss && currentUser && directChatMessages.length > 0 && isStudentWhisperBoxOpen && (
        <div className="fixed bottom-20 right-4 z-[888] w-80 sm:w-96 rounded-3xl bg-black/95 border-2 border-red-600 shadow-[0_0_45px_rgba(220,38,38,0.65)] overflow-hidden animate-in slide-in-from-bottom-5">
          <div className="px-4 py-3 bg-gradient-to-r from-red-900/80 via-black to-black border-b border-red-500/40 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className={`w-6 h-6 rounded-lg ${ikaRedBlackBox} flex items-center justify-center text-[10px] font-black`}>ikA</div>
              <div>
                <h4 className="text-xs font-bold text-white">Direct Link • Boss ikA</h4>
                <span className="text-[9px] text-red-400 font-mono uppercase tracking-wider">⚡ Live Shinigami Channel</span>
              </div>
            </div>
            <button onClick={() => setIsStudentWhisperBoxOpen(false)} className="text-xs text-gray-400 hover:text-white px-2 py-0.5 rounded bg-white/10 cursor-pointer">
              Minimize ✕
            </button>
          </div>
          <div ref={studentChatContainerRef} className="p-3.5 max-h-60 overflow-y-auto space-y-2.5 bg-black/80">
            {directChatMessages.map((dm) => (
              <div key={dm.id} className={`flex flex-col ${dm.sender === 'student' ? 'items-end' : 'items-start'}`}>
                <div className={`px-3.5 py-2 rounded-2xl text-xs max-w-[85%] ${dm.sender === 'ikA' ? 'bg-red-950/60 border border-red-500/50 text-red-100' : 'bg-blue-600 text-white'}`}>
                  <span className="font-bold block text-[10px] opacity-75 mb-0.5">{dm.sender === 'ikA' ? '👑 Boss ikA' : 'You'}</span>
                  {dm.text}
                </div>
                <span className="text-[9px] text-gray-500 mt-0.5 px-1">{dm.timestamp}</span>
              </div>
            ))}
          </div>
          <form onSubmit={handleStudentSendReplyToBoss} className="p-2.5 bg-zinc-950 border-t border-white/10 flex items-center gap-2">
            <input
              type="text"
              value={studentReplyInput}
              onChange={(e) => setStudentReplyInput(e.target.value)}
              placeholder="Reply directly to Boss ikA..."
              className="flex-1 bg-white/5 border border-white/15 rounded-xl px-3 py-1.5 text-xs text-white outline-none focus:border-red-500"
            />
            <button type="submit" className="px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold cursor-pointer">
              Send
            </button>
          </form>
        </div>
      )}

      {/* =====================================================================
          2. CLEAN HEADER-ANCHORED CIPHER POPOVER (ZERO OVERLAP WITH CONTENT!)
         ===================================================================== */}
      {currentUser && showEarlyCodePrompt && currentWindow !== 'boss_intro' && (
        <div className="glossy-panel fixed top-[62px] right-3 sm:right-6 z-[120] p-4 rounded-2xl border border-amber-400/35 shadow-2xl space-y-2.5 w-72 max-w-[calc(100vw-24px)] animate-in fade-in zoom-in-95 duration-150">
          <div className="flex items-center justify-between text-xs font-semibold text-amber-200">
            <span>🗝️ VIP Wish Box Cipher</span>
            <button onClick={() => setShowEarlyCodePrompt(false)} className="text-slate-400 hover:text-white cursor-pointer">✕</button>
          </div>
          <p className="text-[11px] text-slate-300 leading-relaxed">
            Enter Boss ikA&apos;s secret cipher code to unlock <strong className="text-white">11 messages/day</strong> with 0h cooldown.
          </p>
          <div className="flex gap-1.5">
            <input
              type="text"
              value={earlyCodeInput}
              onChange={(e) => setEarlyCodeInput(e.target.value)}
              placeholder="Secret Code..."
              className="flex-1 bg-black/55 border border-white/15 rounded-xl px-2.5 py-1.5 text-xs text-white font-mono uppercase outline-none focus:border-amber-400"
            />
            <button
              onClick={() => {
                if (!verifyAndActivateSecretCode(earlyCodeInput)) {
                  alert('❌ Invalid Cipher Code! Wait out the timer or ask Boss ikA.');
                }
              }}
              className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold cursor-pointer"
            >
              Unlock
            </button>
          </div>
        </div>
      )}

      {/* DESKTOP 3D REAL-TIME SKY CLOCK POPOVER */}
      {isDesktopSky && isSkyControlsOpen && !isPureCinemaMode && (
        <div className="glossy-panel fixed top-[62px] right-3 sm:right-6 z-[120] w-80 max-w-[calc(100vw-24px)] p-4 rounded-2xl border border-white/15 shadow-2xl space-y-3 animate-in fade-in zoom-in-95 duration-150">
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <div>
              <h4 className="text-xs font-semibold text-white flex items-center gap-1.5">
                <span>{liveSkyInfo.phaseIcon}</span>
                <span>3D Sky Environment</span>
              </h4>
              <p className="text-[10px] font-mono text-sky-300 mt-0.5">
                {liveSkyInfo.phaseLabel} • {liveSkyInfo.formattedTime}
              </p>
            </div>
            <button
              type="button"
              onClick={closeSkyControls}
              className="w-6 h-6 rounded-lg bg-white/5 hover:bg-white/15 text-slate-400 hover:text-white text-xs cursor-pointer"
            >
              ✕
            </button>
          </div>

          <div className="p-2.5 rounded-xl bg-white/[0.04] border border-white/10 space-y-1.5">
            <div className="flex items-center justify-between text-[10px] font-mono text-slate-300">
              <span>Sun &amp; Moon Cycle</span>
              <span className="text-sky-300">{liveSkyInfo.moonPhaseName} ({liveSkyInfo.moonIlluminationPct}%)</span>
            </div>
            <input
              type="range"
              min="0"
              max="23.95"
              step="0.05"
              value={liveSkyInfo.hours}
              onChange={(e) => setSkyHourOverride(parseFloat(e.target.value))}
              className="w-full accent-sky-400 cursor-pointer h-1.5"
            />
            <div className="flex items-center justify-between text-[9px] font-mono text-slate-400">
              <span>00:00</span>
              <span>06:00</span>
              <span>12:00</span>
              <span>18:00</span>
              <span>24:00</span>
            </div>
          </div>

          <div className="grid grid-cols-5 gap-1.5">
            {[
              { label: 'Live', icon: '🟢', val: null },
              { label: 'Dawn', icon: '🌅', val: 6.1 },
              { label: 'Noon', icon: '☀️', val: 12.25 },
              { label: 'Dusk', icon: '🌇', val: 17.85 },
              { label: 'Night', icon: '🌕', val: 0.4 },
            ].map((preset) => {
              const active =
                preset.val === null
                  ? skyHourOverride === null
                  : skyHourOverride !== null && Math.abs(skyHourOverride - preset.val) < 0.15;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setSkyHourOverride(preset.val)}
                  className={`py-1.5 px-1 rounded-xl border text-[10px] font-medium transition cursor-pointer flex flex-col items-center gap-0.5 ${
                    active
                      ? 'bg-sky-500/25 border-sky-400/60 text-white'
                      : 'bg-white/[0.04] border-white/10 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <span className="text-xs">{preset.icon}</span>
                  <span>{preset.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowSakuraPetals((p) => !p)}
              className={`flex-1 py-1.5 rounded-xl border text-[11px] font-medium cursor-pointer transition ${
                showSakuraPetals
                  ? 'bg-white/[0.14] border-[var(--theme-border-hover)] text-white shadow-[0_0_16px_-4px_var(--theme-glow)]'
                  : 'bg-white/[0.04] border-white/10 text-slate-300 hover:text-white'
              }`}
            >
              {themeParticleIcons[0]} Falling: {showSakuraPetals ? 'On' : 'Off'}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPureCinemaMode(true);
                setIsSkyControlsOpen(false);
              }}
              className="flex-1 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-[11px] font-semibold cursor-pointer transition"
            >
              🎬 Cinema View
            </button>
          </div>
        </div>
      )}

      {/* =====================================================================
          4. "TO ikA" REQUEST & FEEDBACK BOX MODAL (HINGLISH EDITION)
         ===================================================================== */}
      {isRequestBoxModalOpen && currentUser && (
        <div
          onClick={closeRequestBoxModal}
          className="fixed inset-0 z-[9990] bg-black/85 backdrop-blur-md flex items-center justify-center p-4 select-none"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-3xl bg-zinc-950 border-2 border-red-600/80 shadow-[0_0_80px_rgba(220,38,38,0.75)] overflow-hidden animate-in zoom-in-95 duration-200 max-h-[90vh] flex flex-col"
          >
            <div className="px-6 py-4 bg-gradient-to-r from-red-950/80 via-black to-amber-950/50 border-b border-red-500/40 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-red-600/20 border border-red-500/50 flex items-center justify-center text-xl">
                  ⛩️
                </div>
                <div>
                  <h3 className="text-base font-black text-white uppercase tracking-wider">
                    Boss ikA — Direct Request &amp; Feedback Box
                  </h3>
                  <p className="text-[11px] text-red-300 font-mono">
                    {hasVipSecretCode
                      ? '👑 VIP Access Active! (11 Requests Roz • 0 Ghante Cooldown)'
                      : '📜 Normal Access (3 Requests Roz • 8 Ghante ka Gap)'}
                  </p>
                </div>
              </div>
              <button
                onClick={closeRequestBoxModal}
                className="px-2.5 py-1 rounded-xl bg-white/10 hover:bg-red-600 text-xs text-gray-300 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 flex-1">
              {/* Live Quota & Cooldown Status Bar in Hinglish */}
              <div className="grid grid-cols-3 gap-2.5 text-center font-mono text-xs">
                <div className="p-2.5 rounded-2xl bg-white/[0.04] border border-white/10">
                  <div className="text-[10px] text-gray-400 uppercase">Roz ki Limit</div>
                  <div className="text-base font-black text-emerald-400 mt-0.5">
                    {requestBoxQuotaInfo.remainingCount} / {requestBoxQuotaInfo.maxAllowed} Bachi
                  </div>
                </div>
                <div className="p-2.5 rounded-2xl bg-white/[0.04] border border-white/10">
                  <div className="text-[10px] text-gray-400 uppercase">Agla Request Gap</div>
                  <div className="text-sm font-black text-amber-300 mt-0.5">
                    {requestBoxQuotaInfo.cooldownText}
                  </div>
                </div>
                <div className="p-2.5 rounded-2xl bg-white/[0.04] border border-white/10">
                  <div className="text-[10px] text-gray-400 uppercase">Review Status</div>
                  <div className="text-sm font-black text-red-400 mt-0.5">Direct to Boss ⚡</div>
                </div>
              </div>

              {/* Secret Code Upgrade Strip (If not VIP yet) */}
              {!hasVipSecretCode && (
                <div className="p-3.5 rounded-2xl bg-amber-950/25 border border-amber-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="text-xs text-amber-200">
                    🗝️ <strong>Boss ikA ka Secret Code hai?</strong> <strong>11 Requests</strong> unlock karo aur 8-hour wait hatao:
                  </div>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={earlyCodeInput}
                      onChange={(e) => setEarlyCodeInput(e.target.value)}
                      placeholder="Code daalo..."
                      className="bg-black/60 border border-amber-500/40 rounded-xl px-3 py-1 text-xs text-white font-mono uppercase outline-none w-32"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!verifyAndActivateSecretCode(earlyCodeInput)) {
                          setRequestStatusMsg('❌ Galat Secret Code! Supreme Boss ikA se pucho.');
                        } else {
                          setRequestStatusMsg('🔓 VIP Secret Code Activated! 11 Requests & 0h Cooldown Unlock Ho Gaya!');
                        }
                      }}
                      className="px-3 py-1 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-black cursor-pointer"
                    >
                      Apply
                    </button>
                  </div>
                </div>
              )}

              {/* The Sacred Rules of the Box in Hinglish */}
              <div className="p-3.5 rounded-2xl bg-black/70 border border-white/10 space-y-1 text-[11px] text-gray-300">
                <div className="text-xs font-bold text-red-400 uppercase tracking-wider mb-1">
                  ⚖️ Request Box ke Zaroori Niyam:
                </div>
                <div>• <strong>1. Anytime Open &amp; Interactive Wish Prompt:</strong> Portal pe 2 minute baad yeh interactive popup aata hai, aur aap upar <strong>⛩️ Wish Box</strong> button se kabhi bhi apni wish ya suggestion bhej sakte ho!</div>
                <div>• <strong>2. Roz ki Limit:</strong> Normal students ke liye 3 requests/day (8 ghante ka gap). VIP Secret Code se <strong>11 requests</strong> bina cooldown ke milti hain!</div>
                <div>• <strong>3. Kaam ki Baat Likho:</strong> Kam se kam 5 shabdon me apna message, feedback ya feature request detail me likho. (+1 Symbolic Apple 🍎 tribute).</div>
                <div>• <strong>4. Chat Shortcut:</strong> AI Chat me direct type karke bhi bhej sakte ho: <code className="text-amber-300">Request to ikA: apna message</code>!</div>
              </div>

              {/* Request Submission Form */}
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await submitIkaRequest(requestTextInput, requestCategory, false);
                  setRequestStatusMsg(res.msg);
                  if (res.ok) setRequestTextInput('');
                }}
                className="space-y-3"
              >
                <div className="flex flex-wrap gap-1.5">
                  {['🚀 Naya Feature / Upgrade', '📚 Notes / Academic Help', '☕ Campus Gossip / Confession', '🙏 Mercy / Uncurse'].map((cat) => (
                    <button
                      type="button"
                      key={cat}
                      onClick={() => setRequestCategory(cat)}
                      className={`px-3 py-1 rounded-xl text-xs font-bold border transition cursor-pointer ${
                        requestCategory === cat
                          ? 'bg-red-600 text-white border-red-400'
                          : 'bg-white/5 text-gray-400 border-white/10 hover:text-white'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <textarea
                  rows={3}
                  required
                  value={requestTextInput}
                  onChange={(e) => setRequestTextInput(e.target.value)}
                  placeholder="Boss ikA ke liye apna message, feedback ya feature request yahan likho (kam se kam 5 shabd)..."
                  className="w-full bg-black/60 border border-white/15 focus:border-red-500 rounded-2xl p-3.5 text-xs text-white outline-none resize-none"
                />

                {requestStatusMsg && (
                  <div className="p-3 rounded-xl bg-red-950/40 border border-red-500/40 text-xs text-red-200 font-medium">
                    {requestStatusMsg}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-2xl bg-gradient-to-r from-red-700 via-red-600 to-amber-600 hover:opacity-95 text-white text-xs font-black uppercase tracking-widest shadow-lg cursor-pointer"
                >
                  🍎 1 Apple Offer Karo &amp; Boss ikA ko Bhejo 🚀
                </button>
              </form>

              {/* My Previous Requests & Boss ikA's Verdicts */}
              {ikaRequests.filter((r) => r.studentAdmissionNo === currentUser.admissionNo).length > 0 && (
                <div className="space-y-2 pt-2 border-t border-white/10">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">
                    📜 Meri Bheji Hui Requests &amp; Boss ikA ke Faisle:
                  </h4>
                  <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                    {ikaRequests
                      .filter((r) => r.studentAdmissionNo === currentUser.admissionNo)
                      .map((r) => (
                        <div key={r.id} className="p-3 rounded-xl bg-white/[0.03] border border-white/10 text-xs space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-mono text-amber-300">{r.category} • {r.timestamp}</span>
                            <span
                              className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                                r.status === 'granted'
                                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                  : r.status === 'denied'
                                  ? 'bg-red-500/20 text-red-300 border border-red-500/30'
                                  : 'bg-amber-500/20 text-amber-300'
                              }`}
                            >
                              {r.status === 'granted' ? '⚡ Manzoor' : r.status === 'denied' ? '💀 Radd' : '⏳ Review Me'}
                            </span>
                          </div>
                          <p className="text-gray-200">&ldquo;{r.text}&rdquo;</p>
                          {r.bossReply && (
                            <div className="p-2 rounded-lg bg-red-950/30 border border-red-500/30 text-[11px] text-red-200 font-mono">
                              👑 <strong>Boss ikA:</strong> {r.bossReply}
                            </div>
                          )}
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* PURE 3D CINEMA MODE FLOATING HUD BAR (DESKTOP ONLY) OR CLEAN PORTAL UI */}
      {!currentUser ? null : isDesktopSky && isPureCinemaMode ? (
        <div className="fixed inset-x-0 bottom-5 z-50 flex justify-center px-3 pointer-events-none">
          <div className="glossy-panel pointer-events-auto w-full max-w-lg rounded-2xl border border-white/20 p-3.5 shadow-2xl space-y-2.5 animate-in fade-in slide-in-from-bottom-4 duration-200">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-white">
                <span className="text-base">{liveSkyInfo.phaseIcon}</span>
                <span>{liveSkyInfo.phaseLabel}</span>
                <span className="font-mono text-sky-300">{liveSkyInfo.formattedTime}</span>
              </div>
              <button
                type="button"
                onClick={() => setIsPureCinemaMode(false)}
                className="px-3 py-1 rounded-xl bg-white/15 hover:bg-white/25 text-white text-[11px] font-semibold cursor-pointer transition"
              >
                ← Return to Portal
              </button>
            </div>
            <input
              type="range"
              min="0"
              max="23.95"
              step="0.05"
              value={liveSkyInfo.hours}
              onChange={(e) => setSkyHourOverride(parseFloat(e.target.value))}
              className="w-full accent-sky-400 cursor-pointer h-1.5"
            />
            <div className="flex items-center justify-between gap-1.5">
              {[
                { label: 'Live', val: null },
                { label: 'Dawn', val: 6.1 },
                { label: 'Noon', val: 12.25 },
                { label: 'Dusk', val: 17.85 },
                { label: 'Night', val: 0.4 },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setSkyHourOverride(preset.val)}
                  className={`flex-1 py-1 rounded-lg border text-[10px] font-medium cursor-pointer transition ${
                    (preset.val === null && skyHourOverride === null) ||
                    (preset.val !== null && skyHourOverride !== null && Math.abs(skyHourOverride - preset.val) < 0.15)
                      ? 'bg-sky-500/30 border-sky-400 text-white'
                      : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <>
      {/* MOBILE DRAWER BACKDROP */}
      {isSidebarOpen && (
        <div
          onClick={closeSidebarDrawer}
          className="fixed inset-0 bg-black/60 backdrop-blur-[2px] z-40 md:hidden"
          aria-hidden="true"
        />
      )}

      {/* CLEAN GROUPED SIDEBAR */}
      <aside className={`${isSidebarOpen ? 'w-64' : 'w-0'} transition-all duration-300 ease-in-out flex flex-col ${sidebarBgColor} border-r border-white/[0.08] z-50 overflow-hidden flex-shrink-0 absolute md:relative h-full`}>
        <div className="p-3.5 space-y-4 flex flex-col h-full justify-between w-64">
          <div className="space-y-4 overflow-y-auto pr-1">
            <div className="flex items-center justify-between px-1.5 pt-0.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className={`w-8 h-8 rounded-xl ${ikaRedBlackBox} flex items-center justify-center font-black text-xs flex-shrink-0`}>ikA</div>
                <div className="truncate">
                  <h1 className="font-semibold text-xs text-white truncate">Campus Hub</h1>
                  <span className="text-[11px] text-slate-400 block truncate">
                    {currentUser ? (isBoss ? 'Boss ikA (1402)' : `${currentUser.section || 'CSE-2'} • ${currentUser.name.split(' ')[0]}`) : 'ABES Portal'}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={closeSidebarDrawer}
                className="md:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 text-xs cursor-pointer"
                aria-label="Close navigation menu"
              >
                ✕
              </button>
            </div>

            <button onClick={handleCreateNewChat} className="w-full flex items-center justify-center gap-2 bg-white/[0.08] hover:bg-white/[0.14] text-white text-xs font-semibold px-4 py-2.5 rounded-xl border border-white/12 transition cursor-pointer">
              <span>＋</span> New AI Chat
            </button>

            <button
              onClick={() => {
                setCurrentWindow('whatsapp');
                setIsSidebarOpen(false);
              }}
              className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold transition flex items-center justify-between cursor-pointer border ${
                currentWindow === 'whatsapp'
                  ? 'bg-emerald-600/25 text-white border-emerald-400/50 shadow'
                  : 'bg-emerald-500/[0.07] hover:bg-emerald-500/[0.15] text-emerald-200 hover:text-white border-emerald-400/25'
              }`}
            >
              <span className="flex items-center gap-2.5"><span>💬</span> WhatsApp Messages</span>
              <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-200 font-mono">COPY</span>
            </button>

            {/* GROUP 1: CORE ACADEMICS DROPDOWN */}
            <div className="space-y-0.5 pt-2 border-t border-white/[0.07]">
              <button
                type="button"
                aria-expanded={sidebarDropdowns.academics}
                onClick={() => setSidebarDropdowns((p) => ({ ...p, academics: !p.academics }))}
                className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-[10px] font-semibold uppercase tracking-wider text-slate-300 hover:bg-white/[0.06] hover:text-white cursor-pointer transition"
              >
                <span className="flex items-center gap-1.5"><span>📚</span> Academics</span>
                <span className="flex items-center gap-1.5 text-[10px] font-mono text-slate-400">
                  <span>7</span>
                  <span>{sidebarDropdowns.academics ? '▾' : '▸'}</span>
                </span>
              </button>
              {sidebarDropdowns.academics && (
                <div className="space-y-0.5 pt-0.5 pl-1 animate-in fade-in duration-150">
                  <button onClick={() => {setCurrentWindow('home'); setIsSidebarOpen(false);}} className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition flex items-center gap-2.5 cursor-pointer ${currentWindow === 'home' ? activeNavClass : inactiveNavClass}`}><span>🏠</span> Home Overview</button>
                  <button onClick={() => {setCurrentWindow('folders'); setIsSidebarOpen(false);}} className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition flex items-center gap-2.5 cursor-pointer ${currentWindow === 'folders' ? activeNavClass : inactiveNavClass}`}><span>📁</span> Folders &amp; Uploads</button>
                  <button onClick={() => {setCurrentWindow('timetable'); setIsSidebarOpen(false);}} className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition flex items-center gap-2.5 cursor-pointer ${currentWindow === 'timetable' ? activeNavClass : inactiveNavClass}`}><span>⏰</span> Timetable &amp; Calendar</button>
                  <button onClick={() => {setCurrentWindow('papers'); setIsSidebarOpen(false);}} className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition flex items-center gap-2.5 cursor-pointer ${currentWindow === 'papers' ? activeNavClass : inactiveNavClass}`}><span>📄</span> Solved Sample Papers</button>
                  <button onClick={() => {setCurrentWindow('bunk_sgpa'); setIsSidebarOpen(false);}} className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition flex items-center gap-2.5 cursor-pointer ${currentWindow === 'bunk_sgpa' ? activeNavClass : inactiveNavClass}`}><span>🛡️</span> Bunk Master Pro</button>
                  <button onClick={() => {setCurrentWindow('faculty'); setIsSidebarOpen(false);}} className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition flex items-center gap-2.5 cursor-pointer ${currentWindow === 'faculty' ? activeNavClass : inactiveNavClass}`}><span>👩‍🏫</span> Faculty Dossiers</button>
                  <button onClick={() => {setCurrentWindow('assignments'); setIsSidebarOpen(false);}} className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition flex items-center gap-2.5 cursor-pointer ${currentWindow === 'assignments' ? activeNavClass : inactiveNavClass}`}><span>📝</span> Assignments &amp; Notes</button>
                </div>
              )}
            </div>

            {/* GROUP 2: CAMPUS & VIBES DROPDOWN */}
            <div className="space-y-0.5 pt-2 border-t border-white/[0.07]">
              <button
                type="button"
                aria-expanded={sidebarDropdowns.vibes}
                onClick={() => setSidebarDropdowns((p) => ({ ...p, vibes: !p.vibes }))}
                className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-[10px] font-semibold uppercase tracking-wider text-slate-200 hover:bg-white/[0.08] hover:text-white cursor-pointer transition"
              >
                <span className="flex items-center gap-1.5"><span>⚡</span> Campus &amp; Vibes</span>
                <span className="flex items-center gap-1.5 text-[10px] font-mono text-slate-300">
                  <span>5</span>
                  <span>{sidebarDropdowns.vibes ? '▾' : '▸'}</span>
                </span>
              </button>
              {sidebarDropdowns.vibes && (
                <div className="space-y-0.5 pt-0.5 pl-1 animate-in fade-in duration-150">
                  <button onClick={() => {setCurrentWindow('playlists'); setIsSidebarOpen(false);}} className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition flex items-center justify-between cursor-pointer ${currentWindow === 'playlists' ? activeNavClass : inactiveNavClass}`}>
                    <span className="flex items-center gap-2.5"><span>🎵</span> Mood Song Playlists</span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-rose-500/25 text-rose-100 font-mono">8</span>
                  </button>
                  <button onClick={() => {setCurrentWindow('canteen'); setIsSidebarOpen(false);}} className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition flex items-center gap-2.5 cursor-pointer ${currentWindow === 'canteen' ? activeNavClass : inactiveNavClass}`}><span>🍔</span> Canteen Menus</button>
                  <button onClick={() => {setCurrentWindow('placement'); setIsSidebarOpen(false);}} className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition flex items-center gap-2.5 cursor-pointer ${currentWindow === 'placement' ? activeNavClass : inactiveNavClass}`}><span>🎯</span> Placements &amp; Packages</button>
                  <button onClick={() => {setCurrentWindow('marketplace'); setIsSidebarOpen(false);}} className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition flex items-center gap-2.5 cursor-pointer ${currentWindow === 'marketplace' ? activeNavClass : inactiveNavClass}`}><span>🛒</span> P2P Marketplace</button>
                  <button onClick={() => {setCurrentWindow('cabin'); setIsSidebarOpen(false);}} className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition flex items-center gap-2.5 cursor-pointer ${currentWindow === 'cabin' ? activeNavClass : inactiveNavClass}`}><span>🧭</span> Cabin Navigator</button>
                </div>
              )}
            </div>

            {/* GROUP 3: STUDIOS DROPDOWN */}
            <div className="space-y-0.5 pt-2 border-t border-white/[0.07]">
              <button
                type="button"
                aria-expanded={sidebarDropdowns.studios}
                onClick={() => setSidebarDropdowns((p) => ({ ...p, studios: !p.studios }))}
                className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-[10px] font-semibold uppercase tracking-wider text-slate-200 hover:bg-white/[0.08] hover:text-white cursor-pointer transition"
              >
                <span className="flex items-center gap-1.5"><span>✨</span> Studios</span>
                <span className="flex items-center gap-1.5 text-[10px] font-mono text-slate-300">
                  <span>{isBoss ? 4 : 3}</span>
                  <span>{sidebarDropdowns.studios ? '▾' : '▸'}</span>
                </span>
              </button>
              {sidebarDropdowns.studios && (
                <div className="space-y-0.5 pt-0.5 pl-1 animate-in fade-in duration-150">
                  <button
                    type="button"
                    data-testid="sidebar-promo-ad-btn"
                    onClick={() => {
                      detachNavLayer('drawer:sidebar');
                      setIsSidebarOpen(false);
                      setShowWebsiteShowcaseAd(true);
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-amber-200 hover:bg-amber-500/20 hover:text-white transition flex items-center justify-between cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5"><span>🎬</span> Website Short Ad</span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-500/25 text-amber-100 font-mono">NEW</span>
                  </button>
                  <button onClick={() => {setCurrentWindow('card_studio'); setIsSidebarOpen(false);}} className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition flex items-center gap-2.5 cursor-pointer ${currentWindow === 'card_studio' ? activeNavClass : inactiveNavClass}`}><span>🎴</span> ikA World Card</button>
                  <button
                    onClick={() => {
                      setIsSidebarOpen(false);
                      if (!isNuisanceUnlocked) {
                        setCurrentWindow('chat');
                        sendQuery('Ye website kya hai? 🤔', false);
                      } else {
                        setCurrentWindow('nuisance_cert');
                      }
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition flex items-center justify-between cursor-pointer ${currentWindow === 'nuisance_cert' ? activeNavClass : inactiveNavClass}`}
                  >
                    <span className="flex items-center gap-2.5"><span>{isNuisanceUnlocked ? '📜' : '🔒'}</span> Nuisance Degree</span>
                  </button>
                  {isBoss && (
                    <button onClick={() => {setCurrentWindow('shinigami'); setIsSidebarOpen(false);}} className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition flex items-center justify-between cursor-pointer ${currentWindow === 'shinigami' ? 'bg-red-600/85 text-white border border-red-300/60 shadow-[0_0_16px_rgba(239,68,68,0.5)]' : 'text-red-200 hover:bg-red-500/20'}`}>
                      <span className="flex items-center gap-2.5"><span>👁️</span> Shinigami Matrix</span>
                      <span className="text-[9px] font-mono opacity-80">1402</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* GROUP 4: RECENT CHATS DROPDOWN */}
            <div className="space-y-1 pt-2 border-t border-white/[0.07]">
              <button
                type="button"
                aria-expanded={sidebarDropdowns.chats}
                onClick={() => setSidebarDropdowns((p) => ({ ...p, chats: !p.chats }))}
                className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-[10px] font-semibold uppercase tracking-wider text-slate-200 hover:bg-white/[0.08] hover:text-white cursor-pointer transition"
              >
                <span className="flex items-center gap-1.5"><span>💬</span> Recent Chats</span>
                <span className="flex items-center gap-1.5 text-[10px] font-mono text-slate-300">
                  <span>{sessions.length}</span>
                  <span>{sidebarDropdowns.chats ? '▾' : '▸'}</span>
                </span>
              </button>
              {sidebarDropdowns.chats && (
                <div className="max-h-28 overflow-y-auto space-y-0.5 pr-1 pl-1 animate-in fade-in duration-150">
                  {sessions.map((sess) => (
                    <div key={sess.id} className="flex items-center gap-1 group">
                      <button onClick={() => { setActiveSessionId(sess.id); setCurrentWindow('chat'); setIsSidebarOpen(false); }} className={`flex-1 text-left px-3 py-1.5 rounded-xl text-xs transition flex items-center justify-between truncate cursor-pointer ${activeSessionId === sess.id && currentWindow === 'chat' ? activeNavClass : 'text-slate-300 hover:bg-white/[0.08] hover:text-white'}`}>
                        <span className="truncate flex items-center gap-2"><span>💬</span><span className="truncate">{sess.title}</span></span>
                      </button>
                      <button onClick={(e) => { e.stopPropagation(); handleDeleteSession(sess.id); }} className="p-1.5 rounded-lg text-slate-400 hover:text-red-300 hover:bg-red-500/15 transition text-[11px] flex-shrink-0 cursor-pointer" title="Delete chat">
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="border-t border-white/[0.07] pt-3 space-y-2.5">
            {/* DEATH NOTE & GENDER THEME SWITCHER + THEME FALLING FX TOGGLE */}
            <div className="space-y-1.5 px-1">
              <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-slate-300">
                <span>🎨 Portal Vibe</span>
                <button
                  type="button"
                  onClick={() => setShowSakuraPetals((p) => !p)}
                  className="font-mono text-[9px] px-1.5 py-0.5 rounded bg-white/[0.08] hover:bg-white/[0.16] border border-white/15 text-slate-100 cursor-pointer transition"
                  title="Toggle themed falling particles (Mobile & Desktop)"
                >
                  {themeParticleIcons[0]} {showSakuraPetals ? 'FX On' : 'FX Off'}
                </button>
              </div>
              <div className="grid grid-cols-3 gap-1">
                {(
                  [
                    { id: 'auto', icon: '✨', label: 'Auto' },
                    { id: 'neon_emerald', icon: '🧬', label: 'Mint' },
                    { id: 'l_sapphire', icon: '💎', label: 'Cyan' },
                    { id: 'kira_gold', icon: '🪙', label: 'Volt' },
                    { id: 'sakura_pink', icon: '🌸', label: 'Rose' },
                    { id: 'death_note', icon: '💀', label: 'Red' },
                  ] as const
                ).map((tOpt) => {
                  const selected = userThemeMode === tOpt.id;
                  return (
                    <button
                      key={tOpt.id}
                      type="button"
                      onClick={() => selectPortalTheme(tOpt.id)}
                      className={`py-1 rounded-lg text-[9px] font-semibold border transition cursor-pointer flex flex-col items-center justify-center ${
                        selected
                          ? `${accentBg} text-white border-white/50 shadow-[0_0_12px_-2px_var(--theme-glow)]`
                          : 'bg-white/[0.06] border-white/15 text-slate-200 hover:bg-white/[0.14]'
                      }`}
                      title={`Switch to ${tOpt.label} theme across the whole site`}
                    >
                      <span className="text-[11px]">{tOpt.icon}</span>
                      <span>{tOpt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 px-1 pt-1 border-t border-white/[0.06] flex-wrap">
              <button
                type="button"
                onClick={() => {
                  setIsSidebarOpen(false);
                  setIsRequestInviteOpen(false);
                  setIsRequestBoxModalOpen(true);
                }}
                className="text-[11px] text-slate-300 hover:text-white cursor-pointer flex items-center gap-1"
              >
                <span>⛩️</span> Request Box
              </button>
              {currentUser && (
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => launchSphereConstellation(false)}
                  className="text-[11px] text-pink-300 hover:text-pink-100 cursor-pointer flex items-center gap-1"
                >
                  <span>{isAgrimaUser ? '🌸' : '🌌'}</span>
                  <span>{isAgrimaUser ? 'Agrima Reveal' : 'Sphere Reveal'}</span>
                </button>
              )}
              {isBoss && (
                <button
                  type="button"
                  data-testid="boss-agrima-heart-sidebar-btn"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => void handleToggleAgrimaHeart()}
                  title="Boss Toggle: Agrima Celestial Heart (Dil) Animation ON/OFF"
                  className={`text-[11px] px-2 py-0.5 rounded-full border cursor-pointer flex items-center gap-1 transition ${
                    agrimaHeartEnabled
                      ? 'bg-rose-500/20 border-rose-400/50 text-rose-200 hover:bg-rose-500/35'
                      : 'bg-slate-800/80 border-slate-600/60 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  <span>{agrimaHeartEnabled ? '💖' : '🤍'}</span>
                  <span>{agrimaHeartEnabled ? 'Dil: ON' : 'Dil: OFF'}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setIsSidebarOpen(false);
                  exitingIntroRef.current = false;
                  triggerMovieWhiteFlash();
                  setBossIntroTime(0);
                  if (songAudioRef.current && !songAudioRef.current.paused) songAudioRef.current.pause();
                  ytPlayerRef.current?.pauseVideo?.();
                  setIsTrackPlaying(false);
                  userMutedBgmRef.current = false;
                  bgmAutoActiveRef.current = true;
                  setCurrentWindow('boss_intro');
                  if (audioRef.current) {
                    audioRef.current.currentTime = 0;
                    audioRef.current.play().then(() => setIsMusicPlaying(true)).catch(() => {});
                  }
                }}
                className="text-[11px] text-slate-400 hover:text-white cursor-pointer"
              >
                Replay Intro
              </button>
            </div>
            <div className="px-1.5 text-[10px] text-slate-400 flex items-center justify-between">
              <span className="font-mono truncate">{currentUser?.admissionNo || 'CSE-2'}</span>
              <button onClick={handleLogout} className="text-[11px] text-rose-400 hover:underline cursor-pointer">Log out</button>
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN CONTAINER */}
      <div className="flex-1 flex flex-col h-full overflow-hidden relative z-10">

        {/* ULTRA-CLEAN MINIMALIST TOP HEADER (BORDERLESS ON MOBILE HOME, RICH ON DESKTOP) */}
        <header
          className={`flex-shrink-0 flex items-center justify-between px-4 sm:px-5 z-30 h-14 w-full transition-colors ${
            currentWindow === 'home'
              ? 'border-b border-transparent md:border-white/[0.08] bg-transparent md:bg-black/30 md:backdrop-blur-xl'
              : `border-b border-white/[0.08] ${globalBgColor}`
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              aria-label="Toggle navigation menu"
              aria-expanded={isSidebarOpen}
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="hidden md:flex w-8 h-8 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-slate-200 items-center justify-center transition cursor-pointer flex-shrink-0"
            >
              <IconMenu className="w-4 h-4" />
            </button>
            {currentWindow !== 'home' && (
              <button
                type="button"
                aria-label="Back"
                onClick={handleStepBackOrHome}
                className="md:hidden w-8 h-8 rounded-full bg-white/[0.07] hover:bg-white/[0.14] border border-white/10 text-white flex items-center justify-center cursor-pointer flex-shrink-0 active:scale-95 transition"
              >
                <IconBack className="w-4 h-4" />
              </button>
            )}
            <button onClick={() => setCurrentWindow('home')} className="flex items-center gap-2.5 text-left cursor-pointer group min-w-0">
              <div className={`w-7 h-7 rounded-xl bg-white/[0.08] border border-white/15 backdrop-blur-md flex items-center justify-center font-black text-[11px] text-white flex-shrink-0 transition group-hover:scale-105 ${currentWindow !== 'home' ? 'hidden sm:flex' : 'flex'}`}>
                ikA
              </div>
              <div className="min-w-0 flex items-center gap-2">
                <span className={`font-semibold text-[14px] tracking-[-0.015em] text-white truncate ${currentWindow !== 'home' ? 'hidden sm:inline' : ''}`}>
                  Campus AI
                </span>
                {currentWindow === 'home' && (
                  <span className="live-beacon w-1.5 h-1.5 rounded-full bg-emerald-400 text-emerald-400 flex-shrink-0" aria-hidden="true" />
                )}
                {currentWindow !== 'home' && (
                  <span className="text-[14px] sm:text-xs font-semibold sm:font-normal text-white sm:text-slate-400 truncate capitalize">
                    <span className="hidden sm:inline">/ </span>
                    {currentWindow === 'playlists' ? 'Music Studio' : currentWindow === 'bunk_sgpa' ? 'Bunk Master' : currentWindow.replace('_', ' ')}
                  </span>
                )}
              </div>
            </button>
          </div>

          {/* CENTER LIVE STATUS (DESKTOP) */}
          <div className="hidden lg:flex items-center gap-2 px-3 py-1 rounded-full modern-glass text-xs">
            <span className={`live-beacon w-1.5 h-1.5 rounded-full ${currentClassInfo.status === 'Live' ? 'bg-emerald-400 text-emerald-400' : currentClassInfo.status === 'Holiday' ? 'bg-amber-400 text-amber-400' : 'bg-sky-400 text-sky-400'}`} />
            <span className="text-white font-medium">{currentClassInfo.text}</span>
            {currentClassInfo.room && (
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/10 text-slate-200">{currentClassInfo.room}</span>
            )}
          </div>

          {/* RIGHT UTILITY CONTROLS (WHISPER-CLEAN ON MOBILE, COMPLETE ON DESKTOP) */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              data-testid="laptop-bg-toggle-btn"
              onClick={toggleLaptopBgMode}
              title={laptopBgMode === 'sky' ? 'Switch laptop background to Black Celestial Cosmic Zone (BG 2)' : 'Switch laptop background back to Live Sky (BG 1)'}
              aria-label="Switch laptop background"
              className={`hidden md:inline-flex items-center gap-1 px-2.5 py-1 rounded-full modern-glass text-[11px] font-semibold transition cursor-pointer flex-shrink-0 ${
                laptopBgMode === 'aurora'
                  ? 'text-white border border-violet-300/45 shadow-[0_0_16px_-4px_rgba(167,139,250,0.65)]'
                  : 'text-slate-200 hover:text-white border border-white/15 hover:border-white/35'
              }`}
            >
              <span aria-hidden="true">{laptopBgMode === 'sky' ? '🌌' : '🕳️'}</span>
              <span>{laptopBgMode === 'sky' ? 'BG 1' : 'BG 2'}</span>
            </button>
            {currentUser && <SubtleNotificationBell user={currentUser} />}
            {isBoss && (
              <button onClick={() => setCurrentWindow('shinigami')} className="px-2.5 py-1 rounded-full bg-red-500/15 hover:bg-red-500/25 border border-red-400/35 text-red-100 text-[11px] font-semibold transition cursor-pointer flex items-center gap-1">
                <span>👁️</span> <span className="hidden md:inline">{activeStudentsRoster.filter((s) => s.isOnline).length}</span>
                {pendingIntercepts.length > 0 && (
                  <span className="px-1 rounded-full bg-amber-400 text-black text-[9px] font-bold">{pendingIntercepts.length}</span>
                )}
              </button>
            )}
            {!isBoss && directChatMessages.length > 0 && !isStudentWhisperBoxOpen && (
              <button onClick={() => setIsStudentWhisperBoxOpen(true)} className="px-2.5 py-1 rounded-full bg-red-600 text-white text-[11px] font-semibold cursor-pointer">
                💬 {directChatMessages.length}
              </button>
            )}
            {isDesktopSky && (
              <button
                type="button"
                onClick={() => {
                  setShowEarlyCodePrompt(false);
                  setIsSkyControlsOpen((prev) => !prev);
                }}
                title="3D Real-Time Sky & Sun/Moon Controls"
                className="hidden lg:flex px-2.5 py-1 rounded-full modern-glass text-[11px] font-medium text-slate-200 hover:text-white transition cursor-pointer items-center gap-1.5"
              >
                <span>{liveSkyInfo.phaseIcon}</span>
                <span className="font-mono">{liveSkyInfo.formattedTime}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowSakuraPetals((p) => !p)}
              title="Toggle Theme Falling Animation"
              className={`hidden md:flex px-2 py-1 rounded-full border text-[11px] font-medium transition cursor-pointer items-center ${
                showSakuraPetals
                  ? 'bg-white/10 border-white/25 text-white'
                  : 'bg-white/[0.04] border-white/10 text-slate-400 hover:text-white'
              }`}
            >
              {themeParticleIcons[0]}
            </button>
            {currentUser && (
              <button
                type="button"
                data-testid="navbar-request-box-btn"
                onClick={() => {
                  setIsSkyControlsOpen(false);
                  setShowEarlyCodePrompt(false);
                  setIsRequestInviteOpen(false);
                  setIsRequestBoxModalOpen(true);
                }}
                title={`Open Wish & Request Box (${requestBoxQuotaInfo.remainingCount} left)`}
                className="hidden md:flex px-2.5 py-1 rounded-full border text-[11px] font-medium transition cursor-pointer items-center gap-1.5 bg-white/[0.05] hover:bg-white/[0.1] border-white/12 text-emerald-200"
              >
                <span>⛩️</span>
                <span className="font-mono">Wish ({requestBoxQuotaInfo.remainingCount})</span>
              </button>
            )}
            <button
              type="button"
              onClick={cyclePortalTheme}
              title={`Theme: ${isEmeraldTheme ? 'Neon Mint Venom' : isPinkTheme ? 'Arctic Blossom Rose' : isCrimsonTheme ? 'Shinigami Crimson' : isGoldTheme ? 'Volt Solar Gold' : 'Cyber Electric Cyan'} (Tap to switch)`}
              className="hidden md:inline-flex px-2 py-1 rounded-full border border-white/15 bg-white/[0.05] hover:bg-white/[0.1] text-[11px] transition cursor-pointer"
            >
              {isEmeraldTheme ? '🧬' : isPinkTheme ? '🌸' : isCrimsonTheme ? '💀' : isGoldTheme ? '🪙' : '💎'}
            </button>
            {!isStandaloneApp && installBannerDismissed && (
              <button
                type="button"
                onClick={() => void handleInstallAppClick()}
                title="Install ikA Campus Hub as a Phone/Desktop App"
                className="hidden md:flex px-2.5 py-1 rounded-full border border-white/15 bg-white/[0.07] hover:bg-white/[0.12] text-white text-[11px] font-medium cursor-pointer transition items-center gap-1 active:scale-95"
              >
                <span>App</span>
              </button>
            )}
            <button
              type="button"
              onClick={toggleMusic}
              aria-label={isMusicPlaying ? 'Mute ambient sound' : 'Play ambient sound'}
              title="Toggle Ambient Sound"
              className={`w-8 h-8 rounded-full flex items-center justify-center transition cursor-pointer active:scale-95 ${
                isMusicPlaying
                  ? 'bg-white/14 text-white border border-white/25'
                  : 'bg-white/[0.06] text-slate-300 hover:text-white border border-white/10'
              }`}
            >
              {isMusicPlaying ? <IconVolume className="w-3.5 h-3.5" /> : <IconVolumeOff className="w-3.5 h-3.5" />}
            </button>
            {currentUser && (
              <button
                type="button"
                onClick={() => setIsSidebarOpen(true)}
                aria-label="Open menu and profile"
                className="inline-flex items-center gap-1.5 h-8 px-1.5 md:px-2.5 rounded-full bg-white/[0.07] hover:bg-white/[0.13] border border-white/12 text-[11px] text-white cursor-pointer transition active:scale-95"
              >
                <span className="w-5 h-5 rounded-full bg-white/15 text-[10px] font-bold flex items-center justify-center text-white flex-shrink-0">
                  {isBoss ? 'ik' : currentUser.name.trim()[0]?.toUpperCase() || 'A'}
                </span>
                <span className="hidden md:inline truncate max-w-[120px] font-medium">
                  {isBoss ? 'Boss ikA' : currentUser.name.split(' ')[0]}
                </span>
              </button>
            )}
          </div>
        </header>

        {/* OPTIONAL SOVEREIGN BROADCAST BAR (ONLY WHEN BOSS SENDS AN ACTIVE ANNOUNCEMENT) */}
        {sovereignBroadcast && (
          <div className="flex-shrink-0 bg-red-950/90 border-b border-red-500/40 px-4 py-2 flex items-center justify-between gap-3 text-xs text-red-100 z-20">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <span className="px-2 py-0.5 rounded bg-red-600 text-white font-bold text-[10px] uppercase flex-shrink-0">Notice</span>
              <p className="font-medium text-white truncate sm:whitespace-normal">{sovereignBroadcast}</p>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                type="button"
                onClick={() => triggerFlyingAnnouncement(sovereignBroadcast, { notifyDevice: false })}
                className="px-2 py-0.5 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] text-white cursor-pointer"
              >
                Replay
              </button>
              {isBoss && (
                <button type="button" onClick={handleClearBroadcast} className="text-[10px] text-red-200 hover:text-white cursor-pointer">
                  ✕
                </button>
              )}
            </div>
          </div>
        )}

        {/* MIDDLE CONTENT AREA (WITH VOID EVAPORATION CURSE SUPPORT) */}
        <main
          className={`flex-1 flex flex-col overflow-hidden relative w-full ${
            evaporationStage === 'dissolving' && currentWindow !== 'home' ? 'pointer-events-none' : ''
          }`}
          style={
            evaporationStage === 'dissolving' && currentWindow !== 'home'
              ? { animation: 'evaporateIntoAsh 1.15s cubic-bezier(0.4, 0, 0.2, 1) forwards' }
              : undefined
          }
        >
          {/* SHINIGAMI VOID EVAPORATION CURSE OVERLAY (Never blanks out Overview 'home') */}
          {!isBoss && myEvaporateCurse && evaporationStage === 'void' && currentWindow !== 'home' && (
            <div className="absolute inset-0 z-[850] bg-black flex flex-col items-center justify-center p-6 text-center select-none animate-in fade-in duration-500">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-red-950/45 via-black to-black pointer-events-none" />
              <div className="relative z-10 max-w-xl space-y-6 p-8 rounded-3xl bg-black/90 border border-red-600/60 shadow-[0_0_80px_rgba(220,38,38,0.65)]">
                <div className="mx-auto w-20 h-20 rounded-2xl bg-gradient-to-tr from-red-700 via-black to-zinc-950 border-2 border-red-500 flex items-center justify-center text-3xl font-black text-white shadow-[0_0_35px_rgba(220,38,38,0.9)] animate-pulse">
                  ikA
                </div>
                <p className="text-[11px] font-mono uppercase tracking-[0.4em] text-red-500">
                  🌫️ SHINIGAMI MIRAGE PROTOCOL • REALITY EVAPORATED
                </p>
                <h2 className="text-2xl sm:text-4xl font-black font-serif text-white uppercase tracking-widest leading-snug drop-shadow-[0_0_20px_rgba(220,38,38,0.9)]">
                  &ldquo;Everything you seek has evaporated into ash...&rdquo;
                </h2>
                <p className="text-xs sm:text-sm font-mono text-red-300 leading-relaxed">
                  No tile, no paper, no dossier, and no AI oracle exists for <strong className="text-white">{currentUser?.name}</strong> without the sovereign permission of <strong className="text-red-400">Supreme Boss ikA</strong>. 💀🍎
                </p>
                <button
                  onClick={() => setCurrentWindow('home')}
                  className="px-6 py-2.5 rounded-xl bg-red-950/60 hover:bg-red-600 border border-red-500/50 text-red-200 hover:text-white text-xs font-mono uppercase tracking-widest transition cursor-pointer"
                >
                  ← Retreat to Overview
                </button>
              </div>
            </div>
          )}

          {/* VIEW 0: ULTRA-CLEAN LIVING MODERN CAMPUS AI OVERVIEW */}
          {currentWindow === 'home' && (
            <div className="flex-1 overflow-y-auto px-4 sm:px-6 pt-2 sm:pt-3 pb-4 sm:pb-5 flex flex-col">
              <div className="relative w-full max-w-[440px] sm:max-w-2xl lg:max-w-3xl mx-auto my-auto flex flex-col items-center text-center space-y-3.5 sm:space-y-4">
                {/* Soft GPU-composited breathing ambient aura glow behind hero */}
                <div
                  aria-hidden="true"
                  className="ambient-orb-drift pointer-events-none absolute -top-12 left-1/2 -translate-x-1/2 w-[300px] sm:w-[460px] h-[200px] rounded-full blur-3xl -z-10"
                  style={{
                    background:
                      'radial-gradient(ellipse at center, rgba(var(--theme-accent-rgb), 0.24) 0%, transparent 70%)',
                  }}
                />

                {/* 1. PROMINENT LIVING NEWS & NEW UPLOAD BAR (CLEARLY NOTICEABLE, SLEEK MODERN GLASS) */}
                {rollerSlides.length > 0 && (() => {
                  const safeIdx = rollerIndex % rollerSlides.length;
                  const slide = rollerSlides[safeIdx];
                  const isUploadSlide = slide.actionType === 'open_upload';
                  return (
                    <div
                      data-testid="academic-roller"
                      className={`live-stagger-1 relative overflow-hidden w-full max-w-[440px] sm:max-w-2xl mx-auto rounded-2xl modern-glass px-3.5 sm:px-5 py-3 sm:py-3.5 flex items-center justify-between gap-3 text-left transition-all duration-300 border ${
                        isUploadSlide
                          ? '!border-emerald-400/40 shadow-[0_14px_34px_-12px_rgba(16,185,129,0.34)]'
                          : '!border-sky-400/40 shadow-[0_14px_34px_-12px_rgba(56,189,248,0.30)]'
                      }`}
                    >
                      <button
                        type="button"
                        data-testid="roller-info-action"
                        onPointerEnter={(e) => {
                          if (e.pointerType === 'mouse') setIsRollerHovered(true);
                        }}
                        onPointerLeave={(e) => {
                          if (e.pointerType === 'mouse') setIsRollerHovered(false);
                        }}
                        onClick={() => handleRollerAction(slide)}
                        className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer group"
                      >
                        <div
                          className={`w-10 h-10 rounded-xl border flex items-center justify-center text-lg flex-shrink-0 ${
                            isUploadSlide
                              ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-200'
                              : 'bg-sky-500/15 border-sky-400/35 text-sky-200'
                          }`}
                        >
                          {slide.icon}
                        </div>
                        <div
                          key={`${slide.id}-${safeIdx}`}
                          className="live-ticker-swap min-w-0 flex-1 space-y-0.5"
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className={`inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                                isUploadSlide
                                  ? 'bg-emerald-500/20 text-emerald-200'
                                  : 'bg-sky-500/20 text-sky-200'
                              }`}
                            >
                              <span
                                className={`live-beacon w-1.5 h-1.5 rounded-full ${
                                  isUploadSlide ? 'bg-emerald-400 text-emerald-400' : 'bg-sky-400 text-sky-400'
                                }`}
                              />
                              {slide.tag}
                            </span>
                            <span className="hidden sm:inline text-[10px] font-mono text-slate-400">
                              {safeIdx + 1}/{rollerSlides.length}
                            </span>
                          </div>
                          <div className="text-[13.5px] sm:text-[15px] font-semibold text-white group-hover:text-sky-100 leading-snug truncate">
                            {slide.title}
                          </div>
                          <div className="text-[11.5px] sm:text-[12.5px] text-slate-300 leading-tight truncate">
                            {slide.subtitle}
                          </div>
                        </div>
                        <span className="sm:hidden px-2.5 py-1 rounded-full bg-white text-slate-950 text-[10.5px] font-semibold flex-shrink-0 inline-flex items-center gap-0.5">
                          <span>Open</span>
                          <IconChevronRight className="w-3 h-3" />
                        </span>
                      </button>

                      <div className="hidden sm:flex items-center gap-1.5 flex-shrink-0 pl-3 border-l border-white/10">
                        <span
                          data-testid="roller-status-badge"
                          className="text-[9.5px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/[0.06] text-slate-300"
                        >
                          {isRollerButtonPaused ? 'PAUSED 7s' : isRollerHovered ? 'PAUSED' : 'LIVE'}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRollerAction(slide)}
                          className="px-3 py-1.5 rounded-full bg-white text-slate-950 hover:bg-slate-100 text-[11.5px] font-semibold transition cursor-pointer active:scale-95"
                        >
                          {slide.ctaLabel}
                        </button>
                        <button
                          type="button"
                          aria-label="Previous academic highlight"
                          onClick={(e) => {
                            e.stopPropagation();
                            stepRollerWithCooldown(-1);
                          }}
                          className="w-7 h-7 rounded-full bg-white/[0.07] hover:bg-white/[0.15] text-slate-200 flex items-center justify-center cursor-pointer transition"
                        >
                          <IconChevronLeft className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label="Next academic highlight"
                          onClick={(e) => {
                            e.stopPropagation();
                            stepRollerWithCooldown(1);
                          }}
                          className="w-7 h-7 rounded-full bg-white/[0.07] hover:bg-white/[0.15] text-slate-200 flex items-center justify-center cursor-pointer transition"
                        >
                          <IconChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {rollerSlides.length > 1 && (
                        <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-white/[0.08] overflow-hidden pointer-events-none">
                          <div
                            key={`${slide.id}-${safeIdx}`}
                            className={`h-full origin-left ${
                              isUploadSlide ? 'bg-emerald-400' : 'bg-sky-400'
                            }`}
                            style={{
                              animation: 'rollerProgress 6.5s linear forwards',
                              animationPlayState: isRollerPaused ? 'paused' : 'running',
                            }}
                          />
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* 2. AIRY EDITORIAL HERO */}
                <div className="live-stagger-1 space-y-1.5 sm:space-y-2 pt-2 sm:pt-1">
                  <h1
                    className={`live-greeting-shimmer text-[32px] sm:text-5xl font-semibold tracking-[-0.035em] leading-[1.08] bg-gradient-to-r bg-clip-text text-transparent ${
                      isEmeraldTheme
                        ? 'from-white via-emerald-100 to-[#00FF9D]'
                        : isPinkTheme
                        ? 'from-white via-pink-50 to-fuchsia-300'
                        : isGoldTheme
                        ? 'from-white via-amber-50 to-yellow-300'
                        : isCrimsonTheme
                        ? 'from-white via-rose-100 to-rose-400'
                        : 'from-white via-slate-100 to-sky-300'
                    }`}
                  >
                    {(() => {
                      const hr = liveSkyInfo.hours;
                      const greet = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
                      const first = currentUser?.name.split(' ')[0] || 'Student';
                      return isBoss
                        ? `${greet}, Boss ikA.`
                        : `${greet}, ${first}.`;
                    })()}
                  </h1>
                  <p className="text-[13px] sm:text-[14px] text-slate-300/80 font-normal tracking-[-0.01em] px-2">
                    <span>{currentUser?.section || 'CSE-2'}</span>
                    <span className="mx-1.5 text-slate-500">·</span>
                    <span>{currentClassInfo.text}</span>
                    {academicPulse.nextExamDays > 0 && academicPulse.nextExamLabel ? (
                      <>
                        <span className="mx-1.5 text-slate-500">·</span>
                        <span>{academicPulse.nextExamLabel} in {academicPulse.nextExamDays}d</span>
                      </>
                    ) : null}
                  </p>
                </div>

                {/* 3. LIVING SPOTLIGHT AI COMPOSER (ANIMATED LIGHT BEAM + CYCLING PLACEHOLDER) */}
                <div className="live-stagger-2 w-full pt-1 md:pt-7 overflow-visible">
                  <div className="relative w-full overflow-visible">
                    <div className="hidden md:block">
                      <RyukChatboxPerch
                        themeVariant={activePortalTheme}
                        isNightHorror={!liveSkyInfo.isDay}
                      />
                    </div>
                    <div className="modern-composer relative z-10 w-full rounded-[28px] overflow-hidden">
                      <div aria-hidden="true" className="modern-composer-beam" />
                      <form onSubmit={handleSubmit} className="flex items-center gap-1.5 px-4 sm:px-5 py-3 sm:py-3.5">
                        <input
                          ref={homeInputRef}
                          type="text"
                          aria-label="Ask ikA Campus AI anything"
                          value={input}
                          onChange={(e) => handleInputChange(e.target.value)}
                          placeholder={
                            isBoss
                              ? 'Command the Citadel or attach any question...'
                              : mobileHeroPlaceholders[mobilePlaceholderIdx]
                          }
                          className="flex-1 min-w-0 bg-transparent text-base sm:text-[15px] text-white placeholder-slate-400/90 outline-none py-0.5"
                        />
                        <button
                          type="button"
                          onClick={() => chatFileInputRef.current?.click()}
                          disabled={isLoading || isPreparingAttachment}
                          title="Attach Photo, PDF or Notes"
                          aria-label="Attach photo or file to explain in chat"
                          className="h-9 w-9 rounded-full text-slate-300 hover:text-white hover:bg-white/[0.08] flex items-center justify-center transition cursor-pointer flex-shrink-0 active:scale-90"
                        >
                          <IconPaperclip className="w-[18px] h-[18px]" />
                        </button>
                        <button
                          type="button"
                          onClick={() => chatCameraInputRef.current?.click()}
                          disabled={isLoading || isPreparingAttachment}
                          title="Snap photo to solve step-by-step"
                          aria-label="Capture camera photo for chat explanation"
                          className="h-9 w-9 rounded-full text-slate-300 hover:text-white hover:bg-white/[0.08] flex items-center justify-center transition cursor-pointer flex-shrink-0 active:scale-90"
                        >
                          <IconCamera className="w-[18px] h-[18px]" />
                        </button>
                        <button
                          type="submit"
                          aria-label="Ask ikA"
                          disabled={(!input.trim() && !chatAttachment) || isLoading || isPreparingAttachment}
                          className="w-9 h-9 rounded-full bg-white text-slate-950 hover:bg-slate-100 disabled:bg-white/[0.12] disabled:text-slate-500 flex items-center justify-center transition cursor-pointer active:scale-90 flex-shrink-0 shadow-sm"
                        >
                          <IconArrowUp className="w-4 h-4" />
                        </button>
                      </form>

                      {chatAttachment && (
                        <div className="px-4 pb-3 flex items-center justify-between gap-2 text-[11px] bg-white/[0.03] border-t border-white/[0.08] pt-2.5">
                          <div className="flex items-center gap-2 min-w-0">
                            {chatAttachment.previewUrl ? (
                              <img src={chatAttachment.previewUrl} alt="" className="w-6 h-6 rounded-lg object-cover border border-white/20 flex-shrink-0" />
                            ) : (
                              <IconPapers className="w-4 h-4 text-emerald-300 flex-shrink-0" />
                            )}
                            <span className="font-medium text-white truncate">{chatAttachment.name}</span>
                            <span className="text-[10px] font-mono text-emerald-300 flex-shrink-0">
                              {chatAttachment.sizeLabel}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setChatAttachment(null)}
                            className="text-slate-400 hover:text-white px-2 py-0.5 rounded-full bg-white/[0.08] cursor-pointer flex-shrink-0"
                          >
                            ✕
                          </button>
                        </div>
                      )}

                      {/* Desktop-only calm whisper + instant music bar (mobile stays pure & uncluttered) */}
                      <div className="hidden sm:flex border-t border-white/[0.07] bg-white/[0.02] px-4 py-2 items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => setCurrentWindow('chat')}
                          className="text-left text-[11px] text-slate-400 hover:text-slate-200 truncate cursor-pointer transition flex-1"
                          title="Open full AI chat workspace"
                        >
                          {homeWhispers[whisperIndex]}
                        </button>
                        <div className="flex items-center gap-1.5 flex-shrink-0">
                          <button
                            type="button"
                            onClick={() => setWhisperIndex((prev) => (prev + 1) % 3)}
                            title="Next suggestion"
                            className="w-6 h-6 rounded-full text-slate-400 hover:text-white hover:bg-white/[0.08] text-xs flex items-center justify-center cursor-pointer transition"
                          >
                            ↻
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (playingTrack) {
                                toggleTrackPlayPause();
                              } else {
                                void playAnthemMix(true);
                              }
                            }}
                            className={`h-6 px-2.5 rounded-full text-[11px] font-medium transition cursor-pointer flex items-center gap-1.5 ${
                              isTrackPlaying
                                ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/35'
                                : 'bg-white/[0.06] hover:bg-white/[0.12] text-slate-200'
                            }`}
                          >
                            <IconMusic className="w-3 h-3" />
                            <span className="max-w-[110px] truncate">
                              {isTrackPlaying && playingTrack
                                ? playingTrack.song.title
                                : playingTrack
                                ? 'Resume'
                                : summarizeTasteProfile(tasteProfile).hasLearnedTaste
                                ? 'Play My Taste'
                                : 'Music'}
                            </span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 4. FOUR ULTRA-CLEAN VECTOR GLASS TILES (ZERO BOX SOUP, ZERO EMOJI CLUTTER) */}
                {(() => {
                  const assignmentCount = tileUploads.filter(
                    (u) =>
                      isAssignmentUpload(u) &&
                      (isBoss ||
                        !u.targetSection ||
                        u.targetSection === 'both' ||
                        String(u.targetSection) === 'all' ||
                        u.targetSection === currentUser?.section ||
                        !currentUser?.section)
                  ).length;
                  return (
                    <div className="live-stagger-3 w-full grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
                      <button
                        type="button"
                        onClick={() => setCurrentWindow('timetable')}
                        className="modern-tile p-4 rounded-[22px] text-left flex flex-col items-start justify-between gap-4 cursor-pointer group"
                      >
                        <div className="flex items-center justify-between w-full">
                          <span className="w-9 h-9 rounded-2xl bg-sky-500/15 border border-sky-400/25 text-sky-300 flex items-center justify-center">
                            <IconClock className="w-[18px] h-[18px]" />
                          </span>
                          <IconArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-white group-hover:translate-x-0.5 transition" />
                        </div>
                        <div className="space-y-0.5 min-w-0 w-full">
                          <div className="text-[14px] font-semibold text-white tracking-[-0.01em] truncate">
                            Time Table
                          </div>
                          <div className="text-[11.5px] text-slate-300/80 truncate">
                            {currentClassInfo.room || "Today's classes"}
                          </div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setCurrentWindow('papers')}
                        className="modern-tile p-4 rounded-[22px] text-left flex flex-col items-start justify-between gap-4 cursor-pointer group"
                      >
                        <div className="flex items-center justify-between w-full">
                          <span className="w-9 h-9 rounded-2xl bg-indigo-500/15 border border-indigo-400/25 text-indigo-300 flex items-center justify-center">
                            <IconPapers className="w-[18px] h-[18px]" />
                          </span>
                          <IconArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-white group-hover:translate-x-0.5 transition" />
                        </div>
                        <div className="space-y-0.5 min-w-0 w-full">
                          <div className="text-[14px] font-semibold text-white tracking-[-0.01em] truncate">
                            Papers
                          </div>
                          <div className="text-[11.5px] text-slate-300/80 truncate">
                            PYQs &amp; solved
                          </div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setCurrentWindow('assignments')}
                        className="modern-tile p-4 rounded-[22px] text-left flex flex-col items-start justify-between gap-4 cursor-pointer group"
                      >
                        <div className="flex items-center justify-between w-full">
                          <span className="w-9 h-9 rounded-2xl bg-emerald-500/15 border border-emerald-400/25 text-emerald-300 flex items-center justify-center">
                            <IconChecklist className="w-[18px] h-[18px]" />
                          </span>
                          {assignmentCount > 0 ? (
                            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-white/[0.10] text-slate-100 tabular-nums">
                              {assignmentCount}
                            </span>
                          ) : (
                            <IconArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-white group-hover:translate-x-0.5 transition" />
                          )}
                        </div>
                        <div className="space-y-0.5 min-w-0 w-full">
                          <div className="text-[14px] font-semibold text-white tracking-[-0.01em] truncate">
                            Assignments
                          </div>
                          <div className="text-[11.5px] text-slate-300/80 truncate">
                            {assignmentCount > 0 ? `${assignmentCount} shared` : 'Lab sheets'}
                          </div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setCurrentWindow('bunk_sgpa')}
                        className="modern-tile p-4 rounded-[22px] text-left flex flex-col items-start justify-between gap-4 cursor-pointer group"
                      >
                        <div className="flex items-center justify-between w-full">
                          <span className="w-9 h-9 rounded-2xl bg-amber-500/15 border border-amber-400/25 text-amber-300 flex items-center justify-center">
                            <IconShield className="w-[18px] h-[18px]" />
                          </span>
                          <IconArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-white group-hover:translate-x-0.5 transition" />
                        </div>
                        <div className="space-y-0.5 min-w-0 w-full">
                          <div className="text-[14px] font-semibold text-white tracking-[-0.01em] truncate">
                            Bunk Master
                          </div>
                          <div className="text-[11.5px] text-slate-300/80 truncate">
                            Live Target Calc
                          </div>
                        </div>
                      </button>
                    </div>
                  );
                })()}

                {/* 5. SINGLE LIVING MARQUEE MUSIC STRIP (CONTINUOUS SCROLLING PHRASES) */}
                <div className="live-stagger-4 w-full space-y-3">
                  <button
                    type="button"
                    data-testid="overview-my-playlist-btn"
                    aria-label="Open Playlists & Music Studio"
                    title="Open Spotify-Style Playlists, Mood Mixes & Original Song Search"
                    onClick={() => setCurrentWindow('playlists')}
                    className="playlist-marquee-trigger modern-glass w-full h-11 px-3.5 rounded-2xl text-xs font-medium text-slate-100 hover:bg-white/[0.08] transition cursor-pointer flex items-center gap-2.5 active:scale-[0.985] overflow-hidden"
                  >
                    {isTrackPlaying ? (
                      <span className="flex items-end gap-[2px] h-3 flex-shrink-0" aria-hidden="true">
                        <span className="w-[2.5px] h-full rounded-full bg-emerald-400 eq-bar-1" />
                        <span className="w-[2.5px] h-full rounded-full bg-emerald-400 eq-bar-2" />
                        <span className="w-[2.5px] h-full rounded-full bg-emerald-400 eq-bar-3" />
                      </span>
                    ) : (
                      <IconMusic className="w-4 h-4 text-emerald-300 flex-shrink-0" />
                    )}
                    <div className="flex-1 overflow-hidden playlist-marquee-mask text-left">
                      <div className="playlist-marquee-track text-[12px] font-medium text-slate-200">
                        {[0, 1].map((dupIdx) => (
                          <span key={dupIdx} className="inline-flex items-center gap-3 pr-3">
                            {isTrackPlaying && playingTrack && (
                              <span className="text-emerald-300 font-semibold">Now playing: {playingTrack.song.title}</span>
                            )}
                            <span>Playlists ({userPlaylists.length || 1})</span>
                            <span className="text-slate-600">·</span>
                            <span>Apni Vibe Banao</span>
                            <span className="text-slate-600">·</span>
                            <span>Liked ({likedSongs.length})</span>
                            <span className="text-slate-600">·</span>
                            <span>Original Singers Search</span>
                            <span className="text-slate-600">·</span>
                            <span>Coke Studio &amp; Mood Mixes</span>
                            <span className="text-slate-600">·</span>
                            <span>Offline Ad-Free Studio</span>
                            <span className="text-slate-600">·</span>
                          </span>
                        ))}
                      </div>
                    </div>
                    <IconChevronRight className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
                  </button>

                  {/* 6. WHISPER-QUIET BORDERLESS UTILITY ROW + TRANSLUCENT AURA ORBS */}
                  <div className="live-stagger-5 flex flex-col items-center gap-2 pt-0.5">
                    <div className="flex items-center justify-center gap-5 text-[12px] font-medium text-white/85 [text-shadow:0_1px_6px_rgba(0,0,0,0.75)]">
                      <button
                        type="button"
                        onClick={() => setShowAllHubModules((prev) => !prev)}
                        aria-expanded={showAllHubModules}
                        className="hover:text-white transition cursor-pointer inline-flex items-center gap-1.5"
                      >
                        <IconGrid className="w-3.5 h-3.5" />
                        <span>{showAllHubModules ? 'Hide Tools' : 'All Tools (12)'}</span>
                      </button>
                      <button
                        type="button"
                        data-testid="quick-pill-promo-ad"
                        onClick={() => setShowWebsiteShowcaseAd(true)}
                        className="hover:text-white transition cursor-pointer inline-flex items-center gap-1.5"
                      >
                        <IconPlay className="w-3 h-3" />
                        <span>Tour</span>
                      </button>
                      {currentUser && (
                        <button
                          type="button"
                          data-testid="trigger-sphere-btn"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => launchSphereConstellation(false)}
                          title={isAgrimaUser ? 'Replay Agrima Constellation' : 'Replay Squad Celestial Reveal'}
                          className="hover:text-pink-200 transition cursor-pointer inline-flex items-center gap-1.5"
                        >
                          <IconSparkles className="w-3.5 h-3.5" />
                          <span>{isAgrimaUser ? 'Agrima' : 'Squad'}</span>
                        </button>
                      )}
                    </div>

                    <div className="inline-flex items-center justify-center gap-2 px-3 py-1 rounded-full bg-[#090E1C]/68 border border-white/15 backdrop-blur-md shadow-[0_6px_20px_rgba(0,0,0,0.32)]">
                      <span className="text-[10.5px] font-medium text-slate-300">Aura</span>
                      {(
                        [
                          { id: 'neon_emerald', dot: 'bg-[#00FF9D] shadow-[0_0_8px_rgba(0,255,157,0.85)]', label: 'Mint', title: 'Neon Mint Venom' },
                          { id: 'l_sapphire', dot: 'bg-[#00F0FF] shadow-[0_0_8px_rgba(0,240,255,0.85)]', label: 'Cyan', title: 'Electric Cyber Cyan' },
                          { id: 'kira_gold', dot: 'bg-[#FFE600] shadow-[0_0_8px_rgba(255,230,0,0.85)]', label: 'Volt', title: 'Volt Solar Gold' },
                          { id: 'sakura_pink', dot: 'bg-[#FFE4F8] shadow-[0_0_8px_rgba(255,228,248,0.85)]', label: 'Pearl', title: 'Arctic Blossom Pearl' },
                          { id: 'death_note', dot: 'bg-[#FF1E56] shadow-[0_0_8px_rgba(255,30,86,0.85)]', label: 'Crimson', title: 'Hyper Crimson' },
                        ] as const
                      ).map((orb) => {
                        const active = activePortalTheme === orb.id;
                        return (
                          <button
                            key={orb.id}
                            type="button"
                            onClick={() => selectPortalTheme(orb.id)}
                            title={orb.title}
                            aria-label={`Switch theme to ${orb.title}`}
                            className={`rounded-full transition-all duration-200 cursor-pointer flex items-center gap-1 ${
                              active ? 'px-1.5 py-0.5 bg-white/15 scale-105' : 'p-0.5 hover:scale-125 opacity-85 hover:opacity-100'
                            }`}
                          >
                            <span className={`w-2.5 h-2.5 rounded-full ${orb.dot}`} />
                            {active && (
                              <span className="text-[10px] font-medium text-white leading-none pr-0.5">
                                {orb.label}
                              </span>
                            )}
                          </button>
                        );
                      })}
                      <span className="w-px h-3 bg-white/15" />
                      <button
                        type="button"
                        data-testid="aura-spotlight-btn"
                        onClick={() => setIsSpotlightOpen(true)}
                        className="text-[10.5px] font-medium text-slate-200 hover:text-white cursor-pointer flex items-center gap-1 transition"
                        title="Open Instant Portal Spotlight (Ctrl+K)"
                      >
                        <IconSearch className="w-3 h-3" />
                        <span>Ctrl+K</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* ZERO-CLUTTER SLASH COMMAND POPOVER (APPEARS ONLY WHEN TYPING "/") */}
                {input.trimStart().startsWith('/') && (
                  <div className="w-full max-w-xl">
                    <SlashCommandPopover
                      query={input}
                      onPrefill={(q) => {
                        handleInputChange(q);
                        homeInputRef.current?.focus();
                      }}
                      onRun={(q) => void sendQuery(q, true)}
                    />
                  </div>
                )}

                {/* 4. EXPANDABLE BENTO LAUNCHER DRAWER (ON DEMAND SO FIRST SCREEN STAYS AIRY & CENTRIC) */}
                {showAllHubModules && (
                  <div className="w-full max-w-4xl pt-2 space-y-3 text-left animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
                      <button
                        type="button"
                        onClick={() => setCurrentWindow('timetable')}
                        className="glossy-tile p-3 sm:p-3.5 rounded-2xl border border-white/15 hover:border-pink-400/55 text-left flex flex-col justify-between min-h-[92px] cursor-pointer group hover:-translate-y-0.5 transition"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-lg">⏰</span>
                          <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-white/10 text-slate-200">LIVE</span>
                        </div>
                        <div className="mt-2">
                          <h3 className="text-xs sm:text-sm font-bold text-white">Time Table</h3>
                          <p className="text-[10px] text-slate-300 truncate">{academicPulse.headline}</p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setCurrentWindow('papers')}
                        className="glossy-tile p-3 sm:p-3.5 rounded-2xl border border-white/15 hover:border-sky-400/55 text-left flex flex-col justify-between min-h-[92px] cursor-pointer group hover:-translate-y-0.5 transition"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-lg">📄</span>
                          <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-200">+ END-TERM</span>
                        </div>
                        <div className="mt-2">
                          <h3 className="text-xs sm:text-sm font-bold text-white">Papers &amp; PYQs</h3>
                          <p className="text-[10px] text-slate-300 truncate">MT-1, MT-2 &amp; Last-Year PDFs</p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setCurrentWindow('bunk_sgpa')}
                        className="glossy-tile p-3 sm:p-3.5 rounded-2xl border border-white/15 hover:border-rose-400/55 text-left flex flex-col justify-between min-h-[92px] cursor-pointer group hover:-translate-y-0.5 transition"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-lg">🛡️</span>
                          <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-rose-500/25 text-rose-100">75% RULE</span>
                        </div>
                        <div className="mt-2">
                          <h3 className="text-xs sm:text-sm font-bold text-white">Bunk Master Pro</h3>
                          <p className="text-[10px] text-slate-300 truncate">What-If &amp; target calc</p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setCurrentWindow('faculty')}
                        className="glossy-tile p-3 sm:p-3.5 rounded-2xl border border-white/15 hover:border-pink-400/55 text-left flex flex-col justify-between min-h-[92px] cursor-pointer group hover:-translate-y-0.5 transition"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-lg">👩‍🏫</span>
                          <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-pink-500/20 text-pink-200">BIOS</span>
                        </div>
                        <div className="mt-2">
                          <h3 className="text-xs sm:text-sm font-bold text-white">Faculty Dossiers</h3>
                          <p className="text-[10px] text-slate-300 truncate">Vibes &amp; survival tips</p>
                        </div>
                      </button>

                      <div
                        role="button"
                        tabIndex={0}
                        onClick={() => setCurrentWindow('playlists')}
                        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setCurrentWindow('playlists'); }}
                        className="glossy-tile p-3 sm:p-3.5 rounded-2xl border border-white/15 hover:border-rose-400/60 text-left flex flex-col justify-between min-h-[92px] cursor-pointer group hover:-translate-y-0.5 transition"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-lg">🎵</span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              void playAnthemMix(true);
                            }}
                            className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-rose-500 hover:bg-rose-400 text-white cursor-pointer"
                          >
                            {isTrackPlaying ? '🔀 MIX' : '▶ MIX'}
                          </button>
                        </div>
                        <div className="mt-2">
                          <h3 className="text-xs sm:text-sm font-bold text-white">Mood Playlists</h3>
                          <p className="text-[10px] text-slate-300 truncate">Full songs on website</p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setCurrentWindow('assignments')}
                        className="glossy-tile p-3 sm:p-3.5 rounded-2xl border border-white/15 hover:border-emerald-400/55 text-left flex flex-col justify-between min-h-[92px] cursor-pointer group hover:-translate-y-0.5 transition"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-lg">📝</span>
                          <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-200">TRACKER</span>
                        </div>
                        <div className="mt-2">
                          <h3 className="text-xs sm:text-sm font-bold text-white">Assignment Tracker</h3>
                          <p className="text-[10px] text-slate-300 truncate">Solved labs &amp; deadlines</p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setCurrentWindow('card_studio')}
                        className="glossy-tile p-3 sm:p-3.5 rounded-2xl border border-white/15 hover:border-pink-400/55 text-left flex flex-col justify-between min-h-[92px] cursor-pointer group hover:-translate-y-0.5 transition"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-lg">🎴</span>
                          <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-pink-600 text-white">PRO 3D</span>
                        </div>
                        <div className="mt-2">
                          <h3 className="text-xs sm:text-sm font-bold text-white">Mera ikA Card</h3>
                          <p className="text-[10px] text-slate-300 truncate">Personalized 3D soul card</p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (!isNuisanceUnlocked) {
                            setCurrentWindow('chat');
                            sendQuery('Ye website kya hai? 🤔', false);
                          } else {
                            setCurrentWindow('nuisance_cert');
                          }
                        }}
                        className="glossy-tile p-3 sm:p-3.5 rounded-2xl border border-white/15 hover:border-amber-400/55 text-left flex flex-col justify-between min-h-[92px] cursor-pointer group hover:-translate-y-0.5 transition"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-lg">{isNuisanceUnlocked ? '📜' : '🔒'}</span>
                          <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-white/10 text-amber-200">
                            {isNuisanceUnlocked ? 'READY ✨' : 'LOCKED'}
                          </span>
                        </div>
                        <div className="mt-2">
                          <h3 className="text-xs sm:text-sm font-bold text-white">Nuisance Degree</h3>
                          <p className="text-[10px] text-slate-300 truncate">
                            {isNuisanceUnlocked ? 'Edit Roll/Adm & download' : 'Tap to unlock in AI Chat!'}
                          </p>
                        </div>
                      </button>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                      <button type="button" onClick={() => setCurrentWindow('whatsapp')} className="glossy-tile px-3 py-2 rounded-xl border border-white/12 flex items-center justify-between text-[11px] font-medium text-emerald-200 hover:text-white cursor-pointer transition">
                        <span className="flex items-center gap-1.5 truncate"><span>💬</span> WhatsApp</span>
                        <span className="text-[9px] font-mono text-emerald-300">COPY ↗</span>
                      </button>
                      <button type="button" onClick={() => setCurrentWindow('canteen')} className="glossy-tile px-3 py-2 rounded-xl border border-white/12 flex items-center justify-between text-[11px] font-medium text-slate-200 hover:text-white cursor-pointer transition">
                        <span className="flex items-center gap-1.5 truncate"><span>🍔</span> Canteen</span>
                        <span className="text-[9px] font-mono text-pink-300">RATES ↗</span>
                      </button>
                      <button type="button" onClick={() => setCurrentWindow('placement')} className="glossy-tile px-3 py-2 rounded-xl border border-white/12 flex items-center justify-between text-[11px] font-medium text-slate-200 hover:text-white cursor-pointer transition">
                        <span className="flex items-center gap-1.5 truncate"><span>🎯</span> Placements</span>
                        <span className="text-[9px] font-mono text-sky-300">STATS ↗</span>
                      </button>
                      <button type="button" onClick={() => setCurrentWindow('marketplace')} className="glossy-tile px-3 py-2 rounded-xl border border-white/12 flex items-center justify-between text-[11px] font-medium text-slate-200 hover:text-white cursor-pointer transition">
                        <span className="flex items-center gap-1.5 truncate"><span>🛒</span> Market</span>
                        <span className="text-[9px] font-mono text-emerald-300">P2P ↗</span>
                      </button>
                      <button type="button" data-testid="overview-cabin-btn" onClick={() => setCurrentWindow('cabin')} className="glossy-tile px-3 py-2 rounded-xl border border-white/12 flex items-center justify-between text-[11px] font-medium text-slate-200 hover:text-white cursor-pointer transition">
                        <span className="flex items-center gap-1.5 truncate"><span>🧭</span> Cabins</span>
                        <span className="text-[9px] font-mono text-emerald-300">5-BLK ↗</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* 5. CLEAN COLLAPSIBLE SHARED & UPLOADED FILES DRAWER */}
                {(() => {
                  const customRecentCount = visibleAllUploads.filter((u) => !u.id.startsWith('up-seed-')).length;
                  const latestCustom = visibleAllUploads.find((u) => !u.id.startsWith('up-seed-'));
                  const latestShareable = latestCustom || visibleAllUploads[0];
                  const bossWaUrls = latestShareable ? buildBossWhatsAppUrls(latestShareable) : null;
                  const showInstallCard =
                    !isStandaloneApp &&
                    !installBannerDismissed &&
                    currentWindow === 'home' &&
                    !showHomeFilesDropdown &&
                    !inAppViewerDoc &&
                    !isUploadModalOpen &&
                    !isRequestBoxModalOpen &&
                    !showAgrimaPixelReveal &&
                    !showWebsiteShowcaseAd &&
                    !showWebsiteAudioPrompt &&
                    !isLoading &&
                    !streamingText &&
                    !input.trim();
                  if (visibleAllUploads.length === 0 && !(isBoss && showAllHubModules) && !showInstallCard) {
                    return null;
                  }
                  return (
                    <div data-testid="shared-files-section" className="w-full max-w-4xl flex flex-col items-center space-y-2.5">
                      {(visibleAllUploads.length > 0 || (isBoss && showAllHubModules)) && (
                        <div className="flex flex-wrap items-center justify-center gap-2">
                          <button
                            type="button"
                            data-testid="shared-files-toggle"
                            aria-expanded={showHomeFilesDropdown}
                            onClick={() => {
                              const nextOpen = !showHomeFilesDropdown;
                              if (nextOpen) {
                                setShowHomeFilesDropdown(true);
                              } else {
                                closeHomeFilesDropdown();
                              }
                              trackLiveActivity('Shared Files Drawer', nextOpen ? 'Opened Shared Files folders' : 'Closed Shared Files', 'home');
                              if (nextOpen) {
                                void syncUploadsFromServer(true);
                                if (typeof window !== 'undefined') {
                                  window.setTimeout(() => {
                                    const sectionEl = document.querySelector('[data-testid="shared-files-section"]') as HTMLElement | null;
                                    const dropdownEl = document.querySelector('[data-testid="shared-files-dropdown"]') as HTMLElement | null;
                                    const toggleEl = document.querySelector('[data-testid="shared-files-toggle"]') as HTMLElement | null;
                                    const target = dropdownEl || sectionEl;
                                    if (!target) return;
                                    let scroller: HTMLElement | null = target.parentElement;
                                    while (scroller && scroller !== document.documentElement) {
                                      const st = window.getComputedStyle(scroller);
                                      if (
                                        (st.overflowY === 'auto' || st.overflowY === 'scroll') &&
                                        scroller.scrollHeight > scroller.clientHeight + 4
                                      ) {
                                        break;
                                      }
                                      scroller = scroller.parentElement;
                                    }
                                    const ddRect = target.getBoundingClientRect();
                                    const tRect = (toggleEl || target).getBoundingClientRect();
                                    const viewH =
                                      scroller && scroller !== document.documentElement ? scroller.clientHeight : window.innerHeight;
                                    const desiredTop = Math.round(viewH * 0.28);
                                    const rawDelta = Math.max(120, Math.round(ddRect.top - desiredTop));
                                    const maxSafeDelta = Math.max(0, Math.round(tRect.top - 72));
                                    const delta =
                                      ddRect.bottom > viewH - 24 || ddRect.top > viewH * 0.45
                                        ? Math.min(rawDelta, maxSafeDelta || rawDelta)
                                        : Math.min(96, maxSafeDelta);
                                    if (delta > 16) {
                                      if (scroller && scroller !== document.documentElement) {
                                        scroller.scrollBy({ top: delta, behavior: 'smooth' });
                                      } else {
                                        window.scrollBy({ top: delta, behavior: 'smooth' });
                                      }
                                    }
                                  }, 90);
                                }
                              }
                            }}
                            className="px-3.5 py-1.5 rounded-full bg-[#090E1C]/68 hover:bg-[#0E1529]/85 backdrop-blur-md border border-white/15 hover:border-emerald-300/40 text-[11.5px] font-medium text-white/90 hover:text-white transition cursor-pointer inline-flex items-center justify-center gap-2 shadow-[0_6px_18px_rgba(0,0,0,0.3)]"
                          >
                            <IconFolder className="w-3.5 h-3.5 text-emerald-300/90" />
                            <span>Shared Files ({visibleAllUploads.length})</span>
                            {customRecentCount > 0 && latestCustom && (
                              <span className="px-1.5 py-0.5 rounded-full bg-emerald-500/15 text-[10px] font-medium text-emerald-200 truncate max-w-[110px]">
                                New
                              </span>
                            )}
                            <span className="text-[10px] text-slate-400">{showHomeFilesDropdown ? '▾' : '▸'}</span>
                          </button>
                          {isBoss && latestShareable && bossWaUrls && (
                            <>
                              <a
                                href={bossWaUrls.fullNoticeUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                data-testid="overview-boss-whatsapp-btn"
                                title={`Direct File Full Notice WhatsApp link for "${latestShareable.title}"`}
                                className="px-3.5 py-1.5 rounded-full bg-emerald-500/25 hover:bg-emerald-500 text-emerald-100 hover:text-black border border-emerald-400/55 backdrop-blur-md text-xs font-bold transition cursor-pointer inline-flex items-center gap-1.5 shadow-[0_0_16px_rgba(16,185,129,0.28)]"
                              >
                                <span>📲</span>
                                <span>Full Notice</span>
                              </a>
                              <a
                                href={bossWaUrls.hookTeaserUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                data-testid="overview-boss-whatsapp-hook-btn"
                                onClick={(e) => {
                                  e.currentTarget.href = buildRandomBossPromoHookUrl(latestShareable);
                                }}
                                title="Random stylized website promo hook + latest upload teaser (opens Overview)"
                                className="px-3.5 py-1.5 rounded-full bg-amber-500/20 hover:bg-amber-400 text-amber-100 hover:text-black border border-amber-400/50 backdrop-blur-md text-xs font-bold transition cursor-pointer inline-flex items-center gap-1.5 shadow-[0_0_16px_rgba(245,158,11,0.22)]"
                              >
                                <span>🪝</span>
                                <span>Hook / Teaser Only</span>
                              </a>
                            </>
                          )}
                        </div>
                      )}

                      {showHomeFilesDropdown && (
                        <div data-testid="shared-files-dropdown" className="w-full text-left animate-in fade-in slide-in-from-top-2 duration-200 scroll-mt-16">
                          <TileAttachments
                            tileId="home"
                            tileName="All Uploaded Notes, Assignments & Shared Files"
                            uploads={tileUploads}
                            isBoss={isBoss}
                            userSection={currentUser?.section}
                            includeAllPortalTiles
                            highlightedUploadId={highlightedUploadId}
                            onDelete={isBoss ? handleDeleteUpload : undefined}
                            onOpenUploadModal={isBoss ? handleOpenUploadModal : undefined}
                          />
                        </div>
                      )}

                      {/* INTERACTIVE ANIMATED PWA APP DOWNLOAD CAMPAIGN (IDLE OVERVIEW ONLY — NEVER DURING WORK) */}
                      {showInstallCard && (
                        <AppDownloadCampaign
                          hasNativePrompt={Boolean(deferredInstallPrompt)}
                          isIosDevice={isIosDevice}
                          showHelpSheet={showInstallHelpSheet}
                          onCloseHelpSheet={closeInstallHelpSheet}
                          onInstallClick={() => void handleInstallAppClick()}
                          onSnooze24h={() => {
                            setInstallBannerDismissed(true);
                            setShowInstallHelpSheet(false);
                            try {
                              localStorage.setItem(
                                'ika_install_snooze_until_v2',
                                String(Date.now() + 24 * 60 * 60 * 1000)
                              );
                              localStorage.removeItem('ika_install_banner_dismissed_v1');
                            } catch {}
                          }}
                        />
                      )}
                    </div>
                  );
                })()}
              </div>
            </div>
          )}
            
          
          {/* VIEW: SHINIGAMI EYES ADMIN CONSOLE (BOSS ikA 1402 EXCLUSIVE) */}
          {currentWindow === 'shinigami' && isBoss && (
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 flex justify-center w-full">
              <div className="w-full max-w-4xl space-y-5 animate-in fade-in duration-200 pb-12">
                <ViewHeader
                  title="Shinigami Matrix"
                  subtitle="Admin Telemetry • Broadcasts • Access Control"
                  onBack={handleStepBackOrHome}
                />
                <div className="glossy-accent-sheen p-5 sm:p-6 rounded-2xl border border-red-500/35 space-y-6">
                  <div className="flex items-center justify-between flex-wrap gap-3 border-b border-red-500/20 pb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-red-600/20 border border-red-500/40 flex items-center justify-center text-xl">👁️</div>
                      <div>
                        <h3 className="text-base sm:text-lg font-bold text-white">Supreme Boss ikA Controls</h3>
                        <p className="text-xs text-red-300/90">Keystroke &amp; Suggestion Radar • 28s Puppet Hijack • Broadcast • Access Bans</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={handleToggleStealthCloak}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${stealthCloak ? 'bg-purple-600/30 border-purple-400 text-purple-200' : 'bg-white/5 border-white/15 text-gray-400'}`}
                      >
                        👻 {stealthCloak ? 'Stealth Cloak: ON' : 'Stealth Cloak: OFF'}
                      </button>
                      <button
                        onClick={() => handleTogglePuppetMode('ALL')}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${puppetTargets['ALL'] ? 'bg-amber-600 text-white border-amber-400 animate-pulse' : 'bg-white/5 border-white/15 text-gray-300'}`}
                      >
                        🎭 {puppetTargets['ALL'] ? 'Puppet Hijack ALL (28s): ON' : 'Puppet Hijack ALL (28s)'}
                      </button>
                      <button
                        onClick={() => handleToggleEvaporateCurse('ALL')}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                          evaporateTargets['ALL'] ? 'bg-rose-600 text-white border-rose-300 animate-pulse' : 'bg-white/5 border-white/15 text-gray-300'
                        }`}
                      >
                        🌫️ {evaporateTargets['ALL'] ? 'Evaporate ALL: ON' : 'Evaporate Tiles ALL'}
                      </button>
                      <button
                        onClick={() => handleToggleGaslight500('ALL')}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                          gaslightTargets['ALL']
                            ? 'bg-orange-600 text-white border-orange-300 animate-pulse shadow-[0_0_16px_rgba(234,88,12,0.7)]'
                            : 'bg-orange-600/25 hover:bg-orange-600 text-orange-200 hover:text-white border-orange-500/40'
                        }`}
                      >
                        🚨 {gaslightTargets['ALL'] ? 'Panic 500 ALL: ON' : 'Panic 500 ALL'}
                      </button>
                      <button
                        onClick={handleToggleRealmFreeze}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${isRealmFrozenByBoss ? 'bg-cyan-600 text-white animate-pulse' : 'bg-white/10 text-gray-200 border border-white/15'}`}
                      >
                        ❄️ {isRealmFrozenByBoss ? 'Unfreeze Realm' : 'Freeze All Screens'}
                      </button>
                      <button
                        type="button"
                        data-testid="boss-agrima-heart-btn"
                        onClick={() => void handleToggleAgrimaHeart()}
                        title="Toggle heart (dil) animation stage inside Agrima's celestial reveal"
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                          agrimaHeartEnabled
                            ? 'bg-pink-600/35 hover:bg-pink-600 text-pink-100 border-pink-400/60 shadow-[0_0_14px_rgba(244,114,182,0.45)]'
                            : 'bg-slate-900/80 hover:bg-slate-800 text-slate-300 border-slate-600/60'
                        }`}
                      >
                        {agrimaHeartEnabled ? '💖 Agrima Dil: ON' : '🤍 Agrima Dil: OFF'}
                      </button>
                      <button
                        onClick={handleToggleBlockAllAtOnce}
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider transition cursor-pointer shadow-lg ${blockAllAtOnce ? 'bg-red-600 text-white animate-bounce border-2 border-white' : 'bg-red-950/60 hover:bg-red-600 text-red-200 border border-red-500/50'}`}
                      >
                        💀 {blockAllAtOnce ? 'MASS BLOCK ACTIVE (UNBLOCK ALL)' : 'Block All At Once'}
                      </button>
                    </div>
                  </div>

                  {/* GLOBAL HORROR STINGER BAR */}
                  <div className="p-4 rounded-2xl bg-black/70 border border-red-500/30 space-y-2.5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="text-xs font-bold text-red-300 flex items-center gap-2">
                        <span>👹</span> Global Horror Stingers (Fires on All Connected Screens + Preview on Yours):
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button onClick={() => handleTriggerAudioStinger('ALL', 'ryuk_laugh', true)} className="px-3 py-1.5 rounded-xl bg-red-600/25 hover:bg-red-600 text-red-200 hover:text-white border border-red-500/40 text-xs font-bold cursor-pointer">
                          👹 21s Ryuk Laugh + Letter Strike (All)
                        </button>
                        <button onClick={() => handleTriggerAudioStinger('ALL', 'bell', true)} className="px-3 py-1.5 rounded-xl bg-purple-600/25 hover:bg-purple-600 text-purple-200 hover:text-white border border-purple-500/40 text-xs font-bold cursor-pointer">
                          🔔 11s Death Bell Judgment (All)
                        </button>
                        <button onClick={() => handleTriggerAudioStinger('ALL', 'thunder', true)} className="px-3 py-1.5 rounded-xl bg-amber-600/25 hover:bg-amber-600 text-amber-200 hover:text-white border border-amber-500/40 text-xs font-bold cursor-pointer">
                          ⚡ 20s Lightning + Flying Letters (All)
                        </button>
                        <button onClick={() => handleForceStudentCommand('ALL', 'boss_intro')} className="px-3 py-1.5 rounded-xl bg-blue-600/25 hover:bg-blue-600 text-blue-200 hover:text-white border border-blue-500/40 text-xs font-bold cursor-pointer">
                          🎬 30s Intro (All)
                        </button>
                      </div>
                    </div>
                    {shinigamiActionStatus && (
                      <div role="status" aria-live="polite" className="text-[11px] font-mono text-emerald-300 bg-emerald-950/40 border border-emerald-500/35 rounded-lg px-3 py-1.5">
                        {shinigamiActionStatus}
                      </div>
                    )}
                  </div>

                  {/* BOSS REMOTE DJ CONSOLE — PLAY ANY SONG ON ANYONE'S / ALL PORTALS */}
                  <div className="p-4 rounded-2xl bg-gradient-to-br from-fuchsia-950/35 via-black/80 to-indigo-950/35 border border-fuchsia-500/35 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-xs font-bold text-fuchsia-300 flex items-center gap-2">
                        <span>🎛️</span> Boss Remote DJ — Play Any Song on Anyone&apos;s Portal
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                        <span className="px-2.5 py-1 rounded-full bg-fuchsia-500/20 border border-fuchsia-400/40 text-fuchsia-200 font-mono font-bold">
                          Target: {bossDjTarget.label}
                        </span>
                        {bossDjTarget.adm !== 'ALL' && (
                          <button
                            type="button"
                            onClick={() => setBossDjTarget({ adm: 'ALL', label: '🌐 All Online Portals' })}
                            className="px-2 py-0.5 rounded-full bg-white/10 hover:bg-white/20 text-gray-200 text-[10px] font-mono cursor-pointer"
                          >
                            Reset: All
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2">
                      <select
                        aria-label="Remote DJ Target"
                        value={
                          bossDjTarget.adm === 'ALL'
                            ? 'ALL'
                            : bossDjTarget.deviceId
                            ? `${bossDjTarget.adm}::${bossDjTarget.deviceId}`
                            : bossDjTarget.adm
                        }
                        onChange={(e) => {
                          const val = e.target.value;
                          if (val === 'ALL') {
                            setBossDjTarget({ adm: 'ALL', label: '🌐 All Online Portals' });
                            return;
                          }
                          if (val.includes('::')) {
                            const [adm, devId] = val.split('::');
                            const match = activeStudentsRoster.find(
                              (s) => s.admissionNo === adm && (s.deviceId || '') === devId
                            );
                            setBossDjTarget({
                              adm,
                              deviceId: devId,
                              label: match
                                ? `${match.name} • Device ${match.deviceNumber || 1}${match.deviceLabel ? ` (${match.deviceLabel})` : ''}`
                                : `${adm} (${devId})`,
                            });
                          } else {
                            const match = activeStudentsRoster.find((s) => s.admissionNo === val);
                            setBossDjTarget({
                              adm: val,
                              label: match ? `${match.name} (All Devices)` : val,
                            });
                          }
                        }}
                        className="bg-black/70 border border-fuchsia-400/35 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-fuchsia-300 sm:max-w-[230px]"
                      >
                        <option value="ALL">🌐 All Online Portals</option>
                        {activeStudentsRoster
                          .filter((s) => s.admissionNo !== 'BOSS_IKA_1402')
                          .map((s, idx) => (
                            <option
                              key={s.presenceKey || `${s.admissionNo}-${s.deviceId || idx}`}
                              value={s.deviceId ? `${s.admissionNo}::${s.deviceId}` : s.admissionNo}
                            >
                              {s.isOnline ? '🟢 ' : '⚪ '}
                              {s.name} • Dev {s.deviceNumber || 1}/{s.totalDevices || 1} ({s.deviceLabel || 'Browser'})
                            </option>
                          ))}
                      </select>

                      <input
                        id="boss-dj-song-input"
                        data-testid="boss-dj-song-input"
                        type="text"
                        value={bossDjQuery}
                        onChange={(e) => setBossDjQuery(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            void handleBossRemotePlaySong({ query: bossDjQuery });
                          }
                        }}
                        placeholder="Type any song (e.g. Lollipop Lagelu, Tum Hi Ho, Starboy)..."
                        className="flex-1 bg-black/70 border border-white/15 focus:border-fuchsia-400 rounded-xl px-3.5 py-2 text-xs text-white outline-none"
                      />

                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => void handleSearchBossDjSongs(bossDjQuery)}
                          disabled={isBossDjSearching || !bossDjQuery.trim()}
                          className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-50 text-xs font-bold text-white cursor-pointer"
                        >
                          {isBossDjSearching ? '🔎 ...' : '🔎 Find'}
                        </button>
                        <button
                          type="button"
                          data-testid="boss-dj-play-btn"
                          onClick={() => void handleBossRemotePlaySong({ query: bossDjQuery })}
                          disabled={isBossDjSending || !bossDjQuery.trim()}
                          className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-fuchsia-600 to-purple-600 hover:from-fuchsia-500 hover:to-purple-500 disabled:opacity-50 text-xs font-bold text-white shadow cursor-pointer"
                        >
                          {isBossDjSending ? 'Sending...' : '▶️ Play on Target'}
                        </button>
                        <button
                          type="button"
                          data-testid="boss-dj-stop-btn"
                          onClick={() => void handleBossRemotePlaySong({ stopPlayback: true })}
                          disabled={isBossDjSending}
                          className="px-3 py-2 rounded-xl bg-zinc-800 hover:bg-red-600/80 text-xs font-bold text-gray-200 hover:text-white border border-white/10 cursor-pointer"
                        >
                          ⏹️ Stop
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono">
                      <span className="text-gray-400">Quick Drop:</span>
                      {['Lollipop Lagelu', 'Tum Hi Ho', 'Kesariya', 'Starboy', 'Pal Pal Dil Ke Paas'].map((quickTrack) => (
                        <button
                          key={quickTrack}
                          type="button"
                          onClick={() => {
                            setBossDjQuery(quickTrack);
                            void handleBossRemotePlaySong({ query: quickTrack });
                          }}
                          className="px-2.5 py-1 rounded-full bg-fuchsia-500/15 hover:bg-fuchsia-500/35 border border-fuchsia-400/30 text-fuchsia-200 cursor-pointer transition"
                        >
                          🎵 {quickTrack}
                        </button>
                      ))}
                    </div>

                    {bossDjResults.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                        {bossDjResults.map((track) => (
                          <div
                            key={track.id}
                            className="p-2.5 rounded-xl bg-black/60 border border-fuchsia-400/25 flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-white truncate">{track.title}</div>
                              <div className="text-[10px] font-mono text-fuchsia-200/80 truncate">
                                {track.artist} {track.sourceProvider ? `• ${track.sourceProvider}` : ''}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => void handleBossRemotePlaySong({ song: track })}
                              disabled={isBossDjSending}
                              className="px-2.5 py-1.5 rounded-lg bg-fuchsia-600 hover:bg-fuchsia-500 text-white text-[10px] font-bold shrink-0 cursor-pointer"
                            >
                              ▶️ Play
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* PUPPET MASTER AI INTERCEPTION QUEUE (WITH LIVE TICKING COUNTDOWN TIMER) */}
                  {pendingIntercepts.length > 0 && (
                    <div className="p-5 rounded-2xl bg-amber-950/30 border-2 border-amber-500 shadow-[0_0_30px_rgba(245,158,11,0.3)] space-y-3 animate-in zoom-in-95">
                      <h4 className="text-xs font-black uppercase tracking-widest text-amber-400 flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping" />
                        🎭 Puppet Master AI Interception — Student Waiting for Your Hijacked Reply!
                      </h4>
                      {pendingIntercepts.map((pi) => {
                        const elapsedSec =
                          clientNowMs > 0 ? Math.max(0, Math.floor((clientNowMs - pi.timestamp) / 1000)) : 0;
                        const remainingSec = Math.max(0, 28 - elapsedSec);
                        const pctLeft = Math.min(100, Math.max(0, (remainingSec / 28) * 100));

                        return (
                          <div key={pi.id} className="p-4 rounded-xl bg-black/80 border border-amber-500/40 space-y-2.5">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-bold text-white">
                                👤 {pi.studentName} ({pi.studentAdmissionNo})
                              </span>
                              <span
                                className={`px-2.5 py-0.5 rounded-full font-mono text-xs font-black ${
                                  remainingSec <= 8
                                    ? 'bg-red-600 text-white animate-bounce'
                                    : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                                }`}
                              >
                                ⏳ {remainingSec}s left to hijack
                              </span>
                            </div>

                            {/* Live Shrinking Countdown Bar */}
                            <div className="w-full h-1.5 rounded-full bg-zinc-900 overflow-hidden border border-white/10">
                              <div
                                className={`h-full transition-all duration-1000 ${
                                  remainingSec <= 8 ? 'bg-red-500' : 'bg-amber-400'
                                }`}
                                style={{ width: `${pctLeft}%` }}
                              />
                            </div>

                            <div className="text-xs text-amber-200 bg-amber-500/10 p-2.5 rounded-lg border border-amber-500/20">
                              Asked: <strong>&ldquo;{pi.query}&rdquo;</strong>
                            </div>
                            <div className="flex gap-2">
                              <input
                                type="text"
                                value={puppetReplyInputs[pi.id] || ''}
                                onChange={(e) =>
                                  setPuppetReplyInputs((prev) => ({ ...prev, [pi.id]: e.target.value }))
                                }
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault();
                                    handleSubmitPuppetReply(pi.id);
                                  }
                                }}
                                placeholder={`Type custom Oracle reply before ${remainingSec}s runs out...`}
                                className="flex-1 bg-white/5 border border-amber-500/40 rounded-xl px-3.5 py-2 text-xs text-white outline-none focus:border-amber-400"
                              />
                              <button
                                onClick={() => handleSubmitPuppetReply(pi.id)}
                                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-black uppercase cursor-pointer"
                              >
                                Hijack &amp; Send ({remainingSec}s) ⚡
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* 1. LIVE STUDENT PRESENCE RADAR + DEVICE 1/2 + FEATURE + EXACT ACTION + ACTIVITY TRAIL */}
                  <div className="p-3 sm:p-5 rounded-2xl bg-black/70 border border-white/10 space-y-3">
                    {(() => {
                      const admCounts: Record<string, number> = {};
                      activeStudentsRoster.forEach((s) => {
                        if (s.admissionNo === 'BOSS_IKA_1402') return;
                        admCounts[s.admissionNo] = (admCounts[s.admissionNo] || 0) + 1;
                      });
                      const uniqueStudentCount = Object.keys(admCounts).length;
                      const multiDeviceCardsCount = activeStudentsRoster.filter(
                        (s) => s.admissionNo !== 'BOSS_IKA_1402' && ((s.totalDevices || 1) >= 2 || (admCounts[s.admissionNo] || 0) >= 2)
                      ).length;
                      const activeTileCounts = activeStudentsRoster.reduce<Record<string, number>>((acc, st) => {
                        const key = st.currentWindow || 'home';
                        acc[key] = (acc[key] || 0) + 1;
                        return acc;
                      }, {});
                      const tileKeys = Object.keys(activeTileCounts).sort((a, b) => activeTileCounts[b] - activeTileCounts[a]);

                      const filteredRadar = activeStudentsRoster.filter((st) => {
                        if (radarTileFilter === 'all') return true;
                        if (radarTileFilter === 'online') return st.isOnline;
                        if (radarTileFilter === 'music') return Boolean(st.playingSong);
                        if (radarTileFilter === 'multi') {
                          return (st.totalDevices || 1) >= 2 || (admCounts[st.admissionNo] || 0) >= 2;
                        }
                        return (st.currentWindow || 'home') === radarTileFilter;
                      });

                      return (
                        <>
                          <div className="flex items-center justify-between flex-wrap gap-2">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-2">
                              <span>📡</span> Live Presence &amp; Device Radar ({activeStudentsRoster.filter((s) => s.isOnline).length} Online • {activeStudentsRoster.length} Devices / {uniqueStudentCount} Students)
                            </h4>
                            <span className="text-[11px] text-gray-400">Device 1 &amp; 2 separate cards, Song, Typing &amp; 6-step trail!</span>
                          </div>
                          {activeStudentsRoster.length > 0 && (
                            <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono">
                              <button
                                type="button"
                                onClick={() => setRadarTileFilter('all')}
                                className={`px-2.5 py-1 rounded-full border cursor-pointer transition ${
                                  radarTileFilter === 'all'
                                    ? 'bg-emerald-500 text-black border-emerald-300 font-bold'
                                    : 'bg-white/5 text-gray-300 border-white/10 hover:bg-white/10'
                                }`}
                              >
                                All ({activeStudentsRoster.length})
                              </button>
                              <button
                                type="button"
                                onClick={() => setRadarTileFilter('online')}
                                className={`px-2.5 py-1 rounded-full border cursor-pointer transition ${
                                  radarTileFilter === 'online'
                                    ? 'bg-cyan-400 text-black border-cyan-200 font-bold'
                                    : 'bg-white/5 text-cyan-300 border-cyan-400/25 hover:bg-white/10'
                                }`}
                              >
                                🟢 Online ({activeStudentsRoster.filter((s) => s.isOnline).length})
                              </button>
                              <button
                                type="button"
                                onClick={() => setRadarTileFilter('multi')}
                                className={`px-2.5 py-1 rounded-full border cursor-pointer transition ${
                                  radarTileFilter === 'multi'
                                    ? 'bg-sky-400 text-black border-sky-200 font-bold'
                                    : 'bg-white/5 text-sky-300 border-sky-400/30 hover:bg-white/10'
                                }`}
                              >
                                📱💻 2 Devices ({multiDeviceCardsCount})
                              </button>
                              <button
                                type="button"
                                onClick={() => setRadarTileFilter('music')}
                                className={`px-2.5 py-1 rounded-full border cursor-pointer transition ${
                                  radarTileFilter === 'music'
                                    ? 'bg-fuchsia-400 text-black border-fuchsia-200 font-bold'
                                    : 'bg-white/5 text-fuchsia-300 border-fuchsia-400/30 hover:bg-white/10'
                                }`}
                              >
                                🎧 Listening ({activeStudentsRoster.filter((s) => Boolean(s.playingSong)).length})
                              </button>
                              {tileKeys.slice(0, 8).map((tk) => (
                                <button
                                  key={tk}
                                  type="button"
                                  onClick={() => setRadarTileFilter(tk)}
                                  className={`px-2.5 py-1 rounded-full border cursor-pointer transition ${
                                    radarTileFilter === tk
                                      ? 'bg-amber-400 text-black border-amber-200 font-bold'
                                      : 'bg-white/5 text-amber-200 border-white/10 hover:bg-white/10'
                                  }`}
                                >
                                  {formatRadarTileBadge(tk)} ({activeTileCounts[tk]})
                                </button>
                              ))}
                            </div>
                          )}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[65vh] sm:max-h-[36rem] overflow-y-auto pr-1">
                            {activeStudentsRoster.length === 0 ? (
                              <div className="col-span-full text-center py-4 text-xs text-gray-500 italic">Initializing Shinigami Radar...</div>
                            ) : filteredRadar.length === 0 ? (
                              <div className="col-span-full text-center py-4 text-xs text-gray-400 italic">
                                No students currently matching filter &ldquo;{radarTileFilter}&rdquo;.
                              </div>
                            ) : (
                              filteredRadar.map((st, idx) => {
                                const cardKey = st.presenceKey || `${st.admissionNo}::${st.deviceId || idx}`;
                                const isThisStudentBanned = bannedList.some((b) => b.target.toUpperCase().trim() === st.admissionNo.toUpperCase().trim());
                                const trailOpen = Boolean(expandedRadarTrailAdm[cardKey]);
                                const trailList = Array.isArray(st.recentTrail) ? [...st.recentTrail].reverse() : [];
                                const devNum = st.deviceNumber || 1;
                                const totDevs = Math.max(st.totalDevices || 1, admCounts[st.admissionNo] || 1, devNum);
                                const isDjTargeted =
                                  bossDjTarget.adm === st.admissionNo &&
                                  (!bossDjTarget.deviceId || bossDjTarget.deviceId === st.deviceId);
                                return (
                                  <div
                                    key={cardKey}
                                    data-testid={`radar-card-${cardKey}`}
                                    onClick={() => { setSelectedDirectTarget(st.admissionNo); setSelectedDirectName(st.name); }}
                                    className={`p-3 sm:p-4 rounded-2xl border transition cursor-pointer flex flex-col justify-between gap-2.5 ${
                                      isDjTargeted
                                        ? 'bg-fuchsia-950/35 border-fuchsia-400'
                                        : selectedDirectTarget === st.admissionNo
                                        ? 'bg-red-950/40 border-red-500'
                                        : st.isOnline
                                        ? 'bg-emerald-950/20 border-emerald-500/30 hover:border-emerald-400'
                                        : 'bg-white/[0.02] border-white/10 opacity-75'
                                    }`}
                                  >
                                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                                      <div className="flex items-start gap-2 min-w-0">
                                        <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 mt-1 ${st.isOnline ? 'bg-emerald-400 animate-ping' : 'bg-gray-500'}`} />
                                        <div className="min-w-0 flex-1">
                                          <div className="text-[13px] sm:text-xs font-bold text-white leading-snug break-words">
                                            {st.name || st.admissionNo || 'Unknown Student'}
                                          </div>
                                          <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                                            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/10 text-gray-300">
                                              {st.admissionNo}
                                            </span>
                                            {st.group && (
                                              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/5 text-gray-400">
                                                {st.group}
                                              </span>
                                            )}
                                            {st.admissionNo !== 'BOSS_IKA_1402' && (
                                              <span
                                                className={`text-[10px] font-mono px-1.5 py-0.5 rounded font-bold border ${
                                                  totDevs >= 2
                                                    ? devNum === 1
                                                      ? 'bg-sky-500/20 border-sky-400/45 text-sky-200'
                                                      : 'bg-violet-500/20 border-violet-400/45 text-violet-200'
                                                    : 'bg-white/10 border-white/15 text-gray-200'
                                                }`}
                                              >
                                                {devNum === 2 ? '💻' : '📱'} Device {devNum}/{totDevs}
                                                {st.deviceLabel ? ` • ${st.deviceLabel}` : ''}
                                              </span>
                                            )}
                                          </div>
                                        </div>
                                      </div>
                                      <div className="flex flex-wrap sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-1.5 sm:gap-0.5 shrink-0 pl-4 sm:pl-0">
                                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-400/35 text-cyan-200 font-bold">
                                          {formatRadarTileBadge(st.currentWindow)}
                                        </span>
                                        <span className="text-[9px] font-mono text-gray-400">
                                          {formatRadarRelativeAge(st.lastSeen)}
                                          {st.sessionActionsCount ? ` • ${st.sessionActionsCount} actions` : ''}
                                        </span>
                                      </div>
                                    </div>

                                    <div className="p-2.5 rounded-xl bg-black/65 border border-white/10 text-[11px] font-mono space-y-1.5">
                                      <div className="flex items-center justify-between gap-2 flex-wrap">
                                        <span className="text-amber-300">
                                          ⚙️ Feature:{' '}
                                          <span className="text-white font-bold">
                                            {st.currentFeature || `Viewing ${formatRadarTileBadge(st.currentWindow)}`}
                                          </span>
                                        </span>
                                      </div>
                                      <div className="text-sky-300 break-words leading-snug">
                                        🔍 What:{' '}
                                        <span className="text-white">
                                          {st.currentDetail || st.lastQuery || 'Active on Portal'}
                                        </span>
                                      </div>
                                      {st.playingSong && (
                                        <div className="px-2 py-1 rounded-lg bg-fuchsia-950/40 border border-fuchsia-400/30 text-fuchsia-200 break-words leading-snug flex items-center justify-between gap-2">
                                          <span className="min-w-0">
                                            🎧 Playing Music: <span className="text-white font-bold">{st.playingSong}</span>
                                          </span>
                                          <button
                                            type="button"
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              handleListenAlongStudentSong(st.playingSong || '');
                                            }}
                                            className="px-2 py-0.5 rounded bg-fuchsia-500/30 hover:bg-fuchsia-500 text-white text-[10px] font-bold shrink-0 cursor-pointer"
                                          >
                                            🎧 Listen
                                          </button>
                                        </div>
                                      )}
                                      <div className="text-emerald-400 break-words">
                                        ⌨️ Typing Live: <span className="text-white">{st.draftKeystrokes ? `“${st.draftKeystrokes}”` : <em className="text-gray-500">(Idle)</em>}</span>
                                      </div>
                                      <div className="text-purple-300 break-words">
                                        ✨ Suggestion Used: <span className="text-white font-semibold">{st.lastSuggestion ? `“${st.lastSuggestion}”` : <em className="text-gray-500">(None yet)</em>}</span>
                                      </div>
                                      <div className="text-gray-400 break-words">
                                        💬 Last Query: <span className="text-gray-200 italic">&ldquo;{st.lastQuery}&rdquo;</span>
                                      </div>
                                      {trailList.length > 0 && (
                                        <div className="pt-1 border-t border-white/10">
                                          <button
                                            type="button"
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              setExpandedRadarTrailAdm((prev) => ({
                                                ...prev,
                                                [cardKey]: !prev[cardKey],
                                              }));
                                            }}
                                            className="text-[10px] font-bold text-amber-300 hover:text-amber-200 cursor-pointer flex items-center gap-1"
                                          >
                                            <span>🕒 Recent Trail ({trailList.length} steps)</span>
                                            <span>{trailOpen ? '▴' : '▾'}</span>
                                          </button>
                                          {trailOpen && (
                                            <div className="mt-1.5 space-y-1 max-h-36 overflow-y-auto pr-1">
                                              {trailList.map((tr, ti) => (
                                                <div
                                                  key={`${tr.at}-${ti}`}
                                                  className="px-2 py-1 rounded-lg bg-white/[0.04] border border-white/10 text-[10px] text-gray-200 leading-snug"
                                                >
                                                  <span className="text-cyan-300 font-bold">{formatRadarTileBadge(tr.tile)}</span>
                                                  <span className="text-gray-500"> → </span>
                                                  <span className="text-amber-200 font-semibold">{tr.feature}</span>
                                                  {tr.what && (
                                                    <>
                                                      <span className="text-gray-500"> • </span>
                                                      <span className="text-white">{tr.what}</span>
                                                    </>
                                                  )}
                                                  <span className="text-gray-500 ml-1">({formatRadarRelativeAge(tr.at)})</span>
                                                </div>
                                              ))}
                                            </div>
                                          )}
                                        </div>
                                      )}
                                    </div>

                                    <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-white/10 text-[10px]">
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setBossDjTarget({
                                            adm: st.admissionNo,
                                            deviceId: st.deviceId,
                                            label: `${st.name} • Device ${devNum}/${totDevs}${st.deviceLabel ? ` (${st.deviceLabel})` : ''}`,
                                          });
                                          setShinigamiActionStatus(`🎛️ DJ target set: ${st.name} • Device ${devNum}/${totDevs} — type song above & click Play!`);
                                          document.getElementById('boss-dj-song-input')?.focus();
                                        }}
                                        className={`px-2 py-1 rounded font-bold cursor-pointer ${
                                          isDjTargeted
                                            ? 'bg-fuchsia-500 text-white'
                                            : 'bg-fuchsia-600/30 hover:bg-fuchsia-600 text-fuchsia-200 hover:text-white'
                                        }`}
                                      >
                                        🎵 DJ
                                      </button>
                                      <button
                                        type="button"
                                        onClick={(e) => { e.stopPropagation(); handleQuickBanToggle(st.admissionNo); }}
                                        className={`px-2 py-1 rounded font-bold cursor-pointer ${
                                          isThisStudentBanned ? 'bg-emerald-600 text-white' : 'bg-red-700/40 hover:bg-red-600 text-red-200'
                                        }`}
                                      >
                                        {isThisStudentBanned ? '✨ Revive ID' : '📓 Block ID'}
                                      </button>
                                      <button
                                        type="button"
                                        onClick={(e) => { e.stopPropagation(); handleTriggerHeartAttack(st.admissionNo, !!st.heartAttackRemaining); }}
                                        className={`px-2 py-1 rounded font-bold cursor-pointer ${st.heartAttackRemaining ? 'bg-red-600 text-white animate-pulse' : 'bg-red-600/25 hover:bg-red-600 text-red-200'}`}
                                      >
                                        💓 {st.heartAttackRemaining ? `${st.heartAttackRemaining}s` : '40s Heart'}
                                      </button>
                                      <button
                                        type="button"
                                        onClick={(e) => { e.stopPropagation(); handleTogglePuppetMode(st.admissionNo); }}
                                        className={`px-2 py-1 rounded font-bold cursor-pointer ${st.isPuppetTarget ? 'bg-amber-500 text-black' : 'bg-amber-500/20 hover:bg-amber-500 text-amber-200'}`}
                                      >
                                        🎭 {st.isPuppetTarget ? 'Puppet: ON' : 'Puppet AI'}
                                      </button>
                                      <button
                                        type="button"
                                        onClick={(e) => { e.stopPropagation(); handleToggleGaslight500(st.admissionNo); }}
                                        className={`px-2 py-1 rounded font-bold cursor-pointer ${st.isGaslighted ? 'bg-orange-600 text-white animate-pulse' : 'bg-orange-600/25 hover:bg-orange-600 text-orange-200'}`}
                                      >
                                        🚨 {st.isGaslighted ? 'Err 500: ON' : 'Err 500'}
                                      </button>
                                      <button
                                        type="button"
                                        onClick={(e) => { e.stopPropagation(); handleToggleEvaporateCurse(st.admissionNo); }}
                                        className={`px-2 py-1 rounded font-bold cursor-pointer ${st.isEvaporated ? 'bg-rose-600 text-white animate-pulse' : 'bg-rose-600/25 hover:bg-rose-600 text-rose-200'}`}
                                      >
                                        🌫️ {st.isEvaporated ? 'Evap: ON' : 'Evaporate'}
                                      </button>
                                      <button
                                        type="button"
                                        onClick={(e) => { e.stopPropagation(); handleTriggerAudioStinger(st.admissionNo, 'ryuk_laugh'); }}
                                        className="px-2 py-1 rounded bg-red-600/30 hover:bg-red-600 text-red-200 hover:text-white cursor-pointer"
                                      >
                                        👹 Ryuk
                                      </button>
                                      <button
                                        type="button"
                                        onClick={(e) => { e.stopPropagation(); handleTriggerAudioStinger(st.admissionNo, 'bell'); }}
                                        className="px-2 py-1 rounded bg-purple-600/30 hover:bg-purple-600 text-purple-200 hover:text-white cursor-pointer"
                                      >
                                        🔔 Bell
                                      </button>
                                      <button
                                        type="button"
                                        onClick={(e) => { e.stopPropagation(); handleTriggerAudioStinger(st.admissionNo, 'thunder'); }}
                                        className="px-2 py-1 rounded bg-amber-600/30 hover:bg-amber-600 text-amber-200 hover:text-white cursor-pointer"
                                      >
                                        ⚡ Storm
                                      </button>
                                      <button
                                        type="button"
                                        onClick={(e) => { e.stopPropagation(); handleToggleCursedSpoof(st.admissionNo, !!st.cursedSpoof); }}
                                        className={`px-2 py-1 rounded font-bold cursor-pointer ${st.cursedSpoof ? 'bg-pink-600 text-white' : 'bg-pink-600/25 hover:bg-pink-600 text-pink-200'}`}
                                      >
                                        🌀 {st.cursedSpoof ? 'Un-Curse' : 'Curse 12%'}
                                      </button>
                                      <button
                                        type="button"
                                        onClick={(e) => { e.stopPropagation(); handleForceStudentCommand(st.admissionNo, 'boss_intro'); }}
                                        className="px-2 py-1 rounded bg-blue-600/30 hover:bg-blue-600 text-blue-200 hover:text-white cursor-pointer"
                                      >
                                        🎬 Intro
                                      </button>
                                      <button
                                        type="button"
                                        onClick={(e) => { e.stopPropagation(); handleKickStudent(st.admissionNo); }}
                                        className="px-2 py-1 rounded bg-zinc-700 hover:bg-red-600 text-gray-200 hover:text-white cursor-pointer"
                                      >
                                        🚫 Kick
                                      </button>
                                    </div>
                                  </div>
                                );
                              })
                            )}
                          </div>
                        </>
                      );
                    })()}
                  </div>

                  {/* 2. GLOBAL FLYING ANNOUNCEMENT BROADCAST (Flies in on all screens + Bell Sound + Device Push Notification!) */}
                  <form onSubmit={handleSaveBroadcast} className="p-5 rounded-2xl bg-black/70 border border-amber-500/40 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-2">
                        <span>🔔📢</span> Sovereign Flying Announcement (Screens + Bell + Device Push Notification)
                      </h4>
                      <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-mono ${
                        pushConfigured === false
                          ? 'bg-red-500/15 border-red-400/40 text-red-200'
                          : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                      }`}>
                        {pushConfigured === false
                          ? '⚠️ Push OFF (VAPID missing on Vercel)'
                          : `📱 ${pushSubscriberCount} Device${pushSubscriberCount === 1 ? '' : 's'} Subscribed`}
                      </span>
                    </div>
                    {pushConfigured === false && (
                      <div className="p-2.5 rounded-xl bg-red-950/50 border border-red-400/35 text-[11px] text-red-100 leading-relaxed">
                        ⚠️ <strong>Background mobile push abhi Vercel par OFF hai!</strong> Apne local <code>.env.local</code> se <code>NEXT_PUBLIC_VAPID_PUBLIC_KEY</code>, <code>VAPID_PRIVATE_KEY</code> aur <code>VAPID_EMAIL</code> Vercel Dashboard → Settings → Environment Variables me daal kar Redeploy karein. Tab tak sirf open screens / test alert hi bajenge.
                      </div>
                    )}
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={broadcastInput}
                        onChange={(e) => setBroadcastInput(e.target.value)}
                        placeholder="Type announcement (pushes notification to devices + flies onto all screens with Bell sound)..."
                        className="flex-1 bg-white/5 border border-amber-500/30 rounded-xl px-4 py-2 text-xs text-white outline-none focus:border-amber-400"
                      />
                      <button type="submit" className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold cursor-pointer">
                        🔔 Broadcast &amp; Push Notify
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          const testMsg = broadcastInput.trim() || 'ABES Campus Oracle Test Alert — notifications working!';
                          const sub = await subscribeDeviceForAnnouncements(currentUser);
                          if (sub.permission === 'granted') {
                            const ok = await showDeviceAnnouncementNotification(testMsg, Date.now());
                            triggerFlyingAnnouncement(testMsg, { notifyDevice: false });
                            setBroadcastDeliveryNote(
                              ok
                                ? '✅ Test notification aapke is device par bhej diya gaya!'
                                : '⚠️ In-app alert dikha diya (browser background push check karein).'
                            );
                          } else {
                            setBroadcastDeliveryNote(`⚠️ ${sub.message}`);
                          }
                          window.setTimeout(() => setBroadcastDeliveryNote(''), 6000);
                        }}
                        className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                      >
                        🧪 Test on My Device
                      </button>
                    </div>
                    {broadcastDeliveryNote && (
                      <p role="status" aria-live="polite" className="text-[11px] text-emerald-300 font-mono">
                        {broadcastDeliveryNote}
                      </p>
                    )}
                  </form>

                  {/* 2B. SHINIGAMI REQUEST BOX CONTROL: CHANGE SECRET CODE ANYTIME + STUDENT PETITIONS INBOX */}
                  <div className="p-5 rounded-2xl bg-black/70 border border-amber-500/40 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-3">
                      <div>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-2">
                          <span>⛩️🗝️</span> Hidden &ldquo;To ikA&rdquo; Request Box — Secret Code &amp; Petitions ({ikaRequests.length})
                        </h4>
                        <p className="text-[11px] text-gray-400">
                          Students with this code skip the 8h cooldown and unlock <strong>11 Request Box messages</strong>!
                        </p>
                      </div>
                      <span className="px-3 py-1 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 font-mono text-xs font-black">
                        Active Code: {requestBoxSecretCode}
                      </span>
                    </div>

                    {/* Change Secret Code Form */}
                    <form onSubmit={handleBossChangeSecretCode} className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={newSecretCodeInput}
                        onChange={(e) => setNewSecretCodeInput(e.target.value.toUpperCase())}
                        placeholder="Enter new Secret Code for Early Access & 11 Requests (e.g. RYUK99)..."
                        className="flex-1 bg-white/5 border border-amber-500/30 rounded-xl px-4 py-2 text-xs text-white font-mono uppercase outline-none focus:border-amber-400"
                      />
                      <button
                        type="submit"
                        className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold uppercase cursor-pointer"
                      >
                        🔑 Change Access Code Live
                      </button>
                    </form>

                    {/* Incoming Student Petitions List */}
                    <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                      {ikaRequests.length === 0 ? (
                        <p className="text-xs text-gray-500 italic text-center py-3">
                          No petitions in the Forbidden Request Box yet.
                        </p>
                      ) : (
                        ikaRequests.map((req) => (
                          <div
                            key={req.id}
                            className="p-3.5 rounded-2xl bg-zinc-950 border border-white/10 space-y-2"
                          >
                            <div className="flex items-center justify-between flex-wrap gap-2">
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-white">{req.studentName}</span>
                                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/10 text-gray-300">
                                  {req.studentAdmissionNo}
                                </span>
                                <span className="text-[10px] px-2 py-0.5 rounded bg-red-500/20 text-red-300 border border-red-500/30">
                                  {req.category}
                                </span>
                                {req.usedSecretCode && (
                                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-500 text-black font-black">
                                    🗝️ VIP CODE
                                  </span>
                                )}
                              </div>
                              <span className="text-[10px] font-mono text-gray-400">{req.timestamp}</span>
                            </div>

                            <p className="text-xs text-gray-200 bg-white/[0.03] p-2.5 rounded-xl border border-white/5">
                              &ldquo;{req.text}&rdquo;
                            </p>

                            <div className="flex flex-col sm:flex-row gap-2 pt-1">
                              <input
                                type="text"
                                value={bossRequestReplyInputs[req.id] || ''}
                                onChange={(e) =>
                                  setBossRequestReplyInputs((prev) => ({ ...prev, [req.id]: e.target.value }))
                                }
                                placeholder="Optional decree reply to student..."
                                className="flex-1 bg-white/5 border border-white/15 rounded-xl px-3 py-1.5 text-xs text-white outline-none"
                              />
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleBossResolveRequest(req.id, 'granted')}
                                  className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold cursor-pointer"
                                >
                                  ⚡ Grant
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleBossResolveRequest(req.id, 'denied')}
                                  className="px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-[11px] font-bold cursor-pointer"
                                >
                                  💀 Deny
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleBossResolveRequest(req.id, 'denied', true)}
                                  className="px-2.5 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-gray-300 text-[11px] cursor-pointer"
                                >
                                  🗑️
                                </button>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* 3. 2-WAY LIVE SHINIGAMI CHAT WITH ANY STUDENT */}
                  <div className="p-5 rounded-2xl bg-black/70 border border-red-500/40 space-y-3">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-red-400 flex items-center gap-2">
                        <span>💬</span> 2-Way Live Shinigami Chat With Any User
                      </h4>
                      {selectedDirectTarget && (
                        <button type="button" onClick={() => handleClearDirectChat(selectedDirectTarget)} className="text-[10px] text-gray-400 hover:text-red-400 underline cursor-pointer">
                          Clear Thread ({selectedDirectTarget})
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        value={selectedDirectTarget}
                        onChange={(e) => setSelectedDirectTarget(e.target.value.toUpperCase())}
                        placeholder="Target Admission No (e.g. 2026B01010***)"
                        className="bg-white/5 border border-red-500/30 rounded-xl px-3.5 py-2 text-xs text-white font-mono outline-none focus:border-red-500"
                      />
                      <input
                        type="text"
                        value={selectedDirectName}
                        onChange={(e) => setSelectedDirectName(e.target.value)}
                        placeholder="Student Name (optional)"
                        className="bg-white/5 border border-red-500/30 rounded-xl px-3.5 py-2 text-xs text-white outline-none focus:border-red-500"
                      />
                    </div>
                    {selectedDirectTarget && (
                      <div ref={bossChatContainerRef} className="p-3.5 rounded-2xl bg-zinc-950 border border-white/10 max-h-48 overflow-y-auto space-y-2">
                        {bossSelectedThread.length === 0 ? (
                          <p className="text-xs text-gray-500 italic text-center py-2">No messages with {selectedDirectTarget} yet. Send a message below to pop up on their screen!</p>
                        ) : (
                          bossSelectedThread.map((m) => (
                            <div key={m.id} className={`flex flex-col ${m.sender === 'ikA' ? 'items-end' : 'items-start'}`}>
                              <div className={`px-3 py-1.5 rounded-xl text-xs max-w-[80%] ${m.sender === 'ikA' ? 'bg-red-600 text-white' : 'bg-white/10 text-gray-200 border border-white/15'}`}>
                                <span className="text-[9px] font-bold block opacity-75">{m.sender === 'ikA' ? '👑 You (Boss ikA)' : `👤 ${m.studentName}`}</span>
                                {m.text}
                              </div>
                              <span className="text-[9px] text-gray-500 mt-0.5">{m.timestamp}</span>
                            </div>
                          ))
                        )}
                      </div>
                    )}
                    <form onSubmit={handleBossSendDirectChat} className="flex gap-2">
                      <input
                        type="text"
                        required
                        value={directChatInput}
                        onChange={(e) => setDirectChatInput(e.target.value)}
                        placeholder={selectedDirectTarget ? `Send live message to ${selectedDirectTarget}...` : 'Click a student above or enter Admission No...'}
                        className="flex-1 bg-white/5 border border-red-500/30 rounded-xl px-3.5 py-2 text-xs text-white outline-none focus:border-red-500"
                      />
                      <button type="submit" className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold uppercase cursor-pointer">
                        Send Live ⚡
                      </button>
                    </form>
                  </div>

                  {/* 4. DEATH NOTE ID BAN FORM (Can Ban Any Student ID) */}
                  <form onSubmit={handleAddBan} className="p-5 rounded-2xl bg-black/70 border border-red-500/30 space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-red-400 flex items-center gap-2">
                      <span>📓</span> Write ID in the Death Note (Stop Any Student&apos;s Login Immediately)
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input type="text" required value={banInputTarget} onChange={(e) => setBanInputTarget(e.target.value)} placeholder="Admission No (e.g. 2026B01010***), Roll No, or Name" className="bg-white/5 border border-red-500/30 rounded-xl px-4 py-2 text-xs text-white outline-none focus:border-red-500 font-mono" />
                      <input type="text" value={banInputReason} onChange={(e) => setBanInputReason(e.target.value)} placeholder="Decree Reason" className="bg-white/5 border border-red-500/30 rounded-xl px-4 py-2 text-xs text-white outline-none focus:border-red-500" />
                    </div>
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <span className="text-[11px] text-gray-400">⚡ Blocks that student&apos;s ID across all devices immediately.</span>
                      <button type="submit" className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold uppercase tracking-wider shadow-lg cursor-pointer">💀 Eliminate / Block ID</button>
                    </div>
                  </form>

                  {bannedList.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {bannedList.map((entry, idx) => (
                        <div key={idx} className="p-3.5 rounded-2xl bg-red-950/30 border border-red-500/40 flex items-center justify-between gap-3">
                          <div className="truncate">
                            <div className="text-sm font-bold text-white font-mono truncate">💀 {entry.target}</div>
                            <div className="text-[11px] text-red-300 truncate">{entry.reason}</div>
                          </div>
                          <button onClick={() => handleRemoveBan(entry.target)} className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex-shrink-0 cursor-pointer">✨ Revive</button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* 5. SHINIGAMI UNIVERSAL TILE UPLOADER & ASSET VAULT (UNDER DEATH NOTE) */}
                  <div className="p-5 rounded-2xl bg-gradient-to-r from-red-950/70 via-black to-amber-950/50 border border-red-500/40 shadow-xl space-y-3">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="text-2xl">⛩️</span>
                        <div>
                          <h4 className="text-base font-black text-white">Shinigami Universal Tile Uploader &amp; Asset Vault</h4>
                          <p className="text-[11px] text-red-300">
                            {isServerUploadPersistent
                              ? `Always-Free Cloud Sync Active (${activeStorageProvider === 'upstash-kv' ? 'Upstash Redis KV' : activeStorageProvider === 'vercel-blob' ? 'Vercel Blob' : activeStorageProvider === 'github-branch' ? 'GitHub Cloud Branch' : 'Local Persistent Disk'}) — synced across Laptop & Mobile`
                              : 'Ephemeral Vercel /tmp runtime: add Upstash Redis KV, Vercel Blob, or GitHub Storage Token in Vercel Env for live cross-device cloud sync'}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <button
                          type="button"
                          onClick={handleClearHomeUploads}
                          className="px-3 py-2 rounded-xl bg-white/10 hover:bg-red-600/40 border border-white/15 hover:border-red-400/50 text-slate-200 hover:text-white text-xs font-bold cursor-pointer transition flex items-center gap-1.5"
                          title="Clear all files from Home / Overview first screen across devices"
                        >
                          <span>🧹</span> Clear Home Files
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenUploadModal('home')}
                          className="px-4 py-2 rounded-xl bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white text-xs font-black shadow cursor-pointer transition flex items-center gap-1.5"
                        >
                          <span>⚡</span> Upload Image / Doc / Any File
                        </button>
                      </div>
                    </div>

                    {/* Summary Tile Badges */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2 pt-1 font-mono text-[10px]">
                      {[
                        { id: 'home', label: 'Home' },
                        { id: 'papers', label: 'Papers' },
                        { id: 'assignments', label: 'Assign' },
                        { id: 'timetable', label: 'TimeTable' },
                        { id: 'bunk_sgpa', label: 'Bunk/SGPA' },
                        { id: 'faculty', label: 'Faculty' },
                        { id: 'playlists', label: 'Playlists' },
                        { id: 'canteen', label: 'Canteen' },
                        { id: 'placement', label: 'Placement' },
                        { id: 'marketplace', label: 'Market' },
                        { id: 'cabin', label: 'Cabins' },
                        { id: 'personal_cards', label: 'Cards 🎴' },
                      ].map((tl) => {
                        const count = tileUploads.filter((u) => u.tile === tl.id).length;
                        return (
                          <div
                            key={tl.id}
                            onClick={() => handleOpenUploadModal(tl.id)}
                            className="p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-center cursor-pointer transition"
                          >
                            <div className="text-gray-400 truncate">{tl.label}</div>
                            <div className="text-sm font-black text-amber-300 mt-0.5">{count} files</div>
                          </div>
                        );
                      })}
                    </div>

                    <TileAttachments
                      tileId="all"
                      tileName="All Uploaded Assets across All Tiles"
                      uploads={tileUploads}
                      isBoss={true}
                      userSection={currentUser?.section}
                      onDelete={handleDeleteUpload}
                      onOpenUploadModal={handleOpenUploadModal}
                    />
                  </div>

                  {/* 6. GEMINI FULL-SITE & CONTINUOUS LEARNING KNOWLEDGE BRAIN (UNDER ASSET VAULT) */}
                  <div className="p-5 rounded-2xl bg-gradient-to-r from-indigo-950/60 via-black to-emerald-950/45 border border-indigo-400/35 shadow-xl space-y-3.5">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="text-2xl">🧠</span>
                        <div>
                          <h4 className="text-base font-black text-white">Gemini Full-Site Brain &amp; Continuous Learning Memory</h4>
                          <p className="text-[11px] text-indigo-200">
                            {geminiStatus.configured
                              ? `Gemini API Active${geminiStatus.model ? ` (${geminiStatus.model})` : ''} • Full Portal Data + ${geminiStatus.learnedCount} Learned Fact(s) Synced`
                              : `Offline Portal Knowledge Active (${geminiStatus.learnedCount} Learned Fact(s)) — Set GEMINI_API_KEY in Vercel/env to unlock full Gemini + Auto-Learning`}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <button
                          type="button"
                          onClick={async () => {
                            setTeachFeedback('Testing Gemini API & Cloud Storage status...');
                            try {
                              const r = await fetch('/api/chat', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ action: 'TEST_GEMINI_CONNECTION', user: currentUser }),
                              });
                              const d = (await r.json()) as {
                                geminiConfigured?: boolean;
                                geminiLiveOk?: boolean;
                                modelUsed?: string;
                                errorDetail?: string;
                                storageProvider?: string;
                                persistentStorage?: boolean;
                                learnedKnowledgeCount?: number;
                              };
                              setGeminiStatus((p) => ({
                                ...p,
                                configured: Boolean(d.geminiConfigured),
                                model: d.modelUsed || p.model,
                                learnedCount: typeof d.learnedKnowledgeCount === 'number' ? d.learnedKnowledgeCount : p.learnedCount,
                                lastError: d.errorDetail,
                              }));
                              if (typeof d.storageProvider === 'string') setActiveStorageProvider(d.storageProvider);
                              if (typeof d.persistentStorage === 'boolean') setIsServerUploadPersistent(d.persistentStorage);
                              setTeachFeedback(
                                `Gemini: ${d.geminiLiveOk ? `LIVE (${d.modelUsed})` : d.geminiConfigured ? `KEY ERROR (${d.errorDetail})` : 'MISSING GEMINI_API_KEY'} | Cloud: ${d.storageProvider} (${d.persistentStorage ? 'Persistent' : 'Ephemeral'})`
                              );
                            } catch {
                              setTeachFeedback('Diagnostic check failed.');
                            }
                          }}
                          className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-slate-100 text-xs font-bold cursor-pointer transition flex items-center gap-1"
                        >
                          <span>🧪</span>
                          <span>Test Live Setup</span>
                        </button>
                        <button
                          type="button"
                          disabled={isDeepLearning}
                          onClick={async () => {
                            setIsDeepLearning(true);
                            setTeachFeedback('');
                            try {
                              const r = await fetch('/api/chat', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({
                                  action: 'DEEP_LEARN_UPLOADS',
                                  forceRelearn: true,
                                  user: currentUser,
                                }),
                              });
                              const d = (await r.json()) as {
                                success?: boolean;
                                analyzedCount?: number;
                                addedCount?: number;
                                learnedEntries?: Array<{ id: string; sourceType: string; title: string; fact: string; category: string; updatedAt: string }>;
                                learnedKnowledgeCount?: number;
                              };
                              if (d.success) {
                                if (Array.isArray(d.learnedEntries)) setLearnedEntries(d.learnedEntries);
                                if (typeof d.learnedKnowledgeCount === 'number') {
                                  setGeminiStatus((p) => ({ ...p, learnedCount: d.learnedKnowledgeCount || p.learnedCount }));
                                }
                                setTeachFeedback(`Extracted ${d.analyzedCount || 0} upload(s) and stored ${d.addedCount || 0} new fact(s).`);
                              }
                            } catch {}
                            setIsDeepLearning(false);
                          }}
                          className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-emerald-600 hover:from-indigo-500 hover:to-emerald-500 disabled:opacity-50 text-white text-xs font-black shadow cursor-pointer transition flex items-center gap-1.5"
                        >
                          <span>{isDeepLearning ? '⏳' : '⚡'}</span>
                          <span>{isDeepLearning ? 'Learning Uploads...' : 'Extract & Deep Learn All Uploads'}</span>
                        </button>
                      </div>
                    </div>

                    {(!geminiStatus.configured || !isServerUploadPersistent) && (
                      <div className="p-3 rounded-xl bg-amber-950/35 border border-amber-400/35 text-[11px] text-amber-100 space-y-1.5">
                        <div className="font-bold text-amber-300">⚙️ Required One-Time Env Keys (Vercel → Settings → Environment Variables):</div>
                        {!geminiStatus.configured && (
                          <div>• <code>GEMINI_API_KEY</code> — Free key from <strong>aistudio.google.com/apikey</strong> (no credit card)</div>
                        )}
                        {!isServerUploadPersistent && (
                          <div>• Any 1 free cloud store: <strong>Vercel Blob</strong> (<code>BLOB_STORE_ID</code> OIDC or <code>BLOB_READ_WRITE_TOKEN</code>), <strong>Upstash Redis KV</strong> (<code>KV_REST_API_URL</code> + <code>KV_REST_API_TOKEN</code>), or <code>GITHUB_STORAGE_TOKEN</code></div>
                        )}
                      </div>
                    )}

                    {teachFeedback && (
                      <div className="px-3 py-2 rounded-xl bg-emerald-500/15 border border-emerald-400/35 text-xs text-emerald-200 font-mono">
                        ✓ {teachFeedback}
                      </div>
                    )}

                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        if (!teachFactBody.trim()) return;
                        try {
                          const r = await fetch('/api/chat', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                              action: 'TEACH_GEMINI_FACT',
                              title: teachFactTitle.trim() || 'Campus Update',
                              fact: teachFactBody.trim(),
                              category: 'Boss Update',
                              user: currentUser,
                            }),
                          });
                          const d = (await r.json()) as {
                            success?: boolean;
                            learnedEntries?: Array<{ id: string; sourceType: string; title: string; fact: string; category: string; updatedAt: string }>;
                            learnedKnowledgeCount?: number;
                          };
                          if (d.success) {
                            if (Array.isArray(d.learnedEntries)) setLearnedEntries(d.learnedEntries);
                            if (typeof d.learnedKnowledgeCount === 'number') {
                              setGeminiStatus((p) => ({ ...p, learnedCount: d.learnedKnowledgeCount || p.learnedCount }));
                            }
                            setTeachFactTitle('');
                            setTeachFactBody('');
                            setTeachFeedback('Saved into Gemini persistent knowledge memory.');
                          }
                        } catch {}
                      }}
                      className="grid grid-cols-1 sm:grid-cols-4 gap-2"
                    >
                      <input
                        type="text"
                        value={teachFactTitle}
                        onChange={(e) => setTeachFactTitle(e.target.value)}
                        placeholder="Topic / Title (e.g. Lab Shift)"
                        className="bg-white/5 border border-indigo-400/30 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-indigo-400"
                      />
                      <input
                        type="text"
                        required
                        value={teachFactBody}
                        onChange={(e) => setTeachFactBody(e.target.value)}
                        placeholder="Teach Gemini any new website fact, rule, schedule, or note..."
                        className="sm:col-span-2 bg-white/5 border border-indigo-400/30 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-indigo-400"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold uppercase cursor-pointer transition"
                      >
                        + Teach Gemini
                      </button>
                    </form>

                    {learnedEntries.length > 0 && (
                      <div className="max-h-52 overflow-y-auto space-y-1.5 pr-1">
                        {learnedEntries.slice(0, 20).map((entry) => (
                          <div key={entry.id} className="p-2.5 rounded-xl bg-black/55 border border-white/10 flex items-start justify-between gap-2 text-xs">
                            <div className="min-w-0 flex-1 space-y-0.5">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="px-1.5 py-0.5 rounded bg-indigo-500/25 text-indigo-200 font-mono text-[9px] uppercase">
                                  {entry.sourceType}
                                </span>
                                <span className="font-bold text-white truncate">{entry.title}</span>
                              </div>
                              <p className="text-[11px] text-slate-300 leading-snug">{entry.fact}</p>
                            </div>
                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  const r = await fetch('/api/chat', {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({
                                      action: 'DELETE_LEARNED_FACT',
                                      id: entry.id,
                                      user: currentUser,
                                    }),
                                  });
                                  const d = (await r.json()) as {
                                    success?: boolean;
                                    learnedEntries?: Array<{ id: string; sourceType: string; title: string; fact: string; category: string; updatedAt: string }>;
                                    learnedKnowledgeCount?: number;
                                  };
                                  if (d.success) {
                                    if (Array.isArray(d.learnedEntries)) setLearnedEntries(d.learnedEntries);
                                    if (typeof d.learnedKnowledgeCount === 'number') {
                                      setGeminiStatus((p) => ({ ...p, learnedCount: d.learnedKnowledgeCount ?? 0 }));
                                    }
                                  }
                                } catch {}
                              }}
                              className="text-red-400 hover:text-red-300 text-xs px-1.5 py-0.5 cursor-pointer"
                              title="Remove learned fact"
                            >
                              🗑️
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =================================================================
              VIEW: BUNK MASTER PRO (FLAGSHIP ATTENDANCE CALCULATOR — SGPA REMOVED)
             ================================================================= */}
          {currentWindow === 'bunk_sgpa' && (
            <BunkMasterStudio
              totalClasses={totalClasses}
              attendedClasses={attendedClasses}
              onChangeTotal={setTotalClasses}
              onChangeAttended={setAttendedClasses}
              campusHolidays={campusHolidays}
              isBoss={isBoss}
              bossEmail={isBoss ? currentUser?.email : undefined}
              onToggleBossHoliday={isBoss ? handleToggleBossHoliday : undefined}
              tileUploads={tileUploads}
              userSection={currentUser?.section}
              onDeleteUpload={handleDeleteUpload}
              onOpenUploadModal={handleOpenUploadModal}
              onBack={handleStepBackOrHome}
            />
          )}

          {/* =================================================================
              VIEW: LIVE ABES CANTEEN MENUS (TEA MEN'S CAFE & BOYS HOSTEL K.J CAFE)
             ================================================================= */}
          {currentWindow === 'canteen' && (
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 flex justify-center w-full">
              <div className="w-full max-w-4xl laptop-campus-content-back space-y-5 animate-in fade-in duration-200 pb-12">
                <ViewHeader
                  title="ABES Canteen & Cafe Menus"
                  subtitle="Tea Men's Cafe (Upper Canteen) & K.J Cafe (Boys Hostel)"
                  onBack={handleStepBackOrHome}
                  rightSlot={
                    <button
                      onClick={() => setShowCanteenBoardPhotos(!showCanteenBoardPhotos)}
                      className="glossy-tile px-3 py-1.5 rounded-xl border text-xs font-medium text-amber-200 hover:text-white cursor-pointer transition"
                    >
                      {showCanteenBoardPhotos ? 'Hide Menu Photos' : '📸 Original Menu Boards'}
                    </button>
                  }
                />
                <TileAttachments
                  tileId="canteen"
                  tileName="Canteen Menus & Food Rates"
                  uploads={tileUploads}
                  isBoss={isBoss}
                  userSection={currentUser?.section}
                  onDelete={handleDeleteUpload}
                  onOpenUploadModal={handleOpenUploadModal}
                />

                {/* Original Uploaded Menu Board Photos Toggle */}
                {showCanteenBoardPhotos && (
                  <div className="glossy-panel grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-2xl border border-white/15">
                    <div className="space-y-2">
                      <span className="text-xs font-semibold text-amber-300 block">🏫 Tea Men&apos;s Cafe (Upper Canteen)</span>
                      <img src="/tea men's cafe.jpeg" alt="Tea Men's Cafe Menu" className="w-full rounded-xl border border-white/15 object-cover" />
                    </div>
                    <div className="space-y-2">
                      <span className="text-xs font-semibold text-emerald-300 block">🏠 K.J Cafe (Boys Hostel)</span>
                      <img src="/boys hostel canteen.jpeg" alt="Boys Hostel K.J Cafe Menu" className="w-full rounded-xl border border-white/15 object-cover" />
                    </div>
                  </div>
                )}

                {/* Filter Tabs + Live Search Bar */}
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="glossy-tile flex items-center gap-1 p-1 rounded-xl border flex-shrink-0 overflow-x-auto">
                    <button
                      onClick={() => setCanteenTab('all')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                        canteenTab === 'all' ? 'bg-white/15 text-white' : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      All ({ALL_CANTEEN_ITEMS.length})
                    </button>
                    <button
                      onClick={() => setCanteenTab('teamen')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                        canteenTab === 'teamen' ? 'bg-amber-500/30 text-amber-100' : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      🏫 Tea Men&apos;s
                    </button>
                    <button
                      onClick={() => setCanteenTab('hostel')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                        canteenTab === 'hostel' ? 'bg-emerald-500/30 text-emerald-100' : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      🏠 K.J Cafe
                    </button>
                  </div>

                  <input
                    type="text"
                    value={canteenSearch}
                    onChange={(e) => setCanteenSearch(e.target.value)}
                    placeholder="Search dish (Maggi, Momos, Cold Coffee, Paratha)..."
                    className="glossy-panel flex-1 border border-white/15 rounded-xl px-4 py-2 text-xs text-white placeholder-slate-400 outline-none focus:border-white/35"
                  />
                </div>

                {/* Canteen Important Notice Strip */}
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-400/25 text-[11px] text-amber-200 flex flex-wrap items-center justify-between gap-2">
                  <span><strong>Tea Men&apos;s Cafe:</strong> Cash payment only during peak hours • No cancellation/exchange</span>
                  <span><strong>K.J Cafe:</strong> Extra Amul/Mother Dairy butter ₹10</span>
                </div>

                {/* Menu Cards Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {filteredCanteenItems.map((it, idx) => (
                    <div
                      key={idx}
                      className="glossy-tile p-4 rounded-2xl border transition flex items-center justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded-md ${
                              it.canteen === 'teamen'
                                ? 'bg-amber-500/15 text-amber-200'
                                : 'bg-emerald-500/15 text-emerald-200'
                            }`}
                          >
                            {it.canteen === 'teamen' ? "Tea Men's" : 'K.J Cafe'}
                          </span>
                          <span className="text-[11px] text-slate-400">{it.category}</span>
                          {it.badge && (
                            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-red-500/20 text-red-200">
                              {it.badge}
                            </span>
                          )}
                        </div>
                        <h4 className="text-sm font-semibold text-white break-words">{it.name}</h4>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <span className="text-base font-mono font-bold text-emerald-300">{it.price}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* VIEW: PLACEMENT & PACKAGES REALITY */}
          {currentWindow === 'placement' && (
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 flex justify-center w-full">
              <div className="w-full max-w-4xl laptop-campus-content-back space-y-5 animate-in fade-in duration-200 pb-10">
                <ViewHeader
                  title="Campus Placement & Packages"
                  subtitle="Click any topic card to discuss that roadmap with AI"
                  onBack={handleStepBackOrHome}
                  rightSlot={
                    <button onClick={() => sendQuery('Kya 50 LPA ka package lagta hai?', true)} className={`glossy-tile px-3 py-1.5 rounded-xl border text-xs font-medium ${accentText} hover:text-white cursor-pointer`}>
                      Ask AI ↗
                    </button>
                  }
                />
                <TileAttachments
                  tileId="placement"
                  tileName="Placement Reality & Career Documents"
                  uploads={tileUploads}
                  isBoss={isBoss}
                  userSection={currentUser?.section}
                  onDelete={handleDeleteUpload}
                  onOpenUploadModal={handleOpenUploadModal}
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div onClick={() => sendQuery('Kya 50 LPA ka package lagta hai?', true)} className="glossy-tile p-5 rounded-2xl border hover:border-yellow-400/45 transition space-y-3 cursor-pointer">
                    <h4 className="font-semibold text-sm text-white">💰 Salary Package Breakdown</h4>
                    <ul className="text-xs space-y-2 text-slate-200">
                      <li>• <strong>3.5 – 5.0 LPA (60-65%):</strong> Bulk recruiters (TCS Ninja, Infosys, Cognizant, Wipro).</li>
                      <li>• <strong>6.0 – 9.0 LPA (15-20%):</strong> TCS Digital, Nucleus Software, Nagarro, Hexaware.</li>
                      <li>• <strong>10.0 – 18.0 LPA (5-8%):</strong> Cisco, BNY Mellon, MAQ Software, Super Dream offers.</li>
                      <li>• <strong>20.0 – 60.0 LPA (Under 2%):</strong> Atlassian (59.9 LPA), Microsoft, Google.</li>
                    </ul>
                  </div>
                  <div onClick={() => sendQuery('CGPA kitni matter karti hai?', true)} className="glossy-tile p-5 rounded-2xl border hover:border-sky-400/45 transition space-y-3 cursor-pointer">
                    <h4 className="font-semibold text-sm text-white">🎯 CGPA Truth &amp; Thresholds</h4>
                    <ul className="text-xs space-y-2 text-slate-200">
                      <li>• <strong>Below 6.0:</strong> Disqualified from 90% company placement tests.</li>
                      <li>• <strong>6.0 – 7.5:</strong> Basic eligibility for service companies with 0 backlogs.</li>
                      <li>• <strong>7.5 – 8.0 (Sweet Spot):</strong> Safe for 90%+ company eligibility filters.</li>
                      <li>• <strong>8.5+:</strong> Required for resume shortlisting in high-applicant drives.</li>
                    </ul>
                  </div>
                  <div onClick={() => sendQuery('Real placement record kitna hai?', true)} className="glossy-tile p-5 rounded-2xl border hover:border-purple-400/45 transition space-y-3 cursor-pointer">
                    <h4 className="font-semibold text-sm text-white">📊 Real Placement Numbers</h4>
                    <ul className="text-xs space-y-2 text-slate-200">
                      <li>• <strong>NIRF Median Package:</strong> ₹4.50 – ₹5.75 LPA for B.Tech.</li>
                      <li>• <strong>Unique Placed Students:</strong> ~850–900 out of ~1,100 graduates (~80%).</li>
                      <li>• <strong>Multiple Offers:</strong> 1,600+ total offers reflect top performers bagging 2–3 offers each.</li>
                    </ul>
                  </div>
                  <div onClick={() => sendQuery('15+ LPA crack karne ka roadmap kya hai?', true)} className="glossy-tile p-5 rounded-2xl border hover:border-emerald-400/45 transition space-y-3 cursor-pointer">
                    <h4 className="font-semibold text-sm text-white">🚀 How to Beat the Average (10-25+ LPA)</h4>
                    <ul className="text-xs space-y-2 text-slate-200">
                      <li>• <strong>DSA:</strong> 300+ LeetCode problems (Strings, Trees, Graphs, DP).</li>
                      <li>• <strong>CS Fundamentals:</strong> Deep knowledge of OS, DBMS (SQL), and Networks.</li>
                      <li>• <strong>Proof of Work:</strong> Deployed full-stack systems and Smart India Hackathon (SIH).</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* VIEW: FACULTY DOSSIERS (SECTION-ISOLATED: CSE-8 ONLY FOR CSE-8, CSE-2 ONLY FOR CSE-2, BOSS TOGGLE) */}
          {currentWindow === 'faculty' && (
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 flex justify-center w-full">
              <div className="w-full max-w-4xl laptop-campus-content-back space-y-5 animate-in fade-in duration-200 pb-10">
                <ViewHeader
                  title={
                    isCSE8
                      ? 'Section CSE-8 Faculty Dossiers'
                      : isCommonOtherCse
                      ? 'ABES CSE Common Faculty Directory & Cabins'
                      : 'Section CSE-2 Faculty Dossiers'
                  }
                  subtitle={
                    isCSE8
                      ? 'Official CSE-8 Timetable faculty roster & classroom survival guide'
                      : isCommonOtherCse
                      ? 'Verified ABES CSE faculty profiles, cabin locations & common tips'
                      : 'Verified faculty roster, teaching style & classroom tips'
                  }
                  onBack={handleStepBackOrHome}
                  rightSlot={
                    <>
                      {isBoss && (
                        <div className="flex items-center p-0.5 rounded-xl bg-black/55 border border-white/15 text-xs">
                          <button
                            type="button"
                            onClick={() => setBossSectionOverride('CSE-2')}
                            className={`px-2.5 py-1 rounded-lg font-semibold transition cursor-pointer ${
                              bossSectionOverride === 'CSE-2' ? 'bg-red-600 text-white' : 'text-slate-300 hover:text-white'
                            }`}
                          >
                            CSE-2
                          </button>
                          <button
                            type="button"
                            onClick={() => setBossSectionOverride('CSE-8')}
                            className={`px-2.5 py-1 rounded-lg font-semibold transition cursor-pointer ${
                              bossSectionOverride === 'CSE-8' ? 'bg-red-600 text-white' : 'text-slate-300 hover:text-white'
                            }`}
                          >
                            CSE-8
                          </button>
                          <button
                            type="button"
                            onClick={() => setBossSectionOverride('CSE-12')}
                            className={`px-2.5 py-1 rounded-lg font-semibold transition cursor-pointer ${
                              bossSectionOverride === 'CSE-12' ? 'bg-emerald-600 text-white' : 'text-slate-300 hover:text-white'
                            }`}
                          >
                            CSE-12
                          </button>
                        </div>
                      )}
                      <button onClick={() => sendQuery('Show all faculty', true)} className={`glossy-tile px-3 py-1.5 rounded-xl border text-xs font-medium ${accentText} hover:text-white cursor-pointer`}>
                        Full Directory ↗
                      </button>
                    </>
                  }
                />
                <TileAttachments
                  tileId="faculty"
                  tileName="Faculty Dossiers"
                  uploads={tileUploads}
                  isBoss={isBoss}
                  userSection={currentUser?.section}
                  onDelete={handleDeleteUpload}
                  onOpenUploadModal={handleOpenUploadModal}
                />

                {isCSE8 ? (
                  <>
                    {/* 1. MR. MAYANK KUSHWAHA */}
                    <div className="p-6 rounded-3xl bg-gradient-to-br from-amber-950/30 via-[#090d18]/90 to-[#060912]/92 glossy-accent-sheen border border-amber-500/30 shadow-2xl flex flex-col md:flex-row gap-6 items-start">
                      <div className="w-full md:w-52 h-56 rounded-2xl bg-black/40 border border-white/10 flex-shrink-0 flex flex-col items-center justify-center p-4 text-center">
                        <span className="text-5xl mb-2">⚙️</span>
                        <span className="text-xs font-bold text-amber-300">Class Mentor-1</span>
                        <span className="text-[10px] text-gray-400">Section CSE-8</span>
                        <span className="mt-2 text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/20">Room RJ-204</span>
                      </div>
                      <div className="space-y-3 flex-1">
                        <div className="flex items-start justify-between flex-wrap gap-2">
                          <div>
                            <div className="inline-flex px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold uppercase">
                              Mechanical &amp; Automation (25ME101) • Class Mentor-1
                            </div>
                            <h4 className="text-xl font-bold text-white mt-1">Mr. Mayank Kushwaha (MYK)</h4>
                            <p className="text-xs text-gray-400">Assistant Professor &amp; CSE-8 Class Mentor-1 | Applied Sciences &amp; Mechanical Engg.</p>
                          </div>
                        </div>
                        <p className="text-xs text-amber-200/90 italic bg-amber-500/10 p-2.5 rounded-xl border border-amber-500/20">
                          &ldquo;Workshop precision pe zero compromise, but concept samjhane ka style ekdum crystal clear!&rdquo; ⚙️🔧
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-gray-300">
                          <div>⚙️ <strong>Domain:</strong> Digital Manufacturing &amp; Automation</div>
                          <div>🏫 <strong>Classroom:</strong> RJ-204 (Mon) &amp; RJ-205 (Tue)</div>
                          <div>🔩 <strong>Lab:</strong> Digital Mfg Lab (VB Block)</div>
                          <div>🛡️ <strong>Mentorship:</strong> CSE-8 Mentor-1 (RJ-204)</div>
                        </div>
                        <div className="text-xs text-gray-400 border-t border-white/[0.06] pt-2">
                          💡 <strong>Survival Tip:</strong> Digital Mfg Lab (VB Block) me safety protocols follow karo, workshop files time pe check karao, aur diagrams clean banao!
                        </div>
                        <button onClick={() => sendQuery('Mr. Mayank Kushwaha ke baare me batao', true)} className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold shadow cursor-pointer">
                          View Complete Dossier in Chat 💬
                        </button>
                      </div>
                    </div>

                    {/* 2. DR. BHANUMATI PANDA */}
                    <div className="p-6 rounded-3xl bg-gradient-to-br from-blue-950/30 via-[#090d18]/90 to-[#060912]/92 glossy-accent-sheen border border-blue-500/30 shadow-2xl flex flex-col md:flex-row gap-6 items-start">
                      <div className="w-full md:w-52 h-56 rounded-2xl bg-black/40 border border-white/10 flex-shrink-0 flex flex-col items-center justify-center p-4 text-center">
                        <span className="text-5xl mb-2">📐</span>
                        <span className="text-xs font-bold text-blue-300">Class Mentor-2</span>
                        <span className="text-[10px] text-gray-400">Section CSE-8</span>
                        <span className="mt-2 text-[10px] font-mono px-2 py-0.5 rounded bg-blue-500/10 text-blue-300 border border-blue-500/20">FLAS • RJ-205/207</span>
                      </div>
                      <div className="space-y-3 flex-1">
                        <div className="flex items-start justify-between flex-wrap gap-2">
                          <div>
                            <div className="inline-flex px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 text-[10px] font-bold uppercase">
                              Linear Algebra &amp; Statistics (25AS102 • FLAS) • Class Mentor-2
                            </div>
                            <h4 className="text-xl font-bold text-white mt-1">Dr. Bhanumati Panda (BP)</h4>
                            <p className="text-xs text-gray-400">Professor &amp; CSE-8 Class Mentor-2 | Applied Sciences &amp; Humanities</p>
                          </div>
                        </div>
                        <p className="text-xs text-blue-200/90 italic bg-blue-500/10 p-2.5 rounded-xl border border-blue-500/20">
                          &ldquo;Matrices aur Eigenvalues ka step-by-step masterclass—endlessly patient aur har student ka doubt clear karti hain!&rdquo; 📐✨
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-gray-300">
                          <div>📐 <strong>Subject:</strong> FLAS (25AS102) &amp; Tutorial</div>
                          <div>🏫 <strong>Classrooms:</strong> RJ-204, RJ-205 &amp; RJ-207</div>
                          <div>♾️ <strong>Core:</strong> Linear Algebra, Vector Spaces &amp; Stats</div>
                          <div>🌸 <strong>Mentorship:</strong> CSE-8 Class Mentor-2</div>
                        </div>
                        <div className="text-xs text-gray-400 border-t border-white/[0.06] pt-2">
                          💡 <strong>Survival Tip:</strong> Class me alert raho, derivations step-by-step notebook me utaaro, aur doubts poochne me bilkul jhijhako mat!
                        </div>
                        <button onClick={() => sendQuery('Dr. Bhanumati Panda ke baare me batao', true)} className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow cursor-pointer">
                          View Complete Dossier in Chat 💬
                        </button>
                      </div>
                    </div>

                    {/* 3. MR. SHAHBAZ ALAM */}
                    <div className="p-6 rounded-3xl bg-gradient-to-br from-emerald-950/30 via-[#090d18]/90 to-[#060912]/92 glossy-accent-sheen border border-emerald-500/30 shadow-2xl flex flex-col md:flex-row gap-6 items-start">
                      <div className="w-full md:w-52 h-56 rounded-2xl bg-black/40 border border-white/10 flex-shrink-0 flex flex-col items-center justify-center p-4 text-center">
                        <span className="text-5xl mb-2">💻</span>
                        <span className="text-xs font-bold text-emerald-300">C++ Faculty</span>
                        <span className="text-[10px] text-gray-400">Section CSE-8</span>
                        <span className="mt-2 text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">KCLG-05 Lab G1</span>
                      </div>
                      <div className="space-y-3 flex-1">
                        <div className="flex items-start justify-between flex-wrap gap-2">
                          <div>
                            <div className="inline-flex px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold uppercase">
                              Computer Science • Programming in C++ (25CS101)
                            </div>
                            <h4 className="text-xl font-bold text-white mt-1">Mr. Shahbaz Alam (SA)</h4>
                            <p className="text-xs text-gray-400">Assistant Professor | Computer Science &amp; Engineering</p>
                          </div>
                        </div>
                        <p className="text-xs text-emerald-200/90 italic bg-emerald-500/10 p-2.5 rounded-xl border border-emerald-500/20">
                          &ldquo;Pointers, memory allocation aur OOP concepts ka practical masterclass—logic clear karo, marks apne aap aayenge!&rdquo; 💻⚡
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-gray-300">
                          <div>🖥️ <strong>Subject:</strong> Programming in C++ (25CS101)</div>
                          <div>📍 <strong>Lab Location:</strong> KCLG-05 (Group 1 Coordinator)</div>
                          <div>⚡ <strong>Domain:</strong> OOP, Memory Models &amp; Data Structures</div>
                          <div>🏫 <strong>Lecture Halls:</strong> RJ-204, RJ-205 &amp; RJ-207</div>
                        </div>
                        <div className="text-xs text-gray-400 border-t border-white/[0.06] pt-2">
                          💡 <strong>Survival Tip:</strong> Compiler errors se bhago mat! Segmentation fault aaye toh debugger aur dry-run seekho—internals me full coding credits milte hain!
                        </div>
                        <button onClick={() => sendQuery('Mr. Shahbaz Alam ke baare me batao', true)} className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow cursor-pointer">
                          View Complete Dossier in Chat 💬
                        </button>
                      </div>
                    </div>

                    {/* 4. MR. ADITYA VATS */}
                    <div className="p-6 rounded-3xl bg-gradient-to-br from-purple-950/30 via-[#090d18]/90 to-[#060912]/92 glossy-accent-sheen border border-purple-500/30 shadow-2xl flex flex-col md:flex-row gap-6 items-start">
                      <div className="w-full md:w-52 h-56 rounded-2xl bg-black/40 border border-white/10 flex-shrink-0 flex flex-col items-center justify-center p-4 text-center">
                        <span className="text-5xl mb-2">🎙️</span>
                        <span className="text-xs font-bold text-purple-300">Soft Skills Lead</span>
                        <span className="text-[10px] text-gray-400">Section CSE-8</span>
                        <span className="mt-2 text-[10px] font-mono px-2 py-0.5 rounded bg-purple-500/10 text-purple-300 border border-purple-500/20">25HU101</span>
                      </div>
                      <div className="space-y-3 flex-1">
                        <div className="flex items-start justify-between flex-wrap gap-2">
                          <div>
                            <div className="inline-flex px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 text-[10px] font-bold uppercase">
                              Humanities • Soft Skills (25HU101)
                            </div>
                            <h4 className="text-xl font-bold text-white mt-1">Mr. Aditya Vats (AV)</h4>
                            <p className="text-xs text-gray-400">Assistant Professor | Humanities &amp; Soft Skills</p>
                          </div>
                        </div>
                        <p className="text-xs text-purple-200/90 italic bg-purple-500/10 p-2.5 rounded-xl border border-purple-500/20">
                          &ldquo;Corporate etiquette aur communicative finesse ka smart blend—confidence building sessions with dynamic energy!&rdquo; 🎙️👔
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-gray-300">
                          <div>🗣️ <strong>Subject:</strong> Soft Skills (25HU101)</div>
                          <div>👔 <strong>Domain:</strong> Business Communication &amp; Personality</div>
                          <div>🏫 <strong>Classrooms:</strong> RJ-204, RJ-205 &amp; RJ-207</div>
                          <div>🎯 <strong>Focus:</strong> Public Speaking &amp; Corporate Dynamics</div>
                        </div>
                        <div className="text-xs text-gray-400 border-t border-white/[0.06] pt-2">
                          💡 <strong>Survival Tip:</strong> Speaking activities me actively participate karo! Formal body language aur professional vocabulary build karne ka safe space hai.
                        </div>
                        <button onClick={() => sendQuery('Mr. Aditya Vats ke baare me batao', true)} className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold shadow cursor-pointer">
                          View Complete Dossier in Chat 💬
                        </button>
                      </div>
                    </div>

                    {/* 5. DR. SHRUTI SINGH */}
                    <div className="p-6 rounded-3xl bg-gradient-to-br from-pink-950/30 via-[#090d18]/90 to-[#060912]/92 glossy-accent-sheen border border-pink-500/30 shadow-2xl flex flex-col md:flex-row gap-6 items-start">
                      <div className="w-full md:w-52 h-56 rounded-2xl bg-black/40 border border-white/10 flex-shrink-0 flex flex-col items-center justify-center p-4 text-center">
                        <span className="text-5xl mb-2">🗣️</span>
                        <span className="text-xs font-bold text-pink-300">PC Lab In-Charge</span>
                        <span className="text-[10px] text-gray-400">Section CSE-8</span>
                        <span className="mt-2 text-[10px] font-mono px-2 py-0.5 rounded bg-pink-500/10 text-pink-300 border border-pink-500/20">KC-510 Lab</span>
                      </div>
                      <div className="space-y-3 flex-1">
                        <div className="flex items-start justify-between flex-wrap gap-2">
                          <div>
                            <div className="inline-flex px-2.5 py-0.5 rounded-full bg-pink-500/20 text-pink-300 text-[10px] font-bold uppercase">
                              Soft Skills &amp; Professional Communication Lab (25HU151 in KC-510)
                            </div>
                            <h4 className="text-xl font-bold text-white mt-1">Dr. Shruti Singh (SS)</h4>
                            <p className="text-xs text-gray-400">Assistant Professor | Humanities &amp; Professional Communication</p>
                          </div>
                        </div>
                        <p className="text-xs text-pink-200/90 italic bg-pink-500/10 p-2.5 rounded-xl border border-pink-500/20">
                          &ldquo;Corporate presentation ethics aur confident speaking skills sikhane me unmatched guidance!&rdquo; 🗣️✨
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-gray-300">
                          <div>📚 <strong>Subjects:</strong> Soft Skills &amp; PC Lab (25HU151)</div>
                          <div>🎙️ <strong>Lab Location:</strong> KC Block 5th Floor (KC-510)</div>
                          <div>🌟 <strong>Domain:</strong> Phonetics, Speech Drills &amp; GD Practice</div>
                          <div>💡 <strong>Vibe:</strong> Energetic, encouraging aur motivating!</div>
                        </div>
                        <div className="text-xs text-gray-400 border-t border-white/[0.06] pt-2">
                          💡 <strong>Survival Tip:</strong> Hesitation chhodo aur speaking activities me volunteer karo. KC-510 lab sessions are golden for campus placements!
                        </div>
                        <button onClick={() => sendQuery('Dr. Shruti Singh ke baare me batao', true)} className="px-4 py-2 rounded-xl bg-pink-600 hover:bg-pink-500 text-white text-xs font-semibold shadow cursor-pointer">
                          View Complete Dossier in Chat 💬
                        </button>
                      </div>
                    </div>

                    {/* 6. DR. SHWETA SHARMA */}
                    <div className="p-6 rounded-3xl bg-gradient-to-br from-cyan-950/30 via-[#090d18]/90 to-[#060912]/92 glossy-accent-sheen border border-cyan-500/30 shadow-2xl flex flex-col md:flex-row gap-6 items-start">
                      <div className="w-full md:w-52 h-56 rounded-2xl bg-black/40 border border-white/10 flex-shrink-0 flex flex-col items-center justify-center p-4 text-center">
                        <span className="text-5xl mb-2">💡</span>
                        <span className="text-xs font-bold text-cyan-300">APC Coordinator</span>
                        <span className="text-[10px] text-gray-400">Section CSE-8</span>
                        <span className="mt-2 text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">Design Thinking</span>
                      </div>
                      <div className="space-y-3 flex-1">
                        <div className="flex items-start justify-between flex-wrap gap-2">
                          <div>
                            <div className="inline-flex px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-bold uppercase">
                              Design Thinking, Innovation &amp; Entrepreneurship (25HU102) • APC Coordinator
                            </div>
                            <h4 className="text-xl font-bold text-white mt-1">Dr. Shweta Sharma (SSH)</h4>
                            <p className="text-xs text-gray-400">Associate Professor &amp; Academic Program Coordinator (APC) | Humanities</p>
                          </div>
                        </div>
                        <p className="text-xs text-cyan-200/90 italic bg-cyan-500/10 p-2.5 rounded-xl border border-cyan-500/20">
                          &ldquo;Problem-solving beyond the textbook—har prototype me student creativity ko spotlight karti hain!&rdquo; 🚀🧠
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-gray-300">
                          <div>💡 <strong>Subject:</strong> Design Thinking &amp; Entrep. (25HU102)</div>
                          <div>🏛️ <strong>Leadership:</strong> Academic Program Coordinator (APC)</div>
                          <div>🎨 <strong>Focus:</strong> Human-Centered Design &amp; Prototyping</div>
                          <div>🏫 <strong>Classroom:</strong> RJ-207 (Wed &amp; Fri)</div>
                        </div>
                        <div className="text-xs text-gray-400 border-t border-white/[0.06] pt-2">
                          💡 <strong>Survival Tip:</strong> Empathy map aur problem statement sheets me genuine observations likho; creative prototypes ko full credit milta hai!
                        </div>
                        <button onClick={() => sendQuery('Dr. Shweta Sharma ke baare me batao', true)} className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold shadow cursor-pointer">
                          View Complete Dossier in Chat 💬
                        </button>
                      </div>
                    </div>

                    {/* 7. MR. ROHIT PRATAP SINGH */}
                    <div className="p-6 rounded-3xl bg-gradient-to-br from-indigo-950/30 via-[#090d18]/90 to-[#060912]/92 glossy-accent-sheen border border-indigo-500/30 shadow-2xl flex flex-col md:flex-row gap-6 items-start">
                      <div className="w-full md:w-52 h-56 rounded-2xl bg-black/40 border border-white/10 flex-shrink-0 flex flex-col items-center justify-center p-4 text-center">
                        <span className="text-5xl mb-2">🌐</span>
                        <span className="text-xs font-bold text-indigo-300">Web Design Workshop</span>
                        <span className="text-[10px] text-gray-400">Section CSE-8</span>
                        <span className="mt-2 text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">KC-509 Lab</span>
                      </div>
                      <div className="space-y-3 flex-1">
                        <div className="flex items-start justify-between flex-wrap gap-2">
                          <div>
                            <div className="inline-flex px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 text-[10px] font-bold uppercase">
                              Web Designing Workshop I (25VA151 in KC-509)
                            </div>
                            <h4 className="text-xl font-bold text-white mt-1">Mr. Rohit Pratap Singh (RPS)</h4>
                            <p className="text-xs text-gray-400">Workshop Instructor | Applied Computing</p>
                          </div>
                        </div>
                        <p className="text-xs text-indigo-200/90 italic bg-indigo-500/10 p-2.5 rounded-xl border border-indigo-500/20">
                          &ldquo;HTML5, modern CSS styling aur responsive UI layout building ka hands-on studio experience!&rdquo; 🌐🎨
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-gray-300">
                          <div>🌐 <strong>Subject:</strong> Web Designing Workshop I (25VA151)</div>
                          <div>🖥️ <strong>Lab Location:</strong> KC-509 Computer Lab</div>
                          <div>⚡ <strong>Domain:</strong> Modern Frontend, Flexbox, Grid &amp; CSS</div>
                          <div>🕒 <strong>Lab Timings:</strong> Wed &amp; Fri Periods VII &amp; VIII</div>
                        </div>
                        <div className="text-xs text-gray-400 border-t border-white/[0.06] pt-2">
                          💡 <strong>Survival Tip:</strong> Clean visual hierarchy banao, mobile responsiveness check karo, aur mini-portfolio ready rakho!
                        </div>
                        <button onClick={() => sendQuery('Mr. Rohit Pratap Singh ke baare me batao', true)} className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow cursor-pointer">
                          View Complete Dossier in Chat 💬
                        </button>
                      </div>
                    </div>

                    {/* 8. MR. MAYANK MITTAL */}
                    <div className="p-6 rounded-3xl bg-gradient-to-br from-teal-950/30 via-[#090d18]/90 to-[#060912]/92 glossy-accent-sheen border border-teal-500/30 shadow-2xl flex flex-col md:flex-row gap-6 items-start">
                      <div className="w-full md:w-52 h-56 rounded-2xl bg-black/40 border border-white/10 flex-shrink-0 flex flex-col items-center justify-center p-4 text-center">
                        <span className="text-5xl mb-2">⚡</span>
                        <span className="text-xs font-bold text-teal-300">C++ Lab Group 2</span>
                        <span className="text-[10px] text-gray-400">Section CSE-8</span>
                        <span className="mt-2 text-[10px] font-mono px-2 py-0.5 rounded bg-teal-500/10 text-teal-300 border border-teal-500/20">KCLG-06 Lab</span>
                      </div>
                      <div className="space-y-3 flex-1">
                        <div className="flex items-start justify-between flex-wrap gap-2">
                          <div>
                            <div className="inline-flex px-2.5 py-0.5 rounded-full bg-teal-500/20 text-teal-300 text-[10px] font-bold uppercase">
                              Computer Science • Programming in C++ Lab Group-2 (25CS151 in KCLG-06)
                            </div>
                            <h4 className="text-xl font-bold text-white mt-1">Mr. Mayank Mittal (MML)</h4>
                            <p className="text-xs text-gray-400">Assistant Professor | Computer Science &amp; Engineering</p>
                          </div>
                        </div>
                        <p className="text-xs text-teal-200/90 italic bg-teal-500/10 p-2.5 rounded-xl border border-teal-500/20">
                          &ldquo;KCLG-06 lab me har student ke terminal pe jakar bug solve karne wale dedicated guide!&rdquo; 🔍💻
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-gray-300">
                          <div>🖥️ <strong>Subject:</strong> Programming in C++ Lab (Group 2)</div>
                          <div>📍 <strong>Lab Location:</strong> KCLG-06 (KC Ground)</div>
                          <div>⚡ <strong>Domain:</strong> Algorithmic edge cases &amp; Error analysis</div>
                          <div>🕒 <strong>Lab Timing:</strong> Monday Periods VII &amp; VIII (14:00 - 15:40)</div>
                        </div>
                        <div className="text-xs text-gray-400 border-t border-white/[0.06] pt-2">
                          💡 <strong>Survival Tip:</strong> Syntax errors se ghabrao mat, terminal par code run karke check karo, aur code comments add karo!
                        </div>
                        <button onClick={() => sendQuery('Mr. Mayank Mittal ke baare me batao', true)} className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-semibold shadow cursor-pointer">
                          View Complete Dossier in Chat 💬
                        </button>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    {/* 1. DR. PRERANA MOHAPATRA */}
                <div className="p-6 rounded-3xl bg-gradient-to-br from-emerald-950/30 via-[#090d18]/90 to-[#060912]/92 glossy-accent-sheen border border-emerald-500/30 shadow-2xl flex flex-col md:flex-row gap-6 items-start">
                  <div className="w-full md:w-52 flex-shrink-0 flex flex-col gap-2.5">
                    <div className="w-full h-60 rounded-2xl bg-black/50 border border-white/10 overflow-hidden">
                      <img src={prernaPhotoTab === 'profile' ? '/prerna1.jpeg' : '/prerna2.jpeg'} alt="Dr. Prerana Mohapatra" className="w-full h-full object-cover" />
                    </div>
                    <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-black/40 border border-white/10 text-[11px] font-semibold text-center">
                      <button onClick={() => setPrernaPhotoTab('profile')} className={`py-1 rounded-lg cursor-pointer ${prernaPhotoTab === 'profile' ? 'bg-emerald-600 text-white' : 'text-gray-400'}`}>🎓 Academic</button>
                      <button onClick={() => setPrernaPhotoTab('radiant')} className={`py-1 rounded-lg cursor-pointer ${prernaPhotoTab === 'radiant' ? 'bg-teal-600 text-white' : 'text-gray-400'}`}>✨ Portrait</button>
                    </div>
                  </div>
                  <div className="space-y-3 flex-1">
                    <div className="flex items-start justify-between flex-wrap gap-2">
                      <div>
                        <div className="inline-flex px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold uppercase">Electrical Engineering (25EL101) • Class Mentor-1</div>
                        <h4 className="text-xl font-bold text-white mt-1">Dr. Prerana Mohapatra (PRM)</h4>
                        <p className="text-xs text-gray-400">Assistant Professor | Electrical &amp; Electronics Engineering</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <a href="https://www.linkedin.com/in/dr-prerana-mohapatra-227563147" target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 rounded-xl bg-[#0077b5]/20 text-blue-300 border border-[#0077b5]/30 text-xs font-semibold">in LinkedIn ↗</a>
                        <a href="https://www.instagram.com/prerana_mohapatra?rpxt=MWR5YmpnZ20zaXNsZg==" target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 rounded-xl bg-pink-500/20 text-pink-300 border border-pink-500/30 text-xs font-semibold">📷 Instagram ↗</a>
                      </div>
                    </div>
                    <p className="text-xs text-emerald-200/90 italic bg-emerald-500/10 p-2.5 rounded-xl border border-emerald-500/20">
                      &ldquo;Effortlessly graceful, soft-spoken, aur class me unmatched academic brilliance!&rdquo; 📚💫
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-gray-300">
                      <div>🎓 <strong>Ph.D:</strong> Power Electronics (NIT Rourkela, 9.21 CGPA)</div>
                      <div>📘 <strong>M.Tech / Dual:</strong> Power Systems (ITER, 9.64 CGPA)</div>
                      <div>🥇 <strong>B.Tech:</strong> EEE (SOA University, 9.65 CGPA)</div>
                      <div>🚪 <strong>Cabin:</strong> Aryabhatta 3rd Floor (EEE Wing)</div>
                    </div>
                    <div className="text-xs text-gray-400 border-t border-white/[0.06] pt-2">
                      💡 <strong>Survival Tip:</strong> Pay genuine attention, maintain class decorum, and ask thoughtful questions—her polite demeanor makes doubt-clearing stress-free!
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button onClick={() => sendQuery('Dr. Prerana Mohapatra ka profile dikhao', true)} className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow cursor-pointer">
                        View Complete Dossier in Chat 💬
                      </button>
                      <button type="button" onClick={() => setCurrentWindow('cabin')} className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-emerald-200 text-xs font-semibold cursor-pointer transition">
                        🧭 Locate Cabin Photo
                      </button>
                    </div>
                  </div>
                </div>

                {/* 2. DR. DIVYANSHI SHARMA */}
                <div className="p-6 rounded-3xl bg-gradient-to-br from-teal-950/30 via-[#090d18]/90 to-[#060912]/92 glossy-accent-sheen border border-teal-500/30 shadow-2xl flex flex-col md:flex-row gap-6 items-start">
                  <div className="w-full md:w-52 flex-shrink-0 flex flex-col gap-2.5">
                    <div className="w-full h-60 rounded-2xl bg-black/50 border border-white/10 overflow-hidden">
                      <img src={divyanshiPhotoTab === 'profile' ? '/divyanshi1.jpeg' : '/divyanshi2.jpeg'} alt="Dr. Divyanshi Sharma" className="w-full h-full object-cover" />
                    </div>
                    <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-black/40 border border-white/10 text-[11px] font-semibold text-center">
                      <button onClick={() => setDivyanshiPhotoTab('profile')} className={`py-1 rounded-lg cursor-pointer ${divyanshiPhotoTab === 'profile' ? 'bg-teal-600 text-white' : 'text-gray-400'}`}>🌸 Profile</button>
                      <button onClick={() => setDivyanshiPhotoTab('desk')} className={`py-1 rounded-lg cursor-pointer ${divyanshiPhotoTab === 'desk' ? 'bg-emerald-600 text-white' : 'text-gray-400'}`}>💼 Work Desk</button>
                    </div>
                  </div>
                  <div className="space-y-3 flex-1">
                    <div className="flex items-start justify-between flex-wrap gap-2">
                      <div>
                        <div className="inline-flex px-2.5 py-0.5 rounded-full bg-teal-500/20 text-teal-300 text-[10px] font-bold uppercase">Environmental Studies (25AS103) • Class Mentor-2</div>
                        <h4 className="text-xl font-bold text-white mt-1">Dr. Divyanshi Sharma (DSH)</h4>
                        <p className="text-xs text-gray-400">Assistant Professor | Applied Sciences &amp; Humanities</p>
                      </div>
                      <a href="https://www.linkedin.com/in/dr-divyanshi-sharma-53606b73" target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 rounded-xl bg-[#0077b5]/20 text-blue-300 border border-[#0077b5]/30 text-xs font-semibold">in LinkedIn ↗</a>
                    </div>
                    <p className="text-xs text-teal-200/90 italic bg-teal-500/10 p-2.5 rounded-xl border border-teal-500/20">
                      &ldquo;The warmest soul on campus—endlessly patient, genuinely caring, aur har student ki ultimate guardian angel.&rdquo; 🌸💚
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-gray-300">
                      <div>🎓 <strong>Education:</strong> Ph.D. in Organic Chemistry</div>
                      <div>🏫 <strong>Schooling:</strong> AKP Inter College, Hapur</div>
                      <div>⏳ <strong>Experience:</strong> 15+ Years at ABES (PIET, GBIT, SSV)</div>
                      <div>🌿 <strong>Domain:</strong> Applied Chemistry &amp; Green Sustainability</div>
                    </div>
                    <div className="text-xs text-gray-400 border-t border-white/[0.06] pt-2">
                      💡 <strong>Survival Tip:</strong> Sincere raho, lab files time pe do, aur honesty maintain karo—she values genuine efforts over fake excuses!
                    </div>
                    <button onClick={() => sendQuery('Dr. Divyanshi Sharma ke baare me batao', true)} className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-semibold shadow cursor-pointer">
                      View Complete Dossier in Chat 💬
                    </button>
                  </div>
                </div>

                {/* 3. PROF. SHIVAM MITTAL */}
                <div className="p-6 rounded-3xl bg-gradient-to-br from-indigo-950/40 via-[#090d18]/90 to-[#060912]/92 glossy-accent-sheen border border-indigo-500/30 shadow-2xl flex flex-col md:flex-row gap-6 items-start">
                  <div className="w-full md:w-52 h-60 rounded-2xl bg-black/50 border border-white/10 overflow-hidden flex-shrink-0">
                    <img src="/shivam.jpeg" alt="Prof. Shivam Mittal" className="w-full h-full object-cover" />
                  </div>
                  <div className="space-y-3 flex-1">
                    <div className="flex items-start justify-between flex-wrap gap-2">
                      <div>
                        <div className="inline-flex px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 text-[10px] font-bold uppercase">The Alma Mater Specialist • CSE</div>
                        <h4 className="text-xl font-bold text-white mt-1">Prof. Shivam Mittal</h4>
                        <p className="text-xs text-gray-400">Assistant Professor | Computer Science &amp; Engineering</p>
                      </div>
                      <a href="https://www.linkedin.com/in/shivam-mittal-408a31210" target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 rounded-xl bg-[#0077b5]/20 text-blue-300 border border-[#0077b5]/30 text-xs font-semibold">in LinkedIn ↗</a>
                    </div>
                    <p className="text-xs text-indigo-200/90 italic bg-indigo-500/10 p-2.5 rounded-xl border border-indigo-500/20">
                      &ldquo;Jis college se padhai shuru ki, wahi podium sambhal liya—The Ultimate Campus Loyalty Loop!&rdquo; 🔄🏫
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-gray-300">
                      <div>🎓 <strong>M.Tech:</strong> CSE (ABES, 2024–2026, 8.6 Grade)</div>
                      <div>⚙️ <strong>B.Tech:</strong> CSE (ABESIT, 2020–2024, 7.6 Grade)</div>
                      <div>✈️ <strong>Ex-Corporate:</strong> Auditor @ Cleartrip (1 yr 1 mo)</div>
                      <div>🤫 <strong>12th Board:</strong> &ldquo;Clear ho gaya, bas number mat poochna!&rdquo;</div>
                    </div>
                    <div className="text-xs text-gray-400 border-t border-white/[0.06] pt-2">
                      💡 <strong>Survival Tip:</strong> Faltu ke bahane mat banao—jo bahane tum soch rahe ho, wo unhone khud isi campus me invent kiye the!
                    </div>
                    <button onClick={() => sendQuery('Prof. Shivam Mittal ki lore batao', true)} className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow cursor-pointer">
                      View Complete Dossier in Chat 💬
                    </button>
                  </div>
                </div>

                {/* 4. PROF. VIMAL SRIVASTAVA */}
                <div className="p-6 rounded-3xl bg-gradient-to-br from-blue-950/40 via-[#090d18]/90 to-[#060912]/92 glossy-accent-sheen border border-blue-500/30 shadow-2xl flex flex-col md:flex-row gap-6 items-start">
                  <div className="w-full md:w-52 flex-shrink-0 flex flex-col gap-2.5">
                    <div className="w-full h-60 rounded-2xl bg-black/50 border border-white/10 overflow-hidden">
                      <img src={vimalPhotoTab === 'formal' ? '/vimal1.jpeg' : '/vimal2.jpeg'} alt="Prof. Vimal Srivastava" className="w-full h-full object-cover" />
                    </div>
                    <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-black/40 border border-white/10 text-[11px] font-semibold text-center">
                      <button onClick={() => setVimalPhotoTab('formal')} className={`py-1 rounded-lg cursor-pointer ${vimalPhotoTab === 'formal' ? 'bg-blue-600 text-white' : 'text-gray-400'}`}>👔 Study Mode</button>
                      <button onClick={() => setVimalPhotoTab('chill')} className={`py-1 rounded-lg cursor-pointer ${vimalPhotoTab === 'chill' ? 'bg-indigo-600 text-white' : 'text-gray-400'}`}>⚡ Chill Zone</button>
                    </div>
                  </div>
                  <div className="space-y-3 flex-1">
                    <div className="flex items-start justify-between flex-wrap gap-2">
                      <div>
                        <div className="inline-flex px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 text-[10px] font-bold uppercase">Mathematics Heavyweight • FLAS (25AS102)</div>
                        <h4 className="text-xl font-bold text-white mt-1">Prof. Vimal Srivastava (VSV)</h4>
                        <p className="text-xs text-gray-400">Mathematics Professor | Applied Sciences &amp; Humanities</p>
                      </div>
                      <a href="https://www.linkedin.com/in/vimal-srivastava-9585a5265" target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 rounded-xl bg-[#0077b5]/20 text-blue-300 border border-[#0077b5]/30 text-xs font-semibold">in LinkedIn ↗</a>
                    </div>
                    <p className="text-xs text-blue-200/90 italic bg-blue-500/10 p-2.5 rounded-xl border border-blue-500/20">
                      &ldquo;Derivations pe zero compromise, but off-topic roast aur comedy timing is pure peak entertainment!&rdquo; 🎙️⚡<br />
                      <strong className="text-white mt-1 block">Signature Catchphrase: <em>&ldquo;Are you getting it?!&rdquo;</em></strong>
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-gray-300">
                      <div>🎓 <strong>Qualifications:</strong> Ph.D. &amp; M.Sc. in Mathematics</div>
                      <div>🎯 <strong>National Exams:</strong> GATE &amp; UGC NET Qualified</div>
                      <div>⏳ <strong>Experience:</strong> 21+ Years (ABES &amp; ABESIT)</div>
                      <div>🤖 <strong>Tech Interests:</strong> Numerical Analysis &amp; Machine Learning</div>
                    </div>
                    <div className="text-xs text-gray-400 border-t border-white/[0.06] pt-2">
                      💡 <strong>Survival Tip:</strong> Stay alert, respond to <em>&ldquo;Are you getting it?&rdquo;</em>, and maintain clean derivation notebooks!
                    </div>
                    <button onClick={() => sendQuery('Prof. Vimal Srivastava ke baare me batao', true)} className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow cursor-pointer">
                      View Complete Dossier in Chat 💬
                    </button>
                  </div>
                </div>

                {/* 5. DR. KARTIKA MAHESHWARI */}
                <div className="p-6 rounded-3xl bg-gradient-to-br from-pink-950/30 via-[#090d18]/90 to-[#060912]/92 glossy-accent-sheen border border-pink-500/30 shadow-2xl flex flex-col md:flex-row gap-6 items-start">
                  <div className="w-full md:w-52 h-60 rounded-2xl bg-black/40 border border-white/10 flex-shrink-0 overflow-hidden">
                    <img src="/kartika.jpeg" alt="Prof. Kartika Maheshwari" className="w-full h-full object-cover" />
                  </div>
                  <div className="space-y-3 flex-1">
                    <div className="flex items-start justify-between flex-wrap gap-2">
                      <div>
                        <div className="inline-flex px-2.5 py-0.5 rounded-full bg-pink-500/20 text-pink-300 text-[10px] font-bold uppercase">Featured Faculty • Applied Physics (25AS101)</div>
                        <h4 className="text-xl font-bold text-white mt-1">Dr. Kartika Maheshwari (KM)</h4>
                        <p className="text-xs text-gray-400">Senior Assistant Professor | Applied Sciences &amp; Humanities</p>
                      </div>
                      <a href="https://www.linkedin.com/in/kartika-maheshwari-36178517b" target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 rounded-xl bg-[#0077b5]/20 text-blue-300 border border-[#0077b5]/30 text-xs font-semibold">in LinkedIn ↗</a>
                    </div>
                    <p className="text-xs text-pink-200/90 italic bg-pink-500/10 p-2.5 rounded-xl border border-pink-500/20">
                      &ldquo;Sweetest smile in the faculty lounge, sharpest red pen in the exam hall.&rdquo; ☕✍️
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-gray-300">
                      <div>🚗 <strong>Vibe:</strong> Cruises in her trusty Tata Tigor!</div>
                      <div>🎓 <strong>Ph.D:</strong> Material Science (DTU, 2017)</div>
                      <div>📚 <strong>Education:</strong> M.Sc. Physics (RKD College)</div>
                      <div>🏫 <strong>Experience:</strong> Over 15+ Years at ABES</div>
                    </div>
                    <div className="text-xs text-gray-400 border-t border-white/[0.06] pt-2">
                      💡 <strong>Survival Tip:</strong> Neat ray diagrams banao, proper quantum derivations likho, aur numerical answers ke aage unit likhna mat bhoolna!
                    </div>
                    <button onClick={() => sendQuery('Prof. Kartika Maheshwari ke baare me batao', true)} className="px-4 py-2 rounded-xl bg-pink-600 hover:bg-pink-500 text-white text-xs font-semibold shadow cursor-pointer">
                      View Classroom Survival Guide 💬
                    </button>
                  </div>
                </div>

                {/* 6. MS. SHAILJA VARSHNEY */}
                <div className="p-6 rounded-3xl bg-gradient-to-br from-purple-950/30 via-[#090d18]/90 to-[#060912]/92 glossy-accent-sheen border border-purple-500/30 shadow-2xl flex flex-col md:flex-row gap-6 items-start">
                  <div className="w-full md:w-52 flex-shrink-0 flex flex-col gap-2.5">
                    <div className="w-full h-60 rounded-2xl bg-black/50 border border-white/10 overflow-hidden">
                      <img src={shailjaPhotoTab === 'campus' ? '/shailja1.jpeg' : '/shailja2.jpeg'} alt="Ms. Shailja Varshney" className="w-full h-full object-cover" />
                    </div>
                    <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-black/40 border border-white/10 text-[11px] font-semibold text-center">
                      <button onClick={() => setShailjaPhotoTab('campus')} className={`py-1 rounded-lg cursor-pointer ${shailjaPhotoTab === 'campus' ? 'bg-purple-600 text-white' : 'text-gray-400'}`}>🏛️ Campus</button>
                      <button onClick={() => setShailjaPhotoTab('aesthetic')} className={`py-1 rounded-lg cursor-pointer ${shailjaPhotoTab === 'aesthetic' ? 'bg-pink-600 text-white' : 'text-gray-400'}`}>✨ Aesthetic</button>
                    </div>
                  </div>
                  <div className="space-y-3 flex-1">
                    <div className="flex items-start justify-between flex-wrap gap-2">
                      <div>
                        <div className="inline-flex px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 text-[10px] font-bold uppercase">Computer Science • C &amp; C++ Programming (25CS101)</div>
                        <h4 className="text-xl font-bold text-white mt-1">Ms. Shailja Varshney (SHV)</h4>
                        <p className="text-xs text-gray-400">Assistant Professor | Computer Science &amp; Engineering</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <a href="https://www.linkedin.com/in/shailja-varshney-778ab91b5" target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 rounded-xl bg-[#0077b5]/20 text-blue-300 border border-[#0077b5]/30 text-xs font-semibold">in LinkedIn ↗</a>
                        <a href="https://www.instagram.com/varshney.shailja?vrfl=MXkyMjJyY2NpZWo2OA==" target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 rounded-xl bg-pink-500/20 text-pink-300 border border-pink-500/30 text-xs font-semibold">📷 Instagram ↗</a>
                      </div>
                    </div>
                    <p className="text-xs text-purple-200/90 italic bg-purple-500/10 p-2.5 rounded-xl border border-purple-500/20">
                      &ldquo;Slides strictly line-by-line, syllabus bilkul by-heart, aur 24/7 aesthetic reel creator energy!&rdquo; 🎬📖
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-gray-300">
                      <div>🎓 <strong>M.Tech:</strong> CSE (AMU, 8.8 CGPA)</div>
                      <div>⚙️ <strong>B.Tech:</strong> CSE (Mangalayatan, 88%)</div>
                      <div>🏛️ <strong>ABES:</strong> Mar 2025 – Present</div>
                      <div>🚪 <strong>Cabin:</strong> KC 3rd Floor (Opp. Physics Lab)</div>
                    </div>
                    <div className="text-xs text-gray-400 border-t border-white/[0.06] pt-2">
                      💡 <strong>Survival Tip:</strong> PPT ki exact lines likho, unscripted edge-case coding doubts mat pucho, aur slide transitions pe nod karo!
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button onClick={() => sendQuery('Ms. Shailja Varshney ke baare me batao', true)} className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold shadow cursor-pointer">
                        View Complete Dossier in Chat 💬
                      </button>
                      <button type="button" onClick={() => setCurrentWindow('cabin')} className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-purple-200 text-xs font-semibold cursor-pointer transition">
                        🧭 Locate Cabin Photo
                      </button>
                    </div>
                  </div>
                </div>

                {/* 7. MR. RAHUL SINGH */}
                <div className="p-6 rounded-3xl bg-gradient-to-br from-blue-950/30 via-[#090d18]/90 to-[#060912]/92 glossy-accent-sheen border border-blue-500/30 shadow-2xl flex flex-col md:flex-row gap-6 items-start">
                  <div className="w-full md:w-52 h-60 rounded-2xl bg-black/40 border border-white/10 flex-shrink-0 overflow-hidden shadow-[0_0_15px_rgba(59,130,246,0.15)]">
                    <img src="/rahul_singh.jpeg" alt="Mr. Rahul Singh" className="w-full h-full object-cover object-top" />
                  </div>
                  <div className="space-y-3 flex-1">
                    <div className="flex items-start justify-between flex-wrap gap-2">
                      <div>
                        <div className="inline-flex px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 text-[10px] font-bold uppercase">Essentials of AI (25AI101) • Class Mentor-3</div>
                        <h4 className="text-xl font-bold text-white mt-1">Mr. Rahul Singh (RS)</h4>
                        <p className="text-xs text-gray-400">Assistant Professor | Artificial Intelligence</p>
                      </div>
                    </div>
                    <p className="text-xs text-blue-200/90 italic bg-blue-500/10 p-2.5 rounded-xl border border-blue-500/20">
                      &ldquo;AI human developers ko replace nahi karega, par AI smartly use karne wale engineer sabse aage rahenge.&rdquo; 🧠🤖
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-gray-300">
                      <div>🐍 <strong>Core Stack:</strong> Python &amp; Intelligent Agents</div>
                      <div>🔍 <strong>Algos:</strong> A*, BFS/DFS &amp; State-Space</div>
                      <div>🧠 <strong>Focus:</strong> Knowledge Representation</div>
                      <div>🚪 <strong>Cabin:</strong> Aryabhatta 1st Floor (Inside Dotted Glass Door)</div>
                    </div>
                    <div className="text-xs text-gray-400 border-t border-white/[0.06] pt-2">
                      💡 <strong>Survival Tip:</strong> Python practicals aur search algorithm graphs step-by-step solve karo—internals me full marks milenge!
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button onClick={() => sendQuery('Mr. Rahul Singh ke baare me batao', true)} className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow cursor-pointer transition">
                        View Classroom Survival Guide 💬
                      </button>
                      <button type="button" onClick={() => setCurrentWindow('cabin')} className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-sky-200 text-xs font-semibold cursor-pointer transition">
                        🧭 Locate Cabin Photo
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}

              </div>
            </div>
          )}

          {/* VIEW: FUTURISTIC PAPERS HUB STUDIO (MT-1, MT-2 & LAST-YEAR END-TERM PYQs) */}
          {currentWindow === 'papers' && (
            <PapersHubStudio
              papers={ALL_PAPERS}
              selectedTerm={selectedTerm}
              onSelectTerm={(term) => {
                setSelectedTerm(term);
                trackLiveActivity('Papers Term Tab', `Switched tab to ${term.toUpperCase()}`, 'papers');
              }}
              revisedPapersMap={revisedPapersMap}
              onToggleRevised={(paperId) => {
                const paperObj = ALL_PAPERS.find((p) => p.id === paperId);
                togglePaperRevised(paperId);
                trackLiveActivity('Paper Revision Tracker', `Toggled revised: ${paperObj?.short || paperId}`, 'papers');
              }}
              paperSearch={paperSearch}
              onPaperSearchChange={setPaperSearch}
              tileUploads={tileUploads}
              isBoss={isBoss}
              userSection={currentUser?.section}
              onDeleteUpload={handleDeleteUpload}
              onOpenUploadModal={handleOpenUploadModal}
              onSendQuery={sendQuery}
              onBack={handleStepBackOrHome}
            />
          )}

          {/* VIEW: CHAT VIEW (AIRY EDITORIAL CONVERSATION WORKSPACE) */}
          {currentWindow === 'chat' && (
            <div className="flex-1 w-full h-full overflow-y-auto px-3 sm:px-6 md:px-8 py-4 sm:py-6 flex justify-center relative">
              <div className="w-full max-w-3xl space-y-4 sm:space-y-5 pb-8 sm:pb-24 animate-in fade-in duration-200">
                {activeSession?.messages.length === 0 && !streamingText && (
                  <div className="flex flex-col items-center justify-center min-h-[45vh] sm:min-h-[55vh] text-center space-y-5 px-2 live-stagger-1">
                    <div className="w-11 h-11 rounded-2xl bg-white/[0.06] border border-white/15 flex items-center justify-center text-sky-300">
                      <IconSparkles className="w-5 h-5" />
                    </div>
                    <div className="space-y-1.5">
                      <h3 className="text-xl font-semibold tracking-[-0.02em] text-white">
                        {currentUser ? `Ask anything, ${currentUser.name.split(' ')[0]}.` : 'Campus AI'}
                      </h3>
                      <p className="text-[13px] text-slate-400 max-w-sm mx-auto leading-relaxed">
                        Papers, schedule, attendance, or uploaded notes.
                      </p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full max-w-lg text-left">
                      {[
                        { title: 'C++ Assignment 2 & 3', q: 'C++ Assignment 2 & 3 Solved 💻', icon: <IconChecklist className="w-4 h-4 text-emerald-300" /> },
                        { title: 'Solve AI MT-2 Paper', q: 'Solve full AI MT2 paper', icon: <IconPapers className="w-4 h-4 text-indigo-300" /> },
                        { title: 'Safe Bunk & 75% Rule', q: 'Safe bunk & SGPA kaise check karu? 🧮', icon: <IconShield className="w-4 h-4 text-amber-300" /> },
                        { title: 'Canteen Menu Rates', q: "Tea Men's Cafe (College Upper Canteen) ka menu dikhao ☕", icon: <IconClock className="w-4 h-4 text-sky-300" /> },
                      ].map((item) => (
                        <button
                          key={item.title}
                          type="button"
                          onClick={() => sendQuery(item.q, true)}
                          className="modern-tile p-3.5 rounded-2xl text-left flex items-center gap-3 cursor-pointer"
                        >
                          <span className="w-8 h-8 rounded-xl bg-white/[0.06] flex items-center justify-center flex-shrink-0">{item.icon}</span>
                          <span className="text-[13px] font-medium text-white">{item.title}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {activeSession?.messages.map((msg, index) => (
                  <div key={index} className={`flex gap-2.5 sm:gap-3.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    {msg.role === 'assistant' && (
                      <div className="w-7 h-7 rounded-xl bg-[#0B1528] border border-sky-400/45 flex-shrink-0 flex items-center justify-center text-[10px] font-black text-white mt-0.5">
                        ikA
                      </div>
                    )}
                    <div className={`max-w-[90%] md:max-w-[84%] rounded-2xl px-3.5 sm:px-5 py-3 sm:py-3.5 ${msg.role === 'user' ? `${accentBg} text-white font-medium rounded-tr-sm shadow-[0_6px_20px_-6px_var(--theme-glow)] border border-white/25` : 'bg-[#0B1222]/94 backdrop-blur-xl border border-white/15 shadow-[0_12px_32px_rgba(0,0,0,0.65)] text-white'}`}>
                      {msg.role === 'user' ? (
                        <div className="space-y-1.5">
                          {msg.attachmentLabel && (
                            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-black/35 border border-white/25 text-[11px] font-mono text-white/95">
                              <span>{msg.attachmentLabel}</span>
                            </div>
                          )}
                          <p className="text-sm font-medium">{msg.content}</p>
                        </div>
                      ) : (
                        <FormattedMessage
                          text={msg.content}
                          onSelectSuggestion={handleSelectSuggestionStable}
                          onOpenCertificate={handleOpenCertStable}
                          currentUser={currentUser}
                          tileUploads={allDisplayUploads}
                          portalTheme={activePortalTheme}
                        />
                      )}
                    </div>
                  </div>
                ))}
                {streamingText && (
                  <div className="flex gap-3.5 justify-start">
                    <div className={`w-7 h-7 rounded-xl ${ikaRedBlackBox} flex-shrink-0 flex items-center justify-center text-[10px] font-black mt-0.5`}>ikA</div>
                    <div className="glossy-panel !bg-[#080a12]/[0.95] max-w-[90%] md:max-w-[84%] rounded-2xl px-4 sm:px-5 py-3.5 border border-[var(--theme-border-hover)] shadow-[0_14px_38px_rgba(0,0,0,0.88)] text-white">
                      <FormattedMessage
                        text={streamingText}
                        onSelectSuggestion={handleSelectSuggestionStable}
                        onOpenCertificate={handleOpenCertStable}
                        currentUser={currentUser}
                        tileUploads={allDisplayUploads}
                        portalTheme={activePortalTheme}
                        isStreaming
                      />
                      <span
                        aria-hidden="true"
                        className="inline-flex items-center gap-1.5 mt-1.5 text-[11px] font-mono text-emerald-300/90"
                      >
                        <span className="inline-block w-2 h-3.5 rounded-sm bg-emerald-400 animate-pulse align-middle" />
                        <span className="opacity-75">Writing line by line...</span>
                      </span>
                    </div>
                  </div>
                )}
                {isLoading && !streamingText && (
                  <InteractiveThinkingIndicator query={activeThinkingQuery} portalTheme={activePortalTheme} />
                )}
                <div ref={messagesEndRef} />
              </div>
            </div>
          )}

          {/* VIEW: TIMETABLE + OFFICIAL ACADEMIC CALENDAR & SYLLABUS PDFs */}
          {currentWindow === 'timetable' && (
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 flex justify-center w-full">
              <div className="w-full max-w-4xl laptop-campus-content-back space-y-5 animate-in fade-in duration-200 pb-10">
                <ViewHeader
                  title={
                    isCSE8
                      ? 'Section CSE-8 Weekly Timetable & Calendar'
                      : isCommonOtherCse
                      ? 'All-CSE Academic Calendar & Schedule Hub'
                      : 'Section CSE-2 Weekly Timetable & Calendar'
                  }
                  subtitle={
                    isCSE8
                      ? 'RJ-204 / RJ-205 / RJ-207 • w.e.f. 28.10.2026'
                      : isCommonOtherCse
                      ? 'Section CSE-12 • Shared B.Tech 1st Year CSE Timings, COE Dates & Syllabus'
                      : 'RJ-101 / RJ-102 • TM-07 w.e.f. 08.12.2026 • ODD Sem 2026-27'
                  }
                  onBack={handleStepBackOrHome}
                  rightSlot={
                    isBoss ? (
                      <div className="flex items-center p-0.5 rounded-xl bg-black/55 border border-white/15 text-[11px]">
                        <button
                          type="button"
                          onClick={() => setBossSectionOverride('CSE-2')}
                          className={`px-2.5 py-1 rounded-lg font-semibold transition cursor-pointer ${
                            bossSectionOverride === 'CSE-2' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:text-white'
                          }`}
                        >
                          CSE-2
                        </button>
                        <button
                          type="button"
                          onClick={() => setBossSectionOverride('CSE-8')}
                          className={`px-2.5 py-1 rounded-lg font-semibold transition cursor-pointer ${
                            bossSectionOverride === 'CSE-8' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:text-white'
                          }`}
                        >
                          CSE-8
                        </button>
                        <button
                          type="button"
                          onClick={() => setBossSectionOverride('CSE-12')}
                          className={`px-2.5 py-1 rounded-lg font-semibold transition cursor-pointer ${
                            bossSectionOverride === 'CSE-12' ? 'bg-emerald-600 text-white' : 'text-slate-300 hover:text-white'
                          }`}
                        >
                          CSE-12
                        </button>
                      </div>
                    ) : undefined
                  }
                />
                <TileAttachments
                  tileId="timetable"
                  tileName="Time Table & Schedules"
                  uploads={tileUploads}
                  isBoss={isBoss}
                  userSection={currentUser?.section}
                  onDelete={handleDeleteUpload}
                  onOpenUploadModal={handleOpenUploadModal}
                />
                <div className="glossy-panel p-4 rounded-2xl border border-white/15 flex flex-col gap-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="text-xs font-semibold text-white">
                        Live Semester Milestones ({academicPulse.istDateStr})
                      </div>
                      <p className="text-[11px] text-slate-300">{academicPulse.headline}</p>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/35 text-[10px] font-semibold text-amber-200">
                      COE Notice: Jan 7–31 • Formalities before Jan 7
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-1.5 text-xs font-medium w-full overflow-x-auto pb-1">
                    {academicPulse.milestones.map((ms, idx) => (
                      <React.Fragment key={ms.id}>
                        {idx > 0 && <div className="h-px w-2 bg-white/15 flex-shrink-0" />}
                        {ms.state === 'active' || (ms.id === 'pa2' && academicPulse.countdowns.pa2 <= 10 && ms.state === 'upcoming') ? (
                          <div className="px-2 py-1 rounded-xl bg-sky-500/20 border border-sky-400/45 text-center flex-shrink-0">
                            <span className="text-sky-100 font-semibold block text-[10px] whitespace-nowrap">{ms.label}</span>
                            <span className="text-[9px] text-sky-300 font-mono">
                              {ms.state === 'active' ? 'LIVE' : `${ms.dateLabel} (${ms.daysLeft}d)`}
                            </span>
                          </div>
                        ) : (
                          <div className={`flex flex-col items-center gap-0.5 flex-shrink-0 ${ms.state === 'completed' ? 'opacity-65' : 'opacity-85'}`}>
                            <span
                              className={`w-2.5 h-2.5 rounded-full ${
                                ms.state === 'completed' ? 'bg-emerald-400' : 'bg-amber-400/75'
                              }`}
                            />
                            <span className="text-[10px] text-slate-200 whitespace-nowrap">{ms.label}</span>
                            <span className="text-[9px] font-mono text-slate-400 whitespace-nowrap">{ms.dateLabel}</span>
                          </div>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                </div>

                {/* WEEKLY CLASS TIME TABLE (SECTION ISOLATED, OR COMMON CSE OVERVIEW FOR CSE-12) */}
                {isCommonOtherCse ? (
                  <div className="glossy-panel p-5 rounded-2xl border border-emerald-400/35 bg-gradient-to-br from-emerald-950/30 via-black/60 to-sky-950/25 space-y-3 text-left">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div>
                        <h4 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                          <span>🏛️</span> All-CSE B.Tech 1st Year Common Academic Schedule (Section {activeSection})
                        </h4>
                        <p className="text-xs text-slate-300">
                          Common college hours, Shared Files, End-Sem PYQs, Solved Assignments, Safe Bunk/SGPA &amp; Campus Map
                        </p>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/45 text-[10px] font-mono font-bold text-emerald-200">
                        ALL-CSE COMMON ACCESS
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                      <div className="rounded-xl bg-black/45 border border-white/10 p-3 space-y-1">
                        <div className="text-[10px] font-mono text-amber-300 uppercase">Campus Timings</div>
                        <div className="font-bold text-white">Mon–Fri • 08:50 AM – 04:30 PM</div>
                        <div className="text-[11px] text-slate-300">Short break 10:30–10:40 AM • Mid-day lunch window 12:20–02:00 PM</div>
                      </div>
                      <div className="rounded-xl bg-black/45 border border-white/10 p-3 space-y-1">
                        <div className="text-[10px] font-mono text-emerald-300 uppercase">End-Sem Exam Dates</div>
                        <div className="font-bold text-white">Practicals Jan 7–13 • Theory Jan 13–31</div>
                        <div className="text-[11px] text-slate-300">Exam Form Window: Dec 26–31, 2026 (Common across B.Tech 1st Year CSE)</div>
                      </div>
                      <div className="rounded-xl bg-black/45 border border-white/10 p-3 space-y-1">
                        <div className="text-[10px] font-mono text-sky-300 uppercase">Common Study Resources</div>
                        <div className="font-bold text-white">All 10 Subjects Syllabus &amp; PYQs</div>
                        <div className="text-[11px] text-slate-300">Shared notes, C++/BEE assignments &amp; MT-1/MT-2/End-Sem papers ready</div>
                      </div>
                    </div>
                  </div>
                ) : (() => {
                  const timings = isCSE8 ? CSE8_PERIOD_TIMINGS : CSE2_PERIOD_TIMINGS;
                  const rows = isCSE8 ? CSE8_WEEKLY_SCHEDULE : CSE2_WEEKLY_SCHEDULE;
                  return (
                    <div className="glossy-panel overflow-x-auto rounded-2xl border border-white/15">
                      <table className="w-full text-left text-xs text-gray-300 min-w-[780px]">
                        <thead className="bg-white/[0.04] text-gray-400 uppercase text-[10px] font-semibold border-b border-white/10">
                          <tr>
                            <th className="p-3">Day</th>
                            {timings.map((t) => (
                              <th
                                key={t.id}
                                className={`p-2.5 ${t.isLunch ? 'text-center bg-white/[0.02]' : ''}`}
                              >
                                {t.label}
                                <br />
                                <span className="text-[9px] text-gray-500 font-mono">{t.timeText}</span>
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/[0.06] font-mono text-[11px]">
                          {rows.map((dayRow) => (
                            <tr key={dayRow.dayShort}>
                              <td className="p-3 font-sans font-semibold text-white whitespace-nowrap">
                                {dayRow.dayShort}
                                <br />
                                <span className="text-[9px] font-mono text-gray-400">{dayRow.defaultRoom}</span>
                              </td>
                              {dayRow.slots.map((slot, sIdx) => {
                                if (slot.shortLabel === 'Lunch') {
                                  return (
                                    <td
                                      key={sIdx}
                                      className="p-2.5 text-center text-gray-500 italic bg-white/[0.02]"
                                    >
                                      Lunch
                                    </td>
                                  );
                                }
                                return (
                                  <td
                                    key={sIdx}
                                    colSpan={slot.colSpan || 1}
                                    className={`p-2.5 ${slot.toneClass}`}
                                  >
                                    <span className={slot.colSpan ? 'font-bold' : ''}>{slot.shortLabel}</span>
                                    {slot.faculty && (
                                      <>
                                        <br />
                                        <span className="text-[9px] text-gray-400">
                                          {slot.faculty}
                                          {slot.room && slot.room !== dayRow.defaultRoom ? ` • ${slot.room}` : ''}
                                        </span>
                                      </>
                                    )}
                                  </td>
                                );
                              })}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  );
                })()}

                {/* OFFICIAL PDF DOCUMENTS UNDER TIMETABLE (VIEW & DOWNLOAD) */}
                <div className="glossy-panel p-5 rounded-2xl border border-white/15 space-y-4">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div>
                      <h4 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                        <span>📂</span> Official ABES Documents ({isCommonOtherCse ? 'All-CSE Common' : activeSection})
                      </h4>
                      <p className="text-xs text-slate-300">
                        View right here or download PDF directly
                      </p>
                    </div>
                    <button
                      onClick={() => sendQuery(isCSE8 ? 'CSE-8 ka full timetable aur teachers batao' : 'B.Tech 1st Sem ka full Academic Calendar dikhao 📅', true)}
                      className={`text-xs ${accentText} hover:underline cursor-pointer`}
                    >
                      Ask AI About Schedule ↗
                    </button>
                  </div>

                  {!isCSE8 && !isCommonOtherCse && (
                    <PaperDownloadCard
                      title="📅 ABES Engineering College — Section CSE-2 Official Time Table (TM-07 • w.e.f. 08.12.2026)"
                      filesCsv="/cse2.pdf"
                    />
                  )}

                  {isCSE8 && (
                    <PaperDownloadCard
                      title="📅 ABES Engineering College — Section CSE-8 Official Time Table (w.e.f. 28.10.2026)"
                      filesCsv="/cse8.pdf"
                    />
                  )}

                  <PaperDownloadCard
                    title="📅 ABES Academic Calendar — ODD Semester 2026-27 (Revised on 26.10.2026)"
                    filesCsv="/academic_calendar.pdf"
                  />

                  <PaperDownloadCard
                    title="📘 ABES B.Tech 1st Year Complete Autonomous Syllabus (105 Pages • Sem-I & II)"
                    filesCsv="/btech_syllabus.pdf"
                  />
                </div>
              </div>
            </div>
          )}

          {/* VIEW: STUDENT MOOD SONG PLAYLISTS (SPOTIFY INTERFACE WITH UNLIMITED PLAYLISTS & TASTE ENGINE) */}
          {currentWindow === 'playlists' && (
            <StudentMoodPlaylists
              userName={currentUser?.name}
              onBackToOverview={handleStepBackOrHome}
              playingTrack={playingTrack}
              isTrackPlaying={isTrackPlaying}
              isTrackLoading={isTrackLoading}
              trackError={trackError}
              trackCurrentTime={trackCurrentTime}
              trackDuration={trackDuration}
              trackVolume={trackVolume}
              playPeakMode={playPeakMode}
              loopMode={loopMode}
              isShuffleOn={isShuffleOn}
              sleepTimerLabel={sleepRemainingLabel}
              onCycleLoopMode={cycleLoopMode}
              onToggleShuffle={toggleShuffleMode}
              onSetSleepTimer={handleSetSleepTimer}
              onTogglePeakMode={togglePlayPeakMode}
              onJumpToPeak={jumpToTrackPeak}
              onPlaySongOnSite={playSongOnSite}
              onToggleTrackPlayPause={toggleTrackPlayPause}
              onNextTrack={playNextTrack}
              onPrevTrack={playPrevTrack}
              onSeekTrack={seekTrack}
              onVolumeChange={handleTrackVolumeChange}
              userPlaylists={userPlaylists}
              likedSongs={likedSongs}
              tasteProfile={tasteProfile}
              onCreatePlaylist={createUserPlaylist}
              onRenamePlaylist={renameUserPlaylist}
              onDeletePlaylist={deleteUserPlaylist}
              onToggleSongInPlaylist={toggleSongInUserPlaylist}
              onMovePlaylistSong={moveUserPlaylistSong}
              onClearPlaylist={clearUserPlaylist}
              onToggleLikeSong={toggleLikeSong}
              onResetTasteProfile={resetTasteProfile}
              upNextQueue={upNextQueue}
              playingQueue={playingQueue}
              onEnqueueSong={enqueueSong}
              onRemoveQueuedSong={removeQueuedSong}
              onMoveQueuedSong={moveQueuedSong}
              onClearUpNextQueue={clearUpNextQueue}
              onPlayQueuedItemNow={playQueuedItemNow}
              musicActionToast={musicActionToast}
              offlineCachedSongIds={offlineCachedSongIds}
              onSyncMoodsOffline={syncPreFedMixesOffline}
              offlineSyncStatus={offlineSyncStatus}
              onPlayOfflineInterMix={playOfflineInterMix}
              attachmentsSlot={
                <TileAttachments
                  tileId="playlists"
                  tileName="Playlist Shared Audio & Notes"
                  uploads={tileUploads}
                  isBoss={isBoss}
                  userSection={currentUser?.section}
                  onDelete={handleDeleteUpload}
                  onOpenUploadModal={handleOpenUploadModal}
                />
              }
            />
          )}

          {/* VIEW: GLOBAL P2P MARKETPLACE */}
          {currentWindow === 'marketplace' && (
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 flex justify-center w-full">
              <div className="w-full max-w-4xl laptop-campus-content-back space-y-5 animate-in fade-in duration-200 pb-10">
                <ViewHeader
                  title="P2P Student Marketplace"
                  subtitle="Synced across Laptop & Mobile — type or use form to list items"
                  onBack={handleStepBackOrHome}
                  rightSlot={
                    <>
                      <button onClick={() => setShowSellForm(!showSellForm)} className={`px-3.5 py-1.5 rounded-xl ${accentBg} text-white text-xs font-semibold cursor-pointer`}>{showSellForm ? 'Close Form' : '＋ List Item'}</button>
                      <button onClick={() => { setInput('I want to sell my scientific calculator for 500 no. - 9811223344'); setCurrentWindow('chat'); }} className="glossy-tile px-3 py-1.5 rounded-xl border text-white text-xs font-medium cursor-pointer">Sell via Chat</button>
                    </>
                  }
                />
                <TileAttachments
                  tileId="marketplace"
                  tileName="Marketplace Catalogs & Flyers"
                  uploads={tileUploads}
                  isBoss={isBoss}
                  userSection={currentUser?.section}
                  onDelete={handleDeleteUpload}
                  onOpenUploadModal={handleOpenUploadModal}
                />

                {showSellForm && (
                  <form onSubmit={handleDirectSellSubmit} className="glossy-panel p-5 rounded-2xl border border-emerald-500/30 shadow-xl space-y-4">
                    <h4 className="text-sm font-semibold text-emerald-300">📦 List Your Item for Section Peers</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input type="text" required value={sellTitle} onChange={(e) => setSellTitle(e.target.value)} placeholder="Item Name (e.g. Mini Drafter)" className="bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none" />
                      <input type="text" required value={sellPrice} onChange={(e) => setSellPrice(e.target.value)} placeholder="Price in ₹ (e.g. 250)" className="bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none" />
                      <input type="text" required value={sellContact} onChange={(e) => setSellContact(e.target.value)} placeholder="10-Digit Phone / WhatsApp No." className="bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none" />
                    </div>
                    <button type="submit" className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow cursor-pointer">Publish Listing Live</button>
                  </form>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {marketplaceItems.map((item) => (
                    <div key={item.id} className={`glossy-tile p-5 rounded-2xl border ${item.seized ? 'bg-red-950/25 border-red-500/45' : 'border-white/10'} hover:bg-white/[0.06] transition flex flex-col justify-between space-y-4`}>
                      <div>
                        <div className="flex items-center justify-between flex-wrap gap-1.5">
                          <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md border ${item.seized ? 'bg-red-600 text-white border-red-400' : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'}`}>
                            {item.seized ? '⚡ SEIZED BY BOSS ikA' : item.tag}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <span className="text-base font-bold text-white">{item.price}</span>
                            {isBoss && (
                              <>
                                <button onClick={() => handleSeizeMarketplaceItem(item.id)} className="text-[10px] px-2 py-0.5 rounded bg-red-600/30 hover:bg-red-600 text-red-200 hover:text-white border border-red-500/30 cursor-pointer" title="Seize / Unseize Item">
                                  ⚡ {item.seized ? 'Release' : 'Seize'}
                                </button>
                                <button onClick={() => handleDictateMarketplacePrice(item.id)} className="text-[10px] px-2 py-0.5 rounded bg-amber-600/30 hover:bg-amber-600 text-amber-200 hover:text-white border border-amber-500/30 cursor-pointer" title="Dictate New Price">
                                  💰 Price
                                </button>
                              </>
                            )}
                            {(isBoss || (currentUser && item.sellerId === currentUser.admissionNo)) && (
                              <button onClick={() => handleDeleteMarketplaceItem(item.id)} className="text-xs text-red-400 hover:text-red-300 px-1.5 py-0.5 rounded bg-red-500/10 border border-red-500/20 cursor-pointer" title="Delete Listing">🗑️</button>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-3 mt-3">
                          <span className="text-2xl">{item.icon}</span>
                          <div>
                            <h4 className="font-semibold text-sm text-white leading-snug">{item.title}</h4>
                            <p className="text-xs text-slate-300">👤 Seller: {item.seller}</p>
                            <p className="text-xs text-emerald-400 font-mono mt-0.5">📞 Contact: {item.contact}</p>
                          </div>
                        </div>
                      </div>
                      <button onClick={() => sendQuery(`Connect me with the seller of ${item.title}`, true)} className="w-full py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-xs font-medium text-white transition border border-white/10 cursor-pointer">
                        Get Seller Info in Chat 💬
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* VIEW: PERSONALISED ikA WORLD CARD STUDIO */}
          {currentWindow === 'card_studio' && (
            <PersonalCardStudio
              currentUser={currentUser}
              onBackToOverview={handleStepBackOrHome}
              isBoss={isBoss}
              attachmentsSlot={
                <TileAttachments
                  tileId="personal_cards"
                  tileName="Student Soul Cards & Shared Templates"
                  uploads={tileUploads}
                  isBoss={isBoss}
                  userSection={currentUser?.section}
                  onDelete={handleDeleteUpload}
                  onOpenUploadModal={handleOpenUploadModal}
                />
              }
            />
          )}

          {/* VIEW: NUISANCE CERTIFICATE STUDIO */}
          {currentWindow === 'nuisance_cert' && (
            <NuisanceCertificate
              key={currentUser?.admissionNo || 'guest'}
              currentUser={currentUser}
              messages={activeSession?.messages || []}
              sessions={sessions}
              onBack={handleStepBackOrHome}
              isBoss={isBoss}
            />
          )}

          {/* VIEW: WHATSAPP COPYABLE MESSAGES STUDIO */}
          {currentWindow === 'whatsapp' && (
            <WhatsAppMessagesStudio
              currentUser={currentUser}
              onBackToOverview={handleStepBackOrHome}
              onAskGeminiForCustomTemplate={(prompt) => {
                trackLiveActivity('WhatsApp AI Edit', 'Customizing WhatsApp template via AI', 'whatsapp');
                void sendQuery(prompt, false);
              }}
              onActivity={(feature, what) => trackLiveActivity(feature, what, 'whatsapp')}
            />
          )}

          {/* VIEW: INTERACTIVE 5-BLOCK CABIN NAVIGATOR & ASSIGNMENT TRACKER */}
        {(currentWindow === 'cabin' || currentWindow === 'assignments') && (
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 flex justify-center w-full">
            <div className={`w-full max-w-5xl ${currentWindow === 'assignments' ? 'laptop-campus-content-back-subtle' : 'laptop-campus-content-back'} space-y-6 animate-in fade-in duration-200 pb-12`}>
              <ViewHeader
                title={currentWindow === 'cabin' ? 'ABES 5-Block & Cabin Navigator' : `${activeSection} Assignment Tracker`}
                subtitle={currentWindow === 'cabin' ? 'Interactive Aryabhatta • Bhabha • Raman • Kalpana Chawla (KC 3F) • Ramanujan map' : 'Uploaded assignments, lab sheets & upcoming deadline tracker'}
                onBack={handleStepBackOrHome}
                rightSlot={
                  isBoss ? (
                    <button
                      type="button"
                      onClick={() => handleOpenUploadModal(currentWindow === 'assignments' ? 'assignments' : 'cabin')}
                      className="px-3.5 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/50 text-xs font-bold text-amber-100 shadow-[0_0_16px_-4px_rgba(245,158,11,0.5)] cursor-pointer transition active:scale-95 flex items-center gap-1.5"
                    >
                      <span>{currentWindow === 'assignments' ? '+ Upload Assignment' : '+ Upload Cabin Map'}</span>
                    </button>
                  ) : undefined
                }
              />

              {currentWindow === 'assignments' ? (
                <>
                  <div className="glossy-tile p-4 sm:p-6 rounded-2xl border border-amber-400/20 bg-black/55 backdrop-blur-md space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                          📝 Shared Assignments &amp; Lab Sheets
                        </p>
                        <p className="text-xs text-slate-300 mt-0.5">
                          Every assignment uploaded by Boss (from Home, Papers, or here) automatically appears below.
                        </p>
                      </div>
                    </div>
                    <TileAttachments
                      tileId="assignments"
                      tileName="Assignments & Lab Sheets"
                      uploads={tileUploads}
                      isBoss={isBoss}
                      userSection={currentUser?.section}
                      onDelete={handleDeleteUpload}
                      onOpenUploadModal={handleOpenUploadModal}
                    />
                  </div>

                  <div className="glossy-tile p-5 sm:p-6 rounded-2xl border border-white/10 text-center space-y-3">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/25 text-[11px] font-medium text-amber-300">
                      COE Exam Formalities • Before Jan 7, 2027
                    </div>
                    <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
                      Live Deadline Matrix
                    </h3>
                    <p className="text-xs text-slate-300 leading-relaxed max-w-xl mx-auto">
                      Filing of Examination Form: <span className="text-amber-200 font-semibold">26–31 Dec 2026</span> • End-Term Practicals &amp; ERP Sessional/Practical Marks: <span className="text-amber-200 font-semibold">07–13 Jan 2027</span> • Theory Exams: <span className="text-amber-200 font-semibold">13–31 Jan 2027</span>.
                    </p>
                  </div>
                </>
              ) : (
                <CabinNavigatorStudio
                  onAskAi={(prompt) => {
                    trackLiveActivity('Cabin Navigator → AI', prompt.slice(0, 72), 'cabin');
                    setInput(prompt);
                    setCurrentWindow('chat');
                  }}
                  onActivity={(feature, what) => trackLiveActivity(feature, what, 'cabin')}
                  attachmentsSlot={
                    <TileAttachments
                      tileId="cabin"
                      tileName="Cabin Maps & Floor Guides"
                      uploads={tileUploads}
                      isBoss={isBoss}
                      userSection={currentUser?.section}
                      onDelete={handleDeleteUpload}
                      onOpenUploadModal={handleOpenUploadModal}
                    />
                  }
                />
              )}
            </div>
          </div>
        )}
      {/* VIEW: MODERN FOLDERS EXPLORER (EXPERIMENTS, ASSIGNMENTS, NOTES, PAPERS, SUBJECTS) */}
      {currentWindow === 'folders' && (
        <FoldersExplorer
          uploads={allDisplayUploads}
          isBoss={isBoss}
          bossEmail={isBoss ? currentUser?.email : undefined}
          userSection={currentUser?.section}
          onDelete={isBoss ? handleDeleteUpload : undefined}
          onOpenUploadModal={isBoss ? handleOpenUploadModal : undefined}
          onAskAi={(prompt) => {
            setCurrentWindow('chat');
            void sendQuery(prompt, true);
          }}
          onBackHome={handleStepBackOrHome}
          onOpenPapers={() => setCurrentWindow('papers')}
        />
      )}
      </main>

        {/* PERSISTENT IN-WEBSITE MINI AUDIO BAR & YOUTUBE AUDIO BRIDGE */}
        <div ref={ytContainerRef} className="fixed bottom-0 right-0 w-px h-px opacity-0 pointer-events-none overflow-hidden" aria-hidden="true" />
        {(playingTrack || isTrackLoading) && currentWindow !== 'playlists' && (() => {
          const isPeakActive = Boolean(
            playPeakMode &&
            playingTrack &&
            (playingTrack.durationSec || trackDuration) > 45
          );
          const startSec = isPeakActive ? playingTrack?.peakStartSec || 0 : 0;
          const targetDur = isPeakActive
            ? playingTrack?.clipDurationSec || 131
            : Math.max(1, trackDuration || playingTrack?.durationSec || 180);
          const curDisplay = isPeakActive
            ? Math.max(0, Math.min(targetDur, trackCurrentTime - startSec))
            : Math.min(targetDur, trackCurrentTime);

          return (
          <div className="flex-shrink-0 glossy-bar border-t border-white/[0.1] px-3 sm:px-6 py-1.5 z-30 relative">
            {isMiniQueueOpen && (
              <div
                data-testid="mini-queue-popover"
                className="absolute bottom-full left-3 right-3 sm:left-auto sm:right-6 sm:w-[390px] mb-2 rounded-2xl bg-[#090d18]/96 backdrop-blur-xl border border-sky-400/45 shadow-[0_16px_48px_rgba(0,0,0,0.9)] p-3.5 space-y-2.5 z-40 animate-in slide-in-from-bottom-2 fade-in duration-150"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-bold text-white flex items-center gap-1.5">
                    <span>📋</span>
                    <span>Up-Next Queue ({upNextQueue.length})</span>
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-white/10 text-sky-200">
                      {loopMode === 'one' ? '🔂 Loop 1' : loopMode === 'all' ? '🔁 Loop All' : '➡️ Off'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {upNextQueue.length > 0 && (
                      <button
                        type="button"
                        onClick={clearUpNextQueue}
                        className="text-[10px] text-rose-300 hover:text-rose-200 cursor-pointer"
                      >
                        Clear
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        detachNavLayer('popover:mini-queue');
                        setIsMiniQueueOpen(false);
                        setCurrentWindow('playlists');
                      }}
                      className="text-[10px] text-sky-300 hover:underline cursor-pointer"
                    >
                      Studio ↗
                    </button>
                    <button
                      type="button"
                      onClick={closeMiniQueue}
                      className="text-xs text-slate-300 hover:text-white px-1 cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>
                </div>
                {upNextQueue.length === 0 ? (
                  <p className="text-[11px] text-slate-300">
                    Queue is empty. Playing from {playingQueue.length}-song mix — open Studio to add songs!
                  </p>
                ) : (
                  <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
                    {upNextQueue.map((qSong, qIdx) => (
                      <div
                        key={`mini-q-${qSong.id}-${qIdx}`}
                        className="rounded-xl bg-white/[0.05] border border-white/10 px-2.5 py-1.5 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="text-[11px] font-bold text-white truncate">{qSong.title}</div>
                          <div className="text-[10px] text-slate-400 truncate">{qSong.artist}</div>
                        </div>
                        <div className="flex items-center gap-1 flex-shrink-0">
                          <button
                            type="button"
                            onClick={() => playQueuedItemNow(qIdx)}
                            className="px-1.5 py-0.5 rounded bg-emerald-500/25 text-emerald-200 text-[10px] cursor-pointer"
                          >
                            ▶
                          </button>
                          <button
                            type="button"
                            onClick={() => removeQueuedSong(qIdx)}
                            className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-200 text-[10px] cursor-pointer"
                          >
                            ✕
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
            <div
              className="absolute top-0 left-0 h-[2px] bg-gradient-to-r from-rose-500 to-emerald-400 transition-all duration-200"
              style={{
                width: `${playingTrack ? Math.min(100, (curDisplay / Math.max(1, targetDur)) * 100) : 20}%`,
              }}
            />
            <div className="max-w-4xl mx-auto flex items-center justify-between gap-2">
              <button
                type="button"
                data-testid="mini-bar-studio-open"
                onClick={() => setCurrentWindow('playlists')}
                className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer group"
              >
                <div
                  className="w-8 h-8 rounded-lg bg-gradient-to-br from-rose-600 to-indigo-700 bg-cover bg-center border border-white/20 flex items-center justify-center flex-shrink-0"
                  style={playingTrack?.artworkUrl ? { backgroundImage: `url(${playingTrack.artworkUrl})` } : undefined}
                >
                  {!playingTrack?.artworkUrl && <span className="text-xs">🎵</span>}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    {isTrackPlaying && (
                      <span className="inline-flex items-end gap-0.5 h-2.5 flex-shrink-0">
                        <span className="w-0.5 h-full bg-emerald-400 rounded-full eq-bar-1" />
                        <span className="w-0.5 h-full bg-emerald-400 rounded-full eq-bar-2" />
                        <span className="w-0.5 h-full bg-emerald-400 rounded-full eq-bar-3" />
                      </span>
                    )}
                    <span className="text-xs font-bold text-white group-hover:text-rose-200 truncate">
                      {isTrackLoading && !playingTrack ? 'Loading track...' : playingTrack?.song.title || playingTrack?.trackName}
                    </span>
                    {playingTrack && (playingTrack.durationSec || trackDuration) > 45 && (
                      <span className="hidden sm:inline text-[9px] font-mono px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-200 border border-rose-400/35">
                        {playPeakMode ? '🔥 PEAK 2:11' : '🎵 FULL'}
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] text-slate-300 truncate">
                    {playingTrack?.song.artist || playingTrack?.artistName} • {Math.floor(curDisplay / 60)}:{String(Math.floor(curDisplay % 60)).padStart(2, '0')} / {Math.floor(targetDur / 60)}:{String(Math.floor(targetDur % 60)).padStart(2, '0')}
                  </p>
                </div>
              </button>

              <div className="flex items-center gap-1 flex-shrink-0">
                <button
                  type="button"
                  data-testid="mini-loop-btn"
                  onClick={cycleLoopMode}
                  className={`w-7 h-7 rounded-lg text-xs flex items-center justify-center cursor-pointer transition ${
                    loopMode === 'one'
                      ? 'bg-purple-500/35 text-purple-100 border border-purple-400/50'
                      : loopMode === 'all'
                      ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/40'
                      : 'bg-white/[0.06] text-slate-300'
                  }`}
                  title={loopMode === 'one' ? 'Repeat 1 Song' : loopMode === 'all' ? 'Repeat All' : 'Repeat Off (Default)'}
                >
                  {loopMode === 'one' ? '🔂' : loopMode === 'all' ? '🔁' : '➡️'}
                </button>
                {playingTrack && (
                  <button
                    type="button"
                    data-testid="mini-like-btn"
                    onClick={() => toggleLikeSong(playingTrack.song)}
                    className="w-7 h-7 rounded-lg bg-white/[0.06] hover:bg-white/[0.14] text-xs flex items-center justify-center cursor-pointer"
                    title="Like or unlike current song"
                  >
                    {likedSongs.some((s) => s.id === playingTrack.song.id) ? '💚' : '🤍'}
                  </button>
                )}
                <button
                  type="button"
                  data-testid="mini-queue-btn"
                  onClick={() => (isMiniQueueOpen ? closeMiniQueue() : setIsMiniQueueOpen(true))}
                  className={`px-2 h-7 rounded-lg text-[10px] font-mono font-bold flex items-center gap-1 cursor-pointer transition ${
                    isMiniQueueOpen || upNextQueue.length > 0
                      ? 'bg-sky-500/25 text-sky-100 border border-sky-400/45'
                      : 'bg-white/[0.06] text-slate-200 hover:bg-white/[0.14]'
                  }`}
                  title="Open Up-Next Queue"
                >
                  <span>📋</span>
                  <span>{upNextQueue.length}</span>
                </button>
                <div data-testid="mini-playback-cluster" className="flex items-center gap-1 flex-shrink-0">
                  <button
                    type="button"
                    onClick={playPrevTrack}
                    className="w-7 h-7 rounded-lg bg-white/[0.06] hover:bg-white/[0.14] text-slate-200 text-xs flex items-center justify-center cursor-pointer"
                    title="Previous track"
                  >
                    ⏮
                  </button>
                  <button
                    type="button"
                    onClick={toggleTrackPlayPause}
                    disabled={isTrackLoading}
                    className="px-2.5 h-7 rounded-lg bg-rose-500 hover:bg-rose-400 text-black font-bold text-xs flex items-center justify-center cursor-pointer"
                    title={isTrackPlaying ? 'Pause' : 'Play'}
                  >
                    {isTrackLoading ? '⏳' : isTrackPlaying ? '⏸' : '▶'}
                  </button>
                  <button
                    type="button"
                    onClick={playNextTrack}
                    className="w-7 h-7 rounded-lg bg-white/[0.06] hover:bg-white/[0.14] text-slate-200 text-xs flex items-center justify-center cursor-pointer"
                    title="Next track"
                  >
                    ⏭
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsMiniQueueOpen(false);
                      if (songAudioRef.current) {
                        songAudioRef.current.pause();
                        songAudioRef.current.currentTime = 0;
                      }
                      ytPlayerRef.current?.pauseVideo?.();
                      setIsTrackPlaying(false);
                      setPlayingTrack(null);
                    }}
                    className="w-7 h-7 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 text-xs flex items-center justify-center cursor-pointer"
                    title="Close player"
                  >
                    ✕
                  </button>
                </div>
              </div>
            </div>
          </div>
          );
        })()}

        {/* HIDDEN EPHEMERAL CHAT FILE & CAMERA INPUTS (ACTIVE ON BOTH OVERVIEW & CHAT BAR) */}
        <input
          ref={chatFileInputRef}
          type="file"
          accept="image/*,.pdf,.txt,.md,.csv,.json,.cpp,.c,.h,.py,.js,.ts,.tsx,.java,.html,.css,.sql"
          className="hidden"
          onChange={(e) => {
            const picked = e.target.files?.[0] || null;
            e.target.value = '';
            void handleChatAttachmentSelect(picked, false);
          }}
        />
        <input
          ref={chatCameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => {
            const picked = e.target.files?.[0] || null;
            e.target.value = '';
            void handleChatAttachmentSelect(picked, true);
          }}
        />

        {/* FLOATING GLASS LAPTOP / DESKTOP BOTTOM DOCK — ON HOME: BOTTOM; ON INNER TILES: ABOVE CHAT BAR (RECIPROCAL) */}
        {currentWindow !== 'chat' && (
          <div
            className={`hidden md:flex flex-shrink-0 justify-center px-6 pt-1 ${
              currentWindow === 'home' ? 'pb-3' : 'pb-1.5'
            } z-30 pointer-events-none`}
          >
            <nav
              aria-label="Desktop Quick Navigation"
              data-testid="desktop-bottom-nav"
              className="pointer-events-auto modern-dock rounded-full px-2.5 py-1.5 flex items-center gap-1.5 shadow-[0_14px_40px_rgba(0,0,0,0.55)]"
            >
              {(
                [
                  { id: 'home', label: 'Home', icon: <IconHome className="w-[17px] h-[17px]" /> },
                  { id: 'papers', label: 'Papers', icon: <IconPapers className="w-[17px] h-[17px]" /> },
                ] as const
              ).map((item) => {
                const active = currentWindow === item.id;
                return (
                  <button
                    key={`desk-dock-${item.id}`}
                    type="button"
                    onClick={() => setCurrentWindow(item.id)}
                    className={`relative flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium transition cursor-pointer active:scale-95 ${
                      active ? 'text-white' : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
                    }`}
                  >
                    {active && (
                      <span aria-hidden="true" className="dock-active-pill absolute inset-0 rounded-full bg-white/[0.14] border border-white/15 -z-10" />
                    )}
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => {
                  setCurrentWindow('chat');
                  window.setTimeout(() => footerInputRef.current?.focus(), 60);
                }}
                aria-label="Ask Campus AI"
                className="flex items-center gap-1.5 px-5 py-2 mx-0.5 rounded-full bg-white hover:bg-slate-100 text-slate-950 text-xs font-semibold shadow-[0_6px_22px_rgba(255,255,255,0.24)] transition cursor-pointer active:scale-95"
              >
                <IconSparkles className="w-[17px] h-[17px]" strokeWidth={2} />
                <span>Ask AI</span>
              </button>

              {(
                [
                  { id: 'folders', label: 'Folders', icon: <IconFolder className="w-[17px] h-[17px]" /> },
                  { id: 'playlists', label: 'Music', icon: <IconMusic className="w-[17px] h-[17px]" /> },
                ] as const
              ).map((item) => {
                const active = currentWindow === item.id;
                return (
                  <button
                    key={`desk-dock-${item.id}`}
                    type="button"
                    onClick={() => setCurrentWindow(item.id)}
                    className={`relative flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium transition cursor-pointer active:scale-95 ${
                      active ? 'text-white' : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
                    }`}
                  >
                    {active && (
                      <span aria-hidden="true" className="dock-active-pill absolute inset-0 rounded-full bg-white/[0.14] border border-white/15 -z-10" />
                    )}
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setIsSidebarOpen((p) => !p)}
                className={`relative flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-medium transition cursor-pointer active:scale-95 ${
                  isSidebarOpen ? 'text-white bg-white/[0.14] border border-white/15' : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
                }`}
              >
                <IconGrid className="w-[17px] h-[17px]" />
                <span>More</span>
              </button>
            </nav>
          </div>
        )}

        {/* FLOATING GLASS MOBILE BOTTOM DOCK (DETACHED CAPSULE, VECTOR ICONS, ANIMATED PILL) */}
        {currentWindow !== 'chat' && (
          <div className="md:hidden flex-shrink-0 px-3.5 pt-1 pb-[max(0.65rem,env(safe-area-inset-bottom))] z-30">
            <nav
              aria-label="Mobile Navigation"
              data-testid="mobile-bottom-nav"
              className="modern-dock rounded-full p-1.5 grid grid-cols-5 gap-1 items-center"
            >
              <button
                type="button"
                onClick={() => setCurrentWindow('home')}
                className={`relative flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-full transition cursor-pointer active:scale-90 ${
                  currentWindow === 'home' ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {currentWindow === 'home' && (
                  <span aria-hidden="true" className="dock-active-pill absolute inset-0 rounded-full bg-white/[0.11] -z-10" />
                )}
                <IconHome className="w-[18px] h-[18px]" />
                <span className="text-[10px] font-medium leading-none">Home</span>
              </button>
              <button
                type="button"
                onClick={() => setCurrentWindow('papers')}
                className={`relative flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-full transition cursor-pointer active:scale-90 ${
                  currentWindow === 'papers' ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {currentWindow === 'papers' && (
                  <span aria-hidden="true" className="dock-active-pill absolute inset-0 rounded-full bg-white/[0.11] -z-10" />
                )}
                <IconPapers className="w-[18px] h-[18px]" />
                <span className="text-[10px] font-medium leading-none">Papers</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setCurrentWindow('chat');
                  window.setTimeout(() => footerInputRef.current?.focus(), 60);
                }}
                aria-label="Ask Campus AI"
                className="flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-full bg-white text-slate-950 shadow-[0_6px_20px_rgba(255,255,255,0.22)] transition cursor-pointer active:scale-90"
              >
                <IconSparkles className="w-[18px] h-[18px]" strokeWidth={2} />
                <span className="text-[9.5px] font-semibold leading-none">Ask</span>
              </button>
              <button
                type="button"
                onClick={() => setCurrentWindow('folders')}
                className={`relative flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-full transition cursor-pointer active:scale-90 ${
                  currentWindow === 'folders' ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {currentWindow === 'folders' && (
                  <span aria-hidden="true" className="dock-active-pill absolute inset-0 rounded-full bg-white/[0.11] -z-10" />
                )}
                <IconFolder className="w-[18px] h-[18px]" />
                <span className="text-[10px] font-medium leading-none">Folders</span>
              </button>
              <button
                type="button"
                onClick={() => setIsSidebarOpen(true)}
                className={`relative flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-full transition cursor-pointer active:scale-90 ${
                  isSidebarOpen ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {isSidebarOpen && (
                  <span aria-hidden="true" className="dock-active-pill absolute inset-0 rounded-full bg-white/[0.11] -z-10" />
                )}
                <IconGrid className="w-[18px] h-[18px]" />
                <span className="text-[10px] font-medium leading-none">More</span>
              </button>
            </nav>
          </div>
        )}

        {/* LOCKED BOTTOM CHAT BAR: ALWAYS BELOW DOCK ON DESKTOP INNER PAGES, FOCUSABLE CHAT MODE ON MOBILE */}
        {currentWindow !== 'home' && (
          <footer
            data-testid="bottom-chat-footer"
            className={`flex-shrink-0 ${
              currentWindow === 'chat' ? 'flex' : 'hidden md:flex'
            } ${globalBgColor} border-t border-white/[0.1] px-2.5 sm:px-3.5 py-2.5 z-20 min-h-[58px] items-center w-full relative pb-[max(0.625rem,env(safe-area-inset-bottom))]`}
          >
            {input.trimStart().startsWith('/') && (
              <div className="absolute bottom-16 left-0 right-0 px-3 pointer-events-none z-40">
                <div className="pointer-events-auto">
                  <SlashCommandPopover
                    query={input}
                    onPrefill={(q) => {
                      handleInputChange(q);
                      footerInputRef.current?.focus();
                    }}
                    onRun={(q) => void sendQuery(q, true)}
                  />
                </div>
              </div>
            )}
            <div className="relative w-full max-w-4xl mx-auto">
              {chatAttachment && (
                <div className="mb-2 px-3 py-1.5 rounded-xl bg-black/85 border border-emerald-400/40 backdrop-blur-md flex items-center justify-between gap-2 text-[11px] shadow-xl">
                  <div className="flex items-center gap-2 min-w-0">
                    {chatAttachment.previewUrl ? (
                      <img src={chatAttachment.previewUrl} alt="" className="w-7 h-7 rounded-lg object-cover border border-white/25 flex-shrink-0" />
                    ) : (
                      <span>📄</span>
                    )}
                    <span className="font-semibold text-white truncate">{chatAttachment.name}</span>
                    <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-200 border border-emerald-400/35 font-mono text-[10px] flex-shrink-0">
                      {chatAttachment.sizeLabel} • Direct AI
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setChatAttachment(null)}
                    className="text-slate-300 hover:text-white px-2 py-0.5 rounded bg-white/10 cursor-pointer flex-shrink-0"
                  >
                    ✕
                  </button>
                </div>
              )}
              {currentWindow === 'chat' && (
                <div className="hidden md:block">
                  <RyukChatboxPerch
                    themeVariant={activePortalTheme}
                    placement="chatbar"
                    hasMusicBar={Boolean(playingTrack || isTrackLoading)}
                  />
                </div>
              )}
              <form onSubmit={handleSubmit} className="modern-composer relative z-10 w-full flex items-center gap-1 rounded-[26px] px-3.5 sm:px-4 py-1.5 overflow-hidden">
              <div aria-hidden="true" className="modern-composer-beam" />
              <input
                ref={footerInputRef}
                type="text"
                aria-label="Ask Campus AI anything"
                value={input}
                onChange={(e) => handleInputChange(e.target.value)}
                placeholder={
                  currentUser
                    ? isBoss
                      ? 'Ask Gemini anything, snap photo, or type /...'
                      : `Ask anything, ${currentUser.name.split(' ')[0]}...`
                    : 'Ask anything...'
                }
                className="flex-1 min-w-0 bg-transparent px-1.5 py-1.5 text-base sm:text-sm text-white placeholder-slate-400 outline-none"
              />
              {currentWindow === 'chat' && isAgrimaUser && (
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => launchSphereConstellation(false)}
                  title="Replay Agrima Constellation"
                  className="h-8 px-2.5 mr-0.5 rounded-full bg-pink-500/15 hover:bg-pink-500/25 border border-pink-400/35 text-[11px] font-medium text-pink-100 transition cursor-pointer active:scale-95 flex items-center gap-1 flex-shrink-0"
                >
                  <IconSparkles className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Agrima</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => chatFileInputRef.current?.click()}
                disabled={isLoading || isPreparingAttachment}
                title="Attach Photo, PDF or Notes to explain in Hinglish (Zero Cloud Storage)"
                aria-label="Attach photo or file to explain in chat"
                className="w-8 h-8 rounded-full text-slate-300 hover:text-white hover:bg-white/[0.08] flex items-center justify-center transition cursor-pointer flex-shrink-0 active:scale-90"
              >
                <IconPaperclip className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => chatCameraInputRef.current?.click()}
                disabled={isLoading || isPreparingAttachment}
                title="Click Camera Photo to explain or solve"
                aria-label="Click camera photo to explain in chat"
                className="w-8 h-8 rounded-full text-slate-300 hover:text-white hover:bg-white/[0.08] flex items-center justify-center transition cursor-pointer flex-shrink-0 active:scale-90"
              >
                <IconCamera className="w-4 h-4" />
              </button>
              <button
                type="submit"
                aria-label="Send message"
                disabled={(!input.trim() && !chatAttachment) || isLoading || isPreparingAttachment}
                className="bg-white text-slate-950 hover:bg-slate-100 disabled:bg-white/10 disabled:text-slate-500 w-8 h-8 rounded-full flex items-center justify-center transition cursor-pointer flex-shrink-0 active:scale-90"
              >
                <IconArrowUp className="w-4 h-4" />
              </button>
            </form>
            </div>
          </footer>
        )}
      </div>
        </>
      )}

      {/* 3D FLYING & ROLLING NUISANCE CERTIFICATE OVERLAY */}
      {isFlyingCertVisible && flyingCertificateProfile && (
        <div className="fixed inset-0 z-[9999] bg-black/85 backdrop-blur-md flex items-center justify-center p-3 md:p-6 overflow-hidden animate-in fade-in duration-300">
          <style jsx>{`
            @keyframes rollFlyIn {
              0% {
                transform: perspective(1000px) rotateX(70deg) rotateY(-30deg) rotateZ(20deg) scale(0.2) translateY(-260px);
                opacity: 0;
              }
              60% {
                transform: perspective(1000px) rotateX(-15deg) rotateY(10deg) rotateZ(-5deg) scale(1.05) translateY(15px);
                opacity: 1;
              }
              80% {
                transform: perspective(1000px) rotateX(8deg) rotateY(-4deg) rotateZ(2deg) scale(0.98);
              }
              100% {
                transform: perspective(1000px) rotateX(0deg) rotateY(0deg) rotateZ(0deg) scale(1) translateY(0);
                opacity: 1;
              }
            }
          `}</style>
          <div className="relative w-full max-w-lg flex flex-col items-center">
            {/* Top Celebration Banner */}
            <div className="mb-3 px-4 py-1.5 rounded-full bg-gradient-to-r from-amber-600 via-yellow-400 to-amber-600 text-black font-black text-xs md:text-sm tracking-wider uppercase shadow-[0_0_30px_rgba(245,158,11,0.8)] animate-bounce flex items-center gap-2">
              <span>📜✨</span>
              <span>Degree Conferred &amp; Tile Unlocked!</span>
              <span>🎉</span>
            </div>

            {/* 3D Rolling Scroll Container */}
            <div
              className="w-full relative shadow-[0_0_80px_rgba(217,119,6,0.6)] rounded-2xl overflow-hidden border-2 border-amber-500/80"
              style={{
                animation: 'rollFlyIn 0.85s cubic-bezier(0.16, 1, 0.3, 1) forwards',
                background: 'linear-gradient(135deg, #240f06 0%, #120601 50%, #080301 100%)',
              }}
            >
              {/* Top Scroll Roller Bar */}
              <div className="w-full h-4 bg-gradient-to-r from-amber-800 via-amber-300 to-amber-800 border-b border-amber-500/60 shadow-inner flex items-center justify-between px-3">
                <div className="w-2 h-2 rounded-full bg-amber-950"></div>
                <div className="w-2 h-2 rounded-full bg-amber-950"></div>
              </div>

              {/* Certificate Body */}
              <div className="p-5 md:p-6 text-center relative space-y-3">
                {/* Watermark Logo / Seal */}
                <div className="absolute inset-0 flex items-center justify-center opacity-5 pointer-events-none select-none text-9xl">
                  📜
                </div>

                <div className="flex items-center justify-between border-b border-amber-500/30 pb-2">
                  <span className="text-[10px] md:text-xs font-mono font-bold text-amber-400 uppercase tracking-widest">
                    ABES ENGINEERING COLLEGE • CSE
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[9px] font-mono font-bold">
                    OFFICIAL DEGREE
                  </span>
                </div>

                <div>
                  <span className="text-4xl md:text-5xl">{flyingCertificateProfile.avatarEmoji}</span>
                  <div className="mt-1.5 inline-block px-3 py-0.5 rounded-full bg-gradient-to-r from-amber-500/20 via-red-500/20 to-amber-500/20 border border-amber-500/50 text-[11px] font-bold font-mono text-amber-300">
                    {flyingCertificateProfile.badge}
                  </div>
                </div>

                <div>
                  <p className="text-[9px] font-mono text-gray-400 uppercase tracking-wider">
                    Official Degree of Campus Nuisance Conferred Upon:
                  </p>
                  <h3 className="text-lg md:text-xl font-black text-white uppercase tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-100 to-amber-400 mt-0.5">
                    {currentUser?.name || 'CITIZEN OF ikA WORLD'}
                  </h3>
                </div>

                <div className="p-3 rounded-xl bg-black/60 border border-amber-500/30 text-left">
                  <h4 className="text-xs md:text-sm font-black text-amber-300">
                    {flyingCertificateProfile.title}
                  </h4>
                  <p className="text-[10px] text-amber-400/80 font-serif italic mt-0.5">
                    {flyingCertificateProfile.hindiTitle}
                  </p>
                  <p className="text-[11px] text-gray-300 italic mt-1.5 border-l-2 border-amber-500 pl-2">
                    &quot;{flyingCertificateProfile.quote}&quot;
                  </p>
                </div>

                {/* Charges Snippet */}
                <div className="text-left space-y-0.5">
                  <p className="text-[9px] font-mono text-amber-400/80 uppercase font-bold tracking-wider">
                    Conferred Charges &amp; Offenses:
                  </p>
                  {flyingCertificateProfile.charges.slice(0, 2).map((c, idx) => (
                    <p key={idx} className="text-[10px] text-gray-300 font-mono flex items-start gap-1">
                      <span className="text-amber-400 flex-shrink-0">•</span>
                      <span>{c}</span>
                    </p>
                  ))}
                </div>

                {/* Aura Score */}
                <div className="flex items-center justify-between pt-1 border-t border-amber-500/30 text-[10px] font-mono">
                  <span className="text-gray-400">TILE STATUS: <strong className="text-emerald-400 font-bold">UNLOCKED 🔓</strong></span>
                  <span className="text-amber-300 font-bold">AURA: {flyingCertificateProfile.auraScore}</span>
                </div>
              </div>

              {/* Bottom Scroll Roller Bar */}
              <div className="w-full h-4 bg-gradient-to-r from-amber-800 via-amber-300 to-amber-800 border-t border-amber-500/60 shadow-inner flex items-center justify-between px-3">
                <div className="w-2 h-2 rounded-full bg-amber-950"></div>
                <div className="w-2 h-2 rounded-full bg-amber-950"></div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-3.5 flex flex-col sm:flex-row gap-2 w-full">
              <button
                onClick={() => {
                  detachNavLayer('overlay:flying-cert');
                  setIsFlyingCertVisible(false);
                  setCurrentWindow('nuisance_cert');
                }}
                className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-red-600 hover:from-amber-400 hover:to-red-500 text-black font-black text-xs md:text-sm tracking-wider uppercase shadow-[0_0_20px_rgba(245,158,11,0.5)] transition cursor-pointer flex items-center justify-center gap-1.5"
              >
                <span>📜 Open Full Studio (Customize &amp; Download) ↗</span>
              </button>
              <button
                onClick={closeFlyingCert}
                className="py-2.5 px-4 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-gray-300 hover:text-white font-bold text-xs tracking-wider uppercase transition cursor-pointer"
              >
                ✕ Continue Chatting
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DAILY PERSONALIZED HINGLISH MESSAGES (4-5 SLOTS/DAY, 0 API COST) */}
      <DailyHinglishPromo
        active={Boolean(
          currentUser &&
            !inAppViewerDoc &&
            !assignmentDonePrompt &&
            currentWindow !== 'papers' &&
            currentWindow !== 'assignments' &&
            currentWindow !== 'timetable' &&
            currentWindow !== 'boss_intro'
        )}
        userName={currentUser?.name || ''}
        userSection={currentUser?.section || 'CSE-2'}
        isBoss={isBoss}
        likedCount={likedSongs.length}
        offlineSongsCount={offlineCachedSongIds.size}
        sharedFilesCount={tileUploads.length + COLLEGE_LIBRARY_ITEMS.length}
        liveClassText={currentClassInfo.text}
        onNavigate={(target) => setCurrentWindow(target)}
      />

      {/* CONTEXT-TIMED SMART NOTIFICATION PERMISSION PROMPT (NON-ANNOYING, REAL USER GESTURE) */}
      <SmartNotificationPrompt
        user={currentUser}
        currentWindow={currentWindow}
        isBlockedByOverlay={Boolean(
          inAppViewerDoc ||
            assignmentDonePrompt ||
            isUploadModalOpen ||
            isRequestBoxModalOpen ||
            isSpotlightOpen ||
            showWebsiteShowcaseAd ||
            showAgrimaPixelReveal ||
            isFlyingCertVisible ||
            currentWindow === 'boss_intro' ||
            currentWindow === 'chat'
        )}
      />

      {/* BUILT-IN IN-APP PDF & DOCUMENT VIEWER WITH OFFLINE CACHING & BACK PROTECTION */}
      <InAppDocumentModal doc={inAppViewerDoc} onClose={handleCloseInAppViewer} />

      {/* ASSIGNMENT COMPLETION PROMPT ("Aapka pura hogya ???") */}
      {assignmentDonePrompt && (
        <div
          onClick={closeAssignmentDonePrompt}
          className="fixed inset-0 z-[9996] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-3xl bg-zinc-950/95 border border-emerald-400/40 p-5 space-y-4 shadow-[0_24px_70px_rgba(0,0,0,0.85)] micro-modal-pop text-center"
          >
            <div className="text-3xl">📝</div>
            <div className="space-y-1">
              <h3 className="text-lg font-extrabold text-white">Aapka pura hogya ???</h3>
              <p className="text-xs text-slate-300 line-clamp-2">{assignmentDonePrompt.title}</p>
              {assignmentDonePrompt.dueDate && (
                <p className="text-[11px] font-mono text-amber-300">
                  Submission Date: {assignmentDonePrompt.dueDate}
                </p>
              )}
            </div>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  const map = loadCompletedAssignments();
                  map[assignmentDonePrompt.id] = true;
                  saveCompletedAssignments(map);
                  closeAssignmentDonePrompt();
                  setDueSoonReminder((prev) => (prev?.id === assignmentDonePrompt.id ? null : prev));
                }}
                className="w-full py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-extrabold cursor-pointer active:scale-95 transition"
              >
                Haan, Done! ✅
              </button>
              <button
                type="button"
                onClick={() => {
                  const map = loadCompletedAssignments();
                  delete map[assignmentDonePrompt.id];
                  saveCompletedAssignments(map);
                  closeAssignmentDonePrompt();
                }}
                className="w-full py-2.5 rounded-2xl bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/35 text-amber-100 text-xs font-bold cursor-pointer transition"
              >
                Thoda baki hai ⏳
              </button>
              <button
                type="button"
                onClick={closeAssignmentDonePrompt}
                className="w-full py-2 rounded-2xl text-[11px] text-slate-400 hover:text-white cursor-pointer"
              >
                Baad mein
              </button>
            </div>
          </div>
        </div>
      )}

      {/* GENTLE ONCE-A-DAY ASSIGNMENT DUE REMINDER (HINGLISH) */}
      {dueSoonReminder && currentUser && !inAppViewerDoc && !assignmentDonePrompt && (
        <div className="fixed bottom-24 sm:bottom-6 right-3 sm:right-5 z-[9940] max-w-xs w-[calc(100vw-24px)] rounded-2xl bg-zinc-950/92 backdrop-blur-xl border border-amber-400/45 p-3.5 shadow-2xl micro-modal-pop flex items-start justify-between gap-2.5">
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-amber-500/25 text-amber-100">
                ⏰ {dueSoonReminder.chipText}
              </span>
            </div>
            <p className="text-xs font-semibold text-white truncate">{dueSoonReminder.title}</p>
            <div className="flex items-center gap-2 pt-0.5">
              <button
                type="button"
                onClick={() => {
                  setDueSoonReminder(null);
                  setCurrentWindow('assignments');
                }}
                className="text-[11px] font-bold text-amber-300 hover:text-amber-200 underline cursor-pointer"
              >
                Assignments Kholo
              </button>
              {typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default' && (
                <button
                  type="button"
                  onClick={() => {
                    void Notification.requestPermission().then((perm) => {
                      if (perm === 'granted') {
                        new Notification('Assignment Reminder ⏰', {
                          body: `${dueSoonReminder.title} — ${dueSoonReminder.chipText}!`,
                        });
                      }
                    });
                  }}
                  className="text-[10px] text-sky-300 hover:text-sky-200 cursor-pointer"
                >
                  Alerts ON karo
                </button>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setDueSoonReminder(null)}
            className="text-slate-400 hover:text-white text-xs font-bold cursor-pointer px-1"
            aria-label="Dismiss reminder"
          >
            ✕
          </button>
        </div>
      )}

      {/* CONDITIONAL BLACK-SHADOW MUSIC BUTTONS TUTORIAL (ONLY ON "PLAY <SONG>" COMMAND) */}
      <MusicSpotlightTutorial
        open={musicSpotlightOpen}
        stepIndex={musicSpotlightStep}
        songTitle={musicSpotlightSongTitle}
        steps={MUSIC_SPOTLIGHT_STEPS}
        onStepChange={handleMusicSpotlightStepChange}
        onClose={closeMusicSpotlight}
      />

      {/* CTRL+K INSTANT COMMAND SPOTLIGHT PALETTE */}
      <CommandSpotlightModal
        open={Boolean(currentUser && isSpotlightOpen)}
        onClose={closeSpotlightModal}
        actions={
          [
            {
              id: 'jump-home',
              icon: '🏠',
              title: 'Overview Home',
              subtitle: 'Main dashboard, quick asks & timetable pulse',
              category: 'Jump',
              onSelect: () => setCurrentWindow('home'),
            },
            {
              id: 'jump-chat',
              icon: '⚡',
              title: 'AI Oracle Chat',
              subtitle: 'Hinglish AI tutor, photo/PDF solver & notes Q&A',
              category: 'Jump',
              onSelect: () => setCurrentWindow('chat'),
            },
            {
              id: 'jump-playlists',
              icon: '🎧',
              title: 'Playlists & Music Studio',
              subtitle: 'Ad-free original songs, Taste Mix, Coke Studio & offline cache',
              category: 'Music',
              keywords: 'songs spotify music liked',
              onSelect: () => setCurrentWindow('playlists'),
            },
            {
              id: 'music-taste-play',
              icon: isTrackPlaying ? '⏸️' : '▶️',
              title: isTrackPlaying ? 'Pause Current Song' : 'Play My Taste Mix',
              subtitle: isTrackPlaying && playingTrack ? `Playing: ${playingTrack.song.title}` : 'Start ad-free smart mix',
              category: 'Music',
              onSelect: () => (playingTrack ? toggleTrackPlayPause() : void playAnthemMix(true)),
            },
            {
              id: 'jump-papers',
              icon: '📄',
              title: 'Solved Papers & End-Term PYQs',
              subtitle: 'MT-1, MT-2 & last-year question papers',
              category: 'Jump',
              onSelect: () => setCurrentWindow('papers'),
            },
            {
              id: 'jump-folders',
              icon: '📁',
              title: 'Folders & Uploaded Files',
              subtitle: 'Experiments, Assignments, Notes & Subject folders sorted cleanly',
              category: 'Jump',
              onSelect: () => setCurrentWindow('folders'),
            },
            {
              id: 'jump-assignments',
              icon: '📝',
              title: 'Assignments & Shared Files',
              subtitle: 'Uploaded notes, sheets & lab files with fast offline cache',
              category: 'Jump',
              onSelect: () => setCurrentWindow('assignments'),
            },
            {
              id: 'jump-cabin',
              icon: '🧭',
              title: 'Cabin Navigator (5-Block Map)',
              subtitle: 'Find teacher cabins & real photos across KC / Aryabhatta / Raman',
              category: 'Jump',
              onSelect: () => setCurrentWindow('cabin'),
            },
            {
              id: 'jump-timetable',
              icon: '⏰',
              title: 'Live Time Table',
              subtitle: 'Section class schedule & upcoming slots',
              category: 'Jump',
              onSelect: () => setCurrentWindow('timetable'),
            },
            {
              id: 'jump-bunk',
              icon: '🛡️',
              title: 'Safe Bunk & SGPA Predictor',
              subtitle: 'Calculate 75% attendance margin & estimated SGPA',
              category: 'Jump',
              onSelect: () => setCurrentWindow('bunk_sgpa'),
            },
            {
              id: 'jump-faculty',
              icon: '👩‍🏫',
              title: 'Faculty Dossiers',
              subtitle: 'Teaching styles & survival notes',
              category: 'Jump',
              onSelect: () => setCurrentWindow('faculty'),
            },
            {
              id: 'jump-canteen',
              icon: '🍔',
              title: 'Canteen Menus & Rates',
              subtitle: 'Tea Mens Cafe & KJ Cafe prices',
              category: 'Jump',
              onSelect: () => setCurrentWindow('canteen'),
            },
            {
              id: 'jump-market',
              icon: '🛒',
              title: 'Campus P2P Marketplace',
              subtitle: 'Buy/sell calculators, drafters & books',
              category: 'Jump',
              onSelect: () => setCurrentWindow('marketplace'),
            },
            {
              id: 'jump-card',
              icon: '🎴',
              title: 'Mera ikA 3D Soul Card',
              subtitle: 'Customize & download your holographic ID card',
              category: 'Fun',
              onSelect: () => setCurrentWindow('card_studio'),
            },
            {
              id: 'jump-nuisance',
              icon: '📜',
              title: 'Degree of Nuisance',
              subtitle: 'Funny campus certificate generator',
              category: 'Fun',
              onSelect: () => setCurrentWindow('nuisance_cert'),
            },
            {
              id: 'fun-ad',
              icon: '🎬',
              title: 'Watch ikA World TV Commercial',
              subtitle: 'Interactive ad showcase',
              category: 'Fun',
              onSelect: () => {
                detachNavLayer('overlay:spotlight');
                setShowWebsiteShowcaseAd(true);
              },
            },
            {
              id: 'fun-constellation',
              icon: isAgrimaUser ? '🌸' : '🌌',
              title: isAgrimaUser ? 'Replay Agrima Constellation' : 'Replay Squad Constellation',
              subtitle: 'Interactive celestial sky reveal',
              category: 'Fun',
              onSelect: () => {
                detachNavLayer('overlay:spotlight');
                launchSphereConstellation(false);
              },
            },
            {
              id: 'theme-emerald',
              icon: '🧬',
              title: 'Theme: Neon Mint Venom',
              subtitle: 'High-contrast electric mint aura over cosmic sky',
              category: 'Theme',
              onSelect: () => selectPortalTheme('neon_emerald'),
            },
            {
              id: 'theme-sapphire',
              icon: '💎',
              title: 'Theme: Cyber Electric Cyan',
              subtitle: 'Neon ice-cyan aura over cosmic sky',
              category: 'Theme',
              onSelect: () => selectPortalTheme('l_sapphire'),
            },
            {
              id: 'theme-gold',
              icon: '🪙',
              title: 'Theme: Volt Solar Gold',
              subtitle: 'High-voltage yellow gold aura',
              category: 'Theme',
              onSelect: () => selectPortalTheme('kira_gold'),
            },
            {
              id: 'theme-sakura',
              icon: '🌸',
              title: 'Theme: Arctic Blossom Pearl',
              subtitle: 'Bright frosted pearl rose aura',
              category: 'Theme',
              onSelect: () => selectPortalTheme('sakura_pink'),
            },
            {
              id: 'theme-crimson',
              icon: '💀',
              title: 'Theme: Hyper Crimson',
              subtitle: 'Intense crimson scarlet aura',
              category: 'Theme',
              onSelect: () => selectPortalTheme('death_note'),
            },
            ...(isBoss
              ? [
                  {
                    id: 'jump-shinigami',
                    icon: '📓',
                    title: 'Shinigami Control Matrix',
                    subtitle: 'Live Device Radar, Boss Remote DJ & Global Controls',
                    category: 'Jump' as const,
                    onSelect: () => setCurrentWindow('shinigami'),
                  },
                ]
              : []),
          ] as SpotlightActionItem[]
        }
      />
    </div>
  );
}