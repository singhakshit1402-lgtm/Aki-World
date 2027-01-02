'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { closeNavLayer, useNavBackLayer } from '@/lib/navStack';
import type { TileUploadItem } from '@/app/api/upload/route';
import {
  buildBossWhatsAppUrls,
  buildRandomBossPromoHookUrl,
  getUploadFolderMeta,
  isAssignmentUpload,
  openInAppDocument,
  resolveUploadFolder,
  type UploadFolderId,
  type UploadFolderMeta,
} from '@/lib/academicLive';
import {
  buildFileShareUrl,
  extractAssignmentDueDate,
  getDueStatusInfo,
  isTrackableAssignment,
  loadCompletedAssignments,
  shareDirectLink,
} from '@/lib/assignmentMeta';

interface TileAttachmentsProps {
  tileId: string;
  tileName?: string;
  uploads: TileUploadItem[];
  isBoss: boolean;
  bossEmail?: string;
  userSection?: string;
  includeAllPortalTiles?: boolean;
  highlightedUploadId?: string | null;
  onDelete?: (id: string) => void;
  onOpenUploadModal?: (tileId: string) => void;
}

export default function TileAttachments({
  tileId,
  tileName,
  uploads,
  isBoss,
  bossEmail,
  userSection,
  includeAllPortalTiles = false,
  highlightedUploadId = null,
  onDelete,
  onOpenUploadModal,
}: TileAttachmentsProps) {
  const [selectedPreviewImage, setSelectedPreviewImage] = useState<TileUploadItem | null>(null);
  const [bossSectionFilter, setBossSectionFilter] = useState<'all' | 'CSE-2' | 'CSE-8' | 'CSE-12'>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'folders' | 'flat'>('folders');
  const [selectedFolder, setSelectedFolder] = useState<UploadFolderId | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [completedMap, setCompletedMap] = useState<Record<string, boolean>>({});
  const [editingDateId, setEditingDateId] = useState<string | null>(null);
  const [draftDate, setDraftDate] = useState<string>('');

  const folderLayerId = `tile:folder:${tileId}`;
  const lightboxLayerId = `tile:lightbox:${tileId}`;

  const closeFolderView = useCallback(() => {
    closeNavLayer(folderLayerId, () => setSelectedFolder(null));
  }, [folderLayerId]);

  const closeLightbox = useCallback(() => {
    closeNavLayer(lightboxLayerId, () => setSelectedPreviewImage(null));
  }, [lightboxLayerId]);

  useNavBackLayer(Boolean(selectedFolder), folderLayerId, () => setSelectedFolder(null), 'subview');
  useNavBackLayer(Boolean(selectedPreviewImage), lightboxLayerId, () => setSelectedPreviewImage(null), 'overlay');

  useEffect(() => {
    if (!selectedPreviewImage) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedPreviewImage, closeLightbox]);

  useEffect(() => {
    setCompletedMap(loadCompletedAssignments());
    const sync = (e: Event) => {
      const detail = (e as CustomEvent<Record<string, boolean>>).detail;
      setCompletedMap(detail || loadCompletedAssignments());
    };
    window.addEventListener('ika:assignments-updated', sync);
    return () => window.removeEventListener('ika:assignments-updated', sync);
  }, []);

  const saveBossDueDate = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const res = await fetch('/api/upload', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, action: 'SET_DUE_DATE', dueDate: draftDate || '' }),
      });
      const data = (await res.json()) as { success?: boolean; uploads?: TileUploadItem[] };
      if (data.success && Array.isArray(data.uploads)) {
        window.dispatchEvent(new CustomEvent('ika:uploads-updated', { detail: data.uploads }));
      }
    } finally {
      setEditingDateId(null);
    }
  };

  const tileItems = uploads.filter((u) => {
    const matchesTile = includeAllPortalTiles
      ? u.tile !== 'personal_cards'
      : tileId === 'assignments'
      ? isAssignmentUpload(u)
      : u.tile === tileId || u.tile === 'all';

    if (!matchesTile) return false;

    const isCommonUpload = !u.targetSection || u.targetSection === 'both' || String(u.targetSection) === 'all';

    if (isBoss) {
      if (bossSectionFilter === 'all') return true;
      if (bossSectionFilter === 'CSE-2') return u.targetSection === 'CSE-2' || isCommonUpload;
      if (bossSectionFilter === 'CSE-8') return u.targetSection === 'CSE-8' || isCommonUpload;
      if (bossSectionFilter === 'CSE-12') return String(u.targetSection || '') === 'CSE-12' || isCommonUpload;
      return true;
    }

    // Student filtering: all shared/common uploads ('both'/'all'/untagged) + student's own section
    if (isCommonUpload) return true;
    if (userSection && u.targetSection === userSection) return true;
    if (!userSection) return true;
    return false;
  });

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getFileIcon = (type: TileUploadItem['fileType']) => {
    switch (type) {
      case 'image':
        return '🖼️';
      case 'pdf':
        return '📕';
      case 'doc':
        return '📄';
      case 'code':
        return '💻';
      case 'archive':
        return '📦';
      default:
        return '📎';
    }
  };

  // Safe in-app document/PDF opener: keeps Home-Screen PWA history intact so swiping/pressing Back returns cleanly inside app
  const openFileInNewTab = (item: TileUploadItem, e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
    }
    if (typeof window === 'undefined') return;

    const fallbackUrl = `/api/upload?fileId=${encodeURIComponent(item.id)}`;
    const downloadUrl = item.dataUrl || `${fallbackUrl}&download=1`;

    // 1. Base64 Data URL -> Blob URL (Opens cleanly inside in-app PDF/File viewer)
    if (item.dataUrl) {
      try {
        const parts = item.dataUrl.split(',');
        const mime = parts[0].match(/:(.*?);/)?.[1] || item.mimeType || 'application/octet-stream';
        const byteCharacters = atob(parts[1]);
        const byteNumbers = new Uint8Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const blob = new Blob([byteNumbers.buffer as ArrayBuffer], { type: mime });
        const blobUrl = URL.createObjectURL(blob);
        openInAppDocument({
          url: blobUrl,
          downloadUrl,
          title: item.title,
          fileName: item.fileName,
          mimeType: mime,
          uploadId: item.id,
          isAssignment: isAssignmentUpload(item) && isTrackableAssignment(item),
          dueDate: extractAssignmentDueDate(item) || undefined,
        });
        return;
      } catch {
        // Fallback
      }
    }

    // 2. Direct public server/external URL (skip private Vercel Blob URLs directly — proxy them instead)
    if (
      item.fileUrl &&
      !item.fileUrl.startsWith('data:') &&
      !item.fileUrl.includes('.private.blob.vercel-storage.com')
    ) {
      openInAppDocument({
        url: item.fileUrl,
        downloadUrl: item.fileUrl,
        title: item.title,
        fileName: item.fileName,
        mimeType: item.mimeType,
        uploadId: item.id,
        isAssignment: isAssignmentUpload(item) && isTrackableAssignment(item),
        dueDate: extractAssignmentDueDate(item) || undefined,
      });
      return;
    }

    // 3. Fallback server streaming endpoint (proxies Vercel Blob securely with Bearer token)
    openInAppDocument({
      url: fallbackUrl,
      downloadUrl,
      title: item.title,
      fileName: item.fileName,
      mimeType: item.mimeType,
      uploadId: item.id,
      isAssignment: isAssignmentUpload(item) && isTrackableAssignment(item),
      dueDate: extractAssignmentDueDate(item) || undefined,
    });
  };

  const latestTileItem = tileItems.find((u) => !u.id.startsWith('up-seed-')) || tileItems[0];
  const latestWaUrls = latestTileItem ? buildBossWhatsAppUrls(latestTileItem) : null;

  const folderGroups = useMemo(() => {
    const map = new Map<UploadFolderId, { meta: UploadFolderMeta; items: TileUploadItem[]; latestMs: number }>();
    for (const item of tileItems) {
      const fId = resolveUploadFolder(item);
      const meta = getUploadFolderMeta(fId);
      const existing = map.get(fId);
      const ts = item.uploadedAtMs || 0;
      if (existing) {
        existing.items.push(item);
        if (ts > existing.latestMs) existing.latestMs = ts;
      } else {
        map.set(fId, { meta, items: [item], latestMs: ts });
      }
    }
    return Array.from(map.values()).sort((a, b) => b.latestMs - a.latestMs || b.items.length - a.items.length);
  }, [tileItems]);

  // If a direct deep-link highlights a file, automatically open the folder containing that file
  useEffect(() => {
    if (!highlightedUploadId) return;
    const match = tileItems.find((u) => u.id === highlightedUploadId);
    if (match) {
      setSelectedFolder(resolveUploadFolder(match));
      setViewMode('folders');
    }
  }, [highlightedUploadId, tileItems]);

  // Reset selected folder if it becomes empty (e.g. after filter or deletion)
  useEffect(() => {
    if (selectedFolder && !folderGroups.some((g) => g.meta.id === selectedFolder)) {
      setSelectedFolder(null);
    }
  }, [selectedFolder, folderGroups]);

  const trimmedSearch = searchQuery.trim().toLowerCase();
  const displayedItems = useMemo(() => {
    let base = tileItems;
    if (trimmedSearch) {
      base = tileItems.filter((item) => {
        const fMeta = getUploadFolderMeta(resolveUploadFolder(item));
        const bag = [
          item.title,
          item.fileName,
          item.description || '',
          item.aiSummary || '',
          item.badge || '',
          fMeta.label,
          ...(item.keywords || []),
        ]
          .join(' ')
          .toLowerCase();
        return bag.includes(trimmedSearch);
      });
      return base;
    }
    if (viewMode === 'folders' && selectedFolder) {
      return tileItems.filter((item) => resolveUploadFolder(item) === selectedFolder);
    }
    return tileItems;
  }, [tileItems, trimmedSearch, viewMode, selectedFolder]);

  const activeFolderGroup = selectedFolder ? folderGroups.find((g) => g.meta.id === selectedFolder) || null : null;
  const showFolderCards = tileItems.length > 0 && viewMode === 'folders' && !selectedFolder && !trimmedSearch;

  if (tileItems.length === 0 && !isBoss) {
    return null;
  }

  return (
    <div className="w-full space-y-3 pt-3">
      {/* Header bar */}
      <div className="flex items-center justify-between flex-wrap gap-2 px-1">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm opacity-90">🗂️</span>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
            {tileName ? `${tileName}` : 'Shared Files & Documents'}
          </h4>
          <span className="px-2 py-0.5 rounded-full bg-black/50 backdrop-blur-sm text-slate-100 border border-white/15 text-[10px] font-mono">
            {folderGroups.length} {folderGroups.length === 1 ? 'Folder' : 'Folders'} • {tileItems.length} {tileItems.length === 1 ? 'File' : 'Files'}
          </span>
          {isBoss && latestTileItem && latestWaUrls && (
            <>
              <a
                href={latestWaUrls.fullNoticeUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="tile-boss-whatsapp-btn"
                title={`Direct File Full Notice WhatsApp message for "${latestTileItem.title}"`}
                className="px-2.5 py-0.5 rounded-full bg-emerald-500/25 hover:bg-emerald-500 text-emerald-100 hover:text-black border border-emerald-400/55 text-[10px] font-bold transition inline-flex items-center gap-1"
              >
                <span>📲</span>
                <span>Full Notice</span>
              </a>
              <a
                href={latestWaUrls.hookTeaserUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="tile-boss-whatsapp-hook-btn"
                onClick={(e) => {
                  e.currentTarget.href = buildRandomBossPromoHookUrl(latestTileItem);
                }}
                title="Random stylized website promo hook + latest upload teaser (opens Overview)"
                className="px-2.5 py-0.5 rounded-full bg-amber-500/20 hover:bg-amber-400 text-amber-100 hover:text-black border border-amber-400/50 text-[10px] font-bold transition inline-flex items-center gap-1"
              >
                <span>🪝</span>
                <span>Hook / Teaser</span>
              </a>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Folders / All Flat View Switcher */}
          {tileItems.length > 0 && (
            <div className="flex items-center gap-1 bg-black/50 p-1 rounded-xl border border-white/10 text-[10px] font-bold font-mono">
              <button
                type="button"
                data-testid="view-mode-folders-btn"
                onClick={() => {
                  setViewMode('folders');
                  setSelectedFolder(null);
                  setSearchQuery('');
                }}
                className={`px-2.5 py-0.5 rounded-lg transition cursor-pointer ${
                  viewMode === 'folders'
                    ? 'bg-emerald-600/85 text-white'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                📁 Folders ({folderGroups.length})
              </button>
              <button
                type="button"
                data-testid="view-mode-flat-btn"
                onClick={() => {
                  setViewMode('flat');
                  setSelectedFolder(null);
                }}
                className={`px-2.5 py-0.5 rounded-lg transition cursor-pointer ${
                  viewMode === 'flat'
                    ? 'bg-sky-600/85 text-white'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                📄 All ({tileItems.length})
              </button>
            </div>
          )}

          {/* Boss Section Filter Switcher */}
          {isBoss && (
            <div className="flex items-center gap-1 bg-black/50 p-1 rounded-xl border border-white/10 text-[10px] font-bold font-mono">
              <button
                type="button"
                onClick={() => setBossSectionFilter('all')}
                className={`px-2 py-0.5 rounded-lg transition cursor-pointer ${
                  bossSectionFilter === 'all'
                    ? 'bg-amber-600 text-white'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => setBossSectionFilter('CSE-2')}
                className={`px-2 py-0.5 rounded-lg transition cursor-pointer ${
                  bossSectionFilter === 'CSE-2'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                CSE-2
              </button>
              <button
                type="button"
                onClick={() => setBossSectionFilter('CSE-8')}
                className={`px-2 py-0.5 rounded-lg transition cursor-pointer ${
                  bossSectionFilter === 'CSE-8'
                    ? 'bg-purple-600 text-white'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                CSE-8
              </button>
              <button
                type="button"
                onClick={() => setBossSectionFilter('CSE-12')}
                className={`px-2 py-0.5 rounded-lg transition cursor-pointer ${
                  bossSectionFilter === 'CSE-12'
                    ? 'bg-emerald-600 text-white'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                CSE-12
              </button>
            </div>
          )}

          {isBoss && onOpenUploadModal && (
            <button
              type="button"
              onClick={() => onOpenUploadModal(tileId)}
              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition"
            >
              <span>＋</span> Upload File
            </button>
          )}
        </div>
      </div>

      {/* Inline Search + Open Folder Breadcrumb */}
      {tileItems.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          {activeFolderGroup && !trimmedSearch ? (
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                data-testid="folder-back-btn"
                onClick={closeFolderView}
                className="px-3 py-1 rounded-xl bg-black/60 hover:bg-black/80 border border-white/20 text-xs font-bold text-slate-100 cursor-pointer transition flex items-center gap-1.5"
              >
                <span>←</span>
                <span>All Folders</span>
              </button>
              <span className="text-slate-400 text-xs">/</span>
              <div className="px-3 py-1 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-xs font-bold text-emerald-100 flex items-center gap-1.5">
                <span>{activeFolderGroup.meta.icon}</span>
                <span>{activeFolderGroup.meta.label}</span>
                <span className="ml-1 px-1.5 py-0.5 rounded-full bg-black/50 text-[10px] font-mono text-emerald-200">
                  {activeFolderGroup.items.length}
                </span>
              </div>
            </div>
          ) : (
            <p className="text-[11px] text-slate-300 font-medium">
              {showFolderCards
                ? '📂 Files are auto-organized into folders by content — tap any folder to open:'
                : trimmedSearch
                ? `🔎 Showing ${displayedItems.length} match${displayedItems.length === 1 ? '' : 'es'} across all folders:`
                : '📄 Showing all uploaded files with their folder tags:'}
            </p>
          )}

          {tileItems.length >= 2 && (
            <div className="relative w-full sm:w-64">
              <input
                type="text"
                data-testid="folder-search-input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search files, subjects, keywords..."
                className="w-full rounded-xl bg-black/55 border border-white/15 focus:border-amber-400/60 px-3 py-1.5 pr-7 text-xs text-white placeholder-slate-400 outline-none transition"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-slate-300 hover:text-white cursor-pointer"
                  title="Clear search"
                >
                  ✕
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Empty State */}
      {tileItems.length === 0 && (
        <div className="glossy-tile p-4 rounded-2xl border border-dashed border-white/15 text-center space-y-2">
          <p className="text-xs text-slate-300">
            Iss tile me abhi koi image ya document upload nahi hai.
          </p>
          {isBoss && onOpenUploadModal && (
            <button
              type="button"
              onClick={() => onOpenUploadModal(tileId)}
              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 text-xs font-semibold cursor-pointer transition inline-flex items-center gap-1"
            >
              <span>＋</span> Upload File
            </button>
          )}
        </div>
      )}

      {/* Organized Folders Grid */}
      {showFolderCards && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {folderGroups.map((group) => (
            <button
              key={group.meta.id}
              type="button"
              data-testid={`folder-card-${group.meta.id}`}
              onClick={() => setSelectedFolder(group.meta.id)}
              className="group text-left p-4 rounded-2xl bg-black/55 hover:bg-black/72 backdrop-blur-md border border-white/20 hover:border-amber-400/60 shadow-[0_12px_30px_rgba(0,0,0,0.52)] transition-all duration-200 cursor-pointer flex flex-col justify-between gap-3 active:scale-[0.99]"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-400/35 flex items-center justify-center text-xl shadow-inner group-hover:scale-105 transition">
                      {group.meta.icon}
                    </span>
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-amber-300/90 block">
                        📁 Folder
                      </span>
                      <h5 className="text-sm font-bold text-white group-hover:text-amber-200 transition leading-tight">
                        {group.meta.label}
                      </h5>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-mono font-bold text-white shrink-0">
                    {group.items.length} {group.items.length === 1 ? 'File' : 'Files'}
                  </span>
                </div>

                <p className="text-[11px] text-slate-300 leading-snug line-clamp-2">
                  {group.meta.description}
                </p>

                <div className="space-y-1 pt-1">
                  {group.items.slice(0, 2).map((preview) => (
                    <div
                      key={preview.id}
                      className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-black/45 border border-white/10 text-[10px] text-slate-200 truncate"
                    >
                      <span className="shrink-0">{getFileIcon(preview.fileType)}</span>
                      <span className="truncate font-medium">{preview.title}</span>
                    </div>
                  ))}
                  {group.items.length > 2 && (
                    <div className="text-[10px] font-mono text-amber-300/90 pl-1">
                      +{group.items.length - 2} more file{group.items.length - 2 > 1 ? 's' : ''} inside...
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-white/[0.08] text-[10px] font-mono text-slate-300">
                <span className="truncate max-w-[140px]">Latest: {group.items[0]?.uploadedAt?.split(',')[0] || 'Synced'}</span>
                <span className="text-amber-300 font-bold group-hover:translate-x-0.5 transition-transform">
                  Open Folder →
                </span>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Search Empty State */}
      {!showFolderCards && tileItems.length > 0 && displayedItems.length === 0 && (
        <div className="glossy-tile p-4 rounded-2xl border border-dashed border-white/15 text-center space-y-2">
          <p className="text-xs text-slate-200">
            &ldquo;{searchQuery}&rdquo; se matching koi file nahi mili.
          </p>
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="px-3 py-1 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-white cursor-pointer"
          >
            Clear Search
          </button>
        </div>
      )}

      {/* Grid of uploaded items inside selected folder / search / flat view */}
      {!showFolderCards && displayedItems.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {displayedItems.map((item) => {
            const isHighlighted = Boolean(highlightedUploadId && highlightedUploadId === item.id);
            const itemFolderMeta = getUploadFolderMeta(resolveUploadFolder(item));
            const isAssgn = isAssignmentUpload(item);
            const isTrackable = isAssgn && isTrackableAssignment(item);
            const dueIso = extractAssignmentDueDate(item);
            const dueInfo = isTrackable ? getDueStatusInfo(dueIso) : null;
            const isDone = isTrackable && Boolean(completedMap[item.id]);
            return (
            <div
              key={item.id}
              data-upload-id={item.id}
              onClick={(e) => openFileInNewTab(item, e)}
              className={`group relative p-3.5 rounded-2xl bg-black/55 hover:bg-black/68 backdrop-blur-md border shadow-[0_12px_32px_rgba(0,0,0,0.55)] flex flex-col justify-between transition-all duration-300 cursor-pointer ${
                isHighlighted
                  ? 'border-emerald-400 ring-2 ring-emerald-400/75 shadow-[0_0_28px_rgba(52,211,153,0.48)] animate-pulse'
                  : 'border-white/20 hover:border-red-400/60'
              }`}
            >
              <div>
                {/* Image preview banner */}
                {item.fileType === 'image' && (() => {
                  const proxyUrl = `/api/upload?fileId=${encodeURIComponent(item.id)}`;
                  const primarySrc =
                    item.dataUrl ||
                    (item.fileUrl && !item.fileUrl.includes('.private.blob.vercel-storage.com')
                      ? item.fileUrl
                      : proxyUrl);
                  return (
                  <div
                    onClick={(e) => openFileInNewTab(item, e)}
                    className="relative w-full h-36 rounded-xl overflow-hidden bg-black/80 mb-2.5 cursor-pointer group-hover:scale-[1.02] transition"
                  >
                    <img
                      src={primarySrc}
                      alt={item.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        const imgEl = e.currentTarget;
                        if (imgEl.dataset.proxyTried !== '1' && !primarySrc.endsWith(proxyUrl)) {
                          imgEl.dataset.proxyTried = '1';
                          imgEl.src = proxyUrl;
                        }
                      }}
                    />
                    <div className="absolute inset-0 bg-black/40 group-hover:bg-transparent transition flex items-center justify-center">
                      <span className="opacity-0 group-hover:opacity-100 px-2.5 py-1 rounded-lg bg-black/80 text-[10px] text-white font-bold backdrop-blur-sm transition flex items-center gap-1 border border-white/20">
                        <span>↗</span> Open in New Tab
                      </span>
                    </div>
                  </div>
                  );
                })()}

                {/* Non-image document / PDF preview box */}
                {item.fileType !== 'image' && (
                  <div
                    onClick={(e) => openFileInNewTab(item, e)}
                    className="w-full p-3 rounded-xl bg-black/45 group-hover:bg-black/60 border border-white/10 group-hover:border-red-400/40 mb-2.5 flex items-center justify-between transition"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-2xl">{getFileIcon(item.fileType)}</span>
                      <div>
                        <span className="text-[11px] font-bold text-white group-hover:text-red-300 font-mono transition block truncate max-w-[170px]">
                          {item.fileName}
                        </span>
                        <span className="text-[9px] text-slate-300">
                          {formatFileSize(item.fileSize)} • Click to Open ↗
                        </span>
                      </div>
                    </div>
                    <span className="text-xs text-red-400 group-hover:translate-x-0.5 transition-transform font-bold">↗</span>
                  </div>
                )}

                {/* Badge, targetSection and timestamp */}
                <div className="flex items-center justify-between text-[10px] font-mono text-gray-400 mb-1 gap-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {isHighlighted && (
                      <span className="px-2 py-0.5 rounded-md bg-emerald-500 text-black font-extrabold uppercase tracking-wider">
                        🎯 DIRECT FILE
                      </span>
                    )}
                      <span className="px-2 py-0.5 rounded-md bg-white/10 text-amber-300 font-bold uppercase tracking-wider">
                        {item.badge || item.fileType.toUpperCase()}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSearchQuery('');
                          setViewMode('folders');
                          setSelectedFolder(itemFolderMeta.id);
                        }}
                        title={`Open ${itemFolderMeta.label} folder`}
                        className="px-2 py-0.5 rounded-md bg-emerald-500/15 hover:bg-emerald-500/30 border border-emerald-400/30 text-emerald-200 font-bold tracking-tight cursor-pointer transition"
                      >
                        {itemFolderMeta.icon} {itemFolderMeta.shortLabel}
                      </button>
                      {isDone && (
                        <span className="px-1.5 py-0.5 rounded-md text-[9px] font-bold bg-emerald-500/25 text-emerald-200 border border-emerald-400/40">
                          ✓ Done
                        </span>
                      )}
                      {dueInfo && !isDone && (
                        <span className={`px-1.5 py-0.5 rounded-md text-[9px] font-bold border ${dueInfo.badgeClass}`}>
                          ⏰ {dueInfo.chipText}
                        </span>
                      )}
                    <span
                      className={`px-1.5 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider font-mono ${
                        item.targetSection === 'CSE-2'
                          ? 'bg-blue-500/20 text-blue-300 border border-blue-500/40'
                          : item.targetSection === 'CSE-8'
                          ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                          : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      }`}
                    >
                      {item.targetSection && item.targetSection !== 'both' && item.targetSection !== 'all'
                        ? item.targetSection
                        : '🌟 All'}
                    </span>
                  </div>
                  <span className="shrink-0">{formatFileSize(item.fileSize)}</span>
                </div>

                {/* Title */}
                <h5 className="text-sm font-bold text-white line-clamp-1 group-hover:text-red-300 transition">
                  {item.title}
                </h5>

                {/* Summary / Description in Easy Hinglish */}
                {(item.aiSummary || item.description) && (
                  <p className="text-[11px] text-slate-100 mt-1 line-clamp-3 leading-relaxed bg-black/45 rounded-lg px-2.5 py-1.5 border border-white/10">
                    <span className="text-amber-300 font-semibold">💡 Summary: </span>
                    {item.aiSummary || item.description}
                  </p>
                )}

                {/* Filename & date */}
                <div className="text-[10px] text-slate-300 mt-2 truncate font-mono">
                  <span>{item.fileName}</span> • <span>{item.uploadedAt}</span>
                </div>
                {isBoss && editingDateId === item.id && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="flex items-center gap-1.5 flex-wrap mt-2 p-2 rounded-xl bg-black/60 border border-amber-400/35"
                  >
                    <input
                      type="date"
                      value={draftDate}
                      onChange={(e) => setDraftDate(e.target.value)}
                      className="bg-zinc-900 border border-white/20 rounded-lg px-2 py-1 text-[10px] text-white outline-none [color-scheme:dark]"
                    />
                    <button
                      type="button"
                      onClick={(e) => void saveBossDueDate(item.id, e)}
                      className="px-2 py-1 rounded-lg bg-amber-500 text-black text-[10px] font-bold cursor-pointer"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingDateId(null);
                      }}
                      className="px-2 py-1 rounded-lg bg-white/10 text-slate-300 text-[10px] cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 mt-3 pt-2.5 border-t border-white/[0.08]">
                <button
                  type="button"
                  onClick={(e) => openFileInNewTab(item, e)}
                  className="flex-1 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <span>↗</span> Open File
                </button>

                <a
                  href={item.dataUrl || `/api/upload?fileId=${encodeURIComponent(item.id)}&download=1`}
                  download={item.fileName}
                  onClick={(e) => e.stopPropagation()}
                  title="Direct Download"
                  className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center justify-center gap-1 transition cursor-pointer"
                >
                  <span>⬇️</span>
                </a>

                <button
                  type="button"
                  onClick={async (e) => {
                    e.stopPropagation();
                    const res = await shareDirectLink({
                      url: buildFileShareUrl(item.id),
                      title: item.title,
                      text: `Open "${item.title}" on ABES Campus Oracle`,
                    });
                    if (res !== 'failed') {
                      setCopiedId(item.id);
                      window.setTimeout(() => setCopiedId((prev) => (prev === item.id ? null : prev)), 2000);
                    }
                  }}
                  title="Share direct link to this file"
                  className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-emerald-500/30 border border-white/10 hover:border-emerald-400/50 text-white text-xs font-semibold flex items-center justify-center cursor-pointer transition"
                >
                  <span>{copiedId === item.id ? '✓' : '🔗'}</span>
                </button>

                {isBoss && isAssgn && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingDateId(item.id);
                      setDraftDate(item.dueDate || dueIso || '');
                    }}
                    title="Set or update submission date"
                    className="px-2 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/30 border border-amber-400/30 text-amber-200 text-xs font-semibold cursor-pointer transition"
                  >
                    📅
                  </button>
                )}

                {isBoss && onDelete && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm(`Kya aap "${item.title}" file ko delete karna chahte hain?`)) {
                        onDelete(item.id);
                      }
                    }}
                    title="Delete File"
                    className="px-2.5 py-1.5 rounded-xl bg-red-950/60 hover:bg-red-700 text-red-300 hover:text-white border border-red-500/30 text-xs font-semibold transition cursor-pointer"
                  >
                    🗑️
                  </button>
                )}
              </div>
            </div>
            );
          })}
        </div>
      )}

      {/* Lightbox Modal for Images */}
      {selectedPreviewImage && (
        <div
          onClick={closeLightbox}
          className="fixed inset-0 z-[9999] bg-black/95 backdrop-blur-md flex items-center justify-center p-4 select-text cursor-zoom-out"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-4xl max-h-[90vh] bg-zinc-950 border-2 border-red-500/60 rounded-3xl overflow-hidden shadow-2xl flex flex-col cursor-default animate-in zoom-in-95"
          >
            <div className="px-5 py-3.5 bg-black/80 border-b border-white/10 flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold text-white">{selectedPreviewImage.title}</h4>
                <p className="text-[11px] text-gray-400 font-mono">
                  {selectedPreviewImage.fileName} • {formatFileSize(selectedPreviewImage.fileSize)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={(e) => openFileInNewTab(selectedPreviewImage, e)}
                  className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer transition"
                >
                  <span>↗</span> Open in New Tab
                </button>
                <a
                  href={
                    selectedPreviewImage.dataUrl ||
                    (selectedPreviewImage.fileUrl &&
                    !selectedPreviewImage.fileUrl.includes('.private.blob.vercel-storage.com')
                      ? selectedPreviewImage.fileUrl
                      : `/api/upload?fileId=${encodeURIComponent(selectedPreviewImage.id)}&download=1`)
                  }
                  download={selectedPreviewImage.fileName}
                  className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold cursor-pointer"
                >
                  ⬇️ Download
                </a>
                {isBoss && onDelete && (
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm(`Kya aap "${selectedPreviewImage.title}" file ko delete karna chahte hain?`)) {
                        const delId = selectedPreviewImage.id;
                        closeLightbox();
                        onDelete(delId);
                      }
                    }}
                    title="Delete Image Everywhere"
                    className="px-3 py-1.5 rounded-xl bg-rose-500/25 hover:bg-rose-600 border border-rose-400/40 text-rose-100 hover:text-white text-xs font-semibold cursor-pointer transition"
                  >
                    🗑️ Delete
                  </button>
                )}
                <button
                  onClick={closeLightbox}
                  className="w-8 h-8 rounded-xl bg-white/10 hover:bg-red-600 text-gray-300 hover:text-white text-xs font-bold cursor-pointer"
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="p-4 overflow-auto flex items-center justify-center bg-black/90 max-h-[75vh]">
              <img
                src={
                  selectedPreviewImage.dataUrl ||
                  (selectedPreviewImage.fileUrl &&
                  !selectedPreviewImage.fileUrl.includes('.private.blob.vercel-storage.com')
                    ? selectedPreviewImage.fileUrl
                    : `/api/upload?fileId=${encodeURIComponent(selectedPreviewImage.id)}`)
                }
                alt={selectedPreviewImage.title}
                className="max-w-full max-h-[70vh] object-contain rounded-xl"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
