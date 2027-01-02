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

/** Office binaries (.pptx/.docx/.xlsx) cannot render inline in browser iframes — download directly. */
export function isOfficeDownloadOnly(fileName?: string): boolean {
  return Boolean(fileName && OFFICE_DOWNLOAD_ONLY_RX.test(fileName));
}

/** Merges live uploaded items with the static College Library catalog without mutating live state. */
export function mergeWithCollegeLibrary(liveUploads: TileUploadItem[]): TileUploadItem[] {
  const byId = new Map<string, TileUploadItem>();
  for (const item of liveUploads) {
    if (item?.id) byId.set(item.id, item);
  }
  for (const item of COLLEGE_LIBRARY_ITEMS) {
    if (!byId.has(item.id)) byId.set(item.id, item);
  }
  return Array.from(byId.values());
}
