import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export interface TileUploadItem {
  id: string;
  tile: string; // 'home' | 'papers' | 'faculty' | 'timetable' | 'placement' | 'canteen' | 'bunk_sgpa' | 'assignments' | 'playlists' | 'marketplace' | 'cabin' | 'personal_cards' | 'all'
  title: string;
  description?: string;
  badge?: string;
  fileName: string;
  diskFileName?: string;
  fileUrl: string;
  dataUrl?: string; // Instant base64 data URI (100% resilient on serverless Vercel)
  fileType: 'image' | 'pdf' | 'doc' | 'code' | 'archive' | 'other';
  mimeType: string;
  fileSize: number;
  uploadedAt: string;
  uploadedAtMs: number;
  uploadedBy: string;
  targetSection?: 'CSE-2' | 'CSE-8' | 'both';
}

// In-Memory Global Matrix + Cross-Device Revision Counter for serverless fallback
const g = globalThis as unknown as {
  __SHINIGAMI_UPLOADS__?: TileUploadItem[];
  __SHINIGAMI_UPLOAD_REV__?: number;
  __SHINIGAMI_DELETED_UPLOAD_IDS__?: string[];
};
if (!g.__SHINIGAMI_UPLOADS__) {
  g.__SHINIGAMI_UPLOADS__ = [];
}
if (!g.__SHINIGAMI_UPLOAD_REV__) {
  g.__SHINIGAMI_UPLOAD_REV__ = 1;
}
if (!g.__SHINIGAMI_DELETED_UPLOAD_IDS__) {
  g.__SHINIGAMI_DELETED_UPLOAD_IDS__ = [];
}

// Vercel serverless environment uses /tmp as the only writable path
const isVercel = Boolean(
  process.env.VERCEL ||
  process.env.AWS_LAMBDA_FUNCTION_NAME ||
  (typeof process.cwd === 'function' && (process.cwd().startsWith('/var/task') || process.cwd().includes('task'))) ||
  process.env.NODE_ENV === 'production'
);

const SEED_DATA_FILE = path.join(process.cwd(), 'data', 'uploads.json');
const DATA_FILE = isVercel
  ? path.join('/tmp', 'uploads.json')
  : path.join(process.cwd(), 'data', 'uploads.json');
const TOMBSTONE_FILE = isVercel
  ? path.join('/tmp', 'uploads_deleted.json')
  : path.join(process.cwd(), 'data', 'uploads_deleted.json');
const UPLOADS_DIR = isVercel
  ? path.join('/tmp', 'uploads')
  : path.join(process.cwd(), 'public', 'uploads');

function getKvConfig(): { url: string; token: string } | null {
  const url = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '').trim();
  const token = (process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '').trim();
  return url && token ? { url, token } : null;
}

interface RemoteUploadSnapshot {
  revision: number;
  deletedIds: string[];
  uploads: TileUploadItem[];
}

const KV_KEY = 'ika_shinigami_uploads_v2';
// Automatically ignore any stale pre-existing first-screen ('home' / 'all') files cached prior to this release
const HOME_CLEAR_CUTOFF_MS = 1796366716195;

function isStaleClearedHomeItem(item: TileUploadItem): boolean {
  return (item.tile === 'home' || item.tile === 'all') && (item.uploadedAtMs || 0) < HOME_CLEAR_CUTOFF_MS;
}

