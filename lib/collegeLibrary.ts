import type { TileUploadItem } from '@/app/api/upload/route';
import rawCollegeItems from '@/lib/collegeLibraryData.json';

interface RawCollegeItem {
  id: string;
  tile: string;
  folder?: string;
  title: string;
  description?: string;
  badge?: string;
  keywords?: string[];
  aiSummary?: string;
  fileName: string;
  fileUrl: string;
  fileType: string;
  mimeType: string;
  fileSize: number;
  pages?: number | null;
  uploadedAt: string;
  uploadedAtMs: number;
  uploadedBy: string;
  targetSection?: string;
}

const VALID_FILE_TYPES = new Set<TileUploadItem['fileType']>([
  'image',
  'pdf',
  'doc',
  'code',
  'archive',
  'other',
]);

const VALID_SECTIONS = new Set<NonNullable<TileUploadItem['targetSection']>>([
  'CSE-2',
  'CSE-8',
  'CSE-12',
  'CSE-4',
  'CSE-7',
  'CSE-11',
  'AIML-3',
  'both',
  'all',
]);

const OFFICE_DOWNLOAD_ONLY_RX = /\.(pptx?|docx?|xlsx?|odt|ods|odp)(\?|$)/i;

/**
 * Static first-year ABES College Library (60 unique compressed files served from `public/college/`).
 * Costs 0 Vercel Blob Advanced Ops and 0 Upstash KV ops; cached on demand by `sw.js`.
 */
export const COLLEGE_LIBRARY_ITEMS: TileUploadItem[] = (rawCollegeItems as RawCollegeItem[]).map(
  (item) => ({
    id: item.id,
    tile: item.tile,
    folder: item.folder,
    title: item.title,
    description: item.description,
    badge: item.badge,
    keywords: item.keywords,
    aiSummary: item.aiSummary,
    fileName: item.fileName,
    fileUrl: item.fileUrl,
    fileType: VALID_FILE_TYPES.has(item.fileType as TileUploadItem['fileType'])
      ? (item.fileType as TileUploadItem['fileType'])
      : 'other',
    mimeType: item.mimeType,
    fileSize: item.fileSize,
    uploadedAt: item.uploadedAt,
    uploadedAtMs: item.uploadedAtMs,
    uploadedBy: item.uploadedBy,
    targetSection:
      item.targetSection &&
      VALID_SECTIONS.has(item.targetSection as NonNullable<TileUploadItem['targetSection']>)
        ? (item.targetSection as TileUploadItem['targetSection'])
        : 'both',
  })
);

const COLLEGE_LIBRARY_MAP = new Map<string, TileUploadItem>(
  COLLEGE_LIBRARY_ITEMS.map((item) => [item.id, item])
);

export function isCollegeLibraryItem(item: Pick<TileUploadItem, 'id' | 'uploadedBy'> | string): boolean {
  if (typeof item === 'string') return item.startsWith('col-');
  return item.id.startsWith('col-') || item.uploadedBy === 'College Library';
}

export function findCollegeLibraryItem(id: string): TileUploadItem | undefined {
  return COLLEGE_LIBRARY_MAP.get(id);
}

const COLLEGE_URL_TO_ID = new Map<string, string>(
  COLLEGE_LIBRARY_ITEMS.map((item) => [item.fileUrl, item.id])
);

export function findCollegeLibraryIdByUrl(url: string): string | undefined {
  return COLLEGE_URL_TO_ID.get(url);
}

/** Office binaries (.pptx/.docx/.xlsx) cannot render inline in browser iframes — download directly. */
export function isOfficeDownloadOnly(fileName?: string): boolean {
  return Boolean(fileName && OFFICE_DOWNLOAD_ONLY_RX.test(fileName));
}

export interface UploadUnitMeta {
  id: 'unit-1' | 'unit-2' | 'unit-3' | 'unit-4' | 'unit-5' | 'general';
  label: string;
  shortLabel: string;
  order: number;
  icon: string;
}

