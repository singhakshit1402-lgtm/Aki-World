import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export const maxDuration = 60;
import {
  type TileUploadItem,
  UPLOADS_DIR,
  ensureUploadDirectories,
  extractPlainTextSnippet,
  getStoredUploadsAsync,
  getUploadsMetaFastAsync,
  saveStoredUploadsAsync,
} from '@/lib/uploadStore';
import { uploadBinaryToVercelBlob, fetchVercelBlobBinary } from '@/lib/cloudJsonStore';
import { analyzeUploadedFileWithGemini } from '@/lib/geminiService';
import { getUploadFolderMeta, normalizeUploadFolderId, resolveUploadFolder } from '@/lib/academicLive';
import {
  deleteLearnedFactsAsync,
  saveLearnedFactsAsync,
} from '@/lib/learnedKnowledgeStore';
import { getVerifiedSession, resolveConfinedPath } from '@/lib/serverAuth';

export type { TileUploadItem };

const DANGEROUS_INLINE_EXT_RX = /\.(html?|xhtml|svg|xml|m?js|cjs|swf)$/i;
const DANGEROUS_INLINE_MIME_RX = /(text\/html|application\/xhtml|image\/svg|application\/javascript|text\/javascript|application\/xml|text\/xml)/i;

function buildSafeFileHeaders(
  item: Pick<TileUploadItem, 'fileName' | 'mimeType'> & { tile?: string },
  wantDownload: boolean,
  includeCache = true
): Record<string, string> {
  const safeFileName = (item.fileName || 'file').replace(/[\r\n"]/g, '_');
  const isDangerousInline =
    DANGEROUS_INLINE_EXT_RX.test(safeFileName) ||
    DANGEROUS_INLINE_MIME_RX.test(item.mimeType || '');
  const forceDownload = wantDownload || isDangerousInline;
  const headers: Record<string, string> = {
    'Content-Type': isDangerousInline ? 'application/octet-stream' : item.mimeType || 'application/octet-stream',
    'Content-Disposition': `${forceDownload ? 'attachment' : 'inline'}; filename="${encodeURIComponent(safeFileName)}"`,
    'X-Content-Type-Options': 'nosniff',
  };
  if (isDangerousInline) {
    headers['Content-Security-Policy'] = 'sandbox; default-src \'none\'';
  }
  if (includeCache) {
    headers['Cache-Control'] = item.tile === 'personal_cards'
      ? 'private, max-age=3600'
      : 'public, max-age=86400, s-maxage=86400';
  }
  return headers;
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

// GET /api/upload -> returns visible uploads, or ?meta=1 revision ping, or ?tile=..., or streams binary by ?fileId=...
export async function GET(req: NextRequest) {
  try {
    const session = getVerifiedSession(req);
    const isBoss = Boolean(session?.isBoss);
    const { searchParams } = new URL(req.url);
    const fileId = searchParams.get('fileId');
    const isMetaOnly = searchParams.get('meta') === '1';

    if (fileId) {
      let { uploads: all } = await getStoredUploadsAsync();
      let item = all.find((u) => u.id === fileId);
      if (!item) {
        ({ uploads: all } = await getStoredUploadsAsync(true));
        item = all.find((u) => u.id === fileId);
      }
      if (!item) {
        return new NextResponse('File not found', { status: 404 });
      }
      if (item.tile === 'personal_cards' && !session) {
        return new NextResponse('Authentication required', { status: 401 });
      }

      const wantDownload = searchParams.get('download') === '1';
      const safeHeaders = buildSafeFileHeaders(item, wantDownload);

      if (item.dataUrl) {
        const parts = item.dataUrl.split(',');
        if (parts[1]) {
          const buffer = Buffer.from(parts[1], 'base64');
          return new NextResponse(buffer, { headers: safeHeaders });
        }
      }

      const remoteUrl =
        item.blobUrl || (item.fileUrl && item.fileUrl.startsWith('https://') ? item.fileUrl : '');
      if (remoteUrl) {
        const isDangerousInline =
          DANGEROUS_INLINE_EXT_RX.test(item.fileName || '') ||
          DANGEROUS_INLINE_MIME_RX.test(item.mimeType || '');
        if (!wantDownload && !isDangerousInline && !remoteUrl.includes('.private.blob.vercel-storage.com')) {
          return NextResponse.redirect(remoteUrl, {
            status: 307,
            headers: {
              'Cache-Control': item.tile === 'personal_cards' ? 'private, max-age=3600' : 'public, max-age=3600',
              'X-Content-Type-Options': 'nosniff',
            },
          });
        }
        const proxied = await fetchVercelBlobBinary(remoteUrl);
        if (proxied) {
          return new NextResponse(new Uint8Array(proxied.buffer), {
            headers: buildSafeFileHeaders(
              { fileName: item.fileName, mimeType: item.mimeType || proxied.contentType || 'application/octet-stream' },
              wantDownload
            ),
          });
        }
        if (!remoteUrl.includes('.private.blob.vercel-storage.com') && !isDangerousInline) {
          return NextResponse.redirect(remoteUrl);
        }
      }

      try {
        const candidates = [item.diskFileName, item.fileName].filter(Boolean) as string[];
        for (const name of candidates) {
          const localPath = resolveConfinedPath(UPLOADS_DIR, name);
          if (localPath && fs.existsSync(localPath)) {
            const buffer = fs.readFileSync(localPath);
            return new NextResponse(buffer, { headers: buildSafeFileHeaders(item, wantDownload, false) });
          }
        }
      } catch {}

      return new NextResponse('File data unavailable', { status: 404 });
    }

    if (isMetaOnly) {
      const meta = await getUploadsMetaFastAsync();
      return NextResponse.json({
        success: true,
        revision: meta.revision,
        count: meta.count,
        topId: meta.topId,
        persistentStorage: meta.persistentStorage,
        storageProvider: meta.provider,
      });
    }

    const tileFilter = searchParams.get('tile');
    const sinceRev = Number(searchParams.get('sinceRev') || '0');
    if (sinceRev > 0) {
      const meta = await getUploadsMetaFastAsync();
      if (meta.revision === sinceRev) {
        return NextResponse.json({
          success: true,
          unchanged: true,
          revision: meta.revision,
          count: meta.count,
          persistentStorage: meta.persistentStorage,
          storageProvider: meta.provider,
        });
      }
    }
    const { uploads: all, deletedIds, revision, provider, persistentStorage } = await getStoredUploadsAsync(true);
    const visibleAll = isBoss ? all : all.filter((item) => item.tile !== 'personal_cards');

    if (tileFilter && tileFilter !== 'all') {
      if (tileFilter === 'personal_cards' && !isBoss) {
        return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
      }
      const filtered = visibleAll.filter((item) => item.tile === tileFilter || item.tile === 'all');
      return NextResponse.json({
        success: true,
        revision,
        deletedIds,
        persistentStorage,
        storageProvider: provider,
        uploads: filtered,
      });
    }

    return NextResponse.json({
      success: true,
      revision,
      deletedIds,
      persistentStorage,
      storageProvider: provider,
      uploads: visibleAll,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

// POST /api/upload -> Server-verified Boss-only upload (or authenticated student's own personal_cards photo <= 2.5 MB)
export async function POST(req: NextRequest) {
  try {
    const session = getVerifiedSession(req);
    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Authentication required: Kripya pehle login karein.' },
        { status: 401 }
      );
    }

    ensureUploadDirectories();
    const formData = await req.formData();

    const rawTile = ((formData.get('tile') as string) || 'home').trim();
    const tile = rawTile === 'card_studio' ? 'personal_cards' : rawTile;

    const rawFiles = formData.getAll('files') as File[];
    const singleFile = formData.get('file') as File | null;
    const allFiles: File[] = rawFiles.length > 0 ? rawFiles : singleFile ? [singleFile] : [];

    const isPersonalCardPhotoUpload =
      tile === 'personal_cards' &&
      allFiles.length > 0 &&
      allFiles.every(
        (f) =>
          f &&
          f.type.startsWith('image/') &&
          !DANGEROUS_INLINE_MIME_RX.test(f.type) &&
          !DANGEROUS_INLINE_EXT_RX.test(f.name || '') &&
          f.size <= 2_500_000
      );

    if (!session.isBoss && !isPersonalCardPhotoUpload) {
      return NextResponse.json(
        { success: false, error: 'Forbidden: File upload sirf God / Supreme Boss ikA ke liye allowed hai!' },
        { status: 403 }
      );
    }
    const title = (formData.get('title') as string) || '';
    const description = (formData.get('description') as string) || '';
    const rawKeywords = (formData.get('keywords') as string) || '';
    const rawFolder = ((formData.get('folder') as string) || 'auto').trim();
    const badge = (formData.get('badge') as string) || 'Notice';
    const uploader = session.isBoss
      ? ((formData.get('uploader') as string) || 'Boss ikA (Shinigami)').slice(0, 80)
      : session.adm;
    const rawTarget = (formData.get('targetSection') as string) || 'both';
    const rawDueDate = ((formData.get('dueDate') as string) || '').trim();
    const dueDate = /^\d{4}-\d{2}-\d{2}$/.test(rawDueDate) ? rawDueDate : undefined;
    const targetSection: TileUploadItem['targetSection'] =
      rawTarget === 'CSE-2' ||
      rawTarget === 'CSE-8' ||
      rawTarget === 'CSE-12' ||
      rawTarget === 'CSE-4' ||
      rawTarget === 'CSE-7' ||
      rawTarget === 'CSE-11' ||
      rawTarget === 'AIML-3'
        ? rawTarget
        : 'both';

    if (allFiles.length === 0) {
      return NextResponse.json({ success: false, error: 'Koi file select nahi ki gayi!' }, { status: 400 });
    }

    const userKeywords = rawKeywords
      .split(/[,|#]+/)
      .map((k) => k.trim())
      .filter(Boolean);

    const { uploads: currentList } = await getStoredUploadsAsync(true);
    const newItems: TileUploadItem[] = [];
    const factsToLearn: Array<{
      sourceType: 'upload';
      sourceId: string;
      title: string;
      fact: string;
      category: string;
      keywords: string[];
    }> = [];

    for (let i = 0; i < allFiles.length; i++) {
      const file = allFiles[i];
      if (!file || typeof file.arrayBuffer !== 'function') continue;

      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const mime = file.type || 'application/octet-stream';
      const base64Data = buffer.toString('base64');
      const dataUrl = `data:${mime};base64,${base64Data}`;

      const safeName = file.name.replace(/[^a-zA-Z0-9_\-\.]/g, '_');
      const uniqueFileName = `${Date.now()}_${i}_${safeName}`;
      const uploadId = `up-${Date.now()}-${i}-${Math.random().toString(36).substring(2, 7)}`;

      const blobUrl =
        buffer.length > 40 * 1024
          ? await uploadBinaryToVercelBlob(`ika-files/${uniqueFileName}`, buffer, mime)
          : null;

      try {
        const destPath = resolveConfinedPath(UPLOADS_DIR, uniqueFileName);
        if (destPath) fs.writeFileSync(destPath, buffer);
      } catch {}

      const fileType = detectFileType(file.name, mime);

      let itemTitle = title.trim();
      if (!itemTitle) {
        const baseName = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' ');
        itemTitle = baseName.charAt(0).toUpperCase() + baseName.slice(1);
      } else if (allFiles.length > 1) {
        itemTitle = `${itemTitle} (${i + 1}/${allFiles.length})`;
      }

      const extractedText = extractPlainTextSnippet(buffer, file.name, mime);
      const analyzed = session.isBoss
        ? await analyzeUploadedFileWithGemini({
            fileName: file.name,
            mimeType: mime,
            base64Data,
            extractedText,
            title: itemTitle,
            description: description.trim(),
            userKeywords,
            tile,
          })
        : {
            aiSummary: itemTitle,
            keywords: userKeywords.slice(0, 6),
            folder: 'general',
            learnedFacts: [],
          };

      const stableProxyUrl = `/api/upload?fileId=${encodeURIComponent(uploadId)}`;
      const isCompactInlineImage = fileType === 'image' && buffer.length <= 280 * 1024;
      const isPrivateBlob = Boolean(blobUrl && blobUrl.includes('.private.blob.vercel-storage.com'));

      const manualFolder = rawFolder !== 'auto' ? normalizeUploadFolderId(rawFolder) : null;
      const resolvedFolder =
        manualFolder ||
        resolveUploadFolder({
          folder: analyzed.folder,
          tile,
          badge: badge.trim() || 'Notice',
          title: itemTitle,
          description: description.trim(),
          aiSummary: analyzed.aiSummary,
          extractedText,
          fileName: file.name,
          fileType,
          keywords: analyzed.keywords,
        });
      const folderMeta = getUploadFolderMeta(resolvedFolder);

      const newItem: TileUploadItem = {
        id: uploadId,
        tile,
        folder: resolvedFolder,
        title: itemTitle,
        description: description.trim(),
        badge: badge.trim() || 'Notice',
        keywords: analyzed.keywords,
        aiSummary: analyzed.aiSummary,
        extractedText: extractedText || undefined,
        fileName: file.name,
        diskFileName: uniqueFileName,
        fileUrl: blobUrl && !isPrivateBlob ? blobUrl : stableProxyUrl,
        ...(blobUrl ? { blobUrl } : {}),
        ...(isCompactInlineImage || !blobUrl ? { dataUrl } : {}),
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
        ...(dueDate ? { dueDate } : {}),
      };

      if (session.isBoss && Array.isArray(analyzed.learnedFacts) && analyzed.learnedFacts.length > 0) {
        analyzed.learnedFacts.forEach((f) => {
          factsToLearn.push({
            sourceType: 'upload',
            sourceId: uploadId,
            title: f.title || itemTitle,
            fact: f.fact,
            category: `${folderMeta.label} (${f.category || tile})`,
            keywords: analyzed.keywords,
          });
        });
      }

      newItems.push(newItem);
    }

    const updatedList = [...newItems, ...currentList];
    const { revision, provider, persistentStorage } = await saveStoredUploadsAsync(updatedList);
    const { addedCount: learnedAddedCount } = session.isBoss
      ? await saveLearnedFactsAsync(factsToLearn)
      : { addedCount: 0 };

    return NextResponse.json({
      success: true,
      revision,
      persistentStorage,
      storageProvider: provider,
      learnedAddedCount,
      message: `${newItems.length} file(s) successfully uploaded to tile "${tile}"!`,
      item: newItems[0],
      items: newItems,
      uploads: session.isBoss ? updatedList : updatedList.filter((item) => item.tile !== 'personal_cards'),
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Upload failed';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

// PATCH /api/upload -> Server-verified Boss-only metadata edit (e.g. set/clear assignment submission dueDate)
export async function PATCH(req: NextRequest) {
  try {
    const session = getVerifiedSession(req);
    if (!session?.isBoss) {
      return NextResponse.json(
        { success: false, error: 'Forbidden: Submission date edit sirf God / Supreme Boss ikA ke liye allowed hai!' },
        { status: 403 }
      );
    }
    const body = (await req.json().catch(() => ({}))) as {
      id?: string;
      action?: string;
      dueDate?: string | null;
    };
    const id = String(body.id || '').trim();
    if (!id) {
      return NextResponse.json({ success: false, error: 'Missing file ID' }, { status: 400 });
    }
    const rawDue = typeof body.dueDate === 'string' ? body.dueDate.trim() : '';
    const cleanDue = rawDue === '' ? undefined : /^\d{4}-\d{2}-\d{2}$/.test(rawDue) ? rawDue : '__INVALID__';
    if (cleanDue === '__INVALID__') {
      return NextResponse.json({ success: false, error: 'Invalid date format (use YYYY-MM-DD)' }, { status: 400 });
    }

    const { uploads: currentList } = await getStoredUploadsAsync(true);
    let updatedItem: TileUploadItem | null = null;
    const updatedList = currentList.map((item) => {
      if (item.id !== id) return item;
      const next: TileUploadItem = { ...item };
      if (cleanDue) next.dueDate = cleanDue;
      else delete next.dueDate;
      updatedItem = next;
      return next;
    });

    if (!updatedItem) {
      return NextResponse.json({ success: false, error: 'File not found' }, { status: 404 });
    }

    const { revision, provider, persistentStorage } = await saveStoredUploadsAsync(updatedList);
    return NextResponse.json({
      success: true,
      revision,
      persistentStorage,
      storageProvider: provider,
      item: updatedItem,
      uploads: updatedList,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Update failed';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

// DELETE /api/upload?id=... OR ?tile=home -> Server-verified Boss-only delete
export async function DELETE(req: NextRequest) {
  try {
    const session = getVerifiedSession(req);
    if (!session?.isBoss) {
      return NextResponse.json(
        { success: false, error: 'Forbidden: File delete sirf God / Supreme Boss ikA ke liye allowed hai!' },
        { status: 403 }
      );
    }
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    const clearTile = searchParams.get('tile');

    if (!id && !clearTile) {
      return NextResponse.json({ success: false, error: 'Missing file ID or tile parameter' }, { status: 400 });
    }

    const { uploads: currentList } = await getStoredUploadsAsync(true);

    const unlinkTargetSafely = (target: TileUploadItem) => {
      try {
        const candidates = [target.diskFileName, target.fileName].filter(Boolean) as string[];
        for (const name of candidates) {
          const filePath = resolveConfinedPath(UPLOADS_DIR, name);
          if (filePath && fs.existsSync(filePath)) fs.unlinkSync(filePath);
        }
      } catch {}
    };

    if (clearTile) {
      const targetsToRemove =
        clearTile === 'home'
          ? currentList.filter((i) => i.tile === 'home' || i.tile === 'all')
          : currentList.filter((i) => i.tile === clearTile);
      const removeIds = targetsToRemove.map((t) => t.id);

      for (const target of targetsToRemove) unlinkTargetSafely(target);

      const removeSet = new Set(removeIds);
      const updatedList = currentList.filter((i) => !removeSet.has(i.id));
      const { revision, provider, persistentStorage } = await saveStoredUploadsAsync(updatedList, removeIds);
      for (const rId of removeIds) {
        await deleteLearnedFactsAsync({ sourceId: rId });
      }
      return NextResponse.json({
        success: true,
        revision,
        persistentStorage,
        storageProvider: provider,
        clearedCount: removeIds.length,
        message: `Cleared ${removeIds.length} file(s) from "${clearTile}"!`,
        uploads: updatedList,
      });
    }

    const target = currentList.find((i) => i.id === id);
    if (target) unlinkTargetSafely(target);

    const updatedList = currentList.filter((i) => i.id !== id);
    const isStaticLibraryItem = Boolean(id && (id.startsWith('col-') || id.startsWith('paper-')));
    const { revision, provider, persistentStorage } = await saveStoredUploadsAsync(updatedList, id ? [id] : []);
    if (id && !isStaticLibraryItem) {
      await deleteLearnedFactsAsync({ sourceId: id });
    }
    const { deletedIds } = await getStoredUploadsAsync(false);

    return NextResponse.json({
      success: true,
      revision,
      deletedIds,
      persistentStorage,
      storageProvider: provider,
      message: isStaticLibraryItem
        ? 'Built-in file removed globally for all students!'
        : 'File deleted successfully!',
      uploads: updatedList,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Delete failed';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