async function readFromKv(): Promise<RemoteUploadSnapshot | null> {
  const kv = getKvConfig();
  if (!kv) return null;
  try {
    const res = await fetch(`${kv.url}/get/${encodeURIComponent(KV_KEY)}`, {
      headers: { Authorization: `Bearer ${kv.token}` },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const body = (await res.json()) as { result?: string | RemoteUploadSnapshot | null };
    if (!body?.result) return null;
    const parsed = typeof body.result === 'string' ? JSON.parse(body.result) : body.result;
    if (parsed && Array.isArray(parsed.uploads)) return parsed as RemoteUploadSnapshot;
  } catch {}
  return null;
}

async function writeToKv(snapshot: RemoteUploadSnapshot): Promise<void> {
  const kv = getKvConfig();
  if (!kv) return;
  try {
    await fetch(`${kv.url}/set/${encodeURIComponent(KV_KEY)}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${kv.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(snapshot),
    });
  } catch {}
}

function ensureDirectories() {
  try {
    const dataDir = path.dirname(DATA_FILE);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
  } catch {}

  try {
    if (!fs.existsSync(UPLOADS_DIR)) {
      fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    }
  } catch {}
}

function loadDeletedIds(): Set<string> {
  const deleted = new Set<string>(g.__SHINIGAMI_DELETED_UPLOAD_IDS__ || []);
  try {
    if (fs.existsSync(TOMBSTONE_FILE)) {
      const raw = fs.readFileSync(TOMBSTONE_FILE, 'utf8');
      const arr = JSON.parse(raw);
      if (Array.isArray(arr)) {
        arr.forEach((id) => typeof id === 'string' && deleted.add(id));
      }
    }
  } catch {}
  return deleted;
}

async function getStoredUploadsAsync(): Promise<{ uploads: TileUploadItem[]; revision: number }> {
  ensureDirectories();
  const kvSnap = await readFromKv();
  const deleted = loadDeletedIds();
  if (kvSnap?.deletedIds) {
    kvSnap.deletedIds.forEach((id) => deleted.add(id));
  }

  const mergedMap = new Map<string, TileUploadItem>();

  // 1. Seed file (only non-deleted items)
  try {
    if (fs.existsSync(SEED_DATA_FILE)) {
      const seedRaw = fs.readFileSync(SEED_DATA_FILE, 'utf8');
      const seedParsed = JSON.parse(seedRaw);
      if (Array.isArray(seedParsed)) {
        seedParsed.forEach((item: TileUploadItem) => {
          if (item?.id && !deleted.has(item.id)) mergedMap.set(item.id, item);
        });
      }
    }
  } catch {}

  // 2. Runtime disk file (/tmp/uploads.json on Vercel)
  try {
    if (fs.existsSync(DATA_FILE) && DATA_FILE !== SEED_DATA_FILE) {
      const raw = fs.readFileSync(DATA_FILE, 'utf8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        parsed.forEach((item: TileUploadItem) => {
          if (item?.id && !deleted.has(item.id)) mergedMap.set(item.id, item);
        });
      }
    }
  } catch {}

  // 3. In-memory global uploads
  if (Array.isArray(g.__SHINIGAMI_UPLOADS__)) {
    g.__SHINIGAMI_UPLOADS__.forEach((item: TileUploadItem) => {
      if (item?.id && !deleted.has(item.id)) mergedMap.set(item.id, item);
    });
  }

  // 4. Shared KV snapshot if present (authoritative across containers)
  if (kvSnap?.uploads) {
    kvSnap.uploads.forEach((item: TileUploadItem) => {
      if (item?.id && !deleted.has(item.id)) mergedMap.set(item.id, item);
    });
  }

  const result = Array.from(mergedMap.values())
    .filter((item) => !isStaleClearedHomeItem(item))
    .sort((a, b) => (b.uploadedAtMs || 0) - (a.uploadedAtMs || 0));
  const revision = Math.max(g.__SHINIGAMI_UPLOAD_REV__ || 1, kvSnap?.revision || 1);
  g.__SHINIGAMI_UPLOADS__ = result;
  g.__SHINIGAMI_DELETED_UPLOAD_IDS__ = Array.from(deleted);
  g.__SHINIGAMI_UPLOAD_REV__ = revision;
  return { uploads: result, revision };
}

async function saveStoredUploadsAsync(items: TileUploadItem[], newlyDeletedIds: string[] = []): Promise<number> {
  const deleted = loadDeletedIds();
  newlyDeletedIds.forEach((id) => deleted.add(id));
  const cleanItems = items.filter((item) => item?.id && !deleted.has(item.id));

  const nextRev = Math.max(g.__SHINIGAMI_UPLOAD_REV__ || 1, 1) + 1;
  g.__SHINIGAMI_UPLOADS__ = cleanItems;
  g.__SHINIGAMI_DELETED_UPLOAD_IDS__ = Array.from(deleted);
  g.__SHINIGAMI_UPLOAD_REV__ = nextRev;

  ensureDirectories();
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(cleanItems, null, 2), 'utf8');
  } catch {}
  try {
    fs.writeFileSync(TOMBSTONE_FILE, JSON.stringify(Array.from(deleted), null, 2), 'utf8');
  } catch {}

  await writeToKv({
    revision: nextRev,
    deletedIds: Array.from(deleted),
    uploads: cleanItems,
  });
  return nextRev;
}

function detectFileType(fileName: string, mime: string): TileUploadItem['fileType'] {
  const ext = path.extname(fileName).toLowerCase();
  if (mime.startsWith('image/') || ['.png', '.jpg', '.jpeg', '.webp', '.gif', '.svg'].includes(ext)) {
    return 'image';
  }
  if (ext === '.pdf' || mime === 'application/pdf') {
    return 'pdf';
  }
  if (['.doc', '.docx', '.txt', '.rtf', '.odt', '.xlsx', '.xls', '.csv', '.pptx', '.ppt'].includes(ext)) {
    return 'doc';
  }
  if (['.py', '.ts', '.tsx', '.js', '.jsx', '.json', '.cpp', '.c', '.java', '.html', '.css', '.sh', '.sql'].includes(ext)) {
    return 'code';
  }
  if (['.zip', '.rar', '.7z', '.tar', '.gz'].includes(ext)) {
    return 'archive';
  }
  return 'other';
}

// GET /api/upload -> returns all uploads, or ?meta=1 revision ping, or ?tile=..., or streams binary by ?fileId=...
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const fileId = searchParams.get('fileId');
    const isMetaOnly = searchParams.get('meta') === '1';

    // Handle binary file streaming
    if (fileId) {
      const { uploads: all } = await getStoredUploadsAsync();
      const item = all.find((u) => u.id === fileId);
      if (!item) {
        return new NextResponse('File not found', { status: 404 });
      }

      if (item.dataUrl) {
        const parts = item.dataUrl.split(',');
        if (parts[1]) {
          const buffer = Buffer.from(parts[1], 'base64');
          return new NextResponse(buffer, {
            headers: {
              'Content-Type': item.mimeType || 'application/octet-stream',
              'Content-Disposition': `inline; filename="${encodeURIComponent(item.fileName)}"`,
            },
          });
        }
      }

      // Fallback to disk if dataUrl missing
      try {
        const candidates = [item.diskFileName, item.fileName].filter(Boolean) as string[];
        for (const name of candidates) {
          const localPath = path.join(UPLOADS_DIR, name);
          if (fs.existsSync(localPath)) {
            const buffer = fs.readFileSync(localPath);
            return new NextResponse(buffer, {
              headers: {
                'Content-Type': item.mimeType || 'application/octet-stream',
                'Content-Disposition': `inline; filename="${encodeURIComponent(item.fileName)}"`,
              },
            });
          }
        }
      } catch {}

      return new NextResponse('File data unavailable', { status: 404 });
    }

    const tileFilter = searchParams.get('tile');
    const { uploads: all, revision } = await getStoredUploadsAsync();

    if (isMetaOnly) {
      return NextResponse.json({ success: true, revision, count: all.length });
    }

    if (tileFilter && tileFilter !== 'all') {
      const filtered = all.filter((item) => item.tile === tileFilter || item.tile === 'all');
      return NextResponse.json({ success: true, revision, uploads: filtered });
    }

    return NextResponse.json({ success: true, revision, uploads: all });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

// POST /api/upload -> uploads any image, doc, or file (supports single or multiple files) to a specific tile
export async function POST(req: NextRequest) {
  try {
    ensureDirectories();
    const formData = await req.formData();
    
    // Support both 'files' (multiple) and 'file' (single)
    const rawFiles = formData.getAll('files') as File[];
    const singleFile = formData.get('file') as File | null;
    const allFiles: File[] = rawFiles.length > 0 ? rawFiles : (singleFile ? [singleFile] : []);

    const rawTile = ((formData.get('tile') as string) || 'home').trim();
    const tile = rawTile === 'card_studio' ? 'personal_cards' : rawTile;
    const title = (formData.get('title') as string) || '';
    const description = (formData.get('description') as string) || '';
    const badge = (formData.get('badge') as string) || 'Notice';
    const uploader = (formData.get('uploader') as string) || 'Boss ikA (Shinigami)';
    const rawTarget = (formData.get('targetSection') as string) || 'both';
    const targetSection: 'CSE-2' | 'CSE-8' | 'both' = rawTarget === 'CSE-2' || rawTarget === 'CSE-8' ? rawTarget : 'both';

    if (allFiles.length === 0) {
      return NextResponse.json({ success: false, error: 'Koi file select nahi ki gayi!' }, { status: 400 });
    }

    const { uploads: currentList } = await getStoredUploadsAsync();
    const newItems: TileUploadItem[] = [];

    for (let i = 0; i < allFiles.length; i++) {
      const file = allFiles[i];
      if (!file || typeof file.arrayBuffer !== 'function') continue;

      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const mime = file.type || 'application/octet-stream';

      // Create Base64 Data URL — 100% serverless resilient (instant rendering in img src & downloads everywhere)
      const dataUrl = `data:${mime};base64,${buffer.toString('base64')}`;

      // Generate unique ID and safe filename
      const safeName = file.name.replace(/[^a-zA-Z0-9_\-\.]/g, '_');
      const uniqueFileName = `${Date.now()}_${i}_${safeName}`;
      const uploadId = `up-${Date.now()}-${i}-${Math.random().toString(36).substring(2, 7)}`;

      // Try writing to disk, safely catching if read-only on Vercel
      try {
        const destinationPath = path.join(UPLOADS_DIR, uniqueFileName);
        fs.writeFileSync(destinationPath, buffer);
      } catch {
        // Ignored safely on Vercel serverless /var/task
      }

      const fileType = detectFileType(file.name, mime);

      // Compute individual item title:
      // If user typed a custom title and there are multiple files, append (1/N)
      // Otherwise use the friendly file name
      let itemTitle = title.trim();
      if (!itemTitle) {
        const baseName = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' ');
        itemTitle = baseName.charAt(0).toUpperCase() + baseName.slice(1);
      } else if (allFiles.length > 1) {
        itemTitle = `${itemTitle} (${i + 1}/${allFiles.length})`;
      }

      const newItem: TileUploadItem = {
        id: uploadId,
        tile,
        title: itemTitle,
        description: description.trim(),
        badge: badge.trim() || 'Notice',
        fileName: file.name,
        diskFileName: uniqueFileName,
        fileUrl: dataUrl,
        dataUrl,
        fileType,
        mimeType: mime,
        fileSize: file.size,
        uploadedAt: new Date().toLocaleString('en-IN', {
          timeZone: 'Asia/Kolkata',
          day: 'numeric',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }),
        uploadedAtMs: Date.now() + i,
        uploadedBy: uploader,
        targetSection,
      };

      newItems.push(newItem);
    }

    const updatedList = [...newItems, ...currentList];
    const revision = await saveStoredUploadsAsync(updatedList);

    return NextResponse.json({
      success: true,
      revision,
      message: `${newItems.length} file(s) successfully uploaded to tile "${tile}"!`,
      item: newItems[0],
      items: newItems,
      uploads: updatedList,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Upload failed';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

// DELETE /api/upload?id=... OR ?tile=home -> deletes a specific file or clears a tile across devices
export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    const clearTile = searchParams.get('tile');

    if (!id && !clearTile) {
      return NextResponse.json({ success: false, error: 'Missing file ID or tile parameter' }, { status: 400 });
    }

    const { uploads: currentList } = await getStoredUploadsAsync();

    if (clearTile) {
      const targetsToRemove =
        clearTile === 'home'
          ? currentList.filter((i) => i.tile === 'home' || i.tile === 'all')
          : currentList.filter((i) => i.tile === clearTile);
      const removeIds = targetsToRemove.map((t) => t.id);

      for (const target of targetsToRemove) {
        try {
          const candidates = [target.diskFileName, target.fileName].filter(Boolean) as string[];
          for (const name of candidates) {
            const filePath = path.join(UPLOADS_DIR, name);
            if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
          }
        } catch {}
      }

      const removeSet = new Set(removeIds);
      const updatedList = currentList.filter((i) => !removeSet.has(i.id));
      const revision = await saveStoredUploadsAsync(updatedList, removeIds);
      return NextResponse.json({
        success: true,
        revision,
        clearedCount: removeIds.length,
        message: `Cleared ${removeIds.length} file(s) from "${clearTile}"!`,
        uploads: updatedList,
      });
    }

    const target = currentList.find((i) => i.id === id);

    if (target) {
      try {
        const candidates = [target.diskFileName, target.fileName].filter(Boolean) as string[];
        for (const name of candidates) {
          const filePath = path.join(UPLOADS_DIR, name);
          if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
          }
        }
      } catch {}
    }

    const updatedList = currentList.filter((i) => i.id !== id);
    const revision = await saveStoredUploadsAsync(updatedList, id ? [id] : []);

    return NextResponse.json({
      success: true,
      revision,
      message: 'File deleted successfully!',
      uploads: updatedList,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Delete failed';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