const UNIT_META_MAP: Record<UploadUnitMeta['id'], UploadUnitMeta> = {
  'unit-1': { id: 'unit-1', label: 'Unit 1', shortLabel: 'U1', order: 1, icon: '1️⃣' },
  'unit-2': { id: 'unit-2', label: 'Unit 2', shortLabel: 'U2', order: 2, icon: '2️⃣' },
  'unit-3': { id: 'unit-3', label: 'Unit 3', shortLabel: 'U3', order: 3, icon: '3️⃣' },
  'unit-4': { id: 'unit-4', label: 'Unit 4', shortLabel: 'U4', order: 4, icon: '4️⃣' },
  'unit-5': { id: 'unit-5', label: 'Unit 5', shortLabel: 'U5', order: 5, icon: '5️⃣' },
  general: { id: 'general', label: 'General / Labs & Papers', shortLabel: 'General', order: 99, icon: '📂' },
};

/** Detects Unit 1–5 strictly from explicit unit tags or filename `u1`..`u5` tokens (never matches MT-1 or course codes). */
export function resolveUploadUnit(
  item: Pick<TileUploadItem, 'title' | 'fileName' | 'keywords' | 'description'>
): UploadUnitMeta {
  const hay = `${item.title || ''} ${item.fileName || ''} ${(item.keywords || []).join(' ')} ${item.description || ''}`;
  const explicitMatch = hay.match(/\bunit[\s._\-]*([1-5])\b/i);
  if (explicitMatch) {
    return UNIT_META_MAP[`unit-${explicitMatch[1]}` as UploadUnitMeta['id']];
  }
  const fnameMatch = (item.fileName || '').match(/(?:^|[_\-\s])u([1-5])(?:[_\-\s.]|$)/i);
  if (fnameMatch) {
    return UNIT_META_MAP[`unit-${fnameMatch[1]}` as UploadUnitMeta['id']];
  }
  return UNIT_META_MAP.general;
}

/** Returns static `/college/...` URLs belonging to deleted `col-*` IDs so Papers Hub hides them everywhere. */
export function getDeletedCollegeUrls(deletedIds?: ReadonlySet<string>): Set<string> {
  const urls = new Set<string>();
  if (!deletedIds || deletedIds.size === 0) return urls;
  for (const id of deletedIds) {
    const item = COLLEGE_LIBRARY_MAP.get(id);
    if (item?.fileUrl) urls.add(item.fileUrl);
  }
  return urls;
}

/** Deterministic tombstone ID for built-in static Paper Hub files (uses existing `deletedIds` list; 0 extra storage ops). */
export function getPaperFileTombstoneId(url: string): string {
  const colId = COLLEGE_URL_TO_ID.get(url);
  if (colId) return colId;
  const clean = url
    .trim()
    .toLowerCase()
    .replace(/^\/+/, '')
    .replace(/[^a-z0-9._-]+/g, '_');
  return `paper-${clean}`;
}

export function isPaperFileDeleted(url: string, deletedIds?: ReadonlySet<string>): boolean {
  if (!url || !deletedIds || deletedIds.size === 0) return false;
  return deletedIds.has(getPaperFileTombstoneId(url));
}

/** Merges live uploaded items with the static College Library catalog while honoring global deleted tombstones. */
export function mergeWithCollegeLibrary(
  liveUploads: TileUploadItem[],
  deletedIds?: ReadonlySet<string>
): TileUploadItem[] {
  const byId = new Map<string, TileUploadItem>();
  for (const item of liveUploads) {
    if (item?.id && !deletedIds?.has(item.id)) byId.set(item.id, item);
  }
  for (const item of COLLEGE_LIBRARY_ITEMS) {
    if (!byId.has(item.id) && !deletedIds?.has(item.id)) byId.set(item.id, item);
  }
  return Array.from(byId.values());
}
